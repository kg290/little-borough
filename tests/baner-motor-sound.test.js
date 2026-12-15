import test from 'node:test';
import assert from 'node:assert/strict';
import {createBanerSound} from '../dist/baner-sound.js';

function engine(){
  const sources=[];
  const node=extra=>({connect(output){this.output=output;},disconnect(){},...extra});
  const param=()=>({setTargetAtTime(v){assert.ok(Number.isFinite(v));this.value=v;}});
  const audio={currentTime:0,destination:{},
    createBuffer:()=>({copyToChannel(samples){assert.ok(samples.every(n=>Math.abs(n)<=1));}}),
    createBufferSource:()=>node({playbackRate:param(),start(){sources.push(this);},stop(){this.done=true;}}),
    createGain:()=>node({gain:param()})
  };
  const mix=createBanerSound(audio);
  function update(s){
    audio.currentTime+=.1;
    mix.update(s?{...s,t:audio.currentTime,player:{x:0,y:0},reduced:true}:null);
    return sources.filter(n=>n.output.gain.value>0).map(n=>[n.output.gain.value,n.playbackRate.value||1]);
  }
  return {sources,update,stop:mix.stop};
}

test('vehicles respond to speed, brakes and a short horn tap, then fall silent after parking or mute',()=>{
  const {sources,update,stop}=engine();
  const rates=[];
  for(const mode of ['car','scooter','motorcycle']){
    const s={mode,sound:true,drive:{speed:0}};
    const idle=update(s);
    assert.equal(idle.length,1);rates.push(idle[0][1]);
    s.drive.speed=11;
    const moving=update(s);
    assert.ok(moving.length>=2&&moving[0][1]>idle[0][1]);
    s.drive.braking=true;
    const slowing=update(s);
    assert.notDeepEqual(slowing,moving);
    s.hornAt=({car:.4,scooter:1.6,motorcycle:2.8})[mode]-.01;
    assert.equal(update(s).length,slowing.length+1);
    for(let i=0;i<5;i++)update(s);
    assert.equal(update(s).length,slowing.length);
    assert.deepEqual(update({...s,sound:false}),[]);
    assert.deepEqual(update({}),[]);
  }
  assert.equal(new Set(rates).size,3);
  assert.ok(sources.length<=9);
  stop();assert.ok(sources.every(s=>s.done));
});

test('PMPML boarding adds a pneumatic door and chime while preserving mute and reduced motion',()=>{
  const {update}=engine();
  const s={bus:{phase:'board',coach:{speed:0,dwell:1.6,doors:1}}};
  const idle=update(s);
  assert.ok(idle.length);
  s.bus.coach.dwell=.45;s.bus.coach.doors=.4;
  assert.ok(update(s).length>idle.length);
  s.bus.coach.dwell=3.76;s.bus.coach.doors=1;
  assert.ok(update(s).length>idle.length);
  assert.deepEqual(update(null),[]);
});
