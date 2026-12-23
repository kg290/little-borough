import {bounds,exterior,nearby,segment,distance,clamp} from './baner-world.js';
import {customVerge} from './baner-life.js';
import {parkedBarrier} from './baner-neighbour-details.js';

// A setback is built in the local frame of a real outside edge. Door positions,
// parking, paving and the gap in the compound wall share the same coordinates.
function outside({poly,box},x,y,r){
  if(x+r<box.left||x-r>box.right||y+r<box.top||y-r>box.bottom)return true;
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[u,v]=poly[j];
    if((b>y)!==(v>y)&&x<a+(y-b)*(u-a)/(v-b))inside=!inside;
    if(Math.max(a,u)>=x-r&&Math.min(a,u)<=x+r&&Math.max(b,v)>=y-r&&Math.min(b,v)<=y+r&&
       segment(x,y,poly[i],poly[j])[2]<r)return false;
  }
  return !inside;
}
const box=([x,y],[a,b],r)=>{
  const k=r/Math.hypot(a-x,b-y),u=(b-y)*k,v=(x-a)*k;
  return {poly:[[x+u,y+v],[a+u,b+v],[a-u,b-v],[x-u,y-v]]};
};

const obstacle=item=>({poly:item.poly,box:bounds(item.poly)});
function makeYard(b,grid,pins,blocked,occupied){
  const poly=exterior(b.poly),seed=b.frontages[0].seed;
  const view=bounds(poly,14);
  const block=nearby(grid,view);
  const close=([x,y])=>x>view.left&&x<view.right&&y>view.top&&y<view.bottom;
  const protectedPoints=pins.filter(close);
  // A long compound wall can cross the view with both ends outside it.
  const lots=blocked.filter(({box})=>box.left<view.right&&box.right>view.left&&box.top<view.bottom&&box.bottom>view.top);
  const neighbours=block.buildings.map(obstacle);
  // Nothing is placed more than eight metres off its host façade. Look up
  // its occupied space through the existing building grid, then reserve ours.
  const spaces=[],placed=[];
  for(const o of block.buildings)if(occupied.has(o))spaces.push(...occupied.get(o));
  occupied.set(b,placed);
  const roads=[];
  for(const r of block.roads)for(let i=1;i<r.poly.length;i++){
    const a=r.poly[i-1],q=r.poly[i];
    if(Math.max(a[0],q[0])<view.left||Math.min(a[0],q[0])>view.right||
       Math.max(a[1],q[1])<view.top||Math.min(a[1],q[1])>view.bottom)continue;
    roads.push([a,q,r.width/2+(r.width>=7?2.85:r.width>3?1.45:.7)]);
  }
  function room(point,r){
    const [x,y]=point;
    if(customVerge(x,y)||protectedPoints.some(q=>distance(q,point)<r+2.05))return false;
    for(const [a,q,d] of roads)if(segment(x,y,a,q)[2]<d+r)return false;
    for(const o of neighbours)if(!outside(o,x,y,r))return false;
    for(const wall of lots)if(!outside(wall,x,y,r+.55))return false;
    return true;
  }
  const yard={plants:[],parked:[],walls:[],pads:[]};
  function free(q,r){
    if(!room(q,r))return false;
    for(const [p,d] of spaces)if(Math.abs(p[0]-q[0])<r+d&&Math.abs(p[1]-q[1])<r+d&&distance(p,q)<r+d)return false;
    return true;
  }
  function reserve(q,r){
    const space=[q,r];
    spaces.push(space);placed.push(space);
  }
  function plant(q,k,kind){
    const small=kind==='pot'||kind==='bush',r=small?.44:1.14;
    if(!free(q,r))return;
    yard.plants.push([...q,k,small?.79+(k%5)*.064:.73+(k%7)*.057,kind]);
    reserve(q,r);
  }
  const main=b.frontages.find(p=>p.main);
  for(const profile of [main,...b.frontages.filter(p=>!p.main)]){
    const {edge,span,home,door,custom}=profile;
    if(span<4)continue;
    const [x,y]=poly[edge],[u,v]=poly[(edge+1)%poly.length];
    const dx=(u-x)/span,dy=(v-y)/span;
    const at=(t,d)=>[x+dx*t-dy*d,y+dy*t+dx*d];
    const k=(seed+edge*713)>>>0;
    const entrance=profile.main||profile.shops.length;
    const d=entrance?5.2:3.25;
    const gate=clamp(span*door,2.4,span-2.4);
    // Both tile renderers paint the driveway first, then the street on top.
    // Never paint a second front apron over a surveyed shop or its signs.
    if(!custom||!entrance){
      yard.pads.push({x,y,dx,dy,span,gate,d,k,entrance});
    }
    if(!entrance&&k%3===1&&span<12)continue;
    if(entrance&&!custom&&span>=7.5){
      // The central 4.8 m or more stays open. A wall section only appears
      // if its entire run is clear of streets, neighbouring lots and pins.
      for(const side of [-1,1]){
        const from=gate+side*2.4,to=side<0?.18:span-.18;
        const length=(to-from)*side;
        if(length<1.25)continue;
        for(const offset of [4.6,3.1,1.65]){
          const n=Math.ceil(length/.58),end=at(to,offset),start=at(from,offset);
          let allowed=true;
          for(let i=0;i<=n;i++)if(!free(at(from+(to-from)*i/n,offset),.8)){allowed=false;break;}
          if(!allowed)continue;
          const wall=obstacle(box(start,end,.24));
          const finish=b.id===359935319||b.landmark==='orchid'?'globe':home?
            ['stone','lattice','terracotta','steel'][k%4]:['steel','globe','stone'][k%3];
          yard.walls.push({start,end,finish,seed:k,plaque:side<0?b.name:''});
          blocked.push(wall);lots.push(wall);
          break;
        }
      }
    }
    // One-sided courts, planted boundary corners and open service aisles.
    if(!custom&&(entrance||span>12&&k%3===0)){
      const parkCar=span>=12&&(k%5<3||!entrance);
      const r=parkCar?2.32:1.12;
      for(const side of (k%2?[-1,1]:[1,-1])){
        let count=0;
        for(let n=0;n<(parkCar?1:3);n++){
          const sideGap=parkCar?2.4:1.45+n*1.54;
          const t=side>0?span-sideGap:sideGap;
          if(entrance&&(t-gate)*side<2.6)continue;
          const q=at(t,parkCar?(entrance?7.9:3.28):1.67);
          if(!free(q,r))continue;
          yard.parked.push([...q,-dy,dx,k+n,parkCar?'car':'parked']);
          reserve(q,parkCar?2.25:.4);count++;
        }
        if(count)break;
      }
    }
    for(const side of [-1,1]){
      const base=side>0?span-1.2:1.2;
      if(entrance&&Math.abs(base-gate)<1.75)continue;
      const v=(k+(side<0?0:7))>>>0;
      if(v%3===0||entrance)plant(at(base,.84),v,v%2?'pot':'bush');
      if(span>8&&v%4!==1){
        const kind=['tree','tree','blossom','sparse','palm'][v%5];
        plant(at(base,d+.72),v%3103,kind);
      }
    }
    if(!entrance&&span>=13&&!custom){
      for(let t=4.9;t<span-3.8;t+=6.6)plant(at(t,1.42),(k+Math.floor(t))%1223,k%3?'bush':'sparse');
    }
  }
  return yard;
}

