import {elevation} from './baner-elevations.js';

// The eastbound curve, then Pallod Farms and the Ramnadi crossing. Door
// fractions are measured along the oriented edge of each mapped outline.
function bays(a,shops,y=.702,t=.812){
  const {w,h,r,sign,display,white}=a;
  let start=0;
  for(const [end,label,colour,style='glass',fg='#fff3db'] of shops){
    const x=start*w,b=w*(end-start);
    display(x+2,t*h,b-4,(1-t)*h,style);
    sign(x,y*h,b-1,(t-y)*h,colour,label,fg,.62);
    r(x,t*h,2,(1-t)*h,white);
    start=end;
  }
}
function ac({r,white,ink},x,y){
  r(x+2,y+2,15,11,'#171d256e');r(x,y,15,10,white);
  r(x+1,y+2,8,6,'#838584');r(x+2,y+1,6,8,'#696962');r(x+3,y+3,4,4,ink);
  for(let i=0;i<3;i++)r(x+10,y+2+i*2,4,1,'#938f85');
}
// The older buildings in this part of Baner often have individual sunshades,
// projecting steel window grilles and weathering under each sill.
function plaster(a,col,n,end,barred=false,count){
  const {r,w,h,ink,white,glass,random,wash}=a;
  r(0,0,w,h,col);
  const k=count||Math.max(1,Math.round(w/53)),span=w/k,row=end*h/n;
  for(let j=0;j<n;j++){
    const y=(j+.265)*row;
    r(0,j*row,w,2,'#64514831');
    for(let i=0;i<k;i++){
      const x=(i+.19)*span,b=span*.62;
      r(x-2,y-2,b+4,row*.45+4,'#70695e');
      glass(x,y,b,row*.45,2,1,'#7b8586','#3f3c38');
      if(barred){
        for(let u=0;u<b;u+=4)r(x+u,y,1,row*.45,ink);
        r(x,y+row*.23,b,1,'#494344');
      }
      for(let z=0;z<6;z++)r(x+b*random(),y+row*.45,2,random()*row*.21,'#33261b27');
      r(x-2,y-3,b+4,2,white);wash(x-1,y-1,b+2,5,'#302c2894','#372e2400');
      if(!barred&&k>2&&b>18&&random()<.23)ac(a,x+b-14,y+row*.39);
    }
  }
}
function aditi(a,i){
  const {w,h,r,glass,sign,white}=a;
  r(0,0,w,h,'#68717a');
  for(let j=0;j<3;j++){
    const y=h*(.075+j*.204),n=Math.max(3,Math.round(w/45)),unit=w/n;
    for(let k=0;k<n;k++){
      const x=unit*k;
      glass(x+3,y,unit-6,h*.129,2,1,'#9da9b0','#47505b');
      if(j!==2&&(j+k)%2===0){ac(a,x+4,y+h*.096);ac(a,x+21,y+h*.096);}
    }
    r(0,y-3,w,2,'#363942');
  }
  if(i!==1)return;
  r(0,h*.452,w,2,'#c8aa72');
  bays(a,[[.51,'बिकानेर मिठाईवाले','#423734','goods'],[1,'Ugaoo','#1e5943','glass']],.709,.798);
  for(let j=0;j<7;j++){
    const x=w*(.559+.051*j);
    r(x,h*.923,9,10,'#996645');r(x-2,h*.89,12,10,j%2?'#607d37':'#49713c');
    r(x,h*.875,6,4,'#889c59');
  }
  sign(w*.437,h*.592,w*.543,h*.072,'#49494c','Ugaoo',white,.54);
}
function achlare(a,i){
  const {w,h,r,glass,text,white}=a;
  const top=h*.872;
  r(0,0,w,h,'#565b60');
  glass(0,3,w,top,Math.max(4,Math.round(w/23)),10,'#96adb9','#293338');
  for(let j=0;j<10;j++){
    r(0,j*top/10,w,3,'#182128');r(0,j*top/10+3,w,1,'#6f7777');
  }
  r(0,top,w,h-top,'#22272b');
  if(i!==1)return;
  r(w*.76,0,w*.24,h,'#434951');
  r(w*.27,top,w*.73,h-top,'#908880');
  text('ACHLARE HOUSE',w*.632,h*.921,w*.534,h*.041,'#3d3836');
  text('ACHLARE',w*.87,h*.088,w*.184,h*.028,white);
}
function klassic(a,i){
  const {r,w,h,white,glass,sign,text,display}=a;
  r(0,0,w,h,'#e9e7e0');
  for(let j=0;j<4;j++){
    const y=h*(.067+j*.172);
    glass(0,y,w,h*.118,Math.max(3,Math.round(w/22)),2,'#9aa6ba','#474d60');
    for(const x of [.27,.674])r(w*x,y,10,h*.12,white);
    r(0,y+h*.119,w,1,'#666668');
  }
  if(i!==0)return;
  text('KAPIL KLASSIC',w*.5,h*.558,w*.57,h*.034,'#333642');
  display(2,h*.776,w-4,h*.224);
  sign(0,h*.693,w*.429,h*.09,'#634369','Utkarsh',white,.59);
  sign(w*.448,h*.693,w*.552,h*.09,'#1c6186','Bank of Maharashtra',white,.53);
}
function greenHills(a,i){
  plaster(a,'#e4e0d7',3,i===2?.71:1,true);
  if(i===2)bays(a,[[.29,'','#dedcd1','dress'],[.56,'MedPlus','#8a3939','goods'],
    [.79,'','#8d7548','gold'],[1,'OPTILAB','#213437']],.681,.799);
}
function suvarna(a,i){
  const {w,h,r,sign}=a;
  plaster(a,'#dfd9c8',3,i===1?.713:1,true);
  if(i!==1)return;
  for(const x of [.07,.5,.92]){
    r(w*x,0,4,h*.7,'#a29a85');r(w*x+1,0,3,h*.7,'#f7f1de');
    r(w*x,h*.014,7,4,'#706f6a');
  }
  bays(a,[[.212,'','#42312c','goods'],[.48,'KURTI HUB','#ede8dc','dress','#603336'],
    [.67,'Chocolate Biclate','#804635','food'],[1,'Ayurveda','#efe8dc','glass','#366754']],.683,.792);
  sign(w*.67,h*.602,w*.33,h*.087,'#dcd5c8','आयुर्वेद','#43413c');
}
function amrapali(a,i){
  plaster(a,'#c8bfa7',2,i===1?.624:1,true);
  if(i!==1)return;
  const {w,h,sign,figure,r,random}=a;
  for(let j=0;j<30;j++)r(random()*w,0,random()*4+1,h*.11*random(),'#3939324a');
  sign(3,h*.448,w*.346,h*.128,'#397654','सिद्धि क्लिनिक');
  bays(a,[[.367,'गौरी एंटरप्रायझेस','#30242a','goods','#e9cd6e'],
    [.767,'साईसंग','#ece6d1','dress','#a23d24'],[1,'','#a95332','food']],.583,.743);
  for(const [x,c] of [[.45,'#e8e2d7'],[.58,'#712f49'],[.69,'#78aca9'],[.795,'#c1882f']])
    figure(w*x,h-2,h*.233,c);
}
function shivshakti(a,i){
  const {w,h,r,white,sign}=a;
  plaster(a,'#c6aa83',4,i===4?.655:1);
  if(i!==4)return;
  for(let j=0;j<5;j++){
    const x=j*w*.206;
    r(x,0,7,h*.661,'#c19b6c');r(x+1,0,3,h*.661,'#e2c5a2');
    if(j===0||j===3)for(let l=0;l<4;l++)r(x,h*(.112+l*.156),w*.2,5,'#c6b39b');
  }
  bays(a,[[.138,'Safari','#243044','goods'],[.234,'','#383130','goods'],[.348,'COPPER CHOCS','#612e2a','food'],
    [.482,'AMERICAN TOURISTER','#ae302c','goods'],[.592,'Infinity Shoes','#e0dac8','dress','#30303d'],
    [.702,'FOTO FLASH','#95382c'],[.822,'VIP LOUNGE','#8e2124','goods'],[1,'','#c6ad80','food']],.642,.758);
  sign(w*.35,h*.536,w*.129,h*.105,'#b13730','अमेरिकन टूरिस्टर',white,.58);
  sign(w*.645,h*.543,w*.18,h*.099,'#e3e1cd','GUPTE HOSPITAL','#2e5750',.44);
  for(let j=0;j<10;j++)r(w*(.821+j*.018),h*.752,w*.018,h*.043,j%2?'#b0976e':'#e2cdab');
}
function sudarshan(a,i){
  const {r,w,h,glass,ink,sign}=a;
  if(i!==2&&i!==3)return plaster(a,'#988e74',4,1);
  r(0,0,w,h,'#9c9077');
  for(let j=0;j<3;j++){
    const y=h*(.102+j*.197);
    glass(w*.131,y,w*.72,h*.125,3,1,'#94978e','#333238');
    r(w*.116,y+h*.113,w*.756,4,ink);
    for(let x=w*.15;x<w*.868;x+=5)r(x,y+h*.084,1,h*.035,ink);
    r(w*.122,y+h*.14,w*.73,2,'#b9af8c');
  }
  if(i===3){
    sign(4,h*.663,w-8,h*.081,'#153f48','');
    a.display(4,h*.744,w-8,h*.227);
  }
}

// Unroll one design across every facet of a curved frontage. The scale on
// each face comes from that face's measured length and the current camera.
function continuous(a,edge,b,cuts,draw){
  const {g,w,h,m}=a,scale=14;
  const width=Math.round(scale*cuts.at(-1));
  g.save();
  g.beginPath();g.rect(0,0,w,h);g.clip();
  g.scale(w/((cuts[edge+1]-cuts[edge])*scale),1);
  g.translate(-cuts[edge]*scale,0);
  draw(elevation(g,width,h,m,b.id));
  g.restore();
}
function coronet(a,i,b){
  if(i<0||i>5)return plaster(a,'#ac965e',4,1);
  continuous(a,i,b,[0,6.62,11.67,17.29,23.59,29.58,37.42],panel=>{
    const {w,h,r,glass,text,display,white,ink}=panel;
    glass(0,1,w,h*.746,28,10,'#83b7ca','#347598',true);
    const tile=w/29;
    for(let y=0;y<10;y++){
      const start=Math.max(0,13-y*2);
      for(let x=start;x<29-start;x++){
        const u=x*tile,v=y*h*.073;
        r(u,v,tile,h*.073,'#8b7c5e');
        r(u,v,tile-1,h*.073-1,(x+y)%4?'#c0a877':'#c9b482');
        if((y===3||y===5||y===7)&&x%3===2){
          r(u+2,v+1,tile-4,h*.062,'#192436');r(u+3,v+5,tile-5,h*.045,'#43637a');
        }
      }
    }
    r(w*.492,1,w*.03,9,'#9f3834');
    text('MNGL',w*.295,h*.053,w*.106,h*.057,'#26384e');
    text('MNGL',w*.715,h*.053,w*.106,h*.057,'#26384e');
    text('PRIDE   PURPLE   CORONET',w*.497,h*.33,w*.416,h*.043,ink);
    text('MAHARASHTRA NATURAL GAS LIMITED',w*.497,h*.475,w*.627,h*.052,'#213651');
    r(0,h*.638,w,h*.362,'#423b3a');
    display(w*.165,h*.814,w*.586,h*.186,'goods');
    display(w*.77,h*.814,w*.224,h*.186);
    r(w*.171,h*.619,w*.659,h*.043,white);
    r(w*.171,h*.662,w*.659,h*.049,'#201f2369');
    panel.sign(w*.19,h*.727,w*.505,h*.107,'#ede8df','बाटा            Bata','#bc2f2b',.727);
    panel.sign(w*.052,h*.743,w*.136,h*.151,'#b82025','Bata',white,.72);
  });
}

