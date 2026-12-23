// The eastern edge of Crosswinds, Lane 4 and the hospital approach. The
// mature trees and scrub lots are important here. Keep them permeable and
// leave gaps between compounds, even where the camera would hide a wall.
import {face,furnishings,hardscape,noise,parkedBarrier,rect} from './baner-neighbour-details.js';
import {boundaries,line} from './baner-west.js';

const edge=y=>87+(y+127.5)*2.9/108.9;
const crosswinds=[[-236.4,-198],[-193,-152],[-147,-127.5]].map(([a,b])=>[[edge(a),a],[edge(b),b],'cream']);
const pool=[31,-190,5.6,14];
const lumber=[104,-191.9,3.9,1.48];
const meters=[[109.3,-191.3],[120.7,-201.2],[110.7,-152.5]];
const fleet=[[111.8,-173.5,.04,1,31,'car'],[113.4,-145,.04,1,14,'car'],[216,-176,-.08,1,24,'car'],
  [213,-176,-.08,1,49,'car'],[213,-164.9,.95,.24,42],[213,-163.6,.96,.29,48],[213,-162.4,.99,.12,56]];
const benches=[[44.6,-188.3],[44.6,-175.8],[183,-141.3],[190,-141.3],[202,-141.3]];
const lamps=[[41.2,-185.5],[48.3,-167.8],[31,-200.5],[164.7,-145.6],[207.8,-144.8],[165,-174.6],[208,-174.3],[212.6,-154.8]];
export const laneFourWalls=[
  ...crosswinds,
  [[84.1,-236.4],[70.7,-237.1],'cream'],
  [[87,-127.5],[80,-127.4],'cream'],
  [[86.6,-186.8],[102,-186.3],'divider'],
  [[102,-186.3],[111,-185.9],'divider'],
  [[87,-162],[112.5,-161.5],'cream'],
  [[112.5,-161.5],[113.4,-138],'cream'],
  [[121,-216.2],[121.4,-209.6],'rail'],
  [[121.4,-209.6],[121.53,-204.2],'planter'],
  [[121.8,-198.7],[122,-192.3],'rail'],
  [[122,-192.3],[122.6,-181],'tin'],
  [[122.72,-177.9],[123.15,-171.1],'blue'],
  [[123.15,-171.65],[150,-171.35],'tin'],
  [[123.6,-164],[124.8,-139.9],'cream'],
  [[156,-164],[156.7,-139],'planter'],
  [[154.5,-191.3],[155.6,-170.8],'cream'],
  // Low boundary and pedestrian openings around the roll-ball ground.
  [[184,-170],[208,-170],'rail'],[[208,-170],[208,-161.8],'rail'],
  [[208,-156.8],[208,-145],'rail'],[[184,-145],[193,-145],'rail'],
  [[198,-145],[208,-145],'rail'],[[184,-170],[184,-162.2],'rail'],
  [[184,-157],[184,-145],'rail'],
  [[163,-133.4],[201,-134],'planter'],[[211,-134.4],[217,-134.4],'planter'],
  [[156,-237],[185.4,-237.5],'divider'],[[191,-237.8],[220,-238.7],'divider'],
  [[209.4,-152],[209.4,-146.3],'planter'],
  [[52,-195],[52,-174.7],'planter'],
  [[38.7,-188.6],[38.7,-179.3],'rail']
];
export const laneFourFixtures=[rect(pool),rect(lumber),
  ...meters.map(([x,y])=>rect([x-.46,y-.71,.92,1.42])),
  ...benches.map(([x,y])=>rect([x-1.36,y-.31,2.72,.62])),
  ...fleet.map(parkedBarrier)
];

