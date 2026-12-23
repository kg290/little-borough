// Serenade's public arch is on the end of the Sumati spur. Beyond the
// gate the drive, garden, stilt parking and service court are interpreted
// within the mapped block. Keep a continuous aisle along the office glass.
import {boundaries} from './baner-west.js';
import {face,furnishings,hardscape,noise,rect} from './baner-neighbour-details.js';

const drive=y=>58.6-(y+31.4)*3.2/23.9;
const at=(y,d)=>[drive(y)+d,y];
const benches=[[53.5,-69],[72.4,-62.5]];
const lamps=[[37,-64],[35.4,-40.3],[33,-27.4],[58,-53],[64.8,-55.2],[66.3,-76.7],[80.8,-60],[56,-77]];
const cars=[[78,-75.8],[74.9,-75.8],[55.3,-75.8],[49.7,-75.8]];
const scooters=[-61.8,-60.36,-58.92,-57.48,-54.6,-53.16,-51.72,-50.28];
const trees=[
  [31,-19,1.43,'palm'],[33.1,-26.2,1.42],[36.8,-32.4,1.6,'blossom'],
  [42.2,-45.5,1.7],[43.4,-55.3,1.71],[44.5,-66,1.65,'blossom'],[46,-76,1.43],
  [52.4,-42.5,1.58,'blossom'],[51.4,-48.2,1.13,'palm'],[53.2,-59.2,1.64],
  [49.5,-64.5,1.85],[56.2,-67.2,1.24,'palm'],[53.4,-79.9,1.13],
  [65.5,-59,1.47,'palm'],[69.4,-58,1.27,'palm'],[76.6,-59.5,1.52,'blossom'],
  [80.4,-65,1.39],[82,-73,1.19,'sparse'],[86.1,-57.4,1.04],
  [36,-14,1.65],[35,-3.9,1.39,'palm']
];
export const serenadeWalls=[
  [[30.9,4.7],[34.8,-17.7],'planter'],[[35.6,-22.4],[38.1,-36.3],'cream'],
  [[39.1,-42.6],[42.6,-63.2],'cream'],[[43.4,-68.3],[45.7,-79.1],'planter'],
  [[44.2,-31.9],[53.6,-33.4],'cream'],[at(-37,-3.13),at(-53,-3.13),'divider'],
  [at(-53,-3.13),[58.3,-57],'divider'],[[58.3,-57],[49,-58.2],'planter'],
  [[49,-58.2],[48,-68],'planter'],[[49,-71.6],[57.7,-71.6],'planter'],
  [[65.5,-57.3],[71.4,-57.3],'planter'],[[76.1,-57.3],[84.1,-57.3],'planter'],
  [[84.1,-57.3],[85.4,-69.2],'cream'],[[85.9,-74.7],[86.4,-81.3],'cream'],
  [[68.4,-71.6],[81.2,-71.6],'planter']
];
const hut=[46.2,-46.25,5.2,5.4];
export const serenadeFixtures=[
  // The east gatepost sits on the existing Serenade Royale boundary.
  rect(hut),rect([53.37,-36.53,2.35,3.2]),
  ...benches.map(([x,y])=>rect([x-1.38,y-.3,2.76,.6])),
  ...cars.map(([x,y])=>rect([x-.86,y-2,1.72,4])),
  ...scooters.map(y=>rect([37.72-(y+50)*.16,y-.31,1.8,.62]))
];

