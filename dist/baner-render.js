import {iso,unproject,bounds,district,indexWorld,nearby,facadeHeight,exterior} from './baner-world.js';
import {animateBuilding,paintAtmosphere,stormLight,paintRailLights,wetMotion} from './baner-atmosphere.js';
import {isRide,paintDrive,paintParked} from './baner-driving.js';
import {driveMarkers} from './baner-drive-markers.js';
import {paintBus} from './baner-bus.js';
import {drawGround} from './baner-roads.js';
import {drawBuilding} from './baner-buildings.js';
import {storeName} from './baner-street-walls.js';
import {onBoard} from './baner-core-boards.js';
import {markGates} from './baner-carriage.js';
import {drawNames} from './baner-nameplates.js';
import {streets,playerSprite,busStops,gardens} from './baner-life.js';
import {taxiFrame} from './baner-trip.js';
import {paintCab} from './baner-taxi-art.js';
import {forecourtGround} from './baner-forecourt.js';
import {carMeet,meetBay} from './baner-car-meet.js';
import {hillGround,hillWalk} from './baner-hill.js';
import {bypassHeight,flyover} from './baner-bypass.js';

import {cache,surface,glow,panelSheet} from './baner-canvas.js';

function box(u,v,w,h,pad=0){
  return bounds([unproject(u,v),unproject(u+w,v),unproject(u,v+h),unproject(u+w,v+h)],pad);
}
function line(c,points,color,width,close=false){
  c.beginPath();
  for(const [x,y] of points)c.lineTo(Math.round(x),Math.round(y));
  if(close)c.closePath();
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
// Sweep the footprint towards the east in the afternoon. Use one fill for
// overlapping edges so an L-shaped building casts a single continuous shade.
function shadow(c,d,height,time,night,rain){
  const sun=Math.max(-1,Math.min(1,(time-12.5)/5.5));
  const dx=Math.min(138,height*4.8)*sun,dy=-Math.min(53,height*(1.55-.62*Math.abs(sun)));
  c.beginPath();
  for(let i=0;i<d.poly.length;i++){
    const [u,v]=d.poly[i],[a,b]=d.poly[(i+1)%d.poly.length];
    if((a-u)*dy-(b-v)*dx>0){
      c.moveTo(u,v);c.lineTo(a,b);c.lineTo(a+dx,b+dy);c.lineTo(u+dx,v+dy);
    }else{
      c.moveTo(a,b);c.lineTo(u,v);c.lineTo(u+dx,v+dy);c.lineTo(a+dx,b+dy);
    }
    c.closePath();
  }
  c.fillStyle='rgba(26,34,55,'+((rain?.13:.35)*(1-night*.87))+')';c.fill();
  c.beginPath();
  for(const [u,v] of d.poly)c.lineTo(u,v);
  c.closePath();c.lineJoin='round';
  c.lineWidth=11;c.strokeStyle='#271e3014';c.stroke();
  c.lineWidth=4;c.strokeStyle='#271e303d';c.stroke();
}
export function lightPass(c,w,h,s){
  const night=s.night;
  if(night>0){
    c.fillStyle='rgba(22,32,68,'+night*.21+')';c.fillRect(0,0,w,h);
  }
  const evening=Math.max(0,1-Math.abs(s.time-17.6)/2.8)*(s.rain?.14:1);
  const wash=c.createLinearGradient(0,0,w*.8,h);
  wash.addColorStop(0,'rgba(255,196,115,'+.26*evening+')');
  wash.addColorStop(.55,'rgba(255,212,157,0)');
  wash.addColorStop(1,'rgba(45,48,76,.18)');
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  const edge=c.createRadialGradient(w*.5,h*.52,Math.min(w,h)*.33,w*.5,h*.52,Math.hypot(w,h)*.55);
  edge.addColorStop(0,'rgba(14,20,36,0)');edge.addColorStop(1,'rgba(14,20,36,'+(.17+night*.11)+')');
  c.fillStyle=edge;c.fillRect(0,0,w,h);
  if(s.rain){
    c.fillStyle=night>.4?'#24396927':'#29456e38';c.fillRect(0,0,w,h);
    c.strokeStyle='#cfe4f589';c.lineWidth=.7;c.beginPath();
    const t=s.reduced?0:s.t;
    for(let i=0;i<w*h/1750;i++){
      const x=(w+(i*137.21-t*61)%w)%w,y=(i*41.2+t*270)%h;
      c.moveTo(x,y);c.lineTo(x-1.7,y+7);
      if(i%4===0){c.moveTo(x,y+17);c.lineTo(x+3,y+17);}
    }
    c.stroke();
  }
  stormLight(c,w,h,s);
}
// Depth at the same screen column handles streets running diagonally past long facades.
function span(poly,u){
  let lo=Infinity,hi=-Infinity;
  for(let i=0;i<poly.length;i++){
    const [x,y]=poly[i],[a,b]=poly[(i+1)%poly.length];
    if(u<Math.min(x,a)||u>Math.max(x,a)||a===x)continue;
    const v=y+(u-x)*(b-y)/(a-x);
    lo=Math.min(v,lo);hi=Math.max(v,hi);
  }
  return [lo,hi];
}
function compare(a,b){
  const start=Math.max(a.left,b.left),end=Math.min(a.right,b.right);
  if(start>end)return a.y-b.y;
  const u=(start+end)/2;
  const ay=span(a.poly,u),by=span(b.poly,u);
  if(ay[1]<by[0])return -1;
  if(by[1]<ay[0])return 1;
  return a.y-b.y;
}
// Invert the shear used by paintFace. Only the frontmost directed edge
// under this column can receive a tap. Roof taps stay with the building.
export function overviewStorefront({b,poly,height},x,y){
  const p=exterior(poly);
  let edge,u,base=-Infinity;
  for(let i=0;i<p.length;i++){
    const [a,c]=p[i],[z,d]=p[(i+1)%p.length];
    if(x<a||x>=z)continue;
    const t=(x-a)/(z-a),ground=c+t*(d-c);
    if(ground>base){edge=i;u=t;base=ground;}
  }
  if(y>=base-height&&y<base)return storeName(b.id,edge,u,1-(base-y)/height);
}
function occludes(d,[u,v]){
  if(u<d.left||u>d.right)return false;
  const [back,front]=span(d.poly,u);
  return front>v&&back-d.height<v+5;
}
// Comparing a point against a footprint inside Array.sort is non-transitive.
// Place each prop between the facades behind and in front of its own column.
export function depthOrder(layers){
  const buildings=layers.filter(l=>l.poly).sort(compare);
  const gaps=Array.from({length:buildings.length+1},()=>[]);
  for(const prop of layers){
    if(prop.poly)continue;
    let slot=0;
    for(let i=0;i<buildings.length;i++){
      const b=buildings[i];
      if(prop.left<b.left||prop.left>b.right)continue;
      const [,front]=span(b.poly,prop.left);
      if(front>prop.y)break;
      slot=i+1;
    }
    gaps[slot].push(prop);
  }
  const order=[];
  for(const [i,items] of gaps.entries()){
    order.push(...items.sort((a,b)=>a.y-b.y));
    if(buildings[i])order.push(buildings[i]);
  }
  return order;
}

// Projected depth of the elevated tracks under each visible screen column.
function railDepth(roads,ox,w){
  const depth=new Float32Array(w).fill(-Infinity);
  for(const r of roads){
    if(r.kind!=='rail')continue;
    for(let i=1;i<r.poly.length;i++){
      const [a,b]=iso(...r.poly[i-1]),[x,y]=iso(...r.poly[i]);
      const end=Math.min(w-1,Math.ceil(Math.max(x,a)+ox));
      for(let j=Math.max(0,Math.floor(Math.min(x,a)+ox));j<=end;j++){
        const v=x===a?Math.max(b,y):b+(j-ox-a)*(y-b)/(x-a);
        depth[j]=Math.max(depth[j],v);
      }
    }
  }
  return depth;
}
const CHUNK=448;
// Local landmark sprites can span an entire screen. Reveal the sight line
// through them without making the rest of the block disappear at once.
const cutaways=new Set([359567759,359567736,359770248,359770208,1389330264]);
const opening=64,feather=88;
export function cityRenderer(canvas,map){
  const c=canvas.getContext('2d',{alpha:false});
  const grid=indexWorld(map),ground=cache(6500000),sprites=cache(16000000);
  const panel=panelSheet(c,point);
  const region=district(map);
  const geometry=new WeakMap();
  const overpass=surface(1,1),cutaway=surface(1,1);
  let ox,oy,w,h,fx,fy,rows=[],atlas;
  function tile(i,j){
    return ground(i+':'+j,()=>{
      const u=i*CHUNK,v=j*CHUNK,view={...box(u,v,CHUNK,CHUNK,28),overview:true};
      const {roads,areas,buildings}=nearby(grid,view);
      const img=surface(CHUNK,CHUNK);
      const g=img.getContext('2d'),local=(x,y,z)=>iso(x,y,z,-u,-v);
      if(roads.some(r=>r.kind==='rail'))img.deck=surface(CHUNK,CHUNK);
      drawGround(g,view,local,roads,areas,0,img.deck?.getContext('2d'),buildings);
      hillGround(g,local,view,roads,areas);
      forecourtGround(g,local,view,map.roads);
      return img;
    });
  }
  function dimensions(b){
    if(geometry.has(b))return geometry.get(b);
    const poly=b.poly.map(([x,y])=>iso(x,y));
    const {left,top,right,bottom}=bounds(poly);
    const height=facadeHeight(b);
    const d={poly,left,right,height,top:Math.floor(top-height-34),bottom:Math.ceil(bottom+8),y:(top+bottom)*.5};
    geometry.set(b,d);return d;
  }
  function structure(b,d,n,s,focus){
    const left=Math.floor(d.left-28),top=d.top;
    const image=sprites(b.id+':'+n,()=>{
      const im=surface(d.right+28-left,d.bottom-top),g=im.getContext('2d');
      g.imageSmoothingEnabled=false;
      drawBuilding(g,b,(x,y,z)=>iso(x,y,z,-left,-top),n);
      return im;
    });
    animateBuilding(image,s);
    if(!focus){c.drawImage(image,left+ox,top+oy);return;}
    // One scratch surface, reused even when two neighbouring facades
    // overlap. The cached wall and its animated panes remain intact.
    if(cutaway.width<image.width)cutaway.width=image.width;
    if(cutaway.height<image.height)cutaway.height=image.height;
    const g=cutaway.getContext('2d'),x=focus[0]-left,y=focus[1]-top;
    g.clearRect(0,0,image.width,image.height);g.drawImage(image,0,0);
    g.globalCompositeOperation='destination-out';
    const mask=g.createRadialGradient(x,y,opening,x,y,opening+feather);
    mask.addColorStop(0,'#000000ef');mask.addColorStop(1,'#00000000');
    g.fillStyle=mask;g.fillRect(0,0,image.width,image.height);
    g.globalCompositeOperation='source-over';
    c.drawImage(cutaway,0,0,image.width,image.height,left+ox,top+oy,image.width,image.height);
  }
  function point(x,y,z){return iso(x,y,z,ox,oy);}
  function visible(x,y,r){
    const [u,v]=point(x,y);
    return u>=-r&&v>=-r&&u<w+r&&v<h+r;
  }
  function screen(x,y){return unproject(x*w-ox,y*h-oy);}
  function draw(s,dt){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const unit=Math.min(width/(width<600?348:702),height/330)*s.zoom;
    // Reserve overscan once. Zoom changes the visible area in map pixels,
    // avoiding a canvas allocation on every tick of acceleration.
    const rig=s.overview&&!s.lens&&s.drive&&s.rig;
    const extra=rig&&!s.reduced?.18:0;
    const zoomScale=1+extra*(rig?.speed||0);
    const nw=Math.round(width/unit*zoomScale),nh=Math.round(height/unit*zoomScale);
    const outW=Math.round(width/unit*(1+extra)),outH=Math.round(height/unit*(1+extra));
    if(canvas.width!==outW||canvas.height!==outH){
      canvas.width=outW;canvas.height=outH;c.imageSmoothingEnabled=false;
    }
    if(nw!==w||nh!==h){w=nw;h=nh;atlas=null;}
    c.setTransform(outW/w,0,0,outH/h,0,0);
    const p=s.player,rise=bypassHeight(s),[pu,pv]=iso(p.x,p.y,rise),follow=s.reduced?1:1-Math.exp(-dt*12);
    const playerPoint=rise?(x,y,z=0)=>point(x,y,z+rise):point;
    if(fx==null||Math.abs(fx-pu)+Math.abs(fy-pv)>420){fx=pu;fy=pv;}
    fx+=(pu-fx)*follow;fy+=(pv-fy)*follow;
    const arrival=rig?0:Math.max(0,1-Math.hypot(p.x-1,p.y-27)/65);
    const ahead=rig?.lookahead||0;
    const [ax,ay]=iso(p.fx*ahead,p.fy*ahead);
    const focus=s.lens&&iso(s.lens.x,s.lens.y,0);
    const nextX=Math.round(w*.50-(focus?focus[0]:fx+ax+arrival*(width<600?49:42)));
    const nextY=Math.round(focus?h*.5-focus[1]:h*(rig?.53:.61)-fy-ay+arrival*15);
    if(!atlas||ox!==nextX||oy!==nextY){
      ox=nextX;oy=nextY;
      atlas=nearby(grid,box(-ox,-oy,w,h+550,20));
    }
    s.screen=[pu+ox,pv+oy];
    const friends=(s.peers||[]).filter(q=>!q.room&&!q.passenger&&!q.offline&&!q.transit&&visible(q.x,q.y,40));
    s.playerScreens=[s.screen,...friends.map(q=>point(q.x,q.y))];
    if(ahead)s.playerScreens.push(point(p.x+p.fx*ahead,p.y+p.fy*ahead,rise));
    const layers=[],decks=[];
    function add(x,y,draw,world,fade=1,order){
      const [u,v]=iso(x,y);layers.push({y:order?iso(...order)[1]:v,left:u,right:u,fade,draw});
    }
    add.panel=(x,y,style,paint)=>add(x,y,()=>panel(x,y,style,paint),true);
    add.sign=sign=>rows.push({sign});
    for(let i=Math.floor(-ox/CHUNK);i*CHUNK+ox<w;i++){
      for(let j=Math.floor(-oy/CHUNK);j*CHUNK+oy<h;j++){
        const img=tile(i,j),x=ox+i*CHUNK,y=oy+j*CHUNK;
        c.drawImage(img,x,y);
        if(img.deck)decks.push([img.deck,x,y]);
      }
    }
    const n=s.night>.73?1:s.night>.27?.5:0;
    // Reserve the same sight line for the display bays as for the player.
    const show=s.showcase&&Math.hypot(p.x-carMeet.pos[0],p.y-carMeet.pos[1])<36;
    const bays=show&&Array.from({length:6},(_,i)=>iso(...meetBay(i)));
    // Follow both ends of the vehicle past building corners. Testing the
    // centre column alone left the bonnet hidden at narrow entrances.
    const reach=s.bus?.coach?5.4:s.mode==='car'||s.taxi?2.25:s.drive?1.1:0;
    const sight=[[pu,pv],...friends.map(q=>iso(q.x,q.y))];
    if(ahead)sight.push(iso(p.x+p.fx*ahead,p.y+p.fy*ahead,rise));
    if(reach){
      for(const d of [-reach,reach])sight.push(iso(p.x+p.fx*d,p.y+p.fy*d,rise));
    }
    c.save();c.translate(ox,oy);
    for(const b of atlas.buildings){
      const d=dimensions(b);
      if(d.right+ox< -138||d.left+ox>w+138||d.top+oy>h+70||d.bottom+oy< -48)continue;
      if(b.kind!=='train_station')shadow(c,d,b.height,s.time,s.night,s.rain);
      if(d.right+ox< -35||d.left+ox>w+35)continue;
      const display=show&&bays.some(bay=>occludes(d,bay));
      const blocked=!display&&sight.find(pt=>occludes(d,pt));
      const behind=display||!!blocked;
      const focus=blocked&&cutaways.has(b.id)?[blocked[0],blocked[1]-9]:null;
      const opacity=display?.08:(behind&&!focus)?.16:1;
      layers.push({...d,b,opacity,focus,draw:()=>{
        c.globalAlpha=opacity;structure(b,d,n,s,focus);
        if(!n||behind||b.kind==='train_station')return;
        c.globalCompositeOperation='screen';c.globalAlpha=s.night;
        for(let i=0;i<d.poly.length;i++){
          const [u,v]=d.poly[i],[a,f]=d.poly[(i+1)%d.poly.length],x=(u+a)*.5,y=(v+f)*.5;
          if(Math.abs(u-a)<28||span(d.poly,x)[1]-y>1)continue;
          c.save();c.translate(x+ox,y+oy-3);c.transform(1,(v-f)/(u-a),0,.43,0,0);
          glow(c,0,0,Math.min(48,Math.abs(u-a)*.43),'#ffb25480');
          c.restore();
        }
      }});
    }
    c.restore();
    if(s.night){c.fillStyle='rgba(13,27,58,'+s.night*.64+')';c.fillRect(0,0,w,h);}
    if(!region.contains(p.x,p.y,-250)){
      const edge=region.outline.map(([x,y])=>point(x,y));
      c.setLineDash([9,6]);line(c,edge,'#f7ce77',3,true);c.setLineDash([]);
    }
    if(s.route.length&&!s.photo){
      const pts=[s.screen,...s.route.map(([x,y,z])=>point(x,y,z||0))];
      line(c,pts,'#302034c9',5);line(c,pts,'#ffcd6a',2.5);
      const [x,y]=pts.at(-1);
      c.strokeStyle='#ffe7a3';c.lineWidth=2;c.beginPath();c.ellipse(x,y,10,5,0,0,7);c.stroke();
    }
    const ride=taxiFrame(s);
    flyover(c,point,s,add,null,rise);
    paintAtmosphere(c,point,s,atlas,add,visible,ride);
    driveMarkers(c,point,s,add,visible);
    if(s.bus?.coach)wetMotion(c,point,s,p.x,p.y,p.fx,p.fy,'bus',-82,s.bus.coach,rise);
    s.neighborhood?.paint(c,point,s,add,visible);
    streets(c,atlas.roads,point,s,s.night,add,glow,visible,ride);
    gardens(c,point,s,add,visible,atlas.buildings);
    hillWalk(c,point,s,add,visible,grid,map.terrain);
    busStops(c,point,s,add,visible);
    paintParked(c,point,s,add);
    if(ride&&visible(ride.x,ride.y,52)){
      const project=(x,y,z)=>[...playerPoint(x,y,z*1.7),100+ride.x+ride.y-x-y];
      add(ride.x,ride.y,()=>paintCab(c,project,s,ride,false),true,1,rise?[ride.x+6,ride.y+6]:undefined);
    }
    if(!ride?.near&&!ride?.occupied&&!s.selfie){
      add(p.x,p.y,()=>{
        if(s.bus?.coach)paintBus(c,playerPoint,s,false);
        else if(!ride&&isRide(s.mode))paintDrive(c,playerPoint,s,false);
        else playerSprite(c,playerPoint,s);
      },true,1,rise?[p.x+6,p.y+6]:undefined);
    }
    rows=[];
    function paint(layer){
      c.save();
      if(layer.fade<1)c.globalAlpha*=layer.fade;
      layer.draw();c.restore();
      if(layer.b)rows.push(layer);
    }
    const sorted=depthOrder(layers);
    if(decks.length){
      const depth=atlas.depth??=railDepth(atlas.roads,ox,w),foreground=[];
      for(const layer of sorted){
        const u=Math.max(0,Math.min(w-1,Math.round(ox+(layer.left+layer.right)/2)));
        if(layer.b?.kind==='train_station'||layer.y>depth[u]-25)foreground.push(layer);
        else paint(layer);
      }
      if(overpass.width!==w||overpass.height!==h){overpass.width=w;overpass.height=h;}
      const rail=overpass.getContext('2d');
      rail.clearRect(0,0,w,h);
      for(const [img,x,y] of decks)rail.drawImage(img,x,y);
      rail.save();
      if(s.night){
        rail.globalCompositeOperation='source-atop';
        rail.fillStyle='rgba(13,27,58,'+s.night*.64+')';rail.fillRect(0,0,w,h);
      }
      rail.globalCompositeOperation='source-over';
      paintRailLights(rail,point,s,map);
      rail.globalCompositeOperation='destination-out';
      // A full-width gap around a crossing reveals the road below, so a
      // waiting rider and the adjacent traffic don't appear to use the tracks.
      for(const [x,y] of s.playerScreens){
        const radius=s.bus?.coach?121:s.drive?105:93;
        const fade=rail.createRadialGradient(x,y-10,0,x,y-10,radius);
        fade.addColorStop(0,'#000');fade.addColorStop(.39,'#000');
        fade.addColorStop(.69,'#0009');fade.addColorStop(1,'#0000');
        rail.fillStyle=fade;rail.fillRect(x-radius,y-10-radius,radius*2,radius*2);
      }
      rail.restore();
      c.drawImage(overpass,0,0);
      foreground.forEach(paint);
    }else sorted.forEach(paint);
    lightPass(c,w,h,s);
    if(!s.photo){
      const focus=ride?.near?ride.person||ride:ride?.occupied?ride:p;
      const [x,y]=playerPoint(focus.x,focus.y);
      const v=y-(s.mode==='walk'?38:43)+(s.reduced?0:Math.round(Math.sin(s.t*3)*1.5));
      c.fillStyle='#2c2035';c.beginPath();c.moveTo(x-7,v);c.lineTo(x+7,v);c.lineTo(x,v+8);c.fill();
      c.fillStyle='#ffd169';c.beginPath();c.moveTo(x-5,v+1);c.lineTo(x+5,v+1);c.lineTo(x,v+6);c.fill();
      for(const stop of s.stops){
        const [u,v]=point(...stop.approach);
        if(Math.hypot(u-x,v-y)<36||u<0||u>w||v<0||v>h)continue;
        c.fillStyle='#2c2035';c.beginPath();c.ellipse(u,v,8,4,0,0,7);c.fill();
        c.fillStyle=s.visits.includes(stop.id)?'#e57b63':'#ffcd6a';
        c.beginPath();c.ellipse(u,v,6,3,0,0,7);c.fill();
      }
    }
    markGates(c,point,s);
    if(!s.photo&&s.network?.labels?.length)drawNames(c,s.network.labels,s.screen,w,h);
    c.setTransform(1,0,0,1,0,0);
  }
  function hit(x,y){
    const u=x*w-ox,v=y*h-oy;
    for(let i=rows.length-1;i>=0;i--){
      const d=rows[i];
      if(d.sign){
        if(onBoard(d.sign,x*w,y*h))return d;
        continue;
      }
      if(d.opacity<.5||u<d.left||u>d.right)continue;
      if(d.focus&&Math.hypot(u-d.focus[0],v-d.focus[1])<opening+feather*.46)continue;
      const [lo,hi]=span(d.poly,u);
      if(v>=lo-d.height&&v<=hi)return d;
    }
  }
  return {
    draw,grid,screen,
    signAt:(x,y)=>hit(x,y)?.sign?.id,
    buildingAt:(x,y)=>hit(x,y)?.b,
    storefront(x,y){
      const row=hit(x,y);
      if(row?.b)return overviewStorefront(row,x*w-ox,y*h-oy);
    },
    snap(){fx=null;}
  };
}
