import {segment,metroHeight,nearby,publicWay} from './baner-world.js';
import {onDeck,bypassShade} from './baner-bypass.js';
import {amarCrossing} from './baner-junction.js';
import {baner,roadExtent,roadShoulder} from './baner-amar.js';
import {paintSetbacks} from './baner-neighbour-paving.js';
import {stations,roadPatch,streetKinds} from './baner-road-surface.js';

// Baner ground uses one world-aligned pattern space for every tile. Eight
// material samples per metre keeps thin paint and kerbs readable at native zoom.
const S=8;
const pigments={
  earth:'#bfa782',dust:'#b89b7a',courtyard:'#c7ae91',stone:'#bdad99',pavers:'#b58d81',
  grass:'#83955f',field:'#a5a264',marsh:'#698669',garden:'#8b9e62',
  water:'#508886',pool:'#57a4a6',asphalt:'#79766f',tar:'#706f6b',lane:'#8e867b',
  concrete:'#93908a',footpath:'#ad9f8e'
};
const textures=new Map();
function hash(a,b){
  let v=Math.imul(a,374761393)+Math.imul(b,668265263);
  v=Math.imul(v^(v>>>13),1274126177);
  return ((v^(v>>>16))>>>0)/4294967296;
}

function material(ctx,key){
  if(typeof document==='undefined')return pigments[key];
  if(textures.has(key))return textures.get(key);
  const tile=document.createElement('canvas');tile.width=tile.height=256;
  const g=tile.getContext('2d');
  const pixels=g.createImageData(256,256),data=pixels.data;
  const wet=key==='water'||key==='pool',grass=['grass','garden','marsh','field'].includes(key);
  const hard=['lane','asphalt','tar','concrete'].includes(key);
  const color=parseInt(pigments[key].slice(1),16);
  const light=new Int8Array(256*256);
  let state=2917;
  const rand=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  // Seamless low-frequency weathering, with smaller chips and aggregate above.
  for(const span of [32,9]){
    const side=span===32?8:29,tones=Array.from({length:side*side},()=>rand()-.5);
    const sample=(x,y)=>tones[(x%side)+(y%side)*side];
    for(let y=0;y<256;y++){
      const v=y*side/256,j=v|0,d=v-j;
      for(let x=0;x<256;x++){
        const u=x*side/256,i=u|0,b=u-i;
        const a=sample(i,j)*(1-b)+sample(i+1,j)*b;
        const e=sample(i,j+1)*(1-b)+sample(i+1,j+1)*b;
        light[y*256+x]+=((1-d)*a+d*e)*(key==='concrete'?26:hard?17:13);
      }
    }
  }
  for(let i=0;i<630;i++){
    const x=rand()*256|0,y=rand()*256|0,delta=rand()<.5?-1:1;
    const w=2+(rand()*21|0),h=2+(rand()*14|0);
    for(let v=0;v<h;v++)for(let u=0;u<w;u++)light[((y+v&255)<<8)+(x+u&255)]+=delta*2;
    for(let j=0;j<6;j++){
      const u=x+(rand()*12|0),v=y+(rand()*8|0);
      if(wet){
        if(j<2)for(let n=0;n<(j?3:8);n++)light[((v-n&255)<<8)+(u+n&255)]+=delta*14;
      }else{
        const mark=delta*(hard?7:12);
        light[v*256+u]+=mark;
        if(j%2)light[v*256+u+1]+=mark;
        if(grass)light[(v+1)*256+u]+=mark;
      }
    }
  }
  const a=key==='stone'?8:key==='pavers'||key==='footpath'?4:0;
  for(let i=0;i<light.length;i++){
    const x=i&255,y=i>>8;
    const row=a?y/a|0:0,col=a?(x+(row%2)*a)/(2*a)|0:0;
    const line=a&&(y%a===0||(x+(row%2)*a)%(a*2)===0);
    const brick=key==='pavers'&&hash(col,row)>.64;
    const t=light[i]+(rand()-.5)*(hard?18:7)-(line?22:0)+(a?(hash(row,col)-.5)*20:0);
    data[i*4]=(color>>16)+t+(brick?7:0);data[i*4+1]=(color>>8&255)+t+(brick?16:0);
    data[i*4+2]=(color&255)+t*.82;data[i*4+3]=255;
  }
  g.putImageData(pixels,0,0);
  const pattern=ctx.createPattern(tile,'repeat');
  textures.set(key,pattern);
  return pattern;
}

function trace(c,poly,offset=0){
  c.beginPath();
  for(let i=0;i<poly.length;i++){
    let [x,y]=poly[i];
    if(offset){
      const [ax,ay]=poly[i-1]||poly[i],[bx,by]=poly[i+1]||poly[i];
      const k=offset/(Math.hypot(bx-ax,by-ay)||1);
      x-=(by-ay)*k;y+=(bx-ax)*k;
    }
    if(i)c.lineTo(x*S,y*S);else c.moveTo(x*S,y*S);
  }
}
function stripe(c,poly,width,ink,dash=[],offset=0){
  trace(c,poly,offset);
  c.lineWidth=width*S;c.strokeStyle=ink;
  c.setLineDash(dash.map(d=>d*S));
  c.stroke();
}

const land={
  recreation_ground:'garden',park:'garden',playground:'field',garden:'garden',farmland:'field',
  grass:'grass',grassland:'grass',greenfield:'grass',pitch:'garden',heath:'field',scrub:'marsh',
  wood:'marsh',residential:'courtyard',commercial:'stone',retail:'stone',construction:'dust',
  hospital:'courtyard',industrial:'stone',sports_centre:'courtyard',water:'water',swimming_pool:'pool',
  stadium:'garden',track:'garden',bleachers:'stone'
};
const landLayer=k=>['river','water','swimming_pool','stream'].includes(k)?4:
  k==='pitch'?3.5:['grass','field','garden','marsh'].includes(land[k])?3:k==='construction'?2:1;

