import {street} from './street-art.js';
import {allRooms as rooms} from './rooms.js';
import {sideDoors} from './apartments.js';
import {floorNumber} from './elevators.js';
import {shopStatus} from './nightlife.js';
import {lots} from './terraces.js';
import {pets} from './companions.js';

const el=id=>document.getElementById(id);
function item(tag,text,parent){
  const element=document.createElement(tag);
  element.textContent=text;
  parent.append(element);
  return element;
}
function button(label,parent,click){
  const control=item('button',label,parent);
  control.type='button';
  control.addEventListener('click',click);
  return control;
}
function drawMap(parent,view,walk){
  const landmarks=street.districts.filter(d=>d.to).map(d=>({
    ...street.features.find(f=>f.id===d.to),label:d.name
  }));
  const doors=street.features.filter(f=>f.action==='enter');
  const stops=[doors[0],...view.connections,...doors.slice(1),...landmarks];
  const highlights={home:'Balcony · TV · Pixel studio',alder:'Rooftop garden upstairs',
    reading:'Public computer',cafe:'Balcony upstairs',cinema:'Arcade cabinet',coast:'Swim · Sail'};
  const map=item('canvas','Street map of Little Borough',parent);
  const [x0,y0,x1,y1]=street.bounds;
  map.id='map-drawing';map.width=650;map.height=Math.ceil((map.width-28)*(y1-y0)/(x1-x0))+20;
  map.setAttribute('role','img');
  map.setAttribute('aria-label','Street map showing entrances, landmarks, your location and your bicycle');
  const c=map.getContext('2d');
  const scale=Math.min((map.width-28)/(x1-x0),(map.height-20)/(y1-y0));
  const ox=(map.width-(x1-x0)*scale)/2,oy=(map.height-(y1-y0)*scale)/2;
  const point=(x,y)=>[ox+(x-x0)*scale,oy+(y-y0)*scale];
  function rect(bounds,color){
    const [x,y,r,b]=bounds;const [u,v]=point(x,y);
    c.fillStyle=color;c.fillRect(u,v,(r-x)*scale,(b-y)*scale);
  }
  rect(street.bounds,'#d9dfc7');
  for(const solid of street.solids)rect(solid,'#b6bba5');
  rect([x0,39.15,x1,y1],'#83a9a4');
  for(const road of street.rideZones)rect(road,'#f7f2dc');
  for(const place of street.buildings||[]){
    rect([place.x,place.y,place.x+place.w,place.y+place.d],'#a99472');
  }
  c.font='600 12px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';
  const markers=[];
  for(const [i,d] of stops.entries()){
    const [x,base]=point(d.x,d.y);
    let y=base;
    while(markers.some(([u,v])=>Math.hypot(u-x,v-y)<18))y+=base<map.height/2?18:-18;
    markers.push([x,y]);
    if(y!==base){c.fillStyle='#4c5b4a';c.fillRect(x,base,1,y-base);}
    c.fillStyle=d.target==='coast'?'#2c6a7a':d.target?.startsWith('metro-')?'#954e34':'#4c5b4a';
    c.beginPath();c.arc(x,y,8.3,0,Math.PI*2);c.fill();
    c.fillStyle='#fff8e8';c.fillText(String(i+1),x,y);
  }
  function mark(pos,color,round){
    if(!pos)return;
    const [x,y]=point(...pos);c.fillStyle=color;c.strokeStyle='#fffbea';c.lineWidth=2;c.beginPath();
    if(round)c.arc(x,y,5.8,0,Math.PI*2);else c.rect(x-4,y-4,8,8);
    c.fill();c.stroke();
  }
  mark(view.bike,'#477b85',false);mark(view.position,'#c5532e',true);
  const legend=item('div','',parent);legend.className='map-legend';item('span','You',legend);item('span','Bicycle',legend);
  let fast=false;
  const choose=id=>walk(fast?'fast/'+id:id);
  if(walk){
    const modes=item('div','',parent);modes.className='travel-mode';
    modes.setAttribute('role','group');modes.setAttribute('aria-label','Travel to a map location');
    for(const mode of ['Walk','Fast travel']){
      const toggle=button(mode,modes,()=>{
        fast=mode==='Fast travel';
        for(const b of modes.children)b.setAttribute('aria-pressed',String(b===toggle));
        for(const link of parent.querySelectorAll('.map-key .walk-link'))link.setAttribute('aria-label',mode+' to '+link.textContent);
      });
      toggle.setAttribute('aria-pressed',String(mode==='Walk'));
    }
  }
  const list=item('ol','',parent);list.className='map-key';
  for(const [i,d] of stops.entries()){
    const li=item('li','',list);item('b',String(i+1).padStart(2,'0'),li);
    const lot=lots.find(l=>l.id===d.target);
    const name=rooms[d.target]?.name||lot?.name||d.label.replace(/^(Enter|Visit) /,'');
    if(walk){const link=button(name,li,()=>choose(d.id));link.className='walk-link';link.setAttribute('aria-label','Walk to '+name);}
    else item('span',name,li);
    const shop=shopStatus(d.target,view);
    const details=[shop&&(shop.open?'Open':'Closed')+' · '+shop.hours,
      lot&&(lot.opens>view.day?'Opens day '+lot.opens:'Open'),highlights[d.target]].filter(Boolean);
    if(details.length){
      li.className='has-hours';
      for(const text of details)item('small',text,li).className='hours';
    }
  }
  if(walk){const b=button('Walk to bicycle',parent,()=>walk('court-bicycle'));b.className='control-button map-switch';}
  if(walk){
    const lanes=item('details','',parent);
    item('summary','Homes, glasshouses & stores',lanes);
    const other=item('ul','',lanes);other.className='map-key';
    for(const door of sideDoors){
      const name=rooms[door.target].name;
      const link=button(name,item('li','',other),()=>choose(door.id));
      link.className='walk-link';link.setAttribute('aria-label','Walk to '+name);
    }
  }
}

