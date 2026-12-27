import {distance,routeLength,segment} from './baner-world.js';

// Stop at the last legal road point. A walking route is computed from
// the pavement the player actually parks on, not the cab's centreline.
export function setGPS(s,plan){
  const point=plan.drive.at(-1);
  s.route=plan.drive.slice();
  s.driveTarget={point,walk:routeLength(point,plan.dropoff),anchor:[s.player.x,s.player.y],near:false};
  s.navAt=s.t;
}

export function followGPS(s,plan){
  const target=s.driveTarget;
  if(!target)return;
  const {x,y}=s.player,here=[x,y],route=s.route;
  while(route.length>1&&distance(here,route[0])<7)target.anchor=route.shift();
  const close=distance(here,target.point)<12&&Math.abs(s.drive.level-(target.point[2]||0))<2.2&&routeLength(here,route)<20;
  if(close&&distance(here,s.destination.approach)<5)return 'arrived';
  if(close){
    if(target.near)return;
    target.near=true;
    return 'park';
  }
  target.near=false;
  if(s.t-s.navAt<2.5)return;
  const gap=segment(x,y,target.anchor,route[0])[2];
  if(gap<10)return;
  s.navAt=s.t;
  const next=plan(here,s.destination.approach,s,s.destination.roadPin);
  if(next){setGPS(s,next);return 'rerouted';}
}
