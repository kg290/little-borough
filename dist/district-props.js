import {sceneryOpacity} from './occlusion.js';
import {drawHouseLights} from './daylight.js';
import {boardWords,powerOut} from './nightlife.js';
import {detailArtReady,paintStreetDetail} from './street-details.js';
import {seasonalSprite} from './seasons.js';

export const iso=(x,y,z=0)=>[(x-y)*16,(x+y)*8-z];
export function noise(x,y,salt=0){
  let h=Math.imul(x+salt*37,374761393)+Math.imul(y-salt*11,668265263);
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967296;
}
function rng(s){let h=(s+1)*2909;return ()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296;};}
export function pix(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));}
export function line(c,a,b,col){
  let x=Math.round(a[0]),y=Math.round(a[1]);const x1=Math.round(b[0]),y1=Math.round(b[1]),dx=Math.abs(x1-x),dy=-Math.abs(y1-y),sx=x<x1?1:-1,sy=y<y1?1:-1;
  let e=dx+dy;c.fillStyle=col;
  for(;;){c.fillRect(x,y,1,1);if(x===x1&&y===y1)return;const f=e*2;if(f>=dy){e+=dy;x+=sx;}if(f<=dx){e+=dx;y+=sy;}}
}
export function poly(c,points,col){
  const top=Math.floor(Math.min(...points.map(p=>p[1]))),bottom=Math.ceil(Math.max(...points.map(p=>p[1])));c.fillStyle=col;
  for(let j=top;j<bottom;j++){
    const scan=j+.5;let a=Infinity,b=-Infinity;
    for(let i=0,k=points.length-1;i<points.length;k=i++){
      const p=points[i],q=points[k];if((p[1]>scan)===(q[1]>scan))continue;
      const hit=p[0]+(scan-p[1])*(q[0]-p[0])/(q[1]-p[1]);a=Math.min(a,hit);b=Math.max(b,hit);
    }
    if(b>a)c.fillRect(Math.ceil(a-.5),j,Math.ceil(b-.5)-Math.ceil(a-.5),1);
  }
}
export function plane(c,x,y,w,d,z,color){poly(c,[iso(x,y,z),iso(x+w,y,z),iso(x+w,y+d,z),iso(x,y+d,z)],color);}
function face(c,points,col){poly(c,points.map(p=>iso(...p)),col);}
function rod(c,a,b,col){line(c,iso(...a),iso(...b),col);}
function box(c,x,y,w,d,z,h,top,front,side){
  face(c,[[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],front);
  face(c,[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],side);
  plane(c,x,y,w,d,z+h,top);
}
function ellipse(c,x,y,rx,ry,col){
  for(let j=-Math.ceil(ry);j<=ry;j++){const a=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));pix(c,x-a,y+j,2*a+1,1,col);}
}
function shadow(c,x,y,w,d){face(c,[[x+.12,y+.02],[x+w,y+.03],[x+w+.67,y+d+.29],[x+.56,y+d+.43],[x+.12,y+d]],'rgba(44,56,56,.24)');}
function chair(c,x,y){for(const a of [x+.12,x+.56])for(const b of [y+.1,y+.51])rod(c,[a,b,0],[a,b,6],'#565955');box(c,x,y,.7,.6,5,2,'#ab7651','#8c634d','#694e42');box(c,x,y,.7,.09,7,6,'#a27a53','#b89065','#78573f');}
function crate(c,x,y,w,d,z=0,paint='#bb9368'){
  box(c,x,y,w,d,z,6,paint,'#98734e','#7e5f47');
  for(const n of [1,3,5]){rod(c,[x,y+d,z+n],[x+w,y+d,z+n],'#c59d71');rod(c,[x+w,y,z+n],[x+w,y+d,z+n],'#a57c55');}
  for(const n of [.12,w-.15])rod(c,[x+n,y+d,z],[x+n,y+d,z+6],'#6d5944');
  rod(c,[x,y+d,z+.5],[x+w,y+d,z+5.5],'#98744f');
}
function fruit(c,x,y,z,color,light,r=2){
  const p=iso(x,y,z);ellipse(c,p[0],p[1],r,r*.8,color);pix(c,p[0]-1,p[1]-1,1,1,light);
}
function flower(c,x,y,z,col,r){
  const [u,v]=iso(x,y,z);pix(c,u,v,1,3,'#5c7044');pix(c,u-1,v-1,3,2,col);pix(c,u,v-2,1,4,col);pix(c,u,v-1,1,1,r);
}
const glyphs={A:'25377',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',J:'11152',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',Q:'25573',R:'65655',S:'34216',T:'72222',U:'55557',V:'55552',W:'55575',X:'55255',Y:'55222',Z:'71247'};
function letters(c,x,y,message,col){
  for(const ch of message){
    const g=glyphs[ch];if(g)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(Number(g[j])&(4>>i&7))pix(c,x+i,y+j,1,1,col);
    x+=4;
  }
}
function tree(c,v){
  const r=rng(v+13),willow=v===3,poplar=v===2,blossom=v===4;
  const shade=blossom?['#755c59','#a86d72','#d99694','#f4c0ae','#ffdbc4']:
    willow?['#3d6359','#56866d','#83a77b','#b3c893','#cbcf9b']:
      poplar?['#394f40','#547345','#74904f','#99ae62','#becc82']:['#3d5546','#55794c','#799953','#a8b968','#ccd187'];
  shadow(c,-.55,-.5,1.5,1.1);ellipse(c,1,1,10,4,'#73815c');
  const h=poplar?53:willow?44:36;line(c,[-1,-2],[1,-h], '#49483b');line(c,[0,-1],[1,-h],'#725c45');line(c,[1,-1],[2,-h],'#957551');
  for(let j=0;j<7;j++){const dx=(r()-.5)*(poplar?15:33),yy=-h+7+r()*12;line(c,[1,-15-j*2],[dx,yy], '#645a46');}
  const rx=poplar?11:willow?24:20,ry=poplar?29:willow?17:18;
  ellipse(c,0,-h,rx-2,ry-2,shade[0]);
  for(let j=0;j<125;j++){
    const a=r()*Math.PI*2,len=Math.sqrt(r()),x=Math.cos(a)*len*rx,y=Math.sin(a)*len*ry-h;
    const lit=(1-len)*.4+(-x/rx-(y+h)/ry)*.21+r()*.35;
    ellipse(c,Math.round(x),Math.round(y),2+r()*3,2+r()*2,shade[lit>.69?3:lit>.36?2:lit>.03?1:0]);
  }
  for(let j=0;j<140;j++){const x=(r()-.5)*rx*2,y=(r()-.5)*ry*2;if(x*x/rx**2+y*y/ry**2<.95)pix(c,x,y-h,1+r()*2,1,shade[(r()>.61&&x+y<6)?4:2]);}
  if(willow)for(let j=0;j<21;j++){const x=-24+j*2.25,y=-h+3+r()*9;for(let k=0;k<9+Math.abs(x)*.3;k+=2)pix(c,x+Math.sin(k/8),y+k,1,2,shade[j%3+1]);}
}
function market(c,v){
  const r=rng(v+7),stripes=[['#c66346','#f3d39b'],['#4d8580','#f1d59c'],['#a27185','#f4cfad']][v%3];
  shadow(c,-.12,-.15,2.5,1.5);box(c,0,.08,2.4,1.25,2,11,'#a37b53','#895f43','#70533d');
  for(let j=0;j<11;j++)rod(c,[j*.22,.1,2],[j*.22,1.34,13], '#ad8459');
  for(const x of [.04,2.34])for(const y of [.1,1.25])rod(c,[x,y,0],[x,y,31], '#665641');
  for(let j=0;j<8;j++){const x=-.2+j*.35;face(c,[[x,-.18,29],[x+.35,-.18,29],[x+.35,.38,34],[x,.38,34]],stripes[j%2]);
    face(c,[[x,.38,34],[x+.35,.38,34],[x+.35,1.57,26],[x,1.57,26]],stripes[j%2]);
    face(c,[[x,1.57,26],[x+.35,1.57,26],[x+.35,1.57,22+(j%2)],[x,1.57,22+(j%2)]],stripes[j%2]);}
  for(let j=0;j<3;j++){
    crate(c,.13+j*.75,.4,.69,.83,11);for(let k=0;k<9;k++){
      const x=.19+j*.75+r()*.52,y=.46+r()*.58;
      const pal=[['#b34f3e','#e58f57'],['#a4ad4c','#d1cf68'],['#d8933a','#f8c872'],['#73647e','#a69ab0']][(v+j)%4];
      if(v%3===2)flower(c,x,y,20,pal[1],pal[0]);else fruit(c,x,y,18,pal[0],pal[1],1.6);
    }
    const p=iso(.52+j*.75,1.38,15);pix(c,p[0]-2,p[1]-1,5,3,'#eddbac');pix(c,p[0]-1,p[1],2,1,'#725e47');
  }
  crate(c,2.52,.04,.7,.65);
}
function lamppost(c,v,night) {
  shadow(c,-.2,-.15,.47,.4);
  box(c,-.18,-.16,.36,.34,0,3,'#6f7970','#515f58','#43534d');
  pix(c,-1,-31,3,29,'#4d655c');pix(c,-1,-31,1,28,'#879484');
  for(const i of [-1,1]){const x=i*6;line(c,[0,-24],[x,-30],'#596b5e');line(c,[x,-30],[x,-35],'#52635a');
    if(night)ellipse(c,x,-35,7,7,'rgba(248,212,123,.19)');
    pix(c,x-2,-38,5,7,'#53665b');pix(c,x-1,-37,3,4,night?'#ffe7a7':'#d6cb9d');pix(c,x-3,-38,7,1,'#687568');pix(c,x-1,-40,3,2,'#566557');}
}
function planter(c,v){
  const r=rng(v+12);shadow(c,0,0,1.65,.63);box(c,0,0,1.65,.65,0,3,'#cdc29e','#ab9e80','#887e68');
  plane(c,.08,.07,1.47,.51,3,'#746b48');
  for(let i=0;i<34;i++){const x=.1+r()*1.44,y=.09+r()*.43,h=4+r()*6;rod(c,[x,y,3],[x-.07,y,h],'#59784d');
    if(i%2===0)flower(c,x,y,h,['#d88f65','#e4bf6a','#b184a2','#e7c7a6'][v%4],'#e7cf90');}
}
function bench(c){
  shadow(c,0,.03,1.73,.53);
  for(const x of [.14,1.5])for(const y of [.01,.49])box(c,x,y,.09,.1,0,y<.1?15:7,'#849584','#54695e','#405950');
  for(let j=0;j<3;j++)box(c,0,j*.2,1.72,.15,6,1.6,'#c5a26f','#956b4b','#715142');
  for(const z of [9,13]){
    box(c,0,0,1.72,.12,z,3,'#c7a573','#ad7e55','#826148');
    for(const x of [.18,1.55])pix(c,...iso(x,.13,z+1.5),1,1,'#6c5646');
  }
  for(const x of [.18,1.55]){
    rod(c,[x,0,10],[x,.56,10],'#465d55');rod(c,[x,.56,10],[x,.56,6],'#3f544b');
    rod(c,[x,0,11],[x,.56,11],'#af9567');
  }
}
function cafeSet(c,v){
  shadow(c,-.6,-.35,1.6,1.5);chair(c,-.75,.05);chair(c,.73,.10);
  box(c,-.06,.05,.13,.13,0,11,'#73796b','#596156','#4c594e');ellipse(c,0,-11,11,5,'#9a7353');ellipse(c,0,-12,11,4,'#d3bc8d');
  for(const [x,y] of [[-4,-11],[5,-13]]){pix(c,x,y-3,3,3,'#f2d9b3');pix(c,x+2,y-2,2,1,'#9e8169');pix(c,x,y-3,2,1,'#72513b');}
  if(v%2===0){line(c,[0,-12],[0,-32],'#815e43');const colors=['#ae6049','#df9970','#e7b07c','#b56d50'];for(let j=0;j<8;j++){const a=j*Math.PI/4,b=(j+1)*Math.PI/4;poly(c,[[0,-36],[17*Math.cos(a),-28+6*Math.sin(a)],[17*Math.cos(b),-28+6*Math.sin(b)]],colors[j%4]);}}
}
function fountain(c){
  ellipse(c,3,4,33,15,'#2c38383d');
  ellipse(c,0,2,30,15,'#68746b');ellipse(c,0,1,30,15,'#858f7d');
  ellipse(c,0,-2,31,15,'#a5a792');ellipse(c,0,-4,31,15,'#c4c6a4');
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8;
    line(c,[Math.cos(a)*31,-4+Math.sin(a)*15],[Math.cos(a)*25,-4+Math.sin(a)*12],'#939788');
    if(j>0&&j<8)pix(c,Math.cos(a)*30,-1+Math.sin(a)*15,1,3,'#717669');
  }
  ellipse(c,0,-4,26,12,'#606e67');ellipse(c,0,-3,25,10,'#527c7a');ellipse(c,0,-2,24,9,'#87b7aa');
  for(let j=0;j<26;j++){const a=j*1.94;pix(c,Math.cos(a)*(11+j%9),-3+Math.sin(a)*7,4,1,j%3?'#9fc7b5':'#caddbf');}
  ellipse(c,0,-6,8,4,'#72837c');ellipse(c,0,-8,7,4,'#aab4a0');
  pix(c,-4,-21,9,13,'#798d81');pix(c,-3,-21,5,13,'#94a695');pix(c,-2,-20,2,12,'#bfccb0');
  for(const y of [-10,-17])ellipse(c,0,y,5,2,'#94a69d');
  ellipse(c,0,-20,11,5,'#85978b');ellipse(c,0,-22,12,5,'#93a599');
  ellipse(c,0,-24,12,5,'#c4d4b9');ellipse(c,0,-24,10,3,'#79ab9e');
  for(const j of [-1,1])for(let k=0;k<17;k++){
    const u=k/16;
    pix(c,j*u*8,-30-u*18+u*u*24,1,2,'#cfe6cd');
    pix(c,j*(7+8*u),-22-u*5+u*u*26,2,3,'#abcebd');
  }
}
function spray(c,x,y,t){
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const f=(i*.2+t*1.8)%1;
      pix(c,x+s*(7+8*f),y-22-f*5+f*f*26,1,3,'#d4e8d2');
      pix(c,x+s*f*8,y-31-f*18+f*f*24,1,1,'#e3eedf');
    }
    const a=x+s*15,f=(t*1.4)%1;
    pix(c,a-3,y,7,1,'#d0e4cc');pix(c,a-1,y-2,3,2,'#afcebc');
    pix(c,a-3-f*3,y+f*3,3,1,'#b7dbc6');pix(c,a+f*3,y+f*3,3,1,'#b7dbc6');
  }
}
function board(c,v){
  const word=boardWords[v%boardWords.length],w=word.length*4+6;
  shadow(c,-.35,-.1,1.2,.38);pix(c,-2,-22,4,22,'#735f49');pix(c,-1,-21,1,21,'#af9071');
  pix(c,-w/2,-32,w,13,'#6f5c45');pix(c,-w/2+1,-31,w-2,10,'#e6cc9a');pix(c,-w/2+2,-30,w-4,8,v===8?'#943e4c':v===9?'#355f75':'#3f645d');letters(c,-w/2+3,-29,word,'#ebddb2');pix(c,-w/2,-33,w,1,'#bc9b70');
}
function gardenBed(c,v){
  const r=rng(v+512);shadow(c,0,0,2.4,1.15);box(c,0,0,2.4,1.15,0,2,'#b08b61','#8c6d50','#75614b');plane(c,.11,.1,2.18,.94,2,'#79684c');
  for(let j=0;j<4;j++)for(let k=0;k<7;k++){
    const x=.19+k*.3+r()*.12,y=.19+j*.21+r()*.08,p=iso(x,y,3),h=3+r()*4;
    line(c,p,[p[0]-2,p[1]-h],'#446d48');line(c,[p[0],p[1]-1],[p[0]+2,p[1]-h+1],'#74904e');
    if((j+k)%3===0)flower(c,x,y,4+h,['#ab7d9c','#e49578','#e7c367','#c8c5aa'][v%4],'#ead09a');
  }
  const a=iso(2,.9,4);line(c,a,[a[0]+1,a[1]-7],'#846b4c');pix(c,a[0]-2,a[1]-9,6,3,'#e7d5b0');pix(c,a[0],a[1]-8,2,1,'#8a8169');
}
function drum(c,x,y,z,tint='#8e6151'){
  const [u,v]=iso(x,y,z);ellipse(c,u,v,4,2,'#595950');pix(c,u-4,v-8,9,8,tint);
  for(const dy of [-6,-2]){pix(c,u-4,v+dy,9,1,'#535c56');pix(c,u-3,v+dy-1,4,1,'#aa9b7d');}
  ellipse(c,u,v-8,4,2,'#b4a78a');pix(c,u+1,v-9,1,1,'#62685c');
}
function sack(c,x,y,z,shade){
  const [u,v]=iso(x,y,z);poly(c,[[u-5,v-2],[u-4,v-6],[u-2,v-7],[u-1,v-9],[u+1,v-9],[u+2,v-7],[u+5,v-5],[u+6,v-1],[u+3,v+1],[u-3,v+1]],shade);
  line(c,[u-3,v-5],[u-4,v-1],'#b6a17a');pix(c,u-1,v-7,3,1,'#746e56');pix(c,u+3,v-1,2,1,'#897d61');
}
function capstan(c,x,y,z=1){
  const p=iso(x,y,z);ellipse(c,...p,4,2,'#585e54');pix(c,p[0]-2,p[1]-6,5,6,'#70766a');ellipse(c,p[0],p[1]-6,4,2,'#849084');
}
function spool(c,x,y,z,rr=6){
  const p=iso(x,y,z+6),q=iso(x+.33,y,z+6);
  ellipse(c,p[0],p[1],rr,rr,'#8e7252');ellipse(c,q[0],q[1],rr,rr,'#af8962');
  for(let i=0;i<4;i++){const xx=p[0]+i*.9,yy=p[1]+i*.54;ellipse(c,xx,yy,rr-2,rr-1,i%2?'#655b4d':'#85735b');}
  ellipse(c,q[0],q[1],rr,rr,'#bf9e70');ellipse(c,q[0],q[1],rr-2,rr-2,'#a88c66');
  for(let i=-1;i<=1;i++){line(c,[q[0]-2+i,q[1]-4],[q[0]-2+i,q[1]+3],'#bda37c');}
  ellipse(c,q[0],q[1],1.5,1.5,'#596253');
}
function brineNet(c,x,y,z){
  const p=iso(x,y,z);const outline=[[-9,1],[-8,-3],[-4,-6],[1,-7],[5,-6],[9,-2],[10,1],[3,3],[-4,3]];
  poly(c,outline.map(([a,b])=>[p[0]+a,p[1]+b]),'#687e72');
  for(let j=-6;j<7;j+=3){
    line(c,[p[0]+j,p[1]-3],[p[0]+j+3,p[1]+2],'#9da48a');
    line(c,[p[0]+j,p[1]+2],[p[0]+j+3,p[1]-3],'#85947b');
  }
  for(const d of [-6,1,6]){ellipse(c,p[0]+d,p[1]-2+(d===1?-3:0),2,1,'#ce8b5e');}
}
function cargo(c,v){
  const scene=v%6;shadow(c,0,0,1.75,1.2);
  box(c,.03,.09,1.58,.83,0,1.6,'#aa8b61','#8d7957','#786b51');
  for(const x of [.11,.76,1.40])rod(c,[x,.09,1.7],[x,.90,1.7],'#d0b284');
  if(scene===0){
    crate(c,0,0,1,.94);crate(c,.96,.15,.76,.8);crate(c,.18,.12,.69,.62,6,'#c4a278');
    const p=iso(.32,.94,4);pix(c,p[0],p[1]-3,5,3,'#e7ce9f');pix(c,p[0]+1,p[1]-2,2,1,'#968063');
  }else if(scene===1){
    spool(c,.25,.24,2,7);spool(c,.93,.65,2,5);const p=iso(1.35,.73,2);line(c,p,[p[0]+7,p[1]+2],'#7e775b');
  }else if(scene===2){
    for(const [x,y] of [[.25,.19],[.86,.25],[1.35,.26],[.54,.67],[1.08,.75]])sack(c,x,y,2,'#a18e69');
    sack(c,.54,.32,8,'#c4aa7b');sack(c,1.07,.55,8,'#b69b6d');sack(c,.78,.35,12,'#c4ac80');
  }else if(scene===3){
    box(c,.08,.12,1.4,.7,2,8,'#789398','#607b80','#526b72');
    face(c,[[.01,.02,10],[1.56,.03,10],[1.56,.32,13],[.02,.32,13]],'#8ca6a3');
    face(c,[[.02,.32,13],[1.56,.32,13],[1.58,.91,8],[1.23,.93,9],[.88,.91,7],[.52,.93,9],[.02,.94,8]],'#789997');
    for(const x of [.30,1.22]){rod(c,[x,.32,13],[x,.93,8],'#d0bb91');rod(c,[x,.93,8],[x,.88,2],'#a59370');}
    rod(c,[.74,.43,12],[.88,.91,7],'#5f807e');rod(c,[.55,.62,11],[.59,.93,8],'#90afaa');
  }else if(scene===4){
    crate(c,.03,.12,1.1,.69);brineNet(c,.6,.49,7);drum(c,1.42,.67,1,'#75877c');
    rod(c,[.16,.17,12],[1.65,.95,6],'#cead77');rod(c,[.16,.17,12],[.14,.13,14],'#84958b');
  }else{drum(c,.27,.22,1);drum(c,.90,.27,1,'#657f78');drum(c,.64,.73,1,'#927f5d');spool(c,1.38,.7,1,4);}
}
function boat(c,v){
  const body=v%2?'#6c7c77':'#486f77',trim=v%2?'#bf865e':'#c78159';
  face(c,[[-.4,.48,1],[.14,0,2],[3.8,.03,2],[4.35,.6,1],[3.7,1.13,1],[.2,1.08,1]],'#688c87');
  face(c,[[-.42,.42,5],[.04,.0,6],[3.8,.03,6],[4.26,.53,5],[3.65,1.02,5],[.12,1.05,5]],trim);
  face(c,[[-.42,.42,5],[.12,1.05,5],[3.65,1.02,5],[4.26,.53,5],[3.67,1,1],[.26,1,1]],body);
  plane(c,.33,.13,3.15,.73,6,'#b3996c');box(c,.96,.18,1.22,.64,6,9,'#e5d9b7','#c6c8ac','#98a48f');
  for(const j of [1.08,1.58])face(c,[[j,.83,8],[j+.38,.83,8],[j+.38,.83,13],[j,.83,13]],'#586f70');
  box(c,.81,.07,1.63,.87,14,2,'#a5654c','#815543','#6b5143');rod(c,[2.89,.48,6],[2.89,.48,18],'#6e6555');
  rod(c,[2.89,.48,18],[2.4,.48,6],'#b4a989');ellipse(c,iso(.5,.4)[0],iso(.5,.4)[1]-7,3,2,'#e4bb85');
}
function workboat(c){
  // A full-hulled canal lighter, moored parallel to the quay. The bow is the pointed east end.
  const hull=[[-.49,.49],[-.10,-.05],[.50,-.18],[5.70,-.18],[6.59,.03],[7.27,.67],[6.51,1.38],[5.85,1.56],[.63,1.55],[-.12,1.38],[-.49,.95]];
  const crown=([x,y])=> x<.1||x>6.45?10:8;
  const water=([x,y])=>[(x-3.3)*.96+3.3,(y-.7)*.71+.7,1];
  const aft=hull.map(([x,y])=>[x,y,7]);face(c,aft,'#916752');
  for(let i=0;i<hull.length;i++){
    const a=hull[i],b=hull[(i+1)%hull.length];if(i<4)continue;
    face(c,[[...a,crown(a)],[...b,crown(b)],water(b),water(a)],i===5?'#335752':'#395a61');
    const lo=water(a),hi=water(b);rod(c,lo,hi,'#a97657');
    rod(c,[...a,crown(a)-2],[...b,crown(b)-2],'#d2ad77');
  }
  face(c,hull.map(a=>[...a,crown(a)]),'#9b8966');
  for(let x=.3;x<6.6;x+=.24)rod(c,[x,.02,8.5],[x,1.37,8.5],'#bda17b');
  for(let i=0;i<hull.length;i++){const a=hull[i],b=hull[(i+1)%hull.length];rod(c,[...a,crown(a)],[...b,crown(b)],i<4?'#c0ad83':'#d1b98c');}
  // Stern wheelhouse and its windows, mullions and windscreen wiper.
  box(c,.35,-.02,1.66,1.27,8,7,'#c7bea0','#b87c56','#8a694f');
  box(c,.40,.02,1.55,1.16,15,13,'#ddc9a1','#ddc8a2','#b6ac8c');
  for(let i=0;i<3;i++){
    const x=.50+i*.46;
    face(c,[[x,1.195,17],[x+.35,1.195,17],[x+.35,1.195,25],[x,1.195,25]],'#456a70');
    rod(c,[x+.04,1.20,24],[x+.28,1.20,24],'#b4c8b8');rod(c,[x+.15,1.20,23],[x+.28,1.20,20],'#86a8a2');
  }
  for(const y of [.13,.66]){
    face(c,[[1.97,y,17],[1.97,y+.40,17],[1.97,y+.40,25],[1.97,y,25]],'#54777a');
    rod(c,[1.98,y+.03,23],[1.98,y+.23,24],'#b4cbbd');
  }
  rod(c,[1.985,.7,17],[1.985,.87,22],'#454f4c');box(c,.23,-.16,1.93,1.49,27,2,'#a66e53','#925f4b','#765342');
  box(c,.64,.19,.60,.43,29,1.7,'#c4b99b','#a6987b','#998869');box(c,1.45,.25,.14,.15,29,6,'#7c7e69','#736951','#595b52');
  for(const z of [10.3,13.2])rod(c,[.45,1.28,z],[1.88,1.28,z],'#d3a278');
  // Raised hatch covers, tarpaulin ridge, cargo lashings and a small open fish hold.
  box(c,2.36,.16,2.59,1.04,8,3,'#6e7564','#8e7252','#725f49');
  face(c,[[2.39,.18,12],[4.90,.18,12],[4.90,.65,15],[2.39,.65,15]],'#91a79e');
  face(c,[[2.39,.65,15],[4.90,.65,15],[4.96,1.19,11],[4.25,1.20,10],[3.65,1.18,11],[3.10,1.20,10],[2.38,1.19,11]],'#6e908a');
  for(const x of [2.71,3.57,4.48]){rod(c,[x,.18,12],[x,.65,15],'#c7b991');rod(c,[x,.65,15],[x+.05,1.20,11],'#c7b991');rod(c,[x+.05,1.2,11],[x+.12,1.31,8],'#9c9070');}
  box(c,5.10,.22,.95,.91,8,2,'#5c665c','#9b7d58','#766449');brineNet(c,5.56,.70,11);
  capstan(c,6.38,.68,8);rod(c,[6.4,.65,11],[7.45,-1.28,5],'#c7b18a');rod(c,[.18,.04,10],[-.55,-1.23,5],'#a68e68');
  for(const [from,to,side] of [[-.12,.32,1.34],[2.12,6.49,1.39],[2.08,6.29,-.09]]){
    rod(c,[from,side,14],[to,side,14],side>0?'#d9ccb0':'#bdbca0');
    for(let x=from;x<=to+.04;x+=.66)rod(c,[x,side,8],[x,side,14],'#9eaa99');
  }
  rod(c,[2.23,.15,9],[2.23,.15,38],'#78735b');rod(c,[2.23,.15,36],[.18,.08,11],'#a89e81');rod(c,[2.23,.15,36],[6.85,.62,11],'#8b8f79');
  const mast=iso(2.23,.15,36);poly(c,[[mast[0],mast[1]],[mast[0]+8,mast[1]+2],[mast[0],mast[1]+5]],'#b45d4c');pix(c,mast[0]-1,mast[1]-3,2,2,'#e5d3a3');
  for(const x of [1.96,4.41,5.96]){
    const p=iso(x,1.56,5);rod(c,[x,1.43,12],[x,1.57,6],'#b0a37f');
    ellipse(c,p[0],p[1],2.6,3.5,'#364e51');ellipse(c,p[0],p[1],1,1.5,'#7a8680');
  }
  const life=iso(.73,1.28,13);ellipse(c,...life,3.5,4,'#b65f45');ellipse(c,...life,1.5,2,'#a88262');
  pix(c,life[0]-2,life[1]-3,2,1,'#f4e2b8');pix(c,life[0]+1,life[1]+2,2,1,'#f4e2b8');
  for(const x of [2.28,2.64,3.00]){const q=iso(x,1.55,5);pix(c,q[0],q[1],1,1,'#a69774');}
}
function reflectedHull(c,project,o,t){
  for(let i=0;i<38;i++){
    const u=o.x+.12+(i%19)*.34,v=o.y+1.81+Math.floor(i/19)*.17+.15*Math.sin(i*3.25+t*1.5);
    const p=project(u,v);pix(c,p[0]+Math.sin(i*.93+t)*2,p[1],3+(i%4),1,['#537e82','#59888a','#69928b','#988b73'][i%4]);
  }
  for(let j=0;j<7;j++){const p=project(o.x+.5+j*.23,o.y+2.24+.13*Math.sin(t+j));pix(c,p[0],p[1],4+(j%3),1,'#8aa99d');}
}
function quayPost(c){box(c,0,0,.25,.25,0,5,'#80887d','#657268','#52675e');box(c,-.06,-.06,.38,.38,5,2,'#a6a99a','#788477','#65776e');}
function crane(c){
  shadow(c,-.5,-.45,1.5,1.1);box(c,-.4,-.4,1,1,0,5,'#aea38a','#827b6b','#6e7267');
  box(c,-.17,-.15,.52,.51,5,26,'#94a697','#697f76','#536d68');
  for(let j=0;j<3;j++){rod(c,[-.12,.38,7+j*7],[.33,.38,14+j*7],'#bac0a3');rod(c,[.33,.38,7+j*7],[-.12,.38,14+j*7],'#92a392');}
  face(c,[[0,0,33],[0,2.8,48],[0,2.81,43],[0,.21,28]],'#637b73');
  for(let j=0;j<5;j++){rod(c,[0,j*.54,31+j*3],[0,(j+1)*.54,36+j*3],'#bcbd97');rod(c,[0,(j+1)*.54,36+j*3],[0,(j+1)*.54,31+j*3],'#9aab96');}
  rod(c,[0,2.68,45],[0,2.68,13],'#4b5e57');const p=iso(0,2.68,13);pix(c,p[0]-1,p[1],3,4,'#ac8f58');pix(c,p[0]+1,p[1]+4,3,1,'#626759');
  box(c,-.32,-.88,.8,.65,15,8,'#c1ad79','#a49672','#897e66');
  // Backstay, lattice jib and suspended hook make the waterfront silhouette legible.
  const foot=iso(.1,.1,29),peak=iso(.1,-.08,53),tip=iso(.1,3.35,68);
  line(c,foot,peak,'#586d62');line(c,peak,tip,'#ac9b70');line(c,foot,tip,'#596c63');
  line(c,[foot[0]+2,foot[1]+3],[tip[0]+1,tip[1]+5],'#a78b60');
  for(let j=0;j<7;j++){const a=j/7,b=(j+1)/7;line(c,[foot[0]+(tip[0]-foot[0])*a,foot[1]+(tip[1]-foot[1])*a],[foot[0]+(tip[0]-foot[0])*b+1,foot[1]+(tip[1]-foot[1])*b+4],'#c0aa79');}
  ellipse(c,tip[0],tip[1]+1,2,2,'#6b7163');line(c,[tip[0],tip[1]+2],[tip[0],tip[1]+39],'#617773');
  pix(c,tip[0]-1,tip[1]+39,3,4,'#bb9250');pix(c,tip[0]+1,tip[1]+43,3,1,'#667064');
  const cp=iso(.04,-.20,26);pix(c,cp[0]-3,cp[1]-3,8,6,'#4c6a67');pix(c,cp[0]-2,cp[1]-2,3,3,'#a8bbb0');
  for(const [x,y] of [[-.32,.2],[-.32,-.2]])rod(c,[x,y,3],[x,y,24],'#8a8c72');
}
function railcar(c,v){
  shadow(c,-.12,-.1,5.1,1.35);for(const x of [.45,.97,3.95,4.48]){const p=iso(x,1.22,4);ellipse(c,p[0],p[1],4,4,'#515d55');ellipse(c,p[0],p[1],2,2,'#89928b');}
  box(c,0,0,4.95,1.25,5,17,'#73877d','#46736b','#3d625e');
  box(c,0,0,4.95,1.25,16,8,'#d2cbae','#d5c69f','#a7ae92');
  for(let j=0;j<8;j++){const x=.20+j*.57;face(c,[[x,1.26,15],[x+.4,1.26,15],[x+.4,1.26,22],[x,1.26,22]],'#526c6e');rod(c,[x+.03,1.27,21],[x+.26,1.27,21],'#b0c4b7');}
  for(const x of [.1,4.45]){face(c,[[x,1.28,7],[x+.38,1.28,7],[x+.38,1.28,16],[x,1.28,16]],'#416760');rod(c,[x+.15,1.27,8],[x+.15,1.27,15],'#839788');}
  rod(c,[.1,1.28,12],[4.88,1.28,12],'#d1ad72');box(c,-.13,-.06,5.21,1.39,23,3,'#acb3a7','#89978e','#798b83');
  for(let j=0;j<4;j++)box(c,.55+j*1.09,.33,.34,.4,26,2,'#8c9b91','#74847e','#657971');
  if(v%2===1){const p=iso(3.84,1.29,14);pix(c,p[0]-2,p[1],4,2,'#dac499');}
}
function shunter(c){
  const rail='#303e3f',steel='#6b7a73',brass='#cfb477',red='#985d4a',green='#436b5b';
  shadow(c,-.22,-.13,4.15,1.52);
  box(c,-.13,.13,3.97,1.02,4,4,'#626e64','#414e4b','#384440');
  // Six driving wheels, cast spokes, coupling rod and off-centre crankpins on the visible side.
  const wheels=[.65,1.68,2.73];
  for(const x of wheels){
    const [u,v]=iso(x,1.20,5);ellipse(c,u,v,5.1,6.2,'#354442');ellipse(c,u,v,4.4,5.3,'#829083');ellipse(c,u,v,3.7,4.65,'#984f41');
    for(let j=0;j<6;j++){const a=j*Math.PI/3;line(c,[u,v],[u+3.4*Math.cos(a),v+4.5*Math.sin(a)],'#c18b66');}ellipse(c,u,v,1.3,1.4,'#d3b88e');
  }
  for(let j=0;j<2;j++){rod(c,[wheels[j]-.10,1.25,4.5],[wheels[j+1]-.10,1.25,4.5],'#3d4a47');rod(c,[wheels[j]-.12,1.26,5.5],[wheels[j+1]-.12,1.26,5.5],'#c4c4ac');}
  rod(c,[1.68,1.26,4],[3.05,1.28,9],'#aeb3a3');box(c,-.13,-.05,4.02,1.43,9,2.4,'#65736a','#4d5c51','#445149');
  for(const dx of [-.23,3.82]){
    box(c,dx,-.04,.18,1.41,6.5,4,'#b57455',red,'#754b3e');
    for(const y of [.16,1.09]){const end=dx<0?dx-.19:dx+.33;rod(c,[dx+.06,y,8],[end,y,8],rail);const pos=iso(end,y,8);ellipse(c,...pos,2.1,2.7,'#526057');}
  }
  // Coal bunker and cab. The side cut-out gives a glimpse of the firebox/backhead inside.
  box(c,.01,.02,.49,1.23,11,11,'#6b7766','#516658','#485e50');
  const coal=rng(91);for(let i=0;i<24;i++){const [x,y]=iso(.04+coal()*.41,.09+coal()*1.10,22+coal()*2);pix(c,x,y,2,2,i%3===0?'#5e6258':'#404a45');}
  box(c,.51,-.02,1.14,1.29,11,17,'#7c876d',green,'#365446');
  face(c,[[.65,1.29,19],[1.49,1.29,19],[1.49,1.29,28],[.65,1.29,28]],'#324844');
  face(c,[[.74,1.30,21],[1.06,1.30,21],[1.06,1.30,27],[.74,1.30,27]],'#9dbab1');
  rod(c,[1.1,1.31,19],[1.1,1.31,28],'#d0b885');const controls=iso(1.31,1.27,19);pix(c,controls[0],controls[1],2,2,'#b18359');
  face(c,[[1.67,.14,23],[1.67,.48,23],[1.67,.48,28],[1.67,.14,28]],'#a4bdb1');
  box(c,.37,-.15,1.42,1.57,29,2.5,'#64736b','#46564f','#3e4b45');box(c,.7,.04,.65,.58,31.5,1.0,'#788378','#5a685e','#556055');
  for(const y of [.13,1.13])rod(c,[.51,y,11],[.51,y,28],'#a6ad91');
  const cabNo=iso(.92,1.30,16);pix(c,cabNo[0]-2,cabNo[1]-2,7,4,'#ccb980');pix(c,cabNo[0]-1,cabNo[1]-1,4,2,'#5f6a55');pix(c,cabNo[0],cabNo[1]-1,1,2,'#e2cca0');
  // A faceted boiler with longitudinal highlight; the iron smokebox door faces the buffer beam.
  function barrel(from,to,ry,rz,zc,colors){
    const point=(x,a)=>[x,.62+ry*Math.cos(a),zc+rz*Math.sin(a)];
    const panels=Array.from({length:16},(_,i)=>i).sort((i,j)=>{
      const a=(i+.5)*Math.PI/8,b=(j+.5)*Math.PI/8;return Math.cos(a)+Math.sin(a)-Math.cos(b)-Math.sin(b);
    });
    for(const j of panels){
      const a=j*Math.PI/8,b=(j+1)*Math.PI/8,mid=(a+b)/2,light=(Math.sin(mid)*.70+Math.cos(mid)*.05+1)/2;
      face(c,[point(from,a),point(to,a),point(to,b),point(from,b)],colors[Math.min(colors.length-1,Math.floor(light*colors.length))]);
    }
    const ring=Array.from({length:16},(_,i)=>point(to,i*Math.PI/8));face(c,ring,colors[1]);
    return point;
  }
  barrel(1.57,3.06,.48,6.5,17,['#34483f','#476357','#527363','#68806a','#85927b']);
  for(const x of [1.82,2.45,2.98])barrel(x,x+.065,.49,6.7,17,['#596a5b','#6a7965','#9e9f77','#bbac7b']);
  const end=barrel(3.03,3.69,.51,6.8,17,['#303e3d','#41514c','#54635b','#677469']);
  const frontPoint=end(3.7,0),center=iso(3.70,.62,17);
  for(const d of [[-.28,3],[.28,-3]]){const pp=iso(3.72,.62+d[0],17+d[1]);line(c,center,pp,'#a8a991');}
  ellipse(c,...center,1.4,1.3,'#c3ba95');line(c,[frontPoint[0]+1,frontPoint[1]-3],[frontPoint[0]+1,frontPoint[1]+2],'#788379');
  for(const [x,z,h,r,tint] of [[3.38,23,10,3,'#394746'],[2.31,23,4,3.5,'#a79969'],[1.83,23,4,1.7,'#ac955e']]){
    const [u,v]=iso(x,.61,z);ellipse(c,u,v,r+1,1.9,'#536354');pix(c,u-r,v-h,r*2+1,h,tint);ellipse(c,u,v-h,r+1,2,x>3?'#536159':brass);
    if(x>3){ellipse(c,u,v-h-1,r-.6,1,'#2d3b39');pix(c,u-r+1,v-h+2,1,h-2,'#6e776a');}
  }
  rod(c,[1.61,1.18,18],[3.54,1.18,18],brass);for(const x of [1.78,2.35,3.13])rod(c,[x,1.12,17],[x,1.18,18],'#727f6e');
  const lamp=iso(3.80,.70,12.7);pix(c,lamp[0]-2,lamp[1]-3,5,4,rail);pix(c,lamp[0]-1,lamp[1]-2,3,2,'#ecdcb0');
  for(const x of [.45,.86]){rod(c,[x,1.31,3],[x,1.31,11],'#879283');}rod(c,[.45,1.31,4.5],[.86,1.31,4.5],steel);rod(c,[.45,1.31,7.5],[.86,1.31,7.5],steel);
}
function exhaust(c,project,o,t){
  const [x,y]=project(o.x+3.38,o.y+.61,34);
  for(let j=0;j<4;j++){
    const a=(t*.27+j*.25)%1,alpha=(1-a)*.25;
    const dx=a*a*11+Math.sin(a*5+j)*1.5;
    ellipse(c,x+dx,y-a*14,1.8+a*2.1,1.6+a*1.9,'rgba(196,200,176,'+alpha+')');
  }
}
function shelter(c){
  shadow(c,0,0,3.6,1.4);
  face(c,[[0,0,5],[3.2,0,5],[3.2,0,23],[0,0,23]],'#86a79eaa');
  for(let j=0;j<4;j++){
    const x=.1+j*.8;
    rod(c,[x,0,4],[x,0,23],'#57736c');
    for(const z of [16,19])rod(c,[x+.11,0,z],[x+.55,0,z+3],'#b4c8b2');
  }
  for(let j=0;j<3;j++)box(c,.25+j*.98,.3,.86,.49,6,2,'#bd9467','#a67c54','#866c4e');
  for(const x of [.12,3.08])for(const y of [.13,1.0]){
    box(c,x,y,.10,.09,0,24,'#82a394','#577168','#405550');
    box(c,x-.03,y-.03,.16,.15,0,3,'#bb9466','#4d675f','#414d4d');
  }
  box(c,-.18,-.13,3.62,1.44,24,3,'#6c8978','#496c61','#405c54');
  for(let j=0;j<9;j++)rod(c,[-.17+j*.45,-.13,27],[-.17+j*.45,1.32,27],'#8b9c84');
  rod(c,[-.18,1.32,26],[3.44,1.32,26],'#a09975');
}
function clock(c){
  pix(c,-2,-35,5,35,'#50665b');pix(c,-1,-35,2,34,'#81947f');ellipse(c,0,-35,8,9,'#586d60');ellipse(c,0,-36,6,7,'#e8d8ac');
  for(const [x,y] of [[0,-41],[4,-36],[0,-31],[-4,-36]])pix(c,x,y,1,1,'#83765d');pix(c,-1,-46,3,3,'#738675');
}

