import {sceneryOpacity} from './occlusion.js';
import {frontageLayer} from './frontages.js';
import {detailArtReady,paintStreetDetail} from './street-details.js';
import {expansion} from './districts.js';
import {metroSolids} from './metro.js';
import {lotSolids} from './terraces.js';
import {powerOut} from './nightlife.js';
import {drawStreetMarkings,drains} from './street-surfaces.js';
import {seasonalSprite,seasonalGround} from './seasons.js';
// Original pixel artwork. Scene coordinates are ground tiles; elevation is in source pixels.
const WIDTH = 24, HEIGHT = 18;
const courtDrains=[[2.1,8.75],[11.1,8.74],[21.12,12.1]];
const buildings = [
  {id:'home', name:'Home', x:0.85, y:1.65, w:5.8, d:4.5, h:42, pitch:20, door:2.30,
   wall:'#e9bc80', side:'#bd8e61', trim:'#f8dca1', dark:'#705543', frame:'#57756c',
   roof:['#a45343','#b65b44','#c56a4a','#d77c54','#a85a46'], ridge:'#e29865'},
  {id:'workshop', name:'Repair workshop', x:8.0, y:1.1, w:6.55, d:4.55, h:41, pitch:12, door:2.05,
   wall:'#abb58d', side:'#81977c', trim:'#e3dab3', dark:'#536b61', frame:'#426a60',
   roof:['#596f72','#657e7c','#728a82','#82948a','#687b79'], ridge:'#a6aa94'},
  {id:'reading', name:'Reading room', x:16.15, y:1.0, w:6.75, d:4.95, h:64, pitch:17, door:1.95,
   wall:'#d19772', side:'#ab7963', trim:'#efcd97', dark:'#795c4c', frame:'#466961',
   roof:['#984e43','#af5847','#bc674d','#c97756','#a85e4a'], ridge:'#df9570'}
];
const furnishings = [
  {kind:'tree',x:0.9,y:7.5,v:0}, {kind:'postbox',x:6.8,y:6.94},
  {kind:'crate',x:14.80,y:4.52}, {kind:'crate',x:14.85,y:5.4,v:1},
  {kind:'board',x:15.35,y:6.57}, {kind:'streetlamp',x:7.53,y:7.39},
  {kind:'flowers',x:21.65,y:6.65}, {kind:'streetlamp',x:23.10,y:7.47},
  {kind:'tree',x:2.45,y:15.62,v:1}, {kind:'flowers',x:4.65,y:15.29},
  {kind:'bench',x:5.35,y:15.75}, {kind:'tree',x:9.0,y:16.7,v:2},
  {kind:'bin',x:8.10,y:15.61}, {kind:'streetlamp',x:9.65,y:14.33},
  {kind:'rack',x:12.85,y:14.10}, {kind:'tree',x:15.6,y:16.37,v:3},
  {kind:'bench',x:17.15,y:16.3}, {kind:'flowers',x:19.75,y:16.26},
  {kind:'tree',x:22.65,y:15.78,v:4}, {kind:'van',x:17.65,y:11.08},
  {kind:'hydrant',x:1.10,y:13.48}, {kind:'flowers',x:0.87,y:14.70},
  {kind:'crate',x:7.03,y:3.16,v:1}, {kind:'bin',x:15.68,y:2.38},
  {kind:'tree',x:7.45,y:0.85,v:3}, {kind:'tree',x:15.5,y:0.69,v:0},
  {kind:'chess',x:12.0,y:16.4}, {kind:'news',x:20.0,y:6.30},
  {kind:'barrow',x:6.65,y:14.18}, {kind:'guidepost',x:10.65,y:7.81},
  {kind:'tools',x:12.83,y:6.12}, {kind:'bookcart',x:20.95,y:6.51}
];
const footprints={
  tree:[-.32,-.31,.32,.31], bench:[-.08,-.07,1.55,.51], flowers:[-.39,-.25,.83,.33],
  crate:[-.04,-.04,.60,.61],streetlamp:[-.14,-.14,.14,.14],postbox:[-.19,-.19,.24,.21],
  rack:[-.20,-.19,1.33,.24],board:[-.22,-.20,.26,.24],bin:[-.20,-.21,.25,.23],
  hydrant:[-.16,-.15,.19,.16],van:[-.17,-.02,3.19,1.47],
  chess:[-.37,-.34,.67,.66],news:[-.25,-.14,.24,.31],
  barrow:[-.7,-.24,.65,.42],guidepost:[-.12,-.12,.14,.14],
  tools:[-.33,-.19,.53,.25],bookcart:[-.35,-.20,.43,.26]
};
export const street = {
  drains:[...drains,...courtDrains.map(([x,y])=>({x:x+.31,y:y+.14}))],
  props:[...furnishings,...expansion.props],
  id:'court', name:'Bramble Court', bounds:expansion.bounds, spawn:[63.35,10.72],
  buildings:[...buildings,...expansion.buildings],districts:expansion.districts,
  lights:[...furnishings.filter(o=>o.kind==='streetlamp').map(o=>({x:o.x,y:o.y,height:38,radius:23})),...expansion.lights],
  solids:[
    ...buildings.map(b=>[b.x,b.y,b.x+b.w,b.y+b.d]),
    ...furnishings.map(o=>footprints[o.kind].map((n,i)=>n+(i%2?o.y:o.x))),
    ...expansion.solids,...lotSolids,...metroSolids
  ],
  features:[
    ...buildings.map(b=>({id:b.id+'-door',x:b.x+b.door,y:b.y+b.d+.60,
      label:'Enter '+b.name.toLowerCase(),action:'enter',target:b.id})),
    {id:'workshop-board',x:15.35,y:7.17,label:'Read the chalkboard',action:'inspect',
      text:'Repairs: kettles, clocks, little things worth keeping. A fresh chalk line reserves tomorrow for the radio.'},
    {id:'letterbox',x:6.79,y:7.53,label:'Inspect the postbox',action:'inspect',
      text:'The brass flap is polished where hands lift it. The next collection is this afternoon.'},
    {id:'park-bench',x:6.04,y:16.55,seat:[6.03,16.02,5],seatDepth:22.14,label:'Sit on the bench',action:'sit',text:'The maple shades this seat. Across the lane, the shop windows catch the light.'},
    {id:'garden-bench',x:17.9,y:17.12,seat:[17.83,16.57,5],seatDepth:34.51,label:'Sit by the flowers',action:'sit',text:'The scent of lavender drifts through the court.'},
    {id:'fruit-barrow',x:6.72,y:14.98,label:'Inspect the fruit barrow',action:'inspect',noteTitle:'The morning delivery',text:'Plums fill the shallow wicker trays. A paper bag under the scales is marked for the café.'},
    {id:'borough-map',x:10.62,y:8.49,label:'Read the street map',action:'map'},
    {id:'book-box',x:20.65,y:7.30,label:'Browse the book trolley',action:'inspect',noteTitle:'Books for the journey',text:'An atlas and a thin book of tides share a shelf. The price cards say to leave a book in their place.'},
    ...expansion.features
  ],
  rideZones:[[0,8.62,24,12.47],[10.8,12.15,14.75,13.64],...expansion.rideZones]
};

