import {bounds,clamp,distance,exterior,nearby,segment} from './baner-world.js';
import {sites} from './baner-sites.js';
import {shrineHeights} from './baner-shrines.js';

// These buildings already have individually illustrated street elevations.
// They share the roof/plot pass but keep their own signs, courtyards and bays.
const illustrated=new Set([
  1389631778,1389631779,1389330265,1389330272,359567515,1483440484,1389330286,1379102889,
  652379167,359567485,359786387,-190,359770229,359770248,359567665,1429718506,-611,359567616,
  359786407,1462856901,359786503,359719372,1124059143,359719140,359719368,
  1462856903,1462856904,1482855408,359924624,359567489,1462856902,1462856919,1462856918,
  654020977,359931901,359931898,359719270,359719405,1122248412,1122248413,1389330294,1496288689,
  359786462,359786434,359567702,1389631780,652379169,359770208,1379102888
]);
export function hasIllustration(b){
  return !!(sites[b.id]||shrineHeights[b.id]||illustrated.has(b.id)||
    b.landmark==='amar'||b.landmark==='avenue'||b.landmark==='ellora');
}

const namedStyles={
  1122242502:'workshop',1122242503:'workshop',1122242507:'workshop',1122242508:'workshop',
  1112455654:'walkup',
  359719149:'walkup',359719178:'veranda',359931897:'society',1389330297:'walkup',
  1389330296:'tower',359719246:'courtyard',359719207:'fins',359935318:'terracotta',
  359935310:'bungalow',1389330260:'veranda',359786498:'duplex',359786519:'veranda',
  359567649:'society',359567713:'society',359924594:'walkup',359931892:'courtyard',
  359770231:'society',359770211:'society',359567736:'society',632400774:'campus',
  359567637:'society',359567761:'walkup',1389359455:'clinic',
  654020977:'terracotta',652379169:'glass',359931901:'fins',359719270:'arcade',
  1379102888:'glass',359770208:'corner',668673535:'arcade',358553556965:'market'
};
const residential=new Set(['bungalow','duplex','rowhouse','veranda','courtyard','walkup','society','tower']);
// Exterior signs only. A visible name must not create a new destination.
const signs={359567637:'Tarangan',359567736:'Serenade',1389359455:'Dr Naidu Hospital',
  359924538:'Shroff Supriya Classic'};
const omit=new Set(['train_station','stadium','shed','roof','guardhouse','hut','toilets','temple']);
const civic=new Set(['government','community_centre','police','kindergarten']);
const business=new Set(['commercial','office','retail','company','bank','it','restaurant','cafe','hairdresser','political_party']);
function styleFor(b,seed,span){
  if(namedStyles[b.id])return namedStyles[b.id];
  if(b.use==='hotel'||b.kind==='hotel'||b.use==='hostel')return 'hotel';
  if(b.kind==='hospital'||/clinic|hospital/i.test(b.name))return 'clinic';
  if(civic.has(b.use)||civic.has(b.kind))return 'campus';
  if(b.kind==='construction')return 'workshop';
  if(b.shops?.length||business.has(b.kind)||business.has(b.use)||/office|business|infotech|IT park/i.test(b.name)){
    if(b.height>=15)return ['glass','fins','terracotta','campus','corner'][seed%5];
    if(b.height<=6.5)return seed%3?'market':'workshop';
    return ['arcade','corner','terracotta','market'][seed%4];
  }
  if(b.height>=23)return seed%3?'tower':'society';
  if(b.height>12)return ['courtyard','walkup','society','veranda'][seed%4];
  if(b.kind==='detached'||b.kind==='house')return seed%2?'duplex':'bungalow';
  if(b.height<6||span<9)return seed%3?'rowhouse':'bungalow';
  return ['veranda','duplex','walkup','rowhouse','courtyard','bungalow'][seed%6];
}

