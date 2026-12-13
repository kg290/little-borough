import {gameLength,mapLength,travelSpeed,clamp,routeLength} from './baner-world.js';
import {viewAxes} from './baner-camera.js';
import {distanceToRed} from './baner-junction.js';

export const taxiLabels={pickup:'MEET TAXI',boarding:'BOARDING',drive:'IN TAXI',alighting:'ARRIVING',dropoff:'ON FOOT'};
const pause=.8;
const ease=n=>{const t=clamp(n,0,1);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;

// Pick a rear door once per stop. A person coming from the opposite
// pavement walks behind the boot. A short connector uses its own side.
function stand(s,cab,[a,b]){
  const length=Math.hypot(cab.fx,cab.fy),dx=cab.fx/length,dy=cab.fy/length;
  const u=(a-cab.x)*dx+(b-cab.y)*dy,v=(b-cab.y)*dx-(a-cab.x)*dy;
  const span=Math.hypot(u,v),range=Math.min(8,span);
  const facing=s.overview?dx-dy:-viewAxes(-dy,dx)[1];
  const direct=s.reduced||span<5.7||Math.abs(u)>Math.abs(v);
  const side=Math.sign(direct&&v?v:facing)||-1;
  // At a pin on the road, pull up beside the player. The cab holds this
  // position for the whole exchange and merges only with its doors shut.
  const clearance=clamp((1.45-Math.abs(v))/1.93,0,1);
  const park=Math.max(1-ease(range/2.6),clearance*(1-ease((Math.abs(u)-3.45)/1.3)));
  const ox=park*(1.28*dx+side*1.93*dy),oy=park*(1.28*dy-side*1.93*dx);
  return {dx,dy,side,range,ox,oy,u:u*range/(span||1)-1.28*park,v:v*range/(span||1)+side*1.93*park};
}

export function boardRoute(s,plan){
  const {pickup,drive,dropoff}=plan;
  const [x,y]=pickup.at(-1)||[s.player.x,s.player.y];
  const [u,v]=drive[0];
  // One shared queue also drives the route ribbon, map and distance counter.
  s.route=[...pickup,...drive,...dropoff];
  s.taxi={phase:pickup.length?'pickup':'boarding',x,y,fx:u-x,fy:v-y,
    driveAt:drive.length+dropoff.length,dropAt:dropoff.length,pause,speed:0,distance:0};
  s.taxi.stand=stand(s,s.taxi,pickup.at(-2)||[s.player.x,s.player.y]);
  const [a,b]=drive.at(-1),[m,n]=drive.at(-2)||[x,y];
  s.taxi.end=stand(s,{x:a,y:b,fx:a-m,fy:b-n},dropoff[0]||[a,b]);
  s.taxi.length=routeLength([x,y],drive);
  s.moving=false;
}

export function taxiPose(s){
  const cab=s.taxi;
  if(!cab)return null;
  const occupied=cab.phase!=='pickup'&&cab.phase!=='dropoff';
  return {...(cab.phase==='drive'?s.player:cab),occupied};
}

// Keep route coordinates and collision checks on the road. Only the visible
// last steps deviate from the connector to meet the rear door.
export function taxiFrame(s){
  const cab=taxiPose(s);
  if(!cab)return null;
  const {phase,stand,end,length,distance,driveAt,dropAt}=s.taxi,p=s.player;
  if(phase==='drive'){
    const merge=Math.min(8,length/2),a=1-ease(distance/merge),b=1-ease((length-distance)/merge);
    return {...cab,x:cab.x+stand.ox*a+end.ox*b,y:cab.y+stand.oy*a+end.oy*b,seated:1,door:0,alpha:1};
  }
  const pickup=phase==='pickup'||phase==='boarding',paused=cab.occupied;
  const {dx,dy,side,range,u,v,ox,oy}=pickup?stand:end;
  const d=Math.hypot(p.x-cab.x,p.y-cab.y);
  const near=paused||d<=range+.001&&(pickup?s.route.length===driveAt+1:s.route.length===dropAt);
  const time=paused?(pickup?pause-s.taxi.pause:s.taxi.pause):0;
  const seated=ease((time-.38)/.16);
  const open=s.reduced?0:ease(time/.22),duck=s.reduced?0:ease((time-.21)/.36);
  const door=s.reduced?0:Math.min(open,ease((pause-time)/.22));
  const remaining=!pickup&&s.route.length===1?Math.hypot(p.x-s.route[0][0],p.y-s.route[0][1]):0;
  const alpha=pickup||s.route.length>1?1:ease((remaining+time*9)/2.6);
  const x=cab.x+ox,y=cab.y+oy;
  const frame={...cab,x,y,near,alpha,door,side,seated};
  if(!near)return {...frame,person:{...p,duck:0}};
  if(seated===1)return frame;
  const round=v*side< -1;
  const step=range?clamp(1-d/range,0,1):1;
  const across=round?1.4:1.93;
  const along=round?-3.08:-1.28;
  const bend=round?Math.max(.28,(-side*v-1.4)/(-side*v+across)):1;
  // A path along the street must clear the bumper before coming alongside.
  const axial=Math.abs(v)<1.35;
  const span=axial?.66:bend,turn=clamp((step-(axial?.34:0))/span,0,1);
  const rate=round?1:axial?1.8:1.4;
  const approach=mix(u,along,ease(turn));
  const lateral=mix(v,side*across,Math.min(1,step*rate));
  const a=mix(mix(approach,-1.2,open),-.87,duck);
  const b=mix(mix(lateral,side*1.74,open),side*.85,duck);
  // Face the tangent of the walk around the bumper, then turn towards the seat.
  const sign=pickup?1:-1,forward=round?1-open:0;
  let da=paused?forward:(along-u)*6*turn*(1-turn)/span;
  let db=paused?-side*(1-forward):step*rate<1?(side*across-v)*rate:0;
  if(Math.abs(da)+Math.abs(db)<.01){da=forward;db=-side*(1-forward);}
  frame.person={x:x+dx*a-dy*b,y:y+dy*a+dx*b,duck,
    fx:sign*(dx*da-dy*db),fy:sign*(dy*da+dx*db),
    step:s.step+sign*(open*(round?3:1)+duck)*1.27};
  return frame;
}

// Walk the two connectors at the normal pace. Only the middle leg is driven.
// The planner has already checked each segment, including short pin approaches.
export function advanceTaxi(s,dt){
  const cab=s.taxi,p=s.player;
  s.moving=false;
  if(cab.phase==='boarding'||cab.phase==='alighting'){
    cab.pause-=dt;
    if(cab.pause>0)return false;
    cab.phase=cab.phase==='boarding'?'drive':'dropoff';
    if(cab.phase==='drive'){
      const length=Math.hypot(cab.fx,cab.fy);
      p.fx=cab.fx/length;p.fy=cab.fy/length;
    }
    return !s.route.length;
  }
  const driving=cab.phase==='drive';
  const until=driving?cab.dropAt:cab.phase==='pickup'?cab.driveAt:0;
  let speed=mapLength(travelSpeed('walk')),stop=Infinity;
  if(driving){
    stop=s.reduced?Infinity:distanceToRed(p,s.route[0],s.t);
    cab.waiting=stop<.001;
    if(cab.waiting){cab.speed=0;return false;}
    const [[x,y],next]=s.route;
    const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
    // Brake for the last stop and sharp corners, not every point on a curve.
    const turn=next&&(dx*(next[0]-x)+dy*(next[1]-y))<.8*d*Math.hypot(next[0]-x,next[1]-y);
    const limit=Math.sqrt(Math.min(30*stop,s.route.length===until+1?30*d:turn?45+30*d:Infinity));
    speed=cab.speed=Math.min(cab.speed+dt*13,mapLength(travelSpeed('auto')),Math.max(2,limit));
  }
  let left=Math.min(dt*speed,stop);
  while(left>0&&s.route.length>until){
    const [x,y]=s.route[0],dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
    if(d){
      p.fx=dx/d;p.fy=dy/d;s.moving=true;
      if(driving)cab.distance+=Math.min(d,left);
      else s.step+=gameLength(Math.min(d,left))*1.9;
    }
    if(d>left){p.x+=p.fx*left;p.y+=p.fy*left;return false;}
    p.x=x;p.y=y;left-=d;s.route.shift();
  }
  if(s.route.length>until)return false;
  s.moving=false;
  if(cab.phase==='dropoff')return true;
  if(driving){
    cab.x=p.x;cab.y=p.y;cab.fx=p.fx;cab.fy=p.fy;
    cab.phase='alighting';cab.pause=pause;
    if(!cab.end.ox&&!cab.end.oy)cab.end=stand(s,cab,s.route[0]);
  }else cab.phase='boarding';
  return false;
}
