import test from 'node:test';
import assert from 'node:assert/strict';
import {populationAt,localPeople,liftAt,isResidentId} from '../dist/residents.js';
import {street} from '../dist/street-art.js';
import {rooms,allRooms} from '../dist/rooms.js';
import {privateBuildings} from '../dist/apartments.js';
import {canStand,project} from '../dist/world.js';
import {cameraSize} from '../dist/render.js';

test('only stable resident IDs can be restored before the first frame',()=>{
  assert.ok(isResidentId('walker'));
  for(const id of ['local-99999','constructor',null,{},16])assert.equal(isResidentId(id),false);
});

test('defeated residents disappear from paused streets, rooms and lifts, including after a clock change',()=>{
  const state={time:12,defeated:new Set()};
  const everyone=populationAt(state);
  const pedestrian=localPeople(street,state)[0];
  const rider=everyone.find(p=>p.lift);
  const room=allRooms[rider.scene];
  state.followId=rider.id;
  assert.equal(liftAt(room.buildingId,state).rider.id,rider.id);
  state.defeated.add(pedestrian.id).add(rider.id);
  assert.equal(populationAt(state).length,everyone.length-2);
  assert.ok(everyone.every(p=>isResidentId(p.id)));
  assert.ok(!localPeople(street,state).some(p=>p.id===pedestrian.id));
  assert.ok(!localPeople(room,state).some(p=>p.id===rider.id));
  assert.ok(!liftAt(room.buildingId,state).riders.some(p=>p.id===rider.id));
  const replacement=localPeople(street,state)[0];
  state.defeated.delete(pedestrian.id);
  state.defeated.add(replacement.id);
  assert.ok(localPeople(street,state).some(p=>p.id===pedestrian.id));
  assert.ok(!populationAt({...state,time:1}).some(p=>state.defeated.has(p.id)));
  state.defeated.clear();
  assert.equal(populationAt(state).length,everyone.length);
});

test('a full day keeps named commuters on walkable ground and visits staffed rooms',()=>{
  const residents=populationAt({time:0});
  const ids=new Set(residents.map(p=>p.id));
  assert.equal(ids.size,residents.length);
  assert.equal(new Set(residents.map(p=>p.name)).size,residents.length);
  const visitors=new Set(),destinations=new Set(),homes=new Set(),returned=new Set();
  let mostMoving=0,mostOutside=0;
  for(let minute=0;minute<1440;minute+=10){
    const people=populationAt({time:minute/60});
    const busy=new Set();
    let moving=0,outside=0;
    for(const p of people){
      assert.ok(ids.has(p.id));
      const streetSide=p.scene===street.id;
      assert.ok(canStand(streetSide?street:allRooms[p.scene],p.x,p.y),p.id+' in '+p.scene);
      if(streetSide){
        outside++;
        assert.ok(!p.atHome);
        if(p.moving)moving++;
      }else{
        busy.add(p.scene);
        if(p.atHome){
          homes.add(allRooms[p.scene].buildingId);
          returned.add(p.id);
        }
        if(rooms[p.scene]&&p.activity.startsWith('Visiting ')){
          destinations.add(p.scene);
          visitors.add(p.id);
        }
      }
    }
    for(const id of busy)assert.ok(localPeople(allRooms[id],{time:minute/60}).length<=3);
    mostMoving=Math.max(mostMoving,moving);
    mostOutside=Math.max(mostOutside,outside);
  }
  assert.ok(mostMoving>=40);
  assert.ok(mostOutside>=65&&mostOutside<=90,'street peak '+mostOutside);
  assert.ok(visitors.size>=12&&destinations.size>=12);
  assert.equal(returned.size,residents.filter(p=>!p.id.startsWith('rounds-')).length);
  for(const home of privateBuildings.filter(b=>b.type===1))assert.ok(homes.has(home.id));
  assert.ok(localPeople(street,{time:1}).length<localPeople(street,{time:12}).length/3);
});

test('the starting view stays open and the expanded districts have regular foot traffic',()=>{
  const [w,h]=cameraSize(street,1440,900,1);
  const [u,v]=project(...street.spawn,39);
  const west=new Set(),east=new Set();
  let peak=0;
  for(let minute=0;minute<1440;minute+=5){
    const outside=localPeople(street,{time:minute/60});
    let visible=0;
    for(const p of outside){
      const [x,y]=project(p.x,p.y,20);
      if(Math.abs(x-u)<w/2&&Math.abs(y-v)<h/2)visible++;
      if(!p.moving)continue;
      if(Math.hypot(p.x+65,p.y-16)<10)west.add(p.id);
      if(Math.hypot(p.x-103,p.y-17)<10)east.add(p.id);
    }
    peak=Math.max(peak,visible);
  }
  assert.ok(peak<=16,'Central Avenue peak '+peak);
  assert.ok(west.size>=3,'Orchard Green walkers');
  assert.ok(east.size>=3,'Harbor Point walkers');
});

