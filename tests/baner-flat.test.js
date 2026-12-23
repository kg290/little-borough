import test from 'node:test';
import assert from 'node:assert/strict';
import {canStand,findFeature,routeTo} from '../dist/world.js';
import {flatPlan,defaultLayout,placement,furniture,restoreLayout} from '../dist/baner-flat-plan.js';
import {createFlat} from '../dist/baner-flat.js';
import {restoreInteriors} from '../dist/baner-interiors.js';

function home(saved){
  const interiors=restoreInteriors(saved),{flat}=interiors;
  const state={time:17,t:0,night:0,rain:false,wet:0,outfit:'red'},sounds=[];
  let options,saves=0;
  const room=createFlat({name:'Crosswinds Society'},{flat,state,profileName:'Roshan',
    save:()=>saves++,play:sound=>sounds.push(sound),choosePhoto:pick=>pick(143),
    menu:(_,items)=>options=items,message:text=>assert.doesNotMatch(text,/clear spot/)});
  function choose(...labels){
    let result;
    for(const label of labels){
      const row=options.find(item=>item.label===label);
      assert.ok(row,label+' is missing from '+options.map(item=>item.label).join(', '));
      result=row.run();
    }
    return result;
  }
  function walk(){
    for(let i=0;i<140;i++){room.tick(.075,0,0);state.t+=.075;}
  }
  function visit(area,label){
    room.menu();choose(area,label);walk();
    assert.equal(room.prompt,label,area+' → '+label);
    return room.interact();
  }
  function arrange(...path){room.menu();return choose('Arrange furniture',...path);}
  return {room,state,flat,choose,walk,visit,arrange,sounds,save:()=>{
    assert.ok(saves);return JSON.parse(JSON.stringify(interiors));
  }};
}

test('the desk shows the same temperature as the weather station during an unscheduled shower',()=>{
  const {room,state,walk,visit,choose}=home();
  state.time=14;state.rain=true;
  room.interact();walk();visit('Lounge & desk','Use the computer');
  assert.match(choose('Check the weather'),/Rain.*27\s?°C/);
});

test('Crosswinds has a separate hall with two exits and a continuous path to every activity',()=>{
  const scene=flatPlan(defaultLayout,true,true);
  const [x,y]=scene.spawn;
  assert.ok(canStand(scene,x,y));
  const ids=new Set();
  for(const f of scene.features){
    assert.ok(!ids.has(f.id),f.id);ids.add(f.id);
    assert.ok(canStand(scene,f.x,f.y),f.id+' landing');
    assert.equal(findFeature(scene,{...f,fx:0,fy:1})?.id,f.id);
    assert.ok(routeTo(scene,{x,y},[f.x,f.y]),f.id+' outward');
    assert.ok(routeTo(scene,f,[x,y]),f.id+' return');
  }
  for(const id of ['kettle','bed','computer','shower','frame','chair','lamp','balcony','lift','stairs'])assert.ok(ids.has(id),id);
  const closed=flatPlan(defaultLayout,false,false);
  assert.equal(routeTo(closed,{x,y},[8,8]),null);
  assert.equal(routeTo(closed,{x:8,y:8},[8,12]),null);
});

test('front door leads inside and returns to the hall, with stairs and lift exits',()=>{
  const {room,walk,visit,sounds}=home();
  assert.equal(room.prompt,'Open the front door');
  for(let i=0;i<25;i++)room.tick(.05,-1,0);
  assert.ok(room.player.x>14,'closed front door blocks free movement');
  assert.match(room.interact(),/Welcome home/);walk();
  assert.ok(room.player.x<12);
  visit('Lounge & desk','Step into the hall');walk();
  assert.ok(room.player.x>14);
  assert.match(visit('Front hall','Ring the bell'),/Roshan/);
  assert.equal(visit('Front hall','Lift to the street'),'exit');
  assert.ok(sounds.includes('lift-arrive'));
  assert.equal(visit('Front hall','Walk downstairs'),'exit');
});

