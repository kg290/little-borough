import {assetURL} from './asset-url.js';
import {unpackMap} from './baner-data.js';
import {moveActor,screenDirection} from './world.js';
import {createSoundscape} from './audio.js';
import {createBanerSound} from './baner-sound.js';
import {icon} from './play-art.js';
import {drawTools,paintClock} from './baner-hud.js';
import {bindSurface,bindTabKeys,pointLabels,routeBearing} from './baner-navigation.js';
import {makeStops,placesForMap,nearestDining,prepareDiningBlock,streetName,areaName,nearby,metres,distance,routeLength,travelTime,rides,clamp,travelSpeed,gameLength,mapLength,entryAt} from './baner-world.js';
import {drawDish} from './baner-dishes.js';
import {createPaths} from './baner-path.js';
import {perimeter} from './baner-forecourt.js';
import {balconyLane} from './baner-balcony.js';
import {boardRoute,advanceTaxi,taxiLabels} from './baner-trip.js';
import {cityRenderer} from './baner-render.js';
import {metroPiers} from './baner-roads.js';
import {streetRenderer} from './baner-street.js';
import {streetDirection,turnStreet,setBearing,viewTurn,compassBearing} from './baner-camera.js';
import {createDriving,drawDashboard,congestion} from './baner-driving.js';
import {views,driveView,nextView,viewName,changeView,updateLens,instruments,accessory} from './baner-drive-view.js';
import {createPedals} from './baner-pedals.js';
import {drivingPreferences,drivingOptions} from './baner-driving-options.js';
import {createBusService} from './baner-bus.js';
import {advanceWeather} from './baner-weather.js';
import {createNeighborhood,workBarriers,vendingBays} from './baner-neighborhood.js';
import {prepareShelters} from './baner-shelters.js';
import {createPhone} from './baner-phone.js';
import {guideEntry} from './baner-guide-entry.js';
import {createStudio} from './baner-studio.js';
import {restoreInteriors,streetExit} from './baner-interiors.js';
import {createFriends} from './baner-friends.js';
import {chooseProfile} from './baner-welcome.js';
import {portrait} from './baner-portrait.js';
import {coffeeDialog} from './baner-coffee.js';
import {profileStorage} from './baner-profiles.js';
import {garage} from './baner-car-meet.js';
import {createDriveRoutes} from './baner-drive-routes.js';
import {driveMenu,driveResults,tripOptions} from './baner-drive-menu.js';
import {startDrive,advanceDrive,progress,driveAction,atStop,saveResult,recordKey,raceTime,nearestTurn} from './baner-road-activities.js';
import {carModels} from './baner-vehicles.js';
import {setGPS,followGPS} from './baner-drive-gps.js';
import {assignShopfronts} from './baner-buildings.js';
import {prepareFrontages} from './baner-frontages.js';
import {prepareInfill} from './baner-neighbour-infill.js';
import {prepareVeerbhadra} from './baner-neighbour-veerbhadra.js';
import {prepareWorks} from './baner-neighbour-works.js';
import {preparePlots} from './baner-neighbour-plots.js';
import {createAtlas} from './baner-atlas.js';
import {streetTemplate,updateTraffic} from './baner-life.js';
import {createTraffic} from './baner-flow.js';
import {createWalkers} from './baner-walkers.js';
import {prepareShrines} from './baner-shrines.js';
import {prepareSites} from './baner-sites.js';
import {createMetro} from './baner-metro.js';
import {onRail,savedGate,enterPlatform,advanceMetro,leaveEarly} from './baner-rail-trip.js';
import {stationPins,gateRange,railPlanner,railOptions,tripStatus,trainIcon} from './baner-rail-ui.js';
import {drawCarriage} from './baner-carriage.js';

const $=id=>document.getElementById(id);
const canvas=$('world'),dialog=$('sheet'),body=$('body'),hud=$('hud');
async function loadMap(file,productionName){
  const url=assetURL(file,import.meta.url,productionName);
  for(let attempt=0;;attempt++){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);
    try{
      const res=await fetch(url,{signal:controller.signal,cache:attempt?'reload':'default'});
      if(!res.ok)throw Error('Could not load '+file);
      return unpackMap(await res.json());
    }catch(error){
      if(attempt||!navigator.onLine)throw error;
      $('loading').querySelector('p').textContent='Retrying the map download…';
    }finally{clearTimeout(timer);}
  }
}
const openCoffee=coffeeDialog($('coffee'));
$('buy-coffee').insertAdjacentHTML('afterbegin',icon('coffee'));
$('coffee-title').insertAdjacentHTML('afterbegin',icon('coffee'));
$('buy-coffee').onclick=openCoffee;
const choosing=chooseProfile();
if($('browse-guide'))drawTools($('browse-guide'));
const [map,terrain]=await Promise.all([
  loadMap('./baner.json','./baner-map.json'),
  loadMap('./baner-terrain.json')
]);
$('loading').querySelector('p').textContent='Preparing the streets…';
await new Promise(resolve=>requestAnimationFrame(()=>resolve()));
map.terrain=terrain;
prepareDiningBlock(map);
prepareShrines(map);
prepareSites(map);
prepareInfill(map);
prepareVeerbhadra(map);
const worksEquipment=prepareWorks(map);
const estimatedHeights={
  359935319:13.8,1389359455:23.7,
  1389631778:12.2,1389631779:10.9,1389330265:11.7,1389330272:18.8,359567515:11.4,
  1483440484:29.4,1389330286:13.9,
  652379167:45,359567485:9.2,359786387:12,
  359770229:22,359567665:14.5,1429718506:48,
  359567616:11.6,
  652379169:32,652379168:21,359770208:28,359786434:9.2,359567702:7.8,
  654020977:23.5,359931901:11.5,359931898:20.5,359719270:16.8,
  359719405:26.5,1122248413:21,1389330294:29,1496288689:18.5,
  1462856904:10.8,1496288692:15.5,1482855408:12.7,359924624:15,
  1462856918:5.3,1462856902:39.5,1462856919:26.5,
  359786407:15.5,1462856901:23.8,359786503:24.7,359719140:21,359719368:19
};
for(const b of map.buildings)if(!b.measured&&estimatedHeights[b.id])b.height=estimatedHeights[b.id];
const works=workBarriers(map,perimeter);
const stops=makeStops(map),places=placesForMap(map,stops);
const overview=cityRenderer(canvas,map),street=streetRenderer(canvas,map,overview.grid),audio=createSoundscape(createBanerSound);
assignShopfronts(map,overview.grid);
prepareFrontages(map,overview.grid,places);
const barriers=[...perimeter,...works.barriers,...vendingBays,...worksEquipment];
const courtyardWalls=preparePlots(map,overview.grid,places,barriers);
const paths=createPaths({...map,barriers:barriers.concat(courtyardWalls)});
for(const r of map.roads)if(r.kind==='rail')metroPiers(r,overview.grid,paths);
const service=createMetro(map,paths),pins=stationPins(service);
// Keep the original passport IDs. A metro station and a neighbourhood or
// café with the same name are separate destinations.
for(const pin of pins){
  const existing=places.filter(p=>p.key===pin.station.id||
    (p.kind==='stop'&&p.name===pin.station.name&&distance(p.pos,pin.pos)<100));
  for(const p of existing){
    p.station=pin.station;p.approach=pin.approach;
  }
  if(!existing.some(p=>p.name===pin.name))places.push(pin);
}
const counters=places.filter(p=>p.food),restaurants=places.filter(p=>p.menu);
const dining=[...restaurants,...counters];
const guideApp=guideEntry(map,places,paths);
const profile=await choosing;
const storage=profileStorage(profile,'little-borough.baner.v1');
let saved;
try{saved=JSON.parse(localStorage.getItem(storage));}catch{}
const restored=paths.restore(saved?.pos),valid=!!restored;
const [x,y]=restored||stops[0].approach;
const modes={walk:'Walk',bike:'Cycle',auto:'Auto',car:'Car',scooter:'Scooter',motorcycle:'Motorbike'};
const traffic=createTraffic(map.roads,streetTemplate,map.places,works.zones,overview.grid);
const driving=createDriving(map,paths,traffic,works.blocked);
const driveRoutes=createDriveRoutes(map,streetTemplate);
const buses=createBusService(map,paths,traffic);
const s={
  interiors:restoreInteriors(saved?.interiors),
  traffic,railTime:0,metro:null,stations:pins,diversions:works.zones,
  wet:saved?.rain?.35:0,dynamicWeather:!!saved?.dynamicWeather,regulars:{...saved?.regulars},
  peers:[],drive:null,dashboard:false,bus:null,roomId:null,passenger:null,
  ...drivingPreferences(saved),
  carPaint:Number.isInteger(saved?.carPaint)?clamp(saved.carPaint,0,5):0,
  walkers:createWalkers(paths,streetTemplate,map.roads,traffic.stops,places),
  player:{x,y,fx:1,fy:.44},stops,t:0,time:valid&&Number.isFinite(saved.time)?saved.time:17.15,night:0,rain:!!saved?.rain,
  // Old saves wrote overview:false even when the player never chose a camera.
  overview:saved?.camera!=='street',
  mode:valid&&['walk','bike','auto'].includes(saved.mode)?saved.mode:'walk',zoom:valid&&Number.isFinite(saved.zoom)?clamp(saved.zoom,.65,1.6):1,
  avatar:profile.avatar,outfit:saved?.outfit||'red',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,
  tasted:dining.filter(p=>Array.isArray(saved?.tasted)&&saved.tasted.includes(p.id)).map(p=>p.id),
  step:0,moving:false,photo:false,route:[],destination:null,taxi:null,
  visits:Array.isArray(saved?.visits)?saved.visits:[],
  best:saved?.best&&typeof saved.best==='object'?saved.best:{},
  sound:saved?.sound!==false,clockRuns:saved?.clockRuns!==false
};
let city=s.overview?overview:street;
const pos=()=>[s.player.x,s.player.y];
const keys=new Set(),taps=new Set();
let stick=[0,0],sprint=false,room=null,active=null,run=null,toastTimer,locationName='',lastFrame=0,lastUpdate=-1,lastSave=0;
const planMetro=railPlanner(s,service,paths,pins,{sheet,body,el,button,start:startMetro,
  map:(pin,back)=>child('metro',back,()=>openMap(pin))(),cab:(a,b)=>atlas.cab(a,b)});
