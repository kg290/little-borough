import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTraffic,dwellTime} from '../dist/baner-flow.js';
import {createBusService} from '../dist/baner-bus.js';
import {streetTemplate} from '../dist/baner-life.js';
import {createPaths} from '../dist/baner-path.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {workBarriers,vendingBays} from '../dist/baner-neighborhood.js';
import {distance,prepareDiningBlock} from '../dist/baner-world.js';

const city=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(city);
const works=workBarriers(city);
const paths=createPaths({...city,barriers:[...perimeter,...works.barriers,...vendingBays]});
const traffic=createTraffic(city.roads,streetTemplate,city.places,works.zones);
const buses=createBusService(city,paths,traffic);
const player=()=>({player:{x:-18,y:22,fx:1,fy:0},t:0,time:12,step:0,mode:'walk',route:[]});
const east=name=>buses.stops.find(p=>p.roadId===239844585&&p.name===name);

test('all named stops connect, including separate arrival and return bays at the two termini',()=>{
  const pins=city.places.filter(p=>p.kind==='bus_stop');
  assert.deepEqual(new Set(buses.stops.map(p=>p.name)),new Set(pins.map(p=>p.name)));
  const terminals=buses.stops.filter(p=>p.returnBay);
  assert.deepEqual(terminals.map(p=>p.name).sort(),['Balaji Mandir','Someshwarwadi Phata']);
  const ids=new Set(buses.stops.flatMap(p=>p.returnBay?[p.id,p.returnBay.id]:[p.id]));
  assert.ok(pins.every(pin=>ids.has(pin.id)));
  assert.equal(ids.size,pins.length+1);
  for(const stop of terminals){
    const bay=stop.returnBay;
    assert.ok(paths.clear(stop.approach,bay.approach));
    assert.ok(distance(stop.approach,bay.approach)<32);
    assert.equal(buses.near(...bay.approach),stop);
    assert.ok(stop.dx*bay.dx+stop.dy*bay.dy<-.95);
    for(const p of [stop,bay]){
      const sign=traffic.serviceStops.find(s=>s.id===p.id);
      assert.ok(paths.canWalk(sign.x,sign.y)&&paths.canWalk(...p.approach));
      const [x,y]=p.node;
      for(const u of [-5.8,5.8])for(const v of [-1.45,1.45]){
        assert.ok(paths.canWalk(x+p.dx*u+p.dy*(p.offset+v),y+p.dy*u-p.dx*(p.offset+v)));
      }
    }
    const hub=east('Rajyog Society');
    for(const [a,b,platform] of [[hub,stop,stop],[stop,hub,bay]]){
      const plan=buses.plan(a,b);
      const [x,y]=a===stop?plan.points[0]:plan.points.at(-1);
      assert.ok(distance([x,y],[platform.node[0]+platform.dy*platform.offset,
        platform.node[1]-platform.dx*platform.offset])<.05);
      assert.ok(plan.points.every(p=>paths.region.contains(...p)));
    }
  }
});

test('the bus board offers connected platforms, walkable returns and legal routes in both directions',()=>{
  assert.ok(buses.stops.length>=32);
  const hub=east('Rajyog Society');
  const ids=new Set();
  for(const p of buses.stops){
    assert.ok(!ids.has(p.id));ids.add(p.id);
    assert.ok(traffic.stops.some(raw=>raw.id===p.id));
    assert.ok(paths.canWalk(...p.approach),p.name);
    assert.equal(buses.near(...p.approach)?.id,p.id);
    if(p===hub)continue;
    for(const [a,b] of [[hub,p],[p,hub]]){
      const plan=buses.plan(a,b);
      assert.equal(plan.stops[0],a);
      assert.equal(plan.stops.at(-1),b);
      assert.ok(plan.length>0);
      for(let i=1;i<plan.points.length;i++){
        const before=plan.points[i-1],after=plan.points[i];
        assert.ok(paths.clear(before,after),a.name+' to '+b.name+' at '+after);
        assert.ok(after.d>before.d&&distance(before,after)>0);
      }
    }
  }
});

test('generated street props leave the boarding area clear, including the tree at Someshwarwadi',()=>{
  const end=buses.stops.find(p=>p.name==='Someshwarwadi Phata');
  const road=city.roads.find(r=>r.id===end.roadId);
  const tree=streetTemplate(road).props.find(p=>p.kind==='tree'&&distance(end.approach,[p.x,p.y])<2);
  assert.ok(tree&&traffic.atBusBay(tree.x,tree.y));
  for(const p of traffic.serviceStops){
    if(!p.roadId)continue;
    assert.ok(traffic.atBusBay(p.x-p.dx*8,p.y-p.dy*8),p.name);
  }
  for(const p of buses.stops){
    if(!traffic.stops.find(raw=>raw.id===p.id)?.roadId)continue;
    assert.ok(traffic.atBusBay(...p.approach),p.name);
  }
  assert.ok(!traffic.atBusBay(0,0));
});

