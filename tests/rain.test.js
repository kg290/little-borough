import test from 'node:test';
import assert from 'node:assert/strict';
import {drawWetGround,drawWheelSpray,updateRain} from '../dist/weather.js';

test('water fills gradually and outlasts rain, even across a jump into a dry hour',()=>{
  const state={time:20.65,weather:'auto',runoff:0};
  updateRain(state,1);
  assert.ok(state.runoff>0&&state.runoff<.5);
  updateRain(state,10);
  const full=state.runoff;
  assert.ok(full>.9&&full<=1);
  state.time=14;
  updateRain(state,1/60);
  assert.ok(state.runoff<full&&state.runoff>.9);
  updateRain(state,33);
  assert.equal(state.runoff,0);
});

test('the water balance follows clock speed and is independent of frame rate',()=>{
  const state={weather:'rain',time:11,clockRate:0,runoff:.2};
  updateRain(state,5);
  assert.equal(state.runoff,.2);
  state.clockRate=1;
  const fast={...state,clockRate:10};
  for(let i=0;i<120;i++)updateRain(state,1/60);
  updateRain(fast,.2);
  assert.ok(Math.abs(fast.runoff-state.runoff)<1e-9);
  state.paused=true;updateRain(state,5);
  assert.ok(Math.abs(fast.runoff-state.runoff)<1e-9);
});

const project=(x,y)=>[100+(x-y)*16,40+(x+y)*8];
const road={rideZones:[[0,0,24,4]],drains:[{x:8,y:3.86}]};
function ground(state,scene=road,after){
  const ink=[];
  const ctx={canvas:{width:560,height:280},save(){},restore(){},fillRect(...box){ink.push([this.fillStyle,this.globalAlpha,...box]);}};
  drawWetGround(ctx,project,scene,{t:1,weather:'clear',time:9,...state},state.runoff);
  after?.(ctx);
  return ink;
}

test('drain water is anchored to the marked grate and recedes after the shower',()=>{
  const dry={runoff:0},full={runoff:1},noGrate={...road,drains:[]};
  assert.deepEqual(ground(dry),[]);
  assert.ok(ground(full).length>ground(full,noGrate).length);
  assert.ok(ground(full).length>ground({runoff:.2}).length);
  assert.deepEqual(ground(full,noGrate),ground({...full,t:18},noGrate));
});

test('wet wheels spray at the curb but dry, stationary, and reduced-motion wheels do not',()=>{
  const car={x:7.25,y:3.30,fx:1,fy:0,kind:'car',width:1.13,length:2.6,speed:2.6};
  const wet={runoff:1,vehicles:[car]},idle={...wet,vehicles:[]};
  assert.ok(ground(wet).length>ground(idle).length);
  assert.deepEqual(ground({...wet,vehicles:[{...car,speed:0}]}),ground(idle));
  assert.deepEqual(ground({...wet,vehicles:[{...car,y:10}]}),ground(idle));
  assert.deepEqual(ground({...wet,runoff:0}),[]);
  assert.deepEqual(ground({...wet,reduced:true}),ground({...idle,reduced:true}));
});

test('near-side drops are only consumed on their own vehicle frame',()=>{
  const bus={x:6.55,y:3.15,fx:1,fy:0,kind:'bus',width:1.45,length:4.65,speed:2.6};
  const state={runoff:1,t:3,vehicles:[bus]};
  const base=ground(state).length;
  const near=ground(state,road,ctx=>drawWheelSpray(ctx,bus,state));
  assert.ok(near.length>base);
  const stale=ground(state,road,ctx=>drawWheelSpray(ctx,bus,{...state,t:4}));
  assert.equal(stale.length,base);
});
