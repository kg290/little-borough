import test from 'node:test';
import assert from 'node:assert/strict';
import {peerTrack} from '../dist/baner-peer-track.js';
import {placeNames} from '../dist/baner-nameplates.js';

const spawn={id:'a',room:null,floor:0,x:1,y:3,fx:1,fy:0,mode:'walk',moving:false,revision:0};

test('five names at a shared doorway avoid the players, each other and the screen edges',()=>{
  const peers=[[72,104],[96,104],[121,104],[140,104],[106,127]].map(([x,y],i)=>({x,y,span:i===3?32:15}));
  const boxes=placeNames(peers,[105,104],212,206);
  assert.equal(boxes.length,5);
  for(const [i,b] of boxes.entries()){
    assert.ok(b.left-b.span>=0&&b.left+b.span<=212&&b.top>=0&&b.top+12<=206);
    for(const q of boxes.slice(0,i))assert.ok(Math.abs(b.left-q.left)>=b.span+q.span||Math.abs(b.top-q.top)>=12);
    for(const p of [...peers,{x:105,y:104}])
      assert.ok(Math.abs(b.left-p.x)>b.span+8||b.top+12<=p.y-36||b.top>p.y);
  }
  const [edge]=placeNames([{x:2,y:36,span:25}],[110,112],212,206);
  assert.ok(edge.left>=25&&edge.top>=0);
});

test('a remote turn is drawn along the two legs and a short step survives its stop',()=>{
  const track=peerTrack();
  track.push(spawn,0);
  track.push({...spawn,x:2,moving:true},50);
  track.push({...spawn,x:2,y:4,fx:0,fy:1,moving:true},100);
  track.push({...spawn,x:2,y:4,fx:0,fy:1},150);
  const start=track.sample(25);
  assert.equal(start.x,1.5);assert.equal(start.y,3);assert.equal(start.moving,true);
  const turn=track.sample(75);
  assert.equal(turn.x,2);assert.equal(turn.y,3.5);
  assert.equal(turn.fy,1);
  assert.ok(turn.step>start.step);
  const stop=track.sample(140);
  assert.equal(stop.y,4);assert.equal(stop.moving,false);
  assert.equal(track.sample(550).step,stop.step);
});

test('a floor transition flushes old motion and out-of-order snapshots cannot rewind it',()=>{
  const track=peerTrack();
  track.push(spawn,10);
  track.push({...spawn,room:'amar',x:4.75,revision:1},65);
  track.push({...spawn,room:'amar',floor:3,x:6.085,revision:2},110);
  track.push({...spawn,x:66},105);
  const p=track.sample(35);
  assert.equal(p.floor,3);
  assert.equal(p.x,6.085);
  assert.equal(p.step,0);
});

test('movement stalls at the last confirmed position, then resets after reconnect',()=>{
  const track=peerTrack();
  track.push(spawn,10);
  track.push({...spawn,moving:true,x:3},65);
  const late=track.sample(280);
  assert.equal(late.x,3);
  assert.equal(late.moving,false);
  track.push({...spawn,x:23,revision:1},340);
  assert.equal(track.sample(285).x,23);
});

test('a turning car interpolates its heading, speed, steering and deck height without shrinking',()=>{
  const track=peerTrack(),car={...spawn,mode:'car',model:'sport',moving:true,speed:38,steer:-.4,level:6.8};
  track.push(car,10);
  track.push({...car,x:3,fx:0,fy:1,steer:.6,speed:42,level:7},60);
  const p=track.sample(35);
  assert.equal(p.x,2);
  assert.ok(Math.abs(p.fx-Math.SQRT1_2)<1e-6&&Math.abs(p.fy-Math.SQRT1_2)<1e-6);
  assert.ok(Math.abs(p.steer-.1)<1e-6);
  assert.equal(p.speed,40);
  assert.equal(p.level,6.9);
  const late=track.sample(400);
  assert.equal(late.speed,0);
  assert.equal(late.x,3);
});
