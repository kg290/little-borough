import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTraffic} from '../dist/baner-flow.js';
import {bodies,overlap,trafficBody} from '../dist/baner-vehicles.js';
import {streetTemplate,updateTraffic} from '../dist/baner-life.js';
import {indexWorld} from '../dist/baner-world.js';

const straight={id:51,kind:'primary',name:'Baner Road',width:9,oneway:true,poly:[[-400,0],[400,0]]};
const data=JSON.parse(readFileSync('dist/baner.json'));
function cruise(road=straight,mode='balanced'){
  const map={roads:[road],areas:[],buildings:[]};
  const traffic=createTraffic(map.roads,streetTemplate,[],[],indexWorld(map));
  const s={player:{x:0,y:0,fx:1,fy:0},mode:'walk',trafficDensity:mode,traffic,time:13,t:0};
  const cars=()=>{
    const rows=[];
    traffic.draw(road,()=>true,(x,y,dx,dy,kind,id,m)=>rows.push({x,y,dx,dy,kind,...trafficBody(kind,id),id,...m}));
    return rows;
  };
  function frame(){
    updateTraffic(s);
    const rows=cars();
    s.t+=1/30;
    return rows;
  }
  return {s,frame,cars};
}

test('a horn requests space in the faster lane and a gradual, signalled merge to the left',()=>{
  const {s,frame}=cruise();
  const ahead=frame().find(c=>c.kind==='car'&&c.y>0&&Math.abs(c.x)<25);
  assert.ok(ahead);
  s.mode='car';s.drive={model:'hatch',speed:ahead.speed};s.hornAt=s.t;
  Object.assign(s.player,{x:ahead.x-22,y:ahead.y});
  let last=ahead,firstMove=false,warned=false,mid=0;
  for(let i=0;i<120;i++){
    const car=frame().find(c=>c.id===ahead.id);
    assert.ok(car);
    if(car.y<last.y-.005)firstMove=true;
    if(!firstMove&&car.indicator===-1)warned=true;
    if(Math.abs(car.y)<2)mid++;
    assert.ok(Math.abs(last.y-car.y)<.22);
    assert.ok(Math.abs(Math.hypot(car.dx,car.dy)-1)<1e-5);
    s.player.x+=s.drive.speed/30;last=car;
  }
  assert.ok(warned&&mid>=16&&last.y< -2);
  assert.equal(last.indicator,0);
});

test('a fast approach between lanes never invites a car to cut across the player',()=>{
  const {s,frame}=cruise();
  frame();s.mode='car';s.drive={model:'hatch',speed:25};s.hornAt=0;
  Object.assign(s.player,{x:-45,y:0});
  for(let i=0;i<270;i++){
    for(const c of frame())assert.ok(!overlap(s.player.x,0,1,0,bodies.hatch.width,bodies.hatch.half,c),'cut-in '+c.id);
    s.player.x+=25/30;
  }
});

test('on a two-way road, a slower vehicle can edge left without crossing the kerb or centre',()=>{
  const {s,frame}=cruise({...straight,width:8.5,oneway:false,kind:'residential',name:'Pickup lane'});
  const front=frame().find(c=>c.y<0&&c.x> -100&&c.x<110);
  assert.ok(front);
  s.mode='car';s.drive={model:'hatch',speed:front.speed};s.hornAt=s.t;
  Object.assign(s.player,{x:front.x-14,y:front.y});
  let left=0;
  for(let i=0;i<100;i++){
    const car=frame().find(c=>c.id===front.id);
    assert.ok(car.y<0&&Math.abs(car.y)+car.width<4.25);
    s.player.x+=s.drive.speed/30;
    left=Math.max(left,front.y-car.y);
  }
  assert.ok(left>.45,'gave '+left+' metres');
});

test('oncoming traffic gives an overtaking player room but keeps to the road',()=>{
  const {s,frame}=cruise({...straight,width:8.5,oneway:false,kind:'residential',name:'Office lane'});
  const front=frame().find(c=>c.y>0&&c.kind!=='bus'&&Math.abs(c.x)<180);
  assert.ok(front);
  s.mode='car';s.drive={model:'hatch',speed:17};
  Object.assign(s.player,{x:front.x-38,y:.25});
  let room=0;
  for(let i=0;i<72;i++){
    const car=frame().find(c=>c.id===front.id);
    assert.ok(car.y>0&&Math.abs(car.y)+car.width<4.25);
    if(Math.abs(car.x-s.player.x)<4)room=Math.max(room,car.y-front.y);
    s.player.x+=s.drive.speed/30;
  }
  assert.ok(room>.5,'gave '+room+' metres');
});

