import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {forecourt,forecourtGround,perimeter} from '../dist/baner-forecourt.js';
import {vendors} from '../dist/baner-vendors.js';
import {camera} from '../dist/baner-camera.js';
import {amarLayout} from '../dist/baner-amar.js';
import {createTraffic} from '../dist/baner-flow.js';
import {streetTemplate} from '../dist/baner-life.js';
import {makeStops,prepareDiningBlock} from '../dist/baner-world.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const road=id=>map.roads.find(r=>r.id===id);
const paths=createPaths({...map,barriers:perimeter});

// Record the actual pavement polygons in a plan view. An apron painted
// over the concrete makes a passing car appear to drive on the sidewalk.
function paving(overview=false){
  const polygons=[];
  let points;
  const c={canvas:{width:1280,height:1600},beginPath(){points=[];},
    moveTo(x,y){points.push([x,y]);},lineTo(x,y){points.push([x,y]);},
    closePath(){},fill(){
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      polygons.push({points,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)});
    },stroke(){},
    save(){},restore(){},transform(){},fillRect(){},setLineDash(){}};
  const project=(x,y)=>[8*(x+80),8*(y+120)];
  forecourtGround(c,project,{left:-80,right:80,top:-120,bottom:80,overview},map.roads);
  return (u,v)=>{
    const [x,y]=project(u,v);
    return polygons.some(({points:poly,left,right,top,bottom})=>{
      if(x<left||x>right||y<top||y>bottom)return false;
      let inside=false;
      for(let i=0,j=poly.length-1;i<poly.length;j=i++){
        const [a,b]=poly[j],[d,e]=poly[i];
        if((b>y)!==(e>y)&&x<a+(d-a)*(y-b)/(e-b))inside=!inside;
      }
      return inside;
    });
  };
}
const paved=paving();

test('Overview moves the front kerb out of the carriageway without moving the side lane or street plan',()=>{
  const street=amarLayout(map.roads).surface;
  const overhead=paving(true);
  assert.ok(paved(0,33.1));
  assert.equal(overhead(0,33.1),false);
  assert.ok(overhead(0,31.75));
  for(const x of [-39.3,-35,-31,-29.1])assert.equal(overhead(x,-15),paved(x,-15));
  assert.equal(amarLayout(map.roads).surface,street);
  assert.equal(paving()(0,33.1),true);
});

test('Gate 3 apron ends at the kerb and both footways follow the bend by the office',()=>{
  assert.equal(paved(-28.5,-41.5),false,'driveway cuts across a traffic lane');
  for(const [x,y] of [[-34.2,-15],[-31.38,-35],[-27.24,-60],[-22.45,-80]]){
    for(const side of [-1,1]){
      assert.ok(paved(x+side*5.1,y),'missing pedestrian shoulder at '+[x,y,side]);
      assert.equal(paved(x+side*3.75,y),false,'kerb intrudes into passing traffic');
    }
  }
});

test('front paving stays behind the carriageway edge and runs through both dropped kerbs',()=>{
  const main=road(239844585);
  for(let x=-34;x<=34;x++){
    const i=main.poly.findIndex(([u])=>u>x);
    const [a,b]=main.poly[i-1],[d,e]=main.poly[i];
    const y=b+(x-a)*(e-b)/(d-a);
    assert.equal(paved(x,y-4.16),false,'pavement on Baner Road at '+x);
    assert.ok(paved(x,y-6.58),'gap in footway at '+x);
  }
});

test('the three access roads stay unobstructed and all gates have a return taxi route',()=>{
  for(const id of [1119551926,1119551927,1119551931]){
    const {poly}=road(id);
    for(let i=1;i<poly.length;i++)assert.ok(paths.clear(poly[i-1],poly[i]),'blocked driveway '+id);
  }
  const cab=createCabRoutes(map,paths),stops=makeStops(map);
  const other=stops.find(s=>s.id==='manipal').approach;
  for(const entry of stops.find(s=>s.id==='amar').entrances.slice(0,3)){
    assert.ok(cab(entry,other)&&cab(other,entry),'taxi access at '+entry);
  }
});

test('bus overhangs and left turns clear the raised kerbs at the Amar crossing',()=>{
  const traffic=createTraffic(map.roads,streetTemplate,map.places);
  const roads=[239844585,250162145,103404832,473560019].map(road);
  const {edges}=amarLayout(map.roads).surface;
  const sizes={bus:[5.8,1.45],car:[2.45,1.1],auto:[1.7,.9],scooter:[1.18,.49]};
  const nearby=(x,y)=>x>=-55&&x<=38&&y>=-106&&y<66;
  const seen=new Set();
  function check(x,y,dx,dy,kind){
    seen.add(kind);
    const [l,w]=sizes[kind];
    for(const [a,b,u,v] of edges){
      if(Math.abs(x-a)>l+2||Math.abs(y-b)>l+2)continue;
      const east=(a+u)/2-x,south=(b+v)/2-y;
      if(Math.abs(east*dx+south*dy)<=l&&Math.abs(east*dy-south*dx)<=w)
        assert.fail(kind+' over kerb at '+[a,b]);
    }
  }
  for(let i=0;i<=960;i++){
    traffic.begin(i/10,[]);
    for(const road of roads)traffic.draw(road,nearby,check);
  }
  assert.equal(seen.size,4);
});

test('parked vehicles fit between the buildings, walls and neighboring vehicles at Amar',()=>{
  const cars=[],fixtures=[];
  const add=(x,y,draw,world)=>{
    if(!world&&x>=-49&&x<=39&&y>=-108&&y<=61)fixtures.push([x,y]);
  };
  const {project}=camera(0,0,620,340,1);
  const state={player:{x:0,y:0},screen:project(0,0),t:0,night:0};
  add.treeShade=(x,y)=>fixtures.push([x,y]);
  add.vehicle=(x,y,dx,dy,kind,id)=>{
    if(x< -49||x>39||y< -108||y>61)return;
    // Match the half-length and half-width of the street sprites, including mirrors.
    const hatch=Math.floor(Math.abs(id)/5)%3===1;
    const [l,w]=kind==='auto'?[1.7,.9]:kind==='car'?hatch?[2.12,.99]:[2.45,1.07]:[1.18,.49];
    const norm=Math.hypot(dx,dy),u=dx/norm,v=dy/norm;
    const axes=[[u,v],[-v,u]],name=kind+' at '+[x,y];
    for(const a of [-l,l])for(const b of [-w,w])
      assert.ok(paths.canWalk(x+a*u-b*v,y+a*v+b*u),'obstructed '+name);
    const span=(a,b)=>l*Math.abs(u*a+v*b)+w*Math.abs(u*b-v*a);
    cars.push({x,y,axes,span,name});
  };
  forecourt({},project,state,add,()=>true);
  vendors({},project,state,add,()=>true);
  assert.ok(cars.length>60);
  for(const [i,car] of cars.entries()){
    const {x,y,axes,span,name}=car;
    for(const [a,b] of fixtures)
      assert.ok(axes.some(([u,v])=>Math.abs((x-a)*u+(y-b)*v)>span(u,v)+.25),'prop inside '+name);
    // On at least one of their four axes the two rectangles must be disjoint.
    for(const other of cars.slice(0,i)){
      const clear=([u,v])=>Math.abs((x-other.x)*u+(y-other.y)*v)>span(u,v)+other.span(u,v);
      assert.ok(axes.some(clear)||other.axes.some(clear),name+' touches '+other.name);
    }
  }
});
