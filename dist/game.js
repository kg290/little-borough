import {street} from './street-art.js';
import {allRooms as rooms} from './rooms.js';
import {sideDoors} from './apartments.js';
import {canStand, moveActor, screenDirection, validPoint, findFeature, routeTo, loadStore, readSave, writeSave} from './world.js';
import {createRenderer} from './render.js';
import {createObserver} from './observer.js';
import {createArcade} from './arcade.js';
import {restorePlay,stars} from './play.js';
import {seasons} from './seasons.js';
import {localPeople,isResidentId} from './residents.js';
import {createCombat} from './combat.js';
import {combatLayers} from './combat-art.js';
import {createTraffic} from './traffic.js';
import {createFlock,paperLayers} from './street-life.js';
import {updateRain} from './weather.js';
import {deliveryLayers,stockFeatures} from './deliveries.js';
import {growthFeatures,growthLayers} from './growth.js';
import {createSoundscape} from './audio.js';
import {initUI} from './ui.js';
import {stationPoints,advanceWork,workLayers} from './workstations.js';
import {floorsFor,floorNumber,liftRoute} from './elevators.js';
import {newBicycle,restoreBicycle,validSavedBike,nearBicycle,bicycleApproach,canPark,pedal,drawBicycle,planRide,followRideWaypoints} from './bicycle.js';

import {coastScenes,coastEntrances,coastAllowed,coastMode,coastSpeed,coastFeatures,useCoast,restoreBoat} from './coast.js';
import {metroScenes,metroEntrances,metroFeatures,useMetro,stepMetro,restoreMetro} from './metro.js';
import {createCompanions,restorePet,pets} from './companions.js';
import {createScreens,restoreScreens} from './screens.js';
import {terraces,roomExtras,roomExtraLayers,lotDoors} from './terraces.js';
import {newBuildLayers} from './new-builds.js';
import {powerOut,nearestDistrict,shopStatus} from './nightlife.js';

