import test from 'node:test';
import assert from 'node:assert/strict';
import {street} from '../dist/street-art.js';
import {rooms} from '../dist/rooms.js';
import {canStand,routeTo,screenDirection,moveActor,findFeature} from '../dist/world.js';
import {localPeople} from '../dist/residents.js';
import {newBicycle,planRide} from '../dist/bicycle.js';
import {stationPoints,advanceWork} from '../dist/workstations.js';
import {floorsFor,liftRoute} from '../dist/elevators.js';
import {westWings} from '../dist/indoor-west.js';
import {eastWings} from '../dist/indoor-east.js';
import {centralInteriors} from '../dist/central-interiors.js';
import {upperFloors} from '../dist/upper-floors.js';

test('every building has compact connected elevator floors and a complete work cycle',()=>{
  for(const door of street.features.filter(f=>f.action==='enter')){
    const floors=floorsFor(rooms,rooms[door.target]);assert.ok(floors.length>=2,door.target);
    assert.deepEqual(floors.map(r=>r.floor),floors.map((_,i)=>i));
    for(const room of floors){
      const [x,y,r,b]=room.bounds;assert.ok(r-x<=13.5&&b-y<=12.5,room.id+' must stay compact');
      const lift=room.features.find(f=>f.action==='lift');assert.ok(lift,room.id);
      for(const other of floors.filter(o=>o!==room)){
        const ride=liftRoute(room,other);assert.equal(ride.target,other);
        assert.ok(canStand(other,...ride.landing));
        assert.ok(routeTo(room,{x:room.spawn[0],y:room.spawn[1]},[lift.x,lift.y]));
      }
      assert.equal(liftRoute(room,room),null);
    }
    assert.equal(liftRoute(floors[0],Object.values(rooms).find(r=>r.buildingId!==floors[0].buildingId)),null);
    let work={};const stops=new Set();
    for(let stage=0;stage<3;stage++){
      const room=floors.find(r=>stationPoints(r,work).length);assert.ok(room,door.target+' stage '+stage);
      const at=room.liftLanding,[f]=stationPoints(room,work);
      assert.equal(f?.index,stage,room.id);
      assert.ok(routeTo(room,{x:at[0],y:at[1]},[f.x,f.y]),room.id+' '+f.label);
      stops.add(room.id);
      const prompt=findFeature(room,{x:f.x,y:f.y,fx:0,fy:1},room.features.concat(f));
      assert.equal(prompt.id,f.id,room.id+' '+f.label);
      assert.ok(advanceWork(room,work,f));assert.equal(work[room.buildingId],stage+1);
      work=JSON.parse(JSON.stringify(work));
    }
    assert.equal(stops.size,3);assert.ok(floors.some(r=>stationPoints(r,work)[0]?.index===0));
  }
});

test('every marked interaction is reachable from its scene entrance',()=>{
  for(const scene of [street,...Object.values(rooms)]){
    const [x,y]=scene.spawn;
    assert.ok(canStand(scene,x,y),scene.id+' spawn');
    for(const f of scene.features){
      assert.ok(routeTo(scene,{x,y},[f.x,f.y]),scene.id+'/'+f.id);
      if(f.action==='enter')assert.ok(rooms[f.target]?.features.some(exit=>exit.action==='exit'));
    }
  }
});
test('diagonal input preserves speed and physics stop at a solid base',()=>{
  for(const dir of [[1,0],[1,1],[0,1]])assert.ok(Math.abs(Math.hypot(...screenDirection(...dir))-1)<1e-9);
  const area={bounds:[0,0,6,6],solids:[[2,1,3,4]]};
  const p={x:1.7,y:2};
  moveActor(p,.2,.12,(x,y)=>canStand(area,x,y));
  assert.equal(p.x,1.7);assert.equal(p.y,2.12);
});

test('the compact floors retain their authored machines and unobstructed interaction prompts',()=>{
  for(const room of Object.values(rooms)){
    for(const feature of room.features){
      const player={x:feature.x,y:feature.y,fx:0,fy:1};
      assert.equal(findFeature(room,player,room.features)?.id,feature.id,room.id+'/'+feature.id);
    }
    if(room.floor!==0)continue;
    const wings=centralInteriors[room.id]?.rooms||westWings[room.id]||eastWings[room.id];
    const catalogs=[...wings,...(upperFloors[room.id+'Upper']?.rooms||[])];
    const actual=floorsFor(rooms,room);
    for(const catalog of catalogs){
      for(const expected of catalog.features.filter(f=>f.action==='toggle')){
        const floor=actual.find(f=>f.features.some(q=>q.id===expected.id&&q.action==='toggle'));
        assert.ok(floor?.wingGoods.some(g=>g[5]===expected.id),room.id+'/'+expected.id);
      }
    }
  }
});

test('every street door and interior staircase has a walkable return landing',()=>{
  for(const door of street.features.filter(f=>f.action==='enter')){
    assert.ok(canStand(street,door.x,door.y+.18),door.id);
    const room=rooms[door.target];
    for(const area of room.areas){
      assert.ok(room.features.some(f=>f.x>=area.bounds[0]&&f.y>=area.bounds[1]&&f.x<=area.bounds[2]&&f.y<=area.bounds[3]),room.id+'/'+area.name);
    }
    for(const stair of room.features.filter(f=>f.action==='stairs')){
      const upper=rooms[stair.target];
      const back=upper.features.find(f=>f.id===stair.targetPortal&&f.target===room.id);
      assert.equal(back?.targetPortal,stair.id);assert.ok(canStand(upper,back.x,back.y));
    }
  }
});

test('staff on the press floor can be approached and spoken to along their route',()=>{
  const scene=rooms.gazette;
  for(const t of [0,3,8,14,24]){
    const [person]=localPeople(scene,{player:{x:scene.spawn[0],y:scene.spawn[1]},t});
    assert.ok(person);assert.ok(canStand(scene,person.x,person.y));
    const actor={x:person.x,y:person.y,fx:0,fy:1};
    assert.equal(findFeature(scene,actor,[person]),person);
  }
});

test('continuous cycling routes connect the original rack, market, station and avenue',()=>{
  const bike=newBicycle();
  for(const goal of [[-17.4,10.36],[6.6,27.48],[67.4,9.65],[67.4,29.15]]){
    const route=planRide(street,bike,goal);assert.deepEqual(route?.at(-1),goal);
  }
});
