import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceTaxi,boardRoute,taxiPose,taxiFrame} from '../dist/baner-trip.js';
import {distance,mapLength,travelSpeed,routeLength} from '../dist/baner-world.js';

const state=()=>({player:{x:0,y:0,fx:1,fy:0},step:0,mode:'bike',moving:true});
const pos=s=>[s.player.x,s.player.y];

test('a passenger walks, boards, rides along the street, gets out and walks to the pin',()=>{
  const s=state();
  assert.equal(taxiPose(s),null);
  boardRoute(s,{pickup:[[0,10]],drive:[[50,10],[50,45]],dropoff:[[55,45]]});
  assert.deepEqual(pos(s),[0,0]);
  const phases=new Set();
  let arrived=false;
  for(let i=0;!arrived&&i<250;i++){
    const {phase}=s.taxi,cab=taxiPose(s),before=pos(s);
    phases.add(phase);
    const walk=phase==='pickup'||phase==='dropoff';
    assert.equal(cab.occupied,!walk);
    if(phase==='pickup')assert.deepEqual([cab.x,cab.y],[0,10]);
    else if(phase==='dropoff')assert.deepEqual([cab.x,cab.y],[50,45]);
    else assert.deepEqual([cab.x,cab.y],before);
    const remaining=routeLength(before,s.route);
    arrived=advanceTaxi(s,.1);
    assert.ok(routeLength(pos(s),s.route)<=remaining);
    assert.ok(distance(before,pos(s))<=mapLength(travelSpeed(walk?'walk':'auto'))*.1+1e-6);
    if(phase==='boarding'||phase==='alighting')assert.deepEqual(pos(s),before);
    if(phase==='drive')assert.ok(s.player.y===10||s.player.x===50);
  }
  assert.equal(arrived,true);
  assert.deepEqual([...phases],['pickup','boarding','drive','alighting','dropoff']);
  assert.equal(s.mode,'bike');
  assert.deepEqual(pos(s),[55,45]);
  assert.equal(s.route.length,0);
  assert.equal(s.moving,false);
});

test('curbside pins need no extra walking or jump, even for a short trip',()=>{
  const s=state();
  boardRoute(s,{pickup:[],drive:[[.1,0],[.2,0],[.2,.1]],dropoff:[]});
  assert.equal(s.taxi.phase,'boarding');
  let ticks=0;
  while(!advanceTaxi(s,1/60)&&++ticks<240){}
  assert.ok(ticks>90&&ticks<240);
  assert.deepEqual(pos(s),[.2,.1]);
  assert.equal(s.step,0);
  assert.equal(taxiPose(s).occupied,false);
  assert.deepEqual([taxiPose(s).fx,taxiPose(s).fy],[0,1]);
});

test('a taxi waits at the Syngenta crossing and pulls away on green',()=>{
  for(const [from,entry,gap,red,green] of [
    [[-60.3,11.6],[-43.1,19.1],10,16,27],
    [[23.1,58.3],[-28.2,35.5],10,16,27],
    [[-37.6,2.2],[-39,7.1],1.85,0,17]
  ]){
    const s=state();
    [s.player.x,s.player.y]=from;
    boardRoute(s,{pickup:[],drive:[entry],dropoff:[]});
    for(let i=0;i<60;i++){
      s.t=red+i/10;
      assert.equal(advanceTaxi(s,.1),false);
    }
    assert.equal(s.taxi.waiting,true);
    assert.ok(Math.abs(distance(pos(s),entry)-gap)<.001);
    s.t=green;
    advanceTaxi(s,.1);
    assert.equal(s.taxi.waiting,false);
    assert.ok(distance(pos(s),entry)<gap);
  }
});

test('the passenger rounds the back, ducks into the open rear door and steps back out',()=>{
  for(const y of [-8,8]){
    const s=state();s.player.y=y;
    boardRoute(s,{pickup:[[0,0]],drive:[[32,0]],dropoff:[[32,y]]});
    const seen=new Set();
    let last;
    for(let i=0;i<900;i++){
      const f=taxiFrame(s),phase=s.taxi.phase;
      if(f.door){
        assert.ok(phase==='boarding'||phase==='alighting');
        assert.ok(f.door<=1&&f.door>0);
        if(f.door===1&&f.seated>0&&f.seated<1)seen.add(phase);
      }
      if(f.person){
        const {x,y}=f.person;
        assert.ok(Number.isFinite(x+y));
        if(f.person.duck===0)assert.ok(Math.abs(x-f.x)>2.45||Math.abs(y-f.y)>1.06,'inside car at '+phase);
        if(last)assert.ok(Math.hypot(x-last.x,y-last.y)<.32,'jolt at '+phase);
      }
      last=f.person;
      if(advanceTaxi(s,.01))break;
    }
    assert.deepEqual([...seen],['boarding','alighting']);
    assert.deepEqual(pos(s),[32,y]);
  }
});

test('roadside and very short connectors keep the cab still during each exchange',()=>{
  for(const gap of [0,.022,1.8])for(const reduced of [false,true]){
    const s=state();s.reduced=reduced;s.player.y=gap;
    boardRoute(s,{pickup:gap?[[0,0]]:[],drive:[[28,0]],dropoff:gap?[[28,gap]]:[]});
    let last,done;
    const parked=new Map();
    for(let i=0;i<800;i++){
      const f=taxiFrame(s),phase=s.taxi.phase;
      if(!i)assert.ok(Math.hypot(f.person.x,f.person.y-gap)<.001);
      if(reduced)assert.equal(f.door,0);
      if(phase==='boarding'||phase==='alighting'){
        if(!parked.has(phase))parked.set(phase,[f.x,f.y]);
        assert.deepEqual([f.x,f.y],parked.get(phase));
      }
      if(last){
        assert.ok(Math.hypot(f.x-last.x,f.y-last.y)<.33);
        if(last.person&&f.person)assert.ok(Math.hypot(f.person.x-last.person.x,f.person.y-last.person.y)<.25);
      }
      last=f;
      done=advanceTaxi(s,.01);
      if(done)break;
    }
    assert.ok(done&&parked.size===2);
    assert.deepEqual(pos(s),[28,gap]);
    assert.ok(last.alpha<.01&&Math.hypot(last.person.x-28,last.person.y-gap)<.11);
  }
});

test('passengers walking along the road clear the front and rear bumpers',()=>{
  for(const x of [-7,-2,1,3.8,15]){
    const s=state();s.player.x=x;
    boardRoute(s,{pickup:[[0,0]],drive:[[32,0]],dropoff:[]});
    while(s.taxi.phase==='pickup'){
      const f=taxiFrame(s);
      assert.ok(Math.abs(f.person.x-f.x)>2.45||Math.abs(f.person.y-f.y)>1.07);
      advanceTaxi(s,.01);
    }
  }
});
