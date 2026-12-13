import {project,search} from './baner-path.js';
import {distance,routeLength} from './baner-world.js';

const drivable=new Set(['trunk','trunk_link','primary','primary_link','secondary','secondary_link',
  'tertiary','tertiary_link','residential','living_street','service','unclassified']);

export function createCabRoutes({roads},paths){
  const vertices=new Map(),next=new Map(),segments=[];
  function vertex(p){
    const key=p.join(',');
    if(!vertices.has(key)){
      vertices.set(key,p);next.set(p,[]);
    }
    return vertices.get(key);
  }
  for(const road of roads){
    if(!drivable.has(road.kind)||road.access&&!['yes','public','permissive','designated'].includes(road.access))continue;
    for(let i=1;i<road.poly.length;i++){
      const p=road.poly[i-1],q=road.poly[i];
      if(distance(p,q)<.001||!paths.clear(p,q))continue;
      const a=vertex(p),b=vertex(q);
      next.get(a).push(b);
      if(!road.oneway)next.get(b).push(a);
      if(!road.bridge&&!road.kind.startsWith('trunk')&&!road.kind.endsWith('_link'))
        segments.push({a,b,road});
    }
  }

  // Project onto each nearby street once. A divided road can have a much
  // better pickup on its opposite carriageway, or a dead end at a private gate.
  function options(p,limit){
    const choices=new Map();
    for(const edge of segments){
      const {a,b,road}=edge;
      if(Math.abs(a[0]-p[0])>limit+Math.abs(b[0]-a[0])||
        Math.abs(a[1]-p[1])>limit+Math.abs(b[1]-a[1]))continue;
      const hit=project(p,a,b);
      const q=distance(hit,a)<1e-6?a:distance(hit,b)<1e-6?b:hit;
      const d=distance(p,q);
      if(d>limit||d>=(choices.get(road)?.d??Infinity))continue;
      choices.set(road,{q,d,edge});
    }
    return [...choices.values()].sort((a,b)=>a.d-b.d).slice(0,6);
  }

  function drive(src,dst){
    const {q:start,edge:first}=src,{q:end,edge:last}=dst;
    if(distance(start,end)<.001)return null;
    if(first===last&&(!first.road.oneway||distance(start,first.a)<distance(end,first.a)))return [end];
    // An interior pickup can leave only in the legal direction. At a shared
    // vertex all real outgoing turns are available, including on another way.
    const path=search(start,end,p=>{
      const exits=next.get(p)||(first.road.oneway?[first.b]:[first.a,first.b]);
      return p===last.a||!last.road.oneway&&p===last.b?[...exits,end]:exits;
    });
    return path?.slice(1);
  }

  return (from,to)=>{
    if(!paths.canWalk(...from)||!paths.canWalk(...to)||distance(from,to)<.001)return null;
    const limit=Math.min(250,Math.max(110,distance(from,to)*.4));
    const starts=options(from,limit),ends=options(to,limit),pairs=[];
    for(const src of starts)for(const dst of ends){
      const bound=distance(src.q,dst.q)+5*(src.d+dst.d);
      pairs.push({src,dst,bound});
    }
    pairs.sort((a,b)=>a.bound-b.bound);
    let best=null,cost=Infinity;
    for(const {src,dst,bound} of pairs){
      if(bound>=cost)break;
      const ride=drive(src,dst);
      if(!ride)continue;
      const roadLength=routeLength(src.q,ride);
      if(roadLength+5*(src.d+dst.d)>=cost)continue;
      // A pin already projected onto this street can differ by a rounding bit.
      const pickup=src.walk??=(src.d<1e-6?[]:paths.route(from,src.q,limit+1));
      const dropoff=dst.walk??=(dst.d<1e-6?[]:paths.route(dst.q,to,limit+1));
      if(src.d>=1e-6&&!pickup.length||dst.d>=1e-6&&!dropoff.length)continue;
      if(!dropoff.length)ride[ride.length-1]=to;
      const first=routeLength(from,pickup),last=routeLength(dst.q,dropoff);
      if(first>limit||last>limit)continue;
      const score=roadLength+5*(first+last);
      if(score<cost){
        cost=score;best={pickup,drive:ride,dropoff};
      }
    }
    return best;
  };
}
