// Baner Road. Edges run left to right as viewed from outside. All signs
// and their click regions stay on these edges when the player turns.
function blades({r},x,y,w,h,tint='#b8ab93'){
  r(x,y,w,h,'#44413c');
  for(let j=0;j<h-2;j+=4){
    r(x,y+j,w,2,tint);r(x,y+j,w,1,'#fffada4d');
  }
  r(x,y,1,h,'#29282570');r(x+w-2,y,2,h,'#29282570');
}

function condenser({r,white,ink},x,y){
  r(x-1,y+2,16,9,'#16172880');r(x,y,14,9,white);
  r(x+1,y+2,7,5,'#5f605d');r(x+2,y+1,5,7,'#85857c');r(x+3,y+2,3,5,ink);
  for(let i=0;i<3;i++)r(x+9,y+2+i*2,4,1,'#8b8682');
  r(x+13,y+7,2,6,'#8c8375');r(x+14,y+12,5,1,ink);
}

// Setbacks and alley returns have a short row of ventilated windows,
// exposed pipes and sunshades instead of another copy of the shop signs.
function returns(a,paint='#a5a297',floors=3){
  const {w,h,r,glass,m,white,random,wash}=a;
  r(0,0,w,h,paint);
  const row=h/floors,n=Math.max(1,Math.floor(w/62));
  for(let j=0;j<floors;j++){
    const y=j*row;
    r(0,y,w,2,m.sill);wash(0,y+2,w,4,'#221f2891','#31292a00');
    if(w<15)continue;
    for(let i=0;i<n;i++){
      const x=(i+.18)*w/n,b=w/n*.46;
      r(x-2,y+row*.23-1,b+4,row*.44+3,white);
      glass(x,y+row*.23,b,row*.44,2,1,m.sky,m.glass);
      r(x-2,y+row*.23-2,b+4,2,m.iron);
      if(random()<.23&&b>21)condenser(a,x+b-11,y+row*.56);
    }
  }
  r(w*.9,0,3,h,'#322c327a');r(w*.9+1,0,1,h,'#e7dfd3');
}

function mango(a,edge){
  const {w,h,r,display,white,sign,text}=a;
  if(edge!==0){blades(a,0,0,w,h,'#716b61');return;}
  r(0,0,w,h,'#594338');
  display(1,h*.432,w*.50,h*.568,'food');
  sweetCounter(a,w*.526,h*.44,w*.47,h*.56);
  r(0,1,w*.516,h*.438,'#c1d6df');
  for(let x=0;x<w*.51;x+=4)r(x,1,2,h*.414,'#fbf9f05c');
  r(0,0,w*.516,2,'#aa3730');r(0,h*.424,w*.516,2,'#af2926');
  text('INDIAN DARBAAR',w*.258,h*.191,w*.485,h*.187,'#325676');
  text('PURE VEG',w*.251,h*.353,w*.27,h*.106,'#a42f28');
  sign(w*.515,0,w*.485,h*.465,'#402421','');
  text('मँगो स्वीट्स',w*.762,h*.132,w*.408,h*.184,'#fff1c5');
  text('MANGO SWEETS',w*.762,h*.329,w*.447,h*.153,'#ffefc6');
  for(const x of [0,w*.5,w*.523,w*.985])r(x,h*.448,3,h*.552,white);
}

function prabhavee(a,edge){
  const {w,h,r,glass,white,display,sign,shutter,text}=a;
  const last=h*.807;
  r(0,0,w,h,'#d6d5cd');
  for(let i=0;i<5;i++){
    const y=h*.063+i*h*.149;
    glass(4,y,w-8,h*.105,Math.max(4,Math.round(w/16)),2,'#6896b9','#1f3449');
    r(4,y+h*.108,w-8,2,'#c7dfed');r(4,y+h*.117,w-8,2,'#4b678b');
    r(3,y-3,w-6,3,white);
  }
  r(0,last,w,h-last,'#313c48');
  if(edge!==0){
    for(let x=4;x<w-16;x+=64)shutter(x,last+4,Math.min(45,w-x),h-last-4,'#505b63');
    for(let x=0;x<w;x+=96)r(x,0,7,h,white);
    return;
  }
  r(w*.615,0,w*.242,last,'#247fbb');
  r(w*.61,0,3,last,'#e3e7e8');r(w*.846,0,3,last,'#d8e5eb');
  for(let i=0;i<5;i++)for(const x of [.657,.75]){
    r(x*w-1,h*(.064+i*.149),w*.062,h*.118,'#559acb');
    r(x*w,h*(.061+i*.149),w*.054,h*.115,'#172637');
    r(x*w+1,h*(.065+i*.149),w*.042,h*.112,'#253f57');
  }
  text('PRABHAVEE TECH PARK',w*.307,h*.031,w*.566,h*.035,'#19466e');
  display(7,last,w*.4,h-last,'glass');display(w*.5,last,w*.44,h-last-5);
  sign(4,last,w*.43,h*.079,'#191a1d','JUICE','#f2ede3',.72);
  for(let x=w*.5;x<w*.96;x+=4)r(x,last+8,2,h-last-8,'#8e9697');
  r(w*.494,last+7,w*.466,3,'#b4bbba');
}

