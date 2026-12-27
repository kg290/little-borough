import {carModels} from './baner-vehicles.js';
import {metres} from './baner-world.js';
import {raceTime,recordKey,progress} from './baner-road-activities.js';

export function driveMenu(game,routes,actions){
  const {s,el,button,option,sheet,body,child}=game;
  const {challenge,free,legacy,car,weather,controls}=actions;
  const whenFree=(label,show)=>child(label,open,show);
  function open(){
    sheet('Driving & runs','drive-menu');
    const name=carModels.find(([key])=>key===s.carModel)?.[1];
    const prefs=el('div','',body,'row');
    button(name,whenFree('drives',car),prefs);
    button(s.trafficDensity[0].toUpperCase()+s.trafficDensity.slice(1),whenFree('drives',controls),prefs);
    button(s.rain?'Rain':s.night>.4?'Night':'Day',whenFree('drives',weather),prefs);
    option('Free drive','Choose a starting road and explore at your pace',whenFree('drives',()=>choose('cruise')),false,'car');
    option('Time trials','Steer through the gates and beat your best time',whenFree('drives',()=>choose('trial')),false,'flag');
    option('Taxi driver','Pick up a passenger and drive them across Baner',whenFree('drives',()=>choose('taxi')),false,'car');
    option('Food stops','Find a restaurant and get directions',()=>{game.close();game.guide.open({group:'Food'});},false,'coffee');
    option('Boost runs','Original cycle and auto challenges',whenFree('drives',legacy),false,'bolt');
  }
  function choose(kind){
    const taxi=kind==='taxi',cruise=kind==='cruise';
    const list=taxi?routes.fares:routes.courses;
    sheet(taxi?'Taxi driver':cruise?'Free drive':'Time trials','drive-menu');
    el('p',taxi?'Stop by the passenger and press F or tap Pick up. Brake at the destination to drop them off. Aim for a smooth ride.':
      cruise?'Start in your selected car. Change the weather or choose a new ride whenever you like.':
      'Accelerate to start. Pass each gate in order. Times are saved for this car and traffic setting.');
    for(const route of list){
      const best=s.best[recordKey(route,s.carModel,s.trafficDensity)];
      const title=taxi?route.from+' → '+route.to:cruise?{amar:'Amar Paradigm',high:'To High Street',bypass:'NH48 southbound'}[route.id]:route.name;
      const subtitle=cruise?route.detail:metres(route.length)+(best?' · Best '+(taxi?best+'/100':raceTime(best)):'')+
        (taxi?'': ' · '+route.detail);
      option(title,subtitle,()=>cruise?free(route):challenge(route),false,taxi?'car':cruise?'car':'flag');
    }
  }
  return open;
}

export function tripOptions(game,{resume,views,cancel,restart}){
  const {s,el,sheet,body,button}=game;
  const a=s.activity,{left,status}=progress(s);
  sheet(a.taxi?'Taxi driver':a.course.name,'drive-menu');
  el('h3',status+' · '+metres(left)+' left');
  el('p',a.taxi?(a.onboard?'Stop by '+a.course.to+' to drop off your passenger.':'Pick up at '+a.course.from+'. Brake, then press F or tap Pick up.'):
    a.course.detail+' Cross the markers in order. '+(a.startAt!=null?'Room time keeps running.':'Your clock is paused.'));
  button('Resume',resume,body,'gold');
  button('Camera & lights',views);
  if(a.startAt==null)button('Restart',restart);
  button(a.taxi?'End taxi trip':'End time trial',cancel);
}

export function driveResults(game,route,result,actions){
  const {el,sheet,body,button}=game,{contacts,best,peak,elapsed,record,score}=result;
  const taxi=!!route.pickup;
  sheet(taxi?'Passenger dropped off':record?'Personal best!':'Finish line','drive-menu');
  el('h3',taxi?route.from+' → '+route.to:route.name);
  const data=el('div','',body,'drive-stats');
  const stats=taxi?[['Ride score',score+'/100'],['Best',best+'/100'],['Time',raceTime(elapsed)]]:
    [['Time',raceTime(elapsed)],['Best',raceTime(best)],['Peak',peak+' km/h']];
  for(const [key,val] of stats){
    const cell=el('div','',data);
    el('small',key,cell);el('strong',val,cell);
  }
  el('p',metres(route.length)+' · '+(contacts?contacts+' contact'+(contacts===1?'':'s'):'Clean drive'));
  button('Keep driving',game.close,body,'gold');
  const row=el('div','',body,'row');
  button(taxi?'Next passenger':'Retry',actions.again,row);
  button('Return to start',actions.back,row);
  if(actions.replay)button('Watch replay',actions.replay);
}
