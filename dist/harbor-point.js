import {iso,line,pix,poly,plane,noise} from './district-props.js';
import {sceneryOpacity} from './occlusion.js';

export const harborPiers=[[89.5,92.9,42.74],[105.3,108.7,42.74]];
const tower={x:108.4,y:34.2};
const pool={x:106.6,y:18.8,r:3.85};
export const harborPointLights=[
  {...tower,height:126,radius:13},
  {x:tower.x-.06,y:tower.y+1.19,height:25,radius:12},
  ...[-3.65,3.65].map(dx=>({x:pool.x+dx,y:pool.y-.79,height:16,radius:10}))
];

// Round landmarks use shallow collision strips. The gap in the pond is
// exactly the width of the timber footbridge, open from either end.
function roundFootprint(solids,{x,y},radius,passage=0){
  for(let i=0;i<7;i++){
    const a=passage+(radius-passage)*i/7,b=passage+(radius-passage)*(i+1)/7;
    const w=Math.sqrt(radius**2-((a+b)/2)**2);
    solids.push([x-w,y+a,x+w,y+b],[x-w,y-b,x+w,y-a]);
  }
}

export function dressHarborPoint({prop,row,seat,inspect,solids}){
  // A lane of cottages and a glass nursery, with a clear apron at each door.
  row('yardhouse',[[84,-16.9,3],[90.45,-16.95,1],[102,-16.9,2],[84.45,29.68,0]]);
  row('tree',[[83.06,-15.53,1],[89.48,-16.26,2],[94.82,-11.81,0],[106.84,-16.65,3],[112.39,-12.69,1]]);
  row('washing',[[83.65,-13.18,2],[90.29,-13.01,1]]);
  row('gardenBed',[[108.25,-16.77,0],[108.25,-14.70,2],[101.15,-12.55,1]]);
  row('planter',[[83.66,-11.81,0],[89.17,-11.63,3],[105.36,-11.7,2],[110.61,-11.87,0]]);
  prop('basket',106.34,-14.34,1);
  inspect('point-seeds',106.79,-12.91,'Read the seed packets','Sea pink, sea holly, sea lavender. The envelopes are cut from old tide tables.');

  // The open lawns frame a drinking fountain, a rose walk and a tea garden.
  row('tree',[[83.45,-4.47,0],[87.12,-3.89,4],[92.57,-4.16,2],[95.10,3.61,1],[83.76,5.75,3],
    [101.59,-4.17,3],[105.29,-4.45,1],[110.49,-4.77,2],[112.59,2.97,0],[101.55,6.53,2]]);
  row('gardenBed',[[84.06,2.92,0],[91.44,3.2,2],[102.84,-2.59,2],[109.2,-2.55,3],
    [102.82,3.04,1],[109.21,3.12,2]]);
  row('arch',[[105.06,5.96,1],[105.06,-3.63,2]]);
  row('iron',[[102.0,6.03],[103.41,6.03],[109.09,6.03],[110.48,6.03]]);
  prop('fountain',89,1);
  prop('drinkingTap',93.52,6.27);
  seat('point-fountain',85.55,-1.39,'On the windward side of the fountain, tiny drops of water catch on the tips of the grass.');
  seat('point-roses',109.82,-.68,'A little brass tag on the rose says that it came by sea as a single cutting.');
  inspect('point-spout',89,2.59,'Study the fountain','The fish on the fountain have shells for eyes. Each shell is a different shade of pink.');
  inspect('point-tap',93.52,6.96,'Try the drinking tap','The water is surprisingly cold. A hollow in the stone holds just enough for a sparrow.');

  row('tree',[[83.39,14.24,4],[89.96,14.05,2],[94.31,14.18,1],[84.04,21.96,0],[93.73,22.23,3],
    [101.49,14.54,2],[110.82,13.95,1],[112.84,21.93,4]]);
  prop('kiosk',85.32,14.24,1);
  row('cafeSet',[[85.49,17.23,0],[89.76,17.34,1],[92.65,17.22,0]]);
  row('planter',[[87.51,14.84,1],[91.25,14.71,2],[90.68,22.53,0],[101.21,22.87,2],[109.51,22.98,3]]);
  row('board',[[84.22,15.65,6],[111.7,17.56,5],[102.05,34.36,2]]);
  seat('point-tea',86.51,21.82,'A ring of sugar crystals marks the spot where someone left a glass of iced tea.');
  inspect('point-tea-menu',84.26,16.37,'Read the tea menu','The last line, in green chalk, offers iced lemon verbena by the jug.');
  roundFootprint(solids,pool,pool.r,.84);
  inspect('point-pool',pool.x,pool.y,'Watch the tide pool','A tiny crab backs into a crack between two blue stones. Only the tips of its claws are showing.');
  inspect('point-tides',111.72,18.32,'Read the tide board','At high tide the sea comes through a stone culvert beneath the promenade and fills the garden pool.');
  seat('point-reeds',104.58,22.95,'Each ripple turns the reflection of the footbridge into a little zigzag.');

  // The wharf has a clear walk along its lip and two public fishing piers.
  row('cargo',[[83.29,33.48,2],[89.85,30.04,0],[93.49,30.25,4],[92.28,35.24,3]]);
  row('netRack',[[84.52,35.38],[90.47,33.17]]);
  row('rescue',[[88.88,38.01],[104.58,38.03]]);
  row('quayPost',[[83.49,38.57],[86.38,38.57],[89.61,38.57],[92.68,38.57],[95.39,38.57],
    [100.65,38.57],[105.39,38.57],[108.42,38.57],[111.18,38.57],[113.59,38.57]]);
  row('boat',[[86.43,41.54,1],[109.73,40.84,0]]);
  prop('workboat',94.29,41.06);
  row('tree',[[101.69,30.01,1],[112.65,30.54,2]]);
  row('gardenBed',[[102.41,31.31,3],[110.16,31.38,0]]);
  roundFootprint(solids,tower,1.56);
  inspect('point-light',108.45,36.22,'Read the lighthouse plaque','The copper dome was once bright as a new penny. Beside the date, the keeper scratched a tiny sailing boat.');
  inspect('point-soundings',102.08,35.08,'Check the depth chart','A narrow blue channel threads its way through the sandbars. The pencil marks shift with every storm.');
  inspect('point-knots',91.55,34.15,'Examine the knots','Three neat loops are tied in waxed twine. One holds a small glass float the colour of a bottle.');
  seat('point-west-pier',90.37,40.79,'The planks are warm. Below your feet, water taps against the hollow hull of a skiff.');
  seat('point-east-pier',106.48,40.79,'You can see the lantern room reflected in the water between the boards.');

  row('lamp',[[88.72,-11.21],[95.23,-11.15],[100.71,-11.23],[111.8,-5.66],
    [84.59,7.49],[95.12,7.56],[100.86,7.55],[112.28,7.68],[86.27,13.26],
    [95.08,13.58],[100.84,13.52],[112.48,13.84],[84.12,24.21],[95.22,24.38],
    [100.77,24.16],[112.29,24.23],[95.22,29.25],[100.76,29.26],[89.85,40.32],
    [108.22,40.37],[112.65,38.06]]);
}

