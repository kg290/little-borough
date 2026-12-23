import assert from 'node:assert/strict';
import test from 'node:test';
import {depotCars,depotFixtures,depotGround,paintDepotWall} from '../dist/baner-neighbour-depot.js';
import {parkedBarrier} from '../dist/baner-neighbour-details.js';
import {exterior,distance,indexWorld} from '../dist/baner-world.js';
import {camera} from '../dist/baner-camera.js';
import {landscape} from '../dist/baner-landscape.js';
import {streetTemplate,customVerge} from '../dist/baner-life.js';
import {roofPlan} from '../dist/baner-neighbour-roofs.js';
import {readFileSync} from 'node:fs';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));

test('verge art covers the frontage and procedural trees stay out of the service yard',()=>{
  const props=streetTemplate(map.roads.find(r=>r.id===250162145)).props
    .filter(({x,y})=>x>=-366&&x< -308&&y>.41*x+53&&y<.41*x+67);
  assert.ok(props.length>=4);
  for(const {x,y} of props)assert.ok(customVerge(x,y));
  const grid=indexWorld(map),trees=[];
  const player={x:-354,y:-4};
  const cam=camera(player.x,player.y,620,349,1);
  landscape({},cam,{player,night:0},{areas:[]},(x,y)=>trees.push([x,y]),()=>true,grid);
  assert.ok(trees.length>0);
  for(const [x,y] of trees){
    const u=x+y*.14;
    if(y>=-57&&y<=76)assert.ok(u< -364||u> -325,'plant in depot at '+[x,y]);
  }
});

test('parked scooters clear both billboard footings and the field has paths away from the depot',()=>{
  for(const {poly} of depotFixtures.slice(-2)){
    const center=poly[0].map((v,i)=>(v+poly[2][i])/2);
    for(const scooter of depotCars.filter(v=>!v[5]))assert.ok(distance(scooter,center)>1.7);
  }
  const paths=[];
  const brush={slab(){},path(){},line(a,b){paths.push([a,b])}};
  depotGround({left:-514,right:-446,top:-108,bottom:15},brush);
  assert.ok(paths.some(([a,b])=>a[0]<-452&&b[0]<-430));
  paths.length=0;
  depotGround({left:0,right:180,top:-88,bottom:4},brush);
  assert.equal(paths.length,0);
});

test('the depot reuses the five mapped outbuildings and puts solar banks over the workshop',()=>{
  const solar=map.buildings.find(b=>b.id===1122242502);
  const plan=roofPlan({...solar,frontages:[{main:true,seed:41,style:'workshop'}]});
  assert.ok(plan.plots.length>=4&&plan.plots.every(p=>p.kind==='solar'));
  const observed=new Set();
  const c=new Proxy({fillText:name=>observed.add(name),fillRect:(...a)=>assert.ok(a.every(Number.isFinite))},
    {get:(g,key)=>g[key]??(()=>{})});
  for(const id of [1122242501,1122242502,1122242503,1122242507,1122242508]){
    const b=map.buildings.find(b=>b.id===id),poly=exterior(b.poly);
    for(let edge=0;edge<poly.length;edge++)for(const night of [0,1]){
      const width=distance(poly[edge],poly[(edge+1)%poly.length]);
      assert.equal(paintDepotWall(c,width*8,b.height*8,{night},b,edge),true);
    }
  }
  assert.ok([...observed].some(t=>t.includes('PMPML')));
  assert.equal(paintDepotWall(c,93,59,{night:0},{id:12},1),false);
});

test('parking hulls span the full bus and match the charging bay direction',()=>{
  const buses=depotCars.filter(v=>v[5]==='bus');
  assert.ok(buses.length>=5);
  for(const bus of buses){
    const {poly}=parkedBarrier(bus);
    assert.ok(distance(poly[0],poly[1])>=11);
    assert.ok(distance(poly[1],poly[2])>=2.5);
    const [x,y,dx,dy]=bus;
    assert.ok(Math.abs((poly[1][0]-poly[0][0])*dy-(poly[1][1]-poly[0][1])*dx)<1e-6);
    assert.ok(Math.hypot(x-17.9,y+40.6)<500);
  }
});
