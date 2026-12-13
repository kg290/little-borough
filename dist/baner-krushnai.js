// Facing one another across Baner Road. The overhead view only sees the
// Krushnai signs. Jagannath's entrance is on the north edge, behind the roof.
export function krushnaiFacade(g,w,h,m,b,front){
  if(b.id===-611||b.id===359567616)return ganraj(g,w,h,m,b,front);
  const krushnai=b.id===359567485;
  if(!krushnai&&b.id!==359786387)return false;
  const main=m.edge===undefined?krushnai&&front:m.edge===(krushnai?0:2);
  const side=m.edge===undefined?!front:m.edge%2===1;
  const W=krushnai?144:160,H=krushnai?64:84,night=m.night||0,lit=night>.35;
  const ivory='#e5ddc7',wall='#c7bda9',white='#fffbea',olive='#837b4f',rust='#965438';
  const ink='#212129',green='#233935',metal='#716957',oak='#69402d',gold='#ffcd57';
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  function r(x,y,a,d,color){
    const u=X(x),v=Y(y),width=X(x+a)-u,height=Y(y+d)-v;
    if(width<=0||height<=0)return;
    g.fillStyle=color;g.fillRect(u,v,width,height);
  }
  function name(word,x,y,a,size,color=white,style='bold'){
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.font=style+' '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.fillText(word,X(x),Y(y),X(a));
  }
  function glint(x,y,d){
    for(let i=0;i<d;i++){
      const u=x+Math.floor((d-i)*.4);
      r(u,y+i,2,1,'#c9eded27');r(u+3,y+i,.7,1,'#c9f2f23d');
    }
  }
  function panes(x,y,a,d,light=false){
    r(x,y,a,d,green);r(x+1,y+1,a-2,d-2,light?'#ebb574':'#405751');
    r(x+1,y+1,a-2,d*.32,light?'#fff2b0':'#61776c');r(x,y+1,a,.7,'#191e2387');
    if(a>=10&&!light)glint(x+1,y+1,d-2);
    for(let u=x+2;u<x+a-1;u+=3)r(u,y,.8,d,green);
    r(x,y+d*.55,a,1,green);r(x-1,y+d,a+2,1,'#827563');
    r(x,y+d+1,a+1,1,'#41312536');
  }
  function door(x,y,a,d){
    r(x,y,a,d,'#3c2925');r(x+1,y+.7,a-2,d-.7,oak);
    r(x+2,y+2,a-4,d*.45,'#864c30');r(x+2,y+d*.65,a-4,d*.25,'#593125');
    r(x+a-2,y+d*.54,1,1.5,'#d1b574');
  }
  function rail(x,y,a,d){
    for(let u=x;u<x+a;u+=2.5)r(u,y,.7,d,'#534f49');
    r(x,y,a,1,'#37383b');r(x,y+1,a,.6,'#b0a88b');r(x,y+d-1,a,1,metal);
  }
  function wire(x,y,a,sag){
    for(let i=0;i<a;i++){
      const f=i/a;
      r(x+i,y+Math.round(4*sag*f*(1-f)),1,.7,'#211b1aa3');
    }
  }
  function shutter(x,y,a,d,light,dark){
    r(x,y,a,d,dark);
    for(let j=1;j<d;j+=2)r(x+1,y+j,a-2,1.5,light);
    r(x,y,a,2,'#191b2182');r(x,y+d-1,a,1,'#283436');
  }
  function returnWall(){
    const count=side?3:5,levels=krushnai?2:3,dx=W/count,dy=H/levels;
    r(0,0,W,H,wall);
    for(let j=0;j<levels;j++){
      const y=j*dy;
      r(0,y,W,2,ivory);r(0,y+2,W,4,'#4539374d');
      for(let i=0;i<count;i++){
        const x=dx*i;
        r(x,y,1.6,dy,'#b1a68f');r(x+1,y,1,dy,'#cfbfa7');
        if(!j||i%2||!side)panes(x+dx*.26,y+9,dx*.5,10,lit&&(i+j)%4===1);
        else if(j===levels-1)door(x+dx*.34,H-17,dx*.32,17);
        r(x+dx*.19,y+8,dx*.64,1.4,ivory);
        if((i+j)%3===2){
          r(x+dx*.45,y+19,9,5,'#7d7265');r(x+dx*.45,y+19,8,4,'#ddd5c1');
          r(x+dx*.45+1,y+20,3,2,'#686965');
        }
      }
    }
    r(0,H-2,W,2,'#746657');r(0,0,W,H,'#33344133');
  }

  function krushnaiUpper(){
    r(0,3,W,29,ivory);r(0,3,W,2,olive);r(0,5,W,1,white);
    for(const x of [0,96]){
      r(x+3,7,42,22,'#938571');r(x+4,8,40,19,'#c9bda6');
      const doorX=x===0?7:124,windowX=x===0?20:101;
      door(doorX,10,12,18);panes(windowX,11,22,11,lit&&x===0);
      r(x+4,8,40,4,'#5b4d3b5b');
      rail(x+3,21,42,8);
      // Overhanging row of clay tiles with a darker scalloped lip.
      for(let j=0;j<43;j+=2){
        r(x+2+j,6,2,3,rust);r(x+2+j,6,.85,2,'#d99b67');r(x+2+j,8,1,1,'#643824');
      }
      r(x+2,9,44,1,'#563823');r(x+2,28,44,1,white);
    }
    r(47,6,50,23,'#c1b18f');r(50,13,44,16,'#5a5350');
    // The accordion shutters meet in the middle underneath the arch.
    for(let i=0;i<14;i++){
      const u=51+i*3;
      r(u,14,2,14,'#b8ac96');r(u,15,1,12,'#e4d4b9');
      for(let v=0;v<12;v++)r(u+(v%4===2?1:0),15+v,.7,1,'#675c50');
    }
    for(const x of [47,71,95])r(x,13,2,16,olive);
    for(let x=46;x<98;x++){
      const top=Math.min(3,Math.floor(5*((x-72)/26)**2));
      r(x,top,1,14-top,olive);r(x,top+1,1,11-top,ivory);r(x,top+1,1,1,white);
    }
    r(0,29,W,3,olive);r(0,29,W,1,white);r(0,31,W,1,'#654e38');
    wire(0,16,47,3);wire(93,19,51,3);
  }
  function krushnaiShops(){
    r(0,32,W,32,ink);
    for(let x=0;x<W;x+=24){
      r(x+1,43,22,20,x%48?'#3d302d':'#484039');
      r(x+1,62,22,1,'#ada394');r(x+1,63,22,1,'#6a625b');
      r(x,43,1,19,'#968770');
    }
    // Sugarcane press, stalks and half shutter. Its name was unreadable.
    shutter(1,43,22,8,'#2f805c','#265941');
    for(let i=0;i<4;i++){
      r(2+i*2,51,1,8,i%2?'#869750':'#b1b059');r(2+i*2,54,1,1,'#61592d');
    }
    r(3,58,18,4,'#782738');r(3,57,18,1,'#b5b394');
    r(12,53,7,4,'#367560');r(11,52,9,1,'#d5cfad');r(14,54,3,2,'#a6bf83');
    // Phone boxes and narrow glass display counter.
    for(let j=0;j<3;j++){
      for(let i=0;i<5;i++){
        const x=26+i*2.5,y=46+j*3.5;
        r(x,y,2,3,[ivory,'#bf6538','#5d99ba','#77967b'][(i+3*j)%4]);r(x,y+1,1,1,ink);
      }
      r(26,49+j*3.5,13,.6,'#a7a38d');
    }
    r(26,56,14,6,'#768482');r(26,56,14,1,white);r(27,58,11,1,'#c5d8cc');glint(27,56,6);
    panes(39,45,7,16);
    // Iced cakes in two rows behind the lit window.
    r(50,45,12,5,'#715041');r(51,46,10,3,'#b77f51');
    for(const x of [52,55,58])r(x,46,2,2,'#f9c687');
    r(50,51,16,10,'#365057');r(50,51,16,1,'#bcbdaa');
    for(const y of [52,56])for(const x of [51,56,61]){
      r(x,y+1,4,2,x===56?'#834636':'#ecc89a');r(x,y+1,4,1,white);r(x+1,y,2,1,'#b53233');
    }
    r(50,55,16,1,'#a4b9b9');r(50,59,16,2,'#b28155');r(67,46,2,15,'#727976');glint(53,52,7);
    // Optician's racks and the pale closed watch-shop shutter.
    r(74,46,20,15,'#688386');
    for(let i=0;i<4;i++){
      r(74,49+i*3,20,1,'#b5b7a8');
      for(const x of [75,80,90]){r(x,48+i*3,1,1,ink);r(x+2,48+i*3,1,1,ink);}
    }
    glint(75,46,15);r(84,45,5,16,'#2d4249');r(88,52,1,4,white);
    shutter(97,43,22,19,'#beceae','#92a48c');
    r(99,46,1,14,'#73816b61');r(106,58,4,1,metal);r(107,59,2,2,oak);
    // Agastya's deep entrance, lit food display and timber half gate.
    r(121,43,22,19,'#261d1d');r(122,46,10,4,'#854732');r(122,47,10,1,'#ce9b4e');
    r(123,53,9,2,'#a38b73');r(124,52,3,1,'#cb7f32');r(127,53,3,1,'#e4bf6d');
    for(const x of [121,136])for(let i=0;i<4;i++){
      r(x+i*2,55,1.6,7,oak);r(x+i*2,55,.7,6,'#c68453');r(x+i*2,54,1,1,'#b7743f');
    }
    for(const y of [56,60]){r(121,y,8,.8,rust);r(136,y,7,.8,rust);}
    r(0,32,24,11,'#782338');r(24,32,24,11,ivory);
    r(48,32,24,6,gold);r(48,38,24,5,white);r(72,32,24,11,'#c82b2e');
    r(96,32,24,11,'#101315');r(120,32,24,11,'#981926');
    for(const x of [3,6,9]){
      r(x,34,2,7,'#92ac4b');r(x,36,2,.7,'#dee481');r(x,39,2,.7,'#dee481');
    }
    r(13,35,6,6,'#fff5c9');r(14,37,4,3,'#c8cd57');r(17,33,1,4,'#80ac77');
    r(49,39,4,3,'#b14935');r(50,38,2,1,'#d66a52');r(49,40,4,1,'#f3c68d');
    r(74,34,8,1,'#fff5d9');r(75,35,2,1,white);r(79,35,2,1,white);
  }
  function jagannathUpper(){
    // East wing. Three small vent windows over the exposed brick balcony.
    r(0,0,W,53,wall);
    r(0,0,44,23,'#d4c9b2');r(0,0,44,2,ivory);r(0,2,44,2,'#4131224f');
    for(let i=0;i<3;i++){
      const x=5+i*13;
      r(x-1,8,9,9,'#efe7d2');r(x,9,7,7,'#1c2124');
      r(x+1,10,5,5,'#444741');r(x,12,7,1,ink);r(x+3,10,1,6,ink);
      r(x-2,16,11,1,metal);
    }
    r(0,21,44,30,'#84412b');
    for(let j=0;j<13;j++)for(let x=j%2?1:3;x<41;x+=5){
      r(x,23+j*2,4,1.5,['#ac593a','#9c4f34','#c77150','#b46341'][(x+3*j)%4]);
    }
    r(0,20,44,1.5,ivory);r(0,21,44,2.5,'#472d277d');
    r(5,26,34,19,'#462f26');r(6,28,32,17,'#95634a');
    panes(8,29,16,11,lit);door(26,29,10,16);
    rail(4,39,36,7);r(4,45,36,1,'#d7a581');
    r(0,50,44,3,metal);r(0,50,44,1,ivory);
    // Narrow central stairwell with small vertical openings.
    r(44,0,12,53,'#afa18c');r(44,0,1,53,ivory);r(55,0,1,53,'#837764');
    for(const y of [8,31]){
      for(const u of [47,49,51])r(u,y,1.3,13,'#474139');
      r(46,y-1,8,1,'#716551');r(46,y+13,8,1.3,ivory);
    }
    // West gallery. Recessed doors, broad eaves and sun blinds with folds.
    r(56,0,104,53,'#554e42');
    for(let i=0;i<4;i++){
      const x=56+i*26;
      r(x,2,26,22,ivory);r(x,3,26,4,'#51443867');
      r(x,7,26,3,'#54453329');r(x,2,1.4,21,'#b5a794');
      door(x+3,8,8,15);panes(x+14,9,9,9,lit&&i===2);
      r(x+1,25,24,24,'#2a302e');panes(x+5,31,14,13);
      r(x,26,26,23,'#1c2125ac');r(x,27,1.5,24,wall);
      const drop=[13,16,12,15][i];
      r(x,26,26,drop,'#205348');
      for(let j=1;j<25;j+=4){
        r(x+j,26,1,drop,'#2b6553');r(x+j+2,26,1,drop,'#193e35');
      }
      r(x,26,26,3,'#14191f4d');r(x,26+drop-1,26,1,'#699076');
      r(x+24,26+drop,1,20-drop,'#aa9875');
    }
    r(56,0,104,2,ivory);r(56,2,104,2,'#554a39');r(56,4,104,2,'#83755d');
    rail(56,18,104,6);r(56,23,104,3,'#71614f');r(56,23,104,1.7,'#e6d6bb');
    rail(56,41,104,10);r(56,51,104,2,'#baa989');
    r(83,44,50,8,'#514636');r(84,45,48,6,'#eadabc');
    wire(0,10,44,7);wire(44,11,116,6);wire(44,12,116,7);wire(57,26,103,5);
  }
  function jagannathShops(){
    r(0,53,W,31,ink);
    for(const [x,a] of [[0,44],[56,26],[82,26],[108,26],[134,26]]){
      r(x,64,a,19,'#403736');r(x,64,1,19,wall);r(x+1,64,1,19,'#776454');
      r(x,82,a,1,'#c9baa4');r(x,83,a,1,'#76675a');
    }
    // Electric showroom with ceiling fans above stacked appliance boxes.
    r(2,64,40,17,'#536572');
    for(let i=0;i<3;i++){
      const x=9+i*13;
      r(x,65,1,4,ivory);r(x-5,67,5,1.5,wall);r(x+1,68,5,1.5,white);r(x-1,68,3,2,'#e0b165');
      r(x-5,71,11,10,'#273946');
      for(let j=0;j<2;j++)for(let k=0;k<2;k++){
        const u=x-4+j*5,v=72+k*4.5;
        r(u,v,4,4,j===k?'#acc6d5':'#c6935f');r(u,v,4,1,'#496791');r(u+1,v+2,2,1,ivory);
      }
    }
    r(2,76,27,5,'#406c96');r(2,75,27,1.5,'#b7cfde');r(42,64,2,18,metal);
    // Staircase leading back into shadow between the two wings.
    r(44,53,12,30,'#292421');r(44,53,2,30,wall);r(54,53,2,30,wall);
    for(let i=0;i<9;i++){
      r(46,66+i*2,8,1,i<4?'#766856':'#c4af96');
      r(46,67+i*2,8,.8,i<4?'#473c30':'#786955');
    }
    // Cable coils & fittings, salon mirrors and swivel chairs.
    for(let i=0;i<3;i++){
      const x=60+i*7;
      const cable=['#dd8755','#8da168','#8198ab'][i];
      r(x+1,68,3,6,cable);r(x,69,5,4,cable);r(x+1,70,3,2,ink);
      r(x,71,1,2,'#dce1d7');r(x+2,68,1,1,white);
      r(x,75,5,6,'#cfad68');r(x,76,5,1,'#a34430');
    }
    for(const x of [85,97]){
      r(x,66,9,11,'#dbc497');r(x+1,67,7,9,'#788786');glint(x+1,67,7);
      r(x+1,73,7,5,'#271f1f');r(x+2,74,5,2,'#754539');r(x+4,78,1,3,ivory);r(x+2,80,5,1,wall);
    }
    // Shirts on hangers. Use an icon for the unreadable clothing sign.
    r(110,66,23,1,'#c0b49a');
    for(let i=0;i<4;i++){
      const x=111+i*5.5;
      const color=['#c0483d','#f9d683','#769897','#d98a56'][i];
      r(x+2,67,1,2,ivory);r(x,69,5,3,color);r(x+1,69,3,i%2?9:7,color);
      r(x+2,69,1,1,ink);r(x+1,72,1,4,'#06122647');
    }
    r(111,78,10,3,oak);r(111,78,10,1,ivory);
    // Xerox and copy counter.
    r(137,67,11,7,'#151f2b');r(138,68,9,5,'#8298a2');r(141,74,3,2,wall);
    r(136,76,14,5,'#9e693e');r(136,76,14,1,'#d8ad63');
    r(150,72,9,9,'#bdb9ab');r(150,73,9,1,ink);r(152,70,5,2,ivory);r(151,77,7,2,metal);
    r(0,53,44,11,'#1859ab');r(56,53,26,11,'#f3c43e');
    r(82,53,26,11,white);r(108,53,26,11,'#ecdbb7');r(134,53,26,11,'#ffcb39');
    r(119,54,3,.8,'#ac3233');r(122,55,1,1.5,'#ac3233');r(121,56,1,1,'#ac3233');
    for(let i=0;i<4;i++){
      r(120-i*2,57+i,2,1,'#ac3233');r(122+i*2,57+i,2,1,'#ac3233');
    }
    r(114,61,16,1,'#ac3233');
  }

  if(!main)returnWall();
  else if(krushnai){krushnaiUpper();krushnaiShops();}
  else{jagannathUpper();jagannathShops();}
  if(!main){
    if(night)r(0,0,W,H,'rgba(12,21,42,'+night*.64+')');
    return true;
  }
  const y=krushnai?43:64;
  // Sun-bleached coping and short rain streaks below the plaster trim.
  for(let x=1;x<W-1;x+=3){
    const d=1+(x*7)%5;
    r(x,y-14,1,d*.6,'#704d2f28');
    r(x,y-11,1+(x%2),.7,'#fff4d826');
    r(x,H-2,1.3,1,'#34231853');
  }
  if(night){
    const dusk='rgba(12,21,42,'+night*.48+')';
    r(0,0,W,y-11,dusk);r(0,y,W,H-y,dusk);
    r(0,y-11,W,11,'rgba(12,21,42,'+night*.17+')');
    if(!krushnai)r(44,y-11,12,11,'rgba(12,21,42,'+night*.38+')');
  }
  const bays=krushnai?[[0,24],[24,24],[48,24],[72,24],[120,24]]:[[0,44],[56,26],[82,26],[108,26],[134,26]];
  for(const [x,a] of bays){
    r(x,y,a,2,'#1417217d');r(x+1,y+2,1,16,'#1417216d');
    r(x+1,y-11,a-2,.6,'#fff4dc3e');r(x+a-1,y-11,1,11,'#37192c26');
    if(lit){
      const light=(krushnai?x===72||x===24:x===0||x===82)?'#d0f4ff':'#ffbc63';
      for(let u=x+6;u<x+a;u+=11){
        r(u-5,y+2,10,14,light+'24');r(u-4,y+2,8,8,light+'21');r(u-3,y+2,6,4,light+'45');
        r(u-2,y+1,4,1,'#fff1b5');
      }
    }
  }
  if(krushnai){
    name('कृष्णाई',72,7,34,7,'#55291e');
    name('MARUTI MOBILE',36,37.5,22,6.5,'#ae2521');
    name('Bake Time',60,35,22,5.9,'#b0181b','italic bold');
    name('CAKE SHOP',62.5,40.5,17,4,'#932224');
    name('ईश्वरी ऑप्टिकल',84,39,22,6);
    name('TITAN',108,35.5,20,6);name('ROYAL TIME',108,40.5,20,4,gold);
    name('AGASTYA',132,35,21,5.5);name('पावभाजी मिसळपाव',132,40,22,5.5,gold);
  }else{
    name('|| जगन्नाथ कृपा सदन ||',108,48,46,5,'#662c21');
    name('Crompton',22,56.5,41,6.5,white,'italic bold');
    name('SHARMAN ENTERPRISES',22,62,42,4);
    name('Finolex',69,58.5,24,7,'#bd2e28','italic bold');
    name('Cut & Beard',95,58.5,23,6,ink,'italic bold');
    name('VISHAL XEROX',147,58.5,24,6,'#652327');
  }
  return true;
}

