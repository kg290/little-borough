// Kalamkar Vasti to the Baner–Balewadi crossroads. The signs below use
// the outward-facing edge of each footprint, even on the curved corner.
function jagdamba(a,edge){
  const {r,sign,w,h,white,ink,m,display,wash}=a;
  r(0,0,w,h,'#8d948c');
  for(let j=0;j<3;j++){
    const y=7+j*h*.205;
    for(let x=0;x<(edge===1?2:3);x++){
      const u=w*(x+.14)/(edge===1?2:3),b=w*(edge===1?.264:.17);
      r(u-2,y-2,b+4,h*.116+4,white);r(u,y,b,h*.116,ink);
      r(u+3,y,b-6,h*.11,m.glass);
      for(let k=u+2;k<u+b;k+=4)r(k,y,1,h*.114,ink);
      r(u-2,y-2,b+4,3,m.iron);
      if(x===0&&j===0){
        r(u+3,y+4,5,h*.067,'#8d3e37');r(u+10,y+5,4,h*.048,'#e3d9bf');
      }
    }
    r(0,y+h*.15,w,4,white);wash(0,y+h*.15+4,w,6,'#111522a1','#14192300');
  }
  if(edge!==1)return;
  sign(4,h*.31,w*.46,h*.086,'#b4705e','Arkule Costumes');
  sign(0,h*.509,w,h*.112,'#b29c76','GURUGYAN   ACADEMY','#433829');
  r(0,h*.621,w,4,'#3f6f8c');
  for(let j=0;j<6;j++){
    const x=j*w/6;
    r(x,h*.64,w/6-1,h*.083,j%2?'#a24c3b':'#7e3e37');
    r(x+6,h*.657,11,7,'#d39f67');r(x+8,h*.66,7,1,white);
  }
  display(2,h*.80,w-4,h*.20,'goods');
  sign(2,h*.719,w*.85,h*.092,'#b62e1c','जगदंबा ट्रेडर्स','#fff4cb',.83);
  r(2,h*.80,w*.85,3,'#e6be45');
  for(const x of [2,15,w-34,w-21,w-13])for(let i=0;i<(x%4+1);i++){
    r(x,h-5-i*5,11,4,i%2?'#d5c3a2':'#eee4cf');r(x+2,h-6-i*5,7,2,'#c9bea9');
  }
}
function balaji(a,edge){
  const {r,w,h,white,sign,text,display,figure,cornice,ink,m}=a;
  if(edge!==0)return service(a);
  r(0,0,w,h,white);
  display(3,h*.58,w*.456,h*.42,'dress');
  display(w*.582,h*.58,w*.404,h*.42,'gold');
  r(w*.472,0,w*.104,h,'#45484b');
  r(w*.493,6,w*.066,20,m.iron);r(w*.51,10,w*.032,8,white);
  for(const y of [.3,.54,.79])r(w*.472,h*y,w*.104,3,ink);
  sign(w*.462,0,w*.125,8,white,'बालाजी कॉम्प्लेक्स','#843a2c',.83);
  // Fashion banner over two entrances and the central stair.
  r(0,0,w*.47,h*.176,'#dcd9ca');r(1,h*.18,w*.468,h*.277,'#496542');
  for(let j=0;j<5;j++){
    r(6+j*29,h*.176,2,h*.27,'#cdd0aa3f');
    r(4+j*29,h*.154,7,2,ink);
  }
  figure(17,h*.444,24,'#d2a443');figure(w*.403,h*.438,24,'#9c3435');
  text('GO COLORS!',w*.229,h*.298,w*.317,12);
  sign(0,h*.449,w*.47,h*.155,'#61645e','गो कलर्स!       GO COLORS!','#fff8e7',.76);
  r(w*.58,h*.126,w*.42,h*.29,'#8eaeb0');
  for(let j=0;j<6;j++)figure(w*(.625+j*.062),h*.421,16,j%2?'#e0ded5':'#586d77');
  sign(w*.58,2,w*.42,h*.211,white,'DERMABRIGHT','#275457',.67);
  sign(w*.58,h*.431,w*.42,h*.181,'#966f58','GIVA     जीवा','#f7e8d3',.79);
  cornice(h-3,2);
}
function service({r,w,h,m,ink,white,glass}){
  r(0,0,w,h,m.plaster);
  const n=Math.max(1,Math.round(h/53));
  for(let j=0;j<n;j++){
    const y=j*h/n;
    r(0,y,w,2,white);r(0,y+2,w,2,m.sill);
    if(w>26)glass(w*.16,y+7,w*.42,h/n*.34,Math.max(2,Math.floor(w/37)),1,m.sky,m.glass);
  }
  if(w>25)r(w*.75,h-29,w*.15,29,ink);
}
function corner(a,edge){
  const {r,w,h,white,display,sign,glass,ink,cornice}=a;
  if(edge!==0)return service(a);
  r(0,0,w,h,'#9c7056');glass(9,7,w-18,h*.38,9,2,'#798181','#343842');
  for(const x of [.06,.41,.81])r(w*x,0,4,h*.5,'#c39373');
  cornice(h*.445,4,'#966d55');
  display(6,h*.607,w*.418,h*.393,'goods');
  display(w*.466,h*.607,w*.248,h*.393,'food');
  display(w*.729,h*.607,w*.241,h*.393,'shut');
  sign(4,h*.502,w*.43,h*.125,'#657655','SAMEER CHICKEN CENTER',white);
  r(w*.45,h*.502,w*.28,h*.123,'#a23a2d');r(w*.73,h*.50,w*.25,h*.12,ink);
}
function limelight(a,edge){
  const {r,w,h,white,sign,cornice,display,text}=a;
  if(edge!==0)return service(a);
  r(0,0,w,h,'#8f8a82');
  display(3,h*.35,w-6,h*.58,'gold');
  r(5,h*.37,w*.32,h*.52,'#693347');
  r(w*.59,h*.40,w*.33,h*.46,'#982f46');
  text('Let’s Get',w*.50,h*.438,w*.28,7,white);
  text('BRILLIANT',w*.50,h*.528,w*.344,7,white);
  sign(0,h*.095,w*.65,h*.261,'#64213d','LIMELIGHT','#fff1d6',.56);
  sign(w*.65,h*.095,w*.35,h*.261,'#bb3436','लिमलाईट','#38182c',.43);
  for(let k=0;k<4;k++)r(4-k,h-9+k*2,w-8+2*k,1,k%2?white:'#55464a');
  cornice(0,4);
}
function sweets(a,edge){
  const {w,h,glass,r,sign,display,cornice,white,ink}=a;
  if(edge!==2)return service(a);
  r(0,0,w,h,'#72726f');
  const businesses=[
    [0,.26,'Vastrakala','#2f2a2b','Belgè','#262327','food'],
    [.26,.57,'SWEET PALACE','#e8dacb','स्वीट पॅलेस','#5d3729','goods'],
    [.57,.94,'Restaurant','#a84335','जर्सी हाउस','#ddd4be','food']
  ];
  for(const [l,f,name,c,label,bg,kind] of businesses){
    const x=w*l,t=(f-l)*w;
    glass(x,2,t-2,h*.46,Math.round(t/17),2,'#789399','#38464f');
    sign(x,h*.18,t-2,h*.178,c,name,l===.26?'#823e37':white,.74);
    display(x,h*.61,t-3,h*.39,kind);
    sign(x,h*.44,t-2,h*.213,bg,label,l===.57?'#8c4239':'#fff3d8',.75);
    if(l===.26)for(let q=x;q<x+t-6;q+=6)r(q,h*.435,3,4,'#b65042');
    r(x+t-3,0,3,h,ink);
  }
  cornice(0,3);
}
function retail(a,edge){
  if(edge!==0)return service(a);
  const {w,h,r,sign,display,glass,cornice,white}=a;
  const row=[
    [0,.2,'#9c3728','सुभेदार','#842d20','सुभेदार','food'],
    [.2,.44,'#888882','','#5d2838','Cake Circle','food'],
    [.44,.60,'#888882','','#cca039','THE MOMO WALA','shut'],
    [.60,.74,'#888882','','#283137','KING SHAWARMA','shut'],
    [.74,1,'#913f36','','#cbc6b8','SCINTILLATE','glass']
  ];
  for(const [l,e,color,name,bg,shop,kind] of row){
    const x=l*w,q=(e-l)*w;
    r(x,0,q,h,color);glass(x+3,4,q-6,h*.4,3,1,'#8d9e9e','#39414a');
    if(name)sign(x,1,q,h*.269,color,name,white,.81);
    display(x+2,h*.573,q-4,h*.427,kind);
    sign(x,h*.429,q-1,h*.163,bg,shop,l===.44?'#32272b':white,.72);
  }
  sign(.2*w,2,w*.54,10,'#d2cfc5','सिंटिलेट युनिसेक्स सलोन','#342c2b',.86);
  cornice(h-2,2);
}
function food(a,edge){
  const {w,h,r,text,sign,display,white,ink,shutter}=a;
  if(edge!==0){shutter(2,4,w-4,h-4,'#797774');return;}
  r(0,0,w,h,'#a5957d');
  const segments=[
    [0,.142,'#5d473c','',false],[.142,.39,'#17613e','राजू वडेवाले',true],
    [.39,.548,'#747e7f','',false],[.548,.774,'#d27f2b','ठेचा वडापाव',true],
    [.774,1,'#bbbd4a','पूजा सुपर मार्ट',false]
  ];
  for(const [l,u,c,word,snack] of segments){
    const x=l*w,t=(u-l)*w;
    display(x+3,h*.43,t-6,h*.57,l>.77?'goods':'food');
    sign(x,2,t-1,h*.41,c,word,l===.142?'#ffc642':l>.54?'#832d1d':white,.685);
    if(snack){
      r(x+1,h*.445,9,h*.555,c);r(x+t-11,h*.445,9,h*.555,c);
      for(const z of [x+5,x+t-6]){
        r(z-3,h*.61,7,7,'#cf8737');r(z-2,h*.62,5,2,'#ffe4ae');
        r(z-2,h*.61+4,5,2,'#8d4535');
      }
    }
    if(l===.39){r(x+4,h*.74,t-8,h*.26,'#3c5d78');r(x+1,h*.16,t-2,h*.2,'#627584');}
    r(x,0,2,h,ink);
  }
  text('RAJU WADEWALE',w*.26,h*.48,w*.16,6,'#f7d592');
}
function solitaire(a,edge){
  const {w,h,r,glass,white,cornice,display,text,sign,poly}=a;
  const floor=h*.641;
  // Blue mirror over a deep recessed terrace. The dark neighbour opposite
  // occupies the left half of the reflection on the short Baner Road face.
  glass(0,0,w,floor,edge===1?10:Math.max(4,Math.round(w/35)),24,'#a9c4d7','#90a7b8');
  if(edge===1){
    poly('#13253ed1',.112*w,h*.357,w*.627,h*.331,w*.63,floor,w*.112,floor);
    for(let x=w*.112;x<w*.63;x+=w*.049)r(x,h*.353,1,h*.29,'#e4eff328');
    for(let y=floor;y>h*.36;y-=floor/24)a.line(.112*w,y,w*.626,y-6,'#8193aa43',1.3);
    r(.35*w,h*.338,11,3,'#455164');
  }
  r(0,floor,w,h*.076,'#151d29');
  for(let i=0;i<6;i++)r(w*(.055+i*.18),floor,w*.034,h*.076,'#594f45');
  r(0,h*.704,w,h*.296,'#6c6558');cornice(h*.703,4,'#716d60');
  glass(w*.151,h*.756,w*.805,h*.073,Math.max(4,Math.floor(w/25)),1,'#788994','#273445');
  if(edge===1){
    sign(w*.151,h*.817,w*.774,h*.062,'#b69f7a','तनिष्क                TANISHQ','#fff2d9',.62);
    for(let i=0;i<3;i++){
      const x=w*(.26+i*.187),y=h*.878;
      a.wash(x,y,w*.186,h*.122,'#273456',['#b94f58','#546c95','#918e67'][i]);
      if(i===0)portrait(a,x+w*.136,h,h*.093,'#bb725a');
      portrait(a,x+w*(i===0?.059:.098),h,h*.118,['#d54738','#23617a','#753770'][i]);
    }
    text('SOLITAIRE BUSINESS HUB',w*.103,h*.973,w*.191,6,white);
  }else if(edge===2){
    for(const [l,u,name,bg] of [[0,.21,'TANISHQ','#a08c68'],[.21,.493,'TONIQUE','#293536'],[.493,.724,'U.S. POLO ASSN.','#263749'],[.724,1,'THE SOULED STORE','#a7392e']]){
      display(w*l+2,h*.86,(u-l)*w-4,h*.14,l===0?'gold':'dress');
      sign(w*l,h*.821,(u-l)*w-2,h*.056,bg,name);
    }
  }else display(8,h*.86,w-16,h*.14);
}
function portrait({r,poly,line},x,y,size,dress){
  const u=size/18;
  const box=(a,b,w,h,c)=>r(x+u*a,y-u*b,w*u,h*u,c);
  const hair='#2b1d2a',skin='#c88a6a';
  box(-3,16,6,10,hair);box(-4,14,8,9,hair);box(3,11,2,9,'#41283a');
  box(-2.4,14,4.5,5,skin);box(-1.6,15,2.5,7,'#df9974');
  box(-2,12,.7,.5,hair);box(.6,12,.7,.5,hair);box(-1.1,10.3,1.3,.5,'#963d3b');
  box(-1.5,9,3,3,skin);box(-4,7,8,7,dress);box(-6,6,12,6,dress);box(-3.2,7,6.4,3,skin);
  poly('#f4ba58',x+4*u,y-7*u,x+6*u,y-6*u,x-2*u,y,x-4*u,y);
  for(const k of [-1,1]){
    box(k*2.7,11,.56,2.3,'#efbc53');
    line(x+k*3*u,y-7*u,x,y-3.5*u,'#ffda82',1.5);
    line(x+k*3*u,y-6*u,x,y-2.5*u,'#f4b646',1.35);
  }
  box(-.65,3,1.3,1.5,'#fff4be');
}
const abzRow=[
  [0,.136,'PUMA','#b23131'],[.136,.267,'JADEBLUE','#243e53'],[.267,.384,'स्निच   #SNITCH','#635d57'],
  [.384,.626,'PANTALOONS     पँटालून्स','#2f9aaa'],[.626,.774,'Reliance digital','#bf493b'],
  [.774,.89,'SKECHERS','#21374e'],[.89,1,'zudio','#202228']
];
function abz(a,edge){
  const {w,h,r,glass,poly,display,white,night,sign,cornice,text}=a;
  const shop=h*.8,columns=Math.max(3,Math.round(w/21));
  glass(0,0,w,shop,columns,27,edge===4?'#8facbf':'#687f9f','#344e67',true);
  // Red and graphite harlequin corner, continuing around the north return.
  if(edge===4||edge===0){
    const sw=Math.min(.31*w,h*.157),x=edge===4?w-sw:0,base=shop-h*.316;
    r(x,base,sw,h*.316,'#633d38');
    for(let i=0;i<4;i++)for(let j=0;j<8;j++){
      const u=x+i*sw/4,y=base+h*j*.0395;
      poly(['#402e31','#232b32','#673f36','#2f3036'][(i+j*3)%4],u,y+h*.01975,u+sw/8,y,u+sw/4,y+h*.01975,u+sw/8,y+h*.0395);
      poly((i+j)%3?'#814239':'#4b3031',u,y,u+sw/8,y,u,y+h*.01975);
    }
    text('ABZ',x+sw*.4,base+h*.046,sw*.68,sw*.38,night?'#ffe6b5':'#dcccba',false);
  }
  r(0,shop,w,h-shop,'#938574');
  cornice(shop,5,'#ac9e87');
  const n=Math.max(1,Math.round(w/83));
  for(let i=0;i<n;i++){
    const x=i*w/n,t=w/n;
    const fashion=edge===4&&i/n>.25&&i/n<.61;
    if(fashion){
      a.wash(x+4,h*.852,t-6,h*.066,night?'#c8a578':'#949994',night?'#f4cf9a':'#c6c3b8');
      r(x+t*.235,h*.866,t*.58,h*.039,['#939b98','#947b80','#897167'][i%3]);
      for(let j=0;j<3;j++)a.figure(x+t*(.33+j*.16),h*.906,h*.038,['#35475c','#835751','#c49276'][(j+i)%3]);
      for(let j=1;j<4;j++)r(x+t*j/4,h*.852,1,h*.069,'#2c333750');
    }else{
      display(x+5,h*.852,t-8,h*.068,i%2?'dress':'glass');
    }
    display(x+5,h*.927,t-8,h*.073,i%4?'glass':'dress');
    if(fashion&&i%4===0){
      r(x+6,h*.939,t-10,h*.051,'#185257');text('P',x+t*.5,h*.965,t*.6,h*.033,white,false);
    }
    r(x,h*.848,6,h*.152,'#ad9c87');r(x+2,h*.848,2,h*.152,'#6d655b');
    r(x,h*.919,t,6,'#aa9e8e');r(x,h*.926,t,2,'#54473b');
  }
  if(edge===4){
    for(const [l,u,name,bg] of abzRow)sign(w*l+3,h*.811,w*(u-l)-6,h*.033,bg,name,white,.664);
    for(let x=w*.78;x<w*.885;x+=4)r(x,h*.812,1,h*.029,'#cedffd45');
    text('SKECHERS',w*.833,h*.904,w*.084,h*.018,white);
  }
  if(edge===0){
    sign(5,h*.808,w-10,h*.039,'#2f3538','AMAR    BUSINESS   ZONE                 zudio',white,.61);
    for(let i=0;i<3;i++)r(0,h*(.851+i*.05),w,2,'#948573');
  }
}
function bene(a,edge){
  const {w,h,g,m,r,glass,sign,white,text,display,cornice}=a;
  const side=edge===4;
  if(edge<0||edge>4)return service(a);
  // Project one continuous name band over four short edges of the round bay.
  const slices=[0,4.4,7.66,10.91,14.26];
  const k=side?1:w/(slices[edge+1]-slices[edge]),span=side?w:slices[4]*k;
  g.save();
  if(!side)g.translate(-slices[edge]*k,0);
  glass(0,0,span,h,side?16:10,16,'#758eae','#21426a',true);
  for(let i=1;i<=6;i++)r(0,h*.133*i,span,3,'#1d2f45');
  if(!side){
    sign(0,h*.034,span,h*.069,'#c1bba9','SK BUSINESS PARK','#682f30',.64);
    text('STEP AHEAD',span*.5,h*.171,span*.85,15,white);
    text('bluelotus spa',span*.5,h*.296,span*.78,19,'#dcc155');
    text('RITA TEWARI',span*.5,h*.402,span*.95,13,white);
    text('MEMORIAL HEALTH CENTRE',span*.5,h*.443,span*.91,12,white);
    sign(0,h*.528,span,h*.12,'#c1c5c8','benecare  IVF','#313f56',.57);
    text('benecare',span*.51,h*.72,span*.89,26,white);
    display(3,h*.835,span-6,h*.165);
    sign(1,h*.786,span-2,h*.075,'#303a64','wakefit',white,.76);
  }else{
    r(w*.61,h*.005,w*.12,h*.995,'#8d9293');
    for(let x=w*.614;x<w*.73;x+=4)r(x,3,1,h-3,'#424b54');
    display(0,h*.856,w*.61,h*.144);
    sign(w*.72,h*.54,w*.28,h*.114,'#d1d0c6','benecare','#2d465c',.46);
    sign(w*.72,h*.731,w*.28,h*.058,'#285b47','METROPOLIS',white);
    display(w*.72,h*.797,w*.28,h*.203);
  }
  g.restore();
  cornice(1,3);
}
function jewellery(a,edge){
  const {w,h,r,sign,display,text,white,gold}=a;
  if(edge!==3)return service(a);
  r(0,0,w,h,white);
  for(let i=0;i<w;i+=17)r(i,0,1,h,'#51494940');
  text('Vasukamal',w*.49,h*.056,w*.41,10,'#89392e');
  sign(1,h*.106,w-2,h*.14,'#d2d1c8','CLEAR SKIN    •    HAIR MD','#453737',.59);
  sign(2,h*.272,w-4,h*.178,'#aa3031','होमलेन   HomeLane','#fff7e5',.59);
  sign(7,h*.49,w-14,h*.236,'#712934','कल्याण        KALYAN',white,.506);
  r(w*.463,h*.555,w*.059,h*.093,gold);
  text('JEWELLERS',w*.738,h*.669,w*.314,6,white);
  display(16,h*.75,w-32,h*.235,'gold');
  for(let j=1;j<5;j++)r(4,h-2*j,w-8,1,'#706454');
}

