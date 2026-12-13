import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {megaplexFacade} from '../dist/baner-megaplex.js';

const {buildings}=JSON.parse(readFileSync('dist/baner.json'));
const meg=359719405,cube=1496288689,hospital=1122248412,street=1389330294,pizza=1122248413;
const views=[
  [meg,26.5,['IDeaS','A SAS COMPANY','Sodales Labs India','Amar Megaplex','डी मार्ट']],
  [cube,18.5,[]],
  [hospital,28,['manipal','hospitals','LIFE’S ON']],
  [street,29,['45 Baner STREET','RAICHANDANI','SK','ATITHI']],
  [pizza,21,['Domino’s','Veda’s Dental']]
];
function paint(id,edge,w,h,night,front){
  const labels=new Map(),colors=new Set();
  let first,count=0;
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,id+' edge '+edge+' at '+[x,y,a,d]);
      first??=[x,y,a,d];count++;colors.add(this.fillStyle);
    },
    fillText(text,x,y,span){
      assert.ok(x>=0&&x<=w&&y>=0&&y<=h&&span>0);
      labels.set(text,{x,y});
    }
  };
  const handled=megaplexFacade(g,w,h,{edge,night},{id},front);
  return {handled,labels,colors,first,count};
}
test('the retail and hospital names face the divided road, with the recessed return left blank',()=>{
  for(const [id,height,words] of views){
    const p=buildings.find(b=>b.id===id).poly.slice();
    if(p.reduce((sum,[x,y],i)=>sum+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)>0)p.reverse();
    for(const [i,[x,y]] of p.entries()){
      const [u,v]=p[(i+1)%p.length],w=Math.round(Math.hypot(u-x,v-y)*7),h=Math.round(height*7);
      const main=id===meg?u-x>30:id===hospital?x-u>20:x-u>Math.abs(y-v);
      const day=paint(id,i,w,h,0),night=paint(id,i,w,h,1);
      assert.equal(day.handled,true);
      assert.deepEqual(day.first,[0,0,w,h]);
      assert.deepEqual(day.labels,night.labels);
      assert.notDeepEqual(day.colors,night.colors);
      if(w>=360)assert.ok(day.count>300&&day.colors.size>10,'plain flank '+id);
      for(const text of words)assert.equal(day.labels.has(text),main,id+' edge '+i+' '+text);
    }
  }
});

test('Amar Megaplex tenants, restaurant deck and dental directory retain their order',()=>{
  const shops=paint(meg,0,283,186,.5).labels;
  assert.ok(shops.get('IDeaS').x<shops.get('Sodales Labs India').x);
  assert.ok(shops.get('Sodales Labs India').x<shops.get('Amar Megaplex').x);
  assert.ok(shops.get('डी मार्ट').y>shops.get('IDeaS').y);
  const plaza=paint(street,1,111,203,0).labels;
  assert.ok(plaza.get('ATITHI').y>plaza.get('45 Baner STREET').y);
  const clinic=paint(pizza,2,68,147,1).labels;
  assert.ok(clinic.get('Veda’s Dental').x<clinic.get('Domino’s').x);
  assert.ok(paint(meg,undefined,141,159,0,true).labels.has('IDeaS'));
  assert.equal(paint(meg,undefined,191,159,0,false).labels.size,0);
  const other=paint(359719270,0,100,106,0);
  assert.equal(other.handled,false);assert.equal(other.count,0);
});
