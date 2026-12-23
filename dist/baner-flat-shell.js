import {iso,pix,line,poly,plane,noise} from './district-props.js';
import {glow,surface} from './baner-canvas.js';

export const wood=['#efb87e','#aa6240','#73402e'],pine=['#74a9a2','#416f68','#2a4a49'];
export const bar=(g,a,b,color)=>line(g,iso(...a),iso(...b),color);
export function panel(g,x,y,a,b,z,h,color){
  poly(g,[iso(x,y,z),iso(a,b,z),iso(a,b,z+h),iso(x,y,z+h)],color);
}
export function box(g,x,y,w,d,z,h,colors){
  panel(g,x,y+d,x+w,y+d,z,h,colors[1]);
  panel(g,x+w,y,x+w,y+d,z,h,colors[2]);
  plane(g,x,y,w,d,z+h,colors[0]);
}
export function spot(g,x,y,r,h,color){
  for(let j=-h;j<=h;j++){
    const a=Math.round(r*Math.sqrt(1-j*j/(h*h)));
    pix(g,x-a,y+j,2*a+1,1,color);
  }
}
function tile(g,x,y,w,d,tw,td,colors){
  for(let a=0;a<w-.001;a+=tw)for(let b=0;b<d-.001;b+=td){
    const k=Math.floor(noise(Math.round(a*40),Math.round(b*40))*colors.length);
    plane(g,x+a,y+b,Math.min(tw,w-a)-.038,Math.min(td,d-b)-.038,.1,colors[k]);
  }
}

function planks(g,y0,y1){
  const colors=['#bf7e54','#c98957','#ba7951','#cc8d60','#c18152','#c68c5e'];
  for(let row=0;row<32;row++){
    const y=y0+row*.438;
    if(y>=y1)break;
    const d=Math.min(.438,y1-y);
    for(let col=0;col<7;col++){
      const start=col*3-(row%3),x=Math.max(0,start),w=Math.min(14,start+3)-x;
      if(w<.1)continue;
      const n=noise(row,col);
      plane(g,x,y,w-.023,d-.022,0,colors[Math.floor(n*colors.length)]);
      bar(g,[x,y,0],[x+w,y,0],'#83472d69');
      bar(g,[x,y+.07,0],[x+w,y+.07,0],'#ffdc9c47');
      if(w>1){
        const u=x+n*(w-.8);
        bar(g,[u,y+.22,0],[u+.56,y+.22,0],'#854d3350');
      }
    }
  }
}

function carpet(g,x,y,w,d,colors){
  for(let i=0;i<5;i++){
    const margin=[0,.07,.18,.25,.44][i];
    plane(g,x+margin,y+margin,w-margin*2,d-margin*2,.35,colors[i]);
  }
  for(let a=.35;a<w-.1;a+=.4)for(const b of [.32,d-.34]){
    plane(g,x+a,y+b,.11,.11,.38,colors[2]);
    bar(g,[x+a,y-.09,0],[x+a,y+.01,0],'#ffe0ab');
    bar(g,[x+a,y+d,0],[x+a,y+d+.1,0],'#ebbb8e');
  }
  for(let b=.65;b<d-.1;b+=.4)for(const a of [.32,w-.34])
    plane(g,x+a,y+b,.11,.11,.38,colors[2]);
  for(let a=.75;a<w-.5;a+=.79)for(let b=.78;b<d-.55;b+=.8){
    plane(g,x+a,y+b,.085,.085,.4,'#eac17c99');
    if(a<1||b<1)plane(g,x+a+.17,y+b-.12,.1,.1,.4,'#ed886c');
  }
}

export function vine(g,x,y,n,flowers){
  for(let i=0;i<n;i++){
    const dx=x+Math.round(Math.sin(i*.86)*2),dy=y+i*2;
    pix(g,dx,dy,1,3,'#435432');
    const l=dx-(i%2?3:0);
    pix(g,l,dy-1,4,3,'#3a4d2a');
    pix(g,l,dy-1,3,2,i%3?'#74a43d':'#51925c');
    pix(g,l,dy-1,2,1,i%2?'#b1c955':'#dfdd65');
    if(flowers&&i%3===2)pix(g,l+1,dy,2,2,flowers);
  }
}

