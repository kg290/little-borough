import {shrineEntrances} from './baner-shrines.js';
import {sitePins} from './baner-sites.js';
// Geography, route pins and saved positions stay in real metres east and south.
// Both the ground plane and the length of a walk use the same miniature scale.
const scale=2/3;
export const gameLength=metres=>metres*scale;
export const mapLength=units=>units/scale;
const halfWidth=gameLength(6),halfDepth=gameLength(3.25),rise=6;
export const metroHeight=11;
export const stationClearance=metroHeight*rise-15;
export const facadeHeight=b=>Math.round(b.height*rise);
export const iso=(x,y,z=0,ox=0,oy=0)=>[ox+(x-y)*halfWidth,oy+(x+y)*halfDepth-z*rise];
export const unproject=(u,v)=>[(u/halfWidth+v/halfDepth)/2,(v/halfDepth-u/halfWidth)/2];
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const travelSpeed=mode=>mode==='auto'?18:mode==='bike'?13.8:6.2;
export function travelTime(mode,metres){
  const seconds=Math.ceil(gameLength(metres)/travelSpeed(mode));
  return seconds<60?seconds+'s':Math.floor(seconds/60)+'m '+String(seconds%60).padStart(2,'0')+'s';
}
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
// Edges run left to right as seen from outside. Use this order both when
// assigning a shop to a wall and when projecting the same wall for a tap.
export function exterior(poly){
  const area=poly.reduce((s,[x,y],i)=>{
    const [u,v]=poly[(i+1)%poly.length];return s+x*v-y*u;
  },0);
  return area>0?poly.slice().reverse():poly;
}
export const metres=d=>d>=1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m';
export function routeLength(start,route){
  let length=0;
  for(const p of route){length+=distance(start,p);start=p;}
  return length;
}
export function segment(x,y,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1];
  const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1),0,1);
  const u=a[0]+dx*t,v=a[1]+dy*t;
  return [u,v,Math.hypot(u-x,v-y)];
}
const cell=96;
export function bounds(poly,padding=0){
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
  for(const [x,y] of poly){
    left=Math.min(left,x);
    top=Math.min(top,y);
    right=Math.max(right,x);
    bottom=Math.max(bottom,y);
  }
  return {left:left-padding,top:top-padding,right:right+padding,bottom:bottom+padding};
}
// The playable hull is clockwise in east/south coordinates. Convex edges
// keep a straight walk between any two interior points inside the district.
export function district({boundary,radius=2000}){
  const outline=boundary||Array.from({length:400},(_,i)=>[radius*Math.cos(i*Math.PI/200),radius*Math.sin(i*Math.PI/200)]);
  const sides=boundary?.map(([x,y],i)=>{
    const [u,v]=boundary[(i+1)%boundary.length],length=Math.hypot(u-x,v-y);
    const a=(v-y)/length,b=(x-u)/length;
    return {a,b,d:a*x+b*y};
  });
  const inner=sides?Math.min(...sides.map(side=>side.d)):radius;
  function contains(x,y,pad=0){
    const r2=x*x+y*y;
    if(inner+pad>=0&&r2<=(inner+pad)**2)return true;
    if(!sides||!Number.isFinite(r2))return false;
    for(const {a,b,d} of sides)if(a*x+b*y>d+pad+1e-7)return false;
    return true;
  }
  return {...bounds(outline),outline,contains};
}
const isArea=p=>['suburb','neighbourhood','quarter','locality'].includes(p.kind)||p.kind==='place'&&/ Hill$/.test(p.name);
function cells(view,fn){
  for(let j=Math.floor(view.top/cell);j<=Math.floor(view.bottom/cell);j++)
    for(let i=Math.floor(view.left/cell);i<=Math.floor(view.right/cell);i++)fn(j*2048+i);
}
export function indexWorld(map){
  const grid=new Map();
  const {outline,contains}=district(map);
  const limit=bounds(outline,512);
  grid.labels=(map.places||[]).filter(p=>isArea(p)&&p.name&&contains(p.x,p.y))
    .sort((a,b)=>Number(b.kind==='suburb')-Number(a.kind==='suburb'));
  for(const group of ['areas','roads','buildings'])for(const item of map[group]){
    const box=bounds(item.poly);
    // An imported river way can run tens of kilometres beyond the playable streets.
    box.left=Math.max(box.left,limit.left);box.right=Math.min(box.right,limit.right);
    box.top=Math.max(box.top,limit.top);box.bottom=Math.min(box.bottom,limit.bottom);
    if(box.left>box.right||box.top>box.bottom)continue;
    const entry={group,item,box};
    cells(box,key=>{
      if(!grid.has(key))grid.set(key,[]);
      grid.get(key).push(entry);
    });
  }
  return grid;
}
export function nearby(grid,view,group){
  const seen=new Set(),result={buildings:[],roads:[],areas:[]};
  cells(view,key=>{
    for(const e of grid.get(key)||[]){
      if(group&&e.group!==group)continue;
      const b=e.box;
      if(seen.has(e)||b.left>view.right||b.right<view.left||b.top>view.bottom||b.bottom<view.top)continue;
      seen.add(e);result[e.group].push(e.item);
    }
  });
  for(const items of Object.values(result))if(items.length>1)items.sort((a,b)=>a.id-b.id);
  return result;
}
export function areaName(grid,x,y,suburb=false){
  let name='',best=suburb?510:480;
  for(const p of grid.labels){
    if((p.kind==='suburb')!==suburb)continue;
    const d=Math.hypot(x-p.x,y-p.y);
    if(d<best){best=d;name=p.name;}
  }
  return name||(suburb?y< -345&&x<1100?'Balewadi':'Baner':areaName(grid,x,y,true));
}
export function streetName(grid,x,y){
  // Unnamed local lanes must not inherit the next arterial's name.
  if(x>=-8&&x<=71&&y>=-137&&y<=-91){
    if(y<=-126&&x>=0)return 'Crosswinds Society';
    if(y<=-116)return 'Crosswinds lane';
    return 'Amar Paradigm · Rear entrance';
  }
  if(x>=-45&&x< -8&&y>=-111&&y<=-34){
    if(y< -86)return 'West lane · Coffee kiosk';
    return y< -50?'West lane · Baner Biz Bay':'Amar Paradigm · Gate 3';
  }
  if(x>=25&&x<=52&&y>=-91&&y< -31)return 'Amar Paradigm · East side';
  if(x>52&&x<87&&y>=-91&&y< -55)return 'Serenade';
  if(x>=48&&x<=68&&y>=-55&&y< -8)return 'Sumati lane';
  if(x>0&&x<78&&y>=-206&&y< -137)return 'Crosswinds Society';
  if(x>=-82&&x<=-32&&y>=-181&&y< -123)return 'Emirus';
  if(x>=-156&&x<=-105&&y>=-181&&y<=-130)return 'Roll Ball & Skating';
  if(x>=-278&&x<=-170&&Math.abs(y+148.9-(x+170.9)*.0712)<10)return 'Lane Number 1';
  if(x>=-278&&x<=-190&&Math.abs(y+194.8-(x+202.3)*.073)<9)return 'Lane Number 2';
  if(x>=-279&&x<=-152&&Math.abs(y+237.1-(x+210.6)*.102)<14)return 'Lane Number 3';
  if(x>221&&x<267&&y> -200&&y< -124)return 'Dr Naidu Hospital';
  if(x>=-334&&x< -214&&Math.abs(y-207-(x+236.2)*.099)<12)return 'Vinayak Residency Road';
  if(y>=-66&&y<=87&&x+y*.14> -386&&x+y*.14< -324)return 'Baner E-Bus Depot';
  if(x>=-94&&x<=37&&Math.abs(y-277+x*.236)<12)return 'Veerbhadra Nagar Road';
  const rad=80;
  let best=rad,name='';
  for(const r of nearby(grid,{left:x-rad,top:y-rad,right:x+rad,bottom:y+rad},'roads').roads){
    if(!r.name||r.kind==='rail')continue;
    for(let i=1;i<r.poly.length;i++){
      const d=segment(x,y,r.poly[i-1],r.poly[i])[2];
      if(d<best){best=d;name=r.name;}
    }
  }
  // The nearest neighbourhood point can be Balewadi High Street, over
  // 400 m away. Unnamed residential ways in this block are still in Baner.
  if(!name&&Math.hypot(x-17.9,y+40.6)<=300)return 'Baner';
  return roadName(name)||areaName(grid,x,y);
}
// The rounded balcony outline reached into the kerb. Keep the rear wings
// and use the ground-level podium for drawing, taps, routing and collisions.
export function prepareDiningBlock(map){
  const b=map.buildings.find(b=>b.id===652379167);
  if(b?.poly.length===80&&b.poly[0][0]===-14.5&&b.poly[0][1]===-164.2){
    b.poly=[[-26,-128],[-26,-167],[-30.5,-167],...b.poly.slice(18,71).reverse(),[-32,-133],[-30,-129]];
    b.name='Emirus';
  }
  // At these four frontages the imported roof outline projects into the
  // kerb. Recess only the street corners, keeping door edges and rear walls.
  for(const [id,i,x,y,u,v] of [
    [359567702,3,67.4,64,67.9,61.3], // Food Farmaish
    [1462856903,0,128.1,87.5,128.36,85.4], // Jyoti
    [1462856904,0,139.3,90.5,139.5,89.5], // Traya
    [359684103,2,930.1,217.6,930.1,216.4],
    [359684103,3,915.9,217.9,915.9,216.15]
  ]){
    const poly=map.buildings.find(item=>item.id===id)?.poly;
    if(poly?.[i]?.[0]===x&&poly[i][1]===y)poly[i]=[u,v];
  }
  // The exposed frame and the low dining rooms are missing from this
  // snapshot. Negative IDs distinguish them from mapped buildings.
  if(!map.buildings.some(b=>b.id===-190))
    map.buildings.push({id:-190,x:-34.5,y:-202.5,kind:'construction',name:'',height:19,
      poly:[[-22,-190],[-22,-215],[-47,-215],[-47,-190]]});
  if(!map.buildings.some(b=>b.id===-611))
    map.buildings.push({id:-611,x:612.5,y:256,kind:'retail',name:'',height:5.3,
      poly:[[618.6,251],[606.4,251],[606.4,261],[618.6,261]]});
  // Remove the superseded pins before shopfront assignment and pedestrian
  // planning so they cannot reappear on an adjacent building.
  const replaced=new Set([6116153828,6116153829,6116153830,6116153831,9401996399,11245293887,12307079665]);
  map.places=map.places.filter(p=>!replaced.has(p.id));
}

