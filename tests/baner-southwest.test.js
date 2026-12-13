import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {elevation} from '../dist/baner-elevations.js';
import {southwest} from '../dist/baner-southwest.js';
import {southwestGround,southwestStreet,southwestWalls} from '../dist/baner-southwest-street.js';
import {bounds,exterior,indexWorld,iso,makeStops,nearby,placesForMap,prepareDiningBlock,searchText,segment} from '../dist/baner-world.js';
import {prepareSites,siteName} from '../dist/baner-sites.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';
import {perimeter} from '../dist/baner-forecourt.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
prepareSites(map);

test('the stairs and recessed shopfronts on Pancard Club Road have distinct addresses',()=>{
  for(const [i,name] of ['Vimokana','Nua Studio','Elite Hospital','66 High Street Square'].entries())
    assert.equal(siteName(1389631802,8+2*i,.55,.95),name);
  assert.equal(siteName(1197656543,2,.5,.94),"McDonald's Westport");
  assert.equal(siteName(1197656543,2,.5,.67),'UrbanWrk Westport');
  assert.equal(siteName(1533253986,3,.5,.92),'Pulse Medico');
  assert.equal(siteName(1533253986,9,.7,.92),'Shri Vinayak Stationery & Gift Toys');
  assert.equal(siteName(1494542217,3,.48,.95),'Lenskart Sus Road');
  assert.equal(siteName(1494542216,7,.78,.95),'Shiv Sagar Sus Road');
  assert.equal(siteName(-5442,1,.57,.96),'Pind Punjab');
  assert.equal(siteName(1389631899,1,.246,.95),'Cafe Amico');
  assert.equal(siteName(1389631899,1,.304,.95),'Fun Amico');
});

test('the new addresses have walkable approaches in the correct bay and two-way taxi access',()=>{
  const stops=makeStops(map),places=placesForMap(map,stops);
  const paths=createPaths({...map,barriers:perimeter}),taxi=createCabRoutes(map,paths);
  const start=stops[0].approach;
  assert.equal(places.filter(p=>p.name==="K.K's Cafe").length,1);
  assert.equal(places.find(p=>p.name==="K.K's Cafe").id,'western');
  for(const [id,site] of Object.entries(southwest)){
    const b=map.buildings.find(b=>b.id===+id);
    assert.ok(b,id);
    const wall=exterior(b.poly);
    for(const [name,x,y,left=0,right=1,top=0,bottom=1,edge=site.front] of site.doors){
      const hits=places.filter(p=>searchText(p.name)===searchText(name));
      assert.equal(hits.length,1,name);
      const dest=hits[0].approach;
      assert.deepEqual(dest,[x,y],name);
      assert.equal(siteName(b.id,edge,(left+right)/2,(top+bottom)/2),name);
      const a=wall[edge],c=wall[(edge+1)%wall.length];
      const [u,v,d]=segment(x,y,a,c);
      const t=Math.hypot(u-a[0],v-a[1])/Math.hypot(c[0]-a[0],c[1]-a[1]);
      assert.ok(d<8&&t>=left&&t<=right,name);
      assert.ok(paths.canWalk(...dest),name);
      assert.deepEqual(paths.route(start,dest).at(-1),dest,name);
      assert.ok(taxi(start,dest)&&taxi(dest,start),name);
    }
  }
});

const grid=indexWorld(map);
function checkRoad(x,y,pad){
  for(const road of nearby(grid,bounds([[x,y]],15)).roads){
    for(let j=1;j<road.poly.length;j++){
      const d=segment(x,y,road.poly[j-1],road.poly[j])[2];
      assert.ok(d>road.width/2+pad,`road ${road.id} at ${x}, ${y}`);
    }
  }
}
function along([x,y],[u,v],check){
  const steps=Math.ceil(Math.hypot(u-x,v-y)*2);
  for(let i=0;i<=steps;i++)check(x+(u-x)*i/steps,y+(v-y)*i/steps);
}

test('Westport, Treza and the gap buildings clear every adjacent building and road',()=>{
  const westport=map.buildings.filter(b=>b.id===1197656543);
  assert.equal(westport.length,1);
  assert.ok(westport[0].poly.every(([x])=>x>574&&x<597));
  for(const [id,site] of Object.entries(southwest)){
    if(!site.poly)continue;
    const {poly}=map.buildings.find(b=>b.id===+id);
    assert.deepEqual(poly,site.poly);
    const local=nearby(grid,bounds(poly,2)).buildings.filter(b=>b.id!==+id);
    // Check containment in both directions as well as crossed boundaries.
    const around=buildings=>createPaths({...map,roads:[],areas:[],buildings});
    const rest=around(local),inside=around([{id:+id,poly}]);
    for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length];
      assert.ok(rest.clear(a,b),id);
      along(a,b,(x,y)=>checkRoad(x,y,.6));
    }
    for(const b of local)for(const pt of b.poly)assert.ok(inside.canWalk(...pt),`${id} overlaps ${b.id}`);
  }
});

test('southwest props, railings and the high street service drives stay separated',()=>{
  const ground=createPaths(map),paths=createPaths({...map,barriers:perimeter});
  for(const [a,b] of southwestWalls)along(a,b,(x,y)=>{
    checkRoad(x,y,.5);assert.ok(ground.canWalk(x,y),`wall at ${x}, ${y}`);
  });
  for(const id of [855408321,1536093930,1536093931,1536492389,1536492390,772355241,1119579698,475466032]){
    const {poly}=map.roads.find(r=>r.id===id);
    for(let j=1;j<poly.length;j++)assert.ok(paths.clear(poly[j-1],poly[j]),String(id));
  }
  let anchors=0;
  function check(x,y){
    anchors++;
    checkRoad(x,y,.04);assert.ok(ground.canWalk(x,y),`furniture at ${x}, ${y}`);
  }
  const add=()=>{};
  add.vehicle=check;
  southwestStreet({},iso,{night:0},add,()=>true,check,check);
  assert.ok(anchors>300);
});

test('both camera scales can paint each southwest façade, roadside sign and court',()=>{
  const signs=new Set();
  const check=(...args)=>{for(const n of args.flat())if(typeof n==='number')assert.ok(Number.isFinite(n));};
  const g={fillRect:check,beginPath(){},moveTo:check,lineTo:check,stroke(){},fill(){},closePath(){},
    fillText(word,...args){signs.add(word);check(...args);},
    createLinearGradient(...args){check(...args);return {addColorStop:check};}};
  for(const [id,site] of Object.entries(southwest)){
    const b=map.buildings.find(b=>b.id===+id);
    const wall=exterior(b.poly);
    for(const [j,[x,y]] of wall.entries())for(const night of [0,1])for(const scale of [5,14]){
      const [u,v]=wall[(j+1)%wall.length];
      const w=Math.round(Math.hypot(u-x,v-y)*scale),h=Math.round(b.height*scale);
      site.draw(elevation(g,w,h,{night},b.id+j),j,b);
    }
  }
  southwestGround({left:-900,right:1300,top:650,bottom:2050},check,check);
  southwestStreet(g,iso,{night:1},()=>{},()=>true,(x,y,w,paint)=>paint(g,true),()=>{});
  for(const s of ['66 HIGH STREET SQUARE','Elite Hospital','OM CYCLES','BALAJI BHEL','PIND PUNJAB',
    'MEESAH','CAFE AMICO','Fun Amico','LookWell Salon','शिव सागर','WESTPORT'])assert.ok(signs.has(s),s);
  assert.ok([...signs].every(s=>typeof s==='string'));
});
