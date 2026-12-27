import {clamp,exterior} from './baner-world.js';
import {bypassHeight,roadLevel} from './baner-bypass.js';
import {roadExtent} from './baner-amar.js';
import {bodies} from './baner-vehicles.js';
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
      const z=roadLevel(road,x,y);
      if(z>.1)continue;
      for(const sign of road.oneway?[-1]:[-1,1]){
        const half=roadExtent(road,y,sign);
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

// Trace a small fan from each lamp against only the local road segments.
// A turn at a junction can spill onto the next road but not onto the pavement.
function headlampPools(c,project,s,roads,wet){
  const {player:{x,y,fx,fy},drive}=s;
  const z=bypassHeight(s),body=bodies[drive.model]||bodies.sedan;
  const night=s.night||0,reach=9+Math.round(5*night);
  const edges=[];
  for(const road of roads){
    if(road.width<3||road.kind==='rail'||road.kind==='construction'||road.kind==='footway')continue;
    const pad=reach+body.half+road.width/2+2;
    for(let i=1;i<road.poly.length;i++){
      const [a,b]=road.poly[i-1],[u,v]=road.poly[i];
      if(x<Math.min(a,u)-pad||x>Math.max(a,u)+pad||y<Math.min(b,v)-pad||y>Math.max(b,v)+pad)continue;
      const len=Math.hypot(u-a,v-b);
      if(len)edges.push({a,b,dx:(u-a)/len,dy:(v-b)/len,len,road});
    }
  }
  if(!edges.length)return;
  function surface(u,v){
    for(const {a,b,dx,dy,len,road} of edges){
      const side=dx*(v-b)-dy*(u-a),half=roadExtent(road,v,side);
      if(Math.abs(side)>half)continue;
      const d=(u-a)*dx+(v-b)*dy,over=Math.max(-d,d-len,0);
      if(over*over+side*side>half*half)continue;
      const h=roadLevel(road,u,v);
      if(Math.abs(h-z)<2.2)return h;
    }
  }
  c.save();
  c.globalAlpha=unit(.09+.86*night+.28*wet);
  for(const side of s.mode==='car'?paired:single){
    const lateral=side*body.width*.77;
    const a=x+fx*body.half-fy*lateral,b=y+fy*body.half+fx*lateral;
    const [u,v,d]=project(a,b,z);
    if(d<1)continue;
    const far=project(a+reach*fx,b+reach*fy,z);
    let beam;
    if(s.dashboard){
      // Centre a soft pool on the lit asphalt. A linear falloff from each
      // bulb creates an X on the windscreen as the two fans intersect.
      const [cx,cy]=project(a+fx*3.8+fy*lateral*.4,b+fy*3.8-fx*lateral*.4,z);
      const radius=Math.max(1,Math.hypot(cx-far[0],cy-far[1])*1.25);
      beam=c.createRadialGradient(cx,cy,0,cx,cy,radius);
      beam.addColorStop(0,'#fff1be34');beam.addColorStop(.55,'#ffe29c1a');
    }else{
      beam=c.createLinearGradient(u,v,far[0],far[1]);
      beam.addColorStop(0,'#fff3b85e');beam.addColorStop(.34,'#ffe29844');
      beam.addColorStop(.68,'#ffe29c22');
    }
    beam.addColorStop(1,'#ffd38000');
    c.fillStyle=beam;c.beginPath();c.moveTo(u,v);
    for(let ray=-3;ray<=3;ray++){
      const slope=s.dashboard?ray*.147-side*.033:ray*.075+side*.04;
      let tip;
      for(let i=1;i<=reach-Math.abs(ray);i++){
        const offset=ray*(s.dashboard?.168:.055)+slope*i;
        const px=a+i*fx-offset*fy,py=b+i*fy+offset*fx;
        const h=surface(px,py);
        if(h==null)break;
        const pt=project(px,py,h);
        if(pt[2]<1)break;
        tip=pt;
      }
      if(tip)c.lineTo(tip[0],tip[1]);
    }
    c.closePath();c.fill();
  }
  c.restore();
}

// Keep rear axle positions in metres, even while the dashboard hides them.
// Each segment follows the swept wheel path, including when reversing.
const tyrePaths=new WeakMap();
function tyreTracks(c,project,s,wet,cam){
  const {player:p,drive:v,t}=s;
  let path=tyrePaths.get(p);
  if(s.reduced||s.windowSeat){
    if(path)tyrePaths.delete(p);
    return;
  }
  const speed=Math.abs(v?.speed||0);
  const skid=v?.handbrake?unit(v.skid||0)*unit((speed-2)/6):0;
  const rolling=wet>.02&&speed>.35;
  if(!path){
    if(!rolling&&skid<.04)return;
    path={points:[]};
    tyrePaths.set(p,path);
  }
  const marks=path.points;
  if(t<marks.at(-1)?.t)marks.length=0;
  while(marks.length&&t-marks[0].t>6)marks.shift();
  if(rolling||skid>=.04){
    const bike=s.mode!=='car'&&s.mode!=='auto',body=bodies[v.model]||bodies.sedan;
    const rear=bike?.78:s.mode==='auto'?1.1:body===bodies.hatch?1.37:1.49,track=bike?0:body.width*.79;
    const x=p.x-rear*p.fx,y=p.y-rear*p.fy;
    const last=marks.at(-1),gap=last&&Math.hypot(x-last.x,y-last.y);
    // Recovery replaces the drive without resetting distance. Never draw
    // across that jump, a missed stretch of road or a break between slides.
    const join=last&&path.drive===v&&t-last.t<.5&&gap<5;
    if(!join||gap>=.48){
      marks.push({x,y,z:bypassHeight(s),u:-p.fy*track,v:p.fx*track,t,join,bike,wet,skid});
      if(marks.length>72)marks.shift();
    }
    path.drive=v;
  }else path.drive=null;
  if(!marks.length){tyrePaths.delete(p);return;}
  c.save();
  for(let i=1;i<marks.length;i++){
    const a=marks[i-1],b=marks[i];
    if(!b.join)continue;
    const age=t-b.t;
    const rubber=b.skid*unit(1-b.wet*3)*unit(1-age/6);
    const water=b.wet*unit(1-age/1.9);
    const alpha=rubber*.63+water*(.43+.2*b.skid);
    if(alpha<.015)continue;
    c.globalAlpha=alpha;
    for(const side of b.bike?single:paired){
      const start=project(a.x+a.u*side,a.y+a.v*side,a.z);
      const end=project(b.x+b.u*side,b.y+b.v*side,b.z);
      const scale=cam?cam.focal/Math.max(1,end[2]):6;
      stroke(c,start,end,Math.max(.85,scale*(.14+.09*b.skid)),rubber>water?'#201e22':'#122e45');
    }
  }
  c.restore();
}

export function wetMotion(c,project,s,x,y,dx,dy,kind,id,motion,z=0){
  const wet=wetness(s);
  if(!wet||s.windowSeat||motion?.opacity===0)return;
  const [u,v,depth]=project(x,y,z);
  // The vehicle centre is behind the dashboard, but its headlight beams
  // start beyond the bonnet on the visible part of the road.
  const player=id==='player/'+s.mode,cockpit=s.dashboard&&player;
  if(!cockpit&&(depth<2||depth>78||u< -85||u>c.canvas.width+85||v>c.canvas.height+80))return;
  const norm=Math.hypot(dx,dy);
  if(!norm)return;
  dx/=norm;dy/=norm;
  const scale=cockpit?12:v-project(x,y,z+1)[1];
  const walk=kind==='walk',bus=kind==='bus',auto=kind==='auto';
  const bike=kind==='bike'||kind==='scooter'||kind==='motorcycle';
  const drive=player&&s.drive,body=kind==='truck'?bodies.truck:drive&&bodies[drive.model];
  const half=body?.half??motion?.half??(bus?5.8:bike?1.18:auto?1.7:2.28);
  const axle=body?body.width*.79:bus?1.18:auto?.7:.8,sides=bike?single:paired;
  const alpha=wet*(motion?.opacity??1);
  const speed=Math.abs(motion?.speed??0),t=clock(s);
  const reverse=motion?.speed<0?-1:1;
  const p=(a,b,h=0)=>project(x+dx*a-dy*b,y+dy*a+dx*b,z+h);
  c.save();
  if(!drive&&!cockpit&&scale>=3){
    const marks=trail(s,id,x,y,dx,dy,walk,speed,z,reverse);
    const width=Math.max(.85,scale*(walk?.115:.145));
    for(const mark of marks){
      const fade=1-(s.t-mark.time)/2.6;
      c.globalAlpha=alpha*fade;
      const offset=walk?-.31:-half*.66*mark.reverse;
      const X=mark.x+offset*mark.dx,Y=mark.y+offset*mark.dy;
      const len=walk?.23:1.1*mark.reverse;
      for(const side of walk?[mark.side]:sides){
        const dist=side*(walk?.135:axle),a=X-mark.dy*dist,b=Y+mark.dx*dist;
        stroke(c,project(a,b,mark.z),project(a-mark.dx*len,b-mark.dy*len,mark.z),width,
          walk?'#183445a3':'#122e4592');
      }
    }
  }
  const lights=drive?.headlights??(s.night>.22);
  if(!walk&&lights&&kind!=='bike'){
    // Each headlamp leaves a widening, broken reflection. Project both ends
    // so a car turning across the camera never paints a screen-space stripe.
    c.globalAlpha=alpha*Math.max(s.night||0,.32);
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
    }
  }
  if(motion?.braking&&!walk&&(drive||lights)){
    c.globalAlpha=alpha*Math.max(s.night||0,.38);
    for(const side of auto?single:sides){
      const b=side*axle;
      stroke(c,p(-half,b),p(-half-1.32,b),Math.max(1,scale*.24),'#ff6d50a6');
    }
  }
  if(!walk&&!cockpit&&speed>1.4&&wet>.2&&scale>2&&!s.reduced){
    const skid=unit(drive?.skid||0);
    const splash=unit((speed-1.4)/15+skid*.38)*wet;
    const drift=clamp(drive?.slip||0,-.7,.7)*splash;
    const drops=2+Math.round(5*splash);
    c.fillStyle='#deeffc';
    for(const side of paired){
      for(let i=0;i<drops;i++){
        const age=fraction(t*2.7+i*.363+x*.018+y*.022);
        const a=-reverse*(half*.64+age*(.73+splash));
        const b=side*((bike?.12:axle)+splash*(.21+age*(.46+i*.12)))-age*drift;
        const [sx,sy,d]=p(a,b,splash*age*(1-age)*(1.4+.34*i));
        if(d<1)continue;
        c.globalAlpha=alpha*(1-age)*(.4+splash*.53);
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
  }
  tyreTracks(c,project,s,wet,cam);
  if(s.drive?.headlights&&!s.windowSeat)headlampPools(c,project,s,atlas.roads,wet);
  if(wet>.02){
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
