// Restaurant forecourts on the lane north of Amar and along Baner Road.
import {blockProps,boundaries,steps,rect,label,line} from './baner-west.js';
import {drawPerson} from './baner-people.js';
import {spriteDirection} from './baner-camera.js';

export const diningWalls=[
  [[-24,-113.4],[-25,-121],'compound'],[[-25,-121],[-25,-127.9],'compound'],
  [[-25,-167],[-24,-177.6],'ivory'],
  [[-18.9,-189],[-18.9,-199.4],'blue'],[[-18.9,-199.4],[-18.9,-207],'hoarding'],
  [[-18.9,-207],[-18.9,-217],'blue'],
  [[638.9,229.4],[660.4,229.1],'divider'],[[664,228.96],[678.3,228.25],'divider'],
  [[618.8,251],[625.7,251],'compound'],
  [[1,-136],[1,-158],'compound'],[[1,-158],[2,-204],'compound'],
  [[661,218.8],[674.6,218.8],'planter'],
  [[661,212],[661,218.8],'rail']
];

export function diningGround(view,path,slab){
  const strip=(x,y,w,h,color)=>slab([x,y],[x+w,y],[x+w,y+h],[x,y+h],color);
  if(view.left<9&&view.right> -32&&view.top< -111&&view.bottom> -218){
    path([-26,-179],[-16.45,-179],[-16.25,-114],[-26,-114],65,11,'#c1ad93');
    path([-4.1,-205],[2,-205],[1,-134],[-3.97,-134],63,7,'#b9ad9b');
    for(const x of [-25.6,-21.9,-17.9])strip(x,-176,.34,49,'#605f5a');
    for(const y of [-166.5,-158,-153.1,-146.6,-139,-127.8]){
      strip(-26,y,9.5,.24,'#625e56');strip(-26,y+.24,9.5,.16,'#d7c8b1');
    }
    // Shadow inside the ramp, with white marble nosing on the stairs.
    strip(-26,-157.3,8.1,5.6,'#4b444050');
    for(let j=0;j<7;j++)strip(-25.7+j*.38,-151.4,.22,10.6,'#f2e6d393');
    for(const y of [-174,-171,-168,-140,-137.2,-134.4,-131.6,-128.8,-126,-123.2]){
      strip(-21.25,y,4.9,.115,'#f1eee1d9');
    }
    for(let i=0;i<11;i++)strip(-16.4,-160.2+i*.48,12.4,.19,'#f0e8da99');
    for(let i=0;i<17;i++)strip(-4.4,-204+i*4.1,4.85,.11,'#eae7d7be');
    strip(-16.8,-178,.32,51,'#72675e');strip(-16.48,-178,.09,51,'#dfcfaf');
    strip(-4.1,-204,.22,69,'#716a5e');
  }
  if(view.left<680&&view.right>579&&view.top<255&&view.bottom>210){
    path([638,218],[659,218],[659,221],[638,221],4,21,'#c2ac93');
    path([659,211.8],[678,211.8],[678,220],[659,220],8,19,'#ac9d86');
    path([582,236],[608,237.5],[607,251.3],[581,251],12,24,'#bcac94');
    path([606,237.7],[619,238],[619,251.2],[606,251],11,13,'#9f9c8e');
    path([619,238],[626.4,238.4],[626.4,251.2],[619,251],11,7,'#ada38f');
    for(let i=0;i<24;i++)for(let j=0;j<5;j++)
      strip(606.4+i*.505,248.5+j*.5,.506,.51,(i+j)%2?'#894c3c':'#dfd7c2');
    path([620.4,209.9],[627.5,209.9],[627.6,220],[620.6,220],10,7,'#b2a694');
    path([635.7,238.7],[690.3,236.7],[690.3,247.4],[635.7,247.4],10,50,'#afa798');
    strip(635.7,244.3,54.6,.32,'#7b756b');
    for(let x=636;x<691;x+=3.1)strip(x,238.5-(x-636)*.037,.11,4.7,'#f2e4cd8c');
    for(let i=0;i<9;i++)strip(583.2+i*2.75,237.6+i*.14,.13,5,'#ebe2d0af');
    strip(583.6,247.7,22.8,.32,'#807767');
    strip(638.8,220.25,19.4,.27,'#7b6d61');strip(638.8,220.24,19.4,.12,'#ecddc6');
  }
}