const scenes={court:street,...rooms,...coastScenes,...metroScenes,...terraces};
const connections=[...metroEntrances,...coastEntrances];
const streetFeatures=street.features.concat(sideDoors,connections);
function featuresOf(floor){
  if(floor===street)return streetFeatures.concat(growthFeatures(state),lotDoors(state.day));
  if(floor.underground)return metroFeatures(state);
  if(floor.id==='coast')return coastFeatures(state);
  if(floor.openAir)return floor.features;
  return floor.features.concat(stockFeatures(floor,state),roomExtras[floor.id]||[]);
}
function powerCut(floor){
  if(floor.address)return powerOut(...floor.address,state);
  if(!floor.buildingId)return false;
  const door=streetFeatures.find(f=>f.target===floor.buildingId);
  return !!door&&powerOut(door.x,door.y,state);
}
const traffic=createTraffic(street);
const flock=createFlock(street);
const canvas=document.getElementById('world');
const renderer=createRenderer(canvas), sound=createSoundscape();
const state={
  boat:restoreBoat(),metro:{riding:false},screens:restoreScreens(),pet:null,blackout:'auto',festival:'auto',
  scene:'court',player:{x:street.spawn[0],y:street.spawn[1],fx:0,fy:1},
  lamp:false,switches:{},work:{},lighting:'auto',weather:'auto',time:15.25,t:0,step:0,moving:false,fade:0,
  notes:[],seat:null,zoom:1,sound:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,paused:true,
  play:restorePlay(),outfit:'red',chargeAt:0,dashUntil:0,
  bike:newBicycle(),riding:false,season:'summer',clockRate:1,musicLevel:.62,roomLevel:.72,day:1,runoff:0,blood:true
};
const combat=createCombat(state);
const companions=createCompanions(state);
const held=new Set();let stick=[0,0],running=false,route=[],meetingPet=null,transition=null,origin=null;
let db=null,saveMessage='Saving locally',dirty=false,lastSave=0,ready=false,feedbackAt=0,arrivalAction=null;
let lastStamp=0,lastDraw=0,lastUi=0,braking=false;
const scene=()=>scenes[state.scene];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ctxState=()=>{
  // Runs temporarily borrow the street. Autosaves always keep the free-roam position.
  const {scene,player,riding,zoom,metro}=arcade.returnTo||state;
  return {v:1,scene,player:[player.x,player.y],facing:[player.fx,player.fy],play:state.play,
  combat:combat.snapshot(),blood:state.blood,
  boat:state.boat,metro,pet:state.pet,screens:state.screens,blackout:state.blackout,festival:state.festival,
  day:state.day,runoff:state.runoff,season:state.season,clockRate:state.clockRate,musicLevel:state.musicLevel,roomLevel:state.roomLevel,
  origin,inElevator:!!state.lift,lamp:state.lamp,switches:state.switches,work:state.work,lighting:state.lighting,weather:state.weather,time:state.time,notes:state.notes,zoom,sound:state.sound,reduced:state.reduced,
  bike:{position:[state.bike.x,state.bike.y],angle:state.bike.angle,riding}};
};
function save() {
  if(!ready||document.getElementById('title-screen').open)return;
  dirty=false;lastSave=state.t;
  return writeSave(db,ctxState()).then(ok=>{saveMessage=ok?'Saved on this device':'Session only';});
}
function restore(data) {
  if(!data || data.v!==1)return;
  state.play=restorePlay(data.play);state.outfit=state.play.outfit;
  combat.restore(data.combat,isResidentId);
  state.blood=data.blood!==false;
  state.boat=restoreBoat(data.boat);
  state.screens=restoreScreens(data.screens);
  state.pet=restorePet(data.pet);
  if(['auto','off','Bramble Court',...street.districts.map(d=>d.name)].includes(data.blackout))state.blackout=data.blackout;
  if(['auto','on','off'].includes(data.festival))state.festival=data.festival;
  if(Object.hasOwn(scenes,data.scene)){
    const saved=scenes[data.scene];
    const valid=validPoint(data.player)&&(saved.id==='coast'?coastAllowed(state,...data.player):canStand(saved,...data.player));
    const point=valid?data.player:saved.spawn;
    if(!valid)state.boat.riding=false;
    state.scene=saved.id;[state.player.x,state.player.y]=point;
    if(data.inElevator&&saved.liftLanding)[state.player.x,state.player.y]=saved.liftLanding;
  }
  if(state.scene!=='coast')state.boat.riding=false;
  state.metro=restoreMetro(data.metro,state.scene);
  if(validPoint(data.facing))[state.player.fx,state.player.fy]=data.facing;
  if(data.origin && typeof data.origin.portal==='string' && Object.hasOwn(scenes,data.origin.scene)) origin=data.origin;
  state.lamp=data.lamp===true;
  for(const id of Object.keys(rooms)){
    const n=data.work?.[id];if(Number.isInteger(n)&&n>=1&&n<=3)state.work[id]=n;
  }
  if(['day','night'].includes(data.lighting))state.lighting=data.lighting;
  if(['clear','rain'].includes(data.weather))state.weather=data.weather;
  if(seasons.includes(data.season))state.season=data.season;
  if(Number.isSafeInteger(data.day)&&data.day>0)state.day=data.day;
  if(Number.isFinite(data.runoff))state.runoff=clamp(data.runoff,0,1);
  if([0,1,10,60].includes(data.clockRate))state.clockRate=data.clockRate;
  for(const key of ['musicLevel','roomLevel'])if(Number.isFinite(data[key]))state[key]=clamp(data[key],0,1);
  if(data.switches&&typeof data.switches==='object'){
    for(const room of Object.values(scenes))for(const f of room.features){
      const key=room.id+'/'+f.id;
      if(f.action!=='toggle')continue;
      const oldKeys=[room.buildingId+'/'+f.id];
      if(room.buildingId==='post'||room.buildingId==='cafe')oldKeys.push(room.buildingId+'Upper/'+f.id);
      if([key,...oldKeys].some(id=>data.switches[id]===true))state.switches[key]=true;
    }
  }
  if(Number.isFinite(data.time))state.time=((data.time%24)+24)%24;
  if(Number.isInteger(data.zoom))state.zoom=clamp(data.zoom,0,3);
  if(typeof data.reduced==='boolean')state.reduced=data.reduced;
  state.sound=data.sound===true;
  state.bike=restoreBicycle(street,data.bike);
  if(state.scene===street.id&&data.bike?.riding===true&&validSavedBike(street,data.bike)){
    state.riding=true;state.player.x=state.bike.x;state.player.y=state.bike.y;
  }
  state.notes=Array.isArray(data.notes)?data.notes.filter(n=>n&&typeof n.id==='string'&&typeof n.title==='string'&&typeof n.text==='string'):[];
}
function resetInput(){held.clear();stick=[0,0];running=false;braking=false;state.moving=false;route=[];arrivalAction=null;if(state.riding)state.bike.speed=0;}
function pause(value){state.paused=!!value;resetInput();if(ready){save();refresh();}}
function zoom(delta){state.zoom=clamp(state.zoom+Math.sign(delta),0,3);save();refresh();}
const ui=initUI({
  setPet,waitForOpening,inRun:()=>!!state.run,
  move:(x,y)=>{stick=[x,y];route=[];arrivalAction=null;},interact,setRun:v=>{running=v;},
  brake:v=>{braking=!!v;},pause,zoom,focus:()=>canvas.focus({preventScroll:true}),
  setSound:v=>{state.sound=sound.enable(v);save();refresh();},
  setLighting:v=>{state.lighting=v;save();refresh();},
  setWeather:v=>{state.weather=v;save();refresh();},
  attack,setBlood:v=>{state.blood=v;save();refresh();},
  restoreResidents:()=>{combat.reset();save();refresh();},
  setReduced:v=>{state.reduced=!!v;save();refresh();},walkTo,leaveLift,travelling:()=>Boolean(transition)
});
const observer=createObserver(state,traffic,{
  save,clockLabel,district:nearestDistrict,streetLife,
  canOpen:()=>canPlay()&&!state.run,
  stop(){resetInput();running=false;save();},
  resume(){resetInput();renderer.snap();save();refresh();canvas.focus({preventScroll:true});}
});
function canPlay(){
  return ready&&!state.paused&&!transition&&!state.lift&&!state.metro.riding&&!document.querySelector('dialog[open]');
}
const arcade=createArcade(state,{save,refresh,pause,sound,ui,canPlay,listen:observer.listen,
  routing:()=>route.length>0,reset(){resetInput();renderer.snap();}});
