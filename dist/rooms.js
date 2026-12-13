import {sceneryOpacity} from './occlusion.js';
import {shelfFor,paintShelf} from './deliveries.js';
import {privateRooms} from './apartments.js';
import {trades} from './borough-rooms.js';
import {makeTradeArt,windows} from './trade-art.js';
import {registerFloors,centralSize} from './indoor-layout.js';
import {liftLayers} from './lift-art.js';
import {palmArtVersion,palmFixture,paintPalmRoom} from './palm-house.js';
import {indoorArt} from './indoor-art.js';
import {paintFoundation,wallParts} from './indoor-finishes.js';
import {floorLight,roomLight} from './indoor-light.js';
import {drawEastFixture} from './indoor-east.js';
import {furnitureArtReady,paintFurnitureDetail,paintSeatedEdge,paintPrint} from './furniture-details.js';
import {drawUpperFixture} from './upper-floors.js';
import {centralInteriors,drawCentralFixture} from './central-interiors.js';
// Coordinates are ground tiles. Heights are native art pixels.
const kit = {
  ...Object.fromEntries(Object.entries(trades).map(([id,trade])=>[id,trade.goods])),
  home: [
    ['bed', .55, .55, 3.55, 3.95], ['desk', 7.15, .5, 3.25, 1.45], ['plant', 10.8, .65, .74, .8],
    ['kitchen', .35, 5.45, 1.45, 3.45], ['chair', 9.5, 5.0, 1.5, 1.55, 'armchair'],
    ['shelf', 4.22, .4, 2.1, .77], ['stool', 8.85, 7.32, 1.08, .9], ['hamper', .65, 4.55, .72, .63],
    ['bootTray', 2.05, 8.7, 1.17, .6], ['needleBasket',7.17,8.61,.9,.61], ['portableRadio',10.69,2.53,1.13,.69,'desk-radio'],
    ['couch',6.72,4.12,2.23,1.46,'sofa'],['lowTeaTable',5.69,6.38,1.53,.86],['nightstand',3.98,1.15,.89,.80]
  ],
  workshop: [
    ['workbench', 5.05, .5, 5.75, 1.75], ['cabinet', .5, .6, 2.45, 1.35],
    ['rack', .42, 3.2, 1.02, 3.2], ['counter', 8.25, 5.1, 3.45, 1.4],
    ['stool', 10.65, 2.82, .85, .82], ['crates', .55, 7.15, 1.5, 1.03],
    ['plant', 11.65, .52, .78, .78], ['hamper', 11.65, 7.22, .77, .7],
    ['viseCart',4.28,3.34,1.56,1.06],['partsBin',8.52,8.32,1.78,.86],['rolledCords',2.47,6.74,.88,.81]
  ],
  reading: [
    ['library', .6, .4, 3.35, 1.0], ['library', 4.35, .4, 3.35, 1.0],
    ['librarySide', .5, 2.7, 1, 3.35], ['plant', .5, 7.4, .9, .85],
    ['readingTable', 7.9, 4.2, 3.0, 1.7], ['chair', 10.7, 1.55, 1.38, 1.48, 'window-chair'],
    ['cart', 2, 7.45, 1.66, 1], ['plant', 11.5, 8.45, .9, .85],
    ['chair', 7.35, 7.4, 1.4, 1.44, 'quiet-chair'], ['reader', 2.75, 3.1, 1.5, 1.55],
    ['mapStand',4.73,4.77,1.43,.9],['bookBin',10.18,8.72,.94,.76]
  ]
};

function feature(id, x, y, label, action, text) {
  return { id, x, y, label, action, text };
}

function room(id, name, w, d, features) {
  for(const f of features.filter(f=>f.action==='sit')){
    const [,x,y,width,depth]=kit[id].find(item=>item[5]===f.id);
    f.seat=[x+width*.5,y+depth*.60,5];
    f.seatDepth=x+y+(width+depth)*.51+.02;
    f.seatFacing=[0,1];
  }
  return {
    id, name, bounds: [0, 0, w, d], spawn: [4.75, d - 1.55],
    solids: kit[id].map(([, x, y, width, depth]) => [x, y, x + width, y + depth]),
    features: [feature('front-door', 4.75, d - .65, trades[id]?'Return to the street':'Return to the court', 'exit'), ...features]
  };
}

export const rooms = {
  ...Object.fromEntries(Object.entries(trades).map(([id,trade])=>[id,room(id,trade.name,...trade.size,trade.features)])),
  home: room('home', 'Mending Flat', 12, 10, [
    feature('desk-lamp', 8.95, 2.46, 'Switch desk lamp', 'lamp'),
    feature('desk-radio',11.14,3.73,'Listen by the window','listen'),
    feature('quilt', 4.62, 2.9, 'Inspect patchwork quilt', 'inspect', 'The green squares are softer than the others. Someone has replaced them more than once.'),
    feature('tea', 2.28, 6.6, 'Inspect the tea tin', 'inspect', 'A pencilled note on the lid reads: two spoons for the blue pot.'),
    feature('armchair', 9.9, 7.04, 'Sit in armchair', 'sit'),
    feature('buttons',7.63,8.05,'Inspect the mending basket','inspect','Three spare buttons are sewn onto a card. A length of green thread still trails from the needle case.'),
    feature('sofa',7.91,6.04,'Sit on the sofa','sit')
  ]),
  workshop: room('workshop', 'Copperline Repairs', 13, 10, [
    feature('counter-bell', 9.98, 7.05, 'Ring counter bell', 'bell'),
    feature('work-ticket', 7.72, 2.73, 'Read repair ticket', 'inspect', 'Ticket 18. A kitchen radio hums between stations. The owner circled the afternoon concert.'),
    feature('parts', 1.97, 5.25, 'Inspect parts drawers', 'inspect', 'Little brass handles carry hand-lettered labels: fuses, feet, springs, odd screws.'),
    feature('vise',5.01,4.90,'Inspect the repair vise','inspect','Soft copper liners protect the little radio bracket clamped between the jaws.')
  ]),
  reading: room('reading', 'The Reading Room', 13, 11, [
    feature('newspaper', 9.4, 6.42, 'Read the local paper', 'inspect', 'A margin sketch shows the court before the lime trees were tall enough to shade the lane.'),
    feature('window-chair', 10.9, 3.55, 'Sit by the window', 'sit'),
    feature('quiet-chair', 7.75, 9.32, 'Sit on reading chair', 'sit'),
    feature('returns', 2.82, 8.98, 'Inspect returns trolley', 'inspect', 'A field guide lies open to moths. A pressed leaf marks its place.'),
    feature('atlas',5.41,6.23,'Read the borough atlas','inspect','The red line follows the wharf where the canal bends. A bookmark points to the public glasshouse.')
  ])
};
for(const [id,{name,street='Central Avenue'}] of Object.entries(centralInteriors)){
  const [w,d]=centralSize[id];
  rooms[id]={id,name,bounds:[0,0,w,d],features:[feature('front-door',4.75,d-.65,'Return to '+street,'exit')],solids:[],spawn:[4.75,d-1.55]};
}
for(const ground of Object.values(rooms)){
  registerFloors(rooms,ground,kit[ground.id]);
}
// Copy getters so both directories share a floor without forcing every layout.
export const allRooms=Object.defineProperties({},{
  ...Object.getOwnPropertyDescriptors(rooms),...Object.getOwnPropertyDescriptors(privateRooms)
});
const originalKinds=new Set([...kit.home,...kit.workshop,...kit.reading].map(it=>it[0]));

const themes = {
  home: { wall: '#e6c89f', side: '#caa581', rail: '#926a55', board: '#aa8061', floor: ['#d6af78','#cba370','#d4a773','#c49b69'], rim:'#675048', rug: ['#707e7c','#d6b783','#9f6155'], trim:'#714f40' },
  workshop: { wall: '#adbbb1', side:'#9ca897', rail:'#5a716b', board:'#789187', floor:['#aaa697','#a29c8d','#b6b2a2','#a6a396'], rim:'#4a5e59', rug:['#696d65','#c29864','#665a4a'], trim:'#50675f' },
  reading: { wall: '#d9c8a0', side:'#c5b397', rail:'#637e72', board:'#84988a', floor:['#c3976b','#cca476','#c29a6d','#b98e63'], rim:'#53685c', rug:['#a25d4d','#d8b17b','#65736b'], trim:'#5b6e5e' }
};

const ink='#493f3a', timber=['#c99c6a','#9b6d4c','#7e543f'], darkwood=['#9e7456','#77523e','#614737'];
const bookColors=['#a74438','#296860','#dda439','#708354','#b65a40','#416c92','#d9b47b','#734152'];
const X0=222, Y0=78, W=470, H=300;
const iso=(x,y,z=0)=>[Math.round(X0+(x-y)*16),Math.round(Y0+(x+y)*8-z)];
function noise(a,b) {
  const h=Math.sin(a*112.37+b*41.53)*43758.5453;
  return h-Math.floor(h);
}