const projectLocal=(x,y,z=0)=>[(x-y)*16,(x+y)*8-z];
function random(seed) {
  let a=seed>>>0;
  return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296;};
}
function pixels(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));
}
function line(c,a,b,color) {
  let x=Math.round(a[0]),y=Math.round(a[1]),x2=Math.round(b[0]),y2=Math.round(b[1]);
  const dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1;
  let error=dx+dy; c.fillStyle=color;
  for(;;) {
    c.fillRect(x,y,1,1);
    if(x===x2&&y===y2)break;
    const e=error*2;
    if(e>=dy){error+=dy;x+=sx;}
    if(e<=dx){error+=dx;y+=sy;}
  }
}
function poly(c,pts,color) {
  c.fillStyle=color;
  const low=Math.floor(Math.min(...pts.map(p=>p[1]))),high=Math.ceil(Math.max(...pts.map(p=>p[1])));
  for(let y=low;y<high;y++){
    const scan=y+.5,cuts=[];
    for(let i=0;i<pts.length;i++){
      const a=pts[i],b=pts[(i+1)%pts.length];
      if((a[1]<=scan&&b[1]>scan)||(b[1]<=scan&&a[1]>scan))
        cuts.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i+1<cuts.length;i+=2){
      const x0=Math.ceil(cuts[i]-.5),x1=Math.ceil(cuts[i+1]-.5);
      if(x1>x0)c.fillRect(x0,y,x1-x0,1);
    }
  }
}
const wp=(c,ps,col)=>poly(c,ps.map(p=>projectLocal(...p)),col);
const wl=(c,a,b,col)=>line(c,projectLocal(...a),projectLocal(...b),col);
function rect(c,x,y,w,d,z,col){wp(c,[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],col);}
function box(c,x,y,w,d,z,h,top,front,side){
  wp(c,[[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],front);
  wp(c,[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],side);
  rect(c,x,y,w,d,z+h,top);
}
function dot(c,x,y,z,color,w=1,h=1){
  const [px,py]=projectLocal(x,y,z);pixels(c,px,py,w,h,color);
}
function blob(c,cx,cy,rx,ry,color){
  c.fillStyle=color;
  for(let y=-Math.ceil(ry);y<=Math.floor(ry);y++){
    const dx=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry))));
    c.fillRect(Math.round(cx)-dx,Math.round(cy+y),2*dx+1,1);
  }
}
function front(c,x,y,width,bottom,h,color){
  wp(c,[[x,y,bottom],[x+width,y,bottom],[x+width,y,bottom+h],[x,y,bottom+h]],color);
}
function side(c,x,y,width,bottom,h,color){
  wp(c,[[x,y,bottom],[x,y+width,bottom],[x,y+width,bottom+h],[x,y,bottom+h]],color);
}
const imageCache=new Map();
function sprite(key,width,height,ox,oy,paint) {
  if(!imageCache.has(key)){
    const img=document.createElement('canvas');img.width=width;img.height=height;
    const ctx=img.getContext('2d');ctx.translate(ox,oy);paint(ctx);
    imageCache.set(key,{img,ox,oy});
  }
  return imageCache.get(key);
}
function stamp(ctx,project,x,y,art,head){
  const pt=project(x,y), left=Math.round(pt[0]-art.ox),top=Math.round(pt[1]-art.oy);
  if(head)ctx.globalAlpha*=sceneryOpacity(art.img,head[0]-left,head[1]-top);
  ctx.drawImage(art.img,left,top);
}
function shadow(c,x,y,w,d) {
  wp(c,[[x+.1,y+.1],[x+w,y+.1],[x+w+.62,y+d+.28],[x+.56,y+d+.49],[x,y+d]],'rgba(72,72,61,.26)');
}

function pavement(c,rng) {
  const stone='#a59f85';
  rect(c,0,0,WIDTH,HEIGHT,0,'#d8c7a7');
  for(let y=0;y<HEIGHT;y++){
    for(let x=0;x<WIDTH;x++){
      const pal=['#d9c8a9','#dbcbad','#d6c4a6','#d8c7a7','#deceb0','#d4c4a6'];
      rect(c,x,y,1,1,0,pal[Math.floor(rng()*pal.length)]);
      if(y<8||y>12){
        wl(c,[x,y,0],[x+1,y,0],'#c1b495');
        wl(c,[x,y,0],[x,y+1,0],'#c7b99b');
        for(let z=0;z<3;z++)dot(c,x+rng(),y+rng(),0,rng()>.65?'#e8d6b4':'#c5b89a',rng()>.65?2:1);
      }
    }
  }
  // The shared street has stone curbs, painted crossings, a drain and repaired patches.
  rect(c,0,8.45,WIDTH,4.30,0,'#88918b');
  rect(c,0,8.5,WIDTH,.18,0,'#737b73');
  rect(c,0,12.49,WIDTH,.21,0,'#7c837b');
  for(let n=0;n<1110;n++) {
    const x=rng()*WIDTH,y=8.65+rng()*3.88;
    dot(c,x,y,0,['#969c92','#7e8983','#a1a598','#859188'][n%4],n%5===1?2:1);
  }
  for(const [x,y,w,d] of [[1.2,11.55,2.3,.37],[6.85,9.43,2.4,.48],[14.1,11.8,1.65,.4],[20.7,8.99,2.3,.73]]){
    rect(c,x,y,w,d,0,'#828c85');wl(c,[x,y],[x+w,y],'#7c867f');
  }
  for(let x=0;x<WIDTH;x+=.88){
    for(const y of [8.24,12.71]){
      rect(c,x,y,Math.min(.85,WIDTH-x),.22,0,'#e4d2af');
      wl(c,[x,y+.22],[Math.min(WIDTH,x+.85),y+.22],'#aaa48d');
    }
  }
  for(let x=.2;x<WIDTH;x+=2.3){
    if((x>2.9&&x<6.3)||(x>15.2&&x<18.5)) continue;
    rect(c,x,10.51,Math.min(1.0,WIDTH-x),.094,0,'#e6dcb4');
  }
  for(const x of [4.01,16.20]){
    for(let y=8.82;y<12.4;y+=.52)rect(c,x,y,1.60,.26,0,'#ece3c6');
    for(const y of [7.96,12.98]) {
      rect(c,x-.02,y,1.63,.25,0,'#cbb574');
      for(let j=0;j<9;j++)dot(c,x+.13+j*.17,y+.07,0,'#af9863');
    }
  }
  for(const [x,y] of courtDrains){
    rect(c,x,y,.62,.28,0,'#656f67');
    for(let j=0;j<6;j++)wl(c,[x+.07+j*.09,y+.01],[x+.07+j*.09,y+.22],'#9b9b88');
  }
  for(const x of [7.3,20.2]) {
    const [a,b]=projectLocal(x,10.0);blob(c,a,b,5,3,'#747e76');blob(c,a,b,4,2,'#9b9c89');
    pixels(c,a-2,b,4,1,'#797e70');
  }
  rect(c,11,12.93,3.6,.72,0,'#c3c1a0');
  wl(c,[11,13.6],[14.6,13.6],'#eeeed2');
  for(const x of [11.3,12.3,13.3,14.3])wl(c,[x,12.99],[x,13.49],'#e7dfba');
  // Low grass borders in weathered stone frames flank the open paths between seats.
  for(const [x,y,w,d] of [[.30,15.15,3.86,2.40],[8.0,16.1,2.3,1.50],[14.62,16.05,2.03,1.5],[21.14,15.15,2.50,2.38]]){
    rect(c,x,y,w,d,0,'#aa9b7b');
    rect(c,x+.08,y+.08,w-.16,d-.16,0,'#a2a168');
    rect(c,x+.18,y+.17,w-.36,d-.34,0,'#8e9b61');
    for(let j=0;j<w*d*23;j++){
      const u=x+.22+rng()*(w-.44),v=y+.22+rng()*(d-.44);
      const [sx,sy]=projectLocal(u,v);const fl=j%15===0;
      pixels(c,sx,sy,2,1,['#a8ae6b','#7e8d55','#a6a76a','#829a5c'][j%4]);
      if(fl){pixels(c,sx,sy-1,1,1,j%2?'#eba16c':'#dcce84');}
    }
    for(let u=x+.27;u<x+w-.16;u+=.6)wl(c,[u,y],[u,y+.12],'#938a72');
  }
  for(const o of furnishings.filter(o=>o.kind==='tree')){
    // Inset masonry beds leave a walkable, continuous verge.
    rect(c,o.x-.54,o.y-.52,1.08,1.04,0,stone);
    rect(c,o.x-.44,o.y-.42,.88,.84,0,'#847d64');
    for(let j=0;j<11;j++)dot(c,o.x-.38+rng()*.76,o.y-.36+rng()*.72,0,'#a69a71');
  }
  for(const b of buildings) {
    shadow(c,b.x,b.y,b.w+.16,b.d+.22);
    wp(c,[[b.x,b.y+b.d],[b.x+b.w,b.y+b.d],[b.x+b.w+.19,b.y+b.d+.28],[b.x+.18,b.y+b.d+.29]],'rgba(89,78,61,.28)');
  }
}
export function drawStreetGround(ctx,project,state){
  const ground=sprite('street-ground',700,370,292,9,c=>pavement(c,random(1976)));
  stamp(ctx,project,0,0,{...ground,img:seasonalGround(ground.img,state?.season,-ground.ox,-ground.oy)});
  drawStreetMarkings(ctx,project);
}

