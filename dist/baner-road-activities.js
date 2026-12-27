import {clamp,distance,metres,segment} from './baner-world.js';
import {brakingCue} from './baner-handling.js';
import {vehicles} from './baner-vehicles.js';

export function raceTime(t){
  const ticks=Math.round(t*100);
  return Math.floor(ticks/6000)+':'+String(Math.floor(ticks/100)%60).padStart(2,'0')+'.'+String(ticks%100).padStart(2,'0');
}

// A road can double back underneath itself. Give gates an ordered
// station, a tangent and the height of that particular carriageway.
function track({points,heights,pickup}){
  const path=[],gates=[];
  let total=0;
  for(const [i,[x,y]] of points.entries()){
    if(i)total+=distance(points[i-1],points[i]);
    path.push({p:[x,y,heights?.[i]||0],d:total});
  }
  const count=Math.max(1,Math.round(total/(pickup?130:95)));
  let j=1;
  for(let n=1;n<=count;n++){
    const d=total*n/count;
    while(j<path.length-1&&path[j].d<d)j++;
    const a=path[j-1],b=path[j],l=b.d-a.d||1,u=clamp((d-a.d)/l,0,1);
    const [x,y,z]=a.p.map((v,k)=>v+u*(b.p[k]-v));
    gates.push({x,y,z,d,fx:(b.p[0]-a.p[0])/l,fy:(b.p[1]-a.p[1])/l,last:n===count});
  }
  return {path,gates,total};
}

export function nearestTurn(here,route,from=0,limit=180){
  let a=here,dir=0,metres=0,bend=0,start=0;
  for(let i=from;i<route.length;i++){
    const b=route[i];
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    if(len<1.6)continue;
    const angle=Math.atan2(dy,dx);
    if(metres>0){
      const delta=Math.atan2(Math.sin(angle-dir),Math.cos(angle-dir));
      // A turn filleted for steering is several short bends, each too
      // small to identify alone. Don't merge long curves or a chicane.
      if(metres-start>15||delta*bend<=0||Math.abs(delta)<.08)bend=0;
      if(!bend)start=metres;
      bend+=delta;
      if(Math.abs(bend)>.64)return {side:Math.abs(bend)>2.55?'U-turn':bend>0?'Right':'Left',metres:Math.round(start)};
    }
    dir=angle;metres+=len;a=b;
    if(metres>limit)break;
  }
  return null;
}

export function startDrive(s,course,returnPos,startAt){
  const {path,gates,total}=track(course);
  const taxi=!!course.pickup;
  s.activity={course,returnPos,startAt,taxi,path,gates,total,elapsed:0,index:0,contacts:0,
    peak:0,station:0,nearest:1,started:false,skids:0,density:s.trafficDensity};
  s.destination={name:taxi?'Pick up · '+course.from:course.name,approach:taxi?course.pickup:course.points.at(-1)};
  s.destination.pos=s.destination.approach;
  s.route=taxi?[course.pickup]:path.slice(1).map(q=>q.p);
  return s.activity;
}

export function atStop(s){
  const a=s.activity;
  if(!a?.taxi||a.finished||a.onboard&&a.index<a.gates.length-1)return false;
  const goal=a.onboard?a.course.dropoff:a.course.pickup;
  return Math.hypot(goal[0]-s.player.x,goal[1]-s.player.y)<6.2&&Math.abs(s.drive.speed)<.85;
}
export function driveAction(s){
  const a=s.activity;
  if(!atStop(s))return null;
  s.drive.doorSide=-1;
  s.drive.door=+!s.reduced;
  if(!a.onboard){
    a.onboard=true;
    const goal=a.course.dropoff;
    s.destination={name:a.course.to,approach:goal,pos:goal};
    s.route=a.path.slice(1).map(q=>q.p);
    return 'boarded';
  }
  a.index=a.gates.length;a.finished=true;a.onboard=false;
  return 'finish';
}

function locate(s,a,gate){
  const {x,y}=s.player;
  // Scan the current leg only, in either direction, so a missed gate
  // doesn't disappear from the ribbon when taking a wrong turn.
  const path=a.path;
  let i=a.nearest,best=Infinity,index=i,station=0;
  while(i>1&&path[i-1].d>a.station-60)i--;
  for(;i<path.length;i++){
    const l=path[i-1],r=path[i];
    if(l.d>gate.d+5)break;
    const [px,py,dist]=segment(x,y,l.p,r.p);
    if(dist<best){best=dist;index=i;station=l.d+Math.hypot(px-l.p[0],py-l.p[1]);}
  }
  const wrong=station>gate.d+1||best>10;
  a.station=clamp(station,0,gate.d);
  if(a.nearest!==index||a.wrong!==wrong){
    a.nearest=index;a.wrong=wrong;
    s.route=wrong?[[gate.x,gate.y,gate.z]]:path.slice(index).map(q=>q.p);
  }
}

