import test from 'node:test';
import assert from 'node:assert/strict';
import {drivingOptions,drivingPreferences} from '../dist/baner-driving-options.js';

const defaults={trafficDensity:'balanced',carModel:'hatch',steeringAssist:'gentle',steeringSensitivity:'normal',autoAccelerate:false};

test('driving preferences accept valid saved choices and repair missing or unknown fields independently',()=>{
  assert.deepEqual(drivingPreferences(),defaults);
  assert.deepEqual(drivingPreferences({trafficDensity:'light',carModel:'other',extra:1}),
    {...defaults,trafficDensity:'light'});
  assert.deepEqual(drivingPreferences({trafficDensity:['light'],carModel:'sedan'}),
    {...defaults,carModel:'sedan'});
  assert.deepEqual(drivingPreferences({steeringAssist:'off',steeringSensitivity:0}),
    {...defaults,steeringAssist:'off'});
  assert.deepEqual(drivingPreferences({steeringAssist:'on',steeringSensitivity:'low'}),
    {...defaults,steeringSensitivity:'low'});
  assert.deepEqual(drivingPreferences({autoAccelerate:'false'}),defaults);
});

function open(s){
  const controls={},saved=[],labels=[];
  const el=(tag,text)=>{const item={textContent:text,setAttribute(key,value){this[key]=value;}};
    labels.push(item);return item;};
  const button=(name,onclick)=>controls[name]={...el('button',name),onclick};
  const option=(name,detail,fn)=>button(name,fn);
  let recoveries=0;
  drivingOptions({s,el,option,button,sheet(){},close(){},save:()=>saved.push(drivingPreferences(s))},()=>recoveries++);
  return {controls,saved,labels,recoveries:()=>recoveries};
}

test('an active driving challenge keeps its traffic level and cannot use recovery',()=>{
  const s={...drivingPreferences(),mode:'car',drive:{model:'hatch'},activity:{density:'balanced'}};
  const {controls}=open(s);
  assert.ok(!controls['Recover vehicle']);
  assert.ok(!controls.Realistic);
  assert.ok(controls.Gentle);
});

test('driving options save in place without changing the active car and only offer recovery to its driver',()=>{
  const s={...drivingPreferences(),mode:'car',drive:{model:'hatch'}};
  const {controls,saved,labels,recoveries}=open(s);
  assert.equal(controls.Balanced['aria-pressed'],'true');
  controls.Realistic.onclick();
  controls.Sedan.onclick();
  controls.Sedan.onclick();
  assert.equal(controls.Balanced['aria-pressed'],'false');
  assert.equal(controls.Realistic['aria-pressed'],'true');
  assert.equal(controls.Sedan['aria-pressed'],'true');
  assert.equal(controls.Hatchback['aria-pressed'],'false');
  assert.equal(saved.length,2);
  assert.deepEqual(saved[1],{...defaults,trafficDensity:'realistic',carModel:'sedan'});
  assert.deepEqual(s.drive,{model:'hatch'});
  assert.ok(labels.some(el=>el.textContent.includes('next car')));
  controls['Recover vehicle'].onclick();
  assert.equal(recoveries(),1);
  assert.ok(!open({...s,passenger:{}}).controls['Recover vehicle']);
  assert.ok(!open({...s,mode:'walk',drive:null}).controls['Recover vehicle']);
});

test('drivers can tune steering assistance and sensitivity independently during a ride',()=>{
  const s={...defaults,mode:'motorcycle',drive:{speed:8}};
  const {controls,saved}=open(s);
  assert.equal(controls.Gentle['aria-pressed'],'true');
  assert.equal(controls.Normal['aria-pressed'],'true');
  controls.Off.onclick();
  controls.Low.onclick();
  assert.deepEqual(saved.at(-1),{...defaults,steeringAssist:'off',steeringSensitivity:'low'});
  controls.High.onclick();
  controls.Strong.onclick();
  assert.equal(controls.Gentle['aria-pressed'],'false');
  assert.equal(controls.Off['aria-pressed'],'false');
  assert.equal(controls.Low['aria-pressed'],'false');
  const restored=open(saved.at(-1));
  assert.equal(restored.controls.Strong['aria-pressed'],'true');
  assert.equal(restored.controls.High['aria-pressed'],'true');
  assert.equal(s.drive.speed,8);
});

test('automatic acceleration is an opt-in touch setting and stores only the preference',()=>{
  const s={...defaults,drive:{speed:0}};
  const {controls,saved}=open(s);
  assert.equal(controls.Hold['aria-pressed'],'true');
  controls['Auto-accelerate'].onclick();
  assert.deepEqual(saved[0],{...defaults,autoAccelerate:true});
  assert.deepEqual(s.drive,{speed:0});
  const restored=open(saved[0]);
  assert.equal(restored.controls['Auto-accelerate']['aria-pressed'],'true');
  restored.controls.Hold.onclick();
  assert.deepEqual(restored.saved[0],defaults);
});
