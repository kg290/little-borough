import {clamp,exterior} from './baner-world.js';
import {bypassHeight,roadLevel} from './baner-bypass.js';
import {westHalf} from './baner-amar.js';
export {paintRailLights} from './baner-trains.js';
export {animateBuilding} from './baner-window-light.js';
export {stormLight} from './baner-sky.js';

// Rain sits in world space. The two views share road samples, puddle
// outlines and track positions, including through turns of the camera.
const runoff=new WeakMap(),eaves=new WeakMap(),tracks=new WeakMap();
const unit=x=>clamp(x,0,1);
const fraction=x=>x-Math.floor(x);
const clock=s=>s.reduced?0:s.t;
const wetness=s=>s.wet??(s.rain?1:0);
const pool=[[-1,-.16],[-.58,-.84],[-.19,-.71],[.37,-1],[.56,-.77],
  [.94,-.58],[1,.07],[.69,.35],[.57,.77],[.12,.63],[-.35,1],[-.89,.49]];
const signs=[[-6.5,54,'#ff7197'],[60,42,'#67ddff'],[168,97,'#ff975c'],
  [205,109.6,'#84ddff'],[302.3,187,'#a1bcff']];

function drains(road){
  if(runoff.has(road))return runoff.get(road);
  const sites=[];
  let seed=road.id|0;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=1;i<road.poly.length;i++){
    const [a,b]=road.poly[i-1],[u,v]=road.poly[i];
    const length=Math.hypot(u-a,v-b);
    if(length<1)continue;
    const dx=(u-a)/length,dy=(v-b)/length;
    const count=Math.ceil(length/11),span=length/count;
    for(let j=0;j<count;j++){
      const x=a+dx*span*(j+.5),y=b+dy*span*(j+.5);
      // The mapped side streets run through the centre of both lanes.
      // The physical kerbs end earlier, at the two rounded corners.
      if(road.id===103404832&&y>7.1||road.id===473560019&&y<46.8)continue;
      // The west approach narrows alongside the scooter rank.
      const half=road.id===103404832&&y<7.1?westHalf(y,road.width):road.width/2;
      const z=roadLevel(road,x,y);
      if(z>.1)continue;
      for(const sign of road.oneway?[-1]:[-1,1]){
        const seed=random(),length=Math.min(span*.45,.85+random()*2.6);
        const width=Math.min(half*.34,.38+random()*.98);
        const inset=width+.19+random()*Math.max(0,half-width*2-.42);
        const tint=signs.find(([u,v])=>(u-x)**2+(v-y)**2<24**2)?.[2];
        const opening=road.id===239844585&&x> -51&&x< -34||
          road.id===250162145&&(x> -34&&x< -23||x>16.8&&x<28);
        sites.push({x,y,dx,dy,sign,span,half,seed,length,width,inset,tint,opening});
      }
    }
  }
  runoff.set(road,sites);
  return sites;
}

function stroke(c,a,b,width,color){
  if(a[2]<1||b[2]<1)return;
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);
  c.lineWidth=width;c.strokeStyle=color;c.stroke();
}

