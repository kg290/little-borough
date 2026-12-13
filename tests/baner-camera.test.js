import test from 'node:test';
import assert from 'node:assert/strict';
import {camera,streetDirection,viewAxes,radarRotation,spriteDirection,turnStreet,viewTurn} from '../dist/baner-camera.js';
import {iso,travelSpeed} from '../dist/baner-world.js';

test('the low camera looks past Syngenta with Baner Road ahead on the right',()=>{
  const a=[-36.1,22.2],b=[16.4,45.6];
  const cam=camera(...a,640,360,1);
  const [u,v]=cam.project(...a),[x,y,d]=cam.project(...b);
  assert.ok(iso(...b)[1]>iso(...a)[1]);
  assert.ok(d>cam.distance&&y<v&&x>u&&x<cam.w);
  assert.ok(v>=360*.65&&cam.horizon>0&&cam.horizon<y);
  assert.ok(Math.atan2(cam.eye,cam.distance)<Math.PI/8);
  assert.ok(cam.project(...b,4)[1]<y);
  assert.equal(cam.ground(100,cam.horizon),null);
  assert.ok(viewAxes(1,1)[1]>0);
});

test('steering, road taps and depth agree on desktop and phone at every zoom',()=>{
  for(const [w,h] of [[640,360],[330,715]])for(const zoom of [.65,1,1.6]){
    const cam=camera(304,-395,w,h,zoom),[x,y]=cam.project(304,-395);
    for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0],[.4,-.5]]){
      const [dx,dy]=streetDirection(a,b);
      assert.ok(Math.abs(Math.hypot(dx,dy)-Math.hypot(a,b))<1e-7);
      const spot=[304+dx*2,-395+dy*2];
      const [u,v]=cam.project(...spot);
      const [east,south]=cam.ground(u,v);
      assert.ok(Math.hypot(east-spot[0],south-spot[1])<1e-7);
      if(a)assert.ok((u-x)*a>0);
      if(b)assert.ok((v-y)*b>0);
    }
  }
  assert.equal(travelSpeed('walk'),6.2);
});

test('both Baner Road approaches lead into the distance with stable framing across zooms',()=>{
  for(const [w,h] of [[620,349],[330,714],[864,315]]){
    for(const [start,end] of [[[-36.1,22.2],[16.4,45.6]],[[1,27],[41,56.5]]]){
      let previous=0;
      for(const zoom of [.65,1,1.6]){
        const cam=camera(...start,w,h,zoom);
        const [x,y]=cam.project(...start),[u,v]=cam.project(...end);
        assert.ok(Math.abs(x-w/2)<1e-6&&Math.abs(y-h*(w<h?.615:.70))<1e-6);
        assert.ok(u>x&&v<y&&v>cam.horizon);
        const apparentHeight=y-cam.project(...start,2)[1];
        assert.ok(apparentHeight>previous);
        previous=apparentHeight;
        assert.equal(cam.ground(x,cam.horizon+1),null);
      }
    }
  }
});

test('the road is angled slightly right of the lens, and the Syngenta pier stays in frame',()=>{
  const [right,ahead]=viewAxes(52.5,23.4);
  const yaw=Math.atan2(right,ahead)*180/Math.PI;
  assert.ok(yaw>34&&yaw<39);
  for(const [w,h] of [[620,349],[330,714]])for(const start of [[-34,31.5],[-36,22]]){
    const cam=camera(...start,w,h,1);
    for(const point of [[-7.7,.9,28],[20.3,5.5,28],[-5,1.3,3.7],[6.3,3.2,0]]){
      const [u,v]=cam.project(...point);
      assert.ok(u>0&&u<w&&v>0&&v<h);
    }
  }
  const fromGate=camera(-18,23.5,620,349,1);
  const [u,v]=fromGate.project(-5,1.3,3.7);
  assert.ok(u>0&&u<620&&v>40&&v<300);
});

test('turning to inspect the shops rotates street taps, movement and the radar together',()=>{
  const initial=viewTurn;
  try{
    turnStreet(-1);
    assert.equal(viewTurn,7);
    for(let i=0;i<8;i++){
      turnStreet(1);
      assert.equal(viewTurn,i);
      const cam=camera(-28,-41,620,349,1);
      const [dx,dy]=streetDirection(0,-1);
      const target=[-28+dx*18,-41+dy*18];
      const [u,v]=cam.project(...target);
      assert.ok(Math.abs(u-cam.center)<1e-6);
      assert.ok(v<cam.project(-28,-41)[1]);
      const [x,y]=cam.ground(u,v);
      assert.ok(Math.hypot(x-target[0],y-target[1])<1e-6);
      assert.ok(Math.abs(dy*Math.cos(radarRotation)+dx*Math.sin(radarRotation)+1)<1e-6);
    }
  }finally{turnStreet(initial-viewTurn);}
});


test('the player, bike and minimap face up when walking forward after turning the camera',()=>{
  for(const [a,b] of [[0,-1],[1,0],[0,1],[-1,0]]){
    const [x,y]=streetDirection(a,b);
    assert.ok(Math.abs(x*Math.cos(radarRotation)-y*Math.sin(radarRotation)-a)<1e-8);
    assert.ok(Math.abs(y*Math.cos(radarRotation)+x*Math.sin(radarRotation)-b)<1e-8);
    const [fx,fy]=spriteDirection(x,y);
    assert.ok(Math.abs((fx-fy)*Math.SQRT1_2-a)<1e-8);
    assert.ok(Math.abs((fx+fy)*Math.SQRT1_2-b)<1e-8);
  }
});
