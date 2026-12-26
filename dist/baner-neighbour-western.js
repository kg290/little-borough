// Lane Number 1 behind DMart, and the unbuilt strip east of Pyramid.
// The two plots have opposite characters. Keep the private lots permeable
// at the drives and leave a walking track through the scrub across the road.
import {boundaries} from './baner-west.js';
import {face,furnishings,hardscape,noise,parkedBarrier,rect} from './baner-neighbour-details.js';

const axis=x=>-148.9+(x+170.9)*11.1/155.9;
const drives=[[-249.4,-175],[-241.5,-174],[-234,-174],[-227,-173.6],[-219,-172.8],[-211.1,-172.6]];
const cottages=drives.map(([x])=>[x,axis(x)-5]);
const posts=[-264,-243,-221,-198,-175].map(x=>[x,axis(x)+4.5]);
const sheds=[[-241.5,-165.4],[-218.8,-164.5],[-227,-138.9],[-212,-138.9]];
const vehicles=[
  [-241.5,-165.4,0,1,77,'car'],[-218.8,-164.5,0,-1,4,'car'],[-227,-138.9,0,-1,12,'car'],
  [-212.6,-138.2,0,-1,8,'parked'],[-211.3,-138.2,0,-1,41,'parked'],
  [-248.1,-165.1,0,1,3,'parked'],[-207.4,-146.6,1,0,7,'car'],[-176.9,-143.8,1,0,18,'car'],
  [-161.5,-167,0,1,11,'car'],[-164.6,-167,0,1,34,'car'],[-167.7,-167,0,1,2,'car']
];
const strip=(a,b,dy,kind)=>[[a,axis(a)+dy],[b,axis(b)+dy],kind];
const workEdge=y=>[-155.2-y*.267,y];
const shoulder=y=>[-101.9-(y-24.8)*.338,y];
const northWalls=[
  ...cottages.slice(1).map(([x],i)=>strip(cottages[i][0]+2,x-2,-5,i%2?'rail':'planter')),
  strip(-269,-259,-5,'stoneMesh'),strip(-255.1,-251.4,-5,'rail'),strip(-209.1,-205,-5,'rail'),
  ...[-253.3,-245.6,-237.7,-230.5,-223,-215.2,-206.9].map(x=>[[x,axis(x)-5],[x,axis(x)-15.6],'divider']),
  strip(-269,-251,5.6,'stoneMesh'),strip(-245.4,-229.2,5.6,'stoneMesh'),
  strip(-224.7,-214.4,5.6,'stoneMesh'),strip(-209.5,-204,5.6,'stoneMesh'),
  [[-204,axis(-204)+5.6],[-204.4,-131.2],'divider'],[[-204.4,-131.2],[-234,-133],'mesh'],
  [[-234,-133],[-252.7,-128.2],'mesh'],[[-252.7,-128.2],[-264.3,-131.5],'divider'],
  [[-198,axis(-198)+4.9],[-198,-120],'mesh'],[[-198,-120],[-184,-118.5],'divider'],
  [[-169,-143.1],[-168.5,-129.7],'planter'],[[-168.5,-129.7],[-168.6,-116.6],'mesh'],
  [[-168.6,-116.6],[-178.5,-117.8],'divider'],[[-197,-112],[-157,-106.1],'tin'],
  strip(-204,-187,-5.1,'stoneMesh'),strip(-182,-172,-5.1,'mesh'),
  [[-205,-156.4],[-205,-187],'mesh'],[[-205,-187],[-187,-186.6],'divider'],
  [[-186.7,-186.6],[-166,-186],'planter'],[[-172,-154.1],[-172,-168.9],'mesh'],
  [[-172,-168.9],[-172,-181.2],'planter'],[[-166,-186],[-158.5,-179.5],'mesh'],
  [[-158.5,-179.5],[-158.3,-159.2],'divider']
];
const southWalls=[
  [workEdge(2.4),workEdge(23.4),'tin'],[workEdge(23.4),workEdge(54.6),'blue'],
  [workEdge(60.6),workEdge(85),'tin'],[workEdge(85),workEdge(111.6),'mesh'],
  [shoulder(25),shoulder(52),'stoneMesh'],[shoulder(58),shoulder(91.9),'divider'],
  [shoulder(91.9),shoulder(110),'stoneMesh'],[shoulder(110),[-150,112.1],'mesh'],
  [[-156,113],[-182.6,111.6],'divider']
];
export const westernWalls=[...northWalls,...southWalls];
const stanchions=[-1.64,1.64].flatMap(x=>[-2.46,2.46].map(y=>[x,y]));
const meters=[[-134.4,65],[-200.8,-143.7],[-253.7,-147.3],[-165.4,-126.4]];
export const westernFixtures=[
  ...vehicles.map(parkedBarrier),
  ...sheds.flatMap(([x,y])=>stanchions.map(([a,b])=>rect([x+a-.1,y+b-.1,.2,.2]))),
  ...posts.map(([x,y])=>rect([x-.18,y-.18,.36,.36])),
  ...meters.map(([x,y])=>rect([x-.82,y-.54,1.64,1.08]))
];
const canopies=[
  [-268.8,-161.6,1.2],[-263,-162,1.5,'palm'],[-258,-162.8,1.7],[-254.3,-159.9,1.66],
  [-247,-161.4,1.18,'palm'],[-244.6,-160.4,1.54],[-238.3,-161.9,1.29,'palm'],
  [-236,-167.5,.9,'blossom'],[-231.6,-159.6,1.31],[-229.4,-164,1.52,'palm'],
  [-224.6,-160.1,1.45,'blossom'],[-216.5,-160.2,1.41],[-214,-162.7,1.15,'palm'],
  [-208,-160.8,1.38],[-201.2,-156.8,1.57,'palm'],[-197.9,-160.1,1.34],
  [-194,-157,1.81],[-190.6,-157.8,.96],[-179,-157.3,1.42,'palm'],[-174.7,-163.8,1.44],
  [-202,-179,1.73],[-198.6,-184.9,.96,'palm'],[-195,-177,1.19],[-188,-182,1.66],
  [-177,-183.9,1.76,'palm'],[-169.6,-181.2,1.41,'blossom'],[-162.5,-176.7,1.6],
  [-159.5,-162.4,1.72,'palm'],[-159.8,-158.8,1.19],[-168,-145,1.3],
  [-259,-144,1.37],[-252.8,-146,1.19,'palm'],[-246.9,-145.3,1.46],
  [-239.6,-146.9,1.67],[-235.6,-145.6,1.08],[-233.4,-140.3,1.32,'palm'],
  [-217.8,-143.2,1.45],[-216.9,-135.5,.96,'palm'],[-221,-136.8,1.35,'palm'],
  [-250.4,-132.9,1.44],[-241.2,-135.1,1.69],[-205.9,-134.9,1.58],
  [-200.5,-137,1.48],[-195.7,-143.2,1.31,'palm'],[-190.7,-143.5,1.22],
  [-171.5,-142.2,1.49,'palm'],[-160.1,-139.9,1.78],[-163.6,-135,1.18,'palm'],
  [-171.9,-119.4,1.53],[-195,-115.1,1.1,'palm'],[-189,-115,1.55],
  [-180.2,-113.8,1.47,'sparse'],[-164.9,-110.9,1.72],[-157.2,-111.7,1.21,'palm']
];
const perimeterTrees=[[-154,9,1.27],[-141,13,1.24,'sparse'],[-117,24.6,1.55],[-109,37.3,.91],
  [-130,34,1.14,'sparse'],[-114.5,51,1.46],[-121.6,69.2,1.37],[-121.6,75.8,.93,'sparse'],
  [-130,90.8,1.46],[-138.5,108.3,1.57],[-145.8,103.3,1.24,'sparse'],[-160.2,105.4,1.61],
  [-165,90.9,1.17,'sparse'],[-177.8,104.6,1.28],[-173.1,78.2,1.36],[-146.8,78,1.18,'sparse']];
