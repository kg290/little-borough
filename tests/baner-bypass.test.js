import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bypassHeight,onDeck,roadLevel,bypassPosition,bridgeEye} from '../dist/baner-bypass.js';
import {camera} from '../dist/baner-camera.js';
const {roads}=JSON.parse(readFileSync('dist/baner.json'));
const ramp=id=>roads.find(r=>r.id===id);

test('traffic on the two NH48 decks rises above the Baner Road underpass',()=>{
  for(const id of [52875676,52875679]){
    const road=ramp(id);
    const [[x,y],[a,b]]=road.poly;
    assert.ok(road.bridge);
    assert.ok(onDeck(road));
    for(const t of [0,.5,1]){
      const u=x+t*(a-x),v=y+t*(b-y);
      assert.ok(roadLevel(road,u,v)>6.98);
      assert.equal(roadLevel(ramp(944756615),u,v),0);
    }
  }
  assert.ok(!onDeck(ramp(944756615)));
  for(const id of [1484133384,1484133408,1494628498,1494628502]){
    const [l,h]=ramp(id).poly.map(p=>roadLevel(ramp(id),...p)).sort((a,b)=>a-b);
    assert.ok(l===0&&h>6.98);
  }
});

test('a taxi stays on the right level through the crossing, including on the ramps',()=>{
  const player={x:0,y:0,fx:.3391,fy:.94075},s={player,taxi:{phase:'drive'}};
  for(let t=-94;t<=196;t++){
    [player.x,player.y]=bypassPosition(t,7);
    assert.ok(Math.abs(bypassHeight(s)-Math.max(0,7*(1-Math.max(0,-t,t-102.05)/94)))<.02);
  }
  for(const t of [0,.25,.45,.6,.75,.9,1]){
    player.x=-692.5+71.1*t;player.y=-357.4+34*t;
    player.fx=.902;player.fy=.431;
    assert.equal(bypassHeight(s),0);
  }
});

test('a low lens can see under the span and a raised street view still picks the road',()=>{
  const p=bypassPosition(57,0);
  assert.ok(bridgeEye(...p,0)<5.8);
  assert.equal(bridgeEye(1,27,0),Infinity);
  const cam=camera(...p,640,360,1,7);
  const [u,v]=cam.project(...p,7);
  assert.ok(Math.abs(v-252)<.01);
  const q=cam.ground(u,v);
  assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<.01);
});
