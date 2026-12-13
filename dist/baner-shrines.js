import {drawGreen} from './baner-green.js';

// Measured footprints and named ways come from the local OSM extract. Heights
// below are estimates to the roof slab. Spires stand on it in both projections.
const cave=264286363,bank=-1614,tukai=395965323,savta=359748377,khandoba=1067629667;
const ganesh=359919535,sweets=652021494,datta=1389624154,laxmi=1290673699;
const masjid=1067633190,vihar=359741192;
export const shrineHeights={
  [cave]:6.1,[bank]:5.2,[tukai]:6.4,[savta]:5.9,[khandoba]:5.8,
  [ganesh]:5.5,[sweets]:3.5,[datta]:3.6,[laxmi]:4.2,[masjid]:7.1,[vihar]:6.4,
  359761962:3.5,696610586:5.6,1481183299:4.1,
  // These smaller halls have no surveyed exterior. Keep the mapped shape
  // and use plain colonnades without identifying signs or iconography.
  359568551:4.3,359699011:5.1,359748337:4.2,359911127:4.3,359911161:4.1,
  645313606:4.5,961262726:5.1,1087706876:4.2,1087706877:5.6,1087706878:5.8,1096883898:2.8
};
export const shrineEntrances={
  [cave]:[1610,807.5],[tukai]:[1755,836],[savta]:[1633,586],[khandoba]:[-716,-346],
  [ganesh]:[1119.4,160.1],[sweets]:[1117.3,171],[datta]:[1000,-366],[laxmi]:[938,-810]
};

export function prepareShrines(map){
  const b=map.buildings.find(b=>b.id===cave);
  // The mapped cave spans the stairway. Leave room for the two-metre
  // path and its railings, with the entrance on the right going uphill.
  if(b?.poly.length===4&&b.poly[0][0]===1593&&b.poly[0][1]===807.8){
    const [nw,sw,se,ne]=b.poly;
    b.poly=[nw,sw,[1612.2,818.6],[1609.9,811.5],[1604.8,807.1]];
    b.x=1602.4;b.y=813;
    map.buildings.push({id:bank,x:1625,y:812,kind:'retaining_wall',name:'',
      poly:[[1611.9,806.7],[1615.9,818.4],se,ne]});
    for(const r of map.roads)if(r.id===1395123802||r.id===704776108)r.kind='steps';
  }
  for(const b of map.buildings)if(!b.measured&&shrineHeights[b.id])b.height=shrineHeights[b.id];
}

// The cut line drives both the painted profile and the street picking mask.
function arch(x){return 1-Math.sqrt(Math.max(0,1-x*x));}
function pediment(u){return .205*arch((u-.5)/.34);}
function rock(u){
  const i=Math.floor(u*42);
  return .18+Math.sin(Math.PI*u)*(.056*Math.sin(i*1.238)+.083*Math.cos(i*.384));
}
export function shrineRoofCut(id,i){
  if(id===ganesh)return i===1?pediment:()=>.205;
  if(id===cave||id===bank)return id===cave&&i===3?u=>.18*arch((u-.5)/.47):rock;
  if(id===khandoba)return i===3?u=>u<.53?.065:0:i===1?u=>u>.47?.065:0:i===2?()=>.065:undefined;
}

// Draw to a measured elevation. Snap both ends of each stroke so adjacent
// courses still meet on short return walls or at the lower overview scale.
function elevation(g,w,h,W,H,night){
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  function r(x,y,a,d,col){
    const left=Math.max(0,X(x)),right=Math.min(w,X(x+a));
    const top=Math.max(0,Y(y)),bottom=Math.min(h,Y(y+d));
    if(right<=left||bottom<=top)return;
    g.fillStyle=col;g.fillRect(left,top,right-left,bottom-top);
  }
  function sign(text,x,y,a,d,col){
    g.font='bold '+Math.max(4,Y(d))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;
    g.fillText(text,X(x),Y(y),X(a));
  }
  function arc(x,y,a,d,col){
    for(let i=0;i<a;i++){
      const drop=Math.floor(arch((i+.5)*2/a-1)*Math.min(a*.5,d));
      r(x+i,y+drop,1,d-drop,col);
    }
  }
  function stone(x,y,a,d,palette,unit){
    r(x,y,a,d,palette[0]);
    for(let j=0;j<d;j+=unit){
      for(let i=-(j/unit%2)*unit;i<a;i+=unit*2){
        const u=Math.max(i,0),wide=Math.min(a,i+unit*2)-u,depth=Math.min(unit,d-j);
        const k=(Math.round(u)*19+j*7)%53;
        r(x+u,y+j,wide-.75,depth-.8,palette[1+k%3]);
        r(x+u,y+j,wide-.75,.75,'#fff9c525');
        r(x+u+wide*.15,y+j+depth*.49,wide*(.16+k/130),.9,'#17141d27');
      }
    }
  }
  function steps(x,y,a,d,n){
    for(let i=0;i<n;i++){
      const u=x-i*.8,wide=a+i*1.6;
      r(u,y+i*d/n,wide,d/n,'#81766c');
      r(u,y+i*d/n,wide,d/n*.45,'#c3b9a1');
      r(u,y+(i+1)*d/n-1,wide,1,'#453f3e');
    }
  }
  return {r,arc,stone,steps,sign,W,H,lit:night>.3};
}

