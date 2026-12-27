// East of Avenue Imperia. The counter and two menu signs are separate
// from the snack house so they sit on the verge at their own depths.
import {drawPerson} from './baner-people.js';
import {drawGreen} from './baner-green.js';
import {drawVehicle} from './baner-roads.js';

const red='#bd3827',cream='#fff2d8',ink='#262432';
const rect=c=>(x,y,w,h,colour)=>{c.fillStyle=colour;c.fillRect(x,y,w,h);};

function board(c,dish){
  const r=rect(c);
  c.scale(1.16,1.16);
  for(const x of [-5,5])r(x,-17,1,17,'#6c5244');
  r(-6,-17,12,15,'#6d3228');r(-6,-17,11.6,14.5,red);
  r(-6,-17,11.6,.35,'#ff977b');
  c.textAlign='center';c.font='bold 2.6px "Nirmala UI",sans-serif';c.fillStyle=cream;
  c.fillText(dish?'महाराष्ट्र':'अंतरा स्नॅक्स',0,-14.5,10.6);
  c.fillText(dish?'दालचा राईस':'अँड भोजनालय',0,-12,10.6);
  c.beginPath();c.ellipse(0,-9,4.8,2.4,0,0,7);c.fill();
  r(-3.8,-10,7.6,2.4,'#e6b363');r(.4,-10.6,3,3,'#91331c');
  r(1,-10,1,.6,'#ffac3d');r(-2.4,-9,.7,.7,'#4e702c');
  if(dish){
    c.fillStyle='#ffe058';c.font='bold 3.4px sans-serif';c.fillText('Rs. 30/-',0,-3.8,10);
  }else for(let i=0;i<3;i++)r(-4,-6+i,8-i,.45,cream);
  r(-3,-3.4,6,.5,cream);r(-3,-4,1,1.6,cream);
}

function umbrella(c,canvas){
  const r=rect(c);
  r(-.6,-27,1.3,27,'#544640');r(0,-27,.5,27,'#bdad93');
  for(let i=-14;i<=14;i++){
    const y=Math.floor(Math.abs(i)*.36);
    r(i,-27+y,1,6-y,'#392c30');
    r(i,-28+y,1,6-y,canvas[Math.min(3,Math.floor((i+14)/7))]);
    if(i%7===0)r(i,-28+y,1,6-y,'#3825203b');
  }
  r(-1,-29,2,1.5,'#654439');r(-14,-22,29,.75,'#d7bc9e');
}

function counter(c,t,n){
  const r=rect(c);
  r(-13,-12,26,12,'#27464d');r(-12,-10,24,9,'#b9ded5');
  r(-10,-9,20,7,'#648383');r(-8,-7,16,4,'#264865');
  for(let i=-6;i<7;i+=4)r(i,-7,3,3,i===2?'#e8923b':'#ded5ab');
  r(-14,-12,28,2,ink);r(-13,-12,26,1,'#e7d1a1');
  r(-12,-20,14,8,'#343a3d');r(-11,-19,12,6,n?'#de934d':'#9a7c5c');
  for(let i=-10;i<1;i+=4){
    r(i,-15,3,2,'#efae44');r(i+1,-16,2,1,'#ffdf87');r(i,-18,3,1.5,'#fac975');
  }
  r(-8,-19,1,6,'#bdedef90');r(-13,-21,16,1,'#c9d5ce');r(-12,-17,14,.65,'#e5ebd5');
  r(4,-17,7,5,'#717d77');r(5,-16,1,3,cream);r(3,-17,9,1,'#d1cec2');
  for(let j=0;j<3;j++){
    const f=(t*.62+j/3)%1;
    c.save();c.globalAlpha*=.78*(1-f);
    r(6+j+Math.sin(f*7+j),-18-f*7,1+f,2,cream);c.restore();
  }
}

