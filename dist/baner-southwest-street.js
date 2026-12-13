import {blockProps,boundaries,label,lights,line,rect} from './baner-west.js';

// Small groups let the two cameras skip whole streets. Also keep the stock
// verge beyond each set of hand-placed entrances and trees.
const square=[
  [[443,845.9],[450,845.1],'planter'],
  [[473.8,842.9],[483.1,840.6],'planter'],
  [[527.3,856.8],[571.1,844.6],'blue'],
  [[527.3,856.8],[533.1,914.5],'blue'],
  [[573.9,842.6],[579,842.2],'planter'],
  [[591.3,839.9],[596.9,839.4],'planter'],
  [[613.6,831.3],[625,828.9],'rail']
];
const banks=[
  [[290.1,906.5],[296.1,905.2],'rail'],
  [[314.7,904.5],[317.6,903.9],'parapet'],
  [[323.6,902.3],[332.3,900],'rail']
];
const avenue=[
  [[-61.3,946.4],[-53.6,946.8],'parapet'],
  [[-45.3,948],[-37.3,949.1],'parapet']
];
const clinic=[
  [[1084,714],[1128,715.1],'blue'],
  [[1133.5,715.1],[1168,714.5],'blue']
];
const acropolis=[
  [[-772.7,1036.6],[-776.6,1053.2],'rail'],
  [[-778.4,1060.4],[-781.5,1073.3],'rail'],
  [[-783.3,1079.7],[-784.2,1082.9],'planter']
];
const treza=[
  [[-804,1182.8],[-815.7,1204.2],'blue'],
  [[-800.3,1190.6],[-805.3,1200.3],'planter'],
  [[-810.7,1211.4],[-813,1215.9],'planter'],
  [[-816.1,1221.8],[-820.2,1229.9],'planter']
];
const grocery=[
  [[-549,1108.9],[-520.5,1093],'parapet'],
  [[-546.8,1120],[-540.2,1116.6],'planter']
];
const highStreet=[
  [[512.8,960],[515.4,983.1],'rail'],
  [[514.3,1007],[522.4,1085.6],'parapet'],
  [[523.1,1091.8],[525.2,1111.8],'planter'],
  [[526,1119],[529.1,1148.8],'planter'],
  [[545.4,1029.7],[547.2,1046.4],'mesh'],
  [[548.2,1054],[554.3,1112.7],'mesh'],
  [[554.9,1118],[558.1,1149.6],'blue']
];
const galaxy=[
  [[550,1321.4],[551.5,1339.7],'rail'],
  [[552.4,1352.4],[553.5,1366.8],'rail'],
  [[534.2,1371.7],[546.1,1370.6],'rail'],
  [[515.7,1374],[528.3,1372.9],'rail']
];
const sus=[
  [[-307.9,1959.7],[-301,1961],'parapet'],
  [[-289.5,1962],[-285.1,1962.9],'planter'],
  [[-258.1,1965.3],[-252.2,1966.5],'planter'],
  [[-244.2,1968],[-236.2,1969.4],'parapet']
];
const estia=[
  [[1112.5,1179.9],[1153.4,1159.4],'blue'],
  [[1194.2,1138.8],[1219.3,1126],'rail'],
  [[1135,1199],[1150,1191.3],'parapet'],
  [[1161,1185.5],[1179,1176.1],'parapet']
];
export const southwestWalls=[...square,...banks,...avenue,...clinic,...acropolis,...sus,...estia,...treza,...grocery,...highStreet,...galaxy];
export const southwestVerge=(x,y)=>y>662&&x<1310&&(
  x>=436&&x<=630&&Math.abs(y+.241*x-970)<26||
  x>=284&&x<336&&y>890&&y<917||
  x>=-120&&x< -32&&y>940&&y<981||
  x>=1083&&x<1170&&y>681&&y<724||
  x>=-795&&x< -768&&y>1030&&y<1093||
  x>=-831&&x< -784&&y>1177&&y<1241||
  x>=-557&&x< -518&&y>1095&&y<1158||
  x>=503&&x<560&&y>955&&y<1161||
  x>=495&&x<565&&y>1311&&y<1379||
  x>=-315&&x< -229&&y>1944&&y<1976||
  x>1110&&x<1250&&Math.abs(y+.52*x-1777)<26);

