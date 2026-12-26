// Baner Road west of the Syngenta junction. Coordinates are in map metres.
import {drawGreen} from './baner-green.js';
import {drawVehicle} from './baner-roads.js';
import {drawPerson} from './baner-people.js';
import {verge} from './baner-verge.js';
import {glow} from './baner-canvas.js';

// Follow the midpoint of the two OSM carriageways, including the shallow bend.
const axis=[[-320,-79.63],[-300,-72.82],[-283,-67.03],[-256,-57.63],[-211,-41.59],
  [-181,-30.88],[-169,-26.57],[-146,-18.31],[-130,-12.09],[-106,-2.65]];
function median(x){
  const i=Math.max(1,axis.findIndex(([a])=>a>=x));
  const [u,v]=axis[i-1],[a,b]=axis[i];
  return v+(x-u)*(b-v)/(a-u);
}
const fence=[];
for(const [start,end] of [[-320,-302],[-298,-258],[-254,-220],[-216,-178],[-174,-132],[-128,-106]]){
  const xs=[start,...axis.map(([x])=>x).filter(x=>x>start&&x<end),end];
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i];
    fence.push([[a,median(a)],[b,median(b)],'mesh']);
  }
}
export const westWalls=[
  ...fence,
  [[-255,-39.9],[-226,-30.2],'hospital'],
  [[-216.7,-27.4],[-210.2,-25],'planter'],
  [[-206,-23.5],[-201.2,-21.7],'planter'],
  [[-207,-58.3],[-157,-39.6],'blue'],
  [[-192,-11.8],[-102,22.4],'blue'],
  [[-316,-51],[-306,-47.5],'blue'],
  [[-299,-45.4],[-289,-41.9],'blue'],
  [[-106,-16.7],[-100.8,-15.9],'rail'],
  [[-96,-15.3],[-91.8,-14.7],'rail'],
  [[-250.7,-72.8],[-231,-66.2],'planter']
];

export function westGround(view,path,slab){
  if(view.left> -47||view.right< -325||view.bottom< -110||view.top>45)return;
  // Leave service drives open across the red paved footpath.
  for(const [a,b] of [[-317,-304],[-297,-286],[-280,-261],[-254,-223],[-216,-169],[-169,-123],[-123,-98]]){
    const p=(x,d)=>[x,median(x)+d];
    path(p(a,10.1),p(b,10.1),p(b,14.9),p(a,14.9),6,b-a,'#ae8672');
    slab(p(a,11),p(b,11),p(b,11.35),p(a,11.35),'#c6ae8a');
    slab(p(a,14.9),p(b,14.9),p(b,19.2),p(a,19.2),'#8b8c69');
  }
  path([-251,-68],[-214,-55.5],[-212,-72],[-252,-77],15,39,'#aa9d8b');
  path([-208,-51],[-155,-32],[-155,-40],[-207,-58],7,49,'#a99a8a');
  path([-154,-28],[-135,-21],[-134,-41],[-154,-43],14,16,'#b6aaa0');
  path([-127,-21.4],[-110,-14.7],[-109,-24],[-125,-29],8,17,'#ae9485');
  path([-107,-13],[-84,-3.7],[-84,-17],[-106,-20],9,20,'#b3a699');
  path([-82,-3.5],[-60,5.2],[-60,-11],[-82,-14],12,22,'#a5978a');
  path([-281,-53],[-263,-47],[-266,-41],[-281,-43],8,19,'#988a80');
  path([-256,-47],[-223,-35],[-225,-30],[-257,-40],7,33,'#af9b87');
  slab([-255,-39.6],[-226,-30],[-226,-26.5],[-256,-33.1],'#7d834f');
  path([-217,-32.4],[-198,-25.5],[-200,-16.5],[-218,-20],6,18,'#9f9280');
}

