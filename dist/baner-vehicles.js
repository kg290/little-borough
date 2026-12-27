// Half-length and half-width in map metres. Physics, queued traffic and
// the projected body all use the same model, even after changing cameras.
export const bodies={
  hatch:{half:2.12,width:.99,height:1.85,id:6},
  sedan:{half:2.45,width:1.08,height:1.86,id:3},
  suv:{half:2.42,width:1.1,height:2.07,id:12},
  sport:{half:2.29,width:1.064,height:1.56,id:18},
  bus:{half:5.8,width:1.45,height:3.8},
  truck:{half:4.3,width:1.35,height:3.65},
  auto:{half:1.7,width:.9,height:2.22,id:1},
  bike:{half:1.02,width:.43,height:2.19,id:1},
  scooter:{half:1.18,width:.49,height:2.36,id:6},
  motorcycle:{half:1.18,width:.49,height:2.36,id:2}
};
const models=['sedan','hatch','suv'];

// Body dimensions and handling are keyed independently of the network
// mode. A vehicle always retains the model it left the kerb with.
const setup=(id,top,accel,brake,reverse,radius,yaw,lateral)=>({
  ...bodies[id],top:top/3.6,accel,brake,reverse,radius,yaw,lateral
});
export const vehicles={
  bike:{...setup('bike',28,2.75,5.7,0,1.63,2.2,7.9),coast:.52,drift:.25},
  auto:{...setup('auto',55,3.62,7.5,2.5,2.9,1.74,9.1),drift:.44},
  scooter:setup('scooter',65,4.25,8,1.6,1.85,2.15,11.8),
  motorcycle:setup('motorcycle',115,7.1,10,2,2.5,1.95,15.3),
  hatch:{...setup('hatch',100,5.4,9,5,4.35,1.46,13.8),curve:23},
  sedan:setup('sedan',120,5.7,9.5,5.6,4.9,1.42,13.4),
  suv:{...setup('suv',115,4.9,8.7,4.6,5.22,1.27,11.6),drift:.76},
  sport:setup('sport',150,8.4,11.5,6,4.73,1.62,16)
};
export const carModels=[
  ['hatch','Hatchback','Compact and nimble in side streets.'],
  ['sedan','Sedan','Longer wheelbase for open roads.'],
  ['suv','SUV','Heavier steering and a wider turn.'],
  ['sport','Coupé','Fast launch and powerful brakes.']
];
export function trafficBody(kind,id){
  return kind==='car'?bodies[models[Math.floor(Math.abs(id)/5)%3]]:bodies[kind];
}

// A gap measured only on the driver's axes includes the empty triangles
// beside a turning vehicle. Test the normals of both rectangles.
export function overlap(x,y,fx,fy,width,half,b){
  const dx=x-b.x,dy=y-b.y;
  if(Math.abs(dx)>half+b.half+width+b.width||Math.abs(dy)>half+b.half+width+b.width)return null;
  const c=Math.abs(fx*b.dx+fy*b.dy),s=Math.abs(fx*b.dy-fy*b.dx);
  let depth=Infinity,nx,ny;
  function axis(u,v,r){
    const d=dx*u+dy*v,amount=r-Math.abs(d);
    if(amount<=0)return false;
    if(amount<depth){
      const sign=d<0?-1:1;
      depth=amount;nx=sign*u;ny=sign*v;
    }
    return true;
  }
  if(!axis(fx,fy,half+c*b.half+s*b.width)||!axis(-fy,fx,width+c*b.width+s*b.half)||
     !axis(b.dx,b.dy,b.half+c*half+s*width)||!axis(-b.dy,b.dx,b.width+c*width+s*half))return null;
  return {depth,nx,ny,body:b};
}

// First contact while translating along the heading. Buses and walkers
// use this predictive distance rather than the current penetration depth.
export function forwardGap(x,y,fx,fy,width,half,b){
  const dx=b.x-x,dy=b.y-y,along=dx*fx+dy*fy;
  const c=fx*b.dx+fy*b.dy,s=fx*b.dy-fy*b.dx,C=Math.abs(c),S=Math.abs(s);
  if(along<0||Math.abs(dy*fx-dx*fy)>width+C*b.width+S*b.half)return Infinity;
  let enter=along-half-C*b.half-S*b.width,exit=along+half+C*b.half+S*b.width;
  function axis(d,r,v){
    if(Math.abs(v)<1e-8)return Math.abs(d)<=r;
    const t=d/v,a=r/Math.abs(v);
    enter=Math.max(enter,t-a);exit=Math.min(exit,t+a);
    return enter<=exit;
  }
  if(!axis(dx*b.dx+dy*b.dy,b.half+C*half+S*width,c)||
    !axis(dy*b.dx-dx*b.dy,b.width+C*width+S*half,-s)||exit<0)return Infinity;
  return enter;
}