export function southwestGround({left,right,top,bottom},path,slab){
  if(top>1990||bottom<665||left>1310||right< -833)return;
  // Project each landing out from its building edge in metres. Alternating
  // bands mark the step noses, leaving all driveways and kerbs clear.
  function landing([x,y],[u,v],depth,rows=3,col='#ab9e8a'){
    if(Math.min(x,u)>right+depth||Math.max(x,u)<left-depth||
       Math.min(y,v)>bottom+depth||Math.max(y,v)<top-depth)return;
    const len=Math.hypot(x-u,y-v),dx=(y-v)/len,dy=(u-x)/len;
    const a=d=>[x+dx*d,y+dy*d],b=d=>[u+dx*d,v+dy*d];
    path(a(0),b(0),b(depth),a(depth),Math.ceil(depth),Math.ceil(len),col);
    for(let i=0;i<rows;i++){
      const d=i*.37;
      slab(a(d),b(d),b(d+.25),a(d+.25),i%2?'#6b6560':'#87827a');
      slab(a(d+.25),b(d+.25),b(d+.34),a(d+.34),'#c8beae');
    }
  }
  landing([453.4,838.3],[472.8,836.3],5.6,4);
  landing([596.2,842.7],[575.2,844.9],4.1,5,'#8b8881');
  landing([614,838.4],[607.8,839.5],6.1,1);
  landing([532,827],[589.1,811.3],2.7,0,'#a3876b');
  landing([305.3,913.5],[293.5,915],6.9);
  landing([325.2,908.3],[315.4,910.4],5.3,2);
  landing([-66,970.8],[-80.5,973.6],3.1,1);
  landing([1123.1,683.5],[1144.7,684],6.2,2);
  landing([-793.8,1081.9],[-789.8,1068.9],9.7);
  landing([-793,1067.5],[-792.1,1062.2],12.9);
  landing([-787,1063.1],[-784.5,1051],9.1);
  landing([-783.2,1048.2],[-781.3,1040],8);
  landing([-789.4,1183.2],[-815.3,1234.3],8.4,6,'#8e8c82');
  landing([-519,1135.8],[-551.6,1152.2],9.8,2);
  landing([505.1,987.6],[501.9,959.3],1.2,1);
  landing([516.5,1150.3],[503.6,1011.2],3.8,3,'#85817c');
  landing([550.7,1368.6],[546.9,1321.3],3.1,3,'#84817e');
  landing([499,1372.8],[532,1370.1],3.4,2,'#857f76');
  landing([-306,1949.9],[-280.6,1955.6],7.8,4,'#a1958b');
  landing([-257.2,1954.9],[-236.8,1957.7],9,5);
  landing([1215,1089],[1217.5,1026],3,2,'#918b83');
  landing([1200.6,1178.2],[1187.3,1179.1],6.2,2);
}

