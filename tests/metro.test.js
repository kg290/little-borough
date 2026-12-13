import test from 'node:test';
import assert from 'node:assert/strict';
import {metroScenes,metroEntrances,metroSolids,metroFeatures,useMetro,stepMetro,restoreMetro} from '../dist/metro.js';
import {street} from '../dist/street-art.js';
import {sideDoors} from '../dist/apartments.js';
import {canStand,findFeature,routeTo} from '../dist/world.js';

const stops=Object.values(metroScenes);
function player([x,y]){return {x,y,fx:0,fy:-1};}

test('all station entrances fit the pavement and have clear street return paths',()=>{
  const area={...street,features:street.features.concat(sideDoors,metroEntrances)};
  assert.equal(stops.length,3);
  assert.equal(new Set(metroEntrances.map(f=>f.target)).size,3);
  for(const stair of metroSolids){
    assert.ok(street.solids.includes(stair));
    const [l,t,r,b]=stair;
    for(const [x,y,X,Y] of [...street.solids,...street.rideZones].filter(s=>s!==stair))assert.ok(r<=x||l>=X||b<=y||t>=Y);
  }
  for(const entry of metroEntrances){
    const room=metroScenes[entry.target];
    const exit=room.features.find(f=>f.action==='travel');
    assert.ok(canStand(room,...entry.landing));
    assert.equal(exit.target,'court');
    assert.equal(findFeature(area,player(exit.landing)).id,entry.id);
    assert.ok(routeTo(area,player(area.spawn),[entry.x,entry.y]));
  }
  for(const f of area.features)assert.ok(canStand(area,f.x,f.y),f.id);
});

test('each station offers two distinct trains with a clear walk to the street and back',()=>{
  for(const room of stops){
    const metro=restoreMetro(null,room.id);
    const features=metroFeatures({scene:room.id,metro});
    for(const f of features){
      assert.ok(routeTo(room,player(room.spawn),[f.x,f.y]),f.id);
      assert.equal(findFeature(room,player([f.x,f.y]),features).id,f.id);
    }
    const platforms=features.filter(f=>f.action==='metro');
    assert.equal(platforms.length,2);
    const visited=new Set([room.id]);
    for(const f of platforms){
      const state={scene:room.id,metro,player:player([f.x,f.y])};
      assert.ok(useMetro(state,f));
      assert.ok(state.metro.riding);
      assert.equal(metroFeatures(state).length,0);
      assert.ok(!stepMetro(state,.5));
      const saved=JSON.parse(JSON.stringify(state.metro));
      assert.equal(restoreMetro(saved,'court').riding,false);
      state.metro=restoreMetro(saved,state.scene);
      assert.equal(state.metro.elapsed,.5);
      const trip=stepMetro(state,5);
      assert.equal(trip.action,'travel');
      assert.ok(!state.metro.riding);
      assert.ok(!stepMetro(state,1));
      visited.add(trip.target);
      const dest=metroScenes[trip.target],exit=dest.features.find(p=>p.action==='travel');
      assert.ok(canStand(dest,...trip.landing));
      assert.ok(routeTo(dest,player(trip.landing),[exit.x,exit.y]));
    }
    assert.equal(visited.size,stops.length);
  }
});

test('a train cannot leave from a bad save or an unrelated interaction',()=>{
  const room=stops[0],f=room.features.find(o=>o.action==='metro');
  const state={scene:room.id,metro:restoreMetro(null,room.id),player:player(room.spawn),reduced:true};
  useMetro(state,f);
  assert.equal(state.metro.riding,false);
  state.player=player([f.x,f.y]);
  useMetro(state,f);
  for(const patch of [{elapsed:Infinity},{elapsed:-2},{from:'court'},{target:room.id},{target:'constructor'}]){
    assert.equal(restoreMetro({...state.metro,...patch},room.id).riding,false);
  }
  const first=state.metro.target;
  useMetro(state,room.features.find(p=>p.action==='metro'&&p!==f));
  assert.equal(stepMetro(state,.7).target,first);
});
