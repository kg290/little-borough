// Shared wall art and tap bounds. The numbers describe fractions of the
// directed exterior edge, so neither camera nor texture resolution moves a shop.
const cream='#fff1ce', charcoal='#19282e', shade='#18223170', brass='#deb16a';
function directory(edge,x,y,w,h,colour,rows){
  return {edge,x,y,w,h,colour,rows};
}
const fronts={
  359935319:{edge:3,paint:imperio,y:.61,
    pick:(u,v)=>v<.65?undefined:u<.36?'Soy Affair Chinese Bistro':u>.64?'Toast Office by Soy Affair':'FabHotel Imperio'},
  359935310:{edge:3,paint:rustle,full:true,
    pick:(u,v)=>v>.19?'The Rustle Nest':undefined},
  1389631762:{edge:0,paint:feast,full:true,
    pick:(u,v)=>v>.49&&u<.82?'Feast India Co.':undefined},
  // The gym is at the opposite end of the same long plot as the south Indian counter.
  1389631780:{edge:1,paint:taiso,pick:(u,v)=>u>.58?'Taiso Fitness Baner':undefined},
  // Secondary directories share a street entrance. Each plaque opens the
  // corresponding company rather than assigning floors by its height on screen.
  359567759:directory(11,.665,.65,.286,.155,'#16413e',[
    ['AIXIAL','Aixial Group'],['OceanX','OceanX Global'],['Square Yards','Square Yards'],['Syngenta Foundation','Syngenta Foundation India']
  ]),
  359770208:directory(8,.047,.49,.17,.154,'#243346',[
    ['AMEYA','Ameya Finishing Solutions'],['Satya Support','Satya Support'],['Star Estate','Star Estate']
  ]),
  652379169:directory(6,.588,.615,.381,.15,'#263846',[
    ['Smartworks','Smartworks Pride Gateway'],['EmBrio IVF','EmBrio IVF Centre'],['HOLTEC','Holtec Asia']
  ]),
  1389330294:directory(1,.16,.336,.335,.193,'#302839',[
    ['ARETOVE','Aretove Technologies'],['Regus','Regus · 45 Baner Street'],['Kodesk','Kodesk · 45 Baner Street'],['Symtrax','Symtrax Software Private Limited']
  ]),
  359719405:directory(0,.055,.51,.205,.067,'#1e435a',[['CloudMoyo','CloudMoyo']]),
  359786462:directory(0,.043,.257,.35,.191,'#17475a',[
    ['FIOR MARKETS','Fior Markets'],['Brainy Insights','The Brainy Insights']
  ]),
  1389330295:directory(6,.155,.713,.565,.096,'#23595b',[['ONP SILVER HOMES','ONP Silver Homes']]),
  359931897:directory(2,.53,.635,.362,.096,'#215863',[['Sanctus Healthcare','Sanctus Healthcare']]),
  1389631760:directory(3,.365,.535,.593,.082,'#203753',[['101 · ACUTUS','Acutus Business Advisors LLP']]),
  1122248413:directory(2,.357,.41,.61,.097,'#622d48',[['GLOW SKIN','Glow Skin Laser Hair Clinic']])
};
// The lane-facing doors of the two low buildings turn away from Overview.
// Carry their materials around the corner, with a directory on the hotel end.
const hotelEnd=directory(0,.06,.625,.85,.21,'#622d28',[
  ['SOY AFFAIR','Soy Affair Chinese Bistro'],['TOAST OFFICE','Toast Office by Soy Affair']
]);
const cafeEnd={full:true,paint:patio,pick:(u,v)=>v>.19?'The Rustle Nest':undefined};
const ikonEnd={full:true,paint:feast,pick:()=>undefined};
const exoriaRooms=[
  ['OLYMPIA','Olympia Gym & Fitness Zone','#bc472a','#e99e3f'],
  ['VIRTUAL ZONE VR','Virtual Zone VR','#41256e','#5cd8dd'],
  ['Homzinterio','Homzinterio','#794739','#ffcf6e']
];
const exoriaBlock={full:true,paint:exoria,pick:(u,v)=>{
  const floor=Math.floor((v*160-6)/38);
  return exoriaRooms[floor]?.[1]||'Exoria Business Centre';
}};
const exoriaEnd={full:true,paint:exoria,pick:()=>'Exoria Business Centre'};
const axisBlock={full:true,paint:axis,pick:(u,v)=>{
  if(v>=.70&&v<.77){
    if(u>=.15&&u<.4)return 'Pyramid Lifestyle';
    if(u>.6&&u<=.85)return 'UTS Global';
  }
  return 'Pyramid Axis';
}};
const axisEnd={full:true,paint:axis,pick:()=>'Pyramid Axis'};
export function coreFront(id,edge){
  if(id===359935319&&edge===0)return hotelEnd;
  if(id===359935310&&edge>=0&&edge<3)return cafeEnd;
  if(id===1389631762&&edge>0&&edge<4)return ikonEnd;
  if(id===1389631745)return edge===1?exoriaEnd:exoriaBlock;
  if(id===1567159823)return edge===1||edge===2?axisEnd:axisBlock;
  const face=fronts[id];
  return face?.edge===edge?face:undefined;
}
export function coreName(face,u,v){
  if(face.pick)return face.pick(u,v);
  const {x,y,w,h,rows}=face;
  if(u>=x&&u<x+w&&v>=y&&v<y+h)return rows[Math.floor((v-y)*rows.length/h)]?.[1];
}

