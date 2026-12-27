import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {drawGround,drawVehicle} from '../dist/baner-roads.js';
import {drawGreen} from '../dist/baner-green.js';
import {iso,stationClearance} from '../dist/baner-world.js';

const point=(x,y,z=0)=>[256+(x-y)*6,256+(x+y)*3.25-z*7];
const view={left:-65,top:-65,right:65,bottom:65};
const roads=[
  {id:11,kind:'primary',width:7,oneway:true,lanes:2,poly:[[-80,-30],[0,0],[0,0],[70,15]]},
  {id:12,kind:'residential',width:6,poly:[[0,0],[12,37],[22,87]]},
  {id:13,kind:'rail',bridge:true,poly:[[-70,-51],[20,70]]}
];

function pen(){
  const log=[];
  return new Proxy({log,canvas:{width:512,height:512}},{get(obj,key){
    if(key in obj)return obj[key];
    return (...args)=>{
      for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),key);
      log.push([key,...args,obj.fillStyle,obj.strokeStyle]);
    };
  }});
}

test('Baner roads use stable layer order and tolerate shared and duplicate vertices',()=>{
  function render(ways){
    const ctx=pen();
    drawGround(ctx,view,point,ways,[{id:14,kind:'stream',poly:[[-44,30],[40,25]]}],0);
    assert.ok(ctx.log.some(a=>a[0]==='stroke'));
    return ctx.log;
  }
  assert.deepEqual(render(roads),render([...roads].reverse()));
});

test('cached road tiles follow compact and original projections without moving metro platform height',()=>{
  for(const [w,h,lift] of [[6,3.25,77],[5,2.75,77],[4,13/6,stationClearance+15]]){
    const project=w===4?(x,y,z)=>iso(x,y,z,448,-896):(x,y,z=0)=>[448+(x-y)*w,-896+(x+y)*h-z*7];
    const ctx=pen();
    drawGround(ctx,view,project,roads,[],0);
    const [,a,b,c,d,tx,ty]=ctx.log.find(l=>l[0]==='transform');
    assert.deepEqual([a,c,tx,ty],[w/8,-w/8,448,-896]);
    // Fractional tile depth is recovered by subtracting the projected origin.
    assert.ok(Math.abs(b-h/8)<1e-12&&Math.abs(d-h/8)<1e-12);
    assert.ok(ctx.log.some(([key,x,y])=>key==='translate'&&Math.abs(b*x+d*y+lift)<.001));
  }
});

test('the elevated rail deck can be composited over traffic separately from the roadway',()=>{
  const ground=pen(),deck=pen();
  drawGround(ground,view,point,roads,[],0,deck);
  const sleepers=ctx=>ctx.log.some(entry=>entry.includes('#726e68'));
  assert.equal(sleepers(ground),false);
  assert.equal(sleepers(deck),true);
});

test('Baner Road has an open median at junctions and no generic arrows or zebra stripes',()=>{
  const pair=[-4.5,4.5].map((y,i)=>({
    id:i,kind:'primary',width:9,lanes:2,oneway:true,name:'Gopal Hari Deshmukh Marg',
    poly:[[-55,y],[0,y],[55,y]].sort((a,b)=>i?b[0]-a[0]:a[0]-b[0])
  }));
  function paint(lines){
    const ctx=pen();
    drawGround(ctx,view,point,lines,[],0);
    const inks=new Set(ctx.log.flatMap(a=>a.slice(-2)));
    for(const paint of ['#f7eedecc','#e7dfccbe','#e9e1ccbf'])assert.ok(!inks.has(paint));
    return ctx.log.filter(a=>a[0]==='fillRect'&&a.at(-2)==='#ddd3bc').length;
  }
  const whole=paint(pair),cross=paint(pair.concat({id:3,kind:'residential',width:6,poly:[[0,-20],[0,20]]}));
  assert.ok(whole>50&&cross>0&&cross<whole);
});

test('all cameras widen only the outside edges of Baner Road, keeping the median and side streets fixed',()=>{
  function strokes(overview,name){
    const c=pen(),out=[];
    let y;
    c.moveTo=(u,v)=>{y=v/8;};
    c.stroke=()=>{if(c.lineWidth>=9*8)out.push([y-c.lineWidth/16,y+c.lineWidth/16].map(v=>+v.toFixed(2)));};
    const pair=[-4.5,4.5].map((y,i)=>Object.freeze({
      id:1+i,kind:'primary',name,width:9,lanes:2,oneway:true,surface:'concrete',
      poly:i?[[50,y],[-50,y]]:[[-50,y],[50,y]]
    }));
    drawGround(c,{...view,overview},point,pair,[],0);
    return out.slice(-2);
  }
  for(const name of ['Baner Road','Gopal Hari Deshmukh Marg']){
    assert.deepEqual(strokes(false,name),[[-9.6,0],[0,9.6]]);
    assert.deepEqual(strokes(true,name),[[-9.6,0],[0,9.6]]);
  }
  for(const overview of [true,false])assert.deepEqual(strokes(overview,'Side road'),[[-9,0],[0,9]]);
});

