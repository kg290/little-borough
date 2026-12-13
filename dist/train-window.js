import {assetURL} from './asset-url.js';
import {drawPerson} from './actors.js';

const pictures=new Map();
function art(name){
  if(!pictures.has(name)){
    const image=new Image();
    image.src=assetURL('./art/train-'+name+'.webp',import.meta.url);
    pictures.set(name,image);
  }
  return pictures.get(name);
}
export function preloadTrain(portrait=false){
  const images=[art(portrait?'portrait':'cabin'),art('skyline')];
  return Promise.allSettled(images.map(image=>image.decode()));
}
const repeat=(n,d)=>n-Math.floor(n/d)*d;
function rect(g,x,y,w,h,color){
  g.fillStyle=color;
  g.fillRect(Math.round(x),Math.round(y),w,h);
}
function light(g,x,y,r,colour){
  const glow=g.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,colour);glow.addColorStop(1,'#ffbc4700');
  g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);
}
function lamp(g,x,y){
  rect(g,x-2,y,5,202-y,'#101b32');
  rect(g,x+1,y,1,191-y,'#384460');
  rect(g,x-4,183,9,21,'#111c34');
  rect(g,x-5,y,11,18,'#142036');
  rect(g,x-7,y+1,15,3,'#262d43');
  rect(g,x-3,y-3,7,4,'#141e32');
  rect(g,x,y-6,1,4,'#101932');
  rect(g,x-3,y+5,7,10,'#ffb14f');
  rect(g,x-2,y+5,4,8,'#fff4ab');
  rect(g,x-3,y+17,7,1,'#9e7146');
  light(g,x,y+10,23,'#ffa44184');
}

// The lamps, iron fence, passing platform and quay each occupy a different depth.
function river(g,image,t,width){
  const x=-Math.floor(repeat(35+t*18,600));
  for(let left=x;left<width;left+=600){
    g.drawImage(image,left,0,600,200);
    for(let i=0;i<16;i++){
      const y=156+(i*13)%42;
      const shift=Math.round(Math.sin(i*7+t*1.8)*1.5);
      g.drawImage(image,0,y*image.height/200,image.width,image.height/200,left+shift,y,600,1);
    }
  }
  // Lit launch below the embankment, drifting against the view.
  const boat=Math.round(width-repeat(t*12+108,width+64));
  rect(g,boat,171,44,3,'#101c31');rect(g,boat+4,174,36,3,'#0e182a');
  rect(g,boat+9,163,24,8,'#2a324b');rect(g,boat+7,162,28,2,'#182235');
  for(let j=0;j<4;j++)rect(g,boat+11+j*5,165,3,3,'#ffd488');
  rect(g,boat+15,155,2,8,'#20263e');rect(g,boat+15,155,2,2,'#f88257');
  for(let j=0;j<7;j++)rect(g,boat+8+j*8+Math.sin(t*3+j)*3,178+j%3,7,1,'#80c6ec73');
}

function platform(g,x,t){
  g.save();g.translate(Math.round(x),0);
  rect(g,0,166,692,36,'#222c42');rect(g,0,166,692,2,'#f8b767');
  rect(g,0,171,692,2,'#58607a');rect(g,0,184,692,5,'#161c31');
  for(let i=0;i<690;i+=46)rect(g,i,189,2,12,'#363c53');
  rect(g,0,18,692,12,'#19243c');rect(g,-5,16,702,2,'#788199');
  rect(g,0,29,692,4,'#10172a');rect(g,0,27,692,1,'#b38054');
  for(let i=3;i<692;i+=9){
    rect(g,i,22,2,2,'#384058');rect(g,i,165,4,1,'#bab4a5');
  }
  for(let i=22;i<695;i+=108){
    rect(g,i,33,7,133,'#101d30');rect(g,i+2,33,1,131,'#46516a');
    rect(g,i-3,153,13,13,'#171f33');rect(g,i-3,149,13,4,'#36425d');
    for(const y of [44,47,145]){
      rect(g,i-2,y,11,2,'#2c4056');rect(g,i-1,y,7,1,'#bd9457');
    }
    for(let j=0;j<18;j++){
      rect(g,i-j,32+18-j,3,2,'#1d273b');rect(g,i+4+j,32+18-j,3,2,'#1d273b');
    }
    rect(g,i+37,32,41,4,'#b98d5e');rect(g,i+38,33,39,2,'#ffefbf');
    light(g,i+56,38,51,'#ffc46a48');
    if(i===238||i===454)continue;
    for(const leg of [28,78])rect(g,i+leg,155,3,11,'#131b2b');
    for(let row=0;row<3;row++)rect(g,i+23,141+row*4,62,3,'#61473d');
    rect(g,i+21,154,66,3,'#282337');rect(g,i+21,153,66,1,'#b17848');
  }
  drawPerson(g,[96,164],{kind:'sailor',fx:-1,fy:0});
  drawPerson(g,[278+Math.sin(t*.52)*9,165],{kind:'post',fx:Math.cos(t*.52),fy:.1,step:t*4,moving:true});
  drawPerson(g,[489,165],{kind:'reader',fx:1,fy:1});
  for(const k of [104,461,475]){
    rect(g,k+4,151,6,6,'#241a22');rect(g,k+5,152,4,2,'#a88257');
    rect(g,k,154,13,11,'#412739');rect(g,k+1,155,11,8,'#9b573b');
    rect(g,k+3,155,1,8,'#392536');rect(g,k+9,155,1,8,'#392536');
    rect(g,k+5,158,3,1,'#ffc675');
  }
  // A double-sided enamel platform clock.
  rect(g,362,31,3,23,'#191e32');
  g.translate(363,63);
  for(const [r,colour] of [[15,'#171d2b'],[13,'#ac8153'],[11,'#ffdd9e']]){
    g.fillStyle=colour;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
  }
  for(let i=0;i<12;i++)rect(g,9*Math.sin(i*Math.PI/6),9*Math.cos(i*Math.PI/6),1,1,'#6e513a');
  rect(g,0,-8,1,9,'#323148');
  for(let i=0;i<6;i++)rect(g,-i,-i,2,2,'#403344');
  g.restore();
}

