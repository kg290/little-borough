// South-facing shop windows east of Icon Tower. The same drawing fits
// the street and overhead views, including the higher-density sign faces.
export function ranadeFacade(g,w,h,m,b,front){
  const plaza=b.id===359786407,capital=b.id===1462856901;
  if(!plaza&&!capital&&b.id!==359786503)return false;
  const main=m.edge===undefined?front:m.edge===0;
  const W=main?(plaza?62:capital?143:63):w,H=plaza?109:capital?167:173;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  const night=m.night||0,lit=night>.35;
  const black='#101923',ink='#202631',white='#fffdf2',ivory='#ede9dc',silver='#abb0b2';
  const sky='#abd0df',tan='#c5a984',brass='#a47936',gold=lit?'#ffdb81':'#e7b950',steel='#707a83';
  function r(x,y,a,d,color){
    const u=X(x),v=Y(y),right=X(x+a),bottom=Y(y+d);
    if(u>=right||v>=bottom)return;
    g.fillStyle=color;g.fillRect(u,v,right-u,bottom-v);
  }
  function label(word,x,y,span,size,color,style='bold',slope=0){
    g.font=style+' '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';
    if(slope&&g.rotate){
      g.save();g.translate(X(x),Y(y));g.rotate(Math.atan(slope*h*W/(w*H)));
      g.fillText(word,0,0,X(span));g.restore();
    }else g.fillText(word,X(x),Y(y),X(span));
  }
  function dusk(){
    if(!main)r(0,0,W,H,'#1e273e2e');
    if(night)r(0,0,W,H,'rgba(13,24,45,'+night*.59+')');
  }
  // Projected buildings and room lights run behind the mullions. Several
  // small panes share a reflection so the shop reads as one sheet of glass.
  function glass(x,y,a,d,count,rows=1){
    const dx=a/count,dy=d/rows;
    r(x,y,a,d,capital?'#70685d':'#344e67');
    r(x,y,a,d*.35,capital?'#504e4d':'#1d324c');
    let seed=(b.id+x*199+y*271)|0;
    for(let i=0;i<count;i++){
      const u=x+i*dx,t=(Math.floor(i/3)*11+7)%13;
      const base=d*(.64+t*.016);
      r(u,y+base,dx,d-base,capital?'#363639':'#162737');
      if(i%3===1)r(u+1,y+base-1.5,dx*.6,2,'#1d242b8f');
      for(let p=base+2;p<d-1;p+=4)r(u+1,y+p,dx-2,.7,'#ffffff1c');
      for(let j=0;j<rows;j++){
        const v=y+j*dy;
        seed=Math.imul(seed,1664525)+1013904223|0;
        const k=seed>>>27;
        if(k<12)r(u,v,dx,dy,'#151b2929');
        else if(k>26)r(u,v,dx,dy,'#e1efe920');
        if(lit&&k<7){
          r(u+1,v+1,dx-1,dy-2,k<4?'#e6c891':'#a3bdc6');
          r(u+2,v+2,dx-3,1,'#fff4c5');
          r(u+1,v+dy*.7,dx-1,dy*.3,'#2726347d');
        }
      }
      r(u,y,1,d,black);r(u+1,y,.5,d,'#e8f8ff40');
    }
    for(let j=0;j<rows;j++){
      r(x,y+j*dy,a,1,ink);r(x,y+j*dy+1,a,.5,'#e8f8ff38');
    }
    r(x,y+d-1,a,1,black);
  }
  function shutter(x,y,a,d){
    r(x,y,a,d,'#c1c3c1');
    for(let j=0;j<d-1;j+=2){
      r(x,y+j,a,1,'#c8cac7');r(x,y+j+1,a,.5,'#b3b6b5');
    }
    r(x,y,2,d,'#5d6367');r(x+a-2,y,2,d,steel);
    r(x,y,a,2,'#35353566');r(x,y+d-2,a,1,steel);
  }
  function shrileela(){
    r(0,0,W,H,ivory);glass(3,3,56,42,7,2);
    for(let i=0;i<22;i++){
      const x=4+i*2.5;
      r(x,2,2,42,'#ccbfa7');r(x,2,1,42,'#fff7df');r(x+2,2,.5,42,'#786a58');
    }
    for(const y of [4,17,30,42]){
      r(2,y,58,1.5,'#4d4845a1');r(2,y,58,.5,white);
    }
    for(const x of [0,58]){
      r(x,0,4,109,'#bbb5a8');r(x,0,2.5,109,'#f9f1dc');
    }
    r(1,43,60,38,'#804332');r(2,44,58,35,'#98513b');
    for(let i=3;i<58;i+=7)r(i,44,2,35,'#f4a36c13');
    r(2,79,58,2,'#422821');shutter(3,81,37,28);
    glass(41,81,18,28,2);
    r(41,82,18,3,'#805b40');r(41,105,18,4,'#918877');
    for(const x of [42,57])r(x,84,1,21,'#cda779');
    r(51,92,1,7,brass);
    dusk();
    // White spiral and small legacy line above the Marathi wordmark.
    for(let j=0;j<44;j++){
      const a=.3+j*.18,d=5.3-j*.076;
      r(27+Math.cos(a)*d,49+Math.sin(a)*d,1.4,1.3,white);
    }
    r(27,49,5,1,white);label('LEGACY',47,49,15,4,white);
    label('गिरिजा',31,64,42,12,white);label('ज्वेलर्स',31,75,33,8,white);
    if(lit)r(43,84,14,1,'#ffdd92');
  }
  function necklace(x,y,a,drop){
    // Closely spaced strands sag into a central pendant.
    for(let i=0;i<=a;i+=.5){
      const t=i/a,fall=4*t*(1-t)*drop;
      r(x+i,y+fall,.6,1,brass);
      r(x+i,y+fall-.5,.6,.5,gold);
      if(Number.isInteger(i))r(x+i,y+fall*1.24,.8,.8,i%3?gold:brass);
    }
    const u=x+a/2,v=y+drop*1.24;
    r(u-1,v,3,3,brass);r(u,v,1,4,gold);r(u,v+1,1,1,white);
  }
  function ranade(){
    r(0,0,W,H,'#b99973');r(0,0,143,19,'#393432');
    for(let x=10;x<137;x+=7.5)r(x,0,6.5,19,'#504944');
    r(10,19,132,53,'#393432');
    for(let i=0;i<17;i++){
      const x=10+i*7.5;
      r(x,19,.75,53,'#211e1d');r(x+1,19,6.5,53,i%3?'#443c38':'#4d4440');
      if(lit&&i%4===1)r(x+1,31+i,6,9,'#deb57e');
    }
    for(const y of [30,41,52,63])r(10,y,127,.5,'#34302d');
    r(0,17,143,3,tan);r(0,19,143,1,'#866d51');
    r(0,15,10,85,tan);r(0,15,2,85,'#f1d7ad');r(8,15,2,85,'#896e58');
    r(137,1,6,71,tan);r(137,2,1,70,'#f4dfb9');
    for(let x=0;x<143;x++){
      const y=15-Math.floor(x*15/142);
      r(x,y,1,4,'#b79169');r(x,y,1,1,'#f1d6aa');r(x,y+3,1,1,'#634e3e');
    }
    for(const [x,y] of [[18,20],[56,31],[116,20],[86,42],[41,53]]){
      r(x,y,7,10,'#100f10');r(x,y,6,6,'#8c7f6f');r(x,y+6,6,1,'#d1c8ad');
      r(x+1,y+1,5,4,'#6f675e');
    }
    r(0,71,143,30,'#ac7b23');r(1,72,141,27,'#10449e');
    r(1,73,141,1,'#4474be');r(0,99,143,1,'#ebc35d');
    r(0,135,143,3,'#b9bbb9');shutter(22,137,121,30);
    r(0,137,22,30,'#872052');r(1,138,20,27,'#a41f61');
    r(112,140,23,24,'#382520');r(113,141,21,22,'#57382c');
    for(let j=0;j<3;j++){
      for(let k=0;k<52;k++){
        const a=k*Math.PI/26;
        r(122+j+Math.cos(a)*7,150+2*j+Math.sin(a)*6,1,1,k%4?gold:'#fff2ad');
      }
    }
    dusk();
    if(lit)r(1,72,141,27,'#165cdb62');
    r(0,101,143,34,lit?'#e5dac7':white);
    for(let x=0;x<143;x+=12)r(x,102,.5,33,'#cabdb330');
    r(3,111,23,18,'#292a2c');r(4,112,21,16,'#3a3939');
    for(const x of [41,99]){
      r(x,111,18,18,brass);r(x+.5,111.5,17,17,gold);
      glass(x+1,112,16,16,2);r(x,129,18,1,'#cebeaf');
      if(lit)r(x+1,112,16,1,'#ffe9b5');
    }
    label('बेल्लो',34,87,40,15,white);
    label('Bello',79,83,38,15,white);label('by LIVSPACE',119,83,39,6,white);
    label('Modular Kitchens & Wardrobes',99,94,78,5,white);
    const ruby='#852346';
    label('पं. ना. गाडगीळ',72,107,57,8,ruby);
    label('P.N.GADGIL',21,132,37,6,ruby);label('Exclusive',51,132,21,5,ruby,'italic bold');
    label('PNG',11,144,14,6,white);
    for(const drop of [6,9,12])necklace(59,114,39,drop);
    for(let i=0;i<5;i++)necklace(59+i*8,114+[0,5,7,7,5][i],7,3);
    for(let x=63;x<=95;x+=2){
      const t=(x-59)/39,y=114+4*t*(1-t)*14.88;
      r(x,y,.8,1.8,brass);r(x-.5,y+1.5,1.8,1.2,gold);
    }
    r(77,129,4,3,brass);r(78,130,2,2,ruby);r(78,132,2,1,gold);
  }
  function ariaTower(){
    r(0,0,W,H,sky);r(0,12,63,161,ivory);
    for(let x=0;x<63;x++){
      const y=12-Math.floor(12*x/62);
      r(x,y,1,15,ivory);r(x,y,1,1,white);r(x,y+13,1,2,'#a49d90');
    }
    // Circular opening in the inclined cap.
    for(let y=-4;y<=4;y++){
      const d=Math.round(Math.sqrt(16-y*y));
      r(53-d,9+y,2*d+1,1,'#6f747b');
      r(54-d,9+y,2*d-1,1,'#304052');
    }
    for(let j=0;j<6;j++){
      const y=23+18*j;
      glass(0,y,63,16,9,1);
      r(28,y,8,16,'#05122066');r(36,y,3,16,'#08131f4d');
      // Each slab folds back at the central reveal.
      for(let k=0;k<9;k++){
        const u=k*7,v=y+15-Math.abs(4-k)*.5;
        r(u,v,7,4,k<4?'#e9e4d9':'#cecabe');
        r(u,v,7,1,white);r(u,v+3,7,1,'#817e7b');
      }
    }
    r(0,130,63,14,'#86243e');r(0,143,63,1,'#edb941');
    r(0,144,63,29,'#471722');glass(4,145,55,28,6);
    for(const x of [0,18,40,58]){
      r(x,144,5,29,'#591c28');r(x+1,144,2,29,'#9d2e39');
    }
    r(23,145,17,3,'#ce9e5a');
    for(const x of [30,33])r(x,157,1,6,silver);
    dusk();
    label('ARIA TOWER',24,14,41,7,lit?white:black,'bold',-.19);
    r(7,98,49,11,lit?'#d53532':'#b4292b');
    label('ACCIOJOB',32,103,43,8,white);
    label('पंजाब नॅशनल बँक',14,138,25,7,'#ffdd61');
    label('punjab national bank',45,137,34,6,'#ffdd61');
    if(lit)r(24,147,15,1,'#ffe5a8');
  }
  function side(){
    r(0,0,W,H,capital?tan:ivory);
    if(plaza){
      glass(0,2,W,37,Math.round(W/9),3);
      const span=W/4;
      for(let x=0;x<4;x++)for(let j=0;j<2;j++){
        const u=x*span,y=43+j*32;
        r(u+2,y,span-4,29,'#b0ada5');r(u+3,y+1,span-5,26,'#817d79');
        glass(u+5,y+4,span-9,21,3);r(u+1,y+28,span-2,2,white);
      }
    }else if(capital){
      const n=Math.max(2,Math.round(W/34)),span=W/n;
      for(let i=0;i<n;i++){
        const x=i*span;
        r(x,2,1,H-2,'#8d7257');
        glass(x+3,8,span-6,152,3,6);
        for(let j=0;j<5;j++){
          const y=11+29*j;
          r(x+3,y,span-6,24,'#e6d3b6');r(x+5,y+2,span-10,20,'#806852');
          glass(x+6,y+3,span-12,18,2);
          r(x+3,y+23,span-6,2,'#6e5747');
        }
      }
    }else{
      const count=Math.max(3,Math.round(W/11));
      for(let j=0;j<7;j++){
        const y=8+23*j;
        glass(0,y,W,18,count);
        r(0,y+18,W,1,white);r(0,y+21,W,2,'#aba99f');
        if(j===1||j===3||j===4){
          const x=Math.floor(W*(j===1?.3:j===3?.7:.49));
          r(x,y+11,11,7,ink);r(x-1,y+10,11,7,silver);r(x,y+11,9,5,white);
          r(x+1,y+11,5,5,steel);r(x+2,y+12,3,3,ink);
          r(x+7,y+12,1,3,steel);
        }
      }
    }
    dusk();
  }
  if(!main)side();
  else if(plaza)shrileela();
  else if(capital)ranade();
  else ariaTower();
  return true;
}
