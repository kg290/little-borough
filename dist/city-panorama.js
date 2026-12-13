import {street,streetLayers,drawStreetGround} from './street-art.js';
import {districtLayers,drawDistrictGround} from './districts.js';
import {noise,pix,propLayer,poly,line} from './district-props.js';
import {assetURL} from './asset-url.js';
import {frontageLayer} from './frontages.js';
import {marketHall} from './westbank.js';
import {detailArtReady} from './street-details.js';
import {weatherWetness,drawWetGround,drawRain} from './weather.js';
import {seasonalGround} from './seasons.js';
import {drawShadows} from './daylight.js';
import {blackoutDistrict,nightlifeLayers} from './nightlife.js';
import {coastStreetLayers} from './coast.js';
import {metroStreetLayers} from './metro.js';

// The streets, props, people and vehicles all use the same native-pixel ground plane.
// Leave space outside the walkable area for the wooded banks and the harbor approach.
const [west,north,east,south]=street.bounds;
const left=west-10,top=north-10,right=east+11,bottom=south+10;
const ox=(bottom-left)*16+72,oy=-(left+top)*8+164;
const width=(right-left+bottom-top)*16+144,height=(right-left+bottom-top)*8+242;
const view={left:-ox,top:-oy,right:width-ox,bottom:height-oy};
const native=(x,y,z=0)=>[ox+(x-y)*16,oy+(x+y)*8-z];
const clamp=n=>Math.max(0,Math.min(1,n));
let ground,overview,water,scenery,sceneKey;
const woodland=new Map();
// A pre-render of paintGround avoids generating hundreds of terrain chunks on the
// first zoom. The game draws its own ground if this optional plate cannot load.
const terrain=typeof Image==='undefined'?null:new Image();
if(terrain){
  terrain.fetchPriority='low';
  terrain.src=assetURL('./art/harbor-terrain.webp',import.meta.url);
}

function surface(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c;
}

// A full-width view of a long island seldom needs a 4K+ surface. Build a
// half-size copy once so changing seasons at city scale touches 1/4 the pixels.
function terrainAt(scale,season){
  if(scale>.5||width<=4096)return seasonalGround(ground,season,-ox,-oy);
  if(!overview){
    overview=surface(width/2,height/2);
    overview.getContext('2d').drawImage(ground,0,0,width/2,height/2);
  }
  return seasonalGround(overview,season,-ox/2,-oy/2);
}

function shore(){
  const shape=new Path2D();
  // Stagger the headlands. The canal is open at both ends.
  for(const [edge,dx,dy,steps] of [
    [[left,top],1,0,right-left],[[right,top],0,1,bottom-top],
    [[right,bottom],-1,0,right-left],[[left,bottom],0,-1,bottom-top]
  ]){
    for(let i=3;i<=steps-3;i++){
      const [x,y]=[edge[0]+dx*i,edge[1]+dy*i],corner=Math.min(i,steps-i);
      const headland=dy<0?7*clamp(1-Math.abs(y-north+2.7)/10):0;
      const inset=Math.max(0,6-corner)*.51+noise(x,y,2)*1.5+Math.sin(i*.37)*.75-headland;
      shape.lineTo(...native(x-dy*inset,y+dx*inset));
    }
  }
  shape.closePath();
  return shape;
}

