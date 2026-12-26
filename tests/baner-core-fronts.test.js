import assert from 'node:assert/strict';
import test from 'node:test';
import {guideSnapshot} from '../scripts/baner-guide-snapshot.mjs';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {storeName,streetWalls} from '../dist/baner-street-walls.js';
import {bounds,exterior,facadeHeight,iso,nearby,segment} from '../dist/baner-world.js';
import {boards,counterFixtures,onBoard,registerBoard} from '../dist/baner-core-boards.js';
import {vendors} from '../dist/baner-vendors.js';
import {camera,setBearing} from '../dist/baner-camera.js';
import {overviewStorefront} from '../dist/baner-render.js';

const {map,guide,paths,grid}=guideSnapshot();
const walls=new Map(map.buildings.map(b=>[b.id,b]));

function labels(id,edge,night,density=14){
  const b=walls.get(id),poly=exterior(b.poly);
  const [x,y]=poly[edge],[u,v]=poly[(edge+1)%poly.length];
  const w=Math.round(Math.hypot(x-u,y-v)*density),h=Math.round(b.height*density);
  const names=new Map(),stack=[];
  let sy=1;
  const ctx=new Proxy({
    save(){stack.push(sy);},restore(){sy=stack.pop();},scale(x,y){sy*=y;},
    createLinearGradient:()=>({addColorStop(){}}),
    fillRect(...args){assert.ok(args.every(Number.isFinite));},
    fillText(text,x,y,width){
      assert.ok([x,y,width].every(Number.isFinite)&&width>0);
      names.set(text,[x/w,y*sy/h]);
    }
  },{get:(o,k)=>o[k]??(()=>{})});
  paintStreetWall(ctx,b,w,h,Math.abs(u-x)>Math.abs(v-y),false,night,edge);
  return names;
}

test('restaurant signs open the mapped branch, with a separate hotel entrance',()=>{
  for(const [id,edge,expected] of [
    [359935319,3,[['SOY AFFAIR','local-soy-affair'],['TOAST OFFICE','ir-z28m124smk'],['IMPERIO','w359935319']]],
    [359935310,3,[['THE RUSTLE NEST','ov-8b62ed70-da3d-4c7e-b139-c3da2e29b38d']]],
    [1389631762,0,[['FEAST INDIA CO.','ir-nhkt7k2xp6']]],
    [359786434,0,[['दावणगिरी','front-davangirilonidosa'],['लोणी डोसा','front-davangirilonidosa']]],
    [1482855408,0,[['TASTE OF','n13706671666'],['SPICEFLIX','ir-bbre48sfd1']]]
  ])for(const n of [0,.5,1]){
    const painted=labels(id,edge,n);
    for(const [word,key] of expected){
      assert.ok(painted.has(word),word);
      const name=storeName(id,edge,...painted.get(word));
      assert.ok(name,word);
      const record=guide.forSpot({name,key:id});
      assert.equal(record?.id,key,word);
      assert.ok(paths.canWalk(...record.approach));
      assert.ok(!record.deliveryOnly&&!record.temporarilyClosed);
    }
  }
  assert.equal(storeName(359935319,1,.2,.85),undefined);
  assert.equal(storeName(359935319,3,.5,.15),undefined);
  assert.equal(storeName(1389631762,2,.5,.88),undefined);
});

test('office plaques and the original lower shops remain distinct at all three light levels',()=>{
  for(const [id,edge] of [[359567759,11],[359770208,8],[652379169,6],[1389330294,1],
    [359719405,0],[1389330295,6],[1122248413,2],[1389631780,1],[359931897,2],[1389631760,3],
    [359786462,0],[1389631745,2],[1567159823,3],[358553556965,0]])for(const n of [0,.5,1]){
    const expected={
      359567759:['Aixial Group','OceanX Global','Square Yards','Syngenta Foundation India'],
      359770208:['Ameya Finishing Solutions','Satya Support','Star Estate','Canara Bank'],
      652379169:['Smartworks Pride Gateway','EmBrio IVF Centre','Holtec Asia','The Boardroom'],
      1389330294:['Aretove Technologies','Regus · 45 Baner Street','Kodesk · 45 Baner Street',
        'Symtrax Software Private Limited','Atithi Pure Veg'],
      359719405:['CloudMoyo','DMart'],
      1389330295:['ONP Silver Homes'],1122248413:['Glow Skin Laser Hair Clinic',"Domino's"],
      1389631780:['Taiso Fitness Baner','Upsouth'],
      359931897:['Sanctus Healthcare'],1389631760:['Acutus Business Advisors LLP'],
      359786462:['Fior Markets','The Brainy Insights','Interior Company',"Annie's Bar and Kitchen",'digiCloud'],
      1389631745:['Exoria Business Centre','Homzinterio','Virtual Zone VR','Olympia Gym & Fitness Zone'],
      1567159823:['Pyramid Axis','Pyramid Lifestyle','UTS Global'],
      358553556965:['Maratha Samrat','Modi Square','Ellipsa Fitness Studio']
    }[id];
    const mapped=new Set([...labels(id,edge,n).values()].map(p=>storeName(id,edge,...p)));
    for(const name of expected){
      assert.ok(mapped.has(name),name);
      const tenant=guide.forSpot({key:id,name});
      assert.equal(tenant.name,name);
      assert.equal(tenant.key,id);
    }
  }
});

