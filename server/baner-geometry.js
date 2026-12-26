import {readFileSync} from 'node:fs';
import {prepareDiningBlock,makeStops,indexWorld,placesForMap,distance,entryAt} from '../dist/baner-world.js';
import {prepareShrines} from '../dist/baner-shrines.js';
import {prepareSites} from '../dist/baner-sites.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {workBarriers,vendingBays} from '../dist/baner-neighborhood.js';
import {createPaths} from '../dist/baner-path.js';
import {assignShopfronts} from '../dist/baner-buildings.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {prepareInfill} from '../dist/baner-neighbour-infill.js';
import {preparePlots} from '../dist/baner-neighbour-plots.js';
import {prepareWorks} from '../dist/baner-neighbour-works.js';
import {prepareVeerbhadra} from '../dist/baner-neighbour-veerbhadra.js';
import {canStand} from '../dist/world.js';
import {rooms} from '../dist/rooms.js';
import {officeVisits,officePlan,setBadgeAccess} from '../dist/baner-workplaces.js';
import {visits} from '../dist/baner-rooms.js';
import {venuePlan} from '../dist/baner-venues.js';
import {flatPlan} from '../dist/baner-flat-plan.js';
import {seats} from '../dist/baner-flat.js';
import {parkingLength,parkingPose} from '../dist/baner-parking.js';
import {stepWalk} from '../dist/baner-online-walk.js';

// One copy of the street index and each floor per process, shared by all sessions.
let shared;
export function createGeometry(){
  return shared??=buildGeometry();
}

function building(stop){
  // The sliding doors, moved furniture and badge turnstile can differ per save.
  if(stop.id==='crosswinds')return [flatPlan({},true,true)];
  const plans=officeVisits[stop.id]||visits[stop.kind];
  return plans?.map(([id],floor)=>{
    const base=rooms[id];
    if(stop.kind==='office'){
      const scene=officePlan(base,stop,floor);
      setBadgeAccess(scene,true);
      return scene;
    }
    if(stop.id==='misal'&&floor<2)return base;
    return venuePlan(base,stop,floor);
  });
}

const pose=(room,floor,[x,y],fx=0,fy=1)=>({room,floor,x,y,fx,fy,moving:false,sprinting:false,seated:false});
const point=p=>[p.x,p.y];
const offsets=[[0,0],[3,-3],[-3,3],[5.75,-5.75],[-5.75,5.75],[4,6.5],
  [-4,-6.5],[3,3],[-3,-3],[0,4],[0,-4],[4,0],[-4,0]];
const atDoor=(stop,xy)=>(stop.entrances||[stop.approach]).some(door=>distance(xy,door)<11);
// Bay 03 lies beyond the walking bounds. The driver can still leave via the directory.
const parkingLane=Array.from({length:Math.ceil(parkingLength*5)+1},(_,i)=>point(parkingPose(i/5)));