// Rasterize at game resolution. Canvas path antialiasing would soften the single-pixel seams.
function pixel(ctx,x,y,w,h,color) {
  ctx.fillStyle=color; ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function line(ctx,a,b,color) {
  let x=Math.round(a[0]), y=Math.round(a[1]);
  const endX=Math.round(b[0]),endY=Math.round(b[1]);
  const dx=Math.abs(endX-x),sx=x<endX?1:-1,dy=-Math.abs(endY-y),sy=y<endY?1:-1;
  let e=dx+dy; ctx.fillStyle=color;
  for (;;) {
    ctx.fillRect(x,y,1,1);
    if(x===endX && y===endY) break;
    const e2=2*e;
    if(e2>=dy){e+=dy;x+=sx;}
    if(e2<=dx){e+=dx;y+=sy;}
  }
}
function poly(ctx,p,color) {
  const ys=p.map(q=>q[1]);
  ctx.fillStyle=color;
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    const at=y+.5, cut=[];
    for(let i=0;i<p.length;i++){
      let a=p[i],b=p[(i+1)%p.length];
      if(a[1]>b[1]) [a,b]=[b,a];
      if(a[1]<=at && b[1]>at) cut.push(a[0]+(at-a[1])*(b[0]-a[0])/(b[1]-a[1]));
    }
    if(cut.length>=2){const l=Math.ceil(Math.min(...cut)-.5),r=Math.ceil(Math.max(...cut)-.5);ctx.fillRect(l,y,r-l,1);}
  }
}
function patch(ctx,x,y,w,d,z,color) {
  poly(ctx,[iso(x,y,z),iso(x+w,y,z),iso(x+w,y+d,z),iso(x,y+d,z)],color);
}
function face(ctx,side,plane,start,end,bottom,top,col) {
  const at=(a,h)=>side==='y'?iso(a,plane,h):iso(plane,a,h);
  poly(ctx,[at(start,bottom),at(end,bottom),at(end,top),at(start,top)],col);
}
function box(ctx,x,y,w,d,bottom,top,colors) {
  face(ctx,'y',y+d,x,x+w,bottom,top,colors[1]); face(ctx,'x',x+w,y,y+d,bottom,top,colors[2]);
  patch(ctx,x,y,w,d,top,colors[0]);
  if(top-bottom>=4 && w>.3 && d>.3){
    stroke(ctx,x,y+d,top,x+w,y+d,top,'#ffefc181');
    stroke(ctx,x+w,y+d,bottom,x+w,y+d,top-1,'#2b1d327c');
    stroke(ctx,x+w,y,bottom,x+w,y+d,bottom,'#2b1d3270');
    stroke(ctx,x,y+d,bottom,x+w,y+d,bottom,'#2e192560');
    for(let j=0;j<w*d*4;j++){
      const a=x+noise(j,w)*w*.79,b=y+noise(j,d)*d;
      stroke(ctx,a,b,top,a+w*.14,b,top,j%2?'#4723383c':'#fff2c539');
    }
  }
}
function stroke(ctx,x1,y1,z1,x2,y2,z2,color) {line(ctx,iso(x1,y1,z1),iso(x2,y2,z2),color);}
function oval(ctx,x,y,z,w,h,color) {
  const [cx,cy]=iso(x,y,z);
  ctx.fillStyle=color;
  for(let i=-h;i<=h;i++){
    const span=Math.max(1,Math.round(w*Math.sqrt(Math.max(0,1-(i*i)/((h+.3)*(h+.3))))));
    ctx.fillRect(cx-span,cy+i,span*2+1,1);
  }
}
function floorRug(ctx,x,y,w,d,c) {
  patch(ctx,x-.04,y-.04,w+.08,d+.08,0,c[2]); patch(ctx,x,y,w,d,0,c[0]);
  patch(ctx,x+.16,y+.16,w-.32,d-.32,0,c[1]); patch(ctx,x+.27,y+.27,w-.54,d-.54,0,c[0]);
  for(let a=x+.48;a<x+w-.5;a+=.72) {
    for(let b=y+.44;b<y+d-.4;b+=.7) {
      const [px,py]=iso(a,b,.1);
      pixel(ctx,px-3,py,7,1,c[1]);pixel(ctx,px,py-2,1,5,c[1]);
      for(const i of [-1,1])pixel(ctx,px-1,py+i,3,1,c[2]);
      pixel(ctx,px,py,1,1,'#ffe7ac');
    }
  }
  for(let a=x+.06;a<x+w;a+=.18)for(const edge of [y,y+d])stroke(ctx,a,edge,0,a,edge+(edge===y?-.08:.12),0,c[1]);
  for(let i=0;i<w*d*3;i++)pixel(ctx,...iso(x+noise(i,2)*w,y+noise(i,1)*d),2,1,i%2?'#fff9c92a':'#462e382f');
}
function drawWindow(ctx,side,start,end,bottom,height,night,drapes=false) {
  const panel=(a,b,lo,hi,col,plane=.02)=>face(ctx,side,plane,a,b,lo,hi,col);
  const screen=(a,z)=>side==='y'?iso(a,.10,z):iso(.10,a,z);
  panel(start-.17,end+.17,bottom-4,bottom+height+3,'#45353c');
  panel(start-.09,end+.09,bottom-1,bottom+height+2,night?'#ad7660':'#edcf91');
  panel(start,end,bottom,bottom+height,night?'#253351':'#80bed0');
  const span=end-start;
  for(let i=0;i<4;i++)panel(start,end,bottom,bottom+height*(.9-i*.12),night?'#718abb21':'#fff7bc41');
  // Tile roofs, chimney pots and a row of lit rooms on the opposite street.
  const houses=Math.ceil(span*1.34);
  for(let i=0;i<houses;i++){
    const a=start+i*span/houses,b=a+span/houses,top=bottom+height*(.27+noise(i,span)*.29);
    panel(a,b,bottom,top,night?'#29364e':i%2?'#bd917d':'#d5b38b');
    panel(a+.07,a+.19,top,top+5,night?'#18263f':'#86605a');
    poly(ctx,[screen(a,top),screen(a+(b-a)*.5,top+4),screen(b,top)],night?'#142238':'#845356');
    panel(a,b,top-1,top,night?'#19293e':'#8d6559');
    for(let j=0;j<2;j++){
      const u=a+(b-a)*(.12+.46*j);
      panel(u,u+.12,top-5,top-2,night&&noise(i,j)>.33?'#ffd982':'#426074');
    }
  }
  for(let j=0;j<span*10;j++){
    const a=start+j*.10, b=Math.min(end,a+.11),h=bottom+1+Math.round(noise(j,span)*4);
    panel(a,b,bottom,h,night?'#1b3441':'#497760');
    pixel(ctx,...screen(a,h),2,1,night?'#5f8195':j%2?'#a6b964':'#6f9654');
    if(j%7===2)pixel(ctx,...screen(a,bottom+height*.79),2,1,night?'#bce7ff':'#fffee8');
  }
  const columns=span>2.4?3:2;
  for(let j=0;j<columns;j++){
    const x=start+span*j/columns;
    line(ctx,screen(x+.12,bottom+height*.59),screen(x+.43,bottom+height-.8),night?'#b4e5ff5c':'#fffee393');
    if(j){
      panel(x-.07,x+.08,bottom,bottom+height,'#614e47',.08);
      panel(x-.065,x+.005,bottom,bottom+height,'#f6dfae',.09);
    }
  }
  panel(start,end,bottom+height*.5-1,bottom+height*.5+1,'#675444',.09);
  panel(start,end,bottom+height*.5,bottom+height*.5+1,'#f4dbaf',.10);
  panel(start-.15,end+.17,bottom-3,bottom,'#936043',.17);
  panel(start-.15,end+.17,bottom-1,bottom,'#f7ce86',.18);
  for(const a of [start-.14,end-.14]){
    panel(a,a+.20,bottom+.5,bottom+height+2,'#874f3a',.18);
    panel(a+.05,a+.11,bottom+1,bottom+height+2,'#f6c991',.2);
  }
  if(drapes){
    const screen=(a,z)=>side==='y'?iso(a,.25,z):iso(.25,a,z);
    panel(start-.26,end+.26,bottom+height+2,bottom+height+4,'#6c5847',.23);
    for(const [a,dir] of [[start,1],[end,-1]]){
      const shape=[screen(a-dir*.08,bottom+height+2),screen(a+dir*.52,bottom+height+2),screen(a+dir*.2,bottom+9),screen(a+dir*.37,bottom-2),screen(a-dir*.1,bottom-2)];
      poly(ctx,shape,'#b96d50');
      line(ctx,screen(a+dir*.3,bottom+height),screen(a+dir*.09,bottom+9),'#d89269');
      line(ctx,screen(a+dir*.1,bottom+height),screen(a,bottom+11),'#9a5f4b');
      line(ctx,screen(a-dir*.06,bottom+9),screen(a+dir*.23,bottom+9),'#d3b07b');
      for(let zz=bottom+14;zz<bottom+height;zz+=4)pixel(ctx,...screen(a+dir*.12,zz),2,1,'#efd19a');
    }
  }
}
function framed(ctx,side,start,width,bottom,height,variant) {
  const p=(a,b,lo,hi,color)=>face(ctx,side,.12,a,b,lo,hi,color);
  p(start,start+width,bottom,bottom+height,'#695846');
  p(start+.065,start+width-.065,bottom+1,bottom+height-1,'#ece0b9');
  if(variant==='calendar'){
    p(start+.12,start+width-.12,bottom+height-5,bottom+height-2,'#aa5c4a');
    for(let a=start+.19;a<start+width-.15;a+=.26)for(let h=bottom+3;h<bottom+height-6;h+=3)p(a,a+.09,h,h+1,'#9c957b');
  }else{
    const at=a=>side==='x'?iso(.14,a,bottom+height-2):iso(a,.14,bottom+height-2);
    if(paintPrint(ctx,side==='x'?1:5,at(start+.13),at(start+width-.13),height-4))return;
    p(start+.14,start+width-.14,bottom+3,bottom+height-3,'#b4b99a');
    for(let a=start+.16;a<start+width-.2;a+=.15)p(a,a+.15,bottom+3,bottom+4+noise(a,3)*5,'#7f967b');
    p(start+width*.58,start+width*.72,bottom+height-7,bottom+height-5,'#f1d292');
  }
}

