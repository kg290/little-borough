import {pix,line,poly,plane,iso,noise} from './district-props.js';
import {cache,surface,glow} from './baner-canvas.js';
import {font} from './trade-art.js';
import {paintedAt} from './occlusion.js';

const ink='#25313e',steel=['#b7c7c9','#76898d','#425c6a'],brass=['#ffce68','#d38437','#8e482b'];
const wood=['#e3b982','#ae7251','#784635'],stone=['#e6e3d6','#a9b1ad','#7b898a'];
const dark=['#566777','#35495a','#212f3c'],teal=['#7bc6bc','#31878c','#235169'];
const fixtures=cache(1400000),floorTiles=cache(840000);
const bar=(c,a,b,col)=>line(c,iso(...a),iso(...b),col);

function panel(c,x,y,a,b,base,height,color){
  poly(c,[iso(x,y,base),iso(a,b,base),iso(a,b,base+height),iso(x,y,base+height)],color);
}
function box(c,x,y,w,d,z,h,[top,front,side]){
  panel(c,x,y+d,x+w,y+d,z,h,front);
  panel(c,x+w,y,x+w,y+d,z,h,side);
  plane(c,x,y,w,d,z+h,top);
}
function label(c,x,y,z,word,tone,turn=1){
  const [a,b]=iso(x,y,z);
  c.save();c.translate(Math.round(a),Math.round(b));c.transform(turn,.5,0,1,0,0);
  letters(c,word,0,0,tone);
  c.restore();
}
function letters(c,word,u,v,tone){
  for(const letter of word){
    const bits=font[letter];
    if(bits)for(let i=0;i<15;i++)if(bits[i]==='1')pix(c,u+i%3,v+Math.floor(i/3),1,1,tone);
    u+=4;
  }
}
function ellipse(c,x,y,r,h,col){
  for(let s=-h;s<=h;s++){
    const w=Math.round(r*Math.sqrt(1-s*s/(h*h)));
    pix(c,x-w,y+s,w*2+1,1,col);
  }
}
function deskTop(c,w,d,z=15,shade=wood){
  for(const a of [.1,w-.17])for(const b of [.1,d-.17]){
    box(c,a,b,.1,.1,0,z-2,dark);
    bar(c,[a,b+.1,2],[a,b+.1,z-2],'#acb7b0');
  }
  box(c,0,0,w,d,z-3,2,dark);
  box(c,-.03,-.03,w+.06,d+.06,z-1,1,shade);
  bar(c,[0,d,z],[w,d,z],'#ffe4ad');
}
function cup(c,x,y,z,col='#a54c3c'){
  const [u,v]=iso(x,y,z);
  pix(c,u-2,v-4,5,5,'#393436');pix(c,u-1,v-3,4,4,col);
  pix(c,u+3,v-3,2,3,col);pix(c,u-2,v-5,5,2,'#f5eddb');pix(c,u-1,v-5,3,1,'#683d27');
}
function book(c,x,y,z,col){
  box(c,x,y,.61,.44,z,2,['#f3e7c5','#e2cca3',col]);
  plane(c,x-.01,y-.02,.65,.47,z+2,col);
  plane(c,x+.08,y+.08,.37,.11,z+2.1,'#fcf3df');
}
function knobs(c,x,y,z,count){
  for(let i=0;i<count;i++){
    const [a,b]=iso(x+i*.32,y,z);
    pix(c,a-1,b-1,4,4,ink);pix(c,a,b,2,2,i%2?'#89d3c5':'#f9b45c');
  }
}
function light(c,x,y,z,on){
  const [u,v]=iso(x,y,z);
  pix(c,u-2,v-2,5,5,ink);
  pix(c,u-1,v-1,3,3,on?'#83ffc5':'#ed7056');
  if(on)glow(c,u,v,9,'#55e9c357');
}

const finishes={
  linen:['#a19b83','#948f7c','#a29c8a','#b5ac93'],
  concrete:['#758087','#727b81','#788287','#858d8f'],
  check:['#c9a676','#cfad7e','#e6cc9d','#efd6ae'],
  oak:['#b68053','#bb8c5c','#d7a46e','#b88055'],
  porcelain:['#a7bfc0','#adbdbe','#b5c7c7','#b5cac7'],
  theatre:['#755258','#775157','#754c53','#84545b'],
  graphite:['#48586a','#435567','#4d5b6b','#516478'],
  terrace:['#b67f60','#b57758','#c48b6a','#bc8460']
};
function rug(c,x,y,w,d,col){
  plane(c,x,y,w,d,0,'#3c3a3c90');
  plane(c,x,y,w-.06,d-.07,.1,col);
  plane(c,x+.12,y+.12,w-.31,d-.32,.2,'#ffecb8a0');
  plane(c,x+.19,y+.19,w-.45,d-.46,.3,col);
  for(let i=.34;i<w-.3;i+=.31)bar(c,[x+i,y+.24,.4],[x+i,y+d-.32,.4],'#2136471d');
}
function garageFloor(c){
  // Cast concrete walls, a parking bay stripe, service pipes and strip lights.
  for(const side of [true,false]){
    const len=side?12:10;
    const p=(n,z)=>side?[n,0,z]:[0,n,z];
    const face=(a,b,z,h,col)=>panel(c,...p(a,z).slice(0,2),...p(b,z).slice(0,2),z,h,col);
    face(0,len,0,49,side?'#676e79':'#545f6d');
    for(let i=0;i<len;i+=1.5){
      const end=Math.min(len,i+1.48);
      face(i,end,3,43,side?'#818992':'#697683');
      face(i,end,13,6,'#d89538');face(i,end,19,2,'#f6c354');
      for(const z of [5,23,35])pix(c,...iso(...p(i+.12,z)),1,1,'#344651');
    }
    for(const [z,h,tone] of [[0,3,'#434a54'],[41,3,'#4b2935'],[43,1,'#ba5637'],[46,3,'#414b51'],[49,1,'#acb3b6']])face(0,len,z,h,tone);
    for(let j=.37;j<len;j+=1.7)face(j,j+.11,40,6,'#363c4a');
    for(let j=.58;j<len-1.6;j+=4.3){
      face(j,j+1.62,36,4,'#475461');face(j+.05,j+1.57,37,2,'#f8fcff');
      glow(c,...iso(...p(j+.81,38)),32,'#dcf4ff49');
    }
  }
  label(c,.04,9.58,30,'B 01','#f0ebc5',-1);
  for(const y of [6.31,8.95])plane(c,.29,y,4.88,.1,.1,'#efe2b6');
  for(const x of [1.39,3.99,6.79])plane(c,x,.37,.11,4.13,.1,'#efe2b6');
  for(let j=0;j<8;j++)plane(c,5.1+j*.48,5,.24,.83,.2,'#fff3d2b8');
  for(let j=0;j<4;j++)plane(c,6.37,6.2+j*.8,.12,.5,.1,'#f4b844');
  for(const x of [1.93,4.66])box(c,x,.68,1.46,.17,0,2,brass);
  for(const x of [5.07,5.18,5.29,5.4])plane(c,x,2.81,.05,.71,.1,'#9ea7a5');
  const ramp=(x,y)=>iso(x,y,Math.min(21,(5.86-y)*4.8));
  poly(c,[ramp(8.08,.55),ramp(11.83,.55),ramp(11.83,5.86),ramp(8.08,5.86)],'#596371');
  for(let y=.67;y<5.8;y+=.25)line(c,ramp(8.24,y),ramp(11.63,y),'#303d4d72');
  for(const x of [8.43,11.36])line(c,ramp(x,.65),ramp(x,5.86),'#f8bc53');
  for(const y of [2.13,3.65,5.16]){
    poly(c,[[9.22,y],[9.92,y-.51],[10.62,y],[10.62,y+.25],[9.92,y-.2],[9.22,y+.25]].map(v=>ramp(...v)),'#f2c260');
  }
  for(let j=0;j<14;j++)plane(c,8.22+j*.24,5.88,.13,.2,.12,'#394354');
}