function buildGeometry(){
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  prepareDiningBlock(map);prepareShrines(map);prepareSites(map);
  prepareInfill(map);prepareVeerbhadra(map);
  const equipment=prepareWorks(map);
  const grid=indexWorld(map),stops=makeStops(map),places=placesForMap(map,stops);
  const barriers=[...perimeter,...workBarriers(map,perimeter).barriers,...vendingBays,...equipment];
  assignShopfronts(map,grid);prepareFrontages(map,grid,places);
  const walls=preparePlots(map,grid,places,barriers);
  const paths=createPaths({...map,barriers:barriers.concat(walls)});
  const buildings=new Map(stops.map(stop=>[stop.id,{stop,floors:building(stop)}]));
  const entrance=buildings.get('amar').stop.approach;
  const sceneAt=(room,floor)=>Number.isInteger(floor)&&buildings.get(room)?.floors?.[floor];

  function spawn(slot,near,others=[]){
    const anchor=near?.room?buildings.get(near.room)?.stop.approach:Array.isArray(near)?near:near&&point(near);
    const origin=anchor?.length===2&&canWalk(null,0,...anchor)?anchor:entrance;
    // A reused slot may already be occupied after the first player leaves or moves.
    const occupied=others.filter(p=>!p.room).map(point);
    let best=origin,clearance=-1;
    for(const [dx,dy] of offsets){
      const spot=[origin[0]+dx,origin[1]+dy];
      if(!paths.clear(origin,spot))continue;
      const gap=Math.min(3,...occupied.map(p=>distance(p,spot)));
      if(slot--===0&&gap>=3)return pose(null,0,spot);
      if(gap>clearance){best=spot;clearance=gap;}
    }
    return pose(null,0,best);
  }
  function canWalk(room,floor,x,y){
    if(!Number.isFinite(x)||!Number.isFinite(y))return false;
    if(room===null)return floor===0&&paths.canWalk(x,y);
    const scene=sceneAt(room,floor);
    return !!scene&&canStand(scene,x,y);
  }
  function validPose(p){
    if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return false;
    if(p.transit==='garage'){
      const xy=point(p);
      return p.room==='amar'&&p.floor===officeVisits.amar.length-1&&parkingLane.some(q=>distance(xy,q)<.11);
    }
    if(!p.seated)return canWalk(p.room,p.floor,p.x,p.y);
    const scene=sceneAt(p.room,p.floor);
    if(!scene)return false;
    const xy=point(p);
    if(p.room==='crosswinds')return Object.values(seats).some(s=>distance(xy,s)<.05)||canStand(scene,p.x,p.y);
    return scene.features.some(f=>f.seat&&distance(xy,f.seat)<(f.id==='meeting'?.35:.05));
  }
  function step(actor,input){
    return stepWalk(actor,input,(x,y)=>canWalk(actor.room,actor.floor,x,y));
  }
  function arrival(landing,others){
    const {room,floor,x,y}=landing;
    const present=others.filter(p=>p.room===room&&p.floor===floor&&!p.offline);
    if(!present.length)return landing;
    if(!room)return spawn(0,landing,present);
    // Prefer a side step across the projected floor. Check the entire short
    // path so a crowded doorway never puts someone beyond a thin partition.
    let result=landing,best=-1;
    for(const [dx,dy] of [[0,0],[.75,-.75],[-.75,.75],[1,0],[-1,0],[0,1],[0,-1],
        [1.4,-1.4],[-1.4,1.4],[1.25,1.25],[-1.25,-1.25],[1.55,.4],[-.4,-1.55]]){
      let clear=true;
      for(let i=1;i<=16;i++)if(!canWalk(room,floor,x+dx*i/16,y+dy*i/16)){clear=false;break;}
      if(!clear)continue;
      const u=x+dx,v=y+dy;
      const gap=Math.min(...present.map(p=>Math.hypot(u-p.x-v+p.y,(u-p.x+v-p.y)*.32)));
      if(gap>best){best=gap;result={...landing,x:u,y:v};}
      if(gap>=1.15)break;
    }
    return result;
  }
  function transition(from,to){
    if(!validPose(from)||!validPose(to)||to.seated)return null;
    const {room,floor}=to;
    if(from.room===null){
      if(room===null||floor!==0)return null;
      const {stop,floors}=buildings.get(room);
      if(!atDoor(stop,point(from)))return null;
      const side=entryAt(stop,point(from))?.side;
      const landing=floors[0].entries?.[side]||floors[0].spawn;
      if(distance(point(to),landing)>1)return null;
      if(room==='crosswinds')return pose(room,0,landing,-1,0);
      return pose(room,0,landing,side==='west'?1:0,side==='west'?0:side==='rear'?1:-1);
    }
    if(room===null){
      // Leave is available from every floor. Street coordinates must belong to this building.
      return atDoor(buildings.get(from.room).stop,point(to))?pose(null,0,point(to)):null;
    }
    if(room!==from.room||floor===from.floor)return null;
    const scene=sceneAt(room,floor);
    // The directory permits a lift from anywhere. Stairs only connect neighbours.
    if(scene.liftLanding&&distance(point(to),scene.liftLanding)<1)return pose(room,floor,scene.liftLanding);
    const stairs=sceneAt(room,from.floor).stairLanding;
    const level=i=>room==='amar'&&i===officeVisits.amar.length-1?-1:i;
    if(stairs&&scene.stairLanding&&Math.abs(level(floor)-level(from.floor))===1&&
      distance(point(from),stairs)<2&&distance(point(to),scene.stairLanding)<1)return pose(room,floor,scene.stairLanding);
    return null;
  }
  return {canWalk,validPose,spawn,transition,arrival,step};
}