// Work in local design pixels. Round both boundaries so a downscaled window
// does not leave seams against the neighbouring door in Overview.
function brush(g,width,height,night){
  const lit=night>.27;
  const blue=lit?'#203647':'#62838a', dark=lit?'#101b26':'#263639',light=lit?'#ffdb8a':cream;
  function scale(W,H){
    const X=x=>Math.round(x*width/W),Y=y=>Math.round(y*height/H);
    function r(x,y,w,h,colour){
      const a=X(x),b=Y(y),u=X(x+w),v=Y(y+h);
      if(u<=a||v<=b)return;
      g.fillStyle=colour;g.fillRect(a,b,u-a,v-b);
    }
    function label(text,x,y,w,h,colour=light){
      const span=X(w);
      if(span<9)return;
      g.font='bold '+Math.max(4,Y(h))+'px "Nirmala UI","Segoe UI",sans-serif';
      g.fillStyle=colour;g.textAlign='center';g.textBaseline='middle';
      g.fillText(text,X(x),Y(y),span);
    }
    function pot(x,y,k=1){
      r(x-4*k,y-5*k,8*k,5*k,lit?'#743833':'#ad5a35');
      r(x-5*k,y-6*k,10*k,2*k,'#ec985c');r(x-2*k,y-5*k,k,4*k,'#ffcb8970');
      for(const i of [-2,0,2]){
        const s=i===0?3:0;
        r(x+(i-1)*k,y-(12+s)*k,2*k,(6+s)*k,'#243e2c');
        r(x+(i*2-2)*k,y-(14+s)*k,4*k,5*k,lit?'#265241':'#52804b');
        r(x+(i*2-2)*k,y-(15+s)*k,3*k,2*k,lit?'#619453':'#9ab84c');
      }
    }
    function pendant(x,y,fall,colour=brass){
      r(x,y,1,fall,charcoal);r(x-2,y+fall,5,2,colour);
      r(x-3,y+fall+2,7,2,colour);r(x-2,y+fall+4,5,1,light);
      if(lit){r(x-4,y+fall+3,9,5,'#ffc05e33');r(x-1,y+fall+5,3,1,cream);}
    }
    function door(x,y,w,h){
      r(x,y,w,h,charcoal);r(x+1,y+1,w-2,h-1,blue);
      for(const left of [x+2,x+w/2+1]){
        r(left,y+2,w/2-3,h-4,lit?'#764634':'#30484d');
        r(left,y+2,w/2-3,2,lit?'#e8a05e':'#739898');
        r(left+1,y+4,1,h-7,'#daf7eb41');r(left,y+h*.38,w/2-3,1,'#ffe2bb8c');
      }
      r(x+w/2-.5,y,1,h,charcoal);
      for(const dx of [-2,2])r(x+w/2+dx-.5,y+h*.55,1,5,brass);
      r(x,y+h-1,w,1,'#d4c3a1');
    }
    return {r,label,pot,pendant,door,lit,light,dark,blue};
  }
  return scale;
}

