// The ground corners are indexed after exterior(). The approaches belong to
// the storefront, even where different tenants share an upper-floor lobby.
const pancard='Pancard Club Road',sus='Sus Road';
export const southwest={
  1389631802:{name:'66 High Street Square',front:14,road:pancard,draw:square,doors:[
    ['Vimokana',454.7,840.1,0,1,.84,1,8],
    ['Nua Studio',458.7,839,0,1,.84,1,10],
    ['Sure9 Fertility',459.9,839.5,0,1,.66,.84,10],
    ['Elite Hospital',464.1,838.3,0,1,.79,1,12],
    ['66 High Street Square',470.1,837.9]
  ]},
  // Street View from (568,829) sees the west corner to the east. Microsoft
  // roof and Open Buildings height agree. Inset the steps from the kerb.
  1197656543:{name:'Westport',front:2,height:36.8,road:pancard,draw:westport,
    poly:[[577.5,966.5],[594.6,966.2],[596.2,842.7],[575.2,844.9]],doors:[
    ["McDonald's Westport",587.5,841.8,0,1,.84],
    ['UrbanWrk Westport',584,841.4,0,1,.61,.84],
    ['Westport',579.9,842.5,0,1,0,.61]
  ]},
  1346027626:{name:'Platinum Medical Store',front:0,height:12.8,draw:platinumStore,road:pancard,doors:[
    ['Platinum Super Store',610.1,836.8,0,1,.68],
    ['Platinum Medical Store',608.1,837.4,0,1,0,.68]
  ]},
  // Temporary roofs on the north side of the road opposite Westport.
  [-5440]:{name:'Bagwan Bandhu Ambewale',front:0,height:4.4,road:pancard,draw:market,
    poly:[[532,827],[551,821.9],[549.2,815.2],[530.3,820.3]],doors:[
      ['Bagwan Bandhu Ambewale',540,826.9]
    ]},
  [-5441]:{name:'Om Cycles',front:0,height:4,road:pancard,draw:cycles,
    poly:[[552,821.7],[558.1,820.1],[556.5,814.4],[550.5,816.3]],doors:[['Om Cycles',555,822.5]]},
  [-5444]:{name:'Mobile Hub',front:0,height:3.9,road:pancard,draw:repairs,
    poly:[[558.8,819.9],[589.1,811.3],[587.4,804.4],[557,813.4]],doors:[
      ['Mobile Hub',565.5,819.8,.14,.3],
      ['Om Sai Auto Care',577.4,816.6,.53,.68],
      ['Balaji Bhel',582.5,815.4,.68,.86],
      ['Shri Balaji Cycle Mart',587.4,813.6,.86,1]
    ]},
  1307015557:{name:'Arthashree',front:4,height:10.7,road:pancard,draw:arthashree,doors:[
    ['HDFC Bank Pancard Club Road',320,907.4,0,1,.68],
    ['Arthashree',313.2,910.5,0,1,0,1,0]
  ]},
  1389631918:{name:'Ek Onkar Paradise',front:2,height:14.4,road:pancard,draw:onkar,doors:[
    ['Axis Bank Pancard Club Road',299.7,912.2,0,1,.73],
    ['Apollo Dental Pancard Club Road',302.9,912.1,0,1,.48,.73],
    ['HealZen',301.1,911.3,0,1,.22,.48],
    ['Ek Onkar Paradise',307.3,917,0,1,0,1,1]
  ]},
  359741093:{name:'Swojas Solitaire',front:0,road:pancard,draw:solitaire,doors:[
    ['Sleepwell Pancard Club Road',-102,947.1,0,.45,.73],
    ['Swojas Solitaire',-73.4,945,.45,1]
  ]},
  871872304:{name:'Sunset Avenue',front:1,road:pancard,draw:avenue,doors:[['Sunset Avenue',-48.5,944.1]]},
  635393322045:{name:'Sandwich Express Pancard Club Road',front:5,road:pancard,draw:salon,doors:[
    ['SRK Hair Salon',-68,969.1,0,.47],['Krishna Furnishing',-72.5,969.3,.47,1],
    ['Sandwich Express Pancard Club Road',-76.6,971.9,0,.59,0,1,7],
    ['Magic Crease',-79.5,972,.59,1,0,1,7]
  ]},
  1389631909:{front:2,draw:timber,doors:[]},
  359698474:{name:'Platinum Clinic',front:9,road:pancard,draw:clinic,doors:[
    ['Platinum Clinic',1125.7,685.6,0,.25],
    ['The Moustache Laundry Pancard Club Road',1131,685.6,.25,.5],
    ['Enamel',1142,686.1,.75,1]
  ]},
  1533253986:{name:'Ganga Acropolis',front:1,height:30,road:'Baner–Sus',draw:acropolis,doors:[
    ['The Blush & Beard',-791.3,1080,0,.33,.84],
    ['Om Dairy',-790,1076,.33,.66,.84],
    ['Studio-8',-788.8,1071.7,.66,1,.84],
    ['Pulse Medico',-790.9,1065.5,0,1,.84,1,3],
    ['Fresh Mart',-785,1061.8,0,.25,.84,1,5],
    ['Marvel Furnishing',-784.4,1059.1,.25,.5,.84,1,5],
    ["Dr. Meenakshi's",-783.8,1056,.5,.75,.84,1,5],
    ['Kanhiaya Fresh Mart',-780.9,1046.5,0,.47,.84,1,9],
    ['Shri Vinayak Stationery & Gift Toys',-779.5,1042.9,.47,1,.84,1,9],
    ['Ganga Acropolis',-782.4,1038.2,0,1,0,1,11]
  ]},
  1494542216:{name:'Platinum 9',front:7,road:sus,draw:platinumNine,doors:[
    ['Vrundavan Dining Hall',-303.8,1952.4,0,.21,.84],
    ['Kiga Ice Cream',-298.1,1953.9,.21,.39,.84],
    ['Shiv Sagar Sus Road',-287.2,1956.2,.55,1,.84],
    ['Platinum 9',-294.2,1954.1,.39,.55]
  ]},
  1494542217:{name:'Baner Business Bay',front:3,road:sus,draw:businessBay,doors:[
    ['Pizza Hut Sus Road',-254.1,1957.4,0,.34,.82],
    ['Lenskart Sus Road',-247.6,1958.3,.34,.67,.82],
    ['Baner Business Bay',-239.6,1959.3,0,1,0,.82]
  ]},
  // The tower is absent from the OSM roofs. The service loop, public
  // entrances and commercial pins constrain its footprint on all four sides.
  [-5442]:{name:'Eleven West by Panchshil',front:1,height:42,road:pancard,draw:eleven,
    poly:[[1181,1090],[1214.8,1088],[1217.7,1026],[1179.9,1026.5]],doors:[
      ['Pind Punjab',1217.4,1048.5,.53,.75,.857],
      ['WeWork',1216.8,1071,0,1,0,.857],
      ['Eleven West by Panchshil',1216.3,1081.3,0,.53,.857]
    ]},
  [-5443]:{name:'Elite Physiotherapy Clinic',front:0,height:16.4,road:'Supreme Estia Road',draw:physio,
    poly:[[1200.6,1178.2],[1187.3,1179.1],[1188.2,1191.8],[1201.6,1190.8]],doors:[
      ['Elite Physiotherapy Clinic',1198.3,1176.4,0,.42],
      ['Vibes & Beats',1193.6,1176.6,.42,.72],
      ['Manisha Laundry',1189.2,1177,.72,1]
    ]},
  871896955:{name:'Supreme Amadore',front:3,height:53,road:'Supreme Estia Road',draw:amadore,doors:[
    ['Supreme Amadore',1155,1189.8]
  ]},
  1460703526:{name:'Ambrosia Galaxy',front:2,road:'Baner High Street',draw:galaxy,doors:[
    ['Ambrosia Galaxy',550.5,1346.4],
    ['LookWell Salon',511.9,1373.1,.12,.42,.84,1,1]
  ]},
  1389631899:{name:'Smartworks M-Agile',front:1,road:'Baner High Street',draw:agile,doors:[
    ['The Studs',517.3,1140.7,.03,.115,.898],
    ['Beer & Beans',516.4,1130.1,.115,.177,.898],
    ['Cafe Amico',514.8,1115.2,.223,.275,.898],
    ['Fun Amico',514.3,1108.4,.275,.325,.898],
    ['Chai Bar Bar',513.5,1099.9,.325,.4,.898],
    ['Smartworks M-Agile',508.6,1152.6,0,1,0,1,0]
  ]},
  // A second unrecorded building inside the hospital's mapped service road.
  [-5445]:{name:'IIMS Hospital',front:1,height:16.6,road:'Baner High Street',draw:hospital,
    poly:[[481.7,991],[505.1,987.6],[501.9,959.3],[478.7,962.5]],doors:[
      ["Dr. Todkar's Multispeciality Hospital",505.8,981.8,0,.38,.56],
      ['IIMS Hospital',505.6,972.4,0,1,0,.56],
      ['Chhatrapati Shivaji Maharaj Paramedical and IT College',504.3,964.3,.66,1,.56]
    ]},
  359741219:{name:'Siddhant Courtyards',front:5,road:'Baner High Street',draw:courtyards,doors:[
    ['Siddhant Courtyards',531.2,1179.1]
  ]},
  1389902982:{name:'Platinum Super Market',front:2,road:'Baner–Sus',draw:platinumMarket,doors:[
    ['Platinum Super Market',-530.8,1139.2,.123,.46],
    ['Rama Ladies Beauty Parlour',-536.8,1142.2,.46,.595],
    ["Unique Men's Parlour",-541.1,1144.4,.595,.73],
    ['The Spot',-545.1,1146.5,.73,.843],
    ['Wok Grill',-549.2,1148.8,.843,1]
  ]},
  // The continuous west-facing glass and stairs occupy the full edge of the
  // Microsoft roof. The old split polygon cut the steps and entrance away.
  // K.K's Cafe already has its own activity and trip pin in makeStops.
  1534156149:{name:'Treza Business Hub',front:0,road:'Baner Annex',draw:treza,
    poly:[[-789.4,1183.2],[-815.3,1234.3],[-815,1238.1],[-802.4,1244.4],
      [-790.1,1233],[-781,1215.1],[-775.8,1217.7],[-764.6,1195.7]],doors:[
    ['Meesah',-805.4,1210.4,.41,.69,.65],
    ['Axis Bank Treza',-813.1,1225.4,.69,1,.73],
    ['Treza Business Hub',-804.6,1207.9,0,1,0,.65]
  ]}
};

