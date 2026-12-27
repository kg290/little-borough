import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDriving} from '../dist/baner-driving.js';
import {createPaths} from '../dist/baner-path.js';

function drive({x=0,y=0,angle=0,speed=16,width=80,lanes,rain=false,steeringAssist,steeringSensitivity}={}){
  const road={id:42,width,lanes,kind:'primary',oneway:true,poly:[[-600,0],[600,0]]};
  const map={roads:[road]},sim=createDriving(map,createPaths(map));
  const s={player:{x,y,fx:1,fy:0},mode:'walk',t:0,carModel:'hatch',rain,steeringAssist,steeringSensitivity};
  assert.ok(sim.enter(s,'car'));
  Object.assign(s.player,{x,y,fx:Math.cos(angle),fy:Math.sin(angle)});
  s.drive.speed=speed;
  function run(frames,steer=0,gas=0,hand=false,rate=60){
    for(let i=0;i<frames;i++){
      s.t+=1/rate;
      sim.step(s,1/rate,steer,gas,hand);
    }
  }
  return {s,p:s.player,v:s.drive,run};
}

test('one extra frame of steering at speed cannot turn a nudge into a spin',()=>{
  let last=0;
  for(let ticks=4;ticks<=20;ticks++){
    const {p,run}=drive();
    run(ticks,1,1);
    run(90,0,1);
    assert.ok(p.y>last&&p.y-last<.5,'lateral step '+(p.y-last)+' at '+ticks);
    assert.ok(Math.abs(p.fy)<.018,'settles back to road tangent');
    last=p.y;
  }
  assert.ok(last>1.6&&last<4.5,'controlled lane change, '+last);
});

test('releasing the wheel in a passing gap settles the car without pulling it out of a chosen lane',()=>{
  for(const sign of [-1,1]){
    for(const steeringAssist of ['gentle','strong','off']){
      for(const y of [.95,2.4]){
        const {v,p,run}=drive({width:9,lanes:2,y:y*sign,steeringAssist});
        v.line=null;
        run(120,0,1);
        if(y>2||steeringAssist==='off')assert.ok(Math.abs(p.y-sign*y)<.05,'leave a deliberate line alone');
        else assert.ok(Math.abs(p.y)<(steeringAssist==='strong'?.2:.4),steeringAssist+' error '+p.y);
        run(15,sign,1);
        assert.ok(sign*p.fy>.07,'fresh steering takes priority');
        assert.equal(v.line,null);
      }
    }
    const parked=drive({width:9,lanes:2,y:sign,speed:2});
    parked.v.line=null;
    parked.run(36,0,.05);
    assert.equal(parked.p.y,sign);
  }
});

test('tapping the wheel to line up after a bend leaves room to pass on either side',()=>{
  for(const sign of [-1,1]){
    const offsets=[];
    for(let frames=14;frames<=19;frames++){
      const {p,v,run}=drive({y:sign*1.85,angle:sign*.13,speed:0,width:9,lanes:2});
      v.model='sport';
      v.line=null;
      run(82,0,1);
      run(frames,-sign);
      run(140,0,1);
      assert.equal(v.impact,undefined);
      offsets.push(p.y);
    }
    assert.ok(offsets.every(y=>Math.abs(y)<.33),offsets.toString());
    const {p,run}=drive({speed:17,width:9,lanes:2});
    run(24,sign,1);
    run(120,0,1);
    assert.ok(p.y*sign>1.9,'a longer press still changes lanes');
  }
});

test('steering has a constant low-speed turning circle, gentler inputs at speed and an assist switch',()=>{
  for(const speed of [2,4]){
    const {p,v,run}=drive({speed});
    v.steer=1;
    run(10,1);
    assert.ok(Math.abs(v.distance/Math.atan2(p.fy,p.fx)-4.35)<.025);
  }
  const rates=[8,22].map(speed=>{
    const {p,run}=drive({speed});
    run(18,1);
    return p.fy;
  });
  assert.ok(rates[1]<rates[0]*.62);
  const responses=['low','normal','high'].map(steeringSensitivity=>{
    const {p,run}=drive({steeringSensitivity});
    run(10,1);
    return p.fy;
  });
  assert.ok(responses[0]<responses[1]&&responses[1]<responses[2]);
  const offsets=['off','gentle','strong'].map(steeringAssist=>{
    const {p,run}=drive({steeringAssist,angle:.11});
    run(40);
    return p.y;
  });
  assert.ok(offsets[0]>.95&&offsets[1]>.1&&offsets[1]<.8&&offsets[2]<offsets[1]);
});