function workFloor(c,plan){
  const {finish:key,garage}=plan,shades=finishes[key],wooden=key==='oak';
  c.translate(165,58);
  plane(c,0,0,12,10,0,'#374652');
  const step=wooden?.5:1;
  for(let y=0;y<10;y+=step)for(let x=0;x<12;x+=wooden?2:1){
    const i=key==='check'?(x+y)%2*2:Math.floor(noise(x,y*2,19)*4);
    const w=wooden?2:1;
    plane(c,x,y,w,step,0,shades[i]);
    for(let n=0;n<3;n++){
      const a=x+.04+noise(x,y*2,n)*.8,b=y+.04+noise(x,y*2,n+6)*.36;
      pix(c,...iso(a,b),wooden?4:1,1,n%2?'#2b273120':'#ffffe61c');
    }
  }
  for(let x=0;x<12;x+=wooden?2:1)bar(c,[x,0,0],[x,10,0],'#2d293020');
  for(let y=0;y<10;y+=step)bar(c,[0,y,0],[12,y,0],'#2d293020');
  if(garage){garageFloor(c);return;}
  if(plan.entry){
    rug(c,3.58,8.26,2.34,1.44,plan.accent);
    if(key==='oak')rug(c,6.86,3.95,4.63,4.24,'#88704b');
    if(key==='theatre')rug(c,.4,3.74,3.24,3.91,'#455a74');
    if(key==='porcelain')rug(c,.4,4.72,3.03,4.16,'#467d80');
    plane(c,3.67,9.84,2.19,.14,.1,'#ecc27c');
    return;
  }
  if(key==='linen'){
    rug(c,.33,.32,4.29,5.89,'#50827f');rug(c,7.62,.45,4.18,4.81,'#436871');
  }else if(key==='check'){
    rug(c,.37,5.95,3.68,3.74,'#b86746');rug(c,6.61,6.94,5.13,2.56,'#7a916c');
  }else if(key==='concrete'){
    for(let i=0;i<19;i++){
      plane(c,7.55+.21*i,.32,.12,.12,.2,'#f7b749');
      plane(c,7.55+.21*i,4.04,.12,.12,.2,'#f7b749');
      plane(c,7.55,.32+.2*i,.12,.12,.2,'#f7b749');
      plane(c,11.4,.32+.2*i,.12,.12,.2,'#f7b749');
    }
  }else if(key==='oak'){
    rug(c,1.98,3.65,6.59,2.99,plan.accent);rug(c,.31,7,5.22,2.47,'#446d66');
  }else if(key==='porcelain'){
    for(const x of [3.39,7.87])plane(c,x,3.83,.12,3.22,.1,'#478991');
    for(const y of [3.83,7.04])plane(c,3.39,y,4.56,.12,.1,'#478991');
  }else if(key==='theatre'){
    rug(c,4.96,1.93,1.95,7.9,'#9e3943');rug(c,7.45,2.85,4.14,4.26,'#433b47');
    box(c,.32,.39,4.35,3.25,0,3,wood);
    for(let x=.49;x<4.6;x+=.36)plane(c,x,.42,.03,3.1,3,'#8c5740');
  }else if(key==='graphite'){
    for(const x of [4.82,7.17]){
      plane(c,x,1.91,.08,7.56,.12,'#57adca');
      for(let i=0;i<9;i++)plane(c,x,2.28+i*.82,.08,.29,.16,'#c5eef1');
    }
  }else if(key==='terrace'){
    plane(c,.27,6.98,11.4,2.74,.1,'#654236');
    for(let j=0;j<7;j++)plane(c,.31,7.01+j*.38,11.29,.34,.2,j%2?'#935333':'#a76440');
    for(let i=0;i<20;i++)plane(c,.34+i*.55,3.58,.43,.12,.2,'#574c43');
  }
}
export function drawWorkFloor(c,p,plan){
  const sprite=floorTiles([plan.finish,plan.accent,!!plan.garage,!!plan.entry].join('/'),()=>{
    const img=surface(363,244);workFloor(img.getContext('2d'),plan);return img;
  });
  const [x,y]=p(0,0);c.drawImage(sprite,x-165,y-58);
}

// The basement cutaway opens onto adjacent parking aisles. These dim
// bays sit outside the playable footprint and contain no interaction targets.
let garage;
export function garageBackdrop(c,p){
  if(!garage){
    garage=surface(984,650);
    const g=garage.getContext('2d');
    const parked=surface(128,99),car=parked.getContext('2d');
    car.translate(41,36);vehicle(car,4,2,false,false);
    pix(g,0,0,984,650,'#344553');
    g.translate(470,235);
    for(let i=-36;i<53;i+=3){
      bar(g,[i,-45],[i,51],'#48566166');bar(g,[-45,i],[51,i],'#24303d75');
    }
    for(let x=-28;x<44;x+=11){
      for(let y=-32;y<45;y+=3){
        if(y>=-1&&y<12&&x>=-4&&x<13)continue;
        const [u,v]=iso(x,y);
        if(u< -570||u>560||v< -275||v>470)continue;
        plane(g,x-.35,y,5.53,.09,0,'#c4b794');
        if(noise(x,y)>.42)g.drawImage(parked,u-37,v-22);
      }
      for(let i=-25;i<43;i+=1.7)plane(g,x+7.48,i,.09,.68,0,'#b9854a');
    }
    for(let j=-3;j<=3;j++){
      for(let i=-2;i<=2;i++){
        const x=7+11*i,y=3+10*j;
        if(!i&&!j)continue;
        const [u,v]=iso(x,y);
        g.save();g.translate(u,v);parking(g,'pillar',.86,.89,false);g.restore();
        bar(g,[x,y,46],[x,y+10,46],'#903e33');
        bar(g,[x+.12,y,48],[x+.12,y+10,48],'#b46842');
        box(g,x,y+.46,2.29,.19,46,2,stone);
        glow(g,u+14,v-29,45,'#e5f4ff66');
      }
    }
    pix(g,-470,-235,984,650,'#0f1a2bd3');
  }
  const [x,y]=p(0,0);
  const k=Math.max(1,x/470,(c.canvas.width-x)/514,y/235,(c.canvas.height-y)/415);
  c.drawImage(garage,x-470*k,y-235*k,984*k,650*k);
}

function screen(ctx,point,x,y,on,layout){
  const [u,v]=point(x,y,16);
  ctx.save();ctx.translate(Math.round(u),Math.round(v));ctx.transform(1,.5,0,1,0,0);
  ctx.fillStyle='#2e373d';ctx.fillRect(-5,-1,10,2);ctx.fillRect(-1,-8,3,8);
  ctx.fillRect(-12,-18,24,15);ctx.fillStyle='#a0afb3';ctx.fillRect(-11,-17,22,13);
  ctx.fillStyle=on?'#204e67':'#263136';ctx.fillRect(-10,-16,20,11);
  if(on){
    ctx.fillStyle='#e0f2e6';ctx.fillRect(-10,-16,20,2);
    for(let i=0;i<5;i++){
      ctx.fillStyle=i===4?'#f5bd5c':'#69d1b4';
      if(layout)ctx.fillRect(-8,-14+i*2,5+(i*7)%11,1);
      else ctx.fillRect(i*3-8,-8-i,2,i+2);
    }
    ctx.fillStyle='#e3fff1';ctx.fillRect(8,-4,1,1);
  }
  ctx.restore();
}