function arma(a,i){
  const {w,h,r,white,glass,ink,text,sign}=a;
  const front=i===4;
  r(0,0,w,h,'#c4c8c6');
  const n=Math.max(2,Math.round(w/20)),dx=w/n;
  for(let j=0;j<n;j++)r(j*dx,0,1,h*.693,'#828789');
  for(let j=0;j<18;j++)r(0,j*h*.041,w,1,'#909294');
  if(!front){
    if(w>42)for(let j=0;j<6;j++)glass(5,h*(.062+j*.136),w-10,h*.087,n,2,'#6699bc','#1d4057');
    return;
  }
  glass(w*.268,0,w*.456,h*.669,11,13,'#80b7d3','#25547a',true);
  for(let side=0;side<2;side++)for(let k=0;k<3;k++){
    const x=w*(side*.737+.024+.081*k);
    for(let j=0;j<2;j++){
      const y=h*(.053+j*.321);
      r(x-2,y-4,w*.059,h*.279,'#293239');
      glass(x,y+8,w*.05,h*.253,1,5,'#6aa3c8','#28516c');
    }
  }
  r(0,h*.641,w,h*.359,'#232731');
  text('AMAR ARMA GENESIS',w*.504,h*.651,w*.371,h*.037,'#d6d1c3');
  glass(1,h*.728,w-2,h*.035,24,1,'#789caf','#2a5067');
  const labels=['adidas','PUMA','LEVI’S','CANTABIL','Shoexpress'];
  const ends=[0,.216,.341,.513,.739,.913,1];
  for(let j=0;j<6;j++){
    const x=w*ends[j],b=w*(ends[j+1]-ends[j]);
    if(j===5){a.shutter(x,h*.785,b,h*.215,'#64554a');continue;}
    a.display(x+3,h*.819,b-6,h*.145,j>0&&j<4?'dress':'goods');
    sign(x,h*.763,b-2,h*.062,j===1?'#ad372b':'#1b1c20',labels[j],white,.557);
    if(j<2)text(labels[j]+'   OUTLET',x+b*.5,h*.695,b*.844,h*.032,white);
  }
  for(let j=0;j<7;j++)r(0,h-2-j*2,w,2,j%2?'#736e67':ink);
}
function sapphire(a,i){
  const {r,w,h,glass,sign,text,white}=a;
  r(0,0,w,h,'#c6a67f');
  for(let j=0;j<2;j++){
    const y=h*(.15+j*.222);
    glass(0,y,w,h*.122,Math.max(2,Math.round(w/19)),1,'#97afba','#405868');
    if(j===1){
      r(0,y,w*.293,h*.112,'#30785e');
      for(let x=w*.31;x<w-19;x+=22)ac(a,x,y+4);
    }
    r(0,y+h*.124,w,4,'#bdab8c');
  }
  if(i===3){
    bays(a,[[.47,'AXIS BANK','#8c254b'],[1,'','#2b598a','food']],.645,.789);
    sign(1,h*.495,w*.62,h*.146,'#216599','mediclu');
  }else if(i===4){
    r(0,h*.383,w,h*.209,'#493536');
    text('blissful      ब्लिसफुल',w*.51,h*.459,w*.735,h*.115,white);
    text('THAI  SPA             थाई स्पा',w*.52,h*.552,w*.67,h*.044,white);
    bays(a,[[.325,'BANER CAFE','#a33328','food'],[1,"डॉमिनोज    Domino’s",'#136497','food']],.664,.801);
    r(w*.28,h*.291,w*.238,h*.076,'#272832');text('consphere',w*.402,h*.33,w*.209,h*.043,white);
  }
}
function kundan(a,i){
  const {r,w,h,glass,white,sign,random}=a;
  if(i!==1)return plaster(a,'#a8a499',4,1);
  r(0,0,w,h,'#dad9cc');
  for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const x=w*(.046+k*.315),y=h*(.061+j*.219);
    glass(x,y,w*.264,h*.121,4,1,'#666966','#302e32');
    r(x-4,y-5,w*.266+8,4,white);r(x-3,y-1,w*.266+6,2,'#24242b96');
    if(j===2)ac(a,x+9,y+h*.087);
  }
  for(let j=0;j<57;j++)r(random()*w,1,random()*3+1,random()*h*.084,'#4a422a4c');
  r(w*.322,0,6,h*.684,'#a5a497');r(w*.651,0,6,h*.684,'#a5a497');
  sign(w*.226,h*.545,w*.094,h*.102,'#51565a','REVIVE');
  sign(w*.685,h*.414,w*.158,h*.112,'#252328','');
  bays(a,[[.148,'PANCHARATNA','#843e37','goods'],[.285,'Sleepwell','#e5dcc1','goods','#406a9b'],
    [.412,'कलश मेडिकल','#427572','goods'],[.54,'पूनम सुपर मार्केट','#ede2ca','goods','#782823'],
    [.668,'','#9a8064','food'],[.779,'मीनारी','#262526','dress'],[.888,'नादब्रह्म इडली','#28262b','food'],
    [1,'लॉग हाऊस','#423538','food']],.674,.772);
}
function corner(a,i){
  const {r,w,h,white,sign,glass}=a;
  r(0,0,w,h,'#d5c9ab');
  for(let j=0;j<5;j++){
    const y=h*(.069+j*.138);
    glass(0,y,w,h*.063,Math.max(3,Math.round(w/10)),1,'#727470','#3b4248');
    r(0,y+h*.067,w,3,'#bdb698');
    for(let x=0;x<w;x+=12)r(x,0,1,h*.695,'#51494033');
  }
  if(i===5||i===7)sign(3,h*.107,w-6,h*.069,'#425f89','SEAGULL');
  if(i===5){
    sign(1,h*.539,w-2,h*.117,'#5e5955','SkinEthics',white,.5);
    bays(a,[[.377,'पराग','#462f28','goods'],[.742,'Maaru’s','#85a390','food'],[1,'','#ece5cc','goods']],.718,.817);
  }
  if(i===7)bays(a,[[.43,'','#67533b','goods'],[1,'GIRIDHAR','#817744','food']],.743,.842);
}
function pavilion(a,i){
  const {r,w,h,display,sign}=a;
  r(0,0,w,h,'#574944');
  for(let y=0;y<h*.29;y+=4){
    r(0,y,w,4,'#924f3a');r(0,y,w,1,'#cc8465');
    for(let x=0;x<w;x+=6)r(x,y,1,4,'#602f29');
  }
  r(0,h*.29,w,6,'#272529');
  display(1,h*.519,w-2,h*.467,'food');
  if(i===2)sign(1,h*.332,w-2,h*.21,'#3c3431','Farmaaish');
}
function plaza(a,i){
  const {w,h,r,glass,white,sign}=a;
  if(i!==2){
    r(0,0,w,h,'#c9c5b6');
    for(let j=0;j<4;j++)glass(3,h*(.074+j*.225),w-6,h*.143,Math.max(4,Math.round(w/23)),2,'#7597a6','#2f4451');
    for(let x=2;x<w;x+=106)r(x,0,14,h,white);
    return;
  }
  glass(0,0,w,h,6,12,'#6994a5','#103345');
  r(0,0,w,h*.095,white);
  for(let j=0;j<4;j++)r(w*(.075+.226*j),4,w*.142,h*.049,'#586877');
  bays(a,[[1,'Wadeshwar','#c37536','food']],.686,.814);
  sign(1,h*.59,w-2,h*.084,'#4c5b5a','PURUSHOTTAM PLAZA',white,.53);
}
function zenith(a,i){
  const {w,h,r,glass,text,display}=a;
  if(i!==0)return plaster(a,'#c1c0b6',6,1,false);
  r(0,0,w,h,'#ddd9c8');
  glass(w*.13,h*.203,w*.74,h*.446,6,7,'#5681a1','#224260');
  for(let j=0;j<2;j++)glass(4,h*(.032+j*.097),w-8,h*.059,8,1,'#596362','#383739');
  text('MONT VERT ZENITH',w*.52,h*.69,w*.689,13,'#404449');
  display(6,h*.729,w-12,h*.271);
}
function spectra(a,i){
  const {w,h,r,glass}=a;
  glass(0,0,w,h,Math.max(3,Math.round(w/22)),12,'#799199','#303b43');
  for(let j=0;j<7;j++)r(0,j*h/7,w,2,'#b3b4af');
  if(i===1)r(w*.13,0,w*.072,h,'#484f52');
}
function daulat(a,i){
  const {w,h,r,glass,white,sign,text,shutter}=a;
  if(i!==3)return plaster(a,'#d6c4a9',4,1);
  plaster(a,'#e1cdad',3,.653,true,7);
  r(w*.413,h*.053,w*.156,h*.947,'#5e5651');
  for(let j=0;j<3;j++){
    const y=h*(.127+j*.228);
    r(w*.456,y,w*.074,15,'#302e2c');
    a.poly('#e5c5a6',w*.451,y+3,w*.531,y+3,w*.546,y+12,w*.463,y+12);
  }
  text('दौलत कॉम्प्लेक्स',w*.5,h*.043,w*.314,h*.046,'#655340');
  glass(0,h*.77,w*.412,h*.219,7,2,'#385b61','#202834');
  sign(0,h*.643,w*.41,h*.133,'#a62321','ATM    सारस्वत बँक',white,.53);
  for(let j=0;j<3;j++){
    const x=w*(.572+j*.141);
    shutter(x,h*.683,w*.136,h*.302,'#b75742');
    r(x,h*.693,w*.023,h*.278,'#224897');
  }
}
function aaiji(a,i){
  const {w,h,r,glass,ink,white}=a;
  const n=Math.max(3,Math.round(w/49));
  glass(0,0,w,h*.786,n*3,31,'#8194ad','#345576');
  for(let k=0;k<n;k++)for(let j=0;j<14;j++){
    const x=w*(k+.409)/n,y=h*(.028+j*.053);
    r(x,y,w*.352/n,h*.026,ink);r(x+1,y+2,w*.327/n,h*.024,'#17293c');
    if((j+k*5)%7===0)r(x+3,y+3,3,h*.018,'#8595a5');
  }
  r(0,h*.786,w,h*.214,'#878987');
  for(let i=0;i<4;i++){
    const y=h*(.786+i*.049);
    glass(0,y,w,h*.035,n,1,'#65727a','#29343d');
    r(0,y+h*.034,w,h*.011,white);
  }
  if(i===3)a.display(w*.434,h*.92,w*.218,h*.08);
}

