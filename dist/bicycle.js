import {canStand,validPoint} from './world.js';

export const bicycleProfile={speed:6.9,acceleration:3.8,coast:2.2,braking:12,turn:3.3,halfLength:.48,radius:.22};
export function newBicycle(){return {x:12.8,y:12.95,angle:0,speed:0};}
function onLane(scene,x,y) {
  return scene.rideZones?.some(([left,top,right,bottom])=>x>=left&&x<=right&&y>=top&&y<=bottom);
}
export function fitsBicycle(scene,x,y,angle){
  const {halfLength,radius}=bicycleProfile;
  for(const distance of [-halfLength,0,halfLength]){
    const hx=x+Math.cos(angle)*distance,hy=y+Math.sin(angle)*distance;
    if(!onLane(scene,hx,hy)||!canStand(scene,hx,hy,radius))return false;
  }
  return true;
}
export function nearBicycle(bike,x,y,clearance=.32){
  const ux=Math.cos(bike.angle),uy=Math.sin(bike.angle),dx=x-bike.x,dy=y-bike.y;
  const along=Math.max(-.48,Math.min(.48,dx*ux+dy*uy));
  return Math.hypot(dx-ux*along,dy-uy*along)<clearance;
}
export function bicycleApproach(scene,bike){
  const cos=Math.cos(bike.angle),sin=Math.sin(bike.angle);
  for(const [dx,dy] of [[-sin,cos],[sin,-cos],[-cos,-sin],[cos,sin]]){
    for(const n of [.74,1.05]){
      const x=bike.x+dx*n,y=bike.y+dy*n;
      if(canStand(scene,x,y)&&!nearBicycle(bike,x,y,.41))return [x,y];
    }
  }
  return null;
}
export function canPark(scene,bike){
  if(bike.speed>.3)return false;
  return scene.rideZones.some(([x0,y0,x1,y1])=>bike.x>=x0&&bike.x<=x1&&bike.y>=y0&&bike.y<=y1&&
    Math.min(bike.x-x0,x1-bike.x,bike.y-y0,y1-bike.y)<1.18);
}
export function validSavedBike(scene,record){
  return !!record&&validPoint(record.position)&&Number.isFinite(record.angle)&&fitsBicycle(scene,...record.position,record.angle);
}
export function restoreBicycle(scene,record){
  if(validSavedBike(scene,record)){
    return {x:record.position[0],y:record.position[1],angle:record.angle,speed:0};
  }
  return newBicycle();
}
export function pedal(bike,scene,dt,input,brake){
  const [dx,dy]=input,demand=Math.min(1,Math.hypot(dx,dy)),s=bicycleProfile;
  if(demand>.04){
    const target=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(target-bike.angle),Math.cos(target-bike.angle));
    const maxTurn=(bike.speed<.4?9:s.turn)*dt;
    const turned=bike.angle+Math.max(-maxTurn,Math.min(maxTurn,diff));
    if(fitsBicycle(scene,bike.x,bike.y,turned))bike.angle=turned;
  }
  const goal=brake?0:s.speed*demand;
  const amount=(brake?s.braking:goal>bike.speed?s.acceleration:s.coast)*dt;
  bike.speed+=Math.sign(goal-bike.speed)*Math.min(Math.abs(goal-bike.speed),amount);
  let left=bike.speed*dt,travelled=0;
  while(left>.00001){
    const distance=Math.min(.12,left);
    const x=bike.x+Math.cos(bike.angle)*distance,y=bike.y+Math.sin(bike.angle)*distance;
    if(!fitsBicycle(scene,x,y,bike.angle)){bike.speed=0;break;}
    bike.x=x;bike.y=y;travelled+=distance;left-=distance;
  }
  return travelled;
}

