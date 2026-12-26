import {iso,pix,line,poly,plane} from './district-props.js';
import {playPitch} from './world.js';
import {glow,surface} from './baner-canvas.js';
import {drawPerson} from './baner-people.js';
import {drawNames} from './baner-nameplates.js';
import {paintFurnitureDetail,furnitureArtReady,paintPrint} from './furniture-details.js';
import {aisles} from './baner-flat-plan.js';
import {bar,panel,box,spot,wood,pine,flatShell,rail,shafts} from './baner-flat-shell.js';

const dark=['#675648','#49362c','#372931'];
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const target=(item,id,x,y,z,w,h)=>item.push({id,at:iso(x,y,z),w,h});
function smoke(g,x,y,t){
  for(let i=0;i<3;i++){
    const p=(t*12+i*4)%12;
    pix(g,x+2*Math.sin(p*.63),y-p,2,3,'#fff3d4ae');
  }
}

function doorway(g,door,ring){
  box(g,13.9,3.58,.28,.86,0,54,wood);
  box(g,13.88,4.35,.33,.21,0,49,dark);
  box(g,13.88,6.36,.33,.18,0,49,dark);
  box(g,13.87,4.34,.37,2.22,47,3,wood);
  if(door){
    box(g,14,4.42,1.87,.15,0,46,wood);
    panel(g,14.19,4.58,15.71,4.58,6,36,'#783c2b');
    panel(g,14.28,4.58,15.62,4.58,7,34,'#b46d3d');
    pix(g,...iso(15.58,4.61,19),3,3,'#ffd894');
  }else{
    box(g,13.98,4.56,.12,1.8,0,46,dark);
    for(const [z,h] of [[5,12],[20,22]]){
      panel(g,14.11,4.69,14.11,6.23,z,h,'#d2844d');
      panel(g,14.13,4.76,14.13,6.15,z+1,h-2,'#9a512f');
      for(let i=0;i<3;i++)bar(g,[14.14,4.91+i*.49,z+1],[14.14,4.91+i*.49,z+h-1],'#6a352688');
    }
    panel(g,14.15,5.95,14.15,6.17,15,10,'#5d3926');
    pix(g,...iso(14.15,6.12,20),5,2,'#ffc369');
    pix(g,...iso(14.15,5.95,18),1,2,'#d8aa58');
    pix(g,...iso(14.15,5.39,33),2,2,'#f1c853');
  }
  const [x,y]=iso(14.21,4.04,22);
  pix(g,x-2,y-3,4,7,'#412826');pix(g,x-1,y-2,2,3,ring?'#98ffe3':'#ffd16f');
  if(ring)glow(g,x,y,12,'#ffff68ba');
  g.save();g.translate(x,y-9);g.transform(1,-.5,0,1,0,0);
  pix(g,-7,-8,14,10,'#66331e');pix(g,-6,-7,12,8,'#3c3d38');
  g.font='bold 7px sans-serif';g.fillStyle='#ffdf91';g.fillText('5B',-5,0);g.restore();
}