const letters={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',
 E:'111100110100111',F:'111100110100100',G:'011100101101011',H:'101101111101101',I:'111010010010111',
 K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'101111111111101',O:'010101101101010',
 P:'110101110100100',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',
 W:'101101111111101','&':'010101010101011'};
function signText(c,x,y,z,s,col){
  for(const ch of s){
    const rows=letters[ch];
    if(rows)for(let j=0;j<15;j++)if(rows[j]==='1')dot(c,x+(j%3)/16,y,z-Math.floor(j/3),col);
    x+=.254;
  }
}
function wallWindow(c,x,y,w,bottom,h,b,lit=false){
  front(c,x-.09,y+.068,w+.18,bottom-2,h+5,b.dark);
  front(c,x-.055,y+.09,w+.11,bottom-1,h+3,b.trim);
  front(c,x,y+.10,w,bottom,h,lit?'#d9a15e':'#476562');
  front(c,x+.075,y+.109,w-.15,bottom+2,h-4,lit?'#f2c977':'#789491');
  for(let i=0;i<3;i++) {
    const u=x+.13+i*(w-.25)/3;
    front(c,u,y+.12,(w-.23)/4,bottom+h*.48,h*.43,lit?'#f6d991':'#aac0ac');
    wl(c,[u,y+.124,bottom+h*.62],[u+.25,y+.124,bottom+h*.82],lit?'#fbe6a6':'#c1cbb2');
  }
  front(c,x+.045,y+.13,.065,bottom+1,h-2,b.frame);
  front(c,x+w/2-.033,y+.13,.068,bottom+1,h-2,b.trim);
  front(c,x,y+.13,w,bottom+h*.45,1.25,b.trim);
  box(c,x-.13,y+.02,w+.26,.24,bottom-2,2,'#efe1b8',b.dark,b.side);
}
function shutter(c,x,y,w,z,h,b){
  front(c,x,y,w,z,h,b.frame);
  for(let j=2;j<h;j+=3)wl(c,[x+.03,y+.02,z+j],[x+w-.03,y+.02,z+j],b.side);
  wl(c,[x+.03,y+.02,z],[x+.03,y+.02,z+h],b.trim);
}
function boxFlowers(c,x,y,w,z,rng){
  box(c,x,y,w,.32,z,4,'#907e56','#b16b47','#985b42');
  for(let k=0;k<Math.floor(w*19);k++){
    const u=rng()*w,v=rng()*.34,z1=z+4+rng()*3.8;
    dot(c,x+u,y+v,z1,['#52734b','#668148','#83994e'][k%3],2,2);
    if(k%3===0)dot(c,x+u,y+v+.02,z1+1,['#e39064','#e9c873','#d2765d','#dfaab0'][k%4],2,1);
  }
}
function sillGarden(c,x,y,z,w,seed){boxFlowers(c,x,y,w,z,random(seed));}
function door(c,b){
  const mid=b.door,y=b.d,x=mid-.45,w=.90;
  box(c,x-.23,y,w+.46,.54,0,2,'#c6b597','#9c967c','#a79d7c');
  front(c,x-.17,y+.048,w+.34,1,24,b.dark);
  front(c,x-.10,y+.08,w+.20,2,22,b.trim);
  front(c,x,y+.095,w,2,21,b.frame);
  front(c,x+.105,y+.105,w-.21,10,11,'#405953');
  front(c,x+.15,y+.11,w-.30,11,9,b.id==='home'?'#9aa794':'#b6c3a2');
  front(c,x+.08,y+.12,w-.16,3,5,'#3c6058');
  wl(c,[x+.18,y+.13,12],[x+.46,y+.13,16],'#ced3b4');
  front(c,mid-.022,y+.13,.045,11,9,b.trim);
  dot(c,x+w-.12,y+.14,10,'#e7be72',2,2);
  box(c,mid-.43,y+.53,.86,.30,0,.6,'#a47b57','#987454','#86664d');
  for(let i=0;i<5;i++)wl(c,[mid-.34+i*.15,y+.56,.7],[mid-.34+i*.15,y+.77,.7],'#b58f68');
  front(c,x-.39,y+.1,.19,12,4,'#49594c');dot(c,x-.31,y+.12,15,'#e4b77a');
}
function sideWindow(c,b,y,z,w=1,h=15){
  const x=b.w+.065;
  side(c,x,y-.075,w+.15,z-2,h+4,b.dark);
  side(c,x+.012,y-.042,w+.084,z-1,h+2,b.trim);
  side(c,x+.03,y,w,z,h,'#49615d');
  side(c,x+.04,y+.07,w-.14,z+1,h-3,'#738c83');
  side(c,x+.048,y+.12,w-.25,z+h*.55,h*.29,'#a0ac98');
  side(c,x+.055,y+w*.5,.08,z,h,b.frame);
  side(c,x+.055,y,w,z+h*.44,1.25,b.trim);
  box(c,b.w-.01,y-.12,.19,w+.24,z-2,1.9,'#d5c49c',b.side,b.dark);
}
function bricks(c,b,rng) {
  for(let i=0;i<108;i++){
    const x=.12+rng()*(b.w-.35),z=2+rng()*(b.h-5);
    const l=.07+rng()*.21;
    wl(c,[x,b.d+.016,z],[x+l,b.d+.016,z],i%4===0?b.trim:(i%3===0?'#c79672':b.side));
  }
  for(let i=0;i<48;i++){
    const y=.14+rng()*(b.d-.38),z=3+rng()*(b.h-6);
    wl(c,[b.w+.015,y,z],[b.w+.015,y+.19,z],i%3===0?b.wall:b.dark);
  }
  for(let z=2;z<b.h-3;z+=5){
    const w=(z%2===0?.34:.25);
    front(c,.06,b.d+.04,w,z,2,b.trim);
    front(c,b.w-w-.03,b.d+.04,w,z,2,b.trim);
    side(c,b.w+.04,b.d-w,w,z,2,b.side);
  }
}
function awning(c,b,x,w,z,deep,a,bcolor) {
  const y=b.d,n=Math.max(4,Math.round(w/.30));
  front(c,x-.08,y+.045,w+.16,z-3,5,b.dark);
  for(let i=0;i<n;i++){
    const u=x+i*w/n,v=x+(i+1)*w/n,col=i%2?a:bcolor;
    wp(c,[[u,y+.06,z+2],[v,y+.06,z+2],[v,y+deep,z-2],[u,y+deep,z-2]],col);
    front(c,u,y+deep,w/n+.005,z-5,3.2,col);
    const mid=(u+v)/2;
    wp(c,[[u,y+deep,z-5],[v,y+deep,z-5],[mid,y+deep,z-6]],col);
  }
  wl(c,[x,y+.05,z+3],[x+w,y+.05,z+3],b.trim);
  wl(c,[x,y+.05,z-8],[x,y+deep,z-3],b.dark);
  wl(c,[x+w,y+.04,z-8],[x+w,y+deep,z-3],b.dark);
}
function workshopRoof(c,b) {
  const h=b.h,w=b.w,d=b.d;
  box(c,-.16,-.15,w+.32,d+.30,h-1,3,'#84918a','#506c64','#425f58');
  for(let x=.24;x<w-.10;x+=.72)wl(c,[x,.03,h+2],[x,d-.05,h+2],'#74847e');
  for(let y=.45;y<d;y+=.90)wl(c,[0,y,h+2],[w,y,h+2],'#798780');
  box(c,-.15,-.15,w+.3,.13,h+2,3,'#bdba9c','#91947e','#727e71');
  box(c,-.15,-.15,.13,d+.30,h+2,3,'#b9b69a','#989780','#718275');
  // The glazed roof monitor has a long north-light slope and a vertical bank of panes.
  const a=.73,r=w-.56,near=2.66,far=1.06,z=h+4;
  box(c,a,far,r-a,near-far,h+2,2,'#839383','#5c7065','#596d61');
  wp(c,[[a,far,z],[r,far,z],[r,near,z+10],[a,near,z+10]],'#8fa69e');
  wp(c,[[r,far,z],[r,near,z],[r,near,z+10]],'#627b70');
  front(c,a,near,r-a,z,10,'#527166');
  for(let u=a+.05;u<r-.15;u+=.53){
    const e=Math.min(r-.04,u+.45);
    front(c,u,near+.024,e-u,z+1,7.5,'#93aca5');
    front(c,u+.04,near+.04,(e-u)*.39,z+3,5,'#bed0ba');
    wl(c,[u,far,z+1],[u,near,z+11],'#687f73');
  }
  wl(c,[a,near,z+10],[r,near,z+10],'#c6cbb1');
  wl(c,[a,far,z],[r,far,z],'#b3b9a1');
  for(const x of [.65,1.21]){
    box(c,x,3.62,.24,.25,h+2,8,'#889489','#677870','#4e655d');
    box(c,x-.07,3.56,.37,.37,h+10,2,'#b3b8a4','#849186','#6d7e73');
  }
  box(c,-.15,d-.02,w+.30,.17,h+2,3,'#c1bda2','#7d8a78','#6e7e6e');
  box(c,w-.02,-.12,.17,d+.27,h+2,3,'#acb099','#8a9581','#738273');
}
function roof(c,b,rng){
  if(b.id==='workshop'){workshopRoof(c,b);return;}
  const l=-.25,r=b.w+.26,f=b.d+.26,back=-.25,mid=b.d*.44,h=b.h+1,top=h+b.pitch;
  wp(c,[[r,back,h],[r,f,h],[r,mid,top]],b.trim);
  for(let z=3;z<b.pitch-2;z+=3){
    const dist=(1-z/b.pitch);
    wl(c,[r+.005,mid-(mid-back)*dist*.75,h+z],[r+.005,mid+(f-mid)*dist*.75,h+z],b.side);
  }
  wp(c,[[l,back,h],[r,back,h],[r,mid,top],[l,mid,top]],b.roof[0]);
  wp(c,[[l,mid,top],[r,mid,top],[r,f,h],[l,f,h]],b.roof[2]);
  for(let y=back+.24;y<mid;y+=.25){
    const z=h+(y-back)/(mid-back)*(top-h);
    wl(c,[l,y,z],[r,y,z],b.roof[1]);
    for(let u=l+.05;u<r-.11;u+=.28)if(rng()>.72)dot(c,u,y,z+.4,b.roof[2]);
  }
  const rows=Math.max(8,Math.round((f-mid)*3.7)), tile=.24;
  const rz=y=>top-(y-mid)/(f-mid)*(top-h);
  for(let j=0;j<rows;j++){
    const y=mid+(f-mid)*j/rows,ny=mid+(f-mid)*(j+1)/rows;
    for(let u=l-(j%2)*tile*.50;u<r;u+=tile){
      const x=Math.max(l,u),end=Math.min(r,u+tile);
      const v=rng();
      if(v<.22||v>.76)wp(c,[[x,y,rz(y)],[end,y,rz(y)],[end,ny,rz(ny)],[x,ny,rz(ny)]],v<.22?b.roof[1]:b.roof[3]);
      wl(c,[x,ny,rz(ny)+.1],[end-.02,ny,rz(ny)+.1],b.roof[v<.31?0:1]);
      if(v>.46)dot(c,x+.06,ny-.03,rz(ny)+.9,b.roof[3],2);
      if(v>.83)dot(c,x+.03,y+.04,rz(y)+.1,b.ridge);
    }
  }
  wl(c,[l,f,h],[r,f,h],b.dark);
  wl(c,[l,f,h-1],[r,f,h-1],b.roof[0]);
  wl(c,[r,back,h],[r,mid,top],b.dark);
  wl(c,[r,mid,top],[r,f,h],b.roof[0]);
  wl(c,[l,mid,top],[r,mid,top],b.ridge);
  wl(c,[l,mid+.04,top-1],[r,mid+.04,top-1],b.ridge);
  for(let u=l+.3;u<r;u+=.29)dot(c,u,mid+.035,top,b.roof[0],1,2);
  // Chimney stone courses, two cap stones and a sunlit lip give the skyline a layered edge.
  const cx=b.id==='workshop'?4.64:1.05,cy=mid-.28;
  const ch=b.id==='workshop'?14:19;
  box(c,cx,cy,.53,.48,top-4,ch,'#c69770','#b67557','#915e4c');
  for(let j=2;j<ch;j+=4){
    wl(c,[cx,cy+.49,top-4+j],[cx+.53,cy+.49,top-4+j],'#d19a72');
    wl(c,[cx+.54,cy,top-4+j],[cx+.54,cy+.48,top-4+j],'#aa755b');
  }
  box(c,cx-.10,cy-.09,.73,.66,top-4+ch-2,3,'#c69f79','#8b6b55','#775e50');
  rect(c,cx+.09,cy+.07,.34,.27,top-4+ch+1,'#574f46');
  if(b.id==='reading'||b.id==='home'){
    const dx=b.id==='home'?3.59:4.10,dy=mid+.39;
    const zh=rz(dy+.88)-1;
    box(c,dx,dy,1.22,.90,zh,10,'#bd966c',b.wall,b.side);
    wallWindow(c,dx+.24,dy+.90,.72,zh+1,7,b);
    wp(c,[[dx-.12,dy+.98,zh+10],[dx+1.34,dy+.98,zh+10],[dx+.60,dy+.98,zh+18]],b.trim);
    wp(c,[[dx+.6,dy-.08,zh+18],[dx+.6,dy+1.02,zh+18],[dx+1.40,dy+1.02,zh+10],[dx+1.4,dy-.08,zh+10]],b.roof[0]);
    wp(c,[[dx-.19,dy-.08,zh+10],[dx-.19,dy+1.02,zh+10],[dx+.6,dy+1.02,zh+18],[dx+.6,dy-.08,zh+18]],b.roof[3]);
    wl(c,[dx-.19,dy+1.02,zh+10],[dx+.60,dy+1.02,zh+18],b.ridge);
  }
}
function buildingArt(c,b,lit){
  const rng=random(1900+Math.floor(b.x*90));
  box(c,0,0,b.w,b.d,0,b.h,b.wall,b.wall,b.side);
  bricks(c,b,rng);
  front(c,0,b.d+.025,b.w,.3,4,b.side);
  side(c,b.w+.025,0,b.d,.3,4,b.dark);
  front(c,0,b.d+.04,b.w,b.h-5,2,b.trim);
  side(c,b.w+.04,0,b.d,b.h-5,2,b.wall);
  for(let y=.9;y<b.d-.4;y+=1.84)sideWindow(c,b,y,13,.90,15);
  const y=b.d;
  if(b.id==='home'){
    for(const x of [.48,3.53]){
      wallWindow(c,x,y,1.30,11,18,b,lit&&x>3);
      shutter(c,x-.24,y+.08,.21,11,18,b);
      shutter(c,x+1.34,y+.08,.22,11,18,b);
      sillGarden(c,x-.05,y+.19,8,1.42,Math.floor(x*37));
    }
    front(c,2.50,y+.1,.56,26,5,'#937452');
    signText(c,2.59,y+.13,30,'I','#f5d59b');
  }else {
    const shop=b.id==='workshop';
    if(!shop){
      front(c,.04,y+.043,b.w-.08,38,2,b.trim);
      for(const u of [.52,2.24,3.97,5.60]){
        wallWindow(c,u,y,.92,44,10,b);
        for(let k=0;k<5;k++){
          const t=Math.sin((k+.5)*Math.PI/5),xx=u-.12+k*.23;
          front(c,xx,y+.13,.23,55,1+t*2,b.trim);
        }
        box(c,u-.12,y+.12,1.15,.18,41,2,'#d5b48a','#b98c6d','#966c57');
      }
      for(const v of [.85,2.8])sideWindow(c,b,v,43,.85,11);
      for(let x=.16;x<b.w-.15;x+=.35)front(c,x,y+.09,.13,59,2.5,b.trim);
    }
    front(c,.20,y+.035,b.w-.40,3,23,b.frame);
    const starts=shop?[.39,3.0,4.66]:[.37,2.91,4.66];
    const widths=[.93,1.42,1.48];
    for(let j=0;j<3;j++){
      const x=starts[j],w=widths[j];
      wallWindow(c,x,y+.05,w,6,15,b);
      for(let k=0;k<8;k++){
        const u=x+.12+rng()*(w-.30),z=7+rng()*3.5;
        front(c,u,y+.188,.09+rng()*.11,z,2+rng()*3,
          shop?['#bda675','#909784','#bf8056','#62746b'][k%4]:['#ae6d54','#d0b973','#7c9480','#b18a75'][k%4]);
      }
    }
    front(c,.18,y+.075,b.w-.36,28,9,shop?'#3e665a':'#3a5c54');
    wl(c,[.2,y+.085,36],[b.w-.18,y+.085,36],b.trim);
    wl(c,[.2,y+.085,28],[b.w-.18,y+.085,28],b.trim);
    const word=shop?'MEND & CO':'READING ROOM';
    signText(c,(b.w-word.length*.254)*.5,y+.13,34.5,word,'#f7deb0');
    if(shop)awning(c,b,.25,b.w-.50,26,.92,'#568474','#ead9b0');
    else awning(c,b,2.78,3.48,25,.65,'#b96c50','#eed2a0');
  }
  door(c,b);
  if(b.id==='home')awning(c,b,b.door-.61,1.25,26,.60,'#be7756','#dfb383');
  const pipe=b.w-.19;
  wl(c,[pipe,y+.13,b.h-4],[pipe,y+.13,4],'#796f59');
  wl(c,[pipe+.07,y+.13,b.h-4],[pipe+.07,y+.13,4],'#ac9772');
  wl(c,[pipe,y+.13,4],[pipe,y+.30,2],'#796f59');
  for(let i=0;i<13;i++){
    const xx=b.w-.46+rng()*.36,zz=7+i*1.85;
    dot(c,xx,y+.14,zz,'#71894e',3,2);
    dot(c,xx+.08,y+.15,zz+1,'#98a45e',2,1);
  }
  roof(c,b,rng);
}

