// Baner Road from the pharmacy to Icon Tower, in metres east and south of Amar.
import {blockProps,boundaries,lights,mast,stall,steps,line,rect,label} from './baner-west.js';
import {ledPanel} from './baner-led.js';

const axis=x=>x<195?45.23+x*.4:123.23+(x-195)*.426;
const fence=x=>[x,axis(x)];
export const eastWalls=[
  [fence(156),fence(181),'mesh'],[fence(185),fence(195),'mesh'],[fence(195),fence(205),'mesh'],
  [fence(212),fence(239),'mesh'],[fence(243),fence(265),'mesh'],
  [[127,109],[153,119.6],'blue'],
  [[209,146.8],[229.3,155.3],'tin'],
  [[247,166],[264.5,172.9],'ivory'],
  [[226.75,124.14],[237.1,126],'planter'],
  [[241.5,126.4],[253.4,127.7],'planter']
];

export function eastGround(view,path,slab){
  if(view.right<123||view.left>273||view.top>184||view.bottom<76)return;
  const p=(x,d)=>[x,axis(x)+d];
  // Keep the turning mouths between the narrow shop aprons clear.
  for(const [a,b,A,B,ink] of [
    [127,138,[128,87],[138,88.4],'#968571'],
    [138,158,[139,90],[159,90.6],'#ac9e89'],
    [164,181,[166,97],[181,102],'#baa28c'],
    [186,207,[189,101],[208,107],'#ac9486'],
    [212,220,[213,113],[220,113],'#ac9a82'],
    [226,260,[226,117.2],[260,120.5],'#a9a398']
  ])path(p(a,-10),p(b,-10),B,A,7,b-a,ink);
  for(const [a,b] of [[126,153],[153,187],[187,209],[209,229],[236,246],[246,271]]){
    path(p(a,10.2),p(b,10.2),p(b,14.5),p(a,14.5),5,b-a,'#a28775');
    slab(p(a,11),p(b,11),p(b,11.31),p(a,11.31),'#c5b08f');
  }
  // The checkerboard follows the angled row, leaving a strip of red pavers
  // by the kerb. Don't run the tiles into the narrow access west of Greystone.
  const tile=(i,j)=>[162+i*.76+j*.215,133+i*.218-j*.76];
  for(let i=0;i<35;i++)for(let j=0;j<10;j++){
    slab(tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1),(i+j)%2?'#c8b69e':'#756961');
  }
  path([191,134],[209,141.4],[207.7,152],[189,149],10,16,'#918a84');
  path([235,156],[246,160.3],[246,167],[235,165.5],8,12,'#ae9f95');
  path([226,117],[255,120],[255,127.3],[226,124.3],9,32,'#736e69');
  for(let i=0;i<11;i++){
    const left=237.9,right=240.9,y=125.1+i*.44;
    slab([left,y],[right,y],[right,y+.44],[left,y+.44],i%2?'#8d8a81':'#a3a090');
    slab([left,y+.31],[right,y+.31],[right,y+.44],[left,y+.44],'#514e47');
  }
  for(const [a,b,kind] of eastWalls)if(kind==='mesh'){
    const edge=([x,y],d)=>[x,y+d];
    slab(edge(a,-.33),edge(b,-.33),edge(b,.33),edge(a,.33),'#5b5744');
  }
}

