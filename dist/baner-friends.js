import {distance,gameLength,metres,rides} from './baner-world.js';
import {paintDrive,isMotor,isRide} from './baner-driving.js';
import {playerSprite} from './baner-life.js';
import {spriteDirection} from './baner-camera.js';
import {carMeet,swatches} from './baner-car-meet.js';
import {portrait} from './baner-portrait.js';
import {assetURL} from './asset-url.js';

const colors=['Coral','Amber','Silver','Jade','Blue','Gold','Teal','Plum'];
const mascots=['Otter','Heron','Myna','Swift','Kite','Egret','Fox','Tiger'];
export function alias(id){
  return colors[parseInt(id[0],16)%8]+' '+mascots[parseInt(id[1],16)%8]+' '+id.slice(2,4).toUpperCase();
}
const displayName=person=>person.name||alias(person.id);
const validRoom=code=>/^[A-F0-9]{8}$/.test(code);
function floorLabel(peer){
  if(peer.room==='amar'&&peer.floor===9)return 'Basement';
  if(peer.room==='amar'&&peer.floor===8)return 'Rooftop';
  return peer.floor?'Floor '+peer.floor:'Ground floor';
}
export function blendPeer(last,current,alpha){
  if(!last||last.room!==current.room||last.floor!==current.floor||
    Math.hypot(last.x-current.x,last.y-current.y)>35)return {...current,step:0};
  const result={...current};
  for(const k of ['x','y','fx','fy'])result[k]=last[k]+(current[k]-last[k])*alpha;
  result.step=(last.step||0)+Math.hypot(last.x-result.x,last.y-result.y)*2;
  return result;
}
export function createFriends(game,studio){
  const {s,body,sheet,el,button,option,close,pos,paths,travel,getRoom,message,dialog,refresh,byId,put}=game;
  const {key,name,avatar}=game.profile;
  const recent='little-borough.room.'+name;
  let invite=new URLSearchParams(globalThis.location?.hash?.slice(1)).get('room')?.toUpperCase();
  if(!validRoom(invite))invite=null;
  let room=null,me,targets=[],next=0,pending=false,seat=false,ready=false,stale=0,version=0;
  let back,redraw,scheduled=0,lastShot=0,runTicket=null,disconnected=false,slot=0;
  let live=null;
  const endpoint='/api/pune';
  const stateLabel=()=>room==='BANER'?'Pride Gateway · Bay '+(slot+1):'Room '+room;
  const badge=el('button','',document.getElementById('hud'),'crew-badge');
  badge.hidden=true;badge.onclick=()=>open();
  const shotLabel=el('div','',document.querySelector('main'),'countdown');shotLabel.hidden=true;
  function pose(){
    const local=getRoom(),p=local?.player||s.player;
    return {x:p.x,y:p.y,fx:p.fx,fy:p.fy,moving:local?p.moving:s.moving,seated:p.seated,paint:s.carPaint,
      room:s.roomId,floor:local?.floor||0,mode:local?'walk':s.mode,outfit:s.outfit,
      transit:local?.parking?'garage':s.bus?'bus':s.metro?'metro':s.taxi?'taxi':game.racing()?'run':null,
      speed:s.drive?.speed||0,steer:s.drive?.steer||0,braking:s.drive?.braking,
      seat:seat&&!!s.drive&&!s.passenger&&s.mode==='car',passenger:s.passenger?.id,ready};
  }
  async function request(action,extra={}){
    const result=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,key,name,avatar,code:room,pose:pose(),...extra}),signal:AbortSignal.timeout(6000),keepalive:action==='leave'});
    const data=await result.json().catch(()=>({}));
    if(!result.ok||data.error)throw Error(data.error||'Multiplayer service unavailable');
    return data;
  }
  function apply(data){
    room=data.code;me=data.id;targets=data.peers;stale=0;disconnected=false;
    slot=data.slot;
    const guest=targets.find(p=>p.passenger===me);
    s.guestOutfit=guest?.outfit;s.guestAvatar=guest?.avatar;
    if(room==='BANER'){
      s.showcase=[];
      for(const p of targets)s.showcase[p.slot]=p;
      s.showcase[slot]={id:me,paint:s.carPaint,mode:s.mode};
    }
    const label=(room==='BANER'?'Meet':room)+' · '+(targets.length+1)+'/6';
    badge.hidden=false;if(badge.textContent!==label)badge.textContent=label;
    if(s.passenger&&data.passenger!==s.passenger.id){leaveCar();message('Your driver stopped sharing this car.');}
    const own=pose();
    const latest=Math.max(data.shot,...targets.filter(p=>ready&&p.room===own.room&&p.floor===own.floor&&
      Math.hypot(p.x-own.x,p.y-own.y)<55).map(p=>p.shot||0));
    if(latest>lastShot&&latest>data.now){
      lastShot=latest;scheduled=performance.now()+latest-data.now;
      if(dialog.open&&dialog.classList.contains('social'))close();
    }
    redraw?.();
  }
  async function connect(action,code,feedback){
    if(pending)return;
    if(action==='join'&&code!=='BANER'&&!validRoom(code)){
      feedback.textContent='Enter the eight letters and numbers from your friend.';return;
    }
    const pass=++version;
    pending=true;feedback.textContent='Connecting…';
    try{
      const admission=await request('admit',{code});
      if(pass!==version||!feedback.isConnected||!dialog.open)return;
      if(admission.enabled){
        const {connectOnline}=await import(assetURL('./baner-online.js',import.meta.url));
        const session=await connectOnline(admission,code,game,pose,{
          update(data,reset){
            if(pass!==version)return;
            if(reset){game.release();game.restoreOnline(data.own);}
            apply(data);
          },
          restore(actor){if(pass===version)game.restoreOnline(actor);},
          drop(){
            if(pass!==version)return;
            disconnected=true;badge.textContent='Reconnecting…';game.release();redraw?.();
          },
          end(){
            if(pass!==version)return;
            disconnect();message('Connection lost · Back in solo play',4000);
            if(dialog.open&&dialog.classList.contains('social'))open();
          }
        });
        if(pass!==version||!feedback.isConnected||!dialog.open){session.leave();return;}
        live=session;
        if(invite){invite=null;history.replaceState(history.state,'',location.pathname+location.search);}
        try{sessionStorage.removeItem(recent);}catch{}
        game.startOnline(live.state.own);
        apply(live.state);open();return;
      }
      // Existing deployments can still use their old rooms until a game
      // service is configured. A failed live join never falls back silently.
      const result=await request(action,{code});
      if(pass!==version||!feedback.isConnected||!dialog.open){
        request('leave',{code:result.code}).catch(()=>{});return;
      }
      apply(result);open();
    }catch(e){feedback.textContent=e.message;}
    finally{pending=false;}
  }
  function leaveCar(){
    if(!s.passenger)return;
    const origin=s.passenger.from;s.passenger=null;
    game.park();
    const safe=paths.restore(pos())||origin;
    put(safe);game.release();refresh();next=0;
  }
  function disconnect(){
    ++version;
    if(!room)return;
    const session=live;live=null;
    if(session)session.leave();else request('leave').catch(()=>{});
    me=null;stale=next=0;disconnected=false;runTicket=null;
    leaveCar();room=null;targets=[];s.peers=[];badge.hidden=true;
    s.guestOutfit=s.guestAvatar=undefined;s.showcase=null;
    seat=ready=false;scheduled=0;shotLabel.hidden=true;redraw=null;pending=false;
    if(session)game.stopOnline();
  }
  function ride(peer){
    if(s.drive||s.roomId||s.bus||s.taxi||s.metro||game.racing())return;
    game.cancelRoute();game.release();
    s.passenger={id:peer.id,from:pos(),driver:peer};s.mode='car';s.drive={distance:0,speed:0,steer:0,braking:true};
    next=0;close();refresh();message('Passenger · E to get out');
  }
  function tick(now,dt){
    if(!room||document.hidden)return;
    if(live){
      live.sync();
      s.peers=live.sample(now).filter(peer=>!peer.offline);
    }else if(!pending&&now>=next){
      const pass=version;
      pending=true;
      const frequent=s.moving||s.passenger||targets.some(p=>p.moving);
      next=now+(frequent?280:850);
      request('sync').then(data=>{if(pass===version)apply(data);}).catch(()=>{
        if(pass!==version)return;
        next=performance.now()+Math.min(9000,1000*2**Math.min(4,++stale));
        badge.textContent='Reconnecting…';disconnected=true;
        if(stale>=3){targets=[];s.showcase=null;leaveCar();}
        redraw?.();
      }).finally(()=>{if(pass===version)pending=false;});
    }
    if(!live){
      const k=1-Math.exp(-dt*10);
      s.peers=targets.map(peer=>blendPeer(s.peers.find(p=>p.id===peer.id),peer,k));
    }
    if(s.passenger){
      const driver=s.peers.find(p=>p.id===s.passenger.id);
      if(driver){
        s.passenger.driver=driver;
        const {x,y,fx,fy,speed,steer,braking,moving}=driver;
        Object.assign(s.player,{x,y,fx,fy});Object.assign(s.drive,{speed,steer,braking});
        s.drive.distance+=Math.abs(speed)*dt;s.moving=moving;
      }
    }
    if(scheduled){
      const left=scheduled-now;shotLabel.hidden=false;
      shotLabel.textContent='Group photo · '+Math.max(1,Math.ceil(left/1000));
      if(left< -4000){scheduled=0;shotLabel.hidden=true;}
    }
  }
  function afterDraw(){
    if(scheduled&&performance.now()>=scheduled){
      scheduled=0;shotLabel.hidden=true;studio.snap(false,true);
    }
  }
  async function shoot(status){
    status.textContent='Starting a shared timer…';
    if(live){live.shoot();return;}
    try{
      const pass=version,reply=await request('shoot');
      if(pass===version){apply(reply);close();}
    }catch(e){status.textContent=e.message;}
  }
  function playerPhoto(parent,look,outfit){
    const image=el('canvas','',parent,'player-photo');
    image.width=82;image.height=93;image.setAttribute('aria-hidden','true');
    image.getContext('2d').drawImage(portrait(outfit,look),0,0);
  }
  function open(parent){
    if(game.racing()){game.trip();return;}
    if(typeof parent==='function')back=parent;
    sheet('Friends','handset app social',back);redraw=null;
    if(!room){
      const summary=el('div','',body,'tuner player-card');
      playerPhoto(summary,avatar,s.outfit);
      el('small','Playing as',summary);el('b',name,summary);
      el('p',invite?'You’ve been invited to a room. Select Join to play together.':'Play together in Baner. Share a room code or enter one from a friend.');
      const status=el('small','',body,'connection');status.setAttribute('role','status');
      if(!invite)try{
        const last=JSON.parse(sessionStorage.getItem(recent));
        if(last?.expires>Date.now()&&validRoom(last.code))button('Rejoin '+last.code,()=>connect('join',last.code,status));
      }catch{}
      button('Create private room',()=>connect('create',null,status),body,'gold');
      const form=el('div','',body,'join-room');
      const input=el('input','',form);input.placeholder='8-character code';input.maxLength=8;input.autocomplete='off';
      if(invite)input.value=invite;
      input.setAttribute('aria-label','Room code');
      const join=button('Join',()=>connect('join',input.value.trim().toUpperCase(),status),form);
      input.onkeydown=e=>{if(e.key==='Enter')join.click();};
      button('Join public car meet',()=>connect('join','BANER',status));
      el('small','In multiplayer, up to five others can see your name, avatar and in-game location. Street runs share your name and time on the leaderboard.');
    }else{
      const info=el('div','',body,'tuner player-card');
      playerPhoto(info,avatar,s.outfit);
      el('strong',stateLabel(),info);el('small','You · '+name,info);
      if(room!=='BANER')info.style.userSelect='text';
      const status=el('small','',body,'connection');status.setAttribute('role','status');
      if(!live)status.textContent='Limited sync · Live server not configured';
      if(room!=='BANER')button('Copy invite link',async()=>{
        const url=new URL(location.pathname,location.origin);
        url.hash='room='+room;
        try{await navigator.clipboard.writeText(url.href);status.textContent='Invite link copied.';}
        catch{status.textContent='Share this room code instead · '+room;}
      });
      if(room==='BANER'){
        if(!getRoom()&&!s.passenger&&!s.metro&&!s.bus&&!s.taxi)button('Navigate to the meet',()=>travel(carMeet));
        swatches(game,()=>{next=0;game.save();});
        el('small','Your car is displayed in your bay while you explore on foot. Select Car in Rides to take it onto the road.');
      }
      if(s.passenger)button('Leave car',()=>{leaveCar();close();},body,'gold');
      else if(s.mode==='car'&&s.drive)button(seat?'Close passenger seats':'Open passenger seats',()=>{
        seat=!seat;next=0;open();
      },body,'gold');
      const members=el('div','',body,'members');
      let last='';
      redraw=()=>{
        if(!members.isConnected){redraw=null;return;}
        const state=JSON.stringify([disconnected,targets.map(p=>[p.id,p.name,p.avatar,p.outfit,p.room,p.floor,p.mode,p.passenger,p.seat,p.ready,p.offline,p.transit,
          Math.abs(p.speed)<1.5,distance(pos(),[p.x,p.y])<=14,Math.floor(distance(pos(),[p.x,p.y])/5)])]);
        if(state===last)return;
        last=state;members.replaceChildren();
        if(!targets.length)el('small',disconnected?'Reconnecting…':'Waiting for others…',members);
        for(const p of targets){
          const box=el('div','',members,'member');
          playerPhoto(box,p.avatar,p.outfit);el('b',displayName(p),box);
          const d=distance(pos(),[p.x,p.y]),where=p.offline?'Reconnecting…':p.room?
            (byId(p.room)?.name||'Indoors')+' · '+floorLabel(p):(p.passenger?'Passenger':p.transit||p.mode)+' · '+metres(d);
          el('span',(room==='BANER'?'Bay '+(p.slot+1)+' · ':'')+where+(p.ready?' · Photo ready':''),box);
          if(p.offline||disconnected)continue;
          if(p.passenger===me)el('small','Riding with you',box);
          if(p.room&&p.room===s.roomId){
            if(p.floor!==getRoom().floor)button('Take lift',()=>{
              const friend=targets.find(t=>t.id===p.id);
              if(friend?.room===s.roomId){
                getRoom().goTo(friend.floor);close();refresh();
              }
            },box);
            else el('small','On this floor',box);
          }else if(p.seat&&targets.filter(other=>other.passenger===p.id).length<3&&d<=14&&Math.abs(p.speed)<1.5&&!s.drive&&!s.roomId&&!s.bus&&!s.taxi&&!s.metro){
            button('Ride together',()=>ride(p),box);
          }else if(!s.passenger&&!s.bus&&!s.metro&&!s.taxi){
            button('Find',()=>{
              const player=targets.find(t=>p.id===t.id);
              if(!player)return;
              const goal=paths.nearest(player.x,player.y);
              const place=player.room?byId(player.room):goal&&{name:displayName(player),approach:goal,pos:goal};
              if(place)game.openMap(place);
            },box);
          }
        }
      };
      redraw();
      button(ready?'Leave photo session':'Join photo session',()=>{ready=!ready;next=0;open();});
      if(ready){
        el('small','Nearby participants save their own view to Gallery. Photos never leave the device.');
        button('Start group countdown',()=>shoot(status),body,'gold');
      }
      button('Leave room',()=>{disconnect();open();});
    }
    option('Community times','Fastest street runs',()=>leaderboard(0),false,'flag');
  }
  async function leaderboard(course){
    sheet('Street times','handset app social',()=>open(),'Friends');
    const choose=el('select','');choose.setAttribute('aria-label','Street run');
    rides.forEach((ride,i)=>{const opt=el('option',ride.name,choose);opt.value=i;});choose.value=course;
    choose.onchange=()=>leaderboard(Number(choose.value));
    const status=el('small','Getting results…');
    try{
      const data=await request('board',{course});
      if(!status.isConnected)return;
      status.textContent=data.kind==='redis'?'Top times':data.kind==='preview'?'This preview server · Session scores':'Recent scores · Temporary storage';
      if(!data.scores.length)el('p','Join a room and finish a street run to post the first time.');
      data.scores.forEach(({id,ms,name},i)=>{
        const time=(ms/1000).toFixed(1)+' s',line=el('div','',body,'rank');
        el('b',(i+1)+' · '+(name||alias(id))+(id===data.id?' (you)':''),line);el('b',time,line);
      });
    }catch(e){status.textContent=e.message;}
  }
  function startRun(course){
    if(!me||disconnected)return;
    runTicket=request('start',{course:rides.indexOf(course)}).catch(()=>null);
  }
  async function finishRun(course,elapsed){
    if(!room||!runTicket)return;
    const start=await runTicket;runTicket=null;
    if(!start)return;
    const note=el('small','Posting your time…');
    try{
      await request('finish',{course:rides.indexOf(course),elapsed,ticket:start.ticket});
      note.textContent='Posted to Community times';
    }catch{note.textContent='Saved locally. Could not post this run.';}
  }
  const labels=[];
  function paint(c,p,state,add,visible,cam){
    labels.length=0;
    for(const peer of s.peers){
      const {x,y,fx,fy,mode}=peer;
      if(peer.room||peer.passenger||peer.id===s.passenger?.id||!visible(x,y,72))continue;
      const [u,v,d]=p(x,y),vehicle=isRide(mode);
      // Two new arrivals can have exactly the same saved position.
      const gap=Math.hypot(x-s.player.x,y-s.player.y);
      const offset=!vehicle&&gap<2?(peer.id<me?-1:1)*Math.round(18*(1-gap/2)):0;
      const guest=s.peers.find(p=>p.passenger===peer.id);
      const rider={...state,player:peer,mode,outfit:peer.outfit,avatar:peer.avatar,moving:peer.moving,sprinting:peer.sprinting,step:peer.step,
        passenger:null,guestOutfit:guest?.outfit,guestAvatar:guest?.avatar,carPaint:peer.paint,
        taxi:null,bus:null,tasting:null,drive:isMotor(mode)?{...peer,distance:peer.step/2}:null};
      add(x,y,()=>{
        c.save();
        if(offset)c.translate(offset,0);
        if(vehicle)paintDrive(c,p,rider,!!cam,gameLength(peer.step/2));
        else{
          if(cam){
            const [a,b]=spriteDirection(fx,fy);rider.player={...peer,fx:a,fy:b};
          }
          playerSprite(c,p,rider);
        }
        c.restore();
      },vehicle);
      if(s.photo)continue;
      if(!cam)labels.push({x:u+offset,y:v,text:displayName(peer)});
      else if(d<60&&d>cam.distance*.55)add(x,y,()=>{
        const unit=Math.min(1.4,cam.focal/d/10);
        c.save();c.translate(Math.round(u)+offset,Math.round(v-cam.focal/d*3.65));c.scale(unit,unit);
        c.font='bold 7px sans-serif';c.textAlign='center';const text=displayName(peer);
        const w=Math.ceil(c.measureText(text).width*.5)+4;
        c.fillStyle='#2c2035ee';c.fillRect(-w,-12,2*w,12);c.fillStyle='#ffdc90';c.fillText(text,0,-3);
        c.restore();
      },true);
    }
  }
  s.network={paint,alias,labels};
  window.addEventListener('pagehide',()=>{
    if(live&&validRoom(room))try{
      sessionStorage.setItem(recent,JSON.stringify({code:room,expires:Date.now()+15000}));
    }catch{}
    disconnect();
    if(dialog?.open&&dialog.classList.contains('social'))close();
  });
  return {open,tick,leaveCar,afterDraw,startRun,finishRun,invited:!!invite,
    get realtime(){return !!live;},advance:(dt,simulate)=>live.advance(dt,simulate),
    neutral:()=>live?.neutral(),get connected(){return !!me&&!disconnected;}};
}
