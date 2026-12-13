import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTraffic} from '../dist/baner-flow.js';
import {streetTemplate,updateTraffic} from '../dist/baner-life.js';
import {makeStops} from '../dist/baner-world.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {advanceTaxi,boardRoute,taxiFrame} from '../dist/baner-trip.js';
import {signalLight} from '../dist/baner-junction.js';

const map=JSON.parse(readFileSync('dist/baner.json')),{roads}=map;
const ids=[239844585,250162145,103404832,473560019];
const crossing=ids.map(id=>roads.find(r=>r.id===id));
const approach=streetTemplate(crossing[0]);
const [sx,sy,ux,uy]=approach.at(approach.stop,0);

test('the four approaches retain each vehicle through red lights, queues and turns',()=>{
  const traffic=createTraffic(roads,streetTemplate,map.places);
  let previous=new Map(),turns=0,stops=0,restarts=0;
  const stopped=new Set();
  for(let tick=0;tick<=20*90;tick++){
    const t=tick/20,nearby=new Map();
    traffic.begin(t,[]);
    for(const road of crossing){
      traffic.draw(road,(x,y)=>Math.hypot(x+36,y-26)<68,(x,y,dx,dy,kind,id,m)=>{
        assert.ok(!nearby.has(id));
        assert.ok(Math.abs(Math.hypot(dx,dy)-1)<.001);
        const last=previous.get(id);
        if(last){
          assert.ok(Math.hypot(x-last.x,y-last.y)<.9,'jump at '+t);
          if(last.road!==road.id)turns++;
        }
        for(const a of nearby.values()){
          assert.ok((x-a.x)**2+(y-a.y)**2>1.8**2,'overlap at '+t);
        }
        const front=(x-sx)*ux+(y-sy)*uy+({bus:5.8,auto:1.7,car:2.45,scooter:1.18}[kind]);
        nearby.set(id,{x,y,front,road:road.id});
        if(m.braking&&m.speed<.15){stops++;stopped.add(id);}
        if(m.speed>3&&stopped.delete(id))restarts++;
        if(!signalLight(t-.025,false)&&road.id===239844585&&last?.road===road.id&&last.front<-.02){
          assert.ok(front<.02,'crossed the stop line on red at '+t);
        }
      });
    }
    for(const [id,{x,y}] of previous)if(Math.hypot(x+36,y-26)<63){
      assert.ok(nearby.has(id),'lost vehicle '+id+' at '+t);
    }
    previous=nearby;
  }
  assert.ok(turns>12&&stops>100&&restarts>10);
});

test('loading a road save opposite Icon avoids starting inside a stopped car',()=>{
  for(const time of [0,.1]){
    const traffic=createTraffic(roads,streetTemplate,map.places);
    traffic.begin(time,[[237,150,.7]]);
    let neighbours=0;
    traffic.draw(crossing[1],(x,y)=>Math.hypot(x-237,y-150)<50,(x,y,dx,dy,kind)=>{
      neighbours++;
      const along=Math.abs((237-x)*dx+(150-y)*dy),across=Math.abs((237-x)*dy-(150-y)*dx);
      assert.ok(along>3.15||across>1.8,kind+' overlaps a restored player');
    });
    assert.ok(neighbours>0);
  }
});

test('traffic slows for a player on a lane and moves again when they step aside',()=>{
  const road=crossing[0],traffic=createTraffic(roads,streetTemplate);
  const {at,stop}=streetTemplate(road);
  const [px,py]=at(stop+82,-1.98);
  let waiting,passed=false;
  for(let tick=0;tick<700;tick++){
    const t=tick/20;
    traffic.begin(t,t<20?[[px,py,.7]]:[]);
    traffic.draw(road,(x,y)=>Math.hypot(x-px,y-py)<14,(x,y,dx,dy,kind,id,m)=>{
      if(t<20&&x<px&&px-x<6&&m.speed<.2)waiting=id;
      if(t>20&&x>px&&waiting===id)passed=true;
    });
  }
  assert.ok(waiting&&passed);
});

test('the Amar Business Park taxi overtakes the westbound bus without clipping or stopping it',()=>{
  const stops=makeStops(map),from=stops[0].approach,to=stops.find(p=>p.id==='park').approach;
  const s={traffic:createTraffic(roads,streetTemplate,map.places),player:{x:from[0],y:from[1]},step:0};
  boardRoute(s,createCabRoutes(map,createPaths(map))(from,to));
  let passed=false;
  for(let i=0;i<200;i++){
    s.t=i/20;
    if(i)advanceTaxi(s,.05);
    const cab=taxiFrame(s);
    updateTraffic(s,cab);
    s.traffic.draw(crossing[1],(x,y)=>Math.hypot(x-cab.x,y-cab.y)<10,(x,y,dx,dy,kind,id,m)=>{
      if(kind!=='bus'||Math.abs((cab.x-x)*dx+(cab.y-y)*dy)>5.8+2.45)return;
      const lateral=Math.abs((cab.y-y)*dx-(cab.x-x)*dy);
      assert.ok(lateral>1.45+1.07,'bus clearance at '+s.t);
      assert.ok(m.speed>1,'bus stopped at '+s.t);
      passed=true;
    });
  }
  assert.ok(passed);
});

test('traffic leaves room beside the taxi for a passenger until they are seated',()=>{
  let obstacles;
  const s={player:{x:0,y:7},step:0,traffic:{begin(t,moving){obstacles=moving;}}};
  boardRoute(s,{pickup:[[0,0]],drive:[[32,0]],dropoff:[[32,7]]});
  const phases=new Set();
  do{
    const cab=taxiFrame(s);
    updateTraffic(s,cab);
    assert.deepEqual(obstacles[0],[cab.x,cab.y,1.07,2.5]);
    if(cab.person){
      assert.deepEqual(obstacles[1],[cab.person.x,cab.person.y,.7]);
      phases.add(s.taxi.phase);
    }else assert.equal(obstacles.length,1);
  }while(!advanceTaxi(s,.05));
  assert.deepEqual([...phases],['pickup','boarding','alighting','dropoff']);
});

