import test from 'node:test';
import assert from 'node:assert/strict';
import {drawPerson} from '../dist/baner-people.js';
import {avatars,jacket} from '../dist/baner-avatars.js';
import {portrait,drawSelfie} from '../dist/baner-portrait.js';

// Inspect the original pixels before camera scaling.
globalThis.document={createElement(){
  const pixels=[],g={x:0,y:0,
    translate(x,y){this.x=x;this.y=y;},
    fillRect(x,y,w,h){
      for(const n of [x,y,w,h])assert.ok(Number.isInteger(n));
      assert.ok(x+this.x>=0&&x+w+this.x<=canvas.width);
      assert.ok(y+this.y>=0&&y+h+this.y<=canvas.height);
      pixels.push([x,y,w,h,this.fillStyle]);
    }
  };
  const canvas={pixels,getContext:()=>g};
  return canvas;
}};
function render(options){
  let sprite,mirror;
  const g={save(){},restore(){},translate(){},scale(x){mirror=x;},drawImage(frame){sprite=frame;}};
  drawPerson(g,[0,0],{fx:1,fy:-1,...options});
  return {sprite,mirror};
}

test('Baner stride, sprint and pedal cycles articulate limbs and share mirrored poses',()=>{
  for(const style of [{},{sprinting:true},{riding:true}]){
    const frame=i=>render({...style,moving:true,step:i*Math.PI/8}).sprite;
    const poses=Array.from({length:16},(_,i)=>JSON.stringify(frame(i).pixels));
    assert.ok(new Set(poses).size>=12);
    assert.equal(frame(0),frame(16));
    assert.notDeepEqual(frame(0).pixels,frame(8).pixels);
  }
  const left=render({fx:-1,fy:1}),right=render({});
  assert.equal(left.sprite,right.sprite);
  assert.equal(left.mirror,-right.mirror);
  assert.notDeepEqual(render({fx:-1,fy:-1}).sprite.pixels,render({fx:1,fy:1}).sprite.pixels);
  assert.notDeepEqual(render({moving:true}).sprite.pixels,render({moving:true,sprinting:true}).sprite.pixels);
});

const dishes=['pizza','chicken','thali','misal','idli','burger','bun','bao','sizzler','bati','biryani'];
test('tasting has distinct hand props, two bites and a steady reduced motion pose',()=>{
  const at=(kind,t,options)=>render({t,tasting:{kind,start:1},...options}).sprite;
  const food=['cup','fruit','snack','rice','dosa','poha',...dishes];
  assert.equal(new Set(food.map(k=>JSON.stringify(at(k,1).pixels))).size,food.length);
  for(const k of food){
    assert.notDeepEqual(at(k,1).pixels,at(k,1.75).pixels);
    assert.equal(at(k,1.75),at(k,3.25));
    assert.equal(at(k,1,{reduced:true}),at(k,1.75,{reduced:true}));
    assert.equal(at(k,1,{moving:true}),render({moving:true}).sprite);
    assert.equal(at(k,1,{riding:true}),render({riding:true}).sprite);
  }
});

test('restaurant dishes lift from the serving pose to a bite and return in all four outfits',()=>{
  const shoes=sprite=>sprite.pixels.filter(([,y])=>y>=-3);
  const standing=shoes(render({fx:1,fy:0}).sprite);
  for(const kind of dishes){
    const bite=(outfit,frame)=>render({outfit,tasting:{kind,start:0},t:Math.acos(1-frame/3)*3/(4*Math.PI)}).sprite;
    for(const outfit of ['red','teal','gold','violet']){
      const frames=Array.from({length:7},(_,i)=>bite(outfit,i));
      assert.equal(new Set(frames.map(f=>JSON.stringify(f.pixels))).size,7,kind);
      for(const f of frames)assert.deepEqual(shoes(f),standing);
      assert.equal(render({outfit,tasting:{kind,start:0},t:1.5}).sprite,frames[0]);
      assert.equal(render({outfit,tasting:{kind,start:0},t:2,reduced:true}).sprite,frames[2]);
    }
    assert.notDeepEqual(bite('red',6).pixels,bite('gold',6).pixels);
  }
});

test('sizzler steam keeps rising when the fork returns through the same pose',()=>{
  const at=t=>render({t,tasting:{kind:'sizzler',start:0}}).sprite.pixels;
  const steam=([x,y])=>x>=6&&y<=-29;
  const rising=at(.3),lowering=at(1.2);
  assert.notDeepEqual(rising.filter(steam),lowering.filter(steam));
  assert.deepEqual(rising.filter(p=>!steam(p)),lowering.filter(p=>!steam(p)));
});

