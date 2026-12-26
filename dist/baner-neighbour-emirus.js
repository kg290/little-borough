// Emirus looks out on two very different streets. The north drive serves
// the apartments, and the public skating stadium sits across its west loop.
// Adapted to the current footprints and the playable service route.
import {boundaries} from './baner-west.js';
import {furnishings,hardscape,noise,rect} from './baner-neighbour-details.js';
import {glow} from './baner-canvas.js';

const pools=[[-65.3,-170.6,18.6,6.6],[-44.3,-167.1,3.6,4.5]];
const steps=[-170.2,-162.6,-155,-147.4,-139.8];
const rails=[
  [[-146,-176],[-121,-176]],[[-121,-176],[-121,-158.2]],
  [[-121,-152.8],[-121,-135]],[[-121,-135],[-132,-135]],
  [[-135,-135],[-146,-135]],[[-146,-135],[-146,-151.9]],
  [[-146,-158.4],[-146,-176]]
];
const edges=[
  [[-153.4,-181.2],[-128,-181],'cream'],[[-121,-181],[-111.4,-180.8],'planter'],
  [[-153.4,-181.2],[-155,-158.3],'cream'],[[-155,-152.3],[-155,-131],'cream'],
  [[-155,-131],[-136.6,-131.4],'cream'],[[-131,-131.4],[-116.6,-131.6],'cream'],
  [[-111.2,-174],[-113.9,-158.6],'planter'],[[-114.8,-151.4],[-116.6,-131.6],'planter'],
  [[-80,-179.1],[-75.4,-179.1],'planter'],[[-67,-179.1],[-56.2,-179.1],'rail'],
  [[-50,-179],[-43.1,-179],'rail'],[[-35.7,-179],[-24.9,-178.7],'planter'],
  [[-75,-162.5],[-69,-162.5],'planter'],[[-44.7,-161],[-36,-161],'planter'],
  [[-79,-124.1],[-71,-124.1],'planter'],[[-64.2,-124.1],[-45.5,-124.1],'planter'],
  [[-41,-124.1],[-34,-124.1],'planter'],[[-35,-133.5],[-35,-125.1],'rail'],
  [[-101,-154],[-101.8,-144],'planter']
];
const seats=[[-71.6,-134.7],[-71.6,-137.8],[-72,-166],[-39,-136.4],[-41,-173.2],[-62.3,-173.3]];
const trees=[[-151,-177.4],[-137.2,-179],[-117.8,-177.3],[-117.4,-165.1],[-118.5,-146.1],[-117.4,-142.4],
  [-117.8,-134],[-126.1,-133],[-152,-134],[-72.6,-128.8],[-42,-128.7],[-38.6,-131.3],[-80.7,-132.1],
  [-79,-159.8],[-82,-176.1],[-98.8,-160.8],[-102,-139.2],[-34.8,-168.2]];
const lights=[[-118,-172],[-118.6,-152.6],[-118.8,-136.3],[-148,-148],[-148,-165],
  [-42.4,-178.2],[-67,-178.2],[-69.8,-166.8],[-38.1,-165],[-67.2,-135],[-54.8,-126],[-45.3,-133.5]];
const parking=[[-151.3,-123.3,1,.02,101,'car'],[-151.2,-119.5,1,.03,108,'car'],[-44,-174.4,0,-1,86,'car'],
  [-76.5,-172,-1,.03,41,'car'],[-76.6,-169.2,-1,.06,45,'car']];
for(let i=0;i<6;i++)parking.push([-116.4-i*.08,-150+i*1.3,-.91,-.32,460+i,'parked']);
export const emirusWalls=[...edges,...rails.map(([a,b])=>[a,b,'safety'])];
export const emirusFixtures=[...pools.map(rect),rect([-55.2,-179.4,4.6,3.2]),
  ...steps.map(y=>rect([-153,y-3.64,4.9,7.28])),
  ...seats.map(([x,y])=>rect([x-1.39,y-.34,2.78,.68])),
  ...parking.map(([x,y,dx,dy,,kind])=>{
    const r=kind==='car'?2.05:.96,d=kind==='car'?.83:.34;
    const w=Math.abs(dx)*r+Math.abs(dy)*d,h=Math.abs(dy)*r+Math.abs(dx)*d;
    return rect([x-w,y-h,w*2,h*2]);
  })];

