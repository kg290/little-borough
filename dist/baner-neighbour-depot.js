// The five original depot footprints, entry dogleg and through aisle are
// mapped. Bays use the actual bearing of the long western canopy. The
// charging hardware, fleet and original murals are an artist's layout.
import {compound,fixtures,noise,rect} from './baner-neighbour-details.js';
import {surface} from './baner-canvas.js';
import {segment} from './baner-world.js';

const c=.9898,s=.1423;
const at=(u,v)=>[-365.1+c*u-s*v,-72.9+s*u+c*v];
const row=(v,u=8.65)=>[...at(u,v),c,s,(v%3?2:1),'bus'];
export const depotCars=[
  ...[19,23.8,28.6,65,69.8,112,116.8,121.6].map(v=>row(v)),
  [...at(41,78),-c,-s,2,'bus'],[...at(41,83),-c,-s,2,'bus'],
  ...[16,19.3,22.6,25.9,29.2,36].map((v,i)=>[...at(43,v),-c,-s,i+40,'car']),
  ...[-3,-2,2,3,4,5].map(i=>[-314.2+1.16*i,-64.1+.45*i,-.52,.91,82+i])
];
const plugs=[[18,25],[27,34],[64,71],[111,118],[120,126]].map(([a,b])=>at(1.15,(a+b)*.5));
const boards=[[-330.4,-68.2],[-314.2,-64.1]];
const mural=[[-363.7,-85.2],[-349,-75.1],[-331.7,-68.7]];
export const depotWalls=[
  [mural[0],mural[1],'art'],[mural[1],mural[2],'art'],
  [[-365,-83.3],[-364.6,-74.2],'mesh'],[[-372,-74],[-388.95,49],'stoneMesh'],
  [[-389.1,51.9],[-376,54],'mesh'],[[-375.3,55.1],[-379,86.7],'divider'],
  [[-378.7,87],[-337.8,89.2],'divider'],[[-337.5,88.9],[-319.7,-36.6],'rail'],
  [[-327.6,-66.3],[-330.7,-67.9],'rail']
];
const forecourt={
  walls:depotWalls.slice(2),cars:depotCars,seed:183,
  lamps:[[-330,-64.9],[-346,-77.7],[-359.6,-85.9],at(2,10),at(2,85),at(47,60),at(47,101)],
  trees:[[-362.1,-86.3,1.56,'sparse'],[-350.2,-77.8,1.28],[-342.6,-75.1,1.44,'sparse'],
    [-334.9,-71.6,1.24,'blossom'],[-328.3,-68.3,1.46],[-312.9,-61.3,1.48],
    [-338.9,79,1.16],[-378,66.4,1.44,'sparse'],[-382.8,51.4,1.52,'blossom']]
};
for(let i=0;i<11;i++)forecourt.trees.push([-361+i*2.9,-88+i*1.53,.61+i%3*.13,'bush']);
for(let i=0;i<12;i++)forecourt.trees.push([...at(48,15+i*8),.89+i%4*.1,i%3?'bush':'sparse']);
for(let i=0;i<6;i++)forecourt.trees.push([-320.05-i*.24,-55.4+i*1.52,.87,'pot']);
export const depotFixtures=fixtures(forecourt).concat(
  plugs.map(([x,y])=>rect([x-.43,y-.59,.86,1.18])),boards.map(([x,y])=>rect([x-.7,y-.56,1.4,1.12])));

