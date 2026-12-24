import test from 'node:test';
import assert from 'node:assert/strict';
import {paintTraffic} from '../dist/baner-traffic.js';
import {camera,worldAxes} from '../dist/baner-camera.js';
import {busStops,customVerge} from '../dist/baner-life.js';

function render(kind,angle,{id=0,night=0,motion,depth=0,rain=false}={}){
  const cam=camera(0,0,620,349,1),foot=worldAxes(0,depth);
  const dir=worldAxes(Math.sin(angle),Math.cos(angle));
  const marks=[];
  let saved=0;
  function record(...args){
    assert.ok(args.every(Number.isFinite));
    marks.push(args);
  }
  const context={
    save(){saved++;},restore(){saved--;},beginPath(){},closePath(){},
    lineTo:record,moveTo:record,ellipse:record,
    fill(){marks.push(this.fillStyle);},stroke(){marks.push(this.strokeStyle);},
    fillRect(...args){this.fill();record(...args);},
    fillText(word,...args){marks.push(word);record(...args);}
  };
  paintTraffic(context,cam.project,...foot,...dir,kind,id,night,null,motion,rain);
  assert.equal(saved,0);
  return marks;
}

test('all street vehicle models draw at every bearing in nearby and distant traffic',()=>{
  for(const kind of ['car','auto','bus','taxi','scooter','bike','parked']){
    for(let i=0;i<16;i++){
      for(const depth of [0,110]){
        const marks=render(kind,i*Math.PI/8,{depth,id:i,night:i%2,motion:{t:1,speed:4,braking:false,turn:.4,distance:7}});
        assert.ok(marks.length>6,kind);
      }
    }
    assert.deepEqual(render(kind,0,{depth:-22}),[],kind);
  }
});

test('brake lamps brighten only the rear and parked scooters never cast running beams',()=>{
  for(const kind of ['car','auto','bus','taxi','scooter']){
    for(const night of [0,1]){
      assert.ok(render(kind,0,{night,motion:{braking:true}}).includes('#ff4126'),kind);
      assert.ok(!render(kind,0,{night}).includes('#ff4126'),kind);
      assert.ok(!render(kind,Math.PI,{night,motion:{braking:true}}).includes('#ff4126'),kind);
    }
  }
  assert.deepEqual(render('parked',0),render('parked',0,{night:1,motion:{t:1,turn:1,speed:12,distance:4,braking:true}}));
});

test('wet roads catch headlight and brake reflections on the visible end only',()=>{
  const wet={night:1,rain:true,motion:{braking:true}};
  assert.ok(render('car',0,wet).includes('#ff321d'));
  assert.ok(render('car',Math.PI,wet).includes('#ffe6a1'));
  assert.ok(!render('car',Math.PI,wet).includes('#ff321d'));
  assert.ok(!render('car',0,{...wet,rain:false}).includes('#ff321d'));
  assert.deepEqual(render('parked',0,wet),render('parked',0));
});

test('wheel phase follows travelled distance, stops in queues and turn signals pulse on bends',()=>{
  const side=Math.PI/2;
  for(const kind of ['car','bus','auto','taxi','scooter']){
    const rolling=render(kind,side,{motion:{distance:3.1,speed:5,t:1}});
    assert.notDeepEqual(rolling,render(kind,side,{motion:{distance:3.4,speed:5,t:1}}),kind);
    const still=t=>render(kind,side,{motion:{distance:3.4,speed:0,t}});
    assert.deepEqual(still(.1),still(1.1));
    const turning=t=>render(kind,0,{motion:{distance:3.4,speed:3,turn:1,t}});
    assert.notDeepEqual(turning(.05),turning(.44),kind);
  }
});

