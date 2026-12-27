import {roadExtent,roadShoulder} from './baner-amar.js';
import {roadLevel,bypassHeight} from './baner-bypass.js';
import {roadSurface,streetKinds} from './baner-road-surface.js';
import {pedals,bump,straighten} from './baner-handling.js';
import {carModels,vehicles,overlap} from './baner-vehicles.js';
import {clamp,publicWay,segment,travelSpeed} from './baner-world.js';
import {overviewVehicle,paintTraffic} from './baner-traffic.js';
export {congestion} from './baner-flow.js';
export {drawDashboard} from './baner-dashboard.js';

const cars=new Set(carModels.map(([id])=>id));
const motor=(mode,model)=>mode==='car'?vehicles[cars.has(model)?model:'sedan']:vehicles[mode];
// The two original rides can also arrive as path-riding snapshots in a
// timed run or an old save. Only road rides have a drive state.
export const isMotor=mode=>mode==='car'||mode==='scooter'||mode==='motorcycle';
export const isRide=mode=>mode==='bike'||mode==='auto'||isMotor(mode);
const cell=n=>Math.floor(n/32);
const key=(i,j)=>i*2048+j;

function carriageways(roads,traffic){
  const grid=new Map();
  for(const road of roads){
    // A signed, alternating work lane is open for local vehicle access in
    // the game without adding private shortcuts to taxi or walking routes.
    if(!streetKinds.has(road.kind)||!publicWay(road)&&!traffic?.diversion?.(road))continue;
    const {poly,width}=road;
    let previous;
    for(let k=1;k<poly.length;k++){
      const a=poly[k-1],b=poly[k],vx=b[0]-a[0],vy=b[1]-a[1],len=Math.hypot(vx,vy);
      if(!len)continue;
      const edge={a,b,fx:vx/len,fy:vy/len,road};
      if(previous&&road.oneway)previous.next=edge;
      previous=edge;
      const r=width/2+roadShoulder(road)+.48;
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

export function createDriving({roads},paths,traffic,blocked){
  let grid;
  function street(x,y,heading,z=0,lip=0){
    let best,score=Infinity;
    for(const edge of grid.get(key(cell(x),cell(y)))||[]){
      const {a,b,road,fx,fy}=edge;
      const d=segment(x,y,a,b)[2];
      const side=fx*(y-a[1])-fy*(x-a[0]);
      if(d>roadExtent(road,y,side)+lip||Math.abs(roadLevel(road,x,y)-z)>2.2)continue;
      if(!heading)return edge;
      const cost=d+4*(1-Math.abs(fx*heading.fx+fy*heading.fy));
      if(cost<score){score=cost;best=edge;}
    }
    return best;
  }
  function obstacle({x,y,fx,fy},m,z,lip=0){
    let hit;
    // Include both bumper centres so a narrow divider can't slip between
    // the corner samples when a car crosses it at an angle.
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const u=x-fy*i*m.width+fx*j*m.half,v=y+fx*i*m.width+fy*j*m.half;
      if(!paths.canWalk(u,v)||blocked?.(u,v))return 'wall';
      if(traffic?.median?.blocked(u,v))hit='divider';
      if(!hit&&!street(u,v,null,z,lip))hit='kerb';
    }
    return hit;
  }
  function enter(s,mode,recovering=false,pickup=false){
    if(!isRide(mode))return false;
    grid??=carriageways(roads,traffic);
    const {x,y,fx,fy}=s.player,here=[x,y],z=bypassHeight(s);
    const selected=recovering?s.drive.model:s.carModel;
    const model=mode==='car'?(cars.has(selected)?selected:'sedan'):mode;
    const m=motor(mode,model);
    const nearby=new Set();
    for(let i=cell(x-45);i<=cell(x+45);i++)for(let j=cell(y-45);j<=cell(y+45);j++){
      for(const edge of grid.get(key(i,j))||[])nearby.add(edge);
    }
    const choices=[];
    // A surveyed taxi pickup is already beside the pavement. Try it
    // before centring the car, respecting all normal traffic checks.
    if(pickup)choices.push({x,y,fx,fy,level:z,centre:true,cost:-1});
    for(const edge of nearby){
      const {a,b,road}=edge;
      const [u,v,d]=segment(x,y,a,b);
      if(d>(recovering?12:45)||road.width<2*m.width+.35||Math.abs(roadLevel(road,u,v)-z)>2.2)continue;
      const sign=!road.oneway&&(edge.fx*fx+edge.fy*fy)<0?-1:1;
      const dx=sign*edge.fx,dy=sign*edge.fy;
      // Divided through roads have a clear centre corridor. On two-way
      // streets join on the left, inside the kerb.
      const extent=roadExtent(road,v,-sign);
      const offset=road.oneway?0:Math.min(extent*.5,extent-m.width-.22);
      for(const shift of [0,6,-6,12,-12]){
        const px=u+shift*dx+offset*dy,py=v+shift*dy-offset*dx;
        choices.push({x:px,y:py,fx:dx,fy:dy,centre:!!road.oneway,level:roadLevel(road,px,py),cost:d+Math.abs(shift)+Math.hypot(x-px,y-py)});
      }
    }
    choices.sort((a,b)=>a.cost-b.cost);
    for(const p of choices){
      if(obstacle(p,m,p.level)||traffic?.contact?.(p,m,p.level))continue;
      if((traffic?.clearance(p.x,p.y,p.fx,p.fy,m.width,m.half,p.level)??Infinity)<(recovering?4:1))continue;
      if(!paths.clear(here,[p.x,p.y]))continue;
      Object.assign(s.player,{x:p.x,y:p.y,fx:p.fx,fy:p.fy});
      s.parkedCar=null;
      s.mode=mode;s.drive={model,level:p.level,line:p.centre?0:null,speed:0,steer:0,braking:false,
        distance:recovering?s.drive.distance:0,wheelDistance:recovering?s.drive.wheelDistance:0,
        door:!recovering&&mode==='car'&&!s.reduced?1:0};
      if(!recovering){s.route=[];s.destination=null;}
      s.moving=false;
      return true;
    }
    return false;
  }

  function recover(s){
    return !!s.drive&&!s.passenger&&enter(s,s.mode,true);
  }
  function leave(s,animate=false){
    const p=s.player;
    grid??=carriageways(roads,traffic);
    const level=bypassHeight(s),edge=street(p.x,p.y,p,level);
    if(edge){
      const {a,b,road,fx,fy}=edge;
      const [u,v]=segment(p.x,p.y,a,b);
      // Prefer the pavement on the outside of a one-way carriageway.
      const side=road.oneway||((p.x-u)*fy-(p.y-v)*fx)>=0?1:-1;
      outer:for(const sign of [side,-side])for(const d of [0,3,-3,6,-6,9,-9]){
        const r=roadExtent(road,v,-sign)+1.15;
        const x=u+sign*r*fy+d*fx,y=v-sign*r*fx+d*fy;
        if(street(x,y,null,level)||blocked?.(x,y)||!paths.clear([p.x,p.y],[x,y]))continue;
        if(animate&&!s.reduced&&s.mode==='car'&&s.drive&&Math.abs(s.drive.speed)<1.5){
          s.parkedCar={x:p.x,y:p.y,fx:p.fx,fy:p.fy,level,model:s.drive.model,at:s.t,
            side:Math.sign((y-p.y)*p.fx-(x-p.x)*p.fy)||1,paint:s.carPaint};
        }
        Object.assign(p,{x,y,fx:sign*fy,fy:-sign*fx});
        break outer;
      }
    }
    s.mode='walk';s.drive=null;s.moving=false;s.dashboard=false;
  }

  function step(s,dt,steer,throttle,brake=false){
    const p=s.player,v=s.drive,m=motor(s.mode,v?.model);
    if(!m||!v||dt<=0)return;
    grid??=carriageways(roads,traffic);
    steer=clamp(steer,-1,1);throttle=clamp(throttle,-1,1);
    if(v.door)v.door=s.reduced?0:Math.max(0,v.door-dt*(throttle?5.4:2.7));
    // Subdivide long frames and limit each footprint test to 36 cm.
    const count=Math.ceil(dt*60);
    for(let i=0;i<count;i++)move(s,p,v,m,dt/count,steer,throttle,brake);
    s.moving=Math.abs(v.speed)>.03;
  }
  function move(s,p,v,m,dt,steer,throttle,brake){
    if(v.rebound>0){
      v.rebound=Math.max(0,v.rebound-dt);
      if(throttle*v.impactDir>0){v.braking=true;return;}
      v.rebound=0;
    }
    const speed=v.speed,z=v.level??bypassHeight(s);
    const under=street(p.x,p.y,p,z);
    const road=under?.road,tyre=m.width*.8;
    const surface=roadSurface(road,p.x,p.y)||roadSurface(road,p.x-tyre*p.fy,p.y+tyre*p.fx)||
      roadSurface(road,p.x+tyre*p.fy,p.y-tyre*p.fx);
    const turn=pedals(s,m,dt,steer,throttle,brake,surface);
    const distance=(speed+v.speed)*.5*dt,steps=Math.ceil(Math.abs(distance)/.36);
    for(let i=0;i<steps;i++){
      const d=distance/steps;
      const lane=street(p.x+p.fx*d,p.y+p.fy*d,p,z)||under;
      const yaw=turn/steps+straighten(s,lane,d,steer);
      const sin=Math.sin(yaw),cos=Math.cos(yaw);
      const fx=p.fx*cos-p.fy*sin,fy=p.fx*sin+p.fy*cos;
      const slip=Math.sin(v.slip),forward=Math.cos(v.slip);
      const a=d*(p.fx+fx)*.5,b=d*(p.fy+fy)*.5;
      // At parking speed the rear axle follows the driven path. Pivoting
      // around the body centre catches the tail when pulling off a kerb.
      const axle=v.axle;
      const q={x:p.x+a*forward-b*slip+axle*(fx-p.fx),
        y:p.y+b*forward+a*slip+axle*(fy-p.fy),fx,fy};
      let solid=obstacle(q,m,z);
      const lip=solid==='kerb'&&Math.abs(v.speed)<=2.5&&!obstacle(q,m,z,.36);
      if(lip)solid=null;
      if(!paths.clear([p.x,p.y],[q.x,q.y]))solid='wall';
      const hit=traffic?.contact?.(q,m,z);
      const prior=hit&&overlap(p.x,p.y,p.fx,p.fy,m.width,m.half,hit.body);
      if(solid||hit&&(!prior||prior.depth<=hit.depth)){
        const other=solid?null:hit.body;
        const tx=other?-hit.ny:lane?.fx,ty=other?hit.nx:lane?.fy;
        const dot=tx*fx+ty*fy;
        // Preserve parallel momentum on a graze, then check the corrected
        // pose too so a slide cannot cut through a corner or a queue.
        const slide=solid!=='wall'&&Math.abs(dot)>.82;
        if(slide){
          const sign=Math.sign(dot);
          Object.assign(q,{x:p.x+d*dot*tx,y:p.y+d*dot*ty,fx:sign*tx,fy:sign*ty});
        }
        const canSlide=slide&&!obstacle(q,m,z)&&!traffic?.contact?.(q,m,z)&&paths.clear([p.x,p.y],[q.x,q.y]);
        const lead=other?other.car.speed*(other.dx*fx+other.dy*fy):0;
        const closing=Math.abs(v.speed-lead);
        // Keep one contact while following a bumper or sliding along
        // a kerb. Small gaps between simulation ticks are not new hits.
        const source=solid??other.car.id;
        if(v.impact?.source===source&&s.t-v.contactAt<.5)v.contactAt=s.t;
        else if(closing>1){
          v.contactAt=s.t;
          v.impact={at:s.t,source,kind:canSlide?solid||'scrape':other?'vehicle':solid,strength:Math.min(1,closing/18)*(canSlide?.25:1)};
          if(other){other.car.braking=true;other.car.speed*=canSlide?.96:.83;}
        }
        v.slip=0;
        if(!canSlide){
          v.speed=lead*v.speed>0?Math.sign(v.speed)*Math.min(Math.abs(lead),Math.abs(v.speed)):0;
          if(!v.speed&&closing>3){v.rebound=.14;v.impactDir=Math.sign(d);}
          v.braking=true;break;
        }
        v.speed*=Math.abs(dot)*.97;v.steer=0;
      }
      if(lip&&!v.kerb)bump(v,.56);
      v.kerb=lip;
      const travelled=Math.hypot(q.x-p.x,q.y-p.y);
      v.distance+=travelled;
      v.wheelDistance=(v.wheelDistance||0)+Math.sign(d)*travelled;
      Object.assign(p,q);
      if(lane)v.level=roadLevel(lane.road,q.x,q.y);
    }
  }
  return {enter,step,leave,recover};
}

export function paintParked(c,point,s,add){
  const car=s.parkedCar;
  if(!car||s.mode!=='walk'||s.reduced||s.t-car.at>=1)return;
  const {x,y,fx,fy,level,model,side,paint}=car,t=s.t-car.at;
  const raised=(a,b,z=0)=>point(a,b,z+level);
  const project=add.vehicle?raised:overviewVehicle(raised,x,y);
  const door=Math.sin(Math.PI*clamp(t/.68,0,1));
  add(x,y,()=>paintTraffic(c,project,x,y,fx,fy,'car',motor('car',model).id,s.night,null,
    {player:true,model,side,door,paint,speed:0,turn:0,distance:0,t:s.t,showcase:true},s.rain),
    true,clamp((1-t)/.28,0,1),level?[x+6,y+6]:undefined);
}

export function paintDrive(c,point,s,street=false,rideDistance=(s.step||0)/1.9){
  const {player:p,mode,drive:v}=s;
  const project=street?point:overviewVehicle(point,p.x,p.y);
  if(!v&&(mode==='auto'||mode==='bike')){
    const motion={player:true,speed:s.moving?travelSpeed(mode):0,braking:!s.moving,
      distance:s.reduced?0:rideDistance,t:s.reduced?0:s.t};
    paintTraffic(c,project,p.x,p.y,p.fx,p.fy,mode,1,s.night,s,motion,s.rain);
    return;
  }
  if(!v||!isRide(mode))return;
  const owner=s.passenger?.driver;
  const model=owner?.model??v.model;
  const motion={model,door:s.reduced?0:v.door,side:v.doorSide,wheelDistance:s.reduced?0:v.wheelDistance,
    speed:Math.abs(v.speed),distance:s.reduced?0:v.distance,turn:v.steer,braking:v.braking,paint:owner?.paint??s.carPaint,
    suspension:s.reduced?0:v.suspension,pitch:s.reduced?0:v.pitch,roll:s.reduced?0:v.roll,
    headlights:v.headlights,indicator:v.indicator,hazards:v.hazards,
    reversing:v.speed<-.05,t:s.reduced?0:s.t,player:true};
  paintTraffic(c,project,p.x,p.y,p.fx,p.fy,mode==='motorcycle'?'scooter':mode,
    motor(mode,model).id,s.night,{outfit:owner?.outfit??s.outfit,avatar:owner?owner.avatar:s.avatar,
      guest:owner?s.outfit:s.activity?.onboard?'gold':s.guestOutfit,
      guestAvatar:owner?s.avatar:s.activity?.onboard?'sunny':s.guestAvatar},motion,s.rain);
}