// The paired office wings are one footprint with an open court. Keep the dark
// end frames off the long side elevations and the connecting bridge.
function icon(a,i){
  const {r,w,h,glass,white,text}=a,cap=i===3||i===11,edge=cap?w*.056:2;
  r(0,0,w,h,'#3c4652');
  const high=cap?.088:.045;
  glass(edge,h*high,w-2*edge,h*(.946-high),Math.max(3,Math.round(w/19)),10,'#9ec6cb','#214653',true);
  for(let j=0;j<5;j++){
    const y=h*(high+(j+.78)*(.946-high)/5);
    r(edge,y,w-2*edge,h*.036,'#263e4a75');r(edge,y+1,w-2*edge,2,'#edf4ec44');
  }
  for(let z=0;z<2;z++)r(z?w-edge:edge-2,h*high,2,h*(.946-high),'#171f2d');
  if(i===11||i===3){
    text('45 ICON',w*.162,h*.047,w*.168,h*.033,'#91b9cd');
    a.display(w*.39,h*.833,w*.22,h*.167);
    r(w*.325,h*.829,w*.35,5,white);
  }
}
function accord(a,i,b){
  if(i>2){
    plaster(a,'#d3d6d3',5,1,false,Math.max(1,Math.round(a.w/57)));
    if(i===3)a.text('PRIDE  PURPLE   ACCORD',a.w*.844,a.h*.058,a.w*.28,a.h*.051,'#394759');
    return;
  }
  continuous(a,i,b,[0,9.51,17.30,23.20],panel=>{
    const {r,w,h,glass,white,ink,sign,display,poly}=panel;
    r(0,0,w,h,'#c2cdd2');
    for(let k=0;k<4;k++){
      const y=h*(.037+.181*k);
      glass(0,y,w,h*.15,23,4,'#9ebdca','#32516d');
      r(0,y+h*.151,w,1,'#102333');
      r(0,y+h*.155,w,2,white);
    }
    for(let j=0;j<18;j++)r(w*j/18,0,1,h*.741,'#28353924');
    for(const z of [.088,.738]){
      const x=w*z,y=h*.564;
      r(x,y,w*.169,h*.16,'#c43948');r(x+3,y+4,w*.165,h*.153,'#852639');
      glass(x+10,y+6,w*.137,h*.146,2,2,'#41586a','#182431');
    }
    const q=w*.703;
    r(q-w*.073,0,w*.146,h*.173,'#c23947');
    for(let j=-21;j<=21;j++){
      const dy=Math.round(9*Math.sqrt(1-(j/21)**2));
      r(q+j,h*.182-dy,1,h*.119,'#922739');
      r(q+j,h*.175-dy,1,h*.095,white);
      r(q+j,h*.197-dy,1,2,'#a84f4b');
      r(q+j,h*.298-dy,1,3,ink);
    }
    poly('#14192488',q-21,h*.307,q+21,h*.307,q+9,h*.383,q-15,h*.383);
    display(0,h*.801,w*.784,h*.199,'goods');
    a.shutter(w*.788,h*.805,w*.212,h*.195,'#96999a');
    sign(1,h*.724,w-2,h*.087,'#24282b','विजय सेल्स      Vijay Sales         विजय सेल्स',white,.68);
  });
}
function subway(a,i){
  if(i!==3)return plaster(a,'#d6cfbe',4,1,true);
  const {r,w,h,glass,white,display,text,poly,line}=a;
  plaster(a,'#e1dccd',2,.516,true,4);
  for(let j=0;j<2;j++){
    const y=h*(.027+.259*j);
    for(let k=0;k<4;k++)r(w*(k*.25+.025),y,w*.205,h*.029,white);
  }
  r(0,h*.519,w,h*.472,'#cdcabe');
  glass(w*.19,h*.576,w*.792,h*.138,4,1,'#525558','#202329');
  display(w*.228,h*.815,w*.757,h*.185,'food');
  text('Kok-pa',w*.361,h*.546,w*.246,h*.069,'#952e35');
  text('CHINESE',w*.666,h*.546,w*.341,h*.066,'#ab7f24');
  r(w*.173,h*.678,w*.827,h*.067,'#807970');
  for(let j=w*.191;j<w-8;j+=8){
    line(j,h*.68,j+8,h*.737,white,2);line(j,h*.737,j+8,h*.68,white,2);
  }
  for(const x of [.18,.462,.752,.982])r(x*w,h*.578,3,h*.164,white);
  poly('#e3e3dc',0,h*.862,w*.179,h*.678,w*.22,h*.711,0,h*.94);
  poly('#e3e3dc',0,h*.862,w*.194,h,w*.226,h,0,h*.809);
  r(w*.21,h*.746,w*.79,h*.074,'#efebe0');
  text('सबवे',w*.371,h*.782,w*.18,h*.061,'#b28419');
  text('SUB',w*.614,h*.782,w*.131,h*.062,'#c78d27');
  text('WAY',w*.756,h*.782,w*.159,h*.062,'#307640');
}
function vys(a,i){
  plaster(a,'#ece8dc',4,1);
  if(i!==3)return;
  const {h,w,r,sign}=a;
  r(0,0,w*.08,h,'#9fa7a9');
  sign(0,h*.213,w,h*.168,'#bd332a','OYO');
  sign(w*.039,h*.408,w*.926,h*.104,'#38353b','VYS INN');
  a.shutter(2,h*.771,w-4,h*.229,'#514949');
}
function tulsi(a,i){
  const {r,w,h,sign,white}=a;
  r(0,0,w,h,'#6d5c50');
  for(let j=0;j<5;j++)r(0,h*.037*j,w,1,white);
  if(i!==0){a.shutter(0,h*.219,w,h*.781,'#818175');return;}
  bays(a,[[.48,'Tulsi','#f2e9d6','food','#246442'],[1,'BALAJI ACCESSORIES','#303232','goods']],.216,.475);
  sign(0,h*.434,w*.476,h*.087,'#be3027','PURE VEG');
  for(let j=0;j<13;j++)r(w*.491+w*.04*j,h*.53,1,h*.156,'#d6d3c94b');
}
function zolo(a,i){
  if(i!==0)return plaster(a,'#d9dcda',3,1);
  const {r,w,h,white,ink,glass,sign}=a;
  r(0,0,w,h,'#dadcd9');
  for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const x=w*(.037+k*.484),y=h*(.092+j*.311);
    r(x,y,w*.437,h*.224,'#92816f');
    glass(x+6,y+4,w*.25,h*.177,2,1,'#63564d','#2b2727');
    if(j===0)for(let q=0;q<11;q++)r(x+1,y+1+2*q,w*.426,1,'#cfb690');
    r(x,y+h*.165,w*.437,2,ink);
    for(let u=0;u<w*.437;u+=5)r(x+u,y+h*.165,1,h*.059,ink);
    if(j===1&&k===0)r(x+8,y+h*.154,10,h*.079,'#8b4040');
  }
  r(0,0,w,4,'#746f5d');
  sign(w*.431,h*.013,w*.565,h*.089,white,'ZOLO','#448196');
  a.shutter(3,h*.728,w-6,h*.272,'#504d47');
}
function mahableshwar(a,i){
  const {r,w,h,display,ink,random}=a;
  r(0,0,w,h,'#705b46');
  display(0,h*.296,w,h*.581,'food');
  const bays=Math.max(3,Math.round(w/45));
  for(let j=0;j<=bays;j++){
    const x=w*j/bays;
    r(x,h*.267,5,h*.733,ink);
    r(x+1,h*.294,2,h*.697,'#906946');
  }
  for(let j=0;j<45;j++)r(w*random(),h*.2*random(),w*.054,h*(.082+random()*.197),j%2?'#475439':'#5c663b');
  if(i===0)a.sign(w*.203,h*.16,w*.612,h*.198,'#514339','HOTEL MAHABALESHWAR');
}
function deron(a,i){
  const {r,w,h,glass,white,ink,text,sign,display}=a;
  if(i!==1&&i!==3)return plaster(a,'#afb1ad',8,1);
  r(0,0,w,h,'#b6b9b7');
  const rows=6,d=h*.119;
  for(let k=0;k<rows;k++){
    const y=h*.02+d*k;
    r(w*.091,y,w*.814,d*.881,'#55524e');
    for(let j=0;j<2;j++){
      const x=w*(.141+j*.408);
      glass(x,y+d*.08,w*.329,d*.69,6,1,'#646870','#251e23');
      r(x-3,y,w*.346,d*.071,ink);
    }
    r(w*.476,y,w*.051,d,'#dad3ba');
    glass(w*.091,y+d*.628,w*.815,d*.262,12,1,'#768087','#434643');
    r(w*.091,y+d*.63,w*.815,2,ink);
    r(w*.091,y+d*.87,w*.815,d*.146,'#e8dfc6');
    r(w*.094,y+d*.99,w*.812,2,'#2e3030');
  }
  for(let y=0;y<h*.74;y+=14)r(0,y,w,1,'#1b21291f');
  if(i===3){
    bays(a,[[.47,'PORWAL CYCLE','#272520','goods','#e5d461'],[1,'','#483a32','food']],.788,.857);return;
  }
  text('DERON HEIGHTS',w*.5,h*.483,w*.323,h*.022,ink);
  sign(w*.164,h*.198,w*.238,h*.041,'#3a393d','CENTIUM');
  sign(w*.499,h*.568,w*.395,h*.04,'#2c343b','AESTHETICS MEDISPA',white,.57);
  sign(w*.212,h*.568,w*.182,h*.04,white,'BYTEBOX','#724345',.49);
  display(1,h*.714,w-2,h*.286,'gold');
  r(0,h*.695,w,h*.144,'#312d2b');
  text('OLE OLE     THE LUXURIOUS CLUB',w*.653,h*.727,w*.558,h*.029,'#dbc8a7');
  r(0,h*.754,w,3,'#8e8573');r(0,h*.767,w*.413,h*.051,'#993837');
  text('RANKA',w*.698,h*.801,w*.433,h*.057,'#cdad67');
  text('J E W E L L E R S',w*.694,h*.861,w*.28,h*.027,'#cdad67');
  r(w*.423,h*.765,5,h*.233,'#231d21');r(w*.957,h*.765,5,h*.233,'#231d21');
}
function adams(a,i){
  const {r,w,h,glass,white,ink,text,display,sign}=a;
  if(i!==5&&i!==3)return plaster(a,'#cabb98',4,1,false);
  const wide=i===5;
  r(0,0,w,h,'#decdac');
  for(let j=0;j<2;j++){
    const count=wide?9:2,cell=w/count;
    for(let k=0;k<count;k++){
      const y=h*(.071+j*.206),x=(k+.17)*cell;
      r(x,y,cell*.656,h*.121,'#635942');
      glass(x+2,y+h*.023,cell*.595,h*.089,1,2,'#909496','#303234');
    }
  }
  if(!wide){display(2,h*.512,w-4,h*.488);return;}
  r(w*.387,h*.047,w*.593,h*.143,'#473e31');
  for(let q=0;q<29;q++)r(w*(.387+q*.021),h*.162,1,h*.04,'#746853');
  r(w*.387,h*.166,w*.593,2,white);
  sign(w*.153,0,w*.19,h*.071,'#ebebdd','raykor','#45618a',.75);
  for(let k=0;k<3;k++){
    const x=w*(.043+.218*k);
    r(x,h*.475,w*.194,h*.428,'#665844');
    r(x+2,h*.489,w*.176,h*.147,'#b9b8aa');
    r(x+7,h*.51,w*.122,h*.079,['#956541','#768885','#a8814e'][k]);
    r(x+3,h*.554,w*.156,h*.057,['#ae7b52','#557673','#88623f'][k]);
    for(const z of [.029,.145])r(x+w*z,h*.611,4,4,ink);
    display(x,h*.711,w*.194,h*.216);
  }
  r(2,h*.631,w*.708,h*.101,'#747879');
  text('homestolife',w*.399,h*.682,w*.353,h*.076,white);
  display(w*.747,h*.511,w*.253,h*.489);
  sign(w*.846,h*.706,w*.154,h*.147,'#223d6d','BOI    ATM');
  for(let j=0;j<8;j++)r(w*.06,h-j*3,w*.625,3,j%2?'#635e56':'#928b79');
}
function sedemac(a,i){
  const {r,w,h,glass,white,ink,text,random}=a;
  if(i!==7)return plaster(a,'#ad906e',4,1);
  r(0,0,w,h,'#b38e67');
  for(let j=0;j<h*.602;j+=4)for(let k=(j%8?5:0);k<w;k+=10)
    r(k,j,9,3,random()>.656?'#d9b98c8c':'#eac6985c');
  for(let k=0;k<2;k++)for(let j=0;j<6;j++){
    const x=w*(.026+k*.532+j*.073);
    r(x,h*.159,w*.049,h*.374,'#393731');
    for(let row=0;row<2;row++){
      const y=h*(.164+row*.201);
      glass(x+1,y+3,w*.045,h*.116,2,1,'#8a969c','#382f29');
      for(let l=0;l<8;l++)r(x+random()*w*.045,y+h*.104,3,3+random()*5,l%2?'#6a6938':'#63724a');
    }
    r(x,h*.285,w*.049,h*.065,'#d2c5aa');
  }
  r(0,h*.558,w,h*.442,ink);
  for(let side=0;side<2;side++)for(let j=0;j<3;j++){
    const x=w*(.006+side*.579+j*.14);
    glass(x,h*.578,w*.131,h*.183,3,2,'#70726c','#434943');
    r(x-5,h*.555,6,h*.206,'#9b826a');
    a.shutter(x,h*.78,w*.13,h*.22,'#333b3c');
  }
  for(const [x,y,b,d] of [[.456,.157,.089,.387],[.426,.57,.157,.43]]){
    glass(x*w,h*y,w*b,h*d,9,6,'#7c7e71','#292927');
    for(let k=0;k<11;k++)r((x+k*b*.1)*w,h*y,2,h*d,'#b7b298');
  }
  for(let j=0;j<237;j++){
    const x=w*random(),y=h*random()*.059;
    r(x,y,3+random()*3,h*.033+random()*4,j%2?'#68713e':'#575e39');
    if(j%3===0)r(x,y,1,h*.135*random(),'#444e30');
  }
  r(0,h*.544,w,3,'#533e2f');
  text('SEDEMAC',w*.921,h*.121,w*.094,h*.047,'#383333');
}
function portia(a,i){
  const {r,w,h,glass,white,ink}=a;
  // The front undulates in nine narrow facets. The centre is a flat stair.
  // Carry the balcony edges around both lobes at exactly the same heights.
  const core=i===15||i===5,flank=i===0||i===10;
  r(0,0,w,h,'#dfdbd1');
  for(let j=0;j<16;j++){
    const y=h*(.026+j*.0537),d=h*.0537;
    if(core){
      glass(0,y+d*.196,w,d*.242,4,1,'#cccebf','#808786');
      r(0,y+d*.475,w,2,'#cbc7be');
    }else{
      glass(0,y,w,d*.717,Math.max(1,Math.round(w/21)),2,'#766f60','#282420');
      r(0,y,w,d*.197,'#1e1613a2');
      r(0,y+d*.547,w,d*.177,'#83908a91');
      r(0,y+d*.54,w,1,ink);
      if(flank||i%3===0){
        const n=flank?8:1;
        for(let k=0;k<n;k++)r(w*(k+.039)/n,y,w*.11/n,d*.813,'#ede6d8');
      }
      r(0,y+d*.717,w,d*.283,white);
      r(0,y+d*.709,w,1,'#f6eee3');
    }
  }
  r(0,h*.89,w,h*.11,'#bcb5a5');
  for(let j=h*.89;j<h*.971;j+=3)r(0,j,w,1,'#817c70');
  r(0,h*.967,w,h*.033,'#36383b');
  if(i===15)a.text('PORTIA',w*.5,h*.98,w*.87,h*.017,white);
}
function bharat(a,i){
  const {r,w,h,white,ink,poly,text,glass}=a;
  r(0,0,w,h,'#6f6b55');
  const end=i===0||i===2,n=end?3:8;
  const b=w/n;
  glass(0,h*.27,w,h*.73,n,2,'#737268','#3d483d');
  r(0,0,w,h*.188,'#21659e');
  r(0,h*.138,w,h*.066,'#e4bf38');
  poly('#176098',0,h*.12,w*.532,h*.153,w*.852,h*.174,w,h*.138,w,h*.091,0,h*.089);
  if(i===0)text('Bharat Petroleum',w*.384,h*.092,w*.483,h*.103,white);
  for(let j=0;j<n;j++){
    const x=b*(j+.5);
    r(x-2,h*.326,5,h*.674,'#a2aba8');
    poly('#dadbc9',x-b*.27,h*.215,x+b*.27,h*.215,x+2,h*.423,x-2,h*.423);
    r(x-b*.158,h*.608,b*.316,h*.392,white);
    r(x-b*.139,h*.651,b*.278,h*.116,ink);
    r(x-b*.161,h*.803,b*.32,h*.197,'#226b90');r(x-b*.161,h*.806,b*.32,2,'#d5b724');
  }
}
function anmol(a,i){
  if(i!==6)return plaster(a,'#d7c5a6',3,1);
  const {r,w,h,glass,sign}=a;
  r(0,0,w,h,'#c6baa2');
  for(let k=0;k<7;k++)r(w*k/7,0,1,h,'#897f6c');
  for(let k=0;k<5;k++)r(0,h*(.081+k*.117),w,1,'#998468');
  for(const y of [.138,.336])glass(0,h*y,w,h*.094,7,1,'#557694','#1d3547');
  a.display(2,h*.684,w-4,h*.316);
  sign(0,h*.557,w,h*.148,'#1d355f','आरबीएल बँक    RBL Bank');
  r(w*.478,h*.572,w*.02,h*.102,'#b13a45');
}
function shyam(a,i){
  const {r,w,h,glass,ink,sign}=a;
  if(i!==3)return plaster(a,'#747771',3,1);
  glass(0,0,w,h,12,8,'#788b98','#34444e');
  for(let j=0;j<14;j++)r(j*w*.015,h*.017,2,h*.834,'#515658');
  r(0,0,w,h*.067,'#85827c');
  for(let j=0;j<9;j++)r(w*.711,h*(.106+j*.081),w*.17,4,'#585b57');
  sign(w*.315,h*.199,w*.426,h*.107,'#282827','FAMILY SALON');
  sign(w*.445,h*.324,w*.226,h*.086,'#393034','clove','#cb8048');
  sign(w*.324,h*.554,w*.406,h*.158,'#d9d6ca','aromas','#886956',.704);
  a.display(w*.25,h*.73,w*.586,h*.236,'food');
  r(0,h*.958,w,h*.042,ink);
}