export function harborPointGround(c,x,y){
  if(x<82||x>=114||y< -18||y>=39||x>=96&&x<100)return;
  if(y>=-11&&y< -6||y>=8&&y<13||y>=25&&y<29)return;
  const east=x>=100,mid=east?107:89;
  if(y>=29&&!east)return;
  const walk=y< -11?y===-13||x%6===3:y<8?y===0||y===1:y<25?y===18||y===19:y>=37||y===34||y===35;
  if(walk||x===mid-1||x===mid){
    plane(c,x,y,1,1,0,noise(x,y,5)>.5?'#d3bd97':'#d8c39e');
    line(c,iso(x,y+.48),iso(x+1,y+.48),'#bca887');
    line(c,iso(x+.5,y+.48),iso(x+.5,y+1),'#b59f7d');
    line(c,iso(x,y),iso(x+1,y),'#ead5b0');
    return;
  }
  if(x<=82||x===95||x===100||x===113||[-12,-6,7,13,24,29,36].includes(y))return;
  plane(c,x,y,1,1,0,noise(x,y,7)>.49?'#92ad6d':'#98b275');
  for(let i=0;i<9;i++){
    const [u,v]=iso(x+.05+noise(x,y,i)*.9,y+.06+noise(x,y,i+11)*.88);
    pix(c,u,v,i%3?1:2,1,i%2?'#adbf77':'#829f63');
    if(i===1&&noise(x,y,31)>.72){
      pix(c,u,v-1,1,2,'#618253');pix(c,u-1,v-2,2,1,noise(x,y,32)>.5?'#fff0af':'#f7c1bd');
    }
  }
}

