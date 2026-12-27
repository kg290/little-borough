import {project,search} from './baner-path.js';
import {distance,routeLength} from './baner-world.js';
import {roadLevel} from './baner-bypass.js';
import {roadExtent} from './baner-amar.js';

const drivable=new Set(['trunk','trunk_link','primary','primary_link','secondary','secondary_link',
  'tertiary','tertiary_link','residential','living_street','service','unclassified']);

export function createCabRoutes({roads},paths,diversion=()=>false){
  const vertices=new Map(),next=new Map(),segments=[],carriageways=[],levels=new Map();
  function vertex(p){
    const key=p.join(',');
    if(!vertices.has(key)){
      vertices.set(key,p);next.set(p,[]);
    }
    return vertices.get(key);
  }
  for(const road of roads){
    if(!drivable.has(road.kind))continue;
    const restricted=road.access&&!['yes','public','permissive','designated'].includes(road.access);
    if(restricted&&!diversion(road))continue;
    for(let i=1;i<road.poly.length;i++){
      const p=road.poly[i-1],q=road.poly[i];
      if(distance(p,q)<.001||!paths.clear(p,q))continue;
      const a=vertex(p),b=vertex(q);
      if(restricted){
        // A player already in the signed construction lane may exit it.
        // Do not connect it to the public routing graph or pickup list.
        carriageways.push({a,b,road,escape:i});
        continue;
      }
      for(const point of [a,b]){
        const z=roadLevel(road,...point);
        if(z)levels.set(point,z);
      }
      next.get(a).push(b);
      if(!road.oneway)next.get(b).push(a);
      const edge={a,b,road};
      carriageways.push(edge);
      if(!road.bridge&&!road.kind.startsWith('trunk')&&!road.kind.endsWith('_link'))segments.push(edge);
    }
  }

  // Project onto each nearby street once. A divided road can have a much
  // better pickup on its opposite carriageway, or a dead end at a private gate.
  function options(p,limit,vehicle,source=false){
    const choices=new Map();
    for(const edge of vehicle?carriageways:segments){
      const {a,b,road}=edge;
      if(edge.escape&&!source)continue;
      if(Math.abs(a[0]-p[0])>limit+Math.abs(b[0]-a[0])||
        Math.abs(a[1]-p[1])>limit+Math.abs(b[1]-a[1]))continue;
      const hit=project(p,a,b);
      const q=distance(hit,a)<1e-6?a:distance(hit,b)<1e-6?b:hit;
      const d=distance(p,q);
      if(d>limit)continue;
      let cost=d;
      if(vehicle){
        const dx=b[0]-a[0],dy=b[1]-a[1],side=dx*(p[1]-a[1])-dy*(p[0]-a[0]);
        if(d>roadExtent(road,p[1],side)+.4||
          vehicle.level!=null&&Math.abs(roadLevel(road,...q)-vehicle.level)>2.2)continue;
        const {fx,fy}=vehicle;
        if(fx||fy)cost+=4*(1-Math.abs(dx*fx+dy*fy)/Math.hypot(dx,dy));
      }
      if(cost<(choices.get(road)?.cost??Infinity))choices.set(road,{q,d,edge,cost});
    }
    return [...choices.values()].sort((a,b)=>a.cost-b.cost).slice(0,vehicle?1:6);
  }

  function drive(src,dst){
    const {q:start,edge:first}=src,{q:end,edge:last}=dst;
    if(distance(start,end)<.001)return null;
    if(first?.escape){
      const {poly}=first.road,i=first.escape;
      for(const chain of [poly.slice(0,i).reverse(),poly.slice(i)]){
        const exit=[];
        for(const p of chain){
          if(!paths.clear(exit.at(-1)||start,p))break;
          const q=vertices.get(p.join(','));
          exit.push(p);
          if(!next.get(q)?.length)continue;
          if(distance(q,end)<.001)return exit;
          const rest=drive({q},dst);
          if(rest)return [...exit,...rest];
        }
      }
      return null;
    }
    if(first===last&&(!first.road.oneway||distance(start,first.a)<distance(end,first.a)))return [end];
    // An interior pickup can leave only in the legal direction. At a shared
    // vertex all real outgoing turns are available, including on another way.
    const path=search(start,end,p=>{
      const exits=next.get(p)||(first.road.oneway?[first.b]:[first.a,first.b]);
      return p===last.a||!last.road.oneway&&p===last.b?[...exits,end]:exits;
    });
    return path?.slice(1);
  }

  return (from,to,driver=null,roadPin=null)=>{
    if(!paths.canWalk(...from)||!paths.canWalk(...to)||distance(from,to)<.001)return null;
    const limit=Math.min(250,Math.max(110,distance(from,to)*.4));
    const vehicle=driver&&{fx:driver.player.fx,fy:driver.player.fy,level:driver.drive.level};
    const starts=options(from,driver?18:limit,vehicle,true),pairs=[];
    const targets=driver&&roadPin?options(to,18,roadPin):[];
    const ends=targets.length?targets:options(to,limit);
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
      const pickup=src.walk??=(driver||src.d<1e-6?[]:paths.route(from,src.q,limit+1));
      const dropoff=dst.walk??=(targets.length||dst.d<1e-6?[]:paths.route(dst.q,to,limit+1));
      if(!driver&&src.d>=1e-6&&!pickup.length||!targets.length&&dst.d>=1e-6&&!dropoff.length)continue;
      if(!dropoff.length&&!targets.length)ride[ride.length-1]=to;
      const first=routeLength(from,pickup),last=routeLength(dst.q,dropoff);
      if(first>limit||last>limit)continue;
      const score=roadLength+5*(first+last);
      if(score<cost){
        const line=driver?ride.map((p,i)=>{
          const z=i===ride.length-1?roadLevel(dst.edge.road,...p):levels.get(p);
          return z?[p[0],p[1],z]:p;
        }):ride;
        cost=score;best={pickup,drive:line,dropoff};
      }
    }
    return best;
  };
}