function rockFace({r,arc,stone,steps,sign,W,H,lit},gate){
  const cliff=['#333234','#555354','#675c50','#4e4946'];
  stone(0,0,W,H,cliff,11);
  // Broken ledges and moss interrupt the masonry surrounding the passage.
  for(let i=0;i<W*2;i++){
    const x=i*53%W,y=(i*19+Math.floor(i/5)*37)%(H-6),k=i*37%19;
    r(x,y,3+k,2+k*.22,i%3?'#271e293e':'#ccb58836');
    if(i%4===0)r(x+1,y+2,k*.43,2,'#29253752');
  }
  for(let x=0;x<W;x+=3){
    const y=Math.floor(rock(x/W)*H),d=2+x*7%11;
    r(x,y-6,4,d+6,x%2?'#555936':'#66623b');
    r(x,y,4,2,x%2?'#a5aa56':'#939553');r(x,y+1,2,d+5,'#51572e');
    if(x%4===0)r(x+1,y+5,2,d,'#72753b');
  }
  r(0,H-5,W,5,'#28232b87');
  if(!gate)return;
  const lintel=['#473535','#b09678','#c7aa86','#a8866b'];
  const red='#a63d23';
  stone(7,15,80,68,lintel,8);
  r(6,19,82,2,'#624237');
  for(let i=0;i<80;i++){
    const y=Math.round(arch((i-39.5)/40)*15);
    r(i+7,y,1,19-y,'#d4b692');r(i+7,y,1,2,red);
    r(i+7,y+2,1,1,'#fff0b9');r(i+7,y+3,1,1,'#85543c');
  }
  sign('ॐ नमः शिवाय',47,12,51,9,red);
  r(6,18,82,13,'#ceb28f');r(6,18,82,1,'#f4e0b8');
  sign('श्री बाणेश्वर देवस्थान',47,25,76,10,'#852f24');
  r(4,31,86,4,'#764e41');r(4,31,86,1,'#f6d5a2');
  arc(19,35,56,44,red);arc(21,37,52,43,'#efcb91');arc(23,39,48,40,'#241d20');
  arc(27,41,40,35,'#594841');arc(30,44,34,30,'#332d31');
  arc(37,51,20,19,lit?'#855032':'#181821');
  // A chain and brass bell at the head of the low stairs.
  r(47,50,1,7,'#b58c56');r(45,56,5,4,'#bd8331');r(44,59,7,2,'#ffd282');
  r(45,57,1,3,'#ffe9ac');r(47,61,1,2,'#da9944');
  for(const x of [10,74]){
    r(x,35,10,44,'#c9a67c');r(x,35,2,44,'#ebd9af');r(x+7,35,2,44,'#905b49');
    for(const y of [36,40,71,75])r(x-2,y,14,2,'#754d42');
    r(x+2,43,4,26,'#ad8769');r(x+3,44,1,24,'#d6b58b');
  }
  steps(30,68,34,17,6);
  for(const x of [28,65]){
    r(x,61,2,22,'#383136');r(x,61,1,22,'#bfb9ad');
    r(x-1,61,4,1,'#eee7cc');
  }
  if(lit)r(27,36,40,2,'#ffde94');
}

function hillTemple({r,arc,stone,steps,W,H,lit},edge){
  const ivory='#f6f0dd',shade='#b9b6ae',white='#fffbed',ink='#454451';
  const front=edge===6,base=H-16;
  r(0,0,W,H,ivory);
  stone(0,base,W,16,['#484549','#7c746c','#888278','#686664'],5);
  // Recessed arch bays with a second curved frame around each opening.
  const count=front?3:Math.max(2,Math.round(W/43)),step=(W-6)/count;
  for(let i=0;i<count;i++){
    const x=3+i*step,w=Math.floor(step-6),entry=front&&i===1;
    r(x,16,step,base-16,shade);r(x+1,22,step-2,base-22,'#dcd9cc');
    arc(x+3,21,w,base-21,'#9e978d');arc(x+5,23,w-4,base-23,white);
    arc(x+7,25,w-8,base-25,ink);
    arc(x+10,28,w-14,base-28,lit?'#a26d41':'#6b6c70');
    if(entry){
      r(x+10,46,w-14,base-46,lit?'#dda25e':'#302d39');
      r(x+13,50,w-20,base-50,'#633f31');r(x+18,54,w-30,base-54,lit?'#ffbe62':'#1d1d29');
      steps(x+5,base-1,w-4,17,6);
    }else{
      for(let t=12;t<w-2;t+=4)r(x+t,45,1,21,ink);
      r(x+5,65,w-4,base-65,ivory);r(x+4,63,w-2,3,white);r(x+4,66,w-2,2,shade);
    }
    r(x-3,18,7,base-18,white);r(x+2,18,2,base-18,'#9d9a98');
    for(const y of [19,23,base-8,base-4]){
      r(x-4,y,9,3,'#aaa69d');r(x-4,y,9,1,white);
    }
    if(lit)r(x+step/2-3,20,6,1,'#ffd881');
  }
  r(W-5,18,5,base-18,white);
  // White terrace balustrade with alternating short and tall carved posts.
  r(0,0,W,14,shade);
  for(let x=1;x<W;x+=7){
    const high=(x-1)%28===0;
    r(x,high?0:4,4,11,ivory);r(x+4,4,1,10,'#807f80');
    r(x-1,high?1:5,6,2,white);r(x,9,3,1,'#aea89c');
  }
  for(const [y,d,c] of [[2,2,white],[11,2,white],[13,2,shade],[15,2,ivory],[17,2,'#85817d']])r(0,y,W,d,c);
}

