// Playable interpretations of the buildings, not real tenant floor plans.
// Destination labels are short enough for the mobile lift. The room title
// and directory retain the names already used by the street map.
export const amarPlans=[
  ['alder','G · Reception','Reception & security'],
  ['gazetteUpper','1 · Syngenta Global Capability Center','Office & meetings'],
  ['gazetteUpper','2 · ALTEN','Engineering'],
  ['gazetteUpper','3 · Syngenta Global Capability Center','Cafeteria & breakout'],
  ['gazetteUpper','4 · 315Work Avenue','Coworking'],
  ['gazetteUpper','5 · Mylab Discovery Solutions','Optics studio'],
  ['gazetteUpper','6 · Conference halls','Conference halls'],
  ['gazetteUpper','7 · FlytBase Labs','Technology'],
  ['cafeLoft','R · Roof terrace','Roof terrace'],
  ['gazetteUpper','B · Parking','Parking']
];
export const officeVisits={
  amar:amarPlans,
  bizbay:[['alder','G · Creative foyer'],['gazetteUpper','1 · Film & sound studio']],
  imperia:[['alder','G · Design gallery'],['gazetteUpper','1 · Furniture showroom']],
  cpcb:[['alder','G · Public information'],['gazetteUpper','1 · Air monitoring lab'],['cafeLoft','R · Weather station']]
};

export const directory=[
  'Amar Paradigm · Syngenta India HQ · B · Basement parking · G · Reception',
  '102 · Syngenta GCC  /  2 · ALTEN  /  3 · Syngenta cafeteria  /  4 · 315Work Avenue',
  '5 · Mylab Discovery Solutions  /  6 · Conference halls  /  701 · FlytBase Labs  /  R · Roof'
];

// One placement supplies the art, the collision rectangle, the tap target
// and the clear point to walk to. Some props face an aisle on another edge.
const stock=new Set(['palm','plant','orchids','flowerBuckets','chair','benchGreen','couch','lowMagazines','lowTeaTable','bookBin',
  'bistroTable','cupBoard','library','readingTable','flatFile','scaleDesk','cart','pastryStand','parasols','pergolaBench',
  'stairFlight','stairWell','coffeeBar','espresso','cakeCase','drumRoaster','uprightPiano','clinicDesk','medicine',
  'medicalCart','examCot','privacyScreen','washstand']);
const toggle=(label,edge)=>({action:'toggle',label,edge});
const inspect=(label,text,edge)=>({action:'inspect',label,text,edge});
const sit=(label,edge)=>({action:'sit',label,edge});
export const lookout={action:'look',label:'Look over Baner',edge:'front'};

function usePoint([kind,x,y,w,d,id,use]){
  const {edge='front',...feature}=use;
  const [px,py]=Array.isArray(edge)?edge:({
    front:[x+w/2,y+d+.49],back:[x+w/2,y-.49],left:[x-.49,y+d/2],right:[x+w+.49,y+d/2]
  })[edge];
  if(use.action==='sit'){
    feature.seat=[x+w*.5,y+d*(kind==='booth'?.84:.6),kind==='chair'?7:5];
    feature.seatDepth=x+y+(w+d)*.51+.02;
    feature.seatFacing=kind==='galleryRow'?[0,-1]:[0,1];
  }
  if(id==='meeting'){
    feature.seat=[x+w*.5,y+d-.09,7];
    feature.seatFacing=[0,-1];
  }
  return {...feature,id,x:px,y:py};
}

export function furnish(base,fixtures,options={}){
  const items=[],wingGoods=[],features=base.features.filter(f=>f.action==='lift'||f.action==='exit');
  const solids=base.solids.slice(base.wingGoods.length);
  for(const fixture of fixtures){
    const [kind,x,y,w,d,,use]=fixture;
    (stock.has(kind)?wingGoods:items).push(fixture);
    solids.push([x,y,x+w,y+d]);
    if(use)features.push(usePoint(fixture));
  }
  return {...base,items,wingGoods,solids,features,...options};
}