function paintGround(){
  const tile=surface(width,height),g=tile.getContext('2d'),outline=shore();
  g.imageSmoothingEnabled=false;
  g.lineJoin='round';
  for(const [w,col] of [[90,'#61b1a270'],[57,'#77c5ae72'],[29,'#95cfb787'],[15,'#d6e5c6'],[10,'#4a7770'],[6,'#998464']]){
    g.lineWidth=w;g.strokeStyle=col;g.stroke(outline);
  }
  g.save();g.clip(outline);
  drawDistrictGround(g,native,{view,reduced:true});
  drawStreetGround(g,native);
  g.restore();
  // Fade the channel mouth into open water at both ends, preserving the shoreline.
  g.save();
  g.globalCompositeOperation='destination-out';
  for(const x of [left,right]){
    const [a,b]=native(x,42.7);
    g.translate(a,b);g.transform(1,.5,-1,.5,0,0);
    const fade=g.createLinearGradient(x===left?32:-32,0,x===left?119:-119,0);
    fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
    g.fillStyle=fade;g.fillRect(-120,-59,240,119);
    g.resetTransform();
  }
  g.restore();
  // Quay boards close the outgoing roads. The two main ferry ramps extend over water.
  function landing(x,y,dx,dy,wharf){
    const p=(along,across,z=0)=>native(x+dx*along-dy*across,y+dy*along+dx*across,z);
    const length=wharf?2.6:-2.4;
    for(let n=-4.2;n<length;n+=.25){
      const corners=[p(n,-2),p(n,2),p(n+.25,2),p(n+.25,-2)];
      poly(g,corners,wharf?'#b8986d':'#aeac97');
      line(g,corners[0],corners[1],wharf?'#826448':'#8d907e');
    }
    for(const d of [-1.8,1.8]){
      for(let s=-4;s<length;s+=1.38){
        const [u,v]=p(s,d);
        pix(g,u-2,v-9,5,10,'#584b41');pix(g,u-2,v-9,2,8,'#a99870');pix(g,u-2,v-11,5,3,'#ecddaf');
      }
    }
    if(!wharf){
      for(const h of [4,9])line(g,p(-3.6,-1.85,h),p(-3.6,1.85,h),'#6b5947');
    }
  }
  for(const [l,t,r,b] of street.rideZones){
    if(r-l>east-west-1){
      const y=(t+b)/2;
      for(const dir of [-1,1])landing(dir<0?left:right,y,dir,0,y>6&&y<13);
    }
    if(t<=north+.5&&b-t>10)landing((l+r)/2,top,0,-1,false);
  }
  return tile;
}

function seaTile(){
  const tile=surface(512,312),g=tile.getContext('2d');
  g.fillStyle='#3d919b';g.fillRect(0,0,tile.width,tile.height);
  for(let j=0;j<10;j++){
    for(let i=0;i<256;i++){
      const a=i*Math.PI/128;
      const y=16+j*31+Math.sin(a+j)*8+Math.sin(a*3-j)*4;
      const thickness=3+Math.sin(a*2+j)*2+noise(i,j)*2;
      pix(g,2*i,y,2,thickness,j%2?'#20758520':'#74bcba1b');
    }
  }
  for(let i=0;i<1100;i++){
    const x=noise(i,1)*512,y=noise(i,2)*312,s=noise(i,3);
    const w=2+Math.floor(24*s);
    const col=i%5===0?'#a5d6c52c':i%3===0?'#27688129':'#72b5b933';
    pix(g,x,y,w,1+Math.floor(s*2),col);
    if(i%4===0)pix(g,x+3,y+2,w*.5,1,col);
  }
  return tile;
}

const palettes={
  spring:['#3b714e','#59905b','#89b168','#c4d582','#edc3ad'],
  summer:['#285849','#40744c','#67964e','#93b753','#c1cf71'],
  autumn:['#703f34','#a25233','#ca7030','#e89740','#f6cb69'],
  winter:['#375b61','#548083','#8aada6','#c3dad3','#eeeede']
};
function pine(season,index){
  const key=season+index;
  if(woodland.has(key))return woodland.get(key);
  const canvas=surface(68,114),g=canvas.getContext('2d'),colors=palettes[season]||palettes.summer;
  const h=52+Math.floor(noise(index,97)*46);
  g.fillStyle='#344d3960';g.beginPath();g.ellipse(36,101,23,8,-.15,0,Math.PI*2);g.fill();
  pix(g,31,87,6,15,'#5c5043');pix(g,32,87,2,14,'#977353');
  for(let ring=0;ring<6;ring++){
    const rad=22-2.35*ring,base=94-Math.floor((h-26)*ring/5);
    for(let y=Math.floor(rad*1.65);y>=0;y--){
      const w=Math.floor((1-y/(rad*1.65))*rad+noise(ring,y,index)*3);
      const j=base-y;
      pix(g,34-w,j,2*w+1,2,colors[0]);pix(g,33-w,j,w*1.5+1,1,colors[1]);
      if(y>=3)pix(g,33-w,j,w*.8+2,1,colors[2]);
      if(y>=6)pix(g,33-w,j,2+w*.39,1,colors[3]);
      if(noise(y,index,ring)>.55)pix(g,32-w,j,3+Math.floor(w*.23),1,colors[4]);
    }
  }
  woodland.set(key,canvas);return canvas;
}

