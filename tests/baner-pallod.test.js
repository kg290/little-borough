import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareSites} from '../dist/baner-sites.js';
import {pallod} from '../dist/baner-pallod.js';
import {pallodGround,pallodWalls,pallodObstacles} from '../dist/baner-pallod-street.js';
import {storeName} from '../dist/baner-street-walls.js';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {exterior,segment} from '../dist/baner-world.js';
import {createPaths} from '../dist/baner-path.js';
import {perimeter} from '../dist/baner-forecourt.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
const existing=new Map(map.buildings.map(b=>[b.id,b.measured?b.height:null]));
prepareSites(map);
const sites=map.buildings.filter(b=>pallod[b.id]);

test('the infill at Varsha Park Road and the last shops preserve measured heights and mapped outlines',()=>{
  prepareSites(map);
  assert.equal(map.buildings.filter(b=>pallod[b.id]).length,Object.keys(pallod).length);
  assert.deepEqual(sites.filter(b=>!existing.has(b.id)).map(b=>b.id),[-3350,-3415]);
  for(const b of sites)if(existing.get(b.id))assert.equal(b.height,existing.get(b.id),b.name);
});

test('the entrances follow the corresponding storefront even on a return wall',()=>{
  for(const building of sites){
    const site=pallod[building.id],poly=exterior(building.poly);
    for(const [name,x,y,l=0,r=1,,,i=site.front] of site.doors||[]){
      const a=poly[i],b=poly[(i+1)%poly.length];
      const [u,v,dist]=segment(x,y,a,b);
      const t=Math.hypot(a[0]-u,a[1]-v)/Math.hypot(a[0]-b[0],a[1]-b[1]);
      assert.ok(dist<3&&t>=l&&t<=r,name);
    }
  }
});

test('the two Pride Purple curves, Sapphire and the shops above Subway and Ranka have separate taps',()=>{
  for(const i of [0,1,2])assert.equal(storeName(289375528,i,.5,.86),'Vijay Sales');
  for(const [id,edge,u,v,name] of [
    [359752691,2,.5,.83,'Bata'],[359752691,4,.5,.85,'ICICI Bank'],
    [359752691,3,.5,.45,'Maharashtra Natural Gas Limited'],[359752691,3,.4,.1,'Pride Purple Coronet'],
    [1096888969,3,.2,.83,'Axis Bank'],[1096888969,4,.2,.86,'Baner Cafe'],
    [359752623,3,.5,.57,'Kok-pa Chinese'],[359752623,3,.5,.85,'Subway'],
    [359752690,1,.54,.72,'Ole Ole'],[359752690,1,.54,.88,'Ranka Jewellers'],
    [359752690,3,.24,.94,'Porwal Cycles'],[359752585,5,.92,.7,'Bank of India · Adams Court']
  ])assert.equal(storeName(id,edge,u,v),name,name);
});

test('the Ather workshop, showroom and the shops either side of the Green Park bus stop stay distinct',()=>{
  for(const [id,edge,u,v,name] of [
    [1197656561,1,.55,.8,'Kinetic Green'],[1197656561,2,.5,.8,'Ather Service Centre'],
    [360231846,3,.57,.8,'Ather'],[360231846,3,.9,.8,'Hero Vida'],
    [359728455,2,.09,.83,'Airtel'],[359728455,2,.33,.78,'Vodafone Idea · Shanti Niwas'],
    [359728455,2,.71,.8,'Chitale Bandhu Mithaiwale'],
    [360231895,3,.5,.85,"Dadu's"],[360231893,0,.5,.8,'Anna Idli'],
    [1067604466,3,.71,.9,'Astech Laptop & Security Systems'],[1067604466,3,.5,.8,'Prakash Super Market'],
    [1067604466,3,.5,.3,'Omya Spa & Salon'],[1067604466,2,.75,.4,'SOTC'],
    [365064846,3,.14,.9,'Brewing Bistro'],[365064846,3,.39,.9,'Sia The Dryfruit Store'],
    [365064846,3,.55,.9,'Crazy Cheesy Cafe'],[365064846,3,.75,.9,'Falahaar'],
    [-3415,0,.3,.87,'Balaji Automobiles'],[-3415,0,.77,.8,'Jigri Zayka']
  ])assert.equal(storeName(id,edge,u,v),name,name);
});

test('kerbs and parked vehicles stay out of the driving lanes and all forecourts paint locally',()=>{
  const paths=createPaths({...map,barriers:perimeter}),parked=pallodObstacles();
  for(const [[x,y],[a,b]] of pallodWalls)assert.ok(!paths.canWalk((x+a)/2,(y+b)/2));
  for(const [x,y] of parked)assert.ok(paths.canWalk(x,y),[x,y].join(','));
  for(const road of map.roads){
    if(['rail','footway','path','pedestrian'].includes(road.kind)||
       !road.poly.some(([x,y])=>x>2130&&x<3500&&y>850&&y<1700))continue;
    for(let i=1;i<road.poly.length;i++){
      const a=road.poly[i-1],b=road.poly[i];
      for(const [x,y,k] of parked)if(k>.84)assert.ok(segment(x,y,a,b)[2]>road.width/2+.3,String(road.id));
    }
  }
  const patches=[],collect=(a,b,c,d)=>patches.push([a,b,c,d]);
  pallodGround({left:0,right:2070,top:600,bottom:1300},collect,collect);
  assert.equal(patches.length,0);
  pallodGround({left:2100,right:3470,top:890,bottom:1680},collect,collect);
  assert.ok(patches.length>150);
  assert.ok(patches.flat(2).every(Number.isFinite));
});

test('the main and corner walls including curved signs draw at noon, dusk and night',()=>{
  const labels=new Set();
  const g={save(){},restore(){},translate(){},scale(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},
    createLinearGradient(){return {addColorStop(){}};},
    fillRect(x,y,w,h){assert.ok(Number.isFinite(x+y+w+h)&&w>=0&&h>=0);},
    fillText(label,x,y){assert.ok(Number.isFinite(x+y));labels.add(label);}
  };
  for(const b of sites){
    const poly=exterior(b.poly);
    for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];
      const w=Math.round(14*Math.hypot(x-u,y-v)),h=Math.round(14*b.height);
      for(const n of [0,.5,1])paintStreetWall(g,b,w,h,i===pallod[b.id].front,true,n,i);
    }
  }
  for(const name of ['Ugaoo','AMERICAN TOURISTER','AMAR ARMA GENESIS','MNGL','BANER CAFE','Wadeshwar',
    '45 ICON','Kok-pa','RANKA','PORTIA','SEDEMAC','KINETIC GREEN','शांती निवास','मॉन्जिनीज',
    'Godrej interio','TVS','ANNA IDLI','Dadu’s','BHAIRAVEE','BREWING BISTRO','फलाहार','Jigri Zayka'])
    assert.ok(labels.has(name),name);
});