const lobby=[
  ['directory',.4,.32,3.5,1.05,'tenant-labels',inspect('Read the directory','',[2.12,2.06])],
  ['counter',7.22,.85,3.65,1.28,'front-desk',inspect('Check in','')],
  ['plant',10.47,2.65,.84,.82],['lowMagazines',.55,2.63,1.13,.73],
  ['benchGreen',.6,7.44,2.4,1.05,'lobby-bench',sit('Sit in the lobby')],
  ['plant',10.17,7.82,.95,1.1]
];
const lobbyDoors={west:[.91,4.54],rear:[10.84,1.38]};
const amarLobby=[
  ...lobby.filter(([kind])=>kind!=='counter'&&kind!=='plant'),
  ['counter',7,.51,3.05,1.34,'front-desk',inspect('Check in','')],
  ['rearGate',10.19,0,1.81,.16,'rear-door',{action:'exit',label:'Exit to the rear lane',edge:lobbyDoors.rear}],
  ['westGate',0,3.57,.15,1.95,'west-door',{action:'exit',label:'Exit at Gate 3',edge:lobbyDoors.west}],
  ['parcels',1.79,5.69,1.54,.86,'parcel',inspect('Collect a parcel','Parcel pickup · Scan the tag at the shelf.')],
  ['turnstile',6.83,3.32,.22,.83],
  ['glass',8.41,3.61,1.8,.13],
  ['plant',9.97,7.61,.95,1.1],
  ['chair',8.25,4.64,1.44,1.5,'lounge-left',sit('Sit in the lounge')],
  ['chair',10.08,4.64,1.44,1.5,'lounge-right',sit('Sit in the lounge')],
  ['palm',7.29,7.19,1.49,1.47],['plant',.62,5.6,.85,.83],
  ['security',3.87,3.14,.86,1.12,'visitor',toggle('Scan a visitor badge','right')]
];

// The visitor area is specific to the tenant. A gallery, a showroom and
// a civic information desk all keep a clear path from the entrance to the lift.
const visitorAreas={
  bizbay:{
    sign:'BIZ BAY',finish:'theatre',entry:true,accent:'#b15145',
    fixtures:[
      ['counter',.37,.71,3.56,1.35,'production',inspect('Read the call sheet','Rehearsal in the upstairs studio, B-102. The sound booth is next to the edit suite.')],
      ['cinema',7.38,.41,3.72,1.23,'reel',toggle('Play the showreel')],
      ['palm',10.52,2.78,1.24,1.38],
      ['couch',.69,4.17,2.51,1.43,'audition',sit('Sit in the waiting area')],
      ['lowTeaTable',.97,6.63,1.62,.83],['plant',.59,8.13,.87,.78],
      ['camera',7.18,5.21,3.83,1.91,'portraits',toggle('Switch the portrait lamps','left')],
      ['lowMagazines',9.76,8.18,1.13,.76]
    ]
  },
  imperia:{
    sign:'IMPERIA',finish:'oak',entry:true,accent:'#b47a41',
    fixtures:[
      ['textiles',.32,.61,3.62,1.07,'swatches',inspect('Browse the fabric swatches','Indigo cotton, woven jute and a little roll of rust-coloured linen.')],
      ['counter',7.21,.65,3.62,1.36,'concierge',inspect('Read the display guide','Upstairs · Take a seat, compare upholstery and try the floor lamps.')],
      ['palm',10.21,2.73,1.33,1.46],['plant',.65,4.11,.85,.85],
      ['lampStand',1.05,6.56,.8,.86,'lamp',toggle('Switch the gallery lamp','right')],
      ['couch',7.21,4.35,2.5,1.44,'gallery',sit('Try the deep sofa')],
      ['chair',10.19,5.53,1.33,1.43,'woven',sit('Try the woven chair')],
      ['lowTeaTable',7.66,6.84,1.56,.96],['orchids',.42,8.27,2.92,1.21]
    ]
  },
  cpcb:{
    sign:'CPCB',finish:'porcelain',entry:true,accent:'#33817d',
    fixtures:[
      ['video',.34,.52,3.6,1.12,'trend',toggle('Switch the trend display')],
      ['counter',7.37,.75,3.61,1.33,'citizens',inspect('Read the visitor guide','Floor 1 · Monitoring equipment. Roof · Weather mast and rain gauge. All readings are simulated.')],
      ['bookBin',.55,3.16,1.04,.78,'leaflets',inspect('Read the outreach leaflets','An illustrated guide maps the rivers, hills and tree cover around Pune.')],
      ['benchGreen',.55,5.31,2.52,1.09,'waiting',sit('Sit in the public lobby')],
      ['benchGreen',.55,7.53,2.52,1.09,'line',sit('Sit beside the door')],
      ['airStation',8.52,4.17,2.15,1.56,'station',toggle('Switch the demonstration display')],
      ['plant',10.79,7.62,.88,.8],['flatFile',6.78,7.73,3.31,1.16,'archive',inspect('Browse the public maps','A relief map traces the Ramnadi through Baner.','back')]
    ]
  }
};