function palladium(a,edge){
  const {w,h,r,ink,white,glass,display,sign,wash}=a;
  const front=edge===0;
  r(0,0,w,h,'#e2e3df');
  // Perforated porcelain skin with a dark slit running through each course.
  for(let j=0;j<3;j++){
    const y=j*h*.229;
    for(let x=0;x<w;x+=14){
      r(x,y,1,h*.225,'#a8aeb5a5');
      for(let i=0;i<3;i++)r(x+4,y+h*.044+i*3,7,1,'#7f82898c');
    }
    const l=front?w*.056:0,b=front?w*.888:w;
    glass(l,y+h*.113,b,h*.058,Math.max(4,Math.round(w/24)),1,'#475968','#1a2029');
    wash(l,y+h*.113,b,4,'#111621bd','#171e2400');
    r(0,y+h*.221,w,1,'#91959b');r(0,y+h*.226,w,1,'#fffef4');
  }
  if(!front){blades(a,0,h*.69,w,h*.31,'#898b8a');return;}
  display(1,h*.765,w*.31,h*.235,'food');
  display(w*.34,h*.765,w*.652,h*.235);
  sign(0,h*.685,w*.33,h*.094,'#78533e','SATVA',white,.54);
  sign(w*.33,h*.685,w*.67,h*.094,'#25262b','Unicorn',white,.66);
  for(let k=0;k<3;k++){
    const x=w*(.376+.206*k);
    r(x,h*.874,w*.148,4,'#ece6d9');r(x+3,h*.878+3,w*.135,h*.067,'#918477');
    r(x+5,h*.844,10,h*.03,ink);r(x+6,h*.846,8,h*.021,'#b3c6cd');
    r(x+10,h*.869,2,3,white);
  }
}

function kapil(a,edge){
  const {w,h,r,glass,sign,wash,display}=a;
  const front=edge===2,n=front?3:Math.max(2,Math.floor(w/46));
  const width=w/n;
  r(0,0,w,h,'#e9e4d6');
  if(front){
    r(w*.21,0,w*.58,h,'#bb9977');
    for(let j=0;j<35;j++){
      const y=j*h/35;
      r(.21*w,y,.58*w,1,'#7152354f');
      for(let x=.21*w+(j%2)*7;x<.79*w;x+=15)r(x,y,1,h/35,'#74583e49');
    }
    r(.18*w,0,.03*w,h,'#a5907e');r(.79*w,0,.04*w,h,'#7c7064');
  }
  for(let j=0;j<5;j++){
    const y=h*(.048+j*.155);
    for(let i=0;i<n;i++){
      const x=width*(i+.14),b=width*.72;
      const slats=front?i===1&&j%2===1:(i+j)%5===3;
      r(x-2,y-2,b+4,h*.092+4,'#665e56');
      if(slats)blades(a,x,y,b,h*.092);
      else{
        glass(x,y,b,h*.092,2,2,'#6d888c','#333c3e');
        r(x+b*.5-1,y,2,h*.092,'#ad9d85');r(x,y+h*.04,b,2,'#ac9f8d');
      }
      r(x-3,y-3,b+6,2,'#eee5d4');
      wash(x-2,y+h*.092+3,b+4,4,'#2e26286f','#2e262800');
    }
  }
  if(!front){blades(a,0,h*.816,w,h*.184,'#9c988d');return;}
  display(4,h*.825,w-8,h*.175);
  sign(4,h*.687,w-8,h*.15,'#f4f2ea','ALLEN','#0b4884',.85);
}

function empress(a,edge){
  const {r,w,h,white,ink,glass,wash,display,sign}=a;
  if(edge!==0&&edge!==1&&edge!==5)return returns(a,'#b49c78');
  r(0,0,w,h,'#c8b290');
  const front=edge===0;
  const wrap=front?w*.28:w;
  for(let i=0;i<2;i++){
    const y=h*(.084+i*.258);
    glass(0,y,w,h*.17,Math.max(4,Math.round(w/14)),1,'#74a3c2','#244972');
    glass(0,y,wrap,h*.18,6,1,'#367dba','#19377a');
    r(0,y-3,wrap,3,'#bd8c37');
    r(0,y+h*.18,w,h*.088,white);
    wash(0,y+h*.18,w,h*.058,'#51424271','#25172700');
    for(let x=wrap;x<w;x+=23)r(x,y-2,2,h*.19,white);
  }
  if(!front){blades(a,0,h*.59,w,h*.41,'#817867');return;}
  // The 2026 shop row has a white band over the east bays. Keep the
  // earlier rounded cobalt corner above it, without the older red advert.
  r(0,h*.031,w,h*.062,white);r(0,3,wrap,5,'#cca554');
  for(let j=0;j<9;j++){
    const q=9-Math.sqrt(81-(j-9)**2);
    r(0,j,q,1,'#928472');r(q,j,2,1,'#ebd69d');
  }
  r(wrap,0,w-wrap,h*.09,white);
  r(wrap-5,h*.038,7,h*.548,'#d1a245');
  const fronts=[0,.16,.34,.51,.75,1];
  for(let i=1;i<fronts.length;i++){
    const x=fronts[i-1]*w,b=(fronts[i]-fronts[i-1])*w;
    display(x+2,h*.693,b-4,h*.307,i===3?'goods':i===1?'food':'glass');
    r(x,h*.576,b-1,h*.121,[null,'#454143','#f2eee3','#e2e2d6','#e8e2d5','#a73939'][i]);
    r(x,h*.694,b-1,2,ink);r(x,h*.695,2,h*.305,white);
    if(i===3)r(x+b*.47,h*.59,4,h*.087,'#3d7a53');
    if(i===3)r(x+b*.37,h*.615,b*.31,h*.035,'#3d7a53');
  }
  sign(w*.75,h*.571,w*.25,h*.13,'#bd3139','Sleepwell',white,.68);
}

function sweetCounter({r,glass,display,white},x,y,b,d){
  display(x,y,b,d,'goods');
  const tones=['#efa541','#d6ba85','#c9552e','#fce1a4','#a86634'];
  glass(x+3,y+d*.49,b-6,d*.44,3,1,'#958d73','#593d2c');
  for(let j=0;j<2;j++){
    const top=y+d*(.54+j*.17);
    r(x+4,top+3,b-8,1,white);
    for(let i=0;i<9;i++){
      const u=x+5+i*(b-9)/9;
      r(u,top,(b-10)/9-1,3,tones[(i+j*3)%5]);
      if(i%2===0)r(u+1,top-1,(b-10)/9-3,2,tones[(i+j*3)%5]);
    }
  }
  r(x+4,y+d*.49,b-8,1,'#fff4bd');
}

