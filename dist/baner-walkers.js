import {clamp,distance,segment} from './baner-world.js';
import {west,westHalf,roadShoulder} from './baner-amar.js';
import {plazaObstacles} from './baner-plaza.js';
import {blockObstacles} from './baner-blocks.js';

const lane=103404832;
// Start and end x coordinates and the clear strip's offset from the road.
const bays=new Map([[239844585,[-1,34,7.92]],[250162145,[-6,15,5.51]]]);
// Share the lost pavement width across both walking lines, leaving space at doors.
const pathShift=road=>roadShoulder(road)*2/3;
const random=n=>{const v=Math.sin(n*.739)*41763.873;return v-Math.floor(v);};

// Allow space for staff and parking on the shop aprons. The plaza shares
// the same positions and footprints as its painted vehicles and people.
const occupied=[
  [135.4,88.7],[143,91.45],[145.6,92.42],[148.8,93.8],[151.3,94],[154.8,95.35],[156.9,94.7],
  [166.1,99.4],[167.4,101],[169.2,101.03],[170.5,101.56],[171,100.8],[172,103.2],
  [176.6,103],[178.2,104.6],[179.8,105.24],[196.1,111.79],[198,112.47],
  [161.6,127],[163.2,127.5],[165,131.6],[166.5,129.4],[171,130.1],[178.3,132.7],
  [181.7,133.9],[184.7,135.5],[187.6,137],[196.6,143.6,2.6],[203,142.5,2.6],
  [239,158],[240.4,158.5],[242,160],[240.2,125.6],[252.2,134.3,2.6],
  [334.8,165.7,1.6],...plazaObstacles(),...blockObstacles
];
// The two long shopping streets check thousands of candidate steps. A
// fixture within the 8 m test must be in this column or an adjacent one.
const shopColumn=x=>Math.floor(x/8);
const fixtures=new Map();
for(const obstacle of occupied){
  const column=shopColumn(obstacle[0]);
  for(let i=column-1;i<=column+1;i++){
    if(!fixtures.has(i))fixtures.set(i,[]);
    fixtures.get(i).push(obstacle);
  }
}
function shopPaths(paths){
  return {...paths,clear(a,b){
    if(!paths.clear(a,b))return false;
    if(a[0]<120||a[0]>3420)return true;
    const nearby=fixtures.get(shopColumn(a[0]));
    return !nearby?.some(([x,y,r=1])=>Math.abs(x-a[0])<8&&segment(x,y,a,b)[2]<r);
  }};
}

// Only surveyed entrances on the outer side of this carriageway are
// eligible. Businesses sharing a door get a single visiting walker.
function entrances(road,places){
  const doors=[];
  for(const {id,approach} of places){
    if(!approach||!(id==='misal'||String(id).startsWith('baner-')))continue;
    const [x,y]=approach;
    if(x<125||x>360||Math.abs(y-45-x*.4)>30)continue;
    let start=0,best=Infinity,station;
    for(let i=1;i<road.poly.length;i++){
      const a=road.poly[i-1],b=road.poly[i],length=distance(a,b);
      const [u,v,d]=segment(x,y,a,b);
      if(d<best&&(y-v)*(b[0]-a[0])<(x-u)*(b[1]-a[1])){
        station=start+Math.hypot(u-a[0],v-a[1]);best=d;
      }
      start+=length;
    }
    const indore=id==='baner-A Taste of Indore';
    if(best<6||best>18||doors.some(door=>distance(approach,door.p)<2))continue;
    doors.push({p:approach,station,depth:best,indore});
  }
  return doors;
}

// A shared map vertex joins roads. An overpass without one leaves the
// pavement below it open. Only the segments at each mouth need checking.
function junctions(roads){
  const byNode=new Map();
  for(const road of roads){
    if(road.width<4.5||road.kind==='rail'||road.kind==='construction')continue;
    road.poly.forEach((p,i)=>{
      const key=p.join();
      if(!byNode.has(key))byNode.set(key,[]);
      byNode.get(key).push({road,i});
    });
  }
  return road=>{
    const mouths=[];
    for(const a of road.poly)for(const {road:other,i} of byNode.get(a.join())||[]){
      if(road.id===other.id)continue;
      const gap=a[0]>120&&a[0]<370&&Math.abs(a[1]-45-a[0]*.4)<20?1.42:.55;
      for(const b of [other.poly[i-1],other.poly[i+1]])if(b)mouths.push({a,b,r:other.width/2+roadShoulder(other)+gap});
    }
    return ([x,y])=>mouths.some(({a,b,r})=>x>=Math.min(a[0],b[0])-r&&x<=Math.max(a[0],b[0])+r&&
      segment(x,y,a,b)[2]<r);
  };
}