export function receptionWall(g,p){
  const [x,y]=p(6.9,0);
  g.translate(Math.round(x),Math.round(y));g.transform(1,.5,0,1,0,0);
  pix(g,0,-51,82,51,'#344b37');
  pix(g,1,-50,80,49,'#517e3e');
  for(let i=0;i<320;i++){
    const u=2+(i*31)%76,v=-48+(i*17+Math.floor(i/76)*7)%46;
    pix(g,u,v,3,2,['#325e3b','#649340','#7ba647','#56843b','#87aa48'][i%5]);
    pix(g,u+2,v-1,2,1,'#a2be5c');
  }
  pix(g,7,-48,65,17,'#213c2c66');pix(g,6,-49,65,16,'#f2f1e6');
  g.font='bold 12px Segoe UI,sans-serif';g.fillStyle='#20396e';g.textAlign='center';
  g.fillText('syngenta',37,-38,54);
  pix(g,38,-47,3,2,'#56853a');pix(g,40,-48,3,2,'#80ac3d');
  for(let i=0;i<5;i++)pix(g,2+16*i,-51,11,1,'#fbf4c3');
}
function officeItem(ctx,p,item,on,amar){
  const [type,x,y,w,d]=item;
  const surface=(a,b,c,e,z,col)=>poly(ctx,[p(a,b,z),p(c,b,z),p(c,e,z),p(a,e,z)],col);
  const panel=(a,b,c,e,z,h,col)=>poly(ctx,[p(a,b,z),p(c,e,z),p(c,e,z+h),p(a,b,z+h)],col);
  const bar=(a,b,c,e,z,col)=>line(ctx,p(a,b,z),p(c,e,z),col);
  const r=x+w,f=y+d;
  surface(x+.08,y+.12,r+.24,f+.22,0,'#49332b43');
  if(type==='directory'||type==='board'){
    const [u,v]=p(x,f,0);
    ctx.save();ctx.translate(Math.round(u),Math.round(v));ctx.transform(1,.5,0,1,0,0);
    const width=Math.round(w*16),lobby=type==='directory';
    if(amar&&lobby){
      pix(ctx,2,-10,3,10,'#31413f');pix(ctx,width-5,-10,3,10,'#31413f');
      pix(ctx,0,-55,width,50,'#27353a');pix(ctx,1,-54,width-2,48,'#c6c6b6');
      pix(ctx,2,-53,width-4,46,'#20383e');
      letters(ctx,'AMAR',5,-52,'#ffe3a6');letters(ctx,'PARADIGM',21,-52,'#ffe3a6');
      const levels=['B','G','1','2','3','4','5','6','7','R'];
      for(const [i,text] of ['PARK','DESK','HQ','ENG','CAFE','WORK','LAB','HALL','TECH','ROOF'].entries()){
        const u=5+25*(i%2),v=-43+Math.floor(i/2)*7;
        letters(ctx,levels[i],u,v,'#e5bb67');letters(ctx,text,u+6,v,'#f9e9c6');
      }
      ctx.restore();return;
    }
    ctx.fillStyle='#2f3e40';ctx.fillRect(2,-11,3,11);ctx.fillRect(width-5,-11,3,11);
    ctx.fillRect(0,-36,width,30);ctx.fillStyle='#bcbbb2';ctx.fillRect(1,-35,width-2,27);
    ctx.fillStyle=lobby?'#26535a':'#c59866';ctx.fillRect(2,-34,width-4,25);
    if(lobby){
      ctx.font='bold 8px Segoe UI,sans-serif';ctx.fillStyle='#f6d596';ctx.fillText('PUNE',6,-25);
      ctx.fillStyle='#f0f0df';ctx.font='6px Segoe UI,sans-serif';
      ctx.fillText('G   Reception',6,-18);ctx.fillText('1   Workspace',6,-11);
      for(let i=0;i<4;i++){ctx.fillStyle=['#58ad9a','#9cca52','#56893d','#b3de80'][i];ctx.fillRect(43+i,-24-i*2,6-i,4);}
    }else for(let k=0;k<5;k++){
      const top=k%2?-26:-31;
      ctx.fillStyle=['#fce5ad','#b0dcd4','#e0d0b6','#ebbb94','#faf2dd'][k];ctx.fillRect(4+k*10,top,9,14);
      ctx.fillStyle='#666156';for(let i=0;i<3;i++)ctx.fillRect(6+k*10,top+4+i*3,4+i,1);
      ctx.fillStyle='#93463a';ctx.fillRect(8+k*10,top,2,2);
    }
    ctx.restore();return;
  }
  if(type==='counter'){
    panel(x,f,r,f,0,17,'#416c71');panel(r,y,r,f,0,17,'#214756');
    for(let k=0;k<14;k++){
      const a=x+k*.25;
      line(ctx,p(a,f,2),p(a,f,14),k%2?'#799d94':'#688f8e');
    }
    bar(x,f,r,f,1,'#e0d6a2');bar(x,f,r,f,15,'#21373b');
    surface(x,y,r,f,17,'#ece9cc');bar(x,f,r,f,17,'#fff9ec');
    screen(ctx,p,x+1.35,y+.57,true,true);
    surface(r-1.07,f-.73,r-.29,f-.27,18,'#c19f7d');
    surface(r-1.1,f-.78,r-.33,f-.34,19,'#fffce1');
    for(let i=0;i<3;i++)surface(r-.94,f-.69+i*.09,r-.58,f-.64+i*.09,19.1,'#628080');
    cup(ctx,r-.35,y+.27,18,'#314f7a');
    return;
  }
  for(const a of [x+.1,r-.1])for(const b of [y+.09,f-.18]){
    const [u,v]=p(a,b);
    pix(ctx,u,v-16,3,16,'#3d4b4b');pix(ctx,u,v-16,1,15,'#adc2b8');
  }
  panel(x,y,r,y,16,10,'#65966c');bar(x,y,r,y,26,'#a2cb84');
  panel(x,f,r,f,14,2,'#725f4d');panel(r,y,r,f,14,2,'#775c44');
  surface(x,y,r,f,16,'#e8d2ac');bar(x,f,r,f,16,'#fff9de');
  for(let k=0;k<2;k++){
    const a=x+w*(.24+.5*k);
    surface(a-.47,f-.61,a+.32,f-.28,17,'#354047');
    bar(a-.4,f-.45,a+.26,f-.45,17,'#788386');
    surface(a+.43,f-.55,a+.59,f-.34,17,'#484f4b');
    screen(ctx,p,a,y+.43,on,k);
    if(k)cup(ctx,a+.71,y+.43,16,'#a34f32');
    else{
      for(let j=0;j<3;j++)surface(a-.68,y+.67+j*.11,a-.32,y+.83+j*.11,17,['#efb75d','#d58569','#e9d58b'][j]);
    }
    const [u,v]=p(a-.24,f,0);
    for(const side of [-1,1]){
      line(ctx,[u,v-4],[u+side*9,v],'#313834');pix(ctx,u+side*9,v,2,2,'#1a2c29');
    }
    pix(ctx,u-1,v-12,3,10,'#34403d');
    surface(a-.65,f-.76,a+.12,f+.03,9,'#657c73');
    panel(a-.67,f+.03,a+.1,f+.03,8,12,'#263e40');
    panel(a-.59,f+.03,a+.02,f+.03,9,10,'#486a65');
    for(let i=0;i<3;i++)bar(a-.57,f+.03,a,f+.03,11+2*i,'#637f71');
  }
}



