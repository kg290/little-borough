import test from 'node:test';
import assert from 'node:assert/strict';
import {createPedals} from '../dist/baner-pedals.js';

const neutral={steer:0,gas:0,brake:false};
function setup(autoAccelerate=false){
  const s={drive:{speed:0},autoAccelerate},looks=[],nodes=[];
  let horns=0;
  const ownerDocument={createElement(){
    const node={ownerDocument,append(){},classList:{toggle(){}},setAttribute(k,v){this[k]=v;},
      setPointerCapture(id){this.captured=id;}};
    nodes.push(node);return node;
  }};
  const hud=ownerDocument.createElement();
  const pedals=createPedals({s,hud,horn:()=>horns++,look:on=>looks.push(on)});
  pedals.refresh();
  const key=name=>nodes.find(b=>b.id==='pedal-'+name);
  function press(name,id,event='down'){
    const b=key(name);
    b['on'+event]({button:0,pointerId:id,isPrimary:id===1,preventDefault(){}});
  }
  const down=(name,id)=>press(name,id,'pointerdown');
  const up=(name,id)=>press(name,id,'pointerup');
  const tap=(name,id=1)=>{down(name,id);up(name,id);};
  return {...pedals,s,looks,horns:()=>horns,key,press,down,up,tap};
}

test('independent fingers can steer, accelerate, brake, honk and look behind',()=>{
  const p=setup();
  p.down('left',1);p.down('gas',2);p.down('look',3);p.tap('horn',4);
  assert.equal(p.key('gas').captured,2);
  assert.equal(p.horns(),1);
  assert.deepEqual(p.read(),{steer:-1,gas:1,brake:false});
  p.down('right',5);
  assert.equal(p.read().steer,0);
  p.press('left',1,'pointercancel');
  p.press('look',3,'lostpointercapture');
  assert.deepEqual(p.looks,[true,false]);
  p.down('brake',6);
  assert.deepEqual(p.read(),{steer:1,gas:-1,brake:false});
  p.up('gas',2);p.up('brake',6);p.down('hand',7);
  assert.deepEqual(p.read(),{steer:1,gas:0,brake:true});
  p.release();
  assert.deepEqual(p.read(),neutral);
});

test('release and focus changes clear keyboard and pointer holds without dropping another finger',()=>{
  const p=setup();
  p.down('gas',7);p.down('gas',8);p.up('gas',7);
  assert.equal(p.read().gas,1);
  const event={key:' ',preventDefault(){},stopPropagation(){}};
  p.key('right').onkeydown(event);
  assert.equal(p.read().steer,1);
  p.key('right').onblur();
  assert.equal(p.read().steer,0);
  p.down('look',9);
  p.s.passenger={};p.refresh();
  assert.deepEqual(p.read(),neutral);
  assert.deepEqual(p.looks,[true,false]);
  p.s.passenger=null;p.s.drive={speed:0};p.refresh();
  assert.deepEqual(p.read(),neutral);
});

test('automatic acceleration must be started and never resumes after braking or input cancellation',()=>{
  const p=setup(true);
  assert.deepEqual(p.read(),neutral);
  for(const operation of ['gas','brake','hand','pause','keyboard','impact','change','cancel']){
    p.tap('gas');
    assert.equal(p.read().gas,1,operation);
    p.s.drive.speed=10;
    assert.equal(p.read().gas,1);
    if(operation==='pause')p.release();
    else if(operation==='keyboard')p.read(true);
    else if(operation==='impact'){
      p.s.drive.speed=0;
      p.s.drive.braking=true;
    }else if(operation==='change'){
      p.s.drive={speed:0};p.refresh();
    }else if(operation==='cancel'){
      p.down('left',2);p.press('left',2,'pointercancel');
    }else p.tap(operation);
    assert.deepEqual(p.read(),neutral,operation);
    p.s.drive.braking=false;
    assert.deepEqual(p.read(),neutral);
  }
});

test('an explicit restart works on the frame a brake is released and accessible gas stops on braking',()=>{
  const p=setup(true);
  p.s.drive.braking=true;
  p.tap('gas');
  assert.equal(p.read().gas,1);
  p.s.drive.braking=false;
  assert.equal(p.read().gas,1);
  p.s.autoAccelerate=false;
  p.refresh();
  assert.deepEqual(p.read(),neutral);
  p.key('gas').onclick({detail:0});
  assert.equal(p.read().gas,1);
  p.tap('brake');
  assert.deepEqual(p.read(),neutral);
});
