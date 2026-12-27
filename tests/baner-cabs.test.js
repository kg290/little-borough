import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {advanceTaxi,boardRoute} from '../dist/baner-trip.js';
import {makeStops,routeLength,segment,distance} from '../dist/baner-world.js';
import {createDriveRoutes} from '../dist/baner-drive-routes.js';
import {streetTemplate} from '../dist/baner-life.js';

const road=(poly,extra={})=>({kind:'residential',width:6,poly,...extra});
const create=roads=>createCabRoutes({roads},createPaths({roads}));

test('GPS starts on the occupied carriageway even when a cab would pick up across the median',()=>{
  const route=create([road([[0,0],[160,0]],{oneway:true}),
    road([[160,0],[160,10],[0,10],[0,0]],{oneway:true})]);
  assert.deepEqual(route([80,0],[12,10]).pickup,[[80,10]]);
  const gps=route([80,0],[12,10],{player:{fx:1,fy:0},drive:{level:0}});
  assert.deepEqual(gps.pickup,[]);
  assert.deepEqual(gps.drive,[[160,0],[160,10],[12,10]]);
});
test('GPS may start on a trunk road even though a waiting cab cannot pick up there',()=>{
  const route=create([road([[0,0],[200,0]],{oneway:true,kind:'trunk'}),road([[200,0],[300,0]])]);
  assert.equal(route([20,0],[256,5]),null);
  const gps=route([20,0],[256,5],{player:{fx:1,fy:0},drive:{level:0}});
  assert.deepEqual(gps.drive,[[200,0],[256,0]]);
  assert.deepEqual(gps.dropoff,[[256,5]]);
});

test('a moving convoy target or road pin on NH48 does not require a surface taxi stop',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const route=createCabRoutes(map,createPaths(map));
  const flyover=createDriveRoutes(map,streetTemplate).courses.find(r=>r.id==='bypass');
  const from=flyover.points[182],to=flyover.points[202],player={fx:.34,fy:.94};
  for(const target of [true,{...player,level:7}]){
    const plan=route(from,to,{player,drive:{level:7}},target);
    assert.ok(routeLength(from,plan.drive)<100);
    assert.equal(plan.drive.at(-1)[2],7);
    assert.deepEqual(plan.dropoff,[]);
  }
});
test('a signed work lane lets its driver exit but does not create an ordinary private shortcut',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const paths=createPaths(map),driver={player:{fx:0,fy:-1},drive:{level:0}};
  const route=createCabRoutes(map,paths,r=>[473559904,473562426].includes(r.id));
  for(const [from,exit] of [[[-98.4,26.8],[-92.3,7.8]],[[21.5,64.1],[23.1,58.3]]]){
    const gps=route(from,[523.5,214.1],driver);
    assert.ok(gps&&gps.drive.some(p=>distance(p,exit)<.001));
    assert.equal(createCabRoutes(map,paths)(from,[523.5,214.1],driver),null);
    assert.ok(route(from,[523.5,214.1]).pickup.length>0);
  }
});

test('pickup and dropoff use the pavement, the cab uses only the directed road',()=>{
  const trip=create([road([[-50,0],[130,0]],{oneway:true})]);
  assert.deepEqual(trip([0,7],[51,-4]),{pickup:[[0,0]],drive:[[51,0]],dropoff:[[51,-4]]});
  assert.deepEqual(trip([0,0],[51,0]),{pickup:[],drive:[[51,0]],dropoff:[]});
  assert.equal(trip([51,0],[0,0]),null);
  assert.equal(trip([0,0],[0,0]),null);
  const loop=create([road([[0,0],[100,0]],{oneway:true}),
    road([[100,0],[100,18],[0,18],[0,0]],{oneway:true})]);
  assert.deepEqual(loop([67,0],[23,0]).drive,[[100,0],[100,18],[0,18],[0,0],[23,0]]);
});

test('cabs take mapped turns and reject private, closed, foot-only and unconnected shortcuts',()=>{
  for(const extra of [{kind:'footway'},{kind:'steps'},{kind:'cycleway'},{kind:'track'},
    {kind:'construction'},{kind:'rail'},{kind:'motorway'},{access:'private'},{access:'customers'}]){
    const trip=create([road([[0,0],[0,45],[125,45],[125,0]]),road([[0,0],[125,0]],extra)]);
    assert.deepEqual(trip([0,0],[125,0]).drive,[[0,45],[125,45],[125,0]]);
  }
  const crossing=create([road([[-180,0],[180,0]]),road([[0,-180],[0,180]])]);
  assert.equal(crossing([-165,0],[0,165]),null);
});

test('vehicles never cut through building footprints',()=>{
  const map={roads:[road([[0,0],[120,0]]),road([[0,0],[0,40],[120,40],[120,0]])],
    buildings:[{poly:[[40,-6],[60,-6],[60,4],[40,4]]}]};
  const trip=createCabRoutes(map,createPaths(map));
  assert.deepEqual(trip([0,0],[120,0]).drive,[[0,40],[120,40],[120,0]]);
});

test('Pallod Farms and Dr. Bhabha Marg have return taxis below the elevated stations',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const paths=createPaths(map),trip=createCabRoutes(map,paths);
  const home=makeStops(map)[0].approach;
  for(const from of [[2575.4,865.3],[2828.8,1336.8]]){
    const plan=trip(from,home);
    assert.ok(plan,'no return taxi from '+from);
    const s={player:{x:from[0],y:from[1]},step:0};
    boardRoute(s,plan);
    let done=false;
    for(let tick=0;tick<5000&&!done;tick++){
      s.t=tick/10;done=advanceTaxi(s,.1);
      assert.ok(paths.canWalk(s.player.x,s.player.y));
    }
    assert.ok(done);assert.deepEqual([s.player.x,s.player.y],home);
  }
});

test('all featured destinations and street pins have road rides from Amar and back',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const paths=createPaths(map),trip=createCabRoutes(map,paths);
  const [home,...stops]=makeStops(map).map(s=>s.approach);
  for(const pin of [[-750,-240],[632,180],[450,571],[-450,699],[-362.6548600145448,-99.92202380340605]])stops.push(paths.nearest(...pin));
  for(const stop of stops)for(const [a,b] of [[home,stop],[stop,home]]){
    const plan=trip(a,b);
    assert.ok(plan,'missing '+a+' to '+b);
    const {pickup,drive,dropoff}=plan;
    assert.ok(drive.length);
    assert.ok(routeLength(a,pickup)<=250&&routeLength(drive.at(-1),dropoff)<=250);
    let prev=pickup.at(-1)||a;
    for(const q of drive){
      assert.ok(map.roads.some(r=>!['rail','motorway','footway','track','steps','path','cycleway','construction'].includes(r.kind)&&
        !['private','no','customers','permit'].includes(r.access)&&r.poly.some((v,i)=>{
          if(!i)return false;
          const u=r.poly[i-1];
          return segment(...prev,u,v)[2]<1e-6&&segment(...q,u,v)[2]<1e-6&&
            (!r.oneway||(v[0]-u[0])*(q[0]-prev[0])+(v[1]-u[1])*(q[1]-prev[1])>0);
        })),'off road '+prev+' to '+q);
      prev=q;
    }
    let last=a;
    for(const q of [...pickup,...drive,...dropoff]){
      assert.ok(paths.clear(last,q),'blocked '+last+' to '+q);
      assert.ok(distance(q,last)>1e-6);
      last=q;
    }
    assert.deepEqual(last,b);
  }
});