const angleDifference=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
function clearTurn(scene,point,from,to){
  const shortest=angleDifference(from,to);
  for(const turn of [shortest,shortest-Math.sign(shortest)*2*Math.PI]){
    const steps=Math.ceil(Math.abs(turn)/.12);
    let clear=true;
    for(let i=1;i<=steps;i++){
      if(!fitsBicycle(scene,...point,from+turn*i/steps)){clear=false;break;}
    }
    if(clear)return turn;
  }
  return null;
}
function clearLeg(scene,from,to,initialAngle) {
  const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy);
  if(len<.00001)return true;
  const angle=Math.atan2(dy,dx);
  if(Number.isFinite(initialAngle)&&clearTurn(scene,from,initialAngle,angle)===null)return false;
  const steps=Math.ceil(len/.11);
  for(let i=0;i<=steps;i++){
    if(!fitsBicycle(scene,from[0]+dx*i/steps,from[1]+dy*i/steps,angle))return false;
  }
  return true;
}
function clearPivot(scene,x,y){
  const {halfLength,radius}=bicycleProfile;
  if(!canStand(scene,x,y,halfLength+radius))return false;
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8;
    if(!onLane(scene,x+Math.cos(angle)*halfLength,y+Math.sin(angle)*halfLength))return false;
  }
  return true;
}
export function planRide(scene,bike,goal){
  if(!validPoint(goal)||!onLane(scene,...goal)||!canStand(scene,...goal,bicycleProfile.radius))return null;
  const start=[bike.x,bike.y];
  if(clearLeg(scene,start,goal,bike.angle))return [goal.slice()];
  // A half-tile grid supplies safe pivots. Keep only the longest unobstructed legs.
  const open=[{point:start,cost:0,rank:0,parent:null}],best=new Map(),pivots=new Map();
  while(open.length){
    open.sort((a,b)=>b.rank-a.rank);
    const current=open.pop(),[x,y]=current.point,initial=!current.parent;
    if(!initial&&current.cost>best.get(x+','+y))continue;
    if(!initial&&clearLeg(scene,current.point,goal)){
      const chain=[goal.slice()];
      for(let node=current;node.parent;node=node.parent)chain.unshift(node.point);
      const route=[];
      let from=start,angle=bike.angle;
      for(let first=0;first<chain.length;){
        let last=chain.length-1;
        while(last>=first&&!clearLeg(scene,from,chain[last],angle))last--;
        if(last<first)return null;
        const target=chain[last];
        route.push(target);angle=Math.atan2(target[1]-from[1],target[0]-from[0]);
        from=target;first=last+1;
      }
      return route;
    }
    const range=initial?2:1;
    for(let i=-range;i<=range;i++)for(let j=-range;j<=range;j++){
      const nx=(Math.round(x*2)+i)/2,ny=(Math.round(y*2)+j)/2,key=nx+','+ny;
      const step=Math.hypot(nx-x,ny-y),cost=current.cost+step;
      if(step<.001||cost>=(best.get(key)??Infinity)-.00001)continue;
      if(!pivots.has(key))pivots.set(key,clearPivot(scene,nx,ny));
      if(!pivots.get(key)||!clearLeg(scene,current.point,[nx,ny],initial?bike.angle:null))continue;
      best.set(key,cost);
      open.push({point:[nx,ny],parent:current,cost,rank:cost+Math.hypot(goal[0]-nx,goal[1]-ny)});
    }
  }
  return null;
}
export function followRideWaypoints(scene,bike,route,dt){
  if(dt<=0)return 0;
  if(!route.length)return pedal(bike,scene,dt,[0,0],true);
  const target=route[0],dx=target[0]-bike.x,dy=target[1]-bike.y,distance=Math.hypot(dx,dy);
  const reach=()=>{
    bike.x=target[0];bike.y=target[1];bike.speed=0;route.shift();
  };
  if(distance<.025&&fitsBicycle(scene,...target,bike.angle)){reach();return distance;}
  const heading=Math.atan2(dy,dx),turn=Math.abs(angleDifference(bike.angle,heading));
  const input=[dx/distance,dy/distance];
  if(turn>.002){
    if(bike.speed>.01){
      const rolled=pedal(bike,scene,dt,[0,0],true);
      if(bike.speed<=.01){
        const updated=planRide(scene,bike,route.at(-1));
        route.splice(0,route.length,...(updated??[]));
      }
      return rolled;
    }
    const arc=clearTurn(scene,[bike.x,bike.y],bike.angle,heading);
    if(arc===null){route.length=0;return 0;}
    const nextAngle=bike.angle+Math.sign(arc)*Math.min(Math.abs(arc),1);
    const before=bike.angle;
    pedal(bike,scene,dt,[Math.cos(nextAngle),Math.sin(nextAngle)],true);
    if(bike.angle===before)route.length=0;
    return 0;
  }
  const limit=Math.min(bicycleProfile.speed,Math.sqrt(2*bicycleProfile.braking*distance));
  const braking=bike.speed+bicycleProfile.braking*dt>limit && bike.speed>.18;
  const demand=Math.max(.05,limit/bicycleProfile.speed);
  const moved=pedal(bike,scene,dt,input.map(v=>v*demand),braking);
  if(moved>=distance-.002&&fitsBicycle(scene,...target,bike.angle)){reach();return distance;}
  if(!moved&&!braking)route.length=0;
  return moved;
}

