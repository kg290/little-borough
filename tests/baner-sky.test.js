import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {camera,turnStreet,viewAxes,viewTurn,worldAxes} from '../dist/baner-camera.js';
import {indexWorld} from '../dist/baner-world.js';
import {drawSky,drawHillView,hillVisibility,horizonColor} from '../dist/baner-sky.js';

const terrain=JSON.parse(readFileSync('dist/baner-terrain.json'));
const flat={...terrain,values:terrain.values.map(()=>570)};
const noon={time:14,night:0,rain:false,reduced:true};
function surfaceAt(sample){
  const {values,cols,left,top,step}=terrain;
  return {...terrain,values:values.map((h,i)=>sample(left+i%cols*step,top+Math.floor(i/cols)*step,h))};
}

function canvas(t){
  const original=globalThis.document,bearing=viewTurn;
  t.after(()=>{
    turnStreet(bearing-viewTurn);
    if(original)globalThis.document=original;else delete globalThis.document;
  });
  globalThis.document={createElement:()=>({
    getContext(){return {
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      putImageData:frame=>{this.pixels=new Uint32Array(frame.data.slice().buffer);}
    };}
  })};
  return (cam,map,grid,s=noon)=>{
    let pixels;
    drawSky({drawImage:img=>{pixels=img.pixels;}},cam.w,cam.h,cam.horizon,s,cam,map,grid);
    return pixels;
  };
}

test('the public grid preserves Baner and Pashan hills above the Mula river',()=>{
  const {left,top,step,cols,rows,values,source,notice}=terrain;
  assert.equal(values.length,cols*rows);
  assert.match(source,/Copernicus WorldDEM-30/);
  assert.match(notice,/liability/);
  const z=(x,y)=>values[Math.round((x-left)/step)+Math.round((y-top)/step)*cols];
  assert.ok(Math.abs(z(1540,1871)-678)<10);
  assert.ok(Math.abs(z(1024,1979)-672)<10);
  assert.ok(z(1540,1871)>z(0,0)+100&&z(0,0)>z(1767,168)+15);
});

test('the Baner ridge tracks the camera on two adjacent bearings and disappears facing away',t=>{
  const render=canvas(t);
  for(const turn of [1,2,5]){
    turnStreet(turn-viewTurn);
    const cam=camera(0,0,620,349,1);
    const [x,y,d]=cam.project(1540,1871,684-571);
    const clear=render(cam,flat),hill=render(cam,terrain);
    if(turn===5){
      assert.ok(d<0);
      const hidden=render(cam,surfaceAt((x,y,h)=>Math.hypot(x-1540,y-1871)<450?570:h));
      assert.ok(hidden.every((p,i)=>hill[i]===p));
      continue;
    }
    const top=Array.from({length:Math.floor(cam.horizon)},(_,j)=>j*cam.w+Math.floor(x))
      .findIndex(i=>hill[i]!==clear[i]);
    assert.ok(top>0&&Math.abs(top-y)<5,'projected crest near '+y+', rendered at '+top);
  }
});

test('the sky is reused while stationary and follows light, movement and mapped buildings',t=>{
  const render=canvas(t),cam=camera(120,40,620,349,1);
  const empty=render(cam,flat);
  assert.equal(render(camera(120.05,40,620,349,1),flat),empty);
  const poly=[[-15,390],[15,390],[15,415],[-15,415]]
    .map(([x,y])=>worldAxes(cam.right+x,cam.origin+y));
  const [x,y]=worldAxes(cam.right,cam.origin+402);
  const grid=indexWorld({areas:[],roads:[],buildings:[{id:31,x,y,height:45,kind:'apartments',poly}]});
  const towers=render(cam,flat,grid);
  const i=Math.floor(cam.horizon-20)*cam.w+cam.center;
  assert.notEqual(towers[i],empty[i]);
  assert.equal(towers[i-60],empty[i-60]);
  assert.equal(render(cam,flat,grid),towers);
  assert.notDeepEqual(render(camera(120,140,620,349,1),flat,grid),towers);
  const ridge=surfaceAt((x,y)=>Math.abs(viewAxes(x,y)[1]-cam.origin-305)<45?645:570);
  const hill=render(cam,ridge);
  assert.notEqual(hill[i],empty[i]);
  assert.equal(render(cam,ridge,grid)[i],hill[i],'nearer terrain hides the distant wall');
  const night={...noon,time:22,night:1};
  assert.notEqual(horizonColor(night),horizonColor(noon));
  assert.notDeepEqual(render(cam,flat,grid,night),towers);
});

test('the hill crest moves progressively during a drive',t=>{
  const render=canvas(t);
  turnStreet(2-viewTurn);
  const lens=x=>camera(x,820,620,349,1);
  const clear=render(lens(1600),flat);
  let previous;
  for(let x=1600;x<=1620;x++){
    const cam=lens(x),hill=render(cam,terrain);
    const crest=Math.floor(hill.findIndex((p,i)=>p!==clear[i])/cam.w);
    assert.ok(crest>0&&crest<cam.horizon-20);
    if(previous)assert.ok(Math.abs(crest-previous)<=2);
    previous=crest;
  }
});

test('only the lookout reveals the mapped valley below the trail, with no tower through a nearer ridge',t=>{
  const render=canvas(t);
  turnStreet(6-viewTurn);
  const cam=camera(1457,1915,620,349,1);
  const valley=surfaceAt((x,y)=>Math.hypot(x-1457,y-1915)<100?680:615);
  const poly=[[-25,800],[25,800],[25,850],[-25,850]].map(([x,y])=>worldAxes(cam.right+x,cam.origin+y));
  const [x,y]=worldAxes(cam.right,cam.origin+825);
  const atlas=buildings=>indexWorld({areas:[],roads:[],buildings});
  const grid=atlas([{id:37,x,y,height:42,kind:'apartments',poly}]);
  const draws=[];
  const overlay=()=>drawHillView({drawImage:(...args)=>draws.push(args)});
  render(cam,flat,grid);overlay();assert.equal(draws.length,0);
  const empty=render(cam,valley,atlas([])),town=render(cam,valley,grid);
  overlay();
  assert.equal(draws.length,1);
  const [,left,top,width,height,dx,dy]=draws[0];
  assert.deepEqual([left,top,width,dx,dy],[0,Math.floor(cam.horizon),cam.w,0,Math.floor(cam.horizon)]);
  assert.ok(height>20&&height<cam.h/4);
  assert.equal(hillVisibility(cam.project,top+1),0,'no roots float above the valley');
  assert.equal(hillVisibility(cam.project,top+height+1),1);
  assert.equal(hillVisibility(()=>[],top+1),1,'overview remains independent');
  const pixel=(top+18)*cam.w+cam.center;
  assert.notEqual(empty[pixel],town[pixel]);
  const hidden=surfaceAt((x,y)=>Math.hypot(x-1457,y-1915)<460?680:615);
  assert.equal(render(cam,hidden,atlas([]))[pixel],render(cam,hidden,grid)[pixel]);
  render(camera(0,0,620,349,1),terrain,grid);overlay();assert.equal(draws.length,1);
  assert.equal(hillVisibility(cam.project,top+1),1);
});