// x and y are floor tiles. The crossing in front of the lift and one
// continuous aisle down the centre stay open on every floor.
const offices={
  team:{
    sign:'PROJECTS',finish:'linen',accent:'#298078',
    fixtures:[
      ['desk',.49,.56,3.94,1.85,'editor-lamp',toggle('Switch the desk displays')],
      ['desk',.56,4.18,3.98,1.75,'workspace',toggle('Switch the monitors')],
      ['plant',.51,2.89,.88,.85],['palm',10.1,7.75,1.36,1.47],
      ['benchGreen',.8,7.48,2.58,1.02,'quiet',sit('Sit by the windows')],
      ['lowMagazines',3.82,7.61,1.05,.84],
      ['glass',7.54,.28,.13,3.15],
      ['blinds',7.8,5.13,3.85,.12,'blinds',toggle('Adjust meeting room blinds')],
      ['meeting',8.65,1.67,2.81,2.39,'meeting',inspect('Read the meeting notes','Room 102 · Window seats face the ridge. The design review starts at 10:30.')],
      ['board',7.01,8.1,2.55,.66,'copy-hooks',inspect('Check the pinboard','','back')]
    ]
  },
  engineering:{
    sign:'ALTEN',finish:'concrete',accent:'#c25836',
    fixtures:[
      ['draft',.51,.6,3.87,1.58,'cad',toggle('Switch the drafting lamp')],
      ['parts',.49,3.31,1.12,2.35,'bins',inspect('Choose a prototype part','Each drawer has a little ink sketch of its contents. One holds a row of brass gears.','right')],
      ['plotter',.61,7.2,3.65,1.37,'prints',toggle('Run the plan printer','back')],
      ['robot',8.12,1.13,2.87,2.54,'arm',toggle('Run the robot demo',[8.73,4.18])],
      ['glass',7.68,.34,.13,2.59],['glass',9.59,4.03,1.78,.12],
      ['assembly',7.3,6.51,3.88,1.65,'scope',toggle('Switch the workbench display','back')],
      ['plant',4.27,8.05,.89,.91],['cart',10.04,8.45,1.42,.94]
    ]
  },
  cafeteria:{
    sign:'CANTEEN',finish:'check',accent:'#b75934',
    fixtures:[
      ['thali',.48,.77,3.96,1.54,'tray',inspect('Pick up a thali tray','Today’s thali · Bhakri, matki usal, cucumber koshimbir and a steel bowl of shrikhand.')],
      ['trayRack',12.53,1.16,2.21,1.33,'tray-return',inspect('Return your tray','Place the tray on the return rack.')],
      ['brewer',7.81,.65,2.54,1.58,'brew',toggle('Switch the chai boiler')],
      ['plant',10.83,.94,.86,.85],['cupBoard',.52,3.67,3.11,.91],
      ['couch',.8,6.21,2.53,1.53,'sofa',sit('Relax on the sofa','right')],
      ['carrom',1.92,8.09,1.72,1.48,'carrom',toggle('Change the carrom setup','left')],
      ['palm',4.25,7.92,1.32,1.38],
      ['canteen',7.39,4.38,3.7,1.42,'lunch',inspect('Check the lunch table','Someone left a folded paper boat beside a half-finished game of noughts and crosses.')],
      ['bistroTable',8.58,7.65,1.47,1.31],['chair',6.93,7.4,1.33,1.35,'window-seat',sit('Sit at the café table')],
      ['chair',10.24,7.51,1.35,1.37,'table-seat',sit('Take the corner seat')]
    ]
  },
  cowork:{
    sign:'315WORK',finish:'oak',accent:'#9a5270',
    fixtures:[
      ['booth',.52,.58,1.72,1.77,'call',sit('Use the call booth')],
      ['booth',2.51,.58,1.72,1.77,'call2',sit('Use the quiet booth')],
      ['library',7.79,.48,3.54,1.06,'swap',inspect('Browse the book exchange','A pencil note in the front cover reads “Take one, leave one in its place.”')],
      ['shared',2.51,4.21,5.36,1.92,'island',toggle('Switch the shared desk lights')],
      ['palm',.49,4.72,1.36,1.48],['plant',9.14,4.51,.81,.79],
      ['couch',.62,7.45,2.52,1.45,'cowork-seat',sit('Settle into the sofa')],
      ['carrom',3.65,7.48,1.79,1.64,'carrom',{action:'play',label:'Play carrom',edge:'right'}],
      ['podcast',7.53,7.48,3.61,1.62,'audio',toggle('Switch the recording light','back')],
      ['chair',10.11,3.68,1.36,1.4,'reading-seat',sit('Sit beside the library')]
    ]
  },
  optics:{
    sign:'OPTICS',finish:'porcelain',accent:'#27858c',
    fixtures:[
      ['camera',.59,.62,3.76,1.86,'studio',toggle('Switch the photo booth lights')],
      ['parts',.55,3.52,1.12,2.49,'lenses',inspect('Read the drawer labels','Wide angle · Macro · Polarising filters · A small cloth for every lens.','right')],
      ['lightbox',3.87,4.63,3.53,1.69,'colour',toggle('Switch the colour proofing table')],
      ['optics',7.82,.72,3.62,1.64,'prism',toggle('Switch the prism display')],
      ['glass',9.28,3.75,2.28,.13],['plant',10.41,4.19,.86,.84],
      ['lensRig',8.13,5.1,1.9,1.52,'lens',inspect('Focus the lens','Align the test image and save a print.','right')],
      ['flatFile',.58,7.82,3.71,1.28,'proofs',inspect('Browse the sample prints','Three night photographs show the same window under different street lights.','back')],
      ['desk',7.28,7.44,3.9,1.69,'grade',toggle('Switch the grading monitors','back')]
    ]
  },
  conference:{
    sign:'AUDITORIUM',finish:'theatre',accent:'#87414a',
    fixtures:[
      ['stage',.52,.62,3.93,1.72,'slides',toggle('Switch the projection screen')],
      ['lectern',.64,2.68,.89,.77,'mic',toggle('Switch the lectern microphone','right')],
      ['projector',4.66,4.38,1.12,1.16,'projector',inspect('Screen a Biz Bay edit','Play a clip from the editing room.','right')],
      ['galleryRow',.72,4.72,3.7,1.04,'row1',sit('Take a front row seat')],
      ['galleryRow',.72,6.71,3.7,1.04,'row2',sit('Sit in the auditorium')],
      ['glass',7.24,3.08,.12,2.72],['glass',7.24,7.35,4.27,.12],
      ['meeting',8.38,3.49,2.97,2.51,'minutes',inspect('Read the roundtable agenda','Hall B · A panel on Pune’s changing skyline, followed by questions from the floor.')],
      ['flatFile',7.82,.62,3.52,1.27,'programmes',inspect('Take a programme','Hall A · Photography and evening light. Hall B · New views of Pune.')],
      ['plant',10.48,8.11,.96,1.03],['orchids',6.52,8.16,3.31,1.19]
    ]
  },
  tech:{
    sign:'FLYTBASE',finish:'graphite',accent:'#347ab9',
    fixtures:[
      ['rack',.48,.48,1.62,1.47,'rack',toggle('Switch the status lights')],
      ['rack',2.25,.48,1.62,1.47,'rack2',toggle('Switch the network display')],
      ['glass',4.25,.38,.12,2.65],['plant',.48,3.35,.86,.91],
      ['dronePad',2.39,3.38,2.24,2.06,'drone',inspect('Launch camera drone','Inspect the skyline from above.','right')],
      ['video',7.86,.41,3.69,1.07,'status',toggle('Switch the video wall')],
      ['console',7.62,3.87,3.82,1.78,'console',toggle('Switch the telemetry consoles')],
      ['model',1.28,6.04,3.54,2.44,'model',toggle('Switch the city model lights')],
      ['benchGreen',7.18,7.64,2.51,1.02,'tech-seat',sit('Take a break')],
      ['palm',10.16,7.74,1.34,1.39]
    ]
  },
  roof:{
    finish:'terrace',accent:'#418575',
    fixtures:[
      ['tank',.71,.69,2.12,1.93,'cistern',inspect('Check the rain tank','A green needle on the side marks the last monsoon’s high-water line.')],
      ['fan',3.14,.62,1.35,1.42,'fan',toggle('Switch the cooling fan')],
      ['solar',8.18,.73,3.03,1.74,'sun',inspect('Inspect the solar panels','The tilt stands face away from the lift tower. The meter counts rooftop power.')],
      ['orchids',.51,4.4,3.19,1.13],['plant',10.51,3.61,.85,.86],
      ['scope',.85,7.49,1.05,1.16,'panorama',lookout],
      ['benchGreen',2.45,7.42,2.58,1.11,'roof-seat',sit('Sit on the roof')],
      ['coveredSeat',7.26,7.42,2.57,1.11,'sky-seat',sit('Sit under the canopy')],
      ['lightSwitch',7.55,5.49,.54,.46,'roof-lights',toggle('Switch the terrace lights','left')],
      ['lowTeaTable',8.4,5.37,1.59,.89],
      ['palm',10.34,7.57,1.31,1.43]
    ]
  },
  garage:{
    garage:true,finish:'concrete',accent:'#e3a03d',
    fixtures:[
      ['pillar',.55,.48,.73,.75],['pillar',4,.44,.55,.7],
      ['bollard',7.85,6.12,.29,.28],['bollard',11.41,6.13,.29,.28],['pillar',10.99,8.36,.64,.65],
      ['charger',.48,2.2,.68,.94,'charge',toggle('Switch the charging beacon')],
      ['hatch',1.7,.96,1.99,3.49,'locate',toggle('Switch the blue car lights')],
      ['sedan',.86,6.62,3.98,1.99,'unlock',toggle('Switch the white car lights','right')],
      ['meter',7.19,7.25,.91,.83,'meter',inspect('Read the parking meter','Visitor parking · Bay 03 is free. Follow the yellow arrows up the ramp.','left')],
      ['visitorBay',2.61,10,4.82,2.67],
      ['guardrail',8.05,1.68,.18,4.18],['guardrail',11.63,1.68,.18,4.18],
      ['rampSign',8.3,.5,3.29,.12,'ramp',{action:'exit',label:'Walk up the ramp to Baner',edge:[9.94,1.35]}]
    ]
  },
  // Neighbouring offices share small fixtures and still have distinct silhouettes.
  bizbay:{
    sign:'B-102 STUDIO',finish:'graphite',accent:'#aa4954',
    fixtures:[
      ['cinema',.48,.37,3.79,1.13,'films',toggle('Play the edit preview')],
      ['podcast',.61,3.22,3.68,1.45,'mixer',toggle('Change the live recording light')],
      ['booth',7.85,.49,1.69,1.77,'voice',toggle('Switch the voice booth light')],
      ['parts',10.21,.62,1.16,2.34,'kit',inspect('Read the equipment labels','Headphones, camera batteries, two spare cables and an old clapperboard.')],
      ['filmSet',7.61,4.45,3.78,2.73,'lighting',toggle('Switch the studio softboxes','left')],
      ['desk',.56,7.22,3.85,1.78,'edit',toggle('Edit a local video','back')],
      ['benchGreen',7.87,8.02,2.55,.94,'screening',sit('Watch the studio session')],['plant',10.69,8.14,.84,.83]
    ]
  },
  imperia:{
    sign:'SHOWROOM',finish:'oak',accent:'#6f527b',
    fixtures:[
      ['textiles',.59,.54,3.68,1.13,'colours',inspect('Inspect the woven patterns','Three sample cards pair handwoven fabrics with light, smoked and dark wood.')],
      ['library',7.69,.56,3.56,1.04,'catalogue',inspect('Read the furniture catalogue','The display corners show the same table in two different materials.')],
      ['lampStand',.59,3.25,.85,.83,'floorlamp',toggle('Switch the reading lamp')],
      ['couch',1.79,3.75,2.49,1.43,'sofa',sit('Try the display sofa')],
      ['lowTeaTable',2.11,6.41,1.57,.93],
      ['plant',.63,7.11,.84,.86],['orchids',.82,8.49,3.36,1.03],
      ['chair',7.43,3.92,1.35,1.45,'chair-a',sit('Try the lounge chair')],
      ['chair',9.25,3.92,1.35,1.45,'chair-b',sit('Try the armchair')],
      ['lampStand',10.94,4.64,.72,.84,'lamp2',toggle('Switch the floor lamp')],
      ['lightbox',7.46,7.49,3.57,1.54,'board',toggle('Illuminate the colour samples','back')]
    ]
  },
  cpcb:{
    sign:'AIR LAB',finish:'porcelain',accent:'#2b7b78',
    fixtures:[
      ['airStation',.62,.61,2.19,1.65,'cleanAir',toggle('Switch the monitoring console')],
      ['rack',3.21,.69,1.22,1.48,'logger',toggle('Switch the data logger display')],
      ['desk',7.73,.71,3.83,1.76,'records',toggle('Switch the data screens')],
      ['glass',.45,3.75,3.19,.14],
      ['flatFile',.55,5.29,3.5,1.21,'reports',inspect('Inspect the field notebooks','A hand-drawn chart compares last year’s dry season with the monsoon.')],
      ['cart',.65,8.18,1.53,.95],['plant',3.23,8.14,.83,.89],
      ['glass',7.41,4.77,.13,3.15],
      ['electronics',8.05,5.05,3.46,1.61,'bench',toggle('Switch the test display')],
      ['benchGreen',8.19,8.02,2.57,.96,'bench-seat',sit('Sit by the equipment bay')]
    ]
  },
  weatherDeck:{
    finish:'terrace',accent:'#345b73',
    fixtures:[
      ['weatherMast',.83,.83,1.44,1.57,'weather',toggle('Switch the weather mast beacon')],
      ['gauge',3.06,.87,1.1,1.31,'gauge',{action:'gauge',label:'Read the rain gauge'}],
      ['airStation',8.71,.81,2.16,1.63,'sensor',toggle('Switch the roof sensor display')],
      ['solar',.98,5.36,3.06,1.77,'panels',inspect('Read the equipment label','Solar power for the weather station and rooftop sensors.','right')],
      ['benchGreen',1.45,8.19,2.48,.95,'observation',sit('Sit on the observation deck')],
      ['scope',9.84,4.65,1.06,1.18,'panorama',lookout],
      ['orchids',7.11,7.98,3.69,1.23]
    ]
  },
  abz:{
    sign:'DESIGN',finish:'linen',accent:'#416ca0',
    fixtures:[
      ['model',.65,.72,3.58,2.48,'architects',toggle('Light the architectural model')],
      ['draft',7.72,.62,3.89,1.6,'draft',toggle('Switch the drawing lamp')],
      ['flatFile',.64,5.36,3.6,1.21,'archive',inspect('Open the plan drawer','Tracing paper overlays the original pencil sketches for a courtyard.')],
      ['plotter',.69,7.94,3.47,1.22,'print',toggle('Run the plan printer','right')],
      ['shared',6.95,5.4,4.26,1.84,'desks',toggle('Switch the studio lights','back')],
      ['benchGreen',7.13,8.26,2.5,.94,'bench',sit('Sit beside the model plans')],
      ['plant',10.28,8.15,.84,.8],['palm',10.06,2.97,1.36,1.38]
    ]
  },
  park:{
    sign:'BUSINESS PARK',finish:'oak',accent:'#518152',
    fixtures:[
      ['library',.61,.49,3.56,1.1,'books',inspect('Read a field guide','An old guide to the trees of Pune. A pressed leaf marks the gulmohar page.')],
      ['orchids',7.92,.68,3.43,1.23],['palm',.65,3.31,1.38,1.46],
      ['meeting',3.27,4.13,3.02,2.41,'huddle',inspect('Read the planting plan','The team is choosing shade trees for the footpath.')],
      ['desk',7.67,4.49,3.86,1.82,'desk',toggle('Switch the landscape monitors')],
      ['couch',.69,7.42,2.5,1.46,'corner',sit('Sit in the garden lounge')],
      ['lowTeaTable',3.44,7.86,1.61,.96],['orchids',7.73,7.93,3.28,1.31]
    ]
  },
  siemens:{
    sign:'AUTOMATION',finish:'graphite',accent:'#218889',
    fixtures:[
      ['video',.62,.53,3.72,1.12,'network',toggle('Switch the energy dashboard')],
      ['console',.62,3.22,3.82,1.75,'control',toggle('Switch the control screens')],
      ['rack',7.88,.68,1.61,1.49,'rack',toggle('Switch the relay indicators')],
      ['rack',9.71,.68,1.61,1.49,'rack2',toggle('Switch the power display')],
      ['robot',8.15,5.38,2.94,2.55,'demo',toggle('Run the robot demo')],
      ['electronics',.7,7.27,3.91,1.67,'scope',toggle('Switch the electronics bench','back')],
      ['cart',4.95,7.37,1.51,.96],['plant',10.47,3.39,.89,.85]
    ]
  }
};
const amarLayouts=['lobby','team','engineering','cafeteria','cowork','optics','conference','tech','roof','garage'];

