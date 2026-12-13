import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {infill,infillDistrict} from '../scripts/baner-infill.mjs';
import {createPaths} from '../dist/baner-path.js';

const box=(x,y,w=16,h=16)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const roof=box(1100,750),height=()=>[9,.9];
const map={
  boundary:box(-1500,-1500,3000,3000),areas:[],buildings:[],trees:[],places:[],
  roads:[{kind:'residential',width:6,poly:[[900,790],[1600,790]]}]
};
const fill=(patch={},sample=height,pins=[])=>infill({...map,...patch},[roof],sample,pins);

test('infill needs independent height and presence evidence on the footprint',()=>{
  const [building]=fill();
  assert.ok(Number.isSafeInteger(building.id)&&building.id>5e10);
  assert.equal(building.height,9);
  assert.equal(building.kind,'yes');
  assert.equal(building.name,'');
  assert.equal(building.inferred,true);
  assert.equal(building.x,1108);assert.equal(building.y,758);
  for(const sample of [()=>[-99,-99],()=>[9,.5],()=>[0,.9],()=>[145,.99],x=>x%4?[8,.46]:[8,.92]]){
    assert.deepEqual(fill({},sample),[]);
  }
});

test('overlap, enclosure, edge crossing and setback all protect the mapped building',()=>{
  for(const poly of [roof,box(1105,755,4,4),box(1050,700,100,100),box(1090,756,50,2),box(1117,750)]){
    assert.deepEqual(fill({buildings:[{poly}]}),[]);
  }
  assert.equal(fill({buildings:[{poly:box(1120,750)}]}).length,1);
});

test('even an unlabelled private road, railway, stream or a remote park takes priority',()=>{
  for(const [kind,width,y] of [['residential',6,747],['primary',9,744],['footway',2,749],['rail',3.6,745]]){
    const r={kind,width,access:'private',poly:[[1000,y],[1200,y]]};
    assert.deepEqual(fill({roads:[r]}),[],kind);
  }
  for(const kind of ['river','stream','water','garden','grass','park','wood','pitch','construction','playground','swimming_pool']){
    const poly=kind==='river'||kind==='stream'?[[900,747],[1200,747]]:box(950,600,410,410);
    assert.deepEqual(fill({areas:[{kind,poly}]}),[],kind);
  }
  // A river is an open centreline. Closing a bend would erase an entire block.
  const river={kind:'river',poly:[[850,600],[1400,600],[1120,960]]};
  assert.equal(fill({areas:[river]}).length,1);
});

test('preserve authored blocks, entrances, trees, stops and the complete play boundary',()=>{
  assert.equal(infill(map,[box(720,398)],height).length,0);
  assert.equal(infill(map,[box(1490,750)],height).length,0);
  assert.deepEqual(fill({trees:[[1102,753,1]]}),[]);
  assert.deepEqual(fill({places:[{kind:'bus_stop',x:1099,y:758}]}),[]);
  assert.deepEqual(fill({},height,[[1118,754]]),[]);
});

test('the same roof keeps its ID across input order, rotation, winding and rebuilds',()=>{
  const next=box(1180,750),rotated=roof.slice(1).concat([roof[0]]).reverse();
  const result=infill(map,[roof,next],height);
  assert.equal(result.length,2);
  assert.deepEqual(infill(map,[next,rotated,roof],height),result);
  assert.deepEqual(infill({...map,buildings:result},[roof,next],height),result);
  assert.equal(infill(map,[roof,box(1103,750)],height).length,1);
});

test('reject malformed, thin, self-intersecting and uncorroborated structures',()=>{
  const broken=[[],[[1100,750]],[[1100,750],null,[1116,766],[1116,750]],box(1100,740,1,35),box(1100,740,5,6),
    roof.map(([x,y])=>[x,y,0]),roof.map(([x,y])=>[String(x),y]),
    [[1100,740],[1118,768],[1100,768],[1120,740]],box(NaN,750)];
  assert.deepEqual(infill(map,broken,height),[]);
});

test('keep stronger evidence when adjacent detections disagree',()=>{
  const next=box(1117,750,20),left=x=>[7,x<2918?.56:.47];
  const [original]=infill(map,[roof],left);
  assert.ok(original);
  assert.equal(infill(map,[next],left).length,1);
  assert.deepEqual(infill(map,[next,roof],left),[original]);
});

test('packaged roofs still clear the latest streets and authored entrances and recover old saves',()=>{
  const data=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const added=data.buildings.filter(b=>b.inferred);
  assert.ok(added.length);
  assert.match(data.source,/Microsoft Global ML Building Footprints/);
  // Replay geometry checks offline. Independent raster coverage is tested above.
  const checked=infillDistrict(data,added.map(b=>b.poly),height);
  assert.deepEqual(checked.map(b=>b.id),added.map(b=>b.id).sort((a,b)=>a-b));
  const old=createPaths({...data,buildings:data.buildings.filter(b=>!b.inferred)}),current=createPaths(data);
  for(const {x,y,id} of added){
    assert.ok(old.canWalk(x,y),id);
    const saved=current.restore([x,y]);
    assert.ok(saved&&current.canWalk(...saved),id);
  }
  for(const road of data.roads)for(let i=1;i<road.poly.length;i++){
    const a=road.poly[i-1],b=road.poly[i];
    if(old.clear(a,b))assert.ok(current.clear(a,b),road.id);
  }
});
