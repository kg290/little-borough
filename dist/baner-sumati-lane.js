// East of Amar, the residential way narrows to a service lane at Sumati.
// The apron follows the actual stilt line, not the angle of the traffic.
import {blockProps,boundaries,line,rect} from './baner-west.js';
import {surface} from './baner-canvas.js';

const avenue=y=>47.2-(y-12.9)*5.6/29.1;
const verge=(y,d)=>{
  if(y>19.5)return [51.9-(y-19.5)*5.7/22.4+d,y];
  if(y< -31.4)return [58.6-(y+31.4)*3.2/23.9+d,y];
  return [51.9-(y-19.5)*6.7/50.9+d,y];
};
const gardens=[
  [[37.2,9.4],[46.6,11.1],'planter'],
  [[38.2,.3],[43,1.1],'planter'],
  [[47.1,1.9],[49.6,2.3],'planter'],
  [[52.2,-10.9],[52.7,-14],'planter'],
  [[53.6,-21.8],[54.8,-29.5],'planter']
];
const compounds=[
  // The black gate leaf sits fully north of the driveway.
  [verge(23.9,4),verge(21,4),'cream'],
  [verge(14.5,4),verge(8,4),'gate'],
  [verge(8,4),verge(-14.8,4),'cream'],
  [verge(-16,4.2),verge(-26,4.2),'garden'],
  [verge(-33,3.1),verge(-56,3.1),'garden'],
  [verge(-56,3.1),[73,-55.2],'garden']
];
export const laneWalls=[...gardens,...compounds];

export function laneGround(view,path,slab){
  if(view.right<36||view.left>74||view.bottom< -60||view.top>41)return;
  // Pavers and worn parking stripes reveal the change of direction.
  for(const [a,b] of [[13,19.5],[19.5,41]]){
    path([avenue(a),a],[avenue(b),b],verge(b,-2.8),verge(a,-2.8),4,Math.ceil(b-a),'#938e85');
  }
  for(const y of [14,17.5,21,24.5]){
    const x=avenue(y);
    slab([x,y],[x+2.5,y+.48],[x+2.5,y+.65],[x,y+.17],'#efe1b978');
  }
  path([36,-2.7],verge(.5,-2.8),verge(12.9,-2.8),[36,10.5],12,15,'#a69986');
  slab([36,6.8],[46.6,8.5],[46.6,11],[36,9.3],'#77794c');
  slab([36,-1.8],[42.8,-.7],[43,1],[36,.1],'#7e864d');
  for(const [a,b] of [[27,41],[19.5,27],[-15.7,19.5]]){
    path(verge(a,2.85),verge(b,2.85),verge(b,9),verge(a,9),6,Math.ceil(b-a),'#b1a491');
  }
  path([54,24],[72,26],[72,21.7],[55,19.7],6,19,'#a59889');
  path(verge(-30,-2.8),verge(.5,-2.8),[47,.5],[51,-30],4,30,'#afa18e');
  path([39,-17.9],verge(-15,-2.8),verge(-10,-2.8),[39,-12.9],5,14,'#ad9783');
  // The gate track runs across the entry, below the sliding leaf.
  for(const d of [3.92,4.13])slab(verge(8,d),verge(21,d),verge(21,d+.09),verge(8,d+.09),'#59534e');
  for(const [a,b,d] of [[-56,-31.4,2.1],[-31.4,-15.7,2.8]]){
    path(verge(a,d),verge(b,d),verge(b,10),verge(a,10),7,Math.round(b-a),'#a0907e');
  }
  for(const [a,b] of [[-56,-47],[-45,-34],[-25,-17]]){
    slab(verge(a,4.35),verge(b,4.35),verge(b,6),verge(a,6),'#737847');
  }
  // Translucent dust leaves the underlying asphalt texture visible.
  for(const [a,b,d] of [[-55.3,-31.4,2],[-31.4,19.5,2.75],[19.5,41,2.8]]){
    slab(verge(a,-d),verge(b,-d),verge(b,d),verge(a,d),'#bdac9740');
    for(const sign of [-1,1]){
      const k=d*sign;
      slab(verge(a,k),verge(b,k),verge(b,k+sign*.45),verge(a,k+sign*.45),'#9a8e7c');
      for(let y=a;y<b-2;y+=2.1){
        const wear=.21+.23*Math.abs(Math.sin(y*13));
        slab(verge(y,k),verge(y+2,k),verge(y+1.4,k-sign*wear),verge(y+.3,k-sign*.12),'#d8b88e44');
      }
    }
  }
}

