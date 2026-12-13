const inspect=(id,x,y,label,text)=>({id,x,y,label,action:'inspect',text});
const toggle=(id,x,y,label,text,textOff)=>({id,x,y,label,action:'toggle',text,textOff});
const sit=(id,x,y,label)=>({id,x,y,label,action:'sit'});

export const centralInteriors={
  exchange:{
    name:'Westbank Market Hall',street:'Westbank',
    rooms:[
      {
        name:'Covered market',material:'mosaic',accent:'#347e6e',
        goods:[
          ['flowerBuckets',.45,.6,2.37,1.32],['bouquets',3.15,.56,1.88,1.23,'market-stems'],
          ['pantry',8.4,.51,3.58,1.26],['baskets',.65,3.8,1.9,1.25],
          ['breadCase',7.94,4.18,3.88,1.5,'day-bakes'],['floralBench',.65,6.48,3.05,1.52],
          ['stationBench',7.16,8.26,3.38,1.06,'market-seat'],['plant',11.1,8.46,.94,.94]
        ],features:[
          inspect('market-stems',4.1,2.48,'Read the flower tags','A chalk arrow points upstairs. The stall takes orders for the last ferry of the day.'),
          inspect('day-bakes',9.93,6.03,'Check the bread board','Two trays of Hearthline rolls are still warm. A tiny boat is stamped into each crust.'),
          sit('market-seat',8.85,9.85,'Sit by the stalls')
        ]
      },
      {
        name:'Auction store',material:'planks',accent:'#97604a',
        goods:[
          ['flowerCooler',.4,.48,3.29,1.7,'market-cooler'],['seedDrawers',8.1,.66,2.5,1.35],
          ['flowerBuckets',.51,4.32,2.2,1.24],['parcelStack',9.9,3.74,1.64,1.25],
          ['scaleDesk',6.9,5,2.7,1.22,'auction-scale'],['crates',.42,7.51,1.93,1.32],
          ['luggageCart',7.79,7.66,2.84,1.56]
        ],features:[
          toggle('market-cooler',2,2.65,'Switch flower cooler','The cold case glows behind a film of condensation.','The glass goes dark.'),
          toggle('auction-scale',8.24,6.71,'Check the scale','The pointer settles at exactly a pound.','The empty pan swings back to zero.')
        ]
      },
      {
        name:'Florists’ terrace',material:'brick',accent:'#698452',openAir:true,
        goods:[
          ['potting',.6,.53,3.24,1.6],['flowerWire',7.79,.53,3.77,1.34,'ribbon'],
          ['palm',.51,3.97,1.74,1.41],['floralBench',7.38,4.29,3.47,1.5],
          ['flowerBuckets',.59,7.72,2.52,1.29],['bistroTable',9.67,7.22,1.58,1.48],
          ['chair',7.62,7.87,1.4,1.4,'terrace-seat']
        ],features:[
          inspect('ribbon',9.69,2.44,'Read the ribbon samples','Sea green for the morning boat. Gold ribbon for evening deliveries.'),
          sit('terrace-seat',8.33,9.7,'Watch the flower auction')
        ]
      }
    ]
  },
  alder:{
    name:'Alder Court Apartments',
    rooms:[
      {
        name:'Apartment vestibule',material:'mosaic',accent:'#74877a',
        goods:[
          ['letterBank',.53,.57,3.86,1.01],['clinicDesk',7.08,.65,3.5,1.41],
          ['plant',10.47,2.65,.84,.82],['lowMagazines',.55,2.63,1.13,.73],
          ['benchGreen',.6,7.44,2.4,1.05,'lobby-bench'],['palm',7.29,7.19,1.49,1.47],
          ['linenCabinet',9.67,7.48,1.78,1.23]
        ],features:[
          inspect('tenant-labels',2.44,2.18,'Read the mailbox labels','Names written in three different hands sit behind slips of glass. A tiny button below each box rings the corresponding flat.'),
          sit('lobby-bench',1.79,9.03,'Sit by the mailboxes')
        ]
      },
      {
        name:'The caretaker’s flat',material:'planks',accent:'#ab8064',
        goods:[
          ['bed',.5,.45,3.58,3.83],['nightstand',4.21,.67,.8,.8],
          ['kitchen',7.06,.54,1.41,3.24],['couch',9.02,1.2,2.21,1.45,'flat-couch'],
          ['desk',.63,7.65,3.45,1.37],['lowTeaTable',7.1,7.48,1.68,.96],
          ['needleBasket',9.19,7.37,1,.76],['plant',10.64,8.03,.77,.73]
        ],features:[
          inspect('caretaker-diary',2.31,7.0,'Read the maintenance diary','The week is divided into small jobs. Oil the front hinge, check the laundry taps, bring the lemon tree indoors before frost.'),
          sit('flat-couch',10.18,3.19,'Sit in the caretaker’s flat')
        ]
      },
      {
        name:'Shared washhouse',material:'tile',accent:'#7b9e90',
        goods:[
          ['laundryDrum',.58,.62,2.03,1.55,'spin-timer'],['laundryDrum',3.01,.62,1.95,1.54],
          ['washstand',7.24,.63,2.51,1.42],['hamper',10.38,1.06,.86,.77],
          ['linenCabinet',.58,7.56,2.15,1.43],['hamper',3.55,7.5,1.00,.93],
          ['sewingDesk',7.08,7.39,4.22,1.63],['plant',10.37,6.02,.82,.77]
        ],features:[
          toggle('spin-timer',1.6,2.74,'Set the washing timer','A little amber indicator comes on. The folded towel in the drum begins its turn.','The timer clicks back to rest.'),
          inspect('wash-label',8.39,2.69,'Read the washing labels','A strip of oilcloth carries the washing symbols. Wool sits beside a little drawing of a sheep.')
        ]
      },
      {
        name:'Residents’ roof garden',material:'brick',accent:'#86996c',openAir:true,
        goods:[
          ['coldFrame',.57,.63,3.99,1.82,'garden-lights'],['palm',7.25,.69,1.73,1.71],
          ['clayPots',10.08,1.57,1.11,1.11],['flowerBuckets',.58,3.14,1.51,.90],
          ['benchGreen',.65,7.61,2.75,.98,'roof-bench'],['specimens',7.29,7.52,2.45,1.45],
          ['waterTank',10.07,7.16,1.36,1.61]
        ],features:[
          toggle('garden-lights',2.71,3.02,'Light the seedling frame','A warm ribbon of light reveals tomato seedlings in newspaper pots. A label gives the flat number of each grower.','The seedlings are back in the daylight.'),
          sit('roof-bench',1.99,9.1,'Sit in the roof garden')
        ]
      }
    ]
  },
  gazette:{
    name:'The Evening Gazette',
    rooms:[
      {
        name:'Publications hall',material:'mosaic',accent:'#85918c',
        goods:[
          ['newsstand',.62,.62,4.2,1.51],['clinicDesk',7.03,.6,3.85,1.56],
          ['regulator',10.32,2.7,1.02,.99],['rugStool',1.43,3.06,.98,.71],
          ['lowMagazines',.57,7.45,1.12,.78],['chair',2.22,7.49,1.34,1.34,'gazette-seat'],
          ['library',7.11,7.65,4.25,1.13]
        ],features:[
          inspect('front-page',3.45,2.71,'Read the front page','An engraving shows the old swing bridge at low water. The stop-press column records a basket of kittens rescued at the wharf.'),
          sit('gazette-seat',2.91,9.22,'Sit with the evening edition')
        ]
      },
      {
        name:'Editorial room',material:'planks',accent:'#8a9485',
        goods:[
          ['copyDesk',.55,.68,3.94,1.68,'editor-lamp'],['copyDesk',7.05,.65,3.9,1.65],
          ['lowMagazines',.72,3.12,1.12,.81],['regulator',10.27,2.84,1.01,.98],
          ['pigeonholes',.53,7.57,4.27,1.24],['readingTable',7.17,7.4,3.9,1.64],
          ['bookBin',10.23,6.14,1.05,.77]
        ],features:[
          toggle('editor-lamp',2.85,2.91,'Light the copy desk','A green lamp comes on above a half-typed headline. Blue pencil marks show the editor’s proposed cut.','The typist’s keys fall back into shade.'),
          inspect('copy-hooks',2.7,6.96,'Read the assignment slips','A yellow slip asks for the cricket scores. A clipping beneath it marks the arrival of the first canal barge.')
        ]
      },
      {
        name:'Rotary press hall',material:'slate',accent:'#6f8984',
        goods:[
          ['rotaryPress',.53,.63,4.38,2.44,'press-drive'],['newsRolls',7.15,.7,3.73,1.69],
          ['partsBin',10.01,2.84,1.41,.86],['weighMachine',.53,6.13,1.24,.96],
          ['rollerTable',.60,7.69,4.26,1.49],['newsstand',7.18,7.46,3.68,1.54],
          ['crateBins',10.37,6.07,1.04,.91]
        ],features:[
          toggle('press-drive',2.87,3.63,'Engage the press proof drive','The drive lamp glows. Two ruled columns of type appear on a fresh sheet at the delivery rollers.','The proof drive stops. The last sheet rests against the guide.'),
          inspect('paper-reels',8.96,2.98,'Inspect the newsprint rolls','Each reel carries a mill number and a chalk arrow. The packing paper still smells faintly of the river warehouse.')
        ]
      },
      {
        name:'Composing room',material:'planks',accent:'#978b71',
        goods:[
          ['typeCases',.6,.6,4.18,1.56],['bookPress',7.18,.69,3.71,1.57],
          ['campStool',2.2,3.1,.98,.77],['partsBin',9.68,2.95,1.51,.8],
          ['flatFile',.55,7.52,4.03,1.45],['typeCases',7.21,7.52,3.85,1.51],
          ['rugStool',9.8,6.13,.96,.76]
        ],features:[
          inspect('lead-case',3.43,2.86,'Inspect the type case','Shallow wooden compartments hold the letters backwards. The e compartment occupies more than twice the space of q.'),
          inspect('page-form',9.38,2.81,'Read the locked proof','Lines of metal type are held inside a steel frame. In the mirror above it, the headline reads the right way round.')
        ]
      }
    ]
  },
  cinema:{
    name:'Lyric Cinema',
    rooms:[
      {
        name:'Lyric ticket foyer',material:'mosaic',accent:'#9e7767',
        goods:[
          ['ticketBooth',.52,.5,4.45,1.72,'ticket-lamp'],['cakeCase',7.09,.66,2.53,1.57],
          ['vending',9.97,1.96,1.36,1.24],['plant',.79,3.19,.81,.78],
          ['stationBench',.57,7.67,3.15,1.0,'foyer-seat'],['posterRack',7.1,7.59,3.91,1.12],
          ['plant',10.55,6.13,.87,.8]
        ],features:[
          toggle('ticket-lamp',2.72,2.77,'Switch the box office lamp','Amber light picks out two rolls of numbered tickets behind the grille.','The grille reflects the lobby lights.'),
          sit('foyer-seat',2.12,9.17,'Sit in the ticket foyer')
        ]
      },
      {
        name:'Picture auditorium',material:'carpet',accent:'#9c685c',
        goods:[
          ['pictureScreen',.47,.44,4.73,1.04,'screen-show'],['cinemaSeats',7.08,.68,4.26,1.55,'balcony-row'],
          ['cinemaSeats',.54,2.54,4.25,1.50],['cinemaSeats',7.08,2.94,4.20,1.47],
          ['cinemaSeats',.52,6.43,4.24,1.4],['cinemaSeats',7.04,6.39,4.26,1.43],
          ['cinemaSeats',.53,8.30,4.24,1.4],['cinemaSeats',7.07,8.32,4.21,1.39]
        ],features:[
          toggle('screen-show',2.95,1.99,'Play the harbour film','A white beam picks out the harbour, a fishing boat and the lighthouse on the bend.','The last frame slips by. The screen returns to a faint silver sheen.'),
          sit('balcony-row',9.11,2.65,'Sit in the front row')
        ]
      },
      {
        name:'Projection booth',material:'slate',accent:'#798c87',
        goods:[
          ['filmProjector',.57,.67,3.99,1.74,'projector-motor'],['reelCabinet',7.14,.57,3.94,1.27],
          ['campStool',1.08,3.11,1.01,.78],['partsBin',9.49,2.66,1.62,.88],
          ['clockBench',.6,7.37,4.4,1.63],['filmProjector',7.16,7.31,3.76,1.7],
          ['rugStool',9.86,6.09,.95,.73]
        ],features:[
          toggle('projector-motor',3.26,3.01,'Run the projector test reel','The sprocket takes up a loop of leader. A little square of light flickers at the lens.','The take-up reel stops with its white leader uppermost.'),
          inspect('film-cans',9.23,2.39,'Read the reel labels','The cans are marked in running order. A grease-pencil cross marks the newsreel to play before the feature.')
        ]
      },
      {
        name:'Poster & film archive',material:'planks',accent:'#9c8c72',
        goods:[
          ['posterRack',.61,.6,4.05,1.17],['reelCabinet',7.12,.67,4.14,1.13],
          ['flatFile',.62,2.69,3.38,1.37],['clockPedestal',10.23,2.64,1.15,1.05],
          ['readingTable',.61,7.48,3.56,1.58],['archiveRack',7.16,7.67,4.12,1.1],
          ['campStool',10.22,6.10,.97,.8]
        ],features:[
          inspect('film-posters',4.51,2.2,'Look through the posters','A green border surrounds a silent comedy bill. Small pinholes along the top show how many times the poster was rehung.'),
          inspect('programme',2.35,6.89,'Read the opening programme','The pencil sketch on the back shows where the organist once sat. A dried ticket stub is still tucked inside.')
        ]
      }
    ]
  }
};

