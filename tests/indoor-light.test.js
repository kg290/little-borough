import test from 'node:test';
import assert from 'node:assert/strict';
import {allRooms} from '../dist/rooms.js';
import {indoorSky,roomWindows,roomLight} from '../dist/indoor-light.js';

test('glazing stays on an exterior wall and the lift shaft blocks rear windows',()=>{
  for(const scene of Object.values(allRooms)){
    const panes=roomWindows(scene),[w,d]=scene.frontSize;
    if(scene.areas[0].openAir){assert.equal(panes.length,0,scene.id);continue;}
    assert.ok(panes.length>0,scene.id);
    for(const {a,b,at,z,h} of panes){
      const [x,y]=at(b,0,z);
      assert.ok(a>=0&&a<b&&x<=w&&y<=d&&(!x||!y),scene.id);
      if(!y)assert.ok(b<=scene.lift.x||a>=scene.lift.x+scene.lift.w,scene.id);
      const [u,v]=at(b,indoorSky({time:17}).reach*(z+h),0);
      assert.ok(u<=w&&v<=d,scene.id);
    }
  }
});

test('rain softens daylight, outages extinguish lamps and reduced motion holds the window effects still',t=>{
  const noon={time:12,weather:'clear'},rain={...noon,weather:'rain'};
  assert.ok(indoorSky(noon).sun>indoorSky(rain).sun);
  assert.equal(indoorSky({time:22}).sun,0);
  const original=globalThis.document;
  const gradient=()=>({addColorStop(){}});
  globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:gradient,fillRect(){}})})};
  t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
  function paint(state){
    const ink=[];
    const c={canvas:{width:400,height:300},save(){},restore(){},clip(){},beginPath(){},closePath(){},
      moveTo(){},lineTo(){},fill(){},createLinearGradient:gradient,
      drawImage(_,x,y){ink.push([x,y]);},fillRect(...args){ink.push([this.fillStyle,...args]);}};
    roomLight(c,(x,y,z=0)=>[200+(x-y)*16,60+(x+y)*8-z],allRooms.home,state);
    return ink;
  }
  for(const sky of [noon,rain]){
    assert.notDeepEqual(paint({...sky,t:1}),paint({...sky,t:5}));
    assert.deepEqual(paint({...sky,t:1,reduced:true}),paint({...sky,t:5,reduced:true}));
  }
  assert.ok(paint({time:21}).length>paint({time:21,powerCut:true}).length);
});
