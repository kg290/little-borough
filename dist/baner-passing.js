import {roadExtent} from './baner-amar.js';
import {roadLevel} from './baner-bypass.js';
import {clamp} from './baner-world.js';

// Only same-direction lanes on a divided road may be paired. A vehicle
// keeps its ID, wheel travel and its place in BOTH queues during a merge.
export function pose(lane,car){
  const {d,change}=car;
  if(car.turn&&lane.exit&&d>=lane.exit.start)return lane.exit.at(d);
  const a=lane.at(d);
  if(!change&&!car.shoulder)return a;
  const [x,y,dx,dy]=a;
  let across=car.shoulder||0,slope=car.slope||0;
  if(change){
    const f=clamp((d-change.start)/change.length,0,1);
    across=change.shift*f*f*(3-2*f);
    slope=change.shift*6*f*(1-f)/change.length;
  }
  const norm=Math.hypot(1,slope);
  return [x-dy*across,y+dx*across,(dx-dy*slope)/norm,(dy+dx*slope)/norm];
}

function room(target,car,seconds){
  const {d,half,speed}=car;
  const space=b=>{
    const gap=b.d-d,closing=(speed-b.speed)*Math.sign(gap);
    return Math.abs(gap)>half+b.half+2+Math.max(0,closing)*seconds+Math.max(speed,b.speed)*.55;
  };
  for(const other of target.entering)if(other!==car&&!space(other))return false;
  const cars=target.drivers;
  // Check immediate neighbours and the one behind, in case the nearest
  // follower is a slower scooter and the next vehicle is a long bus.
  let lo=0,hi=cars.length;
  while(lo<hi){
    const i=lo+hi>>1;
    if(cars[i].d<d)lo=i+1;else hi=i;
  }
  for(let i=Math.max(0,lo-2);i<Math.min(cars.length,lo+2);i++){
    if(!space(cars[i]))return false;
  }
  return true;
}