const rail={pins,plan:station=>child('map',()=>openMap(pins[station.index]),()=>openMetro(station))(),
  nearest:service.nearest,poly:service.journey(0,pins.length-1,0).poly};
const atlas=createAtlas(map,s,places,paths,travel,close,overview.grid,rail);
const byId=id=>stops.find(p=>p.id===id);
const duration=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10)%10;
const message=(str,ms=2300)=>{
  clearTimeout(toastTimer);$('toast').textContent=str;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,ms);
};
let teardown,parentView,resetInput;
const ui={sheet,body,el,button,option,close,refresh,message,save,clock,child,onClose:fn=>{teardown=fn;}};
const game={...ui,s,profile,map,places,paths,pos,atlas,canvas,dialog,keys,audio,guide:guideApp,location:()=>locationName,
  openMap,weather,travel,photo,getRide,trip,openMetro,interact,congestion,release,
  doorAt:key=>key&&active?.key===key&&!room&&!s.tasting&&!['junction','outlook','sports','metro'].includes(active.kind)
    ?()=>{close();enter(active);}:null,
  getRoom:()=>room,racing:()=>!!(run||s.activity),park,put,cancelRoute,cameraView,byId,
  driveCourses:()=>driveRoutes.courses,challengeDrive,boardPassenger(){
    walkingView=driveView(s);cameraView(driveCamera);city.snap();
  },startOnline,stopOnline,restoreOnline};
