import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../api/pune.js';
import {memoryStore,profileStore} from '../server/pune-store.js';
import {profileName,nameKey,profileBook,profileStorage} from '../dist/baner-profiles.js';

const a='a'.repeat(32),b='b'.repeat(32);
const user={key:a,name:'Rani 17',avatar:'mint'},other={key:b,name:'Ravi',avatar:'sunny'};
const pose={x:10,y:12};

test('player names are readable, support local scripts and compare consistently',()=>{
  assert.equal(profileName('  Rani    17  '),'Rani 17');
  assert.equal(nameKey('ＲＡＮＩ  17'),'rani 17');
  assert.equal(nameKey('Straße'),nameKey('STRAẞE'));
  assert.equal(profileName('पुणे १२'),'पुणे १२');
  assert.equal(profileName('Sam-B_7'),'Sam-B_7');
  for(const invalid of [null,24,{},'','   ','\nX','--','x'.repeat(19),'A\u200bB','X\u202e','<b>x</b>','A\uFE0F']){
    assert.equal(profileName(invalid),'');
  }
});

test('simultaneous claimants on two servers get one winner, even after room expiry',async()=>{
  let time=1000;
  const db=memoryStore(()=>time),one=createService(db,()=>time),two=createService(db,()=>time);
  const rival={...other,name:'  rANI  17 '};
  for(const p of [user,rival])assert.equal((await one({...p,action:'check'})).available,true);
  const results=await Promise.allSettled([one({...user,action:'register'}),two({...rival,action:'register'})]);
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  const idx=results.findIndex(r=>r.status==='fulfilled'),winner=[user,rival][idx],loser=[rival,user][idx];
  assert.equal(results[1-idx].reason.status,409);
  time+=30*86400000;
  const again=await two({...winner,action:'register'});
  assert.deepEqual(again,{name:profileName(winner.name),avatar:winner.avatar});
  await assert.rejects(one({...loser,action:'check'}),{status:409});
  await assert.rejects(two({...loser,action:'register'}),{status:409});
  await assert.rejects(two({...winner,name:'Bad#Name',action:'register'}),{status:400});
  await assert.rejects(two({...winner,name:'Good',avatar:'no-such-look',action:'register'}),{status:400});
});

test('friends see the verified name and avatar, never a private key or spoofed pose',async()=>{
  const send=createService();
  for(const p of [user,other])await send({...p,action:'register'});
  const host=await send({...user,action:'create',pose});
  const {code}=host;
  await assert.rejects(send({...other,name:user.name,action:'join',pose,code}),{status:409});
  const guest=await send({...other,avatar:'bloom',action:'join',pose:{...pose,avatar:'dusk',name:user.name},code});
  assert.equal(guest.peers[0].name,user.name);
  assert.equal(guest.peers[0].avatar,user.avatar);
  assert.ok(!JSON.stringify(guest).includes(a));
  await send({...other,action:'sync',name:user.name,pose,code});
  const {peers}=await send({...user,action:'sync',pose,code});
  assert.equal(peers[0].avatar,other.avatar);
  assert.equal(peers[0].name,other.name);
  assert.ok(!JSON.stringify(peers).includes(b));
});

function storage(){
  const data=new Map();
  return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};
}
test('the first profile inherits old saves, others stay isolated across reloads and switches',()=>{
  const local=storage();
  local.setItem('little-borough.pune.guest',a);
  const book=profileBook(local);
  assert.deepEqual(book.list(),[]);
  const draft=book.prepare('Rani 17','mint');
  assert.equal(draft.key,a);
  const reloaded=profileBook(local);
  assert.equal(reloaded.pending().key,a);
  const first=reloaded.accept(draft);
  assert.equal(reloaded.pending(),null);
  const second=book.accept(book.prepare('Ravi','sunny'));
  assert.notEqual(second.key,a);
  for(const base of ['little-borough.baner.v1','little-borough.pune.photos','little-borough.pune.saved-pins']){
    assert.equal(profileStorage(first,base),base);
    assert.notEqual(profileStorage(second,base),base);
  }
  assert.deepEqual(reloaded.list().map(p=>p.name),['Ravi','Rani 17']);
  book.select(first);
  assert.deepEqual(profileBook(local).list().map(p=>p.name),['Rani 17','Ravi']);
  assert.throws(()=>book.prepare(' RANI  17 ','scout'),/saved/i);
  assert.equal(book.list().length,2);
});

