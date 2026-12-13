import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indexWorld,unproject,iso,makeStops,routeLength,nearby,placesForMap,travelSpeed,travelTime,gameLength,mapLength,district} from '../dist/baner-world.js';
import {atlasFit} from '../dist/baner-atlas.js';
import {createPaths} from '../dist/baner-path.js';
import {depthOrder} from '../dist/baner-render.js';
const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
test('the expanded Baner district keeps the full original circle and metre coordinates around Amar Paradigm',()=>{
  const region=district(map);
  assert.ok(map.boundary.length>=3);
  for(const [i,[x,y]] of map.boundary.entries()){
    assert.ok(region.contains(x,y)&&Math.hypot(x,y)<=map.radius);
    const [u,v]=map.boundary[(i+1)%map.boundary.length];
    assert.ok((x*v-y*u)/Math.hypot(x-u,y-v)>=2000);
  }
  assert.deepEqual(map.center,[18.5662296,73.7718478]);
  for(let octant=0;octant<8;octant++){
    const angle=octant*Math.PI/4;
    const test=p=>p[0]*Math.cos(angle)+p[1]*Math.sin(angle)>1800&&Math.hypot(...p)<=2000;
    assert.ok(map.roads.some(r=>r.poly.some(test)),octant);
  }
  assert.ok(map.buildings.filter(b=>region.contains(b.x,b.y)&&Math.hypot(b.x,b.y)>2000).length>3000);
  assert.ok(map.roads.filter(r=>r.poly.some(p=>region.contains(...p)&&Math.hypot(...p)>2000)).length>1200);
  for(const b of map.buildings)assert.ok(b.poly.length>2&&b.height>0);
  const stops=makeStops(map);
  assert.ok(stops.find(p=>p.id==='amar').x<20);
  const d=id=>Math.hypot(...stops.find(p=>p.id===id).pos);
  assert.ok(d('stadium')>1200&&d('stadium')<1600);
  assert.ok(d('highstreet')>450&&d('highstreet')<700);
  assert.ok(d('museum')>750&&d('museum')<950);
  assert.ok(placesForMap(map,stops).length>500);
});
test('the entire district fits in the desktop and portrait maps at minimum zoom',()=>{
  const region=district(map);
  const {left,right,top,bottom}=region;
  for(const [w,h] of [[758,584],[368,373],[325,208]]){
    const k=atlasFit(region,w,h);
    assert.ok(k>0);
    for(const [x,y] of map.boundary){
      assert.ok(Math.abs(x-(left+right)/2)*k<w/2);
      assert.ok(Math.abs(y-(top+bottom)/2)*k<h/2);
    }
  }
});
test('map search reaches the eastern district, Baner Hill and connecting streets',()=>{
  const places=placesForMap(map,makeStops(map)),paths=createPaths(map);
  const start=makeStops(map)[0].approach;
  for(const name of ['Baner Road','Baner Hill Trail','Pashan Hill Trail','Baner-Pashan Link Road','Pashan-Sus Road','Aundh-Baner Road','Pallod Farms']){
    const matches=places.filter(p=>p.name.toLowerCase().replaceAll('-',' ')===name.toLowerCase().replaceAll('-',' '));
    assert.equal(matches.length,1,name);
    const p=matches[0],end=p.approach||paths.nearest(...p.pos);
    if(name==='Baner Road')assert.ok(p.subtitle.includes('Gopal Hari Deshmukh Marg'));
    assert.ok(paths.canWalk(...end),name);
    assert.deepEqual(paths.route(start,end).at(-1),end,name);
  }
});
test('world projection and mouse position agree at every zoom and large distances',()=>{
  assert.deepEqual(iso(120,0),[480,260]);
  for(const p of [[0,0],[-1298,1400],[1950,-200],[.3,67.81]]){
    assert.ok(Math.hypot(...unproject(...iso(...p)).map((x,i)=>x-p[i]))<1e-6);
  }
  assert.equal(routeLength([0,0],[[3,4],[3,14]]),15);
});
test('shorter blocks keep the original walking, cycling and auto pace',()=>{
  const route=[[120,0],[120,90]];
  assert.equal(routeLength([0,0],route),210);
  assert.equal(gameLength(routeLength([0,0],route)),140);
  for(const [mode,speed] of [['walk',6.2],['bike',13.8],['auto',18]]){
    for(const seconds of [0,.5,3,60]){
      assert.equal(travelSpeed(mode,seconds),speed);
      // A second at normal speed moves the same number of native pixels as Draft 1.
      const [u,v]=iso(mapLength(travelSpeed(mode,seconds)),0);
      assert.ok(Math.abs(u-speed*6)<1e-8&&Math.abs(v-speed*3.25)<1e-8);
    }
  }
  assert.equal(travelTime('walk',1000),'1m 48s');
  assert.equal(travelTime('bike',1000),'49s');
  assert.equal(travelTime('auto',1000),'38s');
});
test('the sloping facade hides trees behind it and keeps the footpath in view',()=>{
  const building={poly:[[0,0],[100,55],[100,65],[0,10]],left:0,right:100,y:32};
  const tree={left:91,right:91,y:42};
  const path={left:10,right:10,y:20};
  const other={left:180,right:180,y:34};
  for(const scene of [[building,path,other,tree],[other,tree,building,path],[path,tree,other,building]]){
    const ordered=depthOrder(scene);
    assert.ok(ordered.indexOf(tree)<ordered.indexOf(building));
    assert.ok(ordered.indexOf(building)<ordered.indexOf(path));
  }
});
test('the spatial index finds large buildings and long roads across its cell boundaries',()=>{
  const city=indexWorld(map);
  const local=nearby(city,{left:-32,top:-32,right:32,bottom:50});
  assert.ok(local.buildings.some(b=>b.name==='Amar Paradigm'));
  assert.ok(local.roads.some(r=>r.name==='Gopal Hari Deshmukh Marg'));
  assert.ok(local.buildings.length<80);
});
