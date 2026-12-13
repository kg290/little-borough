// At the bend before the bypass, the glass wall and the low retail podium
// have different rhythms. Numbers below refer to edges of exterior(b.poly).
function businessPark(a,edge){
  const {r,w,h,text,glass,wash,poly,display,figure,white,ink,night}=a;
  const front=edge===1,side=edge===0,podium=h*.635;
  const panes=Math.max(2,Math.round(w/18));
  glass(0,0,w,podium,panes,14,front?'#86bef0':'#719fc1',front?'#5796bc':'#274864');
  // Two horizontal gaskets terminate at a recessed, two-storey balcony.
  for(const y of [h*.146,h*.515]){
    r(0,y,w,3,ink);r(0,y-1,w,1,white);r(0,y+3,w,1,'#dcf3fe');
  }
  if(front){
    const x=w*.367,l=w*.30,y=h*.17;
    r(x-2,y-2,l+4,podium-y+3,'#c6dbdc');
    wash(x,y,l,podium-y,'#121821','#393431');
    poly('#101520',x,y,x+l,y,x+l*.87,y+h*.041,x+l*.085,y+h*.041);
    r(x+l*.43,h*.412,4,h*.23,'#564437');
    poly('#423731',x,h*.359,x+l*.964,h*.358,x+l*.884,h*.398,x+l*.04,h*.401);
    r(x,h*.336,l*.952,h*.027,'#9c8c74');r(x,h*.335,l*.952,2,white);
    r(x,h*.298,l*.952,h*.039,'#879d9e75');r(x,h*.298,l*.952,1,'#d2deda');
    for(let i=1;i<7;i++)r(x+i*l*.136,h*.298,1,h*.038,'#2c3639');
    if(night)for(const t of [.16,.44,.72])r(x+l*t,y+8,8,1,'#ffe0a6');
  }else if(side){
    // From the bypass the recessed western stair core splits the glass.
    r(w*.336,0,w*.304,podium,'#101921af');
    for(const t of [.33,.638]){r(w*t,0,2,podium,'#b0c1c7');r(w*t+2,0,1,podium,ink);}
    for(let i=1;i<6;i++)r(w*.35,podium*i/6,w*.266,2,'#172232');
  }
  if(edge===4||edge===5||edge<0){
    glass(0,podium,w,h-podium,panes,6,'#768997','#344b54');
    r(w*.42,podium,w*.11,h-podium,'#596060');
    return;
  }
  const canopy=h*.607,store=h*.721;
  r(0,canopy,w,h-canopy,'#25292b');
  wash(0,canopy,w,store-canopy,'#565451','#272c32');
  r(0,canopy,w,4,white);
  for(let i=4;i<store-canopy-5;i+=4)r(0,canopy+i,w,1,'#181e2469');
  r(0,store-3,w,3,'#af9e7c');
  display(0,store,w,h-store,side?'food':'glass');
  for(let j=0;j<panes;j++){
    const x=w*j/panes;
    r(x,store,w/panes,h-store,j%2?'#56818553':'#948f7963');
    r(x,store+h*.103,w/panes,h*.055,'#c5d7c370');
    r(x,store,2,h-store,'#232527');
    if(!side&&j%3===2)figure(x+w/panes*.5,h*.962,h*.062,j%2?'#c7b8a1':'#894037');
  }
  for(const t of front?[.035,.35,.705,.965]:[.04,.59,.953]){
    const x=w*t;
    r(x-4,store,10,h-store,'#45312c');r(x-3,store,7,h-store,'#815c3e');
    r(x-1,store,2,h-store,'#caa36f');r(x+3,store,1,h-store,'#9c7351');
  }
  wash(0,store,w,12,'#181919bb','#13161b00');
  if(side){
    const q=w*.48,y=h*.81;
    r(w*.12,store,w*.69,25,'#293739');
    text('BLUE TOKAI',q,store+12,w*.63,14,'#ebe8cf');
    for(let i=-12;i<=12;i++){
      const width=Math.sqrt(144-i*i);
      r(q-width,y+i,2*width,1,'#69b9c9');
    }
    poly('#f2efe0',q-8,y-4,q,y-1,q+9,y-6,q+4,y+2,q-2,y+7,q-1,y+2);
  }else if(front||edge===3){
    const word=front?'WESTSIDE':'वेस्टसाइड',size=Math.min(w*.1,h*.061);
    const x=w*(front?.605:.51);
    text(word,x+1,store+h*.062,w*.57,size,'#181d28');
    text(word,x,store+h*.058,w*.57,size,'#fffce3');
  }
  for(let k=1;k<=4;k++)r(0,h-k*2,w,1,'#918774');
}

