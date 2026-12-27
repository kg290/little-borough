import test from 'node:test';
import assert from 'node:assert/strict';
import {camera,worldAxes} from '../dist/baner-camera.js';
import {paintTraffic,overviewVehicle} from '../dist/baner-traffic.js';
import {forwardGap,trafficBody} from '../dist/baner-vehicles.js';
import {wetMotion} from '../dist/baner-atmosphere.js';

function draw(angle,{depth=0,lateral=0,id=0,night=0,motion={},view='street'}={}){
  const cam=camera(0,0,620,349,1,0,Infinity,false,view==='dashboard');
  const foot=worldAxes(lateral,depth),dir=worldAxes(Math.sin(angle),Math.cos(angle));
  const project=view==='overview'?overviewVehicle((x,y,z)=>[310+(x-y)*7,175+(x+y)*3.5-z*7],...foot):cam.vehicle;
  const marks=[],wheels=[];
  let stack=0;
  function coords(...args){
    assert.ok(args.every(Number.isFinite));
    marks.push(args);
  }
  const c={
    save(){stack++;},restore(){stack--;},beginPath(){},closePath(){},
    lineTo:coords,moveTo:coords,transform:coords,fillText(word,...a){marks.push(word);coords(...a);},
    ellipse(...a){coords(...a);if(this.fillStyle==='#16191f')wheels.push(a);},
    fill(){marks.push(this.fillStyle);},stroke(){marks.push(this.strokeStyle);},
    fillRect(...a){this.fill();coords(...a);}
  };
  paintTraffic(c,project,...foot,...dir,'truck',id,night,null,motion);
  assert.equal(stack,0);
  return {marks,wheels};
}

test('freight traffic uses its own footprint for following distances and wet tyre tracks',()=>{
  const body=trafficBody('truck',12);
  assert.deepEqual(body,{half:4.3,width:1.35,height:3.65});
  const truck={...body,x:10,y:0,dx:1,dy:0};
  assert.equal(forwardGap(0,0,1,0,1,2,truck),10-2-body.half);
  const rays=[],tracks=[];
  const project=(x,y,z)=>[320+x*10,160+y*10-z*10,19];
  const c=new Proxy({canvas:{width:640,height:360},
    moveTo(x,y){this.start=[x,y];},stroke(){if(this.strokeStyle==='#122e4592')tracks.push(this.start);},
    createLinearGradient(x,y){rays.push([x,y]);return {addColorStop(){}};}},
    {get:(o,k)=>o[k]??(()=>{})});
  wetMotion(c,project,{traffic:{},night:1,wet:1,t:1},0,0,1,0,'truck',12,{speed:16});
  assert.deepEqual(rays,[-1,1].map(side=>[320+body.half*10,160+body.width*.79*side*10]));
  assert.deepEqual(tracks,[-1,1].map(side=>[320-body.half*.66*10,160+body.width*.79*side*10]));
});

test('cab, cargo and three axles stay stable across headings, speed and camera changes',()=>{
  for(const view of ['overview','street','dashboard']){
    for(let i=0;i<16;i++){
      const depth=view==='dashboard'?9:0;
      const {marks}=draw(i*Math.PI/8,{view,depth,id:i,motion:{speed:21,distance:470.1}});
      assert.ok(marks.length>40);
    }
  }
  const side=Math.PI/2,near=draw(side),far=draw(side,{depth:120});
  assert.equal(near.wheels.length,3);
  assert.ok(far.marks.length<near.marks.length/3);
  assert.deepEqual(near,draw(side,{motion:{t:21}}));
  assert.notDeepEqual(near,draw(side,{motion:{distance:.45}}));
  assert.notDeepEqual(near,draw(side,{id:1}));
});

test('the lettering faces following drivers and the lorry stays visible as it passes the dashboard',()=>{
  const view='dashboard';
  assert.ok(draw(0,{view,depth:12}).marks.includes('HORN OK'));
  assert.ok(!draw(Math.PI,{view,depth:12}).marks.includes('HORN OK'));
  assert.ok(!draw(0,{view,depth:95}).marks.includes('HORN OK'));
  for(const lateral of [-4,4]){
    for(let depth=7;depth>=0;depth-=.25){
      assert.ok(draw(0,{view,lateral,depth}).marks.length>10);
    }
  }
});

test('braking and headlights face the correct ends and a lane change signals independently of steering',()=>{
  for(const depth of [0,110]){
    const motion={braking:true,indicator:1,t:.1};
    const rear=draw(0,{night:1,motion,depth}).marks;
    const front=draw(Math.PI,{night:1,motion,depth}).marks;
    assert.ok(rear.includes('#ff4126')&&!front.includes('#ff4126'));
    assert.ok(front.includes('#fffac6')&&!rear.includes('#fffac6'));
    assert.equal(rear.filter(m=>m==='#ffb21c').length,1);
    assert.ok(!draw(0,{motion:{...motion,t:.5},depth}).marks.includes('#ffb21c'));
    assert.equal(draw(0,{motion:{hazards:true},depth}).marks.filter(m=>m==='#ffb21c').length,2);
    assert.ok(!draw(0,{depth}).marks.includes('#ff4126'));
  }
});
