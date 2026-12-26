// Deterministic facade art for the two business campuses and their neighbours.
// Wall coordinates run left to right as viewed from outside each footprint.
const street='Balewadi High Street';
const park='Panchshil Business Park West';

// White interlocking rings on the parking decks. A smaller version of the
// pattern also runs below the shop signs across the road at Park Grandeur.
function lattice({r,line,white,night},x,y,w,h,rows){
  r(x,y,w,h,night?'#30323b':'#777568');
  const dy=h/rows,cols=Math.max(1,Math.round(w/dy)),dx=w/cols,t=Math.max(1,dy*.09);
  for(let i=0;i<=cols;i++)r(x+dx*i,y,1,h,'#21293385');
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const u=x+dx*i,v=y+dy*j;
    for(const k of [0,1]){
      const a=v+k*dy,b=v+(1-k)*dy;
      line(u,v+dy*.5,u+dx*.28,a,white,t);
      line(u+dx*.28,a,u+dx*.72,a,white,t);
      line(u+dx*.72,a,u+dx,v+dy*.5,white,t);
      line(u+dx*.28,a,u+dx*.72,b,'#dddacd',t*.81);
    }
  }
  r(x,y,w,1,white);r(x,y+h-1,w,1,white);
}

function tower(a,x,w,h,levels,scale){
  const {glass,r,night,random,wash}=a;
  const cols=Math.max(1,Math.round(w/(scale*1.45))),cell=w/cols;
  function windows(y,height,n){
    glass(x,y,w,height,cols,n,'#a0b6bf','#426574');
    for(let i=0;i<cols;i++){
      const col=x+i*cell;
      const tint=['#19293673','#14334f2e','#2196982a','#e4e7d52e','#d5e3e110'][Math.floor(random()*5)];
      r(col,y,cell,height,tint);
      if(i%3===0)r(col,y,1.4,height,'#142a38c4');
      for(let j=0;j<n;j++){
        const top=y+height*j/n;
        r(col,top,cell,height/n*.28,random()<.5?'#23314155':'#bcc8bd23');
        r(col,top+height/n*.28,cell,1,'#192e4370');
        if(random()<.12)r(col+1,top+height/n*.45,cell-2,height/n*.17,'#09223585');
      }
    }
  }
  const start=.284*h,gap=.156*h;
  windows(0,start,Math.ceil(levels*.3));
  windows(start+gap,h-start-gap,Math.max(2,Math.round(levels*.6)));
  // An open, deeply shaded terrace separates the two blocks of blue glass.
  wash(x,start,w,gap,'#12181c','#252f34');
  r(x,start-1,w,2,'#b2b4ab');r(x,start+2,w,2,'#414442');
  const count=Math.max(1,Math.round(w/(scale*7.8))),stride=w/count;
  for(let j=0;j<count;j++){
    const u=x+stride*j+stride*.14,t=Math.min(.79*scale,stride*.13);
    r(u,start+2,t,gap-4,'#64676a');
    r(u+t*.12,start+2,t*.53,gap-4,night?'#797e80':'#b1b4ad');
    r(u+t*.2,start+3,1,gap-6,'#f5f3da');
    for(let k=1;k<=2;k++)r(x+stride*(j+k*.34),start+gap*.19,2,1,night?'#ffda90':'#ada892');
    r(u+stride*.22,start+gap*.53,stride*.54,gap*.38,'#080f1755');
  }
  r(x,start+gap-2,w,2,'#dad8c7');r(x,start+gap,w,scale*.42,'#12202c');
}

// The high eastern wing reflects the three Park Grandeur apartment blocks.
// Break the reflection at each panel seam instead of drawing a second skyline.
function mirroredWing(a,b){
  const {w,h,glass,r,random,wash,night}=a,m=h/b.height;
  const n=Math.max(3,Math.round(w/(m*1.46))),step=w/n,base=h-9.4*m;
  glass(0,0,w,base,n,12,'#86a6c1','#93a0a3');
  for(let j=0;j<n;j++){
    const x=j*step;
    for(let i=0;i<24;i++){
      const y=i*base/24;
      r(x,y,step,base/24,random()<.19?'#0f284555':random()<.47?'#eee6d01a':'#0d406620');
    }
    const u=(j+.5)/n,arch=Math.floor(u*3),z=u*3-arch;
    if(z>.13&&z<.88){
      const height=(8+3.2*arch)*m*(z<.5?.87:1)+random()*m;
      const edge=z<.23||z>.79;
      r(x+1,base-height,step-1,height,night?'#08182a78':edge?'#c2c1b87e':'#17222cb3');
      const shift=random()*m*.6;
      for(let k=shift;k<height;k+=m*1.6){
        const y=base-k,dx=Math.sin(j*.9+k*.04)*.2*step;
        a.line(x,y,x+step,y+dx*.73,'#e7ddba85',.19*m);
        r(x+step*.44+dx,y,.21*m,m*1.57,'#dbd8c899');
        if(edge)r(x,y,m*.5,m*1.69,'#f5dcbd99');
        if(night&&random()<.32)r(x+2,y,step*.38,.4*m,'#ffe3a05a');
      }
    }
    r(x,0,1,base,'#212b3977');
  }
  wash(0,base,w,h-base,'#12151c','#303437');
  for(let x=0;x<w;x+=m*6.4){
    r(x,base,m*1.1,h-base,'#353636');
    r(x+m*.14,base,m*.47,h-base,'#565653');
    r(x+m*2,base+m*.67,m*.31,2,night?'#ffdd8a':'#b0a077');
    glass(x+1.1*m,base+5.1*m,5.3*m,4.3*m,4,1,'#293c43','#151c23');
  }
  a.cornice(base+4*m,m,'#393a39');
}