function station(c,kind,w,d,on,frame){
  deskTop(c,w,d,15,kind==='optics'||kind==='camera'?stone:wood);
  if(kind==='draft'){
    plane(c,.16,.14,w-.38,d-.24,15.5,'#e6d7b4');
    plane(c,.24,.19,w-1.2,d-.38,16,'#347492');
    for(let j=.35;j<d-.18;j+=.19)plane(c,.31,j,w-1.31,.025,16.1,'#85b0be');
    for(let j=.39;j<w-1;j+=.39)plane(c,j,.22,.025,d-.45,16.2,'#aed5d9');
    for(const [x,y,a,b] of [[.56,.42,1.8,.14],[.56,.4,.08,.74],[1.57,.39,.12,.8],[1.56,1.06,.94,.08]])
      plane(c,x,y,a,b,16.3,'#fffce7');
    box(c,.43,d-.16,2.1,.14,16,1,brass);
    for(const [i,tone] of ['#d65e43','#273338','#edd06c'].entries())plane(c,w-.78+i*.14,.47,.09,.65,16,tone);
    const [u,v]=iso(1,.35,16);
    pix(c,u-5,v-2,11,3,ink);
    line(c,[u-2,v-2],[u-10,v-14],ink);line(c,[u-10,v-14],[u+7,v-23],ink);
    line(c,[u+1,v-2],[u-7,v-14],'#806b54');line(c,[u-7,v-14],[u+7,v-21],'#776650');
    pix(c,u+4,v-24,6,4,ink);pix(c,u+2,v-21,10,5,'#db8c35');pix(c,u,v-18,14,3,'#f7b24c');
    if(on){
      pix(c,u+2,v-15,10,1,'#fff4a2');
      poly(c,[[u+2,v-14],[u+11,v-14],[u+24,v+6],[u-8,v+4]],'#ffe6824c');
      glow(c,u+6,v-10,20,'#ffe9907f');
    }
    return;
  }
  if(kind==='electronics'){
    box(c,.16,.07,1.85,.76,15,17,steel);
    panel(c,.23,.85,1.93,.85,16,15,'#d2d8c9');
    panel(c,.33,.86,1.43,.86,18,12,'#20394b');
    let prev;
    if(on)for(let i=0;i<17;i++){
      const cur=iso(.38+i*.062,.87,24+3*Math.sin(i*.71+frame*.7));
      if(prev)line(c,prev,cur,'#67efad');
      prev=cur;
    }
    knobs(c,1.54,.85,26,2);knobs(c,1.54,.85,21,2);
    for(let n=0;n<3;n++)box(c,2.28+n*.44,.26,.35,.42,15,8+n%2*6,[stone,brass,teal][n]);
    plane(c,1.14,.98,1.36,.55,16,'#1a5553');
    for(let i=0;i<6;i++)box(c,1.3+i*.17,1.09,.1,.31,16,2,i%2?dark:brass);
    for(let i=0;i<3;i++)bar(c,[.44+i*.18,.87,17],[1.17+i*.3,1.25,17],['#de5c39','#f7be4d','#3b444b'][i]);
    cup(c,3.35,1.18,15,'#62a7a7');
    return;
  }
  if(kind==='optics'){
    box(c,.11,.38,w-.29,.83,15,2,dark);
    box(c,.18,.44,.65,.67,17,8,steel);
    light(c,.58,1.12,21,on);
    const a=iso(w*.49,.74,18),b=iso(w*.62,.74,18),h=iso(w*.53,.74,33);
    poly(c,[a,b,h],'#477f9e');line(c,a,h,'#f4ffff');line(c,b,h,'#9bd4d4');
    panel(c,w-.25,.19,w-.25,d-.17,17,19,'#cbded8');
    if(on){
      bar(c,[.8,.73,22],[w*.51,.73,22],'#fff9c7');
      for(let i=0;i<6;i++)bar(c,[w*.53,.73,22],[w-.26,.7,19+i*2.35],['#ee4d52','#f88a35','#f5df5e','#75d17a','#4fcbd4','#8765bf'][i]);
      glow(c,...a,16,'#83ffea70');
    }
    return;
  }
  if(kind==='camera'){
    box(c,.07,.11,2.1,d-.31,15,2,stone);
    panel(c,.08,.12,2.13,.12,17,21,on?'#fff6dc':'#9c9f98');
    panel(c,.08,.12,.08,d-.25,17,21,on?'#edddd2':'#7f8a8b');
    plane(c,.08,.12,2.05,.38,38,'#4a6370');
    for(let i=0;i<3;i++)box(c,.5+i*.49,.68,.39,.43,17,5+i*2,[brass,teal,dark][i]);
    const [u,v]=iso(3.13,1.12,15);
    for(const side of [-1,0,1])line(c,[u,v-9],[u+side*8,v],ink);
    pix(c,u-7,v-18,14,10,ink);pix(c,u-3,v-20,6,3,'#3b4950');
    pix(c,u-5,v-16,8,5,on?'#7ec5c4':'#4e5a5c');pix(c,u+4,v-16,2,2,'#f78348');
    if(on)glow(c,...iso(1,.69,28),24,'#fff8c09f');
    return;
  }
  if(kind==='podcast'){
    box(c,w*.33,.28,w*.34,.97,15,3,dark);
    for(let j=0;j<5;j++){
      plane(c,w*.36+j*.22,.44,.04,.71,18.5,'#94aba7');
      box(c,w*.32+j*.22,.45+j%2*.34,.14,.19,18,2,on?brass:steel);
    }
    for(const x of [.55,w-.55]){
      const [u,v]=iso(x,.75,15);
      pix(c,u-5,v-2,10,3,ink);pix(c,u-1,v-16,2,15,ink);
      line(c,[u,v-16],[u+8,v-21],'#506871');
      pix(c,u+5,v-24,7,8,ink);pix(c,u+6,v-23,5,3,'#7c958f');
      for(let k=0;k<2;k++)pix(c,u+6,v-19+k*2,4,1,'#698283');
    }
    box(c,w*.38,.08,.9,.23,15,10,dark);
    panel(c,w*.4,.33,w*.4+.78,.33,17,7,on?'#bf4141':'#5f565b');
    label(c,w*.44,.35,23,'REC','#fff8db');
    return;
  }
  if(kind==='lightbox'){
    box(c,.09,.11,w-.18,d-.22,15,1,dark);
    plane(c,.18,.18,w-.36,d-.36,16.5,on?'#fff9db':'#b6b6a6');
    for(let i=0;i<7;i++){
      const tone=['#a33337','#d47126','#e4b342','#608754','#218e85','#327095','#914c80'][i];
      plane(c,.31+i*.41,.3,.35,.56,16.8,tone);
      plane(c,.31+i*.41,.93,.35,.31,16.8,tone+'96');
    }
    if(on)glow(c,...iso(w/2,d/2,16),29,'#fff3c07a');
    return;
  }
  if(kind==='shared'){
    box(c,.06,d*.46,w-.12,.13,15,6,teal);
    for(let i=0;i<3;i++){
      const x=(i+.5)*w/3;
      box(c,x-.53,d*.55,1.06,.12,15,11,dark);
      panel(c,x-.47,d*.68,x+.47,d*.68,16,9,on?'#27728b':'#283a46');
      if(on)for(let j=0;j<4;j++)bar(c,[x-.38,d*.68,23-j*1.5],[x+.26-j*.13,d*.68,23-j*1.5],j%2?'#ffc865':'#e0eee1');
      plane(c,x-.54,d*.66,1.06,.51,15.5,'#758688');
      book(c,x-.24,.11,15,['#805695','#d98932','#47807c'][i]);
      if(i!==2)cup(c,x+.71,d-.31,15,i?'#8b4a32':'#476a91');
    }
    return;
  }
  if(kind==='console'){
    for(let i=0;i<2;i++){
      const x=(i+.5)*w/2;
      screen(c,iso,x,.38,on,i);
      plane(c,x-.51,d-.49,.9,.43,15.5,'#273646');
      for(let j=0;j<5;j++)box(c,x-.46+j*.19,d-.45,.14,.13,15,2,j%3?steel:brass);
      for(let j=0;j<2;j++)light(c,x+.48+j*.24,d,11,on&&(frame+j)%3!==1);
    }
    return;
  }
}

function cabinet(c,kind,w,d,on,frame){
  if(kind==='parts'){
    box(c,0,0,w,d,0,31,dark);
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      const y=.04+k*d/3;
      panel(c,w,y,w,y+d/3-.09,2+j*5.6,4.7,j%2?'#526f79':'#47636d');
      panel(c,w,y+.19,w,y+d/3-.24,3+j*5.6,2,k===1?'#f5bd5b':'#decaa6');
    }
    for(let j=0;j<3;j++)box(c,.18,.25+j*.61,.63,.52,31,3+j%2*4,[brass,teal,wood][j]);
    return;
  }
  if(kind==='rack'){
    box(c,0,.06,w,d-.06,0,45,dark);
    panel(c,.07,d,w-.08,d,3,40,'#182431');
    for(let j=0;j<8;j++){
      const z=4+j*4.7;
      panel(c,.13,d,w-.15,d,z,3.5,j===5?'#285b77':'#344450');
      for(let n=0;n<4;n++)panel(c,.26+n*.17,d,.34+n*.17,d,z+.35,2.7,'#1d2c3b');
      for(let n=0;n<3;n++)pix(c,...iso(w-.59+n*.16,d,z+2),2,1,on?(j+n+frame)%4?'#71e5bc':'#f3a848':'#556270');
    }
    for(let j=0;j<3;j++){
      const y=.33+j*.27;
      bar(c,[w,y,6+j*3],[w,y,35-j*2],['#3da49c','#d38e46','#587ea7'][j]);
    }
    if(on)glow(c,...iso(w*.74,d,24),15,'#36dfff36');
    return;
  }
  if(kind==='booth'){
    box(c,0,0,w,d,0,42,teal);
    panel(c,.07,d,w-.07,d,2,38,'#153b4f');
    panel(c,.15,d,w-.49,d,4,34,on?'#7eadb1':'#3d6971');
    panel(c,.21,d,w-.55,d,6,12,on?'#548b8e':'#34555e');
    bar(c,[.27,d,18],[w-.57,d,29],'#bcdcdf');
    bar(c,[.39,d,16],[w-.57,d,25],'#94b7ba');
    panel(c,w-.39,d,w-.24,d,15,10,'#dfbb7b');
    label(c,.19,d,35,'CALL',on?'#fff6c7':'#a7c4bb');
    light(c,w-.33,d,34,on);
    return;
  }
  if(kind==='plotter'){
    box(c,0,.14,w,d-.28,0,17,dark);
    box(c,-.03,.08,w+.06,d-.17,16,10,stone);
    panel(c,.32,d-.09,w-.42,d-.09,18,4,'#263642');
    box(c,.14,.2,w-.23,.49,26,4,steel);
    const len=on?9+frame*2:4;
    panel(c,.65,d-.02,w-.69,d-.02,20-len,len,'#f8f1d5');
    if(on)for(let j=0;j<len-3;j+=3)bar(c,[.83,d,18-j],[2.71-j%4*.29,d,18-j],'#5888a6');
    light(c,w-.26,d-.07,23,on);
    return;
  }
  if(kind==='glass'){
    const a=w>d?w:0,b=d>w?d:0;
    panel(c,0,0,a,b,0,34,'#67acbf36');
    for(const [z,h,col] of [[0,2,'#42515b'],[13,5,'#d8efec9e'],[17,1,'#7ec6c6'],[33,2,'#445969'],[35,1,'#c3ded6']])
      panel(c,0,0,a,b,z,h,col);
    for(let i=0;i<=2;i++){
      const x=a*i/2,y=b*i/2;
      bar(c,[x,y,0],[x,y,34],'#466473');
      if(i<2)for(const j of [.05,.13])bar(c,[x+j*a,y+j*b,19],[x+(j+.2)*a,y+(j+.2)*b,29],'#f1fffb91');
    }
  }
}

