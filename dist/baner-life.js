import {drawPerson} from './baner-people.js';
import {drawShelter} from './baner-shelters.js';
import {wetMotion} from './baner-atmosphere.js';
import {drawVehicle} from './baner-roads.js';
import {overviewVehicle,paintTraffic} from './baner-traffic.js';
import {frontDoor,dwellTime} from './baner-flow.js';
import {spriteDirection} from './baner-camera.js';
import {drawGreen} from './baner-green.js';
import {clamp,distance} from './baner-world.js';
import {forecourt} from './baner-forecourt.js';
import {paintYards} from './baner-neighbour-yards.js';
import {paintVerges} from './baner-neighbour-verges.js';
import {paintWorks} from './baner-neighbour-works.js';
import {paintOrchid} from './baner-neighbour-orchid.js';
import {paintLaneFour} from './baner-neighbour-lane-four.js';
import {paintEmirusGrounds} from './baner-neighbour-emirus.js';
import {paintSerenade} from './baner-neighbour-serenade.js';
import {paintRajyog} from './baner-neighbour-rajyog.js';
import {paintWestern} from './baner-neighbour-western.js';
import {paintNaidu} from './baner-neighbour-naidu.js';
import {paintVinayak} from './baner-neighbour-vinayak.js';
import {paintSideCourts} from './baner-neighbour-courts.js';
import {paintDepot} from './baner-neighbour-depot.js';
import {paintVeerbhadra} from './baner-neighbour-veerbhadra.js';
import {crossingActive,crossingZone,crossingClear} from './baner-rear.js';
import {highStreet} from './baner-highstreet.js';
import {vendors} from './baner-vendors.js';
import {shrineVerge} from './baner-shrines.js';
import {blockVerge} from './baner-blocks.js';
import {roadLevel,bypassHeight} from './baner-bypass.js';
import {roadShoulder} from './baner-amar.js';
import {bodies,vehicles} from './baner-vehicles.js';

