import {bounds,nearby,clamp,district,indexWorld,metroHeight} from './baner-world.js';
import {paintAtmosphere,wetMotion} from './baner-atmosphere.js';
import {isRide,paintDrive,paintParked} from './baner-driving.js';
import {driveMarkers} from './baner-drive-markers.js';
import {paintBus} from './baner-bus.js';
import {camera,worldAxes,spriteDirection,turnStreet,viewTurn} from './baner-camera.js';
import {railFrames,viaduct} from './baner-viaduct.js';
import {bypassHeight,bridgeEye,flyover,roadLevel} from './baner-bypass.js';
import {streetGround} from './baner-street-ground.js';
import {junctionOverhangs} from './baner-gateway.js';
import {shrineTowers} from './baner-shrines.js';
import {landscape} from './baner-landscape.js';
import {hillWalk} from './baner-hill.js';
import {createTrains} from './baner-trains.js';
import {markGates} from './baner-carriage.js';
import {streetWalls,paintColumn,wallLight} from './baner-street-walls.js';
import {onBoard} from './baner-core-boards.js';
import {streetRoofs} from './baner-neighbour-skyline.js';
import {drawSky,drawHillView,hillVisibility,horizonColor} from './baner-sky.js';
import {drawGreen} from './baner-green.js';
import {paintTraffic} from './baner-traffic.js';
import {taxiFrame,taxiPose} from './baner-trip.js';
import {paintCab} from './baner-taxi-art.js';
import {busStops,gardens,playerSprite,pedestrian,streetTemplate,customVerge,roadTraffic,updateTraffic,walker,lamp} from './baner-life.js';
import {lightPass} from './baner-render.js';
import {glow,surface} from './baner-canvas.js';

function frustum(cam){
  const {right,origin,center,focal,far}=cam;
  const side=center*far/focal;
  return bounds([worldAxes(right,origin),worldAxes(right-side,origin+far),worldAxes(right+side,origin+far)],24);
}

function route(c,cam,s,region){
  const {far,near,project}=cam;
  const path=(a,b)=>{
    const d=project(...a)[2],f=project(...b)[2];
    if(Math.max(d,f)<near||Math.min(d,f)>far)return;
    const clip=(p,q,z,w)=>{
      const t=z===w?0:(clamp(z,near,far)-z)/(w-z);
      const h=(p[2]||0)*(1-t)+(q[2]||0)*t;
      return project(p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),h+.025);
    };
    const [x,y]=clip(a,b,d,f),[u,v]=clip(b,a,f,d);
    c.moveTo(x,y);c.lineTo(u,v);
  };
  const {x,y}=s.player;
  c.save();
  if(!region.contains(x,y,-350)){
    c.beginPath();
    const edge=region.outline;
    for(let i=0;i<edge.length;i++)path(edge[i],edge[(i+1)%edge.length]);
    c.setLineDash([7,5]);c.lineWidth=2;c.strokeStyle='#ffd478';c.stroke();c.setLineDash([]);
  }
  if(s.route.length&&!s.photo){
    c.beginPath();
    let a=[x,y,s.drive?.level||0];
    for(const b of s.route){path(a,b);a=b;}
    c.lineCap='round';c.lineWidth=5;c.strokeStyle='#302034c9';c.stroke();
    c.lineWidth=2.2;c.strokeStyle='#ffcd6a';c.stroke();
  }
  c.restore();
}

