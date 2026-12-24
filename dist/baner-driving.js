import {westHalf} from './baner-amar.js';
import {clamp,publicWay,segment,travelSpeed} from './baner-world.js';
import {overviewVehicle,paintTraffic} from './baner-traffic.js';
export {congestion} from './baner-flow.js';
export {drawDashboard} from './baner-dashboard.js';

// Gameplay tuning in surveyed metres and seconds. The wheelbase sets the
// turning circle; the yaw limit keeps the steering useful at road speed.
const motors={
  car:{half:2.45,width:1.08,accel:5.4,brake:9,top:23,reverse:5,radius:4.9,yaw:1.46,id:3},
  motorcycle:{half:1.18,width:.49,accel:7.1,brake:10,top:26,reverse:2,radius:2.5,yaw:1.95,id:2},
  scooter:{half:1.18,width:.49,accel:4.2,brake:8,top:15,reverse:1.6,radius:1.85,yaw:2.15,id:6}
};
export const isMotor=mode=>Object.hasOwn(motors,mode);
export const isRide=mode=>mode==='bike'||mode==='auto'||isMotor(mode);
const streetKinds=new Set(['primary','secondary','tertiary','trunk','primary_link','secondary_link',
  'tertiary_link','trunk_link','residential','living_street','service','unclassified']);
const cell=n=>Math.floor(n/32);
const key=(i,j)=>i*2048+j;
const align=(a,b,step)=>a+clamp(b-a,-step,step);

function carriageways(roads){
  const grid=new Map();
  for(const road of roads){
    if(!publicWay(road)||!streetKinds.has(road.kind))continue;
    const {poly,width}=road;
    for(let k=1;k<poly.length;k++){
      const a=poly[k-1],b=poly[k],vx=b[0]-a[0],vy=b[1]-a[1],len=Math.hypot(vx,vy);
      if(!len)continue;
      const edge={a,b,fx:vx/len,fy:vy/len,road};
      const r=width/2+.1;
      for(let i=cell(Math.min(a[0],b[0])-r);i<=cell(Math.max(a[0],b[0])+r);i++){
        for(let j=cell(Math.min(a[1],b[1])-r);j<=cell(Math.max(a[1],b[1])+r);j++){
          const id=key(i,j);
          if(!grid.has(id))grid.set(id,[]);
          grid.get(id).push(edge);
        }
      }
    }
  }
  return grid;
}

// The surveyed road beside Amar Paradigm includes two parking shoulders.
function extent(road,y){return road.id===103404832?westHalf(y,road.width):road.width/2;}

