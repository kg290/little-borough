import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHandler,createService} from '../api/pune.js';
import {memoryStore} from '../server/pune-store.js';

const a='a'.repeat(32),b='b'.repeat(32);
const pose={x:-18,y:23.5,fx:1,fy:.44,mode:'walk',outfit:'red'};
function world(){
  let t=14000;
  const time=()=>t,db=memoryStore(time),send=createService(db,time);
  return {send,advance:ms=>{t+=ms;},now:time};
}

test('guest requests expose only public poses, separate floors and expire unattended rooms',async()=>{
  const {send,advance}=world();
  const host=await send({action:'create',key:a,pose:{...pose,privateData:'ignored',room:'amar',floor:5}});
  assert.match(host.code,/^[A-F0-9]{8}$/);
  const {code}=host;
  const guest=await send({action:'join',key:b,code,pose:{...pose,room:'amar',floor:2}});
  assert.equal(guest.peers.length,1);
  assert.equal(guest.peers[0].id,host.id);
  assert.equal(guest.peers[0].floor,5);
  assert.ok(!JSON.stringify(guest).includes(a));
  assert.ok(!JSON.stringify(guest).includes('ignored'));
  const next=await send({action:'sync',code,key:a,pose});
  assert.equal(next.peers[0].floor,2);
  assert.equal((await send({action:'join',key:b,pose,code:'BANER'})).peers.length,0);
  advance(19000);
  await assert.rejects(send({action:'join',key:b,pose,code}),/expired/);
});

test('a passenger needs an open, nearby, stationary car and follows its departure',async()=>{
  const {send}=world(),call=(key,overrides)=>send({action:'sync',code:'BANER',key,pose:{...pose,...overrides}});
  const driver=await call(a,{mode:'car'}),ride={passenger:driver.id};
  assert.equal((await call(b,ride)).passenger,null);
  await call(a,{mode:'car',seat:true,speed:3});
  assert.equal((await call(b,ride)).passenger,null);
  await call(a,{mode:'car',seat:true});
  assert.equal((await call(b,{...ride,x:101})).passenger,null);
  assert.equal((await call(b,ride)).passenger,driver.id);
  const inMotion={mode:'car',seat:true,x:185,y:87,speed:19};
  await call(a,inMotion);
  assert.equal((await call(b,ride)).passenger,driver.id);
  const snapshot=await call(a,inMotion);
  assert.equal(snapshot.peers[0].x,185);assert.equal(snapshot.peers[0].mode,'car');
  await send({action:'leave',code:'BANER',key:a});
  assert.equal((await call(b,ride)).passenger,null);
});

test('the fallback meet carries vehicle details, a short challenge and the complete driver pose to riders',async()=>{
  const {send,advance,now}=world(),sync=(key,extra)=>send({action:'sync',code:'BANER',key,pose:{...pose,...extra}});
  const car={mode:'car',model:'sport',paint:5,seat:true,lamps:11,level:6.4};
  const host=await sync(a,car),ride={passenger:host.id};
  const rider=await sync(b,ride);
  assert.equal(rider.peers[0].model,'sport');
  const challenge=[5,now()+12000],moving={...car,challenge,steer:-.6,speed:150/3.6,moving:true};
  await sync(a,moving);
  assert.deepEqual((await sync(b,ride)).peers[0].challenge,challenge);
  const copy=(await sync(a,moving)).peers[0];
  for(const field of ['model','paint','lamps','level','speed','moving','steer'])assert.equal(copy[field],moving[field],field);
  advance(13000);
  await sync(a,{...moving,lamps:Infinity,model:'not a model'});
  const clean=(await sync(b,ride)).peers[0];
  assert.ok(!clean.challenge);
  assert.equal(clean.model,'sedan');
  assert.ok(!clean.lamps);
});

test('drive trials append to existing boards and retain distinct minimum times',async()=>{
  const {send,advance}=world();
  for(const [i,minimum] of [9,14,29].entries()){
    const course=4+i,request={key:a,course};
    const {ticket}=await send({...request,action:'start'});
    advance(minimum*1000);
    await assert.rejects(send({...request,action:'finish',ticket,elapsed:minimum-.01}),/Unverified/);
    const board=await send({...request,action:'finish',ticket,elapsed:minimum});
    assert.equal(board.scores[0].ms,minimum*1000);
  }
  assert.equal((await send({action:'board',key:a,course:3})).scores.length,0);
  await assert.rejects(send({action:'board',key:a,course:7}),/Unknown run/);
});

