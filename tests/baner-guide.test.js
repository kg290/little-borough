import test from 'node:test';
import assert from 'node:assert/strict';
import {puneNow,timeLabel,availability,searchGuide,suggestPlans,walks,weatherAt,costFor} from '../dist/baner-guide.js';
const at=(date,time)=>Date.parse(date+'T'+time+':00Z')/60000;
const noon=at('2026-12-26','12:00');
const daily=h=>Array(7).fill(h);
const food={id:'food',group:'Food',name:'Food Shop',kind:'restaurant',radius:40,approach:[100,0],hours:daily('07:00-22:00'),
  dishes:[{name:'Masala Dosa',price:140,veg:true,meal:'Breakfast'},{name:'Chicken roll',price:100,veg:false,meal:'Lunch'}]};
const cafe={id:'cafe',group:'Cafés',name:'Baner café',kind:'cafe',radius:80,approach:[200,0],hours:daily('11:00-02:00'),
  amenities:['Wi-Fi','Outdoor seating'],dishes:[{name:'Cold Coffee',price:80,veg:true,meal:'Drink'},{name:'Sandwich',price:150,meal:'Snack'}]};
const extra={id:'corner',group:'Cafés',name:'Coffee corner',kind:'cafe',radius:300,approach:[680,40]};
const shop={id:'store',group:'Shops',name:'Grocer',kind:'shop',radius:180,approach:[400,0],hours:daily('09:00-13:00')};
const all=[food,cafe,extra,shop];
const routes=walks({route:(a,b)=>[b]});
const start=[0,0];
const find=(q,options={})=>searchGuide(all,{q,time:noon,start,routes,...options});
test('real Pune time is independent of platform timezone and the simulation',()=>{
  const now=puneNow(Date.parse('2026-12-25T19:00:00Z'));
  assert.equal(now,at('2026-12-26','00:30'));
  assert.equal(timeLabel(now),'12:30 am');
  assert.deepEqual(weatherAt(now,{'2026-12-26T00':[20,75]}),{temp:20,chance:75});
});
test('split hours, overnight closing and bank holiday Saturdays',()=>{
  const venue={hours:daily('11:00-13:00,18:00-01:00')};
  assert.equal(availability(venue,noon).until,noon+60);
  assert.equal(availability(venue,noon+60).open,false);
  assert.equal(availability(venue,noon-690).open,true);
  assert.equal(availability(venue,noon-660).open,false);
  assert.equal(availability({...venue,closedSaturdays:[2,4]},noon).open,false);
  assert.equal(availability({...venue,closedSaturdays:[2,4]},noon-7*1440).open,true);
  assert.equal(availability(extra,noon).open,undefined);
  assert.equal(availability({hours:daily('00:00-24:00')},noon+713).open,true);
  assert.equal(availability({hours:daily('00:00-24:00')},noon+713).always,true);
});
test('search by dish and party price uses the matching item, including multiple preferences',()=>{
  assert.equal(find('Dosa under ₹150')[0].dish.name,'Masala Dosa');
  assert.equal(find('Dosa under 120').length,0);
  assert.deepEqual(find('Coffee under ₹150').map(r=>r.p.id),['cafe']);
  assert.deepEqual(find('vegetarian lunch under ₹250'),[]);
  assert.equal(find('lunch for 3 under ₹320')[0].dish.price,100);
  assert.deepEqual(find('cafés with wifi').map(r=>r.p.id),['cafe']);
  assert.deepEqual(find('open after 10 PM').map(r=>r.p.id),['cafe']);
  assert.deepEqual(find('within five minutes').map(r=>r.p.id),['food','cafe']);
  assert.deepEqual(find('coffee',{veg:'nonveg'}),[]);
  assert.equal(find('Baner cafe')[0].p.id,'cafe');
  assert.deepEqual(find('shops').map(r=>r.p.id),['store']);
  assert.equal(find('open at 12:30 pm')[0].at,noon+30);
  assert.deepEqual(find('cafes with wifi within five minutes for two under 200').map(r=>r.p.id),['cafe']);
});
test('a coffee budget finds a coffee, including a two-cup order, never a cheaper food item',()=>{
  const drinks=[{...cafe,cuisine:'Coffee',dishes:[{name:'Bun',price:10},{name:'Cappuccino',price:160,meal:'Drink'}]}];
  const opts={start,routes,time:noon,q:'coffee for two under ₹150'};
  assert.deepEqual(searchGuide(drinks,opts),[]);
  drinks[0].dishes.push({name:'Tea (2 cups)',price:100,meal:'Drink',servings:2},
    {name:'Matcha latte',price:40,meal:'Drink'},{name:'Coffee (2 cups)',price:144,meal:'Drink',servings:2});
  assert.equal(searchGuide(drinks,opts)[0].dish.price,144);
  const [plan]=suggestPlans(drinks,{...opts,budget:150,minutes:40,people:2,interests:['Coffee']});
  assert.equal(plan.total,144);
});
test('combined amenities and multi-word food searches keep the matching item',()=>{
  const venues=[{...cafe,name:'Coffee & Tea',amenities:['Laptop friendly','Wi-Fi'],dishes:[
    {name:'Steak',price:30,meal:'Dinner'},{name:'Toast',price:15,meal:'Breakfast'},
    {name:'Masala chai',price:80,meal:'Drink'}
  ]}];
  const lookup=q=>searchGuide(venues,{start,routes,time:noon,q});
  assert.equal(lookup('work and wifi')[0].p.id,'cafe');
  assert.equal(lookup('tea under ₹90')[0].dish.name,'Masala chai');
  assert.equal(lookup('tea under ₹40').length,0);
  assert.equal(lookup('coffee')[0].dish,undefined);
  assert.equal(lookup('coffee for 2 under ₹300').length,0);
  assert.equal(lookup('masala chai for two under ₹170')[0].dish.name,'Masala chai');
});
test('an exact business name cannot match an unrelated place using it as a landmark',()=>{
  const company={...food,name:'KFC',hours:daily('11:00-23:00')};
  const dentist={...shop,name:'Dental Inn',address:'Shree Capital, near KFC, Baner',hours:daily('09:00-19:00')};
  const find=time=>searchGuide([company,dentist],{start,routes,time,q:'KFC open now'}).map(r=>r.p.name);
  assert.deepEqual(find(noon-90),[]);
  assert.deepEqual(find(noon),['KFC']);
  assert.equal(searchGuide([company,dentist],{start,routes,time:noon,q:'Shree Capital'})[0].p,dentist);
});
test('a non-vegetarian food preference can still include a coffee stop',()=>{
  const [plan]=suggestPlans(all,{time:noon,start,routes,people:2,minutes:100,budget:500,interests:['Food','Coffee'],veg:'nonveg'});
  assert.equal(plan.stops.length,2);
  assert.equal(plan.stops.find(s=>s.interest==='Food').dish.name,'Chicken roll');
});
test('literal menu names and group packs take precedence over inferred search filters',()=>{
  const outlet={...food,dishes:[
    {name:'Idli Chutney',meal:'Breakfast',price:110,veg:true},
    {name:'Idli Chutney For Three',meal:'Breakfast',price:300,veg:true},
    {name:'Thatte ghee podi idly',meal:'Breakfast',price:179,veg:true},
    {name:'Café Americano',meal:'Drink',price:149},
    {name:'Open Dosa',meal:'Breakfast',price:105,veg:true},
    {name:'Mixed Veg Roll with Egg',meal:'Snack',price:160,veg:false}
  ]};
  const find=(q,opts={})=>searchGuide([outlet],{start,routes,time:noon,q,...opts});
  for(const item of outlet.dishes)assert.equal(find(item.name)[0]?.dish,item,item.name);
  const [pack]=find('Idli Chutney for three under ₹325');
  assert.equal(pack.people,3);
  assert.equal(costFor(pack.dish,3),300);
  assert.equal(costFor(pack.dish,4),600);
  assert.equal(costFor({name:'Large mezze (serves 4)',price:450},4),450);
  assert.equal(costFor({name:'Burgers (4 pieces)',price:99},4),396);
  assert.deepEqual(find('Mixed veg roll with egg',{veg:'veg'}),[]);
  assert.deepEqual(find('Open dosa under 100'),[]);
  assert.equal(find('Idli for seven')[0]?.people,7);
});
test('a main meal excludes plain sides without hiding them from explicit searches',()=>{
  const outlet={...food,dishes:['Lachhedar Paratha','Jowar bhakri','Rice (H/F)','Thecha','Veg Pizza McPuff','Paneer stuffed kulcha']
    .map((name,i)=>({name,price:20+i*10,meal:'Main',veg:true,section:i===4?'Sides':'Roti'}))};
  const find=q=>searchGuide([outlet],{start,routes,time:noon,q})[0]?.dish?.name;
  assert.equal(find('cheap vegetarian lunch'),'Paneer stuffed kulcha');
  assert.equal(find('Jowar bhakri'),'Jowar bhakri');
});
test('local search handles neighbourhood qualifiers, menus, plated meals and walk-in visits',()=>{
  const list=[{...food,name:'UpSouth',dishes:[...food.dishes,
    {name:'Plain kulcha',meal:'Main',price:40,veg:true},{name:'Paneer thali',meal:'Main',price:158,veg:true}]},
    {...cafe,dishes:[...cafe.dishes,{name:'Coffee Brownie',meal:'Dessert',price:45}]},
    {...food,name:'Home kitchen',deliveryOnly:true},{...food,name:'Renovations',temporarilyClosed:true}];
  const look=q=>searchGuide(list,{q,time:noon,start,routes});
  assert.deepEqual(look('Dosa near Amar Paradigm under ₹150').map(r=>r.p.name),['UpSouth']);
  assert.equal(look('Up South menu')[0].p.name,'UpSouth');
  assert.equal(look('coffee under ₹100')[0].dish.name,'Cold Coffee');
  assert.equal(look('coffee brownie')[0].dish.name,'Coffee Brownie');
  assert.equal(look('vegetarian lunch under ₹250')[0].dish.name,'Paneer thali');
  assert.deepEqual(look('vegetarian lunch under ₹100'),[]);
  assert.ok(look('Places for a date under ₹1,000').every(r=>r.people===2&&!r.p.temporarilyClosed&&!r.p.deliveryOnly));
  assert.ok(look('restaurants within five minutes of walking').every(r=>!r.p.deliveryOnly&&!r.p.temporarilyClosed));
  assert.equal(look('Home kitchen')[0].state.deliveryOnly,true);
  assert.equal(look('Renovations')[0].state.temporarilyClosed,true);
});
test('dish names with category words match exactly and unpriced dishes never borrow a price',()=>{
  const list=[{...cafe,name:'Roll Bites',menuItems:['Chicken masala roll','Chicken tikka roll'],
    dishes:[{name:'Aloo masala roll',price:60,meal:'Snack',veg:true},{name:'Veg cheese grilled sandwich',price:90,veg:true,meal:'Snack'},
      {name:'Cheese grilled sandwich',price:80,veg:true,meal:'Snack'},{name:'English breakfast tea',price:100,meal:'Drink'},
      {name:'TSB special kulad pizza',price:150,meal:'Main'},{name:'TSB special pizza',price:195,meal:'Main'}]}];
  const find=(q,filters)=>searchGuide(list,{q,time:noon,start,routes,...filters});
  assert.equal(find('chicken masala roll')[0].dish,undefined);
  assert.equal(find('chicken masala roll')[0].unpriced,'Chicken masala roll');
  assert.deepEqual(find('chicken masala roll under ₹200'),[]);
  assert.deepEqual(find('chicken masala roll',{budget:200}),[]);
  assert.equal(find('veg cheese grilled sandwich')[0].dish.price,90);
  assert.equal(find('English breakfast tea under ₹120')[0].dish.price,100);
  assert.equal(find('TSB special pizza')[0].dish.price,195);
  assert.deepEqual(find('TSB special pizza under ₹180'),[]);
  assert.deepEqual(find('English breakfast tea',{meal:'Lunch'}),[]);
});
test('exploring a building and shopping there count as a single destination in either order',()=>{
  const mall={...shop,kind:'commercial',key:1,id:'mall',group:'Work',approach:[200,0]};
  const plans=suggestPlans([mall,{...shop,key:1}],{time:noon,start,routes,people:1,minutes:80,budget:100,interests:['Explore','Shops']});
  assert.ok(plans.length&&plans.every(p=>p.stops.length===1));
});
test('price searches compare standalone dishes, excluding extras and misleading substrings',()=>{
  const list=[{...food,name:'Thali Station',dishes:[
    {name:'Thalipeeth',price:60,meal:'Breakfast'},{name:'Extra Idli',price:25,section:'Extras'},
    {name:'Thali Bhaji',price:40,meal:'Main'},{name:'Tandoori Roti/ Butter Roti',price:20,meal:'Main'},
    {name:'Veg thali',price:150,meal:'Main'},{name:'Single idli',price:50,meal:'Breakfast'}]},
    {...food,name:'Village',dishes:[{name:'Maharashtrian thali',price:140,meal:'Main'}]}];
  const lookup=q=>searchGuide(list,{q,time:noon,start,routes});
  assert.deepEqual(lookup('cheap thali').map(s=>s.dish.price),[140,150]);
  assert.equal(lookup('thali under 120').length,0);
  assert.equal(lookup('idli near amar')[0].dish.price,50);
  assert.equal(lookup('idli under 30').length,0);
  assert.equal(lookup('extra idli')[0].dish.price,25);
  assert.equal(lookup('lunch under ₹100').length,0);
});
test('an exploration leg is an exterior visit and does not repeat the starting point',()=>{
  const origin={...shop,kind:'commercial',approach:start,id:'start'};
  assert.deepEqual(suggestPlans([origin,food],{time:noon,start,routes,people:1,minutes:80,budget:500,interests:['Food','Explore']})[0].stops.map(s=>s.p.id),['food']);
});
test('itineraries return on time, respect party cost and avoid arrival after closing',()=>{
  const opt={time:noon,start,routes,people:2,minutes:100,budget:500,interests:['Food','Coffee']};
  const [plan]=suggestPlans(all,opt);
  assert.equal(plan.stops.length,2);
  assert.ok(plan.total<=500&&plan.duration<=100);
  assert.equal(plan.total,plan.stops.reduce((n,s)=>n+s.dish.price*2,0));
  assert.deepEqual(plan.legs.at(-1).points.at(-1),start);
  assert.ok(plan.stops.every(s=>s.end<=availability(s.p,s.begin).until));
  assert.equal(suggestPlans([food],{...opt,budget:90}).length,0);
  assert.equal(suggestPlans([food],{...opt,minutes:4}).length,0);
  assert.equal(suggestPlans([shop],{...opt,time:noon+54,interests:['Shops']}).length,0);
  assert.equal(suggestPlans([extra],opt).length,0);
});
test('walk times account for detours and plans cannot cross a missing route',()=>{
  const route=walks({route:(from,to)=>[[from[0],300],to]});
  assert.ok(route(start,food.approach).minutes>7);
  assert.equal(suggestPlans(all,{start,time:noon,routes:walks({route:()=>[]}),people:1,minutes:120,budget:500,interests:['Food']}).length,0);
});
