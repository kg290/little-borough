import {busRoutes} from './baner-bus-routes.js';
import {congestion,dwellTime,frontDoor} from './baner-flow.js';
import {signalLight} from './baner-junction.js';
import {clamp,distance,metres,mapLength,routeLength,travelSpeed} from './baner-world.js';
import {spriteDirection} from './baner-camera.js';
import {playerSprite} from './baner-life.js';
import {paintTraffic} from './baner-traffic.js';

const approachTime=3.1;
const walkSpeed=mapLength(travelSpeed('walk'));
const mix=(a,b,t)=>a+(b-a)*t;
const position=s=>[s.player.x,s.player.y];
const boarding=p=>p.returnBay||p;
const displayName=p=>p.suffix?p.name+' · '+p.suffix:p.name;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const cruise=s=>15.2*(1-.48*congestion(s.time))*(s.rain?.9:1);

function sample(points,d){
  let lo=0,hi=points.length-1;
  while(hi-lo>1){
    const mid=(hi+lo)>>>1;
    if(points[mid].d<d)lo=mid;else hi=mid;
  }
  const a=points[lo],b=points[hi],t=clamp((d-a.d)/(b.d-a.d),0,1);
  return [mix(a[0],b[0],t),mix(a[1],b[1],t)];
}

function atPlatform(s,idx){
  const b=s.bus,{stops,points,arrivals}=b.plan;
  const stop=idx?stops[idx]:b.plan.departure,d=arrivals[idx],[x,y]=sample(points,d);
  b.index=idx;
  b.phase=idx===b.end?'exit':idx?'stop':stop.entry?'arriving':'board';
  b.savedPos=stop.approach;
  b.coach={x,y,fx:stop.dx,fy:stop.dy,speed:0,distance:d,doors:0,dwell:0,braking:true,platform:stop};
  if(!idx)s.route=points.slice(1);
  if(b.phase==='arriving'){
    const [u,v]=stop.entry;
    Object.assign(b.coach,{x:u,y:v,braking:false,speed:distance(stop.entry,[x,y])*2/approachTime,alpha:0});
    b.wait=approachTime;
  }
  placePassenger(s);
}

function placePassenger(s){
  const {coach:c,index,phase}=s.bus;
  const stop=c.platform,[x,y]=stop.approach;
  const progress=index===0?ease((c.dwell-.8)/1.78):phase==='exit'?1-ease((c.dwell-1.4)/1.95):1;
  const doorX=c.x+c.fx*frontDoor+c.fy*1.62,doorY=c.y+c.fy*frontDoor-c.fx*1.62;
  const a=mix(x,doorX,progress),b=mix(y,doorY,progress);
  const seated=ease((progress-.78)/.22);
  const side=phase==='exit'?-1:1;
  c.person=progress<1?{x:a,y:b,fx:-c.fy*side,fy:c.fx*side,step:progress*11,alpha:1-seated}:null;
  const centre=index===0?ease((c.dwell-1.4)/2.15):phase==='exit'?1-ease((c.dwell-.75)/2.15):1;
  Object.assign(s.player,{x:mix(x,c.x,centre),y:mix(y,c.y,centre),fx:c.fx,fy:c.fy});
  s.moving=false;
}

function finish(s){
  const b=s.bus;
  if(b.coach){
    const p=b.coach.platform||b.plan.stops[b.index];
    Object.assign(s.player,{x:p.approach[0],y:p.approach[1],fx:p.dy,fy:-p.dx});
  }
  s.bus=null;s.route=[];s.destination=null;s.mode='walk';s.moving=false;
}

function access(s,dt){
  const p=s.player;
  let left=dt*walkSpeed;
  while(left>0&&s.route.length){
    const [x,y]=s.route[0],d=Math.hypot(x-p.x,y-p.y),stride=Math.min(d,left);
    if(d>.0001){
      p.fx=(x-p.x)/d;p.fy=(y-p.y)/d;
      p.x+=p.fx*stride;p.y+=p.fy*stride;
      s.step+=stride*1.8;s.moving=true;
    }
    if(stride>=d)s.route.shift();
    left-=stride;
  }
  s.bus.savedPos=position(s);
  if(!s.route.length)atPlatform(s,0);
}

