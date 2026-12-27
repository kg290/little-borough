import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createDriving} from '../dist/baner-driving.js';
import {overlap,vehicles} from '../dist/baner-vehicles.js';
import {createTraffic} from '../dist/baner-flow.js';
import {streetTemplate,updateTraffic} from '../dist/baner-life.js';
import {createPaths} from '../dist/baner-path.js';
import {bypassHeight,onDeck} from '../dist/baner-bypass.js';
import {indexWorld,prepareDiningBlock} from '../dist/baner-world.js';
import {perimeter} from '../dist/baner-forecourt.js';

const city=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(city);
const streets=createPaths({...city,barriers:perimeter});
const straight={id:42,width:9,oneway:true,kind:'primary',poly:[[-300,0],[300,0]]};
const map={roads:[straight],buildings:[],areas:[]};
const state=(x=0,y=-7)=>({player:{x,y,fx:1,fy:0},mode:'walk',t:0,time:13,carModel:'sedan'});
const noop=()=>{};

test('a horn and one short right input pass traffic behind Amar without braking or hitting the kerb',()=>{
  const way=city.roads.find(r=>r.id===103404832);
  const [x,y,fx,fy]=streetTemplate(way).at(64,0),s=state(x,y);
  Object.assign(s.player,{fx,fy});
  s.carModel='hatch';s.trafficDensity='balanced';
  s.traffic=createTraffic(city.roads,streetTemplate,city.places,[],indexWorld(city));
  const sim=createDriving(city,streets,s.traffic);
  updateTraffic(s);assert.ok(sim.enter(s,'car'));
  const passed=new Set(),ahead=new Set();
  let fast=0;
  const finish=streetTemplate(way).length-64-4;
  for(let i=0;i<460&&s.drive.distance<finish;i++){
    s.t=i/30;
    if(i===49)s.hornAt=s.t;
    updateTraffic(s);sim.step(s,1/30,i>=70&&i<79?1:0,1);
    s.traffic.draw(way,()=>true,(u,v,dx,dy,kind,id)=>{
      if(dy>-.7)return;
      if(v<s.player.y-5)ahead.add(id);
      if(v>s.player.y+5&&ahead.has(id))passed.add(id);
    });
    assert.equal(s.drive.impact,undefined);
    if(s.drive.speed>70/3.6)fast++;
  }
  assert.ok(fast>=8*30&&passed.size>0);
});

test('a fast player remains visible to yielding drivers around a bend on both busy through roads',()=>{
  const grid=indexWorld(city);
  for(const [id,at,frames] of [[239844585,null,660],[345742763,18.5,450]]){
    const r=city.roads.find(road=>road.id===id);
    const [x,y,fx,fy]=at==null?[-18,22,1,0]:streetTemplate(r).at(at,0);
    const s=state(x,y);
    Object.assign(s.player,{fx,fy});
    s.carModel='hatch';s.trafficDensity='balanced';
    s.traffic=createTraffic(city.roads,streetTemplate,city.places,[],grid);
    const sim=createDriving(city,streets,s.traffic);
    updateTraffic(s);
    assert.ok(sim.enter(s,'car'));
    for(let i=0;i<frames;i++){
      s.t=i/30;updateTraffic(s);sim.step(s,1/30,0,1);
      assert.equal(s.drive.impact,undefined,'unexpected contact on '+id+' at '+s.t);
    }
    assert.ok(s.drive.speed>20);
  }
});

