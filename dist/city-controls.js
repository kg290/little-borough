import {allRooms as rooms} from './rooms.js';
import {privateBuildings} from './apartments.js';
import {street} from './street-art.js';
import {floorNumber,floorsFor} from './elevators.js';
import {festivalInfo,blackoutDistrict} from './nightlife.js';

const el=id=>document.getElementById(id);
function button(parent,label,click,caption){
  const b=document.createElement('button');
  b.textContent=label;
  if(caption){
    const second=document.createElement('small');second.textContent=caption;b.append(second);
  }
  b.addEventListener('click',click);parent.append(b);return b;
}
function setText(node,text){
  if(node.textContent!==text)node.textContent=text;
}

export function cityControls(state,actions){
  const sheet=el('city-sheet'),filter=el('person-filter'),floors=el('room-tabs');
  const people=el('residents'),time=el('watch-time');
  const weather=el('watch-weather'),season=el('watch-season'),rate=el('clock-rate');
  const panel=el('time-panel'),sky=el('sky'),clock=el('clock');
  const buttons=Array.from(document.querySelectorAll('[data-watch]'));
  const titles={places:'Look inside',people:'Follow a resident',sky:'Time & weather'};
  let page=null,shownRoom=null,shownMode=null;
  function show(key){
    page=key;
    for(const b of buttons){
      const selected=b.dataset.watch===page;
      b.setAttribute('aria-expanded',String(selected));el(b.dataset.watch).hidden=!selected;
    }
    sheet.hidden=!page;
    if(page)setText(el('sheet-title'),titles[page]);
    if(page==='people'){
      filter.value='';listPeople();filter.focus({preventScroll:true});
    }
    if(!page&&el('observer').open)el('city').focus({preventScroll:true});
  }
  function listPeople(){
    const query=filter.value.trim().toLowerCase();
    people.replaceChildren();
    const all=actions.population().filter(p=>(p.name+' '+p.role).toLowerCase().includes(query));
    all.sort((a,b)=>Number(a.atHome||false)-Number(b.atHome||false)||a.name.localeCompare(b.name));
    for(const p of all){
      const row=button(people,p.name,()=>{actions.follow(p.id);show(null);},p.role);
      row.dataset.resident=p.id;
    }
    if(!all.length)people.textContent='No matching residents';
    people.scrollTop=0;
  }
  function setFloor(room,mode){
    if(shownRoom===room&&shownMode===mode)return;
    shownRoom=room;shownMode=mode;floors.hidden=!room;floors.replaceChildren();
    if(!room)return;
    function tab(label,title,next,target=room){
      const b=button(floors,label,()=>actions.reveal(target,next));
      b.title=title;b.setAttribute('aria-label',title);
      b.dataset.layer=next;
      b.setAttribute('aria-pressed',String(mode===next&&target.id===room.id));
    }
    tab('Below','Underground infrastructure','below');
    for(const f of floorsFor(rooms,room)){
      tab(floorNumber(f),'Floor '+floorNumber(f)+' · '+(f.floorName||f.name),'floor',f);
    }
    tab('All','See all floors together','all');
  }
  for(const [label,entries] of [['Main streets',street.buildings],['Homes',privateBuildings.filter(b=>b.type===1)],
    ['Glasshouses & stores',privateBuildings.filter(b=>b.type!==1)]]){
    const heading=document.createElement('h3');heading.textContent=label;el('places').append(heading);
    for(const entry of entries.slice().sort((a,b)=>a.name.localeCompare(b.name))){
      const b=button(el('places'),rooms[entry.id].name,()=>{actions.reveal(rooms[entry.id],'all');show(null);},actions.district(entry.x,entry.y));
      b.dataset.address=entry.id;
    }
  }
  for(const b of buttons)b.onclick=()=>show(page===b.dataset.watch?null:b.dataset.watch);
  el('sheet-close').onclick=()=>show(null);
  filter.addEventListener('input',listPeople);
  el('city-return').onclick=actions.close;
  el('city-clear').onclick=actions.reset;
  el('city-in').onclick=()=>actions.zoom(1.55);
  el('city-out').onclick=()=>actions.zoom(1/1.55);
  // A single instrument lives in either view. Scrubbing changes the same
  // simulation clock the residents use, even with a manual lighting override.
  function toggleClock(){
    if(panel.open){panel.close();return;}
    if(!actions.canOpen())return;
    actions.stop();panel.append(sky);sky.hidden=false;updateTime();
    panel.showModal();
  }
  clock.onclick=toggleClock;
  el('time-close').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{
    const r=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
  });
  panel.onclose=()=>{sky.hidden=true;sheet.append(sky);actions.resume();};
  function jump(hour){
    state.time=hour;state.lighting='auto';
    updateTime();
  }
  const periods=[[3,'Quiet streets'],[5,'First light'],[9,'Rush hour'],[13,'Market lunch'],[18,'Golden hour'],[22,'Nightlife']];
  const stops=periods.map(([hour,phase])=>{
    const b=button(el('time-stops'),(hour%12||12)+(hour>=12?' PM':' AM'),()=>{jump(hour);actions.save();});
    b.title=phase;b.dataset.hour=hour;return b;
  });
  time.oninput=()=>jump(Number(time.value)/60);
  time.onchange=()=>actions.save();
  function changeDay(by){
    state.day=Math.max(1,state.day+by);updateTime();actions.save();
  }
  el('previous-day').onclick=()=>changeDay(-1);
  el('next-day').onclick=()=>changeDay(1);
  rate.onclick=()=>{
    const options=[1,10,60,0];
    state.clockRate=options[(options.indexOf(state.clockRate)+1)%options.length];
    updateTime();actions.save();
  };
  weather.onchange=()=>{state.weather=weather.value;actions.save();};
  const festival=el('watch-festival'),blackout=el('watch-blackout');
  for(const name of ['Bramble Court',...street.districts.map(d=>d.name)])blackout.add(new Option(name,name));
  for(const [control,key] of [[season,'season'],[festival,'festival'],[blackout,'blackout']]){
    control.onchange=()=>{state[key]=control.value;updateTime();actions.save();};
  }
  function updateTime(){
    const label=actions.clockLabel();
    setText(el('clock-label'),label);
    clock.setAttribute('aria-label','Time and weather · '+label);
    if(!panel.open&&el('observer').open===false&&sky.hidden)return;
    setText(el('watch-now'),label);
    setText(el('watch-hour'),label);
    setText(el('watch-day'),'Day '+state.day);
    el('previous-day').disabled=state.day<=1;
    const period=state.time<4.5?0:state.time<7?1:state.time<11?2:state.time<16.5?3:state.time<19.5?4:5;
    setText(el('time-phase'),periods[period][1]);
    stops.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===period)));
    time.setAttribute('aria-valuetext',label);
    if(time!==document.activeElement||!time.matches(':active'))time.value=Math.floor(state.time*60);
    weather.value=state.weather;season.value=state.season;
    blackout.value=state.blackout;festival.value=state.festival;
    const show=festivalInfo(state),out=blackoutDistrict(state);
    setText(el('evening-info'),(state.festival==='off'?'Festivals off':show.name+' · '+show.where+' · '+(state.festival==='on'?'Fireworks now':show.when))+
      (out?' · Power out in '+out:state.blackout==='auto'?' · Rolling outage 2–3 AM':''));
    const speed=state.clockRate?state.clockRate+'×':'Still';
    setText(rate,speed);rate.setAttribute('aria-label','Clock speed · '+speed);
  }
  function update(name,detail,room,canReset,mode){
    setText(el('city-name'),name);setText(el('city-detail'),detail);
    el('city-clear').hidden=!canReset;
    setFloor(room,mode);updateTime();
  }
  return {update,show,updateTime,toggleClock,get current(){return page;}};
}