function plant(g,x,y,z,count,flowers){
  const [cx,cy]=iso(x,y,z);
  for(let i=0;i<count;i++){
    const u=cx+noise(i,2,count)*18-9,v=cy-3-noise(i,4,count)*8;
    line(g,[cx,cy],[u,v],'#304a32');
    spot(g,u,v,3,2,'#274634');
    spot(g,u-1,v-1,2,2,i%3?'#64872d':'#93bc3a');
    pix(g,u-2,v-2,2,1,'#c5d867');
    if(flowers&&i%3===0){
      pix(g,u-1,v-3,3,3,flowers);pix(g,u-1,v-4,2,1,'#fff1bd');
    }
  }
}

function pot(g,x,y,z){
  const [a,b]=iso(x,y,z);
  pix(g,a-3,b-5,6,5,'#733d2b');pix(g,a-2,b-4,3,4,'#c56b38');
  pix(g,a-4,b-6,8,3,'#a7512d');pix(g,a-3,b-6,5,2,'#f09753');
  plant(g,x,y,z+5,6);
}

function facade(g,x,y,side,n,w,night){
  const p=(a,b,z,h,c)=>side?panel(g,x,y+a,x,y+b,z,h,c):panel(g,x+a,y,x+b,y,z,h,c);
  const total=n*w;
  p(0,total,-155,155,side?'#8a6860':'#795147');
  for(let floor=1;floor<=3;floor++){
    const z=-floor*50;
    for(let i=0;i<n;i++){
      const a=i*w,lit=night&&noise(floor,i,13)<.64;
      p(a,a+w,z+4,43,side?'#b38a77':'#a3725a');
      p(a+.18,a+w-.19,z+11,32,'#54352f');
      p(a+.24,a+w-.24,z+12,29,lit?'#f9ab48':'#5a665e');
      p(a+.25,a+w-.25,z+21,19,lit?'#ffdc76':'#7c8881');
      p(a+.31,a+w-.3,z+33,4,lit?'#fff9ad':'#c2a78b');
      for(let k=.33;k<w-.5;k+=.45)p(a+k,a+k+.09,z+12,30,'#4e3831');
      p(a,a+w,z,7,'#27505a');p(a,a+w,z+5,2,'#517578');
      p(a,a+.19,z,50,'#cd9b7e');p(a+w-.23,a+w,z,50,'#835f53');
    }
  }
}

function windows(g,y,d,z,h,closed,night,rain){
  const wall=(a,b,v,height,color,x=.04)=>panel(g,x,a,x,b,v,height,color);
  wall(y-.13,y+d+.13,z-3,h+6,'#593626');
  wall(y-.06,y+d+.06,z-2,h+4,'#d99552');
  g.save();g.globalCompositeOperation='destination-out';
  wall(y,y+d,z,h,'#fff');g.restore();
  wall(y,y+d,z,h,night?'#45729458':rain?'#cddde097':'#ffdc7ebc');
  for(let i=0;i<=4;i++){
    const a=y+i*d/4;
    wall(a-.04,a+.075,z,h,'#774126');
    wall(a,a+.04,z,h,'#ffe0a0');
  }
  for(const v of [z+h*.34,z+h*.68])wall(y,y+d,v,1,'#724731');
  box(g,.02,y-.14,.24,d+.28,z-3,3,wood);
  box(g,.03,y-.13,.15,d+.26,z+h+1,2,wood);
  if(closed){
    for(let i=0;i<d/.15;i++)wall(y+i*.15,y+(i+1)*.15,z-2,h+4,['#db9852','#af5c3a','#ebaf67'][i%3],.17);
  }else for(const a of [y,y+d-.14]){
    wall(a,a+.16,z-2,h+4,'#ebbf84',.17);
    wall(a+.04,a+.11,z-2,h+4,'#ffdfac',.17);
  }
}

