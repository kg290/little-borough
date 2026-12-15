// From the Icon side street to the open plot beyond Aria Tower.
// Coordinates stay in the same east/south metre grid as roads and paths.
import {blockProps,boundaries,lights,mast,steps,line,rect,label} from './baner-west.js';
import {bicycle} from './baner-east.js';
import {pickup} from './baner-pickup.js';
import {ledPanel} from './baner-led.js';

const axis=x=>x<282?153.05+(x-265)*.386:x<326?159.612+(x-282)*.391:
  x<355?176.816+(x-326)*.313:185.893+(x-355)*.257;
const at=(x,d=0)=>[x,axis(x)+d];
export const plazaWalls=[
  ...[[265,283],[287,306],[309,326],[326,331],[334,354],[357,375]]
    .map(([a,b])=>[at(a),at(b),'mesh']),
  [[265,173.2],[269,174.5],'rail'],[[274.6,176],[278.6,177],'rail'],
  [[329.4,155.7],[356,163.8],'hoarding'],[[356,163.8],[373.5,168.1],'hoarding']
];

export function plazaGround(view,path,slab){
  if(view.right<260||view.left>382||view.top>215||view.bottom<131)return;
  for(const [a,b,A,B,color] of [
    [267,281,[268,135.7],[282.3,136.9],'#a99788'],
    [288,305,[288.1,148.8],[306.7,151.5],'#c7b6a4'],
    [312,328,[316,149.8],[328,153.6],'#ae9e90'],
    [328,354,[329,155.7],[354,163],'#af9d7e'],
    [354,373,[354,163],[373,168],'#ae9c83']
  ])path(at(a,-10.1),at(b,-10.1),B,A,7,b-a,color);
  for(const [a,b,A,B,n] of [
    [265,282,[265.6,179.7],[281.7,180.3],9],
    [288,306,[286.8,184.9],[306,191.7],14],
    [306,325,[306,189],[325,193],10],
    [325,347,[325,197.3],[347,202.5],10]
  ])path(at(a,10.3),at(b,10.3),B,A,n,b-a,a===288?'#cabb9f':'#a49486');
  for(const [a,b,d] of [[267,281,-1],[289,304,-1],[312,326,-1],[326,354,-1],[355,373,-1],
    [265,283,1],[289,326,1],[326,352,1],[352,374,1]]){
    path(at(a,10.4*d),at(b,10.4*d),at(b,12.3*d),at(a,12.3*d),3,b-a,'#a87765');
    slab(at(a,10.8*d),at(b,10.8*d),at(b,11.06*d),at(a,11.06*d),'#d0af88');
  }
  for(const [a,b,kind] of plazaWalls)if(kind==='mesh'){
    const edge=([x,y],d)=>[x,y+d];
    slab(edge(a,-.33),edge(b,-.33),edge(b,.33),edge(a,.33),'#60594d');
  }
}

// Depth-sort each short section separately so the player can walk between
// the rails. Only the terminal posts reach down past the lower stringer.
function ramp(c,p,add,visible,x,y,dx,dy,n,blue=false){
  for(let j=0;j<n;j++){
    const a=x+dx*j,b=y+dy*j;
    if(!visible(a,b,26))continue;
    add(a,b,()=>{
      const t=(i,z)=>p(a+i*dx,b+i*dy,z+1.53-.6*(j+i)/n);
      if(blue){
        c.fillStyle=j%2?'#315578':'#46719a';c.beginPath();
        for(const [u,v] of [t(0,0),t(1,0),p(a+dx,b+dy),p(a,b)])c.lineTo(u,v);
        c.fill();
      }
      for(const i of j===n-1?[0,1]:[0])line(c,t(i,0),p(a+i*dx,b+i*dy),'#464748',1.45);
      for(const z of [0,-.34,-.62]){
        line(c,t(0,z),t(1,z),'#555358',2);
        line(c,t(0,z+.05),t(1,z+.05),'#e5e4d8',.95);
      }
    },true);
  }
}

