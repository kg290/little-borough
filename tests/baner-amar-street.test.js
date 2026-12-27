import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {forecourt,forecourtGround,perimeter} from '../dist/baner-forecourt.js';
import {vendors} from '../dist/baner-vendors.js';
import {camera} from '../dist/baner-camera.js';
import {amarLayout,roadExtent,roadShoulder} from '../dist/baner-amar.js';
import {createDriving} from '../dist/baner-driving.js';
import {bodies,trafficBody} from '../dist/baner-vehicles.js';
import {kalamkarWalls} from '../dist/baner-kalamkar-street.js';
import {createTraffic} from '../dist/baner-flow.js';
import {streetTemplate} from '../dist/baner-life.js';
import {makeStops,prepareDiningBlock,segment} from '../dist/baner-world.js';
import {createPaths} from '../dist/baner-path.js';
import {createCabRoutes} from '../dist/baner-cabs.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const road=id=>map.roads.find(r=>r.id===id);
const paths=createPaths({...map,barriers:perimeter});

// Record the actual pavement polygons in a plan view. An apron painted
// over the concrete makes a passing car appear to drive on the sidewalk.
function paving(overview=false,x0=0,y0=0){
  const polygons=[];
  let points;
  const c={canvas:{width:1280,height:1600},beginPath(){points=[];},
    moveTo(x,y){points.push([x,y]);},lineTo(x,y){points.push([x,y]);},
    closePath(){},fill(){
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      polygons.push({points,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)});
    },stroke(){},
    save(){},restore(){},transform(){},fillRect(){},setLineDash(){}};
  const project=(x,y)=>[8*(x-x0+80),8*(y-y0+120)];
  forecourtGround(c,project,{left:x0-80,right:x0+80,top:y0-120,bottom:y0+80,overview},map.roads);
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

test('shop aprons and parked bodies keep both Baner carriageways clear around bends',()=>{
  const pair=[road(239844585),road(250162145)],lanes=pair.map(streetTemplate);
  const {north}=amarLayout(map.roads);
  let checked=0;
  for(let x0=-520;x0<1130;x0+=140){
    const y0=north(x0)[1]+5,pavedHere=paving(false,x0,y0);
    const {project}=camera(x0,y0,620,340,1);
    const state={player:{x:x0,y:y0},screen:project(x0,y0),t:0,night:0};
    for(const lane of lanes)for(let d=.4;d<lane.length;d+=.7){
      const [x,y]=lane.at(d,-4.89);
      if(Math.abs(x-x0)<70)assert.ok(!pavedHere(x,y),'shop paving on the shoulder at '+[x,y]);
    }
    const add=()=>{};
    add.vehicle=(x,y,u,v,kind,id)=>{
      if(Math.abs(x-x0)>70)return;
      const {half,width}=trafficBody(kind,id)??bodies.scooter;
      const length=Math.hypot(u,v);
      for(const r of pair)for(let i=1;i<r.poly.length;i++){
        const a=r.poly[i-1],b=r.poly[i];
        if(segment(x,y,a,b)[2]>9)continue;
        for(const f of [-half,half])for(const s of [-width,width]){
          const east=x+(f*u-s*v)/length,south=y+(f*v+s*u)/length;
          assert.ok(segment(east,south,a,b)[2]>=5.1,'parked '+kind+' on road at '+[x,y]);
        }
        checked++;
      }
    };
    const visible=(x,y,r)=>Math.hypot(x-x0,y-y0)<r+100;
    forecourt({},project,state,add,visible,()=>{});
    vendors({},project,state,add,visible,()=>{});
  }
  assert.ok(checked>50);
});

test('wider Baner shoulders keep their inner divider and leave walkable space outside',()=>{
  const main=[239844585,250162145,52875949,944756615,276154595,327073035,345742762,345742763];
  for(const id of main)assert.equal(roadShoulder(road(id)),.6);
  for(const r of map.roads.filter(roadShoulder)){
    const t=streetTemplate(r),id=r.id;
    assert.equal(roadExtent(r,0,1),r.width/2);
    assert.equal(roadExtent(r,0,-1),r.width/2+.6);
    const offsets=[0,main.includes(id)?.48:.35];
    for(let d=.2;d<t.length;d+=.5)for(const extra of offsets){
      const [x,y]=t.at(d,-r.width/2-.6-extra);
      if(!paths.region.contains(x,y))continue;
      assert.ok(paths.canWalk(x,y),id+' blocked at '+[x,y]);
    }
  }
  assert.ok(map.roads.filter(r=>!r.oneway||r.kind==='residential'||r.bridge).every(r=>!roadShoulder(r)));
});

test('Baner–Balewadi Road arcade planters sit on the footpath and leave both through lanes open',()=>{
  const r=road(345742763),t=streetTemplate(r);
  const planters=kalamkarWalls.filter(([[x,y],,kind])=>kind==='planter'&&x>520&&x<540&&y>240);
  assert.equal(planters.length,2);
  for(const [a,b] of planters)for(const [x,y] of [a,b]){
    const d=segment(x,y,r.poly[1],r.poly[2])[2];
    assert.ok(d>r.width/2+.6+.38&&d<r.width/2+2.1);
  }
  const [x,y,fx,fy]=t.at(18.5,0),s={player:{x,y,fx,fy},mode:'walk',t:0};
  const sim=createDriving(map,paths);
  assert.ok(sim.enter(s,'car'));
  for(let i=0;i<360;i++)sim.step(s,1/60,0,1);
  assert.ok(s.drive.distance>55&&s.player.y>295);
});

test('Overview and street cameras share the same outside kerbs and dropped driveways',()=>{
  const street=amarLayout(map.roads).surface;
  const overhead=paving(true);
  assert.equal(paved(0,33.1),false);
  assert.equal(overhead(0,33.1),false);
  assert.ok(overhead(0,31.75));
  for(let x=-34;x<=34;x+=4)for(let y=10;y<72;y+=2)assert.equal(overhead(x,y),paved(x,y));
  for(const x of [-39.3,-35,-31,-29.1])assert.equal(overhead(x,-15),paved(x,-15));
  assert.equal(amarLayout(map.roads).surface,street);
  assert.equal(paving()(0,33.1),false);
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

test('the west lane flares into Baner Road after the stands without overlapping either kerb',()=>{
  const r=road(103404832),t=streetTemplate(r);
  assert.equal(roadExtent(r,6,1),4.25);
  assert.equal(roadExtent(r,15,1),5.15);
  for(let d=10;d<19;d+=.1)for(const side of [-1,1]){
    const [,y]=t.at(d,0),p=t.at(d,side*(roadExtent(r,y,side)-.18));
    assert.equal(paved(...p),false,'sidewalk covers the lane at '+p);
    assert.ok(paths.canWalk(...p));
  }
});

test('front paving stays behind the carriageway edge and runs through both dropped kerbs',()=>{
  const main=road(239844585);
  for(let x=-34;x<=34;x++){
    const i=main.poly.findIndex(([u])=>u>x);
    const [a,b]=main.poly[i-1],[d,e]=main.poly[i];
    const y=b+(x-a)*(e-b)/(d-a);
    assert.equal(paved(x,y-5.35),false,'pavement on Baner Road at '+x);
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
    const {half:l,width:w}=trafficBody(kind,id)??bodies.scooter;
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