function bypassTemple({r,stone,steps,W,H,lit},edge){
  // North wall runs east to west. The low orange mandapa is to the left
  // from the highway, with the dark basalt inner chamber on the right.
  const front=edge===3;
  const split=front?W*.53:W*.47;
  const x=edge===0?W:edge===1?split:0,end=front?split:W;
  stone(0,0,W,H,['#28272b','#48484a','#595656','#46464b'],7);
  const basalt=edge===0?W/2:edge===1?split*.52:split+(W-split)*.53;
  if(edge!==2){
    r(basalt-6,22,12,18,'#29252a');r(basalt-4,23,5,16,lit?'#d29858':'#141822');
    r(basalt-8,21,16,2,'#676564');r(basalt-8,40,16,2,'#7a7467');
  }
  r(0,0,W,7,'#dab057');r(0,0,W,1,'#fff0a6');r(0,5,W,3,'#60473a');
  if(x<end){
    const span=end-x;
    r(x,5,span,51,'#473530');r(x,15,span,35,lit?'#966344':'#67463d');
    r(x+span*.18,17,span*.64,34,lit?'#ad6236':'#312a2e');
    r(x+span*.25,25,span*.5,26,lit?'#d38945':'#584032');
    for(let i=0;i<=3;i++){
      const u=x+2+(span-11)*i/3;
      r(u,12,7,40,'#a64724');r(u,12,2,40,'#f99c4b');r(u+6,12,2,40,'#502524');
      for(const y of [14,18,47])r(u-2,y,11,2,'#dd7835');
    }
    r(x,5,span,8,'#dd7139');r(x,5,span,2,'#ffae56');r(x,13,span,3,'#713424');
    r(x,16,span,3,'#3218206e');r(x+span*.34,18,span*.32,1,lit?'#ffeeb6':'#e59e5f');
  }
  // Brown rail above the painted terrace, with the strip of children's art.
  r(0,50,W,5,'#a46b40');r(0,54,W,2,'#674931');
  for(let i=0;i<W;i+=6)r(i,41,1.4,11,'#613a29');
  r(0,41,W,2,'#67402b');r(0,41,W,1,'#ce864f');
  r(0,56,W,H-56,'#66bade');r(0,57,W,1,'#acf0fe');r(0,59,W,2,'#4394b9');
  r(0,H-10,W,10,'#bbb343');r(0,H-6,W,6,'#859740');r(0,H-2,W,2,'#5b683f');
  if(front){
    for(let i=0;i<5;i++){
      const u=36+i*21,v=H-12-(i%2)*3;
      r(u,v,1,6,'#293748');r(u+4,v,1,6,'#293748');
      r(u-1,v-6,7,7,['#bf5846','#327e9d','#fbbc33'][i%3]);
      r(u,v-11,5,5,'#d7814e');r(u,v-12,5,2,'#3d2a27');
      r(u-3,v-5,2,4,'#cf8450');r(u+6,v-5,2,4,'#cf8450');
    }
    steps(W-29,52,21,H-52,8);
    for(let i=0;i<8;i++){
      const u=9+i*2,y=H-3-i*3.6;
      r(u,y,13,2,'#4f5661');r(u+1,y,12,.8,'#ccd4cb');
      r(u,y-11,2,2,'#49332a');r(u,y-10,.8,10,'#364044');
    }
  }
}