// Both the sprites and the walking routes use the same parked vehicles and customers.
function streetLife({park,person}){
  person(279.1,140.7,'post',7,-1);
  park(269,140.1,.2,-1,4);park(270.4,140.3,.32,-1,8);
  person(298.3,152.8,'post',1,-1);
  park(302.7,154.3,-.2,1,6);park(304.2,154.7,-.22,1,7);
  for(const [x,y,k] of [[317,158,7],[318.4,158.6,6],[320,159,4],[326,157.9,3],[327.4,158.3,6]]){
    park(x,y,.36,-1,k);
  }
  person(324.6,155.5,'reader',3,-1);
  park(318,160.2,-.94,-.34,0,'car');
  park(343,168,.95,.31,0,'car');park(355.6,171.1,.96,.27,0,'car');
  person(333,165.1,'neighbor',8);
  for(const x of [266,267.4,268.9,276,277.6,279.1])park(x,169+(x-266)*.39,-.25,.94,Math.round(x)%8);
  person(270,177.4,'student',9,-1);
  person(273.3,177.9,'reader',1);
  park(300.9,185.6,-.24,1,3);park(302,185.8,-.31,1,6);
  person(306.4,187,'server',6,-1);
  for(const x of [310.3,312,313.5,320.8,322.2,323.5,328.2,329.6,331,332.5,337.7,339.2,340.7,342.2]){
    // Tuck the end scooters in beside the paan shop and Shree entrances.
    const inset=(x===310.3||x===337.7) ? .62 : 0;
    park(x,axis(x)+13.85+inset-.45*Math.sin(x),-.37+.11*Math.sin(x),1,Math.floor(x)%12);
  }
  person(312.8,187.8,'neighbor',5,-1);person(319.6,189.9,'post',4);
  person(330.8,196.9,'student',3,-1);person(338.5,198.6,'reader',7);
}
export function plazaObstacles(){
  const points=[[351.2,200.6,2.45]];
  streetLife({
    park:(x,y,dx,dy,id,kind)=>points.push([x,y,kind==='car'?2.45:1]),
    person:(x,y)=>points.push([x,y,.88])
  });
  return points;
}

export function plazaBlock(c,p,s,add,visible,panel,sprite){
  if(!visible(319,173,494))return;
  const props=blockProps(c,p,s,add,visible,sprite);
  const {plant,t,depth,street}=props;
  streetLife(props);
  const behind=(x,y)=>street&&p(x,y)[2]<depth-1.4;
  boundaries(c,p,s,add,visible,plazaWalls);
  mast(c,p,322.8,193.2,21,4.7,add,visible);
  mast(c,p,321.2,194.1,21,5.7,add,visible);
  lights(c,p,s,add,visible,depth,axis,[288,327,361],
    [[265.7,165.2],[278.7,147],[301.8,155.4],[323,164.6],[343,170.6],[365,175.9],
      [303.6,180.3],[314,183.8],[344.5,195.2]]);
  for(const [x,y] of [[277,139],[294,151],[301,152],[322,154],[268,178],[275,178],[293,186],
    [305,187.4],[311,189],[318,190],[322,191],[330,197],[336,198],[342,200]]){
    add.light?.(x,y,4,'#ffe0aa',.51);
  }

  // Girija's narrow granite stair and the timber frame next door.
  panel(277.6,138.9,49,g=>steps(g,49),1,.07);
  for(const x of [273.8,281.2])panel(x,139,16,g=>bed(g,16),1,.08);
  if(!behind(271,136))panel(271,136,24,scaffold,.95,.17);

  // Low granite bed under the jewellery windows, interrupted by the ramp.
  for(const [x,y,w] of [[292,150.5,57],[301.2,152,42]])panel(x,y,w,g=>bed(g,w),.99,.15);
  for(const x of [295,299.2])ramp(c,p,add,visible,x,150.8+(x-295)*.15,-.15,.78,3);
  for(const x of [289,290.7,293,300,302.3,304])panel(x,axis(x)-10.9,4,bollard,.92,.4);
  // PNB, followed by the long building-free verge.
  for(const x of [321,324.5])ramp(c,p,add,visible,x,152.8+(x-321)*.31,-.26,.91,3);
  panel(320.2,155,17,bankBoard,.93,.33);
  plant(315.3,155.9,8,2.72,'sparse');
  plant(328.9,154.6,9,2.96,'sparse');
  for(const [x,y,id,size] of [[314.4,154.4,17,1.52],
    [332.1,159,72,2.22],[338.1,162,65,2.75],[341.4,163.2,87,2.43],[346,163.2,22,3.2],
    [351.6,164.1,50,2.38],[354.3,165.7,63,2.84],[359,166.8,6,3.28],[367.4,169.1,81,3.74],
    [371.2,171.5,32,2.87]])plant(x,y,id,size);
  for(let i=0;i<20;i++){
    const x=329+i*2.25;
    plant(x,157.4+i*.65+.52*Math.sin(i),i+4,1.2+.4*Math.cos(i),'bush');
  }
  panel(334.8,165.7,32,g=>handcart(g,t),.96,.29);
  southShops(c,p,add,visible,panel,props,behind,s);
}