function drawFloorPlan(parent,room,position,walk,workstation){
  const spread=item('div','',parent);spread.className='floor-spread';
  const figure=item('div','',spread),directory=item('div','',spread);directory.className='floor-directory';
  const plan=item('canvas','Floor plan of '+room.name,figure);
  const [x0,y0,x1,y1]=room.bounds;
  plan.id='map-drawing';plan.width=400;plan.height=Math.round(372*(y1-y0)/(x1-x0))+26;plan.setAttribute('role','img');
  const scale=Math.min((plan.width-28)/(x1-x0),(plan.height-26)/(y1-y0));
  const ox=(plan.width-(x1-x0)*scale)/2,oy=(plan.height-(y1-y0)*scale)/2;
  const c=plan.getContext('2d'),point=(x,y)=>[ox+(x-x0)*scale,oy+(y-y0)*scale];
  const areas=room.areas||[];
  c.fillStyle='#efecdb';c.fillRect(0,0,plan.width,plan.height);
  for(const [i,area] of areas.entries()){
    const [l,t,r,b]=area.bounds,[u,v]=point(l,t);
    c.fillStyle=['#e9e6ce','#dee5cd','#e9d9c9','#d3e3dc'][i%4];c.fillRect(u,v,(r-l)*scale,(b-t)*scale);
    c.strokeStyle='#516659';c.lineWidth=3;c.strokeRect(u,v,(r-l)*scale,(b-t)*scale);
  }
  for(const [l,t,r,b] of room.solids){
    const [u,v]=point(l,t),w=Math.max(1,(r-l)*scale),h=Math.max(1,(b-t)*scale);
    c.fillStyle='#b3b59d';c.fillRect(u,v,w,h);
    if(w>5&&h>5){c.strokeStyle='#8e9782';c.lineWidth=1;c.strokeRect(u+.5,v+.5,w-1,h-1);}
  }
  c.strokeStyle='#566558';c.lineWidth=2.3;
  for(const [l,t,r,b] of room.partitions||[]){
    c.beginPath();c.moveTo(...point(l,t));c.lineTo(...point(r,b));c.stroke();
  }
  c.textBaseline='middle';c.textAlign='center';c.font='bold 15px Segoe UI, sans-serif';
  if(areas.length>1)for(const [i,area] of areas.entries()){
    const [l,t,r,b]=area.bounds,[u,v]=point((l+r)/2,(t+b)/2);
    c.fillStyle='#516456';c.beginPath();c.arc(u,v,11,0,2*Math.PI);c.fill();
    c.fillStyle='#fff9ea';c.fillText(String(i+1),u,v);
  }
  for(const feature of room.features){
    const [u,v]=point(feature.x,feature.y);
    if(feature.action==='lift'){c.fillStyle='#344f4a';c.fillRect(u-8,v-8,16,16);c.fillStyle='#ffe2a1';c.font='bold 10px sans-serif';c.fillText('↕',u,v+1);}
    if(feature.action==='exit'){c.fillStyle='#477b85';c.fillRect(u-5,v-5,10,10);}
    if(feature.action==='stairs'){
      c.fillStyle='#895a3f';for(let i=0;i<3;i++)c.fillRect(u-6+i*4,v+3-i*3,4,3+i*3);
    }
  }
  if(workstation){const [u,v]=point(workstation.x,workstation.y);c.fillStyle='#a16930';
    c.beginPath();c.moveTo(u,v-6);c.lineTo(u+6,v);c.lineTo(u,v+6);c.lineTo(u-6,v);c.fill();}
  if(position){const [u,v]=point(...position);c.fillStyle='#ce5c32';c.strokeStyle='#fff9ed';c.lineWidth=2;
    c.beginPath();c.arc(u,v,6,0,Math.PI*2);c.fill();c.stroke();}
  plan.setAttribute('aria-label',room.name+' floor plan. '+areas.map(a=>a.name).join(', '));
  const legend=item('div','',figure);legend.className='map-legend floor-legend';item('span','You',legend);
  if(room.lift)item('span','Elevator',legend).className='map-lift';
  if(workstation)item('span','Work surface',legend).className='map-work';
  if(room.features.some(f=>f.action==='exit'))item('span','Street exit',legend).className='map-exit';
  if(room.features.some(f=>f.action==='stairs'))item('span','Stairs',legend).className='map-stairs';
  item('h2',room.floorName||room.name,directory);
  for(const [i,area] of areas.entries()){
    if(!area.id)continue;
    const link=button(areas.length>1?(i+1)+'. '+area.name:'Walk into room',directory,()=>walk('area/'+area.id));link.className='floor-route';link.setAttribute('aria-label','Walk to '+area.name);
  }
  if(workstation){const link=button(workstation.label,directory,()=>walk(workstation.id));link.className='floor-route';link.setAttribute('aria-label','Walk to activity · '+workstation.label);}
  for(const f of room.features.filter(f=>['stairs','exit','lift'].includes(f.action))){
    button('Walk to '+({exit:'street exit',stairs:'stairs',lift:'elevator'}[f.action]),directory,()=>walk(f.id)).className='floor-route';
  }
  if(!room.underground)for(const f of room.features.filter(f=>['coast','travel','screen','look','adopt','listen'].includes(f.action))){
    const link=button(f.label,directory,()=>walk(f.id));link.className='floor-route';
    link.setAttribute('aria-label','Walk to '+f.label);
  }
}

