import test from 'node:test';
import assert from 'node:assert/strict';
import {drawDashboard} from '../dist/baner-dashboard.js';

function ride(model){
  const mode=['sport','hatch','suv','sedan'].includes(model)?'car':model;
  return {mode,t:.2,player:{x:0,y:0,fx:1,fy:0},night:0,
    drive:{model,speed:5,steer:0,rpm:3245,gear:2,distance:1234.5},
    mirrorRoads:[{id:23,kind:'primary',width:8,poly:[[-60,0],[10,0]]}]};
}

function render(s,w=620,h=315,unit=2){
  const marks=[],text=[];
  let balance=0;
  const ctx=new Proxy({save(){balance++;},restore(){balance--;}},{
    get(g,k){
      return g[k]??((...args)=>{
        assert.ok(args.every(a=>typeof a!=='number'||Number.isFinite(a)),k);
        if(k==='fillText')text.push(args[0]);
        marks.push([k,g.fillStyle,g.strokeStyle,...args]);
      });
    }
  });
  drawDashboard({width:w,height:h,clientWidth:w*unit,clientHeight:h*unit,getContext:()=>ctx},s);
  assert.equal(balance,0);
  return {marks,text};
}

test('the bicycle computer shows speed and distance without a gearbox or engine',()=>{
  const s=ride('bike'),day=render(s);
  for(const label of ['18','km/h','1.23 km'])assert.ok(day.text.includes(label),label);
  for(const label of ['RPM','3245','2'])assert.ok(!day.text.includes(label));
  Object.assign(s.drive,{rpm:6000,gear:5,wipers:true});
  assert.deepEqual(render(s).marks,day.marks);
  Object.assign(s.drive,{distance:135.1,speed:0});
  assert.ok(render(s).text.includes('135 m'));
  assert.ok(render(s).text.includes('0'));
});

test('the auto has a trip meter, reverse indication and a single live windscreen wiper',()=>{
  const s=ride('auto');
  Object.assign(s.drive,{gear:-1,speed:-2,wipers:true});
  const first=render(s);
  for(const label of ['TRIP','1.23 km','R','7'])assert.ok(first.text.includes(label),label);
  assert.ok(!first.text.includes('RPM'));
  s.t=.65;
  assert.notDeepEqual(render(s).marks,first.marks);
  s.drive.wipers=false;
  const parked=render(s);
  s.t=.15;
  assert.deepEqual(render(s).marks,parked.marks);
});

test('each cockpit retains mirrors, switch feedback and usable phone instruments',()=>{
  for(const model of ['bike','auto','motorcycle','scooter','sport','suv']){
    const s=ride(model);
    let reads=0;
    s.traffic={draw(){reads++;}};
    const {marks}=render(s);
    assert.equal(reads,1,'one rear traffic sample for '+model);
    assert.equal(marks.filter(m=>m[0]==='clip').length,2,model);
    for(const key of ['headlights','braking','hazards','indicator','steer']){
      s.drive[key]=key==='steer'||key==='indicator'?-1:true;
      assert.notDeepEqual(render(s).marks,marks,model+' '+key);
      s.drive[key]=0;
    }
    s.rain=true;s.reduced=true;s.night=.8;s.drive.hazards=true;s.drive.steer=1;
    const phone=()=>render(s,330,714,390/330);
    const first=phone();
    assert.ok(first.text.includes('18'));
    const centre=first.marks.find(([k,,,x,y])=>k==='translate'&&x===165&&y>357);
    const scale=first.marks.find(([k,,,n])=>k==='scale'&&n>0)[3];
    // Allow the meter to lean at full lock, then clear both pedal rows.
    assert.ok((714-centre[4]-31*scale)*390/330>44+10+390*.16+20,model);
    s.t+=.4;Object.assign(s.drive,{roll:.4,pitch:.1,suspension:.1});
    assert.deepEqual(phone().marks,first.marks,model);
  }
});

test('the coupe and SUV have different instrumentation from the sedan',()=>{
  const standard=render(ride('sedan')).marks,sport=render(ride('sport')).marks,suv=render(ride('suv')).marks;
  assert.notDeepEqual(standard,sport);
  assert.notDeepEqual(standard,suv);
  assert.notDeepEqual(sport,suv);
  const truck=ride('suv');
  assert.ok(render(truck).text.includes('E'));
  Object.assign(truck.player,{fx:0,fy:-1});
  assert.ok(render(truck).text.includes('N'));
});
