// The office approach runs along a sloping road, with two vehicle entries
// and a pedestrian path between them. All anchor points are in map metres.
import {drawGreen} from './baner-green.js';
import {drawVehicle} from './baner-roads.js';
import {paintMeet,meetBay} from './baner-car-meet.js';
import {junction} from './baner-junction.js';
import {westWalls,westGround} from './baner-west.js';
import {eastWalls,eastGround} from './baner-east.js';
import {plazaWalls,plazaGround} from './baner-plaza.js';
import {diningWalls,diningGround} from './baner-dining.js';
import {orchidFixtures,orchidWalls,orchidGround} from './baner-neighbour-orchid.js';
import {worksGround} from './baner-neighbour-works.js';
import {laneFourWalls,laneFourFixtures,laneFourGround} from './baner-neighbour-lane-four.js';
import {emirusWalls,emirusFixtures,emirusGround} from './baner-neighbour-emirus.js';
import {serenadeWalls,serenadeFixtures,serenadeGround} from './baner-neighbour-serenade.js';
import {rajyogWalls,rajyogFixtures,rajyogGround,rajyogPanel} from './baner-neighbour-rajyog.js';
import {westernWalls,westernFixtures,westernGround} from './baner-neighbour-western.js';
import {naiduWalls,naiduFixtures,naiduGround} from './baner-neighbour-naidu.js';
import {vinayakWalls,vinayakFixtures,vinayakGround} from './baner-neighbour-vinayak.js';
import {courtEdges,courtFixtures,sideCourtGround} from './baner-neighbour-courts.js';
import {depotWalls,depotFixtures,depotGround} from './baner-neighbour-depot.js';
import {veerbhadraWalls,veerbhadraFixtures,veerbhadraGround} from './baner-neighbour-veerbhadra.js';
import {laneWalls,laneGround} from './baner-sumati-lane.js';
import {courtWalls,courtGround} from './baner-court.js';
import {blockWalls,blockGround} from './baner-blocks.js';
import {rearWalls,rearFixtures} from './baner-rear.js';
import {counterFixtures,counterGround} from './baner-core-boards.js';

import {amarGround,amarLayout,front,west,westSlope,parkingRows,scooterRows,autoRows} from './baner-amar.js';
export {west};
const onFront=x=>[x,front(x)];
const onWest=y=>[west(y),y];
const walls=[
  [onFront(-31),onFront(-21.2),5,1.97],
  [onFront(-11.6),onFront(-3.5),4,2],
  [onFront(-3.5),onFront(5.5),4,2.96],
  [onFront(5.5),onFront(13.9),4,2],
  [onFront(22),onFront(26),2,2],
  [onFront(26),[31,5],10,2],
  [onWest(12),onWest(0),6,2.04],
  [onWest(0),onWest(-34.3),15,2.04],
  [onWest(-36.6),onWest(-37.2),1,2.04],
  [onWest(-46),onWest(-54),4,2.04],
  [onWest(-54),onWest(-106),24,2.04],
  [[32,69.9],[106,102.76],31,2.22,rajyogPanel]
];
// Share the wall runs with route planning so paths use the actual openings.
function wallHull([[x,y],[u,v],kind]){
  const k=(kind==='mesh'?.30:.38)/Math.hypot(u-x,v-y),a=(v-y)*k,b=(x-u)*k;
  // Overlap joints at bends so a diagonal movement can't slip between panels.
  const dx=kind==='mesh'?-b/6:0,dy=kind==='mesh'?a/6:0;
  return {poly:[[x+a-dx,y+b-dy],[u+a+dx,v+b+dy],[u-a+dx,v-b+dy],[x-a-dx,y-b-dy]]};
}
export const neighbourhoodBarriers=[...orchidWalls,...laneFourWalls,...emirusWalls,...serenadeWalls,
  ...rajyogWalls,...westernWalls,...naiduWalls,...vinayakWalls,...courtEdges,...depotWalls,...veerbhadraWalls]
  .map(wallHull).concat(orchidFixtures,laneFourFixtures,depotFixtures,veerbhadraFixtures,
  emirusFixtures,serenadeFixtures,rajyogFixtures,westernFixtures,naiduFixtures,vinayakFixtures,courtFixtures,counterFixtures);