function streetLife(c,cam,s,atlas,queue,grid,terrain,tracks,hidden,signs){
  const {w,h,near,far,project,focal,distance}=cam;
  const [px,py]=s.screen;
  const n=s.night,t=s.reduced?0:s.t,ride=taxiFrame(s);
  if(s.windowSeat)s.traffic.begin(s.reduced?0:s.t,[],s.time,s.trafficDensity);
  else if(!s.drive||s.passenger)updateTraffic(s,ride);
  function visible(x,y,r){
    if(r>300)return Math.hypot(x-s.player.x,y-s.player.y)<far+r/4;
    const [u,v,d]=project(x,y);
    if(d<near||d>far)return false;
    const pad=focal*r/(8*d);
    return u> -pad&&u<w+pad&&v<h+pad;
  }
  function shade(u,v,k){
    c.fillStyle='#1f202c50';c.beginPath();c.ellipse(u,v,k*1.25,k*.25,-.13,0,Math.PI*2);c.fill();
  }
  // Screen-facing art is anchored at the feet. Walls and 3D vehicles already
  // project each corner separately and don't need this local sprite transform.
  function add(x,y,draw,world=false,opacity=1,order){
    if(!visible(x,y,115))return;
    const [u,v,depth]=project(x,y),k=focal/depth/10;
    const fade=world?1:opacity*clamp((depth/distance-(w<h?.30:.39))*12,0,1);
    if(!fade)return;
    if(!world){c.globalAlpha=fade;shade(u,v,k*8);c.globalAlpha=1;}
    queue.push({depth:order?project(...order)[2]:depth,draw:()=>{
      if(!world){
        c.globalAlpha*=fade;
        const a=Math.round(u),b=Math.round(v);
        c.translate(a,b);c.scale(k,k);c.translate(-a,-b);
      }
      draw();
    }});
  }
  function vehicle(x,y,dx,dy,kind,id,motion,base=0){
    const [u,v,depth]=project(x,y,base);
    if(!visible(x,y,80)||depth<distance*.48)return;
    if(!motion&&!base&&hidden(x,y,kind==='bus'?6.3:3.4,kind==='bus'?4.6:3.1,.45))return;
    // A car stopped at the kerb may fill the line of sight to a waiting
    // pedestrian. Fade as one passes, while retaining the vehicle outline.
    const extent=motion?.half??(kind==='bus'?5.8:kind==='car'?2.4:1.5);
    const cross=depth<distance&&!cam.dashboard&&!s.windowSeat&&v>py&&v-py<focal/depth*(kind==='bus'||kind==='truck'?4:2.1);
    const visibility=cross?clamp((Math.abs(u-px)*depth/focal-.55)/(extent-.4),.26,1):1;
    // In the driver's view the nearest bumper fills the foreground.
    // A shrub beside the cabin must not paint over that bumper.
    const order=cam.dashboard&&motion?.half?
      depth-Math.abs(project(x+dx*motion.half,y+dy*motion.half)[2]-depth):depth;
    queue.push({depth:order,draw:()=>{
      c.globalAlpha*=visibility*(motion?.opacity??1);
      const at=base?(u,v,z=0)=>cam.vehicle(u,v,z+base):cam.vehicle;
      paintTraffic(c,at,x,y,dx,dy,kind,id,motion?n:0,null,
        motion&&s.reduced?{...motion,t:0,distance:0}:motion,s.rain);
    }});
  }
  add.vehicle=vehicle;
  add.sign=sign=>signs.push(sign);
  add.hidden=hidden;
  // Ground shadows stay in place even when a foreground canopy is culled.
  add.treeShade=(x,y,r)=>{
    if(n>.94||s.rain||!visible(x,y,r*35))return;
    const [u,v,d]=project(x+r*1.35,y+r*.51);
    if(d<distance*.57||d>78)return;
    const k=focal/d;
    c.save();c.translate(u,v);c.scale(k*r,k*r*cam.eye/d);
    c.globalAlpha=(1-n)*.14;c.fillStyle='#131935';
    c.beginPath();
    for(let i=0;i<11;i++){
      const a=i*.571,b=.56+.14*Math.sin(i*23+x);
      const dx=b*Math.cos(a),dy=b*Math.sin(a);
      c.moveTo(dx+.58,dy);c.arc(dx,dy,.58,0,Math.PI*2);
    }
    c.fill();
    c.globalAlpha*=.72;c.beginPath();c.ellipse(0,0,.85,.78,.3,0,Math.PI*2);c.fill();
    c.restore();
  };
  // Pools of light live on the pavement, underneath every queued object.
  // Project their long axis towards the camera on wet roads.
  add.light=(x,y,r,colour='#ffc572',power=.42)=>{
    if(n<.03||!visible(x,y,r*10))return;
    const [u,v,d]=project(x,y),k=focal/d;
    if(d<distance*.5||d>100)return;
    c.save();c.translate(u,v);c.scale(k,k*cam.eye/d);
    c.globalCompositeOperation='screen';c.globalAlpha=n*power*clamp((100-d)/55,0,1);
    glow(c,0,0,r,colour);
    if(s.rain){
      c.globalAlpha*=.74;c.fillStyle=colour;
      for(let i=0;i<19;i++){
        const w=r*(.055+.042*Math.sin(i*21+x)),z=i/19;
        c.fillRect(-w+.14*Math.sin(i*5+y),z*r*1.35,2*w,.18+.13*Math.cos(i*11));
        c.globalAlpha*=.92;
      }
    }
    c.restore();
  };
  function prop(x,y,kind,id){
    if(!visible(x,y,105)||customVerge(x,y)||s.traffic.atBusBay?.(x,y))return;
    if(kind==='scooter'){vehicle(x,y,1,0,'parked',id);return;}
    const [u,v,depth]=project(x,y);
    if(!hillVisibility(project,v))return;
    if(kind==='lamp')add.light(x,y,4.8);
    else add.treeShade(x,y,1.85);
    // Fade the whole pole as it passes between the lens and the player.
    const opacity=kind==='lamp'&&depth<distance?clamp(Math.abs(u-px)*depth/focal-1.1,0,1):1;
    add(x,y,()=>{
      c.translate(Math.round(u),Math.round(v));
      if(kind==='lamp'){
        lamp(c,n);
        if(n>.05){
          c.globalCompositeOperation='screen';c.globalAlpha*=n;
          glow(c,15,-53,27,'#ffc47cbd');c.scale(1,.5);glow(c,15,0,32,'#ffcd8099');
        }
      }else{
        const size=.88+(id%19)*.022;
        c.scale(size,size);drawGreen(c,id,id%8===0?'palm':'tree',n);
      }
    },false,opacity);
  }
  paintAtmosphere(c,project,s,atlas,add,visible,ride,cam);
  driveMarkers(c,project,s,add,visible);
  if(s.bus?.coach){
    const {x,y,fx,fy}=s.player;
    wetMotion(c,project,s,x,y,fx,fy,'bus',-82,s.bus.coach,cam.rise);
  }
  s.neighborhood?.paint(c,project,s,add,visible,cam);
  for(const road of atlas.roads){
    if(road.kind==='rail'){
      if(!s.windowSeat)viaduct(c,cam,road,tracks.get(road),queue,s.night);
      continue;
    }
    if(road.width<4.5)continue;
    for(const {x,y,id,kind} of streetTemplate(road).props)prop(x,y,kind,id);
    roadTraffic(road,t,visible,s,(x,y,dx,dy,kind,id,motion)=>{
      wetMotion(c,project,s,x,y,dx,dy,kind,id,motion,roadLevel(road,x,y));
      if(kind!=='walk'){vehicle(x,y,dx,dy,kind,id,motion,roadLevel(road,x,y));return;}
      const [u,v]=project(x,y);
      add(x,y,()=>pedestrian(c,u,v,walker(s,id,...spriteDirection(dx,dy),motion)));
    });
  }
  gardens(c,project,s,add,visible,atlas.buildings);
  landscape(c,cam,s,atlas,add,visible,grid);
  hillWalk(c,project,s,add,visible,grid,terrain);
  busStops(c,project,s,add,visible);
  if(s.windowSeat)return;
  if(!s.photo)for(const stop of s.stops){
    const [x,y]=stop.approach;
    if(Math.hypot(x-s.player.x,y-s.player.y)<10||!visible(x,y,24))continue;
    const [u,v,d]=project(x,y);
    queue.push({depth:d,draw:()=>{
      c.beginPath();c.ellipse(u,v,clamp(focal/d,4,18),clamp(focal/d*.3,2,6),0,0,Math.PI*2);
      c.fillStyle=s.visits.includes(stop.id)?'#e57b63':'#ffcd6a';c.fill();
      c.strokeStyle='#2c2035';c.lineWidth=1.6;c.stroke();
    }});
  }
  const p=s.player;
  const playerPoint=cam.rise?(x,y,z=0)=>project(x,y,z+cam.rise):project;
  const drawCab=(target=c)=>paintCab(target,playerPoint,s,ride,true);
  if(ride&&!ride.near&&!ride.occupied)add(ride.x,ride.y,drawCab,true);
  paintParked(c,project,s,add);
  if(s.dashboard||s.selfie)return;
  const bus=s.bus?.coach;
  let playerDepth=distance;
  if(bus){
    const d=project(bus.x,bus.y)[2];
    playerDepth=d-5.8*Math.abs(project(bus.x+bus.fx,bus.y+bus.fy)[2]-d);
  }
  queue.push({depth:playerDepth,player:true,draw:(c)=>{
    if(s.bus?.coach)paintBus(c,playerPoint,s,true);
    else if(!ride&&isRide(s.mode))paintDrive(c,playerPoint,s,true);
    else if(ride?.near||ride?.occupied){
      drawCab(c);
    }else{
      const k=focal/distance/9.5;
      c.translate(px,py);c.scale(k,k);
      const [fx,fy]=spriteDirection(p.fx,p.fy);
      playerSprite(c,()=>[0,0],{...s,player:{...p,fx,fy}});
    }
  }});
}

