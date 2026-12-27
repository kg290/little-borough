import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWalkers} from '../dist/baner-walkers.js';
import {createTraffic} from '../dist/baner-flow.js';
import {createPaths} from '../dist/baner-path.js';
import {streetTemplate} from '../dist/baner-life.js';
import {perimeter,west} from '../dist/baner-forecourt.js';
import {amarLayout,roadExtent} from '../dist/baner-amar.js';
import {plazaObstacles} from '../dist/baner-plaza.js';
import {indexWorld,makeStops,nearby,placesForMap,segment} from '../dist/baner-world.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
const paths=createPaths({...map,barriers:perimeter});
const roads=nearby(indexWorld(map),{left:-120,top:-120,right:120,bottom:120}).roads;
const {stops}=createTraffic(map.roads,streetTemplate,map.places);
const places=placesForMap(map,makeStops(map));
const walkers=createWalkers(paths,streetTemplate,map.roads,stops,places);
const visible=()=>true;

test('a minute of foot traffic near Amar uses continuous paths clear of walls, buildings and parking',()=>{
  let samples=0,rests=0;
  const {lane,half}=amarLayout(map.roads);
  const previous=new Map(),paces=new Set();
  const parked=[[9,35.31],[25,42.44],[5,58],[-25,-31],[-28.4,-84],[-25.1,-99],[-23.2,-105]];
  for(let frame=0;frame<1200;frame++){
    for(const road of roads)walkers(road,frame/20,visible,(x,y,dx,dy,kind,id,motion)=>{
      const prev=previous.get(id);
      if(prev){
        assert.equal(prev.frame,frame-1,'a pedestrian vanished or shares an ID');
        assert.ok(Math.hypot(prev.x-x,prev.y-y)<=.1,'jump in route');
        assert.ok(motion.distance>=prev.distance);
      }
      previous.set(id,{x,y,frame,distance:motion.distance});
      if(Math.hypot(x,y)>120)return;
      samples++;
      assert.equal(kind,'walk');
      assert.ok(paths.canWalk(x,y),'blocked '+road.id+' at '+[x,y]);
      for(const [u,v] of parked)assert.ok(Math.hypot(x-u,y-v)>1.45,'parked vehicle or stall at '+[u,v]);
      assert.ok(Math.abs(Math.hypot(dx,dy)-1)<1e-6);
      if(road.id===103404832&&y>=-106&&y<=12){
        assert.ok(x<west(y)-2.4,'scooter stand at '+[x,y]);
        const side=Math.sign(x-lane(y)[0]);
        if(y<=7.1)assert.ok(side*(x-lane(y,side*half(y))[0])>.12,'walking in traffic at '+[x,y]);
      }
      if(!motion.speed)rests++;
      paces.add(Math.round(motion.speed*10));
    });
  }
  assert.ok(samples>35000,samples+' samples');
  assert.ok(rests>0&&rests<samples*.35);
  assert.ok(paces.size>=8);
});

test('the western Baner footways stop at busy side lanes and leave bus doors clear',()=>{
  const west=(x,y)=>x>=-325&&x<=-45&&Math.abs(y-37-.41*x)<30;
  const platforms=stops.filter(p=>west(p.x,p.y)&&p.roadId);
  assert.equal(platforms.length,4);
  const lanes=map.roads.filter(r=>[239844585,250162145,103404832,473559904,765769725].includes(r.id));
  const segments=lanes.flatMap(r=>r.poly.slice(1).map((p,i)=>({a:r.poly[i],b:p,r})))
    .filter(({a,b})=>Math.min(a[0],b[0])< -30&&Math.max(a[0],b[0])> -340);
  const waiting=new Set();
  let samples=0;
  for(let i=0;i<900;i++)for(const road of lanes)walkers(road,i/10,west,(x,y,dx,dy,kind,id,{speed})=>{
    samples++;
    for(const {a,b,r} of segments){
      if(x<Math.min(a[0],b[0])-8||x>Math.max(a[0],b[0])+8)continue;
      const side=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
      assert.ok(segment(x,y,a,b)[2]>roadExtent(r,y,side)+.16,'walks into '+r.id+' at '+[x,y]);
    }
    for(const p of platforms)if(road.id===p.roadId){
      const along=(x-p.x)*p.dx+(y-p.y)*p.dy;
      assert.ok(Math.abs(along)>1.9,'blocking the front door at '+p.name);
      if(!speed&&Math.hypot(x-p.x,y-p.y)<4.5&&dy*p.dx-dx*p.dy>.97)waiting.add(p.id);
    }
  });
  assert.ok(samples>23500,samples+' western samples');
  assert.equal(waiting.size,platforms.length);
});

