import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaths} from '../dist/baner-path.js';
import {createDriving} from '../dist/baner-driving.js';
import {drivingPreferences} from '../dist/baner-driving-options.js';
import {instruments} from '../dist/baner-drive-view.js';
import {bodies} from '../dist/baner-vehicles.js';

const road={id:17,width:11,oneway:true,kind:'trunk',poly:[[-1000,0],[1400,0]]};
const map={roads:[road],areas:[],buildings:[]},paths=createPaths(map);
const targets={bike:28,auto:55,scooter:65,motorcycle:115,hatch:100,sedan:120,suv:115,sport:150};
function ride(model){
  const s={player:{x:0,y:-6,fx:1,fy:0},mode:'walk',t:0,night:0,...drivingPreferences({carModel:model})};
  const sim=createDriving(map,paths);
  const mode=['auto','bike','scooter','motorcycle'].includes(model)?model:'car';
  assert.ok(sim.enter(s,mode),model);
  assert.equal(s.drive.model,model);
  const run=(sec,steer=0,gas=1,brake=false)=>{
    for(let i=0;i<sec*60;i++){
      s.t+=1/60;
      sim.step(s,1/60,steer,gas,brake);
      instruments(s);
    }
  };
  return {s,v:s.drive,sim,run};
}

test('all eight models reach their own cruising speed and park off the road',()=>{
  const launches=new Set();
  for(const [model,top] of Object.entries(targets)){
    const {s,v,sim,run}=ride(model);
    run(1.5);
    launches.add(Math.round(v.speed*100));
    run(17);
    assert.equal(Math.round(v.speed*3.6),top,model);
    assert.equal(v.impact,undefined);
    assert.ok(v.distance>120&&bodies[model]);
    if(model==='bike'){
      assert.equal(v.rpm,0);assert.equal(v.gear,0);
    }else assert.ok(v.rpm>=850&&v.gear>0);
    run(6,0,0,true);
    assert.equal(v.speed,0);
    sim.leave(s);
    assert.equal(s.mode,'walk');
    assert.ok(Math.abs(s.player.y)>5.5);
  }
  assert.equal(launches.size,8);
});

test('a bicycle can coast and brake but holding brake never starts a reverse motor',()=>{
  const {run,v}=ride('bike');
  run(2);
  const at=v.speed;
  run(1,0,0);
  assert.ok(v.speed<at&&v.speed>at*.6);
  run(3,0,-1);
  assert.equal(v.speed,0);
  assert.equal(v.rpm,0);
});

test('reversing unwinds wheel rotation, recovery preserves the model and signed travel',()=>{
  for(const model of ['auto','sport','motorcycle','suv']){
    const {run,v,s,sim}=ride(model);
    run(1);run(2,0,0,true);
    const old=v.distance,rotation=v.wheelDistance;
    run(.75,0,-1);
    assert.ok(v.speed<0&&v.distance>old&&v.wheelDistance<rotation);
    s.carModel='hatch';
    assert.ok(sim.recover(s));
    assert.equal(s.drive.model,model);
    assert.equal(s.drive.wheelDistance,v.wheelDistance);
    assert.equal(s.drive.distance,v.distance);
  }
});

test('opening the door never delays pulling away and respects reduced motion',()=>{
  const stationary=ride('hatch');
  stationary.run(.16,0,0);
  assert.ok(stationary.v.door>.3);
  stationary.run(.55);
  assert.ok(stationary.v.speed>1&&stationary.v.door===0);
  const quiet=ride('sport');
  quiet.s.reduced=true;quiet.run(.15,0,0);
  assert.equal(quiet.v.door,0);
});

test('only a deliberate parking stop leaves a short exit animation, and another ride clears it',()=>{
  const {s,sim,run}=ride('sport');
  run(.6,0,0);
  const {x,y}=s.player;
  sim.leave(s,true);
  assert.equal(s.mode,'walk');
  assert.equal(s.parkedCar.model,'sport');
  assert.equal(s.parkedCar.x,x);assert.equal(s.parkedCar.y,y);
  assert.equal(s.parkedCar.at,s.t);
  assert.ok(sim.enter(s,'auto'));
  assert.ok(!s.parkedCar);
  const quick=ride('sedan');
  quick.sim.leave(quick.s);
  assert.ok(!quick.s.parkedCar);
});
