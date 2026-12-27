import {clamp} from './baner-world.js';

// Keep poses in memory instead of retaining a stream of screen-sized bitmaps.
const seconds=16,interval=1/15;
export const driveShots=['Auto','Chase','Roadside','Drone','Front'];
const linear=(a,b,u)=>a+(b-a)*u;
const channels=['level','distance','wheelDistance','speed','steer','turn','roll','pitch','suspension',
  'door','doors','slip','skid','throttle','rpm','opacity','umbrellaOpen'];
function motion(out,a,b,u){
  Object.assign(out,u<.5?a:b);
  for(const k of channels)if(Number.isFinite(a[k])&&Number.isFinite(b[k]))out[k]=linear(a[k],b[k],u);
  return out;
}
function heading(x,y,u,v,t){
  return Math.atan2(y,x)+Math.atan2(x*v-y*u,x*u+y*v)*t;
}

export function createDriveFilm(){
  let samples=[],source,next=0;
  function capture(s){
    const {drive,player,t,mode,avatar,outfit,carPaint,time,railTime,wet,rain,night,hornAt}=s;
    if(!drive)return;
    const prev=samples.at(-1);
    // Re-entering, recovering or teleporting must never splice two locations.
    if(source!==drive||prev&&(t<prev.t||t-prev.t>.4||Math.hypot(prev.x-player.x,prev.y-player.y)>11)){
      source=drive;samples=[];next=t;
    }
    if(t+1e-7<next)return;
    next=Math.max(next+interval,t+interval*.5);
    const {x,y,fx,fy}=player,actors=new Map();
    samples.push({t,x,y,fx,fy,mode,avatar,outfit,carPaint,time,railTime,wet,rain,night,hornAt,
      drive:{...drive},actors});
    while(samples.length>1&&t-samples[1].t>=seconds)samples.shift();
    // Called only for actors already painted by the current camera. Do not
    // wake other roads or run the simulation a second time for the replay.
    return (road,a,b,dx,dy,kind,id,m)=>{
      if(actors.size>=48||(a-x)**2+(b-y)**2>120**2)return;
      const move=kind==='walk'?{speed:m.speed,distance:m.distance,umbrellaOpen:m.umbrellaOpen}:{...m};
      actors.set(kind+'/'+id,{road,x:a,y:b,dx,dy,kind,id,move});
    };
  }
  function duration(){
    if(samples.length<2)return 0;
    const d=Math.min(seconds,samples.at(-1).t-samples[0].t);
    return d>=2?d:0;
  }
  return {capture,duration,play:s=>duration()?playback(s,samples.slice(),duration()):null};
}

function playback(live,samples,duration){
  const first=samples.at(-1).t-duration,roads=new Map();
  const traffic=live.traffic;
  function draw(road,visible,paint,walking){
    const actors=roads.get(road);
    if(!actors)return;
    for(const a of actors){
      if((a.kind==='walk')!==walking||!visible(a.x,a.y,walking?45:72))continue;
      paint(a.x,a.y,a.dx,a.dy,a.kind,a.id,a.move);
    }
  }
  // The renderer and engine mixer share these read-only road poses. No live
  // driver, walker, race, navigation or multiplayer object is advanced here.
  const state={photo:true,lens:null,zoom:1,player:{},drive:{},route:[],peers:[],best:{},visits:[],
    reduced:live.reduced,sound:live.sound,stops:live.stops,stations:live.stations,diversions:live.diversions,
    neighborhood:live.neighborhood&&{paint:live.neighborhood.paint},
    traffic:{stops:traffic?.stops||[],serviceStops:traffic?.serviceStops,atBusBay:traffic?.atBusBay,
      workSignal:traffic?.workSignal,draw:(road,visible,paint)=>draw(road,visible,paint,false)},
    walkers:(road,t,visible,paint)=>draw(road,visible,paint,true)};
  function pose(elapsed){
    const t=first+clamp(elapsed,0,duration);
    let lo=0,hi=samples.length-1;
    while(hi-lo>1){
      const m=(lo+hi)>>1;
      if(samples[m].t<=t)lo=m;else hi=m;
    }
    const a=samples[lo],b=samples[hi],u=clamp((t-a.t)/(b.t-a.t),0,1);
    return {a,b,t,u,x:linear(a.x,b.x,u),y:linear(a.y,b.y,u),angle:heading(a.fx,a.fy,b.fx,b.fy,u)};
  }
  function frame(elapsed,choice='Auto',aspect=16/9){
    const {a,b,t,u,x,y,angle}=pose(elapsed),pick=u<.5?a:b;
    Object.assign(state.player,{x,y,fx:Math.cos(angle),fy:Math.sin(angle)});
    // Seeking back can predate the first use of an accessory. Preserve
    // body identity for the engine mixer, but discard any later flags.
    for(const k in state.drive)if(!Object.hasOwn(pick.drive,k))delete state.drive[k];
    motion(state.drive,a.drive,b.drive,u);
    for(const k of ['mode','avatar','outfit','carPaint','rain','hornAt'])state[k]=pick[k];
    for(const k of ['wet','night','railTime'])state[k]=linear(a[k],b[k],u);
    state.t=t;state.time=(a.time+((b.time-a.time+36)%24-12)*u+24)%24;
    state.moving=Math.abs(state.drive.speed)>.05;
    roads.clear();
    for(const [id,p] of pick.actors){
      const l=a.actors.get(id)||p,r=b.actors.get(id)||p;
      const dir=heading(l.dx,l.dy,r.dx,r.dy,u);
      if(!roads.has(p.road))roads.set(p.road,[]);
      roads.get(p.road).push({...p,x:linear(l.x,r.x,u),y:linear(l.y,r.y,u),
        dx:Math.cos(dir),dy:Math.sin(dir),move:{...motion({},l.move,r.move,u),t}});
    }
    const cut=Math.max(2,duration/4),section=Math.min(Math.ceil(duration/cut)-1,Math.floor((t-first)/cut));
    const shot=choice==='Auto'?driveShots[1+section]:choice;
    const speed=Math.min(Math.abs(state.drive.speed),32);
    let yaw=angle,distance=10.4+speed*.1,offset=.025;
    if(shot==='Roadside'){
      // Track from one road-edge position throughout the pass. Aim changes
      // through the bend, while the driver stays at the exact recorded pose.
      const mid=pose((section+.5)*cut);
      const dx=x-mid.x+Math.sin(mid.angle)*7.5,dy=y-mid.y-Math.cos(mid.angle)*7.5;
      distance=clamp(Math.hypot(dx,dy),6.5,42);
      yaw=Math.atan2(dy,dx);
      offset=2.5*Math.max(.405,.56*aspect)/distance-(aspect<1?.142:.344);
    }else if(shot==='Drone'){
      distance=26+speed*.26;offset=.045;
      yaw+=state.reduced?0:.42*Math.sin(elapsed*.46);
    }else if(shot==='Front'){
      yaw+=Math.PI-.29;distance+=1.5;
    }else if(!state.reduced)yaw+=.23*Math.sin(elapsed*.74);
    state.aerial=shot==='Drone';state.chase=!state.aerial;
    state.rig={yaw,distance,offset,aerial:state.aerial,lift:0};
    return {state,yaw,shot};
  }
  return {frame,duration};
}