function southShops(c,p,add,visible,panel,{plant,t},behind,s){
  // The tall two-sided pylon sits end-on to the storefronts.
  if(!behind(275.7,172.7))panel(275.7,172.7,18,pylon,-.32,.95);
  panel(271.8,178,41,g=>steps(g,41),1,.05);
  for(const x of [269.8,273.9])ramp(c,p,add,visible,x,178.6,-.11,-.86,3);
  panel(264.4,166.8,22,utilities,.94,.36);
  panel(267.5,166.7,8,noParking,.7,.7);
  panel(268.4,175.5,11,g=>{
    const r=rect(g);r(-5,-14,10,14,'#2d2928');r(-4,-13,8,11,'#b63828');
    r(-3,-12,6,4,'#eedec7');r(-2,-10,4,3,'#d7a042');
    r(-3,-6,6,1,'#e6cf96');r(-3,-4,5,1,'#e6cf96');
  },.98,.17);
  plant(261.5,170.2,9,2.18,'sparse');
  for(const x of [263.8,264.6,266.1,267,269.4,274.3,278.1,279,297.8,299,310.4,311.4,321.3,322.3,323.3,346.7]){
    plant(x,axis(x)+(x<324?11.15:10.9),Math.round(x),1.38,'bush');
  }
  // Airawat's forecourt opens onto the narrow lane. Leave that turn clear.
  plant(282.8,174.1,66,1.6,'sparse');plant(287.4,181.3,29,1.15,'sparse');plant(298.9,184.7,45,1.31,'sparse');
  panel(288.9,181.3,12,g=>{
    const r=rect(g);r(-1,-37,2,37,'#543831');r(-6,-39,12,34,'#563729');
    r(-5,-38,10,32,'#efcf9b');r(-4,-37,8,30,'#5c3925');
    for(const [i,ch] of [...'AIRAWAT'].entries())label(g,ch,0,-35+4.32*i,7,4.5,'#ffe1a2');
  },.95,.26);
  panel(290.7,176.2,24,g=>{
    const r=rect(g);
    r(-11,-3,22,3,'#b53220');r(-10,-6,20,3,'#e9482a');r(-9,-10,18,5,'#ec5836');
    for(const x of [-7,-2,3]){
      r(x,-9,3,5,'#902c24');r(x+.7,-8,2,4,'#d6b299');
    }
    for(const x of [-7,4])r(x,-1,3,1,'#652720');
  },.94,.38);
  panel(292.2,177.1,21,g=>bicycle(g,'#353238'),.94,.38);
  if(!behind(302.3,187))panel(302.3,187,70,g=>{
    billboard(g,false);ledPanel(g,s,-34,-86,68,35,false,7);
  },.65,.76);
  plant(306.3,190.2,76,2.36);plant(302.7,191,77,1.87);
  panel(305.3,188.5,25,g=>kiosk(g,t),.96,.29);
  // Separate the low bollards, angled parking and the raised shop entrances.
  for(const x of [309.6,311.6,314.2,319.7,321.8,324.4,327,329.4,342.1,344]){
    panel(x,axis(x)+(x<324?11.15:x<340?10.76:10.96),4,bollard,.94,.32);
  }
  for(const x of [315.2,318.6])ramp(c,p,add,visible,x,190.9+(x-315)*.2,.17,-.71,3,true);
  for(const [x,y,w] of [[312.5,189,44],[321,190.9,42],[329.8,197.5,46],[336,199.1,49],[342,200.7,41]]){
    panel(x,y,w,g=>{g.scale(1,.54);steps(g,w);},.98,.23);
  }
  if(!behind(325.6,192.7))panel(325.6,192.7,42,g=>billboard(g,true),-.31,.96);
  panel(325.2,194.3,22,utilities,.23,.98);
  panel(326.6,195.6,29,g=>{
    const r=rect(g);
    for(let j=-14;j<14;j+=4){
      line(g,[j,-2],[j+4,-16],'#faf1db');line(g,[j,-16],[j+4,-2],'#c3bca9');
    }
    for(const y of [-17,-13,-4])r(-14,y,28,1,'#faf5e0');
    for(const x of [-14,13])r(x,-19,1.4,19,'#d2c9b6');
  },.25,.97);
  plant(345.7,199.3,60,3.1,'palm');plant(347.9,201.4,52,2.4);
  panel(351.2,200.6,48,(g,front)=>{if(!front)g.scale(-1,1);pickup(g,t);},.94,.34);
  if(!behind(358.4,203.2))panel(358.4,203.2,70,driveSigns,.91,.36);
}

