import test from 'node:test';
import assert from 'node:assert/strict';
import {camera,worldAxes} from '../dist/baner-camera.js';
import {streetRoofs} from '../dist/baner-neighbour-skyline.js';

const aerial=(w=640,h=360)=>camera(0,0,w,h,1,0,Infinity,false,false,{aerial:true,distance:36,offset:0});
const state={night:0,rain:false,time:13};
function block(left,right,near,far){
  return {id:3982,height:9,kind:'apartments',poly:[
    worldAxes(left,near),worldAxes(right,near),worldAxes(right,far),worldAxes(left,far)
  ]};
}
function render(cam,b,queue=[]){
  let points=[];
  const faces=[],first=queue.length;
  const c={beginPath(){points=[];},moveTo(x,y){points.push([x,y]);},lineTo(x,y){points.push([x,y]);},
    closePath(){},stroke(){},fill(){faces.push({points,alpha:this.globalAlpha});}};
  streetRoofs(c,cam,[b],state,queue);
  const layers=queue.slice(first);
  for(const item of layers){
    assert.ok(item.depth>=cam.near&&item.depth<=cam.far);
    item.draw();
  }
  return {faces,layers};
}
test('aerial closes a plain roof even without a visible fixture or front wall',()=>{
  const cam=aerial(),b=block(8,15,3,13);
  const {faces}=render(cam,b);
  assert.equal(faces.length,1);
  assert.equal(faces[0].alpha,1);
  for(const point of b.poly){
    const [x,y]=cam.project(...point,b.height);
    assert.ok(faces[0].points.some(([u,v])=>Math.abs(x-u)<=.5&&Math.abs(y-v)<=.5));
  }
  assert.equal(render(camera(0,0,640,360,1),b).faces.length,0);
});

test('a roof crossing the camera and both viewport edges keeps only the visible surface',()=>{
  for(const cam of [aerial(),aerial(330,740)]){
    const b=block(-90,-4,-55,230);
    const {faces}=render(cam,b);
    assert.ok(faces.length);
    const points=faces.flatMap(face=>face.points);
    assert.ok(points.every(([x,y])=>x>=0&&x<=cam.w&&y>=0&&y<=cam.h));
    assert.ok(points.some(([,y])=>y<=1)&&points.some(([,y])=>y>=cam.h-1));
    assert.ok(points.every(([x])=>x<cam.center));
    assert.equal(render(cam,block(-2,2,-100,-45)).faces.length,0);
    assert.equal(render(cam,block(500,600,0,12)).faces.length,0);
  }
});

test('roof and fixtures fade together only when a foreground obstruction covers the drive',()=>{
  const cam=aerial(),front=block(-9,9,-14,-2);
  front.frontages=[{main:true,seed:3982,home:true,floors:3,style:'walkup'}];
  const {faces,layers}=render(cam,front);
  assert.ok(layers.length>1);
  assert.ok(layers.slice(1).every(q=>q.depth<layers[0].depth));
  assert.ok(faces.length&&faces.every(q=>q.alpha>0&&q.alpha<.3));
  assert.equal(render(cam,block(7,14,-14,-2)).faces[0].alpha,1);
  assert.equal(render(cam,block(-7,7,8,22)).faces[0].alpha,1);
});