test('the Syngenta crossing spans both mapped concrete carriageways before the divider nose',()=>{
  const {roads}=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  const ways=[239844585,250162145,103404832].map(id=>roads.find(r=>r.id===id));
  assert.ok(ways.every(r=>r.surface==='concrete'));
  const c=pen();
  drawGround(c,view,point,ways,[],0);
  let x,y;
  const blocks=[],stripes=[];
  for(const op of c.log){
    if(op[0]==='transform'){x=op[5]/8;y=op[6]/8;}
    if(op[0]!=='fillRect')continue;
    if(op.at(-2)==='#ddd3bc')blocks.push([x,y]);
    if(op.at(-2)==='#eee9d69c')stripes.push([x,y,op[2]/8]);
  }
  assert.ok(blocks.some(([x,y])=>Math.hypot(x+26,y-31.5)<1));
  assert.ok(!blocks.some(([x])=>x>-51&&x< -27));
  assert.ok(stripes.length>=14&&stripes.every(([x,y])=>Math.hypot(x+31.8,y-29.2)<.3));
  assert.ok(stripes.some(a=>a[2]< -7)&&stripes.some(a=>a[2]>7));
});

test('mapped road finishes, absent sidewalks and unmarked lanes override the class defaults',()=>{
  const {roads}=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  assert.equal(roads.find(r=>r.id===858883699).laneMarkings,false);
  assert.equal(roads.find(r=>r.id===223437750).sidewalk,'no');
  function draw(options){
    const c=pen();
    drawGround(c,view,point,[{id:1,kind:'secondary',width:8,lanes:2,poly:[[-50,0],[50,0]],...options}],[],0);
    return c.log.filter(a=>a[0]==='stroke').map(a=>a.at(-1));
  }
  const marked=draw({surface:'concrete',laneMarkings:true});
  assert.ok(marked.includes('#f7eede83'));
  assert.ok(!draw({surface:'concrete',laneMarkings:false}).includes('#f7eede83'));
  assert.notDeepEqual(marked,draw({surface:'asphalt'}));
  assert.notDeepEqual(marked,draw({surface:'concrete',sidewalk:'no'}));
});

test('parked scooters have no rider or headlight cone',()=>{
  function paint(kind,night){
    const c=pen();
    drawVehicle(c,point,0,0,1,.2,kind,2,night);
    return c.log;
  }
  assert.deepEqual(paint('parked',0),paint('parked',1));
  assert.ok(paint('parked',0).length<paint('scooter',0).length);
});

test('Baner traffic changes with heading, vehicle class and night lighting',()=>{
  const kinds=new Set();
  for(const type of ['auto','bus','car','scooter']){
    function paint(dx,dy,night){
      const ctx=pen();
      drawVehicle(ctx,point,0,0,dx,dy,type,3,night);
      return ctx.log;
    }
    const day=paint(1,0,0);
    assert.notDeepEqual(day,paint(-1,0,0));
    assert.notDeepEqual(day,paint(1,0,1));
    assert.ok(paint(0,0,0).length);
    kinds.add(JSON.stringify(day));
  }
  assert.equal(kinds.size,4);
});

test('tree sprites fit the canvas, keep their roots fixed and darken at night',t=>{
  const original=globalThis.document;
  t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
  globalThis.document={createElement:()=>({
    getContext(){return {
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      putImageData:frame=>{this.pixels=frame.data;}
    };}
  })};
  function plant(seed,kind,night){
    let sprite;
    drawGreen({drawImage(image,x,y){sprite=image;
      assert.equal(x,-image.width/2);assert.equal(y,5-image.height);
    }},seed,kind,night);
    return sprite;
  }
  const forms=['rain','banyan','neem','mango','almond','ashoka','gulmohar','bahava',
    'sparse','blossom','coconut','royal','date','cycad'];
  const mask=sprite=>Buffer.from(sprite.pixels.filter((_,i)=>i%4===3)).toString('base64');
  for(const kind of [...forms,'tree','palm','pot','bush','scrub']){
    const silhouettes=new Set();
    for(let seed=0;seed<(forms.includes(kind)?8:12);seed++){
      const day=plant(seed,kind,0);
      assert.equal(plant(seed,kind,0),day);
      assert.ok(day.pixels.some(Boolean));
      if(forms.includes(kind)){
        const shape=mask(day);
        silhouettes.add(shape);
        assert.ok(shape===mask(plant(seed,kind,1)),kind+' moved at night');
        assert.equal(day.pixels[((day.height-5)*day.width+day.width/2)*4+3],255,kind+' root');
      }
      for(let i=0;i<day.pixels.length/4;i++){
        if(day.pixels[i*4+3])assert.ok(i>=day.width&&i%day.width>0&&i%day.width<day.width-1&&
          i<(day.height-1)*day.width,'clipped '+kind+' '+seed);
      }
    }
    if(forms.includes(kind))assert.equal(silhouettes.size,8,kind);
    const light=a=>a.pixels.reduce((sum,ch,i)=>sum+(i%4===1?ch:0),0);
    assert.ok(light(plant(0,kind,1))<light(plant(0,kind,0)));
  }
  // The road generator reserves every eighth id for palms. A second
  // modulo in the artwork used to leave just three possible silhouettes.
  const variants=(kind,step)=>new Set(Array.from({length:128},(_,i)=>mask(plant(i*step,kind,0))));
  assert.ok(variants('palm',8).size>=20);
  assert.ok(variants('tree',31).size>=40);
});
