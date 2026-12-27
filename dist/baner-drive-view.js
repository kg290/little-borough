import {clamp} from './baner-world.js';
import {drivingBearing,setBearing,viewTurn} from './baner-camera.js';

export const views=['chase','dashboard','overview','aerial','street'];
export const viewName=id=>id[0].toUpperCase()+id.slice(1);
export const driveView=s=>s.overview?'overview':s.dashboard?'dashboard':s.aerial?'aerial':s.chase?'chase':'street';
export const nextView=s=>s.drive?views[(views.indexOf(driveView(s))+1)%views.length]:s.overview?'street':'overview';

export function changeView(s,id){
  const following=s.dashboard||s.aerial||s.chase;
  s.dashboard=!!s.drive&&id==='dashboard';
  s.chase=!!s.drive&&id==='chase';
  s.aerial=!!s.drive&&id==='aerial';
  s.overview=id==='overview';
  if(s.dashboard||s.aerial||s.chase){
    if(!following)s.streetBearing=viewTurn;
  }else if(following)setBearing(s.streetBearing??0);
  s.rig=null;
  s.lookAngle=0;s.draggingView=false;
  updateLens(s,0);
}

// Keep camera interpolation independent of steering and collision code.
// Follow the shortest angle across ±π and never feed camera drift into input.
export function updateLens(s,dt){
  const v=s.drive;
  if(!v||s.lens||!(s.aerial||s.chase||s.dashboard||s.overview)){
    s.rig=null;
    return;
  }
  const p=s.player,heading=Math.atan2(p.fy,p.fx);
  const rig=s.rig??={yaw:heading,speed:0,brake:0,extra:0};
  const follow=s.reduced||!dt?1:1-Math.exp(-dt*8);
  const speed=s.reduced?0:clamp(Math.abs(v.speed)/26,0,1);
  rig.speed+=(speed-rig.speed)*follow*.55;
  const extra=s.reduced?0:clamp((Math.abs(v.speed)-26)/16,0,1);
  rig.extra+=(extra-rig.extra)*follow*.55;
  rig.brake+=((v.braking&&!s.reduced?speed:0)-rig.brake)*follow;
  const delta=heading-rig.yaw;
  rig.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(s.dashboard?1:follow);
  if(s.overview){
    rig.lookahead=(rig.speed*12+rig.extra*9)*(v.speed<0?-1:1);
    return;
  }
  if(!s.draggingView&&s.lookAngle)s.lookAngle*=1-follow;
  if(Math.abs(s.lookAngle||0)<.001)s.lookAngle=0;
  const yaw=rig.yaw+(s.rearView?Math.PI:s.lookAngle||0);
  setBearing(drivingBearing(Math.cos(yaw),Math.sin(yaw)));
  rig.aerial=s.aerial;
  const zoom=clamp(s.zoom||1,.72,1.28);
  rig.distance=s.aerial?(30+rig.speed*9+rig.extra*6)/zoom:
    (10.6+rig.speed*3.65+rig.extra*2.85-rig.brake*1.35)/zoom;
  rig.lift=s.reduced?0:(v.suspension||0)*.57+(v.pitch||0)*.48;
  rig.offset=rig.speed*.055-rig.brake*.04;
}

export function accessory(s,part){
  const v=s.drive;
  if(!v||s.passenger)return;
  if(part==='left'||part==='right'){
    const dir=part==='left'?-1:1;
    v.indicator=v.indicator===dir?0:dir;
    v.hazards=false;v.indicatedTurn=false;v.indicatedAt=s.t;
  }else if(part==='hazards'){
    v.hazards=!v.hazards;v.indicator=0;
  }else if(part==='headlights'||part==='wipers'&&s.mode!=='bike'){
    v[part]=!v[part];
    v[part+'Override']=v[part];
  }
}

export function instruments(s){
  const v=s.drive;
  if(!v)return;
  v.headlights=v.headlightsOverride??(s.night>.35||!!s.rain);
  v.wipers=s.mode!=='bike'&&(v.wipersOverride??!!s.rain);
  if(v.indicator){
    if(v.steer*v.indicator>.48)v.indicatedTurn=true;
    if(v.indicatedTurn&&Math.abs(v.steer)<.12||s.t-v.indicatedAt>8)v.indicator=0;
  }
  const speed=Math.abs(v.speed)*3.6;
  if(s.mode==='bike'){
    v.gear=v.rpm=0;
    return;
  }
  // Use the same virtual gearbox for instruments and engine audio.
  v.gear=v.speed<-.05?-1:speed<.2?0:speed<21?1:speed<42?2:speed<67?3:speed<98?4:speed<130?5:6;
  const ratio=[0,229,121,80,55,43,36][Math.abs(v.gear)];
  v.rpm=Math.round(clamp(850+speed*ratio+Math.abs(v.throttle||0)*370,850,7900));
}