// Preserve the long view to the bypass. Worn tracks converge at the edge of
// the service lane. The middle stays clear apart from low patches of scrub.
const tracks=[
  [[-529,-106],[-516,-98],[-488,-95],[-473,-90],[-451,-86],[-423,-79],[-394,-75],[-369,-84]],
  [[-451,79],[-450,48],[-444,21],[-429,2],[-423,-22],[-420,-53],[-411,-68],[-394,-75]],
  [[-496,-8],[-481,-1],[-457,0],[-429,2],[-414,16],[-401,36],[-390,51]],
  [[-504,-148],[-487,-125],[-473,-90],[-443,-107],[-431,-113],[-407,-118]]
];
const meadow={walls:[],seed:901,trees:[
  [-446,68,1.54,'sparse'],[-447,51,1.17],[-434,42,1.78,'sparse'],[-405,20,1.54,'sparse'],
  [-453,-5,1.43],[-475,-26,1.74,'sparse'],[-432,-70,1.19],[-464,-112,1.65,'sparse'],
  [-502,-107,1.3],[-396,-70,1.5,'sparse'],[-427,-143,1.7,'sparse'],[-445,-156,1.24]
]};
for(let i=0;i<21;i++){
  const y=-71+5.93*i,x=-375.4-i*.83-noise(i+11)*2.4;
  meadow.trees.push([x,y,.98+.56*noise(i),i%4?'bush':'sparse']);
}
// Scatter in the tapered field, leaving the highway, tracks and depot clear.
const patches=[];
for(let i=1;i<=162;i++){
  const y=-142+222*noise(i+206),west=-514+(y+142)*.31,east=-401-Math.max(y,0)*.13;
  const x=west+(east-west)*noise(i+391);
  if(tracks.some(run=>run.some((p,j)=>j&&segment(x,y,run[j-1],p)[2]<2)))continue;
  const k=.74+noise(i)*.96;
  patches.push([x,y,k]);
  meadow.trees.push([x,y,k,i%9?'scrub':'bush']);
}

export function depotGround(view,{line,path,slab}){
  if(view.left< -367&&view.right> -530&&view.top<86&&view.bottom> -155){
    for(const [x,y,t] of patches){
      if(x<view.left-6||x>view.right+6||y<view.top-6||y>view.bottom+6)continue;
      const a=t*3;
      slab([x-a,y],[x-.6,y-t],[x+a,y-.8],[x+t,y+t],t>1.3?'#78543538':'#e4bd7550');
      line([x-.6,y],[x+t,y-.3],'#6e683c5e',6);
    }
    for(const track of tracks)for(let i=1;i<track.length;i++){
      const a=track[i-1],b=track[i];
      line(a,b,'#80624152',15);line(a,b,'#d9bd8cbd',11);line(a,b,'#e8cda278',5);
    }
  }
  if(view.right< -405||view.left> -300||view.top>91||view.bottom< -96)return;
  const lot=(u,v,w,d,col)=>slab(at(u,v),at(u+w,v),at(u+w,v+d),at(u,v+d),col);
  path(at(-4,3),at(49,3),at(49,124),at(-4,124),23,10,'#a39a8e');
  path([-365.2,-87.4],[-327.6,-69.4],[-331.7,-61.7],[-369,-79.1],5,25,'#b28870');
  path([-327.9,-69.8],[-311.2,-63.7],[-313.2,-57.4],[-330.7,-62.8],6,14,'#b7a08d');
  line([-364,-87.7],[-332,-71.2],'#d4a685',2);
  for(const [x,y] of forecourt.lamps)line([x-.43,y],[x+.43,y],'#383736',4);
  lot(.3,3,1.51,119,'#e5d093');lot(1.8,4,.12,118,'#71665c');
  const paint='#ffedba',mark='#55505377';
  for(const v of [14,38,62,86,110]){
    for(let i=0;i<5;i++)lot(2,v+i*4.8,13.5,.13,paint);
    lot(2,v,13.6,.12,paint);
    for(let i=0;i<5;i++)lot(15.48,v+i*4.8,.18,1.44,paint);
  }
  for(let j=0;j<11;j++)lot(37,64+j*4.8,11,.14,paint);
  for(let j=0;j<10;j++)lot(39,14.5+j*3.3,7,.1,paint);
  for(let j=0;j<17;j++){
    lot(25,10+j*6.35,.18,2.9,paint);lot(33,10+j*6.35,.18,2.9,paint);
    lot(.14,8+j*6.5,2.8,.33,mark);
  }
  for(const [x,y,dx,dy,,kind] of depotCars){
    if(kind==='bus')for(const d of [-.97,.97])line([x-5*dx-d*dy,y-5*dy+d*dx],[x+7*dx-d*dy,y+7*dy+d*dx],'#52433942',2);
  }
  for(const v of [16,51,87]){
    for(const [x,dir] of [[21,1],[29,-1]]){
      line(at(x,v),at(x,v+3*dir),paint,1.8);
      for(const sign of [-1,1])line(at(x+sign*.94,v+1.86*dir),at(x,v+3*dir),paint,1.8);
    }
  }
}