export function initUI(actions){
  const canvas=el('world'),dialog=el('panel'),panel=el('panel-body'),stick=el('stick');
  const liftDialog=el('lift-panel');let destination=null;
  let current={},tab='map',boroughOverview=false,previousPause=false,run=false,pointer=null,timer,waypoint=null;
  const focus=()=>canvas.focus({preventScroll:true});
  function openLift(floor,floors,ground){
    if(liftDialog.open)return;
    destination=null;release();
    el('lift-address').textContent=ground.name+' · '+(floor.floor===0?'Ground floor':'Floor '+floor.floor);
    const buttons=el('lift-floors');buttons.replaceChildren();
    for(const other of floors.slice().reverse()){
      const b=button('',buttons,()=>{destination=other.id;liftDialog.close();});
      const num=floorNumber(other);item('b',num,b);item('span',other.floorName||other.name,b);
      b.disabled=other.id===floor.id;
      if(b.disabled){b.setAttribute('aria-current','location');item('small','Here',b);}
      b.setAttribute('aria-label','Floor '+num+' · '+(other.floorName||other.name));
    }
    liftDialog.showModal();
    const next=floors.find(f=>f.floor===floor.floor+1)||floors.find(f=>f.floor===floor.floor-1);
    if(next)Array.from(buttons.children).find(b=>b.firstChild.textContent===floorNumber(next))?.focus();
  }
  el('leave-lift').addEventListener('click',()=>liftDialog.close());
  liftDialog.addEventListener('close',()=>{const target=destination;destination=null;actions.leaveLift(target);focus();});
  function clearStick(){
    pointer=null;stick.firstElementChild.style.transform='';actions.move(0,0);
  }
  function release(){
    clearStick();run=false;el('touch-run').setAttribute('aria-pressed','false');
    actions.setRun(false);actions.brake(false);
  }
  function setting(label){
    const row=item('div','',panel);row.className='setting';item('span',label,row);return row;
  }
  function settings(){
    for(const [label,prop,handler] of [['Game sound','sound',actions.setSound],['Reduce motion','reduced',actions.setReduced],['Pixel blood','blood',actions.setBlood]]){
      const input=item('input','',setting(label));input.type='checkbox';input.checked=current[prop];input.setAttribute('aria-label',label);
      input.addEventListener('change',()=>handler(input.checked));
    }
    const pair=item('span','',setting('Zoom'));pair.className='pair';
    for(const [label,num,enabled] of [['−',-1,current.canZoomOut],['+',1,current.canZoomIn]]){
      const b=button(label,pair,()=>{actions.zoom(num);display();});b.disabled=!enabled;b.setAttribute('aria-label',num>0?'Zoom in':'Zoom out');
    }
    const lighting=item('select','',setting('Scene lighting'));lighting.setAttribute('aria-label','Scene lighting');
    for(const [value,label] of [['auto','World clock'],['day','Daylight'],['night','Night']])item('option',label,lighting).value=value;
    lighting.value=current.lighting;lighting.addEventListener('change',()=>actions.setLighting(lighting.value));
    const weather=item('select','',setting('Outdoor weather'));weather.setAttribute('aria-label','Outdoor weather');
    for(const [value,label] of [['auto','World weather'],['clear','Clear'],['rain','Light rain']])item('option',label,weather).value=value;
    weather.value=current.weather;weather.addEventListener('change',()=>actions.setWeather(weather.value));
    const full=Boolean(document.fullscreenElement);
    const fs=button(full?'Leave fullscreen':'Enter fullscreen',setting('Display'),async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else await el('player-frame').requestFullscreen();
        dialog.close();
      }catch{announce('Fullscreen is unavailable in this browser window.');dialog.close();}
    });
    fs.id='fullscreen';
    const restore=button('Restore residents',setting('Combat'),()=>{
      actions.restoreResidents();restore.disabled=true;restore.textContent='Residents restored';
    });
    restore.className='control-button';restore.disabled=!current.injured;
    const build=document.documentElement.dataset.build;
    item('p',[current.saveMessage,build?'Build '+build.slice(0,8):''].filter(Boolean).join(' · '),panel).className='save-info';
  }
  function display(){
    panel.replaceChildren();
    document.querySelectorAll('[data-tab]').forEach(b=>{if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    el('where').textContent=[current.sceneName,current.timeLabel].filter(Boolean).join('  ·  ');
    if(tab==='map'){
      const room=current.sceneId==='court'?null:current.floor;
      if(current.inTransit){item('p','The train is moving. Return to the game to finish the ride.',panel);return;}
      if(current.boat){item('p','Steer with the movement controls or tap the water. Use the boat again to step off.',panel);return;}
      if(room&&!boroughOverview)drawFloorPlan(panel,{...room,features:room.features.concat(current.extras||[])},current.indoorPosition,id=>{waypoint=id;dialog.close();},current.workstation);
      else drawMap(panel,current,!room&&current.mode!=='Bicycle'?id=>{waypoint=id;dialog.close();}:null);
      if(room){
        if(!boroughOverview&&current.job&&current.job.floor!==room){
          const {floor,spot}=current.job;item('p',spot.label+' · '+(floor.floor===0?'Ground floor':'Floor '+floor.floor)+' · '+floor.floorName,panel);
        }
        const switchMap=button(boroughOverview?'Show building floor plan':'Show borough map',panel,()=>{boroughOverview=!boroughOverview;display();});
        switchMap.className='control-button map-switch';
      }
      animalControls();
    }
    if(tab==='notes'){
      if(!current.notes?.length)item('p','Inspect an object to add your first field note.',panel);
      for(const note of [...(current.notes||[])].reverse()){const article=item('article','',panel);item('h2',note.title,article);item('p',note.text,article);}
    }
    if(tab==='guide'){
      item('p','Pick up gold stars to unlock outfits. Use Dash for a burst of speed. In Street runs, follow the arrow through each glowing ring to set a personal best.',panel);
      for(const [label,key] of [['Street runs','R'],['Stars and outfits','B'],['Photo mode','C'],['Dash on foot','Space']]){
        const row=item('div','',panel);row.className='binding';item('span',label,row);item('kbd',key,row);
      }
      item('p','On the street map, choose Walk or Fast travel and pick a destination. Fast travel takes you to the entrance. At a station, choose platform A or B. At a jetty, call or board the boat. Walk into the sea to swim and use the boat again to jump off.',panel);
      item('p','Find the balcony, TV and pixel studio at Mending Flat. Take the elevator to the top floor of Alder Court or Juniper Café to go outside. Visit Lyric Cinema for Lantern Run. Paws on the Pier opens on day 3 and Sunbeam Arcade on day 4.',panel);
      item('p','Befriend an animal with Use. The map lets you send your companion home or call them back. Open the clock to choose a seasonal festival, rain or an outage. Shops display their hours on the map.',panel);
      for(const [label,key] of [['Walk or steer','WASD / arrows'],['Run','Shift'],['Use, mount or park','E / Enter'],['Punch','J'],['Knife attack','K'],['Brake bicycle','Space'],['Map','M'],['Game menu','Esc'],['Zoom','+ / −']]){
        const row=item('div','',panel);row.className='binding';item('span',label,row);item('kbd',key,row);
      }
      item('p','On foot, approach a resident until their name and health appear. Punch removes one bar and Knife removes two. A resident who loses all three dies and stays out of the game. Settings lets you restore all residents or hide pixel blood.',panel);
      item('p','V opens City view. Drag to look around, pinch or scroll to zoom, or follow a resident. Select a building and tap a floor to see inside. All shows the entire building and Below reveals the tunnels. Choose Free roam to return to your character.',panel);
      item('p','T opens the clock. Drag through the day or pick a time. Change the weather and season, or press the speed button to cycle between 1×, 10×, 60× and Still.',panel);
      item('p','Use Next day to see the gardens grow and watch the scaffolding come down at Alder Court and Brick Kiln by day four. Visit the bakery at 6 AM, the florist at 8 AM, the café at 10 AM or the market at noon to watch deliveries.',panel);
      item('p','L starts a lo-fi scene. Use the arrows to switch rooms and Space to pause audio. The controls fade while you listen. Tap or move the pointer to bring them back.',panel);
      item('p','Click or tap open ground to travel there. Use the elevator call panel inside a building, then choose a floor. On a touch screen, drag the movement pad and tap Use beside a door or object.',panel);
    }
    if(tab==='settings')settings();
  }
  function animalControls(){
    const adopted=pets.find(p=>p.id===current.pet?.id);
    const choose=(pet,following)=>{
      actions.setPet(pet?.id,following);dialog.close();
      announce(pet?pet.name+(following?' is following you.':' is resting at your flat.'):'Your companion is roaming again.');
    };
    if(adopted){
      const row=setting(adopted.name+' · '+adopted.kind);
      button(current.pet.following?'Send home':'Call to me',row,()=>choose(adopted,!current.pet.following)).className='control-button';
      button('Release',row,()=>choose(null)).className='control-button';
    }
    if(current.sceneId==='haven'){
      item('h2','Adopt a companion',panel);
      const row=item('div','',panel);row.className='pet-list';
      for(const a of pets)button(a.name+' · '+a.kind,row,()=>choose(a,true)).className='control-button';
    }else if(current.sceneId==='court'&&current.mode!=='Bicycle'){
      const details=item('details','',panel);item('summary','Find animals',details);
      for(const f of current.animals)button(f.label,details,()=>{waypoint=f.id;dialog.close();}).className='floor-route';
    }
  }
  function open(next=tab){
    if(liftDialog.open||actions.travelling()||actions.inRun())return;
    if(!dialog.open){previousPause=Boolean(current.paused);release();actions.pause(true);dialog.showModal();}
    tab=next;display();
  }
  el('menu').addEventListener('click',()=>open());
  el('close-menu').addEventListener('click',()=>dialog.close());
  document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.tab)));
  dialog.addEventListener('close',()=>{
    actions.pause(waypoint?false:previousPause);focus();
    if(waypoint){actions.walkTo(waypoint);waypoint=null;}
  });
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
  document.addEventListener('keydown',e=>{
    if(el('device').open||el('title-screen').open||el('arcade').open||actions.inRun())return;
    if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||liftDialog.open||el('observer').open||el('time-panel').open)return;
    if((e.code==='Escape'||e.code==='KeyM')&&!dialog.open){
      e.preventDefault();open(e.code==='KeyM'?'map':tab);
    }else if(e.code==='KeyM'&&dialog.open){e.preventDefault();dialog.close();}
  });
  el('resume').addEventListener('click',()=>{actions.pause(false);focus();});
  for(const id of ['prompt','touch-use'])el(id).addEventListener('click',()=>{actions.interact();focus();});
  const combat=el('combat'),opponent=el('opponent');
  const attacks=Array.from(combat.querySelectorAll('button'));
  for(const b of attacks)b.addEventListener('click',()=>{actions.attack(b.dataset.attack);focus();});
  let flash;
  function strike(hit){
    clearTimeout(flash);
    for(const b of attacks)b.classList.toggle('striking',b.dataset.attack===hit.kind);
    flash=setTimeout(()=>attacks.forEach(b=>b.classList.remove('striking')),190);
    if(!hit.target)announce('Move closer until a name appears.');
    else if(!hit.dead)announce('');
  }
  el('touch-run').addEventListener('click',()=>{run=!run;el('touch-run').setAttribute('aria-pressed',String(run));actions.setRun(run);focus();});
  el('touch-brake').addEventListener('pointerdown',e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);actions.brake(true);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el('touch-brake').addEventListener(type,()=>actions.brake(false));
  function moveStick(e){
    const r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,max=r.width*.30;
    const radius=Math.max(max,Math.hypot(x,y)),dx=x/radius,dy=y/radius;
    stick.firstElementChild.style.transform='translate('+dx*max+'px,'+dy*max+'px)';actions.move(dx,dy);
  }
  stick.addEventListener('pointerdown',e=>{if(pointer!==null)return;e.preventDefault();pointer=e.pointerId;stick.setPointerCapture(pointer);moveStick(e);});
  stick.addEventListener('pointermove',e=>{if(pointer===e.pointerId)moveStick(e);});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(pointer===e.pointerId)clearStick();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
  window.addEventListener('blur',release);
  function update(view){
    const old=current;current=view;
    if(old.sceneId!==view.sceneId)boroughOverview=false;
    if(old.sceneName!==view.sceneName)document.title='Little Borough — '+view.sceneName;
    const cycle=view.mode==='Bicycle';el('touch-brake').hidden=!cycle;
    el('touch-run').hidden=cycle||view.boat||view.mode==='Swim';
    el('touch-controls').hidden=view.inTransit;
    combat.hidden=!view.canAttack||!view.target;
    if(view.target!==old.target||view.health!==old.health){
      opponent.hidden=!view.target;
      opponent.firstElementChild.textContent=view.target||'';
      opponent.setAttribute('aria-label',view.target?view.target+', '+view.health+' of 3 health':'');
      opponent.querySelectorAll('i').forEach((bar,i)=>bar.classList.toggle('lost',i>=view.health));
    }
    el('prompt').hidden=!view.prompt||view.paused;
    const prompt=el('prompt');
    prompt.classList.toggle('in-room',Boolean(view.promptPoint));
    if(view.promptPoint&&view.prompt&&!view.paused){
      const [x,y]=view.promptPoint;
      prompt.style.setProperty('--actor-x',(x*100).toFixed(2)+'%');
      prompt.style.setProperty('--actor-y',(y*100).toFixed(2)+'%');
    }
    if(el('prompt-label').textContent!==view.prompt)el('prompt-label').textContent=view.prompt||'';
    el('paused-cover').hidden=!view.paused||dialog.open;
    if(view.saveMessage==='Session only'&&old.saveMessage!==view.saveMessage)announce('Browser storage is unavailable. This outing lasts for this session.');
  }
  function announce(message){
    clearTimeout(timer);const toast=el('toast');toast.textContent=message;toast.hidden=!message;
    if(message)timer=setTimeout(()=>{toast.hidden=true;},Math.max(2800,message.length*54));
  }
  function offerWait(hours){
    announce('Opening hours '+hours.hours+' ');
    const b=button('Wait until open',el('toast'),()=>{announce('');actions.waitForOpening(hours.opensAt);focus();});
    b.className='control-button';
    clearTimeout(timer);timer=setTimeout(()=>announce(''),6500);
  }
  function openAnimals(){open('map');panel.querySelector('.pet-list button')?.focus();}
  return {update,announce,strike,offerWait,openAnimals,openMap:()=>open('map'),openLift};
}