function icon(a,edge){
  const {r,w,h,g,glass,sign,white,display,ink}=a;
  if(edge>3||edge<0)return service(a);
  const join=[0,3.5,10.55,13.65,19],k=w/(join[edge+1]-join[edge]),W=19*k;
  g.save();g.translate(-join[edge]*k,0);
  r(0,0,W,h,white);
  glass(W*.096,4,W*.808,h*.27,9,2,'#849baf','#465b68');
  r(W*.125,h*.33,W*.74,h*.396,'#704239');
  sign(W*.131,h*.33,W*.735,h*.105,'#493d38','ICON BUSINESS SPACES');
  glass(W*.144,h*.442,W*.698,h*.196,7,1,'#857c78','#4e4c44');
  r(W*.135,h*.634,W*.726,h*.112,'#57382c');
  for(let i=0;i<16;i++)r(W*(.18+i*.042),h*.675,3,h*.029,'#baa284');
  display(W*.097,h*.818,W*.806,h*.182,'gold');
  sign(W*.093,h*.762,W*.815,h*.073,'#164844','SOLITARIO');
  for(const x of [.045,.92]){
    r(W*x,h*.41,7,h*.35,ink);
    for(let i=0;i<6;i++)r(W*x,h*(.41+i*.056),7,1,white);
  }
  g.restore();
}