// Opposite doors of the same hotel lobby. Keep the rooms, existing parapet
// and balcony shadows from the base elevation.
function imperio(scale){
  const {r,label,pot,door,lit,light,dark}=scale(216,140);
  r(0,86,216,5,lit?'#443534':'#9f7866');r(2,86,212,1,'#eed9b6');
  r(0,91,216,49,'#624331');r(0,91,216,2,'#c8a485');r(0,93,216,2,shade);
  r(77,94,62,44,lit?'#372a27':'#845f4d');
  for(let i=0;i<15;i++)r(78+i*4,96,1,40,'#c99a728f');
  r(81,94,54,10,'#203d75');label('FABHOTELS',108,99,46,7,'#ffc664');
  r(84,104,48,8,cream);label('IMPERIO',108,108,40,7,'#833327');
  door(92,113,32,25);
  for(const x of [83,132]){
    r(x-2,116,5,7,dark);r(x-1,117,3,5,light);r(x-1,125,3,11,'#54463f');
    r(x-2,124,5,2,brass);
  }
  // Red paper lanterns, vertical wood trim and a row of bowls in the bistro.
  r(2,94,73,43,'#311d23');r(4,96,69,12,lit?'#9a2729':'#7c2025');
  r(4,96,69,1,brass);r(4,107,69,1,brass);label('SOY AFFAIR',38,102,57,9);
  r(6,110,64,25,lit?'#79422f':'#422b27');
  for(const x of [11,28,45]){
    r(x,110,1,5,charcoal);r(x-3,114,7,6,'#bb3325');r(x-2,113,5,8,lit?'#ff743f':'#e94b29');
    r(x-1,114,1,6,light);r(x-2,121,5,1,brass);r(x,122,1,2,'#cf4133');
    r(x-4,126,12,9,'#692b29');r(x-6,129,14,2,'#d09254');r(x-2,131,2,5,dark);
    r(x-1,127,5,2,cream);r(x-2,126,7,1,'#ff9650');
    r(x+7,110,1,26,charcoal);
  }
  door(54,110,15,27);pot(7,138,.8);
  // Café window with pastry trays, coffee machine and a striped canopy.
  r(141,94,73,44,lit?'#69442e':'#6c4730');r(143,96,69,11,'#ffdfa6');
  label('TOAST OFFICE',177,102,61,8,'#663a23');
  r(144,109,66,27,lit?'#aa6337':'#64412d');
  door(146,109,16,28);
  r(166,118,23,18,'#a77a4f');r(167,119,21,13,dark);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const x=168+i*5,y=120+j*6;
    r(x,y+1,4,3,'#b65e2c');r(x+1,y,2,2,'#ffd587');r(x,y+4,5,1,light);
  }
  r(189,127,19,9,'#c2844b');r(190,118,15,9,charcoal);r(190,118,15,4,'#bbcbbe');
  for(const x of [192,198]){r(x,125,4,2,cream);r(x+1,116,3,2,light);}
  for(let j=0;j<14;j++){
    const x=143+j*5;
    r(x,107,5,6,j%2?'#e1ac78':'#ad5538');
    r(x+1,113,3,1,j%2?'#ffda98':'#e6985a');
  }
  for(const x of [164,189,208])r(x,114,1,22,'#c6dece65');
  pot(210,138,.85);r(1,138,214,2,'#bdae9c');
}

