import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTraffic} from '../dist/baner-flow.js';
import {streetTemplate} from '../dist/baner-life.js';
import {createPaths} from '../dist/baner-path.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {prepareDiningBlock} from '../dist/baner-world.js';
import {createDriving,congestion,drawDashboard,isMotor,paintDrive} from '../dist/baner-driving.js';
import {camera,worldAxes} from '../dist/baner-camera.js';
import {paintTraffic} from '../dist/baner-traffic.js';

const road={id:42,width:9,kind:'primary',oneway:true,poly:[[-300,0],[300,0]]};
const map={roads:[road]};
const paths=createPaths(map);
const start=()=>({player:{x:0,y:-7,fx:0,fy:1},mode:'walk',t:0,time:13,rain:false,night:0,step:0});
function run(sim,s,n,turn,gas,brake=false,dt=1/60){
  for(let i=0;i<n;i++){s.t+=dt;sim.step(s,dt,turn,gas,brake);}
}

test('all motors accelerate, turn relative to travel, brake, reverse and exit at a kerb',()=>{
  assert.ok(!isMotor('auto')&&!isMotor('bike'));
  const sim=createDriving(map,paths);
  const speeds=[];
  for(const mode of ['car','scooter','motorcycle']){
    const s=start();
    assert.ok(isMotor(mode)&&sim.enter(s,mode));
    assert.equal(s.mode,mode);
    assert.equal(s.player.fx,1);
    assert.equal(s.drive.speed,0);
    run(sim,s,120,0,1);
    assert.ok(s.drive.speed>6&&s.moving&&s.player.x>5);
    speeds.push(s.drive.speed);
    run(sim,s,12,.5,1);
    assert.ok(s.player.fy>0&&s.drive.steer>0);
    run(sim,s,80,0,0,true);
    assert.equal(s.drive.speed,0);
    assert.ok(s.drive.braking&&!s.moving);
    const x=s.player.x;
    run(sim,s,45,0,-1);
    assert.ok(s.drive.speed<0&&s.player.x<x);
    sim.leave(s);
    assert.equal(s.mode,'walk');
    assert.ok(!s.drive&&!s.moving);
    assert.ok(Math.abs(s.player.y)>4.5&&paths.canWalk(s.player.x,s.player.y));
  }
  assert.equal(new Set(speeds).size,3);
});

test('car footprint stays inside the carriageway and respects works and hard barriers at low frame rates',()=>{
  for(const [turn,blocked] of [[1,()=>false],[0,x=>x>=15]]){
    const s=start(),sim=createDriving(map,paths,null,blocked);
    assert.ok(sim.enter(s,'car'));
    run(sim,s,45,turn,1,false,.18);
    assert.equal(s.drive.speed,0);
    assert.ok(turn?s.player.y<3.4:s.player.x<12.6);
    const x=s.player.x;
    run(sim,s,48,0,-1);
    assert.ok(s.player.x<x);
  }
  const footway={...road,kind:'footway'};
  const s=start();
  assert.equal(createDriving({roads:[footway]},paths).enter(s,'car'),false);
  assert.equal(s.mode,'walk');
});

test('starting near Amar Paradigm joins a usable road and can travel through the surveyed bends',()=>{
  const city=JSON.parse(readFileSync('dist/baner.json'));
  prepareDiningBlock(city);
  const streets=createPaths({...city,barriers:perimeter});
  const traffic=createTraffic(city.roads,streetTemplate,city.places);
  const sim=createDriving(city,streets,traffic),s=start();
  Object.assign(s.player,{x:-18,y:22});
  assert.ok(sim.enter(s,'car'));
  run(sim,s,60*10,0,1);
  assert.ok(s.player.x>110&&s.drive.distance>145);
  assert.ok(streets.canWalk(s.player.x,s.player.y));
});

test('rush hours create tighter traffic queues and slower traffic than daytime or overnight',()=>{
  const sample=hour=>{
    const traffic=createTraffic([road],streetTemplate);
    let count=0,total=0;
    for(let i=0;i<=120;i++){
      traffic.begin(i*.05,[],hour);
      traffic.draw(road,()=>true,(_x,_y,_dx,_dy,_k,_id,m)=>{
        if(i===120){count++;total+=m.speed;}
      });
    }
    return [count,total/count];
  };
  const [day,speed]=sample(13);
  assert.equal(congestion(3),0);
  assert.ok(congestion(9,'light')<.33);
  assert.ok(congestion(9,'balanced')>.33&&congestion(9,'balanced')<.75);
  assert.ok(congestion(9,'realistic')>.75);
  for(const hour of [9,18.5]){
    const [count,average]=sample(hour);
    assert.ok(count>day&&average<speed*.7);
  }
  assert.ok(sample(2)[0]<day);
  const traffic=createTraffic([road],streetTemplate);
  const counts=[13,9,2].map(hour=>{
    let count=0;
    traffic.begin(0,[],hour);
    traffic.draw(road,()=>true,()=>count++);
    return count;
  });
  assert.ok(counts[0]<counts[1]&&counts[0]>counts[2],'clock jumps update the active road');
});

