import {rooms,drawRoomGround,roomLayers} from './rooms.js';
import {canStand,moveActor,routeTo,findFeature,playPitch} from './world.js';
import {drawPerson} from './baner-people.js';
import {drawRoomSurroundings} from './room-surroundings.js';
import {paintedAt} from './occlusion.js';
import {poly,pix,line} from './district-props.js';

// These are playable interpretations, using the existing game's compact floor plans.
const visits={
  office:[['alder','Reception'],['gazetteUpper','Workspace']],
  gallery:[['reading','Illustration gallery'],['readingUpper','Print archive']],
  cafe:[['cafe','Counter'],['cafeUpper','Dining room'],['cafeLoft','Terrace']],
  bakery:[['bakery','Bakery'],['bakeryUpper','Flour store']],
  clinic:[['clinic','Reception'],['clinicUpper','Consulting room']],
  home:[['home','Apartment']]
};
// Reuse the playable office shell. Tenant addresses do not imply a floor plan.
const amarPlans=[
  ['Reception'],['Syngenta Global Capability Center','Syngenta'],['ALTEN'],['Syngenta Global Capability Center','Syngenta'],
  ['315Work Avenue'],['Mylab Discovery Solutions','Mylab'],['Offices'],['FlytBase Labs','FlytBase']
].map(([name,sign],i)=>[i?'gazetteUpper':'alder',(i||'G')+' · '+name,sign||name]);
const directory=[
  'Amar Paradigm · Syngenta India HQ · B · Basement parking · G · Reception',
  '102 · Syngenta GCC  /  '+amarPlans[2][1]+'  /  '+amarPlans[3][1],
  amarPlans[4][1]+'  /  '+amarPlans[5][1]+'  /  6 · Offices  /  701 · FlytBase Labs'
];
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

function screen(ctx,point,x,y,on,layout){
  const [u,v]=point(x,y,16);
  ctx.save();ctx.translate(Math.round(u),Math.round(v));ctx.transform(1,.5,0,1,0,0);
  ctx.fillStyle='#2e373d';ctx.fillRect(-5,-1,10,2);ctx.fillRect(-1,-8,3,8);
  ctx.fillRect(-12,-18,24,15);ctx.fillStyle='#a0afb3';ctx.fillRect(-11,-17,22,13);
  ctx.fillStyle=on?'#204e67':'#263136';ctx.fillRect(-10,-16,20,11);
  if(on){
    ctx.fillStyle='#e0f2e6';ctx.fillRect(-10,-16,20,2);
    for(let i=0;i<5;i++){
      ctx.fillStyle=i===4?'#f5bd5c':'#69d1b4';
      if(layout)ctx.fillRect(-8,-14+i*2,5+(i*7)%11,1);
      else ctx.fillRect(i*3-8,-8-i,2,i+2);
    }
    ctx.fillStyle='#e3fff1';ctx.fillRect(8,-4,1,1);
  }
  ctx.restore();
}

// The desk coordinates drive both collision and paint. Keep the central aisle
// clear between the doors and the open-plan work area.
const furniture=[
  [['directory',.4,.32,3.5,1.05,'tenant-labels'],['counter',7.22,.85,3.65,1.28,'front-desk']],
  [['desk',.58,.64,3.85,1.77,'editor-lamp'],['desk',7.53,.64,3.85,1.77],
    ['desk',6.88,4.45,3.6,1.65,'workspace'],['board',.49,7.82,3.65,.71,'copy-hooks']]
];
const lounge=[
  ['chair',8.25,4.64,1.44,1.5,'lounge-left'],['chair',10.08,4.64,1.44,1.5,'lounge-right']
];
function officePlan(base,floor,amar){
  const wingGoods=floor?
    [['plant',.56,3.73,.84,.82],['palm',10.05,7.33,1.48,1.48],['benchGreen',7.06,8.1,2.45,1]]:
    [...base.wingGoods.filter(([k])=>['plant','lowMagazines','benchGreen','palm'].includes(k)),['plant',10.17,7.82,.95,1.1]];
  // Replace the wall right of the lift with the planted reception backdrop.
  const walls=amar&&!floor?base.walls.filter(w=>w.y!==0||w.x<=base.lift.x):base.walls;
  if(amar&&!floor)wingGoods.push(...lounge,['plant',.62,5.6,.85,.83],['plant',7.06,4.67,.85,.83]);
  const items=furniture[floor?1:0];
  const solids=base.solids.slice(base.wingGoods.length);
  for(const [,x,y,w,d] of wingGoods.concat(items))solids.push([x,y,x+w,y+d]);
  return {...base,wingGoods,items,walls,solids,lift:{...base.lift,building:'clinic'}};
}

