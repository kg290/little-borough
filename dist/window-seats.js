import {assetURL} from './asset-url.js';

const artwork=new Map();
export function preloadWindowSeat(place){
  if(!artwork.has(place)){
    const image=new Image();
    image.src=assetURL('./art/window-'+place+'.webp',import.meta.url);
    artwork.set(place,image);
  }
  return artwork.get(place);
}

const mod=(n,m)=>n-Math.floor(n/m)*m;
const wave=t=>Math.sin(t)*.5+.5;
function glow(g,x,y,r,color,amount){
  const bloom=g.createRadialGradient(x,y,0,x,y,r);
  bloom.addColorStop(0,color);bloom.addColorStop(1,'#ffbd5700');
  g.save();g.globalAlpha*=amount;g.fillStyle=bloom;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
}
function polygon(ctx,points){
  ctx.moveTo(points[0][0],points[0][1]);
  for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
  ctx.closePath();
}

// Glass outlines in the 1440 × 810 paintings. Traffic passes behind the
// window frames, customers, pendant shades, desk lamp and quilt.
function glass(ctx,cafe){
  ctx.beginPath();
  if(cafe){
    polygon(ctx,[[224,173],[224,132],[237,102],[263,77],[286,64],[1030,64],[1030,430],[297,430],
      [295,401],[284,367],[277,360],[281,331],[273,280],[251,248],[273,236],[279,207],[256,185],[244,173]]);
    polygon(ctx,[[1048,64],[1231,64],[1267,94],[1284,128],[1290,175],[1290,331],[1267,347],[1244,343],
      [1239,295],[1230,275],[1183,265],[1161,276],[1154,301],[1158,326],[1132,343],[1107,369],
      [1103,396],[1070,396],[1063,411],[1065,430],[1048,430]]);
    polygon(ctx,[[305,53],[340,29],[394,9],[442,0],[1030,0],[1030,53]]);
    polygon(ctx,[[1048,0],[1117,0],[1168,11],[1219,53],[1048,53]]);
    ctx.clip();
    ctx.beginPath();ctx.rect(0,0,1440,810);
    for(const [x,y,r] of [[377,147,49],[757,121,74],[1165,148,49]]){
      polygon(ctx,[[x-4,0],[x+4,0],[x+6,y-r-14],[x+18,y-r+2],[x+20,y-r+15],
        [x+r*.75,y-r*.60],[x+r,y-11],[x+r,y+3],[x+r*.43,y+11],
        [x-r*.43,y+11],[x-r,y+3],[x-r,y-11],[x-r*.75,y-r*.60],
        [x-20,y-r+15],[x-18,y-r+2],[x-6,y-r-14]]);
    }
    ctx.clip('evenodd');
  }else{
    polygon(ctx,[[246,23],[475,23],[475,484],[287,484],[302,467],[290,437],[271,421],[246,415]]);
    ctx.rect(491,23,533,461);
    polygon(ctx,[[1040,23],[1234,23],[1234,425],[1200,432],[1174,450],[1158,484],[1040,484]]);
    ctx.clip();
  }
}

