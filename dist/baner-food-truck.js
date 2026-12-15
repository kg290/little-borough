import {surface,glow} from './baner-canvas.js';
import {chaiSteam} from './baner-atmosphere.js';

const palettes={
  KATHI:['#862e2c','#ce4e34','#ed7340','#ffcb6a'],
  DOSAS:['#15504f','#22786f','#52a17c','#ffdd91'],
  TANDOOR:['#453053','#72416a','#b24862','#ffc558']
};
const ink='#222633',cream='#fff1cb',rubber='#19222d',chrome='#96a9a3';
const skins=new Map();

function texture(key,w,h,paint){
  if(skins.has(key))return skins.get(key);
  const image=surface(w,h),c=image.getContext('2d');
  paint((x,y,a,b,t)=>{c.fillStyle=t;c.fillRect(x,y,a,b);},c);
  skins.set(key,image);
  return image;
}
function servingSide(name,shutter,night){
  const [shade,base,trim,gold]=palettes[name];
  return texture(name+':counter:'+shutter+':'+night,56,35,(r,c)=>{
    r(0,0,56,35,ink);r(1,1,54,33,shade);r(1,1,54,27,base);
    r(1,1,54,2,trim);r(1,31,54,1,gold);r(1,33,54,1,chrome);
    r(2,3,52,23,'#453235');r(3,4,50,20,night?'#664131':'#604945');
    // Back shelves with tins, small glass jars, paper packs and a kettle.
    for(let i=0;i<8;i++){
      const x=5+i*6;
      r(x,9,4,4,i%2?'#9d5b35':'#bc8042');r(x,8,4,1,chrome);r(x,9,1,3,'#f5d882');
    }
    r(3,13,50,1,'#d59250');r(3,14,50,1,'#4b3636');
    r(7,16,11,8,'#bd9162');r(9,17,7,6,'#402f30');
    for(let i=0;i<3;i++)r(10,18+i*2,5-i,1,cream);
    r(20,19,11,5,ink);r(21,18,9,5,chrome);r(21,18,3,4,'#dddabe');
    r(20,17,11,1,cream);r(24,16,3,1,ink);
    for(const i of [0,1,2]){
      const x=34+i*5;
      r(x,20,4,4,i===1?'#c34d27':cream);r(x+1,18,2,2,gold);
      r(x,20,1,3,'#de9b49');r(x+1,18,1,1,'#509462');
    }
    // Shutters travel down to the serving shelf as the kitchen closes.
    const stop=24-shutter*2;
    for(let i=5;i<stop;i++){r(3,i,50,1,['#647477','#8f9b92','#445359'][i%3]);}
    r(3,stop-1,50,1,'#202d36');
    if(shutter<2){r(24,17,8,3,ink);r(26,17,4,1,chrome);}
    r(2,24,52,1,'#eec67d');r(2,25,52,1,'#82502f');
    r(3,26,50,1,shade);r(3,27,50,1,trim);
    for(const x of [3,48]){r(x,29,5,1,ink);r(x,30,5,1,chrome);}
    r(9,0,38,9,ink);r(10,1,36,1,gold);
    c.fillStyle=night&&shutter?cream:gold;c.font='bold 7px sans-serif';c.textAlign='center';c.fillText(name,28,8,34);
    if(shutter>5)for(let i=0;i<8;i++){
      const x=5+6*i;
      r(x,9,1,1,ink);r(x-1,10,3,1,night?'#ffb23f':gold);r(x,10,1,2,cream);
    }
    r(1,28,2,3,'#fb6452');r(52,28,2,3,gold);
  });
}
function cabSide(name){
  const [shade,base,trim,gold]=palettes[name];
  return texture('cab:'+name,23,27,r=>{
    r(0,0,23,27,ink);r(1,1,21,24,base);r(1,1,21,3,cream);
    r(2,4,19,11,ink);r(3,5,17,9,'#385362');r(4,5,15,3,'#62828c');
    r(10,5,1,10,'#24404b');r(7,5,2,3,'#9ab2b0');r(15,6,3,1,'#b7bda8');
    r(2,15,19,1,trim);r(3,16,4,1,ink);r(1,23,21,2,shade);r(1,21,21,1,gold);
    r(18,12,5,4,ink);r(19,12,3,2,chrome);r(20,18,2,2,cream);
  });
}
function endPanel(name,front){
  const [shade,base,trim,gold]=palettes[name];
  return texture(name+(front?'front':'rear'),28,front?27:35,r=>{
    const h=front?27:35;
    r(0,0,28,h,ink);r(1,1,26,h-2,shade);r(1,1,26,3,cream);
    if(front){
      r(2,4,24,12,ink);r(3,5,22,9,'#385360');r(3,5,22,3,'#69838a');
      r(7,6,4,2,'#a5b6ad');r(14,5,1,9,ink);
      r(1,16,26,7,base);r(1,16,26,1,trim);r(7,18,14,5,ink);
      r(8,19,12,1,chrome);r(8,21,12,1,chrome);
      for(const x of [2,22]){r(x,18,4,4,gold);r(x,18,3,3,cream);}
    }else{
      r(2,5,24,24,ink);
      for(const x of [3,15]){
        r(x,6,10,22,base);r(x+1,8,8,7,'#283346');r(x+1,9,8,2,'#627581');
        r(x+2,17,3,1,chrome);r(x,25,10,1,gold);
      }
      for(const x of [1,24])r(x,27,3,4,'#fc6956');
    }
    r(0,h-3,28,2,chrome);r(10,h-4,8,3,gold);
  });
}