function bed(g,w){
  const r=rect(g),x=-w/2;
  r(x,-7,w,7,'#3f403e');r(x,-7,w,1.3,'#969188');r(x,-1,w,1,'#272628');
  for(let j=1;j<w-1;j+=2){
    const h=2+Math.abs(Math.sin(j*15))*3;
    r(x+j,-7-h,2,h,j%3?'#4b7133':'#768a36');
    r(x+j,-9-h,1.1,3,j%4===1?'#b4314c':'#942949');
    r(x+j,-10-h,1,1,'#f38b89');
  }
}
function scaffold(g){
  const r=rect(g);
  for(const x of [-10,-3,9])r(x,-47,1,47,'#805836');
  for(let j=0;j<5;j++){
    const y=-47+9*j;
    r(-12,y,24,1.4,'#b08c61');
    line(g,[-10,y],[9,y+9],'#9e724e',1);
    for(const x of [-10,-3,9])r(x-1,y,3,1,'#403732');
  }
}
function bollard(g){
  const r=rect(g);
  r(-1,-9,2,9,'#282728');r(-1,-8,2,1.3,'#e5bf67');r(-1,-5,2,1,'#eddebc');
  r(-1.5,-1,3,1,'#645954');
}
function bankBoard(g){
  const r=rect(g);
  r(-1,-28,2,28,'#343a41');r(-8,-29,16,15,'#153970');r(-8,-29,16,6,'#9d1643');
  label(g,'pnb',0,-26,14,6,'#ffe662');r(-6,-21,12,1,'#d7e9ec');r(-5,-18,10,1,'#b1d1ec');
}
function pylon(g){
  const r=rect(g);
  r(-1.5,-73,3,73,'#4d4a44');r(-1.4,-71,.8,69,'#888681');r(-2,-6,4,6,'#353137');
  r(-9,-77,18,40,'#343030');r(-8,-76,16,18,'#cd2127');r(-8,-75,16,1,'#f6513d');
  for(const x of [-6,3])r(x,-75,3,7,'#fff1d7');
  label(g,'KFC',0,-63,16,8,'#fffbe5');
  r(-8,-57,16,19,'#141617');r(-7,-52,14,2,'#b61621');r(-4,-54,9,3,'#e3302f');
  label(g,'Pizza',0,-48,15,5,'#fff8ed');label(g,'Hut',0,-43,11,6,'#fff8ed');
}
function noParking(g){
  const r=rect(g);
  r(-.6,-25,1.2,25,'#433e39');r(-4,-28,8,8,'#cb362b');r(-3,-27,6,6,'#f2e6cc');
  label(g,'P',0,-24,5,6,'#181c1b');line(g,[-3,-27],[3,-21],'#b02924',1.3);
}
function utilities(g){
  const r=rect(g);
  r(-10,-12,12,12,'#363635');r(-9,-11,10,9,'#504e49');r(-8,-10,8,1,'#25272a');
  r(-9,-7,3,2,'#d6b66a');r(3,-10,7,10,'#1b6546');r(2,-11,9,2,'#539059');
  r(4,-8,4,2,'#d0cfb9');r(4,-5,1,4,'#47815b');
  for(const [x,y] of [[-7,-10],[-3,-8],[-2,-5],[-6,-3]]){
    r(x,y,1.8,1.4,'#dfd0ba');r(x,y,1,1,'#b96b45');
  }
}

function driveSigns(g){
  const r=rect(g);
  for(const x of [-32,-8,1,32])r(x,-41,1,41,'#352e28');
  r(-35,-48,31,29,'#e3d4be');r(-34,-46,28,25,'#136089');r(-33,-45,9,23,'#e1ded0');
  for(let j=0;j<8;j++)r(-32,-42+j*2,7,1,'#b9ada5');
  for(const y of [-42,-35,-32,-28])r(-21,y,13,1.4,'#eceddd');
  r(-2,-62,37,4,'#943d26');r(-2,-58,37,38,'#e9b532');r(-2,-21,37,4,'#9b442a');
  for(const y of [-55,-49,-28])r(1,y,31,3,'#2a3952');
  for(let i=0;i<5;i++){r(1+6*i,-43,5,12,'#fbefc6');r(2+6*i,-41,3,3,'#7c776e');}
}