test('following a commuter shows their own household, even with a full parlour',()=>{
  const person=(id,time)=>populationAt({time}).find(p=>p.id===id);
  for(const [id,name] of [['staff-gazette','Finn Park'],['local-168','Eli Ng'],['rounds-cafe','Rosa Abbott'],['guest-22','Sam Ghosh']]){
    assert.equal(person(id,6).name,name);
  }
  for(const [time,id] of [[6,'alder'],[7,'gazette'],[11,'court'],[21,'alder']]){
    const jin=person('local-16',time);
    assert.equal(jin.name,'Jin Haddad');
    assert.equal(jin.scene,id);
  }
  const sleepers=populationAt({time:1}).filter(p=>p.atHome);
  for(const p of sleepers){
    const visible=localPeople(allRooms[p.scene],{time:1,followId:p.id});
    assert.equal(visible[0].id,p.id);
    assert.ok(visible.length<=3);
  }
});

test('each building carries visible riders between every floor on the same clock',()=>{
  const buildings=street.buildings.concat(privateBuildings);
  const visited=new Set(),rides=new Set();
  for(let tick=0;tick<=120;tick++){
    const state={time:12+tick/75};
    for(const b of buildings){
      const lift=liftAt(b.id,state);
      assert.ok(lift.floor>=0&&lift.floor<=(b.private?1:2));
      assert.ok(lift.openness>=0&&lift.openness<=1);
      if(lift.moving)assert.equal(lift.openness,0);
      if(!lift.rider)continue;
      if(lift.moving)rides.add(b.id);
      for(const rider of lift.riders){
        const room=allRooms[rider.scene];
        assert.equal(room.buildingId,b.id);
        assert.equal(room.floor,Math.round(lift.floor));
        assert.deepEqual([rider.x,rider.y],room.lift.cabin);
        assert.equal(rider.lift.floor,lift.floor);
        assert.equal(liftAt(b.id,{...state,followId:rider.id}).rider.id,rider.id);
        visited.add(room.id);
      }
    }
  }
  assert.equal(rides.size,buildings.length);
  assert.equal(visited.size,Object.keys(allRooms).length);
});

test('workers board at the lobby and ride to their own upper floors',()=>{
  const commuters=new Set();
  for(let t=380;t<900;t+=2){
    const state={time:t/75};
    for(const p of populationAt(state)){
      if(!p.lift||!p.id.startsWith('staff-'))continue;
      const workplace=rooms[p.id.slice('staff-'.length)];
      if(p.lift.buildingId===workplace.buildingId&&p.lift.direction>0){
        assert.ok(liftAt(workplace.buildingId,state).riders.includes(p));
        commuters.add(workplace.id);
      }
    }
  }
  for(const room of Object.values(rooms)){
    if(room.floor&&room.buildingId!=='home')assert.ok(commuters.has(room.id),room.id);
  }
});

test('street activity reflects the selected hour, independent of the lighting override',()=>{
  const streetAt=clockTime=>localPeople(street,{time:14,clockTime});
  const nearby=(people,x,y,r)=>people.filter(p=>Math.abs(p.x-x)<r&&Math.abs(p.y-y)<r);
  assert.equal(streetAt(3).length,0);
  const dawn=streetAt(5);
  assert.ok(dawn.length>=4&&dawn.length<=8);
  assert.ok(dawn.every(p=>p.newspaper));
  assert.ok(dawn.filter(p=>p.moving).length>=3);
  const morning=streetAt(9);
  assert.ok(morning.filter(p=>p.moving).length>=40);
  assert.ok(morning.filter(p=>p.activity==='Walking to work').length>=12);
  assert.ok(nearby(morning,44,8,6).length>=3);
  assert.equal(localPeople(rooms.cafe,{time:9}).length,3);
  const midday=streetAt(13);
  assert.ok(midday.length>=40&&midday.length<=70);
  const lunch=nearby(midday,-16,18,8);
  assert.ok(lunch.filter(p=>p.activity==='Shopping at the market').length>=4);
  assert.ok(streetAt(18).filter(p=>p.activity==='Walking home').length>=10);
  const evening=streetAt(22);
  assert.ok(nearby(evening,59,-10,7).length>=2);
  assert.ok(nearby(evening,44,8,7).length>=2);
  for(const room of [rooms.cafe,rooms.cinema])assert.equal(localPeople(room,{time:22}).length,3);
  assert.equal(streetAt(3).length,0);
});

test('following a resident survives scrubbing time and changing the weather',()=>{
  const at=time=>populationAt({time,weather:'clear'}).map(p=>[p.id,p.name,p.scene,p.x,p.y,p.activity]);
  const noon=at(12);
  at(3);
  assert.deepEqual(at(12),noon);
  assert.deepEqual(at(36),noon);
  const rain=populationAt({time:12,weather:'rain'});
  assert.ok(rain.some(p=>p.scene===street.id&&p.umbrella));
  assert.ok(rain.filter(p=>p.scene!==street.id).every(p=>!p.umbrella));
  assert.ok(populationAt({time:12,weather:'clear'}).every(p=>!p.umbrella));
  assert.ok(localPeople(street,{time:12,season:'winter'}).every(p=>p.scarf));
  assert.ok(localPeople(street,{time:12,season:'summer'}).every(p=>!p.scarf));
});