// A fraction along a wall, a fascia, the interior seen through its glass.
function shop({w,h,r,sign,display},y,left,right,bg,title,fg,style='glass',size=.6){
  const x=left*w,b=(right-left)*w,band=(h-y)*.31;
  display(x+1,y+band,b-2,h-y-band,style);
  sign(x,y,b,band,bg,title,fg,size);
  r(x,y+band,1,h-y-band,'#615a55');
}
function louvres({r},x,y,w,h,c,step=4){
  r(x,y,w,h,'#232833');
  for(let i=1;i<h;i+=step){
    r(x,y+i,w,step*.51,c);
    r(x,y+i,w,1,'#ffffff20');
  }
}
function cross({r},x,y,d,color){
  r(x-d*.15,y-d*.5,d*.3,d,color);r(x-d*.5,y-d*.15,d,d*.3,color);
}

function square(a,i){
  const {w,h,r,night,glass,white,cornice,text,gold,sign,figure}=a;
  const u=h*.65;
  r(0,0,w,h,night?'#3f3f47':'#786857');
  if(i===7||i===15||i>=8&&i<=14&&i%2===0){
    // Reflecting fins alternate across the three staggered returns.
    const n=Math.max(3,Math.round(w/h*19)),d=w/n;
    glass(0,0,w,u,n,6,'#6c9ebc','#1a354f',true);
    for(let j=0;j<n;j++){
      const x=j*d;
      r(x,0,d*.23,u,j%3?'#26323b':'#785744');
      if(j%4===0)r(x+d*.23,0,d*.77,u,night?'#16316775':'#1857be85');
      if((j+i)%5===2)r(x,u*.18,d*.48,u*.82,'#c0a382');
    }
    if(i===8||i===15){
      r(0,0,w*.56,u,night?'#493b3d':'#6b483c');
      for(const f of [.07,.34])r(w*f,0,w*.088,u,white);
    }
    if(i===10||i===12||i===14){
      const side=i===10?0:w-h*.013;
      r(side,u*.18,h*.013,u*.82,white);r(0,u*.18,w,h*.016,white);
      r(i===14?w*.27:0,u*.66,w*.73,h*.015,white);
    }
    glass(0,u,w,h*.191,n,2,'#9da49c','#575d60');
    louvres(a,0,u,w,h*.062,'#414449');
    louvres(a,0,h*.777,w,h*.039,'#42464b');
    for(const f of [.646,.707,.777,.816])cornice(h*f,h*.009);
    if(i===7||i===15)glass(0,h*.837,w,h*.163,n,1,'#786f66','#353737');
  }else if(w>h*.13)glass(2,h*.08,w-4,u,3,6,'#79929b','#354355');
  if(i===9||i===11||i===13){
    glass(0,0,w,u,2,6,'#6587a0','#2a4859');
    glass(0,u,w,h-u,2,4,'#b8b1a3','#514a43');
    for(const f of [.646,.707,.777,.816])cornice(h*f,h*.009);
    r(0,h*.85,w,h*.044,i===9?'#212c49':i===11?'#73513c':'#164a8e');
  }
  if(i===8||i===10){
    text(i===8?'Sure9':'सुरे नाईन',w*.5,h*.685,w*.9,h*.032,'#e65d64');
    r(0,h*.716,w,h*.061,'#efe3ce');
    a.poly('#b64049',0,h*.773,w,h*.768,w,h*.753,0,h*.767);
    for(let j=0;j<3;j++)figure(w*(.22+.27*j),h*.768,h*.043,['#ae5241','#668b85','#db9c61'][j]);
    sign(0,h*.781,w,h*.03,i===8?'#20294a':'#836246',i===8?'विमोकाना':'Innovation Care',gold);
    shop(a,.849*h,0,1,i===8?'#182847':'#776049',i===8?'VIMOKANA':'Nua Studio',i===8?'#ffa961':gold,i===8?'dress':'glass');
  }else if(i===12){
    shop(a,.85*h,0,1,'#164a8e','',white);
    text('Elite Hospital',w*.57,h*.874,w*.78,h*.027,'#edf8fb');
    cross(a,w*.09,h*.874,h*.019,white);
    text('24/7',w*.39,h*.928,w*.29,h*.013,'#e85c48');
    text('PHARMACY',w*.4,h*.943,w*.68,h*.013,'#89d59d');
    for(let k=0;k<4;k++)r(1,h-3*k-3,w-2,2,k%2?'#a0816d':'#655248');
  }else if(i===14){
    shop(a,.85*h,0,1,'#313436','',white);
    sign(.046*w,.828*h,w*.91,h*.042,'#223752','ELITE HEALTHCARE',white,.46);
    louvres(a,0,h*.87,w,h*.036,'#535054');
    for(let k=0;k<4;k++)r(1,h-3*k,w-2,2,k%2?'#918b82':'#4f504f');
  }
}
function westport(a,i){
  const {w,h,r,night,glass,sign,text,white,gold,display}=a;
  const front=i===2,side=i===3;
  const columns=Math.max(4,Math.round(w/h*16)),u=h*.62;
  r(0,0,w,h,night?'#282733':'#493932');
  glass(0,0,w,u,columns,6,'#7a9aaa','#253347',true);
  for(let k=0;k<6;k++){
    const y=u*k/6;
    r(0,y,w,h*.018,side?'#8e684e':'#384454');
    r(0,y,w,1,'#a4acac');
    if(!side){
      for(let j=0;j<3;j++)r(0,y+h*(.006+j*.011),w,h*.006,k%2?'#41858e':'#ce9234');
    }
  }
  const frame=night?'#66666c':'#d2cec1';
  r(0,0,w,h*.032,frame);r(w-h*.022,0,h*.022,u,frame);
  if(front)r(0,0,h*.022,u,frame);
  r(0,u,w,h*.022,frame);
  const n=Math.max(4,Math.round(w/h*9));
  for(let j=0;j<n;j++){
    const x=j*w/n;
    louvres(a,x,h*.651,w/n-1,h*.168,'#674538');
    r(x,h*.646,h*.013,h*.196,'#93684c');
    if(j%2)r(x+h*.024,h*.646,h*.008,h*.196,'#916349');
  }
  display(0,h*.872,w,h*.128,front?'food':'glass');
  if(!front)return;
  glass(0,h*.761,w,h*.079,10,1,'#614840','#272528');
  sign(.27*w,h*.727,.39*w,h*.034,'#4f3430','URBANWRK','#ec6747',.63);
  r(0,h*.834,w,h*.055,'#1f2024');
  text('M',w*.526,h*.86,w*.102,h*.045,gold);
  text("McDonald's",w*.297,h*.862,w*.335,h*.029,white);
  text('मॅकडोनल्ड्स',w*.743,h*.862,w*.305,h*.023,white);
}
function platinumStore(a,i){
  const {w,h,r,glass,cornice,white}=a;
  r(0,0,w,h,white);
  const n=Math.max(2,Math.round(w/h*3));
  for(let k=0;k<3;k++){
    const y=h*(.04+.218*k),d=w/n;
    for(let j=0;j<n;j++){
      const x=j*d;
      const tone=j%2?'#748787':'#9e9f82';
      r(x,y,d*.96,h*.207,tone);
      glass(x+2,y+2,d*.91-3,h*.154,3,2,'#79abc2','#264962');
      r(x+2,y+h*.159,d*.87,1,'#eef0d5');
    }
    cornice(y+.198*h,h*.013);
  }
  if(i<2){
    shop(a,.69*h,0,1,'#f0e8d7',i?'PLATINUM SUPER STORE':'प्लॅटिनम सुपर स्टोअर','#b33832','goods');
    for(let j=0;j<16;j++)r(w*j/16,h*.785,w/16,h*.043,j%2?'#799aa9':'#d5cabc');
  }
}

