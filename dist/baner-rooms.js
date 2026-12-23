import {rooms,drawRoomGround,roomLayers} from './rooms.js';
import {canStand,moveActor,routeTo,findFeature,playPitch} from './world.js';
import {drawPerson} from './baner-people.js';
import {drawRoomSurroundings} from './room-surroundings.js';
import {paintedAt} from './occlusion.js';
import {poly,pix,line} from './district-props.js';
import {officeVisits,directory,officePlan,rampHeight,setBadgeAccess} from './baner-workplaces.js';
import {drawWorkFloor,drawWorkItem,garageBackdrop,receptionWall} from './baner-workplace-art.js';
import {floorLight} from './indoor-light.js';
import {terraceView,terraceLights,roofFront,roofRail,roofWeather} from './baner-terrace.js';
import {venuePlan,venueLayers,servingAt} from './baner-venues.js';
import {createFlat} from './baner-flat.js';
import {conditions} from './baner-weather.js';
import {garageTrial} from './baner-parking.js';
import {activity} from './baner-activities.js';
import {screeningRoom} from './baner-screening.js';

// These are playable interpretations, using the existing game's compact floor plans.
const visits={
  office:[['alder','Reception'],['gazetteUpper','Workspace']],
  gallery:[['reading','Illustration gallery'],['readingUpper','Print archive']],
  cafe:[['cafe','Counter'],['cafeUpper','Dining room'],['cafeLoft','Terrace']],
  bakery:[['bakery','Bakery'],['bakeryUpper','Flour store']],
  clinic:[['clinic','Reception'],['clinicUpper','Consulting room']],
  home:[['home','Apartment']]
};

const specials={
  chai:'Agastya serves butter pav bhaji and misal with farsan, onion and a squeeze of lime.',
  highstreet:'A cold coffee and a grilled sandwich for the High Street crowd.',
  coffee:'A slow pour-over, with a wedge of orange cake on the side.',
  western:'A strong filter coffee and a warm bun maska.',
  dot:'Fresh lime soda and a plate of kanda poha.'
};
function details(stop){
  const office=stop.id==='amar'?'Syngenta':stop.name;
  return {
    'tenant-labels':['Read the directory',office+' · Reception on G, workspace on 1.'],
    'front-desk':['Read reception notice',stop.id==='amar'?'Amar Paradigm · Baner Road, Pune 411045 · See the directory beside the lift.':'Welcome to '+office+'. Take the lift to the open workspace.'],
    'lobby-bench':['Sit in the lobby'],
    'copy-hooks':['Check the pinboard','The team is meeting on High Street for a chai break.'],
    'editor-lamp':['Switch the desk displays'],
    newspaper:['Browse the sketchbook','Ink sketches of a rain-soaked Pune street, with scooters lined up under a gulmohar.'],
    atlas:['Look at the cartoons','A long queue for a bus, drawn with just a handful of pen strokes.'],
    returns:['Browse the gallery books','A stack of newspaper cartoons bound into annual volumes.'],
    'survey-sheets':['Open the flat file','A pencil draft lies under a clean sheet of tracing paper.'],
    watercourse:['Inspect the landscape print','The Mula winds past Balewadi in a wash of blue ink.'],
    coffee:['Read today’s special',specials[stop.id]],
    'luncheon-list':['Read the lunch menu','Pithla bhakri, rice, thecha and a chilled glass of taak.'],
    'window-work':['Look out the window','Scooters weave between the autos along the street.'],
    'desk-radio':['Check the radio','The dial is tuned to the evening Pune traffic report.'],
    loaves:['Look at the bread','Fresh pav for the misal counter and a warm batch of milk bread.'],
    desk:['Read the notice','Please take a seat in the waiting area.'],
    tea:['Open the tea tin','The sweet scent of cardamom fills the kitchen.'],
    ...(stop.id==='misal'?{
      'espresso-steam':['Turn the idli steamer valve'],
      cake:['Check the coffee filter','Hot filter coffee cools as it pours from a steel tumbler into a shallow dabara.'],
      coffee:['Read the breakfast board','Soft idli and crisp medu vada with sambar and coconut chutney.'],
      'luncheon-list':['Read the dosa menu','Masala dosa with turmeric potatoes, green chilli and curry leaves.'],
      'window-work':['Look at the banana leaf','Small steel bowls of chutney and sambar sit beside a golden dosa.'],
      'wall-seat':['Sit at the window table'],
      'stairs-up':['Climb to the dining room'],
      'stairs-down':['Return to the tiffin counter']
    }:{})
  };
}

function sign(ctx,point,text,tint,centre){
  const [x,y]=point(centre,.12,38);
  ctx.save();ctx.translate(x,y);ctx.transform(1,.5,0,1,0,0);
  ctx.fillStyle='#263433';ctx.fillRect(-30,-8,60,16);
  ctx.fillStyle=tint;ctx.fillRect(-29,-7,58,14);
  ctx.fillStyle='#d5d6a0';ctx.fillRect(-29,6,58,1);
  ctx.font='bold 9px Segoe UI, sans-serif';ctx.fillStyle='#fff4d8';ctx.textAlign='center';
  ctx.fillText(text,0,2,55);ctx.restore();
}



