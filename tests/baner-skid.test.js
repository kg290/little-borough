import test from 'node:test';
import assert from 'node:assert/strict';
import {paintAtmosphere} from '../dist/baner-atmosphere.js';
import {camera} from '../dist/baner-camera.js';
import {iso} from '../dist/baner-world.js';

const overhead=(x,y,z)=>iso(x,y,z,320,150);
function state(){
  return {t:0,night:0,wet:0,mode:'car',player:{x:0,y:0,fx:1,fy:0},
    drive:{speed:14,distance:0,model:'hatch',level:0,skid:.85,slip:.31,handbrake:true}};
}
function frame(s,cam){
  const lines=[],spray=[];
  const c={canvas:{width:640,height:360},save(){},restore(){},beginPath(){},
    moveTo(x,y){this.a=[x,y];},lineTo(x,y){this.b=[x,y];},
    stroke(){lines.push({a:this.a,b:this.b,alpha:this.globalAlpha,width:this.lineWidth});},
    fillRect(x,y){spray.push([x,y]);}};
  paintAtmosphere(c,cam?.project||overhead,s,{roads:[],buildings:[]},()=>{},()=>true,null,cam);
  return {lines,spray};
}
function roll(s,cam){
  frame(s,cam);
  s.t+=.08;s.player.x+=Math.sign(s.drive.speed);s.drive.distance++;
  return frame(s,cam);
}

test('dry rubber needs real movement and a handbrake skid, then fades where the rear wheels passed',()=>{
  for(const option of [{speed:0},{speed:1},{handbrake:false},{skid:0}]){
    const s=state();Object.assign(s.drive,option);
    assert.equal(roll(s).lines.length,0);
  }
  const s=state(),light=state();light.drive.skid=.23;
  const {lines}=roll(s);
  assert.equal(lines.length,2);
  assert.ok(roll(light).lines[0].alpha<lines[0].alpha);
  s.t+=2;s.drive.handbrake=false;s.player.x=7;
  const old=frame(s).lines;
  assert.deepEqual(old.map(l=>l.a),lines.map(l=>l.a));
  assert.ok(old[0].alpha>0&&old[0].alpha<lines[0].alpha);
  s.t+=8;assert.equal(frame(s).lines.length,0);
});

test('a turn recorded from Dashboard stays on the same elevated wheel paths in Street and Overview',()=>{
  const s=state();s.drive.level=7;s.dashboard=true;
  const dash=camera(0,0,640,360,1,7,1.42,false,true);
  roll(s,dash);
  Object.assign(s.player,{x:1.7,y:.5,fx:.8,fy:.6});s.t+=.08;s.drive.distance++;
  s.dashboard=false;
  const street=camera(1.7,.5,640,360,1,7);
  for(const cam of [street,null]){
    const project=cam?.project||overhead;
    const {lines}=frame(s,cam);
    assert.equal(lines.length,4);
    const tyre=.99*.79;
    const end=project(1.7-1.37*.8+.6*tyre,.5-1.37*.6-.8*tyre,7).slice(0,2);
    assert.ok(lines.some(l=>Math.hypot(l.b[0]-end[0],l.b[1]-end[1])<.001));
    assert.deepEqual(frame(s,cam).lines,lines);
  }
});

test('wet spray grows with speed and sliding, fades at rest and respects reduced motion',()=>{
  for(const cam of [null,camera(0,0,640,360,1)]){
    const s=state();s.wet=.92;s.drive.skid=0;s.drive.speed=4;
    const slow=roll(s,cam);
    s.drive.speed=12;
    const fast=frame(s,cam);
    s.drive.skid=.9;
    const slide=frame(s,cam);
    assert.ok(slow.spray.length>0&&slow.spray.length<fast.spray.length);
    assert.ok(slide.spray.length>fast.spray.length);
    s.drive.speed=0;s.t+=3;
    assert.deepEqual(frame(s,cam),{lines:[],spray:[]});
    s.reduced=true;s.drive.speed=14;
    assert.deepEqual(roll(s,cam),{lines:[],spray:[]});
  }
});

test('reverse tracks follow travel without spanning recovery, long jumps or a clock reset',()=>{
  const s=state();s.wet=1;s.drive.speed=-4;s.drive.handbrake=false;
  const {lines}=roll(s);
  assert.equal(lines.length,2);
  assert.ok(lines.every(l=>l.a[0]>l.b[0]));
  s.player.x-=3;s.drive={...s.drive};s.t+=.08;
  const recovered=frame(s).lines;
  assert.equal(recovered.length,2);
  assert.deepEqual(recovered.map(l=>l.b),lines.map(l=>l.b));
  s.player.x=60;s.t+=.08;
  assert.equal(frame(s).lines.length,2);
  s.t=0;assert.equal(frame(s).lines.length,0);
});

test('continuous slides have a fixed drawing budget and two-wheelers leave one line',()=>{
  const s=state();s.mode=s.drive.model='motorcycle';
  assert.equal(roll(s).lines.length,1);
  let count;
  for(let i=0;i<200;i++){
    s.t+=.025;s.player.x+=.6;s.drive.distance+=.6;
    count=frame(s).lines.length;
  }
  assert.ok(count>10&&count<=72);
});
