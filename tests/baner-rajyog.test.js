import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rajyogFacade} from '../dist/baner-rajyog.js';

const {buildings}=JSON.parse(readFileSync('dist/baner.json'));
const prime=654020977,techlead=359931901,sai=359931898,unecha=359719270;
const views=[
  [prime,23.5,['स्पाइस फॅक्टरी','FlexifyMe','KIDZ AVENUE','MEN’S AVENUE','ZEQON']],
  [techlead,11.5,['techlead']],
  [sai,20.5,['WAY DOWN SOUTH']],
  [unecha,16.8,['UNECHA ESTATE','INSD','Bank of Baroda','ATM']]
];
function paint(id,edge,night,w,h,front=false){
  const signs=new Map(),marks=[];
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&x+a<=w&&y>=0&&y+d<=h&&a>0&&d>0);
      marks.push([x,y,a,d,this.fillStyle]);
    },
    fillText(label,x,y,span){
      assert.ok(x>=0&&x<=w&&y>=0&&y<=h&&span>0);
      signs.set(label,{x,y});
    }
  };
  const handled=rajyogFacade(g,w,h,{night,edge},{id},front);
  return {handled,signs,marks};
}

test('shop signs stay on the mapped south façades in both camera modes',()=>{
  for(const [id,height,labels] of views){
    const poly=buildings.find(b=>b.id===id).poly.slice().reverse();
    for(const [edge,[x,y]] of poly.entries()){
      const [u,v]=poly[(edge+1)%poly.length];
      const front=u-x>Math.abs(v-y);
      const w=Math.round(Math.hypot(u-x,v-y)*7),h=Math.round(height*7);
      const day=paint(id,edge,0,w,h,front);
      const dark=paint(id,edge,1,w,h,front);
      assert.equal(day.handled,true);
      assert.notDeepEqual(day.marks,dark.marks);
      assert.deepEqual(day.signs,dark.signs);
      assert.deepEqual(day.marks[0].slice(0,4),[0,0,w,h]);
      const overhead=paint(id,undefined,.5,Math.round(w*.5),Math.round(h*6/7),front);
      for(const label of labels){
        assert.equal(day.signs.has(label),front,label+' edge '+edge);
        assert.equal(overhead.signs.has(label),front,label+' in overview');
      }
    }
  }
  assert.deepEqual(paint(359567759,0,0,90,130),{handled:false,signs:new Map(),marks:[]});
});

test('the shop bays, clinic, rooftop restaurant, vertical blade and ATM keep their relative positions',()=>{
  const shops=paint(prime,1,0,107,165).signs;
  assert.ok(shops.get('MEN’S AVENUE').x<shops.get('ZEQON').x);
  assert.ok(shops.get('KIDZ AVENUE').y<shops.get('MEN’S AVENUE').y);
  assert.ok(shops.get('FlexifyMe').y<shops.get('KIDZ AVENUE').y);
  assert.ok(shops.get('स्पाइस फॅक्टरी').y<shops.get('FlexifyMe').y);
  const bank=paint(unecha,0,.5,105,118).signs;
  assert.ok(bank.get('INSD').y<bank.get('Bank of Baroda').y);
  assert.ok(bank.get('ATM').y>bank.get('Bank of Baroda').y);
  assert.ok(paint(sai,3,0,63,144).signs.has('W'));
  assert.equal(paint(sai,1,0,63,144).signs.size,0);
});
