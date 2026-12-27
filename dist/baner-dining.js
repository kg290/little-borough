// Restaurant forecourts on the lane north of Amar and along Baner Road.
import {blockProps,boundaries,steps,rect,label,line} from './baner-west.js';
import {drawPerson} from './baner-people.js';
import {spriteDirection} from './baner-camera.js';
import {amarLayout} from './baner-amar.js';

export const diningWalls=[
  [[-24,-113.4],[-25,-121],'compound'],[[-25,-121],[-25,-127.9],'compound'],
  [[-25,-167],[-24,-177.6],'ivory'],
  [[-18.9,-189],[-18.9,-199.4],'blue'],[[-18.9,-199.4],[-18.9,-207],'hoarding'],
  [[-18.9,-207],[-18.9,-217],'blue'],
  [[638.9,229.4],[660.4,229.1],'divider'],[[664,228.96],[678.3,228.25],'divider'],
  [[618.8,251],[625.7,251],'compound'],
  [[1,-136],[1,-158],'compound'],[[1,-158],[2,-204],'compound'],
  [[661,217.5],[674.6,216.94],'planter'],
  [[661,212],[661,217.5],'rail']
];

// Follow the surveyed lane through the two bends at Modi Square. A pair of
// rectangles here would leave bare corners and intrude into moving traffic.
function laneWalks(view,{path,line,slab},{lane,half}){
  const west=(y,d=0)=>lane(y,-half(y)-d),east=(y,d=0)=>lane(y,half(y)+d);
  const drop='#ddad5c',joint='#706659',chalk='#eee0c4';
  const breaks=[-299,-269.9,-262,-252.1,-248.4,-244.6,-244,-227.1,-222,-217,-206,
    -185.35,-182.8,-180,-166.8,-159.7,-156.2,-151.6,-142.2,-134,-124,-123,-120.4,-114.7,-113];
  for(let i=1;i<breaks.length;i++){
    const a=breaks[i-1],b=breaks[i];
    if(b<view.top||a>view.bottom||a===-269.9)continue;
    const length=b-a,n=Math.ceil(length/.96);
    for(const at of [east,west]){
      const left=at===west;
      // The west elevation at the bend meets the road, and a service
      // drive opens onto the north side of Emirus. Neither has a footway.
      if(left?(a>=-244&&a< -222||a>=-185.35&&a< -180):a>=-124)continue;
      if(left&&a>=-180){
        path([-26,a],at(a),at(b),[-26,b],n,11,'#bba58e');
      }else if(!left&&a>=-206){
        const end=y=>[1+Math.max(0,(-y-158)/48),y];
        path(at(a),end(a),end(b),at(b),n,7,'#ac998b');
      }
      const width=left&&a>=-217&&a< -185?1.45:1.87;
      path(at(a),at(a,width),at(b,width),at(b),n,3,left?'#c7ae8d':'#c39680');
      line(at(a,width),at(b,width),joint);
      line(at(a),at(b),'#57544d',2.15);
      line(at(a,.08),at(b,.08),chalk,1.06);
      const crossing=a===-159.7,mouth=left&&a>=-180&&a< -124;
      if(!mouth&&!crossing)line(at(a,.58),at(b,.58),drop,.92);
      if(length>6){
        const y=a+2;
        slab(at(y,.12),at(y,.59),at(y+1.24,.59),at(y+1.24,.12),'#494543');
        for(let k=0;k<6;k++)line(at(y+k*.23,.15),at(y+k*.23,.54),'#c4b59e',.65);
      }
    }
  }
  if(view.top< -268){
    // Modi Square, with a wider parking apron at its north end, a
    // recessed staircase to the south and the entrance facing Lane 4.
    path(east(-295.7,1.87),[-10.2,-295.7],[-10.7,-280.8],east(-280.8,1.87),15,7,'#a28d7d');
    path(east(-280.8,1.87),[-3.2,-280.6],[-3.6,-269.45],east(-269.9,1.87),12,10,'#ba9e81');
    path([-10.6,-280.7],[-4,-280.55],[-4.3,-276.4],[-10.7,-276.7],4,7,'#d3bea1');
    for(let i=0;i<4;i++){
      const y=-295.4+i*2.7;
      line([-10.59,y],[-15.55,y-.15],chalk,1.1);
      line([-10.94,y+.43],[-10.96,y+2],joint,1.84);
      line([-10.8,-280.58+i*.34],[-4.36,-280.43+i*.34],chalk,1.12);
    }
    for(const x of [-9.56,-5.18])line([x,-276.64],[x+.12,-269.76],drop,.93);
  }
  if(view.top> -155||view.bottom< -161)return;
  // A single zebra in front of the podium. Each stripe runs along the
  // traffic direction and stops short of the dropped pedestrian landing.
  for(let j=-6;j<=6;j++){
    const d=j*.92;
    slab(lane(-159.7,d-.21),lane(-159.7,d+.21),lane(-156.2,d+.21),lane(-156.2,d-.21),'#f2e8d5ba');
  }
  for(const at of [west,east]){
    for(const y of [-159.7,-156.2])line(at(y,.15),at(y,1.88),drop,1.2);
    for(let i=0;i<7;i++)line(at(-159.51+i*.48,.25),at(-159.51+i*.48,.86),drop,1.14);
  }
}

