import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {prepareDiningBlock,makeStops,indexWorld,placesForMap,distance,streetName,bounds,nearby,segment} from '../dist/baner-world.js';
import {prepareShrines} from '../dist/baner-shrines.js';
import {prepareSites} from '../dist/baner-sites.js';
import {perimeter,neighbourhoodBarriers} from '../dist/baner-forecourt.js';
import {workBarriers,vendingBays} from '../dist/baner-neighborhood.js';
import {createPaths} from '../dist/baner-path.js';
import {assignShopfronts} from '../dist/baner-buildings.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {prepareInfill} from '../dist/baner-neighbour-infill.js';
import {preparePlots} from '../dist/baner-neighbour-plots.js';
import {prepareWorks} from '../dist/baner-neighbour-works.js';
import {paintSideCourts} from '../dist/baner-neighbour-courts.js';
import {paintNaidu} from '../dist/baner-neighbour-naidu.js';
import {paintVinayak} from '../dist/baner-neighbour-vinayak.js';
import {paintWestern} from '../dist/baner-neighbour-western.js';
import {paintLaneFour} from '../dist/baner-neighbour-lane-four.js';
import {paintOrchid} from '../dist/baner-neighbour-orchid.js';
import {paintSerenade} from '../dist/baner-neighbour-serenade.js';
import {paintRajyog} from '../dist/baner-neighbour-rajyog.js';
import {paintEmirusGrounds} from '../dist/baner-neighbour-emirus.js';
import {paintYards} from '../dist/baner-neighbour-yards.js';
import {paintDepot} from '../dist/baner-neighbour-depot.js';
import {prepareVeerbhadra,paintVeerbhadra} from '../dist/baner-neighbour-veerbhadra.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
prepareDiningBlock(map);prepareShrines(map);prepareSites(map);
const old=map.buildings.length;
const before=perimeter.filter(p=>!neighbourhoodBarriers.includes(p));
const original=createPaths({...map,barriers:[...before,...workBarriers(map,before).barriers,...vendingBays]});
prepareInfill(map);prepareInfill(map);
const infill=map.buildings.slice(old);
prepareVeerbhadra(map);
const equipment=prepareWorks(map);
const grid=indexWorld(map),stops=makeStops(map),places=placesForMap(map,stops);
const barriers=[...perimeter,...workBarriers(map,perimeter).barriers,...vendingBays,...equipment];
assignShopfronts(map,grid);prepareFrontages(map,grid,places);
const newWalls=preparePlots(map,grid,places,barriers);
const paths=createPaths({...map,barriers:barriers.concat(newWalls)});
const home=stops[0].approach,centre=stops[0].pos;
const inside=(b,r=300)=>distance(centre,[b.x,b.y])<=r;

test('ten corroborated footprints occupy real gaps and let old player positions recover',()=>{
  assert.equal(infill.length,10);
  assert.equal(infill.filter(b=>inside(b)).length,3);
  for(const b of map.buildings.slice(old)){
    assert.ok(inside(b,700));
    assert.equal(map.buildings.filter(q=>q.id===b.id).length,1);
    assert.ok(original.canWalk(b.x,b.y),b.id);
    assert.ok(!paths.canWalk(b.x,b.y),b.id);
    assert.ok(paths.canWalk(...paths.restore([b.x,b.y])),b.id);
  }
});

test('new plot edges leave all existing access points and mapped road centrelines clear',()=>{
  for(const p of places){
    for(const q of p.entrances||(p.approach?[p.approach]:[])){
      if(distance(centre,q)>740||!original.canWalk(...q))continue;
      assert.ok(paths.canWalk(...q),p.name);
    }
  }
  for(const road of map.roads)for(let i=1;i<road.poly.length;i++){
    const a=road.poly[i-1],b=road.poly[i];
    if(distance(centre,a)>790||!original.clear(a,b))continue;
    assert.ok(paths.clear(a,b),road.id);
  }
});

test('every new wall, parked vehicle, site and fixture stays clear of existing footprints and road widths',()=>{
  // A centreline check alone misses corners sticking into one lane.
  const side=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
  function separation(a,b,c,d){
    if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return 0;
    return Math.min(segment(...a,c,d)[2],segment(...b,c,d)[2],segment(...c,a,b)[2],segment(...d,a,b)[2]);
  }
  for(const {poly} of [...neighbourhoodBarriers,...equipment,...newWalls,...map.buildings.slice(old)]){
    const roads=nearby(grid,bounds(poly,16),'roads').roads;
    for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length];
      assert.ok(original.clear(a,b),'existing obstacle at '+a+' to '+b);
      for(const r of roads){
        if(r.kind==='rail')continue;
        for(let i=1;i<r.poly.length;i++){
          assert.ok(separation(a,b,r.poly[i-1],r.poly[i])>r.width/2,'road '+r.id+' at '+a+' to '+b);
        }
      }
    }
  }
});

