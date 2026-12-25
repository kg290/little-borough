import {assetURL} from './asset-url.js';
import {unpackMap} from './baner-data.js';
import {moveActor,screenDirection} from './world.js';
import {createSoundscape} from './audio.js';
import {createBanerSound} from './baner-sound.js';
import {icon} from './play-art.js';
import {drawTools,paintClock} from './baner-hud.js';
import {makeStops,placesForMap,nearestDining,prepareDiningBlock,streetName,areaName,metres,distance,routeLength,rides,clamp,travelSpeed,gameLength,mapLength,entryAt} from './baner-world.js';
import {drawDish} from './baner-dishes.js';
import {createPaths} from './baner-path.js';
import {perimeter} from './baner-forecourt.js';
import {balconyLane} from './baner-balcony.js';
import {boardRoute,advanceTaxi,taxiLabels} from './baner-trip.js';
import {cityRenderer} from './baner-render.js';
import {streetRenderer} from './baner-street.js';
import {streetDirection,turnStreet,drivingBearing,setBearing,viewTurn,compassBearing} from './baner-camera.js';
import {createDriving,drawDashboard,congestion} from './baner-driving.js';
import {createBusService} from './baner-bus.js';
import {advanceWeather} from './baner-weather.js';
import {createNeighborhood,workBarriers,vendingBays} from './baner-neighborhood.js';
import {prepareShelters} from './baner-shelters.js';
import {createPhone} from './baner-phone.js';
import {createStudio} from './baner-studio.js';
import {restoreInteriors,streetExit} from './baner-interiors.js';
import {createFriends} from './baner-friends.js';
import {chooseProfile} from './baner-welcome.js';
import {profileStorage} from './baner-profiles.js';
import {swatches} from './baner-car-meet.js';
import {assignShopfronts} from './baner-buildings.js';
import {prepareFrontages} from './baner-frontages.js';
import {prepareInfill} from './baner-neighbour-infill.js';
import {prepareVeerbhadra} from './baner-neighbour-veerbhadra.js';
import {prepareWorks} from './baner-neighbour-works.js';
import {preparePlots} from './baner-neighbour-plots.js';
import {createAtlas} from './baner-atlas.js';
import {streetTemplate} from './baner-life.js';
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
$('buy-coffee').insertAdjacentHTML('afterbegin',icon('coffee'));
$('buy-coffee').onclick=openCoffee;
const choosing=chooseProfile();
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
const profile=await choosing;
const storage=profileStorage(profile,'little-borough.baner.v1');
let saved;
try{saved=JSON.parse(localStorage.getItem(storage));}catch{}
const restored=paths.restore(saved?.pos),valid=!!restored;
const [x,y]=restored||stops[0].approach;
const modes={walk:'Walk',bike:'Cycle',auto:'Auto',car:'Car',scooter:'Scooter',motorcycle:'Motorbike'};
const traffic=createTraffic(map.roads,streetTemplate,map.places,works.zones);
const driving=createDriving(map,paths,traffic,works.blocked);
const buses=createBusService(map,paths,traffic);
const s={
  interiors:restoreInteriors(saved?.interiors),
  traffic,railTime:0,metro:null,stations:pins,diversions:works.zones,
  wet:saved?.rain?.35:0,dynamicWeather:!!saved?.dynamicWeather,regulars:{...saved?.regulars},
  peers:[],drive:null,dashboard:false,bus:null,roomId:null,passenger:null,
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
const keys=new Set();
let stick=[0,0],sprint=false,room=null,active=null,run=null,toastTimer,locationName='',lastFrame=0,lastUpdate=-1,lastSave=0;
const planMetro=railPlanner(s,service,paths,pins,{sheet,body,el,button,start:startMetro,map:openMap,cab:(a,b)=>atlas.cab(a,b)});
const rail={pins,plan:openMetro,nearest:service.nearest,poly:service.journey(0,pins.length-1,0).poly};
const atlas=createAtlas(map,s,places,paths,travel,close,overview.grid,rail);
const byId=id=>stops.find(p=>p.id===id);
const duration=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10)%10;
const message=(str,ms=2300)=>{
  clearTimeout(toastTimer);$('toast').textContent=str;$('toast').hidden=false;
  toastTimer=setTimeout(()=>$('toast').hidden=true,ms);
};
let teardown;
const ui={sheet,body,el,button,option,close,refresh,message,save,clock,onClose:fn=>{teardown=fn;}};
const game={...ui,s,profile,map,places,paths,pos,atlas,canvas,dialog,keys,audio,location:()=>locationName,
  openMap,weather,travel,photo,getRide,trip,openMetro,interact,congestion,release,
  getRoom:()=>room,racing:()=>!!run,park,put,cancelRoute,cameraView,byId};