export const perimeter=[...walls,...westWalls,...eastWalls,...plazaWalls,...diningWalls,...laneWalls,
  ...courtWalls,...blockWalls,...rearWalls].map(wallHull).concat(rearFixtures,neighbourhoodBarriers);
const frac=i=>{const v=Math.sin(i*124.71)*8917;return v-Math.floor(v);};
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
function face(c,points,ink){
  c.fillStyle=ink;c.beginPath();
  for(const [u,v] of points)c.lineTo(Math.round(u),Math.round(v));
  c.closePath();c.fill();
}
function stroke(c,a,b,ink,w=1){
  c.strokeStyle=ink;c.lineWidth=w;
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
}

// Street tiles and the Crosswinds window share the same paving and joints.
export function pavingBrush(c,p){
  const slab=(a,b,d,e,ink)=>face(c,[a,b,d,e].map(([x,y])=>p(x,y)),ink);
  // Both ground cameras project onto flat tiles. All pavers lie inside
  // their parent corners. Leave two pixels for rounding and thin seams.
  const right=c.canvas.width+2,bottom=c.canvas.height+2;
  function outside([x1,y1],[x2,y2],[x3,y3],[x4,y4]){
    return Math.max(x1,x2,x3,x4)<-2||Math.min(x1,x2,x3,x4)>right||
      Math.max(y1,y2,y3,y4)<-2||Math.min(y1,y2,y3,y4)>bottom;
  }
  const path=(a,b,d,e,n,m,color)=>{
    const corners=[p(...a),p(...b),p(...d),p(...e)];
    if(Number.isInteger(n)&&Number.isInteger(m)&&outside(...corners))return;
    face(c,corners,color);
    for(let i=0;i<n;i++){
      const l=mix(a,e,i/n),r=mix(b,d,i/n),u=mix(a,e,(i+1)/n),v=mix(b,d,(i+1)/n);
      const start=p(...l);
      let top=start,base=p(...u);
      for(let j=0;j<m;j++){
        const t=(j+1)/m,nextTop=p(...mix(l,r,t)),nextBase=p(...mix(u,v,t));
        face(c,[top,nextTop,nextBase,base],frac(i*97+j)>.48?'#faf0cf1a':'#58423713');
        stroke(c,top,base,'#45383a40',.6);
        top=nextTop;
        base=nextBase;
      }
      stroke(c,start,p(...r),'#53443a59',.7);
    }
  };
  return {path,slab,line:(a,b,ink,w=.86)=>stroke(c,p(...a),p(...b),ink,w)};
}

export function forecourtGround(c,p,view,roads){
  const ground=pavingBrush(c,p),trim=amarLayout(roads)?.trimApron;
  const fit=paint=>(a,b,d,e,...style)=>paint(trim(a),trim(b),trim(d),trim(e),...style);
  const brush=trim?{...ground,path:fit(ground.path),slab:fit(ground.slab)}:ground;
  const {path,slab}=brush;
  blockGround(view,path,slab);
  orchidGround(c,p,view);
  worksGround(c,p,view);
  laneFourGround(view,brush);
  naiduGround(view,brush);
  vinayakGround(view,brush);
  sideCourtGround(view,brush);
  depotGround(view,brush);
  veerbhadraGround(view,brush);
  emirusGround(view,brush);
  counterGround(view,brush);
  if(view.left>680||view.right< -325||view.top>255||view.bottom< -301)return;
  westGround(view,path,slab);
  eastGround(view,path,slab);
  plazaGround(view,path,slab);
  diningGround(view,brush,roads);
  laneGround(view,path,slab);
  courtGround(view,path,slab);
  serenadeGround(view,brush);
  rajyogGround(view,brush);
  westernGround(view,brush);
  if(view.right< -92||view.left>133||view.top>116)return;
  path([-63,28],[-34,40],[-37,49],[-66,39],8,24,'#aba193');
  amarGround(view,roads,ground);
  // The shopfronts have a dusty shoulder and a red paved parking apron.
  path([52,42],[85,58],[84,70],[50,55],8,34,'#ad987d');
  path([95,63],[128,72],[127,88],[92,74],11,28,'#ac957e');
  path([-75,21],[-52,31],[-55,47],[-76,40],11,26,'#a79083');
  for(let i=0;i<=6;i++){
    const x=-71+i*3.1,y=36+i*1.16;
    stroke(c,p(x,y),p(x+2,y-5.3),'#e6d9bd90',.74);
  }
  for(let i=0;i<=6;i++){
    const x=28-.55*i,y=6+3.5*i;
    stroke(c,p(x-3,y-.6),p(x+3,y+.6),'#fff0cb97',1.1);
  }
}

