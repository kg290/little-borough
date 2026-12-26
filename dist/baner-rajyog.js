// North pavement at Rajyog. The four surveyed faces are fixed to the
// south edges of the renderer's clockwise footprints. Only the overhead
// renderer falls back to the broad side's slope.
export function rajyogFacade(g,w,h,m,b,front){
  const prime=b.id===654020977,tech=b.id===359931901,sai=b.id===359931898;
  if(!prime&&!tech&&!sai&&b.id!==359719270)return false;
  const main=m.edge===undefined?front:m.edge===(prime?1:0);
  const night=m.night||0,lit=night>.3;
  const [width,height]=prime?[108,165]:tech?[106,81]:sai?[64,144]:[105,118];
  // Snap shared boundaries instead of stretching a screen sprite.
  const X=x=>Math.round(w*x/width),Y=y=>Math.round(h*y/height);
  function r(x,y,a,d,ink){
    const u=X(x),v=Y(y),right=X(x+a),bottom=Y(y+d);
    if(u>=right||v>=bottom)return;
    g.fillStyle=ink;g.fillRect(u,v,right-u,bottom-v);
  }
  function sign(text,x,y,span,size,ink){
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.fillText(text,X(x),Y(y),X(span));
  }
  const ink='#20232b',ivory='#f8eed8',glass='#475768',silver='#b4bbba';
  const dark='#182439',orange=lit?'#ff8f34':'#d86022';
  function windows(x,y,a,d,count,barred=false){
    r(x,y,a,d,ink);
    const bay=(a-1)/count;
    for(let i=0;i<count;i++){
      const u=x+1+i*bay,k=(i*7+y+x)%13;
      const lamp=lit&&(k<3||k===8);
      r(u,y+1,bay-1,d-2,lamp?'#ffdfa4':k%3?'#485968':'#5e6c78');
      r(u,y+1,bay-1,2,lamp?'#fff7d4':'#283440');
      r(u,y+d*.53,bay-1,d*.47-1,lamp?'#d89963':k%2?'#293643':'#384856');
      r(u,y+3,1,d-5,'#cee0dd59');
      r(u+1,y+d-4,bay-2,2,'#13243446');
      if(!barred&&bay>6){
        const top=d*.45+(i*5+y)%4;
        r(u,y+top,bay-1,d-top-1,'#1f233961');
        r(u+1,y+top-2,bay*.5,3,'#242d3d52');
        if(k%4===1)r(u+2,y+2,bay*.38,d-5,'#e2ffff32');
      }
      if(k%7===0)for(let j=3;j<d-1;j+=2)r(u,y+j,bay-1,1,'#dbe1d048');
      if(barred){
        r(u,y+1,1,d-2,ink);
        r(u,y+d*.47,bay-1,1,ink);
      }
    }
  }
  function steps(x,y,a,count){
    for(let i=0;i<count;i++){
      r(x,y+i*2,a,1,i%2?'#d8c5a6':'#c6b49a');
      r(x,y+i*2+1,a,1,'#796859');
    }
  }
  function weathering(y,bottom){
    for(let i=0;i<width;i++){
      const u=i*37%width,v=(i*17)%(bottom-y);
      r(u,y+v,1,Math.min(bottom-y-v,1+(i*13)%7),i%3?'#5c423715':'#fff6cb30');
    }
  }
  function dusk(){
    if(!main)r(0,0,width,height,'#17233230');
    if(night)r(0,0,width,height,'rgba(19,28,48,'+night*.62+')');
  }
  if(prime){
    r(0,0,width,height,'#363945');
    // Recessed roof rail, palms and six projecting champagne fascias.
    r(0,0,width,11,'#49474a');
    for(let x=0;x<108;x+=6)r(x,3,1,9,ink);
    for(const y of [3,7])r(0,y,108,1,ink);
    for(const x of [5,15,91,101]){
      r(x,3,1,8,'#8c6746');
      for(let d=-4;d<=4;d++){
        r(x+d,1+Math.abs(d)*.64,1,2,'#33523f');
        if(d%2)r(x+d,Math.abs(d)*.6,1,2,'#839849');
      }
    }
    for(let j=0;j<6;j++){
      const y=11+24*j;
      if(j<5)windows(0,y+7,108,17,main?12:18);
      r(0,y,108,8,'#bea891');r(0,y,108,1,'#fff0c9');
      r(0,y+6,108,1,'#9c8977');r(0,y+7,108,2,'#212431');
      for(let k=2;k<6;k+=2)r(0,y+k,108,1,'#dbc7ac');
      for(const x of [0,96]){
        r(x,y-1,12,8,'#dfcbb0');r(x,y-1,12,1,ivory);
        r(x,y+5,12,2,'#9b8878');r(x,y+1,12,1,'#b29d86');
      }
    }
    windows(0,139,108,26,main?10:17);
    if(main){
      // Behind glass, the children's display has a different outfit in each bay.
      const garments=['#a43039','#36497a','#df8f2f','#732951','#2e7177','#c24b33'];
      for(let i=0;i<9;i++){
        const x=3+i*11.5,color=garments[i%6];
        r(x,114,10,16,i%2?'#e4c9ac':'#dcc1b7');
        r(x+3,115,4,4,'#ae7150');r(x+3,115,4,1,'#3e3534');
        r(x+(i%2?3:6),116,1,i%3?2:4,'#51342d');
        r(x+1,119,8,3,color);r(x+2,121,6,i%2?6:4,color);
        r(x+3,120,1,4,'#ffefc57a');
        r(x+4,119,2,1,'#e5c192');
        if(i%2)r(x+1,124,8,3,color);
        else r(x+2,123,6,1,'#1d162466');
        for(const offset of [2,6])r(x+offset,125+i%2*2,2,4-i%2*2,i%2?'#b08067':ink);
        r(x,129,10,1,'#60454978');
        r(x,114,2,15,'#e0f1f152');
      }
      r(0,139,59,22,'#2d3740');
      for(let x=2;x<59;x+=11){
        r(x,141,10,18,'#9c7a58');r(x,142,10,16,'#453933');
        r(x+4,144,3,3,'#c9b491');r(x+2,147,7,4,['#b3b5af','#735244','#687885'][(x-2)/11%3]);
        r(x+3,150,5,4,x%2?'#44475b':'#85888d');r(x+3,154,5,4,ink);
        r(x+5,147,1,5,ivory);r(x+3,152,5,1,'#443338');
        r(x+1,141,1,17,'#afc9d974');r(x,142,10,1,ivory);
      }
      steps(0,161,59,2);
      r(59,139,49,26,ink);
      for(let x=60;x<=100;x+=8){
        r(x,140,1,23,'#be9759');r(x+1,143,5,10,'#30383c');
        r(x+2,143,2,11,'#b2c2c026');
      }
      for(const x of [82,86])r(x,150,1,6,'#ddb778');
    }
    dusk();
    if(main){
      // Prime Business Bay's upper-level restaurant has a long glazed
      // dining deck. Keep the marquee high above the clothing showrooms.
      r(0,18,108,17,'#342431');
      for(let j=0;j<9;j++){
        const x=12*j;
        r(x+1,19,11,15,lit?'#a45f38':'#445562');
        r(x+1,19,11,5,lit?'#c48356':'#5b737d');
        r(x+6,19,1,4,ink);r(x+4,23,5,1,lit?'#ffc265':'#dfac74');
        r(x+5,24,3,1,lit?'#ffe5a4':ivory);
        r(x+5,30,2,5,ink);r(x+2,29,9,2,'#774433');
        r(x+3,29,7,1,'#dbaa78');r(x+2,20,1,12,'#cadbef47');
        if(j%3===1){
          r(x+3,31,5,3,'#7f3d32');r(x+2,28,7,4,'#30523f');
          r(x+4,26,3,3,'#74964d');
        }
      }
      sign('स्पाइस फॅक्टरी',54,6,63,9,lit?'#ff9f36':'#fb8326');
      r(19,10,70,9,'#262631');r(19,18,70,1,orange);
      sign('SPICE FACTORY',54,14,66,7,lit?'#ffc360':'#ffead1');
      r(2,85,43,13,'#182532');
      sign('FlexifyMe',23,89,41,8,'#f6fdff');
      sign('ADVANCED PHYSIOTHERAPY',23,95,40,3,'#a5e6e1');
      r(0,107,108,7,lit?'#ffd68b':'#e4b768');
      sign('किड्झ ॲव्हेन्यू',24,110.5,44,7,'#9c2425');
      sign('KIDZ AVENUE',80,110.5,54,7,'#a21521');
      r(0,131,59,9,'#a58c6b');
      for(let i=0;i<59;i+=3)r(i,131,1,9,'#e4d4b8');
      r(59,131,49,9,lit?'#d5b578':'#decaa5');
      sign('MEN’S AVENUE',29,135.5,56,8,lit?'#ff3835':'#ae171d');
      sign('ZEQON',83,135.5,37,8,'#141517');
      if(lit)for(let x=4;x<108;x+=10){
        r(x,140,4,1,'#ffe2a5');r(x-2,141,6,15,'#ffd17c29');
        r(x-4,114,8,12,'#ffe6aa2c');
      }
    }
  }else if(tech){
    r(0,0,106,81,'#dfdfda');
    weathering(3,64);
    r(0,1,106,2,'#bdbbb6');r(0,11,106,3,'#8b8886');
    const blue='#1551bc',edge='#142e67';
    for(const x of [4,62]){
      r(x,13,40,29,edge);r(x,13,40,27,blue);
      r(x+1,14,38,1,'#568ce1');r(x+5,17,30,20,'#e4e1d7');
      windows(x+7,19,26,16,6,true);
      r(x+6,34,28,2,'#fcf8ed');r(x+6,36,28,1,'#999691');
    }
    r(0,41,106,2,blue);r(0,43,106,2,'#736e70');
    for(const x of [5,36,67]){
      windows(x,47,27,12,5,true);r(x,59,27,1,'#a3aaa9');
    }
    r(0,61,106,3,'#b2b4b5');r(0,64,106,17,'#6c6b70');
    windows(6,65,94,16,10);
    for(const x of [3,32,65,99])r(x,64,4,17,'#d9d6ca');
    dusk();
    if(main&&(m.street||!b.frontages)){
      r(30,2,46,9,lit?'#c2c3a5':'#f5f3df');
      sign('techlead',53,6,44,10,lit?'#159444':'#107735');
    }
  }else if(sai){
    r(0,0,64,144,'#cbb89c');
    weathering(13,85);
    r(1,1,62,9,'#64503f');r(0,10,64,3,'#f2dec1');
    for(let i=0;i<3;i++){
      const y=13+24*i;
      r(0,y,64,2,'#817062');
      for(const x of [2,22,42]){
        r(x,y+2,2,22,'#926a52');r(x+2,y+3,12,20,'#675749');
        windows(x+3,y+4,10,17,2);
        r(x+3,y+18,10,3,'#655949');
        r(x+14,y+2,6,22,'#ece2cd');r(x+14,y+2,1,22,'#fff6e3');
        r(x+14,y+20,6,4,'#9b887d');
        r(x+16,y+2,1,3+(i+x)%7,'#916c5433');
      }
    }
    // The dining room sits behind one continuous strip of mirrored glass.
    r(0,85,64,22,'#2a3a45');
    for(let i=0;i<7;i++){
      const x=1+9*i;
      r(x,86,8,19,'#628da7');r(x,91+i%3,8,6,'#6998b4');
      r(x,98-i%4,8,6+i%4,'#39566f');
      if(main&&i%3!==1){
        r(x,87,8,17,lit?'#c16c35':'#705346');
        r(x+3.5,87,.8,3,'#312427');r(x+2.5,90,3,1.6,'#f3ae52');
        r(x+1.5,91,5,1,'#ffe09b');r(x+2,92,4,1,'#fff6cf');
        r(x+.5,97,1.7,7,'#62342e');r(x+6.1,97,1.5,7,'#62342e');
        r(x+3,99,1.6,5,'#311d20');r(x+1.5,99,5,1.4,'#f4e0b2');
        r(x+2,98,1,1,'#fff4d2');r(x+4,98,1.5,1,'#dd6e35');
        r(x,86,8,18,lit?'#5f828936':'#5683a17d');
      }
      r(x+1,86,1,18,'#c5efff5b');
      r(x,104,8,1,silver);
    }
    windows(1,116,62,27,7);
    if(main){
      r(2,116,60,27,'#74412a');
      for(let i=0;i<6;i++){
        const x=3+i*10;
        r(x,118,9,22,'#4c281e');r(x+1,119,7,20,'#382924');
        if(i===2||i===3){
          r(x+1,120,7,19,glass);r(x+1,121,7,1,ivory);
          r(x+2,124,1.5,12,'#bae5ff52');r(x+1,132,7,1,'#e8d8be85');
          r(x+(i===2?6:1),126,1,5,'#e4c277');
        }else{
          r(x+1,121,7,12,'#ceaa7e');r(x+1,122,7,10,'#536f37');
          r(x+2,125,5,3,ivory);r(x+2,124,5,2,'#e59337');
          r(x+2,128,2,2,'#b13425');r(x+5,128,2,2,'#edbc49');
          for(let j=0;j<3;j++)r(x+1,134+1.7*j,7,.7,'#874832');
        }
      }
      steps(1,140,62,2);
    }
    dusk();
    if(main){
      if(m.street||!b.frontages)sign('WAY DOWN SOUTH',32,5,60,7,lit?'#ffaf51':'#f68b32');
      r(0,106,64,9,lit?'#ffc48c':'#d7b591');
      sign('Way Down South',35,110.5,56,7,'#842917');
      r(0,115,64,4,orange);
      for(let x=0;x<64;x+=4)r(x,118,3,2,'#b14b26');
      if(lit)for(const x of [4,14,44,54]){
        r(x,120,5,1,ivory);r(x-2,121,9,13,'#ffb75f50');
      }
    }
    if(main||m.edge===3){
      const x=main?0:56;
      r(x,33,8,81,'#642225');r(x+1,34,6,79,lit?'#d73326':'#a52a26');
      for(const [i,ch] of [...'WAY DOWN SOUTH'].entries()){
        if(ch!==' ')sign(ch,x+4,38+i*5.5,5,5,ivory);
      }
    }
  }else{
    r(0,0,105,118,'#ddcfb5');
    weathering(3,81);
    for(let j=0;j<3;j++){
      const y=9+j*24;
      r(0,y,105,4,'#9d9a93');r(0,y,105,1,'#d9dad6');
      r(0,y+4,105,2,'#666467');
      for(const x of [11,41,71]){
        windows(x,y+7,24,14,5,true);
        r(x-1,y+20,26,2,ivory);r(x-1,y+22,26,1,'#978375');
      }
    }
    r(0,81,105,5,'#8f8983');r(0,81,105,1,'#dbd7ce');
    r(0,0,7,118,'#caa471');r(7,0,1,118,'#b19879');
    r(0,1,105,1,ivory);r(0,2,105,1,'#ad9c86');
    windows(7,86,98,32,12);
    if(main){
      r(7,94,98,24,dark);
      windows(9,94,73,16,9);
      for(const x of [38,46])r(x,99,1,6,'#ffe6b9');
      r(84,96,18,22,'#ccc0a8');r(86,98,14,20,glass);
      r(87,102,12,16,'#252d38');r(89,105,8,11,silver);
      r(90,106,6,4,'#4787a2');r(90,112,6,1,ink);
      steps(6,108,77,5);
      for(const x of [8,43,80]){
        r(x,105,1,13,ink);r(x+1,105,1,13,silver);
        r(x,102,1,5,silver);
      }
    }
    dusk();
    if(main){
      sign('UNECHA ESTATE',53,6,54,5,lit?'#7c7678':'#998773');
      r(69,15,28,14,'#352c36');sign('INSD',83,22,25,9,'#ffd19b');
      r(3,84,100,11,lit?'#f47125':'#df5219');
      r(3,84,100,1,'#ffa452');
      sign('बँक ऑफ बडोदा',26,89,41,7,ivory);
      sign('Bank of Baroda',75,89,52,7,ivory);
      r(84,95,19,6,orange);sign('ATM',93,98,16,5,ivory);
    }
  }
  return true;
}
