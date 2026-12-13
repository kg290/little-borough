import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareDiningBlock,makeStops} from '../dist/baner-world.js';
import {prepareShrines} from '../dist/baner-shrines.js';
import {prepareSites} from '../dist/baner-sites.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {blockObstacles} from '../dist/baner-blocks.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {createMetro} from '../dist/baner-metro.js';
import {createTrains,railServices} from '../dist/baner-trains.js';
import {camera} from '../dist/baner-camera.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
prepareShrines(map);
prepareSites(map);
const paths=createPaths({...map,barriers:perimeter}),stops=makeStops(map);
const {stations,nearest,journey}=createMetro(map,paths);

test('seven distinct metro platforms have walkable street entrances and match existing passport stops',()=>{
  const amar=stops.find(s=>s.id==='amar').approach,cab=createCabRoutes(map,paths);
  assert.equal(nearest(...amar).short,'High Street');
  assert.equal(stations.length,7);
  assert.equal(new Set(stations.map(s=>s.key)).size,7);
  for(const station of stations){
    const {approach:[x,y],pos,key,id}=station;
    assert.equal(nearest(...pos),station);
    assert.equal(map.buildings.find(b=>b.id===key).kind,'train_station');
    assert.equal(map.places.find(p=>p.id===id).kind,'station');
    assert.ok(paths.canWalk(x,y));
    assert.ok(!blockObstacles.some(([u,v,r])=>Math.hypot(x-u,y-v)<r));
    assert.deepEqual(paths.route(amar,[x,y]).at(-1),[x,y]);
    assert.deepEqual(paths.route([x,y],amar).at(-1),amar);
    assert.ok(cab(amar,[x,y]));
    assert.ok(cab([x,y],amar));
  }
  for(const id of ['arena','phata']){
    const stop=stops.find(s=>s.id===id);
    assert.deepEqual(stations.find(s=>s.id===stop.key).approach,stop.approach);
  }
});

test('all 42 direct rides use consecutive platforms and tracks on their own side',()=>{
  for(const a of stations)for(const b of stations){
    const t=317.5;
    const ride=journey(a.index,b.index,t);
    if(a===b){assert.equal(ride,null);continue;}
    const sign=Math.sign(b.index-a.index);
    assert.ok(ride.departure>=t&&ride.departure<t+43);
    assert.equal(ride.stops.length,1+Math.abs(b.index-a.index));
    assert.deepEqual(ride.stops.map(s=>s.index),ride.stops.map((_,i)=>a.index+i*sign));
    const {poly,at,stopTimes,departure,arrival}=ride;
    const length=poly.slice(1).reduce((m,[x,y],i)=>m+Math.hypot(x-poly[i][0],y-poly[i][1]),0);
    assert.ok(Math.abs(length-ride.distance)<.001);
    for(const [p,s] of [[poly[0],a],[poly.at(-1),b]]){
      assert.ok(map.places.some(q=>q.kind==='stop'&&q.name===s.name&&q.x===p[0]&&q.y===p[1]));
    }
    assert.equal(at(departure-.1).waiting,true);
    assert.equal(at(departure).waiting,false);
    assert.equal(at(departure).progress,0);
    for(let i=1;i<stopTimes.length;i++){
      const stop=stopTimes[i];
      assert.equal(at(stop-.1).next,ride.stops[i]);
      assert.equal(at(stop).station,ride.stops[i]);
      assert.equal(at(stop).lastIndex,i);
      assert.equal(at(stop).speed,0);
      assert.deepEqual(at(stop+5.9).pos,at(stop).pos);
      if(i+1<stopTimes.length)assert.ok(at(stop+6.1).speed>0);
    }
    assert.equal(at(arrival-.001).done,false);
    assert.equal(at(arrival).done,true);
    assert.equal(at(arrival).progress,1);
    assert.equal(at(arrival+10).remaining,0);
  }
  assert.equal(journey(0,7,0),null);
  assert.equal(journey(0,1,NaN),null);
});

test('boarding while doors are open catches that train and missing it waits one headway',()=>{
  const {departure}=journey(3,5,0);
  assert.equal(journey(3,5,departure-1).departure,departure);
  assert.equal(journey(3,5,departure+.01).departure,departure+43);
  assert.notEqual(journey(3,2,0).departure,departure);
});

test('onboard position and speed follow the visible lead carriage through curves and station dwell',()=>{
  const services=railServices(map);
  for(const [i,j] of [[0,6],[6,0]]){
    const ride=journey(i,j,33.7);
    let progress=0;
    for(let t=ride.departure;t<ride.arrival;t+=.75){
      const {pos:[x,y],dir:[dx,dy],speed,progress:p}=ride.at(t);
      assert.ok(p>=progress&&p<=1);
      assert.ok(speed>=0&&speed<=1);
      progress=p;
      let found=false;
      for(const train of services)train.render(t,([a,b],[c,d],car)=>{
        if(car!==0||Math.hypot((a+c)/2-x,(b+d)/2-y)>1e-6)return;
        const span=Math.hypot(a-c,b-d);
        assert.ok(Math.hypot(dx-(a-c)/span,dy-(b-d)/span)<1e-6);
        found=true;
      });
      assert.ok(found,'missing train at '+t);
    }
  }
});

test('a changed rail clock moves street trains independently from pedestrians',()=>{
  const render=createTrains(map),cam=camera(265,-363,620,349,1);
  function depths(t,railTime){
    const queue=[];
    render(null,cam,{t,railTime},queue);
    return queue.map(o=>o.depth);
  }
  assert.notDeepEqual(depths(2),depths(0));
  assert.deepEqual(depths(2),depths(0,2));
  assert.deepEqual(depths(0),depths(2,0));
});
