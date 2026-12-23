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
  const xy=(x,y)=>[x,y];
  function paint(i,j,world=false){
    const x=i*size,y=j*size;
    const toWorld=world?xy:worldAxes;
    const view=bounds([toWorld(x,y),toWorld(x+size,y),toWorld(x,y+size),toWorld(x+size,y+size)],25);
    const {areas,roads,buildings}=nearby(grid,view);
    const image=surface(pixels,pixels),g=image.getContext('2d');
    const point=(a,b)=>{
      const [u,v]=world?[a,b]:viewAxes(a,b);
      return [(u-x)*density,(v-y)*density];
    };
    drawGround(g,view,point,roads.filter(r=>r.kind!=='rail'),areas,0,undefined,buildings);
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
  // Rotate cached north-up tiles into a small perspective source. Continuous
  // steering must never create a new set of road textures per heading.
  let buffer,last;
  function dashboardSource(cam){
    const {right,origin,focal,far,w}=cam;
    const reach=w*far/(2*focal),half=Math.ceil(reach*density)+1;
    if(!buffer||buffer.width!==2*half)buffer=surface(2*half,far*density+1);
    if(last===cam)return buffer;
    last=cam;
    const g=buffer.getContext('2d'),[a,b]=viewAxes(1,0),[d,e]=viewAxes(0,1);
    const area=bounds([worldAxes(right,origin),worldAxes(right-reach,origin+far),worldAxes(right+reach,origin+far)],2);
    g.save();g.imageSmoothingEnabled=false;
    g.setTransform(a,b,d,e,half-right*density,-origin*density);
    for(let i=Math.floor(area.left/size);i<=Math.floor(area.right/size);i++){
      for(let j=Math.floor(area.top/size);j<=Math.floor(area.bottom/size);j++){
        const tile=tiles('road:'+i+','+j,()=>paint(i,j,true));
        g.drawImage(tile,i*pixels,j*pixels,pixels+1,pixels+1);
      }
    }
    g.restore();return buffer;
  }
  function scan(c,cam,s){
    const {w,h,center,eye,horizon,origin,right,focal,far}=cam;
    const first=Math.floor(horizon);
    let row,images=[];
    const source=cam.dashboard?dashboardSource(cam):null;
    for(let v=Math.max(first,0);v<h;v++){
      const depth=focal*eye/(v+.5-horizon);
      if(depth<0||depth>far)continue;
      const ratio=focal/depth,y=origin+depth,j=Math.floor(y/size);
      if(source){
        const sw=w*density/ratio;
        c.drawImage(source,(source.width-sw)/2,Math.floor(depth*density),sw,1,0,v,w,1);
        continue;
      }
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
  }
  // A stationary player can watch a junction for minutes. Reuse just the
  // projected pavement while haze, dusk, weather and traffic stay live.
  let previous,cached,still;
  return function ground(c,cam,s,fog){
    const {w,h,eye,horizon,focal}=cam,first=Math.floor(horizon);
    c.fillStyle=fog;c.fillRect(0,first,w,h-first);
    if(cam!==previous){
      previous=cam;scan(c,cam,s);
    }else{
      if(cam!==cached){
        if(!still||still.width!==w||still.height!==h)still=surface(w,h);
        const g=still.getContext('2d');
        g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);scan(g,cam,s);
        cached=cam;
      }
      c.drawImage(still,0,0);
    }
    if(s.night){
      c.fillStyle='rgba(12,23,48,'+s.night*.73+')';c.fillRect(0,first,w,h-first);
    }
    const haze=c.createLinearGradient(0,horizon,0,horizon+eye*focal/32);
    haze.addColorStop(0,fog);haze.addColorStop(.13,fog+'eb');
    haze.addColorStop(.36,fog+'44');haze.addColorStop(1,fog+'00');
    c.fillStyle=haze;c.fillRect(0,first,w,h-first);
  };
}
