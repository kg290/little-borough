import {roadShoulder} from './baner-amar.js';
import {amarMedian,signalLight} from './baner-junction.js';
import {clamp,segment,nearby as around,publicWay} from './baner-world.js';
import {streamEnds} from './baner-flow-joins.js';
import {onDeck,roadLevel} from './baner-bypass.js';
import {driverProfile,roadProfile} from './baner-driver-profiles.js';
import {pass,pose,signal} from './baner-passing.js';
import {trafficBody,bodies,overlap,forwardGap} from './baner-vehicles.js';

// The two Baner carriageways and the streets feeding the two near corners.
// All lengths here are map metres. Heading and lateral offset are continuous
// through survey vertices, even when a scooter is leaning into a turn.
const east=239844585,west=250162145,north=103404832,south=473560019;
const mix=(a,b,f)=>a+(b-a)*f;
const hash=n=>(Math.imul(n^n>>>16,0x9e3779b1)>>>0)/4294967296;

// A smooth shoulder on each side of the commute keeps both the traffic
// simulation and the travel estimates on the same clock.
function windowAt(hour,start,end){
  return clamp(Math.min(hour-start,end-hour),0,1);
}
const demandFactor=mode=>mode==='light'?.18:mode==='balanced'?.46:1;
export function congestion(hour=12,mode){
  return Math.max(windowAt(hour,7.25,11),windowAt(hour,16.75,20.75))*demandFactor(mode);
}

function locate({poly},point){
  let d=0,best;
  for(let i=1;i<poly.length;i++){
    const a=poly[i-1],b=poly[i],dx=b[0]-a[0],dy=b[1]-a[1];
    const [x,y,dist]=segment(...point,a,b);
    if(!best||dist<best.dist)best={dist,station:d+Math.hypot(x-a[0],y-a[1]),
      side:Math.sign((point[0]-x)*dy-(point[1]-y)*dx)};
    d+=Math.hypot(dx,dy);
  }
  return best;
}

// Project both ends of each trench onto the same local road. The first
// and last 13 m of the restriction are the tapers into the shared lane.
function roadworks(roads,zones){
  const byRoad=new Map(),signals=new Map();
  for(const zone of zones){
    let best;
    for(const road of roads){
      if(road.oneway||road.width<4.5||road.width>=7||road.kind==='rail')continue;
      const a=locate(road,zone.a);
      if(!a||a.dist>road.width/2+zone.width/2)continue;
      const b=locate(road,zone.b);
      if(a.side!==b.side||b.dist>road.width/2+zone.width/2)continue;
      if(!best||a.dist+b.dist<best.score)best={road,a,b,score:a.dist+b.dist};
    }
    if(!best)continue;
    const {road,a,b}=best,forward=a.station<b.station;
    const signal={a:0,b:0,side:a.side*(forward?1:-1)};
    signals.set(zone,signal);
    byRoad.set(road,{signal,forward,side:a.side,lo:Math.min(a.station,b.station)-16,hi:Math.max(a.station,b.station)+16});
  }
  return {byRoad,signal:zone=>signals.get(zone)};
}

function workLights(group,t){
  const phase=(t+group[0].road%32)%32;
  for(let i=0;i<2;i++){
    const {work}=group[i],other=group[1-i];
    const elapsed=(phase+(work.endName==='a'?0:16))%32;
    // Never give an opposing green until the last vehicle has cleared
    // the taper, even when it stopped for a player in the trench lane.
    const occupied=other.drivers.some(car=>car.d+car.half>other.work.start+.001&&
      car.d-car.half<other.work.end+.6);
    work.signal[work.endName]=occupied||elapsed>=14?0:elapsed<12?2:1;
  }
}