function campus(a,edge,b){
  const {w,h,r,white,night,glass,text,display,cornice}=a;
  const m=h/b.height,siemens=b.id===549525699,west=b.id===1013273698;
  if(west&&(edge===11||edge===12)){mirroredWing(a,b);return;}
  const deck=h-Math.min(h*.32,8.4*m),lobby=h-4.5*m;
  tower(a,0,w,deck,Math.round(deck/(3.1*m)),m);
  if(west&&(edge===4||edge===13)){
    const x=w*(edge===4?.57:.45);
    r(x,0,m*3,deck,'#15263584');
    r(x,0,m*.28,deck,'#1a2932');r(x+m*3,0,2,deck,'#d1dded9c');
  }
  glass(0,lobby,w,h-lobby,Math.max(2,Math.round(w/(1.65*m))),1,'#30434a','#252b2d');
  for(let x=0;x<w;x+=7.6*m){
    r(x,lobby,m*.53,h-lobby,'#666461');r(x,lobby,m*.24,h-lobby,'#adaca1');
    r(x+m*1.5,lobby+m,4*m,1.4,night?'#ffdb91':'#af9f73');
  }
  const bare=west&&edge===13;
  if(bare){
    glass(0,deck,w,lobby-deck,Math.max(1,Math.round(w/(1.45*m))),1,'#7198a5','#32404c');
    cornice(lobby,m*.22,'#6a777c');
  }else{
    lattice(a,0,deck,w,lobby-deck,Math.max(2,Math.round((lobby-deck)/m*1.28)));
    cornice(lobby,m*.14);
  }
  if(siemens&&edge===1){
    text('SIEMENS',w*.81,deck*.186,w*.32,2.43*m,'#162733');
    text('SIEMENS',w*.81-1,deck*.178,w*.32,2.43*m,night?'#6cf0de':'#39aaa6');
    display(w*.35,lobby+.33*m,w*.3,h-lobby-.33*m);
  }
  if(!west)return;
  if(edge===9){
    r(w*.63,deck*.52,w*.278,2.88*m,'#dbdfd962');
    text('BOSCH',w*.768,deck*.52+1.42*m,w*.23,2.19*m,'#d93c32');
  }
  if(edge===4||edge===9||edge===7){
    for(const [name,,,l,f,,,i=4] of businessDoors){
      if(i!==edge||!businessBoards[name])continue;
      const u=w*l,col=(f-l)*w;
      const [sign,bg,fg]=businessBoards[name];
      const y=lobby+m*1.34;
      glass(u+2,y,col-4,h-y,Math.max(1,Math.round(col/(1.68*m))),1,'#383e39','#181f22');
      for(let j=0;j<col-2*m;j+=m*2.22){
        const left=u+j+m*.66;
        r(left,y,m*.04,m*.58,'#2d231e');
        r(left-m*.14,y+.51*m,m*.3,m*.15,night?'#ffe299':'#b79464');
        r(left-m*.43,h-m*1.27,m*.99,m*.72,'#99694979');
        r(left-m*.52,h-m*1.29,m*1.36,.11*m,'#dfbe8f');
      }
      if(night)a.wash(u,y,col,1.87*m,'#ffbc534d','#c4732710');
      display(u+.68*col,y,m*1.95,h-y);
      a.sign(u+2,lobby+.24*m,col-4,1.25*m,bg,sign,fg||white,.67);
      if(name==='Taco Bell'||name==='Tea Post'){
        const x=u+col*.175;
        a.poly(name==='Taco Bell'?'#ba5185':'#ddc992',x,lobby+.28*m,x+.61*m,lobby+.8*m,x,lobby+1.36*m,x-.62*m,lobby+.8*m);
      }
    }
  }
}

