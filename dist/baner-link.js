import {cooler,retailers,verandah} from './baner-shop-bays.js';

// Baner–Pashan Link Road. For a shop above another shop, the vertical hit
// range follows the paint. Walking destinations remain on the pavement.
function panels(a,color,x=0,y=0,width=a.w,height=a.h){
  const {r}=a;
  r(x,y,width,height,color);
  const dx=width/Math.max(1,Math.round(width/23)),dy=height/Math.max(1,Math.round(height/23));
  for(let u=x+dx;u<x+width;u+=dx)r(u,y,1,height,'#373a462e');
  for(let v=y+dy;v<y+height;v+=dy)r(x,v,width,1,'#42455422');
}
function slats({r},x,y,w,h,tint='#3a444d',step=3){
  for(let k=1;k<w;k+=step)r(x+k,y,1,h,tint);
}
function vascon(a,e){
  const {w,h,r,text,sign,display,glass,wash,white,ink}=a;
  const face=e===0;
  panels(a,'#e3e1d9');
  for(let j=0;j<5;j++){
    const y=h*(.044+j*.118),ph=h*.073;
    glass(w*.051,y,w*.893,ph,Math.round(w/24),1,'#4b5965','#1c2835',true);
    for(const x of [.45,.771])r(w*x,y,w*.071,ph,'#dfdcd2');
    wash(w*.049,y,w*.899,ph/2,'#0b14269c','#0b142600');
    if(j===4)slats(a,w*.05,y,w*.891,ph,'#ababaa',4);
    r(w*.03,y+ph,w*.93,2,white);
  }
  panels(a,'#48484d',0,h*.635,w,h*.365);
  if(!face){
    glass(4,h*.693,w-8,h*.226,Math.max(1,Math.round(w/27)),2,'#485563','#252630');
    return;
  }
  text('VASCON ECO TOWER',w*.808,h*.616,w*.34,h*.025,ink);
  for(const x of [.084,.41,.63,.783])glass(x*w,h*.68,x===.084?w*.253:w*.117,h*.115,2,2,'#495565','#2e303b');
  display(.034*w,h*.835,.273*w,.165*h,'shut');
  display(.34*w,h*.804,.64*w,.196*h);
  sign(w*.325,h*.751,w*.671,h*.079,'#211f24','सॅमसंग    SAMSUNG',white,.57);
  const tv=(x,y,k)=>{r(x,y,k,k*.61,ink);wash(x+2,y+2,k-4,k*.61-4,'#6c98bd','#48577a');r(x+k*.43,y+k*.61,k*.13,4,ink);};
  for(let j=0;j<4;j++)tv((.368+j*.14)*w,.856*h,w*.128);
}
function passport(a,e){
  const {w,h,r,glass,white,ink,sign,text,line}=a;
  panels(a,'#c5c9c8');
  if(e!==2){
    glass(w*.09,h*.29,w*.62,h*.47,Math.max(2,Math.round(w/21)),5,'#6b92a7','#294659');
    r(0,h*.855,w,h*.145,'#8d8e88');
    return;
  }
  glass(w*.064,h*.126,w*.879,h*.729,Math.max(8,Math.round(w/23)),9,'#618ba4','#254562',true);
  r(w*.064,h*.674,w*.879,h*.019,'#bfbdab');
  r(w*.064,h*.692,w*.879,h*.02,'#182c3a');
  r(w*.806,h*.617,w*.138,h*.051,'#182837');
  r(w*.806,h*.617,w*.138,3,'#554c43');
  r(w*.061,h*.065,w*.571,h*.096,white);
  for(let j=0;j<6;j++){
    r(w*(.071+.092*j),h*.113,w*.082,h*.036,j%2?'#39474a':'#405f51');
  }
  slats(a,w*.06,h*.064,w*.57,h*.042,'#9e9a8d');
  for(let j=0;j<9;j++){
    const x=w*(.062+.065*j);
    line(x,h*.063,x+w*.03,0,'#474349',2);
    a.poly('#6e7878',x,0,x+w*.062,0,x+w*.05,h*.026,x-3,h*.026);
    r(x,h*.02,w*.052,1,white);
  }
  text('REGIONAL PASSPORT OFFICE',w*.794,h*.093,w*.314,h*.041,'#393e50');
  slats(a,0,h*.88,w,h*.12,'#646e73',6);
  r(w*.054,h*.824,w*.183,h*.176,ink);
  sign(w*.066,h*.844,w*.16,h*.05,'#2b4784','PASSPORT OFFICE');
}
function passportAnnex(a,e){
  panels(a,'#dadad3');
  if(e===1)retailers(a,.18,[[.46,'','#30446e','shut'],[1,'','#253763','glass']]);
  else a.shutter(3,a.h*.27,a.w-6,a.h*.73,'#6f848e');
}
function focus(a,e){
  verandah(a,{paint:'#e8deca',trim:'#c3b298',style:'open',rows:9,base:1});
  const {w,h,r,glass,wash}=a;
  if(w<85)return;
  const t=w*.37;
  wash(t,0,w*.24,h,'#c8bba0','#ead6b5');
  r(t,0,3,h,'#81745d');
  for(let j=0;j<9;j++){
    const y=(.031+j*.109)*h;
    glass(t+w*.08,y,w*.072,h*.051,1,1,'#7a8588','#3f4342');
    r(t+w*.18,y,4,6,'#2c2928');
  }
}
function montclaire(a,e){
  const {w,h,r,glass,wash,sign,text,poly,white,ink}=a;
  const main=e===2;
  const columns=Math.max(2,Math.round(w/21));
  glass(0,0,w,h*.601,columns,22,'#9db7ca','#566d83',true);
  for(const x of main?[.164,.609,.96]:[.344,.647]){
    r(w*x,0,9,h*.604,white);r(w*x+9,0,5,h*.604,'#14243255');
  }
  r(0,h*.382,w,h*.016,white);
  r(0,h*.404,w,h*.008,'#afc2c5');
  wash(w*.16,h*.019,w*.451,h*.224,'#183446ae','#20394820');
  if(main){
    r(w*.366,h*.12,w*.243,h*.28,'#21314370');
    poly('#19293861',w*.166,h*.193,w*.365,h*.317,w*.366,h*.406,w*.166,h*.407);
  }
  r(0,h*.556,w,h*.044,'#274667');
  r(0,h*.601,w,h*.151,'#b2b2ab');
  slats(a,0,h*.6,w,h*.16,'#5d6269',3);
  glass(0,h*.758,w,h*.133,columns,5,'#8093a3','#383b40');
  r(0,h*.888,w,h*.112,'#38363c');
  if(!main){slats(a,0,h*.894,w,h*.11,ink,7);return;}
  text('बँक ऑफ महाराष्ट्र    Bank of Maharashtra',w*.433,h*.579,w*.461,h*.036,'#dfb970');
  sign(w*.7,h*.641,w*.231,h*.044,'#ebebe4','MONTCLAIRE','#25477a',.92);
  sign(w*.662,h*.69,w*.303,h*.028,'#e5e4d7','MONT VERT  &  KONBIL','#25457c',.81);
  poly('#29497e',w*.785,h*.633,w*.803,h*.607,w*.816,h*.633);
  poly('#29497e',w*.824,h*.633,w*.816,h*.607,w*.838,h*.633);
  retailers(a,.888,[[.059,'','#323336','shut'],[.218,'7-ELEVEN','#f3f2da','goods','#145742'],
    [.474,'MR.DIY    Always Low Prices','#edbe3c','goods','#8d3323'],[.584,'Pizza Hut','#252126','food'],
    [.912,'STYLE UNION         स्टाइल युनियन','#212126','dress'],[1,'ENTRY','#254e33','shut']],.24);
  for(const [k,c] of ['#d45330','#d87c28','#0b744d'].entries())for(const x of [.066,.174])
    r(w*x,h*.891+k*4,w*.038,3,c);
  r(w*.5,h*.911,w*.08,2,'#db3829');
}
function nano(a,e){
  const {w,h,r,glass,ink}=a;
  panels(a,'#e2e1da');
  const front=e===1;
  for(let j=0;j<3;j++){
    const y=h*(.097+j*.207);
    if(front){
      for(const x of [.022,.691])glass(w*x,y,w*.261,h*.139,6,2,'#719a9f','#3c646b');
    }else glass(w*.069,y,w*.84,h*.139,Math.max(3,Math.round(w/21)),2,'#719a9f','#3c646b');
  }
  if(front)glass(w*.37,h*.036,w*.243,h*.659,6,10,'#63979b','#2e515b',true);
  a.cornice(h*.705,6,'#dad8d1');
  r(0,h*.816,w,h*.184,'#29272a');
  slats(a,0,h*.824,w,h*.176,'#626362',5);
  for(let j=0;j<6;j++){r(j*w/6,h*.813,10,h*.187,'#a1978a');r(j*w/6,h*.811,w/6,3,ink);}
}
function scaffold(a,e){
  const {w,h,r,glass,line}=a;
  panels(a,'#c3bdb0');
  glass(w*.069,h*.043,w*.86,h*.866,Math.max(2,Math.round(w/26)),12,'#547893','#203347',true);
  for(let j=0;j<6;j++)r(0,h*(.083+j*.145),w,6,'#d4cfc1');
  for(let j=0;j<w;j+=29){
    for(let k=0;k<h;k+=32){
      line(j,k,Math.min(w,j+29),k+32,'#968772',1);
      r(j,k,29,2,'#b6ab91');
    }
    r(j,0,1,h,'#b8af90');
  }
  r(w*.01,1,w*.245,h*.864,'#376d5982');
  r(0,h*.899,w,h*.101,'#3876a1');slats(a,0,h*.899,w,h*.101,'#316189');
}
function capital(a,e){
  const {w,h,glass,r,white,ink,sign,text}=a;
  const front=e===0||e===1||e===5||e===11;
  panels(a,'#d5cfc5');
  if(w<35){r(0,h*.793,w,h*.207,ink);return;}
  for(let j=0;j<4;j++){
    const y=h*(.075+j*.18);
    glass(0,y,w*(front?.906:.67),h*.151,Math.max(1,Math.round(w/19)),2,'#658394','#34404a');
    r(0,y+h*.151,w,3,white);
    if(front){
      r(w*.728,y,w*.196,h*.177,'#35313a');
      r(w*.693,y+h*.128,w*.243,h*.044,'#c7bdb1');
      slats(a,w*.711,y+h*.083,w*.222,h*.045,'#47494c',5);
    }else cooler(a,w*.7,y+h*.052);
  }
  if(e===0){
    r(w*.39,0,w*.21,h*.077,white);
    text('R',w*.495,h*.041,w*.145,h*.068,'#523839');
    r(w*.7,h*.028,w*.245,6,white);slats(a,w*.703,0,w*.229,h*.053,'#e6dfd0',9);
    retailers(a,.777,[[.56,'ORIGIN','#40373e','food'],[1,'','#302425','food']],.256);
  }else if(e===5)retailers(a,.777,[[.462,'CAFE GOODLUCK','#6c302c','food'],[1,'GREEDY MAN’S','#38302a','food']],.252);
  else r(0,h*.789,w,h*.211,'#383232');
  if(e===1)sign(0,h*.704,w,h*.066,'#3d322f','THE CAPITAL');
}
function regent(a,e){
  const {w,h,glass,r,sign,text,white,ink,wash}=a;
  panels(a,'#e4e1dd');
  const front=e===3,cols=front?15:Math.max(2,Math.round(w/45));
  for(let row=0;row<3;row++)for(let j=0;j<cols;j++){
    const x=w*(j+.261)/cols,y=h*(.073+row*.167),q=w*.474/cols;
    r(x-2,y-2,q+4,h*.093,'#5c5958');
    if(j===2||j===9||j===13){
      for(let v=0;v<.08*h;v+=3)r(x,y+v,q,1,'#e7dfd1');
    }else glass(x,y+3,q,h*.077,1,1,'#7b9a9f','#5c6564',true);
    wash(x,y,q,h*.047,'#151c2799','#241b1a00');
  }
  panels(a,'#5f6064',0,h*.535,w,h*.465);
  if(!front)return;
  const frame=(l,z)=>{
    const x=w*l,q=w*(z-l);
    r(x,h*.636,q,h*.364,white);r(x+5,h*.654,q-10,h*.346,ink);
    wash(x+5,h*.654,q-10,h*.141,'#130f1bbe','#130f1b00');
  };
  for(const [l,z] of [[.029,.24],[.277,.569],[.604,.755],[.798,.963]])frame(l,z);
  text('REGENT PLAZA',w*.42,h*.587,w*.266,h*.068,white,false);
  r(w*.355,h*.677,8,h*.323,'#524c52');r(w*.508,h*.678,8,h*.322,'#655e5b');
  a.display(w*.048,h*.728,w*.175,h*.272,'food');
  sign(w*.048,h*.68,w*.175,h*.093,'#cf9d36','PIE','#312621',.77);
  for(let j=0;j<3;j++){
    const x=w*(.388+j*.049);
    r(x,h*.755,w*.047,h*.214,'#7c563b');
    for(let row=0;row<3;row++){
      for(let q=0;q<w*.043-3;q+=4){
        const height=h*(.031+a.random()*.027);
        r(x+q+1,h*(.816+row*.066)-height,3,height,['#e3ac49','#af5538','#93a875','#d7c9b1'][Math.floor(a.random()*4)]);
      }
      r(x,h*(.816+row*.066),w*.045,2,'#281c1e');
    }
  }
  sign(w*.385,h*.697,w*.159,h*.063,'#352e2a','Pagdandi',white,.75);
  a.display(w*.615,h*.753,w*.13,h*.247,'goods');
  a.display(w*.809,h*.754,w*.143,h*.246);
  sign(w*.807,h*.709,w*.147,h*.065,'#8a252a','IDFC FIRST Bank');
  for(const l of [.239,.567,.755])for(let j=0;j<5;j++){
    r(w*l,h*(.671+.023*j),w*.037,5,j%2?'#455671':white);
  }
}
function occasions(a,e){
  const {w,h,r,shutter,sign,text,random}=a;
  for(let j=0;j<h;j+=7)for(let i=-8;i<w;i+=13){
    const x=i+(j%2)*7;
    r(x,j,13,7,'#806f5f');r(x+1,j+1,11,5,random()>.5?'#b2a493':'#a39385');
  }
  if(e!==1)return;
  shutter(w*.219,h*.37,w*.561,h*.63,'#c49380');
  sign(w*.169,h*.129,w*.64,h*.232,'#342631','');
  for(const [j,c] of [...'OCCASIONS'].entries())text(c,w*(.237+.063*j),h*.241,w*.061,h*.162,['#a784c8','#eb6b53','#68a4b9','#d7c9a2'][j%4]);
}
function highStreet(a,e){
  const {r,w,h,ink,white,glass,sign,line,poly}=a;
  r(0,0,w,h,'#e9e5da');
  if(e!==0){
    for(let j=0;j<4;j++)glass(w*.23,h*(.066+j*.216),w*.628,h*.112,Math.max(2,Math.round(w/29)),1,'#83919a','#47484d');
    return;
  }
  for(const x of [.092,.725])glass(w*x,h*.024,w*.202,h*.072,2,1,'#a89e93','#54453a');
  r(0,h*.173,w,h*.132,'#423539');r(0,h*.173,w,h*.027,'#201b23');
  slats(a,w*.051,h*.247,w*.89,h*.063,'#989691',8);r(0,h*.249,w,2,white);
  for(const x of [.189,.523,.906])r(w*x,h*.163,10,h*.186,white);
  for(let x=0;x<w-9;x+=7)line(x,h*.171,x+5,h*.145,'#975d3e',2);
  sign(w*.019,h*.114,w*.288,h*.073,'#4b3730','DENTAL CARE & CURE');
  for(let j=0;j<4;j++){
    const x=w*(.159+j*.203),y=h*.384;
    r(x-2,y-2,w*.189,h*.13,'#7a7069');
    glass(x,y,w*.178,h*.116,2,2,'#877d75','#574743');
  }
  sign(w*.013,h*.402,w*.117,h*.072,ink,'18 High Street');
  a.cornice(h*.565,4,white);
  r(0,h*.588,w,h*.204,'#36617a');
  glass(w*.199,h*.592,w*.587,h*.18,5,1,'#c6cec5','#9bafb1');
  poly('#57949d',w*.199,h*.636,w*.418,h*.703,w*.669,h*.617,w*.786,h*.701,w*.786,h*.763,w*.199,h*.763);
  a.display(w*.2,h*.792,w*.591,h*.208,'gold');
  for(const x of [.147,.791])r(w*x,h*.58,8,h*.42,'#a7a29a');
  r(w*.82,h*.795,w*.18,h*.205,ink);
}
function solitaire(a,e){
  const {w,h,r,glass,white}=a;
  r(0,0,w,h,'#c8b9a5');
  const left=e===3?0:.68;
  for(let j=0;j<10;j++){
    const y=h*(.044+j*.091);
    glass(w*left,y,w*.32,h*.054,3,1,'#969597','#4c4641');
    r(w*left,y+h*.055,w*.332,7,white);
    r(w*.414,y,w*.052,6,'#5e5551');
  }
  r(w*.58,0,w*.136,h,'#e7e0d4');slats(a,w*.599,0,w*.104,h,'#7a8081');
}
function chef(a,e){
  const {w,h,r,glass}=a;
  r(0,0,w,h,'#c3b9a1');
  for(let j=0;j<2;j++){
    const y=h*(.125+j*.26);
    glass(w*.065,y,w*.857,h*.157,4,1,'#757571','#3e3e3c');
    r(w*.466,y,w*.096,h*.157,'#c6bca2');
    r(0,y+h*.157,w,3,'#8e887b');
  }
  r(0,h*.61,w,h*.39,'#6f4136');
  if(e!==1)return;
  retailers(a,.61,[[.582,'Chef Mart','#46623e','goods'],[1,'','#645e56']],.283);
  a.sign(w*.592,h*.391,w*.337,h*.109,'#c1c5bf','PRECISION DENTAL','#334351');
}
function fortune(a,e){
  const {w,h,r,glass,white}=a;
  r(0,0,w,h,'#bfb8aa');
  for(let j=0;j<4;j++){
    const y=h*(.04+j*.223);
    glass(w*.189,y,w*.691,h*.154,4,2,'#8b918d','#3b3939');
    r(w*.287,y,w*.197,h*.173,'#877261');
    r(w*.774,y,w*.087,h*.174,'#796456');r(w*.184,y+h*.152,w*.706,h*.042,white);
  }
  for(const x of [.091,.899])r(w*x,0,w*.082,h,white);
  if(e===1)a.text('FORTUNE HOUSE',w*.572,h*.459,w*.49,h*.039,white);
}