// Score the actual outward wall normal against the closest streets. A face
// across the back of the plot must not acquire a second shop when orbiting.
function streetEdge(poly,roads,anchors,b){
  // Serenade's lobby looks down the private drive behind the red arch.
  // The mapped service way on its west side leads to the office ramp.
  if(b.id===359567736)return {edge:0,door:.33};
  // These six narrow plots have a common driveway on Lane Number 1.
  if([359809092,359809146,359809074,359809151,359809148,359809132].includes(b.id))return {edge:0,door:.5};
  let best=Infinity,edge=0,door=.5;
  for(let i=0;i<poly.length;i++){
    const a=poly[i],q=poly[(i+1)%poly.length],span=distance(a,q);
    if(span<.2)continue;
    const dx=(q[0]-a[0])/span,dy=(q[1]-a[1])/span;
    const x=(a[0]+q[0])/2,y=(a[1]+q[1])/2;
    let score=70,at=.5;
    for(const [u,v] of anchors){
      const [px,py,d]=segment(u,v,a,q);
      if((v-py)*dx-(u-px)*dy<.1||d>24)continue;
      if(d-50<score){score=d-50;at=clamp(distance(a,[px,py])/span,.18,.82);}
    }
    if(score>=0)for(const {start,end,offset} of roads){
      const [u,v,d]=segment(x,y,start,end);
      const outward=(v-y)*dx-(u-x)*dy;
      if(outward<=0)continue;
      score=Math.min(score,d+offset+(d-outward)*3);
    }
    score+=Math.max(0,6-span)*6-Math.min(24,span)*.22;
    if(b.shopRows?.[i])score-=10;
    if(score<best){best=score;edge=i;door=at;}
  }
  return {edge,door};
}

// The limit is a ground distance, independent of map zoom or screen projection.
// Build the profiles once, after shop assignment, for both rendering paths.
export function prepareFrontages(map,grid,places){
  const amar=map.buildings.find(b=>b.landmark==='amar');
  if(!amar)return;
  const entrances=new Map();
  for(const p of places)if(p.approach&&p.key){
    if(!entrances.has(p.key))entrances.set(p.key,[]);
    entrances.get(p.key).push(p.approach);
  }
  for(const b of map.buildings){
    if(b===amar||omit.has(b.kind)||shrineHeights[b.id]||b.use==='place_of_worship'||
      Math.hypot(b.x-amar.x,b.y-amar.y)>700)continue;
    const poly=exterior(b.poly),view=bounds(poly,48),roads=[];
    // A single Baner Road way can run for kilometres. Only consider the
    // local segments once, even for curved facades with dozens of edges.
    for(const r of nearby(grid,view,'roads').roads){
      if(r.kind==='rail'||r.bridge||r.kind==='construction')continue;
      for(let i=1;i<r.poly.length;i++){
        const start=r.poly[i-1],end=r.poly[i];
        if(Math.max(start[0],end[0])<view.left||Math.min(start[0],end[0])>view.right||
           Math.max(start[1],end[1])<view.top||Math.min(start[1],end[1])>view.bottom)continue;
        roads.push({start,end,offset:(r.width<3?4:0)-r.width/2});
      }
    }
    const {edge,door}=streetEdge(poly,roads,entrances.get(b.id)||[],b);
    const seed=Math.imul(b.id^(b.id>>>16),0x9e3779b1)>>>0;
    const spans=poly.map((p,i)=>distance(p,poly[(i+1)%poly.length]));
    const style=styleFor(b,seed,spans[edge]),home=residential.has(style);
    const floors=Math.max(1,Math.round((b.height-(home ? .25 : .7))/(home?3.15:3.5)));
    const custom=hasIllustration(b);
    b.frontages=spans.map((span,i)=>({
      seed,style,home,floors,span,edge:i,main:i===edge,custom,
      door:i===edge?door:.5,name:b.name||signs[b.id]||'',venue:b.use,
      shops:(b.shopRows?.[i]||[]).map(item=>item.place)
    }));
  }
}