function ringLight(g,night){
  const r=rect(g);
  r(-1.1,-32,2.2,32,'#242528');r(.1,-32,.63,31,'#626262');
  r(-1.6,-4,3.2,4,'#33323a');
  for(let j=0;j<22;j++)r(Math.round(4.1*Math.cos(j*.286))-.6,Math.round(4.2*Math.sin(j*.286))-35.4,1.2,1.3,'#242629');
  r(-3.6,-36,7.2,1.7,'#434447');r(-2.8,-35,5.6,.85,night?'#fff4be':'#bfb79e');
}
function valet(g,red){
  const r=rect(g);r(-4,-1,8,1,'#514e4b');
  for(const x of [-3.5,3])r(x,-15,.75,15,'#363237');
  r(-5.5,-17,11,13,'#e4d9c1');r(-5.5,-17,11,2.8,red?'#992d26':'#ecd047');
  label(g,'VALET',0,-15.5,10,2.1,red?'#fff8e6':'#5e2821');
  r(-4.5,-13.6,9,5,red?'#8d362e':'#e9c447');
  label(g,red?'BAOKIN':'YANA',0,-11,8.7,2.7,red?'#fff3e1':'#763539');
  label(g,'PARKING',0,-6.5,10,2,'#4e4136');
}
function bollard(g){
  const r=rect(g);
  r(-1.1,-7,2.2,7,'#212227');r(-.6,-8,1.2,2,'#2f3034');r(-1,-6,2,1,'#cf4b31');
  r(-1,-3.5,2,.9,'#b94636');r(-.8,-7,.4,6,'#a3937e');
}
function ramp(g){
  const r=rect(g);
  for(let i=0;i<14;i++){
    const b=5+i*.45;
    r(-32+i*4.6,-b,4.7,b,'#aaa093');r(-32+i*4.6,-b,4.7,1.2,'#ded4bf');
    if(i%3===0){r(-32+i*4.6,-b-6,.8,6,'#474241');r(-32+i*4.6,-b,.5,b,'#807466');}
  }
  line(g,[-32,-11],[32,-17],'#514f4c',1);
}
function bunting(g,t){
  const r=rect(g);
  for(let j=0;j<15;j++){
    const x=-46+j*6,y=-33+Math.round(4*Math.sin(j*.44));
    r(x,y,6,.55,'#3a3027');
    const color=['#cc4531','#f4e7bc','#478275','#daa545'][j%4];
    for(let k=0;k<4;k++)r(x+k*.56+Math.sin(j*1.7+t*2)*k*.37,y+k*.94,4-k,1,color);
  }
}
function crosswinds(g){
  const r=rect(g);
  r(-38,-22,76,22,'#9a6857');
  for(let y=-22;y<0;y+=2){r(-38,y,76,.7,'#634139');r(-38,y+.65,76,.53,'#bf8771');}
  label(g,'CROSSWINDS',0,-11,68,8,'#4e3327');label(g,'CROSSWINDS',0,-12,68,8,'#e1bc79');
}
function workRoof(g){
  const r=rect(g);
  r(-34,-39,68,17,'#37432ed6');
  for(let j=0;j<17;j++){
    const x=-34+j*4;
    r(x,-44,4,6,['#6b6054','#766e5f','#5a5550','#807a70'][j%4]);
    r(x,-44,.61,6,'#aba091');
    if(j%4===0){
      r(x,-39,1.4,39,'#6c4a31');
      line(g,[x,-37],[x+11,-30],'#6f5538',.9);
    }
  }
  r(-34,-39,68,1.4,'#493928');
  for(const x of [-28,-21,-19,-11,1,9,23]){
    r(x,-13,2.4,4,'#c1b4a2');r(x,-12,2.4,1,'#8c4737');
  }
}