const businessBoards={
  'Burger King':['BURGER KING','#883f2e','#ffde90'],
  "L'Apicio":["L'APICIO",'#644331'],
  'Toscano':['TOSCANO','#205737','#efc95f'],
  'Taco Bell':['TACO BELL','#242027'],
  'Tea Post':['tea post','#29292e'],
  'PizzaExpress':['PizzaExpress','#182e2e'],
  'Yakii':['YAKII','#69352a'],
  'Bharat Bhavan':['भारत भवन','#355942','#d6bb6d']
};
// One map polygon wraps the three office wings, so split the retail return at
// the actual bevel. The upper floors continue to pick the main campus.
const businessDoors=[
  ['Burger King',184,-511,.238,.372,.894],
  ["L'Apicio",197.8,-511.2,.372,.493,.894],
  ['Toscano',211,-511.4,.493,.641,.894],
  ['Taco Bell',227.4,-511.8,.641,.788,.894],
  ['Tea Post',241,-512,.788,.894,.894],
  ['PizzaExpress',270.8,-521.6,0,1,.894,1,7],
  ['Yakii',273.5,-541,.028,.242,.894,1,9],
  ['Bharat Bhavan',272.8,-556.8,.242,.44,.894,1,9],
  ['BOSCH (BGSW)',271.3,-586,.6,.94,.24,.68,9],
  [park,158,-510,0,1,0,.894]
];

function police(a,edge){
  const {w,h,r,white,glass,text,ink,sign}=a;
  r(0,0,w,h,'#a89f8b');
  glass(0,h*.452,w,h*.28,10,1,'#776b54','#564f48');
  for(let i=0;i<24;i++)r(i*w/24,h*.46,w/36,h*.263,i%3?'#ae957977':'#e1c79b8f');
  r(0,h*.42,w,h*.033,'#6a655c');r(0,h*.73,w,h*.27,ink);
  r(0,h*.731,w,2,'#82807a');
  for(let j=0;j<4;j++)for(let i=0;i<8;i++)r((i+j%2*.5)*w/8,h*(.74+j*.065),1,h*.065,'#969083');
  if(edge!==2)return;
  r(w*.336,h*.445,w*.353,h*.555,'#12171a');
  r(w*.36,h*.56,w*.16,h*.44,'#273139');r(w*.525,h*.56,w*.142,h*.44,'#232727');
  r(w*.324,0,w*.375,h*.447,'#928978');
  r(w*.294,h*.395,w*.437,h*.065,'#4b453d');
  r(w*.3,h*.459,w*.427,2,'#736d60');
  r(w*.3,0,w*.42,3,'#574d40');r(w*.3,3,w*.42,2,white);
  sign(w*.18,h*.085,w*.66,h*.278,'#1d3870','');
  text('बाणेर पोलीस स्टेशन',w*.51,h*.17,w*.53,h*.097,white);
  text('BANER POLICE STATION',w*.51,h*.276,w*.51,h*.065,white);
  for(const x of [.213,.81])a.poly(white,w*(x-.016),h*.15,w*(x+.016),h*.15,w*(x+.016),h*.22,w*x,h*.255,w*(x-.016),h*.22);
}

// One low retail podium in front of C1, C2 and C3. Fractions follow the
// west wall north to south. Recessed, unsigned units have no invented tenant.
const shops=[
  [0,.066,'Lenskart Balewadi','lenskart','#222321','#fff7db'],
  [.066,.19,'Hippie @ Heart','Hippie @ Heart','#edd59b','#312f38'],
  [.19,.252], [.252,.305],
  [.305,.448,'Tales and Spirits','TALES & SPIRITS','#eeeeea','#403a2f'],
  [.448,.51,'Subway Balewadi','SUBWAY','#eee6d5','#339454'],
  [.51,.578,'Lakmé Salon Balewadi','LAKMÉ SALON','#222326','#fff1dc'],
  [.578,.679,'Hidden Place','', '#a39c89'],
  [.679,.723,'Habibs Balewadi','HABIBS','#242120','#e8755b'],
  [.723,.777,'MyFroyoLand','my froyo land','#ffd9d7','#b33665'],
  [.777,.854,'ICICI Bank Park Grandeur','ICICI Bank','#b32d1d','#fff3d8'],
  [.854,.984,'Independence Brewing Co.','IBC','#231f20','#e7a464']
];