function field(c,poly,name){
  // Fit the linework to the long edge of the mapped playing surface.
  let dx,dy,long=0;
  for(let i=0;i<poly.length;i++){
    const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],d=Math.hypot(u-x,v-y);
    if(d>long){long=d;dx=(u-x)/d;dy=(v-y)/d;}
  }
  if(long<5)return;
  const along=poly.map(([x,y])=>x*dx+y*dy),across=poly.map(([x,y])=>y*dx-x*dy);
  const l0=Math.min(...along),l1=Math.max(...along),w0=Math.min(...across),w1=Math.max(...across);
  const a=(l0+l1)/2,b=(w0+w1)/2,l=(l1-l0)*.46,w=(w1-w0)*.45;
  const tennis=/tennis/i.test(name)||(poly[0][0]<-1260&&poly[0][1]<-850&&Math.abs(long-42)<4);
  c.save();c.clip();
  c.transform(dx,dy,-dy,dx,(a*dx-b*dy)*S,(a*dy+b*dx)*S);
  c.strokeStyle='#f7f3cfcb';c.lineWidth=1.35;
  const box=(x,y,w,h)=>c.strokeRect(x*S,y*S,w*S,h*S);
  if(tennis){
    c.fillStyle='#476d82d9';c.fillRect(-12*S,-5.5*S,24*S,11*S);
    box(-12,-5.5,24,11);box(-12,-4.1,24,8.2);box(-6.4,-4.1,12.8,8.2);
    stripe(c,[[-6.4,0],[6.4,0]],.16,'#edeacd');stripe(c,[[0,-6],[0,6]],.27,'#403f38');
  }else{
    c.fillStyle='#3f643a4c';
    for(let i=0;i<12;i+=2)c.fillRect((i/6-1)*l*S,-w*S,l*S/6,2*w*S);
    box(-l,-w,2*l,2*w);
    c.beginPath();c.arc(0,0,S*Math.min(9,w*.29),0,Math.PI*2);c.stroke();
    for(const d of [-1,1]){
      box(d*l,-w*.62,-d*l*.3,w*1.24);box(d*l,-w*.28,-d*l*.1,w*.56);
    }
    stripe(c,[[0,-w],[0,w]],.16,'#f7f3cfcb');
  }
  c.restore();
}

function touchesTile(poly,view){
  for(let i=1;i<poly.length;i++){
    const [x,y]=poly[i-1],[u,v]=poly[i];
    if(Math.min(x,u)<=view.right+20&&Math.max(x,u)>=view.left-20&&
       Math.min(y,v)<=view.bottom+20&&Math.max(y,v)>=view.top-20)return true;
  }
  return false;
}

function shoreline(c,poly,view){
  let winding=0;
  for(let i=0;i<poly.length;i++){
    const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];
    winding+=x*v-y*u;
  }
  const side=winding>0?1:-1;
  stations(poly,view,1.75,.18,(x,y,dx,dy)=>{
    const n=hash(x*10,y*10),m=hash(y*10,x*10);
    const bank=(d,u=0)=>[x+dy*side*d+dx*u,y-dx*side*d+dy*u];
    const [a,b]=bank(.76+m*1.8);
    c.fillStyle=n>.4?'#606d42a8':'#ad9568a8';
    c.beginPath();c.arc(a*S,b*S,(.6+n)*S,0,Math.PI*2);c.fill();
    const [p,q]=bank(n*.8-.14);
    c.fillStyle='#394e418b';c.fillRect(p*S,q*S,4+n*3,3+n*3);
    c.fillStyle='#b6a683';c.fillRect(p*S,q*S,3+n*3,2+n*3);
    if(m>.22){
      for(let i=0;i<5;i++){
        const h=(.24+hash(i,x*10)*.86)*S;
        c.fillStyle=['#545637','#838440','#3f5333','#a79746','#71753b'][i];
        c.fillRect(a*S+i-h,b*S+4-i-h,h,h);
      }
    }
    if(n>.72){
      const [u,v]=bank(-2-9*m);
      stripe(c,[[u,v],[u+n,v-n]],.11,'#e6ebbd96');
      stripe(c,[[u+.2,v+.2],[u+.5,v-.1]],.12,'#d9e7be68');
    }
  });
}

function area(c,{kind,poly,name,id},view){
  if(kind==='river'||kind==='stream'){
    if(!touchesTile(poly,view))return;
    const w=kind==='river'?20:3;
    stripe(c,poly,w+5,material(c,'marsh'));
    stripe(c,poly,w+1.2,'#80775a');
    stripe(c,poly,w,material(c,'water'));
    return;
  }
  if(!Object.hasOwn(land,kind)||poly.length<3)return;
  if(kind==='water'){
    const edge=poly.concat([poly[0]]);
    stripe(c,edge,11,material(c,'grass'));
    stripe(c,edge,5.5,material(c,'marsh'));
    stripe(c,edge,2.2,'#a9966b');
  }
  trace(c,poly);c.closePath();
  // Keep the actual mapped outline of the bypass meadow and the fallow
  // plot next to the Balmoral drive, including the bend in the boundary.
  c.fillStyle=material(c,id===1540277076?'field':id===709192755?'dust':land[kind]);c.fill();
  c.setLineDash([]);
  if(kind==='pitch')field(c,poly,name);
  if(kind==='stadium'||kind==='track'){
    const ring=poly.concat([poly[0]]);
    stripe(c,ring,11,'#ae6048');
    for(let i=-4;i<5;i++)stripe(c,ring,.13,'#eac499',[],i*1.2);
  }
  if(kind==='water'||kind==='swimming_pool'){
    c.strokeStyle=kind==='water'?'#385b4d87':'#fff1bbbc';
    c.lineWidth=kind==='water'?S*1.3:2;c.stroke();
    if(kind==='water')shoreline(c,poly.concat([poly[0]]),view);
  }
}

function dryLots(c,view){
  // Seed dust, sparse weeds and stones by world coordinates, never by tile.
  for(let i=Math.floor(view.left/8)-1;i<=Math.ceil(view.right/8)+1;i++){
    for(let j=Math.floor(view.top/8)-1;j<=Math.ceil(view.bottom/8)+1;j++){
      const n=hash(i,j);
      if(n<.44)continue;
      const x=(i+hash(i+3,j+7))*8*S,y=(j+hash(i-8,j-5))*8*S;
      c.fillStyle=n>.68?'#97895536':'#a2704d23';
      c.beginPath();c.ellipse(x,y,24*n,15*n,6*n,0,Math.PI*2);c.fill();
      for(let k=0;k<7;k++){
        const u=x+(hash(i+k,j)-.5)*35,v=y+(hash(i,j+k)-.5)*31;
        c.fillStyle=n>.74?'#63723d95':'#8e745a70';c.fillRect(u,v,3+k%3,2);
        c.fillStyle=n>.74?'#bbb454b0':'#f3d8aa88';c.fillRect(u,v-1,3,1);
      }
    }
  }
}

function local(c,x,y,dx,dy,paint){
  c.save();c.transform(dx,dy,-dy,dx,x*S,y*S);
  paint((u,v,w,h,col)=>{c.fillStyle=col;c.fillRect(u*S,v*S,w*S,h*S);});
  c.restore();
}
const arterial=k=>['trunk','primary','secondary','tertiary'].includes(k);
const trail=k=>['footway','path','track','steps','cycleway','construction'].includes(k);
const loose=r=>['dirt','ground','unpaved','clay'].includes(r.surface);