export function eastBlock(c,p,s,add,visible,panel,sprite){
  if(!visible(197,124,520))return;
  const props=blockProps(c,p,s,add,visible,sprite);
  boundaries(c,p,s,add,visible,eastWalls);
  lights(c,p,s,add,visible,props.depth,axis,[138,174,204,252]);
  mast(c,p,174.3,96,12.7,9,add,visible);
  mast(c,p,179,94,12.7,6.5,add,visible);
  const {plant,person,park,t,street,depth}=props;
  const behind=(x,y)=>street&&p(x,y)[2]<depth-1.4;
  for(const [x,y] of [[132,89],[145,92],[152,94],[175,102],[164,131],[170,133],[185,138],[201,145],[238,121],[249,122],[239,163]]){
    add.light?.(x,y,4.6,'#ffe4af',.53);
  }
  // Sacks beside the covered delivery three-wheeler and the puncture shop.
  panel(137.3,88.9,38,cargo,.94,.35);
  panel(134.8,88.3,19,g=>{
    const r=rect(g);
    for(let i=0;i<5;i++){
      const x=i<3?-9+i*6:-6+(i-3)*6,y=i<3?0:-6;
      r(x,y-7,6,7,'#92755c');r(x+1,y-8,4,7,'#e9cca1');
      r(x+2,y-9,2,2,'#b0845d');r(x+1,y-5,4,1,'#b34226');
    }
  },.99,.15);
  panel(156.9,94.7,25,tyreStand,.93,.32);
  person(135.4,88.7,'neighbor',4);person(151.3,94,'reader',2);
  // Parallel parking where the shop wall runs close to the kerb.
  for(const [x,y,id] of [[143,91.45,5],[145.6,92.42,4],[148.8,93.8,3],[154.8,95.35,9],
    [169.2,101.03,12],[170.5,101.56,7],[178.2,104.6,5],[179.8,105.24,9],[196.1,111.79,5],[198,112.47,1]]){
    if(x<150)park(x,y,.93,.37,id);
    else park(x,y,.5+Math.sin(id)*.25,-1,id);
  }
  for(const x of [144.2,147.7,149.8,153.6])plant(x,91.1+(x-144)*.35,Math.floor(x),1.2,'bush');
  plant(153.8,95,32,.68);plant(137.7,77.1,34,2.27,'palm');
  // Stall canopy on the near side of the food hall.
  if(visible(166.4,99.4,65)&&!behind(166.4,99.4))stall(c,p,add,panel,166.4,99.4,'tent',t);
  person(166.1,99.4,'server',1);person(167.4,101,'student',4,-1);
  panel(172,103.2,12,menu,.95,.32);
  person(171,100.8,'server',3);person(176.6,103,'student',10,-1);
  plant(182.1,99.8,18,2.42,'palm');plant(190.6,102,31,1.56);
  if(!behind(168,97))panel(168,97,55,g=>advert(g,false,s),.5,.86);
  if(!behind(205,109.6))panel(205,109.6,62,g=>advert(g,true,s),.98,-.19);
  // Five adjoining shops on the opposite side.
  panel(158.8,128,24,g=>snackCart(g,t),.95,.31);
  if(visible(156.7,126.7,60)&&!behind(156.7,126.7))stall(c,p,add,panel,156.7,126.7,'blue',t);
  if(!behind(158,130))panel(158,130,22,g=>{
    const r=rect(g);
    r(-1,-49,2,49,'#4d4945');r(-11,-52,22,13,'#f9f1dc');
    label(g,'TOY',0,-49,16,6,'#dd4d26');label(g,'HOUSE',0,-43,21,6,'#3488a1');
    r(-11,-37,22,12,'#fbedd2');r(-10,-28,20,2,'#c83f20');
    label(g,'NISARG',0,-34,20,5,'#412e2a');label(g,'MISAL',0,-30,19,4,'#5d3228');
  },.83,.56);
  person(158.2,128.4,'server',4);person(160.5,127,'student',3,-1);
  panel(166.5,129.4,12,menu,.8,.55);
  person(162.7,131.4,'reader',2);person(165,131.6,'neighbor',5,-1);
  for(const [x,y,id] of [[161.6,127,8],[163.2,127.5,4],[171,130.1,6],[178.3,132.7,1],[181.7,133.9,12]]){
    park(x,y,-.38,1,id);
  }
  panel(171.5,134.1,21,g=>{
    const r=rect(g);
    for(let i=0;i<7;i++){
      const x=i<4?-10+5*i:-7+5*(i-4),y=i<4?-5:-10;
      r(x,y,5,5,['#eab63b','#3888c6','#cf472a','#758642'][i%4]);
      r(x,y,5,1,'#e8daaf');r(x+1,y+2,3,2,'#f3d67a');r(x+2,y+3,2,1,'#872e2b');
    }
  },.96,.27);
  for(let j=0;j<5;j++){
    const x=183.2+j*1.35;
    panel(x,137.6+(x-185)*.32-j%2*.88,20,g=>{
      if(j%2)g.scale(.81,.81);
      bicycle(g,['#e4442b','#4fb9bc','#e9bb25','#b52637','#78c666'][j]);
    },.67,.73);
  }
  person(184.7,135.5,'neighbor',9);person(187.6,137,'server',2,-1);
  if(!behind(187.9,140.1))panel(187.9,140.1,69,g=>{
    const r=rect(g);
    for(const x of [-19,19])r(x,-90,1.8,90,'#473f3a');
    r(-34,-92,68,38,'#c8c1a7');r(-33,-91,66,36,'#221f22');
    label(g,'CONTACT',0,-77,45,8,'#f0eee0');
    for(let i=0;i<10;i++)r(-26+i*5.3,-70,3.6,7,i%2?'#aaa99e':'#ded5c6');
  },-.19,.98);
  plant(151,121,41,.69);plant(157.7,135.9,73,2.13,'palm');
  for(const [x,y] of [[170.8,132.8],[176.9,134.7],[181.7,137.8],[190.4,136.5]])plant(x,y,Math.round(x),1.22,'pot');
  plant(191.8,151,9,2.7,'palm');plant(188.5,151,52,1.9);
  offices(c,p,s,add,visible,panel,props);
}

