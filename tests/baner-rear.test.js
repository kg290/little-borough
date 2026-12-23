import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareDiningBlock,publicWay,routeLength,segment,makeStops,placesForMap} from '../dist/baner-world.js';
import {workBarriers,vendingBays} from '../dist/baner-neighborhood.js';
import {forecourt,perimeter} from '../dist/baner-forecourt.js';
import {createPaths} from '../dist/baner-path.js';
import {amarLayout} from '../dist/baner-amar.js';
import {camera} from '../dist/baner-camera.js';
import {vendors} from '../dist/baner-vendors.js';
import {crossingActive,furniture,treePits} from '../dist/baner-rear.js';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {storeName} from '../dist/baner-street-walls.js';
import {animateBuilding} from '../dist/baner-window-light.js';
import {createTraffic} from '../dist/baner-flow.js';
import {streetTemplate,updateTraffic} from '../dist/baner-life.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareDiningBlock(map);
const works=workBarriers(map,perimeter);
const paths=createPaths({...map,barriers:[...perimeter,...works.barriers,...vendingBays]});
const {edges}=amarLayout(map.roads).surface;
const gate=[-24,-41],biz=[-35,-66],kiosk=[-22,-99],rear=[21,-100],home=[39,-131];
const cars=[],add=()=>{};
add.vehicle=(x,y,dx,dy,kind)=>{
  if(x< -40||x>55||y> -40||y< -138)return;
  const [l,w]=kind==='car'?[2.45,1.1]:kind==='auto'?[1.7,.9]:[1.18,.49];
  const d=Math.hypot(dx,dy);
  cars.push({x,y,l,w,u:dx/d,v:dy/d});
};
const {project}=camera(5,-106,620,350,1);
const state={player:{x:5,y:-106},screen:project(5,-106),night:0,t:1};
for(const draw of [forecourt,vendors])draw({},project,state,add,()=>true);

function parked(x,y,r){
  return cars.find(o=>Math.abs((x-o.x)*o.u+(y-o.y)*o.v)<o.l+r&&
    Math.abs((y-o.y)*o.u-(x-o.x)*o.v)<o.w+r);
}

for(const order of [[gate,biz,kiosk,rear],[rear,kiosk,biz,gate]]){
  test('the measured walk from '+order[0]+' clears parked vehicles and raised kerbs',()=>{
    const lengths=[];
    for(let i=1;i<order.length;i++){
      let start=order[i-1];
      const route=paths.route(start,order[i]);
      lengths.push(routeLength(start,route));
      for(const end of route){
        assert.ok(paths.clear(start,end));
        const steps=Math.ceil(routeLength(start,[end])*6);
        for(let j=0;j<=steps;j++){
          const x=start[0]+(end[0]-start[0])*j/steps,y=start[1]+(end[1]-start[1])*j/steps;
          const car=parked(x,y,.29);
          if(car)assert.fail('walk through parked vehicle at '+[car.x,car.y]);
        }
        for(const [x,y,u,v] of edges)
          assert.ok(segment((x+u)/2,(y+v)/2,start,end)[2]>.32,'raised kerb at '+[x,y]);
        start=end;
      }
    }
    if(order[0]===rear)lengths.reverse();
    for(const [i,ref] of [27.31,35.47,46.33].entries())
      assert.ok(Math.abs(lengths[i]-ref)<.2,'leg '+i+' measured '+lengths[i]);
  });
}

test('the B-102 board points to the actual studio entry and the arcade stays open',()=>{
  const name=storeName(359770208,8,164/250,169/196);
  assert.equal(name,'B-102 · Film studio');
  const shops=placesForMap(map,makeStops(map)).filter(p=>p.key===359770208);
  const door=shops.find(p=>p.name===name).approach;
  assert.ok(paths.clear(biz,door));
  for(const shop of shops)assert.ok(!parked(...shop.approach,.3),shop.name+' behind parked vehicle');
  for(let y=biz[1];y>=door[1];y-=.15)assert.ok(!parked(biz[0],y,.3));
});

test('a flush crossing through both actual gates keeps the two streets distinct',()=>{
  for(const offset of [-.8,0,.8]){
    const a=[rear[0]+offset,rear[1]],b=[home[0]+offset,home[1]];
    assert.ok(paths.clear(a,b));
    for(const [x,y,u,v] of edges)
      assert.ok(segment((x+u)/2,(y+v)/2,a,b)[2]>.32,'raised kerb in crossing at '+[x,y]);
  }
  assert.ok(crossingActive({x:33.4,y:-121.3}));
  for(const [x,y] of [rear,home,[38.9,-124.7],[28.2,-117.7]])assert.ok(!crossingActive({x,y}));
  for(const [x,y] of [[21,-115.4],[44,-127],[43.3,-90],[49.7,-90]])
    assert.equal(paths.canWalk(x,y),false,'missing boundary at '+[x,y]);
  for(const id of [1119551926,1119551928,250171833]){
    const road=map.roads.find(r=>r.id===id);
    if(id!==250171833)assert.ok(!publicWay(road));
    for(let i=1;i<road.poly.length;i++)assert.ok(paths.clear(road.poly[i-1],road.poly[i]));
  }
});