function billboard(g,jewellery){
  const r=rect(g),w=jewellery?42:70;
  for(const x of [-w*.37,w*.37]){
    r(x,-85,1.5,85,'#363431');
    line(g,[x,-87],[x-4,-90],'#474137');r(x-5,-91,4,1.7,'#49473e');
    line(g,[x,-53],[-x,-18],'#3c3937',1);
  }
  r(-w/2,-87,w,37,'#2c2c2d');
  if(jewellery){
    r(-20,-86,40,35,'#472342');r(-20,-86,40,1,'#ad8382');
    for(let j=-10;j<=10;j++){
      const y=-72-.092*j*j;
      r(j,y,1,1.7,'#dbab51');r(j,y+2,1,1,'#ffe3a7');
    }
    r(-2,-70,4,4,'#cf9636');r(-1,-69,2,2,'#ffe697');
    label(g,'P.N.GADGIL',0,-60,36,6,'#fee7b5');label(g,'Exclusive',0,-55,23,4,'#ffe8a4');
  }else{
    r(-34,-86,68,35,'#80b8d7');r(-34,-74,68,19,'#b6cfdb');r(-34,-58,68,7,'#fcf2d7');
    for(let i=0;i<4;i++){
      const x=-32+i*9,y=-78+i%3*3;
      r(x,y,10,-58-y,'#e0d7c3');r(x,y,3,-58-y,'#837c72');
      for(let j=y+1;j< -59;j+=3){r(x+3,j,6,2,'#435667');r(x+5,j,1,2,'#88969c');}
    }
    for(let j=0;j<10;j++)r(-34+j*4,-61-j%2,4,3+j%2,j%2?'#566233':'#7b853b');
    r(8,-80,22,2,'#f4f4e0');r(11,-77,16,1,'#f4f4e0');r(6,-71,26,11,'#363c4a');
    for(let i=0;i<4;i++)r(8+i*6,-68,4,5,'#dbc18e');
  }
}

function handcart(g,t){
  const r=rect(g);
  for(const x of [-9,8]){
    for(let j=0;j<6;j++){
      const a=j*Math.PI/6;
      line(g,[x,-4],[x+4*Math.cos(a),-4-4*Math.sin(a)],'#777266',.55);
    }
    g.beginPath();g.arc(x,-4,4,0,7);g.strokeStyle='#332e28';g.lineWidth=1;g.stroke();
  }
  r(-16,-9,32,2,'#583925');r(-16,-9,32,1,'#b88755');r(-11,-13,24,4,'#c1b49c');
  r(-10,-14,22,2,'#f4eedf');r(-7,-12,16,1,'#e1daca');
  const lift=Math.round(Math.sin(t*2.5));
  r(9,-13,4,3+lift,'#e8dfcd');r(12,-11+lift,2,2,'#bfb299');
  r(-3,-6,6,6,'#b33728');r(-4,-6,8,1,'#e56342');r(-2,-5,1,4,'#ef8554');
}

function kiosk(g,t){
  const r=rect(g);
  r(-11,-22,22,22,'#492d25');r(-10,-20,20,11,'#241f20');
  for(let i=-9;i<10;i+=3)for(let j=0;j<2;j++){
    const x=i+Math.round(.52*Math.sin(t*2.5+i*.21)),y=-20+3*j;
    r(x,y,2,3,['#e6bd37','#a9b644','#c32825','#5aa2be'][(i+9+j)%4]);r(x,y,2,1,'#f1e0b8');
  }
  r(-12,-23,24,2,'#983325');r(-11,-24,22,1,'#d05d38');r(-11,-21,22,1,'#efb559');
  r(-12,-9,24,2,'#c3b397');r(-10,-7,20,6,'#ad3321');r(-9,-6,18,1,'#df5032');
  for(const x of [-7,-4,0]){r(x,-12,2,3,'#af7957');r(x,-12,2,1,'#e5c9a7');}
  r(4,-13,5,4,'#878281');r(5,-12,1,3,'#e5d8bd');r(5,-14,3,1,'#282d30');
  for(let i=0;i<3;i++){
    const v=(t*.54+i/3)%1;
    r(6+Math.sin(7*v),-15-7*v,1.4,1.6,'rgba(255,242,211,'+(.63*(1-v))+')');
  }
}