function fortune(a,edge){
  const {r,w,h,white,ink,glass,sign,display,cornice,wash}=a;
  if(edge!==0)return returns(a,'#d2d0c7');
  r(0,0,w,h,'#ece8db');
  for(let i=0;i<4;i++){
    const x=w*(.034+i*.242);
    r(x-3,h*.067,w*.206+6,h*.237,'#a09a92');
    r(x-1,h*.075,w*.206+2,h*.239,ink);
    glass(x+3,h*.089,w*.206-6,h*.201,4,1,'#4c575e','#2c2d36');
    wash(x,h*.081,w*.206,h*.09,'#0f1117bf','#20242d00');
    r(x-3,h*.29,w*.206+6,3,white);
  }
  cornice(h*.32,3);
  glass(3,h*.364,w-6,h*.195,11,1,'#857b74','#443f43');
  sign(2,h*.375,w*.438,h*.173,'#6a6666','PINKFIT','#efe7de',.61);
  for(const x of [.473,.688,.9])r(w*x,h*.35,5,h*.217,white);
  cornice(h*.55,4);
  display(2,h*.715,w*.44-4,h*.285,'dress');
  sign(1,h*.577,w*.44,h*.168,'#182748','MONTE CARLO','#fbefda',.56);
  sweetCounter(a,w*.447,h*.712,w*.362,h*.282);
  sign(w*.444,h*.577,w*.371,h*.168,'#b6222a','चितळे बंधू','#fff2d9',.65);
  display(w*.82,h*.715,w*.18,h*.285,'glass');
  r(w*.82,h*.577,w*.18,h*.168,white);
  for(const x of [.445,.813])r(w*x,h*.565,2,h*.435,white);
  for(let j=0;j<3;j++)r(0,h-2-j*2,w,1,j%2?'#6d6360':'#d4c7ac');
}

function focus(a,edge){
  const {w,h,r,white,glass,display,sign,cornice,wash}=a;
  const front=edge===2;
  r(0,0,w,h,'#e9ddc3');
  const level=h*.685,gate=front?w*.30:w*.23;
  glass(0,0,gate,level,Math.max(4,Math.round(gate/18)),9,'#a6c1c3','#36576a');
  for(let i=0;i<3;i++){
    const y=level*(i+.16)/3;
    glass(gate+4,y,w-gate-8,level*.235,Math.round(w/20),1,'#837971','#494f54');
    const span=w-gate-8;
    for(let j=0;j<3;j++){
      const x=gate+4+j*span/3;
      blades(a,x,y,span*.255,level*.232,'#b9a98e');
      r(x,y-3,span/3,2,white);
      wash(x,y+level*.23,span/3,4,'#2c25287f','#392d2c00');
    }
  }
  for(const x of [0,gate-3,w-4])r(x,0,4,level,'#d8c8a8');
  cornice(level-6,5,'#e7dabc');
  if(!front){blades(a,0,level,w,h-level,'#827862');return;}
  display(1,h*.807,w*.41,h*.193,'food');
  sign(0,h*.693,w*.43,h*.114,'#304a38','Kerala Cafe','#f5d79e',.62);
  sweetCounter(a,w*.433,h*.805,w*.56,h*.195);
  sign(w*.424,h*.682,w*.576,h*.138,'#c22d28','KAKA HALWAI','#fff6de',.66);
  r(w*.427,h*.815,6,h*.185,'#ae2c28');r(w-6,h*.815,6,h*.185,'#9c2527');
  for(let i=0;i<9;i++)r(w*(.474+i*.058),h*.821,4,1,'#ffe5b2');
}

// The Palace is stepped in plan. Keep the two slab lines on every 60 cm
// return, with lettering confined to the four broad, street-facing bays.
function palace(a,edge){
  const {w,h,r,sign,display,glass,text,white,ink,cornice,random}=a;
  if(edge<2||edge>8)return returns(a,'#c1aa7e');
  const bay=(edge-2)/2;
  r(0,0,w,h,edge%2?'#8d785e':bay===0||bay===3?'#c29863':'#dbc79d');
  for(let i=0;i<w/4;i++)r(random()*w,3,random()*3,random()*h*.3,'#70533747');
  for(let j=0;j<2;j++){
    const y=h*(.07+j*.263);
    if(bay===2){
      r(0,y-3,w,h*.24,'#5c5144');
      glass(6,y,w*.76,h*.17,4,1,'#605c58','#352d29');
      for(let i=0;i<6;i++){
        const x=(i+.3)*w/6;
        r(x,y+h*.146,2,h*.078,'#312f30');
        if(j===0||i%3===0){
          const tint=['#ad4439','#f6e3b8','#466694','#855c79','#c6c789','#795a49'][i];
          r(x,y+h*.106,w*.118,h*(.078+.028*(i%3)),tint);
          r(x+2,y+h*.135,1,h*.073,'#43344655');
        }
      }
      r(0,y+h*.138,w,1,ink);
    }else if(edge%2===0){
      glass(w*.15,y,w*.7,h*.173,3,1,'#717672','#373d43');
      for(let x=w*.15;x<w*.85;x+=4)r(x,y,1,h*.175,'#313031');
      for(let i=0;i<3;i++)r(w*.15,y+i*h*.063,w*.7,1,'#353538');
      r(w*.12,y-3,w*.76,2,white);r(w*.12,y-1,w*.76,2,ink);
    }
    cornice(y+h*.213,4,'#d7c199');
  }
  if(edge%2)return;
  const [color,shop,style]=[
    ['#bd3028','शिवांजली','goods'],['#e7b847','PRIYANKA','dress'],
    ['#edeadd','KRISHNA MEDICAL','goods'],['#70363a','The Chef & Baker Store','goods']
  ][bay];
  if(bay===3){
    for(let i=0;i<2;i++){
      r(1,h*(.345+i*.099),w-2,h*.092,i?'#54858d':'#e6e3d5');
      for(let j=0;j<2;j++)r(w*.22,h*(.37+i*.099)+j*3,w*(.68-.17*j),1,i?white:'#62688a');
    }
  }
  if(bay===1)sign(2,h*.494,w-4,h*.094,'#262930','JOCKEY',white,.66);
  display(1,h*.725,w-2,h*.275,style);
  sign(0,h*.598,w,h*.147,color,shop,bay===1?'#5a3029':bay===2?'#297447':white,.64);
  if(bay===0)text('SUPER MARKET',w*.5,h*.722,w-4,5,white);
  if(bay===2){r(w*.44,h*.745,w*.12,5,'#478858');r(w*.47,h*.736,w*.056,9,'#478858');}
}

