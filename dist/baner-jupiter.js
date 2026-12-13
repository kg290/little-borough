import {retailers,verandah} from './baner-shop-bays.js';

// The frontage endpoints are walking lines just outside the mapped walls.
// Use one set of fractions for rendering, tap selection and taxi arrivals.
// A closed shutter or an unreadable sign can be painted without making a pin.
const road='Balewadi Gaon Road',hospitalRoad='Jupiter Hospital Road';
function row(edge,base,[x,y],[u,v],stores,panel=.29){
  let left=0;
  const doors=[];
  for(const [name,right] of stores){
    const t=(left+right)/2;
    if(name)doors.push([name,Math.round((x+(u-x)*t)*10)/10,Math.round((y+(v-y)*t)*10)/10,left,right,base,1,edge]);
    left=right;
  }
  const bays=stores.map(([, ...bay])=>bay);
  return {edge,base,doors,paint:a=>retailers(a,base,bays,panel)};
}
function lane(name,height,rows,options){
  return {name,height,front:rows[0].edge,road:options.road??road,doors:rows.flatMap(r=>r.doors),
    draw(a,edge){
      const shops=rows.find(r=>r.edge===edge);
      verandah(a,{...options,base:shops?.base??1});
      shops?.paint(a);
    }};
}

function hospital(a,edge){
  const {w,h,r,text,random,wash,night,glass,cornice,white}=a;
  const front=edge===0||edge===1,east=edge===2||edge===3;
  r(0,0,w,h,night?'#b3b6b7':'#e4e2db');
  // The white rooftop pergola wraps around the end of the ward block.
  if(front||edge===2||edge===6){
    const x=edge===6?w*.89:0,k=front?w:edge===2?w*.23:w*.11;
    r(x,h*.021,k,h*.105,'#b5ae9d');
    for(let i=0;i<10;i++)r(x,h*(.021+i*.0096),k,Math.max(1,h*.0046),white);
    for(let i=0;i<=4;i++)r(x+i*k/4-1,0,3,h*.13,white);
    cornice(h*.123,h*.012);
  }
  const unit=Math.max(1,Math.round(w/11.8));
  for(let j=0;j<6;j++){
    const y=h*(.169+j*.11),z=h*(j===3?.035:.056);
    const x=w*.035,k=w*.93;
    r(x-1,y-1,k+2,z+2,'#999c9a');
    glass(x,y,k,z,unit,1,'#667688','#343f50');
    for(let i=0;i<unit;i++){
      const u=x+i*k/unit,b=k/unit;
      if(random()<.47){
        r(u+1,y+1,b-1,z-3,night&&random()<.44?'#e8cf9f':'#a5a9ae9f');
        for(let p=3;p<b;p+=3)r(u+p,y+1,1,z-3,'#1c2a3b38');
      }
    }
    r(x,y,k,2,'#232b397e');
    wash(x,y+z,k,3,'#32344745','#ffffff00');
  }
  if(edge===3){
    r(w*.093,h*.057,h*.04,h*.035,'#ee993a');
    r(w*.081,h*.051,h*.02,h*.027,'#397cb3');
    a.line(w*.081,h*.111,w*.116,h*.046,'#eaa337',2);
    text('Jupiter',w*.251,h*.079,w*.255,h*.085,night?'#86caff':'#196297');
  }
  if(front||east){
    const y=h*.817;
    r(0,y,w,h-y,'#aca599');
    glass(0,h*.841,w,h*.15,unit,2,'#647580','#263a47');
    cornice(y,h*.026);
    wash(0,y+h*.026,w,h*.08,'#151722ab','#20202a00');
    if(front){
      for(const i of [.13,.83]){
        r(w*i,y,w*.045,h-y,'#87827b');
        r(w*i-2,y,w*.035,h-y,white);
      }
    }
  }else for(let i=0;i<4;i++)a.shutter(i*w*.25+2,h*.84,w*.25-4,h*.16,'#999691');
}

