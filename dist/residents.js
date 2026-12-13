import {drawPerson} from './actors.js';
import {rooms,allRooms} from './rooms.js';
import {street} from './street-art.js';
import {privateBuildings,sideDoors} from './apartments.js';
import {floorsFor} from './elevators.js';
import {weatherWetness} from './weather.js';
import {pavements,roomWalk,liftTimetable,pathThrough} from './resident-routes.js';
import {shipments,planDelivery,drawLoad} from './deliveries.js';

// Endpoints sit beside the task each resident performs. Routes use the same footprints as the player.
const residents=[
  ['walker','market customer','walker',[4.3,13.55],[8.4,13.55],'The sun reaches this pavement first. I take the long way if I have time.'],
  ['apple-seller','fruit seller','gardener',[7.84,14.19],[7.85,15.13],'Those plums came over the wharf this morning. The café has already claimed the small ones.'],
  ['post-carrier','letter carrier','post',[1.05,-9.96],[8.68,-10.31],'The late collection goes in the bag with the blue strap. It goes straight to the station.'],
  ['baker','baker','baker',[-22,6.82],[-17.0,7.78],'The rye loaves keep their crust if I let them cool on the rack before wrapping them.'],
  ['market-grower','stallholder','gardener',[-20.45,17.16],[-16.64,17.78],'Take a look at the stall nearest the lane. The herbs there are cut fresh every morning.'],
  ['gardener','glasshouse gardener','gardener',[34,7.73],[37.7,7.81],'I prop the side vents open before the afternoon sun reaches the glass.'],
  ['barista','café server','server',[42.1,7.78],[46.6,8.24],'The cups with the blue rims go to the terrace. They are heavier in the wind.'],
  ['porter','station porter','post',[2.5,24.68],[8.80,24.82],'The shortest walk to the quay starts at the end of our platform.'],
  ['dockhand','dockhand','sailor',[37.8,36.48],[42.52,37.56],'The line is softer when you coil it with the twist. It will pay out cleanly next time.'],
  ['maker','clockmaker','reader',[15.68,-10.26],[18.12,-10.12],'The public clock is three faces on one shaft. I only have to wind it once.'],
  ['news-runner','newspaper runner','post',[72.8,7.92],[77.3,8.03],'The press leaves a thumbprint on the first bundle. The ink is dry by the time we get to the café.'],
  ['alder-dog','neighbor walking her terrier','neighbor',[55.6,7.92],[61.1,8.07],'He knows every tree between the flat and the fountain. It takes us twice as long to get home.'],
  ['cinema-usher','cinema usher','usher',[56.9,-10.74],[61.5,-10.54],'When both lamps are warm I can make a reel change without losing a frame.'],
  ['school-friend','student','student',[56.65,17.91],[60.24,18.09],'We compare sketches from the fountain. I still find the roof of the newspaper difficult to get right.'],
  ['courier','cycle messenger on a break','walker',[71.63,15.28],[76.07,15.52],'The cutter by the lift makes a clean edge on a stack of newsprint. It makes a good sketchbook too.'],
  ['retired-reader','regular at the fountain','neighbor',[61.4,13.89],[63.15,15.14],'The little lion on the fountain used to be bronze all over. Only his nose shines now.']
];
const staff={
  exchange:['market porter','sailor','The market bell means the ferry is in. I can hear it from the packing terrace.'],
  bakery:['bread maker','baker','I turn the trays halfway through. The back corner of the hearth always runs a little hotter.'],
  florist:['florist','gardener','We put a sprig of mint in every wrapping. You smell it as soon as the paper comes loose.'],
  post:['sorting clerk','post','The last eastbound collection leaves with the platform porter. Blue string is for the early run.'],
  clinic:['clinic receptionist','reader','The walking group meets right here on Thursdays. I keep a chair clear by the door.'],
  cafe:['café server','server','I put the blue cups on the upstairs tray. They fit under the little kettle we keep up there.'],
  clockmaker:['watch repairer','reader','Listen to the long clock first. It makes the tiny watch on the bench easier to hear.'],
  station:['ticket clerk','post','You can see the old shunter beyond the platform. The porter keeps its lamps polished.'],
  greenhouse:['propagator','gardener','The newest cuttings get glass covers. Some afternoons they only need a few minutes of open air.'],
  chandlery:['sailmaker','sailor','Hold that canvas against the light and you can see where it rubbed the mast.'],
  reading:['librarian','reader','I leave the books on local trees near the windows. People like to compare the leaves.'],
  workshop:['repairer','walker','Take a look at the desk by the bench. The owner drew the radio from memory on the ticket.'],
  postUpper:['archivist','post','The old street names survive on these delivery cards even after the houses change.'],
  cafeUpper:['upstairs host','walker','When the afternoon light moves, I turn the little vases away from the glass.'],
  alder:['building caretaker','neighbor','The radiator on the top landing always warms last. I leave the bleeder key by the lift.'],
  gazette:['editor on duty','reader','Each desk keeps an early proof. It is much easier to find a changed line on paper.'],
  cinema:['projectionist','usher','You can hear the leader join go through the gate just before the house lights dim.']
};
const given='Ada Arun Aya Bea Ben Cora Davi Edie Eli Finn Faye Gia Hugo Ian Isha Jae Jin Kit Leo Lila Lou Mara Max Neil Noor Olive Pio Remi Robin Rosa Sam Theo'.split(' ');
const family='Abbott Bello Chen Desai Flores Ghosh Haddad Ito Jones Kim Li Malik Ng Ortiz Park Silva'.split(' ');
const rounds=[
  ['produce buyer','neighbor','Comparing market prices','The flower stall sells the prettiest bunches after lunch.'],
  ['apprentice','student','Running errands','I always take the shady lane on my way to the workshop.'],
  ['courier','post','Delivering letters','I can tell which flat a letter belongs to just from the handwriting.'],
  ['nursery hand','gardener','Checking the planters','See the tiny pots on the sills? Those are cuttings from the Palm House.'],
  ['bread runner','baker','Delivering bread','The bakery sends the first tray straight to the café.'],
  ['tea seller','server','Visiting customers','I keep an extra cup for the station porter.'],
  ['boat hand','sailor','Collecting supplies','I want to be back by the canal before the tide turns.'],
  ['illustrator','reader','Sketching shopfronts','I keep sketching these roofs. The light changes every hour.']
];
const breaks=[
  ['Market Row',-16,18],['the platform',4,32],['the wharf',42,36],
  ['the gardens',37,16],['Bramble Court',14,16],['the fountain',59,16],
  ['the ferry walk',75,36],['Civic Terrace',5,-5],['the park',77,19]
];
// Keep the original identity numbers even when a shift is off the roster.
// A sparse set of commuters spreads destinations across both sides of town.
const commuters=[31,38,45,52,59,66,73,80,87,94,101,108,115,122,129,136,143,150];
const walks=new Map([
  [153,['Orchard Green',-73,16,-69,20]],[154,['Orchard Green',-63,18,-53,17]],
  [155,['Orchard Green',-68,14,-69,3]],[156,['Harbor Point',89,18,95,22]],
  [157,['Harbor Point',102,19,111,19]],[158,['Harbor Point',103,14,108,4]]
]);
const cafeGuests=[0,1,2,3,4,5,6,7];
const eveningGuests=[20,21,22,23,24,25,26,27,28,29,30,31];
const secondsPerHour=75;
const delivery='Delivering the morning Gazette';
const wrapHour=hour=>((hour%24)+24)%24;
function fullName(index){
  const serial=index*173%(given.length*family.length);
  return given[serial%given.length]+' '+family[Math.floor(serial/given.length)];
}
function buildTown(){
  const grid=pavements(street);
  const buildings=street.features.filter(f=>f.action==='enter'&&f.target!=='home');
  const homes=sideDoors.filter((_,i)=>privateBuildings[i].type===1);
  function nearbyHome(x,y,n=0){
    const distance=door=>(door.x-x)**2+(door.y-y)**2;
    return homes.slice().sort((a,b)=>distance(a)-distance(b))[n%homes.length];
  }
  const lifts=new Map(),landings=new Map();
  for(const room of Object.values(allRooms)){
    if(!room.floor)lifts.set(room.id,liftTimetable(floorsFor(allRooms,room),lifts.size));
    landings.set(room.id,{
      board:roomWalk(room,room.liftLanding,room.lift.cabin),
      lobby:room.floor?null:roomWalk(room,room.spawn,room.liftLanding)
    });
  }
  const profiles=[];
  // One schedule for both the street and indoor views. The same guest can
  // never be in two different buildings when switching cameras.
  const entry=new Map();
  function doorPath(door){
    if(!entry.has(door.target)){
      const start=grid.nearest(door.x,door.y);
      entry.set(door.target,{start,threshold:roomWalk(street,grid.nodes[start],[door.x,door.y])});
    }
    return entry.get(door.target);
  }
  const households=new Map(),nooks=new Map();
  function address(door){
    const n=households.get(door.target)||0;
    households.set(door.target,n+1);
    const floors=lifts.get(door.target).floors;
    const room=floors[n%floors.length];
    if(!nooks.has(room.id)){
      const table=room.private&&room.wingGoods.find(g=>g[0]==='readingTable');
      const spots=room.features.filter(f=>f.action==='inspect'||f.action==='sit').map(f=>
        table&&f.id==='kettle'?[table[1]+table[3]/2,table[2]+table[4]+1.58]:[f.x,f.y]);
      if(!spots.length)spots.push(room.areas[0].activityPoint);
      nooks.set(room.id,spots.map(point=>{
        const route=roomWalk(room,room.spawn,point);
        return {...doorPath(door),room,route,point:route.length?point:room.spawn};
      }));
    }
    const choices=nooks.get(room.id);
    return choices[Math.floor(n/floors.length)%choices.length];
  }
  function create(index,id,role,kind,text,depart){
    const speed=.93+(index*19%43)/70;
    const wait=.8+(index%5)*.38;
    const profile={id,name:fullName(index),role,kind,text,depart,speed,wait,plan:[],variant:index%6};
    profiles.push(profile);
    let elapsed=0;
    function add(route,activity,scene,time,repeat,reverse){
      const slot={route,activity,scene,begin:elapsed,end:elapsed+time,repeat,reverse};
      profile.plan.push(slot);
      elapsed+=time;
      return slot;
    }
    function walk(route,activity,reverse=false,scene='court'){
      add(route,activity,scene,route.length/speed,false,reverse);
    }
    function stay(route,activity,hours,scene='court'){
      const cycle=2*(route.length/speed+wait);
      const repeats=Math.max(1,Math.round(hours*secondsPerHour/cycle));
      add(route,activity,scene,cycle*repeats,true,false);
    }
    // A lunch break or closing time is tied to the clock even when a long
    // commute changes the arrival time. Complete the last lap before leaving.
    function until(route,activity,hour){
      const duration=(hour-depart)*secondsPerHour-elapsed;
      if(duration<=0)return;
      const cycle=2*(route.length/speed+wait);
      const laps=Math.floor(duration/cycle+.1);
      if(laps){
        add(route,activity,'court',duration,true).pace=cycle*laps/duration;
      }else add(pathThrough([route.start]),activity,'court',duration);
    }
    function ride(lift,time){
      add(null,'Riding the lift',null,time).lift=lift;
    }
    function changeFloor(from,to){
      const lift=lifts.get(from.buildingId);
      const {board}=landings.get(from.id),now=depart*secondsPerHour+elapsed;
      const ready=now+board.length/speed;
      const start=lift.departure(from,to,ready);
      add(pathThrough([from.liftLanding]),'Waiting for the lift',from.id,start-ready);
      walk(board,'Boarding the lift',false,from.id);
      ride(lift,lift.ride+lift.interval*(Math.abs(to.floor-from.floor)-1));
      walk(landings.get(to.id).board,'Leaving the lift',true,to.id);
    }
    function crossLobby(room,leaving){
      if(!room.floor)return;
      const ground=allRooms[room.buildingId];
      const {lobby}=landings.get(ground.id);
      if(leaving)changeFloor(room,ground);
      walk(lobby,leaving?'Heading outside':'Going upstairs',leaving,ground.id);
      if(!leaving)changeFloor(ground,room);
    }
    function home(flat,leaving){
      const {room,route,threshold}=flat;
      profile.flat=flat;
      if(leaving)walk(route,'Leaving home',true,room.id);
      else walk(threshold,'Heading inside');
      crossLobby(room,leaving);
      if(leaving)walk(threshold,'Heading outside',true);
      else walk(route,'Settling in',false,room.id);
    }
    function restUntil(hour){
      add(null,null,null,(hour-depart)*secondsPerHour-elapsed).resting=true;
    }
    function enter(door,room,point,activity,hours,linger=false){
      const {threshold}=doorPath(door);
      walk(threshold,'Going inside');
      crossLobby(room,false);
      const route=roomWalk(room,room.spawn,point);
      if(linger&&route.length){
        walk(route,activity,false,room.id);
        add(pathThrough([point]),activity,room.id,hours*secondsPerHour);
        walk(route,'Heading outside',true,room.id);
      }else stay(route,activity,hours,room.id);
      crossLobby(room,true);
      walk(threshold,'Heading outside',true);
    }
    return {profile,walk,stay,until,enter,home,restUntil,add,ride};
  }
  function paperRound(index,id,flat){
    const daily=create(index,id,'newspaper carrier','post',
      'The morning edition goes under the awning. That way the rain misses it.',4.08+(index%6)*.07);
    const [x,y]=grid.nodes[flat.start];
    const collection=grid.nearest(x+(index%2?8:-9),y<0?-10:8.4);
    const rack=grid.nearest(x,index%2?8.4:13);
    const outward=grid.path(flat.start,collection);
    daily.home(flat,true);
    daily.walk(outward,delivery);
    daily.until(grid.path(collection,rack),delivery,6.2+index%5*.1);
    daily.walk(outward,'Walking home',true);
    daily.home(flat,false);
  }
  function outing(n,index,id,flat){
    const morning=n<20,cinema=!morning&&n%2===0;
    const venue=cinema?'cinema':'cafe',room=rooms[venue];
    const door=buildings.find(f=>f.target===venue);
    const shift=morning?6.45+n%7*.09:19.25+n%7*.1;
    const activity=cinema?'At the late screening':morning?'Getting morning coffee':'Meeting friends at the café';
    const daily=create(index,id,cinema?'cinema regular':'café regular',['reader','neighbor','student','walker'][n%4],
      cinema?'The balcony is the best place to hear the piano.':'I like a window seat where I can see who is coming down the avenue.',
      morning?shift:7.12+(n*7%13)*.13);
    // Short morning shifts use different districts and staggered departures.
    // Each guest returns home before going out for the evening.
    if(!morning){
      const [place,x,y]=breaks[(n-20)%breaks.length];
      const job=grid.nearest(x+n%7-3,y+n%5-2);
      const commute=grid.path(flat.start,job);
      daily.home(flat,true);
      daily.walk(commute,'Walking to work');
      daily.until(grid.path(job,grid.nearest(x+4,y+3)),'Working near '+place,9.25+n%7*.11);
      daily.walk(commute,'Walking home',true);
      daily.home(flat,false);
      daily.restUntil(shift);
    }
    daily.home(flat,true);
    const inside=morning?n<3:n<26;
    const x=door.x+n%11-5,y=door.y+(n%3===0?6:1);
    const start=inside?doorPath(door).start:grid.nearest(x,y);
    const route=grid.path(flat.start,start);
    daily.walk(route,cinema?'Heading to the cinema':'Walking to the café');
    if(inside){
      const spots=room.features.filter(f=>cinema?['toggle','sit'].includes(f.action):f.action==='sit').map(f=>[f.x,f.y]);
      const machine=room.wingGoods.find(g=>g[0]==='vending');
      if(machine)spots.push([machine[1]+machine[3]/2,machine[2]+machine[4]+.52]);
      const target=spots[(morning?n:Math.floor(n/2))%spots.length]||room.areas[0].activityPoint;
      daily.enter(door,room,target,activity,2.65,true);
    }else{
      const end=grid.nearest(door.x+(n*7%13)-6,door.y+(n%3===0?5:1.5));
      daily.until(grid.path(start,end),activity,(morning?9.5:22.65)+(n%5)*.1);
    }
    daily.walk(route,'Walking home',true);
    daily.home(flat,false);
  }
  // A floor's regular attendant keeps the original dialogue and interaction ID.
  for(const room of Object.values(rooms)){
    const job=staff[room.id]||staff[room.buildingId];
    if(!job)continue;
    const door=buildings.find(f=>f.target===room.buildingId);
    if(!door)continue;
    const index=profiles.length,flat=address(homes[(index*11+4)%homes.length]);
    const [role,kind,text]=job;
    const daily=create(256+index,'staff-'+room.id,role,kind,text,5.25+index%9*.26);
    daily.home(flat,true);
    const toWork=grid.path(flat.start,doorPath(door).start);
    daily.walk(toWork,'Walking to work');
    const counter=room.features.find(f=>!['lift','stairs','exit'].includes(f.action));
    daily.enter(door,room,counter?[counter.x,counter.y]:room.spawn,'On duty',11.9);
    daily.walk(toWork,'Walking home',true);
    daily.home(flat,false);
  }
  // Outdoor shifts span the whole city. Each route starts at a house, takes
  // in a work round and a local break, then leads back to that same address.
  const firstVisit=buildings.findIndex(f=>f.target==='gazette');
  const carriers=new Map(Object.entries(shipments).map(([id,shop])=>[shop.carrier,id]));
  const roster=[
    ...Array.from({length:residents.length+buildings.length},(_,i)=>i),
    ...commuters,...walks.keys(),...carriers.keys(),234,235,236,237,238,239
  ];
  for(const i of roster){
    const original=residents[i],door=buildings[(i-16+firstVisit+buildings.length*2)%buildings.length];
    const [role,kind,activity,text]=rounds[(i*3+Math.floor(i/7))%rounds.length];
    const addressId=carriers.get(i);
    if(addressId){
      const shop=shipments[addressId];
      const flat=address(nearbyHome(shop.cart,8.4));
      const daily=create(i,'local-'+i,'delivery porter',shop.kind,shop.note,shop.hour-.85);
      planDelivery(daily,flat,rooms[addressId],buildings.find(f=>f.target===addressId),street,grid);
      continue;
    }
    const walkArea=walks.get(i);
    const flat=address(i===16?buildings.find(f=>f.target==='alder'):
      walkArea?nearbyHome(walkArea[1],walkArea[2],i%3):homes[i%homes.length]);
    if(i>=234){paperRound(i,'local-'+i,flat);continue;}
    const commuter=commuters.includes(i);
    const shift=commuter?7.35+(i*19%85)/60:5.25+(i*71%217)/60;
    const daily=create(i,original?.[0]||'local-'+i,original?.[1]||role,original?.[2]||kind,
      original?.[5]||text,shift);
    const {walk,stay,until,enter}=daily;
    daily.home(flat,true);
    const guest=i>=16&&i<16+buildings.length;
    if(walkArea){
      const [place,x,y,endX,endY]=walkArea;
      const start=grid.nearest(x,y),end=grid.nearest(endX,endY);
      const path=grid.path(flat.start,start);
      walk(path,'Heading to '+place);
      until(grid.path(start,end),'Strolling through '+place,16.7+i%5*.56);
      walk(path,'Walking home',true);
      daily.home(flat,false);
      continue;
    }
    let work;
    if(original)work=grid.nearest(...original[3]);
    else if(guest)work=doorPath(door).start;
    else work=grid.nearest(door.x+(i*31%19)-9,door.y+(i*29%13)-4);
    const [x,y]=grid.nodes[work];
    const end=original?grid.nearest(...original[4]):grid.nearest(x+(i*13%17)-8,y+(i*19%13)-6);
    const route=grid.path(work,end);
    const commute=grid.path(flat.start,work);
    walk(commute,'Walking to work');
    if(commuter){
      const market=i<63;
      const [,bx,by]=market?['Market Row',-16,18]:breaks[(i*7+Math.floor(i/11))%breaks.length];
      const stop=grid.nearest(bx+i*17%13-6,by+i*23%9-4);
      const outward=grid.path(work,stop);
      const loop=grid.path(stop,grid.nearest(bx+6-i%13,by+4-i*7%9));
      const lunch=12.25+i%8*.07;
      until(route,activity,lunch-outward.length/daily.profile.speed/secondsPerHour);
      walk(outward,market?'Heading to Market Row':'Going to lunch');
      until(loop,market?'Shopping at the market':'On a lunch break',lunch+1.12+i%4*.10);
      walk(outward,'Returning to work',true);
      until(route,activity,17+i%11*.12);
      walk(commute,'Walking home',true);
      daily.home(flat,false);
      continue;
    }
    const west=street.bounds[0]<-34&&i%12===1;
    const [place,bx,by]=west?['Westbank',-38,16]:breaks[(i*7+Math.floor(i/11))%breaks.length];
    const stop=grid.nearest(bx+(i*17%11)-5,by+(i*23%9)-4);
    const leisure=grid.path(stop,grid.nearest(bx+5-(i%10),by+3-(i%7)));
    const toBreak=grid.path(work,stop);
    const task=original?'On the morning round':activity;
    if(guest){
      const room=rooms[door.target];
      const point=room.features.find(f=>f.action==='inspect');
      enter(door,room,point?[point.x,point.y]:room.spawn,'Visiting '+room.name,1.45);
    }
    stay(route,task,guest?2:3.8);
    walk(toBreak,'On the way to '+place);
    stay(leisure,'Taking a break at '+place,.75+i%6*.12);
    walk(toBreak,'Returning to work',true);
    stay(route,original?'On the afternoon round':activity,3.5);
    walk(toBreak,'Heading to '+place);
    stay(leisure,'Strolling around '+place,.68+(i%4)*.14);
    walk(grid.path(stop,flat.start),'Walking home');
    daily.home(flat,false);
  }
  // The house rounds are on staggered circuits. Riders leave the car to work
  // on each floor, returning for the fifth departure (30 seconds later).
  let attendant=301;
  for(const [id,lift] of lifts){
    const household=id==='home'||households.has(id);
    const job=household?['neighbour','neighbor','I keep a pot of mint upstairs. A few leaves make a good tea.']:
      lift.floors[0].private?['storekeeper','post','I check the delivery slips upstairs before the evening boat.']:
      ['floor attendant',staff[id]?.[1]||'reader','I take the lift up and check each floor on my way back down.'];
    // The original café and cinema regulars have names 352–391.
    if(attendant===352)attendant=392;
    const daily=create(attendant++,'rounds-'+id,...job,lift.offset/secondsPerHour);
    const step=lift.interval*5;
    daily.profile.cycle=step*lift.stops.length;
    for(let i=1;i<=lift.stops.length;i++){
      daily.ride(lift,lift.ride);
      const room=lift.stops[i%lift.stops.length],cabin=room.lift.cabin;
      let route=roomWalk(room,cabin,room.areas[0].activityPoint);
      if(!route.length||2*route.length/daily.profile.speed>step-lift.ride)route=roomWalk(room,cabin,room.liftLanding);
      const walkTime=route.length/daily.profile.speed;
      const activity=household?(room.floor?'Working upstairs':'Making tea'):'Checking '+room.floorName;
      daily.add(route,activity,room.id,step-lift.ride-walkTime);
      daily.walk(route,'Returning to the lift',true,room.id);
    }
  }
  for(const n of [...cafeGuests,...eveningGuests]){
    const home=n<20?nearbyHome(44,8,n):nearbyHome(10,8,(n-20)%9);
    outing(n,352+n,'guest-'+n,address(home));
  }
  return {profiles,lifts,ids:new Set(profiles.map(p=>p.id))};
}
function locate(person,clock){
  const elapsed=(wrapHour(clock-person.depart)*secondsPerHour)%(person.cycle||secondsPerHour*24);
  const slot=person.plan.find(part=>part.end>elapsed);
  if(!slot||slot.resting){
    const {room,point:[x,y]}=person.flat;
    return {scene:room.id,x,y,atHome:true,activity:'Resting at home',fx:0,fy:1,step:0,moving:false};
  }
  if(slot.lift){
    const lift=slot.lift.sample(clock*secondsPerHour);
    const room=slot.lift.floors[Math.round(lift.floor)];
    const [x,y]=room.lift.cabin;
    return {scene:room.id,x,y,lift,activity:slot.activity,fx:0,fy:1,moving:false,step:0};
  }
  const {route,scene,activity}=slot;
  const stride=route.length/person.speed;
  const legTime=stride+person.wait;
  const t=(elapsed-slot.begin)*(slot.pace||1);
  const reverse=slot.repeat?t%(2*legTime)>=legTime:slot.reverse;
  const progress=slot.repeat?t%legTime:t;
  const travelled=Math.min(stride,progress)*person.speed;
  const distance=reverse?route.length-travelled:travelled;
  const leg=route.legs.find(part=>part.end>=distance)||route.legs.at(-1);
  if(!leg)return {scene,activity,delivery:slot.delivery,x:route.start[0],y:route.start[1],fx:0,fy:1,moving:false,step:0};
  const offset=distance-leg.start;
  const sign=reverse?-1:1;
  return {scene,activity,delivery:slot.delivery,loaded:slot.loaded,x:leg.x+leg.fx*offset,y:leg.y+leg.fy*offset,
    fx:leg.fx*sign,fy:leg.fy*sign,step:travelled*4.6,moving:progress<stride};
}

