// Keep the hospital service road passable from the bend at Ashtagandh
// to the cabins. The dry ground to the north stays open behind the trees.
import {compound,fixtures,hardscape,noise} from './baner-neighbour-details.js';

const vessels=[[239,-194.5],[242,-194.5],[245,-194.5]];
const shrubs=[];
for(let j=0;j<106;j++){
  const x=223+noise(j+93)*39.6,y=-237+noise(j+99)*34;
  if(Math.abs(x-230+(y+215)*.64)<3||Math.abs(y+214)<1.7)continue;
  shrubs.push([x,y,.47+noise(j+9)*.68,j%7?'scrub':'bush']);
}
const grounds={
  seed:213,
  walls:[
    [[220,-238.7],[243,-239.5],'stoneMesh'],[[248,-239.8],[264,-240.6],'mesh'],
    [[264,-240.6],[264,-201],'divider'],[[264,-201],[264,-178],'mesh'],
    [[264,-178],[267,-166.6],'divider'],[[267,-166.6],[268,-146.8],'rail'],
    [[268,-140],[268,-129.9],'divider'],[[268,-129.9],[249.9,-129.1],'rail'],
    [[244.8,-128.9],[232.5,-128.6],'stoneMesh'],
    [[229.6,-196.8],[229.6,-186],'rail'],[[229.6,-186],[229.6,-181.2],'planter'],
    [[229.6,-196.8],[251,-197.9],'divider'],[[251,-197.9],[262,-198.4],'mesh'],
    [[230.9,-174.8],[230.9,-162.7],'planter'],[[241,-179.8],[252,-179.8],'rail'],
    [[234.5,-190.6],[247,-190.6],'mesh'],[[249.8,-185.7],[249.8,-193.1],'rail']
  ],
  cars:[
    [233.5,-170.5,0,1,21,'car'],[236.4,-170.5,0,1,44,'car'],
    [245,-171.5,0,-1,23,'car'],[247.85,-171.5,0,-1,59,'car'],
    [253.5,-171.5,0,-1,27,'car'],[258.9,-171.5,0,1,2,'car'],
    [258,-182.6,0,1,7],[259.4,-182.6,0,1,14],[260.8,-182.6,0,1,27],
    [252.2,-131.3,.98,-.06,9],[256.1,-131.5,.98,-.06,12]
  ],
  seats:[[232.6,-161.8],[254,-178.7]],
  lamps:[[229.7,-132],[228.5,-152],[229,-177.6],[249,-174.8],[262,-180.8],[247.8,-129.1],[265.7,-153.4]],
  trees:[
    [229.2,-141.7,1.23,'palm'],[228.8,-155.7,1.37],[231.4,-163.4,1.32,'palm'],
    [234.2,-130.1,1.08],[241.3,-129.8,1.51,'blossom'],[262,-132.1,1.42],
    [266.8,-140.9,1.56],[267.5,-157.2,1.64,'palm'],[263.7,-166.8,1.29],
    [262,-177.9,1.38,'palm'],[257,-178.6,1.28],[241.2,-177.9,1.44],
    [231,-188.4,1.64,'palm'],[263.2,-196.7,1.16,'palm'],[252,-197.2,1.23],
    [227.6,-198,1.24,'sparse'],[235,-202.5,1.45,'blossom'],[246.3,-201.4,1.26],
    [253.5,-217.7,1.22,'sparse'],[238,-229.3,1.15,'sparse'],[227.8,-216.9,1.16,'sparse'],
    ...shrubs
  ],
  solids:vessels.map(([x,y])=>[x-1.02,y-1.02,2.04,2.04])
};
for(let j=0;j<13;j++){
  const x=224+j*3.2;
  grounds.trees.push([x,-241+noise(77+j)*3,1.15+noise(j+8)*.44,j%4?'tree':'blossom']);
  grounds.trees.push([265+noise(j+18)*2,-235+j*5.1,1.08+noise(j+38)*.55,j%5?'tree':'palm']);
}
export const naiduWalls=grounds.walls,naiduFixtures=fixtures(grounds);

export function naiduGround(view,brush){
  if(view.left>270||view.right<221||view.top> -126||view.bottom< -245)return;
  const {line,slab}=brush,{box,pad}=hardscape(brush);
  slab([221,-239],[265,-242],[264,-199],[223,-197],'#9e795780');
  for(const [x,y,k] of shrubs){
    box(x-.54,y-.72,1.31*k,1.28*k,'#60472560');
    for(let i=0;i<4;i++)box(x+noise(i+y)*2-1,y+noise(i+x)*2-1,.24+noise(i+x),.22,i%2?'#eed9b56c':'#79523d70');
  }
  for(const [a,b] of [[[245.5,-240],[231,-215]],[[231,-215],[222,-199]],[[222,-214],[261,-212]]]){
    line(a,b,'#7358394f',9);line(a,b,'#d6ba8985',5);
  }
  pad(227.8,-197.3,36.6,31.6,'#a59580',2.46);
  box(228,-178,36,4.5,'#796f67');box(226.5,-178,3.7,13.6,'#807571');
  pad(231.1,-173.9,31.5,6.2,'#938778',2.7);
  for(let j=0;j<12;j++){
    const x=232.1+j*2.8;
    box(x,-173.9,.14,5.58,'#f7e6c1');
    if(j<11)box(x+.39,-168.62,2.12,.25,j%2?'#fff2d3':'#51493e');
  }
  slab([225.8,-162],[235.4,-162],[236.9,-133],[226.3,-131],'#92897f99');
  pad(226.4,-148.85,10.1,4.76,'#c0ac91',.87);
  pad(236.5,-133.1,28.6,4.6,'#b87e67');
  for(let j=0;j<6;j++)box(226.6,-148.47+j*.71,2.17,.32,'#f3eacc');
  for(let j=0;j<18;j++)box(226.6,-146.1-j*.92,.38,.84,j%2?'#564f48':'#f1c150');
  for(const [x,y] of vessels)box(x-1.33,y-1.33,2.66,2.66,'#7e7772');
}

export function paintNaidu(c,p,s,add,visible){
  if(!visible(245,-185,625))return;
  const {item,iron,stone,cream,dark}=compound(c,p,s,add,visible,grounds);
  // Banded utility tanks, a pipe manifold and valve tags behind the building.
  for(const [x,y] of vessels)item(x,y,(at,bar,box,k)=>{
    box(-1,-1,2,2,0,.33,stone,iron,cream);
    for(const dx of [-.74,.74])bar([dx,0,0],[dx,0,1.2],iron,.17);
    const [u,l]=at(0,0,.92),v=at(0,0,4.17)[1];
    c.fillStyle=dark?'#6c7c83':'#c6d4d6';c.fillRect(u-k,v,2*k,l-v);
    c.fillStyle='#22253738';c.fillRect(u+.38*k,v,.63*k,l-v);
    for(const z of [.92,1.4,3.8,4.17]){
      c.beginPath();c.ellipse(u,at(0,0,z)[1],k,.26*k,0,0,Math.PI*2);
      if(z===4.17){c.fillStyle=cream;c.fill();}
      c.strokeStyle=iron;c.lineWidth=Math.max(.67,k*.047);c.stroke();
    }
    box(-.22,-.22,.44,.44,4.24,4.61,cream,stone,iron);
    bar([0,-1.23,.4],[0,-1.23,3.8],'#347678',.17);
    bar([0,-1.24,3.8],[0,0,3.8],stone,.13);
    bar([-.25,-1.24,1.6],[.25,-1.24,1.6],'#b64930',.11);
  });
}