function hands(c,[x,y],hour){
  y-=36;
  for(const [a,r] of [[hour*Math.PI/6,3],[hour*Math.PI*2,5]]){
    line(c,[x,y],[x+Math.sin(a)*r,y-Math.cos(a)*r],'#655e4e');
  }
}
function iron(c,v){
  for(let j=0;j<5;j++){const x=j*.33;rod(c,[x,0,0],[x,0,8],'#546c61');const p=iso(x,0,8);pix(c,p[0],p[1]-1,1,1,'#879684');}
  rod(c,[0,0,7],[1.32,0,7],'#718678');rod(c,[0,0,2],[1.32,0,2],'#536c62');
}
function basket(c,v){
  for(let i=0;i<3;i++){const x=(i%2)*.43,y=Math.floor(i/2)*.43;box(c,x,y,.5,.46,0,4,'#bca979','#9f875b','#89754f');
    for(let j=0;j<5;j++)fruit(c,x+.1+(j%3)*.12,y+.12+(j%2)*.2,4.5,'#bf794e','#e3a161',1.4);}
}
// These secondary buildings enclose service yards and the unplayable street horizon.
function yardhouse(c,v){
  const goods=v%4===0,stone=v%4===1,hothouse=v%4===2;
  const w=goods?4.8:3.7,d=goods?2.4:2.0,h=hothouse?17:goods?24:23;
  shadow(c,-.08,-.08,w,d);box(c,0,0,w,d,0,h,stone?'#c5b38c':'#b09c7b',hothouse?'#9eb8a4':goods?'#9b7c67':stone?'#d4b996':'#caa77c',hothouse?'#839e91':goods?'#84685a':'#a58b6a');
  for(let row=0;row<7;row++)for(let k=0;k<8;k++){
    const x=.18+k*.47+((row%2)*.12);if(x>w-.22)continue;
    rod(c,[x,d+.01,2+row*3],[x+.18,d+.01,2+row*3],stone?'#c1a785':'#ac8d70');
  }
  for(let j=0;j<(goods?2:3);j++){const x=.18+j*(goods?2.08:1.15),ww=goods?1.74:.8;
    face(c,[[x,d+.01,3],[x+ww,d+.01,3],[x+ww,d+.01,h-2],[x,d+.01,h-2]],goods?'#6b6857':'#686f62');
    face(c,[[x+.08,d+.016,6],[x+ww-.08,d+.016,6],[x+ww-.08,d+.016,h-3],[x+.08,d+.016,h-3]],goods?'#78887b':'#9db4aa');
    if(goods){for(let u=0;u<5;u++)rod(c,[x+.17+u*.31,d+.025,4],[x+.17+u*.31,d+.025,h-3],'#a0a28a');rod(c,[x,d+.03,4],[x+ww,d+.03,h-4],'#c3ab82');}
    else{rod(c,[x+ww*.5,d+.03,5],[x+ww*.5,d+.03,h-3],'#d6c6a0');rod(c,[x,d+.03,h-8],[x+ww,d+.03,h-8],'#dbceab');}
  }
  const roof=hothouse?['#abc5b9','#c8d9bf','#88aa9f']:goods?['#7c8e89','#9eaaa0','#637a77']:stone?['#a66e5c','#c38b6a','#905f51']:['#7d746d','#a09180','#706864'];
  const ridge=.95;
  face(c,[[-.13,-.1,h],[w+.13,-.1,h],[w+.13,ridge,h+10],[-.13,ridge,h+10]],roof[2]);
  face(c,[[-.16,ridge,h+10],[w+.16,ridge,h+10],[w+.16,d+.2,h],[-.16,d+.2,h]],roof[0]);
  face(c,[[w+.16,-.08,h],[w+.16,ridge,h+10],[w+.16,d+.2,h]],'#ac9779');
  for(let j=0;j<Math.floor(w*3.5);j++)rod(c,[j*.29,ridge,h+10],[j*.29,d+.19,h],roof[1]);
  for(let i=0;i<3;i++){const f=(i+1)/4;rod(c,[-.13,ridge+(d+.2-ridge)*f,h+10*(1-f)],[w+.16,ridge+(d+.2-ridge)*f,h+10*(1-f)],roof[2]);}
  if(!hothouse){box(c,w*.72,.65,.44,.43,h+6,8,'#a67964','#926b59','#745a50');box(c,w*.72-.04,.62,.53,.51,h+14,2,'#bb9174','#9f7860','#836454');}
  if(goods){crate(c,.23,d+.15,.76,.65);crate(c,.95,d+.09,.56,.52);}
}
function washing(c,v){
  const t=['#efddb6','#8aafa1','#d69882','#e7c47f','#a49cb4'];
  for(const x of [0,2.65])rod(c,[x,0,0],[x,0,22],'#887657');
  for(let j=0;j<7;j++){const x=.08+j*.37,z=20+Math.abs(j-3)*.55;rod(c,[x,0,z],[x+.38,0,z+.05],'#7b7a66');
    face(c,[[x+.05,.01,z],[x+.33,.01,z],[x+.31,.01,z-(6+(j%3)*2)],[x+.08,.01,z-(6+(j%3)*2)]],t[(j+v)%5]);}
}
function kiosk(c,v){
  shadow(c,-.06,-.02,1.5,1.15);box(c,0,0,1.5,1.08,0,17,'#aaa384','#729082','#596e65');
  box(c,.06,.07,1.36,.91,17,13,'#ddd2a8','#b4bd9f','#8f9f8a');
  face(c,[[.13,1.09,13],[1.35,1.09,13],[1.35,1.09,26],[.13,1.09,26]],'#5e756d');
  for(let j=0;j<6;j++){const x=.19+j*.19;face(c,[[x,1.11,14],[x+.15,1.11,14],[x+.15,1.11,19+j%3],[x,1.11,19+j%3]],['#d9b36d','#d8c7a8','#ae8076'][j%3]);}
  box(c,-.16,-.16,1.81,1.42,29,3,'#879580','#596f61','#50675b');const p=iso(.46,1.13,28);letters(c,p[0],p[1]-4,v%2?'MAP':'NEWS','#f2d9a0');
}
function arch(c,v){
  for(const x of [0,3.55]){box(c,x,0,.34,.4,0,24,'#a09c7a','#797f60','#627156');for(let j=0;j<4;j++)box(c,x-.035,-.035,.42,.47,j*6,1.2,'#b2aa86','#909273','#788368');}
  for(const side of [0,.4]){rod(c,[.17,side,22],[1.09,side,32],'#617964');rod(c,[1.09,side,32],[2.45,side,34],'#617964');rod(c,[2.45,side,34],[3.72,side,22],'#617964');}
  const r=rng(v+990);for(let i=0;i<40;i++){
    const x=.1+r()*3.7,z=24+Math.sin(x*.8)*10+r()*4,p=iso(x,r()*.45,z);ellipse(c,p[0],p[1],2.5,2,['#497956','#77945e','#a8af72'][i%3]);if(i%5===0)pix(c,p[0],p[1]-1,2,2,'#c492a6');}
}
function festoon(c){
  for(const x of [0,4.6])rod(c,[x,0,0],[x,0,31],'#8e7e60');
  for(let i=0;i<14;i++){
    const x=i*4.6/14,z=31-Math.sin(i/14*Math.PI)*5,nx=(i+1)*4.6/14,nz=31-Math.sin((i+1)/14*Math.PI)*5;
    rod(c,[x,0,z],[nx,0,nz],'#685e4c');const a=iso(x+.05,0,z),b=iso(nx-.04,0,nz);
    poly(c,[a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2+5]],['#b95e4d','#e3bc73','#6e9382','#c68e96'][i%4]);
  }
}
function cart(c,v){
  shadow(c,0,0,1.3,.75);
  for(const x of [.17,1.14]){const p=iso(x,.86,3);ellipse(c,p[0],p[1],3,4,'#555e56');ellipse(c,p[0],p[1],1,2,'#9ca795');}
  box(c,0,0,1.38,.84,3,2,'#b39870','#90775a','#7e6b53');
  for(const y of [.16,.65])rod(c,[0,y,5],[-.21,y,14],'#6a7465');
  if(v===1){
    box(c,.15,.08,.90,.64,5,6,'#bd936a','#986e52','#835d49');
    for(const x of [.27,.86]){rod(c,[x,.08,11],[x,.72,11],'#ddba8c');rod(c,[x,.72,5],[x,.72,11],'#ba9d70');}
    box(c,.53,.18,.62,.45,11,4,'#8c9d87','#718772','#596f65');
  }else for(let j=0;j<11;j++){const x=.16+(j%4)*.29,y=.12+Math.floor(j/4)*.25;fruit(c,x,y,7,j%2?'#a95d44':'#e1af55','#f4cf83',2);}
}
function rescue(c){
  rod(c,[0,0,0],[0,0,21],'#846c55');box(c,-.25,-.13,.6,.27,9,13,'#c6ae82','#a68d68','#866f57');
  const p=iso(.12,.16,16);ellipse(c,p[0],p[1],5,6,'#b86646');ellipse(c,p[0],p[1],2,3,'#927e64');
  for(const [x,y] of [[-3,-4],[3,-4],[-3,4],[3,4]])pix(c,p[0]+x-1,p[1]+y-1,2,2,'#eddbb3');
  line(c,[p[0]+4,p[1]+2],[p[0]+7,p[1]+8],'#d8bf89');
}
function netRack(c){
  shadow(c,-.1,-.1,2.45,.45);for(const x of [0,2.24])rod(c,[x,0,0],[x,0,17],'#827456');
  rod(c,[-.1,0,16],[2.34,0,16],'#a89269');
  for(let j=0;j<13;j++){const x=.08+j*.17,h=4+Math.sin(j*.85)*2;
    rod(c,[x,0,15],[x+.32,.1,h],'#8a9b88');rod(c,[x+.29,.03,15],[x+.02,.1,h],'#76897a');
    if(j%3===0){const pp=iso(x,.05,15);ellipse(c,...pp,2.1,1.5,'#c18c5b');}
  }
  crate(c,.12,.18,.78,.52);brineNet(c,.49,.39,6);const p=iso(1.78,.32,3);ellipse(c,...p,4,2,'#a89068');ellipse(c,p[0],p[1]-1,2,1,'#707262');
}
function switchStand(c){
  box(c,0,0,.55,.38,0,2,'#9c9d87','#747f74','#66756b');rod(c,[.22,.19,1],[.22,.19,12],'#555e55');
  const p=iso(.22,.19,12);pix(c,p[0]-3,p[1]-3,7,5,'#665e4b');pix(c,p[0]-2,p[1]-2,5,3,'#b66b4f');
  rod(c,[.30,.16,3],[.64,.18,7],'#798276');const h=iso(.68,.18,7);ellipse(c,...h,1.8,1.8,'#b8aa85');
  rod(c,[.37,.27,1],[.37,1.42,1],'#7b8679');
}
function gangway(c){
  for(let j=0;j<10;j++){
    const y=j/7,z=y*5.9;
    face(c,[[0,y,z],[.62,y,z],[.62,y+.14,z+.8],[0,y+.14,z+.8]],j%2?'#ba9e77':'#a68c67');
  }
  for(const y of [0,.65,1.37])rod(c,[.04,y,y*5.9],[.04,y,y*5.9+7],'#858b78');
  rod(c,[.04,0,7],[.04,1.40,15.2],'#c2bb94');
}
function stopPole(c,v){
  shadow(c,-.12,-.10,.50,.26);
  box(c,-.15,-.14,.29,.28,0,2,'#ab9f87','#777e71','#56645c');
  pix(c,-2,-34,4,34,'#3e5554');pix(c,-1,-33,1,32,'#b5b9a6');
  pix(c,-6,-25,9,12,'#364d4d');pix(c,-5,-24,7,10,'#ece2c3');pix(c,-4,-23,5,2,'#b75b42');
  for(let j=0;j<3;j++){pix(c,-4,-19+j*2,4-(j%2),1,'#8a9689');}
  pix(c,-8,-40,15,12,'#354c4c');pix(c,-7,-39,13,10,'#e4d8af');pix(c,-6,-38,11,8,['#ab4f3e','#376678','#977040','#326456'][v]);
  pix(c,-4,-37,7,5,'#e4dcbf');pix(c,-3,-36,2,2,'#566b6b');pix(c,0,-36,2,2,'#6a8581');
  pix(c,-4,-32,2,1,'#e7cb99');pix(c,1,-32,2,1,'#e7cb99');pix(c,-5,-40,8,1,'#f1ddb2');
}
function beacon(c){
  shadow(c,-.08,-.08,.25,.20);box(c,-.13,-.13,.26,.26,0,2,'#b0ac94','#747e73','#596a62');
  pix(c,-2,-25,4,25,'#3e5553');pix(c,-1,-24,1,23,'#9aa89b');
  for(const h of [-17,-8]){pix(c,-2,h,4,4,'#dbc6a0');pix(c,-1,h,1,4,'#eee1bc');}
  ellipse(c,0,-28,5,6,'#575e50');ellipse(c,0,-29,4,4,'#d09547');pix(c,-2,-31,3,2,'#ffe199');
  pix(c,-3,-23,6,2,'#4a5a50');
}
function posterColumn(c,v){
  shadow(c,-.30,-.30,.90,.72);
  ellipse(c,0,0,9,4,'#415c55');ellipse(c,0,-2,9,3,'#859281');
  pix(c,-7,-23,14,21,'#476858');pix(c,-5,-23,3,20,'#719275');
  for(let i=0;i<3;i++){
    const y=-21+i*6,cols=['#d3ad6e','#cabfa0','#c68570','#7d9e92'];
    pix(c,-6+i%2,y,8,6,cols[(v+i)%4]);pix(c,3,y+1,3,5,cols[(v+i+2)%4]);
    pix(c,-5+i%2,y+1,5,1,'#72594b');pix(c,-4,y+3,3,1,'#8a755d');
  }
  ellipse(c,0,-23,9,3,'#38574c');ellipse(c,0,-25,10,3,'#516f5e');
  poly(c,[[-9,-26],[-5,-30],[0,-32],[6,-29],[9,-26],[3,-24],[-4,-24]],'#6e8970');
  line(c,[-7,-27],[0,-31],'#b1a57f');pix(c,-1,-35,2,4,'#656c57');pix(c,0,-35,1,1,'#dbbd80');
  pix(c,-7,-2,13,2,'#627d68');
}
function drinkingTap(c){
  plane(c,-.45,-.3,.9,.69,0,'#b8b5a0');
  box(c,-.19,-.19,.38,.38,0,3,'#aab5a2','#899c89','#697d70');
  box(c,-.14,-.14,.28,.28,3,10,'#a0b6a1','#749185','#4b716b');
  ellipse(c,0,-13,6,3,'#4e7169');ellipse(c,0,-15,7,3,'#bdc7a9');ellipse(c,0,-15,4,2,'#68867d');
  pix(c,-2,-21,2,6,'#47665c');pix(c,-1,-22,4,2,'#b8a36c');pix(c,2,-21,2,2,'#e3c980');
  ellipse(c,3,0,5,2,'#8f9a87');ellipse(c,3,-1,3,1,'#617e73');
}
function newspaperStand(c,v){
  shadow(c,-.03,-.08,1.05,.55);
  for(const x of [.06,.82])for(const y of [0,.31])rod(c,[x,y,0],[x,y,6],'#414f49');
  box(c,0,-.04,.93,.43,4,3,'#a59374','#667669','#4e6058');
  for(const x of [.03,.33,.63]){
    box(c,x,.03,.26,.26,7,3,'#e2d8ba','#b6ae94','#8d9989');
    rod(c,[x+.02,.10,10],[x+.25,.10,10],v%2?'#936454':'#627d78');
  }
  face(c,[[0,-.03,6],[.91,-.03,6],[.91,-.03,18],[0,-.03,18]],'#53746e');
  for(let i=0;i<3;i++){
    const x=.04+i*.29;face(c,[[x,0,8],[x+.24,0,8],[x+.24,0,16],[x,0,16]],['#dbcca6','#d6c09b','#c1c1a8'][i]);
    for(const h of [11,13,15])rod(c,[x+.02,0,h],[x+.22,0,h],h===15?'#826751':'#aba489');
  }
  box(c,-.06,-.12,1.05,.33,18,2,'#88a698','#537c72','#46655d');
}

