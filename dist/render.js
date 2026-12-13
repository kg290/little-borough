import {project,playPitch} from './world.js';
import {drawPerson} from './actors.js';
import {street,drawStreetGround,streetLayers} from './street-art.js';
import {drawDistrictGround,districtLayers} from './districts.js';
import {drawRoomGround,roomLayers} from './rooms.js';
import {drawRoomSurroundings} from './room-surroundings.js';
import {paintedAt} from './occlusion.js';
import {weatherWetness,drawWetGround,drawRain} from './weather.js';
import {paintSeason} from './seasons.js';
import {paintShaft} from './cutaway.js';
import {drawShadows,drawLight} from './daylight.js';
import {coastStreetLayers} from './coast.js';
import {metroStreetLayers} from './metro.js';
import {nightlifeLayers,paintNightlife} from './nightlife.js';
import {drawPickups} from './play-art.js';
import {ghostAt} from './play.js';

const levels=[.77,1,1.28,1.6];
const clamp=(v,min,max)=>Math.min(Math.max(v,min),max);

export function cameraSize(scene,width,height,zoom){
  const [x0,y0,x1,y1]=scene.bounds,span=x1-x0+y1-y0;
  let scale;
  if(scene.id==='court'||scene.id==='coast'){
    scale=Math.min(width/(width<650?246:492),height/188);
  }else{
    // Frame a playable stretch of floor. The overview remains one zoom step away.
    const portrait=height>width*1.15;
    const viewWidth=portrait?clamp(span*7.2,153,179):clamp(span*14.6,306,357);
    const viewHeight=portrait?145:clamp(span*7.7,164,191);
    scale=Math.min(width/viewWidth,height/viewHeight);
    if(portrait)scale=Math.max(scale,height/352);
  }
  scale=Math.max(.8,scale)*levels[zoom];
  return [Math.max(1,Math.round(width/scale)),Math.max(1,Math.round(height/(scale*playPitch)))];
}

