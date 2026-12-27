import {roofPlan} from './baner-neighbour-roofs.js';
import {horizonColor} from './baner-sky.js';
import {clamp,metroHeight} from './baner-world.js';

// Match the overview's plan, including the same stepped wings. Store metres,
// never a projected position, so turning or zooming cannot move a fixture.
const layouts=new WeakMap();
function layout(b){
  const old=layouts.get(b);
  if(old&&old.source===b.frontages&&old.poly===b.poly)return old;
  const plan=roofPlan(b);
  plan.source=b.frontages;plan.poly=b.poly;
  layouts.set(b,plan);
  return plan;
}

const heights={stairs:4.7,pergola:3.1,patio:3,tiles:3,tanks:2.8,garden:3.3,plant:1.5,ducts:1.8,
  heater:2,solar:1.5,skylight:1.75,formwork:3.5,laundry:2.1,tech:2.95,sai:4.7};
const day=[0x33333e,0x625d5a,0xb29981,0xd9c6a9,0xeee1c4,0x795141,0xb46342,0xe18958,
  0x293846,0x50707d,0x8ca8ab,0x214538,0x5f8248,0xabbb60,0xf5d096,0xb04435];
const dark=[0x141e2b,0x283043,0x394054,0x465062,0x626471,0x372b32,0x583636,0x85473c,
  0x18273b,0x283f51,0x385469,0x152c2e,0x304e44,0x526440,0xffc06b,0xff6a38];
function mix(a,b,t){
  const u=1-t;
  return Math.round((a>>16)*u+(b>>16)*t)<<16|Math.round((a>>8&255)*u+(b>>8&255)*t)<<8|
    Math.round((a&255)*u+(b&255)*t);
}

// Project and shade only when the wall queue changes. The cached closures
// replay integer paths with no projection, texture reads or scene mutation.
function paint(ctx,marks,palette,haze,fog,opacity=1){
  const colours=palette.map(v=>'#'+mix(v,fog,haze).toString(16).padStart(6,'0'));
  return ()=>{
    // Distance haze is already included, as on the adjacent wall columns.
    ctx.globalAlpha=opacity;
    for(const {points,color,width} of marks){
      const p=points[0],shift=width===1?.5:0;
      ctx.beginPath();ctx.moveTo(p[0]+shift,p[1]+shift);
      for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0]+shift,points[i][1]+shift);
      if(width){
        ctx.strokeStyle=colours[color];ctx.lineWidth=width;ctx.stroke();
      }else{
        ctx.closePath();ctx.fillStyle=colours[color];ctx.fill();
      }
    }
  };
}