function lift(g,open){
  box(g,14.27,.03,2.45,.22,0,55,pine);
  panel(g,14.52,.275,16.48,.275,0,46,'#1e302f');
  for(const x of [14.58-open*.68,15.54+open*.68]){
    const l=Math.max(14.58,x),r=Math.min(16.42,x+.89);
    panel(g,l,.3,r,.3,1,44,'#8e8981');
    panel(g,l+.03,.31,r-.03,.31,1,44,'#c3ae90');
    panel(g,l,.32,l+.07,.32,1,44,'#e2d7b8');
  }
  panel(g,15.02,.28,15.98,.28,48,5,'#364043');
  panel(g,15.13,.29,15.87,.29,49,3,'#fff19c');
  glow(g,...iso(15.5,.34,51),11,'#ffb6518a');
  panel(g,16.55,.31,16.76,.31,15,9,'#29363c');
  pix(g,...iso(16.61,.31,21),1,2,open>.3?'#76ffbc':'#ee754a');
}
function stairs(g){
  plane(g,16.33,4.42,1.67,3.08,.3,'#413836');
  for(let i=0;i<7;i++){
    const y=4.48+i*.38;
    plane(g,16.38,y,1.58,.34,.34,['#cab8a7','#b4a393','#a89285','#917672','#7d6562','#6d5959','#624d4c'][i]);
    bar(g,[16.38,y,1],[17.92,y,1],'#dfc6aa');
  }
  for(const x of [16.31,17.91]){
    for(let j=0;j<4;j++)bar(g,[x,4.46+j*.97,0],[x,4.46+j*.97,15-j*4],'#473932');
    bar(g,[x,4.42,15],[x,7.4,3],'#805645');bar(g,[x,4.42,16],[x,7.4,4],'#f2c093');
    box(g,x-.05,4.42,.11,.13,0,16,wood);
    spot(g,...iso(x,4.42,17),2,2,'#703e23');spot(g,...iso(x,4.42,18),1,1,'#ffc575');
  }
}
function shower(g,on,t){
  plane(g,10.95,.15,1.4,1.4,1,'#c4d6cd');
  bar(g,[11.5,.16,9],[11.5,.16,42],'#c9914c');
  bar(g,[11.5,.16,42],[11.5,.68,42],'#f4be6e');
  const [x,y]=iso(11.5,.64,40);
  spot(g,x,y,5,2,'#7e583d');spot(g,x,y-1,4,1,'#ffdb9c');
  if(on)for(let i=0;i<10;i++){
    const dy=(i*9+t*37)%34;
    pix(g,x-5+i,y+dy,1,4,'#d8f8ffee');
  }
  for(const a of [10.93,12.33]){
    panel(g,a,.17,a,1.54,0,43,'#d4fbfe52');
    bar(g,[a,.17,43],[a,1.54,43],'#fff7d0');bar(g,[a,1.54,0],[a,1.54,43],'#719596');
  }
  panel(g,10.94,1.55,12.3,1.55,1,41,'#e6fdff42');
  bar(g,[10.94,1.55,42],[12.3,1.55,42],'#d4f3e5');
}
function picture(g,x,y,w,image){
  const [u,v]=iso(x,y,y?30:56);
  g.save();g.translate(Math.round(u),Math.round(v));g.transform(1,.5,0,1,0,0);
  if(y)g.scale(.5,.5);
  const width=Math.round(w*16);
  pix(g,0,0,width,19,'#4e2b20');pix(g,1,1,width-2,17,'#ecb560');pix(g,2,2,width-4,15,'#fff3cf');
  if(image?.width&&image.height){
    const scale=Math.max((width-6)/image.width,13/image.height),sw=(width-6)/scale,sh=13/scale;
    g.drawImage(image,(image.width-sw)/2,(image.height-sh)/2,sw,sh,3,3,width-6,13);
  }else if(!paintPrint(g,1,[3,3],[width-3,3],13)){
    pix(g,3,3,width-6,13,'#748a77');spot(g,12,8,3,3,'#ffcd70');
    pix(g,3,12,width-6,4,'#375d61');
  }
  g.restore();
}
function wallClock(g,time,frame){
  const [x,y]=iso(frame?.[0]>7&&!frame[1]?6.5:9.78,.15,48);
  g.save();g.translate(x,y);g.transform(1,.5,0,1,0,0);
  spot(g,0,0,8,8,'#602d20');spot(g,0,0,7,7,'#d39146');spot(g,0,0,6,6,'#ffe7b4');
  for(let i=0;i<12;i++)pix(g,5*Math.sin(i*Math.PI/6),5*Math.cos(i*Math.PI/6),1,1,'#8e542e');
  const hand=(t,n,c)=>line(g,[0,0],[n*Math.sin(t*2*Math.PI),-n*Math.cos(t*2*Math.PI)],c);
  hand(time/12,3,'#4b2d28');hand(time,5,'#88362b');g.restore();
}
function television(g,channel,t,rain){
  box(g,5.25,.16,2.21,1,0,10,wood);
  for(let i=0;i<5;i++)box(g,5.39+i*.17,1.07,.13,.1,2,5+i%2*2,[...wood.slice(0,1),i%2?'#446264':'#edd19b','#3f342d']);
  const [u,v]=iso(5.28,.54,33);
  g.save();g.translate(u,v);g.transform(1,.5,0,1,0,0);
  pix(g,0,0,35,21,'#201d24');pix(g,1,1,33,18,['#344348','#4a9bbf','#498342','#242547'][channel]);
  if(channel===1){
    spot(g,12,8,4,4,'#fcbb47');
    for(let i=0;i<3;i++)spot(g,14+i*3,9-i%2,4,3,'#fff6df');
    if(rain)for(let i=0;i<4;i++)pix(g,11+i*4,12+(i+t*8)%4,1,2,'#acf0ff');
    pix(g,22,2,9,2,'#258394');pix(g,22,6,7,1,'#fff');
  }else if(channel===2){
    pix(g,17,1,1,17,'#acdc99');pix(g,2,4,4,10,'#d5e0c7');pix(g,29,4,4,10,'#d5e0c7');
    for(let i=0;i<6;i++)pix(g,8+i*3+Math.sin(t+i)*3,4+i*5%12,2,3,i%2?'#ce342a':'#dce6e4');
    pix(g,17+Math.cos(t*2)*11,10+Math.sin(t)*4,2,2,'#fff');
  }else if(channel===3){
    for(let i=0;i<7;i++){
      const h=5+i*7%12;
      pix(g,2+i*4,19-h,4,h,'#6b4b68');
      for(let j=2;j<h-2;j+=3)pix(g,3+i*4,19-j,2,1,'#ffda69');
    }
  }else{
    pix(g,2,2,2,16,'#405459');
    for(let i=0;i<17;i++)pix(g,19-i*.55,1+i,i%3?4:3,1,'#415255');
    for(let i=0;i<17;i++)pix(g,25-i*.55,1+i,1,1,'#486067');
  }
  pix(g,31,19,2,1,channel?'#38c482':'#e7624d');
  g.restore();
}

