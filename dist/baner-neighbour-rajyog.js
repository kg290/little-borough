// The long wall south of Baner Road conceals a grass-and-dirt plot. Keep
// the skyline low, with a roadside sign, panel frames and walled bungalows
// on the three existing Rajyog lanes. Locations within lots are illustrative.
import {boundaries,line} from './baner-west.js';
import {face,furnishings,hardscape,noise,rect} from './baner-neighbour-details.js';

const fence=x=>69.9+(x-32)*32.86/74;
const shoulder=x=>2.55+Math.max(0,x-70)*.053;
const frames=[[74,92.4,4],[90,99.5,2]];
const posts=[];
for(const [x,y,n] of frames)for(let i=0;i<=n;i++)posts.push([x+3.37*i,y+1.49*i]);
const seats=[[30.5,157.3],[39,135.8]];
const lights=[[22.4,93.4],[52.1,116],[85.1,122.4],[96.6,121.4],[96.9,167.6],
  [56.9,139.2],[41.1,164],[35.7,181.3],[30.8,194],[65.2,196.5],[58.8,184.8],[84,196]];
const trees=[
  [25.2,82.2,1.38],[33,78.4,1.72],[36.9,88.3,1.11,'sparse'],[56.2,84.3,1.72],
  [64.7,87.5,1.37,'sparse'],[67.4,92.5,1.42],[25.4,97.7,1.71],[21.8,106.4,1.22,'palm'],
  [47.7,106.1,1.53,'blossom'],[64.8,111.6,1.86],[71,113.2,1.25,'palm'],[83.8,116,1.12],
  [92.6,119.8,1.27],[100.7,120.9,1.66],[103,116,1.44,'sparse'],
  [23.1,119.5,1.52,'palm'],[42.1,126.8,1.26,'palm'],[33.7,124.5,1.18,'palm'],[33,132,1.33],
  [44,138.3,1.56,'blossom'],[39.7,138.4,.92],[26.2,140.1,1.46,'palm'],[11.1,143.2,1.1,'palm'],
  [18.9,145.8,1.33,'blossom'],[37.7,158.4,1.53],[28.7,161.7,1.14,'palm'],[37.8,170.3,1.13,'palm'],
  [32.5,178.7,1.19,'palm'],[15.3,175.9,1.17],[57,146.8,1.58],[62.7,135.1,1.17,'palm'],
  [73.3,136.7,1.43],[82.5,137.4,1.36,'blossom'],[86.4,129.8,1.28,'palm'],
  [94,133.5,1.31],[102.2,141.4,1.61],[97.4,153.6,1.21,'palm'],[79.5,149,1.63,'blossom'],
  [68.7,157.1,1.11,'sparse'],[73.3,164.1,1.12,'palm'],[54,176.1,1.39],[58.7,182.1,1.49],
  [90.3,186,1.68,'palm'],[81.6,185.2,1.58],[77.8,171.7,1.42],
  [2.9,184.2,1.22,'palm'],[27.5,204.4,1.48],[33.3,214.2,1.39],[51.9,216.4,1.54],
  [54.9,215.5,.96,'palm'],[59.8,196.6,1.27],[69.2,198.1,1.16,'palm'],[67,214.5,1.52],
  [83.8,198.1,1.22,'palm'],[93.8,213.5,1.06],[90.9,214.4,1.39],[97.7,196,1.39],
  [100.4,214.7,1.27],[14.9,212.7,1.24,'palm']
];
export const rajyogWalls=[
  [[19.8,88.9],[16.9,99.2],'mesh'],[[15.8,104.4],[12.8,115.3],'mesh'],
  [[16.8,100.8],[49.4,108.3],'divider'],[[49.4,108.3],[53.3,109.3],'mesh'],
  [[62,111.4],[80.6,116.3],'divider'],[[80.6,116.3],[105.8,123.8],'mesh'],
  [[105.8,123.8],[107.2,115],'mesh'],[[107.8,109.8],[108.4,104.2],'cream'],
  [[105.8,123.8],[103.1,144],'divider'],[[102,150.3],[100.3,158.6],'divider'],
  [[84,117.5],[82.3,125.6],'planter'],[[82.1,131],[80.8,138.4],'divider'],
  [[60,133.9],[80.8,138.4],'mesh'],[[80.8,138.4],[103.4,143.1],'divider'],
  [[62.1,113.9],[61.1,118.2],'rail'],[[56.3,137],[51.7,157.8],'mesh'],
  [[65.7,151.2],[74.6,153.3],'planter'],[[74.6,153.3],[96,157.9],'divider'],
  [[62.7,154.3],[60.7,163.4],'mesh'],[[60.7,163.4],[73.6,165.2],'planter'],
  [[50.32,165.3],[46.3,181.5],'divider'],[[46.3,181.5],[58.2,183.4],'mesh'],
  [[78.1,185.2],[94.3,185.5],'planter'],[[78.4,179.3],[79.7,168.6],'divider'],
  [[81,169.4],[95.8,171.7],'mesh'],
  [[13.1,116.8],[33.1,122.2],'divider'],[[32.4,118.7],[46.4,123.5],'planter'],
  [[33.1,122.2],[28.4,140.8],'divider'],[[44.7,141.9],[48.1,127.1],'mesh'],
  [[28.4,140.8],[44.7,144.6],'planter'],[[8.1,139.1],[22.4,143.1],'mesh'],
  [[29.8,153.9],[38.8,156.6],'divider'],[[26.2,161.4],[38,164.4],'planter'],
  [[38,164.4],[34,181.2],'mesh'],[[34,181.2],[28.6,179.8],'divider'],
  [[31,193.9],[31,209],'mesh'],[[31,209],[51.7,214.4],'divider'],
  [[51.7,214.4],[68,215.2],'divider'],[[66,213.6],[66,195.4],'mesh'],
  [[33,191.7],[38,192.6],'mesh'],[[44.4,193.6],[65.2,196.5],'mesh'],
  [[83.4,195.8],[90.6,195.6],'rail'],[[96,195.6],[97.8,195.6],'rail'],
  [[83.4,195.8],[83.4,211],'divider'],[[84.4,214],[96.6,214],'planter']
];
const rail=[15.8,108,4.2,1];
export const rajyogFixtures=[rect([99.3,102.5,1.6,1.4]),rect(rail),
  ...posts.map(([x,y])=>rect([x-.24,y-.24,.48,.48])),
  ...seats.map(([x,y])=>rect([x-1.4,y-.33,2.8,.66])),
  rect([90,134.1,2.1,1.88]),rect([34.2,176.8,2,1.22])];