function compound(c,p,add,visible,depth,night){
  for(const [[x,y],[u,v],kind] of compounds){
    const gate=kind==='gate',garden=kind==='garden',h=gate?1.94:garden?2.18:1.46;
    const n=Math.ceil(Math.hypot(u-x,v-y)/2.65),dx=(u-x)/n,dy=(v-y)/n;
    for(let i=0;i<n;i++){
      const a=x+i*dx,b=y+i*dy,m=a+dx/2,k=b+dy/2;
      if(!visible(m,k,48))continue;
      const d=depth?p(m,k)[2]:0;
      if(depth&&(d<depth*.52||d>110))continue;
      add(m,k,()=>{
        if(depth&&d<depth)c.globalAlpha*=Math.max(.36,1-(depth-d)*.24);
        const at=(t,z)=>p(a+t*dx,b+t*dy,z);
        const strip=(t,w,z,h,col)=>{
          c.fillStyle=col;c.beginPath();
          for(const [x,y] of [at(t,z),at(t+w,z),at(t+w,z+h),at(t,z+h)])c.lineTo(x,y);
          c.closePath();c.fill();
        };
        if(gate){
          strip(0,1,.05,h,'#191d21');
          for(let j=0;j<14;j++)strip(j/14,.035,.12,h-.15,'#373638');
          for(const z of [.17,1.5,h])line(c,at(0,z),at(1,z),'#686462');
          if(!i)strip(.07,.04,.75,.42,'#cec9ae');
        }else{
          strip(0,1,0,h,garden?(i%2?'#c0ac91':'#c6b399'):'#e4dac5');
          strip(0,1,0,.29,'#8b8070');strip(0,1,h-.1,.1,'#a1917b');
          if(d<60)for(let j=0;j<13;j++){
            const stain=Math.abs(Math.sin(j*79+i*27));
            strip(j/13,.066,.28,.12+stain*(garden?.53:.23),garden?'#51453532':'#75624529');
            if(garden)strip(j/13,.04,h-.13-stain*.46,stain*.46,'#695b433b');
          }
          line(c,at(0,h),at(1,h),'#fff3d9',1.4);
        }
        if(!gate||!i){
          strip(0,.1,0,h+.12,'#d4c6ad');strip(0,.025,0,h+.12,'#8e806b');
          strip(0,.12,h+.09,.06,'#fff3df');
        }
        if(night)strip(0,1,0,h+.16,'rgba(12,24,45,'+night*.48+')');
      },true);
    }
  }
}
const bambooArt=[];
function bamboo(night){
  const key=night?1:0;
  if(bambooArt[key])return bambooArt[key];
  const image=surface(68,94),c=image.getContext('2d');
  c.translate(34,93);
  const greens=night?['#263832','#364338','#46562e']:['#3a5033','#647336','#969e54'];
  for(let i=0;i<11;i++){
    const x=i*2-10,h=49+i*23%33,lean=x*.82;
    const at=t=>[x+lean*t,-h*t];
    line(c,at(0),at(1),greens[i%3],1.35);
    for(let j=1;j<=7;j++){
      const t=j/8,[a,b]=at(t),dir=(i+j)%2?1:-1;
      line(c,[a-1,b],[a+1,b],'#36442a');
      if(j>1)for(let k=0;k<5;k++){
        const u=dir*(4+(k*3+j)%9),v=4+(i*5+k*3)%8;
        line(c,[a,b],[a+u,b-v],greens[(j+k)%3],1.25);
        line(c,[a+u,b-v],[a+u+dir*4,b-v+3],greens[(j+k)%3]);
      }
    }
  }
  bambooArt[key]=image;
  return image;
}

