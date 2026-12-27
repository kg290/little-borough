import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {railFrames} from '../dist/baner-viaduct.js';
import {metroPiers} from '../dist/baner-roads.js';
import {createPaths} from '../dist/baner-path.js';
import {district,indexWorld,segment,prepareDiningBlock} from '../dist/baner-world.js';
import {camera,overheadOpacity} from '../dist/baner-camera.js';

test('aerial view opens a window on the lane, keeping distant spans and street views solid',()=>{
  for(const [w,h] of [[640,360],[330,720],[820,315]]){
    const cam=camera(0,0,w,h,1,0,Infinity,false,false,{aerial:true,distance:38,offset:0});
    const opacity=(right,forward)=>overheadOpacity(cam,cam.center+right*cam.focal/(38+forward),38+forward);
    assert.ok(opacity(0,0)<.15);
    assert.ok(opacity(4,13)<.15);
    assert.equal(opacity(0,45),1);
    assert.equal(opacity(13,0),1);
    assert.ok(opacity(0,18)<opacity(0,28));
    const chase=camera(0,0,w,h,1,0,Infinity,false,false,{distance:13,offset:0});
    assert.equal(overheadOpacity(chase,chase.center,13),1);
  }
});

test('metro supports leave the Baner and High Street driving lanes clear in both views',()=>{
  const map=JSON.parse(readFileSync('dist/baner.json'));
  prepareDiningBlock(map);
  const grid=indexWorld(map),paths=createPaths(map),region=district(map);
  const roads=map.roads.filter(r=>[239844585,250162145,345742744,327073033,276154595,327073035].includes(r.id));
  let checked=0,moved=0;
  for(const rail of map.roads.filter(r=>r.kind==='rail')){
    const piers=metroPiers(rail,grid,paths);
    assert.equal(metroPiers(rail),piers,'same footings in Overview and Chase');
    for(let i=1;i<piers.length;i++){
      const a=piers[i-1],b=piers[i];
      assert.ok(Math.hypot(a[0]-b[0],a[1]-b[1])<60,'no consecutive missing supports');
    }
    for(const [x,y,u=x,v=y] of piers){
      if(!region.contains(x,y))continue;
      const reach=Math.hypot(x-u,y-v);
      assert.ok(reach<=8.76);
      if(reach>.9)moved++;
      checked++;
      assert.ok(paths.canWalk(x,y),'no support inside a building');
      for(const road of roads)for(let i=1;i<road.poly.length;i++){
        const gap=segment(x,y,road.poly[i-1],road.poly[i])[2];
        assert.ok(gap>=road.width/2-.3,'pier at '+[x,y]+' in '+road.id);
      }
    }
  }
  assert.ok(checked>236&&moved>10,'preserve the elevated spans');
});

test('curved Metro spans meet across split ways at the full track width',()=>{
  const {roads}=JSON.parse(readFileSync('dist/baner.json'));
  const frames=railFrames(roads);
  const a=roads.find(r=>r.id===1481571372),b=roads.find(r=>r.id===1481571375);
  assert.equal(frames.get(a).at(-1),frames.get(b)[0]);
  let bends=0;
  for(const [r,line] of frames){
    assert.equal(r.kind,'rail');
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],dx=b.x-a.x,dy=b.y-a.y;
      const len=Math.hypot(dx,dy);
      if(len===0)continue;
      for(const p of [a,b]){
        const width=(p.v*dx-p.u*dy)/len;
        assert.ok(Math.abs(width-1)<1e-7,'Deck joint on '+r.id);
        if(Math.hypot(p.u,p.v)>1.0001)bends++;
      }
    }
  }
  assert.ok(bends>50);
});