function fixture(cam,plot,at,night){
  const {w,d,kind,seed}=plot;
  const marks=[];
  const face=(color,...points)=>marks.push({points,color});
  const line=(color,p,q,width=1)=>marks.push({points:[p,q],color,width});
  const near=at(w/2,d/2)[2]<95;
  function box(x,y,a,k,z,h,front,side,trim){
    const base=[at(x,y,z),at(x,y+k,z),at(x+a,y+k,z),at(x+a,y,z)];
    const top=[at(x,y,z+h),at(x,y+k,z+h),at(x+a,y+k,z+h),at(x+a,y,z+h)];
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      if(base[i][0]>=base[j][0])continue;
      face(i%2?front:side,base[i],base[j],top[j],top[i]);
      if(trim!==undefined)line(trim,top[i],top[j]);
    }
    if(top[0][1]>cam.horizon)face(front,...top);
  }
  function mast(x,y,h){
    const top=at(x,y,h);
    line(0,at(x,y),top);
    const [u,v]=at(x,y,h-.7),size=Math.max(2,Math.round(cam.focal*.64/top[2]));
    line(1,[u-size,v],[u+size,v]);
    if(near){
      line(2,at(x+.48,y),at(x,y,h-1.18));
      for(let i=1;i<h-1;i+=.9)line(1,at(x,y,i-.6),at(x+.27,y,i));
    }
    if(night)line(15,top,[top[0],top[1]+2],2);
  }
  function tank(x,y,z){
    const a=at(x,y,z),u=a[0],v=a[1],scale=cam.focal/a[2];
    const r=Math.max(2,Math.round(scale*.73)),t=v-Math.round(scale*1.55);
    const ink=plot.pale?4:seed%5===2?9:0,rib=plot.pale?3:ink===0?1:10;
    face(ink,[u-r,v],[u-r,t+1],[u-r+1,t],[u+r-1,t],[u+r,t+1],[u+r,v]);
    line(rib,[u-r+1,t],[u+r-1,t]);
    if(near){
      for(const q of [.3,.67]){
        const k=Math.round(t+q*(v-t));
        line(rib,[u-r,k],[u+r-1,k]);
      }
      line(rib,[u-r+1,t+1],[u-r+1,v-1]);
    }
    line(ink,[u-1,t-1],[u+1,t-1],2);
  }
  function palm(x,y,h){
    const p=at(x,y,h),[u,v]=p,r=Math.max(2,Math.round(cam.focal*.97/p[2]));
    line(5,at(x,y),p,2);
    for(let i=-2;i<=2;i++){
      const dx=Math.round(i*.52*r),a=v-Math.round((3-Math.abs(i))*r*.21);
      line(i>0?11:12,p,[u+dx,a],2);
      line(i===-1?13:12,[u+dx,a],[u+dx+i,a+Math.ceil(r*.43)],2);
    }
  }
  switch(kind){
    case 'sai':
    case 'tech':
    case 'stairs':{
      const design=kind==='stairs'?(seed>>>3)%4:0,glass=design===1;
      const a=Math.min(4.6+design*.6,w-.65),k=Math.min(glass?5:3.6,d-.6),h=glass?3.2:2.65;
      box(.1,.1,a-.2,k-.2,-.1,h+.1,glass?9:kind==='tech'?8:3,glass?8:2,1);
      if(near){
        const front=at(.1,k-.1)[0]<at(a-.1,k-.1)[0]?k-.1:.1;
        const side=at(a-.1,k-.1)[0]<at(a-.1,.1)[0]?a-.1:.1;
        for(let i=.42;i<a-.35;i+=.83)line(glass?10:2,at(i,front,h-.9),at(i,front,h));
        for(let j=.38;j<k-.3;j+=.79)line(glass?10:1,at(side,j,h-.94),at(side,j,h-.28));
      }
      if(design===2){
        const front=at(0,0,h+.62)[0]<at(a,0,h+.62)[0];
        face(front?6:5,at(0,0,h+.62),at(a,0,h+.62),at(a,k,h),at(0,k,h));
        if(near)for(let i=.2;i<a;i+=.5)line(front?7:6,at(i,0,h+.62),at(i,k,h));
        line(7,at(0,0,h+.62),at(a,0,h+.62),2);
      }else{
        box(0,0,a,k,h,.2,3,2,4);
        if(design===0&&kind!=='tech')tank(a*.55,k*.5,h+.18);
        if(design===3)box(.55,.5,a-1.1,1.25,h+.2,.54,2,1,4);
      }
      // westBlock owns the surveyed lattice masts at Sai and Techlead.
      if(kind==='stairs'&&w>a+1.8&&seed%4)mast(a+.85,1.25,4.6);
      break;
    }
    case 'pergola':{
      const a=Math.min(9,w-.3),k=Math.min(7.5,d-.3),h=2.7;
      for(const x of [.3,a])for(const y of [.3,k])line(0,at(x,y,-.1),at(x,y,h),near?2:1);
      if(seed%3){
        const p=at(a*.5,k*.5,h-.34);
        face(seed%2?10:7,at(.2,.2,h),at(a,.25,h),p,at(.25,k,h));
        face(seed%2?9:6,at(a,.25,h),p,at(.25,k,h),at(a,k,h-.16));
      }else for(let j=.2;j<k;j+=1)line(5,at(.05,j,h),at(a+.25,j,h),2);
      for(const x of [.22,a])line(5,at(x,.1,h),at(x,k+.19,h),2);
      for(const y of [.23,k])line(5,at(.1,y,h),at(a+.19,y,h),2);
      if(near)for(let i=0;i<a;i+=.58){
        const q=at(.25+i,k,h);
        if(i<1.8)line(i<1.1?11:12,q,at(.25+i,k,h-.4-(seed+i)%1),3);
        else if(night)line(14,q,[q[0],q[1]+1],2);
      }
      break;
    }
    case 'tiles':{
      const p=w>=d?at:(x,y,z)=>at(y,x,z);
      const a=Math.max(w,d),k=Math.min(w,d),height=Math.min(3,k*.27);
      const l=p(k*.42,k/2,height),r=p(a-k*.42,k/2,height);
      const corners=[p(0,0,-.1),p(a,0,-.1),p(a,k,-.1),p(0,k,-.1)];
      const peak=[l,r,r,l];
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        if((corners[i][0]-corners[j][0])*(w>=d?1:-1)<=0)continue;
        face(i%2||seed%3===0?5:6,corners[i],corners[j],peak[j],peak[i]);
        line(7,corners[i],peak[i]);line(7,corners[j],peak[j]);
      }
      line(7,l,r,2);break;
    }
    case 'tanks':{
      const count=Math.min(2+seed%3,Math.max(1,Math.floor(w/2.4))),a=Math.min(count*2.45,w-.42);
      const x=(w-a)*.5,k=d*.45,h=seed%4===0&&d>5?.95:.32;
      box(x,k-1,a,2,-.1,h+.1,2,1,3);
      for(let i=0;i<count;i++)tank(x+(i+.5)*a/count,k,h);
      break;
    }
    case 'garden':
      if(seed%3&&Math.min(w,d)>5){
        palm(1.45,1.5,2.1);palm(w-1.5,1.5,2.7);
      }
      if(near)for(let i=1;i<w-.55;i+=1.4)box(i-.35,d-1.2,.7,.7,0,1+(i+seed)%1*.5,12,11,13);
      break;
    case 'patio':{
      const x=w*.5,y=d*.53,peak=at(x,y,2.66);
      line(5,at(x,y),peak);
      const rim=i=>at(x+1.94*Math.cos(i*Math.PI/4),y+1.94*Math.sin(i*Math.PI/4),2.1);
      for(let i=0;i<8;i++)if(rim(i)[0]>rim(i+1)[0])face(i%2?4:6,peak,rim(i),rim(i+1));
      palm(w-1.45,1.45,2.32);
      break;
    }
    case 'plant':
    case 'ducts':{
      const k=kind==='plant'?Math.min(3,Math.floor(w/3)):1;
      for(let i=0;i<k;i++){
        const a=i*w/k+.42,r=(i+1)*w/k-.32;
        box(a,.46,r-a,Math.min(2,d-.8),-.1,1.66,3,2,4);
        if(near){
          const y=at(a,.46)[0]>at(r,.46)[0]?.46:.46+Math.min(2,d-.8);
          for(let z=.55;z<1.32;z+=.33)line(1,at(a+.2,y,z),at(r-.2,y,z));
        }
      }
      break;
    }
    case 'solar':
    case 'heater':
    case 'skylight':{
      const tube=kind==='heater',a=tube?w*.5-1.25:.3,k=tube?d*.32:.3;
      const r=tube?a+2.5:Math.min(w-.3,9);
      const h=kind==='skylight'?1.65:1.4;
      const y=kind==='skylight'?d*.5:k;
      const l=at(a,y,h),u=at(r,y,h);
      line(1,at(a,y),l);line(1,at(r,y),u);
      const edge=tube?y+1.76:Math.min(d-.4,8.7);
      face(8,l,u,at(r,edge,.28),at(a,edge,.28));line(tube?3:10,l,u,tube?3:1);
      if(kind==='skylight')face(9,l,u,at(r,.3,.28),at(a,.3,.28));
      break;
    }
    case 'formwork':
      for(const x of [.65,w-.65])for(const y of [.65,d-.65]){
        const h=(seed%5+3)*.33;
        box(x-.31,y-.31,.62,.62,-.06,h,5,2,1);
        for(const i of [-.2,.2])line(0,at(x+i,y,h-.1),at(x+i,y,h+1.08));
      }
      break;
    case 'laundry':{
      const a=Math.min(w-.8,7),k=d*.36;
      for(const u of [.4,a+.4])line(1,at(u,k),at(u,k,2));
      line(0,at(.4,k,1.85),at(a+.4,k,1.85));
      if(near)for(let i=.55;i<a-.2;i+=.85){
        const n=Math.floor(i*3+seed)%5;
        face([4,15,10,7,3][n],at(i,k,1.8),at(i+.62,k,1.8),at(i+.62,k,.88),at(i,k,.88));
      }
      break;
    }
  }
  return marks;
}

