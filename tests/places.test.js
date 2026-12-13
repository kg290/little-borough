import test from 'node:test';
import assert from 'node:assert/strict';
import {street} from '../dist/street-art.js';
import {allRooms} from '../dist/rooms.js';
import {sideDoors} from '../dist/apartments.js';
import {canStand,routeTo,findFeature} from '../dist/world.js';
import {terraces,roomExtras,lotDoors,lots} from '../dist/terraces.js';
import {buildStage} from '../dist/new-builds.js';
import {metroEntrances} from '../dist/metro.js';
import {coastEntrances} from '../dist/coast.js';
import {createCompanions,restorePet} from '../dist/companions.js';
import {advanceRound,gameRound,restoreScreens} from '../dist/screens.js';

test('all outdoor doors and transit stops remain reachable after adding new footprints',()=>{
  const court=street;
  const features=street.features.concat(sideDoors,metroEntrances,coastEntrances,lotDoors(4));
  for(const f of features){
    assert.ok(canStand(court,f.x,f.y),f.id);
    assert.ok(routeTo(court,{x:street.spawn[0],y:street.spawn[1]},[f.x,f.y]),f.id);
    assert.equal(findFeature(court,{...f,fx:0,fy:1},features)?.id,f.id);
  }
});
test('terrace returns, screens, seats and doorways can be reached on foot',()=>{
  for(const scene of [...Object.values(terraces),...Object.keys(roomExtras).map(id=>allRooms[id])]){
    const all=scene.features.concat(roomExtras[scene.id]||[]);
    assert.ok(canStand(scene,...scene.spawn),scene.id);
    for(const f of all){
      const key=scene.id+' · '+f.id;
      assert.ok(routeTo(scene,{x:scene.spawn[0],y:scene.spawn[1]},[f.x,f.y]),key);
      assert.equal(findFeature(scene,{...f,fx:0,fy:1},all)?.id,f.id,key);
      if(f.action==='travel')assert.ok(canStand(({court:street,...terraces,...allRooms})[f.target],...f.landing),key);
    }
  }
});
test('both construction sites progress and become usable at completion',()=>{
  for(const lot of lots){
    const steps=new Set();
    for(let i=0;i<=lot.opens*24;i++){
      const day=1+Math.floor(i/24),step=buildStage(lot,{day,time:i%24});
      steps.add(step);
      assert.equal(lotDoors(day).find(d=>d.target===lot.id).action,step===4?'travel':'inspect');
    }
    assert.deepEqual([...steps],[0,1,2,3,4]);
  }
});
test('animals roam, follow the player indoors and go home on request',()=>{
  const s={scene:'court',t:1,player:{x:63.35,y:10.72},boat:{},metro:{}};
  const a=createCompanions(s);
  a.step(street,.04);
  const before=a.features();assert.equal(before.length,5);
  for(let i=0;i<45;i++){s.t+=.05;a.step(street,.05);}
  assert.notDeepEqual(a.features(),before);
  const wait=a.features()[0];
  for(let i=0;i<120;i++){s.t+=.05;a.step(street,.05,'miso');}
  assert.deepEqual(a.features()[0],wait,'Miso waits while the player walks to her map marker');
  s.pet=restorePet({id:'miso'});s.scene='cinema';s.player={x:4.75,y:8.1};
  a.step(allRooms.cinema,.04);
  assert.deepEqual(a.features().map(f=>f.pet),['miso']);
  s.pet.following=false;a.step(allRooms.cinema,.04);assert.equal(a.features().length,0);
  s.scene='home';a.step(allRooms.home,.04);assert.equal(a.features()[0].pet,'miso');
  assert.equal(restorePet({id:'missing'}),null);
});
test('both arcade rules score successes and end on mistakes, paintings and records persist',()=>{
  for(const catchStars of [true,false]){
    const round=gameRound();
    round.objects.push({y:108,lane:catchStars?1:2});advanceRound(round,.04,catchStars);
    assert.equal(round.score,1);assert.ok(!round.ended);
    round.objects.push({y:107,lane:catchStars?0:1});advanceRound(round,.05,catchStars);
    assert.ok(round.ended);
  }
  const data=restoreScreens();data.art[3]=5;data.catch=6;data.channel=2;
  assert.deepEqual(restoreScreens(JSON.parse(JSON.stringify(data))),data);
});
