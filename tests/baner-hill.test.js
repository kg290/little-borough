import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indexWorld,nearby,iso,segment} from '../dist/baner-world.js';
import {camera} from '../dist/baner-camera.js';
import {hillGround,hillWalk,hillFacade,hillRoof} from '../dist/baner-hill.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
const terrain=JSON.parse(readFileSync('dist/baner-terrain.json'));
const grid=indexWorld(map);
const box=(x,y,r)=>({left:x-r,top:y-r,right:x+r,bottom:y+r});
function ground(x,y){
  const view=box(x,y,24),{roads,areas}=nearby(grid,view);
  const calls=[],c=new Proxy({},{get:(_,key)=>(...a)=>{calls.push([key,...a]);}});
  hillGround(c,iso,view,roads,areas);
  return calls;
}

test('hill ground treats dirt trails on both sides of the saddle and preserves the shrine approach',()=>{
  for(const [x,y] of [[1492,1720],[1246,2015],[900,1945],[1953,1230]]){
    const calls=ground(x,y);
    assert.ok(calls.some(([op])=>op==='stroke'||op==='fill'));
    assert.deepEqual(ground(x,y),calls);
    assert.ok(calls.flat().filter(v=>typeof v==='number').every(Number.isFinite));
  }
  for(const [x,y] of [[0,0],[1614,819],[1750,838],[1200,2450],[2220,1400]])assert.deepEqual(ground(x,y),[]);
});

function walk(x,y,point=iso,index=grid){
  const marks=[],cam=camera(x,y,620,349,1);
  hillWalk({},point,{player:{x,y},night:0},(u,v,paint)=>marks.push([u,v]),
    (u,v)=>Math.hypot(u-x,v-y)<34&&cam.project(u,v)[2]>=7,index,terrain);
  return marks;
}

test('outcrops and saplings share roots on both cameras and leave paths, playing field and tank clear',()=>{
  for(const [x,y] of [[1457,1915],[901,1944],[1558,1658],[1180,1984],[1920,1470],[1969,1147]]){
    const marks=walk(x,y);
    assert.ok(marks.length>=8,'sparse hillside at '+[x,y]);
    assert.deepEqual(marks,walk(x,y,camera(x,y,620,349,1).project));
    const {roads}=nearby(grid,box(x,y,46));
    for(const [u,v] of marks){
      assert.ok(Math.hypot(u-1174.2,v-1969.4)>14);
      assert.ok(u<1586||u>1600||v<1638||v>1646);
      for(const road of roads)for(let i=1;i<road.poly.length;i++)
        assert.ok(segment(u,v,road.poly[i-1],road.poly[i])[2]>=road.width/2,'trail blocked at '+[u,v]);
    }
  }
  for(const [x,y] of [[0,0],[1614,819],[1750,838],[1200,2450]])assert.deepEqual(walk(x,y),[]);
  assert.deepEqual(walk(1457,1915,iso,indexWorld({areas:[],roads:[],buildings:[]})),[]);
});

test('the circular water tank has its own walls and roof, limited to the mapped tank',()=>{
  const tank=map.buildings.find(b=>b.id===1096884113),other=map.buildings.find(b=>b.id===1096883898);
  assert.equal(tank.poly.length,19);
  const calls=[],c=new Proxy({},{get:(_,key)=>(...a)=>{calls.push([key,...a]);}});
  assert.equal(hillFacade(c,35,55,{night:0},other),false);
  assert.equal(hillRoof(c,[],other,0),false);
  assert.equal(calls.length,0);
  assert.equal(hillFacade(c,35,55,{night:.8},tank),true);
  assert.equal(hillRoof(c,tank.poly.map(([x,y])=>iso(x,y,tank.height)),tank,1),true);
  assert.ok(calls.flat().includes('fillRect'));
  assert.ok(calls.flat().filter(v=>typeof v==='number').every(Number.isFinite));
});
