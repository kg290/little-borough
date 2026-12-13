import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms} from '../dist/rooms.js';
import {street} from '../dist/street-art.js';
import {cameraSize} from '../dist/render.js';
import {project,screenDirection} from '../dist/world.js';
import {drawPerson} from '../dist/actors.js';

test('the play angle keeps the original character proportions and leaves portraits alone',()=>{
  const [w,h]=cameraSize(street,1366,768,1);
  function aspect(id){
    let ratio=1;
    const ctx={canvas:{id},save(){},restore(){},translate(){},fillRect(){},
      scale(x,y){ratio*=Math.abs(y/x);}};
    drawPerson(ctx,[0,0]);
    return ratio;
  }
  assert.ok(Math.abs(aspect('world')*(768/h)/(1366/w)-1)<.005);
  assert.equal(aspect('portrait'),1);
});

test('play view has a slightly steeper diamond and preserves diagonal screen movement',()=>{
  for(const [w,h] of [[1366,768],[390,844],[844,390]]){
    for(const scene of [street,rooms.home]){
      const [u,v]=cameraSize(scene,w,h,1);
      const [x,y]=project(1,0);
      const slope=(y*h/v)/(x*w/u);
      assert.ok(slope>.53&&slope<.56);
      const [dx,dy]=project(...screenDirection(1,1));
      assert.ok(Math.abs(dx*w/u-dy*h/v)<.25);
    }
  }
});

test('compact floors fill the play view on desktop, wide and portrait screens',()=>{
  for(const room of Object.values(rooms)){
    const [l,t,r,b]=room.bounds,diamondWidth=(r-l+b-t)*16;
    const [desktopWidth]=cameraSize(room,1539,839,1);
    assert.ok(desktopWidth<diamondWidth,room.id+' default view');
    const [overviewWidth]=cameraSize(room,1539,839,0);
    assert.ok(overviewWidth>=diamondWidth,room.id+' floor overview');
    const [phoneWidth,phoneHeight]=cameraSize(room,390,844,1);
    assert.ok(phoneWidth>=140&&phoneHeight<=352,room.id+' portrait');
    const [,wideHeight]=cameraSize(room,2400,820,1);
    assert.ok(wideHeight<200&&wideHeight>145,room.id+' ultrawide');
  }
});

test('walking frames the nearby street with a wider view one step away',()=>{
  assert.equal(cameraSize(street,1539,839,1)[0],492);
  assert.ok(cameraSize(street,1539,839,0)[0]>=630);
  assert.equal(cameraSize(street,390,844,1)[0],246);
  for(const scene of [street,rooms.greenhouse]){
    const widths=[0,1,2,3].map(zoom=>cameraSize(scene,1280,720,zoom)[0]);
    assert.ok(widths.every((width,i)=>i===0||width<widths[i-1]));
  }
});