test('the public meet caps simultaneous arrivals and releases vacated seats',async()=>{
  const {send}=world();
  const keys=Array.from({length:7},(_,n)=>n.toString(16).repeat(32));
  const join=key=>send({action:'join',key,code:'BANER',pose});
  const results=await Promise.allSettled(keys.map(join));
  assert.equal(results.filter(v=>v.status==='fulfilled').length,6);
  assert.match(results[6].reason.message,/six/);
  assert.equal((await join(keys[3])).peers.length,5);
  await send({action:'leave',key:keys[1],code:'BANER'});
  assert.equal((await join(keys[6])).peers.length,5);
});
test('a shared timer survives heartbeat updates without sending image bytes',async()=>{
  const {send,advance,now}=world(),code='BANER';
  const guest=key=>({code,key,action:'sync',pose:{...pose,ready:true}});
  await send(guest(a));await send(guest(b));
  const event=await send({...guest(a),action:'shoot'});
  assert.equal(event.shot,now()+4000);
  advance(1000);await send(guest(a));
  assert.equal((await send(guest(b))).peers[0].shot,event.shot);
  advance(5600);await send(guest(a));
  assert.equal((await send(guest(b))).peers[0].shot,undefined);
});
test('community times require a matching start, reject early and duplicate reports, and keep the best',async()=>{
  const {send,advance}=world();
  const course=0,start=key=>send({key,action:'start',course});
  const finish=(key,ticket,elapsed)=>send({key,action:'finish',course,elapsed,ticket});
  await assert.rejects(finish(a,'absent',30),/matching/);
  const first=await start(a);
  await assert.rejects(finish(a,first.ticket,30),/Unverified/);
  advance(32500);const accepted=await finish(a,first.ticket,30);
  assert.equal(accepted.scores[0].ms,30000);
  await assert.rejects(finish(a,first.ticket,30),/matching/);
  const second=await start(a),third=await start(b);
  advance(38000);await finish(a,second.ticket,36);await finish(b,third.ticket,29);
  const board=await send({key:a,action:'board',course});
  assert.deepEqual(board.scores.map(r=>r.ms),[29000,30000]);
  assert.equal((await send({key:a,action:'board',course:1})).scores.length,0);
});
test('multiplayer route restricts origins, payloads and request methods',async t=>{
  const server=createServer(createHandler(createService()));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>server.close());
  const address='http://127.0.0.1:'+server.address().port;
  const post=(body,origin=address)=>fetch(address,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});
  assert.equal((await fetch(address)).status,405);
  assert.equal((await post({},'https://example.invalid')).status,403);
  assert.equal((await post({large:' '.repeat(4000)})).status,413);
  assert.equal((await post({})).status,400);
  const joined=await post({key:a,action:'create',pose});
  assert.equal(joined.status,200);assert.match(joined.headers.get('cache-control'),/no-store/);
});

test('public meet guests have unique persistent bays and share a paint choice',async()=>{
  const {send}=world(),join=(key,paint)=>send({action:'join',pose:{...pose,paint},key,code:'BANER'});
  const one=await join(a,2),two=await join(b,4);
  assert.ok(Number.isInteger(one.slot)&&one.slot>=0&&one.slot<6);
  assert.notEqual(two.slot,one.slot);
  assert.equal(two.peers[0].slot,one.slot);assert.equal(two.peers[0].paint,2);
  assert.equal((await join(a,5)).slot,one.slot);
  assert.equal((await join(b,3)).peers[0].paint,5);
});
test('passenger seats can close without moving the driver and reject a fourth guest',async()=>{
  const {send}=world(),code='BANER';
  const call=(key,p)=>send({key,code,action:'sync',pose:{...pose,...p}});
  const car={mode:'car',seat:true},driver=await call(a,car),ride={passenger:driver.id};
  for(const x of ['b','c','d'])assert.equal((await call(x.repeat(32),ride)).passenger,driver.id);
  assert.equal((await call('e'.repeat(32),ride)).passenger,null);
  await call(a,{...car,seat:false});
  assert.equal((await call(b,ride)).passenger,null);
});

test('solo play never joins or syncs a room, including after restoring a tab',async t=>{
  const {createFriends}=await import('../dist/baner-friends.js');
  const original={document:globalThis.document,window:globalThis.window,fetch:globalThis.fetch};
  t.after(()=>Object.assign(globalThis,original));
  globalThis.document={getElementById(){},querySelector(){}};
  const events={};
  globalThis.window={addEventListener(name,fn){events[name]=fn;}};
  const requests=[];
  globalThis.fetch=async(url,options)=>{
    requests.push(JSON.parse(options.body).action);
    return Response.json({error:'Unexpected request'},{status:503});
  };
  const s={mode:'walk',player:pose,peers:[]};
  const badge={};
  const client=createFriends({s,profile:{name:'Riya',avatar:'mint',key:a},
    el:(tag)=>tag==='button'?badge:{},getRoom:()=>null},{});
  client.tick(100,0);
  client.tick(1200,.1);
  events.pagehide();
  events.pageshow?.({persisted:true});
  client.tick(30000,.1);
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(requests,[]);
  assert.equal(client.connected,false);
  assert.equal(badge.hidden,true);
});