test('lane changes leave space in both queues, carry the same car through and clear slower traffic',()=>{
  const {s,frame}=cruise(straight,'realistic');
  const started=new Map(),ended=new Set();
  let overtakes=0;
  for(let i=0;i<1200;i++){
    const rows=frame().filter(c=>Math.abs(c.x)<210);
    for(const [j,c] of rows.entries()){
      if(c.indicator&&c.manoeuvre){
        assert.ok(c.kind!=='bus');
        if(!started.has(c.id))started.set(c.id,Math.sign(c.y));
        if(c.manoeuvre==='pass')overtakes++;
      }else if(started.has(c.id)&&Math.sign(c.y)!==started.get(c.id))ended.add(c.id);
      for(let k=j+1;k<rows.length;k++){
        const b=rows[k];
        assert.ok(!overlap(c.x,c.y,c.dx,c.dy,c.width,c.half,b),'overlap at '+s.t+' car '+c.id+'/'+b.id);
      }
    }
  }
  assert.ok(ended.size&&overtakes);
});

test('bypass freight and local traffic follow distinct speed profiles',()=>{
  const highway=data.roads.find(r=>r.id===52875674);
  const road={...highway,poly:[[-1200,0],[1200,0]]};
  const fast=cruise(road).frame(),slow=cruise({...straight,width:6,kind:'residential',name:'Local lane',oneway:false}).frame();
  assert.ok(fast.some(c=>c.kind==='truck'&&c.y<0));
  assert.ok(fast.some(c=>c.speed>16)&&slow.every(c=>c.speed<9));
  assert.ok(new Set(fast.map(c=>c.style)).size>=4);
});

test('balanced traffic starts with openings between passing and slow vehicles',()=>{
  const cars=cruise({...straight,poly:[[-1200,0],[1200,0]]}).frame();
  const slow=cars.filter(c=>c.y<0),fast=cars.filter(c=>c.y>0);
  assert.ok(slow.length>20&&fast.length>20);
  for(const car of fast)assert.ok(!slow.some(other=>Math.abs(car.x-other.x)<5));
});

test('a clear lane on the left lets traffic get around a stopped driver on the right',()=>{
  for(const [roadId,at,offset,seconds] of [[239844585,880,2.48,12],[123612104,520,11/3,15]]){
    const road=data.roads.find(r=>r.id===roadId);
    const [x,y,fx,fy]=streetTemplate(road).at(at,offset);
    const traffic=createTraffic(data.roads,streetTemplate,data.places,[],indexWorld(data));
    const s={player:{x,y,fx,fy},mode:'car',drive:{model:'sedan',speed:0},trafficDensity:'balanced',traffic,time:13};
    const behind=new Set(),passed=new Set();
    for(let i=0;i<=seconds*10;i++){
      s.t=i/10;updateTraffic(s);
      traffic.draw(road,()=>true,(u,v,dx,dy,kind,id)=>{
        const gap=(u-x)*fx+(v-y)*fy,side=(v-y)*fx-(u-x)*fy;
        if(gap< -15&&Math.abs(side)<1)behind.add(id);
        if(gap>5&&behind.has(id))passed.add(id);
        assert.ok(!overlap(x,y,fx,fy,bodies.sedan.width,bodies.sedan.half,
          {x:u,y:v,dx,dy,...trafficBody(kind,id)}));
      });
    }
    assert.ok(passed.size,'no vehicle passed on '+roadId);
  }
});

test('bypass cars stay solid, unique and moving across a seven metre survey connector',()=>{
  const roads=[[-400,0],[0,7],[7,400]].map(([a,b],i)=>({...straight,id:204+i,
    kind:'trunk',width:11,name:i===1?'Westerly Diversion':'Katraj - Dehu Road Bypass',poly:[[a,0],[b,0]]}));
  const traffic=createTraffic(roads,streetTemplate,[],[],indexWorld({roads,areas:[],buildings:[]}));
  const s={player:{x:3,y:11,fx:1,fy:0},mode:'walk',trafficDensity:'balanced',traffic,time:13};
  const seen=new Map(),passed=new Set();
  for(let i=0;i<450;i++){
    s.t=i/30;updateTraffic(s);
    const frame=new Set();
    for(const road of roads)traffic.draw(road,()=>true,(x,y,dx,dy,kind,id,m)=>{
      if(Math.abs(x)>40)return;
      assert.ok(!frame.has(id));
      frame.add(id);
      assert.equal(m.opacity,1);
      if(x< -4)seen.set(id,true);
      if(x>11&&seen.has(id))passed.add(id);
    });
  }
  assert.ok(passed.size>=2);
});

test('queued traffic can signal, move around a stopped player and rejoin the road',()=>{
  const {s,frame}=cruise({...straight,id:42,kind:'trunk',width:11,lanes:3,
    name:'Katraj - Dehu Road Bypass',poly:[[-300,0],[300,0]]});
  s.mode='car';s.drive={model:'hatch',speed:0};s.player.y=-11/3;
  const behind=new Set(),passed=new Set();
  for(let i=0;i<570;i++){
    for(const c of frame()){
      if(c.x< -10&&c.y< -3)behind.add(c.id);
      if(c.x>5&&behind.has(c.id))passed.add(c.id);
      assert.ok(!overlap(0,s.player.y,1,0,bodies.hatch.width,bodies.hatch.half,c));
    }
  }
  assert.ok(passed.size>=1);
});