const random=n=>{const a=Math.sin(n*.781)*41763.873;return a-Math.floor(a);};
const templates=new WeakMap();
export function streetTemplate(road){
  if(templates.has(road))return templates.get(road);
  const segments=[];
  let length=0;
  for(let i=1;i<road.poly.length;i++){
    const a=road.poly[i-1],b=road.poly[i],len=distance(a,b);
    if(!len)continue;
    segments.push({a,dx:(b[0]-a[0])/len,dy:(b[1]-a[1])/len,start:length,end:length+len});
    length+=len;
  }
  function at(t,side){
    // A vehicle samples its lane several times per frame. Long avenues can
    // contain hundreds of segments. At a joint keep the earlier heading.
    let first=0,last=segments.length-1;
    while(first<last){
      const mid=(first+last)>>>1;
      if(t<=segments[mid].end)last=mid;
      else first=mid+1;
    }
    const s=segments[first];
    const {a,dx,dy,start}=s;
    return [a[0]+dx*(t-start)-side*dy,a[1]+dy*(t-start)+side*dx,dx,dy];
  }
  const props=[];
  const wide=road.width>=7;
  const gap=wide?11:17;
  for(let i=0;i<length/gap;i++){
    const id=road.id+i*31,d=gap*(i+.15+.65*random(id));
    if(d>length-2)break;
    const side=road.oneway?-1:(i%2?1:-1);
    const [x,y]=at(d,side*(road.width/2+roadShoulder(road)+1.2));
    const k=random(id+1),light=wide&&i%4===1;
    // Leave some wide-road bays empty. Only surveyed blocks place vendors.
    if(light||!wide||k>=.14)props.push({x,y,id,kind:light?'lamp':k<.8?'tree':'scooter'});
    if(road.kind==='residential'&&i%3===1){
      const [u,v]=at(d,-side*(road.width/2+2));
      props.push({x:u,y:v,id:id+2,kind:'tree'});
    }
  }
  // Distance to the upstream stop line, measured in the direction of travel.
  const crossing=road.id===239844585?-43.1:road.id===250162145?-28.2:null;
  const line=segments.find(s=>s.a[0]===crossing);
  const stop=road.id===103404832?length-23:line?line.start-10:null;
  const output={at,length,props,stop};
  templates.set(road,output);
  return output;
}
export function lamp(c,night){
  c.fillStyle='#363c3a';c.fillRect(-2,-51,3,52);c.fillRect(-3,-9,5,10);
  c.fillStyle='#aca999';c.fillRect(-1,-51,1,41);
  for(let i=0;i<5;i++)c.fillRect(i,-51-i,2,2);
  c.fillRect(5,-55,10,1);c.fillStyle='#42494b';c.fillRect(10,-56,10,3);
  c.fillStyle=night>.3?'#fff8bb':'#dfd6af';c.fillRect(11,-53,8,2);
  c.fillStyle='#e9ba4d';c.fillRect(-2,-12,3,2);c.fillRect(-2,-17,3,2);
}
export function pedestrian(c,x,y,options,scale=.68){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
  drawPerson(c,[0,0],options);c.restore();
}
export function playerSprite(c,point,state){
  const p=state.player;
  const [x,y]=point(p.x,p.y);
  c.save();c.translate(Math.round(x),Math.round(y));
  c.fillStyle='#25363866';c.beginPath();c.ellipse(0,0,9,3,0,0,Math.PI*2);c.fill();
  pedestrian(c,0,0,{...p,moving:state.moving,step:state.step,outfit:state.outfit,avatar:state.avatar,
    reduced:state.reduced,t:state.t,sprinting:state.sprinting,umbrella:state.rain,tasting:state.tasting},.8);
  c.restore();
}
export const customVerge=(x,y)=>shrineVerge(x,y)||blockVerge(x,y)||x>=-51&&x<49&&y>=-112&&y<78||
  x>=-256&&x< -155&&y> -172&&y< -144||
  x>=-68&&x<=12&&y>=265&&y<333||x>=-100&&x<=1&&y>298&&y<391||
  x>=340&&x<383&&y>=24&&y<174||
  // The oblique Baner Road verge ends at the depot wall. The service
  // yard itself uses its own mapped boundary in the planting pass.
  x>=-368&&x< -308&&Math.abs(y-.41*x-60)<7||
  x> -341&&x< -284&&y< -76&&y> -106&&y<.392*x+28||
  x>27&&x<54&&y< -166&&y> -205||x>=86&&x<=113&&y< -125&&y> -236||
  x>164&&x<220&&y> -177&&y< -139||x>245&&x<286&&y> -100&&y< -5||
  x>=238&&x<=286&&y>=-5&&y<21||
  x> -156&&x< -115&&y> -182&&y< -130||x> -81&&x< -32&&y> -180&&y< -123||
  x>=49&&x<=67&&y>=-56&&y<=41||x>=49&&x<=85&&y>=-85&&y< -56||
  x>=-32&&x<9&&y>=-299&&y< -112||
  x>=9&&x<=72&&y>=-151&&y< -110||
  x>=580&&x<620&&y>231&&y<254||x>=620&&x<691&&y>211&&y<254||
  x>=-321&&x< -51&&Math.abs(y-37-.4*x)<=28||
  x>=-75&&x< -51&&y>16&&y<55||
  x>=49&&x<=130&&y>.44*x+22&&y<.44*x+63||
  x>=161&&x<=168&&y>=51&&y<=62|| // Upsouth's walk-up entrance
  // Leave the shop sight lines to their smaller entrance planting.
  x>169&&x<179&&y>27&&y<31||x>160&&x<163&&y>79&&y<81||
  x> -51&&x< -48&&y> -305&&y< -302||
  x> -96&&x< -94&&y>106&&y<109|| // Bhagvati counter
  x>=123&&x<=268&&Math.abs(y-45-.403*x)<24||
  x>=265&&x<=375&&Math.abs(y-61-.35*x)<26||
  x>=280&&x<=311&&y>=-459&&y<=-334||x>=327&&x<=337&&y>=-410&&y<=-372;