function parking({park,person}){
  for(const [y,id] of [[-124.6,10],[-127.4,1],[-130.2,7],[-133,-14],[-172.5,6]])
    park(-19.05,y,-1,.05,id,'car');
  for(const y of [-136,-137.4,-138.8,-140.1,-141.4,-167,-175.2,-177])
    park(-18.9,y,-1,-.3,Math.abs(Math.round(y*3))%10);
  park(-17.4,-147,.16,1,2,'delivery');
  park(-2.25,-146.8,.02,-1,12,'car');
  park(-2.25,-130,0,-1,3,'car');
  park(7.15,-112.85,1,.134,7,'car');
  for(let j=0;j<24;j++){
    if([6,10,11,13,17].includes(j))continue;
    park(-1.8+.3*Math.cos(j),-151-j*1.55,.99,-.21-.21*Math.sin(j),j%10);
  }
  person(-23.8,-138.2,'server',3);
  person(-18.25,-145.5,'post',4,-1);
  person(-18.5,-164,'neighbor',5,-1);
  person(-2,-123.5,'reader',6);
  person(-1.7,-124.8,'student',1,-1);
  person(-3,-125.5,'post',4);
  person(-21,-181,'guard',0);
}

// A server crosses the forecourt with an order, pauses for the courier
// and heads back. Keep the delivery bay clear of other walking routes.
function handoff(c,s,t,street,sprite){
  const u=t%19,f=Math.max(0,Math.min(1,u<10?(u-1)/4.8:(15-u)/4.8));
  const x=-24.6+5.4*f,y=-144.4-1.24*f,dir=u<10?1:-1;
  const [fx,fy]=street?spriteDirection(dir,-dir*.23):[dir,-dir*.23];
  sprite(x,y,()=>{
    drawPerson(c,[0,0],{kind:'server',variant:2,fx,fy,t,moving:f>0&&f<1,step:f*10,reduced:s.reduced});
    if(u<7.5){
      c.save();c.scale(fx<fy?-1:1,1);
      const r=rect(c);
      r(7,-18,8,9,'#643b26');r(8,-17,6,7,'#d4954f');r(8,-17,6,2,'#ffe2a2');
      r(10,-20,1,4,'#8d633b');r(13,-20,1,4,'#8d633b');r(10,-20,4,1,'#c5965f');
      c.restore();
    }
  });
}

