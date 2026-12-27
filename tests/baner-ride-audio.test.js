import test from 'node:test';
import assert from 'node:assert/strict';
import {createBanerSound} from '../dist/baner-sound.js';
import {instruments} from '../dist/baner-drive-view.js';
import {pedals} from '../dist/baner-handling.js';
import {vehicles} from '../dist/baner-vehicles.js';

// Run the game's real loop generator and read the targets sent to Web Audio.
function mixer(){
  const loops=[];
  const param=value=>({value,setTargetAtTime(next,t,fade){
    assert.ok(Number.isFinite(next)&&next>=0&&t>=0&&fade>0);
    this.value=next;
  }});
  const node=props=>({...props,connect(out){this.out=out;},disconnect(){this.out=null;}});
  const ctx={currentTime:0,destination:{},
    createGain:()=>node({gain:param(1)}),
    createBuffer:(channels,size,rate)=>({channels,rate,copyToChannel(data){
      assert.ok(data.length===size&&data.every(v=>Math.abs(v)<=1)&&data.some(v=>Math.abs(v)>.05));
      this.peak=data.reduce((peak,v)=>Math.max(peak,Math.abs(v)),this.peak||0);
      this.pcm=data;
    }}),
    createBufferSource:()=>node({playbackRate:param(1),start(){loops.push(this);},stop(){this.stopped=true;}})
  };
  const sound=createBanerSound(ctx);
  const s={player:{x:0,y:0},t:0,reduced:true};
  function update(dt=.1){
    s.t=ctx.currentTime+=dt;
    sound.update(s);
    const active=loops.filter(l=>!l.stopped&&l.out.gain.value>0);
    return active.map(l=>({gain:l.out.gain.value,rate:l.playbackRate.value,buffer:l.buffer}));
  }
  function enter(model){
    s.mode=['auto','bike','scooter','motorcycle'].includes(model)?model:'car';
    return s.drive={model,gear:0,speed:0,rpm:850};
  }
  return {loops,s,enter,update,stop:sound.stop};
}

test('model harmonics and horns differ, and the engine follows the tachometer at fixed road speed',()=>{
  const {enter,update,s,loops,stop}=mixer(),horns=new Set(),colours=new Set();
  for(const model of ['hatch','sedan','suv','sport','motorcycle','scooter','auto']){
    const v=enter(model);
    const [idle]=update();
    // Measure the actual low and high harmonic balance before pitch changes.
    function energy(hz){
      const {pcm,rate}=idle.buffer;
      return pcm.reduce((sum,x,i)=>sum+x*Math.sin(2*Math.PI*i*hz/rate),0)*2/pcm.length;
    }
    colours.add([energy(42),energy(252)].map(v=>v.toFixed(2)).join('/'));
    v.rpm=4200;
    const [rev]=update();
    assert.ok(rev.rate>idle.rate&&rev.gain>idle.gain,model);
    v.throttle=1;
    assert.ok(update()[0].gain>rev.gain,model);
    s.hornAt=s.t;
    const horn=update().find(l=>l.buffer!==idle.buffer);
    horns.add(horn.rate);
    assert.equal(update(.45).length,1);
  }
  assert.equal(colours.size,7);
  assert.equal(horns.size,7);
  assert.ok(loops.filter(l=>!l.stopped).length<=10);
  stop();
  assert.ok(loops.every(l=>l.stopped&&!l.out));
});

test('a real upshift briefly unloads the engine, then settles at the lower indicated RPM',()=>{
  const {enter,update,s}=mixer(),v=enter('sedan');
  const engine=update()[0].buffer;
  function read(speed){
    v.speed=speed;v.throttle=1;instruments(s);
    return update().find(l=>l.buffer===engine);
  }
  read(5.6);read(5.6);
  const before=read(5.6),shift=read(6),after=read(6.1);
  assert.equal(v.gear,2);
  assert.ok(shift.gain<.8*before.gain&&after.gain>shift.gain&&after.rate<before.rate);
  s.sound=false;
  assert.equal(update().length,0);
  s.sound=true;
  assert.equal(read(5.6).gain,before.gain);
});

test('a stopped bicycle has no idle, coasting freewheels, pedalling changes cadence and the bell decays',()=>{
  const {enter,update,s}=mixer(),v=enter('bike');
  v.rpm=0;
  assert.equal(update().length,0);
  v.speed=5;
  const coast=update();
  v.throttle=1;
  const pedal=update();
  assert.ok(coast.length>=2&&coast.some((l,i)=>l.rate!==pedal[i].rate));
  v.speed=v.throttle=0;
  s.hornAt=s.t;
  const [strike]=update(),[ring]=update();
  assert.ok(strike.gain>ring.gain);
  assert.equal(update(.6).length,0);
});

test('wind rises with speed, wet tyres persist after rain, and skids subside at rest',()=>{
  const {enter,update,s,loops}=mixer(),v=enter('hatch');
  const engine=update()[0].buffer;
  v.speed=10;
  const road=()=>update().filter(l=>l.buffer!==engine);
  const slow=road();
  v.speed=24;
  const dry=road();
  assert.equal(dry.length,2);
  assert.ok(dry.every((l,i)=>l.gain>slow[i].gain));
  v.braking=true;
  assert.ok(road().some((l,i)=>l.gain>dry[i].gain));
  v.braking=false;v.surface='gravel';
  assert.ok(road().some((l,i)=>l.gain>dry[i].gain));
  v.surface='';s.wet=.8;
  assert.ok(road().some((l,i)=>l.gain>dry[i].gain));
  v.handbrake=true;v.slip=.22;v.skid=.8;
  assert.equal(road().length,3);
  const count=loops.length;
  for(let i=0;i<120;i++){
    v.speed=i%2?0:15;
    assert.equal(road().length,i%2?0:3);
  }
  assert.equal(loops.length,count);
  s.drive=null;
  assert.equal(update().length,0);
});

test('rain sounds muffled inside a car and open on a two-wheeler regardless of camera',()=>{
  const {enter,update,s}=mixer();
  s.rain=true;
  const rain=()=>update().find(l=>l.buffer.channels===2);
  const street=rain();
  enter('sedan');s.dashboard=true;
  const cabin=rain();
  assert.ok(cabin.gain<street.gain*.4&&cabin.rate<street.rate);
  s.dashboard=false;s.overview=true;
  assert.equal(rain().gain,cabin.gain);
  enter('motorcycle');
  assert.equal(rain().gain,street.gain);
});

test('accelerating every ride in rain with horn and handbrake leaves headroom and frees stopped engines',()=>{
  const {s,enter,update,stop,loops}=mixer(),dt=1/60;
  s.rain=true;
  for(const [model,m] of Object.entries(vehicles)){
    Object.assign(enter(model),{distance:0,steer:0});
    for(let i=0;i<900;i++){
      const hand=i>=740;
      pedals(s,m,dt,hand?.8:0,hand?0:1,hand,'');
      instruments(s);
      if(i===740)s.hornAt=s.t;
      const voices=update(dt);
      const peak=voices.reduce((sum,l)=>sum+l.gain*l.buffer.peak,0);
      assert.ok(peak>0&&peak<.15,model);
      assert.ok(voices.every(v=>v.rate>0&&v.rate<4));
    }
    assert.ok(loops.filter(l=>!l.stopped).length<=11);
  }
  stop();
  assert.ok(loops.every(l=>l.stopped&&!l.out));
});