function oval(g,x,y,rx,ry,col){
  for(let row=-ry;row<=ry;row++){
    const span=Math.round(rx*Math.sqrt(1-(row/(ry+.28))**2));
    pix(g,x-span,y+row,2*span+1,1,col);
  }
}

const pondTiles=new Map();
function pondTile(season){
  if(pondTiles.has(season))return pondTiles.get(season);
  const tile=document.createElement('canvas');tile.width=222;tile.height=150;
  const c=tile.getContext('2d');c.translate(111,81);
  const snow=season==='winter',leaf=season==='autumn'?'#cb802e':snow?'#dbe2dc':'#a6b44f';
  for(const [r,col] of [[95,'#515c555e'],[92,'#777c60'],[90,'#d1b988'],[86,'#68594b'],
    [84,'#7b977a'],[81,'#91c5a2'],[78,'#5eada3'],[70,'#459598'],[59,'#39848e']]){
    oval(c,0,r>84?1:0,r,Math.round(r/2),col);
  }
  for(let i=0;i<170;i++){
    const a=i*2.4,r=Math.sqrt(noise(i,17))*73;
    const x=Math.cos(a)*r,y=Math.sin(a)*r*.5;
    pix(c,x,y,1+noise(i,22)*8,1,i%3===1?'#8cc4b967':'#21698457');
  }
  // Granite coping, bunches of marsh grass, and a few clusters of sea thrift.
  for(let i=0;i<69;i++){
    const theta=i*Math.PI*2/69,x=Math.cos(theta)*88,y=Math.sin(theta)*44;
    const r=3+Math.floor(noise(i,7)*4);
    oval(c,x,y,r,3,'#55635c');oval(c,x,y-1,r,2,i%3?'#9e9b79':'#a9a688');
    pix(c,x-r+1,y-3,r,1,snow?'#ecfaf9':'#d7cc9d');
    if(noise(i,8)<.61||Math.abs((x/16+y/8)/2)<1.14)continue;
    for(let j=0;j<14;j++){
      const u=x+noise(j,i)*14-7,v=y+noise(j,i,1)*6-3,z=3+noise(j,i,2)*10;
      line(c,[u,v],[u+(j%5)-2,v-z],j%3?'#56744d':'#859446');
      pix(c,u+(j%5)-2,v-z,2,3,j%6?leaf:'#efaeab');
    }
  }
  for(const [u,v] of [[-51,7],[-14,-26],[18,-15],[56,6],[16,30],[-27,17]]){
    for(let i=0;i<5;i++){
      const x=u+noise(u,i)*17-8,y=v+noise(v,i)*9-4;
      oval(c,x,y,5,2,'#28665f');oval(c,x,y-1,4,2,'#68934e');pix(c,x-2,y-3,4,1,leaf);
      if(i===3){pix(c,x-2,y-5,5,3,'#e59194');pix(c,x-1,y-6,3,3,'#ffe2c1');}
    }
  }
  // Wide oak planks are laid across the same strip left open in collision.
  plane(c,-4.42,-.69,8.9,1.6,-3,'#264c4f99');
  plane(c,-4.47,-.85,8.94,1.7,0,'#6d4e3e');
  for(let i=0;i<36;i++){
    const x=-4.5+i*.25;
    plane(c,x,-.86,.22,1.71,1,['#b28b5f','#c89d69','#c59662','#d3ab79'][i%4]);
    line(c,iso(x,-.8,1),iso(x,.8,1),'#e2bf87');
    for(const y of [-.74,.74])pix(c,...iso(x+.12,y,1),1,1,'#735d49');
  }
  for(const y of [-.84,.84]){
    for(let i=0;i<7;i++){
      const x=(i-3)*1.22,[u,v]=iso(x,y);
      pix(c,u-2,v-8,5,11,'#644a38');pix(c,u-1,v-8,2,10,'#b98753');
      pix(c,u-2,v-9,5,2,'#e3c28e');
      if(i<6)line(c,iso(x,y,5),iso(x+1.22,y,5),'#806143');
    }
  }
  for(const x of [-3.65,3.65]){
    const [u,v]=iso(x,-.79);
    pix(c,u-1,v-17,3,10,'#354e4b');pix(c,u-3,v-19,7,7,'#3f594c');
    pix(c,u-2,v-18,5,5,'#f0d294');pix(c,u-4,v-20,9,2,'#2c534b');
    pix(c,u-2,v-21,5,1,'#4f8677');
  }
  pondTiles.set(season,tile);
  return tile;
}