function lanePath(template,reverse,offset,zone,local){
  const {length,at}=template;
  return d=>{
    const s=reverse?length-d:d;
    const radius=local?5.8:2;
    const [x,y]=at(s,0),[l,u]=at(s-radius,0),[r,v]=at(s+radius,0);
    const len=Math.hypot(r-l,v-u)||1;
    const dx=(r-l)/len,dy=(v-u)/len;
    let side=offset,turn=0;
    if(zone&&offset*zone.side<0&&s>zone.lo&&s<zone.hi){
      const start=s-zone.lo,end=zone.hi-s,t=clamp(Math.min(start,end)/13,0,1);
      const shift=zone.side*.91-offset;
      side+=shift*t*t*(3-2*t);
      turn=shift*(start<end?1:-1)*6*t*(1-t)/13;
    }
    const scale=(reverse?-1:1)/(turn?Math.hypot(1,turn):1);
    return [(x*2+(l+r)/2)/3-dy*side,(y*2+(u+v)/2)/3+dx*side,
      (dx-dy*turn)*scale,(dy+dx*turn)*scale];
  };
}

function bend(from,start,to,end){
  const [x,y,dx,dy]=from.at(start),[u,v,fx,fy]=to.at(end);
  const along=((u-x)*fy-(v-y)*fx)/(dx*fy-dy*fx);
  const cx=x+along*dx,cy=y+along*dy;
  const length=(Math.hypot(x-cx,y-cy)+Math.hypot(u-cx,v-cy))*.82;
  return {start,end,to,length,at:d=>{
    const t=clamp((d-start)/length,0,1);
    const a=mix(x,cx,t),b=mix(y,cy,t),h=mix(cx,u,t),k=mix(cy,v,t);
    const len=Math.hypot(h-a,k-b)||1;
    return [mix(a,h,t),mix(b,k,t),(h-a)/len,(k-b)/len];
  }};
}

// Imported nodes may mark a boarding point in the lane or a sign on the
// pavement. Use the nearest left kerb and preserve chainage along the road.
export const frontDoor=5.09,dwellTime=4.8;
function platforms(roads,places){
  const maxOffset=14;
  const stops=places.filter(p=>p.kind==='bus_stop').map(pin=>({pin,best:maxOffset}));
  if(!stops.length)return [];
  // Visit road segments in survey order so equidistant stops keep the
  // same kerb. Only stops near a segment's east-west extent can match.
  const columns=new Map(),column=x=>Math.floor(x/40);
  for(const entry of stops){
    const key=column(entry.pin.x);
    if(!columns.has(key))columns.set(key,[]);
    columns.get(key).push(entry);
  }
  const busRoads=roads.filter(r=>r.oneway&&r.width>=7&&['primary','secondary','tertiary'].includes(r.kind));
  for(const road of busRoads){
    let length=0;
    for(let i=1;i<road.poly.length;i++){
      const [x,y]=road.poly[i-1],[u,v]=road.poly[i],span=Math.hypot(u-x,v-y);
      if(!span)continue;
      const dx=(u-x)/span,dy=(v-y)/span;
      const first=column(Math.min(x,u)-maxOffset),last=column(Math.max(x,u)+maxOffset);
      for(let j=first;j<=last;j++)for(const entry of columns.get(j)||[]){
        const {pin,best}=entry;
        const along=(pin.x-x)*dx+(pin.y-y)*dy,left=(pin.x-x)*dy-(pin.y-y)*dx;
        const station=length+along;
        if(left<=0||left>=best||along<0||along>span||station<bodies.bus.half+frontDoor)continue;
        entry.best=left;
        const offset=road.width/2+2.95;
        entry.stop={...pin,roadId:road.id,station,dx,dy,x:x+along*dx+offset*dy,y:y+along*dy-offset*dx,
          dwell:0,doors:0,visits:0};
      }
      length+=span;
    }
  }
  return stops.map(({pin,stop})=>stop||{...pin});
}