function sidewalks(c,r,shoulder){
  const {width:w,kind:k,poly:p}=r,big=arterial(k);
  if(trail(k)||loose(r)||r.sidewalk==='no'){
    if(!trail(k))stripe(c,p,w+1.2,material(c,'dust'));
    return;
  }
  const curb=baner(r)?2.55:big?2.1:k==='service'?.38:.97;
  if(r.bridge)stripe(c,p,w+curb*2+2,'#46383869');
  stripe(c,p,w+curb*2+.83,material(c,'dust'));
  stripe(c,p,w+curb*2+.15,'#967f6a');
  const outside=r.sidewalk==='left'?-1:r.sidewalk==='right'?1:0;
  stripe(c,p,w+curb*(outside?1:2),material(c,baner(r)?'footpath':big?'pavers':'stone'),[],outside*curb/2);
  if(big&&k!=='trunk'){
    for(const s of [-1,1]){
      if(outside&&s!==outside)continue;
      stripe(c,p,.33,'#d9b293b8',[],s*(w/2+curb-.24));
      const edge=w/2+(s<0?shoulder:0);
      stripe(c,p,.38,'#bba387',[],s*(edge+.31));
      stripe(c,p,.29,'#76675b',[],s*(edge+.09));
      stripe(c,p,.26,'#d2c3ab',[.98,.09],s*(edge+.22));
    }
  }else if(!outside){
    stripe(c,p,w+shoulder+.48,k==='trunk'?'#61584a':'#ac9980',[],-shoulder/2);
    if(k==='trunk')for(const s of [-1,1])stripe(c,p,.33,'#ddaa54',[1.05,1.05],s*(w/2+.15)-(s<0?shoulder:0));
  }
  stripe(c,p,w+.11+shoulder,'#544f4a',[],-shoulder/2);
}
function surface(c,r,view,shoulder){
  const {width:w,kind:k,poly:p}=r;
  const key=loose(r)?'dust':r.surface==='concrete'?'concrete':r.surface==='paving_stones'?'pavers':
    r.surface==='asphalt'?'tar':trail(k)?k==='footway'?'pavers':'dust':arterial(k)?'tar':k==='service'?'lane':'asphalt';
  stripe(c,p,w+shoulder,material(c,key),[],-shoulder/2);
  if(k==='steps')stripe(c,p,w,'#f8eacd85',[.12,.32]);
  if(key!=='concrete'||w<3.5)return;
  // Saw cuts in poured panels, independent of painted lane lines.
  const panels=Math.max(1,Math.round(w/4.5)),panel=(w+shoulder)/panels;
  for(let i=1;i<panels;i++)stripe(c,p,.12,'#47474677',[],panel*i-w/2-shoulder);
  stations(p,view,5.1,hash(r.id,5)*5,(x,y,dx,dy)=>{
    const shade=hash(x,y);
    local(c,x,y,dx,dy,rect=>{
      rect(0,-w/2-shoulder,.18,w+shoulder,shade>.23?'#47474483':'#454445b8');
      rect(.19,-w/2-shoulder,.10,w+shoulder,'#eee6ce70');
      for(let i=0;i<panels;i++){
        const v=panel*i-w/2-shoulder;
        rect(.28,v,4.82,panel,hash(x,i)<.5?'#4e4f520c':'#f6edd20c');
        if(hash(y,i)<.32)rect(-.13,v+.2,.44,.24+shade*.73,'#48423c80');
      }
    });
  });
}

function localSurface(c,r,view){
  const p=roadPatch(r);
  if(!p||p.x<view.left-4||p.x>view.right+4||p.y<view.top-4||p.y>view.bottom+4)return;
  const {x,y,dx,dy,half,width}=p;
  local(c,x,y,dx,dy,rect=>{
    if(p.kind==='hump'){
      // Paired approach bars and rubber modules with a worn amber crown.
      for(const sign of [-1,1])for(const d of [1.65,2.18])
        rect(sign*d-.08,-width+.16,.16,width*2-.32,'#f5e9c991');
      rect(-half,-width,half*2,width*2,'#39393a');
      const sections=Math.round(width*4),gap=width*2/sections;
      for(let i=0;i<sections;i++){
        const v=i*gap-width;
        rect(-half+.11,v+.025,half*2-.27,gap-.05,i%2?'#514e48':'#d9a344');
        rect(-half+.2,v+.04,.16,gap-.08,i%2?'#747067':'#f7d87c');
        rect(.25,v+.06,.13,gap-.12,'#2f2e303f');
      }
      return;
    }
    // One row per material sample. Keep the gravel edge broken and its
    // scatter seeded by the road rather than the camera or cache tile.
    const rows=Math.round(width*2*S);
    for(let i=0;i<rows;i++){
      const v=(i+.5)*2/rows-1,extent=half*Math.sqrt(1-v*v),b=v*width-.5/S;
      rect(-extent,b,extent*2,1/S,'#b49975be');
      for(let j=0;j<5;j++){
        const u=(hash(r.id+i,j)-.5)*(extent*2-.24);
        rect(u-.12,b,.24,1/S,j%2?'#806d578f':'#d9c4a29e');
      }
    }
  });
}

function wear(c,r,view,shoulder){
  const half=r.width/2+shoulder;
  stations(r.poly,view,5.7,hash(r.id,7)*5,(x,y,dx,dy)=>{
    const a=hash(10*x,10*y),b=hash(y,x),side=r.oneway?-1:a>.5?1:-1;
    local(c,x,y,dx,dy,rect=>{
      const verge=side*(half-.24);
      rect(-2.92,verge-.24,5.86,.48,'#b2967477');
      for(let i=0;i<8;i++){
        const h=hash(i,x),p=verge+side*(h-.5);
        rect(i*.74-2.83,p-.27,.95,.36+.48*h,'#d9ae8052');
        rect(i*.73-2.81,p-h*.54,.18,.12,i%3?'#dbbd986e':'#49372784');
      }
      const v=(b-.5)*(r.width-2.6);
      if(a<.23){
        const l=1.4+b*2.3;
        rect(-l/2,v-.56,l,1.15,'#4f483e4d');
        rect(-l/2+.09,v-.52,l-.14,.99,'#4d505294');
        for(let i=0;i<6;i++)rect(-l/2+hash(i,y)*l,v-.62+.95*hash(x,i),.31,.28,'#aca18d48');
      }else if(a>.67){
        const points=Array.from({length:7},(_,i)=>[i*.39-1.3,v+hash(i,x)*.53+i*.15]);
        stripe(c,points,.075,'#342e2c86');
        stripe(c,[points[3],[.14,v+.28],[.24,v-.24]],.064,'#362f2b7e');
      }
    });
  });
}

