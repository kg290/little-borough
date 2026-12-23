import {appIcon,wallpaper} from './baner-phone-art.js';
import {forecast,advanceWeather,conditions} from './baner-weather.js';
import {createPlayer,stations,playlists} from './baner-radio.js';
import {metres,distance} from './baner-world.js';
import {profileStorage} from './baner-profiles.js';
import {liveries} from './baner-traffic.js';

function loadPins(paths,pinKey){
  try{
    const list=JSON.parse(localStorage.getItem(pinKey));
    return list.filter(p=>typeof p?.name==='string'&&p.name.length<180&&Array.isArray(p.approach)&&
      p.approach.length===2&&p.approach.every(Number.isFinite)&&paths.canWalk(...p.approach)).slice(0,60);
  }catch{return [];}
}
export function createPhone(game,studio,friends){
  const {s,paths,sheet,body,el,button,option,clock,save,openMap,close,weather,getRoom,pos,location,congestion,travel}=game;
  const player=createPlayer(game.audio);
  const pinKey=profileStorage(game.profile,'little-borough.pune.saved-pins');
  s.savedPlaces=loadPins(paths,pinKey);
  const appList={
    Maps:maps,Cab:cab,Camera:()=>{close();studio.photo(true);},Gallery:()=>studio.gallery(open),
    Music:music,Weather:forecastApp,Messages:messages,Friends:()=>friends.open(open),
    Film:()=>studio.openFilm(open)
  };
  function app(title){
    sheet(title,'handset app');
    const row=el('div','',body,'phone-back');
    button('‹ Apps',open,row);el('b',clock(s.time),row);
  }
  function open(){
    if(game.racing()){game.trip();return;}
    sheet('Pune','handset home');
    const art=el('canvas','',body,'wallpaper');art.setAttribute('aria-hidden','true');wallpaper(art,s);
    const top=el('div','',body,'phone-time');
    el('strong',clock(s.time),top);el('small',location(),top);
    const at=conditions(s);
    el('span',at.sky.replace(' skies','')+' · '+at.temperature+'°',top);
    const grid=el('div','',body,'apps');
    for(const [name,fn] of Object.entries(appList)){
      const b=button('',fn,grid);b.dataset.app=name;b.innerHTML=appIcon(name);el('span',name,b);
      if((name==='Music'&&player.active)||(name==='Friends'&&friends.connected)||name==='Messages'&&s.meetup)b.classList.add('live');
    }
    if(player.active)button('♫  '+player.station.title+'   ·   Now playing',music,body,'playing');
  }
  function favorite(spot){
    const saved=s.savedPlaces,index=saved.findIndex(p=>distance(p.approach,spot.approach)<1);
    if(index>=0)saved.splice(index,1);
    else{
      const approach=spot.approach.slice(),name=spot.name==='Dropped pin'?'Pin '+Math.round(approach[0])+' / '+Math.round(approach[1]):spot.name;
      saved.unshift({approach,name,pos:approach,subtitle:'Saved place',id:'favorite:'+approach.join('/')});
      saved.length=Math.min(saved.length,60);
    }
    try{localStorage.setItem(pinKey,JSON.stringify(saved));}
    catch{game.message('Saved for this session only.');}
  }
  function destinations(cab){
    if(s.savedPlaces.length)el('small','SAVED PLACES',body,'kicker');
    for(const place of s.savedPlaces){
      const row=el('div','',body,'pin-row');
      button(place.name+' · '+metres(distance(pos(),place.approach)),()=>openMap(place,{cab,traffic:true}),row);
      const remove=button('×',()=>{favorite(place);cab?appList.Cab():maps();},row);
      remove.setAttribute('aria-label','Remove '+place.name);
    }
  }
  function onboard(){
    if(!s.bus&&!s.metro&&!s.passenger&&!s.taxi)return false;
    option('Current trip',s.destination?.name||'Riding together',game.trip,false,'map');
    return true;
  }
  function maps(){
    app('Maps');
    const jam=congestion(s.time);
    el('h3',jam>.75?'Rush hour':jam>.33?'Traffic building':'Light traffic');
    el('p',jam>.75?'Expect queues on main roads. Try a metro connection.':'Explore the district. Use the star on the map to save any destination.');
    const bays=s.interiors?.fixtures?.amar;
    if(bays?.['9/parked']){
      const colour=liveries[s.interiors.parkingPaint??s.carPaint??0][0];
      option('Amar Paradigm · B · Bay 03',colour+' · '+(bays['9/car-locked']?'Locked':'Unlocked'),()=>{
        const room=getRoom();
        if(s.roomId!=='amar'||!room)return openMap(game.byId('amar'));
        close();room.goTo(9);room.walkTo('meter');
      });
    }
    if(onboard())return;
    button('Open street map',()=>openMap(null,{traffic:true}),body,'gold');
    const pinned=s.savedPlaces.some(p=>distance(p.approach,pos())<1);
    button(pinned?'Remove current pin':'Save current location',()=>{favorite({name:location(),approach:pos()});maps();});
    if(s.diversions?.length){
      const nearest=s.diversions.reduce((a,b)=>distance(pos(),a.a)<distance(pos(),b.a)?a:b);
      option('Road works · '+nearest.road,'Alternating traffic · View ahead',()=>{
        const approach=paths.nearest(...nearest.a);
        if(approach)openMap({name:nearest.road,subtitle:'Temporary signals',id:'works',approach,pos:approach},{traffic:true});
      });
    }
    destinations(false);
  }
  function cab(){
    app('Cab');
    if(onboard())return;
    el('small','PICKUP',body,'kicker');el('h3',location());
    el('p','Choose a destination to see your pickup time. Your cab meets you at the nearest reachable lane.');
    button('Where to?',()=>openMap(null,{cab:true,traffic:true}),body,'gold');
    destinations(true);
  }
  function forecastApp(){
    app('Weather');
    const current=conditions(s);
    el('h3',current.sky+' · '+current.temperature+' °C');
    el('small',s.dynamicWeather?'Next change at '+clock(current.next):'Manual weather · Preview the monsoon schedule');
    const chart=el('div','',body,'forecast');
    for(const plus of [1,2,3,4,6,9]){
      const f=forecast(s.time+plus),row=el('div','',chart);
      el('span',clock(f.hour),row);el('b',f.sky,row);el('span',f.temperature+'°',row);
    }
    button(s.dynamicWeather?'Keep this weather':'Follow forecast',()=>{
      s.dynamicWeather=!s.dynamicWeather;advanceWeather(s,0);save();forecastApp();
    },body,'gold');
    button('Time and weather controls',weather);
  }
  function music(){
    player.watch(()=>{});
    app('Music');
    const now=el('div','',body,'tuner');
    const title=el('strong','',now),sub=el('small','',now);
    const controls=el('div','',body,'row');
    const stop=button('Stop',()=>{player.stop();music();},controls);
    const next=button('Next station',()=>player.next(),controls);
    const gain=el('input','');gain.type='range';gain.min=0;gain.max=85;gain.value=player.volume*100;
    gain.setAttribute('aria-label','Music volume');gain.oninput=()=>{player.volume=Number(gain.value)/100;};
    function update(){
      title.textContent=player.station?.title||'Pune airwaves';
      sub.textContent=player.station?player.station.style+' · '+player.station.bpm+' BPM':'Choose a station or playlist';
      stop.disabled=!player.active;next.disabled=!player.active?.list;
    }
    update();player.watch(update);
    for(const [category,items] of [['STATIONS',stations],['PLAYLISTS',playlists]]){
      el('small',category,body,'kicker');
      for(const item of items){
        const label=item.style||item.list.map(i=>stations[i].title).join(' / ');
        option(item.title,label,async()=>{
          try{
            if(!s.sound){s.sound=game.audio.enable(true);save();}
            await player.play(item);
            if(now.isConnected)music();
          }catch{player.stop();sub.textContent='Audio is unavailable in this browser.';}
        },player.active===item,'music');
      }
    }
  }
  function messages(){
    app('Messages');
    if(s.meetup){
      el('small','MEETING PLANNED',body,'kicker');
      const {person,place}=s.meetup;
      option(person.name,place.name+' · '+metres(distance(pos(),place.approach)),()=>travel(place));
      button('Cancel plans',()=>{s.neighborhood.cancelMeet();messages();});
    }
    for(const person of s.neighborhood.contacts()){
      option(person.name,s.meetup?.person===person?person.arrived?'Waiting for you':'On the way':person.status,()=>conversation(person));
    }
  }
  function conversation(person){
    app(person.name);
    const thread=el('div','',body,'thread');
    const add=(text,mine=false)=>el('p',text,thread,mine?'out':'in');
    add(person.greeting);
    const pending=s.meetup?.person.id===person.id?s.meetup:null;
    if(pending){
      add('See you at '+pending.place.name+'?',true);
      add(person.arrived?'I’m here. Look for my name by the entrance.':'On my way. Meet you outside!');
      button('Navigate to '+pending.place.name,()=>travel(pending.place),body,'gold');
    }
    if(s.bus||s.metro||s.taxi||s.passenger){
      el('small','Finish your ride to arrange a meetup.');return;
    }
    el('small','REPLY',body,'kicker');
    for(const place of person.plans){
      button('Meet at '+place.name+'?',()=>{
        if(s.neighborhood.invite(person,place))conversation(person);
        else add('Can’t get there right now. Try another place?');
      });
    }
    button('‹ Conversations',messages);
  }
  document.addEventListener('visibilitychange',()=>player.pause(document.hidden));
  return {open,favorite,stopMusic:player.stop};
}
