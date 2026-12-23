import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareDiningBlock,makeStops,placesForMap,distance,segment} from '../dist/baner-world.js';
import {prepareShrines} from '../dist/baner-shrines.js';
import {prepareSites} from '../dist/baner-sites.js';
import {createPaths} from '../dist/baner-path.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {workBarriers,createNeighborhood,routine,vendorOpen} from '../dist/baner-neighborhood.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);prepareSites(map);prepareShrines(map);
const works=workBarriers(map);
const paths=createPaths({...map,barriers:[...perimeter,...works.barriers]});
const stops=makeStops(map),places=placesForMap(map,stops),byId=id=>stops.find(p=>p.id===id);
function setup(){
  const s={stops,player:{x:-18,y:23.5},time:17.2,t:0,mode:'walk'};
  const messages=[];
  const world=createNeighborhood({s,paths,places:[...places],byId,message:label=>messages.push(label)},works);
  world.step(0);return {world,s,messages};
}
test('Amar visitors can reach three distinct signed work buildings, with one directory record each',()=>{
  setup();
  for(const id of ['bizbay','imperia','cpcb']){
    const office=byId(id);
    assert.ok(office,id);
    assert.match(office.address,/^BNR \d{4}$/);
    assert.equal(places.filter(place=>place.name===office.name).length,1);
    assert.equal(office.kind,'office');
    assert.ok(paths.canWalk(...office.approach));assert.ok(paths.route(stops[0].approach,office.approach).length);
    assert.ok(paths.route(office.approach,stops[0].approach).length);
  }
});
test('temporary works affect pedestrians and motors and retain routes past each end',()=>{
  assert.equal(works.zones.length,3);
  for(const zone of works.zones){
    const {a,b}=zone,x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
    assert.equal(works.blocked(x,y),true);
    assert.equal(paths.canWalk(x,y),false);
    const from=[a[0],a[1]-2],to=[b[0],b[1]+2];
    assert.ok(paths.canWalk(...from)&&paths.canWalk(...to));
    assert.ok(!paths.clear(from,to));
    const route=paths.route(from,to);
    assert.ok(route.length>1,zone.road);
    let at=from;
    for(const end of route){assert.ok(paths.clear(at,end),zone.road);at=end;}
    assert.ok(distance(at,to)<.1);
  }
});
test('commutes, dog walks and late carts run on city time including the midnight boundary',()=>{
  assert.equal(routine('office',8),'Arriving at work');
  assert.equal(routine('office',10),'At the office');
  assert.equal(routine('office',18),'Leaving work');
  assert.equal(routine('dog',17),'Walking the dog');
  assert.equal(vendorOpen(16,17,2),0);assert.ok(vendorOpen(17.1,17,2)>.4);
  assert.equal(vendorOpen(.25,17,2),1);
  assert.ok(vendorOpen(1.9,17,2)<.6);assert.equal(vendorOpen(2,17,2),0);
});
test('ten real pavement slots become residents, and invitations survive schedule and rain changes',()=>{
  const {s,world}=setup();
  assert.equal(s.reservedWalkers.size,10);
  assert.deepEqual(new Set(world.residents.map(p=>p.id)),s.reservedWalkers);
  const [person]=world.contacts(),place=byId('amar');
  assert.ok(world.invite(person,place));
  s.rain=true;s.time=23;
  for(let i=0;i<200&&!person.arrived;i++){s.t+=.1;world.step(.1);}
  assert.ok(person.arrived);assert.equal(person.hidden,false);
  const gap=distance([person.x,person.y],place.approach);
  assert.ok(gap>1.5&&gap<4,'Friends wait beside the door without standing on top of the player');
  assert.equal(world.near().label,'Meet Asha');
  assert.equal(s.meetup.person,person);world.cancelMeet();assert.equal(person.hidden,true);
});
test('the night truck can serve a player beside Amar Gate 2',()=>{
  const {world,s}=setup();
  s.time=21;s.player={x:23.4,y:37};world.step(.1);
  assert.equal(world.near()?.label,'Paneer roll');
  s.time=3;world.step(.1);assert.equal(world.near(),null);
});
test('each vending bay stays out of the road and has a reachable order point',()=>{
  const {world,s}=setup();
  const valid=createPaths({...map,barriers:[...perimeter,...works.barriers,...world.stalls]});
  assert.equal(world.stalls.length,4);
  for(const stall of world.stalls){
    assert.ok(!valid.canWalk(stall.x,stall.y),stall.name);
    for(const pt of stall.poly){
      assert.ok(paths.canWalk(...pt),stall.name);
      for(const r of map.roads){
        if(r.kind==='rail')continue;
        for(let i=1;i<r.poly.length;i++){
          const clearance=segment(...pt,r.poly[i-1],r.poly[i])[2]-r.width/2;
          if(clearance<0)assert.fail(stall.name+' overlaps '+r.id+' by '+(-clearance)+'m');
        }
      }
    }
    const {approach}=stall;
    assert.ok(valid.canWalk(...approach));
    assert.ok(valid.route(stops[0].approach,approach).length,stall.name);
    s.time=stall.start+.5;s.player={x:approach[0],y:approach[1]};world.step(.1);
    assert.equal(world.near()?.label,stall.item);
    s.time=stall.end+.5;world.step(.1);
    assert.notEqual(world.near()?.label,stall.item);
  }
});
test('a meetup in a shower does not leave a dog walker stuck after the weather clears',()=>{
  const {world,s}=setup();s.rain=true;world.step(.1);
  const p=world.contacts().find(x=>x.job==='dog');
  assert.ok(p.tookCover);
  assert.ok(world.invite(p,byId('amar')));
  assert.equal(p.tookCover,false);
  world.cancelMeet();s.rain=false;world.step(.1);
  assert.equal(p.sheltered,false);
  assert.ok(!p.hidden&&p.route.length>0);
});