function dwell(s,dt){
  const b=s.bus,c=b.coach;
  if(b.phase==='arriving'){
    const stop=b.plan.departure,[x,y]=stop.entry,[u,v]=b.plan.points[0];
    b.wait=Math.max(0,b.wait-dt);
    const remain=b.wait/approachTime;
    c.x=mix(u,x,remain*remain);c.y=mix(v,y,remain*remain);
    c.alpha=clamp((1-remain)*5,0,1);c.braking=true;
    const inbound=distance(stop.entry,[u,v]);
    c.distance=-inbound*remain*remain;
    c.speed=inbound*2*remain/approachTime;
    if(!b.wait)b.phase='board';
    return;
  }
  c.dwell=Math.min(dwellTime,c.dwell+dt);
  c.doors=clamp((Math.min(c.dwell,dwellTime-c.dwell)-.25)*2,0,1);
  placePassenger(s);
  if(b.phase==='exit')c.alpha=clamp((dwellTime-c.dwell)*1.6,0,1);
  if(c.dwell<dwellTime)return;
  if(b.phase==='exit'){finish(s);return;}
  b.phase='ride';c.platform=null;c.dwell=0;c.person=null;
}

function travel(s,dt,traffic){
  const b=s.bus,c=b.coach,{points,arrivals,lights}=b.plan;
  const next=arrivals[b.index+1];
  let space=next-c.distance;
  b.waiting='';
  if(!s.reduced&&!signalLight(s.t,false)){
    const line=lights.find(d=>d>=c.distance-.0001);
    if(line!=null&&line<next){space=Math.max(0,line-c.distance);b.waiting='Signal';}
  }
  // When fast-forwarding, ambient traffic continues at normal speed. Give
  // the coach priority then, and during reduced motion when traffic is still.
  if(!s.reduced&&b.rate===1){
    const gap=traffic.clearance(c.x,c.y,c.fx,c.fy,1.38,5.8);
    if(gap>=0&&gap<space+1){
      b.queue=(b.queue||0)+dt;
      if(b.queue<8){space=Math.max(0,gap-.7);b.waiting='Traffic';}
    }else b.queue=0;
  }
  const speed=c.speed;
  c.speed=Math.min(cruise(s),speed+dt*2.9,Math.sqrt(7*space));
  c.braking=c.speed<speed-.001||c.speed<.2;
  c.distance+=Math.min(space,c.speed*dt);
  while(s.route.length&&s.route[0].d<c.distance+.0001)s.route.shift();
  if(c.distance>=next-.001){atPlatform(s,b.index+1);return;}
  const [x,y]=sample(points,c.distance);
  const [u,v]=sample(points,c.distance-2.5),[a,k]=sample(points,c.distance+2.5);
  const len=Math.hypot(a-u,k-v);
  c.x=x;c.y=y;
  if(len>.0001){c.fx=(a-u)/len;c.fy=(k-v)/len;}
  Object.assign(s.player,{x,y,fx:c.fx,fy:c.fy});
  s.moving=c.speed>.03;
}

function status(s){
  const {phase,plan,index,end,coach,wait,waiting}=s.bus;
  const at=plan.stops[index],target=plan.stops[end],next=plan.stops[index+1];
  if(phase==='access')return [at.returnBay?'WALK TO '+at.returnBay.direction.toUpperCase()+' BAY':'WALK TO BUS',
    at.name,metres(routeLength(position(s),s.route))];
  if(phase==='arriving')return ['BUS APPROACHING',at.name,Math.ceil(wait)+'s'];
  if(phase==='ride'){
    const label=waiting&&coach.speed<1?waiting.toUpperCase():'PMPML · NEXT';
    return [label,next.name,metres(plan.arrivals[index+1]-coach.distance)];
  }
  return [phase==='exit'?'ALIGHTING':phase==='board'?'BOARDING':'AT STOP',
    phase==='board'?target.name:at.name,Math.max(1,Math.ceil(dwellTime-coach.dwell))+'s'];
}

function endEarly(s){
  const b=s.bus;
  if(!b)return;
  if(!b.coach||b.index===0&&b.phase!=='ride'){finish(s);return;}
  if(b.phase==='ride'){
    b.end=b.index+1;
    s.route=s.route.filter(p=>p.d<=b.plan.arrivals[b.end]);
  }else{
    b.end=b.index;b.phase='exit';s.route=[];
    b.coach.dwell=Math.min(b.coach.dwell,1.4);
  }
  s.destination=b.plan.stops[b.end];
}