export function updateTraffic(state,cab){
  const {player,mode,traffic,t,reduced,time,drive,bus,walkers,trafficDensity}=state;
  const z=bypassHeight(state);
  let focus;
  const moving=cab?[[cab.x,cab.y,1.07,2.5]]:[];
  if(cab&&z)moving[0].push(z);
  walkers?.blockers?.(t,moving);
  const parked=state.parkedCar;
  if(parked&&mode==='walk'&&t-parked.at<1){
    const body=bodies[parked.model]||bodies.sedan;
    moving.push([parked.x,parked.y,body.width,body.half,parked.level,parked.fx,parked.fy]);
  }
  const walker=cab?.person||(!cab?.occupied&&player);
  if(bus?.coach)moving.push([bus.coach.x,bus.coach.y,1.5,5.9]);
  else if(drive){
    const body=vehicles[drive.model]||vehicles[mode]||vehicles.sedan;
    const {x,y,fx,fy}=player;
    focus={x,y,fx,fy,z,width:body.width,speed:drive.speed,top:body.top,
      accel:drive.throttle>0&&!drive.braking?body.accel*drive.throttle:0,horn:t-state.hornAt<.7&&t>=state.hornAt};
    moving.push([x,y,body.width+.04,body.half+.04,z,fx,fy]);
  }
  else if(walker){
    const width=!cab&&mode==='auto'?1.7:.7;
    moving.push(z?[walker.x,walker.y,width,width,z]:[walker.x,walker.y,width]);
    // Vehicles already on the stripes finish crossing before the beacon
    // grants a walk phase. A driver on this street never stops itself.
    if((mode==='walk'||mode==='bike')&&crossingActive(walker)&&crossingClear(traffic))
      moving.push(crossingZone);
  }
  traffic.begin(reduced&&!drive?0:t,moving,time,state.activity?.density??trafficDensity,focus,player);
}

export function streets(c,roads,point,state,night,add,glow,visible,cab){
  const players=state.playerScreens||[state.screen];
  const t=state.reduced?0:state.t;
  if(!state.drive||state.passenger)updateTraffic(state,cab);
  function streetlight(x,y){
    const [u,v]=point(x,y);
    if(players.some(([x,y])=>Math.abs(u+7-x)<=18&&Math.abs(v-y)<=55))return;
    add(x,y,()=>{
      c.translate(Math.round(u),Math.round(v));
      lamp(c,night);
      if(night){
        c.globalCompositeOperation='screen';c.globalAlpha=night;
        glow(c,15,-53,26,'#ffbf6ecc');
        c.scale(1,.52);glow(c,15,-3,46,'#ffc67793');
      }
    });
  }
  for(const road of roads){
    if(road.kind==='rail'||road.width<4.5)continue;
    const {length,props}=streetTemplate(road);
    if(!length)continue;
    for(const {x,y,id,kind} of props){
      if(!visible(x,y,95))continue;
      if(customVerge(x,y)||state.traffic.atBusBay?.(x,y))continue;
      const [u,v]=point(x,y);
      if(kind==='lamp'){streetlight(x,y);continue;}
      if(kind==='tree'){
        c.fillStyle='#38392c38';c.beginPath();c.ellipse(u+14,v-4,26,9,-.19,0,7);c.fill();
      }
      add(x,y,()=>{
        c.translate(Math.round(u),Math.round(v));
        if(kind==='tree'){
          const size=.86+random(id+54)*.57;
          c.scale(size,size);
          if(players.some(([x,y])=>Math.abs(u-x)<35&&v>y-19&&v<y+100))c.globalAlpha=.32;
          drawGreen(c,id,id%8===0?'palm':'tree',night);
        }else drawVehicle(c,()=>[0,0],0,0,1,0,'parked',id,0);
      });
    }
    roadTraffic(road,t,visible,state,(x,y,dx,dy,kind,id,motion)=>{
      const rise=roadLevel(road,x,y);
      wetMotion(c,point,state,x,y,dx,dy,kind,id,motion,rise);
      const trafficPoint=rise?(a,b,z=0)=>point(a,b,rise+z):point;
      const [u,v]=trafficPoint(x,y);
      add(x,y,()=>{
        if(kind==='walk')pedestrian(c,u,v,walker(state,id,dx,dy,motion));
        else{
          c.globalAlpha*=motion.opacity;
          if(players.some(([x,y])=>Math.abs(u-x)<(kind==='bus'?48:kind==='truck'?38:20)&&v>y-5&&v<y+26))c.globalAlpha=.4;
          paintTraffic(c,overviewVehicle(trafficPoint,x,y),x,y,dx,dy,kind,id,night,null,
            state.reduced?{...motion,t:0,distance:0}:motion,state.rain);
        }
      },true,1,rise?[x+6,y+6]:undefined);
    });
  }
}

