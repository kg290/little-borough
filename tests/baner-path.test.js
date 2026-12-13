import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createPaths} from '../dist/baner-path.js';
import {makeStops} from '../dist/baner-world.js';

const road=(poly,options={})=>({kind:'residential',width:6,poly,...options});
const box=(x,y,w,h)=>({poly:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});

function verify(paths,start,end){
  const route=paths.route(start,end);
  assert.deepEqual(route.at(-1),end,'must reach '+end);
  let length=0,a=start;
  for(const b of route){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    assert.ok(d>0,'duplicate waypoint at '+b);
    const count=Math.ceil(d/.4);
    for(let i=1;i<=count;i++){
      const x=a[0]+(b[0]-a[0])*i/count,y=a[1]+(b[1]-a[1])*i/count;
      assert.ok(paths.canWalk(x,y),'obstructed at '+x+','+y);
    }
    length+=d;a=b;
  }
  return length;
}

test('a route or street lookup finishes a partially prepared network',()=>{
  const map={roads:[road(Array.from({length:160},(_,i)=>[i*2,0]))]};
  const deadline={timeRemaining:()=>0};
  const paths=createPaths(map);
  assert.equal(paths.warmup(deadline),false);
  assert.ok(paths.canWalk(0,0));
  assert.deepEqual(paths.nearest(276,2),[276,0]);
  assert.equal(paths.warmup(deadline),true);
  const early=createPaths(map);
  assert.equal(early.warmup(deadline),false);
  assert.deepEqual(early.route([1,0],[310,0]),paths.route([1,0],[310,0]));
  assert.equal(early.warmup(deadline),true);
  assert.equal(verify(early,[1,0],[310,0]),309);
});

test('project onto public streets between junctions and stay in the 2 km disk',()=>{
  const paths=createPaths({roads:[
    road([[-50,3],[30,3]],{access:'private'}),road([[0,0],[50,0]],{kind:'rail'}),
    road([[0,10],[2200,10]])
  ]});
  assert.deepEqual(paths.nearest(15,2),[15,10]);
  assert.ok(paths.canWalk(2000,0));
  assert.ok(!paths.canWalk(1500,1500));
  const edge=paths.nearest(2111,10);
  assert.ok(edge[0]>1999&&paths.canWalk(...edge));
  verify(paths,[15,10],[1300,10]);
});

test('walk around an angled building even when its edge cuts a narrow diagonal',()=>{
  const paths=createPaths({roads:[],buildings:[
    {poly:[[0,0],[5,1],[7,6],[2,5]]}, {...box(10,10,4,4),kind:'train_station'}
  ]});
  assert.ok(paths.canWalk(.1,4));
  assert.ok(!paths.canWalk(3,2));
  assert.ok(paths.canWalk(11,11));
  const length=verify(paths,[-3,3],[10,3]);
  assert.ok(length>13&&length<20);
});

test('cross water on a bridge and follow connected public road vertices',()=>{
  const water={...box(-30,-2500,60,5000),kind:'water'};
  const roads=[road([[-120,40],[-80,40],[-50,0]]),road([[-50,0],[50,0]],{bridge:true}),road([[50,0],[80,40],[120,40]])];
  const paths=createPaths({roads,areas:[water]});
  assert.ok(paths.canWalk(0,2)&&!paths.canWalk(0,4));
  assert.equal(verify(paths,[-100,40],[100,40]),240);
  const cut=createPaths({roads:roads.filter(r=>!r.bridge),areas:[water]});
  assert.deepEqual(cut.route([-100,40],[100,40]),[]);
});

test('a river or stream blocks the full painted width except on a bridge or above a culvert',()=>{
  for(const [kind,half] of [['river',10],['stream',1.5]]){
    const water={kind,poly:[[0,-60],[0,0],[0,80]]};
    const roads=[road([[-25,0],[25,0]],{bridge:true})];
    const paths=createPaths({roads,areas:[water]});
    assert.ok(paths.canWalk(0,2.9)&&!paths.canWalk(0,3.1));
    assert.ok(paths.canWalk(half+.1,22)&&!paths.canWalk(half-.1,22));
    assert.ok(paths.clear([-24,1],[24,1]));
    assert.ok(!paths.clear([-24,22],[24,22]));
    assert.deepEqual(paths.restore([0,12]),[0,0]);
    assert.ok(createPaths({roads,areas:[{...water,tunnel:true}]}).canWalk(0,12));
  }
});

