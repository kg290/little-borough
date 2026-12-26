import test from 'node:test';
import assert from 'node:assert/strict';
import {restaurantAPI,publicMenu,publicBranch} from '../scripts/baner-restaurant-api.mjs';
import {collect,compileBranch,mealFor,menuSections,reviewOf,reviews,schedule} from '../scripts/baner-restaurants.mjs';
import {restaurants} from '../dist/baner-restaurant-data.js';
import {menuSources,applyRestaurant} from '../dist/baner-restaurant-menus.js';

function row(n=1){
  const suffix=String(n).padStart(10,'0');
  return {id:'IRR-'+suffix,name:'Unit '+n,kind:'restaurant',lat:18.5665964,lon:73.7720174,dist_m:0,
    url:'https://indiarestros.com/r/unit-'+suffix,menu_items:1};
}
const r=row(),date='2026-10-17T11:21:09Z';
const details={id:r.id,status:'open',name:r.name,kind:r.kind,updated:date,
  geo:{type:'Point',coordinates:[r.lon,r.lat]},address:{street:'Ground floor, 15'},
  sources:[{src:'google',id:'ChIJ71PLyo-_wjsR7nlxP3g6z_o'}],
  menu:{items:1,src:'zomato',updated:date},hours:{src:'website',raw:'Mo-Su 07:00-21:30'}};
const menu={restaurant:r.id,name:r.name,updated:date,url:r.url+'/menu',source:'zomato',
  source_url:'https://www.zomato.com/pune/unit/order',sections:[{name:'Snacks',items:[{name:'Vada pav',price:25,veg:true}]}]};
const decision={id:'local-restaurant',extra:{}};
const makeApi=fn=>restaurantAPI({request:async url=>Response.json(await fn(new URL(url))),wait:async()=>{}});
const single=entry=>makeApi(()=>({offset:0,results:[entry]}));

test('only distinct full menu pages from the reviewed outlet reach the reader in source order',()=>{
  const photo=(hash='a123456789ab',src='magicpin')=>({src,url:'/img/'+r.id+'/'+hash+'-1200.webp'});
  const scanned=publicBranch({...details,menu_photos:[photo(),photo(),{...photo(),url:'/img/IRR-2222222222/badbadbadbad-1200.webp'},
    {url:'https://example.com/a.jpeg',src:'website'},photo('01ffffffff12','zomato'),{url:null},null]});
  const compiled=compileBranch(r,decision,scanned,menu);
  const p={};applyRestaurant(p,compiled);
  assert.deepEqual(p.menuPages,[['a123456789ab','Magicpin'],['01ffffffff12','Zomato']]);
  assert.equal(p.listingId,r.id);
  assert.equal(p.cardUrl,r.url);
});