test('a fresh profile cannot inherit abandoned IndexedDB photos on a cleared browser',()=>{
  const local=storage(),book=profileBook(local);
  const p=book.accept(book.prepare('Amol','mint'));
  const old='little-borough.pune.photos';
  assert.notEqual(profileStorage(p,old),old);
  const second=book.accept(book.prepare('Bela','bloom'));
  assert.notEqual(profileStorage(p,old),profileStorage(second,old));
});
test('interrupting two signups still allows each to retry by name with its own key',()=>{
  const local=storage(),book=profileBook(local);
  const first=book.prepare('Amol','mint'),second=book.prepare('Bela','bloom');
  const retry=profileBook(local);
  assert.equal(retry.pending('AmOL')?.key,first.key);
  assert.equal(retry.pending('bela')?.key,second.key);
  assert.equal(retry.pending('Vijay'),null);
  retry.accept(second);
  assert.equal(retry.pending('bela'),null);
  assert.equal(retry.prepare('Amol','mint').key,first.key);
});
test('two independent functions use one private create-only path and never expose browser credentials',async()=>{
  const files=new Map();
  const storage={
    async get(path,options){
      assert.deepEqual(options,{access:'private',useCache:false});
      return files.has(path)?{stream:new Response(files.get(path)).body}:null;
    },
    async put(path,content,options){
      assert.match(path,/^names\/v1\/[0-9a-f]{64}\.json$/);
      assert.equal(options.access,'private');assert.equal(options.allowOverwrite,false);
      assert.equal(options.addRandomSuffix,false);
      if(files.has(path))throw Error('Exists');
      files.set(path,content);
    }
  };
  const instance=()=>createService({...memoryStore(),kind:'temporary',profiles:profileStore(storage)});
  const first=instance(),second=instance(),name='Pune 1',request={...user,name,action:'register'};
  const result=await Promise.allSettled([first(request),second({...other,name:'PUNE 1',action:'register'})]);
  assert.equal(result.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(result.find(r=>r.status==='rejected').reason.status,409);
  assert.equal(files.size,1);
  assert.ok(![...files.values()][0].includes(a));
  assert.deepEqual(await instance()(request),{name,avatar:'mint'});
  await assert.rejects(instance()({...other,name,action:'create',pose}),{status:409});
  await assert.rejects(instance()({...other,action:'create',pose}),{status:403});
  const offline=createService({...memoryStore(),kind:'temporary',profiles:null});
  await assert.rejects(offline(request),{status:503});
  assert.equal((await offline({key:a,action:'board',course:0})).scores.length,0);
});

test('room updates reuse a verified identity and an accepted run posts the registered name',async()=>{
  let now=0,lookups=0;
  const db=memoryStore(()=>now),get=db.profiles.get;
  db.profiles.get=name=>{lookups++;return get(name);};
  const send=createService(db,()=>now);
  await send({...user,action:'register'});
  const {code}=await send({...user,action:'create',pose});
  for(let i=0;i<10;i++)await send({...user,code,action:'sync',pose});
  assert.equal(lookups,1);
  const {ticket}=await send({...user,action:'start',course:0});
  now=30000;
  const {scores}=await send({...user,action:'finish',course:0,ticket,elapsed:29,name:'Someone Else'});
  assert.equal(scores[0].name,user.name);
  assert.ok(!JSON.stringify(scores).includes(user.key));
});
test('a lost storage acknowledgement can recover the claim and a real outage fails closed',async()=>{
  let file;
  const store=profileStore({
    get:async()=>file?{stream:new Response(file).body}:null,
    put:async(path,data)=>{file=data;throw Error('Timed out');}
  });
  const db={...memoryStore(),kind:'temporary',profiles:store};
  const send=createService(db);
  assert.deepEqual(await send({...user,action:'register'}),{name:user.name,avatar:user.avatar});
  db.profiles=profileStore({get:async()=>null,put:async()=>{throw Error('Offline');}});
  await assert.rejects(send({...other,action:'register'}),{status:503});
});
