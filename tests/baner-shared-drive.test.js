import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {setTimeout as pause} from 'node:timers/promises';
import {createFriends,lampBits,peerDrive,updateConvoy,peerOpacity} from '../dist/baner-friends.js';
import {attachOnline} from '../server/online.js';
import {createService} from '../api/pune.js';

test('all road rides transmit explicit lamp positions while older path rides keep their own animation',()=>{
  for(const mode of ['car','motorcycle','auto','bike','scooter']){
    for(const indicator of [-1,0,1]){
      const drive={indicator,headlights:indicator<0,hazards:!indicator,wipers:indicator>0};
      const copy=peerDrive({mode,model:'sport',lamps:lampBits(drive)});
      for(const k in drive)assert.equal(copy[k],drive[k]);
      assert.equal(copy.model,mode==='car'?'sport':mode);
    }
  }
  assert.equal(peerDrive({mode:'bike'}),null);
  assert.equal(peerDrive({mode:'auto'}),null);
});

test('same-start cars fade only over the local car, never across a lane or a deck',()=>{
  const s={player:{x:0,y:0,fx:1,fy:0},drive:{model:'sport',level:0}};
  const p={mode:'car',model:'suv',x:0,y:0,fx:1,fy:0,level:0};
  assert.equal(peerOpacity(s,p),0);
  const passing=peerOpacity(s,{...p,x:4});
  assert.ok(passing>0&&passing<1);
  assert.equal(peerOpacity(s,{...p,x:5}),1);
  assert.equal(peerOpacity(s,{...p,y:2.5}),1);
  assert.equal(peerOpacity(s,{...p,level:7}),1);
  assert.equal(peerOpacity({...s,drive:null},p),1);
});

test('convoy GPS follows a moving target without running the graph search on every frame',()=>{
  let queries=0;
  const s={drive:{},destination:{convoy:'friend',next:0},route:[]};
  const game={s,pos:()=>[0,0],atlas:{cab(){queries++;return {drive:[[30,0]],dropoff:[]};}},
    cancelRoute(){s.route=[];s.destination=null;},refresh(){},message(){}};
  const p={mode:'scooter',x:80,y:7};
  for(let now=0;now<=2400;now+=10)updateConvoy(game,{...p,x:80+now*.02},now);
  assert.equal(queries,3);
  assert.deepEqual(s.route,[[30,0],[128,7]]);
  updateConvoy(game,{...p,x:128},4200);
  assert.equal(queries,3,'stationary players do not replan');
  updateConvoy(game,{...p,x:10},4600);
  assert.deepEqual(s.route,[[10,7]]);
  updateConvoy(game,{...p,mode:'walk'},4601);
  assert.equal(s.destination,null);
});

// Tiny phone surface. The room, profile admission, network clients,
// movement interpolation and Friends actions all run production code.
function element(){
  return {children:[],isConnected:true,style:{},setAttribute(){},
    replaceChildren(){for(const c of this.children)c.isConnected=false;this.children=[];},
    getContext:()=>({fillRect(){},drawImage(){}})};
}
function player(id){
  const s={player:{x:-18,y:23.5,fx:1,fy:0},mode:'walk',carModel:'hatch',carPaint:id,
    outfit:'teal',peers:[],roomId:null,route:[]};
  const body=element(),dialog={classList:{contains:()=>false}},actions=new Map(),events=[];
  let badge;
  // Only this course is available. Its stable board and invite ID is still 6.
  const course={id:'bypass',name:'NH48 Flyover',detail:'Baner',length:1600};
  const game={s,body,dialog,profile:{key:String(id).repeat(32),name:'Player '+id,avatar:id===1?'scout':'mint'},
    el(tag,text,parent=body,cls){
      const e={...element(),textContent:text};
      parent.children.push(e);
      if(cls==='crew-badge')badge=e;
      if(tag==='input')actions.set('code',e);
      return e;
    },
    sheet(){actions.clear();body.replaceChildren();dialog.open=true;},
    button(name,fn){actions.set(name,fn);return element();},option(name,detail,fn){actions.set(name,fn);},
    release(){},refresh(){},close(){dialog.open=false;},getRoom:()=>null,racing:()=>!!s.activity,
    pos:()=>[s.player.x,s.player.y],put([x,y]){Object.assign(s.player,{x,y});},
    startOnline(p){Object.assign(s.player,p);},stopOnline(){},message(text){events.push(text);},
    park(){s.mode='walk';s.drive=null;},cancelRoute(){s.destination=null;s.route=[];},paths:{restore:p=>p},
    boardPassenger(){s.boarded=true;},driveCourses:()=>[course],
    challengeDrive(c,startAt){
      s.activity={course:c,startAt};s.mode='car';s.drive={model:'sedan',speed:0};s.player.x=512;game.close();return true;
    }};
  const client=createFriends(game,{});
  const click=name=>{assert.ok(actions.has(name),name);return actions.get(name)();};
  return {s,client,actions,click,events,badge};
}

