import {roadLevel} from './baner-bypass.js';
import {roadProfile} from './baner-driver-profiles.js';
import {bodies} from './baner-vehicles.js';
import {publicWay,segment} from './baner-world.js';

// These four approaches have their own stop lines and turning arcs.
const controlled=new Set([239844585,250162145,103404832,473560019]);
const cell=x=>Math.floor(x/32);

export function streamEnds(roads){
  const starts=new Map(),finishes=new Map(),result=new Map(),segments=new Map();
  function endpoint(map,p,r){
    const key=p.join();
    // An ambiguous fork is not a continuation.
    map.set(key,map.has(key)?null:r);
  }
  for(const r of roads){
    if(r.width<4.5||!publicWay(r)||r.poly.length<2)continue;
    if(r.kind==='trunk'&&r.oneway&&roadProfile(r).area==='bypass'){
      endpoint(starts,r.poly[0],r);
      endpoint(finishes,r.poly.at(-1),r);
      result.set(r,{start:0,end:0});
    }
    // A feeder sometimes stops inside a carriageway without sharing an
    // OSM node. Index the asphalt around each segment, not just its ends.
    for(let i=1;i<r.poly.length;i++){
      const a=r.poly[i-1],b=r.poly[i],pad=r.width/2;
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      if(!len)continue;
      const edge={road:r,a,b,dx:dx/len,dy:dy/len};
      for(let x=cell(Math.min(a[0],b[0])-pad);x<=cell(Math.max(a[0],b[0])+pad);x++)
        for(let y=cell(Math.min(a[1],b[1])-pad);y<=cell(Math.max(a[1],b[1])+pad);y++){
          const key=y*65536+x;
          if(!segments.has(key))segments.set(key,[]);
          segments.get(key).push(edge);
        }
    }
  }
  for(const [node,from] of finishes){
    const to=starts.get(node);
    if(!from||!to||from===to)continue;
    // Coincident ends on opposite carriageways must not form a U-turn.
    const [x,y]=from.poly.at(-1),[a,b]=from.poly.at(-2),[u,v]=to.poly[1];
    if((x-a)*(u-x)+(y-b)*(v-y)<=0)continue;
    result.get(from).next=to;
    result.get(to).previous=from;
  }

  function trim(road,step){
    let cut=0,d=0;
    // A divided road can have a second crossing a carriageway farther
    // into the feeder. Include it in the same junction, in either direction.
    for(let i=step>0?0:road.poly.length-1;road.poly[i+step]&&d<=13;i+=step){
      const [x,y]=road.poly[i],[u,v]=road.poly[i+step],len=Math.hypot(u-x,v-y);
      if(!len)continue;
      for(const edge of segments.get(cell(y)*65536+cell(x))||[]){
        const r=edge.road;
        if(r===road||r.width<7&&road.width>=7)continue;
        const dist=segment(x,y,edge.a,edge.b)[2];
        if(dist>r.width/2||Math.abs(roadLevel(road,x,y)-roadLevel(r,x,y))>2.2)continue;
        if(road.width<7&&r.width>=7&&!dist)return 9;
        const sine=Math.abs((u-x)*edge.dy-(v-y)*edge.dx)/len;
        if(sine<.42)continue;
        // Preserve the 9 m taper used by the narrow road-work approaches.
        // Buses need a longer lead at a skew crossing than at a right angle.
        const room=road.width<7?(r.width<7?6:9):Math.min(16,(r.width/2+bodies.bus.half)/sine);
        cut=Math.max(cut,d+room);
      }
      d+=len;
      if(!cut||road.width<7)break;
    }
    return cut;
  }
  return road=>{
    if(!result.has(road))result.set(road,controlled.has(road.id)?
      {start:0,end:0}:{start:trim(road,1),end:trim(road,-1)});
    return result.get(road);
  };
}
