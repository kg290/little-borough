import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {vendors} from '../dist/baner-vendors.js';
import {eastMarket} from '../dist/baner-market.js';
import {westBlock,westWalls} from '../dist/baner-west.js';
import {eastBlock,eastWalls} from '../dist/baner-east.js';
import {plazaBlock,plazaWalls} from '../dist/baner-plaza.js';
import {customVerge,streetTemplate} from '../dist/baner-life.js';
import {iso,segment} from '../dist/baner-world.js';
import {camera,turnStreet} from '../dist/baner-camera.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
const road=id=>map.roads.find(r=>r.id===id);
function clearance([x,y],r){
  return Math.min(...r.poly.slice(1).map((p,i)=>segment(x,y,r.poly[i],p)[2]))-r.width/2;
}

test('west lane vendors stay outside the carriageway and clear of both drives',()=>{
  const anchors=[];
  const add=(x,y)=>anchors.push([x,y]);
  add.vehicle=add;
  vendors({},iso,{},add,()=>true);
  assert.ok(anchors.length>10);
  for(const place of anchors)for(const id of [103404832,1119551929,1119551930]){
    assert.ok(clearance(place,road(id))>0,place+' overlaps '+id);
  }
});

test('the district road templates leave vendor placement to the surveyed blocks',()=>{
  const props=map.roads.filter(r=>r.width>=4.5&&r.kind!=='rail').flatMap(r=>streetTemplate(r).props);
  assert.deepEqual(new Set(props.map(p=>p.kind)),new Set(['tree','lamp','scooter']));
  // Two consecutive stall sites on Baner Road stay clear, without shifting the neighbouring lights.
  const row=streetTemplate(road(250162145)).props.filter(p=>p.id>=250162300&&p.id<=250162424);
  assert.deepEqual(row.map(p=>[p.id,p.kind]),[[250162300,'lamp'],[250162393,'tree'],[250162424,'lamp']]);
});

test('the Pride Gateway forecourt and junction have no procedural parked scooters',()=>{
  const anchors=[103404832,250162145].flatMap(id=>streetTemplate(road(id)).props)
    .filter(({x,y,kind})=>x> -74&&x< -50&&y>17&&y<40&&kind==='scooter');
  assert.ok(anchors.length);
  for(const {x,y} of anchors)assert.ok(customVerge(x,y));
});

test('snack counter customers and menu boards stay off the bus lane',()=>{
  const anchors=[],lane=road(239844585);
  const mark=(x,y)=>{if(x>48&&y<.444*x+40)anchors.push([x,y]);};
  const add=()=>{};
  add.vehicle=mark;
  eastMarket({},iso,{},add,()=>true,mark,mark);
  assert.ok(anchors.length>25);
  for(const p of anchors)assert.ok(clearance(p,lane)>.3,p+' on the bus lane');
});

test('western parking, stalls, plantings and walls leave driveways clear',()=>{
  const points=[];
  const mark=(x,y)=>points.push([x,y]);
  const add=()=>{};
  add.vehicle=mark;
  westBlock({},iso,{},add,()=>true,mark,mark);
  assert.ok(points.length>100);
  for(const [a,b,kind] of westWalls)if(kind!=='mesh'){
    for(let i=0;i<=20;i++)mark(a[0]+(b[0]-a[0])*i/20,a[1]+(b[1]-a[1])*i/20);
  }
  for(const id of [239844585,250162145,473559634,473559904,709870960,765769725,1070595840,
    1119512144,1122245845,1122245848,1198581643,1217044825,1217044826]){
    const r=road(id);
    for(const point of points)assert.ok(clearance(point,r)>.35,point+' overlaps road '+id);
  }
});

