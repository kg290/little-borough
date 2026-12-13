// Ground coordinates are in tiles; each fixture has a painted and a solid footprint.
const inspect=(id,x,y,label,text)=>({id,x,y,label,text,action:'inspect'});
const sit=(id,x,y,label)=>({id,x,y,label,action:'sit'});
const listen=(id,x,y,label)=>({id,x,y,label,action:'listen'});
const toggle=(id,x,y,label,text,textOff)=>({id,x,y,label,text,textOff,action:'toggle'});

export const trades={
  bakery:{
    name:'Hearthline Bakery',size:[13,11],wall:'brick',floor:'quarry',colors:['#e6ba8e','#bd886c','#785746','#b68d69','#b4674d','#ac7b5a','#bd8b68'],
    goods:[
      ['oven',.45,.45,3.55,2.55,'hearth'],['proofRack',4.4,.42,1.85,1.1],['pantry',7.0,.35,4.2,1.05],
      ['flourSacks',.5,4.05,1.5,1.4],['doughBench',3.45,4.3,3.55,1.65],['breadCase',8.55,4.8,3.65,1.4],
      ['baskets',10.05,7.7,1.65,.95],['breadTray',.4,7.45,1.25,1.05],['stool',7.4,8.55,1,.85],['plant',11.62,.5,.72,.7]
    ],
    features:[toggle('hearth',2.2,3.55,'Adjust oven damper','The draught catches. The coals glow orange behind the iron door.','The damper settles back. Red coals glow along the bottom of the oven.'),
      inspect('dough',5.05,6.38,'Read dough weights','Four chalk marks divide the bench. Loaves rest beneath the floured linen while the morning crusts cool.'),
      inspect('loaves',10.45,6.7,'Inspect the breads','Each long loaf has three cuts. The round loaves carry a flour stencil shaped like a wheat head.'),
      inspect('proof',5.2,2.04,'Check the proving trays','A folded tea towel keeps the top tray warm. The bottom tray is already on its second rise.')]
  },
  florist:{
    name:'Moss & Stem',size:[12.75,11.5],wall:'paper',floor:'parquet',colors:['#d7c9b1','#b6af95','#637970','#94a18a','#bb9c73','#ac916e','#c7a37d'],
    goods:[
      ['flowerCooler',.43,.43,3.55,1.7,'cooler'],['bouquets',4.55,.43,2.95,1.3],['flowerWire',8.15,.45,3.72,1.25],
      ['seedDrawers',.45,3.43,1.35,3.08],['floralBench',5,4.25,3.5,1.6],['bouquets',10.38,4.1,1.6,2.35],
      ['flowerBuckets',.5,7.7,1.7,1.1],['flowerBuckets',8.65,8.15,2.7,1.2],['plant',11.47,7.53,.76,.75],['chair',2.8,2.68,1.35,1.37,'garden-seat']
    ],
    features:[toggle('cooler',1.95,2.65,'Switch cooler light','Cool white light picks out purple irises at the back of the cabinet.','The glass reflects the window again.'),
      inspect('ribbons',9.13,2.3,'Inspect ribbon samples','A brass pin holds every shade against the wall. The pale rose spool is nearly empty.'),
      inspect('wraps',6.85,6.35,'Read the bouquet order','Three stems of freesia, two ranunculus, a sprig of mint. A brown paper sleeve waits by the shears.'),
      inspect('seed-drawers',2.38,4.95,'Check seed labels','Each wooden drawer holds a folded seed packet and a pressed sample of what grows from it.'),
      sit('garden-seat',3.57,4.55,'Sit by the flowers')]
  },
  post:{
    name:'Borough Post Office',size:[14,10.5],wall:'wainscot',floor:'mosaic',colors:['#e2c99c','#bea786','#5c7269','#809085','#bcb394','#c7bfa6','#b6ab8f'],
    goods:[
      ['pigeonholes',.4,.44,5.55,1.15],['sortingTable',7.05,.55,4.1,1.75],['parcelStack',11.8,.6,1.48,1.2],
      ['mailSacks',.43,3.45,1.45,2.35],['postalGrille',4.05,4.05,4.65,1.22],['scaleDesk',9.65,4.75,3.3,1.35,'scale'],
      ['stampTable',.5,7.5,2.0,1.42],['parcelStack',10.75,7.45,1.85,1.1],['chair',7.3,7.65,1.35,1.4,'queue-seat']
    ],
    features:[toggle('scale',11.15,6.67,'Test parcel scale','The brass pointer swings up as the test weight lands on the pan.','The test weight is back in its recess. The scale returns to zero.'),
      inspect('boxes',3.6,2.14,'Read sorting labels','Alder Lane, Eastbank, Dock Steps. A blue envelope has slipped into the wrong slot.'),
      inspect('grille',6.48,5.86,'Inspect the stamp grille','A stamp pad, nib and chained pen sit below the brass bars. The next collection is marked in violet ink.'),
      inspect('parcels',10.02,8.0,'Read the parcel tag','A little box of watch springs, wrapped twice in paper, is addressed to Pendulum Works.'),
      sit('queue-seat',7.95,9.55,'Sit beside the counter')]
  },
  clinic:{
    name:'Willow Lane Clinic',size:[13.5,11],wall:'tile',floor:'linoleum',colors:['#c2d5c0','#99b8af','#52817b','#90aba1','#a5c5b9','#b1c9b8','#a5bba9'],
    goods:[
      ['medicine',.45,.45,3.15,1.2],['washstand',4.7,.45,2.2,1.35],['examCot',8.45,.8,2.2,3.5,'exam-light'],
      ['privacyScreen',11.67,.6,.7,3.6],['clinicDesk',.65,4.25,3.25,1.6],['medicalCart',7.3,4.45,1.4,1.15],
      ['chair',1.45,7.53,1.35,1.45,'waiting-chair'],['lowMagazines',3.2,7.65,1.05,.75],['chair',9.62,7.41,1.4,1.4,'second-chair'],
      ['plant',11.8,7.5,.9,.85]
    ],
    features:[toggle('exam-light',8.0,2.82,'Switch examination light','The examination lamp draws a clean circle on the folded cotton cover.','The cover rests in the softer window light.'),
      inspect('cabinet',1.85,2.13,'Inspect the medicine cabinet','Amber glass bottles have handwritten batch numbers. A small paper seal spans each stopper.'),
      inspect('desk',2.16,6.33,'Read the clinic notice','The waiting list is tucked face down. A separate card lists the days of the footpath walking group.'),
      inspect('wash',5.75,2.3,'Inspect the washstand','A glass pump, a folded hand towel and a spotless enamel basin line the tiled splashback.'),
      sit('waiting-chair',2.1,9.43,'Sit in the waiting room'),sit('second-chair',10.3,9.32,'Sit by the fern')]
  },
  cafe:{
    name:'Juniper Café',size:[13.3,11.7],wall:'cafe',floor:'checker',colors:['#e8c49e','#c79d80','#68877b','#98a58a','#dfc8a2','#b8755d','#d9ba93'],
    goods:[
      ['espresso',.45,.45,4.85,1.55,'espresso-steam'],['cupBoard',6.4,.45,3.35,.88],['cakeCase',10.25,.55,2.45,1.65],
      ['coffeeBar',6.68,4.3,4.9,1.45],['bistroTable',2.4,3.15,1.38,1.25,'window-work'],['chair',.72,3.34,1.24,1.25,'wall-seat'],
      ['bistroTable',9.01,8.16,1.38,1.25],['chair',7.08,8.32,1.32,1.37,'cafe-seat'],['chair',11.2,8.2,1.22,1.25,'corner-seat'],
      ['plant',.55,8.25,.85,.8],['pastryStand',4.85,7.05,1.08,.86]
    ],
    features:[toggle('espresso-steam',2.95,2.52,'Turn the steam valve','A wisp of steam curls from the chrome wand above the milk jug.','The steam wand falls quiet.'),
      inspect('cake',11.48,2.74,'Inspect the pastry case','Two slices of plum cake are left beneath the glass, each with its own paper flag.'),
      inspect('coffee',8.9,6.27,'Read the coffee card','The chalk names a dark roast with cocoa notes. A row of tiny cups warms beside it.'),
      sit('wall-seat',1.37,5.13,'Sit at the bistro table'),sit('cafe-seat',7.75,10.18,'Sit at the coffee table'),
      listen('window-work',3.12,5.02,'Work at the window table'),
      sit('corner-seat',11.82,10.05,'Sit in the corner')]
  },
  clockmaker:{
    name:'Pendulum Works',size:[12.8,10.7],wall:'workshop',floor:'parquet',colors:['#c8ae86','#a58e71','#6d5b4d','#92785d','#b69168','#9d805f','#c59e72'],
    goods:[
      ['longClock',.52,.52,1.2,1.05],['regulator',2.25,.54,1.0,1.05],['longClock',4.02,.42,1.13,1.05],
      ['clockBench',6.4,.6,4.95,1.8,'bench-lamp'],['springs',.5,3.15,1.3,2.45],['gearCase',6.9,4.62,3.95,1.27],
      ['clockStack',.55,7.15,2.13,1.05],['clockPedestal',3.4,4.55,1.25,1.16],['chair',9.35,7.33,1.38,1.37,'clock-seat'],
      ['rugStool',6.15,7.65,1,.85]
    ],
    features:[toggle('bench-lamp',8.9,2.86,'Switch the bench lamp','The green-shaded lamp catches in the teeth of a brass escapement.','The tiny brass parts fall back into shadow.'),
      inspect('regulator',2.71,2.03,'Listen to the regulator','A long polished pendulum counts the seconds. A pencil note inside records a gain of two seconds last week.'),
      inspect('case',8.9,6.4,'Inspect the movements','Each movement lies in its own lined recess, with a numbered pin holding its two hands together.'),
      inspect('drawers',2.24,4.22,'Read spring sizes','Each drawer is only a finger wide. Round brass knobs are worn smooth by a hundred repairs.'),
      sit('clock-seat',10.0,9.25,'Sit among the clocks')]
  },
  station:{
    name:'Eastbank Station',size:[14.5,12.0],wall:'station',floor:'mosaic',colors:['#dfd0aa','#b4af98','#57756e','#85978a','#c8c4a6','#b7b99e','#c2b697'],
    goods:[
      ['ticketBooth',.45,.45,4.75,2.05,'counter-lamp'],['ticketMachine',6.38,.65,1.4,1.1],['departures',8.55,.45,4.9,1.05],
      ['luggage',.59,3.7,1.73,1.55],['stationBench',5.15,4.15,3.55,1.0,'station-bench'],['stationBench',9.1,6.55,3.55,1.02,'platform-bench'],
      ['luggageCart',.65,7.05,2.5,1.35],['weighMachine',3.62,6.3,1.2,1.0],['vending',12.02,2.75,1.45,1.1,'night-express'],
      ['plant',12.78,9.43,.9,.85]
    ],
    features:[toggle('counter-lamp',2.9,3.03,'Switch ticket-window lamp','Warm light spreads across the brass grille and the roll of blank tickets.','The ticket window lamp goes dark.'),
      inspect('board',10.9,2.07,'Read the departure board','Eastbank local, platform two. A white slip explains the market-day stop by the glasshouses.'),
      inspect('machine',7.15,2.27,'Inspect the ticket punch','The lever still carries a small green fingerprint. A crescent of coloured paper curls under the slot.'),
      inspect('luggage',2.32,8.93,'Read the trunk labels','Faded shipping labels overlap a fresh cream tag for the afternoon local.'),
      listen('night-express',12.6,4.5,'Ride the night train'),
      sit('station-bench',6.8,5.74,'Sit in the station hall'),sit('platform-bench',10.82,8.13,'Sit by the departure board')]
  },
  greenhouse:{
    name:'Palm House',size:[12.5,12.2],wall:'glass',floor:'brickpath',colors:['#a6c6b2','#91ad9c','#466e62','#779b82','#bb8c6b','#a77a60','#b58c6b'],
    goods:[
      ['palm',.44,.52,2.15,2.12],['orchids',3.1,.55,2.85,1.47,'orchids'],['waterTank',9.47,.48,1.75,1.40,'mist-valve'],
      ['lilyBasin',.92,3.75,3.05,2.65,'waterlilies'],['potting',8.08,3.73,3.38,1.7,'potting'],
      ['specimens',.80,8.8,2.15,1.28,'specimens'],['birdParadise',8.7,7.92,1.84,1.9],
      ['benchGreen',5.86,9.17,2.35,.90,'palm-seat'],['ferns',9.59,10.38,1.5,1.3]
    ],
    features:[toggle('mist-valve',9.26,2.84,'Turn mist valve','The brass valve opens. A fine spray beads on the tank and the nearby leaves.','The mist thins, leaving beads of water on the leaves.'),
      inspect('orchids',4.46,2.47,'Read the orchid labels','Slender zinc labels give the names in pencil. One stem has a new bud tied to a green cane.'),
      inspect('waterlilies',3.97,6.66,'Look into the lily pool','Water slips through a brass overflow beneath a floating leaf. Two pink buds have opened against the warm stone.'),
      inspect('potting',9.34,5.91,'Inspect the potting bench','There are four sizes of pots and a teaspoon set aside for the tiniest seedlings.'),
      inspect('specimens',1.94,10.68,'Read the specimen cards','A curled frond sits beside its dried twin, pressed here nearly twenty years ago.'),
      sit('palm-seat',6.65,10.6,'Sit among the palms')]
  },
  chandlery:{
    name:'Anchor Chandlery',size:[13.8,10.8],wall:'wharf',floor:'planks',colors:['#d4b388','#a79378','#526e6d','#819084','#ae8d70','#a37f62','#bd9a77'],
    goods:[
      ['ropeRack',.4,.42,4.63,1.2],['sailLoft',6.4,.52,3.55,1.25],['lanternBench',10.66,.55,2.5,1.23,'storm-lamp'],
      ['ropeCoils',.52,3.3,1.5,2.2],['chartTable',5.2,4.25,3.65,1.7],['signalFlags',10.46,4.15,2.45,1.38],
      ['fenders',.6,7.08,2.04,1.3],['shipModel',9.46,7.0,2.73,1.32],['campStool',3.05,3.65,1.0,.78]
    ],
    features:[toggle('storm-lamp',11.9,2.32,'Trim the storm lantern','A steady amber flame shines through the lantern glass.','The wick is lowered. The glass cools in the window light.'),
      inspect('charts',6.93,6.5,'Inspect the quay chart','A pencil line follows the old lock wall. A brass divider marks the distance to the turning basin.'),
      inspect('ropes',2.53,2.19,'Read the rope tags','The spools are labelled by braid and diameter. The lightest sample smells faintly of linseed.'),
      inspect('model',10.83,8.87,'Inspect the boat model','The tiny hull is painted in canal colours. Even its mooring line has been tied to the miniature cleat.')]
  }
};