function trackside(g,t,width){
  for(let x=190-repeat(t*53,294);x<width+22;x+=294)lamp(g,x,109);
  const station=width+1100-repeat(t*92,4500);
  if(station<width&&station> -700)platform(g,station,t);
  rect(g,0,193,width,7,'#131d32');rect(g,0,193,width,1,'#46506b');
  rect(g,0,187,width,2,'#12182a');
  for(let u=-repeat(t*141,43);u<width;u+=43)rect(g,u,186,3,12,'#0d1425');
  for(let u=-repeat(t*141+91,757);u<width+24;u+=757){
    rect(g,u,0,7,201,'#0d1528');rect(g,u+6,0,2,201,'#24324b');
    rect(g,u-4,19,16,6,'#172039');rect(g,u-3,38,12,3,'#a67e55');
    rect(g,u-3,182,14,18,'#0a1220');
  }
}

function glass(g,t,width){
  // Reflections and condensed beads remain on the glass as the city passes.
  for(let n=0;n<width*.44;n++){
    const travel=t*(61+n%7*8);
    const x=repeat(n*169.83-travel,width);
    const y=repeat(n*83.27+travel*.47,200);
    rect(g,x,y,2,1,'#afd5ed52');rect(g,x+2,y-1,2,1,'#c2d8ec28');
    if(n%4===0)rect(g,x+4,y-2,2,1,'#d6deed21');
  }
  for(let n=0;n<width*.32;n++){
    const x=repeat(n*87.21,width);
    const y=repeat(n*173.2+t*(n%5===0?7.1:.45),200);
    rect(g,x,y,1,2,'#0a163c60');rect(g,x,y-1,1,1,'#e9f4ff9c');
    if(n%5===0)rect(g,x,y-6,1,5,'#cedcf228');
  }
  rect(g,width*.27,10,Math.round(width*.46),3,'#f8bb6430');
  rect(g,width*.28,11,Math.round(width*.44),1,'#fff2bc29');
  light(g,7,70,35,'#f8be655c');light(g,width-7,70,35,'#f8be655c');
}

function steam(g,x,y,unit,t){
  for(let i=0;i<3;i++){
    const age=repeat(t*.38+i/3,1);
    for(let k=0;k<10;k++){
      const a=age-k*.028;
      if(a<=0)continue;
      const px=x+unit*(Math.sin(t*1.9+a*12+i)*3+Math.cos(a*6)*3+i*4-5);
      g.globalAlpha=Math.sin(a*Math.PI)*(1-k*.085)*.4;
      rect(g,px,y-a*33*unit,Math.ceil(unit*(1.2+a)),Math.ceil(unit*1.35),'#fff1d4');
    }
  }
  g.globalAlpha=1;
}

export function drawTrain(g,t,reduced){
  const {width,height}=g.canvas,portrait=width/height<1.15;
  const cabin=art(portrait?'portrait':'cabin'),sky=art('skyline');
  if(reduced)t=0;
  g.save();
  g.imageSmoothingEnabled=false;
  rect(g,0,0,width,height,'#101833');
  const ratio=portrait?9/16:16/9;
  const w=Math.ceil(Math.max(width,height*ratio))+6;
  const h=Math.ceil(Math.max(height,Math.min(width/ratio,height*(portrait?2.08:1.19))))+6;
  const dx=Math.round((width-w)*.5+Math.sin(t*1.12)*1.1);
  const dy=Math.round((height-h)*(portrait?.451:.47)+Math.sin(t*2.1)*.78+Math.sin(t*5.8)*.31);
  const top=Math.floor(dy+h*(portrait?.294:.148)),bottom=Math.ceil(dy+h*(portrait?.555:.662));
  const left=Math.floor(dx+w*.143),right=Math.ceil(dx+w*.857);
  const unit=(bottom-top)/200,span=(right-left)/unit;
  if(sky.naturalWidth){
    g.save();g.translate(left,top);g.scale(unit,unit);
    g.beginPath();g.rect(0,0,span,200);g.clip();
    river(g,sky,t,span);trackside(g,t,span);glass(g,t,span);
    g.restore();
  }
  if(cabin.naturalWidth){
    g.drawImage(cabin,dx,dy,w,h);
    const lampY=dy+h*(portrait?.226:.055);
    g.globalAlpha=.43+Math.sin(t*.83)*.08;
    light(g,width/2,lampY,w*.29,'#ffac3c70');
    g.globalAlpha=1;
    steam(g,dx+w*(portrait?.335:.368),dy+h*(portrait?.606:.728),unit,t);
  }
  g.restore();
}