// Use the same upstream distances as traffic at the Amar signals. A small
// amount of the worn white paint survives on either side of the junction.
function amarApproach(c,r,view,shoulder){
  if(view.left>42||view.right< -58||view.top>66||view.bottom< -1)return;
  const side=r.id===103404832;
  if(side){
    stations(r.poly,view,Infinity,23,(x,y,dx,dy)=>local(c,x,y,dx,dy,rect=>{
      rect(-.12,.42,.31,3.54,'#f6efd9b5');
      for(let i=-4;i<=4;i++)rect(-4.42,i*.93-.22,2.26,.44,'#ede6d19c');
    }));
    return;
  }
  const east=r.id===239844585,node=east?-43.1:-28.2;
  const i=r.poly.findIndex(([x])=>x===node);
  if(i<1)return;
  stations([r.poly[i],r.poly[i-1]],view,Infinity,10,(x,y,dx,dy)=>local(c,x,y,dx,dy,rect=>{
    rect(-.17,-4.12,.33,8.16+shoulder,'#ede6d1bb');
    for(let j=0;j<8;j++)rect(-.12,j-3.89,.25,hash(j,x)*.36,'#726a638f');
  }));
  stations(r.poly,view,6.4,2,(x,y,dx,dy)=>{
    if(x<(east?-22:-16)||x>(east?36:17))return;
    local(c,x,y,dx,dy,rect=>{
      rect(-1.32,-.1-shoulder/2,2.64,.2,'#f4ecd6aa');
      rect(hash(x,y)*2-1,-.1-shoulder/2,.37,.15,'#8581798f');
    });
  });
}

function markings(c,r,view,joins,shoulder){
  const {width:w,kind:k,poly:p}=r,big=arterial(k);
  if(trail(k)||loose(r))return;
  const lanes=Math.max(1,Math.min(6,Number(r.lanes)||Math.round(w/3.5))),half=w/2;
  const laneOffset=i=>(w+shoulder)*(i/lanes-.5)-shoulder/2;
  c.lineCap='butt';
  if(big){
    for(let i=0;i<lanes;i++){
      const v=laneOffset(i+.5);
      for(const edge of [-.7,.7])stripe(c,p,.74,'#25282c0e',[],v+edge);
    }
    wear(c,r,view,shoulder);
  }
  const sideStreet=r.id===103404832;
  if(sideStreet||r.id===239844585||r.id===250162145)amarApproach(c,r,view,shoulder);
  if((big||r.laneMarkings)&&r.laneMarkings!==false&&!baner(r)){
    // Only two running lanes fit between the stands. Keep the divider
    // but resume the outer dashes only past the wide end of the taper.
    const lines=sideStreet?p.slice(2,14):p;
    for(const side of [-1,1])stripe(c,lines,.12,'#f1dcc554',[],side*(half-.37)-(side<0?shoulder:0));
    for(let i=1;i<lanes;i++){
      const offset=laneOffset(i);
      if(!r.oneway&&offset===0&&lanes>=4){
        stripe(c,lines,.6,'#3f4443');stripe(c,lines,.5,'#cf9f47',[1.15,1.15]);
      }else{
        if(sideStreet){
          c.save();c.beginPath();c.rect(-26*S,-120*S,32*S,12*S);c.clip();
        }
        stripe(c,lines,.15,'#f7eede83',[2.5,3.7],offset);
        if(sideStreet)c.restore();
      }
    }
    if(r.oneway&&k==='trunk')stations(p,view,54,19,(x,y,dx,dy)=>{
      local(c,x,y,dx,dy,rect=>{
        const v=laneOffset(.5);
        rect(-1.45,v-.09,2.0,.18,'#e7dfccbe');
        for(let j=0;j<6;j++)rect(.3+j*.16,v-.48+j*.08,.18,.96-j*.16,'#e7dfccbe');
      });
    });
  }
  if(w>=4)stations(p,view,26,6+hash(r.id,9)*13,(x,y,dx,dy)=>{
    const side=r.oneway?-1:hash(Math.floor(x),Math.floor(y))>.5?1:-1;
    local(c,x,y,dx,dy,rect=>{
      const v=side*(half+shoulder-.35);
      rect(-.48,v-.25,.99,.5,'#3a4140');
      for(let i=0;i<5;i++)rect(-.4+i*.18,v-.21,.074,.42,'#7b8077');
      rect(-.5,v-.3,1,.08,'#c7b594');
      if(hash(r.id,x)>.6){
        rect(-1,v*.58,2.5,1,'#4d494736');rect(-.9,v*.58+.13,2.3,.8,'#56575452');
      }
    });
  });
  if(big&&!baner(r)&&k!=='trunk'){
    // Approach lines and zebras are tied to shared way nodes at intersections.
    let last=-Infinity,run=0;
    for(let i=0;i<p.length;i++){
      const [x,y]=p[i];
      if(i)run+=Math.hypot(x-p[i-1][0],y-p[i-1][1]);
      const cross=joins.get(x+','+y);
      if(!cross||cross.size<2||run-last<44)continue;
      const other=[...cross].find(q=>q!==r&&q.width>=6&&q.kind!=='service'&&!baner(q));
      if(!other)continue;
      const j=i>0?i-1:i+1,[bx,by]=p[j],l=Math.hypot(bx-x,by-y);
      if(!l)continue;
      const sign=i>0?1:-1,dx=sign*(x-bx)/l,dy=sign*(y-by)/l;
      const d=-(other.width*.5+3.45);
      local(c,x,y,dx,dy,rect=>{
        for(let v=-half-shoulder+.52;v<half-.5;v+=.93)rect(d,v,2.36,.47,'#e9e1ccbf');
        rect(d-1.6,-half-shoulder+.34,.28,w+shoulder-.68,'#e8e2cbaf');
      });
      last=run;
    }
  }
  c.lineCap='round';
}