test('brake to a stop before reverse, rain lengthens a stop, lifting the throttle coasts',()=>{
  const stops=[false,true].map(rain=>{
    const {v,run}=drive({rain});
    let frame=0;
    do {run(1,0,-1);frame++;}while(v.speed>0&&frame<200);
    assert.equal(v.speed,0);
    const end=v.distance;
    run(7,0,-1);assert.equal(v.speed,0);
    run(20,0,-1);assert.ok(v.speed<0&&v.speed>-2);
    return end;
  });
  assert.ok(stops[0]>10&&stops[0]<18&&stops[1]>stops[0]*1.12);
  const {v,run}=drive();
  run(60);
  assert.ok(v.speed>13&&v.speed<15.5);
  run(600);assert.equal(v.speed,0);
});

test('handbrake introduces recoverable slip, rain reduces grip and straight braking remains stable',()=>{
  const slips=[false,true].map(rain=>{
    const {v,run}=drive({rain});
    run(14,1,1,true);
    assert.ok(v.handbrake&&v.skid>.3&&v.speed<16);
    const slip=v.slip;
    assert.ok(slip<-.08&&slip>-.55);
    run(80,0,1);
    assert.ok(!v.handbrake&&Math.abs(v.slip)<.01&&v.skid<.02);
    return Math.abs(slip);
  });
  assert.ok(slips[1]>slips[0]);
  const {v,p,run}=drive({rain:true});
  run(150,0,1,true);
  assert.equal(v.speed,0);
  assert.equal(p.y,0);
});

test('a curb lip can be mounted at walking speed without entering a sidewalk',()=>{
  const {v,p,run}=drive({width:9,y:3.26,speed:2,angle:.09,steeringAssist:'off'});
  run(25,0,.05);
  assert.ok(v.bump>0&&v.suspension>0);
  run(20,0,.05);
  assert.ok(v.distance>1&&p.y>3.34&&v.kerb);
  assert.ok(v.bump===0&&Math.abs(v.suspension)<.001);
  run(180,1,1);
  assert.ok(p.y<3.9);
});

test('U-turns clear a 12.5 m opening, a narrower street takes a three-point turn',()=>{
  for(const width of [9,12.5]){
    const {p,v,run}=drive({width,speed:4,y:1.23-width/2});
    for(let i=0;i<250&&v.speed&&p.fx>-.995;i++)run(1,1,.02);
    if(width===9){
      assert.equal(v.speed,0);
      run(25,-1,-1);
      assert.ok(v.speed<0);
      for(let i=0;i<120&&p.fx>-.92&&v.speed<0;i++)run(1,-1,-1);
      run(25,0,0,true);
      for(let i=0;i<150&&p.fx>-.997;i++)run(1,1,1);
    }else assert.equal(v.impact,undefined);
    assert.ok(p.fx<-.99&&v.speed>0);
  }
});

test('the local speed breaker moves the suspension, gravel under one tyre reduces grip',()=>{
  for(const [id,kind] of [[473560019,'hump'],[250171847,'gravel']]){
    const road={id,width:6,kind:'residential',oneway:true,poly:[[0,0],[300,0]]};
    const map={roads:[road]},sim=createDriving(map,createPaths(map));
    const s={player:{x:kind==='hump'?39:58,y:0,fx:1,fy:0},t:0,mode:'walk'};
    assert.ok(sim.enter(s,'car'));
    s.drive.speed=12;
    for(let i=0;i<3;i++)sim.step(s,1/60,0,-1);
    assert.equal(s.drive.surface,kind);
    assert.ok(Math.abs(s.drive.suspension)>.002);
    if(kind==='hump')assert.ok(s.drive.bump>.6&&s.drive.speed<11.5);
    else assert.ok(s.drive.speed>11.5);
    for(let i=0;i<70;i++)sim.step(s,1/60,0,.1);
    assert.equal(s.drive.surface,'');
    assert.ok(Math.abs(s.drive.suspension)<.001);
  }
});

test('steering, momentum and stopping distance agree on slow and fast screens',()=>{
  const drives=[15,30,60,120].map(rate=>{
    const {p,v,run}=drive({rain:true});
    run(rate,0,1,false,rate);
    run(rate/5,1,1,false,rate);
    run(rate/5,0,0,false,rate);
    run(rate/5,-1,0,true,rate);
    run(rate,0,-1,false,rate);
    return [p.x,p.y,p.fy,v.speed,v.distance];
  });
  for(const row of drives)for(const [i,n] of row.entries())assert.ok(Math.abs(n-drives.at(-1)[i])<.09,JSON.stringify(drives));
});