function water(c,project,site,s,cam,wet){
  const {x,y,dx,dy,sign,span,half,seed,width,length,inset}=site;
  const p=(u,d)=>project(x+u*dx-sign*dy*(half-d),y+u*dy+sign*dx*(half-d));
  const curb=p(0,.18),depth=curb[2];
  if(cam&&(depth<cam.near||depth>92||curb[1]>cam.h+60))return;
  const scale=cam?cam.focal/depth:4;
  const t=clock(s),night=s.night>.44;
  c.globalAlpha=wet;
  const end=span/2;
  if(!site.opening){
    stroke(c,p(-end,.16),p(end,.16),clamp(scale*.18,1,3.5),night?'#376b818e':'#7198a6a1');
    // Dashes break at the grate as the stream passes over it.
    const along=fraction(seed+t*(1+seed)/span)*span-end;
    stroke(c,p(along,.18),p(Math.min(end,along+.74),.18),clamp(scale*.05,.6,1.4),'#d1edffbb');
    if(seed<.21&&span>3&&scale>3){
      stroke(c,p(-.37,.2),p(.37,.2),Math.max(1,scale*.24),'#192d39bd');
      for(let a=-.27;a<.37;a+=.18)stroke(c,p(a,.06),p(a,.34),Math.max(.6,scale*.035),'#a2b2b7be');
    }
  }
  if(seed>.68||span<2.8)return;
  const size=unit((wet-.08-seed*.85)*1.7);
  if(size<.06)return;
  const q=(a,b)=>p(a*length*size,inset+b*width*size);
  const variant=fraction(seed*137.73);
  let top=Infinity,bottom=-Infinity,left=Infinity,right=-Infinity;
  c.globalAlpha=wet;
  c.beginPath();
  for(let i=0;i<pool.length;i++){
    const [a,b]=pool[i],k=.64+.43*fraction(variant*(3+i*9.73));
    const [u,v,d]=q(a*k,b*k);
    if(d<1)return;
    top=Math.min(top,v);bottom=Math.max(bottom,v);
    left=Math.min(left,u);right=Math.max(right,u);
    c.lineTo(Math.round(u),Math.round(v));
  }
  c.closePath();
  if(bottom-top<1||right-left<1)return;
  const sky=c.createLinearGradient(0,top,0,bottom);
  sky.addColorStop(0,night?'#0e20368e':'#304d6877');
  sky.addColorStop(.68,night?'#579bc664':'#bad4dea0');
  sky.addColorStop(1,night?'#34537661':'#b9d5ed51');
  c.fillStyle=sky;c.fill();
  c.strokeStyle=night?'#7bbbb959':'#e6eff557';c.lineWidth=.68;c.stroke();
  // A reflected shop sign appears as a broken column of light in the
  // puddle. Clip every glint against the same irregular water line.
  if(right-left>5&&bottom-top>2){
    c.save();c.clip();
    const tint=night?(site.tint|| (variant>.68?'#fdd393':'#addefa')):'#e1f2f9';
    const axis=left+(.18+variant*.62)*(right-left);
    const width=Math.max(1,(right-left)*.19);
    c.fillStyle=tint;
    c.globalAlpha=wet*(site.tint&&night?.23:.105);
    c.fillRect(Math.round(axis-width/2),Math.floor(top),Math.ceil(width),Math.ceil(bottom-top)+1);
    for(let i=0;i<6;i++){
      const x=axis+width*(fraction(variant*(i+4)*37)-.5);
      const y=top+(.08+i*.154)*(bottom-top);
      const flicker=s.reduced?0:Math.sin(t*3.3+variant*213+i*4)*.1;
      c.globalAlpha=wet*(.29+.32*fraction(seed*82*(i+1))+flicker);
      c.fillRect(Math.round(x-width*.55),Math.round(y),Math.ceil(width*(.66+fraction(variant*i))),1);
    }
    c.restore();
  }
  if(!s.rain||scale<3)return;
  const age=fraction(t*1.32+seed*31),[u,v]=q(seed-.32,.25);
  c.globalAlpha=wet*(1-age)*.86;
  c.beginPath();c.ellipse(u,v,.1+age*scale*.43,.1+age*scale*(cam?.08:.21),0,0,Math.PI*2);
  c.strokeStyle='#e1faff';c.lineWidth=.82;c.stroke();
}

// Build a short history from actual positions, not a straight line projected
// backwards. Stop marks age out in place. Don't bridge a teleport or a respawn.
function trail(s,id,x,y,dx,dy,walk,speed,z,reverse){
  const owner=s.traffic||s.player;
  if(!tracks.has(owner))tracks.set(owner,new Map());
  const paths=tracks.get(owner);
  if(paths.size>240)for(const [key,path] of paths)if(s.t-path.time>4)paths.delete(key);
  let path=paths.get(id);
  if(!path||s.t<path.time||s.t-path.time>2||Math.hypot(x-path.x,y-path.y)>8){
    path={x,y,time:s.t,side:1,marks:[]};
    paths.set(id,path);
  }
  const marks=path.marks,step=walk?.58:1.05;
  while(marks.length&&s.t-marks[0].time>2.6)marks.shift();
  if(speed>.08){
    const gap=Math.hypot(x-path.x,y-path.y);
    if(!marks.length||gap>=step){
      const n=Math.max(1,Math.floor(gap/step));
      for(let i=1;i<=n;i++){
        marks.push({x:path.x+(x-path.x)*i/n,y:path.y+(y-path.y)*i/n,z,
          dx,dy,time:s.t,side:path.side,reverse});
        path.side*=-1;
      }
      if(marks.length>12)marks.splice(0,marks.length-12);
      path.x=x;path.y=y;
    }
  }
  path.time=s.t;
  return marks;
}

