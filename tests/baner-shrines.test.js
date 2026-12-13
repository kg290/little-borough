import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareShrines,shrineEntrances,shrineHeights,shrineFacade,shrineLife,shrineRoofCut,shrineTowers,shrineVerge} from '../dist/baner-shrines.js';
import {exterior,iso,makeStops,placesForMap,segment} from '../dist/baner-world.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {camera,turnStreet,worldAxes} from '../dist/baner-camera.js';
import {streetWalls} from '../dist/baner-street-walls.js';
import {paintStreetWall} from '../dist/baner-buildings.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareShrines(map);
const byId=id=>map.buildings.find(b=>b.id===id);
const paths=createPaths({...map,barriers:perimeter});

test('the cave stairway leads through the opening and onto the hill trail',()=>{
  const start=[1602.4,784.5],end=[1614.6,820.3];
  assert.deepEqual(paths.route(start,end),[end]);
  assert.ok(paths.clear(start,end));
  assert.ok(!paths.canWalk(1603,812)&&!paths.canWalk(1624,812));
  const trail=paths.route([1594.7,758.1],shrineEntrances[395965323]);
  assert.deepEqual(trail.at(-1),shrineEntrances[395965323]);
  assert.ok(trail.some(([x,y])=>x===end[0]&&y===end[1]));
  for(const id of [704776108,1395123802])assert.equal(map.roads.find(r=>r.id===id).kind,'steps');
  const fixture={buildings:[{id:359919535,height:4.7,measured:true}]};
  prepareShrines(fixture);
  assert.equal(fixture.buildings[0].height,4.7);
  prepareShrines(map);
  assert.equal(map.buildings.filter(b=>b.id===-1614).length,1);
});

test('the temple and sweets shop map pins lead to reachable public approaches',()=>{
  const stops=makeStops(map),places=placesForMap(map,stops),taxi=createCabRoutes(map,paths);
  const origin=stops.find(s=>s.id==='amar').approach;
  for(const [id,approach] of Object.entries(shrineEntrances)){
    const spot=places.find(p=>p.key===Number(id));
    assert.deepEqual(spot?.approach,approach,id);
    assert.ok(paths.canWalk(...approach),id);
    assert.deepEqual(paths.route(origin,approach).at(-1),approach,id);
    const trip=taxi(origin,approach);
    assert.deepEqual(trip?.dropoff.at(-1)??trip?.drive.at(-1),approach,id);
  }
});

test('each shrine face fits the actual footprint at noon, twilight and night',()=>{
  assert.equal(shrineFacade({},50,20,{},byId(359567759),true),false);
  const labels=new Map([[264286363,[3,'श्री बाणेश्वर देवस्थान']],[359919535,[1,'श्री गणेशदत्त मंदिर']],[652021494,[2,'Paradise Sweets']]]);
  const buildings=map.buildings.filter(b=>shrineHeights[b.id]);
  for(const b of buildings){
    const poly=exterior(b.poly);
    for(let edge=0;edge<poly.length;edge++){
      const [x,y]=poly[edge],[u,v]=poly[(edge+1)%poly.length];
      const w=Math.max(2,Math.round(Math.hypot(u-x,v-y)*14)),h=Math.round(b.height*14);
      const cut=shrineRoofCut(b.id,edge);
      if(cut)for(let i=0;i<=50;i++)assert.ok(cut(i/50)>=0&&cut(i/50)<1);
      for(const night of [0,.5,1]){
        const signs=[];
        const g={save(){},restore(){},beginPath(){},rect(){},clip(){},
          fillRect(a,d,width,height){
            assert.ok(a>=0&&d>=0&&width>0&&height>0&&a+width<=w&&d+height<=h,b.id);
          },
          fillText(text,x,y){assert.ok(x>=0&&x<=w&&y>=0&&y<=h);signs.push(text);}
        };
        paintStreetWall(g,b,w,h,Math.abs(u-x)>Math.abs(v-y),true,night,edge);
        const label=labels.get(b.id);
        if(label)assert.equal(signs.includes(label[1]),label[0]===edge,b.id);
        if(!b.name)assert.equal(signs.length,0);
      }
    }
  }
});

test('the Ganeshdatta crest is selectable while the sky beside it is clear',t=>{
  const original=globalThis.document;
  const g=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  turnStreet(4);
  t.after(()=>{globalThis.document=original;turnStreet(-4);});
  const walls=streetWalls(),cam=camera(1124,162,640,360,1.3),b=byId(359919535);
  walls.collect(cam,[b],{night:0},[]);
  assert.equal(walls.pick(...cam.project(1117.9,160,5)),b);
  assert.equal(walls.pick(...cam.project(1117.9,154,5)),undefined);
  assert.equal(walls.pick(...cam.project(1117.9,154,4)),b);
});

test('Tukai’s central and corner spires keep one world position through every camera turn',()=>{
  const g={beginPath(){},closePath(){},fill(){},fillRect(){},
    lineTo(x,y){assert.ok(Number.isFinite(x+y));}};
  for(let turn=0;turn<8;turn++){
    turnStreet(turn);
    try{
      const [dx,dy]=worldAxes(0,24);
      const cam=camera(1753-dx,858-dy,620,349,1),queue=[];
      shrineTowers(g,cam,{night:turn%2},queue);
      const depths=queue.map(item=>item.depth);
      for(const x of [1743.7,1753,1762.1]){
        const d=cam.project(x,858,6.4)[2];
        assert.equal(depths.filter(depth=>Math.abs(depth-d)<1e-5).length,1);
      }
      for(const item of queue)item.draw();
    }finally{turnStreet(-turn);}
  }
  const far=[];
  shrineTowers(g,camera(0,0,620,349,1),{night:0},far);
  assert.deepEqual(far,[]);
});

test('painted tree trunks and handrails leave the stone stairs and entrances open',()=>{
  for(const p of [[-716.81,-349.02],[1118.57,162.79],[1127.68,162.73],[1753,836]])assert.ok(shrineVerge(...p));
  assert.equal(shrineVerge(1610,807),false);
  const route=map.roads.find(r=>r.id===1395123802);
  const fixtures=[],plants=[];
  shrineLife({},iso,{},(x,y)=>fixtures.push([x,y]),()=>true,(x,y)=>plants.push([x,y]));
  assert.ok(fixtures.length>10&&plants.length>5);
  for(const [x,y] of [...fixtures,...plants])assert.ok(paths.canWalk(x,y));
  for(const [x,y] of plants)assert.ok(segment(x,y,...route.poly)[2]>route.width/2);
});