// Along the bend and the western shop fronts of the divided section.
function kode(a,e){
  const {w,h,r,glass,line,white}=a;
  glass(0,0,w,h*.722,Math.max(4,Math.ceil(w/26)),18,'#8baac8','#354c6b',true);
  if(e===8||e===5){
    r(w*.414,0,w*.183,h*.73,'#b8b5ae');
    for(let j=0;j<11;j++){
      const y=h*.066*j;
      line(w*.414,y,w*.509,y-h*.015,'#78757b',9);
      line(w*.509,y-h*.015,w*.597,y,'#8d868a',9);
    }
    for(const x of [.393,.594])r(w*x,0,w*.019,h*.732,white);
  }
  r(0,h*.733,w,h*.267,'#383b3d');
  for(let j=0;j<16;j++)r(0,h*.735+4*j,w,1,'#676b68');
  a.display(w*.071,h*.846,w*.866,h*.154);
  if(e===8)a.text('THE KODE',w*.449,h*.838,w*.516,h*.024,white);
}
function smartBiz(a,e){
  const {w,h,r,white,ink}=a;
  r(0,0,w,h,'#ac957e');
  if(e===5){
    a.display(w*.018,h*.53,w*.391,h*.47,'goods');
    a.display(w*.425,h*.55,w*.55,h*.45,'food');
    r(0,h*.34,w,h*.182,'#43322b');
    a.sign(w*.487,h*.372,w*.46,h*.133,'#302e29','FISH CURRY RICE');
    r(.133*w,h*.338,h*.05,h*.182,'#438b5c');r(w*.133-h*.057,h*.399,h*.167,h*.062,'#438b5c');
    for(let j=0;j<12;j++){
      const x=w*(.032+j*.085),y=h*(.528+.07*Math.sin(j));
      r(x,y,3,3,a.night?'#ffe49a':white);
      a.line(x,y,x,y-6,ink);
    }
  }else a.shutter(1,h*.46,w-2,h*.54,'#5d5550');
}
function iriz(a,e){
  const {w,h,r,glass,sign,white,ink,text}=a;
  const rows=h>250?7:4;
  for(let j=0;j<rows;j++){
    const y=h*.659*j/rows,q=h*.659/rows;
    r(0,y,w,q,white);
    glass(w*.018,y,w*.961,q*.741,Math.max(4,Math.round(w/27)),1,'#a4c8d8','#527890',true);
  }
  r(0,h*.659,w,h*.341,'#645f60');
  glass(0,h*.657,w,h*.049,Math.max(3,Math.round(w/19)),1,'#617e8f','#384659');
  if(e!==1){slats(a,0,h*.79,w,h*.21,'#343539');return;}
  retailers(a,.807,[[.306,'HDFC BANK','#2e4382'],[.5,'firstcry','#e7e4d8','dress','#617287'],
    [.747,'','#305892','goods'],[1,'kotak','#b93334']],.314);
  const x=w*.084,y=h*.811,d=h*.056;
  r(x,y,d,d,'#b33533');r(x+d*.179,y+d*.179,d*.666,d*.666,white);r(x+d*.32,y+d*.32,d*.339,d*.339,'#234683');
  r(w*.309,h*.741,w*.188,h*.078,white);
  for(const [i,ch] of [...'firstcry'].entries())text(ch,w*(.337+i*.019),h*.779,w*.021,h*.055,['#b87038','#848c48','#825886','#3e91ab'][i%4]);
  for(let j=0;j<10;j++){
    const q=w*(.51+j*.023);
    r(q,h*.754,w*.022,h*.061,['#398ac3','#be4831','#dfb64c','#a69461'][j%4]);
    r(q+1,h*.761,w*.014,4,white);
  }
  sign(w*.561,h*.769,w*.128,h*.062,'#325391','EUPHORIA',white,.66);
  r(w*.303,h*.866,4,h*.134,ink);
}
function sahara(a,e){
  const {w,h,r,glass}=a;
  r(0,0,w,h,'#ded6c3');
  for(let j=0;j<3;j++){
    const y=h*(.048+j*.22);
    r(w*.129,y-3,w*.45,h*.153,'#cf9466');
    glass(w*.157,y,w*.389,h*.107,2,1,'#817a73','#474040');
    r(w*.632,y,w*.122,h*.058,'#555551');
    r(w*.632,y+h*.076,w*.122,h*.058,'#554b43');
    if(j===1){r(w*.084,y,w*.516,h*.029,'#2f745e');r(w*.089,y+h*.098,w*.53,h*.058,'#efddc3');}
  }
  if(e===1){
    retailers(a,.715,[[.466,'सहारा नॉव्हेल्टी','#f0e4c4','goods','#aa3528'],[1,'मेडिको','#e5e1d4','goods','#8b2922']],.273);
    r(w*.312,h*.709,w*.157,h*.085,'#dd982f');
    a.text('+',w*.957,h*.749,w*.062,h*.081,'#356847');
  }
}
function ven(a,e){
  const {r,w,h,glass,white,wash,ink}=a;
  r(0,0,w,h,white);
  for(let j=0;j<7;j++){
    const y=h*(.04+j*.106);
    glass(w*.103,y,w*.751,h*.088,Math.max(2,Math.round(w/27)),1,'#7c9da8','#435465');
    glass(w*.883,y,w*.078,h*.078,1,1,'#838881','#384043');
    wash(w*.883,y,w*.078,h*.043,'#10151e96','#15181c00');
    if(j%2===0)slats(a,w*.883,y,w*.036,h*.076,'#748189');
    if(e===0)for(let k=0;k<4;k++)a.text('VIVA',w*(.608+k*.061),y+h*.096,w*.054,h*.015,'#436185');
  }
  if(e!==0)return;
  glass(0,h*.037,w*.555,h*.741,10,13,'#91b5c9','#365161',true);
  for(const x of [.28,.568]){r(w*x,0,w*.018,h*.78,'#203345');r(w*(x+.008),0,w*.023,h*.766,white);}
  r(0,h*.783,w,h*.217,ink);
  a.display(2,h*.794,w*.602,h*.168);
  a.sign(w*.012,h*.783,w*.316,h*.05,'#2b2b2e','');
  a.sign(w*.331,h*.783,w*.275,h*.051,'#deb346','Unity','#222f4a');
  a.text('VEN',w*.695,h*.733,w*.146,h*.039,'#243b59');
  r(w*.862,h*.774,w*.138,h*.226,'#434346');
}
function cloudnine(a,e){
  const {w,h,r,glass,white,poly,text}=a;
  glass(0,0,w,h*.676,Math.max(3,Math.round(w/22)),12,'#739fae','#316777',true);
  a.cornice(h*.672,8,white);
  panels(a,'#8b8880',0,h*.698,w,h*.302);
  if(e!==5){r(0,h*.888,w,h*.112,'#655b55');return;}
  a.display(w*.086,h*.872,w*.471,h*.128);
  r(w*.657,h*.69,w*.343,h*.279,'#e3e0d0');
  slats(a,w*.657,h*.69,w*.343,h*.279,'#999999');
  const x=w*.819,y=h*.796,q=Math.min(w*.132,h*.066);
  poly('#5c347d',x-q,y,x-q*.72,y-q*.9,x,y-q,x+q*.43,y-q*.79,x-q*.31,y-q*.34,x-q*.54,y+q*.2,x-q*.26,y+q*.54,x+q*.23,y+q*.56,x,y+q*.88,x-q*.71,y+q*.74);
  r(x+q*.42,y-q*.74,q*.547,q*.504,'#85428c');
  r(x+q*.412,y,q*.47,q*.44,'#c2296f');
  text('क्लाउड',w*.213,h*.791,w*.282,h*.073,'#6a3576');
  text('नाईन',w*.456,h*.791,w*.211,h*.073,'#ae346d');
  text('cloudnine',w*.818,h*.9,w*.313,h*.048,'#662c77');
  for(const x of [.128,.231,.32,.416,.511]){
    r(w*x,h*.97,10,h*.028,'#9c583d');r(w*x-2,h*.947,14,h*.025,'#556839');
  }
}
function habibs(a,e){
  const {w,h,r,glass,white,text}=a;
  panels(a,'#eee4ce');
  for(let j=0;j<5;j++){
    const y=h*(.025+j*.154);
    for(const x of [.173,.584]){
      r(w*x,y,w*.216,h*.154,'#c8927d');
      glass(w*x,y,w*.216,h*.109,3,1,'#85817b','#504845');
      slats(a,w*x,y,w*.216,h*.109,'#393636a1');
    }
    r(w*.477,y,w*.047,h*.098,'#3f3a3b');
  }
  r(w*.116,h*.597,w*.762,h*.062,white);
  if(e!==1)return;
  text('वरदश्री',w*.493,h*.626,w*.24,h*.032,'#574337');
  retailers(a,.784,[[.59,'HABIBS','#aa2527'],[1,'','#ddd6c6','goods']],.32);
}
function greenGlass(a,e){
  const {w,h,r,glass,ink,white}=a;
  glass(0,0,w,h*.78,Math.max(3,Math.round(w/21)),7,'#77a19e','#3a5555');
  r(w*.361,0,w*.153,h*.79,ink);slats(a,w*.361,0,w*.153,h*.78,'#909c94');
  r(0,h*.75,w,h*.25,'#383939');
  for(let j=0;j<4;j++)r(w*j/4,h*.767,8,h*.233,white);
}
function appliance(a,e){
  const {w,h,r,glass}=a;
  r(0,0,w,h,'#c5b8a3');
  for(let j=0;j<3;j++){
    const y=h*(.043+j*.214);
    glass(w*.026,y,w*.943,h*.149,Math.max(2,Math.round(w/26)),1,'#7b847b','#4d4f49');
    r(w*.422,y,8,h*.156,'#beaf98');
  }
  if(e===1||e===2)retailers(a,.719,[[1,'HOME APPLIANCES','#dedac6','shut','#496652']],.237);
}
function uttam(a,e){
  const {w,h,r,glass,white}=a;
  r(0,0,w,h,'#d4c6b1');
  for(let j=0;j<4;j++){
    const y=h*(.045+j*.173);
    for(let k=0;k<4;k++)glass(w*(.031+k*.248),y,w*.185,h*.103,2,1,'#79807d','#4b4b4b');
    r(0,y+h*.103,w,h*.07,white);
  }
  if(e!==0)return;
  a.text('अथश्री',w*.42,h*.752,w*.155,h*.034,'#765d50');
  retailers(a,.79,[[.351,'CAFÉ PEISKOS','#d0c1ac','food','#474643'],[.674,'उत्तम सुपर मार्केट','#e8dbc5','goods','#943c33'],
    [1,'+ उत्तम मेडिको +','#d8d2bc','goods','#963832']],.312);
}
function tiger(a,e){
  const {w,h,r,glass,white,ink,sign}=a;
  r(0,0,w,h,'#e3dfd1');r(0,0,w,h*.124,'#b8a0c7');
  for(let j=0;j<2;j++){
    const x=w*(.092+j*.429);
    r(x,h*.124,w*.23,h*.319,'#d1bbce');glass(x,h*.13,w*.226,h*.187,2,1,'#79767b','#403742');
    slats(a,x,h*.13,w*.23,h*.187,'#25232598',4);
  }
  r(w*.459,h*.142,6,h*.323,'#854780');
  r(0,h*.464,w,h*.093,'#976198');
  r(0,h*.559,w,h*.441,'#353336');slats(a,0,h*.601,w,h*.399,'#626365');
  if(e===0){
    sign(w*.563,h*.381,w*.437,h*.217,white,'Spectrum Automation',ink,.48);
    r(0,h*.524,w*.392,h*.401,'#9b817a');
  }
  if(e===5){
    sign(0,h*.579,w*.584,h*.331,'#e8d6bc','TIGERCUBS',ink,.479);
    a.text('PRESCHOOL',w*.22,h*.848,w*.357,h*.069,'#bd7131');
  }
}
function boxoffice(a,e){
  const {w,h,r,line,glass,text,white}=a;
  glass(0,0,w,h*.824,Math.max(3,Math.round(w/25)),15,'#acc2da','#444f5d',true);
  r(0,h*.817,w,h*.183,'#a7a4a0');
  if(e!==0){slats(a,0,h*.846,w,h*.154,'#777578');return;}
  text('BOXOFFICE SPACE',w*.637,h*.781,w*.535,h*.052,white);
  const x=w*.31,y=h*.757,k=11;
  for(const side of [-1,1]){
    line(x,y,x+k*side,y+5,white,2);line(x+k*side,y+5,x,y+10,white,2);line(x+k*side,y+5,x+k*side,y+15,white,2);
    line(x+k*side,y+15,x,y+21,white,2);
  }
  line(x,y+10,x,y+21,white,2);
  a.display(0,h*.832,w,h*.168,'dress');
  for(const x of [.066,.522,.853])r(x*w,h*.817,w*.028,h*.183,'#d0c7af');
  text('zudio',w*.702,h*.889,w*.278,h*.089,white);
}
function kubera(a,e){
  const {w,h,r,white}=a;
  const front=e===3;
  verandah(a,{base:front?.864:1,columns:Math.max(3,Math.round(w/49)),rows:7,paint:'#e2ddca',trim:'#868955',style:'open'});
  if(!front)return;
  for(const x of [.037,.357,.579,.9])for(let j=0;j<6;j++){
    const y=h*(.039+j*.124);
    r(x*w-4,y-4,w*.053+8,h*.058+8,'#9aa15b');r(x*w-3,y-3,w*.053+6,h*.058+6,'#777844');
    a.glass(x*w,y,w*.053,h*.058,2,1,'#655e55','#424545');
    slats(a,w*x,y,w*.053,h*.058,'#323a3c74',5);
  }
  retailers(a,.864,[[.128,'','#887453','food'],[.237,'JAYHIND XEROX','#ded7c7','goods','#2a4335'],[.341,'','#305693','shut'],
    [.441,'','#bf9870','shut'],[.521,'','#5f6d72','goods'],[.613,'','#998777','shut'],[.829,'','#9f988c','food'],
    [1,'माताजी','#cac2ad','goods','#663631']],.29);
  for(let x=w*.562;x<w;x+=8)r(x,h*.866,7,3,white);
}
function prestige(a,e){
  const {w,h,r,glass,text,white,ink}=a;
  panels(a,'#c0c8cf');
  for(let j=0;j<9;j++){
    const y=h*(.019+j*.091);
    if(j===7)r(0,y-4,w,h*.178,'#59626e');
    for(let i=0;i<5;i++){
      const x=(i+.21)*w/5;
      glass(x,y,w*.077,h*.058,1,1,'#587388','#373f4e');
      r(x+w*.092,y+4,w*.025,h*.052,ink);
      if(i===2)for(let v=0;v<h*.06;v+=4)r(x,y+v,w*.087,1,white);
    }
  }
  r(0,h*.817,w,h*.183,'#333940');
  if(e!==10&&e!==14)return;
  for(let i=0;i<4;i++){
    const x=i*w/4;
    a.shutter(x+3,h*.818,w*.25-7,h*.084,'#9c8f78');
    r(x,h*.82,5,h*.18,'#56575e');r(x,h*.902,w*.25,5,'#7d7c7c');
    if(i%2)r(x+w*.076,h*.846,20,8,'#b9843e');
  }
  slats(a,0,h*.881,w,h*.024,'#a7a8aa');
  if(e===10)text('The Prestige Avenue',w*.57,h*.931,w*.659,h*.023,white);
}
function medplus(a,e){
  verandah(a,{base:e===1?.689:1,paint:'#d4c4b5',trim:'#878477',rows:3});
  if(e!==1)return;
  const {r,w,h}=a;
  r(w*.4,0,w*.188,h*.687,'#47454a');slats(a,w*.404,0,w*.186,h*.687,'#cdcbbe',5);
  retailers(a,.691,[[.674,'मेडप्लस    MedPlus','#b33531','goods'],[1,'','#252b31','shut']]);
  for(let i=0;i<18;i++)r(i*w*.034,h*.772,w*.034,h*.035,i%2?'#a69b88':'#e9dfc8');
}
function pergola(a,e){
  const {w,h,r,glass,white,ink}=a;
  r(0,0,w,h,'#ddd6c4');
  const front=e===1,cols=front?12:3;
  for(let j=0;j<3;j++)for(let k=0;k<cols;k++){
    const x=(k+.244)*w/cols,y=h*(.112+j*.193);
    glass(x,y,w*.049,h*.095,1,1,'#686766','#434144');
    if((j+k)%4===1){
      r(x-9,y+h*.083,w*.101,h*.109,'#8b9cab');
      r(x-9,y+h*.082,w*.101,2,white);
      r(x-9,y+h*.18,w*.101,2,ink);
    }
  }
  r(0,0,w,8,'#667175');slats(a,0,0,w,11,'#c6c6b8',5);
  if(!front)return;
  retailers(a,.733,[[.081,'SBI','#27447d'],[.176,'NEW','#ab4531','shut'],[.267,'','#b6ac90','goods'],
    [.382,'','#3f3a25','food'],[.482,'विराट   CEAT','#234b91','goods'],[.541,'','#aaa38e','shut'],
    [.657,'धनश्री सायकल','#d1692c','goods'],[.763,'ROYAL PETS','#c53e2f','goods'],[.87,'RAW','#303337','food','#ce3d2c'],
    [1,'','#767a53','glass']],.318);
  a.sign(w*.531,h*.633,w*.154,h*.098,'#aa547e','Bliss');
  a.sign(w*.386,h*.64,w*.097,h*.087,'#abb250','');
}
function gulmohar(a,e){
  const {w,h,r}=a;
  verandah(a,{paint:'#b7ae99',trim:'#827467',base:.812,rows:4,style:'grille'});
  r(0,h*.818,w,h*.182,'#373335');
  for(let x=0;x<w;x+=42)r(x,h*.811,6,h*.189,'#8b806b');
  if(e===3){
    r(w*.276,0,w*.178,h*.81,'#bdad9c');
    a.text('गुलमोहर सोसायटी',w*.471,h*.766,w*.611,h*.039,'#817563');
  }
}
function orange(a,e){
  const {w,h,r,white,line,ink}=a;
  verandah(a,{paint:'#ded3bb',trim:'#bb9375',base:.867,rows:7,style:'rail'});
  const n=Math.max(1,Math.round(w/41)),q=w/n;
  for(let j=0;j<n;j++){
    r(j*q,0,4,h,'#a97c74');
    if(j%2)line(j*q,5,(j+1)*q,4,white,3);
  }
  r(0,h*.868,w,h*.132,ink);
  for(let j=0;j<n;j++)r(j*q,h*.86,5,h*.14,'#9e6e6a');
}
function clinicTower(a,e){
  const {w,h,r,white,glass,ink}=a;
  glass(0,0,w,h*.637,Math.max(2,Math.round(w/21)),7,'#7792af','#253445',true);
  for(let j=0;j<6;j++){
    r(0,h*(.045+j*.096),w,4,'#3d4a53');
    r(0,h*(.073+j*.096),w,2,'#879597');
  }
  r(0,h*.633,w,h*.367,'#673f30');
  glass(0,h*.699,w*.634,h*.291,3,3,'#4a6c7a','#20252c');
  for(const x of [.067,.596,.881]){
    r(w*x,h*.624,11,h*.376,white);r(w*x+10,h*.624,2,h*.376,'#a9a49a');
  }
  a.cornice(h*.63,h*.037,white);
  if(e===0||e===4)r(w*.71,h*.909,w*.29,h*.091,ink);
}
function shop(face,shops){
  return (a,e)=>{
    a.r(0,0,a.w,a.h,'#655c54');
    if(e===face)retailers(a,.083,shops,.29);
    else slats(a,0,0,a.w,a.h,'#352d30');
  };
}
function arcade(a,e){
  const {w,h,r,glass,sign,text,white}=a;
  panels(a,'#e6dbca');
  for(let row=0;row<3;row++)for(let j=0;j<5;j++){
    const x=w*(.044+.192*j),y=h*(.087+row*.223);
    glass(x,y,w*.119,h*.096,2,1,'#a08d70','#544337');
  }
  if(e!==0)return;
  glass(w*.219,h*.213,w*.544,h*.576,11,7,'#99c5b9','#5b8781',true);
  r(w*.159,0,w*.663,h*.213,'#adad60');
  for(let j=0;j<5;j++){
    const x=w*(.193+.128*j);
    glass(x,h*.069,w*.074,h*.092,2,1,'#896945','#483b34');
    if(j%2)cooler(a,x+5,h*.286);
  }
  sign(w*.196,h*.154,w*.193,h*.076,white,'DB CLASSES','#445793');
  sign(w*.502,h*.135,w*.121,h*.066,'#31312c','Dant','#8ac094');
  sign(w*.416,h*.294,w*.187,h*.075,'#589b99','PRAKASH NETRALAYA');
  sign(w*.136,h*.666,w*.221,h*.12,white,'VitaLife clinic','#303f78');
  sign(w*.685,h*.444,w*.164,h*.077,white,'Dental Clinic','#873632');
  retailers(a,.795,[[.136,'','#4e332e','goods'],[.236,'ALPHA','#d4c7ae','dress','#615530'],
    [.369,'ADITYA','#e1dbcb','goods','#aa392f'],[.666,'','#af8345'],[.811,'+  CHEMIST','#597d73','goods'],[1,'IDBI BANK','#bd5733']]);
  glass(w*.354,h*.487,w*.313,h*.302,6,3,'#898c7d','#4f463d');
  r(w*.354,h*.403,w*.313,h*.101,'#a6a157');
  text('ARCADE',w*.506,h*.453,w*.273,h*.062,white);
  r(w*.354,h*.788,w*.313,5,'#be944c');
}

