import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTraffic} from '../dist/baner-flow.js';
import {createDriving} from '../dist/baner-driving.js';
import {createPaths} from '../dist/baner-path.js';
import {streetTemplate} from '../dist/baner-life.js';
import {camera,setBearing} from '../dist/baner-camera.js';
import {junction} from '../dist/baner-junction.js';
import {drawGround} from '../dist/baner-roads.js';
import {workBarriers} from '../dist/baner-streetscape.js';
import {segment} from '../dist/baner-world.js';

const city=JSON.parse(readFileSync('dist/baner.json')),works=workBarriers(city);
const road=id=>city.roads.find(r=>r.id===id);
const sizes={car:[2.45,1.1],bus:[5.8,1.45],auto:[1.7,.9],scooter:[1.18,.49]};
const arterial=[road(239844585),road(250162145)];
const local=[road(250171867),road(473559904),road(473562426)];
const create=()=>createTraffic(city.roads,streetTemplate,city.places,works.zones);

test('all three trenches stay clear while opposing vehicles take turns in the available lane',()=>{
  const traffic=create();
  for(const [idx,z] of works.zones.entries()){
    const directions=new Set(),lamps=new Set();
    let sampled=0;
    for(let i=0;i<=2400;i++){
      traffic.begin(i/20,[],9);
      const occupants=[];
      traffic.draw(local[idx],(x,y)=>segment(x,y,z.a,z.b)[2]<5,(x,y,dx,dy,kind,id,motion)=>{
        if(motion.opacity<.04)return;
        const [half,w]=sizes[kind];
        for(let j=-1;j<=1;j+=.25)for(const side of [-1,0,1]){
          const u=x+half*j*dx-w*side*dy,v=y+half*j*dy+w*side*dx;
          assert.ok(!works.blocked(u,v),kind+' enters '+z.road+' at '+i/20);
        }
        const along=dx*(z.b[0]-z.a[0])+dy*(z.b[1]-z.a[1]);
        const direction=along>0?'a':'b';
        directions.add(direction);
        for(const other of occupants)assert.equal(other,direction,'head-on conflict at '+z.road);
        occupants.push(direction);sampled++;
      });
      const {a,b,side}=traffic.workSignal(z);
      assert.ok(!a||!b,'conflicting signals at '+z.road);
      if(a===2)lamps.add('a');if(b===2)lamps.add('b');
      assert.equal(side,idx===0?-1:1);
    }
    assert.ok(sampled>80,z.road);
    assert.equal(directions.size,2,z.road);
    assert.equal(lamps.size,2,z.road);
  }
});

test('the raised Amar divider follows the same carriageway midpoint as the road art and leaves crossings open',()=>{
  const {median}=create();
  for(const x of [-21,-16,9,38,72,83,95,109,120,135,149]){
    const y=median.center(x);
    const [a,b]=arterial.map(r=>Math.min(...r.poly.slice(1).map((p,i)=>segment(x,y,r.poly[i],p)[2])));
    assert.ok(Math.abs(a-b)<.065,'off-centre block at '+x);
    assert.ok(median.blocked(x,y));
  }
  for(const x of [-43,-34,20,23,25,111,114,160])assert.ok(!median.blocked(x,median.center(x)));
});

test('actual ground tiles and raised geometry clear the same junction mouths',()=>{
  const traffic=create(),flat=[],raised=[];
  let x,y;
  const ctx=new Proxy({
    transform(a,b,c,d,u,v){x=u/8;y=v/8;},
    fillRect(){if(this.fillStyle==='#ddd3bc'&&x>=-27&&x<=155)flat.push([x,y]);}
  },{get:(obj,key)=>obj[key]??(()=>{})});
  drawGround(ctx,{left:-60,right:170,top:10,bottom:110},(x,y)=>[(x-y)*8,(x+y)*4],arterial,[],0);
  const add=(x,y,paint,world)=>{
    if(world&&x>=-27&&x<=155&&y===traffic.median.center(x))raised.push([x,y]);
  };
  add.vehicle=()=>{};
  junction(ctx,(x,y,z=0)=>[x,y-z,45],{player:{x:-18,y:23},traffic,t:0,night:0},add);
  for(const points of [flat,raised]){
    assert.ok(points.length>120);
    for(const [x,y] of points){
      assert.ok(Math.abs(y-traffic.median.center(x))<.03,'divider drift at '+x);
      assert.ok(x<18.5||x>26.5&&x<108.5||x>116.5,'blocked opening at '+x);
    }
  }
});

test('a player can cross in both directions at all three openings but cannot cut through the raised kerb',()=>{
  const traffic=create(),sim=createDriving(city,createPaths(city),traffic);
  const {center}=traffic.median;
  for(const x of [-34,-15,22,23,71,95,112,113,135])for(const side of [-1,1]){
    const slope=(center(x+1)-center(x-1))/2;
    const fy=side/Math.hypot(1,slope),fx=-slope*fy;
    const player={x:x-4.5*fx,y:center(x)-4.5*fy,fx,fy};
    const s={mode:'car',player,drive:{distance:0,speed:0,steer:0}};
    for(let i=0;i<120;i++)sim.step(s,1/60,0,1);
    const open=[-34,22,23,112,113].includes(x);
    assert.ok(open?s.drive.distance>9:s.drive.distance<1.85,'crossing at '+x+' facing '+side);
  }
});

test('both inner lanes clear the raised divider, including the apparent wheel contact at Gate 2',()=>{
  const traffic=create();
  let measured=0,projected=0;
  setBearing(4);
  const cam=camera(-18,23.5,1366,768,1);
  try{
    for(let frame=0;frame<800;frame++){
      traffic.begin(frame/20,[],17.15);
      for(const road of arterial)traffic.draw(road,(x,y)=>x>=-24&&x<152&&y>20&&y<120,(x,y,dx,dy,kind)=>{
        const {median}=traffic;
        const [half,w]=sizes[kind];
        for(const longitudinal of [-half,0,half]){
          const u=x+dx*longitudinal-dy*w,v=y+dy*longitudinal+dx*w;
          assert.ok(Math.abs(v-median.center(u))>median.half+.42,'body crosses median at '+u);
          measured++;
        }
        if(kind!=='car'||dx>=0||x< -18.5||x> -16.5||Math.abs(y-median.center(x))>3)return;
        // Even looking nearly parallel to the street, the projected top
        // of the kerb should sit below the nearest tyre contact patch.
        const a=x-1.49*dx-w*dy,b=y-1.49*dy+w*dx;
        const [u,v]=cam.project(a,b);
        for(let t=-26.5;t<12;t+=.02){
          const [sx,sy]=cam.project(t,median.center(t)+median.half,median.height);
          if(Math.abs(sx-u)>.6)continue;
          assert.ok(v<sy,'rear wheel hidden by '+(v-sy)+'px');
          projected++;
        }
      });
    }
  }finally{setBearing(0);}
  assert.ok(measured>1000&&projected>0);
});