export function eastMarket(c,p,s,add,visible,panel,sprite){
  if(!visible(88,68,550))return;
  const t=s.reduced?0:s.t||0,n=s.night>.4;
  for(const [x,y] of [[63,57],[66,61],[71,65],[76,66],[116,72],[120,73]])add.light?.(x,y,4,'#ffad50',.58);
  add.light?.(102,66,6,'#a2d5f5',.48);
  function plant(x,y,k,id,kind='tree'){
    if(kind!=='bush'&&kind!=='pot')add.treeShade?.(x,y,k*.86);
    if(add.vehicle&&s.player&&p(x,y)[2]<p(s.player.x,s.player.y)[2]-1.2)return;
    sprite(x,y,()=>{
      c.scale(k,k);
      if(!s.reduced&&kind==='palm')c.transform(1,0,.014*Math.sin(.95*t+id),1,0,0);
      drawGreen(c,id,kind,s.night);
    },115);
  }
  // Faded canvas umbrellas, a hot cabinet and roadside aluminium stockpot.
  panel(62.5,55.8,29,g=>umbrella(g,['#89a99d','#b1c2ad','#9bb5ad','#d9c8a1']),.96,.3);
  panel(62.7,56.4,26,g=>counter(g,t,n),.96,.3);
  panel(65.8,59.5,29,g=>umbrella(g,['#8c4039','#b75847','#cf7866','#a34f46']),.93,.35);
  panel(66.6,60.4,19,g=>{
    const r=rect(g);
    r(-9,-10,18,10,'#553a32');r(-8,-9,16,8,'#a9422a');
    r(-10,-11,20,2,'#3b3332');r(-5,-15,9,4,'#777c7b');
    r(-4,-14,1,3,'#ece3c8');r(-6,-15,11,1,'#e6d6ad');
    for(let i=0;i<3;i++)r(5+1.6*i,-13,1.2,2,'#eee0ca');
    r(7,-7,4,7,'#718b28');r(6,-7,6,1,'#aaba4e');
  },.8,.55);
  // The boards face approaching pedestrians along Baner Road.
  panel(66.8,61.5,14,g=>board(g,false),.96,-.29,20,'front-antarasnacks');
  panel(75.4,65.24,14,g=>board(g,true),.95,-.33,20,'local-dalcha-rice');
  for(const [x,y,variant,kind,fx] of [[63,55,2,'neighbor',1],[65,57.2,3,'student',1],[66.2,61.3,5,'reader',-1],
    [64.2,59.9,3,'walker',-1],[64.7,61,2,'student',-1],[81,62,3,'reader',1],[83,61,3,'neighbor',-1],
    [115,70.7,2,'server',1],[114.5,72,3,'reader',-1],[120.2,72,1,'neighbor',1],[121,72.8,2,'student',-1]]){
    sprite(x,y,()=>drawPerson(c,[0,0],{kind,variant,fx,fy:-.4,t,reduced:s.reduced,umbrella:s.rain&&y>61}));
  }
  for(const [x,y,dx,dy,id,kind] of [[58,57,-.44,-1,2],[59.3,57.6,-.34,-1,4],[60.8,58,-.3,-1,1],
    [61.9,58.6,.22,-1,5],[79.9,66.95,.93,.4,2],[83,67.8,.9,.36,0,'auto'],
    [95,72.5,.5,-1,3],[109,77,.91,.38,2,'car'],[115,80,.45,-1,1],[125,84,.33,-1,2]]){
    if(add.vehicle)add.vehicle(x,y,dx,dy,kind||'parked',id);
    else if(visible(x,y,55))add(x,y,()=>drawVehicle(c,p,x,y,dx,dy,kind||'parked',id));
  }
  // Railings on either side of the steps and the round showroom sign.
  for(const x of [36,42,56,80,92,99,105]){
    plant(x,s.traffic?.median?.center(x)??43.1+.444*x,.54,x,'bush');
  }
  for(const x of [98,105.5]){
    panel(x,66+(x-98)*.14,47,g=>{
      const r=rect(g);
      for(let i=-22;i<22;i+=2)r(i,-15,.56,15,'#25292a');
      for(const y of [-15,-6,-2])r(-23,y,46,.9,'#18252a');
      for(const i of [-22,21])r(i,-16,1.4,16,'#404344');
    },1,.13);
  }
  sprite(98,66,()=>{
    const r=rect(c);
    r(-1,-36,2,36,'#31343c');c.beginPath();c.arc(0,-36,8,0,7);c.fillStyle='#20243e';c.fill();
    c.fillStyle=cream;c.font='bold 3px Arial';c.textAlign='center';c.fillText('INTERIOR',0,-36,13);c.fillText('COMPANY',0,-33,11);
  });
  for(const [x,y,k,id,kind] of [[52,48,1.74,14],[55.8,54,1.1,9,'bush'],[79.9,66,2.25,26,'almond'],[81.5,61,1.81,18,'ashoka'],
    [85,55,1.94,12,'neem'],[95,65,2.4,7,'sparse'],[110,70,2.1,9,'sparse'],[108,65,2.6,11,'palm'],
    [125,74,2.1,3],[131,77,2.5,11],[60,84,1.87,25],[66.5,97,1.48,28,'sparse'],[105,112,1.63,8]])plant(x,y,k,id,kind);
  for(const x of [112,113,114,120,122,124])plant(x,73+(x-112)*.24,1.5,x,'pot');
}
