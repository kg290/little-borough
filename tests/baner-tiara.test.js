import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tiaraFacade} from '../dist/baner-tiara.js';
import {iso} from '../dist/baner-world.js';

const {buildings}=JSON.parse(readFileSync('dist/baner.json'));
const tiara=359719372,airawat=1124059143,unity=359719140,shree=359719368;
const blocks=[
  [tiara,2,16.3,['Pizza Hut','KFC']],
  [airawat,3,3.3,['AIRAWAT HANDICRAFT']],
  [unity,2,21,['Simply Awesome','TATTOOS','Goan Canteen']],
  [shree,1,19,['श्री सागर','Apollo','JOCKEY']]
];

function paint(id,w,h,edge,night,front){
  const labels=[],colors=new Set();
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,id+' '+[x,y,a,d]);
      colors.add(this.fillStyle);
    },
    fillText(word,x,y,span){
      assert.ok(x>=0&&x<w&&y>=0&&y<h&&span>0&&span<=w,word);
      labels.push({word,x,y});
    }
  };
  assert.ok(tiaraFacade(g,w,h,{edge,night},{id},front));
  return {labels,colors,sign:word=>labels.find(a=>a.word===word)};
}

test('from Tiara to Shree Capital the shops stay in their photographed order on the north edge only',()=>{
  for(const [id,main,height,bays] of blocks){
    const p=buildings.find(b=>b.id===id).poly.slice();
    if(p.reduce((a,[x,y],i)=>a+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)>0)p.reverse();
    for(const [edge,[x,y]] of p.entries()){
      const [u,v]=p[(edge+1)%p.length],front=Math.abs(u-x)>Math.abs(v-y);
      for(const density of [7,14]){
        const w=Math.round(Math.hypot(u-x,v-y)*density),h=Math.round(height*density);
        const day=paint(id,w,h,edge,0,front),night=paint(id,w,h,edge,1,front);
        assert.deepEqual(day.labels,night.labels);
        assert.notDeepEqual(day.colors,night.colors);
        assert.ok(day.colors.size>8);
        if(edge!==main){assert.equal(day.labels.length,0);continue;}
        assert.ok(y+v<p[(edge+2)%p.length][1]+p[(edge+3)%p.length][1]);
        let previous=0;
        for(const word of bays){
          const sign=day.sign(word);
          assert.ok(sign&&sign.x>previous,word);
          previous=sign.x;
        }
      }
      const width=Math.round(iso(u,v)[0])-Math.round(iso(x,y)[0]);
      if(width<=0)continue;
      const roof=paint(id,width,Math.round(height*6),undefined,.5,x+y<u+v);
      assert.equal(roof.labels.length,0,'the southeast view sees returns and rear walls');
      assert.ok(roof.colors.size>8);
    }
  }
  assert.equal(tiaraFacade({},110,180,{}, {id:359567489},true),false);
});

test('clinic strips, roof lounge and repeating office marks stay on their own levels',()=>{
  const a=paint(tiara,170,228,2,0,true);
  const offices=a.labels.filter(s=>s.word==='HDFC Life');
  assert.equal(offices.length,2);
  assert.equal(offices[0].y,offices[1].y);
  assert.equal(offices[0].y,70);
  assert.ok(offices[0].y<a.sign('Pizza Hut').y);
  const crafts=paint(airawat,220,46,3,0,true);
  const marathi=crafts.sign('ऐरावत हॅन्डीक्राफ्ट'),english=crafts.sign('AIRAWAT HANDICRAFT');
  assert.equal(marathi.x,english.x);
  assert.ok(marathi.y<english.y);
  const u=paint(unity,204,294,2,1,true);
  assert.ok(u.sign('TATTOOS').y<u.sign('1960').y);
  assert.equal(u.labels.filter(s=>s.word.length===1).map(s=>s.word).join(''),'UNITYCOMMERCIAL');
  let y=0;
  for(const name of ['STATS','HR REMEDY INDIA','0 to 9','THE GASTRO CLINIC','Goan Canteen']){
    assert.ok(u.sign(name).y>y);y=u.sign(name).y;
  }
  const c=paint(shree,258,266,1,1,true);
  assert.ok(c.sign('SANGRIYA').y<c.sign('DEVELOPERS').y);
  assert.ok(c.sign('DEVELOPERS').y<c.sign("Dr Batra's").y);
  assert.ok(c.sign("Dr Batra's").y<c.sign('Apollo').y);
  assert.ok(c.sign('डॉ बत्रा').x>129);
});
