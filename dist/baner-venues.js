import {furnish,lookout} from './baner-workplaces.js';
import {drawPerson} from './baner-people.js';
import {glow} from './baner-canvas.js';
import {pix,line,poly} from './district-props.js';

const seat=label=>({action:'sit',label});
const toggle=(label,edge)=>({action:'toggle',label,edge});
const read=(label,text,edge)=>({action:'inspect',label,text,edge});
export const servingAt=(hour=12)=>hour>=7||hour<1;
const menus={
  highstreet:['High Street','#aa4339','Grilled paneer, green chutney and a tall glass of cold coffee.'],
  misal:['Nisarg','#ad482b','Misal topped with crunchy farsan, onion and coriander, served with warm pav.'],
  coffee:['Roast bar','#28647c','A hand-poured coffee and warm orange cake.'],
  chai:['Agastya','#a34b25','Buttered pav and a skillet of bhaji topped with fresh coriander.'],
  dot:['Dot Com','#534c78','A bowl of kanda poha with lime soda and a sprig of mint.'],
  western:['K.K’s Café','#813c49','A soft bun maska and a frothy filter coffee.']
};

// Keep the stairwells, exits and kitchen service points anchored to the
// original shop shell. Replace the seating and counter equipment together.
const kitchen=[
  ['espresso',.44,.45,4.74,1.55,'espresso-steam',toggle('Turn the steam valve')],
  ['cakeCase',10.02,.55,2.39,1.65,'cake',read('Inspect the pastry case','A row of warm pastries cools behind the glass.')],
  ['coffeeBar',7.41,4.29,4.79,1.45,'coffee',read('Read the coffee card')],
  ['stairFlight',3.81,2.85,2.32,1.4,'stairs-up',{action:'stairs',label:'Climb to the dining room',edge:[3.52,2.7]}]
];
const shopSeating={
  highstreet:[
    ['uprightPiano',.59,5.12,3.53,1.52,'piano',toggle('Switch the piano lamps')],
    ['couch',7.42,8.03,2.48,1.46,'lounge',seat('Sit by the stage')],
    ['lowTeaTable',10.36,8.25,1.62,.86],['palm',.74,8.34,1.37,1.46],
    ['flowerBuckets',8.12,2.89,1.58,.89],['plant',2.15,3.32,.82,.81]
  ],
  chai:[
    ['canteen',.63,5.36,3.28,1.51,'snacks',read('Read the board','Extra pav and freshly chopped onion are available at the counter.')],
    ['chair',.72,8.09,1.28,1.32,'seat',seat('Sit facing the kitchen')],['bistroTable',2.36,8.24,1.37,1.29],
    ['bistroTable',9.25,8.16,1.42,1.27],['benchGreen',7.02,8.26,1.81,.94,'bench',seat('Sit for a chai break')],
    ['plant',11.43,8.47,.9,.92],['cupBoard',7.42,2.85,3.25,.89]
  ],
  dot:[
    ['booth',.62,3.28,1.78,1.85,'call',toggle('Switch the quiet booth light')],
    ['library',.55,7.52,3.21,1.13,'books',read('Browse the magazine shelf','There is a caricature of the café owner tucked inside a magazine.')],
    ['shared',7.11,7.92,4.85,1.87,'laptops',toggle('Switch the study lights','back')],
    ['plant',11.24,2.97,.84,.86],['pastryStand',4.74,7.05,1.05,.85]
  ],
  western:[
    ['couch',.52,4.29,2.59,1.53,'couch',seat('Sit by the window')],
    ['lowTeaTable',.63,6.89,1.59,.88],['bookBin',2.75,6.91,1,.77],['plant',.69,8.93,.92,.91],
    ['carrom',8.76,8.21,1.74,1.51,'carrom',toggle('Change the carrom setup','back')],
    ['chair',7.15,8.17,1.28,1.3,'seat',seat('Sit by the carrom board')],
    ['chair',10.79,8.17,1.28,1.3,'other-seat',seat('Take the second seat')],
    ['library',7.78,2.88,3.27,1.03,'album',read('Open the photo album','The first picture shows a much quieter lane lined with trees.','right')]
  ]
};
function diningRoom(base,id){
  const activities={
    highstreet:['podcast',.58,4.46,3.6,1.42,'music',toggle('Switch the DJ console')],
    chai:['thali',.55,4.48,3.85,1.58,'meals',read('Check the serving trays','Fresh chopped coriander and wedges of lime line the counter.')],
    dot:['desk',.54,4.32,3.89,1.71,'work',toggle('Switch the internet terminals')],
    western:['uprightPiano',.54,4.37,3.73,1.54,'songs',toggle('Light the piano sconces')]
  };
  const activity=activities[id];
  if(!activity)return base;
  return furnish(base,[
    ['couch',.53,.62,2.46,1.53],['bistroTable',2.86,2.37,1.36,1.27],['plant',.72,3.02,.84,.79],
    activity,
    ['chair',.78,7.41,1.35,1.44,'velvet-chair',seat('Sit in the velvet chair')],
    ['bistroTable',2.75,7.46,1.45,1.32],
    [id==='dot'?'library':'cupBoard',7.51,.56,3.57,.99],
    ['stairWell',7.17,2.61,3.55,1.51,'stairs-down',{action:'stairs',label:'Return to the counter',edge:[6.64,3.44]}],
    ['coffeeBar',7.07,7.49,4.29,1.43,'luncheon-list',read('Read the menu','','back')]
  ]);
}