// Dry private plots are distinct from the green strips right at the homes.
// Keep their centre low and permeable, with cover along the boundary.
const clumps=[];
for(const [x,y,w,h,slope] of [[25,79,43,16,.34],[66,95,33,12,.42],[56,139,22,10,.23],
  [85,125,15,11,.26],[33,194,28,12,.15],[86,197,9,13,0]]){
  for(let i=0;i<w*.72;i++){
    const dx=noise(i+x)*w;
    clumps.push([x+dx,y+dx*slope+noise(i+y)*h,87+i,.52+noise(i+11)*.52,i%7?'scrub':'bush']);
  }
}
export function rajyogGround(view,brush){
  if(view.left>113||view.right<8||view.top>221||view.bottom<62)return;
  const {slab,line,path}=brush,{box,pad}=hardscape(brush);
  const parcel=(a,b,c,d)=>slab(a,b,c,d,'#b5946f80');
  parcel([22,75],[106,103],[104,123],[17,100]);
  parcel([62,138],[97,146],[96.2,156.4],[56.1,150]);
  parcel([34,194],[65,197],[65,215],[32,209]);
  for(const [a,b] of [[32,55],[55,70],[70,96],[96,106]]){
    // Behind the kerb, a brick walking strip and a narrow planted bed.
    const at=(x,d)=>[x,fence(x)+d*shoulder(x)/4.24];
    path(at(a,-3.76),at(b,-3.76),at(b,-.26),at(a,-.26),4,Math.round(b-a),'#b98779');
    slab(at(a,-4.24),at(b,-4.24),at(b,-3.58),at(a,-3.58),'#766849');
    line(at(a,-3.6),at(b,-3.6),'#e9d5ad',1.44);
    line(at(a,.05),at(b,.05),'#51483d80',3);
  }
  for(const [x,y,n] of frames){
    const u=x+3.37*n,v=y+1.49*n;
    slab([x,y-1],[u,v-1],[u-2,v+3.9],[x-2,y+3.9],'#483c3589');
    for(let i=0;i<n;i++)line([x+i*3.37,y+i*1.49],[x+i*3.37-1.47,y+i*1.49+3.72],'#59493a91',1.8);
  }
  for(const [x,y] of clumps){
    for(let i=0;i<6;i++)box(x+noise(i+y)*3-1.3,y+noise(i+x)*1.9-1.2,.35+noise(i+x),.27,i%3?'#66513a50':'#f1dbb780');
  }
  for(const [a,b] of [[[17,94],[48,96]],[[48,96],[62,103]],[[62,103],[86,109]],[[86,109],[107,112]],
    [[40,191.8],[43,201]],[[43,201],[62,209]],[[52,145.8],[75,143.4]],[[75,143.4],[100,148]]]){
    line(a,b,'#73553748',9);line(a,b,'#f1d9aa63',5);
  }
  for(const [x,y,w,h] of [[32,126,10.9,12.4],[29,155.8,7.8,4.6],[27.4,167,5.7,10.7],
    [52.4,166.8,6.4,13.4],[83.7,131,8.8,5.4],[15.7,106.9,6.5,5.7],[85.5,197,9.7,11.5]]){
    pad(x,y,w,h,'#ae8f7c');
    for(let i=.36;i<w-1;i+=1.44)box(x+i,y+h-.44,1.35,.3,'#d4bd8d');
  }
  for(const [x,y] of trees)box(x-.73,y-.67,1.52,1.28,'#54442b54');
}