function arcade(a,edge){
  const {w,h,white,ink,r,text,wash,line,night,random}=a;
  wash(0,0,w,h,'#a39f92','#585449');
  a.cornice(0,h*.041,'#d1c8b6');
  if(edge!==3){
    if(edge===0||edge===2){
      r(0,h*.07,w,h*.55,'#3a3936');
      text('PARK',w*.5,h*.23,w*.44,h*.121,white);
      text('GRANDEUR',w*.5,h*.4,w*.78,h*.15,white);
      r(0,h*.586,w,h*.033,'#d9c5a1');
      a.display(0,h*.63,w,h*.37);
    }else for(let i=0;i<12;i++)a.shutter(w*i/12+2,h*.47,w/12-4,h*.53,'#928a7b');
    return;
  }
  for(const [l,f,tenant,word,bg,fg] of shops){
    const x=w*l,width=(f-l)*w,t=Math.max(1,h*.023),bay=width-2*t;
    r(x,0,t,h,'#c4b99f');r(x+t,0,1,h,'#433f35');
    lattice(a,x+t,h*.256,bay,h*.204,4);
    r(x+t,h*.46,bay,h*.063,ink);
    if(tenant&&word){
      r(x+t,h*.066,bay,h*.194,bg);
      if(l===0){
        text('लेन्सकार्ट',x+width*.5,h*.119,bay*.76,h*.08,white);
      }else if(l===.066){
        for(let u=0;u<bay-1;u+=h*.042)r(x+t+u,h*.066,h*.035,h*.194,
          ['#ea929f','#f6cf79','#a0d9cb','#96b9d0','#e2c1c5'][Math.floor(random()*5)]);
      }
      if(l===.305||l===.854){
        for(let i=1;i<3;i++)r(x+width*i/3,h*.048,t,h*.412,'#8c8776');
        for(const i of [.151,.849]){
          const u=x+width*i;
          r(u-.049*h,h*.116,h*.098,h*.094,l===.854?'#a0442e':'#d5b576');
          r(u-.032*h,h*.119,h*.064,h*.084,fg);
          r(u-.013*h,h*.148,h*.026,h*.037,ink);
        }
      }
      text(word,x+width*.5,h*(l===0?.213:.165),bay*(l===.305?.33:l===.854?.28:.91),h*(l===.723||l===0?.062:.101),fg);
    }else if(l===.578){
      // Paired English and Marathi signs on the two roundels.
      for(const i of [.27,.73]){
        const u=x+width*i;
        r(u-h*.067,h*.099,h*.134,h*.117,'#36538b');
        r(u-h*.047,h*.074,h*.094,h*.05,'#d45451');
        text(i<.5?'Hidden':'हिडन',u,h*.13,h*.114,h*.044,white);
        text(i<.5?'Place':'प्लेस',u,h*.17,h*.114,h*.044,white);
        r(u-h*.02,h*.19,h*.069,h*.026,'#edd471');
      }
    }else r(x+t,h*.07,bay,h*.175,l===.19?'#bdab94':'#836249');
    const style=l===.19?'shut':l===.578?'goods':l===.066||l===.448||l===.723||l===.854?'food':'glass';
    a.display(x+t,h*.5,bay,h*.5,style);
    if(tenant&&night)wash(x+t,h*.48,bay,h*.4,'#ffbf6549','#c46b2600');
    if(l===.305||l===.066){
      // Curved turquoise entrance sunk into a vine wall.
      const u=x+width*.5,rad=h*.127;
      r(x+t,h*.489,bay,h*.477,l===.305?'#35452c':'#97654c');
      for(let i=0;i<width*h/18;i++){
        const v=random()*.415;
        if(l===.066&&v>.134)continue;
        r(x+t+(bay-3)*random(),h*(.5+v),1+random()*3,2,random()>.5?'#5b783f':'#1d3a27');
      }
      for(let i=-rad;i<=rad;i++){
        const top=h*.626-Math.sqrt(Math.max(0,rad*rad-i*i));
        r(u+i,top,1.2,h-top,'#58b6ad');
        if(Math.abs(i)<rad*.84)r(u+i,top+3,1.2,h-top-3,night?'#814422':'#241b19');
      }
      r(u-rad*.48,h*.611,rad*.08,h*.39,'#684333');
      r(u+rad*.56,h*.611,rad*.08,h*.39,'#684333');
      r(u-rad*.48,h*.611,rad*1.04,2,'#815238');
      if(night)wash(u-rad*.43,h*.62,rad,h*.37,'#ffdc8fbb','#803d1f1a');
      for(let i=0;i<width;i+=2){
        if(Math.abs(i-width/2)<rad)continue;
        const top=h*(.899+.029*Math.sin(i*.12));
        r(x+i,top,2,h-top,white);r(x+i,top,2,2,'#47a29f');
      }
    }else if(l>=.448){
      for(let i=0;i<bay;i+=3)r(x+t+i,h*.489,3,h*.078,i%2?'#bd9b6f':'#d6b98a');
      r(x+t,h*.567,bay,2,'#332e25');
      wash(x+t,h*.575,bay,h*.13,'#12141c9a','#15151c00');
    }
  }
}

function apartments(a,i,b){
  const {w,h,r,ink,white,night,random}=a;
  const m=h/b.height;
  r(0,0,w,h,white);
  if(w<2.7*m||[1,15,30,45].includes(i)){
    r(w*.53,0,w*.127,h,night?'#232637':'#5d605e');
    r(w*.655,0,w*.046,h,'#363d43');r(w*.72,0,2,h,'#aea993');
  }else{
    const n=Math.round(b.height/3),dy=h/n;
    for(let j=0;j<n;j++){
      const top=j*dy;
      r(0,top,w,dy,'#b1a78f');
      a.glass(.12*w,top+dy*.09,w*.76,dy*.84,Math.max(2,Math.round(w/(m*1.25))),1,'#677272','#343739');
      r(0,top,w,dy*.16,'#11142070');
      r(0,top+dy*.62,w,dy*.28,'#62716cbb');
      if(random()<.27)r(w*.12,top+dy*.45,w*.18,dy*.21,'#526339');
      for(let x=0;x<w;x+=m*1.16)r(x,top+dy*.594,1,dy*.31,ink);
      r(0,top+dy*.594,w,1.5,'#493d33');r(0,top+dy*.92,w,dy*.08,white);
    }
    r(0,0,m*.22,h,white);
  }
  a.cornice(0,m*.48,'#dfd6bf');
}

