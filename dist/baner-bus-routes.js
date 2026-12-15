import {search} from './baner-path.js';
import {clamp,distance,publicWay,segment} from './baner-world.js';
import {frontDoor} from './baner-flow.js';
import {streetTemplate} from './baner-life.js';

const serviceRoads=new Set(['primary','secondary','tertiary']);
const vehicles=new Set([...serviceRoads,'trunk','residential','living_street','service','unclassified',
  'primary_link','secondary_link','tertiary_link','trunk_link']);

// Existing ambient stops already carry a carriageway and chainage. For a
// two-way or junction sign, choose its nearest bus-width public road. Only
// insert the platform into the direction that opens onto its kerb.
function locate(pin,roads,byId,paths){
  let road=byId.get(pin.roadId),station=pin.station,sign=1;
  if(!road){
    let best=18;
    for(const r of roads){
      if(!serviceRoads.has(r.kind)||r.width<7)continue;
      let length=0;
      for(let i=1;i<r.poly.length;i++){
        const a=r.poly[i-1],b=r.poly[i],span=distance(a,b);
        if(!span)continue;
        const [x,y,d]=segment(pin.x,pin.y,a,b);
        if(d<best){
          best=d;road=r;station=length+Math.hypot(x-a[0],y-a[1]);
          sign=!r.oneway&&(pin.x-x)*(b[1]-a[1])<(pin.y-y)*(b[0]-a[0])?-1:1;
        }
        length+=span;
      }
    }
  }
  if(!road)return;
  const line=streetTemplate(road);
  if(line.length<12)return;
  const at=clamp(station-sign*frontDoor,.25,line.length-.25);
  const [x,y,fx,fy]=line.at(at,0);
  const dx=fx*sign,dy=fy*sign;
  const kerb=road.width/2+1.45;
  // Wait on the public pavement even where the imported pin marks a lane.
  let approach;
  for(const lateral of [kerb,kerb-.7,kerb+.65,kerb-1.2]){
    const u=x+frontDoor*dx+dy*lateral,v=y+frontDoor*dy-dx*lateral;
    if(paths.canWalk(u,v)&&paths.clear([x,y],[u,v])){approach=[u,v];break;}
  }
  if(!approach||!paths.canWalk(x,y))return;
  const lane=road.width>=9&&road.oneway?2.8:road.width*.22;
  const offset=paths.canWalk(x+dy*lane,y-dx*lane)?lane:0;
  const runIn=clamp((sign>0?at:line.length-at)-6,0,18);
  const [u,v]=line.at(at-sign*runIn,-offset*sign);
  const entry=runIn>5&&paths.clear([u,v],[x+dy*offset,y-dx*offset])?[u,v]:null;
  const direction=Math.abs(dx)>Math.abs(dy)?dx>0?'East':'West':dy>0?'South':'North';
  return {...pin,roadId:road.id,at,sign,dx,dy,approach,node:[x,y],offset,direction,entry};
}

function reach(adj,start){
  const stack=[start],seen=new Set();
  while(stack.length){
    const a=stack.pop();
    if(seen.has(a))continue;
    seen.add(a);
    for(const b of adj.get(a)||[])stack.push(b);
  }
  return seen;
}