function sign(c,x,y,n){
  c.translate(x,y);
  c.fillStyle='#554132';c.fillRect(-1,-30,2,30);
  c.beginPath();c.arc(0,-29,5.5,0,7);c.fillStyle='#b52c22';c.fill();
  c.fillStyle=n?'#bfc4c5':'#fff0dc';c.fillRect(-5,-31,10,4);
  c.fillStyle='#20282d';c.textAlign='center';c.font='bold 3px sans-serif';c.fillText('NO PARKING',0,-28,9);
}

function booth(c,p,n,x,y,side){
  const at=(u,v,z)=>side?p(x+v,y+u,z):p(x+u,y+.39*u-v,z);
  const walls=[[0,0],[2.9,0],[2.9,2.4],[0,2.4]];
  const lid=[[-.28,-.25],[3.15,-.25],[3.15,2.7],[-.28,2.7]];
  const frame=n?'#272936':'#354555',light=n?'#fff4b8':'#e8dab9';
  for(let i=0;i<4;i++){
    const [x1,y1]=walls[i],[x2,y2]=walls[(i+1)%4];
    const pt=(t,z)=>at(x1+t*(x2-x1),y1+t*(y2-y1),z);
    const w=pt(1,0)[0]-pt(0,0)[0];
    // The local axes run clockwise in both projections. Only paint the
    // two faces looking at the camera, including the back on the way out.
    if(w<.5)continue;
    const box=(a,b,z,h,ink)=>face(c,[pt(a,z),pt(b,z),pt(b,h),pt(a,h)],ink);
    box(0,1,0,2.55,frame);
    box(.03,.97,.15,.92,n?'#69646b':i%2?'#a19688':'#d8cbb7');
    box(.04,.96,1.08,2.4,n?'#b47b51':'#31414b');
    box(.04,.96,1.8,2.36,n?'#f7cb86':'#547381');
    if(w<5)continue;
    box(.13,.79,2.17,2.23,light);
    box(.08,.31,1.1,2.39,'#c0d9e52b');
    if(i%2){
      // Side door, kick plate and a narrow silver pull.
      box(.49,.96,.04,1.04,frame);
      box(.54,.92,.12,1.06,n?'#86614d':'#31414b');
      box(.58,.61,.84,1.27,light);
    }else{
      // Visitor ledger, monitor and a paper notice under the sliding pane.
      box(.12,.36,1.13,1.53,'#202832');
      box(.14,.34,1.18,1.47,n?'#83bdcb':'#416871');
      box(.56,.9,1.08,1.16,'#b57544');
      box(.6,.79,1.16,1.24,light);
      box(.1,.32,.28,.78,light);
      for(const z of [.39,.51,.64])box(.14,.29,z,z+.05,'#884f3b');
    }
    box(.47,.51,1.02,2.42,frame);
    stroke(c,pt(0,1),pt(1,1),n?'#c5966c':'#908673');
    stroke(c,pt(0,0),pt(0,2.48),frame);
  }
  // A narrow overhang leaves the numbers legible from the pavement.
  face(c,lid.map(q=>at(...q,3.12)),n?'#756d67':'#ddd6c7');
  for(let i=0;i<4;i++){
    const a=lid[i],b=lid[(i+1)%4],left=at(...a,3.12),right=at(...b,3.12);
    const w=right[0]-left[0];
    if(w<.5)continue;
    face(c,[left,right,at(...b,2.46),at(...a,2.46)],i%2?frame:'#183945');
    stroke(c,left,right,light);
    stroke(c,at(...a,2.49),at(...b,2.49),n?'#ffcd71':'#d09b49');
    if(i%2||w<18)continue;
    const middle=mix(a,b,.5),[u,v]=at(...middle,2.59),k=v-at(...middle,3.59)[1];
    if(k<6)continue;
    c.textAlign='center';c.font='bold '+Math.round(.48*k)+'px sans-serif';
    c.fillStyle='#ffe6ac';c.fillText(side?'GATE · 3':'GATE · 2',u,v,w*.75);
  }
}