// The two low dining rooms next to Crompton share a fascia and checkerboard
// threshold. Bottle Story faces them from the opposite side street.
function ganraj(g,w,h,m,b,front){
  const shop=b.id===359567616,lit=m.night>.35;
  const main=m.edge===undefined?shop&&front:m.edge===0;
  const W=shop?72:168,H=shop?118:74;
  const X=x=>Math.round(w*x/W),Y=y=>Math.round(h*y/H);
  function r(x,y,a,d,ink){
    g.fillStyle=ink;g.fillRect(X(x),Y(y),X(x+a)-X(x),Y(y+d)-Y(y));
  }
  function text(s,x,y,width,size,ink){
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+Math.max(4,Y(size))+'px "Nirmala UI",Arial,sans-serif';
    g.fillText(s,X(x),Y(y),X(width));
  }
  const white=lit?'#fff4be':'#f3e8ce',blue=lit?'#404f9b':'#243d82';
  const plaster=lit?'#84766e':'#bcb5aa',ink='#28252a';
  r(0,0,W,H,plaster);r(0,0,W,2,ink);r(0,H-3,W,3,'#72645d');
  if(shop){
    r(0,2,W,76,lit?'#908578':'#e4d9c8');
    for(let x=0;x<W;x+=9)r(x,4,.6,67,'#65544844');
    for(let y=4;y<77;y+=8)r(0,y,W,.6,'#654d3d36');
    r(0,0,W,9,'#496a5c');r(0,1,W,5,'#648d7c');
    for(let x=4;x<W;x+=13)r(x,0,1,9,ink);
    for(const x of [10,42])for(const y of [17,47]){
      r(x,y,20,22,'#967569');r(x+2,y+1,16,18,ink);
      r(x+3,y+2,14,11,lit?'#e2ae6b':'#564944');
      for(let i=0;i<6;i++)r(x+1,y+13+i,19,.45,i%2?'#47353b':'#b3876b');
    }
    r(0,79,W,36,'#938d7e');
    for(let y=81;y<115;y+=2)r(0,y,W,.75,'#686460');
    if(main){
      r(1,40,70,15,'#323331');r(3,42,28,11,'#2c5031');
      text('OAKSMITH',19,48,29,6,white);text('BOTTLE STORY',53,48,33,5,'#e09745');
      r(5,88,62,27,'#302728');r(6,90,60,21,lit?'#bb8550':'#4c4541');
      for(let y=94;y<112;y+=5)for(let x=9;x<65;x+=3){
        r(x,y-2,1.6,3,(x+y)%2?'#a77836':'#596341');r(x,y-3,.75,1,'#e0b757');
        r(x,y+1,3,1,ink);
      }
      r(0,73,W,14,'#4b453b');text('BOTTLE STORY',36,80,64,8,white);
    }
    return true;
  }
  for(let x=0;x<W;x+=21)r(x,2,.6,69,'#564b453d');
  r(0,2,W,1,'#815d4a');r(0,3,W,2,'#42342c5e');
  if(!main)return true;
  for(const [x,color] of [[6,'#493a37'],[91,'#998770']]){
    r(x-1,30,73,41,ink);r(x,32,71,34,lit?'#614534':'#25272a');
    r(x,68,71,2,'#514b49');r(x,70,71,1,'#ad9b87');
    if(x>80){
      for(const u of [91,149]){
        r(u,51,13,15,'#405649');r(u,57,13,2,'#96a082');
        for(let k=0;k<12;k+=3)r(u+k,51,.5,15,'#6e7c59');
      }
      r(116,53,14,14,'#c9b591');
      for(let i=0;i<4;i++){
        r(117+i%2*6,54+Math.floor(i/2)*6,5,5,i%3?'#864527':'#55663c');
        r(118+i%2*6,55+Math.floor(i/2)*6,3,3,i%3?'#e5932a':'#b1b669');
      }
    }else{
      r(12,51,59,13,'#413937');r(22,55,38,7,'#242422');r(18,61,46,1,'#796552');
    }
    const bottom=lit?36:x>80?54:50;
    r(x,31,71,bottom-31,color);
    for(let j=31;j<bottom;j+=2)r(x,j,71,.88,'#271e226e');
    r(x,bottom,71,1,ink);
  }
  r(0,28,W,2,'#463f3b');r(10,6,64,21,'#dca23a');
  for(const [s,x,y,a,size,col] of [
    ['कोल्हापुरी',28,15,33,9,'#822529'],['खानावळ',58,15,27,8,'#12634f'],
    ['परमहंस',109,12,43,12,'#a2252c'],['प्युअर व्हेज',147,13,34,9,'#187356']
  ]){
    text(s,x+.55,y+1,a,size,'#43352b');text(s,x,y,a,size,col);
  }
  for(const [s,x,d] of [['पंजाबी',25,16],['चायनिज',43,17],['बिर्याणी',61,16],['स्पे. दालबाटी चुरमा',109,37],['राजस्थानी थाली',148,38]]){
    r(x-d/2,21,d,6,blue);text(s,x,24,d-2,4.6,white);
  }
  r(161,5,5,5,white);r(162,6,3,3,'#2c722f');
  for(const x of [6,73,91,158])r(x,4,2,.9,white);
  return true;
}