const arts={stopPole,beacon,posterColumn,drinkingTap,newspaperStand,tree,market,lamp:lamppost,planter,bench,cafeSet,fountain,board,gardenBed,cargo,boat,quayPost,crane,railcar,shunter,workboat,shelter,clock,iron,basket,yardhouse,washing,kiosk,arch,festoon,cart,rescue,netRack,switchStand,gangway};
const images=new Map();
export function propLayer(project,state,o){
  const cut=(o.kind==='lamp'||o.kind==='yardhouse')&&(state.scene&&state.scene!=='court'?state.powerCut:powerOut(o.x,o.y,state));
  const v=o.v||0,night=o.kind==='lamp'&&!cut&&(state.time<6||state.time>18.5),key=o.kind+v+night+detailArtReady();
  let image=images.get(key);
  if(!image){
    image=document.createElement('canvas');image.width=232;image.height=172;
    const c=image.getContext('2d');c.translate(82,103);
    if(o.kind==='tree'&&v>=5||!paintStreetDetail(c,o.kind,v))arts[o.kind](c,v,night);
    images.set(key,image);
  }
  image=seasonalSprite(image,o.kind,state.season,v);
  const pt=project(o.x,o.y),left=Math.round(pt[0]-82),top=Math.round(pt[1]-103);
  const depth=o.x+o.y+(o.sort||0),p=state.player;
  return {depth,image,left,top,draw(c){
    if(o.kind==='workboat')reflectedHull(c,project,o,state.reduced?0:state.t||0);
    if(p&&!state.seat&&depth>p.x+p.y+.03){const head=project(p.x,p.y,state.riding?38:32);c.globalAlpha*=sceneryOpacity(image,head[0]-left,head[1]-top);}
    c.drawImage(image,left,top);
    if(o.kind==='fountain')spray(c,...pt,state.reduced?0:state.t||0);
    // The clock on the Central Avenue platform is deliberately stuck at three.
    if(o.kind==='clock')hands(c,pt,state.scene==='metro-central'?3:state.clockTime??state.time??3);
    if(o.kind==='tree'&&v>=5&&state.season!=='winter'){
      const blossom=state.season==='spring';
      for(let j=0;j<12;j++){
        const x=left+82+Math.sin(j*2.4+v)*Math.sqrt(j)*5;
        const y=top+67+Math.cos(j*2.4+v)*Math.sqrt(j)*4.3;
        pix(c,x-1,y,3,3,blossom?'#d38a89':'#843c29');
        pix(c,x-1,y,2,2,blossom?'#ffdbc8':v===6?'#efac40':'#e65932');
        pix(c,x-1,y,1,1,blossom?'#fff8ef':'#ffcc76');
      }
    }
    if(o.kind==='yardhouse'&&!cut)drawHouseLights(c,image,v,left,top,state);
    if(o.kind==='shunter'&&!state.reduced)exhaust(c,project,o,state.t||0);
  }};
}