export function walker(state,id,fx,fy,motion){
  return {kind:'walker',id,fx,fy,t:state.t,reduced:state.reduced,
    moving:!state.reduced&&motion.speed>0,step:motion.distance*4.4+id%19,
    umbrella:motion.umbrellaOpen==null?state.rain:motion.umbrellaOpen>0,umbrellaOpen:motion.umbrellaOpen};
}

export function roadTraffic(road,t,visible,state,paint){
  if(state.filmActor){
    const draw=paint;
    paint=(x,y,dx,dy,kind,id,motion)=>{
      state.filmActor(road,x,y,dx,dy,kind,id,motion);
      draw(x,y,dx,dy,kind,id,motion);
    };
  }
  state.traffic.draw(road,visible,paint,state.bus?.coach);
  state.walkers(road,t,visible,paint,state);
}

function busPlate(c,u,v,p,night){
  c.translate(Math.round(u),Math.round(v));c.scale(.74,.74);
  const light=night>.38?'#ffedb3':'#f7f0d9';
  c.fillStyle='#30363a';c.fillRect(-1,-39,2,39);c.fillRect(-2,-4,4,4);
  c.fillStyle='#abb1a3';c.fillRect(-1,-37,1,31);
  c.fillStyle='#e7b54b';c.fillRect(-1,-13,2,2);c.fillRect(-1,-9,2,2);
  c.translate(0,-10);
  c.fillStyle='#233637';c.fillRect(-17,-46,34,18);
  c.fillStyle=light;c.fillRect(-16,-45,32,16);
  c.fillStyle='#a83527';c.fillRect(-16,-45,32,9);
  c.fillStyle=light;c.fillRect(-14,-44,7,6);c.fillRect(-13,-38,1,1);c.fillRect(-9,-38,1,1);
  c.fillStyle='#293f44';c.fillRect(-13,-43,5,3);
  c.textAlign='center';c.textBaseline='middle';c.font='bold 6px sans-serif';
  c.fillStyle=light;c.fillText('PMPML',4,-40,20);
  c.fillStyle='#17383a';c.font='bold 5px sans-serif';c.fillText(p.name||'BUS STOP',0,-32,30);
}

