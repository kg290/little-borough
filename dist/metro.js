import {entranceLayer,paintPlatform,platformLayers} from './metro-art.js';

const stops=[
  {id:'metro-westbank',name:'Westbank',street:[-28.1,14.45],color:'#a44538',light:'#ed9660',motif:'apple',
    detail:{kind:'basket',x:1.11,y:8.98,sort:.8},label:'Check the apple crates',text:'A chalk note says the growers leave a few apples here for the night shift.'},
  {id:'metro-bramble',name:'Bramble Court',street:[12.65,8.03],color:'#35766c',light:'#97bf89',motif:'leaf',
    detail:{kind:'newspaperStand',x:1.11,y:9.25,sort:.6},label:'Read the platform paper',text:'A folded copy of the Evening Gazette has the crossword filled in with three different pens.'},
  {id:'metro-central',name:'Central Avenue',street:[62.99,14.17],stairs:[62.33,14.21],color:'#3e5581',light:'#81b7cd',motif:'star',
    detail:{kind:'clock',x:1.53,y:9.47},label:'Inspect the platform clock',text:'Both hands stopped at three when the station opened. A brass plaque beneath them marks the first departure.'}
];
const duration=4.6;
const gates=[[5.55,.74],[.74,5.55]];

export const metroEntrances=stops.map(({id,name,street:[x,y]})=>({
  id:id+'-door',x,y,action:'travel',label:'Enter '+name+' Metro',target:id,landing:[6.35,6.42]
}));
export const metroSolids=stops.map(stop=>{
  const [x,y]=stop.stairs||stop.street;
  return [x-.98,y-1.5,x+.98,y-.5];
});
export function metroStreetLayers(point,state){
  return stops.map(stop=>entranceLayer(point,state,stop));
}

function makeStation(stop,i){
  const lines=[1,-1].map((delta,side)=>{
    const dest=stops[(i+delta+stops.length)%stops.length],letter=side?'B':'A';
    const [x,y]=gates[side];
    return {id:'metro-'+letter.toLowerCase(),action:'metro',x,y,side,letter,range:1.7,target:dest.id,destination:dest.name,
      label:'Board '+letter+' to '+dest.name};
  });
  const exit={id:'metro-stairs',x:8.88,y:8.12,action:'travel',label:'Exit to '+stop.name,target:'court',landing:stop.street};
  const note='Platform A goes right to '+lines[0].destination+'. Platform B goes left to '+lines[1].destination+'. Board at either open door to ride free.';
  const features=[...lines,exit,
    {id:'metro-seat',action:'sit',x:3.66,y:9.48,seat:[3.66,8.69,6],seatFacing:[0,1],seatDepth:12.65,
      label:'Sit on the platform',text:'The tiles tremble a little as the fans turn overhead.'},
    {id:'metro-board',action:'inspect',x:1.85,y:2.09,label:'Read the line map',text:note},
    {id:'metro-detail',action:'inspect',x:1.55,y:10.52,label:stop.label,text:stop.text},
    {id:'metro-machine',action:'inspect',x:9.88,y:4.54,label:'Inspect the old ticket machine',
      text:'A worn brass coin slot is sealed with an enamel plate. All rides on the loop are now free.'}
  ];
  const areas=[
    {id:'a',name:'A · '+lines[0].destination,bounds:[3,0,11.5,3],activityPoint:gates[0]},
    {id:'b',name:'B · '+lines[1].destination,bounds:[0,3,3,11.5],activityPoint:gates[1]},
    {id:'exit',name:'Street exit',bounds:[7.3,7.2,11.5,11.5],activityPoint:[exit.x,exit.y]}
  ];
  return {id:stop.id,name:stop.name+' Metro',underground:true,spawn:metroEntrances[i].landing,
    note,bounds:[0,0,11.5,11.5],areas,features,lines,spawnFacing:[-1,-1],
    solids:[[.65,.65,1.98,1.37],[2.44,8.38,4.87,8.99],[9.15,2.64,10.59,3.87],[1.11,8.98,2.03,9.90],
      [7.66,8.8,10.4,11.5],[8.03,5.93,8.62,6.52],[5.93,8.03,6.52,8.62]],
    drawGround:(ctx,point,state)=>paintPlatform(ctx,point,state,stop,lines),
    layers:(point,state)=>platformLayers(point,state,stop,lines,duration)
  };
}
export const metroScenes=Object.fromEntries(stops.map((s,i)=>[s.id,makeStation(s,i)]));

export function metroFeatures(state){
  return state.metro?.riding?[]:metroScenes[state.scene]?.features||[];
}

export function useMetro(state,feature){
  const gate=metroFeatures(state).find(f=>f.action==='metro'&&f.id===feature.id);
  if(!gate||state.paused||state.seat||state.riding||Math.hypot(state.player.x-gate.x,state.player.y-gate.y)>gate.range)return '';
  state.metro={riding:true,from:state.scene,target:gate.target,elapsed:0};
  return 'Next stop · '+gate.destination;
}

export function restoreMetro(data,sceneId){
  if(data?.riding===true&&data.from===sceneId&&Object.hasOwn(metroScenes,sceneId)&&
    metroScenes[sceneId].lines.some(f=>f.target===data.target)&&
    Number.isFinite(data.elapsed)&&data.elapsed>=0&&data.elapsed<duration){
    return {riding:true,from:sceneId,target:data.target,elapsed:data.elapsed};
  }
  return {riding:false};
}

export function stepMetro(state,dt){
  const trip=state.metro;
  if(!trip?.riding||state.paused||trip.from!==state.scene)return;
  trip.elapsed+=dt;
  if(trip.elapsed<(state.reduced?.65:duration))return;
  // Hold the last carriage frame until the scene transition covers the departure platform.
  state.metro={...trip,riding:false,ended:state.t};
  const stop=metroScenes[trip.target];
  const platform=stop.lines.find(line=>line.target===trip.from);
  return {action:'travel',target:stop.id,landing:platform.side?[2.36,platform.y]:[platform.x,2.36],
    label:'Arrived at '+stop.name};
}