s.neighborhood=createNeighborhood(game,works);
s.shelters.push(...prepareShelters(traffic.serviceStops,overview.grid,paths));
const studio=createStudio(game);
const friends=createFriends(game,studio);
game.online=()=>friends.realtime||friends.connected;
const phone=createPhone(game,studio,friends);
game.pins=phone;
let driveCamera=views.includes(saved?.driveCamera)?saved.driveCamera:'chase';
let walkingView=driveView(s),rearFrom,mirrorCell;
const pedals=createPedals({s,hud,horn:()=>{s.hornAt=s.t;},look:lookBehind});
let solo;
function startOnline(actor){
  save();
  solo={pos:savedGate(s)||s.bus?.savedPos||pos(),mode:s.drive||s.bus?'walk':s.mode};
  if(room)outdoor();
  park();cancelRoute();s.bus=null;s.mode='walk';release();
  restoreOnline(actor);
}
function restoreOnline(actor){
  if(actor.room!==s.roomId){
    // On an interrupted doorway finish in a known valid scene.
    if(room)outdoor();
    if(actor.room){
      const stop=byId(actor.room);
      if(stop)enter(stop).then(()=>{if(room&&s.roomId===actor.room)restoreOnline(actor);});
      return;
    }
  }
  if(room){
    if(room.floor!==actor.floor)room.goTo(actor.floor);
    room.correct(actor.x,actor.y);
  }else{
    put([actor.x,actor.y]);
    Object.assign(s.player,{fx:actor.fx,fy:actor.fy});
  }
  refresh();
}
function stopOnline(){
  if(!solo)return;
  if(room)outdoor();
  park();cancelRoute();release();s.bus=null;
  put(solo.pos);s.mode=solo.mode;solo=null;
  refresh();
}
function save(){
  if(solo)return;
  try{
    const {outfit,best,visits,tasted,clockRuns,sound,dynamicWeather,regulars}=s;
    const {rain,zoom,time}=studio.savedWeather()??s;
    const where=s.activity?.returnPos||run?.returnPos||savedGate(s)||s.bus?.savedPos||s.passenger?.from||pos();
    localStorage.setItem(storage,JSON.stringify({rain,zoom,outfit,best,visits,tasted,clockRuns,sound,time,dynamicWeather,regulars,interiors:s.interiors,
      ...drivingPreferences(s),carPaint:s.carPaint,driveCamera,
      camera:s.drive?walkingView:studio.savedView()??driveView(s),pos:where,mode:run?.returnMode||(s.drive||s.bus?'walk':s.mode)}));
  }catch{if(!s.storageWarning){s.storageWarning=true;message('This browser could not save progress.');}}
}
function release(){
  pedals.release();lookBehind(false);s.draggingView=false;
  resetInput?.();
  keys.clear();taps.clear();stick=[0,0];sprint=false;$('pad').firstElementChild.style.transform='';
  friends.neutral();
}
function close(){
  teardown?.();teardown=parentView=null;
  if(dialog.open)dialog.close();
  release();canvas.focus({preventScroll:true});lastUpdate=-1;
}
function backTo(parent){
  parentView=parent;
  const back=$('back');
  back.hidden=!parent;
  back.title=parent?'Back to '+parent.label:'Back';
  back.setAttribute('aria-label',back.title);
  back.onclick=parent?.show||null;
}
// Rebuild the parent from current game state. Keep the original selection
// and scroll position when returning to a menu with a long list of options.
function child(label,parent,show){
  return ()=>{
    const scrollPane=()=>body.querySelector('.menu-page')||body;
    const previous=parentView,offset=scrollPane().scrollTop,first=body.firstChild;
    const index=Array.from(body.querySelectorAll('button')).indexOf(document.activeElement);
    show();
    if(!dialog.open||body.firstChild===first)return;
    backTo({label,show(){
      parent();backTo(previous);scrollPane().scrollTop=offset;
      body.querySelectorAll('button')[index]?.focus({preventScroll:true});
    }});
  };
}
function sheet(title,type='',back,label='Apps'){
  const repeat=dialog.open&&$('title').textContent===title&&dialog.className===type;
  const scroll=repeat?body.scrollTop:0;
  teardown?.();teardown=null;
  release();$('tip').hidden=true;$('toast').hidden=true;body.replaceChildren();
  backTo(repeat?parentView:back?{label,show:back}:null);
  dialog.className=type;$('title').title=$('title').textContent=title;
  if(!dialog.open)dialog.showModal();
  else $('close').focus({preventScroll:true});
  body.scrollTop=0;
  if(scroll)queueMicrotask(()=>{if($('title').textContent===title)body.scrollTop=scroll;});
}
function el(name,text,parent=body,cls=''){
  const item=document.createElement(name);item.className=cls;item.textContent=text;parent.append(item);return item;
}
function option(label,detail,fn,selected=false,art,parent=body){
  const btn=el('button','',parent,'option'+(selected?' selected':''));
  if(art)btn.innerHTML=icon(art);
  const wrap=el('span','',btn);el('strong',label,wrap);el('small',detail,wrap);
  el('em',selected?'✓':'›',btn);btn.onclick=fn;return btn;
}
function button(name,fn,parent=body,cls=''){
  const b=el('button',name,parent,cls);b.onclick=fn;return b;
}
function clock(t){
  const h=Math.floor(t);
  return (h%12||12)+':'+String(Math.floor(t*60)%60).padStart(2,'0')+(h>=12?' PM':' AM');
}
function nearbyCounter(){
  if(s.taxi||s.bus||run||room||s.destination||s.mode!=='walk')return;
  return nearestDining(dining,pos(),paths);
}
function atGate(){
  if(run||room||s.taxi||s.bus||s.drive||s.metro)return;
  const station=service.nearest(...pos());
  if(distance(pos(),station.approach)<gateRange)return station;
}
function refreshRail(){
  const m=s.metro;
  const [label,name,time]=tripStatus(s);
  locationName='Pink Line · '+(m.phase==='ride'&&!m.sample.station?'To ':'')+name;
  const waiting=m.phase==='platform',end=m.journey.stops[m.end];
  $('world').dataset.scene=waiting?'platform':'metro';
  $('rail-leg').textContent='PINK LINE · '+label;
  if($('rail-name').textContent!==name)$('rail-name').textContent=name;
  $('rail-eta').textContent=time;
  if(m.phase!=='exit')el('small',waiting?'to '+end.short:'to exit',$('rail-eta'));
  $('rail-rate').textContent=m.rate+'×';
  $('rail-view').textContent=waiting?'Skip wait':'Other side';
  $('rail-view').disabled=waiting&&s.railTime>=m.journey.departure-6;
  const count=m.end-m.sample.lastIndex;
  $('rail-trip').textContent=waiting?'Trip':count===1?'1 stop':count?count+' stops':'Exit';
  const progress=(s.railTime-m.journey.departure)/(m.journey.stopTimes[m.end]-m.journey.departure);
  $('rail-progress').firstElementChild.style.width=clamp(progress*100,0,100)+'%';
}
let previousDestination,initialMetres;
function legInfo(dest){
  if(s.activity)return progress(s);
  const left=s.route.length?routeLength(pos(),s.route):distance(pos(),dest.approach);
  if(dest!==previousDestination){previousDestination=dest;initialMetres=Math.max(1,left);}
  const done=Math.round(100*clamp(1-left/initialMetres,0,1));
  const time=travelTime(s.mode,s.sprinting?left/1.55:left);
  const turn=s.drive&&nearestTurn(pos(),s.route);
  const status=s.driveTarget?.near?'PARK · WALK '+metres(distance(pos(),dest.approach)):
    run?'LEG '+run.index+' / '+(run.course.ids.length-1)+'  ·  '+duration(run.elapsed):
    s.taxi?.waiting?'AT RED LIGHT':s.taxi?.phase==='pickup'?'PICKUP IN '+pickupTime()+'s':
    s.taxi?taxiLabels[s.taxi.phase]:s.metro?'TO METRO · '+time:turn?turn.side+' in '+metres(turn.metres):dest.convoy?'CONVOY':s.drive?'GPS · STEER TO PIN':modes[s.mode].toUpperCase()+' · '+time;
  return {left,done,status};
}
function routeStatus(){
  const dest=s.destination;
  $('route-strip').hidden=$('trip').hidden=!dest;
  if(!dest){previousDestination=null;return;}
  $('stop-route').hidden=!!(run||s.activity||s.bus||s.taxi||s.metro||s.passenger);
  const bearing=routeBearing(s);
  $('trip').title=dest.name+' · Trip options (Esc)';
  const heading=$('heading');
  heading.toggleAttribute('hidden',bearing==null);
  heading.nextElementSibling.hidden=bearing!=null;
  if(bearing!=null)heading.style.transform='rotate('+bearing+'deg)';
  if(s.bus){
    const [journey,target,length]=buses.status(s);
    $('journey').textContent=journey;$('target').textContent=target;$('length').textContent=length;
    $('progress').hidden=true;
    return;
  }
  const {left,done,status}=legInfo(dest);
  $('progress').hidden=false;
  $('progress').style.setProperty('--done',done+'%');
  $('journey').textContent=status;
  $('target').textContent=dest.name;
  $('length').textContent=metres(left);
}
function refresh(){
  hud.classList.toggle('at-speed',Math.abs(s.drive?.speed||0)>2);
  hud.classList.toggle('cockpit',s.dashboard);
  pedals.refresh();
  $('rail').hidden=!onRail(s);
  if(onRail(s)){refreshRail();return;}
  const {x,y}=s.player;
  locationName=room?.name||streetName(city.grid,x,y);
  const floor=room?.floors>1?room.destinations[room.floor]:'';
  const level=floor.match(/^([0-9]+|B|R|G) · /)?.[1];
  const detail=level?floor:room?.menu?room.destinations[0]:'';
  const district=room?.outdoors?'Rooftop':room?'Indoors':areaName(city.grid,x,y,true);
  $('city').textContent=detail?locationName.split(' · ')[0]:district+', Pune';
  $('street').textContent=detail||locationName;
  $('street').title=locationName;$('time').textContent=clock(s.time);
  paintClock($('sky'),s);
  const label=s.rain?'Rain':s.night>.5?'Clear night':'Clear sky';
  if($('conditions').textContent!==label){
    $('conditions').textContent=label;$('clock').title=label+' · Time and weather (T)';
  }
  $('world').dataset.scene=room?'inside':'baner';
  const transit=!!(s.bus||s.metro||s.taxi||s.passenger||s.activity);
  $('bar').querySelector('nav').hidden=!!(room||run);
  $('trails').hidden=$('metro').hidden=transit;
  for(const [id,label,key] of [['trails','Street runs','R'],['metro','Pink Line metro','L'],['photo','Photo mode','C']]){
    const b=$(id);
    b.querySelector('kbd').hidden=!!s.drive;
    b.title=s.drive?label:label+' ('+key+')';
    if(s.drive)b.removeAttribute('aria-keyshortcuts');
    else b.setAttribute('aria-keyshortcuts',key);
  }
  $('phone').hidden=!!(run||s.activity);
  hud.classList.toggle('racing',!!run);
  $('radar').hidden=$('zoom').hidden=!!room;
  $('turn-left').hidden=$('turn-right').hidden=s.overview||s.dashboard;
  $('plus').hidden=$('minus').hidden=s.dashboard;
  $('reset-view').textContent=Number(s.zoom.toFixed(2))+'×';
  if(s.dashboard||room)lens(false);
  $('floors').hidden=!room||room.floors<2;$('leave').hidden=!room;
  if(room){
    const door=room.atExit;
    $('leave').lastElementChild.textContent=door?room.prompt:'Go outside';
    $('leave').querySelector('kbd').hidden=!door;
    $('leave').classList.toggle('at-door',door);
    if(room.floors>1){
      const next=room.destinations[(room.floor+1)%room.floors];
      const short=next.match(/^([0-9]+|B|R|G) · /)?.[1];
      $('floors').title='Lift to '+next;
      $('floors').lastElementChild.textContent=short?'Lift → '+short:'Lift ↑';
    }
  }
  const home=!!room?.menu;
  $('directory').hidden=!floor&&!home;
  $('directory').lastElementChild.textContent=home?'Home':'Floors';
  $('directory').title=home?'Explore home (F)':'Choose floor (F)';
  $('drive-view').hidden=!s.drive;
  $('view-mode').hidden=!!s.drive;
  const view=s.overview?'Street':'Overview';
  if($('view-mode').lastElementChild.textContent!==view)$('view-mode').lastElementChild.textContent=view;
  $('drive-view').firstElementChild.textContent=viewName(nextView(s));
  $('speed').hidden=!s.drive||s.dashboard;
  if(s.drive){
    const v=s.drive,display=$('speed');
    const gear=v.speed<-.15?'R':v.braking?'B':v.gear?'D'+v.gear:'N';
    display.textContent=(s.mode==='bike'?'':gear+'  ')+Math.round(Math.abs(v.speed)*3.6)+' km/h';
    const flash=s.reduced||s.t%.74<.37;
    display.classList.toggle('signal-left',!!(flash&&(v.hazards||v.indicator<0)));
    display.classList.toggle('signal-right',!!(flash&&(v.hazards||v.indicator>0)));
  }
  hud.classList.toggle('driving',!!s.drive);
  hud.classList.toggle('dash',s.dashboard);
  $('meter').hidden=!run;
  routeStatus();
  const prev=active;
  active=s.taxi||s.bus||s.drive?null:stops.find(a=>(a.entrances||[a.approach]).some(([u,v])=>Math.hypot(u-x,v-y)<10));
  if(active&&!s.visits.includes(active.id)){
    s.visits.push(active.id);save();
    if(prev!==active&&s.visits.length>1){audio.play('pickup');message(active.name+' · '+s.visits.length+' / '+stops.length);}
  }
  const counter=nearbyCounter(),station=atGate(),local=s.neighborhood.near(s);
  const place=room||active||counter||local||s.taxi||s.bus||s.drive?null:guideApp.near([x,y]);
  const action=s.activity?(atStop(s)?s.activity.onboard?'Drop off':'Pick up':'Trip'):run?'Boost':room?room.prompt:s.passenger?'Leave car':s.drive?'Park':transit||s.destination?'':station?'Metro · '+station.short:
    s.tasting?'':local?.label?local.label:counter?.menu?'Menu · '+counter.name:counter?.food[0]||
    (active?(['junction','outlook','sports','metro'].includes(active.kind)?'Explore ':'Enter ')+active.name+
      (active.id==='amar'&&entryAt(active,[x,y]).side==='rear'?' · Rear entrance':''):
    buses.near(x,y)?'Bus stop':place?'Info · '+place.name:'');
  $('action').hidden=!action||!!room?.atExit;$('action').querySelector('span').textContent=action;
  $('action').title=action||'';
  $('action').querySelector('kbd').textContent=s.drive&&!s.passenger?'F':'E';
  const rideTool=$('ride').querySelector('[data-tool]');
  const tool=s.bus?'bus':s.taxi?'taxi':s.metro?'metro':s.mode==='walk'?'auto':s.mode;
  if(rideTool.dataset.tool!==tool){rideTool.dataset.tool=tool;drawTools($('ride'));}
  $('ride-name').textContent=transit?'Trip':'Ride';
  $('ride').title=transit?'Trip options (B)':s.mode==='walk'?'Rides and buses (B)':modes[s.mode]+' · Change ride (B)';
  $('ride').classList.toggle('engaged',transit||s.mode!=='walk');
  $('pad').hidden=$('sprint').hidden=!!(run||s.taxi||s.bus||s.passenger);
  $('sprint').textContent=run?'Boost':s.drive?'Brake':room||s.mode==='walk'?'Run':'Boost';
  $('tip').hidden=!!action||s.t>6||valid||dialog.open||!!s.destination||room!==null||s.moving||!!s.drive;
  if(!room)atlas.mini();
  $('plus').disabled=s.zoom>=1.6;$('minus').disabled=s.zoom<=.65;
}
function put(p){
  s.player.x=p[0];s.player.y=p[1];s.moving=false;
  city.snap();lastUpdate=-1;
}
function pickupTime(){
  const route=s.route.slice(0,Math.max(0,s.route.length-s.taxi.driveAt));
  return Math.max(1,Math.ceil(gameLength(routeLength(pos(),route))/travelSpeed('walk')));
}
function cancelRoute(){s.activity=null;s.driveTarget=null;s.route=[];s.destination=null;s.taxi=null;s.metro=null;s.navAt=0;previousDestination=null;}
function outdoor(door){
  const exit=streetExit(byId(s.roomId),room?.entry,door);
  room?.dispose?.();
  room=null;s.roomId=null;
  if(door&&exit&&paths.canWalk(...exit.approach)){
    put(exit.approach);
    s.player.fx=exit.side==='west'?-1:0;
    s.player.fy=exit.side==='west'?0:exit.side==='rear'?-1:1;
  }
  city.snap();cancelRoute();refresh();save();
}
function travel(stop,plan=null,preview=null){
  if(s.activity||s.passenger||s.bus||onRail(s)){trip();return false;}
  const goal=stop.approach;
  if(!goal||!paths.canWalk(...goal)){message('Choose a spot nearer a public street.');return false;}
  if(s.drive&&!plan){
    const road=atlas.cab(pos(),goal,s,stop.roadPin);
    if(!road){message('No driving route here. Park to walk.');return false;}
    close();cancelRoute();s.destination=stop;setGPS(s,road);
    refresh();message('GPS on · You control the vehicle');return true;
  }
  if(s.drive)park();
  const route=plan?null:preview??paths.route(pos(),goal);
  if(!plan&&!route.length&&distance(pos(),goal)>1){
    if(dialog.open){const note=$('destination')?.querySelector('small');if(note)note.textContent='No route in this district. Try another street.';}
    else message('No route inside the district. Try the map.');
    return false;
  }
  close();cancelRoute();
  if(room)outdoor();
  if(plan){
    s.destination=stop;boardRoute(s,plan);audio.play('go');
  }else if(route.length){s.route=route;s.destination=stop;}
  else if(!run){message('Already here · '+stop.name);guideApp.arrived(stop);}
  refresh();return true;
}
function openMap(initial,options={}){
  if(onRail(s)){trip();return;}
  sheet(options.cab?'Book a cab':'Baner & Balewadi','atlas');
  const locked=!!(run||s.activity||s.taxi||s.bus||s.passenger||s.metro);
  atlas.open(body,initial,{favorite:phone.favorite,guide:guideApp,onClose:ui.onClose,
    currentTrip:locked?trip:null,doorAt:game.doorAt,...options});
}
function openMetro(station){
  if(run||s.activity||s.taxi||s.metro||s.bus||s.passenger){trip();return;}
  planMetro(station);
}
function boardMetro(from,to){
  if(room)outdoor();
  close();cancelRoute();$('toast').hidden=true;
  if(!enterPlatform(s,service,from,to)){
    refresh();message('No train connects these stations.');return;
  }
  audio.play('bell');refresh();save();
}
function startMetro(from,to,cab){
  if(!to||to===from)return;
  if(s.drive)park();
  if(distance(pos(),from.approach)<gateRange){boardMetro(from,to);return;}
  if(travel(pins[from.index],cab)){
    s.metro={phase:'access',from,to};
    message('Boarding automatically at '+from.short);
    refresh();
  }
}
function alight(station){
  close();cancelRoute();put(station.approach);release();audio.play('door');
  refresh();save();message(station.short+' · Metro exit');
}
function railTrip(){
  const m=s.metro;
  railOptions(s,{sheet,body,button,el,close,cancel:()=>{
    if(m.phase==='platform'){alight(m.from);return;}
    close();cancelRoute();save();refresh();
  },exit:()=>{
    if(leaveEarly(s))alight(m.sample.station);
    else{close();refresh();message('Getting off at '+s.destination.short);}
  }});
}
function railView(){
  const m=s.metro;
  if(m.phase==='platform'&&s.railTime<m.journey.departure-6){
    s.railTime=m.journey.departure-6;audio.play('lift-arrive');
  }
  else if(m.phase!=='platform')m.reverse=!m.reverse;
  refresh();
}
function park(animate=false){
  if(s.passenger){friends.leaveCar();return;}
  if(!s.drive)return;
  lookBehind(false);cameraView(walkingView);pedals.release();
  driving.leave(s,animate);cancelRoute();city.snap();
}
function recoverVehicle(){
  if(!s.drive||s.passenger)return;
  if(s.activity){trip();return;}
  close();pedals.release();updateTraffic(s);
  if(!driving.recover(s)){message('No clear lane nearby. Reverse or park to reposition.');return;}
  instruments(s);city.snap();refresh();save();message('Back on the road');
}
function driveSettings(){
  drivingOptions(game,recoverVehicle);
}
function motor(mode){
  if(s.mode===mode&&s.drive&&(mode!=='car'||s.drive.model===s.carModel)){close();return;}
  park();cancelRoute();
  walkingView=driveView(s);updateTraffic(s);
  if(!driving.enter(s,mode)){
    close();message('Walk closer to an open lane to start your ride.');refresh();return;
  }
  instruments(s);cameraView(driveCamera);close();save();refresh();audio.play(mode==='bike'?'bell':'go');
  const touch=matchMedia('(pointer:coarse)').matches;
  if(!s.dashboard)message(mode==='bike'?(touch?'Pedal, coast or brake · Tap Park to get off':'W to pedal · S to brake · H rings the bell · F to get off'):touch?'Steer with arrows · Hold brake to reverse · Handbrake to slide':
    'W/S drive · A/D steer · Space handbrake · V view · C look back · F park',4200);
}
function busPlanner(stop){
  if(s.activity||s.taxi||s.metro||s.bus||run||s.passenger){trip();return;}
  buses.open(s,{...ui,beforeBoard(){
    if(room)outdoor();
    park();cancelRoute();
  }},stop);
}
function getRide(){
  if(s.activity||s.taxi||s.metro||s.bus||run||s.passenger){trip();return;}
  if(room){message('Go outside to choose a ride.');return;}
  sheet('Choose your ride','rides');
  const grid=el('div','',body,'ride-grid');
  const back=fn=>child('rides',getRide,fn);
  function choice(type,name,detail,fn){
    const b=button('',fn,grid,'ride-choice');
    b.title=detail;b.setAttribute('aria-label',name);
    if(s.mode===type)b.setAttribute('aria-pressed','true');
    el('span','',b).dataset.tool=type;
    el('strong',name,b);el('small',detail,b);
  }
  const easy=mode=>{park();s.mode=mode;save();close();refresh();audio.play('bell');};
  choice('walk','Walk','On foot',()=>easy('walk'));
  const model=carModels.find(([id])=>id===s.carModel)[1];
  for(const [mode,name,desc] of [
    ['bike','Cycle','Pedal'],['auto','Auto','Rickshaw'],
    ['car','Car',model],['scooter','Scooter','City ride'],['motorcycle','Motorcycle','Fast ride']
  ])choice(mode,name,desc,()=>motor(mode));
  choice('taxi','Taxi','Call a cab',back(()=>openMap(null,{cab:true,traffic:true})));
  choice('bus','Public bus','PMPML',back(()=>busPlanner()));
  choice('metro','Metro','Pink Line',back(()=>openMetro()));
  drawTools(grid);
  option('Garage',model+' · Change car and colour',back(()=>garage(game,()=>motor('car'))),false,'car');
  option('Driving options','Traffic, steering, cars'+(s.drive?' & recovery':''),back(driveSettings),false,'car');
  if(s.drive)option('Camera & lights',viewName(driveView(s))+' · Switch view with V',back(driveTools),false,'camera');
  option('Driving activities','Time trials, taxi trips and free drives',back(challenges),false,'flag');
  if(studio.replayLength?.()&&!game.online())option('Instant replay','Watch your last drive · I',()=>studio.replay(),false,'camera');
  const easyRow=el('div','',body,'row');
  button('Cycle on paths',()=>easy('bike'),easyRow);
  button('Easy auto',()=>easy('auto'),easyRow);
  el('small','Use these two for walking controls and automatic routes.');
}
function weather(){
  if(s.activity){trip();return;}
  sheet('Time & weather');
  const row=el('div','',body,'row');
  for(const [name,h] of [['Morning',8],['Noon',12.5],['Sunset',17.5],['Night',20.3]]){
    button(name,()=>{s.time=h;save();close();},row);
  }
  const input=el('input','');input.type='range';input.min=0;input.max=1439;input.value=Math.floor(s.time*60);
  input.setAttribute('aria-label','Time of day');
  const stamp=el('b',clock(s.time));input.oninput=()=>{s.time=Number(input.value)/60;stamp.textContent=clock(s.time);};
  option('Monsoon rain',s.rain?'Rain is falling':'Clear skies',()=>{s.dynamicWeather=false;s.rain=!s.rain;weather();},s.rain);
  option('Automatic weather','Follow the changing forecast on your phone',()=>{s.dynamicWeather=!s.dynamicWeather;advanceWeather(s,0);weather();},s.dynamicWeather);
  option('Clock',s.clockRuns?'Time passes as you play':'Keep this time of day',()=>{s.clockRuns=!s.clockRuns;weather();},s.clockRuns);
  button('Back to the city',()=>{save();close();},body,'gold');
}
function tastedCount(group){
  return group.filter(p=>s.tasted.includes(p.id)).length;
}
function foodDirectory(label,group){
  const count=tastedCount(group);
  const listing=()=>{
    sheet(label);
    const here=pos();
    for(const p of group.slice().sort((a,b)=>distance(a.approach,here)-distance(b.approach,here))){
      const item=p.menu?p.menu.map(([name])=>name).join(' · '):p.food[0];
      option(p.name,item+' · '+metres(distance(here,p.approach)),child(label,listing,()=>openMap(p)),s.tasted.includes(p.id));
    }
  };
  option(label+' · '+count+' / '+group.length,'Find a place to eat on the map',child('passport',passport,listing),count===group.length);
}
function passport(){
  sheet('Baner passport');
  el('p',s.visits.length+' of '+stops.length+' stops visited. Discover places to unlock new colours.');
  const row=el('div','',body,'row');
  for(const [id,name,n] of [['red','Classic',1],['teal','Lagoon',3],['gold','Sunbeam',7],['violet','Twilight',15]]){
    const b=button(name+(s.visits.length<n?' · '+n:''),()=>{s.outfit=id;save();close();},row,s.outfit===id?'selected':'');
    b.disabled=s.visits.length<n;
  }
  foodDirectory('Restaurants',restaurants);
  foodDirectory('Street food',counters);
  for(const p of stops)option(p.name,p.subtitle,child('passport',passport,()=>openMap(p)),s.visits.includes(p.id));
}
function menu(){
  if(onRail(s)){trip();return;}
  gameMenu('Explore');
}