function meshHall({r,arc,steps,sign,W,H,lit},front){
  r(0,0,W,H,'#f6ead3');
  if(front){
    for(let x=0;x<W;x++){
      const y=Math.floor(H*pediment((x+.5)/W));
      r(x,y,1,2,'#ce8b29');r(x,y+2,1,1,'#f8d279');
    }
    sign('श्री गणेशदत्त मंदिर',W/2,13,W*.51,11,'#a73529');
  }
  const ochre='#c78925',gold='#f3c04c';
  r(0,16,W,9,'#9d7c4c');
  for(let x=1;x<W;x+=7){
    r(x,16,2,10,gold);r(x+2,21,3,2,ochre);
    r(x+2,20,1,3,gold);r(x+4,20,1,3,gold);r(x+3,19,1,1,gold);
  }
  r(0,16,W,2,gold);r(0,25,W,4,'#eee6d3');r(0,29,W,3,'#67503e');
  const count=front?4:3,step=(W-4)/count;
  for(let i=0;i<count;i++){
    const x=2+i*step;
    r(x,32,step,38,'#c8beaa');r(x+3,33,step-6,36,'#674125');
    r(x+5,35,step-10,32,lit?'#ab662d':'#323034');
    if(lit)arc(x+step/2-6,41,12,21,'#fed482');
    for(let t=6;t<step-7;t+=3)r(x+t,35,1,32,ochre);
    for(let y=36;y<67;y+=4)r(x+5,y,step-10,.8,'#dea437');
    r(x+step/2-1,34,2,34,gold);r(x+4,48,step-8,2,gold);
    r(x-2,32,4,38,'#fff6df');r(x+2,32,1,38,'#aa9778');
    if(front&&i%3===0){
      r(x+6,41,10,12,'#f1f0dd');r(x+7,42,8,10,'#325799');
      sign('P',x+11,47,6,8,'#ffffff');
    }
  }
  steps(0,69,W,H-69,3);
}

function cornerShop({r,sign,W,H,lit},front){
  r(0,0,W,H,'#aca195');
  if(!front){
    for(let i=10;i<W;i+=26){r(i,10,19,13,'#544e4a');r(i+1,11,16,10,'#62656b');}
    return;
  }
  r(0,1,W,17,'#f8f6eb');r(0,18,W,2,'#564342');r(0,1,W,1,'#dacec3');
  sign('Paradise Sweets',W/2,10,W-10,12,'#932b30');
  r(3,20,W-6,28,lit?'#bc7843':'#362c29');
  r(6,21,W-12,1,'#fff0bb');
  for(let j=0;j<3;j++){
    const y=25+j*7;
    r(8,y+4,W-18,1,'#b3a795');
    for(let i=10;i<W-16;i+=9){
      const k=(i-10)/9+j;
      r(i,y,7,4,['#be6236','#d39a3f','#f7cc75'][k%3]);
      r(i+1,y,5,1,'#ffe4ad7d');
    }
  }
  r(6,34,W-14,10,'#6db4bb6b');r(6,44,W-14,4,'#a5422a');r(0,48,W,1,'#cbb898');
  for(let i=6;i<W-6;i+=27){
    r(i,22,2,25,'#77615a');r(i+1,22,1,25,'#ecddc5');
    for(let j=0;j<12;j++)r(i+3+j,36-j,3,1,'#ffebbf4f');
  }
}

function pinkCanopy({r,arc,steps,W,H,lit},front){
  const pink='#da8792',cream='#ffecd4';
  r(0,0,W,H,'#ba6c78');r(0,0,W,2,'#ffb393');
  r(0,3,W,4,cream);r(0,8,W,2,'#754659');
  r(4,10,W-8,31,'#945761');
  const n=front?1:2;
  for(let i=0;i<n;i++){
    const u=(W-8)*i/n+4,a=Math.floor((W-8)/n);
    arc(u,10,a,31,cream);arc(u+3,12,a-6,29,'#673c4c');
    r(u+8,20,a-16,20,lit?'#b6573c':'#392437');
    r(u+12,22,a-24,15,lit?'#ed9948':'#673339');
    if(front){
      arc(32,17,32,22,lit?'#f4ae64':'#af6852');arc(35,19,26,20,'#5b2c33');
      r(39,25,18,14,lit?'#e39148':'#2d2129');
      r(47,19,1,6,'#e49949');r(45,24,5,3,'#e4ab4b');r(44,27,7,1,'#ffdd78');
      for(const x of [15,64]){
        r(x,27,17,12,'#643948');r(x,27,17,1,'#d3aa87');
        for(let i=2;i<17;i+=4)r(x+i,28,1,11,'#ac8477');
      }
    }
  }
  for(const x of [2,W-10]){
    r(x,10,8,33,pink);r(x+1,11,3,30,cream);r(x+5,11,2,30,'#b45369');
    for(const y of [11,15,37,40])r(x-2,y,12,2,'#f9c0aa');
  }
  r(0,40,W,10,pink);steps(W*.25,39,W*.5,11,5);
}

