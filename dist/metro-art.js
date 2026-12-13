import {iso,plane,poly,line,pix,noise,propLayer} from './district-props.js';
import {font} from './trade-art.js';
import {drawPerson} from './actors.js';
import {sceneryOpacity} from './occlusion.js';
import {halo,powerOut} from './nightlife.js';

const ink='#28343b',shadow='#162632',gold='#e1a957',cream='#f9e7b9',light='#fff2c9';
const paint=['#b85035','#217878'],trim=['#ffab65','#6dd4bc'];
const rail=(g,a,b,color)=>line(g,iso(...a),iso(...b),color);
const face=(g,points,color)=>poly(g,points.map(p=>iso(...p)),color);
function block(g,x,y,w,d,z,h,top,front,side){
  face(g,[[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],front);
  face(g,[[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],side);
  plane(g,x,y,w,d,z+h,top);
}
function label(g,x,y,message,tone=light,size=1){
  const start=Math.round(x-(message.length*4-1)*size/2);
  for(const [i,ch] of [...message.toUpperCase()].entries()){
    const glyph=font[ch];
    if(glyph)for(let n=0;n<15;n++)if(glyph[n]==='1')pix(g,start+(i*4+n%3)*size,y+Math.floor(n/3)*size,size,size,tone);
  }
}
function enamel(g,x,y,message,ground,foreground=light){
  const w=message.length*4+7;
  pix(g,x-w/2-1,y-3,w+2,12,ink);pix(g,x-w/2,y-3,w,10,cream);
  pix(g,x-w/2+1,y-2,w-2,8,ground);label(g,x,y,message,foreground);
}
const tiles=new Map();
function cache(key,w,h,x,y,make){
  if(!tiles.has(key)){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');g.translate(x,y);make(g);
    tiles.set(key,canvas);
  }
  return tiles.get(key);
}

function streetSign(g,stop){
  // Open stairwell, stone coping and cast iron handrails on the pavement.
  plane(g,-1.08,-1.55,2.18,1.18,0,'#64594c');
  plane(g,-1.02,-1.54,2.04,1.03,0,'#222e34');
  for(let i=0;i<6;i++){
    const v=-1.32+i*.145;
    plane(g,-.89,v,1.78,.10,0,['#3d4746','#53564f','#7e7867','#a48e6c','#bda479','#ddc299'][i]);
  }
  for(const a of [-1,.89]){
    block(g,a,-1.53,.13,1.13,0,3,'#ecd59d','#b79367','#917355');
    for(let j=0;j<=5;j++){
      const y=-1.53+j*.21;
      rail(g,[a,y,2],[a,y,13],ink);
    }
    rail(g,[a,-1.54,14],[a,-.39,14],gold);rail(g,[a,-1.54,13],[a,-.39,13],ink);
    block(g,a,-1.56,.14,.14,0,33,'#c19c69','#3d645e',ink);
  }
  const [u,v]=iso(0,-1.48,33);
  pix(g,u-19,v,38,2,ink);
  pix(g,u-20,v-9,40,1,gold);pix(g,u-17,v-10,34,1,ink);
  for(const side of [-1,1]){
    line(g,[u+side*10,v-15],[u+side*16,v-9],ink);
    line(g,[u+side*10,v-14],[u+side*16,v-8],gold);
    line(g,[u+side*17,v+7],[u+side*11,v+1],ink);
  }
  enamel(g,u,v-4,'METRO',stop.color);
  for(const i of [-1,1]){
    pix(g,u+i*17-2,v-5,5,5,ink);pix(g,u+i*17-1,v-4,3,3,light);
  }
  for(let j=-9;j<=9;j++){
    const w=Math.round(Math.sqrt(81-j*j));
    pix(g,u-w,v-16+j,w*2+1,1,ink);
    if(w>2)pix(g,u-w+1,v-16+j,w*2-1,1,Math.abs(j)<8?stop.color:j<0?cream:gold);
  }
  // The three-pixel font's M resembles H at this size. Use an inset monogram.
  pix(g,u-5,v-20,2,9,light);pix(g,u+4,v-20,2,9,light);
  for(const side of [-1,1])for(let i=0;i<4;i++)pix(g,u+side*(3-i),v-20+i,2,3,light);
  for(let i=0;i<2;i++){
    const y=-.36+i*.20;
    rail(g,[-.27,y,0],[0,y-.15,0],gold);rail(g,[0,y-.15,0],[.27,y,0],gold);
  }
}
export function entranceLayer(point,state,stop){
  const [x,y]=stop.stairs||stop.street,[u,v]=point(x,y);
  return {depth:x+y-.86,draw(g){
    if(u< -68||u>g.canvas.width+44||v< -4||v>g.canvas.height+92)return;
    const p=state.player;
    if(p&&p.x+p.y<x+y-.85&&Math.abs((p.x-p.y)-(x-y+1.4))<1.45&&p.x+p.y>x+y-8)g.globalAlpha*=.42;
    const sprite=cache(stop.id+'-sign',86,94,27,84,c=>streetSign(c,stop));
    g.drawImage(sprite,Math.round(u)-27,Math.round(v)-84);
    if((state.time>=18||state.time<6)&&!powerOut(x,y,state)){
      const [a,b]=point(x,y-1.48,33);
      g.save();g.globalCompositeOperation='lighter';
      halo(g,a,b-12,26,26,.6,stop.light);
      for(const k of [-1,1])halo(g,a+k*17,b-3,9,12,.82,'#ffce77');
      halo(g,u+13,v-6,28,10,.54,'#ffc564');g.restore();
    }
  }};
}

function tunnel(g,stop,side){
  // The rails, service ducts and glazed tiles run on beyond the platform.
  g.save();if(side)g.scale(-1,1);
  const edge=(y,z,color)=>rail(g,[-3,y,z],[26,y,z],color);
  plane(g,-2.9,-3.3,30,3.3,-3,'#24313c');
  for(let x=-3;x<25;x++){
    for(let z=0;z<85;z+=7){
      const t=x+(z%2?.5:0);
      face(g,[[t,-3.25,z],[t+1,-3.25,z],[t+1,-3.25,z+6],[t,-3.25,z+6]],
        z===42?stop.color:z>56?'#273542':noise(x,z)>.5?'#455461':'#3c4c59');
    }
    if(x%5===0){
      block(g,x,-3.21,.24,.29,-1,87,'#52626b','#23323b','#162733');
      rail(g,[x+.02,-2.91,4],[x+.02,-2.91,81],'#61717a');
      rail(g,[x+.51,-3.15,57],[x+3.09,-3.15,57],'#dbc17c');
      rail(g,[x+.53,-3.15,58],[x+3.07,-3.15,58],light);
    }
    for(let j=0;j<2;j++)plane(g,x+j*.5,-2.66,.19,2.31,-2,'#52606a');
  }
  for(const y of [-2.24,-.69]){edge(y,-1,'#8e9e9a');edge(y,-3,ink);}
  for(const z of [14,16,28,31,65,69]){
    edge(-3,z,shadow);edge(-3,z+.9,z===31?gold:'#5c7477');
  }
  g.restore();
}
function platformTile(g,stop){
  pix(g,-472,-240,944,590,'#1c2a35');
  // Service levels remain visible beyond the cutaway front wall.
  for(let i=-20;i<32;i++)for(let j=-20;j<32;j++){
    if(i>=0&&j>=0&&i<11&&j<11)continue;
    const tone=noise(i,j,1);
    plane(g,i,j,.97,.97,-42,tone>.77?'#273846':tone>.21?'#233340':'#26343f');
  }
  for(let s=0;s<2;s++){
    g.save();if(s)g.scale(-1,1);
    for(let j=0;j<13;j++){
      const y=11.5+j*1.3;
      rail(g,[-1,y,-33],[25,y,-33],ink);
      if(j%3===0){
        for(let k=0;k<6;k++)rail(g,[-1,y,-35+k],[25,y,-35+k],['#152433','#283a42','#39474d','#435759','#516564','#2a3e42'][k]);
        for(let i=0;i<20;i+=3)rail(g,[i,y,-30],[i,y+.37,-34],'#7e7961');
      }
    }
    g.restore();tunnel(g,stop,s);
  }
  block(g,0,0,11.5,11.5,-32,32,'#8f958b','#495967','#3c4c58');
  for(let side=0;side<2;side++){
    g.save();if(side)g.scale(-1,1);
    for(let i=0;i<12;i++){
      rail(g,[i,11.5,-2],[i,11.5,-30],ink);
      if(i%3===0){
        for(const z of [-13,-11,-9])rail(g,[i+.2,11.5,z],[i+.78,11.5,z],'#222e39');
      }
    }
    for(const z of [-27,-22,-20,-3])rail(g,[0,11.5,z],[11.5,11.5,z],z===-20?'#a6744b':ink);
    g.restore();
  }
  for(let i=0;i<23;i++)for(let j=0;j<23;j++){
    const x=i/2,y=j/2,d=Math.abs(i-11)+Math.abs(j-11);
    const col=d===6||d<=2?stop.color:d===5?stop.light:
      noise(i,j,4)>.6?'#a89789':(i+j)%2?'#cfb691':'#c1aa94';
    plane(g,x,y,.5,.5,0,col);
    rail(g,[x,y,0],[x+.5,y,0],'#58465448');rail(g,[x,y,0],[x,y+.5,0],'#75565744');
    if(!((i+j)%2))rail(g,[x+.09,y+.08,0],[x+.39,y+.08,0],'#fff2c442');
    if(i%3===1&&j%3===1&&d>6)plane(g,x-.09,y-.09,.19,.19,0,stop.color);
    if(noise(i,j,2)>.72){
      const [u,v]=iso(x+.3,y+.23);
      pix(g,u,v,2,1,'#82786655');
    }
  }
  for(let side=0;side<2;side++){
    g.save();if(side)g.scale(-1,1);
    plane(g,.16,.06,11.31,.14,0,ink);
    plane(g,.2,.2,11.27,.32,0,'#efb64e');
    plane(g,.54,.54,10.91,.11,0,'#fff1c5');
    for(let i=1;i<46;i++)for(const y of [.26,.4]){
      const [x,v]=iso(i/4,y);pix(g,x,v,1,1,'#a86d32');
    }
    for(let i=0;i<2;i++){
      plane(g,4.86+i*1.32,.61,.13,1.27,0,paint[side]);
      plane(g,4.86+i*1.32,.61,.055,1.27,0,light);
    }
    for(const v of [1.45,1.83,2.21]){
      rail(g,[5.22,v,0],[5.55,v-.24,0],paint[side]);rail(g,[5.55,v-.24,0],[5.88,v,0],paint[side]);
    }
    g.restore();
  }
  // The tiled concourse is recessed below the tracks. Each doorway picks
  // out a boarding lane, while the centre stays bright around the player.
  const shade=g.createRadialGradient(0,90,16,0,90,218);
  shade.addColorStop(0,'#fff1cb22');shade.addColorStop(.60,'#24355966');shade.addColorStop(1,'#151936bb');
  pix(g,-472,-240,944,590,shade);
  for(const side of [-1,1]){
    halo(g,side*78,56,38,23,.71,'#ffcb71');
    halo(g,side*55,72,27,14,.38,'#ffd87a');
    halo(g,side*38,114,41,18,.35,'#ffdf7e');
  }
  for(const [x,y,w,d] of [[.7,1,1.4,.42],[9.1,2.7,1.7,1.36],[2.38,8.43,2.65,.67],[7.97,5.94,.8,.69],[5.94,7.97,.69,.8],[7.62,8.74,2.92,2.75]]){
    plane(g,x-.05,y+.08,w+.26,d+.2,0,'#221e3a47');plane(g,x,y,w,d,0,'#1e1c3680');
  }
}
export function paintPlatform(g,point,state,stop){
  const [u,v]=point(0,0);
  const ground=cache(stop.id,944,590,472,240,c=>platformTile(c,stop));
  pix(g,0,0,g.canvas.width,g.canvas.height,'#21303a');
  g.drawImage(ground,Math.round(u)-472,Math.round(v)-240);
}

// The door leaves and destination blinds move separately from the cached carriage.
function carriage(g,side){
  const shell=(x,w,h,z,col)=>face(g,[[x,-.15,z],[x+w,-.15,z],[x+w,-.15,z+h],[x,-.15,z+h]],col);
  const stripe=(z,c)=>rail(g,[.1,-.15,z],[17.82,-.15,z],c);
  block(g,.1,-2.69,17.72,2.53,-2,44,'#a9b3af','#ded4b4','#6e7979');
  shell(.1,17.72,3,-2,shadow);shell(.1,17.72,13,2,paint[side]);shell(.1,17.72,5,37,paint[side]);
  for(const [z,col] of [[1,ink],[4,trim[side]],[6,trim[side]],[15,cream],[16,'#9c9a88'],[35,ink],[37,trim[side]],[42,'#ece5cc']])stripe(z,col);
  block(g,.31,-2.47,17.31,2.11,42,3,'#899699','#526476','#49556a');
  for(let x=.43;x<17;x+=.83){
    rail(g,[x,-2.45,45],[x,-.36,45],'#52677b');
    rail(g,[x+.08,-2.45,45],[x+.08,-.36,45],'#c3bda8');
  }
  for(const x of [1.15,3.56,7.49,9.8,12.11,15.6]){
    block(g,x,-2,1.28,1.1,45,3,'#9daba8','#75848a','#536776');
    for(let j=0;j<6;j++)rail(g,[x+.11+j*.18,-1.86,48],[x+.11+j*.18,-1.07,48],j%2?ink:'#647778');
  }
  for(const x of [.52,2.62,6.75,8.84,10.93,15.09]){
    shell(x,1.8,19,16,ink);shell(x+.1,1.6,16,18,'#718786');
    shell(x+.12,1.56,13,20,'#c3965c');shell(x+.12,1.56,2,31,light);
    shell(x+.16,.16,12,19,'#edd3a1');shell(x+.74,.07,14,19,ink);
    shell(x+.85,.6,5,21,'#704039');
    const [u,v]=iso(x+.82,-.15,28);
    // Passenger silhouettes seen through the amber reflection of the carriage.
    if(x!==2.62&&x!==10.93){
      pix(g,u+4,v,5,5,'#50374a');pix(g,u+5,v-1,3,1,'#45314b');
      pix(g,u+2,v+5,8,4,'#44374f');pix(g,u+3,v+4,4,2,'#45314b');
    }
    halo(g,u,v,21,16,.4,'#ffa438');
    shell(x+1.41,.12,13,19,'#839a94');
    rail(g,[x+.21,-.15,25],[x+.62,-.15,31],'#fff9dcad');
    rail(g,[x+.86,-.15,20],[x+1.31,-.15,27],'#edf6eb85');
    for(const i of [.02,1.78])rail(g,[x+i,-.15,8],[x+i,-.15,14],trim[side]);
    for(const k of [0,.38,.76])shell(x+.44+k,.19,1,10,cream);
  }
  for(const x of [4.57,12.99]){
    shell(x,1.95,37,0,ink);shell(x+.11,1.73,34,1,'#7a654c');shell(x+.16,1.61,31,2,'#c8975c');
    shell(x+.16,1.61,14,14,'#40525a');shell(x+.16,1.61,4,9,'#7a5340');
    shell(x+.16,1.61,3,29,light);shell(x+.15,.11,28,3,gold);shell(x+1.65,.11,28,3,gold);
    shell(x+.04,1.88,1,2,cream);shell(x+.04,1.88,1,0,'#c8a263');
    if(x>10)doorLeaves(g,1,x);
    else{
      const [a,b]=iso(x+.97,-.15,24);
      halo(g,a,b,25,31,.66,'#ffc064');
      halo(g,a,b-6,17,6,.79,'#fff69d');
    }
  }
}
function doorLeaves(g,q,x=4.57){
  if(!q)return;
  for(const i of [0,1]){
    const w=.97*q,l=x+i*(1.95-w);
    block(g,l,-.17,w,.04,1,34,'#c9cbb9','#779295','#455766');
    if(w>.25)block(g,l+.1,-.15,w-.2,.04,16,15,cream,'#2d4857',ink);
    rail(g,[l,-.11,1],[l,-.11,35],ink);rail(g,[l+w,-.11,1],[l+w,-.11,35],cream);
  }
}
function train(g,point,gate,elapsed){
  const side=gate.side,s=side?-1:1,[u,v]=point(0,0);
  const delay=Math.max(0,elapsed-.39),dx=Math.round(delay*delay*129);
  const car=cache('car'+side,354,238,1,87,c=>carriage(c,side));
  g.save();g.translate(Math.round(u)+dx*s,Math.round(v+dx*.5));g.scale(s,1);
  g.drawImage(car,-1,-87);
  doorLeaves(g,Math.min(1,elapsed/.35));
  if(elapsed<.35){
    const [a,b]=iso(5.55,-.15,0);
    halo(g,a,b,26,13,.55*(1-elapsed/.35),'#ffce6d');
  }
  g.restore();
  const narrow=g.canvas.width<252;
  const title=narrow?gate.destination.split(' ')[0]:gate.destination;
  enamel(g,u+s*((narrow?52:91)+dx),v-(narrow?38:6)+dx/2,gate.letter+' '+title,paint[side]);
}

function routeBoard(g,stop){
  for(const x of [-15,15]){
    pix(g,x-1,-39,3,40,ink);pix(g,x,-39,1,40,gold);pix(g,x-3,-2,7,2,ink);
  }
  pix(g,-22,-35,45,27,ink);pix(g,-21,-34,43,25,'#f0ddb0');
  line(g,[-13,-18],[0,-27],paint[0]);line(g,[0,-27],[13,-18],paint[0]);line(g,[-13,-18],[13,-18],paint[1]);
  for(const [x,y] of [[-13,-18],[13,-18],[0,-27]]){
    pix(g,x-2,y-2,5,5,ink);pix(g,x-1,y-1,3,3,light);
  }
  pix(g,-16,-13,11,1,paint[0]);pix(g,5,-13,11,1,paint[1]);enamel(g,0,-40,stop.name,stop.color);
}
function machine(g,stop){
  block(g,0,0,1.44,1.23,0,35,'#c9b496',stop.color,ink);
  block(g,.05,1.23,1.34,.08,6,24,'#c9b496','#d5b277','#968461');
  block(g,.22,1.31,1,.03,18,10,cream,ink,shadow);
  block(g,.31,1.34,.82,.02,20,6,cream,'#83b9ac',shadow);
  for(let x=.29;x<.99;x+=.23)for(const z of [11,14]){const p=iso(x,1.36,z);pix(g,...p,2,2,z===11?light:stop.color);}
  for(const z of [8,4])rail(g,[.42,1.33,z],[1.12,1.33,z],shadow);
  for(let z=6;z<17;z+=2)rail(g,[1.44,.22,z],[1.44,.82,z],'#728381');
  enamel(g,3,-24,'FARES',stop.color);
}
function bench(g){
  for(const x of [.17,1.99])block(g,x,0,.14,.61,0,7,ink,'#475967',ink);
  for(let i=0;i<4;i++)block(g,0,.145*i,2.43,.13,6,2,'#d5a264','#93643e','#603f33');
  for(const z of [8,11,14])block(g,0,0,2.43,.11,z,2,'#dca866','#996440','#7b5233');
}
function pillar(g,stop){
  block(g,0,0,.59,.59,0,4,'#958577','#695d55','#484446');
  block(g,.06,.06,.47,.47,4,37,'#eee4cb','#d7be92','#a48972');
  for(const z of [6,9,25,28,39]){
    block(g,.03,.03,.53,.53,z,2,stop.light,stop.color,ink);
  }
  block(g,-.06,-.06,.71,.71,41,3,'#c2b396','#766551','#514745');
  const [x,y]=iso(.3,.3,45);
  pix(g,x-9,y-2,18,4,ink);pix(g,x-8,y,16,2,cream);
  pix(g,x-8,y+1,16,1,'#fffae1');
  halo(g,x,y,28,14,.46,'#ffda86');
  if(stop.motif==='star'){
    for(const k of [-1,1])line(g,[x-4,y+24-4*k],[x+4,y+24+4*k],gold);
    pix(g,x,y+19,1,11,cream);pix(g,x-5,y+24,11,1,cream);
  }else{
    pix(g,x-1,y+21,2,6,ink);pix(g,x+1,y+21,3,2,'#5d894f');pix(g,x-4,y+23,3,2,'#728650');
    if(stop.motif==='apple'){pix(g,x-3,y+23,6,4,stop.color);pix(g,x-2,y+23,2,1,cream);}
  }
}
function stairs(g,stop){
  for(let i=0;i<11;i++){
    const y=i*.24,h=21-i*2;
    block(g,0,y,2.74,.24,0,h,'#cfc4ad','#7d7161','#4c504d');
    rail(g,[.15,y+.21,h],[2.59,y+.21,h],i===10?gold:'#ede2c3');
  }
  for(const x of [0,2.62]){
    for(let i=0;i<11;i++){
      const y=i*.24;
      block(g,x,y,.13,.24,0,25-i*2,'#96835e',stop.color,ink);
      if(i%2===0)rail(g,[x,y,25-i*2],[x,y,37-i*2],ink);
    }
    rail(g,[x,0,37],[x,2.64,15],gold);rail(g,[x,0,36],[x,2.64,14],ink);
  }
  const [x,y]=iso(2.68,.18,44);
  rail(g,[2.68,.18,27],[2.68,.18,44],ink);enamel(g,x,y,'EXIT','#386e56');
}

// The carriage keeps the rider in view. The vents, lamps and tunnel tiles move at different depths.
function inTransit(g,elapsed,gate,duration,state){
  const {reduced}=state;
  const w=g.canvas.width,h=g.canvas.height,cx=Math.round(w/2),cy=Math.round(h/2);
  if(!reduced&&elapsed<.71)return;
  const p=reduced?.72:Math.max(0,Math.min(1,(elapsed-.71)/(duration-.71)));
  const travel=p*p*(3-2*p),scroll=travel*1210*(gate.side?1:-1);
  const scale=w<h?Math.min(1.5,w/103):1;
  g.save();g.globalAlpha=reduced?1:Math.min(1,p*12);
  g.translate(cx,cy);g.scale(scale,scale);g.translate(-cx,-cy);
  const box=(x,y,width,height,color)=>pix(g,x,y,width,height,color);
  box(0,0,w,h,'#28343a');box(0,cy-47,w,84,'#bfa483');
  for(let i=-6;i<=6;i++){
    const x=cx+i*96;
    if(x+50<0||x-50>w)continue;
    box(x-47,cy-45,94,79,'#dbc69f');box(x-44,cy-41,88,59,ink);
    box(x-42,cy-39,84,55,'#5e7779');box(x-40,cy-37,80,51,'#192a38');
    g.save();g.beginPath();g.rect(x-40,cy-37,80,51);g.clip();
    for(let row=0;row<8;row++){
      const offset=Math.round((scroll*.6+row%2*8)%17);
      for(let a=x-68;a<x+57;a+=17)box(a+offset,cy-37+row*7,16,6,row%2?'#304154':'#2b3948');
    }
    const shift=Math.round(scroll%88);
    for(let a=x-135;a<x+110;a+=88){
      box(a+shift,cy-40,7,58,'#132333');box(a+shift+1,cy-40,2,58,'#4b5964');
      box(a+shift+9,cy-26,28,6,'#866f51');box(a+shift+10,cy-25,25,3,light);
    }
    for(const z of [0,4,8])box(x-42,cy+z,84,2,shadow);
    line(g,[x-35,cy-11],[x-11,cy-35],'#ebffe633');
    line(g,[x-32,cy-11],[x-8,cy-35],'#ebffe633');
    g.restore();
    box(x-40,cy+18,80,15,paint[gate.side]);box(x-41,cy+19,82,2,trim[gate.side]);
    box(x-41,cy+30,82,8,'#563d37');box(x-42,cy+29,84,5,paint[gate.side]);
    for(let j=-2;j<=2;j++)box(x+j*16,cy+20,1,12,'#36181e63');
    box(x+45,cy-47,4,99,ink);box(x+46,cy-46,1,96,cream);
  }
  box(0,0,w,cy-47,'#827c70');box(0,cy-55,w,6,ink);box(0,cy-51,w,1,gold);
  for(let y=cy-65;y>=-15;y-=15){
    box(0,y,w,2,'#655d54');box(0,y+2,w,1,'#a69780');
    for(let x=cx-12;x<w+66;x+=66){
      for(const u of [x,2*cx-x-24]){
        box(u,y+5,24,6,'#70695e');box(u+1,y+5,22,1,'#544e47');
        for(let k=0;k<6;k++)box(u+2+k*4,y+6,1,4,'#92846b');
      }
    }
  }
  for(let i=-7;i<=7;i++){
    const x=cx+i*66;
    box(x-27,cy-62,54,6,'#c7b584');box(x-26,cy-61,52,3,light);
    halo(g,x,cy-60,49,22,.47,'#ffd46e');
    for(const k of [-1,1]){
      const a=x+21*k;
      box(a,cy-49,2,11,ink);box(a-3,cy-39,8,6,'#b56543');box(a-1,cy-38,4,3,'#edb674');
    }
  }
  box(0,cy+39,w,h,'#67564c');
  for(let y=cy+41;y<h;y+=5){
    box(0,y,w,1,'#847568');box(0,y+1,w,1,'#594b46');
    for(let x=(y*7)%42;x<w;x+=42)box(x,y+1,1,4,'#51463f');
  }
  g.save();g.translate(cx,cy+39);g.scale(2,2);
  drawPerson(g,[0,0],{fx:.4,fy:1,seated:true,outfit:state.outfit,t:state.t,reduced});g.restore();
  const text='NEXT  '+gate.destination;
  enamel(g,cx,cy-55,text,ink,light);
  const bar=Math.min(134,Math.floor(w/scale)-16);
  box(cx-bar/2,cy+52,bar,5,ink);box(cx-bar/2+1,cy+53,Math.round((bar-2)*travel),3,trim[gate.side]);
  box(cx-bar/2+(bar-4)*travel,cy+51,4,7,light);g.restore();
}
export function platformLayers(point,state,stop,lines,duration){
  const metro=state.metro;
  const trip=metro?.from===stop.id&&(metro.riding||state.t-metro.ended<.23)?metro:null;
  const layers=[{depth:-2,draw(g){
    for(const gate of lines)train(g,point,gate,!state.reduced&&trip?.target===gate.target?trip.elapsed:0);
  }}];
  function fixture(x,y,depth,draw){
    const [u,v]=point(x,y),left=Math.round(u)-68,top=Math.round(v)-58;
    const sprite=cache(stop.id+'-'+x,136,120,68,58,g=>draw(g,stop));
    layers.push({depth:x+y+depth,draw(g){
      const p=state.player;
      if(p&&p.x+p.y<x+y+depth){
        const [a,b]=point(p.x,p.y,25);
        g.globalAlpha*=sceneryOpacity(sprite,a-left,b-top);
      }
      g.drawImage(sprite,left,top);
    }});
  }
  fixture(1.27,1,.4,routeBoard);
  fixture(9.15,2.64,1.3,machine);
  fixture(2.44,8.38,1.4,bench);
  fixture(8.03,5.93,.59,pillar);
  fixture(5.93,8.03,.59,pillar);
  fixture(7.66,8.8,2.6,stairs);
  layers.push(propLayer(point,state,stop.detail));
  if(trip)layers.push({depth:1000,draw(g){
    inTransit(g,trip.elapsed,lines.find(f=>f.target===trip.target),duration,state);
  }});
  return layers;
}
