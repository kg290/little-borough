// Signet Corner to the Odha bus stops. Local front edge numbers follow the
// exterior ring, including short returns on the three stepped buildings.
import {cooler,retailers,shopBays,verandah} from './baner-shop-bays.js';
const red='#ad3730',blue='#264566',brown='#693e38',cream='#e6d7b9',slate='#434749',sea='#225e65';
function prem(a,e){
  const {w,h,r,sign,ink,white,poly}=a;
  r(0,0,w,h,'#8b5940');
  for(let j=1;j<h;j+=4){
    r(0,j,w,1,'#bd826058');
    for(let x=j%8;x<w;x+=11)r(x,j,1,4,'#35292560');
  }
  r(0,0,w,h*.24,'#6f573d');poly('#baa578',0,h*.23,w*.46,0,w,h*.23);
  for(let x=0;x<w;x+=3)r(x,h*.22,1,h*.069,'#47312b');
  r(0,h*.29,w,2,ink);
  if(e===0||e===5){
    sign(w*.26,h*.34,w*.45,h*.21,'#6d412e',"PREM'S",white);
    for(const x of [.07,.73])a.shutter(w*x,h*.54,w*.2,h*.46,'#684633');
    r(w*.375,h*.6,w*.23,h*.4,'#2e2826');
  }
}
function clinic(a,e){
  const {w,h,r,sign}=a;
  if(e!==5)return verandah(a,{base:1,rows:1,style:'plain'});
  r(0,0,w,h,'#926b49');
  sign(w*.06,h*.14,w*.88,h*.24,'#dfdfcc','SHRADDHA POLYCLINIC','#9c4136');
  a.shutter(w*.22,h*.435,w*.56,h*.565,'#47504f');
  for(const k of [.03,.8]){
    r(k*w,h*.44,w*.17,h*.56,'#c8d1c7');
    for(let i=0;i<5;i++)r(w*k+1,h*(.49+i*.104),w*.15,2,i%2?'#397185':'#a04431');
  }
  for(let j=0;j<10;j++)r(w*(.2+j*.06),h*.403,w*.06,h*.05,j%2?'#dcad50':'#2c725e');
}
function downtown(a,e){
  const {w,h,r,glass,cornice,sign}=a;
  const n=Math.max(3,Math.round(w/24));
  r(0,0,w,h,'#b5aa91');
  glass(4,h*.07,w-8,h*.701,n,12,'#6b8ea1','#2f424e',true);
  for(let i=1;i<7;i++)cornice(h*(.07+i*.117),3,'#a6aba2');
  for(const u of [.08,.85])r(u*w,0,Math.max(2,w*.045),h*.8,'#7d695a');
  if(e===1||e===2)sign(0,0,w,h*.094,'#3b444a','74   DOWNTOWN','#e4c38d');
  a.display(4,h*.78,w-8,h*.22,'glass');
}
const jewellers=[
  [.17,'OM ELECTRICALS','#d2ccbd','goods','#303b56'],
  [.43,'ओमकार  PAINTS','#d2cab2','goods','#345043'],
  [.63,'NEW LAXMI','#90513a','gold'],
  [.84,'PRIDE  CERAMIC','#657075','glass'],[1,'KITCHEN STUDIO',slate]
];
function oldCorner(a,e){
  const {w,h,r,white}=a;
  const active=e===6||e===7;
  verandah(a,{base:active?.697:1,paint:'#bab8a4',trim:'#828367',columns:active?7:undefined,style:'open',rows:3});
  if(!active)return;
  for(const f of [.08,.47,.86])r(w*f,0,w*.055,h*.68,'#aa9f70');
  for(let j=1;j<4;j++)r(0,h*.227*j,w,2,white);
  if(e===7)retailers(a,.692,jewellers,.32);
  else retailers(a,.692,[
    [.208,'S.QUARE','#57443c','glass'],[.44,'THE DRYFRUIT WORLD','#753f36','goods'],
    [.656,'mathurawala','#324f62','food'],[1,'SHRUSHTI WINES','#e7dbbd','goods','#31343e','सृष्टी वाईन्स']
  ],.39);
}
function misal(a,e){
  const {w,h,r,glass,sign}=a;
  r(0,0,w,h,'#d3c8af');
  glass(w*.11,h*.21,w*.19,h*.17,2,1,'#5a6967','#393c40');
  glass(w*.68,h*.21,w*.19,h*.17,2,1,'#5a6967','#393c40');
  if(e<4){
    a.display(1,h*.52,w-2,h*.48,'food');
    sign(0,h*.407,w,h*.17,'#6d2f1f',e===0?'KATAKIRRR':'काटाकिर्र','#f5c458',.76);
    for(const x of [0,.9])r(w*x,h*.57,w*.1,h*.43,'#d9c8a1');
  }
  r(0,1,w,3,'#a49885');
}
function yashodhan(a,e){
  const {w,h,r,white,sign}=a;
  const front=e<7;
  const bays={
    0:[[1,'Blossom','#e4e0dc','dress','#b8396a','KIDS']],
    2:[[.57,'MILAN +','#138e8b','goods',white,'Medical'],[1,'Stylista','#292727','dress']],
    4:[[1,'Blossom','#f1e7dd','dress','#983750']],
    6:[[.5,'XEROX','#debe2a','goods','#382d2b'],[1,'माय फार्मसी','#d8d6b8','goods','#803633']]
  }[e];
  verandah(a,{base:front?.784:1,columns:front?e===2||e===6?2:1:undefined,
    paint:'#d5c298',trim:'#ae805f',rows:4,style:e===4?'rail':'grille',recess:0});
  if(!front)return;
  if(!bays){r(0,0,w,h,'#8d7965');return;}
  const x=e===6?w*.8:w*.07;
  r(x,0,5,h*.78,'#b9714e');r(x+1,0,1,h*.78,'#e9b287');
  if(e===2||e===6)r(w*.39,0,w*.13,h*.78,'#d2ccba');
  r(0,0,w,3,white);
  if(e===0||e===2)cooler(a,w*.57,h*.686);
  if(e===2)sign(2,h*.672,w*.45,h*.093,'#934c75','SYSAP');
  retailers(a,.784,bays,.37);
}
function lakshmi(a,e){
  if(e!==4)return verandah(a,{rows:4,base:1,paint:'#bda683'});
  const {w,h,r,poly,white}=a;
  verandah(a,{rows:4,columns:3,style:'open',base:.765,paint:'#d1b88e',trim:'#96775c'});
  for(const x of [w*.08,w*.41]){
    r(x,h*.068,w*.24,h*.123,'#56473d');
    poly('#56473d',x,h*.07,x+w*.04,h*.046,x+w*.1,h*.04,x+w*.17,h*.044,x+w*.24,h*.068);
    for(let j=0;j<6;j++)r(x+j*w*.04,h*.137,1,h*.052,'#9d7a58');
  }
  r(w*.716,0,w*.165,h*.762,'#d8bd96');
  a.wash(w*.619,0,w*.096,h*.76,'#72534570','#aa846443');
  a.sign(3,h*.204,w*.33,h*.133,'#725964','Growing',white);
  a.text('Smiles',w*.177,h*.306,w*.274,10,white);
  cooler(a,w*.25,h*.54);
  retailers(a,.743,[[.41,'LifeLine Pharmacy','#c0c199','goods','#2d653f','24 HOURS'],[1,'SPICE IT UP','#512f30','glass','#f2cd8e','RESTAURANT & BAR']],.328);
}
function primrose(a,e){
  const {w,h,r,glass,sign,display}=a;
  if(e!==6)return verandah(a,{base:1,rows:4,style:'plain',paint:'#b7b19f'});
  r(0,0,w,h,'#d5cdbd');
  r(w*.10,0,w*.28,h*.34,'#c9ad68');
  r(w*.15,0,w*.71,h*.059,'#736862');
  for(let x=w*.15;x<w*.87;x+=w*.12)r(x,0,2,h*.059,'#463e38');
  for(const y of [.05,.24,.416]){
    glass(w*.09,y*h,w*.69,h*.096,9,1,'#7a7a72','#464a4d');
    r(w*.08,h*(y-.01),w*.71,3,'#e1d6ba');
  }
  for(let i=0;i<7;i++)cooler(a,w*(.45+i*.041),h*.156);
  sign(0,h*.34,w*.565,h*.175,'#514451','अंग्रेजी   ढाबा','#f0b044');
  sign(w*.63,h*.249,w*.248,h*.067,'#373448','DOWNPOUR','#d9d6c4');
  for(let k=0;k<3;k++){
    const x=w*(.63+k*.116);
    r(x-2,h*.512,w*.102+4,h*.103,'#b3aa98');
    glass(x,h*.514,w*.102,h*.088,3,1,'#61645c','#282326');
  }
  glass(0,h*.545,w*.563,h*.455,8,3,'#394339','#2c2724');
  for(const x of [.02,.26,.53]){
    r(w*x,h*.519,w*.032,h*.481,'#77592c');
    r(w*x,h*.519,w*.021,h*.481,'#cca64b');
    r(w*x,h*.519,w*.009,h*.481,'#e8c670');
  }
  a.text('Primrose   Mall',w*.25,h*.746,w*.337,h*.057,'#d8d2b4');
  display(w*.62,h*.748,w*.36,h*.25);
  sign(w*.608,h*.695,w*.382,h*.077,'#be8d48','Fedbank   Gold Loan','#521f1b');
  sign(w*.615,h*.61,w*.362,h*.077,'#773535','WELLNESS   HAIR  STUDIO');
}
function sunflower(a,e){
  const {w,h,r,white,ink,sign,glass}=a;
  const front=e>=5&&e<=8;
  if(!front)return verandah(a,{base:1,rows:4,paint:'#b9b6a6',style:'plain'});
  const edge=e===5||e===8;
  if(edge){
    r(0,0,w,h,'#b1b7b7');
    for(let j=0;j<14;j++)r(0,h*j/14,w,1,'#686e73');
    for(let j=0;j<4;j++)r(w*j/4,0,1,h,'#707779');
    r(w*(e===5?.76:.11),0,w*.145,h*.797,'#3c4750');
    if(e===5)sign(0,h*.112,w,h*.091,blue,'Say Spa');
  }else{
    verandah(a,{columns:3,rows:4,base:.78,paint:'#aba797',trim:'#86817a',style:'plain'});
    const x=e===6?w*.45:0;
    const outer=e===6?w*.19:w*.81;
    for(let j=0;j<4;j++)cooler(a,outer,h*(.145+j*.176));
    r(x,h*.11,w*.55,h*.562,'#a37e45');
    glass(x+2,h*.12,w*.55-4,h*.069,3,1,'#625d56','#3b3a38');
    const labels=e===6?['Dots & Strokes','Aditya’s','Dental Privilege','La Densitae']:['La Densitae','','Aditya’s','Dental Privilege'];
    for(let j=0;j<4;j++){
      const y=h*(.216+j*.11);
      if(j===1&&e===7||j===2&&e===6)glass(x+1,y,w*.55-2,h*.106,3,2,'#a7b0ab','#454d55');
      else sign(x+1,y,w*.55-2,h*.106,j===1?ink:'#262b31',labels[j],white,.43);
    }
  }
  if(e===5)retailers(a,.804,[[1,'SMILE CARE DENTAL',blue,'shut']]);
  if(e===6)retailers(a,.798,[[.52,'सुदामाचे पोहे','#933f2d','food'],[1,'इंदोरीलाल',brown,'food']],.37);
  if(e===7){
    sign(0,h*.695,w,h*.092,'#244739','Dental Hub');
    retailers(a,.798,[[.265,'गोल्डन',brown,'goods'],[1,'वास्तु  हार्डवेअर',blue,'goods']],.35);
  }
  if(e===8)retailers(a,.798,[[1,'BLUE DART     DHL','#d6aa55','shut','#252753']]);
}
function hrj(a,e){
  const {w,h,r,sign}=a;
  if(e!==0)return verandah(a,{base:1,paint:'#c1beb1'});
  verandah(a,{base:.715,columns:5,rows:3,paint:'#d4cdc0',trim:'#a7a29a'});
  r(w*.67,2,w*.066,h*.711,'#f0e9da');r(w*.98,0,w*.02,h,'#877e74');
  a.text('माधवबाग',w*.88,h*.05,w*.2,8,'#983f38');
  sign(w*.008,h*.501,w*.24,h*.093,'#9c6a73','Nailholic');
  sign(w*.38,h*.548,w*.198,h*.108,blue,'NVSX');
  sign(w*.61,h*.527,w*.228,h*.071,'#a37052','Sunshine');
  retailers(a,.699,[[.32,'SMART KITCHEN',slate],[.58,'जीत  सुपर मार्केट','#f1dcb3','goods',red],[1,'HRJ  OPTICALS','#233251','glass','#e2e1d1','एच आर जे ऑप्टिकल्स']],.35);
}
const small=(e,top,bays,options)=>(a,i)=>shopBays(a,i,e,top,bays,options);
function snacks(a,e){
  const {w,h,r,sign}=a;
  if(e!==4&&e!==3)return verandah(a,{base:1,rows:2,paint:'#caaf95'});
  r(0,0,w,h,'#b29c8b');
  if(e===3)return sign(0,0,w,h*.41,red,'KGN');
  retailers(a,.197,[[.46,'RushHrs','#9b3825','food'],[1,'KGN   Tandoor XPRS','#bf3829','food','#ffdf98','कबाब   •   बिर्याणी']],.362);
  r(0,h*.036,w,h*.126,'#f7dbb0');
  for(let k=0;k<17;k++)r(k*w/17,h*.145,w/17-1,h*.047,k%2?'#b13a24':'#f1d496');
}