// Each entry fixes the sign, the slice to select and the doorstep to walk to.
// Coordinates below are in metres. Fractions run left to right, top to bottom.
export const kalamkar={
  1013303887:{name:'Jagdamba Traders',height:13.9,front:1,draw:jagdamba,doors:[
    ['Jagdamba Traders',386,182.2,0,1,.63],['Gurugyan Academy',391.4,182.5,0,1,.46,.63],['Arkule Costumes',391.4,182.5,0,1,.235,.46]]},
  1013303888:{name:'Balaji Complex',height:8.7,front:0,draw:balaji,doors:[
    ['Go Colors',403.6,185.7,0,.47,.12],['GIVA',415.4,186.7,.58,1,.43],['DermaBright',410,186.3,.58,1,0,.43],
    ['Balaji Complex',410,186.3,.47,.58]]},
  359567461:{name:'Sameer Chicken Center',front:0,draw:corner,doors:[['Sameer Chicken Center',432,192.4,0,.45,.49]]},
  359567707:{name:'Saykar Complex',front:0,draw:limelight,doors:[['Limelight',462.4,195.2,0,1,.095],['Saykar Complex',466.5,195.7,0,1,0,.095]]},
  359682943:{name:'Sweet Palace',front:2,height:8.4,draw:sweets,doors:[
    ['Vastrakala',402,217.8,0,.26,0,.437],['Belgè',401,217.7,0,.26,.437],['Sweet Palace',392,217,.26,.57]]},
  // Two narrow gaps between the main and service roads have no OSM outlines.
  [-418]:{name:'Cake Circle',front:0,height:7.25,draw:retail,poly:[[441,219.8],[409,217],[409,224.6],[441,225.1]],doors:[
    ['Subhedar Biryani',437.4,218.1,0,.20],['Cake Circle',431,217.2,.20,.44,.43],['The Momo Wala',424,216.6,.44,.60,.43],
    ['King Shawarma',419.6,216.2,.6,.74,.43],['Scintillate Unisex Salon',414,215.7,.74,1]]},
  [-462]:{name:'Raju Wadewale',front:0,height:4.45,draw:food,poly:[[472.6,224.2],[443,219.9],[443,225.2],[472.6,226]],doors:[
    ['Raju Wadewale',464,221.6,.142,.39],['Thecha Vadapav',453.1,219.9,.548,.774],['Pooja Super Mart',446.5,219,.774,1]]},
  1389631792:{name:'Solitaire Business Hub 2',front:1,height:36,draw:solitaire,doors:[
    ['Tanishq',505,198.2,.151,.925,.815],['Tonique',520.1,179,.21,.493,.77,1,2],['U.S. Polo Assn.',520.4,159,.493,.724,.77,1,2],
    ['The Souled Store',520.5,141,.724,1,.77,1,2],['Solitaire Business Hub 2',490,198.2,0,1,0,.815]]},
  1016934080:{name:'Amar Business Zone',front:4,draw:abz,doors:[
    ['Puma Outlet',497,366,0,.136,.79],['JadeBlue',497,351,.136,.267,.79],['Snitch',497,335,.267,.384,.79],
    ['Pantaloons',497,317,.384,.626,.79],['Reliance Digital',497,296,.626,.774,.79],
    ['Skechers',497,281,.774,.89,.79],['Zudio',497,269,.89,1,.79]]},
  1019511316:{name:'SK Business Park',front:2,corner:[0,1,2,3],draw:bene,doors:[
    ['Wakefit',539,246,0,1,.78],['Benecare IVF',538.7,247.7,0,1,.48,.78],
    ['Golwilkar Metropolis',536.6,275,.72,1,.69,1,4],['Benecare Superspeciality Hospital',536.7,264,0,1,0,.69,4],
    ['SK Business Park',541,244.5,0,1,0,.48]]},
  359931846:{name:'Icon Business Spaces',front:1,corner:[0,1,2,3],height:18.3,draw:icon,doors:[
    ['Solitario',589.5,205,0,1,.75],['Icon Business Spaces',592.2,205.2,0,1,0,.75]]},
  652054919:{name:'Vasukamal',front:3,draw:jewellery,doors:[
    ['Kalyan Jewellers',572,250.1,0,1,.46],['HomeLane',568.3,249.8,0,1,.26,.46],['Clear Skin',568.4,249.8,0,1,.07,.26],
    ['Vasukamal',574,250.3,0,1,0,.07]]}
};
