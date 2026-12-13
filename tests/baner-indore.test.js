import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indoreFacade} from '../dist/baner-indore.js';

const {buildings}=JSON.parse(readFileSync('dist/baner.json'));
const jyoti=1462856903,traya=1462856904,indore=1482855408,achal=359924624;
const block=[
  [jyoti,6.4,['ज्योती मिनी मार्केट']],
  [traya,10.8,['BALAJI MOBILE','Traya.','त्राया.','HAIR CLINIC','POONA PROPERTIES','बाणेर फार्मा','BANER PHARMA']],
  [indore,12.7,['TASTE OF','इंदौर']],
  [achal,15,['ACHAL LEELA','DARSHAN','Kool Look','FASHION']]
];
function draw(id,edge,night,w,h,front=true){
  const labels=new Map(),colors=new Set();
  let first,count=0;
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&x+a<=w&&y>=0&&y+d<=h&&a>0&&d>0,id+' edge '+edge+' '+[x,y,a,d]);
      colors.add(this.fillStyle);count++;
      first??=[x,y,a,d];
    },
    fillText(word,x,y,span){
      assert.ok(x>=0&&x<w&&y>=0&&y<h&&span>0);
      labels.set(word,{x,y});
    }
  };
  const handled=indoreFacade(g,w,h,{edge,night},{id},front);
  return {handled,labels,colors,first,count};
}

test('the lane behind the shops stays unsigned in daylight and after dark',()=>{
  for(const [id,height,names] of block){
    const p=buildings.find(b=>b.id===id).poly.slice();
    if(p.reduce((sum,[x,y],i)=>sum+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)>0)p.reverse();
    for(const [i,[x,y]] of p.entries()){
      const [u,v]=p[(i+1)%p.length],street=u-x>Math.abs(y-v);
      const w=Math.round(Math.hypot(x-u,y-v)*7),h=Math.round(height*7);
      const day=draw(id,i,0,w,h),night=draw(id,i,1,w,h);
      assert.ok(day.handled);
      assert.deepEqual(day.first,[0,0,w,h]);
      assert.deepEqual(day.labels,night.labels);
      assert.notDeepEqual(day.colors,night.colors);
      if(w>400)assert.ok(day.count>300,'missing window bays on Achal Leela-Darshan');
      if(street)assert.ok(day.colors.size>20,'missing storefront detail');
      const overview=draw(id,undefined,.5,Math.round(w*.5),Math.round(h*.85),street);
      for(const name of names){
        assert.equal(day.labels.has(name),street,name+' street '+i);
        assert.equal(overview.labels.has(name),street,name+' overview '+i);
      }
    }
  }
  const other=draw(359567489,0,0,93,182);
  assert.ok(!other.handled&&!other.count);
});

test('the three neighbouring shops stay in street order beneath the property office',()=>{
  const s=draw(traya,0,0,105,76).labels;
  assert.ok(s.get('BALAJI MOBILE').x<s.get('त्राया.').x);
  assert.ok(s.get('Traya.').x<s.get('BANER PHARMA').x);
  assert.ok(s.get('POONA PROPERTIES').y<s.get('Traya.').y);
  assert.ok(s.get('बाणेर फार्मा').y<s.get('BANER PHARMA').y);
  const a=draw(achal,0,0,54,105).labels;
  assert.ok(a.get('ACHAL LEELA').y<a.get('Kool Look').y);
});
