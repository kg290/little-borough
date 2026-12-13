import test from 'node:test';
import assert from 'node:assert/strict';
import {isDeepStrictEqual} from 'node:util';
import {pickup} from '../dist/baner-pickup.js';

function frame(t){
  const marks=[];
  function point(x,y){
    assert.ok(x>=-23&&x<=23&&y>=-35&&y<=0,'outside the pickup panel '+[x,y]);
  }
  pickup({
    fillRect(x,y,w,h){
      point(x,y);point(x+w,y+h);
      assert.ok(w>0&&h>0);
      marks.push([x,y,w,h,this.fillStyle]);
    },
    beginPath(){},moveTo:point,lineTo:point,stroke(){}
  },t);
  return marks;
}
test('the parked pickup stays grounded while only a loose corner of the tarp flutters',()=>{
  const parked=frame(0),ground=parked.filter(([,y,,h])=>y+h===0);
  assert.ok(parked.some(([,y,w])=>y===-35&&w>16));
  assert.ok(parked.some(([,y,w,h])=>y<=-21&&w>=25&&y+h===-10));
  assert.ok(ground.some(([x])=>x< -10)&&ground.some(([x])=>x>8));
  const frames=Array.from({length:48},(_,i)=>frame(i/10));
  assert.deepEqual(frame(.4),frame(.4));
  const moving=frames.filter(f=>!isDeepStrictEqual(f,parked));
  assert.ok(moving.length>0&&moving.length<frames.length/2);
  for(const f of moving){
    assert.deepEqual(f.filter(([x,y])=>x<15||y> -10),parked.filter(([x,y])=>x<15||y> -10));
  }
});