// Draw real depth on the projecting canopy. Splitting the lip into six
// sections keeps it occluded by the near pier when viewed down Baner Road.
function canopy(c,p,prop,n){
  const at=(t,d,h)=>[-3.38+t*19.36-d*.162,1.61+t*3.18+d*.987,h];
  const pt=(t,d,h)=>p(...at(t,d*1.28,h));
  for(let i=0;i<6;i++){
    const a=i/6,b=(i+1)/6;
    const [x,y]=at((a+b)/2,2.11,0);
    prop(x,y,()=>{
      face(c,[pt(a,0,8),pt(b,0,8),pt(b,3.2,8),pt(a,3.2,8)],n?'#585460':'#897f70');
      for(let k=0;k<3;k++)stroke(c,pt(a,k,8),pt(b,k,8),'#302b2959',.7);
      stroke(c,pt(a,0,8),pt(a,3.2,8),'#473b365f',1);
      for(const d of [1,2.5])stroke(c,pt(a+.06,d,8),pt(a+.08,d,8),n?'#fff4bd':'#c9bfa3',1.3);
      face(c,[pt(a,3.2,8),pt(b,3.2,8),pt(b,3.2,8.78),pt(a,3.2,8.78)],n?'#99948b':'#d7cbb4');
      stroke(c,pt(a,3.2,8.78),pt(b,3.2,8.78),n?'#edc989':'#f5ebd1');
      const apex=pt((a+b)/2,.04,11.07);
      for(const t of [a+.01,b-.01]){
        stroke(c,apex,pt(t,3,8.77),'#5f6a70',1.1);
        stroke(c,apex,pt(t,2.95,8.8),'#c9c3aa',.5);
      }
      if(!i||i===5){
        const t=i?1:0;
        face(c,[pt(t,0,8),pt(t,3.2,8),pt(t,3.2,8.78),pt(t,0,8.78)],n?'#695c54':'#a7a08e');
      }
    },32,96,true);
  }
}