function kesari(a,i){
  const {w,h,r,glass,white,ink,sign}=a;
  if(i!==2&&i!==4){r(0,0,w,h,'#777472');return;}
  const main=i===2;
  r(0,0,w,h,'#303233');
  glass(0,h*.111,w,h*.624,5,3,'#39444b','#17181d');
  for(let x=0;x<w;x+=3)r(x,0,1,h*.11,'#8e8e87');
  r(0,h*.106,w,h*.094,'#ba272a');r(0,h*.186,w,3,'#771b20');
  sign(0,h*.368,w,h*.153,'#ba2929',main?'KESARI    केसरी':'केसरी',white,.563);
  r(0,h*.594,w,7,ink);
  a.display(3,h*.673,w-6,h*.284);
  for(let j=0;j<3;j++)r(0,h-2-j*2,w,2,j%2?'#717475':'#332d2b');
}
function trimurti(a,i){
  if(i!==1)return plaster(a,'#cdbbb3',3,1,true);
  const {w,h,r,white,ink,sign}=a;
  plaster(a,'#c89e9b',2,.643,true,2);
  r(w*.487,0,w*.126,h*.647,'#e2d5c8');
  r(0,0,w,h*.056,'#736861');
  for(let j=0;j<3;j++)r(0,h*(.255+j*.103),w*.493,1,'#844f57');
  for(let j=0;j<6;j++)r(w*(.026+j*.08),h*.291,3,7,ink);
  r(w*.575,h*.049,w*.425,h*.043,white);
  bays(a,[[1,'KINETIC GREEN','#212a27']],.614,.753);
  sign(w*.132,h*.734,w*.386,h*.034,'#59864a','');
}
function ranjna(a,i){
  const {r,w,h,glass,sign}=a;
  if(i!==2)return plaster(a,'#e3dbbe',2,1,true);
  r(0,0,w,h,'#d7ccaf');
  for(let k=0;k<2;k++){
    const x=w*(.086+k*.465);
    glass(x,h*.107,w*.341,h*.219,2,1,'#8a8578','#40392e');
    for(let j=0;j<7;j++)r(x+j*w*.052,h*.107,1,h*.219,'#4b4641');
  }
  bays(a,[[1,'RANJNA','#294a78','dress']],.401,.578);
  sign(w*.421,h*.593,w*.556,h*.105,'#ab3128','SALE');
}
function thali(a,i){
  if(i!==4)return plaster(a,'#d9d6c8',4,1);
  const {r,w,h,white,sign,glass}=a;
  r(0,0,w,h,'#424347');
  for(let k=0;k<3;k++){
    const y=h*(.071+.234*k);
    glass(w*.12,y,w*.765,h*.197,2,1,'#85574e','#372627');
    r(w*.12,y,w*.765,2,'#2e2526');
  }
  sign(w*.096,h*.594,w*.798,h*.107,'#583b31','THALI CIRCLE',white,.54);
  a.display(w*.18,h*.705,w*.658,h*.288,'food');
}
function shanti(a,i){
  const {r,w,h,glass,ink,white,sign,random}=a;
  if(i!==2)return plaster(a,'#c7bda3',3,1);
  r(0,0,w,h,'#d6cbb3');
  for(let j=0;j<2;j++)for(let k=0;k<6;k++){
    const x=(.049+.155*k)*w,y=(.085+.228*j)*h;
    r(x-1,y-4,w*.104,h*.207,'#85745d');
    glass(x,y,w*.098,h*.127,2,1,'#525755','#211f21');
    r(x,y+h*.126,w*.099,h*.061,'#9f664c');
    for(let q=0;q<4;q++)r(x+w*.084*random(),y+h*(.129+.032*random()),6,1,'#eee1c682');
  }
  r(w*.321,0,w*.371,h*.084,'#e5dbc5');
  a.text('शांती निवास',w*.502,h*.033,w*.203,h*.033,'#60534a');
  r(w*.289,h*.312,w*.394,h*.212,ink);
  r(w*.264,h*.267,w*.455,h*.045,'#382e2b');r(w*.286,h*.31,w*.425,2,'#998168');
  r(w*.254,h*.46,w*.746,h*.091,'#e5dbc4');r(w*.251,h*.551,w*.749,3,'#706857');
  bays(a,[[.271,'airtel','#bc2834'],[.468,'वी     Vi','#9f3035'],[1,'चितळे बंधू    Chitale','#af2d2d','goods']],.579,.727);
  for(const x of [.488,.762,.953]){
    r(w*x,h*.638,w*.031,2,'#dda544');r(w*x,h*.658,w*.031,2,white);
  }
  for(let j=0;j<4;j++)r(2,h-j*2-2,w-2,2,j%2?'#917b6d':'#d3c5b2');
}
function vijayashree(a,i){
  if(i!==2)return plaster(a,'#ccc2aa',3,1);
  const {r,w,h,white,ink,glass,text,sign}=a;
  r(0,0,w,h,'#dcd6c4');
  glass(0,h*.135,w,h*.388,5,2,'#8d9691','#3e4341');
  for(let j=0;j<3;j++){
    const y=h*(.013+j*.244);
    r(0,y,w,h*.084,'#595348');
    for(let x=0;x<w;x+=5){
      r(x,y,2,h*.08,white);r(x-1,y+3,4,h*.029,white);
    }
    r(0,y+h*.075,w,h*.072,white);r(0,y,w,2,'#a29784');
  }
  text('विजयश्री',w*.5,h*.366,w*.304,h*.046,'#936640');
  bays(a,[[.394,'मॉन्जिनीज','#b43e78','goods'],[1,'सिद्धिविनायक','#b62e2d','food']],.563,.697);
  sign(w*.556,h*.534,w*.24,h*.175,white,'स्नॅक्स','#353335',.33);
  r(w*.419,h*.701,w*.567,h*.052,'#d4b755');r(w*.414,h*.756,w*.57,2,ink);
}
function mauli(a,i){
  const {r,w,h,poly,white,text}=a;
  r(0,0,w,h,'#e4e1d7');
  poly('#adaca4',0,h*.25,w*.5,h*.017,w,h*.25,w,h*.301,w*.5,h*.07,0,h*.301);
  r(w*.094,h*.368,w*.213,h*.325,'#655c51');
  for(let j=0;j<7;j++)r(w*(.098+j*.031),h*.368,1,h*.326,white);
  r(w*.042,h*.32,w*.412,4,white);
  if(i===0)text('माऊली निवास',w*.522,h*.483,w*.237,h*.098,'#a3443e');
}
function srushti(a,i){
  const {r,w,h,ink,glass,white,random}=a;
  if(i!==1)return plaster(a,'#b1a797',4,1,true);
  r(0,0,w,h,'#d2c2a0');
  for(let j=0;j<4;j++)for(let col=0;col<9;col++){
    const x=(.022+.108*col)*w,y=(.089+j*.217)*h;
    glass(x,y,w*.068,h*.097,3,1,'#686f67','#272326');
    r(x-2,y-3,w*.068+4,3,white);
    if(col%3===0)r(x,y+h*.097,w*.068,h*.069,'#9c624c');
    if(col%3===2){
      r(x-5,y+h*.048,w*.068+10,h*.071,'#85745b');
      for(let k=0;k<10;k++)r(x-4+k*w*.0075,y+h*.035,1,h*.062,ink);
    }
    if(random()<.23)ac(a,x+8,y+h*.075);
  }
}
function electrical(a,i){
  const {w,h,r,glass,white,ink,sign}=a;
  if(i===5){
    plaster(a,'#aba99e',3,1,true,2);
    sign(w*.041,h*.044,w*.518,h*.081,'#2f5360','EIKYAM.IN');
    sign(w*.348,h*.183,w*.429,h*.109,'#a59a53','CINQ.IN');
    sign(w*.416,h*.312,w*.34,h*.142,'#424347','आधार');
    sign(w*.788,h*.233,w*.193,h*.218,'#282329','Orion Spa',white,.213);
    return;
  }
  if(i!==0)return plaster(a,'#c4c2b4',4,1);
  r(0,0,w,h,'#e8e5d5');
  for(let j=0;j<3;j++){
    const y=h*(.079+j*.195);
    glass(w*.061,y,w*.88,h*.181,5,2,'#879eb1','#324354');
    r(w*.064,y+1,w*.867,2,ink);
  }
  sign(1,h*.492,w*.45,h*.082,'#3b9859','Schneider');
  sign(w*.539,h*.523,w*.46,h*.075,'#bd3226','HAVELLS');
  a.display(3,h*.683,w-6,h*.309,'goods');
}
function interio(a,i){
  if(i!==1)return plaster(a,'#aeac9d',4,1);
  const {r,w,h,white,ink,sign,glass,line,shutter}=a;
  r(0,0,w,h,'#cfcabd');
  glass(w*.122,h*.051,w*.429,h*.123,2,1,'#6f746b','#393c3b');
  for(let k=0;k<4;k++)r(w*(.087+.287*k),0,4,h*.051,'#58594e');
  sign(w*.12,h*.106,w*.487,h*.076,'#48839e','EDUCATION');
  r(0,h*.231,w,h*.228,white);
  sign(w*.051,h*.249,w*.512,h*.121,'#2a2828','THE AESTHETIC HUB',white,.446);
  glass(w*.624,h*.238,w*.343,h*.104,2,1,'#899097','#484749');
  r(w*.034,h*.426,w*.922,h*.523,'#5b594d');
  sign(w*.053,h*.469,w*.57,h*.133,'#d6a63b','Godrej interio','#252220',.533);
  sign(w*.05,h*.614,w*.566,h*.065,'#5d9950','');
  shutter(w*.043,h*.686,w*.567,h*.303,'#a09286');
  for(let j=0;j<12;j++){
    const x=w*(.65+.021*j),y=h*(.658+.027*j);
    r(x,y,w*.04,h-y,'#817d72');r(x,y,w*.043,2,'#e1d8bd');r(x,y-h*.08,1,h*.08,ink);
  }
  line(w*.65,h*.579,w*.906,h*.897,white,2);
  r(w*.913,h*.406,5,h*.594,white);
}
function classic(a,i){
  if(i!==11)return plaster(a,'#bebdae',4,1,true);
  const {r,w,h,white,ink,glass,sign,text,poly}=a;
  plaster(a,'#d5d4c9',3,.73,false,7);
  for(const x of [.111,.835]){
    r(w*x,h*.048,w*.083,h*.523,'#40434a');
    glass(w*(x+.012),h*.05,w*.062,h*.511,2,6,'#506975','#192539');
    poly('#355160',w*x,h*.05,w*(x+.041),0,w*(x+.083),h*.05);
  }
  for(const x of [.317,.477]){
    poly('#dfdcd1',w*x,h*.652,w*(x+.08),h*.57,w*(x+.16),h*.652);
    a.line(w*x,h*.644,w*(x+.08),h*.554,'#72706a',2);
    a.line(w*(x+.08),h*.554,w*(x+.16),h*.644,'#72706a',2);
  }
  sign(w*.05,h*.515,w*.283,h*.11,white,'PYRAMID',ink,.69);
  sign(w*.198,h*.021,w*.116,h*.095,white,'IVY','#3a6780',.487);
  sign(w*.335,h*.039,w*.184,h*.073,white,'Kamal','#528169');
  sign(w*.521,h*.024,w*.17,h*.067,'#e1d0ba','Mother Care','#9d665a');
  sign(w*.704,h*.027,w*.241,h*.081,white,'BANER HEART INSTITUTE','#305e67',.432);
  text('SHREENIVAS CLASSIC',w*.48,h*.667,w*.311,h*.046,ink);
  a.display(2,h*.817,w*.287,h*.183);
  sign(1,h*.727,w*.314,h*.083,white,'AUTO EMPIRE','#992823',.743);
  r(w*.356,h*.709,w*.193,h*.291,'#867f75');
  glass(w*.386,h*.735,w*.127,h*.265,2,1,'#656658','#332f28');
  for(let j=0;j<3;j++)a.shutter(w*(.559+.147*j),h*.724,w*.145,h*.276,'#c2b6af');
}
function mart(a,i){
  const {w,h,r,glass,white,ink,text,sign}=a;
  if(i===3||i===5){r(0,0,w,h,'#464e56');for(let j=0;j<3;j++){
    const y=h*(.115+.231*j);
    r(w*.11,y,w*.785,h*.186,ink);
    for(let v=0;v<h*.186;v+=4)r(w*.117,y+v,w*.777,1,'#788189');
  }return;}
  if(i!==2&&i!==4&&i!==6)return plaster(a,'#dad9ce',4,1);
  r(0,0,w,h,'#e3e2db');
  for(let x=1;x<w;x+=5)r(x,1,1,h*.035,'#313b43');
  for(let k=0;k<2;k++){
    const x=w*(.122+k*.468);
    glass(x,h*.071,w*.263,h*.635,1,6,'#454e54','#293036');
    for(let j=0;j<3;j++){
      const y=h*(.222+.215*j);
      r(x,y,w*.263,h*.047,'#766f65');
      for(let z=0;z<w*.263;z+=5)a.line(x+z,y,x+z+3,y+h*.047,'#d0ba94');
    }
  }
  if(i===2){
    bays(a,[[1,'PREM Fresh Mart',white,'goods','#24604b']],.719,.841);
    text('प्रेम फ्रेश मार्ट',w*.51,h*.739,w*.792,h*.033,'#7b2c31');
    sign(1,h*.42,w*.934,h*.058,white,'LIC','#2c5b82');
  }else if(i===4){
    bays(a,[[1,'SHREE MOBILE','#303235','goods']],.719,.843);
    text('श्री मोबाईल',w*.5,h*.814,w*.756,h*.031,'#b68442');
  }else bays(a,[[1,'AXIS BANK   ATM','#85233e']],.75,.841);
}
function tvs(a,i){
  const {r,w,h,glass,white,text,poly}=a;
  if(i!==0&&i!==3)return plaster(a,'#8e8f85',2,1);
  r(0,0,w,h,'#e2dfd1');
  if(i===0){
    glass(0,h*.221,w,h*.776,6,2,'#697680','#213239');
    a.sign(0,h*.056,w,h*.167,'#27466d','TVS');
    return;
  }
  r(0,h*.235,w,h*.765,'#4d5863');
  r(w*.48,h*.235,w*.52,h*.765,'#b9b8b1');
  text('TVS',w*.914,h*.294,w*.119,h*.088,'#253349');
  text('RONIN',w*.797,h*.571,w*.276,h*.132,white);
  // Keep the showroom mural readable behind the individual parked scooters.
  for(const x of [w*.13,w*.61]){
    for(const q of [x-w*.067,x+w*.067]){
      r(q-7,h*.745,14,14,'#232429');r(q-4,h*.745+3,8,8,'#90928f');
    }
    poly('#292c35',x-w*.079,h*.73,x-w*.032,h*.714,x+w*.031,h*.593,x+w*.077,h*.739,x,h*.798);
    r(x-2,h*.601,15,6,'#ac5740');
  }
}
function showroom(a,i){
  if(i!==3)return plaster(a,'#c9c8bf',4,1);
  const {r,w,h,glass,white,ink,sign}=a;
  r(0,0,w,h,'#dedfda');
  for(let j=0;j<3;j++){
    const y=h*(.076+j*.179);
    for(let k=0;k<4;k++){
      const x=w*(.114+.246*k);
      glass(x,y,w*.121,h*.129,2,1,'#acbbc0','#626764');
      r(x-3,y+h*.13,w*.134,3,white);
    }
    r(0,y+h*.128,w,4,'#a9aa9e');r(0,y+h*.128,w,1,white);
  }
  r(0,h*.373,w*.302,h*.128,'#525253');
  for(let k=0;k<3;k++)r(w*.107*k,h*.41,w*.09,h*.195,'#777971');
  r(w*.402,0,4,h*.677,'#a5a5a2');r(w*.747,0,4,h*.685,'#b7b7af');
  bays(a,[[.367,'','#decfa9'],[.698,'एथर     ATHER','#242426'],[1,'Hero','#e6ded1','glass','#a32e28']],.586,.711);
  sign(w*.545,h*.714,w*.153,h*.043,white,'B. U. Bhandari',ink,.576);
  r(w*.915,h*.59,w*.085,h*.119,'#b2372f');
  for(const x of [.393,.738,.841]){
    r(w*x,h*.744,w*.084,h*.186,'#212832');
    a.line(w*x+2,h*.866,w*x+25,h*.814,'#ced2d0',3);
    r(w*x+7,h*.836,12,5,x>.74?'#a33d2e':'#426371');
  }
}
function honda(a,i){
  if(i!==0&&i!==1)return plaster(a,'#d7d5c9',4,1);
  const {r,w,h,glass,white,ink,sign}=a;
  const count=i===0?2:5;
  r(0,0,w,h,'#464952');
  for(let k=0;k<count;k++){
    const x=w*k/count,cell=w/count;
    r(x+3,h*.097,cell-5,h*.597,i===1&&k>0?'#e0dfdb':'#c1c4c4');
    for(let j=0;j<3;j++){
      const y=h*(.108+j*.204);
      glass(x+cell*.173,y,cell*.63,h*.114,2,1,'#777e81','#38393d');
    }
  }
  for(let j=0;j<3;j++){
    const y=h*(.242+j*.204);
    r(0,y,w,h*.044,'#444949');r(0,y,w,2,white);
  }
  a.display(0,h*.774,w,h*.225);
  r(0,h*.688,w,h*.102,'#b51e24');
  if(i===0)sign(w*.144,h*.682,w*.642,h*.128,'#aa252a','HONDA',white,.57);
  else r(w*.294,h*.683,w*.706,h*.144,'#d9d9cf');
}
function maruti(a,i){
  const {r,w,h,ink,white,glass,sign,random}=a;
  r(0,0,w,h,'#383e40');
  const count=Math.max(3,Math.round(w/62));
  glass(0,h*.143,w,h*.802,count,2,'#4c524f','#393a36');
  for(let j=0;j<count;j++){
    const x=j*w/count;
    r(x,h*.098,3,h*.9,ink);r(x+1,h*.193,1,h*.733,'#798172');
    for(let v=0;v<12;v++)r(x+w/count*random(),h*(.238+.635*random()),4,5,v%2?'#a3957d':'#394e53');
    a.line(x,h*.425,x+w/count,h*.118,'#735b49',2);
  }
  if(i===0)sign(0,h*.042,w*.49,h*.233,'#294468','MARUTI SUZUKI SERVICE',white,.453);
}
function cornerDiner(a,i){
  const {r,w,h,glass,ink}=a;
  r(0,0,w,h,'#55575a');glass(0,h*.19,w,h*.741,5,3,'#747d7f','#30322b');
  r(0,h*.461,w,h*.259,ink);
  a.poly('#c7c6b4',0,h*.054,w,h*.284,w,h*.36,0,h*.142);
  if(i===0){
    a.sign(1,h*.49,w-2,h*.174,'#29282a','');
    r(w*.732,h*.164,w*.192,h*.296,'#d2d1c4');r(w*.778,h*.218,w*.094,h*.189,'#5b7146');
  }
}
function dadus(a,i){
  if(i!==3)return plaster(a,'#d2c4aa',2,1);
  const {w,h,r,glass,white,text}=a;
  r(0,0,w,h,'#ebe3d5');
  glass(w*.028,h*.418,w*.923,h*.56,8,2,'#74544b','#3e3729');
  r(0,h*.583,w,h*.142,'#9a3c34');r(0,h*.698,w,h*.067,'#bf9c50');
  for(const x of [.008,.411,.76,.958]){
    r(w*x,0,4,h,'#7d4e35');r(w*x,0,1,h,'#bd8c6c');
  }
  r(w*.41,h*.221,w*.371,h*.374,'#825638');
  glass(w*.445,h*.246,w*.308,h*.329,3,2,'#a07664','#6b302e');
  text("Dadu’s",w*.204,h*.328,w*.317,h*.127,'#772831');
  r(w*.032,h*.865,w*.355,6,white);
}
function anna(a,i){
  const {w,h,r,ink,white,display,sign}=a;
  const n=Math.max(4,Math.round(w/18)),cw=w/n;
  r(0,0,w,h,'#9c583e');
  for(let y=0;y<h*.5;y+=4)for(let x=(y%8?4:0);x<w;x+=9)r(x,y,8,3,'#6a372c46');
  for(let k=0;k<n;k++){
    const x=(k+.5)*cw;
    r(x-4,h*.198,8,h*.217,'#583328');r(x-3,h*.175,6,h*.233,ink);r(x-2,h*.157,4,h*.022,ink);
    r(x,h*.209,2,h*.184,'#c68855');
  }
  display(0,h*.528,w,h*.472,'food');
  r(0,h*.447,w,h*.146,'#ddc9aa');r(0,h*.464,w,2,white);
  for(let k=0;k<n;k++){
    r(k*cw,h*.587,cw-1,3,'#88725c');r(k*cw,h*.623,cw*.829,h*.242,'#60663299');
  }
  if(i===0)sign(0,h*.49,w*.409,h*.152,'#572d2b','ANNA IDLI',white,.62);
}
function balconies(a){
  const {w,h,r,white,glass}=a;
  r(0,0,w,h,'#e0ccb4');
  for(let j=0;j<3;j++){
    const y=h*(.092+j*.291);
    glass(w*.057,y,w*.886,h*.195,4,2,'#6d6760','#302d2b');
    r(0,y+h*.12,w,h*.113,white);
    for(let k=0;k<3;k++)for(let u=0;u<8;u++)
      r(w*(.055+.321*k+.029*u),y+h*.139,w*.018,h*.054,'#934f47');
    r(0,y+h*.233,w,3,'#95775b');
    ac(a,w*.822,y+h*.16);
  }
}
function varsha(a,i){
  const {r,w,h,white,ink,glass,sign,text,random}=a;
  if(i===2||i===4){
    plaster(a,'#8f8980',4,.793,false,2);
    for(let k=0;k<4;k++)ac(a,w*(k%2?.41:.08),h*(.203+.153*k));
    for(let k=0;k<59;k++)r(random()*w,random()*h*.706,2,17*random(),'#252d2444');
    if(i===2){
      sign(w*.322,h*.358,w*.656,h*.069,white,'S O T C','#a43a3a',.7);
      a.display(w*.236,h*.793,w*.755,h*.207,'goods');
      sign(w*.224,h*.728,w*.776,h*.093,'#c2b8a3','');
      sign(w*.851,h*.748,w*.144,h*.067,'#143326','+','#56d961',.9);
    }else a.shutter(0,h*.76,w,h*.24,'#94887d');
    return;
  }
  if(i===5){
    plaster(a,'#a59b88',4,.76,true,3);
    r(w*.772,h*.734,w*.207,h*.265,'#5f5145');
    a.shutter(1,h*.74,w*.761,h*.257,'#93857b');
    return;
  }
  if(i!==3)return plaster(a,'#a39b95',4,1);
  r(0,0,w,h,'#c89985');
  glass(0,0,w,h*.074,7,1,'#807777','#312c30');
  for(let k=0;k<3;k++){
    const x=k*w/3,z=w/3;
    r(x,h*.109,z-1,h*.526,'#926c5b');
    for(let j=0;j<3;j++){
      const y=h*(.163+j*.176);
      glass(x+1,y,z-2,h*.097,2,1,'#665856','#261d23');
    }
    r(x,h*.074,4,h*.588,'#d9b79e');
    a.poly('#e7c5ab',x,h*.074,x+z,h*.074,x+z,h*.142,x+z*.68,h*.12,x+z*.5,h*.117,x+z*.25,h*.12,x,h*.146);
  }
  sign(0,h*.223,w,h*.105,'#29262c','OMYA',white,.665);
  text('SPA & SALON',w*.5,h*.308,w*.45,h*.022,white);
  sign(w*.142,h*.337,w*.687,h*.088,'#28252b','Salon & Academy',white,.5);
  r(0,h*.642,w,h*.358,'#614a3e');
  a.shutter(1,h*.726,w*.309,h*.239,'#716960');
  a.display(w*.341,h*.745,w*.335,h*.235,'goods');
  sign(w*.317,h*.654,w*.368,h*.099,'#e4d7bf','प्रकाश सुपर मार्केट','#af342d',.476);
  a.shutter(w*.697,h*.751,w*.304,h*.214,'#746b5e');
  sign(w*.689,h*.671,w*.311,h*.089,'#272325','ASTECH',white,.562);
  for(let j=0;j<6;j++)r(w*(.361+j*.052),h*.758,w*.037,10-j%3,['#3f6781','#b7392b','#c98936'][j%3]);
}
function bhairavee(a,i){
  const {w,h,r,glass,ink,white,sign,poly,line}=a;
  if(i!==0&&i!==1)return plaster(a,'#ba9c87',5,1);
  const cross=i===0;
  r(0,0,w,h,'#caa789');
  const n=cross?3:6;
  for(let j=0;j<n;j++)glass(w*(j+.217)/n,h*.045,w*.493/n,h*.069,2,1,'#54535a','#26212a');
  r(0,h*.153,w,h*.225,'#a45240');
  glass(0,h*.186,w,h*.131,n*2,3,'#669aba','#274c70');
  r(0,h*.377,w,h*.019,'#573637');
  if(cross){
    glass(.042*w,h*.46,w*.91,h*.231,5,4,'#78afc3','#2b546f');
  }else{
    glass(0,h*.423,w*.256,h*.275,4,5,'#507ead','#264764');
    glass(w*.753,h*.423,w*.247,h*.275,4,5,'#507ead','#264764');
    // Recessed pierced stone panel between the two glass returns.
    for(let row=0;row<8;row++)for(let col=0;col<10;col++){
      const x=w*(.298+.044*col),z=h*(.436+.032*row),q=w*.019;
      if(row<3&&(Math.abs(col-4.5)>2+row))continue;
      line(x-q,z,x,z+q,'#865947',2);line(x,z+q,x+q,z,'#754b37',2);
      line(x-q,z,x,z-q,'#915842');line(x,z-q,x+q,z,'#946650');
      r(x-1,z-1,2,2,'#543329');
    }
    sign(w*.329,h*.664,w*.351,h*.05,'#59392e','BHAIRAVEE',white,.66);
  }
  r(0,h*.734,w,h*.266,'#623926');
  for(let j=0;j<n;j++){
    const x=j*w/n,b=w/n,y=h*.811;
    glass(x+3,y,b-6,h*.184,2,2,'#584437','#2f2521');
    poly('#302722',x+3,y,x+b*.171,y-9,x+b*.365,y-13,x+b*.64,y-13,x+b*.834,y-9,x+b-3,y);
    r(x+3,y,b-6,1,'#d6b67f');r(x+b*.469,y+2,2,h*.182,ink);
  }
}
function glassCurve(a,i){
  const {w,h,r,glass,white,ink}=a;
  const count=Math.max(1,Math.round(w/19));
  glass(0,0,w,h*.781,count,11,'#a0b7cc','#456682',true);
  r(0,0,w,h*.033,'#44535f');
  for(let j=0;j<count;j++)r(j*w/count,h*.029,w*.207/count,h*.166,'#374958');
  r(0,h*.181,w,3,'#334351');
  r(0,h*.779,w,h*.221,'#b9bcbb');
  glass(0,h*.791,w,h*.145,Math.max(1,Math.round(w/33)),1,'#566b78','#283d45');
  for(let x=0;x<w;x+=72)r(x,h*.794,6,h*.206,white);
  if(i===0)a.shutter(w*.072,h*.807,w*.165,h*.193,ink);
}
function whiteCorner(a,i){
  const {r,w,h,glass,white,ink}=a;
  if(i!==4)return plaster(a,'#c9c7bc',4,1,true);
  r(0,0,w,h,'#cecebf');
  for(let j=0;j<3;j++){
    const y=h*(.041+.226*j);
    glass(0,y,w*.552,h*.195,6,2,'#879495','#44423d');
    r(0,y+h*.128,w*.545,h*.097,white);
    glass(w*.637,y+h*.022,w*.257,h*.102,2,1,'#706e6a','#383435');
    r(w*.594,y,w*.373,h*.027,white);
  }
  r(0,h*.695,w,h*.103,'#444648');
  r(0,h*.695,w*.087,h*.103,'#4c9999');r(w*.087,h*.695,w*.087,h*.103,'#973a37');
  a.display(0,h*.792,w,h*.208);
}
function cornerShop(a,i){
  if(i!==3)return plaster(a,'#d6cebe',2,1);
  const {w,h,r,ink}=a;
  r(0,0,w,h,'#d1cabb');a.glass(w*.213,h*.091,w*.535,h*.212,3,1,'#6c6b68','#43423e');
  r(0,h*.395,w,h*.177,ink);a.display(0,h*.57,w,h*.43,'goods');
}
function cafes(a,i){
  if(i!==3)return plaster(a,'#b6afa1',2,1);
  const {w,h,r,poly,glass,text,sign,white,ink,gold,display}=a;
  const x=w*.227,y=w*.45,z=w*.67,last=w*.914;
  r(0,0,w,h,'#dbd4c1');
  glass(0,h*.264,x,h*.678,5,3,'#63504a','#312826');
  poly(white,0,h*.184,x*.5,0,x,h*.184);
  a.line(0,h*.19,x*.5,0,'#9b8776',2);a.line(x*.5,0,x,h*.19,'#9b8776',2);
  for(const u of [.034,.917]){
    r(x*u,h*.177,8,h*.564,'#ab9684');r(x*u+3,h*.183,4,h*.541,white);
    r(x*u-4,h*.16,16,4,'#c6b79f');
  }
  sign(0,h*.151,x,h*.135,white,'BREWING BISTRO','#8c7662',.718);
  r(0,h*.563,x,h*.064,'#39302c');
  display(x*.132,h*.633,x*.726,h*.367,'food');
  const b=y-x;
  r(x,0,b,h,'#e1dbc8');
  text('Sia',x+b*.513,h*.113,b*.476,h*.191,'#aa3552',false);
  glass(x+6,h*.247,b-12,h*.301,4,1,'#6d6558','#302825');
  for(let j=0;j<6;j++){
    r(x+6+j,h*.247,1,7-j,'#e1dbc8');r(y-7-j,h*.247,1,7-j,'#e1dbc8');
  }
  display(x+6,h*.661,b-12,h*.339,'goods');
  sign(x,h*.485,b,h*.187,'#805346','सिया          Sia',white,.575);
  text('THE DRYFRUIT STORE',x+b*.73,h*.641,b*.448,h*.034,white);
  r(y,0,z-y,h,'#292829');
  glass(y+5,h*.238,z-y-10,h*.195,5,1,'#5d5a57','#333537');
  for(const xx of [y,z-4])r(xx,0,4,h*.693,'#d69937');
  r(y,0,z-y,4,'#e2a341');r(y,h*.657,z-y,4,'#da9e3d');
  text('क्रेझी चीजी कॅफे',(y+z)*.5,h*.136,(z-y)*.736,h*.087,gold);
  sign(y+(z-y)*.388,h*.449,(z-y)*.225,h*.156,'#a67532','CRAZY',white,.481);
  display(y+4,h*.719,z-y-8,h*.281,'food');
  for(let j=0;j<5;j++){
    const xx=y+(z-y)*(.138+.162*j);
    r(xx,h*.897,10,2,gold);r(xx+2,h*.913,1,h*.082,gold);r(xx+7,h*.913,1,h*.082,gold);
  }
  r(z,0,last-z,h,'#ddd8ce');
  for(let j=0;j<13;j++)r(z,h*(.054+j*.046),last-z,1,'#928f83');
  glass(z+4,h*.203,last-z-8,h*.267,6,1,'#847d73','#33383a');
  display(z+3,h*.68,last-z-6,h*.32,'food');
  text('FALAHAAR',(z+last)*.5,h*.135,(last-z)*.583,h*.115,'#b3332d');
  text('फलाहार',(z+last)*.5,h*.577,(last-z)*.602,h*.146,'#ab292e');
  r(last,0,w-last,h*.64,'#914731');
  for(let xx=last;xx<w;xx+=4)for(let yy=1;yy<h*.492;yy+=4)r(xx,yy,2,2,'#552d25');
  a.shutter(last,h*.698,w-last,h*.302,ink);
  sign(last,h*.566,w-last,h*.131,white,'WINES','#956534');
}
function garage(a,i){
  const {w,h,r,glass,white,sign,text}=a;
  if(i!==0)return plaster(a,'#a58776',2,1);
  r(0,0,w,h,'#984e3c');
  for(let x=0;x<w*.514;x+=4)for(let y=0;y<h*.566;y+=4)r(x,y,2,2,'#512b27');
  glass(w*.063,h*.277,w*.377,h*.226,2,1,'#5e5651','#222423');
  a.display(0,h*.592,w*.481,h*.408,'goods');
  sign(0,h*.431,w*.5,h*.175,'#b53329','BALAJI AUTOMOBILES',white,.579);
  a.display(w*.501,h*.615,w*.499,h*.385,'food');
  sign(w*.489,h*.109,w*.511,h*.491,'#e6e0d4','');
  text('Jigri Zayka',w*.75,h*.298,w*.439,h*.089,'#373b34');
  r(w*.591,h*.463,w*.278,h*.072,'#af563e');
}