const paired=[-1,1],single=[0];
export function wetMotion(c,project,s,x,y,dx,dy,kind,id,motion,z=0){
  const wet=wetness(s);
  if(!wet||s.windowSeat||motion?.opacity===0)return;
  const [u,v,depth]=project(x,y,z);
  // The vehicle centre is behind the dashboard, but its headlight beams
  // start beyond the bonnet on the visible part of the road.
  const cockpit=s.dashboard&&id==='player/'+s.mode;
  if(!cockpit&&(depth<2||depth>78||u< -85||u>c.canvas.width+85||v>c.canvas.height+80))return;
  const norm=Math.hypot(dx,dy);
  if(!norm)return;
  dx/=norm;dy/=norm;
  const scale=cockpit?12:v-project(x,y,z+1)[1];
  const walk=kind==='walk',bus=kind==='bus',auto=kind==='auto';
  const bike=kind==='bike'||kind==='scooter'||kind==='motorcycle';
  const half=bus?5.8:bike?1.18:auto?1.7:2.28;
  const axle=bus?1.18:auto?.7:.8,sides=bike?single:paired;
  const alpha=wet*(motion?.opacity??1);
  const speed=Math.abs(motion?.speed??0),t=clock(s);
  const reverse=motion?.speed<0?-1:1;
  const p=(a,b,h=0)=>project(x+dx*a-dy*b,y+dy*a+dx*b,z+h);
  c.save();
  if(!cockpit&&scale>=3){
    const marks=trail(s,id,x,y,dx,dy,walk,speed,z,reverse);
    const width=Math.max(.85,scale*(walk?.115:.145));
    for(const mark of marks){
      const fade=1-(s.t-mark.time)/2.6;
      c.globalAlpha=alpha*fade;
      const offset=walk?-.31:-half*.66*mark.reverse;
      const X=mark.x+offset*mark.dx,Y=mark.y+offset*mark.dy;
      const len=walk?.23:1.1;
      for(const side of walk?[mark.side]:sides){
        const dist=side*(walk?.135:axle),a=X-mark.dy*dist,b=Y+mark.dx*dist;
        stroke(c,project(a,b,mark.z),project(a-mark.dx*len,b-mark.dy*len,mark.z),width,
          walk?'#183445a3':'#122e4592');
      }
    }
  }
  if(!walk&&s.night>.22&&kind!=='bike'){
    // Each headlamp leaves a widening, broken reflection. Project both ends
    // so a car turning across the camera never paints a screen-space stripe.
    c.globalAlpha=alpha*s.night;
    for(const side of auto?single:sides){
      const b=side*axle;
      const [x0,y0,d0]=p(half,b),[x1,y1,d1]=p(half+5.8,b*1.35);
      if(d0<1||d1<1)continue;
      const lens=c.createLinearGradient(x0,y0,x1,y1);
      lens.addColorStop(0,'#ffe9ac99');lens.addColorStop(.45,'#ffce7c54');lens.addColorStop(1,'#ffb46100');
      const a=p(half,b-.14),l=p(half,b+.14),r=p(half+5.8,b*1.35+.76),far=p(half+5.8,b*1.35-.76);
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(l[0],l[1]);c.lineTo(r[0],r[1]);c.lineTo(far[0],far[1]);
      c.closePath();c.fillStyle=lens;c.fill();
      for(let i=0;i<4;i++){
        const end=half+.13+i*.71;
        const [u,v]=p(end,b+i*.08*side);
        c.fillStyle=i<2?'#fff4c5d9':'#ffe29e8b';
        const w=Math.max(1,Math.round(scale*(.16+.095*fraction(x*.52+y*.4+i*.73))));
        c.fillRect(Math.round(u-w*.5),Math.round(v),w,1);
      }
      if(motion?.braking)stroke(c,p(-half,b),p(-half-1.32,b),Math.max(1,scale*.24),'#ff6d50a6');
    }
  }
  if(!walk&&!cockpit&&speed>1.4&&wet>.2&&scale>2&&!s.reduced){
    const splash=unit(speed/9)*wet;
    c.fillStyle='#deeffc';
    for(const side of paired){
      for(let i=0;i<5;i++){
        const age=fraction(t*2.7+i*.363+x*.018+y*.022);
        const a=-reverse*(half*.52+age*(.73+splash));
        const b=side*((bike?.12:axle)+splash*(.21+age*(.46+i*.12)));
        const [sx,sy,d]=p(a,b,splash*age*(1-age)*(1.4+.34*i));
        if(d<1)continue;
        c.globalAlpha=alpha*(1-age)*.93;
        c.fillRect(Math.round(sx),Math.round(sy),Math.max(1,Math.round(scale*.1)),Math.max(1,Math.round(scale*.07)));
      }
    }
  }
  c.restore();
}