export function serenadeGround(view,brush){
  if(view.right<22||view.left>89||view.bottom< -89||view.top>6)return;
  const {box,pad}=hardscape(brush),{path,slab,line}=brush;
  const edge=(y,u)=>[21.39-.166*y+u,y];
  // The service corridor bends with the east facade. Two gaps allow the
  // player to cross into the trees or continue north to the original ramp.
  for(const [a,b] of [[-85,-69],[-69,-48],[-48,-25],[-25,-3],[-3,5]]){
    path(edge(a,-.3),edge(b,-.3),edge(b,10.1),edge(a,10.1),8,Math.ceil((b-a)/1.7),'#9b9588');
    line(edge(a,3.4),edge(b,3.4),'#ecdcacba',1.1);
    line(edge(a,9.1),edge(b,9.1),'#615849',1.35);
    for(let y=a+2;y<b-1;y+=3.2){
      line(edge(y,3.74),edge(y+1.8,3.74),'#fbf2c675',1.5);
      if(y< -63||y> -49)continue;
      line(edge(y,8.4),edge(y+1,8.4),'#6c5b4d',1.3);
    }
  }
  for(const y of scooters)line(edge(y-.69,7.42),edge(y-.69,9.8),'#f0e0ac',.9);
  path([42.6,-17.7],[54.6,-15.5],[53.9,-13],[41.6,-15.13],4,14,'#adb1ad');
  path([35.4,-41.3],[56.6,-38.5],[56.3,-34.4],[35.4,-37],4,21,'#ac9c84');
  pad(45,-47,7.5,7,'#a9a194');
  // Interlocking pavers inside the society. The route from the public
  // gate to the portico stays level, including over the drain covers.
  path(at(-32,-2.9),at(-32,2.9),at(-55,3.2),at(-55,-3.2),38,8,'#a19d93');
  path(at(-55,-3.2),at(-55,3.2),[67.5,-84],[60.9,-84.9],40,9,'#a69b8c');
  for(const d of [-2.56,2.56]){
    line(at(-32,d),at(-55,d),'#d5c9ae',1.4);
    line(at(-55,d),[64.1+d,-84.5],'#d5c9ae',1.4);
  }
  for(const y of [-36,-44,-50,-53]){
    for(let i=0;i<7;i++)line(at(y+i*.14,.14),at(y+i*.14,.88),'#4746489a',.68);
    slab(at(y-.46,-1.25),at(y-.2,.06),at(y+2,.36),at(y+1,-.74),'#46404233');
  }
  pad(46.8,-80.4,36.6,8.5,'#ac9180');
  for(const x of [48.2,51.2,53.8,56.8,70.4,73.4,76.5,79.5,82.4]){
    line([x,-78.8],[x,-73.1],'#ffeed5b9',1.14);
    line([x+.39,-73.2],[x+2.49,-73.2],'#443a2d84',1.47);
  }
  pad(51.6,-70,3.8,4.1,'#d4b087');pad(67,-69.4,7.4,9.3,'#b8967f');
  for(let j=0;j<15;j++)box(46.4+j*.87,-65.12+Math.sin(j*.34)*.83,.7,1.47,'#c7b597');
  for(let j=0;j<9;j++)box(73.5,-60.7+j*.74,1.4,.6,'#ccbaaa');
  for(const [x,y,k] of trees){
    box(x-.97,y-.99,2.11,2.14,'#45351752');
    for(let i=0;i<7;i++)box(x+noise(x+i)*3-1.4,y+noise(y+i)*3-1.4,k*.56,.34,'#54603461');
  }
}