function nandan(a,edge,b){
  const {r,w,h,night,glass,text,white,wash,ink}=a;
  const m=h/b.height,base=.738*h,n=Math.round(w/(m*1.38));
  glass(0,0,w,base,n,13,'#86b7d7','#295772',true);
  for(let j=0;j<13;j++){
    const y=base*j/13;
    r(0,y,w,m*.59,'#15375163');r(0,y+m*.59,w,1,'#cee2ed49');
    for(const x of [0,w-2.95*m]){
      r(x,y,3*m,base/13,ink);
      for(let i=0;i<6;i++)r(x+i*m*.495,y,m*.174,base/13,'#495360');
    }
  }
  for(const x of [.141,.5,.859]){
    r(x*w-m*.85,0,m*1.7,base,'#1a2636');r(x*w,0,m*.19,base,'#566272');
  }
  glass(0,base,w,h-base,n,3,'#48576a','#151824');
  for(let i=0;i<w;i+=m*3.02){
    r(i,base,m*.92,h-base,'#22262a');r(i,base,m*.28,h-base,'#4c4847');
  }
  if(edge!==0)return;
  // Stepped pale stone portal and inset orange ceiling over the entry.
  const x=w*.382,d=w*.236,y=h-11.6*m;
  r(x,y,d,h-y,'#c7af93');r(x+2,y+2,d-4,h-y-2,'#a29380');
  r(x+m*.65,y+m*.61,d-1.3*m,h-y-.61*m,'#5c5144');
  r(x+m*.98,y+m*.84,d-1.96*m,h-y-.84*m,'#d2b894');
  glass(x+1.8*m,y+2.2*m,d-3.6*m,h-y-2.2*m,8,2,'#302e2a','#101820');
  a.display(x+d*.32,h-3.74*m,d*.36,3.74*m);
  for(let i=0;i<5;i++)r(x+1.2*m,h-(.73-i*.14)*m,d-2.4*m-i*.28*m,m*.09,'#b6a591');
  wash(x+1.46*m,y+2.15*m,d-2.92*m,m*2.46,'#f6a763','#6f381f');
  for(let j=1;j<=10;j++)r(x+m*1.42+(d-2.84*m)*j/11,y+m*3,3,2,'#fff3b8');
  r(x-1.3*m,y+1.85*m,d+2.6*m,m*.43,'#856951');
  r(x-1.3*m,y+1.7*m,d+2.6*m,m*.24,white);
  text('NANDAN PROBIZ',w*.5+1,y+1.07*m,d*.86,1.43*m,'#433c33',false);
  text('NANDAN PROBIZ',w*.5,y+.99*m,d*.86,1.43*m,night?'#ffecbf':'#f5f3ef',false);
}

function museum(a,edge,b){
  const {w,h,glass,r,white}=a,m=h/b.height;
  r(0,0,w,h,'#c8b9a0');
  glass(0,h*.09,w,h*.69,Math.max(1,Math.round(w/(m*1.38))),2,'#6a889e','#243745');
  for(let x=0;x<w;x+=m*1.33){
    r(x,0,m*.29,h*.78,white);r(x+m*.29,0,1,h*.78,'#988873');
  }
  r(0,h*.76,w,h*.24,'#a16c41');
  for(let x=0;x<w;x+=m*.8)r(x,h*.76,1,h*.24,'#65462f');
  if(edge===11||edge===12){
    for(let i=0;i<4;i++){
      const x=w*i/4;
      r(x,h*.08,w*.11,h*.7,white);
      r(x+w*.11,h*.08,w*.031,h*.7,'#75675c');
    }
    r(0,h*.113,w,h*.025,'#86572f');
  }
  a.cornice(0,m*.65);a.cornice(.74*h,m*.18);
}

