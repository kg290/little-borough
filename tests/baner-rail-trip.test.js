import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createMetro} from '../dist/baner-metro.js';
import {createPaths} from '../dist/baner-path.js';
import {advanceMetro,doorOpening,enterPlatform,exitIndex,leaveEarly,onRail,savedGate} from '../dist/baner-rail-trip.js';
import {stationPins,tripStatus} from '../dist/baner-rail-ui.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
const paths=createPaths(map),service=createMetro(map,paths),{stations}=service;
function board(a,b,t=0){
  const s={railTime:t,t,player:{},mode:'walk',moving:true,route:[[1,1]]};
  assert.ok(enterPlatform(s,service,stations[a],stations[b]));
  assert.deepEqual(s.route,[]);
  assert.equal(s.moving,false);
  return s;
}
function move(s,dt=.1,sounds=[]){
  s.t+=dt;
  return advanceMetro(s,dt,kind=>sounds.push(kind));
}

test('the station picker and on-foot route hand off to the right gate, even at index zero',()=>{
  assert.equal(onRail({metro:{phase:'access'}}),false);
  assert.equal(savedGate({metro:{phase:'access'}}),null);
  const pins=stationPins(service);
  assert.equal(pins.length,7);
  for(const [i,p] of pins.entries()){
    assert.equal(p.station,stations[i]);
    assert.equal(p.key,stations[i].key);
    assert.deepEqual(p.approach,stations[i].approach);
  }
  const s=board(0,6,173.86);
  const {departure,stopTimes}=s.metro.journey;
  assert.ok(departure-s.railTime>=6);
  assert.equal(onRail(s),true);
  assert.equal(exitIndex(s),0);
  assert.deepEqual(savedGate(s),stations[0].approach);
  assert.equal(doorOpening(s),0);
  s.railTime=stopTimes[0]+1.5;
  assert.equal(doorOpening(s),1);
  s.railTime=departure-.2;move(s);
  assert.equal(doorOpening(s),0);
  assert.equal(s.metro.phase,'ride');
  assert.equal(exitIndex(s),1);
  assert.equal(tripStatus(s)[1],stations[1].short);
});

test('full runs in both directions dwell, sound the chime and safely restore each last gate',()=>{
  for(const [a,b] of [[0,6],[6,0]])for(const rate of [1,3,6]){
    const s=board(a,b,121.321),seen=new Set(),sounds=[];
    s.metro.rate=rate;
    let end;
    for(let i=0;i<5100&&!end;i++){
      end=move(s,.1,sounds);
      const {sample,journey}=s.metro;
      assert.deepEqual(savedGate(s),journey.stops[sample.lastIndex].approach);
      if(sample.station)seen.add(sample.station.index);
      else assert.equal(doorOpening(s),0);
    }
    assert.equal(end,stations[b]);
    assert.equal(seen.size,7);
    assert.equal(s.metro.phase,'exit');
    assert.equal(doorOpening(s),1);
    assert.equal(sounds.filter(k=>k==='lift-arrive').length,7);
    assert.equal(tripStatus(s)[1],end.short);
  }
});

test('early exit waits for the next station, or uses an open platform during a dwell',()=>{
  for(const [from,to] of [[1,6],[5,0]]){
    const s=board(from,to),{journey}=s.metro;
    s.railTime=journey.departure+1;move(s);
    assert.equal(leaveEarly(s),false);
    assert.equal(s.destination,journey.stops[1]);
    assert.deepEqual(savedGate(s),stations[from].approach);
    s.railTime=journey.stopTimes[1];move(s);
    assert.equal(s.metro.phase,'exit');
    s.t+=2;assert.equal(move(s),journey.stops[1]);
    const q=board(from,to);
    q.railTime=q.metro.journey.stopTimes[2]+1.5;move(q);
    assert.equal(exitIndex(q),2);
    assert.equal(leaveEarly(q),true);
    assert.deepEqual(savedGate(q),journey.stops[2].approach);
  }
});
