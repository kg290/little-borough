// Lane between Amar Paradigm and the municipal hall. Elevations are drawn
// in decimetres, with the physical front fixed to the oriented footprint.
const bhagat=1389631778,sumati=1389631779,cpcb=1389330265,royale=1389330272,ochre=359567515;
// Wrap each rooftop structure over a shared corner. Repeating a complete
// profile per wall would show two tanks from an oblique angle.
const stairLeft=[null,67,0,null],tankLeft=[null,null,88,0];

export function sumatiRoofCut(id,i){
  if(id===bhagat)return u=>{
    const x=u*100-stairLeft[i];
    return (stairLeft[i]===null||x<0||x>33?21:0)/122;
  };
  if(id===ochre)return u=>{
    const x=i===2?100*(1-u):100*u;
    return (tankLeft[i]===null||x>12?15:x>6?3:0)/114;
  };
}

export function sumatiFacade(g,w,h,m,b,front){
  const id=b.id;
  if(id!==bhagat&&id!==sumati&&id!==cpcb&&id!==royale&&id!==ochre)return false;
  // Only south and east faces project in the overview. The apartment has a
  // short return on its south side, which shouldn't get the whole elevation.
  const edge=m.edge??(id===royale?(front?(w>22?2:0):3):(front?0:1));
  const side=edge%2===1,night=m.night||0,lit=night>.35;
  const H=id===bhagat?122:id===sumati?109:id===cpcb?117:id===royale?188:114;
  const W=id===royale?[44,91,106,300,149,210][edge]:id===cpcb?(side?360:109):
    id===sumati&&side?136:id===ochre&&!side?148:100;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  const cream='#ece4d2',white='#fff9ea',stone='#b9ab98',taupe='#908374',ink='#24252a';
  const shadow='#30223748',dark='#161d26',steel='#656568',clay='#965636',leaf='#445833';
  function r(x,y,a,d,color){
    const u=X(x),v=Y(y),right=X(x+a),bottom=Y(y+d);
    if(u>=right||v>=bottom)return;
    g.fillStyle=color;g.fillRect(u,v,right-u,bottom-v);
  }
  function label(text,x,y,a,size,color){
    g.font='bold '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.fillText(text,X(x),Y(y),X(a));
  }
  function lip(x,y,a,d,color){
    r(x,y+d,a,2.5,shadow);r(x,y+d,a,1,'#372c3054');
    r(x,y,a,d,color);r(x,y,a,.8,'#fff9dd88');
  }
  function pipe(x,y,d){
    r(x,y,2.8,d,shadow);r(x,y,1.6,d,'#968874');r(x,y,.7,d,cream);
    for(let t=5;t<d-1;t+=19)r(x-.4,y+t,2.5,1,steel);
  }
  function pot(x,y){
    r(x-5,y,12,1,shadow);r(x-3,y-5,6,5,clay);r(x-4,y-5,8,1.5,'#df986d');
    r(x+1,y-4,2,4,'#6e4538');r(x-1,y-12,1,7,'#654734');
    for(let j=0;j<7;j++){
      const u=x+(j*3+x)%8-5,v=y-7-(j*5+x)%7-(x%3);
      r(u,v,4,3,leaf);r(u+1,v-1,3,2,j%2?'#67753e':'#94a34d');
    }
  }
  const glass=id===cpcb?['#494141','#63534b','#796959','#514848','#403c40']:
    ['#45565b','#6d7974','#484849','#57666a','#374149'];
  function window(x,y,a,d,panes,seed,grille=false){
    const on=lit&&seed%3===1;
    r(x-1,y-1,a+2,d+2,taupe);r(x,y,a,d,id===sumati?'#412e26':ink);
    for(let i=0;i<panes;i++){
      const u=x+1+i*(a-1)/panes,p=(a-1)/panes-1,t=(seed+i)%5;
      r(u,y+1,p,d-2,on?'#dfa871':glass[t]);
      r(u,y+2,p,d*.26,on?'#ffe5aa':'#bec6c336');
      if(t===1||t===3)r(u,y+1,p,d*.6,'#f7dfaf3a');
      if(t===0&&!on)r(u,y+2,p,d-4,'#181a21ab');
      if(id===cpcb&&seed%3===0){
        for(let v=2;v<d*.67;v+=2)r(u,y+v,p,1,'#dac2a34a');
      }
      if(t===2)r(u,y+d*.53,p*.63,d*.4,'#23232a65');
      r(u,y+1,.65,d-2,'#fffbe430');
    }
    r(x,y+1,a,2,shadow);r(x,y+d*.32,a,1,ink);
    if(grille){
      for(let i=3;i<d-1;i+=3)r(x,y+i,a,.7,'#201917d1');
      for(let i=2;i<a-1;i+=3)r(x+i,y,.6,d,'#241d1aab');
    }
    lip(x-1,y+d,a+2,1.2,stone);
  }
  function steps(x,y,a,count){
    for(let i=0;i<count;i++){
      r(x-i,y+i*2,a+2*i,2,'#806f61');r(x-i,y+i*2,a+2*i,1,'#cec2ad');
    }
  }
  function stilts(y,count){
    r(0,y,W,H-y,dark);r(0,y+7,W,H-y-10,'#39383c');
    r(0,H-5,W,5,'#726e6b');r(0,H-2,W,2,'#a39a8e');
    const dx=(W-4)/count;
    for(let i=0;i<count;i++){
      const x=i*dx;
      r(x+8,y+9,dx*.45,H-y-14,'#20252c');r(x+7,y+9,2,H-y-14,'#665f5c');
      r(x+6,y+4,10,1,lit?'#ffdda0':'#938c7d');
      if(lit)r(x+4,y+3,14,4,'#fcac5128');
      if(dx>=32&&i%3===1){
        // Only a little reflected light reaches the parked cars.
        const u=x+dx/2,v=H-6;
        r(u-11,v-1,22,2,'#151821');r(u-7,v-12,14,7,'#75777b');
        r(u-6,v-11,12,4,'#27313a');r(u-9,v-8,18,7,i%2?'#57555a':'#543a38');
        r(u-9,v-8,18,1,'#8e8781');r(u-3,v-5,6,2,'#a99e8f');
        for(const dx of [-8,5]){r(u+dx,v-7,3,2,'#a34334');r(u+dx,v-2,3,2,dark);}
      }
    }
    for(let i=0;i<=count;i++){
      const x=i*dx;
      r(x,y,4,H-y,stone);r(x,y,2.8,H-y,cream);r(x,H-5,4,5,steel);
    }
    r(0,y,W,3,shadow);
  }
  function bhagatFlats(){
    const left=stairLeft[edge],east=edge===1,south=edge===0;
    r(0,0,W,H,'#dfd0b4');
    if(left!==null){
      r(left,0,33,21,'#675b53');r(left+4,4,25,15,'#353339');
      if(east)for(let i=0;i<7;i++)r(left+5+i*3,16-i*1.7,4,2,'#a69985');
      for(const dx of [0,15,30])r(left+dx,0,3,21,cream);
      lip(left,0,33,3,stone);
    }
    lip(0,21,W,2.4,cream);
    r(0,24,W,4,'#beac94');r(5,24,2,69,stone);pipe(8,28,92);
    for(let j=0;j<2;j++){
      const y=30+j*30;
      r(13,y+2,39,23,'#bdac93');r(13,y+2,4,23,'#ad9a88');
      window(17,y+5,31,17,4,j+edge,true);
      if(south){
        r(61,y,30,23,'#948571');window(64,y+4,24,16,3,j+1);
        r(61,y+15,30,8,'#4b7265');
        for(let x=62;x<91;x+=3)r(x,y+15,.8,8,'#a5a588');
        lip(60,y+22,32,2,cream);
      }else window(65,y+4,22,14,3,j+1,true);
      lip(12,y,41,3,taupe);lip(60,y,32,3,taupe);lip(12,y+24,41,2,cream);
      r(58,y+3,1,22,'#fff7d963');
      if(!j)pot(south?69:34,y+24);
    }
    lip(0,89,W,3,taupe);
    if(east||south){
      r(3,93,94,29,'#413c39');r(7,96,85,24,south?'#45665a':'#26272b');
      r(7,96,85,7,shadow);
      if(east){
        for(let i=0;i<24;i++){
          const x=11+i*3.3;
          r(x,103,2.5,18,i%3?'#846654':'#78665b');
          r(x,103,.8,18,'#bb9f83');r(x,119-i%4,2,2,'#523d33');
        }
        for(const y of [102,106,117,120])r(10,y,80,1.2,'#39363a');
        r(49,102,2,19,ink);r(50,111,4,1.5,stone);
      }else{
        window(46,101,25,15,3,4,true);r(19,100,16,22,'#32292a');
        r(20,101,13,19,'#624337');steps(17,118,20,2);pot(40,121);pot(82,121);
      }
      for(let i=0;i<32;i++){
        const x=2+i*3;
        r(x,90,3,6,south?'#467459':'#80868a');r(x,90,1,6,south?'#78956e':'#bec5c2');
        r(x,95,2,2,south?'#274a3c':'#565454');
      }
      for(const x of [4,93])r(x,96,2,26,steel);
    }else{
      window(18,98,24,15,3,3,true);window(63,98,23,15,3,4,true);
    }
  }
  function guestHouse(){
    const east=edge===1;
    r(0,0,W,H,'#e9e5da');
    for(let x=3;x<W;x+=8)r(x,2,.6,103,'#93847347');
    for(let y=4;y<106;y+=5)r(0,y,W,.6,'#b6aa9457');
    lip(0,0,W,2,white);r(0,105,W,4,taupe);pipe(W-6,3,102);
    for(let j=0;j<3;j++){
      const y=13+j*31;
      if(j!==2||!east){
        const a=side?35:25;
        window(9,y+2,a,19,3,1+j,true);
        for(let k=1;k<a;k+=4)r(9+k,y+2,1.7,19,'#563423');
        lip(7,y,a+4,2,cream);
      }
      if(side){
        window(76,y,21,16,3,j+2,true);window(107,y,14,16,2,j+4,true);
        lip(74,y-1,49,1.5,white);
      }else{
        window(62,y,22,17,3,j+3,true);lip(60,y-1,26,1.5,white);
      }
      if(j<2)lip(0,y+24,W,2,cream);
    }
    // Narrow, full-height teak screen separates the tiled wings.
    const x=side?52:40;
    r(x,3,17,93,'#3b302f');
    for(let i=0;i<6;i++){
      r(x+1+i*2.6,4,1.7,90,'#72462e');r(x+1+i*2.6,4,.6,90,'#b2815c');
    }
    if(east){
      r(0,73,70,36,ink);r(1,76,63,28,'#312725');
      window(24,80,22,20,2,1);steps(21,101,27,4);
      for(const x of [3,61]){r(x,74,5,35,taupe);r(x,75,3,34,stone);}
      r(0,63,71,12,cream);lip(0,74,71,2,'#846956');
      label('Sumati',22,69,37,8.7,'#733723');label('सुमती',54,69,23,7.7,'#703922');
      for(const x of [11,16,55,60,78])pot(x,107-x%3);
      r(18,78,34,1,lit?'#ffe7a9':'#ae997e');
    }
  }
  function municipalHall(){
    const west=edge===3;
    r(0,0,W,H,'#e3dbca');lip(0,0,W,2,cream);
    stilts(85,side?9:3);
    for(const y of [7,45,81])lip(0,y,W,4,cream);
    const bays=side?[[9,27],[44,44],[100,30],[146,24],[185,41],[238,29],[298,23],[330,21]]:
      [[8,26],[45,20],[74,27]];
    for(let j=0;j<2;j++){
      const y=16+j*37;
      for(const [x,a] of bays){
        window(x,y,a,21,Math.ceil(a/6),x+j);
        r(x,y+13,a,.9,ink);lip(x-1,y+21,a+2,1.8,cream);
      }
    }
    if(side){
      pipe(138,6,76);pipe(232,6,75);
      r(271,1,22,82,stone);r(273,2,18,81,'#373335');
      for(let i=0;i<4;i++){
        const y=6+i*19;
        window(275,y,14,15,3,1+i);r(273,y+14,18,2,'#84725e');
      }
      for(const u of [5,93,176,268,294,356])r(u,10,2,70,shadow);
    }
    if(west){
      for(const [x,a,word] of [[211,80,'CENTRAL POLLUTION CONTROL BOARD'],[296,60,'REGIONAL DIRECTORATE PUNE']]){
        lip(x-1,78,a+2,9,'#4d5151');r(x,79,a,7,'#163951');
        label(word,x+a/2,82.5,a-3,5,white);
      }
      for(const x of [281,331,336])pot(x,116);
    }
    if(edge===0){
      steps(32,99,43,9);window(42,82,24,16,2,1);
      for(const x of [25,77]){r(x,77,5,40,cream);r(x,78,3,38,white);}
      lip(24,76,59,4,white);
      for(const x of [17,22,85,91])pot(x,116);
    }
  }
  function apartment(){
    const main=edge===5;
    r(0,0,W,H,'#d7b994');stilts(159,Math.ceil(W/42));
    lip(0,0,W,3,cream);
    const n=Math.ceil(W/50);
    const bays=main?[[4,57],[63,26],[116,33],[151,55]]:
      Array.from({length:n},(_,i)=>[i*W/n+2,W/n-4]);
    for(let j=0;j<5;j++){
      const y=7+j*30;
      for(let i=0;i<bays.length;i++){
        const [x,a]=bays[i];
        r(x,y,a,29,'#8a6854');r(x+3,y+2,a-7,25,'#b29170');
        if(a>43){
          // Set the sliding doors into a deeper, shaded balcony.
          const right=(i+j)%2;
          window(x+(right?6:17),y+3,a-23,21,3,i+2*j);
          const pier=x+(right?a-14:5);
          r(pier,y+1,9,24,'#87624a');r(pier,y+3,6,21,'#ab8060');
          r(pier+1,y+5,4,2,lit?'#fff1b1':'#d2bca1');
        }else window(x+5,y+4,a-11,20,2,i+j);
        r(x+1,y+2,a-3,5,shadow);
        if((j*3+i)%5===1)pot(x+a-10,y+26);
        // Glass balustrade with a thin bright top rail and recessed corner.
        r(x+2,y+17,a-4,10,'#799999aa');r(x+2,y+18,a-4,2,'#d6e4da72');
        for(let t=0;t<8;t++)r(x+11-t*.5,y+18+t,3,1,'#dcf3ef52');
        for(let t=4;t<a-3;t+=10)r(x+t,y+17,.8,10,'#3a4a4c');
        r(x+1,y+16,a-2,1.2,ink);r(x,y,2.4,27,white);r(x+a-3,y,3,27,cream);
        lip(x,y+26,a,4,white);
      }
    }
    if(main){
      r(90,2,25,157,'#472724');
      for(let i=0;i<8;i++){
        r(91+i*3,3,2,155,'#874433');r(91+i*3,3,.65,155,'#c08062');
      }
      for(let i=0;i<15;i++){
        r(155+i*3,68,3,9,i%2?'#47694c':cream);r(155+i*3,77,3,1,'#173634');
      }
      lip(4,156,74,10,'#3b302d');label('SERENADE ROYALE',41,161,67,6,lit?'#ffd292':'#ed9854');
      for(const x of [71,79,118,125])pot(x,187);
    }
  }
  function mustardHouse(){
    const mustard='#c59542';
    r(0,0,W,H,'#eadfc6');
    if(tankLeft[edge]!==null){
      const x=W*tankLeft[edge]/100,a=.12*W;
      r(x,3,a,12,'#292d33');r(edge===2?W-a/2:0,0,a/2,3,steel);
      r(x+3,4,a*.25,10,'#474d50');
      for(let i=4;i<15;i+=3)r(x,i,a,1,'#575757');
    }
    lip(0,15,W,4,mustard);pipe(5,19,93);
    const count=side?3:4,dx=W/count;
    for(let j=0;j<3;j++){
      const y=26+j*30;
      for(let i=0;i<count;i++){
        const u=i*dx+dx*.33;
        window(u,y,dx*.49,14,2,j+i);
        lip(u-2,y-2,dx*.49+4,2,mustard);
      }
    }
    r(W-5,19,4,95,mustard);r(0,109,W,5,taupe);
  }

  if(id===bhagat)bhagatFlats();
  else if(id===sumati)guestHouse();
  else if(id===cpcb)municipalHall();
  else if(id===royale)apartment();
  else mustardHouse();
  // Vertical rain marks and chipped render. Seed by face to avoid flicker
  // when street textures are evicted and redrawn.
  for(let i=0;i<W*.6;i++){
    const x=(i*47+edge*3)%(W-1),y=(i*91+id)%(H-6);
    r(x,y,.8,1+i%5,i%3?'#624b3817':'#f8efd323');
  }
  if(edge===1||edge===2)r(0,0,W,H,'#21304724');
  if(night)r(0,0,W,H,'rgba(14,24,46,'+night*.54+')');
  return true;
}
