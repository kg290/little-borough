import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTraffic} from '../dist/baner-flow.js';
import {streetTemplate} from '../dist/baner-life.js';
import {prepareDiningBlock} from '../dist/baner-world.js';
import {overlap,trafficBody} from '../dist/baner-vehicles.js';

// Keep the complete survey in its original order. Vehicle shapes and driving
// styles are seeded by road index. Only sample the two affected approaches.
function rushHour(){
  const city=JSON.parse(readFileSync('dist/baner.json'));
  prepareDiningBlock(city);
  const south=city.roads.find(r=>r.id===473560019),west=city.roads.find(r=>r.id===250162145);
  const traffic=createTraffic(city.roads,streetTemplate,city.places);
  const bend=new Set(),transfers=new Set(),lastRoad=new Map();
  const hits={bend:new Map(),through:new Map(),turn:new Map()};
  const visible=(x,y)=>x>-105&&x<0&&y>15&&y<137;
  for(let tick=0;tick<=600;tick++){
    const t=tick/10,cars=[];
    traffic.begin(t,[],9,'realistic');
    for(const road of [south,west])traffic.draw(road,visible,(x,y,dx,dy,kind,id,m)=>{
      const {width,half}=trafficBody(kind,id);
      if(road===south&&y>120&&x>-62)bend.add(Math.sign(dx-dy));
      const from=lastRoad.get(id);
      if(from&&from!==road)transfers.add(from.id);
      lastRoad.set(id,road);
      for(const other of cars){
        if(road===west&&other.road===west)continue;
        const hit=overlap(x,y,dx,dy,width,half,other);
        if(!hit||hit.depth<.02)continue;
        const region=y>110?'bend':road===west&&!m.turn?'through':'turn';
        const key=id+' / '+other.id;
        if(hit.depth>(hits[region].get(key)?.depth||0))
          hits[region].set(key,{t,depth:hit.depth});
      }
      cars.push({road,id,x,y,dx,dy,width,half});
    });
  }
  return {bend,transfers,hits};
}

const {bend,transfers,hits}=rushHour();

test('opposing drivers keep clear on the right-angle bend south of Amar',()=>{
  assert.ok(bend.has(-1)&&bend.has(1),'both directions must use the bend');
  assert.deepEqual([...hits.bend],[]);
});

test('westbound traffic clears the junction before the next side-street driver merges',()=>{
  assert.ok(transfers.has(473560019),'a south-side driver must reach Baner Road');
  assert.deepEqual([...hits.through],[]);
});

test('turning vehicles keep clear of the opposing turn and their own queue',()=>{
  assert.ok(transfers.has(250162145),'a westbound driver must complete the turn');
  assert.deepEqual([...hits.turn],[]);
});
