import test from 'node:test';
import assert from 'node:assert/strict';
import {menuFacts} from '../dist/baner-menu-facts.js';

test('every food listing identifies one branch and links to its sources',()=>{
  const ids=new Set();
  for(const place of menuFacts){
    const {id,name,lat,lon,checked,hours,dishes}=place;
    assert.match(id,/^(?:[nwr]\d+|ov-[\da-f-]+|(?:front|local)-[a-z0-9-]+)$/);
    assert.ok(name && !ids.has(id),id);
    ids.add(id);
    assert.match(checked,/^20\d\d-\d\d-\d\d$/);
    for(const source of [place.url,place.menuUrl,place.hoursUrl,place.galleryUrl,place.amenitiesUrl].filter(Boolean)){
      assert.equal(new URL(source).protocol,'https:',id);
    }
    assert.ok(place.url || place.menuUrl,id);
    if(id.startsWith('local-')||id.startsWith('front-')){
      assert.ok(Math.hypot((lat-18.5665964)*110687,(lon-73.7720174)*105555)<=700,name);
      assert.ok(place.kind,name);
    }
    if(hours){
      assert.equal(hours.length,7,name);
      for(const day of hours)if(day)for(const span of day.split(',')){
        assert.match(span,/^(?:[01]\d|2[0-3]):[0-5]\d-(?:(?:[01]\d|2[0-3]):[0-5]\d|24:00)$/,name);
      }
    }
    if(dishes){
      assert.ok(dishes.length && place.menuUrl && place.priceNote,name);
      if(place.delivery)assert.match(place.priceNote,/delivery/i,name);
      assert.equal(new Set(dishes.map(d=>d.name)).size,dishes.length,name);
      for(const dish of dishes){
        assert.ok(dish.name && Number.isFinite(dish.price) && dish.price>0 && dish.price===+dish.price.toFixed(2),name);
        if(dish.servings!==undefined)assert.ok(Number.isInteger(dish.servings) && dish.servings>0,name);
        if(dish.veg!==undefined)assert.equal(typeof dish.veg,'boolean',name);
        if(dish.meal)assert.ok(['Breakfast','Lunch','Dinner','Main','Snack','Drink','Dessert'].includes(dish.meal),name);
      }
    }
  }
});

test('Baner Biz Bay and 45 Baner Street retain their separate storefronts',()=>{
  const byId=new Map(menuFacts.map(p=>[p.id,p]));
  assert.match(byId.get('local-marathi-bana').address,/B-?101.*Biz Bay/);
  assert.match(byId.get('front-lacherie').address,/Biz Bay/);
  const atithi=byId.get('front-atithipureveg');
  assert.match(atithi.address,/D Mart/);
  assert.equal(atithi.dishes.find(d=>/paper masala dosa/i.test(d.name)).servings,2);
  const sasarwadi=byId.get('n13706671672');
  assert.notEqual(sasarwadi.hours[0],sasarwadi.hours[1]);
  assert.ok(sasarwadi.dishes.some(d=>d.veg===false && /biryani/i.test(d.name)));
});

test('the Amar circuit has breakfast, coffee and a vegetarian meal within a small budget',()=>{
  const find=(id,pattern)=>menuFacts.find(place=>place.id===id)?.dishes.find(d=>pattern.test(d.name));
  assert.ok(find('local-irani',/bun maska/i)?.price<100);
  assert.equal(find('local-irani',/^coffee /i)?.servings,2);
  assert.ok(find('n2605733302',/americano/i)?.price<=150);
  const dosa=find('n11299739784',/^masala dosa$/i);
  assert.ok(dosa?.veg && dosa.price<=150);
});

test('work recommendations have branch-specific hours and a priced drink',()=>{
  const work=menuFacts.filter(p=>p.amenities?.includes('Laptop friendly')&&p.amenities.includes('Wi-Fi')&&
    p.hours?.some(Boolean)&&p.dishes?.some(d=>d.meal==='Drink'&&d.price<=250));
  assert.ok(work.some(p=>p.name==='The Rustle Nest'));
  const branches=work.filter(p=>p.name.startsWith('Third Wave Coffee'));
  assert.equal(branches.length,2);
  assert.notEqual(branches[0].address,branches[1].address);
  assert.notEqual(branches[0].menuUrl,branches[1].menuUrl);
});