const clumps=[];
for(let i=0;i<188;i++){
  const u=noise(i+81),y=8+u*101,from=workEdge(y)[0]+2,to=shoulder(y)[0]-2;
  const x=from+(to-from)*noise(i+44);
  if(y<12+(x+134)*.38||Math.abs(y-55)<3||Math.abs(x+133+(y-55)*.32)<3)continue;
  clumps.push([x,y,.45+noise(i+125)*.62,i%12?'scrub':'bush']);
}
for(let i=0;i<38;i++){
  const x=-202+noise(743+i)*26,y=-185+noise(i+304)*26;
  if(Math.abs(x+188.2)<2.5&&Math.abs(y+167.9)<2)continue; // Kitchen apron beside the walking track
  if(Math.abs(x+185)>2.6)canopies.push([x,y,.44+noise(i+935)*.7,i%6?'scrub':'bush']);
}

export function westernGround(view,brush){
  const {box,pad}=hardscape(brush),{slab,line}=brush;
  if(view.left< -154&&view.right> -276&&view.top< -104&&view.bottom> -204){
    for(const [x,y] of drives){
      pad(x-1.91,y+.4,3.82,axis(x)-y-3.6,'#b59a81',.98);
      for(const i of [-1,1])box(x+i*1.92-.09,y+.3,.18,axis(x)-y-4,'#8a745e');
    }
    slab([-198,-146],[-169,-144],[-168,-137],[-198,-137],'#b49a8377');
    pad(-186.2,-146.8,4.4,10.6,'#b59680');
    pad(-171,-171.5,11.3,12.6,'#a08671');
    for(let j=0;j<4;j++)box(-169.1+j*3.1,-169.7,.125,5.3,'#e2d1aa');
    for(const [x,y] of sheds){
      const a=y< -150?y-2.76:axis(x)+3.8;
      pad(x-1.83,a,3.66,y< -150?5.6:y+2.95-a,'#968771');
      box(x-1.76,y-2.68,3.55,5.4,'#382d2b63');
      for(const i of [-1,1])box(x+i*.77-.12,a+.4,.24,4.6,'#6146346b');
    }
    for(const [x,y] of posts){
      box(x-.47,y-.45,.94,.9,'#958675');
      for(let i=0;i<2;i++)box(x+i*.34-.35,y-.83,.21,.28,'#655b54');
    }
    for(const [x,y,k] of canopies)box(x-.76*k,y-.58*k,k*1.5,k*1.19,'#54452e52');
    for(const [a,b] of [[[-186,-153],[-185,-173]],[[-185,-173],[-180,-191]],
      [[-169,-148],[-158,-154]],[[-158,-154],[-163,-163]],[[-201,-145],[-201,-114]]]){
      line(a,b,'#6550373e',18);line(a,b,'#d4c09a67',12);
    }
  }
  if(view.left> -100||view.right< -186||view.top>117||view.bottom<1)return;
  slab([-156,3],[-102,24],[-130,109],[-184,111],'#ab895f61');
  for(const [x,y,k] of clumps){
    box(x-k*1.5,y-.4,k*3,.83,'#7563384e');
    for(let j=0;j<4;j++)box(x+noise(y+j)*4-2,y+noise(x+j)*2-1,.28+noise(y+j),.26,j%3?'#54432e55':'#ead5b68a');
  }
  for(const path of [[[-156,112],[-143,86],[-132,54],[-121,26]],[[-170,58],[-149,55],[-115,55]]]){
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,v]=path[i],length=Math.hypot(u-x,v-y);
      line([x,y],[u,v],'#edcda464',15);
      for(const k of [-.73,.73]){
        const a=(v-y)/length*k,b=(x-u)/length*k;
        line([x+a,y+b],[u+a,v+b],'#76553569',2.25);
      }
    }
  }
  pad(-136.6,63.9,4.3,2.26,'#998e7c');
}

