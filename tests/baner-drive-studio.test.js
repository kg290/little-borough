import test from 'node:test';
import assert from 'node:assert/strict';
import {createStudio} from '../dist/baner-studio.js';
import {setBearing,viewTurn} from '../dist/baner-camera.js';
import {roadTraffic} from '../dist/baner-life.js';

function fixture(t){
  const old=globalThis.document,bearing=viewTurn,nodes={},buttons=[],draws=[],files=[];
  t.after(()=>{globalThis.document=old;setBearing(bearing);});
  const node=()=>({setAttribute(){},replaceChildren(){},click(){files.push(this.download);}});
  const stream={getTracks:()=>[],getAudioTracks:()=>[]};
  const ctx={drawImage(){}};
  const canvas=()=>({...node(),width:620,height:340,clientWidth:620,clientHeight:340,
    addEventListener(){},focus(){},getContext:()=>ctx,captureStream:()=>stream});
  globalThis.document={getElementById:id=>nodes[id]??=node(),createElement:k=>k==='canvas'?canvas():node()};
  const s={player:{x:0,y:0,fx:1,fy:0},drive:{model:'hatch',speed:9},mode:'car',photo:false,zoom:1,
    t:0,time:15,night:0,wet:0,railTime:0,traffic:{stops:[]},best:{lap:14},sound:false};
  const game={s,canvas:canvas(),release(){},close(){},sheet(){},el:node,keys:new Set(),
    cameraView:view=>{s.overview=view==='overview';},paths:{region:{contains:()=>true}},button:(name,onclick)=>{
    const b={...node(),textContent:name,onclick};buttons.push(b);return b;
  },racing:()=>false,online:()=>false,getRoom:()=>null,message(){},audio:{street(){}}};
  const studio=createStudio(game);
  const street={draw(frame){draws.push({x:frame.player.x,t:frame.t,drone:frame.aerial});},snap(){}};
  const key=k=>studio.key({target:{tagName:'CANVAS'},preventDefault(){}},k);
  function drive(){
    for(let i=0;i<=50;i++){
      s.t=i/10;s.player.x=s.t*9;
      studio.track(.1);studio.compose();
    }
  }
  return {game,studio,s,key,drive,nodes,street,buttons,draws,files};
}

test('a replay pauses, seeks and changes rate without touching the live driver or camera',t=>{
  const {studio,s,key,drive,nodes,street,draws}=fixture(t);
  assert.equal(studio.replay(),false);
  drive();
  const live=structuredClone(s);
  setBearing(3);
  assert.equal(studio.replay(),true);
  assert.equal(nodes.hud.hidden,true);
  studio.renderReplay(.1,street);
  assert.equal(draws[0].x,0);
  assert.equal(viewTurn,3);
  key(' ');studio.renderReplay(.1,street);
  assert.equal(draws.at(-1).x,0);
  key('arrowright');studio.renderReplay(.1,street);
  assert.equal(draws.at(-1).x,9);
  key('s');key(' ');studio.renderReplay(.1,street);
  assert.ok(Math.abs(draws.at(-1).t-1.05)<1e-6);
  key('escape');
  assert.equal(nodes.hud.hidden,false);
  assert.equal(studio.replaying(),false);
  assert.deepEqual(s,live);
});

test('a race, taxi, passenger, or online session blocks playback until it ends',t=>{
  const {game,studio,drive,s,street}=fixture(t);
  drive();
  for(const prop of ['passenger','taxi','metro','bus','roomId']){
    s[prop]=true;assert.equal(studio.replay(),false);delete s[prop];
  }
  game.racing=()=>true;assert.equal(studio.replay(),false);game.racing=()=>false;
  game.online=()=>true;assert.equal(studio.replay(),false);game.online=()=>false;
  s.drive=null;s.mode='walk';
  assert.equal(studio.replay(),true);
  game.online=()=>true;studio.renderReplay(.1,street);
  assert.equal(studio.replaying(),false);
  assert.equal(s.mode,'walk');
});