// Short porches, long screened halls and recessed assemblies share masonry,
// while the mapped widths determine the rhythm of columns and doorways.
function hall({r,arc,stone,steps,W,H,lit},id,edge){
  const long=id===savta,screen=id===masjid,blue=id===vihar;
  const main=long?edge===3:screen?edge===6:blue?edge===2:edge===0;
  const [wall,trim,beam]=long?['#e7c89f','#8e4534','#693a2d']:
    screen?['#d8e0d5','#698b80','#455f61']:blue?['#e8dfce','#5687b6','#374961']:
    id===laxmi?['#eee2bc','#d0953c','#6f4943']:
    id%2?['#e3c6a6','#ab7651','#71493d']:['#ddd3bf','#827566','#5c5352'];
  r(0,0,W,H,wall);
  const base=H-10;
  stone(0,base,W,10,['#413c39','#615854','#796c5c','#837467'],5);
  const bays=Math.max(1,Math.round(W/(long?50:screen?45:39))),step=W/bays;
  if(W>22){
    for(let i=0;i<bays;i++){
      const x=step*i,w=Math.round(step-6),door=main&&i===Math.floor(bays/2);
      const y=long?17:14,d=base-y-(door?0:7);
      if((!main&&i%3===1)||(long&&main&&(i===0||i===bays-1))){
        r(x+4,y+3,w-2,13,beam);
        for(let k=6;k<w;k+=4)r(x+k,y+3,1,13,wall);
        r(x+2,y+16,w+2,2,trim);
        r(x+2,y+18,w+2,2,'#281e2537');
        r(x+5,base-5,w-5,5,'#7464543b');
        continue;
      }
      r(x+2,y,w+2,d,trim);
      if(long||screen||id===laxmi){
        arc(x+3,y+2,w,d-2,wall);arc(x+5,y+4,w-4,d-4,'#473639');
      }else r(x+4,y+2,w-2,d-2,'#464145');
      r(x+7,y+10,w-8,d-10,lit?'#a67e4c':'#2e2a30');
      if(!door&&long){
        r(x+6,y+16,w-6,d-16,lit?'#865137':'#483636');
        r(x+9,y+19,w-12,d-19,lit?'#c88749':'#30292c');
        for(let k=8;k<w;k+=5)r(x+k,y+d-12,1,12,trim);
        r(x+4,y+d-13,w,2,'#a76b45');r(x+3,y+d,w,6,beam);
      }else if(!door){
        for(let t=9;t<w-3;t+=4)r(x+t,y+10,1,d-10,screen?'#82a29a':trim);
        r(x+3,y+d*.67,w,2,beam);r(x+1,y+d,w+4,2,'#f3e1ba');
      }else{
        r(x+8,y+12,w-10,d-12,beam);
        r(x+11,y+14,w-16,d-14,lit?'#ebb474':'#211f24');
        steps(x+4,base,w-2,10,4);
      }
      r(x,y-3,4,base-y+3,wall);r(x+3,y-2,1,base-y+2,beam);
      for(const v of [y-1,y+3,base-7,base-3])r(x-1,v,6,2,trim);
    }
  }
  r(0,1,W,2,trim);r(0,4,W,3,'#fff2d8');r(0,7,W,3,beam);
  r(0,10,W,4,'#2a1e2639');
  if(long){
    for(let x=1;x<W;x+=6){r(x,10,3,4,trim);r(x+1,10,1,2,'#e7b878');}
    r(0,14,W,2,'#704d3c');
    if(main){
      const centre=(Math.floor(bays/2)+.5)*step;
      r(centre-step*.67,8,step*1.34,9,beam);
      r(centre-step*.63,9,step*1.26,5,trim);
      r(centre-step*.6,10,step*1.2,1,'#f4c070');
      r(centre-step*.52,17,step*1.04,4,'#421f2a5c');
    }
  }
}

// Keep the small orange pools of interior light after applying night shade.
function lamps({W,r},id,edge){
  function lamp(x,y,w){
    r(x-w/2-5,y-2,w+10,12,'#f5892e22');r(x-w/2-2,y-1,w+4,6,'#ffbf503d');
    r(x-w/2,y,w,1.5,'#ffcf78');r(x-w/3,y,w*.67,1,'#fff4bd');
  }
  if(id===ganesh&&edge===1)for(let x=23;x<W;x+=47)lamp(x,36,13);
  if(id===sweets&&edge===2)lamp(W/2,21,W-21);
  if(id===datta&&edge===3)lamp(W/2,26,7);
  if(id===savta&&edge===3)lamp(W/2,29,15);
  if(id===cave&&edge===3)lamp(W/2,60,6);
  if(id===khandoba&&edge===3)lamp(W*.26,19,21);
  if(id===tukai&&edge===6)for(let i=0;i<3;i++)lamp(W*(i+.5)/3,34,8);
}

