import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {drawDashboard} from '../dist/baner-dashboard.js';
import {indexWorld,nearby} from '../dist/baner-world.js';
import {streetTemplate} from '../dist/baner-life.js';
import {createTraffic} from '../dist/baner-flow.js';

const road={id:15,width:8,kind:'primary',lanes:2,poly:[[-55,8],[-19,0],[25,0]]};
function state(mode='car'){
  return {mode,t:0,night:0,player:{x:0,y:0,fx:1,fy:0},mirrorRoads:[road],
    drive:{gear:3,rpm:3280,speed:15,steer:0},route:[]};
}
function instrument(s,w=620,h=315,unit=2){
  let balance=0;
  const marks=[];
  const g=new Proxy({globalAlpha:1,save(){balance++;},restore(){balance--;}},
    {get(obj,key){
      return obj[key]??((...args)=>{
        assert.ok(args.every(a=>typeof a!=='number'||Number.isFinite(a)),key);
        marks.push([key,obj.fillStyle,obj.strokeStyle,...args]);
      });
    }});
  drawDashboard({width:w,height:h,clientWidth:w*unit,clientHeight:h*unit,getContext:()=>g},s);
  assert.equal(balance,0);
  return {marks,text:marks.filter(m=>m[0]==='fillText').map(m=>m[3])};
}

test('all cockpits report drivetrain state at rest, at speed and in reverse',()=>{
  for(const mode of ['car','motorcycle','scooter']){
    const s=state(mode);
    for(const [gear,speed,expected] of [[3,15,'3'],[0,0,'N'],[-1,-4,'R']]){
      Object.assign(s.drive,{gear,speed});
      const {text}=instrument(s);
      assert.ok(text.includes(String(Math.round(Math.abs(speed)*3.6))));
      assert.ok(text.includes(expected),mode+' gear '+expected);
    }
    const before=instrument(s).marks;
    s.drive.rpm=6900;
    assert.notDeepEqual(instrument(s).marks,before);
  }
});

test('lamps and wipers follow their switches and remain steady with reduced motion',()=>{
  const s=state();
  s.rain=true;s.drive.wipers=false;s.t=.15;
  const parked=instrument(s).marks;
  for(const key of ['wipers','braking','headlights','indicator','hazards']){
    s.drive[key]=key==='indicator'?-1:true;
    assert.notDeepEqual(instrument(s).marks,parked,key);
    s.drive[key]=false;
  }
  s.reduced=true;
  Object.assign(s.drive,{wipers:true,hazards:true});
  const steady=instrument(s).marks;
  s.t=.57;Object.assign(s.drive,{pitch:.1,suspension:.25,roll:.5});
  assert.deepEqual(instrument(s).marks,steady);
});

test('mirrors sample each road once, reject traffic in front and reflect movement and road bends',()=>{
  for(const mode of ['car','motorcycle','scooter']){
    const s=state(mode);
    let calls=0,x=-18;
    s.traffic={draw(r,visible,paint){
      calls++;assert.equal(r,road);
      assert.ok(!visible(12,0));assert.ok(!visible(-80,0));assert.ok(visible(x,1));
      paint(x,1,1,0,'car',4,{speed:5,opacity:1});
    }};
    const first=instrument(s).marks;
    assert.equal(calls,1);
    x=-9;
    const second=instrument(s).marks;
    assert.notDeepEqual(first,second);
    s.traffic=undefined;
    const noTraffic=instrument(s).marks;
    assert.notDeepEqual(noTraffic,second);
    s.mirrorRoads=[{...road,poly:[[-55,-18],[-19,0],[25,0]]}];
    assert.notDeepEqual(instrument(s).marks,noTraffic);
  }
});

test('a close auto stays visible while its front wheel samples across the near plane',()=>{
  const s=state();
  s.rain=true;s.night=.8;
  // Its nose is 1.02 m behind the eye, but the forward tyre probe
  // reaches 0.96 m. The painter needs a finite point for the wheel span.
  s.traffic={draw(r,visible,paint){
    paint(-2.72,0,1,0,'auto',7,{speed:2,distance:4,opacity:1});
  }};
  const {marks}=instrument(s,330,714,390/330);
  assert.ok(marks.some(([key,ink])=>key==='ellipse'&&ink==='#16191f'));
});

test('a passing bus stays in the mirror until its tail clears the near plane',()=>{
  const s=state();
  function seen(x){
    s.traffic={draw(r,visible,paint){
      if(visible(x,-2.8))paint(x,-2.8,1,0,'bus',11,{speed:10,distance:18,doors:0,t:1});
    }};
    return instrument(s).marks.some(([key,ink])=>key==='fill'&&ink==='#318260');
  }
  assert.ok(seen(-8));
  assert.ok(seen(-2.5));
  assert.ok(seen(1));
  assert.ok(!seen(6));
});

test('portrait instrument clusters clear both rows of touch controls',()=>{
  for(const [width,height] of [[320,680],[390,844],[430,920]]){
    const unit=width/330,h=Math.round(height/unit);
    for(const mode of ['car','scooter','motorcycle']){
      const {marks}=instrument(state(mode),330,h,unit);
      const centre=marks.find(([kind,,,x,y])=>kind==='translate'&&x===165&&y>h/2);
      const scale=marks.find(([kind,,,k])=>kind==='scale'&&k>0)[3];
      const pedals=44+10+Math.min(72,Math.max(54,.16*width))+20;
      assert.ok(height-(centre[4]+24*scale)*unit>pedals,mode+' at '+width);
    }
  }
});

test('the live grid feeds moving traffic and visible walls without advancing from a mirror draw',()=>{
  const map=JSON.parse(readFileSync('dist/baner.json')),grid=indexWorld(map);
  const traffic=createTraffic(map.roads,streetTemplate,map.places,[],grid);
  const [x,y,fx,fy]=streetTemplate(map.roads.find(r=>r.id===239844585)).at(810,0);
  const {roads,buildings}=nearby(grid,{left:x-78,right:x+78,top:y-78,bottom:y+78});
  const player={x,y,fx,fy},focus={...player,z:0,speed:14};
  const s={...state(),player,traffic,mirrorRoads:roads,mirrorBuildings:buildings};
  function snapshot(){
    const cars=[];
    for(const r of roads)traffic.draw(r,()=>true,(x,y,dx,dy,kind,id)=>cars.push([id,x,y]));
    return cars;
  }
  traffic.begin(15,[[x,y,1.12,2.51,0,fx,fy]],12,'realistic',focus,player);
  const before=snapshot(),first=instrument(s).marks;
  assert.ok(before.length);
  assert.notDeepEqual(first,instrument({...s,mirrorBuildings:[]}).marks);
  assert.deepEqual(snapshot(),before);
  traffic.begin(15.25,[[x,y,1.12,2.51,0,fx,fy]],12,'realistic',focus,player);
  assert.notDeepEqual(instrument(s).marks,first);
});