const infinity=row(0,.845,[1437.5,161.4],[1463.1,161.1],[
  ['N&M by Nikita Murkute',.18,'N&M','#aa846c','shut','#fff5e4','BY NIKITA MURKUTE'],
  ['Medoc Smart Surgical Store',.36,'medoc','#d8dbd2','goods','#235c94','SMART SURGICAL STORE'],
  ['Ten Nails Cafe',.54,'TEN NAILS CAFE','#211f20','shut','#e1cc9b'],
  ['Darshan Tyres',1,'Continental','#e49523','goods','#312723','DARSHAN TYRES']
],.33);
function infinityTower(a,edge){
  const {w,h,r,line,ink,white,glass,night,text,wash}=a;
  if(edge!==0){
    verandah(a,{base:1,rows:8,paint:'#e4e1d8',trim:'#a4a09b',style:'plain'});
    return;
  }
  // Stagger the projecting white balconies. Small white X braces support
  // the ends of the projecting slabs, above the double-height shop arcade.
  r(0,0,w,h,'#ccc7bb');
  const step=h*.09;
  for(let j=0;j<5;j++){
    const y=.019*h+j*step;
    glass(0,y,w,step,12,1,'#726e67','#2c2b2a');
    for(let i=0;i<6;i++)r(w*i/6,y,3,step,'#dedad0');
    const x=j%2?w*.04:w*.34;
    const out=j%2?0:w*.74;
    r(out,y,w*.26,step*.62,'#a49b8b');
    line(out,y,out+w*.26,y+step*.62,white,2);
    line(out+w*.26,y,out,y+step*.62,white,2);
    r(x,y+step*.60,w*.62,step*.4,white);
    r(x,y+step*.37,w*.62,1,ink);
    for(let i=0;i<22;i++)r(x+i*w*.028,y+step*.37,1,step*.24,'#393c3b');
    r(0,y+step-2,w,2,white);
    wash(0,y+step,w,6,'#20192266','#11161c00');
  }
  const y=h*.473,b=h*.168;
  r(0,y,w,b,'#bfb7a8');
  for(const x of [.06,.26,.58,.78])glass(x*w,y+b*.33,w*.14,b*.52,3,1,'#6d6359','#302b29');
  for(const x of [0,w*.75]){
    const k=w*.25;
    r(x,y,k,b*.34,'#998b76');
    line(x,y,x+k,y+b*.34,white,w*.018);
    line(x+k,y,x,y+b*.34,white,w*.018);
  }
  r(0,y-2,w,4,white);
  r(0,h*.64,w*.54,h*.21,'#b28d71');
  r(w*.54,h*.64,w*.46,h*.21,'#d3cbb7');
  for(let i=0;i<3;i++)glass(w*(.575+i*.15),h*.675,w*.115,h*.098,2,1,'#786859','#403832');
  glass(w*.54,h*.773,w*.46,h*.072,5,1,'#b0ada3','#817d72');
  for(let i=0;i<8;i++){
    const d=w*.54/8,x=i*d+1,k=d-2;
    const y=h*.697;
    r(x,y+3,k,h*.148-3,ink);
    r(x+2,y+1,k-4,4,ink);
    r(x+4,y,k-8,3,ink);
    a.display(x+1,y+4,k-2,h*.148-4,i<4?'dress':'glass');
    r(x,y+h*.087,k,1,'#d6d7d5');
  }
  text('THE DESIGNER STUDIO',w*.278,h*.669,w*.49,h*.032,night?'#ffe9ac':'#ffe6ac');
  r(w*.54-2,0,4,h*.845,'#82786d');r(w*.54-2,0,2,h*.845,white);
  infinity.paint(a);
  for(const i of [.54,.762,.985])r(w*i,h*.897,w*.016,h*.103,'#ea9e36');
  for(let j=0;j<4;j++){
    const x=w*(.602+j*.102),y=h*.96;
    r(x-5,y-6,10,12,'#202123');r(x-3,y-4,6,8,'#817c70');r(x-2,y-3,4,6,'#252526');
  }
}

const salon=row(0,.77,[1477.3,152.7],[1491.6,152.2],[
  ['Habib International Hair & Beauty Salon',.51,'HABIB','#ad3335','glass',undefined,'INTERNATIONAL'],
  ['Rohish Medco',1,'ROHISH MEDCO','#18584b','goods']
]);
function gravity(a,edge){
  const {w,h,r,glass,text,white,wash}=a;
  if(edge!==0){verandah(a,{base:1,rows:4,style:'plain',paint:'#d1cec2',trim:'#a59884'});return;}
  r(0,0,w,h,'#e0dbcf');
  glass(3,h*.04,w-6,h*.094,4,1,'#918c7f','#5b5147');
  a.cornice(h*.13,4,'#898375');
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
    const x=w*(.11+i*.26),y=h*(.174+j*.153),k=w*.119;
    r(x-1,y-1,k+2,h*.121,'#aca495');
    glass(x,y,k,h*.11,2,1,'#878981','#554d44');
    for(let u=2;u<k;u+=3)r(x+u,y,1,h*.105,'#d8cfc497');
    wash(x,y+h*.11,k,4,'#55433765','#aa967c00');
  }
  r(w*.862,h*.24,w*.077,h*.289,'#2a2625');
  for(const [i,c] of [...'TOWNHOUSEOAK'].entries())text(c,w*.901,h*(.257+i*.022),w*.06,h*.022,white);
  glass(0,h*.63,w,h*.14,8,1,'#544c46','#242122');
  a.sign(w*.55,h*.633,w*.45,h*.082,'#211f1d','TOWNHOUSE OAK');
  salon.paint(a);
}

