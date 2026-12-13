import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ranadeFacade} from '../dist/baner-ranade.js';

const {buildings}=JSON.parse(readFileSync('dist/baner.json'));
const plaza=359786407,capital=1462856901,aria=359786503;
const block=[
  [plaza,15.5,['LEGACY','गिरिजा','ज्वेलर्स']],
  [capital,23.8,['बेल्लो','Bello','by LIVSPACE','Modular Kitchens & Wardrobes','पं. ना. गाडगीळ','P.N.GADGIL','Exclusive']],
  [aria,24.7,['ARIA TOWER','ACCIOJOB','पंजाब नॅशनल बँक','punjab national bank']]
];
function draw(id,w,h,edge,night,front=true){
  const ink=new Set(),labels=new Map();
  let first,count=0;
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,id+' edge '+edge+' '+[x,y,a,d]);
      first??=[x,y,a,d];count++;ink.add(this.fillStyle);
    },
    save(){},restore(){},translate(){},rotate(){},
    fillText(word,x,y,span){
      assert.ok(x>=0&&x<w&&y>=0&&y<h&&span>0);
      labels.set(word,{x,y});
    }
  };
  const handled=ranadeFacade(g,w,h,{edge,night},{id},front);
  return {first,ink,labels,count,handled};
}
test('the jewellery and bank signs stay on their street-facing edges at both texture densities',()=>{
  for(const [id,height,names] of block){
    const p=buildings.find(b=>b.id===id).poly.slice();
    if(p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)>0)p.reverse();
    for(const [i,[x,y]] of p.entries()){
      const [u,v]=p[(i+1)%p.length],front=u-x>Math.abs(y-v);
      for(const scale of [7,14]){
        const w=Math.round(Math.hypot(u-x,v-y)*scale),h=Math.round(height*scale);
        const day=draw(id,w,h,i,0),dark=draw(id,w,h,i,1);
        assert.ok(day.handled);
        assert.deepEqual(day.first,[0,0,w,h]);
        assert.deepEqual(day.labels,dark.labels);
        assert.notDeepEqual(day.ink,dark.ink);
        assert.ok(day.ink.size>10);
        if(w>140)assert.ok(day.count>100);
        for(const text of names)assert.equal(day.labels.has(text),front,id+' '+text+' '+i);
      }
    }
    const overhead=draw(id,40,Math.round(height*6),undefined,.5);
    for(const text of names)assert.ok(overhead.labels.has(text));
    assert.equal(draw(id,50,100,undefined,.5,false).labels.size,0);
  }
  assert.equal(draw(359924624,54,105,0,0).handled,false);
});

test('Bello and AccioJob stay above the bilingual jewellery and bank panels',()=>{
  const shops=draw(capital,286,333,0,0).labels;
  assert.ok(shops.get('बेल्लो').x<shops.get('Bello').x);
  assert.equal(shops.get('Bello').y,shops.get('by LIVSPACE').y);
  assert.ok(shops.get('by LIVSPACE').y<shops.get('Modular Kitchens & Wardrobes').y);
  assert.ok(shops.get('P.N.GADGIL').y>shops.get('पं. ना. गाडगीळ').y+30);
  assert.ok(shops.get('P.N.GADGIL').x<70);
  const bank=draw(aria,126,346,0,.5).labels;
  assert.ok(bank.get('ACCIOJOB').y<bank.get('punjab national bank').y);
  assert.ok(bank.get('पंजाब नॅशनल बँक').x<bank.get('punjab national bank').x);
});