export function emirusGround(view,brush){
  if(view.left> -24||view.right< -156||view.top> -112||view.bottom< -182)return;
  const {box,pad,border}=hardscape(brush);
  const {line}=brush;
  if(view.left< -110){
    pad(-154,-180,36.6,47.8,'#b7987f',1.8);
    box(-153,-174,6,38.3,'#67594d');
    box(-146.8,-176.8,26.6,42.6,'#584f45');
    box(-146.5,-176.5,26,42,'#cec8b7');
    // Saw cuts and the yellow tyre stop sit under the safety rail.
    for(let i=0;i<6;i++)for(let j=0;j<10;j++){
      box(-146+i*25/6,-176+j*4.1,4.14,4.06,(i*3+j)%5?'#b4b2aa':'#bcbab2');
    }
    border(-146,-176,25,41,'#e2bb48',.26);
    border(-145,-175,23,39,'#f4ebdb',.13);
    box(-145,-155.58,23,.16,'#f8ecd9');
    for(const y of [-175,-136]){
      const a=y< -160?1:-1;
      const at=t=>[-133.5+5*Math.cos(t),y+a*5*Math.sin(t)];
      for(let i=0;i<20;i++)line(at(i*Math.PI/20),at((i+1)*Math.PI/20),'#fdf4dc',1.12);
    }
    for(let j=0;j<12;j++)line([-153,-174+j*3.1],[-147.9,-174+j*3.1],'#564a3c53',.8);
    pad(-118.7,-151,3.7,9.1,'#9a8e7f');
    for(let i=0;i<7;i++)box(-118.2,-150.8+i*1.35,3.1,.13,'#fbe4b3');
    pad(-154.6,-125.3,8.2,8.9,'#a89580');
  }
  if(view.right< -105)return;
  pad(-80.2,-179.8,47.1,18.8,'#bca893',1.6);
  pad(-69.7,-172.5,31,12.2,'#b7a185');
  for(const [x,y,w,d] of pools){
    box(x-.36,y-.36,w+.72,d+.72,'#f3ead4');
    box(x,y,w,d,'#1b6577');box(x+.28,y+.28,w-.56,d-.56,'#389aa1');
    for(let j=0;j<Math.round(w*d);j++){
      const u=x+.55+noise(j+110)*(w-1.8),v=y+.4+noise(j+207)*(d-.8);
      box(u,v,.34+noise(j+18)*.53,.14,j%4?'#82d5d28c':'#07526257');
    }
    for(let j=0;j<5;j++)box(x+.32+j*.28,y+1.1,.23,d-2.2,'#aee3dc89');
  }
  // Two circular pick-up points sit astride a small security cabin.
  for(const x of [-71,-39.4]){
    for(const [r,col] of [[3.6,'#75665b'],[3.24,'#aa856d'],[2.72,'#dac5a5'],[1.4,'#856a56'],[1.2,'#c7b999']]){
      for(let i=0;i<24;i++){
        const edge=n=>[x+r*Math.cos(n*Math.PI/12),-176+r*Math.sin(n*Math.PI/12)];
        brush.slab([x,-176],edge(i),edge(i+.5),edge(i+1),col);
      }
    }
  }
  for(const q of [-70,-41])for(let j=0;j<4;j++)box(q+j*.5,-179.9,.31,1.4,'#fff4dd');
  pad(-79.9,-141.1,45.1,16.9,'#b9aa90',1.7);
  box(-67.2,-139.4,21.4,12.25,'#779352');
  for(let i=0;i<7;i++)box(-66.8+i*2.95,-139.1,1.49,11.7,'#93a35a80');
  border(-67.3,-139.54,21.7,12.55,'#e1d5b0',.4);
  box(-44.1,-140.4,7.6,11.4,'#7b9254');
  for(let i=0;i<12;i++)box(-44+i*.59,-139.8,.49,1.15,'#ceb58c');
  if(view.bottom< -124.2||view.right< -79)return;
  // The private access lane ends at Vrundavan Mafatlal. Keep the east
  // apron distinct from that road and pick up the two garden openings.
  brush.path([-79,-124.2],[-51.7,-124.2],[-51.7,-121.26],[-79,-121.62],3,27,'#c6ad95');
  line([-79,-121.62],[-51.7,-121.26],'#f3dfb9',1.5);
  brush.path([-69.2,-117.42],[-58.4,-117.28],[-58.4,-115.2],[-69.2,-116.19],2,10,'#bc9983');
  pad(-51.7,-124.2,26.8,10.5,'#9c9388',1.6);
  pad(-51.7,-124.2,26.8,2.9,'#b8a38e');
  for(const x of [-67.5,-44.8]){
    box(x,-125.85,3.2,4.08,'#b4896f');
    for(let j=0;j<8;j++)box(x+.12+j*.38,-122.3,.29,.46,'#dab053');
    for(const end of [x,x+3.12])box(end,-125.85,.1,4.08,'#e6d2b6');
  }
  for(let j=0;j<7;j++)box(-67.5,-121.16+j*.53,3.2,.29,'#ece2cbd9');
  const colors=['#477d7b','#bd4e37','#dab053','#79984f'];
  for(let j=0;j<8;j++)box(-66+j*.53,-116.88,.47,.56,colors[j%4]);
  // Short two-wheeler bays and a drain along the service shutters.
  for(let j=0;j<7;j++)box(-38+j*1.27,-116.5,.09,2.74,'#fff0d2ac');
  box(-38,-113.95,7.7,.13,'#f6dfb8');
  box(-25.78,-123.9,.41,9.9,'#655d56');
  for(let i=0;i<26;i++)box(-25.76,-123.8+i*.38,.36,.13,'#9a9186');
}

