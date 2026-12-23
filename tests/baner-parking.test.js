import test from 'node:test';
import assert from 'node:assert/strict';
import {parkingPose,parkingLength} from '../dist/baner-parking.js';
import {rooms} from '../dist/rooms.js';
import {officePlan} from '../dist/baner-workplaces.js';
import {enterRoom} from '../dist/baner-rooms.js';
import {restoreInteriors} from '../dist/baner-interiors.js';
const amar={id:'amar',name:'Amar Paradigm',kind:'office'};

test('the parking path clears the ramp rails, pillars, meter and other parked cars',()=>{
  const plan=officePlan(rooms.gazetteUpper,amar,9);
  const barriers=plan.items.filter(([kind])=>!['visitorBay','rampSign'].includes(kind));
  for(let d=0;d<parkingLength;d+=.025){
    const {x,y,dx,dy}=parkingPose(d);
    for(let u=-1.96;u<1.98;u+=.07)for(const v of [-.87,.87]){
      const a=x+dx*u-dy*v,b=y+dy*u+dx*v;
      assert.ok(a<=11.94&&b<=12.67&&a>=2.61&&b>=0,'off the garage floor');
      for(const [name,i,j,w,h] of barriers){
        assert.ok(a<=i||a>=i+w||b<=j||b>=j+h,'hit '+name+' at '+d+' m');
      }
    }
  }
  assert.equal(parkingPose(parkingLength).x,5);
});

test('the garage trial supports reverse, touch driving, park, lock, reload and pickup',()=>{
  let actions;
  const s={carPaint:3,interiors:restoreInteriors()};
  const menu=(_,items)=>{actions=items;};
  function visit(){
    const switches=s.interiors.fixtures.amar??={};
    const r=enterRoom(amar,null,null,{state:s,menu,switches});
    r.goTo(9);
    assert.ok(r.walkTo('meter'));
    for(let i=0;i<75;i++)r.tick(.1,0,0,false);
    r.interact();return r;
  }
  const room=visit();
  actions.find(a=>a.label.includes('Drive')).run();
  assert.match(room.prompt,/Drive/);
  for(let i=0;i<24;i++)room.tick(.075,-.7,-.7,false);
  const advanced=room.player.y;
  assert.ok(advanced>2.5);
  for(let i=0;i<18;i++)room.tick(.075,.7,.7,false);
  assert.ok(room.player.y<advanced);
  room.interact();
  for(let i=0;i<100;i++)room.tick(.075,0,0,false);
  assert.match(room.prompt,/Park/);
  room.interact();
  const saved=s.interiors.fixtures.amar;
  assert.equal(saved['9/parked'],true);
  assert.equal(saved['9/car-locked'],false);
  room.interact();
  actions.find(a=>a.label.includes('Lock')).run();
  assert.equal(saved['9/car-locked'],true);
  assert.ok(room.walkTo('elevator'));
  for(let i=0;i<100;i++)room.tick(.1,0,0,false);
  assert.match(room.prompt,/Lift/);
  s.carPaint=1;
  s.interiors=restoreInteriors(JSON.parse(JSON.stringify(s.interiors)));
  assert.equal(s.interiors.parkingPaint,3);
  visit();
  assert.ok(actions.some(a=>a.label.includes('Unlock')));
  actions.find(a=>a.label.includes('Unlock')).run();
  visit();
  actions.find(a=>a.label.includes('Collect')).run();
  assert.equal(s.interiors.fixtures.amar['9/parked'],false);
});
