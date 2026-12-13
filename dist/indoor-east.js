// Each wing is authored on a local 12 × 10 tile floor. The straight aisles join adjoining wings.
const inspect = (id,x,y,label,text) => ({id,x,y,label,action:'inspect',text});
const toggle = (id,x,y,label,text,textOff) => ({id,x,y,label,action:'toggle',text,textOff});
const sit = (id,x,y,label) => ({id,x,y,label,action:'sit'});

export const eastWings = {
  station: [
    {
      name:'Left luggage',material:'mosaic',accent:'#9f7156',
      goods:[
        ['pigeonholes',.4,.4,4.2,1.12],['luggage',.65,2.55,2.08,1.05],
        ['weighMachine',7.35,.73,1.3,1.1],['luggageCart',9.1,1.45,2.35,1.25],
        ['postalGrille',.45,7.48,4.3,1.2],['parcelStack',7.25,6.65,1.48,1.2],
        ['luggage',9.55,7.63,1.8,1.36]
      ],
      features:[
        inspect('claim-check',2.5,2.13,'Read the claim tickets','Two halves of a yellow ticket fit together at a ragged edge. The same number appears on a wicker hamper.'),
        inspect('leather-trunk',9.88,7.0,'Read the trunk initials','Three brass letters spell I.V.O. A luggage strap runs over old chalk marks from a different station.')
      ]
    },
    {
      name:'Signal box',material:'planks',accent:'#a76853',
      goods:[
        ['leverFrame',.45,.67,4.25,1.4,'shunt-lever'],['regulator',7.03,.57,1.05,1.0],
        ['departures',8.45,.55,3.15,1.05],['rugStool',1.68,3.04,.98,.7],
        ['clinicDesk',.65,7.32,3.65,1.5],['stationBench',7.12,7.66,2.93,1.0,'signal-seat'],
        ['luggage',10.46,6.63,1.07,1.05]
      ],
      features:[
        toggle('shunt-lever',3.25,2.67,'Work the demonstration lever','The red handle settles forward. A pale strip traces the short siding on the track diagram.','The handle returns to its catch. The siding strip goes dark.'),
        sit('signal-seat',8.47,9.1,'Sit in the signal box')
      ]
    },
    {
      name:'Parcel platform',material:'slate',accent:'#638a80',
      goods:[
        ['rollerTable',.57,.68,4.1,1.43],['parcelStack',.55,2.78,1.84,1.13],
        ['mailSacks',7.02,.7,1.48,2.35],['pigeonholes',9.05,.48,2.42,1.23],
        ['luggageCart',1.0,7.28,3.3,1.44],['luggage',7.13,6.56,1.65,1.2],
        ['weighMachine',9.87,7.73,1.4,1.1]
      ],
      features:[
        inspect('platform-rollers',3.12,2.72,'Inspect the parcel rollers','The rollers have worn silver where crates cross. A folded wedge keeps the last box from rolling off.'),
        inspect('platform-cart',2.5,6.65,'Read the cart plate','The maker stamped Eastbank 04 into the brass handle. Three spare straps hang beneath the bed.')
      ]
    }
  ],
  greenhouse: [
    {
      name:'Fern court',material:'brick',accent:'#77965c',
      goods:[
        ['palm',.68,.55,1.78,1.75],['ferns',3.18,.71,1.5,2.25],
        ['specimens',7.3,.65,2.2,1.35],['palm',10.04,2.05,1.29,1.5],
        ['ferns',.43,6.8,1.57,2.5],['benchGreen',2.73,7.93,2.03,.87,'fern-seat'],
        ['orchids',8.0,7.37,3.18,1.45],['clayPots',10.08,6.05,.95,.85]
      ],
      features:[
        inspect('fern-spores',4.33,3.5,'Look beneath the fronds','The shaded underside of each frond carries two rows of copper-brown dots. A fallen one is kept under a glass weight.'),
        sit('fern-seat',3.7,9.26,'Sit in the fern court')
      ]
    },
    {
      name:'Propagation house',material:'greenhouse',accent:'#6d9b88',
      goods:[
        ['coldFrame',.5,.64,3.95,1.73,'prop-lights'],['clayPots',.53,3.13,1.35,1.14],
        ['potting',7.05,.55,4.28,1.55,'potting-mix'],['flowerBuckets',9.69,2.93,1.62,1.1],
        ['specimens',.84,7.1,2.66,1.46],['seedShelves',7.1,7.3,2.58,1.62],
        ['waterTank',10.3,7.05,1.18,1.56]
      ],
      features:[
        toggle('prop-lights',2.51,2.98,'Switch the propagation lamps','Amber light falls across two rows of seedlings under the hinged glass.','The seed leaves catch the green daylight again.'),
        inspect('potting-mix',8.57,2.67,'Read the potting notes','Three scoops of leaf mould, one of grit. The pencilled recipe is fixed to the bench with an empty seed packet.')
      ]
    },
    {
      name:'Plant records room',material:'tile',accent:'#82917a',
      goods:[
        ['seedDrawers',.45,.63,1.65,2.5,'herbarium'],['specimens',3.09,.72,2.33,1.37],
        ['readingTable',7.64,.65,3.52,1.72,'glasshouse-plan'],['plant',10.55,2.87,1.02,.84],
        ['library',.53,7.57,3.45,1.13],['herbariumPress',6.61,6.8,1.76,1.4],
        ['fernCase',9.65,7.72,1.5,1.13]
      ],
      features:[
        inspect('herbarium',1.72,3.68,'Inspect the herbarium index','A brass tab points to drawer G. Glassine sleeves hold pressed leaves beside their accession numbers.'),
        inspect('glasshouse-plan',8.6,2.92,'Read the planting plan','A green wash marks the humid beds. Someone has added the fern court in a softer pencil.')
      ]
    }
  ],
  chandlery: [
    {
      name:'Rigging store',material:'planks',accent:'#64898c',
      goods:[
        ['ropeRack',.42,.6,4.25,1.2],['ropeCoils',.53,2.42,1.48,1.57],
        ['signalFlags',7.13,.55,2.51,1.35],['fenders',9.74,2.13,1.69,1.28],
        ['ropeRack',.52,7.63,3.9,1.18],['ropeCoils',7.16,6.58,1.55,2.08],
        ['lanternBench',9.15,7.66,2.38,1.15]
      ],
      features:[
        inspect('rigging-splice',2.24,2.27,'Study the sample splices','Three ends hang at hand height. One has a neat eye, one ends in a crown and one has been opened to show the strands.'),
        inspect('rigging-markers',8.18,2.52,'Inspect the signal flags','Each flag has a wooden toggle at one end and a short loop at the other. The last is rolled inside out to dry.')
      ]
    },
    {
      name:'Sail loft',material:'planks',accent:'#a87d58',
      goods:[
        ['sailMachine',.62,.62,3.95,1.72,'treadle'],['flowerWire',7.04,.56,3.27,1.15],
        ['ropeCoils',10.25,2.42,1.2,1.55],['campStool',2.09,3.1,1,.77],
        ['sailLoft',.6,7.47,4.17,1.35],['fenders',7.05,7.12,1.74,1.37],
        ['parcelStack',10.32,7.73,1.12,1.12]
      ],
      features:[
        toggle('treadle',3.63,2.97,'Try the treadle wheel','The belt takes up the slack. A short run of cream stitches joins the two canvas samples.','The iron wheel settles. The stitch line ends at the chalk mark.'),
        inspect('sail-pattern',2.75,6.88,'Inspect the sail pattern','Dark basting stitches follow a curving chalk line. A leather sailmaker’s palm lies against the hem.')
      ]
    },
    {
      name:'Chart office',material:'carpet',accent:'#658a85',
      goods:[
        ['chartTable',.62,.7,3.65,1.7],['regulator',7.12,.65,1.09,.94],
        ['shipModel',8.72,1.4,2.65,1.32],['mapStand',.82,3.03,1.34,.99],
        ['seedDrawers',.52,6.67,1.52,2.6],['chair',3.12,7.39,1.35,1.37,'chart-seat'],
        ['library',7.18,7.65,4.15,1.05]
      ],
      features:[
        inspect('soundings',2.6,2.91,'Read the sounding chart','Close-set numbers follow the outside of the bend. A red pencil line marks the last depth survey.'),
        sit('chart-seat',3.81,9.23,'Sit beside the chart drawers')
      ]
    }
  ],
  clockmaker: [
    {
      name:'Regulator gallery',material:'carpet',accent:'#97724c',
      goods:[
        ['longClock',.53,.61,1.26,1.07],['regulator',2.28,.57,1.1,1.04],['longClock',3.95,.57,1.06,1.05],
        ['clockStack',7.15,.66,2.3,1.11],['regulator',10.18,.59,1.1,1.12],
        ['gearCase',.62,7.57,3.9,1.28],['benchGreen',7.33,7.61,2.6,.91,'gallery-seat'],
        ['clockPedestal',10.29,7.13,1.13,1.17]
      ],
      features:[
        inspect('gallery-clocks',3.06,2.32,'Compare the regulators','The three second hands agree. Their pendulums move through different arcs, so the room sounds like soft triplets.'),
        sit('gallery-seat',8.5,9.04,'Sit opposite the regulators')
      ]
    },
    {
      name:'Wheel-cutting shop',material:'slate',accent:'#88754f',
      goods:[
        ['gearLathe',.53,.74,4.08,1.53,'index-wheel'],['springs',7.13,.62,1.4,2.34],
        ['viseCart',9.25,1.52,1.6,1.1],['campStool',2.75,3.07,.95,.77],
        ['clockBench',.52,7.36,4.48,1.58],['gearCase',7.31,7.47,3.77,1.25],
        ['partsBin',9.72,6.13,1.61,.78]
      ],
      features:[
        toggle('index-wheel',1.66,2.92,'Turn the dividing index','The brass wheel moves to the next hole. A white mark comes level with the steel pin.','The pin returns to the pencilled starting mark.'),
        inspect('wheel-blanks',9.27,6.97,'Inspect the wheel blanks','A row of brass discs grows smaller from left to right. The first has teeth and the last is thinner than a coin.')
      ]
    },
    {
      name:'Repair archive',material:'planks',accent:'#a08768',
      goods:[
        ['pigeonholes',.48,.62,4.5,1.18],['clinicDesk',7.24,.65,3.72,1.56],
        ['regulator',10.46,2.75,.99,1.05],['partsBin',.73,2.89,1.67,.81],
        ['clockStack',.55,7.55,2.39,1.09],['library',7.26,7.65,4.0,1.05],
        ['rugStool',3.52,7.31,.99,.78]
      ],
      features:[
        inspect('archive-cards',2.68,2.35,'Read the repair cards','A watch case is traced in pencil on each card. The fitted replacement parts are listed beside the outline.'),
        inspect('archive-ledger',9.15,2.76,'Read the oldest ledger','The first entry records a dial repaired after a flood. A narrow strip of blue silk still marks the page.')
      ]
    }
  ],
  cafe: [
    {
      name:'Garden dining room',material:'mosaic',accent:'#8b9c72',
      goods:[
        ['bistroTable',2.25,.75,1.4,1.25],['chair',.58,1.0,1.24,1.29,'garden-diner'],
        ['palm',7.1,.68,1.62,1.6],['bistroTable',9.79,2.09,1.42,1.22],
        ['benchGreen',.63,7.67,2.4,.92,'banquette'],['bistroTable',3.43,7.42,1.4,1.24],
        ['orchids',7.28,7.59,3.98,1.39],['pastryStand',10.39,6.16,1.05,.8]
      ],
      features:[
        sit('garden-diner',1.17,2.93,'Sit at the garden table'),
        inspect('garden-placecard',4.1,2.14,'Read the place card','A pressed sprig sits under the little glass clip. The afternoon table can be shared.')
      ]
    },
    {
      name:'Coffee roastery',material:'brick',accent:'#a96c50',
      goods:[
        ['drumRoaster',.52,.57,3.92,1.9,'roast-light'],['flourSacks',7.19,.62,1.55,1.48],
        ['flourSacks',9.57,1.53,1.61,1.45],['weighMachine',2.37,3.0,1.28,1.04],
        ['sortingTable',.63,7.4,4.04,1.63],['cupBoard',7.02,7.7,2.95,.99],
        ['ropeCoils',10.35,7.05,1.04,1.62]
      ],
      features:[
        toggle('roast-light',4.15,3.01,'Light the roaster sight glass','A lamp picks out coffee beans tumbling behind the small round window.','The sight glass turns dark copper.'),
        inspect('coffee-lots',8.03,2.58,'Read the coffee sack tags','One tag records the harvest in green ink. A cloth patch covers the corner that rubbed on the journey.')
      ]
    },
    {
      name:'Pastry kitchen',material:'tile',accent:'#ad9777',
      goods:[
        ['oven',.48,.62,3.4,2.35],['pantry',7.15,.6,4.3,1.05],
        ['proofRack',8.92,2.67,1.86,1.1],['flourSacks',.55,6.2,1.42,1.32],
        ['doughBench',1.01,8.02,3.61,1.36],['washstand',7.16,7.72,2.23,1.31],
        ['breadTray',10.28,7.18,1.12,1.04]
      ],
      features:[
        inspect('kitchen-trays',9.88,4.01,'Inspect the cooling trays','Thin slices of poached pear cool on a rack. Each will fit on one square of folded pastry.'),
        inspect('kitchen-sink',8.21,7.06,'Inspect the pastry sink','A spiral whisk hangs above a porcelain jug. A smear of plum syrup is dissolving at the edge of the bowl.')
      ]
    }
  ],
  post: [
    {
      name:'Sorting floor',material:'planks',accent:'#758e76',
      goods:[
        ['pigeonholes',.49,.51,4.59,1.17],['pigeonholes',7.02,.56,4.39,1.16],
        ['mailSacks',.66,2.4,1.05,1.53],['parcelStack',9.94,2.64,1.43,1.13],
        ['rollerTable',.54,7.42,4.23,1.49,'roller-stop'],['sortingTable',7.11,7.32,4.08,1.62],
        ['mailSacks',7.03,6.07,1.26,.94]
      ],
      features:[
        toggle('roller-stop',3.1,6.93,'Raise the parcel stop','The little red arm stands up between two rollers and holds the next parcel in place.','The arm drops below the rollers.'),
        inspect('sort-bays',10.55,2.14,'Read the sorting bays','Black arrows point to the wharf and clinic rounds. Crossed-out labels tell you which streets changed their names.')
      ]
    },
    {
      name:'Dispatch dock',material:'slate',accent:'#667f83',
      goods:[
        ['luggageCart',.55,.76,3.33,1.45],['mailSacks',7.09,.63,1.62,2.34],
        ['parcelStack',9.72,.72,1.73,1.22],['weighMachine',3.36,2.81,1.21,1.04],
        ['parcelStack',.57,7.52,1.96,1.32],['luggageCart',7.27,7.48,3.34,1.45],
        ['fenders',3.1,7.56,1.64,1.05]
      ],
      features:[
        inspect('mail-cages',2.47,2.78,'Read the dispatch slate','The last cart leaves at quarter past. A wet chalk tick marks sacks already handed to the station porter.'),
        inspect('tie-cords',3.83,6.98,'Inspect the bundled ties','The cord has been cut into equal lengths. Each bundle holds a tin seal stamped with the borough crest.')
      ]
    },
    {
      name:'Dead-letter office',material:'carpet',accent:'#878269',
      goods:[
        ['seedDrawers',.55,.64,1.68,2.55],['stampTable',2.85,.74,2.13,1.41],
        ['clinicDesk',7.03,.6,3.72,1.56],['lowMagazines',10.42,2.63,1.03,.76],
        ['pigeonholes',.49,7.54,4.3,1.13],['chair',7.17,7.36,1.3,1.35,'letter-seat'],
        ['parcelStack',9.8,7.21,1.54,1.2]
      ],
      features:[
        inspect('unclaimed',2.74,2.81,'Read the forwarding slips','A blue slip pairs an old house name with its new street number. The envelope has finally found its way.'),
        sit('letter-seat',7.82,9.19,'Sit at the tracing desk')
      ]
    }
  ]
};