// A maintenance hall, a post, two office blocks and the long canopy.
export function paintDepotWall(g,w,h,m,b,edge){
  const id=b.id;
  if(id!==1122242501&&id!==1122242502&&id!==1122242503&&id!==1122242507&&id!==1122242508)return false;
  const night=m.night>.38,roof=id===1122242501,hall=id===1122242502;
  const W=Math.round(w),H=Math.round(h),unit=H/b.height;
  const ink=night?'#131f32':'#242e35',dark=night?'#202d3c':'#424e57',iron=night?'#434f62':'#7c8183';
  const teal=night?'#1b4245':'#27746e',green=night?'#448083':'#4ea092';
  const wall=night?'#515967':'#c2beb2',cream=night?'#828385':'#f1ead3',glass=night?'#efb673':'#527b85';
  const r=(x,y,a,k,colour)=>{
    g.fillStyle=colour;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(k)));
  };
  const label=(text,x,y,max,size)=>{
    g.fillStyle=night?'#ffdaa2':'#fffbe9';
    g.font='bold '+Math.max(4,Math.floor(size))+'px "Nirmala UI",Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y,max);
  };
  g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
  r(0,0,W,H,wall);r(0,H*.68,W,H*.32,teal);r(0,H-2,W,2,dark);
  const count=roof&&edge%2?23:hall?5:Math.max(1,Math.round(W/unit/3.8)),bay=W/count;
  for(let j=0;j<count;j++){
    const x=j*bay;
    if(roof){
      r(x,3,bay,H-4,dark);
      if(edge===1){
        r(x,4,bay,H*.58,ink);r(x,H*.75,bay,H*.21,iron);
        r(x+bay*.4,H*.34,bay*.22,H*.43,wall);
        r(x+bay*.42,H*.38,bay*.18,H*.12,ink);
        r(x+bay*.44,H*.4,bay*.06,1,'#87d876');
        r(x+bay*.54,H*.54,2,H*.31,ink);
        for(let t=0;t<3;t++)r(x+bay*.14+t*bay*.27,H*.82,2,2,'#f7bb58');
      }else for(let a=2;a<bay;a+=3)r(x+a,4,1,H-5,iron);
    }else if(hall){
      const door=edge===2;
      r(x+1,H*.27,bay-1,H*.61,iron);
      for(let t=1;t<bay;t+=4)r(x+t,H*.28,1,H*.6,'#b4c2bd65');
      if(door){
        r(x+2,H*.32,bay-4,H*.67,ink);
        const drop=H*(j%3===1?.62:.15);
        r(x+3,H*.32,bay-6,drop,wall);
        for(let v=0;v<drop-1;v+=3)r(x+3,H*.32+v,bay-6,1,iron);
        r(x+3,H*.32+drop-2,bay-6,2,green);
        r(x+4,H*.32+drop,bay-8,1,night?'#ffc36f':'#666566');
        r(x,H*.86,3,H*.14,'#efba55');
        for(let k=0;k<3;k++)r(x,H*.86+k*H*.05,3,1,ink);
        label('0'+(j+1),x+bay*.5,H*.22,bay*.36,unit*.52);
      }else{
        r(x+3,H*.32,bay-6,H*.18,ink);
        for(let t=4;t<bay-6;t+=6)r(x+t,H*.35,5,H*.11,j%2?glass:'#4e616e');
      }
    }else{
      const floors=Math.max(1,Math.round(b.height/3.3)),step=H/floors;
      for(let k=0;k<floors;k++){
        const y=k*step,door=!j&&k===floors-1&&(edge===2||edge===3);
        const hh=door?step*.76:step*.4;
        r(x+bay*.19,y+.24*step,bay*.66,hh,ink);
        r(x+bay*.22,y+.27*step,bay*.57,hh*.74,glass);
        if(night&&j%2)r(x+bay*.22,y+.27*step,bay*.57,hh*.74,iron);
        r(x+bay*.48,y+step*.25,1,hh*.8,dark);
        r(x+bay*.14,y+step*.2,bay*.77,2,teal);
        r(x+bay*.14,y+step*.2,bay*.77,1,green);
        r(x,y+step-2,bay,2,iron);
        if(!door)for(let v=.35;v<.6;v+=.11)r(x+bay*.18,y+step*v,bay*.7,1,ink);
      }
    }
    r(x,1,2,H,iron);r(x,1,1,H,cream);
  }
  const fascia=hall?.26:roof?.16:.11;
  r(0,0,W,H*fascia,teal);r(0,0,W,2,green);r(0,H*fascia,W,1,dark);
  if(hall)for(let i=0;i<W;i+=4)r(i,3,1,H*fascia-4,'#1622302d');
  if(hall&&edge===2)label('PMPML    •    BANER',W/2,H*.117,W*.72,unit*.87);
  if(id===1122242507&&edge===3)label('बाणेर',W/2,unit*.38,W*.8,unit*.58);
  g.restore();
  return true;
}

