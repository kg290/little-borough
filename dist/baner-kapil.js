// The stretch from Sai Empire, across the Baner Gaon platform and down
// the curve at Kapil Malhar. Keep the upper signs over the lower shops.
import {cooler,retailers,verandah} from './baner-shop-bays.js';

const paper='#eee7d8',pearl='#d4d1c7',ink='#272831',blue='#1a407b',brick='#983337';
function empire(a,e){
  const {r,w,h,night,glass,text,sign,display,wash,line}=a;
  if(e!==3){
    verandah(a,{base:1,paint:'#dbd8cd',trim:'#a9a18f',rows:5,style:'plain'});
    for(let i=1;i<5;i++)r(w*.68,h*i/5-1,w*.31,3,'#c29747');
    return;
  }
  r(0,0,w,h,'#a29a8a');
  for(const l of [0,.595]){
    const x=l*w,t=.405*w;
    r(x,0,t,h*.596,'#e4e3d8');r(x,0,t,4,pearl);
    glass(x+8,h*.054,t-16,h*.501,11,7,'#8f9ca1','#29333a',true);
    // Ribbed brushed aluminium border on both office wings.
    for(let j=0;j<8;j++)r(x+t*j/8,3,1,8,'#807c7669');
    for(let j=0;j<7;j++)r(x,h*(.054+.071*j),8,1,'#9087776b');
    r(x+6,h*.052,2,h*.505,'#515255');
    r(x,h*.566,t,h*.037,pearl);r(x,h*.596,t,3,'#575653');
    r(x+10,h*.561,t-20,1,paper);
    for(let i=0;i<5;i++)r(x+10+i*(t-20)*.2,h*.567,1,6,'#928c82');
  }
  text('LOGISPROUT',.19*w,h*.036,w*.225,h*.04,'#3c5460');
  const x=w*.405,t=w*.19;
  r(x,0,t,h*.606,'#837c70');
  for(let i=0;i<3;i++){
    const v=i*.192*h;
    r(x+3,v+3,t-6,h*.18,'#b7a691');
    r(x+t*.25,v+h*.067,t*.25,h*.102,ink);
    r(x+t*.56,v+h*.141,t*.29,h*.037,'#534e44');
    wash(x+3,v+3,t-6,h*.132,'#32241d9d','#65574900');
    line(x,v+h*.116,x+t,v+h*.116,'#5a5853',2);
    for(let j=0;j<11;j++)r(x+j*t/11,v+h*.115,1,h*.068,'#665f55');
    r(x,v+h*.155,t,h*.039,pearl);
    r(x,v+h*.151,t,2,paper);
  }
  r(x-1,0,4,h*.585,paper);r(x+t-3,0,4,h*.585,paper);
  r(w*.37,h*.42,w*.26,h*.102,'#282627');
  for(let j=0;j<10;j++)r(w*(.37+j*.026),h*.42,2,h*.095,'#4f4540');
  // The bowed centre balcony casts a narrow shadow down onto the banks.
  for(let j=-56;j<=56;j++){
    const v=h*(.493+.027*(1-(j/56)**2)),u=w*(.5+j*.00237);
    r(u,v,.00237*w+1,.096*h,night?'#ba8338':Math.abs(j)>48?'#bb8729':'#e1b33b');
    r(u,v,.00237*w+1,2,'#efd372');
    r(u,v+.093*h,.00237*w+1,3,'#75542d');
  }
  text('SAI EMPIRE',w*.5,h*.562,w*.221,h*.057,'#39342a');
  display(0,h*.657,w,h*.16);
  for(const [l,d,word,bg] of [[0,.157,'NILAYAM','#793036'],[.157,.379,'IndusInd Bank',brick],
    [.379,.496,'येस बँक',blue],[.496,.613,'YES BANK',blue],[.613,.864,'HDFC BANK','#1d427e'],[.864,1,'Poonawalla','#81332e']]){
    const x=l*w,k=(d-l)*w;
    sign(x+1,h*.613,k-1,h*.079,bg,word);
    r(x,h*.69,3,h*.133,pearl);
    if(l===.379||l===.496)line(x+k-10,h*.662,x+k-3,h*.608,'#be3438',3);
    if(l===.613){r(x+5,h*.628,11,11,'#bd2e29');r(x+8,h*.642,5,5,paper);}
  }
  r(0,h*.802,w,5,'#a09b87');
  retailers(a,.818,[[.13,'Charcoal Eats','#393437','food'],[.244,'BED & BEDDING','#65515a','goods'],
    [.356,'ICONIC 32',pearl,'glass',ink],[.496,'davaindia','#edece6','goods','#2b824e'],
    [.603,'SUJATA MASTANI','#9d3735','food'],[.675,'iPhone Repair',ink,'goods'],
    [.782,'DISHA SERVICES','#437882'],[.864,'ESSENCE ENT','#055d7a'],[1,'GOLD LOAN','#b4451c']],.345);
}
function atria(a,e){
  const {w,h,r,sign,text,glass}=a;
  if(e!==0){verandah(a,{base:1,rows:3,style:'plain',paint:'#ccc0a6'});return;}
  r(0,0,w,h,'#bdb8aa');
  glass(6,5,w-12,h*.6,11,6,'#728789','#29383a',true);
  for(let i=1;i<3;i++)r(0,h*i*.24,w,4,pearl);
  for(let i=0;i<3;i++)r(i*w*.42,1,w*.04,h*.68,'#aba494');
  sign(w*.42,h*.483,w*.43,h*.13,'#402934','Malaka Spice','#edbb73');
  text('ATRIA',w*.23,h*.094,w*.239,h*.071,paper);
  retailers(a,.648,[[.565,'जनता सहकारी बँक','#1d467a','glass',paper,'JANATA SAHAKARI BANK'],
    [1,'Malaka Spice','#462a29','food','#e5c797']],.35);
}
function karan(a,e){
  const {r,w,h,text}=a;
  verandah(a,{base:e===0?.75:1,paint:'#c8bfaa',trim:'#9b9080',rows:e===0?3:4,style:'plain'});
  if(e!==0)return;
  r(0,h*.654,w,h*.101,'#cabfa9');
  r(0,h*.729,w,4,'#554e42');text('KARAN  PARK',.52*w,h*.687,w*.51,h*.045,'#474138');
  retailers(a,.75,[[.328,'PAINTBOX','#282626','glass','#ead5aa','NAILCARE'],[.59,'','#dad9ce','goods'],[1,'कामाक्षी','#493027','food','#f7ddad']],.352);
}
function tamhane(a,e){
  const {r,h,w,glass,sign,text,poly,random}=a;
  if(e!==0){verandah(a,{base:1,rows:3,style:'plain',paint:'#ccbda6'});return;}
  r(0,0,w,h,'#c7c4b7');
  glass(3,6,w-7,h*.672,15,6,'#818c91','#303739',true);
  r(w*.478,6,w*.037,h*.681,'#3b4244');
  sign(1,h*.04,w*.992,h*.105,paper,'');
  text('SPORTS',w*.38,h*.092,w*.267,h*.096,'#bd3631');
  text('XPRESS',w*.659,h*.092,w*.247,h*.096,'#31323f');
  for(let i=0;i<3;i++)poly(ink,w*.51+i*5,h*.05,w*.524+i*5,h*.091,w*.51+i*5,h*.13,w*.517+i*5,h*.13,w*.531+i*5,h*.091,w*.517+i*5,h*.05);
  r(2,h*.153,w*.457,h*.194,'#333957');
  for(let i=0;i<14;i++){
    const x=w*(i<6?.012+.073*i:.545+.055*(i-6)),y=h*(.199+random()*.055);
    a.figure(x+6,y+h*.092,h*.14,[brick,'#6e7e93','#c78935','#b4a391'][i%4]);
  }
  sign(0,h*.337,w*.32,h*.087,ink,'SM TRENDS');
  sign(w*.32,h*.337,w*.185,h*.087,'#693737','DERMA');
  sign(w*.506,h*.337,w*.494,h*.088,paper,'SPORTS DYNASTY',blue,.758);
  r(2,h*.43,w*.49,h*.221,'#344060');
  text('TAMHANE & ASSOCIATES',w*.247,h*.514,w*.407,h*.053,'#ede0ae');
  retailers(a,.66,[[.207,'सिद्धेश्वर','#b73224','goods'],[.395,'सम्राट','#b63123','goods'],
    [.57,'MAMTA','#b83528','goods'],[1,'Vision Express','#38393e','glass']],.31);
  // Coiled hoses above the hardware counter.
  for(let i=0;i<13;i++){
    const x=w*(.105+.033*i);
    a.g.lineWidth=2;a.g.strokeStyle=['#d7d8bc','#485b87','#73816b','#ba7932','#2c9370'][i%5];
    a.g.beginPath();a.g.ellipse(x,h*.817,4,7,-.25,0,Math.PI*2);a.g.stroke();
  }
}
function hari(a,e){
  verandah(a,{base:e===0?.757:1,paint:'#dfd1bd',trim:'#ae8478',style:'plain',rows:e===0?3:4});
  if(e===0){
    retailers(a,.757,[[1,'Canara Bank','#0191af']],.392);
    a.poly('#dfb14a',a.w*.83,a.h*.771,a.w*.97,a.h*.791,a.w*.873,a.h*.84);
    cooler(a,a.w*.57,a.h*.688);
  }
}
function service({w,h,r,random},e){
  r(0,0,w,h,'#99725e');
  for(let y=0;y<h;y+=3)for(let x=-3*(y%2);x<w;x+=7)r(x,y,6,2,random()<.6?'#845e4d':'#b88a73');
  r(0,0,w,3,'#584b40');r(0,h-9,w,9,'#9c9583');
  if(e!==1)return;
  for(let i=0;i<7;i++){
    const x=w*(.05+i*.129);
    r(x,h*.184,w*.073,h*.31,'#393933');r(x,h*.161,w*.075,2,'#d1b596');
    for(let j=0;j<4;j++)r(x,h*(.221+.065*j),w*.073,1,'#727262');
  }
}
function brickScreen(a,e){
  const {r,w,h,wash,random}=a;
  r(0,0,w,h,'#674737');
  for(let y=2;y<h*.81;y+=4){
    for(let x=0;x<w;x+=4)r(x,y,3.4,3.55,random()<.5?'#a96244':'#945538');
  }
  for(const j of [0,.31,.55,.795])r(0,j*h,w,2,'#372e2a');
  if(e===1){
    for(const [l,u,d,b] of [[.405,.019,.263,.218],[.45,.329,.034,.211],[.63,.329,.034,.211],
      [.294,.562,.035,.213],[.818,.562,.035,.213],[.13,.412,.054,.075],[.13,.659,.054,.075]]){
      r(l*w-2,u*h,d*w+4,b*h+2,'#784332');
      wash(l*w,u*h,d*w,b*h,'#201d1c','#41342b');
      r(l*w,u*h+b*h,d*w,2,'#c59068');
    }
    for(let i=0;i<3;i++){
      const x=w*(.45+i*.081);
      r(x,4,1,h*.089,'#191918');r(x-2,h*.11,5,6,'#f9c887');
    }
    for(let k=0;k<31;k++)r(w*(.405+k*.0083),h*.206+random()*7,4,4,random()>.6?'#627347':'#4b512c');
  }
  r(0,h*.809,w,h*.196,'#34312f');
  a.display(4,h*.837,w-8,h*.167,'food');
  if(e===1)a.sign(w*.405,h*.829,w*.255,h*.065,'#37291f','FLIPSIDE',paper);
}
function prachi(a,e){
  const {r,poly,w,h,line,random}=a;
  if(e!==10){verandah(a,{base:1,paint:'#cfbfa9',trim:'#ae8c78',style:'open',rows:7});return;}
  const base=.845;
  r(0,0,w,h,'#ded5c5');
  for(const q of [0,.775]){
    r(q*w,h*.58,w*.225,h*.265,'#9d7156');
    for(let i=0;i<9;i++)r(q*w,h*(.58+i*.03),w*.225,1,'#c89d82');
  }
  for(let j=0;j<6;j++){
    const y=h*j*base/6;
    for(const l of [.074,.241,.679,.85]){
      r(w*l,y+h*.05,w*.075,h*.05,'#504941');r(w*l,y+h*.046,w*.075,2,'#7f7369');
      for(let k=0;k<3;k++)r(w*l,y+h*(.074+.011*k),w*.075,1,'#b9b3a6');
      r(w*l-3,y+h*.1,w*.075+6,3,'#eee5d0');
      if((l===.074||l===.85)&&j<4)for(let i=0;i<3;i++){
        const x=w*(l+.013+.029*i),v=y+6;
        poly('#aa8166',x-4,v,x,v-4,x+4,v,x,v+4);
      }
    }
    const x=w*.337,d=w*.319;
    r(x,y,d,h*.133,'#564b41');r(x+6,y+4,d-12,h*.117,'#907e6d');
    r(x+d*.58,y+h*.042,d*.28,h*.074,ink);
    a.wash(x,y,d,h*.104,'#231f26cf','#211d2400');
    r(x,y+h*.112,d,h*.026,'#b4a89b');
    for(let k=0;k<3;k++)line(x,y+h*(.09+k*.01),x+d,y+h*(.09+k*.01),'#453c35');
    for(let i=0;i<d;i+=6)r(x+i,y+h*.093,1,h*.022,'#635950');
    if(random()>.42)for(let i=0;i<13;i++)r(x+random()*24,y+h*.103-random()*11,4,7,i%2?'#42592d':'#647641');
    if(j===5)cooler(a,x+11,y+h*.082);
  }
  for(const f of [.213,.322,.661,.767]){r(f*w,0,4,h*base,'#e7e1d1');r(f*w+4,0,2,h*base,'#37241a59');}
  retailers(a,base,[[.18,'KIOSK KAFFEE','#323529','food'],[.507,'गणेश भेळ','#ecdfc4','food','#287534'],
    [.805,'Satyam','#4b3932','goods',paper,'HARDWARE & PLYWOOD'],[1,'','#50403a','shut']],.314);
}
function lights(a,e){
  const {w,h,r,text,wash}=a;
  r(0,0,w,h,'#9f6650');
  for(let i=0;i<w;i+=4)r(i,0,1,h,'#bc8463');
  if(e!==2){text('Sun Lights',w*.5,h*.31,w*.58,h*.091,paper);return;}
  text('सन लाइट्स',w*.5,h*.15,w*.8,h*.085,paper);
  text('Sun Lights',w*.55,h*.224,w*.59,h*.041,paper);
  for(let i=0;i<4;i++){
    const x=w*(.041+i*.24);
    wash(x,h*.3,.191*w,h*.235,'#332926','#59514a');
    for(let j=1;j<4;j++){
      const u=x+j*.048*w,v=h*(.361+j%2*.08);
      r(u,h*.31,1,v-h*.31,'#7d7056');r(u-1,v,4,4,a.night?'#ffe796':'#e5cc94');
    }
  }
  retailers(a,.615,[[1,'FROZEN BOTTLE','#71422d','food',paper,'फ्रोझन बॉटल']],.372);
}
function samarth(a,e){
  const {w,h,r,glass,sign}=a;
  if(e!==4&&e!==6){verandah(a,{base:1,paint:'#baac95',rows:3});return;}
  r(0,0,w,h,'#948779');glass(1,6,w-2,h*.626,8,4,'#818f96','#403840',true);
  sign(0,h*.097,w,h*.126,'#393b45','SPACE',paper);
  sign(0,h*.313,w,h*.093,e===6?'#ad3437':pearl,e===6?'Muthoot Finance':'',paper);
  if(e===4)retailers(a,.625,[[.577,'DRY FRUIT HOUSE','#71452f','goods'],[1,'Prestige','#b5292f','goods']],.349);
  else retailers(a,.619,[[.854,'समर्थ सहकारी बँक लि.','#dc9f24','shut','#792419','SAMARTH SAHAKARI BANK'],[1,'ATM',ink]],.381);
}
export const kapil={
  229873828:{name:'Sai Empire',front:3,observedLevels:5,draw:empire,
    bays:[[[1931,734.7],[1933.3,735.9],3,.37,.433,.42,.617],
      [[1933.3,735.9],[1938.5,737],3,.433,.567,.42,.617],
      [[1938.5,737],[1941.5,736.9],3,.567,.63,.42,.617]],doors:[
    ['Sai Empire',1935.1,737.1,0,1,0,.611],
    ['Hotel Nilayam Family Restaurant',1919.3,733.2,0,.157,.611,.815],
    ['IndusInd Bank Sai Empire',1926.3,735.3,.157,.379,.611,.815],
    ['Yes Bank',1936.9,737.5,.379,.613,.611,.815],
    ['HDFC Bank Sai Empire',1946.4,739.4,.613,.864,.611,.815],
    ['Poonawala Fincorp Gold Loan',1953.2,740.8,.864,1,.611],
    ['Charcoal Eats/B Burger Cloud Kitchen',1918.6,733.2,0,.13,.815],
    ['Bed & Bedding Co.',1923.6,734.3,.13,.244,.815],['Iconic 32',1928,735,.244,.356,.815],
    ['Davaindia Generic Pharmacy',1932.6,736.4,.356,.496,.815],
    ['Sujata Mastani',1938.1,737.6,.496,.603,.815],
    ['iPhone Repair - Phone Repair & Accessories',1940.8,738.1,.603,.675,.815],
    ['Disha Services',1944.2,738.6,.675,.782,.815],['Essence ENT Clinic',1948.8,739.5,.782,.864,.815]]},
  359748026:{name:'Atria',front:0,draw:atria,doors:[
    ['Atria',1972.7,745.9,0,1,0,.45],['Janata Sahakari Bank Baner Branch',1970.3,745.2,0,.565,.45],
    ['Malaka Spice',1980.4,746.3,.565,1,.45]]},
  359748425:{name:'Karan Park',front:0,draw:karan,doors:[
    ['Karan Park',1997.8,762.4,0,1,0,.75],['The Paintbox Nailcare',1993.6,761.9,0,.328,.75],
    ['Maa Kamakshi Satvam',2001.5,762.4,.59,1,.75]]},
  359568505:{name:'Tamhane Complex',front:0,draw:tamhane,doors:[
    ['Sports Express',2024.5,770.8,0,1,0,.33],['SM Trends',2015.8,769,0,.32,.33,.43],
    ['Sports Dynasty',2029,771.4,.5,1,.33,.66],['Adv. Ashish Tamhane & Associates',2018.9,769.5,0,.5,.43,.66],
    ['Siddheshwar Enterprises',2014.4,768.7,0,.207,.66],['Samrat Enterprises',2019,769.6,.207,.395,.66],
    ['Mamta Sanitaryware',2023,770.3,.395,.57,.66],['Vision Express',2028.7,771.4,.57,1,.66]]},
  359748341:{name:'Hari Sadan',front:0,draw:hari,doors:[
    ['Hari Sadan',2045.3,772.2,0,1,0,.757],['Canara Bank Hari Sadan',2041,772.1,0,1,.757]]},
  359568518:{front:2,draw:a=>verandah(a,{base:1,rows:3,paint:'#dcdac7',trim:'#658298',style:'rail'})},
  359748043:{front:2,draw:a=>verandah(a,{base:1,rows:2,paint:'#d8d5c0',trim:'#718489',style:'plain'})},
  1216938558:{front:1,draw:service},
  1307015556:{name:'Gulmohar Bar & Curryhouse',front:1,height:13.1,draw:brickScreen,
    doors:[['Flipside Cafe & Bar',2062.3,795.4]]},
  359747809:{name:'Prachi Residency',front:10,draw:prachi,doors:[
    ['Prachi Residency',2046.6,819.4,0,1,0,.845],['Kiosk Kaffee',2063.7,829.2,0,.18,.845],
    ['Ganesh Bhel',2058.6,826.2,.18,.507,.845],['Satyam Hardware & Plywood',2051.1,821.7,.507,.805,.845]]},
  1503884130:{name:'Sun Lights',front:2,draw:lights,doors:[
    ['Sun Lights',2076.1,836.9,0,1,0,.615],['Frozen Bottle',2079.3,838.6,0,1,.615]]},
  359748496:{name:'Samarth Sahakari Bank Limited Solapur',front:6,height:12.9,draw:samarth,doors:[
    ['Samarth Sahakari Bank Limited Solapur',2089.9,844.9,.01,.854,.619],
    ['Muthoot Finance Kapil Malhar',2092.9,846.8,0,1,.224,.619],
    ['Prestige Exclusive',2101.9,849.6,.577,1,.625,1,4],['Dry Fruit House',2107.7,853.4,0,.577,.625,1,4]]},
};