function poolLayer(project,state){
  const [x,y]=project(pool.x,pool.y);
  return {depth:pool.x+pool.y-5.9,draw(g){
    const t=state.reduced?0:state.t||0;
    g.drawImage(pondTile(state.season),Math.round(x)-111,Math.round(y)-81);
    for(let i=0;i<42;i++){
      const a=i*2.4,r=19+noise(i,1)*49;
      const u=Math.cos(a)*r,v=Math.sin(a)*r*.5;
      if(Math.abs(u*.5-v)<22)continue;
      const bright=Math.sin(t*1.4+i);
      if(bright>.13)pix(g,x+u+bright*3,y+v,1+7*bright,1,'#c4ead0bd');
    }
  }};
}

const ivory=['#b49875','#f8e7bb','#fff2cb','#f3dfb4','#d7be9a','#aba190','#727d72'];
const vermilion=['#783f36','#d76a49','#f3885b','#d46846','#ac4737','#8f3f36','#693831'];
const slate=['#3f4f4c','#8f9f93','#b9bba3','#929f90','#75837a','#63716b','#445355'];
const copper=['#293e42','#559983','#89b7a0','#519482','#37796f','#305d5c','#284649'];
function shade(x,r){
  const u=x/r;
  return u<-.94?0:u<-.68?1:u<-.36?2:u<.23?3:u<.62?4:u<.9?5:6;
}

function windowPane(g,x,y){
  pix(g,x-5,y-1,11,16,'#725044');pix(g,x-4,y-3,9,4,'#806044');
  pix(g,x-2,y-4,5,2,'#c69a61');pix(g,x-4,y,9,13,'#d69a5c');
  pix(g,x-3,y,7,12,'#2b4e54');pix(g,x-3,y,6,5,'#507f83');
  pix(g,x-3,y,3,3,'#b0d2bb');pix(g,x,y-1,1,13,'#886647');
  pix(g,x-3,y+5,7,1,'#d4b16d');pix(g,x-6,y+12,13,3,'#694838');pix(g,x-6,y+12,13,1,'#f4cd89');
}