export const rect=c=>(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
export function line(c,a,b,ink,w=1){
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=ink;c.lineWidth=w;c.stroke();
}
function face(c,ink,...corners){
  c.beginPath();for(const v of corners)c.lineTo(Math.round(v[0]),Math.round(v[1]));
  c.closePath();c.fillStyle=ink;c.fill();
}
export function label(c,text,x,y,w,h,color){
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;
  c.font='bold '+h+'px "Nirmala UI",Arial,sans-serif';c.fillText(text,x,y,w);
}

export function boundaries(c,p,s,add,visible,runs=westWalls,paintPanel){
  const n=s.night>.42,street=!!add.vehicle,playerDepth=street&&s.player?p(s.player.x,s.player.y)[2]:0;
  for(const [[x,y],[u,v],kind] of runs){
    const mesh=kind==='mesh'||kind==='stoneMesh',hoarding=kind==='hoarding',blue=kind==='blue'||kind==='tin'||kind==='screen'||hoarding,rail=kind==='rail'||kind==='parapet',green=kind==='planter';
    const count=Math.ceil(Math.hypot(u-x,v-y)/(blue?3.85:2.75)),dx=(u-x)/count,dy=(v-y)/count;
    for(let i=0;i<count;i++){
      const a=x+i*dx,b=y+i*dy,m=a+dx/2,k=b+dy/2;
      if(!visible(m,k,45))continue;
      const d=street?p(m,k)[2]:0;
      if(street&&(d<playerDepth*.54||d>115||add.hidden?.(m,k,blue?2.1:1.68,blue?3.1:2.91)))continue;
      const detail=!street||d<61;
      const at=(t,z)=>p(a+t*dx,b+t*dy,z);
      function paint(c){
        if(street&&d<playerDepth-1&&(blue||kind==='hospital')){
          const distance=Math.abs(p(m,k)[0]-s.screen[0]);
          c.globalAlpha*=Math.min(1,.22+distance/125);
        }
        const strip=(t,w,z,h,col)=>face(c,col,at(t,z),at(t+w,z),at(t+w,z+h),at(t,z+h));
        const bar=(z,col,w=1)=>line(c,at(0,z),at(1,z),col,w);
        if(kind==='divider'){
          strip(0,1,0,1.08,i%2?'#93897c':'#9b9185');
          strip(0,1,0,.19,'#68615b');bar(1.08,'#d6cdbb',1.35);
          strip(.975,.025,.18,.89,'#736a61');
          if(detail){
            for(const u of [.16,.82])strip(u,.033,.73,.065,'#675e54');
            const t=(i*7%17)/25;
            strip(t,.18,.84,.17,'#85796966');strip(.55,.09,.2,.31,'#655e5730');
          }
        }else if(mesh||rail){
          strip(0,1,0,.24,rail?'#888378':i%2?'#504c45':'#d4c6aa');
          bar(.24,'#b6b1a3');
          const top=rail?1.85:1.22;
          if(detail){
            // Interlocking wire diamonds. Fade to a translucent plane in the distance.
            if(mesh){
              for(let j=0;j<8;j++)for(const step of [1,-1]){
                const t=j/8,w=Math.min(step>0?1-t:t,.375);
                if(w>0)line(c,at(t,.23),at(t+step*w,.23+w*2.55),'#393c4177',.68);
                if(w<.375)line(c,at(t,top),at(t-step*(.375-w),top-(.375-w)*2.55),'#313c4480',.65);
              }
            }else{
              for(let j=0;j<14;j++)line(c,at(j/14,.2),at(j/14,top),'#353238',1.2);
              bar(1.49,'#302e30');
            }
          }else strip(0,1,.23,top-.23,'#41434138');
          bar(top,'#393f40',1.15);
          line(c,at(0,0),at(0,top+.13),'#2b3437',1.5);
          if(kind==='stoneMesh'){
            strip(0,1,0,.68,n?'#3d3541':'#797369');
            if(detail)for(let row=0;row<3;row++)for(let j=0;j<5;j++){
              const t=Math.max(0,j*.27-.13*(row%2));
              if(t<1)strip(t,Math.min(.25,1-t),.03+row*.21,.18,(j+row+i)%3?'#c8b99d54':'#332c3655');
            }
            bar(.68,n?'#706d72':'#cbbfac',1.7);
          }
          if(rail)strip(0,.19,0,2.01,'#b8a785');
          if(kind==='parapet'){
            strip(0,1,0,.76,'#a3937c');strip(.97,.03,0,.76,'#766b5f');
            bar(.77,'#d3ba98',1.25);
            if(detail)for(let j=0;j<14;j++)line(c,at(j/14,.78),at(j/14,1.95),'#b7b7a8',.88);
          }
          if(mesh&&detail){
            // Sparse creepers follow individual links rather than hiding the wire.
            for(let j=0;j<6;j++){
              const seed=Math.sin((j+1)*3.73+a*41),u=(j+.5)/6;
              const h=.4+.75*Math.abs(seed),k=seed*.08;
              line(c,at(u,.18),at(u+k,h),'#514b32',.7);
              for(let m=0;m<3;m++){
                const v=u+k-.04*Math.sin(j+m*5);
                strip(v,.046,h-.11*m,.083,m===0?'#79834d':m===1?'#334e32':'#485831');
              }
            }
          }
        }else if(blue){
          strip(0,1,0,2.8,hoarding?(i%3?'#9eb8a0':'#d5cfb6'):kind==='tin'?(i%2?'#dadacd':'#384e69'):
            kind==='screen'?(i%3?'#4e5a60':'#62696e'):i%3?'#357d99':'#3485a9');
          if(hoarding&&detail)for(let j=0;j<13;j++){
            const h=.11+.36*Math.abs(Math.sin(a*13+j*4));
            strip(j/13,.046,2.8-h,h,'#87492c7d');
            strip(j/13,.064,0,h*.74,'#60342078');
          }
          if(detail)for(let j=0;j<16;j++){
            line(c,at(j/16,.1),at(j/16,2.78),'#21485b84',1.1);
            line(c,at((j+.4)/16,.05),at((j+.4)/16,2.8),'#a1dadb72',.65);
          }
          bar(2.79,'#abd2d5');bar(.15,'#565348',2);
          for(const z of [.55,2.23])bar(z,'#25597478',.8);
          line(c,at(0,0),at(0,2.86),'#555958',1.4);
          if(i%4===1){
            strip(.3,.2,.91,.72,'#d5d1b3');strip(.3,.2,1.36,.18,'#ad4533');
            strip(.54,.14,1.1,.48,'#dfc47f');
          }
        }else{
          const h=green?.8:2.66;
          strip(0,1,0,h,n?'#8f8d8c':i%2?'#d5d1bf':'#d1cbbb');
          strip(0,1,0,.32,'#8a8374');bar(h,n?'#aca891':'#fff7e2',1.4);
          line(c,at(0,0),at(0,h),'#8a807655');
          if(green){
            strip(0,1,h,.84,n?'#28372a':'#46592e');
            if(detail)for(let j=0;j<13;j++){
              const dz=.06*Math.sin(i*4+j*45);
              strip(j/13,.077,h+.33+dz,.5+dz,j%2?'#63723b':'#596d39');
              strip(j/13,.077,h+.72+dz,.12,j%3?'#899450':'#a1a759');
            }
          }else if(kind==='hospital'){
            strip(.9,.1,.3,h-.23,'#e4e0d4');
            // Paint each part of the sign at the depth of its own wall panel.
            if(i<4&&(!street||at(1,0)[0]<at(0,0)[0])){
              const a=at(1,0),b=at(0,0);
              c.save();
              c.transform((b[0]-a[0])/23,(b[1]-a[1])/23,0,(b[1]-at(0,h)[1])/27,a[0],a[1]);
              c.beginPath();c.rect(-.2,-27,23.4,27);c.clip();
              c.translate(i*23-23,0);hospital(c,n);c.restore();
            }
            if(i%3===1&&i>3){
              strip(.09,.68,.78,.91,'#4f5453');
              for(let j=0;j<6;j++)strip(.08,.69,.81+j*.16,.055,'#a4a493');
            }
          }
        }
      }
      if(add.panel)add.panel(m,k,kind+'/'+n,paint);
      else add(m,k,()=>paintPanel?paintPanel(m,k,at,paint):paint(c),true);
    }
  }
}

// Split the roof masts into trusses, dishes and antenna strips. Anchor the feet
// behind the parapet so the building itself masks the lower part from the road.
export function mast(c,p,x,y,z,h,add,visible){
  if(!add.vehicle||!visible(x,y,44))return;
  add(x,y,()=>{
    const at=(t,i)=>p(x+t*(1-i*.58),y,z-1.1+(h+1.1)*i);
    for(const t of [-1,0,1])line(c,at(t,0),at(t,1),'#585b5b',1.2);
    for(let i=0;i<8;i++){
      const l=i%2?1:-1;
      line(c,at(l,i/8),at(-l,(i+1)/8),'#8e8d85',1);
      line(c,at(-1,i/8),at(1,i/8),'#665c55');
    }
    for(const t of [-2,2]){
      line(c,at(0,.84),at(t,.84),'#545557');
      line(c,at(t,.77),at(t,1.01),'#707577',3.4);
      line(c,at(t,.78),at(t,1.02),'#e0e4db',2);
    }
    line(c,at(0,.92),at(0,1.14),'#47454a');
  },true);
}

export function lights(c,p,s,add,visible,depth,axisY=median,poles=[-112,-147,-182,-214,-245,-281,-316],footpath=[]){
  const lit=s.night>.38;
  // Paired highway lanterns stand on the median, with separate flared
  // pedestrian lamps along the hospital wall.
  function lamp(x,y,paired){
    if(!visible(x,y,84))return;
    const a=p(x,y);
    if(depth&&a[2]<depth-2)return;
    const height=paired?10.4:4.29;
    if(lit)add.light?.(x,y,paired?5.8:3.1,'#f8c378',.47);
    add(x,y,()=>{
      const top=p(x,y,height),k=(a[1]-top[1])/height;
      const metal=paired?'#504e4b':'#292e32',bulb=lit?'#fff1bc':'#dbdace';
      function halo([u,v],r){
        if(!lit||k<2.4)return;
        c.save();c.globalCompositeOperation='screen';c.globalAlpha*=s.night;
        glow(c,u,v,k*r,'#ffb24f96');glow(c,u,v,k*.62,'#ffebacbe');c.restore();
      }
      line(c,a,top,metal,Math.max(1,k*.18));
      line(c,a,p(x,y,.83),metal,Math.max(1,k*.32));
      if(paired){
        for(const sign of [-1,1]){
          const q=(r,z)=>p(x-.34*sign*r,y+.94*sign*r,height+z);
          line(c,top,q(1.7,.33),metal,Math.max(.7,k*.10));
          line(c,q(1.65,.33),q(2.46,.33),'#424145',Math.max(1,k*.26));
          line(c,q(1.79,.2),q(2.36,.2),bulb,Math.max(.7,k*.1));
          halo(q(2.08,.14),2.8);
        }
      }else{
        const [u,v]=top;
        face(c,bulb,[u-.46*k,v-.4*k],[u+.46*k,v-.4*k],[u+.13*k,v],[u-.13*k,v]);
        line(c,[u-.48*k,v-.43*k],[u+.48*k,v-.43*k],metal);
        halo([u,v-.19*k],1.96);
      }
    },true);
  }
  for(const x of poles){
    lamp(x,axisY(x),true);
    for(const j of [-6,-1.25,2.5]){
      const u=x+j;
      if(!visible(u,axisY(u),24))continue;
      add(u,axisY(u),()=>{
        const base=p(u,axisY(u),.17);
        for(const side of [-1,0,1]){
          const a=p(u+side*.36,axisY(u)+side*.13,1.36+.24*Math.sin(x+side*4));
          line(c,base,a,'#574a33',.72);
          c.fillStyle=side===0?'#717139':'#506638';
          c.fillRect(a[0]-1,a[1],2.7,2);
        }
      },true);
    }
  }
  for(const [x,y] of footpath)lamp(x,y,false);
  if(axisY!==median)return;
  for(const x of [-308,-296,-280,-269,-254,-242,-232,-216,-204,-136,-123]){
    lamp(x,median(x)+(x< -180?12.9:-13.9),false);
  }
}

function billboard(g,front){
  const r=rect(g);
  for(const x of [-39,38])r(x,-164,2,164,'#514a45');
  r(-44,-163,88,113,front?'#525064':'#514449');
  if(front){
    for(let i=0;i<15;i++)r(-44,-116+i*4,88,4,'rgba(192,109,85,'+i/22+')');
    for(let i=0;i<3;i++){
      g.strokeStyle='#caac80';g.lineWidth=.88;g.beginPath();
      g.ellipse(-5+i*4,-111,19,26,.43,0,Math.PI*2);g.stroke();
    }
    for(let i=0;i<8;i++)r(-19+i*5,-79,3,1.5,'#e4c795');
  }else{
    for(let i=-43;i<43;i+=9)r(i,-163,1,113,'#968174');
    for(let i=-161;i< -50;i+=12)r(-43,i,86,1,'#b2987c');
  }
  for(const x of [-31,0,31])r(x,-165,5,2,'#34363d');
}

function hospital(g,night){
  const r=rect(g);
  r(-46,-26,92,17,night?'#c7cccb':'#eeeade');
  r(-46,-9,92,.7,'#948c7d');r(-46,-27,92,1,'#fff8e3');
  label(g,'manipal',-23,-20,41,11,'#063d76');label(g,'hospitals',21,-20,45,11,'#087778');
  label(g,'LIFE’S ON',24,-12.5,28,5,'#103d68');
  r(39,-15,5,5,'#c93334');r(41,-14,1,3,'#fff');r(40,-13,3,1,'#fff');
}
function pillar(g,dmart){
  const r=rect(g),white='#fbf7df';
  r(-2,-58,4,58,'#595756');r(-2,-58,1,58,'#d1c6b4');
  if(dmart){
    r(-13,-60,26,28,'#d5d5c6');r(-12,-59,24,25,white);
    r(-11,-56,22,15,'#186333');label(g,'डी मार्ट',0,-48,20,7,white);
    label(g,'D MART',0,-37,19,4,'#256546');
  }else{
    r(-10,-59,20,23,'#c1c7ca');r(-9,-58,18,21,'#086b99');
    g.save();g.translate(0,-50);g.rotate(.73);
    r(-4,-7,8,14,white);r(-3.5,-6.5,7,6,'#cb182f');r(-3.5,.5,7,6,'#076c9c');
    for(const [x,y] of [[-1,-4],[-3,1],[.5,4]])r(x,y,2,2,white);
    g.restore();label(g,"Domino's",0,-40,17,4,white);
  }
}

// A pan kiosk at Sai Krupa, a parasol west of the grocery entrance and the
// canvas peaks along the southern takeaway strip. No made-up vendor names.
export function stall(c,p,add,panel,x,y,style,t){
  const pan=style==='pan',parasol=style==='parasol'||style==='blue';
  const w=parasol?1.42:1.72;
  if(!pan){
    add(x,y,()=>{
      const peak=p(x,y,parasol?3.08:3.42);
      const edge=i=>{
        const angle=i*Math.PI/(parasol?4:2)+(parasol?.24:1.1);
        return p(x+w*Math.cos(angle),y+w*Math.sin(angle),2.44);
      };
      const colors=style==='blue'?['#1e5577','#46728e','#718d9e','#355877','#264861','#24465f','#274c5e','#6394ac']:
        parasol?['#397948','#d4a331','#955249','#145b96','#318948','#e2c041','#b64334','#2b87b1']:
        ['#ae2927','#df4335','#a3232a','#ee563e'];
      const order=colors.map((_,i)=>i).sort((a,b)=>edge(a)[1]+edge(a+1)[1]-edge(b)[1]-edge(b+1)[1]);
      if(parasol)line(c,p(x,y),peak,'#b1a583',1.6);
      for(const i of order){
        const a=edge(i),b=edge(i+1);
        if(!parasol)line(c,a,[a[0],a[1]+p(x,y)[1]-p(x,y,2.44)[1]],'#625e55',1.3);
        face(c,colors[i],peak,a,b);line(c,a,b,parasol?'#dcc794':'#89262a',1.6);
      }
    },true);
  }
  panel(x,y+(style==='tent'?-.51:.31),24,g=>{
    const r=rect(g);
    if(pan){
      r(-12,-28,24,28,'#884736');r(-11,-21,22,11,'#473932');
      r(-13,-29,26,7,'#902427');label(g,'महालक्ष्मी पान',0,-25,24,5,'#ffeea1');
      for(let i=0;i<7;i++){
        const color=['#eebb42','#a5ba69','#ca6544','#eeead0'][i%4];
        for(let j=0;j<3;j++)r(-10+i*3,-21+j*3,2.4,2.2,color);
      }
    }
    r(-10,-10,20,10,pan?'#943425':parasol?'#b8372b':'#a04a33');
    r(-10,-3,20,2,'#733328');r(-10,-11,20,2,'#beb5a0');
    r(-9,-9,18,1,'#663127');r(-8,-7,1,4,'#d88050');
    r(-9,-15,7,4,'#838686');r(-10,-15,9,1,'#dfd4b9');r(-8,-14,1,3,'#f3e0bc');
    for(let i=0;i<3;i++){
      r(1+3*i,-14-i,2,3+i,['#edc37f','#fff1d1','#5e8a4c'][i]);
      r(1+3*i,-15-i,2,1,'#c4362b');
    }
    if(!pan)for(let i=0;i<5;i++){
      const q=(t*.46+i*.2)%1;
      r(-6+1.3*Math.sin(t*2+q*7),-15-q*7,1+q,1.3,'rgba(253,243,213,'+(.51*(1-q))+')');
    }
  },.96,.27);
  add.light?.(x,y,3,'#ffb569',.55);
}

export function steps(g,w){
  const r=rect(g);
  for(let i=0;i<5;i++){
    r(-w/2,-2*i-2,w,2,i%2?'#827770':'#776b61');
    r(-w/2,-2*i-2,w,1,'#cbbfa8');
  }
  for(const k of [-1,1]){
    r(k*(w/2-1),-18,1.6,18,'#555456');
    r(k*(w/2-1),-18,.68,18,'#d2c5ac');
  }
}

export function blockProps(c,p,s,add,visible,sprite){
  const t=s.reduced?0:s.t||0,street=!!add.vehicle;
  const depth=street&&s.player?p(s.player.x,s.player.y)[2]:0;
  function plant(x,y,id,size,kind='tree'){
    const small=kind==='bush'||kind==='pot'||kind==='scrub';
    if(!visible(x,y,120))return;
    if(!small){
      add.treeShade?.(x,y,size*1.3);
      if(street&&p(x,y)[2]<depth-1.9)return;
    }
    if(add.hidden?.(x,y,size*(small?2.1:6.35),size*(small?2.8:10.5),size*.64))return;
    sprite(x,y,()=>{
      if(!street&&s.screen&&!s.selfie){
        const [u,v]=p(x,y),[px,py]=s.screen;
        const k=size*.69;
        if(Math.abs(u-px)<(small?14:42)*k+6&&v>py-18&&v<py+(small?22:99)*k)c.globalAlpha*=.16;
      }
      c.scale(size,size);
      if(!s.reduced&&kind==='palm')c.transform(1,0,.018*Math.sin(t*1.15+id*2),1,0,0);
      drawGreen(c,id,kind,s.night);
    },110);
  }
  function person(x,y,kind,variant,fx=1){
    sprite(x,y,()=>drawPerson(c,[0,0],{kind,variant,fx,fy:.18,t,reduced:s.reduced,umbrella:s.rain}));
  }
  function park(x,y,dx,dy,id,kind='parked',height=0){
    if(!visible(x,y,65))return;
    if(street)add.vehicle(x,y,dx,dy,kind,id,null,height);
    else add(x,y,()=>{
      if(height)c.translate(0,p(x,y,height)[1]-p(x,y)[1]);
      drawVehicle(c,p,x,y,dx,dy,kind==='delivery'?'parked':kind,Math.abs(id));
      if(kind==='delivery'){
        const [u,v]=p(x-dx*.7,y-dy*.7,1.5);
        const r=rect(c);r(u-4,v-3,8,7,'#d9a136');r(u-4,v-4,8,2,'#f7d173');r(u-4,v-2,8,1,'#463831');
      }
    });
  }
  return {plant,person,park,t,depth,street};
}

export function westBlock(c,p,s,add,visible,panel,sprite){
  if(!visible(-184,-32,630))return;
  const {plant,person,park,t,depth,street}=blockProps(c,p,s,add,visible,sprite);
  const n=s.night>.42;
  boundaries(c,p,s,add,visible);
  verge(c,p,s,add,visible,panel,sprite);
  lights(c,p,s,add,visible,depth);
  for(const [x,y] of [[-73,-11],[-118,-25],[-146,-39],[-206,-19],[-231,-72],[-246,-39],[-275,-44]]){
    add.light?.(x,y,5,'#fbd08e',.48);
  }
  // Prime Business Bay, Techlead Bhavan, Sai Krupa and Unecha Estate.
  mast(c,p,-100,-22.9,11.5,10,add,visible);
  mast(c,p,-121,-30,20.5,8.5,add,visible);
  if(!street||p(-137.15,-45)[2]>depth)panel(-137.15,-45,88,billboard,-.1,.995);
  for(const [x,y,w] of [[-76,-11.4,47],[-67,-9.8,42],[-118,-25.3,64],[-146,-39,76],
    [-208,-20.2,49],[-275,-44,75]])panel(x,y,w,g=>steps(g,w),.99,.13);
  for(const [x,y,id] of [[-80,-8,10],[-71,-7.8,7],[-86,-10,1],[-136,-34,0],[-151,-35,5]]){
    park(x,y,.41,-1,id,'car');
  }
  for(const [x,y,id] of [[-63,-5,1],[-64,-5.4,5],[-77.5,-6,2],[-105,-14.8,2],[-103.8,-14.5,5],
    [-102.5,-14,6],[-126,-23,9],[-124.6,-22,4],[-123.3,-21.7,7],[-122,-21.5,3],[-116,-20,6],
    [-148,-33,4],[-146.8,-32.8,9],[-145.6,-32.5,5],[-141,-32.4,1]])park(x,y,.42+.18*Math.sin(x),-1,id);
  for(const [x,y,id,k,kind] of [[-60.9,-4,19,2.22,'sparse'],[-84,-15,41,2.25,'palm'],[-88,-18,12,2.4],[-107.7,-22,22,1.9],
    [-111,-26,13,2.85,'sparse'],[-113.6,-25.4,11,1.45,'ashoka'],[-124.9,-25.7,43,1.34,'ashoka'],[-125.7,-33,4,2.95],[-133,-31,7,2.2,'sparse'],[-155,-40,6,2.4],
    [-164,-42,18,2.45],[-171,-48,2,1.64],[-182,-51,13,2.81],[-189,-53,9,2.7,'palm'],
    [-200,-57,36,2.2],[-204,-61,5,2.64]])plant(x,y,id,k,kind);
  for(const x of [-99,-96,-95,-94,-92.6])plant(x,-16+(x+99)*.15,Math.abs(x|0),.8,'pot');
  for(const x of [-122.2,-115.2])plant(x,-25.8,Math.abs(x|0),.8,'pot');
  stall(c,p,add,panel,-113,-23.2,'pan',t);
  person(-114.8,-23.4,'neighbor',6);person(-112.4,-21.7,'student',1,-1);
  person(-79,-10.2,'neighbor',4);person(-74,-9,'reader',3,-1);person(-97,-16.6,'student',5);
  person(-143,-37,'reader',2);person(-141,-37.6,'neighbor',1,-1);
  // A leaning two-wheeled handcart with tied canvas sacks.
  panel(-66.3,-4.35,23,g=>{
    const r=rect(g);
    for(const i of [-8,7]){r(i,-5,3,5,'#2e2c29');r(i+1,-4,1,2,'#a79d82');}
    r(-10,-6,21,2,'#70533a');r(-10,-7,23,1,'#c48e4b');
    for(const [x,y] of [[-8,-12],[0,-12],[-4,-17]]){
      r(x,y,8,5,'#b39162');r(x+1,y-1,6,4,'#d9bf8a');r(x+3,y-1,1,5,'#826847');
    }
  },.98,.22);
  // Hospital forecourt. The wall breaks at both of the mapped drives.
  for(const x of [-262.6,-255.4,-225.6,-217.1]){
    const y=-39.9+(x+255)*.334;
    panel(x,y,9,g=>{
      const r=rect(g);
      r(-4,-33,8,33,'#b9b6ac');r(-4,-33,2,33,'#f3efdd');r(-5,-34,10,2,'#686861');
      r(-3,-38,6,4,n?'#ffe19b':'#f5f1df');
    },.96,.31);
  }
  for(const x of [-255,-252,-246,-243,-240,-237,-234,-231,-228,-226,-224]){
    panel(x,-42.25+(x+255)*.334,3,g=>{
      const r=rect(g);r(-1,-10,2,10,'#313135');r(-1,-8,2,2,'#e4cc79');r(-1,-3,2,1,'#b6b7a2');
    },.95,.32);
  }
  for(const [x,y,id,k,kind] of [[-263.5,-38.4,7,2.95],[-255,-36,11,2.96],[-247,-34,14,2.65],
    [-242,-31.8,15,3.64],[-238,-31,8,2.87],[-230,-30.1,22,3.62,'sparse'],[-226.8,-28.3,47,2.34],
    [-215.4,-23.5,11,1.78,'palm'],[-212,-24.5,13,1.08,'bush'],[-202.8,-21.6,5,1.57,'palm'],
    [-201.1,-20.5,19,1.55],[-267,-41,6,1.9,'sparse'],[-282,-44,4,2.4]])plant(x,y,id,k,kind);
  for(const [[x,y],[a,b],kind] of westWalls)if(kind==='planter'){
    const count=Math.floor((a-x)/1.22);
    for(let i=0;i<=count;i++)plant(x+(a-x)*i/count,y+(b-y)*i/count,i+8,1.04,'bush');
  }
  person(-262,-41,'neighbor',2);person(-254,-41,'reader',4);person(-217.5,-31,'student',3);
  person(-210,-22,'neighbor',5);person(-207,-22.6,'reader',1,-1);
  // Grocery forecourt, two-wheeler parking, separate office and shop entrances.
  // The deep green sun canopy projects out of the store above the hedge.
  for(let i=0;i<8;i++){
    const x=-250.8+2.66*i,y=-76.5+i*.325;
    if(!visible(x,y,68)||street&&p(x,y)[2]<depth-1.5)continue;
    add(x+1.06,y+2.34,()=>{
      const a=p(x,y,5.7),b=p(x+2.7,y+.33,5.7);
      const l=p(x-.53,y+4.34,4.1),r=p(x+2.17,y+4.67,4.1);
      face(c,n?'#125446':i%2?'#286f61':'#246b5b',a,b,r,l);
      line(c,l,r,'#153d34',2);line(c,a,l,'#5b998060');
      if(n)line(c,l,r,'#ffdb875e',.6);
      if(i%2===0)line(c,p(x,y,7.35),l,'#393c3c',.78);
    },true);
  }
  for(let i=0;i<15;i++){
    const x=-249.2+i*1.18;
    if(i===6||i===11)continue;
    park(x,-70.6+i*.405,.23+.28*Math.sin(i),-1,i+3);
  }
  for(let i=0;i<6;i++)park(-222+i*1.22,-63+i*.4,.2,-1,i+8);
  for(const x of [-250,-239,-227,-222,-214])plant(x,-75+(x+250)*.123,Math.abs(x),1.25,'pot');
  for(const [x,y,k] of [[-257,-82,1.68],[-206,-65,2.79],[-213,-66,1.97],[-265,-78,1.37],[-285,-85,2.15],[-292,-87,2.2]])plant(x,y,-x,k);
  for(const x of [-217,-218,-219,-220.5,-222,-223,-225])plant(x,-69+(x+217)*.13,-x,2.17,'bush');
  if(!street||p(-260.1,-73.4)[2]>depth-1)panel(-260.1,-73.4,26,g=>pillar(g,true),.97,.2);
  stall(c,p,add,panel,-214.6,-60.9,'parasol',t);
  person(-215.1,-61.6,'server',4);person(-216.4,-60.4,'neighbor',5);
  person(-225.7,-69,'student',6);person(-223.3,-67.1,'reader',2,-1);person(-230,-65,'neighbor',6);
  park(-229,-62.6,.95,.35,1,'auto');park(-246.2,-66,.95,.35,4,'auto');
  // Delivery boxes over the rear racks, with a repeated red pip on the lid.
  panel(-270,-46.3,21,g=>pillar(g,false),.8,.62);
  panel(-268.4,-45.1,31,g=>{
    const r=rect(g);
    r(-15,-39,30,37,'#d5d9d1');label(g,"VEDA'S DENTAL",0,-35.3,28,4,'#31353b');
    for(let i=0;i<2;i++){
      r(-15+i*15,-32,14,30,i?'#603332':'#2b4970');
      for(let j=0;j<8;j++)r(-14+i*15,-30+3*j,j%3?12:9,1,j===0?'#edba4b':'#cdd8ce');
    }
  },.96,.33);
  for(let i=0;i<5;i++){
    const x=-279+i*1.28,y=-48.9+.4*i;
    park(x,y,.29,-1,i%2?2:12);
    if(!street||p(x,y)[2]>depth*.52)add(x,y,()=>{
      const at=(a,b,z)=>p(x+a-.13,y+b+.48,z);
      face(c,'#164e77',at(-.5,-.36,.92),at(.5,-.36,.92),at(.5,-.36,1.69),at(-.5,-.36,1.69));
      face(c,'#158bb8',at(-.5,-.36,1.69),at(.5,-.36,1.69),at(.5,.39,1.69),at(-.5,.39,1.69));
      line(c,at(-.44,-.36,1.61),at(.44,-.36,1.61),'#edf0ea');
      line(c,at(-.14,-.36,1.24),at(.12,-.36,1.42),'#f83d33',2);
    },true);
  }
  for(const [x,y] of [[-288.6,-50],[-291.75,-51.4],[-294.9,-52.6]]){
    stall(c,p,add,panel,x,y,'tent',t);
    person(x+.6,y+.52,'server',Math.floor(-x)%6);
  }
  person(-288,-51.8,'student',1);person(-293,-54,'reader',3,-1);person(-272,-45,'neighbor',4);
  for(const [x,y,k] of [[-281.2,-47,1.78],[-289,-46,3.45],[-295.6,-51,2.95],[-298,-48,3.3],[-307,-54,2.65],
    [-311,-53.9,3.2],[-316,-50,2.25],[-299,-31,3.6],[-314,-38,2.9]])plant(x,y,Math.round(-x),k);
  for(const x of [-287,-288,-289,-290,-295,-296,-297])panel(x,-53+(x+286)*.34,3,g=>{
    const r=rect(g);r(-1,-8,2,8,'#373634');r(-1,-7,2,1,'#a5a797');r(-1,-4,2,1,'#bab7a3');
  },.94,.34);
  park(-297.6,-54,.35,-1,6);park(-266,-47,.13,-1,12,'car');
}
