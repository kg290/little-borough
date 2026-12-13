import {sceneryOpacity} from './occlusion.js';
import {frontageLayer} from './frontages.js';

// An elevation is painted straight-on at native resolution, then sheared one pixel column at a time.
const artCache = new Map();
const styles = {
  bakery:     {h:88, stone:'#be7861', shade:'#945d4d', light:'#df9474', joint:'#ac6c57', trim:'#f2d19a', wood:'#643f3c', roof:'#9f503e', roofLight:'#ce7960', name:'HEARTHLINE', sign:'#713f32'},
  florist:    {h:42, stone:'#a1b898', shade:'#779382', light:'#c2ccb1', joint:'#839f8a', trim:'#e6dcad', wood:'#416b5c', roof:'#628378', roofLight:'#8fa995', name:'MOSS & STEM', sign:'#3e6e60'},
  post:       {h:138, stone:'#dab989', shade:'#b29373', light:'#e8cda0', joint:'#c6a77e', trim:'#f0dbb5', wood:'#675443', roof:'#68787c', roofLight:'#94a19b', name:'BOROUGH POST', sign:'#834838'},
  clinic:     {h:98, stone:'#ddcfaf', shade:'#b5afa0', light:'#efe3c6', joint:'#c3bda5', trim:'#faf0cf', wood:'#517977', roof:'#687e84', roofLight:'#a1afa8', name:'WILLOW CLINIC', sign:'#467978'},
  cafe:       {h:113, stone:'#c68674', shade:'#a46d64', light:'#dfa68a', joint:'#b87966', trim:'#f0dcb7', wood:'#4e655e', roof:'#626e7b', roofLight:'#92a1a0', name:'JUNIPER', sign:'#3d5c52'},
  clockmaker: {h:58, stone:'#ccb180', shade:'#a99071', light:'#e0c896', joint:'#b49d77', trim:'#d7bd83', wood:'#5c5145', roof:'#536b70', roofLight:'#88968f', name:'PENDULUM', sign:'#57483a'},
  station:    {h:49, stone:'#c38762', shade:'#a66d54', light:'#dfaa7e', joint:'#b77e5d', trim:'#e0bf89', wood:'#476960', roof:'#566e6e', roofLight:'#879a8e', name:'EASTBANK', sign:'#375e56'},
  greenhouse: {h:35, stone:'#8fa791', shade:'#6c9080', light:'#d2dfb5', joint:'#789c8e', trim:'#c2cda2', wood:'#577d69', roof:'#75a69b', roofLight:'#b3d1ab', name:'PALM HOUSE', sign:'#496e52'},
  chandlery:  {h:52, stone:'#7d9b97', shade:'#657e7e', light:'#abb6a1', joint:'#668b87', trim:'#dfcba5', wood:'#425f62', roof:'#7e6961', roofLight:'#b29777', name:'ANCHOR STORES', sign:'#325e66'}
};

