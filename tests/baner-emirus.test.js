import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {emirusFacade} from '../dist/baner-emirus.js';
import {storeName} from '../dist/baner-street-walls.js';
import {iso,prepareDiningBlock} from '../dist/baner-world.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const block=map.buildings.find(b=>b.id===652379167);
function paint(edge,front,w,h,night){
  const words=[],colors=new Set();
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h);
      colors.add(this.fillStyle);
    },
    fillText(word,x,y,span){
      assert.ok(x>=0&&x<w&&y>=0&&y<h&&span>0&&span<=w,word);
      words.push({word,x,y});
    }
  };
  assert.equal(emirusFacade(g,w,h,{night,edge},block,front),true);
  return {words,colors};
}

test('Emirus storefronts face east, with Yana above the C1 and C2 shops',()=>{
  for(const [edge,w,h] of [[0,546,630],[0,273,315],[undefined,156,270]]){
    const day=paint(edge,false,w,h,0),night=paint(edge,false,w,h,1);
    assert.deepEqual(day.words,night.words);
    assert.notDeepEqual(day.colors,night.colors);
    const sign=s=>day.words.find(a=>a.word===s);
    assert.ok(sign('YANA').y<282*h/315);
    const bays=['इराणी कॅफे','IRANI CAFE','BAOKIN','SIZZLERS & WOK','EMIRUS','BHK'];
    const places=['Irani Cafe','Irani Cafe','Baokin','Yana Sizzlers & Wok','Emirus','1BHK Superbar'];
    const tap=({x,y})=>storeName(block.id,0,x/w,y/h);
    assert.equal(tap(sign('YANA')),'Yana Sizzlers & Wok');
    let previous=0;
    for(const [i,word] of bays.entries()){
      const {x,y}=sign(word);
      assert.ok(x>previous&&y>282*h/315,word);
      assert.equal(tap({x,y}),places[i]);
      previous=x;
    }
    assert.equal(day.words.filter(a=>a.word==='BAOKIN').length,2);
    assert.ok(sign('1').y<sign('BHK').y);
  }
});

test('Emirus returns and west face have no duplicate storefronts',()=>{
  const p=block.poly;
  for(let edge=1;edge<p.length;edge++){
    const [x,y]=p[edge],[u,v]=p[(edge+1)%p.length];
    const w=Math.round(Math.hypot(u-x,v-y)*7),front=Math.abs(u-x)>Math.abs(v-y);
    const day=paint(edge,front,w,315,0),night=paint(edge,front,w,315,1);
    assert.deepEqual(day.words,[]);
    assert.ok(day.colors.size>12);
    assert.notDeepEqual(day.colors,night.colors);
    const span=Math.round(iso(u,v)[0])-Math.round(iso(x,y)[0]);
    if(span>0)assert.deepEqual(paint(undefined,x+y<u+v,span,270,0).words,[]);
  }
  assert.equal(emirusFacade({},200,240,{edge:0},{id:652379169},false),false);
});

test('the residential wings have furnished balconies and distinct parking and lobby bays',()=>{
  for(const edge of [4,13,30,45,54,55]){
    const {colors}=paint(edge,false,172,315,0);
    assert.ok(colors.has('#507344'),'missing balcony planting on '+edge);
    assert.ok(colors.has('#deab54'),'missing column markings on '+edge);
    assert.ok(colors.size>30,'missing material detail on '+edge);
  }
});