// The garden café occupies a low bungalow. Painted trellis, bakery case and
// trailing foliage follow the two faces visible from the lane and the south.
function rustle(scale){
  const {r,label,pot,pendant,door,lit,light,dark}=scale(124,54);
  const timber=lit?'#663425':'#9f5935',leaf=lit?'#17433d':'#376b46';
  r(0,0,124,54,dark);r(2,2,120,49,lit?'#452e27':'#e0c6a3');
  for(let j=0;j<4;j++){
    r(2,1+j*2,120,2,j%2?'#794328':timber);
    for(let x=3+j%2*4;x<121;x+=8)r(x,1+j*2,1,2,'#512824');
  }
  r(0,9,124,2,charcoal);r(5,22,114,29,lit?'#bc7135':'#513326');
  for(let i=0;i<7;i++){
    const x=i*17+9;
    r(x,24,12,25,lit?'#653927':'#342d28');
    r(x,24,12,1,light);r(x,37,12,1,'#8e644f');
    r(x,42,12,4,'#997452');r(x+4,45,3,4,charcoal);
    if(i>3){r(x+3,40,6,2,cream);r(x+5,38,2,2,'#8a9e4a');}
    r(x+1,26,1,16,'#c3e7d239');r(x+13,22,2,28,timber);
    pendant(x+5,22,4+i%2*2);
  }
  r(11,36,31,13,'#a18461');r(12,37,29,9,'#183836');
  for(let i=0;i<5;i++){
    const x=13+i*5.5;
    r(x,40,5,3,'#9e5031');r(x+1,39,3,2,'#ffcb7c');r(x+2,38,1,2,light);
    r(x,43,5.5,1,cream);
  }
  for(const x of [13,27,39])r(x,37,1,9,'#f7f2a580');
  door(49,23,24,28);
  r(78,44,42,8,'#86573a');r(77,43,43,2,'#c49061');
  for(let x=79;x<118;x+=4)r(x,45,1,6,'#422f24');
  r(1,51,122,3,'#867469');r(46,51,30,1,'#d2bd9e');
  r(0,10,124,13,'#1d473b');r(6,11,112,1,'#e0b269');r(6,21,112,1,'#bf9058');
  label('THE RUSTLE NEST',62,16.6,86,9,light);
  for(const x of [3,8,13,20,96,102,108,115,120]){
    const h=(x*7)%15+3;
    r(x,4,2,h,leaf);
    for(let j=1;j<h;j+=3){
      r(x-2+j%2,4+j,5,3,leaf);r(x-1,4+j,3,1,lit?'#7d9c51':'#9dc050');
      if((j+x)%3===0)r(x+1,4+j,2,2,'#ef7451');
    }
  }
  for(let x=19;x<107;x+=6)r(x,7+2*Math.sin(x/12),2,2,light);
  for(const x of [8,44,78,114])pot(x,53,x%3===2?1.2:.85);
}

function patio(scale,edge){
  const W=edge===1?124:88;
  const {r,pot,pendant,label,lit,light,dark}=scale(W,54);
  const timber=lit?'#603325':'#915533';
  r(0,0,W,54,dark);r(2,1,W-4,50,lit?'#592c27':'#d7b58a');
  for(let i=0;i<4;i++)r(1,1+i*2,W-2,1,timber);
  for(let x=7;x<W-15;x+=18){
    r(x,22,16,27,timber);r(x+1,23,14,25,lit?'#814129':'#314541');
    r(x+1,24,14,1,light);r(x+1,37,14,1,timber);r(x+2,26,1,13,'#bee3db6e');
    pendant(x+8,22,5);
    r(x+2,42,12,2,'#d79e74');r(x+7,44,2,5,dark);r(x+5,40,4,2,cream);
  }
  r(0,9,W,14,'#1d473b');r(4,10,W-8,1,brass);r(4,21,W-8,1,brass);
  if(edge===1)label('THE RUSTLE NEST',W/2,16,87,9);
  else for(let i=0;i<11;i++){
    const x=i*7+9;
    r(x,11,1,3+i%3*2,charcoal);r(x-1,14+i%3*2,3,2,light);
  }
  r(0,49,W,4,timber);r(0,49,W,1,'#ac7b50');
  for(let x=3;x<W;x+=5)r(x,50,1,3,'#512824');
  for(const x of [4,W-5]){
    for(let i=0;i<6;i++){
      const u=x+(i*5)%6-3,y=5+i*4;
      r(u-2,y,6,5,'#24624a');r(u-2,y,4,2,lit?'#609044':'#abc35d');
      if(i%2===0)r(u,y+3,2,2,'#ef7651');
    }
    pot(x,53,.9);
  }
  for(let x=22;x<W-14;x+=18)pot(x,53,x%4===0?.7:1);
}