const glyph={
 A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',
 G:'011100101101011',H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',
 M:'101111111101101',N:'101111111111101',O:'010101101101010',P:'110101110100100',Q:'010101101111011',R:'110101110101101',
 S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',
 Y:'101101010010010',Z:'111001010100111','&':'010101010101011','0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110'
};
function lettering(c,s,x,y,color){
  c.fillStyle=color;
  for(const ch of s){const g=glyph[ch];if(g)for(let i=0;i<15;i++)if(g[i]==='1')c.fillRect(x+i%3,y+Math.floor(i/3),1,1);x+=4;}
}
function canvas(w,h){const image=document.createElement('canvas');image.width=Math.ceil(w);image.height=Math.ceil(h);return image;}
function random(seed){let n=seed;return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);}
function fill(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function stroke(c,x,y,X,Y,color){
  x=Math.round(x);y=Math.round(y);X=Math.round(X);Y=Math.round(Y);
  let dx=Math.abs(X-x),dy=-Math.abs(Y-y),sx=x<X?1:-1,sy=y<Y?1:-1,e=dx+dy;c.fillStyle=color;
  for(;;){c.fillRect(x,y,1,1);if(x===X&&y===Y)break;const e2=e*2;if(e2>=dy){e+=dy;x+=sx;}if(e2<=dx){e+=dx;y+=sy;}}
}
function iso(x,y,z=0){return [(x-y)*16,(x+y)*8-z];}
function line(c,a,b,col){stroke(c,...iso(...a),...iso(...b),col);}
function poly(c,points,col){
  const p=points.map(v=>iso(...v)),rows=p.map(v=>v[1]);
  c.fillStyle=col;
  for(let y=Math.floor(Math.min(...rows));y<Math.ceil(Math.max(...rows));y++){
    const yy=y+.5,ix=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a[1]<=yy&&b[1]>yy)||(b[1]<=yy&&a[1]>yy))ix.push(a[0]+(yy-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
    if(ix.length){const x=Math.ceil(Math.min(...ix)-.5);c.fillRect(x,y,Math.ceil(Math.max(...ix)-.5)-x,1);}
  }
}
function box(c,x,y,w,d,z,h,top,front,side){
  const X=x+w,Y=y+d,H=z+h;
  poly(c,[[x,Y,z],[X,Y,z],[X,Y,H],[x,Y,H]],front);
  poly(c,[[X,y,z],[X,Y,z],[X,Y,H],[X,y,H]],side);
  poly(c,[[x,y,H],[X,y,H],[X,Y,H],[x,Y,H]],top);
}
function oval(c,x,y,rx,ry,col){
  for(let j=-ry;j<=ry;j++){const dx=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));fill(c,x-dx,y+j,dx*2+1,1,col);}
}
function face(c,tex,x,y,z,side=false){
  const [sx,sy]=iso(x,y,z);const w=tex.width,h=tex.height;
  for(let i=0;i<w;i++)c.drawImage(tex,i,0,1,h,Math.round(sx+(side?-i:i)),Math.round(sy+i*.5),1,h);
}
function clock(c,x,y,r){
  oval(c,x+1,y+1,r+2,r+2,'#453f33');oval(c,x,y,r+1,r+1,'#b68d58');oval(c,x,y,r,r,'#f1deb0');
  for(let i=0;i<12;i++){const a=i*Math.PI/6;fill(c,x+Math.sin(a)*(r-1),y-Math.cos(a)*(r-1),1,1,'#625b46');}
  stroke(c,x,y,x-1,y-r*.6,'#453e36');stroke(c,x,y,x+r*.57,y-1,'#453e36');fill(c,x,y,1,1,'#b65f40');
}
function greenery(c,x,y,scale,rng,flower=false){
  const colors=['#385c48','#476e49','#5d824c','#779656','#9eac65'];const dots=['#db816b','#f1be79','#bb6f83','#f0d095'];
  for(let i=0;i<scale*2;i++){
    const dx=(rng()-.5)*scale*1.15, dy=(rng()-.52)*scale*.73;
    const color=colors[Math.max(0,Math.min(4,Math.round(2-dy/scale*3+rng()*2-.8)))];
    fill(c,x+dx,y+dy,2+rng()*2,2+rng()*2,color);if(flower&&i%4===0){fill(c,x+dx,y+dy,2,2,dots[i%3]);fill(c,x+dx,y+dy,1,1,'#f2d09c');}
  }
}
function pane(c,x,y,w,h,st,night,arched=false){
  const top=y+(arched?3:0);
  fill(c,x-1,top-1,w+2,h+2,st.joint);fill(c,x,top,w,h,st.wood);
  fill(c,x+2,top+2,w-4,h-4,night?'#ddb86e':'#677f78');
  if(arched){fill(c,x+2,y+1,w-4,3,st.wood);fill(c,x+4,y,w-8,3,st.wood);}
  fill(c,x+3,top+3,w-6,Math.max(2,Math.floor(h*.35)),night?'#f2d99d':'#96b3a5');
  fill(c,x+3,top+3,2,Math.max(2,h-6),night?'#e8bd79':'#a9c2a8');
  for(let i=0;i<2;i++)stroke(c,x+w-5-i*4,top+4,x+w-9-i*4,top+8,night?'#f3dba0':'#b1c9b2');
  fill(c,x+w/2,top+2,1,h-4,st.trim);fill(c,x+2,top+h*.48,w-4,1,st.trim);
  fill(c,x-2,top+h-1,w+4,2,st.trim);fill(c,x-1,top+h+1,w+2,1,st.joint);
}
function display(c,id,x,y,w,h,rng,night){
  const floor=y+h-3;
  fill(c,x+2,floor,w-4,1,'#b28a61');
  for(let xx=x+4;xx<x+w-5;xx+=7+Math.floor(rng()*3)){
    if(id==='bakery'||id==='cafe'){
      fill(c,xx-1,floor-3,7,3,'#855b3f');oval(c,xx+2,floor-3,3,2,'#d8a15a');
      fill(c,xx+1,floor-5,2,1,'#f3ce81');fill(c,xx+3,floor-4,1,2,'#a67346');
    }else if(id==='florist'||id==='greenhouse'){
      fill(c,xx,floor-4,4,4,'#bb7857');greenery(c,xx+1,floor-6,5,rng,true);
    }else if(id==='clockmaker'){
      clock(c,xx+1,floor-5,3);fill(c,xx-1,floor-1,5,1,'#d6b477');
    }else if(id==='clinic'){
      fill(c,xx,floor-5,3,5,'#d8d3ab');fill(c,xx+1,floor-7,1,2,'#739f8b');
    }else if(id==='chandlery'){
      oval(c,xx+2,floor-4,3,3,'#c49e62');oval(c,xx+2,floor-4,1,1,'#596963');
    }else if(id==='post'){
      fill(c,xx,floor-5,6,4,'#e3d19b');stroke(c,xx,floor-5,xx+3,floor-3,'#aa966a');
    }else{
      fill(c,xx,floor-4,5,4,'#a19169');fill(c,xx+1,floor-5,3,1,'#635a4c');
    }
  }
  if(night)fill(c,x+2,y+2,1,h-7,'#f7d58b');
}
function door(c,middle,bottom,st,night,double){
  const w=double?21:15,x=Math.round(middle-w/2),y=bottom-29;
  fill(c,x-2,y-3,w+4,32,st.trim);fill(c,x-1,y-2,w+2,31,st.wood);fill(c,x+1,y,w-2,29,st.sign);
  fill(c,x+2,y+2,w-4,4,night?'#eccd88':'#a2b6a0');fill(c,x+2,y+7,w-4,10,night?'#dcb171':'#6e8e85');
  stroke(c,x+3,y+13,x+8,y+8,night?'#f7d997':'#a5bfac');fill(c,x+w/2,y+2,1,15,st.trim);
  for(let i=0;i<2;i++){fill(c,x+3+i*(w/2-1),y+20,w/2-4,6,st.wood);fill(c,x+4+i*(w/2-1),y+20,w/2-6,1,st.trim);}
  fill(c,x+w-4,y+17,2,2,'#e7c578');fill(c,x+1,bottom-1,w-2,1,'#342f2b');
}
function elevation(b,side,night){
  const st=styles[b.id], n=Math.round((side?b.d:b.w)*16), h=st.h;
  const tex=canvas(n,h),c=tex.getContext('2d'),rng=random(n*98+h*29+(side?901:1));
  fill(c,0,0,n,h,side?st.shade:st.stone);
  const siding=['florist','chandlery'].includes(b.id);
  for(let y=2;y<h-4;y+=siding?4:5){
    if(siding){fill(c,0,y,n,1,st.joint);for(let x=4;x<n;x+=16)if(rng()>.6)fill(c,x,y-2,4,1,st.light);}
    else {for(let x=-(y%2)*4;x<n;x+=8){if(rng()>.29){fill(c,x,y,Math.floor(3+rng()*5),1,st.joint);if(rng()>.52)fill(c,x+7,y-3,1,3,st.joint);}if(rng()>.73)fill(c,x+2,y-2,3,1,st.light);}}
  }
  fill(c,0,0,n,3,st.wood);fill(c,0,3,n,2,st.trim);
  fill(c,0,h-4,n,4,st.wood);fill(c,0,h-5,n,1,st.trim);
  for(const edge of [0,n-4])for(let y=5;y<h-4;y+=6){fill(c,edge,y,4,5,st.trim);fill(c,edge+1,y+1,2,3,st.light);}
  // Intermediate storeys sit between the roof course and the shopfront.
  for(let floor=0,band=h-61;band>=27;band-=25,floor++){
    fill(c,0,band+19,n,2,st.joint);fill(c,0,band+18,n,1,st.trim);
    const count=Math.max(3,Math.floor(n/24)),step=(n-10)/count;
    for(let i=0;i<count;i++){
      const x=Math.round(5+i*step+3),w=Math.floor(step-6);
      pane(c,x,band,w,15,st,night&&(i+floor)%3!==0,b.id==='post');
      fill(c,x-1,band+15,w+2,2,st.trim);
      if((i+floor+(side?1:0))%3===0){
        fill(c,x+2,band+3,w-4,3,'#ded3ac');fill(c,x+2,band+6,w-4,1,'#ab947f');
      }
      if(!side&&(b.id==='cafe'||b.id==='bakery')&&(floor+i)%3!==1){
        fill(c,x-2,band+14,w+4,3,'#58645c');fill(c,x-1,band+9,w+2,1,'#566459');
        for(let k=0;k<w+1;k+=3)fill(c,x+k,band+9,1,5,'#495951');
        for(let k=1;k<w;k+=4)fill(c,x+k,band+11,3,2,(i+k)%3?'#859653':'#b86e58');
      }
    }
  }
  if(side){
    for(let level=0;level<(h>55?2:1);level++){
      const cnt=n>90?4:3;
      for(let i=0;i<cnt;i++){
        const w=Math.floor(n/(cnt+2)),x=9+i*(n-14)/cnt,y=level?7:h-28;
        pane(c,Math.round(x),y,w,level?13:17,st,night&&i%3!==1,b.id==='station');
        if(b.id==='clinic'&&i===1&&!level){fill(c,x-1,y+13,w+2,6,'#b9c0ad');for(let j=1;j<5;j+=2)fill(c,x+2,y+14+j,w-5,1,'#818e83');}
      }
    }
    const pipe=n-9;fill(c,pipe,3,3,h-5,st.wood);fill(c,pipe,3,1,h-6,st.trim);
    for(let y=11;y<h;y+=15)fill(c,pipe-1,y,5,1,st.joint);
    if(b.id==='chandlery'){for(let i=0;i<3;i++){oval(c,19+i*8,h-11,4,4,'#d0a35f');oval(c,19+i*8,h-11,2,2,st.shade);}}
    if(b.id==='station'||b.id==='chandlery'){
      const motto=b.id==='station'?'RAILWAY':'WHARF CO';const width=motto.length*4+4;
      const x=Math.floor((n-width)/2);
      fill(c,x,7,width,8,st.sign);lettering(c,motto,x+2,8,st.trim);
    }
    fill(c,0,0,n,h,'rgba(43,61,63,.11)');
    return tex;
  }
  const mid=Math.round(b.door*16),dh=st.h-31;const gaps=[[5,mid-12],[mid+12,n-5]];
  for(const [lo,hi] of gaps){
    if(hi-lo<10)continue;
    const count=Math.max(1,Math.round((hi-lo)/29)),space=(hi-lo)/count;
    for(let i=0;i<count;i++){
      const x=Math.round(lo+i*space+1),w=Math.max(9,Math.floor(space)-3),ht=18;
      pane(c,x,h-27,w,ht,st,night,b.id==='post'||b.id==='station');
      display(c,b.id,x,h-26,w,ht,rng,night);
      if(b.id==='cafe'||b.id==='bakery'||b.id==='florist'){
        fill(c,x,h-8,w,2,st.wood);fill(c,x+2,h-7,w-4,1,st.trim);
      }
    }
  }
  if(h>=52){
    const count=Math.max(3,Math.floor(n/27)),cell=(n-8)/count;
    for(let i=0;i<count;i++){
      const w=Math.floor(cell*(b.id==='clinic'?.64:.57)),x=Math.round(4+i*cell+(cell-w)/2),height=h>=62?15:10;
      pane(c,x,7,w,height,st,night&&(i%3!==1),b.id==='post'||b.id==='cafe');
      if(b.id==='cafe'||b.id==='clinic'){
        fill(c,x-1,10,3,height-3,st.trim);fill(c,x+w-2,10,3,height-3,st.trim);
        if(i%2===0){fill(c,x-2,7+height,w+4,3,st.wood);for(let k=1;k<w;k+=4)fill(c,x+k,7+height-1,3,2,'#77894c');}
      }
    }
  }
  door(c,mid,h,st,night,b.id==='station'||b.id==='post');
  const name=st.name, sw=name.length*4+6,sy=dh-8, sx=Math.max(1,Math.round((n-sw)/2));
  fill(c,sx,sy-1,sw,9,st.wood);fill(c,sx+1,sy,sw-2,7,st.sign);lettering(c,name,sx+3,sy+1,'#f3ddb0');
  fill(c,sx+1,sy-1,sw-2,1,st.trim);
  if(b.id==='post'){
    fill(c,mid+10,h-16,7,11,'#914f42');fill(c,mid+10,h-17,7,2,'#b9624a');fill(c,mid+11,h-14,5,1,'#492f2c');fill(c,mid+12,h-11,3,2,'#ebcf9a');
  }
  if(b.id==='clinic'){
    for(const x of [4,n-13]){fill(c,x,dh-6,9,9,'#467e78');fill(c,x+3,dh-5,3,7,'#f1e5bf');fill(c,x+1,dh-3,7,3,'#f1e5bf');}
  }
  if(b.id==='station'){
    fill(c,n-24,h-24,16,11,'#333f3a');for(let k=0;k<3;k++)for(let col=0;col<2;col++)fill(c,n-22+col*6,h-22+k*3,4,1,k%2?'#b89e62':'#e0cb88');
  }
  return tex;
}