export function paintEmirusGrounds(c,p,s,add,visible){
  if(!visible(-89,-153,710))return;
  const {item,bench,lanterns,plant,park,street,depth,iron,stone,wood,gold,cream,dark}=furnishings(c,p,s,add,visible);
  const yellow=dark?'#bf8735':'#f4ba26',silver=dark?'#727e8a':'#dee2d9';
  boundaries(c,p,s,add,visible,edges);
  lanterns(lights);
  for(const [i,[x,y]] of trees.entries())plant(x,y,216+i,.82+noise(i+55)*.45,i%4?'tree':'blossom');
  for(const [x,y] of seats)bench(x,y);
  for(const car of parking)park(...car);
  for(const x of [-71.3,-63.91,-45.78,-40.69]){
    item(x,-124.1,(_,bar,box)=>{
      box(-.3,-.31,.6,.62,0,1.46,wood,iron,stone);
      for(const y of [-.33,.33])for(const z of [.36,.75,1.14]){
        bar([-.3,y,z],[.3,y,z],stone,.04);
      }
      box(-.35,-.36,.7,.72,1.46,1.55,cream,iron,cream);
      box(-.18,-.18,.36,.36,1.55,1.86,dark?'#ffce72':cream,gold,iron);
      box(-.23,-.23,.46,.46,1.86,1.93,iron,iron,stone);
    });
    add.light?.(x,-124.1,1.72,'#ffd089',.48);
  }
  for(const [x,y] of [[-68.3,-116.7],[-59.8,-115.75],[-26.6,-115.2],[-26.6,-117.6]]){
    plant(x,y,183+Math.trunc(x+y),.75,'pot');
  }
  for(let j=0;j<12;j++){
    plant(-64+j*1.52,-125.49,38+j,.81,'bush');
    plant(-66.4+j*1.88,-162.1,189+j,.76,j%3?'pot':'palm');
  }
  for(let j=0;j<5;j++){
    plant(-78,-137+j*1.92,96+j,.82,'palm');
    plant(-38,-172+j*2.25,549+j,.84,'pot');
  }
  // The gates open onto the two distinct drop circles.
  for(const x of [-66.6,-43,-34.9,-75.5])item(x,-179,(_,bar,box)=>{
    box(-.35,-.31,.7,.62,0,2.54,wood,iron,stone);
    for(let j=0;j<8;j++)bar([-.34,-.32,.34+j*.28],[.34,-.32,.34+j*.28],stone,.03);
    box(-.42,-.4,.84,.8,2.54,2.69,cream,iron,cream);
    box(-.17,-.17,.34,.34,2.69,3,dark?'#ffd589':cream,gold,iron);
  });
  item(-52.9,-177.8,(at,bar,box,k)=>{
    box(-2.3,-1.6,4.6,3.2,0,.89,stone,iron,cream);
    box(-2.19,-1.48,4.38,2.96,.89,2.53,dark?'#dea96a':'#508396',dark?'#8d6744':'#344654',silver);
    for(const dx of [-2.22,0,2.22])for(const dy of [-1.49,1.49])bar([dx,dy,.9],[dx,dy,2.54],iron,.1);
    box(-2.62,-1.94,5.24,3.88,2.47,2.85,wood,iron,cream);
    if(k>2)for(const side of [-1,1]){
      const [u,v]=at(0,side*1.96,2.69);
      c.font='bold '+Math.round(k*.38)+'px Arial';c.fillStyle='#ffdf89';
      c.textBaseline='middle';c.textAlign='center';c.fillText('EMIRUS',u,v,3.52*k);
    }
  });
  // Stainless pool ladders and the reflections of the underwater lights.
  for(const [x,y,w,d] of pools){
    item(x+1.25,y+d,(_,bar)=>{
      for(const offset of [-.37,.37]){
        bar([offset,.41,0],[offset,.41,.75],silver);
        bar([offset,.41,.75],[offset,-.18,.75],silver);
        bar([offset,-.18,.75],[offset,-.18,0],silver);
      }
      for(const z of [.18,.42])bar([-.37,-.19,z],[.37,-.19,z],silver);
    });
    for(let j=1;j<w-.8;j+=3.2)item(x+j,y+d*.62,(at,bar,box,k)=>{
      const [u,v]=at(0,0);
      if(dark){
        c.save();c.globalCompositeOperation='screen';c.scale(1,.51);
        glow(c,u,v/.51,2*k,'#4ff0ee99');c.restore();
      }
      const t=s.reduced?0:s.t||0;
      for(let i=0;i<4;i++){
        const r=Math.sin(j+i*12+t*.73)*.29;
        bar([r-.21,-1+i*.49,.04],[r+.27,-1+i*.49,.04],dark?'#a7fff7ae':'#d9fbf3ab',.048);
      }
    },58);
  }
  // Slatted garden shade beside the common lawn, seen from both approaches.
  for(let j=0;j<4;j++)item(-74.6+j*1.78,-136.2,(_,bar,box)=>{
    if(j===0||j===3)for(const dy of [-2,2])bar([0,dy,0],[0,dy,3.2],wood,.24);
    for(const dy of [-2,2])box(-.88,dy-.13,1.78,.26,2.92,3.14,iron,wood,wood);
    for(let i=0;i<5;i++){
      const x=i*.356-.86;
      box(x,-2.48,.17,4.96,3.14,3.32,wood,iron,dark?'#845738':'#c7874c');
    }
  });
  // Western skating stadium. Sort the railings and the five covered
  // spectator bays separately so a walk along the rink stays readable.
  if(!visible(-134,-154,425))return;
  for(const [[x,y],[a,b]] of rails){
    const n=Math.ceil(Math.hypot(x-a,y-b)/3.1),dx=(a-x)/n,dy=(b-y)/n;
    for(let i=0;i<n;i++)item(x+dx*(i+.5),y+dy*(i+.5),(_,bar)=>{
      for(const side of [-.5,.5])bar([side*dx,side*dy,0],[side*dx,side*dy,1.13],yellow,.106);
      for(const z of [.13,.59,1.11])bar([-dx/2,-dy/2,z],[dx/2,dy/2,z],yellow,z===1.11?.125:.071);
    },100);
  }
  for(const y of steps)item(-150.55,y,(at,bar,box,k)=>{
    const bright=dark?'#8492a3':'#cfcfbe',blue=dark?'#263d52':'#275e75';
    for(let j=0;j<5;j++){
      const x=1.47-j*.98,z=.4+j*.39;
      box(x,-3.65,.98,7.3,0,z,stone,iron,bright);
      if(k>3)for(let n=0;n<7;n++)box(x+.16,-3.3+n, .53,.79,z,z+.09,wood,iron,(n+j)%4===0?'#dea345':blue);
    }
    for(const side of [-3.65,3.65]){
      bar([-2.31,side,0],[-2.31,side,5.43],iron,.15);
      bar([1.95,side,0],[1.95,side,4.84],iron,.11);
      bar([-2.31,side,4.38],[1.9,side,4.84],iron,.16);
    }
    box(-2.48,-3.81,5.16,7.62,4.8,5.15,blue,iron,blue);
    for(let j=0;j<10;j++)bar([-2.48,-3.77+j*.76,5.16],[2.64,-3.77+j*.76,5.16],dark?'#506578':'#5998a3',.09);
    if(dark)bar([2.62,-2.4,4.7],[2.62,2.4,4.7],'#ffe5ac',.15);
  },116);
  for(const x of [-147,-119]){
    for(const y of [-175,-136]){
      if(dark)add.light?.(x,y,6,'#ffe5b7',.62);
      item(x,y,(at,bar,box,k)=>{
        bar([0,0,0],[0,0,8.5],iron,.15);
        for(const z of [8.1,8.74]){
          box(-.21,-1.13,.42,2.26,z,z+.54,iron,stone,iron);
          for(let i=0;i<4;i++){
            const [u,v]=at(Math.sign(-134-x)*.23,i*.54-.8,z+.27);
            c.fillStyle=dark?'#ffefcd':cream;c.fillRect(u-k*.2,v-k*.18,k*.4,k*.36);
          }
        }
        if(dark){const [u,v]=at(0,0,8.6);glow(c,u,v,k*2.7,'#fff5c584');}
      },140);
    }
  }
  // A striped mural runs behind the end line. The stadium name spans its
  // central panel, staying legible when seen from the reverse camera.
  item(-126,-131.65,(at,bar,box,k)=>{
    if(street&&p(-126,-131.65)[2]<depth)return;
    for(let i=0;i<21;i++){
      for(const [j,color] of ['#ce6032',cream,'#297456'].entries()){
        const z=t=>.82+Math.sin(t*.49)*.29+j*.2;
        bar([i*.4-4,0,z(i)],[i*.4-3.6,0,z(i+1)],color,.21);
      }
    }
    const l=at(-4,0,2),r=at(4,0,2);
    if(Math.abs(l[0]-r[0])<13)return;
    const [a,b]=l[0]<r[0]?[l,r]:[r,l];
    c.save();c.transform((b[0]-a[0])/128,(b[1]-a[1])/128,0,k/16,a[0],a[1]);
    c.fillStyle=iron;c.fillRect(0,-8,128,14);c.fillStyle=dark?'#ffe5a3':'#f4e7cc';
    c.font='bold 9px Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillText('PUNE ROLL BALL  •  SKATING',64,-1,121);c.restore();
  },105);
}
