import test from 'node:test';
import assert from 'node:assert/strict';
import {paintAtmosphere} from '../dist/baner-atmosphere.js';
import {paintTraffic,overviewVehicle} from '../dist/baner-traffic.js';
import {paintDrive} from '../dist/baner-driving.js';
import {instruments,accessory} from '../dist/baner-drive-view.js';
import {camera,worldAxes} from '../dist/baner-camera.js';
import {iso,unproject} from '../dist/baner-world.js';

const overhead=(x,y,z)=>iso(x,y,z,320,150);
function brush(){
  const marks=[],lights=[],pools=[];
  let path=[];
  return {marks,lights,pools,canvas:{width:640,height:360},globalAlpha:1,
    save(){},restore(){},beginPath(){path=[];},closePath(){},ellipse(){},stroke(){marks.push(this.strokeStyle);},
    lineTo(x,y){path.push([x,y]);},moveTo(x,y){path.push([x,y]);},
    createLinearGradient(){return {addColorStop(){}};},
    createRadialGradient(...args){pools.push(args);return {addColorStop(){}};},
    fill(){if(typeof this.fillStyle==='object')lights.push(path);else marks.push(this.fillStyle);},
    fillRect(){marks.push(this.fillStyle);}};
}
function vehicle(options,front=true,kind='car',overview=false,night=1,rain=false){
  const c=brush(),project=overview?overviewVehicle(overhead,0,0):camera(0,0,640,360,1).project;
  const direction=overview?[front?1:-1,0]:worldAxes(0,front?-1:1);
  paintTraffic(c,project,0,0,...direction,kind,6,night,{outfit:'red'},{t:0,player:true,...options},rain);
  return c.marks;
}
test('the driver controls the bulbs and wet glints independently of daylight, brake lamps and NPCs',()=>{
  for(const overview of [false,true])for(const kind of ['car','scooter']){
    const off=vehicle({headlights:false},true,kind,overview,1,true);
    assert.ok(!off.includes('#fffac6')&&!off.includes('#ffe6a1'));
    const day=vehicle({headlights:true},true,kind,overview,0,true);
    assert.ok(day.includes('#fffac6')&&day.includes('#ffe6a1'));
    const braking=vehicle({headlights:false,braking:true},false,kind,overview,1,true);
    assert.ok(braking.includes('#ff4126')&&braking.includes('#ff321d'));
    assert.ok(vehicle({player:false},true,kind,overview).includes('#fffac6'));
    assert.ok(!vehicle({player:false},true,kind,overview,0).includes('#fffac6'));
  }
});

test('turn signals ignore the steering angle, pulse on game time and light both sides for hazards',()=>{
  for(const overview of [false,true])for(const front of [false,true])for(const kind of ['car','scooter']){
    const count=motion=>vehicle(motion,front,kind,overview).filter(c=>c==='#ffb21c').length;
    assert.equal(count({turn:1}),0);
    assert.equal(count({turn:1,indicator:0}),0);
    assert.equal(count({turn:0,indicator:-1}),1);
    assert.equal(count({turn:0,indicator:1}),1);
    assert.equal(count({hazards:true,indicator:-1}),2);
    assert.equal(count({hazards:true,t:.5}),0);
    assert.equal(count({indicator:1,t:.5}),0);
    assert.equal(count({player:false,turn:-1}),1);
  }
});

test('the real drive controls keep a reduced-motion signal lit and honour the headlamp override',()=>{
  const s={player:{x:0,y:0,fx:1,fy:0},mode:'car',drive:{model:'hatch',speed:6,steer:0},
    t:.54,night:1,rain:false,reduced:true};
  const draw=()=>{
    const c=brush();
    instruments(s);
    paintDrive(c,overhead,s);
    return c.marks;
  };
  assert.ok(draw().includes('#fffac6'));
  accessory(s,'headlights');accessory(s,'hazards');
  const lit=draw();
  assert.equal(lit.filter(c=>c==='#ffb21c').length,2);
  assert.ok(!lit.includes('#fffac6'));
  s.t=1.52;assert.deepEqual(draw(),lit);
});

const road={id:37,width:5.5,kind:'residential',poly:[[-20,0],[7,0]]};
function ground({cam,roads=[road],night=1,wet=0,headlights=true,braking=false,model='hatch',t=1}={}){
  const c=brush(),s={player:{x:0,y:0,fx:1,fy:0},drive:{headlights,braking,model,speed:0},
    mode:model==='scooter'?'scooter':'car',t,reduced:true,wet,night,rain:wet>0};
  paintAtmosphere(c,cam?.project||overhead,s,{roads,buildings:[]},()=>{},()=>false,null,cam);
  return c;
}
test('dry beams stop at the asphalt and work in both cameras for cars and two-wheelers',()=>{
  for(const cam of [null,camera(0,0,640,360,1)]){
    assert.equal(ground({cam,headlights:false}).lights.length,0);
    assert.equal(ground({cam,roads:[]}).lights.length,0);
    const lit=ground({cam,night:.3}).lights;
    assert.equal(lit.length,2);
    assert.equal(ground({cam,model:'scooter'}).lights.length,1);
    assert.deepEqual(ground({cam,t:3,night:.3}).lights,lit);
    const edges=lit.flat().map(([u,v])=>cam?cam.ground(u,v):unproject(u-320,v-150));
    assert.ok(edges.some(([x])=>x>5));
    assert.ok(edges.every(([x,y])=>x>1&&x<=9.75&&Math.abs(y)<=2.75));
  }
});

test('rain reflects switched lights during the day, and brake reflections survive switching off',()=>{
  const on=ground({night:0,wet:1});
  assert.ok(on.lights.length>=2&&on.marks.includes('#fff4c5d9'));
  const off=ground({wet:1,headlights:false,braking:true});
  assert.equal(off.lights.length,0);
  assert.ok(off.marks.includes('#ff6d50a6'));
});

test('in the windscreen each bulb lights a soft pool on the ground ahead',()=>{
  const c=brush(),s={player:{x:0,y:0,fx:1,fy:0},mode:'car',night:1,t:0,reduced:true,
    dashboard:true,drive:{headlights:true,model:'sedan',speed:0}};
  paintAtmosphere(c,overhead,s,{roads:[{width:9,poly:[[-20,0],[20,0]]}],buildings:[]},()=>{},()=>false);
  assert.equal(c.pools.length,2);
  for(const [x,y,,u,v,r] of c.pools){
    assert.equal(x,u);assert.equal(y,v);assert.ok(r>1);
    const [ahead,side]=unproject(x-320,y-150);
    assert.ok(ahead>4&&ahead<9&&Math.abs(side)<1);
  }
});
