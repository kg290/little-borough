import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));

// A large bounding radius alone can still leave the eastern bridge or southern
// hill outside the playable area. Check the rounded PMC extrema and old disk.
test('the Baner perimeter contains the municipal extremes and the original playable disk',()=>{
  assert.ok(map.boundary?.length>=4);
  for(let i=0;i<map.boundary.length;i++){
    const [x,y]=map.boundary[i],[u,v]=map.boundary[(i+1)%map.boundary.length];
    const d=(a,b)=>((u-x)*(b-y)-(v-y)*(a-x))/Math.hypot(u-x,v-y);
    assert.ok(d(0,0)>=2000);
    for(const p of [[-877,1358],[-725,-366],[-434,2494],[3489,1686],[3187,-330],...map.boundary])
      assert.ok(d(...p)>=-.01,'perimeter excludes '+p);
    assert.ok(Math.hypot(x,y)<=map.radius);
  }
});

test('the extended district has real roads and buildings through the east and south',()=>{
  const named=(group,name,x,y,r)=>map[group].some(e=>e.name===name&&
    (e.poly||[[e.x,e.y]]).some(([a,b])=>Math.hypot(x-a,y-b)<r));
  assert.ok(named('buildings','Pride Purple Accord',2705,1228,80));
  assert.ok(named('buildings','Shreeram Palace',890,250,60));
  assert.ok(named('places','Pallod Farms',2573,843,10));
  assert.ok(named('roads','Baner-Pashan Link Road',2020,2000,100));
  assert.ok(named('roads','Gopal Hari Deshmukh Marg',3300,1500,180));
  for(const group of ['roads','buildings','places','areas'])
    assert.equal(new Set(map[group].map(e=>e.id)).size,map[group].length,group);
});