export function forecourt(c,p,s,add,visible,person){
  if(!visible(0,21,585))return;
  const n=s.night>.45,[px,py]=s.screen;
  const players=s.playerScreens||[s.screen];
  junction(c,p,s,add);
  for(const x of [-1,5,11])add.light?.(x,6+x*.16,5.5,'#ffe2a7',.62);
  add.light?.(-19,17,3.7,'#ffbf6e',.5);
  add.light?.(-18,-41,5,'#bcdfff',.35);
  for(const x of [-67,-59,-52])add.light?.(x,60+x*.39,5,'#99e0e9',.4);
  function prop(x,y,render,width=16,height=28,world=false){
    if(!add.vehicle&&!visible(x,y,Math.max(width,height)+12))return;
    const [u,v]=p(x,y);
    add(x,y,()=>{
      if(!add.vehicle&&players.some(([x,y])=>Math.abs(x-u)<width+6&&v>y-10&&v<y+height))c.globalAlpha=.25;
      render(Math.round(u),Math.round(v));
    },world);
  }
  function shade(x,y,w,h,offset){
    if(add.vehicle)return;
    const [u,v]=p(x,y);
    c.fillStyle='#20252342';c.beginPath();c.ellipse(u+offset,v-offset*.25,w,h,-.25,0,7);c.fill();
  }
  function plant(x,y,seed,kind,k=1){
    const small=kind==='bush'||kind==='pot';
    const palm=kind==='palm'||kind==='date'||kind==='royal';
    const spread=palm?.85:kind==='ashoka'?.56:kind==='cycad'?.48:1.25;
    if(!small)add.treeShade?.(x,y,k*spread);
    // The chase camera can back into trees across the lane. Cull their
    // crowns when they are between the lens and the character.
    if(add.vehicle&&!small&&p(x,y)[2]<p(s.player.x,s.player.y)[2]-2)return;
    k*=small?.89:.85;
    const radius=small?11:20*spread*k;
    shade(x,y,radius,radius*.36,small?3:radius*.53);
    const sparse=kind==='sparse'||kind==='blossom';
    prop(x,y,(u,v)=>{
      c.translate(u,v);c.scale(sparse?k*.76:k,sparse?k*1.16:k);
      if(!s.reduced&&palm)c.transform(1,0,.017*Math.sin(s.t*.9+x+y*.21),1,0,0);
      drawGreen(c,seed,kind,s.night);
    },(small?12:35*spread)*k,(small?14:kind==='cycad'?38:92)*k);
  }
  function wall(a,b,count,h=2.35,finish){
    const screen=h>2.5&&add.vehicle?[p(...a),p(...b)]:null;
    for(let i=0;i<count;i++){
      const [x,y]=mix(a,b,i/count),[l,r]=mix(a,b,(i+1)/count);
      const A=p(x,y),B=p(l,r),C=p(l,r,h),D=p(x,y,h);
      const side=A[1]>B[1];
      if(!add.vehicle)face(c,[A,B,[B[0]+8,B[1]-2],[A[0]+8,A[1]-2]],'#24252e55');
      prop((x+l)/2,(y+r)/2,()=>{
        if(finish)return finish(c,p,x,y,l,r,i,h,n);
        const unit=(A[1]-D[1])/h;
        if(add.vehicle&&A[1]>py&&D[1]<py+unit*.5){
          // Reveal the walking surface behind the near wall only.
          const [left,right]=screen||[A,B];
          const gap=Math.max(0,Math.abs(px-(left[0]+right[0])*.5)-Math.abs(left[0]-right[0])*.5);
          c.globalAlpha*=Math.min(1,.35+.29*gap/unit);
        }
        const stone=n?'#565864':side?'#99948d':i%2?'#c6baaa':'#bcb3a7';
        const trim=n?'#262d3a':'#524f4a',lip=n?'#a0967d':'#e5dcc9';
        face(c,[A,B,C,D],stone);
        stroke(c,A,D,'#615b50ab');
        stroke(c,A,B,trim,2);
        stroke(c,D,C,lip,1.3);
        if(unit<3)return;
        const pt=(t,z)=>p(x+(l-x)*t,y+(r-y)*t,z);
        const band=(u,v,z,t,color)=>face(c,[pt(u,z),pt(v,z),pt(v,t),pt(u,t)],color);
        for(const z of [.5,h-.33])stroke(c,pt(0,z),pt(1,z),'#61575170',.7);
        band(0,1,.08,.28,'#312e3849');
        band(0,1,h-.22,h-.16,trim);
        if(h>2.5){
          band(0,1,.76,h-.36,trim);
          for(let t=.06;t<1;t+=.135)band(t,t+.075,.76,h-.36,n?'#786355':'#a58a6c');
        }else if(i%3===0){
          band(.1,.25,h-.83,h-.44,trim);
          band(.12,.23,h-.78,h-.57,n?'#ffda8e':'#efdcaf');
        }
      },Math.abs(B[0]-A[0])/2,18,true);
    }
  }
  // Leave openings where the mapped driveways actually reach the street.
  const board=(x,y,z,w,h,text,bg,fg)=>{
    prop(x,y,(u,v)=>{
      c.translate(u,v);c.fillStyle=bg;c.fillRect(-w/2,-z-h,w,h);
      c.textAlign='center';c.fillStyle=fg;c.font='bold '+Math.floor(h*.68)+'px sans-serif';
      c.fillText(text,0,-z-h*.26,w-1);
    },w/2,z+h);
  };
  if(add.vehicle)canopy(c,p,prop,n);
  for(const run of walls)wall(...run);
  // Like the tree crowns, omit a foreground roof when it crosses the
  // player’s feet and makes the character appear to stand on the roof.
  for(const [x,y,side] of [[-21.1,front(-21.1),false],[west(-46),-46,true]]){
    if(add.vehicle){
      const cx=x+(side?1.2:1.45),cy=y+(side?1.45:-.63);
      const [u,v,d]=p(cx,cy,3.12),unit=p(cx,cy,1)[1]-p(cx,cy,2)[1];
      if(d<p(s.player.x,s.player.y)[2]&&Math.abs(u-px)<unit*2.25&&v<py+unit*.55)continue;
    }
    prop(x,y,()=>booth(c,p,n,x,y,side),side?22:26,side?32:34,true);
  }
  // The drive is open. Keep the raised boom clear of the taxi approach.
  prop(-12.2,18.1,()=>{
    const at=t=>p(-12.2-2.56*t,18.1-t,1.05+5.64*t);
    stroke(c,p(-12.2,18.1),at(0),'#a74633',3.2);
    for(let i=0;i<13;i++)stroke(c,at(i/13),at((i+1)/13),i%2?'#c34534':'#fffcf0',2.1);
  },22,52,true);
  prop(-10,18.5,()=>{
    const top=p(-10,18.5,3.23);
    stroke(c,top,p(-10,18.5),'#867c65',1.6);
    const rim=i=>p(-10+2.18*Math.cos(i*Math.PI/4),18.5+2.18*Math.sin(i*Math.PI/4),2.59);
    for(let i=0;i<8;i++)face(c,[top,rim(i),rim(i+1)],n?'#a59a8f':i%2?'#e0dccb':'#fff9e6');
  },23,36,true);
  board(-10.75,20.06,6,7,9,'P','#ab4131','#fdf2cf');
  for(const [a,b] of [[-46,-44.55],[-38.25,-37.2]]){
    const at=(t,z)=>p(...onWest(a+(b-a)*t),z);
    prop(...onWest((a+b)/2),()=>{
      for(let i=0;i<=5;i++)stroke(c,at(i/5,0),at(i/5,1.58),n?'#6e6557':'#c4b8a0',1.1);
      for(const z of [.15,1.42])stroke(c,at(0,z),at(1,z),'#766c5e');
    },10,19,true);
  }
  for(const [x,y] of [[-19,-42],[-13,-40.2],[-17,-36.8],[west(-34.25)-1.75,-34.25],[west(-58.95)-1.43,-58.95]]){
    prop(x,y,(u,v)=>{
      face(c,[[u-2,v],[u,v-7],[u+2,v]],'#c44723');
      stroke(c,[u-1,v-3],[u+1,v-3],'#ffddac');stroke(c,[u-3,v],[u+3,v],'#81342b',1.5);
    },4,8);
  }
  prop(12.8,34.2,(u,v)=>sign(c,u,v,n),8,36);
  for(const [x,y,dx,dy,count] of [[-21.5,16.9,-.32,1.15,5],[-11.5,20,-.27,1.13,6],[13.4,30.7,-.25,1.2,5],[22.5,34.1,-.28,1.12,5]]){
    for(let i=0;i<count;i++)prop(x+i*dx,y+i*dy,(u,v)=>{
      c.fillStyle='#343838';c.fillRect(u-1,v-8,2,8);
      c.fillStyle='#87837a';c.fillRect(u-1,v-8,1,7);
      c.fillStyle='#ded6bb';c.fillRect(u-1,v-6,2,1);
    },2,9);
  }
  for(let i=0;i<13;i++){
    const x=-11+i*1.9,y=front(x);
    if(i>0&&i<12)plant(x,y+1.2,5+i,'bush',.84);
    if(i%3===1)plant(x,y+2.05,i,'cycad',.55);
    if(i%2===1)plant(x,y-1.6,i+2,'bush',1.2);
  }
  plant(-9.8,22.5,1,'cycad',1.08);
  // A formal palm row at the office, with shorter date palms by the gate.
  for(const [i,[x,y,k]] of [[12,17,1.24],[9,21,1.13],[12,25,1.36],[23,24,1.64],[26,27,1.79],[30,31,1.61],[34,38,1.37]].entries())
    plant(x,y,i,i<2?'date':'royal',k);
  for(const [x,y,id,k] of [[-74,32,4,2.1],[-54,39,9,2.4],[-50,46,14,1.65]])plant(x,y,id,'sparse',k);
  for(const [x,y,seed,k,kind] of [[1,61,32,1.6,'banyan'],[12,65,14,1.68,'neem'],[37,74,15,1.75,'rain'],
    [53,46,35,1.46,'mango'],[41,47,16,1.21,'almond'],[28.4,34.8,6,1.38,'gulmohar']])plant(x,y,seed,kind,k);
  for(const [y,kind,k] of [[-56,'blossom',1.52],[-51,'blossom',1.32],[-31,'sparse',1.6],
    [-20,'sparse',1.46],[-10,'gulmohar',1.39],[1,'ashoka',1.42],[7,'neem',1.34]])
    plant(west(y)+2.45,y,Math.abs(y),kind,k);
  for(let i=0;i<6;i++)plant(west(-60-i*8)+2,-60-i*8,12+i,'tree',1.6+i%2*.6);
  for(const [x,id,k] of [[-28,0,.61],[-25.5,1,.54],[-23,2,.57]])plant(x,front(x)-1.45,id,'ashoka',k);
  for(const [x,y] of [[-4,5],[-1,5.5],[11,7],[14,7.5],[-5,-42],[-5,-36]])plant(x,y,6,'pot',1.44);
  function vehicle(x,y,dx,dy,kind,id){
    if(add.vehicle)add.vehicle(x,y,dx,dy,kind,id);
    else if(visible(x,y,55))prop(x,y,()=>drawVehicle(c,p,x,y,dx,dy,kind,id,0),19,21);
  }
  for(const [start,end] of parkingRows){
    for(let y=start+2;y<end;y+=4){
      if(y===-77||y===-57)continue;
      vehicle(west(y)+6,y,1,westSlope(y),'car',Math.abs(y)%6);
    }
  }
  for(const [start,end] of scooterRows){
    for(let i=0,y=start;y<end;i++,y+=1.12){
      vehicle(west(y)-1.71,y,1,westSlope(y)+(frac(i)-.5)*.08,'parked',i);
    }
  }
  for(const [start,end,count] of autoRows){
    const step=(end-start)/count;
    for(let y=start+step/2;y<end;y+=step)vehicle(west(y)-1.43,y,-westSlope(y),1,'auto',Math.abs(y)|0);
  }
  if(!paintMeet(c,p,s,add,visible)){
    for(let i=0;i<6;i++)vehicle(...meetBay(i),-.39,1,'car',[1,6,0,5,12,3][i]);
  }
  for(const [x,y,dx,dy,id] of [[west(-31.35)-1.62,-31.35,-.17,1,4],[9,35.31,.92,.408,0],[25,42.44,.92,.406,5],[5,58,1,.42,2]]){
    vehicle(x,y,dx,dy,'car',id);
  }
  for(const [x,y,kind,variant] of [[-17.7,17.5,'post',1],[-26,16,'reader',0],[-22.2,-39,'post',1],[-18,-41,'walker',3],[19,31,'walker',2]]){
    prop(x,y,(u,v)=>person(c,u,v,{kind,variant,fx:variant%2?1:-1,fy:.2,umbrella:s.rain,t:s.t,reduced:s.reduced}),7,24);
  }
}
