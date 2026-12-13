// Flush street work is stamped after both the borough pavement and the original court paving.
// All markings use ground coordinates; a bicycle or passing bus can travel across them.
import {iso,pix,line,poly,plane,noise} from './district-props.js';

const asphalt={
  market:['#777e7d','#7d8481','#87908b','#686f70'],
  civic:['#76838a','#7a888d','#899497','#66767b'],
  garden:['#81877b','#868d81','#939789','#6e786f'],
  freight:['#747c77','#7b827b','#8f9486','#626d69'],
  avenue:['#6c7c82','#73848a','#8b9898','#596c72']
};
const gradations=new Map();
function blend(a,b,t){
  const q=Math.max(0,Math.min(8,Math.round(t*8)));if(!q)return a;if(q===8)return b;
  const key=a[0]+b[0]+q;if(gradations.has(key))return gradations.get(key);
  const mixed=a.map((color,i)=>{
    const from=parseInt(color.slice(1),16),to=parseInt(b[i].slice(1),16);
    const channel=shift=>Math.round((((from>>shift)&255)*(8-q)+((to>>shift)&255)*q)/8);
    return '#'+((channel(16)<<16)|(channel(8)<<8)|channel(0)).toString(16).padStart(6,'0');
  });
  gradations.set(key,mixed);return mixed;
}
export function roadMaterial(x,y){
  const west=blend(asphalt.civic,asphalt.market,(y+8)/5);
  const mid=blend(west,asphalt.garden,(x-28)/6);
  const east=blend(mid,asphalt.avenue,(x-49)/7);
  return blend(east,asphalt.freight,(y-22)/6);
}
const marks=[];
function place(kind,x,y,v=0){marks.push({kind,x,y,v});}
const busStops=[
  {x:-16.4,y:11.54,side:1,label:'Market Row'}, {x:4.5,y:-7.41,side:1,label:'Civic Terrace'},
  {x:6.6,y:27.65,side:1,label:'Eastbank Station'}, {x:61.8,y:9.53,side:-1,label:'Central Avenue'}
];
export const stopPoles=busStops.map(({x,y,side,label})=>({x:x+1.12,y:y+side*1.42,label}));
for(const {x,y,side} of busStops)place('bus',x,y,side);
for(const [x,y] of [[-11,9.64],[7.2,-9.24],[14.7,9.6],[38,9.65],[57,-9.18],[35.1,26.22],[54.85,26.18],[-17.8,26.12]])place('cycle',x,y);
for(const [x,y] of [[-19.6,25.53],[12.45,-8.65],[-10.8,10.66],[33.24,10.73],[58,11.66],[35.18,27.14],[21.7,26.14],[70.8,-8.13],[42.5,28.17],[-4.4,17.4],[27.75,-2.4],[67.3,20.75]])place('cover',x,y);
for(const [x,y] of [[-71.2,9.63],[-51,26.15],[-37.91,-9.24],[88.5,9.62],[104.2,-9.24],[108.3,26.15]])place('cycle',x,y);
for(const [x,y] of [[-66.42,-8.2],[-60.2,16.84],[-47.33,10.44],[91.26,27.94],[98.83,2.42],[105.46,10.75]])place('cover',x,y);
for(const [x,y] of [[-73,28.3],[-54.7,12.28],[85.21,28.3],[105.1,8.8]])place('loading',x,y,1);
for(const [x,y] of [[-65.45,13.46],[-50.6,7.53],[91.2,13.36],[104.1,29.44]])place('pavers',x,y);
for(const [x,y] of [[-74.2,-7.9],[-56,11.62],[-47.84,27.33],[85.34,-8.65],[92.71,11.22],[110,27.15]])place('repair',x,y);
for(const [a,b] of [[8.62,12.47],[-10.1,-6.55],[25.15,28.55]])for(let x=-70;x<112;x+=7){
  if(x>=-64&&x<=-57||x>=-38&&x<=-32||x>-6.8&&x<-.5||x>24&&x<31||x>64&&x<70.5||x>=94&&x<=101)continue;
  place('drain',x,a+.14);place('drain',x+2,b-.18);
}
export const drains=marks.filter(mark=>mark.kind==='drain');
for(const [y0,y1] of [[8.62,12.47],[-10.1,-6.55],[25.15,28.55]]){
  for(const x of [-64,-57,-38,-32,-7,-1,24,30,64,70,94,101]){
    if(x===24&&y0===8.62)continue;
    for(const y of [y0-.48,y1+.08])place('tactile',x+.10,y);
  }
}
for(const [x,y,v] of [[-22.5,8.79,0],[-14.6,-9.9,1],[10.8,12.34,0],[30.5,8.78,1],[39.1,25.33,0],[74.4,8.78,0],[52.7,-9.92,1]])place('loading',x,y,v);
for(const [x,y] of [[-19.35,8.45],[-13,13.4],[2.33,-10.38],[36.4,7.54],[42.1,13.47],[6.95,29.2],[32.0,35.1],[57.24,7.75],[75.2,13.35],[-.5,15.23],[21.85,8.01]])place('pavers',x,y);
for(const [x,y] of [[-8.5,25.95],[-11.4,-7.85],[19.2,-8.6],[9.5,9.40],[31.35,11.58],[42.58,26.25],[54.63,11.13],[77.56,-8.72],[73.18,26.65],[18.3,27.70]])place('repair',x,y);
const stroke=(c,x,y,u,v,col)=>line(c,iso(x,y),iso(u,v),col);
function paintBus(c,side){
  const l=-2.65,t=-.54,w=5.55,d=1.07;
  plane(c,l,t,w,d,0,'#975f54');plane(c,l+.09,t+.075,w-.18,d-.15,0,'#ab7665');
  for(let n=0;n<145;n++){
    const x=l+noise(n,14)*w,y=t+noise(n,27)*d,[u,v]=iso(x,y);
    pix(c,u,v,n%6===0?2:1,1,n%3?'#a87262':'#b6816b');
  }
  for(let i=0;i<8;i++){
    plane(c,l+.07+i*.69,t+.02,.41,.055,0,'#e6bc78');
    plane(c,l+.07+i*.69,t+d-.08,.41,.055,0,'#e6bc78');
  }
  for(const x of [l+.04,l+w-.10])plane(c,x,t+.11,.08,d-.20,0,'#e6bc78');
  // A stencil on the road plane, painted from an actual small pixel alphabet.
  const glyph={B:['110','101','110','101','110'],U:['101','101','101','101','111'],S:['111','100','111','001','111'],
    T:['111','010','010','010','010'],O:['111','101','101','101','111'],P:['110','101','110','100','100']};
  const word='BUS STOP',unit=.115;
  for(let j=0;j<word.length;j++)for(let row=0;row<5;row++)for(let bit=0;bit<3;bit++){
    if(glyph[word[j]]?.[row][bit]!=='1')continue;
    plane(c,-1.74+(j*4+bit)*unit,-.34+row*.145,unit+.012,.149,0,'#f1d8a0');
  }
  const y=side>0?t+d+.20:t-.32;
  for(let x=l+.25;x<l+w;x+=.4)plane(c,x,y,.17,.13,0,'#d1ad73');
}
function wheel(c,x,y){
  const path=[[0,-.20],[.14,-.14],[.19,0],[.14,.14],[0,.20],[-.14,.14],[-.19,0],[-.14,-.14],[0,-.20]];
  for(let i=1;i<path.length;i++)stroke(c,x+path[i-1][0],y+path[i-1][1],x+path[i][0],y+path[i][1],'#e0dccc');
}
function paintCycle(c){
  wheel(c,-.39,0);wheel(c,.39,0);
  for(const [a,b,d,e] of [[-.39,0,-.23,-.22],[-.23,-.22,.06,0],[.06,0,-.39,0],[.06,0,.24,-.27],[.24,-.27,.39,0],[-.27,-.25,-.13,-.25],[.18,-.30,.34,-.30],[.84,-.22,1.07,0],[1.07,0,.84,.22]])stroke(c,a,b,d,e,'#e3dfcd');
}
function paintDrain(c){
  plane(c,-.32,-.11,.67,.26,0,'#4a5959');plane(c,-.28,-.09,.6,.22,0,'#82918b');
  for(let j=0;j<6;j++)plane(c,-.23+j*.095,-.05,.055,.14,0,'#414f50');
  stroke(c,-.30,.15,.36,.15,'#bcb8a1');
}
function paintCover(c){
  const circle=(r,col)=>{const pts=[];for(let i=0;i<16;i++){const a=i*Math.PI/8;pts.push(iso(Math.cos(a)*r,Math.sin(a)*r));}poly(c,pts,col);};
  circle(.37,'#505e5c');circle(.30,'#a3a398');circle(.25,'#737f78');
  for(const i of [-.13,0,.13])stroke(c,i,-.15,i,.15,'#a4a698');
  pix(c,-6,-1,1,1,'#d3ccaf');pix(c,5,1,1,1,'#53605e');
}
function paintTactile(c){
  plane(c,0,0,.78,.34,0,'#9f8664');plane(c,.02,.025,.74,.28,0,'#cba971');
  for(let n=0;n<7;n++)for(const y of [.075,.205]){const [u,v]=iso(.07+n*.10,y);pix(c,u,v,1,1,'#f2d999');}
}
function paintLoading(c,v){
  const col=v?'#ccb579':'#d2b777';
  for(const y of [0,.12])for(let j=0;j<4;j++)plane(c,j*.91,y,.83,.042,0,col);
  for(const x of [0,3.55])plane(c,x,.02,.065,.37,0,col);
}
function paintPavers(c){
  plane(c,-.65,-.31,1.25,.65,0,'#ad9e84');
  for(let row=0;row<3;row++)for(let j=0;j<4;j++){plane(c,-.63+j*.30,-.28+row*.2,.27,.16,0,['#cbb996','#c3ad8e','#d4c3a3'][(row+j)%3]);}
  plane(c,-.18,-.13,.32,.31,0,'#8b9182');stroke(c,-.1,-.10,-.1,.12,'#c6c8ac');
}
function paintRepair(c){
  const pts=[[-.98,-.26],[-.72,-.34],[.31,-.33],[.44,-.24],[1,-.25],[1,.19],[.52,.19],[.39,.29],[-.72,.29],[-.94,.18]];
  poly(c,pts.map(p=>iso(...p)),'#666e6b');
  poly(c,pts.map(([x,y])=>iso(x*.92,y*.80)),'#707a76');
  for(let i=0;i<18;i++){const p=iso(-.74+noise(i,2)*1.48,-.17+noise(i,7)*.34);pix(c,...p,1,1,'#818883');}
}
const art={bus:paintBus,cycle:paintCycle,cover:paintCover,drain:paintDrain,tactile:paintTactile,loading:paintLoading,pavers:paintPavers,repair:paintRepair};
const stamps=new Map();
export function drawStreetMarkings(c,project){
  const [ox,oy]=project(0,0),w=c.canvas.width,h=c.canvas.height;
  for(const m of marks){
    const [dx,dy]=iso(m.x,m.y),x=Math.round(ox+dx),y=Math.round(oy+dy);
    if(x< -80||y< -40||x>w+75||y>h+45)continue;
    const key=m.kind+m.v;let sprite=stamps.get(key);
    if(!sprite){sprite=document.createElement('canvas');sprite.width=152;sprite.height=80;
      const pen=sprite.getContext('2d');pen.translate(70,37);art[m.kind](pen,m.v);stamps.set(key,sprite);}
    c.drawImage(sprite,x-70,y-37);
  }
}