function gameMenu(section){
  sheet('Little Borough · Pune','game-menu');
  const tabs=el('div','',body,'menu-tabs'),panel=el('div','',body,'menu-page');
  tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Game menu');
  const side=matchMedia('(max-height:520px) and (orientation:landscape)');
  const orient=()=>tabs.setAttribute('aria-orientation',side.matches?'vertical':'horizontal');
  orient();side.addEventListener('change',orient);
  ui.onClose(()=>side.removeEventListener('change',orient));
  bindTabKeys(tabs);
  panel.id='menu-page';panel.setAttribute('role','tabpanel');
  panel.setAttribute('aria-labelledby','tab-'+section);
  panel.classList.toggle('explore',section==='Explore');
  const sections=run?['Explore','Settings']:['Explore','Settings','Profile'];
  for(const name of sections){
    const tab=button(name,()=>switchPage(name),tabs);
    tab.id='tab-'+name;tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls',panel.id);tab.setAttribute('aria-selected',String(name===section));
    tab.tabIndex=name===section?0:-1;
  }
  function switchPage(name){
    if(name!==section)gameMenu(name);
    $('tab-'+name).focus({preventScroll:true});
  }
  const fromMenu=fn=>child('menu',()=>gameMenu(section),fn);
  const item=(label,detail,fn,art,selected=false)=>option(label,detail,fn,selected,art,panel);
  if(section==='Explore'){
    if(run)item('Current run',run.course.name,fromMenu(trip),'flag');
    else{
      if(s.destination)item('Current trip',s.destination.name,fromMenu(trip),'flag');
      if(room?.floors>1||room?.menu)item(room.menu?'Explore home':'Floor directory',room.name,fromMenu(directory),'city');
      item('City map','Find a route',fromMenu(()=>openMap()),'map');
      const discover=item('Baner guide','Places & menus',()=>guideApp.open());
      el('i','',discover).dataset.tool='guide';
      if(!room&&!s.taxi&&!s.bus&&!s.passenger&&!s.metro){
        const ride=item('Rides','Bikes, cars & bus',fromMenu(getRide));
        el('i','',ride).dataset.tool='auto';
        const metro=item('Metro','Pink Line',fromMenu(()=>openMetro()));
        el('i','',metro).dataset.tool='metro';
      }
      const phoneItem=item('Phone','Apps, messages & friends',fromMenu(phone.open));
      phoneItem.prepend($('phone').firstElementChild.cloneNode(true));
      item('Baner passport',s.visits.length+' / '+stops.length+' stamps',fromMenu(passport),'bag');
      drawTools(panel);
    }
    button('Resume game',close,panel,'gold');
  }else if(section==='Settings'){
    if(!room)item(viewName(nextView(s)),'Switch camera · V',switchView,'camera');
    item('Time & weather',clock(s.time)+(s.rain?' · Rain':' · Clear'),fromMenu(weather),s.night>.5?'moon':'sun');
    if(s.drive)item('Camera & lights',viewName(driveView(s))+' · Headlights and signals',fromMenu(driveTools),'camera');
    if(!room)item('Driving options','Traffic, steering, cars'+(s.drive&&!s.passenger?' & recovery':''),fromMenu(driveSettings),'car');
    const minimal=hud.classList.contains('minimal');
    const visibility=item(minimal?'Show controls':'Hide controls','Toolbar and camera · U',()=>{fold();close();});
    const eye=$('fold').firstElementChild.cloneNode(true);
    eye.classList.add('sprite');
    if(!minimal)eye.lastElementChild.remove();
    visibility.prepend(eye);
    const sound=item('Sound',s.sound?'On':'Off',()=>{
      s.sound=audio.enable(!s.sound);if(!s.sound)phone.stopMusic();save();
      gameMenu(section);$('sound-switch').focus();
    },'music',s.sound);
    sound.id='sound-switch';sound.setAttribute('aria-pressed',String(s.sound));
    item('Controls & credits','Keys, gestures and map sources',fromMenu(guide),'map');
  }else{
    const player=el('div','',panel,'menu-player'),pic=el('canvas','',player);
    pic.width=82;pic.height=93;pic.setAttribute('aria-hidden','true');
    pic.getContext('2d').drawImage(portrait(s.outfit,profile.avatar),0,0);
    const info=el('div','',player);
    el('strong',profile.name,info);el('small',s.visits.length+' of '+stops.length+' places visited',info);
    item('Switch profile','Choose another player',()=>{save();location.reload();},'star');
    item('Buy me a coffee','Support Little Borough via UPI',openCoffee,'coffee').setAttribute('aria-haspopup','dialog');
    const link=el('a','Little Borough Classic ↗',panel,'primary');link.href='./classic.html';link.onclick=save;
    el('small','Classic has its own save.',panel);
  }
}
function cameraView(view){
  changeView(s,view);
  city=s.overview?overview:street;
  city.snap();lastUpdate=-1;
}
function lookBehind(active){
  if(active){
    if(!s.drive||rearFrom||s.photo)return;
    rearFrom=driveView(s);s.rearView=true;
    cameraView('chase');
  }else if(rearFrom){
    s.rearView=false;
    cameraView(rearFrom);rearFrom=null;
  }
}
function switchView(view){
  if(room||s.rearView)return;
  const id=typeof view==='string'?view:nextView(s);
  cameraView(id);
  if(s.drive)driveCamera=id;
  if(dialog.open)close();
  save();refresh();
  if(s.dashboard)$('toast').hidden=true;
  else message(viewName(id),1000);
}
function driveTools(){
  sheet('Camera & lights','driving-options');
  const near=el('div','',body,'row'),far=el('div','',body,'row');
  for(const id of ['chase','dashboard','street','overview','aerial']){
    const b=button(viewName(id),()=>switchView(id),['overview','aerial'].includes(id)?far:near);
    b.setAttribute('aria-pressed',String(id===driveView(s)));
  }
  if(!s.passenger){
    const v=s.drive;
    const lamps=el('div','',body,'row'),turns=el('div','',body,'row'),switches=[];
    for(const [part,title,lit] of [
      ['headlights','Headlights',()=>v.headlights],['wipers','Wipers',()=>v.wipers],
      ['left','Signal left',()=>v.indicator<0],['right','Signal right',()=>v.indicator>0],['hazards','Hazards',()=>v.hazards]
    ]){
      if(s.mode==='bike'&&part==='wipers')continue;
      const b=button(title,()=>{accessory(s,part);for(const update of switches)update();},['wipers','headlights'].includes(part)?lamps:turns);
      const update=()=>b.setAttribute('aria-pressed',String(!!lit()));
      switches.push(update);update();
    }
  }
  el('small','Hold C to look back. Drag in Chase or Aerial to look around.');
  button('Resume game',close,body,'gold');
}
function guide(){
  sheet('How to play');
  for(const [title,desc] of [
    ['Move','WASD, arrow keys or the touch pad. Tap a street to walk there. Hold Shift to go faster.'],
    ['Phone','P opens your phone. Save places, call a cab, take a selfie, meet friends or record a film.'],
    ['Drive','B opens rides. Visit Garage to pick a car and paint. W accelerates, S brakes then reverses, A and D steer. Hold Space to slide. F parks. H asks for room. R recovers a stuck vehicle.'],
    ['Ride','Cycle and Auto use road steering. Cycle on paths and Easy auto use walking controls and automatic routes. A bicycle coasts when you stop pedalling. Press H for the bell.'],
    ['Activities','Open Runs for timed drives, taxi trips and quick starts. F picks up or drops off a passenger. Esc opens trip options. Press I to replay a solo drive.'],
    ['Driving views','V cycles Chase, Dashboard, Overview, Aerial and Street. Hold C to look back. Drag the road in Chase or Aerial to look around.'],
    ['Lights','L headlights, J wipers, Q and E signal while moving, X hazards. On touch use Ride → Camera & lights.'],
    ['Buses','Stand by a bus stop and press E, or choose Public bus in Rides. Tap the journey card to get off.'],
    ['Camera','V switches views. In Street view, open the magnifier to rotate or zoom. Use [ and ] to turn, and 0 to reset zoom and rotation. U hides or shows the controls.'],
    ['Explore','Tap a building to find it on the map. Search by name or BNR number. Press E to enter. Inside, F or Floors opens the directory. At Amar choose B for parking and R for the terrace.'],
    ['Around Amar','Find Gate 3 on the map and follow West lane past Biz Bay to the coffee kiosk. Walk east to the rear office entrance. Cross the marked lane to Crosswinds Society (BNR 0248).'],
    ['At home','Open the door to Flat 5B with E. Press F or Home to find an object or arrange furniture. Walk to the picture frame to hang a Gallery photo.'],
    ['Inside the offices','Floors → Explore this floor walks you to a fixture. Use E there. Try a solo carrom game on 4 or the camera drone on 7. Edit a Film clip in B-102 at Biz Bay and show it on Amar floor 6.'],
    ['Film','Open Film on the phone. Drag to fly or track your character. K sets a camera position, Enter plays or pauses the path and R records a clip.'],
    ['Rain and nightlife','Use T to set the time or enable the monsoon forecast. Try the night food trucks under Restaurants and check Messages to plan a meetup.'],
    ['Eating out','Choose Food on the map or Street food in your passport. Walk up to the entrance, press E or tap the prompt and pick a dish.'],
    ['Navigate','Use M to search, drop a pin or find saved places. Fit shows your whole route. Tap the destination for trip options or the square to stop guidance. Choose Take taxi to ride along public streets.'],
    ['Pink Line','Press L or tap Metro. Choose a stop and travel to the boarding gate by your current ride or taxi. The train boards automatically. Use V to change windows, Esc for stops or an early exit. Reloading puts you at the last station.'],
    ['Shortcuts','B changes ride · R starts a run · C takes photos · T changes the time · Esc opens the menu.'],
    ['About this world','Explore Baner from Amar Paradigm to Baner Gaon, the hill and the Ramnadi crossing. Streets and footprints follow open map data. Some heights come from mapped floors, others from satellite estimates or artwork. Shop tenants, interiors and traffic can differ from today.']
  ]){el('h3',title);el('p',desc);}
  const a=el('a','© OpenStreetMap contributors · ODbL 1.0 · '+map.date,body,'credit');
  a.href='https://www.openstreetmap.org/copyright';a.target='_blank';a.rel='noopener';
  const heights=el('a','Google Research Open Buildings Temporal v1 · ODbL 1.0 · Contains modified Copernicus Sentinel data 2023',body,'credit');
  heights.href='https://sites.research.google/gr/open-buildings/temporal/';heights.target='_blank';heights.rel='noopener';
  const infill=el('a','Microsoft Global ML Building Footprints · CDLA Permissive 2.0',body,'credit');
  infill.href='https://github.com/microsoft/GlobalMLBuildingFootprints';infill.target='_blank';infill.rel='noopener';
  const licence=el('a','Download the CDLA agreement',body,'credit');
  licence.href=assetURL('./CDLA-Permissive-2.0.txt',import.meta.url);licence.download='CDLA-Permissive-2.0.txt';
  const data=el('a','Download the adapted map database',body,'credit');
  data.href=assetURL('./baner.json',import.meta.url);data.download='baner.json';
  el('h3','Terrain');
  el('p',terrain.source+' '+terrain.notice);
  const terms=el('a','Copernicus WorldDEM-30 licence',body,'credit');
  terms.href=terrain.licence;terms.target='_blank';terms.rel='noopener';
}
function fold(){
  const minimal=hud.classList.toggle('minimal'),button=$('fold');
  const label=minimal?'Show controls':'Hide controls';
  button.setAttribute('aria-pressed',String(minimal));
  button.setAttribute('aria-label',label);button.title=label+' (U)';
  lens(false);
}
function lens(open){
  $('lens-tools').setAttribute('aria-expanded',String(open));
}
function resetCamera(){
  if(room||s.dashboard||onRail(s))return;
  s.zoom=1;s.lookAngle=0;setBearing(0);updateLens(s,0);city.snap();city.draw(s,0);refresh();save();
}
function zoom(factor){
  if(studio.replaying())return;
  if(room||s.dashboard||onRail(s))return;
  if(s.lens){studio.zoom(factor);return;}
  s.zoom=clamp(Math.round(s.zoom*factor*100)/100,.65,1.6);lastUpdate=-1;
}
function turn(step){
  if(room||s.overview||s.dashboard)return;
  if(s.chase||s.aerial){s.lookAngle=step*Math.PI/2;s.draggingView=true;updateLens(s,0);s.draggingView=false;}
  else turnStreet(step);
  city.draw(s,0);atlas.mini();routeStatus();
}
function photo(value){studio.photo(value);}
function snap(){studio.snap(true);}
function taste(place,kind){
  s.tasting={kind,start:s.t};
  const key='order:'+place.id;
  s.regulars[key]=(s.regulars[key]||0)+1;
  const first=!s.tasted.includes(place.id);
  if(first){s.tasted.push(place.id);save();}
  const group=place.menu?restaurants:counters;
  audio.play(first?'pickup':'bell');
  message((s.regulars[key]>1?'“Good to see you again!” · ':'')+place.name+' · '+tastedCount(group)+' / '+group.length+' tasted');
  refresh();
}
function order(place){
  sheet(place.name,'dining');
  el('small',s.regulars['order:'+place.id]?'Welcome back! The usual today?':place.subtitle);
  const details=guideApp.spot(place);
  if(details)button(details.menuUrl?'Real menu & details':'View in Baner guide',()=>guideApp.open({id:details.id}),body,'gold');
  for(const [name,kind] of place.menu){
    const meal=option(name,'Taste here',()=>{close();taste(place,kind);});
    const art=document.createElement('canvas');
    art.width=64;art.height=44;art.setAttribute('aria-hidden','true');
    drawDish(art.getContext('2d'),kind);
    meal.prepend(art);
  }
  if(place===active)button('Go inside',()=>{close();enter(place);});
}
function interact(){
  if(s.activity){
    const action=driveAction(s);
    if(action==='boarded'){
      audio.play('door');refresh();message('Passenger aboard · Follow the gold line');
    }else if(action==='finish')finishDrive();
    else trip();
    return;
  }
  if(s.taxi||s.metro||s.bus||s.destination&&!s.drive&&!run){trip();return;}
  if(run){boost();return;}
  if(s.drive){
    const walk=s.driveTarget?.near&&s.destination;
    park(true);save();refresh();audio.play('door');
    if(walk)travel(walk);
    return;
  }
  if(room){
    const result=room.interact();
    if(result==='exit'){outdoor(room.exitDoor);audio.play('door');}
    else if(result)message(result);
    refresh();
    return;
  }
  if(atGate()){openMetro();return;}
  if(s.tasting)return;
  const local=s.neighborhood.near();
  if(local){local.use();return;}
  const counter=nearbyCounter();
  if(counter){
    if(counter.menu)order(counter);
    else taste(counter,counter.food[1]);
    return;
  }
  if(active){enter(active);return;}
  const stop=buses.near(...pos());
  if(stop)busPlanner(stop);
  else{
    const spot=guideApp.near(pos());
    if(spot)guideApp.open({spot});
  }
}
function roomMenu(title,items){
  sheet(title);
  for(const {label,detail,run,selected} of items){
    option(label,detail||'',()=>{
      close();
      const result=run();
      if(typeof result==='string'&&result)message(result);
      refresh();
    },selected);
  }
}
function directory(){
  if(room?.menu){room.menu();return;}
  if(!room||room.floors<2)return;
  sheet('Choose a floor','directory');
  if(room.guide)option('Explore this floor',room.entry?.label&&room.floor===0?'Arrived at '+room.entry.label+' · Walk to a door, stairs or fixture':room.name,child('floors',directory,room.guide));
  const grid=el('div','',body,'floor-list');
  room.destinations.forEach((name,i)=>{
    const level=name.match(/^([0-9]+|B|R|G) · (.+)$/);
    const b=button('',()=>{
      const label=room.goTo(i);close();message(label||name);audio.play('lift-arrive');refresh();
    },grid,i===room.floor?'selected':'');
    if(level)el('span',level[1],b,'level');
    el('span',level?.[2]||name,b);
    b.setAttribute('aria-label',name);
    b.setAttribute('aria-current',i===room.floor?'true':'false');
  });
  const stop=byId(s.roomId);
  if(guideApp.spot(stop))button('View in Baner guide',()=>guideApp.open({spot:stop}));
}
let enterRoom;
async function enter(stop){
  if(stop.kind==='metro'){openMetro(stop.station);return;}
  if(stop.kind==='sports'){challenges();return;}
  if(stop.kind==='outlook'){photo(true);return;}
  if(stop.kind==='junction'){openMap(stop);return;}
  if(!enterRoom){
    sheet(stop.name);
    const status=el('p','Opening the door…');
    try{
      ({enterRoom}=await import(assetURL('./baner-rooms.js',import.meta.url)));
    }catch{
      if(dialog.open&&status.isConnected){
        status.textContent='The room could not load. Reload to try again from here.';
        button('Reload',()=>{save();location.reload();},body,'gold');
      }
      return;
    }
    if(!dialog.open||!status.isConnected)return;
    close();
  }
  room=enterRoom(stop,canvas,map,{
    ...ui,state:s,profileName:profile.name,entry:entryAt(stop,pos()),play:key=>audio.play(key),menu:roomMenu,balconyLane,
    flat:s.interiors.flat,switches:s.interiors.fixtures[stop.id]??={},bearing:compassBearing(),
    photo:studio.photos.photo,choosePhoto:studio.photos.choose,photos:studio.photos,studio,audio,dialog
  });
  if(!room){openMap(stop);return;}
  s.roomId=stop.id;s.regulars[stop.id]=(s.regulars[stop.id]||0)+1;
  cancelRoute();release();audio.play('door');refresh();save();
}
function plan(course){
  const stops=course.ids.map(byId);
  let length=0;
  for(let i=1;i<stops.length;i++){
    const start=stops[i-1].approach;
    length+=routeLength(start,paths.route(start,stops[i].approach));
  }
  return length;
}
const activityChoices=driveMenu(game,driveRoutes,{challenge:challengeDrive,free:route=>challengeDrive(route,null,true),
  legacy:boostRuns,car:driveSettings,controls:driveSettings,weather});
