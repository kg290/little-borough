import test from 'node:test';
import assert from 'node:assert/strict';
import {osmDirectory,weeklyHours,weatherTable} from '../scripts/baner-nearby.mjs';
import {dueImports} from '../scripts/baner-refresh.mjs';

test('Pune snapshot updates use the dates of each independent source',()=>{
  const checked={weather:'2026-12-26',places:'2026-12-24',restaurants:'2026-12-25',branches:'2026-12-26',overture:'2026-12-16'};
  assert.deepEqual(dueImports('2026-12-26',checked),[]);
  assert.deepEqual(dueImports('2026-12-27',checked),['weather']);
  assert.deepEqual(dueImports('2026-12-31',checked),['weather','places']);
  assert.deepEqual(dueImports('2027-01-01',checked),['weather','places','restaurants']);
  assert.deepEqual(dueImports('2027-01-02',checked),['weather','places','restaurants','branches']);
  assert.deepEqual(dueImports('2027-01-16',checked),['weather','places','restaurants','branches','overture']);
});

test('opening times retain split service, weekly breaks, Sunday nights and half past midnight',()=>{
  const week=weeklyHours('Tu-Su 12:30-15:30, 19:00-24:00');
  assert.equal(week[0],'');
  assert.equal(week[6],'12:30-15:30,19:00-24:00');
  assert.equal(weeklyHours('11:00-24:30')[2],'11:00-00:30');
  assert.equal(weeklyHours('Mo-Sa 18:00-21:00; Su 09:00-11:00')[6],'09:00-11:00');
  assert.deepEqual(weeklyHours('24/7'),Array(7).fill('00:00-24:00'));
  assert.equal(weeklyHours('unknown'),undefined);
  assert.equal(weeklyHours('Mo-Su 08:00-24:99'),undefined);
});
test('the Amar import uses real points, branch IDs, public fields and named businesses',()=>{
  const at={lat:18.5665964,lon:73.7720174};
  const venue={type:'node',id:12,...at,tags:{name:'Cafe',amenity:'cafe','contact:website':'https://example.org','contact:phone':'+91 888 555 3333',internet_access:'wlan',opening_hours:'10:00-23:00',note:'private note'}};
  const list=osmDirectory({elements:[venue,{type:'way',id:12,center:at,tags:{name:'Golden Empire',building:'commercial'}},
    {...venue,lat:19},{...venue,tags:{amenity:'cafe'}},{...venue,tags:{building:'apartments',name:'Residential'}}]});
  assert.deepEqual(list.map(p=>p.id).sort(),['n12','w12']);
  const item=list.find(p=>p.id==='n12');
  assert.deepEqual(item.amenities,['Wi-Fi']);
  assert.equal(item.url,'https://example.org');
  assert.equal(item.hours[0],'10:00-23:00');
  assert.ok(!('note' in item));
  assert.throws(()=>osmDirectory({remark:'timeout',elements:[]}));
});
test('named public destinations survive overlooked OSM tagging styles',()=>{
  const pin=(id,tags)=>({type:'node',id,lat:18.5665964,lon:73.7720174,tags});
  const names=osmDirectory({elements:[
    pin(1,{'name:en':'Street Dosa',amenity:'restaurant'}),
    pin(2,{name:'Baner Pathology',healthcare:'laboratory'}),
    pin(3,{name:'First Stop',highway:'bus_stop'}),
    pin(4,{name:'Rose Society',building:'apartments'}),
    pin(5,{name:'Building 4',building:'apartments'}),
    pin(6,{name:'Private office',office:'company',access:'private'}),
    pin(7,{name:'Workshop',craft:'carpenter'}),
    pin(8,{name:'Commercial complex',building:'yes'}),
    pin(9,{name:'Restaurant',amenity:'restaurant',disused:'yes'})
  ]});
  assert.deepEqual(names.map(p=>p.kind),['restaurant','laboratory','bus_stop','apartments','carpenter','building']);
});
test('hourly weather is keyed to the forecast in Pune',()=>{
  const values=weatherTable({timezone:'Asia/Kolkata',hourly:{time:['2026-12-26T12:00'],temperature_2m:[26.1],precipitation_probability:[41]}});
  assert.deepEqual(values,{'2026-12-26T12':[26,41]});
  assert.throws(()=>weatherTable({timezone:'UTC'}));
});