// Patchy damp at ground level, faded paint on the road side and three
// strands of wire along the cap follow the existing collision segments.
export function rajyogPanel(c,p,x,y,u,v,i,h,dark){
  const at=(t,z)=>p(x+(u-x)*t,y+(v-y)*t,z);
  const band=(a,b,l,r,color)=>face(c,color,at(a,l),at(b,l),at(b,r),at(a,r));
  const front=at(0,0)[0]>at(1,0)[0],scale=at(0,0)[1]-at(0,1)[1];
  band(0,1,0,h,dark?'#717076':i%3?'#deceaf':'#d7c6a4');
  band(0,1,0,.28,'#6b625ca1');band(0,1,h-.08,h,dark?'#9a7554':'#ca9b57');
  line(c,at(.02,0),at(.02,h),'#71615178',.82);
  if(scale<3.5)return;
  for(let j=0;j<7;j++){
    const n=noise(i*7+j);
    band(j/7,(j+1)/7,.18,.24+.27*n,'#4e51392c');
    if(n<.44)band(j/7,j/7+.032,h-n*2,h,'#80563a27');
  }
  const metal=dark?'#282931':'#514e44';
  if(i%2===0)line(c,at(.03,h-.08),at(.03,h+.69),metal,1.16);
  for(let z=h+.2;z<h+.69;z+=.22)line(c,at(0,z),at(1,z),'#44454699',.67);
  if(front&&[6,11,12,17,21,23,24,26].includes(i)){
    const paint=i%3?'#236368a3':'#3f3430c7';
    const q=k=>at(.09+k*.043+.083*Math.sin(k+i),1.27+.25*Math.cos(k*.89)+noise(i*23+k)*.23);
    for(let j=1;j<=19;j++)line(c,q(j-1),q(j),paint,Math.max(.72,scale*.042));
    line(c,at(.15,1.22),at(.86,.81),paint,Math.max(.78,scale*.04));
  }
}

