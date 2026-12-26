import {clamp,distance} from './baner-world.js';
import {spriteDirection} from './baner-camera.js';
import {drawPerson} from './baner-people.js';
import {overviewVehicle,paintTraffic} from './baner-traffic.js';
import {houseNumbers,paintStreetscape,stallArt} from './baner-streetscape.js';
export {workBarriers} from './baner-streetscape.js';

// These IDs come from ten existing pavement paths. A named resident replaces
// the original walker on that route, including while they are inside.
const slots=[
  ...[34,35,38,41].map(n=>239844585*4096+n),...[59,61,62].map(n=>250162145*4096+n),
  103404832*4096+2048,250171867*4096,473560019*4096
];
const cast=[
  ['Asha','office',[-43,-8],[-16,21],'Chai after work?',['amar','misal']],
  ['Rohan','office',[29,42],[17.5,32],'I’m near the office. Where shall we meet?',['amar','highstreet']],
  ['Mira','tea',[-38,12],[-41.7,-2.3],'I saved you a spot at the tea cart.',['amar','coffee']],
  ['Kabir','tea',[-47,-17],[-42.5,.6],'A warm cup sounds good today.',['amar','misal']],
  ['Neha','dog',[-25,9],[22,36],'Biscuit needs a long walk. Join us?',['amar','orchid']],
  ['Ishaan','delivery',[-6,24],[65.2,61.5],'Last order of the shift. Meet for a snack?',['misal','chai']],
  ['Vijay','vendor',[-44,-1],[-44,-1]],
  ['Nita','vendor',[22.3,34.5],[22.3,34.5]],
  ['Sonal','office',[-53,32],[-24,-41],'I’m free for a quick walk.',['park','amar']],
  ['Ajay','dog',[55,29],[33,49]]
];
const when=(hour,a,b)=>a<b?hour>=a&&hour<b:hour>=a||hour<b;
// The footprints describe the vehicle bodies, including their shutters when
// closed. All ordering and routing use the pavement side of each counter.
export const vendingBays=[
  {x:-44.8,y:-.15,vertical:true,start:6,end:22,name:'CHAI',title:'Vijay’s chai cart',item:'Masala chai',dish:'cup',approach:[-43.2,-.4],hours:'6 AM – 10 PM'},
  {x:24.98,y:38.1,vertical:true,start:17,end:2,name:'KATHI',title:'Nita’s Kathi Rolls',item:'Paneer roll',dish:'roll',approach:[22.55,36.3],hours:'5 PM – 2 AM'},
  {x:302,y:-425,vertical:true,start:19,end:3,name:'DOSAS',title:'High Street Dosas',item:'Schezwan dosa',dish:'dosa',approach:[299.9,-424],hours:'7 PM – 3 AM'},
  {x:626.4,y:216,vertical:false,start:18,end:1.5,name:'TANDOOR',title:'Midnight Tandoor',item:'Tandoori corn',dish:'corn',approach:[626.25,218.25],hours:'6 PM – 1:30 AM'}
].map(stall=>{
  const truck=stall.name!=='CHAI',length=truck?2.96:1.49,width=truck?1.16:.63;
  const {x,y,vertical}=stall,dx=vertical?width:length,dy=vertical?length:width;
  const poly=[[x-dx,y-dy],[x+dx,y-dy],[x+dx,y+dy],[x-dx,y+dy]];
  return {...stall,truck,poly};
});
export function vendorOpen(hour,start,end){
  if(!when(hour,start,end))return 0;
  return clamp(Math.min((hour-start+24)%24,(end-hour+24)%24)*5,0,1);
}
export function routine(job,time,slot=0){
  if(job==='office'){
    const offset=[0,.35,.7][slot%3];
    if(when(time,7.5+offset,9.2+offset))return 'Arriving at work';
    if(when(time,12.1+offset,13.1+offset))return 'Lunch break';
    if(when(time,9.2+offset,17+offset))return 'At the office';
    if(when(time,17+offset,19+offset))return 'Leaving work';
    return 'Off duty';
  }
  if(job==='dog')return when(time,5.5,10.5)||when(time,16,22.7)?'Walking the dog':'At home';
  if(job==='tea')return when(time,6,22)?'Tea break':'At home';
  if(job==='delivery')return when(time,7.5,23.75)?'Collecting orders':'Off duty';
  if(job==='vendor')return when(time,slot===6?6:17,slot===6?22:2)?'Serving customers':'Closed';
  return 'At home';
}
function dog(c,p,t,walking,side){
  c.strokeStyle='#855638';c.lineWidth=1;c.beginPath();c.moveTo(3*side,-10);c.lineTo(16*side,-4);c.stroke();
  c.save();c.scale(side,1);c.translate(18,1);
  const step=walking?Math.round(Math.sin(t*11)*1.2):0;
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  r(-6,0,13,2,'#1823294c');r(-5,-6,10,5,'#b26e41');r(-4,-7,8,4,'#e7aa60');
  r(-5,-3+step,2,4,'#7c432a');r(2,-3-step,2,4,'#945732');r(3,-9,5,6,'#e3a05d');
  r(7,-7,3,3,'#f1d298');r(9,-7,2,1,'#27202d');r(5,-8,1,1,'#30242d');
  r(2,-10,2,4,'#8c513a');r(3,-5,4,1,'#dd4337');r(-7,-9+Math.round(Math.sin(t*7)),2,5,'#d59456');
  c.restore();
}
function actor(c,u,v,s,person,street){
  const {fx,fy,moving,job,id}=person;
  const [x,y]=street?spriteDirection(fx,fy):[fx,fy],side=x-y<0?-1:1;
  c.save();c.translate(Math.round(u),Math.round(v));
  c.fillStyle='#17283247';c.beginPath();c.ellipse(0,0,6,2,0,0,7);c.fill();
  if(job==='dog')dog(c,person,s.reduced?0:s.t,moving,side);
  c.save();c.scale(.69,.69);
  drawPerson(c,[0,0],{kind:'walker',id,fx:x,fy:y,step:person.step,moving,t:s.t,reduced:s.reduced,
    umbrella:s.rain&&!person.sheltered&&job!=='vendor'});
  c.restore();
  if(job==='delivery'&&person.parcel){
    c.fillStyle='#662f26';c.fillRect(-side*7-4,-20,9,10);
    c.fillStyle='#e96237';c.fillRect(-side*7-3,-19,7,7);
    c.fillStyle='#ffe298';c.fillRect(-side*7-2,-17,5,2);
  }
  greeting(c,s,person);
  c.restore();
}
function greeting(c,s,person){
  const {job,moving,id}=person;
  const chatter=job==='tea'&&!moving&&Math.floor((s.t+id%4)/3)%3===0&&!s.reduced;
  if(person===s.meetup?.person||person.greetUntil>s.t||person.alarm>s.t||chatter){
    const text=person.alarm>s.t?'!':person===s.meetup?.person?person.name:person.greetUntil>s.t?'Hey!':'···';
    c.font='bold 6px sans-serif';const w=Math.ceil(c.measureText(text).width/2)+3;
    const top=s.rain?-43:-36;
    c.fillStyle='#2c2035';c.fillRect(-w,top,w*2,10);c.fillStyle='#fff0c9';c.textAlign='center';c.fillText(text,0,top+7);
  }
}
export function createNeighborhood(game,works){
  const {s,paths,option,close,message,save,body,el,sheet,byId}=game;
  const signs=houseNumbers(s.stops,game.places);
  const stalls=vendingBays.map(bay=>({...bay,open:vendorOpen(s.time,bay.start,bay.end)}));
  for(const stall of stalls){
    const {name,title,item,truck,approach,hours}=stall;
    game.places.push({name:title,subtitle:item+' · '+hours,id:'cart:'+name,kind:truck?'food truck':'tea cart',
      stall,approach,pos:approach});
  }
  const valid=p=>paths.canWalk(...p)?p:paths.nearest(...p)||s.stops[0].approach;
  const residents=cast.map(([name,job,start,end,greeting,ids],i)=>{
    const home=valid(start),goal=valid(end);
    return {id:slots[i],name,job,slot:i,home,goal,greeting,plans:ids?.map(byId).filter(Boolean),
      x:home[0],y:home[1],fx:1,fy:.4,step:0,moving:false,arrived:false,route:[],wake:0,alarm:0};
  });
  s.reservedWalkers=new Set(slots);
  s.shelters=[[-43.65,-1.1],[-16.3,20],[17.7,31.4],[-34,-65],[28.5,40],[63.5,58]].map(valid);
  const point=p=>[p.x,p.y];
  function send(p,goal){
    const from=point(p),route=paths.clear(from,goal)?[goal]:paths.route(from,goal);
    if(!route.length&&distance(from,goal)>=1.5)return false;
    p.route=route;p.arrived=!route.length;p.target=goal;
    return true;
  }
  function applyShift(p,first=false){
    const wasInside=p.hidden;
    const status=routine(p.job,s.time,p.slot);
    p.status=status;
    p.hidden=['At home','Off duty','At the office','Closed'].includes(status);
    const leaving=status==='Leaving work'||status==='Lunch break';
    const start=leaving?p.goal:p.home;
    p.sheltered=false;p.tookCover=false;p.moving=false;p.arrived=false;p.wake=0;p.parcel=false;
    p.beforeRain=null;p.retryCover=0;
    if(first||wasInside||p.hidden||!p.target){
      p.x=start[0];p.y=start[1];p.route=[];p.target=null;
    }
    if(p.hidden)return;
    if(p.job==='vendor'){p.arrived=true;return;}
    send(p,leaving?p.home:p.goal);
  }
  function cancelMeet(){
    const p=s.meetup?.person;
    if(p){s.meetup=null;applyShift(p);}
  }
  function invite(p,place){
    // Keep the door and the player's arrival tile free. Prefer a spot at
    // the same screen depth so both faces will be visible in a photograph.
    const [x,y]=place.approach;
    const waitAt=[[2,-2],[-2,2],[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]]
      .map(([dx,dy])=>[x+dx,y+dy]).find(q=>paths.clear(place.approach,q))||place.approach;
    const route=paths.route(point(p),waitAt);
    if(!route.length&&distance(point(p),waitAt)>1.2)return false;
    if(s.meetup&&p!==s.meetup.person)cancelMeet();
    p.route=route;p.hidden=false;p.arrived=!route.length;p.sheltered=false;p.tookCover=false;p.wake=0;
    p.target=waitAt;s.meetup={person:p,place,met:false};return true;
  }
  function move(p,dt){
    const meeting=p===s.meetup?.person;
    if(!meeting&&p.status!==routine(p.job,s.time,p.slot))applyShift(p,!p.status);
    p.moving=false;if(p.hidden)return;
    const near=distance(point(p),point(s.player));
    if(s.hornAt!=null&&s.t-s.hornAt<.3&&near<20)p.alarm=s.t+1.3;
    if(p.alarm>s.t){
      const a=Math.max(.1,near);p.fx=(s.player.x-p.x)/a;p.fy=(s.player.y-p.y)/a;return;
    }
    if(!meeting&&p.job!=='vendor'&&p.job!=='delivery'){
      if(s.rain&&!p.tookCover&&s.t>=p.retryCover){
        const shelter=s.shelters.reduce((a,b)=>distance(a,point(p))<distance(b,point(p))?a:b);
        const shade=valid([shelter[0]+(p.slot%3-1)*1.43,shelter[1]+(p.slot%2)*1.4]);
        if(distance(point(p),shade)<45){
          p.beforeRain=p.target;
          p.tookCover=send(p,shade);
          if(p.arrived&&p.tookCover)p.sheltered=true;
        }
        if(!p.tookCover)p.retryCover=s.t+3;
      }else if(!s.rain&&p.tookCover){
        p.sheltered=false;p.tookCover=false;
        send(p,p.beforeRain);
        p.beforeRain=null;
      }
    }
    if(p.route.length){
      let stride=dt*(meeting?5.3:p.job==='delivery'?4.4:1.28+p.slot%3*.14);
      while(stride>0&&p.route.length){
        const [x,y]=p.route[0],dx=x-p.x,dy=y-p.y,len=Math.hypot(dx,dy);
        if(len<.02){p.route.shift();continue;}
        const step=Math.min(stride,len);
        p.fx=dx/len;p.fy=dy/len;p.x+=step*p.fx;p.y+=step*p.fy;
        p.step+=step*2.8;stride-=step;p.moving=true;
        if(step>=len)p.route.shift();
      }
      if(!p.route.length){
        p.arrived=true;p.wake=s.t+(p.job==='delivery'?5:3);
        if(p.tookCover&&s.rain&&!meeting)p.sheltered=true;
        if(p.job==='delivery')p.parcel=p.target===p.goal;
        if(p.job==='tea'){p.fx=-.65;p.fy=p.slot===2?1:-1;}
        if(meeting)message(p.name+' is outside '+s.meetup.place.name+'.');
      }
    }
    if(meeting){
      if(p.arrived&&near<5&&!s.roomId){
        p.fx=(s.player.x-p.x)/(near||1);p.fy=(s.player.y-p.y)/(near||1);
        if(!s.meetup.met){s.meetup.met=true;p.greetUntil=s.t+6;message(p.name+' · “Glad you made it!”');}
      }
      return;
    }
    if(p.arrived&&p.wake&&s.t>=p.wake&&!p.sheltered){
      if(p.job==='dog'||p.job==='delivery'){
        p.wake=0;send(p,p.target===p.goal?p.home:p.goal);
      }else if(p.job==='office')p.hidden=true;
    }
  }
  function step(dt){
    for(const vendor of stalls)vendor.open=vendorOpen(s.time,vendor.start,vendor.end);
    for(const p of residents)move(p,dt);
  }
  function visit(stall){
    const key='cart:'+stall.name;
    sheet(stall.title);
    el('small',s.regulars[key]?'“Welcome back! Another one?”':'“Fresh off the stove.”');
    option(stall.item,'Order at the counter',()=>{
      close();s.regulars[key]=(s.regulars[key]||0)+1;save();
      message('Enjoy your '+stall.item.toLowerCase()+'!');s.tasting={kind:stall.dish,start:s.t};
    });
  }
  function near(){
    if(s.mode!=='walk'||s.drive||s.roomId||s.bus||s.taxi)return null;
    const here=point(s.player);
    const person=s.meetup?.person;
    if(person?.arrived&&distance(point(person),here)<5)return {label:'Meet '+person.name,use:()=>{
      sheet(person.name);el('p','“I’m glad we caught up. Shall we take a photo?”');
      option('Take a picture','Open the camera',()=>{close();game.photo(true);});
      option('See you later','Finish meeting',()=>{cancelMeet();close();});
    }};
    const stall=stalls.find(b=>distance(b.approach,here)<4.6);
    if(stall?.open>.65)return {label:stall.item,use:()=>visit(stall)};
    const zone=works.zones.find(w=>distance(w.a,here)<5||distance(w.b,here)<5);
    if(zone)return {label:'Road works',use:()=>message(zone.road+' · Drain repairs. Follow the marked diversion.')};
    return null;
  }
  function paint(c,p,state,add,visible,cam){
    paintStreetscape(c,p,state,add,visible,cam,works,signs);
    for(const stall of stalls)stallArt(c,p,state,add,visible,stall);
    for(const person of residents){
      if(person.hidden||!visible(person.x,person.y,54))continue;
      const {x,y,fx,fy,job,moving,id}=person;
      const [u,v,depth]=p(x,y);
      if(job==='delivery'&&moving){
        add(x,y,()=>{
          paintTraffic(c,cam?p:overviewVehicle(p,x,y),x,y,fx,fy,'bike',id,state.night,null,
            {distance:state.reduced?0:person.step/2.8,parcel:person.parcel},state.rain);
          const k=cam?cam.focal/depth/10:1;
          c.save();c.translate(Math.round(u),Math.round(v));c.scale(k,k);
          greeting(c,state,person);c.restore();
        },true);
      }else add(x,y,()=>actor(c,u,v,state,person,!!cam));
    }
    s.network?.paint(c,p,state,add,visible,cam);
  }
  return {step,paint,near,invite,cancelMeet,contacts:()=>residents.filter(p=>p.plans),residents,stalls};
}