// Two separately surveyed carriageways vary in separation at each bend.
// Follow the midpoint between them and leave actual junction mouths open.
function median(c,view,roads){
  const pair=roads.filter(r=>baner(r)&&r.oneway);
  if(pair.length<2)return;
  // Amar Paradigm has a worn crossing east of the junction, before the
  // short divider nose. Its faded paint runs across both carriageways.
  const junction=pair.find(r=>r.id===239844585);
  if(junction&&view.left< -24&&view.right> -40&&view.top<41&&view.bottom>18){
    const angle=Math.atan2(10.6,23.8);
    local(c,-31.8,29.2,Math.cos(angle),Math.sin(angle),rect=>{
      for(let i=0;i<20;i++){
        const v=-8.7+i*.9+roadShoulder(junction)*(2*i/19-1);
        const wear=hash(i,9);
        rect(-1.44,v,2.78,.36,'#eee9d69c');
        rect(-1.38+wear*1.7,v,.32+wear*.46,.36,'#7b78747a');
        for(let j=0;j<4;j++)rect(hash(i,j)*2.5-1.36,v+hash(j,i)*.21,.27,.15,'#77736c9c');
      }
    });
  }
  const east=r=>r.poly.at(-1)[0]>r.poly[0][0];
  const opposite=[],crossings=[];
  for(const r of roads){
    if(baner(r)?east(r):r.width<4||r.kind==='service'||trail(r.kind))continue;
    for(let i=1;i<r.poly.length;i++){
      const a=r.poly[i-1],b=r.poly[i];
      if(!touchesTile([a,b],view))continue;
      (baner(r)?opposite:crossings).push({a,b,w:r.width});
    }
  }
  if(!opposite.length)return;
  for(const r of pair.filter(east)){
    stations(r.poly,view,1.18,.59,(x,y,dx,dy)=>{
      let gap=13,mx,my;
      for(const {a,b} of opposite){
        const [u,v,d]=segment(x,y,a,b);
        if(d>=gap||Math.abs((u-x)*dx+(v-y)*dy)>1.6)continue;
        gap=d;mx=(x+u)/2;my=(y+v)/2;
      }
      if(gap<5||gap===13)return;
      if(junction&&amarCrossing(mx,.82))return;
      for(const {a,b,w} of crossings){
        if(segment(mx,my,a,b)[2]<w*.5+.66)return;
      }
      const wear=hash(mx*10,my*10);
      local(c,mx,my,dx,dy,rect=>{
        rect(-.64,-.57,1.3,1.18,'#483c3085');
        if(wear<.045){
          rect(-.47,-.24,.7,.48,'#aa9c827a');
          rect(-.08,.12,.42,.24,'#675d4c91');
          return;
        }
        rect(-.6,-.37,1.21,.75,'#6d6559');
        rect(-.59,-.49,1.16,.59,'#ddd3bc');
        rect(-.59,-.49,1.16,.59,wear>.5?'#ad9b7959':'#85776472');
        rect(-.59,-.47,.11,.65,'#5d52489c');
        rect(-.54,-.52,1.1,.09,'#f9ecd4ac');
        rect(-.56+wear*.79,-.18,.18,.34,'#8c7b6492');
        if(wear<.34)rect(.29,-.5,.3,.22,'#695b498e');
      });
    });
  }
}

// Carry spacing across every bend. The span outside Krushnai starts just
// beyond the shops, between the two carriageways. Both cameras share it.
const supports=new WeakMap();
// A track can run over a lane, but its columns must stand beside it.
// Lay them out once against the whole road grid, independent of the
// camera and tile bounds. Keep the deck attachment for offset beams.
function footing(x,y,dx,dy,grid,paths){
  const edges=[];
  const box={left:x-22,right:x+22,top:y-22,bottom:y+22};
  for(const r of nearby(grid,box,'roads').roads){
    if(!streetKinds.has(r.kind)||!publicWay(r))continue;
    for(let i=1;i<r.poly.length;i++){
      const a=r.poly[i-1],b=r.poly[i];
      if(segment(x,y,a,b)[2]<22)edges.push([r,a,b]);
    }
  }
  function clear(u,v){
    for(const [r,a,b] of edges){
      const side=(v-a[1])*(b[0]-a[0])-(u-a[0])*(b[1]-a[1]);
      // The inside kerbs of paired roads share a narrow centre divider.
      const margin=r.oneway&&side>0&&r.width>=8?-.28:1.08;
      if(segment(u,v,a,b)[2]<roadExtent(r,v,side)+margin)return false;
    }
    return paths.canWalk(u,v);
  }
  for(const along of [0,4,-4,8,-8]){
    const a=x+dx*along,b=y+dy*along;
    for(let i=0;i<=70;i++){
      const across=(i%2?1:-1)*Math.ceil(i/2)*.25;
      const u=a-dy*across,v=b+dx*across;
      if(clear(u,v))return [u,v,a,b];
    }
  }
  // Leave a longer span across a junction if both verges are occupied.
}

export function metroPiers(road,grid,paths){
  if(grid||!supports.has(road)){
    const points=[];
    if(!road.name?.includes('Shivajinagar')){
      stations(road.poly,null,27,road.id===1481571381?23:11,(x,y,dx,dy)=>{
        const a=x-dy*2.22,b=y+dx*2.22;
        const pier=grid&&paths.region.contains(a,b)?footing(a,b,dx,dy,grid,paths):[a,b];
        if(pier)points.push(pier);
      });
    }
    supports.set(road,points);
  }
  return supports.get(road);
}

