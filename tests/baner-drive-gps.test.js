import test from 'node:test';
import assert from 'node:assert/strict';
import {setGPS,followGPS} from '../dist/baner-drive-gps.js';

function car(){
  const state={player:{x:0,y:0},drive:{speed:13,level:0},destination:{name:'Café',approach:[150,27]},t:0};
  setGPS(state,{drive:[[30,0],[90,0],[150,0]],dropoff:[[150,27]]});
  return state;
}
test('manual GPS never drives a pavement leg or reroutes on every timer tick',()=>{
  const s=car(),replan=()=>assert.fail('still in same lane');
  assert.equal(s.driveTarget.walk,27);
  for(let i=1;i<=13;i++){
    s.player.x=i*10;s.t=i;
    followGPS(s,replan);
  }
  assert.deepEqual(s.route,[[150,0]]);
  s.player.x=144;
  assert.equal(followGPS(s,replan),'park');
  s.player.x=152;
  assert.equal(followGPS(s,replan),undefined);
  assert.equal(s.drive.speed,13);
  assert.equal(s.driveTarget.near,true);
});
test('a destination across the median is not a parking spot until after the turn',()=>{
  const s=car();
  s.destination.approach=[0,9];
  setGPS(s,{drive:[[320,0],[320,9],[0,9]],dropoff:[]});
  assert.equal(followGPS(s),undefined);
  assert.ok(!s.driveTarget.near);
  s.player.x=320;followGPS(s);
  s.player.y=9;followGPS(s);
  s.player.x=7;
  assert.equal(followGPS(s),'park');
});
test('a pin on the deck can be reached on the deck, never from below',()=>{
  const s=car();
  s.destination.approach=[110,0];
  setGPS(s,{drive:[[110,0,7]],dropoff:[]});
  s.player.x=110;
  assert.equal(followGPS(s),undefined);
  s.drive.level=7;
  assert.equal(followGPS(s),'arrived');
});
test('a genuine missed turn re-plans once, while crossing above a destination never counts as a visit',()=>{
  const s=car();let count=0;
  const replan=()=>{count++;return {drive:[[85,27],[150,27]],dropoff:[]};};
  s.player.x=85;s.player.y=22;
  for(let i=0;i<130;i++){s.t+=.05;followGPS(s,replan);}
  assert.equal(count,1);
  s.player.x=150;s.player.y=27;s.drive.level=7;
  assert.notEqual(followGPS(s,replan),'arrived');
  s.drive.level=0;
  assert.equal(followGPS(s,replan),'arrived');
});
test('passing a parking stop allows taking the next legal turn to return',()=>{
  const s=car();
  for(const x of [30,90]){s.player.x=x;followGPS(s);}
  s.t=10;s.player.x=152;
  assert.equal(followGPS(s),'park');
  s.t=14;s.player.x=189;
  let count=0;
  followGPS(s,()=>{count++;return {drive:[[210,0],[210,9],[150,10]],dropoff:[[150,27]]};});
  assert.equal(count,1);
  assert.equal(s.driveTarget.near,false);
});
