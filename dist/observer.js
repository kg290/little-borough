import {project} from './world.js';
import {street} from './street-art.js';
import {allRooms as rooms} from './rooms.js';
import {privateBuildings} from './apartments.js';
import {floorsFor} from './elevators.js';
import {drawPerson} from './actors.js';
import {drawBicycle} from './bicycle.js';
import {buildingAt} from './frontages.js';
import {populationAt,localPeople} from './residents.js';
import {drawPanorama} from './city-panorama.js';
import {drawOpenRoom,drawCutaway} from './open-room.js';
import {drawUnderground} from './under-city.js';
import {cityCamera,fitCity} from './city-camera.js';
import {installGestures} from './city-gestures.js';
import {cityControls} from './city-controls.js';
import {createRenderer} from './render.js';
import {paintSeason} from './seasons.js';
import {drawLight} from './daylight.js';
import {paintNightlife} from './nightlife.js';
import {createListening} from './listening.js';

const el=id=>document.getElementById(id);
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const buildings=street.buildings.concat(privateBuildings).sort((a,b)=>(b.x+b.y+b.d)-(a.x+a.y+a.d));

export function createObserver(state,traffic,actions){
  const dialog=el('observer'),canvas=el('city'),hoverLabel=el('city-hover');
  const ctx=canvas.getContext('2d',{alpha:false});
  const streetBuffer=document.createElement('canvas');
  const streets=createRenderer(streetBuffer);
  const view=cityCamera(innerWidth,innerHeight,street.bounds);
  let room=null,followId=null,progress=0,roomPoint=null,people=[],streetPeople=[];
  let mode='floor',floors=[];
  let roomZoom=1,offsetX=0,offsetY=0,lastUi=-1;
  const controls=cityControls(state,{
    ...actions,reveal,close,follow,reset,zoom,population:()=>populationAt(state)
  });
  const clearPointers=installGestures(canvas,{zoom,pan,select,hover});
  const radio=createListening(state,{
    save:actions.save,close,
    begin(){controls.show(null);reset();},
    end(){reset();view.step(0,true);canvas.focus({preventScroll:true});}
  });
  function listen(){
    if(!dialog.open)show();
    if(!dialog.open)return;
    const address=room?.buildingId||rooms[state.scene]?.buildingId;
    const scene={cafe:'cafe',station:'train',home:'apartment'}[address];
    radio.start(scene||'apartment');
  }
  el('listen').onclick=listen;
  el('city-listen').onclick=listen;

  function show(){
    if(dialog.open||!actions.canOpen())return;
    actions.stop();
    dialog.showModal();canvas.focus({preventScroll:true});resize();
    reset();view.step(0,true);
    controls.update('Little Borough','Choose a place or a resident',null,false);
  }
  function close(){
    if(radio.active)radio.stop();
    controls.show(null);clearPointers();dialog.close();actions.resume();
  }
  function reset(){
    followId=null;open(null);view.reset();hover(null);lastUi=-1;
  }
  function reveal(next,layer){
    open(next,false,layer);
  }
  function open(next,tracking=false,layer='floor'){
    if(!tracking)followId=null;
    if(next?.buildingId!==room?.buildingId){
      progress=0;floors=floorsFor(rooms,next);
    }
    if(room!==next||mode!==layer){
      mode=layer;
      room=next;roomZoom=1;offsetX=0;offsetY=0;roomPoint=null;
    }
    lastUi=-1;hover(null);
  }
  function follow(id){
    followId=id;
    const p=populationAt(state).find(person=>person.id===id);
    if(!p){reset();return;}
    open(rooms[p.scene]||null,true,p.lift?'all':'floor');
    if(!room)view.focus(...project(p.x,p.y,32),clamp(canvas.width/490,1.55,3.25));
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(canvas.width===w&&canvas.height===h)return;
    canvas.width=w;canvas.height=h;ctx.imageSmoothingEnabled=false;
    view.resize(w,h);lastUi=-1;
  }
  function pan(dx,dy){
    if(room){
      const maxX=(roomZoom-1)*canvas.width*.5,maxY=(roomZoom-1)*canvas.height*.5;
      offsetX=clamp(offsetX+dx,-maxX,maxX);offsetY=clamp(offsetY+dy,-maxY,maxY);
    }else{
      followId=null;view.pan(dx,dy);
    }
    lastUi=-1;hover(null);
  }
  function zoom(ratio,x,y){
    if(room){
      roomZoom=clamp(roomZoom*ratio,1,3);
      pan(0,0);
    }else view.zoom(ratio,x,y);
    lastUi=-1;hover(null);
  }
  function pick(x,y){
    const point=room?roomPoint:view.point;
    if(!point)return null;
    if(room&&mode==='all'){
      const floor=point(x,y);
      return floor?{name:floor.floorName,choose:()=>open(floor)}:null;
    }
    const scale=(point(1,0)[0]-point(0,0)[0])/16;
    let hit=null,best=Math.max(7,scale*12);
    for(const p of people){
      const [u,v]=point(p.x,p.y,21);
      const d=Math.hypot(x-u,(y-v)*.58);
      if(d<best){hit=p;best=d;}
    }
    if(hit)return {name:hit.name,choose:()=>follow(hit.id)};
    if(room)return null;
    const b=buildingAt(buildings,...view.at(x,y));
    if(b)return {name:rooms[b.id].name,choose:()=>reveal(rooms[b.id],'all')};
    return null;
  }
  function hover(x,y){
    const hit=x===null?null:pick(x,y);
    canvas.style.cursor=hit?'pointer':'';
    hoverLabel.hidden=!hit;
    if(hit){
      hoverLabel.textContent=hit.name;
      const margin=hoverLabel.offsetWidth*.5+5;
      hoverLabel.style.left=clamp(x,margin,canvas.width-margin)+'px';
      hoverLabel.style.top=Math.max(36,y-16)+'px';
    }
  }
  function select(x,y){
    if(controls.current){controls.show(null);return;}
    const hit=pick(x,y);
    if(hit){hit.choose();return;}
    if(room)return;
    followId=null;
    const [u,v]=view.at(x,y);
    view.focus(u,v,Math.max(view.goal.scale,Math.min(1.6,view.goal.scale*2.25)));
  }
  function cancel(){
    if(radio.active)radio.stop();
    else if(controls.current)controls.show(null);
    else if(room&&!followId&&mode!=='all')reveal(room,'all');
    else if(room||followId)reset();
    else close();
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();cancel();});
  el('watch').onclick=show;
  document.addEventListener('keydown',e=>{
    if(e.code==='KeyT'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!radio.active&&!e.target.matches('input[type=search],select,textarea')){
      e.preventDefault();
      if(dialog.open)controls.show(controls.current==='sky'?null:'sky');
      else controls.toggleClock();
      return;
    }
    if(e.code==='KeyL'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.target.matches('input,select,textarea')){
      e.preventDefault();
      if(radio.active)close();else listen();
      return;
    }
    if(radio.active){radio.key(e);return;}
    if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,select,textarea'))return;
    if(e.code==='KeyV'&&!e.repeat){e.preventDefault();if(dialog.open)close();else show();return;}
    if(!dialog.open||controls.current)return;
    const dirs={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]};
    if(dirs[e.code]){e.preventDefault();pan(...dirs[e.code]);}
    if(e.key==='+'||e.key==='='||e.key==='-')zoom(e.key==='-'?1/1.3:1.3);
    if(e.key==='Home')reset();
  });

  function drawStreet(visual,focus,dt){
    const {width,height}=canvas,{x,y,scale}=view.camera;
    const [left,top]=view.at(0,0),[right,bottom]=view.at(width,height);
    const out={...visual,scene:'court',view:{left,top,right,bottom},seat:null,followId,
      player:focus||state.player,riding:!focus&&state.riding};
    streetPeople=localPeople(street,state);
    const layers=streetPeople.filter(p=>{
      const [u,v]=project(p.x,p.y);
      return u>left-28&&u<right+28&&v>top-12&&v<bottom+60;
    });
    layers.push(...traffic.layers(out),...actions.streetLife(out));
    const bike=state.bike;
    layers.push({depth:bike.x+bike.y,draw:(g,p)=>drawBicycle(g,p,bike,state.riding,state.step)});
    if(state.scene==='court'){
      const a=state.player,seat=state.seat&&street.features.find(f=>f.id===state.seat);
      layers.push({depth:seat?.seatDepth??a.x+a.y+.03,draw:(g,p)=>drawPerson(g,
        p(...(seat?.seat||[a.x,a.y,state.riding?6:0])),{fx:a.fx,fy:a.fy,seated:!!seat,riding:state.riding,outfit:state.outfit,t:state.t,reduced:state.reduced})});
    }
    if(width/scale>1110||height/scale>865){
      drawPanorama(ctx,view.point,out,layers);
      drawLight(ctx,view.point,out,street);
      paintNightlife(ctx,view.point,out);
    }else{
      out.camera={width:Math.ceil(width/scale)+2,height:Math.ceil(height/scale)+2,x,y};
      streets.render(out,street,dt,layers);
      ctx.drawImage(streetBuffer,(out.view.left-left)*scale,(out.view.top-top)*scale,streetBuffer.width*scale,streetBuffer.height*scale);
    }
    paintSeason(ctx,view.point,out);
    if(focus){
      const [u,v]=view.point(focus.x,focus.y,focus.atHome?23:48);
      ctx.save();ctx.translate(Math.round(u),Math.round(v));ctx.fillStyle='#ffdf87';
      ctx.strokeStyle='#553e2c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,-9);ctx.lineTo(7,-9);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
    }
  }

  function draw(visual,dt){
    resize();
    if(radio.active){
      radio.draw(ctx,dt,(x,y,scale)=>{
        view.focus(x,y,scale);view.step(dt,true);
        drawStreet(visual,null,dt);
      });
      return;
    }
    const {width,height}=canvas;
    const subject=followId&&populationAt(state).find(p=>p.id===followId);
    if(subject){
      const layer=subject.lift?'all':'floor';
      if(subject.scene!==(room?.id||'court')||mode!==layer)open(rooms[subject.scene]||null,true,layer);
      if(!room)view.focus(...project(subject.x,subject.y,32),view.goal.scale);
    }
    view.step(dt,state.reduced);
    drawStreet(visual,room?null:subject,dt);
    people=streetPeople;
    if(room){
      progress=state.reduced?1:Math.min(1,progress+dt/.70);
      ctx.fillStyle='rgba(15,31,28,'+(.72*progress)+')';ctx.fillRect(0,0,width,height);
      const b=buildings.find(b=>b.id===room.buildingId);
      const w=(width-(width<580?52:84))*roomZoom,h=(height-(height<480?94:125))*roomZoom;
      const bounds={width:w,height:h,x:(width-w)/2+offsetX-(width<580?19:0),y:(height-h)/2+offsetY,
        origin:view.point(b.x+b.w,b.y+b.d),originScale:view.camera.scale};
      const indoors={...visual,followId};
      if(mode==='all'){
        const occupants=floors.map(f=>localPeople(f,indoors));
        roomPoint=drawCutaway(ctx,floors,indoors,bounds,progress,occupants,b);
      }else if(mode==='below'){
        roomPoint=null;
        drawUnderground(ctx,{...b,name:rooms[b.id].name},indoors,bounds);
      }else{
        people=localPeople(room,indoors);
        roomPoint=drawOpenRoom(ctx,room,indoors,bounds,progress,people);
      }
    }
    if(lastUi<0||state.t-lastUi>.15){
      lastUi=state.t;
      const here=view.camera;
      const near=here.scale>fitCity(width,height)*1.5;
      const district=actions.district(here.x/32+here.y/16,here.y/16-here.x/32);
      const name=subject?.name||(room?rooms[room.buildingId].name:near?district:'Little Borough');
      const level=mode==='all'?'All floors · Select a room':mode==='below'?'Underground · Utilities & transit':room?.floorName;
      const detail=subject?subject.role+' · '+subject.activity:room?level:
        near?'Drag to pan · Select a person or building':streetPeople.length+' people outside · '+buildings.length+' places';
      controls.update(name,detail,room,Boolean(subject||room||near),mode);
      dialog.dataset.layer=room?mode:'';
      dialog.dataset.room=room?.id||'';dialog.dataset.follow=followId||'';
      dialog.dataset.scale=here.scale.toFixed(3);
    }
  }
  return {get active(){return dialog.open;},get listening(){return radio.active;},draw,show,listen,updateTime:controls.updateTime};
}