const cars=new Map();
function vehicle(index){
  if(cars.has(index))return cars.get(index);
  const canvas=document.createElement('canvas');
  const van=index===2,taxi=index===1;
  canvas.width=van?106:93;canvas.height=40;
  const g=canvas.getContext('2d');
  const ink='#161f30',trim='#b8ad90',glass='#354a57';
  const [body,shade,glint]=[
    ['#35606a','#243b49','#78a19f'],['#d08a38','#814933','#ffd57c'],
    ['#698b74','#344959','#b0c3a3'],['#994347','#4c2c3b','#d78169']
  ][index];
  function box(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h);}
  const end=canvas.width-3;
  box(4,18,end-5,14,ink);box(8,15,end-13,18,ink);box(end-7,19,7,12,ink);
  box(6,18,end-10,11,body);box(6,25,end-9,6,shade);box(4,26,end-3,1,trim);
  if(van){
    box(3,2,65,30,ink);box(5,4,62,25,body);box(5,4,62,5,glint);
    box(8,10,56,1,trim);box(8,12,56,12,shade);box(9,12,54,11,body);
    for(let i=0;i<6;i++)box(12+i*9,13,1,9,glint);
    box(5,24,62,2,trim);box(68,8,13,11,body);
  }else{
    box(21,6,39,12,ink);box(24,5,32,2,glint);box(16,11,50,8,ink);
    box(12,15,56,5,body);
    for(let i=0;i<7;i++){
      box(22-i,7+i,3,5,glint);box(59+i,7+i,3,5,ink);
    }
    box(21,9,15,8,glass);box(24,8,12,1,'#acc7c8');
    box(23,10,6,6,'#b99768');box(28,11,6,6,'#3e444a');
    if(taxi){box(32,1,11,5,ink);box(33,2,9,3,'#ffda71');}
  }
  const cabin=van?70:40;
  box(cabin-2,7,19,12,ink);box(cabin,9,15,8,glass);
  box(cabin,9,12,2,'#c5b997');box(cabin+2,11,9,5,'#a28964');
  box(cabin+6,11,4,5,'#312d36');box(cabin+4,15,8,3,ink);
  for(let i=0;i<10;i++){
    box(cabin+16,8+i,i+1,1,glass);
    box(cabin+16+i,8+i,3,2,i<7?'#bbd3cd':glint);
  }
  for(let i=0;i<3;i++){
    box(cabin+12-i,9+i*2,1,2,'#cae9dd88');
    if(!van)box(34-i,9+i*2,2,2,'#9ab9ba73');
  }
  box(cabin-1,19,1,11,shade);box(cabin+19,19,1,10,shade);
  box(cabin,21,5,1,trim);box(cabin+16,16,6,3,ink);
  box(cabin-1,18,end-cabin-4,1,glint);box(end-7,19,6,2,glint);
  box(end-4,21,4,4,'#f9cd70');box(end-4,21,4,2,'#fff8cb');
  box(4,20,4,4,'#e35637');box(4,20,4,1,'#ffb26d');
  box(2,28,10,2,trim);box(end-10,28,12,2,trim);
  if(!van){
    box(5,17,19,2,glint);box(19,18,18,1,glint);box(21,21,5,1,trim);
    if(taxi)for(let k=0;k<19;k++)box(21+k*2,23+k%2,2,1,ink);
  }
  for(const x of [18,end-16]){
    for(const [radius,tint] of [[7,shade],[6,ink],[4,'#484d56'],[3,trim],[2,'#6d767d']]){
      g.fillStyle=tint;g.beginPath();g.arc(x,32,radius,0,Math.PI*2);g.fill();
    }
    box(x-1,29,3,1,'#e6d8bd');box(x-2,30,1,2,'#d9ccad');
  }
  cars.set(index,canvas);return canvas;
}
function traffic(g,x,y,scale,dir,index,t){
  if(x<70||x>1430)return;
  const image=vehicle(index);
  const half=image.width/2;
  g.save();g.translate(Math.round(x),y);g.scale(dir*scale,scale);
  g.imageSmoothingEnabled=false;
  g.fillStyle='#15213899';g.fillRect(-half+4,-4,image.width-6,5);
  // Shallow reflected streaks break up against the seams of the wet pavement.
  for(let n=0;n<13;n++){
    const shift=Math.round(Math.sin(t*8+n*2)*3);
    g.globalAlpha=.4-.028*n;
    g.drawImage(image,0,34-n*2,image.width,2,-half+shift,n,image.width,1);
    g.fillStyle=n%3?'#ffd576':'#fff7be';g.fillRect(half-11+shift,n,8,1);
    g.fillStyle='#ef6242';g.fillRect(5-half-shift,n,4,1);
  }
  g.globalAlpha=1;
  g.drawImage(image,-half,-39);
  g.fillStyle='#eee6bd';
  for(const hub of [18-half,half-19]){
    const rotation=t*17;
    g.fillRect(hub+Math.round(Math.cos(rotation)*2),-7+Math.round(Math.sin(rotation)*2),1,1);
  }
  glow(g,half-5,-16,15,'#ffde86',.76);
  glow(g,half+4,-1,24,'#ffbe54',.21);
  glow(g,5-half,-17,10,'#ee542b',.53);
  for(let k=0;k<26;k++){
    const a=mod(k*.37+t*3,1);
    g.fillStyle=k%3?'#aecde44e':'#fff0cb72';
    g.fillRect(k%2?half-23-13*a:17-half-19*a,-a*(1-a)*(11+k%6),2,1);
  }
  g.restore();
}
function rain(g,t,cafe){
  const count=cafe?224:510;
  g.save();g.lineWidth=cafe?1:1.3;
  for(let layer=0;layer<3;layer++){
    g.strokeStyle=['#9fcaf44d','#cce3fb64','#dbe9f388'][layer];
    g.beginPath();
    for(let i=layer;i<count;i+=3){
      const y=mod(i*149.72+t*(270+layer*96+i%11*8),560)-30;
      const x=211+mod(i*283.39-y*.105,1100);
      const length=6+layer*7+(i%13);
      g.moveTo(x,y);g.lineTo(x-1-layer,y+length);
    }
    g.stroke();
  }
  for(let i=0;i<(cafe?95:210);i++){
    // Some beads cling to the glass until their weight pulls them down.
    const age=mod(t/(6+i%8)+i*.6483,1);
    const fall=Math.max(0,age-.72)/.28;
    const x=Math.floor(214+mod(i*176.43,1080)+2*Math.sin(fall*9+i));
    const y=Math.floor(mod(i*111.88+fall*fall*(66+i%48)+age*4,510));
    const r=i%4===0?3:2;
    g.globalAlpha=Math.min(.8,age*6,(1-age)*9);
    if(fall>0){
      g.fillStyle='#d8effc52';g.fillRect(x,y-23*fall,1.5,23*fall);
    }
    g.fillStyle='#17263bc2';g.fillRect(x-1,y-1,r+1,r+2);
    g.fillStyle='#9dccea84';g.fillRect(x,y,r,r);
    g.fillStyle='#f5f7eddb';g.fillRect(x-1,y-1,2,1);
  }
  g.restore();
}
function outside(g,t,cafe){
  g.save();glass(g,cafe);
  const far=cafe?373:425,near=cafe?405:457;
  traffic(g,mod(408+t*194,1870)-60,far,1.39,1,0,t);
  traffic(g,mod(1438+t*194,1870)-60,far,1.44,1,2,t);
  traffic(g,1510-mod(590+t*259,2180),near,1.68,-1,1,t);
  traffic(g,1510-mod(1560+t*259,2180),near,1.67,-1,3,t);
  for(let i=0;i<88;i++){
    const pulse=wave(i*37+t*(4+i%6));
    const x=234+mod(i*103.88,1070);
    const y=far-20+mod(i*51.22,64);
    g.fillStyle=i%3?'#ffe0a1':'#ccdcfe';
    g.globalAlpha=.42*pulse*pulse;
    g.fillRect(x,y,2+13*pulse,1.4);
  }
  g.globalAlpha=1;
  if(cafe){
    glow(g,454,205,42,'#ffb34e',.09+.14*wave(t*1.7));
    glow(g,972,259,58,'#ffba56',.12+.12*wave(t*.89));
  }else{
    for(const [i,x] of [404,524,663,771,1007,1097].entries()){
      const y=[190,198,309,180,317,210][i];
      glow(g,x,y,55,'#ffc272',.19*wave(t*(.32+i*.04)+i*3));
    }
    // A single far-off aircraft light over the skyline.
    g.fillStyle='#ffd89d';g.globalAlpha=.72*wave(t*5);
    g.fillRect(570+mod(t*18,616),52+6*Math.sin(t*.35),3,2);g.globalAlpha=1;
  }
  rain(g,t,cafe);
  g.restore();
}
function steam(g,x,y,scale,t){
  g.save();g.translate(x,y);g.scale(scale,scale);
  for(let i=0;i<3;i++){
    const phase=mod(t*.32+i/3,1);
    for(let j=0;j<13;j++){
      const age=phase-j*.026;
      if(age<0)continue;
      const u=(i-1)*7+Math.sin(age*9+t*1.5+i)*8+age*9;
      const v=-age*85;
      g.globalAlpha=.28*Math.sin(Math.PI*age)*(1-j/15);
      g.fillStyle='#fff9de';
      g.fillRect(Math.round(u),Math.round(v),4+age*6,4);
    }
  }
  g.restore();
}
function apartment(g,image,t){
  // Only the upper ribcage lifts. The head, paws, tail and blanket stay put.
  const rise=Math.round(3.5*wave(t*1.86+.21*Math.sin(t*.54)));
  if(rise){
    g.save();g.beginPath();
    polygon(g,[[829,547],[996,542],[1017,613],[987,618],[952,615],[913,627],[870,637],[838,602]]);
    g.clip();g.drawImage(image,820,535,205,112,820,535-rise,205,112);g.restore();
  }
  steam(g,607,584,1.06,t);
  const fire=.53+.1*Math.sin(t*5)+.11*Math.sin(t*8.4);
  glow(g,1309,661,80,'#ff9528',fire);
  glow(g,1308,719,72,'#ff8923',fire*.49);
  glow(g,204,486,157,'#ffd05e',.11+.025*wave(t*1.08));
  for(const [i,x] of [1266,1301,1355,1400,1436].entries()){
    glow(g,x,[25,49,54,22,6][i],23,'#ffc749',.17+.22*wave(t*.81+i));
  }
  glow(g,1196,620,28,'#ffac36',.26+.1*wave(t*.77));
  g.fillStyle='#ffe89e';g.fillRect(1175+Math.floor(18*wave(t*.23)),615,2,7);
}