const south=row(3,.067,[1517.2,155],[1548.3,155.4],[
  ['Ramkrishna Homoeopathy Consultancy',.126,'RAMKRISHNA','#d9d9cc','goods','#287a61','HOMOEOPATHY'],
  ['Vijaylaxmi Kitchen Point',.25,'विजयलक्ष्मी किचन पॉईंट','#dc7849','goods'],
  ['Bombay Paratha Pavbhaji',.375,'पराठा पावभाजी','#302d29','food','#f5c963','BOMBAY'],
  ['Samarth Car Accessories',.5,'SAMARTH','#777773','goods',undefined,'CAR ACCESSORIES'],
  ['Hotel Swaraj',.75,'हॉटेल स्वराज','#dcc4a8','food','#ad3830','SWARAJ HOTEL'],
  ['House of Hyderabad',.875,'HOUSE OF','#292c2b','shut',undefined,'HYDERABAD'],
  ['Navdurga Plywood & Hardware',1,'नवदुर्गा','#d78b6d','goods',undefined,'प्लायवुड अँड हार्डवेअर']
],.306);
const turn=row(9,.068,[1558.1,148.1],[1559.3,94.4],[
  [null,.072,'सात्विक मिसळ','#dc5d2e','shut'],
  ['Hemant Cafe',.139,'Hemant Cafe','#302724','food','#f2ce82'],
  [null,.208,'ग्लाम','#e4d7c9','glass','#ad483b'],
  ['Benne Cafe',.276,'Benne Cafe','#191b1c','food','#e4a25a'],
  [null,.346,'','#d7d4ca','shut'],
  ['Little Konkan',.486,'LITTLE KONKAN','#873629','food',undefined,'चिकन मटण थाळी'],
  ['Maharashtra Tea',.552,'महाराष्ट्र टी','#dda436','food','#302b4a'],
  [null,.621,'','#cdcabb','shut'],
  ['Jogeshwari Misal & Bhel',.805,'जोगेश्वरी मिसळ & भेळ','#a32b26','food'],
  [null,.902,'','#d6cabc','shut'],
  ["Pet's Life Line Clinic",1,'VET-PRO','#b34336','goods',undefined,'PETS LIFE LINE CLINIC']
],.33);
function corner(a,edge){
  const {w,h,r,white,ink}=a;
  r(0,0,w,h,'#d9d0bc');
  if(edge===3||edge===9){
    (edge===3?south:turn).paint(a);
    if(edge===3){
      // Narrow red and green consultancy cross and the cream fabric canopy.
      r(2,h*.16,5,2,'#b14233');r(4,h*.11,1.5,h*.16,'#b14233');
      r(w*.507,h*.38,w*.234,h*.086,white);
      for(let i=0;i<8;i++)r(w*(.511+i*.029),h*.422,2,1,'#a14632');
      r(w*.755,h*.42,w*.115,h*.58,'#25466b75');
    }
  }else if(edge===10){
    a.sign(0,h*.046,w,h*.258,'#39383c','3M CAR CARE');
    a.shutter(1,h*.308,w-2,h*.69,'#929088');
  }else if(edge>=4&&edge<=8){
    r(0,0,w,h*.368,'#db5b27');
    a.display(0,h*.39,w,h*.61,'food');
    for(let i=0;i<w;i+=3)r(i,h*.379,3,3,i%6?'#ae3520':white);
    r(0,h*.786,w,2,'#e0a039');
    for(let x=0;x<w;x+=4)r(x,h*.77,2,h*.23,'#bd812b');
    if(edge===6)a.text('मिसळ',w*.5,h*.186,w-2,h*.212,white);
  }else{
    r(0,h*.18,w,h*.82,'#919083');
    for(let x=0;x<w;x+=3)r(x,h*.18,1,h*.82,'#27263048');
    r(0,h*.94,w,h*.06,ink);
  }
  r(0,0,w,1,'#675e4e');
}

