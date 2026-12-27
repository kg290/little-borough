import {metroHeight} from './baner-world.js';
import {worldAxes,overheadOpacity} from './baner-camera.js';
import {glow} from './baner-canvas.js';
import {skylinePoint} from './baner-sky.js';

const coach=21,acceleration=1.25,speed=21,dwell=6,interval=43;

// Elapsed time since the previous departure. The street view and passenger
// camera use the same acceleration, braking distance and stopping point.
function motion({from,to,v,ramp,start,arrival},elapsed){
  const remaining=Math.max(0,arrival-start-elapsed);
  if(elapsed<ramp)return {nose:from+acceleration*elapsed*elapsed/2,velocity:acceleration*elapsed};
  if(remaining<ramp)return {nose:to-acceleration*remaining*remaining/2,velocity:acceleration*remaining};
  return {nose:from+v*(elapsed-ramp/2),velocity:v};
}

// The two directional tracks are split at way boundaries. Each mapped stop
// is a vertex on its own track at the stopping point for the leading cab.
function timetable(poly,stops,direction){
  const legs=[],segments=[];
  let distance=0,time=0,from=0,phase=0;
  function stop(to,name,vertex){
    const run=to-from,v=Math.min(speed,Math.sqrt(run*acceleration));
    const ramp=v/acceleration,arrival=time+run/v+ramp;
    legs.push({from,to,v,ramp,start:time,arrival,name,vertex});
    if(name==='Balewadi High Street')phase=arrival-13;
    from=to;time=arrival+dwell;
  }
  for(let i=1;i<poly.length;i++){
    const [x,y]=poly[i-1],[u,v]=poly[i],length=Math.hypot(u-x,v-y);
    if(!length)continue;
    segments.push({x,y,dx:(u-x)/length,dy:(v-y)/length,start:distance});
    distance+=length;
    const station=stops.get(String(poly[i]));
    if(station)stop(distance,station,i);
  }
  if(!distance)return;
  stop(distance+3*coach);
  function point(at){
    let a=0,b=segments.length;
    while(a+1<b){
      const i=(a+b)>>1;
      if(segments[i].start<=at)a=i;else b=i;
    }
    const {x,y,dx,dy,start}=segments[a];
    return [x+dx*(at-start),y+dy*(at-start)];
  }
  const offset=phase+direction*interval/2;
  function departure(leg,t){
    const first=leg.arrival+dwell-offset;
    return first+Math.ceil((t-first)/interval)*interval;
  }
  function passenger(leg,elapsed){
    const {nose,velocity}=motion(leg,elapsed);
    const [x,y]=point(nose),[u,v]=point(nose-coach),len=Math.hypot(x-u,y-v);
    return {pos:[(x+u)/2,(y+v)/2],dir:[(x-u)/len,(y-v)/len],speed:velocity/speed,nose};
  }
  function render(t,paint){
    let leg=0;
    for(let age=(t+offset)%interval;age<time-dwell;age+=interval){
      while(leg+1<legs.length&&age>=legs[leg+1].start)leg++;
      const {nose}=motion(legs[leg],age-legs[leg].start);
      let a=point(nose);
      for(let car=0;car<3;car++){
        const b=point(nose-(car+1)*coach);
        if(nose>=car*coach&&nose-(car+1)*coach<distance)paint(a,b,car);
        a=b;
      }
    }
  }
  return {legs,poly,dwell,departure,passenger,render};
}

export function railServices(map){
  const tracks=new Map(),stops=new Map(),lines=[];
  for(const p of map.places)if(p.kind==='stop')stops.set(p.x+','+p.y,p.name);
  for(const r of map.roads)if(r.kind==='rail'&&r.poly.length>1){
    if(!tracks.has(r.name))tracks.set(r.name,new Map());
    tracks.get(r.name).set(String(r.poly[0]),r.poly);
  }
  for(const ways of tracks.values()){
    const ends=new Set([...ways.values()].map(p=>String(p.at(-1))));
    let key=[...ways.keys()].find(key=>!ends.has(key));
    const poly=[];
    while(ways.has(key)){
      const part=ways.get(key);
      ways.delete(key);
      poly.push(...part.slice(poly.length?1:0));
      key=String(poly.at(-1));
    }
    const line=timetable(poly,stops,lines.length);
    if(line)lines.push(line);
  }
  return lines;
}

