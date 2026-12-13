import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCombat} from '../dist/combat.js';
import {combatLayers,effectLifetime} from '../dist/combat-art.js';

const scene={id:'court',bounds:[0,0,10,10],solids:[]};
const player=()=>({t:0,scene:'court',player:{x:4,y:4,fx:1,fy:0}});
const resident=(id,x,y)=>({id,x,y,scene:'court',depth:x+y});
const near=resident('near',5,4),behind=resident('behind',3,4);
const ids=id=>['near','behind'].includes(id);

test('choose a single nearby resident, face them and respect walls, scenes and lifts',()=>{
  const s=player(),c=createCombat(s);
  const wall={...scene,solids:[[4.3,3,4.45,5]]};
  assert.equal(c.target(scene,[behind,near]),near);
  assert.equal(c.target(wall,[near]),null);
  assert.equal(c.target(scene,[{...near,lift:{}},{...near,scene:'shop'},resident('far',8,8)]),null);
  assert.equal(c.attack('punch',wall,[near,behind]).target,behind);
  assert.deepEqual([s.player.fx,s.player.fy],[-1,0]);
  assert.equal(c.health(near),3);
  assert.equal(c.health(behind),2);
});

test('misses animate, attacks have a shared cooldown, effects expire and deaths persist',()=>{
  const s=player(),c=createCombat(s);
  assert.equal(c.attack('knife',scene,[]).target,null);
  assert.equal(c.attack('punch',scene,[near]),null);
  s.t=1;
  assert.equal(c.attack('knife',scene,[near]).dead,false);
  assert.equal(c.health(near),1);
  assert.equal(c.attack('knife',scene,[near]),null);
  s.t=2;
  const hit=c.attack('punch',scene,[near]);
  assert.ok(hit.dead&&s.defeated.has('near'));
  assert.equal(c.target(scene,[near]),null);
  assert.ok(combatLayers(s,[],c.events).length>0);
  assert.equal(combatLayers({...s,camera:{}},[],c.events).length,0);
  s.t+=2;
  assert.equal(combatLayers({...s,blood:false},[],c.events).length,0);
  s.t+=effectLifetime;
  assert.equal(c.events.length,0);
  assert.ok(s.defeated.has('near'));
  const next=createCombat(player());
  next.restore(c.snapshot(),ids);
  assert.equal(next.health(near),0);
  next.reset();
  assert.equal(next.health(near),3);
  assert.equal(c.health(near),0);
});

test('all punches can be lethal, restores keep partial health and ignore unknown IDs',()=>{
  const s=player(),c=createCombat(s);
  for(s.t=0;s.t<3;s.t++)c.attack('punch',scene,[behind]);
  c.attack('punch',scene,[near]);
  const data=JSON.parse(JSON.stringify(c.snapshot()));
  data.defeated.push('no-longer-present');
  data.wounds.push(['bogus',-2],['behind',1],null,['near',30]);
  const copy=player(),d=createCombat(copy);
  d.restore(data,ids);
  assert.deepEqual([...copy.defeated],['behind']);
  assert.equal(d.health(near),2);
  d.restore({},ids);
  assert.equal(d.health(near),3);
  assert.equal(copy.defeated.size,0);
});

test('no attacks while on a bicycle, seated, paused, on a lift or using invalid controls',()=>{
  const s=player(),c=createCombat(s);
  for(const key of ['riding','seat','paused','lift']){
    s[key]=true;assert.equal(c.attack('punch',scene,[near]),null);s[key]=false;
  }
  assert.equal(c.attack('other',scene,[near]),null);
  assert.equal(c.events.length,0);
  assert.equal(c.health(near),3);
});