// Small original ink and wash prints for the illustration gallery.
function exhibition(g,p){
  const [x,y]=p(.63,1.16);
  g.save();g.translate(Math.round(x),Math.round(y));g.transform(1,.5,0,1,0,0);
  for(let i=0;i<3;i++){
    g.save();g.translate(i*38,0);
    pix(g,16,-11,3,12,'#573f2c');pix(g,10,-2,16,2,'#573f2c');
    pix(g,0,-39,35,31,'#563627');pix(g,1,-38,33,29,'#c49556');
    pix(g,2,-37,31,27,'#f6edce');pix(g,5,-34,25,18,['#eec58c','#bfced0','#bbd9d8'][i]);
    if(i===0){
      // The ridge above Baner at dusk.
      pix(g,18,-32,5,5,'#fff4b8');
      poly(g,[[5,-22],[12,-28],[19,-25],[30,-30],[30,-16],[5,-16]],'#7e8781');
      poly(g,[[5,-27],[15,-21],[24,-24],[30,-22],[30,-16],[5,-16]],'#4e6050');
      for(let j=0;j<7;j++)pix(g,6+3*j,-19-j%3,2,1,'#f4cb7a');
    }else if(i===1){
      // A black-and-yellow auto passing a bus stop.
      pix(g,5,-20,25,4,'#8d8676');pix(g,7,-31,1,12,'#3d4750');pix(g,5,-31,6,5,'#b25443');
      pix(g,12,-28,11,9,'#313b44');pix(g,21,-24,7,5,'#35393b');
      pix(g,11,-29,13,3,'#eab138');pix(g,14,-26,4,4,'#d6c3af');pix(g,19,-26,3,4,'#88a6aa');
      pix(g,13,-21,14,1,'#ecb239');pix(g,14,-20,3,3,'#283638');pix(g,24,-20,3,3,'#283638');
    }else{
      // The Mula and its bridges.
      pix(g,5,-24,25,8,'#68909c');pix(g,5,-27,25,2,'#334d59');
      for(let j=0;j<4;j++){
        pix(g,6+j*7,-26,2,6,'#45535a');pix(g,8+j*6,-33+j%3,4,5-j%3,'#827d73');
        pix(g,8+j*5,-18-j%2,4,1,'#cee0ca');
      }
    }
    pix(g,11,-13,13,1,'#867359');g.restore();
  }
  g.restore();
}

// The saved breakfast stop is still keyed as "misal". Keep each café
// fixture's original footprint so the lift, paths and seats remain usable.
function tiffinPlan(base){
  const items=[],wingGoods=[];
  for(const item of base.wingGoods){
    const [kind,x,y,w,d,id]=item;
    if(['espresso','coffeeBar','cakeCase','bistroTable','pastryStand'].includes(kind)){
      const target=kind==='coffeeBar'?(base.id==='cafe'?'coffee':'luncheon-list'):kind==='cakeCase'?'cake':id;
      items.push([kind,x,y,w,d,target]);
    }else wingGoods.push(item);
  }
  return {...base,items,wingGoods,tiffin:true};
}

function tiffinSign(g,p,floor){
  const w=floor?65:76;
  g.save();g.translate(...p(.3,.15,41));g.transform(1,.5,0,1,0,0);
  pix(g,0,-11,w,23,'#362322');pix(g,1,-10,w-2,20,'#dca95a');pix(g,2,-9,w-4,18,'#47302a');
  g.textAlign='center';g.fillStyle='#fffaf0';g.font='bold 9px "Nirmala UI",sans-serif';
  g.fillText('दक्षिण टिफिन्स',w/2,0,w-8);
  g.font='bold 6px Arial,sans-serif';g.fillText('DAKSHIN TIFFINS',w/2,7,w-8);
  for(let i=4;i<w-4;i+=6){
    pix(g,i,12,2,2,'#296145');pix(g,i+1,13,1,3,'#6a9147');pix(g,i+3,11,2,2,'#e9982c');
  }
  g.restore();
  if(floor)return;
  g.translate(...p(9.82,.15,36));g.transform(1,.5,0,1,0,0);
  pix(g,0,-12,35,24,'#c89655');pix(g,1,-11,33,22,'#204b3d');
  g.fillStyle='#fff3c9';g.textAlign='center';g.font='bold 5px Arial,sans-serif';
  for(const [i,dish] of ['IDLI','MEDU VADA','DOSA'].entries())g.fillText(dish,17,i*7-5,29);
}