test('Overview selects the signed wall under the tap, not the roof or the neighbouring bay',()=>{
  for(const [id,edge,words] of [
    [359935319,0,['SOY AFFAIR','TOAST OFFICE']],
    [359935310,1,['THE RUSTLE NEST']],
    [1389631762,0,['FEAST INDIA CO.']],
    [1389631745,0,['OLYMPIA','VIRTUAL ZONE VR','Homzinterio','EXORIA BUSINESS CENTRE']],
    [1567159823,0,['14 · PYRAMID LIFESTYLE','01 · UTS GLOBAL']],
    [359786462,0,['INTERIOR COMPANY',"ANNIE'S"]]
  ]){
    const b=walls.get(id),poly=b.poly.map(([x,y])=>iso(x,y)),height=facadeHeight(b);
    const points=exterior(poly),[x,y]=points[edge],[u,v]=points[(edge+1)%points.length];
    const select=(a,t)=>overviewStorefront({b,poly,height},x+(u-x)*a,y+(v-y)*a-height*(1-t));
    const painted=labels(id,edge,.5);
    for(const word of words){
      const at=painted.get(word);
      assert.ok(at&&storeName(id,edge,...at),word);
      assert.equal(select(...at),storeName(id,edge,...at),word);
    }
    assert.equal(select(.5,-.06),undefined);
    assert.equal(select(.5,1.08),undefined);
  }
});

test('the street camera keeps the hotel in front of signs across the block',t=>{
  const previous=globalThis.document;
  const context=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??(()=>{})});
  globalThis.document={createElement:()=>({getContext:()=>context})};
  t.after(()=>{globalThis.document=previous;setBearing(0);});
  const b=walls.get(359935319),ring=exterior(b.poly),[x,y]=ring[3],[u,v]=ring[0];
  const cam=camera(155,71,624,351,1.12),scene=streetWalls();
  scene.collect(cam,[b],{night:0},[]);
  for(const [t,name] of [[.18,'Soy Affair Chinese Bistro'],[.5,'FabHotel Imperio'],[.82,'Toast Office by Soy Affair']]){
    const [a,c,d]=cam.project(x+(u-x)*t,y+(v-y)*t,b.height*.26);
    assert.equal(scene.storefront(a,c),name);
    assert.ok(Math.abs(scene.depthAt(a,c)-d)<.15);
  }
  assert.equal(scene.depthAt(-1,0),Infinity);
});

test('fixed hatches block movement, and neither signs nor seats occupy traffic lanes',()=>{
  for(const {poly} of counterFixtures){
    const [x,y]=poly.reduce(([u,v],[a,b])=>[u+a/poly.length,v+b/poly.length],[0,0]);
    assert.ok(!paths.canWalk(x,y));
    assert.ok(paths.canWalk(...paths.restore([x,y])));
  }
  const ids=new Set();
  for(const [id,title,,,x,y,u,v,kind] of boards){
    const place=guide.byId.get(id);
    assert.ok(place&&place.radius<=300&&!place.deliveryOnly&&!place.temporarilyClosed,title);
    assert.ok(!ids.has(place.id)&&paths.canWalk(...place.approach),title);
    assert.ok(Math.hypot(place.approach[0]-x,place.approach[1]-y)<8,title);
    // Walk from the guide's stopping point to the display side. The opposite
    // side of a fixed counter must be solid even if a car or NPC passes by.
    const front=[x-v*.88,y+u*.88];
    assert.ok(paths.canWalk(...front)&&paths.clear(place.approach,front),title);
    if(kind)assert.equal(paths.canWalk(x+v*.8,y-u*.8),false,title);
    ids.add(place.id);
    const half=kind?1.4:1.2;
    for(const t of [-half,0,half]){
      const p=[x+u*t,y+v*t];
      for(const road of nearby(grid,bounds([p],16),'roads').roads){
        if(road.kind==='rail')continue;
        for(let i=1;i<road.poly.length;i++)
          assert.ok(segment(...p,road.poly[i-1],road.poly[i])[2]>road.width/2,title+' on '+road.id);
      }
    }
  }
});

test('drawn street and kiosk signs link to the guide for all active food stops within 300 m',()=>{
  const painted=new Set(),ctx=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??(()=>{})});
  const anchors=[...boards.map(b=>b.slice(4,6)),[-25.1,-99],[-24.3,-96.55],[66.8,62.15],[75.4,65.95]];
  const add=(x,y,draw,world)=>{if(world&&anchors.some(([a,b])=>Math.hypot(x-a,y-b)<1.6))draw();};
  add.sign=sign=>{
    assert.ok(guide.byId.has(sign.id));
    const dx=.8*sign.half,mid=sign.y+dx*sign.slope-sign.height/2;
    assert.ok(onBoard(sign,sign.x+dx,mid));
    assert.ok(!onBoard(sign,sign.x+dx,mid-sign.height));
    assert.ok(!onBoard(sign,sign.x+sign.half+1,mid));
    painted.add(sign.id);
  };
  vendors(ctx,(x,y,z=0)=>[20*x-16*y,4*x+7*y-18*z,35],{night:0,time:16,reduced:true},add,()=>true);
  for(const [id] of boards)assert.ok(painted.has(id),id);
  assert.ok(painted.has('local-cafe-natural')&&painted.has('local-dalcha-rice'));
  // A board seen edge-on is too small to intercept a tap on another facade.
  registerBoard({sign(){assert.fail();}},'edge',[10,20,5],[10,30,5],30,30,1);
  const stops=guide.all.filter(p=>p.radius<=300&&['Food','Cafés'].includes(p.group)&&!p.deliveryOnly&&!p.temporarilyClosed);
  const sites=new Set(stops.map(p=>p.key).filter(Boolean));
  for(const id of sites){
    for(let i=0;i<walls.get(id).poly.length;i++){
      for(const p of labels(id,i,0).values()){
        const name=storeName(id,i,...p);
        if(name)painted.add(guide.forSpot({name,key:id})?.id);
      }
    }
  }
  for(const p of stops)assert.ok(painted.has(p.id),p.name);
});