test('free search follows every page, backs off, and never requests a key',async()=>{
  const paths=[],delays=[];
  const api=restaurantAPI({request:async raw=>{
    const url=new URL(raw);paths.push(url);
    if(paths.length===1)return new Response('',{status:429,headers:{'Retry-After':'3'}});
    const offset=Number(url.searchParams.get('offset'));
    return Response.json({offset,next_offset:offset?null:50,results:offset?[row(51)]:Array.from({length:50},(_,i)=>row(i+1))});
  },wait:async ms=>delays.push(ms)});
  const data=await api.search();
  assert.equal(data.size,51);
  assert.equal(paths.length,3);
  assert.equal(paths[2].searchParams.get('offset'),'50');
  assert.ok(paths.every(url=>url.origin==='https://indiarestros.com'&&url.searchParams.get('radius_m')==='700'&&!url.searchParams.has('key')));
  assert.ok(delays[1]>=2900);
  await assert.rejects(async()=>restaurantAPI({offline:true,request:async()=>Response.json({results:[r],offset:0})}).search(),/cache|directory/i);
});
test('unknown pins, duplicate rows, invalid links and wrong outlet responses are rejected',async()=>{
  for(const entry of [{...r,dist_m:701},{...r,lat:17},{...r,lon:'73.77'},{...r,url:row(2).url},{...r,url:'https://example.org/r/unit-0000000001'}]){
    await assert.rejects(single(entry).search(),/Unexpected|Invalid|outlet/);
  }
  await assert.rejects(makeApi(()=>({offset:0,results:[r,r]})).search(),/Unexpected/);
  await assert.rejects(makeApi(()=>row(2)).branch(r.id),/Wrong outlet/);
  await assert.rejects(makeApi(()=>menu).menu(row(3).id),/Wrong outlet/);
  await assert.rejects(makeApi(()=>menu).menu('../branch'),/Invalid restaurant ID/);
});
test('only food facts survive import and parcel fees stay out of price results',()=>{
  const filtered=publicBranch({...details,phone:'personal',menu_photos:[{url:'x'}],images:['y']});
  assert.equal(filtered.pages,undefined);
  for(const k of ['phone','menu_photos','images'])assert.ok(!(k in filtered));
  const item={name:'Vada pav',price:24.50,veg:true,image:'private',description:'unknown'};
  const data=publicMenu({...menu,sections:[{name:'Snacks',items:[item,item,{name:'Parcel Charge (Thali)',price:20},
    {name:'Other',price:0},{name:'Other',price:NaN},{name:'Other',price:-2},{name:'Other',price:.001},{name:'',price:10}]}]});
  assert.deepEqual(menuSections(data),[['Snacks',[['Vada pav',24.50,true,'Snack']]]]);
  assert.doesNotMatch(JSON.stringify(data),/private|unknown/);
  assert.equal(mealFor('Desserts','Coffee brownie'),'Dessert');
  assert.equal(mealFor('Extras','Extra idli'),'');
  assert.equal(mealFor('Menu','Item'),'');
  assert.equal(mealFor('Menu','Espresso'),'Drink');
  assert.equal(mealFor('Soups','Thyme Mushroom Cappuccino Soup'),'Snack');
});
test('schedules keep midnight, split hours and closed days and refuse malformed days',()=>{
  const input=hours_parsed=>schedule({hours_parsed});
  assert.deepEqual(input([[[630,815],[1110,60]],[],[],[],[],[],[[0,1440]]]),
    ['10:30-13:35,18:30-01:00','','','','','','00:00-24:00']);
  for(const day of [[null],[[10,10]],[[40,1470]],['42'],[['30',100]]]){
    assert.equal(input([day,[],[],[],[],[],[]]),undefined);
  }
});
test('the branch, location and menu source must still agree at refresh time',()=>{
  assert.equal(compileBranch(r,decision,{...details,status:'closed'},menu),undefined);
  const out=compileBranch(r,decision,details,menu);
  assert.equal(out.menu.source,'Zomato');
  assert.equal(out.place.address,'Ground floor, 15');
  assert.equal(out.mapsId,details.sources[0].id);
  assert.equal(out.hours.length,7);
  assert.equal(compileBranch(r,{...decision,skipMenu:true},details,menu).menu,undefined);
  for(const update of [{id:row(2).id},{name:'Renamed business'},{geo:{coordinates:[72,15]}}])
    assert.throws(()=>compileBranch(r,decision,{...details,...update},menu),/branch|outlet|location/i);
  for(const update of [{restaurant:row(2).id},{url:row(2).url+'/menu'},{name:'Other branch'},{source:'another-service'}])
    assert.throws(()=>compileBranch(r,decision,details,{...menu,...update}),/branch|menu/i);
  assert.throws(()=>compileBranch(r,{...decision,detached:true},details,menu),/source/i);
});
test('review decisions cannot collide or silently publish unseen outlets',async()=>{
  const base={matches:{[r.id]:decision.id},omit:{},additions:{}};
  assert.throws(()=>reviewOf(base,base),/repeated/);
  assert.throws(()=>reviewOf(base,{...base,matches:{[row(2).id]:decision.id}}),/Two sources/);
  const decisions=reviewOf({...base,additions:{[row(3).id]:{}}});
  const result=await collect({search:async()=>new Map([[r.id,r],[row(2).id,row(2)]]),branch:async()=>details,menu:async()=>menu},decisions);
  assert.deepEqual(result.unknown,[row(2)]);
  assert.deepEqual(result.unavailable,[row(3).id]);
  assert.equal(result.published[0].id,decision.id);
  const actual=await reviews();
  for(const record of restaurants){
    assert.equal(actual.get(record.ref).id,record.id);
    assert.equal(new URL(record.url).hostname,'indiarestros.com');
    assert.match(record.date,/^20\d\d-\d\d-\d\d$/);
    if(record.menu)assert.equal(record.menu.url,record.url+'/menu');
  }
});
test('separate service prices remain independently attributed, undated cards have no invented price date',()=>{
  const place={checked:'2026-12-26',priceNote:'Photographed menu · undated',menuUrl:'https://www.swiggy.com/card',
    dishes:[{name:'Vada pav',price:30,servings:1,meal:'Snack'}]};
  applyRestaurant(place,compileBranch(r,decision,details,menu));
  const sources=menuSources(place);
  assert.deepEqual(sources.map(s=>s.items.map(d=>d.price)),[[30],[25]]);
  assert.deepEqual(sources.map(s=>s.date),[undefined,'2026-10-17']);
});
