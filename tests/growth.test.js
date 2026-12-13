import test from 'node:test';
import assert from 'node:assert/strict';
import {growthProgress,growthFeatures,growthLayers} from '../dist/growth.js';
import {street} from '../dist/street-art.js';
import {sideDoors} from '../dist/apartments.js';
import {canStand,findFeature,project,routeTo} from '../dist/world.js';
import {seasons} from '../dist/seasons.js';

test('work follows the simulation clock, blooms finish on day four and persist',()=>{
  assert.deepEqual(growthProgress({time:15,clockTime:3}),{day:1,step:0,working:false});
  assert.deepEqual(growthProgress({day:2,time:22,clockTime:9}),{day:2,step:5,working:true});
  assert.deepEqual(growthProgress({day:3,time:23.99}),{day:3,step:11,working:false});
  for(const day of [4,5,365]){
    assert.deepEqual(growthProgress({day,time:0}),{day:4,step:12,working:false});
    assert.deepEqual(growthFeatures({day,time:15}),growthFeatures({day:4,time:15}));
  }
});

test('each day keeps the notices and entrances distinct and reachable from spawn',()=>{
  const start={x:street.spawn[0],y:street.spawn[1]};
  const doors=street.features.concat(sideDoors);
  const entrances=doors.filter(f=>f.target==='alder'||f.target==='yard-30');
  assert.equal(entrances.length,2);
  const texts=new Set();
  for(let day=1;day<=4;day++){
    const notes=growthFeatures({day});
    assert.equal(notes.length,3);
    for(const note of notes){
      assert.equal(note.action,'inspect');
      assert.ok(!texts.has(note.text));texts.add(note.text);
    }
    for(const f of entrances.concat(notes)){
      assert.ok(canStand(street,f.x,f.y),f.id);
      assert.ok(routeTo(street,start,[f.x,f.y]),f.id);
      assert.equal(findFeature(street,{x:f.x,y:f.y,fx:0,fy:-1},doors.concat(notes)).id,f.id);
    }
  }
});

test('every managed plant palette paints every growth step and season',t=>{
  // Exercise the actual cached pixel painters in Node without a graphics dependency.
  // Using the projected y-coordinate as a flower colour used to fail at first bud.
  let drawn=0;
  const g={save(){},restore(){},translate(){},fillRect(x,y,w,h){
    if(!Number.isFinite(x+y+w+h)||!this.fillStyle)assert.fail('invalid pixel');
  },drawImage(image,x,y){
    if(!image.width||!image.height||!Number.isFinite(x+y))assert.fail('invalid layer');
    drawn++;
  }};
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>g})};
  t.after(()=>{if(previous===undefined)delete globalThis.document;else globalThis.document=previous;});
  const plants=street.props.filter(o=>['gardenBed','planter'].includes(o.kind)&&o.x>=street.bounds[0]);
  assert.ok(plants.length>30);
  for(const season of seasons)for(let step=0;step<=12;step++){
    const state={day:1+Math.floor(step/4),time:step%4*6+2,t:1.1,season};
    assert.equal(growthProgress(state).step,step);
    const layers=growthLayers(state);drawn=0;
    assert.equal(layers.length,plants.length+2);
    for(const layer of layers){
      assert.ok(Number.isFinite(layer.depth));layer.draw(g,project);
    }
    assert.equal(drawn,layers.length,season+' step '+step);
  }
});