function emirus(c,p,s,add,visible,panel,sprite,props){
  const {plant,t,depth,street}=props;
  const behind=(x,y)=>street&&p(x,y)[2]<depth-1.4;
  const along=(x,y,w,draw)=>panel(x,y,w,draw,0,-1);
  parking(props);
  if(visible(-21,-145,108))handoff(c,s,t,street,sprite);
  for(const y of [-135,-144.2,-150,-162.4]){
    const w=y===-150?41:49;
    along(-24.7,y,w,g=>{g.scale(1,.62);steps(g,w);});
    add.light?.(-24.3,y,4,'#ffd095',.63);
  }
  for(const y of [-157.7,-151.9])panel(-22.17,y,64,ramp,-1,0);
  for(const y of [-131,-140.4,-146.7,-158.2,-165.7,-169.2]){
    plant(-22.6,y,Math.abs(y|0),y===-146.7?.58:.83,'palm');
    plant(-22.6,y,(y+200)|0,.83,'pot');
  }
  along(-25.1,-154.8,54,g=>{
    const r=rect(g);
    r(-27,-7,54,7,'#363639');r(-27,-8,54,1,'#aaa8a1');
    for(let i=-26;i<27;i+=2){r(i,-12,.8,4,'#c9c6bc');r(i,-12,.4,4,'#fff6d7');}
  });
  for(const y of [-166.6,-165.55,-164.5,-158.6,-157.5,-151.6,-150.55,-149.5,-143.1,-142.1])
    along(-17.7,y,3,bollard);
  for(const y of [-132.5,-144,-166.2,-180.4]){
    if(!behind(-18,y))along(-18,y,9,g=>ringLight(g,s.night>.4));
    add.light?.(-18,y,3.6,'#ffdeab',.62);
  }
  along(-23.4,-135,92,g=>bunting(g,t));
  along(-19.1,-142.1,11,g=>valet(g,true));
  along(-17.25,-148.6,11,g=>valet(g,false));
  along(-22.2,-146,10,g=>{
    const r=rect(g);r(-.6,-24,1.3,24,'#28282a');
    g.fillStyle='#e7dfcd';g.beginPath();g.arc(0,-24,4.2,0,Math.PI*2);g.fill();
    label(g,'B',0,-24,6,7,'#b72527');
  });
  along(-24.8,-117.1,76,g=>{
    const r=rect(g);r(-38,-36,76,36,'#222729');
    for(let i=-38;i<38;i+=15)r(i,-35,8,34,'#575550');
    for(const i of [-32,-20]){
      r(i,-9,7,9,'#455037');r(i-1,-9,9,1,'#869156');r(i+3,-6,1,2,'#b4ba9b');
    }
  });
  along(-24.8,-124.6,74,g=>{
    const r=rect(g);r(-37,-30,74,29,'#414d57');
    for(let i=-37;i<37;i+=1.8)r(i,-29,.95,27,'#707f84');
    r(-4,-22,8,4,'#2e2b29');label(g,'NO PARKING',0,-20,7.5,1.5,'#f1dfc4');
    r(-37,-31,74,1,'#cec9b9');r(1,-40,36,9,'#dbd9cb');
  });
  if(!behind(.5,-147))along(.5,-147,113,g=>{
    const r=rect(g);r(-56,-33,112,1,'#393739');
    for(let i=-56;i<56;i+=7){r(i,-36,7,3,i%2?'#585652':'#676359');r(i,-36,.6,3,'#2f3436');}
    for(const x of [-54,-27,1,29,55]){r(x,-33,.8,33,'#3f3a34');line(g,[x,-27],[x+5,-33],'#575148',.62);}
    r(-18,-32,57,32,'#bfae94');r(-18,-32,57,1,'#81725d');
    r(-9,-13,6,4,'#e3d4b9');r(-8,-11,4,.8,'#7f483a');
  });
  wires(c,p,add,visible,behind);
  if(!behind(.45,-139.2))along(.45,-139.2,76,crosswinds);
  for(const y of [-152,-162,-172,-182,-192,-202])if(!behind(.45,y))along(.45,y,103,g=>{
    const r=rect(g);
    r(-52,-15,104,15,'#b59983');r(-52,-16,104,2,'#965e50');
    for(let i=-52;i<52;i+=26){r(i,-19,3.8,19,'#ae725c');r(i+.5,-18,.9,18,'#d6a78d');}
    for(let i=-52;i<52;i+=3)r(i,-23,.4,7,'#45403a');
    r(-52,-23,104,.8,'#333331');
  });
  for(const y of [-127,-133,-158,-169,-182,-188,-202])plant(.6,y,Math.abs(y),1.18);
  for(const y of [-170,-175,-188,-216])plant(-23.5,y,-y,1.2);
  for(const y of [-192.7,-199.5,-206.3,-213.1])if(!behind(-18.7,y))along(-18.7,y,68,workRoof);
  for(const [x,y,name] of [[-2.2,-143.5,'P1'],[-17.3,-196,'P2']])along(x,y,7,g=>{
    const r=rect(g);r(-.48,-21,.96,21,'#56575a');r(-3.5,-27,7,8,'#475786');
    r(-2.8,-26,5.6,5,'#f5ead0');label(g,name,0,-23.5,5.3,3.4,'#293057');
  });
}