function architecture(g,night,rain,curtains){
  const plaster=['#fee0ae','#eec598','#d6ac8b'];
  box(g,-.25,-.24,.26,11.03,0,64,plaster);
  box(g,0,-.24,18,.26,0,64,plaster);
  for(const [z,h,col] of [[0,6,'#895039'],[5,1,'#ffdaad'],[58,3,'#9c613a'],[60,2,'#ffdb9c']]){
    panel(g,0,0,0,10.75,z,h,col);panel(g,0,0,18,0,z,h,col);
  }
  box(g,-.3,-.2,.42,11,62,2,['#ffdda8','#985f38','#ad7046']);
  box(g,0,-.27,18.05,.4,62,2,['#ffdda8','#b57549','#985f38']);
  for(const y of [0,4.13,8.55,10.58])box(g,0,y,.18,.16,0,61,wood);
  for(const x of [5.07,10.57,13.88,17.82])box(g,x,0,.13,.22,0,61,wood);
  windows(g,.47,3.06,19,32,curtains,night,rain);
  windows(g,5.72,2.34,29,21,false,night,rain);
  windows(g,8.93,1.45,4,46,curtains,night,rain);
  for(let j=0;j<3;j++)for(let i=0;i<12;i++){
    const y=4.41+i*.33;
    panel(g,0,y,0,y+.303,12+j*5,4.7,'#f8e3c2');
    if((j+i)%2===0){
      const [u,v]=iso(0,y+.15,14+j*5);
      pix(g,u-1,v-1,3,2,'#56798a');pix(g,u,v-2,1,4,'#699594');
    }
  }
  box(g,.01,4.29,.35,1.32,40,3,wood);
  pot(g,.15,4.67,43);pot(g,.17,5.24,43);
  for(const [y,n] of [[.4,11],[3.42,8],[3.76,14],[5.63,8],[5.92,6],[8.21,9],[8.47,12],[10.26,13]])
    vine(g,...iso(.25,y,55),n);
  // Wall tile, brass shower rail and mirror.
  for(let j=0;j<10;j++)for(let i=0;i<6;i++){
    const x=10.8+i*.5;
    panel(g,x,0,x+.477,0,j*5,4.8,(i+j)%2?'#a1c4b3':'#94b6ae');
  }
  panel(g,12.56,.05,13.54,.05,21,22,'#825c3c');
  panel(g,12.66,.05,13.44,.05,23,18,'#c7e4dd');
  panel(g,12.73,.05,12.83,.05,23,18,'#f0ffff');
  box(g,10.61,0,.15,3.54,0,14,pine);
  panel(g,14,0,18,0,0,59,'#9b8573');
  panel(g,14,0,18,0,1,24,'#8c7867');
  panel(g,14,0,18,0,0,5,'#66534a');
  for(const x of [14.37,15.42,16.49,17.56])panel(g,x,0,x+.06,0,0,59,'#bda188');
  // The public lift landing is separated from the tiled bathroom.
  box(g,13.94,0,.18,3.65,0,13,['#f6d3a2','#9c6542','#8d6959']);
  bar(g,[14.13,.2,3],[14.13,3.61,3],'#6c503a');
  box(g,13.91,0,.22,.47,0,62,wood);
  for(const x of [4.75,17.46]){
    const [u,v]=iso(x,.19,40);
    pix(g,u-4,v-6,7,13,'#6e4328');pix(g,u-3,v-5,5,10,'#f09338');
    pix(g,u-2,v-4,3,8,'#ffffb8');glow(g,u,v,20,'#ffb3378a');
  }
}

