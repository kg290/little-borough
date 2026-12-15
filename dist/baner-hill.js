import {nearby,segment} from './baner-world.js';
import {altitude} from './baner-terrain.js';
import {hillVisibility} from './baner-sky.js';
import {surface} from './baner-canvas.js';

// Baner Hill, the south switchbacks and the two Pashan crest paths.
// Match the short unnamed links as well, but leave the Tukai steps alone.
const park=1318966999,tank=1096884113;
const trails=new Set([
  112862515,112862580,112859913,92000600,395965319,395965321,395965322,
  396859903,1105447692,1105447693,1308789535,1308789536,1308789537,
  1308789538,1308789539,1340261407,1482549836,1482549837,1482550917
]);
const ridge=({left,top,right,bottom})=>right>=250&&left<=2130&&bottom>=880&&top<=2250;
function random(seed){
  let n=Math.imul(seed,0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
}
function polygon(c,points,colour){
  c.fillStyle=colour;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();c.fill();
}
function trace(c,poly){
  c.moveTo(...poly[0]);
  for(let i=1;i<poly.length;i++)c.lineTo(...poly[i]);
}

const grit=[];
function chips(index){
  if(grit[index])return grit[index];
  const image=surface(24,32),c=image.getContext('2d'),rand=random(index);
  c.scale(8,8);c.translate(.65,2);
  for(const side of [-1,1]){
    const t=side*(.56+rand()*.37);
    c.fillStyle=rand()<.5?'#d7a16d':'#c79862';c.fillRect(-.3,t-.15,1+rand(),.31);
    c.fillStyle=rand()<.5?'#95753a8a':'#56603775';c.fillRect(-.6,side*1.27-.23,.7+rand(),.47);
  }
  for(let j=0;j<9;j++){
    const l=rand()*1.33,m=(rand()-.5)*3.48,w=.09+rand()*.32;
    c.fillStyle=Math.abs(m)>1.2?'#4f502e9c':'#78443486';c.fillRect(l,m,w,.18);
    c.fillStyle=j%4?'#e1bb8275':'#ecd7a8bf';c.fillRect(l-.08,m-.08,w*.82,.16);
  }
  grit[index]=image;
  return image;
}

// Start at the first point of the *way*, not the tile edge. Pebbles and
// the worn centre therefore stay put as the camera crosses a tile seam.
function trail(c,r,view){
  const path=r.id===112862515?r.poly.filter(p=>p[1]>=880):r.poly;
  if(path.length<2)return;
  c.beginPath();trace(c,path);
  for(const [width,ink] of [[3.2,'#80603a57'],[2.34,'#987148'],[1.83,'#be8c58'],[1.2,'#d7a26c']]){
    c.strokeStyle=ink;c.lineWidth=width;c.stroke();
  }
  if(typeof document==='undefined')return;
  let at=0;
  for(let k=1;k<path.length;k++){
    const [x,y]=path[k-1],[u,v]=path[k],length=Math.hypot(u-x,v-y);
    if(!length)continue;
    const dx=(u-x)/length,dy=(v-y)/length;
    for(;at<length;at+=1.17){
      const a=x+dx*at,b=y+dy*at;
      if(a<view.left-4||a>view.right+4||b<view.top-4||b>view.bottom+4)continue;
      c.save();c.transform(dx,dy,-dy,dx,a,b);
      const index=(r.id+k*101+Math.floor(at*10))%31;
      c.drawImage(chips(index),-.65,-2,3,4);
      c.restore();
    }
    at-=length;
  }
}

// Tile a transparent 108 m square of stone chips and dry earth in world
// coordinates. The two-cell bleed wraps even the largest grass patches.
let pattern;
function soilTexture(ctx){
  if(typeof document==='undefined')return '#9471385e';
  if(pattern)return pattern;
  const image=surface(432,432),c=image.getContext('2d');
  c.scale(4,4);c.fillStyle='#9471385e';c.fillRect(0,0,108,108);
  for(let i=-2;i<14;i++)for(let j=-2;j<14;j++){
    const rand=random((i+12)%12+1024*((j+12)%12)),u=i*9+rand()*7,v=j*9+rand()*7;
    const soil=rand()<.35,colour=soil?'#ae744f4d':rand()<.5?'#55652b46':'#c9ae5353';
    c.beginPath();
    for(let k=0;k<9;k++){
      const r=3+rand()*7,t=k*.698;
      c.lineTo(u+Math.cos(t)*r,v+Math.sin(t)*r*.76);
    }
    c.fillStyle=colour;c.fill();
    for(let k=0;k<16;k++){
      const s=u+rand()*10-5,t=v+rand()*9-4,w=.13+rand()*(soil?1.4:.69);
      c.fillStyle=soil?'#60473263':'#36452458';c.fillRect(s,t,w,.3);
      c.fillStyle=soil?'#e8b47f88':'#d6c3658a';c.fillRect(s-.12,t-.16,w*.73,.19);
    }
  }
  pattern=ctx.createPattern(image,'repeat');
  return pattern;
}

// Bake the exposed soil, flat stone chips and grassy shelves in map metres.
// The two cameras have different axes, including after a 45° turn.
export function hillGround(c,point,view,roads,areas){
  if(!ridge(view))return;
  const meadow=areas.find(a=>a.id===park),paths=roads.filter(r=>trails.has(r.id));
  if(!meadow&&!paths.length)return;
  const [x,y]=point(0,0),[u,v]=point(1,0),[a,b]=point(0,1);
  c.save();c.transform(u-x,v-y,a-x,b-y,x,y);
  if(meadow){
    c.save();c.beginPath();trace(c,meadow.poly);c.closePath();
    const pitch=areas.find(a=>a.id===1308790559);
    if(pitch){trace(c,pitch.poly);c.closePath();}
    c.clip('evenodd');
    c.scale(.25,.25);
    c.fillStyle=soilTexture(c);
    c.fillRect(view.left*4,view.top*4,(view.right-view.left)*4,(view.bottom-view.top)*4);
    c.restore();
  }
  c.lineJoin=c.lineCap='round';
  for(const r of paths)trail(c,r,view);
  c.restore();
}

// Way 1096884113 is a circular reservoir. Keep the 19 surveyed sides and
// the estimated height, with concrete lift lines instead of shop windows.
export function hillFacade(c,w,h,m,b){
  if(b.id!==tank)return false;
  const rand=random(m.edge??0);
  c.fillStyle=m.shadow?'#716b62':'#aba692';c.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){
    const y=Math.floor(h*i/7);
    c.fillStyle='#443c3942';c.fillRect(0,y,w,1);
    c.fillStyle='#fbf4ce47';c.fillRect(0,y+1,w,1);
  }
  for(let i=0;i<w;i+=2){
    c.fillStyle=i%4?'#4938292e':'#d6c49733';c.fillRect(i,0,1+rand()*3,h*rand()*.47);
    const stain=h*(.04+rand()*.17);
    c.fillStyle='#38453245';c.fillRect(i,h-stain,2,stain);
  }
  c.fillStyle='#48434567';c.fillRect(0,0,1,h);
  c.fillStyle='#47424793';c.fillRect(0,0,w,h*.08);
  c.fillStyle=m.shadow?'#8c8377':'#ddd3bb';c.fillRect(0,0,w,Math.max(1,h*.042));
  if(m.night){c.fillStyle=m.night>.7?'#111d3dbc':'#4e314245';c.fillRect(0,0,w,h);}
  return true;
}
export function hillRoof(c,vertices,b,night){
  if(b.id!==tank)return false;
  const center=[0,1].map(i=>vertices.reduce((a,p)=>a+p[i],0)/vertices.length);
  const ring=k=>vertices.map(([x,y])=>[center[0]+(x-center[0])*k,center[1]+(y-center[1])*k]);
  polygon(c,vertices,'#d5c7ac');
  polygon(c,ring(.965),'#5e5652');
  polygon(c,ring(.93),'#aaa18c');
  for(const p of ring(.926)){
    c.strokeStyle='#584f4738';c.lineWidth=1;
    c.beginPath();c.moveTo(...center);c.lineTo(...p);c.stroke();
  }
  polygon(c,ring(.16),'#5e5953');polygon(c,ring(.134),'#c3b79f');
  if(night)polygon(c,vertices,night>.7?'#1b223daa':'#40223747');
  return true;
}