let beacon;
function lighthouseTile(){
  if(beacon)return beacon;
  beacon=document.createElement('canvas');beacon.width=146;beacon.height=204;
  const c=beacon.getContext('2d');c.translate(69,177);
  oval(c,6,6,41,16,'#3a403f52');
  oval(c,0,1,36,17,'#5b5650');oval(c,0,-1,36,17,'#ad9c82');
  oval(c,0,-2,34,16,'#6e7064');oval(c,0,-4,34,16,'#ceba91');
  // Each course follows the same taper and elliptical curvature, including
  // the two broad red bands and the smaller raised bands of dressed stone.
  for(let z=2;z<107;z++){
    const r=30-Math.floor(z*.126)+(z<10?2:0);
    const red=z>=30&&z<=47||z>=72&&z<=89;
    const colors=z<10?slate:red?vermilion:ivory;
    for(let x=-r;x<=r;x++){
      const y=Math.round(Math.sqrt(r*r-x*x)*.45)-z;
      const stone=Math.floor(z/5),edge=shade(x,r);
      pix(c,x,y,1,2,colors[edge]);
      if(z%5===0||(x+47+stone%2*6)%11===0)pix(c,x,y,1,1,'#573f352f');
      if(z%5===4&&noise(x,stone)>.36)pix(c,x,y,1,1,'#ffefb847');
      if(noise(x,z,17)>.936)pix(c,x,y,1,1,'#4b453e41');
    }
  }
  for(const z of [9,11,29,48,71,90,99]){
    const r=31-Math.floor(z*.126);
    for(let x=-r;x<=r;x++){
      const y=Math.round(Math.sqrt(r*r-x*x)*.45)-z;
      pix(c,x,y,1,2,'#493c3866');pix(c,x,y-1,1,1,ivory[shade(x,r)]);
    }
  }
  for(const [x,y] of [[9,-93],[-7,-59],[16,-17]])windowPane(c,x,y);
  // A copper drainpipe runs down the shaded wall.
  for(let z=0;z<96;z++){
    const x=24-Math.round(z*.109);
    pix(c,x,4-z,4,1,'#55463d');pix(c,x,4-z,2,1,'#b17848');
    if(z%15===1)pix(c,x-1,4-z,6,2,'#505650');
  }
  // Arched keeper's door and half-round stone steps.
  for(const [x,y,r,col] of [[-9,-11,12,'#654739'],[-9,-11,10,'#e4b66b'],[-9,-11,8,'#295653']]){
    oval(c,x,y,r,r,col);pix(c,x-r,y,2*r+1,24,col);
  }
  for(let i=0;i<5;i++)pix(c,-16+i*3,-6,2,19,i%2?'#46695f':'#448277');
  pix(c,-16,-10,15,2,'#c6925e');pix(c,-9,-18,1,8,'#d2ae73');
  pix(c,-14,-15,4,4,'#86b0a2');pix(c,-7,-16,3,5,'#d8d7a3');
  pix(c,-14,1,3,3,'#e7ae4e');
  pix(c,4,-2,8,6,'#573922');pix(c,5,-1,6,4,'#c08e49');pix(c,6,0,4,1,'#ffdf98');
  for(let k=0;k<3;k++){
    pix(c,-20-k,10+k*3,21+2*k,4,'#735e49');pix(c,-20-k,10+k*3,21+2*k,2,'#ded2af');
  }
  for(const x of [-25,4]){
    pix(c,x-2,-12,6,8,'#395552');pix(c,x-1,-11,4,5,'#ffe1a3');pix(c,x-3,-14,8,3,'#406965');
  }
  // A cantilevered gallery with a copper safety rail.
  for(const x of [-17,-9,0,9,17]){
    const y=Math.round(Math.sqrt(289-x*x)*.5)-95;
    line(c,[x,y],[x*1.53,y-13],'#5a564a');line(c,[x+1,y],[x*1.53+1,y-13],'#96754c');
  }
  for(const [y,r,col] of [[-104,25,'#494738'],[-106,27,'#be8052'],[-107,28,'#334b50'],[-109,28,'#859087'],[-110,26,'#3b5855']]){
    oval(c,0,y,r,Math.round(r*.42),col);
  }
  for(let y=-139;y<=-109;y++){
    pix(c,-16,y,33,1,y>=-116?'#3b5b55':'#324e59');
    pix(c,-14,y,8,1,y>=-116?'#689884':'#629397');
  }
  for(const x of [-14,-6,2,10]){
    pix(c,x,-136,6,17,'#d99944');pix(c,x,-135,4,13,'#ffd578');
    line(c,[x,-127],[x+4,-132],'#ffefb7');
  }
  for(const y of [-139,-120,-116])pix(c,-17,y,35,2,'#304341');
  for(let x=-27;x<=27;x++){
    const y=-108+Math.round(Math.sqrt(729-x*x)*.41);
    if(x%6===0||Math.abs(x)===27)pix(c,x,y-13,2,13,'#2d4641');
    pix(c,x,y-12,1,1,'#e1ad58');pix(c,x,y-11,1,1,'#5e4934');pix(c,x,y-6,1,1,'#364d4b');
  }
  oval(c,0,-139,21,5,'#273d40');
  for(let z=0;z<17;z++){
    const r=Math.round(Math.sqrt(1-(z/17)**2)*19);
    for(let x=-r;x<=r;x++)pix(c,x,-140-z,1,1,copper[shade(x,r)]);
    for(const a of [-.74,-.28,.26,.76])pix(c,a*r,-140-z,1,1,'#163f41a5');
  }
  pix(c,-21,-141,43,2,'#267064');pix(c,-20,-141,40,1,'#ccaf68');
  pix(c,-1,-172,3,18,'#745036');pix(c,-1,-172,1,17,'#fdc36e');
  oval(c,0,-157,4,3,'#a96432');pix(c,-2,-159,3,2,'#ffe097');
  return beacon;
}

