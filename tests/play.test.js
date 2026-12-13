import test from 'node:test';
import assert from 'node:assert/strict';
import {street} from '../dist/street-art.js';
import {allRooms} from '../dist/rooms.js';
import {coastScenes,coastAllowed} from '../dist/coast.js';
import {metroScenes} from '../dist/metro.js';
import {terraces} from '../dist/terraces.js';
import {canStand,routeTo} from '../dist/world.js';
import {courses,courseOfDay,stars,restorePlay,claim,finishRun,unlocked,advanceRun,startRun,ghostAt} from '../dist/play.js';

test('all stars can be collected from an entrance, including at sea',()=>{
  const scenes={court:street,...allRooms,...coastScenes,...metroScenes,...terraces};
  assert.equal(stars.length,new Set(stars.map(s=>s.id)).size);
  for(const {id,scene,x,y} of stars){
    const room=scenes[scene];
    const allowed=scene==='coast'?(x,y)=>coastAllowed({boat:{riding:false,x:0,y:0}},x,y):undefined;
    const [u,v]=room.spawn;
    assert.ok(routeTo(room,{x:u,y:v},[x,y],allowed),id);
  }
});

test('street runs have clear gates and connected routes in both directions',()=>{
  for(const {name,points} of courses){
    for(const [i,[x,y]] of points.entries()){
      assert.ok(canStand(street,x,y,.32),name+' '+[x,y]);
      for(const step of [-1,1]){
        const next=points[i+step];
        if(next)assert.ok(routeTo(street,{x,y},next),name+' '+next);
      }
    }
  }
  const today=courseOfDay(new Date(2026,1,2));
  assert.deepEqual(today,courseOfDay(new Date(2026,1,2,23)));
  assert.notDeepEqual(today.points,courseOfDay(new Date(2026,1,3)).points);
});

test('stars award outfits once and bad saves cannot unlock rewards or inject records',()=>{
  const bag=restorePlay({found:['bad',stars[0].id,stars[0].id],outfit:'violet',best:{unknown:2,avenue:-1}});
  assert.equal(bag.outfit,'red');assert.deepEqual(bag.found,[stars[0].id]);assert.deepEqual(bag.best,{});
  assert.equal(claim(bag,stars[0]),false);
  for(const s of stars.slice(1,3))assert.ok(claim(bag,s));
  assert.ok(unlocked(bag,'teal'));
  bag.outfit='teal';assert.deepEqual(restorePlay(bag),bag);
  assert.deepEqual(restorePlay(null),restorePlay());
});

test('countdown, out-of-order gates, finish and personal bests',()=>{
  const bag=restorePlay(),course=courses[0],run=startRun(course);
  const at=i=>({x:course.points[i][0],y:course.points[i][1]});
  advanceRun(run,at(1),1);assert.equal(run.next,1);
  advanceRun(run,at(0),2);advanceRun(run,at(2),1);
  assert.equal(run.next,1);
  for(let i=1;i<course.points.length;i++)advanceRun(run,at(i),1);
  assert.ok(run.done);
  const time=run.time;advanceRun(run,at(0),10);assert.equal(run.time,time);
  assert.ok(finishRun(bag,run));assert.ok(unlocked(bag,'gold'));
  assert.equal(finishRun(bag,{...run,time:time+20}),false);
  assert.equal(bag.best[course.id],time);
  assert.deepEqual(restorePlay(bag),bag);
});

test('replay follows the fastest run, survives a save and expires with its daily route',()=>{
  const course=courseOfDay(),run=startRun(course),bag=restorePlay();
  for(let i=0;i<30;i++)advanceRun(run,{x:0,y:0},.1);
  for(const [x,y] of course.points.slice(1)){
    advanceRun(run,{x,y},.1);
  }
  assert.ok(finishRun(bag,run));
  const saved=restorePlay(bag);
  assert.deepEqual(saved,bag);
  const ghost=ghostAt(saved.traces.daily,.15);
  assert.ok(Number.isFinite(ghost.x+ghost.y));
  assert.equal(ghostAt(saved.traces.daily,999),null);
  assert.deepEqual(restorePlay({...bag,day:bag.day-1}).traces,{});
  assert.deepEqual(restorePlay({...bag,traces:{daily:[0,0,1,NaN]}}).traces,{});
});