// Cable runs are short segments, each projected and sorted at its own
// depth. A single long quad would flip across the street camera near a pole.
function wiring(item,iron,stone,gold,cream){
  for(const [i,[x,y]] of posts.entries()){
    item(x,y,(at,bar,box,k)=>{
      box(-.18,-.18,.36,.36,0,1.1,stone,iron,cream);
      bar([0,0,.4],[0,0,7.18],stone,.21);
      bar([.08,0,.4],[.08,0,7.18],iron,.051);
      bar([0,-.65,6.73],[0,.65,6.73],iron,.16);
      for(const a of [-.53,.53]){
        bar([0,a,6.74],[0,a,7.02],iron,.12);
        bar([0,a,6.91],[0,a,6.99],'#9caa9b',.19);
      }
      box(-.18,-.22,.38,.38,2.68,3.28,'#5c6567',iron,'#858b89');
      if(k<3)return;
      for(let j=0;j<4;j++){
        box(-.138,-.135,.285,.27,1.21+j*.31,1.5+j*.31,[gold,cream,'#32808d',cream][(i+j)%4],cream,stone);
        for(const z of [1.29,1.4])bar([-.11,-.141,z+j*.31],[.11,-.141,z+j*.31],iron,.035);
      }
      for(let j=0;j<28;j++){
        const q=t=>[.16+Math.cos(t*.45)*(.35+t*.003),-.08,4.82+Math.sin(t*.45)*.53];
        bar(q(j),q(j+1),iron,.05);
      }
      bar([0,0,5.71],[.39,-.08,5.16],iron,.04);
    });
    if(!i)continue;
    const [u,v]=posts[i-1];
    for(let n=0;n<5;n++){
      const t=(n+.5)/5;
      item(u+t*(x-u),v+t*(y-v),(_,bar)=>{
        for(const [off,z,sag] of [[.53,6.98,.51],[-.53,6.98,.6],[0,5.72,.94],[0,5.6,1.13]]){
          const q=m=>[(x-u)*(m-t),(y-v)*(m-t)+off,z-4*m*(1-m)*sag];
          bar(q(t-.1),q(t+.1),z>6?'#2b29328a':'#373438d1',.041);
        }
      },96);
    }
  }
}

