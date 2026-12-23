import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {indexWorld,iso,makeStops,placesForMap,segment} from '../dist/baner-world.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {prepareInfill} from '../dist/baner-neighbour-infill.js';
import {createPaths} from '../dist/baner-path.js';
import {camera} from '../dist/baner-camera.js';
import {prepareVeerbhadra,paintVeerbhadraWall,veerbhadraWalls,veerbhadraFixtures,veerbhadraGround,paintVeerbhadra} from '../dist/baner-neighbour-veerbhadra.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
prepareInfill(map);
const before=createPaths(map),count=map.buildings.length;
prepareVeerbhadra(map);
const shells=map.buildings.slice(count),salon=map.buildings.find(b=>b.id===359924556);
prepareFrontages(map,indexWorld(map),placesForMap(map,makeStops(map)));
const after=createPaths({...map,barriers:veerbhadraFixtures});

test('street counters and set-back service buildings stay separate from public destinations',()=>{
  assert.equal(shells.length,6);
  prepareVeerbhadra(map);
  assert.equal(map.buildings.length,count+6);
  assert.equal(new Set(map.buildings.map(b=>b.id)).size,count+6);
  for(const b of shells){
    assert.ok(b.veerbhadra&&b.inferred&&b.kind==='commercial'&&!b.name&&!b.use);
    if(b.id>=-7112)assert.equal(b.frontages.find(p=>p.main).edge,2);
    assert.ok(b.height<6);
    assert.equal(after.canWalk(b.x,b.y),false);
  }
  assert.equal(salon.frontages.find(p=>p.main).edge,0);
  assert.equal(shells.filter(b=>b.y>328).length,2);
  const tanks=shells.flatMap(b=>b.veerbhadraRoof.plots).find(p=>p.kind==='tanks');
  assert.ok(tanks.pale&&tanks.seed%3===0&&tanks.w>=4.8);
});

test('road, walking margins and access to neighbouring buildings stay clear',()=>{
  const props=[...shells,...veerbhadraFixtures];
  for(const {poly} of props){
    const [x,y]=[0,1].map(k=>poly.reduce((n,p)=>n+p[k],0)/poly.length);
    assert.ok(before.canWalk(x,y));
    assert.equal(after.canWalk(x,y),false);
  }
  const corners=[...props.flatMap(b=>b.poly),...veerbhadraWalls.flatMap(([a,b])=>[a,b])];
  for(const p of corners){
    assert.ok(before.canWalk(...p),p.join(','));
    for(const r of map.roads)for(let i=1;i<r.poly.length;i++){
      const a=r.poly[i-1],b=r.poly[i];
      if(Math.min(a[1],b[1])>364||Math.max(a[1],b[1])<205)continue;
      assert.ok(segment(...p,a,b)[2]>r.width/2+1.6,[p,r.id].join('/'));
    }
  }
  for(const place of placesForMap(map,makeStops(map))){
    const [x,y]=place.approach||place.pos;
    if(x< -80||x>24||y<240||y>346)continue;
    assert.equal(after.canWalk(x,y),before.canWalk(x,y),place.name);
  }
});

test('signs stay on the surveyed face, in street order and within the texture',()=>{
  const names=[];
  for(const b of [...shells,salon])for(const p of b.frontages){
    for(const [scale,night] of [[.1,0],[6,1],[18,0]]){
      const w=Math.ceil(p.span*scale),h=Math.ceil(b.height*scale);
      const g={fillRect(x,y,a,d){
        assert.ok([x,y,a,d].every(Number.isInteger));
        assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h);
      },fillText(text,x,y,width){
        assert.ok(p.main&&width>0&&width<=w&&x>=0&&x<w&&y>=0&&y<h);
        if(scale===18)names.push(text);
      }};
      assert.equal(paintVeerbhadraWall(g,w,h,{night},b,p),b!==salon||p.main);
    }
  }
  assert.deepEqual(names,["ATHASHREE'S SHARDA KITCHEN",'मुरलीधर मिसळ हाऊस','BROWN LOOK']);
  assert.equal(paintVeerbhadraWall(null,0,0,{},map.buildings[0],{}),false);
});

test('offscreen lanes skip both the pavement pass and the prop queue',()=>{
  veerbhadraGround({left:-441,right:-114,top:-20,bottom:10},null);
  paintVeerbhadra(null,iso,{},()=>assert.fail(),()=>false);
  let marks=0;
  const check=(a,b)=>{assert.ok([...a,...b].every(Number.isFinite));marks++;};
  veerbhadraGround({left:-66,right:12,top:250,bottom:348},{slab:check,line:check,path:check});
  assert.ok(marks>12);
});

test('the truck, fruit stand and street wires project in both camera modes',()=>{
  const player={x:-24,y:282.5},cam=camera(player.x,player.y,720,410,1);
  for(const p of [iso,cam.project]){
    let fruit=0,vehicle=0;
    const check=(...q)=>assert.ok(q.every(Number.isFinite));
    const g={beginPath(){},moveTo:check,lineTo:check,closePath(){},fill(){},stroke(){},
      arc(x,y,r){check(x,y,r);assert.ok(r>0);fruit++;}};
    const add=(x,y,draw,world)=>{
      check(x,y);
      if(world)draw();
    };
    if(p!==iso)add.vehicle=()=>vehicle++;
    paintVeerbhadra(g,p,{night:0,t:0,player,screen:p(player.x,player.y)},add,()=>true);
    assert.ok(fruit>36);
    if(p!==iso)assert.equal(vehicle,9);
  }
});
