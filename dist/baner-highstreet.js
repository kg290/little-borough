import {drawGreen} from './baner-green.js';
import {drawVehicle} from './baner-roads.js';
import {drawPerson} from './baner-people.js';

// Local sprite coordinates in pixels, measured up from the ground contact.
function art(c){
  const rect=(x,y,w,h,color)=>{
    c.fillStyle=color;
    c.fillRect(Math.round(x),Math.round(y),w,h);
  };
  function slab(color,...points){
    c.beginPath();c.fillStyle=color;
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.fill();
  }
  function line(x,y,u,v,color,w=1){
    const n=Math.ceil(Math.max(1,Math.abs(x-u),Math.abs(y-v)));
    for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,color);
  }
  function lettering(text,x,y,size,color,width){
    c.fillStyle=color;c.font='bold '+size+'px "Arial",sans-serif';
    c.textAlign='center';c.fillText(text,x,y,width);
  }
  return {rect,slab,line,lettering};
}
function glow(c,x,y,r,night){
  if(night<.15)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,186,86,'+night*.48+')');
  g.addColorStop(1,'rgba(255,157,47,0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function seat(c,x,y,side,id){
  const {rect,line}=art(c);
  const ink='#352e29',frame='#895338';
  c.save();c.translate(x,y);c.scale(side,1);
  line(-3,0,-4,-14,ink,2);rect(3,-7,2,7,ink);
  rect(-4,-7,10,3,frame);rect(-4,-7,10,1,'#d99955');
  if(id){
    c.save();c.scale(.64,.64);
    drawPerson(c,[2,1],{kind:'reader',fx:1,fy:-.6,variant:id,seated:true});
    c.restore();
  }
  rect(-6,-16,6,7,ink);rect(-5,-15,4,4,frame);
  rect(-6,-16,6,1,'#d4a86d');rect(-6,-13,6,1,ink);
  c.restore();
}
function dining(c,id,n){
  const {rect,slab,line}=art(c);
  seat(c,-11,-3,1,id%3?1+id%5:0);
  seat(c,11,3,-1,id%2?1+(id+1)%5:0);
  rect(-4,-2,9,2,'#352f2a');rect(-1,-12,3,11,'#302e28');
  slab('#613823',-11,-11,1,-16,11,-11,11,-8,0,-4,-11,-8);
  slab('#cb8850',-11,-11,0,-16,11,-11,0,-6);
  line(-10,-11,0,-7,'#f8c277');
  for(const x of [-5,4]){
    rect(x-2,-12,6,2,'#e5d3ab');rect(x,-15,3,4,'#f9ebc7');
    rect(x,-15,3,1,'#755640');rect(x-1,-14,1,2,'#ffead6');
  }
  rect(0,-16,2,4,'#316049');rect(0,-18,1,2,'#87ad7b');
  if(n>.25){
    rect(-2,-13,2,2,'#f19741');rect(-2,-15,1,2,'#fff6b7');
    glow(c,-1,-14,12,n);
  }
}

// Folded black roofs, tapered uprights, exposed charcoal braces and festoon bulbs.
function canopy(c,night){
  const {rect,line,slab}=art(c);
  const steel='#24272a',rim='#535a59',brass='#d59952';
  for(const [x,y] of [[-23,11],[24,-14]]){
    rect(x,y-34,2,35,steel);rect(x-1,y-5,4,6,steel);rect(x,y-5,1,5,rim);
    line(x,y-21,x-12,y-38,steel,2);
    line(x+1,y-30,x+11,y-39,steel);
    rect(x,y-31,1,13,brass);
  }
  slab(steel,-46,-28,6,-56,31,-45,31,-41,-22,-12,-46,-25);
  slab(night>.4?'#414040':'#555351',-46,-28,6,-56,17,-53,-34,-26);
  slab(night>.4?'#25282a':'#363837',-34,-26,17,-53,31,-45,-22,-16);
  for(let i=0;i<5;i++){
    const x=-46+i*13,y=-28-i*7;
    line(x,y,x+12,y+2,'#888372');
    line(x+12,y+2,x+25,y+12,'#252b2c');
  }
  line(-22,-16,30,-44,rim);
  line(-22,-14,30,-42,brass);
  let prev=-12;
  for(let i=0;i<=8;i++){
    const x=-22+i*6.5,y=-12-i*3.5+Math.sin(i*Math.PI/8)*4;
    if(i)line(x-6.5,prev,x,y,steel);
    rect(x,y,1,3,steel);rect(x-1,y+2,3,2,'#d5893b');
    rect(x,y+2,1,3,'#fff8c4');glow(c,x,y+4,7,night);
    prev=y;
  }
}