function awnings(b){
  if(eaves.has(b))return eaves.get(b);
  const sites=[],poly=exterior(b.poly);
  for(const [i,row] of Object.entries(b.shopRows)){
    const [a,u]=poly[i],[v,w]=poly[(+i+1)%poly.length],length=Math.hypot(v-a,w-u);
    if(length<3.5||b.height<3.6)continue;
    const dx=(v-a)/length,dy=(w-u)/length;
    for(const {place,u:along} of row){
      const center=clamp(along,1.5,length-1.5);
      // exterior() returns the runs from left to right as seen from outside.
      const x=a+dx*center-dy*.45,y=u+dy*center+dx*.45;
      sites.push({x,y,dx,dy,tea:/chai|irani cafe/i.test(place.name)});
    }
  }
  eaves.set(b,sites);
  return sites;
}

function drips(c,project,s,x,y,dx,dy){
  const tick=clock(s);
  for(let i=0;i<5;i++){
    const phase=fraction(tick*1.73+i*.613+x+y*.46);
    const u=x+(i-2)*.64*dx,v=y+(i-2)*.64*dy;
    const height=2.22*(1-phase*phase);
    const a=project(u,v,height),b=project(u,v,height+.045+phase*.14);
    stroke(c,a,b,.89,'#d7f3ffc9');
    if(phase>.79)stroke(c,project(u-.085,v,0),project(u+.11,v,0),.8,'#f2faffb0');
  }
}

export function chaiSteam(c,project,s,x,y,height=1.25){
  const t=clock(s),[u,v,d]=project(x,y,height);
  if(d<1||d>76)return;
  const scale=v-project(x,y,height+1)[1];
  const opacity=c.globalAlpha;
  c.save();c.fillStyle='#fff3d9';
  for(let i=0;i<3;i++){
    const age=fraction(t*.49+i*.34+x*.11);
    c.globalAlpha=opacity*(1-age)*.68;
    for(let j=0;j<8;j++){
      const phase=age+j*.031;
      const a=u+scale*(.11*Math.sin(t*2.8+phase*7+i)+phase*.18);
      const size=Math.max(1,Math.round(scale*(.06+age*.1)));
      c.fillRect(Math.round(a),Math.round(v-scale*phase*1.36),size,Math.max(1,Math.round(size*.75)));
    }
  }
  c.restore();
}

export function paintAtmosphere(c,project,s,atlas,add,visible,ride,cam){
  const wet=wetness(s);
  if(wet>.02){
    c.save();
    for(const road of atlas.roads){
      if(road.width<4.5||road.kind==='rail'||road.kind==='construction'||road.surface==='unpaved')continue;
      for(const site of drains(road)){
        if(!visible(site.x,site.y,64))continue;
        water(c,project,site,s,cam,wet);
      }
    }
    c.restore();
    const p=s.player,rise=cam?.rise??bypassHeight(s);
    if(!ride?.occupied&&!s.bus?.coach&&!s.windowSeat){
      const speed=s.drive?.speed??(s.moving?s.mode==='walk'?1:13:0);
      wetMotion(c,project,s,p.x,p.y,p.fx,p.fy,ride?'walk':s.mode,'player/'+s.mode,
        {speed,braking:s.drive?.braking},rise);
    }
    if(ride)wetMotion(c,project,s,ride.x,ride.y,ride.fx,ride.fy,'taxi','taxi',ride,rise);
  }
  for(const b of atlas.buildings){
    if(!b.shopRows)continue;
    for(const {x,y,dx,dy,tea} of awnings(b)){
      if((!s.rain&&!tea)||!visible(x,y,36))continue;
      add(x,y,()=>{
        if(s.rain)drips(c,project,s,x,y,dx,dy);
        if(tea)chaiSteam(c,project,s,x,y);
      },true);
    }
  }
}
