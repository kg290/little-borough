import test from 'node:test';
import assert from 'node:assert/strict';
import {deflateSync} from 'node:zlib';
import {decodeBlock,estimate,pixel} from '../scripts/baner-heights.mjs';

test('the 4 m grid spans both UTM tiles from Amar Paradigm',()=>{
  assert.deepEqual(pixel([0,0]).map(Math.floor),[2637,2274]);
  assert.deepEqual(pixel([3000,1500]).map(Math.floor),[3384,2654]);
});

test('floating TIFF predictor resets each row and reverses byte shuffling',()=>{
  const data=deflateSync(Buffer.from([63,1,64,128,0,0,0,0,64,128,128,192,0,0,0,0]));
  assert.deepEqual([...decodeBlock(data,2)],[1,2,3,-2]);
  assert.throws(()=>decodeBlock(data,3));
});

test('height follows the actual roof, excluding the tower in the courtyard',()=>{
  const L=[[0,0],[6,0],[6,2],[2,2],[2,7],[0,7]];
  const sample=(x,y)=>{
    assert.ok(x<2||y<2,'sample outside the L-shaped footprint');
    return x===0&&y===0?[92,.99]:[12,.8];
  };
  assert.equal(estimate(L,'yes',sample),12);
  assert.equal(estimate(L.toReversed(),'yes',sample),12);
});

test('poor support, tiny footprints and sheds retain the map fallback',()=>{
  const poly=[[0,0],[5,0],[5,5],[0,5]];
  assert.equal(estimate(poly,'yes',()=>[-99,-99]),undefined);
  assert.equal(estimate(poly,'yes',()=>[16,1.1]),undefined);
  assert.equal(estimate(poly,'yes',x=>x===2?[48,.9]:[6,.12]),undefined);
  assert.equal(estimate(poly,'shed',()=>[48,.95]),undefined);
  assert.equal(estimate([[0,0],[1,0],[1,1],[0,1]],'yes',()=>[50,.95]),undefined);
  assert.equal(estimate([[0,0],[2,0],[2,2],[0,2]],'yes',()=>[48,.95]),undefined);
});

test('Baner calibration keeps separate low roofs and moderates high-rise overestimates',()=>{
  const poly=[[0,0],[8,0],[8,8],[0,8]];
  assert.equal(estimate(poly,'apartments',()=>[10,.8]),14);
  assert.equal(estimate(poly,'house',()=>[10,.8]),10);
  assert.equal(estimate(poly,'commercial',()=>[80,.8]),58);
});