function planter(c,id,n){
  const {slab,line}=art(c);
  slab('#433b32',-14,1,-14,-6,5,-15,14,-10,14,-4,-6,6);
  slab('#965c38',-6,5,-6,-1,13,-10,13,-5);
  for(let i=0;i<3;i++)line(-5,0+i*2,13,-9+i*2,['#e7b971','#62432c','#d1965c'][i]);
  c.translate(0,-7);drawGreen(c,id,'bush',n);
}
function wayfinder(c,n){
  const {rect,line,slab,lettering}=art(c);
  slab('#28262a',-14,-4,-14,-46,-9,-50,-9,1);
  slab('#90805d',-14,-46,11,-54,16,-50,-9,-42);
  c.transform(1,-.32,0,1,-9,1);
  rect(0,-43,26,44,'#24292b');rect(0,-43,1,43,'#82725c');
  rect(1,-43,24,1,'#e5bc7b');rect(1,-28,24,1,'#987345');
  lettering('BHS',13,-31,10,'#ffdf95',22);
  for(const [i,t] of ['DINING','CAFÉS','P'].entries()){
    const y=-20+i*7;
    lettering(t,11,y,5,'#f3e0bd',15);
    const d=i===2?1:-1;
    line(20-d,y-4,20+d,y-2,'#e7ae55');
    line(20+d,y-2,20-d,y,'#e7ae55');
  }
  rect(0,-3,26,4,'#504a3f');glow(c,12,-35,19,n);
}

// The station is open now. Keep the street-level stair canopy and wayfinding
// separate from the viaduct, so pedestrians can walk past in either view.
function entrance(g,n){
  const {rect,slab,lettering,line}=art(g);
  rect(-36,-47,72,47,'#2a3841');
  for(let row=0;row<9;row++){
    const y=-17+row*2;
    rect(-22-row,y,44+2*row,2,row%2?'#777977':'#828282');
    rect(-22-row,y,44+2*row,1,'#c5c4be');
  }
  for(let i=-3;i<=3;i++){
    rect(i*9-4,-44,8,26,n>.5?'#bc915e':'#557581');
    rect(i*9-4,-44,1,25,'#bbccd1');
  }
  rect(-34,-48,68,3,'#dedbcf');
  for(let i=-2;i<=2;i++)rect(i*11-2,-45,6,1,'#fff6d9');
  for(const d of [-1,1]){
    rect(d*34-2,-49,5,49,'#62696f');rect(d*34-2,-49,2,49,'#dfd8cb');
    line(d*21,-24,d*30,-9,'#e2ded7',2);rect(d*30,-9,1,9,'#b1b1ac');
  }
  slab('#b4bbb8',-40,-55,-35,-61,34,-61,40,-55);
  rect(-40,-56,80,10,'#964466');rect(-40,-56,80,1,'#f1d4cd');
  lettering('M   BALEWADI HIGH STREET',0,-49,5,'#fff9dd',76);
  glow(g,0,-39,34,n);
}

