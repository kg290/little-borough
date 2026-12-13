import test from 'node:test';
import assert from 'node:assert/strict';
import {street} from '../dist/street-art.js';
import {canStand} from '../dist/world.js';
import {createTraffic} from '../dist/traffic.js';

function advance(t,seconds,state={}){
  for(let i=0;i<Math.round(seconds*10);i++)t.step(.1,state);
}
function clearance(a,x,y){
  const dx=x-a.x,dy=y-a.y;
  return Math.max(Math.abs(dx*a.fx+dy*a.fy)-a.length/2,Math.abs(-dx*a.fy+dy*a.fx)-a.width/2);
}
function bodyOverlap(a,b){
  const dx=b.x-a.x,dy=b.y-a.y;
  if(Math.abs(dx)>6||Math.abs(dy)>6)return false;
  // The separating axes include both vehicles' headings and perpendiculars on a bend.
  return [[a.fx,a.fy],[-a.fy,a.fx],[b.fx,b.fy],[-b.fy,b.fx]].every(([x,y])=>{
    const extent=v=>(Math.abs(v.fx*x+v.fy*y)*v.length+Math.abs(v.fx*y-v.fy*x)*v.width)/2;
    return Math.abs(dx*x+dy*y)<extent(a)+extent(b)-.005;
  });
}

test('vehicle corners clear the buildings, curb furniture and parked vehicles along their complete routes',()=>{
  const t=createTraffic(street);
  for(const a of t.vehicles)for(let d=0;d<a.route.length;d+=.22){
    const p=a.route.pose(d);
    for(const u of [-.86,0,.86])for(const v of [-.86,.86]){
      const ahead=a.length*u/2,side=a.width*v/2;
      assert.ok(canStand(street,p.x+p.fx*ahead-p.fy*side,p.y+p.fy*ahead+p.fx*side,.04),a.kind+' on its route');
    }
  }
});

test('scheduled vehicles circulate through turns and pause for market and station passengers',()=>{
  const scene=street,t=createTraffic(scene);
  const stopping=new Set(),directions=new Set();let reachedPoint=false,reachedOrchard=false;
  for(let i=0;i<2400;i++){
    t.step(.1,{});
    for(let j=0;j<t.vehicles.length;j++)for(let k=j+1;k<t.vehicles.length;k++){
      assert.ok(!bodyOverlap(t.vehicles[j],t.vehicles[k]),'vehicle clearance for '+j+' and '+k);
    }
    for(const a of t.vehicles){
      if(a.kind==='bus'&&a.dwell>0)stopping.add(a.id);
      if(a.kind==='bus'&&a.x>98&&a.fy>.95)reachedPoint=true;
      if(a.kind==='bus'&&a.x< -70)reachedOrchard=true;
      if(a.fx>.95)directions.add('east');if(a.fx<-.95)directions.add('west');
      if(a.fy>.95)directions.add('south');if(a.fy<-.95)directions.add('north');
      assert.ok(a.x>=scene.bounds[0]&&a.x<scene.bounds[2]&&a.y>=scene.bounds[1]&&a.y<scene.bounds[3]);
      // Parked van and the public bike rack retain their clearance on every pass.
      for(const [x0,y0,x1,y1] of [[17.48,11.06,20.84,12.55],[12.65,13.91,14.18,14.34]]){
        const x=Math.max(x0,Math.min(x1,a.x)),y=Math.max(y0,Math.min(y1,a.y));assert.ok(clearance(a,x,y)>.10);
      }
    }
  }
  assert.equal(stopping.size,4);assert.equal(directions.size,4);
  for(const a of t.vehicles)assert.ok(a.distanceTravelled>a.route.length,a.kind+' completes its loop');
  assert.ok(reachedPoint&&reachedOrchard);
});

for(const riding of [false,true]){
  test('approaching traffic waits for a '+(riding?'cyclist':'pedestrian')+' and resumes afterwards',()=>{
    const t=createTraffic(street),car=t.vehicles.find(a=>a.kind==='car'&&Math.abs(a.x-5.45)<.05);
    const obstacle={player:{x:10,y:9.53},riding,bike:{x:10,y:9.53,angle:0}};
    advance(t,25,obstacle);
    assert.ok(car.speed<.015);assert.ok(car.x<10-car.length/2-(riding?.55:.28));
    const x=car.x;advance(t,6,obstacle);assert.ok(Math.abs(car.x-x)<.01);
    advance(t,4,{});assert.ok(car.distanceTravelled>10&&car.x>x+2);
  });
}
test('cars brake behind a stopped delivery vehicle with clearance between their bumpers',()=>{
  const t=createTraffic(street),car=t.vehicles.find(a=>a.kind==='car'&&Math.abs(a.x-5.45)<.05);
  const truck=t.vehicles.find(a=>a.kind==='delivery'&&Math.abs(a.x-14.13)<.05);
  advance(t,15,{player:{x:18.5,y:9.53}});
  assert.ok(truck.speed<.015&&car.speed<.015);
  const gap=truck.x-car.x-(truck.length+car.length)/2;
  assert.ok(gap>.29&&gap<.50);
});
test('traffic freezes indoors or on pause and layers use the projected camera viewport',()=>{
  const t=createTraffic(street),d=t.vehicles[0].distance;
  advance(t,3,{scene:'home'});advance(t,2,{paused:true});
  assert.equal(t.vehicles[0].distance,d);assert.equal(t.layers({scene:'home'}).length,0);
  const visible=t.layers({view:{left:450,top:-260,right:630,bottom:15}});
  assert.ok(visible.length<t.vehicles.length);
  assert.ok(t.layers({}).every(item=>Number.isFinite(item.depth)&&typeof item.draw==='function'));
});

test('scrubbing changes service immediately, including while the clock is still',()=>{
  const t=createTraffic(street);
  const at=clockTime=>{
    const state={time:14,clockTime,clockRate:0};
    const count=t.layers(state).length;
    assert.equal(t.vehicles.length,count);
    const distances=t.vehicles.map(a=>a.distance);
    t.step(.5,state);
    assert.deepEqual(t.vehicles.map(a=>a.distance),distances);
    return t.vehicles.map(a=>a.kind);
  };
  assert.deepEqual(at(3),[]);
  const dawn=at(5);
  assert.ok(dawn.includes('delivery')&&dawn.includes('cycle'));
  assert.ok(dawn.every(kind=>kind==='delivery'||kind==='cycle'));
  const rush=at(9),midday=at(13),evening=at(18),late=at(22);
  assert.ok(rush.length>midday.length&&evening.length>midday.length);
  assert.ok(late.includes('taxi')&&!late.includes('delivery'));
  assert.ok(late.length<midday.length);
  assert.deepEqual(at(3),[]);
  assert.deepEqual(at(9).sort(),rush.sort());
});

test('vehicles can rejoin a moving service after a clock jump without overlapping',()=>{
  const t=createTraffic(street);
  for(const time of [3,5,9,13,18,22,9,3,9,5,13,9,17,18]){
    for(let tick=0;tick<233;tick++){
      t.step(.1,{time});
      const vehicles=t.vehicles;
      for(let i=0;i<vehicles.length;i++)for(let j=i+1;j<vehicles.length;j++){
        assert.ok(!bodyOverlap(vehicles[i],vehicles[j]),time+'h: '+vehicles[i].id+' and '+vehicles[j].id);
      }
    }
  }
});