// Work in 60 m patches. The trail margins carry grasses and small rocks,
// the exposed plateau carries slab clusters, and steeper planted slopes
// have short stretches of contour trench. These are scenic, not colliders.
const patches=new WeakMap(),size=60;
function inside({poly},x,y){
  let yes=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [u,v]=poly[i],[a,b]=poly[j];
    if((v>y)!==(b>y)&&x<u+(a-u)*(y-v)/(b-v))yes=!yes;
  }
  return yes;
}

function patch(grid,terrain,i,j){
  const left=i*size,top=j*size,right=left+size,bottom=top+size,marks=[];
  if(!ridge({left,top,right,bottom}))return marks;
  const {areas,roads,buildings}=nearby(grid,{left:left-10,right:right+10,top:top-10,bottom:bottom+10});
  const open=areas.find(a=>a.id===park);
  const wild=areas.filter(a=>a.id===1236322950||a.id===1236322949);
  if(!open&&!wild.length)return marks;
  const clear=buildings.concat(areas.filter(a=>a.kind==='pitch'||a.kind==='residential'||a.kind==='construction'));
  const links=[];
  for(const r of roads)for(let k=1;k<r.poly.length;k++){
    const a=r.poly[k-1],b=r.poly[k];
    if(Math.max(a[0],b[0])<left-12||Math.min(a[0],b[0])>right+12||
      Math.max(a[1],b[1])<top-12||Math.min(a[1],b[1])>bottom+12)continue;
    links.push({a,b,width:r.width/2,trail:trails.has(r.id)});
  }
  const onTrail=links.filter(e=>e.trail);
  if(!open&&!onTrail.length)return marks;
  function safe(x,y,r){
    return y>=887&&(open&&inside(open,x,y)||onTrail.length&&wild.some(a=>inside(a,x,y)))&&
      !clear.some(b=>inside(b,x,y))&&!links.some(e=>segment(x,y,e.a,e.b)[2]<e.width+r);
  }
  function place(x,y,kind,seed,k){
    if(x<left||x>=right||y<top||y>=bottom||!safe(x,y,kind==='slab'?1.35*k:.29))return;
    marks.push({x,y,kind,seed,k});
  }

  // Sample each side separately so clumps wrap a bend without cutting
  // across a switchback, the small sports ground or the reservoir.
  for(const {a,b,width} of onTrail){
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const dx=(b[0]-a[0])/length,dy=(b[1]-a[1])/length;
    const rand=random(Math.round(a[0]*31+a[1]*563));
    for(let n=.4;n<length;n+=1.5+rand()*1.5){
      const side=rand()<.5?-1:1,rock=rand()<.15;
      const off=side*(width+(rock?2.3:.45)+rand()*1.5),seed=Math.floor(rand()*100);
      place(a[0]+n*dx-off*dy,a[1]+n*dy+off*dx,rock?'slab':'tuft',seed,.74+rand()*.47);
    }
  }

  for(let a=0;a<size;a+=6)for(let b=0;b<size;b+=6){
    const seed=(left+a)*1031+top+b,rand=random(seed);
    const x=left+a+rand()*6,y=top+b+rand()*6;
    if(!open||!inside(open,x,y))continue;
    const z=terrain&&altitude(terrain,x,y);
    if(z!==undefined){
      const dx=altitude(terrain,x+7,y)-altitude(terrain,x-7,y);
      const dy=altitude(terrain,x,y+7)-altitude(terrain,x,y-7);
      const slope=Math.hypot(dx,dy)/14;
      if(slope>.085&&slope<.55){
        // Project a cell centre onto the closest 4 m contour, tangent
        // perpendicular to the local terrain gradient. Leave gaps at paths.
        const d=(Math.round(z/4)*4-z)/slope,fx=dx/(14*slope),fy=dy/(14*slope);
        const u=x+d*fx,v=y+d*fy;
        if(Math.abs(d)<2.7&&safe(u,v,3.3)&&safe(u-2.6*fy,v+2.6*fx,.85)&&safe(u+2.6*fy,v-2.6*fx,.85)){
          marks.push({x:u,y:v,kind:'bank',fx,fy,seed});
          if(rand()<.74)place(u+fx,v+fy,'sapling',seed,.83+rand()*.55);
          continue;
        }
      }
    }
    // Bare shelves alternate with concentrated stands of lower growth.
    const cover=Math.sin(x*.075+y*.09)+Math.cos(y*.21-x*.15);
    if(cover<-.63&&rand()<.82)continue;
    const rock=rand()<(z>655?.29:.11);
    place(x,y,rock?'slab':'tuft',seed,.64+rand()*(rock?1.02:.84));
    if(cover>.85)for(let n=1;n<4;n++){
      place(x+rand()*5-2.5,y+rand()*4-2,'tuft',seed+n,.53+rand()*.69);
    }
  }
  return marks;
}

