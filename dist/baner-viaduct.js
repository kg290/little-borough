import {metroPiers} from './baner-roads.js';
import {overheadOpacity} from './baner-camera.js';
import {clamp,metroHeight} from './baner-world.js';

// The ends of successive pours share a cross-section even when OSM splits
// the track into different ways. A perpendicular per segment leaves wedges
// of sky between the slabs around a bend.
export function railFrames(roads){
  const ends=new Map(),track=new Map();
  const vertex=([x,y])=>{
    const k=x+','+y;
    if(!ends.has(k))ends.set(k,{x,y});
    return ends.get(k);
  };
  for(const r of roads){
    if(r.kind!=='rail')continue;
    const points=r.poly.map(vertex);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      if(a===b)continue;
      const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy);
      a.out=b.in=[-dy/n,dx/n];
    }
    track.set(r,points);
  }
  for(const p of ends.values()){
    const [a,b]=p.in||p.out||[0,0],[c,d]=p.out||p.in||[0,0];
    const z=Math.max(.5,1+a*c+b*d);
    p.u=(a+c)/z;p.v=(b+d)/z;
  }
  return track;
}

export function viaduct(c,cam,road,points,queue,night){
  const {project,near,far,w,focal}=cam;
  const dusk=night>.44;
  function quad(points,ink){
    c.beginPath();c.fillStyle=ink;
    for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fill();
    c.strokeStyle=ink;c.lineWidth=.72;c.stroke();
  }
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    if(a===b)continue;
    const start=project(a.x,a.y)[2],end=project(b.x,b.y)[2];
    if(Math.max(start,end)<near-4||Math.min(start,end)>far+4)continue;
    const at=(t,s,z)=>project(a.x+(b.x-a.x)*t+s*(a.u+(b.u-a.u)*t),
      a.y+(b.y-a.y)*t+s*(a.v+(b.v-a.v)*t),z);
    const side=at(.5,1,0)[2]<at(.5,-1,0)[2]?1:-1;
    const count=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/3.55);
    for(let j=0;j<count;j++){
      const l=j/count,r=(j+1)/count;
      const [u,,depth]=at((l+r)/2,0,0);
      if(depth<Math.max(.5,near-4)||depth>far||u< -focal*8/depth||u>w+focal*8/depth)continue;
      queue.push({depth,draw:()=>{
        c.globalAlpha*=overheadOpacity(cam,u,depth);
        // The concrete section narrows into the soffit. Small cross joints
        // and the two long seams remain visible when looking down the road.
        const z=metroHeight,base=z-1.9,detail=depth<68;
        const band=(p,q,y,k,ink)=>quad([at(l,p,y),at(l,q,k),at(r,q,k),at(r,p,y)],ink);
        band(-2.56,2.56,base,base,dusk?'#3c4150':(i+j)%3?'#66635f':'#65625f');
        if(detail){
          const p=l+(r-l)*.022;
          quad([at(l,-2.53,base),at(l,2.53,base),at(p,2.53,base),at(p,-2.53,base)],dusk?'#353841':'#575657');
          for(const s of [-1.35,1.35])band(s,s+.11,base,base-.04,dusk?'#4e5158':'#75716a');
        }
        const lip=side*2.96;
        band(side*2.56,lip,base,z-.96,dusk?'#535361':'#88847c');
        band(-side*2.56,-lip,base,z-.96,dusk?'#353842':'#5a5a58');
        band(lip,lip,z-.96,z+.34,dusk?'#747581':'#bdb9ae');
        band(lip,lip,z+.34,z+.5,dusk?'#929196':'#d4ceba');
        if(detail){
          const p=l+(r-l)*.025;
          quad([at(l,lip,z-.9),at(l,lip,z+.33),at(p,lip,z+.33),at(p,lip,z-.9)],dusk?'#61616c':'#a6a094');
        }
      }});
    }
  }
  for(const [x,y,ax=x,ay=y] of metroPiers(road)){
    const [u,v,depth]=project(x,y),unit=focal/depth;
    if(depth<near||depth>far||u< -unit*4||u>w+unit*4)continue;
    // A pier can stand between the player and camera. Keep the centre of
    // the view readable without removing piers farther down the street.
    const opacity=clamp(Math.max((Math.abs(u-w/2)/unit-2.15)/2.2,(depth-cam.distance+1)/2.5),0,1);
    if(!opacity)continue;
    queue.push({depth,draw:()=>{
      c.globalAlpha*=opacity;
      const top=v-unit*(metroHeight-1.78);
      const strip=(a,z,b,h,color)=>{
        c.fillStyle=color;c.fillRect(u+a*unit*.65,top+z*unit,b*unit*.65,h*unit);
      };
      strip(-1,0,2,9.22,dusk?'#454750':'#77746e');
      strip(-1,0,1.52,9.22,dusk?'#646470':'#b4ac9c');
      strip(-.97,0,.17,9.22,dusk?'#72717b':'#c9c4b4');
      strip(-.68,0,.046,9.22,'#605a4f7e');
      strip(.46,0,.12,9.22,'#4f47392f');
      for(let h=1.18;h<8;h+=1.55)strip(-1,h,2,.054,'#534d4230');
      strip(-1,8.22,2,1,'#535153');
      strip(-1,8.39,2,.22,'#e1af4b');
      c.globalAlpha*=overheadOpacity(cam,u,depth);
      if(Math.hypot(ax-x,ay-y)>1){
        const [t,h,z]=project(ax,ay,metroHeight-1.78);
        if(z>near){
          quad([[u,top],[t,h],[t,h+.8*focal/z],[u,top+1.5*unit]],dusk?'#454750':'#8c877f');
          quad([[u,top],[t,h],[t,h+.2*focal/z],[u,top+.2*unit]],dusk?'#626371':'#bbb6ae');
        }
      }
      quad([[u-3.1*unit,top],[u+3.1*unit,top],[u+.65*unit,top+2*unit],[u-.65*unit,top+2*unit]],dusk?'#494c55':'#88837a');
      quad([[u-3.1*unit,top],[u+1.2*unit,top],[u+.34*unit,top+2*unit],[u-.65*unit,top+2*unit]],dusk?'#5e5f68':'#a59e91');
      c.fillStyle=dusk?'#383c49':'#666362';
      c.fillRect(u-3.34*unit,top-.06*unit,6.68*unit,.23*unit);
    }});
  }
}
