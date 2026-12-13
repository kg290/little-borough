import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {laneWalls,laneGround,sumatiLane} from '../dist/baner-sumati-lane.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {createPaths} from '../dist/baner-path.js';
import {iso,segment} from '../dist/baner-world.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
const roads=map.roads.filter(r=>r.id===250171867||r.id===1483440483);

test('the compound walls have driveways into CPCB and Serenade and leave the lane walkable',()=>{
  const paths=createPaths({...map,barriers:perimeter});
  for(const road of roads)for(let i=1;i<road.poly.length;i++){
    assert.ok(paths.clear(road.poly[i-1],road.poly[i]));
  }
  for(const [a,b] of [[[52,18],[59,18]],[[58,-30],[68,-30]],[[56,-18],[52,-18]],[[55,-6],[50,-6]]]){
    assert.ok(paths.clear(a,b),'opening '+a);
  }
  for(const [a,b] of [[[54,5],[60,5]],[[60,-40],[66,-40]]]){
    assert.ok(!paths.clear(a,b),'wall '+a);
    const route=paths.route(a,b);
    assert.deepEqual(route.at(-1),b);
    route.forEach((end,i)=>assert.ok(paths.clear(i?route[i-1]:a,end)));
  }
});

test('plants, walls and parked vehicles stay out of the carriageway',()=>{
  const anchors=[],vehicles=[];
  const mark=(x,y)=>anchors.push([x,y]);
  mark.vehicle=(x,y,dx,dy,kind,id)=>{
    vehicles.push([kind,id]);
    mark(x,y);
    // The nose is parked under the stilt slab. Check both rear corners.
    const car=kind==='car',l=car?2.12:1.18,w=car?.99:.49,k=Math.hypot(dx,dy);
    for(const side of [-1,1])mark(x-(l*dx+side*w*dy)/k,y-(l*dy-side*w*dx)/k);
  };
  sumatiLane({},iso,{night:0},mark,()=>true,mark,mark);
  assert.deepEqual(vehicles.filter(([k])=>k==='car').map(([,id])=>id%10),[2,0,3]);
  assert.ok(vehicles.filter(([k])=>k==='parked').length>=3);
  assert.ok(anchors.length>45);
  for(const [a,b] of laneWalls)anchors.push(a,b);
  for(const [x,y] of anchors){
    assert.ok(x>=36&&y>=-60&&y<=41);
    for(const {poly,width} of roads)for(let i=1;i<poly.length;i++){
      assert.ok(segment(x,y,poly[i-1],poly[i])[2]>=width/2,'road overlap '+[x,y]);
    }
  }
});

test('lane paving is baked only in the relevant ground tiles',()=>{
  const mark=(...args)=>drawn.push(args);
  const drawn=[];
  laneGround({left:90,right:220,top:-20,bottom:100},mark,mark);
  assert.equal(drawn.length,0);
  laneGround({left:35,right:75,top:-60,bottom:41},mark,mark);
  assert.ok(drawn.some(a=>a.length===7)&&drawn.some(a=>a.length===5));
  for(const args of drawn)for(const [x,y] of args.slice(0,4))assert.ok(x>=36&&y>=-60&&y<=41);
});
