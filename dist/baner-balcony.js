import {glow} from './baner-canvas.js';
import {pix,line,noise,poly} from './district-props.js';
import {amarLayout} from './baner-amar.js';
import {pavingBrush} from './baner-forecourt.js';
import {rearLamps,rearWalls,treePits} from './baner-rear.js';
import {streetTemplate,customVerge} from './baner-life.js';
import {drawGreen} from './baner-green.js';

// The fifth-floor balcony faces south. Its street furniture is fixed in
// map metres so cars use the same lane and crossing as the player below.
export function balconyLane(lower,upper,lens,dark,rain,roads,streets){
  const p=lens.project;
  const brush=pavingBrush(lower,p);
  lower.save();
  lower.globalAlpha=dark?.38:rain?.7:.87;
  for(const [kind,points] of amarLayout(roads)?.surface.rear||[])brush[kind](...points);
  lower.restore();
  for(const [a,b,kind] of rearWalls){
    const c=a[1]<-120?upper:lower,hedge=kind==='planter';
    const left=p(...a),right=p(...b),top=p(...a,1.12),end=p(...b,1.12);
    poly(c,[left,right,end,top],hedge?dark?'#3c464a':'#a78b73':'#23373880');
    line(c,top,end,hedge?dark?'#385142':'#627a3c':'#223831');
    const count=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/(hedge?.28:1.6));
    for(let i=0;i<count;i++){
      const x=a[0]+(b[0]-a[0])*i/count,y=a[1]+(b[1]-a[1])*i/count;
      const [u,v,d]=p(x,y,1.17);
      if(hedge)pix(c,u-2,v-3,1+lens.focal/d*.43,2+noise(i,7)*4,dark?'#2a4838':i%3?'#6c833f':'#94a84c');
      else line(c,p(x,y),[u,v],'#283735');
    }
  }
  const trees=treePits.map(([x,y],i)=>({x,y,id:74+i,palm:i%4===0}));
  for(const road of streets)for(const {x,y,kind,id} of streetTemplate(road).props){
    if(kind==='tree'&&!customVerge(x,y))trees.push({x,y,id,palm:id%8===0});
  }
  for(const {x,y,id,palm} of trees.sort((a,b)=>b.y-a.y)){
    const [u,v,d]=p(x,y);
    if(d<20||d>135||v>lens.h+80||u< -64||u>lens.w+64)continue;
    const c=y<-120?upper:lower,k=lens.focal/d/13;
    c.save();c.translate(Math.round(u),Math.round(v));c.scale(k,k);
    c.imageSmoothingEnabled=false;
    drawGreen(c,id,palm?'palm':'tree',dark?1:0);
    c.restore();
  }
  for(const [x,y] of rearLamps){
    const c=y<-120?upper:lower,base=p(x,y),top=p(x,y,4.7);
    line(c,base,top,'#292f3a');pix(c,top[0]-4,top[1],9,4,dark?'#fff1ac':'#bdb7a0');
    if(dark){glow(c,top[0],top[1],31,'#ffc56577');glow(lower,base[0],base[1]-27,52,'#ef97383b');}
  }
}
