import {signalLight} from './baner-junction.js';
import {clamp} from './baner-world.js';

// The two Baner carriageways and the streets feeding the two near corners.
// All lengths here are map metres. Heading and lateral offset are continuous
// through survey vertices, even when a scooter is leaning into a turn.
const east=239844585,west=250162145,north=103404832,south=473560019;
const mix=(a,b,f)=>a+(b-a)*f;
const size={bus:5.8,car:2.45,auto:1.7,scooter:1.18};
const halfWidth={bus:1.45,car:1.1,auto:.9,scooter:.49};
const hash=n=>(Math.imul(n^n>>>16,0x9e3779b1)>>>0)/4294967296;

function lanePath(template,reverse,offset){
  const {length,at}=template;
  return d=>{
    const s=reverse?length-d:d;
    const [x,y]=at(s,0),[l,u]=at(s-2,0),[r,v]=at(s+2,0);
    const len=Math.hypot(r-l,v-u)||1;
    const dx=(r-l)/len,dy=(v-u)/len;
    return [(x*2+(l+r)/2)/3-dy*offset,(y*2+(u+v)/2)/3+dx*offset,
      reverse?-dx:dx,reverse?-dy:dy];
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
        if(left<=0||left>=best||along<0||along>span||station<size.bus+frontDoor)continue;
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

export function createTraffic(roads,template,places=[]){
  const stops=platforms(roads,places);
  const lanes=new Map(),crossing=[];
  const arterialNodes=new Set();
  for(const road of roads)if(road.width>=7&&road.kind!=='rail'){
    for(const p of road.poly)arterialNodes.add(p.join());
  }
  let serial=0,time=0,obstacles=[];
  function roadLanes(r){
    if(lanes.has(r))return lanes.get(r);
    const path=template(r),main=r.id===east||r.id===west;
    const wide=r.width>=7,side=r.id===north||r.id===south;
    const count=r.oneway&&!wide?1:2;
    const group=Array.from({length:count},(_,i)=>{
      const reverse=!r.oneway&&i===1;
      // Leave room for a centreline taxi between the two bus-width lanes.
      const offset=count===1?0:(i?1:-1)*(r.oneway&&r.width>=9?2.8:r.id===north?2.24:r.width*.22);
      // Keep the ends of local streams off the intersecting carriageway.
      const trim=p=>!wide&&!side&&arterialNodes.has(p.join())?9:0;
      const first=trim(r.poly[reverse?r.poly.length-1:0]),end=path.length-trim(r.poly[reverse?0:r.poly.length-1]);
      const lane={at:lanePath(path,reverse,offset),main,side,reverse,drivers:[],serial:0,first,end,
        speed:main?(i?11.3:9.2):wide?7.8:5.25,length:path.length,
        gap:main?(i?35:28):side?(r.id===north?40:59):wide?39:80,
        line:main?path.stop:side&&reverse?path.length-(r.id===north?23:10):Infinity,
        bus:wide&&r.oneway&&!i,seed:r.id+i*97,time};
      if(!path.length)return lane;
      if(lane.bus){
        lane.stops=stops.filter(p=>p.roadId===r.id).sort((a,b)=>a.station-b.station);
        // At a bend the bus centre and its front door can sit on different
        // segments. Correct the stopping distance along the platform edge.
        for(const stop of lane.stops){
          const [x,y,dx,dy]=lane.at(stop.station-frontDoor);
          const u=x+dx*frontDoor+dy*halfWidth.bus,v=y+dy*frontDoor-dx*halfWidth.bus;
          stop.berth=stop.station-frontDoor+(stop.x-u)*stop.dx+(stop.y-v)*stop.dy;
        }
      }
      // On a connected exit the first few metres are populated by arrivals.
      const start=side&&!reverse?(r.id===north?27:13):first;
      for(let d=start+lane.gap*hash(lane.seed+5);d<end;d+=lane.gap*(.84+.31*hash(lane.seed+lane.serial+9))){
        if(side&&reverse&&d>lane.line)break;
        spawn(lane,d);
      }
      if(main||side)crossing.push(lane);
      return lane;
    });
    lanes.set(r,group);
    return group;
  }
  function spawn(lane,d){
    const n=lane.serial++,seed=lane.seed+n*37;
    const kind=lane.bus&&n%12===8?'bus':['car','scooter','auto','scooter','car','car','scooter'][Math.floor(hash(seed)*7)];
    const cruise=lane.speed*(.88+.2*hash(seed+41));
    lane.drivers.push({id:++serial,kind,d,speed:cruise,cruise,distance:d,half:size[kind],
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

  function tick(group,dt,t){
    const transfers=[];
    for(const lane of group){
      const {drivers,line,exit}=lane;
      if(!lane.length)continue;
      const light=Number.isFinite(line)?signalLight(t,lane.side):2;
      // Advance from the front of the queue. Leave reaction space at speed
      // and close the gap gently as the vehicle ahead comes to a stop.
      let lead;
      for(let i=drivers.length-1;i>=0;i--){
        const car=drivers[i],{half,d,speed}=car;
        const turning=car.turn&&exit;
        const [x,y,dx,dy]=turning&&d>=exit.start?exit.at(d):lane.at(d);
        let limit=car.cruise,gap=Infinity;
        function yieldTo(space,other=0){
          gap=Math.min(gap,Math.max(0,space));
          limit=Math.min(limit,Math.sqrt(other*other+Math.max(0,space)*6.6),
            Math.max(0,space)*1.14+other*.72);
        }
        if(lead)yieldTo(lead.d-d-half-lead.half-.95,lead.speed);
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
            if(ahead> -other.half-half-2)yieldTo(remaining+ahead-half-other.half-1,other.speed);
          }
        }
        for(const [a,b,w,halfLength=w] of obstacles){
          const f=(a-x)*dx+(b-y)*dy;
          if(f>0&&f<32&&Math.abs((b-y)*dx-(a-x)*dy)<w+halfWidth[car.kind])yieldTo(f-halfLength-half-.6);
        }
        const v=clamp(limit,Math.max(0,speed-dt*5.8),speed+dt*(car.kind==='bus'?1.45:2.8));
        const step=Math.min(gap,v*dt);
        car.speed=step/dt;car.distance+=step;car.d+=step;
        car.braking=car.speed<.2||car.speed<speed-dt*.6;
        if(turning&&car.d>=exit.start+exit.length){
          drivers.splice(i,1);
          car.d=exit.end+car.d-exit.start-exit.length;
          car.cruise=exit.to.speed*(.9+.16*hash(car.id));car.turn=false;
          transfers.push([exit.to,car]);
        }else if(!turning&&car.d>lane.end)drivers.splice(i,1);
        else lead=car;
      }
      if(lane.side&&!lane.reverse)continue;
      if(lane.end-lane.first>16&&(!drivers.length||drivers[0].d-lane.first>lane.gap*(.82+.4*hash(lane.seed+lane.serial)))){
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
    // A restored player can occupy one of the initially seeded positions.
    // Clear those overlaps before the first paint, including at frozen time 0.
    if(!group[0].started){
      group[0].started=true;
      if(obstacles.length)for(const lane of group){
        lane.drivers=lane.drivers.filter(car=>{
          const [x,y,dx,dy]=lane.at(car.d);
          return !obstacles.some(([a,b,w,length=w])=>
            Math.abs((a-x)*dx+(b-y)*dy)<car.half+length+.6&&
            Math.abs((b-y)*dx-(a-x)*dy)<halfWidth[car.kind]+w);
        });
      }
    }
    // Re-entering an area after a long absence must not stall a frame.
    for(let t=Math.max(time-.25,group[0].time);t<time-1e-8;){
      const dt=Math.min(.05,time-t);
      tick(group,dt,t);t+=dt;
    }
    group[0].time=time;
  }
  function begin(t,avoid){
    time=t;obstacles=avoid;
    advance(crossing);
  }
  function draw(road,visible,paint){
    const group=roadLanes(road);
    if(!group[0].side&&!group[0].main)advance(group);
    for(const lane of group)for(const car of lane.drivers){
      const {d,kind,id}=car,exit=car.turn&&lane.exit;
      const [x,y,dx,dy]=exit&&d>=exit.start?exit.at(d):lane.at(d);
      if(!visible(x,y,72))continue;
      paint(x,y,dx,dy,kind,id,{t:time,speed:car.speed,distance:car.distance,
        stopId:car.platform?.id||0,doors:car.platform?.doors||0,
        opacity:lane.main||lane.side?1:clamp(Math.min(d-lane.first,lane.end-d)/5,0,1),
        braking:car.braking,turn:exit&&d>exit.start-14?-1:0});
    }
  }
  return {begin,draw,stops};
}
