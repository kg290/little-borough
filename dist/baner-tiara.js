// North-facing shops along Baner Road. East is on the left when looking
// across the carriageway. The overhead view sees the backs and east returns.
export function tiaraFacade(g,w,h,m,b,front){
  const tiara=b.id===359719372,craft=b.id===1124059143,unity=b.id===359719140;
  if(!tiara&&!craft&&!unity&&b.id!==359719368)return false;
  const main=m.edge===(craft?3:tiara||unity?2:1);
  const side=m.edge===undefined?!front:m.edge%2===(tiara||unity?1:0);
  const W=tiara?85:craft?110:unity?102:129,H=tiara?114:craft?23:unity?147:133;
  const night=m.night||0,lit=night>.35;
  const ink='#111c28',black='#0c141c',ivory='#e8dfcd',white='#fff9ea',gold=lit?'#ffdf89':'#e2ac56';
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  function r(x,y,a,d,color){
    const u=Math.max(0,X(x)),v=Math.max(0,Y(y)),l=Math.min(w,X(x+a)),t=Math.min(h,Y(y+d));
    if(u>=l||v>=t)return;
    g.fillStyle=color;g.fillRect(u,v,l-u,t-v);
  }
  function text(word,x,y,span,size,color=white,style='bold'){
    g.font=style+' '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.fillText(word,X(x),Y(y),X(span));
  }
  function shade(){
    if(!main)r(0,0,W,H,'#2430472e');
    if(night)r(0,0,W,H,'rgba(9,18,42,'+night*(main?.47:.64)+')');
    if(!main||!lit||craft)return;
    // Individual pools of downlight beneath each fascia, cooler at the pharmacies.
    const y=tiara?87:unity?120:112;
    for(let u=3;u<W-2;u+=8){
      const light=!tiara&&!unity&&u<85?'#d7ffff':'#ffca80';
      r(u-3,y+2,8,13,light+'1e');r(u-2,y+2,6,7,light+'28');
      r(u-1,y+2,4,3,light+'42');r(u,y+1,2,1,white);
    }
  }
  // Glazing in a continuous plane. The reflected skyline crosses mullions.
  function glass(x,y,a,d,cols,rows){
    const pitch=a/cols,floor=d/rows;
    const blue=unity?['#2863a4','#1e5193','#17487e','#215986']:['#436778','#396170','#315869','#36596b'];
    r(x,y,a,d,black);
    for(let i=0;i<cols;i++){
      const u=x+i*pitch;
      for(let j=0;j<rows;j++){
        const v=y+j*floor,t=(i*37+j*17+13)%31;
        const lamp=lit&&(t<4||t===21)&&j>0;
        r(u+.7,v+.7,pitch-.8,floor-1,lamp?'#ffc784':blue[t%4]);
        r(u+1,v+1,pitch-1.4,1,lamp?'#ffedba':'#b7deed30');
        if(lamp||t%3===0)r(u+1.6,v+floor*.33,pitch-3,.6,lamp?'#fff4c6':'#a1cad03d');
        if(j&&t%2)r(u+1,v+floor*.63,pitch-1.5,floor*.32,'#0e1a2c75');
        r(u+1,v+2,.6,floor-3,'#e3f7ff2c');
        if(!lit&&j<rows*.44)r(u+.7,v+.7,pitch-.8,floor-1,j?'#8db2c415':'#abcddd26');
      }
      const height=d*(.17+((i*17+5)%9)*.034);
      r(u+.7,y+d-height,pitch-.9,height,'#060f1c51');
      r(u+.7,y+d-height,pitch-.9,1,'#07172858');
      for(let j=2;j<height-2;j+=4)r(u+2,y+d-j,pitch-3,.6,'#92b0bd24');
    }
    for(let j=0;j<d;j++){
      const u=x+Math.round(.25*a+j*.31);
      if(u+7>x+a)break;
      r(u,y+j,5,1,'#c0eeff15');r(u+6,y+j,1,1,'#e4fcff24');
    }
    r(x,y,a,1.5,'#0c172aa0');r(x,y+d-1,a,1,black);
  }
  function shop(x,y,a,d,fill){
    r(x,y,a,d,ink);r(x+1,y+1,a-2,d-3,fill);
    r(x+1,y+1,a-2,2,lit?'#ffd68f':'#bfa889');
    for(let u=x+3;u<x+a-2;u+=6)r(u,y+1,2,1,white);
    r(x+1,y+d-2,a-2,1,'#9d9390');
  }
  function door(x,y,a,d){
    r(x,y,a,d,ink);r(x+1,y+1,a-2,d-2,'#21303a');
    r(x+1,y+1,a-2,d*.45,lit?'#705239':'#455867');
    r(x+1,y+1,1,d-3,'#a2b8bf');r(x+a/2,y,1,d,black);
    for(const u of [x+a/2-1,x+a/2+1])r(u,y+d*.45,.7,d*.26,'#ecdebb');
    r(x,y+d-1,a,1,'#6d7073');
  }
  function clothes(x,y,a,d){
    shop(x,y,a,d,lit?'#b38356':'#79726b');
    for(let i=0;i<3;i++){
      const u=x+2+i*(a-3)/3,shirt=['#425e83','#db7557','#eadbbb'][i];
      for(let j=0;j<4;j++)r(u+1+j*1.5,y+4,1,d*.4,['#43424a','#8f5543','#676a65','#d5be9d'][j]);
      const v=y+d-17;
      r(u+2,v,2,3,ivory);r(u,v+3,6,3,shirt);r(u+1,v+6,4,4,shirt);
      r(u+1,v+10,4,3,ink);r(u+1,v+13,1,2,ink);r(u+4,v+13,1,2,ink);
      r(u,v+15,6,1,'#d3cabb');r(u,v,1,14,'#b9e4ed47');
    }
    r(x+1,y+d-3,a-2,1,'#b09470');
  }
  function medicine(x,y,a,d){
    shop(x,y,a,d,lit?'#cfc28d':'#6b8a8a');
    const boxes=['#e9f2dc','#b8d7d2','#9bb7cb','#f2e1cf','#81a0a1','#db896d'];
    for(let i=0;i<3;i++){
      const v=y+4+i*4;
      for(let j=2;j<a-2;j+=2){
        r(x+j,v,1.8,3,boxes[(i+j*7)%boxes.length]);
        r(x+j,v+1,1.3,.6,boxes[(j+i*5+3)%boxes.length]);
      }
      r(x+1,v+3,a-2,1,'#3b6665');
    }
    r(x+2,y+d-7,a-4,5,'#ede6ce');r(x+2,y+d-6,a-4,2,'#298782');
    door(x+a/2-5,y+3,10,d-4);
  }
  function restaurant(x,a,kfc){
    const y=87,d=27;
    shop(x,y,a,d,'#503b32');
    r(x+2,91,a-4,5,black);
    for(let u=x+3;u<x+a-7;u+=8){
      r(u,92,7,3,u%2?'#d89642':'#bc4935');r(u,92,5,1,'#eed4ae');
      r(u+1,99,5,1,'#b67b55');r(u+2,100,3,5,'#563226');
    }
    for(const u of [x+3,x+a-12]){
      r(u,97,9,12,'#86272a');r(u+1,98,7,10,'#d43931');
      r(u+1,99,6,1,'#fff0cf');r(u+2,106,5,1,'#ffbb45');
      if(kfc){
        r(u+2,102,5,3,white);
        for(let k=0;k<5;k+=2)r(u+2+k,101,1,3,'#edaf46');
      }else{
        r(u+2,102,5,2,'#e59534');r(u+3,101,3,4,'#f2bf55');
        r(u+4,102,1,1,'#b43924');r(u+3,103,1,1,'#b43924');
      }
      r(u-1,90,1,21,ink);
    }
    door(x+a/2-6,90,12,23);
    r(x,112,a,1,'#b74236');
  }
  function tiaraFront(){
    r(0,0,W,H,ink);glass(7,10,71,64,8,8);
    for(const y of [31,52,72]){
      r(7,y,71,2,'#132634');r(7,y,71,.6,'#71848c');
    }
    for(const x of [0,75]){
      r(x,0,10,75,'#74232b');r(x+1,0,7,75,'#b23338');r(x+1,0,1,75,'#d75b45');
      for(let j=4;j<74;j+=5)r(x+1,j,7,.5,'#932c31');
      r(x+8,0,1,75,'#592522');
    }
    r(0,73,W,2,'#272426');r(0,75,44,12,'#17191d');r(44,75,41,12,'#ce2b2c');
    restaurant(0,44,false);restaurant(44,41,true);
    shade();
    r(10,0,65,10,lit?'#25304d':'#b4d2e2');
    r(10,31,65,8,'#fffdfa');
    for(const x of [11,43]){
      r(x,32,6,6,'#ce2336');r(x+1.5,33.5,3,3,white);r(x+2,34,2,2,'#184083');
      text('HDFC Life',x+18.5,35,23,6,'#11367a');
    }
    r(0,74.5,W,.5,'#b99780');
    text('पिझ्झा हट',10,81,17,5);text('Pizza Hut',31,81,22,7,white,'italic bold');
    text('केएफसी',55,81,16,5);text('KFC',73,81,18,8,white,'italic bold');
    for(const x of [44,46,82,84])r(x,75,.7,12,white);
    if(lit)for(const x of [3,32,47,73]){
      r(x+1,98,7,10,'#ff752939');r(x+1,99,6,1,'#ffdf9f');
    }
  }
  function airawat(){
    r(0,0,W,H,'#180f10');r(0,0,W,10,'#a47a50');r(0,0,W,.8,'#cd9e71');
    for(let i=0;i<W;i+=6){
      r(i,1,.6,7,'#643c2850');r(i+1,1,2,7,'#c4996230');
    }
    for(const start of [1,66]){
      r(start,10,43,12,'#4b2d1f');
      for(let i=0;i<5;i++){
        const x=start+i*8.5;
        r(x,10,8,11,'#241813');r(x,10,8,.6,'#b28451');
        r(x+1,11,1,10,'#906339');r(x+7,11,.6,10,'#c49059');
        if(i%2){
          r(x+4,11,.6,3,'#cc9158');r(x+3,13,3,1,'#e29845');
          r(x+2,14,5,2,lit?'#fff2ad':'#e1a35b');r(x+4,16,1,4,'#b28550');
          r(x+3,20,3,1,gold);
        }else if(i===(start===1?0:2)){
          // Brass urn on a carved plinth.
          r(x+3,11,3,1,gold);r(x+3.5,12,2,2,'#b76e2f');
          r(x+2.5,14,4,4,'#cb8535');r(x+2,15,5,2,'#af6027');
          r(x+3,14,1,3,'#ffe9a8');r(x+3,18,3,1,gold);
          r(x+2,19,5,1,'#925332');r(x+1.5,20,6,1,'#59301e');
        }else{
          r(x+2,12,5,4,'#9a5a32');r(x+3,13,3,2,'#65351e');
          r(x+4,13,1,2,'#e9bd73');r(x+1,16,7,1,'#c4925e');
          r(x+3,17,2,1,gold);r(x+2,18,4,2,'#b4783e');r(x+3,19,2,1,'#ecc67c');
        }
      }
      r(start,21,43,1,'#855435');r(start,22,43,1,'#aa8158');
    }
    for(const x of [44,63]){
      r(x,9,3,14,'#6f3821');r(x+1,10,1,13,'#c68648');
      for(const y of [10,12,20,21.5])r(x-.5,y,4,.6,'#eab678');
    }
    r(47,10,16,2,'#482719');r(51,12,8,1,'#855d3c');
    r(48,22,14,1,'#625241');shade();
    text('ऐरावत हॅन्डीक्राफ्ट',55,3,68,5);text('AIRAWAT HANDICRAFT',55,7.5,80,5);
    if(lit)for(const start of [1,66]){
      r(start,10,43,11,'#ffa43827');
      for(const x of [start+10.5,start+27.5]){
        r(x-1,13,7,5,'#ffc7674d');r(x,14,5,2,'#fff1ae');
      }
    }
  }
  function unityFront(){
    r(0,0,W,H,'#dcd6c8');
    r(0,0,W,3,'#eee7d7');r(0,3,W,15,'#e8dfca');r(0,18,W,2,'#a69887');
    for(const x of [0,89])for(const y of [5,9,13])r(x,y,13,1,'#dc7663');
    for(const y of [22,50,78]){
      glass(19,y,81,23,9,3);
      r(18,y+23,84,4,'#e7e1d1');r(18,y+26,84,1,'#7f807c');
      r(19,y+27,81,2,'#303438');
      for(let u=20;u<100;u+=11)r(u,y+23,.5,3,'#b7afa6');
    }
    glass(0,20,10,87,2,13);
    r(9,20,10,87,'#aaa79d');r(10,20,8,87,'#f3ebd6');r(18,20,1,87,'#857e77');
    r(19,20,2,87,'#212c3677');
    r(0,105,W,4,'#a19c8d');r(0,106,W,2,ivory);
    clothes(0,120,27,27);door(26,120,7,27);
    shop(33,120,35,27,'#302229');
    for(const u of [35,59]){
      r(u,125,7,12,'#b99267');r(u+1,126,5,10,'#312329');
      for(let j=0;j<4;j++)r(u+1+j%3,127+2*j,3,1,'#bf976a');
      r(u+1,138,5,3,'#795440');
    }
    door(44,121,13,26);
    shop(68,120,34,27,'#5b4836');
    for(const u of [70,78,94]){
      r(u+2,123,1,4,black);r(u+1,126,3,1,'#c07945');r(u,127,5,1,gold);
      r(u,134,6,2,'#ae6e41');r(u+2,136,2,6,'#251a1c');
      r(u+5,123,1,21,'#25323c');
    }
    door(85,122,8,25);
    shade();
    if(lit)r(13,3,76,15,'#ffe4b790');
    const shadow=g.shadowColor,offset=g.shadowOffsetY;
    g.shadowColor='#77634a99';g.shadowOffsetY=Y(1);
    text('STATS',31,10,29,9,black,'italic bold');
    text('SPORTS LOUNGE',67,10,41,6,black);
    g.shadowOffsetY=offset;g.shadowColor=shadow;
    let y=24;
    for(const ch of 'UNITY COMMERCIAL'){
      if(ch!==' ')text(ch,14,y,6,5,ink);
      y+=5.1;
    }
    r(27,29,66,10,'#ede3cd');
    r(28,31,6,6,'#128679');r(30,32,2,4,'#e7efdb');
    text('HR REMEDY INDIA',63,34,53,7,'#44291e');
    r(37,38,51,.6,'#a74943');
    r(24,54,72,14,'#fff8f4');r(55,54,41,14,'#d31669');
    text('0 to 9',39,61,25,9,'#761b3b','italic bold');
    text('Women’s Care &',75,58,38,5);text('Fertility Center',75,63,38,5);
    r(23,83,74,11,'#dfdfda');r(48,83,49,11,'#437979');
    text('StrongBones',35,89,22,5,'#345069');
    text('THE GASTRO CLINIC',72,89,45,6);
    r(0,108,33,12,white);text('Simply Awesome',16,113,30,5,'#30384a','italic bold');
    text('MISS-N-MR',16,117,19,3,'#932c4d');
    r(33,108,35,16,'#09090b');
    text('TATTOOS',50,112,31,7);text('1960',50,117.5,16,6);
    for(const u of [45,50,55])for(let j=-2;j<=2;j++){
      const n=2-Math.abs(j);
      r(u-.5*n,121.5+j*.5,n+.5,.5,white);
    }
    r(68,108,34,12,'#123b5b');
    for(let i=0;i<6;i++)r(69+i,114-Math.min(i,5-i),1,2+Math.min(i,5-i),'#ff9145');
    for(let i=0;i<32;i++)r(69+i,117+(i%4<2?.6:0),1,.7,'#9fd8dd');
    text('Goan Canteen',88,113,24,5);
    if(lit)for(const x of [70,78,94])r(x,127,5,1,'#ffe2a4');
  }
  function shreeFront(){
    r(0,0,W,H,'#44494d');r(2,2,125,99,'#1a222c');
    r(4,4,121,95,'#0e151e');
    for(let i=0;i<12;i++){
      const u=4+10*i;
      r(u,4,9.5,95,i%3?'#151f29':'#131c26');
      r(u,4,9.5,50+(5*i)%13,'#aacad411');
      if(lit&&i%3===1)r(u+1,25+(i*13)%50,8,1,'#eeb5769a');
    }
    for(let j=0;j<12;j++)r(4,9+j*8,121,.7,'#0c141d5e');
    r(3,2,123,14,'#484e54');r(3,2,123,1,'#a09e98');
    r(0,0,W,1,'#8c9392');r(1,1,1,99,'#838482');r(126,1,1,99,'#67696b');
    r(0,98,W,3,'#50504d');r(0,98,W,1,'#808079');
    medicine(0,112,42,21);medicine(42,112,43,21);
    clothes(85,112,33,21);door(118,112,11,21);
    shade();
    for(let i=0;i<9;i++){
      const n=Math.min(i,8-i);
      r(10-n,5+i,2*n+1,1,'#67c6f7');r(10,5+i,n+1,1,'#1576bf');
    }
    text('SANGRIYA',34,7,34,7);text('DEVELOPERS',34,13,32,5);
    for(const y of [33,57]){
      r(6,y,117,5,'#c8ccc9');r(6,y+1,117,3,'#e6e6d9');
      for(let i=0;i<6;i++){
        const x=7+i*20;
        r(x,y+1,1.5,3,'#869191');
        if(!i&&y===33)continue;
        r(x+2,y+1,7+i%3,.7,'#72878e');r(x+2,y+3,4+i%4,.6,'#898f92');
      }
    }
    text('DENTAL INN',17,35.5,16,4,'#385565');
    r(67,77,55,11,'#114777');r(67,86,55,2,'#bf323d');
    text('डॉ बत्रा',81,82,22,6);text("Dr Batra's",108,82,26,7);
    r(0,101,42,11,white);text('श्री सागर',22,106,22,7,'#be2729');
    for(const x of [2,33]){
      r(x,105,7,2,'#148351');r(x+2.5,102.5,2,7,'#148351');
    }
    r(42,101,43,11,'#067677');r(42,111,43,1,'#e4ac46');
    text('Apollo',54,106,19,7);text('PHARMACY',74,107,18,4);
    r(85,101,44,11,black);
    text('JOCKEY',99,106,23,7);text('Inner Casuals',119,107,16,4);
    if(lit)r(0,112,85,19,'#fbfff026');
  }
  function returnWall(){
    if(craft){
      r(0,0,W,H,'#544435');r(0,0,W,3,'#886844');
      for(let i=0;i<W;i+=4){
        r(i,4,2,18,'#725b46');r(i,4,.7,18,'#9d8260');r(i+2,5,1,17,'#40352d');
        r(i,1,2,1,'#a98859');
      }
      for(const y of [3,13,21]){
        r(0,y,W,1,'#392f28');r(0,y+.8,W,.7,'#867869');
      }
      r(3,3,2,20,'#69513b');shade();return;
    }
    const capital=!tiara&&!unity;
    const count=side?(tiara?8:2):4,rows=tiara?3:4;
    const dx=W/count,dy=(H-31)/rows;
    r(0,0,W,H,capital?'#e9e9e3':'#e4dac6');
    r(0,0,W,2,'#969591');r(0,2,W,3,'#f7f1e2');
    for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
      const x=i*dx+dx*.21,y=8+j*dy,a=dx*.56,d=dy*.57;
      r(x+dx*.07,y+2,a,d,'#b7b0a4');
      r(x,y,a,d,capital?'#39404b':'#817c70');
      r(x,y,a,1,capital?'#545b63':'#aaa497');
      const on=lit&&(i+2*j)%4===0;
      r(x+1,y+2,a-2,d-3,on?'#edbf75':'#354452');
      r(x+1,y+2,a-2,d*.29,on?'#f9dc9b':'#516778');
      r(x+a/2,y+1,.8,d-1,ink);
      r(x+1,y+d-2,a-1,1,'#c9c1b4');
      if(!capital&&(i+2*j)%3!==1){
        r(x,y+d,dx*.46,4,'#a29c91');r(x,y+d,dx*.43,3,ivory);
        r(x+.4,y+d+.5,dx*.2,2,'#626666');
        r(x+dx*.26,y+d+1,dx*.13,.6,'#6e7172');
      }
    }
    r(0,H-25,W,25,'#918b83');r(0,H-25,W,2,ink);
    for(let i=0;i<4;i++){
      const x=i*W/4;
      r(x+1,H-22,W/4-2,22,'#313845');
      for(let j=2;j<22;j+=3)r(x+1,H-j,W/4-2,1,'#52626a');
    }
    // The red corner trims wrap the street edge, including the east return seen overhead.
    if(!capital&&side)r(m.edge===3?0:W-2,0,2,H-29,unity?'#be5238':'#912d29');
    shade();
  }
  if(!main)returnWall();
  else if(tiara)tiaraFront();
  else if(craft)airawat();
  else if(unity)unityFront();
  else shreeFront();
  return true;
}
