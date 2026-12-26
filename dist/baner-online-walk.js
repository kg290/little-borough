import {moveActor} from './world.js';
import {mapLength,travelSpeed} from './baner-world.js';

export const WALK_HZ=30;
// Bump when the movement rules, collision map or wire format become incompatible.
export const ONLINE_VERSION=1;

// Inputs are world-space vectors. Keep short final route steps and analog pad strength.
export function stepWalk(actor,{dx,dy,sprint},allowed,dt=1/WALK_HZ){
  actor.moving=false;actor.sprinting=false;
  if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(dt)||dt<=0)return 0;
  const length=Math.hypot(dx,dy);
  if(!length||!Number.isFinite(length))return 0;
  const inside=!!actor.room;
  const speed=inside?(sprint?4.8:3.1):mapLength(travelSpeed('walk'))*(sprint?1.55:1);
  actor.fx=dx/length;actor.fy=dy/length;
  let left=speed*Math.min(.1,dt)*Math.min(1,length),moved=0;
  while(left>1e-9){
    const stride=Math.min(left,inside?.1:.45);
    const distance=moveActor(actor,actor.fx*stride,actor.fy*stride,allowed);
    moved+=distance;left-=stride;
    if(distance<.0001)break;
  }
  actor.moving=moved>.0001;
  actor.sprinting=actor.moving&&!!sprint;
  return moved;
}