function restaurant(base,id){
  const menu=menus[id]||menus.highstreet;
  const garden=['western','dot','coffee'].includes(id);
  const seats=garden?[
    ['orchids',.52,4.37,3.55,1.42],
    ['bistroTable',2.42,7.61,1.42,1.36],
    ['chair',.76,7.45,1.36,1.44,'garden-seat',seat('Sit beside the orchids')],
    ['chair',4.1,7.45,1.36,1.44,'garden-view',seat('Take the garden seat')],
    ['parasols',9.41,4.11,2.14,1.82],
    ['plant',7.21,4.45,.84,.84]
  ]:[
    ['bistroTable',2.22,4.77,1.42,1.36],
    ['chair',.59,4.67,1.36,1.44,'terrace-seat',seat('Sit under the lights')],
    ['chair',3.91,4.67,1.36,1.44,'aisle-seat',seat('Take the aisle seat')],
    ['orchids',.56,7.91,3.63,1.26],['plant',7.21,4.45,.84,.84],
    ['canteen',8.21,4.42,3.19,1.45,'platter',read('Check the specials',menu[2])]
  ];
  const fixtures=[
    ['thali',.51,.94,3.97,1.56,'roof-meal',{action:'order',label:'Order the rooftop special',text:menu[2]}],
    ['lightSwitch',.12,9.24,.34,.36,'terrace-lanterns',toggle('Switch the string lights',[.91,9.55])],
    ['scope',8.21,.81,1.09,1.19,'panorama',lookout],
    ['palm',10.14,1.32,1.36,1.49],
    ['bistroTable',8.59,7.21,1.43,1.31],
    ['chair',6.93,7.15,1.36,1.42,'window-seat',seat('Sit overlooking Baner')],
    ['chair',10.35,7.15,1.36,1.42,'corner-seat',seat('Take the corner seat')],
    ...seats
  ];
  return furnish(base,fixtures,{menu});
}

function jupiter(base,floor){
  if(!floor)return furnish(base,[
    ['clinicDesk',.59,.62,3.38,1.55,'desk',read('Read the clinic notice')],
    ['video',8.52,.58,3.63,1.1,'queue',toggle('Switch the queue display')],
    ['chair',.7,4.56,1.39,1.43,'waiting-chair',seat('Sit in reception')],
    ['chair',2.36,4.56,1.39,1.43,'second-chair',seat('Take the second seat')],
    ['palm',.69,7.59,1.36,1.45],['lowMagazines',2.51,7.84,1.13,.77],
    ['medicine',8.43,4.19,3.38,1.17,'records',read('Read the archive labels','Coloured tabs mark this month’s appointment folders.')],
    ['benchGreen',7.84,7.56,2.57,1.05,'bench',seat('Sit in the family waiting area')],['plant',11.26,7.6,.86,.82]
  ]);
  return furnish(base,[
    ['optics',.65,.68,3.58,1.63,'prism',toggle('Switch the colour display')],
    ['clinicDesk',7.64,.69,3.31,1.54,'folders',read('Read the appointment card','Vision centre · Please leave your name at reception.')],
    ['chair',.82,4.84,1.39,1.42,'consult-chair',seat('Sit in the consulting room')],
    ['medicalCart',2.71,4.79,1.4,1.17],['plant',10.38,3.46,.89,.84],
    ['lightbox',.72,7.48,3.57,1.63,'viewer',toggle('Switch the light table','back')],
    ['glass',7.19,5.29,.15,2.97],
    ['flatFile',8.08,6.41,3.37,1.26,'drawers',read('Read the labels','A tidy display of sample frames, arranged by colour.')]
  ]);
}

