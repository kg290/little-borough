import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {amarLayout,front,west} from '../dist/baner-amar.js';
import {assignShopfronts,paintStreetWall} from '../dist/baner-buildings.js';
import {camera,setBearing} from '../dist/baner-camera.js';
import {diningGround} from '../dist/baner-dining.js';
import {forecourt} from '../dist/baner-forecourt.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {customVerge,streetTemplate} from '../dist/baner-life.js';
import {emirusGround} from '../dist/baner-neighbour-emirus.js';
import {overturePlaces} from '../dist/baner-overture.js';
import {storeName} from '../dist/baner-street-walls.js';
import {exterior,indexWorld,makeStops,placesForMap,prepareDiningBlock} from '../dist/baner-world.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
prepareDiningBlock(map);
const grid=indexWorld(map);
assignShopfronts(map,grid);
const places=placesForMap(map,makeStops(map));
prepareFrontages(map,grid,places);

test('the Baner Street directory distinguishes the first floor, gym and Atithi',()=>{
  const plaza=1389330294;
  assert.equal(storeName(plaza,1,.50,53/203),'Marvex Fitness Baner');
  assert.equal(storeName(plaza,1,.50,127/203),'De Dana Dan Restaurant Baner');
  assert.equal(storeName(plaza,1,.50,175/203),'Atithi Pure Veg');
  assert.equal(storeName(plaza,0,.50,175/203),undefined);
  assert.equal(storeName(359719405,0,.62,.72),'DMart');
  assert.equal(storeName(359719405,0,.10,.05),'IDeaS');
  assert.equal(storeName(359719405,0,.53,.05),'Sodales Labs India');
});

function signs(id,edge,night){
  const b=map.buildings.find(q=>q.id===id),ring=exterior(b.poly);
  const [x,y]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
  const density=id===359567759&&edge!==11?7:14;
  const width=Math.round(Math.hypot(x-u,y-v)*density),height=Math.round(b.height*density);
  const names=new Map();
  const g=new Proxy({
    fillText(word,x,y,span){
      assert.ok([x,y,span].every(Number.isFinite)&&span>0);
      names.set(word,[x/width,y/height]);
    },
    fillRect(...box){assert.ok(box.every(Number.isFinite));},
    createLinearGradient(){return {addColorStop(){}};}
  },{get:(g,k)=>g[k]??(()=>{})});
  paintStreetWall(g,b,width,height,Math.abs(u-x)>Math.abs(v-y),false,night,edge);
  return names;
}

test('office and restaurant signs at street and upper levels open their own doors, day and night',()=>{
  for(const [id,edge,word,name] of [
    [359567702,3,'FOOD FARMAISH','Food Farmaish'],
    [359567702,3,'ANTARA SNACKS','Antara Snacks'],
    [359567702,0,'स्नॅक्स','Antara Snacks'],
    [1389631780,0,'UPSOUTH','Upsouth'],
    [1389631780,1,'UPSOUTH','Upsouth'],
    [359567759,0,'Paradigm','Amar Paradigm'],
    [359567759,0,'सिंजेंटा','Syngenta India'],
    [359567759,11,'RECEPTION','Amar Paradigm · Rear entrance'],
    [359567759,13,'FlytBase','FlytBase Labs'],
    [359567759,13,'ALTEN','ALTEN'],
    [359567759,13,'Mylab','Mylab Discovery Solutions'],
    [359567759,13,'315','315Work Avenue'],
    [359567759,13,'syngenta','Syngenta India'],
    [359567759,16,'अल्टेन','ALTEN'],
    [359567759,16,'मायलॅब','Mylab Discovery Solutions'],
    [359567759,16,'वर्क','315Work Avenue'],
    [359567759,16,'सिंजेंटा','Syngenta India'],
    [358553556965,3,'MARATHA SAMRAT','Maratha Samrat'],
    [358553556965,0,'मराठा सम्राट','Maratha Samrat'],
    [359719218,2,'MINDSEED','Mindseed Preschool & Daycare'],
    [1379102888,2,'MITRA','Mitra The Quarter Bar'],
    [1379102888,2,'SAMSUNG','Dynamic Distributors'],
    [1379102888,2,'WOODEN STREET','Wooden Street'],
    [652379169,7,'Croma','Croma'],
    [652379169,7,'क्रोमा','Croma'],
    [652379169,6,'THE BOARDROOM','The Boardroom'],
    [652379169,6,'9F','The Boardroom'],
    [654020977,1,'SPICE FACTORY','Spice Factory'],
    [654020977,1,'FlexifyMe','FlexifyMe'],
    [654020977,1,'KIDZ AVENUE','Kidz Avenue'],
    [654020977,1,'ZEQON','Zeqon'],
    [654020977,1,'MEN’S AVENUE',"Men's Avenue"],
    [359931898,0,'Y','Way Down South'],
    [359931898,3,'W','Way Down South'],
    [359931898,0,'Way Down South','Way Down South']
  ]){
    assert.ok(places.some(p=>p.name===name),name);
    for(const n of [0,.5,1]){
      const pos=signs(id,edge,n).get(word);
      assert.ok(pos,word+' on edge '+edge);
      assert.equal(storeName(id,edge,...pos),name,word);
    }
  }
});

