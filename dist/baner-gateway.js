// South of the junction. Fronts are fixed to the directed OSM edges, even
// when the shorter wall occupies most of the screen.
const pride=652379169,galaxy=1483440484,house=1389330286,annex=1379102889;
const sand='#c8bda8',white='#e6e1d2',ink='#182029',steel='#63727a';
const levels=6,first=5.8,rise=4.08;
export function gatewayFacade(g,w,h,m,b,front){
  if(b.id!==pride&&b.id!==galaxy&&b.id!==house&&b.id!==annex)return false;
  const edge=m.edge??(b.id===pride?(front?7:6):front?0:3);
  const night=m.night||0;
  const H=b.id===pride?320:b.id===galaxy?294:139;
  const W=b.id===pride?(edge===7?207:edge===6?125:edge===4?151:Math.max(9,Math.round(w*H/h))):b.id===galaxy?184:139;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  function r(x,y,a,d,c){
    const l=X(x),t=Y(y),u=X(Math.min(x+a,W)),v=Y(Math.min(y+d,H));
    if(l>=u||t>=v)return;
    g.fillStyle=c;g.fillRect(l,t,u-l,v-t);
  }
  function text(word,x,y,width,size,color){
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+Math.max(Y(size),4)+'px "Nirmala UI",Arial,sans-serif';
    g.fillText(word,X(x),Y(y),X(width));
  }
  function shade(){
    if(night)r(0,0,W,H,'rgba(16,26,48,'+night*.68+')');
  }
  function rail(x,y,a){
    r(x,y,a,10,'#779eb0a8');r(x,y,a,.9,'#cee2e4');
    for(let i=x+5;i<x+a;i+=11)r(i,y,.85,10,'#364852a8');
  }
  function shop(){
    r(0,260,W,60,ink);
    for(let i=0;i<14;i++){
      const x=2+i*14.55;
      r(x,279,13.7,40,i%3?'#464850':'#51575a');
      r(x,280,13,4,'#292b32');
      r(x+2,282,2,1,night?'#ffecbb':'#ddd5b9');
      if(i===7||i===8){
        r(x,284,13,34,'#21282c');r(x+1,286,11,31,'#4d5654');
        r(x+1,286,11,2,night?'#f6e09b':'#7caaad');
        r(x+1,296,11,1,'#eee5d5');r(x+1,313,11,3,steel);
        r(x+(i===7?10:2),298,1,10,white);
      }else if(i%4===3){
        r(x+1,289,12,27,white);r(x+2,290,10,16,'#b9c6c1');
        r(x+2,306,10,1,steel);r(x+3,298,1,7,'#455156');
        r(x+5,296,4,3,'#384350');r(x+6,297,2,1,'#3bccac');
        r(x+2,315,10,2,'#273531');
      }else if(i===1||i===6||i===12){
        // Lit racks and a pair of tethered phones on the lower plinth.
        for(let j=0;j<3;j++){
          const y=291+j*6;
          r(x+1,y,12,1,'#eddebd');
          for(let k=0;k<3;k++)r(x+2+k*3.6,y+1,2.6,4,(j+i+k)%2?'#e6ded4':'#71938f');
        }
        r(x+1,311,12,6,white);r(x+1,311,12,1,'#61b6ab');
        for(const a of [x+3,x+8]){
          r(a,307,3,4,'#192b31');r(a+.5,307.5,2,3,'#74b5d0');
        }
      }else{
        r(x+1,292,12,10,'#111621');r(x+2,293,10,7,i%2?'#45708c':'#a64054');
        r(x+4,294,2,2,'#faeca7');r(x+2,298,10,2,i%2?'#62c1ab':'#f49160');
        r(x+6,302,2,2,ink);r(x+4,304,6,1,ink);
        r(x+1,305,12,11,'#c3bdb2');r(x+2,307,10,2,steel);
        r(x+1,311,12,1,'#757374');r(x+6,311,1,5,steel);
      }
      r(x+3,286,3,28,'#98b6c42b');r(x,318,14,2,'#918471');
    }
    r(0,261,W,18,'#121d20');r(0,278,W,2,'#090e13');
    shade();
    text('क्रोमा',54,270,78,13,'#f5f5e9');text('Croma',146,270,83,17,'#f5f5e9');
    r(165,263,9,1.5,'#3bccac');
    if(night){
      r(2,280,W-4,36,'rgba(254,206,128,'+night*.2+')');
      for(let x=5;x<W-9;x+=14.55)r(x,283,6,1.6,'#ffe1ab');
      r(105,286,26,2,'#a9ebd8');
    }
  }
  function terraces(side){
    r(0,0,W,H,'#56575b');
    r(0,1,W,2,'#938d82');
    for(let k=0;k<levels;k++){
      const y=H-(first+k*rise)*10;
      r(0,y-36,W,35,'#252832');
      for(let i=5;i<W-4;i+=14){
        r(i,y-32,13,29,i%3?'#43505b':'#3b454e');
        r(i,y-31,12,11,'#171b27a0');
        if((i+11*k)%9<2)r(i,y-22,10,20,night?'#fedb97':'#928e82');
        r(i+2,y-23,1,20,'#b0c2be4b');
      }
      r(0,y-39,W,10,'#0b101b73');
      if(!side){
        r(0,y-38,W/2,k%2?16:10,'#0c142062');
        r(W/2,y-38,W/2,k%2?10:17,'#0c142062');
        if(k%2===1)for(let i=0;i<18;i++){
          const x=(k===3?130:16)+i*2.4;
          r(x,y-(k===3?21:9)-i%4,3,6+i%4,i%3?'#344b3f':'#728054');
        }
      }
      if(side){
        // Raked concrete frame visible from the lane, with a deep dark reveal.
        for(let i=0;i<15;i++){
          r(12+i,y-38+i*1.8,7,12,'#817c70');
          r(13+i,y-40+i*1.8,5,11,sand);
        }
        r(26,y-5,W-26,5,'#847d70');
      }
      if(!m.street)for(let i=0;i<2;i++){
        const x=W*i/2,d=y-(i?9:0);
        rail(x,d-11,W/2);r(x,d-1,W/2,4,white);r(x,d+3,W/2,6,'#79746f');
      }
    }
    if(!side){
      shop();
      r(113,31,76,14,'#162937');r(114,32,74,12,'#f5f2e9');
      r(115,32,24,12,'#843856');
      text('MOC',127,38,21,8,white);text('CANCER CARE',163,38,45,6,'#293950');
      r(17,197,62,13,'#1d325d');r(17,209,62,1,'#c04e56');
      text('TATA AIA',48,203,51,9,'#f4f7ff');
      return;
    }
    // The office directory sits on the lane entrance, beside the Croma
    // frontage. The promenade and basement access share this wall.
    r(0,262,W,58,white);
    for(let i=0;i<3;i++){
      const x=4+i*23;
      r(x,276,20,44,ink);r(x+1,277,18,39,night?'#b38b61':'#495963');
      r(x+2,279,15,2,'#ead5ae');r(x+2,291,3,16,'#8bacb3');
      r(x+9,282,1,34,ink);r(x+8,297,3,8,white);
      r(x+20,262,3,58,'#bbb8af');
      r(x,315,20,2,sand);r(x,317,20,3,steel);
    }
    r(81,292,44,28,'#a4a59d');r(83,294,39,26,'#30343b');
    r(82,296,16,15,steel);r(100,296,19,15,'#576a70');
    shade();text('PRIDE',94,271,35,6,ink);text('GATEWAY',94,278,56,8,'#b53831');
    r(3,263,67,13,'#19282a');r(57,263,13,13,'#ad6f3b');
    text('THE BOARDROOM',30,269.5,51,7,'#ffe4be');text('9F',63,269.5,10,8,white);
    if(night)for(let i=0;i<3;i++)r(6+i*23,279,15,2,'#ffda87');
  }
  function spine(){
    r(0,0,W,H,'#777779');
    if(edge===4){
      for(let i=0;i<6;i++)r(i*17,0,16,273,i===2||i===3?'#738d9f':'#c4c6c5');
      for(let i=0;i<15;i++)r(0,8+i*18,102,.7,'#57576166');
      for(const y of [68,117,121,205]){
        r(34,y,16,9,ink);r(33,y-1,16,4,'#849daf');
      }
      r(103,0,48,H,ink);
      for(let x=106;x<151;x+=2.5)r(x,0,1.35,316,x>130?'#898781':'#c0bdb2');
      r(0,272,103,48,'#393a3b');r(18,280,62,40,ink);
      r(22,282,41,38,'#273638');r(14,276,70,4,'#626665');
      r(103,272,48,6,'#837f73');
    }else{
      for(let x=0;x<W;x+=11)r(x,0,10,H,x%2?'#898887':'#a4a09d');
      for(let y=12;y<H;y+=20)r(0,y,W,.7,'#292f3e59');
      if(W>42)for(let i=0;i<levels;i++){
        const y=31+i*41;
        r(10,y,W-18,23,'#323940');r(10,y,W-18,5,ink);
        for(let x=14;x<W-14;x+=15)r(x,y+6,13,14,'#53616a');
        r(7,y+23,W-14,3,sand);
      }
      r(0,283,W,37,'#3b3c3e');
      for(let i=0;i<W;i+=37)r(i,283,6,37,steel);
    }
    shade();
  }
  if(b.id===pride){
    if(edge===7||edge===6)terraces(edge===6);
    else spine();
  }else if(b.id===annex){
    // Only the dark upper walls and ochre frames are visible over the garden.
    r(0,0,W,H,'#262e33');
    const bays=edge%2?3:6;
    for(let i=0;i<bays;i++){
      const x=i*W/bays;
      for(let j=0;j<3;j++){
        const y=5+45*j;
        r(x+1,y,W/bays-2,37,j===0?'#424c4f':'#333e41');
        r(x+1,y+1,W/bays-2,5,'#1a252c');
        r(x+2,y+15,W/bays-3,2,'#232a2d');
        r(x,y+37,W/bays,2,'#a3703c');
      }
      if(i%2===0)r(x,0,4,H,'#c28742');
    }
    r(W-4,0,4,H,'#a06e39');shade();
  }else if(b.id===galaxy){
    // West glass looks across at the off-white service core and stepped
    // balustrades of Pride Gateway. Break the reflection at the mullions.
    r(0,0,W,H,'#373c45');
    if(edge===3||edge===0){
      for(let i=0;i<14;i++){
        const x=4+i*12.6;
        for(let j=0;j<14;j++){
          const y=3+16*j;
          const l=(i*13+j*11)%5;
          r(x,y,12.3,15.7,['#97aaba','#94a4b6','#91a0b0','#a3b1bc','#869aaa'][l]);
          if(j>=6+Math.abs(6-i)*.65){
            r(x,y,12.3,15.5,i<4||i===9?'#697b8c':'#b6b8b8');
            if(i<4)r(x,y+5,12,6,'#3b4e5c');
            if(i===6||i===11)for(let t=0;t<6;t++)r(x+t*2,y,.9,15.4,'#373b409e');
          }
          if(j%2&&[2,7,11].includes(i))r(x,y,12,9,'#3c445146');
          if(night&&(i+3*j)%13<2)r(x,y,12,15,'#ffd887');
        }
      }
      for(const [x,y] of [[30,163],[91,198],[143,42]]){
        r(x,y,12,10,ink);r(x-1,y-2,14,5,'#455469');r(x-1,y-2,14,1,'#c8d8df');
      }
    }else{
      r(6,4,172,215,'#636773');
      for(let y=19;y<220;y+=32){
        r(21,y,130,15,'#262d37');
        for(let x=22;x<149;x+=13)r(x,y+2,11,13,'#566875');
        for(let x=156;x<178;x+=7)r(x,y-12,2,32,'#858586');
      }
    }
    r(0,227,W,67,ink);r(1,225,182,5,'#4e525d');
    for(let x=6;x<184;x+=16){
      r(x,232,14,26,'#4a5056');r(x,234,2,1,'#ffebc8');
      r(x,267,14,26,'#546065');
    }
    if(edge===3){
      for(let i=0;i<3;i++){
        const x=73+i*17;r(x,237,16,21,['#478da9','#995b36','#604478'][i]);
        r(x+3,240,9,3,'#97cdcf');r(x+1,246,14,1,white);r(x+3,248,10,1,white);
      }
      r(6,257,115,10,'#1687c7');
      for(let i=0;i<12;i++)r(124,266+i*2.25,57,1.6,'#485057');
    }
    shade();
    if(edge===3){
      text('RAICHANDANI',163,224,37,5,white);text('GALAXY',163,229,36,5,white);
      text('fina',19,262,21,7,white);text('फिन मल्टी-स्टेट',73,262,79,8,'#211526');
    }
  }else{
    r(0,0,W,H,'#e6dcc4');r(0,2,W,3,'#b2a492');
    for(let i=0;i<3;i++){
      const y=i*34+11;
      for(let x=13;x<W;x+=46){
        r(x,y,25,21,'#595045');r(x+1,y+2,23,18,'#373338');
        r(x+2,y+3,8,17,'#596166');r(x+13,y+3,9,17,night?'#f5bd83':'#796b5c');
        r(x-2,y-2,29,3,sand);
      }
      if(edge===3||edge===2){
        const x=edge===3?2:76;
        r(x,y-4,58,5,'#78644b');r(x,y+16,58,13,'#c28948');
        r(x,y+16,57,2,'#eab866');r(x,y+29,58,3,'#8e7658');
        r(x,y+11,58,1,ink);
        for(let j=0;j<58;j+=7)r(x+j,y+12,.8,5,ink);
        if(i===1)r(x,y-6,58,3,'#38594d');
      }
    }
    r(0,112,W,27,'#4e463e');for(let i=2;i<W;i+=37)r(i,112,5,27,sand);
    shade();
  }
  return true;
}

