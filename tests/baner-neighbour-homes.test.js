import test from 'node:test';
import assert from 'node:assert/strict';
import {paintHomes} from '../dist/baner-neighbour-homes.js';
import {windowLights,animateBuilding} from '../dist/baner-window-light.js';

const styles=['bungalow','walkup','courtyard','tower','veranda','duplex','society','rowhouse'];

function draw(style,width,height,night,options={}){
  const marks=[],signs=[],lights=[];
  const wall={
    fillRect(x,y,w,h){
      assert.ok([x,y,w,h].every(Number.isInteger));
      assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=width&&y+h<=height);
      assert.ok(this.fillStyle);
      marks.push([x,y,w,h,this.fillStyle]);
    },
    fillText(text,x,y,w){
      assert.ok(x-w/2>=0&&x+w/2<=width&&y>=0&&y<height);
      signs.push({text,x});
    },save(){},restore(){}
  };
  const b={id:2358901},profile={style,seed:b.id,floors:6,span:22,name:'Garden Court',edge:1,main:true,...options};
  const image={getContext:()=>wall},register=windowLights(image,b,profile.edge,height);
  paintHomes(wall,width,height,{night,window:(...args)=>{lights.push(args);register(...args);}},b,profile);
  assert.deepEqual(marks[0].slice(0,4),[0,0,width,height]);
  return {marks,signs,lights,image};
}

test('residential elevations stay in their own texture at tiny, oblique and street resolutions',()=>{
  for(const style of styles){
    for(const [width,height,span,floors] of [[1,1,.25,1],[3,89,16,6],[45,28,7.9,1],[88,115,22,6],[324,440,23.1,10]]){
      const {signs,marks}=draw(style,width,height,.5,{span,floors});
      if(width>60){
        assert.ok(new Set(marks.map(row=>row[4])).size>15);
        assert.deepEqual(signs.map(s=>s.text),['Garden Court']);
      }
    }
  }
});

test('same footprint keeps its design while entrances and service walls stay distinct',()=>{
  const designs=new Set();
  for(const style of styles){
    const {marks,signs}=draw(style,160,140,0,{door:.75});
    assert.deepEqual(draw(style,160,140,0,{door:.75}).marks,marks);
    assert.ok(Math.abs(signs[0].x-120)<6);
    assert.deepEqual(draw(style,160,140,0,{main:false}).signs,[]);
    assert.deepEqual(draw(style,160,140,0,{name:''}).signs,[]);
    designs.add(JSON.stringify(marks.map(row=>row.slice(0,4))));
  }
  assert.equal(designs.size,styles.length);
});

test('evening window updates stay inside the glazing of each building',()=>{
  for(const style of styles){
    const {marks,lights,image}=draw(style,280,255,1);
    assert.ok(lights.length,style);
    const n=marks.length;
    animateBuilding(image,{time:19,t:0});
    animateBuilding(image,{time:4,t:0});
    assert.ok(marks.slice(n).some(row=>row[4]==='#192e45'));
    for(const [x,y,w,h] of marks.slice(n)){
      assert.ok(lights.some(([l,t,a,b])=>x>=l&&y>=t&&x+w<=l+a&&y+h<=t+b));
    }
  }
});

test('small buildings can light unobstructed panes near either edge without changing traditional signs',()=>{
  const seen=[],image={getContext:()=>({fillRect(x,y,w,h){seen.push([x,y,w,h,this.fillStyle]);},save(){},restore(){}})};
  const register=windowLights(image,{id:5},0,27);
  register(3,7,4,4,false,true);
  register(12,22,4,5,false,true);
  register(21,22,4,5);
  register(30,25,4,5,false,true);
  animateBuilding(image,{time:19,t:0});
  assert.deepEqual([...new Set(seen.map(row=>row[0]))],[3,12]);
  assert.ok(seen.some(row=>row[4]==='#f5b968'));
});