function heritage(a,edge){
  const {w,h,r,glass,ink,display,white,sign}=a;
  r(0,0,w,h,'#898684');
  for(let j=0;j<2;j++){
    const y=h*(.048+.315*j);
    for(let x=0;x<w;x+=18)r(x,y-6,1,h*.36,'#42403e78');
    glass(0,y,w,h*.186,Math.max(2,Math.round(w/18)),2,'#7794a3','#39444c');
    r(0,y+h*.19,w,2,'#b6b6ac');
    for(let x=0;x<w;x+=6)r(x,y+h*.22,2,h*.048,'#38383838');
    for(let x=j?46:15;x<w-14;x+=81)condenser(a,x,y+h*.17);
  }
  if(edge!==0){blades(a,0,h*.648,w,h*.352,'#69686a');return;}
  r(0,h*.615,w,h*.385,ink);
  display(3,h*.73,w*.565,h*.27);display(w*.59,h*.74,w*.40,h*.26,'food');
  sign(w*.585,h*.616,w*.414,h*.152,'#313838','Elephant & Co.',white,.55);
  for(let j=0;j<7;j++)r(j*w/7,h*.633,3,h*.367,'#615853');
}

function foodCourt(a,edge){
  if(edge!==2)return returns(a,'#8c8171',1);
  const {w,h,display,sign,r}=a;
  for(let i=0;i<4;i++){
    display(w*i/4+1,h*.365,w/4-3,h*.635,'food');
    r(w*i/4,h*.353,2,h*.647,'#63554b');
  }
  sign(0,0,w,h*.377,'#b92e28','FOOD COURT','#ffe6bb',.7);
}

function hardware(a,edge){
  const {w,h,r,white,ink,display,sign,shutter}=a;
  if(edge!==0)return returns(a,'#928b80',1);
  r(0,0,w,h,'#aaa18f');
  display(4,h*.417,w*.26,h*.583,'goods');
  sign(2,h*.194,w*.27,h*.23,'#484a4b','NEW MOBILE SHOPPEE',white,.5);
  shutter(w*.28,h*.36,w*.216,h*.64,'#97908c');
  display(w*.503,h*.426,w*.487,h*.574,'goods');
  sign(w*.504,h*.076,w*.496,h*.201,'#eee1bc','MATAJI HARDWARE','#a52d27',.78);
  sign(w*.502,h*.277,w*.498,h*.143,'#ac3430','HARDWARE & ELECTRICALS',white,.71);
  for(let k=0;k<8;k++){
    const x=w*(.918+.007*k);
    r(x,h*.63-k,2,h*.37+k,k%2?'#b5c4c6':ink);
  }
}

function apex(a,edge){
  const {r,w,h,glass,wash,sign,text,display,white}=a;
  const north=edge===0;
  const n=north?14:Math.max(4,Math.round(w/16));
  const sill=h*.537;
  r(0,0,w,h,'#313b44');
  glass(0,1,w,sill,n,7,'#668399','#263845',true);
  for(let i=0;i<n;i++){
    const x=(i+.14)*w/n;
    r(x+2,0,3,sill,'#182438a5');r(x-1,0,3,sill,white);
    r(x+1,0,1,sill,'#a3a8ad');
  }
  r(0,sill,w,h-sill,'#333438');
  for(let x=0;x<w;x+=11)r(x,sill,1,h-sill,'#1a1c2099');
  for(let y=sill;y<h;y+=11)r(0,y,w,1,'#a8a3a439');
  if(!north){
    for(let j=0;j<2;j++)glass(6,h*(.58+j*.227),w-12,h*.146,n,2,'#75828b','#26313c');
    return;
  }
  sign(w*.068,h*.551,w*.864,h*.202,'#aa1d2c','',white);
  text('DURIAN',w*.5,h*.621,w*.766,h*.106,'#fff2e2',false);
  text('F U R N I T U R E',w*.5,h*.704,w*.61,h*.039,'#fff1df');
  wash(w*.068,h*.554,w*.864,6,'#e0847580','#87414b00');
  display(w*.06,h*.843,w*.89,h*.157);
  sign(w*.045,h*.773,w*.91,h*.089,'#1e3872','SBI','#f6f5e9',.78);
  r(w*.297,h*.79,10,10,'#52c1e6');r(w*.297+4,h*.795+3,2,6,'#1e3872');
}

function magnum(a,edge){
  const {w,h,r,glass,white,display,text,poly,ink,wash}=a;
  const black='#151b26',gold='#dbbc7e';
  const high=h*.638;
  const n=Math.max(6,Math.round(w/18));
  r(0,0,w,h,black);
  glass(5,7,w-10,high-7,n,8,'#9fbacc','#33495f',true);
  // Staggered charcoal frames stand proud of the blue curtain wall.
  for(let j=0;j<4;j++){
    const y=j*high*.246,x=w*(j%2?.083:.016),d=w*(j===2?.837:.896);
    r(x,y+4,d,9,'#1926336e');r(x,y,d,7,black);
    r(j%2?x:x+d-6,y,7,high*.249,black);
    r(x+3,y+1,d-6,1,'#81889565');
  }
  r(0,0,w*.034,high,black);r(w*.966,0,w*.034,high,black);
  r(0,high-3,w,h*.066,white);r(0,high-5,w,2,'#717974');
  wash(0,high+h*.066-3,w,6,'#22222bbe','#121e2b00');
  glass(3,h*.708,w-6,h*.292,n,4,'#73888f','#35363d');
  for(let j=0;j<6;j++)r(w*(.006+j*.195),h*.696,w*.015,h*.304,j%2?black:'#373638');
  if(edge!==2)return;
  display(w*.368,h*.81,w*.205,h*.19,'glass');
  r(w*.316,h*.784,w*.308,h*.036,ink);r(w*.316,h*.781,w*.308,2,white);
  const x=w*.776,y=h*.204;
  r(x,y,w*.198,w*.198,black);
  for(let i=-1;i<=1;i+=2)for(let k=0;k<6;k++){
    const u=x+w*(.1+i*(.012+.026*Math.sin(k*.47))),v=y+w*(.092-k*.012);
    poly(gold,u,v,u+i*4,v-1,u+i*5,v-3,u+i,v-2);
  }
  text('MAGNUM',x+w*.1,y+w*.123,w*.165,w*.029,gold);
  text('O P U S',x+w*.1,y+w*.157,w*.122,w*.019,gold);
}

