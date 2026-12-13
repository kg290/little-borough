import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sites,sitePins,prepareSites} from '../dist/baner-sites.js';
import {prepareShrines} from '../dist/baner-shrines.js';
import {blockObstacles} from '../dist/baner-blocks.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {storeName} from '../dist/baner-street-walls.js';
import {prepareDiningBlock,makeStops,placesForMap,searchText,exterior,segment} from '../dist/baner-world.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
prepareShrines(map);
prepareSites(map);
const paths=createPaths({...map,barriers:perimeter}),stops=makeStops(map);
const buildings=new Map(map.buildings.map(b=>[b.id,b]));

test('each labelled unit selects the intended tenant and has an unobstructed arrival',()=>{
  const labels=new Map();
  for(const p of placesForMap(map,stops)){
    const key=searchText(p.name);
    if(!labels.has(key))labels.set(key,[]);
    labels.get(key).push(p.approach);
  }
  for(const [key,site] of Object.entries(sites)){
    const id=Number(key),building=buildings.get(id);
    assert.ok(building,site.name);
    const poly=exterior(building.poly);
    for(const [label,x,y,l=0,r=1,t=0,b=1,e=site.front] of site.doors||[]){
      assert.ok(l>=0&&l<r&&r<=1&&t>=0&&t<b&&b<=1&&poly[e],label);
      assert.equal(storeName(id,e,(l+r)/2,(t+b)/2),label,label);
      assert.deepEqual(labels.get(searchText(label)),[[x,y]],label);
      assert.ok(paths.canWalk(x,y),label);
      assert.ok(!blockObstacles.some(([u,v,k])=>Math.hypot(u-x,v-y)<k),label);
      // Some campus entrances are one forecourt away from the glass wall.
      assert.ok(segment(x,y,poly[e],poly[(e+1)%poly.length])[2]<16,label);
    }
  }
});

test('walking and taxi routes connect the new doors to Amar Paradigm in both directions',()=>{
  const cab=createCabRoutes(map,paths),origin=stops.find(p=>p.id==='amar').approach;
  for(const [label,,,end] of sitePins(map)){
    assert.deepEqual(paths.route(origin,end).at(-1),end,label);
    assert.deepEqual(paths.route(end,origin).at(-1),origin,label);
    assert.ok(cab(origin,end),label);
    assert.ok(cab(end,origin),label);
  }
});

test('new median sections, fences and planters keep existing street crossings open',()=>{
  const before=createPaths(map);
  for(const {poly,id} of map.roads)for(let i=1;i<poly.length;i++){
    const a=poly[i-1],b=poly[i];
    if(before.clear(a,b))assert.ok(paths.clear(a,b),'Crossing at road '+id+' segment '+i);
  }
});