function bank(a,edge){
  const {w,h,r,glass,sign,text,white,ink}=a;
  if(edge!==5){verandah(a,{rows:3,base:1,paint:'#d3caba',style:'plain'});return;}
  r(0,0,w,h,'#d6c8b4');
  for(const x of [.062,.225,.68,.836]){
    r(x*w,h*.091,w*.091,h*.197,'#8b685a');
    r(x*w+1,h*.097,w*.091-2,h*.124,ink);
    for(let i=2;i<w*.091;i+=3)r(x*w+i,h*.099,1,h*.119,'#8d766f');
  }
  glass(w*.371,h*.088,w*.27,h*.119,2,1,'#705d4e','#332b29');
  glass(w*.03,h*.323,w*.94,h*.151,19,2,'#949995','#697676');
  r(w*.031,h*.327,w*.938,h*.144,'#d2dada83');
  r(0,h*.55,w,h*.45,'#645e53');
  for(let i=0;i<3;i++){
    const x=w*i/3;
    a.display(x+2,h*.664,w/3-4,h*.306);
    r(x+3,h*.686,w/3-8,h*.239,'#d8d7cbc4');
    for(let k=0;k<3;k++)r(x+w*(.036+k*.058),h*(.85-.047*k),w*.074,h*.021,'#4477a2');
  }
  a.shutter(2,h*.65,w/3-4,h*.146,'#a39b8c');
  r(0,h*.537,w,h*.122,'#28588e');
  for(const [x,k,word] of [[0,.28,'एसव्हीसी बँक'],[.28,.49,'SVC CO-OPERATIVE BANK LTD.'],[.77,.23,'ATM']]){
    sign(w*x,h*.545,w*k,h*.109,'#2865aa',word,white,.55);
    r(w*x,h*.545,3,h*.109,white);
  }
  text('SVC',w*.44,h*.739,w*.12,5,'#2d6298');
}

const salonRow=row(3,.58,[1136.2,82.4],[1136.4,97.7],[
  ['Mahavir Beauty Care',.63,'महावीर ब्युटी केअर','#e3e0d1','goods','#b72d47'],
  [null,1,'','#83706a','glass']
]);
function gitai(a,edge){
  verandah(a,{rows:2,base:edge===3?.58:1,paint:'#d3ccc2',trim:'#998884',style:'plain'});
  if(edge===3){
    salonRow.paint(a);
    a.sign(0,a.h*.24,a.w,a.h*.092,'#96857e','गिताई');
    a.shutter(1,a.h*.71,a.w*.343,a.h*.29,'#a8a5a1');
  }
}
function photo(a,edge){
  const {w,h,r,poly,ink}=a;
  if(edge!==3){verandah(a,{rows:2,base:1,style:'open'});return;}
  r(0,0,w,h,'#c8bbaa');
  r(0,0,w,h*.39,ink);
  for(const i of [0,.51])poly('#447b62',i*w,2,(i+.49)*w,2,(i+.46)*w,h*.33,(i+.25)*w,h*.38,i*w,h*.36);
  for(let i=2;i<w;i+=4)r(i,h*.277,1,h*.128,'#252727');
  a.sign(1,h*.5,w-2,h*.16,'#e7ded0','फोटो एक्सप्रेस','#b53525');
  a.shutter(0,h*.675,w,h*.325,'#dedcd3');
  poly('#d24435',w*.4,h-2,w*.69,h*.822,w-2,h-2);
}

function fatcook(a,edge){
  const {w,h,r,glass,sign,white,text}=a;
  if(edge!==1&&edge!==0){verandah(a,{base:1,paint:'#ad987b',style:'plain'});return;}
  const k=edge===1?w:w*.19,x=w-k;
  r(0,0,w,h,'#9a8366');
  glass(0,h*.13,w,h*.223,Math.max(2,Math.round(w/13)),1,'#696454','#38342d');
  glass(0,h*.536,w,h*.44,Math.max(2,Math.round(w/12)),2,'#63554b','#252320');
  r(x,0,k,h*.107,'#30292a');
  text('VARAD CLINIC',x+k*.5,h*.055,k*.91,h*.047,white);
  sign(x,h*.354,k,h*.17,'#1c1b1c','FATCOOK');
  text('PURE VEG',x+k*.81,h*.496,k*.29,h*.033,white);
  r(x,h*.877,k,h*.123,'#50402d');
}