function boundaryTrees(season){
  const trees=[];
  const samples=Math.ceil((right-left)*(bottom-top)*.14);
  for(let i=0;i<samples;i++){
    const x=left+1.8+noise(i,1)*(right-left-3.6),y=top+2+noise(i,2)*(bottom-top-4);
    if(x>west-3&&x<east+2.8&&y>north-3.9&&y<south+4)continue;
    if(y>38.5&&y<47.5)continue;
    if(Math.min(x-left,right-x)+Math.min(y-top,bottom-y)<7.5)continue;
    if(street.rideZones.some(([l,t,r,b])=>r-l>b-t?y>t-1.3&&y<b+1.3:x>l-1.4&&x<r+1.4&&y<0))continue;
    const [u,v]=native(x,y);
    trees.push({u:Math.round(u)-34,v:Math.round(v)-101,image:pine(season,i%11)});
  }
  trees.sort((a,b)=>a.v-b.v);
  return trees;
}

function prepare(state){
  if(!ground){
    ground=terrain?.naturalWidth===width&&terrain.naturalHeight===height?terrain:paintGround();
    water=seaTile();
  }
  const night=state.time<6||state.time>=18.5;
  const ready=Boolean(frontageLayer(native,state,street.buildings[0])&&frontageLayer(native,state,marketHall));
  const key=[state.season,night,state.lamp,state.reduced,detailArtReady(),ready,blackoutDistrict(state)].join('/');
  if(sceneKey===key)return;
  sceneKey=key;
  const still={...state,view,player:null,projectionSize:{width,height}};
  const trees=boundaryTrees(state.season||'summer');
  const layers=streetLayers(native,still).concat(districtLayers(native,still),metroStreetLayers(native,still),coastStreetLayers(native,still));
  layers.sort((a,b)=>a.depth-b.depth);
  scenery={layers,trees,still};
}