test('trees in the courts and individual plots occupy distinct ground off the road',()=>{
  // Collect actual trunk anchors as the scene is composed, including seeded rows.
  const trunks=[],add=()=>{};
  add.treeShade=(x,y)=>trunks.push([x,y]);
  const s={player:{x:0,y:0},night:0,time:12};
  const emitters=[paintSideCourts,paintNaidu,paintVinayak,paintWestern,paintLaneFour,
    paintOrchid,paintSerenade,paintRajyog,paintEmirusGrounds,paintDepot,paintVeerbhadra,paintYards];
  for(const paint of emitters)paint({},(x,y)=>[x,y],s,add,()=>true,map.buildings);
  assert.ok(trunks.length>1000);
  const open=createPaths({...map,barriers:[]});
  for(const [j,p] of trunks.entries()){
    assert.ok(open.canWalk(...p),'tree in building at '+p);
    for(const r of nearby(grid,bounds([p],16),'roads').roads){
      if(r.kind==='rail')continue;
      for(let i=1;i<r.poly.length;i++){
        assert.ok(segment(...p,r.poly[i-1],r.poly[i])[2]>r.width/2,'tree in road '+r.id+' at '+p);
      }
    }
    for(let i=0;i<j;i++){
      const a=trunks[i];
      if(Math.abs(p[0]-a[0])<.78)assert.ok(distance(a,p)>=.78,'coincident trees at '+p+' and '+a);
    }
  }
});

test('all neighbourhood visits still route out and back from the Amar gate',()=>{
  const visited=new Set();
  for(const p of places){
    if(!p.approach||distance(centre,p.approach)>742)continue;
    for(const q of [...p.entrances||[],p.approach]){
      if(visited.has(String(q))||distance(q,home)<.01)continue;
      visited.add(String(q));
      for(const [from,to] of [[home,q],[q,home]]){
        const leg=paths.route(from,to);
        assert.deepEqual(leg.at(-1),to,p.name);
        assert.ok(leg.every((b,i)=>paths.clear(i?leg[i-1]:from,b)),p.name);
      }
    }
  }
  assert.ok(visited.size>=220);
});

test('close-up compounds have a mix of planted plots, paved forecourts, gates and parking',()=>{
  const yards=map.buildings.filter(b=>inside(b)&&b.yard).map(b=>b.yard);
  assert.ok(yards.length>=154);
  assert.ok(yards.flatMap(y=>y.plants).length>175);
  assert.ok(yards.flatMap(y=>y.parked).length>35);
  assert.ok(newWalls.length>35);
});

test('side and rear treatments continue into the next blocks in every direction',()=>{
  const ring=map.buildings.filter(b=>!inside(b)&&inside(b,700)&&b.yard);
  for(const dx of [-1,1])for(const dy of [-1,1]){
    const plots=ring.filter(b=>Math.sign(b.x-centre[0])===dx&&Math.sign(b.y-centre[1])===dy);
    assert.ok(plots.filter(b=>b.yard.pads.length>=2).length>40);
    assert.ok(plots.filter(b=>b.yard.parked.length).length>12);
    assert.ok(plots.filter(b=>b.yard.walls.length).length>12);
  }
  assert.ok(!map.buildings.some(b=>b.yard&&!inside(b,700)));
});

test('walkers go around the parked vehicles and saves inside one recover',()=>{
  for(const {yard} of map.buildings){
    if(!yard)continue;
    for(const [x,y,dx,dy,,kind] of yard.parked){
      const half=kind==='car'?1.9:.8;
      assert.ok(!paths.canWalk(x,y),kind+' at '+[x,y]);
      assert.ok(!paths.canWalk(x+dx*half,y+dy*half),kind+' nose');
      assert.ok(!paths.canWalk(x-dx*half,y-dy*half),kind+' tail');
      assert.ok(paths.canWalk(...paths.restore([x,y])));
    }
  }
});

test('back lanes near Amar do not inherit the distant shopping district label',()=>{
  for(const [x,y,name] of [
    [39,-46,/Amar Paradigm/],[69,-64,/Serenade/],[27,-178,/Crosswinds/],
    [-71,-177,/Emirus/],[-121,-145,/Skating/],[150,-121,/Baner/],
    [-225,-55,/Baner Road/],[98,-216,/Lane Number 4/],[-224,-153,/Lane Number 1/]
  ])assert.match(streetName(grid,x,y),name);
});