export function createTrains(map){
  const lines=railServices(map);
  return (c,cam,s,queue)=>{
    const [eyeX,eyeY]=worldAxes(cam.right,cam.origin);
    function carriage([x,y],[u,v],car){
      const [cx,cy,d]=cam.project((x+u)/2,(y+v)/2,metroHeight);
      if(s.night>.25&&d>cam.far+11&&d<1850&&cx>=-24&&cx<cam.w+24){
        // The coach is now too small for the door artwork. Continue its
        // lit windows over the skyline, occluded by nearer towers and hills.
        for(let i=0;i<5;i++){
          const p=skylinePoint(cam,x+(u-x)*i/5,y+(v-y)*i/5,metroHeight+2.4);
          if(!p)continue;
          c.fillStyle=car===0&&i===0?'#fff9cc':car===2&&i===4?'#fb6b59':'#ffd399be';
          c.fillRect(p[0],p[1],Math.max(1,Math.round(cam.focal*1.8/d)),1);
        }
      }
      if(d<cam.near-11||d>cam.far+11)return;
      const margin=cam.focal*15/Math.max(1,d-11);
      if(d>11&&(cx< -margin||cx>cam.w+margin||cy< -margin))return;
      const len=Math.hypot(u-x,v-y),dx=(u-x)/len,dy=(v-y)/len;
      const side=(eyeY-y)*dx>(eyeX-x)*dy?1:-1;
      const along=(eyeX-x)*dx+(eyeY-y)*dy;
      const point=(t,z,lateral=side*1.45)=>cam.project(x+dx*t-dy*lateral,y+dy*t+dx*lateral,metroHeight+z);
      // Sort each door bay against the concrete viaduct and station walls.
      for(let i=0;i<4;i++){
        const a=len*i/4,b=len*(i+1)/4;
        const [px,py,depth]=point((a+b)/2,.5);
        if(depth<cam.near||depth>cam.far||py< -margin||px< -margin||px>cam.w+margin)continue;
        const cab=car===0&&i===0?1:car===2&&i===3?-1:0;
        const endVisible=cab===1?along<0:along>len;
        const project=cab===-1?(t,z,v)=>point(a+b-t,z,v):point;
        queue.push({depth,draw:()=>{
          c.globalAlpha*=overheadOpacity(cam,px,depth);
          paintBay(c,project,a,b,cab,endVisible,i,s.night);
        }});
      }
    }
    for(const line of lines)line.render(s.reduced?0:s.railTime??s.t,carriage);
  };
}

// The overview used to draw only the concrete deck. Run the same timetable
// as the passenger view, sorted across both tracks, underneath the cutaway.
const services=new WeakMap();
export function paintRailLights(c,project,s,map){
  if(!services.has(map))services.set(map,railServices(map));
  const visible=[];
  function carriage([x,y],[u,v],car){
    const [a,b]=project((x+u)/2,(y+v)/2,metroHeight+2);
    if(a< -78||a>c.canvas.width+78||b< -54||b>c.canvas.height+54)return;
    const length=Math.hypot(u-x,v-y),dx=(u-x)/length,dy=(v-y)/length;
    const side=dx>dy?1:-1;
    const p=(t,z,d=side*1.45)=>project(x+dx*t-dy*d,y+dy*t+dx*d,metroHeight+z);
    visible.push({p,length,car,depth:b,near:dx+dy>0});
  }
  for(const line of services.get(map))line.render(s.reduced?0:s.railTime??s.t,carriage);
  for(const {p,length,car,near} of visible.sort((a,b)=>a.depth-b.depth)){
    for(let j=0;j<4;j++){
      const i=near?j:3-j,a=length*i/4,b=length*(i+1)/4;
      const cab=car===0&&i===0?1:car===2&&i===3?-1:0;
      const point=cab===-1?(t,z,d)=>p(a+b-t,z,d):p;
      paintBay(c,point,a,b,cab,cab===1?!near:near,i,s.night,true);
    }
  }
}