// Small hand-built pixel sprites. One texel is 1/18 m. Start every clump
// at its own ground contact so the two cameras use the same physical size.
const art=new Map();
function sprite(kind,seed,night){
  const variant=seed%11,key=kind+variant+':'+night;
  if(art.has(key))return art.get(key);
  const img=surface(60,42),c=img.getContext('2d'),rand=random(variant+17);
  function dot(x,y,ink,w=1,h=1){
    c.fillStyle=ink;c.fillRect(30+Math.round(x),36-Math.round(y),w,h);
  }
  function stem(x,y,u,v,ink){
    const n=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)));
    for(let k=0;k<=n;k++)dot(x+(u-x)*k/n,y+(v-y)*k/n,ink);
  }
  const spread=kind==='slab'?25:kind==='tuft'?14:8;
  for(let j=-3;j<=3;j++){
    const r=Math.round(spread*(1-j*j*.08));
    dot(-r+2,j,'#292a2440',r*2);
  }

  // Fractured basalt, warmer weathered caps and dark recessed joints.
  function stone(cx,y,rise,r){
    const cut=rand()*.6-.3;
    for(let i=-r;i<=r;i++){
      const t=i/r;
      const top=y+Math.round(rise*(1-.43*t*t-.34*Math.abs(t-cut))+rand()*.85);
      const bevel=Math.round(Math.max(1,rise*(.26-t*t*.2)));
      const edge=Math.floor(t*9)/9+rand()*.071;
      const light=edge<cut-.4?2:edge<cut+.33?1:0;
      const col=['#474039','#62544b','#776759'][light];
      dot(cx+i,top,col,1,Math.max(1,top-y+2));
      dot(cx+i,top,light?'#9d896e':'#776857',1,bevel);
      if(rand()<.52)dot(cx+i,top,'#c5a880');
      dot(cx+i,y,'#373239',1,1+Math.round(rand()));
      if(rand()<.72)dot(cx+i,y+Math.round((top-y)*.42+t),'#3933319e');
      if(rand()<.55)dot(cx+i,y+rand()*(top-y),'#332d304d');
      if(rand()<.11)dot(cx+i,top-1,'#909241',2);
    }
    for(let i=0;i<2;i++){
      const x=cx+r*(rand()-.5);
      stem(x,y+rise*.84,x-2,y+rise*.45,'#3b3434');
      stem(x-2,y+rise*.45,x,y+rise*.21,'#443b35');
    }
  }
  function grass(x,y,n,flowers){
    for(let i=0;i<n;i++){
      const a=x+rand()*9-4,b=a+rand()*10-4,h=y+2+rand()*(6+variant%6);
      const dark=i<n*.51;
      const blade=variant%3===0?i%2?'#b4a54f':'#c09251':i%2?'#97a23a':'#758331';
      stem(a,y,b,h,dark?'#41492b':blade);
      if(i%3===0)stem(b,h,b+1,h+2,dark?'#a49345':'#dec878');
      else dot(b,h,dark?'#8d903e':'#d0cf61');
      if(flowers&&i%6===0){
        const bloom=['#fff0ad','#d3a1d9','#ffc841'][variant%3];
        dot(b-1,h+1,bloom,3);dot(b,h+2,bloom,1,3);dot(b,h+1,'#bc7034');
      }
    }
  }
  if(kind==='slab'){
    if(variant%4===0){
      for(let i=-15;i<17;i+=9)stone(i,0,2+Math.round(rand()*5),5+Math.round(rand()*3));
    }else{
      stone(variant%2?-5:4,2,8+Math.round(rand()*12),14+variant%7);
      stone(-12,0,4+Math.round(rand()*8),8+variant%6);
      stone(12,-1,3+Math.round(rand()*6),9);
    }
    grass(21,0,13,false);grass(-18,-1,9,false);
  }else if(kind==='tuft'){
    if(variant%3!==1)grass(-7,2,14,false);
    if(variant%3!==2)grass(5,1,17,false);
    grass(-2,-1,14+variant,variant%2===0);
    for(let n=0;n<7;n++){
      const x=rand()*25-12;
      dot(x,0,'#684e35',3,2);dot(x-.5,0,'#cea569',2);
    }
  }else{
    for(let i=-9;i<=9;i++){
      const r=Math.max(0,1-i*i/81);
      dot(i,2*r,'#68452f',1,1+Math.round(4*r));
      dot(i,-2*r,'#cb9255',1,2);dot(i,3*r,'#ae7741');
    }
    const lean=rand()*5-2.5;
    stem(0,0,lean,27,'#543526');stem(-1,1,lean-1,24,'#be8647');
    for(let k=0;k<8;k++){
      const branch=(k%2?1:-1)*(10-k*.77);
      const y=8+k*2.45,h=y+4+3*rand();
      stem(lean*k/8,y,branch,h,'#4c4825');
      for(let l=0;l<6;l++){
        const x=branch+rand()*7-4,v=h+rand()*5-2;
        dot(x,v,'#2a4829',4,3);dot(x-1,v+1,'#569043',4,2);
        dot(x,v+2,l%2?'#9fb846':'#87b34a',2);
      }
    }
  }
  if(night){
    c.globalCompositeOperation='source-atop';c.fillStyle=night===1?'#101d3baf':'#5b2f3442';
    c.fillRect(0,0,img.width,img.height);
  }
  art.set(key,img);
  return img;
}

