import {poly,line,pix,noise} from './district-props.js';
import {font} from './trade-art.js';
import {halo} from './nightlife.js';

const styles={
  balcony:['#bd7254','#88483f','#e69f73','#446f67'],
  veranda:['#e6b079','#ae6550','#ffcf8a','#b04738'],
  aerie:['#66978b','#43676d','#a2cdc1','#316460'],
  sunbeam:['#76526a','#493856','#ae7793','#fa4981'],
  haven:['#77a394','#48707a','#a8c5a0','#288b86']
};
const cache=new Map();

// The front wall shares the door's base line. Positive depth is behind the rail.
function stairwell(spec,lit){
  const art=document.createElement('canvas');art.width=164;art.height=160;
  const g=art.getContext('2d');g.translate(60,122);
  const {id}=spec,glass=id==='aerie',arcade=id==='sunbeam',cafe=id==='veranda';
  const [brick,side,highlight,trim]=styles[id],ink='#35333e',cream='#ffe3b2';
  const tube=arcade?'#ff5597':id==='haven'?'#5ffde1':'#ffc571';
  const point=(u,d,h)=>[u+d,(u-d)/2-h];
  const face=(pts,col)=>poly(g,pts.map(p=>point(...p)),col);
  const edge=(a,b,col)=>line(g,point(...a),point(...b),col);
  const wall=(u,d,w,h,z,c)=>face([[u,d,z],[u+w,d,z],[u+w,d,z+h],[u,d,z+h]],c);
  function slab(w,d,z,h,top,front,shadow){
    wall(-w,0,2*w,h,z,front);
    face([[w,0,z],[w,d,z],[w,d,z+h],[w,0,z+h]],shadow);
    face([[-w,0,z+h],[w,0,z+h],[w,d,z+h],[-w,d,z+h]],top);
    edge([-w,0,z+h],[w,0,z+h],cream);
  }
  slab(46,34,0,68,brick,brick,side);
  for(let h=2;h<68;h+=5){
    edge([-46,0,h],[46,0,h],'#482e412d');
    edge([46,0,h],[46,34,h],'#39293943');
    for(let i=-46+h%2*5;i<44;i+=11){
      const n=noise(i,h);
      wall(i,0,1,4,h,'#482e412f');
      if(n>.67)wall(i+1,0,Math.min(10,45-i),4,h,n>.87?'#67393a30':'#ffeead30');
    }
  }
  for(const x of [-46,-21,18,43]){
    wall(x,0,3,65,0,side);wall(x,0,1,65,0,highlight);
    for(let j=0;j<65;j+=9)wall(x,0,3,1,j,highlight);
  }
  for(const x of [-32,32]){
    wall(x-9,0,18,36,14,ink);wall(x-8,0,16,34,15,cream);
    wall(x-7,0,14,31,17,lit?'#ffb453':'#497688');
    for(const i of [-6,1]){
      wall(x+i,0,5,25,22,lit?'#ffde8c':'#78aaaa');
      wall(x+i,0,5,7,39,lit?'#fff2b0':'#a7d2c6');
    }
    for(const h of [16,28,38,47])wall(x-7,0,14,2,h,trim);
    wall(x-1,0,2,32,17,trim);
    if(id==='balcony')for(const j of [-10,7]){
      wall(x+j,0,4,33,16,trim);
      for(let z=17;z<49;z+=3)wall(x+j,0,4,1,z,'#88a590');
    }
    wall(x-10,0,20,3,12,side);wall(x-10,0,20,1,15,cream);
    if(!arcade){
      wall(x-8,-1,16,6,10,'#995341');wall(x-9,-1,18,2,15,'#ef9d6b');
      for(let k=0;k<40;k++){
        const u=x-8+k%17,z=17+Math.round(noise(k,x)*9)-Math.abs(u-x)*.57;
        pix(g,...point(u,-2,z),3,3,['#375c43','#61904a','#92ad4d','#f4b64f','#db5e61'][k%5]);
      }
    }
  }
  for(const d of [4,18]){
    for(let i=0;i<12;i++){
      const [x,y]=point(46,d+i,46);
      pix(g,x,y,1,29,ink);
      if(i%6)pix(g,x,y+2,1,25,lit?'#cf9054':'#487687');
      pix(g,x,y+9,1,2,ink);
    }
    edge([46,d,16],[46,d+12,16],highlight);
  }
  for(const u of [-44,44]){
    const [x,y]=point(u,0,54);
    pix(g,x-3,y-3,6,9,ink);pix(g,x-2,y-2,4,6,lit?'#fff3ae':'#dbb27d');
    if(lit){g.globalCompositeOperation='lighter';halo(g,x,y,15,16,.78,tube);g.globalCompositeOperation='source-over';}
  }
  slab(48,36,65,4,highlight,ink,side);
  slab(49,37,69,3,glass?'#75b8b5':side,trim,ink);
  if(glass)for(let x=-48;x<48;x+=8){
    for(const d of [3,20])face([[x+1,d,72],[x+7,d+5,72],[x+7,d+8,72],[x+1,d+3,72]],'#a9ddd0');
  }
  for(let x=-48;x<=48;x+=8)edge([x,0,72],[x,37,72],glass?'#ecf9d7':'#423946');
  for(const d of [1,18,36])edge([-49,d,72],[49,d,72],glass?cream:highlight);
  if(!glass){
    for(const x of [-32,-20]){
      wall(x,21,9,9,72,ink);wall(x,21,8,8,73,highlight);
      for(let j=0;j<3;j++)wall(x+1,21,6,1,74+j*2,side);
      wall(x-1,21,11,2,81,cream);
    }
  }
  if(spec.sign||cafe){
    for(let i=-40;i<40;i+=5){
      const color=i%10?cream:trim;
      face([[i,0,58],[i+5,0,58],[i+5,-6,55],[i,-6,55]],color);
      wall(i,-6,5,3,52,color);
    }
    const word=spec.sign||'JUNIPER',half=word.length*2+5;
    wall(-half,-6,2*half,13,55,ink);
    for(const h of [55,67])wall(-half+1,-6,2*half-2,1,h,lit?tube:highlight);
    for(let k=0;k<word.length;k++){
      const [u,v]=point(5-half+k*4,-6,64);
      for(let n=0;n<15;n++)if(font[word[k]][n]==='1')pix(g,u+n%3,v+Math.floor(n/3),1,1,lit?'#fffad2':cream);
    }
    if(lit){g.globalCompositeOperation='lighter';halo(g,0,-62,half*1.7,13,.55,tube);}
  }else for(let x=-40;x<42;x+=8)wall(x,0,4,6,55,cream);
  return art;
}

export function drawDeckBackdrop(g,spec,state){
  const lit=!state.powerCut&&(state.time>=18||state.time<6),key=spec.id+lit;
  if(!cache.has(key))cache.set(key,stairwell(spec,lit));
  g.drawImage(cache.get(key),spec.size[0]*8-60,spec.size[0]*4-122);
}