// The playable district ends before these divided roads reconnect. Serve
// the two kerbs independently. Offsets are metres along the return road.
const termini=[
  // Balaji Mandir's westbound pole needs space for the rear of the bus.
  {arrival:9555748528,departure:9555748529,road:215998836,shift:8},
  // Someshwarwadi has one imported pole. Set the opposite game bay far
  // enough back to leave the pedestrian link clear of the metro pier.
  {arrival:13583153809,road:210343959,shift:-11}
];
function terminalSigns(stops,roads,template){
  const signs=stops.slice();
  for(const {arrival,departure,road,shift} of termini){
    const end=stops.find(p=>p.id===arrival);
    const sign=departure&&stops.find(p=>p.id===departure);
    if(!end||departure&&sign?.roadId!==road)continue;
    const way=roads.find(r=>r.id===road);
    if(!way)continue;
    const line=template(way);
    const station=(sign?.station??locate(way,[end.x,end.y])?.station)+shift;
    if(!(station>11&&station<line.length-1))continue;
    const [x,y,dx,dy]=line.at(station,-way.width/2-2.95);
    const bay=sign||{...end,id:-end.id};
    Object.assign(bay,{x,y,dx,dy,station,roadId:road,returnOf:arrival});
    if(!sign)signs.push(bay);
  }
  return signs;
}

// Reserve the length of the coach behind the front door once on a metre
// grid. Only procedural props use it, leaving surveyed trees intact.
function bayGrid(signs){
  const cells=new Set(),key=(x,y)=>Math.round(x)*65536+Math.round(y);
  for(const p of signs){
    const dx=p.dx||0,dy=p.dy||0;
    for(const along of [0,-4,-8]){
      const x=p.x-dy*.8+dx*along,y=p.y+dx*.8+dy*along;
      for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
        if(a*a+b*b<=9)cells.add(key(x+a,y+b));
      }
    }
  }
  return (x,y)=>cells.has(key(x,y));
}

