import test from 'node:test';
import assert from 'node:assert/strict';
import {guideSnapshot} from '../scripts/baner-guide-snapshot.mjs';
import {createPhone} from '../dist/baner-phone.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {routeLength,travelTime} from '../dist/baner-world.js';
import * as atlas from '../dist/baner-atlas.js';
import {routeBearing,bindSurface,samePin,savedPin} from '../dist/baner-navigation.js';
import {viewTurn,setBearing,worldAxes} from '../dist/baner-camera.js';

const {map,guide,paths}=guideSnapshot();
const place=name=>guide.atlas.catalog.find(p=>p.name===name);
const origin=place('Amar Paradigm').approach;

test('saving two businesses at the same entrance survives a reload and removing one',t=>{
  const items=new Map(),oldDocument=globalThis.document;
  const oldStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  t.after(()=>{
    if(oldDocument)globalThis.document=oldDocument;
    else delete globalThis.document;
    if(oldStorage)Object.defineProperty(globalThis,'localStorage',oldStorage);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    setItem:(key,value)=>items.set(key,value),getItem:key=>items.get(key)
  }});
  globalThis.document={addEventListener(){}};
  const s={},open=()=>createPhone({s,paths,profile:{primary:true}});
  const first=place('Mitra The Quarter Bar'),second=place('Heaven Rooftop & Club');
  assert.deepEqual(first.approach,second.approach);
  const phone=open();phone.favorite(first);phone.favorite(second);
  assert.equal(s.savedPlaces.length,2);
  const restored=open();
  assert.deepEqual(s.savedPlaces.map(p=>guide.forSpot(p).id),[second.guideId,first.guideId]);
  assert.equal(s.savedPlaces[0].key,second.key);
  assert.equal(s.savedPlaces[0].dishNames,undefined);
  restored.favorite(first);
  assert.deepEqual(s.savedPlaces.map(p=>p.guideId),[second.guideId]);
});

test('Sanjot defaults to the walk, with a separate longer cab path and no pickup detour for a driver',()=>{
  const end=place('Sanjot').approach,direct=paths.route(origin,end);
  const plan=createCabRoutes(map,paths)(origin,end);
  const walk=atlas.routePreview(origin,direct,plan,'walk');
  const cab=atlas.routePreview(origin,direct,plan,'cab');
  const drive=atlas.routePreview(origin,direct,plan,'drive');
  assert.deepEqual(walk.points,direct);
  assert.equal(walk.length,routeLength(origin,direct));
  assert.ok(cab.length>walk.length*3);
  assert.equal(walk.eta,travelTime('walk',walk.length));
  assert.deepEqual(cab.points,[...plan.pickup,...plan.drive,...plan.dropoff]);
  assert.deepEqual(drive.points,plan.drive);
  assert.equal(drive.length,routeLength(origin,plan.drive));
  assert.deepEqual(atlas.routePreview(origin,direct,null,'drive').points,[]);
});

test('the route arrow agrees with the camera, including diagonal and rotated streets',()=>{
  const player={x:13,y:-7};
  const bearing=(route,overview=false)=>routeBearing({player,route,overview});
  const original=viewTurn;
  try{
    for(let i=0;i<8;i++){
      setBearing(i);
      for(const [right,forward,angle] of [[0,10,0],[10,10,45],[10,0,90],[0,-10,180],[-10,0,270]]){
        const [dx,dy]=worldAxes(right,forward);
        // Ignore the point just behind the player at a tight turn.
        assert.equal(bearing([[12,-7],[13+dx,-7+dy]]),angle);
      }
      assert.equal(bearing([[23,-7]],true),135);
    }
    assert.equal(bearing([]),null);
  }finally{setBearing(original);}
});

test('fitted routes include both ends and bends outside the direct corridor',()=>{
  const route=[[4,6],[590,-340],[-115,705],[4.5,6]];
  for(const [w,h] of [[761,560],[310,150],[232,230],[318,346]]){
    const {cx,cy,scale}=atlas.routeFrame(route,w,h);
    for(const [x,y] of route){
      const sx=(x-cx)*scale+w/2,sy=(y-cy)*scale+h/2;
      assert.ok(sx>=29&&sx<w-29);
      assert.ok(sy>=Math.min(84,h*.31)-1&&sy<h-Math.min(68,h*.25)+1);
    }
  }
});

test('surface recognises taps only on the primary pointer with no drag, cancellation or second contact',()=>{
  const actions=[],events={};
  const canvas={
    setPointerCapture(){},
    addEventListener(name,fn){events[name]=fn;},
    getBoundingClientRect:()=>({left:10,top:25,width:120,height:80})
  };
  const release=bindSurface(canvas,{
    tap:(x,y)=>actions.push(['tap',x,y]),start:()=>42,
    pan:(origin,dx,dy)=>actions.push(['pan',origin,dx,dy]),zoom:inward=>actions.push(['zoom',inward])
  });
  const p={pointerId:1,isPrimary:true,clientX:60,clientY:60,button:0};
  const down=extra=>canvas.onpointerdown({...p,...extra}),up=extra=>canvas.onpointerup({...p,...extra});
  down();up({clientX:64});assert.deepEqual(actions.splice(0),[['tap',54,35]]);
  down();canvas.onpointermove({...p,clientX:73});canvas.onpointermove(p);up();
  assert.deepEqual(actions.splice(0),[['pan',42,13,0],['pan',42,0,0]]);
  down({button:2});up({button:2});
  down();down({isPrimary:false,pointerId:2});up();up({pointerId:2});
  down();canvas.onlostpointercapture(p);up();
  down();canvas.onpointercancel(p);up();
  down();up({clientX:104});
  down({clientX:11});up({clientX:8});
  down();release();up();
  canvas.onwheel({ctrlKey:true,deltaY:-100});canvas.onwheel({metaKey:true,deltaY:3});
  assert.deepEqual(actions,[]);
  canvas.onwheel({deltaY:-100,preventDefault(){actions.push('captured');}});
  assert.deepEqual(actions,['captured',['zoom',true]]);
});

test('station bookmarks keep the platform ID and old dropped pins remain removable',()=>{
  const station={id:'rail-3',station:{id:13647113368},name:'High Street Metro',approach:[302,-434]};
  const saved=savedPin(station);
  assert.equal(saved.stationId,station.station.id);
  assert.ok(samePin(station,saved));
  const old={id:'favorite:302/-434',name:'Pin 302 / -434',approach:station.approach};
  const pin=savedPin({name:'Dropped pin',approach:station.approach});
  assert.ok(samePin(pin,old));assert.ok(!samePin(pin,station));
  assert.ok(!samePin({guideId:'first',id:'shared'}, {guideId:'second',id:'shared'}));
});

test('atlas keeps a clear player marker and reveals nearby entrances as the map zooms in',()=>{
  const locations=[[2,4],[51,4],[52,5],[60,4],[900,5]].map(approach=>({approach}));
  assert.deepEqual(atlas.mapMarkers(locations,[0,0],1,0,0,300,200),[locations[1]]);
  assert.deepEqual(atlas.mapMarkers(locations,[0,0],2,0,0,300,200),[locations[1],locations[3]]);
  assert.deepEqual(atlas.mapMarkers(locations,[0,0],2,900,5,300,200),[locations[4]]);
  const edges=[[-149,10],[126,-70],[-119,76],[0,-70],[0,45]].map(approach=>({approach}));
  assert.deepEqual(atlas.mapMarkers(edges,[0,0],1,0,0,300,200),[edges[4]]);
});
