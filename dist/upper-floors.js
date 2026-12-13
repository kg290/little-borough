const inspect=(id,x,y,label,text)=>({id,x,y,label,action:'inspect',text});
const toggle=(id,x,y,label,text,textOff)=>({id,x,y,label,action:'toggle',text,textOff});
const sit=(id,x,y,label)=>({id,x,y,label,action:'sit'});

function stair(area,x,y,w,d,up,target,label) {
  return {
    area,x,y,w,d,kind:up?'stairFlight':'stairWell',
    feature:{
      id:up?'stairs-up':'stairs-down',x:x-.53,y:y+d*.55,label,action:'stairs',
      target,targetPortal:up?'stairs-down':'stairs-up'
    }
  };
}

export const upperFloors={
  postUpper:{
    base:'post',name:'Borough Post · Archives & Records',
    lowerStair:stair(1,7.03,2.27,2.49,1.68,true,'postUpper','Climb to Archives & Records'),
    upperStair:stair(0,7.0,2.37,3.63,1.53,false,'post','Descend to the sorting floor'),
    rooms:[
      {
        name:'Records enquiry room',material:'mosaic',accent:'#829380',
        goods:[
          ['postalGrille',.58,.52,4.45,1.19],['library',7.35,.52,3.88,1.02],
          ['lowMagazines',.55,2.87,1.1,.75],['pigeonholes',.57,7.66,3.94,1.17],
          ['chair',7.43,7.45,1.32,1.37,'records-reader'],['stampTable',9.16,7.45,2.17,1.44]
        ],
        features:[
          inspect('reading-pass',2.88,2.28,'Read the records request slip','The slip asks for an address, a delivery round and a date. A brass clip reserves a place in the red-bound volumes.'),
          sit('records-reader',8.07,9.26,'Sit at the enquiry table')
        ]
      },
      {
        name:'Survey map registry',material:'planks',accent:'#a19a72',
        goods:[
          ['flatFile',.52,.56,3.96,1.48],['chartTable',7.13,.68,3.99,1.66],
          ['mapStand',3.49,2.76,1.33,1.11],['shipModel',.66,7.6,2.77,1.19],
          ['flatFile',7.05,7.39,3.94,1.49],['campStool',10.43,6.3,1,.79],
          ['partsBin',3.71,7.45,1.45,.82]
        ],
        features:[
          inspect('survey-drawer',2.5,2.64,'Open the index of street surveys','Vellum sheets are separated by thin blue tissue. One shows the towpath before the glasshouses were built.'),
          inspect('boundary-map',8.98,2.9,'Follow the old street boundary','The violet line wiggles around a building that is gone. A later hand has pencilled in the present pavement.')
        ]
      },
      {
        name:'Paper conservation',material:'tile',accent:'#77958c',
        goods:[
          ['bookPress',.55,.76,3.44,1.62],['washstand',7.17,.70,2.18,1.31],
          ['linenCabinet',9.76,1.49,1.65,1.21],['rugStool',1.59,3.12,1,.75],
          ['lightDesk',.65,7.43,3.98,1.46,'archive-light'],['flatFile',7.27,7.61,3.96,1.46],
          ['lowMagazines',9.88,6.18,1.03,.77]
        ],
        features:[
          toggle('archive-light',2.69,6.86,'Light the tracing table','The green baize gives way to light. A faint posthorn watermark appears beneath the repaired paper.','The glass cools to slate blue and the watermark fades.'),
          inspect('pressed-spine',3.29,2.95,'Read the binding ticket','New linen hinges are drying between felt and blotting paper. A dated ticket requests an overnight press.')
        ]
      },
      {
        name:'Bound records stacks',material:'carpet',accent:'#77877a',
        goods:[
          ['archiveRack',.48,.55,4.4,1.1],['archiveRack',7.08,.58,4.25,1.11],
          ['archiveRack',1.53,2.79,3.26,1.09],['regulator',10.22,2.63,1.01,1.12],
          ['archiveRack',.52,7.65,4.18,1.14],['readingTable',7.35,7.41,3.73,1.52],
          ['bookBin',7.47,6.03,.97,.73]
        ],
        features:[
          inspect('red-volumes',3.04,2.25,'Read the volume spines','Gold dates run down the red cloth spines. The volume for the flood year is a different shade and twice as thick.'),
          inspect('stack-book',9.24,6.86,'Inspect the delivery register','The register opens flat on a cloth cradle. The clerk entered the last bag by its weight and the minute of its arrival.')
        ]
      }
    ]
  },
  cafeUpper:{
    base:'cafe',name:'Juniper Café · Upper Rooms',
    lowerStair:stair(1,7.04,2.74,2.37,1.4,true,'cafeUpper','Climb to the upstairs lounge'),
    upperStair:stair(0,7.1,2.38,3.55,1.51,false,'cafe','Descend to the garden dining room'),
    rooms:[
      {
        name:'Upstairs dining lounge',material:'carpet',accent:'#a97765',
        goods:[
          ['couch',.55,.62,2.43,1.5],['bistroTable',3.46,1.32,1.38,1.3],
          ['cupBoard',7.42,.56,3.58,.93],['plant',.72,3.03,.83,.79],
          ['chair',.75,7.35,1.35,1.44,'velvet-chair'],['bistroTable',2.75,7.46,1.45,1.32],
          ['coffeeBar',7.06,7.49,4.29,1.43]
        ],
        features:[
          sit('velvet-chair',1.41,9.23,'Sit in the velvet chair'),
          inspect('luncheon-list',8.97,6.9,'Read the upstairs lunch card','On the small handwritten card, the cook has crossed out leek tart and added the last two slices of pear pie.')
        ]
      },
      {
        name:'Tea conservatory',material:'greenhouse',accent:'#809a78',
        goods:[
          ['palm',.53,.67,1.73,1.65],['bistroTable',3.21,1.15,1.38,1.28],
          ['orchids',7.07,.65,3.99,1.41],['plant',10.07,2.67,.86,.83],
          ['coffeeBar',.51,7.52,4.33,1.33],['benchGreen',7.33,7.58,2.32,.95,'tea-seat'],
          ['clayPots',10.14,7.03,1.17,1.08]
        ],
        features:[
          inspect('tea-flights',2.83,6.91,'Read the tea labels','Four ceramic jars hold mint tips, lemon verbena, black tea and dried orange peel. Their paper labels are tied with green thread.'),
          sit('tea-seat',8.45,9.03,'Sit by the tea plants')
        ]
      },
      {
        name:'Roof terrace',material:'brick',accent:'#9b8065',openAir:true,
        goods:[
          ['pergolaBench',.55,.63,4.2,1.64,'terrace-lanterns'],['parasols',7.26,.87,2.22,1.78],
          ['palm',10.17,2.14,1.27,1.46],['flowerBuckets',.54,3.13,1.61,.82],
          ['parasols',.74,7.26,2.37,1.92],['benchGreen',3.32,7.64,1.64,.85,'terrace-seat'],
          ['orchids',7.18,7.53,4.13,1.39]
        ],
        features:[
          toggle('terrace-lanterns',2.85,2.91,'Switch the terrace lanterns','Small amber lamps come on between the posts. The vines throw tiny shadows on the bench.','The unlit glass bulbs sway over the bench.'),
          sit('terrace-seat',4.09,9.12,'Sit beneath the parasol')
        ]
      },
      {
        name:'Music supper room',material:'planks',accent:'#957c7c',
        goods:[
          ['uprightPiano',.56,.59,3.75,1.45,'piano-lamps'],['rugStool',1.85,2.78,1.26,.75],
          ['cupBoard',7.29,.57,3.89,1.08],['longClock',10.15,2.76,1.08,1.03],
          ['bistroTable',.67,7.55,1.43,1.28],['chair',2.61,7.53,1.31,1.36,'supper-seat'],
          ['bistroTable',7.21,7.55,1.43,1.26],['benchGreen',9.13,7.85,2.17,.88]
        ],
        features:[
          toggle('piano-lamps',3.57,2.67,'Light the piano sconces','The two little brass lamps illuminate a handwritten waltz and the polished tops of the keys.','The music page settles back into the soft light of the room.'),
          sit('supper-seat',3.23,9.23,'Sit beside the piano')
        ]
      }
    ]
  }
};

