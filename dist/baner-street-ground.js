import {bounds,nearby} from './baner-world.js';
import {viewAxes,worldAxes,viewTurn} from './baner-camera.js';
import {drawGround} from './baner-roads.js';
import {forecourtGround} from './baner-forecourt.js';
import {streetKerbs} from './baner-amar.js';
import {hillGround} from './baner-hill.js';
import {cache,surface} from './baner-canvas.js';

// A horizontal scanline on the ground has constant camera depth. Store
// the road art in camera-aligned tiles, then sample one strip per screen row.
const size=128,density=4,pixels=size*density;
export function streetGround(grid,allRoads){
  const tiles=cache(10000000);
  function paint(i,j){
    const x=i*size,y=j*size;
    const view=bounds([worldAxes(x,y),worldAxes(x+size,y),worldAxes(x,y+size),worldAxes(x+size,y+size)],25);
    const {areas,roads,buildings}=nearby(grid,view);
    const image=surface(pixels,pixels),g=image.getContext('2d');
    const point=(a,b)=>{
      const [u,v]=viewAxes(a,b);
      return [(u-x)*density,(v-y)*density];
    };
    drawGround(g,view,point,roads.filter(r=>r.kind!=='rail'),areas,0);
    hillGround(g,point,view,roads,areas);
    forecourtGround(g,point,view,allRoads);
    // Contact shade stays attached to the mapped footprint as the camera moves.
    for(const b of buildings){
      if(b.kind==='train_station')continue;
      const shadow=Math.min(21,b.height*.72);
      g.beginPath();
      for(const [u,v] of b.poly)g.lineTo(...point(u+shadow,v+shadow*.37));
      g.closePath();g.fillStyle='#27263745';g.fill();
      g.beginPath();
      for(const [u,v] of b.poly)g.lineTo(...point(u,v));
      g.closePath();g.lineWidth=6;g.strokeStyle='#291e2844';g.stroke();
    }
    return image;
  }
  return function ground(c,cam,s,fog){
    const {w,h,center,eye,horizon,origin,right,focal,far}=cam;
    const first=Math.floor(horizon);
    c.fillStyle=fog;c.fillRect(0,first,w,h-first);
    let row,images=[];
    for(let v=Math.max(first,0);v<h;v++){
      const depth=focal*eye/(v+.5-horizon);
      if(depth<0||depth>far)continue;
      const ratio=focal/depth,y=origin+depth,j=Math.floor(y/size);
      if(j!==row){row=j;images=[];}
      const sy=Math.floor((y-j*size)*density);
      const start=Math.floor((right-center/ratio)/size);
      for(let i=start;;i++){
        const left=Math.round(center+(i*size-right)*ratio);
        if(left>=w)break;
        const end=Math.round(center+((i+1)*size-right)*ratio);
        const tile=images[i]??=tiles(viewTurn+':'+i+','+j,()=>paint(i,j));
        c.drawImage(tile,0,sy,pixels,1,left,v,end-left,1);
      }
    }
    const {x,y}=s.player;
    if(x> -160&&x<150&&y> -215&&y<178)streetKerbs(c,cam,allRoads);
    if(s.night){
      c.fillStyle='rgba(12,23,48,'+s.night*.73+')';c.fillRect(0,first,w,h-first);
    }
    const haze=c.createLinearGradient(0,horizon,0,horizon+eye*focal/32);
    haze.addColorStop(0,fog);haze.addColorStop(.13,fog+'eb');
    haze.addColorStop(.36,fog+'44');haze.addColorStop(1,fog+'00');
    c.fillStyle=haze;c.fillRect(0,first,w,h-first);
  };
}
