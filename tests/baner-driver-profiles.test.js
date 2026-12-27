import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roadProfile,driverProfile} from '../dist/baner-driver-profiles.js';

const {roads}=JSON.parse(readFileSync('dist/baner.json'));
const road=id=>roads.find(r=>r.id===id);
const baner=road(239844585),bypass=road(52875676);

test('local cruise speeds follow real carriageways, office gates and shop streets',()=>{
  for(const id of [239844585,250162145])
    assert.deepEqual(roadProfile(road(id)),{area:'baner',speed:9.2,passing:11.3});
  for(const id of [52875676,52875679,1484133384,1494628502])
    assert.deepEqual(roadProfile(road(id)),{area:'bypass',speed:16.5,passing:19.5});
  assert.deepEqual(roadProfile(road(276154595)),{area:'high-street',speed:7,passing:8.6});
  assert.equal(roadProfile(road(652054926)).passing,null);
  for(const id of [103404832,250171833,250171867]){
    const {area,speed,passing}=roadProfile(road(id));
    assert.equal(area,'office');
    assert.ok(speed<7);
    assert.equal(passing,null);
  }
  assert.equal(roadProfile(road(345742751)).area,'residential');
  assert.ok(roadProfile(road(1119551927)).speed<roadProfile(road(345742751)).speed);
  for(const r of roads){
    const {speed,passing}=roadProfile(r);
    assert.ok(speed>0&&speed<21);
    if(passing!==null)assert.ok(r.oneway&&r.width>=7&&r.lanes!==1&&passing>speed);
  }
});

test('actual spawn IDs generate repeatable personalities that survive a turn and a lane change',()=>{
  // Traffic reserves two indices per road and advances by this whole stride.
  const start=roads.indexOf(baner)*2+1;
  const ids=Array.from({length:256},(_,n)=>n*roads.length*2+start);
  const expected=ids.map(id=>driverProfile('car',id,baner,9.2));
  const styles=new Map();
  for(let i=ids.length-1;i>=0;i--){
    const id=ids[i],base=expected[i],fast=driverProfile('car',id,baner,11.3);
    const turn=driverProfile('car',id,road(103404832),6.8);
    assert.deepEqual(driverProfile('car',id,baner,9.2),base);
    assert.ok(fast.cruise>base.cruise&&base.cruise>turn.cruise);
    assert.deepEqual({...turn,cruise:base.cruise},base);
    assert.deepEqual({...fast,cruise:base.cruise},base);
    styles.set(base.style,base);
  }
  const queue=['learner','cautious','commuter','brisk'].map(key=>styles.get(key));
  for(let i=1;i<queue.length;i++){
    const a=queue[i-1],b=queue[i];
    assert.ok(a.cruise<b.cruise&&a.accel<b.accel&&a.following>b.following);
    assert.ok(a.yields>b.yields);
  }
});

test('autos and delivery scooters have distinct responses with bounded gaps and speeds',()=>{
  const couriers=[];
  for(let id=1;id<=128;id++){
    for(const kind of ['car','auto','scooter']){
      const p=driverProfile(kind,id,bypass,19.5);
      assert.ok(p.cruise>11&&p.cruise<23);
      assert.ok(p.accel>=1.8&&p.accel<4);
      assert.ok(p.brake>p.accel&&p.brake<=7);
      assert.ok(p.following>=.75&&p.following<=2);
      assert.ok(p.yields>=0&&p.yields<=1);
      if(kind==='auto')assert.equal(p.style,'auto');
      if(p.style==='delivery'){
        assert.equal(kind,'scooter');
        assert.ok(p.accel>driverProfile('auto',id,bypass,19.5).accel);
        couriers.push(id);
      }
    }
  }
  assert.ok(couriers.length>8&&couriers.length<60);
});

test('bypass trucks hold the slow lane pace, brake progressively and leave a longer gap',()=>{
  const {speed,passing}=roadProfile(bypass);
  const truck=driverProfile('truck',7,bypass,speed);
  assert.deepEqual(truck,{style:'truck',cruise:13,accel:1.25,brake:4.4,following:1.8,yields:0});
  assert.deepEqual(driverProfile('truck',41,bypass,passing),truck);
  assert.equal(driverProfile('truck',7,bypass,9).cruise,9);
  const bus=driverProfile('bus',8,bypass);
  assert.ok(truck.cruise<speed&&truck.accel<bus.accel&&truck.brake<bus.brake&&truck.following>bus.following);
});

test('scheduled buses retain the seeded cruise and boarding-distance arithmetic',()=>{
  for(const r of [baner,road(250162145),bypass,road(276154595)]){
    const base=r===baner||r.id===250162145?9.2:7.8;
    assert.equal(driverProfile('bus',8,r).cruise,base);
    for(const id of [8,20,32]){
      const cruise=base*(.88+id/200);
      const bus=driverProfile('bus',id,r,cruise);
      assert.equal(bus.style,'bus');
      assert.equal(bus.cruise**2/5,cruise**2/5);
      assert.equal(bus.accel,1.45);
      assert.equal(bus.brake,5.8);
      assert.equal(bus.yields,0);
    }
  }
});