function feast(scale,edge){
  const W=edge%2?108:246,cols=edge%2?7:17;
  const {r,label,pot,pendant,door,lit,light,dark,blue}=scale(W,138);
  const wall=lit?'#5b6772':'#dac9ab',rail=lit?'#354b5d':'#706859',teak=lit?'#935237':'#b26842';
  r(0,0,W,138,wall);r(0,1,W,3,rail);r(0,4,W,2,shade);
  // Quiet glass office floors above the upper-ground dining room.
  for(let j=0;j<2;j++){
    const y=7+j*30;
    r(5,y,W-10,26,dark);
    for(let i=0;i<cols;i++){
      const x=7+i*13.8,glow=lit&&(i*23+11*j+edge)%7<3;
      r(x,y+1,12,23,glow?'#aa7747':blue);
      r(x,y+1,12,4,glow?'#ffd488':'#435662');
      r(x,y+16,12,6,glow?'#74422d':'#334a54');
      r(x+1,y+1,1,19,'#ddf6ed55');r(x,y+13,12,1,dark);
    }
    r(5,y+24,W-10,3,rail);r(4,y+24,W-8,1,'#d8ddcc');
  }
  for(const x of W===108?[2,46,100]:[2,64,132,197,238]){
    r(x,2,6,68,rail);r(x,2,4,65,wall);r(x,4,1,62,cream);
  }
  if(edge){
    r(0,66,W,61,'#192c2a');r(0,66,W,2,brass);
    for(let x=5;x<W-24;x+=25){
      r(x,76,22,42,lit?'#78412f':'#32454a');r(x,77,22,2,light);
      r(x,92,22,1,teak);r(x+2,80,1,34,'#d9fae566');
      for(let i=0;i<5;i++)r(x+i*4,104,2,18,rail);
      r(x,103,22,2,teak);r(x,119,22,3,teak);
    }
    r(W-32,3,26,129,dark);
    for(let x=W-30;x<W-7;x+=4){r(x,4,2,126,teak);r(x,4,1,126,brass);}
    if(edge===2)door(86,87,35,49);
    else {r(W-32,25,26,22,charcoal);label('DS',W-19,32,20,11);label('IKON',W-19,42,23,7);}
    r(0,135,W,3,rail);
    for(let x=10;x<W-8;x+=37)pot(x,135,1.1);
    return;
  }
  r(194,2,44,126,dark);
  for(let x=196;x<238;x+=4){r(x,3,2,119,teak);r(x,3,1,119,brass);}
  r(195,26,43,21,'#253535');label('DS',216,33,25,11);label('IKON',216,42,36,7);
  r(0,66,197,58,'#192c2a');r(0,66,197,2,brass);r(2,68,192,2,'#466758');
  r(28,68,135,14,'#203e38');label('FEAST INDIA CO.',95,75,115,11);
  for(const x of [14,177]){r(x-3,73,7,3,brass);r(x-2,76,5,2,light);r(x,70,1,3,'#f0ae6f');}
  for(let j=0;j<8;j++){
    const x=6+j*23;
    r(x,83,21,33,lit?'#97522f':'#704638');
    r(x+1,85,19,31,lit?'#6f3e28':'#422d2a');
    r(x,98,21,1,teak);r(x+2,86,1,23,'#fff5c14f');
    r(x+1,105,20,9,'#854333');r(x+2,107,18,2,'#c79560');r(x+9,109,3,7,dark);
    r(x+5,105,5,2,light);r(x+13,105,4,2,cream);
    pendant(x+10,83,5+j%3*2);
  }
  r(2,116,191,7,teak);door(78,84,33,35);door(200,91,32,34);
  for(let i=0;i<4;i++){
    r(72-i*3,119+i*4,46+i*6,4,rail);r(72-i*3,119+i*4,46+i*6,1,wall);
  }
  for(const x of [3,131]){
    r(x,109,60,1,brass);r(x,116,60,1,brass);
    for(let i=0;i<10;i++)r(x+i*6,109,1,14,'#303738');
    r(x,123,60,12,rail);r(x+3,124,55,3,dark);
  }
  for(const x of [10,33,63,125,168,188,238])pot(x,135,x%2===0?1.15:.9);
  r(0,135,246,3,wall);r(0,137,246,1,dark);
}

function taiso(scale){
  const {r,label,door,light,dark,lit}=scale(212,40);
  r(123,1,89,39,dark);r(124,2,87,10,'#162329');
  r(124,2,86,1,'#e59849');label('TAISO FITNESS',166,7,64,7,light);
  door(154,13,23,26);
  for(const x of [125,179]){
    r(x,13,29,25,lit?'#70584a':'#344f59');r(x,14,29,1,cream);
    for(let j=0;j<3;j++){
      const u=x+3+j*9;
      r(u,22,2,14,charcoal);r(u,21,8,2,dark);r(u-1,33,8,3,dark);
      r(u-1,20,3,2,'#b4a28a');r(u+6,19,2,5,'#f08b37');
    }
    r(x+14,13,1,26,dark);r(x+3,14,1,23,'#e6f0df5b');
  }
}