// Two sizes of cycles on the shop's pavement rack, with spokes, chain,
// painted triangles and kickstands separate from the traffic scooters.
export function bicycle(g,frame){
  const r=rect(g),tire='#22252a';
  for(const x of [-6,6]){
    for(let j=0;j<4;j++){
      const a=j*Math.PI/4,u=3.1*Math.cos(a),v=3.1*Math.sin(a);
      line(g,[x-u,-4-v],[x+u,-4+v],'#aea99d',.38);
    }
    g.beginPath();g.arc(x,-4,3.5,0,Math.PI*2);g.lineWidth=1;g.strokeStyle=tire;g.stroke();
    r(x-.6,-4.5,1.2,1.2,'#bdbab2');
  }
  line(g,[-6,-4],[0,-4],tire,.5);
  for(const [x,y,u,v] of [[-6,-4,-2,-9],[-2,-9,0,-4],[0,-4,4,-9],[-2,-9,4,-9],[4,-10,6,-4]]){
    line(g,[x,y],[u,v],frame,.85);
  }
  line(g,[0,-4],[1,0],tire,.59);r(-4,-10,3.5,1,tire);r(3,-12,1,3,tire);r(2,-12,4,1,tire);
  r(0,-4,1.5,1.2,'#787573');r(-1,-3,2,.54,'#c4c5bb');
}

function snackCart(g,t){
  const r=rect(g);
  for(const x of [-9,7]){
    r(x,-21,1,20,'#65656a');r(x-1,-3,3,3,'#27262e');
  }
  r(-10,-12,20,9,'#9d9a91');r(-9,-11,18,7,'#e9e4da');
  r(-10,-12,20,1,'#b95235');r(-10,-4,20,1,'#bec2bc');
  r(-12,-23,24,2,'#cbc5b5');r(-11,-24,22,1,'#f5f2e7');
  for(let i=0;i<8;i++)r(i*3-12,-21,3,i%2?2:1,i%2?'#f4eece':'#d6c9b5');
  for(let i=0;i<4;i++){
    const x=-8+3*i;
    r(x,-15-i%2,2,3+i%2,['#9c3920','#dbbb46','#457e38','#ca5934'][i]);
    r(x,-16-i%2,2,1,'#fff2c9');
    const phase=(i*.25+t*.54)%1;
    r(6+Math.sin(6*phase+i)*1.5,-16-6*phase,1.6,1.3,'rgba(255,249,206,'+(.74-phase*.65)+')');
  }
  r(3,-16,6,4,'#6c6c65');r(2,-16,8,1,'#f5efe0');r(4,-15,1,3,'#cfcec9');
}

function menu(g){
  const r=rect(g);
  r(-6,-20,12,20,'#4d3431');r(-5,-19,10,17,'#1b2129');
  r(-4,-18,8,2,'#df5335');
  for(let j=0;j<3;j++){
    const y=-15+4*j;
    r(-4,y,4,3,'#f1dab0');r(-3,y,2,2,j===0?'#d4791b':'#b94227');
    r(1,y,3,1,'#fbd778');r(1,y+2,2,1,'#ddd1af');
  }
}

