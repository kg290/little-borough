import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {elevation} from '../dist/baner-elevations.js';
import {highway} from '../dist/baner-highway.js';
import {highwayStreet,highwayWalls} from '../dist/baner-highway-street.js';
import {bounds,exterior,indexWorld,iso,makeStops,nearby,placesForMap,prepareDiningBlock,searchText,segment} from '../dist/baner-world.js';
import {camera,turnStreet} from '../dist/baner-camera.js';
import {prepareSites,siteName} from '../dist/baner-sites.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {perimeter} from '../dist/baner-forecourt.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
prepareSites(map);

test('the Sadanand bays run east to west and the café opens on the side of Amar Business Park',()=>{
  const names=['Raymond','Jockey Exclusive Store','Just In Time','Merwans Cake Stop','Samsonite','Naturals','Yuuna','Third Wave Coffee Roasters'];
  for(const [i,name] of names.entries()){
    assert.equal(siteName(1122248434,4,(i+.5)/8,.94),name);
    assert.notEqual(siteName(1122248434,5,(i+.5)/8,.94),name);
  }
  assert.equal(siteName(530735239,0,.51,.89),'Blue Tokai Coffee Roasters');
  assert.equal(siteName(530735239,1,.44,.91),'Westside');
  assert.equal(siteName(530735239,2,.4,.88),'Westside');
  assert.equal(siteName(359738785,3,.4,.91),'Karnataka Bank');
  assert.equal(siteName(359738785,3,.4,.21),'Inteliment House');
  assert.equal(siteName(652379170,0,.86,.65),'Cream Stone');
});

test('the low Cream Stone counter and the taller Darshan restaurant have separate addresses and roofs',()=>{
  const buildings=['Darshan','Cream Stone'].map(name=>map.buildings.find(b=>b.name===name));
  const [restaurant,counter]=buildings;
  assert.ok(restaurant&&counter);
  assert.ok(restaurant.height>2*counter.height);
  assert.ok(restaurant.poly.every(([x])=>counter.poly.every(([u])=>x<u)));
  for(const b of buildings){
    assert.equal(siteName(b.id,0,.81,.79),b.name);
  }
  assert.ok(restaurant.poly.every(([x,y])=>map.roads.every(road=>{
    return road.poly.slice(1).every((p,i)=>segment(x,y,p,road.poly[i])[2]>road.width/2+.6);
  })));
});

test('the western entrances are unique, outside their walls and reachable by foot and taxi',()=>{
  const stops=makeStops(map),places=placesForMap(map,stops);
  const paths=createPaths({...map,barriers:perimeter}),taxi=createCabRoutes(map,paths);
  const start=stops[0].approach;
  for(const [id,site] of Object.entries(highway)){
    const b=map.buildings.find(b=>b.id===+id);
    const wall=exterior(b.poly);
    for(const [name,x,y,,,,,edge=site.front] of site.doors){
      const hits=places.filter(p=>searchText(p.name)===searchText(name));
      assert.equal(hits.length,1,name);
      const dest=hits[0].approach;
      assert.deepEqual(dest,[x,y],name);
      assert.ok(segment(x,y,wall[edge],wall[(edge+1)%wall.length])[2]<15,name);
      assert.ok(paths.canWalk(...dest),name);
      assert.deepEqual(paths.route(start,dest).at(-1),dest,name);
      assert.ok(taxi(start,dest)&&taxi(dest,start),name);
    }
  }
});