const enamel=['#9daea1','#637e71','#4e645c'];
const iron=['#a1aba1','#748078','#555e59'];
const darkIron=['#7b8578','#505a50','#404b45'];
const brass=['#e4c188','#ae8d54','#806842'];
const red=['#cc8a6e','#ac6658','#844d45'];
const timber=['#c29868','#98724e','#78583e'];
const canvasCloth=['#e8d6b3','#cdbb99','#ab9b84'];

const wingMachines=new Set(['leverFrame','rollerTable','coldFrame','sailMachine','gearLathe','drumRoaster']);

// Machinery is painted at native pixel resolution, using the room renderer's depth-sorted fixture cache.
export function drawEastFixture(kind,c,item,api,active=false,frame=false) {
  if(!wingMachines.has(kind))return false;
  const [,x,y,w,d]=item;
  const {iso,pixel,line,poly,patch,face,box,stroke,oval,tabletop}=api;
  const point=(u,v,z)=>iso(x+u*w,y+v*d,z);
  const bar=(a,b,z,aa,bb,zz,col)=>stroke(c,x+a*w,y+b*d,z,x+aa*w,y+bb*d,zz,col);
  const block=(u,v,ww,dd,z,top,col)=>box(c,x+u*w,y+v*d,ww*w,dd*d,z,top,col);
  const tile=(u,v,ww,dd,z,col)=>patch(c,x+u*w,y+v*d,ww*w,dd*d,z,col);
  const paintFace=(v,u,end,low,high,col)=>face(c,'y',y+v*d,x+u*w,x+end*w,low,high,col);
  const disk=(u,v,z,r,h,col)=>oval(c,x+u*w,y+v*d,z,r,h,col);
  const patchPixels=(u,v,z,dx,dy,ww,hh,col)=>{
    const [a,b]=point(u,v,z);pixel(c,a+dx,b+dy,ww,hh,col);
  };
  const dial=(u,v,z,r,col,hand=.5)=>{
    disk(u,v,z,r,r,darkIron[2]);disk(u,v,z,r-1,r-1,col);
    const [a,b]=point(u,v,z);
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      pixel(c,a+Math.cos(angle)*(r-1),b+Math.sin(angle)*(r-1),1,1,brass[2]);
    }
    line(c,[a,b],[a+Math.cos(hand)*(r-2),b+Math.sin(hand)*(r-2)],darkIron[2]);
    pixel(c,a,b,1,1,brass[0]);
  };
  const flywheel=(u,v,z,r,angle)=>{
    disk(u,v,z,r,r,darkIron[2]);disk(u,v,z,r-1,r-1,iron[0]);
    disk(u,v,z,r-2,r-2,darkIron[1]);
    const [a,b]=point(u,v,z);
    for(let i=0;i<6;i++){
      const t=angle+Math.PI*i/3;
      line(c,[a,b],[a+Math.cos(t)*(r-2),b+Math.sin(t)*(r-2)],brass[1]);
    }
    disk(u,v,z,2,2,brass[0]);patchPixels(u,v,z,-1,0,1,1,darkIron[2]);
  };

  if(kind==='leverFrame'){
    block(0,.1,1,.85,0,6,enamel);
    block(.035,.13,.93,.66,6,8,darkIron);
    for(const u of [.06,.49,.92])block(u,.16,.035,.12,7,43,iron);
    block(.025,.12,.96,.115,26,45,timber);
    paintFace(.24,.047,.964,28,43,'#e8d9ab');
    const track=(u,z,end,top,col)=>bar(u,.25,z,end,.25,top,col);
    track(.08,36,.89,36,'#625e4d');track(.10,37,.88,37,'#a28e67');
    track(.18,36,.29,40,'#625e4d');track(.29,40,.55,40,'#625e4d');
    track(.40,36,.56,31,active?'#fff2b6':'#987b58');track(.56,31,.84,31,active?'#fff2b6':'#987b58');
    for(const u of [.18,.45,.80]){paintFace(.26,u,u+.025,32,40,iron[2]);patchPixels(u,.265,40,-1,-1,3,3,active?'#bd774e':'#748a61');}
    for(let i=0;i<7;i++){
      const u=.10+i*.128;
      block(u-.037,.30,.075,.47,8,11,brass);
      bar(u,.37,11,u,.75,11,'#4f5349');
      const end=i===3&&active?.79:i%3===1?.41:.56, h=i===3&&active?18:23+i%2;
      bar(u,.54,10,u,end,h,darkIron[2]);bar(u+.012,.54,10,u+.012,end,h,iron[0]);
      bar(u,end,h-3,u,end,h+3,['#bd6958','#d6b47b','#5d8e82'][i%3]);
      patchPixels(u,end,h+3,-1,-1,3,2,canvasCloth[0]);
      tile(u-.03,.85,.07,.08,6.3,'#e1cc97');
    }
    return true;
  }
  if(kind==='rollerTable'){
    for(const u of [.04,.49,.92])for(const v of [.09,.86])block(u,v,.045,.06,1,15,enamel);
    for(const u of [.07,.92])bar(u,.13,3,u,.87,12,iron[1]);
    for(const v of [.1,.86]){block(.015,v,.965,.065,10,15,enamel);bar(.03,v,14,.97,v,14,iron[0]);}
    for(let i=0;i<15;i++){
      const u=.066+i*.061;
      bar(u,.13,14,u,.84,14,darkIron[2]);bar(u+.018,.13,14,u+.018,.84,14,iron[0]);
    }
    block(.14,.23,.30,.48,14,23,timber);tile(.255,.23,.026,.48,23.2,'#d8be84');
    paintFace(.716,.255,.281,14,23,'#b99e6d');tile(.3,.31,.074,.22,23.4,canvasCloth[0]);
    const top=active?21:14;
    block(.78,.33,.04,.44,12,top,red);patchPixels(.814,.81,14,-2,-2,4,3,red[1]);
    return true;
  }
  if(kind==='coldFrame'){
    block(.015,.04,.97,.90,0,4,timber);block(.05,.085,.9,.81,4,6,enamel);
    tile(.08,.14,.84,.68,6.15,'#775a44');
    for(let row=0;row<3;row++)for(let i=0;i<9;i++){
      const u=.12+i*.094,v=.2+row*.24;
      disk(u,v,6.3,2,1,'#4f5545');bar(u,v,7,u+.019,v,10+(i+row)%3,'#678855');
      patchPixels(u,v,9,-2,-1,2,2,'#90ac65');patchPixels(u,v,10,1,-1,2,1,'#b0b675');
    }
    for(const u of [.13,.43,.72]){bar(u,.16,6,u,.16,14,iron[1]);patchPixels(u,.16,14,-1,-1,4,2,canvasCloth[0]);}
    c.save();c.globalAlpha=.34;
    const shade=active?'#f5d392':'#afd1bf';
    poly(c,[point(.025,.05,27),point(.975,.05,27),point(.975,.94,16),point(.025,.94,16)],shade);
    paintFace(.94,.025,.975,4,16,'#bad2c4');c.restore();
    for(const u of [.025,.255,.49,.735,.975]){
      bar(u,.05,4,u,.05,27,enamel[2]);bar(u,.05,27,u,.94,16,canvasCloth[0]);
      bar(u,.935,16,u,.935,4,enamel[2]);bar(u+.012,.94,15,u+.012,.94,4,enamel[0]);
    }
    bar(.02,.05,27,.98,.05,27,enamel[0]);bar(.02,.943,16,.98,.943,16,enamel[1]);
    if(active)bar(.065,.1,24,.935,.1,24,'#ffdf98');
    bar(.11,.27,24,.15,.60,20,'#e4e6c9');bar(.56,.23,25,.60,.54,21,'#e4e6c9');
    return true;
  }
  if(kind==='sailMachine'){
    tabletop(c,x,y,w,d,15,timber);
    for(const u of [.19,.71]){block(u,.24,.06,.5,0,14,darkIron);bar(u,.25,2,u+.08,.72,13,iron[1]);}
    block(.31,.56,.31,.20,3,5,iron);for(let i=0;i<6;i++)bar(.32+i*.052,.55,5,.32+i*.052,.75,5,darkIron[2]);
    tile(.06,.30,.56,.55,15.1,canvasCloth[0]);paintFace(1.005,.09,.40,7,15,canvasCloth[1]);
    for(let i=0;i<3;i++)bar(.09,.45+i*.09,15.3,.38,.71+i*.06,15.3,'#bcac8a');
    block(.31,.32,.45,.37,15,18,darkIron);block(.64,.35,.1,.24,18,29,enamel);
    block(.31,.37,.41,.24,27,32,darkIron);block(.31,.39,.075,.18,22,31,enamel);
    bar(.327,.49,24,.327,.49,16,iron[0]);bar(.35,.44,27,.68,.44,27,brass[1]);
    flywheel(.755,.54,27,7,active?1.9:.45);
    bar(.78,.54,29,.72,.68,5,'#7c6244');bar(.78,.56,23,.70,.70,5,'#a98a68');
    for(const u of [.84,.91]){bar(u,.23,15,u,.23,24,brass[2]);disk(u,.23,20,2,3,canvasCloth[0]);}
    if(active)for(let i=0;i<7;i++)patchPixels(.33-i*.028,.57+i*.027,15.6,0,0,1,1,'#a48059');
    return true;
  }
  if(kind==='gearLathe'){
    tabletop(c,x,y,w,d,13,timber);block(.13,.24,.73,.51,13,17,enamel);
    for(const v of [.32,.65]){bar(.1,v,19,.90,v,19,iron[0]);bar(.10,v,18,.89,v,18,darkIron[2]);}
    block(.13,.27,.18,.40,16,26,enamel);block(.74,.31,.105,.34,17,24,enamel);
    bar(.28,.48,24,.77,.48,24,iron[0]);bar(.29,.50,23,.75,.50,23,darkIron[1]);
    flywheel(.23,.72,24,7,active?.04:1.15);
    disk(.48,.55,24,5,5,brass[2]);disk(.48,.55,24,4,4,brass[0]);
    for(let k=0;k<8;k++){const q=point(.48,.55,24),a=Math.PI*k/4;pixel(c,q[0]+3*Math.cos(a),q[1]+3*Math.sin(a),1,1,brass[2]);}
    bar(.49,.78,17,.49,.58,25,iron[2]);block(.43,.67,.12,.13,17,21,darkIron);
    flywheel(.55,.80,18,3,.3);
    for(let k=0;k<5;k++){bar(.63+k*.05,.82,14,.65+k*.05,.94,14,k%2?iron[1]:brass[1]);}
    return true;
  }
  // A roasting drum, cooling tray and flue share a single cast-iron mounting.
  block(.075,.22,.55,.55,0,6,darkIron);block(.11,.27,.45,.44,6,16,enamel);
  block(.10,.23,.50,.47,15,32,red);
  dial(.39,.725,26,6,active?'#f3c180':'#8f7358',active?.6:-1.3);
  for(const u of [.14,.26,.53]){patchPixels(u,.73,18,-1,-1,2,2,brass[0]);}
  disk(.26,.40,33,7,3,brass[2]);disk(.26,.40,40,12,4,timber[1]);
  const cup=point(.26,.40,40),stem=point(.26,.40,31);
  poly(c,[[cup[0]-11,cup[1]],[cup[0]+11,cup[1]],[stem[0]+3,stem[1]],[stem[0]-3,stem[1]]],brass[1]);
  disk(.26,.40,40,11,3,brass[0]);disk(.26,.40,40,8,2,'#765b46');
  block(.48,.09,.10,.14,25,48,iron);block(.435,.085,.15,.15,45,49,darkIron);
  for(const u of [.68,.87])for(const v of [.42,.71])block(u,v,.038,.055,0,12,darkIron);
  disk(.775,.57,11,11,5,darkIron[2]);disk(.775,.57,14,12,5,iron[0]);disk(.775,.57,14.3,10,4,'#8b6446');
  bar(.67,.53,15,.88,.64,15,brass[0]);bar(.77,.46,15,.77,.71,15,iron[0]);
  block(.52,.58,.19,.19,13,16,iron);patchPixels(.19,.735,25,0,0,2,2,active?'#ffd990':'#a89474');
  return true;
}

