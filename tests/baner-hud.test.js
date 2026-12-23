import test from 'node:test';
import assert from 'node:assert/strict';
import {paintClock} from '../dist/baner-hud.js';
import {createAtlas} from '../dist/baner-atlas.js';
import {setBearing,viewTurn,radarRotation} from '../dist/baner-camera.js';

test('the illustrated clock repaints when the light or weather changes',()=>{
  const fills=[];
  const ctx={fillRect(...box){fills.push([this.fillStyle,...box]);}};
  const canvas={dataset:{},getContext:()=>ctx};
  const states=[
    {time:12,night:0,rain:false},
    {time:17.8,night:0,rain:false},
    {time:20,night:1,rain:false},
    {time:20,night:1,rain:true},
    {time:12,night:0,rain:true}
  ];
  const pictures=new Set();
  for(const state of states){
    paintClock(canvas,state);
    assert.deepEqual(fills[0].slice(1),[0,0,48,28]);
    pictures.add(JSON.stringify(fills));
    fills.length=0;
    paintClock(canvas,{...state,time:state.time+.01});
    assert.equal(fills.length,0);
  }
  assert.equal(pictures.size,states.length);
});

test('the rectangular minimap frames north at each bearing and reuses nearby streets',t=>{
  const before=viewTurn,original=globalThis.document;
  t.after(()=>{
    setBearing(before);
    if(original)globalThis.document=original;
    else delete globalThis.document;
  });
  let patches=0,frames=0;
  function canvas(){
    const element={width:384,height:224,nextElementSibling:{style:{}}};
    const ctx=new Proxy({canvas:element,setTransform(){patches++;},drawImage(){frames++;}},
      {get:(o,k)=>o[k]??(()=>{})});
    element.getContext=()=>ctx;
    return element;
  }
  const radar=canvas(),style=radar.nextElementSibling.style;
  globalThis.document={createElement:canvas,querySelector:()=>radar};
  const map={buildings:[],roads:[],areas:[]};
  const region={left:-500,right:500,top:-500,bottom:500,outline:[[-500,-500],[500,-500],[500,500],[-500,500]]};
  const s={player:{x:0,y:0,fx:1,fy:0},visits:[],stops:[],route:[]};
  const atlas=createAtlas(map,s,[],{region},null,null,new Map());
  for(let i=0;i<8;i++){
    setBearing(i);atlas.mini();
    const x=parseFloat(style.left)-50,y=parseFloat(style.top)-50;
    assert.ok(Math.abs(x)<=42.01&&Math.abs(y)<=37.01);
    assert.ok(Math.hypot(x,y)>35);
    assert.ok(Math.cos(Math.atan2(x*radar.width,-y*radar.height)-radarRotation)>.999999);
  }
  assert.equal(patches,1);
  assert.equal(frames,8);
  atlas.mini();
  assert.equal(frames,8);
  s.player.x=20;atlas.mini();
  assert.equal(patches,1);
  s.player.x=130;atlas.mini();
  assert.equal(patches,2);
  s.route.push([230,100]);atlas.mini();
  s.route[0][0]=275;atlas.mini();
  assert.equal(frames,12);
});
