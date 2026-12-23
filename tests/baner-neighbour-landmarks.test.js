import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {indexWorld,makeStops,placesForMap} from '../dist/baner-world.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {paintLandmark} from '../dist/baner-neighbour-landmarks.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
// Runtime allowances for the stilts and the upper floors.
map.buildings.find(b=>b.id===359935319).height=13.8;
map.buildings.find(b=>b.id===1389359455).height=23.7;
prepareFrontages(map,indexWorld(map),placesForMap(map,makeStops(map)));
const blocks=[359809155,359935319,359719207,359567649,359567713].map(id=>map.buildings.find(b=>b.id===id));
const entry=b=>b.frontages.find(p=>p.main);

function draw(b,p,scale=14,night=0){
  const w=Math.max(1,Math.round(p.span*scale)),h=Math.ceil(b.height*Math.max(5,scale));
  const names=[],tones=new Set(),panes=[];
  let hash=0;
  function bounds(x,y,a,d){
    assert.ok([x,y,a,d].every(Number.isInteger));
    assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,[b.id,p.edge,w,h,x,y,a,d].join('/'));
    hash=(Math.imul(hash,37)+x+y*53+a*733+d*1217)|0;
  }
  const g={
    fillRect(x,y,a,d){
      assert.equal(typeof this.fillStyle,'string');
      tones.add(this.fillStyle);
      bounds(x,y,a,d);
    },
    fillText(label,x,y,width){
      assert.ok([x,y,width].every(Number.isInteger));
      assert.ok(x>=0&&x<w&&y>=0&&y<h&&width>0&&width<=w);
      names.push(label);
    }
  };
  const m={night,street:scale>6,shadow:p.edge%2,window(x,y,a,d,tv){
    bounds(x,y,a,d);
    panes.push([x,y,a,d,tv]);
  }};
  assert.equal(paintLandmark(g,w,h,m,b,p),true);
  assert.ok(tones.size>0);
  return {hash,names,tones,panes};
}

test('the special renderer leaves other properties and registered tenants untouched',()=>{
  const b=blocks[0];
  assert.equal(paintLandmark(null,144,154,{}, {...b,id:17},entry(b)),false);
  assert.equal(paintLandmark(null,144,154,{},b,{...entry(b),shops:[{name:'X'}]}),false);
});

test('Dr Naidu Hospital has six continuous bands over the entrance and outward-opening panes on all sides',()=>{
  const b=map.buildings.find(b=>b.id===1389359455);
  for(const p of b.frontages){
    assert.equal(p.floors,7);
    const wall=draw(b,p,14,1);
    assert.deepEqual(wall.names,p.main?['DR NAIDU HOSPITAL']:[]);
    const rows=new Set(wall.panes.map(q=>q[1]));
    assert.equal(rows.size,6);
    for(const [,y,,h] of wall.panes)assert.ok(y+h<=(b.height-3.72)*14);
    assert.notDeepEqual(draw(b,p).tones,wall.tones);
    draw(b,p,.04);draw(b,p,5,.63);
  }
});

test('hotel, office and tower signs stay on the street side and keep the map names',()=>{
  for(const b of blocks){
    for(const p of b.frontages){
      const wall=draw(b,p);
      assert.equal(wall.names.join(' '),p.main?b.name.toUpperCase():'',b.name);
      assert.ok(wall.tones.size>=10);
      assert.deepEqual(draw(b,p),wall);
      draw(b,p,.04);
      draw(b,p,5,1);
      draw(b,p,9,.5);
    }
  }
});

test('each property has its own elevation and independent night lighting',()=>{
  const hashes=new Set();
  for(const b of blocks){
    const p=entry(b),day=draw(b,p),night=draw(b,p,14,1);
    assert.notDeepEqual(day.tones,night.tones);
    assert.ok(night.panes.length>0,b.name);
    for(const [,y,,height] of night.panes)
      assert.ok(y+height<=Math.round((b.height-3.4)*14),b.name+' entrance');
    assert.notEqual(day.hash,draw(b,{...p,door:.35}).hash);
    hashes.add(day.hash);
  }
  assert.equal(hashes.size,blocks.length);
});

test('both Orchid Towers share their finishes and respect the existing home approach',()=>{
  const [a,b]=blocks.slice(-2);
  const east=entry(b);
  assert.ok(east.door>.7);
  assert.notEqual(draw(b,east).hash,draw(b,{...east,door:.5}).hash);
  const one=draw(a,a.frontages[0]),two=draw(b,east);
  const shared=[...one.tones].filter(t=>two.tones.has(t));
  assert.ok(shared.length>=12);
  assert.notEqual(one.hash,two.hash);
});