function social(c,kind,w,d,on,frame){
  if(kind==='meeting'||kind==='canteen'){
    const school=kind==='canteen',tone=school?brass:teal;
    for(let j=0;j<3;j++){
      const x=(j+.5)*w/3;
      box(c,x-.31,.03,.62,.38,0,10,dark);
      box(c,x-.34,.04,.68,.14,9,8,tone);
    }
    deskTop(c,w,d,14,school?stone:wood);
    if(school){
      for(let i=0;i<3;i++){
        const x=(i+.5)*w/3;
        const [u,v]=iso(x,.66,15);
        ellipse(c,u,v,8,4,'#50585a');ellipse(c,u,v-1,7,3,'#d9d7b9');
        ellipse(c,u-1,v-2,4,2,i?'#bf6a32':'#f3c36b');
        cup(c,x+.27,1.03,15,'#bd7250');
      }
    }else{
      book(c,.29,.52,14,'#55788d');cup(c,.34,1.45,14);
      box(c,w/2-.37,d/2-.21,.74,.48,14,2,dark);
      for(let j=0;j<3;j++)pix(c,...iso(w/2-.14+j*.12,d/2,17),1,1,'#71e590');
      for(let i=0;i<2;i++){
        const x=w-.86,y=.47+i*.94;
        plane(c,x,y,.66,.55,14.5,'#f7eecd');
        for(let j=0;j<3;j++)plane(c,x+.1,y+.11+j*.11,.37,.05,14.7,'#a1a9a0');
      }
    }
    for(let j=0;j<3;j++){
      const x=(j+.5)*w/3;
      box(c,x-.36,d-.28,.72,.34,1,8,dark);
      box(c,x-.38,d-.08,.76,.15,8,8,tone);
    }
    return;
  }
  if(kind==='galleryRow'){
    for(let j=0;j<3;j++){
      const x=(j+.5)*w/3;
      box(c,x-.48,.11,.96,d-.22,1,6,dark);
      box(c,x-.48,.04,.96,d-.2,7,3,['#cc6a53','#884153','#683642']);
      box(c,x-.51,d-.23,1.02,.2,7,10,['#d77a59','#963f44','#592e3e']);
      panel(c,x-.37,d,x+.37,d,10,5,'#76383e');
      for(const a of [x-.57,x+.43])box(c,a,.23,.12,.64,6,6,wood);
      label(c,x-.1,d,15,String(j+1),'#dfb582');
    }
    return;
  }
  if(kind==='lectern'){
    box(c,0,0,w,d,0,19,wood);box(c,-.05,-.05,w+.1,d+.1,19,2,dark);
    panel(c,.11,d,w-.1,d,4,13,'#344b57');label(c,.24,d,14,'AP','#ffc162');
    plane(c,.19,.13,w-.3,d-.36,21.2,'#f0e5bf');
    const [u,v]=iso(.53,.17,21);
    line(c,[u,v],[u-2,v-9],ink);line(c,[u-2,v-9],[u+2,v-12],ink);
    pix(c,u+1,v-14,5,4,ink);pix(c,u+4,v-13,2,2,on?'#7dffbc':'#c84238');
    return;
  }
  if(kind==='stage'||kind==='video'){
    const projection=kind==='stage';
    const h=projection?45:42;
    for(const x of [.21,w-.3])box(c,x,.17,.09,.24,0,h-7,dark);
    box(c,.03,.15,w-.04,.24,9,h-9,dark);
    const [u,v]=iso(.13,.42,h-1);
    c.save();c.translate(Math.round(u),Math.round(v));c.transform(1,.5,0,1,0,0);
    const pw=Math.floor((w-.22)*16);
    pix(c,0,0,pw,h-11,on?projection?'#ecd9aa':'#16374e':projection?'#bab8ac':'#1d2c38');
    if(on&&projection){
      pix(c,0,0,pw,6,'#a6533f');pix(c,4,2,21,2,'#fff6cd');
      for(let n=0;n<4;n++)pix(c,4,10+n*4,18-n*3,2,'#716258');
      for(let n=0;n<5;n++){
        const size=5+Math.round(11*noise(n,11));
        pix(c,26+n*5,h-16-size,4,size,n%2?'#ba6548':'#438797');
      }
      pix(c,25,h-16,27,1,ink);
      pix(c,2,h-13,pw-5,1,'#c8956a');
    }else if(on){
      for(let i=1;i<pw;i+=7)pix(c,i,0,1,h-11,'#214b63');
      for(let j=2;j<h-11;j+=5)pix(c,0,j,pw,1,'#275571');
      for(let j=0;j<3;j++){
        let prev=[2,9+j*7];
        for(let i=1;i<8;i++){
          const next=[2+i*7,7+j*7+Math.round(4*Math.sin(.47*frame+i*.86+j))];
          line(c,prev,next,['#6ee1b2','#dabc6d','#58cade'][j]);
          if((i+j)%3===0)pix(c,next[0]-1,next[1]-1,3,3,'#f4e6bc');
          prev=next;
        }
      }
      pix(c,1,1,13,2,'#99cfd8');pix(c,16,1,8,2,'#58d4b8');
      pix(c,Math.round(pw/2),0,1,h-11,'#13202e');pix(c,0,Math.round((h-11)/2),pw,1,'#13202e');
    }
    c.restore();
    if(projection)for(const x of [.12,w-.79]){
      box(c,x,d-.71,.64,.64,2,13,dark);
      const [a,b]=iso(x+.31,d-.04,9);
      ellipse(c,a,b,4,4,ink);ellipse(c,a,b,2,2,'#66797a');
    }
    return;
  }
  if(kind==='carrom'){
    deskTop(c,w,d,10,wood);
    plane(c,.12,.12,w-.24,d-.24,10.5,'#ebc67b');
    for(const x of [.2,w-.2])for(const y of [.2,d-.2])ellipse(c,...iso(x,y,11),2,1,ink);
    const [a,b]=iso(w/2,d/2,11);
    for(let j=0;j<9;j++){
      const r=on?4:4+j%3*3;
      const angle=j*Math.PI/4;
      const x=j?r*Math.cos(angle):0,y=j?r*.6*Math.sin(angle):0;
      pix(c,a+x-1,b+y-1,3,2,j?j%2?'#453b36':'#fff8c9':'#b03543');
    }
    return;
  }
  if(kind==='brewer'||kind==='thali'){
    box(c,0,0,w,d,0,15,teal);
    for(let j=.08;j<w;j+=.29)bar(c,[j,d,2],[j,d,14],'#64a494');
    box(c,-.04,-.04,w+.08,d+.08,15,3,wood);
    if(kind==='brewer'){
      for(const x of [.63,1.85]){
        const [u,v]=iso(x,.58,18);
        pix(c,u-7,v-18,15,19,ink);
        pix(c,u-6,v-17,13,17,'#a6afb6');pix(c,u-5,v-17,3,16,'#ede5ce');
        pix(c,u+3,v-17,3,17,'#67808f');
        ellipse(c,u,v-18,7,3,'#30404d');ellipse(c,u,v-19,6,2,'#d6e1d8');
        pix(c,u-2,v-23,5,3,ink);pix(c,u-3,v-8,6,3,'#a56730');pix(c,u-1,v-8,3,5,ink);
        if(on)for(let i=0;i<4;i++)pix(c,u-3+3*Math.sin(frame+i),v-26-i*3-frame,4,3,'#fffad7a0');
        cup(c,x,1.22,18,'#99674f');
      }
    }else{
      for(let j=0;j<5;j++){
        const [u,v]=iso(.43+j*.78,.6,19);
        ellipse(c,u,v,8,5,'#516671');ellipse(c,u,v-2,7,4,'#fff1d1');
        ellipse(c,u,v-3,6,3,['#ecbd62','#944e29','#66a155','#bc7438','#ede2b6'][j]);
        for(let i=0;i<4;i++)pix(c,u-4+2*i,v-4+i%2,2,1,j%2?'#e8a13d':'#798c3e');
        line(c,[u+2,v-4],[u+7,v-10],'#dedcbc');
      }
      for(let j=0;j<3;j++){
        const [u,v]=iso(.78+j*1.09,1.21,19);
        ellipse(c,u,v,8,3,'#8c918b');ellipse(c,u,v-1,7,2,'#d5dbcd');
        ellipse(c,u-2,v-2,4,2,'#cb8a47');
      }
    }
    return;
  }
}

