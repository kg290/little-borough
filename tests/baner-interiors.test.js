import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStops} from '../dist/baner-world.js';
import {enterRoom} from '../dist/baner-rooms.js';
import {restoreInteriors,streetExit} from '../dist/baner-interiors.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
const stops=makeStops(map),amar=stops.find(stop=>stop.id==='amar');
function walk(room,id){
  assert.ok(room.walkTo(id),room.name+' → '+id);
  for(let i=0;i<112;i++)room.tick(.075,0,0,false);
}
function use(room,id){
  walk(room,id);
  return room.interact();
}
const resume=value=>restoreInteriors(JSON.parse(JSON.stringify(value)));

test('old, unrecognised and malformed interiors never create occupied bays or open gates',()=>{
  const clean=restoreInteriors();
  for(const value of [null,{},false,{version:4,fixtures:{amar:{'9/parked':true}}}])assert.deepEqual(restoreInteriors(value),clean);
  const saved=restoreInteriors({version:1,fixtures:{amar:{'9/parked':'true','0/visitor':0,'2/parts-fit':true,no:true},'!':{}},flat:'bad'});
  assert.deepEqual(saved.fixtures,{amar:{'2/parts-fit':true}});
  assert.deepEqual(saved.flat,{});
  assert.notEqual(clean.flat,saved.flat);
  assert.equal(restoreInteriors({version:1,flat:{photo:-1}}).flat.photo,undefined);
  assert.equal(restoreInteriors({version:1,flat:{photo:41}}).flat.photo,41);
});

test('reception remembers each arrival, including after the lift and staircase',()=>{
  for(const entry of amar.gates){
    const room=enterRoom(amar,null,map,{entry});
    assert.equal(room.interact(),'exit',entry.id);
    assert.deepEqual(streetExit(amar,entry,room.exitDoor),entry);
    room.goTo(9);
    for(const floor of [0,1,2,3,4,5,6,7,8]){
      walk(room,'stairs');
      assert.ok(room.takeStairs(1));
      assert.equal(room.floor,floor);
      assert.match(room.prompt,/stairs/);
    }
    assert.equal(room.takeStairs(1),undefined);
    for(const floor of [7,6,5,4,3,2,1,0,9]){
      assert.ok(room.takeStairs(-1));assert.equal(room.floor,floor);
    }
    assert.equal(room.takeStairs(-1),undefined);
    room.goTo(0);
    assert.match(use(room,'tenant-labels'),new RegExp(entry.label));
    for(const side of ['west','rear','front']){
      assert.equal(use(room,side+'-door'),'exit');
      const exit=streetExit(amar,entry,room.exitDoor);
      assert.equal(exit.side,side);
      if(side===entry.side)assert.deepEqual(exit,entry);
    }
  }
});

test('parcel, badge and desk controls persist per floor, per office and per player',()=>{
  const profile=restoreInteriors();
  const room=enterRoom(amar,null,map,{switches:profile.fixtures.amar={}});
  assert.match(use(room,'parcel'),/collected/i);
  assert.match(use(room,'visitor'),/Checked in/);
  room.goTo(1);
  for(const id of ['editor-lamp','blinds'])assert.match(use(room,id),/Off/);
  const restored=resume(profile);
  const again=enterRoom(amar,null,map,{switches:restored.fixtures.amar});
  assert.match(use(again,'parcel'),/empty/i);
  assert.match(use(again,'visitor'),/Checked out/);
  again.goTo(1);
  for(const id of ['editor-lamp','blinds'])assert.match(use(again,id),/On/);
  const other=enterRoom(amar,null,map);
  assert.match(use(other,'parcel'),/collected/i);
  other.goTo(1);
  assert.match(use(other,'blinds'),/Off/);
  assert.equal(profile.fixtures.amar['1/blinds'],false);
  assert.equal(restored.fixtures.amar['1/blinds'],true);
  assert.equal(restored.fixtures.bizbay,undefined);
});

test('the directory advertises the same parking, meeting and tea actions as the fixture prompts',()=>{
  let choices;
  const room=enterRoom(amar,null,map,{menu:(_,rows)=>{choices=rows;}});
  for(const [i,id] of [[9,'meter'],[1,'meeting'],[3,'brew'],[0,'front-desk']]){
    room.goTo(i);room.guide();walk(room,id);
    assert.ok(choices.some(c=>c.label===room.prompt),room.prompt);
  }
});

test('Room 102 keeps its chair setting and both call booths release the player',()=>{
  let items;
  const switches={},menu=(_,choices)=>{items=choices;};
  const r=enterRoom(amar,null,map,{menu,switches});
  r.goTo(1);use(r,'meeting');
  assert.ok(items?.length);
  items.find(row=>row.label.includes('chair')).run();
  assert.equal(switches['1/chair-out'],true);
  r.interact();items.find(row=>row.label.includes('call')).run();
  assert.ok(r.player.seated);r.interact();
  r.goTo(4);
  for(const id of ['call','call2']){
    use(r,id);assert.equal(r.player.seated,true);
    r.tick(.04,0,1,false);assert.equal(r.player.seated,false);
  }
  r.goTo(1);use(r,'meeting');
  assert.ok(items.some(row=>row.label.includes('Tuck')));
});

test('a prototype can be left half built, then fitted and tested on another visit',()=>{
  let items;
  const menu=(_,choices)=>{items=choices;};
  let switches={};
  const visit=()=>{const r=enterRoom(amar,null,map,{menu,switches});r.goTo(2);return r;};
  const room=visit();
  use(room,'bins');
  assert.match(items.find(item=>item.label.includes('gear')).run(),/shaft first/);
  items.find(item=>item.label.includes('shaft')).run();
  switches=JSON.parse(JSON.stringify(switches));
  assert.ok(switches['2/parts-shaft']);
  const next=visit();
  use(next,'bins');
  assert.match(items.find(item=>item.label.includes('gear')).run(),/green/);
  assert.equal(switches['2/parts-fit'],true);
  assert.match(use(next,'arm'),/prototype/i);
  assert.equal(switches['2/arm'],true);
});

test('a cafeteria lunch has an ordered pickup, service, window seat and return',()=>{
  const switches={},state={t:30,time:12.5};
  const room=enterRoom(amar,null,map,{switches,state});
  room.goTo(3);
  assert.match(use(room,'brew'),/tray first/);
  assert.match(use(room,'tray'),/thali/);
  assert.match(use(room,'brew'),/chai/);
  assert.equal(switches['3/tea-ready'],true);
  assert.match(use(room,'window-seat'),/chai/);
  assert.ok(room.player.seated);
  room.interact();
  assert.match(use(room,'tray-return'),/returned/);
  assert.equal(switches['3/tray-held'],false);
  assert.equal(switches['3/tea-ready'],false);
  assert.match(use(room,'tray-return'),/no tray/i);
});

test('CPCB roof and Amar cistern sample the current clock and manual weather',()=>{
  const state={time:14,rain:false,night:0,wet:0};
  const cpcb=enterRoom(stops.find(s=>s.id==='cpcb'),null,map,{state});
  const office=enterRoom(amar,null,map,{state});
  cpcb.goTo(2);office.goTo(8);
  for(const [r,id] of [[cpcb,'gauge'],[office,'cistern']]){
    state.rain=false;
    assert.match(use(r,id),/Clear.*30 °C/);
    state.rain=true;
    assert.match(r.interact(),/Rain.*27 °C/);
  }
});