// Retain the mapped podium, with a glazed office stack over two floors of
// active units. The unit bands also define the clickable part of each sign.
const hubUnits=[
  ['The Green Spoon',503.6,-73.4,.04,.28,.833,1,4,'THE GREEN SPOON','#214936','#f8edc7'],
  ['Emart24',503.9,-56.3,.24,.47,.716,.832,4,'emart24','#facf46','#222e43'],
  ['Shinjuku Yakitori & Gung The Palace',504.2,-39.1,.48,.68,.716,.832,4,'SHINJUKU  /  GUNG','#272327','#ffdfb9'],
  ['Si Nonna’s',504.5,-20.3,.64,.89,.833,1,4,'Si Nonna’s','#bf4b2d','#fff4dc'],
  ['Miya Kebabs',504.7,-7.4,.77,.99,.716,.832,4,'MIYA KEBABS','#53252e','#f2d79c'],
  ['Masala Mehfil',510.4,11.7,.075,.36,.833,1,0,'MASALA MEHFIL','#602f29','#fde4a6'],
  ['The Sleep Company',504.7,-7.4,.895,1,.833,1,4,'THE SLEEP COMPANY','#174361','#deedef']
];
function solitaireHub(a,edge,b){
  const {w,h,glass,r,ink,night,gold,display,sign,cornice}=a,m=h/b.height;
  const columns=Math.max(3,Math.round(w/(m*1.85)));
  glass(0,0,w,h*.7,columns,9,'#819fa8','#2c3c50');
  for(let i=0;i<9;i++){
    const y=i*h*.7/9;
    r(0,y,w,m*.27,'#435061');r(0,y,w,1,'#bac7cc');
  }
  for(let i=0;i<=columns;i+=4){
    const x=w*i/columns;
    r(x,0,m*.23,h*.71,'#474c56');r(x,0,1,h*.71,'#d2d4cc');
  }
  r(0,h*.69,w,h*.31,ink);
  cornice(h*.69,m*.38,'#d2c8b4');
  if(edge!==4&&edge!==0){
    for(let i=0;i<3;i++)glass(0,h*(.727+i*.088),w,h*.076,columns,1,'#6f868d','#354354');
    return;
  }
  display(0,h*.752,w,h*.079,'goods');
  display(0,h*.867,w,h*.133,'food');
  for(let i=0;i<columns;i+=3){
    const x=i*w/columns;
    r(x,h*.708,m*.46,h*.292,'#63656a');r(x,h*.708,1,h*.292,'#ddd1ba');
  }
  for(const [, , ,l,right,top, ,side,label,bg,fg] of hubUnits){
    if(edge!==side)continue;
    const x=l*w,width=(right-l)*w;
    sign(x,top*h,width,.036*h,bg,label,fg,.65);
    for(let i=1;i<6;i++){
      const u=x+width*i/6;
      r(u,h*(top+.038),m*.35,1.5,night?'#ffe1a4':'#cab999');
      if(night)r(u-m*.17,h*(top+.043),m*.69,m*.5,'#ffb76849');
    }
  }
  if(edge===4){
    r(w*.31,h*.833,w*.3,h*.167,'#312e2d');
    glass(w*.33,h*.883,w*.26,h*.11,6,1,'#8b8272','#423b34');
    sign(w*.31,h*.833,w*.3,h*.05,'#373437','SOLITAIRE BUSINESS HUB',gold,.63);
    for(let k=0;k<3;k++)r(w*.315,h-3-k*2,w*.29,1,'#d2bfa6');
  }
}

// One West. The developer's plan numbers offices to 1201, with a parking
// level below the two commercial floors. Use a separate street hit per unit.
function oneWest(a,edge,b){
  const {w,h,r,night,ink,glass,display,sign,cornice}=a,m=h/b.height;
  const cols=Math.max(2,Math.round(w/(m*1.67))),base=h*.81;
  glass(0,0,w,base,cols,11,'#94b9c4','#284354');
  for(let j=0;j<11;j++){
    const y=j*base/11;
    r(0,y,w,.47*m,'#282d37');r(0,y,w,1,'#b0b3ad');
    for(let i=0;i<cols;i+=3){
      const x=w*i/cols;
      r(x,y,.22*m,base/11,'#222d36');
      if((i+j)%4===2)r(x+.3*m,y+.55*m,w/cols-.4*m,1.02*m,night?'#fcdc9e4a':'#bbbcb955');
    }
  }
  for(const x of [0,w-1.3*m]){
    r(x,0,1.3*m,h,'#825344');r(x,0,.85*m,h,night?'#7f584d':'#ba7755');
    r(x+.85*m,0,.25*m,h,'#483837');
  }
  cornice(0,.49*m,'#443e3b');cornice(base-.4*m,.55*m,'#c6a279');
  r(0,base,w,h-base,ink);
  if(edge!==0){
    glass(w*.08,h*.82,w*.84,h*.082,cols,1,'#8a766b','#413a37');
    for(let j=0;j<6;j++)r(w*.08,h*(.93+j*.011),w*.84,2,'#61534a');
    return;
  }
  // Ground level driveway, lift entrance and the retail mezzanine.
  display(w*.035,h*.84,w*.93,h*.063,'food');
  sign(w*.035,h*.811,w*.45,h*.033,'#3e3031','ONE WEST','#ffdfaa',.74);
  sign(w*.49,h*.811,w*.246,h*.033,'#573791','EatSure','#fff9d9',.79);
  sign(w*.743,h*.811,w*.222,h*.033,'#2e4945','WE IDLIWALE','#fff1c2',.72);
  cornice(h*.902,.54*m,'#d7c8b6');
  for(let i=0;i<=8;i++){
    const x=w*i/8;
    r(x,h*.915,m*.59,h*.085,'#716355');r(x,h*.915,1,h*.085,'#ecdbbb');
    r(x+m,h*.92,m*.47,2,night?'#ffce74':'#d8c4a1');
    r(x+m,h*.988,m*.5,3,'#cb8d2e');
  }
  glass(w*.32,h*.925,w*.218,h*.075,5,1,'#998678','#423831');
  for(let i=0;i<3;i++)r(w*.318,h-2-i*1.7,w*.226,1,'#d6c5ac');
  sign(w*.556,h*.937,w*.117,h*.042,'#382f32','1 W','#ffefc9');
}