function market(a,i){
  const {w,h,r,night,sign,text,random,poly}=a;
  louvres(a,0,0,w,h,'#53605e');
  if(i!==0)return;
  sign(0,0,w*.63,h*.38,'#262128','BAGWAN','#ffe358',.54);
  text('BANDHU AMBEWALE',w*.32,h*.335,w*.35,h*.093,'#f47945');
  sign(.63*w,0,w*.37,h*.38,'#307957','बागवान','#ffe46a');
  for(const x of [.025,.52]){
    poly('#eed8ad',w*x,h*.35,w*x,h*.14,w*(x+.04),h*.056,w*(x+.08),h*.14,w*(x+.08),h*.35);
    r(w*(x+.013),h*.16,w*.054,h*.19,'#bc814e');
  }
  r(0,h*.39,w,h*.61,'#382825');
  for(let j=0;j<9;j++){
    const x=j*w/9;
    r(x,.4*h,w/11,2,night?'#ffc46e':'#9c8d65');
    r(x,h*.736,w/9-1,h*.252,j%2?'#98523c':'#b88a4f');
    for(let k=0;k<23;k++){
      const c=['#d2972c','#cf6332','#cfae42','#82923a'][j%4];
      const u=x+random()*(w/9-5),v=h*(.64+random()*.14);
      r(u,v,4,3,c);r(u,v,2,1,'#f7d582');
    }
  }
}
function cycles(a,i){
  const {w,h,r,sign,line}=a;
  louvres(a,0,0,w,h,'#67635c');
  if(i!==0)return;
  sign(0,0,w*.45,h*.35,'#b2392b','ओम सायकल्स');
  sign(w*.45,0,w*.55,h*.35,'#eee3d3','OM CYCLES','#253542');
  r(0,h*.35,w,h*.65,'#302c2b');
  for(let j=0;j<6;j++){
    const x=w*(j+.55)/6,y=h*(j%2?.64:.55),d=h*.149;
    r(x,.35*h,1,y-h*.35,'#88837d');
    for(let k=0;k<14;k++){
      const f=k*Math.PI/7,z=(k+1)*Math.PI/7;
      line(x+d*Math.cos(f),y+d*Math.sin(f),x+d*Math.cos(z),y+d*Math.sin(z),j%3?'#11181f':'#c29838',d*.34);
    }
    for(let k=0;k<4;k++)r(j*w/6,h-(k+1)*3,w/7,2,'#15171e');
  }
}

