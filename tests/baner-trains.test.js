import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {camera} from '../dist/baner-camera.js';
import {createTrains} from '../dist/baner-trains.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
function frame(render,cam,t,night=0,reduced=false){
  const log=[],queue=[];
  const c={beginPath(){},closePath(){},fill(){log.push(this.fillStyle);},
    lineTo(x,y){assert.ok(Number.isFinite(x+y));log.push(x,y);}};
  render(c,cam,{t,night,reduced},queue);
  for(const item of queue){
    assert.ok(item.depth>0&&Number.isFinite(item.depth));
    item.draw();
  }
  return log;
}

test('both linked rail directions brake and dwell at every mapped platform',()=>{
  const rails=map.roads.filter(r=>r.kind==='rail');
  for(const name of new Set(rails.map(r=>r.name))){
    const roads=rails.filter(r=>r.name===name).reverse();
    const nodes=new Set(roads.flatMap(r=>r.poly.map(String)));
    const platforms=map.places.filter(p=>p.kind==='stop'&&nodes.has(String([p.x,p.y])));
    assert.equal(platforms.length,7);
    assert.ok(platforms.some(p=>p.name==='Baner Gaon'));
    assert.ok(platforms.some(p=>p.name==='Baner Pashan Link Road'));
    const trains=createTrains({roads,places:platforms});
    for(const p of platforms){
      const cam=camera(p.x-60,p.y+13,620,349,1);
      let stable=0,dwell=0,last='',moved=false;
      for(let t=0;t<60;t++){
        const pose=frame(trains,cam,t).join(',');
        if(pose&&last&&pose!==last)moved=true;
        stable=pose&&pose===last?stable+1:0;
        dwell=Math.max(dwell,stable);
        last=pose;
      }
      assert.ok(moved&&dwell>=3,p.name+' on '+name);
    }
  }
});

test('the High Street service has pink panels, illuminated windows and a stable reduced-motion pose',()=>{
  const trains=createTrains(map),cam=camera(290,-390,620,349,1);
  const day=frame(trains,cam,0),night=frame(trains,cam,0,1);
  assert.ok(day.includes('#dc327b'));
  assert.notDeepEqual(day,night);
  assert.deepEqual(frame(trains,cam,9,0,true),frame(trains,cam,50,0,true));
  assert.deepEqual(frame(trains,camera(1,27,620,349,1),0),[]);
  assert.deepEqual(frame(createTrains({roads:[],places:[]}),cam,0),[]);
});

test('three four-door coaches pass the platform with a repeating miniature headway',()=>{
  const roads=map.roads.filter(r=>r.kind==='rail'&&r.name.includes('Pink Line'));
  const trains=createTrains({roads,places:map.places});
  const cam=camera(265,-363,620,349,1);
  const first=frame(trains,cam,0);
  assert.equal(first.filter(ink=>ink==='#dc327b').length,3*4);
  assert.deepEqual(first,frame(trains,cam,43));
  assert.notDeepEqual(first,frame(trains,cam,2));
});
