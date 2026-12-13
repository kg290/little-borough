import test from 'node:test';
import assert from 'node:assert/strict';
import {street} from '../dist/street-art.js';
import {nearestDistrict,blackoutDistrict,powerOut,shopStatus,festivalInfo,nightlifeLayers,paintNightlife} from '../dist/nightlife.js';
import {drawWetGround} from '../dist/weather.js';

test('shops keep local business hours across midnight and lighting overrides',()=>{
  const at=(id,h)=>shopStatus(id,{clockTime:h,time:14});
  for(const id of ['home','alder','clinic','post','station','reading','greenhouse','gazette'])assert.equal(at(id,2),null);
  for(const id of ['bakery','florist','workshop','clockmaker','cafe','cinema','exchange','chandlery']){
    const morning=at(id,3);
    assert.equal(morning.open,false,id);
    assert.equal(at(id,morning.opensAt).open,true,id);
    assert.equal(at(id,morning.opensAt-.01).open,false,id);
    assert.ok(morning.hours.includes('–'));
  }
  assert.equal(at('cinema',0).open,true);
  assert.equal(at('cinema',.999).open,true);
  assert.equal(at('cinema',1).open,false);
  assert.equal(at('cafe',22.99).open,true);
  assert.equal(at('cafe',23).open,false);
});

test('outages respect map districts, local hours and manual overrides',()=>{
  const state={day:1,time:12,clockTime:2.5};
  const districts=[...street.districts,{name:street.name,x:12,y:9}];
  for(const {name,x,y} of districts){
    assert.equal(nearestDistrict(x,y),name);
    assert.equal(powerOut(x,y,{...state,blackout:name}),true);
    assert.equal(powerOut(x,y,{...state,blackout:'off'}),false);
  }
  assert.equal(blackoutDistrict(state),'Central Avenue');
  assert.equal(powerOut(...street.spawn,state),true);
  assert.equal(powerOut(12,9,state),false);
  assert.equal(blackoutDistrict({...state,clockTime:3}),null);
  assert.notEqual(blackoutDistrict({...state,day:2}),blackoutDistrict(state));
});

test('each seasonal show has an actual district, local decorations and a fireworks window',()=>{
  const names=new Set();
  for(const season of ['spring','summer','autumn','winter']){
    const state={season,time:21};
    const event=festivalInfo(state);
    names.add(event.name);
    assert.ok(street.districts.some(d=>d.name===event.where));
    assert.ok(event.fireworks&&event.active);
    const regular=nightlifeLayers(null,{...state,festival:'off'},street);
    assert.ok(nightlifeLayers(null,state,street).length>regular.length);
    assert.equal(festivalInfo({...state,clockTime:16}).active,false);
    assert.equal(festivalInfo({...state,clockTime:18}).fireworks,false);
    assert.equal(festivalInfo({...state,festival:'off'}).fireworks,false);
    assert.equal(festivalInfo({...state,festival:'on',clockTime:12}).fireworks,true);
  }
  assert.equal(names.size,4);
});

test('wet shop lights respond to their power supply and clock, and motion can be frozen',t=>{
  const scene={rideZones:[[40,8.62,61,12.47]],buildings:street.buildings.filter(b=>b.id==='cafe')};
  const original=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
  t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
  const point=(x,y,z=0)=>[245+(x-y-38)*16,170+(x+y-51)*8-z];
  function paint(options,sky=false){
    const ink=[];
    const ctx={canvas:{width:490,height:280},globalAlpha:1,save(){},restore(){},translate(){},scale(){},drawImage(){},
      fillRect(...box){ink.push([this.fillStyle,...box]);}};
    const state={season:'spring',time:21,t:2,weather:'clear',...options};
    if(sky)paintNightlife(ctx,point,state);
    else drawWetGround(ctx,point,scene,state,1);
    return ink;
  }
  const dark=paint({blackout:'Glasshouse Gardens'});
  assert.ok(paint({}).length>dark.length);
  assert.deepEqual(paint({clockTime:23}),dark);
  assert.notDeepEqual(paint({}),paint({t:5}));
  for(const sky of [false,true]){
    const reduced=paint({reduced:true},sky);
    assert.ok(reduced.length>0);
    assert.deepEqual(reduced,paint({reduced:true,t:9},sky));
  }
  assert.deepEqual(paint({festival:'off'},true),[]);
});