// The Pink Line runs on paired viaducts. Cast the shade first, then piers,
// concrete fascia, sleepers and the narrow specular edge of each steel rail.
function metro(c,view,lines,depth,overlay,deckHeight){
  const lift=deckHeight/depth-11.15;
  for(const {poly} of lines)stripe(c,poly,6.8,'#292a3648');
  const deck=(poly,h,width,ink,offset=0,dash=[])=>{
    c.save();c.translate(-(h+lift)*S,-(h+lift)*S);
    stripe(c,poly,width,ink,dash,offset);
    c.restore();
  };
  for(const road of lines){
    for(const [x,y,ax=x,ay=y] of metroPiers(road)){
      if(x<view.left-20||x>view.right+20||y<view.top-20||y>view.bottom+20)continue;
      const u=x*S,v=y*S;
      const concrete=(l,r,a,b,h,k,col)=>{
        c.fillStyle=col;c.beginPath();
        c.moveTo(u+(l-h)*S,v-(l+h)*S);c.lineTo(u+(r-h)*S,v-(r+h)*S);
        c.lineTo(u+(b-k)*S,v-(b+k)*S);c.lineTo(u+(a-k)*S,v-(a+k)*S);
        c.fill();
      };
      const band=(left,right,y0,y1,color)=>concrete(left,right,left,right,y0,y1,color);
      const column=(l,r,a,b,color)=>band(l*.65,r*.65,a,b,color);
      column(-1.24,1.26,-.31,.29,'#55534f');
      column(-1.04,1.04,.27,7.9+lift,'#716e69');
      column(-1.01,.27,.27,7.62+lift,'#bdb7a7');
      column(-.94,-.69,.3,7.61+lift,'#d8d0ba');
      column(-.63,-.57,.8,7.61+lift,'#a29b90');
      column(-1.02,.95,1.76,1.9,'#857f74');
      column(-1.02,1.02,.36,1.14,'#555050');
      column(-1.02,.36,.65,1.07,'#d19e49');
      if(Math.hypot(ax-x,ay-y)>1){
        const arm=[[x,y],[ax,ay]];
        deck(arm,7.64,1.88,'#686461');
        deck(arm,8.24,1.88,'#aaa69d');
      }
      concrete(-.65,.65,-3.13,3.13,6.03+lift,7.94+lift,'#837f75');
      concrete(-.65,.2,-3.13,.44,6.03+lift,7.94+lift,'#c5beab');
      band(-3.32,3.32,7.9+lift,8.62+lift,'#635f5b');
      band(-3.33,2.83,8.02+lift,8.27+lift,'#afaa9e');
    }
  }
  // The piers are behind the road traffic, the deck crosses above it.
  if(overlay)c=overlay;
  // Continuous pours avoid a visible seam where the two viaduct halves meet.
  for(const [h,width,ink] of [
    [8.2,5.15,'#595956'],[8.6,5.6,'#807e78'],[9.24,5.9,'#a19f95'],
    [9.8,6,'#c7c0ad'],[10.35,6.04,'#beb8a8'],[10.76,6.16,'#dfd7c3'],
    [11.12,6.1,'#ada99d']
  ])for(const {poly} of lines)deck(poly,h,width,ink);
  c.lineCap='butt';
  for(const {poly} of lines){
    deck(poly,11.15,3.19,'#8d877c');
    deck(poly,11.16,2.48,'#726e68',0,[.24,.51]);
    for(const s of [-1,1]){
      deck(poly,11.2,.23,'#4d4946',s*.78);
      deck(poly,11.3,.13,'#e6dcc4',s*.78);
    }
    deck(poly,11.27,.39,'#73726b',-2.74);
    deck(poly,11.58,.43,'#efe2c9',-2.74);
    deck(poly,11.56,.13,'#7e7c75',-2.95,[.12,2.43]);
    stations(poly,view,3.6,1,(x,y,dx,dy)=>{
      const side=dx-dy>=0?1:-1;
      const u=x-dy*3*side,v=y+dx*3*side;
      const h=hash(x,y)>.48?8.96:9.58;
      const joint=[[u,v],[u+10.83-h,v+10.83-h]];
      deck(joint,10.83,.095,'#675f5373');
    });
  }
}

export function drawGround(c,view,point,roads,areas,night,overlay,buildings){
  const [ox,oy]=point(0,0),[ux,uy]=point(1,0),[vx,vy]=point(0,1);
  c.save();
  c.transform((ux-ox)/S,(uy-oy)/S,(vx-ox)/S,(vy-oy)/S,ox,oy);
  c.lineCap=c.lineJoin='round';
  c.fillStyle=material(c,'earth');
  c.fillRect((view.left-4)*S,(view.top-4)*S,(view.right-view.left+8)*S,(view.bottom-view.top+8)*S);
  dryLots(c,view);
  const landuses=[...areas].sort((a,b)=>landLayer(a.kind)-landLayer(b.kind)||a.id-b.id);
  for(const a of landuses)area(c,a,view);
  paintSetbacks(c,view,buildings,S,material);
  const ways=roads.filter(r=>!onDeck(r)&&touchesTile(r.poly,view)).sort((a,b)=>a.width-b.width||a.id-b.id);
  const joins=new Map(),rails=ways.filter(r=>r.kind==='rail');
  for(const r of ways){
    if(r.kind==='rail'||r.width<5)continue;
    for(const [x,y] of r.poly){
      const key=x+','+y;
      if(!joins.has(key))joins.set(key,new Set());
      joins.get(key).add(r);
    }
  }
  for(const raised of [false,true]){
    const level=ways.filter(r=>r.kind!=='rail'&&!!r.bridge===raised);
    for(const r of level)sidewalks(c,r,roadShoulder(r));
    for(const r of level)surface(c,r,view,roadShoulder(r));
    for(const r of level)markings(c,r,view,joins,roadShoulder(r));
    for(const r of level)if(r.kind==='residential')localSurface(c,r,view);
    median(c,view,level);
  }
  if(rails.length){
    if(overlay){
      overlay.save();
      overlay.transform((ux-ox)/S,(uy-oy)/S,(vx-ox)/S,(vy-oy)/S,ox,oy);
      overlay.lineCap=overlay.lineJoin='round';
    }
    metro(c,view,rails,uy+vy-2*oy,overlay,oy-point(0,0,metroHeight)[1]);
    overlay?.restore();
  }
  c.restore();
  bypassShade(c,point,view);
}

const vehicles=new Map();
const colours=[
  ['#ece2ca','#c6c6b8','#808e8d'],['#b4c3c4','#86969f','#5b6f7d'],
  ['#577184','#3b566c','#28394d'],['#d4714d','#ad4036','#733235']
];