function challenges(){
  if(s.activity||run||s.taxi||s.metro||s.bus||s.passenger){trip();return;}
  activityChoices();
}
function challengeDrive(course,startAt=null,free=false,origin=null){
  if(!course||s.activity||run||s.taxi||s.metro||s.bus||s.passenger||s.photo||s.guestOutfit){
    message('Finish the current trip before starting a drive.');return false;
  }
  if(room)outdoor();
  park();cancelRoute();
  const old=pos(),back=origin||old,[x,y,fx,fy]=course.start;
  const before={...s.player},mode=s.mode;
  walkingView=driveView(s);
  Object.assign(s.player,{x,y,fx,fy});
  updateTraffic(s);
  if(!driving.enter(s,'car',false,!!course.pickup)){
    Object.assign(s.player,before);s.mode=mode;updateTraffic(s);
    message('Start is blocked. Try again after traffic clears.');return false;
  }
  if(!free){
    const a=startDrive(s,course,back,startAt);
    if(a.startAt!=null){
      a.countdown=Math.max(0,Math.ceil((a.startAt-performance.now())/1000));
      s.drive.door=0;
    }
    if(!a.taxi)friends.startRun(course);
  }
  instruments(s);cameraView(driveCamera);close();release();refresh();save();
  audio.play('go');
  if(free)message('Free drive · '+locationName);
  else if(course.pickup)message('Brake at the pickup · Press F or tap Pick up');
  else if(startAt==null)message('Accelerate to start · Follow the gold gates');
  return true;
}
function returnFromDrive(where){
  park();cancelRoute();put(where);close();save();refresh();
}
function activityMenu(){
  const {course,returnPos}=s.activity;
  tripOptions(game,{resume:close,views:child('trip',trip,driveTools),cancel:()=>returnFromDrive(returnPos),
    restart:()=>{cancelRoute();challengeDrive(course,null,false,returnPos);}});
}
function finishDrive(){
  const {course,returnPos,taxi}=s.activity,result=saveResult(s);
  if(!taxi)friends.finishRun(course,result.elapsed);
  cancelRoute();save();refresh();audio.play('finish');
  const fares=driveRoutes.fares;
  driveResults(game,course,result,{again:()=>challengeDrive(taxi?fares[(fares.indexOf(course)+1)%fares.length]:course,null,false,returnPos),
    back:()=>returnFromDrive(returnPos),replay:!game.online()&&studio.replayLength?.()?()=>studio.replay():null});
}
function boostRuns(){
  sheet('Boost runs');
  el('p','Follow the route. Hit Boost as the needle crosses the gold stripe to cut your time. Each run returns you to where you started.');
  for(const course of rides){
    const dist=plan(course),best=s.best[course.name];
    option(course.name,modes[course.mode]+' · '+metres(dist)+(best?' · Best '+duration(best):''),()=>start(course),false,'flag');
  }
}
function start(course){
  if(room)outdoor();
  park();close();friends.startRun(course);
  run={course,index:1,elapsed:0,returnPos:pos(),returnMode:s.mode,until:0,cooldown:0,hits:0};
  s.mode=course.mode;put(byId(course.ids[0]).approach);
  if(!travel(byId(course.ids[1]))){end(false);return;}
  audio.play('go');message('Hit Boost in the gold zone',1700);
}
const phase=()=>run.elapsed/2.8%1;
function boost(){
  if(!run||run.elapsed<run.cooldown)return;
  if(Math.abs(phase()-.68)<.127){
    run.hits++;run.until=run.elapsed+2.7;run.cooldown=run.elapsed+1.8;audio.play('dash');
  }else{run.cooldown=run.elapsed+.8;audio.play('step');}
}
function end(finish){
  const {course,elapsed,returnPos,returnMode,hits}=run;
  run=null;s.mode=returnMode;cancelRoute();put(returnPos);close();
  if(finish){
    friends.finishRun(course,elapsed,hits);
    const best=s.best[course.name];
    const record=!best||elapsed<best;
    if(record)s.best[course.name]=elapsed;
    sheet(record?'Personal best!':'Finished');
    el('h3',course.name+' · '+duration(elapsed));
    el('p',hits+' boosts · Best '+duration(s.best[course.name]));
    button('Run again',()=>start(course),body,'gold');button('Back to Baner',close);
    audio.play('finish');
  }
  save();refresh();
}
function trip(){
  if(s.passenger){friends.open();return;}
  if(s.bus){buses.trip(s,ui);return;}
  if(s.metro){railTrip();return;}
  if(!s.destination)return;
  if(s.activity){activityMenu();return;}
  sheet(run?run.course.name:s.destination.name,'journey-panel');
  const {left,done,status}=legInfo(s.destination);
  const row=el('div','',body,'trip-summary');
  el('span','',row).dataset.tool=run?'flag':s.taxi?'taxi':s.mode;
  drawTools(row);
  const info=el('div','',row);
  el('small',status,info);
  el('strong',metres(left)+' remaining',info);
  const bar=el('div','',row,'trip-distance');
  el('i','',bar).style.width=done+'%';
  button('Resume',close,body,'gold');
  if(s.driveTarget?.near)button('Park and walk',()=>{close();interact();});
  if(!run)button('View on map',child('trip',trip,()=>openMap(s.destination)));
  button(run?'End run':s.taxi?'End taxi ride':'Stop route',()=>{
    if(run){end(false);return;}
    cancelRoute();close();save();refresh();
  },body,'cancel-trip');
}
function arrive(){
  if(s.metro?.phase==='access'){boardMetro(s.metro.from,s.metro.to);return;}
  const arrived=s.destination;
  if(arrived&&!run)save();
  cancelRoute();refresh();
  if(run){
    const next=run.course.ids[++run.index];
    if(!next)end(true);
    else if(travel(byId(next)))audio.play('bell');
    else end(false);
  }else if(arrived){message(arrived.name);audio.play('bell');guideApp.arrived(arrived);}
}

