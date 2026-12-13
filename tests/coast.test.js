import test from 'node:test';
import assert from 'node:assert/strict';
import {canStand,routeTo,findFeature} from '../dist/world.js';
import {street} from '../dist/street-art.js';
import {coastScenes,coastEntrances,coastFeatures,coastMode,coastSpeed,coastAllowed,restoreBoat,useCoast} from '../dist/coast.js';

const {coast}=coastScenes;
function visit(x=16,y=7){
  return {scene:'coast',player:{x,y,fx:0,fy:1},boat:restoreBoat()};
}
function action(state){
  const feature=findFeature(coast,state.player,coastFeatures(state));
  assert.equal(feature?.action,'coast');
  return useCoast(state,feature);
}
const path=(state,point)=>routeTo(coast,state.player,point,(x,y)=>coastAllowed(state,x,y));

test('each beach is linked to its own reachable street and clear return point',()=>{
  assert.equal(coastEntrances.length,2);
  for(const f of coastEntrances){
    const [x,y]=street.spawn;
    assert.equal(f.target,coast.id);
    assert.ok(routeTo(street,{x,y},[f.x,f.y]));
    assert.equal(findFeature(street,{...f,fx:0,fy:1},street.features.concat(coastEntrances)).id,f.id);
    const state=visit(...f.landing);
    assert.equal(coastMode(state),'Walk');
    assert.ok(canStand(coast,...f.landing));
    const exit=coast.features.find(e=>e.action==='travel'&&e.target==='court'&&e.landing[0]===f.x);
    assert.ok(exit&&canStand(street,...exit.landing));
    assert.ok(path(state,[exit.x,exit.y]));
  }
});

test('the beaches, jetties and offshore details are reachable from the sand',()=>{
  const state=visit();
  for(const f of coast.features){
    assert.ok(path(state,[f.x,f.y]),f.id);
    assert.equal(findFeature(coast,{...f,fx:0,fy:1},coastFeatures(state))?.id,f.id);
  }
  for(const area of coast.areas){
    assert.ok(area.id&&path(state,area.activityPoint),area.name);
    assert.equal(coastMode(visit(...area.activityPoint)),'Walk',area.name);
  }
  assert.equal(coastMode(visit(16,20)),'Walk');
  assert.equal(coastMode(visit(16,25)),'Swim');
  assert.ok(coastSpeed(visit(16,25))<coastSpeed(visit()));
});

test('boat reaches the other jetty around the headland without crossing land or the dock',()=>{
  const s=visit(16,20);
  action(s);
  assert.equal(coastMode(s),'Boat');
  assert.ok(coastSpeed(s)>coastSpeed(visit()));
  assert.ok(coastAllowed(s,s.player.x,s.player.y));
  assert.ok(!coastAllowed(s,16,7));
  assert.ok(!coastAllowed(s,16,20));
  assert.ok(!coastAllowed(s,31,36));
  assert.ok(path(s,[98.5,20]));
  s.player.x=98.5;s.player.y=20;
  action(s);
  assert.equal(coastMode(s),'Walk');
  assert.ok(coastAllowed(s,s.player.x,s.player.y));
  assert.ok(path(s,[96,5]));
});

test('leave and reboard in open water or recall from a jetty, with valid reload state',()=>{
  const s=visit(16,20);action(s);
  s.player.x=55;s.player.y=32;action(s);
  assert.equal(coastMode(s),'Swim');
  assert.ok(coastAllowed(s,s.player.x,s.player.y));
  assert.deepEqual(restoreBoat(JSON.parse(JSON.stringify(s.boat))),s.boat);
  action(s);
  assert.equal(coastMode(s),'Boat');
  action(s);
  s.player.x=96;s.player.y=20;action(s);
  assert.ok(!s.boat.riding);
  assert.equal(s.boat.x,98.5);
  action(s);
  assert.equal(coastMode(s),'Boat');
  for(const bad of [null,{}, {x:16,y:7,riding:true},{x:Infinity,y:5},{x:96,y:20}]){
    assert.deepEqual(restoreBoat(bad),restoreBoat());
  }
});

test('stepping off beside a pier always leaves the boat within reach',()=>{
  for(const [x,y] of [[13.1,16.4],[18.7,15],[98.5,20],[96,22.7]]){
    const s=visit(x,y);s.boat.riding=true;
    assert.ok(coastAllowed(s,x,y));
    action(s);
    assert.ok(coastAllowed(s,s.player.x,s.player.y));
    action(s);
    assert.equal(coastMode(s),'Boat');
  }
});