export function createDriving({roads},paths,traffic,blocked){
  let grid;
  function street(x,y,heading){
    let best,score=Infinity;
    for(const edge of grid.get(key(cell(x),cell(y)))||[]){
      const {a,b,road,fx,fy}=edge;
      const d=segment(x,y,a,b)[2];
      if(d>extent(road,y))continue;
      if(!heading)return edge;
      const cost=d+4*(1-Math.abs(fx*heading.fx+fy*heading.fy));
      if(cost<score){score=cost;best=edge;}
    }
    return best;
  }
  function fits({x,y,fx,fy},m){
    if(!street(x,y)||!paths.canWalk(x,y)||blocked?.(x,y)||traffic?.median?.blocked(x,y))return false;
    // Test all four body corners and the axle between them. At a junction
    // different corners may be on different sections of the same turn.
    for(const side of [-m.width,m.width]){
      const a=x-fy*side,b=y+fx*side;
      for(const d of [-m.half,0,m.half]){
        const u=a+fx*d,v=b+fy*d;
        if(!street(u,v)||!paths.canWalk(u,v)||blocked?.(u,v)||traffic?.median?.blocked(u,v))return false;
      }
    }
    return true;
  }
  function available(p,m,dir=1){
    return (traffic?.clearance(p.x,p.y,p.fx*dir,p.fy*dir,m.width,m.half)??Infinity)>.08;
  }
  function enter(s,mode){
    if(!isMotor(mode))return false;
    grid??=carriageways(roads);
    const {x,y,fx,fy}=s.player,here=[x,y],m=motors[mode];
    const nearby=new Set();
    for(let i=cell(x-45);i<=cell(x+45);i++)for(let j=cell(y-45);j<=cell(y+45);j++){
      for(const edge of grid.get(key(i,j))||[])nearby.add(edge);
    }
    const choices=[];
    for(const edge of nearby){
      const {a,b,road}=edge;
      const [u,v,d]=segment(x,y,a,b);
      if(d>45||road.width<2*m.width+.35)continue;
      const sign=!road.oneway&&(edge.fx*fx+edge.fy*fy)<0?-1:1;
      const dx=sign*edge.fx,dy=sign*edge.fy;
      // Divided through roads have a clear centre corridor. On two-way
      // streets join on the left, inside the kerb.
      const offset=road.oneway?0:Math.min(extent(road,v)*.5,extent(road,v)-m.width-.22);
      for(const shift of [0,6,-6,12,-12]){
        const px=u+shift*dx+offset*dy,py=v+shift*dy-offset*dx;
        choices.push({x:px,y:py,fx:dx,fy:dy,cost:d+Math.abs(shift)+Math.hypot(x-px,y-py)});
      }
    }
    choices.sort((a,b)=>a.cost-b.cost);
    for(const p of choices){
      if(!fits(p,m)||!available(p,m)||!available(p,m,-1))continue;
      if(!paths.clear(here,[p.x,p.y]))continue;
      Object.assign(s.player,{x:p.x,y:p.y,fx:p.fx,fy:p.fy});
      s.mode=mode;s.drive={speed:0,steer:0,distance:0,braking:false};
      s.route=[];s.destination=null;s.moving=false;
      return true;
    }
    return false;
  }

  function leave(s){
    const p=s.player;
    grid??=carriageways(roads);
    const edge=street(p.x,p.y,p);
    if(edge){
      const {a,b,road,fx,fy}=edge;
      const [u,v]=segment(p.x,p.y,a,b);
      const r=extent(road,v)+1.15;
      // Prefer the pavement on the outside of a one-way carriageway.
      const side=road.oneway||((p.x-u)*fy-(p.y-v)*fx)>=0?1:-1;
      outer:for(const sign of [side,-side])for(const d of [0,3,-3,6,-6,9,-9]){
        const x=u+sign*r*fy+d*fx,y=v-sign*r*fx+d*fy;
        if(street(x,y)||blocked?.(x,y)||!paths.clear([p.x,p.y],[x,y]))continue;
        Object.assign(p,{x,y,fx:sign*fy,fy:-sign*fx});
        break outer;
      }
    }
    s.mode='walk';s.drive=null;s.moving=false;s.dashboard=false;
  }

  function step(s,dt,steer,throttle,brake=false){
    const p=s.player,m=motors[s.mode],v=s.drive;
    if(!m||!v||dt<=0)return;
    grid??=carriageways(roads);
    steer=clamp(steer,-1,1);throttle=clamp(throttle,-1,1);
    v.throttle=brake?0:throttle;
    v.steer=align(v.steer,steer,dt*(steer?4.8:6.4));
    const speed=v.speed,abs=Math.abs(speed);
    const stopping=brake||speed*throttle<0;
    v.braking=stopping;
    if(stopping){
      v.speed=align(speed,0,dt*m.brake*(brake?1.6:1)*(s.rain?.84:1));
      if(!v.speed)v.pause=.22;
    }else if(!throttle||v.pause>0){
      v.speed=align(speed,0,dt*(1.12+speed*speed*.002));
      v.pause=throttle?Math.max(0,(v.pause||0)-dt):0;
    }else{
      const target=throttle>0?m.top:-m.reverse;
      v.speed=align(speed,target,dt*Math.abs(throttle)*m.accel*(throttle<0?.62:1-abs/m.top*.58));
    }
    // Bound the distance of every individual footprint test even after a
    // slow frame, so a thin closure or map edge cannot be crossed in one tick.
    let remaining=(speed+v.speed)*.5*dt;
    while(Math.abs(remaining)>1e-6){
      const d=clamp(remaining,-.36,.36);
      let yaw=d*v.steer*Math.min(1/m.radius,m.yaw/Math.max(abs,1));
      if(!steer&&Math.abs(v.steer)<.02){
        // Unassisted turns; only follow small changes in the road tangent
        // after releasing the wheel nearly parallel to a carriageway.
        const lane=street(p.x+p.fx*d,p.y+p.fy*d,p);
        if(lane){
          const dot=lane.fx*p.fx+lane.fy*p.fy;
          const delta=(p.fx*lane.fy-p.fy*lane.fx)*Math.sign(dot);
          if(Math.abs(delta)<.18)yaw=delta*Math.min(1,Math.abs(d)*.68);
        }
      }
      const sin=Math.sin(yaw),cos=Math.cos(yaw);
      const fx=p.fx*cos-p.fy*sin,fy=p.fx*sin+p.fy*cos;
      const q={x:p.x+d*(p.fx+fx)/2,y:p.y+d*(p.fy+fy)/2,fx,fy};
      if(!fits(q,m)||!available(q,m,Math.sign(d))||!paths.clear([p.x,p.y],[q.x,q.y])){
        v.speed=0;v.braking=true;break;
      }
      Object.assign(p,q);
      v.distance+=Math.abs(d);
      remaining-=d;
    }
    s.moving=Math.abs(v.speed)>.03;
  }
  return {enter,step,leave};
}

export function paintDrive(c,point,s,street=false,rideDistance=(s.step||0)/1.9){
  const {player:p,mode,drive:v}=s;
  const project=street?point:overviewVehicle(point,p.x,p.y);
  if(mode==='auto'||mode==='bike'){
    const motion={player:true,speed:s.moving?travelSpeed(mode):0,braking:!s.moving,
      distance:s.reduced?0:rideDistance,t:s.reduced?0:s.t};
    paintTraffic(c,project,p.x,p.y,p.fx,p.fy,mode,1,s.night,s,motion,s.rain);
    return;
  }
  if(!v||!isMotor(mode))return;
  const owner=s.passenger?.driver;
  const motion={speed:Math.abs(v.speed),distance:s.reduced?0:v.distance,turn:v.steer,braking:v.braking,paint:owner?.paint??s.carPaint,
    reversing:v.speed<-.05,t:s.reduced?0:s.t,player:true};
  paintTraffic(c,project,p.x,p.y,p.fx,p.fy,mode==='car'?'car':'scooter',
    motors[mode].id,s.night,{outfit:owner?.outfit??s.outfit,avatar:owner?owner.avatar:s.avatar,
      guest:owner?s.outfit:s.guestOutfit,guestAvatar:owner?s.avatar:s.guestAvatar},motion,s.rain);
}