// Redraw the centred character into the reveal mask. Reading the whole
// street canvas back into this small layer forced a GPU flush every frame.
// Keeping it transparent also preserves foreground detail around the player.
function keepPlayerVisible(){
  const image=surface(1,1),g=image.getContext('2d');
  let x,y,mask;
  function reveal(c,cam,s,draw){
    const unit=cam.focal/cam.distance;
    // Keep the mask close to the silhouette. Extending it below the feet
    // would erase the bonnet of a passing car even on the opposite lane.
    const driving=s.taxi?taxiPose(s).occupied:s.mode==='auto'||!!s.drive||!!s.bus?.coach,bike=!s.taxi&&s.mode==='bike';
    const w=Math.ceil(unit*(driving?7.2:bike||s.rain?4.5:3.2));
    const overhead=driving&&cam.aerial;
    const h=Math.ceil(unit*(overhead?9:driving?4.6:s.rain?5.8:4.5));
    x=Math.round(s.screen[0]-w/2);y=Math.round(s.screen[1]+unit*(overhead?4.2:driving?1.25:.56)-h);
    if(image.width!==w||image.height!==h||!mask){
      image.width=w;image.height=h;
      g.imageSmoothingEnabled=false;
      mask=g.createRadialGradient(.5,.5,.22,.5,.5,.5);
      mask.addColorStop(0,'#000');mask.addColorStop(.48,'#000c');mask.addColorStop(1,'#0000');
    }
    g.clearRect(0,0,w,h);
    g.save();g.translate(-x,-y);draw(g);g.restore();
    g.save();g.scale(w,h);g.globalCompositeOperation='destination-in';
    g.fillStyle=mask;g.fillRect(0,0,1,1);g.restore();
    c.drawImage(image,x,y);
  }
  return reveal;
}

