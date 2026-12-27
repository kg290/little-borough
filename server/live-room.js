import {Room} from '@colyseus/core';
import {pose,followDriver} from '../api/pune.js';
import {WALK_HZ} from '../dist/baner-online-walk.js';
import {carMeet} from '../dist/baner-car-meet.js';

const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const differentScene=(a,b)=>a.room!==b.room||a.floor!==b.floor;

// Static identity travels on membership changes. Movement frames only carry
// changed actors. Nothing in the simulation reads or writes persistent storage.
export class BanerRoom extends Room {
  maxClients=6;
  maxMessagesPerSecond=80;
  seatReservationTimeout=8;
  players=new Map();
  onCreate({roomCode}){
    this.roomId=roomCode;
    this.onMessage('hello',client=>this.hello(client));
    this.onMessage('step',(client,input)=>this.enqueue(client,input));
    this.onMessage('neutral',client=>this.stop(client));
    this.onMessage('photo',client=>{
      const player=this.players.get(client.sessionId);
      const now=Date.now();
      if(!player?.online||!player.actor.ready||now<player.actor.shot)return;
      player.actor.shot=now+4000;
      this.publish([player]);
    });
    this.setFixedTimestep(()=>this.simulate(),WALK_HZ);
    // Set after the simulation starts. Setting null at construction starts
    // a second clock timer that steals elapsed time from the fixed step.
    this.patchRate=null;
  }
  onJoin(client,{member}){
    const {id,name,avatar}=member;
    const others=[...this.players.values()].map(p=>p.actor);
    let slot=0;
    while(others.some(p=>p.slot===slot))slot++;
    const friend=others.find(p=>!p.offline&&!p.moving&&!p.passenger&&p.mode==='walk');
    const near=this.roomId==='BANER'?carMeet.approach:friend;
    const spawn=this.geometry.spawn(slot,near,others);
    const actor={...spawn,id,slot,mode:'walk',outfit:'red',paint:0,model:'sedan',lamps:0,level:0,seat:false,passenger:null,
      speed:0,braking:false,steer:0,ready:false,shot:0,revision:0,seq:0,offline:false};
    this.active.set(id,client.sessionId);
    this.players.set(client.sessionId,{client,actor,identity:{id,name,avatar,slot},
      epoch:1,online:false,accepted:0,queue:[],credit:4,last:0,dirty:false});
    this.awaitHello(this.players.get(client.sessionId));
  }
  awaitHello(p){
    p.helloTimer=setTimeout(()=>{if(!p.online)p.client.leave(4008);},5000).unref();
  }
  hello(client){
    const player=this.players.get(client.sessionId);
    if(!player||player.client!==client||player.online)return;
    clearTimeout(player.helloTimer);
    player.online=true;player.actor.offline=false;
    this.roster();
  }
  roster(){
    for(const p of this.players.values())if(p.actor.passenger)this.follow(p);
    const members=[...this.players.values()].filter(p=>p.online||p.actor.offline).map(p=>({...p.identity,...p.actor}));
    const at=performance.now(),now=Date.now();
    for(const p of this.players.values())if(p.online){
      p.client.send('roster',{code:this.roomId,id:p.actor.id,epoch:p.epoch,members,at,now});
    }
  }
  publish(players){
    const update={at:performance.now(),now:Date.now(),poses:players.map(p=>p.actor)};
    for(const p of this.players.values())if(p.online){
      // Never queue a backlog of obsolete animation on a slow phone.
      if(p.client.ref.bufferedAmount>65536){p.needsBaseline=true;continue;}
      if(p.needsBaseline){
        p.needsBaseline=false;
        p.client.send('motion',{...update,poses:Array.from(this.players.values(),m=>m.actor)});
      }else p.client.send('motion',update);
    }
  }
  enqueue(client,input){
    const p=this.players.get(client.sessionId);
    if(!p?.online||p.client!==client||input?.epoch!==p.epoch||
      !Number.isSafeInteger(input.n)||input.n<=p.accepted||
      !Number.isFinite(input.dx)||!Number.isFinite(input.dy))return;
    // Validate state changes at receipt. Walking positions always come from
    // the simulation. A client can't move farther by sending a bigger vector.
    let state;
    if(input.pose){
      try{state=pose(input,p.actor.id,Date.now());}catch{return;}
    }
    p.accepted=input.n;
    // A delayed burst may supersede a walking step, never a door or lift.
    if(p.queue.length>=6){
      const index=p.queue.findIndex(frame=>!frame.state);
      if(index!==-1)p.queue.splice(index,1);
      else if(!state)return;
      else if(p.queue.length>=12){client.leave(4008);return;}
    }
    p.queue.push({n:input.n,dx:input.dx,dy:input.dy,sprint:!!input.sprint,state,
      transit:['bus','taxi','metro','run','garage'].includes(input.transit)?input.transit:null});
  }
  stop(client){
    const p=this.players.get(client.sessionId);
    if(!p||p.client!==client)return;
    for(const input of p.queue)if(input.state&&!this.control(p,input.state,input.transit)){
      p.client.send('correction',{...p.actor,seq:p.accepted});
    }
    p.queue.length=0;
    p.actor.seq=p.accepted;
    if(!p.actor.passenger){p.actor.moving=false;p.actor.sprinting=false;p.actor.speed=0;}
    p.dirty=true;
  }
  follow(p){
    const a=p.actor,driver=[...this.players.values()].find(v=>v.actor.id===a.passenger);
    if(driver?.online&&driver.actor.seat){
      if(driver.dirty){followDriver(a,driver.actor);p.dirty=true;}
      return;
    }
    this.disembark(p);
  }
  disembark(p){
    const a=p.actor;
    // The next client pose completes the short step from the car to the
    // pavement. Until then a dropped driver must not leave a second moving car.
    Object.assign(a,{passenger:null,seat:false,mode:'walk',speed:0,steer:0,moving:false,braking:false,lamps:0,level:0});
    a.revision++;p.exiting=true;p.dirty=true;
  }
  control(p,state,transit){
    const a=p.actor;
    if(differentScene(a,state)){
      const landing=this.geometry.transition(a,state);
      if(!landing)return false;
      const others=[...this.players.values()].filter(other=>other!==p).map(other=>other.actor);
      Object.assign(a,this.geometry.arrival(landing,others),{mode:'walk',passenger:null,seat:false,transit:null});
      a.revision++;
    }
    a.paint=state.paint;a.outfit=state.outfit;a.ready=state.ready;
    a.model=state.model;a.challenge=state.challenge;
    if(state.passenger){
      const list=[...this.players.values()].map(v=>v.actor);
      const driver=list.find(v=>v.id===state.passenger);
      if(!driver?.seat||driver.mode!=='car'||driver.offline||driver.passenger||driver.room||a.room)return false;
      if(a.passenger!==driver.id&&(distance(a,driver)>14||Math.abs(driver.speed)>1.5||
        list.filter(v=>v.passenger===driver.id).length>=3))return false;
      followDriver(a,driver);p.exiting=false;
      return true;
    }
    // Existing vehicles, trip animations and seats use the bounded legacy pose.
    // Walk / run never accept absolute coordinates for an ordinary step.
    const special=state.mode!=='walk'||transit||state.seated;
    if(special||a.mode!=='walk'||a.seated||a.transit||p.exiting){
      if(p.exiting&&!special&&distance(a,state)>24)return false;
      if(a.room&&state.mode!=='walk'||transit==='garage'&&(a.room!=='amar'||a.floor!==9)||
        transit&&transit!=='garage'&&a.room)return false;
      if(transit==='garage'&&!this.geometry.validPose({...state,transit}))return false;
      if((state.seated||!special)&&!this.geometry.validPose(state))return false;
      if(state.seated&&distance(a,state)>3)return false;
      Object.assign(a,{x:state.x,y:state.y,fx:state.fx,fy:state.fy,speed:state.speed,
        steer:state.steer,braking:state.braking,moving:state.moving,seated:state.seated,
        mode:state.mode,seat:state.seat&&!transit,lamps:state.lamps,level:state.level,transit,passenger:null});
      p.exiting=false;
    }
    return true;
  }
  simulate(){
    const now=performance.now(),changed=[];
    for(const p of this.players.values()){
      const a=p.actor;
      p.credit=Math.min(p.credit+1,4);
      while(p.credit>0&&p.queue.length){
        const input=p.queue.shift();
        p.credit--;p.last=now;p.dirty=true;a.seq=input.n;
        if(input.state&&!this.control(p,input.state,input.transit)){
          a.moving=false;
          p.client.send('correction',{...a});
          continue;
        }
        if(a.mode==='walk'&&!a.seated&&!a.transit)this.geometry.step(a,input);
      }
      if(a.moving&&!a.passenger&&now-p.last>180){a.moving=false;a.sprinting=false;a.speed=0;p.dirty=true;}
    }
    for(const p of this.players.values()){
      const a=p.actor;
      if(a.passenger)this.follow(p);
      if(p.dirty)changed.push(p);
    }
    // Publish starts/stops and turns on the next simulation tick. Cap regular
    // motion at 20 snapshots/sec. Let simulation and rendering run independently.
    if(changed.length){
      const edge=changed.some(p=>p.actor.moving!==p.wasMoving||p.actor.revision!==p.wasRevision||
        p.actor.fx!==p.fx||p.actor.fy!==p.fy);
      if(edge||now>=this.next||!this.next){
        this.publish(changed);
        this.next=edge||!this.next||now-this.next>50?now+50:this.next+50;
        for(const p of changed){
          p.dirty=false;p.wasMoving=p.actor.moving;p.wasRevision=p.actor.revision;p.fx=p.actor.fx;p.fy=p.actor.fy;
        }
      }
    }else if([...this.players.values()].some(p=>p.needsBaseline))this.publish([]);
  }
  onDrop(client){
    const p=this.players.get(client.sessionId);
    if(!p?.online||p.client!==client)return;
    this.stop(client);
    if(p.actor.passenger)this.disembark(p);
    p.online=false;p.actor.offline=true;p.actor.seat=false;p.actor.challenge=null;
    this.roster();
    this.allowReconnection(client,15).catch(()=>{}); // expiry invokes onLeave
  }
  onReconnect(client){
    const p=this.players.get(client.sessionId);
    if(!p)return;
    p.client=client;p.epoch++;p.accepted=0;
    p.actor.seq=0;p.actor.revision++;
    p.queue.length=0;this.awaitHello(p);
  }
  onLeave(client){
    const p=this.players.get(client.sessionId);
    if(!p)return;
    clearTimeout(p.helloTimer);
    this.players.delete(client.sessionId);
    if(this.active.get(p.actor.id)===client.sessionId)this.active.delete(p.actor.id);
    this.roster();
  }
}