// Left to right as seen from Baner Road. Use the same bay divisions for
// the windows, their signs and picking. The two watch pins share one shop.
const bays=[
  ['Raymond',-454.3,-203.4,.108,'#ac2934','dress'],
  ['Jockey Exclusive Store',-460,-206.8,.223,'#171922','dress'],
  ['Just In Time',-465.1,-209.8,.335,'#cdc5b3','gold'],
  ['Merwans Cake Stop',-471.9,-213.9,.463,'#c7baa4','food'],
  ['Samsonite',-478.8,-218.1,.605,'#1b1922','glass'],
  ['Naturals',-486,-222.5,.746,'#40484c','food'],
  ['Yuuna',-492.8,-226.6,.87,'#d5a136','dress'],
  ['Third Wave Coffee Roasters',-499,-230.3,1,'#e1ded3','food']
];
function bay(a,i,top){
  const {w,h,r,display,sign,text,ink,white,night}=a;
  const [name,,,right,color,kind]=bays[i],left=i?bays[i-1][3]:0;
  const x=w*left+3,size=(right-left)*w-6,m=x+size/2;
  const band=(h-top)*.31,y=top+band;
  display(x,y,size,h-y,kind);
  sign(x,top,size,band,color,'');
  if(i===0)text('Raymond',m,top+band*.5,size*.84,band*.61,'#ffe1ce');
  if(i===1){
    text('जॉकी',x+size*.22,top+band*.52,size*.36,band*.47);
    text('JOCKEY',x+size*.715,top+band*.51,size*.47,band*.41);
  }
  if(i===2){
    text('जस्ट इन टाइम',m,top+band*.28,size-7,band*.39,'#554f46');
    text('JUST IN TIME',m,top+band*.74,size-6,band*.44,'#383734');
    for(const u of [x-1,x+size-10]){
      r(u,y,11,h-y,ink);r(u+1,y+4,9,2,'#8394ac');
      r(u+1,y+12,9,8,'#73869c');r(u+2,y+13,7,6,'#293441');
      r(u+5,y+13,1,4,white);r(u+5,y+16,3,1,white);
    }
  }
  if(i===3){
    text('मेरवन्स',m,top+band*.44,size*.64,band*.51,'#a4441b');
    text('CAKE STOP',m,top+band*.801,size*.52,band*.24,'#89322e');
    for(const u of [x+3,x+size-11]){
      r(u+1,top+4,6,band-8,white);r(u,top+3,8,4,white);r(u,top+9,8,2,'#b73832');
    }
  }
  if(i===4){
    text('सॅमसोनाइट',x+size*.247,top+band*.5,size*.42,band*.43);
    text('Samsonite',x+size*.73,top+band*.5,size*.49,band*.42);
    for(let j=0;j<4;j++){
      const u=x+size*(.08+.218*j);
      r(u+3,h-30,6,9,'#999995');r(u+4,h-29,4,6,ink);
      r(u,h-23,size*.145,17,['#506887','#855850','#b5914e','#738582'][j]);
      for(let k=2;k<size*.14;k+=3)r(u+k,h-22,1,14,'#24263759');
    }
  }
  if(i===5){
    const green=night?'#7be282':'#63b967';
    text('NATURALS',x+size*.72,top+band*.23,size*.44,band*.27,green);
    text('नॅचरल्स',m,top+band*.66,size*.82,band*.6,green);
  }
  if(i===6)text('YUUNA',m,top+band*.51,size*.68,band*.48,'#473835');
  if(i===7)text('THIRD WAVE COFFEE',m,top+band*.51,size*.9,band*.49,'#273844');
}