export function streetRenderer(canvas,map,grid=indexWorld(map)){
  const c=canvas.getContext('2d',{alpha:false}),ground=streetGround(grid,map.roads),walls=streetWalls();
  const playerView=keepPlayerVisible(),trains=createTrains(map),region=district(map);
  const tracks=railFrames(map.roads);
  const signs=[];
  let cam,view;
  function draw(s){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const unit=Math.min(width/(width<600?330:620),height/315);
    const w=Math.round(width/unit),h=Math.round(height/unit);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    c.imageSmoothingEnabled=false;
    const {x,y}=s.player,rise=s.windowSeat?metroHeight:bypassHeight(s);
    const rig=s.windowSeat?null:s.rig;
    const key=[x,y,w,h,s.zoom,rise,viewTurn,s.windowSeat,s.dashboard,s.mode,wallLight(s.night),s.rain,
      rig?.distance,rig?.offset,rig?.lift].join('/');
    if(view?.key!==key){
      cam=s.dashboard?camera(x,y,w,h,1,rise,s.mode==='car'?1.42:1.66,false,true,rig):
        s.windowSeat?camera(x,y,w,h,1,rise,2.1,true):camera(x,y,w,h,s.zoom,rise,bridgeEye(x,y,rise),false,false,rig);
      const atlas=nearby(grid,frustum(cam)),columns=[];
      if(s.windowSeat)atlas.buildings=atlas.buildings.filter(b=>b.kind!=='train_station');
      const hidden=walls.collect(cam,atlas.buildings,s,columns);
      streetRoofs(c,cam,atlas.buildings,s,columns);
      view={key,atlas,columns,hidden};
    }
    walls.animate(s);
    s.screen=cam.project(x,y,rise).slice(0,2);
    const fog=horizonColor(s),queue=view.columns.slice();
    drawSky(c,w,h,cam.horizon,s,cam,map.terrain,grid);
    ground(c,cam,s,fog);
    drawHillView(c);
    if(!s.windowSeat)route(c,cam,s,region);
    flyover(c,cam.project,s,(a,b,draw)=>queue.push({depth:cam.project(a,b)[2],draw}),cam,rise);
    junctionOverhangs(c,cam,s,queue);
    shrineTowers(c,cam,s,queue);
    if(!s.windowSeat)trains(c,cam,s,queue);
    signs.length=0;
    streetLife(c,cam,s,view.atlas,queue,grid,map.terrain,tracks,view.hidden,signs);
    queue.sort((a,b)=>b.depth-a.depth);
    let player;
    for(const item of queue){
      if(item.image)paintColumn(c,item,fog);
      else{
        c.save();
        c.globalAlpha=1-clamp((item.depth-55)/190,0,.9);
        if(item.player){player=item.draw;player(c);}
        else item.draw();
        c.restore();
      }
    }
    if(player&&queue.at(-1).draw!==player)playerView(c,cam,s,player);
    lightPass(c,w,h,s);
    if(!s.windowSeat&&!s.dashboard&&!s.photo)markGates(c,cam.project,s);
  }
  function windowView(s){
    // Look across the line. Keep the ground and wall texture caches on
    // one bearing through the bends, then restore the walking camera.
    const {from,to,reverse,sample}=s.metro;
    const turn=((to.index>from.index)!==reverse?7:3)-viewTurn;
    const [x,y]=s.reduced?s.metro.journey.stops[sample.lastIndex].pos:sample.pos;
    turnStreet(turn);
    try{draw({...s,windowSeat:true,player:{x,y}});}
    finally{turnStreet(-turn);}
  }
  return {
    grid,draw,windowView,screen:(x,y)=>cam?.ground(x*cam.w,y*cam.h),
    signAt(x,y){
      if(!cam)return;
      const u=x*cam.w,v=y*cam.h;
      // Panels paint back to front. A wall between the viewer and the board wins.
      const depth=walls.depthAt(u,v);
      for(let i=signs.length-1;i>=0;i--){
        const sign=signs[i];
        if(sign.depth<=depth&&onBoard(sign,u,v))return sign.id;
      }
    },
    buildingAt:(x,y)=>cam&&walls.pick(x*cam.w,y*cam.h),
    storefront:(x,y)=>cam&&walls.storefront(x*cam.w,y*cam.h),
    snap(){cam=null;view=null;}
  };
}