// Sample on the kerb, using the chord through each bend to avoid jumping
// sideways as the normal of the underlying road changes at a vertex.
function pavement(road,at,station,side,offset){
  const [x,y]=at(station,0),[u,v]=at(station-2,0),[l,h]=at(station+2,0);
  const length=Math.hypot(l-u,h-v)||1,dx=(l-u)/length,dy=(h-v)/length;
  let width=road.width/2+offset+pathShift(road);
  // The parked cars at the lawn and the opposite showroom leave just
  // one person’s width clear. Ease across the pavement around each bay.
  const bay=bays.get(road.id);
  if(bay){
    const [left,right,strip]=bay;
    width+=(strip-width)*clamp(Math.min(x-left,right-x)/4,0,1);
  }
  const amar=road.id===lane&&y> -117;
  // The west aisle runs behind the perpendicular parking at Emirus.
  if(road.id===lane&&y<=-117&&y>=-179){
    if(side<0)width=11.1+(offset-.48)*.88;
    else width=5.7+(offset-.48)*.43;
  }
  if(amar&&side<0){
    // Stay between the kerb and the autos. Follow the taper past the stalls.
    if(y< -110)width=4.95;
    else if(y<10)width=westHalf(y-dx*5,road.width)+(y< -78?.65:1.12);
  }
  let east=x-dy*side*width;
  const south=y+dx*side*width;
  if(amar&&side>0){
    // Beyond the last scooter there is room to follow the flared kerb.
    const stand=3.41-.74*clamp((-south-95)/6,0,1);
    east=Math.min(east,west(south)-stand);
  }
  return [east,south];
}

// Keep each walk on one uninterrupted stretch of pavement. A blocked part
// shortens the outing before it starts, so no one blinks out behind a wall.
function route(paths,road,at,side,start,end,offset,crossing){
  let best=[],points=[];
  const steps=Math.ceil((end-start)/3);
  for(let i=0;i<=steps;i++){
    const d=start+(end-start)*i/steps;
    const p=pavement(road,at,d,side,offset);
    if(crossing(p)){points=[];continue;}
    const prev=points.at(-1),span=prev?distance(prev.p,p):0;
    const before=points.at(-2)?.p;
    const folds=before&&(p[0]-prev.p[0])*(prev.p[0]-before[0])+(p[1]-prev.p[1])*(prev.p[1]-before[1])<0;
    if(prev&&(folds||span>5.5||span<.15||!paths.clear(prev.p,p)))points=[];
    if(!points.length&&!paths.canWalk(...p))continue;
    const length=points.length?prev.length+span:0;
    points.push({p,length,station:d});
    if(length>(best.at(-1)?.length||0))best=points;
  }
  const length=best.at(-1)?.length;
  if(length>=10)return {points:best,length};
}

function shopWalk(points,door,dir){
  const [x,y]=dir>0?points.at(-1):points[0],d=distance(door,[x,y]);
  const shop={dir,dx:(door[0]-x)/d,dy:(door[1]-y)/d};
  let length=0;
  const path=points.map((p,i)=>{
    if(i)length+=distance(points[i-1],p);
    return {p,length};
  });
  return {points:path,length,shop};
}

// A shopper peels away from the outer walking line on a shallow curve.
// Stop short of the entrance, preserving the player's path to the counter.
function visit(path,doors,at,paths,crossing,shift){
  for(const {p:door,station,depth,indore} of doors){
    const [x,y]=door;
    if(indore){
      // Between the Indore board and the side lane, the scooter row
      // leaves a short winding aisle instead of a continuous pavement.
      const aisle=[[x+1.2,y+1.2],[176.4,104.23],[177.5,103.75],[178.6,103],[180.9,102.9]];
      if(aisle.every((p,i)=>!crossing(p)&&paths.clear(i?aisle[i-1]:door,p)))return shopWalk(aisle,door,-1);
      continue;
    }
    if(!path)continue;
    const first=path.points[0].station,last=path.points.at(-1).station;
    if(station<first-7||station>last+7)continue;
    const dir=station>(first+last)/2?1:-1;
    // Ranade's doorway is right on the walking line. Stand a pace to
    // the side there, rather than stepping back into the through walkers.
    const [,,dx,dy]=at(station,0),narrow=depth<7.5;
    const target=narrow?at(station-dir*1.35,-6.12-shift).slice(0,2):[x-dy*1.35,y+dx*1.35];
    if(!paths.clear(target,door))continue;
    const lane=path.points.filter(p=>(station-p.station)*dir>clamp(depth-6,3,6)).map(p=>p.p);
    if(lane.length<2)continue;
    if(dir<0)lane.reverse();
    // Try an earlier turn if a row of parked vehicles blocks the near side.
    for(const lead of narrow?[2.2]:[1.1,4.5]){
      const points=lane.slice(),base=lane.at(-1),control=at(station-dir*lead,-6.26-shift);
      if(((control[0]-base[0])*dx+(control[1]-base[1])*dy)*dir<0)continue;
      for(let i=1;i<=6;i++){
        const f=i/6,q=1-f;
        const p=target.map((a,k)=>q*q*base[k]+2*q*f*control[k]+f*f*a);
        if(crossing(p)||!paths.clear(points.at(-1),p))break;
        points.push(p);
      }
      if(points.length!==lane.length+6)continue;
      if(dir<0)points.reverse();
      const walk=shopWalk(points,door,dir);
      if(walk.length>=6)return walk;
    }
  }
  return path;
}

