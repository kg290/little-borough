import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStops,placesForMap,prepareDiningBlock,nearestDining} from '../dist/baner-world.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {metroPiers} from '../dist/baner-roads.js';
import {storeName} from '../dist/baner-street-walls.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const stops=makeStops(map),places=placesForMap(map,stops);
const paths=createPaths({...map,barriers:perimeter});
const restaurants=places.filter(p=>p.menu);
test('the metro span clears the six shops, with one shared pair of supports',()=>{
  const piers=metroPiers(map.roads.find(r=>r.id===1481571381)).filter(([x,y])=>x>630&&x<670&&y>220);
  assert.equal(piers.length,2);
  assert.ok(piers[0][0]>658.2&&piers[1][0]<638.8);
  assert.ok(Math.abs(Math.hypot(piers[0][0]-piers[1][0],piers[0][1]-piers[1][1])-27)<.3);
});
const emirus=map.buildings.find(b=>b.id===652379167);
test('preparing the district twice keeps the same entrances and local building IDs',()=>{
  const copy=structuredClone(map);
  prepareDiningBlock(copy);
  assert.deepEqual(copy.buildings.filter(b=>b.id<0).map(b=>b.id),[-190,-611]);
  assert.deepEqual(copy.buildings.find(b=>b.id===emirus.id).poly,emirus.poly);
  assert.deepEqual(placesForMap(copy,makeStops(copy)),places);
});
test('the Emirus podium leaves a connected restaurant forecourt clear of the road',()=>{
  assert.deepEqual(emirus.poly.slice(0,2),[[-26,-128],[-26,-167]]);
  assert.ok(paths.clear([-21,-129],[-21,-166]));
  const row=restaurants.filter(p=>p.key===emirus.id).sort((a,b)=>b.y-a.y);
  assert.deepEqual(row.map(p=>p.name),['Irani Cafe','Baokin','Yana Sizzlers & Wok','1BHK Superbar']);
  for(const p of row)assert.ok(paths.clear([-10,p.y],p.approach),p.name);
  assert.ok(!places.some(p=>/The Poona Canteen|Elora Artisan|No Strings Attached|Chahachi Tallaf/i.test(p.name)));
});
test('breakfast keeps its save key and arrives outside shop six at Krushnai',()=>{
  const agastya=stops.find(p=>p.id==='chai');
  assert.match(agastya.name,/Agastya/);
  assert.equal(agastya.key,359567485);
  assert.ok(agastya.approach[0]>655&&agastya.approach[1]>218.5);
  assert.equal(agastya.menu[0][1],'misal');
});
test('the closest visible entrance wins and every menu can be reached on foot and by taxi',()=>{
  const cab=createCabRoutes(map,paths),start=stops[0].approach;
  assert.equal(restaurants.length,13);
  for(const p of restaurants){
    assert.equal(nearestDining(restaurants,p.approach,paths),p,p.name);
    assert.equal(nearestDining(restaurants,p.approach,{clear:()=>false}),undefined);
    assert.ok(paths.canWalk(...p.approach),p.name);
    assert.deepEqual(paths.route(start,p.approach).at(-1),p.approach,p.name);
    assert.ok(cab(start,p.approach)&&cab(p.approach,start),p.name);
  }
});
test('the two entrances next to Crompton select different menus from their visible signs',()=>{
  for(const [u,kind] of [[.25,'biryani'],[.75,'bati']]){
    const name=storeName(-611,0,u,.26);
    const entry=restaurants.find(p=>p.name===name);
    assert.equal(entry.menu[0][1],kind);
    assert.ok(Math.abs(entry.approach[0]-(618.6-12.2*u))<.01);
  }
});
