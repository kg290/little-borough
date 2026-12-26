import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stepWalk,WALK_HZ} from '../dist/baner-online-walk.js';
import {screenDirection} from '../dist/world.js';
import {streetDirection} from '../dist/baner-camera.js';
import {distance,mapLength,travelSpeed,prepareDiningBlock,makeStops,entryAt} from '../dist/baner-world.js';
import {enterRoom} from '../dist/baner-rooms.js';
import {parkingLength,parkingPose} from '../dist/baner-parking.js';
import {createGeometry} from '../server/baner-geometry.js';

const geometry=createGeometry();
const pos=p=>[p.x,p.y];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const street=(x,y)=>({room:null,floor:0,x,y});
const amar=(floor,x,y)=>({room:'amar',floor,x,y});

test('fixed steps preserve walking, sprint and analog speed, bound diagonal input, and stop immediately',()=>{
  for(const indoor of [false,true])for(const sprint of [false,true]){
    const speed=indoor?(sprint?4.8:3.1):mapLength(travelSpeed('walk'))*(sprint?1.55:1);
    const actor=indoor?amar(0,0,0):street(0,0);
    for(let i=0;i<WALK_HZ;i++)stepWalk(actor,{dx:1,dy:1,sprint},()=>true);
    close(Math.hypot(actor.x,actor.y),speed);
    close(stepWalk(actor,{dx:.5,dy:0,sprint},()=>true),speed/2/WALK_HZ);
    assert.equal(actor.moving,true);
    assert.equal(actor.sprinting,sprint);
    for(const dx of [0,NaN,Infinity,'1']){
      assert.equal(stepWalk(actor,{dx,dy:0},()=>true),0);
      assert.equal(actor.moving,false);
      assert.equal(actor.sprinting,false);
    }
    assert.equal(actor.fx,1);
  }
});

test('one map serves all rooms and six walkable spawns are in reach of the front entrance',()=>{
  assert.equal(createGeometry(),geometry);
  const party=[];
  for(let i=0;i<6;i++)party.push(geometry.spawn(i,party[0],party));
  assert.equal(new Set(party.map(p=>pos(p).join(','))).size,party.length);
  assert.ok(distance(pos(party[0]),pos(party[1]))>4);
  const replacement=geometry.spawn(0,party[1],party.slice(1));
  assert.ok(party.slice(1).every(p=>distance(pos(p),pos(replacement))>=3));
  for(const actor of party){
    assert.ok(geometry.validPose(actor));
    assert.ok(distance(pos(actor),[-18,23.5])<10);
    assert.ok(geometry.transition(actor,amar(0,4.75,7.65)));
  }
  for(const origin of party.slice(0,2))for(const direction of [screenDirection,streetDirection])for(const k of [-1,1]){
    const [dx,dy]=direction(k,0),actor={...origin};
    for(let i=0;i<WALK_HZ/2;i++)geometry.step(actor,{dx,dy,sprint:true});
    close(distance(pos(actor),pos(origin)),mapLength(travelSpeed('walk'))*1.55/2);
  }
});

test('server and renderer agree on each entrance, lift landing, walk and exit',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  prepareDiningBlock(map);
  for(const stop of makeStops(map))for(const door of stop.entrances||[stop.approach]){
    const game=enterRoom(stop,null,map,{entry:entryAt(stop,door)});
    if(!game)continue;
    const group=[];
    for(let slot=0;slot<6;slot++){
      const p=geometry.spawn(slot,door,group);
      assert.ok(group.every(q=>distance(pos(p),pos(q))>=3),stop.id);
      group.push(p);
    }
    assert.ok(group.every(p=>distance(pos(p),door)<10));
    let actor=street(...door);
    for(let i=0;i<game.floors+(game.floors>1?1:0);i++){
      if(i)game.goTo(i%game.floors);
      const {floor,player}=game;
      actor=geometry.transition(actor,{room:stop.id,floor,x:player.x,y:player.y});
      assert.ok(actor,stop.id+' floor '+floor);
      const other=geometry.arrival(actor,[actor]);
      assert.ok(geometry.validPose(other),stop.id+' invalid second landing '+floor);
      assert.ok(distance(pos(actor),pos(other))>.45,stop.id+' overlapping at '+floor);
      for(let f=0;f<120;f++){
        const dx=f<50?1:0,dy=f<50?0:1,sprint=f%2===1;
        game.tick(1/WALK_HZ,dx,dy,sprint);
        geometry.step(actor,{dx,dy,sprint});
        close(actor.x,game.player.x);close(actor.y,game.player.y);
        assert.ok(geometry.validPose(actor));
      }
    }
    assert.deepEqual(pos(geometry.transition(actor,street(...door))),door);
  }
});

test('basement stairs lead to the ground floor while the directory permits a direct lift',()=>{
  const lobby=amar(0,13.735,7.27),basement=amar(9,13.735,9.1);
  assert.ok(geometry.transition(lobby,basement));
  assert.ok(geometry.transition(basement,lobby));
  assert.equal(geometry.transition(basement,amar(8,7.22,4.285)),null);
  assert.ok(geometry.transition(basement,amar(8,6.255,2.2)));
  const bay={...basement,...parkingPose(parkingLength),transit:'garage'};
  assert.ok(geometry.transition(bay,amar(0,5.575,2.2)));
  assert.equal(geometry.validPose({...bay,y:25}),false);
  assert.equal(geometry.validPose({...bay,transit:null}),false);
});

test('street, entrances, floors, chairs and exits validate the requested scene and coordinates',()=>{
  const start=geometry.spawn(0),front=amar(0,4.75,7.65);
  for(const request of [amar(1,6.085,2.2),amar(0,0,0),{...front,room:'unknown'},amar(0,Infinity,0)]){
    assert.equal(geometry.transition(start,request),null);
  }
  assert.equal(geometry.transition(street(39,-131),front),null);
  assert.ok(geometry.transition(street(21,-100),amar(0,10.84,1.38)));
  assert.ok(geometry.transition(street(-24,-41),amar(0,.91,4.54)));
  assert.ok(geometry.transition(street(39,-131),{room:'crosswinds',floor:0,x:15,y:5.35}));
  assert.ok(geometry.transition(front,amar(9,6.085,2.2)));
  assert.ok(geometry.transition(amar(9,9.94,1.35),street(21,-100)));
  assert.equal(geometry.transition(front,street(39,-131)),null);
  assert.equal(geometry.transition(front,{room:'orchid',floor:0,x:4.75,y:7.65}),null);
  assert.equal(geometry.transition(front,amar(10,6.085,2.2)),null);
  assert.equal(geometry.transition(front,amar(1,1,1)),null);
  const chair=amar(0,8.97,5.54);
  assert.equal(geometry.validPose(chair),false);
  assert.equal(geometry.validPose({...chair,seated:true}),true);
  assert.equal(geometry.validPose({...front,seated:true}),false);
  assert.equal(geometry.validPose({...front,floor:'0'}),false);
  assert.equal(geometry.validPose(street(1e6,0)),false);
});