// Only cross a short, undivided local street with two confirmed clear
// footways. The crossing is part of one existing walk, not a new actor.
function crossStreet(w,road,at,paths,crossing){
  const last=w.points.at(-1),a=last.p;
  const b=pavement(road,at,last.station,1,1.43);
  if(crossing(b)||!paths.clear(a,b))return;
  const span=distance(a,b),dx=(b[0]-a[0])/span,dy=(b[1]-a[1])/span;
  if(span<4||span>10.5)return;
  const points=w.points.concat({p:b,length:w.length+span});
  for(let i=1;i<=3;i++){
    const p=pavement(road,at,last.station-i*2.65,1,1.43),prev=points.at(-1);
    if(crossing(p)||!paths.clear(prev.p,p))return;
    points.push({p,length:prev.length+distance(prev.p,p)});
  }
  const length=points.at(-1).length;
  const kerb={from:w.length,to:w.length+span,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,
    fx:dy,fy:-dx,half:span/2};
  return {...w,length,points,travel:length/w.pace+w.rise,kerb};
}

function plan(road,paths,template,crossings,stops,places){
  const walks=[];
  if(road.width<4.5||['rail','trunk','motorway','construction'].includes(road.kind)||
    ['private','no','permit'].includes(road.access))return walks;
  const {length,at}=template(road),wide=road.width>=7;
  const first=road.id===lane?22:road.id===473560019?12:4;
  const count=Math.max(1,Math.round((length-first)/(wide?38:49)));
  const span=(length-first-4)/count;
  if(span<10)return walks;
  const crossing=crossings(road),platforms=stops.filter(stop=>stop.roadId===road.id);
  const doors=bays.has(road.id)?entrances(road,places):[];
  if(bays.has(road.id))paths=shopPaths(paths);
  // OSM IDs can be larger than signed 32-bit integers. Reserve a separate
  // interval per way, side and block, independent of the camera's draw order.
  for(const side of road.oneway?[-1]:[-1,1])for(let j=0;j<count;j++){
    const id=road.id*4096+(side>0?2048:0)+j*2;
    let start=first+span*j,end=start+span-1.6;
    // Leave the front door clear for passengers getting on and off.
    const gap=2.7,stop=platforms.find(p=>p.station>start-gap&&p.station<end+gap);
    if(stop){
      if(stop.station<(start+end)/2)start=stop.station+gap;
      else end=stop.station-gap;
    }
    const inner=route(paths,road,at,side,start,end,.48,crossing);
    const bay=bays.get(road.id);
    let narrow=road.id===lane&&start<155;
    if(bay){
      const x=at(start,0)[0],u=at(end,0)[0];
      narrow=Math.min(x,u)<bay[1]&&Math.max(x,u)>bay[0];
    }
    let outer=wide&&!narrow&&route(paths,road,at,side,start,end,1.76,crossing);
    // Keep the original pace seed when a companion leaves to browse.
    const pair=inner&&outer&&Math.abs(inner.length-outer.length)<.5&&
      distance(inner.points[0].p,outer.points[0].p)<1.6&&random(id+13)<.36;
    if(!stop&&doors.length){
      const local=doors.filter(p=>p.station>=start-.8&&p.station<end+.8);
      if(local.length)outer=visit(outer,local,at,paths,crossing,pathShift(road));
    }
    for(const [i,path] of [inner,outer].entries()){
      if(!path)continue;
      const seed=pair?id:id+i,pace=1.02+random(seed+5)*(path.shop?.33:.65);
      const rise=.72,travel=(pair&&!path.shop?inner.length:path.length)/pace+rise;
      const rest=1.5+random(seed+71)*4;
      const atStop=({p})=>stop&&Math.hypot(p[0]-stop.x,p[1]-stop.y)<4.5;
      const busEnd=atStop(path.points[0])?-1:atStop(path.points.at(-1))?1:0;
      const walk={...path,id:id+i,side,rise,travel,rest,busEnd,pace:path.length/(travel-rise),
        offset:random(seed+31)*2*(travel+rest)};
      if(side<0&&!i&&!pair&&!stop&&!road.oneway&&road.kind==='residential'&&road.width<=8.5&&j%3===0)
        walk.detour=crossStreet(walk,road,at,paths,crossing);
      walks.push(walk);
    }
  }
  return walks;
}