test('cycles have their own frame and pedals, with a stable pose at rest',()=>{
  const side=Math.PI/2;
  const cycle=(distance,t)=>render('bike',side,{motion:{distance,t}});
  assert.notDeepEqual(cycle(0,0),render('car',side,{motion:{distance:0,t:0}}));
  assert.notDeepEqual(cycle(0,0),cycle(2.4,0));
  assert.deepEqual(cycle(2.4,0),cycle(2.4,1));
  // Floating point noise at a side-on heading must not swap the rider layers.
  const inks=angle=>render('bike',angle,{motion:{distance:2.4}}).filter(m=>typeof m==='string');
  assert.deepEqual(inks(side-1e-10),inks(side+1e-10));
});

test('the auto wiper sweeps on a wet windshield and parks when dry',()=>{
  const front=(rain,t)=>render('auto',Math.PI,{rain,motion:{t,distance:0}});
  assert.notDeepEqual(front(true,0),front(true,.3));
  assert.deepEqual(front(false,0),front(false,.3));
});

test('car traffic varies the silhouette even with identical paint',()=>{
  const geometry=id=>render('car',Math.PI/2,{id}).filter(Array.isArray);
  const sedan=geometry(0),crossover=geometry(10),hatch=geometry(20);
  assert.notDeepEqual(sedan,crossover);
  assert.notDeepEqual(hatch,sedan);
  assert.notDeepEqual(hatch,crossover);
  assert.deepEqual(sedan,geometry(30));
});

test('the two kerbside bus doors slide and expose the steps only on the left',()=>{
  for(const night of [0,1]){
    const side=(doors,angle=-Math.PI/2)=>render('bus',angle,{night,motion:{doors}});
    const open=side(1),half=side(.5),closed=side(0);
    assert.notDeepEqual(open,half);
    assert.notDeepEqual(half,closed);
    assert.equal(open.filter(mark=>mark==='#ffcd55').length,6);
    assert.ok(!closed.includes('#ffcd55'));
    assert.deepEqual(side(1,Math.PI/2),side(0,Math.PI/2));
  }
});

test('the detailed western approach replaces random props only along the street',()=>{
  for(const x of [-321,-243,-145,-82]){
    const y=37+.4*x;
    assert.ok(customVerge(x,y+27.99)&&customVerge(x,y-27.99));
    assert.ok(!customVerge(x,y+28.01)&&!customVerge(x,y-28.01));
  }
  assert.ok(!customVerge(-322,37-.4*322));
});

test('named platforms exchange passengers only while the bus doors are open',()=>{
  const p={id:6128879918,name:'Rajyog Society',roadId:239844585,x:0,y:0,dx:1,dy:0,visits:0};
  const labels=[],c={translate(){},scale(){},fillRect(){},fillText(word){labels.push(word);}};
  function frame(dwell){
    const items=[];
    busStops(c,(x,y)=>[x,y],{screen:[20,25],traffic:{stops:[{...p,dwell}]}},
      (x,y,draw,world,alpha,order)=>items.push({x,y,draw,alpha,order}),()=>true);
    assert.ok(items[0].x>1&&items[0].x<2.7&&items[0].y===0);
    items[0].draw();
    return items[1];
  }
  const waiting=frame(0);
  assert.deepEqual(labels,['PMPML',p.name]);
  for(const t of [.72,4.05]){
    const idle=frame(t);
    assert.equal(idle.x,waiting.x);
    assert.equal(idle.y,waiting.y);
    assert.equal(idle.alpha,1);
  }
  assert.ok(waiting.y>0&&waiting.y<2.95);
  const boarding=frame(1.85),alighting=frame(2.95);
  for(const {x,y,alpha,order} of [boarding,alighting]){
    assert.ok(Math.abs(x)<.4&&y>2.5&&y<=3.2);
    assert.ok(alpha>0&&alpha<1,'fade only on the steps');
    assert.deepEqual(order,[-5.09,y],'sort riders relative to the bus centre');
  }
  assert.equal(frame(2.4),undefined,'no sprite drawn inside the coach');
});
