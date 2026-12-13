import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {commerciaFacade,commerciaRoofCut} from '../dist/baner-commercia.js';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {storeName} from '../dist/baner-street-walls.js';

const building=JSON.parse(readFileSync('dist/baner.json')).buildings.find(b=>b.id===1429718506);

function paint(edge,night,w,h,front=edge%2===0){
  const colors=new Set(),labels=[];
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,[x,y,a,d]);
      colors.add(this.fillStyle);
    },
    fillText(text,x,y,span){
      assert.ok(x>=0&&x<w&&y>=0&&y<h&&span>0&&span<=w,text);
      labels.push([text,x/w,y/h,span/w]);
    }
  };
  assert.equal(commerciaFacade(g,w,h,{edge,night},building,front),true);
  assert.ok(colors.size>20);
  return {labels,colors};
}

test('only the Baner Road face of La Commercia advertises Max and Silvostyle',()=>{
  assert.equal(commerciaFacade({},380,336,{edge:2},{id:359567485},true),false);
  // This footprint already runs clockwise around the exterior.
  for(const [edge,[x,y]] of building.poly.entries()){
    const [u,v]=building.poly[(edge+1)%4];
    const scale=edge===2?14:7;
    const w=Math.round(Math.hypot(u-x,v-y)*scale),h=48*scale;
    const day=paint(edge,0,w,h),night=paint(edge,1,w,h);
    assert.notDeepEqual(day.colors,night.colors);
    assert.deepEqual(day.labels,night.labels);
    if(edge!==2){
      assert.equal(day.labels.length,0);
      continue;
    }
    assert.ok(x>u&&y<building.y&&v<building.y);
    // Embossed white lettering has a separate shadow pass.
    assert.deepEqual(new Set(day.labels.map(([name])=>name)),new Set(['max','silvostyle','मॅक्स']));
    for(const [name,a,d,span] of day.labels){
      assert.ok(d>=290/336,name);
      if(name==='silvostyle')assert.ok(Math.abs(a-.53)<.01);
      else assert.ok(a-span/2>=0&&a+span/2<=.25);
    }
  }
  for(const front of [false,true])assert.equal(paint(undefined,.5,front?212:171,288,front).labels.length,0);
});

test('the raised eastern parapet continues across the corners and steps down at 30 percent',()=>{
  const cut=building.poly.map((_,i)=>commerciaRoofCut(building.id,i));
  assert.equal(commerciaRoofCut(359567485,2),undefined);
  assert.ok(cut[2](.29)<cut[2](.31));
  assert.ok(cut[0](.69)>cut[0](.71));
  for(let i=0;i<4;i++){
    assert.equal(cut[i](1),cut[(i+1)%4](0));
    for(let j=0;j<=100;j++)assert.ok(cut[i](j/100)>=0&&cut[i](j/100)<.08);
  }
});

test('the painted letters and entrance arch resolve to their shops while shutters select the building',()=>{
  const g={
    save(){},restore(){},beginPath(){},rect(){},clip(){},fillRect(){},
    fillText(label,x,y){
      assert.equal(storeName(building.id,2,x/760,y/672),label==='silvostyle'?'Silvostyle':'Max');
      seen.add(label);
    }
  };
  const seen=new Set();
  paintStreetWall(g,building,760,672,true,true,.5,2);
  assert.equal(seen.size,3);
  assert.equal(storeName(building.id,2,.53,.97),'Silvostyle');
  for(const x of [.32,.62,.89])assert.equal(storeName(building.id,2,x,.97),'La Commercia');
  assert.equal(storeName(building.id,2,.12,.76),'La Commercia');
});