test('a rush-hour driver checks the entire merge while a faster car accelerates from rest',()=>{
  const grid=indexWorld(city),west=city.roads.find(r=>r.id===250162145);
  // Include a change that starts 160 m away at full speed in wet traffic.
  for(const [model,opposite,hour,wait] of [
    ['sport',false,9,0],['sport',false,9,19],['hatch',false,9,95],['sport',true,9,0],['sport',true,18,95],['sport',true,18,275],['sport',true,18,450]
  ]){
    const [x,y,fx,fy]=opposite?streetTemplate(west).at(1000,0):[-18,22,1,0];
    const s={...state(),player:{x,y,fx,fy},carModel:model,time:hour,rain:hour===18,trafficDensity:'balanced',
      traffic:createTraffic(city.roads,streetTemplate,city.places,[],grid)};
    const sim=createDriving(city,streets,s.traffic);
    for(let i=0;i<=wait;i++){s.t=i/30;updateTraffic(s);}
    assert.ok(sim.enter(s,'car'));
    const duration=opposite?22:13;
    for(let i=0;i<duration*30;i++){
      s.t=(i+wait)/30;updateTraffic(s);sim.step(s,1/30,0,1);
      assert.equal(s.drive.impact,undefined,`${model} at ${hour} cut off after ${Math.round(s.drive.distance)} m`);
    }
    assert.ok(s.drive.speed>=(model==='sport'?40:27));
  }
});

test('visiting an unrelated road never changes the vehicle that will be in our lane',()=>{
  const far={...straight,id:52,poly:[[-80,800],[80,800]]};
  const roads=[straight,far];
  function sample(renderFar){
    const traffic=createTraffic(roads,streetTemplate,[],[],indexWorld({...map,roads}));
    traffic.begin(0,[[0,400,1,2]]);
    if(renderFar)traffic.draw(far,()=>true,noop);
    traffic.begin(1,[[0,0,1,2]]);
    const models=[];
    traffic.draw(straight,()=>true,(x,y,fx,fy,k,id,m)=>models.push([id,m.half]));
    return models;
  }
  assert.deepEqual(sample(false),sample(true));
});

test('the length of the camera frustum cannot change cross traffic at the next junction',()=>{
  const side={...straight,id:43,poly:[[150,-100],[150,100]]};
  const roads=[straight,side],world={...map,roads};
  function drive(far){
    const s=state(),traffic=s.traffic=createTraffic(roads,streetTemplate,[],[],indexWorld(world));
    s.trafficDensity='balanced';
    const sim=createDriving(world,createPaths(world),traffic);
    assert.ok(sim.enter(s,'car'));
    s.drive.speed=18;
    for(let frame=0;frame<275;frame++){
      s.t=frame/30;updateTraffic(s);
      if(s.player.x+far>=150)traffic.draw(side,()=>true,noop);
      sim.step(s,1/30,0,1);
    }
    return [s.player.x,s.drive.speed];
  }
  assert.deepEqual(drive(46),drive(178));
});

test('no through traffic on private drives the player cannot enter',()=>{
  const road={...straight,access:'private'};
  const traffic=createTraffic([road],streetTemplate);
  traffic.begin(0,[[0,0,1,2]]);
  let count=0;
  traffic.draw(road,()=>true,()=>count++);
  assert.equal(count,0);
});

test('cross both ground routes without colliding with the NH48 deck 7 m above',()=>{
  const decks=city.roads.filter(onDeck);
  for(const [x,y] of [[-614.22,-308.165],[-681.835,-352.3]]){
    const s=state(x,y),traffic=s.traffic=createTraffic(decks,streetTemplate);
    const sim=createDriving(city,streets,traffic);
    assert.ok(sim.enter(s,'car'));
    for(let frame=0;frame<315;frame++){
      updateTraffic(s);
      for(const deck of decks)traffic.draw(deck,()=>true,noop);
      sim.step(s,1/60,0,1);s.t+=1/60;
      assert.equal(bypassHeight(s),0);
    }
    assert.ok(s.drive.distance>57,'underpass distance '+s.drive.distance);
  }
});