function textiles(g,t){
  const r=rect(g);
  r(-21,-19,42,1,'#5f412e');
  for(const x of [-20,19])r(x,-19,1.1,19,'#997357');
  for(let j=0;j<10;j++){
    const x=-18+j*4;
    const dye=['#16736d','#c2523a','#dfa74c','#5b4f72','#dbc4a1'][j%5];
    r(x,-19,.6,3,'#232735');
    r(x-1.7,-16,3.6,4,dye);
    for(let k=0;k<6;k++){
      const dx=x+Math.sin(t*2+j*.5)*k*.19;
      r(dx-1.7,-12+k*1.3,3.7,1.4,dye);r(dx-1.4,-12+k*1.3,.8,1.4,'#ffffe338');
      if(k===4)r(dx-1.7,-12+k*1.3,3.7,.5,'#e3ac6b');
    }
  }
}
function hotel(g){
  const r=rect(g);r(-79,-32,158,31,'#302e26');
  for(let i=-77;i<79;i+=14){
    r(i,-28,11,18,'#3a3932');r(i+1,-26,7,4,'#48483b');r(i+2,-26,4,.9,'#f8cc80');
    r(i,-15,9,1,'#80715b');r(i+4,-15,.8,7,'#594331');
  }
  for(let i=-79;i<78;i+=26){
    r(i,-33,2,33,'#918777');r(i,-34,.6,33,'#c5b89d');
  }
  for(let i=0;i<12;i++)r(-78-i*.28,-41+i,156+i*.56,1.3,i%3?'#b19679':'#bea487');
  r(-81,-29,162,2,'#635343');r(-81,-28,162,.8,'#d9c8a9');
  for(let i=-81;i<81;i+=2)r(i,-27,1.3,1.7,'#514839');
  r(51,-27,29,6,'#705b43');label(g,'अमृता',65,-24,24,5,'#efe2cb');
}
function shops({park,person,plant,t},panel,add){
  // Unreadable corner banners are kept as painted menu strips.
  panel(622.2,251,69,g=>{
    const r=rect(g);r(-34,-37,68,37,'#393536');r(-34,-40,68,4,'#625452');
    for(const x of [-32,0]){
      r(x,-32,31,32,'#483c33');r(x,-24,30,21,'#1d2023');
      r(x,-39,31,12,x?'#934239':'#653534');
      for(let j=0;j<6;j++)r(x+3+4*j,-35,3,1+j%2,'#e3b980');
      r(x+4,-31,22,.65,'#dda891');r(x,-12,31,11,'#754023');
      if(x)for(let i=0;i<9;i++)r(x,-27+i*1.8,31,1.6,'#564338');
      else for(let j=0;j<7;j++)r(x+3+j*4,-15,2,3,j%2?'#cda650':'#c64937');
    }
    for(const x of [-29,28])r(x,-91,1.3,51,'#383538');
    r(-36,-90,72,44,'#454143');r(-35,-89,70,42,'#aec3ca');r(-35,-56,44,8,'#6ca29e');
    for(const x of [-30,-17,-5]){
      const h=x===-17?31:25;
      r(x,-55-h,12,h,'#d4bba6');r(x,-55-h,4,h,'#816d65');
      for(let i=1;i<h-1;i+=3)r(x+4,-55-h+i,8,2,'#484654');
    }
    r(9,-83,26,36,'#893636');r(13,-77,18,1,'#d7b584');r(15,-74,14,1,'#d7b584');
    for(let i=0;i<5;i++)r(12+i*4,-67,3,5,'#d79e7a');
  },-1,0);
  park(623.4,246.7,.32,1,6);person(621.1,248.3,'post',7);
  for(const x of [612.7,617.8,606.7])panel(x,249.7,9,g=>{
    const r=rect(g);r(-4,-20,8,20,'#47443b');r(-4,-20,8,18,x<610?'#e8e1d0':'#dfb446');
    r(-3.8,-19,7.6,2,'#9b4429');
    for(let i=0;i<8;i++){r(-3,-16+i*1.6,4,.6,'#6a4b32');r(2,-16+i*1.6,1,.6,'#80492d');}
  },-1,0);
  person(616.6,246.3,'student',3,-1);person(614.5,246.7,'student',7,-1);
  plant(606.35,248.8,43,.85,'pot');
  for(const x of [609,615])add.light?.(x,249.35,4,'#ffc985',.7);
  for(const x of [660.1,661.7,663.4,665.1])panel(x,218.25,17,g=>{
    const r=rect(g);r(-9,-9,18,9,'#cb997b');r(-9,-10,18,1,'#d4b99d');
    r(-9,-14,1.8,14,'#61564c');r(-8,-14,16,.8,'#352f29');
  },1,0);
  for(const x of [650,661.36,683.3]){
    panel(x,244.6,x===683.3?112:40,g=>steps(g,x===683.3?112:40),-1,0);
    add.light?.(x,244.2,5,'#ffe3bd',.73);
  }
  for(const x of [642.8,644.1,645.4,646.6,653,654.6,656,657.6,666,667.4,672,687,688.3])
    park(x,241.75-Math.sin(x),.12,1,Math.round(x)%10);
  for(let i=0;i<6;i++)panel(637.6+i*1.62,243.5,16,g=>{
    const r=rect(g);r(-8,-15,16,15,'#565454');r(-7,-15,15,14,'#dad7c8');
    r(-6,-14,11,12,'#797e7e');r(5.5,-14,1.8,2,'#9b4a3e');
    for(let j=0;j<6;j++)r(-6,-14+j*2,11,.67,'#afb1ae');
  },-1,0);
  person(649,242.7,'reader',6);person(664.3,244.5,'student',2);person(684.5,244.3,'neighbor',4,-1);
  plant(690.5,242.6,223,1.1);
  park(641.6,219.65,-.15,-1,6);park(650.7,219.75,1,0,0,'auto');
  person(643.5,219.4,'student',3);person(655.2,219.4,'server',2,-1);
  for(const x of [645.2,655.1])panel(x,220.1,6,g=>{
    const r=rect(g);r(-.5,-11,1,11,'#675a49');r(-2.8,-12,5.6,8,'#f4e9d0');
    r(-2.5,-11,5,1.5,'#b8593e');for(let j=0;j<4;j++)r(-2,-9+j,4,.4,'#926c51');
  },1,0);
  panel(668.5,216.4,158,hotel,1,0);
  for(const x of [663,668,671,674,676])plant(x,217.6,x,.81,'palm');
  for(const x of [641,646.8,656.4,672,604,593,586])
    add.light?.(x,x>620?219.6:248.9,4,'#ffe0a8',.63);
  for(const x of [584.4,586,590.5,597,598.6,605])
    park(x,243.8+(x-590)*.06,.33,1,Math.floor(x));
  panel(588.5,247.3,42,g=>textiles(g,t),-1,0);
  panel(584.7,245.4,23,g=>{
    const r=rect(g);r(-.56,-24,1.12,24,'#483635');
    for(let i=-11;i<=11;i++){
      const h=Math.floor(Math.abs(i)*.32);
      r(i,-25+h,1,2.3,Math.abs(i)<5?'#b54340':'#d57361');r(i,-25+h,1,.58,'#fae4ae');
    }
    r(-8,-10,16,10,'#b54a2c');r(-8,-10,16,1,'#e7aa5b');
    label(g,'XEROX',0,-6,14,3.6,'#fff5d4');
  },-1,0);
  panel(593.2,246,11,g=>{
    const r=rect(g);r(-5,-16,10,16,'#a44d34');r(-4,-15,8,8,'#e4ae79');
    label(g,'CUT',0,-13,7,2.5,'#553b35');label(g,'BEARD',0,-10,7,2,'#553b35');
    r(-4,-5,8,1,'#ebceb1');
  },-1,0);
  person(590,245.7,'neighbor',2);person(601.2,247.4,'reader',4,-1);
  person(583.3,245.4,'post',3,-1);
}