// Place the near islands in tile space. Extending either side of the city also
// moves its offshore village and the two ends of the shipping channel.
function offshore(x,y,scale,kind){return [(x-y)*16,(x+y)*8,scale,kind];}
const islets=[
  offshore(left-24,7,1.09,1),offshore(11,top-34,1.30,0),
  offshore(43,bottom+30,1.34,2),offshore(right+23,14,.94,3),
  offshore(west+38,bottom+29,1.08,3),offshore(east-40,top-29,.87,1),
  offshore(left-46,53,1.18,0),offshore(right+62,-10,1.14,1),
  // The camera can reveal a much larger amount of open water on tall displays.
  [120,-930,1.22,3],[1510,-1480,1.16,2],[-1370,-1620,1.63,0],[308,-2110,1.54,1],
  [-876,-2720,.89,3],[1280,-3180,1.61,0],[-1000,-3940,1.68,2],[434,-4640,1.27,3],
  [128,1930,1.38,0],[1430,2240,1.34,1],[-1250,2610,1.57,3],[440,3210,1.6,2],
  [-1150,3740,1.28,1],[1340,4270,1.44,3],[-131,4810,1.39,0],
  [-2900,815,.92,2],[3320,20,1.20,3],[-3690,-890,1.5,3],[3980,980,1.27,0]
];
// Each route has room for the hull and the wake at both turning points.
const sailings=[
  [540,-404],[-480,-912],[-104,1274],[-1110,668],[1490,-32],
  [-1960,762],[1690,1637],[-592,-1330],[756,2120],[120,2676],[820,-1750],
  [1420,-2420],[-198,-3330],[345,-4060],[-1470,-4450],[1170,3730],[-568,4322]
];
const isletArt=new Map();
function lighthouse(g,x,y){
  g.save();g.translate(x,y);
  for(let j=0;j<84;j++){
    const w=16-Math.floor(j*.08),red=j>20&&j<38||j>55&&j<73;
    pix(g,-w,-j,2*w,1,red?'#ae4636':'#d8bd92');
    pix(g,-w,-j,w+1,1,red?'#e36b45':'#f9edd2');
    pix(g,w*.4,-j,w*.6,1,red?'#823937':'#998f7a');
  }
  for(const h of [10,47,76])pix(g,-6,-h-4,4,h===10?14:7,'#405655');
  pix(g,-15,-87,30,5,'#374f55');pix(g,-12,-101,24,14,'#42545a');
  for(let i=0;i<3;i++)pix(g,-10+i*7,-99,5,10,i===1?'#fff9ce':'#efaf53');
  poly(g,[[-17,-101],[0,-118],[17,-101]],'#b34333');
  poly(g,[[-17,-101],[0,-118],[4,-101]],'#df7750');
  pix(g,-1,-124,2,7,'#634b3c');g.restore();
}
function island(index,season){
  const key=[index,season,detailArtReady()].join('/');
  if(isletArt.has(key))return isletArt.get(key);
  const tile=surface(560,375),g=tile.getContext('2d');
  g.imageSmoothingEnabled=false;
  const centerX=280,centerY=232;
  const ring=palettes[season]||palettes.summer;
  const points=[];
  for(let j=0;j<76;j++){
    const a=j*Math.PI/38,r=.83+noise(j,index,88)*.12+Math.sin(a*(index+2))*.065;
    points.push([Math.cos(a)*r,Math.sin(a)*r]);
  }
  for(const [r,y,col] of [[1.12,6,'#63b7aeaa'],[1.06,5,'#7dcbc0b8'],[1.01,4,'#d3e6c9'],[1,3,'#586e63'],[.98,0,'#ae9d75'],[.96,-4,'#e2c58a'],[.87,-5,ring[2]],[.74,-6,ring[1]]]){
    g.beginPath();
    for(const [u,v] of points)g.lineTo(Math.round(centerX+245*u*r),Math.round(centerY+108*v*r+y+u*11));
    g.closePath();g.fillStyle=col;g.fill();
  }
  const project=(x,y,z=0)=>[centerX+(x-y)*16,centerY+(x+y)*8-z];
  const cluster=[];
  for(let k=0;k<240;k++){
    const a=noise(k,index,48)*Math.PI*2,r=.77*Math.sqrt(noise(k,index,49));
    const x=centerX+Math.cos(a)*r*200,y=centerY+Math.sin(a)*r*80;
    pix(g,x,y,1+noise(k,1)*8,2,k%4===0?ring[3]:ring[2]);
    if(k%11===0)pix(g,x+1,y-1,2,1,'#f3c970');
  }
  for(let j=0;j<46;j++){
    const a=noise(index,j,33)*Math.PI*2,r=.35+noise(index,j,34)*.35;
    const u=Math.cos(a)*r*235,v=Math.sin(a)*r*90;
    if(v>-20&&Math.abs(u)<(index===0?54:110)&&index!==3)continue;
    const img=pine(season,j%10),x=centerX+Math.floor(u),y=centerY+Math.floor(v);
    if(j%4===2){
      const shrub=propLayer(project,{time:12,season},{kind:'tree',x:u/32+v/16,y:v/16-u/32,v:j%4});
      cluster.push({y,draw:()=>shrub.draw(g)});
    }else cluster.push({y,draw:()=>g.drawImage(img,x-34,y-101)});
  }
  for(const x of index===0?[3.1]:index===1?[-4,.6]:index===2?[-4,.5,4.4]:[]){
    const y=-x*.6;
    const house=propLayer(project,{time:13,season},{kind:'yardhouse',x,y,v:x<0?1:index===2?3:0});
    cluster.push({y:project(x,y)[1]+15,draw:()=>house.draw(g)});
  }
  if(index===0)cluster.push({y:centerY+3,draw:()=>lighthouse(g,centerX-24,centerY+3)});
  cluster.sort((a,b)=>a.y-b.y);
  for(const item of cluster)item.draw();
  if(index!==3){
    for(let j=0;j<19;j++){
      const u=centerX-52-j*4,v=centerY+43+j*2;
      line(g,[u,v],[u+17,v+9],j%2?'#95684b':'#bb865b');
      line(g,[u-1,v+1],[u+16,v+10],'#9a7659');
      if(j%5===0)pix(g,u,v-4,4,11,'#68574c');
    }
    propLayer(project,{time:12},{kind:'boat',x:1.7,y:7,v:index%2}).draw(g);
  }
  isletArt.set(key,tile);return tile;
}
function sailboat(g,x,y,scale,t,side){
  g.save();g.translate(x,y+Math.sin(t*1.7)*scale);g.scale(side*scale,scale);
  for(let n=0;n<9;n++){
    const r=(n*9+t*25)%82;
    g.globalAlpha=1-r/82;
    for(const sign of [1,-1])pix(g,-33-r,6+sign*(4+r*.2),10,2,'#d1eee0');
  }
  g.globalAlpha=1;
  poly(g,[[-37,-5],[45,-8],[27,7],[-26,7]],'#2d484c');
  poly(g,[[-37,-6],[45,-9],[35,-4],[-34,-1]],'#d98a55');
  pix(g,-6,-94,3,88,'#604d3d');
  poly(g,[[-2,-90],[34,-18],[-2,-12]],'#fff2c6');
  poly(g,[[-7,-73],[-39,-19],[-8,-14]],'#e2d7ae');
  poly(g,[[-2,-76],[34,-18],[21,-17]],'#eac695');
  poly(g,[[-4,-94],[-27,-89],[-4,-86]],'#c6452d');
  for(let n=0;n<3;n++)pix(g,-6-n*6,12+n*4,35-n*4,2,'#d9e0b58a');
  g.restore();
}
function harbor(ctx,state,point,scale){
  const [u,v]=point(0,0);
  const g=ctx,pattern=g.createPattern(water,'repeat');
  const w=ctx.canvas.width,h=ctx.canvas.height;
  const k=Math.max(.42,scale);
  g.save();g.translate(u,v);g.scale(k,k);
  g.fillStyle=pattern;g.fillRect(-u/k-1,-v/k-1,w/k+2,h/k+2);
  g.restore();
  const shoreX=u+(west+east-north-south)*8*scale,shoreY=v+((west+east+north+south)*4-70)*scale;
  const bay=g.createRadialGradient(shoreX,shoreY,scale*width*.14,shoreX,shoreY,scale*width*.66);
  bay.addColorStop(0,'#94dac02d');bay.addColorStop(.5,'#33748b33');bay.addColorStop(1,'#17385d75');
  g.fillStyle=bay;g.fillRect(0,0,w,h);
  g.imageSmoothingEnabled=scale<.7;
  for(const [a,b,factor,index] of islets){
    const x=u+a*scale,y=v+b*scale,r=factor*scale;
    if(x+280*r<0||x-280*r>w||y+143*r<0||y-232*r>h)continue;
    const art=island(index,state.season||'summer');
    g.drawImage(art,x-280*r,y-232*r,560*r,375*r);
  }
  const t=state.reduced?0:state.t;
  for(const [a,b] of sailings){
    const x=u+(a+Math.sin(t*.036+b)*145)*scale,y=v+(b+Math.cos(t*.036+b)*26)*scale;
    if(x<-120*scale||x>w+120*scale||y<-26*scale||y>h+100*scale)continue;
    sailboat(g,x,y,scale,t,Math.cos(t*.036+b)<0?-1:1);
  }
  if(state.reduced)return;
  for(let i=0;i<Math.min(380,w*h/2300);i++){
    const x=((noise(i,1)*w+u*.8)%w+w)%w,y=((noise(i,2)*h+v*.8)%h+h)%h;
    const size=Math.sin(i+state.t*1.5);
    if(size>0)pix(g,x,y,1+8*size*k,1,'#b4e0cfb5');
  }
}