export function shrineFacade(g,w,h,m,b,front){
  const id=b.id;
  if(!shrineHeights[id])return false;
  // The overview sees only the southern and eastern walls.
  const east=id===cave||id===bank||id===sweets||id===khandoba?2:id===savta?3:id===tukai?5:id===datta?3:1;
  const south=id===cave||id===bank||id===sweets||id===khandoba?1:id===savta||id===tukai?2:id===datta?2:0;
  const edge=m.edge??(front?south:east);
  const H=Math.round(shrineHeights[id]*14),night=m.night||0;
  const width=Math.max(2,Math.round(w*H/h));
  // A few displays use fixed coordinates so their inscriptions do not drift.
  const W=id===cave&&edge===3?94:id===ganesh?187:id===sweets?123:id===khandoba?166:id===datta?96:width;
  const panel=elevation(g,w,h,W,H,night);
  if(id===cave||id===bank)rockFace(panel,id===cave&&edge===3);
  else if(id===tukai)hillTemple(panel,edge);
  else if(id===khandoba)bypassTemple(panel,edge);
  else if(id===ganesh)meshHall(panel,edge===1);
  else if(id===sweets)cornerShop(panel,edge===2);
  else if(id===datta)pinkCanopy(panel,edge===3);
  else hall(panel,id,edge);
  for(let i=0;i<W;i+=7){
    const seed=(i*29+Math.abs(id))%37;
    panel.r(i,H-seed*.27,4+seed%7,seed*.27,'#47332721');
    panel.r(i,9+seed,1,2+seed*.31,'#33273114');
  }
  if(m.shadow)panel.r(0,0,W,H,'#17213621');
  if(night)panel.r(0,0,W,H,night>.7?'#0e183778':'#4a2a3330');
  if(panel.lit)lamps(panel,id,edge);
  return true;
}

// Each tower has a single world centre. Drawing a spire on every façade
// would make it split into two towers when viewed diagonally from a corner.
// x, y, base z, radius, height, finish, pennant height
const towers={
  [tukai]:[[1753,858,6.4,3.65,8.1,'lime',2.35],[1743.7,858,6.4,1.52,2.5,'lime'],[1762.1,858,6.4,1.52,2.5,'lime']],
  [khandoba]:[[-720,-337.2,5.8,2.38,5.3,'gold',1.55],[-713.9,-337.1,5.42,1.25,1.8,'onion',1.65]],
  [datta]:[[996,-367.5,3.6,1.77,4.7,'rose',1.2]],
  [ganesh]:[[1117.4,160.1,5.3,0,0,'flag',1.9]]
};
function face(g,colour,points){
  g.fillStyle=colour;g.beginPath();
  for(const [x,y] of points)g.lineTo(Math.round(x),Math.round(y));
  g.closePath();g.fill();
}
const tones={
  lime:['#fffdf2','#f0e9d5','#d9d5cd','#afafb1','#939399'],
  gold:['#fff39a','#fdd766','#e99b32','#bb6727','#8e4526'],
  rose:['#ffd9bd','#faa490','#d97582','#a14a69','#75425d'],
  teal:['#83e3d0','#56bdb6','#3b8f97','#416576','#344253'],
  plum:['#f6cbe5','#e4acd8','#ad75ac','#8a6491','#593b6a']
};
const lampTones={
  lime:['#e0d3b8','#c2b6a1','#9a9897','#676d89','#454864'],
  gold:['#ffd984','#edb059','#a76b38','#7b462b','#462b32'],
  rose:['#e3ac91','#c27f7f','#a45364','#733c5c','#512a4f'],
  teal:['#6eb3ad','#4b8f99','#357286','#404d6f','#35304c'],
  plum:['#d7a5c6','#c18eb9','#905c90','#774c7c','#462e52']
};
function tower(g,point,[x,y,z,radius,h,kind,flag],night){
  const at=(i,r,d,n)=>{
    const angle=(.5-i)*2*Math.PI/n;
    return point(x+Math.cos(angle)*r*radius,y+Math.sin(angle)*r*radius,z+d*h);
  };
  const colours=night>.5?lampTones:tones;
  let rim=0;
  // Narrow ribs and the octagonal courses share one sequence of planes.
  function course(d,a,v,b,style,flutes=0){
    const n=flutes||8,palette=colours[style];
    const low=[],high=[];
    for(let i=0;i<n;i++){
      low.push(at(i,a,d,n));high.push(at(i,b,v,n));
    }
    // Draw undersides only where a course projects past the one below.
    // A filled disc at the joint of two tapering rings would cut the ribs.
    if(a>rim)face(g,palette[3],low);
    face(g,palette[1],high);
    rim=b;
    for(let i=0;i<n;i++){
      const j=(i+1)%n,l=low[i],r=low[j],p=high[i],q=high[j];
      if(l[0]+p[0]>=r[0]+q[0])continue;
      const delta=Math.cos(i*2*Math.PI/n+.6);
      const index=Math.round((delta+1)*1.5)+(flutes?i%2:0);
      const colour=kind==='rose'&&flutes&&i%2===0?colours.gold[index]:palette[index];
      face(g,colour,[l,r,q,p]);
      if(!flutes&&r[0]-l[0]>6&&l[1]-p[1]>4){
        const mid=(u,f)=>[0,1].map(k=>(l[k]*(1-u)+r[k]*u)*(1-f)+(p[k]*(1-u)+q[k]*u)*f);
        face(g,palette[Math.min(4,index+1)],[mid(.16,0),mid(.16,.51),mid(.5,.85),mid(.84,.51),mid(.84,0)]);
        face(g,palette[4],[mid(.3,.04),mid(.3,.44),mid(.5,.66),mid(.7,.44),mid(.7,.04)]);
        face(g,palette[0],[mid(.06,0),mid(.12,0),mid(.12,.88),mid(.06,.88)]);
      }
    }
  }
  if(kind==='lime'){
    for(let i=0;i<4;i++){
      const d=.18*i,a=1-i*.175;
      course(d,a-.07,d+.12,a-.13,'lime');
      course(d+.12,a-.04,d+.15,a,'lime',16);
      course(d+.15,a,d+.18,a-.06,'lime');
    }
    course(.72,.27,.81,.35,'lime',16);
    course(.81,.35,.91,.14,'lime',16);
    course(.91,.16,.96,.18,'gold',16);course(.96,.18,1,.04,'gold');
  }else if(kind==='onion'){
    course(0,.88,.07,.92,'gold');course(.07,.58,.27,.8,'gold',16);
    course(.27,.8,.48,.65,'gold',16);course(.48,.65,.7,.2,'gold',16);
    course(.7,.28,.77,.28,'gold');course(.77,.19,1,.04,'gold');
  }else if(kind!=='flag'){
    const pink=kind==='rose';
    course(0,1,.11,.95,pink?'plum':'gold');
    course(.11,.98,.17,.98,pink?'rose':'gold',16);
    course(.17,.85,.24,.89,pink?'teal':'gold');
    course(.24,.76,.44,.72,kind,24);
    course(.44,.72,.78,.27,kind,24);
    course(.78,.34,.82,.35,'gold',16);
    course(.82,.28,.92,.16,kind,16);
    course(.92,.23,.95,.23,'gold');course(.95,.14,1,.05,'gold');
  }
  if(flag){
    const p=(u,d)=>point(x+u*flag*.75,y-u*flag*.3,z+h+flag*d);
    const [a,b]=p(0,0),[,top]=p(0,1);
    g.fillStyle='#733822';g.fillRect(Math.round(a),Math.round(top),1,Math.max(1,Math.round(b-top)));
    face(g,kind==='onion'?'#bc3329':'#ed6f25',[p(0,.98),p(.37,.89),p(1,.92),p(.34,.62),p(0,.53)]);
    face(g,'#ad3627',[p(0,.62),p(.37,.69),p(1,.92),p(.34,.6),p(0,.52)]);
  }
}