// Stair flights and floor openings share a handrail profile and brass nosings, so both landings are recognizable.
const supported=new Set(['stairFlight','stairWell','lightDesk','archiveRack','pergolaBench','parasols','uprightPiano']);
const wood=['#ba916a','#89644b','#6b503f'];
const mahogany=['#a47c5d','#795041','#5f4238'];
const brass=['#dcc088','#b08f57','#806d48'];
const metal=['#a6b3a2','#758b7c','#566f64'];

export function drawUpperFixture(kind,c,item,p,active=false){
  if(!supported.has(kind))return false;
  const [,x,y,w,d]=item;
  const {iso,line,poly,box,face,stroke,patch,pixel,oval,tabletop,book}=p;
  const pt=(u,v,z)=>iso(x+w*u,y+d*v,z);
  const bar=(u,v,z,a,b,h,col)=>stroke(c,x+u*w,y+v*d,z,x+a*w,y+b*d,h,col);
  const block=(u,v,ww,dd,z,top,pal)=>box(c,x+u*w,y+v*d,ww*w,dd*d,z,top,pal);
  const tile=(u,v,ww,dd,z,col)=>patch(c,x+u*w,y+v*d,ww*w,dd*d,z,col);
  const board=(v,a,b,l,h,col)=>face(c,'y',y+v*d,x+w*a,x+w*b,l,h,col);
  const dot=(u,v,z,dx,dy,ww,hh,col)=>{const [a,b]=pt(u,v,z);pixel(c,a+dx,b+dy,ww,hh,col);};
  const disc=(u,v,z,r,h,col)=>oval(c,x+u*w,y+v*d,z,r,h,col);
  if(kind==='stairFlight'){
    const steps=10;
    for(let k=0;k<steps;k++){
      const t=k/steps,h=3+k*3.5;
      block(t,.035,1/steps+.008,.93,0,h,wood);tile(t+.005,.045,.018,.91,h+.15,'#d7bc8e');
      board(.97,t+.02,t+.09,1,h-1,k%2?'#947252':'#9b7553');
    }
    for(const v of [.03,.97]){
      for(const u of [.02,.32,.62,.98]){
        const base=3+Math.floor(u*9.99)*3.5;
        block(u,v-.01,.021,.027,base,base+13,mahogany);dot(u,v,base+13,-1,-1,3,2,brass[0]);
      }
      bar(.015,v,15,.987,v,48,mahogany[2]);bar(.015,v,16,.987,v,49,wood[0]);
      bar(.03,v,9,.968,v,42,wood[1]);
    }
    return true;
  }
  if(kind==='stairWell'){
    block(0,0,1,1,.2,2,mahogany);tile(.025,.04,.95,.91,2.2,'#49463c');
    for(let k=0;k<9;k++){
      const t=.035+k*.103,offset=k*.026;
      tile(t,.07+offset,.094,.83-offset*1.7,2.3,['#c3ab80','#ab916f','#968169','#857361','#776953','#6a604f','#655a4e','#5e554a','#564e45'][k]);
      bar(t,.08+offset,2.5,t,.91-offset,2.5,k<5?'#bda57c':'#827762');
    }
    for(const v of [.015,.965]){
      for(const u of [.07,.36,.68,.975])block(u,v,.025,.03,2,15,mahogany);
      block(.04,v-.005,.96,.038,15,17,wood);bar(.04,v,9,.99,v,9,brass[1]);
    }
    block(.966,0,.034,.995,15,17,wood);bar(.986,.04,9,.986,.97,9,brass[1]);
    return true;
  }
  if(kind==='archiveRack'){
    block(.02,.035,.96,.16,0,39,mahogany);
    for(const u of [.01,.49,.96])block(u,.03,.026,.92,1,39,wood);
    for(let r=0;r<3;r++){
      const z=2+r*12;
      block(.015,.04,.97,.89,z,z+2,wood);
      for(let i=0;i<15;i++){
        const u=.04+i*.062,h=7+(i%3);
        const cloth=[['#968771','#6b7561','#546452'],['#b88973','#995e51','#7e5649'],['#909984','#687c73','#536b63'],['#ac9879','#9b7e5c','#80694f']][(i+r*5)%4];
        block(u,.29,.054,.52,z+2,z+2+h,cloth);board(.818,u+.005,u+.048,z+h-1,z+h,brass[0]);
        if((i+r)%3===0)board(.82,u+.008,u+.043,z+4,z+6,'#d8c8a9');
      }
    }
    block(-.009,.001,1.015,.99,38,41,wood);
    board(1.0,.40,.61,37,41,'#746147');board(1.005,.425,.585,38,40,'#dfcc9e');
    return true;
  }
  if(kind==='lightDesk'){
    tabletop(c,x,y,w,d,14,wood);block(.05,.10,.85,.71,14,16,metal);
    tile(.075,.15,.79,.60,16.2,active?'#f2dfac':'#8aa79c');
    tile(.21,.25,.46,.39,16.5,active?'#fff1c8':'#c8c8a8');
    for(let i=0;i<6;i++){bar(.25,.30+i*.047,16.7,.36+i%2*.09,.30+i*.047,16.7,active?'#b8a77d':'#9aa18a');}
    for(const u of [.24,.61])for(const v of [.27,.59])dot(u,v,17,-1,0,3,1,brass[2]);
    if(active)for(let i=0;i<9;i++){
      const t=i*Math.PI/4.5;dot(.52,.46,16.8,Math.round(Math.cos(t)*4),Math.round(Math.sin(t)*2),1,1,'#c9b781');
    }
    bar(.83,.82,15,.94,.82,15,brass[1]);block(.91,.16,.048,.17,14,18,metal);
    return true;
  }
  if(kind==='pergolaBench'){
    for(const u of [.07,.92])for(const v of [.19,.80])block(u,v,.04,.09,0,7,mahogany);
    for(let j=0;j<4;j++)block(.04,.28+j*.13,.93,.09,7,9,wood);
    for(const u of [.04,.945])block(u,.23,.04,.12,0,39,mahogany);
    for(let j=0;j<3;j++)block(.04,.23,.94,.11,10+j*3,12+j*3,wood);
    block(.01,.14,.99,.25,37,40,wood);for(let i=0;i<8;i++)block(.025+i*.131,.035,.03,.53,39,41,wood);
    for(let i=0;i<28;i++){
      const u=.02+((i*13)%27)*.036,v=.10+((i*7)%13)*.023,z=39-(i%4)*2.1;
      dot(u,v,z,-2,-1,5,3,['#66865d','#7d955d','#a0a86b','#587b55'][i%4]);
      if(i%4===0)dot(u,v,z,-1,1,2,3,'#a48caa');
    }
    const wire=[];for(let i=0;i<=8;i++)wire.push(pt(.07+i*.11,.42,35-4*Math.sin(i*Math.PI/8)));
    for(let i=1;i<9;i++){
      line(c,wire[i-1],wire[i],'#555e4c');
      if(i%2===0){const [a,b]=wire[i];pixel(c,a-1,b+1,2,2,brass[2]);pixel(c,a-2,b+3,4,3,active?'#f8d485':'#b2ad87');pixel(c,a-1,b+4,2,2,active?'#fff2b6':'#cec7a0');}
    }
    return true;
  }
  if(kind==='parasols'){
    disc(.5,.55,1,7,3,metal[2]);block(.48,.51,.032,.045,0,42,brass);
    disc(.5,.55,11,15,7,wood[1]);disc(.5,.55,13,15,7,wood[0]);dot(.36,.56,14,0,-4,4,4,'#fbdeb0');
    for(const u of [.12,.87]){block(u,.38,.08,.31,0,6,wood);block(u,.36,.075,.06,5,13,metal);}
    const peak=pt(.5,.55,48),[mx,my]=pt(.5,.55,38),rim=[];
    for(let i=0;i<8;i++){const a=Math.PI*i/4;rim.push([mx+Math.round(26*Math.cos(a)),my+Math.round(13*Math.sin(a))]);}
    const fabric=['#dbab73','#f0d7a2','#d69c62','#f6dba2','#d79762','#f6dba6','#ddaa74','#ead4a2'];
    for(let i=0;i<8;i++){const j=(i+1)%8;poly(c,[peak,rim[i],rim[j]],fabric[i]);line(c,peak,rim[i],i%2?'#ead1a1':'#c58a5d');}
    for(let i=0;i<4;i++){line(c,rim[i],rim[i+1],i%2?'#c3a575':'#b27d52');}
    pixel(c,peak[0]-1,peak[1]-2,3,3,brass[0]);return true;
  }
  block(.015,.10,.97,.63,0,31,mahogany);block(.025,.15,.94,.63,28,33,wood);
  block(.045,.63,.90,.28,12,16,mahogany);tile(.07,.65,.85,.22,16.3,'#f2e4c4');
  for(let i=0;i<26;i++){
    const u=.075+i*.032;bar(u,.67,16.6,u,.87,16.6,'#b8a88d');
    if(i%7!==2&&i%7!==6)tile(u+.016,.65,.014,.13,16.9,'#524b41');
  }
  for(const u of [.04,.92])block(u,.74,.04,.13,0,14,mahogany);
  board(.74,.12,.88,18,27,'#886449');board(.745,.16,.84,19,26,mahogany[1]);
  for(const u of [.15,.84]){
    block(u,.35,.028,.05,33,39,brass);disc(u,.38,39,4,3,active?'#ffdf90':'#abb09a');disc(u,.38,41,3,2,active?'#f1c077':'#99a78c');
  }
  book(c,x+w*.35,y+d*.40,33,w*.25,d*.34,'#9b6d55',true);
  for(const u of [.44,.51,.58])block(u,.68,.032,.19,1,2,brass);
  return true;
}

