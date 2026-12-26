import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareSites,sites} from '../dist/baner-sites.js';
import {exterior,makeStops,placesForMap,prepareDiningBlock,searchText,segment} from '../dist/baner-world.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {storeName} from '../dist/baner-street-walls.js';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {north} from '../dist/baner-north.js';
import {northGround,northObstacles,northVerge,northWalls} from '../dist/baner-north-street.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const before=new Map(map.buildings.map(b=>[b.id,b.height]));
prepareSites(map);
const stops=makeStops(map),places=placesForMap(map,stops);
const paths=createPaths({...map,barriers:perimeter});
const building=id=>map.buildings.find(b=>b.id===Number(id));

test('the office campuses frame High Street without moving the existing shops or travel stops',()=>{
  assert.equal(north[668673535],undefined);
  assert.equal(building(668673535).height,before.get(668673535));
  for(const [key,x,y] of [['highstreet',304,-395],['siemens',304,-286],['museum',-101,-785]]){
    assert.deepEqual(stops.find(s=>s.id===key).approach,[x,y]);
    assert.ok(paths.canWalk(x,y),key);
    assert.ok(!northObstacles().some(([u,v,r])=>Math.hypot(u-x,v-y)<r),key);
  }
  for(const id of Object.keys(north)){
    const b=building(id);
    assert.ok(b&&sites[id]===north[id],id);
    if(b.measured)assert.equal(b.height,before.get(b.id),id);
  }
  assert.ok(building(709201557).height<11);
  for(const id of [1122230464,1122230465,1122230466])assert.ok(north[id]&&building(id).height>=30);
});

test('Park Grandeur runs north to south opposite the east return of Panchshil',()=>{
  for(const [u,name] of [[.03,'Lenskart Balewadi'],[.11,'Hippie @ Heart'],[.34,'Tales and Spirits'],
    [.48,'Subway Balewadi'],[.54,'Lakmé Salon Balewadi'],[.75,'MyFroyoLand'],[.82,'ICICI Bank Park Grandeur'],
    [.92,'Independence Brewing Co.']])assert.equal(storeName(709201557,3,u,.5),name);
  assert.equal(storeName(1013273698,4,.72,.96),'Taco Bell');
  assert.equal(storeName(1013273698,9,.32,.96),'Bharat Bhavan');
  assert.equal(storeName(1013273698,7,.36,.96),'PizzaExpress');
  assert.equal(storeName(1013273698,4,.32,.32),'Panchshil Business Park West');
});

test('One West has an office lobby and two separate first-floor venues',()=>{
  assert.equal(building(1389359453).height,13*3.25);
  assert.equal(storeName(1389359453,0,.45,.95),'One West');
  assert.equal(storeName(1389359453,0,.61,.86),'EatSure Food Court');
  assert.equal(storeName(1389359453,0,.84,.86),'We Idliwale Barroom');
});

test('each new pin selects the right bay, clear of obstacles and connected on foot and by cab',()=>{
  const cab=createCabRoutes(map,paths),origin=stops.find(p=>p.id==='amar').approach;
  const occupied=northObstacles();
  for(const [key,site] of Object.entries(north)){
    const id=Number(key),poly=exterior(building(id).poly);
    for(const [name,x,y,l=0,r=1,t=0,b=1,i=site.front] of site.doors||[]){
      const matches=places.filter(p=>searchText(p.name)===searchText(name));
      assert.equal(matches.length,1,name);
      assert.equal(matches[0].key,id,name);
      assert.deepEqual(matches[0].approach,[x,y],name);
      const a=poly[i],d=poly[(i+1)%poly.length];
      const [u,v,dist]=segment(x,y,a,d);
      const fraction=Math.hypot(u-a[0],v-a[1])/Math.hypot(d[0]-a[0],d[1]-a[1]);
      assert.ok(dist<3&&fraction>=l&&fraction<=r,name);
      assert.equal(storeName(id,i,(l+r)/2,(t+b)/2),name,name);
      assert.ok(!occupied.some(([u,v,k])=>Math.hypot(x-u,y-v)<k),name);
      assert.ok(paths.canWalk(x,y),name);
      const dest=[x,y],trip=cab(origin,dest);
      assert.deepEqual(paths.route(origin,dest).at(-1),dest,name);
      assert.deepEqual(trip?.dropoff.at(-1)??trip?.drive.at(-1),dest,name);
    }
  }
});

test('new trees and paving stop at the current dining frontage and remain clear of traffic',()=>{
  assert.ok(northVerge(329,-273)&&northVerge(181,-469)&&northVerge(-87,-717));
  assert.ok(!northVerge(290,-364)&&!northVerge(335,-387)&&!northVerge(0,0));
  for(const [[x,y],[a,b]] of northWalls)assert.ok(!paths.canWalk((x+a)/2,(y+b)/2));
  for(const [x,y] of northObstacles()){
    assert.ok(paths.canWalk(x,y),[x,y].join(','));
    for(const road of map.roads){
      if(!['primary','secondary','tertiary','tertiary_link','residential'].includes(road.kind))continue;
      for(let i=1;i<road.poly.length;i++){
        const [, ,d]=segment(x,y,road.poly[i-1],road.poly[i]);
        assert.ok(d>=road.width/2,[road.id,x,y].join(','));
      }
    }
  }
  const patches=[],collect=(...args)=>patches.push(...args.slice(0,4));
  northGround({left:0,right:90,top:0,bottom:520},collect,collect);
  assert.equal(patches.length,0);
  northGround({left:-200,right:460,top:-816,bottom:-218},collect,collect);
  assert.ok(patches.length>100&&patches.flat().every(Number.isFinite));
});

test('fronts and returns render with their own signs by day and at night',()=>{
  const labels=new Set();
  const g={save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},
    createLinearGradient(){return {addColorStop(){}};},
    fillRect(x,y,w,h){assert.ok(Number.isFinite(x+y+w+h)&&w>=0&&h>=0);},
    fillText(label,x,y){assert.ok(Number.isFinite(x+y));labels.add(label);}
  };
  for(const id of Object.keys(north)){
    const b=building(id),poly=exterior(b.poly);
    for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];
      for(const density of [7,14]){
        const w=Math.min(1536,Math.round(density*Math.hypot(x-u,y-v))),h=Math.min(768,Math.round(density*b.height));
        for(const n of [0,1])paintStreetWall(g,b,w,h,i===north[id].front,true,n,i);
      }
    }
  }
  for(const text of ['SIEMENS','बाणेर पोलीस स्टेशन','BOSCH','TACO BELL','TALES & SPIRITS','PARK','GRANDEUR',
    'NANDAN PROBIZ','lenskart','Hippie @ Heart','ICICI Bank','IBC'])assert.ok(labels.has(text),text);
});
