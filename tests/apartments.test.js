import test from 'node:test';
import assert from 'node:assert/strict';
import {street} from '../dist/street-art.js';
import {privateBuildings,privateRooms,sideDoors} from '../dist/apartments.js';
import {expansion} from '../dist/districts.js';
import {canStand,routeTo,findFeature} from '../dist/world.js';
import {floorsFor,liftRoute} from '../dist/elevators.js';

test('all playable side streets have working doors and a clear return step',()=>{
  const [x,y]=street.spawn;
  const [l,t,r,b]=street.bounds;
  assert.equal(privateBuildings.length,expansion.props.filter(o=>o.kind==='yardhouse'&&o.x>=l&&o.x<r&&o.y>=t&&o.y<b).length);
  const addresses=new Set();
  for(const door of sideDoors){
    const floor=privateRooms[door.target];
    assert.ok(!addresses.has(floor.name),floor.name);
    addresses.add(floor.name);
    assert.ok(routeTo(street,{x,y},[door.x,door.y]),door.label);
    assert.ok(canStand(street,door.x,door.y+.18),door.label);
    assert.equal(findFeature(street,{...door,fx:0,fy:-1},street.features.concat(sideDoors)).id,door.id);
  }
});

test('new outer blocks extend the island without changing saved addresses',()=>{
  assert.equal(street.bounds[2]-street.bounds[0],190);
  for(const [id,name] of [['yard-0','Thyme Cottage'],['yard-20','Holly Cottage'],['yard-30','Brick Kiln']]){
    assert.equal(privateBuildings.find(b=>b.id===id).name,name);
  }
  for(const isNew of [p=>p.x< -44,p=>p.x>=82]){
    assert.deepEqual(privateBuildings.filter(isNew).map(b=>b.type).sort(),[0,1,1,2]);
  }
  const [a,b]=['green-bandstand','point-light'].map(id=>street.features.find(f=>f.id===id));
  assert.ok(routeTo(street,a,[b.x,b.y]));
});

test('secondary buildings have connected floors and distinct home layouts',()=>{
  const layouts=new Set();
  let home=0;
  for(const house of privateBuildings){
    const [hall,upstairs]=floorsFor(privateRooms,privateRooms[house.id]);
    assert.ok(liftRoute(hall,upstairs)&&liftRoute(upstairs,hall));
    assert.ok(hall.features.find(f=>f.action==='exit'));
    if(house.type===1){
      assert.equal(house.x+house.w/2,expansion.houses[home++].x);
      const key=JSON.stringify([hall.wingGoods,upstairs.wingGoods]);
      assert.ok(!layouts.has(key),house.name);
      layouts.add(key);
    }
    for(const room of [hall,upstairs]){
      const [x,y]=room.spawn;
      for(const f of room.features){
        assert.ok(routeTo(room,{x,y},[f.x,f.y]),room.name+' '+f.id);
        assert.equal(findFeature(room,{...f,fx:0,fy:1},room.features).id,f.id);
      }
    }
  }
});