export const pallod={
  1290673705:{front:2,corner:[4],height:9.4,name:'Kesari Tours and Travels',draw:kesari,doors:[
    ['Kesari Tours and Travels',3021.8,1282.7]]},
  1197656561:{front:1,height:10.7,draw:trimurti,doors:[
    ['Kinetic Green',3033,1288.5,0,1,.603],['Ather Service Centre',3026.5,1295.2,0,1,.588,1,2],
    ['Trimurti',3031.1,1288.4,0,1,0,.603]]},
  1480926571:{front:2,height:7.9,draw:ranjna,doors:[
    ['Ranjna',3042.2,1292.7,0,1,.392],['Anand',3042.2,1292.7,0,1,0,.392]]},
  1480926572:{front:4,height:12.9,draw:thali,doors:[
    ['Thali Circle',3049.2,1296.5,0,1,.319],['Ujwal Enclave',3049.2,1296.5,0,1,0,.319]]},
  359728455:{front:2,draw:shanti,doors:[
    ['Airtel',3071.4,1296.9,0,.271,.57],['Vodafone Idea · Shanti Niwas',3066.7,1296.3,.271,.468,.57],
    ['Chitale Bandhu Mithaiwale',3059.8,1295.5,.468,1,.57],['Shanti Niwas',3063,1295.9,0,1,0,.57]]},
  359728368:{front:2,height:10.5,draw:vijayashree,doors:[
    ['Monginis',3082.4,1299.8,0,.394,.537],['Siddhivinayak Snacks & Bhojanalaya',3078.1,1299.9,.394,1,.537],
    ['Vijayashree',3079.6,1299.8,0,1,0,.537]]},
  359728474:{front:0,draw:mauli},
  359728405:{front:1,height:13.4,draw:srushti,doors:[['Srushti',3136.3,1345.3]]},
  359728492:{front:0,name:'Havells',height:13.3,draw:electrical,doors:[
    ['Eikyam',3141.3,1293.2,.03,.57,.018,.16,5],['Cinq',3141.5,1297.8,.335,.797,.16,.303,5],
    ['Aadhar Skin Hair Laser',3141.5,1298.4,.4,.778,.303,.478,5],['Orion Spa',3141.9,1302.9,.779,1,.197,.478,5],
    ['Havells',3150.3,1305.8]]},
  359728443:{front:1,name:'Godrej Interio',height:15.2,draw:interio,doors:[
    ['The Aesthetic Hub',3162.4,1313.5,.034,.609,.206,.437],['Godrej Interio',3165.1,1314.5,0,1,.44]]},
  359728357:{front:11,height:15.4,draw:classic,doors:[
    ['Auto Empire',3207.6,1343.6,.007,.32,.723],['Pyramid',3209.1,1345.6,.041,.336,.493,.631],
    ['Mother Care Clinic',3214.5,1353.3,.508,.695,0,.154],['Baner Heart Institute',3218.8,1359.2,.699,.962,0,.148],
    ['Shreenivas Classic',3212.9,1351,0,1,.633,.716]]},
  1197656560:{front:2,name:'New Prem Fresh Mart',height:14.1,draw:mart,doors:[
    ['New Prem Fresh Mart',3238.2,1452.1,0,1,.7],['Shree Mobile',3233.7,1448,0,1,.7,1,4],
    ['Axis Bank ATM · Prem Fresh Mart',3228,1442.8,0,1,.7,1,6]]},
  1197656558:{front:3,corner:[0],name:'TVS',height:4.8,draw:tvs,doors:[['TVS',3236.9,1394.1]]},
  360231846:{front:3,name:'Ather',height:14.5,draw:showroom,doors:[
    ['Ather',3259.8,1415.3,.367,.698,.568],['Hero Vida',3265.1,1422.7,.698,1,.568]]},
  1197656559:{front:0,corner:[1],name:'Aman Honda',height:15.1,draw:honda,doors:[
    ['Aman Honda',3283.4,1504]]},
  1480926574:{front:0,draw:cornerDiner},
  360231821:{front:0,name:'Maruti Care Point',height:4.8,draw:maruti,doors:[['Maruti Care Point',3297.1,1454.4]]},
  360231895:{front:3,name:"Dadu's",height:8.5,draw:dadus,doors:[["Dadu's",3304.3,1470.5]]},
  360231893:{front:0,name:'Anna Idli',height:6.3,draw:anna,doors:[['Anna Idli',3314.8,1483.2]]},
  360231842:{front:3,height:11.8,draw:balconies},
  1067604466:{front:3,height:16.9,draw:varsha,doors:[
    ['Prakash Super Market',3320,1525.2,.32,.679,.648],['Astech Laptop & Security Systems',3317.8,1524.9,.679,1,.648],
    ['Omya Spa & Salon',3320,1525.2,0,1,.203,.443],['SOTC',3325.3,1530,.325,1,.344,.475,2],
    ['Varsha Square',3321.7,1525.4,0,1,0,.201]]},
  359796593:{front:1,corner:[0],height:18.7,draw:bhairavee,doors:[['Hotel Bhairavee',3328.8,1543.7]]},
  365064955:{front:4,height:13.8,draw:whiteCorner},
  1480926575:{front:3,draw:cornerShop},
  365064846:{front:3,name:'Brewing Bistro',height:7.4,draw:cafes,doors:[
    ['Brewing Bistro',3383.2,1554.7,0,.227],['Sia The Dryfruit Store',3390.3,1561.5,.227,.45],
    ['Crazy Cheesy Cafe',3396.7,1567.8,.45,.67],['Falahaar',3403.4,1574.4,.67,.914]]},
  // These two frontages are visible from Baner Road but missing from the
  // underlying footprints. Their depths and corner radii are approximate.
  [-3350]:{front:0,height:17.6,name:'',draw:glassCurve,
    poly:[[3361,1584],[3336.7,1557.7],[3327.4,1565.8],[3351.5,1591.5],[3355.6,1591.9],[3359.2,1590.1],[3361.6,1586.2]]},
  [-3415]:{front:0,height:7.3,name:'Balaji Automobiles',draw:garage,
    poly:[[3411.4,1579.7],[3421.4,1589.5],[3429.1,1581.4],[3419.3,1571.7]],doors:[
    ['Balaji Automobiles',3412.6,1583.4,0,.49],['Jigri Zayka',3417.7,1588.4,.49]]},
  289375526:{front:11,name:'45 Icon',draw:icon,doors:[
    ['Cowrks',2611.2,1279.3,.36,.79,.788,1,3],['45 Icon',2680.1,1294.6]]},
  289375528:{front:1,corner:[0,1,2],draw:accord,doors:[
    ['Vijay Sales',2700.8,1230.8,0,1,.711],['Pride Purple Accord',2703.8,1230.4]]},
  359752623:{front:3,name:'Kok-pa Chinese',height:13.1,draw:subway,doors:[
    ['Subway',2729.2,1226.8,0,1,.742],['Kok-pa Chinese',2723.4,1225,0,1,.492,.742]]},
  365064944:{front:3,height:12.7,draw:vys,doors:[
    ['OYO Vys Inn',2748.6,1213.5,0,1,.19,.64],['Bapusaheb Murkute Patil Complex',2748.6,1213.5,0,1,.64]]},
  365065075:{front:0,height:4.3,name:'Hotel Tulsi Pure Veg',draw:tulsi,doors:[
    ['Hotel Tulsi Pure Veg',2760.6,1221.5,0,.48],['New Balaji Car Accessories · Pallod Farms',2764.7,1224.2,.48]]},
  365064802:{front:0,height:10.9,name:'Zolo House of Black Beard',draw:zolo,doors:[
    ['Zolo House of Black Beard',2771.3,1220.5]]},
  1110949749:{front:0,name:'Hotel Mahableshwar',draw:mahableshwar,doors:[
    ['Hotel Mahableshwar',2792.9,1218.3]]},
  359752690:{front:1,draw:deron,doors:[
    ['Ranka Jewellers',2796.6,1291.1,.423,1,.757],['Ole Ole',2792.4,1291.5,.346,1,.693,.757],
    ['Aesthetics Medispa',2796.6,1291.1,.499,.899,.535,.617],['Centium Consulting',2806.2,1290,.164,.427,.18,.269],
    ['Porwal Cycles',2787.7,1307.9,0,.47,.757,1,3],['Deron Heights',2800.4,1290.7]]},
  359752585:{front:5,draw:adams,doors:[
    ['Homes To Life',2850.9,1267.3,0,.712,.454],['Raykor',2855.1,1266.9,.13,.39,0,.17],
    ['Bank of India · Adams Court',2839.4,1268.6,.712,1,.452],['Adams Court',2843.3,1268.1,0,1,0,.451]]},
  359728495:{front:7,draw:sedemac,doors:[['Sedemac',2870.5,1225.4]]},
  1067602017:{front:15,corner:[11,12,13,14,16,17,18,19],draw:portia,doors:[
    ['Portia Quintessential',2897.5,1273.4]]},
  359728384:{front:0,draw:bharat,doors:[['Bharat Petroleum',2969.4,1220.3]]},
  359728446:{front:6,height:11.6,draw:anmol,doors:[
    ['RBL Bank',2963.7,1262.6,0,1,.54],['Anmol Pride',2960.9,1262.7]]},
  1197656557:{front:3,height:11.5,draw:shyam,doors:[
    ['Aromas Cafe & Bistro',2978.3,1270,.228,.855,.535],['Shyam Lila',2980.5,1270.8]]},
  360235188:{front:1,draw:aditi,doors:[
    ['Bikaner Mithaiwale',2227,936.4,0,.51,.703],['Ugaoo',2221.5,931.4,.51,1,.584],
    ['Aditi Commerce',2223.9,933.6]]},
  756911893:{front:1,draw:achlare,doors:[['Achlare House',2238.3,944.2]]},
  359748506:{front:0,draw:klassic,doors:[
    ['Utkarsh Small Finance Bank',2244.1,906.2,0,.43,.646],['Bank of Maharashtra',2253.3,911.2,.43,1,.646],
    ['Kapil Klassic',2248.9,908.8]]},
  359747786:{front:2,height:14.8,draw:greenHills,doors:[
    ['MedPlus',2264.9,926.7,.29,.56,.673],['Optilab Eye Care',2271.2,930.2,.79,1,.673],
    ['Green Hills',2261.5,924.8]]},
  359752599:{front:1,height:14.1,draw:suvarna,doors:[
    ['Rangchata Kurti Hub',2265.8,959,.212,.48,.678],['Chocolate Biclate',2263.1,956.8,.48,.67,.678],
    ['Ayurveda Therapies',2260.7,954.8,.67,1,.582],['Suvarna Smruti Co Op Housing Society',2263.1,956.8]]},
  365064888:{front:1,height:10.5,draw:amrapali,doors:[
    ['Gauri Enterprises Xerox',2282.9,972.6,0,.367,.58],['Saisang Kurti House',2279.8,970.1,.367,.767,.58],
    ['Amrapali',2276.8,967.7]]},
  359752695:{front:4,height:16.4,draw:shivshakti,doors:[
    ['Safari',2280.9,941.1,0,.138,.633],['Copper Chocs',2287.5,945.7,.234,.348,.633],
    ['American Tourister',2291,948,.348,.482,.528],['Infinity Shoes',2294.5,950.4,.482,.592,.633],
    ['Foto Flash Colour Lab',2297.6,952.5,.592,.702,.633],['VIP Lounge',2300.8,954.7,.702,.822,.633],
    ['Gupte Hospital Extension Clinic',2300.8,954.7,.645,.825,.537,.64],
    ['Shivshakti Complex',2291,948]]},
  359752681:{front:3,height:13.5,draw:sudarshan,doors:[['Sudarshan',2305,1004.7]]},
  359752691:{front:3,corner:[0,1,2,3,4,5],height:19.6,draw:coronet,doors:[
    ['Bata',2341.6,984.7,0,1,.716,1,2],['ICICI Bank',2350.6,993.9,0,1,.723,1,4],
    ['Maharashtra Natural Gas Limited',2345.3,989.8,0,1,.38,.585],['Pride Purple Coronet',2345.3,989.8,0,1,0,.38]]},
  359752680:{front:4,draw:arma,doors:[
    ['Adidas',2356.4,1065.8,0,.216,.664],['Puma Factory Outlet',2352.3,1060.3,.216,.341,.664],
    ["Levi's Outlet Store",2348.3,1054.9,.341,.513,.748],['Cantabil',2343.6,1048.5,.513,.739,.748],
    ['Shoexpress',2339.8,1043.3,.739,.913,.748],['Amar Arma Genesis',2348.3,1054.9]]},
  1096888969:{front:4,height:12.3,draw:sapphire,doors:[
    ['Axis Bank',2395.2,1061,0,.47,.63,1,3],['Mediclu',2395.2,1061,0,.62,.49,.63,3],
    ['Blissful Thai Spa',2407,1079,0,1,.371,.61],['Baner Cafe',2402,1075.4,0,.325,.647],
    ["Domino's · Sapphire Chambers",2410.6,1081.7,.325,1,.647],['Sapphire Chambers',2407,1079,0,1,0,.371]]},
  1480926585:{front:1,name:'Pancharatna Stores',height:14.3,draw:kundan,doors:[
    ['Pancharatna Stores',2394,1119.3,0,.148,.66],['Bharat Furnishing',2392,1115.9,.148,.285,.66],
    ['Kalash Medical and Stores',2390,1112.4,.285,.412,.66],['Poonam Super Market',2388,1109,.412,.54,.66],
    ['Meenari',2384.6,1103.2,.668,.779,.66],['Naadbramha Idli',2382.9,1100.5,.779,.888,.66],
    ['Log House',2382.2,1099.2,.888,1,.66]]},
  359777479:{name:'Seagull',front:5,height:19.6,draw:corner,doors:[
    ['Parag Variety',2417.8,1160.5,0,.377,.715],["Maaru's Bakers",2415.8,1159.8,.377,.742,.715],
    ['Priyam Novelties',2412.7,1158.9,.742,1,.715],['SkinEthics',2415.8,1159.8,0,1,.53,.669],
    ['Giridhar',2408.3,1150.3,.43,1,.723,1,7],['Seagull',2415.8,1159.8]]},
  1197656552:{front:2,draw:pavilion,doors:[['Farmaaish',2429.3,1169.4]]},
  359777613:{front:2,height:17.8,draw:plaza,doors:[
    ['Wadeshwar',2450.4,1193,0,1,.676],['Purushottam Plaza',2447.5,1192]]},
  359752630:{front:0,draw:zenith,doors:[['Mont Vert Zenith',2475.8,1171.5]]},
  1096888968:{front:1,draw:spectra,doors:[['Mont Vert Spectra',2522.2,1199.8]]},
  359752655:{front:3,height:13.9,draw:daulat,doors:[
    ['Saraswat Bank Baner Branch',2563.8,1213.2,0,.412,.638],['Daulat Complex',2570.9,1216.1]]},
  1203979548:{front:3,draw:aaiji,doors:[['Aaiji Capital',2575,1255.6]]}
};