function pictureRail(ctx,side,start,len,z) {
  const q=(a,h,p=.18)=>side==='x'?iso(p,a,h):iso(a,p,h);
  for(let i=0;i<Math.floor(len/.61);i++){
    const a=start+i*.59,h=6+Math.floor(noise(i,12)*5);
    face(ctx,side,.1,a,a+.47,z,z+h,'#695843');
    face(ctx,side,.12,a+.045,a+.427,z+1,z+h-1,i%2?'#cbbca0':'#9dada2');
    const [u,v]=q(a+.21,z+h*.63);
    pixel(ctx,u-1,v-1,2,2,i%2?'#b28568':'#e2c897');pixel(ctx,u-2,v+1,4,2,i%2?'#697b75':'#99795c');
  }
  if(side==='x')box(ctx,.01,start-.08,.33,len+.16,z-3,z,darkwood);
  else box(ctx,start-.08,.01,len+.16,.33,z-3,z,darkwood);
}

function wallServices(ctx,id,w,d) {
  for(const [side,len] of [['x',d],['y',w]]){
    for(const off of [.21,.58,.92]){
      const a=len*off;
      face(ctx,side,.10,a,a+.31,6,10,'#817d66');face(ctx,side,.12,a+.025,a+.285,6.5,9.5,'#d5c9a8');
      for(const n of [.08,.19])face(ctx,side,.135,a+n,a+n+.035,7.7,8.95,'#746c58');
    }
    for(let j=0;j<Math.floor(len/1.6);j++){
      const a=.38+j*1.58;
      face(ctx,side,.065,a,a+.10,2,2.9,'#a98e6e');
      face(ctx,side,.065,a+.12,a+.32,2.5,3.1,'#b19475');}
  }
  if(id==='home'){
    pictureRail(ctx,'y',.68,2.97,30);pictureRail(ctx,'x',.63,1.47,34);
    // Books, a postcard and a trailing houseplant above the headboard.
    box(ctx,3.77,.02,2.83,.47,35,37,darkwood);
    for(let i=0;i<7;i++)box(ctx,3.91+i*.13,.11,.1,.28,37,42+(i%3)*2,[bookColors[i],bookColors[i],'#d5bf99']);
    pot(ctx,5.81,.21,37,.58);
    for(let i=0;i<6;i++){const [a,b]=iso(5.93+i*.036,.52,35-i*2);pixel(ctx,a,b,2,3,i%2?'#819667':'#6e865c');}
    const [c,d0]=iso(10.93,.17,38);oval(ctx,10.93,.17,38,5,5,'#967652');oval(ctx,10.93,.17,38,4,4,'#e2d3ad');
    line(ctx,[c,d0],[c+2,d0-2],'#63705e');line(ctx,[c,d0],[c,d0-3],'#63705e');
  }else if(id==='workshop'){
    const plane=.115;
    face(ctx,'x',plane,1.1,2.48,24,41,'#72664f');face(ctx,'x',plane+.02,1.17,2.41,25,40,'#ad946e');
    for(const [a,z,col] of [[1.29,32,'#cdd2b8'],[1.74,28,'#dfc59d'],[2.03,33,'#c7b7a0']]){
      face(ctx,'x',plane+.04,a,a+.31,z,z+6,col);face(ctx,'x',plane+.06,a+.12,a+.17,z+4,z+5,'#a5614a');}
    box(ctx,2.85,.01,1.94,.48,37,39,['#9eaa92','#718675','#567364']);
    for(let i=0;i<4;i++){const a=3.05+i*.35;box(ctx,a,.10,.23,.24,39,43+(i%2)*2,['#bfab7f',i%2?'#a77959':'#7f8c7e','#776c56']);}
    for(const z of [45,47])stroke(ctx,.1,6.88,z,.1,9.66,z,'#76867b');
    for(let j=0;j<4;j++)face(ctx,'x',.16,7.1+j*.68,7.15+j*.68,44,48,'#4f6b63');
  }else{
    pictureRail(ctx,'y',.47,3.28,43);
    box(ctx,.02,6.2,.39,1.7,37,39,darkwood);pot(ctx,.20,6.59,39,.55);
    book(ctx,.12,7.06,39,.23,.65,'#ae7c5d');
    for(let j=0;j<3;j++)book(ctx,8.11+j*.16,.1,16,.15,.36,bookColors[j]);
  }
}

