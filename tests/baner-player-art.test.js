import test from 'node:test';
import assert from 'node:assert/strict';
import {paintTraffic,overviewVehicle} from '../dist/baner-traffic.js';
import {camera,worldAxes} from '../dist/baner-camera.js';
import {bodies} from '../dist/baner-vehicles.js';

const cars=['hatch','sedan','suv','sport'],models=[...cars,'auto','bike','scooter','motorcycle'];
function scene(model,{angle=0,overview=false,id=bodies[model].id,night=0,...motion}={}){
  const kind=cars.includes(model)?'car':model==='motorcycle'?'scooter':model;
  const cam=camera(0,0,750,422,1,0,Infinity,false,false,{distance:10.6,offset:0});
  const project=overview?overviewVehicle((x,y,z)=>[320+(x-y)*7,176+(x+y)*3.5-z*7],0,0):cam.project;
  const direction=overview?[Math.sin(angle)-Math.cos(angle),-Math.cos(angle)-Math.sin(angle)]:
    worldAxes(Math.sin(angle),Math.cos(angle));
  const marks=[],ink=[],vertices=[],paths=[];
  let stack=0,path=[];
  function point(...args){
    assert.ok(args.every(Number.isFinite));
    marks.push(args);
  }
  const c={globalAlpha:1,beginPath(){path=[];},closePath(){},save(){stack++;},restore(){stack--;},
    lineTo(x,y){point(x,y);path.push([x,y]);},moveTo:point,ellipse:point,
    fill(){marks.push(this.fillStyle);ink.push(this.fillStyle);paths.push([this.fillStyle,path]);},
    stroke(){marks.push(this.strokeStyle);},fillRect(...a){marks.push(this.fillStyle);ink.push(this.fillStyle);point(...a);}};
  paintTraffic(c,(x,y,z)=>{vertices.push([x,y,z]);return project(x,y,z);},0,0,...direction,kind,id,night,
    {outfit:'red'},{player:true,model,paint:1,t:.1,...motion},!!night);
  assert.equal(stack,0);
  return {marks,ink,vertices,paths,project};
}

test('player car silhouettes follow the chosen model, leaving regular traffic ID 18 alone',()=>{
  for(const model of cars){
    const {half,width,height}=bodies[model],{vertices}=scene(model);
    assert.ok(vertices.some(([x,y,z])=>Math.abs(Math.hypot(x,y)-Math.hypot(half,width))<1e-6&&z===height));
    assert.deepEqual(scene(model,{id:0}).marks,scene(model).marks);
  }
  assert.deepEqual(scene('sport',{model:undefined}).marks,scene('sport').marks);
  assert.deepEqual(scene('sport',{model:undefined,player:false}).marks,scene('sedan',{player:false,id:18}).marks);
  for(const angle of [0,Math.PI,Math.PI/2])for(const overview of [false,true]){
    assert.equal(new Set(cars.map(m=>JSON.stringify(scene(m,{angle,overview}).marks))).size,4);
  }
});

test('both tyre contacts remain visible below the rear bumper as the suspension moves',()=>{
  // Inspect the last filled polygon under each tyre. Counting wheels alone
  // missed the original regression where the bumper covered them completely.
  function covers(path,x,y){
    let inside=false;
    for(let i=0,j=path.length-1;i<path.length;j=i++){
      const [a,b]=path[i],[c,d]=path[j];
      if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))inside=!inside;
    }
    return inside;
  }
  for(const m of cars)for(const suspension of [-.03,0,.05]){
    const {paths,project}=scene(m,{suspension});
    for(const side of [-1,1]){
      const [x,y]=project(...worldAxes(side*bodies[m].width*.87,-bodies[m].half+.65),0);
      const visible=paths.findLast(([,p])=>covers(p,x,y-1.5));
      assert.ok(['#16191f','#23262e'].includes(visible?.[0]),m+' '+side+' '+visible?.[0]);
    }
  }
});

test('all drivers show brake, reversing and signal lights in chase and overview',()=>{
  for(const m of models)for(const overview of [false,true]){
    const rear=scene(m,{overview,braking:true,reversing:true,hazards:true}).ink;
    assert.ok(rear.includes('#ff4126')&&rear.includes('#fffbea'),m);
    assert.equal(rear.filter(i=>i==='#ffb21c').length,2,m);
    const front=scene(m,{overview,angle:Math.PI,headlights:true,indicator:1,reversing:true}).ink;
    assert.ok(front.includes('#fffac6')&&!front.includes('#fffbea'),m);
    assert.equal(front.filter(i=>i==='#ffb21c').length,1,m);
    assert.ok(!scene(m,{overview,indicator:-1,t:.5}).ink.includes('#ffb21c'));
  }
});

test('signed wheel travel drives spokes, steering moves the front wheels, and parked poses stay still',()=>{
  for(const model of models){
    const state={angle:Math.PI/2,distance:7,speed:5,wheelDistance:0};
    const still=scene(model,state);
    assert.deepEqual(still.marks,scene(model,{...state,t:2}).marks,model);
    assert.notDeepEqual(still.marks,scene(model,{...state,wheelDistance:-.23}).marks,model);
    assert.notDeepEqual(scene(model,{speed:8,turn:1}).marks,scene(model,{speed:8,turn:-1}).marks,model);
  }
});

test('the front door opens progressively on either side without moving the car',()=>{
  for(const model of cars)for(const side of [-1,1]){
    const render=door=>scene(model,{side,angle:side*Math.PI/2,door});
    const closed=render(0),open=render(1),ajar=render(.5);
    assert.notDeepEqual(closed.marks,ajar.marks,model);
    assert.notDeepEqual(ajar.marks,open.marks,model);
    assert.deepEqual(closed.vertices.slice(0,10),open.vertices.slice(0,10));
  }
});