// Lane 4: the operators publish the three storeys in this order. Fit the
// display bays to each edge, keeping the doors and floor heights aligned.
function exoria(scale,edge){
  const W=edge%2?118:300,bays=edge%2?1:4;
  const {r,label,pot,door,pendant,lit,dark,light,blue}=scale(W,160);
  const stone=lit?'#5a5e6c':'#d6cdbf',rib=lit?'#314455':'#524b4a';
  r(0,0,W,160,rib);r(0,0,W,4,stone);r(0,4,W,2,dark);
  if(edge===1){
    r(2,6,W-4,151,dark);
    for(let j=0;j<3;j++){
      const y=6+38*j;
      for(let i=0;i<8;i++){
        const x=5+i*14;
        r(x,y+2,12,33,lit&&(i+j)%3===1?'#aa7554':blue);
        r(x+1,y+2,1,26,'#eadbd085');r(x,y+20,13,1,rib);r(x,y+28,13,6,shade);
      }
      r(3,y+34,112,4,stone);r(3,y+34,112,1,exoriaRooms[j][3]);
    }
    r(8,123,64,32,blue);door(84,125,23,32);
    for(let j=0;j<9;j++)r(8,124+3*j,64,2,rib);
    return;
  }
  for(let j=0;j<3;j++){
    const y=6+j*38,[title,,accent,colour]=exoriaRooms[j];
    r(3,y,W-6,38,dark);r(3,y+35,W-6,3,stone);
    r(4,y+34,W-8,1,'#2f2726');r(4,y+35,W-8,1,light);
    for(let i=0;i<bays;i++){
      const span=(W-49)/bays,x=5+i*span;
      r(x,y+2,span-3,31,lit?['#51312c','#251949','#613f30'][j]:blue);
      r(x,y+3,span-3,10,lit?accent:rib);r(x,y+13,span-3,1,colour);
      if(j===0){
        // Gym: steel racks, weights and mirrors in each display window.
        for(let f=0;f<3;f++){
          const u=x+4+f*17;
          r(u,y+19,2,13,dark);r(u+11,y+19,2,13,dark);r(u,y+17,13,2,dark);
          r(u-1,y+23,15,1,'#dbd9cd');r(u+1,y+21,2,5,dark);r(u+10,y+21,2,5,dark);
          r(u+4,y+30,6,2,colour);
        }
      }else if(j===1){
        // Violet partitions, lit headsets and paired game stations.
        for(let f=0;f<3;f++){
          const u=x+3+f*17;
          r(u,y+16,15,16,'#302242');r(u,y+16,14,1,colour);
          r(u,y+17,1,15,'#bb74c8');r(u+4,y+21,7,5,'#dbcbed');r(u+5,y+22,5,2,dark);
          r(u+6,y+26,3,6,'#745794');r(u+4,y+30,7,2,'#9776af');
        }
      }else{
        // A kitchen display, pendants and sample doors on the first floor.
        r(x+1,y+15,span-5,18,lit?'#c38853':'#b99973');
        r(x+2,y+23,span-8,9,'#755242');r(x+2,y+23,span-8,1,'#ffe6bc');
        for(let f=0;f<5;f++)r(x+3+f*9,y+25,8,6,f%2?'#657376':'#cc9060');
        for(const u of [9,26,43])pendant(x+u,y+14,2);
      }
      r(x+2,y+3,1,29,'#e3eff868');r(x+span*.5,y+14,1,19,dark);
    }
    r(5,y+2,W-50,11,accent);
    label(title,(W-40)/2,y+7.6,Math.min(W-55,104),9,light);
    r(W-41,y+2,35,31,'#172631');r(W-41,y+2,2,31,colour);
    label('0'+(3-j),W-23,y+18,26,17,colour);
    for(let f=0;f<3;f++)r(W-35,y+27+f*2,25,1,rib);
  }
  r(2,120,W-4,38,dark);r(3,120,W-6,11,'#302c2c');
  label('EXORIA BUSINESS CENTRE',W/2,125.6,Math.min(W-10,160),9);
  r(3,131,W-6,2,brass);
  for(let i=4;i<W-9;i+=11){
    r(i,133,9,22,lit?'#945630':'#43565b');r(i,134,9,1,light);r(i+1,136,1,17,'#c9eae776');
  }
  door(W*.5-15,132,30,26);
  for(const x of [8,W*.5-20,W*.5+20,W-8])pot(x,159,.85);
  r(0,158,W,2,stone);
}