export function paintWestern(c,p,s,add,visible){
  const lane=visible(-214,-155,704),field=visible(-142,63,704);
  if(!lane&&!field)return;
  const {plant,park,lanterns,item,dark,street,iron,stone,gold,cream,wood}=furnishings(c,p,s,add,visible);
  const greenery=(set,max)=>set.forEach(([x,y,size,kind],i)=>{
    if(!street||p(x,y)[2]<max)plant(x,y,561+i,size,kind);
  });
  if(lane){
    boundaries(c,p,s,add,visible,northWalls);
    lanterns([[-245,-158],[-209,-155.7],[-185.2,-145.4],[-165.2,-156.1],[-221,-131.4]]);
    greenery(canopies,138);
    wiring(item,iron,stone,gold,cream);
    for(const car of vehicles)park(...car);
    for(const [i,[x,y]] of cottages.entries()){
      for(const side of [-1,1]){
        const u=x+1.92*side;
        item(u,y,(_,bar,box)=>{
          box(-.22,-.22,.44,.44,0,1.83,stone,'#826255',cream);
          box(-.27,-.27,.54,.54,1.83,1.95,cream,stone,cream);
          box(-.12,-.11,.24,.23,1.95,2.21,dark?'#ffc372':cream,stone,iron);
          if(side===1)box(-.17,.22,.34,.07,1.18,1.46,'#29515b',iron,cream);
          // The iron leaves are swung in against the garden wall.
          for(const h of [.29,1.29,1.68])bar([0,0,h],[0,-1.82,h],iron,.08);
          for(let j=1;j<=10;j++)bar([0,-.182*j,.22],[0,-.182*j,1.77],i%2?iron:wood,.054);
        });
        plant(x+side*2.47,y-.87,732+i*3+side,.82,'pot');
      }
    }
    for(const [i,[x,y]] of sheds.entries()){
      item(x,y,(at,bar,box)=>{
        const roof=(a,b)=>[a,b,2.82+b*(i<2?-.065:.065)];
        for(const [u,v] of stanchions){
          bar([u,v,0],roof(u,v),iron,.09);
          bar([u,v,2.06],roof(u*.51,v),iron,.061);
          box(u-.12,v-.11,.24,.22,0,.35,stone,iron,cream);
        }
        for(const v of [-2.69,2.69])bar(roof(-1.93,v),roof(1.93,v),iron,.17);
        const top=(a,b)=>at(...roof(a,b));
        const color=dark?'#41495a':['#667d80','#7f5142','#778a83','#526570'][i];
        face(c,color,top(-1.94,-2.7),top(1.94,-2.7),top(1.94,2.7),top(-1.94,2.7));
        for(let j=0;j<17;j++){
          const a=-1.9+j*.238;
          bar(roof(a,-2.7),roof(a,2.7),j%4?'#f8f1ca51':'#33323a7c',.059);
        }
      });
    }
  }
  if(field){
    boundaries(c,p,s,add,visible,southWalls);
    greenery(perimeterTrees,135);greenery(clumps,67);
    lanterns([[-111.3,50.5],[-130.8,108.5]]);
  }
  for(const [x,y] of meters){
    item(x,y,(_,bar,box)=>{
      box(-.82,-.54,1.64,1.08,0,.36,stone,'#5a4e42',cream);
      for(const a of [-.69,.02]){
        box(a,-.43,.67,.86,.35,1.62,dark?'#843929':'#b1543d','#75362d','#c57e5e');
        for(const d of [-.44,.44]){
          for(let i=0;i<4;i++)bar([a+.11,d,.56+i*.084],[a+.55,d,.56+i*.084],iron,.04);
          bar([a+.14,d,1.22],[a+.5,d,1.22],cream,.28);
          bar([a+.19,d,1.27],[a+.43,d,1.27],iron,.04);
        }
      }
      box(-.76,-.5,1.53,1,1.62,1.72,wood,iron,stone);
    });
  }
}