function repairs(a,i){
  const {r,w,h,white,sign,text,poly}=a;
  louvres(a,0,0,w,h,'#93745a');
  if(i!==0)return;
  shop(a,0,0,.14,'#ddd5b7','EVEREADY','#c6432c','goods');
  shop(a,0,.14,.3,'#191d20','MOBILE HUB',white,'goods');
  sign(w*.169,h*.277,w*.105,h*.135,'#216793','Sales & Repair');
  shop(a,0,.3,.374,'#ad9371','',white,'goods');
  shop(a,0,.374,.53,'#ead3c9','चिकन अँड एग्ज','#8e343e','goods');
  r(w*.374,h*.31,w*.156,h*.056,'#be5261');
  shop(a,0,.53,.68,'#c89979','ओम साई ऑटो केअर','#206b99','shut');
  shop(a,0,.68,.86,'#b6372c','BALAJI BHEL',white,'food');
  poly('#c6a275',w*.68,h*.305,w*.86,h*.305,w*.862,h*.5,w*.68,h*.439);
  shop(a,0,.86,1,'#bb3524','SHRI BALAJI','#f7e7b7','goods');
  text('CYCLE MART',w*.93,h*.276,w*.11,h*.094,'#f5be54');
}

function arthashree(a,i){
  const {w,h,r,night,glass,cornice,white,text}=a;
  const edge=i===4||i===0;
  r(0,0,w,h,night?'#77767a':'#e2deca');
  for(let j=0;j<2;j++){
    const y=h*(.095+j*.294);
    glass(0,y,w,h*.227,Math.max(2,Math.round(w/h*6)),1,'#a3c5b4','#627b76');
    cornice(y+h*.221,h*.04,white);
  }
  if(!edge)return;
  if(i===0)text('अर्थश्री',w*.5,h*.048,w*.8,h*.069,'#87482c');
  shop(a,h*.685,0,1,'#1f497a',i?'HDFC BANK':'एचडीएफसी बँक','#f6efe4');
  if(i){
    const x=w*.044,y=h*.699,d=h*.066;
    r(x,y,d,d,'#d74737');r(x+d*.19,y+d*.19,d*.62,d*.62,'#eee8d7');r(x+d*.31,y+d*.31,d*.38,d*.38,'#15427d');
  }
}
function onkar(a,i){
  const {w,h,r,glass,cornice,sign,shutter}=a;
  r(0,0,w,h,'#96836c');
  for(let j=0;j<3;j++){
    const y=h*(.054+j*.228);
    glass(0,y,w,h*.172,Math.max(3,Math.round(w/h*8)),1,'#8ea0a3','#48474a');
    louvres(a,w*.07,y,w*.13,h*.17,'#49392e');
    r(w*.79,y,w*.043,h*.2,'#baa181');
    cornice(y+h*.16,h*.042,'#bda584');
  }
  shutter(0,h*.73,w/2,h*.27,'#888985');
  shutter(w/2,h*.73,w/2,h*.27,'#6d6b65');
  if(i!==2)return;
  sign(.29*w,.396*h,.51*w,.095*h,'#ece6dc','HealZen','#396987');
  sign(.06*w,.615*h,.6*w,.111*h,'#157777','APOLLO DENTAL');
  shop(a,h*.736,0,1,'#863048','AXIS BANK','#fff7de');
}
function housing(a,floors,bays,base,rail,columns=false){
  const {w,r,night,white,glass,random}=a;
  const d=w/bays,v=base/floors;
  for(let j=0;j<floors;j++){
    const y=j*v;
    for(let k=0;k<bays;k++){
      const x=k*d;
      const balcony=rail&&(!columns||k%3);
      r(x,y,d,v,balcony?'#655949':night?'#73676a':'#c8b697');
      glass(x+d*.1,y+v*.13,d*.8,v*.68,3,1,'#8f9a9c','#44484b');
      r(x,y,d,v*.12,'#312e2b66');
      if(balcony){
        if(random()<.28){
          r(x+d*.12,y+v*.5,d*.71,1,'#ded9be');
          for(let l=0;l<3;l++)r(x+d*(.2+l*.19),y+v*.5,d*.154,v*.214,['#d8d2b7','#347b9b','#ac5551'][l]);
        }
        r(x,y+v*.59,d,v*.35,night?'#41617992':'#74949faa');
        r(x,y+v*.59,d,1,'#dfddc9');r(x+d*.54,y+v*.6,1,v*.33,'#616569');
      }else if(random()<.62){
        const z=x+d*.57;
        r(z,y+v*.676,d*.31,v*.2,'#d3cebd');
        r(z+1,y+v*.704,d*.148,v*.136,'#575451');
      }
      r(x,y,d*.069,v,columns?'#7c5941':white);
    }
    r(0,y+v*.87,w,v*.13,white);r(0,y+v*.98,w,1,'#5f5347');
  }
}
function solitaire(a,i){
  const {w,h,r,white}=a;
  r(0,0,w,h,white);
  housing(a,3,Math.max(3,Math.round(w/h*3.4)),h*.73,true,true);
  for(let j=0;j<16;j++)r(j*w/16,0,w*.028,h*.052,white);
  if(i!==0)return;
  for(let k=0;k<3;k++)shop(a,h*.73,.15*k,.15*(k+1),'#1a508e','sleepwell','#ffffef','shut');
  for(let j=0;j<5;j++){
    const x=.45+j*.11;
    shop(a,h*.73,x,x+.11,j%2?'#ab8a60':'#acaba1','',white,j%3?'goods':'shut');
    if(j>=2){
      r(w*x,.819*h,w*.11,h*.046,white);
      r(w*x,.865*h,w*.11,1,'#47453e');
    }
  }
}
function avenue(a,i){
  const {w,h,r,white}=a;
  r(0,0,w,h,white);
  housing(a,6,i%2?6:4,h,true,true);
  for(const f of [.01,.454,.902])r(w*f,0,.047*w,h,'#987550');
  r(0,0,w,.034*h,'#745541');
}
function salon(a,i){
  const {w,h,r,text}=a;
  louvres(a,0,0,w,h,'#756e67');
  if(i===5){
    shop(a,0,0,.47,'#e5e4d8','SRK HAIR SALON','#292b31');
    shop(a,0,.47,1,'#47515a','कृष्णा फर्निशिंग','#ffcd5d','goods');
  }else if(i===7){
    shop(a,0,0,.59,'#aa3426','Sandwich Express','#ffcb48','food');
    shop(a,0,.59,1,'#1f2433','Magic Crease');
    r(0,h*.31,w*.59,h*.095,'#e8a334');
    text('सँडविच एक्सप्रेस',w*.294,h*.35,w*.55,h*.085,'#a22b1a');
  }
}
function timber(a,i){
  const {w,h,r,glass,white,figure}=a;
  const n=Math.max(3,Math.round(w/h*6));
  glass(0,0,w,h,n*3,9,'#8397a0','#394451',true);
  for(let k=0;k<10;k++)r(0,k*h*.108,w,h*.016,white);
  for(let k=0;k<n;k+=3){
    const x=k*w/n;
    r(x,.043*h,w/n,h*.91,'#755546');
    for(let j=0;j<w/n;j+=4)r(x+j,.043*h,1,h*.91,'#3f3130');
    for(let j=1;j<7;j+=3)glass(x,h*j*.112,w/n,h*.197,4,2,'#839cad','#384050');
  }
  r(0,0,w,h*.045,'#35353c');
  if(i!==2)return;
  r(w*.08,h*.35,w*.36,h*.29,'#27292e');
  r(w*.09,h*.36,w*.34,h*.27,'#93593d');
  figure(w*.25,h*.63,h*.231,'#ccc8b4');
}
function clinic(a,i){
  const {w,h,r,glass,cornice,white}=a;
  r(0,0,w,h,white);
  for(let k=0;k<2;k++){
    const y=h*(.066+k*.304);
    glass(.08*w,y,w*.86,h*.223,Math.max(2,Math.round(w/h*6)),1,'#93a4a6','#353c40');
    for(let j=0;j<4;j++)r(w*(.037+.312*j),y-.054*h,w*.055,h*.31,'#bf9239');
    cornice(y+.209*h,h*.045);
  }
  if(i!==9)return;
  shop(a,h*.68,0,.25,'#f5f3e7','PLATINUM CLINIC','#15517c');
  shop(a,h*.68,.25,.5,'#2e4653','The Moustache Laundry','#ffce62','dress');
  shop(a,h*.68,.5,.75,'#d5ddd8','PHYSIOTHERAPY','#356b80');
  shop(a,h*.68,.75,1,'#1f6776','ENAMEL');
}