// Pyramid Axis: deep blue curtain wall, pale horizontal ledges and bronze
// fins. Both listed offices have a labelled plaque at the lift lobby.
function axis(scale,edge){
  const W=[400,414,370,500][edge];
  const {r,label,pot,door,lit,dark,light}=scale(W,400);
  const trim=lit?'#647084':'#e4ddce',frames=lit?'#253341':'#3b5161';
  const panes=Math.round((W-8)/15),w=(W-8)/panes;
  r(0,0,W,400,frames);r(0,0,W,4,trim);r(0,4,W,3,dark);
  for(let j=0;j<14;j++){
    const y=7+j*23;
    for(let i=0;i<panes;i++){
      const x=4+w*i,glow=lit&&(j*11+i*3+edge)%17<6;
      const sky=lit?'#1b2d42':(i+j+edge)%5<2?'#537e94':'#446579';
      r(x,y,w-1,18,glow?'#97714e':sky);
      r(x,y+1,w-1,3,glow?'#ffd88a':lit?'#314358':'#7da1af');
      r(x,y+12,w-1,5,glow?'#704732':lit?'#182537':'#314559');
      r(x+1,y+2,1,15,'#d2edfa4a');r(x,y+8,w-1,1,'#1829416c');
    }
    r(1,y+18,W-2,4,trim);r(2,y+21,W-4,2,dark);
    r(1,y+18,W-2,1,lit?'#d5a961':'#fff4e0');
  }
  for(const u of [.057,.24,.75,.925]){
    const x=u*W;
    r(x-4,2,22,330,'#17253360');
    for(let j=0;j<3;j++){
      r(x+j*5,1,4,328,lit?'#783f28':'#975734');
      r(x+j*5,1,2,328,lit?'#c78956':'#edb475');
    }
  }
  if(edge===3||edge===1){
    r(.31*W,13,.38*W,27,'#263348');r(.31*W,39,.38*W,2,brass);
    label('PYRAMID AXIS',W/2,26,W*.34,17,light);
  }
  r(0,328,W,68,dark);r(0,328,W,3,trim);
  for(let x=6;x<W-13;x+=15){
    r(x,333,13,57,lit?'#774d35':'#446277');
    r(x+1,334,1,54,'#cff0ec66');r(x,337,13,2,light);r(x,375,13,2,frames);
  }
  if(edge===1||edge===2){
    for(let i=5;i<W-8;i+=28){
      r(i,330,8,66,frames);r(i,332,2,62,trim);r(i,375,7,2,brass);
    }
    r(0,392,W,8,trim);
    return;
  }
  r(.12*W,334,.76*W,13,'#283543');label('PYRAMID AXIS',W/2,340.4,116,11);
  for(const [u,name] of [[.15,'14 · PYRAMID LIFESTYLE'],[.6,'01 · UTS GLOBAL']]){
    r(u*W,280,.25*W,28,'#263348');r(u*W,280,.25*W,2,brass);
    label(name,(u+.125)*W,294,W*.23,12);
  }
  door(W*.455,353,W*.09,40);
  for(const u of [.1,.42,.58,.9])pot(W*u,395,1.35);
  r(0,396,W,4,trim);r(.4*W,395,.2*W,2,light);
}

export function paintCoreFront(g,w,h,night,face,edge){
  const scale=brush(g,w,h,night);
  if(face.paint)return face.paint(scale,edge);
  const {r,label,light,dark}=scale(1000,1000);
  const {x,y,w:width,h:height,rows,colour}=face;
  const u=x*1000,v=y*1000,span=width*1000,step=height*1000/rows.length;
  r(u+4,v+5,span,height*1000,shade);
  for(let i=0;i<rows.length;i++){
    const top=v+i*step;
    r(u,top,span,step,dark);r(u+2,top+1,span-4,step-3,colour);
    r(u+2,top+1,span-4,1.8,brass);
    r(u+span*.04,top+step*.39,span*.025,step*.2,light);
    label(rows[i][0],u+span*.53,top+step*.52,span*.84,step*.69);
  }
}