// A shared stairwell connects the accessible portions of each storey.
// The two values are its back and front cut lines on the east side.
const wings={
  lobby:[3.97,9.88],team:[2.76,8.14],engineering:[3.78,9.75],cafeteria:[.38,8.07],
  cowork:[.11,9.91],optics:[2.15,8.75],conference:[1.16,9.83],tech:[3.57,8.49],garage:[6.23,10],
  bizbay:[2.26,9.85],imperia:[1.33,8.38],cpcb:[3.38,9.55]
};
const lobbyPlan={finish:'atrium',accent:'#357975',fixtures:amarLobby,entry:true};
const serviceGoods={
  lobby:[['plant',13.8,8.56,.85,.84]],
  team:[['plant',14.12,3.07,.73,.75]],
  engineering:[['cart',12.72,8.33,1.57,.99]],
  cowork:[['readingTable',12.29,.71,2.56,1.35],['orchids',12.36,8.42,2.53,.98]],
  conference:[['usher',12.4,1.67,2.34,.7],['plant',14.05,8.44,.8,.91]],
  bizbay:[['plant',13.8,8.5,.9,.84]],
  imperia:[['textiles',12.24,1.59,2.71,1.07]],
  cpcb:[['cart',12.61,8.19,1.49,.97]]
};
const windowFinish={
  team:'planter',engineering:'tools',cafeteria:'pendant',cowork:'planter',optics:'shade',
  conference:'curtains',tech:'shade',bizbay:'acoustic',imperia:'pendant',cpcb:'shade'
};

