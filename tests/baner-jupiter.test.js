import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareSites,sites} from '../dist/baner-sites.js';
import {jupiter} from '../dist/baner-jupiter.js';
import {jupiterGround,jupiterObstacles,jupiterVerge,jupiterWalls} from '../dist/baner-jupiter-street.js';
import {makeStops,prepareDiningBlock,exterior,placesForMap,segment} from '../dist/baner-world.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {createPaths} from '../dist/baner-path.js';
import {storeName} from '../dist/baner-street-walls.js';
import {paintStreetWall} from '../dist/baner-buildings.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const hospital=map.buildings.find(b=>b.id===652021497);
const original=structuredClone(hospital);
prepareSites(map);
const buildings=new Map(map.buildings.map(b=>[b.id,b]));
const stops=makeStops(map),places=placesForMap(map,stops);
const paths=createPaths({...map,barriers:perimeter});

test('the patient entrance and White Bells stop keep their existing saved keys and interaction types',()=>{
  assert.deepEqual(hospital.poly,original.poly);
  assert.equal(hospital.height,original.height);
  assert.ok(buildings.get(1216938564).height<5);
  for(const [id,key,kind,x,y] of [['bakery',11276113478,'bakery',1559,162],['jupiter',652021497,'clinic',1525,58]]){
    const s=stops.find(p=>p.id===id);
    assert.deepEqual([s.key,s.kind,...s.approach],[key,kind,x,y]);
    assert.ok(paths.canWalk(x,y));
    assert.ok(!jupiterObstacles().some(([a,b,r])=>Math.hypot(x-a,y-b)<r));
    assert.deepEqual(places.filter(p=>p.name===s.name),[s]);
  }
  for(const id of Object.keys(jupiter))assert.equal(sites[id],jupiter[id]);
  for(const id of [1389624154,359919535,652021494])assert.ok(!jupiter[id]);
});

test('Kalamkar Corner turns east and the Old Baner–Balewadi Road shop bays face the street',()=>{
  const front=(id,edge,u,name)=>assert.equal(storeName(id,edge,u,.93),name);
  front(652021496,0,.86,'Darshan Tyres');
  front(1216938564,3,.57,'Hotel Swaraj');
  front(1216938564,6,.53,'Sampurn Satvik Misal');
  front(1216938564,9,.252,'Benne Cafe');
  front(1216938564,9,.96,"Pet's Life Line Clinic");
  front(1216938564,10,.38,'3M Car Care');
  front(359684008,5,.75,'SVC Co-Operative Bank');
  front(359684014,8,.18,'Anita Fashion');
  front(359684005,5,.82,'Swabhimani Dairy');
  front(359684163,3,.15,'Beyond Smile');
  front(359684163,3,.4,'Jalaram Plywood Corporation');
  front(359715159,3,.17,'Pooja Medical & General Stores');
  front(359715159,3,.63,'Poonam Super Shoppee');
});

test('Shivneri Park Road has independent food counters on each side of the junction',()=>{
  assert.equal(storeName(1389330225,3,.4,.17),'Drushya Productions & Studio');
  assert.equal(storeName(1389330225,3,.4,.34),'Four Fountains De-Stress Spa');
  assert.equal(storeName(-351,3,.37,.7),'Chai Street');
  assert.equal(storeName(-362,3,.17,.7),'The Belgian Waffle Company');
  assert.equal(storeName(-374,3,.61,.7),'The High Street Chaap');
  assert.equal(places.find(p=>p.name==='My Salon').key,1389330216);
  for(const [x,y] of [[346,-294.8],[355,-295.6],[367,-296.6],[377,-297.6]])assert.ok(paths.canWalk(x,y));
});

test('the gate, hospital loop and nearby roads remain clear of planters and forecourt props',()=>{
  assert.ok(jupiterVerge(1516,146)&&jupiterVerge(1117,-73)&&jupiterVerge(977,-556));
  assert.ok(!jupiterVerge(1113,159)&&!jupiterVerge(995,-367)&&!jupiterVerge(0,0));
  const occupied=jupiterObstacles();
  for(const [x,y] of occupied){
    assert.ok(paths.canWalk(x,y),x+','+y);
    for(const road of map.roads){
      if(!['primary','secondary','tertiary','residential','service'].includes(road.kind))continue;
      for(let i=1;i<road.poly.length;i++)
        assert.ok(segment(x,y,road.poly[i-1],road.poly[i])[2]>=road.width*.5,[road.id,x,y].join(','));
    }
  }
  for(const [[x,y],[u,v]] of jupiterWalls)assert.ok(!paths.canWalk((x+u)/2,(y+v)/2));
  const patches=[],collect=(...args)=>patches.push(...args.slice(0,4));
  jupiterGround({left:0,right:320,top:-540,bottom:96},collect,collect);
  assert.equal(patches.length,0);
  jupiterGround({left:920,right:1620,top:-600,bottom:250},collect,collect);
  assert.ok(patches.length>60&&patches.flat().every(Number.isFinite));
});

test('all faces render in both lighting states, including the slim corner facets',()=>{
  const labels=new Set();
  const g={save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},
    createLinearGradient(){return {addColorStop(){}};},
    fillRect(x,y,w,h){assert.ok(Number.isFinite(x+y+w+h)&&w>=0&&h>=0);},
    fillText(label,x,y){assert.ok(Number.isFinite(x+y));labels.add(label);}
  };
  for(const [id,site] of Object.entries(jupiter)){
    const b=buildings.get(Number(id)),poly=exterior(b.poly);
    for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];
      for(const n of [0,1])paintStreetWall(g,b,Math.round(7*Math.hypot(x-u,y-v)),Math.round(7*b.height),i===site.front,true,n,i);
    }
  }
  for(const word of ['Jupiter','सात्विक मिसळ','Continental','medoc','TOWNHOUSE OAK','SVC CO-OPERATIVE BANK LTD.',
    'POOJA MEDICAL','AAIJI MEDICO','JALARAM DECOR','FATCOOK'])assert.ok(labels.has(word),word);
});