// This surface is rebuilt only for a light or curtain change. Transparent
// panes reveal the same animated neighbourhood that surrounds the cutaway.
export function flatShell(night,rain,curtains){
  const b=surface(1104,904),g=b.getContext('2d');
  g.scale(2,2);g.translate(246,81);
  facade(g,7,10.76,false,3,2.35,night);facade(g,14,7.5,true,1,3.27,night);
  facade(g,14,7.5,false,2,2,night);facade(g,18,0,true,3,2.5,night);
  const slab=['#805f51','#b67758','#997662'];
  box(g,14,0,4,7.5,-15,15,slab);box(g,0,0,14,14.5,-15,15,slab);
  planks(g,0,10.7);
  plane(g,0,10.7,14,3.8,0,rain?'#5e6463':'#985d43');
  tile(g,0,10.7,14,3.8,1,1.27,rain?['#938579','#958b7c','#988b7d']:['#d79a60','#e6a766','#d59459']);
  tile(g,10.64,0,3.36,3.5,.55,.59,['#a6b8a8','#a8bbaa','#a8b1a2']);
  tile(g,14,0,4,7.5,1,1.25,['#c7ae98','#bca68e','#cdb7a2']);
  carpet(g,.15,.1,4.46,4.51,['#774d42','#b77d63','#ffe7b2','#b27550','#d0a073']);
  carpet(g,6.29,3.68,4.81,4.54,['#503d3d','#aa653b','#e6bd78','#326266','#3d7170']);
  carpet(g,12.55,4.5,1.35,1.74,['#784b36','#ddb175','#8c302a','#c17b59','#b75132']);
  plane(g,0,10.56,14,.28,.2,'#965732');
  bar(g,[0,10.56,.4],[14,10.56,.4],'#ffddad');
  bar(g,[0,10.85,.4],[14,10.85,.4],'#533523');
  for(const y of [0,1])for(const [x,w] of [[.4,2.1],[2.8,1.44],[4.5,2.26],[8.24,2.3],[11.75,1.55]]){
    if(y&&x>4)continue;
    bar(g,[x,14.5,-2-y*12],[x+w,14.5,-2-y*12],'#d7a66c');
  }
  architecture(g,night,rain,curtains);
  return b;
}

export function rail(g,stage){
  for(let i=0;i<29;i++){
    const x=i/2;
    bar(g,[x,14.35,0],[x,14.35,18],'#182d34');
    bar(g,[x+.065,14.35,0],[x+.065,14.35,18],'#38766e');
    if(!(i%4))box(g,x-.055,14.27,.14,.16,0,20,pine);
  }
  for(let i=0;i<=7;i++)for(const x of [0,14]){
    bar(g,[x,10.8+i*.5,0],[x,10.8+i*.5,18],'#254c4e');
    bar(g,[x+.06,10.8+i*.5,0],[x+.06,10.8+i*.5,18],'#5ea396');
  }
  for(const z of [1,14,18]){
    box(g,0,14.23,14,.14,z,z===18?2:1,pine);
    for(const x of [0,14])box(g,x,10.74,.13,3.72,z,1,pine);
  }
  for(const [x,w,color] of [[.53,2.57,'#e63653'],[4.92,2.22,'#fff2c2'],[10.61,1.93,'#fb7d45']]){
    box(g,x,14.04,w,.57,7,6,['#572d28','#ad512d','#7c311d']);
    bar(g,[x,14.64,12],[x+w,14.64,12],'#ffbc6c');
    for(let i=0;i<w-.16;i+=.43){
      const px=x+.18+i;
      plant(g,px,14.36,12,6+stage*2,color);
      if(i>.4&&i<1.15)vine(g,...iso(px,14.64,14),stage*2+4,color);
    }
  }
}

export function shafts(g,time,rain,curtains){
  if(rain||time<6||time>18.9)return;
  const tilt=.1+.3*Math.cos((time-6)*.245),w=5.8+Math.abs(12-time)*.56;
  g.save();g.globalAlpha=Math.min(1,(time-6)*2,18.9-time,.44+Math.abs(time-12)*.115);
  for(const [a,b] of [[.5,3.54],[5.72,8.03],[8.93,10.37]]){
    if(curtains&&a!==5.72)continue;
    const step=(b-a)/4;
    for(let i=0;i<4;i++){
      const y=a+i*step;
      const end=Math.min(w,tilt>0?(10.68-y-step)/tilt:tilt<0?(.04-y)/tilt:w);
      const start=a>8?.46:2.06;
      if(end<start)continue;
      for(let j=0;j<3;j++){
        const x=start+j*(end-start)/3,far=x+(end-start)/3-.1;
        const point=(v,u)=>iso(v,u+tilt*v,.5);
        poly(g,[point(x,y),point(far,y),point(far,y+step-.07),point(x,y+step-.07)],'#ffda7880');
      }
    }
  }
  g.restore();
}
