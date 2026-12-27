import test from 'node:test';
import assert from 'node:assert/strict';
import {startDrive,advanceDrive,driveAction,progress,saveResult,nearestTurn} from '../dist/baner-road-activities.js';

const road={id:'east',name:'Straight',length:305,points:[[0,0],[50,0],[160,0],[305,0]],start:[0,0,1,0]};
const fare={...road,pickup:[0,0],dropoff:[305,0],from:'Office',to:'Tea stall'};
function session(course=road,startAt){
  const s={player:{x:0,y:0,fx:1,fy:0},drive:{model:'sport',level:0,speed:0},t:0,best:{},trafficDensity:'balanced'};
  startDrive(s,course,[8,21],startAt);
  return s;
}
function move(s,x,speed=22,z=0){
  s.player.x=x;s.drive.speed=speed;s.drive.level=z;s.t+=.1;
  return advanceDrive(s,.1,s.t*1000);
}
test('the clock starts when the car moves and only sequential, forward gates count',()=>{
  const s=session();
  move(s,0,0);move(s,0,0);
  assert.equal(s.activity.elapsed,0);
  move(s,8);
  assert.ok(s.activity.elapsed>0);
  assert.notEqual(move(s,305),'finish');
  assert.equal(s.activity.index,0);
  const first=s.activity.gates[0];
  s.player.fx=-1;
  move(s,first.x);
  assert.equal(s.activity.index,0);
  s.player.fx=1;
  let event;
  for(let i=10;i<=310;i+=4){
    event=move(s,i);
    if(event==='finish')break;
  }
  assert.equal(event,'finish');
  assert.equal(progress(s).left,0);
  assert.equal(progress(s).done,100);
  assert.ok(s.activity.peak>=79);
});

test('a driver underneath a flyover cannot collect an overhead marker',()=>{
  const s=session({...road,heights:[7,7,7,7]});
  const first=s.activity.gates[0];
  move(s,first.x);
  assert.equal(s.activity.index,0);
  move(s,first.x,20,7);
  assert.equal(s.activity.index,1);
});
test('convoy countdown is staged on the same monotonic start and never starts early',()=>{
  const s=session(road,5000);
  advanceDrive(s,.1,4950);
  assert.equal(s.activity.elapsed,0);
  assert.match(progress(s).status,/1/);
  advanceDrive(s,.1,5275);
  assert.ok(Math.abs(s.activity.elapsed-.275)<.001);
  advanceDrive(s,.1,7330);
  assert.ok(Math.abs(s.activity.elapsed-2.33)<.001);
});

test('a cab boards and drops off only at walking speed and scores smooth rides higher',()=>{
  function run(rough){
    const s=session(fare);
    s.drive.speed=5;assert.equal(driveAction(s),null);
    s.drive.speed=0;s.player.x=9;assert.equal(driveAction(s),null);
    s.player.x=0;assert.equal(driveAction(s),'boarded');
    assert.ok(s.activity.onboard);
    assert.equal(driveAction(s),null);
    for(let i=0;i<=305;i+=5){
      if(i===65&&rough)s.drive.impact={at:s.t,kind:'vehicle',strength:.75};
      move(s,i,15);
    }
    assert.equal(driveAction(s),null);
    s.drive.speed=0;assert.equal(driveAction(s),'finish');
    const result=saveResult(s);
    assert.equal(result.contacts,rough?1:0);
    assert.equal(result.score,s.best[result.key]);
    return result.score;
  }
  assert.ok(run(false)>run(true));
});
test('trial records are local to each model, density and course, and only improve',()=>{
  const s=session();
  s.trafficDensity='light';
  for(let i=0;i<=305;i+=5)move(s,i);
  const result=saveResult(s);
  assert.equal(result.key,'drive/east/sport/balanced');
  assert.ok(result.record&&s.best[result.key]===result.elapsed);
  s.activity.elapsed++;
  assert.ok(!saveResult(s).record);
  assert.equal(s.best[result.key],result.elapsed);
  const b=session();b.drive.model='suv';
  for(let i=0;i<=305;i+=5)move(b,i);
  assert.notEqual(saveResult(b).key,result.key);
});
test('navigation reports turns in map metres and leaves a straight course alone',()=>{
  assert.equal(nearestTurn([0,0],road.points),null);
  assert.deepEqual(nearestTurn([0,0],[[20,0],[35,0],[35,-9],[35,-55]]),{side:'Left',metres:35});
  assert.deepEqual(nearestTurn([15,0],[[40,0],[40,18]]),{side:'Right',metres:25});
});
test('a rounded junction warns before turn-in without calling shallow curves turns',()=>{
  assert.equal(nearestTurn([0,0],[[20,0],[25,1],[30,2],[40,5]]),null);
  const turn=nearestTurn([0,0],[[20,0],[23,-.5],[25,-1.5],[27,-3.5],[28,-5.5],[28.5,-8.5],[28.5,-18]]);
  assert.equal(turn?.side,'Left');
  assert.ok(turn.metres>=20&&turn.metres<=25);
});
test('the time trial warns before a turn, accounts for wet braking and keeps the timer on straights',()=>{
  const s=session({...road,points:[[0,0],[100,0],[160,0],[200,0],[200,-60],[200,-110]]});
  for(let x=0;x<=130;x+=5)move(s,x,24);
  assert.match(progress(s).status,/LEFT.*70 m/);
  assert.doesNotMatch(progress(s).status,/BRAKE/);
  s.rain=true;
  move(s,135,24);
  assert.match(progress(s).status,/BRAKE.*LEFT/);
  assert.equal(s.drive.speed,24);
  for(let x=140;x<=198;x+=2)move(s,x,6);
  assert.match(progress(s).status,/LEFT NOW/);
  s.player.fx=0;s.player.fy=-1;
  for(let y=0;y>=-35;y-=5){s.player.y=y;move(s,200,9);}
  assert.match(progress(s).status,/GATE.*0:/);
});

test('taxi passengers board on the pavement side and get a brake cue before the pull-in',()=>{
  const s=session(fare);
  driveAction(s);
  assert.equal(s.drive.doorSide,-1);
  for(let x=0;x<=275;x+=5)move(s,x,15);
  assert.match(progress(s).status,/BRAKE/);
  assert.equal(s.drive.speed,15);
  move(s,299,0);
  assert.match(progress(s).status,/DROP OFF/);
});
test('a fast taxi on wet asphalt gets earlier notice than a slow one',()=>{
  const s=session(fare);
  driveAction(s);
  for(let x=0;x<=245;x+=5)move(s,x,10);
  assert.doesNotMatch(progress(s).status,/BRAKE/);
  s.rain=true;
  move(s,245,26);
  assert.match(progress(s).status,/BRAKE/);
});