function dining(g,meal){
  for(const x of [3.57,5.55])for(const y of [6.31,7.54])box(g,x,y,.14,.12,0,11,wood);
  box(g,3.53,6.34,2.23,1.34,8,3,['#b77745','#8d4326','#623123']);
  box(g,3.46,6.26,2.4,1.5,11,2,wood);
  for(let i=0;i<6;i++)bar(g,[3.46,6.32+i*.26,13],[5.86,6.32+i*.26,13],i%2?'#9148236b':'#ffde968d');
  bar(g,[3.46,7.77,13],[5.86,7.77,13],'#ffdda1');
  plane(g,4.36,6.24,.59,1.56,13.1,'#ffcc91');
  plane(g,4.44,6.24,.43,1.56,13.2,'#cf6443');
  const [a,b]=iso(5.5,7.36,13);
  spot(g,a,b,4,2,'#ad6833');spot(g,a,b-1,4,1,'#fff0c9');
  pix(g,a-2,b-5,4,4,'#5b8373');pix(g,a-2,b-5,2,3,'#9bcab2');pix(g,a-2,b-5,4,1,'#654130');
  pix(g,a+2,b-4,2,2,'#568d82');
  const [u,v]=iso(4.65,6.98,16);
  spot(g,u,v,8,4,'#5e351d');spot(g,u,v-1,7,3,'#ffdf8d');
  if(meal)spot(g,u,v-1,6,2,'#ffb322');
  else for(let i=-1;i<=1;i++){
    spot(g,u+i*3,v-3+i%2,3,2,i===0?'#cb3924':'#87a234');
    pix(g,u+i*3-1,v-4+i%2,1,1,'#fff8d3');
  }
}
function lamp(g,x,y,on){
  const [a,b]=iso(x+.28,y+.28);
  spot(g,a,b,6,3,'#563821');spot(g,a,b-1,5,2,'#bc7a3a');
  pix(g,a-1,b-28,3,27,'#74442b');pix(g,a,b-28,1,27,'#e4a157');
  for(let i=0;i<10;i++){
    const w=5+i*.43;
    pix(g,a-w,b-34+i,w*2,1,on?'#ffcd72':'#b3683f');
    pix(g,a-w,b-34+i,2,1,on?'#fff7c5':'#e2b372');
    pix(g,a+w-2,b-34+i,2,1,'#803727');
  }
  spot(g,a,b-24,9,2,'#7d4a2d');spot(g,a,b-24,7,1,on?'#fffcd2':'#e3bb82');
  if(on)glow(g,a,b-23,14,'#ffcf676e');
}
function clothes(g,t,laundry,rain){
  for(const x of [10.52,12.91]){
    bar(g,[x,13.22,0],[x,12.04,17],'#705746');
    bar(g,[x,11.96,0],[x,13.07,17],'#fce1bd');
    bar(g,[x,12.04,17],[x,13.07,17],'#cdbeac');
  }
  for(const y of [12.06,12.35,12.68,13.05])bar(g,[10.52,y,17],[12.91,y,17],'#fce8bc');
  if(laundry)for(let i=0;i<4;i++){
    const x=10.61+i*.56,l=i%2?10:13;
    const color=['#ffdda5','#d78855','#3b8f88','#a84840'][i];
    const y=13.06+(rain?0:Math.sin(t*2+i)*.05);
    panel(g,x,y,x+.49,y,17-l,l,color);panel(g,x,y,x+.49,y,18-l,1,'#ffebae');
    if(rain)panel(g,x,y,x+.49,y,17-l,l,'#3260705e');
    pix(g,...iso(x+.03,y,18),1,3,'#9a6440');
  }
}