export function createRenderer(canvas) {
  const ctx=canvas.getContext('2d',{alpha:false});
  let ride;
  function drawRide({height,count,openness},opacity,state){
    // Render the same car as the building overview, at native resolution.
    if(!ride)ride=document.createElement('canvas');
    const rise=88,total=rise*(count-1)+146;
    if(ride.height!==total){ride.width=158;ride.height=total;}
    const g=ride.getContext('2d');g.clearRect(0,0,ride.width,total);
    const stops=Array.from({length:count},(_,i)=>({landing:total-39-i*rise,side:i%2?1:-1}));
    const rider={draw(g,point){drawPerson(g,point(),{fx:0,fy:1,outfit:state.outfit,t:state.t,reduced:state.reduced});}};
    paintShaft(g,stops,79,{floor:height,openness,rider});
    const scale=Math.min(canvas.height/total,canvas.width/ride.width);
    ctx.save();ctx.globalAlpha=opacity;
    ctx.drawImage(ride,Math.round((canvas.width-ride.width*scale)*.5),Math.round((canvas.height-total*scale)*.5),ride.width*scale,total*scale);
    ctx.restore();
  }
  const hitSprites=[];
  let center=null, snapNext=true, viewport=null;
  function resize(scene,zoom,camera) {
    const rect=camera||canvas.getBoundingClientRect();
    const [w,h]=camera?[camera.width,camera.height]:cameraSize(scene,rect.width,rect.height,zoom);
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;ctx.imageSmoothingEnabled=false;snapNext=true;}
    return [w,h];
  }
  function exteriorGround(g,point,state){
    drawDistrictGround(g,point,state);drawStreetGround(g,point,state);
  }
  function exteriorLayers(point,state){
    return streetLayers(point,state).concat(districtLayers(point,state),metroStreetLayers(point,state),
      coastStreetLayers(point,state),nightlifeLayers(point,state,street));
  }
  function render(state,scene,dt,extraLayers=[]) {
    const outdoor=scene.id==='court', [w,h]=resize(scene,state.zoom,state.camera);
    const [px,py]=project(state.player.x,state.player.y);
    const [x0,y0,x1,y1]=scene.bounds;
    const left=(x0-y1)*16,right=(x1-y0)*16,top=(x0+y0)*8-(outdoor?68:52),bottom=(x1+y1)*8+8;
    function frame(value,min,max,size) {
      if(size>=max-min+24) return (min+max)/2;
      return clamp(value,min+size/2-15,max-size/2+15);
    }
    const follow=w<230?.84:.54;
    const roam=outdoor||scene.id==='coast';
    let tx=frame(roam?px:px*follow+(left+right)*.5*(1-follow),left,right,w);
    let ty=frame(roam?py-Math.min(29,h*.21):(py-32)*follow+(top+bottom)*.5*(1-follow)-6,top,bottom,h);
    // Keep the next gate within tapping distance on a narrow screen.
    if(state.run&&!state.run.done){
      const [gx,gy]=project(...state.run.course.points[state.run.next]);
      tx+=clamp(gx-tx,-w*.57,w*.57)*.42;
      ty+=clamp(gy-ty,-h*.55,h*.55)*.42;
    }
    if(state.camera)center=[state.camera.x,state.camera.y];
    else if(!center||snapNext){center=[tx,ty];snapNext=false;}
    else {const a=1-Math.exp(-dt*6);center[0]+=(tx-center[0])*a;center[1]+=(ty-center[1])*a;}
    const ox=Math.round(w/2-center[0]),oy=Math.round(h/2-center[1]);
    viewport={ox,oy,w,h};
    state.view={left:-ox,top:-oy,right:w-ox,bottom:h-oy};
    const point=(x,y,z=0)=>[ox+(x-y)*16,oy+(x+y)*8-z];
    if(outdoor){ctx.fillStyle='#8a9b75';ctx.fillRect(0,0,w,h);exteriorGround(ctx,point,state);}
    else if(scene.drawGround)scene.drawGround(ctx,point,state);
    else {drawRoomSurroundings(ctx,point,state,scene);drawRoomGround(ctx,point,state);}
    const wet=outdoor||scene.openAir?weatherWetness(state.clockTime??state.time,state.weather):0;
    const water=Math.max(wet,state.runoff||0);
    if(outdoor&&water>.01)drawWetGround(ctx,point,scene,state,water);
    const darkness=clamp(state.time<12?(7-state.time)/2:(state.time-17.25)/3,0,1);
    if(outdoor)drawShadows(ctx,point,state,street);
    hitSprites.length=0;
    const layers=outdoor?exteriorLayers(point,state):scene.layers?scene.layers(point,state):roomLayers(point,state,hitSprites);
    for (const item of extraLayers) layers.push({depth:item.depth,draw:g=>item.draw(g,point)});
    const a=state.player;
    if(state.run&&!state.camera){
      const ghost=ghostAt(state.play.traces[state.run.course.id],state.run.time);
      if(ghost&&Math.hypot(ghost.x-a.x,ghost.y-a.y)>.5){
        layers.push({depth:ghost.x+ghost.y+.02,draw(g){
          g.globalAlpha=.47;
          drawPerson(g,point(ghost.x,ghost.y),{...ghost,step:state.run.time*19,sprinting:true,outfit:'teal',reduced:state.reduced});
        }});
      }
    }
    if(!state.camera&&!state.reduced&&state.moving&&!state.riding&&state.t<state.dashUntil){
      const tint={red:'#bf956e',teal:'#8ba99b',gold:'#dbb676',violet:'#b7a9b2'}[state.outfit];
      for(let i=1;i<6;i++){
        const x=a.x-i*.19*a.fx,y=a.y-i*.19*a.fy;
        layers.push({depth:a.x+a.y-.01,draw(g){
          const [u,v]=point(x,y,4+(i*7)%18).map(Math.round);
          g.globalAlpha=.72-i*.11;g.fillStyle=i%3?tint:'#e2d8bd';g.fillRect(u-1,v,3,1);
        }});
      }
    }
    const seat=state.seat?scene.features.find(f=>f.id===state.seat):null;
    const pos=seat?.seat??[a.x,a.y,state.riding?6:0];
    if(!state.camera&&!state.metro?.riding)layers.push({depth:seat?.seatDepth??a.x+a.y+.03,draw:g=>scene.drawPlayer?scene.drawPlayer(g,point,state):drawPerson(g,point(...pos),{
      outfit:state.outfit,t:state.t,reduced:state.reduced,sprinting:state.sprinting&&!state.riding,
      fx:seat?.seatFacing?.[0]??a.fx,fy:seat?.seatFacing?.[1]??a.fy,step:state.step,moving:state.moving,seated:!!state.seat,riding:!!state.riding})});
    layers.sort((a,b)=>a.depth-b.depth);
    for(const layer of layers) { ctx.save();layer.draw(ctx);ctx.restore(); }
    if(outdoor){drawLight(ctx,point,state,street);paintNightlife(ctx,point,state);}
    else if(scene.openAir&&!state.powerCut)drawLight(ctx,point,state,scene);
    else if(!scene.underground&&(darkness>.01||state.powerCut)){
      ctx.save();ctx.globalCompositeOperation='multiply';ctx.globalAlpha=state.powerCut?.78:darkness*(scene.openAir?.58:.30);
      ctx.fillStyle=state.powerCut?'#465274':scene.openAir?'#6a6997':'#ccc0a8';ctx.fillRect(0,0,w,h);ctx.restore();
    }
    if(wet>0)drawRain(ctx,state,wet);
    if((outdoor||scene.openAir)&&!state.camera)paintSeason(ctx,point,state);
    if(scene.openAir&&scene.address)paintNightlife(ctx,point,state);
    if(outdoor&&wet<.05&&!state.reduced){
      for(let n=0;n<5;n++){
        const f=(state.t*.031+n*.219)%1, x=((n*137+f*88+ox*.13)%w+w)%w, y=((n*79+Math.sin(f*8)*8+f*26+oy*.13)%h+h)%h;
        ctx.fillStyle=darkness>.75?'#e5d582':'#f1e5b870';ctx.fillRect(Math.round(x),Math.round(y),2,1);
      }
    }
    if(state.pickups&&!state.camera&&!state.metro?.riding)drawPickups(ctx,point,state,state.pickups,state.burst,state.run);
    if(state.fade>0){ctx.fillStyle='rgba(36,47,40,'+state.fade+')';ctx.fillRect(0,0,w,h);}
    if(state.fade>0&&state.lift?.direction&&!state.reduced)drawRide(state.lift,Math.min(1,state.fade/.72),state);
  }
  return {
    render,snap:()=>{snapNext=true;},
    fixtureAt(clientX,clientY){
      if(!hitSprites.length||!viewport)return null;
      const r=canvas.getBoundingClientRect(),x=(clientX-r.left)*viewport.w/r.width,y=(clientY-r.top)*viewport.h/r.height;
      for(let i=hitSprites.length-1;i>=0;i--){
        const s=hitSprites[i];if(paintedAt(s.image,x-s.left,y-s.top))return s.id||null;
      }
      return null;
    },
    screenPosition(x,y){
      if(!viewport)return null;
      const [u,v]=project(x,y);
      return [(u+viewport.ox)/viewport.w,(v+viewport.oy)/viewport.h];
    },
    screenToWorld(clientX,clientY){
      if(!viewport)return null;
      const r=canvas.getBoundingClientRect();
      const x=(clientX-r.left)*viewport.w/r.width-viewport.ox, y=(clientY-r.top)*viewport.h/r.height-viewport.oy;
      return [x/32+y/16,y/16-x/32];
    }
  };
}