function roofPanel(c,x0,x1,y0,y1,z0,z1,palette,type,rng){
  const z=y=>z0+(z1-z0)*(y-y0)/(y1-y0);
  poly(c,[[x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1]],palette[0]);
  if(type==='metal'){
    for(let x=x0+.13;x<x1;x+=.49){
      line(c,[x,y0,z0],[x,y1,z1],palette[1]);
      line(c,[x+.055,y0,z0],[x+.055,y1,z1],palette[2]);
    }
    for(let y=y0+.64;y<y1;y+=.95)line(c,[x0,y,z(y)],[x1,y,z(y)],palette[1]);
  }else{
    const n=Math.max(1,Math.round((y1-y0)/.31));
    for(let row=0;row<n;row++){
      const y=y0+(y1-y0)*row/n,Y=y0+(y1-y0)*(row+1)/n;
      for(let i=x0-(row%2)*.27;i<x1;i+=.55){
        const x=Math.max(i,x0),X=Math.min(i+.53,x1);
        if(X<=x)continue;
        const v=rng();if(v>.68)poly(c,[[x,y,z(y)],[X,y,z(y)],[X,Y,z(Y)],[x,Y,z(Y)]],palette[v>.9?2:1]);
        line(c,[x,Y,z(Y)],[X,Y,z(Y)],rng()>.76?palette[3]:palette[1]);
        if(rng()>.5)line(c,[x,Y,z(Y)],[x,y+.06,z(y+.06)],palette[1]);
      }
    }
  }
}
function pitched(c,x,y,w,d,h,pitch,st,type,rng){
  const ridge=y+d*.49, e=.2, rear=y-e,front=y+d+e;
  const pallet=[st.roof,st.roof,st.roofLight,st.trim];
  const roofShadow={bakery:'#935744',cafe:'#485963',clinic:'#536c75',florist:'#546e61',station:'#50615e',chandlery:'#675750',clockmaker:'#485e61',post:'#59686b'}; 
  const dark=roofShadow[Object.keys(styles).find(k=>styles[k]===st)]||st.wood;
  roofPanel(c,x-e,x+w+e,rear,ridge,h,h+pitch,[dark,st.wood,st.roof,st.roofLight],type,rng);
  // At the right gable, the triangle carries its own rake trim and attic vent.
  poly(c,[[x+w+.03,y,h],[x+w+.03,y+d,h],[x+w+.03,ridge,h+pitch-1]],st.shade);
  for(let i=3;i<pitch-2;i+=4){
    const inset=i/pitch*d*.5;
    line(c,[x+w+.04,y+inset,h+i],[x+w+.04,y+d-inset,h+i],st.joint);
  }
  if(pitch>12){
    const vent=iso(x+w+.08,ridge,h+pitch*.42);
    fill(c,vent[0]-3,vent[1]-2,6,5,st.wood);fill(c,vent[0]-2,vent[1]-1,4,1,st.trim);
  }
  line(c,[x+w+e,rear,h],[x+w+e,ridge,h+pitch],st.trim);
  roofPanel(c,x-e,x+w+e,ridge,front,h+pitch,h,[pallet[0],dark,pallet[2],pallet[2]],type,rng);
  line(c,[x-e,ridge,h+pitch],[x+w+e,ridge,h+pitch],st.roofLight);
  line(c,[x+w+e,ridge,h+pitch],[x+w+e,front,h],st.trim);
  line(c,[x-e,front,h],[x+w+e,front,h],st.wood);
  line(c,[x-e,front,h+1],[x+w+e,front,h+1],st.roofLight);
}
function chimney(c,x,y,w,d,z,h){
  box(c,x,y,w,d,z,h,'#9c7160','#af7560','#875e53');
  for(let k=3;k<h;k+=4){line(c,[x,y+d,z+k],[x+w,y+d,z+k],'#d09b79');line(c,[x+w,y,z+k],[x+w,y+d,z+k],'#a47a65');}
  box(c,x-.1,y-.10,w+.2,d+.2,z+h,3,'#d4b58c','#ab8068','#92765f');box(c,x+.09,y+.07,w-.18,d-.14,z+h+3,.3,'#625b4c','#625b4c','#625b4c');
}
function dormer(c,x,y,z,rng,st,metal=false){
  box(c,x,y,1.0,.76,z,9,st.trim,st.stone,st.shade);
  const tex=canvas(16,10),g=tex.getContext('2d');fill(g,0,0,16,10,st.stone);pane(g,3,1,10,7,st,false);face(c,tex,x,y+.77,z+9);
  pitched(c,x,y,1.03,.78,z+10,5,st,metal?'metal':'tile',rng);
}
function awning(c,x,y,w,depth,z,colors){
  const stripes=Math.max(2,Math.round(w*2.45)),s=w/stripes;
  for(let i=0;i<stripes;i++){
    const lo=x+i*s,hi=lo+s;
    const a=colors[i%2],b=colors[2+i%2];
    poly(c,[[lo,y,z],[hi,y,z],[hi,y+depth*.7,z-2],[lo,y+depth*.7,z-2]],a);
    poly(c,[[lo,y+depth*.7,z-2],[hi,y+depth*.7,z-2],[hi,y+depth,z-5],[lo,y+depth,z-5]],b);
    poly(c,[[lo,y+depth,z-5],[hi,y+depth,z-5],[hi,y+depth,z-7],[lo,y+depth,z-7]],b);
    line(c,[lo+.04,y+depth,z-7],[hi-.04,y+depth,z-7],a);
  }
  line(c,[x,y,z+1],[x+w,y,z+1],colors[2]);line(c,[x+.09,y, z-10],[x+.09,y+depth-.07,z-5],colors[2]);
  line(c,[x+w-.09,y,z-10],[x+w-.09,y+depth-.07,z-5],colors[2]);
}
function parapet(c,x,y,w,d,h,s){
  box(c,x-.08,y-.08,w+.16,d+.16,h,3,s.trim,s.light,s.joint);
  box(c,x+.07,y+.07,w-.14,d-.14,h+2,2,s.roof,s.wood,s.wood);
  const top={front:s.trim,side:s.shade};
  for(const [X,Y,W,D] of [[x,y,w,.12],[x,y,.12,d],[x,y+d-.1,w,.12],[x+w-.1,y,.12,d]]){
    box(c,X,Y,W,D,h+3,4,s.light,top.front,top.side);
  }
}
function balcony(c,x,y,w,z,s){
  box(c,x,y,w,.62,z,2,s.light,s.wood,s.shade);
  for(let i=0;i<=w;i+=.29)line(c,[x+i,y+.63,z+2],[x+i,y+.63,z+8],s.wood);
  line(c,[x,y+.63,z+7],[x+w,y+.63,z+7],s.wood);line(c,[x,y+.63,z+8],[x+w,y+.63,z+8],s.trim);
  line(c,[x,y+.63,z+8],[x,y,z+8],s.wood);line(c,[x+w,y+.63,z+8],[x+w,y,z+8],s.wood);
}
function wallLamp(c,x,y,z,lit){
  line(c,[x,y,z+4],[x,y+.25,z+4],'#584e3b');
  box(c,x-.10,y+.18,.21,.18,z,3,lit?'#ffdd8d':'#d8bf82',lit?'#f9ca72':'#b7a478','#776a50');
  box(c,x-.14,y+.15,.29,.24,z+3,1,'#6c6c56','#625746','#494e40');
}
function pot(c,x,y,size,rng,flower=false){
  box(c,x,y,size*.7,size*.66,0,4,'#9d7352','#b27755','#8a674d');
  box(c,x-.045,y-.045,size*.8,size*.76,4,2,'#806d4f','#c2875c','#a26d4e');
  const [px,py]=iso(x+size*.34,y+size*.3,8);greenery(c,px,py,Math.max(7,size*16),rng,flower);
}
function stripedRim(c,x,y,rx,ry){
  oval(c,x,y,rx,ry,'#ab5b45');oval(c,x,y,rx-2,ry-2,'#e1c594');oval(c,x,y,rx-3,ry-3,'#73857c');fill(c,x-1,y-ry,2,2,'#f5d8ac');fill(c,x-1,y+ry-1,2,2,'#f5d8ac');
}
function canopy(c,x,y,w,d,z,s){
  // Riveted beam, angled braces and a shallow v-shaped roof edge.
  for(const dx of [.2,w/2,w-.2]){
    box(c,x+dx,y+d-.08,.12,.12,0,z-3,s.trim,s.wood,s.wood);
    box(c,x+dx-.04,y+d-.12,.2,.19,0,3,s.trim,s.wood,s.joint);
    line(c,[x+dx,y+d,z-9],[x+dx+.43,y+d,z-3],s.wood);
    line(c,[x+dx,y+d,z-11],[x+dx,y+d-.57,z-3],s.wood);
  }
  box(c,x,y,w,d,z-3,3,s.roofLight,s.wood,s.joint);for(let a=.13;a<w;a+=.44)line(c,[x+a,y,z],[x+a,y+d,z],s.roof);
  line(c,[x,y+d,z],[x+w,y+d,z],s.trim);
}
function glasshouse(c,b,night,rng){
  const {w,d,door}=b,h=34;const iron='#527866',light='#c0cfa9',shadow='#557c75';
  // The almost transparent lower panes show leaf silhouettes and seed trays behind their iron frames.
  function panes(length,side){
    const tex=canvas(length*16,h),g=tex.getContext('2d'),n=tex.width;
    fill(g,0,0,n,h,night?'#7c825f':side?'#88aba0':'#9db9a3');
    for(let j=0;j<22;j++){
      const x=Math.floor(rng()*n),y=16+rng()*12;
      stroke(g,x,y+6,x-1,y-8,'#677f56');
      for(let k=0;k<5;k++){const yy=y-5+k*2;stroke(g,x,yy,x-2-k*.65,yy-3,'#6c9165');stroke(g,x,yy+1,x+3+k*.4,yy-2,'#7a9d6c');}
    }
    fill(g,0,h-5,n,5,iron);fill(g,0,h-6,n,1,light);
    for(let x=0;x<n;x+=12){fill(g,x,0,2,h,iron);fill(g,x,0,1,h-5,light);stroke(g,x+3,3,x+8,9,'#bfd1ab');}
    for(const y of [2,12,25]){fill(g,0,y,n,2,iron);fill(g,0,y,n,1,light);}
    return tex;
  }
  face(c,panes(w,false),0,d,h);face(c,panes(d,true),w,0,h,true);
  const curve=t=>h+18*Math.sin(t*Math.PI), count=8;
  const gl=['#7c9e94','#87a99c','#94b9a8','#aac8b0','#b5d3b5','#a8cbb4','#9ebfa7','#93b89f'];
  for(let k=0;k<count;k++){
    const t=k/count,T=(k+1)/count,Y=t*d,YY=T*d,z=curve(t),zz=curve(T);
    poly(c,[[0,Y,z],[w,Y,z],[w,YY,zz],[0,YY,zz]],night?(k%2?'#87967b':'#778b77'):gl[k]);
    poly(c,[[w,Y,h],[w,YY,h],[w,YY,zz],[w,Y,z]],night?'#7a8e77':shadow);
    for(let x=0;x<=w;x+=.8){line(c,[x,Y,z],[x,YY,zz],iron);line(c,[x+.045,Y,z],[x+.045,YY,zz],light);}
    line(c,[0,YY,zz],[w,YY,zz],k%2?light:iron);line(c,[w,Y,z],[w,YY,zz],light);
    line(c,[w,Y,h],[w,Y,z],iron);
  }
  const s=styles.greenhouse;
  box(c,door-.8,d-.05,1.6,.40,0,28,s.trim,s.stone,s.shade);
  const tex=canvas(26,28),g=tex.getContext('2d');fill(g,0,0,26,28,s.stone);doorOnGlass();
  function doorOnGlass(){fill(g,3,2,20,26,iron);fill(g,5,3,16,22,'#749b84');fill(g,5,4,16,2,'#bed1aa');fill(g,12,4,2,22,light);fill(g,5,13,16,1,light);fill(g,15,17,2,1,'#ece1b0');}
  face(c,tex,door-.8,d+.36,28);
  const sign=canvas(47,8),sg=sign.getContext('2d');fill(sg,0,0,47,8,s.sign);lettering(sg,'PALM HOUSE',4,1,'#f0d9a5');face(c,sign,door-1.38,d+.38,33);
  for(let x=.7;x<w-.4;x+=.83)if(Math.abs(x-door)>1.05)pot(c,x,d+.07,.55,rng,true);
  box(c,w-.72,d+.01,.48,.38,0,9,'#a1a27c','#81896d','#646e60');line(c,[w-.51,d+.24,9],[w-.48,d+.32,16],s.wood);
}