function cat(g,x,y,t,pet){
  const [u,v]=iso(x,y,2),swish=2*Math.sin(t*2);
  spot(g,u,v,11,4,'#562d1f57');
  line(g,[u-5,v-3],[u-15,v-4+swish],'#b66132');
  line(g,[u-5,v-2],[u-15,v-3+swish],'#f7c085');
  spot(g,u-2,v-4,9,5,'#a95631');spot(g,u-3,v-4,8,4,'#f0a452');
  for(let k=0;k<3;k++)pix(g,u-7+k*4,v-8,2,3,'#cf7540');
  spot(g,u,v-2,6,2,'#fff2cf');
  const a=u+6,b=v-(pet?8:5);
  for(const i of [-4,3]){
    pix(g,a+i,b-6,3,4,'#cf7640');pix(g,a+i+1,b-5,1,2,'#ff946f');
  }
  spot(g,a,b,5,4,'#df8445');spot(g,a,b+1,4,3,'#ffefd0');
  for(const i of [-2,2])pix(g,a+i-1,b,2,pet?2:1,'#342724');
  pix(g,a,b+1,1,1,'#d45847');
  if(pet){
    pix(g,a-3,b-14,3,3,'#ed584f');pix(g,a+1,b-14,3,3,'#ed584f');
    pix(g,a-2,b-12,5,2,'#ed584f');pix(g,a,b-10,1,1,'#ed584f');
  }
}

function reflection(g,s){
  const [u,v]=iso(13.05,.07,23);
  g.save();g.beginPath();
  g.moveTo(u-6,v-21);g.lineTo(u+6,v-15);g.lineTo(u+6,v+3);g.lineTo(u-6,v-3);
  g.clip();g.globalAlpha=.76;
  drawPerson(g,[u,v+21],{kind:'player',avatar:s.avatar,outfit:s.outfit,fx:1,fy:1,reduced:s.reduced,t:s.t});
  g.restore();
  glow(g,u,v-9,14,'#ffe6b85a');
}