function acropolis(a,i){
  const {w,h,r,white,sign}=a;
  const arc=i<11&&i%2;
  r(0,0,w,h,white);
  if(w<h*.084){
    r(w*.11,0,w*.79,h*.84,'#785542');
    return;
  }
  housing(a,8,Math.max(1,Math.round(w/h*8)),.804*h,arc||i===0||i===42,true);
  r(0,.804*h,w,h*.036,'#455157');
  r(0,.81*h,w,h*.026,'#79909d');r(0,.832*h,w,h*.008,white);
  if(i===1){
    shop(a,h*.84,0,.33,'#2e2932','The Blush & Beard');
    shop(a,h*.84,.33,.66,'#762539','ओम डेअरी',white,'goods');
    shop(a,h*.84,.66,1,'#1e2227','STUDIO-8',white,'dress');
    sign(w*.675,h*.889,w*.31,.024*h,'#eee9d9','JOCKEY','#293137');
  }else if(i===3){
    shop(a,h*.84,0,1,'#1f8053','PULSE MEDICO',white,'goods');
    cross(a,w*.09,h*.865,h*.022,'#ec4a3a');
    r(0,h*.89,w,h*.017,'#447eb9');
  }else if(i===5){
    shop(a,h*.84,0,.25,'#dddace','Fresh Mart','#3d7c45','shut');
    shop(a,h*.84,.25,.5,'#312a2a','MARVEL',a.gold,'goods');
    shop(a,h*.84,.5,.75,'#ecece3',"Dr. Meenakshi's",'#734c63');
    shop(a,h*.84,.75,1,'#736960','',white,'shut');
  }else if(i===9){
    shop(a,h*.84,0,.47,'#486339','कन्हैया फ्रेश मार्ट',white,'goods');
    shop(a,h*.84,.47,1,'#20242a','SHRI VINAYAK','#ffd658','goods');
    a.text('STATIONERY & GIFT TOYS',w*.73,h*.884,w*.48,h*.013,white);
  }
}
function platinumNine(a,i){
  const {w,h,r,glass,white,gold,text,sign}=a;
  r(0,0,w,h,'#444449');
  glass(0,0,w,h*.433,Math.max(3,Math.round(w/h*23)),5,'#90a9b3','#4a6470',true);
  r(w*.458,0,w*.088,h*.453,'#343b43');
  louvres(a,0,h*.41,w,h*.084,'#797673');
  for(let k=0;k<2;k++){
    const y=h*(.499+.093*k);
    r(0,y,w,h*.09,'#272b2f');
    glass(0,y+h*.047,w,h*.046,Math.max(3,Math.round(w/h*20)),1,'#697d82','#303541');
    r(0,y,w,h*.009,white);
  }
  if(i!==7){
    for(let j=0;j<7;j++)a.shutter(j*w/7,h*.686,w/7,h*.142,'#95918b');
    glass(0,h*.837,w,h*.163,Math.max(2,Math.round(w/h*13)),2,'#696b69','#3a3939');
    return;
  }
  text('platinum9',w*.725,h*.453,w*.434,h*.048,gold,false);
  for(let k=0;k<5;k++)a.shutter(k*w*.2,h*.686,w*.2,h*.15,'#aea9a1');
  glass(w*.39,h*.675,w*.16,h*.325,3,3,'#62737b','#283039');
  shop(a,h*.84,0,.21,'#3a3029','वृंदावन खानावळ','#e69543','food');
  shop(a,h*.84,.21,.39,'#211e26','Kiga',white,'food');
  shop(a,h*.84,.55,1,'#dcd9cd','शिव सागर','#ba3c30','food');
  sign(.55*w,h*.897,.45*w,h*.024,'#eee8d5','SHIV SAGAR','#ae3d36');
}
function businessBay(a,i){
  const {w,h,r,glass,white,random}=a;
  const levels=6,columns=i%2?4:7;
  const row=h*.82/levels,d=w/columns;
  r(0,0,w,h,'#442f2a');
  for(let k=0;k<levels;k++){
    for(let j=0;j<columns;j++){
      const x=j*d,y=k*row;
      const inset=(k+j)%3===1;
      glass(x,y,d,row,4,1,'#6289ab','#1b314c');
      const ribs=inset?.34:.21;
      r(x,y,d*ribs,row,'#704734');
      for(let t=0;t<d*ribs;t+=3)r(x+t,y,1,row,'#bc8964');
      r(x,y,d,row*(inset?.108:.064),'#654230');
      r(x+d*ribs,y+.716*row,d*(1-ribs),row*.23,'#a1b8bd72');
      r(x+d*ribs,y+.716*row,d*(1-ribs),1,'#ccdece');
      r(x,y+row*.95,d,row*.05,'#543731');
      if(j===0||j===columns-1){
        const u=x+(j?d*.63:0);
        for(let t=0;t<14;t++){
          const q=u+random()*d*.38;
          r(q,y,3,random()*row*.55,t%2?'#557038':'#344f30');
          r(q,y,3,random()*row*.25,'#869652');
        }
      }
    }
  }
  a.cornice(h*.793,h*.033,'#9c978c');
  a.glass(0,.831*h,w,.169*h,Math.max(3,Math.round(w/h*16)),2,'#666972','#282933');
  if(i===2)r(w*.67,h*.879,w*.33,h*.008,'#c1352c');
  if(i!==3)return;
  shop(a,h*.83,0,.34,'#28242b','',white);
  a.text('पिझ्झा हट',.083*w,.857*h,.157*w,.019*h);
  a.text('Pizza Hut',.249*w,.857*h,.155*w,.019*h);
  r(0,h*.879,w*.34,h*.008,'#d33935');
  shop(a,h*.83,.34,.67,'#212328','');
  for(let k=0;k<2;k++){
    const x=w*(.42+k*.157);
    a.text('∞',x,.845*h,w*.14,h*.067,'#fff3dd');
    a.text(k?'lenskart':'लेन्सकार्ट',x,.874*h,w*.127,h*.014,white);
  }
  shop(a,h*.83,.67,1,'#804457','',white,'dress');
  for(let j=0;j<5;j++)r(w*(.674+.065*j),h*.835,w*.021,.037*h,'#e2b4c282');
}