function sports(a,edge){
  const {w,h,r,display,sign,glass,cornice}=a;
  if(edge!==0)return returns(a,'#a49b8f',2);
  r(0,0,w,h,'#b72d29');
  glass(7,6,w-14,h*.47,6,2,'#8c9da5','#363743');
  display(6,h*.604,w-12,h*.396,'goods');
  sign(0,h*.405,w,h*.207,'#b72d29','SHAKTI SPORTS','#fff3e1',.65);
  for(let j=0;j<3;j++){
    const x=w*(.16+.26*j);
    r(x,h*.21,14,18,'#ece0ce');r(x+3,h*.24,8,10,'#4c6488');
    r(x+6,h*.318,2,10,'#b08463');
  }
  cornice(0,3,'#d13a32');
}

function bank(a,edge){
  const {w,h,r,white,display,sign,glass,ink,cornice}=a;
  if(edge!==0)return returns(a,'#c5b897');
  r(0,0,w,h,'#e2d6b6');
  for(let j=0;j<2;j++){
    const y=h*(.176+j*.251);
    for(let i=0;i<3;i++){
      const x=w*(.07+i*.306),b=w*.233;
      glass(x,y,b,h*.168,2,1,'#7d878c','#4c4643');
      for(let q=1;q<b;q+=4)r(x+q,y,1,h*.168,ink);
      for(let i=1;i<=3;i++)r(x,y+i*h*.042,b,1,'#9b9c95');
      r(x-2,y-4,b+4,2,white);r(x-2,y-2,b+4,2,'#706c64');
    }
  }
  sign(2,1,w-4,h*.127,'#ba3128','मुथूट फायनान्स  MUTHOOT FINANCE',white,.644);
  cornice(h*.61,4);
  display(3,h*.807,w*.69,h*.193);
  sign(1,h*.681,w*.738,h*.137,'#21548a','Central Bank of India','#fffadd',.57);
  display(w*.742,h*.784,w*.25,h*.216,'glass');
  sign(w*.74,h*.681,w*.26,h*.113,'#2b619b','ATM');
  r(w*.797,h*.859,w*.102,h*.116,'#a9b8bc');r(w*.814,h*.873,w*.075,h*.044,'#293641');
  r(0,h*.781,w,2,'#d3a450');
}

function shivtirth(a,edge){
  const {w,h,r,white,sign,glass,shutter,ink,cornice}=a;
  if(edge!==2)return returns(a,'#aa865c');
  r(0,0,w,h,'#a37750');
  for(let j=0;j<2;j++){
    glass(5,h*(.064+j*.252),w-10,h*.166,6,1,'#696868','#342f2c');
    cornice(h*(.233+j*.252),3,'#d7c5a5');
  }
  for(const x of [0,.468,.938])r(w*x,0,w*.061,h,'#e5d5b4');
  for(const x of [0,.5])shutter(w*x+3,h*.712,w*.5-6,h*.288,'#918e87');
  sign(0,h*.548,w*.5,h*.168,'#bb292b','FRANKE',white,.602);
  sign(w*.5,h*.548,w*.5,h*.168,'#aca8a1','FABER',ink,.606);
}

function lalit(a,edge){
  const {w,h,r,white,ink,display,glass,sign,cornice,random}=a;
  if(edge!==2)return returns(a,'#b9ab88',2);
  r(0,0,w,h,'#d6c6a1');
  for(let j=0;j<3;j++){
    const x=w*(.18+j*.32);
    glass(x,h*.062,w*.133,h*.28,2,1,'#746e64','#4e4c4b');
    // Small inset circular vents in the cream stairwell bays.
    const rad=Math.min(w*.05,h*.09);
    for(let i=-rad;i<rad;i++){
      const span=Math.sqrt(rad*rad-i*i);
      r(x-w*.084-span,h*.19+i,2*span,1,white);
      if(span>2)r(x-w*.084-span+2,h*.19+i,2*span-4,1,ink);
    }
  }
  cornice(h*.376,3,'#cfbe97');
  for(let j=0;j<3;j++)display(j*w/3+2,h*.638,w/3-4,h*.362,j===1?'goods':'glass');
  r(1,h*.428,w-2,h*.21,'#ded4c4');
  sign(w*.277,h*.421,w*.458,h*.227,'#eee8d7','S. P. STATIONERS','#a33829',.565);
  for(let j=0;j<35;j++)r(random()*w,h*.426,1,random()*h*.17,'#644d3338');
}

