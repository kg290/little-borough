import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {distance} from '../dist/baner-world.js';
import {guideSnapshot} from '../scripts/baner-guide-snapshot.mjs';
import {menuFacts} from '../dist/baner-menu-facts.js';
import {position,coordinates,fold} from '../dist/baner-guide-places.js';
import {restaurants as reviewedRestaurants} from '../dist/baner-restaurant-data.js';
import {menuSources,priceUpdates} from '../dist/baner-restaurant-menus.js';
import {availability,costFor,searchGuide,suggestPlans,walks} from '../dist/baner-guide.js';
import {streetViews,streetImage} from '../dist/baner-guide-views.js';

const {places,paths,guide}=guideSnapshot();
const {all,byId}=guide;

test('outlet corrections follow the branch, including moved offices and closed restaurants',()=>{
  const nova=byId.get('front-novaivf');
  assert.equal(nova.key,652379168);
  assert.equal(nova,byId.get('ov-aee37909-b2c8-49ef-9e39-537011f79daf'));
  assert.equal(guide.forSpot({name:'VCN Coworking',key:1389330264}).key,1389330264);
  assert.equal(guide.forSpot({name:'MOC Cancer Care',key:652379169}).name,'MOC Cancer Care');
  assert.equal(byId.get('ov-d979f96f-a6bb-4692-bbaf-711568e61f6d'),byId.get('front-insd'));
  assert.equal(byId.get('w1481769133'),byId.get('n13647113368'));
  assert.equal(byId.get('ov-91aef379-5684-44ce-9eb2-2ab3015376b3'),byId.get('n13920500464'));
  assert.equal(all.filter(p=>p.name==='DMart Balewadi'&&p.kind==='bus_stop').length,2);
  assert.ok(!all.some(p=>['Dakshin Tiffins','Absolute Barbecues','Iron Bar & Grill'].includes(p.name)));
  assert.ok(!all.some(p=>p.name.length===1));
});

test('every name resolves in Discover, including names containing normal search filters',()=>{
  const options={time:12*60,start:[0,0],routes:()=>({minutes:1,metres:20})};
  const missing=[];
  for(const p of all)if(!searchGuide(all,{...options,q:p.name}).some(row=>row.p===p))missing.push(p.name);
  assert.deepEqual(missing,[]);
});

test('every guide listing has exactly one route in the city map across all categories',()=>{
  const {catalog,restaurants}=guide.atlas;
  assert.deepEqual(catalog.filter(p=>p.guideId).map(p=>p.guideId).sort(),all.map(p=>p.id).sort());
  for(const p of catalog.filter(p=>p.guideId)){
    const place=guide.forSpot(p);
    assert.equal(place,byId.get(p.guideId),p.name);
    assert.deepEqual(p.approach,place.approach);
    assert.equal(restaurants.includes(p),!!(p.menu||p.stall||['Cafés','Food'].includes(place.group)),p.name);
  }
});

test('street previews reference real footprints or individual counters, with a walkable camera point',()=>{
  for(const [key,[name,x,y,bearing]] of Object.entries(streetViews)){
    assert.ok(guide.buildings.get(+key)?.length||byId.has(key),name+' has no directory entries');
    assert.ok(paths.canWalk(x,y),name+' has a blocked viewpoint');
    assert.ok(bearing>=0&&bearing<8);
    const data=readFileSync(new URL('../dist/'+streetImage(key),import.meta.url));
    assert.equal(data.toString('ascii',8,12),'WEBP');
  }
});

test('Baner survey points and the real building centre survive projection to game map metres',()=>{
  const at=position({lat:18.5665964,lon:73.7720174});
  assert.ok(distance(at,[17.9,-40.6])<.2);
  assert.ok(distance(position(coordinates(at)),at)<.02);
  assert.equal(byId.get('w359567759').name,'Amar Paradigm');
  assert.ok(all.length>200);
  assert.equal(all.length,new Set(all.map(p=>p.id)).size);
  for(const p of all){
    assert.ok(p.radius<=701&&p.radius>=0,p.name+' is outside the neighbourhood');
    assert.ok(Number.isFinite(p.lat+p.lon)&&p.name&&p.kind,p.name);
  }
});

