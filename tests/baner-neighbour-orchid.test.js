import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStops,prepareDiningBlock,segment,iso} from '../dist/baner-world.js';
import {camera,viewTurn,setBearing} from '../dist/baner-camera.js';
import {createPaths} from '../dist/baner-path.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {orchidGround,orchidWalls,paintOrchid} from '../dist/baner-neighbour-orchid.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
prepareDiningBlock(map);
const site=map.areas.find(a=>a.id===1467687769).poly;
const roads=map.roads.filter(r=>[1181949509,1183669006].includes(r.id));
function onPlot(x,y){
  // The pool, club and approach occupy the strip between the southern
  // gate and the next apartment. It extends beyond the mapped parcel.
  if(x>=238&&x<=286&&y>=2.75&&y<=21)return;
  for(const [i,[u,v]] of site.entries()){
    const [a,b]=site[(i+1)%site.length];
    assert.ok((a-u)*(y-v)-(b-v)*(x-u)<.001,'outside society '+[x,y]);
  }
}
test('Orchid service lanes, pedestrian gate and apartment lobby stay accessible',()=>{
  for(const [[x,y],[u,v]] of orchidWalls)for(let i=0;i<=100;i++){
    const a=x+(u-x)*i/100,b=y+(v-y)*i/100;
    onPlot(a,b);
    for(const road of roads)for(let j=1;j<road.poly.length;j++){
      const d=segment(a,b,road.poly[j-1],road.poly[j])[2];
      assert.ok(d>=road.width/2+.38,'lane pinched at '+[a,b,d]);
    }
  }
  const paths=createPaths({...map,barriers:perimeter});
  const stops=makeStops(map),gate=stops.find(s=>s.id==='orchid').approach;
  const start=stops.find(s=>s.id==='amar').approach;
  assert.deepEqual(gate,[271,9]);
  for(const point of [[245,11],[256,12],[253,-23],[274,4]])assert.ok(!paths.canWalk(...point),point.join(','));
  for(const point of [gate,[271,4.84],[271,.7],[271,-1.9],[279.8,5.45],[247,-14],[257.5,-78],[282,-61],
    [278,-59],[249.2,15],[259,17],[265,11],[276,12]]){
    assert.ok(paths.canWalk(...point),point.join(','));
    assert.deepEqual(paths.route(start,point)?.at(-1),point);
  }
  for(const road of roads)for(let j=1;j<road.poly.length;j++){
    const [x,y]=road.poly[j-1],[u,v]=road.poly[j];
    for(let i=0;i<=80;i++)assert.ok(paths.canWalk(x+(u-x)*i/80,y+(v-y)*i/80),road.id);
  }
});

function context(){
  const finite=(...args)=>assert.ok(args.every(x=>Number.isFinite(x)&&Math.abs(x)<60000));
  return new Proxy({canvas:{width:1024,height:720},globalAlpha:1,moveTo:finite,lineTo:finite,
    fillRect:finite,translate:finite,transform:finite,createRadialGradient:()=>({addColorStop(){}})},
    {get:(o,k)=>o[k]??(()=>{})});
}
test('Orchid paving and props stay on the residential plot and south approach',()=>{
  const c=context();
  orchidGround(c,()=>assert.fail('out of view'),{left:0,right:120,top:-64,bottom:64});
  orchidGround(c,(x,y)=>{onPlot(x,y);return [x,y];},{left:225,right:305,top:-115,bottom:14});
  let anchors=0;
  const add=(x,y)=>{onPlot(x,y);anchors++;};
  add.vehicle=add;
  paintOrchid(c,iso,{player:{x:271,y:9},night:0},add,()=>false);
  assert.equal(anchors,0);
  paintOrchid(c,iso,{player:{x:271,y:9},night:0},add,()=>true);
  assert.ok(anchors>40);
});

test('rotating and crossing the Orchid gate leaves both headers and the security booth in view',t=>{
  const before=viewTurn;
  t.after(()=>setBearing(before));
  const c=context(),labels=new Set();
  c.fillText=text=>labels.add(text);
  for(const [x,y] of [[271,9],[275,18],[279.8,5.5],[281,-43],[258,-79],[254,18],[249.2,9]]){
    for(let i=0;i<8;i++){
      setBearing(i);
      const cam=camera(x,y,850,510,1.5),s={player:{x,y},night:i%2,screen:cam.project(x,y),t:42};
      const p=(a,b,z)=>{if(a!==x||b!==y)onPlot(a,b);return cam.project(a,b,z);};
      const add=(a,b,draw,world)=>{if(world)draw();};
      add.vehicle=()=>{};
      paintOrchid(c,p,s,add,()=>true);
    }
  }
  for(const sign of ['ORCHID TOWERS','SECURITY','CLUB HOUSE'])assert.ok(labels.has(sign),sign);
});