function bags(a,edge){
  const {w,h,r,text,glass,sign,display,white,ink}=a;
  if(edge!==2)return returns(a,'#c4b698');
  r(0,0,w,h,'#e6dac0');
  for(let j=0;j<2;j++)glass(6,h*(.049+j*.217),w-12,h*.161,11,1,'#6d7a83','#363743');
  r(w*.584,0,w*.042,h,'#c1b399');r(w*.584+1,0,3,h,white);
  sign(w*.265,h*.381,w*.316,h*.116,'#ca302c','AMERICAN TOURISTER',white,.55);
  display(2,h*.708,w*.219,h*.292,'dress');
  display(w*.243,h*.705,w*.341,h*.295,'goods');
  display(w*.617,h*.705,w*.38,h*.295,'dress');
  r(0,h*.516,w*.592,h*.192,'#eee2d2');
  text('BIG',w*.32,h*.602,w*.14,h*.139,'#b22e27');
  text('BAG',w*.481,h*.602,w*.158,h*.139,'#34609a');
  // Suitcases, handles and trim behind the doors.
  for(let j=0;j<5;j++){
    const x=w*(.263+j*.061);
    r(x+3,h*.79,6,15,ink);r(x+4,h*.79+1,4,9,white);
    r(x,h*.82,12,h*.145,['#845246','#375781','#983b3a','#7b8e92','#625575'][j]);
    for(let i=0;i<3;i++)r(x+2+3*i,h*.826,1,h*.116,'#ffdfc346');
  }
  r(w*.609,h*.501,w*.391,h*.206,'#f1e4cd');
  const word='firstcry';
  for(let j=0;j<8;j++)text(word[j],w*(.675+.036*j),h*.61,w*.045,h*.141,
    ['#547bae','#d5a22d','#ce6e79','#578662'][j%4]);
  for(let j=0;j<2;j++){
    const x=w*(.655+j*.168);
    r(x,h*.274,w*.102,h*.206,j?'#9fbdc5':'#edd6c8');
    r(x+5,h*.304,w*.063,h*.093,'#deac82');r(x+5,h*.298,w*.063,3,'#704836');
    r(x+8,h*.338,2,2,ink);r(x+17,h*.338,2,2,ink);
    r(x+2,h*.399,w*.084,h*.077,j?'#f5e5c9':'#c97b7f');
  }
}

function yashoda(a,edge){
  const {w,h,r,glass,display,sign,shutter,white,ink}=a;
  if(edge!==2)return returns(a,'#aaa9a4',4);
  r(0,0,w,h,'#b8b8b3');
  for(let x=0;x<w;x+=17)r(x,0,1,h,'#7a7981');
  for(let y=0;y<h;y+=14)r(0,y,w,1,'#838086');
  glass(5,7,w-10,h*.573,20,6,'#6798b4','#203963',true);
  for(const y of [.184,.387,.581]){
    r(0,h*y,w,5,'#c0c0bd');r(0,h*y+5,w,1,'#656673');
  }
  for(const x of [.162,.494,.882])r(x*w,0,5,h*.662,'#c1c3c3');
  r(w*.086,0,w*.037,h*.679,'#b72e2e');r(w*.113,0,4,h*.679,'#701e29');
  sign(w*.123,h*.39,w*.747,h*.107,'#bc242a','BHANWAR RATHORE DESIGN STUDIO',white,.68);
  sign(w*.123,h*.496,w*.747,h*.086,'#264f96','NID     NIFT     NATA     UCEED',white,.72);
  const shops=[
    [0,.384,'#867a71','','food'],[.384,.536,'#1c1d21','The Laptop Care','glass'],
    [.536,.673,'#161e21','Lensworld Optic','glass'],[.673,.838,'#eadcbb','Cotton Kurta','shut'],
    [.838,1,'#202226','EDEN','glass']
  ];
  for(const [l,u,c,name,kind] of shops){
    const x=l*w,b=(u-l)*w;
    if(kind==='shut')shutter(x+1,h*.782,b-2,h*.218,'#b74436');
    else display(x+2,h*.782,b-4,h*.218,kind);
    sign(x,h*.669,b-1,h*.126,c,name,kind==='shut'?ink:white,.58);
    if(l===.384)r(x,h*.776,b,3,'#b32e29');
    r(x,h*.793,2,h*.207,white);
  }
  for(let i=0;i<4;i++)r(0,h-2*i-2,w,1,i%2?'#aca694':'#6d6258');
}

function telecom(a,edge){
  const {w,h,r,glass,white,text,display,sign,ink}=a;
  if(edge===0||edge===1||edge===2||edge===3||edge===22){
    // Same horizontal masonry courses round the short faces of the corner.
    r(0,0,w,h,'#633f32');
    for(let j=0;j<16;j++){
      const y=j*h*.032;
      r(0,y,w,1,'#c6a3876b');
      for(let x=5*(j%2);x<w;x+=11)r(x,y,1,h*.032,'#d9a48960');
    }
    glass(0,h*.078,w,h*.248,Math.max(2,Math.round(w/14)),2,'#6d6f70','#302827');
    r(0,h*.336,w,h*.134,'#352721');
    if(edge===0||edge===22)text('The Aesthetic Art',w*.5,h*.404,w-4,h*.071,'#ead7b0');
    r(0,h*.483,w,h*.135,'#bc2329');
    if(edge===0||edge===3)text('kotak',w*.5,h*.545,w-3,h*.114,'#fff8e6');
    display(1,h*.618,w-2,h*.382);
    return;
  }
  if(edge!==9&&edge!==10)return returns(a,'#a8a7a0',2);
  r(0,0,w,h,'#aaa9a1');
  for(let i=0;i<w;i+=4)r(i,0,1,h*.124,'#444545');
  for(let i=0;i<3;i++)r(0,h*(.005+.048*i),w,1,ink);
  glass(4,h*.176,w-8,h*.218,8,2,'#787d7f','#454647');
  r(0,h*.406,w,4,white);
  const bays=edge===9
    ?[[0,.325,'#f36a18','mi'],[.325,.636,'#647581',''],[.636,1,'#18689a','DELL']]
    :[[0,.333,'#464445','GRACE OPTICS'],[.333,.749,'#deae3f','NEW POONA BAKERY'],[.749,1,'#827260','']];
  for(const [u,v,c,word] of bays){
    const x=w*u,b=(v-u)*w,food=word==='NEW POONA BAKERY';
    display(x+2,h*.635,b-4,h*.365,food?'food':'glass');
    sign(x,h*.456,b-1,h*.187,c,word,food?'#9f2721':u===0&&edge===10?'#d9be8c':white,word==='mi'?.84:.6);
    if(food)r(x,h*.64,b,3,'#b13026');
    if(edge===9){
      for(let k=0;k<3;k++){
        r(x+b*(.145+k*.251),h*.829,5,8,ink);r(x+b*(.145+k*.251)+1,h*.829+1,3,5,'#79abc6');
      }
      r(x+4,h*.894,b-8,2,white);
    }
  }
}