function roomGround(ctx,id,night) {
  const r=rooms[id], [w,d]=r.frontSize, c=themes[id];
  if(trades[id]){
    tradeArt.shell(ctx,id,{...trades[id],size:r.frontSize},night);
  }else{
  patch(ctx,0,0,w,d,0,id==='workshop'?'#8c9185':'#9b795e');
  if(id==='workshop'){
    for(let x=0;x<w;x++)for(let y=0;y<d;y++){
      patch(ctx,x+.025,y+.035,.965,.956,0,c.floor[Math.floor(noise(x,y)*4)]);
      const n=noise(x+2,y+9);
      if(n>.7)stroke(ctx,x+.16,y+.57,0,x+.34,y+.52,0,'#918e82');
    }
  }else{
    for(let y=0;y<d;y+=.58){
      const h=Math.min(.58,d-y);
      for(let x=-(Math.round(y/.58)%3)*.82;x<w;x+=2.47){
        const l=Math.max(x,0), end=Math.min(w,x+2.47);
        patch(ctx,l+.023,y+.02,Math.max(0,end-l-.025),Math.max(0,h-.03),0,c.floor[Math.floor(noise(x,y)*4)]);
        if(end-l>.6){
          stroke(ctx,l+.08,y+.055,0,end-.06,y+.055,0,'#f9db9759');
          for(let i=0;i<4;i++){
            const a=l+.06+noise(y,i+x)*(end-l)*.62,b=y+(.17+noise(x,i+y)*.68)*h;
            stroke(ctx,a,b,0,a+(end-l)*.27,b,0,i%2?'#7244313e':'#ffdc9643');
          }
          if(noise(y,x)>.4)pixel(ctx,...iso(l+.14,y+h*.74),1,1,'#895b44');
        }
      }
    }
  }
  const h=54;
  face(ctx,'x',0,0,d,0,h,c.side);face(ctx,'y',0,0,w,0,h,c.wall);
  for(const [side,len] of [['x',d],['y',w]]){
    face(ctx,side,.01,0,len,0,13,c.board);
    face(ctx,side,.03,0,len,12,15,c.rail);
    face(ctx,side,.04,0,len,0,3,c.trim);
    for(let a=.3;a<len;a+=.58)face(ctx,side,.06,a,a+.045,3,12,c.rail);
    face(ctx,side,-.005,0,len,h-2,h+1,c.trim);
    face(ctx,side,.02,0,len,h-3,h-2,'#e8d8b4');
    if(id==='home')for(let a=.25;a<len;a+=.55){
      for(let z=20;z<53;z+=9) {
        const s=a+((z%2)*.14);
        face(ctx,side,.01,s,s+.065,z,z+1.4,side==='x'?'#bc9678':'#d8b48e');
      }
    }
  }
  if(id==='home'){
    for(const opening of windows.home)drawWindow(ctx,...opening,night,true);
    framed(ctx,'x',2.44,1.27,29,14,'art');framed(ctx,'y',2.41,1.28,32,12,'art');
    for(let j=0;j<3;j++)for(let i=0;i<9;i++){
      const a=5.38+i*.39;
      face(ctx,'x',.07,a,a+.365,15+j*4,18.5+j*4,['#b1b9a0','#c6c4a4','#bac1a6'][(i+j*2)%3]);
    }
    // Spice ledge over the kitchen and a pair of coats at the threshold.
    box(ctx,.03,6.36,.5,2.0,32,35,darkwood);
    for(let i=0;i<2;i++){
      stroke(ctx,.09,6.64+i*1.37,25,.46,6.64+i*1.37,32,'#675f52');
      stroke(ctx,.09,6.64+i*1.37,25,.09,6.64+i*1.37,32,'#806e56');
    }
    for(let i=0;i<4;i++){
      const a=6.68+i*.022;oval(ctx,.28,a,35+i*1.2,5,1,i%2?'#f1dcb1':'#a8b4a5');
    }
    mug(ctx,.26,7.15,35,'#6c8f8b');mug(ctx,.26,7.43,35,'#d4b58a');
    for(let i=0;i<5;i++){
      const a=7.63+i*.14;
      box(ctx,.13,a,.15,.12,35,38+(i%2),['#dac398',['#a9654b','#78958c','#bc9a67'][i%3],'#827256']);
      box(ctx,.115,a-.01,.17,.14,38+(i%2),39+(i%2),darkwood);
    }
    face(ctx,'y',.06,10.67,11.04,9,14,'#b38e70');face(ctx,'y',.085,10.72,10.99,10,13,'#dbc5a0');
    const cable=(x,z)=>iso(x,.13,z);
    line(ctx,cable(10.85,11),cable(10.85,5),'#746756');
    line(ctx,cable(10.85,5),cable(10.59,4),'#746756');line(ctx,cable(10.59,4),cable(9.81,5),'#746756');
    face(ctx,'x',.08,8.25,9.66,25,28,'#8a6c53');
    for(let i=0;i<2;i++){
      const a=8.52+i*.67, p=(dy,z)=>iso(.16,a+dy,z);
      const col=i?'#868b67':'#a16e59',dark=i?'#70765a':'#8c5e51';
      poly(ctx,[p(0,25),p(.32,22),p(.43,15),p(.29,15),p(.27,8),p(-.15,8),p(-.17,16),p(-.28,14),p(-.31,16),p(-.22,22)],col);
      line(ctx,p(.03,23),p(.06,10),dark);pixel(ctx,...p(-.02,26),2,1,'#c3a778');
    }
    floorRug(ctx,4.18,3.37,4.45,3.75,c.rug);
    // A hat and reusable shopping bag hang between the bed and the kitchen.
    face(ctx,'x',.10,4.0,5.18,25,27,'#805f4b');
    const [hx,hy]=iso(.19,4.22,25);
    oval(ctx,.19,4.22,22,6,2,'#b59666');pixel(ctx,hx-3,hy-1,6,4,'#c9ab78');
    const [bx,by]=iso(.19,4.83,24);
    line(ctx,[bx-3,by+4],[bx,by-1],'#94745a');line(ctx,[bx,by-1],[bx+3,by+4],'#94745a');
    poly(ctx,[[bx-4,by+3],[bx+4,by+3],[bx+5,by+10],[bx-5,by+10]],'#8a9b80');pixel(ctx,bx-4,by+7,8,1,'#c8b995');
    for(const x of [6.62,10.83]){const [a,b]=iso(x,.19,32);pixel(ctx,a-2,b-7,4,2,'#735e48');line(ctx,[a,b-5],[a+2,b-1],'#76654f');
      poly(ctx,[[a-3,b+2],[a+6,b+2],[a+3,b-2],[a,b-2]],'#b39061');pixel(ctx,a-2,b+3,6,1,'#e4c493');}
  }else if(id==='workshop'){
    drawWindow(ctx,...windows.workshop[0],night);
    face(ctx,'y',.08,5.14,10.74,20,42,'#7c7260');
    face(ctx,'y',.09,5.22,10.66,21,41,'#bf9e72');
    for(let a=5.32;a<10.66;a+=.26)for(let z=22;z<41;z+=4)face(ctx,'y',.1,a,a+.065,z,z+1,'#8d785b');
    for(let i=0;i<10;i++){
      const a=5.53+i*.49, at=(u,z)=>iso(u,.18,z), z=32+(i%3)*2, col=i%2?'#525f5b':'#889893';
      line(ctx,at(a,z-9),at(a+.12,z),col);line(ctx,at(a+.12,z),at(a+.03,z+3),col);
      line(ctx,at(a+.12,z),at(a+.25,z+2),col);line(ctx,at(a+.02,z-5),at(a,z-9),i%2?'#ab5d48':'#586c70');
    }
    // A saw, pliers, tape measure and square cast distinct silhouettes on the pegboard.
    const tool=(a,h)=>iso(a,.23,h);
    poly(ctx,[tool(5.42,34),tool(5.76,35),tool(6.34,24),tool(6.19,22)],'#82928b');
    line(ctx,tool(5.40,35),tool(5.68,36),'#714b3d');line(ctx,tool(5.66,36),tool(5.79,34),'#9a694a');
    for(let i=0;i<5;i++)pixel(ctx,...tool(5.68+i*.10,31-i*1.5),2,1,'#bac1a6');
    line(ctx,tool(7.18,36),tool(6.99,31),'#59635b');line(ctx,tool(7.32,36),tool(7.40,31),'#59635b');
    line(ctx,tool(7.0,30),tool(6.89,25),'#a25e48');line(ctx,tool(7.42,30),tool(7.55,25),'#ab694d');
    const [ma,mb]=tool(8.3,31);pixel(ctx,ma-3,mb-2,6,5,'#c7a75f');pixel(ctx,ma-2,mb-1,3,2,'#e9bf73');
    stroke(ctx,8.46,.23,29,8.69,.23,24,'#66716b');
    stroke(ctx,9.35,.23,36,9.35,.23,25,'#576d67');stroke(ctx,9.35,.23,25,9.96,.23,25,'#637d73');
    stroke(ctx,9.40,.23,34,9.90,.23,26,'#a2ab93');
    face(ctx,'y',.16,.58,2.48,26,43,'#65736a');face(ctx,'y',.18,.65,2.39,27,42,'#8d9c87');
    face(ctx,'y',.21,1.45,1.53,27,42,'#52695e');for(const a of [1.27,1.70])face(ctx,'y',.24,a,a+.10,32,35,'#c7b78b');
    for(const a of [5.05,10.88]){
      stroke(ctx,a,.05,51,a,.08,47,'#58655d');stroke(ctx,a,.08,47,a,.65,44,'#637167');
      const [u,v]=iso(a,.65,42);poly(ctx,[[u-6,v+2],[u+6,v+2],[u+4,v-2],[u,v-4],[u-3,v-2]],'#627c6e');pixel(ctx,u-5,v+2,10,2,'#e0c48c');
    }
    for(let i=0;i<24;i++){const a=5.8+noise(i,4)*5,b=2.4+noise(i,5)*1.25;stroke(ctx,a,b,0,a+.07+noise(i,2)*.12,b+.04,0,'#858b7959');}
    framed(ctx,'y',2.64,1.43,26,17,'calendar');
    face(ctx,'x',.07,7.39,8.43,20,35,'#56685f');face(ctx,'x',.085,7.48,8.36,21,34,'#879487');
    face(ctx,'x',.09,7.64,8.16,28,32,'#c39c60');face(ctx,'x',.11,7.83,7.99,23,26,'#57645a');
    for(const z of [36,38])stroke(ctx,.09,7.9,z,.09,9.65,z,'#718279');
    stroke(ctx,.09,9.65,38,.09,9.65,9,'#6a7d73');stroke(ctx,.09,9.71,38,.09,9.71,9,'#b3b9a8');
    floorRug(ctx,5.35,2.75,3.55,1.46,c.rug);
  }else{
    for(const opening of windows.reading)drawWindow(ctx,...opening,night);
    framed(ctx,'x',1.05,1.5,32,15,'art');framed(ctx,'y',4.55,1.44,38,13,'art');
    face(ctx,'x',.08,5.86,6.99,19,39,'#886d52');face(ctx,'x',.1,5.94,6.91,20,38,'#b29973');
    for(let i=0;i<3;i++){
      const a=6.02+i*.2,z=22+i*4;
      face(ctx,'x',.13,a,a+.36,z,z+8,'#e4d7ad');face(ctx,'x',.16,a+.1,a+.29,z+6,z+7,'#ae7151');
      face(ctx,'x',.16,a+.08,a+.31,z+3,z+4,'#ab9e7f');
    }
    floorRug(ctx,5.72,3.65,5.53,5.62,c.rug);
    const [ca,cb]=iso(.13,5.88,42);
    oval(ctx,.13,5.88,42,6,6,'#6f654f');oval(ctx,.13,5.88,42,5,5,'#e0ce9f');line(ctx,[ca,cb],[ca+3,cb-2],'#5e624f');line(ctx,[ca,cb],[ca-1,cb-3],'#5e624f');
    for(let i=0;i<2;i++){const x=7.78+i*.61;face(ctx,'y',.09,x,x+.48,23+i,35+i,'#9f835d');face(ctx,'y',.12,x+.05,x+.43,24+i,34+i,i?'#cebd98':'#d3c9ab');}
  }
  wallServices(ctx,id,w,d);
  }
  for(const [side,len] of [['x',d],['y',w]]){
    const tall=trades[id]?55:54;
    const rail=(z,col)=>face(ctx,side,.09,0,len,z,z+1,col);
    rail(tall,'#f3d39e');rail(tall-1,'#af784d');rail(tall-4,'#4e303a8f');
    rail(1,'#422b3269');rail(3,'#ffdaa167');
    for(let a=.21;a<len;a+=.48)face(ctx,side,.10,a,a+.08,tall-3,tall-1,'#f7c77f8a');
    for(const a of [0,len-.16]){
      face(ctx,side,.14,a,a+.16,0,tall,'#604239');
      face(ctx,side,.17,a+.035,a+.092,1,tall,'#c68859');
      for(const z of [2,15,tall-3])face(ctx,side,.17,a,a+.16,z,z+1.7,'#dcab5d');
    }
  }
  const mx=r.features[0].x-1.02;
  floorRug(ctx,mx,d-1.14,2.04,.8,['#877a60','#d2b68a','#7d674f']);
  // Two brass strips mark the open threshold in the cutaway wall.
  patch(ctx,mx,d-.16,2.04,.12,.2,'#ead4a4');
}

