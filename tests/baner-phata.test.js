import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareSites,siteName} from '../dist/baner-sites.js';
import {phata} from '../dist/baner-phata.js';
import {phataGround,phataObstacles,phataVerge,phataWalls} from '../dist/baner-phata-street.js';
import {exterior,makeStops,placesForMap,prepareDiningBlock,searchText,segment} from '../dist/baner-world.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {storeName} from '../dist/baner-street-walls.js';
import {paintStreetWall} from '../dist/baner-buildings.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
prepareSites(map);
const stops=makeStops(map),places=placesForMap(map,stops);
const paths=createPaths({...map,barriers:perimeter});

test('the two sides of the station have distinct entrances under the same metro landmark',()=>{
  assert.equal(stops.filter(p=>p.id==='phata').length,1);
  assert.deepEqual(stops.find(p=>p.id==='phata').approach,[837,245]);
  for(const [id,edge,u,v,name] of [
    [359567590,0,.7,.92,'Apple Unicorn'],[359744083,2,.5,.75,'Allen Career Institute'],
    [359924563,0,.23,.49,'Pinkfit'],[359924563,0,.23,.82,'Monte Carlo'],
    [359924563,0,.7,.78,'Chitale Bandhu'],[359684132,2,.79,.78,'Kaka Halwai'],
    [359684080,0,.5,.65,'Durian'],[359684080,0,.5,.92,'State Bank of India'],
    [359684105,2,.83,.32,'Sammon Magnum Opus']
  ])assert.equal(storeName(id,edge,u,v),name,String(id));
});

test('door positions follow the correct return wall and select one place on the map',()=>{
  const parked=phataObstacles();
  for(const [key,site] of Object.entries(phata)){
    const id=Number(key),building=map.buildings.find(b=>b.id===id),poly=exterior(building.poly);
    for(const [name,x,y,l=0,r=1,t=0,b=1,i=site.front] of site.doors||[]){
      const matches=places.filter(p=>searchText(p.name)===searchText(name));
      assert.equal(matches.length,1,name);
      assert.equal(matches[0].key,id,name);
      assert.deepEqual(matches[0].approach,[x,y],name);
      assert.ok(!parked.some(([u,v,k])=>Math.hypot(x-u,y-v)<k),name);
      const [u,v]=poly[i],[a,d]=poly[(i+1)%poly.length];
      const [m,n,dist]=segment(x,y,[u,v],[a,d]);
      const fraction=Math.hypot(u-m,v-n)/Math.hypot(u-a,v-d);
      assert.ok(dist<3&&fraction>=l&&fraction<=r,name);
      assert.equal(siteName(id,i,(l+r)/2,(t+b)/2),name,name);
    }
  }
});

test('Shreeram’s four stepped bays, the two telecom shop walls and Signet’s corner remain independently selectable',()=>{
  for(const [id,edge,u,v,name] of [
    [359683998,2,.5,.7,'Shivanjali Super Market'],[359683998,4,.5,.7,'Priyanka Collection'],
    [359683998,6,.5,.7,'Krishna Medical and Surgical'],[359683998,8,.5,.7,'The Chef and Baker Store'],
    [359698608,9,.18,.59,'Xiaomi'],[359698608,9,.9,.59,'Dell Technologies'],
    [359698608,10,.15,.59,'Grace Optics'],[359698608,10,.55,.59,'New Poona Bakery'],
    [359698497,3,.6,.52,'Assimilate Technologies'],[359698497,3,.6,.71,'Simnan Natural Furniture'],
    [359698497,3,.6,.8,'Venus Traders'],[359698497,4,.25,.8,'Cap Aries Express']
  ])assert.equal(storeName(id,edge,u,v),name,name);
});

test('public approaches remain connected to Amar Paradigm on foot and by taxi',()=>{
  const cab=createCabRoutes(map,paths),origin=stops.find(p=>p.id==='amar').approach;
  for(const {doors=[]} of Object.values(phata))for(const [name,x,y] of doors){
    const dest=[x,y];
    assert.ok(paths.canWalk(x,y),name);
    assert.deepEqual(paths.route(origin,dest).at(-1),dest,name);
    const trip=cab(origin,dest);
    assert.deepEqual(trip?.dropoff.at(-1)??trip?.drive.at(-1),dest,name);
  }
});

test('the new stalls, planters and station forecourts keep travel lanes and footpaths clear',()=>{
  assert.ok(paths.canWalk(837,245));
  assert.ok(phataVerge(787,239)&&phataVerge(1110,290)&&!phataVerge(0,0));
  for(const [[x,y],[a,b]] of phataWalls)assert.ok(!paths.canWalk((x+a)/2,(y+b)/2));
  for(const [x,y] of phataObstacles())assert.ok(paths.canWalk(x,y),[x,y].join(','));
  const patches=[];
  const collect=(a,b,c,d)=>patches.push([a,b,c,d]);
  phataGround({left:0,right:680,top:0,bottom:520},collect,collect);
  assert.equal(patches.length,0);
  phataGround({left:700,right:1215,top:190,bottom:350},collect,collect);
  assert.ok(patches.length>80);
  assert.ok(patches.flat(2).every(Number.isFinite));
});

test('front and return walls of each site draw in daylight, dusk and at night',()=>{
  const labels=new Set();
  const g={save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},
    createLinearGradient(){return {addColorStop(){}};},
    fillRect(x,y,w,h){assert.ok(Number.isFinite(x+y+w+h)&&w>=0&&h>=0);},
    fillText(label,x,y){assert.ok(Number.isFinite(x+y));labels.add(label);}
  };
  for(const b of map.buildings.filter(b=>phata[b.id])){
    const poly=exterior(b.poly);
    for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];
      const w=Math.round(14*Math.hypot(x-u,y-v)),h=Math.round(14*b.height);
      for(const n of [0,.5,1])paintStreetWall(g,b,w,h,i===phata[b.id].front,true,n,i);
    }
  }
  for(const name of ['MANGO SWEETS','JUICE','ALLEN','Sleepwell','MONTE CARLO','चितळे बंधू','KAKA HALWAI',
    'JOCKEY','DURIAN','MAGNUM','मुथूट फायनान्स  MUTHOOT FINANCE','S. P. STATIONERS','The Laptop Care','SIMNAN'])
    assert.ok(labels.has(name),name);
});
