import test from 'node:test';
import assert from 'node:assert/strict';
import {guideSnapshot} from '../scripts/baner-guide-snapshot.mjs';
import {searchGuide,parseQuery} from '../dist/baner-guide.js';
import {streetViews,streetKey} from '../dist/baner-guide-views.js';

const {guide}=guideSnapshot();
const all=guide.all,start=guide.byId.get('w359567759').approach;
const options={time:Date.parse('2026-12-28T10:00:00Z')/60000,start,routes:()=>({minutes:2,metres:120})};
const find=(q,filters={})=>searchGuide(all,{...options,q,...filters}).map(r=>r.p);
test('each active walk-in food stop within 300 m has a street preview',()=>{
  const food=find('',{radius:300,group:'Food',walkIn:true});
  assert.ok(food.length>=50);
  for(const p of food)assert.ok(streetViews[streetKey(p)],p.name);
  const stand=guide.byId.get('ir-zh5kr8t0dw');
  assert.equal(streetKey(stand),'ir-kxxba582ag');
  assert.equal(stand.key,undefined);
  assert.equal(streetKey(guide.byId.get('local-upsouth')),1389631780);
  assert.equal(streetKey(guide.byId.get('local-taiso')),'local-taiso');
  assert.equal(streetKey(guide.byId.get('local-oceanx-global')),'local-aixial-pune');
});
test('metres around Amar are distinct from rupees, minutes and party size',()=>{
  for(const q of ['food within 300m','Food within 300 m','food within 300 metres of Amar Paradigm','food in 300 meters']){
    const f=parseQuery(q,options.time);
    assert.equal(f.radius,300,q);
    assert.equal(f.budget,undefined,q);
    assert.deepEqual(find(q),find('',{group:'Food',radius:300}),q);
  }
  assert.ok(find('food within 300m').includes(guide.byId.get('local-upsouth')));
  const matches=find('dosa within 300m under ₹150');
  assert.ok(matches.length>0&&matches.every(p=>p.radius<=300));
  assert.equal(parseQuery('under 300',0).budget,300);
  assert.equal(parseQuery('within 5 minutes',0).maxWalk,5);
  assert.equal(parseQuery('300',0).radius,undefined);
  assert.ok(find('',{radius:300}).every(p=>p.radius<=300));
  assert.equal(find('One West',{radius:300}).length,0);
});

test('a building query finds its actual occupants even with different spacing',()=>{
  for(const [q,key] of [['AmarParadigm',359567759],['One West',1389359453],['OneWest',1389359453],['Baner Biz Bay',359770208]]){
    const block=guide.buildings.get(key);
    const hits=find(q);
    assert.equal(hits[0]?.kind,'commercial',q);
    assert.deepEqual(hits.map(p=>p.id).sort(),block.map(p=>p.id).sort(),q);
  }
  assert.deepEqual(find('Food Pharmaish').map(p=>p.id),['local-food-farmaish']);
  assert.ok(!find('Amar Paradigm').some(p=>p.name==='Food Farmaish'));
  const hospital=find('Manipal Hospital');
  assert.equal(hospital[0].kind,'hospital');
  assert.ok(hospital.some(p=>p.kind==='clinic'));
  assert.deepEqual(hospital.map(p=>p.id).sort(),guide.buildings.get(1122248412).map(p=>p.id).sort());
  assert.deepEqual(find(hospital[1].name),[hospital[1]]);
});

test('photo filter uses only reviewed pages, retaining shop and diet filters',()=>{
  const matches=find('',{pages:true,radius:300});
  assert.ok(matches.length>=10);
  assert.ok(matches.every(p=>p.radius<=300&&p.menuPages?.length));
  assert.ok(matches.includes(guide.byId.get('local-food-farmaish')));
  assert.ok(find('menu photos',{radius:300}).every(p=>matches.includes(p)));
  assert.deepEqual(find('menu photos',{radius:300}),matches);
  assert.equal(find('',{group:'Work',pages:true}).length,0);
});

test('a mushroom cappuccino soup never counts as a cup of coffee',()=>{
  const soup={name:'Mushroom cappuccino soup',meal:'Drink',price:50};
  const place={name:'Test restaurant',dishes:[soup],group:'Food'};
  assert.equal(searchGuide([place],{...options,q:'coffee under ₹150'}).length,0);
  assert.equal(searchGuide([place],{...options,q:soup.name})[0].dish,soup);
});