// Original depot artwork on world-facing boards. Draw narrow strips so the
// line of lettering stays parallel with the footpath as the camera turns.
const art=new Map();
function poster(id,night){
  const key=id+'/'+night;
  if(art.has(key))return art.get(key);
  const mural=id===2,img=surface(mural?480:168,mural?34:96);
  const g=img.getContext('2d'),r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const paper=night?'#aea9a7':'#f7edcc',navy=night?'#14293d':'#184466',red=night?'#b05549':'#dc5635';
  const aqua=night?'#375e72':'#71bccc';
  const text=(word,x,y,size,width,ink)=>{
    g.fillStyle=ink;g.font='bold '+size+'px "Nirmala UI",Arial,sans-serif';g.textBaseline='middle';
    g.textAlign='center';g.fillText(word,x,y,width);
  };
  const bus=(x,y)=>{
    r(x-1,y+1,47,16,navy);r(x,y,45,16,paper);r(x,y,45,2,'#278071');r(x,y+13,45,3,'#228171');
    for(let i=1;i<42;i+=6)r(x+i,y+4,5,6,navy);
    for(const s of [8,36]){r(x+s-3,y+14,6,5,'#222d37');r(x+s-1,y+15,2,3,'#859098');}
    r(x+1,y+11,43,1,red);
  };
  if(mural){
    r(0,0,480,34,aqua);
    for(let j=0;j<52;j++){
      const h=6+j*31%16,x=j*10;r(x,30-h,9,h,j%3?'#367898':'#4590a9');
      for(let i=0;i<h-3;i+=4)r(x+2,32-h+i,4,1,'#b5e5dd8a');
    }
    r(0,28,480,6,navy);
    for(let x=4;x<480;x+=9)r(x,31,5,1,paper);
    for(let x=2;x<480;x+=108){
      bus(x+6,11);
      r(x+64,6,3,23,'#534139');
      for(let j=-2;j<=2;j++)r(x+58+Math.abs(j),8+j*3,16-Math.abs(j)*2,4,j>0?'#2f6b59':'#85a94c');
      r(x+86,18,3,10,navy);r(x+84,12,7,9,red);r(x+85,7,5,5,navy);
    }
  }else{
    r(0,0,168,96,paper);r(0,0,168,4,red);r(0,92,168,4,red);
    if(id){
      text('बाणेर',84,22,25,148,red);text('ELECTRIC BUS DEPOT',84,47,14,151,navy);
      r(8,61,152,24,navy);text('P M P M L',58,73,13,85,paper);bus(112,65);
    }else{
      r(6,8,156,80,navy);
      for(let j=-12;j<=12;j++){
        const u=Math.round(28*Math.sqrt(1-(j/12.5)**2));
        r(44-u,45+j*2,u*2,2,j<1?'#efb549':red);
      }
      bus(21,48);text('PUNE',115,34,25,80,paper);text('GO ELECTRIC',114,61,11,78,'#ade2bc');
    }
  }
  art.set(key,img);return img;
}
function projectBoard(g,a,b,top,height,img,from=0,to=1){
  const w=Math.abs(b[0]-a[0]);
  if(w<.35)return;
  if(a[0]<b[0]){
    g.save();g.transform((b[0]-a[0])/w,(b[1]-a[1])/w,0,1,a[0],a[1]);
    g.drawImage(img,from*img.width,0,(to-from)*img.width,img.height,0,-top,w+.51,height);
    g.restore();
  }else{
    g.save();g.transform(1,(a[1]-b[1])/w,0,1,b[0],b[1]);
    g.fillStyle='#797275';g.fillRect(0,-top,w+.6,height);
    g.fillStyle='#3a3b40';g.fillRect(0,-top,.94,height);g.fillRect(0,-top+height*.68,w+.55,1);
    g.restore();
  }
}