function techPark(a,edge){
  const {r,w,h,glass,ink,white,line,night,random}=a;
  const front=edge===4,base=h*.642,top=h*.898;
  const columns=Math.max(3,Math.round(w/19));
  glass(0,0,w,base,columns,23,front?'#a1a1be':'#758aa0','#425778',true);
  if(front){
    r(w*.47,0,w*.39,base,'#00546046');r(w*.47,0,2,base,ink);
    r(w*.86,0,3,base,'#243444');r(w*.86+2,0,1,base,'#b9d0dd');
  }
  r(0,base,w,h-base,night?'#192434':'#43494d');
  for(let j=0;j<15;j++)for(let k=0;k<columns;k++){
    const x=k*w/columns,y=base+j*(top-base)/15;
    r(x,y,w/columns-1,(top-base)/15-1,random()<.48?'#8996a013':'#151c270f');
  }
  for(const v of [.731,.818]){
    const x=front?w*.527:0,width=front?w*.473:edge===5?w*.27:w;
    r(x,v*h,width,h*.024,'#aaa9a0');r(x+2,v*h+2,width-3,h*.024-4,'#13161d');
    for(let i=4;i<h*.024-2;i+=3)r(x+2,v*h+i,width-4,1,'#5f5244');
  }
  if(!front){
    for(let i=4;i<w;i+=8)r(i,top,4,h-top,'#232c34');
    r(0,top,w,3,'#20242a');r(0,h-3,w,3,'#86847f');
    return;
  }
  // Slender stainless letters on the dark slate, left of the paired vents.
  for(const [u,v,x,y] of [
    [0,1,.12,0],[.12,0,.24,1],[.06,.59,.19,.59],
    [.57,0,.32,0],[.32,0,.32,.47],[.32,.47,.55,.47],[.55,.47,.55,1],[.55,1,.3,1],
    [.63,0,.89,0],[.76,0,.76,1],[.96,1,.96,0],[.96,0,1.18,0],[1.18,0,1.18,.48],[1.18,.48,.96,.48]
  ]){
    const tx=t=>w*(.04+t*.088),ty=t=>h*(.677+t*.055);
    line(tx(u)+2,ty(v)+2,tx(x)+2,ty(y)+2,ink,3);
    line(tx(u),ty(v),tx(x),ty(y),white,Math.max(1,h*.0035));
  }
  for(let i=0;i<bays.length;i++)bay(a,i,top);
}

function resort({w,h,r,line,wash,night,ink},edge){
  const wall=night?'#9a948e':'#dedaca',lit=night?'#d2c1a4':'#f5f2df';
  r(0,0,w,h,wall);
  const corner=edge>=8&&edge<=16;
  wash(0,0,w,h*.106,'#343535','#635d55');
  for(let i=0;i<3;i++){
    const y=h*(.149+i*.287),rows=h*.173,x=w*.085,width=w*.83;
    r(x,y,width,rows,'#282c30');
    const n=Math.max(1,Math.round(width/17));
    for(let j=0;j<n;j++){
      const u=x+width*j/n;
      r(u+1,y+1,width/n-2,rows-2,night&&j%4===2?'#dea35c':i===2?'#2e363c':j%2?'#77726b':'#666761');
      r(u,y,1,rows,'#b3b0a8');r(u,y+rows*.33,width/n,1,wall);
    }
    const lip=y+rows+1;
    r(0,lip,w,h*.035,lit);wash(0,lip+h*.035,w,6,'#13141b99','#13141b00');
    if(corner&&i===1){
      // A half-round fanlight rises above the middle window on each bay.
      for(let j=0;j<width;j++){
        const rise=Math.sqrt(Math.max(0,1-((j-width*.5)/(width*.177))**2))*h*.058;
        r(x+j,y-rise,1,rise,'#565756');r(x+j,y-rise-5,1,4,lit);
        r(x+j,y-rise-6,1,1,'#817464');r(x+j,y-rise-1,1,1,'#433932');
      }
      line(w/2,y-rows*.33,w/2,y+rows,wall);
    }
  }
  if(edge===8||edge===11||edge===6){
    for(const t of [.18,.391]){
      const x=w*t,y=h*.245,d=Math.min(w*.178,h*.093);
      r(x+1,y+2,d,d*.77,ink);r(x,y,d,d*.77,'#b8b7b0');
      r(x+2,y+2,d*.52,d*.5,'#474747');r(x+3,y+3,d*.33,1,'#9b988d');
      for(let i=0;i<3;i++)r(x+d*.65,y+2+i*2,d*.25,1,'#757777');
    }
  }
  r(0,h*.941,w,h*.059,'#766959');
  if(w>30){r(0,h*.062,4,h*.87,lit);r(w-5,h*.062,4,h*.87,wall);}
}