// Clip in camera space before dividing by depth. A footprint may surround
// the camera even though a wing of its roof still meets a visible wall.
function clip(poly,inside){
  const out=[];
  let a=poly.at(-1),u=inside(a);
  for(const b of poly){
    const v=inside(b);
    if((u<0)!==(v<0)){
      const t=u/(u-v);
      out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
    }
    if(v>=0)out.push(b);
    a=b;u=v;
  }
  return out;
}

function aerialSlab(cam,b,z){
  const {eye,focal,horizon,center,distance,w,h,near,far,project}=cam;
  const rise=(eye-z)*focal;
  const from=Math.max(near,rise/(h-horizon)),to=horizon<0?Math.min(far,-rise/horizon):far;
  if(rise<=0||from>=to)return;
  let poly=[],front=Infinity,back=0,left=Infinity,right=-Infinity;
  for(const [x,y] of b.poly){
    const [u,,d]=project(x,y,z),r=(u-center)*Math.max(.1,d);
    front=Math.min(front,d);back=Math.max(back,d);
    left=Math.min(left,r-center*d);right=Math.max(right,r+center*d);
    poly.push([r,d]);
  }
  if(back<=from||front>=to||right<=0||left>=0)return;
  if(front<from)poly=clip(poly,p=>p[1]-from);
  if(back>to)poly=clip(poly,p=>to-p[1]);
  poly=clip(poly,p=>center*p[1]+p[0]);
  if(poly.length<3)return;
  poly=clip(poly,p=>center*p[1]-p[0]);
  if(poly.length<3)return;
  let min=w,max=0,depth=0,bottom=0;
  const points=poly.map(([r,d])=>{
    const u=Math.round(center+r/d),v=Math.round(horizon+rise/d);
    min=Math.min(min,u);max=Math.max(max,u);
    bottom=Math.max(bottom,v);depth=Math.max(depth,d);
    return [u,v];
  });
  if(max-min<1)return;
  // Let the road show through the same foreground cutaway as the wall.
  // Adjacent rooftops outside the driving corridor remain fully opaque.
  const clearance=Math.max(0,min-center,center-max)*distance/focal;
  const cover=clamp((6-clearance)/3,0,1)*clamp((distance-front)/5,0,1)*clamp((bottom/h-.26)*5,0,1);
  const marks=[{points,color:2}];
  for(let i=0;i<points.length;i++){
    const a=points[i],p=points[(i+1)%points.length];
    if(a[0]===p[0]&&(!a[0]||a[0]===w)||a[1]===p[1]&&(!a[1]||a[1]===h))continue;
    marks.push({points:[a,p],color:3,width:1});
  }
  return {marks,depth:Math.min(far-.01,depth+.1),opacity:1-.88*cover};
}