test('commuters vary, saved outfit colours persist and rain gear respects the bicycle',()=>{
  const cast=Array.from({length:24},(_,i)=>render({id:239844585+7*i,kind:'walker',reduced:true}).sprite);
  assert.ok(new Set(cast.map(c=>JSON.stringify(c.pixels))).size>=10);
  const stallholders=[1,4,3].map(variant=>render({kind:'neighbor',variant,reduced:true}).sprite);
  assert.equal(new Set(stallholders).size,3);
  const caps=['red','teal','gold','violet'].map(outfit=>render({outfit}).sprite);
  assert.equal(new Set(caps.map(c=>JSON.stringify(c.pixels))).size,4);
  assert.equal(render({riding:true,umbrella:true}).sprite,render({riding:true}).sprite);
  assert.notDeepEqual(render({umbrella:true}).sprite.pixels,render({}).sprite.pixels);
});

test('the canopy unfolds through discrete pixel-art poses and locks open for reduced motion',()=>{
  const canopy=(umbrellaOpen,reduced=false)=>render({kind:'walker',umbrella:true,umbrellaOpen,reduced}).sprite;
  assert.equal(new Set([.25,.5,.75,1].map(t=>JSON.stringify(canopy(t).pixels))).size,4);
  assert.equal(canopy(.25,true),canopy(1,true));
});

test('profiles keep distinct heads in the same unlocked outfit, facing either way and sitting',()=>{
  for(const facing of [1,-1])for(const seated of [false,true]){
    const heads=avatars.map(({id:avatar})=>{
      const o={avatar,outfit:'gold',fx:facing,fy:facing,seated};
      const {sprite}=render(o);
      assert.equal(render({...o,kind:'player',id:'d5a0982efbabbb03'}).sprite,sprite);
      // Compare the occupied pixels independently of colours and draw order.
      const top=Math.min(...sprite.pixels.map(([,y])=>y));
      const mask=new Uint8Array(sprite.width*10);
      for(const [x,y,w,h] of sprite.pixels)for(let j=y;j<y+h&&j<top+10;j++){
        const start=(j-top)*sprite.width+x+22;
        mask.fill(1,start,start+w);
      }
      return mask.join('');
    });
    assert.equal(new Set(heads).size,avatars.length);
  }
  const guest={kind:'walker',id:8};
  assert.equal(render(guest).sprite,render({...guest,avatar:'sunny'}).sprite);
  assert.equal(render({avatar:'constructor',id:'de4db33f'}).sprite,render({}).sprite);
});

test('profile sprites preserve the walking, running, riding, umbrella and tasting cycles',()=>{
  for(const profile of avatars){
    const at=options=>render({avatar:profile.id,...options}).sprite;
    for(const outfit of ['red','teal','gold','violet']){
      const colors=new Set(at({outfit}).pixels.map(p=>p[4]));
      assert.ok(colors.has(jacket(profile,outfit)[2]));
      assert.ok(colors.has(profile.skin[3]));
    }
    for(const mode of [{},{sprinting:true},{riding:true}]){
      const frame=i=>at({...mode,moving:true,step:i*Math.PI/8});
      const poses=Array.from({length:16},(_,i)=>JSON.stringify(frame(i).pixels));
      assert.ok(new Set(poses).size>=12,profile.id);
      assert.equal(frame(0),frame(16));
    }
    assert.notDeepEqual(at({seated:true}).pixels,at({}).pixels);
    assert.notDeepEqual(at({umbrella:true}).pixels,at({}).pixels);
    const tasting={kind:'cup',start:0};
    assert.notDeepEqual(at({tasting,t:0}).pixels,at({tasting,t:.75}).pixels);
    assert.equal(at({id:'f05a33b',t:.8}),at({t:.8}));
    assert.equal(at({reduced:true,t:0}),at({reduced:true,t:.8}));
  }
});

test('portraits and selfies keep all eight identities in each wardrobe colour',()=>{
  for(const outfit of ['red','teal','gold','violet']){
    const faces=new Set();
    for(const profile of avatars){
      const image=portrait(outfit,profile.id);
      faces.add(JSON.stringify(image.pixels));
      const colors=new Set(image.pixels.map(p=>p[4]));
      assert.ok(colors.has(profile.skin[3])&&colors.has(jacket(profile,outfit)[2]));
      let selfie;
      drawSelfie({save(){},restore(){},drawImage(sprite){selfie=sprite;}},{avatar:profile.id,outfit},640,480);
      assert.equal(selfie,image);
    }
    assert.equal(faces.size,8);
  }
});

test('reduced motion freezes idle gestures and limb movement at every bearing',()=>{
  for(let i=0;i<8;i++){
    const fx=Math.cos(i*Math.PI/4),fy=Math.sin(i*Math.PI/4);
    for(const moving of [false,true]){
      const at=t=>render({fx,fy,moving,t,step:t,reduced:true}).sprite;
      assert.equal(at(0),at(68));
    }
    for(const kind of ['player','walker','neighbor','post','reader','student','server']){
      for(let j=0;j<16;j++)render({fx,fy,kind,id:j,step:j*Math.PI/8,moving:true,umbrella:j%3===0});
    }
  }
  const frames=Array.from({length:12},(_,t)=>render({t:t*.5}).sprite);
  assert.ok(new Set(frames).size>1);
});