test('both carriageways retain their full width between the two compounds',()=>{
  for(const id of [1119551928,250171833]){
    const {poly:[[x,y],[u,v]],width}=map.roads.find(r=>r.id===id);
    const k=(width/2)/Math.hypot(u-x,v-y),dx=(y-v)*k,dy=(u-x)*k;
    for(let j=-1;j<=1;j+=.25){
      const a=[x+j*dx,y+j*dy],b=[u+j*dx,v+j*dy];
      assert.ok(paths.clear(a,b),'obstruction on '+id+' at lane offset '+j*width/2);
      for(const [a1,b1] of treePits)assert.ok(segment(a1,b1,a,b)[2]>1.12);
    }
  }
  for(const [,x,y] of furniture)assert.ok(!paths.canWalk(x,y),'fixture missing at '+[x,y]);
});

test('waiting at the dropped kerb holds traffic at the lines, then releases both directions',()=>{
  const street=map.roads.find(r=>r.id===250171833);
  const traffic=createTraffic(map.roads,streetTemplate,map.places);
  const s={traffic,mode:'walk',time:10,player:{x:30.8,y:-116.9}};
  const stopped=new Set(),resumed=new Set();
  for(let i=0;i<=480;i++){
    if(i===301)s.player={x:21,y:-100};
    s.t=i/10;
    updateTraffic(s);
    traffic.draw(street,()=>true,(x,y,dx,dy,kind,id,m)=>{
      if(x>70)return;
      const gap=Math.abs(x-33.4)-m.half;
      if(i<=300){
        assert.ok(gap>4.45,'vehicle entered the reserved crossing at '+[x,y]);
        if(gap<5.45&&m.speed<.1)stopped.add(Math.sign(dx));
      }else if(gap<0)resumed.add(Math.sign(dx));
    });
  }
  assert.equal(stopped.size,2);
  assert.equal(resumed.size,2);
});

// Survey a car's swept rectangle through two tangent arcs, from the
// west lane onto the private drive, then south into the reserved ramp.
function vehicleTrace(){
  const track=[];
  function straight(x,y,u,v){
    const yaw=Math.atan2(v-y,u-x),n=Math.ceil(Math.hypot(u-x,v-y)*5);
    for(let i=0;i<n;i++)track.push([x+(u-x)*i/n,y+(v-y)*i/n,yaw]);
  }
  function bend(x,y,start,end,r){
    const inset=r*Math.tan((end-start)/2);
    const a=x-inset*Math.cos(start),b=y-inset*Math.sin(start);
    const cx=a-r*Math.sin(start),cy=b+r*Math.cos(start);
    if(track.length)straight(...track.at(-1).slice(0,2),a,b);
    for(let i=0;i<=64;i++){
      const yaw=start+(end-start)*i/64;
      track.push([cx+r*Math.sin(yaw),cy-r*Math.cos(yaw),yaw]);
    }
  }
  bend(-12.5,-112,Math.atan2(-11.5,3.8),Math.atan2(1.6,9.2),5.6);
  straight(...track.at(-1).slice(0,2),5.9,-108.8);
  bend(46.5,-108.8+40.6*6.1/45.6,Math.atan2(6.1,45.6),Math.PI/2,5.6);
  straight(...track.at(-1).slice(0,2),46.5,-84);
  return track;
}

test('a 4.9 by 2.16 m car clears both turns in either direction',()=>{
  const trace=vehicleTrace();
  for(const [frames,direction] of [[trace,1],[trace.slice().reverse(),-1]])for(const [x,y,yaw] of frames){
    const dx=Math.cos(yaw)*direction,dy=Math.sin(yaw)*direction;
    if(x>36)assert.ok(segment(x,y,rear,home)[2]>Math.hypot(2.45,1.08)+.8,'turn over crossing');
    for(const side of [-1.08,1.08])for(const forward of [-2.45,0,2.45]){
      const u=x+forward*dx-side*dy,v=y+forward*dy+side*dx;
      assert.ok(paths.canWalk(u,v),'corner clips obstacle at '+[u,v]);
      assert.ok(!parked(u,v,.06),'corner clips parked car at '+[u,v]);
    }
    for(const [a,b,u,v] of edges){
      if(Math.abs(a-x)>4||Math.abs(b-y)>4)continue;
      const east=(a+u)/2-x,south=(b+v)/2-y;
      if(Math.abs(east*dx+south*dy)<=2.45&&Math.abs(east*dy-south*dx)<=1.08)
        assert.fail('car over raised kerb at '+[a,b]);
    }
  }
});

test('entrance glazing, human-scale signs and individually lit panes stay on the correct facades',()=>{
  for(const [id,edge,span,name] of [[359770248,2,41.8,'CROSSWINDS'],[359567759,11,28.9,'AMAR PARADIGM']]){
    const b=map.buildings.find(b=>b.id===id);
    for(const density of [5,14]){
      const w=Math.round(span*density),h=Math.round(b.height*density);
      const labels=[],colors=new Set(),g={
        save(){},restore(){},beginPath(){},rect(){},clip(){},
        fillRect(x,y,a,d){
          assert.ok([x,y,a,d].every(Number.isInteger));
          assert.ok(x>=0&&y>=0&&x+a<=w&&y+d<=h,'overdraw at '+[id,x,y,a,d]);
          colors.add(this.fillStyle);
        },
        fillText(t){labels.push(t);}
      };
      g.canvas={getContext:()=>g};
      paintStreetWall(g,b,w,h,true,true,1,edge);
      assert.ok(labels.includes(name)&&labels.includes('प्रवेश'));
      assert.ok(colors.size>20);
      colors.clear();
      animateBuilding(g.canvas,{time:19,t:0});
      assert.ok(colors.size>1,'no evening lights');
      colors.clear();
      animateBuilding(g.canvas,{time:4,t:0});
      assert.ok(colors.has('#192e45'),'windows still burning after closing');
    }
  }
});