function itemArt(g,item,local,s,t,photo){
  const [id,kind,x,y,w,d]=item,{effects,flat,player}=local;
  const active=key=>effects[key]>s.t;
  switch(kind){
    case 'frame':picture(g,x,y,w,photo?.(flat.photo));return;
    case 'lift':lift(g,clamp(1.94-Math.hypot(player.x-15.5,player.y-.85),0,1));return;
    case 'stairs':stairs(g);return;
    case 'television':television(g,flat.tv,t,s.rain);return;
    case 'shower':shower(g,active('shower'),t);return;
    case 'rack':clothes(g,t,flat.laundry,s.rain);return;
    case 'lamp':lamp(g,x,y,flat.lamp);return;
    case 'dining':dining(g,flat.meal);return;
    case 'fridge':
      box(g,x,y,w,d,0,37,['#c6ded2','#65958c','#8cb8ab']);
      for(const [z,h] of [[1,23],[25,11]]){
        panel(g,x+w,y+.04,x+w,y+d-.04,z,h,'#57756d');
        panel(g,x+w,y+.08,x+w,y+d-.1,z+1,h-2,'#c5d7b6');
      }
      bar(g,[x+w,y+.76,16],[x+w,y+.76,22],'#514230');
      for(let i=0;i<flat.food;i++)pix(g,...iso(x+w,y+.24+i*.2,30),2,3,['#b94e30','#446f70','#e4942f'][i]);
      if(active('fridge')){
        panel(g,x+w,y+.06,x+w,y+d-.07,2,21,'#fff4b2');
        for(let z=6;z<21;z+=6)bar(g,[x+w,y+.06,z],[x+w,y+d-.07,z],'#749287');
        panel(g,x+w,y+.02,x+w+.93,y+.02,1,22,'#88af9f');
        glow(g,...iso(x+w,y+.5,10),17,'#ffef9777');
      }
      return;
    case 'shoes':
      box(g,x,y,w,d,0,12,wood);panel(g,x,y+d,x+w,y+d,2,7,'#472e28');
      for(let i=0;i<2;i++){
        pix(g,...iso(x+.12+i*.39,y+d,6),4,3,i?'#eead5d':'#b57354');
        box(g,x+.12+i*.32,y+.2,.27,.56,12,3,dark);
      }
      return;
    case 'umbrella':
      box(g,x,y,w,d,0,9,pine);
      for(let i=0;i<2;i++){
        const [a,b]=iso(x+.17+i*.26,y+.22,21+i*4);
        pix(g,a,b,1,14,'#352729');pix(g,a-1,b-1,3,2,'#7a4736');
        pix(g,a-2,b+5,5,11,i?'#b5573a':'#227673');pix(g,a,b+5,1,10,'#dcb479');
      }
      return;
  }
  const on=kind==='desk'?flat.computer:true;
  if(!paintFurnitureDetail(g,kind,x,y,w,d,on,iso,false,'home',0))box(g,x,y,w,d,0,9,wood);
  if(id==='kettle'){
    const [a,b]=iso(1.19,6.22,16);
    spot(g,a,b,7,3,'#50291b');spot(g,a,b-1,6,2,'#88683f');
    pix(g,a-7,b-4,15,2,'#362429');spot(g,a,b-3,6,2,'#6a3e2b');
    spot(g,a,b-4,6,2,'#a57854');spot(g,a,b-4,5,1,active('stove')?'#ffb91c':'#402f2d');
    if(active('tea'))smoke(g,...iso(.88,8.44,23),t);
    if(active('stove'))smoke(g,a,b-4,t);
  }else if(id==='computer'){
    const [u,v]=iso(11.92,9.14,28);
    g.save();g.translate(u,v);g.transform(1,.5,0,1,0,0);
    pix(g,-6,0,17,11,'#342e29');pix(g,-5,1,15,9,on?'#90b8bb':'#463d3a');
    if(on){
      pix(g,-4,2,13,2,'#3b7885');pix(g,-3,6,7,1,'#f9f5dd');pix(g,-3,8,10,1,'#f9f5dd');
    }
    g.restore();
  }else if(id==='mirror'&&active('mirror')){
    reflection(g,s);
  }else if(id==='garden'&&active('water')){
    for(let i=0;i<6;i++)pix(g,...iso(1.22+i*.08,11.54,34-(t*28+i*3)%17),1,3,'#94d8fc');
  }
}

function doorGlass(g,open){
  for(const [a,b] of [[.09,6.61],[9.29,13.91]]){
    panel(g,a,10.67,b,10.67,1,7,'#a9dbc940');
    bar(g,[a,10.67,8],[b,10.67,8],'#cba469');
  }
  for(const x of [6.58,9.11])box(g,x,10.58,.14,.19,0,19,pine);
  if(open)return;
  panel(g,6.69,10.71,9.09,10.71,1,32,'#8cd8dd71');
  for(let i=0;i<3;i++){
    const x=6.68+1.21*i;
    bar(g,[x,10.72,1],[x,10.72,33],'#2b5555');
    bar(g,[x+.04,10.72,1],[x+.04,10.72,33],'#b6cab1');
  }
  bar(g,[6.66,10.72,33],[9.13,10.72,33],'#faedd7');
  pix(g,...iso(7.67,10.72,20),2,7,'#614d3d');
}