export function preparePlots(map,grid,places,barriers){
  const centre=map.buildings.find(b=>b.landmark==='amar');
  if(!centre)return [];
  const pins=places.flatMap(p=>p.entrances||(p.approach?[p.approach]:[]));
  for(const p of map.places)if(p.kind==='bus_stop'||p.kind==='station')pins.push([p.x,p.y]);
  const walls=barriers.map(obstacle),occupied=new Map();
  // These groups have continuous grounds with their own shared driveways.
  const compounds=new Set([359567649,359567713,359567493,1122242502,1122242503,1122242507,1122242508,359924556]);
  const ordered=map.buildings.filter(b=>b.frontages&&!b.worksite&&!b.veerbhadra&&!compounds.has(b.id)).sort((a,b)=>a.id-b.id);
  const area=bounds(ordered.flatMap(b=>b.poly),14);
  const local=pins.filter(([x,y])=>x>area.left&&x<area.right&&y>area.top&&y<area.bottom);
  // prepareFrontages limits the footprint set to 700 map metres from Amar.
  for(const b of ordered)b.yard=makeYard(b,grid,local,walls,occupied);
  const obstacles=walls.slice(barriers.length).map(({poly})=>({poly}));
  // Parked vehicles are stationary. Match the axis used for the sprite,
  // leaving the mirrors and the edges of the tyres out of the walking hull.
  for(const {yard} of ordered)for(const car of yard.parked)obstacles.push(parkedBarrier(car));
  return obstacles;
}