export function nearestDining(places,here,paths){
  let best,range=3;
  for(const p of places){
    const d=distance(here,p.approach);
    if(d<range&&paths.clear(here,p.approach)){range=d;best=p;}
  }
  return best;
}

const menus=new Map([
  ['Irani Cafe',[['Bun maska','bun'],['Irani chai','cup']]],
  ['Baokin',[['Chilli Monk Bao','bao']]],
  ['Yana Sizzlers & Wok',[['Paneer tikka sizzler','sizzler']]],
  ['1BHK Superbar',[['Margherita pizza','pizza']]],
  ['Thorat’s Baarbeque Misal',[['Misal pav','misal']]],
  ['Way Down South',[['Idli sambar','idli'],['Masala dosa','dosa']]],
  ["Domino's",[['Margherita','pizza']]],
  ['KFC',[['Hot & Crispy Chicken','chicken'],['Zinger burger','burger']]],
  ['Pizza Hut',[['Margherita','pizza']]],
  ['Goan Canteen',[['Fish thali','thali']]],
  ['Paramhans Pure Veg',[['Dal bati churma thali','bati']]],
  ['Kolhapuri Khanaval',[['Biryani','biryani']]],
  ['Agastya Pav Bhaji & Misal Pav',[['Misal pav','misal']]]
]);