test('turning away from a moving bus with physical clearance is not a collision',()=>{
  const s=state(),traffic=s.traffic=createTraffic([straight],streetTemplate);
  const sim=createDriving(map,createPaths(map),traffic);
  assert.ok(sim.enter(s,'car'));
  let bus;
  function tick(){
    updateTraffic(s);
    traffic.draw(straight,()=>true,(x,y,fx,fy,kind)=>{if(kind==='bus'&&Math.abs(x)<60)bus={x,y};});
  }
  tick();
  Object.assign(s.player,{x:bus.x-2.85,y:.65,fx:1,fy:0});
  s.drive.speed=10;
  for(let frame=0;frame<19;frame++){
    tick();sim.step(s,1/60,1,1);s.t+=1/60;
    const {y,fx,fy}=s.player;
    assert.ok(y-bus.y-1.45-1.08*fx-2.45*fy>.45);
    assert.ok(s.drive.speed>9,'speed lost at frame '+frame);
  }
});

test('a solid moving obstacle is registered before drawing and at its real size',()=>{
  const traffic=createTraffic([straight],streetTemplate,[],[],indexWorld(map));
  const s=state(0,0);s.traffic=traffic;
  updateTraffic(s);
  const before=traffic.clearance(0,-2.8,1,0,1,2);
  assert.ok(before>0&&before<35,'sensor must work before painting');
  const sizes=new Set();
  traffic.draw(straight,()=>true,(x,y,dx,dy,k,id,m)=>{if(k==='car')sizes.add(m.half);});
  assert.equal(traffic.clearance(0,-2.8,1,0,1,2),before);
  assert.ok(sizes.has(2.12)&&sizes.has(2.45),'hatch and sedan sizes');
});

test('a real head-on impact stops at the bumper and still permits reversing away',()=>{
  const s=state(),traffic=s.traffic=createTraffic([straight],streetTemplate,[],[],indexWorld(map));
  const sim=createDriving(map,createPaths(map),traffic);
  assert.ok(sim.enter(s,'car'));
  Object.assign(s.player,{x:32,y:-2.8,fx:-1,fy:0});
  s.drive.speed=14;
  traffic.begin(0,[[32,-2.8,1.08,2.45]],13);
  for(let i=0;i<30;i++)sim.step(s,1/60,0,1);
  const x=s.player.x;
  assert.equal(s.drive.speed,0);
  assert.equal(s.drive.impact?.kind,'vehicle');
  assert.ok(x>25.45&&x<26,'stopped against the bus bumper at '+x);
  for(let i=0;i<60;i++)sim.step(s,1/60,0,-1);
  assert.ok(s.player.x>x+.8);
});

test('staying on the same bumper counts once until the cars separate',()=>{
  const s=state(0,0);s.carModel='sport';
  const lead={...vehicles.auto,x:11,y:1.37,dx:1,dy:0,car:{id:721,speed:6.5}};
  const traffic={clearance:()=>Infinity,contact:(p,m)=>overlap(p.x,p.y,p.fx,p.fy,m.width,m.half,lead)};
  const sim=createDriving(map,createPaths(map),traffic);
  assert.ok(sim.enter(s,'car'));
  s.drive.speed=24;
  const impacts=new Set();
  function run(frames,gas){
    for(let i=0;i<frames;i++){
      s.t+=1/30;lead.x+=6.5/30;lead.car.speed=6.5;
      sim.step(s,1/30,0,gas);
      if(s.drive.impact)impacts.add(s.drive.impact);
      assert.ok(s.player.x+vehicles.sport.half<=lead.x-lead.half,'the bumper stays solid');
    }
  }
  run(210,1);
  assert.equal(impacts.size,1);
  run(42,0);run(90,1);
  assert.equal(impacts.size,2);
});

