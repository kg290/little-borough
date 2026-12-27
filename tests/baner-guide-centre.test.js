import assert from 'node:assert/strict';
import test from 'node:test';
import {guideSnapshot} from '../scripts/baner-guide-snapshot.mjs';
import {availability,puneNow,searchGuide,walks} from '../dist/baner-guide.js';
import {publicWay,segment} from '../dist/baner-world.js';
import {roadExtent} from '../dist/baner-amar.js';

const {guide,map,paths}=guideSnapshot();
const {all,byId,buildings}=guide;
const core=all.filter(p=>p.radius<=300);
const amar=byId.get('w359567759');

test('every core route arrives on walkable ground clear of traffic and walls',()=>{
  const roads=map.roads.filter(r=>publicWay(r)&&!['path','footway','cycleway','pedestrian','steps'].includes(r.kind)
    &&r.poly.some(([x,y])=>Math.hypot(x,y)<700));
  const failures=[];
  for(const p of core){
    const [x,y]=p.approach;
    const road=roads.find(r=>r.poly.some((b,i)=>{
      if(!i)return false;
      const a=r.poly[i-1],side=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
      return segment(x,y,a,b)[2]<roadExtent(r,y,side);
    }));
    if(road)failures.push(p.name+' on '+road.id);
    assert.ok(paths.canWalk(x,y),p.name);
    for(const {id,approach:start} of amar.gates){
      if(x===start[0]&&y===start[1])continue;
      const route=paths.route(start,p.approach);
      if(!route?.length||!route.every((q,i)=>paths.clear(i?route[i-1]:start,q)))
        failures.push(p.name+' obstructed from '+id);
      else assert.deepEqual(route.at(-1),p.approach,p.name);
    }
    if(!p.deliveryOnly&&!p.temporarilyClosed)assert.equal(guide.near(p.approach,p),p);
  }
  assert.deepEqual(failures,[]);
});

test('building aliases surface exactly the tenants within the selected radius',()=>{
  const options={time:puneNow(Date.parse('2026-12-21T06:30Z')),start:amar.approach,routes:walks(paths),radius:300};
  for(const [q,id] of [['45 Baner Street','w1389330294'],['Tremont Greystone','w1462856902'],
    ['Sanskriti Aspirations','front-aspirations'],['Biz Bay','w359770208'],['Krishna Avenue','local-krishna-avenue']]){
    const building=byId.get(id);
    const matches=searchGuide(all,{...options,q});
    const expected=core.filter(p=>p.key===building.key);
    assert.ok(expected.length>1,q);
    assert.deepEqual(matches.map(r=>r.p.id).sort(),expected.map(p=>p.id).sort(),q);
  }
});

test('tenants share their building and its approaches, without absorbing nearby kiosks',()=>{
  for(const [id,complex] of [
    ['local-netsurf-emirus','Emirus'],['local-restorya-balewadi','Krishna Avenue'],
    ['local-pyramid-lifestyle','Pyramid Axis'],['n13920500444','Greystone'],
    ['local-bob-atm-unecha','Unecha Estate']
  ]){
    const p=byId.get(id);
    assert.equal(p.building,complex,id);
    assert.ok(buildings.get(p.key).includes(p));
    assert.equal(p.entrance,true,id);
  }
  assert.deepEqual(byId.get('local-syngenta-foundation').gates,amar.gates);
  assert.equal(byId.get('front-crosswindssociety').gates[0].id,'society');
  assert.equal(byId.get('front-drnaiduhospital').key,1389359455);
  assert.equal(byId.get('ov-8b62ed70-da3d-4c7e-b139-c3da2e29b38d').key,359935310);
  assert.deepEqual(byId.get('local-cafe-natural').approach,[-22,-99]);
  for(const id of ['ir-kxxba582ag','ir-ay5vctbc7j','local-cafe-natural'])
    assert.equal(byId.get(id).key,undefined,id);
  assert.equal(byId.get('ov-77f44f5b-9a4b-4b7a-8d2f-8c81cbc22871').key,undefined); // between Exoria and Modi Square
  assert.deepEqual(byId.get('local-nxg-labs').approach,byId.get('local-nxg-labs').pos);
  const commercial=buildings.get(903804456556);
  assert.deepEqual(commercial.map(p=>p.name).sort(),['Auto Casaa','Vivero International Pre-school & Child Care']);
  assert.ok(commercial.every(p=>p.building==='Chinar CHS'&&!p.entrance));
});

test('former names resolve once, separate services retain separate identities',()=>{
  assert.equal(byId.get('ov-990444a0-d865-4d65-94b9-dee64c3373b3'),byId.get('w359809155'));
  assert.equal(byId.get('ov-5bdb6fda-bd4b-4c81-963a-2f0bae7e87cb'),undefined);
  assert.equal(byId.get('front-anurawellness'),guide.forSpot({name:'Elvis Spa'}));
  assert.equal(byId.get('front-anurawellness').kind,'spa');
  assert.equal(byId.get('ov-b3f60a2c-4cbf-4a8f-aae7-01a4431a3f6f'),guide.forSpot({name:'Auto Casa'}));
  assert.equal(guide.forSpot({name:'Bi-Max Implants & Dentistry'}).name,'Blanc Dentistry');
  assert.equal(byId.get('n6116153824').name,'IndusInd Bank ATM');
  assert.equal(byId.get('n6116153825').name,'IndusInd Bank');
  assert.equal(byId.get('n13706671673').kind,'car_wash');
});

test('local branch schedules keep weekend differences in Pune time',()=>{
  const open=(id,when)=>availability(byId.get(id),puneNow(Date.parse(when+'+05:30'))).open;
  assert.equal(open('n13418325180','2026-12-19T11:00'),true);
  assert.equal(open('n13418325180','2026-12-26T11:00'),false);
  assert.equal(open('n13706671673','2026-12-26T20:00'),false);
  assert.equal(open('n13706671673','2026-12-27T20:00'),true);
  assert.equal(open('n10278685997','2026-12-27T20:15'),true);
  assert.equal(open('ov-d7790111-84fa-43c2-9015-7c47b6243def','2026-12-27T15:30'),false);
});
