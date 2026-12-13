import test from 'node:test';
import assert from 'node:assert/strict';
import {createBanerSound} from '../dist/baner-sound.js';
import {indexWorld} from '../dist/baner-world.js';

const grid=indexWorld({buildings:[],areas:[],roads:[{id:1,kind:'primary',width:9,poly:[[-40,0],[40,0]]}]});

test('the platform muffles traffic and rain, the wheels follow the service and stop at each station',()=>{
  const loops=[];
  const param=()=>({value:1,setTargetAtTime(v,t,fade){
    assert.ok(Number.isFinite(v)&&v>=0&&fade>0);
    this.value=v;
  }});
  const audio={
    currentTime:0,destination:{},
    createGain:()=>({gain:param(),connect(){},disconnect(){}}),
    createBuffer:()=>({copyToChannel(samples){
      assert.ok(samples.every(x=>Math.abs(x)<=1)&&samples.some(x=>Math.abs(x)>.05));
    }}),
    createBufferSource:()=>({
      playbackRate:param(),connect(node){this.volume=node.gain;},start(){loops.push(this);},
      stop(){this.stopped=true;},disconnect(){this.disconnected=true;}
    })
  };
  const sound=createBanerSound(audio);
  let traffic=0;
  const state={player:{x:0,y:0},t:0,rain:true,traffic:{draw(r,near,hear){
    traffic++;hear(1,1,1,0,'car',1,{speed:5,opacity:1});
  }}};
  function mix(phase,speed=0,station=null){
    state.t=audio.currentTime+=.1;
    state.metro={phase,speed,sample:{station}};
    sound.update(state,grid);
    return loops.map(v=>v.volume.value);
  }
  const street=mix('access');
  assert.equal(traffic,1);
  const platform=mix('platform');
  assert.ok(street.every((v,i)=>!v||platform[i]<v));
  assert.ok(platform.some(v=>v>0));
  const idle=mix('ride',0,{name:'Baner Gaon'});
  const slow=mix('ride',.28);
  const rolling=slow.findIndex((v,i)=>v>0&&!idle[i]);
  assert.ok(rolling>=0);
  const rate=loops[rolling].playbackRate.value;
  const fast=mix('ride',1);
  assert.ok(fast[rolling]>slow[rolling]&&loops[rolling].playbackRate.value>rate);
  assert.equal(mix('ride',.01,{name:'Balewadi Phata'})[rolling],0);
  const count=loops.length;
  mix('ride',1);
  sound.update(null);
  assert.ok(loops.every(v=>v.volume.value===0));
  for(let i=0;i<5;i++)assert.deepEqual(mix('ride',1),fast);
  assert.equal(traffic,1);
  assert.equal(mix('exit')[rolling],0);
  assert.equal(traffic,2);
  assert.equal(loops.length,count);
  sound.stop();
  assert.ok(loops.every(v=>v.stopped&&v.disconnected));
});