function receptionWall(g,p){
  const [x,y]=p(6.9,0);
  g.translate(Math.round(x),Math.round(y));g.transform(1,.5,0,1,0,0);
  pix(g,0,-51,82,51,'#344b37');
  pix(g,1,-50,80,49,'#517e3e');
  for(let i=0;i<320;i++){
    const u=2+(i*31)%76,v=-48+(i*17+Math.floor(i/76)*7)%46;
    pix(g,u,v,3,2,['#325e3b','#649340','#7ba647','#56843b','#87aa48'][i%5]);
    pix(g,u+2,v-1,2,1,'#a2be5c');
  }
  pix(g,7,-48,65,17,'#213c2c66');pix(g,6,-49,65,16,'#f2f1e6');
  g.font='bold 12px Segoe UI,sans-serif';g.fillStyle='#20396e';g.textAlign='center';
  g.fillText('syngenta',37,-38,54);
  pix(g,38,-47,3,2,'#56853a');pix(g,40,-48,3,2,'#80ac3d');
  for(let i=0;i<5;i++)pix(g,2+16*i,-51,11,1,'#fbf4c3');
}
function officeItem(ctx,p,item,on,amar){
  const [type,x,y,w,d]=item;
  const surface=(a,b,c,e,z,col)=>poly(ctx,[p(a,b,z),p(c,b,z),p(c,e,z),p(a,e,z)],col);
  const panel=(a,b,c,e,z,h,col)=>poly(ctx,[p(a,b,z),p(c,e,z),p(c,e,z+h),p(a,b,z+h)],col);
  const bar=(a,b,c,e,z,col)=>line(ctx,p(a,b,z),p(c,e,z),col);
  const r=x+w,f=y+d;
  surface(x+.08,y+.12,r+.24,f+.22,0,'#49332b43');
  if(type==='directory'||type==='board'){
    const [u,v]=p(x,f,0);
    ctx.save();ctx.translate(Math.round(u),Math.round(v));ctx.transform(1,.5,0,1,0,0);
    const width=Math.round(w*16),lobby=type==='directory';
    if(amar&&lobby){
      pix(ctx,2,-10,3,10,'#31413f');pix(ctx,width-5,-10,3,10,'#31413f');
      pix(ctx,0,-55,width,50,'#27353a');pix(ctx,1,-54,width-2,48,'#c6c6b6');
      pix(ctx,2,-53,width-4,46,'#20383e');
      ctx.font='bold 6px Segoe UI,sans-serif';ctx.textAlign='left';
      ctx.fillStyle='#f2d393';ctx.fillText('AMAR PARADIGM',4,-46,width-8);
      for(const [i,label] of ['G   Reception','1, 3   Syngenta','2   ALTEN','4   315Work Avenue','5   Mylab','7   FlytBase'].entries()){
        ctx.fillStyle='#fff4dd';ctx.fillText(label,4,-40+i*6,width-8);
      }
      ctx.restore();return;
    }
    ctx.fillStyle='#2f3e40';ctx.fillRect(2,-11,3,11);ctx.fillRect(width-5,-11,3,11);
    ctx.fillRect(0,-36,width,30);ctx.fillStyle='#bcbbb2';ctx.fillRect(1,-35,width-2,27);
    ctx.fillStyle=lobby?'#26535a':'#c59866';ctx.fillRect(2,-34,width-4,25);
    if(lobby){
      ctx.font='bold 8px Segoe UI,sans-serif';ctx.fillStyle='#f6d596';ctx.fillText('PUNE',6,-25);
      ctx.fillStyle='#f0f0df';ctx.font='6px Segoe UI,sans-serif';
      ctx.fillText('G   Reception',6,-18);ctx.fillText('1   Workspace',6,-11);
      for(let i=0;i<4;i++){ctx.fillStyle=['#58ad9a','#9cca52','#56893d','#b3de80'][i];ctx.fillRect(43+i,-24-i*2,6-i,4);}
    }else for(let k=0;k<5;k++){
      const top=k%2?-26:-31;
      ctx.fillStyle=['#fce5ad','#b0dcd4','#e0d0b6','#ebbb94','#faf2dd'][k];ctx.fillRect(4+k*10,top,9,14);
      ctx.fillStyle='#666156';for(let i=0;i<3;i++)ctx.fillRect(6+k*10,top+4+i*3,4+i,1);
      ctx.fillStyle='#93463a';ctx.fillRect(8+k*10,top,2,2);
    }
    ctx.restore();return;
  }
  if(type==='counter'){
    panel(x,f,r,f,0,17,'#416c71');panel(r,y,r,f,0,17,'#214756');
    for(let k=0;k<14;k++){
      const a=x+k*.25;
      line(ctx,p(a,f,2),p(a,f,14),k%2?'#799d94':'#688f8e');
    }
    bar(x,f,r,f,1,'#e0d6a2');bar(x,f,r,f,15,'#21373b');
    surface(x,y,r,f,17,'#ece9cc');bar(x,f,r,f,17,'#fff9ec');
    screen(ctx,p,x+1.35,y+.57,true,true);
    surface(r-1.07,f-.73,r-.29,f-.27,18,'#c19f7d');
    surface(r-1.1,f-.78,r-.33,f-.34,19,'#fffce1');
    return;
  }
  for(const a of [x+.1,r-.1])for(const b of [y+.09,f-.18]){
    const [u,v]=p(a,b);
    pix(ctx,u,v-16,3,16,'#3d4b4b');pix(ctx,u,v-16,1,15,'#adc2b8');
  }
  panel(x,y,r,y,16,10,'#65966c');bar(x,y,r,y,26,'#a2cb84');
  panel(x,f,r,f,14,2,'#725f4d');panel(r,y,r,f,14,2,'#775c44');
  surface(x,y,r,f,16,'#e8d2ac');bar(x,f,r,f,16,'#fff9de');
  for(let k=0;k<2;k++){
    const a=x+w*(.24+.5*k);
    surface(a-.47,f-.61,a+.32,f-.28,17,'#354047');
    bar(a-.4,f-.45,a+.26,f-.45,17,'#788386');
    surface(a+.43,f-.55,a+.59,f-.34,17,'#484f4b');
    screen(ctx,p,a,y+.43,on,k);
    const [u,v]=p(a-.24,f,0);
    for(const side of [-1,1]){
      line(ctx,[u,v-4],[u+side*9,v],'#313834');pix(ctx,u+side*9,v,2,2,'#1a2c29');
    }
    pix(ctx,u-1,v-12,3,10,'#34403d');
    surface(a-.65,f-.76,a+.12,f+.03,9,'#657c73');
    panel(a-.67,f+.03,a+.1,f+.03,8,12,'#263e40');
    panel(a-.59,f+.03,a+.02,f+.03,9,10,'#486a65');
    for(let i=0;i<3;i++)bar(a-.57,f+.03,a,f+.03,11+2*i,'#637f71');
  }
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
  return {...base,items,wingGoods};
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

function customLayers(layers,point,stop,floor,scene,switches,actor,state){
  const office=stop.kind==='office';
  const amar=office&&stop.id==='amar';
  if(amar&&!floor){
    layers.push({depth:6.9,draw:g=>receptionWall(g,point)});
  }else if(!scene.areas[0].openAir){
    // The upstairs wall is a separate layer. Keep the sign in front of its last panel.
    if(stop.id==='misal')layers.push({depth:floor?4.2:1,draw:g=>tiffinSign(g,point,floor)});
    else{
      const title=amar?amarPlans[floor][2]:stop.id==='chai'?'अगस्त्य':stop.name;
      const centre=scene.lift.x>7?2.5:9.5;
      layers.push({depth:centre+2,draw:g=>sign(g,point,title,office?'#20516b':'#30584d',centre)});
    }
  }
  if(!floor&&stop.kind==='gallery')layers.push({depth:6.8,draw:g=>exhibition(g,point)});
  if(!scene.items)return;
  for(const item of scene.items){
    const [,x,y,w,d,id]=item,depth=x+y+(w+d)*.51;
    layers.push({depth,draw(g){
      const [ax,ay]=point(actor.x,actor.y,28);
      if(actor.x+actor.y<depth&&ax>point(x,y+d)[0]-4&&ax<point(x+w,y)[0]+4&&ay>point(x,y,36)[1])g.globalAlpha=.42;
      if(office)officeItem(g,point,item,!switches[floor+'/'+id],amar);
      else tiffinItem(g,point,item,switches[scene.id+'/'+id],state.reduced?0:state.t);
    }});
  }
}

export function enterRoom(stop,street){
  const amar=stop.id==='amar'&&stop.kind==='office';
  const plans=amar?amarPlans:visits[stop.kind];
  if(!plans)return null;
  // Keep the local street visible outside the cutaway, even after the canvas resizes.
  let outside;
  if(street?.width&&street.height){
    outside=document.createElement('canvas');
    outside.width=street.width;outside.height=street.height;
    outside.getContext('2d').drawImage(street,0,0);
  }
  const actor={x:0,y:0,fx:0,fy:-1},switches={},labels=details(stop);
  let floor=0,scene,features,seat,route=[],step=0,moving=false,view,hits=[],page=0;
  const title=()=>stop.name+' · '+plans[floor][1];
  function load(index,entry=false){
    floor=index;scene=rooms[plans[floor][0]];seat=null;route=[];view=null;moving=false;
    if(stop.id==='misal')scene=tiffinPlan(scene);
    if(stop.kind==='gallery'&&!floor)scene={...scene,wingGoods:scene.wingGoods.filter(([kind])=>kind!=='library')};
    features=scene.features.filter(f=>plans.length>1||f.action!=='lift');
    if(stop.kind==='office'){
      scene=officePlan(scene,floor,amar);
      features=[...features,floor?
        {id:'workspace',action:'toggle',x:8.4,y:6.55,label:'Switch the monitors'}:
        {id:'front-desk',action:'inspect',x:8.85,y:2.65,label:'Check in'}];
      if(amar&&!floor){
        page=0;
        for(const [,x,y,w,d,id] of lounge){
          features.push({id,action:'sit',x:x+w/2,y:y+d+.48,seat:[x+w/2,y+d*.6,7],
            seatFacing:[0,1],seatDepth:x+y+(w+d)*.51+.02,label:'Sit in the lounge'});
        }
      }
    }
    [actor.x,actor.y]=entry?scene.spawn:scene.liftLanding;
    actor.fx=0;actor.fy=entry?-1:1;
    return title();
  }
  load(0,true);
  const nextFloor=()=>plans.length===1?title():load((floor+1)%plans.length);
  const allowed=(x,y)=>canStand(scene,x,y);
  const current=()=>findFeature(scene,actor,features)||features.find(f=>f.action==='exit'&&Math.hypot(actor.x-f.x,actor.y-f.y)<1.85);
  function prompt(){
    if(seat)return 'Stand up';
    const f=current();
    if(!f)return '';
    if(f.action==='exit')return 'Return to the street';
    if(f.action==='lift')return 'Lift to '+plans[(floor+1)%plans.length][1];
    if(amar&&f.id==='tenant-labels')return 'Read directory · '+(page+1)+' / '+directory.length;
    return labels[f.id]?.[0]||f.label;
  }
  function interact(){
    route=[];moving=false;
    if(seat){seat=null;return 'Back on your feet.';}
    const f=current();
    if(!f)return 'Move closer to a seat, counter or doorway.';
    if(f.action==='exit')return 'exit';
    if(f.action==='lift')return nextFloor();
    if(amar&&f.id==='tenant-labels'){
      const text=directory[page];
      page=(page+1)%directory.length;
      return text;
    }
    if(f.action==='stairs')return load(floor?0:1);
    if(f.action==='sit'){seat=f;return 'Seated · '+stop.name;}
    if(f.action==='toggle'||f.action==='lamp'){
      const key=(stop.kind==='office'?floor:scene.id)+'/'+f.id;
      switches[key]=!switches[key];
      const on=stop.kind==='office'?!switches[key]:switches[key];
      return prompt()+' · '+(on?'On':'Off');
    }
    return labels[f.id]?.[1]||f.text||f.label;
  }
  function tick(dt,dx,dy,sprint){
    const manual=dx||dy;
    if(manual)route=[];
    let left=Math.min(dt,.1)*(sprint?4.8:3.1);moving=false;
    while(left>0&&(manual||route.length)){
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
    if(!view)return;
    const {w,h,ox,oy}=view,u=x*w,v=y*h;
    const hit=hits.findLast(e=>e.id&&paintedAt(e.image,u-e.left,v-e.top));
    let f=features.find(a=>a.id===hit?.id);
    if(!f&&scene.items){
      for(const [,a,b,w,d,id] of scene.items){
        if(!id)continue;
        const [cx,cy]=view.point(a+w*.5,b+d*.5,19);
        if(Math.abs(cx-u)<(w+d)*7&&Math.abs(cy-v)<18+(w+d)*2){
          f=features.find(feature=>feature.id===id);break;
        }
      }
    }
    let goal=f?[f.x,f.y]:[(u-ox)/32+(v-oy)/16,(v-oy)/16-(u-ox)/32];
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
    const scale=Math.max(height/475,Math.min(width/(height>width?214:415),height/260));
    const w=Math.round(width/scale),h=Math.round(height/scale/playPitch);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const g=canvas.getContext('2d');g.imageSmoothingEnabled=false;
    const [, ,right,bottom]=scene.bounds;
    const follow=w<300?.58:.28;
    const ox=Math.round(w/2-16*((actor.x-actor.y)*follow+(right-bottom)/2*(1-follow)));
    const oy=Math.round(h/2-8*((actor.x+actor.y)*follow+(right+bottom)/2*(1-follow))+24);
    const point=(x,y,z=0)=>[ox+16*(x-y),oy+8*(x+y)-z];
    view={w,h,ox,oy,point};hits=[];
    const local={...state,scene:scene.id,player:actor,weather:state.rain?'rain':'clear',seat:seat?.id,
      lamp:switches['home/desk-lamp'],switches,lift:{floor}};
    if(outside){
      const scale=Math.max(w/outside.width,h/outside.height)*(1.05+floor*.04);
      const sw=outside.width*scale,sh=outside.height*scale;
      g.drawImage(outside,(w-sw)/2,(h-sh)/2,sw,sh);
      g.fillStyle='rgba(22,29,44,'+(.52+(state.night||0)*.16)+')';g.fillRect(0,0,w,h);
    }else drawRoomSurroundings(g,point,local,scene);
    drawRoomGround(g,point,local);
    if(amar&&!floor&&!state.rain&&state.night<.8){
      g.save();g.globalAlpha=.21*(1-state.night);
      for(const y of [3.2,4.25,5.3]){
        poly(g,[point(.1,y),point(6.3,y+2),point(6.3,y+2.91),point(.1,y+.91)],'#fff2bd');
      }
      g.restore();
    }
    const layers=roomLayers(point,local,hits,scene);
    customLayers(layers,point,stop,floor,scene,switches,actor,state);
    layers.push({depth:seat?.seatDepth??actor.x+actor.y+.03,draw:c=>drawPerson(c,point(...(seat?.seat||[actor.x,actor.y])),{
      fx:seat?.seatFacing?.[0]??actor.fx,fy:seat?.seatFacing?.[1]??actor.fy,moving,step,t:state.t,sprinting:state.sprinting,seated:!!seat,outfit:state.outfit,reduced:state.reduced})});
    layers.sort((a,b)=>a.depth-b.depth);
    for(const layer of layers){g.save();layer.draw(g);g.restore();}
  }
  return {get name(){return title();},get prompt(){return prompt();},floors:plans.length,interact,tick,tap,draw,nextFloor};
}