function chair(c){
  const r=rect(c);
  for(const x of [-5,1])r(x,-14,2,13,'#902921');
  for(const x of [-3,-1])r(x,-13,1,6,'#bd3524');
  r(-5,-14,8,2,'#e55034');r(-5,-8,8,2,'#c53621');
  for(const x of [-3,3]){
    r(x,-8,2,8,'#a82b1d');r(x,-8,1,7,'#e75639');
    r(x-2,-9,3,1,'#ff8054');
  }
  r(-4,-7,8,2,'#de472c');r(-3,-6,8,1,'#ff8555');
}

function noParking(c){
  const r=rect(c);
  r(-.6,-21,1.2,21,'#474342');r(-.5,-20,.45,19,'#d8d4bf');
  r(-2,-2,4,2,'#70675d');
  for(const [radius,col] of [[4.8,'#a53127'],[3.9,'#fff7df']]){
    c.beginPath();c.arc(0,-21,radius,0,7);c.fillStyle=col;c.fill();
  }
  r(-1.4,-23.5,1,5,'#232837');r(-1,-23.5,3,.9,'#232837');
  r(1,-23,.9,2,'#232837');r(-1,-21,2.5,.9,'#232837');
  line(c,[-3,-24],[3,-18],'#ba2b1f',1.1);
}

export function sumatiLane(c,p,s,add,visible,panel,sprite){
  if(!visible(55,-9,420))return;
  const {plant,park,depth}=blockProps(c,p,s,add,visible,sprite);
  boundaries(c,p,s,add,visible,gardens);
  compound(c,p,add,visible,depth,s.night);
  for(const [y,id] of [[15.8,22],[19.3,20],[22.8,23]])park(avenue(y)+.42,y,-1,-.19,id,'car');
  for(let i=0;i<4;i++){
    const y=25.4+i*1.26;
    park(avenue(y)+.8,y,-1,-.1-i*.04,8+i);
  }
  sprite(44.8,30.6,()=>chair(c));
  panel(45,32.2,9,noParking,-.7,.72);
  // Tall, narrow crowns let the office windows show between the trunks.
  const palms=blockProps(c,p,s,add,visible,(x,y,draw,pad)=>sprite(x,y,()=>{
    c.scale(.71,1);draw();
  },pad));
  for(const [x,y,id,k] of [
    [43.2,39,5,1.72],[44.5,34,2,1.43],[48.2,13.3,8,1.96],
    [51.1,37.3,11,1.62],[53.5,28.8,1,1.91],[56.4,24,3,1.72],
    [59.5,11,9,1.56],[61.5,-4,10,1.87]
  ]){
    palms.plant(x,y,id,k,'palm');
  }
  // Bamboo bed and the two broad crowns on the north edge of Imperia.
  for(const x of [37.9,39.3,41.1,42.2]){
    const y=8+(x-37)*.17;
    if(depth&&p(x,y)[2]<depth-1)continue;
    sprite(x,y,()=>c.drawImage(bamboo(s.night>.5),-34,-93),90);
  }
  for(const args of [
    [45.4,8.9,14,1.92],[49.1,5.2,3,1.47],[38.1,1.5,10,1.31],
    [50,1.8,11,1.2,'sparse'],[51.2,-11.8,20,1.61],[54,-24.1,9,1.31],
    [48,-32.5,6,1.77],[55,-34,12,1.59],[55.6,-45,26,2.04],[58.2,-54,3,1.56],
    [59.4,2.8,15,1.51,'sparse'],[61.2,-12.4,8,1.71],[63,-21.7,6,1.22,'blossom'],
    [67.5,-18.7,4,1.54],[72.1,-20.8,3,1.31],[66,-23,9,.91,'cycad'],
    [65.1,-36.5,11,1.34],[65.7,-47.4,6,1.16,'blossom'],[68.2,-55.7,9,1.45]
  ])plant(...args);
  for(const [x,y] of [[49.4,3.5],[49.8,-1.3],[51.5,-9.8],[52.5,-15.2],
    [53.2,-20.9],[53.3,-22],[59.5,20.1],[61.4,22.7],[62.2,-25],[63.4,-34.2]]){
    plant(x,y,9,1.25,'pot');
  }
  for(const [a,b,d] of [[-54,-46,4.8],[-44,-34,4.8],[-25,-18,5.2],[-13,7,4.8],[-30,-24,-4]]){
    for(let y=a;y<b;y+=1.45)plant(...verge(y,d),Math.round(4*y),1.14,'bush');
  }
}