function tyreStand(g){
  const r=rect(g);
  r(-9,-24,20,21,'#386781');r(-10,-25,22,2,'#6495a7');
  for(let x=-9;x<=10;x+=2)r(x,-23,1,19,'#243c52');
  for(let i=0;i<3;i++)for(let j=0;j<=i+1;j++){
    const x=-12+8*i,y=-3*(j+1);
    r(x,y,8,3,'#26252a');r(x+1,y,6,1,'#62615e');r(x,y+1,1,1,'#9c988d');
  }
  for(const x of [-9,6]){
    r(x,-32,1,31,'#937143');
    for(let j=0;j<2;j++){
      g.beginPath();g.arc(x,-18-j*9,3.5,0,Math.PI*2);
      g.strokeStyle='#faac23';g.lineWidth=1.7;g.stroke();
    }
  }
}

function cargo(g){
  const r=rect(g);
  r(-17,-7,34,4,'#302c2a');
  for(const x of [-12,11]){
    r(x-3,-7,6,7,'#202127');r(x-2,-6,4,4,'#9f9991');r(x-1,-5,2,2,'#5d5b57');
  }
  r(-18,-15,12,9,'#bc362e');r(-17,-21,11,7,'#e04932');r(-15,-22,10,2,'#fa7854');
  r(-16,-19,8,6,'#263a40');r(-16,-19,3,5,'#859faa');r(-12,-18,3,1,'#b4c7c5');
  r(-19,-9,4,2,'#f9de9a');r(-19,-6,6,1,'#b0ad9c');
  r(-5,-17,23,11,'#872c28');r(-5,-13,23,6,'#c34731');
  for(let x=-4;x<18;x+=5)r(x,-13,1,6,'#e67349');
  r(-4,-23,21,10,'#3c6555');r(-2,-25,17,3,'#688571');
  for(let x=-2;x<17;x+=6){
    r(x,-23,1,10,'#203f38');r(x+1,-22,1,6,'#638367');
    line(g,[x,-22],[x+3,-11],'#b79b75',.6);
  }
  r(16,-8,2,2,'#ff8f33');
}

