import test from 'node:test';
import assert from 'node:assert/strict';
import {createService} from '../api/pune.js';
import {memoryStore} from '../server/pune-store.js';
import {createTicketVerifier} from '../server/online-ticket.js';

const online={endpoint:'https://play.example.org',secret:'test-secret-'.repeat(4)};
const user={key:'a'.repeat(32),name:'पुणे १२',avatar:'mint'};
const request={action:'admit',...user,code:null};

test('admission checks the claimed profile and room format before issuing a ticket',async()=>{
  const send=createService({...memoryStore(),kind:'temporary'},Date.now,online);
  await assert.rejects(send(request),{status:403});
  await send({...user,action:'register'});
  await assert.rejects(send({...request,key:'b'.repeat(32)}),{status:409});
  for(const code of ['',undefined,12345678,'abcdefgh','ANYWHERE']){
    await assert.rejects(send({...request,code}),{status:400});
  }
  const result=await send(request);
  assert.equal(result.enabled,true);
  assert.equal(result.endpoint,online.endpoint);
  assert.ok(result.ticket);
});

test('create, join and public tickets bind the server profile to exactly one room and one use',async()=>{
  const send=createService(memoryStore(),Date.now,online),verify=createTicketVerifier(online.secret);
  await send({...user,action:'register'});
  const {id}=await send({...user,action:'create',pose:{x:0,y:0}});
  for(const code of [null,'A0C31B0E','BANER']){
    const result=await send({...request,avatar:'bloom',id:'invented',code});
    assert.deepEqual(Object.keys(result).sort(),['enabled','endpoint','ticket']);
    const claims=Buffer.from(result.ticket.split('.')[0],'base64url').toString();
    for(const value of [user.key,online.secret])assert.ok(!claims.includes(value));
    assert.throws(()=>verify(result.ticket,'DEADBEEF'));
    assert.deepEqual(verify(result.ticket,code),{id,name:user.name,avatar:user.avatar,code});
    assert.throws(()=>verify(result.ticket,code));
  }
});

test('expired, altered, oversized and mis-signed tickets are rejected without consuming a valid ticket',async()=>{
  let now=1_000;
  const clock=()=>now,send=createService(memoryStore(clock),clock,online);
  const verify=createTicketVerifier(online.secret,clock);
  const {ticket}=await send(request),{ticket:other}=await send(request);
  assert.notEqual(ticket,other);
  const [body,signature]=ticket.split('.');
  const changed=Buffer.from(Buffer.from(body,'base64url').toString().replace('mint','bloom')).toString('base64url');
  for(const invalid of [null,{},'a'.repeat(1000),body+'.x',ticket+'.x',changed+'.'+signature]){
    assert.throws(()=>verify(invalid,null),/new multiplayer ticket/);
  }
  assert.throws(()=>createTicketVerifier('z'.repeat(32),clock)(ticket,null));
  now+=29_999;
  assert.equal(verify(ticket,null).name,user.name);
  now++;
  assert.throws(()=>verify(other,null));
  assert.equal(verify((await send(request)).ticket,null).name,user.name);
});

test('preview allows HTTP loopback only and missing deployment configuration preserves old rooms',async()=>{
  const preview=memoryStore(),deployed={...preview,kind:'temporary'};
  await createService(deployed)({...user,action:'register'});
  for(const partial of [{},{secret:online.secret},{endpoint:online.endpoint}]){
    const send=createService(deployed,Date.now,partial);
    assert.deepEqual(await send(request),{enabled:false});
    assert.ok((await send({...user,action:'create',pose:{x:1,y:1}})).code);
  }
  const local={...online,endpoint:'http://127.0.0.1:4173'};
  const admit=opts=>createService(deployed,Date.now,opts)(request);
  assert.equal((await createService(preview,Date.now,local)(request)).endpoint,local.endpoint);
  await assert.rejects(admit(local));
  for(const endpoint of ['http://outside.invalid','https://x:y@play.invalid','https://play.invalid/?auth=secret','invalid']){
    await assert.rejects(admit({...online,endpoint}));
  }
  await assert.rejects(admit({...online,secret:'too short'}));
  assert.throws(()=>createTicketVerifier('too short'));
});