s.neighborhood=createNeighborhood(game,works);
s.shelters.push(...prepareShelters(traffic.serviceStops,overview.grid,paths));
const studio=createStudio(game);
const friends=createFriends(game,studio);
const phone=createPhone(game,studio,friends);
let originalBearing=0;
function save(){
  try{
    const {outfit,best,visits,tasted,clockRuns,sound,dynamicWeather,regulars}=s;
    const {rain,zoom,time}=studio.savedWeather()??s;
    const where=run?.returnPos||savedGate(s)||s.bus?.savedPos||s.passenger?.from||pos();
    localStorage.setItem(storage,JSON.stringify({rain,zoom,outfit,best,visits,tasted,clockRuns,sound,time,dynamicWeather,regulars,interiors:s.interiors,
      carPaint:s.carPaint,camera:studio.savedView()??(s.overview?'overview':'street'),pos:where,mode:run?.returnMode||(s.drive||s.bus?'walk':s.mode)}));
  }catch{if(!s.storageWarning){s.storageWarning=true;message('This browser could not save progress.');}}
}
function release(){
  keys.clear();stick=[0,0];sprint=false;$('pad').firstElementChild.style.transform='';
}
function close(){
  teardown?.();teardown=null;
  if(dialog.open)dialog.close();
  release();canvas.focus({preventScroll:true});lastUpdate=-1;
}
function sheet(title,type=''){
  teardown?.();teardown=null;
  if(dialog.open)dialog.close();
  release();$('tip').hidden=true;$('toast').hidden=true;body.replaceChildren();
  dialog.className=type;$('title').textContent=title;dialog.showModal();
  body.scrollTop=0;
}
function el(name,text,parent=body,cls=''){
  const item=document.createElement(name);item.className=cls;item.textContent=text;parent.append(item);return item;
}
function option(label,detail,fn,selected=false,art){
  const btn=el('button','',body,'option'+(selected?' selected':''));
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
function refresh(){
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
  $('bar').querySelector('nav').hidden=!!room;
  $('radar').hidden=$('zoom').hidden=!!room;
  $('turn-left').hidden=$('turn-right').hidden=s.overview||s.dashboard;
  $('plus').hidden=$('minus').hidden=s.dashboard;
  $('floors').hidden=!room||room.floors<2;$('leave').hidden=!room;
  const home=!!room?.menu;
  $('directory').hidden=!floor&&!home;
  $('directory').lastElementChild.textContent=home?'Home':'Floors';
  $('directory').title=home?'Explore home (F)':'Choose floor (F)';
  $('drive-view').hidden=!s.drive;
  $('view-mode').hidden=!!s.drive;
  const view=s.overview?'Street':'Overview';
  if($('view-mode').lastElementChild.textContent!==view)$('view-mode').lastElementChild.textContent=view;
  $('drive-view').firstElementChild.textContent=s.dashboard?'Overview':s.overview?'Street':'Dashboard';
  $('speed').hidden=!s.drive||s.dashboard;
  if(s.drive)$('speed').textContent=(s.drive.speed<-.15?'R':s.drive.braking?'B':'D')+'  '+Math.round(Math.abs(s.drive.speed)*3.6)+' km/h';
  hud.classList.toggle('driving',!!s.drive);
  hud.classList.toggle('dash',s.dashboard);
  $('trip').hidden=!s.destination;
  $('meter').hidden=!run;
  if(s.bus){
    const [journey,target,length]=buses.status(s);
    $('journey').textContent=journey;$('target').textContent=target;$('length').textContent=length;
  }else if(s.destination){
    $('journey').textContent=run?'LEG '+run.index+' / '+(run.course.ids.length-1)+'  ·  '+duration(run.elapsed):
      s.taxi?.waiting?'AT RED LIGHT':s.taxi?.phase==='pickup'?'PICKUP IN '+pickupTime()+'s':
      s.taxi?taxiLabels[s.taxi.phase]:s.metro?'TO METRO':s.drive?'GPS · STEER TO PIN':'ON THE WAY';
    $('target').textContent=s.destination.name;
    $('length').textContent=metres(s.route.length?routeLength(pos(),s.route):distance(pos(),s.destination.approach));
  }
  const prev=active;
  active=s.taxi||s.bus||s.drive?null:stops.find(a=>(a.entrances||[a.approach]).some(([u,v])=>Math.hypot(u-x,v-y)<10));
  if(active&&!s.visits.includes(active.id)){
    s.visits.push(active.id);save();
    if(prev!==active&&s.visits.length>1){audio.play('pickup');message(active.name+' · '+s.visits.length+' / '+stops.length);}
  }
  const counter=nearbyCounter(),station=atGate(),local=s.neighborhood.near(s);
  const action=run?'Boost':room?room.prompt:s.passenger?'Leave car':s.drive?'Park':s.bus||s.taxi?'':station?'Metro · '+station.short:
    s.tasting?'':local?.label?local.label:counter?.menu?'Menu · '+counter.name:counter?.food[0]||
    (active?(['junction','outlook','sports','metro'].includes(active.kind)?'Explore ':'Enter ')+active.name+
      (active.id==='amar'&&entryAt(active,[x,y]).side==='rear'?' · Rear entrance':''):
    buses.near(x,y)?'Bus stop':'');
  $('action').hidden=!action;$('action').querySelector('span').textContent=action;
  $('ride-name').textContent=s.bus?'Bus':s.taxi?'Taxi':s.mode==='walk'?'Ride':modes[s.mode];
  $('pad').hidden=$('sprint').hidden=!!(s.taxi||s.bus||s.passenger);
  $('sprint').textContent=run?'Boost':s.drive?'Brake':room||s.mode==='walk'?'Run':'Boost';
  $('tip').hidden=s.t>6||valid||dialog.open||!!s.destination||room!==null||s.moving||!!s.drive;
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
function cancelRoute(){s.route=[];s.destination=null;s.taxi=null;s.metro=null;s.navAt=0;}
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
  if(s.passenger||s.bus||onRail(s)){trip();return false;}
  const goal=stop.approach;
  if(!goal||!paths.canWalk(...goal)){message('Choose a spot nearer a public street.');return false;}
  if(s.drive&&!plan){
    const road=atlas.cab(pos(),goal);
    if(!road){message('No driving route here. Park to walk.');return false;}
    close();cancelRoute();s.destination=stop;s.route=[...road.drive,...road.dropoff];
    s.navAt=s.t;refresh();message('GPS on · You control the vehicle');return true;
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
  refresh();return true;
}
function openMap(initial,options={}){
  if(run||onRail(s)||s.passenger||s.bus){trip();return;}
  sheet(options.cab?'Book a cab':'Baner & Balewadi','atlas');
  atlas.open(body,initial,{favorite:phone.favorite,...options});
}
function openMetro(station){
  if(run||s.taxi||s.metro||s.bus||s.passenger){trip();return;}
  if(s.drive)park();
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
function park(){
  if(s.passenger){friends.leaveCar();return;}
  if(!s.drive)return;
  if(s.dashboard)cameraView('street');
  driving.leave(s);cancelRoute();city.snap();
}
function motor(mode){
  if(s.mode===mode&&s.drive){close();return;}
  park();cancelRoute();
  if(!driving.enter(s,mode)){
    close();message('Walk closer to an open lane to start your ride.');refresh();return;
  }
  city.snap();close();save();refresh();audio.play('go');
  message(matchMedia('(pointer:coarse)').matches?'Steer and accelerate with the pad · Brake to stop':'W/S accelerate & reverse · A/D steer · Space brakes · V camera',4200);
}
function busPlanner(stop){
  if(s.taxi||s.metro||s.bus||run||s.passenger){trip();return;}
  if(room)outdoor();
  park();cancelRoute();buses.open(s,ui,stop);
}
function getRide(){
  if(s.taxi||s.metro||s.bus||s.passenger){trip();return;}
  if(run||room)return;
  sheet('Choose your ride');
  if(s.drive){
    option(s.dashboard?'Street camera':'Dashboard camera','Look along the direction you steer',()=>{
      cameraView(s.dashboard?'street':'dashboard');close();save();refresh();
    },false,'camera');
  }
  for(const [mode,name,desc] of [
    ['car','Car','Drive or reverse · A friend can ride with you'],
    ['scooter','Scooter','Nimble turns on side streets'],
    ['motorcycle','Motorcycle','A faster ride along the main roads']
  ])option(name,desc,()=>motor(mode),s.mode===mode);
  option('Public bus','Choose a stop and ride across the district',()=>busPlanner());
  const options=[['walk','Walk through lanes and enter buildings'],['bike','Ride across the neighbourhood'],['auto','Take a black-and-yellow auto across town']];
  for(const [mode,desc] of options)option(modes[mode],desc,()=>{
    park();
    s.mode=mode;save();close();refresh();audio.play('bell');
  },s.mode===mode);
  option('Metro','Pink Line · 7 stations',()=>openMetro());
  swatches(game,save);
  el('p','Set a destination on the map or steer with the arrow keys.',body,'detail');
}
function weather(){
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
  option(label+' · '+count+' / '+group.length,'Find a place to eat on the map',()=>{
    sheet(label);
    const here=pos();
    for(const p of group.slice().sort((a,b)=>distance(a.approach,here)-distance(b.approach,here))){
      const item=p.menu?p.menu.map(([name])=>name).join(' · '):p.food[0];
      option(p.name,item+' · '+metres(distance(here,p.approach)),()=>openMap(p),s.tasted.includes(p.id));
    }
  },count===group.length);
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
  for(const p of stops)option(p.name,p.subtitle,()=>openMap(p),s.visits.includes(p.id));
}
function openCoffee(){
  const payee=new URL($('coffee-app').href).searchParams;
  const id=$('coffee-id'),copy=$('coffee-copy');
  $('coffee-name').textContent=payee.get('pn');
  id.value=payee.get('pa');
  id.onclick=()=>id.select();
  copy.textContent='Copy UPI ID';
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(id.value);
      copy.textContent='UPI ID copied';
    }catch{
      id.focus();id.select();
      copy.textContent='Copy selected ID manually';
    }
  };
  $('coffee').showModal();
}
function menu(){
  if(onRail(s)){trip();return;}
  sheet('Little Borough · Pune');
  if(run)option('Current run',run.course.name,trip,false,'flag');
  if(s.taxi)option('Taxi ride',s.destination.name,trip,false,'map');
  if(!room)option(s.dashboard?'Overview':s.overview?'Street view':s.drive?'Dashboard':'Overview','Switch camera · V',switchView,false,'camera');
  if(room?.floors>1||room?.menu)option(room.menu?'Explore home':'Floor directory',room.name,directory);
  if(!run)option('Phone','Apps, messages and friends · P',phone.open);
  if(!run){
    option('Switch profile',profile.name,()=>{save();location.reload();});
    option('City map','Search the district or choose any street',()=>openMap(),false,'map');
    option('Baner passport',s.visits.length+' / '+stops.length+' stamps · Outfits',passport,false,'bag');
  }
  option('Time & weather',clock(s.time)+(s.rain?' · Rain':' · Clear'),weather,false,s.night>.5?'moon':'sun');
  option('Sound',s.sound?'On':'Off',()=>{s.sound=audio.enable(!s.sound);if(!s.sound)phone.stopMusic();save();menu();},s.sound,'music');
  option('Controls & credits','Movement, shortcuts and map sources',guide);
  option('Buy me a coffee','Support Little Borough via UPI',openCoffee,false,'coffee').setAttribute('aria-haspopup','dialog');
  if(!run){
    const link=el('a','Little Borough Classic ↗',body,'primary');link.href='./classic.html';link.onclick=save;
    el('small','Classic keeps its own save, harbour, street runs and lo-fi rooms.');
  }
}
function cameraView(view){
  if(s.dashboard&&view!=='dashboard')setBearing(originalBearing);
  if(view==='dashboard'&&!s.dashboard)originalBearing=viewTurn;
  s.dashboard=view==='dashboard'&&!!s.drive;
  s.overview=view==='overview';
  city=s.overview?overview:street;
  city.snap();lastUpdate=-1;
}
function switchView(){
  if(room)return;
  cameraView(s.dashboard?'overview':s.overview?'street':s.drive?'dashboard':'overview');
  if(dialog.open)close();
  save();refresh();
  message(s.dashboard?'Dashboard':s.overview?'Overview':s.drive?'Street view · V for dashboard':'Street view');
}
function guide(){
  sheet('How to play');
  for(const [title,desc] of [
    ['Move','WASD, arrow keys or the touch pad. Tap a street to walk there. Hold Shift to go faster.'],
    ['Phone','P opens your phone. Save places, call a cab, take a selfie, meet friends or record a film.'],
    ['Drive','B opens rides. W accelerates, S brakes then reverses, A and D steer. Space brakes. E parks. H sounds the horn. V cycles through cameras.'],
    ['Buses','Stand by a bus stop and press E, or choose Public bus in Rides. Tap the journey card to get off.'],
    ['Camera','Start in Overview. Use the menu or press V to switch views. In Street view, use the curved arrows or [ and ] to look left and right.'],
    ['Explore','Tap a building to find it on the map. Search by name or BNR number. Press E to enter. Inside, F or Floors opens the directory. At Amar choose B for parking and R for the terrace.'],
    ['Around Amar','Find Gate 3 on the map and follow West lane past Biz Bay to the coffee kiosk. Walk east to the rear office entrance. Cross the marked lane to Crosswinds Society (BNR 0248).'],
    ['At home','Open the door to Flat 5B with E. Press F or Home to find an object or arrange furniture. Walk to the picture frame to hang a Gallery photo.'],
    ['Inside the offices','Floors → Explore this floor walks you to a fixture. Use E there. Try a solo carrom game on 4 or the camera drone on 7. Edit a Film clip in B-102 at Biz Bay and show it on Amar floor 6.'],
    ['Film','Open Film on the phone. Drag to fly or track your character. K sets a camera position, Enter plays or pauses the path and R records a clip.'],
    ['Rain and nightlife','Use T to set the time or enable the monsoon forecast. Try the night food trucks under Restaurants and check Messages to plan a meetup.'],
    ['Eating out','Choose Restaurants on the map or Street food in your passport. Walk up to the entrance, press E or tap the prompt and pick a dish.'],
    ['Navigate','Press M to search or drop a pin. Route uses your current transport. Choose Take taxi and your character will walk to the car, ride along public streets and walk the last stretch. Tap the trip or press Esc to get out early.'],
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
function zoom(factor){
  if(room||onRail(s))return;
  if(s.lens){studio.zoom(factor);return;}
  s.zoom=clamp(Math.round(s.zoom*factor*100)/100,.65,1.6);lastUpdate=-1;
}
function turn(step){
  if(room||s.overview||s.dashboard)return;
  turnStreet(step);city.draw(s,0);atlas.mini();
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
  if(s.taxi||s.metro||s.bus){trip();return;}
  if(run){boost();return;}
  if(s.drive){park();save();refresh();audio.play('door');return;}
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
  if(room.guide)option('Explore this floor',room.entry?.label&&room.floor===0?'Arrived at '+room.entry.label+' · Walk to a door, stairs or fixture':room.name,room.guide);
  const grid=el('div','',body,'floor-list');
  room.destinations.forEach((name,i)=>{
    const b=button(name,()=>{
      const label=room.goTo(i);close();message(label||name);audio.play('lift-arrive');refresh();
    },grid,i===room.floor?'selected':'');
    b.setAttribute('aria-current',i===room.floor?'true':'false');
  });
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
function challenges(){
  if(run||s.taxi||s.metro||s.bus||s.passenger){trip();return;}
  sheet('Street runs');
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
  sheet(run?run.course.name:s.destination.name);
  el('p',metres(routeLength(pos(),s.route))+' remaining'+(run?' · '+duration(run.elapsed):''));
  button('Resume',close,body,'gold');
  if(!run)button('View on map',()=>openMap(s.destination));
  button(run?'End run':s.taxi?'End taxi ride':'Stop route',()=>{
    if(run){end(false);return;}
    cancelRoute();close();save();refresh();
  });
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
  }else if(arrived){message(arrived.name);audio.play('bell');}
}

function followRoad(){
  if(!s.destination)return;
  if(distance(pos(),s.destination.approach)<11){arrive();return;}
  // The ribbon is guidance only. Trim passed bends and re-plan only when
  // the driver has left the corridor for long enough to make a new turn.
  while(s.route.length>1&&distance(pos(),s.route[0])<8)s.route.shift();
  if(s.t-s.navAt<2.5)return;
  s.navAt=s.t;
  const path=atlas.cab(pos(),s.destination.approach);
  if(path)s.route=[...path.drive,...path.dropoff];
}
function advance(dt,realDt=dt){
  s.t+=dt;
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
  if(studio.drone()&&!s.taxi){
    if(s.drive)driving.step(s,dt,0,0,true);
    s.moving=false;return;
  }
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  const direction=room||s.overview?screenDirection:streetDirection;
  const horizontal=clamp(held('d','arrowright')-held('a','arrowleft')+stick[0],-1,1);
  const vertical=clamp(held('s','arrowdown')-held('w','arrowup')+stick[1],-1,1);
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
    driving.step(s,dt,horizontal,-vertical,keys.has(' ')||sprint);
    followRoad();return;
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
  while(left>0&&(manual||s.route.length)){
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
  const dt=studio.delta(realDt);
  friends.tick(now,realDt);
  if(!dialog.open&&!document.hidden){
    advance(dt,realDt);
    studio.track(realDt);
    if(s.dashboard)setBearing(drivingBearing(s.player.fx,s.player.fy));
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
  audio.street((!room||s.windowGain!==undefined)&&!dialog.open&&!document.hidden?s:null,overview.grid);
  requestAnimationFrame(frame);
}
function tap(x,y){
  if(s.taxi||s.metro||s.bus||s.passenger){trip();return;}
  if(room){room.tap(x,y);return;}
  if(run){boost();return;}
  const mark=s.gateHits?.find(({a,b})=>Math.hypot(x*canvas.width-a,y*canvas.height-b)<14);
  if(mark){openMetro(mark.station);return;}
  const b=city.buildingAt(x,y);
  if(b){
    const station=pins.find(p=>p.key===b.id);
    if(station){openMetro(station.station);return;}
    const stop=stops.find(p=>p.key===b.id||b.landmark===p.id);
    const name=city.storefront?.(x,y);
    const tenant=name&&places.find(p=>p.name===name&&(p.key===b.id||b.shops.some(shop=>shop.id===p.key)));
    const [east,south]=s.overview?city.screen(x,y):[b.x,b.y];
    const spot=tenant||stop||places.find(p=>p.key===b.id&&p.approach)||{name:b.name||b.shops?.[0]?.name||'Building',subtitle:b.kind==='yes'?'Baner':b.kind.replaceAll('_',' '),pos:[east,south]};
    if((spot===stop&&active===stop)||(spot.menu&&nearbyCounter()===spot))interact();
    else openMap(spot);
    return;
  }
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
  if(s.drive){travel({name:'Dropped pin',pos:goal,approach:goal});return;}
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
  $('district').onclick=$('map').onclick=()=>openMap();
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
  $('action').onclick=interact;$('leave').onclick=()=>outdoor();
  $('floors').onclick=()=>{message(room.nextFloor());audio.play('lift-arrive');refresh();};
  $('clock').onclick=weather;$('menu').onclick=menu;$('close').onclick=close;
  dialog.oncancel=e=>{e.preventDefault();close();};
  dialog.onclick=e=>{if(e.target===dialog&&e.target.getBoundingClientRect().top>e.clientY)close();};
  $('plus').onclick=()=>zoom(1.15);$('minus').onclick=()=>zoom(1/1.15);
  $('turn-left').onclick=()=>turn(-1);$('turn-right').onclick=()=>turn(1);
  const pad=$('pad');
  function direction(e){
    const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const len=Math.max(25,Math.hypot(x,y));stick=[x/len,y/len];
    pad.firstElementChild.style.transform='translate('+stick[0]*25+'px,'+stick[1]*25+'px)';
  }
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);direction(e);};
  pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))direction(e);};
  pad.onlostpointercapture=()=>{stick=[0,0];pad.firstElementChild.style.transform='';};
  $('sprint').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);if(run)boost();else sprint=true;};
  $('sprint').onlostpointercapture=()=>sprint=false;
  let down;
  canvas.onpointerdown=e=>{down=[e.clientX,e.clientY];canvas.focus({preventScroll:true});};
  canvas.onpointercancel=()=>down=null;
  canvas.onpointerup=e=>{
    if(!down||distance(down,[e.clientX,e.clientY])>9||s.photo)return;
    down=null;tap(e.clientX/canvas.clientWidth,e.clientY/canvas.clientHeight);
  };
  canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.1:.91);};
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(dialog.open){
      if(k==='p'&&!e.repeat&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)&&dialog.classList.contains('handset')){e.preventDefault();close();}
      return;
    }
    if(s.photo){
      studio.key(e,k);
      return;
    }
    if(k===' '&&e.target.tagName==='BUTTON'&&!run&&!s.drive)return;
    if(onRail(s)){
      if(e.repeat)return;
      if(['escape','m','l','b','r','e'].includes(k)){e.preventDefault();trip();}
      else if(k==='p')phone.open();
      else if(k==='v'||k==='['||k===']')railView();
      else if(k==='c')photo(true);
      return;
    }
    if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d','shift',' '].includes(k)){e.preventDefault();keys.add(k);}
    if(e.repeat)return;
    if(k==='escape'){
      // The same key would otherwise immediately cancel the newly opened dialog.
      e.preventDefault();
      if(run||s.destination)trip();else menu();
    }
    else if(k==='['||k===']')turn(k==='['?-1:1);
    else if(k==='m')openMap();
    else if(k==='l'&&!room)openMetro();
    else if(k==='v'&&!room)switchView();
    else if(k==='e'||(k===' '&&!s.drive))interact();
    else if(k==='p'&&!run)phone.open();
    else if(k==='h'&&s.drive&&!s.passenger)s.hornAt=s.t;
    else if(k==='f'&&room)directory();
    else if(k==='b')getRide();
    else if(k==='r'&&!room)challenges();
    else if(k==='c'&&!run)photo(true);
    else if(k==='t'&&!run)weather();
    else if(k==='+'||k==='=')zoom(1.15);
    else if(k==='-')zoom(1/1.15);
  });
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',release);
  for(const event of ['pagehide','borough:before-update'])window.addEventListener(event,save);
  document.addEventListener('visibilitychange',()=>{release();if(document.hidden){studio.stopRecording();room?.dispose?.();audio.street(null);save();}});
}
setControls();advance(0);refresh();city.draw(s,0);$('loading').remove();
canvas.focus({preventScroll:true});requestAnimationFrame(frame);
// Local movement is ready immediately. A route request can finish any
// outstanding network preparation synchronously, even on browsers without idle callbacks.
if(window.requestIdleCallback){
  requestIdleCallback(function prepareRoutes(deadline){
    if(!paths.warmup(deadline))requestIdleCallback(prepareRoutes);
  });
}
