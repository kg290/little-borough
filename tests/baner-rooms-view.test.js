import test from 'node:test';
import assert from 'node:assert/strict';
import {enterRoom} from '../dist/baner-rooms.js';

// Record only the main canvas. Sprites and masks use the same off-screen
// canvas contract as the existing breakfast-counter rendering test.
function screen(t,width=1366,height=768){
  const before=globalThis.document;
  t.after(()=>{if(before)globalThis.document=before;else delete globalThis.document;});
  const trace={actors:0,captions:[]};
  function canvas(main=false){
    const view={getBoundingClientRect:()=>({width,height})};
    const g=new Proxy({
      canvas:view,globalAlpha:1,
      createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
      measureText:text=>({width:text.length*4}),
      getImageData(x,y,w,h){const data=new Uint8ClampedArray(w*h*4);data[3]=255;return {data};},
      fillText(text){
        if(main)trace.captions.push(text);
        else if(text.startsWith('‹'))view.compass=text;
      },
      drawImage(img){
        if(main&&img.width===44&&img.height===60)trace.actors++;
        if(main&&img.compass)trace.captions.push(img.compass);
      }
    },{get:(o,k)=>o[k]??(()=>{})});
    view.getContext=()=>g;
    return view;
  }
  globalThis.document={createElement:()=>canvas()};
  const target=canvas(true);
  return (room,overrides={})=>{
    trace.captions=[];trace.actors=0;
    room.draw(target,{time:17,t:20,night:0,reduced:true,...overrides});
    return {...trace};
  };
}
const office={id:'amar',kind:'office',name:'Amar Paradigm'};

test('indoor rendering filters by floor and building, with no duplicate local avatar in selfies',t=>{
  const draw=screen(t),room=enterRoom(office);
  room.goTo(2);
  const pose={room:'amar',floor:2,x:6.2,y:5,fx:0,fy:1,outfit:'gold'};
  const peers=[{...pose,id:'friend'},{...pose,id:'other floor',floor:1},{...pose,id:'another stop',room:'bizbay'}];
  const network={alias:id=>'Peer '+id};
  const state={peers,network};
  const normal=draw(room,state);
  assert.equal(normal.actors,2);
  assert.deepEqual(normal.captions.filter(s=>s.startsWith('Peer')),['Peer friend']);
  const shot=draw(room,{...state,photo:true});
  assert.equal(shot.actors,2);
  assert.ok(!shot.captions.includes('Peer friend'));
  assert.equal(draw(room,{...state,photo:true,selfie:true}).actors,1);
  assert.equal(draw(room).actors,1);
  room.goTo(1);
  assert.deepEqual(draw(room,state).captions.filter(s=>s.startsWith('Peer')),['Peer other floor']);
});

test('compact lift prompts identify the next floor without the long tenant name',t=>{
  const draw=screen(t,320,660),room=enterRoom(office);
  room.goTo(2);draw(room);
  assert.equal(room.prompt,'Lift to 3 · Cafeteria & breakout');
  assert.match(room.interact(),/3 · Syngenta/);
});

test('lookout controls disappear in photographs and return on leaving the camera',t=>{
  const draw=screen(t),room=enterRoom(office);
  room.goTo(8);
  for(let i=0;i<68;i++)room.tick(1/30,0,1);
  for(let i=0;i<47;i++)room.tick(1/30,-1,0);
  assert.match(room.prompt,/Look over/);
  room.interact();
  assert.match(draw(room).captions.join(' '),/West/);
  assert.deepEqual(draw(room,{photo:true}).captions,[]);
  assert.match(draw(room).captions.join(' '),/West/);
});

test('a visitor’s next order is recognised at the café terrace',t=>{
  const draw=screen(t),room=enterRoom({id:'coffee',kind:'cafe',name:'Blue Tokai'});
  room.goTo(2);
  draw(room,{regulars:{coffee:2},time:20,night:1});
  for(let i=0;i<48;i++)room.tick(1/35,-1,.21);
  assert.match(room.prompt,/Order/);
  assert.match(room.interact(),/^Welcome back!/);
});

test('the rooftop kitchen serves orders while its staff are present and reopens in the morning',t=>{
  const draw=screen(t),room=enterRoom({id:'coffee',kind:'cafe',name:'Blue Tokai'});
  room.goTo(2);
  for(let i=0;i<48;i++)room.tick(1/35,-1,.21);
  const closed=draw(room,{time:1,night:1});
  assert.match(room.prompt,/hours/);
  assert.match(room.interact(),/7 am/);
  assert.equal(draw(room,{time:7}).actors,closed.actors+1);
  assert.match(room.prompt,/Order/);
  assert.match(room.interact(),/^A hand-poured/);
});