const ivory='#e1d8c1',red='#a8362c',dark='#232628';
// Shivneri Park Road enters High Street directly opposite Siemens. The
// outer lane has two separate food courts and a glass office over parking.
const high='Balewadi High Street',shivneri='Shivneri Park Road';
function skBay(a,edge){
  const {r,w,h,glass,text,sign,white,ink}=a;
  const front=edge===3;
  glass(0,0,w,h,front?10:12,7,'#8bb3bf','#264a4c');
  a.cornice(h*.026,2,'#635e54');
  if(front){
    text('DRUSHYA',w*.49,h*.172,w*.73,h*.058,white);
    text('STUDIO  /  PRODUCTIONS',w*.49,h*.217,w*.69,h*.023,white);
    text('Four Fountains',w*.49,h*.321,w*.73,h*.047,white);
    text('DE-STRESS SPA',w*.49,h*.356,w*.57,h*.022,white);
    text('CMT',w*.5,h*.482,w*.39,h*.073,white);
  }
  if(front||edge===2){
    const width=front?w*.49:w;
    for(let i=0;i<4;i++){
      const x=i%2*width/2,y=h*(i<2?.606:.738);
      r(x,y,width*.5,h*.132,i===0||i===3?'#ae3436':'#a2afad');
      if(i===1||i===2)a.figure(x+width*.27,y+h*.126,h*.118,ink);
      else for(let j=0;j<4;j++)r(x+3,y+h*.043+j*2,width*(j%2?.22:.33),1,'#dfccc0');
    }
    sign(0,h*.542,width,h*.067,'#5c4438','rentomojo.com');
    if(front)sign(w*.49,h*.542,w*.51,h*.067,'#2a2520','DENTAL & COSMETIC HOUSE');
  }
  if(edge===0){
    sign(w*.035,h*.39,w*.93,h*.35,'#ab3f33','Coming Home','#ffdeb9',.31);
    r(0,h*.748,w,3,ink);
  }
  r(0,h*.871,w,h*.129,'#252721');
  for(let i=0;i<4;i++)r(i*w*.319,h*.871,w*.042,h*.129,'#807c71');
}
function jagtap(a,edge){
  const {w,h,r,white,sign,glass}=a;
  if(edge!==3&&edge!==0){verandah(a,{base:1,paint:'#d0ccc3',trim:'#968975'});return;}
  r(0,0,w,h,'#858182');
  for(let j=0;j<3;j++){
    const y=h*(.128+j*.219);
    r(0,y,w*.33,h*.151,'#504f4f');
    glass(w*.41,y,w*.555,h*.177,4,1,'#7d7a75','#302e2b');
    r(w*.41,y+h*.114,w*.555,h*.079,'#dad6ca');
    r(w*.41,y+h*.079,w*.555,1,'#313131');
    r(w*.08,y+h*.029,w*.18,h*.112,'#a38267');
  }
  for(const x of [0,.319,.895])r(x*w,0,w*.074,h,white);
  if(edge===3){
    sign(0,h*.028,w*.38,h*.082,'#d3d1c8','JAGTAP HEIGHTS','#4d443d');
    sign(w*.04,h*.526,w*.277,h*.082,'#ebe6d8','ENT CLINIC','#2d487b');
  }
  r(0,h*.799,w,h*.201,'#2b2726');
  for(let i=0;i<4;i++)r(i*w*.314,h*.8,w*.06,h*.2,white);
}
function counter(name,poly,front,base,color,stores,start,end){
  const shops=row(front,base,start,end,stores,.31);
  return {name,poly,height:3.84,front,road:high,doors:shops.doors,draw(a,edge){
    const {w,h,r}=a;
    r(0,0,w,h,color);
    if(edge===front)shops.paint(a);
    else for(let i=0;i<w;i+=3)r(i,0,1,h,'#151b1a38');
    r(0,0,w,2,'#383328');
    if(name==="Tender's"){
      if(edge===0){
        a.sign(1,h*.08,w*.57,h*.28,'#231e1c','BOMBAY CHAAP CORNER','#edb24c');
        a.sign(1,h*.39,w*.57,h*.21,'#4d4644','MY SALON');
      }
      if(edge===3){
        r(w*.55,h*.766,w*.45,h*.234,'#924a32');
        r(w*.55,h*.735,w*.45,2,'#cc9474');
        for(let i=w*.65;i<w;i+=3)r(i,h*.56,1,h*.44,'#211f1c');
      }
    }
  }};
}
const shivneriSites={
  1389330225:{front:3,name:'SK Business Bay',road:high,height:21.8,draw:skBay,doors:[
    ['Drushya Productions & Studio',363.9,-290.4,0,1,0,.256],
    ['Four Fountains De-Stress Spa',364.3,-288.9,0,1,.256,.42],
    ['CMT',364.7,-287.3,0,1,.42,.54],
    ['RentoMojo',363.9,-288.1,0,.49,.54,.87],
    ['Dental & Cosmetic House',365.1,-284.3,.49,1,.54,.87],
    ['SK Business Bay',364.4,-285.6,0,1,.87,1]
  ]},
  1389330224:{front:3,name:'Jagtap Heights',road:shivneri,draw:jagtap,
    doors:[['Jagtap Heights',372,-303,0,1,0,1,0],['Ear Nose Throat Clinic',363.4,-307.1]]},
  // Street imagery shows open-sided metal roofs where the footprint import
  // stops at the taller buildings behind them. Keep the lane mouth open.
  [-351]:counter("Tender's",[[354.2,-302.6],[361.7,-303.1],[357.1,-325.9],[348.1,-324.8]],3,.119,'#916339',[
    ['Unique Shop',.15,'Unique Shop','#1d2825','goods'],
    [null,.29,'Pharmacy','#dfdfd4','goods','#aa373b'],
    ['Chai Street',.456,'CHAI STREET','#4c352a','food'],
    ["Tender's",.716,"Tender's",'#bc4b27','food'],
    ['Bombay Chaap Corner',1,'BOMBAY CHAAP CORNER','#262423','food','#e9b550']
  ],[346.3,-324.4],[352.4,-302.2]),
  [-362]:counter('The Belgian Waffle Company',[[366.8,-272.2],[373.3,-273.2],[370.8,-280.7],[363.2,-280.6]],3,.106,'#66452f',[
    ['The Belgian Waffle Company',.506,'Belgian Waffle','#dd9b31','food','#52271a'],
    ['Jhakaas',1,'झकास','#d8ccb2','food','#8e281d']
  ],[361.5,-280],[365.1,-271.6]),
  [-374]:counter('The High Street Chaap',[[382.7,-243.8],[391.3,-247.6],[384,-262.3],[375.4,-258.2]],3,.106,'#325a67',[
    ['Shandar Momo',.22,'Shandar Momo','#d8bc36','food','#ab3f27'],
    ['S. Kumar Wadewale',.465,'S. KUMAR WADEWALE','#b63725','food'],
    ['The High Street Chaap',.765,'THE HIGH STREET','#303631','food',undefined,'CHAAP'],
    [null,1,'','#82654d','goods']
  ],[373.7,-257.4],[381,-243]),
  // The mapped shops farther inside the lane use local place names, not
  // inferred names from imagery which snaps to the parallel Lane No. 3.
  359738794:lane('Gaikwad Villa',undefined,[row(2,.537,[519.9,-304.6],[502.5,-303.2],[
    [null,.44,'','#84675b','shut'],['Tiffin Journey',.82,'TIFFIN JOURNEY','#98403a','food'],
    [null,1,'','#8d897b','shut']
  ])],{road:shivneri,rows:1,columns:4,paint:'#d6b9af',trim:'#ac8476',style:'plain'}),
  359738791:lane('Manodnya',undefined,[row(2,.643,[547.2,-307.7],[536.1,-307.3],[
    [null,.458,'','#a69884','shut'],['Morning Delight',1,'MORNING DELIGHT','#9a5628','food']
  ])],{road:shivneri,rows:2,columns:3,paint:'#d9d1c0',trim:'#816960'}),
  1389330216:lane('Radha',undefined,[row(0,.712,[530.7,-312.9],[543,-313.3],[
    [null,.41,'','#ae976e','shut'],['My Salon',.829,'MY SALON','#53484a','glass'],[null,1,'','#b5afa8','shut']
  ])],{road:shivneri,rows:3,paint:'#d9d3c5',trim:'#a28c74',style:'rail'}),
  359924646:lane('Sunshine Villa',undefined,[row(0,.717,[787.6,-343.1],[804.5,-343.5],[
    ['Sunshine Paradise PG',1,'SUNSHINE PARADISE PG','#655948','glass']
  ])],{road:shivneri,rows:3,columns:4,paint:'#d5c6ac',trim:'#937d67'}),
  1389330200:lane('Sushil Kunj',undefined,[row(2,.74,[909,-331],[897,-331],[
    ['Swarnanagri Old Age Home',1,'SWARNANAGRI','#46666a','glass',undefined,'OLD AGE HOME']
  ])],{road:shivneri,rows:4,columns:3,paint:'#d6bda7',trim:'#8f796d'}),
  1389330199:lane('Shalini Smruti',undefined,[row(2,.711,[930,-331.1],[917,-331],[
    ['Hotel Yellow House',1,'HOTEL YELLOW HOUSE','#e3bb4d','glass','#493422']
  ])],{road:shivneri,rows:3,columns:3,paint:'#e0d5bc',trim:'#907967',style:'open'})
};

