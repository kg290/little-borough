import test from 'node:test';
import assert from 'node:assert/strict';
import {street} from '../dist/street-art.js';
import {canStand} from '../dist/world.js';
import {createFlock,paperLayers} from '../dist/street-life.js';

test('a pedestrian scatters pigeons, which land clear and return once the crossing is quiet',()=>{
  const {birds,step,layers}=createFlock(street);
  assert.ok(birds.length>12);
  const bird=birds[0],state={t:0,scene:street.id,time:12,player:{x:bird.x-.83,y:bird.y}};
  step(state);
  assert.ok(bird.trip);
  state.t=.5;step(state);
  assert.ok(bird.z>8);
  state.t=2;step(state);
  assert.equal(bird.z,0);
  assert.ok(canStand(street,bird.x,bird.y,.16));
  assert.ok(Math.hypot(bird.x-state.player.x,bird.y-state.player.y)>2);
  state.player.x-=12;
  for(let i=1;i<=70;i++){state.t=2+i/10;step(state);}
  assert.ok(Math.hypot(bird.x-bird.homeX,bird.y-bird.homeY)<.001);
  assert.equal(layers({...state,time:3}).length,0);
});

test('bicycles disturb birds sooner and indoor positions never startle a flock',()=>{
  const {birds,step}=createFlock(street);
  const target=birds[0],state={t:1,scene:street.id,player:{x:target.x-2,y:target.y}};
  step(state);assert.equal(target.trip,undefined);
  state.riding=true;state.scene='home';step(state);assert.equal(target.trip,undefined);
  state.scene=street.id;step(state);assert.ok(target.trip);
  state.reduced=true;step(state);assert.equal(target.trip,null);
});

test('papers drift on the road and hold still with reduced motion',()=>{
  const positions=(t,reduced)=>paperLayers({t,reduced},street.bounds).map(p=>p.depth);
  assert.notDeepEqual(positions(0,false),positions(3,false));
  assert.deepEqual(positions(0,true),positions(3,true));
});
