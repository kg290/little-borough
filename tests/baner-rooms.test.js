import test from 'node:test';
import assert from 'node:assert/strict';
import {enterRoom} from '../dist/baner-rooms.js';

test('interior visits are independent and all entrances allow a return to Baner',()=>{
  for(const kind of ['office','gallery','cafe','bakery','clinic','home']){
    const room=enterRoom({id:'amar',kind,name:'Baner'});
    assert.ok(room.name.includes('Baner'));
    assert.match(room.prompt,/street/i);
    assert.equal(room.interact(),'exit');
    const initial=room.name;
    for(let floor=1;floor<room.floors;floor++){
      assert.notEqual(room.nextFloor(),initial);
      assert.match(room.prompt,/lift/i);
    }
    assert.equal(room.nextFloor(),initial);
    assert.equal(enterRoom({kind,name:'Baner'}).interact(),'exit');
  }
  for(const kind of ['junction','metro','outlook','sports'])assert.equal(enterRoom({kind}),null);
});

test('walk to the office lift and return from the workspace through the lobby',()=>{
  const room=enterRoom({id:'amar',kind:'office',name:'Amar Paradigm'});
  assert.equal(room.floors,10);
  for(let i=0;i<85;i++)room.tick(1/45,.16,-.99,false);
  assert.match(room.prompt,/lift/i);
  for(const destination of ['1 · Syngenta Global Capability Center','2 · ALTEN','3 · Syngenta Global Capability Center','4 · 315Work Avenue',
    '5 · Mylab Discovery Solutions','6 · Conference halls','7 · FlytBase Labs','R · Roof terrace','B · Parking']){
    assert.ok(room.prompt.endsWith(destination));
    assert.ok(room.interact().endsWith(destination));
  }
  assert.match(room.interact(),/Reception/);
  for(let i=0;i<90;i++)room.tick(1/45,-.13,.99,false);
  assert.equal(room.interact(),'exit');
});

test('the Amar directory and lift include all tenants plus the basement and roof',()=>{
  const room=enterRoom({id:'amar',kind:'office',name:'Amar Paradigm'});
  for(let i=0;i<85;i++)room.tick(1/45,-.47,-1,false);
  assert.match(room.prompt,/directory/i);
  const pages=[room.interact(),room.interact(),room.interact()].join(' ');
  for(const tenant of ['Syngenta India','102','315Work Avenue','Mylab Discovery Solutions','FlytBase Labs','701','2 · ALTEN','3 · Syngenta','Basement','Roof']){
    assert.ok(pages.includes(tenant),tenant);
  }
  const office=enterRoom({id:'abz',kind:'office',name:'Amar Business Zone'});
  assert.equal(office.floors,2);
  assert.equal(office.nextFloor(),'Amar Business Zone · Workspace');
});

test('the lift supports direct travel and rejects invalid floors without moving the player',()=>{
  const room=enterRoom({id:'amar',kind:'office',name:'Amar Paradigm'});
  assert.equal(room.destinations.length,room.floors);
  assert.equal(room.floor,0);
  for(const [i,pattern] of [/Reception/,/Office/,/Engineering/,/Cafeteria/,/Coworking/,/Optics/,/Conference/,/Technology/,/Roof/,/Parking/].entries()){
    assert.match(room.destinations[i],pattern);
    assert.ok(room.goTo(i).includes(room.name));
    assert.equal(room.floor,i);
  }
  const {name,player}=room;
  for(const invalid of [NaN,null,10,-1,3.5,'1',undefined]){
    assert.equal(room.goTo(invalid),name);
    assert.deepEqual(room.player,player);
    assert.equal(room.floor,9);
  }
  room.goTo(0);
  assert.match(room.prompt,/lift/i);
});

test('both lounge chairs can be reached from the Amar entrance',()=>{
  for(const steps of [60,84]){
    const room=enterRoom({id:'amar',kind:'office',name:'Amar Paradigm'});
    for(let i=0;i<steps;i++)room.tick(1/45,1,-.23,false);
    assert.match(room.prompt,/lounge/);
    assert.match(room.interact(),/Seated/);
    assert.equal(room.prompt,'Stand up');
    assert.match(room.interact(),/feet/);
  }
});