let town,frame;
export function isResidentId(id){
  if(!town)town=buildTown();
  return town.ids.has(id);
}
function drawParcel(ctx,u,v,pose,variant,newspaper){
  const x=Math.round(u)+(pose.fx>pose.fy?-12:2),y=Math.round(v)-15;
  const rect=(dx,dy,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x+dx,y+dy,w,h);};
  if(newspaper){
    rect(-1,-1,12,9,'#493f3d');rect(0,0,10,7,'#fff2c8');
    rect(1,1,8,1,'#747267');rect(0,4,10,1,'#967a60');rect(4,-1,2,9,'#b14a37');
  }else if(pose.activity==='Shopping at the market'){
    rect(0,2,10,9,'#593c2f');rect(1,3,8,7,'#d89b50');
    rect(1,0,3,4,'#dc5441');rect(5,-1,3,5,'#5c8d42');rect(2,4,5,1,'#f7ce79');
  }else if(pose.activity==='Walking to work'||pose.activity==='Walking home'){
    rect(3,1,5,3,'#47312e');rect(0,3,11,8,'#3e332d');
    rect(1,4,9,5,variant%2?'#795543':'#5a666d');rect(4,5,2,2,'#e3ba7b');
  }else if(pose.activity==='Getting morning coffee'||pose.activity==='Meeting friends at the café'){
    rect(2,-1,6,8,'#5f422f');rect(3,0,4,6,'#fae5bd');
    rect(2,1,6,3,'#b06d46');rect(1,-2,8,2,'#fff4df');
  }
}
export function populationAt(state){
  if(!town)town=buildTown();
  const clock=wrapHour(state.clockTime??state.time??(12+(state.t||0)/secondsPerHour));
  const wet=weatherWetness(clock,state.weather)>.28;
  // Combat can change the set in place even while the town clock is still.
  const defeated=state.defeated;
  if(frame&&frame.clock===clock&&frame.wet===wet&&frame.reduced===state.reduced&&frame.season===state.season&&
      frame.defeated.length===(defeated?.size||0)&&frame.defeated.every(id=>defeated.has(id)))return frame.people;
  const riders=new Map(),people=[];
  for(const profile of town.profiles){
    if(defeated?.has(profile.id))continue;
    const {id,name,role,kind,text,variant}=profile;
    const pose=locate(profile,clock);
    const {x,y}=pose;
    const outside=pose.scene==='court';
    const newspaper=pose.activity===delivery;
    const umbrella=wet&&outside&&!pose.delivery&&id!=='alder-dog'&&variant!==0;
    const scarf=outside&&state.season==='winter';
    const person={id,name,role,kind,text,...pose,depth:x+y+.015,umbrella,scarf,newspaper,
      draw(ctx,project){
        const [u,v]=project(x,y);
        drawPerson(ctx,[u,v],{kind,variant,fx:pose.fx,fy:pose.fy,step:pose.step,
          moving:pose.moving&&!state.reduced,dog:id==='alder-dog',umbrella,scarf});
        if(pose.loaded)drawLoad(ctx,pose.delivery,u,v,pose,state);
        else if(newspaper||variant<3)drawParcel(ctx,u,v,pose,variant,newspaper);
      }
    };
    if(pose.lift){
      const key=pose.lift.buildingId;
      if(!riders.has(key))riders.set(key,[]);
      riders.get(key).push(person);
    }
    people.push(person);
  }
  frame={clock,wet,reduced:state.reduced,season:state.season,people,riders,defeated:defeated?[...defeated]:[]};
  return people;
}
export function liftAt(buildingId,state){
  populationAt(state);
  const lift=town.lifts.get(buildingId);
  if(!lift)return null;
  const riders=frame.riders.get(buildingId)||[];
  const rider=riders.find(p=>p.id===state.followId)||riders[0]||null;
  return {...lift.sample(frame.clock*secondsPerHour),riders,rider};
}
export function localPeople(scene,state){
  const occupants=[];
  for(const p of populationAt(state)){
    if(p.scene!==scene.id)continue;
    if(state.player&&(!state.scene||state.scene===scene.id)){
      const dx=p.x-state.player.x,dy=p.y-state.player.y;
      const overlap=dx+dy>.02&&dx+dy<4.8&&Math.abs(dx-dy)<.95;
      if(overlap){
        occupants.push({...p,draw(ctx,project){
          ctx.save();ctx.globalAlpha*=.38;p.draw(ctx,project);ctx.restore();
        }});
        continue;
      }
    }
    occupants.push(p);
  }
  // Multiple households share one cutaway. Keep active residents and the
  // selected person visible, with at most one resting person in each nook.
  if(scene.id!=='court'){
    const priority=p=>p.id===state.followId?4:p.delivery?3:p.lift?2:p.atHome?0:1;
    occupants.sort((a,b)=>priority(b)-priority(a));
    return occupants.filter((p,i)=>!p.atHome||!occupants.slice(0,i).some(q=>Math.hypot(p.x-q.x,p.y-q.y)<.8)).slice(0,3);
  }
  return occupants;
}