test('exterior landmarks can be found by name and approached and left on foot',()=>{
  for(const name of ['PMPML Baner E-Bus Depot','Veerbhadra Nagar Road','Dr Naidu Hospital','Emirus garden',
    'Vinayak Residency','Pyramid Corporate Park','Serenade gate','Roll Ball & Skating']){
    const p=places.find(q=>q.name===name);
    assert.ok(p?.approach,name);
    assert.ok(paths.canWalk(...p.approach),name);
    assert.deepEqual(paths.route(home,p.approach).at(-1),p.approach,name);
    assert.deepEqual(paths.route(p.approach,home).at(-1),home,name);
  }
  assert.equal(streetName(grid,-345,-39),'Baner E-Bus Depot');
  assert.equal(streetName(grid,-23,282),'Veerbhadra Nagar Road');
  for(const q of [[-320.4,-74.7],[-322.9,-58.6],[-344.2,-61.9],[-358.5,51.1]]){
    assert.ok(paths.canWalk(...q),'obstacle at '+q);
  }
});

test('the six Lane 1 drives face the road and the walking gaps stay open beside the worksite',()=>{
  for(const id of [359809092,359809146,359809074,359809151,359809148,359809132]){
    assert.ok(map.buildings.find(b=>b.id===id).frontages[0].main,id);
  }
  for(const q of [[-241.5,-165.4],[-218.8,-164.5],[-227,-138.9],[-198,-145.7],[-166.7,43],[-134.4,65]]){
    assert.ok(!paths.canWalk(...q),'missing obstacle '+q);
    assert.ok(paths.canWalk(...paths.restore(q)),'stuck save '+q);
  }
  for(const q of [[-248.9,-169],[-226,-169],[-224,-153],[-211,-168],[-184,-144],
    [-181,-149],[-166,-165],[-207,-48],[-152,-33],[-142,68],[-144,43],[-155,99]]){
    assert.ok(paths.canWalk(...q),'blocked '+q);
    const leg=paths.route(home,q);
    assert.deepEqual(leg.at(-1),q);
    assert.ok(leg.every((p,i)=>paths.clear(i?leg[i-1]:home,p)),'blocked approach '+q);
  }
});

test('the Serenade drive meets the stilt lobby and leaves the office ramp and alley clear',()=>{
  const tower=map.buildings.find(b=>b.id===359567736);
  assert.equal(tower.frontages[0].main,true);
  for(const q of [[55.37,-33.46],[48.2,-43.4],[53.5,-69],[78,-75.8],[72.4,-62.5]]){
    assert.ok(!paths.canWalk(...q),'missing detail '+q);
  }
  for(const [a,b] of [
    [[58.6,-31.4],[61.8,-55.3]],[[61.8,-55.3],[64,-81.4]],[[46.5,-99.4],[46.5,-81.4]],
    [[39,-46],[35,-48]],[[35,-48],[39,-65]],[[36,-39],[54,-39.5]],[[58,-30],[68,-30]]
  ])assert.ok(paths.clear(a,b),'blocked drive '+a+' to '+b);
  assert.ok(!paths.clear([39,-46],[41,-65]),'walk through scooter row');
  assert.ok(!paths.clear([39,-46],[42,-36]),'walk through garden wall');
  for(const q of [[39,-46],[69,-64],[66,-77],[64,-81],[41,-69],[54,-18],[67,-30],[54,-39.5]]){
    assert.ok(paths.canWalk(...q),'apron '+q);
    const path=paths.route(home,q);
    assert.deepEqual(path.at(-1),q);
    assert.ok(path.every((p,i)=>paths.clear(i?path[i-1]:home,p)),'path to '+q);
  }
});

test('the Rajyog frontage and private gardens keep the three residential lanes connected',()=>{
  for(const q of [[100.1,103.2],[74,92.4],[91,135],[31,197],[66,201.1],[30.5,157.3]]){
    assert.ok(!paths.canWalk(...q),'missing structure '+q);
    assert.ok(paths.canWalk(...paths.restore(q)),'stuck save '+q);
  }
  for(const q of [[15,89],[36,102],[56,120],[47,152],[64,190],[42,203],[112,137],[85,152],[59,125],[29,169],[90,112]]){
    assert.ok(paths.canWalk(...q),'blocked lane '+q);
    const route=paths.route(home,q);
    assert.deepEqual(route.at(-1),q);
    assert.ok(route.every((p,i)=>paths.clear(i?route[i-1]:home,p)),'path to '+q);
  }
});

