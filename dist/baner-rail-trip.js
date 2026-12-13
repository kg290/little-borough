import {clamp} from './baner-world.js';

// The timetable runs on one clock for street and passenger views. Time can
// pass faster while aboard, without changing speed on the walk to the gate.
export const onRail=s=>!!s.metro&&s.metro.phase!=='access';
export function savedGate(s){
  if(!onRail(s))return null;
  const {journey,sample}=s.metro;
  return journey.stops[sample.lastIndex].approach;
}
export function enterPlatform(s,service,from,to){
  // Reserve enough time to see the doors open, even if a train is leaving.
  const journey=service.journey(from.index,to.index,s.railTime+6);
  if(!journey)return false;
  s.metro={phase:'platform',from,to,journey,rate:3,speed:0,reverse:false,
    sample:journey.at(s.railTime),end:journey.stops.length-1,entered:s.t};
  s.destination=to;
  s.route=[];s.moving=false;s.sprinting=false;s.tasting=null;
  const [x,y]=from.approach;
  Object.assign(s.player,{x,y});
  return true;
}
export function exitIndex(s){
  const {sample,phase,journey}=s.metro;
  if(phase==='platform')return 0;
  // Once the doors have closed, the next platform is the first safe exit.
  const canExit=sample.station&&s.railTime<journey.stopTimes[sample.lastIndex]+5;
  return Math.min(sample.lastIndex+(canExit?0:1),journey.stops.length-1);
}
export function leaveEarly(s){
  const m=s.metro;
  m.end=exitIndex(s);
  s.destination=m.journey.stops[m.end];
  return m.end===m.sample.lastIndex;
}
export function advanceMetro(s,dt,play){
  const m=s.metro,{journey}=m,prev=m.sample;
  const before=s.railTime;
  s.railTime+=dt*m.rate;
  if(m.phase==='exit'){
    if(s.t-m.entered>=1.55)return m.journey.stops[m.end];
    return;
  }
  const sample=m.sample=journey.at(s.railTime);
  if(before<journey.stopTimes[0]&&s.railTime>=journey.stopTimes[0])play('lift-arrive');
  if(m.phase==='platform'&&s.railTime>=journey.departure-3){
    m.phase='ride';m.entered=s.t;play('door');
  }
  if(m.phase==='platform')return;
  const [x,y]=sample.pos,[fx,fy]=sample.dir;
  Object.assign(s.player,{x,y,fx,fy});
  m.speed=sample.speed;
  if(sample.lastIndex>=m.end){
    m.phase='exit';m.entered=s.t;m.speed=0;play('lift-arrive');
  }else if(sample.lastIndex!==prev.lastIndex)play('lift-arrive');
  else if(prev.station&&!sample.station)play('door');
}
export function doorOpening(s){
  const m=s.metro,age=s.railTime-m.journey.stopTimes[m.sample.lastIndex];
  if(m.phase==='exit')return clamp((s.t-m.entered)*1.9,0,1);
  return clamp(Math.min(age,6-age)/1.25,0,1);
}
