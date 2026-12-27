import {carModels as cars,vehicles} from './baner-vehicles.js';

const traffic=[
  ['light','Light','Long stretches of open road.'],
  ['balanced','Balanced','City traffic with room to overtake.'],
  ['realistic','Realistic','Busier roads and longer rush-hour queues.']
];
const assistance=[
  ['off','Off','Control your heading yourself.'],
  ['gentle','Gentle','Ease back into line after a turn.'],
  ['strong','Strong','Get more help following bends.']
];
const sensitivity=[
  ['low','Low','Make gradual steering adjustments.'],
  ['normal','Normal','Steady turns and lane changes.'],
  ['high','High','Turn quickly with smaller inputs.']
];
const throttle=[
  [false,'Hold','Keep a finger on Gas to accelerate.'],
  [true,'Auto-accelerate','Tap Start to drive. Tap Stop or brake to cancel.']
];

export function drivingPreferences(saved){
  const pick=(list,value,fallback)=>list.some(([id])=>id===value)?value:fallback;
  return {
    trafficDensity:pick(traffic,saved?.trafficDensity,'balanced'),
    carModel:pick(cars,saved?.carModel,'hatch'),
    steeringAssist:pick(assistance,saved?.steeringAssist,'gentle'),
    steeringSensitivity:pick(sensitivity,saved?.steeringSensitivity,'normal'),
    autoAccelerate:saved?.autoAccelerate===true
  };
}

export function drivingOptions({s,sheet,el,body,button,option,save,close},recover){
  sheet('Driving','driving-options');
  if(s.drive&&!s.passenger&&!s.activity)option('Recover vehicle','Move to a clear spot nearby',recover);
  function choices(key,title,list){
    const group=el('div','');
    el('h3',title,group);
    const row=el('div','',group,'row');
    row.setAttribute('role','group');
    row.setAttribute('aria-label',title);
    const hint=el('small','',group);
    hint.setAttribute('role','status');
    const buttons=list.map(([id,label])=>button(label,()=>{
      if(s[key]===id)return;
      s[key]=id;
      update();save();
    },row));
    function update(){
      list.forEach(([id,label,detail],i)=>{
        const selected=s[key]===id;
        buttons[i].setAttribute('aria-pressed',String(selected));
        if(selected)hint.textContent=label+' · '+(list===cars?Math.round(vehicles[id].top*3.6)+' km/h · ':'')+detail;
      });
    }
    update();
  }
  if(s.activity)el('small','Traffic stays on '+s.activity.density+' until this trip ends.');
  else choices('trafficDensity','Traffic density',traffic);
  choices('carModel',s.drive&&s.mode==='car'?'Your next car':'Car model',cars);
  choices('steeringAssist','Steering assistance',assistance);
  choices('steeringSensitivity','Steering sensitivity',sensitivity);
  choices('autoAccelerate','Touch pedals',throttle);
  button('Resume game',close,body,'gold');
}
