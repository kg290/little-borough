import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {forecourt,perimeter,west} from '../dist/baner-forecourt.js';
import {camera} from '../dist/baner-camera.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {makeStops,placesForMap,prepareDiningBlock} from '../dist/baner-world.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const paths=createPaths({...map,barriers:perimeter});
const stops=makeStops(map),amar=stops.find(s=>s.id==='amar');
const places=placesForMap(map,stops);

test('both hospital gates open onto Baner Road and the new office pins lead to the correct buildings',()=>{
  const hospital=stops.find(s=>s.id==='manipal');
  assert.deepEqual(hospital.entrances,[hospital.approach,[-222,-28]]);
  for(const [x,y] of hospital.entrances){
    assert.ok(y< -24&&paths.clear([x,y-6],[x,y+5]),'open hospital gate');
  }
  for(const [id,names] of [
    [654020977,["Men's Avenue",'Kidz Avenue','Zeqon','Spice Factory','FlexifyMe']],
    [359931901,['Techlead']],[359931898,['Way Down South']],
    [359719270,['Bank of Baroda · Unecha Estate','INSD']],
    [359719405,['DMart','IDeaS','Sodales Labs India']],
    [1389330294,['Atithi Pure Veg','45 Baner Street Raichandani']],
    [1122248413,["Domino's"]]
  ]){
    const building=map.buildings.find(b=>b.id===id);
    for(const name of names){
      const matches=places.filter(p=>p.name===name);
      assert.equal(matches.length,1,name);
      const [shop]=matches;
      assert.equal(shop.key,id,name);
      const [x,y]=shop.approach;
      assert.ok(building.poly.some(([a,b])=>Math.hypot(a-x,b-y)<15),name);
    }
  }
});

test('Syngenta keeps the west wall planting clear of the parked cars and entrance drive',()=>{
  const [x,y]=amar.approach,{project}=camera(x,y,640,360,1);
  const trees=[],add=()=>{};
  add.vehicle=()=>{};
  add.treeShade=(u,v)=>{if(u< -5&&u>=west(v)&&v>=-33&&v<10)trees.push([u,v]);};
  forecourt({},project,{player:{x,y},screen:project(x,y),night:0},add,()=>true);
  assert.ok(trees.length>0);
  for(const [u,v] of trees)assert.ok(u<=west(v)+3,'tree on the driveway at '+[u,v]);
});

test('both front drives and Gate 3 pass through openings in the rendered compound wall',()=>{
  const inside=[[-16,10],[19,20],[-14,-40]];
  inside.forEach((end,i)=>assert.ok(paths.clear(amar.entrances[i],end)));
  for(const start of amar.entrances)assert.ok(paths.canWalk(...start));
  for(const [a,b] of [[[0,30],[0,16]],[[-31,-20],[-17,-20]]]){
    assert.equal(paths.clear(a,b),false);
    const route=paths.route(a,b);
    assert.deepEqual(route.at(-1),b);
    route.forEach((end,i)=>assert.ok(paths.clear(i?route[i-1]:a,end)));
  }
});

test('west pavement walls and median panels block shortcuts but allow short crossings through gaps',()=>{
  for(const [a,b] of [[[-241,-40],[-241,-29]],[[-184,-46],[-184,-56]],[[-131,0],[-131,13]]]){
    assert.equal(paths.clear(a,b),false);
  }
  for(const [x,y] of [[-146,-18],[-187,-33],[-238,-51],[-286,-68]]){
    const a=[x,y-10],b=[x,y+10];
    assert.equal(paths.clear(a,b),false);
    const route=paths.route(a,b);
    assert.deepEqual(route.at(-1),b);
    let length=0,last=a;
    for(const end of route){
      assert.ok(paths.clear(last,end));
      length+=Math.hypot(end[0]-last[0],end[1]-last[1]);
      last=end;
    }
    assert.ok(length<52,'walk through a nearby opening');
  }
});