function tiffinItem(g,p,item,steam,time){
  const [kind,x,y,w,d,id]=item;
  const table=kind==='bistroTable'||kind==='pastryStand',z=table?13:17;
  const a=x+w,b=y+d;
  const rect=(...args)=>pix(g,...args);
  const edge=(z,color)=>line(g,p(x,b,z),p(a,b,z),color);
  poly(g,[p(x,y),p(a+.1,y),p(a+.2,b+.1),p(x,b+.1)],'#38291e46');
  if(table){
    const [u,v]=p(x+w/2,y+d/2);
    rect(u-7,v-2,14,3,'#593b32');rect(u-2,v-z,5,z,'#805338');rect(u-1,v-z,1,z,'#cf9a60');
  }else{
    poly(g,[p(x,b),p(a,b),p(a,b,z),p(x,b,z)],'#205244');
    poly(g,[p(a,b),p(a,y),p(a,y,z),p(a,b,z)],'#173c35');
    for(let i=.2;i<w;i+=.28)line(g,p(x+i,b,3),p(x+i,b,z-2),'#3a7058');
    edge(2,'#c69458');edge(z-2,'#ddb968');
  }
  poly(g,[p(x,y,z),p(a,y,z),p(a,b,z),p(x,b,z)],table?'#b97f50':'#909997');
  edge(z,table?'#f0c388':'#f5efdc');
  // Stepped steel rims, dark foot rings and a narrow strip of reflected light.
  function steel(u,v,r,h){
    rect(u-r,v-h,r*2+1,h,'#3f5056');rect(u-r+1,v-h,r*2-2,h-1,'#9bafae');
    rect(u-r+2,v-h,2,h-1,'#e4e6d6');rect(u+1,v-h,r-2,h-1,'#74858a');
    rect(u-r-1,v-h,2*r+3,1,'#dbe2d7');rect(u-r+1,v-h-1,2*r-1,1,'#56656b');
  }
  function plate(u,v,dosa){
    rect(u-10,v-2,21,5,'#284d2d');rect(u-9,v-4,19,7,'#639943');rect(u-8,v,18,1,'#a3bb56');
    for(const [off,color] of [[-6,'#bd5326'],[1,'#fff6cb']]){
      steel(u+off,v-2,3,3);rect(u+off-2,v-6,5,1,color);
    }
    if(dosa){
      rect(u-8,v,16,3,'#a45624');rect(u-8,v-1,15,3,'#f7b440');rect(u-7,v-1,12,1,'#ffe6a2');
      rect(u+6,v,2,2,'#834128');rect(u-4,v,1,1,'#b9762c');
    }else{
      for(const off of [-7,-2,3]){
        const vada=off===3;
        rect(u+off,v,5,2,vada?'#b86622':'#d9c9a6');rect(u+off,v-1,5,2,vada?'#f4a12a':'#fffade');
        rect(u+off+1,v-2,3,1,vada?'#ffca61':'#fffef3');
        if(vada)rect(u+off+2,v-1,1,1,'#733820');
      }
    }
  }
  const at=f=>p(x+w*f,y+d*.5,z+1);
  if(table){plate(...at(.5),id==='window-work');return;}
  if(kind==='espresso'&&id==='espresso-steam'){
    for(const f of [.23,.54]){
      const [u,v]=at(f);
      steel(u,v,9,15);rect(u-10,v-7,21,1,'#687578');rect(u-7,v-17,14,1,'#edf1d9');
      rect(u-2,v-19,5,2,'#392d26');rect(u+9,v-10,5,2,'#40352a');
      if(steam)for(let j=0;j<3;j++){
        const rise=(time*9+j*4)%12;
        rect(u+3+Math.sin(rise*.6)*2,v-18-rise,2,3,'#fffae2aa');
      }
    }
    plate(...at(.83),false);
  }else if(kind==='coffeeBar'){
    const [u,v]=at(.29);
    rect(u-15,v-5,31,10,'#30282a');rect(u-13,v-6,27,9,'#544847');
    rect(u-11,v-4,23,5,'#efb853');rect(u-8,v-5,17,1,'#ffdf91');
    rect(u-7,v-3,12,2,'#ca822f');rect(u-2,v-3,2,1,'#a2a038');
    line(g,[u+5,v-3],[u+15,v-11],'#c1c8bd');rect(u+12,v-11,5,2,'#79432a');
    plate(...at(.72),true);
  }else{
    const [u,v]=at(.3);
    steel(u,v,6,15);rect(u-6,v-8,13,1,'#404c57');rect(u-2,v-18,4,2,'#614139');
    for(const f of [.62,.84]){
      const [a,b]=at(f);
      steel(a,b,5,3);steel(a,b-2,3,6);rect(a-2,b-9,5,1,'#874b2b');
    }
  }
}

const initiallyOff=new Set(['locate','unlock','visitor','parts-shaft','parts-fit','lens-ready','parcel','parked',
  'car-locked','chair-out','tray-held','tea-ready','tray-used','roof-lights']);