function v18(a,edge,b){
  const {w,h,glass,r,white}=a,m=h/b.height;
  glass(0,0,w,h,Math.max(2,Math.round(w/(1.62*m))),9,'#88a7b3','#3d464f');
  for(let x=0;x<w;x+=m*3.37){
    r(x,0,m*.31,h,white);r(x+m*.31,0,m*.14,h,'#696a65');
  }
  for(let i=0;i<=7;i++)a.cornice(i*h/9,m*.31,'#807669');
  a.display(0,h*.81,w,h*.19);
  if(edge===3)a.sign(w*.21,h*.695,w*.58,h*.116,'#24252a','V18',white);
  if(edge===0){
    // R1 and R2 face the forecourt. The brewery occupies the top floor.
    r(0,0,w*.45,h*.117,'#302a2d');
    for(let i=0;i<22;i++){
      const x=w*i*.02;
      r(x+1,h*.014,w*.019,h*.087,a.night?'#b97843':'#63524a');
      r(x+1,h*.046,w*.019,1,a.gold);r(x+w*.009,h*.023,2,4,'#ffdfa4');
      r(x+1,h*.081,w*.019,h*.02,'#48352c');
    }
    a.sign(w*.11,h*.051,w*.22,h*.067,'#282127','24K KRAFT BREWZZ','#ffe5a1');
    a.display(w*.025,h*.825,w*.3,h*.175,'food');
    a.display(w*.365,h*.825,w*.21,h*.175,'food');
    a.sign(w*.025,h*.748,w*.3,h*.081,'#153e42','COAST & CRAFT','#f7d996');
    a.sign(w*.365,h*.748,w*.21,h*.081,'#642933','MEKONG FOLKS','#fff4c9');
    a.sign(w*.662,h*.735,w*.098,h*.09,'#282525','V18',white);
  }
}


function harleys(a,edge,b){
  const {w,h,r,glass,text,ink,night,random}=a,m=h/b.height;
  const n=Math.max(3,Math.round(w/(m*2.2)));
  glass(0,0,w,h,n,7,'#5d7b90','#273344');
  for(let j=0;j<7;j++){
    const y=h*j/7;
    r(0,y,w,m*1.04,night?'#663b39':'#9a523b');
    for(let i=0;i<w;i+=m*.63)r(i,y+m*.79*random(),m*.52,1,'#fca6754e');
    r(0,y,w,1,ink);r(0,y+m,w,1,ink);
  }
  if(edge!==1)return;
  const y=h*.55;
  r(0,y,w,h*.337,'#d3ccb9');
  for(const k of [0,1]){
    const v=y+k*.156*h;
    a.display(.123*w,v+h*.051,.66*w,h*.1,'food');
    text(k?"Harley's Ivory Lounge":"HARLEY'S",.49*w,v+h*.028,w*.71,m*.86,ink);
  }
  r(0,.882*h,w,.118*h,'#262729');
  a.poly('#75736a',0,h*.876,m,h*.876,w*.18,h,w*.117,h);
  for(let i=0;i<12;i++)r(w*(.814+.015*i),h*(.795+.017*i),w*.017,h*(.205-.017*i),'#bbb8ac');
  a.line(w*.802,h*.743,w*.994,h*.943,'#444547',2);
}
function clinic(a,edge,b){
  const {w,h,r,glass,text,white}=a,m=h/b.height;
  glass(0,0,w,h,Math.max(2,Math.round(w/(m*1.68))),6,'#415a76','#151b28',true);
  r(0,0,w*.193,h,white);r(w*.948,0,w*.052,h,'#8f5b4b');
  if(edge!==1)return;
  a.sign(w*.21,h*.562,w*.353,h*.057,'#1e4462','Physiotherapy Clinic');
  a.sign(w*.57,h*.562,w*.361,h*.057,'#7e6459','RATHI DENTAL NEST');
  a.cornice(h*.65,h*.039);
  for(const [x,name,bg,fg] of [[0,'Angaar','#4a2520','#ffb565'],[.5,'Chimbori','#474b35','#dec5a2']]){
    r(w*x,h*.69,w*.5,h*.26,bg);
    text(name,w*(x+.25),h*.731,w*.403,m*.9,fg);
    a.display(w*(x+.046),h*.764,w*.406,h*.169,'food');
  }
  for(let i=0;i<6;i++)r(w*(.94+i*.01),h*(.93+.011*i),w*.01,h*(.07-.011*i),'#8e8779');
  for(const k of [-1,1])for(let i=0;i<3;i++)a.line(w*.5,h*(.82+.021*i),w*(.5+.05*k),h*(.786+.038*i),'#b73222',2);
  r(w*.486,h*.794,w*.028,h*.106,'#be402d');
}
function skyView(a,edge,b){
  const {w,h,r,white,glass,ink}=a,m=h/b.height;
  r(0,0,w,h,white);
  const columns=Math.max(1,Math.round(w/(m*5.9)));
  for(let j=0;j<6;j++)for(let i=0;i<columns;i++){
    const x=w*i/columns,y=h*j*.134,t=w/columns;
    glass(x+t*.08,y,t*.79,h*.115,3,1,'#806e67','#372d2a');
    r(x+t*.08,y+h*.071,t*.79,h*.045,'#647a76ca');
    r(x+t*.08,y+h*.071,t*.79,1,ink);
  }
  r(0,h*.805,w,h*.195,'#59534e');
  for(let i=0;i<columns;i++)r(w*i/columns,h*.804,.375*m,h*.196,white);
  if(edge!==1)return;
  a.display(0,h*.811,w,h*.093);
  a.sign(0,h*.769,w*.368,h*.047,'#242d2c','SHYNUZZ');
  a.sign(w*.37,h*.769,w*.35,h*.047,'#c2b9a2','SKY VIEW','#36536e');
  a.sign(w*.721,h*.793,w*.279,h*.067,'#742d3c','My Spa','#e7b982');
  for(let i=1;i<4;i++)r(0,h*(.856+i*.015),w,1,'#c9c5ae');
}