function notebook(g,t){
  g.save();g.beginPath();
  polygon(g,[[439,464],[686,453],[711,608],[463,628]]);g.clip();
  // A quiet second landscape on the laptop: birds, cottage lights, water
  // and a little launch crossing the screen at its own scale.
  for(let i=0;i<3;i++){
    const x=428+mod(t*11+i*18,330),y=503+Math.sin(t*.67+i)*4+i*3;
    const flap=Math.round(Math.sin(t*4+i));
    g.fillStyle='#2c5658';
    g.fillRect(x,y,2,1);g.fillRect(x-2,y+flap,2,1);g.fillRect(x+2,y+flap,2,1);
  }
  glow(g,648,546,19,'#ffec79',.08+.28*wave(t*1.15));
  for(let i=0;i<32;i++){
    const x=573+mod(i*43.71,140)+Math.sin(t*1.7+i)*3,y=583+mod(i*6.17,28);
    g.fillStyle=i%3?'#8dd5bc69':'#ffdd7a87';g.fillRect(x,y,2+4*wave(t*3+i),1);
  }
  const x=Math.round(575+mod(t*3.3,155));
  g.fillStyle='#143f43';g.fillRect(x,592,14,2);g.fillRect(x+3,588,7,4);
  g.fillStyle='#f8d680';g.fillRect(x+5,589,3,2);g.fillRect(x+4,596,6,1);
  g.restore();
}
function cafe(g,image,t){
  notebook(g,t);
  steam(g,835,563,1.02,t);
  steam(g,1267,397,.44,t+.64);
  steam(g,154,307,.7,t+1.1);
  const talk=mod(t,9.4);
  // The speaker lifts his palm from the wrist; the street behind it is
  // sampled at the same height to keep the painted lane markings aligned.
  if(talk<3.4){
    const angle=-.18*Math.sin(Math.PI*talk/3.4)*(.59+.41*wave(t*6.4));
    const hand=[[1224,387],[1225,374],[1233,363],[1238,359],[1241,363],[1237,371],[1246,369],
      [1261,364],[1268,366],[1272,376],[1266,383],[1245,394],[1234,395],[1230,403]];
    g.save();g.beginPath();polygon(g,hand);g.clip();
    g.drawImage(image,954,356,55,50,1221,356,55,50);g.restore();
    g.save();g.translate(1228,392);g.rotate(angle);g.translate(-1228,-392);
    g.beginPath();polygon(g,hand);g.clip();g.drawImage(image,1221,356,55,50,1221,356,55,50);g.restore();
  }
  if(talk<3.4&&Math.sin(t*16)>.32){
    g.fillStyle='#823a29';g.fillRect(1227,326,6,2);
  }
  if(talk>4.2&&talk<7.9&&Math.sin(t*13)>.24){
    g.fillStyle='#802f26';g.fillRect(1348,328,8,3);
  }
  if(mod(t+1.8,4.25)<.13){
    g.fillStyle='#edaa7a';g.fillRect(1355,309,7,5);
    g.fillStyle='#582a23';g.fillRect(1355,312,7,2);
  }
  glow(g,152,655,65,'#ffae36',.31+.12*wave(7.3*t)+.06*Math.sin(t*11));
  glow(g,152,721,71,'#ff8c26',.10+.06*wave(7.3*t));
  glow(g,761,109,133,'#ffc366',.09+.04*wave(t*1.08));
}

export function drawWindowSeat(ctx,place,t,reduced){
  const image=preloadWindowSeat(place);
  const {width,height}=ctx.canvas;
  const isCafe=place==='cafe';
  if(!image.naturalWidth){
    ctx.fillStyle=isCafe?'#31483f':'#292a42';
    ctx.fillRect(0,0,width,height);
    return;
  }
  const scale=Math.max(width/1440,height/810);
  ctx.save();
  ctx.translate((width-1440*scale)*(isCafe?.518:.512),(height-810*scale)*.56);
  ctx.scale(scale,scale);
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(image,0,0,1440,810);
  if(!reduced){
    outside(ctx,t,isCafe);
    if(isCafe)cafe(ctx,image,t);
    else apartment(ctx,image,t);
  }
  ctx.restore();
}