test('office commuters continue from cover or a meetup without jumping back to the office door',()=>{
  const {world,s}=setup(),asha=world.contacts()[0];
  const advance=n=>{for(let i=0;i<n;i++){s.t+=.1;world.step(.1);}};
  const at=()=>[asha.x,asha.y];
  advance(64);s.rain=true;advance(90);
  assert.ok(asha.tookCover);
  const shelter=at();
  s.rain=false;advance(1);
  assert.ok(distance(at(),shelter)<.2,'jumped after a shower');
  assert.deepEqual(asha.target,asha.home);
  assert.ok(world.invite(asha,byId('amar')));
  advance(60);assert.ok(asha.arrived);
  const visit=at();
  world.cancelMeet();advance(1);
  assert.ok(distance(at(),visit)<.2,'jumped at goodbye');
  assert.deepEqual(asha.target,asha.home);
  advance(500);assert.ok(asha.hidden);
});
test('a dog walker heading home keeps that destination after a shower',()=>{
  const {world,s}=setup(),person=world.contacts().find(p=>p.job==='dog');
  const step=()=>{s.t+=.1;world.step(.1);};
  for(let i=0;i<1100&&person.target!==person.home;i++)step();
  assert.equal(person.target,person.home);
  s.rain=true;step();assert.ok(person.tookCover);
  s.rain=false;step();
  assert.equal(person.target,person.home);
});

test('every signed building and its tenants can be found by number without matching unrelated buildings',()=>{
  setup();
  const addresses=new Set(places.map(p=>p.address).filter(Boolean));
  assert.equal(addresses.size,16);
  for(const [key,address] of [[652379168,'BNR 9168'],[652379169,'BNR 9169'],[1389631779,'BNR 1779'],[359770248,'BNR 0248']]){
    const occupants=places.filter(p=>p.key===key);
    assert.ok(occupants.length);
    assert.ok(occupants.every(p=>p.address===address));
    assert.ok(!places.some(p=>p.key!==key&&p.address===address));
  }
});