function roadsideBoard(c,item,dark,iron,stone,cream){
  item(100.1,103.2,(at,bar,box,k)=>{
    box(-.8,-.7,1.6,1.4,0,.68,stone,iron,cream);
    for(const dx of [-.62,.62]){
      bar([dx,0,.6],[dx,0,11.7],iron,.21);
      for(let i=1;i<11;i++)bar([dx,0,i],[-dx,0,i+1],iron,.052);
    }
    const point=(t,z,d=0)=>at(-.26*t+.967*d,.967*t+.26*d,z);
    const beam=(t,z,u,v,col=iron,d=0,width=.12)=>{
      const a=point(t,z,d),b=point(u,v,d);
      c.strokeStyle=col;c.lineWidth=Math.max(.64,k*width);
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
    };
    const panel=(l,b,r,t,col,d=0)=>face(c,col,point(l,b,d),point(r,b,d),point(r,t,d),point(l,t,d));
    for(const z of [5.2,5.8,8.7,11.8])beam(-4.34,z,4.34,z,iron,0,.16);
    for(let i=0;i<6;i++){
      const x=-4.3+i*1.43;
      beam(x,5.2,x,11.8);beam(x,5.2,x+1.43,7.2);beam(x+1.43,7.2,x,11.8);
    }
    // A locally drawn travel advertisement faces traffic from the west.
    // From the far side you see the ribbed back and steel cross-bracing.
    const a=point(-4.4,11.83,-.18),b=point(4.4,11.83,-.18);
    if(b[0]>a[0]){
      panel(-4.42,5.65,4.42,11.8,dark?'#bab0a3':'#f8f4e8',-.18);
      panel(-4.3,6.32,4.3,11.06,dark?'#204e91':'#204990',-.23);
      for(let i=0;i<7;i++){
        const width=1.28*Math.sqrt(1-((i-3)/3.5)**2);
        panel(-2.42-width,7.01+i*.384,-2.42+width,7.41+i*.384,i>2?'#ffc55a':'#ec8855',-.24);
      }
      for(let i=0;i<17;i++){
        const x=-4.28+i*.41,h=.41+noise(i+3)*1.62;
        panel(x,6.3,x+.44,6.36+h,'#102c47',-.25);
        if(i%2)panel(x+.1,6.42,x+.31,6.5+h*.45,'#ffd875',-.26);
      }
      for(const [word,y,z,height,color] of [['BANER',8.8,1.38,1.43,'#fffbea'],['PUNE',7.42,1.38,.8,'#ffce73'],['बाणेर',11.42,3,.56,'#263f65']]){
        const [x,v]=point(z,y,-.25),width=b[0]-a[0];
        if(width<15)continue;
        c.save();c.translate(x,v);c.transform(1,(b[1]-a[1])/width,0,1,0,0);
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
        c.font='bold '+Math.max(4,Math.round(k*height))+'px "Nirmala UI",sans-serif';
        c.fillText(word,0,0,width*(z===3?.24:.58));c.restore();
      }
    }else{
      panel(-4.42,5.65,4.42,11.8,dark?'#3d4550':'#86878a');
      for(let i=0;i<6;i++){
        const x=-4.3+i*1.43;
        beam(x,5.45,x,11.8);beam(x,5.8,x+1.43,8.7);beam(x+1.43,8.7,x,11.8);
      }
      for(const z of [5.8,8.7,11.8])beam(-4.4,z,4.4,z);
    }
    for(const t of [-3.3,-1.1,1.1,3.3]){
      beam(t,11.8,t,12.55,iron,.03,.07);
      beam(t-.24,12.49,t+.24,12.49,dark?'#ffe5a9':iron,0,.22);
    }
  },119);
}