// Off-road marks are baked into both ground caches. Local seeds make the
// dappled grass and dirt continuous across the edges of the street tiles.
export function laneFourGround(view,{slab,path,line}){
  if(view.right<25||view.left>225||view.top> -125||view.bottom< -240)return;
  const {box,pad,border}=hardscape({slab,path});
  if(view.left<57){
    box(27,-205,27.3,39,'#869653');
    pad(27.8,-193,12.2,20,'#ceb48d');
    pad(38.7,-205,2.55,39,'#cbb390');pad(41,-184,13,2.4,'#ceb493');
    pad(42.4,-192,6.4,7,'#a28a73');pad(42.4,-179.8,6.4,7,'#a28a73');
    border(...pool,'#faf1de',.34);box(31.3,-189.7,5,13.4,'#29767c');
    for(let i=0;i<110;i++){
      const x=31.56+noise(i+432)*4,y=-189.5+noise(i+76)*12.8;
      box(x,y,.14+noise(i+11)*.59,.14,i%3?'#b2ece381':'#20616c85');
    }
    for(let i=0;i<6;i++)box(31.45,-177.8+i*.31,4.7,.24,'#a7d4bf77');
    for(let i=0;i<9;i++)box(28.5+i,-172.2,.79,.62,'#c7b293');
  }
  if(view.right>80&&view.left<156){
    slab([87,-236],[109,-235],[111.6,-187],[86,-187],'#a0906d67');
    slab([86,-186],[110,-185.8],[112,-163],[86,-163],'#7a7c4852');
    pad(122.2,-203.8,4,5.1,'#b9afa0');
    box(123,-191.4,28,20.7,'#b79d7f');
    for(let i=0;i<4;i++)box(123.1,-183.5+i*.53,4,.23,'#62432b50');
    for(const [x,y] of meters)box(x-.75,y-1,1.63,2.2,'#52423167');
    box(103.6,-192.5,4.7,2.5,'#523e2b65');
    for(let i=0;i<185;i++){
      const x=87.5+noise(32+i)*21.5,y=-235+noise(76+i)*104;
      for(let j=0;j<4;j++)box(x+j*.34,y+noise(i*3+j),.2+noise(i+50)*.67,.23,
        ['#ede1b467','#503d3048','#7a864786','#b5b96280'][(i+j)%4]);
    }
  }
  if(view.right<153)return;
  // The northern half is an unfenced, dry parcel. Worn paths lead to
  // both side gates. There is no road through the pitch.
  for(const run of [[[155,-168],[177,-197],[188,-236]],[[217,-188],[179,-198],[161,-220]],[[158,-167],[169,-160],[185,-159.5]]]){
    for(let j=1;j<run.length;j++){
      line(run[j-1],run[j],'#c7aa7b75',11);line(run[j-1],run[j],'#fff2bf52',2);
    }
  }
  for(let i=1;i<362;i++){
    const x=154+noise(i+845)*65,y=-236+noise(i+18)*56;
    box(x,y,.45+noise(i+9)*1.75,.3+noise(i+78)*.68,i%3?'#66592c35':'#ebd19e6b');
    box(x+.6,y+.1,.37,.2,'#4f3e3135');
  }
  pad(183,-171,26.3,27.3,'#b9ac90',2.4);
  pad(209.1,-172,10.7,22,'#a69681',1.7);
  pad(176,-143.8,29,4.5,'#bba789');
  pad(193,-140,5,6.5,'#c6aa82');
  // A small, worn training pad at the lane end of the scrub. This is
  // separate from the large stadium west of Emirus.
  box(184,-170,24,25,'#717f77');box(185,-169,22,23,'#a29983');
  border(185,-169,22,23,'#f3e5c6',.15);
  for(let j=0;j<4;j++)box(185.2+j*5.4,-168.7,.08,22.4,'#3e444535');
  box(195.92,-169,.16,23,'#fbefd6');
  function arc(x,r,start,end,color){
    const at=t=>[x+Math.cos(t)*r,-157.5+Math.sin(t)*r];
    for(let j=1;j<=28;j++)line(at(start+(end-start)*(j-1)/28),at(start+(end-start)*j/28),color,1.45);
  }
  arc(196,2.3,0,Math.PI*2,'#f6e5c1');
  arc(185,3.95,-Math.PI/2,Math.PI/2,'#f7e5c9');
  arc(207,3.95,Math.PI/2,1.5*Math.PI,'#f7e5c9');
  for(let j=0;j<9;j++)box(188+j*1.92,-166.4,.22,.26,'#a34a2d');
  for(let i=0;i<4;i++)box(211.6+i*2.6,-178.3,.13,5.4,'#eee5bf');
}