// Use the same legal public junctions as the taxi. A road crossing is a
// connection only at a shared survey node, never underneath a flyover.
export function busRoutes(map,paths,traffic){
  const roads=map.roads.filter(r=>r.width>=5&&publicWay(r)&&vehicles.has(r.kind));
  const byId=new Map(roads.map(r=>[r.id,r]));
  const platforms=new Map(),calls=new Map(),nodes=new Map(),out=new Map(),back=new Map();
  for(const pin of traffic.serviceStops||traffic.stops){
    const p=locate(pin,roads,byId,paths);
    if(!p)continue;
    if(!platforms.has(p.roadId))platforms.set(p.roadId,[]);
    platforms.get(p.roadId).push(p);
    calls.set(p.node,p);
  }
  function vertex(a){
    const key=a.join();
    if(!nodes.has(key))nodes.set(key,a);
    return nodes.get(key);
  }
  function link(a,b){
    if(!out.has(a))out.set(a,[]);
    if(!back.has(b))back.set(b,[]);
    out.get(a).push(b);back.get(b).push(a);
  }
  for(const r of roads){
    const line=[];
    let d=0;
    for(let i=0;i<r.poly.length;i++){
      if(i)d+=distance(r.poly[i],r.poly[i-1]);
      line.push({p:vertex(r.poly[i]),d});
    }
    const stops=platforms.get(r.id)||[];
    if(!stops.length){
      for(let i=1;i<line.length;i++){
        const a=line[i-1].p,b=line[i].p;
        if(a===b||!paths.clear(a,b))continue;
        link(a,b);
        if(!r.oneway)link(b,a);
      }
      continue;
    }
    for(const sign of r.oneway?[1]:[1,-1]){
      const branch=line.slice();
      for(const stop of stops)if(stop.sign===sign)branch.push({p:stop.node,d:stop.at});
      branch.sort((a,b)=>(a.d-b.d)*sign);
      for(let i=1;i<branch.length;i++){
        const a=branch[i-1].p,b=branch[i].p;
        if(distance(a,b)>.0001&&paths.clear(a,b))link(a,b);
      }
    }
  }

  // Outer fragments can be missing their return road beyond the playable
  // boundary. Every stop on the board must support every return journey.
  let stops=[],fromHub,toHub;
  const pending=new Set([...calls.keys()].sort((a,b)=>Math.hypot(...a)-Math.hypot(...b)));
  for(const p of pending){
    const outward=reach(out,p),incoming=reach(back,p);
    const group=[];
    for(const q of pending)if(outward.has(q)&&incoming.has(q)){
      pending.delete(q);group.push(calls.get(q));
    }
    if(group.length>stops.length){stops=group;fromHub=outward;toHub=incoming;}
    if(stops.length>=pending.size)break;
  }
  // A terminus can end a run on one carriageway and start the return on
  // the other. Require both directed paths plus a short legal walk. No
  // vehicle edge connects the two bays or leaves the playable district.
  for(const bay of calls.values()){
    if(!bay.returnOf||!toHub?.has(bay.node))continue;
    const end=[...calls.values()].find(p=>p.id===bay.returnOf);
    if(!end||!fromHub.has(end.node)||stops.includes(end)||stops.includes(bay))continue;
    if(distance(end.approach,bay.approach)>35||!paths.clear(end.approach,bay.approach))continue;
    end.returnBay=bay;end.suffix='Terminus';
    stops.push(end);
  }
  const active=new Set(stops);
  for(const p of stops){
    const same=stops.filter(q=>p.name===q.name&&p.direction===q.direction);
    if(same.length<2)continue;
    // Preserve the original names while distinguishing the two Sai Chowks
    // and the neighbouring bays at a single junction.
    const road=byId.get(p.roadId);
    const unique=road.name&&same.every(q=>q===p||byId.get(q.roadId).name!==road.name);
    p.suffix=unique?road.name:'Bay '+(same.indexOf(p)+1);
  }
  function plan(from,to){
    if(from===to||!active.has(from)||!active.has(to))return;
    const departure=from.returnBay||from;
    const path=search(departure.node,to.node,p=>out.get(p)||[]);
    if(!path)return;
    const stops=[],arrivals=[],points=[],lights=[];
    let length=0;
    function push(x,y){
      const p=[x,y],last=points.at(-1);
      if(last){
        const d=distance(last,p);
        if(d<.0001)return;
        length+=d;
      }
      p.d=length;points.push(p);
    }
    // Pull into the left lane gradually, stop with the front door by the
    // sign, then merge back into the centre corridor after boarding.
    let first=0;
    const stopsAt=[];
    for(let end=0;end<path.length;end++){
      const stop=calls.get(path[end]);
      if(!stop||!active.has(stop)&&stop!==departure)continue;
      const previous=calls.get(path[stopsAt.at(-1)]);
      if(previous&&previous.name===stop.name&&distance(previous.node,stop.node)<75){
        if(stop!==to)continue;
        if(previous!==departure)stopsAt.pop();
      }
      stopsAt.push(end);
    }
    for(const end of stopsAt){
      const stop=calls.get(path[end]);
      if(end){
        const a=stops.at(-1),b=stop,samples=[];
        let span=0;
        for(let j=first+1;j<=end;j++)span+=distance(path[j-1],path[j]);
        let at=0;
        for(let j=first+1;j<=end;j++){
          const q=path[j-1],p=path[j],d=distance(q,p);
          const count=at>=28&&span-at-d>=28?1:Math.min(14,Math.ceil(d/4));
          for(let i=1;i<=count;i++){
            const t=i/count,u=at+t*d;
            const weight=n=>{
              const h=clamp((n-3)/25,0,1);
              return 1-h*h*(3-2*h);
            };
            const left=a.offset*weight(u)*(span-u)/span,right=b.offset*weight(span-u)*u/span;
            const x=q[0]+t*(p[0]-q[0]),y=q[1]+t*(p[1]-q[1]);
            samples.push({x,y,u:x+a.dy*left+b.dy*right,v:y-a.dx*left-b.dx*right,
              junction:i===count?p:null});
          }
          at+=d;
        }
        for(const sample of samples){
          const {x,y,u,v,junction}=sample;
          const steer=paths.clear(points.at(-1),[u,v]);
          push(steer?u:x,steer?v:y);
          if(junction&&(junction[0]===-43.1&&junction[1]===19.1||junction[0]===-28.2&&junction[1]===35.5)){
            const prev=points.at(-2);
            if(prev&&(junction[0]===-43.1?prev[0]<junction[0]:prev[0]>junction[0]))lights.push(length-15.8);
          }
        }
      }else push(stop.node[0]+stop.dy*stop.offset,stop.node[1]-stop.dx*stop.offset);
      stops.push(stop);arrivals.push(length);first=end;
    }
    // Keep a single selectable stop for both bays. The boarding animation
    // and walking route need the physical departure platform.
    stops[0]=from;
    return {points,stops,arrivals,length,lights,departure};
  }
  return {stops,plan};
}
