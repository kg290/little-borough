import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPaths} from '../dist/baner-path.js';
import {iso,segment,placesForMap,makeStops,exterior} from '../dist/baner-world.js';
import {prepareWorks,paintWorksWall,paintWorks,worksGround} from '../dist/baner-neighbour-works.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
const old=map.buildings.slice(),before=createPaths(map);
const barriers=prepareWorks(map),shells=map.buildings.slice(old.length);
const after=createPaths({...map,barriers});
const north=map.areas.find(a=>a.id===1496288690),south=map.areas.find(a=>a.id===1527577725);
const inLot=({poly},x,y)=>poly.every(([a,b],i)=>{
  const [u,v]=poly[(i+1)%poly.length];
  return (u-a)*(y-b)-(v-b)*(x-a)<0;
});
const centre=poly=>[0,1].map(i=>poly.reduce((sum,p)=>sum+p[i],0)/poly.length);

test('temporary works and service buildings stay inside the intended parcels',()=>{
  assert.equal(shells.length,15);
  assert.equal(barriers.length,20);
  assert.deepEqual(map.buildings.slice(0,old.length),old);
  assert.equal(new Set(map.buildings.map(b=>b.id)).size,map.buildings.length);
  assert.deepEqual(prepareWorks(map),barriers);
  assert.equal(map.buildings.length,old.length+shells.length);
  assert.deepEqual(prepareWorks({buildings:[],areas:[]}),[]);
  for(const b of shells){
    assert.ok(b.worksite&&b.inferred&&b.id<=-7001&&b.height<=(b.id===-7015?25:15)&&b.height>=3);
    assert.equal(b.name,'');
  }
  const solids=[...shells,...barriers];
  for(const solid of solids){
    const {poly}=solid;
    if(solid.id===-7015){
      assert.ok(poly.every(q=>inLot(map.areas.find(a=>a.id===1496288691),...q)));
    }else if(solid.id===-7006){
      assert.ok(poly.every(([x,y])=>x>122&&x<151&&y>-191&&y< -171));
    }else if(solid.id<=-7012){
      assert.ok(poly.every(([x,y])=>x>210&&x<264&&y> -200&&y< -176));
    }else if(solid.id<=-7007){
      assert.ok(poly.every(([x,y])=>x> -330&&x< -195&&y>115&&y<172));
    }else assert.ok([north,south].some(a=>poly.every(p=>inLot(a,...p))));
    assert.equal(after.canWalk(...centre(poly)),false);
    for(const p of poly){
      assert.ok(before.canWalk(...p));
      for(const other of solids)if(other!==solid)assert.ok(!inLot(other,...p));
      for(const r of map.roads){
        for(let i=1;i<r.poly.length;i++){
          const a=r.poly[i-1],b=r.poly[i];
          if(Math.min(a[0],b[0])>p[0]+24||Math.max(a[0],b[0])<p[0]-24)continue;
          assert.ok(segment(...p,a,b)[2]>r.width*.5+1);
        }
      }
    }
  }
});

test('neighbouring routes, entrances and worksite access tracks stay clear',()=>{
  for(const q of placesForMap(map,makeStops(map))){
    const [x,y]=q.approach||q.pos;
    if(x< -260||x> -100||Math.abs(y)>153)continue;
    assert.equal(after.canWalk(x,y),before.canWalk(x,y),q.name);
  }
  for(const [[x,y],sine,u,from,to] of [[[-199.2,-112.3],.11,29,3,60],[[-195.8,-16],.23,8,17,132]]){
    const c=Math.sqrt(1-sine*sine);
    const pt=v=>[x+c*u-sine*v,y+sine*u+c*v];
    assert.ok(after.clear(pt(from),pt(to)));
  }
  for(const road of map.roads){
    for(let i=1;i<road.poly.length;i++){
      const [x,y]=road.poly[i];
      if(x< -260||x> -100||Math.abs(y)>153)continue;
      const line=road.poly.slice(i-1,i+1);
      assert.equal(after.clear(...line),before.clear(...line),road.id);
    }
  }
});

test('work walls use bounded, deterministic pixel art on all sides',()=>{
  assert.equal(paintWorksWall(null,1,2,{},old[0],{}),false);
  const styles=new Set();
  for(const b of shells){
    const poly=exterior(b.poly);
    for(const [scale,night] of [[.25,0],[6,.45],[14,1]]){
      let sig=0;
      for(let edge=0;edge<poly.length;edge++){
        const a=poly[edge],z=poly[(edge+1)%poly.length];
        const w=Math.ceil(Math.hypot(z[0]-a[0],z[1]-a[1])*scale),h=Math.ceil(b.height*scale);
        const g={fillRect(x,y,width,height){
          assert.ok([x,y,width,height].every(Number.isInteger));
          assert.ok(x>=0&&y>=0&&width>0&&height>0&&x+width<=w&&y+height<=h);
          assert.equal(typeof this.fillStyle,'string');
          sig=Math.imul(sig,37)+x+y*23+width*97+height*131|0;
        }};
        assert.equal(paintWorksWall(g,w,h,{night,shadow:edge%2},b,{edge}),true);
      }
      if(scale===14)styles.add(sig);
    }
  }
  assert.equal(styles.size,shells.length);
});

test('works ground and depth-sorted equipment stay inside the lots and cull offscreen',()=>{
  let paths=0,layers=0;
  function check(...coords){assert.ok(coords.every(Number.isFinite));}
  const g={beginPath(){},lineTo:check,moveTo:check,closePath(){},fill(){paths++;},stroke(){paths++;},
    arc:check,ellipse:check,save(){},restore(){},fillRect:check};
  function add(x,y,draw,world){
    assert.ok(inLot(north,x,y)||inLot(south,x,y));
    assert.equal(world,true);layers++;draw();
  }
  worksGround(g,iso,{left:300,right:900,top:12,bottom:700});
  paintWorks(g,iso,{night:1},add,()=>false);
  assert.equal(paths+layers,0);
  worksGround(g,(x,y)=>{
    assert.ok(inLot(north,x,y)||inLot(south,x,y),[x,y].join(','));
    return iso(x,y);
  },{left:-240,right:-125,top:-135,bottom:145});
  assert.ok(paths>30);
  paintWorks(g,iso,{night:0,t:5},add,()=>true);
  assert.ok(layers>=barriers.length);
  add.vehicle=()=>{};
  const player={x:-182,y:-23};
  for(const sign of [-1,1]){
    const p=(x,y,z=0)=>[300+x,200+y-z*5,sign*(y-player.y)+19];
    paintWorks(g,p,{player,night:1,reduced:true},add,()=>true);
  }
});
