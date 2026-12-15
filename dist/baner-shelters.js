import {nearby,bounds,segment,distance} from './baner-world.js';

// These are shared waiting areas. A pole can serve a bus on a very narrow
// pavement where a roof and bench would hang over the road or intersect a shop.
const local=(p,a,b)=>[p.x+p.dx*a-p.dy*b,p.y+p.dy*a+p.dx*b];
export function prepareShelters(signs,grid,paths){
  const shelters=[];
  for(const p of signs){
    if(!p.roadId||!Number.isFinite(p.dx+p.dy))continue;
    const corners=[[-6.6,-2.7],[-1.1,-2.7],[-1.1,.18],[-6.6,.18]].map(([a,b])=>local(p,a,b));
    const waiting=local(p,-3.3,-.66);
    if(!paths.clear(waiting,[p.x,p.y])||shelters.some(q=>distance(q,waiting)<9))continue;
    if(!corners.every(point=>paths.clear(waiting,point)))continue;
    const {roads}=nearby(grid,bounds(corners,13),'roads');
    const points=[...corners,waiting];
    const obstructed=roads.some(r=>r.kind!=='rail'&&r.width>=3&&r.poly.some((b,i)=>{
      if(!i)return false;
      const a=r.poly[i-1];
      return points.some(pt=>segment(...pt,a,b)[2]<=r.width/2+.46);
    }));
    if(obstructed)continue;
    p.shelter={waiting,corners};
    shelters.push(waiting);
  }
  return shelters;
}

export function drawShelter(c,project,s,p,add){
  const {waiting:[x,y]}=p.shelter,street=!!add.vehicle;
  const point=(a,b,h=0)=>project(...local(p,a,b),h*(street?1:1.48));
  const [u,v,d]=point(-3.3,-.66);
  if(street&&(d>95||d<5.5))return;
  const size=Math.max(.8,v-point(-3.3,-.66,1)[1]),night=s.night>.37;
  const frame=night?'#29404a':'#41535b',edge=night?'#879a93':'#c4c7b6',amber=night?'#ffcb66':'#f5ae39';
  const fade=Math.abs(u-s.screen[0])<size*3.6&&v>=s.screen[1]-size*.5&&v<s.screen[1]+size*3.6;
  function quad(color,...points){
    c.fillStyle=color;c.beginPath();
    for(const [a,b] of points)c.lineTo(Math.round(a),Math.round(b));
    c.closePath();c.fill();
  }
  const slab=(l,r,b,f,h,color)=>quad(color,point(l,b,h),point(r,b,h),point(r,f,h),point(l,f,h));
  const panel=(l,r,b,h,k,color)=>quad(color,point(l,b,h),point(r,b,h),point(r,b,k),point(l,b,k));
  slab(-6.65,-1,-2.74,.26,.01,night?'#6f6a66':'#baada0');
  slab(-6.65,-1,.16,.33,.03,amber);
  for(let i=-6.4;i< -1.1;i+=.52)slab(i,i+.24,-.12,.1,.035,'#ffe1a3');
  if(night)add.light?.(x,y,4.2,'#fae3a3',.37);
  add(x,y,()=>{
    c.save();
    if(fade)c.globalAlpha*=.25;
    panel(-6.47,-1.3,-2.46,.31,2.79,night?'#425f69aa':'#87b1b396');
    panel(-6.47,-1.3,-2.46,1.7,1.81,'#d5e1c7b0');
    for(const a of [-6.5,-4.56,-2.7,-1.39]){
      panel(a-.07,a+.07,-2.34,.02,3.12,frame);panel(a,a+.067,-2.33,.11,2.87,edge);
      panel(a-.14,a+.14,-2.3,0,.19,frame);
    }
    // Route timetable, amber route strip and perforated bench.
    panel(-2.65,-1.41,-2.28,.71,2.44,frame);
    panel(-2.53,-1.51,-2.27,.83,2.32,'#e4dfc9');
    panel(-2.53,-1.51,-2.26,2,2.32,'#a63931');
    for(let i=0;i<4;i++)panel(-2.43,-1.65,-2.26,1.02+i*.24,1.1+i*.24,'#647776');
    for(const a of [-5.88,-3.35])panel(a,a+.21,-1.84,0,.57,frame);
    panel(-6.12,-3.1,-2.11,.68,1.11,'#6a4436');panel(-6.12,-3.1,-2.1,.81,1.02,'#b57443');
    slab(-6.16,-3.04,-2.12,-1.47,.6,'#bb8959');panel(-6.16,-3.04,-1.47,.43,.6,'#715043');
    // Clip the fascia to its actual projected size at oblique camera angles.
    const a=point(-6.6,.18,3.16),b=point(-1.1,.18,3.16);
    if(!street||v>point(-3.3,-.66,3.16)[1]){
      slab(-6.6,-1.1,-2.7,.18,3.16,night?'#526269':'#8d9e98');
      for(let i=0;i<6;i++)slab(-6.5+i*.97,-6.42+i*.97,-2.62,.1,3.18,edge);
    }
    panel(-6.6,-1.1,.18,2.66,3.16,frame);
    panel(-6.6,-1.1,.19,3.06,3.18,amber);panel(-6.53,-1.17,.19,2.67,2.75,night?'#ffecc3':edge);
    if(Math.abs(a[0]-b[0])>25){
      const [l,r]=a[0]<b[0]?[a,b]:[b,a];
      c.translate(l[0],l[1]);c.transform(1,(r[1]-l[1])/(r[0]-l[0]),0,1,0,0);
      c.font='bold '+Math.max(4,Math.round(size*.35))+'px sans-serif';
      c.textAlign='center';c.fillStyle=night?'#fff1bc':'#fff5e2';
      c.fillText('PMPML',Math.round((r[0]-l[0])*.5),Math.round(size*.4),r[0]-l[0]-2);
    }
    c.restore();
  },true);
}
