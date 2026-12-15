import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStops,prepareDiningBlock} from '../dist/baner-world.js';
import {rooms} from '../dist/rooms.js';
import {canStand,findFeature,routeTo} from '../dist/world.js';
import {enterRoom} from '../dist/baner-rooms.js';
import {officeVisits,officePlan,rampHeight} from '../dist/baner-workplaces.js';
import {venuePlan} from '../dist/baner-venues.js';
import {surroundings,projectCity} from '../dist/baner-terrace.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
map.terrain=JSON.parse(readFileSync('dist/baner-terrain.json'));
prepareDiningBlock(map);
const stops=makeStops(map),amar=stops.find(p=>p.id==='amar');
const floors={
  cafe:['cafe','cafeUpper','cafeLoft'],clinic:['clinic','clinicUpper'],office:['alder','gazetteUpper']
};
function plan(stop,i){
  const base=rooms[officeVisits[stop.id]?.[i]?.[0]??floors[stop.kind][i]];
  return stop.kind==='office'?officePlan(base,stop,i):venuePlan(base,stop,i);
}
function walk(room,scene,id){
  const f=scene.features.find(f=>f.id===id);
  assert.ok(f,room.name+' · '+id);
  const route=routeTo(scene,room.player,[f.x,f.y]);
  assert.ok(route,'path to '+id);
  for(const [x,y] of route){
    const dx=x-room.player.x,dy=y-room.player.y;
    const d=Math.hypot(dx,dy),steps=Math.ceil(d/.2);
    for(let i=0;i<steps;i++)room.tick(d/steps/3.1,dx,dy);
  }
  assert.ok(Math.hypot(f.x-room.player.x,f.y-room.player.y)<.025,room.name+' · walk to '+id);
  assert.ok(room.prompt,room.name+' · prompt for '+id);
}

test('every new fixture can be reached from the entrance or lift, including the reverse path',()=>{
  const plans=new Set();
  for(const stop of stops.filter(p=>floors[p.kind])){
    const room=enterRoom(stop);
    for(let i=0;i<room.floors;i++){
      const scene=plan(stop,i),[x,y]=scene.spawn;
      const name=room.goTo(i);
      assert.ok(canStand(scene,x,y),name);
      assert.equal(room.outdoors,scene.id==='cafeLoft',name);
      const ids=new Set();
      for(const f of scene.features){
        const key=name+' · '+f.id;
        assert.ok(!ids.has(f.id),key);ids.add(f.id);
        assert.ok(canStand(scene,f.x,f.y),key);
        assert.ok(routeTo(scene,{x,y},[f.x,f.y]),key);
        assert.ok(routeTo(scene,f,[x,y]),key);
        assert.equal(findFeature(scene,{x:f.x,y:f.y,fx:0,fy:1})?.id,f.id,key);
      }
      if(stop.kind==='office'){
        const geometry=JSON.stringify(scene.solids);
        assert.ok(!plans.has(geometry),'unique '+name);
        plans.add(geometry);
      }
    }
  }
});

test('walk across each Amar floor and use its signature fixture with E',()=>{
  const targets=['visitor','meeting','arm','tray','island','prism','slides','model','roof-seat','locate'];
  const expected=[/badge.*Checked in/,/Room 102/,/robot.*Off/,/thali/,/desk lights.*Off/,/prism.*Off/,/projection.*Off/,/model.*Off/,/Seated/,/blue car.*On/];
  const room=enterRoom(amar);
  for(const [i,target] of targets.entries()){
    room.goTo(i);
    walk(room,plan(amar,i),target);
    assert.match(room.interact(),expected[i]);
    if(target==='roof-seat'){
      assert.equal(room.player.seated,true);
      assert.match(room.interact(),/feet/);
      assert.equal(room.player.seated,false);
    }
  }
  room.goTo(2);walk(room,plan(amar,2),'arm');
  assert.match(room.interact(),/robot.*On/);
  room.goTo(0);walk(room,plan(amar,0),'visitor');assert.match(room.interact(),/Checked out/);
  room.goTo(3);walk(room,plan(amar,3),'carrom');
  assert.match(room.interact(),/scattered/);assert.match(room.interact(),/reset/);
  const separate=enterRoom(amar);separate.goTo(2);walk(separate,plan(amar,2),'arm');
  assert.match(separate.interact(),/robot.*Off/);
});

