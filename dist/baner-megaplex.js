// The office and the supermarket face south. The long plots on the
// opposite pavement have their short, north-facing ends on Baner Road.
export function megaplexFacade(g,w,h,m,b,front){
  const meg=b.id===359719405,cube=b.id===1496288689,hospital=b.id===1122248412;
  const plaza=b.id===1389330294,pizza=b.id===1122248413;
  if(!meg&&!cube&&!hospital&&!plaza&&!pizza)return false;
  const edge=m.edge,night=m.night||0,lit=night>.35;
  const main=edge===undefined?front&&(meg||cube):
    meg?edge===0:cube?edge===3||edge===4:hospital?edge===5:plaza?edge===1:edge===2;
  const eastWing=hospital&&edge===7;
  // The long office wings use their measured width for the window rhythm.
  const width=main?(meg?283:cube?75:hospital?157:plaza?111:68):eastWing?70:w;
  const height=meg?186:cube?130:hospital?196:plaza?203:147;
  const X=x=>Math.round(x*w/width),Y=y=>Math.round(y*h/height);
  function rect(x,y,a,d,color){
    const u=X(x),v=Y(y),right=X(x+a),bottom=Y(y+d);
    if(u>=right||v>=bottom)return;
    g.fillStyle=color;g.fillRect(u,v,right-u,bottom-v);
  }
  function label(word,x,y,span,size,color){
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.fillText(word,X(x),Y(y),X(span));
  }
  const ink='#162536',coal='#262934',iron='#76777a',silver='#afb3b1',white='#f4f2e9';
  const cream='#ddd5c5',light=lit?'#ffdc8b':'#d7e5e2';
  function dusk(){
    if(!main&&!eastWing)rect(0,0,width,height,'#17253730');
    if(night)rect(0,0,width,height,'rgba(13,25,49,'+night*.55+')');
  }
  // Reflect one skyline across the whole pane, then run the mullions over it.
  function mirror(x,y,a,d,n,rows,sky=false){
    const dx=a/n,dy=d/rows;
    let seed=(b.id+Math.round((x+y*47)*97))|0;
    rect(x,y,a,d,sky?'#3683bd':'#255278');
    for(let i=0;i<n;i++){
      const u=x+dx*i,t=(i*31+x+y)%17;
      rect(u,y,dx,d,sky?'#9ad9f0':'#5086a5');
      rect(u,y,dx,d*.58,sky?'#589fd4':'#2e638a');
      rect(u,y+d*.11,dx,d*.66,sky?'#6cb2dc':'#477da3');
      rect(u,y+d*.28,dx,d*.49,sky?'#83c3e2':'#5489a9');
      if(t%4===1)rect(u,y,dx,d,'#d4f9ff1d');
      if(t%3===0)rect(u,y,dx,d,'#16364b17');
      const band=Math.floor(i/3),level=d*(.13+((band*13+7)%11)*.017);
      const top=y+d-level;
      rect(u,top,dx,level,sky?'#3d708f':'#264665');
      if(i%3===1)rect(u,top-d*.039,dx,d*.05,'#243b5677');
      for(let j=2;j<level-1;j+=5)rect(u+.5,top+j,dx*.65,1,'#16233a55');
      rect(u,y,1,d,sky?'#23466555':'#172a497d');
      for(let j=0;j<rows;j++){
        // Keep the office lights in place between paints, without diagonal repeats.
        seed=Math.imul(seed,1664525)+1013904223|0;
        const v=y+j*dy,k=seed>>>27;
        if(k===9||k===13)rect(u+1,v,dx-1,dy,'#1523372d');
        if(lit&&k<5){
          rect(u+1,v+1,dx-1,dy-1,k<2?'#fff4cc':hospital?'#b1dbe1':'#eda658');
          rect(u+2,v+2,dx-3,1,'#fffaca');
          rect(u+1,v+dy*.64,dx-1,dy*.36,'#43334471');
        }
      }
    }
    for(let j=0;j<rows;j++){
      rect(x,y+j*dy,a,1,sky?'#264a655e':'#17273488');
      if(j%3===1)rect(x,y+j*dy+1,a,1,'#ebfaff18');
    }
  }
  function doors(x,y,a,d,n){
    rect(x,y,a,d,ink);
    const dx=(a-1)/n;
    for(let i=0;i<n;i++){
      const u=x+i*dx+1;
      rect(u,y+1,dx-1,d-2,i%3?'#2e4050':'#3f4952');
      rect(u,y+1,dx-1,4,'#718695');
      rect(u+1,y+2,dx-3,1,light);
      rect(u,y+6,1,d-7,'#b9d0d4a8');
      rect(u+dx*.4,y+7,dx*.29,d-9,'#95b7be33');
      rect(u+(i%2?1:dx-3),y+d*.45,1,6,silver);
    }
    rect(x,y+d-1,a,1,iron);
  }
  function louvres(x,y,a,d){
    rect(x,y,a,d,coal);
    for(let i=1;i<d-1;i+=3){
      rect(x+1,y+i,a-2,1,silver);
      rect(x+1,y+i+1,a-2,1,'#5b6265');
    }
  }

  rect(0,0,width,height,hospital?'#dadbd7':cream);
  if(meg&&main){
    rect(0,0,283,17,white);
    rect(0,1,283,1,silver);
    for(let x=0;x<283;x+=12)rect(x,2,1,15,'#b9babb54');
    mirror(0,17,283,101,30,11,true);
    rect(0,118,283,7,white);rect(0,124,283,2,'#8f989f');
    mirror(0,126,283,14,25,1);
    rect(0,126,283,14,'#0923376b');
    rect(0,140,283,46,'#29363c');
    const packs=['#efd497','#dc6b41','#a8d2b1','#e9b530','#a43e2a','#83b0bd'];
    for(let i=0;i<20;i++){
      const x=2+14*i;
      rect(x,142,13,42,'#827661');
      rect(x,142,13,9,'#c1bdab');
      rect(x+2,144,10,2,'#fefada');
      for(let j=0;j<5;j++){
        const y=153+6*j;
        rect(x,y,13,5,'#504336');
        for(let k=0;k<4;k++){
          const t=(i*5+j*7+k*3)%packs.length,s=t%3;
          rect(x+1+3*k,y+s,2,5-s,packs[t]);
          rect(x+1+3*k,y+s+1,2,1,'#fff9cc85');
        }
        rect(x,y+5,13,1,'#e2d5b7');
      }
      rect(x,142,13,42,'#25618931');
      rect(x,143,2,41,'#d6f6ff44');
      rect(x+7,142,1,41,'#15334483');
    }
    doors(41,151,56,35,6);doors(225,145,42,41,4);
    for(const x of [0,26,98,166,220,277]){
      rect(x,140,5,46,silver);rect(x+1,140,2,46,white);
    }
    rect(6,144,166,9,'#10573d');rect(6,153,166,3,'#092b28');
    for(let i=0;i<164;i+=4)rect(6+i,144,3,6,'#1d704f');
    rect(6,150,166,1,'#479059');rect(6,155,166,4,'#11212970');
    dusk();
    if(lit){
      rect(0,157,283,24,'#f6ab503b');
      for(let i=0;i<20;i++){
        const x=5+14*i,y=i<12?156:144;
        rect(x,y,9,1,'#fff7b4');
        rect(x-2,y+1,13,4,'#ffdfa660');
        rect(x-2,y+5,13,9,'#ffdf9933');
      }
    }
    rect(7,2,41,14,lit?'#16588c':'#19558a');
    label('IDeaS',27,7,33,10,white);
    label('A SAS COMPANY',27,14,38,4,'#dfeeff');
    for(const x of [99,106])for(let i=-5;i<=5;i++){
      const d=5-Math.abs(i);
      rect(x-d,9+i,d*2+1,1,x===99?'#33765e':'#72ae43');
    }
    label('Sodales Labs India',144,9,65,8,lit?'#a1db76':'#30652f');
    label('Amar Megaplex',238,9,78,9,lit?'#faf2d1':ink);
    rect(146,125,59,15,'#eef2d9');rect(147,126,57,13,'#125535');
    label('डी मार्ट',176,134,51,11,'#f4f8e8');
  }else if(cube&&main){
    rect(0,0,75,130,'#e5dfce');
    for(let i=1;i<75;i+=10)rect(i,0,1,130,'#a39c9452');
    for(let i=3;i<130;i+=10)rect(0,i,75,1,'#aaa59d78');
    rect(0,2,75,2,white);
    mirror(0,10,75,14,9,1);rect(0,10,75,2,'#0e172d72');
    mirror(0,34,edge===3?75:51,55,edge===3?8:5,5,true);
    rect(0,88,edge===3?75:51,4,ink);rect(0,92,54,6,'#68564673');
    if(edge!==3){
      louvres(55,30,17,80);rect(54,29,2,81,silver);
      for(const y of [42,64,86])rect(55,y,17,2,ink);
    }
    doors(1,103,51,27,5);
    dusk();
  }else if(hospital&&(main||eastWing)){
    for(let x=0;x<width;x+=12)rect(x,0,1,196,'#67717c38');
    for(let y=2;y<196;y+=10)rect(0,y,width,1,'#67717c31');
    rect(0,0,width,2,white);rect(0,22,width,2,'#8895a0');
    const x=main?8:0,a=main?136:60;
    mirror(x,24,a,123,main?14:6,12);
    rect(x,24,a,123,'#0729634a');
    for(let i=0;i<5;i++){
      const y=44+20.5*i;
      rect(x,y,a,2,'#c7d3da');rect(x,y+2,a,1,'#2b3341a3');
    }
    for(const u of main?[6,144]:[60]){
      rect(u,22,2,129,white);rect(u+2,22,1,129,'#a6aaad');
    }
    rect(0,151,width,3,'#5d6772');
    rect(0,154,width,42,silver);
    for(let i=0;i<width;i+=8)rect(i,154,1,42,'#7378805c');
    if(main){
      rect(19,157,122,35,coal);
      doors(26,161,106,31,10);
      rect(15,155,130,6,'#4b525d');rect(15,161,130,2,'#1b232d');
      rect(15,155,130,1,white);
      for(const u of [17,45,109,137])rect(u,163,3,30,'#4e5963');
    }else{
      rect(19,6,15,14,'#343840');rect(20,7,13,1,iron);
      doors(3,159,55,31,5);
    }
    dusk();
    if(main){
      label('manipal',29,9,44,12,lit?'#82a7ff':'#124780');
      label('hospitals',75,9,42,11,lit?'#53d6da':'#007c8e');
      label('LIFE’S ON',31,18,36,5,lit?white:'#31577c');
      rect(100,4,12,12,'#d8343c');
      rect(105,6,3,8,white);rect(102,9,9,3,white);
      if(lit)for(let i=0;i<8;i++)rect(25+14*i,163,6,1,'#f3f4df');
    }
  }else if(plaza&&main){
    rect(0,0,111,203,'#d9dad7');
    rect(0,1,111,2,white);rect(0,5,111,2,iron);
    mirror(3,7,105,133,11,13);
    rect(3,7,105,133,'#09223f48');
    for(const [x,y] of [[13,38],[22,69]]){
      rect(x,y,10,11,ink);rect(x,y,9,8,'#78a3bd');
      rect(x,y,1,9,'#accde1');rect(x+1,y+8,8,1,silver);
      rect(x+2,y+11,8,2,'#1118244f');
    }
    rect(0,140,111,63,coal);
    for(const x of [0,88])for(let u=x;u<x+22;u+=3){
      rect(u,140,1,39,'#b4a48a');rect(u+1,140,1,39,'#655748');
    }
    rect(0,154,111,13,'#171c23');rect(0,166,111,1,iron);
    rect(3,178,105,25,'#432d26');doors(7,180,97,23,9);
    for(const x of [1,24,75,104])rect(x,178,4,25,'#694c33');
    // Floor directories face the main road, above the lobby fascia.
    rect(12,45,87,16,'#1a2632');rect(12,60,87,1,'#c39853');
    rect(16,48,2,9,'#d7aa60');rect(20,50,2,5,'#d7aa60');
    rect(18,52,5,1,'#d7aa60');rect(24,50,2,5,'#d7aa60');
    rect(27,48,2,9,'#d7aa60');
    rect(11,119,89,17,'#722a23');rect(11,119,89,1,'#dda259');
    rect(13,122,12,11,'#421e22');rect(86,122,12,11,'#421e22');
    rect(8,183,15,13,'#704330');rect(9,184,13,10,'#f6b14a');
    rect(10,185,11,6,'#995626');rect(10,192,10,1,'#fff4cd');
    for(const x of [28,51,74,92]){rect(x,180,1,3,coal);rect(x-2,183,5,2,'#f6c77e');}
    dusk();
    label('MARVEX FITNESS',64,53,65,8,lit?'#ffdf9b':white);
    label('De Dana Dan',55,127,56,9,lit?'#ffdf9b':'#ffce77');
    label('1F',19,127,9,6,cream);label('1F',92,127,9,6,cream);
    label('45 Baner STREET',55,147,66,9,white);
    label('RAICHANDANI',35,161,54,7,white);label('SK',89,161,15,10,white);
    label('ATITHI',56,174,33,7,lit?'#ffd17a':'#e4bb70');
    if(lit)for(const x of [9,31,49,69,90])rect(x,181,8,2,'#ffb966');
  }else if(pizza&&main){
    rect(0,0,68,147,'#e7ddc6');
    for(let y=6;y<107;y+=21){
      mirror(5,y,58,16,6,2);
      rect(4,y+15,60,2,'#f3eddd');rect(4,y+17,60,1,'#938b86');
      rect(39,y,2,15,silver);
    }
    rect(0,107,68,40,'#29303e');doors(3,118,62,29,6);
    rect(0,104,68,13,'#135d86');
    rect(1,62,25,42,ink);
    for(let j=0;j<4;j++){
      rect(2,64+j*10,23,9,j===0?'#dbdee2':j%2?'#5082a0':'#384b64');
      if(j>0)for(let k=0;k<3;k++)rect(5,66+j*10+k*2,13+k,1,'#b7c1bb');
    }
    dusk();
    label('Veda’s Dental',13,69,22,5,lit?'#f1ead2':'#155a77');
    rect(3,108,9,5,white);rect(4,109,3,3,'#cf2036');rect(8,109,3,3,'#13618d');
    rect(5,110,1,1,white);rect(8,109,1,1,white);rect(10,111,1,1,white);
    label('Domino’s',38,111,49,10,white);
    if(lit)for(const x of [6,19,34,48])rect(x,119,8,1,'#f1db93');
  }else if(width<24||hospital&&edge===6){
    rect(0,0,width,3,white);
    for(let y=14;y<height;y+=13)rect(0,y,width,1,'#60657249');
    dusk();
  }else{
    // Long narrow hospital and office plots extend more than 100 metres.
    // Alternate glazed bays with stone service cores and louvred landings.
    const bays=Math.max(1,Math.round(width/(plaza?83:105))),bay=width/bays;
    const deck=height-34;
    rect(0,0,width,3,white);
    for(let i=0;i<bays;i++){
      const x=bay*i,core=i%4===2,top=hospital?24:9;
      const a=bay-6;
      if(core){
        rect(x+1,top,a,deck-top,silver);
        louvres(x+5,top+3,a-8,deck-top-6);
      }else{
        const panes=Math.max(3,Math.round(a/10));
        mirror(x+2,top,a,deck-top,panes,Math.round((deck-top)/10),meg);
        if(plaza){
          for(let k=0;k<a;k+=7){
            rect(x+2+k,top,1,deck-top,white);rect(x+3+k,top,2,deck-top,'#1b283785');
          }
        }else{
          for(let y=top+19;y<deck-3;y+=21){
            rect(x+2,y,a,2,hospital?white:silver);rect(x+2,y+2,a,2,'#19253b55');
          }
        }
      }
      rect(x,0,1,height,'#40485b60');rect(x+1,0,1,height,white);
      rect(x,deck,bay,3,iron);
      doors(x+3,deck+5,a,29,Math.max(2,Math.round(a/10)));
    }
    dusk();
  }
  return true;
}
