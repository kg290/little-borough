// Baner Gaon, between the curved glassworks corner and the Metro station.
import {retailers,shopBays,verandah} from './baner-shop-bays.js';
const stone='#69665b',charcoal='#2e3031',milk='#ece0be',red='#ac3128',inkBlue='#263c59';
const small=(front,base,rows,options)=>(a,e)=>shopBays(a,e,front,base,rows,options);

// The roof of the central canopy and the battlement silhouette are cut out
// against the sky. The tapered ends of the traffic island have lower walls.
function parapet(e){
  const count=[10,4,11,4,7][e];
  return t=>{
    if(e===2&&t>.265&&t<.79)return .065+Math.abs(t-.53)*.54;
    const base=e===2&&t>.83||e===3?.106:.429;
    return base+(t*count%1<.28?.074:.081*Math.abs((t*count%1)-.64));
  };
}
function chowk(a,e){
  const {w,h,r,poly,random,text,night}=a;
  r(0,0,w,h,stone);
  const rows=12,dy=h/rows;
  for(let j=0;j<rows;j++){
    const y=j*dy;
    for(let x=j%2?-dy:0;x<w;x+=dy*2.1){
      const m=random(),block=m<.2?'#56544b':m<.56?'#666358':'#615f52';
      r(x,y,dy*2.1-1,dy-1,block);
      r(x,y,dy*2.1-1,1,'#b9b39950');
    }
  }
  const bright=night?'#8a7960':'#a09678';
  for(const frac of [.156,.61,.67,.905]){
    const y=h*frac;r(0,y,w,h*.065,'#383938');r(0,y,w,2,bright);
  }
  for(let x=4;x<w-3;x+=6){
    r(x,h*.299,1,h*.202,bright);
    r(x,h*.63,3,h*.075,'#433e37');
    r(x,h*.647,2,2,stone);
  }
  if(e!==2)return;
  const mid=w*.53;
  const q=w*.202;
  r(mid-q,h*.218,q*2,h*.415,'#37332b');
  for(let i=0;i<2;i++){
    const x=mid+(i?1:-1)*q;
    r(x-2,h*.189,4,h*.415,'#a58a5b');r(x-2,h*.225,1,h*.388,'#dbc28b');
    r(x-3,h*.537,6,h*.085,'#725c42');r(x-4,h*.19,8,h*.04,'#b49356');
  }
  for(let i=0;i<5;i++){
    const x=mid-q+2*q*i/5;
    poly('#bda16a',x,h*.202,x+q*.13,h*(i===2?.341:.277),x+q*.4,h*.202);
  }
  poly('#b39a69',mid-q-5,h*.215,mid-q*.54,h*.116,mid,h*.069,mid+q*.54,h*.116,mid+q+5,h*.215);
  r(mid-q-5,h*.208,q*2+10,2,'#e3c78b');
  r(mid-2,h*.29,4,h*.08,'#ba8c4d');
  r(mid-4,h*.377,8,h*.135,'#a87541');
  r(mid-7,h*.521,14,h*.062,'#92643c');
  poly('#e29745',mid-4,h*.31,mid+1,h*.277,mid+4,h*.34);
  r(mid-q,h*.733,q*2,h*.107,'#373632');
  text('छत्रपती शिवाजी महाराज',mid,h*.79,q*1.87,h*.065,'#d3b57b');
}
function eyewear(a,e){
  const {w,h,r,glass,white,sign,display,shutter,line,text}=a;
  if(e!==2&&e!==3&&e!==1)return verandah(a,{base:1,paint:'#85847d',rows:4,style:'plain'});
  const face=e===2,upper=face?.4:0;
  r(0,0,w,h,'#343e47');
  glass(0,h*.074,w,h*.406,Math.max(2,Math.round(w/26)),2,'#465863','#222e38');
  r(0,h*.074,w,h*.406,'#1e2e39a6');
  r(0,h*.473,w,h*.029,'#b8b4a9');
  r(0,h*.824,w,h*.024,'#222423');
  const x=upper*w,u=w-x;
  if(e!==1){
    display(x,h*.612,u,h*.205,'glass');
    sign(x,h*.502,u,h*.109,'#222327',e===2?'       lenskart':'लेन्सकार्ट',white,.65);
    if(face){
      for(const k of [.12,.197]){
        a.g.strokeStyle=white;a.g.lineWidth=1.85;
        a.g.beginPath();a.g.ellipse(x+k*u,h*.556,u*.043,h*.026,.34,0,Math.PI*2);a.g.stroke();
      }
    }
    display(x,h*.9,u,h*.1,'glass');
    sign(x,h*.846,u,h*.06,'#41382e',face?'लेन्स एन फ्रेम्स       LENS N FRAMES':'LENS N FRAMES',milk);
  }
  if(face){
    sign(w*.421,h*.146,w*.515,h*.115,'#d1c8c0','Advanced     GroHair','#6a3940',.49);
    sign(0,h*.366,w*.234,h*.106,'#e2ddcc','DHANVANTARI  CLINIC',inkBlue,.41);
    shutter(0,h*.612,w*.223,h*.206,'#837f77');
    sign(0,h*.506,w*.223,h*.1,'#282a2f','EYEFACTOR',white,.53);
    sign(w*.229,h*.505,w*.168,h*.106,'#bdbab4','GroHair',inkBlue,.47);
    display(w*.251,h*.612,w*.147,h*.209);
    sign(0,h*.848,w*.385,h*.053,'#52493c','VISION STUDIO   •   Lens',white);
    display(0,h*.9,w*.19,h*.105);
    sign(w*.193,h*.902,w*.181,h*.098,'#1e2728','LENS & SPEX',white,.4);
    for(let j=0;j<9;j++)r(w*(.299-j*.003),h*(.817+.02*j),w*(.105+.006*j),h*.019,j%2?'#b3ac9d':'#716e6a');
    line(w*.287,h*.764,w*.253,h*.967,'#d4cdc2',2);
    line(w*.42,h*.764,w*.458,h*.967,'#d4cdc2',2);
  }
  if(e===1)sign(0,h*.514,w,h*.106,'#292a2c','EYEFACTOR',white,.38);
  for(let i=0;i<w;i+=12)r(i,h*.745,1,h*.076,'#b4b2ab');
  r(0,h*.762,w,1,'#d7d4cc');r(0,h*.792,w,1,'#bbbcb2');
  if(!face&&e===3)text('grohair',w*.5,h*.18,w*.68,h*.069,white);
}
function repair(a,e){
  if(e!==2)return verandah(a,{rows:1,style:'plain',base:1,paint:'#9c8064'});
  const {w,h,r,sign}=a;
  r(0,0,w,h,'#a5987e');
  for(let x=0;x<w;x+=3)r(x,0,2,h*.22,'#4e544c');
  retailers(a,.461,[[.29,'आर्य  मोबाईल','#454628','goods','#efc95e'],[.625,'iFiXiT','#22252b','goods'],[1,'क्षितिज कलेक्शन','#784534','dress']],.235);
  sign(w*.146,h*.209,w*.544,h*.235,'#242832','iFiXiT','#ddd7c8',.743);
  r(0,h*.19,w,3,charcoal);
}
function ramrajya(a,e){
  const front=e===2;
  verandah(a,{base:front?.539:1,rows:front?1:2,paint:'#cebd9e',trim:'#917862',columns:2,style:'rail'});
  if(!front)return;
  const {w,h,r}=a;
  retailers(a,.516,[[.511,'पुणे ऑटोमोबाईल्स','#c7a846','goods','#2d3860'],[1,'SHARDA','#27282b','goods','#e5dcc6','ELECTRICALS  &  ELECTRONICS']],.344);
  r(0,h*.28,w,2,'#45463e');r(0,h*.422,w,1,'#151e22');
  r(w*.22,h*.402,w*.24,3,'#d49845');
  for(let i=0;i<7;i++)r(w*(.045+i*.141),h*.315,1,h*.151,'#333331');
}
function restaurant(a,e){
  const {w,h,r,sign,display,text}=a;
  if(e>1)return verandah(a,{base:1,rows:2,paint:'#ab9473',style:'plain'});
  r(0,0,w,h,'#664330');
  for(let i=0;i<h;i+=2){
    r(w*.09,i,w*.82,1,i%6?'#865d42':'#76563a');
    if(i%4===0)r(w*.196,i,w*.393,1,'#b38a5633');
  }
  if(e===0){
    sign(w*.23,h*.163,w*.77,h*.213,'#694832','मेजवानी','#fff3dc',.869);
    text('MEJWANI',w*.605,h*.425,w*.64,h*.064,milk);
  }else text('मेजवानी',w*.31,h*.272,w*.565,h*.125,milk);
  display(4,h*.568,w-8,h*.43,'glass');
  r(4,h*.568,w-8,3,'#211f1c');
}
function classes(a,e){
  const front=e===0||e===2;
  verandah(a,{base:front?.682:1,rows:front?2:3,paint:'#b9b1aa',trim:'#8d7e89',columns:2,style:'plain'});
  if(!front)return;
  const {r,w,h,sign,text}=a;
  r(0,0,w*.679,h*.665,'#9c8d9b');
  if(e===0){
    sign(w*.05,h*.269,w*.59,h*.219,'#d6d3c4','TALENT HUNT CLASSES','#933633',.42);
    sign(w*.04,h*.16,w*.61,h*.082,'#e5dacf','टॅलेंट हंट क्लासेस','#8e4143');
    retailers(a,.668,[[.621,'CYCLE STORE',inkBlue,'goods'],[1,'ZBNF   STORE','#d2c4a2','goods','#264a43']],.246);
  }else{
    r(w*.242,h*.063,w*.328,h*.536,'#c5c2b6');
    for(let i=0;i<3;i++)text('THC'[i],w*.402,h*(.158+i*.168),w*.309,h*.149,red);
    a.shutter(0,h*.67,w,h*.33,'#7a7063');
  }
}
function gayatri(a,e){
  const {w,h,r,glass,sign,text}=a;
  if(e!==0)return verandah(a,{base:1,paint:'#d4d1cb',trim:'#a4a295',style:'plain',rows:5});
  r(0,0,w,h,'#d4d1c8');
  for(let j=0;j<4;j++){
    const y=h*(.151+j*.166);
    glass(w*.088,y,w*.82,h*.119,4,1,'#aababa','#627072');
    r(w*.03,y+h*.125,w*.937,h*.014,'#b9a164');
  }
  r(0,0,w,h*.043,charcoal);glass(w*.05,2,w*.89,h*.056,7,1,'#717366','#363934');
  text('गायत्री',w*.49,h*.105,w*.652,h*.062,'#883e2d');
  a.display(0,h*.868,w,h*.132);
  sign(0,h*.792,w,h*.082,'#d7d3bf','COSMOS BANK','#316245',.64);
}
function vasudha(a,e){
  const {w,h,r,glass}=a;
  if(e!==2&&e!==3)return verandah(a,{base:1,paint:'#b7bec0',rows:5,style:'plain'});
  r(0,0,w,h,'#cbc9c2');
  for(let k=0;k<w;k+=13)r(k,0,1,h,'#41485642');
  for(let k=0;k<h;k+=12)r(0,k,w,1,'#4146534d');
  for(let k=0;k<3;k++){
    const x=w*(.102+k*.298);
    glass(x,h*.04,w*.237,h*.096,4,1,'#777c80','#535a5e');
    glass(x,h*.188,w*.237,h*.536,3,3,'#a9bcc4','#354856');
    r(x,h*.445,w*.237,h*.279,'#23333e76');
    r(x,h*.575,w*.237,2,'#718390');
    r(x-1,0,1,h*.785,'#797675');
  }
  if(e===2){
    retailers(a,.776,[[.355,'TITAN  EYE+',charcoal],[.66,'KAFF','#252628','goods'],[1,'SAMSUNG','#282a2f']],.254);
    r(w*.041,h*.876,w*.279,h*.029,'#a5322a');
  }else{
    a.shutter(0,h*.778,w,h*.222,'#696562');
    a.sign(0,h*.76,w*.421,h*.059,charcoal,'SAMSUNG');
  }
}
function ujwal(a,e){
  const front=e>=6&&e<=10;
  verandah(a,{base:front?.734:1,paint:'#aaa28b',trim:'#776f61',rows:front?3:4,columns:e%2?2:1,style:'plain'});
  if(!front)return;
  if(e===10)retailers(a,.725,[[1,'Blue Diamond','#d5d1b8','glass','#3b5476']],.248);
  else if(e===8)retailers(a,.725,[[1,'','#782c28','food']],.234);
  else a.shutter(0,a.h*.721,a.w,a.h*.279,'#84786a');
}
function duroflex(a,e){
  const {w,h,r,sign}=a;
  if(e!==0&&e!==5)return verandah(a,{base:1,paint:'#dbb596',trim:'#a5816b',rows:2,style:'plain'});
  r(0,0,w,h,'#cca584');
  for(const x of [.09,.58]){
    r(w*x,h*.192,w*.286,h*.198,'#563d32');r(w*x+1,h*.217,w*.25,h*.15,'#3e3431');
  }
  if(e===5)sign(w*.5,h*.194,w*.473,h*.18,'#d6c5a6','fnp','#76522e');
  retailers(a,.51,[[.72,'duroflex',red,'glass','#fff7e6','MATTRESSES'],[1,'','#28242b','shut']],.36);
}
export const gaon={
  359748229:{front:2,draw:small(2,.157,[[1,'रामकृष्णहरी','#e1ded2','shut',red]],{paint:'#9b957a',rows:1})},
  359748366:{name:'Aesthetic Pro',front:4,draw:small(4,.189,[[1,'AESTHETIC PRO','#292c29','shut',milk]],{rows:1,paint:'#50616a'}),doors:[['Aesthetic Pro',1721.6,634.6]]},
  1503884140:{name:'iFixit by Aarya Mobile',front:2,height:4.8,draw:repair,doors:[
    ['iFixit by Aarya Mobile',1730.9,645.3,0,.625],['Kshitij Collection',1728.2,644.7,.625,1]]},
  1503884139:{front:2,height:5.5,draw:small(2,.18,[[.46,'','#636052','shut'],[1,'','#635746','goods']],{paint:'#776757',rows:1})},
  359748480:{front:2,height:7.1,draw:(a)=>verandah(a,{rows:2,paint:'#94816b',base:1,style:'plain'})},
  1503884138:{name:'Lenskart',front:2,height:12.7,draw:eyewear,doors:[
    ['Lenskart',1759.4,677.4,.4,1,.474,.841],['Lens N Frames',1753,675.9,0,1,.841,1,3],
    ['Vision Studio',1770.1,686.6,0,.4,.84,.902],['Lens & Spex',1768.1,685,.177,.4,.902],
    ['Eyefactor',1770.9,686.9,0,.221,.474,.84],['Dhanvantari Clinic',1771.2,687.9,0,.23,.336,.474],
    ['Advanced GroHair & GloSkin',1761.5,679.3,.33,1,0,.471]]},
  '-1776':{name:'Chhatrapati Shivaji Maharaj Statue',height:6.7,front:2,draw:chowk,roofCut:parapet,
    poly:[[1772.3,695.2],[1782.6,697.4],[1783.8,694.7],[1776,688.5],[1773.6,689.6]],
    doors:[['Chhatrapati Shivaji Maharaj Statue',1780.8,690.7]]},
  359747919:{front:2,height:7.2,draw:small(2,.52,[[.386,'ADAA','#303c47','dress'],[1,'','#eee0c0','goods']],{rows:1,paint:'#d5b794',trim:'#bc654e',columns:3})},
  359748123:{name:'Pride Chemist',front:2,height:7.2,draw:small(2,.525,[[.37,'ADAA','#243232','dress'],[1,'PRIDE CHEMIST','#d2d1bf','goods',red]],{paint:'#d2cabb',trim:'#d28570',rows:1,columns:2}),doors:[['Pride Chemist',1771.3,702.3,.37,1,.525]]},
  359747952:{name:'Ramrajya',front:2,height:8.3,draw:ramrajya,doors:[['Pune Automobiles',1785,704.7,0,.511,.516],['Sharda Electricals & Electronics',1779.9,703.9,.511,1,.516],['Ramrajya',1782,704.1,0,1,0,.516]]},
  1503884134:{name:'Hilltop Inn',front:2,height:8.5,draw:small(2,.52,[[.37,'','#b08a72','shut'],[.71,'MODULAR KITCHEN','#b59783'],[1,'','#826955','shut']],{rows:1,paint:'#c6b39e',trim:'#927467',columns:5,style:'rail'}),doors:[['Hilltop Inn',1794.5,706.7,0,1,0,.52]]},
  '-1788':{name:'Status Mens Wear',front:0,height:4.7,poly:[[1774.2,654.4],[1787,663.3],[1791,654.8],[1780,647.3]],
    draw:small(0,.19,[[.444,'STATUS',charcoal,'dress',milk,'MENS WEAR'],[1,'लक्ष्मी  प्लास्टिक','#979d68','goods']],{rows:1,paint:'#ad906f'}),
    doors:[['Status Mens Wear',1776.6,657.6,0,.444]]},
  359748142:{name:'Mejwani',front:0,corner:[1],height:6.9,draw:restaurant,doors:[['Mejwani',1809.2,683.6]]},
  359748420:{name:'Talent Hunt Classes',front:0,height:10.8,draw:classes,doors:[
    ['Talent Hunt Classes',1812,672.1,0,1,0,.662],['ZBNF Store',1816.4,673.7,.621,1,.662]]},
  359748355:{name:'Hreem Cold Press',front:2,height:4.1,draw:(a,e)=>{
    shopBays(a,e,2,.073,[[.616,'HREEM COLD PRESS','#e1d1bb','shut',red],[1,'','#a08363','goods']],{paint:'#ccb89e',rows:1,panel:.328});
    if(e===2)a.shutter(1,a.h*.395,a.w*.61,a.h*.607,'#b4352b');
  },doors:[['Hreem Cold Press',1825.3,691,0,.616]]},
  359748344:{name:'Duroflex',height:8.3,front:0,draw:duroflex,doors:[['Duroflex',1838.9,689.4,0,.72,.51]]},
  359748351:{front:0,draw:small(0,.578,[[1,'','#dbd4b8','shut']],{paint:'#e2dace',rows:1,columns:2})},
  359748254:{name:'Gayatri',height:17.2,front:0,draw:gayatri,doors:[['Cosmos Bank',1877.8,716.6,0,1,.791],['Gayatri',1879.2,716.8,0,1,0,.791]]},
  359748371:{name:'Vasudha House',front:2,draw:vasudha,doors:[
    ['Titan Eye+',1894.8,723.1,0,.355,.776],['Kaff',1899.4,725.2,.355,.66,.776],['Samsung',1904,727,.66,1,.776],['Vasudha House',1900.3,725,0,1,0,.776]]},
  359747811:{name:'Ujwal Premises',front:10,draw:ujwal,doors:[['Ujwal Premises',1864.2,756.1,0,1,0,.725],['Blue Diamond',1866.5,757.3,0,1,.725]]},
  359748191:{front:2,draw:(a)=>verandah(a,{paint:'#dbd4bf',base:1,style:'plain',rows:1,trim:'#912f36'})},
};