test('Ramnadi crossings, elevated stations and the original neighbourhood stay connected',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const paths=createPaths(map);
  for(const pos of [[2708.1,1441.8],[577.8,543.8]]){
    assert.ok(!paths.canWalk(...pos));
    const restored=paths.restore(pos);
    assert.ok(restored&&paths.canWalk(...restored));
    assert.ok(Math.hypot(pos[0]-restored[0],pos[1]-restored[1])<120);
  }
  for(const id of [1481226992,1481571376]){
    const station=map.buildings.find(b=>b.id===id);
    assert.equal(station.kind,'train_station');
  }
  for(const r of map.roads){
    if(!r.bridge&&!['trunk','primary','secondary','tertiary'].includes(r.kind))continue;
    if(r.kind==='rail'||r.access==='private')continue;
    for(let i=1;i<r.poly.length;i++){
      const a=r.poly[i-1],b=r.poly[i];
      if(paths.region.contains(...a)&&paths.region.contains(...b))
        assert.ok(paths.clear(a,b),r.name+' '+r.id+' blocked at '+a);
    }
  }
});

test('mapped underpasses open only the corridor below the building',()=>{
  const poly=[[-25,0],[25,0]],building=box(-12,-10,24,20);
  for(const [layer,attributes] of [[1,{}],[0,{layer:-1}],[0,{tunnel:'building_passage'}]]){
    const buildings=[{...building,layer}],roads=[road(poly,attributes)];
    const paths=createPaths({roads,buildings});
    assert.ok(paths.canWalk(0,2.9)&&!paths.canWalk(0,3.1));
    assert.ok(paths.clear(...poly)&&!paths.clear([-25,4],[25,4]));
    assert.equal(verify(paths,...poly),50);
    assert.ok(!createPaths({roads,buildings,barriers:[box(-1,-1,2,2)]}).canWalk(0,0));
  }
  assert.ok(!createPaths({roads:[road(poly)],buildings:[building]}).clear(...poly));
  assert.ok(!createPaths({roads:[road(poly,{access:'private'})],buildings:[{...building,layer:1}]}).canWalk(0,0));
});

test('Tukai Mata trail, Laxman Nagar, service canopies and lower-level paths remain open',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const paths=createPaths(map);
  for(const id of [112862515,250171878,1119511264,1566768743,1384308341,1387430790]){
    const {poly}=map.roads.find(r=>r.id===id);
    for(let i=1;i<poly.length;i++)assert.ok(paths.clear(poly[i-1],poly[i]),id+' at '+poly[i]);
  }
});

test('the Baner Road spawn connects to mapped landmarks, the museum and opposite edges',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const paths=createPaths(map),start=makeStops(map).find(stop=>stop.id==='amar').approach;
  assert.ok(paths.canWalk(...start));
  const landmarks=map.buildings.filter(b=>b.landmark);
  assert.ok(landmarks.some(b=>b.landmark==='stadium'));
  landmarks.push(map.places.find(p=>p.kind==='museum'));
  for(const {x,y} of landmarks){
    const end=paths.nearest(x,y);
    const length=verify(paths,start,end);
    assert.ok(length<Math.hypot(...end)*2.5+250,'oversize detour to '+end);
  }
  const west=paths.nearest(-1800,0),east=paths.nearest(1800,0);
  assert.ok(verify(paths,west,east)>3000);
});

test('every pair of featured stops has a walkable route in both directions',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const paths=createPaths(map),stops=makeStops(map);
  for(const from of stops){
    assert.ok(paths.canWalk(...from.approach),from.name);
    for(const to of stops){
      if(from===to)continue;
      verify(paths,from.approach,to.approach);
    }
  }
});