// Project the two ends along the contour. Reuse the detailed cut face
// between them, so a stand of terraces only needs one blit per strip.
function bank(c,point,{x,y,fx,fy,seed},night){
  let a=point(x+2.65*fy,y-2.65*fx),b=point(x-2.65*fy,y+2.65*fx);
  if(b[0]<a[0])[a,b]=[b,a];
  if(b[0]-a[0]<1.5)return;
  const k=(point(x,y)[1]-point(x,y,1)[1])/18;
  const key='bank'+seed%7+':'+night;
  if(!art.has(key)){
    const img=surface(96,20),g=img.getContext('2d'),rand=random(seed%7+33);
    let relief=.43;
    for(let i=0;i<96;i++){
      if(i%5===0)relief=.3+rand()*.22;
      const top=15-Math.round((18*relief+rand()*2)*Math.min(1,i/12,(95-i)/12));
      const strip=(y,h,ink)=>{g.fillStyle=ink;g.fillRect(i,y,1,h);};
      strip(15,3+rand()*2,'#32271964');
      strip(top,15-top,'#4e392d');
      strip(top,Math.floor((15-top)*(.44+rand()*.51)),rand()<.35?'#63412e':'#77523a');
      strip(top-2,3,rand()<.4?'#70612d':'#958140');
      if(rand()<.47)strip(top+1,1,'#bd9652');
      if(rand()<.42)strip(13+Math.floor(rand()*3),2,'#534e29');
      if(rand()<.25)strip(top-3-Math.floor(rand()*2),3,'#868b36');
    }
    if(night){
      g.globalCompositeOperation='source-atop';g.fillStyle=night===1?'#101d3baf':'#5b2f3442';
      g.fillRect(0,0,img.width,img.height);
    }
    art.set(key,img);
  }
  c.transform((b[0]-a[0])/96,(b[1]-a[1])/96,0,k,a[0],a[1]);
  c.drawImage(art.get(key),0,-15);
}

