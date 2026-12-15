import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {iso} from '../dist/baner-world.js';
import {camera} from '../dist/baner-camera.js';
import {paintAtmosphere,wetMotion,stormLight,paintRailLights,animateBuilding,chaiSteam} from '../dist/baner-atmosphere.js';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {drawRailLights} from '../dist/baner-sky.js';
import {ledPanel} from '../dist/baner-led.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
const state={t:37.1,time:21,night:1,wet:1,rain:true,player:{x:0,y:24,fx:1,fy:0},mode:'walk'};
const road={id:23,width:8,kind:'residential',poly:[[-38,30],[44,30]]};
const overhead=(x,y,z)=>iso(x,y,z,320,150);
function brush(){
  const marks=[],gradient=()=>({addColorStop(){}});
  const ink=value=>typeof value==='string'?value:'gradient';
  const c=new Proxy({globalAlpha:1,marks,canvas:{width:640,height:360,getContext:()=>c},
    createLinearGradient:gradient,createRadialGradient:gradient},
    {get:(o,k)=>o[k]??((...args)=>{marks.push([k,ink(o.fillStyle),ink(o.strokeStyle),...args]);})});
  return c;
}

test('rainwater follows the same road in each view, accumulates and drains after the storm',()=>{
  const frame=(wet,project,cam)=>{
    const g=brush();
    paintAtmosphere(g,project,{...state,rain:false,night:0,wet},{roads:[road],buildings:[]},
      (x,y,draw)=>draw(),()=>true,null,cam);
    return g.marks.filter(([k])=>k==='fill'||k==='stroke'||k==='fillRect');
  };
  const cam=camera(0,24,640,360,1);
  for(const project of [overhead,cam.project]){
    const run=wet=>frame(wet,project,project===overhead?undefined:cam);
    assert.equal(run(0).length,0);
    assert.ok(run(.24).length>0);
    assert.ok(run(1).length>run(.24).length);
    assert.deepEqual(run(1),run(1),'stable world anchors while the camera is still');
  }
});

test('wet actors leave grounded marks, rain causes spray and night adds lamp reflections',()=>{
  const run=(kind,night,speed,wet=1,rain=true)=>{
    const g=brush();
    wetMotion(g,overhead,{...state,night,wet,rain},4,30,1,0,kind,41,{distance:11,speed,opacity:1},0);
    return g.marks.filter(([k])=>k==='fill'||k==='stroke'||k==='fillRect').length;
  };
  assert.equal(run('car',1,12,0,false),0);
  assert.ok(run('walk',0,1)>0);
  assert.ok(run('car',0,12)>run('car',0,0));
  assert.ok(run('car',1,12)>run('car',0,12));
});

test('lightning is intermittent and never flashes during reduced motion or dry weather',()=>{
  function count(options){
    let seen=0;
    for(let i=0;i<450;i++){
      const g=brush();
      stormLight(g,640,360,{...state,t:i*.1,...options});
      if(g.marks.some(([k])=>k==='fillRect'))seen++;
    }
    return seen;
  }
  assert.equal(count({reduced:true}),0);
  assert.equal(count({rain:false}),0);
  assert.ok(count({})>0&&count({})<25);
});

test('the Amar glass wall switches off individual offices without rebuilding the cached texture',()=>{
  const b=map.buildings.find(b=>b.landmark==='amar'),g=brush();
  paintStreetWall(g,b,320,184,true,true,1,0);
  function wall(time){
    g.marks.length=0;
    animateBuilding(g.canvas,{time,t:1});
    return g.marks.filter(([op])=>op==='fillRect');
  }
  const evening=wall(18.5),still=wall(18.5),late=wall(21.5),closed=wall(3);
  assert.ok(evening.length>30);
  assert.equal(still.length,0);
  assert.ok(late.length>0&&late.length<evening.length);
  assert.ok(closed.length>0);
  assert.ok(closed.every(([,ink])=>ink==='#192e45'||ink==='#35475d'));
});

test('TV pictures move independently of room lights and respect reduced motion',()=>{
  const g=brush(),b={id:132,kind:'apartments',name:'',shops:[]};
  paintStreetWall(g,b,410,315,true,true,1,0);
  function tv(t,reduced){
    g.marks.length=0;
    animateBuilding(g.canvas,{time:20,t,reduced});
    return g.marks.filter(([op])=>op==='fillRect');
  }
  const frame=tv(0,true);
  assert.ok(frame.some(([,ink])=>ink==='#ffefbd'));
  assert.equal(tv(8,true).length,0);
  assert.notDeepEqual(tv(1,false),tv(3,false));
});

test('overview carriages use the same rail clock as the street and passenger views',()=>{
  function train(t,reduced=false){
    const g=brush();
    const point=(x,y,z)=>iso(x-265,y+363,z,320,240);
    paintRailLights(g,point,{...state,t,reduced},map);
    return g.marks;
  }
  const first=train(0);
  assert.ok(first.some(([op,color])=>op==='fill'&&color==='#dc327b'));
  assert.notDeepEqual(first,train(2));
  assert.deepEqual(train(1,true),train(9,true));
});

test('the night boards, terrace trains and steam animate, but freeze under reduced motion',()=>{
  for(const draw of [
    (g,s)=>ledPanel(g,s,-52,-99,104,60,true),
    (g,s)=>drawRailLights(g,s,500,130),
    (g,s)=>chaiSteam(g,overhead,s,-44.8,-.15,1.9)
  ]){
    const frame=(t,reduced=false)=>{
      const g=brush();
      draw(g,{...state,t,reduced});
      return g.marks.filter(([op])=>op==='fillRect');
    };
    assert.notDeepEqual(frame(1),frame(3));
    assert.deepEqual(frame(1,true),frame(3,true));
  }
});

test('wet footprints stop advancing with the actor and dissipate at their actual positions',()=>{
  const s={...state,traffic:{}};
  function feet(t,x,y,dx,dy,speed){
    const g=brush();s.t=t;
    wetMotion(g,overhead,s,x,y,dx,dy,'walk',245,{speed},0);
    return g.marks.filter(([op])=>op==='moveTo');
  }
  feet(0,2,3,1,0,1);
  feet(.4,2.8,3,1,0,1);
  const corner=feet(.8,2.8,3.8,0,1,1);
  assert.equal(corner.length,3);
  assert.deepEqual(feet(.9,2.8,3.8,-1,0,0),corner);
  assert.equal(feet(4,2.8,3.8,-1,0,0).length,0);
});

test('dashboard headlights reach the wet road even when the car centre is outside the camera',()=>{
  const cam=camera(0,24,640,360,1,0,1.42,false,true),g=brush();
  const s={...state,dashboard:true,drive:{speed:6},mode:'car'};
  paintAtmosphere(g,cam.project,s,{roads:[],buildings:[]},()=>{},()=>true,null,cam);
  assert.equal(g.marks.filter(([op])=>op==='fill').length,2);
});