function towerLayer(project,state){
  const [x,y]=project(tower.x,tower.y),depth=tower.x+tower.y;
  return {depth,draw(g){
    const u=Math.round(x),v=Math.round(y),image=lighthouseTile();
    const p=state.player,t=state.reduced?1.8:state.t||0;
    const angle=t*.6+.2,night=state.time<6||state.time>18.5;
    g.save();
    if(p&&depth>p.x+p.y+.03){
      const head=project(p.x,p.y,state.riding?38:32);
      g.globalAlpha*=sceneryOpacity(image,head[0]-u+69,head[1]-v+177);
    }
    g.translate(u,v);
    function beam(){
      g.save();g.translate(0,-126);g.scale(1,.47);g.rotate(angle);
      const glow=g.createLinearGradient(0,0,243,0);
      glow.addColorStop(0,'#fff8b8d1');glow.addColorStop(.47,'#ffda804a');glow.addColorStop(1,'#ffcc7500');
      g.fillStyle=glow;g.beginPath();g.moveTo(0,-6);g.lineTo(243,-39);g.lineTo(243,39);g.lineTo(0,6);g.fill();g.restore();
    }
    if(night&&Math.sin(angle)<0)beam();
    g.drawImage(image,-69,-177);
    if(night){
      for(const [a,b] of [[9,-93],[-7,-59],[16,-17]])for(const dx of [-3,1]){
        pix(g,a+dx,b,3,5,'#ffed98');pix(g,a+dx,b+6,3,5,'#ffc369');
      }
      if(Math.sin(angle)>=0)beam();
    }
    const lens=Math.round(Math.cos(angle)*11);
    pix(g,lens-2,-134,5,13,'#fff2aa');pix(g,lens-1,-132,3,8,'#fffee3');
    for(let j=0;j<22;j++){
      const k=Math.round(Math.sin(j*.31-t*3)*j*.11);
      pix(g,2+j,-171+k,1,Math.ceil(9-j*.37),j<6?'#f6d692':'#c54637');
      pix(g,2+j,-171+k,1,1,'#fd9272');
    }
    g.restore();
  }};
}

export function harborPointLayers(project,state){
  const layers=[];
  const near=(p,extent)=>{
    const [u,v]=iso(p.x,p.y),view=state.view;
    return !view||u>=view.left-extent&&u<=view.right+extent&&v>=view.top-extent&&v<=view.bottom+extent;
  };
  if(near(pool,115))layers.push(poolLayer(project,state));
  if(near(tower,255))layers.push(towerLayer(project,state));
  return layers;
}
