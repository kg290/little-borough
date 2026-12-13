// Around Savtamali Temple the Metro curves past a mix of one-bay shacks,
// ground-floor shops below flats, a clad office block and the curved arcade.
import {cooler,retailers,verandah,shopBays} from './baner-shop-bays.js';

const cream='#e6d9bc',navy='#233b5a',red='#ac3333',ochre='#df9f34',coal='#29292c';
function trim(a,x,y,w,h,c){
  a.r(x,y,w,h,c);
  a.r(x,y,w,1,'#fffde357');
  a.r(x+w-1,y,1,h,'#403b3063');
  a.r(x,y+h,w,1,'#24232f8c');
}
function aditi(a,e){
  const {r,glass,w,h,white,sign,display,line,night}=a;
  if(e===1||e===2)return verandah(a,{rows:6,base:1,style:'plain',paint:'#c1bdac'});
  const front=e===0;
  r(0,0,w,h,'#afb6b9');
  for(let j=0;j<4;j++){
    const y=h*j*.142;
    for(let k=0;k<10;k++){
      for(let i=0;i<2;i++)trim(a,w*k/10,y+i*h*.036,w/10,h*.036,night?'#6c7980':(j+k)%4?'#b9bbb8':'#c1c3bd');
    }
    glass(0,y+h*.073,w,h*.069,15,1,'#98b8ca','#4f7892',true);
    if(!front||j===3)for(let k=1;k<6;k+=2)cooler(a,w*k/7,y+h*.093);
  }
  r(0,h*.536,w,h*.32,'#514e49');
  if(front){
    for(const x of [.288,.455]){
      trim(a,w*x,0,w*.068,h*.71,'#d8af5c');
      for(let k=0;k<10;k++)r(w*x,h*k*.071,w*.068,1,'#89623874');
    }
    trim(a,w*.295,0,w*.224,h*.059,'#d8b05f');
    glass(w*.356,h*.086,w*.099,h*.304,2,5,'#536c82','#283648');
    for(const y of [.207,.349,.477])trim(a,w*.355,h*y,w*.101,h*.069,'#d9b057');
    for(let k=0;k<20;k++){
      const x=w*(.77+(k%10)*.022);
      r(x,h*(.304+Math.floor(k/10)*.025),3,4,'#505b5f');
    }
    glass(1,h*.50,w*.284,h*.25,4,2,'#714e4b','#3a3038');
    glass(w*.53,h*.50,w*.47,h*.25,7,2,'#614c47','#302b36');
    sign(0,h*.505,w*.291,h*.086,'#7c4944','VELVET   SPA',white,.41);
    sign(w*.395,h*.526,w*.185,h*.072,coal,'Dream Nails',cream,.37);
    sign(w*.66,h*.506,w*.34,h*.082,'#292830','PRIDE  SPA',ochre,.54);
    sign(0,h*.67,w*.313,h*.08,'#b6a691','DENTAL  •  SKIN  •  HAIR',coal,.33);
    sign(w*.32,h*.645,w*.336,h*.115,'#dfd8c7','GoBest',red,.56);
    a.text('Dental   Skin   Hair',w*.49,h*.736,w*.285,h*.026,navy);
    for(let i=0;i<4;i++)line(w*(.328+i*.01),h*.686,w*(.34+i*.01),h*.717,i%2?red:navy,2);
    trim(a,w*.662,h*.708,w*.338,h*.045,red);
    retailers(a,.766,[[.363,'टॉय वोग     TOY VOGUE','#e6e0cf','goods',navy],[.521,'ADITI','#292c2f'],[.767,'BURGER SINGH','#214571','food','#f9cb40'],[1,'Lenovo',red]],.327);
    for(let k=0;k<4;k++)r(w*.072-k*1.5,h-9+k*2,w*.249+3*k,2,k%2?'#b1a99c':'#827a6f');
  }else{
    display(0,h*.75,w,h*.25);
    sign(w*.2,h*.492,w*.8,h*.115,'#764239','VELVET   SPA');
    sign(w*.32,h*.684,w*.68,h*.093,'#cac7b4','GoBest   •   CLINIC',coal);
    sign(w*.42,h*.788,w*.58,h*.071,'#dcd8c9','TOY   VOGUE',navy);
    for(let i=0;i<3;i++)r(i*w*.061,h*.55,3,h*.45,'#747068');
  }
}
function shivom(a,e){
  const {r,h,w,ink,glass,white,text,sign,display,random,wash}=a;
  const curved=e<=3;
  const long=e===6;
  const cols=curved?1:e===5?3:Math.round(w/51);
  r(0,0,w,h,'#b8a48a');
  const dy=h*.716/7;
  for(let j=0;j<7;j++){
    const y=dy*j;
    for(let k=0;k<cols;k++){
      const dx=w/cols,x=k*dx;
      if(curved||long&&k>=cols-2||e===4&&k<2){
        r(x,y,dx,dy,'#94765b');
        r(x+2,y,dx-3,dy*.96,'#55514b');
        glass(x+3,y+3,dx*.63,dy*.765,3,1,'#717678','#373840');
        r(x+dx*.67,y+2,dx*.22,dy,'#9f8465');
        wash(x,y+1,dx,dy*.7,'#141424c7','#26283800');
        r(x,y+dy*.69,dx,dy*.242,'#a4b1a48c');
        r(x,y+dy*.69,dx,1,'#d0cdc1');
        if(random()>.55)for(let k=0;k<4;k++)r(x+4+k*2,y+dy*.52-random()*3,2,8,'#4a5934');
      }else if((k+1)%4===0||k===1&&long){
        r(x,y,dx,dy,'#bba688');
        r(x+dx*.16,y,dx*.64,dy*.694,'#83715b');
        glass(x+dx*.21,y,dx*.54,dy*.65,3,1,'#788589','#283342');
        if(j>0)cooler(a,x+dx*.41,y+dy*.67);
      }else{
        r(x,y,dx,dy,k%2?'#c2b9a3':'#b7ae9e');
        glass(x+dx*.11,y+dy*.21,dx*.79,dy*.47,3,1,'#869297','#303436');
        r(x+dx*.07,y+dy*.17,dx*.86,2,cream);
      }
      r(x,y,dx*.095,dy,'#c4a477');
    }
    r(0,y,w,dy*.12,white);r(0,y+dy*.12,w,1,'#726653');
  }
  trim(a,0,h*.717,w,h*.088,'#a38b71');
  for(let i=0;i<w;i+=21){
    for(let k=0;k<10;k+=2)r(i+k,h*.719,1,h*.078,'#434144');
    r(i+10,h*.719,1,h*.078,'#d9d4c4');
  }
  r(0,h*.805,w,h*.195,ink);
  if(curved){
    if(e<=1){
      sign(0,h*.646,w,h*.055,'#343133',e?'REGENCY':'SHIVOM',cream,.52);
      if(!e){
        sign(0,h*.244,w,h*.075,'#373e51','HEALING TOUCH');
        sign(0,h*.526,w,h*.054,'#e3e0d5','Dr. Sanjay Deo',ink,.48);
      }else sign(0,h*.535,w,h*.064,'#ccc5b6','CLINIC',red);
    }
    if(e===1)sign(0,h*.344,w,h*.07,'#d5d4c8','Nexsys','#318074',.4);
    if(e===3)for(let k=0;k<6;k++)r(w*.58+k,0,1,h*.72,k%3?'#473e34':'#887361');
    display(0,h*.853,w,h*.147,e===1?'goods':'glass');
    sign(0,h*.791,w,h*.062,red,e%2?'ज्योती':'JYOTI',white,.57);
    if(e===1)sign(0,h*.854,w,h*.041,'#473e32','JYOTI  APPLIANCES','#dbc699',.49);
  }else if(long){
    retailers(a,.79,[[.44,'Legends',coal,'dress'],[.724,'KAGARU','#3c393a','dress'],[1,'Jyoti',red,'goods']],.31);
  }else{
    for(let k=0;k<cols;k++)a.shutter(w*k/cols,h*.813,w/cols-1,h*.187,'#746959');
    if(e===4)sign(0,h*.79,w*.18,h*.063,red,'JYOTI   HOME APPLIANCES',white,.38);
  }
}
function balaji(a,e){
  const {w,h,r,white,sign,display}=a;
  verandah(a,{rows:3,base:e===2?.66:1,paint:'#dfb89f',trim:'#a66b61',columns:e===2?2:4,style:'plain'});
  if(e!==2)return;
  display(0,h*.748,w,h*.252,'goods');
  sign(0,h*.648,w,h*.083,'#e3d9c2','बालाजी  ट्रेडर्स','#982e2b',.64);
  r(0,h*.644,w,2,red);
  r(w*.18,h*.735,w*.622,h*.04,'#472265');
  for(const x of [.18,.72])sign(w*x,h*.746,w*.094,h*.213,'#523273','C',white,.31);
  a.text('CAMPA',w*.5,h*.753,w*.25,h*.032,white);
}
function sant(a,e){
  const front=e===2,side=e===3;
  verandah(a,{rows:3,base:.716,paint:'#d7cbb7',style:'grille',trim:'#92846f',columns:front?2:4,recess:2});
  if(front)retailers(a,.714,[[.56,'YOUNG WEAR','#342832','dress'],[1,'SERVO',red,'goods',cream,'SHRI AUTO SPARE']],.286);
  if(side)retailers(a,.714,[[.254,'प्रेम  व्हरायटीज','#8f3533','goods'],[1,'','#a6a08b','shut']],.28);
}
function tyres(a,e){
  const {w,h,r,sign,text,display,ink}=a;
  if(e!==3)return verandah(a,{base:1,rows:1,paint:'#b59e83'});
  r(0,0,w,h,'#413b38');display(.67*w,.52*h,.33*w,h*.48);
  for(let i=0;i<6;i++){
    r(w*(.02+i*.101),h*.457,w*.099,h*.466,'#222327');
    for(let j=0;j<6;j++){
      const t=h*(.901-j*.058);
      r(w*(.024+i*.101),t,w*.086,h*.048,ink);r(w*(.03+i*.101),t,w*.067,1,'#555354');
    }
  }
  sign(0,0,w*.73,h*.245,'#23568c','MICHELIN   मिशेलिन');
  sign(w*.73,0,w*.27,h*.245,'#deb136','Sai Enterprises',navy,.376);
  sign(w*.04,h*.28,w*.7,h*.118,navy,'GOODYEAR      AUTOCARE',ochre,.77);
  sign(w*.742,h*.278,w*.25,h*.183,ochre,'साई एंटरप्रायझेस',navy,.56);
  r(w*.04,h*.397,w*.699,h*.055,ochre);
  text('TYRES  •  ALIGNMENT  •  BALANCING',w*.38,h*.426,w*.67,h*.046,navy);
  for(const x of [0,.627]){r(w*x,h*.453,4,h*.547,navy);r(w*x,h*.453,1,h*.547,ochre);}
}
function vama(a,e){
  if(e!==0)return verandah(a,{base:1,rows:1,paint:'#b0ad97'});
  const {r,h,w,sign}=a;
  r(0,0,w,h,'#cdc5ac');
  for(let k=0;k<44;k++){
    const x=w*k/44;
    r(x,h*(k%3?.32:.29),w/44,h*.65,['#734841','#bea686','#adaba5','#526165','#c99c5d','#707069'][k%6]);
    r(x+1,h*.36,1,h*.6,'#fff2de55');
  }
  for(const x of [0,.23,.5,.76,.985])r(x*w,h*.258,3,h*.745,cream);
  sign(0,h*.04,w,h*.264,'#cfc9bc','VAMA     HOME FURNISHINGS','#433538');
  sign(0,h*.04,w*.21,h*.264,navy,'Sleepwell',cream,.43);
  r(0,h*.306,w,4,'#24202d8c');
}
function morya(a,e){
  const {r,h,w,sign,ink}=a;
  if(e!==2)return verandah(a,{base:1,rows:1,style:'plain',paint:'#a09987'});
  r(0,0,w,h,'#3c5664');a.shutter(0,0,w,h,'#3b7292');
  a.display(w*.273,h*.297,w*.332,h*.703,'goods');
  sign(w*.263,h*.073,w*.354,h*.233,'#375077','MORYA BIKE CARE',cream,.57);
  r(w*.234,h*.293,w*.396,h*.062,ink);
  for(let x=0;x<w;x+=3)r(x,0,1,h,'#c5e1db2a');
}
const stores=(front,base,signs,options)=>(a,e)=>shopBays(a,e,front,base,signs,options);
export const santKrupa={
  359715151:{name:'Sattva Pure Veg',front:0,height:4.8,draw:stores(0,.14,[[1,'SATTVA    PURE VEG','#275e37','food']],{rows:1}),doors:[['Sattva Pure Veg',1615.2,522.1]]},
  '-1628':{name:'Sairaj Opticals',front:0,height:5.3,poly:[[1628.9,523],[1638.7,529.3],[1641.4,523.2],[1631.9,517.3]],
    draw:stores(0,.18,[[.28,'PHOTO STUDIO',coal,'shut',ochre],[.735,'SAIRAJ  OPTICALS','#782f2a'],[1,'मेडिकल','#cfcbc6','shut','#27623e']],{rows:1,paint:'#a5957e'}),
    doors:[['Sairaj Opticals',1633.1,527.8,.28,.735]]},
  359715154:{name:'Wide Pockets',front:0,height:4.9,draw:stores(0,.12,[[.31,'','#c2b99f','shut'],[.67,'SAMSUNG','#433a31','goods'],[1,'WIDE POCKETS','#ded3b8','dress',navy]],{rows:1,paint:'#998960'}),
    doors:[['Wide Pockets',1649.8,540.4,.67,1]]},
  '-1655':{name:'Biryaniwala',height:5.2,front:0,poly:[[1654.5,541.4],[1665.4,548],[1668.7,540.1],[1658,534.3]],
    draw:stores(0,.129,[[.634,'बिर्याणीवाला','#242326','food',cream,'MASTERS IN BIRYANI & TANDOOR'],[1,'भेळ','#dd9933','shut','#7a2222']],{rows:1,paint:'#5a5340',panel:.324}),
    doors:[['Biryaniwala',1657.8,545.2,0,.634]]},
  1503884154:{name:'',front:2,height:4.5,draw:stores(2,.1,[[1,'','#edbf3f','goods']],{rows:1,paint:'#be9946'})},
  1503884153:{name:'',front:2,draw:stores(2,.47,[[1,'',red]],{rows:1,paint:'#e7d3ac'})},
  359748071:{name:'Balaji Traders',front:2,height:12.2,draw:balaji,doors:[['Balaji Traders',1621.2,554]]},
  359717998:{name:'Sant Krupa',front:2,draw:sant,doors:[['Young Wear',1641.4,571.6,0,.56,.714],['Shri Auto Spare',1638.6,571,.56,1,.714],['Prem Varieties',1635.1,575,0,.254,.714,1,3],['Sant Krupa',1639.1,570,0,1,0,.714]]},
  1503884144:{name:'',front:2,draw:stores(2,.676,[[.56,'Fabricspa','#dad7c9','shut',navy],[1,'DIL NAWAZ','#643735','dress']],{rows:2,paint:'#bd9f83'}),
    doors:[['Fabricspa',1655,578.8,0,.56,.676],['Dil Nawaz Alteration',1650.8,577,.56,1,.676]]},
  359715216:{name:'Eatsome',front:0,height:12.4,draw:stores(0,.651,[[.435,'Perfect','#27262a'],[1,'eatsome','#3b3027','food','#f9bd54']],{paint:'#c1ac8b',rows:3,style:'plain'}),
    doors:[['Eatsome',1671.5,557.3,.435,1,.651]]},
  359568545:{name:'Aditi Samruddhi',front:0,height:20.5,draw:aditi,doors:[
    ['Toy Vogue',1687.2,560.8,0,.363,.766],['Aditi Samruddhi',1692.1,562.6,.363,.521,.766],
    ['Burger Singh',1696.5,563.9,.521,.767,.766],['Lenovo Exclusive Store',1700.7,565.2,.767,1,.766],
    ['GoBest Dental Skin Hair',1694.6,563.3,.32,.656,.645,.766],['Pride Spa',1699,564.3,.66,1,.48,.596],
    ['Dream Nails',1693.2,562.7,.38,.59,.47,.64],['Velvet Spa',1685.9,560.1,0,.302,.49,.625]]},
  1216938562:{name:'',front:1,height:4.1,draw:stores(1,.09,[[1,'','#9d3b29','goods']],{rows:1})},
  1216938561:{name:'Vision 5',height:6.8,front:1,draw:(a,e)=>{
    shopBays(a,e,1,.509,[[1,'VISION 5','#4b4842','shut']],{columns:1,rows:1,style:'plain',paint:'#504741'});
    if(e===1)a.glass(4,4,a.w-8,a.h*.421,2,1,'#787166','#393835');
  },doors:[['Vision 5',1675.3,593.9]]},
  1216938560:{name:'Sai Enterprises',front:3,height:5.9,draw:tyres,doors:[['Michelin Goodyear Sai Enterprises',1682.4,599.7]]},
  359748388:{front:4,height:12.6,draw:(a,e)=>verandah(a,{base:1,paint:'#d4a391',trim:'#955d4f',style:e===4?'rail':'plain',rows:4})},
  359748066:{name:'',front:2,height:3.7,draw:stores(2,.13,[[1,'','#194056','shut']],{rows:1,paint:'#445358'})},
  359748215:{name:'Morya Bike Care',height:3.7,front:2,draw:morya,doors:[['Morya Bike Care',1710.3,614.3,.263,.616]]},
  359715150:{name:'Lakhan Matka Bhandar',front:0,height:3.5,draw:stores(0,.09,[[1,'लखन  मटका  भांडार','#b09766','goods',coal]],{rows:1}),doors:[['Lakhan Matka Bhandar',1706.8,581.5]]},
  359715116:{name:'Vama Home Furnishings',front:0,height:5.9,draw:vama,doors:[['Vama Home Furnishings',1719,585.5]]},
  1197656545:{name:'Shivom Regency',front:0,height:28.8,draw:shivom,doors:[
    ['Shivom Regency',1739.4,599.2,0,1,0,.235],['Jyoti Appliances',1739.4,602.8,0,1,.787,1,1],
    ['Kagaru',1746.8,581.7,.44,.724,.79,1,6],['Legends',1751.2,572.4,0,.44,.79,1,6],
    ['Healing Touch Clinic',1739.4,598.3,0,1,.235,.42],['Dr. Sanjay Deo',1739.4,600,0,1,.42,.636]]},
  359748227:{name:'Samarth Glass and Aluminium Works',front:0,height:4.7,draw:stores(0,.12,[[.555,'समर्थ  ग्लास  अँड  अॅल्युमिनियम  वर्क्स','#882c22','goods',cream],[1,'','#6598a5','shut']],{rows:1,panel:.312,paint:'#866348'}),doors:[['Samarth Glass and Aluminium Works',1769,635,.0,.555]]},
};