// Paint a panel in narrow columns when it runs away from the lens. The
// roof, serving shelf and wheels use the same metres as the collision box.
function panel(c,art,left,right,bottom){
  const width=right[0]-left[0];
  if(Math.abs(width)<.7)return;
  const pieces=Math.min(12,Math.ceil(Math.abs(width)/36));
  const step=art.width/pieces;
  for(let i=0;i<pieces;i++){
    const a=i/pieces,b=(i+1)/pieces,h=(bottom[1]-left[1])*(1-a)+bottom[2]*a;
    c.save();
    c.transform(width/art.width,(right[1]-left[1])/art.width,0,h/art.height,
      left[0]+width*a,left[1]+(right[1]-left[1])*a);
    c.drawImage(art,i*step,0,step,art.height,0,0,step,art.height);
    c.restore();
  }
}

export function foodTruck(c,p,s,add,stall){
  const {x,y,name,vertical,open}=stall,street=!!add.vehicle,night=s.night>.33;
  const [shade,base,trim,gold]=palettes[name];
  function at(a,b,z=0){
    const u=x+(vertical?b:a),v=y+(vertical?-a:b);
    if(street)return p(u,v,z);
    return [...p(u,v,z*1.32),x+y-u-v+100];
  }
  const depth=at(0,0)[2],side=at(0,1)[2]<depth?1:-1,end=at(1,0)[2]<depth?1:-1;
  if(street&&(depth>112||at(end*3,side*1.3)[2]<1.2))return;
  const [px,py]=s.screen,[u,v]=at(0,0),height=v-at(0,0,3)[1];
  const overlap=Math.abs(u-px)<height*1.24&&v>=py-2&&v<py+height+9;
  if(night&&open>.5)add.light?.(x,y,4.2,gold,.6);
  add(x,y,()=>{
    c.save();
    if(overlap&&!street)c.globalAlpha*=.39;
    function poly(color,...pts){
      c.fillStyle=color;c.beginPath();
      for(const [a,b] of pts)c.lineTo(Math.round(a),Math.round(b));
      c.closePath();c.fill();
    }
    function roof(a,b,w,z,color){
      poly(color,at(a,-w,z),at(b,-w,z),at(b,w,z),at(a,w,z));
    }
    function cover(art,start,finish,z){
      const t=start(z),r=finish(z),bl=start(.37),br=finish(.37);
      panel(c,art,t,r,[bl[0],bl[1],br[1]-r[1]]);
    }
    function wheels(sign){
      for(const a of [-1.91,2.1]){
        for(const [r,color] of [[.47,rubber],[.31,'#5c6269'],[.22,'#cbb99a'],[.09,ink]]){
          const pts=[];
          for(let i=0;i<10;i++){
            const theta=i*Math.PI/5;
            pts.push(at(a+r*Math.cos(theta),sign*1.185,.47+r*Math.sin(theta)));
          }
          poly(color,...pts);
        }
      }
    }
    roof(-3.12,3.12,1.35,.01,'#131b265e');
    wheels(-side);
    const opening=Math.round(open*8);
    function body(){
      const a=side*1.16,left=z=>at(-2.96,a,z),right=z=>at(1.14,a,z);
      cover(servingSide(name,opening,night),side>0?left:right,side>0?right:left,3.24);
      if(end<0)cover(endPanel(name,false),z=>at(-2.96,-1.16,z),z=>at(-2.96,1.16,z),3.24);
      if(at(0,0,3.24)[1]<at(0,0,0)[1]&&(!street||at(0,0,3.24)[1]>at(-end,0,3.24)[1])){
        roof(-2.96,1.14,1.16,3.25,'#d4b98c');
        roof(-2.84,1.02,1.03,3.26,night?'#8e887e':'#e6d4ae');
        roof(-2.36,-1.36,.61,3.3,'#555760');roof(-2.43,-1.44,.55,3.45,chrome);
        for(let i=0;i<4;i++)roof(-2.33+i*.21,-2.24+i*.21,.39,3.46,'#58646b');
      }
      if(open>.1){
        const b=a+side*.63*open;
        for(let i=0;i<10;i++){
          const d=-2.92+i*.4;
          poly(i%2?cream:trim,at(d,a,2.56),at(d+.42,a,2.56),at(d+.42,b,2.43),at(d,b,2.43));
          poly(i%2?'#d4b580':shade,at(d,b,2.43),at(d+.42,b,2.43),at(d+.42,b,2.3),at(d,b,2.3));
        }
        poly(gold,at(-2.85,a,1.26),at(.96,a,1.26),at(.96,b,1.19),at(-2.85,b,1.19));
        if(open>.65){
          const [sx,sy]=at(-1.1,b,1.56);
          if(night)glow(c,sx,sy,Math.max(2,height*.45),'#ff9c3029');
          chaiSteam(c,(_x,_y,h)=>{const [i,j]=at(-1.1,b,h);return [i,j];},s,x,y,1.69);
        }
      }
    }
    function cab(){
      const a=side*1.05,left=z=>at(1.12,a,z),right=z=>at(2.96,a,z);
      cover(cabSide(name),side>0?left:right,side>0?right:left,2.46);
      if(end>0)cover(endPanel(name,true),z=>at(2.96,1.05,z),z=>at(2.96,-1.05,z),2.46);
      if(!street||at(2,0,2.46)[1]>at(2-end,0,2.46)[1]){
        roof(1.12,2.96,1.05,2.46,night?'#bba686':cream);
        roof(1.25,2.78,.9,2.49,base);
      }
    }
    if(end>0){body();cab();}else{cab();body();}
    wheels(side);
    c.restore();
  },true);
}
