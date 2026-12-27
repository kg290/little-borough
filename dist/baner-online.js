import {Client} from '@colyseus/sdk';
import {peerTrack} from './baner-peer-track.js';
import {ONLINE_VERSION,WALK_HZ,stepWalk} from './baner-online-walk.js';
import {mapLength,travelSpeed} from './baner-world.js';

const INTERPOLATION_MS=70;
const step=1/WALK_HZ;
const sameScene=(a,b)=>a.room===b.room&&a.floor===b.floor;
const stateKey=p=>[p.room,p.floor,p.mode,p.model,p.lamps,p.seated,p.paint,p.outfit,p.seat,p.passenger,p.ready,p.transit,p.challenge?.[1]].join('|');
const walking=p=>p.mode==='walk'&&!p.seated&&!p.transit;

// Only loaded after the player asks to join. The long-lived profile key
// never leaves the same-origin admission endpoint.
export async function connectOnline(admission,code,game,pose,events){
  const {endpoint,ticket}=admission;
  const response=await fetch(endpoint+'/online/seat',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({ticket,code,version:ONLINE_VERSION}),signal:AbortSignal.timeout(8000)});
  const reservation=await response.json();
  if(!response.ok)throw Error(reservation.error||'Unable to reserve a seat.');
  const connection=new Client(endpoint).consumeSeatReservation(reservation);
  let timeout;
  const room=await Promise.race([connection,new Promise((_,reject)=>{
    timeout=setTimeout(()=>{
      connection.then(late=>late.leave(),()=>{});
      reject(Error('Could not connect. Try again.'));
    },9000);
  })]).finally(()=>clearTimeout(timeout));
  Object.assign(room.reconnection,{minUptime:0,maxEnqueuedMessages:0,maxRetries:10,maxDelay:2000});
  const {s,getRoom,paths}=game;
  const peers=new Map(),tracks=new Map(),inputs=[];
  let id,epoch,own,seq=0,key='',online=false,closed=false,offset=Infinity,remainder=0,moving=false;
  let initial,fail;
  const joined=new Promise((yes,no)=>{initial=yes;fail=no;});
  const pending=setTimeout(()=>fail(Error('The room did not respond.')),6500);

  function snapshot(now){
    return {code:room.roomId,id,slot:own.slot,peers:[...peers.values()],own,
      passenger:own.passenger,shot:own.shot||0,now};
  }
  function notify(now,reset){
    if(initial){
      clearTimeout(pending);initial(snapshot(now));initial=null;
    }else events.update(snapshot(now),reset);
  }
  function acknowledge(p,forced=false){
    own={...own,...p};
    const predicted=inputs.find(input=>input.n===p.seq);
    while(inputs.length&&inputs[0].n<=p.seq)inputs.shift();
    const local=pose();
    if(!sameScene(local,p)){
      if(forced)events.restore(own);
      return;
    }
    if(!walking(local)||!walking(own))return;
    if(!forced&&(!predicted||Math.hypot(predicted.x-p.x,predicted.y-p.y)<.025))return;
    // Authoritative position + only the inputs the server has not processed.
    const actor={...p},indoor=getRoom(),allowed=indoor?.canWalk||paths.canWalk;
    for(const input of inputs){
      if(!sameScene(input,p))return;
      stepWalk(actor,input,allowed);
      input.x=actor.x;input.y=actor.y;
    }
    if(indoor)indoor.correct?.(actor.x,actor.y);
    else if(allowed(actor.x,actor.y)){
      s.player.x=actor.x;s.player.y=actor.y;
    }
  }
  function observe(p,at){
    peers.set(p.id,{...peers.get(p.id),...p});
    if(!tracks.has(p.id))tracks.set(p.id,peerTrack());
    tracks.get(p.id).push(peers.get(p.id),at);
  }
  room.onMessage('roster',data=>{
    if(closed)return;
    const reset=data.epoch!==epoch;
    if(reset){
      offset=Infinity;seq=0;key='';tracks.clear();inputs.length=0;
      moving=false;remainder=0;
    }
    online=true;id=data.id;epoch=data.epoch;
    offset=Math.min(offset,performance.now()-data.at);
    peers.clear();
    for(const p of data.members){
      if(p.id===id){if(reset)own=p;else acknowledge(p);}
      else observe(p,data.at);
    }
    for(const key of tracks.keys())if(!peers.has(key))tracks.delete(key);
    notify(data.now,reset);
  });
  room.onMessage('motion',data=>{
    if(closed||!online)return;
    offset=Math.min(offset,performance.now()-data.at);
    for(const p of data.poses){
      if(p.id===id)acknowledge(p);
      else if(peers.has(p.id))observe(p,data.at);
    }
    notify(data.now,false);
  });
  room.onMessage('correction',p=>{if(online&&!closed)acknowledge(p,true);});
  room.onDrop(()=>{
    online=false;inputs.length=0;remainder=0;
    if(!closed&&!initial)events.drop();
  });
  room.onReconnect(()=>{if(!closed)room.send('hello');});
  room.onLeave(()=>{
    online=false;clearTimeout(pending);
    if(initial)fail(Error('Unable to join this room.'));
    else if(!closed)events.end();
  });
  function send(p,dx,dy,sprint,include){
    if(!online||closed)return;
    const n=++seq;
    const packet={n,epoch,dx,dy,sprint};
    if(include){packet.pose=p;packet.transit=p.transit;}
    inputs.push({n,dx,dy,sprint,x:p.x,y:p.y,room:p.room,floor:p.floor});
    if(inputs.length>60)inputs.shift();
    room.send('step',packet);
    moving=!!(dx||dy||p.moving);
  }
  function sync(){
    if(!online||closed)return;
    const p=pose(),next=stateKey(p);
    if(key!==next){
      key=next;inputs.length=0;
      send(p,0,0,false,true);
    }
    return seq;
  }
  function advance(dt,simulate){
    if(!online||closed)return;
    remainder=Math.min(.105,remainder+dt);
    while(remainder+1e-9>=step){
      remainder-=step;
      const before=pose();
      simulate(step,step);
      const p=pose();
      if(!sameScene(before,p)||key!==stateKey(p)){
        sync();continue;
      }
      if(!walking(p)){
        // The server already advances every occupied seat with its driver.
        if(p.passenger)continue;
        if(p.moving||moving||p.x!==before.x||p.y!==before.y||p.steer!==before.steer||p.braking!==before.braking)send(p,0,0,false,true);
        continue;
      }
      const sprint=!!s.sprinting;
      const stride=(p.room?(sprint?4.8:3.1):mapLength(travelSpeed('walk'))*(sprint?1.55:1))*step;
      const dx=(p.x-before.x)/stride,dy=(p.y-before.y)/stride;
      if(dx||dy||moving)send(p,dx,dy,sprint,false);
    }
  }
  function neutral(){
    if(moving&&online&&!closed){
      room.send('neutral');moving=false;
    }
    remainder=0;
  }
  function leave(){
    if(closed)return;
    closed=true;online=false;
    room.leave().catch(()=>{});
  }
  room.send('hello');
  try{
    const state=await joined;
    return {state,advance,sync,neutral,leave,
      sample:now=>online?[...tracks.values()].map(t=>t.sample(now-offset-INTERPOLATION_MS)):[],
      shoot:()=>{if(online)room.send('photo');}};
  }catch(error){leave();throw error;}
}
