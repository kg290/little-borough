import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStops,placesForMap,rides} from '../dist/baner-world.js';
import {drawPerson} from '../dist/baner-people.js';
import {enterRoom} from '../dist/baner-rooms.js';
import {rooms} from '../dist/rooms.js';
import {routeTo} from '../dist/world.js';

const map=JSON.parse(readFileSync('dist/baner.json')),stops=makeStops(map);
const tiffins=stops.find(p=>p.id==='misal');
function visit(feature,upstairs=false,stop=tiffins){
  const room=enterRoom(stop),scene=rooms[upstairs?'cafeUpper':'cafe'];
  if(upstairs)room.nextFloor();
  let [x,y]=upstairs?scene.liftLanding:scene.spawn;
  const f=scene.features.find(f=>f.id===feature);
  for(const [u,v] of routeTo(scene,{x,y},[f.x,f.y])){
    const d=Math.hypot(u-x,v-y),n=Math.ceil(d/.22);
    for(let i=0;i<n;i++)room.tick(d/n/3.1,u-x,v-y);
    x=u;y=v;
  }
  return room;
}

test('the saved breakfast route still reaches Nisarg Misal, its tea boiler and both menus',()=>{
  assert.deepEqual(rides.find(r=>r.name==='Baner breakfast').ids,['amar','misal','chai']);
  assert.equal(tiffins.name,'Nisarg Misal');
  const entry=enterRoom(tiffins);
  assert.equal(entry.interact(),'exit');
  assert.match(entry.nextFloor(),/Dining room/);
  assert.match(entry.nextFloor(),/Terrace/);
  assert.match(entry.nextFloor(),/Counter/);
  const valve=visit('espresso-steam');
  assert.match(valve.prompt,/tea boiler/i);
  assert.match(valve.interact(),/On$/);assert.match(valve.interact(),/Off$/);
  assert.match(visit('cake').interact(),/filter coffee/i);
  assert.match(visit('coffee').interact(),/misal pav.*vada pav.*chai/i);
  assert.match(visit('luncheon-list',true).interact(),/misal.*masala taak/i);
  assert.match(visit('wall-seat').interact(),/Seated · Nisarg Misal/);
  const other=stops.find(p=>p.id==='coffee');
  assert.match(visit('coffee',false,other).interact(),/pour-over/);
  assert.match(visit('cake',false,other).prompt,/pastry/i);
});

test('Indore poha stays in a held bowl while the spoon makes two trips to the mouth',t=>{
  const stall=placesForMap(map,stops).find(p=>p.name==='A Taste of Indore');
  assert.deepEqual(stall.food,['Try poha','poha']);
  const previous=globalThis.document;
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
  globalThis.document={createElement(){
    const pixels=[];
    const ctx={translate(){},fillRect(x,y,w,h){
      assert.ok(x>=-22&&x+w<=22&&y>=-54&&y+h<=6);
      pixels.push([x,y,w,h,this.fillStyle]);
    }};
    return {pixels,getContext:()=>ctx};
  }};
  function pose(time,options={}){
    let sprite;
    const ctx={save(){},restore(){},translate(){},scale(){},drawImage(image){sprite=image;}};
    drawPerson(ctx,[0,0],{t:time,tasting:{kind:stall.food[1],start:1},...options});
    return sprite;
  }
  const scoop=pose(1),bite=pose(1.75);
  const bowl=frame=>frame.pixels.filter(p=>p[4]==='#92a6ac');
  const flakes=frame=>frame.pixels.filter(p=>p[4]==='#ffdb51');
  assert.ok(bowl(scoop).length&&flakes(scoop).length);
  assert.deepEqual(bowl(scoop),bowl(bite));
  assert.ok(Math.min(...flakes(bite).map(p=>p[1]))<Math.min(...flakes(scoop).map(p=>p[1])));
  assert.equal(scoop,pose(2.5));assert.equal(bite,pose(3.25));
  assert.equal(pose(1,{reduced:true}),pose(1.75,{reduced:true}));
  assert.equal(pose(1,{moving:true}),pose(1,{moving:true,tasting:null}));
});

test('tapping the tea boiler reaches its valve, with animated and reduced-motion steam',t=>{
  const previous=globalThis.document,labels=[],handles=[],steam=[];
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
  function canvas(main=false){
    const view={getBoundingClientRect:()=>({width:1040,height:620})};
    const ctx=new Proxy({
      canvas:view,globalAlpha:1,
      createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
      // Keep the stock furniture layers out of this custom counter hit test.
      getImageData(x,y,w,h){const data=new Uint8ClampedArray(w*h*4);data[3]=255;return {data};},
      fillText(text){if(main)labels.push(text);},
      fillRect(x,y){
        if(main&&this.fillStyle==='#392d26')handles.push([x,y]);
        if(main&&this.fillStyle==='#fffae2aa')steam.push([x,y]);
      }
    },{get:(o,k)=>o[k]??(()=>{})});
    view.getContext=()=>ctx;
    return view;
  }
  globalThis.document={createElement:()=>canvas()};
  const screen=canvas(true),room=enterRoom(tiffins);
  function paint(t,reduced=false){
    steam.length=0;
    room.draw(screen,{time:12,night:0,t,reduced});
    return steam.slice();
  }
  assert.deepEqual(paint(0),[]);
  assert.ok(labels.includes('निसर्ग मिसळ')&&labels.includes('NISARG MISAL'));
  const [x,y]=handles.at(-1);
  room.tap(x/screen.width,y/screen.height);
  for(let i=0;i<180;i++)room.tick(1/30,0,0);
  assert.match(room.interact(),/tea boiler.*On/i);
  assert.notDeepEqual(paint(6),paint(6.4));
  assert.ok(paint(7,true).length>0);
  assert.deepEqual(paint(7,true),paint(8,true));
  room.interact();assert.deepEqual(paint(9),[]);
});
