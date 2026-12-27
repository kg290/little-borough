import {roadExtent} from './baner-amar.js';
import {roadLevel} from './baner-bypass.js';
import {clamp,distance,publicWay,routeLength} from './baner-world.js';

// Each leg is a one-way survey ID followed by optional start/end metres
// along that carriageway. A shared vertex can also delimit a partial leg.
const east=239844585,west=250162145,amar=696.28;
const turn=[523.5,214.1];
const highStreet=(from,to)=>[[east,from,turn],[250171794,turn],[345742744,0,to]];
const trials=[
  {id:'amar',name:'Amar Straight',detail:'Follow Baner Road east from the Amar Paradigm gate.',
    legs:[[east,amar,amar+550]]},
  {id:'high',name:'High Street Turn',detail:'Brake for a left onto Balewadi High Street, then follow the bends.',
    legs:highStreet(941,675)},
  {id:'bypass',name:'NH48 Flyover',detail:'Head south over Baner Road on the Katraj–Dehu Road Bypass.',
    legs:[[123612104,220],[1484133408],[52875679],[1494628498],[567656390,0,570]]}
];

// Locations projected from the public entrances onto the left kerb of
// the serving road. The two Amar trips use the same front-gate pull-in.
const jobs=[
  {id:'indore',from:'Amar Paradigm',to:'Taste of Indore',legs:[[east,amar,904.38]]},
  {id:'coffee',from:'Blue Tokai',to:'Amar Paradigm',legs:[[east,161.3,amar]]},
  {id:'depot',from:'Nisarg Misal',to:'PMPML Baner E-Bus Depot',legs:[[west,1022.72,1546.64]]},
  {id:'food',from:'Food Farmaish',to:'EatSure Food Court',legs:highStreet(785.11,284.58)}
];

function station(road,p){
  if(!Array.isArray(p))return p;
  let d=0;
  for(let i=0;i<road.poly.length;i++){
    if(i)d+=distance(road.poly[i-1],road.poly[i]);
    if(distance(road.poly[i],p)<.01)return d;
  }
  return NaN;
}

export function createDriveRoutes(map,template){
  const roads=new Map(map.roads.map(r=>[r.id,r]));
  function build({legs,...info}){
    const spans=[],points=[],heights=info.id==='bypass'?[]:null;
    for(const [id,a=0,b] of legs){
      const road=roads.get(id);
      if(!road?.oneway||!publicWay(road))return;
      const path=template(road),from=station(road,a),to=station(road,b??path.length);
      if(!(from>=0&&from<to&&to<=path.length+.01))return;
      const span={road,path,from,to},previous=spans.at(-1);
      if(previous){
        const joint=previous.path.at(previous.to,0),entry=path.at(from,0);
        if(distance(joint,entry)>.1)return;
        // Leave room to steer a sedan through a corner. A smooth curve
        // between approach tangents avoids a right-angle checkpoint.
        if(joint[2]*entry[2]+joint[3]*entry[3]<.8){
          previous.to-=9.5;span.from+=9.5;span.corner=joint;
        }
      }
      spans.push(span);
    }
    let start;
    for(const span of spans){
      const {road,path,from,to,corner}=span;
      if(corner){
        const a=points.at(-1),b=path.at(from,0);
        for(let i=1;i<6;i++){
          const t=i/6,u=1-t;
          points.push(a.map((x,j)=>u*u*x+2*u*t*corner[j]+t*t*b[j]));
        }
      }
      const count=Math.ceil((to-from)/5);
      for(let i=points.length&&!corner?1:0;i<=count;i++){
        const d=from+(to-from)*i/count;
        let offset=0;
        if(info.from){
          // Keep the doors next to the pavement while stopped, then
          // ease out to the through corridor over the next 26 metres.
          const gap=Math.min(span===spans[0]?d-from:Infinity,span===spans.at(-1)?to-d:Infinity);
          const t=clamp((gap-6)/26,0,1);
          offset=(1.6-roadExtent(road,path.at(d,0)[1],-1))*(1-t*t*(3-2*t));
        }
        const [x,y,fx,fy]=path.at(d,offset);
        start??=[x,y,fx,fy];
        points.push([x,y]);
        if(heights)heights.push(roadLevel(road,x,y));
      }
    }
    const route={...info,points,start,length:routeLength(points[0],points)};
    if(heights)route.heights=heights;
    if(info.from){route.pickup=points[0];route.dropoff=points.at(-1);}
    return route;
  }
  return {courses:trials.map(build).filter(Boolean),fares:jobs.map(build).filter(Boolean)};
}
