import {lots} from './terraces.js';
import {line,poly,pix,iso,noise,plane} from './district-props.js';
import {powerOut} from './nightlife.js';

export function buildStage(lot,state){
  const day=state.day||1;
  if(day>=lot.opens)return 4;
  return Math.min(3,Math.floor((day-1+(state.clockTime??state.time??0)/24)*4/(lot.opens-1)));
}
const art=new Map();
function facade(lot,step,lit){
  const key=lot.id+step+lit;
  if(art.has(key))return art.get(key);
  const img=document.createElement('canvas');img.width=162;img.height=155;
  const g=img.getContext('2d');g.translate(64,83);
  const w=4.56,d=3.02,edge='#383937',wood='#945430';
  const segment=(a,b,c)=>line(g,iso(...a),iso(...b),c);
  const wall=(x,y,s,t,z,h,fill)=>poly(g,[iso(x,y,z),iso(x+s,y+t,z),iso(x+s,y+t,z+h),iso(x,y,z+h)],fill);
  plane(g,-.12,-.08,w+.5,d+.28,0,'#38453f5c');
  wall(0,d,w,0,0,5,'#715a45');wall(w,0,0,d,0,5,'#514b43');
  plane(g,0,0,w,d,5,'#bba991');
  if(step<4){
    for(let x=0;x<w;x+=.5)segment([x,0,5],[x,d,5],'#9d9484');
    for(let y=0;y<d;y+=.5)segment([0,y,5],[w,y,5],'#9d9484');
    for(const y of [0,d])for(const x of [0,1.52,3.04,w]){
      const h=step===0?17:53;
      wall(x,y,.14,0,5,h,wood);segment([x,y,5],[x,y,h+5],'#f6be75');
      if(step)segment([0,y,h+5],[w,y,h+5],edge);
      if(step)segment([x,0,h+5],[x,d,h+5],'#dfa65b');
    }
    if(step){
      for(const x of [0,w])segment([x,0,5],[x,d,58],'#a9623e');
      for(const x of [0,3.04])segment([x,d,5],[x+1.52,d,58],'#f5bd73');
    }
    for(let z=5;z<5+step*13;z+=4){
      for(let j=0;j<10;j++){
        const x=j*.48-(z%8===1?.24:0);
        if(x>1.1&&x<3.03&&z<35)continue;
        wall(x,d,.45,0,z,3,noise(j,z)>.5?'#a7543a':'#cc7451');
      }
      wall(w,0,0,d,z,3,'#874e3c');
    }
    if(step===3)plane(g,0,0,w,d,57,'#b79d75');
    for(const x of [.16,3.46]){
      for(const y of [d,d+.16])wall(x,y,1,0,0,13,'#624b3a');
      for(let i=0;i<6;i++)wall(x+i/6,d+.17,.16,0,5,6,i%2?'#e29533':'#fee2a4');
    }
    for(let j=0;j<4;j++)plane(g,.45,.3,.82,.61,8+j*3,'#ce7052');
  }else{
    const trim=lot.trim;
    wall(0,d,w,0,4,54,lot.accent);wall(w,0,0,d,4,54,'#443b44');
    for(let i=0;i<3;i++){
      const x=i*1.5+.13;
      wall(x,d,1.27,0,6,30,edge);
      wall(x+.11,d,1.05,0,8,26,lit?'#ffd788':'#66979a');
      wall(x+.11,d,1.05,0,9,6,lit?'#f0975a':'#446469');
      wall(x+.6,d,.08,0,8,26,edge);wall(x,d,1.26,0,27,2,edge);
      wall(w,.18+i*.97,0,.76,15,21,lit?'#f9b05e':'#517879');
      wall(w,.18+i*.97,0,.76,22,2,edge);
      if(i!==1)for(let k=0;k<6;k++)wall(x+.11+k*.16,d,.15,0,6,6+k%3*2,k%2?'#66965a':'#adc267');
    }
    for(let i=0;i<14;i++)plane(g,i*w/14,d,w/14,.43,38,i%2?trim:'#99464a');
    for(const z of [55,57,59])plane(g,-.13,-.08,w+.26,d+.19,z,z===57?edge:'#c5a677');
    plane(g,.13,.17,w-.26,d-.23,60,'#838477');
    for(const x of [0,w])for(const y of [0,d])segment([x,y,58],[x,y,71],edge);
    for(const z of [64,70]){
      for(const y of [0,d])segment([0,y,z],[w,y,z],edge);
      for(const x of [0,w])segment([x,0,z],[x,d,z],edge);
    }
    plane(g,.45,.4,1,.7,65,'#b0b6ae');
    for(let i=0;i<9;i++)segment([.45+i*.11,.4,65],[.45+i*.11,1.1,65],'#495f62');
  }
  // A fixed enamel sign stays legible across the four building stages.
  const [x,y]=iso(2.24,d,step===4?48:21),label=step===4?lot.sign:'DAY '+lot.opens;
  pix(g,x-20,y-7,41,14,edge);pix(g,x-19,y-6,39,12,lot.trim);pix(g,x-18,y-5,37,10,'#332e42');
  g.textAlign='center';g.font='bold 9px monospace';g.fillStyle=lit?'#fff5b6':lot.trim;g.fillText(label,Math.round(x),Math.round(y)+3);
  art.set(key,img);return img;
}
export function newBuildLayers(state){
  return lots.map(lot=>({depth:lot.x+lot.y+3.8,draw(g,point){
    const [u,v]=point(lot.x,lot.y),step=buildStage(lot,state);
    if(u< -100||u>g.canvas.width+86||v< -80||v>g.canvas.height+100)return;
    const lit=(state.time<6||state.time>18)&&!powerOut(lot.x,lot.y,state);
    const p=state.player;
    if(p&&p.x+p.y<this.depth&&Math.hypot(p.x-lot.x,p.y-lot.y)<5)g.globalAlpha*=.52;
    g.drawImage(facade(lot,step,lit),Math.round(u)-64,Math.round(v)-83);
    if(step<4&&state.time>7&&state.time<18){
      const [x,y]=point(lot.x+1,lot.y+1);
      const h=state.reduced?0:Math.sin(state.t*2)*3;
      pix(g,x-4,y-17+h,9,10,'#bc622c');pix(g,x-3,y-23+h,7,6,'#835136');
      pix(g,x-4,y-26+h,9,5,'#ffbd37');pix(g,x-5,y-22+h,11,1,'#ffdf6c');
    }
  }}));
}
