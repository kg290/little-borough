import {spriteDirection} from './baner-camera.js';
import {playerSprite} from './baner-life.js';
import {paintTraffic} from './baner-traffic.js';

// Paint the standing figure and the cab together at the door. The moving
// leaf can pass in front of the rider without covering the whole passenger.
export function paintCab(c,project,s,frame,street){
  const {x,y,fx,fy,person,door,seated,side}=frame;
  const rider=seated?{outfit:s.outfit,avatar:s.avatar,opacity:seated}:null;
  const alpha=c.globalAlpha;
  function passenger(){
    if(!frame.near||!person)return;
    const {x,y,duck}=person,[u,v]=project(x,y,0);
    const [fx,fy]=street?spriteDirection(person.fx,person.fy):[person.fx,person.fy];
    const scale=street?(v-project(x,y,1)[1])/9.5:1;
    c.save();c.globalAlpha=alpha*(1-seated);
    c.translate(Math.round(u),Math.round(v));c.scale(scale,scale);
    // Lower the torso through the doorway and mask the shins at the sill.
    if(duck&&!s.reduced){
      c.beginPath();c.rect(-24,-58,48,58-duck*5);c.clip();
      c.translate(0,duck*11);c.rotate((fx>fy?1:-1)*duck*.21);
      c.scale(1-duck*.22,1-duck*.22);
    }
    playerSprite(c,()=>[0,0],{...s,player:{x,y,fx,fy},mode:'walk',rain:s.rain&&!frame.occupied,
      step:person.step,moving:s.moving||door>0},s.night);
    c.restore();
  }
  const motion={speed:s.taxi.speed,braking:frame.occupied&&(s.taxi.waiting||s.taxi.phase!=='drive'),
    t:s.reduced?0:s.t,distance:s.taxi.distance,door,side,passenger};
  const behind=!door&&frame.near&&person&&project(person.x,person.y,0)[2]>project(x,y,0)[2];
  if(behind)passenger();
  c.save();c.globalAlpha*=frame.alpha;
  paintTraffic(c,project,x,y,fx,fy,'taxi',0,s.night,rider,motion,s.rain);
  c.restore();
  if(!door&&!behind)passenger();
}