test('terminal passengers walk to the return bay and ride without crossing the playable boundary',()=>{
  for(const end of buses.stops.filter(p=>p.returnBay)){
    const other=buses.stops.filter(p=>p!==end).sort((a,b)=>
      distance(a.approach,end.approach)-distance(b.approach,end.approach))[0];
    for(const [from,to] of [[other,end],[end,other]]){
      const s=player(),opened=new Set();
      [s.player.x,s.player.y]=from.approach;
      assert.ok(buses.start(s,from,to));
      if(from===end){
        assert.equal(s.bus.phase,'access');
        assert.equal(buses.status(s)[0],'WALK TO WEST BAY');
      }
      for(let i=0;i<3000&&s.bus;i++){
        const c=s.bus.coach;
        if(c?.doors>.95)opened.add(c.platform.id);
        if(c)for(const d of [-5.8,5.8])for(const w of [-1.45,1.45]){
          assert.ok(paths.region.contains(c.x+c.fx*d+c.fy*w,c.y+c.fy*d-c.fx*w));
        }
        assert.ok(paths.canWalk(s.player.x,s.player.y));
        s.t+=.05;buses.step(s,.05);
      }
      assert.ok(!s.bus&&opened.has((from.returnBay||from).id)&&opened.has(to.id));
      assert.ok(distance([s.player.x,s.player.y],to.approach)<.05);
    }
  }
});

test('walk, board, stop at actual platforms, move on the road and leave at the chosen sign',()=>{
  const s=player(),origin=east('Rajyog Society'),dest=east('Prabhavee Tech Park');
  assert.ok(buses.start(s,origin,dest));
  assert.ok(s.route.length&&s.bus&&!s.bus.coach);
  assert.deepEqual(s.bus.plan.stops.map(p=>p.name),['Rajyog Society','Kalamkar Vasti','Prabhavee Tech Park']);
  const visited=new Set();
  let done=false,prev;
  for(let i=0;i<3200&&!done;i++){
    s.t+=.05;done=buses.step(s,.05);
    if(done)break;
    const c=s.bus.coach;
    if(!c)continue;
    assert.ok(paths.canWalk(c.x,c.y));
    if(prev)assert.ok(distance(prev,[c.x,c.y])<1);
    prev=[c.x,c.y];
    if(c.doors>.99){
      assert.ok(c.platform&&c.dwell<dwellTime);
      assert.equal(c.speed,0);
      visited.add(c.platform.name);
    }
    assert.ok(buses.status(s).every(Boolean));
  }
  assert.ok(done&&!s.bus&&!s.destination&&!s.route.length);
  assert.equal(s.mode,'walk');
  assert.deepEqual([...visited],['Rajyog Society','Kalamkar Vasti','Prabhavee Tech Park']);
  assert.ok(distance([s.player.x,s.player.y],dest.approach)<.05);
});

test('early exit waits for a stop and a reload can always restore the last safe pavement',()=>{
  const s=player(),origin=east('DMart Balewadi'),dest=east('Prabhavee Tech Park');
  [s.player.x,s.player.y]=origin.approach;
  assert.ok(buses.start(s,origin,dest));
  for(let i=0;i<90;i++){s.t+=.1;buses.step(s,.1);}
  assert.ok(s.bus.coach.speed>0);
  buses.endEarly(s);
  assert.equal(s.destination.name,'Rajyog Society');
  for(let i=0;i<1200&&s.bus;i++){
    assert.ok(paths.canWalk(...s.bus.savedPos));
    s.t+=.1;buses.step(s,.1);
  }
  assert.ok(!s.bus);
  assert.ok(distance([s.player.x,s.player.y],east('Rajyog Society').approach)<.05);
});

test('shelter roofs fit the pavement and leave each platform approach clear',async()=>{
  const {prepareShelters}=await import('../dist/baner-shelters.js');
  const {indexWorld,segment}=await import('../dist/baner-world.js');
  const covers=prepareShelters(traffic.serviceStops,indexWorld(city),paths);
  assert.ok(covers.length>=10);
  assert.ok(traffic.serviceStops.some(p=>p.name==='Someshwarwadi Phata'&&p.shelter));
  for(const p of traffic.serviceStops){
    if(!p.shelter)continue;
    const {waiting,corners}=p.shelter;
    assert.ok(paths.canWalk(...waiting)&&paths.clear(waiting,[p.x,p.y]),p.name);
    for(const corner of corners){
      assert.ok(paths.canWalk(...corner),p.name);
      const road=city.roads.find(r=>r.id===p.roadId);
      for(let i=1;i<road.poly.length;i++)assert.ok(segment(...corner,road.poly[i-1],road.poly[i])[2]>road.width/2,p.name);
    }
  }
});
