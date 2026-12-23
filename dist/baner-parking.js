import {paintTraffic,liveries} from './baner-traffic.js';
import {rampHeight} from './baner-workplaces.js';

// Visitor trial inside the garage. The driver sets speed and direction,
// while the marked bend guides the wheels between the ramp and the meter.
const line=8.17-2.1,radius=3.15,curve=line+radius*Math.PI/2;
export const parkingLength=curve+1.35;
export function parkingPose(metres){
  const d=Math.min(parkingLength,Math.max(0,metres));
  if(d<=line)return {x:9.5,y:2.1+d,dx:0,dy:1};
  if(d>=curve)return {x:5+(parkingLength-d),y:11.32,dx:-1,dy:0};
  const a=(d-line)/radius;
  return {x:6.35+radius*Math.cos(a),y:8.17+radius*Math.sin(a),dx:-Math.sin(a),dy:Math.cos(a)};
}

export function garageTrial({state={},menu,save,play},power,set){
  let distance=0,cruise=false,driving=false;
  const colour=()=>state.interiors?.parkingPaint??state.carPaint??0;
  function park(){
    driving=cruise=false;
    if(state.interiors)state.interiors.parkingPaint=state.carPaint??0;
    set('parked',true);set('car-locked',false);play?.('door');
    return 'Bay 03 occupied · Use the meter to lock your car.';
  }
  function use(){
    if(driving){
      if(distance===parkingLength)return park();
      cruise=!cruise;
      return cruise?'Following the painted line · Tap again to brake.':'Stopped · Drive or reverse when ready.';
    }
    const parked=power('parked'),locked=power('car-locked');
    if(!menu)return parked?'Visitor parking · Bay 03 occupied':'Visitor parking · Bay 03 is free.';
    const choices=parked?[{
      label:locked?'Unlock the car':'Lock the car',detail:liveries[colour()][0]+' · Visitor parking',
      run:()=>{set('car-locked',!locked);save?.();play?.('bell');return locked?'Bay 03 unlocked.':'Car locked · See your bay in Phone → Maps.';}
    }]:[{
      label:'Drive to Bay 03',detail:'Guided parking · W / S to drive or reverse, or tap Drive',
      run:()=>{driving=true;cruise=false;distance=0;return 'Use W / S or tap Drive. Steering follows the yellow line.';}
    }];
    if(parked&&!locked)choices.push({label:'Collect the car',detail:'Return the visitor car and free the bay',run:()=>{
      set('parked',false);set('car-locked',false);
      if(state.interiors)delete state.interiors.parkingPaint;
      save?.();return 'Bay 03 is free again.';
    }});
    menu('Bay 03 · '+(parked?locked?'Locked':'Occupied':'Free'),choices);
  }
  function tick(dt,x,y){
    const input=-(x+y)*Math.SQRT1_2;
    if(Math.abs(input)>.08)cruise=false;
    distance=Math.max(0,Math.min(parkingLength,distance+(cruise?1:input)*3.1*Math.min(.1,dt)));
    if(distance===parkingLength)cruise=false;
  }
  function layer(layers,point){
    if(!driving&&!power('parked'))return;
    const {x,y,dx,dy}=parkingPose(driving?distance:parkingLength);
    const rise=rampHeight(x,y),pitch=Math.min(4.8,rise/1.96);
    const project=(a,b,z=0)=>{
      a=x+.8*(a-x);b=y+.8*(b-y);
      return [...point(a,b,rise-(b-y)*pitch+z*13),1];
    };
    layers.push({depth:Math.max(x+y+.12,y>8?18:0),draw:g=>{
      paintTraffic(g,project,x,y,dx,dy,'car',0,driving?.5:0,null,{showcase:true,paint:colour()});
    }});
  }
  return {use,tick,layer,cancel(){driving=cruise=false;},get driving(){return driving;},
    get actor(){const {x,y,dx,dy}=parkingPose(distance);return {x,y,fx:dx,fy:dy,moving:cruise};},
    get prompt(){return distance===parkingLength?'Park in Bay 03':cruise?'Brake':'Drive to Bay 03';}};
}
