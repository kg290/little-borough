import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStops,placesForMap,prepareDiningBlock,entryAt,streetName} from '../dist/baner-world.js';
import {houseNumbers} from '../dist/baner-streetscape.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {createPaths} from '../dist/baner-path.js';
import {workBarriers,vendingBays} from '../dist/baner-neighborhood.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
prepareDiningBlock(map);
const stops=makeStops(map),amar=stops[0],places=placesForMap(map,stops);
const paths=createPaths({...map,barriers:[...perimeter,...workBarriers(map,perimeter).barriers,...vendingBays]});

test('the rear door and home can be reached from the original spawn and found on the map',()=>{
  assert.deepEqual(amar.approach,[-18,23.5]);
  const rear=places.find(p=>p.name==='Amar Paradigm · Rear entrance');
  const home=stops.find(p=>p.id==='crosswinds');
  assert.equal(home.kind,'home');
  assert.notEqual(home.key,stops.find(p=>p.id==='orchid').key);
  assert.deepEqual(home.approach,[39,-131]);
  assert.deepEqual(rear.approach,[21,-100]);
  assert.equal(entryAt(amar,rear.approach).side,'rear');
  assert.equal(entryAt(home,home.approach).id,'society');
  for(const [a,b] of [[amar.approach,rear.approach],[rear.approach,home.approach],[home.approach,amar.entrances[2]]]){
    for(const [start,end] of [[a,b],[b,a]]){
      const route=paths.route(start,end);
      assert.deepEqual(route.at(-1),end);
      let prev=start;
      for(const pt of route){assert.ok(paths.clear(prev,pt),prev+' to '+pt);prev=pt;}
    }
  }
});

test('all existing entrance locations keep their own return point and lobby side',()=>{
  const ids=new Set();
  for(const [i,coords] of amar.entrances.entries()){
    const gate=entryAt(amar,[coords[0]+.2,coords[1]-.3]);
    assert.equal(gate.side,['front','front','west','front','west','rear'][i]);
    assert.deepEqual(gate.approach,coords);
    assert.ok(!ids.has(gate.id));ids.add(gate.id);
    assert.ok(paths.canWalk(...gate.approach));
  }
  assert.equal(ids.size,6);
});

test('the address board and map agree, and the HUD keeps the unnamed lane local',()=>{
  const signs=houseNumbers(stops,places);
  const home=places.find(p=>p.id==='crosswinds');
  const studio=places.find(p=>p.name.includes('B-102'));
  assert.equal(home.address,'BNR 0248');
  assert.ok(signs.some(([,,code])=>code==='0248'));
  assert.equal(studio.address,'BNR 0208');
  assert.ok(paths.canWalk(...studio.approach));
  assert.match(streetName({},...home.approach),/Crosswinds/);
  assert.match(streetName({},...studio.approach),/Biz Bay/);
  assert.match(streetName({},21,-100),/Amar Paradigm/);
  assert.match(streetName({},33,-121),/Crosswinds/);
});
