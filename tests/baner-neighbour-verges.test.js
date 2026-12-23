import test from 'node:test';
import assert from 'node:assert/strict';
import {iso} from '../dist/baner-world.js';
import {camera,setBearing,viewTurn,drivingBearing} from '../dist/baner-camera.js';
import {westBlock,boundaries} from '../dist/baner-west.js';
import {panelSheet} from '../dist/baner-canvas.js';
import {behindFacades} from '../dist/baner-street-walls.js';
import {diningBlock} from '../dist/baner-dining.js';
import {paintVerges} from '../dist/baner-neighbour-verges.js';

function view(p,s,visible=()=>true,street=false){
  const points=[],inks=new Set();
  let used=0;
  function finite(...coords){
    assert.ok(coords.every(n=>Number.isFinite(n)&&Math.abs(n)<16000),coords.toString());
    used++;
  }
  const g={
    globalAlpha:1,save(){},restore(){},translate:finite,transform:finite,
    moveTo:finite,lineTo:finite,beginPath(){},closePath(){},
    stroke(){inks.add(this.strokeStyle);},fill(){inks.add(this.fillStyle);},
    fillRect(x,y,w,h){finite(x,y,w,h);assert.ok(w>0&&h>0);inks.add(this.fillStyle);}
  };
  const add=(x,y,draw,world)=>{
    assert.ok(world);points.push([x,y]);draw();
  };
  if(street)add.vehicle=()=>assert.fail('duplicate parked vehicle');
  paintVerges(g,p,s,add,visible);
  return {points,used,inks};
}

test('only completely hidden ground details are skipped through a solid street wall',()=>{
  const cam={w:160,center:80,focal:80,horizon:45,eye:4,near:2,project:(x,y)=>[80+x,45+320/y,y]};
  const lane=Array.from({length:160},()=>({top:33,bottom:61,depth:20,opacity:1}));
  const hidden=behindFacades(cam,lane);
  assert.ok(hidden(0,45,2,2));
  assert.ok(!hidden(0,45,2,16),'visible above roof');
  assert.ok(!hidden(0,19,2,2),'in front of building');
  lane[82]=undefined;
  assert.ok(!hidden(0,45,2,2),'visible through alley');
  lane[82]={...lane[81],opacity:.18};
  assert.ok(!hidden(0,45,2,2),'visible through cutaway');
  lane[82]={...lane[81],bottom:48};
  assert.ok(!hidden(0,45,2,2),'visible under overhang');
});

test('overview pans reuse individual fence panels and respect night lighting and depth',()=>{
  const draws=[],anchors=[];
  let ox=0,oy=0,painted=0;
  const g={save(){},restore(){},beginPath(){},closePath(){},clearRect(){},rect(){},clip(){},
    translate(){},moveTo(){},lineTo(){},stroke(){},fill(){painted++;}};
  const c={drawImage:(sheet,...args)=>draws.push(args)};
  const p=(x,y,z)=>iso(x,y,z,ox,oy),sheet=panelSheet(c,p,{getContext:()=>g});
  const add=(x,y,draw)=>{anchors.push([x,y]);draw();};
  add.panel=(x,y,style,draw)=>add(x,y,()=>sheet(x,y,style,draw));
  const fence=[[[0,0],[7,0],'stoneMesh']];
  boundaries(c,p,{night:0},add,()=>true,fence);
  const initial=painted;
  assert.ok(initial>50);assert.equal(draws.length,3);
  ox=18;oy=-41;
  boundaries(c,p,{night:0},add,()=>true,fence);
  assert.equal(painted,initial);
  assert.deepEqual(anchors.slice(0,3),anchors.slice(3));
  assert.deepEqual(draws[0].slice(0,4),draws[3].slice(0,4));
  assert.equal(draws[3][4]-draws[0][4],ox);
  assert.equal(draws[3][5]-draws[0][5],oy);
  boundaries(c,p,{night:1},add,()=>true,fence);
  assert.equal(painted,initial*2);
});

test('all new details attach to existing props on the two surveyed walls',()=>{
  const anchors=[];
  const locate=(x,y)=>anchors.push([x,y]);
  for(const draw of [westBlock,diningBlock])draw({},iso,{},locate,()=>true,locate,locate);
  const {points}=view(iso,{night:0});
  assert.ok(points.length>=6&&points.length<=20);
  for(const [x,y] of points){
    assert.ok(anchors.some(([a,b])=>a===x&&b===y),'floating prop at '+[x,y]);
    assert.ok(x< -119&&x> -171||x> -3&&x<=1&&y< -139&&y>=-172);
  }
  assert.equal(view(iso,{},()=>false).used,0);
});

test('both sides of each road render in perspective and overhead without duplicate vehicles',t=>{
  const before=viewTurn;
  t.after(()=>setBearing(before));
  for(const [x,y,fx,fy] of [[-138,-11,0,1],[-10,-148,1,0]]){
    function visible(u,v){return Math.hypot(u-x,v-y)<38;}
    const s={player:{x,y},night:0},day=view(iso,s,visible);
    assert.ok(day.inks.size>10);
    assert.notDeepEqual(day.inks,view(iso,{...s,night:1},visible).inks);
    for(const [w,h] of [[360,700],[860,520]])for(let i=0;i<8;i++){
      setBearing(drivingBearing(fx,fy)+i);
      const cam=camera(x,y,w,h,1.28);
      const {used}=view(cam.project,{...s,screen:cam.project(x,y)},visible,true);
      if(!i)assert.ok(used>40);
    }
  }
});