test('Modi Square has an upstairs dining room, a separate lobby and a plain back wall',()=>{
  const id=358553556965;
  assert.ok(signs(id,3,0).get('MARATHA SAMRAT')[1]<.5);
  const studio=overturePlaces.find(p=>p.name==='Ellipsa Fitness Studio');
  assert.match(studio.address,/Modi Square/i);
  for(const edge of [0,3])for(const n of [0,1]){
    const pos=signs(id,edge,n).get('ELLIPSA');
    assert.ok(pos&&pos[1]>.5);
    assert.equal(storeName(id,edge,...pos),studio.name);
  }
  assert.equal(storeName(id,0,.45,.9),'Maratha Samrat');
  assert.equal(storeName(id,3,.45,.9),undefined);
  for(const edge of [1,2]){
    assert.equal(signs(id,edge,0).size,0);
    assert.equal(storeName(id,edge,.5,.2),undefined);
  }
  assert.equal(storeName(654020977,0,.2,.1),undefined);
  assert.equal(storeName(1379102888,2,.6,.53),undefined);
  assert.equal(storeName(652379169,6,.21,.32),undefined);
  assert.equal(storeName(652379169,6,.77,.85),undefined);
  assert.equal(storeName(359719218,0,.5,.65),undefined);
  assert.equal(storeName(359719218,2,.5,.21),undefined);
  assert.equal(storeName(359931898,0,.46,.43),undefined);
  assert.equal(storeName(359931898,3,.43,.65),undefined);
});

test('the Biz Bay office directory and retail doors have separate targets',()=>{
  for(const n of [0,.5,1]){
    const id=359770208,wall=signs(id,8,n);
    for(const [word,name] of [
      ['BANER BIZ BAY','Baner Biz Bay'],['CLOUD INTELLECT','Cloud Intellect'],
      ['CrelioHealth','CrelioHealth'],['Nilons','Nilon’s'],
      ['THORAT’S','Thorat’s Baarbeque Misal'],['La Chérie','La Chérie'],
      ['WE IDLI WALE','We Idli Wale'],["MARATHI BANA","Marathi Bana"],
      ['CSB Bank','CSB Bank'],['CANARA BANK','Canara Bank']
    ]){
      const pos=wall.get(word);
      assert.ok(pos,word);assert.equal(storeName(id,8,...pos),name);
      assert.equal(storeName(id,9,...pos),undefined);
    }
  }
  assert.equal(storeName(359770208,8,144/250,184/196),'We Idli Wale');
  assert.equal(storeName(359770208,8,164/250,184/196),'B-102 · Film studio');
});

