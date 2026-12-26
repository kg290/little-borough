// The narrow north-side shops between Davangiri and Icon Tower. Dimensions
// follow each street-facing wall at the street renderer's seven pixels/metre.
export function indoreFacade(g,w,h,m,b,front){
  const market=b.id===1462856903,clinic=b.id===1462856904,food=b.id===1482855408;
  if(!market&&!clinic&&!food&&b.id!==359924624)return false;
  const main=m.edge===undefined?front:m.edge===0;
  const W=main?(market?63:clinic?105:food?75:54):w,H=market?45:clinic?76:food?89:105;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  const night=m.night||0,lit=night>.35;
  const black='#18202a',cream='#f0e1c1',white='#fff9ec',steel='#78848a',lemon='#ffcf4a';
  function r(x,y,a,d,ink){
    const u=X(x),v=Y(y),right=X(x+a),bottom=Y(y+d);
    if(u>=right||v>=bottom)return;
    g.fillStyle=ink;g.fillRect(u,v,right-u,bottom-v);
  }
  function name(word,x,y,a,size,ink,style='bold'){
    g.font=style+' '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
    g.fillText(word,X(x),Y(y),X(a));
  }
  function shade(){
    if(!main)r(0,0,W,H,'#19243b30');
    if(night)r(0,0,W,H,'rgba(14,24,48,'+night*.59+')');
  }
  function brick(x,y,a,d){
    r(x,y,a,d,'#a38a74');
    const clay=['#a15c41','#8f5642','#ba7452','#a76a4f','#885442'];
    for(let j=0;j<d;j+=3)for(let k=0;k<a;k+=6){
      const u=k+(j%2?2:0);
      if(u<a)r(x+u,y+j,Math.min(5,a-u),Math.min(2,d-j),clay[(k+j*3)%5]);
    }
  }
  function window(x,y,a,d,on){
    r(x,y,a,d,black);
    r(x+1,y+2,a-2,d-3,on?'#dba361':'#465364');
    r(x+2,y+2,a-4,2,on?'#fff0ac':'#6d8190');
    for(let i=2;i<a-1;i+=3)r(x+i,y+2,1,d-3,'#101820');
    for(let i=5;i<d;i+=5)r(x,y+i,a,1,'#151c25');
    r(x,y+d-1,a,1,'#a69481');
  }
  function shelves(x,y,a,rows,pharmacy=false){
    const packs=pharmacy?['#c7e9e0','#eff2d5','#9fcbd4','#e2e9e7','#fae4cf']:
      ['#de5b3e','#e0b53c','#98ae65','#cfdbd7','#c56936','#d38f52'];
    for(let j=0;j<rows;j++){
      const v=y+j*6;
      r(x,v,a,6,pharmacy?'#406b70':'#48352a');
      for(let k=1;k<a-1;k+=3){
        const i=(j*7+k*11+x)%17,s=i%3;
        r(x+k,v+s,2,5-s,packs[i%packs.length]);
        r(x+k,v+s+1,2,1,pharmacy?'#488b9d':'#fff0bfab');
      }
      r(x,v+5,a,1,pharmacy?'#d4ebed':'#ab9374');
    }
  }
  function smallMarket(){
    brick(0,0,W,H);
    r(0,0,63,8,'#23527b');
    for(let x=1;x<63;x+=3){r(x,0,1,7,'#557f9f');r(x+1,0,1,7,'#183450');}
    r(0,7,63,2,'#252938');
    r(4,18,54,27,'#2d2724');shelves(6,23,19,3);shelves(37,22,19,3);
    // Hanging sachet strips, counter tins and an enamelled front panel.
    for(const x of [8,12,48,51])for(let y=21;y<34;y+=4){
      r(x,y,2,3,x%3?'#df9d29':'#c44929');r(x,y+1,2,1,cream);
    }
    r(9,36,36,8,'#c9c6b6');r(10,37,34,5,'#e8e5d7');
    for(const x of [16,24,32])r(x,37,1,6,'#aea697');
    r(8,35,38,2,white);r(8,36,38,1,'#ab9583');
    for(const x of [17,21,26,30,35]){
      r(x,31,3,4,'#ba8549');r(x,31,1,3,'#f3d7a0');r(x,30,3,1,'#ce4728');
    }
    // An uneven canvas valance sags between its bamboo supports.
    for(const x of [3,57])r(x,17,1,28,'#b39261');
    for(let x=1;x<61;x++){
      const sag=Math.round(4*Math.sin((x-1)*Math.PI/60));
      r(x,19,1,3+sag,'#11191579');
      r(x,17,1,4+sag,x%5?'#154837':'#285c42');
      r(x,20+sag,1,1,'#55805b');
    }
    shade();
    r(2,8,58,10,'#f5e2cd');r(3,9,56,8,lit?'#ce312d':'#b01f22');
    name('ज्योती मिनी मार्केट',31,14,51,8,white);
    if(lit){
      r(6,24,50,18,'#ffd27836');r(20,24,21,1,'#fff8be');
      for(const x of [17,21,26,30,35])r(x,31,1,3,'#fcd589');
      r(8,35,38,1,'#fceac7');
    }
  }
  function medicalShops(){
    r(0,0,105,76,'#373a3d');
    r(0,1,105,2,'#606264');
    for(let y=5;y<34;y+=3)r(0,y,68,1,'#616365');
    for(const x of [3,22,44,57]){
      r(x,5,9,12,black);r(x+1,6,7,9,'#24303b');
      for(let y=7;y<16;y+=3)r(x+2,y,5,1,'#56626b');
    }
    r(1,31,66,3,'#1b1e24');r(0,33,68,1,steel);
    // Yellow mobile ads and little rows of phones in the darker left bay.
    r(0,34,26,42,'#98342e');r(1,35,24,9,'#efbf46');
    for(const x of [3,11,19]){
      r(x,36,4,7,black);r(x+1,37,2,4,'#6495a5');r(x-1,42,3,1,'#fff0ac');
    }
    r(1,52,24,24,'#332e30');
    for(const x of [2,19]){
      r(x,53,5,21,'#efbd48');r(x+1,57,3,6,black);r(x+2,58,1,4,'#77acb4');
      r(x+1,66,3,1,'#bc3d2a');r(x+1,68,3,2,'#ae4226');
    }
    shelves(8,55,10,2);r(7,67,12,7,'#9e3122');r(7,67,12,2,'#93b4c2');
    // Dark green full-height glazing with a recessed brass pull and sill.
    r(26,34,41,42,'#213633');r(27,46,39,29,'#10382d');
    for(let x=28;x<65;x+=9){
      r(x,48,8,26,'#20513e');r(x+1,49,6,9,'#34705a');
      r(x+1,59,2,14,'#6186775e');r(x+5,53,1,15,'#c0dfc925');
    }
    r(36,47,1,28,'#98a886');r(55,47,1,28,'#718069');
    r(45,57,1,9,'#c4c2a4');r(47,57,1,9,'#f3e4bc');
    r(27,74,39,1,'#b4ba9f');
    // White projecting pharmacy, hands cupping the green cross.
    r(67,0,38,76,'#e4e3dc');r(67,0,2,76,'#a4aeac');
    r(70,1,34,45,white);r(69,44,36,3,'#959f9e');
    r(69,47,35,29,'#264451');
    shade();
    shelves(71,49,13,4,true);shelves(91,49,12,4,true);
    r(70,48,33,1,'#f4fff9');r(78,65,23,9,lit?'#bdced0':'#e6e9de');
    r(78,65,23,2,'#73afa9');r(89,67,1,6,'#a7b9b7');
    r(14,19,49,10,'#e3e2dd');name('POONA PROPERTIES',39,24,45,6,'#30353a');
    r(0,44,26,9,'#c62829');name('BALAJI MOBILE',13,49,24,6,white);
    r(26,34,41,14,lit?'#c5ff49':'#b2d542');
    name('Traya.',36,40,18,8,'#263224');name('त्राया.',54,40,15,7,'#263224');
    name('HAIR CLINIC',37,45,20,4,'#26432a');
    r(61,36,5,10,'#657568');r(62,37,3,4,'#d3aa89');r(62,41,3,4,'#cccbac');
    const teal=lit?'#75ebdd':'#007d7c';
    r(85,6,4,11,'#2cb773');r(81,10,12,4,'#2cb773');
    for(const side of [-1,1]){
      const x=side===1?96:76;
      r(x,11,2,8,teal);r(x-side*3,17,2,4,teal);
      for(let i=0;i<5;i++)r(x-side*i*2,18+i,3,3,teal);
    }
    name('बाणेर फार्मा',87,30,31,7,teal);name('BANER PHARMA',87,39,32,7,teal);
    if(lit){
      r(70,48,33,26,'#d5ffff27');r(29,48,35,1,'#d5f684');
      r(7,54,12,1,'#fffbbc');
    }
  }
  function dish(x,y,k){
    r(x,y,10,9,'#8f684b');r(x+1,y+1,8,7,'#4e3932');
    r(x+2,y+2,6,5,'#e9d3a4');r(x+1,y+3,8,3,'#f3e8cb');
    if(k%3===0){
      r(x+1,y+1,8,7,'#854732');r(x+3,y+2,4,5,'#dcd5ab');
      r(x+3,y+2,4,1,white);r(x+4,y+1,1,2,'#78a442');r(x+4,y+3,1,4,'#fff7bc');
    }else if(k%3===1){
      r(x+2,y+3,6,3,'#b94721');r(x+4,y+2,2,4,lemon);
      r(x+2+k%4,y+3,2,1,'#719230');r(x+6,y+4,1,1,'#ffc596');
    }else{
      r(x+2,y+2,6,5,'#7d9139');r(x+2,y+4,6,2,'#cd6328');
      for(const u of [3,6]){r(x+u,y+2,1,2,lemon);r(x+u-1,y+4,3,1,'#eeb343');}
    }
  }
  function restaurant(){
    r(0,0,75,89,'#c2ae91');r(1,1,73,88,cream);
    for(let y=1;y<89;y+=6)r(0,y,75,1,'#ab8b724d');
    for(let x=2;x<74;x+=6)r(x,2,1,87,'#a08c7752');
    for(let j=0;j<6;j++)dish(2+12*j,2,j);
    for(let j=0;j<7;j++){dish(2,13+j*11,j);dish(63,13+j*11,7-j);}
    r(13,12,49,77,'#472b21');r(15,14,45,75,'#251f22');
    for(const y of [15,32]){
      r(16,y,43,14,'#513d34');r(18,y+2,39,12,'#362a27');
      for(const x of [19,32,49]){
        r(x,y+2,7,11,'#674534');r(x+1,y+2,5,8,'#25242b');
        r(x+2,y+3,3,1,lit?'#ffda8e':'#aa7450');
      }
      for(let x=16;x<60;x+=4)r(x,y+8,1,6,black);
      r(16,y+8,43,1,'#b4a68c');r(16,y+14,43,2,'#a76e46');
    }
    // Brass vessels and two shelves of hot snacks behind the glass.
    r(15,62,45,25,'#4a3529');shelves(17,64,14,2);
    for(const x of [36,44,52]){
      r(x,68,6,6,'#aa7150');r(x+1,68,2,6,'#efb75d');
      r(x-1,67,8,1,'#ffe4a8');r(x+2,65,2,2,'#e8ad56');
    }
    r(16,73,43,14,'#8b9894');r(17,74,41,9,'#48312a');
    for(let j=0;j<2;j++)for(let i=0;i<8;i++){
      const x=18+i*5,y=75+j*4;
      r(x+1,y,2,1,'#ffd377');r(x,y+1,4,2,(i+j)%3?'#cf7426':'#e3a340');
    }
    r(17,74,41,9,'#b0e5fb2e');r(17,78,41,1,'#b9ccd0');
    for(const x of [20,35,49])r(x,74,2,9,'#c2eeff54');
    r(13,87,49,2,'#99877a');
    shade();
    r(14,16,47,11,'#481b28');r(15,17,45,9,lit?'#bb3532':'#8a2630');
    r(15,17,45,1,'#e58450');name('SPICEFLIX',37,22,40,7,white);
    r(45,33,10,14,'#426f67');r(46,34,1,12,'#62827b');
    r(14,47,47,16,'#b75c26');r(15,48,45,13,lit?'#ffb52b':'#f6a132');
    name('TASTE OF',26,54,21,6,'#7b2416');name('इंदौर',48,54,22,9,'#aa1b18');
    if(lit){
      r(16,63,43,23,'#ffb9463b');r(19,63,37,1,'#fff1b2');
      for(let j=0;j<2;j++)for(let i=0;i<8;i++)r(19+i*5,75+j*4,2,1,'#ffd285');
      for(const x of [36,44,52])r(x-1,67,8,1,'#ffc583');
    }
  }
  function garmentShop(){
    r(0,0,54,105,'#e5b3a4');r(0,0,10,105,'#9bc4d1');r(8,0,2,105,'#6693a1');
    r(26,0,9,58,'#e5c366');r(49,0,5,105,'#d3a84c');
    for(const y of [14,34,54]){
      r(1,y,53,2,'#f3d88d');r(1,y+2,53,1,'#865f525e');
      window(12,y+4,13,14,lit&&y===34);window(35,y+4,12,14,lit&&y===14);
      r(3,y+5,4,11,'#57778a');r(4,y+5,1,10,'#2c4452');
    }
    r(3,71,48,34,'#412c32');r(5,81,44,23,'#806049');
    r(21,80,12,25,'#352c2d');r(5,82,44,1,'#edcea9');
    for(const [x,c] of [[5,'#d0daba'],[13,'#ca5946'],[33,'#54899d'],[41,'#e9b95f']]){
      r(x+3,83,1,3,'#c7b498');r(x+1,86,5,12,c);r(x,87,7,5,c);
      r(x+2,86,3,2,cream);r(x+3,89,1,8,'#ecf8ff5d');
      r(x+1,98,5,4,black);r(x+3,99,1,3,'#7c8287');
    }
    for(const x of [7,18,37,46])r(x,83,1,20,'#e3fafa4a');
    shade();
    r(6,0,47,14,'#242329');name('ACHAL LEELA',30,4,43,7,lemon);name('DARSHAN',30,11,37,7,lemon);
    r(9,56,42,13,white);r(10,57,40,11,'#167956');
    for(const x of [13,24,36])for(let i=0;i<3;i++)r(x,60+i*2,7+i,1,'#bbd9bb');
    r(3,70,48,12,white);
    name('Kool Look',27,74,39,8,'#3a3136','italic bold');name('FASHION',27,80,29,4,'#713b3c');
    if(lit){r(5,83,44,20,'#ffda7738');r(5,82,44,1,'#fff7cf');}
  }
  function side(){
    if(market){
      brick(0,0,W,H);
      r(0,0,W,7,'#2e5775');r(0,7,W,2,'#272c3b');
      for(let x=1;x<W;x+=4)r(x,0,1,7,'#6592ae');
      shade();return;
    }
    const achal=!clinic&&!food;
    r(0,0,W,H,achal?'#97bccb':clinic?'#505355':'#d6c7ac');
    const n=Math.max(1,Math.round(W/(achal?31:38))),pitch=W/n;
    for(let i=0;i<n;i++){
      const x=i*pitch;
      if(achal&&i%3===1)r(x,3,pitch,H-3,'#e2b6aa');
      r(x,0,2,H,'#29374348');r(x+2,0,1,H,'#ffffff37');
      for(let j=0;j<(achal?4:3);j++){
        const y=10+j*22;
        r(x,y-3,pitch,2,'#353f4c46');r(x,y-4,pitch,1,'#ffffff62');
        window(x+pitch*.25,y,pitch*.5,14,lit&&(i*7+j*3)%11<2);
        if((i+j*2)%5===2){
          r(x+4,y+11,10,7,'#544e48');r(x+3,y+10,10,6,'#e8e4d6');
          r(x+5,y+11,4,4,'#647379');r(x+6,y+12,2,2,'#364349');
          r(x+10,y+11,1,4,'#89969b');
        }
      }
    }
    r(0,0,W,3,achal?'#e6ca79':'#b9b5ab');r(0,H-4,W,4,'#736960');
    shade();
  }
  if(!main)side();
  else if(market)smallMarket();
  else if(clinic)medicalShops();
  else if(food)restaurant();
  else garmentShop();
  return true;
}