function signet(a,edge){
  const {w,h,r,glass,display,sign,white,text,shutter}=a;
  const frontage=edge===3||edge===4;
  const rust='#ab6752';
  r(0,0,w,h,'#e6dbc2');
  // Rust-coloured terracotta reveals and the three courses of square
  // window wells continue along the splayed return to the Balewadi road.
  r(0,0,w,5,rust);r(0,5,w,1,'#734537');
  for(let j=0;j<3;j++){
    const y=h*(.066+j*.128),n=Math.max(1,Math.round(w/42));
    for(let i=0;i<n;i++){
      const x=(i+.23)*w/n,b=w/n*.54;
      r(x-2,y-2,b+4,h*.094+4,rust);
      glass(x,y,b,h*.093,2,2,'#52595d','#2c3136');
      r(x-2,y+h*.093,b+5,2,white);
      r(x-3,y-3,b+7,2,'#864d41');
    }
  }
  r(0,h*.436,w,4,rust);
  if(!frontage){
    glass(0,h*.472,w,h*.231,Math.max(2,Math.round(w/17)),3,'#8d8b7f','#514c46');
    blades(a,0,h*.774,w,h*.226,'#91816e');
    return;
  }
  glass(0,h*.44,w,h*.345,Math.max(4,Math.round(w/18)),4,'#596466','#372d29');
  const left=edge===3;
  if(left){
    sign(0,h*.453,w*.926,h*.115,'#1c2126','ASSIMILATE   technologies',white,.684);
    r(0,h*.625,w-1,h*.125,'#875436');
    text('SIMNAN',w*.48,h*.674,w*.774,h*.078,'#fff1d7');
    text('NATURAL FURNITURE',w*.49,h*.728,w*.69,h*.033,white);
    display(1,h*.874,w*.499,h*.126);
    display(w*.507,h*.875,w*.475,h*.125,'goods');
    sign(w*.486,h*.775,w*.514,h*.104,'#efebe1','VENUS TRADERS','#aa382b',.58);
  }else{
    for(let x=6;x<w;x+=25)r(x,h*.45,4,h*.305,'#d1a189');
    display(0,h*.874,w*.485,h*.126,'goods');
    sign(0,h*.775,w*.496,h*.104,'#f4f1e5','Cap Aries Express','#343f5b',.511);
    shutter(w*.512,h*.874,w*.462,h*.126,'#826f67');
    sign(w*.51,h*.777,w*.474,h*.097,'#bf372d','SHOP FOR RENT',white,.56);
  }
  for(const y of [.573,.583,.604,.614])r(0,h*y,w,2,'#e9b235');
  for(let i=0;i<w;i+=9)r(i,h*.564,1.5,h*.062,'#d7a02e');
  r(0,h*.748,w,4,rust);r(0,h*.763,w,2,white);
}

function ramanujan(a,edge){
  const {w,h,r,poly,glass,ink,display,line}=a;
  const n=Math.max(4,Math.round(w/19)),front=edge===2;
  const blue='#1b3446',sill=h*.818;
  r(0,0,w,h,blue);
  glass(0,1,w,sill,n,14,'#5998b6','#123550',true);
  r(0,h*.03,w,h*.76,'#08437242');
  // Mirror of the viaduct, interrupted by panels and the deep petal slot.
  const d=front?.085:-.04;
  poly('#b3b0a074',0,h*.535,w,h*(.535+d),w,h*(.604+d),0,h*.604);
  poly('#171e3294',0,h*.594,w,h*(.594+d),w,h*(.624+d),0,h*.624);
  for(const x of [.18,.823])r(w*x,h*(.615+x*d),w*.034,h*.205,'#91a09b61');
  for(let i=0;i<n;i++){
    r(w*i/n,0,2,sill,'#142d4b94');r(w*i/n+1,0,1,sill,'#8cc6dd47');
  }
  for(let i=0;i<14;i++)r(0,i*sill/14,w,1,'#1c2b43ad');
  r(0,sill,w,h-sill,'#1f2630');
  for(let i=0;i<w-20;i+=48)display(i+4,sill+7,41,h-sill-7);
  if(edge===3){
    for(let i=0;i<8;i++)r(i*w/8,0,w*.125,sill,'rgba(95,220,240,'+(.44-.011*(i-3)**2)+')');
  }
  if(!front&&edge!==1)return;
  const width=front?.237:.139,mid=front?.55:.344;
  for(let i=0;i<60;i++){
    const curve=t=>{
      const y=(1-t)*sill;
      const delta=Math.sin(t*Math.PI)*width*w*(1.05-.8*t);
      const centre=w*(mid-.113*Math.sin(Math.PI*t*1.27));
      return [centre-delta,centre+delta,y];
    };
    const [l,r,y]=curve(i/60),[u,v,b]=curve((i+1)/60);
    poly('#121d2cdb',l,y,r,y,v,b,u,b);
    for(const dir of [-1,1])for(const k of [0,1,2]){
      const x=(dir<0?l:r)+k*dir*w*.024,z=(dir<0?u:v)+k*dir*w*.024;
      line(x,y,z,b,'#0d151f',w*.022);
      line(x+1,y,z+1,b,'#6d848fa9',1.3);
    }
  }
  for(let i=0;i<6;i++)r(w*(-.02+mid+.005*i),sill+8,1,h-sill-8,ink);
}