// Native room pixels are sampled at 2x. This preserves the detail of the
// furnishing sheets and keeps the player's pixel grid aligned as we pan.
export function flatPainter({backdrop,photo,profileName}){
  let shell,trim,sceneKey,trimKey;
  return function paint(canvas,s,local){
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;
    const {player,flat,scene,door,effects,placing,target:goal}=local;
    const scale=Math.max(Math.min(width/555,height/343/playPitch),Math.min(width/246,height/402/playPitch),height/612,width/1050);
    const w=Math.round(width/scale),h=Math.round(height/(scale*playPitch));
    if(canvas.width!==2*w||canvas.height!==2*h){canvas.width=w*2;canvas.height=h*2;}
    const [lx,ly]=iso(player.x,player.y);
    const ox=Math.round(w<540?clamp(w/2-lx,w-300,244):w/2-28);
    const oy=Math.round(h<313?clamp(h*.54-ly,h-244,68):h/2-81);
    const g=canvas.getContext('2d');
    g.imageSmoothingEnabled=false;
    g.save();
    if(backdrop)backdrop(g,s);
    else pix(g,0,0,canvas.width,canvas.height,s.night>.4?'#243344':'#739697');
    g.restore();
    const t=s.reduced?0:s.t;
    const key=[s.night>.33,s.rain,flat.curtains].join('/');
    if(key!==sceneKey){shell=flatShell(s.night>.33,s.rain,flat.curtains);sceneKey=key;}
    if(trimKey!==flat.plants){
      trim=surface(924,346);const c=trim.getContext('2d');
      c.scale(2,2);c.translate(246,-65);rail(c,flat.plants);trimKey=flat.plants;
    }
    furnitureArtReady();
    g.save();g.scale(2,2);g.translate(ox,oy);
    g.drawImage(shell,-246,-81,shell.width/2,shell.height/2);
    shafts(g,s.time,s.rain,flat.curtains);
    wallClock(g,s.time,flat.layout.frame);
    if(flat.lamp&&flat.layout.lamp){
      const [x,y]=flat.layout.lamp;
      glow(g,...iso(x+.27,y+.27,7),58,'#ffb847ac');
    }
    const hits=[],layers=[];
    const add=(depth,run)=>layers.push({depth,run});
    for(const item of scene.items){
      const [id,kind,x,y,a,b,height]=item;
      if(kind!=='frame'&&id!=='stairs'){
        const [u,v]=iso(x+a*.56,y+b*.59);
        spot(g,u,v,(a+b)*7,Math.max(1,Math.round((a+b)*3)),'#5226193d');
      }
      const middle=id==='frame'&&y?23:x+y+(a+b)*.52;
      add(middle,()=>{
        const [u,v]=iso(x+a/2,y+b/2);
        const fades=id!=='frame'&&middle>player.x+player.y+.1&&
          Math.abs(lx-u)<(a+b)*5.8+3&&v>ly-32&&v-height-(a+b)*2<ly-13;
        if(fades)g.globalAlpha=.55;
        itemArt(g,item,local,s,t,photo);
        g.globalAlpha=1;
        if(id==='frame')target(hits,id,x+a*(y?.25:.5),y,y?25:46,y?11:20,y?8:16);
        else target(hits,id,x+a*.5,y+b*.5,height*.47,(a+b)*7.6,Math.max(8,height*.5+(a+b)*2.3));
        if(id==='kettle'){
          target(hits,'stove',1.19,6.22,20,12,10);
          target(hits,'kettle',.88,8.44,20,12,13);
        }
      });
    }
    add(18.9,()=>{
      if(player.x<14&&player.x-player.y>7.1&&player.y<5.9&&ly>101)g.globalAlpha=.45;
      doorway(g,door,effects.bell>s.t);
      g.globalAlpha=1;
      target(hits,'bell',14.21,4.03,23,7,9);
      target(hits,player.x>14?'door':'doorInside',14,5.39,22,16,25);
    });
    const {px:catX,py:catY}=local.cat;
    add(catX+catY,()=>{cat(g,catX,catY,t,effects.purr>s.t);target(hits,'cat',catX,catY,6,14,9);});
    add(18.65,()=>{
      doorGlass(g,flat.balconyOpen);
      target(hits,player.y>10.7?'glass':'balcony',8,10.72,flat.balconyOpen?5:17,19,flat.balconyOpen?10:19);
    });
    target(hits,'curtains',.1,2,48,24,12);
    // Low bathroom sill leaves fixtures visible in the cutaway.
    add(14.58,()=>{
      box(g,10.65,3.45,.86,.16,0,11,pine);
      box(g,12.92,3.45,1.09,.16,0,11,pine);
    });
    if(placing){
      for(let x=1;x<14;x++)for(let y=1;y<11;y++)pix(g,...iso(x,y,1),1,1,'#fff8dcbd');
      for(const [a,b,u,v] of aisles)plane(g,a,b,u-a,v-b,1,'#b4463889');
    }
    if(goal&&!s.photo){
      const [a,b]=iso(goal.x,goal.y);
      spot(g,a,b,7,4,'#fff0a5');spot(g,a,b,5,3,'#5e5437');
    }
    const names=[];
    const person=(p,self)=>{
      const depth=p.x+p.y+(p.seated?.48:.03);
      add(depth,()=>{
        const [x,y]=iso(p.x,p.y,p.z||0);
        if(!p.seated)spot(g,x,y,7,3,'#40242458');
        const outfit=typeof p.outfit==='number'?['red','teal','gold','violet'][p.outfit]:p.outfit;
        g.save();g.translate(x,y);g.scale(1.05,1.05);
        drawPerson(g,[0,0],{...p,kind:'player',outfit,reduced:s.reduced,t:s.t});
        g.restore();
        if(!self&&!s.photo&&!s.selfie&&p.name)names.push({x:x+ox,y:y+oy,text:p.name});
      });
    };
    if(!s.selfie)person({...player,outfit:s.outfit,avatar:s.avatar,sprinting:s.sprinting,tasting:effects.tasting},true);
    for(const peer of s.peers||[])if(peer.room==='crosswinds'&&peer.floor===0&&Number.isFinite(peer.x+peer.y))person(peer,false);
    layers.sort((a,b)=>a.depth-b.depth);
    for(const layer of layers)layer.run();
    // Full-height rear door signage is angled towards the shared landing.
    if(profileName){
      const [x,y]=iso(14.25,4.04,37);
      g.save();g.translate(x,y);g.transform(1,-.5,0,1,0,0);
      pix(g,-9,-5,19,7,'#553927');
      g.font='bold 5px sans-serif';g.fillStyle='#ffdc96';g.textAlign='center';
      g.fillText(profileName,0,0,17);g.restore();
    }
    g.globalAlpha=player.y>13.12?.45:1;
    g.drawImage(trim,-246,65,trim.width/2,trim.height/2);g.globalAlpha=1;
    if(s.rain){
      for(let i=0;i<75;i++){
        const a=iso((i*3.164)%14,10.8+(i*2.709)%3.59,((i*1.93-t*76)%39+39)%39);
        pix(g,a[0],a[1],.7,4,'#e4fff889');
      }
      for(let i=0;i<8;i++){
        const [x,y]=iso(i*1.73+.19,11.12+(i*1.64)%2.9);
        line(g,[x,y],[x+3+Math.round(2*Math.sin(t*5+i)),y],'#fff6dc87');
      }
    }
    if(s.night||s.rain)pix(g,-ox,-oy,w,h,'rgba(25,31,58,'+((s.night||0)*.34+(s.rain?.07:0))+')');
    if(s.night>.05||s.rain){
      for(const [x,y,z,r] of [[3.93,1.48,23,57],[11.23,9.45,23,58],[16.54,.78,39,57],[1,7.4,29,48]])
        glow(g,...iso(x,y,z),r,'#ffb75260');
      if(flat.lamp&&flat.layout.lamp)glow(g,...iso(...flat.layout.lamp,23),54,'#ffb84136');
    }
    if(effects.wake>s.t&&!s.reduced)pix(g,-ox,-oy,w,h,'rgba(28,29,47,'+(effects.wake-s.t)*.76+')');
    if(names.length){
      g.translate(-ox,-oy);
      drawNames(g,names,[lx+ox,ly+oy],w,h);
    }
    g.restore();
    function ground(x,y){
      const u=x*w-ox,v=y*h-oy;
      return [u/32+v/16,v/16-u/32];
    }
    function pick(x,y){
      const u=x*w-ox,v=y*h-oy;
      let best=1,id;
      for(const hit of hits){
        const score=((hit.at[0]-u)/hit.w)**2+((hit.at[1]-v)/hit.h)**2;
        if(score<=best){best=score;id=hit.id;}
      }
      return id;
    }
    return {ground,pick};
  };
}