test('perimeter lanes have connected driveways, distinct ground and off-road parking',()=>{
  for(const q of [[-185,-246.5],[126,-291.5],[-34,186],[181.8,184.3],[251,68.4],[-234,222.1]]){
    assert.ok(!paths.canWalk(...q),'missing parked vehicle '+q);
    assert.ok(paths.canWalk(...paths.restore(q)));
  }
  for(const q of [[-175,-245],[-184,-235],[-196,-194.7],[130,-280],[123,-269],[-35,210],
    [-20,245],[175,200],[255,80],[-238,215],[-233,232]]){
    assert.ok(paths.canWalk(...q),'obstacle '+q);
    const path=paths.route(home,q);
    assert.deepEqual(path.at(-1),q);
    assert.ok(path.every((p,i)=>paths.clear(i?path[i-1]:home,p)),'inaccessible '+q);
  }
});

test('hospital apron, sheltered stores and the Vinayak dead end are connected at both edges of the block',()=>{
  assert.equal(streetName(grid,227,-151),'Dr Naidu Hospital');
  assert.equal(streetName(grid,-236,205),'Vinayak Residency Road');
  for(const q of [[245,-171.5],[242,-194.5],[264,-213],[-260,107],[-218.5,200],[-202,160]]){
    assert.ok(!paths.canWalk(...q),'missing physical detail at '+q);
    assert.ok(paths.canWalk(...paths.restore(q)));
  }
  for(const q of [[227,-150],[233.2,-146.4],[240,-215],[255,-180],[229,-168],[228,-188],
    [-225,135],[-180,180],[-211,190],[-236.1,207],[-236,196],[-218.4,134.8],[-212,118]]){
    assert.ok(paths.canWalk(...q),'closed '+q);
    const path=paths.route(home,q);
    assert.deepEqual(path.at(-1),q);
    assert.ok(path.every((p,i)=>paths.clear(i?path[i-1]:home,p)),'inaccessible '+q);
  }
});

test('the Lane 4 compound wall, rear garden and practice area have real openings',()=>{
  for(const [x,y] of [[85.5,-184],[123,-176],[208,-150],[32,-181],[109.3,-191.3]]){
    assert.equal(paths.canWalk(x,y),false,'missing physical structure at '+x+','+y);
  }
  for(const p of [[37,-131],[43,-190],[98,-216],[105,-177],[157,-167],[185,-159],[215,-159],[218,-187],[77,-156]]){
    assert.ok(paths.canWalk(...p),'walkable '+p);
    const route=paths.route(home,p);
    assert.deepEqual(route.at(-1),p);
    assert.ok(route.every((q,i)=>paths.clear(i?route[i-1]:home,q)),'clear route to '+p);
  }
});

test('the Balmoral walk passes between the stone piers and the south yard opens at both ends',()=>{
  for(const q of [[360,171.5],[370,174.7],[-87,307.95],[-75,342],[-84,331]]){
    assert.ok(!paths.canWalk(...q),'missing obstacle at '+q);
  }
  for(const [start,goal] of [[[365,184],[368,38]],[[-83,297],[-82,345]],[[9,358],[-34,349]]]){
    const route=paths.route(start,goal);
    assert.deepEqual(route.at(-1),goal);
    assert.ok(route.every((p,i)=>paths.clear(i?route[i-1]:start,p)));
  }
  assert.ok(paths.clear([365,184],[365,160]),'keep the entrance clear of hoarding');
});

test('the Emirus aprons, western seating and rink preserve all four sides of the service loop',()=>{
  for(const q of [[-56,-167],[-53,-178],[-150,-165],[-121,-145],[-127,-131.5]]){
    assert.ok(!paths.canWalk(...q),'missing obstacle '+q);
    assert.ok(paths.canWalk(...paths.restore(q)),'stuck save at '+q);
  }
  for(const q of [[-130,-155],[-121,-155],[-106,-161],[-94,-185],[-71,-177],[-54,-173],[-56,-132],[-67,-125],[-34,-175]]){
    assert.ok(paths.canWalk(...q),'blocked '+q);
    const leg=paths.route(home,q);
    assert.deepEqual(leg.at(-1),q);
    assert.ok(leg.every((p,i)=>paths.clear(i?leg[i-1]:home,p)),'blocked approach '+q);
  }
});