// Door positions are in world metres. Selection bounds follow the painted
// signs in each local edge, including separate bays around the angled bend.
export const phata={
  [-717]:{name:'Mango Sweets',front:0,height:4.3,poly:[[712,212.9],[730,212.1],[730,201.7],[712,202.3]],draw:mango,doors:[
    ['Indian Darbaar Pure Veg',717,214.3,0,.515],['Mango Sweets',725.3,213.9,.515,1]]},
  359786478:{front:0,height:23.8,draw:prabhavee,doors:[
    ['Juice',745.7,196.2,0,.452,.785],['Prabhavee Tech Park',751.5,196.1]]},
  359567590:{front:0,height:14.7,draw:palladium,doors:[
    ['Satva Coffee',766.1,206.5,0,.33,.674],['Apple Unicorn',772.7,206.5,.33,1,.674],
    ['Anjani Palladium',769.6,206.5]]},
  359744083:{front:2,height:20.1,draw:kapil,doors:[
    ['Allen Career Institute',789.2,245.7,0,1,.684],['Kapil Complex',789.2,245.7]]},
  359567450:{front:0,height:10.9,draw:empress,doors:[
    ['Sleepwell World',838.4,211.1,.75,1,.57],['Royal Empress',832,211.1]]},
  359924563:{front:0,height:10.8,draw:fortune,doors:[
    ['Pinkfit',856.6,211.7,0,.445,.324,.562],['Monte Carlo',853.4,211.7,0,.445,.562],
    ['Chitale Bandhu',861.4,211.7,.445,.815,.562],['Fortune House',866.1,211.7]]},
  359684132:{front:2,height:15.1,draw:focus,doors:[
    ['Kerala Cafe',871.4,250.1,0,.423,.682],['Kaka Halwai',862.3,249.9,.423,1,.682],
    ['Focus',866.1,249.9]]},
  359683998:{front:6,height:10.4,draw:palace,doors:[
    ['Shivanjali Super Market',900.4,245.6,0,1,.593,1,2],['Priyanka Collection',896.7,245.4,0,1,.47,1,4],
    ['Krishna Medical and Surgical',891.1,245.6,0,1,.593,1,6],['The Chef and Baker Store',885.7,245.1,0,1,.593,1,8],
    ['Shreeram Palace',891.5,245.6]]},
  359684076:{front:0,height:10.7,draw:heritage,doors:[
    ['Elephant and Co.',902.1,210.3,.576,1,.61],['Sai Heritage',895.8,210.3]]},
  359684111:{front:2,height:3.8,draw:foodCourt},
  359683997:{front:0,name:'Mataji Hardware & Electricals',height:4.2,draw:hardware,doors:[
    ['New Mobile Shoppee',956.6,213.2,0,.28],['Mataji Hardware & Electricals',973.7,213.1,.503,1]]},
  359684080:{front:0,height:18.8,draw:apex,doors:[
    ['Durian',991.7,217.2,0,1,.537,.766],['State Bank of India',997.1,217.3,0,1,.766],
    ['Mont Vert Apex',994.1,217.3]]},
  359684105:{front:2,name:'Sammon Magnum Opus',height:21.5,draw:magnum,doors:[
    ['Incedo',989.9,255.5,.317,.682,.71],['Sammon Magnum Opus',989.9,255.5]]},
  1330159981:{front:0,name:'Shakti Sports',height:8.4,draw:sports,doors:[['Shakti Sports',1038.4,231.4]]},
  359684056:{front:0,name:'Central Bank of India',height:11.4,draw:bank,doors:[
    ['Muthoot Finance',1061.9,231.5,0,1,0,.67],['Central Bank of India',1057.5,230.9,0,.741,.67]]},
  359684032:{front:2,height:10.7,draw:shivtirth,doors:[
    ['Franke',1040.4,266.9,0,.5,.53],['Faber',1035.4,266.6,.5,1,.53],['Shivtirth Niwas',1037.8,266.7]]},
  359684098:{front:2,height:8.5,draw:lalit,doors:[
    ['S. P. Stationers',1055.3,270.8,.27,.74,.4],['Lalit Estate',1058.2,271,0,1,0,.4]]},
  359684085:{front:2,height:10.2,draw:bags,doors:[
    ['Big Bag',1078.2,273,.24,.593,.38],['Firstcry',1071.8,270.8,.606,1,.25],['Shivkrupa Complex',1075.3,272,0,1,0,.25]]},
  359684112:{front:2,height:14.7,draw:yashoda,doors:[
    ['Bhanwar Rathore Design Studio',1110.8,291.3,.122,.87,.39,.583],
    ['The Laptop Care',1112.3,291.7,.384,.536,.668],['Lensworld Optic',1108.4,290.4,.536,.673,.668],
    ['Cotton Kurta',1104.4,288.8,.673,.838,.668],['Eden Aisle Spa',1100.3,287.2,.838,1,.668],
    ['Shriram Yashoda Complex',1110.8,291.3,0,1,0,.39]]},
  359698608:{front:0,name:'Kotak Mahindra Bank',height:8.8,draw:telecom,doors:[
    ['The Aesthetic Art',1153.6,240.4,0,1,0,.48],['Kotak Mahindra Bank',1154.2,241,0,1,.48],
    ['Xiaomi',1157.2,254.6,0,.325,.458,1,9],['HP World',1159.6,257.3,.325,.636,.458,1,9],
    ['Dell Technologies',1162.1,260,.636,1,.458,1,9],['Grace Optics',1164.6,263.6,0,.333,.458,1,10],
    ['New Poona Bakery',1167.9,267.4,.333,.749,.458,1,10]]},
  359698497:{front:3,height:18.8,draw:signet,doors:[
    ['Assimilate Technologies',1187.6,280,0,1,.447,.62],['Simnan Natural Furniture',1187.6,280,0,1,.62,.768],
    ['Venus Traders',1188.7,284.3,.486,1,.768],['Cap Aries Express',1194.7,289.4,0,.5,.768,1,4],
    ['Signet Corner',1186.7,277.7,0,1,0,.447]]},
  1389286891:{front:2,height:28.7,draw:ramanujan,doors:[['Malpani Ramanujan',1170.2,325.6]]}
};