test('walkers turn progressively around a bend while staying on their clear path',()=>{
  const road=map.roads.find(r=>r.id===856685152);
  const last=new Map();
  for(let i=0;i<1000;i++)walkers(road,i/20,visible,(x,y,dx,dy,kind,id)=>{
    const prev=last.get(id);
    if(prev)assert.ok(dx*prev.dx+dy*prev.dy>Math.cos(.2),'abrupt reversal at '+[x,y]);
    last.set(id,{dx,dy});
  });
  assert.ok(last.size);
});

test('foot traffic is deterministic and shares broad pavements in pairs',()=>{
  const walk=createWalkers(paths,streetTemplate,map.roads,stops,places);
  function crowd(t,list){
    const people=new Map();
    for(const road of list)walk(road,t,visible,(x,y,dx,dy,kind,id,{speed})=>people.set(id,[x,y,dx,dy,speed]));
    return people;
  }
  const first=crowd(2,roads),later=crowd(3,roads);
  assert.deepEqual(crowd(2,roads.slice().reverse()),first);
  const close=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1.7&&a[4]>0&&Math.abs(a[4]-b[4])<.05;
  const pair=[...first].some(([i,a])=>[...first].some(([j,b])=>i!==j&&close(a,b)&&close(later.get(i),later.get(j))));
  assert.ok(pair);
});

test('a blocked walkway is split before walkers are scheduled and stays cached',()=>{
  const road={id:200,width:8,oneway:true,poly:[[0,0],[110,0]]};
  const obstacle={poly:[[47,-12],[48,-12],[48,0],[47,0]]};
  let checks=0;
  const local=createPaths({roads:[road],buildings:[obstacle]});
  const walk=createWalkers({...local,clear(a,b){checks++;return local.clear(a,b);}},streetTemplate);
  const sides=new Map();
  let planned;
  for(let t=0;t<180;t++){
    walk(road,t,visible,(x,y,dx,dy,kind,id)=>{
      assert.ok(y< -4);
      assert.ok(local.canWalk(x,y));
      if(sides.has(id))assert.equal(x<47,sides.get(id));
      sides.set(id,x<47);
    });
    if(!t)planned=checks;
    assert.equal(checks,planned);
  }
  assert.equal(new Set(sides.values()).size,2);
  assert.ok(checks>0);
});