function eleven(a,i){
  const {w,h,r,white,glass,display,sign}=a;
  const side=i%2,cols=side?35:20;
  r(0,0,w,h,'#3b4048');
  glass(0,0,w,h*.846,cols,18,'#b6c3ce','#49727a',true);
  if(side){
    for(let j=0;j<cols;j++){
      const x=w*j/cols;
      r(x,0,Math.max(1,w*.0036),h*.846,j%4?'#b8ada0':'#938473');
      if(j%4===1)r(x,0,2,h*.17,white);
      if(j%5===2)r(x,h*.62,2,h*.226,white);
    }
  }else{
    r(w*.081,0,w*.203,h*.846,'#777778');
    r(w*.275,0,w*.02,h*.846,'#525459');
    for(let k=0;k<4;k++)r(0,h*(.14+k*.19),.08*w,h*.021,'#253137');
  }
  r(0,h*.846,w,h*.022,'#4e5050');
  display(0,h*.868,w,h*.132);
  for(let j=1;j<8;j++)r(w*j/8,h*.86,w*.019,h*.14,'#686863');
  if(i!==1)return;
  sign(w*.148,h*.87,w*.177,h*.036,'#292b31','ELEVEN WEST');
  sign(w*.343,h*.872,w*.099,h*.033,'#363337','wework');
  shop(a,h*.858,.53,.75,'#5c3030','PIND PUNJAB','#f4d599','food');
}
function physio(a,i){
  const {w,h,r,white,glass,cornice}=a;
  r(0,0,w,h,white);
  for(let k=0;k<4;k++){
    const y=h*(.026+k*.18);
    glass(0,y,.36*w,h*.154,3,1,'#9ba9ab','#464a4d');
    r(0,y+.076*h,w*.36,h*.057,'#7a939fbe');
    r(0,y+.076*h,w*.36,1,white);
    for(const x of [.542,.817])glass(w*x,y+h*.021,w*.124,h*.086,2,1,'#6b787d','#373639');
    cornice(y+h*.134,h*.022);
    louvres(a,w*.36,y,w*.111,h*.162,'#966447');
  }
  r(w*.71,0,w*.088,h*.743,'#3c4f65');r(w*.36,0,w*.024,h*.743,'#38495c');
  r(w*.71,h*.689,w*.29,h*.054,'#3c4f65');
  if(i!==0)return;
  shop(a,h*.756,0,.42,'#212946','Elite Physiotherapy Clinic','#e0e9c3');
  shop(a,h*.756,.42,.72,'#e7dfd3','VIBES & BEATS','#c6532d','shut');
  shop(a,h*.756,.72,1,'#234f83','MANISHA LONDRY','#dbe6e7','goods');
}
function amadore(a,i){
  const {w,h,r,white,glass}=a;
  const n=i%2?10:8,d=w/n;
  r(0,0,w,h,white);
  housing(a,17,n,h,true);
  for(let j=0;j<n;j++){
    const x=d*j;
    if(j%4===1||j%4===2){
      r(x,0,d,h,'#70675e');
      for(let k=0;k<17;k++){
        const y=k*h/17;
        glass(x+d*.075,y+d*.027,d*.85,h*.05,3,1,'#8b9294','#373535');
        r(x,y,d,h*.007,white);
      }
    }
    if(j%4===3)r(x,0,d*.19,h,'#bfb9ab');
  }
  r(0,0,w,h*.011,white);
}
function galaxy(a,i){
  const {w,h,r,glass,white,night,text}=a;
  const front=i===2;
  r(0,0,w,h,'#343942');
  glass(0,0,w,h*.716,26,18,'#bdcbd3','#5c818e',true);
  // The built podium differs from the old leasing render. Copper fins wrap
  // both roads and the slits are confined to the single broad south spine.
  for(const x of front?[.19,.41,.69]:[.384]){
    r(x*w,0,w*.066,h*.716,'#40474d');
    for(let j=1;j<w*.066;j+=3)r(x*w+j,0,1,h*.716,'#62676a');
  }
  if(i===1)for(const y of [.15,.37,.596]){
    r(.29*w,h*y,.29*w,.018*h,'#202a31');
    r(.29*w,h*y,.29*w,1,'#566a74');
  }
  if(i===1||front){
    const x=front?w*.18:w*.82;
    r(x-.18*w,0,w*.36,h*.065,'#234760');
    text('AMBROSIA',x,.022*h,w*.29,.027*h,white);
    text('G A L A X Y',x,.046*h,w*.22,.016*h,a.gold);
  }
  r(0,.716*h,w,.14*h,night?'#473933':'#874e39');
  for(let j=0;j<25;j++){
    const d=w/25,x=j*d;
    if(j%4===0)r(x,.716*h,d,.14*h,'#795f4e');
    for(let k=0;k<d;k+=3)r(x+k,.716*h,1,.14*h,k%2?'#673723':'#bb8560');
    if(j%3===0||j%7===2)r(x,.716*h,d*.34,.14*h,'#665c55');
  }
  for(const f of [.712,.783,.851])a.cornice(f*h,h*.007,'#797871');
  glass(0,h*.859,w,h*.14,16,3,'#4c5658','#303337');
  for(let j=0;j<6;j++)r(j*w/6,h*.859,w*.027,.141*h,'#353538');
  if(i===1){
    a.sign(.135*w,.891*h,.267*w,h*.027,'#172333','LookWell Salon',white,.53);
    r(.142*w,h*.896,.016*w,.017*h,'#b64d39');
  }
}