function offices(c,p,s,add,visible,panel,{plant,person,park,depth,street}){
  const night=s.night>.4;
  const behind=(x,y)=>street&&p(x,y)[2]<depth-1.4;
  // Greystone's mirror wall stands behind a broad drop-off area.
  if(!behind(207.1,144.4))panel(207.1,144.4,22,g=>{
    const r=rect(g);
    r(-1,-61,2,61,'#3c4444');r(-10,-63,20,41,'#ecebe0');
    r(-10,-63,20,10,'#283440');label(g,'iSprout',0,-58,19,5,'#f0c63d');
    r(-9,-52,18,6,'#656666');label(g,'GREYSTONE',0,-49,17,3.6,'#fffad2');
    for(let j=0;j<4;j++){
      r(-8,-44+6*j,16,1,'#747f84');r(-8,-42+6*j,j%2?11:14,1,'#959f99');
    }
  },.93,.39);
  park(196.6,143.6,.93,.36,4,'car');park(203,142.5,-.94,-.35,7,'car');
  person(204,146,'post',4);person(199,145,'reader',5);
  for(const x of [193.4,196.1,205,206.6])plant(x,148+(x-195)*.14,Math.floor(x),1.18,'pot');
  for(const [x,y,k,id] of [[190,104,1.5,12],[207,111,2.7,26],
    [213.9,117.2,3.1,44],[219.1,119.3,2.72,35],[258.5,131,1.85,7],[269.7,137,2.4,11]]){
    plant(x,y,id,k);
  }
  // Steps project along the mapped north/south path. Rails and landings
  // use separate depth entries so a walking player passes between them.
  for(const x of [237.9,240.9]){
    for(let j=0;j<4;j++){
      const y=125.1+j*1.2,z=1.82-j*.21;
      if(!visible(x,y,26)||behind(x,y))continue;
      add(x,y,()=>{
        const a=p(x,y,z),b=p(x,y+1.2,z-.21);
        line(c,a,p(x,y),'#4b4a4e',1.4);line(c,a,b,'#635953',2.5);
        line(c,a,b,night?'#bfa886':'#eee9df',1);
        line(c,p(x,y,z-.42),p(x,y+1.2,z-.63),'#bcb8b2',1);
      },true);
    }
  }
  for(const [a,b] of [[226.3,236.9],[241.7,253.2]]){
    for(let x=a;x<b;x+=1.8){
      const y=124.1+.092*(x-226),w=Math.min(1.8,b-x);
      if(!visible(x,y,45)||behind(x,y))continue;
      add(x,y,()=>{
        const at=(u,d,z)=>p(x+u,y+u*.092+d,z);
        const tile=(d,z,e,h,col)=>{
          c.fillStyle=col;c.beginPath();
          for(const [l,t] of [at(0,d,z),at(w,d,z),at(w,e,h),at(0,e,h)])c.lineTo(l,t);
          c.fill();
        };
        tile(0,0,0,1.28,'#646058');tile(0,1.28,-1.38,1.28,'#afa897');
        line(c,at(0,0,1.28),at(w,0,1.28),'#e8dbc4');
      },true);
    }
  }
  for(let j=0;j<15;j++){
    const x=227.6+j*1.38+(j>=7?5:0);
    park(x,121.9+.092*(x-227.6),.21+.14*Math.sin(j),-1,j%3?6:1,'parked',1.28);
  }
  for(const x of [226.2,236.8,241.6,245.9,253.4])plant(x,124.4+(x-226)*.104,Math.round(x),1.28,'pot');
  person(236,120.5,'neighbor',4);person(240.2,125.6,'post',3);person(243.7,122,'student',3,-1);
  park(252.2,134.3,.95,.4,5,'car');
  // Prospera's showroom has a separate blue sign at each end of the drive.
  panel(243.8,163.3,36,g=>steps(g,36),.98,.11);
  for(const [x,y,k] of [[236.3,158.3,1],[246.3,162.8,.89]]){
    if(behind(x,y))continue;
    panel(x,y,23,g=>{
      const r=rect(g);g.scale(k,k);
      r(-10,-44,20,44,'#a5adb0');r(-9,-43,18,42,'#182740');
      r(-10,-2,20,2,'#646267');
      for(let j=0;j<4;j++){
        r(-4+j,-37-j,1,2,'#e1b779');r(3-j,-37-j,1,2,'#e1b779');
        r(-4+j,-36+j,1,2,'#f1dfbd');r(3-j,-36+j,1,2,'#f1dfbd');
      }
      label(g,'BLUESTONE',0,-27,17,4,'#fff8ed');r(-7,-23,14,1,'#b89b78');
    },.97,.23);
  }
  park(239,158,-.31,1,5);park(240.4,158.5,-.41,1,2);
  person(242,160,'neighbor',5,-1);
  for(const x of [247,251.7,259])plant(x,163+(x-247)*.4,Math.round(x),1.24,'bush');
}

function advert(g,cricket,s){
  const r=rect(g);
  r(-3,-66,6,66,'#394044');r(-2,-42,2,42,'#726d68');
  r(-29,-94,58,54,'#292e32');r(-28,-93,56,51,cricket?'#3c6e9c':'#e57134');
  r(-28,-91,56,5,cricket?'#7096b5':'#ec5034');
  for(let i=0;i<4;i++)r(-24+i*5,-82,4,3,'#f4d18f');
  for(let i=0;i<3;i++){
    const x=i*16-16,y=i===1?-77:-72;
    r(x-5,y,10,10,'#2f2c35');r(x-4,y+3,8,9,'#c78656');r(x-3,y+9,6,4,'#623f37');
    r(x-7,y+13,14,16,cricket?'#233f8a':'#921e30');r(x-5,y+13,8,13,cricket?'#395fac':'#cd3343');
    r(x-6,y+13,4,2,'#efac53');r(x+2,y+13,4,2,'#efac53');r(x-4,y+19,8,2,'#ece6d9');
  }
  r(-28,-47,56,5,'#e4d9b5');r(-23,-45,23,1,'#4f4c52');
  ledPanel(g,s,-28,-93,56,51,!cricket,cricket?8:2);
}
