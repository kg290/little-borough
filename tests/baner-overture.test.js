import test from 'node:test';
import assert from 'node:assert/strict';
import {overtureModule, selectPlaces} from '../scripts/baner-overture.mjs';
import {overturePlaces,overtureRelease,overtureCredits} from '../dist/baner-overture.js';

const gers='ab9bf5cc-1092-4264-b0b6-d819a6128cbb';
function feature(overrides={},coordinates=[73.77151072,18.56679247],id=gers){
  return {type:'Feature',id,geometry:{type:'Point',coordinates},properties:{
    confidence:0.94,names:{primary:'We Idliwale Mini'},basic_category:'restaurant',
    taxonomy:{primary:'indian_restaurant',hierarchy:['food_and_drink','restaurant','indian_restaurant']},
    sources:[{dataset:'meta',license:'CDLA-Permissive-2.0',update_time:'2026-12-07T00:00:00Z'}],
    addresses:[{country:'IN',freeform:'Baner Biz Bay, Shop 2'}],...overrides
  }};
}

test('Overture preserves exact venue IDs, names, branch contacts and provenance',()=>{
  const [p]=selectPlaces([feature({websites:['https://cafe.example/baner?utm_medium=locator'],
    phones:['+91 20 1111 2222'],emails:['not-published@example.com']})]);
  assert.equal(p.id,'ov-'+gers);
  assert.equal(p.lat,18.5667925);
  assert.equal(p.lon,73.7715107);
  assert.equal(p.name,'We Idliwale Mini');
  assert.equal(p.kind,'restaurant');
  assert.equal(p.category,'indian_restaurant');
  assert.equal(p.address,'Baner Biz Bay, Shop 2');
  assert.equal(p.url,'https://cafe.example/baner');
  assert.equal(p.phone,'+912011112222');
  assert.deepEqual(p.sources,['Meta']);
  assert.equal(p.sourceDate,'2026-12-07');
  assert.ok(!('emails' in p));
});

test('700 m radius excludes box corners and closed, unknown-source or weak candidates',()=>{
  const outside=feature({},[73.778,18.572]);
  for(const f of [outside,feature({confidence:0.4}),feature({confidence:null}),
    feature({operating_status:'temporarily_closed'}),feature({operating_status:'permanently_closed'}),
    feature({sources:[{dataset:'Foursquare',license:'Apache-2.0'}]}),feature({sources:[]}),
    feature({addresses:[{country:'US'}]}),feature({},[null,18.56659])]){
    assert.deepEqual(selectPlaces([f]),[]);
  }
});

test('neighbourhood services include dentists, preschools, offices, gyms and garages',()=>{
  for(const [basic_category,kind] of [['dental_clinic','dentist'],['preschool','kindergarten'],
    ['legal_service','office'],['automotive_service','car_repair'],['sports_complex','sports_centre']]){
    const [record]=selectPlaces([feature({basic_category,taxonomy:{primary:basic_category}})]);
    assert.equal(record?.kind,kind);
  }
});
test('unusable contact information omitted, same-name branches preserved, import order stable',()=>{
  const nearest=feature({websites:['javascript:alert(1)'],phones:['bogus']});
  const duplicate=feature({confidence:0.86},[73.77158,18.56679],'1b2f6d60-951f-4171-a647-f9c7e0fd8282');
  const branch=feature({addresses:[{country:'IN',freeform:'Balewadi High Street'}]},
    [73.7725,18.57],'2d7dbb34-ffdf-402a-84af-66e9eba009ea');
  const rows=[branch,nearest,duplicate];
  const places=selectPlaces(rows);
  assert.equal(places.length,2);
  assert.ok(places.some(p=>p.id==='ov-'+gers));
  assert.ok(places.every(p=>!p.url&&!p.phone));
  assert.deepEqual(selectPlaces(rows.reverse()),places);
});

test('refresh rejects malformed or empty source data before touching the snapshot',()=>{
  const data={type:'FeatureCollection',features:[feature()]};
  assert.match(overtureModule(data,'2026-12-16.0'),/ov-ab9bf5cc/);
  assert.throws(()=>overtureModule(data,'invalid'),/release/i);
  assert.throws(()=>overtureModule({...data,features:[]},'2026-12-16.0'),/empty/i);
});

test('the bundled Baner extract contains distinct places inside the real 700 m circle',()=>{
  assert.match(overtureRelease,/^\d{4}-\d\d-\d\d\.\d+$/);
  assert.ok(overturePlaces.some(r=>r.kind==='cafe'));
  assert.ok(overturePlaces.some(r=>r.kind==='restaurant'));
  assert.ok(overturePlaces.some(r=>r.kind==='bank'));
  assert.equal(new Set(overturePlaces.map(p=>p.id)).size,overturePlaces.length);
  for(const p of overturePlaces){
    assert.ok(Math.hypot((p.lon-73.7720174)*105561.833,(p.lat-18.5665964)*110686.936)<=700.01,p.name);
    assert.ok(p.name&&p.kind&&p.confidence>=0.85&&p.confidence<=1);
    assert.ok(p.sources.length&&p.sources.every(provider=>overtureCredits.includes(provider)));
    assert.ok(!p.url||['https:','http:'].includes(new URL(p.url).protocol));
    assert.ok(!p.phone||/^\+91\d{10,11}$/.test(p.phone));
    assert.match(p.sourceDate,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!('hours' in p)&&!('price' in p));
  }
});