function flowerBox(g){
  const r=rect(g);
  r(-15,-5,30,5,'#8e5945');r(-16,-6,32,2,'#bd8962');
  for(let k=0;k<24;k++){
    const x=(k*7)%29-14,y=-9-k%3;
    r(x,y,2,-6-y,k%2?'#5d7735':'#798938');
    r(x-1,y-1,3,2,k%3?'#ffc353':'#f2913e');
  }
}
function board(g,width,base,color,title,fg,size=8){
  const r=rect(g),x=-width/2;
  r(x,base-16,width,16,color);
  r(x,base-16,width,1,'#fffada5e');
  r(x,base-1,width,1,'#171a258e');
  label(g,title,0,base-8,width-4,size,fg);
}
function cabinet(g){
  const r=rect(g);
  r(-8,-17,17,17,'#5e6668');r(-8,-17,15,14,'#94a1a3');
  r(-9,-18,18,2,'#767a7c');r(-6,-7,4,1,'#3b494e');
  r(-1,-17,1,14,'#474d51');
  for(const x of [-7,0,2]){
    r(x,-13+x%2,5,7,'#d2c6a7');r(x+1,-12+x%2,3,2,'#b65747');
    r(x,-9+x%2,4,1,'#555155');
  }
}
function shelter(g,red=false){
  const r=rect(g);
  for(let j=0;j<5;j++){
    const w=20+j*6;
    r(-w/2,-30+2*j,w,2,red?(j%2?'#b73930':'#d44737'):(j%2?'#ceb98f':'#e7d6b1'));
  }
  for(const x of [-18,17])r(x,-20,1,20,'#524739');
  if(red){
    for(const x of [-15,8]){
      r(x,-11,8,7,'#a93129');r(x,-5,1,5,'#763426');r(x+7,-5,1,5,'#763426');
    }
  }else{
    r(-15,-8,30,8,'#995631');
    for(let j=0;j<8;j++)r(-14+j*4,-10-j%2,3,3,j%3?'#f2ad33':'#9dba43');
    r(-16,-8,32,1,'#e3af68');r(-14,-4,29,1,'#623b27');
  }
}
function booth(g){
  const r=rect(g);
  r(-12,-24,24,24,'#9e8a6e');r(-12,-24,21,24,'#d7c8ac');
  r(-14,-26,28,3,'#44433b');r(-10,-21,16,10,'#3f5862');
  r(-4,-21,1,10,'#b8c3b6');r(-10,-20,16,2,'#284458');
  r(-13,-11,24,2,'#8a6d51');
}
function billboard(g,title='CROWN',sub='BALEWADI HIGH STREET'){
  const r=rect(g);
  for(const x of [-34,31]){
    r(x,-56,3,56,'#3a3935');
    for(let j=0;j<3;j++)line(g,[x,-j*15],[x+8,-j*15-15],'#494643');
  }
  r(-56,-88,112,49,'#38373a');r(-55,-87,110,47,'#e7e2d4');
  label(g,title,-25,-71,47,10,'#5d4c37');
  label(g,sub,-25,-61,49,4,'#495353');
  for(let j=0;j<4;j++){
    r(j*10+8,-81+j*2,10,36-j*2,j%2?'#806247':'#ad9675');
    for(let k=0;k<6;k++)r(j*10+9,-79+k*5+j,7,3,'#536f82');
  }
}
function steelGate(g){
  const r=rect(g);
  for(const x of [-46,43])r(x,-43,3,43,'#575450');
  r(-46,-46,92,8,'#736e65');
  label(g,'SIDDHANT COURTYARDS',0,-42,82,5,'#fff0cd');
}
function autoTyres(g){
  const r=rect(g);
  for(let i=0;i<4;i++){
    r(-6,-4-i*4,12,4,'#26292d');r(-5,-4-i*4,11,1,'#565049');
  }
  for(let k=0;k<16;k++){
    const f=k*Math.PI/8,t=(k+1)*Math.PI/8;
    line(g,[6*Math.cos(f),-22+6*Math.sin(f)],[6*Math.cos(t),-22+6*Math.sin(t)],
      k%3?'#c09a4f':'#d4b062',3);
  }
}
function basalt(g){
  const r=rect(g);
  r(-23,-19,46,19,'#514f4b');r(-23,-20,46,1,'#797876');
  for(let k=0;k<56;k++)r(-22+(k*17)%41,-18+(k*13)%17,1+k%3,1,k%2?'#655f56':'#393b39');
}
function retailGate(g){
  const r=rect(g);
  r(-16,-18,32,18,'#59574d');r(-16,-18,32,1,'#bfb49e');
  label(g,'RETAIL',0,-13,25,6,'#ede6ce');label(g,'GATE 1',0,-6,25,6,'#ede6ce');
}
function sculpture(g){
  const r=rect(g);
  r(-11,-5,22,5,'#4e4b45');
  for(let j=0;j<3;j++){
    const color=['#9c2924','#c8513a','#bf3124'][j];
    const x=(j-1)*4;
    line(g,[x-6,-5],[x,-31],color,2.8);
    line(g,[x,-31],[x+6,-5],color,2.8);
  }
}
export function southwestStreet(c,p,s,add,visible,panel,sprite){
  if(!visible(461,1295,7500))return;
  const {plant,person,park,depth}=blockProps(c,p,s,add,visible,sprite);
  const plate=(x,y,w,draw,dx=1,dy=0)=>{
    if(!depth||p(x,y)[2]>=depth-1.25)panel(x,y,w,draw,dx,dy);
  };
  function street(walls,lamps){
    boundaries(c,p,s,add,visible,walls);
    lights(c,p,s,add,visible,depth,null,[],lamps);
    for(const [[x,y],[u,v],kind] of walls){
      if(kind!=='planter')continue;
      const n=Math.ceil(Math.hypot(u-x,v-y)/1.74);
      for(let j=0;j<n;j++){
        const f=(j+.5)/n;
        plant(x+(u-x)*f,y+(v-y)*f,14+j,1.38+j%3*.09,'bush');
      }
    }
  }
  if(visible(532,844,674)){
    street(square,[[448,847.6],[475.3,842.2],[550,850.4],[570,845.2],[611,832]]);
    plate(448.5,841.5,92,g=>{
      const r=rect(g);
      for(const x of [-45,41])r(x,-42,4,42,'#825445');
      board(g,92,-34,'#a5634d','66 HIGH STREET SQUARE','#fae4ac');
    },.99,-.1);
    plate(453.2,842.1,32,flowerBox);plate(472.6,841.1,32,flowerBox);
    plant(476.5,840.8,42,1.94,'sparse');plant(444.2,839.6,27,1.94,'tree');
    plant(440.4,843.4,67,2.14);plant(451.7,844.3,23,1.75,'sparse');
    plant(481.6,838.3,28,1.84);plant(473.3,843.6,19,1.7,'bush');
    for(let j=0;j<5;j++)park(454.4+1.1*j,845.8-.23*j,-.31,-.95,j);
    person(466.8,841,'neighbor',2);person(465.3,841,'reader',4,-1);
    plate(573.5,842.9,29,g=>{
      const r=rect(g);
      r(-2,-56,4,56,'#342929');r(-13,-72,26,26,'#af3229');
      label(g,'M',0,-59,22,24,'#ffca42');board(g,28,-27,'#342922','McCafé','#f8ead0');
    },.96,-.26);
    plate(593.6,839.2,68,g=>board(g,68,-4,'#3b3431','WESTPORT','#e4d9c7',11),.98,-.15);
    for(const x of [575.9,580.7,591.2,596.8])plant(x,843.7-.13*(x-576),Math.round(x),1.44,'palm');
    for(let j=0;j<4;j++)park(598.8,844.3+3.1*j,.98,.03,j+3,'car');
    plant(617,831,14,1.87,'tree');plant(608,834,16,1.51,'palm');
    person(589.6,841.4,'student',1);
    plate(537.8,826.7,43,g=>shelter(g),.965,-.264);
    plate(546.2,824.3,43,g=>shelter(g),.965,-.264);
    person(543,826.9,'server',0);person(561.1,821.9,'neighbor',3);
    plant(530.7,828.4,9,1.97);plant(558.8,822.3,12,1.43,'sparse');
    for(const x of [528,536,547,568,574,579,586,589])plant(x,816-.27*(x-532),x,2.34,'palm');
    plate(549,810.7,112,g=>billboard(g,'POWER','ADDRESS'),.96,-.27);
    plate(593.6,809.6,112,g=>billboard(g,'Ready','Possession'),.78,.63);
    plate(590.4,814.2,17,autoTyres,.96,-.27);plate(577.6,817.4,17,autoTyres,.96,-.27);
    for(let j=0;j<4;j++)park(563.6+1.18*j,821.1-.31*j,.23,.97,11+j);
    park(533,828.4,1,-.24,8,'auto');park(571.5,819.3,1,-.24,9,'auto');
  }
  if(visible(313,903,332)){
    street(banks,[[294,904],[333,899]]);
    plate(314.8,904.2,18,cabinet,.97,-.24);plate(316.6,903.9,18,cabinet,.97,-.24);
    plant(292,908.6,16,1.85);plant(330.4,903.3,5,1.48,'sparse');
    for(let j=0;j<4;j++)park(297+j*1.2,906.6-j*.25,.32,.95,j+22);
    park(328,904.6,-.25,-.96,10,'car');person(317.7,908,'neighbor',2);
  }
  if(visible(-78,959,410)){
    street(avenue,[[-70,968.4],[-118,968.8]]);
    plant(-62.9,945,24,1.47);plant(-42,945.7,16,1.8);
    plant(-84.3,971.6,3,1.58,'sparse');plant(-105,971.9,12,1.89);
    plate(-77.8,971.6,52,g=>{
      const r=rect(g);
      for(const x of [-24,24])r(x,-49,1,49,'#625550');
      board(g,52,-39,'#a72a27','Sandwich Express','#ffcb42',7);
      board(g,52,-24,'#d27727','सँडविच एक्सप्रेस','#fff7ca',6);
    });
    for(let j=0;j<4;j++)park(-71+j*1.12,967.7,.26,.97,12+j);
    person(-74.1,968.4,'neighbor',4);person(-75.4,968.2,'student',2,-1);
  }
  if(visible(1122,704,418)){
    street(clinic,[[1094,690.1],[1146,713.7]]);
    for(const x of [1117,1123,1135,1145,1150])plant(x,690,Math.round(x),1.65,'palm');
    for(let j=0;j<6;j++){
      const x=1089+j*13.1;
      plate(x,714.1,90,g=>{
        const r=rect(g);
        r(-45,-26,90,25,j%2?'#343c73':'#aa443a');
        label(g,j%2?'KOHINOOR':'SADA SUKH RAHO',0,-15,81,10,'#fff1d9');
      });
      plant(x,717.6,44+j,1.82+.16*(j%3));
    }
    park(1126,688.3,.99,.02,10,'car');park(1139,688.7,-.99,-.02,0,'car');
    person(1133,687,'neighbor',1);
  }
  if(visible(-782,1061,397)){
    street(acropolis,[[-775.3,1045],[-780.5,1067]]);
    plate(-780.6,1035.8,53,g=>{
      const r=rect(g);
      r(-26,-42,7,42,'#323239');r(21,-42,5,42,'#444441');
      board(g,53,-29,'#292929','GANGA ACROPOLIS','#ddd1b1',6);
    },.19,-.98);
    plate(-786.7,1082.5,28,booth,.24,-.97);
    for(const y of [1042,1043.3,1044.6,1050,1051.4,1067,1068.3,1069.6,1071,1072.3,1081]){
      park(-775.6-.25*(y-1040),y,-.97,-.25,Math.round(y));
    }
    plant(-789.4,1084,43,1.87,'palm');plant(-779.5,1033.2,21,1.88);
    person(-782.2,1058,'student',4);person(-787.4,1076.8,'neighbor',0);
  }
  if(visible(-809,1206,386)){
    street(treza,[[-807,1203],[-816.1,1229.2]]);
    plate(-812.5,1204.4,24,g=>{
      const r=rect(g);
      r(-1,-51,2,51,'#3e474a');r(-11,-53,22,14,'#272d2c');
      label(g,"K.K'S",0,-49,16,5,'#f3cd55');label(g,'CAFE',0,-43,17,5,'#d5d7b3');
      r(-7,-35,15,13,'#383837');r(-1,-34,3,11,'#55d977');r(-6,-30,13,3,'#55d977');
    },-.46,.89);
    for(let j=0;j<11;j++)park(-805.2-.6*j,1189+j*1.21,.86,.52,8+j);
    for(let j=0;j<4;j++)park(-821.7-.65*j,1222+j*1.3,.92,.41,j+3);
    plant(-815,1224,17,1.65,'palm');plant(-818.1,1230,23,1.71,'palm');
    plant(-800,1188,26,1.42);person(-811.3,1219.6,'neighbor',4);
  }
  if(visible(-540,1124,361)){
    street(grocery,[[-523,1126],[-556.7,1142]]);
    for(const x of [-547,-537,-526])plant(x,1143.1-(x+547)*.51,x+600,1.41,'palm');
    for(const x of [-544,-527,-521])plant(x,1106.7-(x+544)*.52,x+613,2.01,'sparse');
    plate(-533.6,1137.2,42,g=>shelter(g),-.89,.45);
    plate(-529,1135.7,42,g=>shelter(g),-.89,.45);
    for(let j=0;j<7;j++)park(-541.7+j*1.05,1134.9-j*.51,.41,.9,j);
    park(-549.2,1141.7,.76,-.65,7,'car');
    person(-535.4,1139.7,'neighbor',1);person(-536.3,1139,'server',4,-1);
  }
  if(visible(530,1062,758)){
    street(highStreet,[[514.9,967.6],[518,1021],[522,1062],[527.9,1108],[532.4,1148]]);
    for(let k=0;k<16;k++){
      const y=1009+k*4.64,x=515.5+k*.485;
      plate(x,y,46,basalt,-.104,-.995);
      if(k%2)plant(x+.69,y,87+k,1.61+.22*(k%4),'sparse');
    }
    for(const [x,y] of [[524.3,1094],[525.5,1108.2],[527.6,1124.8],[530,1143.6]])
      plant(x,y,Math.round(y),1.7,'sparse');
    plate(526.3,1111.5,30,retailGate,-.1,-.995);
    plate(530,1149.6,23,sculpture,-.1,-.995);
    plate(530.2,1166.1,92,steelGate,-.1,-.995);
    plate(531.5,1140,43,g=>shelter(g),-.11,-.994);
    plate(551.7,1069.1,112,g=>billboard(g,'Luxury','Residences'),.67,.74);
    for(let j=0;j<20;j++){
      const x=544.9+j*.61,y=1030+j*5.8;
      if(j===3||j===4||j===15)continue;
      plant(x+.83,y,7+j,1.81+j%4*.23,j%5?'bush':'sparse');
    }
    for(let j=0;j<9;j++)park(520.2+.14*j,1044+1.19*j,-.96,.26,j+7);
    park(521.9,1064,.1,.99,0,'car');park(522.6,1070,.1,.99,10,'car');
    park(534.5,1146.1,-.07,-.99,0,'car');
    person(529.7,1138.2,'reader',4);person(526,1115.3,'neighbor',1);
  }
  if(visible(527,1345,404)){
    street(galaxy,[[550.7,1332],[530,1372]]);
    for(const [x,y] of [[550.1,1323],[551.1,1335],[552.6,1355],[542,1371.2],[527,1372.6],[508,1374.9]])
      plant(x,y,Math.round(x),1.6,'sparse');
    plate(552.3,1349,27,g=>{
      const r=rect(g);r(-13,-26,26,26,'#222322');
      for(let j=0;j<3;j++){
        line(g,[-10+j*3,-13],[0,-24+j*2],'#aa9157');
        line(g,[0,-24+j*2],[10-j*3,-13],'#aa9157');
      }
      label(g,'AMBROSIA',0,-9,23,4,'#dcc887');label(g,'GALAXY',0,-4,18,4,'#dcc887');
    },-.08,-.997);
    for(let j=0;j<6;j++)park(500.3+j*1.15,1376.9-j*.17,.24,.97,j+6);
    park(552.3,1345,.03,.99,6,'auto');person(552.1,1341.2,'neighbor',3);
  }
  if(visible(-270,1962,450)){
    street(sus,[[-307.5,1961.3],[-278.2,1964.6],[-233.6,1970.2]]);
    plate(-306.9,1956.4,28,booth,.98,.19);
    plate(-240.5,1969.6,78,g=>board(g,78,-3,'#655949','BANER BUSINESS BAY','#ffcf77'),.98,.19);
    for(const x of [-251.1,-246])plate(x,1962+.144*(x+250),32,flowerBox,.98,.14);
    park(-298.4,1959,.96,.18,0,'car');
    for(let j=0;j<5;j++)park(-258+j*1.14,1962.9+j*.15,.16,-.98,15+j);
    person(-282.5,1959,'server',2,-1);person(-245.4,1964.9,'neighbor',1);
    plant(-276.4,1958.3,3,1.8,'palm');plant(-233,1966,0,1.34,'sparse');
  }
  if(visible(1196,1139,760)){
    street(estia,[[1123,1173],[1180,1145],[1226,1124.2],[1175,1181]]);
    plate(1144.4,1161.6,112,g=>billboard(g),.89,-.45);
    plate(1226.7,1119.2,43,g=>shelter(g,true),.87,-.48);
    plate(1183,1144.6,18,cabinet,.89,-.45);
    for(let k=0;k<10;k++)plant(1151+7*k,1156-k*3.63,33+k,1.94+.16*(k%4),k%3?'tree':'bush');
    for(let j=0;j<7;j++)park(1232+j*1.2,1116.8-.81*j,-.72,-.68,j+2);
    park(1222.1,1121.6,.89,-.45,0,'car');park(1215,1125.7,-.89,.45,10,'car');
    for(const x of [1140,1165,1179,1185])plant(x,1197-.5*(x-1140),x,1.95);
    person(1223.9,1119,'reader',3);person(1225.2,1117.3,'student',2,-1);
  }
}