export function highStreet(c,point,s,add,visible){
  if(!visible(305,-395,690))return;
  const n=s.night,t=s.reduced?0:s.t;
  const [x0]=point(0,0),[x1]=point(1,0);
  const scale=add.vehicle?1:(x1-x0)/5;
  function prop(x,y,paint,width,height,cast=0,size=scale){
    if(!visible(x,y,(width+height)*size))return;
    const [u,v]=point(x,y);
    if(cast&&!add.vehicle){
      c.fillStyle='#2b263742';c.beginPath();
      c.ellipse(u+cast*.35,v-1,cast*size,cast*size*.32,-.26,0,Math.PI*2);c.fill();
    }
    add(x,y,()=>{
      c.translate(Math.round(u),Math.round(v));
      if(!add.vehicle&&Math.abs(s.screen[0]-u)<width*size&&v>s.screen[1]-12&&v<s.screen[1]+height*size)c.globalAlpha=.28;
      c.scale(size,size);
      paint(c);
    });
  }
  function plant(x,y,id,kind='tree',size=1){
    const small=kind==='pot';
    prop(x,y,g=>{
      g.scale(size,size);drawGreen(g,id,kind,n);
    },small?9:30,small?18:83,small?6:22);
  }
  function guest(x,y,id,walking=false){
    const stride=walking?Math.sin(t*.32+id):0;
    prop(x,y+stride*3,g=>{
      g.scale(.68,.68);
      drawPerson(g,[0,0],{kind:walking?'server':'student',variant:id%6,
        fx:walking?0:id%2?-1:1,fy:walking?Math.cos(t*.32+id):.3,
        step:t*5+id,t,reduced:s.reduced,moving:walking&&!s.reduced,umbrella:s.rain&&!walking});
    },10,30,6,1);
  }

  // The mall edge runs at a slight angle. Leave the service lane and
  // the opening between it and the High Street stop clear.
  const verge=y=>290+(y+400)*.036;
  for(const [i,y] of [-443,-423,-405,-381,-359,-341].entries()){
    const x=verge(y);
    for(const d of [-2.65,2.65])prop(x,y+d,g=>dining(g,i+(d>0?1:2),n),21,24,19);
    if(i===0||i===3||i===4)prop(x+2.3,y,g=>canopy(g,n),38,54,29);
    prop(x+2,y+6,g=>planter(g,6+i,n),16,19,13);
    plant(x-1.5,y-5,2+i,'pot');
    if(i%2)guest(x+2.8,y-4,2+i,true);
  }
  for(const [i,y] of [-451,-434,-413,-386,-372,-351,-333].entries()){
    const x=verge(y);
    plant(x+1.9,y,[5,20,1,14,11,25,6][i],'tree',.81+(i%3)*.07);
    plant(x+2.2,y+2,6+i,'pot');
  }
  prop(299.8,-408,g=>wayfinder(g,n),19,56,13,1);
  guest(301.1,-401,1);guest(302.2,-403,4);
  for(let i=0;i<5;i++){
    const x=302.1+i*.22,y=-388+i*2.55;
    const [u,v]=point(x-1.4,y-1.25),[a,b]=point(x+1.4,y-2);
    if(add.vehicle)add.vehicle(x,y,-1,.32+i%3*.12,'parked',i);
    else{
      art(c).line(u,v,a,b,'#f7ebcfa8');
      prop(x,y,g=>drawVehicle(g,()=>[0,0],0,0,-1,.32+i%3*.12,'parked',i,n),12,17,9,1);
    }
  }
  for(const [i,y] of [-453,-437,-416,-369,-353,-337].entries()){
    const x=y< -384?305+(y+390)*.09:305+(y+384)*.18;
    plant(x,y,7+i*4,i%3===0?'palm':'tree',.89);
    prop(x,y+2.4,g=>planter(g,i,n),16,20,13);
  }

  prop(333,-411,ctx=>entrance(ctx,n),40,62,33,1);
  prop(304,-435,ctx=>entrance(ctx,n),40,62,33,1);
  for(const [i,y] of [-421,-416,-407,-403,-399,-392,-379,-373,-361,-354,-345].entries()){
    const x=337+(y+410)*.11;
    if(i%3===1)guest(x-3,y,2+i,true);
    if(i%3===0)prop(x-2,y,g=>planter(g,i+10,n),16,19,13);
    else plant(x,y,i+16,'tree',1.12+(i%3)*.26);
  }
  // Keep a break for the eastern side street just north of the steps.
  for(let i=0;i<16;i++){
    const y=-424+i*5.5,x=341+(y+421)*.13;
    const a=[x,y],b=[x+.715,y+5.5];
    add(x,y,()=>{
      for(const [lo,hi,color] of [[0,1.55,n>.5?'#424346':'#969184'],[1.55,1.7,'#c2bbb0'],[1.7,1.91,'#474651']]){
        const pts=[point(...a,lo),point(...b,lo),point(...b,hi),point(...a,hi)];
        c.fillStyle=color;c.beginPath();
        for(const [u,v] of pts)c.lineTo(u,v);c.closePath();c.fill();
      }
    },true);
    if(i%2===0)plant(x+6,y,7+i,'tree',1.65);
    if(add.vehicle&&i>3&&i%3)add.vehicle(x-8,y,.09,1,'car',i);
  }
}