function withStairs(base,stop,floor,layout,plan,walls,lift){
  const wing=wings[layout],top=base.areas[0].openAir;
  const number=stop.id==='amar'?amarPlans[floor][1][0]:top?'R':floor||'G';
  const stair={action:'stairs',label:'Take the stairs',number,finish:plan.finish};
  const steps=top?['steps',7.71,3.24,1.97,2.09,'stairs',{...stair,edge:'left'}]:
    ['steps',12.64,plan.garage?6.45:4.16,2.19,plan.garage?2.16:2.62,'stairs',stair];
  const placement=usePoint(steps);
  const options={plan:{...plan,wing},walls,lift,stairLanding:[placement.x,placement.y]};
  const fixtures=[...plan.fixtures,steps,...(serviceGoods[layout]||[])];
  if(wing){
    const [back,front]=wing;
    options.bounds=[0,0,15.2,10];
    options.walls=walls.filter(w=>w.x!==12);
    const edge=(x,y,endX,endY,style='sill')=>options.walls.push({x,y,endX,endY,style,area:0});
    if(!plan.garage){
      edge(12,0,12,back);
      // The recessed core has no exterior window. Sunlight belongs to the main facade.
      edge(12,back,15.2,back,'inside');
      if(front<10)edge(12,front,12,10);
    }
    edge(15.2,back,15.2,front);
    edge(12,front,15.2,front);
  }
  const finish=floor&&windowFinish[layout];
  if(finish==='curtains'||finish==='acoustic'){
    // Blackout walls should not cast the bright pattern of an uncovered window.
    options.walls=options.walls.map(w=>!w.x&&!w.endX?{...w,style:'inside'}:w);
  }
  const scene=furnish(base,fixtures,options);
  if(finish){
    // Hang trim on the wall rather than consuming walkable floor or tap space.
    const span=base.frontSize[1]/3;
    for(let i=0;i<3;i++)scene.items.push(['windowTrim',.06,i*span,.07,span,null,{finish,index:i}]);
  }
  if(wing){
    const [back,front]=wing;
    scene.solids.push([12,0,15.2,back]);
    if(front<10)scene.solids.push([12,front,15.2,10]);
  }
  if(layout==='lobby'){
    scene.entries={front:scene.spawn,...lobbyDoors};
    scene.features=scene.features.map(f=>f.id==='front-door'?{...f,label:'Exit to Baner Road',range:1.85}:f);
    scene.badgeGate=[7.05,3.62,8.41,3.81];
    scene.solids.push([3.78,2.68,4.28,3.17],scene.badgeGate);
  }
  return scene;
}