export function shrineTowers(g,cam,s,queue){
  const {near,far,project,w,h}=cam;
  for(const cluster of Object.values(towers))for(const shape of cluster){
    const [x,y,z,r]=shape,[u,v,d]=project(x,y,z);
    if(d<near+r||d>far||v< -10||v>h+350)continue;
    const pad=cam.focal*(r+2)/d;
    if(u< -pad||u>w+pad)continue;
    queue.push({depth:d,draw:()=>tower(g,project,shape,s.night)});
  }
}

// The overhead camera sees the stepped plinths and the worn terraces.
export function shrineRoof(g,v,b,night,point){
  if(!shrineHeights[b.id])return false;
  const rock=b.id===cave||b.id===bank;
  const colour=rock?'#696759':b.id===tukai?'#e6e2ce':b.id===khandoba?'#c77643':'#bcb299';
  const xs=v.map(p=>p[0]),ys=v.map(p=>p[1]);
  const l=Math.floor(Math.min(...xs)),t=Math.floor(Math.min(...ys));
  const w=Math.ceil(Math.max(...xs))-l,h=Math.ceil(Math.max(...ys))-t;
  g.save();
  face(g,colour,v);
  g.clip();
  if(rock){
    for(let i=0;i<w*h/24;i++){
      const x=l+i*713%w,y=t+Math.floor(i*119.73)%h;
      g.fillStyle=['#484738','#59584a','#61703d','#838048','#878167'][i%5];
      g.fillRect(x,y,5+i%13,4);g.fillStyle='#2629376b';g.fillRect(x+1,y+3,6+i%7,2);
      g.fillStyle='#fff4ac30';g.fillRect(x+2,y,3+i%5,1);
    }
  }else{
    if(b.id===khandoba)face(g,'#d2a650',[[-727,-348],[-717,-348],[-717,-328],[-727,-328]]
      .map(([x,y])=>point(x,y,b.height)));
    g.beginPath();
    for(let x=l-h*2;x<l+w+h*2;x+=13){
      g.moveTo(x,t);g.lineTo(x-2*h,t+h);g.moveTo(x,t);g.lineTo(x+2*h,t+h);
    }
    g.strokeStyle='#533e341f';g.lineWidth=1;g.stroke();
    for(const [x,y,z,r] of towers[b.id]||[]){
      if(!r)continue;
      const plinth=([a,d])=>point(x+a*r,y+d*r,z);
      face(g,'#211b2b49',[[-1,-1],[1.4,-1],[1.8,1.2],[-1,1.2]].map(plinth));
      face(g,b.id===tukai?'#faf3de':'#f3c275',[[-1,-1],[1,-1],[1,1],[-1,1]].map(plinth));
    }
  }
  g.beginPath();
  for(const [x,y] of v)g.lineTo(x,y);
  g.closePath();g.strokeStyle=rock?'#57573a':'#5644389e';g.lineWidth=5;g.stroke();
  g.strokeStyle=rock?'#737747':'#fff1c9';g.lineWidth=2;g.stroke();
  if(night)face(g,night>.7?'#1e28487d':'#52363833',v);
  g.restore();
  for(const shape of towers[b.id]||[])tower(g,point,shape,night);
  return true;
}