test('a timed drive becomes replayable after finishing and the real scene uses its recorded traffic',t=>{
  const {game,studio,s,street}=fixture(t),road={id:1};
  game.racing=()=>!!s.activity;
  s.activity={elapsed:0};
  s.traffic.draw=(r,visible,paint)=>paint(s.t*3,1,1,0,'auto',12,{speed:3,distance:s.t*3});
  s.walkers=()=>{};
  for(let i=0;i<=40;i++){
    s.activity.elapsed=s.t=i/10;s.player.x=s.t*9;
    studio.track(.1);roadTraffic(road,s.t,()=>true,s,()=>{});studio.compose();
  }
  assert.equal(studio.replay(),false);
  s.activity=null;
  assert.ok(studio.replay());
  const seen=[];
  street.draw=frame=>roadTraffic(road,frame.t,()=>true,frame,(x,y,fx,fy,k)=>seen.push([k,x]));
  studio.renderReplay(.1,street);
  assert.deepEqual(seen,[['auto',0]]);
  assert.equal(s.t,4);
});

test('scrubbing and switching cameras while paused redraw only on changes',t=>{
  const {studio,drive,street,draws,key}=fixture(t);
  drive();studio.replay();studio.renderReplay(.1,street);
  key(' ');studio.renderReplay(.1,street);
  const count=draws.length;
  for(let i=0;i<30;i++)studio.renderReplay(.1,street);
  assert.equal(draws.length,count);
  key('v');key('v');key('v');studio.renderReplay(.1,street);
  assert.equal(draws.at(-1).drone,true);
  assert.equal(draws.at(-1).x,0);
  key('arrowright');studio.renderReplay(.1,street);
  assert.equal(draws.at(-1).x,9);
});

test('the existing drone, keyframe and slow-motion controls still work after a replay',t=>{
  const {studio,s,drive,street,buttons,key}=fixture(t);
  drive();studio.replay();studio.renderReplay(.1,street);key('escape');
  studio.openFilm();
  const choose=label=>buttons.find(b=>b.textContent.startsWith(label)).onclick();
  choose('Fly a drone');
  assert.ok(studio.drone());
  key('k');s.lens.x+=20;key('k');key('enter');
  studio.track(2);
  assert.equal(s.lens.x,55);
  choose('¼ Slow');assert.equal(studio.delta(.1),.025);
  key('escape');
  assert.equal(s.lens,null);
  assert.equal(s.overview,false);
  assert.equal(s.player.x,45);
  assert.equal(studio.delta(.1),.1);
});

test('export rewinds before capturing, records to the end and keeps the video in Film',t=>{
  const original=globalThis.MediaRecorder,timeout=globalThis.setTimeout;
  t.after(()=>{globalThis.MediaRecorder=original;globalThis.setTimeout=timeout;});
  globalThis.setTimeout=(fn,ms,...args)=>ms===30000?fn():timeout(fn,ms,...args);
  globalThis.MediaRecorder=class{
    static isTypeSupported(){return true;}
    start(){this.state='recording';}
    stop(){this.state='inactive';this.ondataavailable({data:new Blob(['frame'])});this.onstop();}
  };
  const {studio,buttons,drive,key,street,draws,files}=fixture(t);
  drive();studio.openFilm();
  buttons.find(b=>b.textContent.startsWith('Replay')).onclick();
  studio.renderReplay(.1,street);
  key('arrowright');studio.renderReplay(.1,street);
  assert.ok(draws.at(-1).x>0);
  key('r');studio.renderReplay(.1,street);
  assert.equal(draws.at(-1).x,0);
  for(let i=0;i<51;i++)studio.renderReplay(.1,street);
  assert.equal(draws.at(-1).x,45);
  assert.equal(files.length,1);
  assert.equal(studio.lastClip().name,files[0]);
  key('escape');
  assert.equal(studio.replaying(),false);
});