export function paintDepot(g,project,state,add,visible){
  if(visible(-448,-29,1200))compound(g,project,state,add,visible,meadow);
  if(!visible(-357,-5,915))return;
  const {item,dark,iron,stone,cream,street,depth}=compound(g,project,state,add,visible,forecourt);
  for(const [x,y] of plugs){
    item(x,y,(p,bar,box)=>{
      box(-.44,-.61,.9,1.22,0,.24,stone,iron,cream);
      box(-.36,-.42,.72,.84,.24,1.94,'#cac8b8',iron,cream);
      for(const k of [-.43,.43]){
        bar([.33,k,1.62],[-.33,k,1.62],iron,.35);
        bar([.22,k,1.63],[-.06,k,1.63],dark?'#abffab':'#42ad68',.12);
        bar([0,k,1.2],[.72,k,.31],iron,.08);
        bar([.72,k,.31],[.8,1.6*k,1.44],iron,.08);
      }
    });
  }
  for(const [j,[x,y]] of boards.entries()){
    item(x,y,(p,bar,box)=>{
      box(-.69,-.55,1.38,1.1,0,.68,stone,iron,cream);
      for(const sign of [-1,1]){
        bar([sign*.5,0,.64],[sign*.5,0,9],iron,.16);
        for(let i=1;i<8;i++)bar([sign*.5,0,i],[-sign*.5,0,i+1],iron,.066);
      }
      const spot=(t,z)=>p(-t*.928,-t*.37,z);
      const a=spot(-5.2,5.76),b=spot(5.2,5.76);
      const h=a[1]-spot(-5.2,11.64)[1],step=b[1]-spot(5.2,11.64)[1];
      for(let i=0;i<9;i++){
        const u=i/9,v=(i+1)/9,H=h+(step-h)*(u+v)/2;
        projectBoard(g,spot((u-.5)*10.4,5.76),spot((v-.5)*10.4,5.76),H,H,poster(j,dark),u,v);
      }
      for(const i of [-4,-1.4,1.4,4]){
        bar([-i*.928,-i*.37,11.62],[-i*.928,-i*.37,12],iron,.12);
        bar([-i*.928-.42,-i*.37,12],[-i*.928+.42,-i*.37,12],dark?'#ffdf91':iron,.17);
      }
    },110);
  }
  for(const [j,[x,y]] of mural.slice(0,2).entries()){
    const [u,v]=mural[j+1];
    for(let i=0;i<12;i++){
      const X=x+(u-x)*(i+.5)/12,Y=y+(v-y)*(i+.5)/12;
      if(!visible(X,Y,44))continue;
      const d=project(X,Y)[2];
      if(street&&(d>125||d<Math.max(4,depth*.62)||add.hidden?.(X,Y,1.2,2.65)))continue;
      const p=t=>project(x+(u-x)*t/12,y+(v-y)*t/12);
      const k=project(X,Y)[1]-project(X,Y,2.35)[1];
      add(X,Y,()=>{
        const step=(2-j)*12-i;
        projectBoard(g,p(i+1),p(i),k,k,poster(2,dark),(step-1)/24,step/24);
      },true);
    }
  }
}
