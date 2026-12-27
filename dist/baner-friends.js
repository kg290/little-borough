import {distance,gameLength,metres,rides} from './baner-world.js';
import {paintDrive,isMotor,isRide} from './baner-driving.js';
import {playerSprite} from './baner-life.js';
import {spriteDirection} from './baner-camera.js';
import {carMeet,swatches} from './baner-car-meet.js';
import {portrait} from './baner-portrait.js';
import {assetURL} from './asset-url.js';
import {turnPeer} from './baner-peer-track.js';
import {vehicles,overlap} from './baner-vehicles.js';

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
  if(!last||last.room!==current.room||last.floor!==current.floor||last.mode!==current.mode||last.passenger!==current.passenger||
    Math.hypot(last.x-current.x,last.y-current.y)>35)return {...current,step:0};
  const result={...current};
  for(const k of ['x','y','fx','fy'])result[k]=last[k]+(current[k]-last[k])*alpha;
  const d=Math.hypot(last.x-result.x,last.y-result.y);
  result.step=(last.step||0)+d*2;
  if(isRide(current.mode)){
    turnPeer(last,current,alpha,result);
    result.wheelDistance=(last.wheelDistance||0)+(current.speed<0?-d:d);
  }
  return result;
}
// One small integer, including an explicit off position for daylight and
// night. Older rides without a drive state keep their automatic lamps.
export const lampBits=v=>v?1|(v.headlights?2:0)|(v.wipers?4:0)|(v.hazards?8:0)|
  (v.indicator===-1?16:v.indicator===1?32:0):0;
export function peerDrive(peer){
  const {mode,lamps,speed,steer,braking,level,wheelDistance}=peer;
  if(!(lamps&1)&&!isMotor(mode))return null;
  return {model:mode==='car'?peer.model||'sedan':mode,speed,steer,braking,level,wheelDistance,
    distance:(peer.step||0)/2,headlights:lamps&1?!!(lamps&2):undefined,
    wipers:lamps&1?!!(lamps&4):undefined,hazards:!!(lamps&8),indicator:lamps&16?-1:lamps&32?1:0};
}
const leading=p=>p&&!p.offline&&!p.room&&!p.transit&&!p.passenger&&isRide(p.mode);

// Shared time trials give every participant the same starting distance.
// Ghost only through overlapping cars. A separate lane stays fully visible.
export function peerOpacity(s,peer){
  const m=vehicles[s.drive?.model],other=vehicles[peer.mode==='car'?peer.model||'sedan':peer.mode];
  if(!m||!other||Math.abs((s.drive.level||0)-(peer.level||0))>2.2)return 1;
  const {x,y,fx,fy}=s.player;
  const hit=overlap(x,y,fx,fy,m.width,m.half,{...other,x:peer.x,y:peer.y,dx:peer.fx,dy:peer.fy});
  return hit?Math.max(0,1-hit.depth/Math.min(m.width,other.width)):1;
}