export function createTraffic(roads,template,places=[],zones=[],grid){
  const stops=platforms(roads,places);
  const serviceStops=terminalSigns(stops,roads,template);
  const works=roadworks(roads,zones),median=amarMedian(roads);
  const lanes=new Map(),crossing=[];
  const ends=streamEnds(roads),ranges=new Map(),nearby=new Map();
  // Treat the two long bypass carriageways as continuous streams. Draw
  // each slice through its original road so deck height and culling agree.
  function carriageway(r){
    const parts=[],visited=new Set();
    while(ends(r).previous&&!visited.has(r)){
      visited.add(r);r=ends(r).previous;
    }
    const start=r,poly=[start.poly[0]];
    let distance=0;
    do{
      parts.push(r);poly.push(...r.poly.slice(1));
      const next=distance+template(r).length;
      ranges.set(r,[distance,next]);distance=next;
      r=ends(r).next;
    }while(r&&r!==start);
    return {parts,road:{...start,poly}};
  }
  const roadIndex=new Map(roads.map((r,i)=>[r,i]));
  let time=0,obstacles=[],rush=0,quiet=0,density='realistic',driver,observer;
  function headway(lane){
    const flow=density==='light'?.29:density==='balanced'?(lane.wide?.55:.75):1;
    return lane.gap*(1-.48*rush*lane.demand+quiet*lane.overnight)/flow;
  }
  function spacing(lane){
    // Two closer vehicles followed by an opening. Stagger adjacent lanes.
    if(density==='realistic'||!lane.wide)return 1;
    return (lane.serial+lane.seed)%3===0?1.88:.56;
  }
  function populate(lane){
    if(lane.end-lane.first<=16)return;
    const gap=headway(lane);
    const start=lane.side&&!lane.reverse?(lane.road===north?27:13):lane.first;
    for(let d=start+gap*hash(lane.seed+5);d<lane.end;d+=gap*spacing(lane)*(.84+.31*hash(lane.seed+lane.serial+9))){
      if(lane.side&&lane.reverse&&d>lane.line)break;
      if(lane.work&&d+bodies.sedan.half>lane.work.start&&d-bodies.sedan.half<lane.work.end)continue;
      let at=d;
      if(lane.offset>0&&lane.pair&&density!=='realistic'){
        // Shift a parallel start rather than creating a two-car wall.
        // Keep the stream's count and preserve safe following distances.
        const room=p=>p>=start&&p<=lane.end-2&&p>(lane.drivers.at(-1)?.d??-Infinity)+7&&
          !lane.pair.drivers.some(c=>Math.abs(c.d-p)<Math.max(5,c.half+3));
        if(!room(at))at=[d+6,d-6,d+10,d-10].find(room)??d;
      }
      spawn(lane,at);
    }
    if(lane.exit&&!lane.side){
      lane.drivers.forEach((car,i)=>car.turn=car.kind!=='bus'&&car.d<lane.line&&i%3===1);
    }
  }
  function roadLanes(r){
    if(lanes.has(r))return lanes.get(r);
    const trim=ends(r),chain=trim.previous||trim.next?carriageway(r):null;
    const levelWay=chain?.parts.find(onDeck)||r;
    if(chain)r=chain.road;
    const path=template(r),main=r.id===east||r.id===west;
    const zone=works.byRoad.get(r);
    const wide=r.width>=7,side=r.id===north||r.id===south;
    const profile=roadProfile(r),bypass=profile.area==='bypass';
    const count=r.oneway&&(!wide||r.lanes===1)?1:2;
    const blocks=[];
    if(grid)for(let d=0;d<path.length;d+=64)blocks.push(path.at(d+32,0));
    const group=Array.from({length:count},(_,i)=>{
      const reverse=!r.oneway&&i===1;
      // Buses run at the outer platform edge. Leave a strip of asphalt
      // between inner tyres and the divider, and space for a centre taxi.
      // Use a third of the added shoulder for the outer lane. This leaves
      // clearance at the kerb when the back of a long bus swings out.
      const outer=2.8+(i?0:roadShoulder(r)/3);
      const offset=bypass?(i?1:-1)*r.width/3:main&&i?2.48:count===1?0:(i?1:-1)*(r.oneway&&r.width>=9?outer:r.id===north?2.24:wide||zone?r.width*.22:Math.min(r.width*.27,r.width/2-1.16));
      // Keep the ends of local streams off the intersecting carriageway.
      const first=reverse?trim.end:trim.start,end=path.length-(reverse?trim.start:trim.end);
      const lane={levelWay,at:lanePath(path,reverse,offset,zone,!wide&&!zone),main,side,reverse,drivers:[],serial:0,first,end,road:r.id,rush,quiet,
        way:r,wide,density,offset,bypass,blocks,entering:new Set(),index:roadIndex.get(chain?.parts[0]||r)*2+i+1,
        demand:main?1:side?.82:wide?.9:.36,overnight:wide?.85+hash(r.id):2+hash(r.id)*2,
        speed:i&&profile.passing||profile.speed,length:path.length,
        gap:bypass?(i?58:49):main?(i?35:28):side?(r.id===north?40:59):wide?39:80,
        line:main?path.stop:side&&reverse?path.length-(r.id===north?23:10):Infinity,
        bus:wide&&r.oneway&&!i&&!bypass,seed:r.id+i*97,time};
      if(!path.length)return lane;
      if(zone)lane.work={signal:zone.signal,endName:zone.forward!==reverse?'a':'b',
        start:reverse?path.length-zone.hi:zone.lo,end:reverse?path.length-zone.lo:zone.hi};
      if(lane.bus){
        lane.stops=stops.filter(p=>p.roadId===r.id).sort((a,b)=>a.station-b.station);
        // At a bend the bus centre and its front door can sit on different
        // segments. Correct the stopping distance along the platform edge.
        for(const stop of lane.stops){
          const [x,y,dx,dy]=lane.at(stop.station-frontDoor);
          const u=x+dx*frontDoor+dy*bodies.bus.width,v=y+dy*frontDoor-dx*bodies.bus.width;
          stop.berth=stop.station-frontDoor+(stop.x-u)*stop.dx+(stop.y-v)*stop.dy;
        }
      }
      if(main||side)crossing.push(lane);
      return lane;
    });
    if(profile.passing&&count===2&&r.width>=7.4){
      group[0].pair=group[1];group[1].pair=group[0];
    }
    for(const lane of group)populate(lane);
    if(chain)for(const part of chain.parts)lanes.set(part,group);
    else lanes.set(r,group);
    return group;
  }
  function spawn(lane,d){
    const n=lane.serial++,seed=lane.seed+n*37;
    const kind=lane.bypass&&lane.offset<0&&(n+lane.seed)%5===0?'truck':
      lane.bus&&n%12===8?'bus':['car','scooter','auto','scooter','car','car','scooter'][Math.floor(hash(seed)*7)];
    const serviceSpeed=(lane.main?9.2:7.8)*(.88+.2*hash(seed+41));
    // A distant camera or audio pass may visit other lanes first.
    const id=n*roads.length*2+lane.index,{width,half}=trafficBody(kind,id);
    const profile=driverProfile(kind,id,lane.way,kind==='bus'?serviceSpeed:lane.speed),{cruise}=profile;
    lane.drivers.push({id,kind,d,speed:cruise,...profile,distance:d,half,width,
      call:kind==='bus'?lane.stops.findIndex(p=>p.berth>=d+cruise*cruise/5):-1,
      turn:lane.side&&lane.reverse||lane.exit&&kind!=='bus'&&n%3===1,braking:false});
  }
  // The left-hand turns use the same two mapped junction nodes as the taxi.
  // Opposing flows continue straight without changing carriageways.
  for(const [highway,branch,trim] of [[east,north,8.5],[west,south,0]]){
    const a=roads.find(r=>r.id===highway),b=roads.find(r=>r.id===branch);
    if(!a||!b)continue;
    const [through]=roadLanes(a),[outgoing,incoming]=roadLanes(b);
    const at=through.line+10;
    through.exit=bend(through,at-8,outgoing,trim+11);
    incoming.exit=bend(incoming,incoming.length-trim-9,through,at+10);
    through.incoming=incoming;
    through.drivers.forEach((car,i)=>car.turn=car.kind!=='bus'&&car.d<through.line&&i%3===1);
  }

  // Keep the same queues, signals and cruise speeds in the distance. Skip
  // pose, merge and obstacle work outside the immediate driving area.
  function close(lane,d,reach){
    if(!observer)return true;
    const p=lane.blocks[Math.floor((lane.reverse?lane.length-d:d)/64)];
    return !p||Math.abs(p[0]-observer.x)<reach+42&&Math.abs(p[1]-observer.y)<reach+42;
  }
  function tick(group,dt,t){
    const transfers=[];
    if(group[0].work)workLights(group,t);
    for(const lane of group){
      const {drivers,line,exit}=lane;
      if(!lane.length)continue;
      const light=Number.isFinite(line)?signalLight(t,lane.side):2;
      const demand=rush*lane.demand*demandFactor(density);
      // Advance from the front of the queue. Leave reaction space at speed
      // and close the gap gently as the vehicle ahead comes to a stop.
      let lead;
      for(let i=drivers.length-1;i>=0;i--){
        const car=drivers[i],{half,d,speed}=car;
        const turning=car.turn&&exit;
        const position=close(lane,d,145)||car.shoulder?pose(lane,car):null;
        if(position)pass(lane,car,lead,position,t,dt,driver,obstacles);
        let limit=car.cruise,gap=Infinity;
        if(demand&&!(line<d+half&&d<line+26)){
          // Slow patches travel upstream. A following vehicle still has to
          // brake for the actual queue ahead, even as its own patch clears.
          const wave=clamp(.5+.85*Math.sin(d*.036+t*.17+lane.road%13),0,1);
          limit*=1-demand*(.36+.58*wave);
        }
        function yieldTo(space,other=0){
          gap=Math.min(gap,Math.max(0,space));
          limit=Math.min(limit,Math.sqrt(other*other+Math.max(0,space)*6.6),
            Math.max(0,space)*1.14+other*.72);
        }
        function follow(other){
          const space=other.d-d-half-other.half-(turning&&d>exit.start-8?1.7:.95);
          yieldTo(space,other.speed);
          if(speed>other.speed&&space<speed*car.following)
            limit=Math.min(limit,other.speed+Math.max(0,space-other.speed*car.following)*.65);
        }
        if(lead){
          // The final quarter of a lane change is alongside the old
          // queue. Keep its order until transfer, without braking for a
          // stationary bumper that is already a full lane away.
          const change=car.change;
          if(change&&!lead.change&&d>change.start+change.length*.75)
            gap=Math.min(gap,Math.max(0,lead.d-d-.05));
          else follow(lead);
        }
        for(const other of lane.entering)if(other.d>d)follow(other);
        if(car.change){
          for(const other of car.change.target.drivers){
            if(other.d>d){follow(other);break;}
          }
        }
        if(lane.work){
          const {start,end,signal,endName}=lane.work;
          const room=start-d-half;
          if(room>=-.001&&signal[endName]!==2)yieldTo(room);
          if(d>=start-7&&d<end)limit=Math.min(limit,4.15);
        }
        const stop=car.call>=0&&lane.stops[car.call];
        if(stop){
          const remaining=stop.berth-d;
          if(remaining>Math.min(.001,dt*dt)){
            // At 2.5 m/s² the stopping distance is v²/5. Allow a full
            // tick of travel before braking to avoid a jerk at the kerb.
            gap=Math.min(gap,remaining);
            limit=Math.min(limit,Math.sqrt(5*remaining+(2.5*dt)**2)-2.5*dt);
          }else if(stop.dwell<dwellTime-1e-8){
            stop.dwell=Math.min(dwellTime,stop.dwell+dt);
            stop.doors=clamp((Math.min(stop.dwell,dwellTime-stop.dwell)-.25)*2,0,1);
            car.platform=stop;
            yieldTo(0);
          }else{
            stop.dwell=0;stop.visits++;car.platform=null;car.call++;
          }
        }
        const stopGap=line-d-half;
        // Cars already beyond the line clear the crossing. On amber,
        // brake if there is enough approach distance to stop comfortably.
        if(stopGap>=-.001&&(light===0||light===1&&stopGap>speed*speed/9))yieldTo(stopGap);
        // A green signal only permits entry once the preceding phase has
        // actually cleared. Hold at the line, never halfway round a turn.
        if(stopGap>=-.001&&stopGap<26&&light!==0){
          if(lane.side&&exit&&exit.to.drivers.some(b=>b.d+b.half>exit.to.line+.001&&b.d-b.half<exit.end+1))
            yieldTo(stopGap);
          if(lane.incoming?.drivers.some(b=>b.d+b.half>lane.incoming.line+.001))yieldTo(stopGap);
        }
        // A driver already in the bend occupies a space in the receiving
        // queue. Through traffic must respect it before the lane transfer.
        const incoming=lane.incoming;
        if(incoming&&!turning&&d<incoming.exit.end){
          for(let j=incoming.drivers.length-1;j>=0;j--){
            const other=incoming.drivers[j],arc=incoming.exit;
            if(other.d<arc.start)break;
            const along=arc.end-Math.min(arc.length+arc.start-other.d,11);
            if(d<along)yieldTo(along-d-half-other.half-.8,other.speed);
          }
        }
        if(turning&&d>exit.start-25){
          limit=Math.min(limit,Math.sqrt(19+Math.max(0,exit.start-d)*5));
          // Reserve the receiving lane before leaving the bend.
          const remaining=exit.start+exit.length-d;
          for(const other of exit.to.drivers){
            const ahead=other.d-exit.end;
            if(ahead>18)break;
            // Once in the merge, the through car behind our projected
            // position has already yielded above. Reserving its space in
            // both directions would deadlock both queues at rush hour.
            if(d>=exit.start&&ahead< -Math.min(remaining,11))continue;
            if(ahead> -other.half-half-2)yieldTo(remaining+ahead-half-other.half-1,other.speed);
          }
        }
        if(position&&obstacles.length)for(const [a,b,w,halfLength=w,z=0,fx,fy] of obstacles){
          const [x,y,dx,dy]=position;
          const f=(a-x)*dx+(b-y)*dy;
          if(f<=0||f>=32||Math.abs(z-roadLevel(lane.levelWay,x,y))>2.2)continue;
          const c=fx==null?1:Math.abs(dx*fx+dy*fy),s=fx==null?0:Math.abs(dx*fy-dy*fx);
          if(Math.abs((b-y)*dx-(a-x)*dy)<w*c+halfLength*s+car.width)yieldTo(f-halfLength*c-w*s-half-.6);
        }
        const v=clamp(limit,Math.max(0,speed-dt*car.brake),speed+dt*car.accel);
        const step=Math.min(gap,v*dt);
        car.speed=step/dt;car.distance+=step;car.d+=step;
        car.braking=car.speed<.2||car.speed<speed-dt*.6;
        if(car.change&&car.d>=car.change.start+car.change.length){
          const {target,shift}=car.change;
          target.entering.delete(car);
          car.change=null;
          car.returnAfter=shift>0?car.d+Math.max(30,car.speed*4):Infinity;
          car.cooldown=t+3;
          car.cruise=driverProfile(car.kind,car.id,target.way,target.speed).cruise;
          drivers.splice(i,1);
          transfers.push([target,car]);
          lead=car;
        }else if(turning&&car.d>=exit.start+exit.length){
          drivers.splice(i,1);
          car.d=exit.end+car.d-exit.start-exit.length;
          car.cruise=driverProfile(car.kind,car.id,exit.to.way,exit.to.speed).cruise;car.turn=false;
          transfers.push([exit.to,car]);
        }else if(!turning&&car.d>lane.end)drivers.splice(i,1);
        else lead=car;
      }
      if(lane.side&&!lane.reverse)continue;
      // At a trench beginning right at the junction, the inlet itself is
      // inside the restricted section. Hold that stream off map on red.
      if(lane.work&&lane.first+bodies.sedan.half>lane.work.start&&lane.work.signal[lane.work.endName]!==2)continue;
      if(lane.end-lane.first>16&&(!drivers.length||drivers[0].d-lane.first>headway(lane)*spacing(lane)*(.82+.4*hash(lane.seed+lane.serial)))){
        if(lane.pair&&density!=='realistic'&&lane.pair.drivers[0]?.d-lane.first<8)continue;
        if(driver){
          const [x,y]=lane.at(lane.first);
          if(reserved(lane,x,y,false))continue;
        }
        spawn(lane,lane.first);
        drivers.unshift(drivers.pop());
      }
    }
    for(const [lane,car] of transfers){
      const i=lane.drivers.findIndex(b=>b.d>car.d);
      lane.drivers.splice(i<0?lane.drivers.length:i,0,car);
    }
  }
  function advance(group){
    if(!group.length)return;
    // A manual change of the clock can skip several hours in one frame.
    // Rebuild only that visible stream. During normal play the incoming
    // headway changes gradually, preserving the cars already on the road.
    const first=group[0];
    if(first.started&&time===first.time&&first.density===density&&first.rush===rush&&first.quiet===quiet)return;
    if(first.density!==density||Math.abs(first.rush-rush)>.2||Math.abs(first.quiet-quiet)>.2||!first.started&&
      (first.rush!==rush||first.quiet!==quiet)){
      for(const lane of group){
        for(const car of lane.drivers)if(car.platform)car.platform.dwell=car.platform.doors=0;
        lane.entering.clear();lane.drivers.length=lane.serial=0;
        populate(lane);
      }
      first.started=false;
    }
    first.rush=rush;first.quiet=quiet;first.density=density;
    // A restored player can occupy one of the initially seeded positions.
    // Clear those overlaps before the first paint, including at frozen time 0.
    if(!group[0].started){
      group[0].started=true;
      if(obstacles.length)for(const lane of group){
        lane.drivers=lane.drivers.filter(car=>{
          const [x,y,dx,dy]=lane.at(car.d);
          return !reserved(lane,x,y,true)&&!obstacles.some(([a,b,w,length=w,z=0])=>
            Math.abs(z-roadLevel(lane.levelWay,x,y))<2.2&&
            Math.abs((a-x)*dx+(b-y)*dy)<car.half+length+.6&&
            Math.abs((b-y)*dx-(a-x)*dy)<car.width+w);
        });
      }
    }
    // Re-entering an area after a long absence must not stall a frame.
    for(let t=Math.max(time-.25,group[0].time);t<time-1e-8;){
      const dt=Math.min(.05,time-t);
      tick(group,dt,t);t+=dt;
    }
    group[0].time=time;
    if(group[0].work)workLights(group,time);
  }
  function reserved(lane,x,y,seeded){
    if(!driver||Math.abs(driver.z-roadLevel(lane.levelWay,x,y))>2.2)return false;
    const a=x-driver.x,b=y-driver.y,f=a*driver.fx+b*driver.fy;
    const horizon=Math.max(24,driver.speed*2.6+9);
    return Math.abs(a*driver.fy-b*driver.fx)<(seeded?2.6:8)&&f>-9&&f<horizon;
  }
  function begin(t,avoid=[],hour=12,mode='realistic',focus,player){
    time=t;obstacles=avoid;density=mode;driver=focus;
    observer=grid&&(player||driver);
    nearby.clear();
    rush=congestion(hour);
    quiet=clamp(Math.max(hour-21.5,6.5-hour)/2,0,1);
    advance(crossing);
    if(grid&&(player||avoid.length)){
      const x=player?.x??driver?.x??avoid[0][0],y=player?.y??driver?.y??avoid[0][1];
      // Simulate beyond the longest driving view. Changing camera must
      // never decide which vehicle reaches an intersection first.
      const radius=202;
      for(const r of around(grid,{left:x-radius,top:y-radius,right:x+radius,bottom:y+radius},'roads').roads){
        if(r.kind!=='rail'&&r.width>=4.5)sample(r);
      }
    }
  }
  // The nearest oriented body in the player's lane, in metres from the
  // front bumper. Only sample already active traffic, never wake the city.
  function clearance(x,y,fx,fy,width,half,z=0){
    let gap=Infinity;
    for(const car of nearby.values()){
      if(Math.abs(z-car.z)<2.2)gap=Math.min(gap,forwardGap(x,y,fx,fy,width,half,car));
    }
    return gap;
  }
  function contact(p,m,z){
    let best;
    for(const car of nearby.values()){
      if(Math.abs(z-car.z)>2.2)continue;
      const hit=overlap(p.x,p.y,p.fx,p.fy,m.width,m.half,car);
      if(hit&&(!best||hit.depth>best.depth))best=hit;
    }
    return best;
  }
  function sample(road,visible,paint,coach){
    if(!publicWay(road)&&!works.byRoad.has(road))return;
    const group=grid&&paint?lanes.get(road):roadLanes(road);
    if(!group)return;
    if((!grid||!paint)&&!group[0].side&&!group[0].main)advance(group);
    const range=ranges.get(road);
    for(const lane of group)for(const car of lane.drivers){
      if(range&&(car.d<range[0]||car.d>=range[1]))continue;
      if(!paint&&!close(lane,car.d,58))continue;
      const {d,kind,id}=car,exit=car.turn&&lane.exit;
      const [x,y,dx,dy]=pose(lane,car);
      const {width,half}=car;
      const opacity=lane.main||lane.side?1:clamp(Math.min(d-lane.first,lane.end-d)/5,0,1);
      if((!paint||!grid)&&opacity>=.5&&obstacles.some(([a,b])=>Math.abs(a-x)<48&&Math.abs(b-y)<48))
        nearby.set(id,{x,y,dx,dy,width,half,z:roadLevel(road,x,y),car});
      if(!paint)continue;
      if(coach&&Math.abs((coach.x-x)*dy-(coach.y-y)*dx)<1.5+width&&
        Math.abs((coach.x-x)*dx+(coach.y-y)*dy)<5.9+half)continue;
      if(!visible(x,y,72))continue;
      paint(x,y,dx,dy,kind,id,{t:time,speed:car.speed,distance:car.distance,half,
        stopId:car.platform?.id||0,doors:car.platform?.doors||0,
        opacity,style:car.style,manoeuvre:car.change?.reason,
        indicator:exit&&d>exit.start-14?-1:signal(car),
        braking:car.braking,turn:exit&&d>exit.start-14?-1:signal(car)});
    }
  }
  return {begin,draw:sample,stops,serviceStops,atBusBay:bayGrid(serviceStops),clearance,contact,
    diversion:road=>works.byRoad.has(road),workSignal:works.signal,median};
}