function showpiece(c,kind,w,d,on,frame){
  if(kind==='robot'){
    box(c,0,0,w,d,0,6,dark);
    plane(c,.09,.09,w-.18,d-.18,6.3,'#657e88');
    for(let i=.1;i<w-.1;i+=.36)plane(c,i,d-.29,.21,.18,6.5,'#f6b441');
    box(c,.36,.45,1.34,1.12,6,8,brass);
    const [u,v]=iso(1.1,.98,14);
    const shift=on?Math.round(Math.sin(frame*Math.PI/3)*6):-8;
    const elbow=[u-11+shift,v-21],tip=[u+13+shift,v-28+shift*.7];
    function arm(start,end){
      for(let s=-5;s<=5;s++){
        line(c,[start[0]+s,start[1]],[end[0]+s,end[1]],Math.abs(s)===5?ink:s>1?'#bd6725':'#f2a239');
        line(c,[start[0],start[1]+s],[end[0],end[1]+s],Math.abs(s)===5?ink:s>1?'#c4742c':'#ffc059');
      }
      for(const [x,y] of [start,end]){
        ellipse(c,x,y,6,6,ink);ellipse(c,x,y,4,4,'#ab5c2b');ellipse(c,x,y,2,2,'#8c9a99');
      }
    }
    arm([u,v],elbow);arm(elbow,tip);
    pix(c,tip[0]-1,tip[1]+3,3,9,ink);pix(c,tip[0]-5,tip[1]+11,11,3,'#435363');
    for(const a of [-5,3])pix(c,tip[0]+a,tip[1]+14,3,5,ink);
    box(c,1.87,1.2,.6,.57,6,6,teal);
    light(c,w-.28,d,4,on);
    return;
  }
  if(kind==='model'){
    box(c,0,0,w,d,0,11,dark);box(c,-.05,-.05,w+.1,d+.1,11,2,wood);
    plane(c,.09,.09,w-.18,d-.18,13.5,'#657f63');
    plane(c,1.13,.09,.29,d-.18,14,'#d7d8c8');plane(c,.09,1.36,w-.18,.27,14,'#cbcec4');
    for(const [x,y,h] of [[.25,.24,13],[.82,.63,9],[1.61,.25,26],[2.18,.46,20],[2.91,.52,14],[1.63,1.77,9],[2.58,1.69,13]]){
      box(c,x,y,.39,.52,14,h,stone);
      for(let j=0;j<h-3;j+=4){
        panel(c,x+.04,y+.52,x+.34,y+.52,j+16,2,on?'#fff2a0':'#4b7d8b');
        panel(c,x+.39,y+.05,x+.39,y+.47,j+16,2,on?'#efba5b':'#346275');
      }
    }
    for(let j=0;j<5;j++)ellipse(c,...iso(.23+j*.55,1.93,18),3,3,j%2?'#559154':'#4b724a');
    if(on)glow(c,...iso(w*.56,d/2,23),22,'#ffe69356');
    return;
  }
  if(kind==='security'){
    for(const x of [.17,w-.11]){
      box(c,x,.04,.1,d-.17,0,14,dark);box(c,x-.02,.03,.14,d-.16,14,2,steel);
    }
    box(c,.08,.09,w-.12,d-.32,16,3,steel);
    box(c,.16,.16,.5,.51,19,6,dark);
    plane(c,.22,.23,.38,.37,25.5,on?'#92df9a':'#ffbb4e');
    light(c,.44,.68,22,on);
    panel(c,.33,.74,.33,1,4,13,'#a0e2e7aa');
    return;
  }
}

