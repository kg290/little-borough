import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {setTimeout as pause} from 'node:timers/promises';
import {Client} from '@colyseus/sdk';
import {matchMaker} from '@colyseus/core';
import {attachOnline} from '../server/online.js';
import {createService} from '../api/pune.js';
import {ONLINE_VERSION} from '../dist/baner-online-walk.js';

async function until(check,message){
  const end=Date.now()+3500;
  while(!check()){
    if(Date.now()>end)assert.fail(message);
    await pause(10);
  }
}

test('real sockets share one room, own movement, enforce seats, and release membership',{timeout:20000},async t=>{
  const secret='local-test-only-'.repeat(3);
  const server=createServer((req,res)=>live.seat(req,res));
  const live=await attachOnline(server,{secret});
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const endpoint='http://127.0.0.1:'+server.address().port;
  const api=createService(undefined,Date.now,{endpoint,secret});
  const clients=new Set();
  t.after(async()=>{
    await Promise.all([...clients].map(client=>client.leave()));
    await live.shutdown();
    server.close();
  });
  const join=async (i,code=null,hello=true,version=ONLINE_VERSION)=>{
    const {ticket}=await api({action:'admit',key:i.toString(16).repeat(32),name:'Guest '+i,avatar:'mint',code});
    const response=await fetch(endpoint+'/online/seat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,ticket,version})});
    const result=await response.json();
    if(!response.ok)throw Error(result.error);
    const room=await new Client(endpoint).consumeSeatReservation(result);
    clients.add(room);
    if(!hello)return room;
    const u={room,peers:new Map(),epoch:0,corrections:0};
    room.onMessage('roster',d=>{
      u.id=d.id;u.code=d.code;u.epoch=d.epoch;
      u.peers=new Map(d.members.map(p=>[p.id,p]));
    });
    room.onMessage('motion',d=>{for(const p of d.poses)Object.assign(u.peers.get(p.id),p);});
    room.onMessage('correction',()=>u.corrections++);
    room.send('hello');
    await until(()=>u.id,'join baseline');
    u.step=(n,dx,dy,extra={})=>room.send('step',{n,dx,dy,epoch:u.epoch,...extra});
    u.leave=async()=>{clients.delete(room);await room.leave();};
    return u;
  };
  const a=await join(1),b=await join(2,a.code);
  await assert.rejects(join(3,a.code,true,0),/Reload the game/);
  assert.match(a.code,/^[0-9A-F]{8}$/);
  await until(()=>a.peers.has(b.id),'join notification');
  const start=b.peers.get(a.id).x;
  assert.notEqual(start,b.peers.get(b.id).x);
  await assert.rejects(join(1,a.code),/already playing/);
  await assert.rejects(join(3,'A000DEAD'),/expired/);
  const abandoned=await join(3,a.code,false);
  const active=matchMaker.getLocalRoomById(a.code);
  active.roster();
  await pause(60);
  assert.equal(a.peers.size,2,'unconfirmed seat is not a visible player');
  await abandoned.leave();clients.delete(abandoned);
  const simulation=t.mock.method(active,'simulate');
  await pause(1000);
  assert.ok(simulation.mock.callCount()>=23,'a second clock timer starved the fixed-step loop');
  simulation.mock.restore();
  a.step(1,1,0);
  await until(()=>b.peers.get(a.id).moving,'movement starts');
  const x=b.peers.get(a.id).x;
  assert.ok(x>start&&x-start<.4);
  a.step(2,0,0);
  await until(()=>!b.peers.get(a.id).moving,'movement stops');
  a.step(1,-1,0);
  a.step(3,1,0,{epoch:0});
  await pause(100);
  assert.equal(b.peers.get(a.id).x,x);
  a.step(4,0,0,{pose:{room:'amar',floor:5,x:3,y:3}});
  await until(()=>a.corrections>0,'reject direct jump to an upper floor');
  a.step(5,0,0,{pose:{room:'amar',floor:0,x:4.75,y:7.65}});
  a.room.send('neutral');
  await until(()=>b.peers.get(a.id).room==='amar','enter Amar');
  a.step(6,0,0,{pose:{room:'amar',floor:3,x:6.085,y:2.2}});
  for(let n=7;n<=13;n++)a.step(n,0,.1);
  await until(()=>b.peers.get(a.id).floor===3,'lift');
  a.step(14,0,0,{pose:{room:null,floor:0,x:start,y:23.5}});
  await until(()=>!b.peers.get(a.id).room,'exit');
  await Promise.all([3,4,5,6].map(i=>join(i,a.code)));
  await until(()=>a.peers.size===6,'six seats');
  assert.equal(new Set([...a.peers.values()].map(p=>p.x+','+p.y)).size,6);
  await assert.rejects(join(7,a.code),/full/);
  await a.leave();
  await until(()=>!b.peers.has(a.id),'leave');
  const c=await join(7,b.code);
  assert.equal(c.peers.size,6);
  assert.equal(c.peers.has(a.id),false);
  const other=await join(8);
  assert.equal(other.peers.size,1);
  assert.notEqual(other.code,b.code);
  assert.equal(other.peers.has(b.id),false);
  const [m1,m2]=await Promise.all([join(9,'BANER'),join(10,'BANER')]);
  await until(()=>m1.peers.has(m2.id)&&m2.peers.has(m1.id),'public meet still works');
  assert.equal(m1.peers.size,2);
});