test('both directions at Amar sustain an open run with active balanced traffic',()=>{
  const grid=indexWorld(city);
  for(const [id,station] of [[239844585,null],[250162145,1000]]){
    const s=state(-18,22);
    if(station){
      const [x,y,fx,fy]=streetTemplate(city.roads.find(r=>r.id===id)).at(station,0);
      Object.assign(s.player,{x,y,fx,fy});
    }
    Object.assign(s,{carModel:'hatch',trafficDensity:'balanced',traffic:createTraffic(city.roads,streetTemplate,city.places,[],grid)});
    const sim=createDriving(city,streets,s.traffic);
    updateTraffic(s);assert.ok(sim.enter(s,'car'));
    let cruise=0,best=0;
    for(let frame=1;frame<=540;frame++){
      s.t=frame/30;
      updateTraffic(s);
      sim.step(s,1/30,0,1);
      cruise=s.drive.speed*3.6>=70?cruise+1:0;
      best=Math.max(cruise,best);
    }
    assert.ok(best>=8*30,'continuous cruising seconds on '+id+': '+best/30);
    assert.ok(s.drive.distance>280);
  }
});

test('balanced traffic has groups and room to pass, without depopulating the city',()=>{
  const road=city.roads.find(r=>r.id===239844585);
  function sample(mode,hour){
    const traffic=createTraffic(city.roads,streetTemplate,city.places);
    traffic.begin(0,[],hour,mode);
    const cars=[];
    traffic.draw(road,()=>true,(x,y,dx,dy,kind,id,m)=>cars.push({x,y}));
    return cars;
  }
  const count=sample('realistic',13).length,day=sample('balanced',13);
  assert.ok(day.length>count*.44&&day.length<count*.66,[day.length,count]);
  assert.ok(sample('light',13).length<day.length);
  assert.ok(sample('balanced',2).length<day.length);
  assert.ok(sample('balanced',9).length>day.length);
  assert.ok(day.some((p,i)=>i&&p.x-day[i-1].x>85),'gaps between clusters');
});

test('recovery re-centres on a clear, reachable road and keeps the selected car and GPS',()=>{
  const sim=createDriving(map,createPaths(map));
  const s=state();
  s.carModel='hatch';
  assert.ok(sim.enter(s,'car'));
  s.route=[[70,0]];s.destination={name:'Cafe'};
  s.drive.distance=30;s.drive.speed=2;
  Object.assign(s.player,{x:10,y:2,fx:0,fy:1});
  s.carModel='sedan';
  assert.ok(sim.recover(s));
  assert.equal(s.drive.model,'hatch');
  assert.equal(s.drive.distance,30);
  assert.equal(s.drive.speed,0);
  assert.equal(s.player.fx,1);
  assert.equal(s.player.y,0);
  assert.equal(s.destination.name,'Cafe');
  assert.deepEqual(s.route,[[70,0]]);
  s.passenger={};
  assert.equal(sim.recover(s),false);
});

test('a glancing kerb strike slides along the road while a wall still stops the car',()=>{
  const sim=createDriving(map,createPaths(map),null,x=>x>=45);
  const s=state();
  assert.ok(sim.enter(s,'car'));
  Object.assign(s.player,{y:2.65,fx:Math.cos(.25),fy:Math.sin(.25)});
  s.drive.speed=13;
  for(let i=0;i<25;i++)sim.step(s,1/60,0,1);
  assert.ok(s.drive.speed>8&&s.player.x>3);
  assert.ok(s.player.y<3.5);
  for(let i=0;i<300;i++)sim.step(s,1/60,0,1);
  assert.equal(s.drive.speed,0);
  assert.ok(s.player.x<43);
});

test('reduced decorative motion does not freeze a solid queue while driving',()=>{
  const s=state(),traffic=s.traffic=createTraffic([straight],streetTemplate);
  const sim=createDriving(map,createPaths(map),traffic);
  s.reduced=true;
  assert.ok(sim.enter(s,'car'));
  s.player.y=2.8;
  for(let i=0;i<600;i++){
    updateTraffic(s);traffic.draw(straight,()=>true,noop);
    sim.step(s,1/60,0,1);s.t+=1/60;
  }
  assert.ok(s.drive.distance>45,s.drive.distance);
});
