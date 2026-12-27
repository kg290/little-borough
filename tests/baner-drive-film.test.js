import test from 'node:test';
import assert from 'node:assert/strict';
import {createDriveFilm} from '../dist/baner-drive-film.js';

function car(){
  return {player:{x:0,y:0,fx:1,fy:0},drive:{model:'sport',speed:15},mode:'car',
    t:0,time:23.9,railTime:80,wet:0,night:1,avatar:'bloom',outfit:'red',carPaint:3,
    best:{lap:31},visits:[7],traffic:{draw(){throw Error('live traffic');},stops:[]},
    walkers(){throw Error('live walkers');}};
}
function drive(tape,s,seconds=20,hz=60,actor){
  for(let i=0;i<=seconds*hz;i++){
    const t=s.t=i/hz;
    s.drive.distance=s.player.x=15*t;
    s.drive.wheelDistance=-15*t;
    s.time=(23.9+t*.1)%24;
    const record=tape.capture(s);
    if(record&&actor)actor(record,t);
  }
}
test('the rolling drive retains sixteen seconds, independent of frame rate, with no recovery jumps',()=>{
  for(const rate of [10,30,60,144]){
    const tape=createDriveFilm(),s=car();
    drive(tape,s,20,rate);
    assert.ok(Math.abs(tape.duration()-16)<.11);
    const film=tape.play(s);
    assert.ok(Math.abs(film.frame(0).state.player.x-60)<1.6);
    assert.ok(Math.abs(film.frame(16).state.player.x-300)<1.6);
    s.t+=.1;s.player.x+=150;tape.capture(s);
    assert.equal(tape.duration(),0);
    assert.equal(tape.play(s),null);
  }
});

test('the camera follows the recorded driver across midnight without writing into game state',()=>{
  const tape=createDriveFilm(),s=car();
  drive(tape,s,4);
  const live={...s,drive:null,mode:'walk',player:{x:810,y:66,fx:0,fy:1}};
  const film=tape.play(live),{state}=film.frame(1.025);
  assert.equal(state.mode,'car');
  assert.equal(state.drive.model,'sport');
  assert.ok(Math.abs(state.time-.0025)<1e-5);
  assert.ok(Math.abs(state.player.x-15*1.025)<1e-5);
  assert.ok(Math.abs(state.drive.wheelDistance+state.player.x)<1e-5);
  state.player.x=22;state.best.lap=2;state.visits.push(8);
  assert.equal(live.player.x,810);
  assert.equal(live.best.lap,31);
  assert.deepEqual(live.visits,[7]);
  assert.equal(live.t,4);
  assert.equal(live.drive,null);
  assert.equal(film.frame(2).state.player.x,30);
});

test('replay reprojects the actual recorded vehicles and walkers independently of live traffic',()=>{
  const tape=createDriveFilm(),s=car(),road={id:5};
  drive(tape,s,4,30,(record,t)=>{
    const motion={distance:t*10,braking:true,speed:10,opacity:1};
    record(road,t*10,3,1,0,'car',7,motion);
    record(road,17,4+t,0,1,'walk',7,{distance:t,speed:1});
    motion.braking=false;
  });
  const state=tape.play(s).frame(1.025).state,seen=[];
  const paint=(x,y,dx,dy,k,id,m)=>seen.push({x,y,k,braking:m.braking});
  state.traffic.draw(road,()=>true,paint);
  state.walkers(road,state.t,()=>true,paint,state);
  assert.deepEqual(seen.map(a=>a.k),['car','walk']);
  assert.equal(seen[0].braking,true);
  assert.ok(Math.abs(seen[0].x-10.25)<1e-5&&Math.abs(seen[1].y-5.025)<1e-5);
  state.traffic.draw(road,()=>false,paint);
  assert.equal(seen.length,2);
});

test('automatic cuts include a fixed roadside tracking position, drone and front-facing pass',()=>{
  const tape=createDriveFilm(),s=car();
  drive(tape,s,16);
  const film=tape.play(s);
  assert.deepEqual([1,5,9,13].map(t=>film.frame(t).shot),['Chase','Roadside','Drone','Front']);
  assert.ok(film.frame(1,'Drone').state.rig.aerial);
  const eye=t=>{
    const {state:{player,rig},yaw}=film.frame(t,'Roadside');
    return [player.x-Math.cos(yaw)*rig.distance,player.y-Math.sin(yaw)*rig.distance];
  };
  const a=eye(5.8),b=eye(6.2);
  assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<.01);
  assert.ok(Math.cos(film.frame(2,'Front').yaw)<-.8);
});

test('rewind clears later accessories and heading interpolation follows the short arc',()=>{
  const tape=createDriveFilm(),s=car();
  for(let i=0;i<=30;i++){
    s.t=i/10;
    const angle=(i<=10?179:-179)*Math.PI/180;
    s.player.fx=Math.cos(angle);s.player.fy=Math.sin(angle);
    if(i>20){s.drive.hazards=true;s.drive.headlights=true;}
    tape.capture(s);
  }
  const film=tape.play(s);
  assert.equal(film.frame(3).state.drive.hazards,true);
  const {state}=film.frame(1.05);
  assert.ok(!state.drive.hazards&&!state.drive.headlights);
  assert.ok(state.player.fx<-.9999);
});
