import test from 'node:test';
import assert from 'node:assert/strict';
import {street} from '../dist/street-art.js';
import {fitsBicycle, followRideWaypoints, newBicycle, planRide, restoreBicycle, validSavedBike} from '../dist/bicycle.js';

function rideTo(bike, goal, dt=1/60) {
  const route=planRide(street,bike,goal);
  assert.ok(route,'reachable destination');
  const legs=route.length;
  for(let elapsed=0;route.length&&elapsed<40;elapsed+=dt){
    followRideWaypoints(street,bike,route,dt);
    assert.ok(fitsBicycle(street,bike.x,bike.y,bike.angle),'footprint stayed in a clear lane');
  }
  assert.equal(route.length,0,'arrived');
  assert.ok(Math.hypot(bike.x-goal[0],bike.y-goal[1])<.035,'stopped on the chosen spot');
  assert.equal(bike.speed,0);
  assert.equal(followRideWaypoints(street,bike,route,dt),0);
  return legs;
}

test('tap stops on the selected point at full cruising speed',()=>{
  rideTo({x:3,y:10,angle:0,speed:6.9},[12,10]);
});

test('Westbank is reachable from the rack and connects both banks of the market',()=>{
  const bike=newBicycle();
  rideTo(bike,[-40,9.6]);
  rideTo(bike,[-34.4,27.1]);
  rideTo(bike,[6,26.8]);
});

test('all three long streets connect the orchard and the lighthouse by bike',()=>{
  const bike=newBicycle();
  rideTo(bike,[-74,10]);
  rideTo(bike,[112,10]);
  rideTo(bike,[98,-8.4]);
  rideTo(bike,[-74,-8.4]);
  rideTo(bike,[-60,26.8]);
  rideTo(bike,[112,26.8]);
  rideTo(bike,[98,35]);
});

test('route uses the passable side of the parked delivery van',()=>{
  assert.ok(rideTo({x:3,y:11.7,angle:0,speed:0},[22.5,11.7],1/30)>1);
});

test('a new tap while approaching the van replans from the braking position',()=>{
  rideTo({x:17.55,y:10.36,angle:.76,speed:4.81},[8.1,9.93],1/45);
});

test('rack connects to the lane and a curb-side destination',()=>{
  const bike=newBicycle();
  rideTo(bike,[7,10]);
  rideTo(bike,[5,9.1],1/20);
  rideTo(bike,[12.8,12.95]);
});

test('refuses destinations inside a van, on the sidewalk or outside a usable lane',()=>{
  for(const goal of [[19,11.8],[23,5],[0,0],[NaN,10]]){
    assert.equal(planRide(street,newBicycle(),goal),null);
  }
});

test('an invalid saved footprint becomes a parked bicycle at the rack',()=>{
  const valid={position:[12,10],angle:.10,riding:true};
  assert.equal(validSavedBike(street,valid),true);
  assert.deepEqual(restoreBicycle(street,valid),{x:12,y:10,angle:.10,speed:0});
  for(const record of [null,{position:[12,10],angle:NaN},{position:[19,11.8],angle:0,riding:true}]){
    assert.equal(validSavedBike(street,record),false);
    assert.deepEqual(restoreBicycle(street,record),newBicycle());
  }
});