function paintBay(c,p,a,b,cab,endVisible,i,night,overhead=false){
  const lit=night>.4;
  function panel(color,...points){
    c.beginPath();c.fillStyle=color;
    for(const [x,y] of points)c.lineTo(Math.round(x),Math.round(y));
    c.closePath();c.fill();
  }
  const side=(color,l,r,lo,hi)=>panel(color,p(l,lo),p(r,lo),p(r,hi),p(l,hi));
  const glass=lit?'#e8bd80':'#426177',silver=lit?'#9995a1':'#d8d9d4';
  const skirt=cab?a+.42:a,roof=cab?a+1.08:a;
  panel('#272832',p(skirt,.35,-1.4),p(skirt,.35,1.4),p(b,.35,1.4),p(b,.35,-1.4));
  panel('#292a34',p(skirt,.34),p(b,.34),p(b,3.74),p(roof,3.74),p(a,1.84));
  side('#dc327b',skirt,b,.69,1.44);
  side(silver,skirt,b,1.44,1.68);
  side('#dd2873',roof,b,3.25,3.65);
  side(silver,roof,b,3.65,3.82);
  if(i===1||i===2){
    side(lit?'#615d70':'#959797',a+1,b-.6,3.82,4.08);
    side(silver,a+1,b-.6,4.08,4.17);
  }
  if(cab){
    panel('#cf246b',p(a,1.84),p(a+.4,.5),p(a+1,.76),p(a+1.4,1.85));
    panel('#344959',p(a+.31,1.96),p(a+1.25,3.11),p(a+2.54,3.11),p(a+2.54,1.96));
    side(cab===1?'#fff6d4':'#fc5748',a+.32,a+.82,1.18,1.44);
  }else{
    side(glass,a+.24,a+2.81,1.89,3.02);
    side(lit?'#fff3c6':'#88a3ad',a+.24,a+2.81,2.87,3.02);
    side('#243344',a+1.47,a+1.57,1.86,3.13);
    side(lit?'#6e5652':'#2b4158',a+.57,a+.91,1.89,2.38);
    side(lit?'#b69d77':'#57798f',a+1.84,a+2.52,2.03,2.84);
  }
  side(silver,b-2.12,b-.35,.88,3.22);
  for(const d of [b-2,b-1.13])side(glass,d,d+.65,1.82,3);
  side('#414048',b-1.28,b-1.18,.88,3.22);
  if(i===3&&!cab)side('#34303c',b-.31,b,.55,3.82);
  if(overhead){
    const top=(color,l,r,w,z)=>panel(color,p(l,z,-w),p(r,z,-w),p(r,z,w),p(l,z,w));
    top(lit?'#8e92a2':'#eef0e9',roof,b,1.45,3.82);
    if(i===1||i===2){
      top(lit?'#525a6e':'#9babae',a+.68,b-.4,1,4.13);
      for(let t=a+1;t<b-.6;t+=.56)top(silver,t,t+.25,.81,4.15);
    }
  }
  if(cab&&lit&&c.createRadialGradient){
    const [x,y]=p(a+.4,1.3);
    glow(c,x,y,overhead?9:Math.max(2,Math.min(20,y-p(a+.4,2.65)[1])),
      cab===1?'#ffec9894':'#fa4d5272');
  }
  if(!cab||!endVisible)return;
  const nose=(v,z)=>p(a+(z>1.84?.54:.3)*Math.abs(z-1.84),z,v);
  const face=(color,l,r,lo,hi)=>panel(color,nose(l,lo),nose(r,lo),nose(r,hi),nose(l,hi));
  face('#cd286c',-1.45,1.45,.49,1.84);
  face('#152331',-1.45,1.45,1.84,3.74);
  face('#152331',-1.32,1.32,1.04,1.84);
  face('#344957',-1.15,1.15,1.85,3.03);
  face('#ffbe68',-.66,.66,3.15,3.29);
  face('#20212b',-.78,.78,.44,.86);
  for(const x of [-1.09,1.09])face(cab===1?'#fff8cc':'#ff4d44',x-.19,x+.19,1.12,1.45);
}
