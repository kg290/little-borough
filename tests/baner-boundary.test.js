import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaths} from '../dist/baner-path.js';
import {indexWorld,nearby,placesForMap,streetName} from '../dist/baner-world.js';

const district={
  radius:4200,
  boundary:[[-2050,-2050],[1700,-2050],[3700,0],[2850,2650],[-2050,2650]],
  roads:[{kind:'primary',width:8,poly:[[-2400,0],[0,0],[3250,0],[4300,0]]}],
  areas:[],
  buildings:[{kind:'house',poly:[[2750,15],[2820,15],[2820,40],[2750,40]]}],
  places:[
    {name:'Baner Gaon',kind:'bus_stop',id:1,x:3000,y:300},
    {name:'Baner Gaon',kind:'neighbourhood',id:2,x:3000,y:250},
    {name:'Outside',kind:'suburb',id:3,x:3300,y:-1500}
  ]
};

test('the boundary clips roads to both sloped and vertical edges, keeping the original district',()=>{
  const paths=createPaths(district);
  for(let i=0;i<64;i++)assert.ok(paths.canWalk(2000*Math.cos(Math.PI*i/32),2000*Math.sin(Math.PI*i/32)));
  for(const p of district.boundary)assert.ok(paths.canWalk(...p));
  assert.ok(paths.canWalk(3300,-400));
  assert.ok(!paths.canWalk(3300,-420));
  assert.ok(!paths.canWalk(-2051,0));
  assert.ok(!paths.canWalk(NaN,0));
  assert.ok(!paths.clear([3200,0],[3300,-420]));
  const west=paths.nearest(-2400,0),east=paths.nearest(4100,0);
  assert.ok(west[0]>=-2050&&west[0]<-2049);
  assert.ok(east[0]>3699&&east[0]<=3700);
  assert.deepEqual(paths.route(west,east).at(-1),east);
});

test('old positions blocked by a new footprint return to a nearby street, including away from Amar',()=>{
  const {restore}=createPaths(district);
  assert.deepEqual(restore([1780,120]),[1780,120]);
  assert.deepEqual(restore([2780,20]),[2780,0]);
  for(const p of [null,[],[0],[0,0,0],['5',1],[Infinity,1],[-2600,0]])assert.equal(restore(p),null);
});

test('neighbourhood pins outrank same-name bus stops and off-map places stay out of search',()=>{
  const places=placesForMap(district,[]);
  assert.deepEqual(places.map(p=>p.id),['osm2']);
  assert.equal(streetName(indexWorld(district),3000,270),'Baner Gaon');
});

test('search merges named public street segments but omits closed, private and exterior roads',()=>{
  const road={name:'Hill Road',kind:'residential',poly:[[2900,0],[3000,0]]};
  const roads=[road,{...road,name:'Hill-Road',poly:[[3000,0],[3100,0]]},
    {...road,name:'No access',access:'private'},{...road,name:'Closed',kind:'construction'},
    {...road,name:'Outside',poly:[[3850,0],[3900,0]]},{...road,name:'Clipped',poly:[[3695,0],[3900,0]]},
    {...road,name:''}];
  const matches=placesForMap({...district,places:[],roads},[]);
  assert.equal(matches.length,1);
  assert.equal(matches[0].name,'Hill Road');
  assert.deepEqual(matches[0].pos,[3000,0]);
});

test('long rivers crossing the district stay visible without indexing the whole river basin',()=>{
  const river={id:7,kind:'river',poly:[[-12000,-12000],[12000,12000]]};
  const grid=indexWorld({...district,areas:[river]});
  assert.ok(grid.size<5000);
  assert.deepEqual(nearby(grid,{left:2490,top:2490,right:2510,bottom:2510}).areas,[river]);
});