export const jupiter={
  ...shivneriSites,
  652021497:{front:1,road:hospitalRoad,draw:hospital},
  652021496:{front:0,road:hospitalRoad,draw:infinityTower,doors:[
    ...infinity.doors,['Balaji Infinity',1460,161.2,0,1,0,.845]],
    bays:Array.from({length:5},(_,j)=>{
      const x=j%2?.04:.34,y=.019+j*.09;
      return [[1437.5+x*25.6,161.12],[1437.5+(x+.62)*25.6,160.92],0,x,x+.62,y+.033,y+.09];
    })},
  359715086:{front:0,name:'Townhouse Oak Gravity Inn',road:hospitalRoad,draw:gravity,doors:[
    ...salon.doors,['Townhouse Oak Gravity Inn',1484,152.3,0,1,0,.77]]},
  // The eastern return ends at the veterinary clinic. The 3M drive passes
  // beside its end wall under a separate, free-standing studio sign.
  1216938564:{front:6,name:'Kalamkar Corner',road:hospitalRoad,height:4.48,draw:corner,corner:[4,5,7,8],
    doors:[...south.doors,['Sampurn Satvik Misal',1554.8,152.3],...turn.doors,
      ['3M Car Care',1555.7,92.2,0,1,0,1,10]]},
  // Keep the small service outline. From the road only a low pale screen
  // is visible behind the row of palms, with no apartment floors above it.
  359715129:{front:3,height:2.54,draw({w,h,r,white}){
    r(0,0,w,h,'#c2bfb3');
    for(let i=0;i<w;i+=14)r(i,0,2,h,white);
    for(let i=0;i<h;i+=6)r(0,i,w,1,'#87877f');
    r(0,0,w,2,white);
  }},
  359684008:{front:5,name:'SVC Co-Operative Bank',height:10.6,road,draw:bank,doors:[['SVC Co-Operative Bank',1113,85]]},
  359698727:{front:3,height:10.2,road,draw:gitai,doors:[...salonRow.doors,['Gitai',1136.2,94.7,0,1,0,.58]]},
  1330159985:{front:3,name:'Foto Express',road,draw:photo,doors:[['Foto Express',1135.4,79.5]]},
  359698877:lane('Matoshri',undefined,[row(3,.638,[1134.7,60.4],[1135,74.8],[
    [null,.42,'','#635454','shut'],[null,.76,'','#d7cbab','goods'],[null,1,'','#ccbea6','shut']
  ])],{rows:2,paint:'#e5d6bc',trim:'#a6a398'}),
  359715184:lane('Yogiraj',undefined,[row(3,.324,[1135.2,-3.7],[1135.9,14],[
    ["Sameer Men's Salon",.243,'SAMEER','#203747','glass'],
    ['Tapkir Doodh Dairy',.582,'तपकीर दूध डेअरी',ivory,'goods','#3b4789'],
    ['Swaranjali Mobile Shopee',.813,'SWARANJALI','#ddb54c','goods',dark],
    ['Electro Power System',1,'ELECTRO POWER','#31528c','goods']
  ])],{rows:1,paint:'#ddcfbd',trim:'#997552',style:'rail'}),
  359715190:{front:5,name:'Pratham Novelties',road,doors:[['Pratham Novelties',1142,-18.5]],
    draw(a,edge){
      verandah(a,{base:edge===5?.53:1,rows:1,paint:'#e3ded1',style:'plain'});
      if(edge!==5)return;
      a.display(0,a.h*.57,a.w,a.h*.43,'goods');
      a.sign(0,a.h*.46,a.w,a.h*.14,'#e2dfd8','PRATHAM NOVELTIES','#265495');
      a.poly('#b25048',0,a.h*.6,a.w*.81,a.h*.6,a.w*.75,a.h*.805,0,a.h*.855);
    }},
  359684014:lane('Chakankar Mala · South',undefined,[
    row(8,.72,[1114,6.5],[1113.9,-.6],[
      ['Anita Fashion',.5,'ANITA FASHION',ivory,'dress',dark],
      ['Kadambari Foods',1,'Kadambari Foods','#cba02c','food',red]]),
    row(10,.72,[1111.1,-.5],[1111,-5.9],[
      ['Rajal Copiers',.456,'राजल','#dfa242','goods',red],
      ['Parmar Drug Stores',1,'PARMAR',ivory,'goods',red,'DRUG STORES']]),
    row(12,.72,[1113.6,-5.9],[1113.5,-12.3],[
      ['Mataji Super Stores',1,'माताजी सुपर स्टोअर्स',ivory,'goods',red]])
  ],{rows:3,paint:'#e1dfd5',trim:'#9b9184'}),
  359684005:lane('Chakankar Mala · North',undefined,[
    row(1,.69,[1112.8,-20.5],[1112.6,-25.9],[
      ['The Sakhi',.5,'THE SAKHI','#a33a44','dress'],
      ['Sanika Opticals',1,'SANIKA',ivory,'glass',dark,'OPTICALS']]),
    row(3,.69,[1110.4,-25.8],[1110.3,-31.3],[
      ['Om Sai Medical',.56,'OM SAI MEDICAL','#e0ded4','goods','#327a44'],
      ['Mataji Collection Matching Center',1,'MATAJI','#b54529','dress']]),
    row(5,.69,[1112.5,-31.4],[1112.3,-38.5],[
      ['Prakash Variety',.53,'PRAKASH','#d1a037','goods',dark],
      ['Swabhimani Dairy',1,'स्वाभिमानी डेअरी','#385789','goods']])
  ],{rows:3,paint:'#d8d0bf',trim:'#8d735f',style:'open'}),
  359684163:lane('Chakankar Mala · Jalaram',undefined,[
    row(1,.757,[1100.7,-48.4],[1100.7,-54.6],[['Aura Beauty World',1,'aura','#98917a','glass',dark,'BEAUTY WORLD']]),
    row(3,.757,[1105.6,-54.6],[1105.4,-103.6],[
      ['Jalaram Decor',.098,'JALARAM DECOR','#746354','goods'],
      ['Beyond Smile',.19,'BEYOND SMILE','#3e3c3a','glass'],
      ['Shree Chamunda Architectural Hardware',.271,'श्री चामुंडा',ivory,'shut',red,'SHREE CHAMUNDA'],
      ['Axis Bank Chakankar Mala',.339,'AXIS BANK','#8c1e3b','glass',undefined,'ATM'],
      ['Jalaram Plywood Corporation',.455,'Jalaram Plywood Corporation',ivory,'goods',red,'जालाराम प्लायवुड'],
      ['Darpan Beauty Parlour',.548,'Darpan','#d2d0d0','glass','#9d3e34','Beauty Parlour'],
      ['Sudhaga',.643,'SUDHAGA',ivory,'dress','#5d4330'],
      ['Vaishnavi Furnishing & Mattresses',.786,'VAISHNAVI','#95411e','goods',undefined,'FURNISHING & MATTRESSES'],
      [null,1,'','#918578','shut']])
  ],{rows:4,style:'open',paint:'#e0dfd9',trim:'#767775'}),
  359684188:lane('Aawishkar Elegance',undefined,[row(1,.735,[1076,-201.7],[1070.4,-219.4],[
    ['Aaiji Medico',.178,'AAIJI MEDICO',ivory,'goods',red],
    ['Bharat Steel',.38,'भारत स्टील',red,'shut'],
    ['Shree Aaiji Clinic & Diagnostic Center',.598,'श्री आईजी क्लिनिक',ivory,'shut',red],
    ['Mangalam The Spiritual Store',.81,'MANGALAM',ivory,'goods','#a1562d','THE SPIRITUAL STORE'],
    ['Libra Auto Tools',1,'LIBRA AUTO TOOLS',ivory,'goods','#3a4867']
  ])],{rows:3,columns:4,paint:'#e0c387',trim:'#aa8252'}),
  359684067:lane('Om Vithai Mauli',undefined,[row(1,.51,[1042.4,-296.7],[1042.5,-306.9],[
    ['Janhavi Beauty Parlour',.245,'Janhavi','#b7a794','glass',red],
    ["The Royal Men's Parlour",.574,'ROYAL','#e4cb57','glass',red,"MEN'S PARLOUR"],
    ['Balaji Electrical',1,'बालाजी','#cf762e','goods']
  ])],{rows:1,paint:'#e2c895',trim:'#338367'}),
  359684192:lane('The Fountainhead',undefined,[
    row(1,.749,[1004.8,-345.1],[1004.6,-354.5],[
      ['Revibe Unisex Salon',.62,'REVIBE','#423633','glass'],
      ['Press Town',1,'PRESS TOWN','#e0a92d','shut',dark]]),
    row(5,.749,[1000,-358.7],[999.9,-362.6],[['Wellness Medical',1,'WELLNESS','#488058','goods']])
  ],{rows:4,paint:'#e8e1d1',style:'plain',trim:'#b8b6af'}),
  359684079:{front:1,name:'Fatcook',height:9.45,road,draw:fatcook,doors:[['Fatcook',975.7,-414.4]]},
  359715159:lane('Pooja Medical & General Stores',10.3,[row(3,.565,[978.8,-569.7],[980.5,-534.7],[
    ['Pooja Medical & General Stores',.247,'POOJA MEDICAL','#d4cdb6','goods',red,'+ GENERAL STORES +'],
    ['Ekdant Ceracraft',.452,'EKDANT','#49453d','glass','#dddbc5','CERACRAFTS'],
    ['Poonam Super Shoppee',.715,'POONAM','#b54336','goods',undefined,'SUPER SHOPPEE'],
    [null,1,'','#9f7451','dress']
  ])],{rows:2,columns:7,paint:'#b9a388',trim:'#9b7963'})
};
