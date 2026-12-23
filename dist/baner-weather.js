import {clamp} from './baner-world.js';

// The forecast and the simulation read the same schedule. Time controls
// and cinema time-lapse can cross an arbitrary number of forecast changes.
const showers=[[3,4.5],[8,9.25],[12,12.5],[16,18.25],[21.5,23]];
export function forecast(hour){
  const h=((hour%24)+24)%24;
  const rain=showers.some(([start,end])=>start<=h&&h<end);
  const next=showers.flat().find(at=>at>h)??showers[0][0]+24;
  const dark=h<6||h>=19;
  const sky=rain?'Rain':next-h<1.25?'Clouds gathering':dark?'Clear night':'Sunny';
  const temperature=Math.round(26+4*Math.cos((h-14)*Math.PI/12)-(rain?3:0));
  return {hour:h,rain,sky,temperature,next:next%24};
}
// A manual shower can override the automatic timetable at any hour.
export function conditions(s){
  const current=forecast(s.time??12);
  const temperature=current.temperature+3*(Number(current.rain)-Number(!!s.rain));
  return {sky:s.rain?'Rain':s.night>.5?'Clear night':'Clear skies',temperature,next:current.next};
}
export function advanceWeather(s,dt,clockDelta=s.clockRuns?dt/95:0){
  s.time=(s.time+clockDelta+24)%24;
  if(s.dynamicWeather)s.rain=forecast(s.time).rain;
  s.wet=clamp(s.wet+dt*(s.rain?1/19:-1/54),0,1);
  s.night=clamp(Math.max((s.time-17.9)/1.5,(6.75-s.time)/1.5),0,1);
}