export function diningBlock(c,p,s,add,visible,panel,sprite){
  const lane=visible(-10,-163,550),east=visible(631,230,580);
  if(!lane&&!east)return;
  const props=blockProps(c,p,s,add,visible,sprite);
  boundaries(c,p,s,add,visible,renderedWalls);
  if(lane)emirus(c,p,s,add,visible,panel,sprite,props);
  if(east)shops(props,panel,add);
}
const renderedWalls=diningWalls.filter(([,,kind])=>kind!=='compound');

function wires(c,p,add,visible,behind){
  const poles=[[-1.2,-126],[-1.4,-150],[-1.3,-176],[-1.9,-199]];
  for(const [i,[x,y]] of poles.entries()){
    if(visible(x,y,110)&&!behind(x,y))add(x,y,()=>{
      const a=p(x,y,0),b=p(x,y,8.7),width=Math.max(1,(a[1]-b[1])*.014);
      line(c,a,b,'#56544c',width);line(c,[a[0]-.4*width,a[1]],[b[0]-.4*width,b[1]],'#b8b19e',.6);
      for(const z of [6.9,7.3,8.5])line(c,p(x,y-.24,z),p(x,y+.24,z),'#34312f',1);
    },true);
    if(i===0)continue;
    const [a,b]=poles[i-1];
    for(let j=0;j<8;j++){
      const t=(j+.5)/8,u=x+(a-x)*t,v=y+(b-y)*t;
      if(!visible(u,v,140)||behind(u,v))continue;
      add(u,v,()=>{
        for(let k=0;k<3;k++){
          const node=q=>p(x+(a-x)*q+k*.09,y+(b-y)*q,8.45-k*.41-(.46+k*.24)*4*q*(1-q));
          line(c,node(j/8),node((j+1)/8),'#29272b89',.58);
        }
      },true);
    }
  }
}