test('the east median leaves the service crossing open and the Icon Tower steps accessible',()=>{
  assert.ok(paths.clear([209.1,124.1],[207.7,133.5]));
  assert.ok(paths.clear([239.4,129.9],[239.4,119.8]));
  for(const [x,y] of [[170,113.2],[192,122],[233,139]]){
    const a=[x,y-7],b=[x,y+7];
    assert.equal(paths.clear(a,b),false);
    const route=paths.route(a,b);
    assert.deepEqual(route.at(-1),b);
    route.forEach((point,i)=>assert.ok(paths.clear(i?route[i-1]:a,point)));
  }
});

test('the crossing beside Ranade is open and the adjoining fence blocks direct shortcuts',()=>{
  assert.ok(paths.clear([307.5,162.5],[307.5,176]));
  assert.equal(paths.clear([298,158.5],[298,172]),false);
  assert.ok(paths.clear([271.5,169],[271.5,179]));
  assert.equal(paths.clear([267,170],[267,177]),false);
  assert.equal(paths.clear([344,157],[344,166]),false);
});

test('the surveyed offices, neighbouring businesses and vendors have accessible map arrivals',()=>{
  const doors=['bizbay','imperia','cpcb'];
  const locals=places.filter(p=>p.id.startsWith('baner-')||doors.includes(p.id));
  assert.deepEqual(locals.filter(p=>doors.includes(p.id)).map(p=>p.id).sort(),doors.slice().sort());
  const byName=name=>locals.find(p=>p.name===name);
  for(const [name,key] of [['Girija Jewellers',359786407],['P. N. Gadgil Exclusive',1462856901],
    ['Punjab National Bank',359786503],['Pizza Hut',359719372],['Airawat Handicraft',1124059143],
    ['Goan Canteen',359719140],['Apollo Pharmacy',359719368]]){
    assert.deepEqual(places.filter(p=>p.name===name).map(p=>p.key),[key],name);
  }
  assert.ok(!places.some(p=>['P. N. Gadgil','Airawat Furniture and Handicraft'].includes(p.name)));
  assert.deepEqual(locals.filter(p=>p.food).map(p=>p.name),
    ['Coffee kiosk','Produce cart','Antara Snacks','Dalcha rice stall','Davangiri Loni Dosa','A Taste of Indore']);
  for(const p of locals.filter(p=>p.food)){
    assert.equal(locals.filter(q=>q.food&&Math.hypot(q.x-p.x,q.y-p.y)<6).length,1);
  }
  assert.deepEqual(byName('Syngenta India').approach,amar.approach);
  assert.deepEqual(byName('FlytBase Labs').approach,amar.entrances[2]);
  assert.deepEqual(byName('A Taste of Indore').food,['Try poha','poha']);
  assert.equal(stops.find(p=>p.id==='misal').name,'Dakshin Tiffins');
  assert.ok(!places.some(p=>/Nisarg Misal|^Taste of Indore$/i.test(p.name)));
  const row=places.filter(p=>p.key===1462856918).sort((a,b)=>a.approach[0]-b.approach[0]);
  assert.deepEqual(row.map(p=>p.name),['Dakshin Tiffins','Toy House','7A Detailing','Hotel Sasarwadi Mutton Khanawal','Parihar Cycles']);
  for(const p of row)assert.ok(paths.canWalk(...p.approach),p.name);
  for(const [name,key] of [['Workflo by OYO',359567489],['iSprout',1462856902],['Bluestone',1462856919]]){
    assert.equal(byName(name).key,key);
  }
  for(const name of ['Ellora Pride','Baner Biz Bay','Coffee kiosk','Onion pickup','Produce cart','Covered cart','Golden Empire','Avenue Imperia','Central Pollution Control Board']){
    assert.ok(byName(name),name);
  }
  assert.ok(!places.some(p=>/pubmatic|xoriant|mystiq the spa/i.test(p.name)));
  const cab=createCabRoutes(map,paths);
  for(const stop of locals){
    const end=stop.approach;
    assert.ok(paths.canWalk(...end),stop.name);
    if(end===amar.approach)continue;
    assert.deepEqual(paths.route(amar.approach,end).at(-1),end,stop.name);
    assert.ok(cab(amar.approach,end),stop.name);
  }
});
