import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {streamEnds} from '../dist/baner-flow-joins.js';
import {streetTemplate} from '../dist/baner-life.js';
import {createTraffic} from '../dist/baner-flow.js';

const {roads,places}=JSON.parse(readFileSync('dist/baner.json'));
const ends=streamEnds(roads),way=id=>roads.find(r=>r.id===id);

test('both bypass carriageways remain continuous through the ramps, deck and short diversions',()=>{
  const trunk=roads.filter(r=>r.kind==='trunk'),seen=new Set();
  const starts=trunk.filter(r=>!ends(r).previous);
  assert.equal(starts.length,2);
  for(let road of starts){
    while(road){
      assert.ok(!seen.has(road),'a through lane must never loop back');
      seen.add(road);
      const {start,end,next}=ends(road);
      assert.equal(start+end,0);
      if(next){
        assert.deepEqual(road.poly.at(-1),next.poly[0]);
        assert.equal(ends(next).previous,road);
      }
      road=next;
    }
  }
  assert.equal(seen.size,trunk.length);
  assert.equal(ends(way(1484133408)).next,way(52875679));
  assert.equal(ends(way(52875679)).next,way(1494628498));
});

test('High Street feeders clear both Baner carriageways and the connector cannot spawn its own queue',()=>{
  const link=way(250171794),{start,end}=ends(link);
  assert.ok(streetTemplate(link).length-start-end<=16);
  assert.ok(ends(way(327073033)).end>=17);
  assert.ok(ends(way(345742762)).end>=9);
  assert.ok(ends(way(345742763)).start>=9);
  assert.ok(ends(way(944756614)).start>=9);
  assert.ok(ends(way(173392993)).end>=9);
  assert.ok(ends(way(944756385)).start>=9);
});

test('Amar turns, work-zone approaches and the stopping distance to every platform stay intact',()=>{
  for(const id of [239844585,250162145,103404832,473560019]){
    const {start,end,next,previous}=ends(way(id));
    assert.equal(start+end,0);
    assert.ok(!next&&!previous);
  }
  for(const id of [250171867,473559904,473562426])assert.equal(ends(way(id)).start,9);
  for(const stop of createTraffic(roads,streetTemplate,places).stops){
    if(!stop.roadId)continue;
    const r=way(stop.roadId),{start,end}=ends(r);
    assert.ok(stop.station-start>17,'inlet at '+stop.name);
    assert.ok(streetTemplate(r).length-end>stop.station-5,'outlet at '+stop.name);
  }
});

test('an unshared road endpoint inside a crossing is trimmed, a parallel road and private drive are not crossings',()=>{
  const main={id:1,kind:'primary',width:9,oneway:true,poly:[[-100,0],[100,0]]};
  const spur={id:2,kind:'tertiary',width:8,oneway:true,poly:[[10,1],[10,70]]};
  const parallel={...spur,id:3,poly:[[-40,3],[-10,3]]};
  const drive={...main,id:4,access:'private',poly:[[-100,70],[100,70]]};
  const lookup=streamEnds([main,spur,parallel,drive]);
  assert.ok(lookup(spur).start>=9);
  assert.equal(lookup(spur).end,0);
  assert.equal(lookup(parallel).start,0);
  assert.equal(lookup(main).end,0);
});

test('the flyover leaves the road below open and an ambiguous bypass join never creates a U-turn',()=>{
  const deck=way(52875679);
  const [x,y]=streetTemplate(deck).at(50,0);
  const under={id:7,kind:'primary',width:9,oneway:true,poly:[[x,y],[x+80,y]]};
  assert.equal(streamEnds([under,deck])(under).start,0);
  const back={...deck,id:8,poly:[deck.poly.at(-1),deck.poly[0]]};
  assert.ok(!streamEnds([deck,back])(deck).next);
  const ramp=way(1494628498),branch={...ramp,id:9,poly:[ramp.poly[0],[-595,-202]]};
  const lookup=streamEnds([deck,ramp,branch]);
  assert.ok(!lookup(deck).next&&!lookup(ramp).previous&&!lookup(branch).previous);
});