// The tree line is intentionally broken opposite the grey steel gate. At
// walking height you can see through to the flats over the open scrub.
const greens=[];
function tree(x,y,id,size,kind='tree'){greens.push([x,y,id,size,kind]);}
for(let i=0;i<14;i++){
  const y=-230+i*7.27;
  tree(109+(y+190)*.052+noise(i)*1.7,y,820+i,1.07+noise(i+78)*.51,i%3?'tree':'sparse');
  if(i%2)tree(88.5+noise(i+9)*1.7,y+1.45,853+i,.97+noise(i)*.35,i%5?'sparse':'tree');
}
for(let i=0;i<45;i++){
  const x=88.6+noise(i+31)*18.5,y=-234+noise(i+411)*101;
  if(x>101&&y> -194&&y< -189)continue;
  tree(x,y,131+i,.65+noise(i)*.47,i%11?i%3?'scrub':'bush':'sparse');
}
for(let i=0;i<6;i++){
  tree(28.8+i*4.3,-203.7,552+i,.75+noise(i)*.35,i%2?'palm':'tree');
  tree(28.5+i*4.58,-167.2,837+i,.95,i%2?'blossom':'tree');
  tree(50.4,-193+i*4.18,631+i,.84,i%3?'bush':'palm');
}
for(let i=0;i<10;i++){
  tree(29.3,-190.2+i*1.55,378+i,.74,'pot');
  tree(51.1,-192.9+i*1.86,487+i,.85,'bush');
}
// Hedges along the hospital service drive, a dry, sparsely wooded field
// to the north and a line of trees behind the sitting area.
for(let j=0;j<65;j++){
  const x=156.8+noise(j+122)*59,y=-234+noise(j+67)*52;
  if(Math.abs(x-180+(y+204)*.46)<3)continue;
  tree(x,y,j+75,.64+noise(j)*.61,j%9===0?'sparse':j%13===0?'tree':j%5?'scrub':'bush');
}
for(let j=0;j<52;j++){
  const x=158.5+noise(j+98)*23,y=-178+noise(j+786)*32;
  if(Math.abs(y+161)>3.6)tree(x,y,291+j,.69+noise(j+22)*.58,j%7===0?'tree':j%4?'scrub':'bush');
}
for(let i=0;i<10;i++){
  tree(161.2+i*6.1,-131.1+noise(i)*1.6,477+i,1.12+noise(i+31)*.34,i%4?'tree':'blossom');
  tree(163.1+i*5.6,-177.5-2*noise(i+9),907+i,.85+noise(i)*.4,i%3?'tree':'sparse');
  tree(219,-223+8.1*i,869+i,.87+noise(i+3)*.39,i%4===1?'blossom':'tree');
}
for(const [x,y] of [[123,-210],[124,-190],[125,-164],[125,-153],[155,-170],[156,-142],[157,-150],[159,-185],[153,-193],[153,-204],[153,-227],[105,-180]]){
  tree(x,y,Math.abs(y),1.23);
}
export function paintLaneFour(c,p,s,add,visible){
  if(!visible(122,-179,1040))return;
  const {item,bench,lanterns,plant,park,street,dark,iron,stone,wood,gold,cream}=furnishings(c,p,s,add,visible);
  boundaries(c,p,s,add,visible,laneFourWalls);
  lanterns(lamps);
  for(const green of greens){
    if(street&&p(green[0],green[1])[2]>(green[4]==='bush'||green[4]==='scrub'?72:146))continue;
    plant(...green);
  }
  for(const car of fleet)park(...car);
  for(const q of benches)bench(...q);
  for(const [x,y] of meters)item(x,y,(_,bar,box)=>{
    box(-.45,-.7,.9,1.4,0,.24,iron,iron,stone);
    box(-.37,-.64,.74,1.28,.24,1.49,dark?'#592c35':'#af3b30','#74282c','#de6a49');
    box(-.45,-.71,.9,1.42,1.48,1.57,iron,iron,stone);
    for(const a of [-.38,.38]){
      bar([a,0,.25],[a,0,1.46],iron,.04);
      bar([a,-.49,1.16],[a,-.2,1.16],cream,.29);
      bar([a,-.44,1.17],[a,-.27,1.17],wood,.05);
      for(let j=0;j<3;j++)bar([a,.12,.44+j*.095],[a,.54,.44+j*.095],iron,.04);
    }
  });
  item(105.95,-191.16,(_,bar,box)=>{
    for(let i=0;i<7;i++)box(-1.93+(i%3)*.05,-.75+i%2*.12,3.8,1.36,i*.13,i*.13+.11,
      i%3?wood:stone,iron,i%3?'#88715d':'#b99e76');
    for(const dx of [-.94,1.33])bar([dx,-.72,.91],[dx,.6,.91],iron);
  });
  for(const [x,y] of [[121.5,-164],[110.6,-214]])item(x,y,(at,bar,box,k)=>{
    bar([0,0,0],[0,0,5.6],gold,.19);bar([0,0,0],[0,0,1.2],stone,.23);
    box(-.27,-.16,.54,.32,5.4,5.7,iron,iron,cream);
    const [u,v]=at(0,0,2.35);
    face(c,'#ae332d',[u-k*.4,v],[u,v-k*.4],[u+k*.4,v],[u,v+k*.4]);
    line(c,[u-.25*k,v],[u+.25*k,v],cream,Math.max(.6,k*.09));
  });
  // Two black sliding leaves stay pulled back against the gate posts.
  for(const sign of [-1,1])item(122,-201.25+sign*2.56,(_,bar,box)=>{
    box(-.25,-.2,.5,.4,0,2.15,cream,stone,cream);
    for(let i=0;i<6;i++)bar([-.32,0,.13+i*.31],[-.32,sign*2,.13+i*.31],iron,.085);
    for(let i=0;i<4;i++)bar([-.32,sign*i*.65,.13],[-.32,sign*i*.65,1.76],iron,.08);
  });
  for(let i=0;i<9;i++)item(188.1+i*1.92,-166.2,(at,bar,box,k)=>{
    box(-.14,-.14,.28,.28,0,.04,iron,iron,iron);
    const [u,v]=at(0,0,.04),[a,b]=at(0,0,.5);
    face(c,i%3?'#fa6422':'#e6d556',[u-k*.14,v],[u+k*.14,v],[a,b]);
    bar([-.054,0,.24],[.054,0,.24],cream,.065);
  },58);
  // Outdoor practice board on the perimeter, visible from the hospital lane.
  item(208,-153,(at,bar,box,k)=>{
    for(const r of [-1.7,1.7])bar([0,r,0],[0,r,2.78],iron);
    const a=at(0,-1.95,2),b=at(0,1.95,2),w=Math.abs(a[0]-b[0]);
    if(w<4)return;
    const [l,r]=a[0]<b[0]?[a,b]:[b,a];
    c.save();c.transform(w/74,(r[1]-l[1])/74,0,k/19,l[0],l[1]);
    c.fillStyle=iron;c.fillRect(0,-19,74,22);c.fillStyle=dark?'#245664':'#226972';c.fillRect(1,-18,72,19);
    c.fillStyle='#f6ce79';c.fillRect(1,0,72,2);c.font='bold 9px Arial';c.textBaseline='middle';
    c.textAlign='center';c.fillText('WOW SKATING',37,-11,68);c.fillStyle=cream;c.font='bold 5px Arial';
    c.fillText('ROLL BALL   •   PRACTICE',37,-4,66);c.restore();
  });
}