function followRoad(){
  if(!s.driveTarget)return;
  const event=followGPS(s,atlas.cab);
  if(event==='arrived')arrive();
  if(event==='park')message('Park here to walk to '+s.destination.name);
  if(event==='rerouted')message('GPS · Route updated',1100);
}
function advance(dt,realDt=dt){
  s.t+=dt;
  if(s.parkedCar&&s.t-s.parkedCar.at>=1)s.parkedCar=null;
  advanceWeather(s,dt,studio.clockDelta(realDt));
  s.neighborhood.step(dt);
  if(onRail(s)){
    const phase=s.metro.phase;
    const end=advanceMetro(s,dt,kind=>audio.play(kind));
    if(end)alight(end);
    else if(phase!==s.metro.phase)refresh();
    return;
  }
  s.railTime+=dt;
  if(s.drive&&!s.passenger)updateTraffic(s);
  if(studio.drone()&&!s.taxi){
    if(s.drive)driving.step(s,dt,0,0,true);
    s.moving=false;return;
  }
  const held=(a,b)=>Number(keys.has(a)||keys.has(b)||taps.has(a)||taps.has(b));
  const direction=room||s.overview?screenDirection:streetDirection;
  const horizontal=clamp(held('d','arrowright')-held('a','arrowleft')+stick[0],-1,1);
  const vertical=clamp(held('s','arrowdown')-held('w','arrowup')+stick[1],-1,1);
  taps.clear();
  const [x,y]=direction(horizontal,vertical);
  const fast=sprint||keys.has('shift');
  s.sprinting=!!(fast&&!s.taxi&&!run);
  if(s.tasting&&(x||y||s.mode!=='walk'||s.destination||room||s.t-s.tasting.start>=3))s.tasting=null;
  if(room){room.tick(dt,x,y,fast);return;}
  if(s.passenger)return;
  if(s.bus){
    if(buses.step(s,dt)){city.snap();refresh();save();message('Bus stop · You have arrived');audio.play('door');}
    return;
  }
  if(s.drive){
    const previous=s.drive.impact;
    if(s.activity?.countdown){
      advanceDrive(s,0,performance.now());
      if(s.activity.countdown)return;
      audio.play('go');message('Go!',650);
    }
    const touch=pedals.read(keys.has(' ')||vertical>0);
    const gas=touch.gas<0||vertical>0?-1:Math.max(-vertical,touch.gas);
    driving.step(s,dt,clamp(horizontal+touch.steer,-1,1),gas,touch.brake||keys.has(' ')||sprint);
    const hit=s.drive.impact;
    if(hit&&hit!==previous){
      if(hit.strength>.26)audio.play('impact');
      if(!s.reduced&&hit.strength>.38){
        const d=hit.strength*3;
        canvas.animate([{translate:'0 0'},{translate:d+'px '+d+'px'},{translate:-d+'px 0'},{translate:'0 0'}],160);
      }
    }
    if(s.activity){
      const event=advanceDrive(s,dt,performance.now());
      if(event==='finish')finishDrive();
      else if(event==='gate'&&!s.activity.taxi)audio.play('pickup');
    }else followRoad();
    return;
  }
  if(s.taxi){
    const phase=s.taxi.phase,step=s.step;
    if(advanceTaxi(s,dt))arrive();
    else if(s.taxi.phase!==phase){
      if(['boarding','alighting'].includes(s.taxi.phase))audio.play('door');
      refresh();
    }else if(Math.floor(s.step/Math.PI)!==Math.floor(step/Math.PI))audio.play('step');
    if(s.sound&&(!s.taxi||['pickup','dropoff'].includes(s.taxi.phase)))audio.ambient(s.t,'court',locationName,s.night<.4);
    return;
  }
  if(run){
    run.elapsed+=dt;
    const fill=$('meter');
    fill.style.setProperty('--needle',phase()*100+'%');
    fill.classList.toggle('won',run.until>run.elapsed);fill.classList.toggle('cool',run.cooldown>run.elapsed);
  }
  const manual=!run&&(x||y);
  if(manual&&(s.route.length||s.destination||s.taxi||s.metro))cancelRoute();
  const p=s.player;
  const speed=travelSpeed(s.mode);
  let left=dt*speed*(run?run.until>run.elapsed?1.95:1:fast?1.55:1),moved=0;
  // A frame can have a fraction of a millimetre left after a full stride.
  // End that frame before the collision threshold can cancel a clear route.
  while(left>gameLength(.0001)&&(manual||s.route.length)){
    let dx=x,dy=y,len=1;
    if(!manual){
      dx=s.route[0][0]-p.x;dy=s.route[0][1]-p.y;len=Math.hypot(dx,dy);
      if(len<.005){s.route.shift();if(!s.route.length)arrive();if(onRail(s))return;continue;}
      dx/=len;dy/=len;
    }
    // Spend each stride in game units. Collisions and waypoints use map metres.
    const step=Math.min(left,gameLength(Math.min(len,.45)));
    const delta=mapLength(step);
    p.fx=dx;p.fy=dy;
    const dist=moveActor(p,dx*delta,dy*delta,paths.canWalk);
    moved+=gameLength(dist);left-=step;
    if(dist<.0001){
      if(!manual){
        if(run)end(false);else cancelRoute();
        message('This path is blocked. Choose another street.');
      }else if(!paths.region.contains(p.x,p.y,-1))message('Edge of the Baner district',900);
      break;
    }
  }
  s.moving=moved>.01;
  const stride=moved*1.9;
  if(s.mode==='walk'&&Math.floor((s.step+stride)/Math.PI)!==Math.floor(s.step/Math.PI))audio.play('step');
  s.step+=stride;
  if(s.sound)audio.ambient(s.t,'court',locationName,s.night<.4);
}
function frame(now){
  const realDt=Math.max(0,Math.min(.1,(now-lastFrame)/1000));lastFrame=now;
  if(studio.replaying()){
    if(!document.hidden)studio.renderReplay(realDt,street,overview.grid);
    requestAnimationFrame(frame);return;
  }
  const dt=studio.delta(realDt);
  friends.tick(now,realDt);
  if(!dialog.open&&!guideApp.active&&!document.hidden){
    if(friends.realtime)friends.advance(realDt,advance);
    else advance(dt,realDt);
    studio.track(realDt);
    if(s.drive){
      instruments(s);updateLens(s,dt);
      if(s.dashboard){
        const {x,y}=s.player;
        if(!mirrorCell||Math.hypot(x-mirrorCell.x,y-mirrorCell.y)>12){
          mirrorCell={x,y};
          const mirror=nearby(overview.grid,{left:x-78,right:x+78,top:y-78,bottom:y+78});
          s.mirrorRoads=mirror.roads;s.mirrorBuildings=mirror.buildings;
        }
      }
    }
    if(onRail(s)){street.windowView(s);drawCarriage(canvas,s);}
    else if(room)room.draw(canvas,s);
    else city.draw(s,dt);
    if(s.dashboard)drawDashboard(canvas,s);
    studio.compose();friends.afterDraw();
    if(s.t-lastUpdate>.12){lastUpdate=s.t;refresh();}
    if(s.t-lastSave>4){lastSave=s.t;save();}
  }
  if(room?.balconyOpen!==undefined)s.windowGain=room.balconyOpen?.55:.045;
  else s.windowGain=undefined;
  audio.street((!room||s.windowGain!==undefined)&&!dialog.open&&!guideApp.active&&!document.hidden?s:null,overview.grid);
  requestAnimationFrame(frame);
}
// Use exactly the same depth and sign tests for a pointer label and a tap.
function pickStreet(x,y){
  const mark=s.gateHits?.find(({a,b})=>Math.hypot(x*canvas.width-a,y*canvas.height-b)<14);
  if(mark)return {name:mark.station.name,open:()=>openMetro(mark.station)};
  const id=city.signAt?.(x,y);
  if(id)return {name:guideApp.spot({id})?.name||'View place',open:()=>guideApp.open({id})};
  const b=city.buildingAt(x,y);
  if(!b)return;
  const station=pins.find(p=>p.key===b.id);
  if(station)return {name:station.name,open:()=>openMetro(station.station)};
  const name=city.storefront?.(x,y);
  const stop=stops.find(p=>p.key===b.id||b.landmark===p.id);
  const tenant=name&&places.find(p=>p.name===name&&(p.key===b.id||b.shops?.some(shop=>shop.id===p.key)||guideApp.spot(p)?.key===b.id));
  const spot=tenant||stop||places.find(p=>p.key===b.id&&p.approach)||{
    name:b.name||b.shops?.[0]?.name||'Building',
    subtitle:b.kind==='yes'?'Baner':b.kind.replaceAll('_',' '),pos:[b.x,b.y],key:b.id
  };
  const nearby=Math.hypot(b.x-17.9,b.y+40.6)<800;
  const label=name||spot.name;
  if(spot===stop&&active===stop&&(!nearby?(!name||name===stop.name):!s.overview&&!name)){
    return {name:$('action').title||label,open:interact};
  }
  if(nearby)return {name:label,open:()=>guideApp.open({building:spot,spot:{...spot,key:b.id,name:label}})};
  if(spot.menu&&nearbyCounter()===spot)return {name:label,open:interact};
  return {name:label,open:()=>openMap(spot)};
}
function pointAt(x,y){
  if(s.photo||s.taxi||s.metro||s.bus||s.passenger||run)return;
  return room?room.describe?.(x,y):pickStreet(x,y)?.name;
}
function tap(x,y){
  if(s.activity||s.taxi||s.metro||s.bus||s.passenger){trip();return;}
  if(room){room.tap(x,y);return;}
  if(run){boost();return;}
  const picked=pickStreet(x,y);
  if(picked){picked.open();return;}
  const goal=city.screen(x,y);
  if(!goal)return;
  if(!paths.region.contains(...goal)){message('Edge of the Baner district');return;}
  const gate=pins.find(p=>distance(goal,p.approach)<4);
  if(gate){openMetro(gate.station);return;}
  const marker=stops.find(p=>distance(goal,p.approach)<4);
  if(marker){travel(marker);return;}
  const gateStop=stops.find(p=>p.gates?.some(g=>distance(goal,g.approach)<4));
  if(gateStop){
    const gate=entryAt(gateStop,goal);
    travel({...gateStop,approach:gate.approach,name:gateStop.name+' · '+gate.label});return;
  }
  if(s.drive){travel({name:'Dropped pin',pos:goal,approach:goal,roadPin:true});return;}
  const path=paths.route(pos(),goal);
  if(!path.length){message('Tap a clear section of street.');return;}
  cancelRoute();s.route=path;
}
function setControls(){
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
  drawTools($('bar'));
  if(matchMedia('(pointer:coarse)').matches)$('tip').textContent='Tap the ground to walk';
  document.addEventListener('pointerdown',()=>audio.enable(s.sound),{once:true});
  document.addEventListener('keydown',()=>audio.enable(s.sound),{once:true});
  $('district').onclick=$('radar').onclick=$('map').onclick=()=>openMap();
  $('fold').onclick=fold;
  $('stop-route').onclick=()=>{
    if(s.activity||s.taxi||s.bus||s.metro||s.passenger||run)return;
    cancelRoute();save();refresh();message('Route stopped',1100);canvas.focus({preventScroll:true});
  };
  const lensButton=$('lens-tools');
  lensButton.onclick=()=>lens(lensButton.getAttribute('aria-expanded')!=='true');
  $('reset-view').onclick=resetCamera;
  document.addEventListener('pointerdown',e=>{
    if(!$('zoom').contains(e.target)&&lensButton.getAttribute('aria-expanded')==='true'){
      lens(false);
      if(e.target===canvas)e.stopPropagation();
    }
    $('point-label').hidden=true;
  },true);
  const radar=$('radar').querySelector('canvas');
  new ResizeObserver(()=>{
    const w=radar.clientWidth,h=radar.clientHeight;
    if(w&&h&&(radar.width!==2*w||radar.height!==2*h)){
      radar.width=2*w;radar.height=2*h;atlas.mini();
    }
  }).observe(radar);
  // Keep the keyboard brake on the game after a mouse switches cameras.
  hud.addEventListener('click',e=>{
    if(e.detail>0&&!dialog.open&&!guideApp.active&&!s.photo)canvas.focus({preventScroll:true});
  });
  $('ride').onclick=getRide;$('trails').onclick=challenges;$('trip').onclick=trip;
  $('rail-phone').append($('phone').firstElementChild.cloneNode(true));
  $('phone').onclick=$('rail-phone').onclick=phone.open;
  $('drive-view').onclick=switchView;
  $('view-mode').onclick=switchView;
  $('directory').onclick=directory;
  $('rail-symbol').innerHTML=trainIcon;
  $('metro').onclick=()=>openMetro();
  $('rail-view').onclick=railView;
  $('rail-rate').onclick=()=>{s.metro.rate=({1:3,3:6,6:1})[s.metro.rate];refresh();};
  $('rail-status').onclick=$('rail-trip').onclick=trip;
  $('rail-photo').onclick=()=>photo(true);
  $('photo').onclick=()=>photo(true);$('return').onclick=()=>photo(false);$('snap').onclick=snap;
  $('action').onclick=interact;$('leave').onclick=()=>room?.atExit?interact():outdoor();
  $('floors').onclick=()=>{message(room.nextFloor());audio.play('lift-arrive');refresh();};
  $('clock').onclick=weather;$('menu').onclick=menu;$('close').onclick=close;
  dialog.oncancel=e=>{e.preventDefault();if(parentView)parentView.show();else close();};
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const {top,left,right,bottom}=dialog.getBoundingClientRect();
    if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)close();
  };
  $('plus').onclick=()=>zoom(1.15);$('minus').onclick=()=>zoom(1/1.15);
  $('turn-left').onclick=()=>turn(-1);$('turn-right').onclick=()=>turn(1);
  const pad=$('pad');
  function direction(e){
    const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const len=Math.max(25,Math.hypot(x,y));stick=[x/len,y/len];
    pad.firstElementChild.style.transform='translate('+stick[0]*25+'px,'+stick[1]*25+'px)';
  }
  const fast=$('sprint');
  let steering,accelerator;
  const neutral=()=>{steering=null;stick=[0,0];pad.firstElementChild.style.transform='';};
  const hold=pressed=>{sprint=pressed;fast.classList.toggle('pressing',pressed);};
  pad.onpointerdown=e=>{
    if(e.button!==0||steering!=null)return;
    steering=e.pointerId;pad.setPointerCapture(steering);direction(e);
  };
  pad.onpointermove=e=>{if(steering===e.pointerId)direction(e);};
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(steering===e.pointerId)neutral();};
  fast.onpointerdown=e=>{
    if(e.button!==0||accelerator!=null)return;
    accelerator=e.pointerId;fast.setPointerCapture(accelerator);hold(true);
  };
  fast.onpointerup=fast.onpointercancel=fast.onlostpointercapture=e=>{
    if(accelerator===e.pointerId){accelerator=null;hold(false);}
  };
  fast.onkeydown=e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();hold(true);}
  };
  fast.onkeyup=e=>{if(e.key===' '||e.key==='Enter')hold(false);};
  fast.onblur=()=>{if(accelerator==null)hold(false);};
  fast.onclick=e=>{if(e.detail===0)hold(!sprint);};
  const clearPoint=pointLabels(canvas,$('point-label'),pointAt);
  const cancelTap=bindSurface(canvas,{
    slop:9,start:()=>{canvas.focus({preventScroll:true});return s.lookAngle||0;},
    pan:(angle,x)=>{
      if(!(s.chase||s.aerial)||s.photo||s.rearView)return;
      s.draggingView=true;
      s.lookAngle=clamp(angle-x*5/canvas.clientWidth,-Math.PI,Math.PI);
    },
    zoom:inside=>zoom(inside?1.1:.91),
    tap:(x,y,r)=>{if(!s.photo&&!dialog.open&&!guideApp.active)tap(x/r.width,y/r.height);}
  });
  canvas.addEventListener('lostpointercapture',()=>{s.draggingView=false;});
  resetInput=()=>{
    cancelTap();clearPoint();neutral();accelerator=null;hold(false);lens(false);
  };
  window.addEventListener('keydown',e=>{
    if(guideApp.active||e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(dialog.open){
      if(k==='p'&&!e.repeat&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&dialog.classList.contains('handset')){e.preventDefault();close();}
      return;
    }
    if(s.photo){
      studio.key(e,k);
      return;
    }
    if(e.defaultPrevented||k===' '&&e.target.tagName==='BUTTON')return;
    if(onRail(s)){
      if(e.repeat)return;
      if(['escape','m','l','b','r','e'].includes(k)){e.preventDefault();trip();}
      else if(k==='p')phone.open();
      else if(k==='v'||k==='['||k===']')railView();
      else if(k==='c')photo(true);
      return;
    }
    if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d','shift',' '].includes(k)){e.preventDefault();keys.add(k);}
    if(!e.repeat&&friends.realtime&&['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'].includes(k))taps.add(k);
    if(e.repeat)return;
    if(s.drive){
      if(k==='i'&&!s.passenger&&!run&&!s.roomId&&!s.activity){e.preventDefault();studio.replay();return;}
      if(k==='c'){e.preventDefault();lookBehind(true);return;}
      if(k==='f'&&!s.passenger){interact();return;}
      const part={q:'left',e:'right',l:'headlights',j:'wipers',x:'hazards'}[k];
      if(part&&!s.passenger&&(k!=='e'||Math.abs(s.drive.speed)>.3)){
        e.preventDefault();accessory(s,part);
        const v=s.drive;
        if(k==='l'||k==='j')message((k==='l'?'Headlights':'Wipers')+(v[part]?' on':' off'),900);
        else message(v.hazards?'Hazard lights':v.indicator<0?'← Left indicator':v.indicator?'Right indicator →':'Indicators off',850);
        return;
      }
    }
    if(k==='escape'){
      // The same key would otherwise immediately cancel the newly opened dialog.
      e.preventDefault();
      if(lensButton.getAttribute('aria-expanded')==='true')lens(false);
      else if(run||s.destination)trip();else menu();
    }
    else if(k==='['||k===']')turn(k==='['?-1:1);
    else if(k==='m')openMap();
    else if(k==='g'&&!run&&!s.activity)guideApp.open();
    else if(k==='l'&&!room)openMetro();
    else if(k==='v'&&!room)switchView();
    else if(k==='e'||(k===' '&&!s.drive))interact();
    else if(k==='p'&&!run&&!s.activity)phone.open();
    else if(k==='h'&&s.drive&&!s.passenger)s.hornAt=s.t;
    else if(k==='f'&&room)directory();
    else if(k==='b')getRide();
    else if(k==='r'&&s.drive)recoverVehicle();
    else if(k==='r'&&!room)challenges();
    else if(k==='c'&&!run)photo(true);
    else if(k==='t'&&!s.activity)weather();
    else if(k==='u')fold();
    else if(k==='0')resetCamera();
    else if(k==='+'||k==='=')zoom(1.15);
    else if(k==='-')zoom(1/1.15);
  });
  window.addEventListener('keyup',e=>{
    const k=e.key.toLowerCase();keys.delete(k);
    if(k==='c')lookBehind(false);
  });
  window.addEventListener('blur',release);
  for(const event of ['pagehide','borough:before-update'])window.addEventListener(event,save);
  document.addEventListener('visibilitychange',()=>{release();if(document.hidden){studio.stopRecording();room?.dispose?.();audio.street(null);save();}});
}
setControls();advance(0);refresh();city.draw(s,0);$('loading').remove();
canvas.focus({preventScroll:true});requestAnimationFrame(frame);
guideApp.connect(game);
if(friends.invited)friends.open();
// Local movement is ready immediately. A route request can finish any
// outstanding network preparation synchronously, even on browsers without idle callbacks.
if(window.requestIdleCallback){
  requestIdleCallback(function prepareRoutes(deadline){
    if(!paths.warmup(deadline))requestIdleCallback(prepareRoutes);
  });
}
