import test from 'node:test';
import assert from 'node:assert/strict';
import {branchData,weeklySchedule} from '../scripts/baner-branches.mjs';

test('weekly schedules from brand pages preserve half hours, AM and overnight service',()=>{
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  assert.deepEqual(weeklySchedule({dayOfWeek:days,opens:'09:00',closes:'23:30'}),Array(7).fill('09:00-23:30'));
  const values=days.map(d=>({dayOfWeek:'https://schema.org/'+d,opens:'12:30 PM',closes:'1:00 AM'}));
  assert.deepEqual(weeklySchedule(values),Array(7).fill('12:30-01:00'));
  assert.throws(()=>weeklySchedule(values.slice(1)));
  assert.deepEqual(weeklySchedule(values.slice(0,6),['Sunday']),[...Array(6).fill('12:30-01:00'),'']);
  assert.throws(()=>weeklySchedule(values.slice(0,5),['Sunday']));
});
test('branch refresh reads only the matching address and exact item name',()=>{
  const times={dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:'10:00 AM',closes:'12:00 AM'};
  const entry={openingHoursSpecification:times,address:[{streetAddress:'Tiara Building'}]};
  const html='<script type="application/ld+json">'+JSON.stringify([{},entry])+'</script>'+
    '<h4 class="card-title" title="Other Coffee">Other Coffee</h4><p class="card-price"><span class="price-sec">&#8377; 500.00</span></p>'+
    '<h4 class="card-title" title="Coffee">Coffee</h4><p class="card-price"><span class="price-sec">&#8377; 125.05</span></p>';
  const p={name:'Venue',url:'https://example.org/',menuUrl:'https://example.org/',dishes:[{name:'coffee'}]};
  const result=branchData(html,p,'Tiara Building');
  assert.deepEqual(result.prices,{coffee:125.05});
  assert.equal(result.hours[0],'10:00-00:00');
  assert.throws(()=>branchData(html,p,'Amar Paradigm'));
});