test('separate tenants, linked sources and newer shopfronts retain the correct addresses',()=>{
  const list=id=>guide.buildings.get(id).map(p=>p.name);
  assert.ok(list(359719372).includes('Pizza Hut'));
  assert.ok(list(359719372).includes('KFC'));
  assert.deepEqual(all.filter(p=>p.name==='KFC').map(p=>p.id),['n2605733302']);
  assert.ok(list(1379102888).includes('Wooden Street'));
  assert.ok(list(359770208).includes('We Idliwale Mini'));
  assert.ok(list(652379167).includes('Irani Cafe'));
  assert.ok(list(358553556965).includes('Ellipsa Fitness Studio'));
  assert.ok(list(652379168).includes('Bajaj Finance Limited'));
  assert.ok(list(359786462).includes('Interior Company'));
  assert.ok(!list(359786462).includes('Cabaret'));
  assert.ok(list(359786407).includes('HDFC Bank'));
  assert.ok(list(1389330294).includes('Marvex Fitness Baner'));
  assert.ok(list(668673535).includes('La Pizzeria'));
  assert.equal(byId.get('ov-e62b337c-4755-4912-bcf1-6e07a4ddb611'),byId.get('n6113753532'));
  assert.equal(byId.get('ov-3df971b7-4f93-4a47-b3c1-b619fbdbd019'),byId.get('n10278530164'));
  assert.equal(all.filter(p=>p.name==='Starbucks').length,1);
  assert.equal(guide.forSpot({key:358553556965,name:'Ellipsa Fitness Studio'}).name,'Ellipsa Fitness Studio');
  assert.ok(!all.some(p=>['No Strings Attached','The Poona Canteen','Elora Artisan Kitchen'].includes(p.name)));
  for(const entry of menuFacts){
    assert.equal(byId.get(entry.id)?.name,entry.name,entry.id);
    if(!entry.dishes)continue;
    const p=byId.get(entry.id);
    if(!p.listedMenu?.combined)assert.deepEqual(p.dishes.slice(0,entry.dishes.length),entry.dishes,entry.id);
    else for(const item of entry.dishes.filter(d=>d.servings>1)){
      assert.ok(p.dishes.some(d=>d.servings===item.servings&&d.price===item.price&&d.name.replace(/\W/g,'').toLowerCase()===item.name.replace(/\W/g,'').toLowerCase()),entry.id+' '+item.name);
    }
  }
});
test('each branch, menu source, section and price reaches the player exactly once',()=>{
  assert.equal(new Set(priceUpdates.map(x=>x.id)).size,priceUpdates.length);
  for(const update of priceUpdates)assert.ok(byId.has(update.id),update.id);
  assert.equal(all.filter(p=>p.listingId).length,reviewedRestaurants.length);
  for(const r of reviewedRestaurants){
    const p=byId.get(r.id);
    assert.equal(p.listingId,r.ref,r.id);
    if(!r.menu)continue;
    const published=p.dishes.filter(d=>d.source);
    const source=r.menu.sections.flatMap(([section,items])=>items.map(([n,price])=>[section,n,price]));
    assert.deepEqual(published.map(d=>[d.section,d.name,d.price]),source,p.name);
    if(p.listedMenu.combined)assert.equal(p.dishes.length,source.length,p.name);
  }
  for(const p of all.filter(p=>p.dishes?.length)){
    const seen=new Set();
    for(const source of menuSources(p)){
      assert.match(source.url,/^https:\/\//,p.name);
      const rows=new Set();
      for(const d of source.items){
        const key=JSON.stringify([d.name,d.price,d.section]);
        assert.ok(!rows.has(key)&&!seen.has(d)&&Number.isFinite(d.price)&&d.price>0,p.name+' '+key);
        rows.add(key);seen.add(d);
      }
    }
    assert.equal(seen.size,p.dishes.length);
  }
});
test('a dish copied from any individual menu finds that dish with its own price',()=>{
  const options={time:12*60,start:[0,0],routes:()=>({minutes:1,metres:20})};
  for(const p of all.filter(p=>p.dishes?.length)){
    const choices=[p];
    for(const dish of p.dishes){
      const [match]=searchGuide(choices,{...options,q:dish.name});
      assert.equal(fold(match?.dish?.name||''),fold(dish.name),p.name+' · '+dish.name);
      assert.ok(p.dishes.includes(match.dish));
    }
  }
});
test('Baner restaurant spellings find the right branch, hours, menu and street entrance',()=>{
  const start=byId.get('w359567759').approach,routes=walks(paths);
  const noon=Date.parse('2026-12-26T12:00:00Z')/60000;
  const find=q=>searchGuide(all,{start,routes,time:noon,q});
  for(const [id,label,queries] of [
    ['local-food-farmaish','Food Farmaish',['food pharmaish','food farmaish','Food Farmaaish','Farmaish Baner']],
    ['local-upsouth','Upsouth',['up south','UpSouth','Up South Baner']]
  ]){
    for(const q of queries)assert.deepEqual(find(q).map(r=>r.p.id),[id],q);
    const entry=byId.get(id);
    assert.equal(entry.name,label);
    assert.equal(guide.forSpot({name:label,key:entry.key}),entry);
    assert.ok(entry.entrance&&distance(entry.pos,entry.approach)<10);
    assert.ok(streetViews[entry.key]);
    assert.ok(entry.delivery&&entry.dishes.length>0);
  }
  const food=byId.get('local-food-farmaish'),south=byId.get('local-upsouth');
  assert.deepEqual(availability(food,noon),{open:true,until:noon+210});
  assert.deepEqual(availability(food,noon+210),{open:false,next:noon+420});
  assert.deepEqual(availability(food,noon+420),{open:true,until:noon+690});
  assert.equal(availability(food,noon+1440).open,false);
  assert.deepEqual(availability(south,noon+1440),{open:true,until:noon+1440+660});
  assert.equal(find('up south upma under 130')[0].dish.price,129);
  assert.equal(find('food pharmaish crispy corn')[0].dish.price,269);
  assert.equal(find('way down south')[0].p.name,'Way Down South');
  assert.equal(food.dishes.filter(d=>!d.source).length,84);
  assert.equal(south.dishes.filter(d=>!d.source).length,80);
  assert.equal(find('chicken hakka noodles').find(r=>r.p===food).dish.price,309);
  assert.ok(!find('chicken masala roll under ₹200').some(r=>r.p.name==='Roll Bites'));
  assert.equal(find('TSB special pizza')[0].dish.price,195);
  assert.equal(find('English breakfast tea').find(r=>r.p.name==='New Poona Bakery').dish.price,100);
});

test('the Restaurants filter includes every food and café branch once, preserving playable menus',()=>{
  const {catalog,restaurants}=guide.atlas;
  const rows=all.filter(p=>p.group==='Food'||p.group==='Cafés');
  for(const p of rows){
    const matches=restaurants.filter(pin=>pin.guideId===p.id);
    assert.equal(matches.length,1,p.name);
    const [pin]=matches;
    assert.equal(guide.forSpot(pin),p,p.name);
    assert.ok(catalog.includes(pin)&&paths.canWalk(...pin.approach),p.name);
  }
  assert.equal(new Set(catalog.map(p=>p.id)).size,catalog.length);
  assert.equal(catalog.filter(p=>p.name==='KFC').length,1);
  const subway=catalog.filter(p=>/^Subway\b/.test(p.name));
  assert.deepEqual(subway.map(p=>p.name).sort(),['Subway','Subway Balewadi','Subway · Amar Business Park']);
  assert.equal(new Set(subway.map(p=>p.approach.join(','))).size,3);
  for(const old of places.filter(p=>p.menu||p.stall)){
    const pin=restaurants.find(p=>p.id===old.id);
    assert.ok(pin,old.name);
    assert.equal(pin.menu,old.menu);
    assert.equal(pin.stall,old.stall);
  }
});

test('every guide destination can be reached from Amar and has a return footpath',()=>{
  const start=byId.get('w359567759').approach;
  for(const p of all){
    assert.ok(paths.canWalk(...p.approach),p.name+' at '+p.approach);
    if(distance(start,p.approach)<1)continue;
    const route=paths.route(start,p.approach);
    assert.deepEqual(route.at(-1),p.approach,p.name+' at '+p.approach);
    assert.deepEqual(paths.route(p.approach,start).at(-1),start,p.name+' returning to Amar');
  }
});
test('the correct Baner shop schedule overrides an older map tag and respects weekly closures',()=>{
  const monday=Date.parse('2026-12-28T10:30:00Z')/60000;
  const croma=byId.get('n6116153862');
  assert.match(croma.hoursUrl,/croma-baner.*263525/);
  assert.equal(availability(croma,monday).open,false);
  assert.equal(availability(croma,monday+30).until,monday+630);
  const bajaj=byId.get('ov-d5edbdb9-0518-4d0b-9278-8fa5763c7ecb');
  assert.equal(availability(bajaj,monday-1440).open,false);
  assert.equal(availability(bajaj,monday).open,true);
  assert.equal(availability(byId.get('n10692810830'),monday-2880).open,false);
  assert.equal(availability(byId.get('front-theboardroom'),monday-1440).open,false);
});
test('One West shares the Unit 101 stop without routing Unit 102 or the offices through it',()=>{
  const court=byId.get('ir-g0zyywtdz2'),room=byId.get('local-we-idliwale-barroom'),office=byId.get('local-spacia-one-west');
  const kitchens=all.filter(p=>p.deliveryOnly&&/\bone west\b/i.test(p.address));
  assert.ok(kitchens.length>15);
  for(const p of kitchens){
    assert.equal(p.key,1389359453,p.name);
    assert.deepEqual(p.approach,court.approach,p.name);
  }
  assert.equal(office.key,room.key);
  assert.notDeepEqual(office.approach,court.approach);
  assert.notDeepEqual(room.approach,court.approach);
  assert.equal(byId.get('ov-ebdddf88-52f7-45f0-943d-d7739e35b44f'),byId.get('n12861335429'));
  assert.equal(all.filter(p=>/FabExpress The Corporate Hub/i.test(p.name)).length,1);
});

test('nearby prompts include small counters and respect the chosen tenant at a shared door',()=>{
  const roll=byId.get('ir-kxxba582ag');
  assert.equal(guide.near(roll.approach),roll);
  const first=byId.get('local-aromica-cummins'),next=byId.get('local-kiosk-kaffee');
  assert.deepEqual(first.approach,next.approach);
  assert.equal(guide.near(first.approach,next),next);
  assert.equal(guide.near(first.approach,first),first);
  assert.equal(guide.near(roll.approach,next),roll);
  for(const p of all){
    assert.equal(guide.near(p.approach,p),p,p.id);
    const near=guide.near(p.approach);
    if(near)assert.ok(distance(p.approach,near.approach)<4&&!near.deliveryOnly&&!near.temporarilyClosed);
  }
});

test('actual menus, group size, service times and the walked route agree',()=>{
  const start=byId.get('w359567759').approach,routes=walks(paths);
  const time=Date.parse('2026-12-27T13:00:00Z')/60000;
  const find=q=>searchGuide(all,{start,routes,time,q});
  assert.deepEqual(find('KFC open now').map(r=>r.p.name),['KFC']);
  assert.ok(find('Shree Capital').some(r=>r.p.name==='Dental Inn'));
  const coffee=find('coffee under ₹150 for two');
  assert.ok(coffee.some(r=>r.p.name==='Irani Cafe'&&r.dish.servings===2&&r.people===2));
  assert.ok(find('laptop friendly cafes with Wi-Fi').some(r=>r.p.name==='The Rustle Nest'));
  assert.ok(find('vegetarian lunch for two under ₹500').every(r=>r.dish.veg&&costFor(r.dish,2)<=500));
  assert.ok(find('samosa within 5 min under 100').some(r=>r.p.name==='Taste of Indore'));
  assert.ok(find('biriyani').some(r=>r.p.name==='24K Kraft Brewzz'));
  const plans=suggestPlans(all,{time,start,routes,people:2,budget:500,minutes:90,interests:['Coffee','Food']});
  assert.ok(plans.length>=1&&plans[0].stops.length===2);
  for(const p of plans){
    const stop=p.stops.find(s=>s.interest==='Coffee');
    assert.match(stop.dish.name,/coffee|espresso|latte|americano|cappuccino|flat white|mocha/i);
    assert.equal(p.total,p.stops.reduce((n,s)=>n+costFor(s.dish,2),0));
    assert.ok(p.stops.every(s=>s.end<=availability(s.p,s.begin).until));
    assert.deepEqual(p.legs.at(-1).points.at(-1),start);
  }
});