function creamStone(a,edge){
  const {w,h,r,ink,text,wash,display}=a;
  r(0,0,w,h,'#927658');
  for(let i=0;i<5;i++)r(0,.20*i*h,w,1,'#574638');
  if(edge===3){display(4,h*.35,w-8,h*.65,'shut');return;}
  if(edge!==0)return;
  for(const x of [.099,.344]){
    r(w*x,h*.342,w*.19,h*.66,ink);
    for(let i=0;i<h*.533;i+=3)r(w*x,h*.467+i,w*.19,2,'#8b6041');
    wash(w*x,h*.34,w*.19,h*.49,'#1815199c','#18151900');
  }
  display(w*.676,h*.274,w*.27,h*.726,'food');
  r(w*.716,1,w*.19,h*.31,'#361d20');
  text('cream',w*.813,h*.097,w*.16,h*.152,'#f5e4dc');
  text('stone',w*.813,h*.243,w*.16,h*.163,'#f4698c');
}

function darshan({w,h,r,white,ink,glass,wash,text,display,night},edge){
  const wall=night?'#7b756a':'#e2dccc';
  r(0,0,w,h,wall);
  r(0,0,w,h*.047,'#282727');
  if(edge!==0){
    for(let j=0;j<2;j++)glass(.22*w,h*(.14+.27*j),w*.67,h*.14,4,1,'#95a491','#343e43');
    display(.19*w,h*.72,w*.55,h*.28,'shut');
    return;
  }
  // A shallow black cap and four canvas blinds sit over the continuous
  // first-floor ribbon. The two round orange discs overlap on the left pier.
  for(const y of [.112,.41]){
    glass(.152*w,y*h,.764*w,h*.167,8,1,'#8b978b','#2a373b');
    r(.14*w,y*h-2,w*.785,2,white);
    wash(w*.14,h*y,w*.785,h*.06,'#1f211f96','#4a4e4d00');
  }
  for(let i=0;i<4;i++){
    const x=w*(.15+.19*i),y=.097*h,drop=h*(i===2?.144:.123);
    wash(x,y,w*.19-2,drop,'#888274','#c1b49f');
    r(x,y+drop,w*.19-1,2,'#efe1c7');r(x-1,y,2,drop+2,ink);
  }
  for(const y of [.308,.622]){
    r(w*.127,h*y,w*.81,h*.048,white);
    wash(w*.128,h*(y+.048),w*.81,h*.07,'#2827277a','#34343400');
  }
  display(w*.065,h*.69,w*.89,h*.31,'food');
  r(w*.062,h*.688,w*.894,h*.312,'#1d302cb0');
  for(const t of [.064,.153,.24,.58,.91])r(w*t,h*.69,w*.017,h*.31,'#34403c');
  r(w*.066,h*.773,w*.181,h*.226,'#273b37');
  for(let x=w*.066;x<w*.244;x+=3)r(x,h*.78,1,h*.22,'#425852');
  r(w*.07,h*.79,w*.053,h*.054,'#b84f37');
  r(0,0,.16*w,h*.676,wall);r(w*.02,0,2,h*.686,'#998d7e');
  for(const [u,v,word] of [[.108,.094,'दर्शन'],[.057,.286,'Darshan']]){
    const radius=h*.088,x=w*u,y=h*v;
    for(let j=-Math.floor(radius);j<=radius;j++){
      const d=Math.sqrt(radius*radius-j*j);
      r(x-d+1,y+j+1,d*2,1,'#773b29');r(x-d,y+j,d*2,1,'#d97e50');
    }
    text(word,x,y,radius*1.65,radius*.69,'#ffe9c7');
  }
  text('दर्शन',w*.94,h*.079,w*.116,h*.08,'#b64926');
}

