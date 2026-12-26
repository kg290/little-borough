import test from 'node:test';
import assert from 'node:assert/strict';
import {guideSnapshot} from '../scripts/baner-guide-snapshot.mjs';
import {availability,costFor,suggestPlans,walks} from '../dist/baner-guide.js';

const {paths,guide:{all,byId}}=guideSnapshot();
const start=byId.get('w359567759').approach;
const at=hour=>Date.parse('2026-12-28T'+hour+':00Z')/60000; // Monday, Pune wall time
const base={routes:walks(paths),start,time:at('13:00'),minutes:90,budget:500,people:2,radius:300};
const plan=(interests,opts={},places=all)=>suggestPlans(places,{...base,interests,...opts});

test('radius is measured from Amar even if the player starts elsewhere',()=>{
  const park=byId.get('w1389838810');
  const opts={time:at('16:30'),start:byId.get('local-regus-baner-45').approach};
  assert.deepEqual(plan(['Outdoors'],opts,[park]),[]);
  for(const radius of [park.radius,undefined]){
    const [trip]=plan(['Outdoors'],{...opts,radius},[park]);
    assert.equal(trip.stops[0].p,park);
    assert.deepEqual(trip.legs.at(-1).points.at(-1),opts.start);
  }
  assert.deepEqual(plan(['Outdoors'],{radius:700},[park]),[]); // Midday closure
  const [local]=plan(['Outdoors']);
  assert.equal(local.stops[0].p.id,'front-emirusgarden');
  assert.equal(local.stops[0].exterior,true);
});

test('a work stop can be a workspace visit or a priced drink at a work-friendly café',()=>{
  const trips=plan(['Work'],{budget:0,minutes:60});
  assert.ok(trips.some(t=>t.stops[0].p.id==='front-theboardroom'));
  assert.ok(trips.some(t=>t.stops[0].p.id==='local-regus-baner-45'));
  for(const {stops:[s]} of trips){
    assert.equal(s.p.kind,'coworking_space');
    assert.equal(s.end-s.begin,40);
    assert.equal(s.dish,undefined);
  }
  assert.deepEqual(plan(['Work'],{time:at('17:18')},[byId.get('local-regus-baner-45')]),[]);
  const [cafe]=plan(['Work'],{},all.filter(p=>p.name==='The Rustle Nest'));
  assert.equal(cafe.stops[0].dish.meal,'Drink');
});

test('nearby closed venues cannot hide an open late-night stop beyond the first 28 results',()=>{
  const [trip]=plan(['Food'],{time:at('02:45')});
  assert.ok(trip);
  const [stop]=trip.stops;
  assert.ok(stop.p.radius<=300);
  assert.ok(availability(stop.p,stop.begin).until>=stop.end);
  assert.ok(!stop.p.deliveryOnly&&!stop.p.temporarilyClosed);
});

test('coffee excludes mushroom soup and mocktails, and a dinner visit prefers the dinner buffet',()=>{
  const falseCoffees=all.filter(p=>['24K Kraft Brewzz','Atithi Pure Veg'].includes(p.name));
  assert.equal(falseCoffees.length,2);
  assert.deepEqual(plan(['Coffee'],{radius:700,people:1},falseCoffees),[]);
  const buffet=all.filter(p=>p.name==='De Dana Dan Restaurant Baner');
  for(const [hour,meal] of [['13:00','Lunch'],['20:00','Dinner']]){
    const [trip]=plan(['Food'],{time:at(hour),budget:800},buffet);
    assert.equal(trip.stops[0].dish.meal,meal);
  }
});

test('a two-person Baner lunch uses the listed thali and a two-cup pack within budget',()=>{
  const shops=['local-food-farmaish','local-irani'].map(id=>byId.get(id));
  const [trip]=plan(['Coffee','Food'],{veg:'veg'},shops);
  assert.equal(trip.stops.length,2);
  assert.equal(trip.stops.find(s=>s.interest==='Food').dish.meal,'Main');
  assert.equal(trip.stops.find(s=>s.interest==='Coffee').dish.servings,2);
  assert.ok(trip.stops.every(s=>s.dish.veg&&s.cost===costFor(s.dish,2)));
  assert.equal(trip.total,149*2+144);
  const [lean]=plan(['Coffee','Food'],{veg:'veg',budget:300},shops);
  assert.ok(lean.stops.length===2&&lean.total<=300);
});

test('the only affordable pair can be farther than the closest three options for both interests',()=>{
  const places=Array.from({length:8},(_,i)=>({id:String(i),approach:[20+i*10,0],group:'Food',
    radius:20+i*10,hours:Array(7).fill('09:00-19:00'),
    dishes:[{name:i%2?'Coffee':'Thali',meal:i%2?'Drink':'Main',price:i<6?70:40}]}));
  const [trip]=plan(['Coffee','Food'],{start:[0,0],routes:walks({route:(a,b)=>[b]}),people:1,budget:80},places);
  assert.equal(trip.total,80);
  assert.deepEqual(trip.stops.map(s=>s.p.id).sort(),['6','7']);
});

test('the forecast for the return walk can outweigh a preference for unvisited places',()=>{
  const shops=[75,375].map((x,i)=>({id:String(i),approach:[x,0],radius:x,group:'Shops',hours:Array(7).fill('09:00-19:00')}));
  const opts={start:[0,0],routes:walks({route:(a,b)=>[b]}),radius:700,time:at('13:53'),visited:['0']};
  assert.equal(plan(['Shops'],opts,shops)[0].stops[0].p.id,'1');
  for(const later of [[28,85],[35,0]]){
    const forecast={'2026-12-28T13':[28,5],'2026-12-28T14':later};
    assert.equal(plan(['Shops'],{...opts,forecast},shops)[0].stops[0].p.id,'0');
  }
});

test('similar lunch alternatives offer different coffee stops',()=>{
  const choices=plan(['Food','Coffee']);
  assert.equal(choices.length,3);
  const cafes=choices.map(t=>t.stops.find(s=>s.interest==='Coffee').p.id);
  assert.ok(new Set(cafes).size>1);
});

test('each alternative fits its full round trip and visits a distinct set of destinations',()=>{
  const choices=plan(['Food','Coffee','Shops','Activities','Work','Explore','Outdoors']);
  assert.equal(choices.length,3);
  assert.equal(new Set(choices.map(t=>t.stops.map(s=>s.p.id).sort().join(','))).size,3);
  for(const trip of choices){
    assert.equal(trip.stops.length,3);
    assert.equal(new Set(trip.stops.map(s=>s.interest)).size,3);
    assert.ok(trip.total<=base.budget&&trip.duration<=base.minutes);
    let from=start,now=base.time;
    for(const [i,s] of trip.stops.entries()){
      assert.ok(s.p.radius<=base.radius);
      const leg=base.routes(from,s.p.approach);
      assert.deepEqual(trip.legs[i],leg);
      assert.equal(s.begin,now+leg.minutes);
      if(!s.exterior)assert.ok(availability(s.p,s.begin).until>=s.end);
      from=s.p.approach;now=s.end;
    }
    assert.deepEqual(trip.legs.at(-1),base.routes(from,start));
    assert.equal(trip.duration,now+trip.legs.at(-1).minutes-base.time);
  }
});
