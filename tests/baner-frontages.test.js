import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {exterior,indexWorld,placesForMap,makeStops,prepareDiningBlock,distance} from '../dist/baner-world.js';
import {prepareSites} from '../dist/baner-sites.js';
import {prepareShrines} from '../dist/baner-shrines.js';
import {assignShopfronts,paintStreetWall} from '../dist/baner-buildings.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {prepareInfill} from '../dist/baner-neighbour-infill.js';
import {prepareVeerbhadra} from '../dist/baner-neighbour-veerbhadra.js';
import {prepareWorks} from '../dist/baner-neighbour-works.js';

function setup(){
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  prepareDiningBlock(map);prepareShrines(map);prepareSites(map);prepareInfill(map);prepareVeerbhadra(map);prepareWorks(map);
  const grid=indexWorld(map);
  assignShopfronts(map,grid);
  const places=placesForMap(map,makeStops(map));
  prepareFrontages(map,grid,places);
  return map;
}
const map=setup();
const byId=id=>map.buildings.find(b=>b.id===id);
const amar=map.buildings.find(b=>b.landmark==='amar');
const range=b=>Math.hypot(b.x-amar.x,b.y-amar.y);
const enhanced=map.buildings.filter(b=>b.frontages);

test('detailed neighbourhood covers every ordinary building on all sides of Amar without changing the rest of Pune',()=>{
  assert.ok(enhanced.length>=820);
  assert.equal(amar.frontages,undefined);
  const inside=map.buildings.filter(b=>b!==amar&&range(b)<=300);
  assert.ok(inside.length>=215);
  assert.ok(inside.filter(b=>b.worksite).length>=9);
  for(const b of inside)assert.ok(b.frontages||b.worksite,b.id);
  for(const b of enhanced)assert.ok(range(b)<=700,b.id);
  for(const [dx,dy] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
    const sides=inside.filter(b=>!b.worksite&&(b.x-amar.x)*dx>0&&(b.y-amar.y)*dy>0);
    assert.ok(new Set(sides.map(b=>b.frontages[0].style)).size>=4);
  }
});

test('utility structures keep their own elevations, and High Street has illuminated bilingual platform signs',()=>{
  const signs=[];
  const ctx=new Proxy({fillText:name=>signs.push(name),fillRect:(...a)=>assert.ok(a.every(Number.isFinite)),
    createLinearGradient:()=>({addColorStop(){}})},{get:(c,k)=>c[k]??(()=>{})});
  const special=map.buildings.filter(b=>b!==amar&&!b.frontages&&!b.worksite&&range(b)<=700);
  assert.deepEqual(special.map(b=>b.id).sort(),[1019373497,709201552,709201553,1122248435,1122242501,1481769133].sort());
  for(const b of special){
    const poly=exterior(b.poly);
    for(let i=0;i<poly.length;i++)for(const hour of [0,1]){
      const w=Math.round(8*distance(poly[i],poly[(i+1)%poly.length]));
      paintStreetWall(ctx,b,w,Math.round(8*b.height),false,true,hour,i);
    }
  }
  assert.ok(signs.some(n=>n.includes('बालेवाडी')));
  assert.ok(signs.some(n=>n.includes('BALEWADI HIGH STREET')));
  assert.ok(signs.some(n=>n.includes('SECURITY')));
});

test('entrances, floor counts and signs stay on physical walls as the camera turns',()=>{
  for(const b of enhanced){
    const poly=exterior(b.poly);
    assert.equal(poly.length,b.frontages.length);
    assert.equal(b.frontages.filter(p=>p.main).length,1,b.id);
    for(const [edge,p] of b.frontages.entries()){
      assert.equal(p.edge,edge);
      assert.equal(p.span,distance(poly[edge],poly[(edge+1)%poly.length]));
      assert.ok(p.door>0&&p.door<1);
      assert.ok(Number.isInteger(p.floors)&&p.floors>=1);
      assert.deepEqual(p.shops,(b.shopRows?.[edge]||[]).map(q=>q.place));
    }
  }
  assert.equal(byId(668673535).frontages.flatMap(p=>p.shops).length,16);
  for(const id of [1379102888,652379168,359770208,359770248,359931898,654020977]){
    assert.equal(byId(id).frontages[0].custom,true,id);
  }
  assert.equal(byId(359719218).frontages[0].style,'campus');
  assert.equal(byId(359809155).frontages[0].style,'hotel');
  assert.equal(byId(359719149).frontages[0].home,true);
  assert.equal(byId(359719207).frontages[0].home,false);
  assert.equal(byId(359567637).frontages[0].name,'Tarangan');
  assert.equal(byId(1389359455).frontages[0].style,'clinic');
  assert.equal(byId(1389359455).frontages[0].name,'Dr Naidu Hospital');
  assert.equal(byId(1112455654).frontages[6].style,'walkup');
  assert.equal(byId(359924538).frontages[4].name,'Shroff Supriya Classic');
  assert.equal(byId(359567761).frontages[0].style,'walkup');
});

test('a rear lane gets a door facing the street, even on reversed input rings',()=>{
  for(const flip of [false,true]){
    const poly=[[2,1],[14,1],[14,12],[2,12]];
    const b={id:4,kind:'yes',height:8,x:8,y:6,poly:flip?poly.reverse():poly};
    const map={buildings:[{...amar,x:8,y:20,poly:[[0,19],[13,19],[13,29],[0,29]]},b],
      areas:[],roads:[{poly:[[-10,-6],[20,-6]],kind:'residential',width:5}]};
    prepareFrontages(map,indexWorld(map),[]);
    const i=b.frontages.findIndex(p=>p.main),points=exterior(b.poly);
    assert.equal(points[i][1],1);assert.equal(points[(i+1)%4][1],1);
  }
});