export const odha={
  359698479:{name:'Space Furnishings Studio',front:1,draw:small(1,.632,[[1,'SPACE     FURNISHINGS',red,'glass',cream,'STUDIO']],{paint:'#dbd2c1',rows:2}),doors:[['Space Furnishings Studio',1227,340.3]]},
  1504486525:{name:'Shraddha Polyclinic',height:4.8,front:5,draw:clinic,doors:[['Shraddha Polyclinic',1246.1,353.8]]},
  1504486526:{name:"Prem's",height:4.6,front:0,draw:prem,doors:[["Prem's",1257.6,355.7]]},
  359698508:{name:'Shrushti Wines',height:14.4,front:6,draw:oldCorner,doors:[
    ['S.Quare Furnishings',1265,437,0,.208,.69],['The Dryfruit World',1263,432,.208,.44,.69],
    ['Mathurawala',1261.5,426,.44,.656,.69],['Shrushti Wines',1259,420,.656,1,.69],
    ['Om Electricals',1255.6,411.2,0,.17,.69,1,7],['Omkar Paints',1252.3,406,.17,.43,.69,1,7],
    ['New Laxmi Jewellers',1248.2,401,.43,.63,.69,1,7],['Pride Ceramic and Hardware',1245,396.5,.63,.84,.69,1,7],
    ['Kitchen Studio',1242,391.9,.84,1,.69,1,7]]},
  1330159980:{name:'Katakirrr',height:7.2,front:0,corner:[2,3],draw:misal,doors:[['Katakirrr',1293,427]]},
  359699039:{name:'74 Downtown',front:2,corner:[1,2],draw:downtown,doors:[['74 Downtown',1265,480.2]]},
  1504486522:{name:'Home Style Furnishings',front:2,height:5.3,draw:small(2,.13,[[.238,'NEW BALAJI',brown,'goods'],[.45,'त्रिमूर्ती वडेवाले','#b84929','food'],[.68,'THE MATTRESS WORLD',slate],[1,'HOME STYLE','#474543']],{rows:1,panel:.362}),
    doors:[['New Balaji Car Accessories',1313,490.3,0,.238],['Trimurti Wadewale',1309,487.9,.238,.45],['The Mattress World',1303,484.1,.45,.68],['Home Style Furnishings',1297,480.5,.68,1]]},
  359699104:{name:'The Wall Story',front:4,draw:small(4,.1,[[.52,'THE WALL STORY','#684c39'],[1,'PURPLE BOX','#623d63']]),doors:[['The Wall Story',1352.8,514.8,0,.52],['Purple Box Interiors',1348.6,514.4,.52,1]]},
  1504486517:{name:'Shri Swami Samarth Krupa',front:0,corner:[0,1],draw:(a,e)=>shopBays(a,e,e===1?1:0,.46,[[1,e===1?'कृपा':'श्री स्वामी समर्थ','#875b38',e===1?'shut':'goods']],{rows:1}),doors:[['Shri Swami Samarth Krupa',1353,485.6]]},
  1496288695:{name:'Swasti Shree',front:0,draw:(a,e)=>{
    shopBays(a,e,0,.722,[[1,'मंगल मेडिकल','#d0d5b3','goods','#216251']],{paint:'#ad9078',style:'plain',columns:2});
    if(e===0)a.sign(0,a.h*.496,a.w,a.h*.152,'#313539','TIMEX');
  },doors:[['Swasti Shree',1374.3,487.2]]},
  1496288694:{name:'Circle of Crust',front:0,draw:(a,e)=>{
    shopBays(a,e,0,.622,[[.42,'EL CAFÉ AMIGOS','#b98245','shut'],[1,'CIRCLE OF CRUST','#2c2629','food']],{paint:'#9d8375',rows:3});
    if(e===0)a.sign(0,a.h*.35,a.w,a.h*.142,'#80667d','Reborn  Skin & Hair');
  },doors:[['El Café Amigos',1387.7,488.5,0,.42,.62],['Circle of Crust',1395.5,488.7,.42,1,.62],['Reborn Skin and Hair Clinic',1392,488.5,0,1,0,.62]]},
  1503884157:{name:'Inner Studio',front:2,draw:small(2,.354,[[.32,'INNER STUDIO',brown,'dress'],[.61,'श्री गणेश','#8c5337','goods'],[1,'baskin robbins','#584675','food','#f49cc6']],{rows:1,paint:'#bd9178'}),
    doors:[['Inner Studio',1371,516.5,0,.32],['Shree Ganesh Dryfruits & Spices',1368,516.5,.32,.61],['Baskin-Robbins',1364,516.6,.61,1]]},
  359698809:{name:'SS Mobile',front:2,draw:(a,e)=>{
    if(e!==2)return verandah(a,{base:1,style:'plain'});
    a.r(0,0,a.w,a.h,'#919b9c');a.glass(2,6,a.w-4,a.h*.33,4,1,'#687982','#273444');
    retailers(a,.412,[[1,'SS   MOBILE','#252932','glass',cream,'SAMSUNG']],.36);
    a.g.strokeStyle='#d1d9dc';a.g.lineWidth=2;a.g.beginPath();a.g.arc(a.w*.5,a.h*.947,a.h*.286,Math.PI,Math.PI*2);a.g.stroke();
  },doors:[['SS Mobile',1379.5,520.6]]},
  359698932:{name:'Rajhans',front:2,draw:small(2,.57,[[.5,'Pink Lily','#894966','dress'],[1,'कावेरी   थाळी','#725035','food']],{rows:2}),doors:[['Pink Lily',1399.5,522.8,0,.5],['Kaveri Veg Maharashtrian Thali',1394,522.8,.5,1]]},
  1496288696:{name:'Shri Hari Plaza',front:0,draw:small(0,.501,[[.29,'FAIZ  ARTS',blue,'goods'],[.654,'महाराणी',red,'dress'],[1,'HARSHANA',sea,'goods']],{style:'plain',paint:'#dbc59f',rows:1}),
    doors:[['Faiz Arts',1410.4,493.6,0,.29],['Maharani',1414.7,494.2,.29,.654],['Harshana Stationers & Copiers',1418.6,494.4,.654,1]]},
  359698529:{name:'Yashodhan Complex',front:0,draw:yashodhan,doors:[
    ["Blossom Kid's Wear",1429.7,485.7],['Milan Medical',1433.5,487.4,0,.57,.78,1,2],['Stylista Unisex Salon',1436.9,487.4,.57,1,.78,1,2],['Sysap Technologies',1435,487.4,0,1,0,.78,2],
    ["Blossom Women's Wear",1440.8,486.6,0,1,0,1,4],['Ram Enterprises',1445.2,488.1,0,.5,0,1,6],['My Pharmacy',1448.9,488.1,.5,1,0,1,6]]},
  359699226:{name:'Primrose Mall',front:6,draw:primrose,doors:[['Primrose Mall',1450.4,533.1,0,.58,.55],['Fedbank Gold Loan',1435,533.3,.6,1,.68],['Wellness Hair Studio',1433,533.3,.6,1,.51,.68],['Downpour',1438.5,533,.6,1,0,.51]]},
  359699172:{name:'Lakshmi Plaza',front:4,draw:lakshmi,doors:[['Lifeline Pharmacy',1471,501.5,0,.41,.735],['Spice It Up',1477.6,502.9,.41,1,.735],['Growing Smiles',1473,501.8,0,1,0,.735]]},
  359698486:{name:'Madhavbagh',front:0,draw:hrj,doors:[['Nailholic Nail Art Studio',1490,501.8,0,.3,0,.69],['Smart Kitchen',1492.6,502.1,0,.32,.69],['Jeet Super Market',1497,502.4,.32,.58,.69],['NVSX The Premium Computer Store',1498.3,502.4,.3,.61,0,.69],['Sunshine Unisex Salon and Makeup Studio',1501.1,502.8,.61,1,0,.69],['HRJ Opticals',1504.4,503.3,.58,1,.69]]},
  359698489:{name:'Sunflower Commercial',front:7,draw:sunflower,
    bays:[[[1501.27,547.985],[1498.6,543],6,.45,1,.11,.672],[[1498.6,543],[1493.57,545.785],7,0,.55,.11,.672]],
    doors:[['Blue Dart DHL',1489,541.2,0,1,.79,1,8],["Vastu's Hardware & Plywood",1493,542.3,.265,1,.79],['Golden',1497.5,548.8,0,.265,.79],['Indorilal',1498,548,.52,1,.79,1,6],
    ['Dots and Strokes Clinic',1500.4,546.9,.45,1,.11,.326,6],['La Densitae',1495.1,545.2,0,.55,.11,.326,7],
    ['Sudamache Pohe',1501.9,545.8,0,.52,.79,1,6],['Smile Care Dental & Implant Clinic',1507.9,547.5,0,1,.79,1,5],['Dental Hub',1495.4,545,0,1,.676,.79],["Aditya's Dental Privilege",1494.7,544,0,1,.326,.676]]},
  1527577709:{name:'Hyderabadi Laziz',front:2,draw:small(2,.228,[[1,'Hyderabadi Laziz','#a43626','food']],{rows:1,paint:'#795141'}),doors:[['Hyderabadi Laziz',1529.2,546.5]]},
  1197656546:{name:"Surve's",front:3,draw:small(3,.14,[[1,"SURVE'S",'#793e30','food']],{rows:1,paint:'#bfb39b'}),doors:[["Surve's",1550.1,540.6]]},
  1503884151:{name:'Chinese Wok',height:5.8,front:2,draw:small(2,.212,[[.46,'','#726957','shut'],[1,'CHINESE   WOK','#ddab28','food','#9e2d22']],{rows:1,paint:'#e7c344'}),doors:[['Chinese Wok',1561,540.5,.46,1]]},
  359748404:{name:'Zhunjar Nivas',front:4,draw:snacks,doors:[['RushHrs',1604,543.5,0,.46],['KGN Tandoor Express',1593,538.7,.46,1]]}
};