export function createBusService(map,paths,traffic){
  let network;
  const routes=()=>network??=busRoutes(map,paths,traffic);
  function near(x,y){
    if(!network&&!(traffic.serviceStops||traffic.stops).some(p=>Math.abs(p.x-x)<19&&Math.abs(p.y-y)<19))return;
    let found,best=10;
    for(const p of routes().stops){
      const d=Math.min(Math.hypot(p.x-x,p.y-y),distance([x,y],p.approach),
        p.returnBay?distance([x,y],p.returnBay.approach):Infinity);
      if(d<best){best=d;found=p;}
    }
    return found;
  }
  function start(s,from,to,rate=1){
    const plan=routes().plan(from,to);
    if(!plan||s.bus||s.drive||s.taxi||s.metro)return false;
    const here=position(s),kerb=plan.departure.approach,walk=paths.route(here,kerb);
    if(!walk.length&&distance(here,kerb)>.1)return false;
    s.mode='walk';s.destination=to;s.route=walk;
    s.bus={plan,phase:'access',savedPos:here,rate,index:0,end:plan.stops.length-1};
    if(!walk.length)atPlatform(s,0);
    return true;
  }
  function step(s,dt){
    if(!s.bus)return false;
    for(let left=dt*s.bus.rate;s.bus&&left>1e-7;left-=.05){
      const slice=Math.min(.05,left);
      if(s.bus.phase==='access')access(s,slice);
      else if(s.bus.phase==='ride')travel(s,slice,traffic);
      else dwell(s,slice);
    }
    return !s.bus;
  }
  function open(s,ui,pickup){
    const {sheet,body,el,button,close,refresh,message,save}=ui;
    const here=position(s),network=routes();
    if(network.stops.length<2){message('No local bus service here.');return;}
    const nearest=network.stops.slice().sort((a,b)=>distance(boarding(a).approach,here)-distance(boarding(b).approach,here));
    const alphabetical=nearest.slice().sort((a,b)=>a.name.localeCompare(b.name)||a.direction.localeCompare(b.direction));
    let from=nearest.find(p=>p.id===pickup?.id)||nearest[0],rate=1;
    function defaultStop(){
      // Suggest a useful run down this side of the road, never the same
      // stop across the median.
      const bay=boarding(from);
      const along=p=>(p.x-bay.x)*bay.dx+(p.y-bay.y)*bay.dy;
      const score=p=>Math.abs(800-along(p))+distance(p.approach,bay.approach)*.35+
        (p.roadId===bay.roadId?0:1500)+(p.name===from.name?5000:0);
      return nearest.filter(p=>p!==from).sort((a,b)=>score(a)-score(b))[0];
    }
    let to=defaultStop();
    sheet('City bus','rail-plan');
    const header=el('div','',body,'line-key');
    el('strong','PMPML',header);
    const names=new Set(nearest.map(p=>p.name)).size;
    el('span',names+' stops · '+(nearest.length+nearest.filter(p=>p.returnBay).length)+' bays',header);
    function select(title,list,selected){
      const label=el('label',title,body,'rail-origin'),input=el('select','',label);
      for(const p of list){
        const suffix=title==='From'?metres(distance(here,boarding(p).approach)):p.direction;
        const opt=el('option',(p.returnBay?p.name:displayName(p))+' · '+suffix,input);
        opt.value=String(p.id);opt.selected=p===selected;
      }
      return input;
    }
    const origin=select('From',nearest,from),target=select('To',alphabetical,to);
    const speed=el('div','',body,'rail-access');
    el('span',congestion(s.time)>.4?'All day · Rush hour':'All day · Local',speed);
    const change=button('Speed 1×',()=>{
      rate=rate===1?3:rate===3?6:1;change.textContent='Speed '+rate+'×';preview();
    },speed);
    const list=el('div','',body,'rail-itinerary');
    const book=el('div','',body,'rail-book'),selected=el('div','',book);
    const info=el('strong','',selected),eta=el('small','',selected);
    const ride=button('Walk & ride',()=>{
      ui.beforeBoard?.();
      if(!start(s,from,to,rate)){message('Move closer to an accessible bus stop.');return;}
      close();refresh();save();
    },book,'gold');
    function preview(){
      const plan=network.plan(from,to);
      const kerb=boarding(from).approach,walk=paths.route(here,kerb),length=routeLength(here,walk);
      ride.disabled=!plan||!walk.length&&distance(here,kerb)>.1;
      ride.textContent=length<4?'Board bus':'Walk & ride';
      list.replaceChildren();
      if(!plan){info.textContent='Pick another stop';eta.textContent='';return;}
      itinerary(ui,list,plan,0,plan.stops.length-1);
      const seconds=Math.ceil((length/walkSpeed+plan.length/cruise(s)+plan.stops.length*(dwellTime+3))/rate);
      const time=seconds<60?seconds+'s':Math.floor(seconds/60)+'m '+seconds%60+'s';
      info.textContent=metres(plan.length)+' · ~'+time;
      eta.textContent=ride.disabled?'No walking route here':metres(length)+' on foot · '+(plan.stops.length-1)+' stop'+(plan.stops.length===2?'':'s');
    }
    origin.onchange=()=>{
      from=nearest.find(p=>String(p.id)===origin.value);
      if(to===from){to=defaultStop();target.value=String(to.id);}
      preview();
    };
    target.onchange=()=>{to=nearest.find(p=>String(p.id)===target.value);preview();};
    preview();
  }
  function trip(s,ui){
    const {sheet,body,button,el,close,refresh,save}=ui;
    const b=s.bus;
    if(!b)return;
    sheet('Bus journey','rail-plan');
    const header=el('div','',body,'rail-access');
    el('strong',status(s).slice(0,2).join(' · '),header);
    const rate=button('Speed '+b.rate+'×',()=>{
      b.rate=b.rate===1?3:b.rate===3?6:1;
      rate.textContent='Speed '+b.rate+'×';
    },header);
    itinerary(ui,el('div','',body,'rail-itinerary'),b.plan,b.index,b.end);
    const book=el('div','',body,'rail-book');
    if(b.phase!=='exit'){
      const label=b.phase==='access'?'Cancel walk':b.phase==='ride'?'Leave at next stop':'Leave here';
      button(label,()=>{endEarly(s);close();refresh();save();},book);
    }
    button('Resume',close,book,'gold');
  }
  return {get stops(){return routes().stops;},plan:(a,b)=>routes().plan(a,b),near,start,step,status,endEarly,open,trip};
}

