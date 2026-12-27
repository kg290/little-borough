import {test} from 'node:test';
import assert from 'node:assert/strict';
import {paintTraffic} from '../dist/baner-traffic.js';
import {camera,drivingBearing,setBearing,viewTurn} from '../dist/baner-camera.js';
import {updateLens,nextView,driveView,changeView,instruments,accessory} from '../dist/baner-drive-view.js';

const at=()=>({overview:true,drive:{speed:0,model:'hatch'},player:{x:22,y:7,fx:1,fy:0},mode:'car',night:0,rain:false,t:0,zoom:1});
function advance(s,n=100){for(let i=0;i<n;i++){s.t+=1/60;updateLens(s,1/60);instruments(s);}}

test('cycle every driving view once and restore the street bearing',()=>{
  const s=at();
  setBearing(3);
  for(const to of ['aerial','street','chase','dashboard','overview']){
    assert.equal(nextView(s),to);
    changeView(s,to);advance(s);
    assert.equal(driveView(s),to);
    if(s.dashboard||s.chase||s.aerial)assert.ok(Math.abs(viewTurn-drivingBearing(1,0))<.001);
    else assert.equal(viewTurn,3);
  }
  s.drive=null;
  assert.equal(nextView(s),'street');changeView(s,'street');
  assert.equal(nextView(s),'overview');
  setBearing(0);
});

test('chase pulls back smoothly with speed, angles wrap, braking settles and assisted motion can be reduced',()=>{
  const s=at();
  changeView(s,'chase');advance(s);
  const slow=s.rig.distance;
  s.drive.speed=23;advance(s,1);
  const mid=s.rig.distance;
  advance(s);
  assert.ok(mid>slow&&mid<slow+.55&&s.rig.distance>slow+2);
  const fast=s.rig.distance;
  s.drive.braking=true;advance(s,18);
  assert.ok(s.rig.distance<fast);
  s.drive.braking=false;
  s.player.fx=-1;s.player.fy=.03;advance(s);
  s.player.fy=-.03;advance(s,3);
  assert.ok(Math.abs(Math.sin(s.rig.yaw))<.05);
  s.reduced=true;advance(s);
  const stationary=s.rig.distance;
  s.drive.speed=0;advance(s);
  assert.equal(s.rig.distance,stationary);
});

test('accelerating changes chase framing without regenerating a different sky every frame',()=>{
  const s=at(),heights=new Set();
  changeView(s,'chase');
  for(let i=0;i<120;i++){
    s.drive.speed=i*.2;advance(s,1);
    const cam=camera(22,7,620,350,1,0,Infinity,false,false,s.rig);
    heights.add(Math.ceil(cam.horizon));
  }
  assert.equal(heights.size,1);
});

test('the rear bumper is on-screen and road picking follows both forward-facing cameras',()=>{
  for(const view of ['chase','aerial'])for(const [w,h] of [[620,350],[330,765],[850,315]])for(const zoom of [.65,1,1.6]){
    const s=at();s.zoom=zoom;s.drive.speed=16;
    changeView(s,view);advance(s);
    const cam=camera(22,7,w,h,zoom,0,Infinity,false,false,s.rig);
    const rear=cam.project(19.5,7),front=cam.project(24.5,7,1.9);
    assert.ok(rear[1]<h*.94&&front[1]>h*.15&&rear[2]>cam.near,[view,w,h,zoom,rear,front]);
    const [x,y]=cam.ground(...cam.project(40,8));
    assert.ok(Math.hypot(x-40,y-8)<.001);
    assert.ok(cam.moving);
  }
});

test('an adjacent bus stays visible until its nose has cleared the windscreen',()=>{
  setBearing(drivingBearing(1,0));
  const cam=camera(0,0,620,350,1,0,1.42,false,true);
  let marks=0;
  const c=new Proxy({},{get:(o,k)=>o[k]??((...args)=>{
    assert.ok(args.every(n=>typeof n!=='number'||Number.isFinite(n)));
    marks++;
  })});
  paintTraffic(c,cam.vehicle||cam.project,2.5,-2.8,1,0,'bus',11,0,null,{speed:10,distance:18,doors:0,t:1});
  assert.ok(marks>50);
  assert.ok(cam.project(-3,-2)[2]<0,'the real plane still clips walls behind the camera');
  setBearing(0);
});

test('manual lamps and wipers survive weather changes, blinkers cancel and reverse has its own gear',()=>{
  const s=at(),v=s.drive;
  advance(s);assert.equal(v.headlights,false);assert.equal(v.wipers,false);
  s.rain=true;advance(s);assert.ok(v.headlights&&v.wipers);
  accessory(s,'headlights');accessory(s,'wipers');
  advance(s);
  assert.ok(!v.headlights&&!v.wipers);
  accessory(s,'left');assert.equal(v.indicator,-1);
  accessory(s,'hazards');assert.ok(!v.indicator&&v.hazards);
  accessory(s,'right');assert.ok(v.indicator===1&&!v.hazards);
  v.speed=18;v.steer=.8;advance(s);
  v.steer=0;advance(s);
  assert.equal(v.indicator,0);
  assert.ok(v.gear>=3&&v.rpm>1000&&v.rpm<8000);
  v.speed=-1;advance(s);assert.equal(v.gear,-1);
  v.speed=0;advance(s);assert.equal(v.gear,0);
});
