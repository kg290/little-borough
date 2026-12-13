import {iso,pix,poly,line} from './district-props.js';
import {drawPerson} from './actors.js';
import {drawBicycle} from './bicycle.js';
import {drawWheelSpray} from './weather.js';

const sizes={car:[2.6,1.13,3.05],taxi:[2.9,1.20,3.35],delivery:[3.12,1.32,2.85],bus:[4.65,1.45,2.65],cycle:[1.40,.42,2.10]};
const TAU=Math.PI*2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

// Traffic uses the left lane. Both west and east termini have turning bulbs on the paved road.
const circuits={
  civic:[[-3.10,9.53],[26.37,9.53],[26.37,-7.41],[-3.10,-7.41]],
  yard:[[-4.85,9.53],[28.25,9.53],[28.25,27.65],[-4.85,27.65]],
  market:[[-21.06,9.53],[-3.10,9.53],[-3.10,27.65],[-20.98,27.65],[-22.05,27.32],[-22.37,26.86],[-22.06,26.34],[-21.0,26.04],[-4.85,26.04],[-4.85,11.54],[-21.1,11.54],[-22.1,11.20],[-22.47,10.54],[-22.13,9.89]],
  garden:[[26.37,9.53],[48.98,9.53],[50.1,9.89],[50.46,10.54],[50.10,11.20],[48.98,11.54],[28.25,11.54],[28.25,26.04],[49,26.04],[50.05,26.34],[50.39,26.86],[50.06,27.32],[49.0,27.65],[26.37,27.65]],
  avenue:[[26.37,9.53],[98.86,9.53],[98.86,27.65],[26.37,27.65]]
};

function makeCircuit(points){
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
  const corners=points.map((p,i)=>{
    const prev=points[(i+points.length-1)%points.length],next=points[(i+1)%points.length];
    const radius=Math.min(1.3,distance(p,prev)*.38,distance(p,next)*.38);
    return {entry:mix(p,prev,radius/distance(p,prev)),p,exit:mix(p,next,radius/distance(p,next))};
  });
  const nodes=[{p:corners[0].entry,s:0}];
  function add(p){const last=nodes.at(-1);nodes.push({p,s:last.s+distance(last.p,p)});}
  for(let i=0;i<corners.length;i++){
    const {entry,p,exit}=corners[i];
    for(let f=1;f<=12;f++){const t=f/12;add(mix(mix(entry,p,t),mix(p,exit,t),t));}
    add(corners[(i+1)%corners.length].entry);
  }
  const length=nodes.at(-1).s;
  function pose(d){
    const s=((d%length)+length)%length;let lo=0,hi=nodes.length-1;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(nodes[mid].s>s)hi=mid;else lo=mid;}
    const a=nodes[lo],b=nodes[hi],l=b.s-a.s||1,f=(s-a.s)/l;
    return {x:a.p[0]+(b.p[0]-a.p[0])*f,y:a.p[1]+(b.p[1]-a.p[1])*f,fx:(b.p[0]-a.p[0])/l,fy:(b.p[1]-a.p[1])/l};
  }
  function nearest(x,y){
    let at=0,best=Infinity;
    for(let j=1;j<nodes.length;j++){
      const a=nodes[j-1],b=nodes[j],dx=b.p[0]-a.p[0],dy=b.p[1]-a.p[1],l=b.s-a.s;
      const t=clamp(((x-a.p[0])*dx+(y-a.p[1])*dy)/(l*l||1),0,1);
      const miss=Math.hypot(a.p[0]+t*dx-x,a.p[1]+t*dy-y);
      if(miss<best){best=miss;at=a.s+t*l;}
    }
    return at;
  }
  return {length,pose,nearest};
}