export function venuePlan(base,stop,floor){
  if(stop.kind==='clinic'&&stop.id==='jupiter')return jupiter(base,floor);
  if(stop.kind!=='cafe')return base;
  if(floor===2)return restaurant(base,stop.id);
  if(floor===1)return diningRoom(base,stop.id);
  const tables=shopSeating[stop.id];
  if(!tables)return base;
  const layout=kitchen.slice();
  if(stop.id==='chai')layout[0]=['brewer',.63,.63,2.53,1.55,'chai-boiler',toggle('Switch the chai boiler')];
  return furnish(base,layout.concat(tables));
}

function canopy(c,p,menu){
  const [name,colour]=menu;
  for(const x of [.51,4.42]){
    line(c,p(x,.64),p(x,.64,46),'#302c2a');
    line(c,p(x+.07,.64),p(x+.07,.64,46),'#d0a667');
  }
  for(let j=0;j<9;j++){
    const x=.32+j*.48,a=x+.48;
    const tone=j%2?'#f2dfaf':colour;
    poly(c,[p(x,.32,49),p(a,.32,49),p(a,1.59,45),p(x,1.59,45)],tone);
    poly(c,[p(x,1.59,45),p(a,1.59,45),p(a,1.59,40),p(x+.24,1.59,38),p(x,1.59,40)],tone);
  }
  c.save();c.translate(...p(.92,1.63,45));c.transform(1,.5,0,1,0,0);
  pix(c,0,-6,50,13,'#302c2b');pix(c,1,-5,48,11,colour);
  c.fillStyle='#fff6df';c.font='bold 8px Segoe UI,sans-serif';c.textAlign='center';c.fillText(name,25,3,46);
  c.restore();
}
export function venueLayers(layers,p,scene,state,switches){
  const {time=12,reduced,t=0}=state;
  const open=servingAt(time);
  if(scene.menu){
    layers.push({depth:5.12,draw:c=>canopy(c,p,scene.menu)});
    if(open)layers.push({depth:6.65,draw:c=>drawPerson(c,p(4.56,2.07),{kind:'server',variant:1,fx:0,fy:1,reduced,t})});
    if(switches[scene.id+'/meal']){
      layers.push({depth:17.4,draw(c){
        const [u,v]=p(9.3,7.87,17);
        pix(c,u-8,v-3,16,5,'#e3dfbe');pix(c,u-6,v-4,12,4,'#b55f32');
        pix(c,u-4,v-5,7,2,'#ffd26e');pix(c,u-2,v-6,4,1,'#479258');
        for(let i=0;i<3;i++)pix(c,u+3*Math.sin(i+(reduced?0:t*2)),v-9-i*3,3,2,'#ffeddc88');
      }});
    }
  }else if(scene.id==='cafeUpper'&&open){
    // Both guests have a place on the back sofa. They never block the
    // walking lane or occupy either of the player's usable chairs.
    for(let i=0;i<2;i++){
      const glance=!reduced&&Math.sin(t*.87+i*1.7)>.58;
      const [x,y]=[1.07+i*1.13,1.5];
      layers.push({depth:3.26+i*.07,draw:c=>drawPerson(c,p(x,y,5),{
        kind:'walker',variant:i?4:3,fx:i?-.78:1,fy:glance?.87:.14,seated:true,reduced,t
      })});
    }
    if(state.night>.3)layers.push({depth:5,draw:c=>glow(c,...p(2.87,2.65,14),19,'#e8953845')});
  }else if(scene.id==='cafe'&&open){
    layers.push({depth:12.76,draw:c=>drawPerson(c,p(8.58,4.18),{kind:'server',variant:0,fx:0,fy:1,reduced,t})});
  }
}