function roofEquipment(c,x,y,w,d,z,s){
  box(c,x-.08,y-.08,w+.16,d+.16,z,2,s.roofLight,s.wood,s.roof);
  box(c,x,y,w,d,z+2,5,'#b3b5a1','#929b8f','#6e837b');
  for(let a=.09;a<w-.05;a+=.15)line(c,[x+a,y+.09,z+7],[x+a,y+d-.09,z+7],'#687b73');
  for(let k=0;k<2;k++)line(c,[x+.08,y+d+.015,z+3+k*2],[x+w-.08,y+d+.015,z+3+k*2],'#71857a');
}
function glassLantern(c,x,y,w,d,z,s){
  box(c,x,y,w,d,z,7,'#bbc5b1','#91a99c','#749389');
  for(let a=.07;a<w;a+=.44)line(c,[x+a,y+d,z+1],[x+a,y+d,z+7],s.wood);
  for(let a=.07;a<d;a+=.42)line(c,[x+w,y+a,z+1],[x+w,y+a,z+7],s.wood);
  const ridge=y+d*.49;
  poly(c,[[x-.1,y-.1,z+7],[x+w+.1,y-.1,z+7],[x+w+.1,ridge,z+13],[x-.1,ridge,z+13]],'#7b9a96');
  poly(c,[[x-.1,ridge,z+13],[x+w+.1,ridge,z+13],[x+w+.1,y+d+.1,z+7],[x-.1,y+d+.1,z+7]],'#b6c5b0');
  for(let a=.04;a<w;a+=.46)line(c,[x+a,ridge,z+13],[x+a,y+d+.1,z+7],s.wood);
  line(c,[x-.1,ridge,z+13],[x+w+.1,ridge,z+13],s.trim);line(c,[x-.1,y+d+.1,z+7],[x+w+.1,y+d+.1,z+7],s.wood);
}
function cornice(c,b,s){
  const {w,d}=b,z=s.h;
  line(c,[0,d+.025,z-4],[w,d+.025,z-4],s.wood);
  line(c,[w+.025,0,z-4],[w+.025,d,z-4],s.wood);
  for(let x=.12;x<w-.1;x+=.44){line(c,[x,d+.04,z-4],[x,d+.04,z-6],s.joint);line(c,[x+.055,d+.04,z-4],[x+.055,d+.04,z-6],s.trim);}
}
function hangingBlooms(c,x,y,z,rng){
  const [px,py]=iso(x,y+.37,z);
  line(c,[x,y,z+9],[x,y+.44,z+9],'#4a655a');stroke(c,px,py-8,px-3,py,'#755c48');stroke(c,px,py-8,px+3,py,'#755c48');
  oval(c,px,py,4,2,'#b2815a');greenery(c,px,py-1,8,rng,true);
}
function tower(c,x,y,base,s){
  const w=1.86,d=1.70,up=29;
  box(c,x,y,w,d,base,up,s.trim,'#af956c','#8d8068');box(c,x-.10,y-.1,w+.2,d+.2,base+4,3,s.trim,s.wood,s.shade);
  const drawDial=(width,side)=>{
    const tx=canvas(width,26),g=tx.getContext('2d');fill(g,0,0,width,26,side?'#9a8669':'#c5a77a');
    for(const a of [1,width-3])fill(g,a,0,2,26,s.trim);
    clock(g,Math.floor(width/2),12,9);
    fill(g,3,24,width-6,1,s.wood);return tx;
  };
  face(c,drawDial(Math.round(w*16),false),x,y+d,base+up);
  face(c,drawDial(Math.round(d*16),true),x+w,y,base+up,true);
  box(c,x-.13,y-.13,w+.26,d+.26,base+up,3,s.trim,s.wood,s.shade);
  const hh=base+up+3,tip=[x+w*.5,y+d*.5,hh+23];
  poly(c,[[x-.11,y+d+.11,hh],[x+w+.11,y+d+.11,hh],tip],s.roofLight);
  poly(c,[[x+w+.11,y-.11,hh],[x+w+.11,y+d+.11,hh],tip],s.roof);
  for(let i=1;i<=3;i++)line(c,[x+w*(i/4),y+d+.11,hh],tip,s.roof);
  line(c,tip,[tip[0],tip[1],tip[2]+7],s.wood);const [p,q]=iso(...tip);fill(c,p-3,q-5,6,1,'#d8ad6c');
}
function upperWorks(c,b,s,rng,night){
  const {id,w,d}=b,h=s.h;
  if(id==='post'){
    parapet(c,0,0,w,d,h,s);
    for(let xx=.3;xx<w;xx+=1.25)line(c,[xx,.16,h+4],[xx,d-.20,h+4],'#66777a');
    glassLantern(c,w*.33,d*.23,w*.35,d*.34,h+4,s);
    for(let dx=0;dx<4;dx++)box(c,w*.5-1.58+dx*.24,d-.42,3.16-dx*.48,.48,h+5+dx*3,3,s.trim,s.stone,s.shade);
    const [xx,yy]=iso(w*.5,d+.08,h+10);oval(c,xx,yy,3,3,'#9c754e');fill(c,xx,yy-2,1,4,'#efc979');
    roofEquipment(c,.65,.55,1.55,.80,h+5,s);
    chimney(c,w-1.05,.55,.46,.42,h+3,11);
  }else if(id==='cafe'){
    const e=.14,roofH=20,inset=.67;
    poly(c,[[-e,d+e,h],[w+e,d+e,h],[w-inset,d-inset,h+roofH],[inset,d-inset,h+roofH]],s.roofLight);
    poly(c,[[w+e,-e,h],[w+e,d+e,h],[w-inset,d-inset,h+roofH],[w-inset,inset,h+roofH]],s.roof);
    for(let x=.2;x<w-.2;x+=.45)line(c,[x,d+e,h],[inset+x/w*(w-2*inset),d-inset,h+roofH],'#5e7078');
    for(let y=.15;y<d;y+=.5)line(c,[w+e,y,h],[w-inset,inset+y/d*(d-2*inset),h+roofH],'#53636e');
    box(c,inset,inset,w-2*inset,d-2*inset,h+roofH-.5,1.5,'#819492',s.roofLight,s.roof);
    const deck=h+roofH+1;
    for(let yy=inset+.2;yy<d-inset;yy+=.56)line(c,[inset,yy,deck],[w-inset,yy,deck],'#778885');
    glassLantern(c,w*.48,d*.36,w*.22,d*.20,deck,s);
    roofEquipment(c,1.20,1.17,1.12,.71,deck,s);
    for(const xx of [1.35,2.38]){
      box(c,xx,d*.55,.41,.43,deck,4,'#82684e','#aa775a','#896751');
      const [px,py]=iso(xx+.2,d*.55+.22,deck+7);greenery(c,px,py,7,rng,true);
    }
    box(c,1.84,d*.52,.12,.12,deck,4,s.trim,s.wood,s.wood);
    box(c,1.66,d*.52-.13,.48,.39,deck+4,2,'#d7ba8a','#ab885e','#978261');
    box(c,2.86,.83,.25,.25,deck,10,'#b9ac8a','#8f9687','#758175');
    box(c,2.78,.75,.41,.41,deck+10,2,'#aeb6a0','#858b7f','#6a7973');
    dormer(c,1.1,d-.82,h+3,rng,s,true);dormer(c,w-2.15,d-.82,h+3,rng,s,true);chimney(c,w-1.38,1.2,.62,.51,h+roofH,11);
  }else if(id==='chandlery'){
    const cy=d*.45;const runs=[[-.15,h],[d*.22,h+18],[cy,h+25],[d*.72,h+18],[d+.15,h]];
    for(let i=0;i<runs.length-1;i++){
      const [Y,z]=runs[i],[YY,Z]=runs[i+1];
      poly(c,[[w,Y,h],[w,YY,h],[w,YY,Z],[w,Y,z]],s.shade);
      roofPanel(c,-.2,w+.2,Y,YY,z,Z,[s.roof,s.wood,s.roofLight,s.trim],'metal',rng);
      line(c,[w+.2,Y,z],[w+.2,YY,Z],s.trim);
    }
    chimney(c,w-.9,cy,.44,.45,h+24,11);
  }else if(id==='florist'){
    const step=d/3;
    for(let i=0;i<3;i++){
      const y=i*step,z=h+9;
      poly(c,[[0,y,h],[w,y,h],[w,y,z],[0,y,z]],'#95b9a1');
      for(let a=.1;a<w;a+=.67)line(c,[a,y,h],[a,y,z],s.wood);
      poly(c,[[w,y,h],[w,y+step,h],[w,y,z]],s.shade);
      roofPanel(c,-.1,w+.1,y,y+step,z,h,[s.roof,'#547774','#a8c0a4',s.trim],'metal',rng);
      line(c,[-.10,y,z],[w+.1,y,z],s.trim);
    }
  }else{
    const pitch=id==='clockmaker'?29:id==='station'?21:id==='bakery'?26:19;
    pitched(c,0,0,w,d,h,pitch,s,id==='bakery'?'tile':'metal',rng);
    if(id==='bakery'){
      chimney(c,.72,d*.51,.93,.82,h+pitch-4,23);chimney(c,1.65,d*.53,.40,.45,h+pitch-4,17);
      dormer(c,w-2.05,d*.76,h+7,rng,s);
    } else if(id==='clockmaker'){
      tower(c,w*.56,d*.40,h+pitch-4,s);dormer(c,.82,d*.79,h+6,rng,s);
    } else if(id==='clinic'){
      dormer(c,1.0,d*.81,h+5,rng,s,true);dormer(c,w-2.25,d*.81,h+5,rng,s,true);
      box(c,w*.43,d*.38,1.50,.9,h+pitch-1,3,'#acc4bc',s.roof,s.wood);
      for(let i=1;i<4;i++)line(c,[w*.43+i*.32,d*.38,h+pitch+2],[w*.43+i*.32,d*.38+.9,h+pitch+2],s.wood);
    }else if(id==='station'){
      glassLantern(c,w*.19,d*.32,w*.53,d*.36,h+pitch-4,s);
      for(const x of [.75,w-1.20]){
        box(c,x,d*.48,.40,.40,h+pitch-2,7,'#ad966e','#849375','#647968');
        box(c,x-.07,d*.48-.07,.54,.54,h+pitch+5,2,'#b9aa84','#718475','#657261');}
    }
  }
}
function roomDetails(c,b,s,rng,night){
  const {id,w,d,door:at}=b;
  const gaps=[[.28,at-.75],[at+.76,w-.26]].filter(([x,X])=>X-x>.7);
  if(id==='bakery'||id==='florist'||id==='cafe'){
    const colors={bakery:['#ab5445','#ebcb96','#89473d','#ceb388'],florist:['#88a785','#e7d8a7','#688c70','#c0c198'],cafe:['#c9684e','#f1d8b0','#aa4f3f','#d8bf98']}[id];
    for(const [x,X] of gaps)awning(c,x,d+.05,X-x,.60,26,colors);
    if(id==='cafe'){
      balcony(c,.48,d+.01,w-.95,42,s);
      for(const x of [.67,w-1.5]){box(c,x,d+.32,.78,.25,44,3,'#9d865f','#ac745b','#7a6755');const p=iso(x+.35,d+.42,47);greenery(c,...p,8,rng,true);}
      const [x,X]=gaps.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];
      const off=x+(X-x)*.65;box(c,off,d+.1,.5,.4,0,5,'#7c7152','#a28759','#79674d');const p=iso(off+.2,d+.34,7);greenery(c,...p,9,rng,true);
    }else if(id==='florist'){
      for(const [x,X] of gaps)for(let a=x+.08;a<X-.30;a+=.53)pot(c,a,d+.07,.55,rng,true);
      hangingBlooms(c,.6,d,26,rng);hangingBlooms(c,w-.7,d,26,rng);
      for(let k=0;k<27;k++){const x=w-.38-rng()*.35, y=rng()*18+5;const p=iso(x,d+.03,s.h-y);greenery(c,...p,3+rng()*4,rng,k%7===0);}
      box(c,w-.52,d+.05,.34,.38,0,3,s.wood,s.trim,s.shade);
    }else{
      const x=at>w*.5?.36:w-1.22;
      box(c,x,d+.07,.82,.43,0,7,'#b88954','#9b7248','#7a603e');
      for(let i=0;i<4;i++){const xx=x+.1+i*.16;line(c,[xx,d+.26,7],[xx+.1,d+.24,12+i%2*2],'#d6a65b');line(c,[xx+.03,d+.25,8],[xx+.12,d+.24,12+i%2*2],'#f2c982');}
      const p=iso(at+.76,d+.51,34);line(c,[at+.76,d,39],[at+.76,d+.57,39],s.wood);stroke(c,p[0],p[1]-5,p[0],p[1]-2,s.wood);
      oval(c,...p,5,3,'#966c3f');oval(c,p[0],p[1]-1,4,2,'#e4b66f');fill(c,p[0]-2,p[1]-2,1,2,'#f8d897');fill(c,p[0]+1,p[1]-2,1,1,'#f8d897');
    }
  }else if(id==='post'){
    const x=at-1.1;canopy(c,x,d,2.2,.53,32,s);wallLamp(c,x-.32,d+.02,24,night);wallLamp(c,x+2.55,d+.02,24,night);
    const sideTex=canvas(21,17),g=sideTex.getContext('2d');fill(g,0,0,21,17,'#866b4e');fill(g,1,1,19,15,'#dac99e');
    for(let i=0;i<3;i++){fill(g,3,4+i*4,6,1,'#7b7864');fill(g,12,4+i*4,5,2,'#ac7a59');}
    face(c,sideTex,w+.03,d*.49,20,true);
  }else if(id==='clinic'){
    const x=at>w/2?.45:w-2.18;
    box(c,x,d-.06,1.66,.5,34,20,s.trim,s.stone,s.shade);
    const tx=canvas(27,20),g=tx.getContext('2d');fill(g,0,0,27,20,s.stone);pane(g,2,2,22,14,s,night);face(c,tx,x,d+.44,54);
    box(c,x-.13,d-.14,1.94,.74,54,3,s.roofLight,s.roof,s.wood);
    awning(c,at-1.02,d+.03,2.04,.68,31,['#769d93','#b4c2a6','#5a817b','#98ac92']);
    pot(c,.3,d+.08,.6,rng);pot(c,w-.73,d+.08,.6,rng);
  }else if(id==='clockmaker'){
    const off=at>w*.5?.48:w-2.38;
    box(c,off,d-.04,1.8,.49,3,17,s.trim,s.wood,s.shade);
    const tx=canvas(29,17),g=tx.getContext('2d');fill(g,0,0,29,17,s.wood);pane(g,1,1,27,13,s,night);for(let i=0;i<3;i++)clock(g,6+i*8,8,3);
    face(c,tx,off,d+.45,20);box(c,off-.1,d-.1,2,.65,20,3,s.roofLight,s.wood,s.shade);
    const p=iso(at-1.08,d+.6,27);line(c,[at-1.08,d,35],[at-1.08,d+.66,35],s.wood);line(c,[at-1.08,d+.6,35],[at-1.08,d+.6,31],s.wood);clock(c,...p,5);
  }else if(id==='station'){
    canopy(c,.04,d+.02,w-.09,.70,31,s);
    const p=iso(at,d+.77,27);clock(c,...p,5);
    for(const x of [.56,w-1.55]){box(c,x,d+.07,1.02,.31,3,2,s.trim,s.wood,s.joint);box(c,x+.08,d+.09,.13,.24,0,3,s.wood,s.wood,s.wood);}
  }else if(id==='chandlery'){
    const p=iso(w-1.2,d+.05,18);stripedRim(c,...p,5,6);
    const x=.93;box(c,x,d+.02,.21,.25,0,34,s.trim,s.wood,s.wood);box(c,x-.04,d,.2,1.15,33,3,s.trim,s.wood,s.shade);
    line(c,[x,d+.08,24],[x,d+.89,33],s.wood);line(c,[x+.08,d+1.0,34],[x+.08,d+1.0,13],'#ad946a');
    const [ax,ay]=iso(x+.08,d+1,13);oval(c,ax,ay,2,3,'#686958');fill(c,ax,ay+2,1,3,'#514e40');fill(c,ax+1,ay+4,2,1,'#514e40');
    for(let i=0;i<3;i++){const [xx,yy]=iso(1.75+i*.42,d+.16,3);oval(c,xx,yy,5,3,'#9d7e51');oval(c,xx,yy-1,4,2,'#d5b17d');fill(c,xx-1,yy-1,3,1,'#806e52');}
  }
  if(id!=='greenhouse'&&id!=='station')wallLamp(c,at+.63,d+.02,24,night);
}
function paintFacade(b,night){
  const st=styles[b.id],{w,d}=b;
  const ox=Math.ceil(16*(d+1.65)), oy=Math.max(147,st.h+54), W=Math.ceil(ox+16*(w+2.05)),H=Math.ceil(oy+(w+d+2.4)*8);
  const img=canvas(W,H),c=img.getContext('2d');c.translate(ox,oy);
  const rng=random(53*b.id.charCodeAt(0)+w*41+d*17);
  poly(c,[[0,0],[w,0],[w+.85,.38],[w+.82,d+.60],[.25,d+.6],[0,d]],'#665e453b');
  poly(c,[[0,0],[w,0],[w+.24,.24],[w+.23,d+.22],[.15,d+.22],[0,d]],'#625c4c4f');
  box(c,b.door-.61,d+.03,1.22,.41,0,1,'#cdb696','#a99576','#9d907a');
  box(c,b.door-.54,d+.025,1.08,.26,1,1,'#e2ccaa','#b6a184','#a99679');
  if(b.id==='greenhouse')glasshouse(c,b,night,rng);
  else{
    face(c,elevation(b,false,night),0,d,st.h);face(c,elevation(b,true,night),w,0,st.h,true);
    line(c,[0,d,0],[0,d,st.h],st.wood);line(c,[w,0,0],[w,0,st.h],st.wood);
    if(['bakery','post','clinic','cafe','station'].includes(b.id))cornice(c,b,st);
    upperWorks(c,b,st,rng,night);roomDetails(c,b,st,rng,night);
  }
  return {img,ox,oy};
}
export function facadeLayer(project,state,b){
  const frontage=frontageLayer(project,state,b);if(frontage)return frontage;
  const st=styles[b.id];if(!st)throw new RangeError('Unknown facade '+b.id);
  const p=state.player,base=b.x+b.y+b.d-.02;
  const behind=p&&((p.y<=b.y&&p.x>=b.x&&p.x<=b.x+b.w)||(p.x<=b.x&&p.y>=b.y&&p.y<=b.y+b.d));
  const depth=behind?Math.max(base,p.x+p.y+.04):base,night=state.time<6||state.time>=18.5;
  return {depth,draw(ctx){
    const pt=project(b.x,b.y);
    const frame=state.projectionSize||ctx.canvas;
    if(pt[0]+16*(b.w+2.05)<0||pt[0]-16*(b.d+1.65)>frame.width||pt[1]+(b.w+b.d+2.4)*8<0||pt[1]-Math.max(147,st.h+54)>frame.height)return;
    const key=[b.id,b.w,b.d,b.door,Number(night)].join(':');
    let art=artCache.get(key);
    if(!art){art=paintFacade(b,night);artCache.set(key,art);}
    const left=Math.round(pt[0])-art.ox,top=Math.round(pt[1])-art.oy;
    ctx.save();
    if(p&&depth>p.x+p.y+.03){const head=project(p.x,p.y,state.riding?38:32);ctx.globalAlpha*=sceneryOpacity(art.img,head[0]-left,head[1]-top);}
    ctx.drawImage(art.img,left,top);ctx.restore();
  }};
}
