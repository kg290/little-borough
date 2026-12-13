import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indexWorld,nearby,segment} from '../dist/baner-world.js';
import {camera} from '../dist/baner-camera.js';
import {landscape} from '../dist/baner-landscape.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
const grid=indexWorld(map);

function collect(x,y,zoom=1,index=grid,c={}){
  const cam=camera(x,y,620,349,zoom),marks=[];
  const atlas=nearby(index,{left:x-300,top:y-300,right:x+300,bottom:y+300});
  const add=(u,v,paint,world=false)=>marks.push({x:u,y:v,world,paint});
  const visible=(u,v)=>Math.hypot(u-x,v-y)<80;
  landscape(c,cam,{night:0,player:{x,y}},atlas,add,visible,index);
  return marks;
}

test('stable plantings across zooms leave the office, roads, footprints and pools clear',()=>{
  const box=(kind,x,y,w,h)=>({kind,poly:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});
  const index=indexWorld({areas:[box('wood',-80,-80,160,160),box('water',-30,-70,35,50)],
    roads:[{id:2,kind:'residential',poly:[[-100,-8],[100,-8]],width:6}],
    buildings:[box('yes',18,-60,33,34)]});
  const marks=z=>collect(0,0,z,index).map(({x,y})=>[x,y]);
  const planted=marks(1);
  assert.ok(planted.length>12);
  assert.deepEqual(marks(.85),planted);
  for(const [x,y] of planted){
    assert.ok(Math.abs(y+8)>3);
    assert.ok(x<18||x>51||y< -60||y> -26);
    assert.ok(x< -30||x>5||y< -70||y> -20);
    assert.ok(x< -37||x>45||y< -16||y>78);
  }
});

test('Moze tree rows and Murkute garden are populated, and the stadium has projected goal frames',()=>{
  const rows=map.areas.filter(a=>a.kind==='tree_row');
  const trees=collect(-334,-923).filter(p=>rows.some(({poly})=>poly.some((q,i)=>i&&segment(p.x,p.y,poly[i-1],q)[2]<.01)));
  assert.ok(trees.length>=6);
  assert.ok(collect(57,1021).filter(p=>!p.world).length>=8);
  const goals=collect(-1055,-835).filter(p=>p.world);
  assert.ok(goals.some(p=>p.y< -870)&&goals.some(p=>p.y> -800));
});

test('site screens follow mapped edges, with breaks for the road and no plants on site',()=>{
  const poly=[[20,-42],[68,-42],[68,34],[20,34]];
  const index=indexWorld({areas:[{id:4,kind:'construction',poly}],buildings:[],
    roads:[{id:3,kind:'residential',width:6,poly:[[0,12],[95,12]]}]});
  const points=[];
  const c={beginPath(){},lineTo:(x,y)=>points.push(x,y),closePath(){},fill(){}};
  const marks=collect(0,0,1,index,c);
  for(const p of marks){
    if(!p.world){
      assert.ok(p.x<20||p.x>68||p.y< -42||p.y>34);
      continue;
    }
    assert.ok(p.x===20||p.x===68||p.y===-42||p.y===34);
    assert.ok(Math.abs(p.y-12)>=5);
    p.paint();
  }
  assert.ok(points.length>0&&points.every(Number.isFinite));
});