export function advanceDrive(s,dt,now){
  const a=s.activity,v=s.drive;
  if(!a||!v||a.finished)return;
  if(a.startAt!=null){
    a.countdown=Math.max(0,Math.ceil((a.startAt-now)/1000));
    if(a.countdown>0)return;
    a.started=true;
    a.elapsed=Math.max(0,(now-a.startAt)/1000);
  }else{
    if(a.taxi&&!a.onboard)return;
    if(Math.abs(v.speed)>.1)a.started=true;
    if(!a.started)return;
    a.elapsed+=dt;
  }
  if(v.impact&&v.impact!==a.impact){
    a.impact=v.impact;
    if(v.impact.strength>.06)a.contacts++;
  }
  a.peak=Math.max(a.peak,Math.round(Math.abs(v.speed)*3.6));
  if(v.skid>.36&&Math.abs(v.speed)>6)a.skids+=dt;
  const gate=a.gates[a.index],p=s.player;
  const x=p.x-gate.x,y=p.y-gate.y,along=x*gate.fx+y*gate.fy;
  const across=y*gate.fx-x*gate.fy;
  if((!a.taxi||!gate.last)&&Math.abs(across)<5.65&&Math.abs(along)<4.8&&
     Math.abs((v.level||0)-gate.z)<2.2&&v.speed>0&&p.fx*gate.fx+p.fy*gate.fy>.12){
    a.index++;
    if(gate.last){a.finished=true;return 'finish';}
    locate(s,a,a.gates[a.index]);
    return 'gate';
  }
  locate(s,a,gate);
}

function turnCue(s,a){
  // Measure along the actual course. Being one lane off the painted
  // route must not turn a straight segment into a last-minute left.
  let i=a.nearest-1;
  while(i>0&&a.path[i].d>a.station-12)i--;
  const behind=a.station-a.path[i].d;
  const turn=nearestTurn(a.path[i].p,a.course.points,i+1,180+behind);
  if(!turn)return;
  const d=Math.round(turn.metres-behind),side=turn.side.toUpperCase();
  if(d< -10)return;
  if(d<=10)return side+' NOW';
  if(s.drive.speed>8&&d<=brakingCue(s,vehicles[s.drive.model]))return 'BRAKE · '+side+' '+metres(d);
  return side+' IN '+metres(d);
}

export function progress(s){
  const a=s.activity,{course,taxi,gates,index,elapsed}=a;
  const left=a.finished?0:taxi&&!a.onboard?Math.hypot(s.player.x-course.pickup[0],s.player.y-course.pickup[1]):
    Math.max(0,a.total-a.station);
  const done=a.finished?100:taxi&&!a.onboard?0:Math.round(100*(1-left/a.total));
  let status;
  if(a.countdown)status='START IN '+a.countdown;
  else if(a.wrong)status='RETURN TO ROUTE';
  else if(taxi){
    const drop=a.onboard&&a.index===a.gates.length-1;
    if(drop&&left<=brakingCue(s,vehicles[s.drive.model])&&s.drive.speed>3)status='BRAKE · PULL LEFT';
    else if(!a.onboard||drop&&left<30)status=atStop(s)?(drop?'DROP OFF':'PICK UP'):'PULL OVER';
    else status=turnCue(s,a)||'TAXI · '+raceTime(elapsed);
  }else if(!a.started)status='ACCELERATE TO START';
  else status=turnCue(s,a)||'GATE '+Math.min(index+1,gates.length)+'/'+gates.length+' · '+raceTime(elapsed);
  return {left,done,status};
}

export const recordKey=(course,model,density)=>(course.pickup?'cab/':'drive/')+course.id+'/'+model+'/'+density;
export function saveResult(s){
  const {course,contacts,skids,elapsed,taxi,peak}=s.activity;
  const key=recordKey(course,s.drive.model,s.activity.density);
  const score=taxi?Math.max(1,100-contacts*12-Math.ceil(skids*5)):elapsed;
  const old=s.best[key],record=!old||(taxi?score>old:score<old);
  if(record)s.best[key]=score;
  return {score,record,key,elapsed,contacts,peak,best:s.best[key]};
}
