import test from 'node:test';
import assert from 'node:assert/strict';
import {rooms} from '../dist/rooms.js';
import {enterRoom} from '../dist/baner-rooms.js';
import {roomWindows} from '../dist/indoor-light.js';
import {canStand,findFeature,routeTo} from '../dist/world.js';
import * as offices from '../dist/baner-workplaces.js';

function layout(id,floor){
  const [base]=offices.officeVisits[id][floor];
  return offices.officePlan(rooms[base],{id},floor);
}

function reachable(scene,from,to,why){
  assert.ok(canStand(scene,...from),why+' start');
  assert.ok(canStand(scene,...to),why+' end');
  const route=routeTo(scene,{x:from[0],y:from[1]},to);
  assert.ok(route,why);
  let [x,y]=from;
  for(const [u,v] of route){
    const steps=Math.ceil(Math.hypot(u-x,v-y)/.06);
    for(let i=1;i<=steps;i++){
      assert.ok(canStand(scene,x+(u-x)*i/steps,y+(v-y)*i/steps),why+' clearance');
    }
    x=u;y=v;
  }
}

test('office landings join every lift and stair without crossing a cutaway or a fixture',()=>{
  for(const [id,levels] of Object.entries(offices.officeVisits)){
    levels.forEach((_,floor)=>{
      const scene=layout(id,floor),name=id+' '+floor;
      const stairs=scene.features.filter(f=>f.action==='stairs');
      assert.equal(stairs.length,1,name);
      const actor={x:scene.stairLanding[0],y:scene.stairLanding[1],fx:0,fy:-1};
      assert.equal(findFeature(scene,actor)?.id,'stairs',name);
      reachable(scene,scene.liftLanding,scene.stairLanding,name);
      reachable(scene,scene.stairLanding,scene.liftLanding,name+' return');
      if(scene.plan.wing){
        const [a,b]=scene.plan.wing;
        if(a>0)assert.equal(canStand(scene,13,a-.2),false);
        if(b<10)assert.equal(canStand(scene,13,b+.2),false);
      }
    });
  }
});

test('all three entrances work without a badge and the shortcut follows the reader',()=>{
  const lobby=layout('amar',0);
  assert.deepEqual(lobby.entries.front,lobby.spawn);
  for(const [side,entry] of Object.entries(lobby.entries)){
    assert.equal(findFeature(lobby,{x:entry[0],y:entry[1],fx:0,fy:-1})?.id,side+'-door');
    if(side!=='front'){
      const f=lobby.features.find(a=>a.id===side+'-door');
      assert.deepEqual(entry,[f.x,f.y],side+' uses the same clear doorstep in either direction');
    }
    reachable(lobby,entry,lobby.liftLanding,side);
    reachable(lobby,lobby.stairLanding,entry,'stairs to '+side);
  }
  const [l,t,r,b]=lobby.badgeGate;
  for(const open of [false,true,true,false,false]){
    offices.setBadgeAccess(lobby,open);
    assert.equal(canStand(lobby,(l+r)/2,(t+b)/2),open);
    assert.equal(lobby.solids.filter(s=>s===lobby.badgeGate).length,open?0:1);
  }
});

test('the recessed stair core casts no window patterns beyond the floor',()=>{
  for(const [id,levels] of Object.entries(offices.officeVisits)){
    levels.forEach((_,floor)=>{
      const scene=layout(id,floor);
      for(const {a,b,z,h,at} of roomWindows(scene)){
        for(const edge of [a,b]){
          const [x,y]=at(edge,(z+h)*.147,0);
          assert.ok(x>=0&&y>=0&&x<=12&&y<=10,id+' '+floor+' pane '+edge);
        }
      }
    });
  }
});

test('activities have individual stations, a walkable use point and an unambiguous action',()=>{
  for(const [i,ids] of [
    ['visitor','parcel','front-door','west-door','rear-door'],['blinds','meeting'],['bins','arm'],
    ['tray','brew','tray-return'],['carrom','call'],['lens','prism'],['projector','slides'],
    ['drone','model'],['roof-lights','sky-seat'],['meter','ramp']
  ].entries()){
    const scene=layout('amar',i);
    for(const id of ids){
      const f=scene.features.find(f=>f.id===id);
      assert.ok(f,id);assert.equal(findFeature(scene,{...f,fx:0,fy:1})?.id,id);
      assert.ok(routeTo(scene,{x:scene.stairLanding[0],y:scene.stairLanding[1]},[f.x,f.y]),id);
    }
  }
});

test('a tiny fraction of a stride after turning does not cancel an indoor route',()=>{
  for(const [id,floor,start,end] of [
    ['amar',5,'elevator','stairs'],
    ['imperia',0,'front-door','concierge'],
    ['cpcb',2,'weather','observation']
  ]){
    const room=enterRoom({id,name:id,kind:'office'});
    room.goTo(floor);
    for(const target of [start,end]){
      assert.ok(room.walkTo(target));
      // A corner falls just 0.00002 tiles before a frame boundary at this interval.
      for(let i=0;i<130;i++)room.tick(.075,0,0);
      const f=layout(id,floor).features.find(a=>a.id===target);
      assert.ok(Math.hypot(room.player.x-f.x,room.player.y-f.y)<.01,id+' '+target);
    }
  }
});