function tabletop(ctx,x,y,w,d,top,col=timber) {
  for(const a of [x+.08,x+w-.22])for(const b of [y+.09,y+d-.23]){
    box(ctx,a,b,.15,.15,0,top-3,darkwood);
  }
  box(ctx,x+.08,y+.08,w-.16,d-.16,top-6,top-3,col);
  box(ctx,x,y,w,d,top-3,top,col);
  for(let u=.16;u<d-.04;u+=.21){
    const a=x+noise(u,2)*w*.4;
    stroke(ctx,a,y+u,top,a+w*.58,y+u,top,'#512a3364');
  }
  stroke(ctx,x+w,y,top-3,x+w,y+d,top-3,'#402331');
  stroke(ctx,x,y+d,top-3,x+w,y+d,top-3,'#532f2c');
  stroke(ctx,x,y+d,top,x+w,y+d,top,'#d7b58a');
}
function book(ctx,x,y,z,w,d,color,open=false) {
  if(open){
    patch(ctx,x,y,w,d,z,color);
    patch(ctx,x+.025,y+.035,w-.05,d-.065,z+1,'#e4d7ae');
    stroke(ctx,x+w*.5,y+.03,z+1,x+w*.5,y+d-.04,z+1,'#968a71');
    for(let i=0;i<3;i++){
      const b=y+.13+i*d*.22;
      stroke(ctx,x+.07,b,z+1,x+w*.4,b,z+1,'#b3a78a');
      stroke(ctx,x+w*.58,b,z+1,x+w*.88,b,z+1,'#b3a78a');
    }
  }else{
    box(ctx,x,y,w,d,z,z+2,[color,'#d5c49e',color]);
    patch(ctx,x+.04,y+.03,w-.08,Math.max(.07,d*.22),z+2,'#c9af80');
  }
}
function mug(ctx,x,y,z,c='#b87b59') {
  const a=iso(x,y,z);
  pixel(ctx,a[0]-2,a[1]-4,4,4,c);pixel(ctx,a[0]+2,a[1]-3,2,2,c);
  pixel(ctx,a[0]-1,a[1]-4,2,1,'#5d5143');pixel(ctx,a[0]-2,a[1]-3,1,2,'#ead5a5');
}
function pot(ctx,x,y,z,size=1) {
  const [px,py]=iso(x,y,z);
  const potsize=Math.round(5*size);
  pixel(ctx,px-potsize+1,py-6*size,potsize*2-2,6*size,'#ad7353');
  pixel(ctx,px-potsize,py-7*size,potsize*2,2*size,'#d19769');
  const colors=['#495e54','#62775e','#75916b','#91a477','#aab683'];
  for(let j=0;j<10;j++){
    const dx=Math.round((noise(j,3)-.48)*14*size),dy=Math.round((6+noise(j,4)*12)*size);
    line(ctx,[px,py-6*size],[px+dx,py-dy],colors[j%3]);
    const lx=px+dx,ly=py-dy, dir=dx<0?-1:1;
    poly(ctx,[[lx-2,ly+1],[lx-2,ly-2],[lx+dir*4,ly-6],[lx+3,ly-1],[lx+1,ly+2]],colors[2+j%3]);
    line(ctx,[lx,ly],[lx+dir*2,ly-3],colors[(j+2)%5]);
  }
}
function drawer(ctx,side,plane,a,b,z,h) {
  face(ctx,side,plane,a,b,z,z+h,'#775d4b');
  face(ctx,side,plane+.015,a+.045,b-.045,z+1,z+h-1,'#ad8865');
  face(ctx,side,plane+.035,(a+b)/2-.11,(a+b)/2+.11,z+h/2,z+h/2+1.4,'#594d41');
}
function shelves(ctx,x,y,w,d,z,side,library) {
  const norm=side==='y', len=norm?w:d, plane=norm?y+d:x+w;
  const end=norm?x+w:y+d, start=end-len;
  box(ctx,x,y,w,d,0,z,darkwood);
  const count=z>32?4:library?3:2;
  for(let row=0;row<count;row++){
    const step=(z-4)/count,low=3+row*step,high=low+step-1;
    face(ctx,side,plane+.015,start+.17,end-.17,low,high,'#382633');
    for(let k=0,t=start+.2;t<end-.28;k++){
      const width=.12+noise(k,row+start)*.13, top=low+3+Math.floor(noise(k+4,row+9)*(step-3));
      if(k%6===3){
        const a=(u,h)=>side==='y'?iso(u,plane+.035,h):iso(plane+.035,u,h);
        poly(ctx,[a(t,low),a(t+width,low),a(t+width+.17,top),a(t+.17,top)],bookColors[(k+row*3)%bookColors.length]); t+=.13;
      }else face(ctx,side,plane+.025,t,t+width,low,top,bookColors[(k+row*3)%bookColors.length]);
      if(k%3!==2)face(ctx,side,plane+.04,t,t+width,low+2,low+3,'#cbb794');
      if(k%4===1)face(ctx,side,plane+.04,t+.04,t+.09,low+4,top,'#e0bb8c');
      t+=width+.043;
      if(k===5)t+=.13;
    }
    face(ctx,side,plane+.08,start,end,low-1,low,'#e9ad64');
    face(ctx,side,plane+.085,start,end,low-2,low-1,'#613425');
  }
  face(ctx,side,plane+.085,start+.07,start+.13,2,z-1,'#c6a27a');
  face(ctx,side,plane+.085,end-.16,end-.10,2,z-1,'#a48662');
  const endSide=norm?'x':'y',at=norm?x+w:y+d,off=norm?y:x;
  face(ctx,endSide,at+.03,off+.11,plane-.09,3,z-2,'#3d2231');
  face(ctx,endSide,at+.05,off+.17,plane-.14,4,z-3,'#7c472c');
  for(let a=off+.19;a<plane-.19;a+=.14){
    const top=z*(.5+noise(a,3)*.35);
    face(ctx,endSide,at+.06,a,a+.04,5,top,'#c4894f82');
  }
  box(ctx,x-.055,y-.04,w+.11,d+.11,z-1,z+1,['#aa6d3e','#6f3922','#4f2923']);
  if(library){
    for(let k=0;k<3;k++)
      book(ctx,x+.35+k*.42,y+.25,z,.44,.36,bookColors[k+2]);
  }
}
function chair(ctx,x,y,w,d,green) {
  const fabric=green?['#89a192','#758c7b','#617767']:['#cf997c','#af775f','#925c50'];
  for(const a of [x+.12,x+w-.28])for(const b of [y+.15,y+d-.3])box(ctx,a,b,.15,.15,0,4,darkwood);
  box(ctx,x,y,w,d,4,9,fabric);
  box(ctx,x+.04,y+.02,w-.08,.28,8,21,fabric);
  box(ctx,x+.21,y+.28,w-.42,d-.41,9,12,[green?'#a7afa0':'#d9a286',fabric[1],fabric[2]]);
  box(ctx,x,y+.27,.22,d-.34,8,15,fabric);box(ctx,x+w-.22,y+.27,.22,d-.34,8,15,fabric);
  for(let i=0;i<3;i++)stroke(ctx,x+.35+i*.29,y+.28,17,x+.39+i*.29,y+.28,17,fabric[2]);
}
function furnish(ctx,item,id,lamp,frame) {
  const [kind,x,y,w,d]=item, cx=x+w/2,cy=y+d/2;
  switch(kind){
    case 'couch':{
      const olive=['#9aa786','#7b8e72','#66785e'];
      for(const a of [x+.16,x+w-.31])for(const b of [y+.19,y+d-.29])box(ctx,a,b,.15,.13,0,4,darkwood);
      box(ctx,x,y,w,d,4,9,olive);box(ctx,x+.04,y+.04,w-.08,.31,8,20,olive);
      for(let i=0;i<2;i++){
        const a=x+.23+i*(w-.46)/2;box(ctx,a,y+.32,(w-.49)/2,d-.42,9,12,['#a8b296','#8c9b7e','#6a7b64']);
        stroke(ctx,a+.04,y+d-.13,11,a+(w-.49)/2-.08,y+d-.13,11,'#cad1a7');
      }
      for(const a of [x,x+w-.22])box(ctx,a,y+.27,.22,d-.34,8,15,olive);
      box(ctx,x+w-.91,y+.09,.53,.37,12,20,['#d7af82','#bb8a68','#996f54']);
      patch(ctx,x+.39,y+.14,.46,.29,20.1,'#d4bf93');
      face(ctx,'y',y+.36,x+.39,x+.85,12,20,'#cdb789');
      for(let z=13;z<20;z+=3)face(ctx,'y',y+.37,x+.39,x+.85,z,z+1,'#a4785e');
      break;
    }
    case 'lowTeaTable':{
      tabletop(ctx,x,y,w,d,7,['#ac6741','#80402a','#583127']);
      book(ctx,x+.12,y+.15,7,.65,.45,'#267378');book(ctx,x+.16,y+.13,9,.49,.38,'#ac4834');
      stroke(ctx,x+.24,y+.32,11,x+.51,y+.32,11,'#ffd88f');
      oval(ctx,x+w-.35,cy,7,4,2,'#582327');oval(ctx,x+w-.35,cy,8,4,2,'#f7dfa5');
      mug(ctx,x+w-.35,cy,8,'#34615b');break;
    }
    case 'nightstand':{
      box(ctx,x,y,w,d,0,10,timber);drawer(ctx,'y',y+d+.015,x+.08,x+w-.08,3,5);
      const [a,b]=iso(cx,cy,16);oval(ctx,cx,cy,10,3,1,'#695f4d');pixel(ctx,a-1,b,2,6,'#836e52');
      poly(ctx,[[a-5,b],[a+5,b],[a+3,b-5],[a-3,b-5]],'#e0c898');pixel(ctx,a-5,b,11,1,'#c7a678');
      book(ctx,x+.05,y+.57,10,.35,.25,'#9f785e');break;
    }
    case 'needleBasket':{
      const [a,b]=iso(cx,cy,8);
      for(let z=0;z<8;z++)oval(ctx,cx,cy,z,7+Math.floor(z/3),3,z%2?'#b67c42':'#5f3827');
      oval(ctx,cx,cy,7,7,3,'#522332');
      for(let n=0;n<3;n++){
        const x0=a-5+n*5,y0=b-(n%2)*2;
        pixel(ctx,x0-2,y0-1,5,4,['#af3632','#2b7569','#eca132'][n]);
        pixel(ctx,x0-1,y0-2,3,1,'#ffe7af');pixel(ctx,x0-2,y0,2,1,'#ffcf9f');
        line(ctx,[x0+2,y0],[x0-1,y0+2],'#ffd1956e');
      }
      line(ctx,[a-7,b],[a-4,b-7],'#6c3c2c');line(ctx,[a-4,b-7],[a+3,b-7],'#824724');
      line(ctx,[a+3,b-7],[a+7,b],'#ce8139');line(ctx,[a+4,b],[a+8,b-9],'#ffe3ae');
      pixel(ctx,a+8,b-9,2,2,'#9c3232');break;
    }
    case 'portableRadio':{
      tabletop(ctx,x,y,w,d,8);box(ctx,x+.18,y+.16,w-.32,d-.28,8,15,['#b3875d','#9b6b4c','#78533f']);
      const plane=y+d-.10;
      for(let n=0;n<5;n++)face(ctx,'y',plane,x+.24+n*.08,x+.27+n*.08,9,13,'#d2a879');
      face(ctx,'y',plane,x+.75,x+.89,11,14,'#647c72');
      stroke(ctx,x+.26,y+.18,15,x+.11,y+.1,21,'#6d7064');break;
    }
    case 'viseCart':{
      for(const a of [x+.1,x+w-.13])for(const b of [y+.1,y+d-.14]){oval(ctx,a,b,2,2,2,'#414e49');box(ctx,a,b,.1,.1,2,11,['#a0ab99','#74867a','#5b7068']);}
      box(ctx,x,y,w,d,4,6,['#94a18b','#718579','#5d7167']);box(ctx,x,y,w,d,11,13,['#b09470','#8c7158','#755a47']);
      oval(ctx,cx,cy,13,5,2,'#526e65');box(ctx,cx-.32,cy-.19,.61,.41,13,18,['#8fa097','#637f78','#4e6966']);
      for(const a of [cx-.28,cx+.12])box(ctx,a,cy-.23,.17,.50,18,20,['#bac1ac','#84938a','#647970']);
      stroke(ctx,cx+.31,cy+.11,16,cx+.61,cy+.11,16,'#b1b4a4');stroke(ctx,cx+.62,cy+.11,13,cx+.62,cy+.11,19,'#5b6c64');
      book(ctx,x+.15,y+.15,6,.54,.32,'#98785e');break;
    }
    case 'partsBin':{
      box(ctx,x,y,w,d,0,8,['#a59a79','#7c8a77','#667968']);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        const a=x+.09+i*(w-.1)/3,b=y+.07+j*d*.46;
        patch(ctx,a,b,(w-.22)/3,d*.36,8.2,'#5b6557');
        for(let k=0;k<3;k++){const [u,v]=iso(a+.07+k*.11,b+.09+noise(k,i)*.14,8.4);pixel(ctx,u,v,2,1,k===0?'#d2af70':'#a8ad9a');}
      }break;
    }
    case 'rolledCords':{
      for(let i=0;i<5;i++){oval(ctx,cx,cy,2+i,6,2,'#5b675d');oval(ctx,cx,cy,3+i,3,1,'#829183');}
      stroke(ctx,cx,cy,5,x+w+.08,cy,2,'#5b675d');break;
    }
    case 'mapStand':{
      tabletop(ctx,x,y,w,d,13,darkwood);book(ctx,x+.12,y+.1,13,w-.25,d-.2,'#987d57',true);
      stroke(ctx,x+.21,y+.26,15,x+.53,y+.44,15,'#68938a');stroke(ctx,x+.53,y+.44,15,x+1.12,y+.42,15,'#68938a');
      for(let i=0;i<3;i++)pixel(ctx,...iso(x+.29+i*.31,y+.37,15),2,2,'#b57656');
      break;
    }
    case 'bookBin':{
      box(ctx,x,y,w,d,0,6,timber);
      for(let i=0;i<5;i++){const a=x+.08+i*.16;box(ctx,a,y+.12,.12,d-.24,5,8+(i%3),[bookColors[i],bookColors[i],'#d2be98']);}
      break;
    }
    case 'bed': {
      box(ctx,x,y,w,d,0,6,darkwood);box(ctx,x,y,w,.22,6,18,timber);
      box(ctx,x+.12,y+.19,w-.24,d-.27,6,10,['#f2dfaa','#d6c396','#b0a184']);
      box(ctx,x+.34,y+.28,1.2,.74,10,13,['#f5e6bd','#d4c5a0','#b5b295']);
      box(ctx,x+1.85,y+.28,1.14,.7,10,13,['#f1deb6','#d6c39d','#afa58a']);
      box(ctx,x+.05,y+1.22,w-.1,d-1.24,6,11,['#a36754','#945847','#875546']);
      const quilt=['#b97762','#cc9a72','#7c9383','#d7ad7d','#c4906f','#a7ad87'];
      for(let i=0;i<5;i++)for(let j=0;j<4;j++){
        const a=x+.11+i*(w-.22)/5,b=y+1.26+j*(d-1.32)/4;
        patch(ctx,a,b,(w-.22)/5-.045,(d-1.32)/4-.04,11.2,quilt[(i*3+j*2)%6]);
        stroke(ctx,a+.1,b+.17,11.6,a+.18,b+.17,11.6,'#dabb90');
      }
      patch(ctx,x+.04,y+1.14,w-.08,.28,12,'#e0bea1');
      break;
    }
    case 'desk': {
      tabletop(ctx,x,y,w,d,13);
      box(ctx,x+.1,y+.15,.87,d-.36,0,10,timber);
      drawer(ctx,'y',y+d-.2,x+.12,x+.91,2,6);
      book(ctx,x+.98,y+.45,13,.85,.57,'#bc9a75',true);
      mug(ctx,x+.48,y+.67,13,'#768f8c');
      for(let i=0;i<3;i++){
        const [a,b]=iso(x+1.83+i*.16,y+.31,13);pixel(ctx,a-1,b-3,3,4,['#ad6f5e','#d9ba7f','#718b83'][i]);pixel(ctx,a-2,b-4,5,1,'#734e43');
      }
      const lx=x+w-.62, ly=y+.52;
      if(lamp){
        ctx.globalAlpha=.36;oval(ctx,lx-.1,ly+.22,13,15,6,'#ffe9a2');ctx.globalAlpha=1;
      }
      const [a,b]=iso(lx,ly,26);
      oval(ctx,lx,ly,13,5,2,'#4d6456');oval(ctx,lx,ly,14,3,1,'#a19a65');
      line(ctx,[a+1,b+11],[a+4,b+7],'#796e4c');line(ctx,[a+4,b+7],[a+1,b-2],'#8a7b50');
      poly(ctx,[[a-8,b+2],[a+5,b+2],[a+3,b-5],[a-2,b-6],[a-6,b-3]],'#5d7260');
      poly(ctx,[[a-7,b],[a+4,b],[a+2,b-4],[a-2,b-5],[a-5,b-3]],lamp?'#e1bb70':'#9eaa7c');
      pixel(ctx,a-8,b+1,14,2,lamp?'#ffdf8d':'#78836b');pixel(ctx,a-5,b-3,4,1,'#d7d59d');
      line(ctx,[a+5,b+12],[a+11,b+13],'#77654e');line(ctx,[a+11,b+13],[a+16,b+11],'#77654e');
      break;
    }
    case 'kitchen': {
      box(ctx,x,y,w,d,0,15,['#d7ceac','#a1a591','#8e9d8b']);
      for(let i=0;i<3;i++){
        const a=y+.1+i*(d-.12)/3;
        face(ctx,'x',x+w+.015,a,a+(d-.25)/3,2,12,'#687e75');
        face(ctx,'x',x+w+.023,a+.06,a+(d-.25)/3-.065,3,11,'#9eaf9b');
        face(ctx,'x',x+w+.04,a+.16,a+.34,8,9,'#5d6f64');
      }
      patch(ctx,x+.16,y+.22,.97,.79,15.1,'#839b94');patch(ctx,x+.28,y+.34,.7,.53,15.2,'#667f7e');
      stroke(ctx,x+.14,y+.58,15,x+.14,y+.58,21,'#839290');stroke(ctx,x+.14,y+.58,21,x+.39,y+.58,21,'#adbfac');
      patch(ctx,x+.15,y+2.06,1.05,.94,15.1,'#7b7c69');
      oval(ctx,x+.48,y+2.35,15,3,1,'#464f4c');oval(ctx,x+.86,y+2.65,15,3,1,'#464f4c');
      mug(ctx,x+.54,y+1.45,15,'#aeb9a2');box(ctx,x+.14,y+1.72,.26,.25,15,20,['#d3b57c','#b28c5a','#8f754f']);
      const [kx,ky]=iso(x+.72,y+2.54,15);
      pixel(ctx,kx-3,ky-10,6,1,'#626b60');pixel(ctx,kx-4,ky-9,1,4,'#626b60');pixel(ctx,kx+3,ky-9,1,4,'#626b60');
      oval(ctx,x+.72,y+2.54,18,5,3,'#5d8181');pixel(ctx,kx-3,ky-5,4,2,'#9fb8a6');
      line(ctx,[kx-3,ky-3],[kx-7,ky-6],'#6c8d86');pixel(ctx,kx-7,ky-7,2,2,'#a3b5a1');pixel(ctx,kx-1,ky-7,3,1,'#c7ba89');
      face(ctx,'x',x+w+.06,y+1.24,y+1.88,3,15,'#d6b573');
      for(let a=y+1.32;a<y+1.88;a+=.18)face(ctx,'x',x+w+.08,a,a+.05,4,15,'#ac775d');
      face(ctx,'x',x+w+.085,y+1.24,y+1.88,5,6,'#f0d39c');
      for(let k=0;k<3;k++){const a=y+.94+k*.115;stroke(ctx,x+.22,a,15,x+.52,a,18,'#9aab9b');}
      break;
    }
    case 'plant': pot(ctx,cx,cy,0,1.65);break;
    case 'chair': chair(ctx,x,y,w,d,id==='reading');break;
    case 'reader': {
      chair(ctx,x,y,w,d,true);
      const [px,py]=iso(cx,cy,13);
      const rect=(a,b,ww,hh,c)=>pixel(ctx,px+a,py+b,ww,hh,c);
      rect(-5,0,10,6,'#685a60');rect(3,3,5,6,'#685a60');rect(5,7,7,2,'#594f48');
      rect(-6,-12,12,13,'#a76851');rect(-7,-9,4,10,'#bc7f5f');rect(4,-11,3,8,'#925d4d');
      rect(-4,-19,8,8,'#c39a74');rect(-5,-21,9,5,'#79766b');rect(-6,-19,5,6,'#858379');
      rect(2,-16,3,1,'#5c5146');rect(-4,-12,9,2,'#d1a969');
      rect(-3,-5,11,4,'#b8ad87');rect(-3,-7,5,3,'#e3d4a7');rect(3,-6,5,3,'#eddfb5');
      rect(2,frame?-8:-7,1,5,'#958c70');rect(-5,-5,3,3,'#c99f79');break;
    }
    case 'bootTray':{
      box(ctx,x,y,w,d,0,1,['#6c4638','#482730','#39282b']);
      patch(ctx,x+.05,y+.06,w-.1,d-.12,1,'#97613f');
      for(let i=0;i<2;i++){
        const a=x+.22+i*.45,b=y+.13;
        box(ctx,a,b,.25,.28,1,7,['#391c1d','#b0552a','#6d3422']);
        box(ctx,a,b+.21,.25,.22,1,3,['#a55830','#7b3924','#582d23']);
        stroke(ctx,a,b+.22,6,a+.25,b+.22,6,'#ffc569');
        stroke(ctx,a,b+.33,3,a+.22,b+.33,3,'#e58d42');
      }
      break;
    }
    case 'shelf': {
      shelves(ctx,x,y,w,d,37,'y',false);
      pot(ctx,x+.47,y+.31,37,.7);book(ctx,x+.95,y+.2,37,.63,.38,'#577b76');
      book(ctx,x+.98,y+.2,39,.53,.34,'#ab7158');break;
    }
    case 'library': shelves(ctx,x,y,w,d,35,'y',true);break;
    case 'librarySide': shelves(ctx,x,y,w,d,33,'x',true);break;
    case 'stool': {
      tabletop(ctx,x,y,w,d,7,darkwood);
      if(id==='home'){book(ctx,x+.15,y+.15,7,.64,.45,'#a86b5a');mug(ctx,x+.72,y+.36,7);}
      break;
    }
    case 'hamper': {
      box(ctx,x,y,w,d,0,8,['#bd9c70','#a58361','#8a7157']);
      for(let z=2;z<8;z+=2)face(ctx,'y',y+d+.03,x,x+w,z,z+1,'#c1a57b');
      patch(ctx,x+.12,y+.09,w-.24,d-.19,8,'#80725c');break;
    }
    case 'workbench': {
      tabletop(ctx,x,y,w,d,15);
      box(ctx,x+.23,y+.27,1.0,1.18,0,11,['#919b85','#70877d','#5a746c']);
      box(ctx,x+3.78,y+.26,1.31,.88,1,7,timber);
      const a=x+.64,b=y+.48;
      box(ctx,a,b,1.15,.64,15,25,['#b88264','#ab715a','#7f5a49']);
      face(ctx,'y',b+.65,a+.08,a+1.07,17,23,'#c6aa82');
      for(let k=0;k<6;k++)face(ctx,'y',b+.67,a+.15+k*.105,a+.19+k*.105,18,22,'#8d795e');
      face(ctx,'y',b+.67,a+.84,a+1.03,20,22,'#6d8278');
      stroke(ctx,a+.19,b+.14,24,a+.55,b+.04,35,'#656c60');
      book(ctx,x+2.21,y+.73,15,.88,.52,'#b8a781',true);
      box(ctx,x+3.54,y+.47,.72,.57,15,18,['#71857b','#667366','#59675b']);
      mug(ctx,x+4.81,y+.59,15,'#8a9b86');
      for(let i=0;i<5;i++){const pt=iso(x+3.02+i*.11,y+1.36,15.5);pixel(ctx,pt[0],pt[1],2,1,'#766b58');}
      patch(ctx,x+2.66,y+.22,.75,.72,15.2,'#628474');
      for(let i=0;i<4;i++){const u=x+2.73+i*.13;stroke(ctx,u,y+.3,15.6,u,y+.72,15.6,'#99a18a');}
      const [sa,sb]=iso(x+4.32,y+1.06,15);
      line(ctx,[sa-4,sb-2],[sa+4,sb+2],'#53695d');line(ctx,[sa-4,sb-2],[sa-8,sb-4],'#aab5a6');
      line(ctx,[sa+4,sb+2],[sa+7,sb+4],'#6e6d59');line(ctx,[sa+7,sb+4],[sa+11,sb+3],'#6e6d59');
      for(const i of [0,1,2]){const [u,v]=iso(x+5.08+i*.13,y+.48,15);pixel(ctx,u-1,v-4,2,4,i%2?'#ac7d59':'#788d7d');pixel(ctx,u-1,v-5,2,1,'#625c49');}
      break;
    }
    case 'cabinet': {
      box(ctx,x,y,w,d,0,23,['#8a9e8c','#658076','#587166']);
      for(let a=0;a<2;a++)for(let r=0;r<3;r++)drawer(ctx,'y',y+d+.025,x+.12+a*1.12,x+1.15+a*1.12,2+r*6,5);
      box(ctx,x+.24,y+.3,.66,.58,23,28,['#c7a271','#a78962','#8a755b']);
      box(ctx,x+.98,y+.4,.54,.46,23,26,timber);
      const fx=x+1.78,fy=y+.6, [a,b]=iso(fx,fy,32);
      oval(ctx,fx,fy,23,4,1,'#546759');stroke(ctx,fx,fy,23,fx,fy,31,'#56695b');
      for(let i=0;i<6;i++){
        const angle=i*Math.PI/3+(frame?.52:0);
        line(ctx,[a,b],[a+Math.round(Math.cos(angle)*4),b+Math.round(Math.sin(angle)*4)],'#73877a');
      }
      const ring=[[-3,-5],[2,-5],[5,-2],[5,2],[2,5],[-2,5],[-5,2],[-5,-2],[-3,-5]];
      for(let i=1;i<ring.length;i++)line(ctx,[a+ring[i-1][0],b+ring[i-1][1]],[a+ring[i][0],b+ring[i][1]],'#5a6b5f');
      pixel(ctx,a-1,b-1,3,3,'#a3ac95');break;
    }
    case 'rack': {
      box(ctx,x,y,w,d,0,24,['#94897a','#6d776b','#526b63']);
      for(let i=0;i<5;i++){
        const a=y+.12+i*.55;
        box(ctx,x+.16,a,.58,.47,24,24+3+i%3,['#bd8d63','#9b5b3e','#885344']);
        patch(ctx,x+.35,a,.12,.47,27+i%3,'#e4bd76');
      }
      for(let i=0;i<3;i++)for(let j=0;j<5;j++){
        const a=y+.1+j*.61, z=2+i*7;
        face(ctx,'x',x+w+.01,a,a+.53,z,z+5,'#253734');
        face(ctx,'x',x+w+.03,a+.04,a+.46,z+1,z+5,'#7b9a85');
        face(ctx,'x',x+w+.035,a+.12,a+.4,z+2,z+3,'#ffc769');
      }
      break;
    }
    case 'counter': {
      box(ctx,x,y,w,d,0,13,['#b99976','#39665c','#2d4945']);
      for(let i=0;i<3;i++){
        const a=x+.12+i*w*.32,b=a+w*.28;
        face(ctx,'y',y+d+.02,a,b,2,12,'#20383a');
        face(ctx,'y',y+d+.04,a+.05,b-.05,3,11,'#527365');
        face(ctx,'y',y+d+.05,a+.05,b-.05,3,4,'#d3a95b');
      }
      box(ctx,x-.07,y-.04,w+.14,d+.09,13,16,['#bb8052','#7c3c28','#50302c']);
      for(let a=x+.22;a<x+w-.22;a+=.18)face(ctx,'y',y+d+.11,a,a+.065,14,15,'#f3c575');
      box(ctx,x+.24,y+.4,.63,.53,16,21,['#d5b48b','#b4946f','#9c7d5c']);
      patch(ctx,x+.46,y+.41,.11,.5,21.2,'#e2c99d');
      book(ctx,x+2.26,y+.39,16,.7,.47,'#768982');
      oval(ctx,cx,cy,16,5,2,'#695a46');oval(ctx,cx,cy,18,4,2,'#c5a05d');oval(ctx,cx,cy,20,2,1,'#edce82');
      break;
    }
    case 'crates': {
      box(ctx,x,y,w,d,0,9,timber);box(ctx,x+.12,y+.09,w*.7,d*.8,9,15,['#cbb383','#b49a74','#967c5a']);
      stroke(ctx,x+.1,y+d,1,x+w-.1,y+d,8,'#c5a679');break;
    }
    case 'readingTable': {
      tabletop(ctx,x,y,w,d,14,darkwood);
      book(ctx,x+.41,y+.59,14,1.04,.74,'#b7a486',true);
      book(ctx,x+1.76,y+.29,14,.7,.45,'#975c50');
      book(ctx,x+1.8,y+.29,16,.61,.38,'#6a867b');
      mug(ctx,x+2.42,y+1.05,14,'#c49d74');
      if(frame){const q=iso(x+.45,y+.63,15);pixel(ctx,q[0],q[1]-1,2,1,'#f2e7c9');}break;
    }
    case 'cart': {
      for(const a of [x+.17,x+w-.17])for(const b of [y+.12,y+d-.14])oval(ctx,a,b,1,2,2,'#494e4b');
      box(ctx,x,y,w,d,3,5,timber);box(ctx,x,y,w,d,11,13,timber);
      for(const a of [x+.12,x+w-.12])for(const b of [y+.10,y+d-.12])stroke(ctx,a,b,4,a,b,16,'#69796e');
      book(ctx,x+.18,y+.13,5,.93,.65,'#ba8e5a');book(ctx,x+.22,y+.17,7,.82,.6,'#64827b');
      book(ctx,x+.36,y+.13,13,.9,.64,'#8d5c4d',true);break;
    }
  }
}

