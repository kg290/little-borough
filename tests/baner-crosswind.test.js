import test from 'node:test';
import assert from 'node:assert/strict';
import {crosswindFacade,crosswindRoofCut} from '../dist/baner-crosswind.js';
import {paintStreetWall} from '../dist/baner-buildings.js';

const site=-190,apartments=359770229,hotel=359567665;
test('local construction IDs receive a material before their facade is painted',()=>{
  const g={save(){},restore(){},beginPath(){},rect(){},clip(){},fillRect(){}};
  paintStreetWall(g,{id:site,kind:'construction',name:''},175,133,false,true,0,0);
});
function paint(id,edge,night,w,h,front){
  const colors=new Set(),marks=[];
  const g={
    fillRect(x,y,a,d){
      assert.ok([x,y,a,d].every(Number.isInteger));
      assert.ok(x>=0&&x+a<=w&&y>=0&&y+d<=h&&a>0&&d>0);
      colors.add(this.fillStyle);marks.push([x,y,a,d,this.fillStyle]);
    },
    fillText(){assert.fail('No shop signs on the residence, hotel tower or building site');}
  };
  assert.equal(crosswindFacade(g,w,h,{edge,night},{id},front),true);
  assert.deepEqual(marks[0].slice(0,4),[0,0,w,h]);
  assert.ok(colors.size>10);
  return marks;
}

test('Crosswinds, the worksite and Amrita keep their unsigned elevations at street and map resolutions',()=>{
  for(const [id,width,depth,height] of [[site,25,13,19],[apartments,13.3,44.4,22],[hotel,9.2,18,14.5]]){
    for(let edge=0;edge<4;edge++){
      const front=id===site?edge%2===1:edge%2===0;
      const w=Math.round((edge%2?depth:width)*7),h=Math.round(height*7);
      const day=paint(id,edge,0,w,h,front),night=paint(id,edge,1,w,h,front);
      assert.notDeepEqual(day,night);
      if(edge<2)paint(id,undefined,.5,Math.round(w*4/7),height*6,front);
    }
  }
  assert.equal(crosswindFacade({},100,100,{edge:0},{id:652379167},false),false);
});

test('roof trims expose sky beside the site starter bars and between the hotel sign frames',()=>{
  for(const id of [site,hotel]){
    const cut=crosswindRoofCut(id,0);
    const trims=Array.from({length:201},(_,i)=>cut(i/200));
    assert.ok(Math.min(...trims)>=0&&Math.max(...trims)<.12);
    assert.ok(new Set(trims).size>=3);
  }
  assert.equal(crosswindRoofCut(apartments,3),undefined);
});

test('the green construction net, roof frames and continuous gallery only appear on the street side',()=>{
  for(const [id,edge,w,h,front,detail] of [
    [site,0,175,133,false,'#76a58a'],
    [hotel,0,64,102,true,'#a3afb0'],
    [apartments,3,311,154,false,'#423e3f']
  ]){
    const count=i=>paint(id,i,0,w,h,front).filter(mark=>mark[4]===detail).length;
    const street=count(edge),rear=count((edge+2)%4);
    assert.ok(street>rear);
    if(id!==apartments)assert.equal(rear,0);
  }
});