const leaves=[
  ['#3f6248','#517b4b','#638c4e','#7a9b55','#98ad62','#b0bc71'],
  ['#426047','#52754a','#68854c','#849751','#9da959','#b5b96b'],
  ['#405f4e','#4c7654','#5e8857','#719b5e','#88a968','#acb974'],
  ['#496944','#5b8046','#709348','#84a34e','#9fb358','#b7c26a'],
  ['#456750','#537954','#678957','#799a5e','#93a86a','#aebb74']
];
function branch(c,a,b,w,light){
  for(let i=0;i<w;i++)line(c,[a[0]+i,a[1]],[b[0]+i,b[1]],i===0?light:'#6d6249');
}
function tree(c,v=0){
  const rng=random(2604+v*433),colors=leaves[v%leaves.length],height=44+(v%3)*4;
  blob(c,4,2,20,6,'rgba(74,82,63,.25)');
  wp(c,[[-.35,-.3],[.36,-.3],[.36,.32],[-.35,.32]],'#88775a');
  poly(c,[[-5,0],[-2,-7],[-3,-22],[-6,-36],[-2,-35],[2,-22],[6,-35],[9,-37],[6,-21],[3,-13],[3,-3],[7,1],[1,0],[-2,2]],'#635944');
  branch(c,[-1,-2],[-1,-22],2,'#9a8058');branch(c,[-1,-18],[-8,-31],2,'#8f7953');
  branch(c,[1,-18],[10,-32],2,'#8b7955');
  const spread=[1.04,1.30,.93,1.16,.82][v%5], rise=[1,1.13,1.28,1.05,1.35][v%5];
  const clumps=[[-11,-5,10,7],[0,-8,14,12],[10,-5,10,9],[-16,0,8,8],[15,2,10,8],
    [-10,5,12,9],[2,7,14,10],[11,7,9,7],[-2,0,12,10],[1,-10,9,7],[-8,-6,9,8],[8,-1,8,7]]
    .map(([x,y,rx,ry])=>[x*spread,y*rise,rx*(.88+rng()*.15),ry*(1+rng()*.14)]);
  if(v===1||v===3)clumps.push([-15*spread,-7,8,6],[9*spread,-11,9,7]);
  for(const [x,y,rx,ry] of clumps){
    const xx=x+Math.round(rng()*3)-1,yy=y-height;
    blob(c,xx,yy+2,rx,ry,colors[0]);blob(c,xx,yy,rx,ry,colors[1]);
    blob(c,xx-2,yy-2,rx*.83,ry*.76,colors[2]);
  }
  // Leaf clusters follow the ragged canopy outline, with warmer values on the sunward side.
  for(let i=0;i<238;i++){
    const x=(rng()*50-25)*spread,y=(rng()*35-17)*rise;
    const inside=clumps.some(([u,vv,rx,ry])=>((x-u)/(rx*.91))**2+((y-vv)/(ry*.87))**2<1);
    if(!inside) continue;
    const light=Math.max(0,Math.min(4,Math.floor(2.7-.07*x-.10*y+(rng()-.6)*3)));
    const s=2+Math.floor(rng()*4);
    pixels(c,x,y-height,s,2,colors[light]);
    if(s>2)pixels(c,x+1,y-height-1,s-2,1,colors[Math.min(5,light+1)]);
  }
  for(let i=0;i<8;i++){
    const xx=-14+rng()*20,yy=-9+rng()*9;
    pixels(c,xx,yy-height,2,1,colors[5]);
  }
}
function bench(c){
  shadow(c,-.08,-.04,1.73,.58);
  for(const x of [.14,1.18]){
    box(c,x,0,.10,.12,0,12,'#777967','#414f48','#35443f');
    box(c,x,.43,.11,.12,0,7,'#818773','#47574c','#3a4a44');
    wl(c,[x+.04,0,1],[x+.04,.47,5],'#536254');
  }
  for(let j=0;j<3;j++)box(c,-.13,.03+j*.17,1.72,.15,5,2,'#c19b69','#a27b53','#795e47');
  for(const z of [9,13])box(c,-.12,-.045,1.68,.11,z,2.4,'#cbab75','#aa8459','#7f684d');
  for(const x of [.08,1.35]){
    wl(c,[x,-.03,9],[x,.56,9],'#4e6153');wl(c,[x,.55,9],[x,.55,6],'#3b5045');
  }
}
function lantern(c,lit=false){
  blob(c,3,1,5,2,'rgba(74,79,65,.23)');
  box(c,-.14,-.14,.28,.28,0,2,'#858576','#5e675b','#4e594e');
  box(c,-.095,-.095,.19,.19,2,4,'#697468','#58655c','#46574e');
  pixels(c,-1,-32,3,27,'#43584f');pixels(c,0,-31,1,24,'#83907a');
  pixels(c,-2,-30,5,2,'#65786a');pixels(c,-3,-33,7,2,'#40564e');
  poly(c,[[-5,-42],[4,-42],[3,-33],[-3,-33]],'#3e564e');
  poly(c,[[-3,-40],[0,-40],[0,-34],[-2,-34]],lit?'#f9df91':'#dae1b6');
  poly(c,[[1,-40],[3,-40],[2,-34],[1,-34]],lit?'#eec478':'#b3c2a6');
  poly(c,[[-6,-41],[-4,-44],[-1,-46],[1,-46],[3,-44],[6,-42],[5,-41]],'#43594f');
  pixels(c,-1,-48,2,3,'#53685b');pixels(c,-3,-43,5,1,'#798d77');
}
function planter(c){
  shadow(c,-.40,-.28,1.3,.68);
  box(c,-.42,-.27,1.31,.64,0,4,'#c1ac86','#af9270','#938066');
  box(c,-.48,-.32,1.39,.71,4,2,'#d9bc92','#c3a37c','#ab9271');
  rect(c,-.38,-.23,1.18,.52,6,'#766d50');
  const rng=random(103);
  for(let j=0;j<65;j++){
    const x=-.37+rng()*1.13,y=-.19+rng()*.52,z=6+rng()*4;
    const [px,py]=projectLocal(x,y,z);
    pixels(c,px,py,2,3,['#5c794d','#759052','#8da056'][j%3]);
    if(j%3===0){pixels(c,px,py-1,3,2,['#d28270','#dba868','#d7a1a9','#bb91a0'][j%4]);pixels(c,px+1,py-1,1,1,'#e8cb87');}
  }
}
function milkCrate(c,v=0){
  shadow(c,0,0,.67,.65);
  box(c,0,0,.64,.62,0,9,'#bd9869','#af855c','#896b51');
  for(const z of [1,7]) {
    front(c,-.02,.64,.68,z,1.5,'#c19a69');
    side(c,.65,-.02,.64,z,1.5,'#aa875d');
  }
  for(const u of [.08,.35,.58])wl(c,[u,.63,1],[u,.63,8],'#8e6c50');
  wl(c,[.05,.66,2],[.55,.66,7],'#d1aa75');rect(c,.09,.09,.45,.43,9,'#615f4c');
  for(let k=0;k<4;k++)box(c,.14+(k%2)*.19,.12+Math.floor(k/2)*.19,.14,.15,9,v?3:2,'#c4ae87',v?'#9b795b':'#718576','#766c56');
}
function mail(c){
  shadow(c,-.2,-.2,.52,.5);box(c,-.06,-.06,.13,.12,0,7,'#728277','#516458','#43594d');
  box(c,-.22,-.19,.51,.43,6,11,'#ad654b','#a75e48','#87533f');
  box(c,-.26,-.23,.59,.51,17,2,'#ca865d','#bc7653','#955d46');
  front(c,-.145,.25,.35,13,2,'#575948');front(c,-.10,.26,.27,8,3,'#dbbc83');
}
function bin(c){
  shadow(c,-.22,-.19,.55,.52);box(c,-.20,-.19,.47,.45,0,10,'#6e8272','#687c69','#57695a');
  for(let i=0;i<4;i++)wl(c,[-.14+i*.1,.27,1],[-.14+i*.1,.27,8],'#8c9a7b');
  box(c,-.24,-.22,.55,.5,10,2,'#899881','#718675','#53695b');
  rect(c,-.12,-.12,.31,.26,12,'#435a4b');
}
function chalk(c){
  const wood='#947651';
  for(const x of [-.22,.24]){
    wl(c,[x,-.22,0],[x,.02,13],wood);wl(c,[x,.27,0],[x,.02,13],wood);
  }
  wp(c,[[-.28,.23,2],[.29,.23,2],[.29,-.01,14],[-.28,-.01,14]],'#b18c5d');
  wp(c,[[-.22,.21,3],[.23,.21,3],[.23,.015,13],[-.22,.015,13]],'#456556');
  for(let i=0;i<3;i++)wl(c,[-.14,.04+i*.038,10-i*2],[.12-i*.02,.04+i*.038,10-i*2],'#d4cfab');
}
function rack(c){
  for(const x of [0,.49,.98]){
    const p=projectLocal(x,0),dx=p[0],dy=p[1];
    poly(c,[[dx-3,dy],[dx-3,dy-7],[dx-1,dy-10],[dx+2,dy-11],[dx+5,dy-10],[dx+6,dy-8],[dx+6,dy-1],[dx+4,dy-1],[dx+4,dy-8],[dx+2,dy-9],[dx,dy-8],[dx-1,dy-7],[dx-1,dy]],'#536c66');
    line(c,[dx-2,dy-7],[dx+1,dy-10],'#97a89a');
  }
}
function hydrant(c){
  box(c,-.14,-.14,.28,.28,0,3,'#ae684d','#b7754e','#915f49');
  box(c,-.1,-.1,.2,.2,3,7,'#d59360','#c08154','#9b654a');
  blob(c,0,-10,4,2,'#be8056');pixels(c,-2,-13,4,3,'#ce9262');
  pixels(c,2,-6,4,2,'#9f684b');pixels(c,-4,-6,3,3,'#d0945f');
}
function chess(c) {
  shadow(c,-.37,-.34,.99,.98);
  for(const [x,y] of [[-.29,.64],[.64,-.27]]){
    box(c,x-.09,y-.09,.18,.18,0,5,'#9a9a7c','#8e9078','#777c67');
    box(c,x-.22,y-.18,.42,.36,5,2,'#caa278','#ab825c','#947252');
  }
  box(c,-.07,-.08,.22,.22,0,11,'#b2ad90','#98957b','#767e6d');
  box(c,-.39,-.39,.90,.9,10,2,'#d4c6a0','#aa9e80','#8e9079');
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)
    rect(c,-.265+i*.107,-.265+j*.107,.108,.108,12,(i+j)%2?'#b1a68a':'#777e6c');
  dot(c,-.13,-.11,13,'#585c50',1,2);dot(c,.22,.09,13,'#e3d5aa',1,2);
}
function news(c) {
  shadow(c,-.26,-.2,.48,.56);
  box(c,-.22,-.16,.50,.42,0,12,'#608c72','#62836b','#486e5d');
  box(c,-.28,-.20,.59,.51,12,2,'#9aaf8c','#71987b','#5c846d');
  front(c,-.15,.275,.36,4,6,'#d8cba5');
  for(let j=0;j<3;j++)wl(c,[-.11,.28,8-j*1.4],[.12-j*.015,.28,8-j*1.4],'#8a907a');
  front(c,-.10,.278,.26,10,1,'#3b6254');
}
function van(c) {
  shadow(c,-.14,-.03,3.42,1.50);
  const wheel=(x,y)=>{
    const [px,py]=projectLocal(x,y,3);
    blob(c,px,py,5,6,'#414a46');blob(c,px,py,3,4,'#55605a');
    blob(c,px,py,2,2,'#a5a593');pixels(c,px-1,py-1,1,1,'#c7c6ac');
  };
  for(let x of [.54,2.61])wheel(x,.13);
  box(c,0,0,3.2,1.40,3,10,'#a7b6a4','#77978c','#668377');
  front(c,0,1.41,3.18,4,2,'#546e65');
  for(const x of [.58,2.54])wheel(x,1.45);
  box(c,.17,.055,2.68,1.29,12,9,'#c0c7ae','#9aafa0','#7f9789');
  // Sloped ends distinguish the enclosed cab from a box on wheels.
  wp(c,[[2.5,.07,22],[2.5,1.32,22],[3.08,1.32,13],[3.08,.07,13]],'#78948c');
  wp(c,[[2.58,.17,21],[2.58,1.21,21],[2.99,1.21,14],[2.99,.17,14]],'#abc0b1');
  front(c,1.66,1.37,.67,13,7,'#52766d');
  front(c,1.74,1.38,.49,14,5,'#a2b7a6');
  front(c,.37,1.37,1.09,15,4,'#d6cdb0');
  for(let i=0;i<3;i++)wl(c,[.53,1.38,17-i],[1.22-i*.08,1.38,17-i],'#8c9c88');
  front(c,1.73,1.42,.20,11,1.3,'#4f6761');
  side(c,3.21,.17,.23,9,3,'#efce8b');side(c,3.21,.97,.25,9,3,'#efce8b');
  side(c,3.22,.49,.43,6,3,'#4e665d');box(c,3.17,-.04,.12,1.48,3,2,'#a2a491','#828f81','#788576');
  front(c,.04,1.42,.14,8,3,'#c48a67');wl(c,[.23,.11,22],[2.43,.11,22],'#d8d7bc');
}
function barrow(c){
  shadow(c,-.83,-.31,1.64,.94);
  for(const x of [-.52,.5]){
    const [u,v]=projectLocal(x,.39,4);
    blob(c,u,v,4,5,'#39473f');blob(c,u,v,3,4,'#a08561');
    line(c,[u-2,v-2],[u+2,v+2],'#4f5948');line(c,[u-2,v+2],[u+2,v-2],'#4f5948');pixels(c,u,v,1,1,'#d2b488');
  }
  box(c,-.76,-.29,1.47,.75,4,7,'#c7a470','#ad7449','#805941');
  for(let i=0;i<3;i++)wl(c,[-.72,.47,5+i*2],[.67,.47,5+i*2],'#785d45');
  for(const x of [-.67,-.29,.09,.47]) front(c,x,.48,.055,4.6,5.7,'#d1a16b');
  const rng=random(671);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const x=-.69+i*.335,y=-.27+j*.32;
    box(c,x,y,.32,.31,11,.9,'#9c7f4e','#865d40','#674e3d');
    for(let n=0;n<13;n++){
      const [u,v]=projectLocal(x+rng()*.29,y+rng()*.27,12+rng()*2.0);
      const tones=[['#74526e','#ab7383'],['#b95035','#e38045'],['#77884a','#b5b861'],['#bd8841','#ecc76b']][(i+j)%4];
      pixels(c,u,v,3,2,tones[0]);pixels(c,u+1,v,2,1,tones[1]);if(n%5===0)pixels(c,u+1,v-1,1,1,'#536d45');
    }
    if(!j){const [a,b]=projectLocal(x+.17,y+.23,14);pixels(c,a,b-3,4,3,'#fff1c5');pixels(c,a+1,b-2,2,1,'#796344');}
  }
  for(const x of [-.76,.76])wl(c,[x,-.29,3],[x,-.29,31],'#64513e');
  for(let i=0;i<11;i++){
    const x=-.92+i*.174,n=x+.175;
    wp(c,[[x,-.51,31],[n,-.51,31],[n,.59,26],[x,.59,26]],i%2?'#eecb83':'#678479');
    front(c,x,.59,.175,23+(i%3===1?1:0),3,i%2?'#dab073':'#4e7068');
    wl(c,[x,-.49,31],[x,.59,26],i%2?'#f5da97':'#879a7a');
  }
  wl(c,[-.93,-.52,31],[.99,-.52,31],'#f3d6a0');
  wl(c,[.63,-.11,29],[.63,-.11,19],'#514b3c');
  const [u,v]=projectLocal(.63,-.11,18);blob(c,u,v,3,3,'#9f8960');pixels(c,u-1,v-2,3,3,'#ebe2c2');pixels(c,u,v-1,1,2,'#674a39');
}
function guidepost(c){
  box(c,-.13,-.13,.26,.26,0,2,'#b2a58a','#9a8b70','#78806c');
  box(c,-.065,-.07,.13,.14,2,27,'#d9c59a','#817456','#63705b');
  for(const [k,len,col] of [[0,.7,'#486b61'],[1,.58,'#966651'],[2,.72,'#547783']]){
    const [u,v]=projectLocal(0,0,25-k*5);const w=Math.round(len*16),sign=k%2?-1:1;
    poly(c,[[u,v-2],[u+w*sign,v-2],[u+(w+3)*sign,v],[u+w*sign,v+2],[u,v+2]],col);
    pixels(c,Math.min(u+sign*2,u+sign*(w-2)),v-1,w-4,1,'#e3d8b6');
  }
  const [u,v]=projectLocal(0,0,30);blob(c,u,v,2,2,'#bba073');
}
function toolStand(c){
  box(c,-.38,-.22,.88,.48,0,9,'#bba381','#7c8e82','#576e65');
  front(c,-.34,.27,.68,2,5,'#556b61');
  for(const x of [-.26,.04,.28]){front(c,x,.275,.15,3.8,2,'#d7c9a3');dot(c,x+.05,.28,4.6,'#594f42');}
  box(c,-.28,-.16,.24,.22,9,5,'#b86c4e','#a0553c','#824b38');
  wl(c,[-.15,-.08,13],[-.23,-.1,19],'#55655a');wl(c,[-.14,-.04,13],[-.1,-.04,17],'#c4a74e');
  const [u,v]=projectLocal(.22,.07,10);blob(c,u,v,4,3,'#4f605a');blob(c,u,v,2,1,'#a59979');pixels(c,u+3,v+1,5,1,'#51605a');
}
function bookCart(c){
  for(const x of [-.27,.32]){const [u,v]=projectLocal(x,.2,2);blob(c,u,v,2,2,'#454b40');}
  for(const z of [4,11])box(c,-.37,-.2,.8,.47,z,2,'#c3a06e','#98704f','#785a40');
  for(const x of [-.34,.36])wl(c,[x,-.16,2],[x,-.16,18],'#656d56');
  for(let layer=0;layer<2;layer++)for(let i=0;i<8;i++){
    const x=-.30+i*.082,z=6+7*layer,h=3+(i*7%4);
    box(c,x,-.06,.074,.22,z,h,'#d9c6a2',['#a9614f','#82936d','#587777','#c69954'][i%4],'#665950');
    dot(c,x,.18,z+h-1,'#e1ca97');
  }
}
const propArt={tree,bench,flowers:planter,crate:milkCrate,streetlamp:lantern,postbox:mail,bin,board:chalk,rack,hydrant,van,chess,news,barrow,guidepost,tools:toolStand,bookcart:bookCart};
function depthForBuilding(b,p){
  const front=b.x+b.y+b.d-.02;
  if(!p)return front;
  // Move the sort point only when the walker crosses a far face.
  const behindBack=p.y<=b.y && p.x>=b.x && p.x<=b.x+b.w;
  const behindSide=p.x<=b.x && p.y>=b.y && p.y<=b.y+b.d;
  return behindBack||behindSide?Math.max(front,p.x+p.y+.04):front;
}
export function streetLayers(project,state={}){
  const night=state.time<6||state.time>=18.5;
  const p=state.player,head=p&&!state.seat?project(p.x,p.y,state.riding?38:32):null;
  const playerDepth=p?p.x+p.y+.03:Infinity;
  const layers=buildings.map(b=>{
    const frontage=frontageLayer(project,state,b);if(frontage)return frontage;
    const lit=b.id==='home'&&Boolean(state.lamp);
    const art=sprite(b.id+Number(lit),240,223,100,116,c=>buildingArt(c,b,lit));
    const depth=depthForBuilding(b,p);
    return {depth,draw:ctx=>stamp(ctx,project,b.x,b.y,art,depth>playerDepth?head:null)};
  });
  for(const o of furnishings){
    const variation=o.kind==='streetlamp'?Number(night&&!powerOut(o.x,o.y,state)):o.v||0;
    const base=sprite(o.kind+variation+detailArtReady(),153,130,53,82,c=>{
      if(!paintStreetDetail(c,o.kind,variation))propArt[o.kind](c,variation);
    });
    const art={...base,img:seasonalSprite(base.img,o.kind,state.season,variation)};
    const depth=o.x+o.y+(o.kind==='van'?1.6:o.kind==='bench'?.43:0);
    layers.push({depth,draw:ctx=>stamp(ctx,project,o.x,o.y,art,depth>playerDepth?head:null)});
  }
  return layers;
}