function vehicle(c,w,d,blue,on){
  // The two bays are perpendicular. Mirror the projection so both cars have
  // tyres on the concrete and a visible near flank.
  if(blue){c.scale(-1,1);[w,d]=[d,w];}
  const col=blue?['#4f98c3','#285584','#1c4168']:['#eee9dc','#b5b8b3','#8897a0'];
  const body=blue?'#4486b7':'#d8d7c9';
  plane(c,-.1,-.04,w+.17,d+.16,.5,'#1a293681');
  box(c,.04,.06,w-.09,d-.12,4,6,col);
  box(c,.18,.02,w-.35,d-.05,7,5,[col[0],body,col[1]]);
  for(const x of [.77,w-.63]){
    const [u,v]=iso(x,d,5);
    ellipse(c,u,v,6,7,'#202934');ellipse(c,u+1,v,4,5,'#63737e');ellipse(c,u+1,v,2,3,'#b8c2c4');
    pix(c,u+1,v,1,2,'#304556');
  }
  panel(c,1.29,d-.01,1.39,d-.01,5,7,col[1]);panel(c,w-.64,d-.01,w-.55,d-.01,6,3,col[1]);
  const edge=w-.65;
  poly(c,[iso(.26,d-.07,12),iso(.72,d-.24,23),iso(edge-.78,d-.24,23),iso(edge,d-.07,12)],col[0]);
  poly(c,[iso(.37,d-.08,13),iso(.81,d-.24,21),iso(edge-.78,d-.24,21),iso(edge-.21,d-.09,13)],'#253e53');
  bar(c,[.81,d-.24,20],[edge-.78,d-.24,20],'#80a7b8');
  bar(c,[1.53,d-.08,13],[1.53,d-.24,22],col[0]);bar(c,[1.54,d,5],[1.54,d,13],col[1]);
  bar(c,[1.64,d,10],[1.91,d,10],ink);bar(c,[.62,d,11],[.94,d,11],ink);
  poly(c,[iso(edge-.78,.19,23),iso(edge-.78,d-.24,23),iso(edge,d-.07,12),iso(edge,.04,12)],col[1]);
  poly(c,[iso(edge-.73,.24,22),iso(edge-.73,d-.31,22),iso(edge-.08,d-.19,13),iso(edge-.08,.15,13)],'#355267');
  for(const y of [.91,1.12])bar(c,[edge-.64,y,21],[edge-.1,y+.36,14],'#638da1');
  plane(c,.72,.19,edge-1.49,d-.43,23,col[0]);
  panel(c,w-.7,d-.12,w-.43,d-.12,9,1,blue?'#508bc1':'#fdf3db');
  bar(c,[.81,.32,23],[edge-.86,.32,23],blue?'#7eb9d9':'#fbf6ed');
  if(blue)for(const y of [.22,d-.27])bar(c,[.72,y,24],[edge-.83,y,24],ink);
  box(c,edge-.32,d-.05,.25,.2,13,2,[col[0],col[1],ink]);
  panel(c,edge-.22,d-.01,edge-.12,d-.01,6,2,'#ebb558');
  bar(c,[.74,d-.21,23],[edge-.81,d-.21,23],blue?'#92c3d9':'#f8f2db');
  bar(c,[edge,d-.17,12],[w-.19,d-.17,12],col[1]);
  panel(c,w-.04,.46,w-.04,d-.49,5,6,ink);
  for(let j=0;j<2;j++)bar(c,[w-.04,.5,7+j*2],[w-.04,d-.56,7+j*2],'#707c87');
  panel(c,w-.03,d*.35,w-.03,d*.66,4,3,'#f7f4d3');
  for(const y of [.14,d-.53]){
    panel(c,w-.04,y,w-.04,y+.38,8,3,on?'#ffed99':'#aec3c6');
    if(on)glow(c,...iso(w-.04,y+.15,9),12,'#ffe68ca6');
  }
  panel(c,.07,d-.08,.29,d-.08,8,4,'#db4938');
}
function parking(c,kind,w,d,on){
  if(kind==='hatch'||kind==='sedan')return vehicle(c,w,d,kind==='hatch',on);
  if(kind==='bollard'){
    box(c,-.04,-.04,w+.08,d+.08,0,2,dark);
    box(c,0,0,w,d,2,10,brass);
    for(const z of [4,8])box(c,0,0,w,d,z,2,dark);
    return;
  }
  if(kind==='guardrail'){
    const at=(a,b,z=0)=>iso(a,b,z+(d-b)*4.8);
    poly(c,[at(w,0),at(w,d),iso(w,0)],'#424956');
    poly(c,[at(0,0),at(w,0),at(w,d),at(0,d)],'#99a3aa');
    for(let i=0;i<=4;i++){
      const y=i*d/4;
      line(c,at(w,y),at(w,y,8),ink);line(c,at(w-.07,y),at(w-.07,y,8),'#ffc053');
    }
    for(let j=0;j<3;j++)line(c,at(w,0,7+j),at(w,d,7+j),j===1?'#f1b43e':ink);
    return;
  }
  if(kind==='rampSign'){
    panel(c,0,d,w,d,21,26,'#203447');
    panel(c,.05,d,w-.05,d,21,24,'#7993a4');
    panel(c,.13,d,w-.13,d,21,22,'#c1d7d6');
    for(let i=0;i<7;i++)panel(c,.13+i*.43,d,.47+i*.43,d,21,6+noise(i,37)*9,'#7e969d');
    panel(c,0,d,w,d,38,10,'#1d403a');
    label(c,.52,d,46,'EXIT  UP','#fff4b4');
    return;
  }
  if(kind==='pillar'){
    box(c,0,0,w,d,0,45,steel);
    for(let j=0;j<4;j++)box(c,-.01,-.01,w+.02,d+.02,1+j*4,2,brass);
    box(c,-.06,-.06,w+.12,d+.12,44,3,dark);
    label(c,w*.32,d,26,'B','#ffe39d');
    return;
  }
  const ev=kind==='charger';
  box(c,.13,.07,w-.22,d-.17,0,17,dark);box(c,0,0,w,d-.07,14,13,ev?teal:brass);
  panel(c,.09,d-.07,w-.11,d-.07,19,6,'#1f3640');
  label(c,.14,d-.06,25,ev?'EV':'P 3',on?'#80f6bc':'#eaeacc');
  light(c,w-.29,d-.07,17,on);
  if(ev){
    const p=iso(w,d-.18,14),q=iso(w+.33,d-.05,5);
    line(c,p,[p[0]+4,p[1]+11],ink);line(c,[p[0]+4,p[1]+11],q,ink);
    line(c,q,iso(w,.18,20),ink);
  }
}
function roof(c,kind,w,d,on,frame){
  if(kind==='lightSwitch'){
    box(c,.12,.06,.16,.18,0,11,dark);
    box(c,0,0,w,d,10,10,steel);
    panel(c,.06,d,w-.05,d,12,6,'#223b44');
    light(c,.23,d,15,on);
    bar(c,[w,.15,14],[w,.15,on?18:11],'#f1bc5c');
    return;
  }
  if(kind==='tank'){
    const [u,v]=iso(w/2,d/2),r=25;
    ellipse(c,u,v,r,10,'#1b2a38');
    pix(c,u-r,v-27,r*2+1,27,'#354457');
    pix(c,u-r+5,v-28,8,29,'#51677a');pix(c,u+10,v-28,13,29,'#203443');
    for(let i=0;i<4;i++){
      for(let x=-r;x<=r;x++)pix(c,u+x,v-6-i*6+Math.sqrt(1-x*x/(r*r))*9,1,2,'#273a48');
    }
    ellipse(c,u,v-27,r,10,'#172a37');ellipse(c,u,v-28,r-1,9,'#536577');
    ellipse(c,u,v-31,11,5,'#293a4b');ellipse(c,u,v-32,10,4,'#647988');
    pix(c,u-6,v-18,12,6,'#a5b8b5');pix(c,u-5,v-17,on?7:3,4,'#378998');
    pix(c,u+17,v-17,5,22,'#d2c6ad');pix(c,u+17,v+4,14,4,'#a7afa7');
    return;
  }
  if(kind==='fan'){
    box(c,0,0,w,d,0,19,stone);
    for(let z=3;z<18;z+=2)panel(c,w,.13,w,d-.19,z,1,'#4d686d');
    const [x,y]=iso(w/2,d/2,20);
    ellipse(c,x,y,13,7,'#304654');ellipse(c,x,y,11,6,'#587585');
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+frame*Math.PI/12;
      const pt=(angle,r)=>[x+r*Math.cos(angle),y+r*.5*Math.sin(angle)];
      poly(c,[[x,y],pt(a,10),pt(a+.48,11),pt(a+.63,4)],'#c2ccc6');
    }
    ellipse(c,x,y,4,2,ink);
    for(const z of [6,9,12])bar(c,[.16,d,z],[w-.17,d,z],'#667980');
    return;
  }
  if(kind==='solar'){
    for(const x of [.14,w-.14])for(const y of [.18,d-.15])box(c,x,y,.08,.1,0,y<.3?14:6,steel);
    const pt=(x,y)=>iso(x,y,16-y*6.2);
    poly(c,[pt(0,0),pt(w,0),pt(w,d),pt(0,d)],'#254669');
    for(let j=0;j<=8;j++)line(c,pt(j*w/8,0),pt(j*w/8,d),j%4?'#547b9b':'#9bb7c4');
    for(let j=0;j<=4;j++)line(c,pt(0,j*d/4),pt(w,j*d/4),j===0||j===4?'#c4d7d5':'#5585ad');
    for(const x of [.02,.26,1.42])line(c,pt(x,0),pt(x+1.35,d),'#9fd5eb65');
    return;
  }
  if(kind==='scope'){
    const [u,v]=iso(w/2,d/2);
    for(const side of [-1,0,1]){
      line(c,[u,v-18],[u+side*10,v-Math.abs(side)*3],ink);
      line(c,[u+1,v-18],[u+side*10+1,v-Math.abs(side)*3],'#9e7956');
      pix(c,u+side*10-1,v-Math.abs(side)*3-1,4,3,'#283139');
    }
    pix(c,u-3,v-24,7,7,ink);
    for(let i=0;i<9;i++)line(c,[u-12,v-31+i],[u+10,v-23+i],[ink,'#ca9a49','#f6c975','#ffdf8e','#dba74e','#c48733','#906231','#524530',ink][i]);
    ellipse(c,u-12,v-27,5,7,'#162a37');ellipse(c,u-13,v-27,3,5,'#6a929e');
    pix(c,u-15,v-30,2,3,'#b8decd');pix(c,u+9,v-23,4,9,ink);pix(c,u+12,v-21,4,6,'#4a6572');
  }
}