function paintVehicle(c,type,seed,angle,lit){
  const fx=Math.cos(angle),fy=Math.sin(angle),side=fx>=fy?1:-1,front=fx+fy>=0?1:-1;
  const parked=type==='parked',bus=type==='bus',auto=type==='auto',scooter=type==='scooter'||parked;
  const lengthScale=bus?1:scooter?1.24:auto?1.15:1.04;
  const heightScale=bus?10.2:scooter?12.7:11.4;
  const [l,w]=bus?[5.85,1.41]:auto?[1.68,.88]:scooter?[1.05,.39]:[2.32,1.02];
  const steel='#b9b3a3',black='#292931',trim='#414148',glass='#365566',sky='#7495a0',glint='#c0d1c7';
  const sun='#ffe4a3',yellow='#e7ac28',rear='#d2462d',ivory='#e9dbbd';
  const paint=bus?(seed%2?['#de7352','#b44935','#7d322c']:['#77ae7c','#37805d','#2b5b51']):
    auto?['#474646','#303238','#242830']:colours[seed%colours.length];
  const face=side*(fx+fy)>0?paint[1]:paint[2],nose=front*(fy-fx)>0?paint[1]:paint[2];
  const v=side*w,f=front*l;
  const pos=([u,v,z])=>{
    u*=lengthScale;v*=bus?1:auto?1.19:scooter?1.26:1.13;
    return [Math.round(5*((fx-fy)*u-(fx+fy)*v)),Math.round(2.7*((fx+fy)*u+(fx-fy)*v)-heightScale*z)];
  };
  const dot=(q,col,b=1,h=1)=>{
    const [x,y]=pos(q);c.fillStyle=col;c.fillRect(x-Math.floor(b/2),y-Math.floor(h/2),b,h);
  };
  const shape=(pts,col)=>{
    c.beginPath();
    for(const p of pts)c.lineTo(...pos(p));
    c.closePath();c.fillStyle=col;c.fill();
  };
  const line=(a,b,col)=>{
    const [x,y]=pos(a),[u,v]=pos(b),n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    c.fillStyle=col;
    for(let i=0;i<=n;i++)c.fillRect(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),1,1);
  };
  const roof=(a,b,d,z,col)=>shape([[a,-d,z],[a,d,z],[b,d,z],[b,-d,z]],col);
  const panel=(a,b,z,h,col,d=v)=>shape([[a,d,z],[b,d,z],[b,d,h],[a,d,h]],col);
  const end=(a,b,z,h,col,u=f)=>shape([[u,a,z],[u,b,z],[u,b,h],[u,a,h]],col);
  const rim=(a,b,z,w,col)=>line([a,w,z],[b,w,z],col);
  const wheel=(u,s,r)=>{
    const [x,y]=pos([u,s,r]);
    const a=Math.max(1,Math.abs(fx-fy)*5*r+.95),b=r*heightScale;
    c.fillStyle='#202127';c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
    dot([u,s,r],'#737773',Math.max(1,Math.round(a*1.25)),Math.round(b));
    dot([u,s,r],'#c7c4ae',2,2);dot([u,s,r*.56],trim);
  };
  const shadow=(ox,oy,a,b,col)=>{
    c.save();c.translate(ox,oy);roof(-a,a,b,0,col);c.restore();
  };
  shadow(4,1,l+.22,w+.18,'#312b323b');
  shadow(0,0,l,w,'#292a306c');
  if(lit){
    for(const s of [-1,1]){
      const k=w*.62*s;
      for(let d=1;d<=5;d++){
        const end=.24+d*.22;
        shape([[l,k-.24,.09],[l,k+.24,.09],[l+d,k+end,0],[l+d,k-end,0]],'#ffe39c19');
      }
    }
  }
  if(scooter){
    for(const u of [-.72,.74])wheel(u,0,.28);
    panel(-.93,.13,.36,.73,face);
    end(-w,w,.43,.74,nose,-.93);
    panel(.05,.67,.26,.38,trim);
    line([.63,0,.33],[.44,0,1.04],steel);
    shape([[.49,v,.32],[.34,v,1.02],[.54,v,1.03],[.7,v,.39]],paint[1]);
    rim(.45,.9,.55,v*.67,paint[0]);
    rim(-.87,.18,.68,v,paint[0]);
    roof(-.91,-.04,w,.8,black);
    rim(-.87,-.07,.73,v,trim);
    rim(-.91,-.5,.88,v,steel);
    for(const s of [-1,1]){
      const d=s*w;
      line([.42,d,1.03],[.37,d*1.5,1.27],trim);
      dot([.37,d*1.5,1.27],black,3,2);
      dot([.37,d*1.5,1.32],sky,2,1);
    }
    line([.41,-w,1.08],[.41,w,1.08],black);
    dot([.5,0,1],paint[0],5,4);
    dot([.55,0,1],lit?sun:ivory,3,2);
    dot([-.93,0,.65],rear,3,2);dot([-.93,0,.44],ivory,3,1);
    if(parked){
      line([-.04,v,.33],[-.25,v*1.4,0],black);
      dot([-.25,v*1.4,0],black,3,1);
      return;
    }
    const shirt=['#c58550','#bfc6b9','#497e7b','#865452'][seed%4];
    line([-.24,v,.82],[.12,v,.66],'#282834');
    line([.12,v,.66],[.1,v,.31],'#383a47');
    line([.09,v,.32],[.32,v,.35],'#2c2927');
    panel(-.47,.06,.78,1.46,shirt,v*.66);
    dot([-.18,0,1.18],shirt,6,9);
    line([-.32,v*.52,.85],[-.32,v*.52,1.38],'#362b322e');
    line([-.14,v*.7,1.32],[.13,v,1.05],shirt);
    line([.16,v,1.04],[.43,v,1.13],'#b78263');
    dot([0,0,1.64],black,6,6);dot([.07,0,1.86],trim,4,2);
    dot([.23,0,1.61],sky,2,2);dot([.12,0,1.83],glint);
    return;
  }
  const axles=bus?[-3.55,3.58]:auto?[-1.14]:[-1.47,1.47];
  const r=bus?.48:.32;
  for(const u of axles)wheel(u,-v*.87,r);
  const belt=bus?1.3:auto?.84:.82;
  roof(-l+.05,l-.05,w*.9,.33,black);
  panel(-l,l,.26,belt,face);end(-w,w,.26,belt,nose);
  roof(-l,l,w,belt,paint[0]);
  rim(-l,l,.27,v,black);
  line([f,-w,.28],[f,w,.28],black);
  if(bus){
    panel(-l,l,1.28,2.97,ivory);end(-w,w,1.28,2.97,ivory);
    rim(-l,l,1.19,v,'#ffac47');
    rim(-l,l,.98,v,paint[0]);
    rim(-l,l,.49,v,paint[2]);
    for(let i=0;i<10;i++){
      const a=-l+.18+i*1.13,b=a+1;
      if(side<0&&(i===4||i===9)){
        panel(a,b,.34,2.81,black);panel(a+.08,b-.08,.69,2.7,glass);
        line([a+.5,v,.39],[a+.5,v,2.75],steel);rim(a,b,.33,v,yellow);
      }else{
        panel(a,b,1.56,2.79,black);
        panel(a+.05,b-.05,1.62,2.68,lit?'#997355':glass);
        rim(a,b,2.54,v,lit?sun:sky);
        if((i+seed)%3){
          dot([a+.48,v,1.98],'#b08667',2,3);
          dot([a+.48,v,2.12],black,3,1);
          dot([a+.48,v,1.72],trim,4,2);
        }
        rim(a,b,2.29,v,trim);
        line([a+.05,v,2.68],[a+.36,v,2.39],glint);
      }
    }
    const o=lit?'#ffcd70':'#ffae52';
    panel(-2.74,-1.37,.6,1.04,'#eee2b9');
    for(let i=0;i<4;i++)rim(-5.58,-4.57,.6+i*.11,v,paint[2]);
    end(-1.3,1.3,1.24,2.95,black);end(-1.18,1.18,1.35,2.46,glass);
    end(-1.13,.04,1.38,2.41,sky);
    line([f,-1.14,2.38],[f,1.14,2.38],glint);
    line([f,0,1.29],[f,0,2.47],trim);
    for(let i=0;i<5;i++)dot([f,-.82+i*.38,2.72],o,2,1+i%2);
    line([f,-.71,1.37],[f,-.19,1.75],black);
    roof(-l,l,w,2.98,'#d9d4bc');
    rim(-l,l,3,v,'#f4ebcb');
    for(let i=-4;i<=4;i+=2)line([i,-1.28,3],[i,1.28,3],'#b2ae9f');
    roof(-2.95,.66,.95,3.07,'#a4a59c');roof(-2.99,.62,.91,3.22,'#e4dfcb');
    for(let i=0;i<7;i++)line([-2.6+i*.29,-.57,3.24],[-2.6+i*.29,.59,3.24],'#8d8f8a');
    line([l,v,2.72],[l+.15,v*1.3,2.68],black);dot([l+.15,v*1.3,2.46],black,2,4);
  }else if(auto){
    // Two open bays, black canvas rear, yellow nose and rolled canopy.
    panel(-l,1.32,.78,1.94,black);
    panel(-1.14,.22,.8,1.64,'#463631');panel(.32,1.13,.85,1.62,'#353a39');
    dot([.48,v,1.26],'#af8769',4,5);dot([.48,v,1.46],black,4,2);
    dot([.43,v,1.01],'#bda884',5,4);
    line([.56,v,1.08],[.85,v,.96],'#c49066');
    line([-1.17,v,.89],[-1.17,v,1.66],'#8d7551');
    rim(-l,1.51,.85,v,yellow);
    line([.17,v,.73],[.17,v,1.72],steel);
    line([1.29,v,.83],[1.13,v,1.81],yellow);
    if(front>0){
      shape([[l,v,.76],[1.29,v,.78],[1.3,v,1.85]],'#c58a29');
      shape([[l,-w,.76],[l,w,.76],[1.35,w,1.92],[1.35,-w,1.92]],'#d79b25');
      const glassEdge=side*.69;
      shape([[l,-.69,.99],[l,.69,.99],[1.39,.69,1.68],[1.39,-.69,1.68]],glass);
      shape([[l,-glassEdge,.99],[l,-.14*side,.99],[1.39,.08*side,1.68],[1.39,-glassEdge,1.68]],sky);
      line([1.39,-.65,1.65],[1.39,.65,1.65],glint);
      line([1.54,glassEdge,1.13],[1.41,glassEdge,1.69],yellow);
      end(-w,w,.55,.94,yellow);
      line([l,-.78,.95],[l,.78,.95],sun);
      dot([f,0,.72],black,4,3);dot([f,0,.72],lit?sun:ivory,2,2);
    }else{
      end(-w,w,.84,1.93,black);
      end(-.53,.53,1.14,1.56,glass);
      end(-.47,.47,1.31,1.49,sky);
      for(let i=0;i<3;i++)line([f,-.49,.42+i*.12],[f,.49,.42+i*.12],trim);
    }
    panel(-l,1.32,1.69,1.94,'#d28d1e');
    roof(-l,1.35,w,1.93,'#f0b531');
    for(const u of [-1.21,.67])line([u,-w*.91,1.94],[u,w*.91,1.94],'#e4a128');
    rim(-l,1.35,1.93,v,'#ffdb72');
    rim(-1.48,1.13,1.95,-v*.66,'#ffcd5d');
    dot([-.65,v,.43],yellow,3,1);
    dot([1.31,v*1.18,1.35],black,2,2);
    if(front>0||Math.abs(fx-fy)>1.25){
      wheel(1.57,0,.26);
      dot([1.63,0,.48],trim,5,2);
    }
  }else{
    const base=-1.82,cap=-1.32,hood=1.18;
    shape([[base,v,.8],[cap,v*.81,1.56],[.63,v*.81,1.56],[hood,v,.8]],glass);
    shape([[cap+.07,v*.81,1.5],[-.25,v*.81,1.5],[-.25,v,.91],[base+.17,v,.91]],sky);
    line([-.12,v,.77],[-.13,v*.81,1.57],trim);
    line([.22,v*.81,1.5],[.48,v,1.23],glint);
    for(const a of [-.2,1.03]){
      line([a,v,.32],[a,v,.79],paint[2]);
      dot([a-.2,v,.74],steel,2,1);
    }
    rim(-1.26,1.27,.32,v,paint[2]);
    line([f,-.46,.62],[f,.46,.62],front>0?black:steel);
    const a=front>0?hood:base,b=front>0?.63:cap;
    shape([[a,-w,.84],[a,w,.84],[b,w*.81,1.57],[b,-w*.81,1.57]],glass);
    shape([[a,-.87,.87],[a,0,.87],[b,-.18,1.53],[b,-.73,1.53]],sky);
    line([b,-.78,1.56],[b,.78,1.56],glint);
    roof(cap,.63,w*.82,1.6,paint[0]);
    rim(cap,.63,1.6,-w*.73,'#e2dac1');
    rim(cap,.62,1.6,w*.71,paint[1]);
    line([l-.22,-.74,.85],[l-.22,.74,.85],paint[1]);
    line([-.14,v*.82,1.54],[.03,v*.92,1.29],glint);
    rim(-l,l,.85,v,paint[0]);
    dot([1.06,v*1.09,.99],paint[0],3,2);
  }
  for(const axle of axles)wheel(axle,v,r);
  const lamps=front>0?(lit?'#fffaad':'#ece9d9'):(lit?'#ff6237':rear);
  if(!auto||front<0)for(const s of [-1,1])dot([f,s*w*.78,bus?.89:.65],lamps,bus?4:2,2);
  if(!auto||front<0)dot([f,0,bus?.53:.4],auto||bus?yellow:ivory,4,1);
}

export function drawVehicle(c,point,x,y,dx,dy,type,seed=0,night=0){
  const [u,v]=point(x,y),heading=Math.round(Math.atan2(dy,dx)*16/Math.PI);
  const angle=heading*Math.PI/16,lit=type!=='parked'&&night>.4,variant=Math.abs(Math.floor(seed))%4;
  if(typeof document==='undefined'){
    c.save();c.translate(u,v);paintVehicle(c,type,variant,angle,lit);c.restore();return;
  }
  const key=[type,heading,variant,lit].join('/');
  let sprite=vehicles.get(key);
  if(!sprite){
    sprite=document.createElement('canvas');
    sprite.width=(type==='bus'?112:56)+(lit?96:0);sprite.height=(type==='bus'?116:68)+(lit?36:0);
    const g=sprite.getContext('2d');g.translate(sprite.width/2,sprite.height/2+12);
    paintVehicle(g,type,variant,angle,lit);
    vehicles.set(key,sprite);
  }
  c.drawImage(sprite,Math.round(u)-sprite.width/2,Math.round(v)-sprite.height/2-12);
}
