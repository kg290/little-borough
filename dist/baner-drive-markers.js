import {clamp} from './baner-world.js';
import {pedestrian} from './baner-life.js';
import {spriteDirection} from './baner-camera.js';

const ink='#302234',gold='#ffcc61',white='#fff3cf';

// World-space paint travels with the road, including the elevated deck.
// Only the next checkpoint gets a sign. Keep its centre clear of the car.
export function driveMarkers(c,project,s,add,visible){
  const a=s.activity;
  if(!a||s.photo)return;
  const pickup=a.taxi&&!a.onboard,street=!!add.vehicle;
  const {course,gates,index}=a,gate=gates[index];
  const [x,y,fx,fy]=pickup?course.start:[gate.x,gate.y,gate.fx,gate.fy];
  const z=pickup?0:gate.z,stop=a.taxi&&(pickup||gate.last);
  if(!stop&&a.taxi||!visible(x,y,100))return;
  const at=(d,side,rise=0)=>project(x+d*fx-side*fy,y+d*fy+side*fx,rise+z+.05);
  const [,v,depth]=at(0,0);
  if(street&&depth<4)return;
  const scale=clamp(Math.abs(v-at(0,0,1)[1]),4,34);
  function line(points,color,w){
    if(street&&points.some(p=>p[2]<1))return;
    c.beginPath();c.moveTo(points[0][0],points[0][1]);
    for(const [px,py] of points.slice(1))c.lineTo(px,py);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  const width=stop?1.48:3.95;
  c.save();
  c.lineJoin='round';
  if(stop){
    for(const sign of [-1,1]){
      const pts=[at(sign*2,-width),at(sign*3,-width),at(sign*3,width),at(sign*2,width)];
      line(pts,ink,4);line(pts,gold,2);
    }
  }else{
    const pts=[at(0,-width),at(0,width)];
    line(pts,ink,5);line(pts,gold,3);
    if(gate.last)for(let i=-6;i<6;i+=2)line([at(0,i*width/6),at(0,(i+1)*width/6)],white,3);
    for(const side of [-1,1]){
      const pole=[at(0,side*width),at(0,side*width,2.2)];
      line(pole,ink,5);line(pole,gold,3);
      const tip=[at(0,side*width,2.2),at(0,side*(width-.78),1.66),at(0,side*width,1.12)];
      line(tip,ink,7);line(tip,white,3);
    }
  }
  c.restore();
  const lateral=stop?-2.32:0,ahead=pickup?3.4:0;
  const sx=x+ahead*fx-lateral*fy,sy=y+ahead*fy+lateral*fx;
  if(pickup){
    const [px,py]=at(ahead,lateral);
    const [dx,dy]=street?spriteDirection(-fy,fx):[-fy,fx];
    add(sx,sy,()=>pedestrian(c,px,py,{kind:'walker',avatar:'sunny',outfit:'gold',id:14,
      fx:dx,fy:dy,moving:false,t:s.t,reduced:s.reduced,umbrella:s.rain},.78));
  }
  const [cx,cy]=at(ahead,lateral,stop?2.85:3.85);
  const tag=pickup?'TAXI':stop?'STOP':gate.last?'FINISH':String(a.index+1);
  const size=Math.round(clamp(scale*.88,9,15)),widthPx=Math.round(tag.length*size*.64+11);
  add(sx,sy,()=>{
    c.save();c.translate(Math.round(cx),Math.round(cy));
    c.fillStyle=ink;c.fillRect(-widthPx/2-2,-size-5,widthPx+4,size+10);
    c.fillStyle=gold;c.fillRect(-widthPx/2,-size-3,widthPx,size+6);
    c.fillStyle=ink;c.textAlign='center';c.font='bold '+size+'px monospace';c.fillText(tag,0,-1);
    c.restore();
  },true);
}