// Vehicles enter established loops at staggered points, including the player's market approach.
const services=[
  ['car','market',-20.45,9.53,0],['cycle','market',-12.00,11.54,0],['taxi','market',-5.82,11.54,0],
  ['delivery','market',-13.1,26.04,0],['car','market',-3.10,21.45,1],['bus','market',-12.7,9.53,2],
  ['bus','yard',10.3,27.65,0],['car','yard',5.45,9.53,1],['cycle','yard',21.70,9.53,1],
  ['taxi','yard',28.25,18.10,0],['delivery','civic',14.13,9.53,0],['bus','civic',16.2,-7.41,1],
  ['cycle','civic',-3.10,-1.4,2],['car','civic',26.37,2.65,2],
  ['car','garden',42.22,11.54,2],['cycle','garden',33.87,9.53,2],
  ['delivery','garden',44.65,26.04,1],['taxi','garden',26.37,21.18,0],
  ['bus','avenue',58.5,9.53,1],['cycle','avenue',98.86,17.5,0],['car','avenue',59.35,27.65,0],['delivery','avenue',35.8,27.65,1]
];

// The last taxi runs after midnight. Deliveries and paper bikes start before
// the first buses, with additional commuter services only around the peaks.
function serviceHours(kind,line){
  switch(kind){
    case 'taxi':return [[6,25]];
    case 'bus':return [[6.12,line==='avenue'?23.3:20.6]];
    case 'delivery':return line==='market'?[[4.2,17.4]]:[[4.15,10.4],[16.7,18.85]];
    case 'cycle':return line==='market'||line==='garden'?[[4.25,19]]:[[4.15,9.9],[16.7,19.4]];
    case 'car':return line==='avenue'||line==='civic'?[[6.6,23.6]]:[[7,10.1],[16.3,19.25]];
  }
}

function serviceAt(vehicle,hour){
  const time=hour-vehicle.offset;
  for(const [open,close] of vehicle.hours){
    const t=time<open?time+24:time;
    if(t>open&&t<close)return Math.min(1,(t-open)*14,(close-t)*14);
  }
  return 0;
}

// Each crossing admits a complete vehicle before the next one can cross its path.
// The entry and exit positions follow each turning arc and include the front/rear overhang.
const junctions=[[-4,10.54],[27.3,10.54],[-4,26.85],[27.3,26.85],[49.65,10.54],[49.65,26.85]];
function crossingRanges(route,length){
  const ranges=[];
  for(let id=0;id<junctions.length;id++){
    const [x,y]=junctions[id],limit=2.95+length*.56,n=Math.ceil(route.length/.16);
    const inside=Array.from({length:n},(_,i)=>{
      const p=route.pose(i*route.length/n);
      return Math.abs(p.x-x)<limit&&Math.abs(p.y-y)<limit;
    });
    for(let i=0;i<n;i++)if(inside[i]&&!inside[(i+n-1)%n]){
      let j=i+1;while(j<i+n&&inside[j%n])j++;
      ranges.push({id,start:i*route.length/n,end:j*route.length/n});
    }
  }
  return ranges;
}
function upcomingCrossing(a){
  let best=Infinity,gate=null;
  for(const r of a.crossings){
    const lap=Math.floor((a.distance-r.end)/a.route.length)+1;
    const gap=r.start+lap*a.route.length-a.distance;
    if(gap<best){best=gap;gate=r.id;}
  }
  return {id:gate,gap:best};
}
function goalSpeed(a,others,state){
  let clear=5.5;
  function obstacle(x,y,length,width,fx,fy,padding){
    if(!Number.isFinite(x+y))return;
    const dx=x-a.x,dy=y-a.y,forward=dx*a.fx+dy*a.fy,side=Math.abs(-dx*a.fy+dy*a.fx);
    if(forward<=.01||forward>10)return;
    const same=Math.abs(a.fx*fx+a.fy*fy),cross=Math.abs(a.fx*fy-a.fy*fx);
    if(side>(a.width+width*same+length*cross)*.5+padding)return;
    const gap=forward-(a.length+length*same+width*cross)*.5-padding;
    clear=Math.min(clear,gap);
  }
  for(const b of others){
    if(b===a)continue;
    const heading=a.fx*b.fx+a.fy*b.fy;
    if(a.route===b.route){
      // A bumper can disappear around a tight bend while still being close
      // along the lane. Leave extra room as the leading vehicle turns.
      const length=a.route.length;
      const gap=((b.distance-a.distance)%length+length)%length;
      clear=Math.min(clear,gap-(a.length+b.length)/2-.34-(1-heading)*1.45);
    }
    if(heading<.70)continue;
    obstacle(b.x,b.y,b.length,b.width,b.fx,b.fy,.34);
  }
  for(const person of state.pedestrians||[]){
    if(Math.abs(person.x-a.x)>8||Math.abs(person.y-a.y)>8)continue;
    const crossing=Math.abs(person.fx*a.fy-person.fy*a.fx);
    if(crossing>.45)obstacle(person.x,person.y,.44,.44,person.fx,person.fy,.26);
  }
  if(state.player){
    let fx=1,fy=0;
    if(state.riding){const angle=state.bike?.angle||0;fx=Math.cos(angle);fy=Math.sin(angle);}
    obstacle(state.player.x,state.player.y,state.riding?1.20:.60,state.riding?.58:.60,fx,fy,.38);
  }
  if(!state.riding&&state.bike){
    const {x,y,angle=0}=state.bike;obstacle(x,y,1.15,.42,Math.cos(angle),Math.sin(angle),.28);
  }
  return Math.min(a.cruise,Math.max(0,clear)*1.22);
}

