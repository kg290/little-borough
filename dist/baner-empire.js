const H=314;

export function empireFacade(g,w,h,m,b,front){
  if(b.id!==1379102888)return false;
  // Edge 2 runs east to west across the two Baner Road showrooms.
  const edge=m.edge??(front?3:2),W=[238,221,242,278][edge],night=m.night||0;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  const ink='#182137',steel='#75838d',white='#f1efdf',silver='#c6ced0',coal='#222632';
  const lamps=[];
  function r(x,y,a,d,color){
    const u=X(x),v=Y(y),l=Math.min(w,X(x+a)),t=Math.min(h,Y(y+d));
    if(l<=u||t<=v)return;
    g.fillStyle=color;g.fillRect(u,v,l-u,t-v);
  }
  function label(word,x,y,width,size,color){
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=color;
    g.font='bold '+Math.max(4,Y(size))+'px "Segoe UI",sans-serif';
    g.fillText(word,X(x),Y(y),X(width));
  }
  function panels(x,y,a,d,brown=false){
    r(x,y,a,d,brown?'#66453b':silver);
    const seam=brown?'#362e31':'#929ca7',light=brown?'#99705d':'#edf2ec';
    for(let i=x;i<x+a;i+=18){
      r(i,y,1,d,seam);r(i+1,y,1,d,light);
      if((i-x)%54===18)r(i+2,y,16,d,'#2126380e');
    }
    for(let j=y;j<y+d;j+=18){
      r(x,j,a,1,seam);r(x,j+1,a,1,light);
    }
    r(x+a-2,y,2,d,'#14172652');
  }
  // The blue glass continues around the corner. The same sill heights and
  // reflected skyline run behind the vertical fins on both elevations.
  function glass(x,a){
    const bays=Math.round(a/19),dx=a/bays;
    for(let row=0;row<3;row++){
      const y=34+row*52;
      r(x,y,a,52,['#6696d0','#5684c2','#416ca9'][row]);
      for(let i=0;i<bays;i++){
        const u=x+i*dx,k=(i*13+row*7+i*row+edge)%17;
        const behindFin=edge===2?u+dx>147&&u<182:edge===3&&u+dx>93&&u<133;
        const behindPier=edge===2&&row<2&&u+dx>91&&u<127;
        const lit=night>.35&&k<4&&!behindFin&&!behindPier;
        r(u,y,dx,52,lit?'#cf9465':k%3?'#14347122':'#cfebff2a');
        if(lit)lamps.push([u+3,y+4,dx-6]);
        r(u,y,dx,6,'#13264b46');
        r(u,y+35,dx,17,lit?'#724f46':'#20376461');
        r(u+3,y+4,dx-5,2,lit?'#fff4c3':'#bfe7ff43');
        if(k===4||k===10)for(let j=8;j<26;j+=2)r(u+2,y+j,dx-3,1,'#f1e9d43a');
        if(row===2){
          const depth=12+k;
          r(u,y+52-depth,dx,depth,'#12234463');
          r(u+4,y+48-depth,8,4,'#24385865');
          for(let j=7;j<depth;j+=6)r(u+2,y+52-j,dx-4,2,'#aecae535');
        }
        r(u,y,1.5,52,'#263b60');r(u+1.5,y,1,52,'#bae7ff65');
      }
      r(x,y,a,2,'#213351');r(x,y+2,a,1,'#bfdff780');
      r(x,y+34,a,1,'#284472');
    }
    for(let i=0;i<40;i++){
      const left=x+Math.max(0,a*.32-i*.55);
      r(left,34+i*3,a*.12,3,'#d4f4ff21');
      r(left+a*.14,34+i*3,4,3,'#dcf5ff2a');
    }
  }
  function fins(x,y,count,d,pitch){
    for(let i=0;i<count;i++){
      const u=x+i*pitch;
      r(u,y,6,d,'#0b1c39a0');r(u,y,3,d,steel);r(u,y,2,d,white);
      for(let j=y+24;j<y+d;j+=24)r(u,j,3,1,'#566275');
    }
  }
  function crown(){
    r(0,0,W,34,coal);
    for(let y=2;y<10;y+=3)r(0,y,W,1,steel);
    for(let x=1;x<W;x+=17)r(x,0,2,12,silver);
    r(0,0,W,2,white);r(0,10,W,5,white);r(0,15,W,2,steel);
    for(let y=19;y<31;y+=3)r(0,y,W,1,'#5f6870');
    r(0,31,W,3,silver);r(0,34,W,5,'#1d213664');
  }
  function parking(){
    r(0,252,W,62,ink);
    for(let i=0;i<4;i++){
      const x=i*W/4;
      r(x,254,W/4,43,'#232635');r(x+8,270,W/4-8,28,'#424249');
      r(x+15,261,20,2,'#c1bbab');
      if(night)lamps.push([x+15,261,20]);
      r(x,252,9,62,'#868384');r(x,252,6,62,silver);r(x,292,6,13,'#383744');
      r(x,296,6,4,'#d7a33b');
    }
    r(0,306,W,8,'#77787a');r(0,306,W,1,silver);
  }
  function stairs(x){
    r(x,274,58,40,steel);
    for(let j=0;j<13;j++){
      const y=275+j*3;
      r(x+2,y,54,3,'#777474');r(x+2,y,54,1.5,'#e4ded0');
      r(x+5,y+1,45,1,'#f1eee659');
    }
    for(const side of [-1,1]){
      for(let j=0;j<13;j++){
        const u=x+28+side*(21+Math.round(j/2)),y=257+j*3;
        if(j%4===0){r(u,y,3,20,ink);r(u,y,2,19,silver);}
        r(u,y,3,3,steel);r(u,y,1,3,white);r(u,y+10,1,3,silver);
      }
    }
  }
  function showroom(){
    r(0,225,W,50,'#212733');
    r(4,232,W-8,40,night?'#8f6955':'#65636a');
    for(let x=8;x<223;x+=22){
      r(x,233,15,2,night?'#ffdf96':'#dfd6c7');
      r(x+4,235,7,1,'#fbe7b88c');
    }
    // Freestanding appliances and display televisions on the left.
    for(let x=9;x<58;x+=15){
      r(x,242,14,26,'#252630');r(x,242,12,25,x===24?steel:silver);
      r(x,249,12,1,'#44444c');r(x+9,251,1,6,white);
    }
    r(70,242,23,16,ink);r(72,244,19,12,'#358bae');r(72,251,19,5,'#47b5ae');
    r(85,246,3,3,'#ffdc60');r(72,249,5,4,'#245173');r(74,247,5,4,'#2e698d');
    r(81,251,5,2,'#fff7cd');r(78,254,9,1,'#9cdbdf');
    r(80,258,3,3,ink);r(74,261,16,1,ink);r(69,262,25,7,silver);
    r(70,263,22,2,'#33333e');r(87,263,4,1,'#74cdca');
    // Warm timber showroom with sofas set back behind the glazing.
    for(const x of [114,186]){
      const green=x===114,seat=green?'#386052':'#a85838',cloth=green?'#6a9986':'#dea267';
      r(x,237,44,29,'#684136');r(x+1,238,42,23,'#cc9d73');
      for(const a of [x+9,x+24]){
        r(a,239,11,9,'#623d32');r(a+1,240,9,7,'#ffddae');
        r(a+3,241,5,5,a>x+18?'#357575':'#c05e38');
      }
      r(x+2,250,40,16,seat);
      for(let j=0;j<3;j++){
        const u=x+3+j*13;
        r(u,251,12,9,cloth);r(u,251,12,1,'#f9e0ac85');
        r(u,261,12,3,cloth);r(u,261,12,1,'#f9e0ac95');
      }
      r(x-1,257,6,9,seat);r(x+38,257,6,9,seat);
      r(x+7,255,6,5,'#fdce65');r(x+30,255,6,5,'#eff0ce');
      r(x-1,266,45,2,'#412b26');
      r(x+3,268,3,3,ink);r(x+38,268,3,3,ink);
    }
    r(171,242,1,26,'#5c4032');r(167,268,9,2,ink);
    r(168,242,7,4,'#ffdc8c');r(166,246,11,2,'#fff1c2');
    for(const x of [0,99]){
      const a=x?143:99;
      for(let i=0;i<5;i++){
        const u=x+i*a/5;
        r(u,229,a/5,44,i%2?'#46658b44':'#2c476b50');
        r(u,229,2,45,coal);r(u+2,230,1,42,'#dbedff8d');
        r(u+6,230,4,42,'#afdafa2c');
      }
    }
    r(97,228,6,46,coal);r(0,273,W,4,'#f5efe1');
    r(0,277,W,37,white);r(70,277,102,37,'#151925');
    r(70,277,102,5,'#0b0e16');r(124,282,40,32,'#222630');
    for(let j=0;j<9;j++)r(124,284+3*j,40,1,'#2e3341');
    for(const x of [75,94,106]){
      r(x,297,11,17,'#343031');r(x,297,11,2,'#53463d');r(x+8,299,2,15,ink);
    }
    for(let x=62;x<181;x+=13)r(x,257,2,19,silver);
    for(let y=257;y<273;y+=5){
      r(62,y,120,2,steel);r(62,y,120,1,white);
    }
    stairs(7);stairs(177);
    // Street-level lift lobby under the display landing. The ring lights
    // and brass directory lead to the upper-floor restaurant.
    r(80,290,54,24,'#3b2c29');r(85,291,35,20,ink);
    for(const x of [87,103]){
      r(x,292,15,19,night?'#b07951':'#4e5b61');
      r(x+1,294,3,16,'#f3e4cd40');r(x+1,294,12,1,'#ead6a4');
      r(x===87?99:104,301,1,6,'#e7b267');
    }
    r(122,293,10,15,'#281c20');r(123,295,7,2,'#edc287');
    for(let i=0;i<3;i++)r(124,299+3*i,5,1,'#ffe7bb');
    for(let i=0;i<3;i++)r(83-i*2,310+i,39+i*4,1,i%2?steel:white);
  }
  r(0,0,W,H,coal);
  if(edge===2){
    glass(0,213);panels(213,0,29,190,true);
    fins(147,26,6,164,6);
    r(92,34,39,99,'#1119347c');
    panels(91,32,36,96);r(91,128,36,3,ink);
    crown();
    r(0,28,213,6,silver);r(0,28,213,2,white);
    for(let x=1;x<213;x+=18)r(x,30,1,4,steel);
    label('fina',109,118,29,12,'#193769');
    showroom();
  }else{
    panels(0,0,W,252);
    parking();
    r(0,242,W,4,coal);r(0,246,W,2,white);
    if(edge===1){
      for(const x of [17,52,95,124]){
        r(x,34,14,177,ink);r(x+2,40,10,171,'#374658');
        for(let y=57;y<210;y+=25)r(x,y,14,3,coal);
        fins(x-2,30,1,187,7);
      }
      glass(165,56);fins(147,31,3,167,7);
      r(165,190,56,6,ink);r(165,196,56,42,'#424f5e');
      for(let x=166;x<W;x+=16)r(x,196,2,42,silver);
    }else if(edge===3){
      panels(0,20,36,232,true);
      glass(36,W-36);fins(93,32,6,158,7);
      r(36,190,W-36,18,'#14171e');
      for(const y of [208,236]){
        r(36,y,W-36,16,ink);
        for(let x=38;x<W-16;x+=17){
          r(x,y+1,16,14,x%3?'#435a74':'#3c5167');
          r(x+2,y+1,3,14,'#a1cce531');r(x,y+11,16,4,'#1c2c4a6d');
        }
      }
    }else{
      for(let y=48;y<235;y+=52)for(const x of [30,84,159]){
        r(x,y,37,26,ink);
        for(let j=1;j<36;j+=12)r(x+j,y+3,10,22,'#42516a');
        r(x-1,y+26,39,2,white);
      }
    }
    crown();r(0,0,W,H,edge===1?'#1e294528':'#202c4548');
  }
  if(night){
    r(0,0,W,H,'rgba(12,22,52,'+night*.61+')');
    for(const [x,y,a] of lamps){
      r(x-1,y,a+2,22,'#fda45c30');r(x,y,a,2,'#ffebba');
      r(x+1,y+2,a-2,4,'#ffd2853a');
    }
  }
  if(edge===3&&m.edge!==undefined){
    for(const x of [51,57])for(const y of [194,200])r(x,y,5,5,'#f59239');
    label('Wooden Street',120,199,110,15,'#fff6e8');
    label('वुडनस्ट्रीट',104,230,85,12,night?'#d4ebff':'#263348');
  }
  if(edge===2){
    // The upper sign and directory belong to Mitra, not the showrooms.
    const brass=night?'#ffdd85':'#dda557',cedar=night?'#3d1824':'#712636';
    r(0,39,88,36,ink);r(1,40,86,33,cedar);
    for(let i=5;i<85;i+=5)r(i,40,1,32,'#2b152435');
    for(const y of [42,70])r(2,y,84,1,brass);
    label('MITRA',44,52,68,17,white);label('THE QUARTER BAR',44,65,75,7,brass);
    r(77,280,89,12,cedar);r(77,291,89,1,brass);
    label('MITRA  ·  5F',121,286,77,10,white);
    r(0,190,W,40,'#161920');r(99,190,143,21,'#eeede8');
    r(0,211,W,1,steel);r(0,229,W,1,'#90705c');
    label('SAMSUNG',49.5,201,89,17,'#f4f4f3');
    label('BOSCH',170.5,201,96,21,'#c32031');
    label('DYNAMIC DISTRIBUTORS',49.5,221,92,10,'#e8e1d6');
    label('WOODEN STREET',170.5,221,122,14,'#f6eee1');
    r(108,227,124,1,'#f17e32');
    if(night){
      r(3,231,W-6,40,'rgba(255,177,92,'+night*.22+')');
      for(let x=8;x<223;x+=22)r(x,233,15,2,'#ffdf96');
    }
  }
  return true;
}