test('kitchen, desk, bathroom and balcony work from the same home menu as touch controls',()=>{
  const {room,flat,visit,choose,state}=home();
  assert.match(visit('Kitchen','Brew masala chai'),/chai/);
  visit('Kitchen','Open the fridge');assert.equal(flat.food,3);
  visit('Kitchen','Cook poha');assert.equal(flat.food,2);assert.ok(flat.meal);
  visit('Kitchen','Eat your poha');assert.equal(flat.meal,false);
  assert.ok(room.player.seated);room.interact();assert.equal(room.player.seated,false);
  visit('Lounge & desk','Watch TV');assert.equal(flat.tv,1);
  visit('Lounge & desk','Use the computer');assert.ok(flat.computer);
  assert.match(choose('Check the weather'),/°C/);
  choose('Switch off');assert.equal(flat.computer,false);
  visit('Bedroom & bathroom','Draw the curtains');assert.ok(flat.curtains);
  visit('Bedroom & bathroom','Choose an outfit');choose('Gold');
  assert.match(visit('Bedroom & bathroom','Check the mirror'),/gold/);
  assert.match(visit('Bedroom & bathroom','Take a shower'),/shower/);
  visit('Bedroom & bathroom','Sleep until morning');assert.equal(state.time,7.25);
  visit('Balcony','Close balcony doors');assert.equal(room.balconyOpen,false);
  visit('Balcony','Sit outside');assert.ok(room.balconyOpen&&room.player.seated);
  visit('Balcony','Bring in the laundry');state.rain=true;
  assert.match(visit('Balcony','Hang out laundry'),/wet/);
  visit('Balcony','Water the plants');assert.equal(flat.plants,2);
  visit('Balcony','Pet Chiku');assert.ok(room.player.y<10,'cat comes indoors in rain');
  choose('Call the cat Biscuit');assert.equal(flat.pet,'Biscuit');
});

test('home changes can be undone, saved, restored and kept separate across profiles',()=>{
  const {arrange,visit,flat,save}=home();
  arrange('Reading chair','Keep in storage');assert.equal(flat.layout.chair,null);
  arrange('Undo last move');assert.deepEqual(flat.layout.chair,defaultLayout.chair);
  arrange('Reading chair','Sun nook');
  arrange('Floor lamp','At the desk');
  arrange('Photo frame','Beside the desk lamp');
  visit('Lounge & desk','Switch on the lamp');
  visit('Lounge & desk','Frame a photo');
  assert.ok(flat.lamp);assert.equal(flat.photo,143);
  const again=home(save());
  assert.deepEqual(again.flat,flat);
  assert.equal(again.flat.room,'crosswinds-5b');
  assert.deepEqual(again.flat.layout.chair,furniture.chair.slots['Sun nook']);
  again.visit('Lounge & desk','Sit in the reading chair');assert.ok(again.room.player.seated);
  const other=home();
  assert.equal(other.flat.photo,undefined);assert.equal(other.flat.lamp,false);
  assert.deepEqual(other.flat.layout,defaultLayout);
});

test('blocked doors, furniture, actors and bad save coordinates fail safely',()=>{
  for(const at of [[14.9,.6],[13.4,5.1],[8.1,9.4],[2,2],[NaN,3],[5],'desk']){
    assert.equal(placement(defaultLayout,'chair',at),null,String(at));
  }
  assert.equal(placement(defaultLayout,'chair',[1.86,8.92],{x:2.5,y:9.5}),null);
  const recovered=restoreLayout({chair:[13.91,5],lamp:[100,300],frame:[-1,0]});
  assert.deepEqual(recovered,{chair:null,lamp:null,frame:null});
  for(const [id,item] of Object.entries(furniture))for(const [name,at] of Object.entries(item.slots)){
    const placed=placement(defaultLayout,id,at);
    assert.ok(placed,id+' / '+name);
    const scene=flatPlan(placed,true,true);
    assert.ok(routeTo(scene,{x:2.13,y:6.42},scene.spawn));
  }
});