export function paintSerenade(c,p,s,add,visible){
  if(!visible(54,-43,440))return;
  const {plant,park,bench,item,lanterns,dark,cream,stone,iron,gold}=furnishings(c,p,s,add,visible);
  const white=dark?'#a1998f':'#e9dfc8';
  boundaries(c,p,s,add,visible,serenadeWalls);
  for(const [i,[x,y,k,kind]] of trees.entries())plant(x,y,i+91,k,kind);
  for(const y of [-36.5,-39.6,-43.1,-46.5,-49,-53.8]){
    const [x]=at(y,-4.18);
    plant(x,y,147+Math.round(y),1.13,'palm');
    plant(x-1.45,y+.58,13-y,.91,'bush');
  }
  for(const [x,y] of [[46,-34],[51.65,-36],[52.9,-33.7],[70,-63.5],[75.1,-63],[56,-68.6],[51.8,-67.3],[60.2,-81.4],[67.7,-80.3]]){
    plant(x,y,Math.round(x*36),1.04,'pot');
  }
  for(const [x,y] of benches)bench(x,y);
  for(const [i,[x,y]] of cars.entries())park(x,y,0,i%2?1:-1,135+i,'car');
  for(const [i,y] of scooters.entries())park(38.62-(y+50)*.16,y,-1,-.18,i+100);
  lanterns(lamps);
  // Two partly open, slatted metal leaves. The nameboard spans the road
  // above head height. Its supports are entirely outside the travel lane.
  item(58.77,-33.49,(at,bar,box,k)=>{
    for(const dir of [-1,1]){
      const a=dir*3.06;
      box(a-.11,-.23,.22,.56,0,4.04,white,stone,cream);
      bar([a,-.24,3.02],[a-dir*.9,-.24,3.91],stone,.12);
      for(let i=0;i<8;i++)bar([a,0,.19+i*.178],[a-dir*.43,-1.26,.19+i*.178],cream,.12);
      for(const t of [0,1])bar([a-t*dir*.43,-1.26*t,.12],[a-t*dir*.43,-1.26*t,1.62],stone,.11);
    }
    box(-3.18,-.24,6.36,.57,3.83,4.02,cream,stone,white);
    const u=at(-2.52,0,5.45),v=at(2.52,0,5.45),w=at(2.52,0,4),a=at(-2.52,0,4);
    face(c,dark?'#94373d':'#b22734',u,v,w,a);
    bar([-2.56,0,5.47],[2.56,0,5.47],dark?'#fac578':'#d86551',.09);
    if(Math.abs(v[0]-u[0])>11){
      const [l,r]=v[0]>u[0]?[u,v]:[v,u];
      c.save();c.transform((r[0]-l[0])/122,(r[1]-l[1])/122,0,k/24,l[0],l[1]);
      c.textBaseline='middle';c.textAlign='center';c.fillStyle=dark?'#ffecc1':'#fff9eb';
      c.font='bold 21px Arial';c.fillText('SERENADE',61,12,115);
      c.font='bold 9px Arial';c.fillText('CO-OP. HOUSING SOCIETY',61,27,113);
      c.restore();
    }
  });
  // Watchman's booth, window bars, bell, notices and a small clip-on light.
  item(54.54,-34.93,(_,bar,box)=>{
    box(-1.17,-1.6,2.35,3.2,0,2.34,white,stone,cream);
    box(-1.29,-1.7,2.59,3.4,2.34,2.55,cream,stone,white);
    box(-.24,1.56,.76,.08,.88,1.95,iron,stone,cream);
    for(let i=0;i<4;i++)bar([-.18+i*.2,1.65,.92],[-.18+i*.2,1.65,1.93],stone,.046);
    box(1.16,-.89,.05,1.58,.95,1.88,iron,dark?'#b88a51':'#4c5655',stone);
    box(.7,1.6,.23,.1,1.1,1.48,iron,iron,white);
    box(.74,1.71,.14,.03,1.28,1.36,gold,iron,cream);
    box(-.99,1.59,.5,.06,1.21,1.8,'#e8d2a0',stone,white);
    for(let z=1.32;z<=1.68;z+=.14)bar([-.92,1.67,z],[-.59,1.67,z],z>1.5?'#a33632':iron,.047);
    box(-.23,1.61,.82,.11,2.17,2.29,dark?'#ffce7d':cream,stone,white);
  });
  // The little flat-roofed service building in the trees, behind Sumati.
  item(hut[0]+hut[2]/2,hut[1]+hut[3]/2,(_,bar,box)=>{
    box(-2.6,-2.7,5.2,5.4,0,3.12,white,stone,cream);
    box(-2.64,-2.75,5.28,5.51,2.23,2.69,'#ac554b','#8b493f','#c46850');
    box(-2.7,-2.78,5.4,5.56,3.12,3.28,cream,white,stone);
    box(-2.2,-2.29,4.4,4.58,3.28,3.31,'#8f806c',stone,'#9a9685');
    box(-2,2.67,1.34,.12,0,2.14,iron,stone,cream);
    for(let i=0;i<8;i++)bar([-1.87,2.8,.21+i*.24],[-.74,2.8,.21+i*.24],stone,.074);
    box(2.55,-1.34,.09,2.38,1.12,2.08,iron,iron,white);
    for(let i=0;i<8;i++)bar([2.66,-1.22+i*.29,1.17],[2.66,-1.22+i*.29,2.06],white,.055);
    for(const x of [-2.45,2.45])bar([x,-2.46,3.31],[x,2.46,3.31],white,.18);
    for(const x of [-2,0,2])bar([x,2.52,3.29],[x,2.52,4],iron,.075);
    for(const z of [3.66,4])bar([-2,2.52,z],[2,2.52,z],iron,.07);
  });
}