function customLayers(layers,point,stop,floor,scene,state,hits){
  const {switches,player:actor,power}=state;
  const office=stop.kind==='office';
  const amar=office&&stop.id==='amar';
  if(amar&&!floor){
    layers.push({depth:6.9,draw:g=>receptionWall(g,point)});
    layers.push({depth:7.03,draw:g=>drawPerson(g,point(4.06,2.94),{kind:'post',fx:.2,fy:1,t:state.t,reduced:state.reduced})});
  }else if(!scene.areas[0].openAir&&!scene.plan?.garage){
    // The upstairs wall is a separate layer. Keep the sign in front of its last panel.
    if(stop.id==='misal')layers.push({depth:floor?4.2:1,draw:g=>tiffinSign(g,point,floor)});
    else{
      const title=scene.plan?.sign||(stop.id==='chai'?'अगस्त्य':stop.name);
      const centre=scene.lift.x>7||stop.id==='bizbay'&&!floor?2.18:9.5;
      layers.push({depth:centre+2,draw:g=>sign(g,point,title,office?'#20516b':'#30584d',centre)});
    }
  }
  if(amar&&floor===3&&state.time>=12&&state.time<14.5){
    // The front seats share a single table sprite. Paint both diners over
    // its near edge, including the left seat behind the table's depth pivot.
    for(const [i,x] of [8.01,10.47].entries()){
      layers.push({depth:Math.max(14.4,x+5.82),draw:g=>drawPerson(g,point(x,5.78,6),{
        avatar:i?'sunny':'mint',fx:i?-.55:.55,fy:-1,seated:true,t:state.t,reduced:state.reduced})});
    }
  }
  if(!floor&&stop.kind==='gallery')layers.push({depth:6.8,draw:g=>exhibition(g,point)});
  if(stop.kind==='cafe')venueLayers(layers,point,scene,state,switches);
  if(!scene.items)return;
  for(const item of scene.items){
    const [,x,y,w,d,id]=item,depth=x+y+(w+d)*.51;
    layers.push({depth,draw(g){
      if(!scene.tiffin)return drawWorkItem(g,point,item,power(id),amar,state,actor,hits);
      const [ax,ay]=point(actor.x,actor.y,28);
      if(actor.x+actor.y<depth&&ax>point(x,y+d)[0]-4&&ax<point(x+w,y)[0]+4&&ay>point(x,y,36)[1])g.globalAlpha=.42;
      tiffinItem(g,point,item,power(id),state.reduced?0:state.t);
    }});
  }
}