const images=new Map();
const paintTools={iso,noise,pixel,line,poly,patch,face,box,stroke,oval,floorRug,drawWindow,framed,tabletop,book,mug,pot,drawer,chair};
const tradeArt=makeTradeArt(paintTools);
const architecture=indoorArt(paintTools);
const floorImages=new Map();
let floorPixels=0;
function areaFloor(key,w,d,paint){
  let art=floorImages.get(key);
  if(art){floorImages.delete(key);floorImages.set(key,art);return art;}
  const canvas=document.createElement('canvas'),ox=Math.ceil(d*16)+3,oy=24;
  canvas.width=ox+Math.ceil(w*16)+4;canvas.height=oy+Math.ceil((w+d)*8)+5;
  const c=canvas.getContext('2d');c.translate(ox-X0,oy-Y0);paint(c);
  art={canvas,x:-ox,y:-oy};floorImages.set(key,art);floorPixels+=canvas.width*canvas.height;
  while(floorPixels>7_200_000&&floorImages.size>1){
    const [oldest,old]=floorImages.entries().next().value;
    floorPixels-=old.canvas.width*old.canvas.height;floorImages.delete(oldest);
  }
  return art;
}
let work,spritePixels=0;
function raster(key,paint) {
  if(images.has(key)){
    const hit=images.get(key);images.delete(key);images.set(key,hit);return hit;
  }
  if(!work) {
    work=document.createElement('canvas'); work.width=W;work.height=H;
  }
  const ctx=work.getContext('2d',{willReadFrequently:true});
  ctx.clearRect(0,0,W,H);paint(ctx);
  const pixels=ctx.getImageData(0,0,W,H).data;
  let left=W,right=-1,top=H,bottom=-1;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    if(!pixels[(y*W+x)*4+3])continue;
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  if(right<left)throw new Error('Interior asset has no painted pixels: '+key);
  const canvas=document.createElement('canvas');
  canvas.width=right-left+1;canvas.height=bottom-top+1;
  canvas.getContext('2d').drawImage(work,left,top,canvas.width,canvas.height,0,0,canvas.width,canvas.height);
  const asset={ canvas, x:left-X0, y:top-Y0 };
  images.set(key,asset);spritePixels+=canvas.width*canvas.height;
  while(spritePixels>10_000_000&&images.size>1){
    const [oldest,old]=images.entries().next().value;
    spritePixels-=old.canvas.width*old.canvas.height;images.delete(oldest);
  }
  return asset;
}
function blit(ctx,project,asset,head,offsetX=0,offsetY=0) {
  const [x,y]=project(offsetX,offsetY), k=(project(offsetX+1,offsetY)[0]-x)/16;
  const {canvas}=asset;
  const left=Math.round(x+asset.x*k),top=Math.round(y+asset.y*k);
  if(head)ctx.globalAlpha*=sceneryOpacity(canvas,(head[0]-left)/k,(head[1]-top)/k);
  ctx.drawImage(canvas,left,top,canvas.width*k,canvas.height*k);
}
function originalGround(id,night){
  return raster(id+'-floor-'+night+'-'+furnitureArtReady(),c=>{
    roomGround(c,id,night);
    architecture.roomFinish(c,rooms[id]);
  });
}
export function drawRoomGround(ctx,project,state) {
  const night=state.time<6||state.time>=19,scene=allRooms[state.scene];
  const [originX,originY]=project(0,0);
  const k=(project(1,0)[0]-originX)/16;
  const visible=state.view||{left:-originX/k,top:-originY/k,right:(ctx.canvas.width-originX)/k,bottom:(ctx.canvas.height-originY)/k};
  blit(ctx,project,raster(scene.id+'-foundation-'+night,c=>paintFoundation(c,iso,scene,night)));
  if(scene.buildingId==='greenhouse'){
    blit(ctx,project,raster([scene.id,'palm-room',night,palmArtVersion()].join('/'),c=>paintPalmRoom(c,scene,night,paintTools)));
  }else if(scene.originalShell){
    blit(ctx,project,originalGround(state.scene,night));
  }else for(const [i,area] of scene.areas.entries()){
    if(!area.material)continue;
    const [x,y,x1,y1]=area.bounds;
    if((x1-y)*16<visible.left-5||(x-y1)*16>visible.right+5||(x1+y1)*8<visible.top-5||(x+y)*8>visible.bottom+24)continue;
    blit(ctx,project,areaFloor([state.scene,'wing-floor',i,night,furnitureArtReady()].join('/'),x1-x,y1-y,c=>{
      architecture.floor(c,x1-x,y1-y,area.material,area.accent,i,scene.buildingId,area.name);
      architecture.roomFinish(c,scene);
      if(area.openAir&&!night)patch(c,.12,.13,x1-x-.24,y1-y-.26,.02,'#ffe7a71c');
      if(area.entry){
        const a=area.doorOffset;
        floorRug(c,a-1.08,y1-y-1.64,2.16,1.23,['#435e59','#e2b767','#5a7369']);
        patch(c,a-1.16,y1-y-.15,2.32,.12,.2,'#e8ba62');
        for(const off of [-1.23,1.15]){
          box(c,a+off,y1-y-.23,.15,.25,0,20,['#dcc18c','#927855','#635c4e']);
          box(c,a+off-.08,y1-y-.29,.32,.35,19,22,['#ffe1a4','#c29158','#976943']);
        }
      }
    }),null,x,y);
  }
  floorLight(ctx,project,scene,state);
}
export function roomLayers(project,state,hitSprites,scene=allRooms[state.scene]) {
  const layers=[],night=state.time<6||state.time>=19;
  const p=state.player,head=p&&!state.seat?project(p.x,p.y,32):null,view=state.view;
  function onScreen(x,y,w,d,h=70){
    if(!view)return true;
    const u=(x-y)*16,v=(x+y)*8;
    return u+w*16+20>=view.left&&u-d*16-20<=view.right&&v+(w+d)*8+9>=view.top&&v-h<=view.bottom;
  }
  const botanical=scene.buildingId==='greenhouse';
  for(const wall of botanical?[]:scene.walls){
    const {x,y,endX,endY,style,area}=wall,dx=endX-x,dy=endY-y;
    if(!onScreen(x,y,dx,dy))continue;
    // Short drawing runs allow the player and furniture to overlap a long wall at their true depth.
    const parts=wallParts(dx+dy,style);
    for(let j=0;j<parts;j++){
      const ax=x+dx*j/parts,ay=y+dy*j/parts;
      const depth=ax+ay+(dx+dy)/parts*.50+(style==='passage'?-.42:0);
      layers.push({depth,draw(ctx){
        const paint=scene.areas[area],accent=paint.accent||'#869078';
        const key=[scene.id,'wall',style,area,dx,dy,parts,j,night,wall.destination,furnitureArtReady()].join('/');
        const asset=raster(key,c=>architecture.wall(c,dx/parts,dy/parts,style,accent,night,j,paint.material,scene.buildingId,paint.name,wall.destination));
        blit(ctx,project,asset,p&&depth>p.x+p.y+.03?head:null,ax,ay);
      }});
    }
  }
  for(const item of scene.wingGoods){
    const [kind,x,y,w,d,seatId]=item;
    if(!onScreen(x,y,w,d))continue;
    const lamp=!state.powerCut&&(kind==='desk' ? state.lamp : Boolean(seatId && state.switches?.[state.scene+'/'+seatId]));
    const frame=!state.reduced && ((kind==='reader' || kind==='readingTable') && Math.floor(state.t/3)%5===1 ||
      (kind==='cabinet'||kind==='longClock'||kind==='regulator'||lamp) && Math.floor(state.t*2)%2===1);
    const plantArt=botanical||scene.botanical;
    const batch=shelfFor(scene,item,state);
    const key=[state.scene,kind,w,d,lamp,frame,plantArt?palmArtVersion():furnitureArtReady(),batch?.stock,batch?.day].join('/');
    const depth=x+y+(w+d)*.51;
    layers.push({depth,draw(ctx){
      const asset=raster(key,c=>{
        const local=[kind,0,0,w,d,seatId];
        if(batch){paintShelf(c,iso,w,d,batch);return;}
        if(plantArt&&palmFixture(c,kind,w,d,lamp,frame,paintTools))return;
        if(paintFurnitureDetail(c,kind,0,0,w,d,lamp,iso,frame,scene.buildingId,scene.floor))return;
        if(drawCentralFixture(kind,c,local,paintTools,lamp,frame)||drawUpperFixture(kind,c,local,paintTools,lamp,frame)||drawEastFixture(kind,c,local,paintTools,lamp,frame)||architecture.fixture(c,local,lamp,frame))return;
        if(originalKinds.has(kind))furnish(c,local,scene.buildingId,lamp,frame);
        else tradeArt.fixture(c,local,scene.buildingId,lamp,frame);
      });
      blit(ctx,project,asset,p&&depth>p.x+p.y+.03?head:null,x,y);
      if(hitSprites){
        const [u,v]=project(x,y);
        hitSprites.push({id:batch?'delivery-shelf':seatId,image:asset.canvas,left:Math.round(u+asset.x),top:Math.round(v+asset.y)});
      }
    }});
    if((kind==='chair'||kind==='couch') && seatId && state.seat===seatId){
      layers.push({depth:depth+.04,draw(ctx){
        const asset=images.get(key);
        if(asset)paintSeatedEdge(ctx,asset,kind,scene.buildingId,project,x,y);
      }});
    }
  }
  return layers.concat(liftLayers(project,state,scene.lift,hitSprites),
    {depth:Infinity,draw:c=>roomLight(c,project,scene,state)});
}