const east=(x,y)=>x>124&&x<370&&Math.abs(y-45-.4*x)<30;
test('shoppers leave the kerb, face a public counter and return without blocking the approach',()=>{
  const anchors=places.filter(p=>p.approach&&p.approach[0]>130&&p.approach[0]<360);
  const visits=new Map(),previous=new Map(),finished=new Set();
  const lanes=map.roads.filter(r=>[239844585,250162145].includes(r.id));
  const east=(x,y)=>x>124&&x<370&&Math.abs(y-45-.4*x)<30;
  for(let i=0;i<1800;i++)for(const road of lanes)walkers(road,i/10,east,(x,y,dx,dy,kind,id,{speed,distance})=>{
    const prev=previous.get(id);
    if(prev?.i===i-1){
      assert.ok(Math.hypot(x-prev.x,y-prev.y)<.17&&distance>=prev.distance);
      assert.ok(dx*prev.dx+dy*prev.dy>Math.cos(.37),'sharp turn at '+[x,y]);
      assert.ok(paths.clear([prev.x,prev.y],[x,y]));
    }
    previous.set(id,{i,x,y,dx,dy,distance});
    const visit=visits.get(id);
    if(visit?.frames>=20){
      if(Math.hypot(x-visit.x,y-visit.y)>5)finished.add(visit.name);
      return;
    }
    if(speed)return;
    for(const {name,approach:[a,b]} of anchors){
      const d=Math.hypot(a-x,b-y);
      if(d<1||d>2.2||((a-x)*dx+(b-y)*dy)/d<.97)continue;
      if(visit?.i===i-1&&visit.name===name){visit.i=i;visit.frames++;}
      else visits.set(id,{i,x,y,name,frames:1});
      break;
    }
  });
  for(const name of ['A Taste of Indore','Nisarg Misal','Achal Leela-Darshan','Icon Tower','Shrileela Plaza',
    'Ranade Capital','Aria Tower','Tiara Spaces','Paan shop','Shree Capital'])assert.ok(finished.has(name),name);
});

test('shopfront traffic clears parked scooters, stallholders, other walkers and side lanes',()=>{
  const lanes=nearby(indexWorld(map),{left:114,top:55,right:390,bottom:245}).roads
    .filter(r=>r.kind!=='rail'&&r.width>=4.5&&r.poly.some(p=>east(...p)));
  const segments=lanes.flatMap(r=>r.poly.slice(1).map((b,i)=>({a:r.poly[i],b,r})))
    .filter(({a,b})=>Math.min(a[0],b[0])<380&&Math.max(a[0],b[0])>110);
  const stalls=[[143,91.45],[145.6,92.42],[148.8,93.8],[151.3,94],[154.8,95.35],
    [171,100.8],[176.6,103],[178.2,104.6],[179.8,105.24],[196.1,111.79],[198,112.47],[240.2,125.6],
    [334.8,165.7,1.6],...plazaObstacles()];
  let samples=0;
  for(let i=0;i<1200;i++){
    const others=[];
    for(const road of lanes)walkers(road,i/10,east,(x,y,dx,dy,kind,id,{speed})=>{
      assert.ok(speed<=1.68);
      for(const [u,v] of others)assert.ok((x-u)**2+(y-v)**2>.9**2,'overlap at '+[x,y]);
      for(const [u,v,r=.9] of stalls){
        if(Math.abs(x-u)<r)assert.ok((x-u)**2+(y-v)**2>=r*r,'walked into '+[u,v]+' at '+[x,y]);
      }
      for(const {a,b,r} of segments){
        if(x<Math.min(a[0],b[0])-7||x>Math.max(a[0],b[0])+7)continue;
        const side=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);
        assert.ok(segment(x,y,a,b)[2]>roadExtent(r,y,side)+.13,'on '+r.id+' at '+[x,y]);
      }
      others.push([x,y]);samples++;
    });
  }
  assert.ok(samples>30000);
});

test('a blocked shop approach leaves the kerb route intact and a frozen frame repeatable',()=>{
  const road=map.roads.find(r=>r.id===239844585);
  const wall={poly:[[318,158],[327,158],[327,158.4],[318,158.4]]};
  const local=createPaths({...map,barriers:[...perimeter,wall]});
  const walk=createWalkers(local,streetTemplate,map.roads,stops,places);
  const near=(x,y)=>x>315&&x<351&&y>153&&y<180;
  function frame(t){
    const people=[];
    walk(road,t,near,(x,y,dx,dy,kind,id)=>{
      assert.ok(local.canWalk(x,y));
      assert.ok(Math.hypot(x-323,y-156)>2,'walked through the closed shopfront');
      people.push([id,x,y,dx,dy]);
    });
    return people;
  }
  const frozen=frame(0);
  assert.equal(frozen.length,2);
  for(let i=1;i<=800;i++)frame(i/10);
  assert.deepEqual(frame(0),frozen);
});