// Project the outside edges and undersides separately from the vertical
// wall. The split levels and long return must read from both streets.
export function junctionOverhangs(c,cam,s,queue){
  const {project,distance,near,w,h}=cam;
  const n=s.night>.4;
  function face(col,...points){
    c.fillStyle=col;c.beginPath();
    for(const [u,v] of points)c.lineTo(Math.round(u),Math.round(v));
    c.closePath();c.fill();
  }
  function slab(a,b,z,depth,side,glass){
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
    const p=(t,d,k)=>project(a[0]+dx*t-d*dy/len,a[1]+dy*t+d*dx/len,z+k);
    const l=p(0,0,0),r=p(1,0,0);
    if(l[0]>=r[0]||l[0]>w+80||r[0]<-80||Math.max(l[1],r[1])< -35||Math.min(l[1],r[1])>h+80)return;
    const u=p(0,depth,0),v=p(1,depth,0);
    const d=Math.min(u[2],v[2],l[2],r[2]);
    if(d<Math.max(near,distance*.68)||d>130)return;
    const lip=n?'#828699':side?'#ada798':'#d4cdbd';
    const edge=n?'#51576b':'#968b7a';
    const lower=n?'#38394a':side?'#6b6259':'#81776a';
    const ht=glass?.42:.24;
    queue.push({depth:d-.04,draw:()=>{
      face(lower,l,r,v,u);
      face('#151b2644',l,r,p(1,.42,0),p(0,.42,0));
      if(u[0]>l[0])face(edge,l,u,p(0,depth,ht),p(0,0,ht));
      if(v[0]<r[0])face(edge,v,r,p(1,0,ht),p(1,depth,ht));
      face(lip,u,v,p(1,depth,ht),p(0,depth,ht));
      face(n?'#b1a690':'#eee9d7',p(0,depth,ht-.09),p(1,depth,ht-.09),p(1,depth,ht),p(0,depth,ht));
      const count=Math.round(len/1.29);
      for(let i=0;i<count;i++){
        const x=i/count,y=(i+1)/count;
        if(i%2){
          const mid=(x+y)/2;
          face(n?'#ffe2a3':'#d5c9ad',p(mid-.012,depth*.62,0),p(mid+.012,depth*.62,0),p(mid+.012,depth*.7,0),p(mid-.012,depth*.7,0));
        }
        if(!glass)continue;
        face(i%3?'#80a5b57d':'#8ca5af93',p(x,depth,ht),p(y,depth,ht),p(y,depth,1.46),p(x,depth,1.46));
        face('#36444d93',p(x,depth,ht),p(x+.006,depth,ht),p(x+.006,depth,1.46),p(x,depth,1.46));
      }
      if(glass)face('#324654ac',p(0,depth,1.4),p(1,depth,1.4),p(1,depth,1.49),p(0,depth,1.49));
    }});
  }
  // Croma corner, along the eastern return and the two half-width stacks.
  const corner=[-53.3,48.5],middle=[-63.05,45];
  if(Math.hypot(s.player.x+63,s.player.y-45)<150){
    for(let i=0;i<levels;i++){
      const z=first+i*rise;
      slab([-57.6,60.2],corner,z,1.35,true,true);
      slab(corner,middle,z,i%2?3.1:1.65,false,true);
      slab(middle,[-72.8,41.5],z+1.46,i%2?1.6:3.15,false,true);
    }
  }
  // The Fabindia entrance projects over the forecourt at the end of the grille.
  if(Math.hypot(s.player.x-38,s.player.y-26)<150){
    slab([29.3,39.6],[41.6,42],4.93,1.86,false,false);
    slab([46.1,18.6],[47.2,12.9],3.65,2.45,true,false);
  }
}