function position(points,d){
  let i=1;
  while(i<points.length-1&&points[i].length<d)i++;
  const a=points[i-1],b=points[i],t=(d-a.length)/(b.length-a.length);
  return [a.p[0]+(b.p[0]-a.p[0])*t,a.p[1]+(b.p[1]-a.p[1])*t];
}

// Integrate two short speed ramps with a constant-speed middle. Distance
// keeps increasing on the return trip to keep heel strikes in phase.
function sample(w,time){
  const {length,travel,rise,rest,pace}=w;
  const period=travel+rest,extra=w.shop?3.5:0;
  const cycle=period*2+extra,first=period+(w.shop?.dir===1?extra:0);
  const returning=time%cycle>=first,leg=2*Math.floor(time/cycle)+Number(returning);
  const phase=time%cycle-(returning?first:0);
  const left=Math.max(0,travel-phase),ramp=Math.min(phase,left,rise);
  const d=pace*(phase<rise?phase*phase/(2*rise):phase-rise/2);
  const walked=left<rise?length-pace*left*left/(2*rise):d;
  const dir=leg%2?-1:1,along=dir>0?walked:length-walked;
  return {dir,along,elapsed:phase-travel,speed:pace*ramp/rise,distance:leg*length+walked};
}

// Invert the eased route clock when someone changes direction for cover.
// After the rain, resume from the same point on the same pavement.
function timeAt(w,along,dir){
  const {length,travel,rise,rest,pace}=w;
  const run=dir>0?along:length-along,limit=rise*pace/2;
  const elapsed=run<limit?Math.sqrt(2*rise*run/pace):length-run<limit?
    travel-Math.sqrt(2*rise*(length-run)/pace):run/pace+rise/2;
  return elapsed+(dir<0?travel+rest+(w.shop?.dir===1?3.5:0):0);
}

function shelter(w,s,along){
  if(w.kerb)return;
  let best=Infinity,target;
  function offer(d){
    if(Math.abs(d-along)<best){best=Math.abs(d-along);target=d;}
  }
  if(w.shop)offer(w.shop.dir===1?w.length:0);
  if(w.busEnd)offer(w.busEnd===1?w.length:0);
  // Project the shelter onto the vetted route. Cutting across a shop apron
  // would let a commuter walk through its walls or the parked scooters.
  for(const [x,y] of s.shelters||[]){
    let nearest=2.35,at;
    for(let i=1;i<w.points.length;i++){
      const a=w.points[i-1],b=w.points[i];
      const [u,v,d]=segment(x,y,a.p,b.p);
      if(d>=nearest)continue;
      nearest=d;at=a.length+Math.hypot(u-a.p[0],v-a.p[1]);
    }
    if(at!=null)offer(clamp(at,0,w.length));
  }
  return target;
}

function waitingAt(kerb,s){
  const {x,y,fx,fy,half}=kerb;
  if(s.drive&&Math.hypot(s.player.x-x,s.player.y-y)<10)return true;
  for(const side of [-1,1]){
    if(s.traffic.clearance(x,y,side*fx,side*fy,half,.42)<half*6)return true;
  }
  return false;
}