// Several street approaches share a lobby door. Keep the precise entrance
// for the return trip, even when a player changes floors before leaving.
export function entryAt(stop,point){
  return stop.gates?.reduce((best,gate)=>distance(gate.approach,point)<distance(best.approach,point)?gate:best);
}

// Each stop has a map position and a separate street-side arrival.
export function makeStops(map){
  const get=id=>map.buildings.find(b=>b.id===id)||map.places.find(b=>b.id===id);
  const stops=[
    ['amar','Amar Paradigm','Syngenta India HQ',359567759,'office',[-18,23.5]],
    ['highstreet','Balewadi High Street','Shops & cafés',12861335422,'cafe'],
    ['abz','Amar Business Zone','Commercial towers',1016934080,'office'],
    ['museum','R. K. Laxman Museum','Art & illustration',13805714808,'gallery'],
    ['stadium','Balewadi Stadium','Shiv Chhatrapati Sports Complex',656496104,'sports'],
    ['river','Mula River','West bank lookout',[1682,40],'outlook'],
    ['radha','Radha Chowk','NH 48 junction',10807064971,'junction'],
    ['phata','Balewadi Phata','Metro viaduct',13647113367,'metro'],
    ['manipal','Manipal Hospital','Baner Road',1122248412,'clinic'],
    // Keep the save and breakfast ride ID when the shop changes hands.
    ['misal','Nisarg Misal','Baner Road · निसर्ग मिसळ',1462856918,'cafe'],
    ['siemens','Siemens','Panchshil IT Park',549525699,'office'],
    ['orchid','Orchid Towers','Apartments',359567713,'home'],
    // Legacy breakfast finish and passport ID.
    ['chai','Agastya Pav Bhaji & Misal Pav','Krushnai · Shop 6',359567485,'cafe'],
    ['jupiter','Jupiter Hospital','East Baner',652021497,'clinic'],
    ['coffee','Blue Tokai Coffee Roasters','Baner Road',13706720613,'cafe'],
    ['park','Amar Business Park','Near the bypass',530735239,'office'],
    ['dot','Cafe Dot Com','Southern edge',12484083401,'cafe'],
    ['western',"K.K's Cafe",'West of NH 48',11576645324,'cafe'],
    ['arena','Sports Complex Metro','Northern approach',7944584964,'metro'],
    ['bakery','White Bells Bakers & Cafe','Near Jupiter Hospital',11276113478,'bakery'],
    ['bizbay','Baner Biz Bay','West lane',359770208,'office',[-35,-66]],
    ['imperia','Avenue Imperia','Baner Road',1389330264,'office',[31,41]],
    ['cpcb','Central Pollution Control Board','Sumati Lane',1389330265,'office',[60,16]],
    ['crosswinds','Crosswinds Society','Home · Across the rear lane',359770248,'home',[39,-131]]
  ];
  const street={highstreet:[304,-395],abz:[508,333],museum:[-101,-785],stadium:[-971,-828],
    radha:[-719,-394],phata:[837,245],manipal:[-260,-39],misal:[164,130],siemens:[304,-286],
    orchid:[271,9],chai:[656.4,220.1],jupiter:[1525,58],coffee:[-458,-246],park:[-411,-213],
    dot:[-395,1946],western:[-823,1195],arena:[-1068,-1490],bakery:[1559,162]};
  return stops.map(([id,name,subtitle,key,kind,approach])=>{
    const source=Array.isArray(key)?{x:key[0],y:key[1]}:get(key);
    const pos=id==='chai'?[656.4,216.4]:[source.x,source.y];
    const stop={id,name,subtitle,kind,pos,x:pos[0],y:pos[1],approach:approach||street[id]||pos,key:source.id};
    if(menus.has(name))stop.menu=menus.get(name);
    if(id==='amar'){
      stop.gates=[
        ['main','front','Front gate',stop.approach],
        ['east','front','East gate',[18,35]],
        ['gate-3','west','Gate 3',[-24,-41]],
        ['foyer','front','Front door',[5,7]],
        ['side','west','West door',[0,-40]],
        ['rear','rear','Rear entrance',[21,-100]]
      ].map(([id,side,label,approach])=>({id,side,label,approach}));
      stop.entrances=stop.gates.map(g=>g.approach);
    }
    if(id==='crosswinds')stop.gates=[{id:'society',side:'front',label:'Society gate',approach:stop.approach}];
    if(id==='bizbay')stop.entrances=[stop.approach,[-38,-55],[-35,-74.8]];
    if(id==='imperia')stop.entrances=[stop.approach,[36,43]];
    if(id==='manipal')stop.entrances=[stop.approach,[-222,-28]];
    return stop;
  });
}
export const publicWay=r=>!['rail','construction','motorway'].includes(r.kind)&&
  !['private','no','permit','customers'].includes(r.access);