// Called immediately after streetWalls.collect. It emits the visible wall
// strips near-to-far, in column order. A fixture below an opaque skyline
// cannot contribute a pixel; neither can one over a cutaway with no wall.
export function streetRoofs(c,cam,buildings,s,queue){
  const {near,far,w,h,project,focal,horizon,eye,distance,aerial}=cam;
  if(!queue.length&&!aerial)return;
  const start=aerial?null:new Int32Array(w).fill(-1),end=queue.length;
  if(!aerial)for(let i=0;i<end;i++){
    const p=queue[i];
    if(p.image&&start[p.x]===-1)start[p.x]=i;
  }
  const fog=parseInt(horizonColor(s).slice(1),16),night=s.night>.72?1:s.night>.27?.5:0;
  const palette=day.map((v,i)=>mix(v,dark[i],night));
  const safe=aerial?near:Math.max(near+2,distance*.94,8),limit=aerial?far:Math.min(far-6,166);
  function visible(left,right,top,depth){
    if(top>=h)return false;
    if(aerial)return left<w&&right>=0;
    for(let x=Math.max(0,Math.floor(left));x<Math.min(w,right);x++){
      if(start[x]<0)continue;
      let edge=h;
      for(let i=start[x];i<end&&queue[i].x===x&&queue[i].depth<=depth;i++){
        const p=queue[i];
        if(p.opacity>.95)edge=Math.min(edge,p.top);
      }
      if(edge<h&&edge>top+.5)return true;
    }
    return false;
  }
  function push(depth,marks,opacity){
    const haze=Math.min(1,Math.max(0,(depth-23)/(far-23)))*(s.rain?1:.8);
    queue.push({depth,draw:paint(c,marks,palette,haze,fog,opacity)});
  }
  function exposed(marks,depth){
    // Most of a plant room or tank bank can sit below its own roof lip.
    // Cull against the drawn silhouette before retaining the frame callback.
    let l=w,r=0,top=h,bottom=0;
    for(const m of marks)for(const p of m.points){
      l=Math.min(l,p[0]);r=Math.max(r,p[0]);top=Math.min(top,p[1]);bottom=Math.max(bottom,p[1]);
    }
    return bottom>0&&visible(l,r+1,top-1,depth);
  }
  for(const b of buildings){
    const furnished=(b.frontages||b.landmark==='amar')&&b.landmark!=='highstreet';
    if(!aerial&&!furnished)continue;
    const z=aerial&&b.kind==='train_station'?Math.max(b.height,metroHeight+5.5):b.height;
    // Above the eaves (for example, on the metro) the exposed roof must
    // meet the wall. Keep any slab crossing the near plane out of this pass.
    let slab,roofDepth,opacity;
    if(aerial){
      const roof=aerialSlab(cam,b,z);
      if(!roof)continue;
      roofDepth=roof.depth;opacity=roof.opacity;
      push(roofDepth,roof.marks,opacity);
      if(!furnished)continue;
    }else if(eye>z){
      slab=b.poly.map(([x,y])=>project(x,y,z));
      if(slab.some(p=>p[2]<safe||p[2]>limit))continue;
      roofDepth=Math.max(...slab.map(p=>p[2]))+.1;
    }
    const {c:cos,s:sin,plots}=layout(b);
    for(const p of plots){
      const {x,y,w:a,d:k}=p;
      const center=project((x+a*.5)*cos-(y+k*.5)*sin,(x+a*.5)*sin+(y+k*.5)*cos,z);
      const radius=(a+k)*.5;
      if(center[2]+radius<safe||center[2]-radius>limit)continue;
      const pad=radius*focal/Math.max(safe,center[2]-radius);
      if(center[0]<-pad||center[0]>w+pad)continue;
      const at=(i,j,r=0)=>{
        const [u,v,d]=project((x+i)*cos-(y+j)*sin,(x+i)*sin+(y+j)*cos,z+r);
        return [Math.round(u),Math.round(v),d];
      };
      const corners=[at(0,0),at(a,0),at(a,k),at(0,k)];
      const xs=corners.map(q=>q[0]),ds=corners.map(q=>q[2]);
      const front=Math.min(...ds),depth=Math.max(...ds)+.02;
      if(front<safe||depth>limit)continue;
      const left=Math.min(...xs),right=Math.max(...xs);
      if(right<0||left>=w||right-left<4)continue;
      const rise=eye-z-heights[p.kind],top=horizon+rise*focal/(rise<0?front:depth);
      if(horizon+(eye-z)*focal/depth<-.5||!visible(left,right,top,depth))continue;
      if(slab){
        push(roofDepth,[{points:slab,color:2}]);
        slab=null;
      }
      const marks=fixture(cam,p,at,night);
      if(marks.length&&exposed(marks,depth))push(aerial?Math.min(depth,roofDepth-.01):depth,marks,opacity);
    }
  }
}