const useScreen=createScreens(state,{save,pause:()=>pause(true),resume:()=>{pause(false);canvas.focus({preventScroll:true});}});
function setPet(id,following=true){
  state.pet=restorePet({id,following});
  companions.step(scene(),0);save();refresh();
}
function waitForOpening(hour){
  if(state.time>=hour)state.day++;
  state.time=hour;state.lighting='auto';save();refresh();
  ui.announce('The shop is open. Use the door to enter.');
}
function note(id,title,text){
  const known=state.notes.find(n=>n.id===id);
  if(!known)state.notes.push({id,title,text});
  else if(id.endsWith('/delivery-shelf'))known.text=text;
}
function boardLift(){
  const floor=scene(),floors=floorsFor(rooms,floor);
  if(floors.length<2)return;
  resetInput();
  [state.player.x,state.player.y]=floor.lift.cabin;
  state.player.fx=0;state.player.fy=1;
  state.lift={floor:floorNumber(floor),openness:0,moving:false,direction:0,from:floor.floor,count:floors.length};
  sound.play('lift-call');ui.announce('');ui.openLift(floor,floors,floors[0]);save();refresh();
}
function leaveLift(id){
  const floor=scene(),ride=liftRoute(floor,rooms[id]);
  if(!ride){
    if(floor.liftLanding)[state.player.x,state.player.y]=floor.liftLanding;
    state.lift=null;save();refresh();return;
  }
  transition={...ride,lift:true,nextOrigin:origin,elapsed:0,duration:state.reduced?.20:1.36,swapped:false};
  state.lift.direction=ride.direction;state.lift.openness=1;resetInput();sound.play('lift-run');
  ui.announce('Elevator · '+(ride.direction>0?'Going up':'Going down')+' to '+ride.target.floorName+'.');
}
function changeZone(feature) {
  let target,landing,nextOrigin;
  if(feature.action==='travel'){
    target=scenes[feature.target];if(!target)return;
    landing=feature.landing||target.spawn;
    nextOrigin=state.scene==='court'||target===street?null:origin;
  }else if(feature.action==='enter'){
    const hours=shopStatus(feature.target,state);
    if(hours&&!hours.open){ui.offerWait(hours);return;}
    target=scenes[feature.target];if(!target)return;
    nextOrigin={scene:state.scene,portal:feature.id};
    landing=target.spawn;
  } else if(feature.action==='stairs'){
    target=scenes[feature.target];
    const stair=target?.features.find(f=>f.id===feature.targetPortal&&f.action==='stairs');
    if(!stair)return;
    landing=[stair.x,stair.y];nextOrigin=origin;
  } else {
    target=scenes[origin?.scene]??street;
    const door=featuresOf(target).find(f=>f.id===origin?.portal)??featuresOf(target).find(f=>f.target===state.scene);
    landing=door?[door.x,door.y+.18]:target.spawn;
    nextOrigin=null;
  }
  if(!canStand(target,...landing)){
    const [x,y]=landing;
    landing=[[x+.5,y],[x-.5,y],[x,y+.5],[x,y-.5],target.spawn].find(p=>canStand(target,...p));
    if(!landing){ui.announce('The doorway is blocked.');return;}
  }
  transition={elapsed:0,duration:state.reduced?.12:.38,swapped:false,target,landing,nextOrigin};
  resetInput();sound.play('door');
}
function updateTransition(dt) {
  const tr=transition;tr.elapsed+=dt;
  const progress=Math.min(1,tr.elapsed/tr.duration);state.fade=Math.sin(progress*Math.PI)*.96;
  if(tr.lift){
    const ride=clamp((progress-.22)/.56,0,1);
    state.lift.openness=clamp((Math.abs(progress-.5)-.28)/.22,0,1);
    state.lift.moving=ride>0&&ride<1;
    state.lift.height=state.lift.from+(tr.target.floor-state.lift.from)*ride*ride*(3-2*ride);
    state.fade=state.reduced?0:Math.min(1,progress*6,(1-progress)*6)*.72;
  }
  if(progress>=.5&&!tr.swapped){
    tr.swapped=true;state.scene=tr.target.id;[state.player.x,state.player.y]=tr.landing;
    if(state.scene!=='coast')state.boat.riding=false;
    [state.player.fx,state.player.fy]=state.scene==='court'?[0,1]:tr.target.spawnFacing||[0,-1];
    origin=tr.nextOrigin;state.seat=null;renderer.snap();
    if(tr.lift){
      [state.player.x,state.player.y]=tr.target.lift.cabin;
      state.player.fx=0;state.player.fy=1;state.lift.floor=floorNumber(tr.target);
    }
    if(state.scene!=='court')note('room-'+state.scene,tr.target.name,tr.target.note||roomNote(tr.target));
    save();refresh();
  }
  if(progress===1){
    if(tr.lift){
      [state.player.x,state.player.y]=tr.landing;state.lift=null;sound.play('lift-arrive');
      ui.announce((tr.target.floor===0?'Ground floor':'Floor '+tr.target.floor)+' · '+tr.target.floorName);save();
    }
    transition=null;state.fade=0;refresh();
  }
}
function roomNote(room){
  const areas=room.areas?.map(area=>area.name);
  if(areas?.length)return 'Inside '+room.name+' · '+areas.join(' / ')+'.';
  return room.features.find(f=>f.action==='inspect')?.text||room.name;
}
function footAllowed(x,y){return state.scene==='coast'?coastAllowed(state,x,y):canStand(scene(),x,y)&&(!!state.run||state.scene!==street.id||!nearBicycle(state.bike,x,y,.39));}
function bikeFeature(){
  if(state.scene!==street.id||state.riding)return null;
  const approach=bicycleApproach(street,state.bike);
  return approach?{id:'court-bicycle',x:approach[0],y:approach[1],label:'Ride bicycle',action:'ride',range:1.3}:null;
}
function currentFeature(){
  if(state.metro.riding)return null;
  const bike=bikeFeature();
  const points=featuresOf(scene()).concat(stationPoints(scene(),state.work));
  if(bike)points.push(bike);
  const base=findFeature(scene(),state.player,points);
  if(base)return base;
  return findFeature(scene(),state.player,companions.features().concat(conversationPoints()));
}
function conversationPoints(){return localPeople(scene(),state).map(p=>({...p,action:'inspect',label:'Talk to the '+p.role,noteTitle:'The '+p.role}));}
function attack(kind){
  if(!ready||state.run||transition||observer.active||scene().drawGround||document.querySelector('dialog[open]'))return;
  const hit=combat.attack(kind,scene(),localPeople(scene(),state));
  if(!hit)return;
  route=[];arrivalAction=null;
  sound.play(kind);
  if(hit.target){
    sound.play('impact');
    if(hit.dead)ui.announce(hit.target.name+' died.');
    save();
  }
  ui.strike(hit);
  refresh();
}
function walkTo(id){
  if(state.riding||transition||state.metro.riding)return;
  if(id.startsWith('fast/')&&scene()===street){
    const place=featuresOf(street).find(f=>f.id===id.slice(5));
    if(!place)return;
    const {x,y}=place;
    const landing=[[x,y],[x,y+.5],[x+.5,y],[x-.5,y],[x,y-.5]].find(p=>footAllowed(...p));
    if(!landing){ui.announce('The arrival spot is blocked. Try walking there.');return;}
    state.dashUntil=0;state.burst=null;
    changeZone({action:'travel',target:'court',landing});
    return;
  }
  const floor=scene(),area=floor.areas?.find(a=>'area/'+a.id===id);
  let target=id==='court-bicycle'?bikeFeature():featuresOf(floor).concat(stationPoints(floor,state.work)).find(f=>f.id===id);
  if(id.startsWith('pet-'))target=companions.features().find(f=>f.id===id);
  if(area){
    const [l,t,r,b]=area.bounds,cx=(l+r)/2,cy=(t+b)/2;
    let point=area.activityPoint;
    if(!point){
      point=floor.features.filter(f=>f.x>=l&&f.y>=t&&f.x<=r&&f.y<=b).map(f=>[f.x,f.y])[0];
      if(!point)for(let x=l+.5;x<r&&!point;x+=.5)for(let y=t+.5;y<b;y+=.5){if(footAllowed(x,y)){point=[x,y];break;}}
    }
    if(point)target={x:point[0],y:point[1],label:area.name};
    else if(footAllowed(cx,cy))target={x:cx,y:cy,label:area.name};
  }
  if(!target)return;
  const path=routeTo(floor,state.player,[target.x,target.y],footAllowed);
  if(!path){ui.announce('There is no clear path to that spot.');return;}
  if(state.seat)standUp();
  route=path;arrivalAction=null;meetingPet=target.pet;
  const name=id==='court-bicycle'?'your bicycle':target.action==='lift'?'the elevator':target.action==='exit'?'the street exit':target.action==='work'?'the work surface':target.action==='stairs'?'the stairs':rooms[target.target]?.name||target.label;
  const landmark=street.districts.find(d=>d.to===id);
  const destination=landmark?.name||pets.find(a=>a.id===target.pet)?.name||name.replace(/^(Enter|Visit|Step onto) /,'');
  ui.announce(target.action==='screen'?target.label:'Walking to '+destination+'.');
}
function park(){
  if(state.bike.speed>.3){braking=true;ui.announce('Braking. Use the action again once stopped.');return;}
  if(!canPark(street,state.bike)){ui.announce('Pull over beside a curb or the bicycle rack.');braking=false;return;}
  const landing=bicycleApproach(street,state.bike);
  if(!landing){ui.announce('Leave room beside the bicycle to step off.');return;}
  state.riding=false;braking=false;state.bike.speed=0;[state.player.x,state.player.y]=landing;
  resetInput();sound.play('object');ui.announce('Bicycle parked.');save();refresh();
}
function standUp(){state.seat=null;ui.announce('Back on your feet.');save();refresh();}
function interact() {
  if(!ready||state.run||state.paused||transition||state.lift||state.metro.riding)return;
  if(state.riding){park();return;}
  if(state.seat){standUp();return;}
  const f=currentFeature();
  if(!f){if(state.t-feedbackAt>.9){ui.announce('Move closer to a door or object.');feedbackAt=state.t;}return;}
  route=[];arrivalAction=null;
  if(f.action==='lift'){boardLift();return;}
  if(f.action==='travel'){changeZone(f);return;}
  if(f.action==='metro'||f.action==='coast'){
    const result=f.action==='metro'?useMetro(state,f):useCoast(state,f);
    if(result){ui.announce(result);sound.play('bell');save();refresh();}
    return;
  }
  if(f.action==='look'){observer.show();return;}
  if(f.action==='screen'){
    if(powerCut(scene())){ui.announce('The power is out. Check the clock for the affected district.');return;}
    useScreen(f.device);return;
  }
  if(f.action==='adopt'){
    if(!f.pet){ui.openAnimals();return;}
    const pet=pets.find(a=>a.id===f.pet);
    if(state.pet?.id===pet.id&&state.pet.following)ui.announce(pet.name+(pet.kind==='cat'?' purrs.':' wags a friendly tail.'));
    else{setPet(pet.id);ui.announce(pet.name+' is following you. Open the map to send your companion home.');}
    sound.play('object');return;
  }
  if(f.action==='ride'){
    state.riding=true;[state.player.x,state.player.y]=[state.bike.x,state.bike.y];
    state.player.fx=Math.cos(state.bike.angle);state.player.fy=Math.sin(state.bike.angle);
    note('bike','The court bicycle','The ochre bicycle by the rack is yours to ride along the lane.');
    sound.play('object');ui.announce('Steer along the lane. Brake and stop near a curb to park.');
    save();refresh();return;
  }
  if(['enter','exit','stairs'].includes(f.action)){changeZone(f);return;}
  if(f.action==='work'){
    const result=advanceWork(scene(),state.work,f);
    sound.play('object');ui.announce(result);save();refresh();return;
  }
  if(f.action==='map'){ui.openMap();return;}
  if(f.action==='listen'){observer.listen();return;}
  let text=f.text||f.label;
  if(f.action==='toggle'){
    const key=state.scene+'/'+f.id;
    state.switches[key]=!state.switches[key];
    text=state.switches[key]?f.text:f.textOff||f.text;
  }
  if(f.action==='lamp'){state.lamp=!state.lamp;text=state.lamp?'The desk lamp is on. Its light reaches the street window.':'The desk lamp clicks off.';}
  if(f.action==='bell'){sound.play('bell');text=f.text||'The little brass bell rings across the workshop.';}
  else sound.play('object');
  if(f.action==='sit'){state.seat=f.id;state.moving=false;text=f.text||'You take a seat and watch the world go by.';}
  note(state.scene+'/'+f.id,f.noteTitle||f.label,text);ui.announce(text);save();refresh();
}
function clockLabel() {
  const mins=Math.floor(state.time*60)%1440,h=Math.floor(mins/60);
  return (h%12||12)+':'+String(mins%60).padStart(2,'0')+' '+(h<12?'AM':'PM');
}
function refresh(){
  observer.updateTime();
  const f=currentFeature(), phase=state.time<6?'Night':state.time<9?'Morning':state.time<17?'Afternoon':state.time<20?'Dusk':'Night';
  const outdoor=scene()===street;
  const x=state.player.x,y=state.player.y;
  const area=scene().areas?.find(a=>{const [l,t,r,b]=a.bounds;return x>=l&&x<=r&&y>=t&&y<=b;});
  const floor=scene();
  const door=outdoor?null:state.scene==='coast'?
    coastEntrances.reduce((a,b)=>Math.abs(x-a.landing[0])<Math.abs(x-b.landing[0])?a:b):
    streetFeatures.find(d=>d.id===origin?.portal||d.target===(floor.buildingId||floor.id));
  const location=outdoor?nearestDistrict(x,y):[rooms[floor.buildingId]?.name||floor.name,floor.floor===0?'Ground floor':floor.floor>0?'Floor '+floor.floor:null,area?.name].filter(Boolean).join(' · ');
  arcade.update(location);
  const job=outdoor?null:floorsFor(rooms,floor).map(f=>({floor:f,spot:stationPoints(f,state.work)[0]})).find(row=>row.spot);
  const shop=f?.action==='enter'&&shopStatus(f.target,state);
  const action=shop&&!shop.open?'Closed · '+shop.hours+' · Wait':f?.action==='toggle'?(state.switches[state.scene+'/'+f.id]?f.labelOff:f.labelOn)||f.label:f?.label;
  const seatPoint=state.seat&&floor.features.find(item=>item.id===state.seat)?.seat;
  const promptPoint=outdoor?null:renderer.screenPosition(seatPoint?.[0]??x,seatPoint?.[1]??y);
  const canAttack=!floor.drawGround&&!state.paused&&!state.lift&&!transition&&!state.riding&&!state.seat;
  const target=canAttack?combat.target(floor,localPeople(floor,state)):null;
  ui.update({sceneName:location,sceneId:state.scene,timeLabel:clockLabel(),phase,promptPoint,
    floor,extras:roomExtras[floor.id],connections:connections.concat(lotDoors(state.day)),pet:state.pet,animals:companions.features(),
    day:state.day,time:state.time,inTransit:state.metro.riding,boat:state.boat.riding,
    canAttack,target:target?.name,health:target?combat.health(target):0,blood:state.blood,injured:combat.changed,
    position:outdoor?[x,y]:door?[door.x,door.y]:floor.address,indoorPosition:outdoor?null:[x,y],bike:[state.bike.x,state.bike.y],
    mode:state.riding?'Bicycle':state.seat?'Seated':state.scene==='coast'?coastMode(state):state.moving&&(held.has('ShiftLeft')||held.has('ShiftRight')||running)?'Run':'Walk',
    prompt:transition||state.lift?null:state.riding?(state.bike.speed>.3?'Brake bicycle':'Park bicycle'):state.seat?'Stand up':action??null,notes:state.notes,sound:state.sound,
    workstation:stationPoints(floor,state.work)[0],job,reduced:state.reduced,lighting:state.lighting,weather:state.weather,paused:state.paused,canZoomIn:state.zoom<3,canZoomOut:state.zoom>0,saveMessage});
  canvas.dataset.scene=state.scene;
  canvas.setAttribute('aria-label',scene().name+' game world. Use arrow keys or WASD to move and E to interact.');
}
function move(dt){
  const kx=Number(held.has('KeyD')||held.has('ArrowRight'))-Number(held.has('KeyA')||held.has('ArrowLeft'));
  const ky=Number(held.has('KeyS')||held.has('ArrowDown'))-Number(held.has('KeyW')||held.has('ArrowUp'));
  let [dx,dy]=screenDirection(kx+stick[0],ky+stick[1]);
  if(dx||dy){route=[];arrivalAction=null;}
  if(state.riding){
    const stop=braking||held.has('Space');
    if(stop)route=[];
    const distance=route.length?followRideWaypoints(street,state.bike,route,dt):pedal(state.bike,street,dt,[dx,dy],stop);
    state.player.x=state.bike.x;state.player.y=state.bike.y;
    state.player.fx=Math.cos(state.bike.angle);state.player.fy=Math.sin(state.bike.angle);
    state.step+=distance*3.8;state.moving=distance>.0001;if(state.moving)dirty=true;
    if(!state.moving&&!dx&&!dy)braking=false;
    return;
  }
  const dashing=state.t<state.dashUntil;
  if(dashing&&state.dashForward&&!dx&&!dy&&!route.length){
    const length=Math.hypot(state.player.fx,state.player.fy)||1;
    dx=state.player.fx/length;dy=state.player.fy/length;
  }
  const speed=dashing?10:state.run?5.6:state.scene==='coast'&&coastMode(state)!=='Walk'?coastSpeed(state):
    running||held.has('ShiftLeft')||held.has('ShiftRight')?4.8:3.1;
  state.sprinting=speed>4;
  let distance=dt*speed;
  if(!dx&&!dy&&route.length){
    const [x,y]=route[0],tx=x-state.player.x,ty=y-state.player.y,len=Math.hypot(tx,ty);
    if(len<=.055){route.shift();state.moving=false;return;}
    dx=tx/len;dy=ty/len;distance=Math.min(len,distance);
  }
  if(!dx&&!dy){
    state.moving=false;
    if(arrivalAction){const intended=arrivalAction;arrivalAction=null;if(currentFeature()?.id===intended)interact();}
    return;
  }
  if(state.seat)standUp();
  const old=state.step;
  // A long dash frame must still test narrow walls and the parked bicycle.
  const steps=Math.max(1,Math.ceil(distance/.22));
  let travelled=0;
  for(let i=0;i<steps;i++)travelled+=moveActor(state.player,dx*distance/steps,dy*distance/steps,footAllowed);
  state.player.fx=dx;state.player.fy=dy;state.moving=travelled>.001;
  state.step+=travelled*(dashing?2:state.sprinting?3.5:4.5);
  if(travelled){dirty=true;if(Math.floor(old/Math.PI)!==Math.floor(state.step/Math.PI))sound.play('step');}
  else {route=[];arrivalAction=null;}
}
function streetLife(visual){
  return flock.layers(visual).concat(paperLayers(visual,street.bounds),deliveryLayers(visual),growthLayers(visual),newBuildLayers(visual),companions.layers(visual));
}
function extraLayers(visual){
  const people=combatLayers(visual,localPeople(scene(),state),combat.events);
  if(state.scene!=='court')return people.concat(workLayers(scene(),state),roomExtraLayers(state.scene,visual),companions.layers(visual));
  const layers=[{depth:state.bike.x+state.bike.y,draw:(g,p)=>drawBicycle(g,p,state.bike,state.riding,state.step)}];
  return (state.run?[]:layers).concat(people,traffic.layers(visual),streetLife(visual));
}
function frame(stamp){
  requestAnimationFrame(frame);
  if(document.hidden || stamp-lastDraw<1000/62)return;
  const dt=Math.min(.07,Math.max(0,(stamp-(lastStamp||stamp))/1000));lastStamp=stamp;lastDraw=stamp;
  if(!ready||document.getElementById('title-screen').open)return;
  if(!state.paused){
    state.t+=dt;if(!state.run)state.time+=dt*state.clockRate/75;
    if(state.time>=24){state.time-=24;state.day++;dirty=true;}
    if(transition)updateTransition(dt);
    else if(state.lift)state.lift.openness=Math.min(1,state.lift.openness+dt*4);
    else if(state.metro.riding){
      dirty=true;
      const arrival=stepMetro(state,dt);
      if(arrival){changeZone(arrival);ui.announce(arrival.label);}
    }else if(!observer.active&&!(state.run?.time<0))move(dt);
    if(!observer.active&&!transition)arcade.step(dt);
    if(!route.length)meetingPet=null;
    if(!transition)companions.step(scene(),dt,meetingPet);
    const pedestrians=localPeople(street,state).filter(p=>p.moving);
    traffic.step(dt,{...state,scene:'court',player:state.scene==='court'?state.player:null,pedestrians});
    state.vehicles=traffic.vehicles;flock.step(state);updateRain(state,dt);
    if(dirty&&state.t-lastSave>1.4)save();
    if(!observer.listening)sound.ambient(state.t,state.scene,nearestDistrict(state.player.x,state.player.y),state.time>6&&state.time<19);
  }
  const visual=state.lighting==='auto'?state:{...state,clockTime:state.time,time:state.lighting==='day'?14:21};
  visual.powerCut=state.scene!=='court'&&powerCut(scene());
  if(observer.active){observer.draw(visual,dt);return;}
  visual.pickups=arcade.photo?null:state.run?[]:stars.filter(s=>s.scene===state.scene&&!state.play.found.includes(s.id));
  renderer.render(visual,scene(),dt,extraLayers(visual));
  if(arcade.photo)arcade.capture();
  state.view=visual.view;
  if(stamp-lastUi>130){refresh();lastUi=stamp;}
}
const gameKeys=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','ShiftLeft','ShiftRight','KeyE','Enter','Space','KeyP','KeyJ','KeyK','Equal','Minus','NumpadAdd','NumpadSubtract']);
window.addEventListener('keydown',e=>{
  if(!ready||!gameKeys.has(e.code)||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return;
  if(e.target.closest?.('button,input,textarea,select,a,[contenteditable]'))return;
  e.preventDefault();if(e.repeat)return;
  if(e.code==='KeyP'){pause(!state.paused);return;}
  if(state.paused)return;
  if(e.code==='KeyE'||e.code==='Enter'){interact();return;}
  if(e.code==='KeyJ'||e.code==='KeyK'){attack(e.code==='KeyJ'?'punch':'knife');return;}
  if(e.code==='Equal'||e.code==='NumpadAdd'){zoom(1);return;}
  if(e.code==='Minus'||e.code==='NumpadSubtract'){zoom(-1);return;}
  held.add(e.code);
});
window.addEventListener('keyup',e=>held.delete(e.code));
window.addEventListener('blur',()=>{resetInput();save();});
document.addEventListener('visibilitychange',()=>{resetInput();lastStamp=0;if(document.hidden)save();});
window.addEventListener('pagehide',save);
window.addEventListener('borough:before-update',e=>e.detail.waitUntil(save()));
let down=null;
let wheelZoom=0,lastWheel=0;
canvas.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||!ready||state.paused||transition||state.lift)return;
  e.preventDefault();
  if(e.timeStamp-lastWheel>200||wheelZoom*e.deltaY<0)wheelZoom=0;
  lastWheel=e.timeStamp;
  wheelZoom+=e.deltaY*(e.deltaMode===0?1:32);
  if(Math.abs(wheelZoom)>=80){zoom(-wheelZoom);wheelZoom=0;}
},{passive:false});
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];canvas.focus({preventScroll:true});if(state.sound)sound.enable(true);});
canvas.addEventListener('pointerup',e=>{
  if(!ready||!down||state.paused||transition||state.metro.riding)return;
  const travel=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(travel>8)return;
  const goal=renderer.screenToWorld(e.clientX,e.clientY);if(!goal)return;
  if(state.run){
    const ring=state.run.course.points[state.run.next];
    const [u,v]=renderer.screenPosition(...ring),r=canvas.getBoundingClientRect();
    const onRing=Math.hypot((u-e.clientX/r.width)*canvas.width,(v-e.clientY/r.height)*canvas.height-9)<27;
    route=routeTo(street,state.player,onRing?ring:goal,footAllowed)||[];return;
  }
  if(state.riding){
    const planned=planRide(street,state.bike,goal);
    if(planned){braking=false;route=planned;}
    else ui.announce('Choose a clear spot on the cycle lane or by the rack.');
    return;
  }
  let target=goal, selected=null;
  const bike=bikeFeature(),features=featuresOf(scene()).concat(stationPoints(scene(),state.work),conversationPoints(),companions.features());
  if(bike)features.push(bike);
  const options=features.map(f=>{
    const [hx,hy,h]=f.action==='ride'?[state.bike.x,state.bike.y]:f.display||[f.x,f.y];
    const dx=16*((goal[0]-goal[1])-(hx-hy));
    const dy=8*((goal[0]+goal[1])-(hx+hy));
    if(f.display)return {f,d:Math.hypot(dx,(dy+(h?h+12:29))*(h?1:.6)),r:f.device==='tv'?17:14};
    if(f.action==='lift')return {f,d:Math.hypot(dx*.75,(dy+15)*.6),r:17};
    const tall=['enter','exit','stairs','lift'].includes(f.action);
    return {f,d:Math.hypot(dx,dy+(tall?7:3)),r:tall||f.action==='ride'?12:7};
  }).filter(o=>o.d<o.r).sort((a,b)=>a.d-b.d);
  const fixtureId=renderer.fixtureAt(e.clientX,e.clientY);
  selected=options.find(o=>o.f.display)?.f||features.find(f=>f.id===fixtureId)||options[0]?.f||null;
  if(selected)target=[selected.x,selected.y];
  for(const s of stars){
    if(s.scene!==state.scene||state.play.found.includes(s.id))continue;
    const dx=16*(goal[0]-goal[1]-s.x+s.y),dy=8*(goal[0]+goal[1]-s.x-s.y)+13;
    if(Math.hypot(dx,dy)<10){selected=null;target=[s.x,s.y];break;}
  }
  const way=routeTo(scene(),state.player,target,footAllowed);
  if(way){if(state.seat)standUp();route=way;arrivalAction=selected?.id??null;meetingPet=selected?.pet;}
  else if(state.scene!==street.id){
    const [l,t,r,b]=scene().bounds;
    if(goal[0]<l||goal[1]<t||goal[0]>r||goal[1]>b)ui.announce('Use the elevator or street exit to leave this floor.');
  }
});
canvas.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')canvas.style.cursor=renderer.fixtureAt(e.clientX,e.clientY)?'pointer':'';
});
canvas.addEventListener('pointercancel',()=>{down=null;});
async function boot(){
  let saved;
  try{db=await Promise.race([loadStore(),new Promise(r=>setTimeout(()=>r(null),1500))]);saved=await readSave(db);restore(saved);}catch{db=null;}
  saveMessage=db?'Saved on this device':'Session only';ready=true;refresh();
  arcade.welcome(saved?.v===1);requestAnimationFrame(frame);
}
boot();
