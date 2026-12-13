import test from 'node:test';
import assert from 'node:assert/strict';
import {packMap} from '../scripts/production.mjs';
import {unpackMap} from '../dist/baner-data.js';

test('production map packing is lossless and resets the origin between features',()=>{
  const original={
    roads:[{name:'A',poly:[[27.1,-3.2],[27,-1]]},{poly:[[-0.2,4],[1,3.5]]}],
    buildings:[{poly:[[1,1],[1.01,2],[3,1]]}],areas:[{poly:[]}]
  };
  const packed=JSON.parse(packMap(structuredClone(original)));
  assert.deepEqual(unpackMap(packed),original);
  assert.equal(unpackMap(original),original,'preview data needs no conversion');
});

test('a large directory takes less space without dropping optional fields or rounding coordinates',()=>{
  const places=Array.from({length:100},(_,i)=>({
    id:6100000009-i,x:-28.4,y:i/10,kind:'bus_stop',name:'Stop '+i,
    ...(i%2?{covered:false}:{})
  }));
  const original={roads:[],areas:[{poly:[[1,0],[2,1]],name:null}],buildings:[],places};
  const packed=packMap(structuredClone(original));
  assert.ok(packed.length<JSON.stringify(original).length,'repeated directory fields should be packed');
  assert.deepEqual(unpackMap(JSON.parse(packed)),original);
});

test('signed terrain changes round trip and cannot be applied twice',()=>{
  const terrain={values:[101,100,102,102,98],width:5,height:1};
  const packed=JSON.parse(packMap(terrain));
  assert.deepEqual(packed.values,[101,-1,2,0,-4]);
  assert.deepEqual(unpackMap(packed),terrain);
  assert.deepEqual(unpackMap(packed),terrain);
});