test('two live Friends clients board, share signals at rest, drive, walk away and accept a timed challenge',
  {timeout:18000},async t=>{
    const original={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch};
    globalThis.window={addEventListener(){}};
    globalThis.document={createElement:element,getElementById:element,querySelector:element};
    const secret='local-drive-test-'.repeat(3);
    const server=createServer((req,res)=>live.seat(req,res));
    const live=await attachOnline(server,{secret});
    server.listen(0,'127.0.0.1');
    await once(server,'listening');
    const endpoint='http://127.0.0.1:'+server.address().port;
    const api=createService(undefined,Date.now,{endpoint,secret});
    globalThis.fetch=async (url,options)=>url==='/api/pune'?
      Response.json(await api(JSON.parse(options.body))):original.fetch(url,options);
    t.after(async()=>{Object.assign(globalThis,original);await live.shutdown();server.close();});
    const host=player(1),guest=player(2);
    async function until(check){
      const end=performance.now()+2600;
      do{
        for(const p of [host,guest])p.client.tick(performance.now(),.016);
        if(check())return;
        await pause(16);
      }while(performance.now()<end);
      assert.fail(String(check));
    }
    host.client.open();await host.click('Create private room');
    assert.ok(host.client.realtime);
    guest.client.open();guest.actions.get('code').value=host.badge.textContent.slice(0,8);
    await guest.click('Join');
    assert.ok(guest.client.realtime);
    host.s.mode='car';host.s.drive={model:'sport',speed:0,steer:0,headlights:true};
    host.client.open();host.click('Open passenger seats');
    await until(()=>guest.s.peers[0]?.seat);
    guest.client.open();guest.click('Ride together');
    await until(()=>host.s.guestAvatar==='mint');
    assert.equal(guest.s.boarded,true);assert.equal(guest.s.drive.model,'sport');
    Object.assign(host.s.drive,{headlights:false,wipers:true,indicator:-1});
    await until(()=>guest.s.drive?.indicator===-1);
    assert.equal(guest.s.drive.headlightsOverride,false);
    assert.equal(guest.s.drive.wipersOverride,true);
    host.client.advance(1/30,()=>{
      host.s.drive.speed=150/3.6;host.s.player.x+=1.38;host.s.moving=true;
    });
    await until(()=>guest.s.drive?.speed>41);
    assert.equal(guest.s.passenger.driver.paint,host.s.carPaint);
    guest.client.leaveCar();
    await until(()=>!host.s.guestAvatar&&host.s.peers[0]?.mode==='walk');
    assert.equal(guest.s.drive,null);
    guest.s.mode='scooter';guest.s.drive={model:'scooter',speed:0};
    guest.client.open();guest.click('Follow');
    assert.equal(guest.s.destination.name,'Player 1');
    host.client.advance(1/30,()=>{host.s.player.x+=1.38;});
    await until(()=>Math.abs(guest.s.destination.approach[0]-host.s.player.x)<.01);
    guest.client.open();guest.click('Unfollow');
    assert.equal(guest.s.destination,null);
    host.client.open();host.click('Challenge friends');host.click('NH48 Flyover');
    await until(()=>guest.s.peers[0]?.challenge);
    assert.equal(guest.s.peers[0].challenge[0],6);
    assert.ok(guest.events.some(m=>m.includes('Phone')));
    assert.ok(!guest.s.activity);
    guest.client.open();guest.click('Join Player 1 · NH48 Flyover');
    assert.ok(Math.abs(host.s.activity.startAt-guest.s.activity.startAt)<250);
    assert.equal(guest.s.activity.course.id,'bypass');
    await until(()=>host.s.peers[0]?.x===512);
    host.s.activity=null;
    await until(()=>!guest.s.peers[0]?.challenge);
  });
