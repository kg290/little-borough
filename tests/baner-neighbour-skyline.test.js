import test from 'node:test';
import assert from 'node:assert/strict';
import {camera,setBearing,worldAxes,viewTurn} from '../dist/baner-camera.js';
import {streetWalls} from '../dist/baner-street-walls.js';
import {streetRoofs} from '../dist/baner-neighbour-skyline.js';

function sample(x=0,y=0,height=9.5){
  const seed=3982;
  return {id:seed,x,y,height,kind:'apartments',poly:[[x-10,y-8],[x+10,y-8],[x+10,y+8],[x-10,y+8]],
    frontages:Array.from({length:4},(_,edge)=>({edge,home:true,seed,floors:3,main:edge===0,span:20,style:'walkup',shops:[]}))};
}
function context(){
  const paths=[],mark=(x,y)=>{assert.ok(Number.isFinite(x)&&Number.isFinite(y));paths.push([x,y]);};
  return {paths,beginPath(){},closePath(){},moveTo:mark,lineTo:mark,save(){},restore(){},rect(){},clip(){},
    fill(){paths.push(this.fillStyle);},stroke(){paths.push(this.strokeStyle);},
    fillRect(x,y,w,h){mark(x,y);mark(x+w,y+h);paths.push(this.fillStyle);}};
}
function render(cam,b,night=0,rain=false){
  const s={night,rain,time:night?21:12},queue=[],g=context();
  streetWalls().collect(cam,[b],s,queue);
  const walls=queue.slice();
  streetRoofs(g,cam,[b],s,queue);
  assert.deepEqual(queue.slice(0,walls.length),walls);
  const items=queue.slice(walls.length);
  for(const item of items){
    assert.ok(item.depth<cam.far&&item.depth>cam.near);
    item.draw();
  }
  return {items,paths:g.paths,walls};
}
test('eight walking bearings keep the roof behind its wall and above the parapet',t=>{
  const bearing=viewTurn,doc=globalThis.document;
  t.after(()=>{setBearing(bearing);globalThis.document=doc;});
  globalThis.document={createElement:()=>({getContext:()=>context()})};
  for(let k=0;k<8;k++){
    setBearing(k);
    const [x,y]=worldAxes(0,-41);
    const cam=camera(x,y,640,360,1),b=sample();
    const {items,paths,walls}=render(cam,b);
    assert.ok(items.length>0&&items.length<=5);
    assert.ok(paths.some(p=>Array.isArray(p)&&p[1]<Math.min(...walls.map(w=>w.top))));
    assert.ok(items.every(item=>item.depth>Math.min(...walls.map(w=>w.depth))));
    assert.deepEqual(render(cam,b).paths,paths);
    assert.notDeepEqual(render(cam,b,1,true).paths,paths);
  }
});

test('occluded, missing, cutaway, close and distant buildings cannot leave floating fixtures',()=>{
  const cam=camera(0,0,640,360,1),g=context(),s={night:0};
  const b=sample(...worldAxes(0,44));
  const strips=(top,opacity=1)=>Array.from({length:cam.w},(_,x)=>({image:{},x,opacity,depth:15,top}));
  for(const [queue,building] of [[[],b],[strips(-20),b],[strips(120,.1),b],
    [strips(120),sample(...worldAxes(0,-18))],[strips(120),sample(...worldAxes(0,300))],
    [strips(120),{...b,frontages:undefined}],[strips(120),{...b,landmark:'highstreet'}]]){
    const n=queue.length;
    streetRoofs(g,cam,[building],s,queue);
    assert.equal(queue.length,n);
  }
  assert.equal(g.paths.length,0);
});

test('elevated views connect low fixtures to one roof plane and skip roofs crossing the camera',t=>{
  const doc=globalThis.document;
  t.after(()=>{globalThis.document=doc;});
  globalThis.document={createElement:()=>({getContext:()=>context()})};
  const cam=camera(0,0,640,360,1,11,2.1,true);
  const b=sample(...worldAxes(0,46));
  const {items,paths}=render(cam,b);
  assert.ok(items.length>1);
  assert.ok(items.slice(1).every(p=>p.depth<items[0].depth));
  assert.deepEqual(paths.slice(0,b.poly.length),b.poly.map(p=>cam.project(...p,b.height).slice(0,2)));
  assert.equal(render(cam,sample()).items.length,0);
});