export function busStops(c,point,s,add,visible){
  for(const p of s.traffic.serviceStops||s.traffic.stops){
    if(!visible(p.x,p.y,60))continue;
    if(p.shelter)drawShelter(c,point,s,p,add);
    const stop=s.bus?.coach?.platform,active=stop?.id===p.id;
    const doors=active?s.bus.coach.doors:p.doors;
    // Keep the pole just ahead of the front door, in the same clear bay.
    const mx=p.x+(p.dx||0)*2.1,my=p.y+(p.dy||0)*2.1;
    const [mu,mv]=point(mx,my);
    let opacity=1;
    if(doors){
      const [door]=point(p.x-3.2*p.dy,p.y+3.2*p.dx);
      const scale=add.vehicle?mv-point(mx,my,1)[1]:10;
      opacity-=doors*clamp((1.9-Math.abs(mu-door)/scale)*1.6,0,.8);
    }
    if(!add.vehicle&&Math.abs(mu-s.screen[0])<20&&mv>s.screen[1]&&mv<s.screen[1]+42)opacity*=.24;
    add(mx,my,()=>busPlate(c,mu,mv,p,s.night),false,opacity);
    if(!p.roadId&&!active)continue;
    // A short exchange while the front door is fully open. The next
    // passenger remains on the pavement after the bus pulls away.
    const {dx,dy}=active?stop:p,dwell=active?s.bus.coach.dwell:p.dwell,boarding=dwell<dwellTime/2;
    const t=clamp(((boarding?dwell:dwellTime-dwell)-.76)/(dwellTime/2-.86),0,1);
    if(t===1)continue;
    const progress=t*t*(3-2*t),step=clamp((progress-.74)/.26,0,1);
    const covered=p.shelter&&s.rain;
    const along=(covered?-3.3:-2.3)*(1-progress)**2,across=3.18-(covered?3.84:1.96)*(1-progress);
    const x=p.x+dx*along-dy*across,y=p.y+dy*along+dx*across;
    const [u,v]=point(x,y,step*(add.vehicle?.61:1));
    const turn=boarding?0:Math.PI*clamp((dwellTime-.15-dwell)/.6,0,1);
    const heading=Math.atan2(dy,dx)+Math.atan2(1,1.45*(1-progress))+turn;
    const fx=Math.cos(heading),fy=Math.sin(heading);
    const [a,b]=add.vehicle?spriteDirection(fx,fy):[fx,fy];
    const id=p.id+(p.visits||0)+Number(!boarding);
    // The whole bus is one draw call sorted at its centre. At an oblique
    // angle compare the rider to the same cross-section as the coach.
    const order=dwell&&[p.x-dx*frontDoor-dy*across,p.y-dy*frontDoor+dx*across];
    add(x,y,()=>pedestrian(c,u,v,{kind:'walker',id,fx:a,fy:b,t:s.t,reduced:s.reduced,
      moving:t>0,step:(boarding?progress:1-progress)*11},.62),false,1-step,order);
  }
}

// Planted verges at the office forecourt, the High Street promenade and the Mula.
export function gardens(c,point,s,add,visible,buildings=[]){
  const players=s.playerScreens||[s.screen];
  function plant(x,y,id,kind){
    if(!visible(x,y,110))return;
    const [u,v]=point(x,y);
    if(!add.vehicle){
      c.fillStyle='#27332b36';c.beginPath();
      c.ellipse(u+4,v-1,kind==='bush'?10:18,kind==='bush'?3:6,-.17,0,7);c.fill();
    }
    add(x,y,()=>{
      c.translate(Math.round(u),Math.round(v));
      if(!add.vehicle&&players.some(([x,y])=>Math.abs(u-x)<29&&v>y-20&&v<y+82))c.globalAlpha=.26;
      drawGreen(c,id,kind,s.night);
    });
  }
  forecourt(c,point,s,add,visible,pedestrian);
  paintYards(c,point,s,add,visible,buildings);
  vendors(c,point,s,add,visible);
  paintWorks(c,point,s,add,visible);
  paintOrchid(c,point,s,add,visible);
  paintLaneFour(c,point,s,add,visible);
  paintEmirusGrounds(c,point,s,add,visible);
  paintSerenade(c,point,s,add,visible);
  paintRajyog(c,point,s,add,visible);
  paintWestern(c,point,s,add,visible);
  paintNaidu(c,point,s,add,visible);
  paintVinayak(c,point,s,add,visible);
  paintSideCourts(c,point,s,add,visible);
  paintDepot(c,point,s,add,visible);
  paintVeerbhadra(c,point,s,add,visible);
  paintVerges(c,point,s,add,visible);
  highStreet(c,point,s,add,visible);
  if(visible(1682,40,1060)){
    for(let j=0;j<114;j++){
      const x=1596+random(j+73)*89,y=-48+random(j+315)*176;
      if(Math.hypot(x-1682,y-40)<9)continue;
      plant(x,y,j,j%3?'bush':j%2?'tree':'palm');
    }
  }
}
