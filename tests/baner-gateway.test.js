import test from 'node:test';
import assert from 'node:assert/strict';
import {storeName} from '../dist/baner-street-walls.js';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {readFileSync} from 'node:fs';
import {courtLife,courtWalls} from '../dist/baner-court.js';
import {junctionOverhangs} from '../dist/baner-gateway.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {iso,makeStops,placesForMap,segment} from '../dist/baner-world.js';
import {camera,turnStreet} from '../dist/baner-camera.js';

const map=JSON.parse(readFileSync('dist/baner.json'));

test('street-level destinations have accessible doors on both sides of the junction',()=>{
  const paths=createPaths({...map,barriers:perimeter});
  const stops=makeStops(map),places=placesForMap(map,stops),taxi=createCabRoutes(map,paths);
  const gate=stops.find(s=>s.id==='amar').approach;
  for(const name of ['Treebo Sumati Baner','Serenade Royale','Central Pollution Control Board','Raichandani Galaxy',
    'Canara Bank',"Marathi Bana",'We Idli Wale','La Chérie','Fabindia','Wooden Street','Croma','Gargi Inn']){
    const choices=places.filter(p=>p.name===name);
    assert.equal(choices.length,1,name);
    const end=choices[0].approach;
    assert.ok(paths.canWalk(...end),name);
    assert.deepEqual(paths.route(gate,end).at(-1),end,name);
    assert.ok(taxi(gate,end),name);
  }
  assert.ok(paths.clear([23.1,58.3],[18.9,73.4]));
  assert.ok(!paths.clear([0,54],[0,63]));
});

test('the open drives and carriageways stay clear of new props and walls',()=>{
  const anchors=[],mark=(x,y)=>anchors.push([x,y]);
  const add=()=>{};add.vehicle=mark;
  courtLife({},iso,{},add,()=>true,mark,mark);
  assert.ok(anchors.length>65);
  for(const [a,b] of courtWalls)for(let i=0;i<=12;i++){
    mark(a[0]+(b[0]-a[0])*i/12,a[1]+(b[1]-a[1])*i/12);
  }
  const paths=createPaths(map);
  for(const [x,y] of anchors)assert.ok(paths.canWalk(x,y),'footprint '+[x,y]);
  for(const r of map.roads.filter(r=>r.poly.some(([x,y])=>Math.hypot(x+15,y-30)<119))){
    for(const [x,y] of anchors)for(let i=1;i<r.poly.length;i++){
      assert.ok(segment(x,y,r.poly[i-1],r.poly[i])[2]>r.width/2,r.id+' at '+[x,y]);
    }
  }
});

test('balconies project from independent half floors and disappear behind the camera',()=>{
  const queue=[],tops=new Set();
  const g={beginPath(){},lineTo(x,y){assert.ok(Number.isFinite(x+y));tops.add(y);},closePath(){},fill(){}};
  const player={x:-46,y:26};
  turnStreet(2);
  try{
    const cam=camera(player.x,player.y,620,349,1);
    junctionOverhangs(g,cam,{player,night:0},queue);
    assert.ok(queue.length>=10);
    for(const item of queue){assert.ok(item.depth>cam.near);item.draw();}
    assert.ok(tops.size>30);
  }finally{turnStreet(-2);}
  queue.length=0;
  junctionOverhangs(g,camera(120,10,620,349,1),{player:{x:120,y:10},night:1},queue);
  assert.equal(queue.length,0);
});

test('junction signs select the right destination from either street',()=>{
  assert.equal(storeName(1379102888,2,.18,.73),'Dynamic Distributors');
  assert.equal(storeName(1379102888,2,.7,.78),'Wooden Street');
  assert.equal(storeName(1379102888,3,.41,.64),'Wooden Street');
  assert.equal(storeName(1379102888,1,.2,.86),undefined);
  assert.equal(storeName(1389330264,2,.86,.21),'VCN Coworking');
  assert.equal(storeName(652379168,10,69/206,16/144),'Nova IVF');
  assert.equal(storeName(652379168,10,146/206,16/144),'Machu Tattoo & Piercing Studio');
  assert.equal(storeName(359786462,0,.5,97/134),"Annie's Bar and Kitchen");
  assert.equal(storeName(652379169,7,163/207,38/320),'MOC Cancer Care');
  assert.equal(storeName(652379169,7,48/207,203/320),'Tata AIA Life Insurance');
  assert.equal(storeName(1389330264,2,.86,94/266),'Femcare Fertility');
  assert.equal(storeName(1389330264,2,.86,134/266),'Organic India Store');
  assert.equal(storeName(1389330264,3,.54,.82),'Fabindia');
  assert.equal(storeName(1389330264,0,.54,.82),undefined);
  assert.equal(storeName(652379169,7,.63,.9),'Croma');
  assert.equal(storeName(652379169,6,.63,.9),undefined);
  assert.equal(storeName(652379168,10,.5,.5),'MystyQ Spa');
  assert.equal(storeName(359770208,8,.39,.79),"Marathi Bana");
  assert.equal(storeName(359770208,8,.39,.89),'Canara Bank');
  assert.equal(storeName(359770208,8,.78,.9),'La Chérie');
  assert.equal(storeName(359770208,9,.39,.89),undefined);
});

test('Croma, the Pride side entrance, Galaxy and the residence have distinct elevations',()=>{
  function wall(id,edge,night){
    const labels=[],paint=[];
    const g={save(){},restore(){},beginPath(){},clip(){},rect(){},fillText(t){labels.push(t);},
      fillRect(...args){assert.ok(args.every(Number.isFinite));paint.push(this.fillStyle);}};
    paintStreetWall(g,{id},286,420,false,true,night,edge);
    return {labels,paint};
  }
  for(const n of [0,.5,1]){
    const front=wall(652379169,7,n),east=wall(652379169,6,n),spine=wall(652379169,4,n);
    assert.ok(front.labels.includes('Croma'));
    assert.ok(east.labels.includes('GATEWAY'));
    assert.ok(!east.labels.includes('Croma'));
    assert.notDeepEqual(east.paint,spine.paint);
    const west=wall(1483440484,3,n);
    assert.ok(west.labels.includes('GALAXY'));
    assert.ok(!wall(1483440484,0,n).labels.includes('GALAXY'));
    assert.notDeepEqual(wall(1389330286,3,n).paint,west.paint);
  }
});
