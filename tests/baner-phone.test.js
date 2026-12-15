import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceWeather,forecast} from '../dist/baner-weather.js';
import {shotAt,clipType,createStudio} from '../dist/baner-studio.js';
import {camera,viewAxes,setBearing,drivingBearing,worldAxes,viewTurn} from '../dist/baner-camera.js';
import {createSoundscape} from '../dist/audio.js';
import {playlists,stations} from '../dist/baner-radio.js';

test('weather follows the announced start and end across midnight while manual weather is stable',()=>{
  const s={time:23.5,wet:0,dynamicWeather:true,clockRuns:false};
  assert.equal(forecast(s.time).next,3);
  advanceWeather(s,1,3.5);
  assert.equal(s.time,3);
  assert.equal(s.rain,true);
  assert.equal(forecast(s.time).next,4.5);
  assert.ok(s.wet>0&&s.wet<1);
  advanceWeather(s,20);
  assert.equal(s.wet,1);
  advanceWeather(s,1,1.5);
  assert.equal(s.rain,false);
  assert.ok(s.wet>.9&&s.wet<1);
  advanceWeather(s,55);
  assert.equal(s.wet,0);
  s.dynamicWeather=false;
  advanceWeather(s,1,3.5);
  assert.ok(forecast(s.time).rain);
  assert.equal(s.rain,false);
  assert.equal(forecast(-1).hour,23);
});

test('a drone path eases between exact keyframes, holds both ends and works with one keyframe',()=>{
  const a={x:-18,y:20,zoom:.7},b={x:12,y:40,zoom:1.3},c={x:44,y:-13,zoom:1.5};
  assert.equal(shotAt([],0),null);
  assert.deepEqual(shotAt([a],2),{...a,done:true});
  assert.deepEqual(shotAt([a,b],-2),{...a,done:false});
  assert.ok(shotAt([a,b],1).x< -11);
  assert.deepEqual(shotAt([a,b,c],2),{x:-3,y:30,zoom:1,done:false});
  assert.deepEqual(shotAt([a,b,c],4),{...b,done:false});
  assert.deepEqual(shotAt([a,b,c],11),{...c,done:true});
  assert.equal(clipType(),null);
});

test('a quick shutter waits for the new filter, while cancelling clears the pending shot',async t=>{
  const old=globalThis.document;
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
  const elements={},actions=[],s={time:15};
  const ctx={save(){},restore(){},drawImage(){if(this.filter)actions.push(this.filter);}};
  const canvas={width:20,height:10,addEventListener(){},focus(){},getContext:()=>ctx};
  globalThis.document={
    getElementById:id=>elements[id]??={setAttribute(){}},
    createElement:()=>({getContext:()=>({drawImage(){}}),toDataURL:()=> 'data:,'})
  };
  const studio=createStudio({s,canvas,release(){},clock:()=>'',location:()=>'Baner',
    audio:{play:kind=>actions.push(kind)},message(){}});
  studio.photo(true);
  elements.filter.onclick();
  await elements.capture.onclick();
  assert.deepEqual(actions,[]);
  studio.compose();
  assert.deepEqual(actions,['sepia(.36) saturate(1.35)','shutter']);
  assert.equal(s.photo,false);
  studio.photo(true);
  await elements.capture.onclick();
  studio.photo(false);
  studio.photo(true);studio.compose();
  assert.equal(actions.filter(a=>a==='shutter').length,1);
});

test('dashboard stays aligned with the front axle and picking survives fractional turns',t=>{
  const before=viewTurn;t.after(()=>setBearing(before));
  for(let i=0;i<108;i++){
    const a=i*Math.PI/54,dx=Math.cos(a),dy=Math.sin(a);
    setBearing(drivingBearing(dx,dy));
    const [right,forward]=viewAxes(dx,dy);
    assert.ok(Math.abs(right)<1e-10&&Math.abs(forward-1)<1e-10);
    const cam=camera(45,-13,620,360,1,0,[Infinity,1.42,1.66][i%3],false,true);
    const [x,y]=worldAxes(2,25),[u,v]=cam.project(45+x,-13+y);
    const [east,south]=cam.ground(u,v);
    assert.ok(Math.hypot(45+x-east,-13+y-south)<1e-8);
  }
});

test('all radio playlists select playable stations',()=>{
  assert.ok(playlists.length>=3);
  for(const p of playlists){
    assert.ok(p.list.length>1);
    for(const i of p.list)assert.ok(stations[i].bpm>0);
  }
});

test('film can tap the in-game stereo bus and disconnect without stopping the speakers',t=>{
  const old=globalThis.window;
  t.after(()=>{if(old)globalThis.window=old;else delete globalThis.window;});
  const main=new Set(),speakers={},track={kind:'audio'},video={tracks:[],addTrack(t){this.tracks.push(t);}};
  const output={stream:{getAudioTracks:()=>[track]}};
  const mixed={connect:d=>main.add(d),disconnect:d=>main.delete(d)};
  const ctx={state:'running',destination:speakers,async resume(){},async suspend(){},
    createGain:()=>mixed,createMediaStreamDestination:()=>output};
  globalThis.window={AudioContext:class{constructor(){return ctx;}}};
  let routed;
  const sound=createSoundscape((ctx,out)=>{routed=out;return {update(){},stop(){}};});
  assert.equal(sound.recordInto(video),null);
  sound.enable(true);sound.street({},{});
  assert.equal(routed,mixed);
  assert.equal(sound.mix.context,ctx);
  assert.equal(sound.mix.destination,mixed);
  const detach=sound.recordInto(video);
  assert.deepEqual(video.tracks,[track]);
  assert.ok(main.has(speakers)&&main.has(output));
  detach();
  assert.ok(main.has(speakers)&&!main.has(output));
  sound.enable(false);
  assert.equal(sound.recordInto(video),null);
});