test('both the parking lift and sloped exit connect back to street level',()=>{
  const room=enterRoom(amar),garage=plan(amar,9);
  room.goTo(9);
  assert.match(room.interact(),/G · Reception/);
  room.goTo(9);
  for(let y=1.35;y<5.9;y+=.15)assert.ok(canStand(garage,9.94,y));
  assert.equal(rampHeight(10,6),0);
  assert.ok(rampHeight(10,4)>0&&rampHeight(10,4)<rampHeight(10,2));
  assert.equal(rampHeight(6,1),0);
  walk(room,garage,'ramp');
  assert.match(room.prompt,/ramp.*Baner/);
  assert.equal(room.interact(),'exit');
});

test('nearby offices open their own visitor areas, workrooms and monitoring deck',()=>{
  for(const [id,site,targets] of [
    ['bizbay','Film & sound studio',['reel','lighting']],
    ['imperia','Furniture showroom',['lamp','board']],
    ['cpcb','Air monitoring lab',['trend','cleanAir','weather']]
  ]){
    const stop=stops.find(s=>s.id===id);
    assert.ok(stop,id);
    const room=enterRoom(stop,null,map);
    assert.equal(room.floors,targets.length);
    assert.ok(room.destinations[1].includes(site));
    assert.equal(room.interact(),'exit');
    for(const [i,target] of targets.entries()){
      room.goTo(i);
      const scene=plan(stop,i);
      walk(room,scene,target);
      assert.match(room.interact(),/Off$/);
      assert.match(room.interact(),/On$/);
      if(i===2){
        walk(room,scene,'gauge');assert.match(room.interact(),/water/);
        walk(room,scene,'panorama');assert.match(room.interact(),/tap/);
      }
    }
    assert.match(room.nextFloor(),/G ·/);
  }
});

test('the lookout projects actual neighbouring blocks, the terrain and each mapped road',()=>{
  const city=surroundings(map,amar);
  assert.equal(city.terrain,map.terrain);
  assert.ok(city.roads.length>0);
  assert.ok(!city.buildings.some(({b})=>b.id===amar.key));
  const west=projectCity(city,512,276,6,true),east=projectCity(city,512,276,2,true);
  const bay=west.towers.find(({b})=>b.name==='Baner Biz Bay');
  assert.ok(bay);
  assert.ok(!east.towers.some(({b})=>b.id===bay.b.id));
  assert.equal(bay.roof.length,bay.b.poly.length);
  assert.ok(bay.feet.every((foot,i)=>foot[1]>bay.roof[i][1]));
  assert.equal(Math.round(bay.distance),77);
  for(let index=0;index<8;index++){
    const view=projectCity(city,220,375,index,true);
    assert.ok(view.towers.length>0);
    assert.ok(view.towers.every(block=>block.roof.flat().every(Number.isFinite)));
  }
});

test('a telescope pans without moving the character and resets when taking the lift',()=>{
  const room=enterRoom(amar,null,map);
  room.goTo(8);walk(room,plan(amar,8),'panorama');
  assert.match(room.interact(),/tap/);
  const player=room.player;
  room.tick(.1,1,-1);room.tap(.04,.5);room.tap(.97,.5);
  assert.deepEqual(room.player,player);
  assert.match(room.prompt,/Back to terrace/);
  room.tap(.5,.5);
  assert.match(room.prompt,/Look over Baner/);
  room.interact();room.goTo(9);
  assert.match(room.prompt,/Lift/);
  assert.equal(room.floor,9);
});

test('each rooftop restaurant serves its own dish, has a working light switch, a seat and a lookout',()=>{
  const dishes=new Set();
  for(const stop of stops.filter(s=>s.kind==='cafe')){
    const room=enterRoom(stop,null,map),scene=plan(stop,2);
    assert.ok(scene.items.some(item=>item[5]==='terrace-lanterns'));
    room.goTo(2);
    walk(room,scene,'roof-meal');
    const order=room.interact();
    assert.match(order,/corner table/);
    assert.match(room.interact(),/^Welcome back!/);
    dishes.add(order);
    walk(room,scene,'terrace-lanterns');assert.match(room.interact(),/On$/);assert.match(room.interact(),/Off$/);
    walk(room,scene,'corner-seat');assert.match(room.interact(),/Seated/);room.interact();
    walk(room,scene,'panorama');assert.match(room.interact(),/tap/);
  }
  assert.equal(dishes.size,stops.filter(s=>s.kind==='cafe').length);
});