test('eastern stalls, raised showroom scooters and storefronts stay off the public lanes',()=>{
  const points=[],deck=[];
  const mark=(x,y)=>points.push([x,y]);
  const add=()=>{};
  add.vehicle=(x,y,dx,dy,kind,id,motion,z)=>{
    mark(x,y);
    if(z>0)deck.push([x,y]);
  };
  eastBlock({},iso,{},add,()=>true,mark,mark);
  assert.ok(points.length>90);
  assert.equal(deck.length,15);
  assert.ok(deck.every(([x,y])=>y<125&&(x<237||x>241)));
  for(const [a,b,kind] of eastWalls)if(kind!=='mesh'){
    for(let i=0;i<=20;i++)mark(a[0]+(b[0]-a[0])*i/20,a[1]+(b[1]-a[1])*i/20);
  }
  for(const id of [239844585,250162145,250171844,250171862,250171863,787491168,856237788,1119552225,1119560437,1386913936]){
    const lane=road(id);
    for(const point of points)assert.ok(clearance(point,lane)>.3,point+' overlaps road '+id);
  }
});

test('both sides of the plaza have custom props clear of the traffic and service lanes',()=>{
  const points=[],mark=(x,y)=>points.push([x,y]),add=()=>{};
  add.vehicle=mark;
  plazaBlock({},iso,{},add,()=>true,mark,mark);
  assert.ok(points.length>=130);
  for(const [a,b,kind] of plazaWalls)if(kind!=='mesh'){
    for(let i=0;i<=20;i++)mark(a[0]+(b[0]-a[0])*i/20,a[1]+(b[1]-a[1])*i/20);
  }
  for(const id of [239844585,250162145,250171846,250171853,709201546,787491168,1532678335]){
    const lane=road(id);
    for(const p of points)assert.ok(clearance(p,lane)>.3,p+' overlaps road '+id);
  }
  for(const p of [[270,144],[290,175],[308,186],[333,166],[355,197]])assert.ok(customVerge(...p));
});

test('kiosk steam, the cart cover and the tarp pause with reduced motion',()=>{
  const frame=(t,reduced)=>{
    const panels=new Map(),ctx=new Proxy({fillRect(...r){this.marks.push([...r,this.fillStyle]);}},
      {get:(o,k)=>o[k]??(()=>{})});
    plazaBlock(ctx,iso,{t,reduced},()=>{},()=>true,(x,y,w,paint)=>{
      if(![305.3,334.8,351.2].includes(x))return;
      ctx.marks=[];paint(ctx,true);panels.set(x,ctx.marks);
    },()=>{});
    return panels;
  };
  const a=frame(0,false),b=frame(.36,false);
  assert.equal(a.size,3);
  for(const [x,marks] of a)assert.notDeepEqual(b.get(x),marks);
  assert.deepEqual(frame(.36,true),a);
});

test('both Marathi menu signs and a steaming counter face the passing player',()=>{
  const draw=t=>{
    const text=[],steam=[];
    const ctx=new Proxy({
      fillText(word){text.push(word);},
      fillRect(x,y,w,h){if(y< -18&&h===2&&this.fillStyle==='#fff2d8')steam.push([x,y]);}
    },{get:(o,k)=>o[k]??(()=>{})});
    const add=()=>{};
    add.vehicle=()=>{};
    eastMarket(ctx,iso,{t},add,()=>true,(x,y,w,paint)=>paint(ctx),()=>{});
    assert.ok(text.includes('अंतरा स्नॅक्स')&&text.includes('दालचा राईस')&&text.includes('Rs. 30/-'));
    return steam;
  };
  assert.notDeepEqual(draw(0),draw(.35));
});

test('coffee fascia, fruit and onion load draw in both views without mirrored signs',()=>{
  function check(street,x){
    const labels=[],inks=[];
    const ctx=new Proxy({
      fillText(text){labels.push(text);},
      fillRect(){inks.push(this.fillStyle);},
      transform(a,b,c,d){assert.ok(a*d-b*c>0);}
    },{get:(t,k)=>t[k]??(()=>{})});
    const add=(x,y,draw)=>{if(y===-99||y===-105||y===-84)draw();};
    if(street)add.vehicle=()=>{};
    vendors(ctx,street?camera(x,-99,620,349,1).project:iso,{night:0,t:0},add,()=>true);
    assert.deepEqual(labels,['NATURAL']);
    assert.ok(inks.includes('#f5d78e')&&inks.includes('#b94045'));
  }
  check(false);
  check(true,-44);
  turnStreet(4);
  try{check(true,-22);}finally{turnStreet(4);}
});