const signalTime=.7;
export function pass(lane,car,lead,position,t,dt,driver,obstacles){
  if(car.kind==='bus'||car.kind==='truck'||lane.work||car.change&&car.d>=car.change.start)return;
  const {d,speed,half,width}=car;
  const [x,y,dx,dy]=position;
  const target=lane.pair,z=roadLevel(lane.levelWay,x,y);
  const shift=target?target.offset-lane.offset:0;
  const length=Math.max(Math.abs(shift)*(car.kind==='scooter'?3:4.55),speed*1.9);
  let asked=false,closing=false,canPass=true,stalled=false;
  if(driver&&Math.abs(z-driver.z)<2.2){
    let ahead=(x-driver.x)*dx+(y-driver.y)*dy,side=(y-driver.y)*dx-(x-driver.x)*dy;
    let direction=dx*driver.fx+dy*driver.fy;
    // At a bend a fast car can be hidden by the tangent of the next
    // segment. Compare offsets where the player is, before signalling.
    if((direction>.8||target&&direction>.4)&&ahead>3&&ahead<Math.max(85,driver.speed*6)&&
        Math.abs(side)<Math.max(24,ahead*.6)){
      const [u,v,fx,fy]=lane.at(d-ahead);
      side=(v-driver.y)*fx-(u-driver.x)*fy;
      ahead+=(u-driver.x)*fx+(v-driver.y)*fy;
      direction=fx*driver.fx+fy*driver.fy;
    }
    const same=direction>.8;
    if(same&&Math.abs(side)<width+(driver.width||1)+.42){
      if(ahead>2&&ahead<Math.max(34,driver.speed*2.4)){
        asked=driver.horn;closing=driver.speed-speed>1.7;
      }
      if(ahead< -15&&ahead> -Math.max(34,speed*3.6)&&driver.speed+2<speed)stalled=true;
    }
    if(!lane.way.oneway&&Math.abs(side)<width+(driver.width||1)+1.5){
      // Ease out for an oncoming pass. A car already making room should
      // hold its line until the faster driver's rear bumper clears it.
      if(direction<-.75&&ahead<0&&ahead>-Math.max(28,(driver.speed+speed)*2.2)||
         same&&car.shoulder&&ahead> -6&&ahead<24)car.yieldUntil=t+1.2;
    }
    // Keep the through gap free for a passing player, especially one
    // approaching much faster than the traffic stream.
    if(target){
      // Allow for signalling, the entire crossing and time to straighten.
      // A driver leaving the kerb can reach the gap before we finish
      // crossing it even if their current speed is still close to zero.
      const seconds=clamp(length/Math.max(speed,1)+signalTime+.8,3.6,6);
      const average=Math.min(driver.top??Infinity,driver.speed+(driver.accel||0)*seconds/2);
      const along=average*direction;
      const inPath=side*Math.sign(shift)<-width*.6;
      if(ahead> -12&&ahead<Math.max(18,(along-speed)*seconds+14)&&
         (inPath||ahead<9)&&Math.abs(side)<Math.abs(shift)+2.5)canPass=false;
    }
  }
  // Check once more while the indicator is flashing. After the wheels
  // start crossing the line, finish the manoeuvre without snapping back.
  if(car.change){
    if(!canPass){
      car.change.target.entering.delete(car);
      car.change=null;car.cooldown=t+signalTime;
    }
    return;
  }
  if(asked||closing&&car.yields>.45)car.yieldUntil=t+2.5;
  const yielding=car.yieldUntil>t;
  // On an undivided approach drivers can make room on the left without
  // straying onto the pavement, the opposite lane or the central island.
  if(!target||lane.offset<0){
    const extent=roadExtent(lane.way,y,lane.reverse?1:-1);
    const margin=Math.max(0,extent-Math.abs(lane.offset)-width-.29);
    const wish=yielding&&(!car.turn||!lane.exit||lane.exit.start-d>22)? -Math.min(margin,1.03):0;
    const before=car.shoulder||0;
    if(wish||before){
      const move=dt*Math.min(1.18,speed*.18);
      car.shoulder=before+clamp(wish-before,-move,move);
      car.slope=(car.shoulder-before)/(dt*Math.max(4,speed));
    }
  }
  if(!target||!canPass||car.shoulder||car.turn||speed<2.8||d<lane.first+5||car.cooldown>t)return;
  const start=d+Math.max(1,speed*signalTime);
  if(start+length+10>=lane.end||lane.line-d> -24&&lane.line<start+length+22)return;
  const blocked=lead&&lead.d-d<speed*3.4+half+lead.half&&lead.d-d>half+lead.half+8&&lead.speed<car.cruise-1.25;
  const filtering=car.kind==='scooter'&&blocked&&lead.speed<5;
  const passing=shift>0&&(stalled||blocked&&!yielding);
  const returning=shift<0&&(stalled||yielding||car.returnAfter<d||car.style==='learner');
  if(!passing&&!returning)return;
  if(!room(target,car,2.5))return;
  // Check the whole sweepline for stopped cabs and crossing pedestrians.
  for(const [a,b,w,l=w,height=0] of obstacles){
    const f=(a-x)*dx+(b-y)*dy,side=((b-y)*dx-(a-x)*dy)*Math.sign(shift);
    if(Math.abs(z-height)>2.2||f< -l||f>length+speed+half+l)continue;
    if(side> -width-w&&side<Math.abs(shift)+width+w&&
      !(stalled&&f>length*.72+half+l&&Math.abs(side)<width+w))return;
  }
  car.change={target,start,length,shift,reason:filtering?'filter':passing?'pass':yielding?'yield':'return'};
  target.entering.add(car);
}

// Return the signed direction of the signal, including its lead time.
export const signal=car=>car.change?Math.sign(car.change.shift):car.shoulder?Math.sign(car.slope):0;