// The trip strip, stop button and map use the same destination as solo
// navigation. Retarget the last leg often, but route the street graph sparingly.
export function updateConvoy(game,leader,now){
  const {s,pos}=game,dest=s.destination;
  if(!dest?.convoy)return;
  if(!s.drive||s.passenger||!leading(leader)){
    game.cancelRoute();game.refresh();game.message('Convoy ended');
    return;
  }
  if(now<dest.next)return;
  dest.next=now+200;
  const here=pos(),goal=leader.level?[leader.x,leader.y,leader.level]:[leader.x,leader.y];
  dest.approach=dest.pos=goal;
  while(s.route.length>1&&distance(here,s.route[0])<10)s.route.shift();
  if(distance(here,goal)<24&&Math.abs((s.drive.level||0)-(leader.level||0))<2.2){
    s.route=[goal];dest.planAt=0;
  }else if(!dest.planAt||now>=dest.planAt&&(distance(here,dest.from)>8||distance(goal,dest.to)>8)){
    const route=game.atlas.cab(here,goal,s,leader);
    s.route=route?[...route.drive,...route.dropoff]:[];
    if(!s.route.length||distance(s.route.at(-1),goal)>.01)s.route.push(goal);
    dest.planAt=now+1200;dest.from=here;dest.to=goal;
  }else s.route[s.route.length-1]=goal;
}
export function createFriends(game,studio){
  const {s,body,sheet,el,button,option,close,pos,paths,travel,getRoom,message,dialog,refresh,byId,put}=game;
  const {key,name,avatar}=game.profile;
  const recent='little-borough.room.'+name;
  let invite=new URLSearchParams(globalThis.location?.hash?.slice(1)).get('room')?.toUpperCase();
  if(!validRoom(invite))invite=null;
  let room=null,me,targets=[],next=0,pending=false,seat=false,ready=false,stale=0,version=0;
  let back,redraw,scheduled=0,lastShot=0,runTicket=null,disconnected=false,slot=0;
  let live=null,challenge,clockOffset=-Infinity,lastInvite=0;
  const trials=()=>game.driveCourses?.()||[];
  // Keep board IDs 4–6 stable even if a missing road disables one trial.
  const courses=()=>[...rides,...['amar','high','bypass'].map(id=>trials().find(c=>c.id===id))];
  const courseId=course=>courses().findIndex(c=>c&&(c===course||course.id!=null&&c.id===course.id));
  const available=()=>!getRoom()&&!s.bus&&!s.taxi&&!s.metro&&!s.passenger&&!s.photo&&!game.racing();
  const canChallenge=()=>available()&&!s.guestOutfit;
  const endpoint='/api/pune';
  const stateLabel=()=>room==='BANER'?'Pride Gateway · Bay '+(slot+1):'Room '+room;
  const badge=el('button','',document.getElementById('hud'),'crew-badge');
  badge.hidden=true;badge.onclick=()=>open();
  const shotLabel=el('div','',document.querySelector('main'),'countdown');shotLabel.hidden=true;
  function pose(){
    const local=getRoom(),p=local?.player||s.player;
    if(challenge&&(!game.racing()||performance.now()+clockOffset>=challenge[1]))challenge=null;
    return {x:p.x,y:p.y,fx:p.fx,fy:p.fy,moving:local?p.moving:s.moving,seated:p.seated,paint:s.carPaint,
      model:s.mode==='car'?s.drive?.model:s.carModel,lamps:lampBits(s.drive),level:s.drive?.level,challenge,
      room:s.roomId,floor:local?.floor||0,mode:local?'walk':s.mode,outfit:s.outfit,
      transit:local?.parking?'garage':s.bus?'bus':s.metro?'metro':s.taxi?'taxi':game.racing()?'run':null,
      speed:s.drive?.speed||0,steer:s.drive?.steer||0,braking:s.drive?.braking,
      seat:seat&&!!s.drive&&!s.passenger&&s.mode==='car'&&!game.racing(),passenger:s.passenger?.id,ready};
  }
  async function request(action,extra={}){
    const sent=pose();
    const result=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,key,name,avatar,code:room,pose:sent,...extra}),signal:AbortSignal.timeout(6000),keepalive:action==='leave'});
    const data=await result.json().catch(()=>({}));
    if(!result.ok||data.error)throw Error(data.error||'Multiplayer service unavailable');
    if(action==='sync')data.requestedSeat=sent.passenger;
    return data;
  }
  function apply(data){
    room=data.code;me=data.id;targets=data.peers;stale=0;disconnected=false;
    clockOffset=Math.max(clockOffset,data.now-performance.now());
    slot=data.slot;
    const guest=targets.find(p=>p.passenger===me);
    s.guestOutfit=guest?.outfit;s.guestAvatar=guest?.avatar;
    if(room==='BANER'){
      s.showcase=[];
      for(const p of targets)s.showcase[p.slot]=p;
      s.showcase[slot]={id:me,paint:s.carPaint,mode:s.mode,model:s.carModel};
    }
    const label=(room==='BANER'?'Meet':room)+' · '+(targets.length+1)+'/6';
    badge.hidden=false;if(badge.textContent!==label)badge.textContent=label;
    // An unrelated movement snapshot can arrive while the boarding request
    // is still in flight. Only act on a refusal once that step was processed.
    const rider=s.passenger;
    if(rider&&data.passenger!==rider.id&&
      (live?data.own.seq>=rider.requested:data.requestedSeat===rider.id)){
      leaveCar();message('Your driver stopped sharing this car.');
    }
    for(const p of targets)if(p.challenge&&!p.offline&&p.challenge[1]>Math.max(data.now,lastInvite)){
      lastInvite=p.challenge[1];
      if(canChallenge())message(displayName(p)+' invited you to a drive · Phone → Friends',4500);
    }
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
            if(reset){
              game.release();game.restoreOnline(data.own);
              if(s.passenger)s.passenger.requested=0;
            }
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
    if(s.destination?.convoy)game.cancelRoute();
    challenge=null;clockOffset=-Infinity;lastInvite=0;
    s.guestOutfit=s.guestAvatar=undefined;s.showcase=null;
    seat=ready=false;scheduled=0;shotLabel.hidden=true;redraw=null;pending=false;
    if(session)game.stopOnline();
  }
  function ride(peer){
    peer=targets.find(p=>p.id===peer.id);
    if(s.drive||!available()||!peer?.seat||peer.offline||Math.abs(peer.speed)>1.5||distance(pos(),[peer.x,peer.y])>14)return;
    game.cancelRoute();game.release();
    s.passenger={id:peer.id,from:pos(),driver:peer};s.mode='car';s.drive={};
    sitWith(peer);s.passenger.requested=live?.sync()??0;
    game.boardPassenger?.();
    next=0;close();refresh();message('Passenger · E to get out');
  }
  function sitWith(driver){
    const {x,y,fx,fy,moving}=driver,v=peerDrive(driver);
    s.passenger.driver=driver;
    Object.assign(s.player,{x,y,fx,fy});
    Object.assign(s.drive,v,{headlightsOverride:v.headlights,wipersOverride:v.wipers});
    s.moving=moving;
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
    if(s.destination?.convoy)updateConvoy(game,s.peers.find(p=>p.id===s.destination.convoy),now);
    if(s.passenger){
      const driver=s.peers.find(p=>p.id===s.passenger.id);
      if(driver?.mode==='car')sitWith(driver);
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
  function follow(id){
    if(s.destination?.convoy===id){
      game.cancelRoute();close();refresh();return;
    }
    const leader=targets.find(p=>p.id===id);
    if(!available()||!s.drive||!leading(leader))return;
    game.cancelRoute();
    s.destination={name:displayName(leader),convoy:id,next:0};
    updateConvoy(game,leader,performance.now());
    close();refresh();message('Following '+displayName(leader)+' · You steer');
  }
  function inviteDrive(){
    sheet('Challenge friends','handset app social',()=>open(),'Friends');
    el('p','Choose a drive. Everyone in this room has 12 seconds to join from Friends.');
    for(const course of trials())option(course.name,metres(course.length)+' · '+course.detail,()=>{
      if(!canChallenge()||!room||disconnected)return;
      const start=performance.now()+12000;
      if(!game.challengeDrive(course,start))return;
      challenge=[courseId(course),Math.round(start+clockOffset)];
      next=0;live?.sync();
    },false,'flag');
  }
  function joinDrive(id,at){
    const offer=targets.find(p=>p.id===id&&!p.offline)?.challenge;
    const start=at-clockOffset;
    if(!canChallenge()||!offer||offer[1]!==at||start<=performance.now()){
      open();message('That start has passed.');return;
    }
    const course=courses()[offer[0]];
    if(course)game.challengeDrive(course,start);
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
      if(canChallenge()&&game.challengeDrive&&trials().length)button('Challenge friends',inviteDrive);
      const members=el('div','',body,'members');
      let last='';
      redraw=()=>{
        if(!members.isConnected){redraw=null;return;}
        const serverNow=performance.now()+clockOffset;
        const state=JSON.stringify([disconnected,s.destination?.convoy,targets.map(p=>[p.id,p.name,p.avatar,p.outfit,p.room,p.floor,p.mode,p.passenger,p.seat,p.ready,p.offline,p.transit,
          p.challenge?.[1]>serverNow?p.challenge[1]:0,
          Math.abs(p.speed)<1.5,distance(pos(),[p.x,p.y])<=14,Math.floor(distance(pos(),[p.x,p.y])/5)])]);
        if(state===last)return;
        last=state;members.replaceChildren();
        if(!targets.length)el('small',disconnected?'Reconnecting…':'Waiting for others…',members);
        for(const p of targets){
          if(!p.offline&&!disconnected&&canChallenge()&&p.challenge?.[1]>serverNow){
            const [index,at]=p.challenge,course=courses()[index];
            if(course)button('Join '+displayName(p)+' · '+course.name,()=>joinDrive(p.id,at),members,'gold');
          }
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
          }else if(s.drive&&!s.passenger&&leading(p)){
            button(s.destination?.convoy===p.id?'Unfollow':'Follow',()=>follow(p.id),box);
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
    courses().forEach((ride,i)=>{if(ride)el('option',ride.name,choose).value=i;});choose.value=course;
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
    runTicket=request('start',{course:courseId(course)}).catch(()=>null);
  }
  async function finishRun(course,elapsed){
    if(!room||!runTicket)return;
    const start=await runTicket;runTicket=null;
    if(!start)return;
    const note=el('small','Posting your time…');
    try{
      await request('finish',{course:courseId(course),elapsed,ticket:start.ticket});
      note.textContent='Posted to Community times';
    }catch{note.textContent='Saved locally. Could not post this run.';}
  }
  const labels=[];
  function paint(c,p,state,add,visible,cam){
    labels.length=0;
    for(const peer of s.peers){
      const {x,y,fx,fy,mode}=peer;
      if(peer.room||peer.passenger||peer.id===s.passenger?.id||!visible(x,y,72))continue;
      const vehicle=isRide(mode),rise=vehicle&&peer.level||0;
      const point=rise?(a,b,z=0)=>p(a,b,z+rise):p;
      const [u,v,d]=point(x,y);
      // Two new arrivals can have exactly the same saved position.
      const gap=Math.hypot(x-s.player.x,y-s.player.y);
      const offset=!vehicle&&gap<2?(peer.id<me?-1:1)*Math.round(18*(1-gap/2)):0;
      const alpha=vehicle&&gap<7?peerOpacity(s,peer):1;
      const guest=s.peers.find(p=>p.passenger===peer.id);
      const rider={...state,player:peer,mode,outfit:peer.outfit,avatar:peer.avatar,moving:peer.moving,sprinting:peer.sprinting,step:peer.step,
        passenger:null,guestOutfit:guest?.outfit,guestAvatar:guest?.avatar,carPaint:peer.paint,
        taxi:null,bus:null,tasting:null,activity:null,drive:vehicle?peerDrive(peer):null};
      add(x,y,()=>{
        if(!alpha)return;
        c.save();
        c.globalAlpha*=alpha;
        if(offset)c.translate(offset,0);
        if(vehicle)paintDrive(c,point,rider,!!cam,gameLength(peer.step/2));
        else{
          if(cam){
            const [a,b]=spriteDirection(fx,fy);rider.player={...peer,fx:a,fy:b};
          }
          playerSprite(c,p,rider);
        }
        c.restore();
      },vehicle,1,rise&&!cam?[x+6,y+6]:undefined);
      if(s.photo)continue;
      if(!cam)labels.push({x:u+offset,y:v,text:displayName(peer)});
      else if(d<60&&d>cam.distance*.55)add(x,y,()=>{
        const unit=Math.min(1.4,cam.focal/d/10);
        const shift=vehicle&&s.activity?Math.max(0,1-gap/32)*54:0;
        c.save();c.translate(Math.round(u+shift)+offset,Math.round(v-cam.focal/d*3.65));c.scale(unit,unit);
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
