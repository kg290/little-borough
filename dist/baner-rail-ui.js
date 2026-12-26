import {distance,metres,routeLength,travelTime} from './baner-world.js';
import {exitIndex} from './baner-rail-trip.js';

export const trainIcon='<svg class="sprite" viewBox="0 0 24 24" aria-hidden="true"><path fill="#f8eaca" d="M5 2h14v2h2v14h-3v2H6v-2H3V4h2z"/><path fill="#df397e" d="M3 11h18v7H3z"/><path fill="#19383a" d="M5 5h14v6H5zM8 14h8v4H8z"/><path fill="#ffc76a" d="M9 3h6v1H9zM5 14h2v2H5zm12 0h2v2h-2zM4 20h4v2H4zm12 0h4v2h-4z"/><path fill="#8cbcc0" d="M6 6h7L9 9H6z"/></svg>';
export const gateRange=10;
const duration=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
const stopCount=n=>n+' stop'+(n===1?'':'s');

export function stationPins(service){
  return service.stations.map(station=>({
    ...station,id:'rail-'+station.index,kind:'metro',name:station.short+' Metro',
    subtitle:'Pink Line · '+station.name,station
  }));
}

// The route diagram doubles as the station picker. It stays in geographic
// order even when the destination is on the northwest end of the line.
export function railPlanner(s,service,paths,pins,{sheet,body,el,button,start,map,cab}){
  return function plan(selected,boarding,taxi=false){
    const here=[s.player.x,s.player.y],stations=service.stations;
    let from=boarding||service.nearest(...here),to=selected&&selected!==from?selected:null;
    sheet('Pune Metro','rail-plan');
    const origin=el('label','',body,'rail-origin');
    el('span','Board at',origin);
    const select=el('select','',origin);
    for(const st of stations){
      const opt=el('option',st.short,select);
      opt.value=st.index;opt.selected=st===from;
    }
    const access=el('div','',body,'rail-access'),walk=el('small','',access);
    let ride;
    const modeButton=button('Taxi to gate',()=>{taxi=!taxi;render();},access);
    button('Map',()=>map(pins[from.index],()=>plan(to,from,taxi)),access);
    const note=el('div','',body,'line-key');
    el('strong','Pink Line',note);el('span','Choose a destination',note);
    const list=el('div','',body,'rail-list');
    const footer=el('div','',body,'rail-book');
    const ticket=el('div','',footer);
    ticket.setAttribute('aria-live','polite');
    const summary=el('strong','',ticket),detail=el('small','',ticket);
    const go=button('Take metro',()=>start(from,to,taxi?ride:null),footer,'gold');
    go.id='board-metro';
    const rows=stations.map(st=>{
      const b=button('',()=>{to=st;render();},list);
      b.dataset.station=st.index;
      el('i','',b);el('span',st.short,b);el('small','',b);
      return b;
    });
    let local,connected,length;
    function approach(){
      local=distance(here,from.approach)<gateRange;
      const path=local?[]:paths.route(here,from.approach);
      ride=local?null:cab(here,from.approach);
      if(!ride)taxi=false;
      modeButton.hidden=!ride;
      length=routeLength(here,path);
      connected=local||path.length>0;
      render();
    }
    function render(){
      const mode={walk:'Walk',bike:'Cycle',auto:'Auto'}[s.mode]||'Walk';
      modeButton.textContent=taxi?mode+' instead':'Taxi to gate';
      walk.textContent=local?'At the station':taxi?'Taxi to station':connected?mode+' '+metres(length)+' · '+travelTime(s.mode,length):'No route to this station';
      for(const st of stations){
        const row=rows[st.index],origin=st===from,end=st===to;
        const inLine=to&&st.index>=Math.min(from.index,to.index)&&st.index<Math.max(from.index,to.index);
        row.disabled=origin;row.setAttribute('aria-pressed',String(end));
        row.classList.toggle('along',!!inLine);
        row.lastElementChild.textContent=origin?'Board here':end?'Get off':stopCount(Math.abs(st.index-from.index));
      }
      go.disabled=!to||(!connected&&!taxi);
      if(!to){summary.textContent='Where to?';detail.textContent='Select a stop above';go.textContent='Take metro';return;}
      const trip=service.journey(from.index,to.index,s.railTime);
      const sec=Math.ceil((trip.arrival-trip.departure)/3);
      summary.textContent=to.short;
      detail.textContent=stopCount(trip.stops.length-1)+' · '+duration(sec)+' aboard';
      go.textContent=local?'Board metro':taxi?'Taxi + metro':'Go to station';
    }
    select.onchange=()=>{
      from=stations[Number(select.value)];if(to===from)to=null;approach();
    };
    approach();
  };
}

export function tripStatus(s){
  const m=s.metro;
  if(m.phase==='exit')return ['ARRIVING',m.journey.stops[m.end].short,'Exit'];
  const waiting=m.phase==='platform',{station,next}=m.sample;
  const left=(waiting?m.journey.departure:m.journey.stopTimes[m.end])-s.railTime;
  const title=waiting?'DEPARTS IN':station?'AT STATION':'NEXT STOP';
  return [title,waiting?m.from.short:(station||next).short,duration(Math.ceil(Math.max(0,left)/m.rate))];
}

export function railOptions(s,{sheet,el,button,body,close,cancel,exit}){
  const m=s.metro;
  sheet('Pink Line','rail-plan');
  const leg=m.phase==='access'||m.phase==='platform';
  const stations=m.journey?.stops;
  const n=leg?Math.abs(m.from.index-m.to.index):m.end-m.sample.lastIndex;
  el('h3',m.from.short+' → '+(stations?.[m.end]||m.to).short);
  el('p',leg?(m.phase==='access'?'Follow the route to the station. Boarding is automatic.':'Your train will stop here. Boarding is automatic.'):
    m.phase==='exit'?'Leaving the station…':stopCount(n)+' remaining · You’ll leave at street level.');
  if(stations){
    const route=el('div','',body,'rail-itinerary');
    stations.slice(0,m.end+1).forEach((stop,i)=>{
      const row=el('div',stop.short,route);
      if(i<m.sample.lastIndex)row.className='passed';
      if(i===m.sample.lastIndex)el('small',m.sample.station?'Here':'Departed',row);
    });
  }
  button('Resume',close,body,'gold');
  if(leg)button(m.phase==='access'?'Stop route':'Leave platform',cancel);
  else if(m.phase==='ride'){
    const index=exitIndex(s);
    if(index<m.end)button('Get off at '+stations[index].short,exit);
  }
}