export function setBadgeAccess(scene,enabled){
  if(!scene.badgeGate)return;
  const i=scene.solids.indexOf(scene.badgeGate);
  if(enabled&&i!==-1)scene.solids.splice(i,1);
  else if(!enabled&&i===-1)scene.solids.push(scene.badgeGate);
}

export function officePlan(base,stop,floor){
  const amar=stop.id==='amar';
  const lift={...base.lift,building:'clinic'};
  if(amar&&!floor){
    const walls=base.walls.filter(w=>(w.y!==0||w.x<=base.lift.x)&&!(w.x===0&&w.endX===0));
    walls.push({x:0,y:0,endX:0,endY:3.57,style:'outside',area:0},{x:0,y:5.52,endX:0,endY:10,style:'outside',area:0});
    return withStairs(base,stop,floor,'lobby',lobbyPlan,walls,lift);
  }
  if(!floor&&visitorAreas[stop.id]){
    const plan=visitorAreas[stop.id];
    return withStairs(base,stop,floor,stop.id,plan,base.walls,lift);
  }
  if(!floor){
    const extra={
      abz:[['model',7.62,5.42,3.54,2.36,'lobby-model',toggle('Light the model','left')],['plant',.61,4.72,.82,.86]],
      park:[['orchids',7.36,4.76,3.65,1.27],['palm',.57,4.51,1.36,1.46],['palm',7.1,7.45,1.38,1.44]],
      siemens:[['robot',7.69,4.72,2.88,2.52,'robot',toggle('Run the display arm','left')],['plant',.61,5.38,.83,.87]]
    };
    return furnish(base,lobby.concat(extra[stop.id]||extra.park),{lift});
  }
  const layout=amar?amarLayouts[floor]:stop.id==='cpcb'&&floor===2?'weatherDeck':stop.id;
  const plan=offices[layout]||offices.team;
  const walls=plan.garage?[]:base.walls;
  if(officeVisits[stop.id])return withStairs(base,stop,floor,layout,plan,walls,lift);
  return furnish(base,plan.fixtures,{plan,walls,lift});
}

// The centre of the garage ramp rises towards the exit. Keep this same
// profile for both the projected concrete and the player's feet.
export function rampHeight(x,y){
  if(x<8.1||x>11.82)return 0;
  return Math.max(0,Math.min(21,(5.86-y)*4.8));
}