function itinerary({el},list,plan,first,last){
  for(let i=0;i<=last;i++){
    const row=el('div','',list,i<first?'passed':'');
    el('span',displayName(plan.stops[i]),row);
    const stop=plan.stops[i];
    let label=i===0?'Board':i===last?'Alight':metres(plan.arrivals[i]);
    if(stop.returnBay)label+=' · '+(i===0?stop.returnBay:stop).direction;
    el('small',label,row);
  }
}

export function paintBus(c,point,s,street=false){
  const coach=s.bus?.coach;
  if(!coach)return;
  const {x,y,fx,fy,person}=coach;
  const project=street?point:(u,v,z)=>[...point(u,v,z*1.7),100+x+y-u-v];
  function passenger(){
    if(!person)return;
    const [u,v,d]=project(person.x,person.y,0);
    if(d<1)return;
    const [fx,fy]=street?spriteDirection(person.fx,person.fy):[person.fx,person.fy];
    const scale=street?(v-project(person.x,person.y,1)[1])/9.5:1;
    c.save();c.globalAlpha*=person.alpha;
    c.translate(Math.round(u),Math.round(v));c.scale(scale,scale);
    playerSprite(c,()=>[0,0],{...s,player:{fx,fy},mode:'walk',step:person.step,moving:person.step>0},s.night);
    c.restore();
  }
  const behind=person&&project(person.x,person.y,0)[2]>project(x+fx*frontDoor,y+fy*frontDoor,0)[2];
  if(behind)passenger();
  const motion={...coach,t:s.t,player:true,destination:s.destination?.name};
  c.save();c.globalAlpha*=coach.alpha??1;
  paintTraffic(c,project,x,y,fx,fy,'bus',11,s.night,person?null:{outfit:s.outfit,avatar:s.avatar},motion,s.rain);
  c.restore();
  if(!behind)passenger();
}