export const north={
  549525699:{front:1,draw:campus},
  652054928:{front:2,draw:police,height:4.5,road:street,doors:[['Baner Police Station',328.8,-269]]},
  632400774:{front:3,draw:campus,road:street,doors:[['Panchshil IT Park',186,-450.6,0,.55],['Cummins India Office Campus',160,-449.5,.55,1]]},
  632400775:{front:0,draw:campus},
  1013273698:{front:4,draw:campus,road:street,name:park,doors:businessDoors},
  709201557:{front:3,draw:arcade,road:street,height:8.8,name:'Park Grandeur',
    doors:shops.filter(([, ,name])=>name).map(([l,r,name])=>{
      const u=(l+r)/2;
      return [name,Math.round((323.8+u*3.3)*10)/10,Math.round((-655+u*121)*10)/10,l,r];
    })},
  1122230464:{front:15,draw:apartments},1122230465:{front:15,draw:apartments},1122230466:{front:15,draw:apartments},
  1364743261:{front:0,draw:nandan,road:'Sai Chowk Road',doors:[['Nandan PRO BIZ',-77.1,-714]]},
  1389359472:{front:11,draw:museum,height:8.9},
  1389359474:{front:1,draw:harleys,name:"Harley's Ivory Lounge",road:'Sai Chowk Road',height:22.6,
    doors:[["Harley's Ivory Lounge",-107.7,-744.4]]},
  1389359473:{front:1,draw:clinic,road:'Sai Chowk Road',height:19.8,
    doors:[['Angaar',-109.4,-754.7,0,.5,.688],['Chimbori',-109.8,-761,.5,1,.688],
      ['Rathi Dental Nest',-109.5,-759.3,.54,1,.45,.687]]},
  359809128:{front:1,draw:skyView,name:'Sky View',road:'Sai Chowk Road',doors:[['Sky View',-107.3,-708]]},
  1389359453:{front:0,draw:oneWest,name:'One West',kind:'commercial',observedLevels:13,road:street,
    doors:[['One West',434.1,-61.5,.31,.55,.905,1],['EatSure Food Court',434.8,-69.7,.49,.738,.81,.904],
      ['We Idliwale Barroom',435.3,-76.4,.742,.966,.81,.904]]},
  709201554:{front:4,draw:solitaireHub,name:'Solitaire Business Hub',kind:'commercial',observedLevels:11,road:street,
    doors:[...hubUnits.map(unit=>unit.slice(0,8)),['Solitaire Business Hub',504.2,-48,.31,.61,.833,1]]},
  364913357:{front:3,draw:v18,road:street,doors:[['V18',344.4,-453],
    ['Coast & Craft by 24K',359.3,-445.1,.025,.325,.748,1,0],
    ['24K Kraft Brewzz',369.6,-445,.01,.45,0,.12,0],
    ['Mekong Folks',396.7,-445,.365,.575,.748,1,0]]}
};