export const linkRoad={
  1085350318:{front:8,draw:kode,name:'The Kode',doors:[['The Kode',2315.9,1599.3]]},
  1124058289:{front:5,draw:smartBiz,name:'Smart Biz',doors:[
    ['Fish Curry Rice',2205.5,1588.7,.436,1,.34],['Smart Biz',2209.7,1589,0,1,0,.34]]},
  359796581:{front:1,draw:iriz,observedLevels:9,doors:[
    ['HDFC Bank · S R Iriz',2070.5,1668.8,0,.306,.807],['FirstCry · S R Iriz',2072.3,1656.9,.306,.5,.741],
    ['Euphoria',2073.9,1646.4,.5,.747,.748],['Kotak Mahindra Bank · S R Iriz',2075.7,1634.5,.747,1,.79],
    ['S R IRIZ',2073,1652.3,0,1,0,.73]]},
  1327228033:{front:1,draw:sahara,doors:[['Sahara Novelty',2088,1696.9,0,.465,.69]]},
  359796589:{front:0,draw:ven,doors:[
    ['Unity Small Finance Bank - Pashan',2058.7,1747.9,.331,.606,.783],
    ['Ven Business Center',2058.9,1746.9,0,1,0,.781]]},
  1461534371:{front:5,draw:cloudnine,name:'Cloudnine Hospital',bays:[[[2047.6,1809.6],[2051.2,1794.1],5,0,1,.03,.695]],doors:[['Cloudnine Hospital',2049.2,1804]]},
  359796564:{front:1,draw:habibs,name:'Varadshree',height:18.7,doors:[
    ['Habibs',2041.4,1875.8,0,.59,.784],['Varadshree',2042.5,1871.4,0,1,0,.78]]},
  598513502:{front:1,draw:greenGlass},
  359796569:{front:1,draw:appliance},
  359796588:{front:0,draw:uttam,name:'Uttam Super Store',doors:[
    ['Cafe Peiskos',2030.5,1961.8,0,.351,.79],['Uttam Super Store',2031.7,1956.1,.351,.674,.79],
    ['Uttam Medico',2032.7,1950.6,.674,1,.79]]},
  359979187:{front:0,draw:tiger,name:'TigerCubs Preschool',doors:[
    ['TigerCubs Preschool',2053.1,1927.1,0,.828,.49,1,5],['Spectrum Automation',2048.4,1953.4,.563,1,.38]]},
  1101698161:{front:0,draw:boxoffice,name:'Boxoffice Space',doors:[
    ['Zudio · Baner–Pashan Link Road',2044,2007.7,0,1,.819],['Boxoffice Space',2044,2007.7,0,1,0,.819]]},
  359796596:{front:3,draw:kubera,name:'Kubera Bahaar',doors:[
    ['Jayhind Xerox & Stationery',2031,2044,.128,.237,.864],
    ['Mataji Super Market',2026.2,2075.5,.829,1,.864],['Kubera Bahaar',2026,2076.4,0,1,0,.86]]},
  1085348439:{front:10,draw:prestige,doors:[['Prestige Avenue',1994.9,2125.3]]},
  359942939:{front:1,draw:medplus,name:'MedPlus · Link Road',doors:[['MedPlus · Link Road',1951.3,2206.9,0,.674,.69]]},
  359943058:{front:1,draw:pergola,height:15.9,doors:[
    ['State Bank ATM',1968.8,2246,0,.081,.73],['Virat Tyres',1972.6,2229.2,.382,.482,.732],
    ['Royal Pets House',1975.2,2217.3,.657,.763,.732],['Bliss',1974.3,2221.7,.531,.685,.63,.732]]},
  359943031:{front:3,draw:gulmohar,doors:[['Gulmohar Society',1957.8,2400.8]]},
  359942937:{front:17,draw:orange},
  359942935:{front:7,draw:orange},
  1094465379:{front:0,draw:clinicTower},
  359990931:{front:4,draw:orange},
  359990961:{front:0,draw:arcade,height:16.4,bays:[[[1986.1,2631.5],[1988.4,2634],0,.354,.46,.414,.803],[[1988.4,2634],[1991.7,2635.4],0,.46,.58,.414,.803],[[1991.7,2635.4],[1995.6,2635.7],0,.58,.667,.414,.803]],doors:[
    ['VitaLife Clinic',1982.1,2631.5,.136,.357,.666,.788],
    ['Prakash Netralaya',1990.2,2635.1,.39,.632,.251,.391],
    ['Aditya Electricals',1983.8,2632.2,.236,.369,.793],['IDBI Bank',2002.2,2640.4,.811,1,.796],
    ['Mont Vert Arcade',1990.4,2635.1,.369,.666,.393]]},
  1101698158:{front:2,draw:shop(2,[[1,'GOODYEAR','#2d3444','shut','#eaca4c']]),name:'Goodyear Autocare',doors:[['Goodyear Autocare',1924.3,2561.1]]},
  1088911019:{front:1,draw:shop(1,[[1,'ऑटो सर्विस','#312c2b','shut']])},
  1088911018:{front:2,draw:shop(2,[[1,'MAANIS LITTI CHOKHA','#3e3029','food']]),name:'Maanis Litti Chokha',doors:[['Maanis Litti Chokha',1920.4,2584.8]]},
  1088911020:{front:2,draw:shop(2,[[1,'Delicious Bakery','#373234','goods']]),name:'Delicious Bakery',doors:[['Delicious Bakery',1909.9,2590.4]]},
  1088911021:{front:1,draw:shop(1,[[1,'श्रीराम रसवंती','#31503a','food','#f4cd62']]),name:'Shriram Raswanti',doors:[['Shriram Raswanti',1892.4,2591.9]]},
  1088911049:{front:3,draw:shop(3,[[.281,'','#503c31','shut'],[.484,'खानदेश','#dfdcd4','food','#ce5331'],[.605,'Mobile','#3d3836','goods'],[.721,'SHWETA','#be413b','goods'],[1,'','#826c5d','food']]),name:'Khandesh',doors:[['Khandesh',1878.2,2623.2,.281,.484,.19]]},
  359777558:{front:0,draw:vascon,name:'Vascon Eco Tower',height:26.8,bays:[[[2647.4,1433.1],[2647.9,1407.6],0,0,1,.635,.855]],doors:[
    ['Samsung SmartPlaza',2648.1,1416.2,.325,1,.751],['Vascon Eco Tower',2648,1420.4,0,1,0,.751]]},
  359777504:{front:3,draw:focus},
  359777502:{front:7,draw:focus},
  [-2649]:{front:2,draw:passport,name:'Regional Passport Office',height:18.1,poly:[[2644.4,1456.2],[2644.1,1506.4],[2657.4,1506.7],[2657.1,1456.6]],doors:[['Regional Passport Office',2659,1499.1]]},
  360232832:{front:1,draw:passportAnnex,height:4.3},
  1039534118:{front:2,draw:montclaire,name:'Montclaire',roofCut:e=>e===2?u=>u<.17?.088:u>.62?.165:0:undefined,
    bays:[[[2485.6,1610.4],[2394.9,1605.1],2,0,1,.556,.753]],doors:[
    ['7-Eleven',2473.5,1609.2,.059,.218,.888],['MR.DIY',2454.6,1608,.218,.474,.888],
    ['Pizza Hut · Montclaire',2438,1607,.474,.584,.888],['Style Union',2418,1605.9,.584,.912,.888],
    ['Bank of Maharashtra · Corporate Office',2447,1607.6,.196,.663,.55,.6],
    ['Montclaire',2410.9,1605.4,.663,.989,0,.87]]},
  359777588:{front:1,draw:nano,doors:[['Nano Space',2466.5,1575.9]]},
  359777535:{front:0,draw:scaffold},
  359777602:{front:0,draw:capital,bays:[[[2316.3,1562.9],[2321.1,1563.1],0,.69,.992,.075,.765]],doors:[
    ['Origin Bistro',2309.6,1563.2,0,.562,.777],
    ['Chota Bite by Cafe Goodluck',2323.6,1548.3,0,.462,.777,1,5],
    ["Greedy Man's Pizzeria",2324.1,1539.5,.462,1,.777,1,5],['The Capital',2313.1,1563.4,0,1,0,.777]]},
  359777523:{front:3,draw:regent,doors:[
    ['Pan India Eatery',2224.6,1554,.029,.24,.635],
    ['Pagdandi Books Chai Cafe',2241.4,1555.3,.277,.569,.635],
    ['IDFC FIRST Bank - Baner Branch',2268.1,1557.3,.798,.963,.635],
    ['Regent Plaza',2245.9,1555.6,0,1,0,.635]]},
  1085349479:{front:1,draw:occasions,doors:[['Occasions',2188.9,1557.6]]},
  359777647:{front:0,draw:highStreet,height:16.3,bays:[[[2096.9,1550.1],[2115.4,1549.9],0,0,1,.31,.584]],doors:[
    ['Dr Mehta Dental Care & Cure',2100.3,1550.4,0,.367,.095,.31],['18 High Street',2110.2,1550.3,0,1,.31]]},
  1085349478:{front:3,draw:solitaire,doors:[['Solitaire Nine',2084.1,1553.3]]},
  359796605:{front:1,draw:chef,name:'Business Square',doors:[
    ['Chef Mart',2134.3,1586.1,0,.582,.61],['Precision Dental Care',2129.2,1585.7,.582,1,.386,.601],
    ['Business Square',2132.1,1586,0,1,0,.38]]},
  1088852820:{front:1,draw:fortune}
};
for(const site of Object.values(linkRoad))site.road='Baner–Pashan Link Road';