function respond(w,t,s){
  let r=w.reaction;
  if(!r||r.seen>t||r.seen<t-1){
    const clock=t+w.offset;
    const start=sample(w,clock);
    r=w.reaction={seen:t,clock,distance:start.distance,open:0};
    if(w.kerb&&start.along>w.kerb.from&&start.along<w.kerb.to){
      r.clock=timeAt(w,start.dir===1?w.kerb.from:w.kerb.to,start.dir);
    }
  }
  const dt=t-r.seen;
  r.seen=t;
  const current=sample(w,r.clock),{along,dir}=current;
  const [x,y]=position(w.points,along);
  const kerb=w.kerb;
  const crossing=kerb&&along>kerb.from+.01&&along<kerb.to-.01;
  if(!crossing&&s.hornAt!=null&&t>=s.hornAt&&t-s.hornAt<.7&&
    Math.hypot(s.player.x-x,s.player.y-y)<14){
    r.look={x:s.player.x,y:s.player.y,until:s.hornAt+.86};
  }
  if(s.rain!==r.rain){
    r.rain=s.rain;r.cover=s.rain?shelter(w,s,along):undefined;
  }
  const startled=t<r.look?.until;
  const target=r.cover;
  let sheltered=false,waiting=false,hurry=false;
  if(!startled&&target!=null){
    const span=target-along;
    const stride=Math.min(Math.abs(span),dt*Math.min(2.12,w.pace*1.52));
    sheltered=Math.abs(span)-stride<.02;
    hurry=!sheltered;
    r.clock=timeAt(w,sheltered?target:along+Math.sign(span)*stride,Math.sign(span)||dir);
  }else if(!startled){
    const approach=kerb&&(dir===1?kerb.from-along:along-kerb.to);
    if(approach!=null&&approach>=-.01&&approach<.55)waiting=waitingAt(kerb,s);
    if(!waiting)r.clock+=dt*(crossing?1.25:1);
  }
  const next=sample(w,r.clock);
  const distance=Math.abs(next.along-along);
  r.distance+=distance;
  if(startled||sheltered||waiting)next.speed=0;
  else if(hurry||crossing)next.speed=dt?distance/dt:next.speed;
  r.open=clamp(r.open+dt*(s.rain&&!sheltered?2.25:-2.25),0,1);
  return {...next,distance:r.distance,waiting,sheltered,umbrellaOpen:r.open,look:startled?r.look:null};
}

function draw(w,t,visible,paint,s,blockers){
  if(s?.reservedWalkers?.has(w.id))return;
  const {points,length,rest,side,id}=w;
  const active=s&&!s.reduced;
  const motion=active?respond(w,t,s):sample(w,t+w.offset);
  const {dir,along,elapsed}=motion;
  const [x,y]=position(points,along);
  if(!visible(x,y,45))return;
  if(active&&w.kerb&&along>w.kerb.from&&along<w.kerb.to)blockers.set(id,{x,y,t});
  // Ease the facing through bends while keeping feet on the clear path.
  const [x0,y0]=position(points,Math.max(0,along-.9)),[x1,y1]=position(points,Math.min(length,along+.9));
  const span=Math.hypot(x1-x0,y1-y0)||1,u=(x1-x0)/span,v=(y1-y0)/span;
  // At the platform face the bus. Elsewhere look into the shop.
  const browsing=elapsed>0&&w.shop?.dir===dir;
  const turn=browsing?Math.acos(clamp(dir*(u*w.shop.dx+v*w.shop.dy),-1,1)):Math.PI/2;
  const pause=rest+(browsing?3.5:0);
  const angle=elapsed<=0?0:Math.min(turn,elapsed*2.9)+Math.max(0,Math.PI-turn-(pause-elapsed)*2.9);
  const facing=browsing?Math.sign(u*w.shop.dy-v*w.shop.dx)||side:w.busEnd===dir?-side:side;
  const forward=dir*Math.cos(angle),out=facing*Math.sin(angle);
  let dx=u*forward-v*out,dy=v*forward+u*out;
  if(motion.look){
    const a=motion.look.x-x,b=motion.look.y-y,d=Math.hypot(a,b);
    if(d>.1){dx=a/d;dy=b/d;}
  }else if(motion.waiting){
    const watch=Math.sin(t*2.5)>0?1:-1;
    dx=w.kerb.fx*watch;dy=w.kerb.fy*watch;
  }
  paint(x,y,dx,dy,'walk',id,motion);
}

export function createWalkers(paths,streetTemplate,roads=[],stops=[],places=[]){
  const routes=new WeakMap(),crossings=junctions(roads),blockers=new Map();
  function walkers(road,t,visible,paint,state){
    if(!routes.has(road))routes.set(road,plan(road,paths,streetTemplate,crossings,stops,places));
    for(const walk of routes.get(road)){
      const route=walk.detour&&state?.traffic?.clearance&&!state.reduced?walk.detour:walk;
      draw(route,t,visible,paint,state,blockers);
    }
  }
  walkers.blockers=(t,avoid)=>{
    for(const [id,person] of blockers){
      if(t-person.t>.18||person.t>t)blockers.delete(id);
      else avoid.push([person.x,person.y,.48]);
    }
  };
  return walkers;
}
