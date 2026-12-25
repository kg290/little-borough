import {bounds,nearby,segment} from './baner-world.js';
import {viewAxes} from './baner-camera.js';
import {drawGreen} from './baner-green.js';
import {hillVisibility} from './baner-sky.js';
import {customVerge,streetTemplate} from './baner-life.js';

// Work in map metres. A parcel can span half the district, so generate only
// nearby tiles and reuse their fixed root positions as the camera moves.
const tiles=new WeakMap(),size=80;
const density={wood:.91,scrub:.64,heath:.38,park:.54,garden:.64,grass:.26,grassland:.22,
  greenfield:.17,farmland:.08,recreation_ground:.22,commercial:.17,residential:.29,hospital:.22};
const bare=new Set(['water','swimming_pool','stadium','pitch','track','playground','bleachers','construction']);
function inside(poly,x,y){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[u,v]=poly[j];
    if((b>y)!==(v>y)&&x<a+(u-a)*(y-b)/(v-b))hit=!hit;
  }
  return hit;
}
function along(points,x,y,clearance){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    if(x<Math.min(a[0],b[0])-clearance||x>Math.max(a[0],b[0])+clearance||
      y<Math.min(a[1],b[1])-clearance||y>Math.max(a[1],b[1])+clearance)continue;
    if(segment(x,y,a,b)[2]<clearance)return true;
  }
  return false;
}

function plantTile(grid,i,j){
  const left=i*size,top=j*size,plants=[];
  const {areas,buildings,roads}=nearby(grid,{left:left-16,top:top-16,right:left+size+16,bottom:top+size+16});
  const plots=areas.filter(a=>a.id===1070595839||bare.has(a.kind)||density[a.kind])
    .map(a=>({...a,...bounds(a.poly),bare:a.id===1070595839||bare.has(a.kind)}));
  const rows=areas.filter(a=>a.kind==='tree_row');
  const props=roads.filter(r=>r.kind!=='rail'&&r.width>=4.5).flatMap(r=>streetTemplate(r).props);
  const streams=areas.filter(a=>a.kind==='stream');
  function clear(x,y){
    if(customVerge(x,y)||x>=-38&&x<=56&&y>=-118&&y<=79||
       x>=1578&&x<=1700&&y>=-55&&y<=139)return false;
    if(roads.some(r=>along(r.poly,x,y,r.width/2+1.8)))return false;
    if(props.some(p=>(x-p.x)**2+(y-p.y)**2<16))return false;
    if(streams.some(a=>along(a.poly,x,y,2)))return false;
    return !buildings.some(b=>inside(b.poly,x,y));
  }

  // Map tree rows are open polylines. Carry spacing through bends.
  for(const {id,poly} of rows){
    let t=2;
    for(let k=1;k<poly.length;k++){
      const [x,y]=poly[k-1],[a,b]=poly[k],length=Math.hypot(a-x,b-y);
      for(;t<length;t+=7.5){
        const u=x+(a-x)*t/length,v=y+(b-y)*t/length;
        if(u>=left&&u<left+size&&v>=top&&v<top+size&&clear(u,v))
          plants.push([u,v,'tree',id+Math.round(t),1]);
      }
      t-=length;
    }
  }
  let seed=Math.imul(i,374761393)^Math.imul(j,668265263);
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  for(let u=0;u<size;u+=10)for(let v=0;v<size;v+=10){
    const x=left+u+2+random()*6,y=top+v+2+random()*6,roll=random(),form=random();
    let cover='lot';
    for(const p of plots){
      if(x<p.left||x>p.right||y<p.top||y>p.bottom||!inside(p.poly,x,y))continue;
      if(p.bare){cover=null;break;}
      if(!density[cover]||density[p.kind]>density[cover])cover=p.kind;
    }
    if(!cover||roll>(density[cover]??.18)||!clear(x,y)||rows.some(a=>along(a.poly,x,y,5)))continue;
    const wild=['scrub','heath','grassland','lot','greenfield'].includes(cover);
    const kind=wild?(form<.62?'bush':form<.86?'sparse':'neem'):
      form<.22?'bush':form>.87&&cover==='commercial'?'palm':'tree';
    plants.push([x,y,kind,Math.abs(seed),.76+roll*.48+form*.24]);
    if(wild&&form>.53){
      const a=x+3.4*form,b=y-2.6;
      if(clear(a,b)&&!plots.some(p=>p.bare&&inside(p.poly,a,b)))plants.push([a,b,'bush',Math.abs(seed)+11,.72]);
    }
  }
  return plants;
}

