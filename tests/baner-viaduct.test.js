import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {railFrames} from '../dist/baner-viaduct.js';

test('curved Metro spans meet across split ways at the full track width',()=>{
  const {roads}=JSON.parse(readFileSync('dist/baner.json'));
  const frames=railFrames(roads);
  const a=roads.find(r=>r.id===1481571372),b=roads.find(r=>r.id===1481571375);
  assert.equal(frames.get(a).at(-1),frames.get(b)[0]);
  let bends=0;
  for(const [r,line] of frames){
    assert.equal(r.kind,'rail');
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b.x-a.x,dy=b.y-a.y;
      const len=Math.hypot(dx,dy);
      if(len===0)continue;
      for(const p of [a,b]){
        const width=(p.v*dx-p.u*dy)/len;
        assert.ok(Math.abs(width-1)<1e-7,'Deck joint on '+r.id);
        if(Math.hypot(p.u,p.v)>1.0001)bends++;
      }
    }
  }
  assert.ok(bends>50);
});