const special=new Set(['letterBank','newsstand','copyDesk','typeCases','newsRolls','rotaryPress','posterRack','pictureScreen','cinemaSeats','filmProjector','reelCabinet']);
const oak=['#bd996c','#967050','#785844'];
const painted=['#98a798','#6b877b','#526e64'];
const ink=['#8b9286','#555e58','#404d48'];
const brass=['#dfbf80','#b1945e','#837249'];
const coral=['#c47c65','#a05e53','#825147'];
const paper=['#ebddbd','#c8bb9e','#a99f89'];

export function drawCentralFixture(kind,c,item,p,active=false,frame=false){
  if(!special.has(kind))return false;
  const [,x,y,w,d]=item;
  const {iso,pixel,line,poly,patch,face,box,stroke,oval,tabletop,mug,book}=p;
  const pt=(u,v,z)=>iso(x+u*w,y+v*d,z);
  const dot=(u,v,z,dx,dy,ww,hh,col)=>{const a=pt(u,v,z);pixel(c,a[0]+dx,a[1]+dy,ww,hh,col);};
  const bar=(u,v,z,a,b,h,col)=>stroke(c,x+u*w,y+v*d,z,x+a*w,y+b*d,h,col);
  const block=(u,v,uw,vd,z,h,col)=>box(c,x+u*w,y+v*d,uw*w,vd*d,z,h,col);
  const tile=(u,v,uw,vd,z,col)=>patch(c,x+u*w,y+v*d,uw*w,vd*d,z,col);
  const panel=(v,u,a,z,h,col)=>face(c,'y',y+v*d,x+u*w,x+a*w,z,h,col);
  const disc=(u,v,z,r,h,col)=>oval(c,x+u*w,y+v*d,z,r,h,col);
  const art=(v,points,col)=>poly(c,points.map(([u,z])=>pt(u,v,z)),col);
  const reel=(u,v,z,r,holes,angle=0)=>{
    disc(u,v,z,r,r,ink[2]);disc(u,v,z,r-1,r-1,paper[1]);disc(u,v,z,r-2,r-2,painted[0]);
    const [a,b]=pt(u,v,z);
    for(let j=0;j<holes;j++){
      const t=j*2*Math.PI/holes+angle;
      pixel(c,a+Math.cos(t)*(r*.58)-1,b+Math.sin(t)*(r*.58)-1,holes>3?3:2,holes>3?3:2,ink[1]);
    }
    dot(u,v,z,-1,-1,3,3,brass[1]);
  };
  if(kind==='letterBank'){
    block(.04,.17,.92,.59,0,32,oak);block(0,.11,1,.75,31,34,oak);
    for(let row=0;row<3;row++)for(let col=0;col<6;col++){
      const u=.065+col*.146,z=3+row*9.1;
      panel(.77,u,u+.13,z,z+8,painted[2]);panel(.78,u+.009,u+.12,z+1,z+7.6,painted[1]);
      panel(.79,u+.024,u+.105,z+4.4,z+5.5,ink[2]);panel(.8,u+.043,u+.09,z+2,z+3,paper[0]);dot(u+.117,.80,z+2,0,0,1,1,brass[0]);
    }
    return true;
  }
  if(kind==='newsstand'||kind==='posterRack'){
    const poster=kind==='posterRack',h=poster?40:26;
    for(const u of [.05,.92])for(const v of [.16,.82])block(u,v,.035,.06,0,h-2,oak);
    block(.018,.12,.964,.22,6,h,poster?ink:oak);
    for(let k=0;k<3;k++){
      const u=.044+k*.312,front=.355;
      panel(front,u,u+.287,9,h-2,poster?['#b39384','#95b6a4','#d4ad79'][k]:paper[0]);
      panel(front+.01,u+.02,u+.261,h-7,h-5,poster?ink[2]:painted[1]);
      if(poster){
        art(front+.02,[[u+.025,11],[u+.105,h*.67],[u+.142,h*.64],[u+.19,h*.44],[u+.245,h*.6],[u+.269,11]],['#704d5a','#648a79','#986e50'][k]);
        panel(front+.03,u+.06,u+.20,12,13.5,paper[0]);
        dot(u+.214,front+.04,h*.68,-2,-2,4,4,paper[0]);
      }else{
        panel(front+.02,u+.027,u+.135,13,h-10,'#879482');panel(front+.03,u+.04,u+.09,15,17,'#6a756b');
        for(let j=0;j<4;j++)panel(front+.025,u+.16,u+.258-(j%2)*.017,12+j*2,13+j*2,'#918d79');
      }
    }
    if(!poster){
      block(.025,.25,.95,.67,5,8,oak);
      for(let i=0;i<4;i++){
        const u=.057+i*.23;block(u,.38,.20,.42,8,11+i%2,paper);tile(u+.03,.45,.134,.055,11.4+i%2,ink[1]);
        tile(u+.03,.55,.06,.12,11.5+i%2,'#8c998b');
      }
    }
    return true;
  }
  if(kind==='copyDesk'){
    tabletop(c,x,y,w,d,14,oak);block(.14,.32,.43,.42,14,18,ink);
    block(.17,.30,.35,.21,17,22,painted);panel(.52,.17,.51,18,20,ink[2]);
    for(let r=0;r<3;r++)for(let k=0;k<8;k++)dot(.18+k*.043,.54+r*.054,18,-1,0,2,1,paper[1]);
    panel(.455,.22,.5,21,30,paper[0]);for(let i=0;i<4;i++)panel(.462,.24,.42+(i%3)*.024,23+i*1.65,24+i*1.65,'#879387');
    tile(.68,.44,.2,.29,14.2,paper[0]);bar(.69,.54,14.6,.84,.65,14.6,'#6c8b9b');
    disc(.77,.25,15,4,2,brass[1]);bar(.77,.25,15,.77,.25,28,brass[2]);
    disc(.77,.25,28,7,3,active?'#efc478':painted[1]);dot(.77,.25,28,-5,2,10,2,active?'#fff0ad':painted[2]);
    mug(c,x+w*.07,y+d*.55,14,'#aa7664');return true;
  }
  if(kind==='typeCases'){
    tabletop(c,x,y,w,d,14,oak);block(.055,.1,.89,.77,14,16,oak);
    for(let r=0;r<4;r++)for(let i=0;i<10;i++){
      const u=.075+i*.086,v=.145+r*.17;tile(u,v,.071,.135,16.25,'#6c6557');
      for(let j=0;j<2+(i+r)%3;j++)dot(u+.016+j*.013,v+.055,16.4,0,0,2,1,j%2?'#b5ae97':'#858b80');
    }
    bar(.12,.93,14.5,.4,.93,14.5,brass[1]);return true;
  }
  if(kind==='newsRolls'){
    block(.025,.04,.94,.89,0,3,oak);
    for(let i=0;i<3;i++){
      const u=.13+i*.3,v=.53,r=8+(i%2);
      const back=pt(u,v-.24,11),front=pt(u,v+.20,11);
      poly(c,[[back[0]-r,back[1]-2],[back[0]+r,back[1]-2],[front[0]+r,front[1]+3],[front[0]-r,front[1]+3]],paper[1]);
      disc(u,v+.20,11,r,r,paper[2]);disc(u,v+.20,11,r-1,r-1,paper[0]);disc(u,v+.20,11,r-3,r-4,paper[1]);disc(u,v+.20,11,r-4,r-5,paper[0]);
      disc(u,v+.20,11,2,2,oak[1]);dot(u,v+.20,13,3,-3,2,1,ink[1]);
    }
    return true;
  }
  if(kind==='rotaryPress'){
    block(.025,.055,.95,.86,0,5,ink);block(.055,.1,.67,.72,5,11,painted);
    for(const u of [.07,.53]){
      block(u,.13,.10,.58,11,36,painted);block(u-.016,.11,.135,.62,34,38,painted);
    }
    block(.08,.13,.55,.16,27,36,ink);block(.13,.63,.5,.16,16,25,painted);
    for(const z of [17,26,33]){bar(.12,.38,z,.59,.38,z,ink[0]);bar(.12,.40,z,.59,.40,z-1,paper[1]);reel(.61,.46,z,4,3,active&&frame?.8:.2);}
    const p0=pt(.09,.53,25),p1=pt(.51,.53,25),p2=pt(.55,.89,14),p3=pt(.1,.89,14);
    poly(c,[p0,p1,p2,p3],paper[0]);
    for(let i=0;i<(active?5:2);i++){const f=i*.046;bar(.13,.62+f,22-i,.41,.62+f,22-i,'#7a8579');}
    block(.62,.18,.27,.51,7,20,painted);reel(.75,.72,14,8,5,active&&frame?1.4:.2);
    bar(.62,.64,27,.82,.69,16,ink[2]);bar(.61,.65,24,.77,.73,9,ink[2]);dot(.14,.72,33,-1,-1,3,3,active?'#f4ce80':'#9da78b');
    for(const u of [.14,.23,.49])block(u,.3,.031,.06,37,41,brass);
    return true;
  }
  if(kind==='pictureScreen'){
    block(.005,.01,.99,.62,0,6,oak);block(.025,.055,.95,.16,4,48,ink);
    panel(.225,.058,.94,8,45,active?'#b4c4b1':'#d1ccb5');panel(.231,.076,.924,9,44,active?'#aebeb1':'#dfd9c0');
    if(active){
      panel(.24,.076,.924,9,19,'#73918a');
      art(.247,[[.075,18],[.16,21],[.28,22],[.34,25],[.40,25],[.45,21],[.58,19],[.67,18],[.72,16],[.924,17],[.924,13],[.075,13]],'#748a79');
      panel(.255,.305,.331,23,34,'#e7d6af');panel(.256,.302,.335,29,30.5,coral[1]);
      art(.26,[[.289,34],[.318,38],[.349,34]],coral[2]);panel(.259,.307,.332,32.4,34,'#f6d78f');
      const s=frame?.018:0;
      art(.27,[[.51+s,17],[.76+s,17],[.71+s,13],[.58+s,13]],ink[2]);
      art(.27,[[.64+s,18],[.64+s,29],[.56+s,18]],paper[0]);
      bar(.64+s,.27,17,.64+s,.27,30,'#78684f');
      for(let i=0;i<8;i++)panel(.27,.092+i*.104,.135+i*.104,10+(i%3)*1.2,10.8+(i%3)*1.2,'#aab9a3');
    }else{
      panel(.24,.112,.892,10,11,'#d0ccb6');panel(.24,.117,.13,13,42,'#e7e0c5');
    }
    for(const u of [.015,.935])for(let k=0;k<3;k++)panel(.33,u+.016*k,u+.016*k+.018,6,47,[coral[2],coral[1],coral[0]][k]);
    block(.008,.048,.983,.31,45,49,mahoganyPalette);return true;
  }
  if(kind==='cinemaSeats'){
    const count=Math.max(2,Math.floor(w/.89));
    for(let i=0;i<count;i++){
      const u=.025+i*.95/count,ww=.88/count;
      block(u+.04,.3,ww-.06,.42,0,4,ink);block(u,.23,ww,.55,4,9,coral);
      block(u,.68,ww,.13,8,19,coral);panel(.817,u+.014,u+ww-.013,10,17,'#b97663');
      for(const side of [u-.004,u+ww-.02]){block(side,.22,.023,.53,9,11,oak);block(side,.24,.02,.06,4,10,ink);}
      dot(u+ww*.47,.824,16,0,0,2,1,brass[0]);
    }
    return true;
  }
  if(kind==='filmProjector'){
    block(.17,.15,.60,.62,0,4,ink);block(.28,.24,.23,.43,4,18,painted);
    block(.22,.20,.44,.49,17,29,ink);block(.59,.33,.21,.24,19,26,painted);
    bar(.32,.45,26,.29,.44,38,ink[2]);bar(.52,.45,27,.65,.43,37,ink[2]);
    reel(.29,.48,39,8,5,active&&frame?1.1:.1);reel(.65,.46,38,7,5,active&&frame?.9:.2);
    bar(.30,.57,31,.4,.65,21,oak[2]);bar(.40,.64,21,.64,.56,32,oak[2]);
    block(.78,.35,.075,.19,19,25,brass);dot(.852,.49,22,-1,-2,3,4,active?'#fff4be':'#a0b6a5');
    disc(.37,.69,22,3,3,brass[1]);dot(.50,.70,20,0,-1,2,2,active?'#edc77f':ink[0]);
    return true;
  }
  // Vented sleeves protect the metal reel cans. Brass pulls stay visible between coils.
  block(.024,.11,.94,.58,0,36,painted);block(.005,.06,.98,.72,34,37,painted);
  for(let j=0;j<3;j++){
    const z=3+j*10;
    panel(.70,.05,.939,z,z+9,ink[2]);
    for(let i=0;i<4;i++){
      const u=.146+i*.217;disc(u,.717,z+4,5,4,ink[0]);disc(u,.72,z+4,4,3,paper[1]);disc(u,.723,z+4,2,2,painted[1]);dot(u,.73,z+5,-1,0,3,1,brass[0]);
    }
    block(.025,.16,.94,.60,z+8,z+10,painted);
  }
  return true;
}

const mahoganyPalette=['#ad8060','#805747','#65473c'];