export function enterRoom(stop,street,map,context={}){
  if(stop.id==='crosswinds'){
    const panorama=terraceView(map,stop,{eye:33,setback:31,horizon:.143,traffic:true,balcony:context.balconyLane});
    return createFlat(stop,{...context,backdrop(g,s){
      s.traffic?.begin(s.reduced?0:s.t,[],s.time);
      panorama(g,s,4,false);
      roofWeather(g,s);
    }});
  }
  const office=stop.kind==='office',amar=office&&stop.id==='amar';
  const plans=office?officeVisits[stop.id]||visits.office:visits[stop.kind];
  if(!plans)return null;
  const destinations=plans.map(([,name,role])=>role?name.split(' · ')[0]+' · '+role:name);
  // Keep the local street visible outside the cutaway, even after the canvas resizes.
  let outside;
  if(street?.width&&street.height){
    outside=document.createElement('canvas');
    outside.width=street.width;outside.height=street.height;
    outside.getContext('2d').drawImage(street,0,0);
  }
  const actor={x:0,y:0,fx:0,fy:-1},switches=office&&context.switches||{},labels=details(stop);
  const {menu,entry,save=()=>{}}=context;
  let exitDoor,arrival=0;
  let floor=0,scene,features,seat,route=[],step=0,moving=false,view,hits=[],page=0,visitsHere=0;
  let panorama,looking=false,bearing=context.bearing??6,repeat=0,lights=false,rain=false,serving=true;
  let servedAt=-Infinity;
  const title=()=>stop.name+' · '+plans[floor][1];
  // Several floors share one shell. A desk switch belongs to its own floor.
  const switchKey=id=>(office?floor:scene.id)+'/'+id;
  const power=id=>switches[switchKey(id)]??(office?!initiallyOff.has(id):id==='terrace-lanterns'&&lights);
  const set=(id,value)=>{switches[switchKey(id)]=value;};
  const parking=amar?garageTrial(context,power,set):null;
  const screening=(amar||stop.id==='bizbay')&&context.photos?.cut?screeningRoom(context,map,stop,set):null;
  function load(index,via='lift'){
    parking?.cancel();
    screening?.stop();
    floor=index;scene=rooms[plans[floor][0]];seat=null;route=[];view=null;moving=false;page=0;looking=false;
    if(stop.id==='misal'&&floor<2)scene=tiffinPlan(scene);
    else scene=venuePlan(scene,stop,floor);
    if(stop.kind==='gallery'&&!floor)scene={...scene,wingGoods:scene.wingGoods.filter(([kind])=>kind!=='library')};
    if(office)scene=officePlan(scene,stop,floor);
    features=scene.features.filter(f=>plans.length>1||f.action!=='lift');
    if(scene.badgeGate)setBadgeAccess(scene,power('visitor'));
    const start=via==='door'?(scene.entries?.[entry?.side]||scene.spawn):
      via==='stairs'?scene.stairLanding:scene.liftLanding;
    [actor.x,actor.y]=start;
    actor.fx=via==='door'&&entry?.side==='west'?1:0;
    actor.fy=actor.fx?0:via==='door'&&entry?.side!=='rear'?-1:1;
    arrival=via==='lift'?.44:0;
    exitDoor=undefined;
    return title();
  }
  load(0,'door');
  const nextFloor=()=>plans.length===1?title():load((floor+1)%plans.length);
  const goTo=index=>Number.isInteger(index)&&index>=0&&index<plans.length&&index!==floor?load(index):title();
  const allowed=(x,y)=>canStand(scene,x,y);
  const current=()=>findFeature(scene,actor,features)||features.find(f=>f.action==='exit'&&Math.hypot(actor.x-f.x,actor.y-f.y)<1.85);
  function prompt(){
    if(parking?.driving)return parking.prompt;
    if(looking)return 'Back to terrace';
    if(seat)return 'Stand up';
    return actionLabel(current());
  }
  function actionLabel(f){
    if(!f)return '';
    if(f.action==='exit')return f.id==='ramp'||scene.entries&&entry?f.label:'Return to the street';
    if(f.action==='lift'){
      const next=(floor+1)%plans.length;
      return 'Lift to '+(view?.compact?destinations[next]:plans[next][1]);
    }
    if(amar&&f.id==='tenant-labels')return 'Read directory · '+(page+1)+' / '+directory.length;
    if(amar&&f.id==='front-desk'&&menu)return 'Ask reception for a floor';
    if(amar&&f.id==='meeting'&&menu)return 'Use meeting room 102';
    if(amar&&f.id==='parcel'&&power('parcel'))return 'Check the parcel shelf';
    if(amar&&f.id==='brew')return 'Pour a cutting chai';
    if(amar&&f.id==='meter')return power('parked')?'Manage Bay 03':'Park a visitor car';
    if(screening&&f.id==='edit')return 'Edit a local video';
    if(screening&&f.id==='projector')return 'Projector & house lights';
    if(amar&&f.id==='arm'&&power('parts-fit'))return 'Test the prototype';
    if(f.action==='order'&&!serving)return 'Check kitchen hours';
    return labels[f.id]?.[0]||f.label;
  }
  function interact(){
    route=[];moving=false;
    if(parking?.driving)return parking.use();
    if(looking){looking=false;return 'Back on the terrace.';}
    if(seat){seat=null;return 'Back on your feet.';}
    const f=current();
    if(!f)return 'Move closer to a seat, counter or doorway.';
    if(f.action==='exit'){exitDoor=f.id;return 'exit';}
    if(f.action==='look'){
      looking=true;repeat=0;
      return 'A / D or tap either edge to turn.';
    }
    if(f.action==='lift')return nextFloor();
    if(amar&&f.id==='meter')return parking.use();
    if(screening&&['edit','films','projector'].includes(f.id)){
      screening.open(f.id==='edit');
      return;
    }
    if(amar&&context.sheet&&(f.action==='play'||f.id==='lens'||f.id==='drone')){
      return activity(f.id,context,map,stop,power,set);
    }
    if(amar&&f.id==='tenant-labels'){
      const text=directory[page];
      page=(page+1)%directory.length;
      return (entry?entry.label+' · ':'')+text;
    }
    if(amar&&f.id==='front-desk'&&menu){
      menu('Reception · '+(entry?.label||'Amar Paradigm'),destinations.map((label,i)=>({
        label,detail:i===floor?'You are here':'Take the lift',run:()=>goTo(i)
      })));
      return;
    }
    if(amar&&f.id==='parcel'){
      if(power('parcel'))return 'The shelf is empty. You collected your parcel.';
      set('parcel',true);context.play?.('pickup');
      return 'Parcel collected · The shelf is clear.';
    }
    if(amar&&f.id==='meeting'&&menu){
      const pulled=power('chair-out');
      menu('Room 102',[
        {label:'Read the meeting notes',detail:'Window seats and room schedule',run:()=>f.text},
        {label:pulled?'Tuck the chair in':'Pull the chair out',detail:'Centre seat',run:()=>{
          set('chair-out',!pulled);save();return pulled?'Chair tucked in.':'Chair pulled out.';
        }},
        {label:'Take a call',detail:'Sit down at the conference phone',run:()=>{
          const [x,y,z]=f.seat;
          seat={...f,seat:[x,y+(pulled?.31:0),z]};context.play?.('bell');
          return 'On a call in Room 102 · Stand up to finish.';
        }}
      ]);
      return;
    }
    if(amar&&f.id==='bins'&&menu){
      const shaft=power('parts-shaft'),fit=power('parts-fit');
      menu('Prototype · '+(fit?'Ready to test':shaft?'Fit the gear':'Choose a part'),[
        {label:'Fit the steel shaft',detail:'Slide it into the bearing first',selected:shaft,run:()=>{
          if(shaft)return 'The shaft is already seated.';
          set('parts-shaft',true);save();return 'Shaft seated · Now fit the gear.';
        }},
        {label:'Fit the brass gear',detail:'Match the keyway on the shaft',selected:fit,run:()=>{
          if(!shaft)return 'Fit the shaft first.';
          set('parts-fit',true);set('arm',false);save();
          return 'Bench lamp green · Test the prototype at the robot arm.';
        }},
        {label:'Return the parts',detail:'Clear the workbench',run:()=>{
          set('parts-shaft',false);set('parts-fit',false);set('arm',false);save();return 'Parts back in their drawers.';
        }}
      ]);
      return;
    }
    if(amar&&f.id==='tray'){
      if(power('tray-held'))return power('tray-used')?'Return the tray at the rack.':'You have a thali. Pick up chai or take a seat.';
      set('tray-held',true);set('tray-used',false);return f.text;
    }
    if(amar&&f.id==='brew'){
      if(!power('tray-held')||power('tray-used'))return 'Pick up a fresh tray first.';
      set('tea-ready',true);servedAt=context.state?.t??0;
      return 'Hot cutting chai · Find a seat by the window.';
    }
    if(amar&&f.id==='tray-return'){
      if(!power('tray-held'))return 'No tray to return.';
      for(const id of ['tray-held','tea-ready','tray-used'])set(id,false);
      return 'Tray returned · Thank you!';
    }
    if(amar&&['window-seat','table-seat'].includes(f.id)&&power('tray-held')&&!power('tray-used')){
      seat=f;const tea=power('tea-ready');set('tray-used',true);set('tea-ready',false);
      return 'Seated · Finished your thali'+(tea?' and chai':'')+'. Drop off the tray at the rack.';
    }
    if(f.action==='stairs'){
      if(!scene.stairLanding)return load(floor?0:1);
      if(!menu)return takeStairs(-1)||takeStairs(1);
      menu('Stairs · '+destinations[floor],[-1,1].filter(direction=>adjacent(direction)>=0).map(direction=>({
        label:direction>0?'Go up one floor':'Go down one floor',detail:destinations[adjacent(direction)],
        run:()=>takeStairs(direction)
      })));
      return;
    }
    if(f.action==='sit'){seat=f;return 'Seated · '+stop.name;}
    if(f.action==='gauge'||amar&&f.id==='cistern'){
      const s=context.state||{rain},now=conditions(s);
      return now.sky+' · '+now.temperature+' °C · '+(s.rain?'Collecting rainwater.':'No fresh water falling.');
    }
    if(f.action==='order'){
      if(!serving)return 'The rooftop kitchen serves food from 7 am to 1 am.';
      const key=switchKey('meal');
      const repeat=switches[key]||visitsHere>1;
      switches[key]=true;
      return (repeat?'Welcome back! ':'')+f.text+' Served at the corner table.';
    }
    if(f.action==='toggle'||f.action==='lamp'){
      const on=!power(f.id);
      switches[switchKey(f.id)]=on;
      if(f.id==='slides'&&!on)screening?.stop();
      if(f.id==='visitor'){
        setBadgeAccess(scene,on);
        return 'Visitor badge · '+(on?'Checked in · Side gate open':'Checked out');
      }
      if(f.id==='carrom')return on?'Carrom · Board reset':'Carrom · Coins scattered';
      return prompt()+' · '+(on?'On':'Off');
    }
    const greeting=f.id==='coffee'&&visitsHere>1?'Welcome back! Your usual? ':'';
    return greeting+(labels[f.id]?.[1]||f.text||f.label);
  }
  // Lift order ends at the basement. Walking order starts there.
  function adjacent(direction){
    const last=plans.length-1;
    const level=amar&&floor===last?-1:floor;
    const next=level+direction;
    if(next===-1&&amar)return last;
    return next>=0&&next<=(amar?last-1:last)?next:-1;
  }
  function takeStairs(direction){
    if(!scene.stairLanding||current()?.id!=='stairs'||Math.abs(direction)!==1)return;
    const to=adjacent(direction);
    if(to<0)return;
    context.play?.('step');
    return load(to,'stairs');
  }
  function walkTo(id){
    const f=features.find(a=>a.id===id);
    if(!f)return false;
    const path=routeTo(scene,actor,[f.x,f.y],allowed);
    if(!path)return false;
    parking?.cancel();seat=null;looking=false;route=path;
    return true;
  }
  function guide(){
    menu('Walk to · '+destinations[floor],features.map(f=>{
      const label=actionLabel(f);
      const detail=f.action==='stairs'?'Take the stairs to the next landing':f.action==='exit'?'Street access':'Walk here, then use the action button';
      return {label,detail,run:()=>walkTo(f.id)?'Walking to '+label:'Choose a closer spot first.'};
    }));
  }
  function tick(dt,dx,dy,sprint){
    arrival=Math.max(0,arrival-dt);
    if(parking?.driving){parking.tick(dt,dx,dy);return;}
    if(looking){
      if(Math.abs(dx-dy)<.2)repeat=0;
      else if((repeat-=dt)<=0){
        bearing=(bearing+8+Math.sign(dx-dy))%8;
        repeat=.37;
      }
      return;
    }
    const manual=dx||dy;
    if(manual)route=[];
    let left=Math.min(dt,.1)*(sprint?4.8:3.1);moving=false;
    while(left>.0001&&(manual||route.length)){
      if(!manual){dx=route[0][0]-actor.x;dy=route[0][1]-actor.y;}
      const d=Math.hypot(dx,dy);
      if(!manual&&d<.001){route.shift();continue;}
      if(!d)break;
      seat=null;actor.fx=dx/d;actor.fy=dy/d;
      const stride=Math.min(left,.1,manual?Infinity:d);
      const moved=moveActor(actor,actor.fx*stride,actor.fy*stride,allowed);
      if(moved<.0001){route=[];break;}
      step+=moved*4.5;left-=stride;moving=true;
    }
  }
  function tap(x,y){
    if(parking?.driving)return;
    if(looking){
      if(x>.38&&x<.62)looking=false;
      else bearing=(bearing+(x>.5?1:7))%8;
      return;
    }
    if(!view)return;
    const {w,h,ox,oy}=view,u=x*w,v=y*h;
    const hit=hits.findLast(e=>e.id&&paintedAt(e.image,u-e.left,v-e.top));
    let f=features.find(a=>a.id===hit?.id);
    if(!f&&scene.tiffin){
      for(const [,a,b,w,d,id] of scene.items){
        if(!id)continue;
        const [cx,cy]=view.point(a+w*.5,b+d*.5,19);
        if(Math.abs(cx-u)<(w+d)*7&&Math.abs(cy-v)<18+(w+d)*2){
          f=features.find(feature=>feature.id===id);break;
        }
      }
    }
    let goal=f?[f.x,f.y]:[(u-ox)/32+(v-oy)/16,(v-oy)/16-(u-ox)/32];
    if(!f&&scene.plan?.garage){
      // Solve y = flatY + rampHeight(y) / 16 for the sloped pointer target.
      const rise=Math.max(0,Math.min(21,(5.86-goal[1])*4.8/1.3))/16;
      if(goal[0]+rise>=8.1&&goal[0]+rise<=11.82)goal=goal.map(n=>n+rise);
    }
    if(!allowed(...goal)){
      const target=features.map(a=>{
        const [px,py]=view.point(a.x,a.y);
        return {a,d:Math.hypot(px-u,(py-v-17)*.8)};
      }).sort((a,b)=>a.d-b.d)[0];
      if(!target||target.d>35)return;
      goal=[target.a.x,target.a.y];
    }
    route=routeTo(scene,actor,goal,allowed)||[];
  }
  function draw(canvas,state){
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    visitsHere=state.regulars?.[stop.id]||0;
    rain=!!state.rain;lights=state.night>.14||rain;serving=servingAt(state.time);
    const [, ,right,bottom]=scene.bounds;
    const depth=8*(right+bottom),air=scene.areas[0].openAir;
    const scale=Math.max(height/475,Math.min(width/(height>width?222:407),height/((depth+(air?98:75))*playPitch)));
    const w=Math.round(width/scale),h=Math.round(height/scale/playPitch);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
    const atMeter=scene.plan?.garage&&current()?.id==='meter'&&power('parked')&&w<300;
    const focus=parking?.driving?parking.actor:atMeter?{x:5,y:11.32}:actor;
    const follow=w>=300?.28:parking?.driving?.88:atMeter?.72:.58;
    let centre=w/2-16*((focus.x-focus.y)*follow+(right-bottom)/2*(1-follow));
    if(w>16*(right+bottom)+12)centre=Math.max(16*bottom+6,Math.min(centre,w-16*right-6));
    const ox=Math.round(centre);
    const oy=Math.round(Math.max(54,Math.min(h-depth-11,h/2-8*((actor.x+actor.y)*follow+(right+bottom)/2*(1-follow))+(air?38:24))));
    const point=(x,y,z=0)=>[ox+16*(x-y),oy+8*(x+y)-z];
    view={w,h,ox,oy,point,compact:width<550||height<450};hits=[];
    const atLift=Math.hypot(actor.x-scene.lift.cabin[0],actor.y-scene.lift.cabin[1]);
    const openness=plans.length>1?Math.min(1,Math.max(0,2.46-atLift))*(state.reduced?1:1-arrival/.44):0;
    const local={...state,scene:scene.id,player:actor,weather:state.rain?'rain':'clear',seat:seat?.id,
      lamp:switches['home/desk-lamp'],switches,power,drawMedia:screening?.drawMedia,
      steam:Math.max(0,1-(state.t-servedAt)/18),
      lift:{floor:office&&air?'R':amar?destinations[floor][0]:floor,openness}};
    if(air){
      panorama??=terraceView(map,stop);
      panorama(g,state,bearing,looking);
      if(looking){roofWeather(g,state);return;}
      roofFront(g,point,state,office);
    }else if(scene.plan?.garage)garageBackdrop(g,point);
    else if(outside){
      const scale=Math.max(w/outside.width,h/outside.height)*(1.05+floor*.04);
      const sw=outside.width*scale,sh=outside.height*scale;
      g.drawImage(outside,(w-sw)/2,(h-sh)/2,sw,sh);
      g.fillStyle='rgba(22,29,44,'+(.52+(state.night||0)*.16)+')';g.fillRect(0,0,w,h);
    }else drawRoomSurroundings(g,point,local,scene);
    drawRoomGround(g,point,local);
    if(scene.plan){
      drawWorkFloor(g,point,scene.plan);
      if(!scene.plan.garage)floorLight(g,point,scene,local);
    }
    if(amar&&!floor&&!state.rain&&state.night<.8){
      g.save();g.globalAlpha=.21*(1-state.night);
      for(const y of [3.2,4.25,5.3]){
        poly(g,[point(.1,y),point(6.3,y+2),point(6.3,y+2.91),point(.1,y+.91)],'#fff2bd');
      }
      g.restore();
    }
    const layers=roomLayers(point,local,hits,scene).filter(l=>!scene.plan?.garage||l.depth!==Infinity);
    customLayers(layers,point,stop,floor,scene,local,hits);
    if(scene.plan?.garage)parking?.layer(layers,point);
    const feet=person=>point(person.x,person.y,scene.plan?.garage?rampHeight(person.x,person.y):person.seated?6:0);
    const names=[],self=seat?point(...seat.seat):feet(actor);
    for(const peer of state.peers||[]){
      if(peer.room!==stop.id||peer.floor!==floor||!Number.isFinite(peer.x+peer.y))continue;
      const outfit=typeof peer.outfit==='number'?['red','teal','gold','violet'][peer.outfit]:peer.outfit;
      const [x,y]=feet(peer);
      layers.push({depth:peer.x+peer.y+.02,draw:c=>drawPerson(c,[x,y],{...peer,id:undefined,kind:'player',outfit,t:state.t,reduced:state.reduced})});
      if(!state.photo&&!state.selfie&&state.network?.alias&&x>=0&&x<w){
        const text=peer.name||state.network.alias(peer.id);
        let top=Math.round(y-49);
        let left=Math.round(x);
        // A friend in front of the player should not cover the player's face.
        if(Math.abs(self[0]-x)<40&&top<self[1]&&top+12>self[1]-37){
          left=Math.round(self[0]+(self[0]>w-82?-46:46));
        }
        while(names.some(n=>Math.abs(n.left-left)<72&&Math.abs(n.top-top)<13))top-=13;
        names.push({x:Math.round(x),left,top,text});
      }
    }
    if(!state.selfie&&!parking?.driving)layers.push({depth:seat?.seatDepth??actor.x+actor.y+.03,draw:c=>drawPerson(c,self,{
      fx:seat?.seatFacing?.[0]??actor.fx,fy:seat?.seatFacing?.[1]??actor.fy,moving,step,t:state.t,sprinting:state.sprinting,seated:!!seat,
      outfit:state.outfit,avatar:state.avatar,reduced:state.reduced})});
    layers.sort((a,b)=>a.depth-b.depth);
    for(const layer of layers){g.save();layer.draw(g);g.restore();}
    if(amar&&floor===6&&!power('house-lights')){
      const [u,v]=point(2.5,.6,28);
      const tint=g.createRadialGradient(u,v,18,u,v,124);
      tint.addColorStop(0,'#12204300');tint.addColorStop(1,'#11162d9c');
      g.fillStyle=tint;g.fillRect(0,0,w,h);
    }
    if(air){
      roofRail(g,point,true);
      if(state.night||state.rain){
        g.save();g.globalAlpha=.08*(state.rain?1:0)+.18*(state.night||0);
        g.fillStyle='#121e45';g.fillRect(0,0,w,h);g.restore();
      }
      if(scene.menu)terraceLights(g,point,power('terrace-lanterns'));
      else if(amar)terraceLights(g,point,power('roof-lights'));
      roofWeather(g,state);
    }
    if(names.length){
      g.save();g.font='bold 7px sans-serif';g.textAlign='center';
      for(const {x,left,top,text} of names){
        const span=Math.ceil(g.measureText(text).width*.5)+4;
        const u=Math.max(span,Math.min(w-span,left));
        if(u!==x)line(g,[u,top+10],[x,top+15],'#acf0cb99');
        pix(g,u-span,top,2*span,12,'#0d3036ee');
        g.fillStyle='#acf0cb';g.fillText(text,u,top+9);
      }
      g.restore();
    }
  }
  return {get name(){return title();},get prompt(){return prompt();},get floor(){return floor;},
    get outdoors(){return !!scene.areas[0].openAir;},
    get player(){if(parking?.driving)return parking.actor;
      return {x:seat?.seat[0]??actor.x,y:seat?.seat[1]??actor.y,fx:seat?.seatFacing?.[0]??actor.fx,
      fy:seat?.seatFacing?.[1]??actor.fy,step,moving,seated:!!seat};},
    get exitDoor(){return exitDoor;},entry,dispose:screening?.stop,
    floors:plans.length,destinations,tick,tap,draw,nextFloor,goTo,walkTo,takeStairs,
    guide:menu&&officeVisits[stop.id]?guide:null,
    interact(){const result=interact();if(office)save();return result;}};
}
