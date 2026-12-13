import {railServices} from './baner-trains.js';

// NW to SE. The station pin, elevated building and street access are distinct.
// The paired stop nodes mark the leading cab, often 40 m from the platform centre.
const entrances=[
  [7944584964,1482515767,'Sports Complex',[-1068,-1490]],
  [13647113369,1482515762,'MITCON',[-601,-960]],
  [14334230175,1481769128,'R K Laxman Museum',[-19,-888]],
  [13647113368,1481769133,'High Street',[302,-434]],
  [13647113367,1481571382,'Balewadi Phata',[837,245]],
  [13647113366,1481571376,'Baner Gaon',[1977,762]],
  [13647113365,1481226992,'Pashan Link Road',[2700,1262]]
];

export function createMetro(map,paths){
  const lines=railServices(map),stations=[];
  for(const [id,key,short,gate] of entrances){
    const pin=map.places.find(p=>p.id===id);
    const approach=paths.restore(gate);
    if(pin&&approach)stations.push({index:stations.length,id,key,short,name:pin.name,pos:[pin.x,pin.y],approach});
  }
  function nearest(x,y){
    let closest,distance=Infinity;
    for(const station of stations){
      const [u,v]=station.approach,d=Math.hypot(x-u,y-v);
      if(d<distance){closest=station;distance=d;}
    }
    return closest;
  }

  function journey(from,to,t){
    if(!stations[from]||!stations[to]||from===to||!Number.isFinite(t))return null;
    for(const line of lines){
      const first=line.legs.findIndex(l=>l.name===stations[from].name);
      const last=line.legs.findIndex(l=>l.name===stations[to].name);
      if(first<0||last<=first)continue;
      const legs=line.legs.slice(first,last+1);
      const stops=legs.map(leg=>stations.find(station=>station.name===leg.name));
      if(stops.some(s=>!s))continue;
      const origin=legs[0],dest=legs.at(-1),distance=dest.to-origin.to;
      const poly=line.poly.slice(origin.vertex,dest.vertex+1);
      const departure=line.departure(origin,t);
      const stopTimes=legs.map(l=>departure-line.dwell+(l.arrival-origin.arrival));
      const arrival=stopTimes.at(-1);

      function at(time){
        let lastIndex=0;
        while(lastIndex+1<legs.length&&time>=stopTimes[lastIndex+1])lastIndex++;
        const done=time>=arrival,waiting=time<departure;
        const leave=lastIndex?stopTimes[lastIndex]+line.dwell:departure;
        const stopped=done||time<leave;
        const leg=legs[lastIndex+(stopped?0:1)];
        const {pos,dir,speed,nose}=line.passenger(leg,stopped?leg.arrival-leg.start:time-leave);
        return {pos,dir,speed,lastIndex,station:stopped?stops[lastIndex]:null,
          next:stops[lastIndex+1]??stops[lastIndex],progress:(nose-origin.to)/distance,
          remaining:Math.max(0,arrival-time),waiting,done};
      }
      return {stops,stopTimes,departure,arrival,distance,poly,at};
    }
    return null;
  }
  return {stations,nearest,journey};
}