// Draw the wheels in their ground-plane heading, including the wheel seen nearly edge-on.
export function drawBicycle(ctx,point,bike,occupied=false,phase=0){
  const co=Math.cos(bike.angle),si=Math.sin(bike.angle);
  const [cx,cy]=point(bike.x,bike.y);
  const hx=(co-si)*8.7,hy=(co+si)*4.35;
  const pos=(a,z)=>[Math.round(cx+a*hx),Math.round(cy+a*hy-z)];
  const line=(a,b,col)=>{
    let [x,y]=a;const dx=Math.abs(b[0]-x),dy=-Math.abs(b[1]-y),sx=x<b[0]?1:-1,sy=y<b[1]?1:-1;let err=dx+dy;
    ctx.fillStyle=col;
    for(;;){ctx.fillRect(x,y,1,1);if(x===b[0]&&y===b[1])break;const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}}
  };
  function wheel(a){
    const [x,y]=pos(a,5),rx=Math.max(2,Math.round(2+Math.abs(co-si)*2.9));
    const skew=(co+si)*1.5;
    for(let i=0;i<20;i++){
      const theta=i*Math.PI/10,theta2=(i+1)*Math.PI/10;
      const pt=t=>[Math.round(x+Math.cos(t)*rx),Math.round(y+Math.cos(t)*skew+Math.sin(t)*4.9)];
      line(pt(theta),pt(theta2),i>11?'#364748':'#263b3f');
      if(i%5===0)line([x,y],pt(theta),'#94aaa5');
    }
    ctx.fillStyle='#e7c285';ctx.fillRect(x,y,1,1);
  }
  const rear=pos(-1,5),front=pos(1,5),crank=pos(.0,5),seat=pos(-.35,12),fork=pos(.62,12);
  line(pos(-1,0),pos(1,0),'#6475638c');wheel(-1);wheel(1);
  for(const [a,b] of [[rear,seat],[seat,crank],[rear,crank],[crank,fork],[seat,fork],[fork,front]]){
    line(a,b,'#713e2b');line([a[0],a[1]-1],[b[0],b[1]-1],'#d27b38');
  }
  line(seat,pos(-.40,14),'#596464');let [x,y]=pos(-.42,14);ctx.fillStyle='#3e3c35';ctx.fillRect(x-3,y,5,2);
  line(fork,pos(.62,16),'#556562');line(pos(.62,16),pos(.86,17),'#374547');
  const pedalY=occupied?Math.round(Math.sin(phase)*2):1;line(crank,[crank[0]+2,crank[1]+pedalY],'#415150');
  if(!occupied)line(pos(-.12,5),pos(-.35,0),'#545a52');
}