// Keep generated trees out of the entrances. Actual foliage is offset from
// the stair landings, leaving a clear view into the hill and the road gates.
export const shrineVerge=(x,y)=>
  x> -722&&x< -711&&y> -354&&y< -343||
  x>1116&&x<1131&&y>155&&y<175||
  x>1744&&x<1762&&y>829&&y<840;

export function shrineLife(g,p,s,add,visible,sprite){
  if(!visible(1680,830,560))return;
  function plant(x,y,id,size,kind='bush'){
    if(!visible(x,y,100))return;
    if(kind!=='bush'){
      add.treeShade?.(x,y,size*1.3);
      if(add.vehicle&&s.player&&p(x,y)[2]<p(s.player.x,s.player.y)[2]-2)return;
    }
    sprite(x,y,()=>{g.scale(size,size);drawGreen(g,id,kind,s.night);},110);
  }
  // A white-and-red painted trunk by the gateway, and dry grass on the
  // terrace side of the path. Keep the ridge itself open to the skyline.
  plant(1601,805.4,10,1.22,'tree');plant(1621,803.9,16,1.35,'tree');
  plant(1595,805.5,5,1.4,'tree');plant(1615.5,803.8,15,.87,'sparse');
  for(const [x,y,i,k] of [[1603,804.5,12,.94],[1604,805.5,13,.86],[1617.6,804.5,4,1.12],
    [1620.8,804.7,8,.87],[1628,803.5,2,1.47],[1742,841,6,.76],[1741,848,12,.8],
    [1745.5,850,17,.5],[1765,842,2,.82],[1767,847,8,.76],[1754,868,18,.85]])plant(x,y,i,k);
  add.light?.(1609,807.5,3.7,'#ffaf61',.43);
  add.light?.(1753,837.7,4.2,'#ffd281',.45);

  // Follow the actual slope of way 1395123802 in plan. Each span has its
  // own depth so a handrail can pass behind a pedestrian on the next step.
  const centre=y=>1614.6+(y-820.3)*12.2/35.8;
  const post=(y,d,z)=>p(centre(y)+d,y,z);
  const steel=s.night>.5?'#848293':'#c6c5bc',shadow='#393e45';
  function line(points,colour,width=1){
    g.strokeStyle=colour;g.lineWidth=width;g.beginPath();
    for(const [x,y] of points)g.lineTo(Math.round(x)+.5,Math.round(y)+.5);
    g.stroke();
  }
  for(let i=0;i<15;i++)for(const d of [-1.25,1.25]){
    const y=795+i*1.55,x=centre(y)+d;
    if(!visible(x,y,38)||d<0&&i>=6&&i<11)continue;
    add(x,y,()=>{
      line([post(y,d,0),post(y,d,.88),post(y+1.55,d,.88)],shadow,2);
      line([post(y,d,.93),post(y+1.55,d,.93)],steel);
      line([post(y,d,.48),post(y+1.55,d,.48)],steel);
    },true);
  }
  for(const y of [812.5,815.2,817.9]){
    if(!visible(centre(y),y,62))continue;
    add(centre(y),y,()=>{
      const arch=[post(y,-1.52,0)];
      for(let i=0;i<=12;i++){
        const a=i*Math.PI/12,d=-1.52*Math.cos(a),z=1.85+1.1*Math.sin(a);
        arch.push(post(y,d,z));
        if(i%2===0&&y<817)line([post(y,d,z),post(y+2.7,d,z)],shadow);
        if(i===0||i===12)continue;
        line([post(y,d,z),post(y,d+.17,z+.09),post(y,d-.14,z-.11*(i%4))],
          s.night>.5?'#354336':i%2?'#5d713e':'#79894b',2);
      }
      arch.push(post(y,1.52,0));line(arch,shadow);
    },true);
  }
}