test('all western wall slices draw at street and overview scales with finite coordinates',()=>{
  const signs=new Set(),westside=[];
  const check=(...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));};
  const g={fillRect:check,beginPath(){},moveTo:check,lineTo:check,stroke(){},fill(){},closePath(){},
    fillText(word,...args){signs.add(word);if(word==='WESTSIDE')westside.push(args);check(...args);},
    createLinearGradient(...args){check(...args);return {addColorStop:check};}};
  for(const [id,{draw}] of Object.entries(highway)){
    const b=map.buildings.find(b=>b.id===+id),wall=exterior(b.poly);
    for(const [i,[x,y]] of wall.entries())for(const night of [0,1])for(const scale of [5,14]){
      const [u,v]=wall[(i+1)%wall.length];
      const w=Math.round(Math.hypot(u-x,v-y)*scale),h=Math.round(b.height*scale);
      draw(elevation(g,w,h,{night},b.id+i),i,b);
    }
  }
  for(const name of ['WESTSIDE','JUST IN TIME','Raymond','Samsonite','Karnataka Bank','Inteliment','cream','stone'])assert.ok(signs.has(name),name);
  assert.equal(westside.length,8,'one English fascia with a shadow at both scales, day and night');
});

test('Radha Chowk and Baner Road stay open to traffic past the retaining walls and street props',()=>{
  const grid=indexWorld(map),paths=createPaths({...map,barriers:perimeter}),ground=createPaths(map);
  for(const id of [52875676,52875679,52875949,944756615]){
    const {poly}=map.roads.find(r=>r.id===id);
    for(let i=1;i<poly.length;i++)assert.ok(paths.clear(poly[i-1],poly[i]),String(id));
  }
  function offRoad(x,y,pad){
    const {roads}=nearby(grid,bounds([[x,y]],15));
    for(const {poly,width,id} of roads)for(let i=1;i<poly.length;i++){
      assert.ok(segment(x,y,poly[i-1],poly[i])[2]>width/2+pad,`road ${id} at ${x}, ${y}`);
    }
  }
  for(const [[x,y],[u,v]] of highwayWalls){
    const steps=Math.ceil(Math.hypot(u-x,v-y));
    for(let j=0;j<=steps;j++)offRoad(x+(u-x)*j/steps,y+(v-y)*j/steps,.5);
  }
  // Furniture may intentionally stand in a planter or on a wall.
  const anchors=[];
  function check(x,y){
    anchors.push([x,y]);offRoad(x,y,.04);
    assert.ok(ground.canWalk(x,y),`furniture inside a building at ${x}, ${y}`);
  }
  const add=()=>{};
  add.vehicle=check;
  highwayStreet({},iso,{night:0},add,()=>true,check,check);
  assert.ok(anchors.length>=80);
});

test('the two cycling murals face the underpass and never display mirrored lettering',t=>{
  const seen=new Set(),transforms=[];
  const g={beginPath(){},moveTo(){},lineTo(){},fill(){},closePath(){},stroke(){},arc(){},fillRect(){},
    fillText(word){if(word==='PUNE')seen.add(this);},
    createLinearGradient(){return {addColorStop(){}};}};
  const saved=globalThis.document;
  t.after(()=>{if(saved)globalThis.document=saved;else delete globalThis.document;});
  globalThis.document={createElement:()=>{const ctx={...g};return {getContext:()=>ctx};}};
  const c={...g,save(){},restore(){},drawImage(){},globalAlpha:1,
    transform(...args){transforms.push(args);}};
  const player={x:-648,y:-330};
  function render(p,street){
    const add=(x,y,draw)=>draw();
    if(street)add.vehicle=()=>{};
    const s={player,night:street?0:1,screen:p(player.x,player.y)};
    const visible=(x,y,r)=>r>800||x< -600&&y< -270;
    highwayStreet(c,p,s,add,visible,()=>{},()=>{});
  }
  try{
    turnStreet(-1);
    render(camera(player.x,player.y,640,360,1).project,true);
    turnStreet(4);
    render(camera(player.x,player.y,640,360,1).project,true);
  }finally{turnStreet(-3);}
  assert.equal(seen.size,2,'two distinct paintings visible from inside the crossing');
  render(iso,false);
  assert.ok(transforms.length>0);
  for(const a of transforms){
    assert.ok(a.every(Number.isFinite));
    assert.ok(a[0]>0&&a[3]>0,'graphics read left to right with a positive height');
  }
});