function agile(a,i){
  const {r,w,h,glass,white,night,random,display}=a;
  r(0,0,w,h,'#37373a');
  glass(0,0,w,.56*h,Math.max(12,Math.floor(w/h*31)),8,'#8da7b4','#354459',true);
  for(let j=0;j<8;j++)a.cornice(j*.068*h,h*.017,'#565a5d');
  const n=i%2?17:6;
  for(let j=0;j<n;j++){
    const x=j*w/n,d=w/n,y=h*.561,t=h*.335;
    r(x,y,d,t,night?'#565258':j%2?'#948e7d':'#aaa595');
    for(let k=1;k<d;k+=4)r(x+k,y,1,t,'#34323841');
    r(x,y,d*.13,t,'#54592d');
    for(let k=0;k<155;k++){
      r(x+random()*d*.109,y+random()*t,2+random()*2,2+random()*2,k%2?'#777b34':'#354c29');
      if(j%2)r(x+(.15+random()*.84)*d,y+random()*t,1.6,1.6,'#48433e');
    }
  }
  r(0,.89*h,w,.11*h,'#353435');
  display(0,.93*h,w,h*.07);
  if(i!==1)return;
  a.text('SMARTWORKS',.086*w,.613*h,.093*w,h*.02,white);
  shop(a,h*.898,.03,.115,'#242529','THE STUDS','#d1af83','food');
  shop(a,h*.898,.115,.177,'#1a4640','BEER & BEANS',white,'food');
  shop(a,h*.898,.177,.223,'#24201f','कालाकार',a.gold);
  shop(a,h*.898,.223,.275,'#783b37','CAFE AMICO',white,'food');
  shop(a,h*.898,.275,.325,'#585273','Fun Amico','#fed38e');
  shop(a,h*.898,.325,.4,'#cd984f','Chai Bar Bar','#41281e','food');
}
function hospital(a,i){
  const {r,w,h,white,glass,cornice,sign}=a;
  r(0,0,w,h,white);
  for(let j=0;j<3;j++){
    const y=h*(.09+.143*j);
    r(0,y,w,h*.09,'#713b2e');
    for(let k=1;k<w;k+=3)r(k,y,1,h*.09,'#af664b');
    if(j)for(const f of [.018,.174,.39,.575,.84,.93])r(w*f,y,w*.046,h*.09,white);
  }
  glass(0,h*.528,w,h*.338,16,3,'#858887','#414958');
  cornice(h*.46,h*.059);
  louvres(a,0,h*.653,w,h*.21,'#79715e');
  if(i!==1)return;
  sign(w*.78,0,w*.22,h*.082,'#eee9d9','IIMS HOSPITAL','#ac433d');
  sign(.04*w,h*.67,w*.39,h*.153,'#469ca6',"Dr. Todkar's Hospital",white,.43);
  sign(.43*w,h*.67,w*.241,h*.153,'#193869','आय आय एम एस',white,.42);
  sign(.68*w,h*.67,w*.31,h*.153,'#81312b','PARAMEDICAL COLLEGE',white,.41);
}
function courtyards(a,i){
  const {r,w,h,white}=a;
  r(0,0,w,h,'#706b60');
  const n=Math.max(1,Math.round(w/h*6));
  for(let j=0;j<8;j++){
    const y=h*j/8;
    for(let k=0;k<n;k++){
      const x=k*w/n;
      r(x,y,w/n,h*.112,'#4c4940');
      r(x+.12*w/n,y+.023*h,.84*w/n,.069*h,'#292829');
      r(x,y,.11*w/n,.125*h,white);
      if(i%2&&k%2)r(x,y+h*.074,w/n,h*.047,'#baae97');
    }
    a.cornice(y+.109*h,h*.016,'#d3c8b2');
  }
}
function platinumMarket(a,i){
  const {r,w,h,white,glass,sign}=a;
  r(0,0,w,h,white);
  housing(a,3,i%2?2:8,h*.72,true,true);
  if(i!==2)return;
  glass(.38*w,0,.062*w,h*.72,2,4,'#3e72a1','#1c3b62');
  for(const x of [0,.761]){
    r(x*w,0,.119*w,h*.72,'#676e75');
    for(let j=0;j<3;j++)louvres(a,(x+.03)*w,(.055+j*.23)*h,.057*w,.118*h,'#565c62');
  }
  shop(a,h*.72,0,.123,'#ecdfcb','STATIONERY','#b84732','goods');
  shop(a,h*.72,.123,.46,'#c0402f','Platinum Super Store','#ffcc65','goods');
  shop(a,h*.72,.46,.595,'#234881','Rama');
  shop(a,h*.72,.595,.73,'#262527','UNIQUE');
  shop(a,h*.72,.73,.843,'#752535','The Spot');
  shop(a,h*.72,.843,1,'#21252b','WOK GRILL','#ef8661','food');
  for(let j=0;j<10;j++)r(w*(.595+j*.0135),h*.805,w*.0135,h*.039,j%2?white:'#343435');
  sign(.462*w,h*.804,.128*w,.031*h,'#234881','Ladies Beauty Parlour');
}
function treza(a,i){
  const {r,w,h,white,glass,display}=a;
  const n=Math.max(2,Math.round(w/h*16));
  r(0,0,w,h,'#23282e');
  glass(0,0,w,h*.817,n,8,'#6690ab','#303c51',true);
  for(let j=0;j<n;j++)if(j%4===0||j%4===1)r(j*w/n,0,w/n,h*.817,j%4?'#52627396':'#20252f');
  for(let j=0;j<8;j++)r(0,h*j*.102,w,.012*h,'#2f3338');
  display(0,h*.844,w,h*.156);
  if(i!==0)return;
  shop(a,.835*h,.042,.21,'#292a30',"K.K'S CAFE",white,'food');
  shop(a,.835*h,.21,.294,'#dae2dc','+','#27995c','goods');
  r(.41*w,.65*h,.28*w,.35*h,'#15171d');
  glass(w*.478,h*.683,w*.145,h*.317,5,3,'#8196a3','#334354');
  for(const f of [.418,.627])a.sign(w*f,.716*h,.058*w,.075*h,'#a85567',f>.5?'मीसा':'MEESAH');
  shop(a,.808*h,.69,1,'#91243c','AXIS BANK',white,'shut');
}