function court(x,y,turn,night=0){
  setBearing(turn);
  const {project}=camera(x,y,620,349,.9);
  const signs=[],panels=[];
  const c=new Proxy({
    fillText(text,u,v,width){
      assert.ok([u,v,width].every(Number.isFinite)&&width>0);
      signs.push(text);
    },
    lineTo(u,v){assert.ok(Number.isFinite(u)&&Number.isFinite(v));}
  },{get:(g,k)=>g[k]??(()=>{})});
  const add=(u,v,draw,world)=>{
    if(!world)return;
    const panel=u>=-3.5&&u<=5.5&&Math.abs(v-front(u))<.01;
    if(!panel&&!(u===-21.1&&v===front(u))&&!(u===west(-46)&&v===-46))return;
    c.globalAlpha=1;
    draw();
    if(panel)panels.push(c.globalAlpha);
  };
  add.vehicle=()=>{};
  forecourt(c,project,{player:{x,y},screen:project(x,y),night},add,()=>true);
  return {signs,panels};
}

test('the gate markers face approaching traffic and the wall clears the player in street view',t=>{
  t.after(()=>setBearing(0));
  for(const n of [0,1]){
    assert.ok(court(-26,-41,0,n).signs.includes('GATE · 3'));
    assert.ok(court(-18,25,7,n).signs.includes('GATE · 2'));
  }
  assert.ok(court(4,18,7).panels.some(alpha=>alpha<.5));
  assert.deepEqual(court(4,44,7).panels,[1,1,1,1]);
});

test('pavements use the surveyed bends all the way from Emirus to Modi Square',()=>{
  const road=map.roads.find(r=>r.id===103404832),{lane,half}=amarLayout(map.roads);
  for(const [x,y] of road.poly.filter(([,y])=>y< -114))assert.ok(Math.abs(lane(y)[0]-x)<.001,'bend at '+y);
  const view={left:-42,right:18,top:-305,bottom:-112};
  const paths=[],slabs=[];
  diningGround(view,{path:(...q)=>paths.push(q),slab:(...q)=>slabs.push(q),line(){}},map.roads);
  for(const y of [-276,-242,-209,-174,-135]){
    const intervals=paths.filter(poly=>{
      const ys=poly.slice(0,4).map(p=>p[1]);
      return Math.min(...ys)<y&&Math.max(...ys)>y;
    });
    assert.ok(intervals.length,'missing sidewalk at '+y);
    for(const poly of intervals){
      for(const [x,y] of poly.slice(0,4)){
        assert.ok(Math.abs(x-lane(y)[0])>=half(y)-.01,'inside traffic at '+[x,y]);
      }
    }
  }
  const crossing=slabs.filter(([a,,c])=>a[1]<-159&&c[1]>-157&&Math.abs(a[0]-c[0])<.56&&a[0]>-17&&a[0]<-4);
  assert.ok(crossing.length>=10);
  assert.ok(crossing.every(([a,,c])=>c[1]-a[1]>3.2));
});

test('trees from the crossing road stay out of the Lane 4 carriageway',()=>{
  const {props}=streetTemplate(map.roads.find(r=>r.id===812566417));
  const {lane,half}=amarLayout(map.roads);
  const junction=props.filter(({x,y})=>Math.abs(x-lane(y)[0])<half(y));
  assert.ok(junction.length);
  for(const {x,y} of junction)assert.ok(customVerge(x,y));
});

test('the Emirus garden entrance leads to the school across the access lane, with paving clear of traffic',()=>{
  const road=map.roads.find(r=>r.id===1181726270);
  const [[ax,ay],[bx,by]]=road.poly.slice(-2);
  const mid=x=>ay+(by-ay)*(x-ax)/(bx-ax);
  const paths=[],slabs=[];
  emirusGround({left:-76,right:-25,top:-125,bottom:-115},{
    path:(...q)=>paths.push(q),slab:(...q)=>slabs.push(q),line(){}
  });
  const crossing=slabs.filter(([a,,d])=>a[0]<-67&&d[0]>-65&&a[1]>-121.6&&a[1]<-117.6);
  assert.ok(crossing.length>=6);
  const sidewalk=paths.filter(([a,,d])=>a[0]<-64&&d[0]>-64&&a[1]<-120&&d[1]>-122);
  assert.ok(sidewalk.length);
  for(const path of sidewalk)for(const [x,y] of path.slice(0,4)){
    assert.ok(y<=mid(x)-road.width/2,[x,y]);
  }
  assert.ok(paths.some(([a,,d])=>a[0]>=bx&&d[0]>-26&&a[1]<-121&&d[1]>-115));
});
