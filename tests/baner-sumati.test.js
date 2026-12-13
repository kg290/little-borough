import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sumatiFacade,sumatiRoofCut} from '../dist/baner-sumati.js';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {iso} from '../dist/baner-world.js';

const {buildings}=JSON.parse(readFileSync('dist/baner.json'));
const lane=[
  [1389631778,12.2,1,[]],
  [1389631779,10.9,1,['Sumati','सुमती']],
  [1389330265,11.7,3,['CENTRAL POLLUTION CONTROL BOARD','REGIONAL DIRECTORATE PUNE']],
  [1389330272,18.8,5,['SERENADE ROYALE']],
  [359567515,11.4,3,[]]
];

function paint(b,w,h,edge,front,night){
  const signs=[],colors=new Set();
  const g={
    save(){},beginPath(){},rect(){},clip(){},restore(){},
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,[b.id,edge,x,y,a,d]);
      colors.add(this.fillStyle);
    },
    fillText(word,x,y,span){
      assert.ok(x-span/2>=0&&x+span/2<=w&&y>0&&y<h,word);
      signs.push(word);
    }
  };
  if(edge===undefined)assert.equal(sumatiFacade(g,w,h,{night},b,front),true);
  else paintStreetWall(g,b,w,h,front,true,night,edge);
  return {signs,colors};
}

test('the Sumati lane signs face their actual lane, including from overhead',()=>{
  for(const [id,height,main,labels] of lane){
    const b=buildings.find(b=>b.id===id);
    const points=id===1389330265?b.poly:b.poly.slice().reverse();
    for(const [edge,[x,y]] of points.entries()){
      const [u,v]=points[(edge+1)%points.length],front=Math.abs(u-x)>Math.abs(v-y);
      const signs=edge===main?labels:[];
      for(const scale of [7,14]){
        const w=Math.round(Math.hypot(x-u,y-v)*scale),h=Math.round(height*scale);
        const day=paint(b,w,h,edge,front,0),night=paint(b,w,h,edge,front,1);
        assert.deepEqual(day.signs,signs);
        assert.deepEqual(night.signs,signs);
        assert.notDeepEqual(day.colors,night.colors);
      }
      const width=Math.round(iso(u,v)[0])-Math.round(iso(x,y)[0]);
      if(width>0)assert.deepEqual(paint(b,width,Math.round(6*height),undefined,x+y<u+v,0).signs,signs);
    }
  }
  assert.equal(sumatiFacade({},48,72,{},{id:1},true),false);
});

test('the stair enclosure and tank each wrap one corner without repeating',()=>{
  for(const [[id,h],corner] of [[lane[0],1],[lane[4],2]]){
    for(let edge=0;edge<4;edge++){
      const cut=sumatiRoofCut(id,edge);
      const profile=Array.from({length:100},(_,i)=>cut((i+.5)/100)*h);
      assert.equal(profile[0]===0,edge===corner+1);
      assert.equal(profile.at(-1)===0,edge===corner);
      assert.equal(cut(1),sumatiRoofCut(id,(edge+1)%4)(0));
      assert.ok(Math.max(...profile)>1&&Math.max(...profile)<2.5);
    }
  }
  assert.equal(sumatiRoofCut(1389631779,1),undefined);
});