export function paintRajyog(c,p,s,add,visible){
  if(!visible(64,145,860))return;
  const {item,plant,bench,lanterns,street,iron,dark,stone,cream,wood,gold}=furnishings(c,p,s,add,visible);
  boundaries(c,p,s,add,visible,rajyogWalls);
  lanterns(lights);
  roadsideBoard(c,item,dark,iron,stone,cream);
  for(const [x,y] of seats)bench(x,y);
  for(const [i,[x,y,size,kind]] of trees.entries()){
    if(street&&p(x,y)[2]>138)continue;
    plant(x,y,i+411,size,kind);
  }
  for(const tuft of clumps){
    if(street&&p(tuft[0],tuft[1])[2]>62)continue;
    plant(...tuft);
  }
  for(let i=0;i<44;i++){
    const x=33+i*1.67;
    if(i===11||i===12||i===31)continue;
    plant(x,fence(x)-shoulder(x)*.924,577+i,.5+noise(i+69)*.29,'bush');
  }
  for(const [x,y] of [[31,161.4],[28,159.6],[37,173.2],[43.4,134],[37.6,127.1],[87,198],[91,207],[53,177.7],[86.7,135.4],[69.7,137.8],[93.3,135.9],[41.5,143.4]]){
    plant(x,y,Math.round(x*33+y),1.11,'pot');
  }
  // The steel panel supports have real gaps. Only the uprights are solid.
  for(const [x,y,count] of frames)for(let j=0;j<count;j++){
    item(x+(j+.5)*3.37,y+(j+.5)*1.49,(at,bar)=>{
      const pos=(u,v,z=3.48)=>[u*.914-v*.404,u*.404+v*.914,z-v*.21];
      const link=(a,b,col,w)=>bar(pos(...a),pos(...b),col,w);
      for(const u of [-1.845,1.845]){
        link([u,0,0],[u,0,3.5],iron,.16);
        link([u,0,1.9],[u,1.6],iron,.11);link([u,0,1.9],[u,-1.6],iron,.11);
      }
      for(let i=0;i<4;i++){
        const u=-1.845+i*.92;
        for(let r=0;r<2;r++){
          const v=-1.76+r*1.76;
          face(c,dark?'#1b2d40':(i+j)%3?'#294564':'#304c73',
            at(...pos(u,v)),at(...pos(u+.93,v)),at(...pos(u+.93,v+1.76)),at(...pos(u,v+1.76)));
          link([u,v],[u,v+1.76],stone,.05);
          for(const d of [.54,1.05])link([u,v+d],[u+.87,v+d],dark?'#394054':'#49657c',.03);
        }
      }
      for(const v of [-1.76,0,1.76])link([-1.85,v],[1.85,v],cream,.06);
      link([-1.84,0,3.24],[1.84,0,3.24],iron,.12);
    });
  }
  // Stacked laterite blocks and piping by the garden pump house.
  item(91,135,(_,bar,box)=>{
    box(-1,-.9,2.1,1.88,0,.42,stone,iron,cream);
    box(-.64,-.7,1.46,1.4,.42,1.92,'#68564f','#766357','#ac8d66');
    for(let i=0;i<3;i++)bar([-.6,.72,.59+i*.42],[.81,.72,.59+i*.42],iron,.087);
    box(-.85,-.91,1.92,1.88,1.92,2.14,'#58707a','#495a62','#839499');
    bar([-.84,.65,0],[-.84,.65,1.77],'#778c7f',.12);
    bar([-.84,.65,1.77],[-.52,.64,1.77],'#778c7f',.12);
    box(-.22,.7,.42,.08,1.3,1.57,gold,iron,cream);
  });
  item(17.9,108.5,(_,bar,box)=>{
    for(let i=0;i<3;i++)for(let j=0;j<6-i;j++){
      const u=-2.1+j*.686+i*.26;
      box(u,-.51,.64,.93,i*.31,(i+1)*.31,wood,'#885141',i%2?stone:'#bf7c59');
    }
    for(const x of [-2.08,1.92])bar([x,-.4,0],[x,-.4,1.23],iron,.1);
  });
  // Little laundry table, folded cloth and a clothesline above the courtyard.
  item(35.2,177.4,(_,bar,box)=>{
    for(const x of [-.9,.9])for(const y of [-.52,.52])bar([x,y,0],[x,y,.86],iron,.09);
    box(-1,-.61,2,1.22,.86,.98,wood,iron,'#be956d');
    box(-.78,-.32,.82,.58,.98,1.24,'#bd624d',stone,cream);
    for(const x of [-1.94,1.96])bar([x,.67,0],[x,.67,2.47],iron,.067);
    bar([-1.94,.67,2.34],[1.96,.67,2.34],iron,.035);
    for(let i=0;i<4;i++){
      box(-1.78+i*.91,.62,.74,.12,1.25+(i%2)*.37,2.36,['#cc8c49',cream,'#478d92','#bc533f'][i],iron,stone);
      bar([-1.65+i*.91,.64,2.27],[-1.65+i*.91,.64,2.44],wood,.069);
    }
  });
}