test('Rajyog and DMart signs face their own kerbs and leave the source pins intact',()=>{
  const originals=map.places.filter(p=>p.kind==='bus_stop').map(p=>({...p}));
  const {stops}=createTraffic(roads,streetTemplate,map.places);
  assert.equal(stops.length,originals.length);
  for(const [id,index] of [[6128879918,0],[9825097760,0],[13418738391,1],[9825097761,1]]){
    const pin=originals.find(p=>p.id===id),stop=stops.find(p=>p.id===id),road=crossing[index];
    assert.equal(stop.roadId,road.id);
    const [x,y,dx,dy]=streetTemplate(road).at(stop.station,-7.45);
    assert.ok(Math.hypot(stop.x-x,stop.y-y)<.01);
    assert.ok(Math.abs((pin.x-x)*dx+(pin.y-y)*dy)<.01);
    assert.ok(Math.hypot(dx-stop.dx,dy-stop.dy)<.001);
  }
  assert.deepEqual(map.places.filter(p=>p.kind==='bus_stop'),originals);
});

test('buses brake, open aligned doors on both sides, hold the queue and pull away',()=>{
  const traffic=createTraffic(roads,streetTemplate,map.places);
  const visits=new Map(),served=new Set(),braked=new Set(),departed=new Set();
  const priorSpeed=new Map();
  const platforms=traffic.stops.filter(p=>p.roadId);
  const routes=roads.filter(r=>platforms.some(s=>s.roadId===r.id));
  for(const name of ['Ambedkar Nagar Baner','Trimurti Bungalow']){
    assert.equal(platforms.filter(p=>p.name===name).length,2,name);
  }
  let queued=false;
  // On the eastbound Trimurti leg the first bus has passed the stop at
  // spawn. Allow the next bus to leave the prior platform and serve it.
  for(let tick=0;tick<20*120;tick++){
    const time=tick/20;
    traffic.begin(time,[]);
    for(const road of routes){
      const cars=[],buses=[];
      traffic.draw(road,()=>true,(x,y,dx,dy,kind,id,m)=>{
        if(kind!=='bus'){
          if(x<0&&x> -360)cars.push({x,y,speed:m.speed});
          return;
        }
        if(m.braking&&m.speed>2)braked.add(id);
        const previous=priorSpeed.get(id);
        priorSpeed.set(id,m.speed);
        if(previous&&m.speed<.2&&platforms.some(stop=>stop.roadId===road.id&&
          Math.hypot(x+5.09*dx+1.45*dy-stop.x,y+5.09*dy-1.45*dx-stop.y)<4)){
          assert.ok(previous-m.speed<=2.6/20,'hard stop at '+time);
        }
        if(!m.stopId){
          assert.ok(!m.doors);
          const visit=visits.get(id);
          if(visit&&m.speed>2){
            assert.ok(visit.closed);
            departed.add(visit.stopId);
            visits.delete(id);
          }
          return;
        }
        const stop=traffic.stops.find(p=>p.id===m.stopId);
        assert.ok(braked.has(id));
        assert.equal(stop.roadId,road.id);
        assert.equal(m.speed,0);
        assert.equal(m.doors,stop.doors);
        assert.ok(m.doors>=0&&m.doors<=1);
        if(m.doors===1)served.add(stop.id);
        // Front-left sliding doorway in the local bus model.
        const u=x+5.09*dx+1.45*dy,v=y+5.09*dy-1.45*dx;
        assert.ok(Math.abs((stop.x-u)*stop.dx+(stop.y-v)*stop.dy)<.25,stop.name);
        if(!visits.has(id))visits.set(id,{start:time,x,y,stopId:stop.id});
        const visit=visits.get(id);
        assert.ok(x===visit.x&&y===visit.y&&time-visit.start<5);
        if(time-visit.start>4.6){assert.equal(m.doors,0);visit.closed=true;}
        if(stop.name==='Rajyog Society'||stop.name==='DMart Balewadi')buses.push({x,y,dx,dy});
      });
      for(const bus of buses)for(const car of cars){
        const behind=(bus.x-car.x)*bus.dx+(bus.y-car.y)*bus.dy;
        const side=(bus.x-car.x)*bus.dy-(bus.y-car.y)*bus.dx;
        if(Math.abs(side)>.7||behind<0)continue;
        assert.ok(behind>7,'follower clipping a dwelling bus');
        if(behind<12&&car.speed<.2)queued=true;
      }
    }
  }
  for(const stop of platforms)assert.ok(served.has(stop.id)&&departed.has(stop.id)&&stop.visits>0,'missed '+stop.name);
  assert.ok(queued);
});

test('reduced motion holds the initial bus positions with closed doors',()=>{
  const traffic=createTraffic(roads,streetTemplate,map.places);
  const pose=t=>{
    updateTraffic({traffic,t,reduced:true,player:{x:0,y:0},mode:'walk'});
    const buses=[];
    for(const road of crossing.slice(0,2))traffic.draw(road,()=>true,(x,y,dx,dy,kind,id,m)=>{
      if(kind==='bus')buses.push([id,x,y,m.doors]);
    });
    return buses;
  };
  const first=pose(0);
  assert.ok(first.length);
  for(let t=1;t<100;t++)assert.deepEqual(pose(t),first);
  assert.ok(traffic.stops.every(stop=>!stop.doors&&!stop.dwell));
});
