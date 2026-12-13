import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {paintStreetWall} from '../dist/baner-buildings.js';
const row=JSON.parse(readFileSync('dist/baner.json')).buildings.find(b=>b.id===1462856918);

function paint(edge,night){
  const words=new Map(),rects=[];
  const c=new Proxy({
    createLinearGradient(){return {addColorStop(){}};},
    fillText(word,x,y,w){words.set(word,[x,y,w]);},
    fillRect(x,y,w,h){rects.push([x,y,w,h,this.fillStyle]);}
  },{get:(o,k)=>o[k]??(()=>{})});
  paintStreetWall(c,row,193,37,false,true,night,edge);
  return {words,rects};
}
test('the five shops face north and keep their order even when an end wall has a larger projection',()=>{
  const labels=['PARIHAR CYCLES','सासरवाडी','7A','टॉय हाऊस','DAKSHIN TIFFINS'];
  for(const night of [0,.5,1]){
    const {words}=paint(2,night);
    let last=0;
    for(const word of labels){
      assert.ok(words.has(word),word);
      const [x,y,w]=words.get(word);
      assert.ok(x>last&&y>0&&y<37&&w>0);
      last=x;
    }
    for(const edge of [0,1,3])assert.equal(paint(edge,night).words.size,0);
  }
  assert.notDeepEqual(paint(2,0).rects,paint(2,1).rects);
});
