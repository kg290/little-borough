import {iso} from './baner-world.js';

// Icon's street wall has an extra vertex in the middle of a straight run.
// Both pieces sample the same 200-column drawing, including the balcony rails.
export function iconFacade(g,w,h,m,b,front){
  const icon=b.id===359567489,grey=b.id===1462856902;
  if(!icon&&!grey&&b.id!==1462856919)return false;
  let edge=m.edge;
  if(icon&&edge===undefined&&front&&!m.street&&b.poly){
    // Only the overhead renderer omits the edge number. The projections of
    // the west and east halves are distinct even after pixel snapping.
    const [u,v,z]=b.poly.slice(-3).map(p=>iso(...p)[0]);
    edge=Math.abs(w-(v-z))<Math.abs(w-(u-v))?0:1;
  }
  const main=edge===undefined?icon&&front:icon?edge===0||edge===1:edge===2;
  const width=main?(icon?200:grey?89:75):w;
  const height=icon?182:grey?277:186;
  const start=icon&&edge===1?93:0,end=icon&&edge===0?93:width;
  const X=x=>Math.round((x-start)*w/(end-start)),Y=y=>Math.round(y*h/height);
  const night=m.night||0,lit=night>.35;
  const ink='#182432',black='#111b27',white='#f7f6ed',silver='#c8ced0',gold=lit?'#ffe794':'#edba50';
  function r(x,y,a,d,color){
    const l=Math.max(0,X(x)),u=Math.max(0,Y(y)),right=Math.min(w,X(x+a)),bottom=Math.min(h,Y(y+d));
    if(l>=right||u>=bottom)return;
    g.fillStyle=color;g.fillRect(l,u,right-l,bottom-u);
  }
  function sign(word,x,y,span,size,color,italic=false){
    if(x<start||x>=end)return;
    const max=Math.round(span*w/(end-start));
    if(!max)return;
    g.font=(italic?'italic ':'')+'bold '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.fillText(word,X(x),Y(y),max);
  }
  function shade(){
    if(!main)r(0,0,width,height,'#18253824');
    if(night)r(0,0,width,height,'rgba(10,21,43,'+night*.61+')');
  }
  // Glazed doors and deep windows behind the concrete frame.
  function panes(x,y,a,d,count,warm=false){
    r(x,y,a,d,black);
    const pitch=(a-1)/count;
    for(let i=0;i<count;i++){
      const u=1+x+i*pitch,t=(17*i+31*x+y)%23;
      r(u,y+1,pitch-1,d-2,warm?'#b88752':t<8?'#374758':'#4e5b65');
      r(u,y+1,pitch-1,2,warm?'#f5d491':'#28394b');
      r(u+1,y+2,pitch-3,1,warm?'#fffce4':'#a4c1d0');
      r(u,y+d*.59,pitch-1,d*.41-1,'#1926348f');
      r(u+1,y+4,1,d-5,'#d8f6ff38');
      if(t<6)for(let j=4;j<d-2;j+=2)r(u,y+j,pitch-1,1,'#d9d9c948');
    }
  }
  function tower(){
    r(0,0,200,182,'#e3e2da');
    // Open parapet above three deep balcony stacks.
    for(const x of [5,69,133]){
      r(x,3,60,9,'#687b87');r(x,3,60,2,'#364450');
      r(x,5,3,7,'#94a1a2');r(x+55,5,5,7,'#465064');
      for(let i=0;i<60;i+=8)r(x+i,8,1,4,ink);
      r(x,8,60,1,ink);
      for(let j=0;j<4;j++){
        const y=15+j*21;
        r(x,y,60,20,'#b6aea0');
        r(x+3,y,54,19,'#948676');
        r(x+6,y+3,48,15,lit&&(x+j*3)%5===0?'#d3a76e':'#32353a');
        for(let k=0;k<4;k++)r(x+7+k*12,y+5,11,12,lit&&(x+j*3)%5===0?'#e5c493':'#272727');
        r(x,y,60,4,'#554b3d67');
        r(x+2,y+2,56,1,'#dfcfa532');
        r(x,y+13,60,6,'#6a8b9a86');
        for(let k=0;k<60;k+=12){
          r(x+k,y+13,1,6,'#374856');r(x+k+1,y+13,1,5,'#bbd6e34c');
        }
        r(x,y+12,60,1,'#b7bbb6');r(x,y+18,60,1,'#465360');
        r(x,y+19,60,2,'#ede7d5');
      }
    }
    for(const x of [0,64,129,193]){
      r(x,0,6,130,white);r(x+5,3,2,127,'#bbbcb9');
      r(x+4,3,1,127,'#dadbd4');
    }
    for(const y of [0,12,55,76,99]){
      r(0,y,200,3,'#edece4');r(0,y,200,1,white);r(0,y+3,200,1,'#767d813b');
    }
    r(69,15,60,28,'#323238');r(69,42,60,2,'#101a26');
    for(const x of [5,135]){
      panes(x,102,60,27,7);
      r(x,103,60,26,'#2536494d');r(x,119,60,1,ink);
    }
    r(65,102,69,28,'#eeede4');r(65,103,69,2,'#a1a3a23b');
    r(0,130,200,10,'#233779');r(0,140,200,2,'#101c4a');
    r(0,142,200,40,ink);
    r(1,142,63,12,'#104c94');r(66,142,67,12,'#101115');r(135,142,64,12,'#9c1d30');
    for(const x of [2,67,136]){
      panes(x,155,61,27,6,lit&&x!==2);
      r(x,155,61,1,'#8f9aa1');
      for(const k of [26,32])r(x+k,166,1,6,silver);
    }
    for(const x of [0,63,132,197]){
      r(x,154,3,28,'#bbc3bf');r(x,155,1,27,white);
    }
    shade();
    sign('work',109,23,29,12,gold);sign('flo',84,34,16,12,gold);
    sign('by OYO',107,36,24,6,gold);
    sign('icon',79,116,26,14,lit?white:'#2a2830',true);
    r(95,111,1,10,'#887548');sign('estd 1989',114,117,32,6,lit?white:'#393737');
    sign('भारतीय स्टेट बँक',43,136,65,7,white);sign('STATE BANK OF INDIA',145,135,88,7,white);
    r(17,145,6,6,'#56c8ee');r(19,148,2,3,'#164584');
    sign('SBI',35,148,20,10,white);sign('ओला',80,149,21,9,white);
    sign('OLA',111,148,26,10,white);sign('IndusInd Bank',167,148,59,9,white);
    if(lit)for(let i=0;i<15;i++)r(4+i*13,157,8,1,'#ffecbb');
  }
  function towerSide(){
    r(0,0,width,182,'#9da2a3');r(0,0,width,4,'#d6d7d0');
    // One side is split in half. Each full return has four punched windows.
    const count=edge===2||edge===3?2:4,pitch=width/count;
    for(let i=0;i<count;i++){
      const x=i*pitch;
      r(x,4,2,178,'#bcbfbd');r(x+2,4,1,178,'#757a7c');
      r(x+pitch*.3,5,pitch*.4,172,'#8b9399');
      for(let j=0;j<8;j++){
        const y=9+j*21;
        r(x,y+16,pitch,1,'#7c858a');r(x,y+17,pitch,1,'#afb3b2');
        panes(x+pitch*.32,y,pitch*.36,13,3,lit&&(i+j*3)%5===2);
        r(x+pitch*.3,y+12,pitch*.4,2,silver);
      }
    }
    shade();
  }
  function curtain(){
    const base=grey?243:123,cols=Math.max(1,Math.round(width/(grey?11:9)));
    const dx=width/cols,rows=Math.round(base/dx),dy=base/rows;
    r(0,0,width,height,ink);
    // The sky fades to silver at the horizon. The reflected neighbours stay
    // continuous across the panes, behind the mullions and open windows.
    const colors=grey?['#6f9bb8','#88aec6','#95bbce','#a5c6d7','#b2cfdd','#c2d7df']:
      ['#293e52','#345064','#456478','#507184','#617b87','#6e858c'];
    for(let i=0;i<6;i++)r(0,base*i/9,width,base*(9-i)/9,colors[i]);
    for(let i=0;i<width;i+=3){
      const y=base*.29-Math.floor(i/9);
      if(y>=0)r(i,y,3,6,'#e2f4f61d');
      r(i,base*.63-Math.floor(i/10),3,2,'#eefaff30');
    }
    if(grey||!main){
      for(let x=0,i=0;x<width;i++){
        const a=19+(i*17+width)%51,y=base*(.54+(i*17+11)%31/100);
        r(x,y,a,base-y,'#526d7e');r(x,y,a*.72,base-y,'#758b97');
        r(x+2,y-5,a*.34,5,'#65808c');
        for(let j=y+4;j<base-5;j+=9){
          r(x,j,a,4,'#42596a');
          for(let k=x+2;k<x+a-2;k+=6)r(k,j,1,5,'#a3b3ba');
        }
        x+=a;
      }
      r(0,base*.52,width,base*.48,'#b3c8d438');
    }else{
      // White Icon Tower across the road, reflected in Prospera's two bays.
      for(let i=0;i<3;i++){
        const x=i*26,y=65-i*3;
        r(x,y,26,base-y,'#adb4ab');
        for(let j=y+3;j<base-5;j+=9)r(x+2,j,23,7,'#324757');
      }
      r(0,57,75,66,'#1b2e426a');
    }
    let seed=b.id|0;
    for(let i=0;i<cols;i++){
      const x=i*dx;
      r(x,0,1,base,grey?'#33475670':'#16233099');
      for(let j=0;j<rows;j++){
        const y=j*dy;
        seed=Math.imul(seed,1664525)+1013904223|0;
        const t=seed>>>25;
        if(t<23)r(x+1,y+1,dx-1,dy-1,'#23364c17');
        if(t>102)r(x+1,y+1,dx-1,dy-1,'#e3f4ff20');
        if(t===42||t===74){
          r(x,y,dx,dy,'#142e4644');
          r(x+1,y+1,dx-1,1,'#c7e8ea');r(x+dx-1,y+1,1,dy-1,'#405d6f');
          for(let u=0;u<7;u++)r(x+1,y+2+u,u+1,1,'#1b2c3f');
          r(x+1,y+9,7,1,'#6c8296');
        }else if(lit&&t<15){
          r(x+1,y+1,dx-1,dy-1,t<6?'#ffe69e':'#a7d5de');
          r(x+2,y+2,dx-4,2,'#fff6cd');
          r(x+1,y+dy*.65,dx-1,dy*.35,'#4a393e71');
        }
      }
    }
    for(let j=0;j<rows;j++)r(0,j*dy,width,1,grey?'#36496066':'#192a397b');
    r(0,0,width,3,ink);
    if(!main){
      if(grey)panes(0,base,width,height-base,cols);
      else{
        r(0,base,width,16,'#142e4b');
        panes(0,140,width,27,cols,lit);
        r(0,167,width,4,'#545963');
        for(let x=2;x<width;x+=24)r(x,171,4,15,'#656e73');
      }
      shade();
    }else if(grey){
      r(0,13,19,24,black);r(1,14,16,21,'#2c3643');
      for(let j=16;j<36;j+=3)r(2,j,14,1,'#121d28');
      r(0,243,89,34,'#292e34');panes(24,254,53,23,5,lit);
      r(2,254,19,23,'#161d25');r(79,254,7,23,'#505356');
      r(0,252,89,2,'#131b23');r(0,243,89,1,'#626c74');
      shade();
      sign('iSprout',15,248,27,7,lit?'#ffe193':'#f3c861');
      sign('GREYSTONE',61,248,49,8,white);
      if(lit)for(const x of [26,42,58])r(x,255,13,1,'#ffe1a3');
    }else{
      r(0,0,37,123,'#13192157');
      for(let y=3;y<120;y+=19){
        r(0,y,37,4,'#181e27');r(1,y+4,36,1,'#70848b');
        r(0,y+5,3,14,'#293041');
        for(let x=6;x<36;x+=7)r(x,y+5,1,14,black);
      }
      r(36,0,3,123,black);r(39,0,36,14,'#1f242c');
      r(0,123,75,16,'#102649');r(0,139,75,1,silver);
      r(0,140,75,46,'#101821');panes(2,141,43,26,4,true);
      for(const x of [6,17,28,38]){
        r(x,152,5,8,'#f2dcc0');r(x-1,154,7,2,'#fff3ca');r(x-1,160,7,4,'#8d5a36');
      }
      r(0,167,75,3,'#535b68');r(0,170,75,1,'#8d9196');
      for(const x of [1,22,49,70])r(x,171,4,15,'#656e73');
      shade();
      sign('PROSPERA',57,8,33,7,white);
      sign('ब्लूस्टोन',17,132,28,9,white);
      sign('BLUESTONE',54,129,39,7,white);sign('FINE JEWELLERY',54,135,33,4,silver);
      r(47,141,26,25,'#ffdcb5');r(48,142,24,23,'#f1bba2');
      for(let i=0;i<13;i++){
        const y=147+Math.min(i,12-i);
        r(54+i,y,1,2,white);r(54+i,y+2,1,1,'#b77443');
      }
      r(59,154,3,4,white);r(60,154,1,3,'#58a6af');
      if(lit)r(2,142,42,24,'#ffe5a35a');
    }
  }
  if(icon){if(main)tower();else towerSide();}
  else curtain();
  return true;
}