export function createTraffic(street){
  const extension=Math.max(0,-24-street.bounds[0]);
  const market=circuits.market.map(([x,y])=>[x<-20?x-extension:x,y]);
  const routes=Object.fromEntries(Object.entries({...circuits,market}).map(([id,points])=>[id,makeCircuit(points)]));
  const timetable=services.filter(([,line])=>line!=='avenue'||street.bounds[2]>=70);
  if(extension>=15)timetable.push(['cycle','market',-31,9.53,1],['taxi','market',-38,26.04,1]);
  const fleet=timetable.map(([kind,line,x,y,variant],id)=>{
    const route=routes[line],distance=route.nearest(x,y);
    const [length,width,cruise]=kind==='bus'&&line==='market'?[3.16,1.23,2.55]:sizes[kind];
    // The station bus loads at the south kerb. The civic bus calls at the post office.
    const stops={yard:[6.6,27.65],civic:[4.5,-7.41],market:[-16.4,11.54],avenue:[61.8,9.53]};
    const stop=kind==='bus'?stops[line]:line==='market'?[-8.6,9.53]:null;
    const marker=stop?route.nearest(...stop):null;
    let nextStop=marker;
    if(marker!==null&&marker<=distance+.015)nextStop+=route.length;
    return {id,kind,variant,route,distance,length,width,crossings:crossingRanges(route,length),cruise:cruise*(.95+(id%3)*.035),speed:cruise*.8,nextStop,
      hours:serviceHours(kind,line),offset:(id*7%11)*.045,opacity:1,
      dwell:0,phase:id,distanceTravelled:0,...route.pose(distance)};
  });
  const permits=new Map();
  let vehicles=fleet,lastHour;
  // Off-duty vehicles neither reserve junctions nor make active cars brake.
  // When a shift resumes, find a real gap before putting the vehicle back.
  function rejoin(a,active,state){
    for(let step=0;step<a.route.length;step+=1){
      const p=a.route.pose(a.distance+step);
      if(junctions.some(([x,y])=>Math.abs(p.x-x)<5.8&&Math.abs(p.y-y)<5.8))continue;
      if(state.player&&Math.hypot(p.x-state.player.x,p.y-state.player.y)<a.length/2+1.8)continue;
      if(state.bike&&Math.hypot(p.x-state.bike.x,p.y-state.bike.y)<a.length/2+1.5)continue;
      if(active.some(b=>Math.hypot(p.x-b.x,p.y-b.y)<(a.length+b.length)/2+1.2))continue;
      a.distance+=step;
      if(a.nextStop!==null&&a.nextStop<a.distance)a.nextStop+=a.route.length;
      a.dwell=0;a.speed=0;
      Object.assign(a,p);
      return true;
    }
    return false;
  }
  function roster(state){
    const hour=(((state.clockTime??state.time??9)%24)+24)%24;
    if(hour===lastHour)return;
    lastHour=hour;
    let changed=false;
    for(const a of fleet){
      const value=serviceAt(a,hour);
      if(Boolean(value)!==Boolean(a.opacity))changed=true;
      a.opacity=value;
    }
    if(!changed)return;
    const active=vehicles.filter(a=>a.opacity);
    for(const a of fleet)if(a.opacity&&!active.includes(a)){
      if(rejoin(a,active,state))active.push(a);
      else a.opacity=0;
    }
    vehicles=active;
    for(const [gate,id] of permits)if(!fleet[id].opacity)permits.delete(gate);
  }
  function step(dt,state){
    if(state.scene&&state.scene!==street.id)return;
    roster(state);
    if(state.paused||state.clockRate===0||!vehicles.length||!Number.isFinite(dt)||dt<=0)return;
    // A returning browser tab starts where the street was parked.
    let remaining=Math.min(dt*(state.clockRate||1),.5);
    while(remaining>.00001){
      const frame=Math.min(.10,remaining);remaining-=frame;
      const gates=[];
      for(const a of vehicles)gates[a.id]=upcomingCrossing(a);
      for(let id=0;id<junctions.length;id++){
        const owner=permits.get(id);
        if(owner!==undefined&&gates[owner].id===id&&gates[owner].gap<5)continue;
        permits.delete(id);
        let nearest=5;
        for(const a of vehicles){const g=gates[a.id];if(g.id===id&&g.gap<nearest){nearest=g.gap;permits.set(id,a.id);}}
      }
      const speeds=vehicles.map(a=>{
        const g=gates[a.id];
        const permitted=permits.get(g.id)===a.id;
        return Math.min(goalSpeed(a,vehicles,state),permitted?Infinity:Math.max(0,g.gap-.12)*1.35);
      });
      for(let i=0;i<vehicles.length;i++){
        const a=vehicles[i];
        if(a.dwell>0){a.dwell=Math.max(0,a.dwell-frame);continue;}
        const until=a.nextStop===null?Infinity:a.nextStop-a.distance;
        const desired=Math.min(speeds[i],Math.sqrt(Math.max(0,until)*5.7));
        a.speed=clamp(desired,Math.max(0,a.speed-6.8*frame),a.speed+1.42*frame);
        const moved=Math.min(a.speed*frame,until);
        a.distance+=moved;a.distanceTravelled+=moved;a.phase+=moved*6.4;
        Object.assign(a,a.route.pose(a.distance));
        if(until-moved<.014){
          a.dwell=a.kind==='bus'?4.1:1.30;a.speed=0;a.nextStop+=a.route.length;
        }
      }
    }
  }
  function layers(state){
    if(state.scene&&state.scene!==street.id)return [];
    roster(state);
    return vehicles.filter(a=>{
      if(!state.view)return true;
      const [u,v]=iso(a.x,a.y),b=state.view;
      return u>b.left-80&&u<b.right+80&&v>b.top-55&&v<b.bottom+78;
    }).map(a=>({depth:a.x+a.y+.12,draw(ctx,project){
      ctx.save();ctx.globalAlpha*=a.opacity;
      drawTraffic(ctx,project,a,state);drawWheelSpray(ctx,a,state);
      ctx.restore();
    }}));
  }
  return {step,layers,get vehicles(){return vehicles;}};
}

