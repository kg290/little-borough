import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {krushnaiFacade} from '../dist/baner-krushnai.js';
import {storeName} from '../dist/baner-street-walls.js';
import {iso} from '../dist/baner-world.js';

const {buildings}=JSON.parse(readFileSync('dist/baner.json'));
const krushnai=359567485,jagannath=359786387;

function paint(b,w,h,edge,night,front){
  const labels=new Map(),palette=new Set();
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,[b.id,edge,x,y,a,d]);
      palette.add(this.fillStyle);
    },
    fillText(word,x,y,span){
      assert.ok(x>=0&&x<w&&y>=0&&y<h&&span>0&&span<=w,word);
      labels.set(word,[x/w,y/h]);
    }
  };
  assert.ok(krushnaiFacade(g,w,h,{edge,night},b,front));
  return {labels,palette};
}

test('Krushnai and Jagannath shops face opposite carriageways in their actual bay order',()=>{
  for(const [id,height,main,shopY,signs] of [
    [krushnai,9.2,0,32/64,['MARUTI MOBILE','Bake Time','ईश्वरी ऑप्टिकल','TITAN','AGASTYA']],
    [jagannath,12,2,53/84,['Crompton','Finolex','Cut & Beard','VISHAL XEROX']]
  ]){
    const b=buildings.find(b=>b.id===id),points=b.poly.slice().reverse();
    for(const [edge,[x,y]] of points.entries()){
      const [u,v]=points[(edge+1)%points.length],front=Math.abs(u-x)>Math.abs(v-y);
      for(const density of [7,14]){
        const w=Math.round(Math.hypot(u-x,v-y)*density),h=Math.round(height*density);
        const day=paint(b,w,h,edge,0,front),night=paint(b,w,h,edge,1,front);
        assert.deepEqual(day.labels,night.labels);
        assert.notDeepEqual(day.palette,night.palette);
        assert.ok(day.palette.size>9);
        if(edge!==main){assert.equal(day.labels.size,0);continue;}
        assert.equal(u>x,id===krushnai);
        let previous=0;
        for(const word of signs){
          const [a,d]=day.labels.get(word);
          assert.ok(a>previous&&d>shopY,word);
          previous=a;
        }
        assert.ok(![...day.labels.keys()].some(name=>/चहा|chai|tea\b/i.test(name)));
      }
      const width=Math.round(iso(u,v)[0])-Math.round(iso(x,y)[0]);
      if(width>0){
        const roof=paint(b,width,Math.round(height*6),undefined,.5,x+y<u+v);
        assert.equal(roof.labels.size>0,edge===main);
      }
    }
  }
  assert.equal(krushnaiFacade({},136,60,{edge:0},{id:1},true),false);
});

test('Krushnai has six equal bays and Sharman spans the brick section beside the steps',()=>{
  const k=paint({id:krushnai},272,129,0,0,true).labels;
  assert.ok(k.get('कृष्णाई')[1]<.5);
  for(const [i,word] of ['MARUTI MOBILE','Bake Time','ईश्वरी ऑप्टिकल','TITAN','AGASTYA'].entries()){
    assert.equal(Math.floor(k.get(word)[0]*6),i+1);
  }
  assert.ok([...k.values()].every(([x])=>x>=1/6),'no guessed juice counter name');
  assert.ok(k.get('AGASTYA')[1]<k.get('पावभाजी मिसळपाव')[1]);
  const j=paint({id:jagannath},320,168,2,.5,true).labels;
  assert.ok(j.get('|| जगन्नाथ कृपा सदन ||')[1]<53/84);
  assert.ok(j.get('Crompton')[1]<j.get('SHARMAN ENTERPRISES')[1]);
  assert.ok(j.get('SHARMAN ENTERPRISES')[0]<44/160);
  assert.ok(j.get('Finolex')[0]>56/160);
  assert.ok(j.get('VISHAL XEROX')[0]>134/160);
});

test('clicking a painted sign resolves its tenant and the unnamed bays stay unbranded',()=>{
  const k=paint({id:krushnai},272,129,0,0,true).labels;
  for(const [label,place] of [
    ['कृष्णाई','Krushnai'],['MARUTI MOBILE','Maruti Mobile'],['Bake Time','Bake Time Cake Shop'],
    ['ईश्वरी ऑप्टिकल','Ishwari Optical'],['ROYAL TIME','Titan Royal Time'],['AGASTYA','Agastya Pav Bhaji & Misal Pav']
  ])assert.equal(storeName(krushnai,0,...k.get(label)),place);
  assert.equal(storeName(krushnai,0,1/12,.8),'Sugarcane juice');
  const j=paint({id:jagannath},320,168,2,1,true).labels;
  for(const [label,place] of [
    ['SHARMAN ENTERPRISES','Crompton'],['Finolex','Finolex'],['Cut & Beard','Cut & Beard'],['VISHAL XEROX','Vishal Xerox']
  ])assert.equal(storeName(jagannath,2,...j.get(label)),place);
  for(const x of [50,121])assert.equal(storeName(jagannath,2,x/160,.8),'Jagannath Krupa Sadan');
});
