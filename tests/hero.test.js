import test from 'node:test';
import assert from 'node:assert/strict';
import {poseCell,dyeCloth} from '../dist/hero.js';

test('use the original 4 x 4 walker sheet for all player poses',()=>{
  for(const [rear,side,first] of [[false,false,0],[true,false,4],[false,true,8]]){
    assert.equal(poseCell({},rear,side),first);
    const walk=phase=>poseCell({moving:true,step:phase*Math.PI/2},rear,side);
    assert.deepEqual([0,1,2,3].map(walk),[first+1,first+2,first+3,first]);
    assert.equal(poseCell({moving:true,reduced:true,step:3},rear,side),first);
    assert.equal(poseCell({seated:true},rear,side),12+Number(rear));
    assert.equal(poseCell({riding:true},rear,side),14+Number(rear));
  }
});

test('unlocked dyes preserve skin, satchel, transparency and jacket shading',()=>{
  const width=160,data=new Uint8ClampedArray(width*176*4);
  const index=(y,x=20)=>(width*y+x)*4;
  for(const row of [0,44,88,132]){
    const offset=row+(row===132?7:0);
    data.set([176,84,42,255],index(offset+5));
    data.set([176,84,42,255],index(offset+11));
    data.set([31,76,78,255],index(offset+15));
    data.set([60,116,113,255],index(offset+18));
    data.set([145,89,47,255],index(offset+20));
  }
  const results=new Set();
  for(const outfit of ['red','teal','gold','violet']){
    const dyed=data.slice();dyeCloth(dyed,width,outfit);
    if(outfit==='red')assert.deepEqual(dyed,data);
    results.add(dyed.slice(index(15),index(15)+3).join(','));
    for(const offset of [0,44,88,139]){
      for(const y of [11,20])assert.deepEqual(dyed.slice(index(offset+y),index(offset+y)+4),data.slice(index(offset+y),index(offset+y)+4));
      assert.equal(dyed[index(offset+15,0)+3],0);
      assert.ok(dyed[index(offset+18)]>dyed[index(offset+15)]);
    }
  }
  assert.equal(results.size,4);
});