function roadsideShelter({r,w,h,ink},edge){
  r(0,0,w,h,'#5e5248');
  r(0,h*.19,w,h*.73,'#8f9390');
  if(edge===0)r(w*.58,h*.325,w*.21,h*.45,'#954732');
  for(const t of [0,.33,.66,.97])r(w*t,0,w*.027,h,ink);
  for(const t of [.31,.72,.952])r(0,t*h,w,1,ink);
  r(0,0,w,h*.19,'#a98c70');
  for(let j=0;j<w;j+=5)r(j,0,1,h*.19,'#6c5c54');
  r(0,h*.19,w,2,'#584336');
}

function inteliment(a,edge){
  const {r,w,h,white,glass,sign,display,text,poly}=a;
  r(0,0,w,h,white);
  const digital=edge===3||edge===0;
  for(let j=0;j<4;j++){
    const y=h*(.091+j*.177);
    glass(w*.071,y,w*.858,h*.109,Math.max(2,Math.round(w/36)),1,'#94b6c9','#425e75');
    r(0,y+h*.11,w,2,'#756c61');
  }
  if(!digital){display(2,h*.77,w-4,h*.23,'shut');return;}
  const u=.093*w,t=Math.min(.05*w,.054*h);
  for(const [word,v] of [['rubiscape',.047],['Inteliment',.235]]){
    const y=h*v;
    poly('#4382a9',u,y,u+t*.55,y-t*.56,u+t,y,u+t*.46,y+t*.49);
    poly('#b56544',u,y,u+t*.5,y-t*.49,u+t*.5,y+t*.3);
    text(word,w*.46,y,w*.54,h*.058,'#413f48');
  }
  display(3,h*.814,w-6,h*.186);
  sign(0,h*.746,w,h*.072,'#682454','Karnataka Bank',white,.74);
  if(edge===3)sign(w*.78,h*.834,w*.2,h*.067,'#76226a','ATM');
  for(let j=1;j<=4;j++)r(w*.05,h-j*2,w*.91,1,'#ac9983');
}

export const highway={
  530735239:{name:'Amar Business Park',front:1,corner:[1,2,3],draw:businessPark,doors:[
    ['Blue Tokai Coffee Roasters',-458,-246,0,1,.616,1,0],
    ['Westside',-434.2,-235.2,0,1,.605],
    ['Amar Business Park',-411,-213,0,1,0,.605,2]]},
  1122248434:{name:'Amar Sadanand Tech Park',front:4,draw:techPark,doors:[
    ...bays.map(([name,x,y,end],i)=>[name,x,y,i?bays[i-1][3]:0,end,.891]),
    ['Amar Sadanand Tech Park',-450.2,-198.2,0,1,0,.891]]},
  359911344:{name:'Sadanand Resorts',front:8,corner:[6,7,8,9,10,11,12,13,14,15,16],draw:resort,doors:[
    ['Sadanand Resorts',-542.2,-250.7]]},
  652379170:{name:'Cream Stone',front:0,draw:creamStone,doors:[['Cream Stone',-489.5,-261.4]]},
  // The adjacent, taller Darshan building is missing in OSM. Pull the
  // corners of the corroborated roof in to leave both service lanes clear.
  [-529]:{name:'Darshan',height:9.4,front:0,draw:darshan,
    poly:[[-528.2,-277.8],[-512.3,-276.4],[-511.3,-287.3],[-527.2,-288.8]],
    doors:[['Darshan',-525.5,-275.9]]},
  1290673698:{front:0,draw:roadsideShelter,doors:[]},
  359738785:{name:'Inteliment House',height:17.7,front:3,corner:[0,3],draw:inteliment,doors:[
    ['Karnataka Bank',-369.3,-177,0,1,.73],['Rubiscape',-369.3,-175.9,0,1,0,.17],
    ['Inteliment House',-369.3,-177,0,1,.17,.73]]}
};