// Goals and court nets are aligned to the same long axis as the painted field.
function equipment(c,cam,{id,poly,name},add,visible){
  const tennis=id>=239962335&&id<=239962344&&id!==239962336;
  const academy=id===1481952324||id===1481952325;
  if(!tennis&&!academy&&!/hockey|football/i.test(name)&&id!==51163255)return;
  let dx,dy,long=0;
  for(let i=0;i<poly.length;i++){
    const [u,v]=poly[i],[a,b]=poly[(i+1)%poly.length],d=Math.hypot(a-u,b-v);
    if(d>long){dx=(a-u)/d;dy=(b-v)/d;long=d;}
  }
  if(long<15)return;
  const along=poly.map(([u,v])=>u*dx+v*dy),across=poly.map(([u,v])=>v*dx-u*dy);
  const lo=Math.min(...along),hi=Math.max(...along),middle=(Math.max(...across)+Math.min(...across))/2;
  const width=tennis?6:academy?1.5:/hockey/i.test(name)?1.83:3.66,height=tennis?1:academy?2:2.4;
  for(const side of tennis?[0]:[-1,1]){
    const t=(hi+lo)/2+side*(hi-lo)*.46,a=t*dx-middle*dy,b=t*dy+middle*dx;
    if(!visible(a,b,75))continue;
    const point=(s,h)=>cam.project(a-dy*s,b+dx*s,h);
    if(Math.min(point(-width,0)[2],point(width,0)[2])<cam.near)continue;
    add(a,b,()=>{
      const line=(s,h,r,k)=>{
        const [u,v]=point(s,h),[x,y]=point(r,k);
        c.moveTo(u,v);c.lineTo(x,y);
      };
      c.beginPath();
      for(let h=.28;h<height;h+=.28)line(-width,h,width,h);
      for(let w=-width;w<width;w+=.4)line(w,0,w,height);
      c.strokeStyle=tennis?'#1825299c':'#d8d6c78a';c.lineWidth=.6;c.stroke();
      c.beginPath();line(-width,0,-width,height);line(-width,height,width,height);line(width,height,width,0);
      c.lineWidth=Math.max(1,.12*cam.focal/point(0,0)[2]);c.strokeStyle='#e9e6d9';c.stroke();
    },true);
  }
}

// Corrugated site screens follow mapped construction boundaries, leaving a
// vehicle opening near the middle of long edges and gaps around through roads.
const screens=new WeakMap();
function screensFor(area,grid){
  if(screens.has(area))return screens.get(area);
  const {poly,id}=area,panels=[];
  const {roads}=nearby(grid,bounds(poly,12));
  for(let i=0;i<poly.length;i++){
    const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length],length=Math.hypot(u-x,v-y);
    const count=Math.ceil(length/5);
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,a=x+(u-x)*t,b=y+(v-y)*t;
      if(length>28&&Math.abs(t-.5)*length<3)continue;
      if(roads.some(r=>r.kind!=='rail'&&along(r.poly,a,b,r.width/2+2)))continue;
      panels.push({a,b,dx:(u-x)/count,dy:(v-y)/count,tint:(id+j)%3});
    }
  }
  screens.set(area,panels);
  return panels;
}
function hoarding(c,cam,area,grid,add,visible){
  for(const {a,b,dx,dy,tint} of screensFor(area,grid)){
    if(!visible(a,b,35))continue;
    const point=(f,h)=>cam.project(a+dx*(f-.5),b+dy*(f-.5),h);
    const start=point(0,0),end=point(1,0);
    if(Math.min(start[2],end[2])<cam.near)continue;
    add(a,b,()=>{
      const panel=(l,r,h,z,color)=>{
        c.beginPath();
        for(const p of [point(l,h),point(r,h),point(r,z),point(l,z)])c.lineTo(p[0],p[1]);
        c.closePath();c.fillStyle=color;c.fill();
      };
      panel(0,1,0,2.3,tint?'#3f6674':'#577e86');
      panel(0,1,2.18,2.3,'#a9b5ad');
      if(start[2]>85)return;
      if(Math.abs(end[0]-start[0])>30)
        for(let k=0;k<10;k++)panel(k/10,k/10+.025,.1,2.16,'#1428314d');
      panel(.96,1,0,2.42,'#353f46');
      panel(.96,1,.7,.96,'#e6b056');
    },true);
  }
}

export function landscape(c,cam,s,atlas,add,visible,grid){
  if(!tiles.has(grid))tiles.set(grid,new Map());
  const cache=tiles.get(grid),ratio=cam.center/cam.focal;
  const radius=Math.ceil(cam.far*Math.hypot(1,ratio)/size)+1;
  const col=Math.floor(s.player.x/size),row=Math.floor(s.player.y/size);
  for(let i=col-radius;i<=col+radius;i++)for(let j=row-radius;j<=row+radius;j++){
    const [r,d]=viewAxes((i+.5)*size,(j+.5)*size),depth=d-cam.origin;
    if(depth< -size||depth>cam.far+size||Math.abs(r-cam.right)>size+(depth+size)*ratio)continue;
    const key=i+j*1024;
    if(!cache.has(key))cache.set(key,plantTile(grid,i,j));
    for(const [x,y,kind,seed,k] of cache.get(key)){
      const bush=kind==='bush';
      if(!visible(x,y,bush?18:80))continue;
      const [u,v,z]=cam.project(x,y);
      if(bush&&z>120)continue;
      const opacity=hillVisibility(cam.project,v);
      if(!opacity)continue;
      add(x,y,()=>{
        // At the brow of the hill the remaining canopy recedes into the
        // valley, instead of leaving a translucent full tree over the town.
        c.translate(Math.round(u),Math.round(v));c.scale(k*opacity,k*opacity);
        drawGreen(c,seed,kind,s.night);
      },false,Math.min(1,opacity*3));
    }
  }
  for(const area of atlas.areas){
    if(area.kind==='pitch')equipment(c,cam,area,add,visible);
    // The plot beside Calibre House has an explicit, walkable gate.
    if(area.kind==='construction'&&area.id!==1496288691)hoarding(c,cam,area,grid,add,visible);
  }
}
