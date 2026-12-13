import test from 'node:test';
import assert from 'node:assert/strict';
import {elevation,relief,terrain} from '../scripts/baner-elevation.mjs';

test('point-aligned Copernicus pixels use metres east and south from Amar Paradigm',()=>{
  const tile=Float32Array.from({length:1024**2},(_,i)=>600+(i%1024-700)*.02+(Math.floor(i/1024)-500)*.03);
  assert.ok(Math.abs(elevation(tile,0,0)-601.74024)<.001);
  assert.ok(Math.abs(elevation(tile,105561.833/3600,0)-601.76024)<.001);
  assert.ok(Math.abs(elevation(tile,0,110686.936/3600)-601.77024)<.001);
  assert.throws(()=>elevation(tile,30000,0));
});

test('terrain removes isolated towers and pits while retaining a broad ridge',()=>{
  const cols=21,source=Array.from({length:cols*21},(_,i)=>i%cols>=8&&i%cols<=13?670:555);
  source[cols*7+3]=608;
  source[cols*13+15]=511;
  const grid=relief(source,cols);
  assert.equal(grid[cols*7+3],555);
  assert.equal(grid[cols*13+15],555);
  assert.equal(grid[cols*10+10],670);
});

test('the skyline grid spans the district with a margin and no clipped border',()=>{
  const {left,top,step,rows,cols,values}=terrain(new Float32Array(1024**2).fill(559.6));
  assert.equal(values.length,rows*cols);
  assert.equal(step,30);
  assert.ok(left<=-4500&&left+step*(cols-1)>=6000);
  assert.ok(top<=-4300&&top+step*(rows-1)>=4800);
  assert.ok(values.every(h=>h===560));
  assert.throws(()=>terrain(new Float32Array(1024**2).fill(-32768)),/Invalid Pune elevation/);
});
