import test from 'node:test';
import assert from 'node:assert/strict';
import {guideSnapshot} from '../scripts/baner-guide-snapshot.mjs';
import {bookEditions,lookUpPage,photoResolution} from '../dist/baner-menu-book.js';
import {menuSources} from '../dist/baner-restaurant-menus.js';

const {guide:{all,byId}}=guideSnapshot();
test('a photo edition points to the actual restaurant file without changing the image or its proportions',()=>{
  const [photo,delivery]=bookEditions(byId.get('local-food-farmaish'));
  assert.ok(photo.photos);
  assert.equal(photo.pages.length,1);
  assert.equal(photo.pages[0].url,'https://indiarestros.com/img/IRR-SK11QK40BQ/088bd2bd95f1-1200.webp');
  assert.equal(photo.pages[0].credit,'Zomato');
  assert.match(photo.pages[0].title,/thalis/);
  assert.equal(delivery.label,'Swiggy');
  const editions=bookEditions(byId.get('local-food-farmaish'));
  const thali=lookUpPage(editions,'maharashtrian thali');
  assert.deepEqual(thali[0],{edition:0,page:0,title:'Maharashtrian thali',score:0});
  assert.ok(thali.some(h=>h.dish?.price===149));
  assert.ok(lookUpPage(editions,'chicken hakka noodles').every(h=>h.edition>0));
  assert.equal(lookUpPage(bookEditions(byId.get('front-atithipureveg')),'Garlic bread')[0].page,2);
  for(const [w,h] of [[900,654],[361,512],[1200,1699],[515,280]]){
    const [x,y]=photoResolution(w,h,1);
    assert.ok(Math.abs(x/y-w/h)<.01);
    assert.ok(Math.max(x,y)<Math.max(w,h));
    assert.deepEqual(photoResolution(w,h,4),[w,h]);
  }
});
test('all original pages stay in their branch and each printed edition keeps every item once, in order',()=>{
  for(const p of all){
    const editions=bookEditions(p);
    if(p.menuPages){
      assert.ok(editions[0].photos,p.id);
      assert.equal(editions[0].pages.length,new Set(editions[0].pages.map(p=>p.url)).size);
      for(const page of editions[0].pages)assert.ok(page.url.startsWith('https://indiarestros.com/img/'+p.listingId+'/'));
    }else assert.ok(!editions[0]?.photos);
    const lists=editions.filter(e=>!e.photos);
    assert.equal(lists.length,p.dishes?.length?menuSources(p).length:0);
    if(!p.dishes?.length)continue;
    menuSources(p).forEach(({items},i)=>{
      assert.deepEqual(lists[i].pages.flatMap(page=>page.items),items,p.name);
      assert.ok(lists[i].pages.every(page=>page.items.length>0));
    });
  }
});
test('section lookup opens the photographed page and exact names stay in the right price edition',()=>{
  const photos=bookEditions(byId.get('front-atithipureveg'));
  const result=lookUpPage(photos,'sandwiches');
  assert.equal(result[0].page,2);
  assert.equal(result[0].edition,0);
  const up=bookEditions(byId.get('local-upsouth'));
  const ghee=lookUpPage(up,'Ghee plain DOSA').filter(hit=>hit.dish?.name?.toLowerCase()==='ghee plain dosa');
  assert.ok(ghee.some(hit=>hit.dish.price===189));
  assert.ok(ghee.some(hit=>hit.dish.price===120));
  for(const hit of ghee)assert.ok(up[hit.edition].pages[hit.page].items.includes(hit.dish));
  assert.deepEqual(lookUpPage(up,'no such dish'),[]);
  assert.deepEqual(lookUpPage(photos,'   '),[]);
});