test('a turning driver and the following main-road vehicle do not reserve the same gap at the Amar junction',()=>{
  const city=JSON.parse(readFileSync('dist/baner.json'));
  const roads=[239844585,250162145,103404832,473560019].map(id=>city.roads.find(r=>r.id===id));
  const traffic=createTraffic(roads,streetTemplate,city.places),stopped=new Map();
  for(let frame=0;frame<90*20;frame++){
    const t=frame/20,cars=[];
    traffic.begin(t,[],9);
    for(const r of roads)traffic.draw(r,(x,y)=>Math.hypot(x+37,y-18)<14,(x,y,dx,dy,k,id,motion)=>{
      for(const p of cars)assert.ok(Math.hypot(x-p.x,y-p.y)>1.8,'overlap at '+t);
      cars.push({x,y});
      if(motion.speed>.1)stopped.delete(id);
      else if(stopped.has(id))assert.ok(t-stopped.get(id)<32,'blocked for an entire signal cycle');
      else stopped.set(id,t);
    });
  }
});

test('auto and bicycle share projected ride animation across cameras without motor controls',()=>{
  for(const mode of ['bike','auto'])for(const street of [false,true]){
    const render=(step,t,reduced=false)=>{
      const marks=[];
      const c=new Proxy({},{get:(o,k)=>o[k]??((...args)=>marks.push([k,...args]))});
      paintDrive(c,(x,y,z=0)=>[(x-y)*12,(x+y)*6-z*18,80-x-y],
        {player:{x:0,y:0,fx:1,fy:0},mode,step,t,reduced,moving:true,avatar:'bloom'},street);
      return marks;
    };
    assert.ok(!isMotor(mode));
    assert.ok(render(0,0).length>50,mode);
    assert.notDeepEqual(render(0,0),render(3,0),mode);
    assert.deepEqual(render(3,0),render(3,2),mode);
    assert.deepEqual(render(0,0,true),render(3,2,true),mode);
  }
});

test('first person, street and overhead artwork use real gear, heading, steering and speed state',()=>{
  const sim=createDriving(map,paths);
  const visuals=[];
  for(const mode of ['car','scooter','motorcycle']){
    const s=start();
    sim.enter(s,mode);
    run(sim,s,30,.5,1);
    s.night=.9;s.rain=true;
    let balance=0;
    const marks=[];
    const c=new Proxy({save(){balance++;},restore(){balance--;},globalAlpha:1},{
      get(obj,key){
        return obj[key]??((...args)=>{
          assert.ok(args.every(a=>typeof a!=='number'||Number.isFinite(a)),key);
          marks.push([key,obj.fillStyle,...args]);
        });
      }
    });
    for(const street of [true,false]){
      const n=marks.length;
      paintDrive(c,(x,y,z=0)=>[(x-y)*8,(x+y)*4-z*12,70+x+y],s,street);
      assert.ok(marks.length>n+50);
    }
    const n=marks.length;
    drawDashboard({width:560,height:316,getContext:()=>c},s);
    assert.ok(marks.length>n+30);
    assert.equal(balance,0);
    visuals.push(JSON.stringify(marks.slice(n)));
  }
  assert.equal(new Set(visuals).size,3);
});

test('a bus seen through the windscreen cannot project its roof over the rear windows',()=>{
  const fill=(eye)=>{
    const colors=[];
    const c=new Proxy({fill(){colors.push(this.fillStyle);}},{
      get(obj,key){return obj[key]??(()=>{});}
    });
    const cam=camera(0,0,620,350,1,0,eye,false,true);
    paintTraffic(c,cam.project,...worldAxes(-2.8,14),...worldAxes(0,1),'bus',11);
    return colors;
  };
  const windscreen=fill(1.62),overhead=fill(5.8);
  for(const color of ['#e5e6de','#f2eed6']){
    assert.ok(overhead.includes(color));
    assert.ok(!windscreen.includes(color));
  }
});