function lighthouseBeams(ctx,point,scale,dark,t){
  const w=ctx.canvas.width,h=ctx.canvas.height;
  ctx.save();
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=dark;
  function glow(x,y,r,col){
    const disc=ctx.createRadialGradient(x,y,0,x,y,r);
    disc.addColorStop(0,col);disc.addColorStop(1,'#e6862a00');
    ctx.fillStyle=disc;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  const [u,v]=point(0,0);
  for(const [a,b,factor,index] of islets){
    if(index!==0)continue;
    const x=u+(a-24*factor)*scale,y=v+(b-92*factor)*scale;
    const r=245*scale*factor;
    if(x+r<0||x-r>w||y+r<0||y-r>h)continue;
    const angle=t*.5+b;
    ctx.save();ctx.translate(x,y);ctx.scale(1,.5);ctx.rotate(angle);
    const beam=ctx.createLinearGradient(0,0,r,0);
    beam.addColorStop(0,'#ffeea6ab');beam.addColorStop(1,'#ffe29300');
    ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(r,-r*.2);ctx.lineTo(r,r*.2);ctx.fill();
    ctx.restore();glow(x,y,scale*45*factor,'#fff0aa');
  }
  ctx.restore();
}

export function drawPanorama(ctx,point,state,layers){
  prepare(state);
  const [x,y]=point(0,0),scale=(point(1,0)[0]-x)/16;
  const {trees,layers:fixed,still}=scenery;
  const wet=weatherWetness(state.clockTime??state.time,state.weather);
  for(const key of ['t','time','clockTime','day','runoff','weather','vehicles','riding','bike','clockRate','festival','blackout'])still[key]=state[key];
  const dark=clamp(state.time<12?(7-state.time)/2:(state.time-17.25)/3);
  ctx.save();
  harbor(ctx,state,point,scale);
  ctx.save();ctx.translate(x-ox*scale,y-oy*scale);ctx.scale(scale,scale);
  ctx.imageSmoothingEnabled=scale<.70;
  ctx.drawImage(terrainAt(scale,state.season),0,0,width,height);
  const l=ox-x/scale,t=oy-y/scale,r=l+ctx.canvas.width/scale,b=t+ctx.canvas.height/scale;
  const runoff=Math.max(wet,state.runoff||0);
  if(runoff>.01)drawWetGround(ctx,native,street,still,runoff);
  drawShadows(ctx,native,still,street);
  for(const tree of trees){
    if(tree.u>r||tree.u+tree.image.width<l||tree.v>b||tree.v+tree.image.height<t)continue;
    ctx.drawImage(tree.image,tree.u,tree.v);
  }
  const moving=layers.concat(nightlifeLayers(null,state,street)).sort((a,b)=>a.depth-b.depth);
  let n=0;
  function insert(depth){
    while(n<moving.length&&moving[n].depth<depth){
      ctx.save();moving[n++].draw(ctx,native);ctx.restore();
    }
  }
  for(const layer of fixed){
    // Include room for boat ripples and locomotive exhaust outside a sprite.
    if(layer.image&&(layer.left>r+50||layer.left+layer.image.width<l-50||
      layer.top>b+50||layer.top+layer.image.height<t-50))continue;
    insert(layer.depth);ctx.save();layer.draw(ctx);ctx.restore();
  }
  insert(Infinity);
  ctx.restore();
  if(dark>0)lighthouseBeams(ctx,point,scale,dark,state.reduced?0:state.t);
  if(wet>.01)drawRain(ctx,state,wet);
  ctx.restore();
}
