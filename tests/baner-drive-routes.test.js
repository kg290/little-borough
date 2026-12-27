import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createDriveRoutes} from '../dist/baner-drive-routes.js';
import {createDriving} from '../dist/baner-driving.js';
import {createPaths} from '../dist/baner-path.js';
import {createTraffic} from '../dist/baner-flow.js';
import {roadExtent} from '../dist/baner-amar.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {workBarriers,vendingBays} from '../dist/baner-neighborhood.js';
import {vehicles} from '../dist/baner-vehicles.js';
import {streetTemplate} from '../dist/baner-life.js';
import {distance,prepareDiningBlock,routeLength,segment} from '../dist/baner-world.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const {courses,fares}=createDriveRoutes(map,streetTemplate);

test('driving ribbons start on the correct bearing, sample every bend and measure the driven path',()=>{
  assert.deepEqual(courses.map(r=>r.id),['amar','high','bypass']);
  assert.ok(courses[0].length>=450&&courses[0].length<=700);
  assert.ok(courses[2].length>=1500&&courses[2].length<=2100);
  assert.ok(fares.length>=3);
  for(const {id,start,points,length} of [...courses,...fares]){
    assert.deepEqual(start.slice(0,2),points[0]);
    const [x,y,fx,fy]=start,[a,b]=points[1];
    assert.ok(Math.abs(Math.hypot(fx,fy)-1)<1e-6);
    assert.ok((a-x)*fx+(b-y)*fy>.9*distance(points[0],points[1]),id);
    assert.ok(Math.abs(length-routeLength(points[0],points))<.01);
    for(let i=1;i<points.length;i++){
      assert.equal(points[i].length,2);
      const d=distance(points[i-1],points[i]);
      assert.ok(d>0&&d<=6,id+' step '+d);
    }
  }
  const deck=courses[2];
  assert.equal(deck.heights.length,deck.points.length);
  assert.equal(deck.heights[0],0);
  assert.equal(Math.max(...deck.heights),7);
  assert.equal(deck.heights.at(-1),0);
});

test('fares pull in on the left at both ends, using public one-way streets',()=>{
  for(const fare of fares){
    const {pickup,dropoff,points}=fare;
    assert.deepEqual(pickup,points[0]);
    assert.deepEqual(dropoff,points.at(-1));
    for(const [at,a,b] of [[pickup,pickup,points[1]],[dropoff,points.at(-2),dropoff]]){
      const [x,y]=at;
      assert.ok(map.roads.some(r=>r.oneway&&r.access!=='private'&&r.poly.some(([u,v],i)=>{
        if(!i)return false;
        const start=r.poly[i-1],dx=u-start[0],dy=v-start[1],len=Math.hypot(dx,dy);
        if((b[0]-a[0])*dx+(b[1]-a[1])*dy<.96*distance(a,b)*len)return false;
        const [p,q,d]=segment(x,y,start,r.poly[i]);
        return (x-p)*dy>(y-q)*dx&&Math.abs(roadExtent(r,y,-1)-d-1.6)<.02;
      })),fare.id+' kerb at '+at);
    }
  }
});

test('a missing connector cannot turn into an off-road shortcut',()=>{
  const partial={roads:map.roads.filter(r=>r.id!==250171794)};
  const routes=createDriveRoutes(partial,streetTemplate);
  assert.deepEqual(routes.courses.map(c=>c.id),['amar','bypass']);
  assert.ok(!routes.fares.some(f=>f.id==='food'));
});

// Use real steering, braking and collision checks, isolating the surveyed
// geometry from the time-dependent positions of other drivers.
const works=workBarriers(map,perimeter);
const paths=createPaths({...map,barriers:[...perimeter,...works.barriers,...vendingBays]});
const traffic=createTraffic(map.roads,streetTemplate,map.places,works.zones);
const sim=createDriving(map,paths,traffic,works.blocked);
for(const route of [...courses,...fares])test('drive the full '+route.id+' route without an impact',()=>{
  const {start,points,pickup}=route,[x,y,fx,fy]=start,p={x,y,fx,fy};
  const s={player:p,mode:'walk',carModel:'sedan',t:0,steeringAssist:'off'};
  assert.ok(sim.enter(s,'car',false,!!pickup));
  assert.ok(p.fx*fx+p.fy*fy>.99);
  assert.ok(Math.hypot(p.x-x,p.y-y)<.01);
  const v=s.drive,m=vehicles[v.model];
  const gap=([a,b])=>Math.hypot(a-p.x,b-p.y);
  let index=0,peak=0;
  for(let i=0;i<2400;i++){
    while(index+1<points.length&&gap(points[index+1])<=gap(points[index]))index++;
    assert.ok(gap(points[index])<3,'missed a gate at '+index);
    const end=gap(points.at(-1));
    if(end<2&&(!pickup||v.speed===0))break;
    // Look ahead along the ribbon, slowing before the High Street turn.
    let aim=index;
    while(aim+1<points.length&&gap(points[aim])<Math.max(4,v.speed*.65))aim++;
    const [a,b]=points[aim],cross=p.fx*(b-p.y)-p.fy*(a-p.x);
    const steer=2*cross/gap(points[aim])**2*Math.max(m.radius,v.speed/m.yaw,v.speed*v.speed/m.lateral);
    const limit=gap([523.5,214.1])<32?5.4:route.id==='bypass'?24:13;
    const brake=pickup&&end<=v.speed*v.speed/(2*m.brake)+1.15;
    sim.step(s,.05,steer,brake||v.speed>limit+1?-1:v.speed<limit?1:0);
    s.t+=.05;
    peak=Math.max(peak,v.level);
    assert.ok(!v.impact,'impact at '+index);
  }
  assert.ok(gap(points.at(-1))<2);
  assert.equal(peak,route.id==='bypass'?7:0);
  if(pickup)assert.equal(v.speed,0);
});