function studio(c,kind,w,d,on,frame,rain){
  if(kind==='cinema'){
    box(c,.04,.13,w-.08,d-.24,0,11,wood);
    panel(c,.16,d-.11,w-.15,d-.11,2,7,'#434657');
    knobs(c,w-.76,d-.09,7,2);light(c,.41,d-.09,6,on);
    box(c,0,.24,w,.36,11,32,dark);
    const [a,b]=iso(.13,.63,42);
    c.save();c.translate(Math.round(a),Math.round(b));c.transform(1,.5,0,1,0,0);
    const n=Math.floor((w-.26)*16);
    pix(c,0,0,n,29,'#18243a');
    if(on){
      pix(c,1,3,n-2,21,'#e4966b');
      ellipse(c,n-12-frame,10,4,4,'#ffdfa0');
      poly(c,[[1,14],[10,9],[16,13],[26,6],[36,11],[n-1,7],[n-1,24],[1,24]],'#846d79');
      poly(c,[[1,14],[13,17],[20,13],[27,17],[41,12],[n-1,14],[n-1,24],[1,24]],'#435f64');
      pix(c,1,20,n-2,4,'#315068');
      for(let i=0;i<8;i++)pix(c,2+6*i,20+(i+frame)%3,5,1,i%2?'#e8b581':'#88a2a1');
      for(let j=2;j<n-2;j+=5){
        pix(c,j,1,3,1,'#e5d8b3');pix(c,j,26,3,1,'#e5d8b3');
      }
      pix(c,4,5,1,14,'#fff3ce45');
    }
    c.restore();
    return;
  }
  if(kind==='filmSet'){
    box(c,0,0,w,d,0,2,dark);
    panel(c,.28,.19,w-.25,.19,2,40,on?'#72b0a8':'#436b70');
    plane(c,.27,.17,w-.53,d-.28,2,on?'#5c9a99':'#3b5666');
    bar(c,[.22,.18,43],[w-.24,.18,43],ink);
    for(const x of [.42,w-.41]){
      const [u,v]=iso(x,.78,2);
      for(const s of [-1,0,1])line(c,[u,v-19],[u+s*8,v+Math.abs(s)*2],ink);
      pix(c,u-1,v-28,3,14,ink);pix(c,u-1,v-27,1,11,'#7e8d99');
      const side=x<1?1:-1;
      poly(c,[[u-4*side,v-38],[u+7*side,v-45],[u+7*side,v-23],[u-4*side,v-28]],'#28323e');
      pix(c,u+7*side-2,v-44,5,21,on?'#fff6d1':'#a5b4b7');
      if(on)glow(c,u+9*side,v-31,21,'#ffefa16f');
    }
    box(c,1.37,.73,1.03,.86,2,10,wood);
    box(c,1.61,.91,.51,.46,12,6,brass);
    const [u,v]=iso(w*.59,d-.32,2);
    for(const s of [-1,0,1])line(c,[u,v-13],[u+s*8,v+Math.abs(s)*4],ink);
    pix(c,u-8,v-25,17,13,ink);pix(c,u-7,v-24,12,10,'#657681');
    pix(c,u-6,v-23,10,8,on?'#386760':'#1e3646');pix(c,u+6,v-23,2,2,on?'#f56955':'#516167');
    pix(c,u-3,v-27,6,3,'#2e3940');pix(c,u-1,v-30,11,3,'#141e29');
    if(on)pix(c,u-3,v-20,4,3,'#eacd7e');
    return;
  }
  if(kind==='lampStand'){
    const [u,v]=iso(w/2,d/2);
    ellipse(c,u,v,8,3,'#41353b');ellipse(c,u,v-2,7,2,'#9b6a47');
    pix(c,u-2,v-32,4,30,'#5d4342');pix(c,u,v-32,1,29,'#d8ab67');
    poly(c,[[u-7,v-39],[u+7,v-39],[u+12,v-23],[u-12,v-23]],on?'#f7bb69':'#aa825d');
    for(const k of [-1,1])line(c,[u+k*3,v-38],[u+k*6,v-22],'#b37a45');
    ellipse(c,u,v-39,7,2,'#89613f');ellipse(c,u,v-23,12,3,on?'#ffe5a3':'#584841');
    if(on)glow(c,u,v-22,32,'#ffd469a8');
    return;
  }
  if(kind==='textiles'){
    box(c,.12,.02,w-.25,.19,0,37,wood);
    box(c,0,.09,w,d-.2,37,3,wood);
    for(const x of [.11,w-.24])box(c,x,.15,.15,.63,2,35,dark);
    const colors=['#985145','#d09349','#eee1b9','#41868c','#59456d','#a85b49'];
    for(let i=0;i<6;i++){
      const x=.19+i*(w-.32)/6,a=(w-.32)/6-.02;
      const h=25+i%3*2;
      panel(c,x,.77,x+a,.77,35-h,h,colors[i]);
      for(let j=0;j<4;j++){
        const z=34-h+j*2;
        panel(c,x,.77,x+a,.77,z,1,i===2?'#876757':'#fae7ac');
      }
      for(let j=0;j<3;j++){
        const [u,v]=iso(x+a*.5,.77,17+j*6);
        pix(c,u-2,v,5,1,'#f8dc9c');pix(c,u,v-2,1,5,'#f8dc9c');
      }
      const [u,v]=iso(x+a/2,.87,36);
      ellipse(c,u,v,4,3,colors[i]);ellipse(c,u,v,2,1,ink);
    }
    box(c,.04,.08,w-.08,d-.09,0,4,wood);
    return;
  }
  if(kind==='airStation'){
    box(c,.03,.11,w-.08,d-.17,0,26,stone);
    box(c,0,.08,w,d-.11,26,2,teal);
    box(c,.18,.27,.49,.51,28,8,steel);
    for(let j=0;j<4;j++)box(c,.17,.26,.51,.53,28+j*2,1,dark);
    box(c,1.39,.24,.33,.33,28,11,dark);
    box(c,1.36,.21,.39,.39,38,2,stone);
    panel(c,.19,d-.04,w-.17,d-.04,7,17,'#304e58');
    panel(c,.28,d-.03,1.28,d-.03,9,13,'#1e3848');
    if(on)for(let i=0;i<6;i++){
      const x=.35+i*.14;
      panel(c,x,d-.02,x+.11,d-.02,10,3+noise(i,frame)*8,rain?'#7ddde9':i===5?'#f2ae57':'#8edbbb');
    }
    label(c,1.35,d,21,'AIR','#fbf4cd');light(c,1.58,d,12,on);
    panel(c,.15,d-.04,w-.16,d-.04,2,3,'#98a8a6');
    return;
  }
  if(kind==='weatherMast'){
    const [u,v]=iso(w*.46,d*.54);
    for(const s of [-1,1]){
      line(c,[u,v-34],[u+s*13,v],ink);line(c,[u+1,v-34],[u+s*13+1,v],'#bfc6bd');
      pix(c,u+s*13-2,v-1,5,3,'#72776e');
    }
    pix(c,u-2,v-52,4,52,ink);pix(c,u-1,v-52,2,52,'#c5d5ce');
    for(let j=0;j<3;j++)pix(c,u-1,v-26+j*8,2,4,'#d56735');
    pix(c,u-1,v-37,19,2,'#354954');
    const tilt=rain?2:6;
    poly(c,[[u+13,v-40],[u+22,v-41+tilt],[u+22,v-35+tilt],[u+13,v-32]],'#e36643');
    pix(c,u+17,v-39+tilt*.5,3,6,'#fff0c2');
    for(let j=0;j<3;j++){
      const angle=j*Math.PI*2/3+frame*Math.PI/9;
      const a=u+Math.cos(angle)*11,b=v-50+Math.sin(angle)*4;
      line(c,[u,v-50],[a,b],ink);ellipse(c,a,b,3,2,'#384554');pix(c,a-1,b-1,3,1,'#b4cace');
    }
    pix(c,u-1,v-55,3,3,on?'#ff7c46':'#475462');
    if(on)glow(c,u,v-54,8,'#df672c85');
    return;
  }
  if(kind==='gauge'){
    box(c,0,0,w,d,0,4,stone);
    const [u,v]=iso(w/2,d*.5,5);
    pix(c,u-7,v-27,15,27,'#d6e4dfc4');
    pix(c,u-6,v-(rain?19:6),13,rain?19:6,'#4694b7');
    ellipse(c,u,v-28,10,4,'#d7e0da');ellipse(c,u,v-29,8,3,'#4a6470');
    for(let j=1;j<=5;j++)pix(c,u-7,v-j*4,5,1,'#364954');
    pix(c,u+4,v-24,1,21,'#ffffffbd');
  }
}

function paint(c,kind,w,d,on,frame,amar,rain){
  if(['desk','board','directory','counter'].includes(kind)){
    officeItem(c,iso,[kind,0,0,w,d],on,amar);return;
  }
  if(!['guardrail','rampSign','glass'].includes(kind))plane(c,.1,.14,w+.09,d+.1,0,'#2a213451');
  switch(kind){
    case 'draft':case 'electronics':case 'optics':case 'camera':case 'podcast':case 'lightbox':case 'shared':case 'console':
      return station(c,kind,w,d,on,frame);
    case 'booth':case 'parts':case 'rack':case 'plotter':case 'glass':
      return cabinet(c,kind,w,d,on,frame);
    case 'meeting':case 'canteen':case 'galleryRow':case 'lectern':case 'stage':case 'video':case 'thali':case 'brewer':case 'carrom':
      return social(c,kind,w,d,on,frame);
    case 'robot':case 'model':case 'security':return showpiece(c,kind,w,d,on,frame);
    case 'cinema':case 'filmSet':case 'textiles':case 'lampStand':case 'airStation':case 'weatherMast':case 'gauge':
      return studio(c,kind,w,d,on,frame,rain);
    case 'tank':case 'solar':case 'fan':case 'scope':case 'lightSwitch':return roof(c,kind,w,d,on,frame);
    case 'sedan':case 'hatch':case 'charger':case 'meter':case 'pillar':case 'bollard':case 'rampSign':case 'guardrail':
      return parking(c,kind,w,d,on);
  }
}

const animated=new Set(['robot','rack','plotter','brewer','electronics','console','video','fan','cinema','weatherMast','airStation']);
export function drawWorkItem(c,p,item,on,amar,state,actor,hits){
  const [kind,x,y,w,d,id]=item;
  const time=state.reduced?0:state.t||0;
  const rain=!!state.rain&&['airStation','gauge','weatherMast'].includes(kind);
  const frame=on&&animated.has(kind)?Math.floor(time*(rain?8:5))%6:0;
  const ox=Math.ceil(d*16)+17,oy=60;
  const sprite=fixtures([kind,w,d,on,frame,amar&&kind==='directory',rain].join('/'),()=>{
    const canvas=surface(ox+w*16+18,oy+(w+d)*8+18),g=canvas.getContext('2d');
    g.translate(ox,oy);
    paint(g,kind,w,d,on,frame,amar,rain);
    return canvas;
  });
  const [a,b]=p(x,y),left=Math.round(a)-ox,top=Math.round(b)-oy;
  if(id)hits.push({id,image:sprite,left,top});
  if(actor.x+actor.y<x+y+(w+d)*.51){
    const [u,v]=p(actor.x,actor.y,27);
    if(paintedAt(sprite,u-left,v-top)||paintedAt(sprite,u-left,v+9-top))c.globalAlpha=.46;
  }
  c.drawImage(sprite,left,top);
}