export function diningGround(view,brush,roads){
  const {path,slab,line}=brush;
  const strip=(x,y,w,h,color)=>slab([x,y],[x+w,y],[x+w,y+h],[x,y+h],color);
  if(view.left<9&&view.right> -40&&view.top< -111&&view.bottom> -301){
    const layout=amarLayout(roads);
    if(layout)laneWalks(view,brush,layout);
  }
  if(view.left<9&&view.right> -32&&view.top< -111&&view.bottom> -218){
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
    for(let i=0;i<17;i++)strip(-2.46,-204+i*4.1,3.01,.11,'#eae7d7be');
    for(const y of [-135,-144.2,-150,-162]){
      // Patterned thresholds make each approach legible in overview.
      const base=y===-135?'#17615b':y===-144.2?'#944239':y===-150?'#774431':'#66533c';
      strip(-24.1,y-1.5,2.3,3,base);
      for(let i=0;i<6;i++)for(let j=0;j<8;j++)if((i+j)%2===1){
        strip(-24+i*.35,y-1.4+j*.35,.35,.35,y===-135?'#ece2c4':'#eec17877');
      }
      for(const u of [-24.08,-21.83])line([u,y-1.48],[u,y+1.48],'#f7dfae');
    }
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
    strip(638.8,219.1,19.4,.27,'#7b6d61');strip(638.8,219.09,19.4,.12,'#ecddc6');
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
function menuBoard(g,accent){
  const r=rect(g);
  for(const x of [-3,2.2])r(x,-12,.9,12,'#52331e');
  r(-3.9,-13,7.8,11,'#ca955f');r(-3.3,-12.4,6.6,9.5,'#253b38');
  r(-2.7,-11.5,5.4,2.2,accent);
  for(let i=0;i<3;i++){
    r(-2.7,-8+i*1.5,3.2-i*.4,.53,'#faebd1');
    r(1.4,-8+i*1.5,1.1,.53,'#d9b987');
  }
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
  park(-13.8,-293.9,1,.03,3,'car');
  park(-12.65,-286.15,1,.06,7);
  park(-12.69,-284.94,1,.06,4);
  park(-1.7,-225.3,1,.09,2);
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
    // A low planter here keeps the stepped 1BHK entrance sign in view.
    if(y!==-158.2)plant(-22.6,y,Math.abs(y|0),y===-146.7?.58:.83,'palm');
    plant(-22.6,y,(y+200)|0,.83,'pot');
  }
  for(const [y,colour] of [[-137.3,'#cd9654'],[-142.7,'#e0513d'],[-151.6,'#cf7154'],[-164.3,'#ccb778']]){
    panel(-23.36,y,8,g=>menuBoard(g,colour),0,-1,13);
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
  // The stretch beyond the worksite bends twice. Anchor individual
  // luminaires to the pavement so a seeded tree can't land in the junction.
  for(const [x,y] of [[-3,-222],[-2.55,-248],[-20.55,-258.8],[-13,-277.1],[-19.88,-295.24]]){
    if(!behind(x,y))sprite(x,y,()=>ringLight(c,s.night>.4),44);
    add.light?.(x,y,4.2,'#ffdcaa',.54);
  }
  for(const [x,y,kind] of [[-1.85,-238,'ashoka'],[-22.32,-259.6,'neem'],[-1.44,-273.8,'gulmohar']])
    plant(x,y,-y|0,1.09,kind);
  for(const [x,y] of [[-10.75,-280.06],[-4.1,-279.8],[-10.89,-295.24]])plant(x,y,-y|0,.86,'pot');
  add.light?.(-8,-279.9,3.35,'#ffd490',.62);
  add.light?.(-11.7,-289.9,4.23,'#ffbf7a',.54);
  panel(-8,-280.51,32,g=>{g.scale(1,.63);steps(g,32);},1,.027);
  panel(-10.44,-279.18,8,g=>menuBoard(g,'#ffab49'),1,.03,13);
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
    for(let i=-38;i<38;i+=15){
      r(i,-35,8,34,'#575550');
      for(let j=0;j<8;j++)r(i+.7,-34+j*4,6.6,2,'#3a3e3d');
      r(i,-35,.6,34,'#89816e');
    }
    for(const y of [-35,-33])r(-38,y,76,1,'#b49467');
    for(const i of [-6,32]){
      r(i,-35,3,35,'#79766a');r(i,-35,.7,35,'#c7b493');
      for(let j=0;j<3;j++)r(i-.3,-31+j*12,3.6,1.1,'#292e30');
      r(i-.6,-12,4.2,12,'#343434');
      for(let j=0;j<3;j++)r(i-.6,-11+j*4,4.2,1.9,'#e5b551');
    }
    r(7,-21,14,19,'#827966');r(8,-20,12,17,'#b7aa91');
    r(9,-19,10,5,'#454544');r(10,-18,4,2,'#94a3a2');
    r(15,-18,1,1,'#b53a2f');r(17,-18,1,1,'#aad544');
    for(let i=0;i<3;i++)r(10,-9+i,8,.5,'#796955');
    for(const i of [-32,-20]){
      r(i,-9,7,9,'#455037');r(i-1,-9,9,1,'#869156');r(i+2,-6,3,2,'#b4ba9b');
      r(i,-2,1,2,'#191d1e');r(i+6,-2,1,2,'#191d1e');
    }
  });
  along(-24.8,-124.6,74,g=>{
    const r=rect(g);r(-37,-30,74,29,'#414d57');
    for(let i=-37;i<37;i+=1.8)r(i,-29,.95,27,'#707f84');
    for(const y of [-29,-11,-3])r(-37,y,74,1.4,'#343c43');
    for(const x of [-36,-1,34]){
      r(x,-30,2,29,'#2f3336');r(x,-30,.6,29,'#afafa4');
      for(let j=0;j<4;j++)r(x,-14+j*3.4,2,1.6,'#d6ac49');
    }
    r(-27,-22,20,6,'#f2e4ca');r(-26,-21,18,4,'#984432');
    label(g,'NO PARKING',-17,-19,16,2.5,'#fff7de');
    r(-37,-31,74,1,'#cec9b9');r(1,-40,36,9,'#ada391');
    for(let i=2;i<36;i+=4){
      r(i,-39,3.7,7,'#d1c6b1');r(i,-39,3.7,1.6,'#968b79');
    }
    r(-4,-34,8,2.5,'#2b2f32');r(-3,-33,6,1.5,s.night>.4?'#ffdf93':'#dce4dc');
  });
  add.light?.(-24.8,-124.6,3.34,'#ffda9e',.59);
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
  for(const x of [660.1,661.7,663.4,665.1])panel(x,216.9-(x-661)*.041,17,g=>{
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
  park(641.6,219.2,1,.01,6);park(634,218.4,1,.01,0,'auto');
  person(643.5,219.03,'student',3);person(654.1,219.03,'server',2,-1);
  for(const x of [645.2,655.1])panel(x,219.15,6,g=>{
    const r=rect(g);r(-.5,-11,1,11,'#675a49');r(-2.8,-12,5.6,8,'#f4e9d0');
    r(-2.5,-11,5,1.5,'#b8593e');for(let j=0;j<4;j++)r(-2,-9+j,4,.4,'#926c51');
  },1,0);
  panel(668.5,216.4,158,hotel,1,0);
  for(const x of [663,668,671,674,676])plant(x,217.5-(x-661)*.041,x,.81,'palm');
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
