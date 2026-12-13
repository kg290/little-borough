import test from 'node:test';
import assert from 'node:assert/strict';
import {drawDish} from '../dist/baner-dishes.js';

const dishes=['idli','misal','burger','chicken','bun','bao','pizza','thali','sizzler','cup','dosa','bati','biryani'];
function raster(kind){
  const pixels=Array(64*44).fill(null);
  drawDish({
    fillRect(x,y,w,h){
      assert.ok([x,y,w,h].every(Number.isInteger),kind);
      assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=64&&y+h<=44,[kind,x,y,w,h].join(' '));
      assert.match(this.fillStyle,/^#[\da-f]{6}([\da-f]{2})?$/i);
      for(let j=y;j<y+h;j++)pixels.fill(this.fillStyle,j*64+x,j*64+x+w);
    }
  },kind);
  return pixels;
}

test('the menu has a different stable pixel illustration for each meal',()=>{
  const sprites=new Set();
  for(const kind of dishes){
    const pixels=raster(kind);
    assert.deepEqual(pixels,raster(kind));
    sprites.add(JSON.stringify(pixels));
    assert.ok(new Set(pixels).size>16,kind);
  }
  assert.equal(sprites.size,dishes.length);
});

test('menu art leaves transparent margins around a full plate at 64 × 44',()=>{
  for(const kind of dishes){
    const pixels=raster(kind);
    assert.ok(pixels.filter(Boolean).length>700,kind);
    pixels.forEach((color,i)=>{
      if(i<64||i>=43*64||i%64===0||i%64===63)assert.equal(color,null,kind);
    });
  }
});