export function hillWalk(c,point,s,add,visible,grid,terrain){
  const {x,y}=s.player,range=106;
  const view={left:x-range,top:y-range,right:x+range,bottom:y+range};
  if(!ridge(view))return;
  if(patches.get(grid)?.terrain!==terrain||!patches.has(grid))patches.set(grid,{terrain,tiles:new Map()});
  const {tiles}=patches.get(grid),night=s.night>.73?1:s.night>.27?.5:0;
  for(let i=Math.floor(view.left/size);i<=view.right/size;i++)for(let j=Math.floor(view.top/size);j<=view.bottom/size;j++){
    const key=i+j*1024;
    if(s.rain&&terrain){
      const a=(i+.5)*size,b=(j+.5)*size;
      const level=altitude(terrain,a,b);
      if(level>615&&visible(a,b,118)){
        const [u,v,d]=point(a,b,3.4);
        if(!(d<18||d>100)){
          const phase=key+(s.reduced?0:s.t*.14);
          add(a,b,()=>{
            const scale=point(a,b,2.4)[1]-v;
            c.translate(u+Math.sin(phase)*scale*4,v+Math.sin(phase*.6)*scale);
            c.scale(scale,scale*.23);
            const mist=c.createRadialGradient(0,0,1,0,0,16);
            mist.addColorStop(0,night?'#8bb4da39':'#ecf9ff53');
            mist.addColorStop(1,'#d9edf900');
            c.fillStyle=mist;c.fillRect(-16,-16,32,32);
          },true);
        }
      }
    }
    if(!tiles.has(key))tiles.set(key,patch(grid,terrain,i,j));
    for(const mark of tiles.get(key)){
      const {x:u,y:v,kind,seed,k}=mark;
      if(!visible(u,v,kind==='bank'?32:22))continue;
      const [a,b,d]=point(u,v);
      if(d<7||d>(kind==='tuft'?62:range))continue;
      const opacity=hillVisibility(point,b);
      if(!opacity)continue;
      add(u,v,()=>{
        c.globalAlpha*=opacity;
        if(kind==='bank'){bank(c,point,mark,night);return;}
        const scale=(b-point(u,v,1)[1])*k/18;
        const img=sprite(kind,seed,night);
        c.drawImage(img,Math.round(a-30*scale),Math.round(b-36*scale),Math.round(60*scale),Math.round(42*scale));
        if(kind==='tuft'&&seed%23===0&&!night&&!s.rain&&!s.reduced){
          const t=(s.t||0)*3+seed,w=Math.round(1+Math.sin(t*5)*.85);
          const l=Math.round(a+Math.sin(t)*12*scale),h=Math.round(b-(20+Math.cos(t*2)*6)*scale);
          c.fillStyle='#332b22';c.fillRect(l-w,h,2*w+1,2);
          c.fillStyle='#f7bf3c';c.fillRect(l-w,h,w,1);c.fillRect(l+1,h,w,1);
        }
      },true);
    }
  }
}