export const searchText=name=>name.toLowerCase().replace(/[-._\s]+/g,'');
const roadName=name=>name==='Gopal Hari Deshmukh Marg'?'Baner Road':name;
function streetPins(roads,contains){
  const streets=new Map();
  for(const r of roads){
    if(!r.name||!publicWay(r))continue;
    const name=roadName(r.name),key=searchText(name);
    if(!streets.has(key))streets.set(key,{name,official:r.name,kind:r.kind,points:[]});
    const {points}=streets.get(key);
    for(const p of r.poly)if(contains(...p))points.push(p);
  }
  const pins=[];
  for(const [id,{name,official,kind,points}] of streets){
    // Omit a lone clipped endpoint when the street itself is off-map.
    if(points.length<2)continue;
    // Prefer a real vertex near the centre of both carriageways over a
    // bounding-box centre, which may fall inside a building or a river.
    const {left,right,top,bottom}=bounds(points);
    const centre=[(left+right)/2,(top+bottom)/2];
    const [x,y]=points.reduce((p,q)=>distance(p,centre)<=distance(q,centre)?p:q);
    const subtitle=name!==official?official:['footway','path','steps'].includes(kind)?'Walking path':'Street';
    pins.push({id:'road-'+id,name,subtitle,kind:'street',x,y,pos:[x,y]});
  }
  return pins;
}
export function placesForMap(map,stops){
  const list=stops.slice(),seen=new Set(stops.map(s=>searchText(s.name)));
  // The source retains historical office pins. The playable directory and
  // drop-off points instead use signs and public addresses in BANER-REFERENCES.
  const amar=stops.find(s=>s.id==='amar');
  if(amar){
    const main=amar.approach,side=amar.entrances[2];
    for(const [name,subtitle,key,approach,food] of [
      ['Amar Paradigm · Gate 3','West lane',amar.key,side],
      ['Amar Paradigm · Rear entrance','Crosswinds lane',amar.key,amar.gates.find(g=>g.side==='rear').approach],
      ['PMPML Baner E-Bus Depot','Baner Road · entrance',null,[-322.2,-62.9]],
      ['Veerbhadra Nagar Road','South of Rajyog Society',null,[-24,282.5]],
      ['Dr Naidu Hospital','Entrance court · Baner',null,[223.7,-147]],
      ['Emirus garden','Behind Wing G',null,[-56,-132]],
      ['Pyramid Corporate Park','Baner Road · worksite',null,[-142,68]],
      ['Serenade gate','Sumati lane',null,[57,-20]],
      ['Roll Ball & Skating','Western rink · Baner',null,[-130,-155]],
      ['Syngenta India','Amar Paradigm · HQ',amar.key,main],
      ['Syngenta Global Capability Center','Amar Paradigm · 102 & floor 3',amar.key,main],
      ['315Work Avenue','Amar Paradigm · 4',amar.key,side],
      ['Mylab Discovery Solutions','Amar Paradigm · 5',amar.key,side],
      ['FlytBase Labs','Amar Paradigm · 701',amar.key,side],
      ['ALTEN','Amar Paradigm · 2',amar.key,side],
      ['Ellora Pride','West lane',652379168,[-45,-19]],
      ['Equitas Small Finance Bank','Ellora Pride',652379168,[-45,-19]],
      ['MystyQ Spa','Ellora Pride · 2',652379168,[-45,-19]],
      ['Gargi Inn','Ellora Pride',652379168,[-46,-11]],
      ['Machu Tattoo & Piercing Studio','Ellora Pride · 6',652379168,[-45,-19]],
      ['CSB Bank','Baner Biz Bay',359770208,[-38,-55]],
      ['Canara Bank','Baner Biz Bay · Wing B',359770208,[-35,-66]],
      ["Marathi Bana",'Baner Biz Bay · B-101',359770208,[-35,-66]],
      ['B-102 · Film studio','Baner Biz Bay · Floor 1',359770208,[-35,-74.8]],
      ['We Idli Wale','Baner Biz Bay',359770208,[-35,-71]],
      ['Small Wonder Kids Clinic','Baner Biz Bay · C-103',359770208,[-33,-79]],
      ['Anura Wellness','Baner Biz Bay · A-101',359770208,[-38,-55]],
      ['La Chérie','Baner Biz Bay',359770208,[-34,-74]],
      ['Thorat’s Baarbeque Misal','Baner Biz Bay',359770208,[-32,-82]],
      ['Onion pickup','Baner Biz Bay · west lane',null,[-26,-84]],
      ['Coffee kiosk','Natural · north of Baner Biz Bay',null,[-22,-99],['Sip coffee','cup']],
      ['Produce cart','West lane',null,[-20,-105],['Try fresh fruit','fruit']],
      ['Emirus','Wing G · C2 lobby',652379167,[-23.6,-154.7]],
      ['Irani Cafe','Emirus · Wing G',652379167,[-23.6,-135]],
      ['Baokin','Emirus · Asian kitchen',652379167,[-23.6,-144.2]],
      ['Yana Sizzlers & Wok','Emirus · First floor',652379167,[-23.6,-150]],
      ['1BHK Superbar','Emirus · Wing G',652379167,[-23.6,-162]],
      ['Golden Empire','Baner Road',1379102888,[-16,50]],
      ['Covered cart','Beside Golden Empire',null,[-26.3,45]],
      ['Dynamic Distributors','Samsung · Golden Empire',1379102888,[-14,51]],
      ['Wooden Street','Bosch · Golden Empire',1379102888,[-21,48]],
      ['Mitra The Quarter Bar','Golden Empire',1379102888,[-16,50]],
      ['Fabindia','Avenue Imperia',1389330264,[36,43]],
      ['Nova IVF','Ellora Pride · 5',652379168,[-45,-19]],
      ['VCN Coworking','Avenue Imperia · 301–303',1389330264,[31,41]],
      ['Organic India Store','Avenue Imperia',1389330264,[31,41]],
      ['Femcare Fertility','Avenue Imperia',1389330264,[31,41]],
      ['Food Farmaish','Baner–Mahalunge Road · next to Fabindia',359567702,[67,51]],
      ['Antara Snacks','Baner Road · snack counter',359567702,[66,61],['Try a snack','snack']],
      ['Dalcha rice stall','Baner Road · east of Fabindia',null,[74,64.8],['Try dalcha rice','rice']],
      ['Aspirations','Baner Road',359786462,[103,66]],
      ['Interior Company','Aspirations · Baner Road',359786462,[103,66]],
      ['digiCloud','Aspirations · 301',359786462,[103,66]],
      ["Annie's Bar and Kitchen",'Aspirations · 1',359786462,[103,66]],
      ['Davangiri Loni Dosa','दावणगिरी लोणी डोसा · Baner Road',359786434,[117,73],['Try loni dosa','dosa']],
      ['Upsouth','Mahavir Park · Baner Road',1389631780,[164,53]],
      ['Pride Gateway','Baner Road',652379169,[-65,41]],
      ['Croma','Pride Gateway · Cromā',652379169,[-65,41]],
      ['The Boardroom','Pride Gateway',652379169,[-65,41]],
      ['MOC Cancer Care','Pride Gateway · 6',652379169,[-53.8,56.4]],
      ['Tata AIA Life Insurance','Pride Gateway · 204',652379169,[-53.8,56.4]],
      ['Raichandani Galaxy','Behind Golden Empire',1483440484,[-37.5,78]],
      ['Prime Business Bay','Rajyog Society · Baner Road',654020977,[-74,-7]],
      ["Men's Avenue",'Prime Business Bay',654020977,[-76,-7]],
      ['Kidz Avenue','Prime Business Bay',654020977,[-71,-6]],
      ['Zeqon','Prime Business Bay · showroom 2',654020977,[-67,-6]],
      ['FlexifyMe','Prime Business Bay',654020977,[-74,-7]],
      ['Spice Factory','Prime Business Bay · 5',654020977,[-68,-6]],
      ['Techlead','Techlead Bhavan · Baner Road',359931901,[-98,-13]],
      ['Way Down South','Sai Krupa · Baner Road',359931898,[-118,-21]],
      ['Mahalakshmi Pan Shop','Beside Way Down South',null,[-112,-20]],
      ['Unecha Estate','Baner Road',359719270,[-144,-34]],
      ['Bank of Baroda · Unecha Estate','Baner Mahalunge Road',359719270,[-144,-34]],
      ['INSD','Unecha Estate · design institute',359719270,[-150,-36]],
      ['45 Baner Street Raichandani','Baner Road',1389330294,[-208,-24]],
      ['Atithi Pure Veg','45 Baner Street',1389330294,[-208,-24]],
      ['Amar Megaplex','Baner Road',359719405,[-243,-71]],
      ['DMart','Amar Megaplex',359719405,[-224,-66]],
      ['IDeaS','Amar Megaplex · 3',359719405,[-243,-71]],
      ['Sodales Labs India','Amar Megaplex · 5',359719405,[-243,-71]],
      ["Domino's",'Baner Road · beside Manipal',1122248413,[-275,-47.3]],
      ['Jyoti Mini Market','Baner Road · ज्योती मिनी मार्केट',1462856903,[133.5,89.6]],
      ['Balaji Mobile','Beside Traya',1462856904,[141,92.2]],
      ['Traya Hairloss Solutions','Baner Road · Hair clinic',1462856904,[146,93.3]],
      ['Baner Pharma','बाणेर फार्मा',1462856904,[152.4,94.7]],
      ['A Taste of Indore','Baner Road · इंदौर',1482855408,[174,103],['Try poha','poha']],
      ['Achal Leela-Darshan','Baner Road',359924624,[197,107.6]],
      ['Kool Look','Achal Leela-Darshan',359924624,[197,107.6]],
      ['Keratis Clinic','Above Kool Look',359924624,[197,107.6]],
      ['Toy House','Beside Nisarg Misal',1462856918,[169.6,132.2]],
      ['7A Detailing','Baner Road',1462856918,[175.3,134]],
      ['Hotel Sasarwadi Mutton Khanawal','Baner Road · सासरवाडी',1462856918,[180.1,135.1]],
      ['Parihar Cycles','Baner Road · Hero Lectro',1462856918,[185.4,136.8]],
      ['Greystone','Tremont · Baner Road',1462856902,[201,146]],
      ['iSprout','Greystone · managed offices',1462856902,[201,146]],
      ['Komax','Greystone · iSprout · 5',1462856902,[201,146]],
      ['ACG Engineering','Greystone',1462856902,[201,146]],
      ['Icon Tower','Baner Road',359567489,[239,122]],
      ['Workflo by OYO','Icon Tower',359567489,[239,122]],
      ['Ola','Icon Tower · Ola Electric',359567489,[240,121.4]],
      ['SBI InTouch','Icon Tower · State Bank of India',359567489,[231,121]],
      ['State Bank of India · RACPC III','Icon Tower · Retail Assets Centralised Processing Center',359567489,[239,122]],
      ['IndusInd Bank','Icon Tower',359567489,[250,122.6]],
      ['Prospera','Baner Road',1462856919,[241,161.5]],
      ['Bluestone','Prospera · fine jewellery',1462856919,[238,161.3]],
      ['Eureka Coworking','Prospera · 5 & 6',1462856919,[241,161.5]],
      ['Shrileela Plaza','Baner Road',359786407,[277,141]],
      ['Girija Jewellers','Shrileela Plaza · गिरिजा',359786407,[277,141]],
      ['Kinghills Travels','Shrileela Plaza · 3',359786407,[277,141]],
      ['Ranade Capital','Baner Road',1462856901,[297,153.7]],
      ['P. N. Gadgil Exclusive','Ranade Capital · PNG Exclusive',1462856901,[297,153.7]],
      ['Bello by Livspace','Ranade Capital · 2',1462856901,[297,153.7]],
      ['Motion Education','Ranade Capital · 301',1462856901,[297,153.7]],
      ['Aria Tower','Baner Road',359786503,[323,156]],
      ['Punjab National Bank','Aria Tower · PNB',359786503,[323,156]],
      ['AccioJob','Aria Tower · 5',359786503,[323,156]],
      ['Aavas Financiers','Aria Tower · 201',359786503,[323,156]],
      ['Tiara Spaces','Baner Road',359719372,[272,175]],
      ['KFC','Tiara Spaces',359719372,[269,176]],
      ['Pizza Hut','Tiara Spaces',359719372,[275,176.6]],
      ['HDFC Life','Tiara Spaces',359719372,[272,175]],
      ['Airawat Handicraft','Furniture and handicrafts · Baner Road',1124059143,[293,184]],
      ['Paan shop','Beside Unity Commercial',10278530165,[305,187]],
      ['Unity Commercial','Baner Road',359719140,[316,188]],
      ['Simply Awesome Miss-N-Mr','Unity Commercial',359719140,[322,190.2]],
      ['Tattoos 1960','Unity Commercial',359719140,[317,188.5]],
      ['Goan Canteen','Unity Commercial',359719140,[311,187.7]],
      ['HR Remedy India','Unity Commercial · 3',359719140,[316,188]],
      ['Kargar Facility Services','Unity Commercial · 301–302',359719140,[316,188]],
      ['0 to 9 Women’s Care & Fertility Center','Unity Commercial · 2',359719140,[316,188]],
      ['The Gastro Clinic','Unity Commercial · 1',359719140,[316,188]],
      ['Strongbones Orthopaedic Clinic','Unity Commercial · 1',359719140,[316,188]],
      ['Opal Histopathology Center','Unity Commercial · 1',359719140,[316,188]],
      ['Stats Rooftop Sports Lounge','Unity Commercial · rooftop',359719140,[316,188]],
      ['Shree Capital','Baner Road',359719368,[335,197]],
      ['Shree Sagar','Shree Capital · pharmacy',359719368,[342,199]],
      ['Apollo Pharmacy','Shree Capital',359719368,[336,197.2]],
      ['Inner Casuals','Shree Capital · Jockey',359719368,[329,195.8]],
      ['Dr Batra’s','Shree Capital · 101',359719368,[335,197]],
      ['Dental Inn','Shree Capital · 302',359719368,[335,197]],
      ['Sangriya Developers','Shree Capital',359719368,[335,197]],
      ['Krushnai','Baner Road',359567485,[648,220.1]],
      ['Sugarcane juice','Krushnai · corner counter',359567485,[640.4,220.1]],
      ['Maruti Mobile','Krushnai',359567485,[643.6,220.1]],
      ['Bake Time Cake Shop','Krushnai',359567485,[646.9,220.1]],
      ['Ishwari Optical','Krushnai',359567485,[650,220.1]],
      ['Titan Royal Time','Krushnai',359567485,[653.3,220.1]],
      ['Hotel Amrita Executive','Baner Road',359567665,[675.9,219.1]],
      ['Amrita Pure Veg','Hotel Amrita Executive',359567665,[675.9,219.1]],
      ['La Commercia','Baner Road',1429718506,[650,245.5]],
      ['Max','La Commercia',1429718506,[683.3,245.6]],
      ['Silvostyle','La Commercia',1429718506,[661.36,245.6]],
      ['Gargi','La Commercia',1429718506,[674,245.6]],
      ['Reliance Trends','La Commercia',1429718506,[638.4,245.6]],
      ['Jagannath Krupa Sadan','Baner Road',359786387,[599,249]],
      ['Paramhans Pure Veg','परमहंस · Ganraj Chowk',-611,[609.45,249]],
      ['Kolhapuri Khanaval','कोल्हापुरी खानावळ · Ganraj Chowk',-611,[615.55,249]],
      ['Bottle Story','Baner Road',359567616,[624.9,211.4]],
      ['Crompton','Sharman Enterprises',359786387,[603.2,249]],
      ['Finolex','Jagannath Krupa Sadan',359786387,[596.5,249]],
      ['Cut & Beard','Jagannath Krupa Sadan',359786387,[592.8,249]],
      ['Vishal Xerox','Jagannath Krupa Sadan',359786387,[585.5,249]],
      ...sitePins(map)
    ]){
      if(seen.has(searchText(name)))continue;
      list.push({id:'baner-'+name,name,subtitle,key,approach,food,menu:menus.get(name),pos:approach,x:approach[0],y:approach[1]});
      seen.add(searchText(name));
    }
  }
  const superseded=new Set([670298363,13418325180,6128879920,6128879921,13418738392,6116153848,6116153862,
    13706671675,13706671666,6116153826,13461268169,10278530164]);
  const laneEntrances={
    ...shrineEntrances,
    1112455654:[-236.2,207],
    1389631779:[54,-18],1389330265:[60,16],1389330272:[67,-30]
  };
  const {contains}=district(map);
  // A bus stop and the street or neighbourhood it serves can share a name.
  for(const pin of [...map.places.filter(isArea),...streetPins(map.roads,contains),...map.places,...map.buildings]){
    const {id,x,y,name,kind}=pin;
    if(!name||superseded.has(id)||!contains(x,y)||seen.has(searchText(name)))continue;
    seen.add(searchText(name));
    if(pin.pos){list.push(pin);continue;}
    const place={id:'osm'+id,key:id,name,kind,subtitle:kind==='yes'?'Building':kind.replaceAll('_',' '),x,y,pos:[x,y]};
    if(laneEntrances[id]){
      place.approach=laneEntrances[id];
      if(id===1389330272)place.name='Serenade Royale';
    }
    list.push(place);
  }
  return list;
}
export const rides=[
  {name:'Baner breakfast',ids:['amar','misal','chai'],mode:'bike'},
  {name:'The office run',ids:['park','amar','abz','siemens'],mode:'bike'},
  {name:'High Street to the stadium',ids:['highstreet','museum','stadium'],mode:'bike'},
  {name:'Cross-town express',ids:['western','radha','phata','river'],mode:'auto'}
];
