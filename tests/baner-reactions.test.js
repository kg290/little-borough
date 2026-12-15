import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaths} from '../dist/baner-path.js';
import {createWalkers} from '../dist/baner-walkers.js';
import {streetTemplate,roadTraffic,walker,updateTraffic} from '../dist/baner-life.js';

function pavement(oneway=true){
  const road={id:201,kind:'residential',width:6,oneway,poly:[[0,0],[185,0]]};
  const paths=createPaths({roads:[road],buildings:[]});
  const walkers=createWalkers(paths,streetTemplate,[road]);
  const s={walkers,t:0,rain:false,player:{x:16,y:0},traffic:{draw(){},
    clearance:()=>Infinity,begin:(t,avoid)=>{s.avoid=avoid;}}};
  function frame(t){
    s.t=t;
    updateTraffic(s);
    const actors=[];
    roadTraffic(road,t,()=>true,s,(x,y,fx,fy,kind,id,motion)=>{
      const sprite=walker(s,id,fx,fy,motion);
      actors.push({x,y,fx,fy,id,...motion,sprite});
    });
    return actors;
  }
  return {s,frame};
}

test('a shower opens canopies in stages, then walkers reach an awning, fold and leave when it clears',()=>{
  const {s,frame}=pavement();
  const start=frame(0),shelter=[16,-3.5];
  s.shelters=[shelter];s.rain=true;
  let last=start[0],opened=false;
  for(let i=1;i<=440;i++){
    const actors=frame(i/20),a=actors[0];
    assert.equal(actors.length,start.length);
    assert.ok(Math.hypot(a.x-last.x,a.y-last.y)<=.14,'no jumping to shelter');
    if(actors.some(w=>w.sprite.umbrellaOpen>0&&w.sprite.umbrellaOpen<1))opened=true;
    last=a;
  }
  assert.ok(opened);
  assert.ok(last.sheltered);
  assert.equal(last.speed,0);
  assert.equal(last.sprite.umbrella,false);
  assert.ok(Math.hypot(last.x-shelter[0],last.y-shelter[1])<.3);
  s.rain=false;
  const step=frame(22.05)[0];
  assert.ok(Math.abs(step.x-last.x)<.13);
  for(let i=2;i<=60;i++)frame(22+i/20);
  assert.ok(Math.abs(frame(25.05)[0].x-last.x)>2);
});

test('named locals replace ambient slots, a nearby horn makes a walker stop and look',()=>{
  const {s,frame}=pavement();
  const start=frame(0);
  const target=start.find(w=>w.speed>1);
  const reserved=start.find(w=>w.id!==target.id);
  s.reservedWalkers=new Set([reserved.id]);
  s.player={x:target.x,y:target.y+4};s.hornAt=.05;
  for(let i=1;i<=12;i++){
    const current=frame(i/20),w=current.find(w=>w.id===target.id);
    assert.equal(current.length,start.length-1);
    assert.ok(!current.some(a=>a.id===reserved.id));
    assert.equal(w.speed,0);
    if(i===12)assert.ok(w.fy>.9);
  }
  for(let i=13;i<40;i++)frame(i/20);
  assert.ok(frame(2).find(w=>w.id===target.id).speed>0);
});

test('crossers wait at the kerb and become visible to drivers while in the road',()=>{
  const {s,frame}=pavement(false);
  const crossing=()=>s.t<40?7:Infinity;
  s.traffic.clearance=crossing;
  let waited=false,crossed=false,avoid=false;
  for(let i=0;i<2000;i++){
    for(const a of frame(i/20)){
      if(i<800){
        assert.ok(Math.abs(a.y)>=3,'stays off the road until a gap opens');
        if(a.waiting)waited=true;
      }else if(Math.abs(a.y)<2){
        crossed=true;
        if(s.avoid.some(([x,y])=>Math.hypot(x-a.x,y-a.y)<.3))avoid=true;
      }
    }
  }
  assert.ok(waited&&crossed&&avoid);
});