const paint={
  car:[['#598f85','#35736c','#255958'],['#bf725f','#a45749','#78463f'],['#83a2af','#668698','#415e73']],
  taxi:[['#e2b454','#ca923f','#a27137']],
  delivery:[['#a5b7ac','#788e81','#536d64'],['#ac9aaf','#998496','#6e5e74']],
  bus:[['#619989','#337768','#286054'],['#c28567','#9f604e','#7c5246'],['#79a0aa','#437c8b','#395f73']]
};
const vehicleSprites=new Map();
function vehicleSprite(a,heading,night,doors){
  const id=[a.kind,a.variant,heading,night,doors].join('/');if(vehicleSprites.has(id))return vehicleSprites.get(id);
  const canvas=document.createElement('canvas');canvas.width=146;canvas.height=116;
  const c=canvas.getContext('2d');c.translate(73,72);
  const rad=heading*TAU/32,fx=Math.cos(rad),fy=Math.sin(rad);
  const P=(u,v,z=0)=>iso(fx*u-fy*v,fy*u+fx*v,z);
  const F=(points,color)=>poly(c,points.map(q=>P(...q)),color);
  const L=(a,b,color)=>line(c,P(...a),P(...b),color);
  const dot=(p,w,h,col)=>{const [x,y]=P(...p);pix(c,x-w/2,y-h/2,w,h,col);};
  const side=fx-fy>=0?1:-1,front=fx+fy>=0?1:-1,l=a.length/2,w=a.width/2;
  const colors=paint[a.kind][a.variant%paint[a.kind].length],ink='#344542',cream='#efd6a6',bright='#fff0c9';
  const glass='#4d767b',glint='#bfd5c9',frame='#334d50';
  const sideY=side*w;
  function band(u0,u1,v,z0,z1,color){F([[u0,v,z0],[u1,v,z0],[u1,v,z1],[u0,v,z1]],color);}
  function faceEnd(u,v0,v1,z0,z1,color){F([[u,v0,z0],[u,v1,z0],[u,v1,z1],[u,v0,z1]],color);}
  function lid(u0,u1,v0,v1,z,color){F([[u0,v0,z],[u0,v1,z],[u1,v1,z],[u1,v0,z]],color);}
  function capsule(u0,u1,v0,v1,z,r){
    return [[u0+r,v0,z],[u1-r,v0,z],[u1,v0+r,z],[u1,v1-r,z],[u1-r,v1,z],[u0+r,v1,z],[u0,v1-r,z],[u0,v0+r,z]];
  }
  // Cut-corner section rings give each vehicle a shoulder, bumper and rounded ends.
  function shell(lower,upper,base,cap){
    for(let i=0;i<lower.length;i++){
      const j=(i+1)%lower.length,dx=lower[j][0]-lower[i][0],dy=lower[j][1]-lower[i][1];
      const nx=dy*fx+dx*fy,ny=dy*fy-dx*fx;if(nx+ny<=0)continue;
      F([lower[i],lower[j],upper[j],upper[i]],base[(nx>ny)?1:0]);
    }
    F(upper,cap);
  }
  const body=(u0,u1,v0,v1,z0,z1,r,col)=>shell(capsule(u0,u1,v0,v1,z0,r),capsule(u0,u1,v0,v1,z1,r),[col[1],col[2]],col[0]);
  function circle(u,v,z,rU,rZ,fill){
    F(Array.from({length:20},(_,i)=>{const t=i*TAU/20;return [u+Math.cos(t)*rU,v,z+Math.sin(t)*rZ];}),fill);
  }
  const large=a.kind==='bus',wagon=a.kind==='delivery';
  const axles=large?[-l+.74,l-.80]:[-l+.52,l-.54];
  const tire=large?.31:.267,wheelZ=large?5.6:4.7;
  const shadow=capsule(-l+.09,l+.15,-w+.12,w+.24,0,.19);
  F(shadow,'rgba(47,56,55,.25)');
  for(const axle of axles)circle(axle,-sideY*.88,wheelZ,tire,wheelZ,'#384542');
  body(-l+.07,l-.08,-w+.08,w-.08,3,5,.15,['#4d5351','#454b48','#323d3e']);
  body(-l,l,-w,w,4.5,large?12:10,large?.14:.21,colors);
  for(const end of [-l,l])faceEnd(end,-w+.15,w-.15,4.6,5.7,'#c2bda1');
  L([-l+.20,sideY,6.25],[l-.19,sideY,6.25],colors[2]);
  L([-l+.25,sideY,9.55],[l-.24,sideY,9.55],colors[0]);
  function sideWindow(u0,u1,v,z0,z1,skin){
    band(u0,u1,v,z0,z1,frame);band(u0+.045,u1-.045,v,z0+1,z1-1,glass);
    L([u0+.07,v,z1-2],[u1-.07,v,z1-2],glint);
    L([u0+.06,v,z1-3],[u0+.18,v,z1-5],'#91b0ac');
    if(skin){
      const m=(u0+u1)/2;
      band(m-.08,m+.07,v,z0+.6,z0+3.3,skin);
      band(m-.08,m+.08,v,z0+3.3,z0+4.2,'#605248');
      band(m-.13,m+.11,v,z0,z0+1.3,'#8c9b8b');
    }
  }
  if(large){
    body(-l+.012,l-.012,-w+.005,w-.005,11.4,25,.14,[cream,'#d7c79f','#c6ba96']);
    const v=side*w;
    band(-l+.17,l-.17,v,11.5,13.3,colors[1]);band(-l+.17,l-.17,v,10.7,11.5,'#e5b668');
    const frontDoorU=l-.77;
    const windows=a.length<4?4:6,spacing=(a.length-1.16)/windows;
    for(let n=0;n<windows;n++){
      const u=-l+.22+n*spacing;
      sideWindow(u,u+spacing-.08,v,15.2,23.0,[null,'#c89a74','#deac7f',null,'#a17559','#d0a880'][n]);
    }
    band(frontDoorU,l-.18,v,5.6,24,frame);
    const split=doors?.11:.025;
    band(frontDoorU+.04,(frontDoorU+l-.18)/2-split,v,6.4,22.9,colors[0]);
    band((frontDoorU+l-.18)/2+split,l-.21,v,6.4,22.9,colors[1]);
    for(const u of [frontDoorU+.075,l-.41])sideWindow(u,u+.18,v,12.2,21.7,null);
    L([frontDoorU,v,5.8],[l-.15,v,5.8],cream);
    const nose=front*(l-.012);
    faceEnd(nose,-w+.14,w-.14,14.2,23.6,frame);
    faceEnd(nose,-w+.18,w-.18,15.1,22.5,glass);
    L([nose,-w+.20,22],[nose,w-.20,22],glint);L([nose,.04,15.2],[nose,.04,22.5],'#bfc6ad');
    faceEnd(nose,-w+.19,w-.2,22.9,25.0,ink);
    for(const v of [-.30,-.1,.1,.3])dot([nose,v,24],2,1,'#efce8a');
    if(front>0)L([nose,.03,15.1],[nose,.27,18.5],ink);
    body(-l+.04,l-.04,-w+.035,w-.035,25,27,.18,['#dccca6','#bcad8e','#a59880']);
    for(const u of [-l+.38,-.18,l-.47])L([u,-w+.15,27.1],[u,w-.15,27.1],'#c8bda0');
    L([-l+.30,side*(w-.11),27.1],[l-.29,side*(w-.11),27.1],'#f1dfb5');
    body(-l+.51,-l+1.38,-.32,.34,27,28.5,.09,['#b9b6a0','#999e90','#8e968a']);
    for(let k=0;k<4;k++)L([-l+.61+k*.17,-.23,28.6],[-l+.61+k*.17,.25,28.6],'#8f9a8e');
    L([-l+.18,v,8.6],[l-1.02,v,8.6],'#e2b56a');
    for(let k=0;k<4;k++)L([-l+.19+k*.10,v,6.7],[-l+.19+k*.10,v,8.1],colors[2]);
    for(const u of [-l+.31,-l+.72,l-1.23])dot([u,v,11.6],1,1,'#f4dfb1');
  }else if(wagon){
    body(-l+.04,.15,-w+.03,w-.03,10,23,.075,['#d7c7a4','#b9aa8b','#a29782']);
    for(const u of [-l+.18,-.70,.03])L([u,side*(w-.03),10],[u,side*(w-.03),22.5],'#9b917a');
    L([-l+.13,-w+.10,23.1],[.02,-w+.10,23.1],'#efdbb4');L([-l+.14,w-.15,23.1],[.05,w-.15,23.1],'#b7a98f');
    for(const u of [-l+.26,-.76,-.19])dot([u,side*(w-.03),11.3],1,1,'#e3ceb0');
    band(-l+.25,-.07,side*(w-.03),15,20,colors[1]);
    for(let k=0;k<4;k++)dot([-l+.42+k*.22,side*(w-.03),17.5],2+(k%2),1,cream);
    const cabBack=.17,roofEnd=.84,hoodEnd=l-.23;
    shell(capsule(cabBack,hoodEnd,-w+.04,w-.04,10,.10),capsule(cabBack+.04,roofEnd,-w+.085,w-.085,19,.085),[glass,frame],colors[0]);
    sideWindow(.25,.64,side*(w-.08),12.2,17.7,'#c9a580');
    L([roofEnd,-w+.16,18.8],[roofEnd,w-.16,18.8],glint);
    F([[roofEnd,-w+.15,18.8],[roofEnd,w-.15,18.8],[hoodEnd-.05,w-.12,11.2],[hoodEnd-.05,-w+.12,11.2]],'#608589');
    L([roofEnd,-w+.15,18.8],[roofEnd,w-.15,18.8],glint);L([roofEnd,.1,18.45],[hoodEnd-.10,-.01,12.1],'#9db7b1');
    L([.20,sideY,10],[.20,sideY,5.9],colors[2]);dot([.36,sideY,9.5],3,1,cream);
  }else{
    const base=capsule(-l+.21,l-.53,-w+.055,w-.055,10,.11);
    const roof=capsule(-l+.58,l-.88,-w+.14,w-.14,17.4,.095);
    shell(base,roof,[glass,'#42676e'],frame);
    const rv=z=>side*(w-.055-.085*(z-10)/7.4+.007);
    const rear=[[-l+.36,10.9],[-l+.58,15.9],[-.18,15.9],[-.18,10.9]],fore=[[-.04,10.9],[-.04,15.9],[l-.90,15.9],[l-.67,10.9]];
    for(const pane of [rear,fore])F(pane.map(([u,z])=>[u,rv(z),z]),'#739698');
    const v=side*(w-.11);
    L([-l+.58,v,15.7],[-l+.39,v,12.3],glint);L([-.02,v,15.6],[l-.94,v,15.6],glint);
    dot([.15,rv(12),12],3,2,'#c5a480');dot([.14,rv(13.2),13.2],3,1,'#536257');
    L([-.12,side*(w-.06),10.5],[-.12,side*(w-.14),16.3],colors[2]);
    for(const u of [-l+.23,-.11,l-.55])L([u,sideY,6.2],[u,sideY,10],colors[2]);
    dot([-.26,sideY,9.3],3,1,cream);dot([l-.65,sideY,9.3],3,1,cream);
    F(roof,colors[0]);L([-l+.58,-w+.20,17.5],[l-.9,-w+.20,17.5],'#d5ce9f');
    L([-l+.61,-w+.275,17.5],[l-.94,-w+.275,17.5],['#90b6a2','#d0947b','#a3bac0'][a.variant%3]);
    const wind=front>0?l-.57:-l+.24,top=front>0?l-.91:-l+.59;
    F([[top,-w+.20,16.7],[top,w-.20,16.7],[wind,w-.15,10.8],[wind,-w+.15,10.8]],glass);
    F([[top,-w+.21,16.5],[top,.02,16.5],[wind,-.01,11.1],[wind,-w+.15,11.1]],'#6f9191');
    L([top,-w+.21,16.5],[top,w-.21,16.5],glint);
    L([top,-.18,16.4],[wind,-.16,11.4],'#9cbab8');
    L([wind,-w+.17,10.9],[wind,w-.17,10.9],frame);
    if(a.kind==='taxi'){
      body(-.38,.16,-.24,.24,17.6,20,.06,['#f3d276','#a57c39','#886b3b']);
      dot([-.1,side*.24,18.9],4,1,ink);
      for(let u=-l+.29,i=0;u<l-.24;u+=.14,i++)if(i%2===0)dot([u,sideY,8.1],2,1.3,'#5c5949');
    }
    L([l-.51,-w+.14,10.1],[l-.18,-w+.17,10.1],'#dac89d');
    for(const v of [-w+.20,w-.20])L([l-.53,v,10.1],[l-.15,v*.90,10.1],colors[1]);
    for(const v of [-w+.13,w-.13])dot([l-.21,v,9.3],2,1,'#ecd4a6');
    dot([l-.54,side*(w+.065),11.5],3,2,colors[2]);dot([l-.54,side*(w+.07),12.2],2,1,colors[0]);
  }
  if(Math.abs(fx-fy)>.18)for(const axle of axles){
    const v=side*(w+.009);
    circle(axle,v,wheelZ,tire+.035,wheelZ+.7,'#45514d');
    circle(axle,v,wheelZ,tire,wheelZ,'#283438');
    circle(axle,v,wheelZ,tire*.64,wheelZ*.64,'#aeb5a3');
    circle(axle,v,wheelZ,tire*.40,wheelZ*.39,'#73817b');
    dot([axle,v,wheelZ],1,1,'#e6d6a9');
  }
  const end=front*l;
  for(const i of [-1,1]){
    const y=i*(w-.19);
    faceEnd(end,y-.095,y+.095,6.7,8.9,front>0?(night?'#fff2b1':bright):'#ad5141');
    dot([end,y,7.9],2,1,front>0?'#f6c77c':'#de8060');
  }
  faceEnd(end,-.22,.24,5.2,6.8,'#525a51');dot([end,.01,6.1],4,1,cream);
  if(front>0)for(const z of [7.4,8.7])L([end,-.22,z],[end,.22,z],'#536058');
  vehicleSprites.set(id,canvas);return canvas;
}
function drawTraffic(c,project,a,state){
  const p=project(a.x,a.y),angle=Math.atan2(a.fy,a.fx);
  if(a.kind==='cycle'){
    const phase=state.reduced?0:a.phase;
    drawBicycle(c,project,{x:a.x,y:a.y,angle},true,phase);
    // A revolving reflector on each rim and a moving shoe make pedalling legible.
    const dx=(a.fx-a.fy)*8.7,dy=(a.fx+a.fy)*4.35;
    for(const wheel of [-1,1]){
      const rx=Math.max(2,Math.round(2+Math.abs(a.fx-a.fy)*2.9)),s=Math.sin(phase),cs=Math.cos(phase);
      const x=p[0]+wheel*dx+cs*rx,y=p[1]+wheel*dy-5+cs*(a.fx+a.fy)*1.5+s*4.9;
      pix(c,x,y,2,1,'#eac47a');
    }
    drawPerson(c,project(a.x,a.y,6),{kind:['post','gardener','walker'][a.variant%3],fx:a.fx,fy:a.fy,riding:true,moving:a.speed>.12&&!state.reduced,step:phase});
    const rack=project(a.x-a.fx*.55,a.y-a.fy*.55,8);pix(c,rack[0]-4,rack[1]-2,7,5,a.variant%2?'#a46b4f':'#657e83');pix(c,rack[0]-3,rack[1]-2,5,1,'#c8b08c');
    if((state.clockTime??state.time)<6.5){
      const [x,y]=rack;
      pix(c,x-5,y-8,11,7,'#674d38');
      pix(c,x-4,y-7,9,5,'#fff5cb');pix(c,x-4,y-4,9,1,'#967a60');
      pix(c,x,y-8,2,7,'#b14a37');
    }
    return;
  }
  const heading=((Math.round(angle/TAU*32)%32)+32)%32,night=state.time<6.5||state.time>18.5;
  if(night){
    const nose=a.kind==='bus'?1.9:a.kind==='delivery'?1.25:.95;
    for(const side of [-.35,.35]){
      const x=a.x+a.fx*nose-a.fy*side,y=a.y+a.fy*nose+a.fx*side;
      const start=project(x,y,6),end=project(x+a.fx*2,y+a.fy*2),edge=project(x+a.fx*2-a.fy*.47,y+a.fy*2+a.fx*.47);
      const light=c.createLinearGradient(start[0],start[1],end[0],end[1]);light.addColorStop(0,'rgba(255,224,151,.44)');light.addColorStop(1,'rgba(255,232,173,0)');
      c.fillStyle=light;c.beginPath();c.moveTo(...start);c.lineTo(...edge);c.lineTo(2*end[0]-edge[0],2*end[1]-edge[1]);c.fill();
    }
  }
  const img=vehicleSprite(a,heading,night,a.kind==='bus'&&a.dwell>.3);
  c.drawImage(img,Math.round(p[0])-73,Math.round(p[1])-72);
}


