const imperia=1389330264,H=266,spine=91;

// East runs south to north, west runs north to south.
export function imperiaRoofCut(id,i){
  if(id===imperia)return u=>(i===1||i===0&&u>=1-spine/414||i===2&&u<spine/414?0:12/H);
}

export function imperiaFacade(g,w,h,m,b,front){
  if(b.id!==imperia)return false;
  const edge=m.edge??(front?3:0),W=edge%2?176:414,night=m.night||0;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  const stone='#e2dfd2',ivory='#fff8e4',steel='#9b9ea0',ash='#676664';
  const iron='#3b3b40',coal='#20232b',black='#121920',light=night?'#ffdb91':'#f4eddb';
  function r(x,y,a,d,c){
    const u=X(x),v=Y(y),width=X(x+a)-u,height=Y(y+d)-v;
    if(width<1||height<1)return;
    g.fillStyle=c;g.fillRect(u,v,width,height);
  }
  function text(label,x,y,span,size,color){
    g.font='bold '+Math.max(4,Y(size))+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.fillText(label,X(x),Y(y),X(span));
  }
  function panels(x,y,a,d,c){
    r(x,y,a,d,c);
    for(let u=x+18;u<x+a;u+=18){
      r(u,y,1,d,'#161d2629');
      if(u<x+a-10)r(u+1,y,2,5+u%13,'#4628180d');
    }
    for(let v=y+12;v<y+d;v+=12)r(x,v,a,1,'#10182a24');
    r(x,y,1,d,'#fff9df66');r(x,y,a,1,'#fff9df59');
  }
  function pergola(x){
    const a=W-x;
    r(x,12,a,22,'#adbdc1');r(x,13,a,4,'#c0d7dc');
    r(x,25,a,6,'#848483');r(x,29,a,3,ash);
    for(let u=x;u<W-5;u+=12){
      r(u+2,13,3,19,'#24283399');r(u,13,3,19,stone);r(u,13,1,19,ivory);
    }
    r(x,12,a,2,stone);r(x,14,a,1,ash);
    r(x,30,a,9,stone);r(x,30,a,1,ivory);r(x,37,a,2,'#a7a091');
    r(x,39,a,2,coal);
    r(x+a*.15,16,a*.72,14,'#fff0ca30');
  }
  // A common reflection behind the individual panes keeps the skyline continuous.
  function glass(x,a,colour,bays){
    r(x,39,a,160,colour);
    for(let i=0;i<bays;i++){
      const u=x+a*i/bays,s=a/bays,k=(19*i+7)%13;
      const top=122+k*4;
      r(u,top,s,199-top,'#17293650');r(u+1,top-5,s*.55,5,'#17293643');
      for(let y=top+4;y<197;y+=6)r(u+1,y,s-3,1,'#95a9bc2b');
      for(let j=0;j<4;j++){
        const y=39+40*j,t=(k+7*j)%11;
        if(t===2||t===5)r(u,y,s,40,'#eefaff15');
        if(t===0||t===4){
          r(u+2,y+7,s-3,21,'#18222852');
          for(let v=y+9;v<y+28;v+=3)r(u+2,v,s-4,1,'#eff5ef48');
        }
        if(night&&t<3){
          r(u+1,y+5,s-2,29,'#efa959c7');r(u+2,y+7,s-4,2,'#fff1b5');
          r(u+3,y+21,s*.45,13,'#32201e80');r(u+1,y+11,s-2,3,'#fbd0987d');
        }else if(t%3===1)r(u+4,y+8,s*.44,1,'#f2e8d69d');
      }
      r(u,39,1,160,'#131e2be6');r(u+1,39,1,160,'#d5edff4f');
    }
    if(edge===2||edge===0){
      for(let y=41;y<175;y++){
        const u=(edge===2?307:273)-Math.floor((y-41)*.54);
        r(u,y,36,1,'#d6f5ff32');r(u+40,y,7,1,'#eef9ff4c');
        if(y<106)r(u-29,y,18,1,'#c7ecff21');
      }
      for(let j=0;j<15;j++){
        const u=(edge===2?210:168)+j%5*17;
        r(u,52+j*5,23+j%4*8,1,'#dbfbff27');
      }
    }
    for(let y=39;y<199;y+=40){
      r(x,y,a,5,'#08172265');r(x,y+31,a,8,'#17212b73');
      r(x,y+38,a,2,black);
    }
  }
  function canopy(){
    r(0,199,W,9,stone);r(0,199,W,2,ivory);r(0,207,W,1,steel);
    r(0,208,W,6,'#736b60');r(0,212,W,2,'#473e37');
    for(let x=10;x<W-5;x+=19)r(x,210,4,1,light);
  }
  function shop(x,y,a,n){
    const fabrics=['#a95148','#e6b051','#388581','#d5cac6','#867289','#be8741'];
    const d=260-y;
    r(x,y,a,d,'#372a29');
    for(let i=0;i<n;i++){
      const s=a/n,u=x+i*s;
      r(u+2,y+1,s-3,d-2,night?'#bf7841':'#987455');
      r(u+3,y+4,s-5,d-6,'#584437');
      r(u+s*.35,y+2,s*.3,1,light);
      if(i===1){
        r(u+5,y+4,s-9,d-4,'#28262a');
        r(u+s*.5,y+4,2,d-4,'#8d7464');r(u+s*.5-3,y+d*.5,1,7,light);
      }else if(i%2){
        r(u+s*.5-2,y+5,5,5,'#cfac81');
        r(u+s*.5-7,y+10,15,4,fabrics[i]);
        r(u+s*.5-5,y+11,11,d-12,fabrics[i]);
        r(u+s*.5-2,y+9,3,d-12,'#fad2957a');
        r(u+s*.5+1,y+10,1,5,stone);
      }else{
        for(let j=0;j<6;j++){
          const p=u+4+j*(s-8)/6;
          r(p,y+7,(s-8)/6,12+j%3,fabrics[(j+i*4)%6]);
          r(p,y+6,(s-8)/6,1,'#ccb193');
          r(p,y+9,1,10,'#29192362');
          for(let k=0;k<3;k++)r(p,253+2*k,(s-10)/6,1,fabrics[(i+j+k)%6]);
        }
        r(u+3,258,s-5,2,'#36272c');
      }
      r(u+2,y+1,s-3,d-2,night?'#ffca6614':'#42829947');
      r(u+4,y+1,2,d-2,'#c8eced52');r(u+9,y+1,5,d-2,'#c4ffff1c');
      r(u,y,1,d,steel);
    }
    for(let i=260;i<266;i+=2){r(x,i,a,1,stone);r(x,i+1,a,1,ash);}
  }
  r(0,0,W,H,iron);
  if(edge===2){
    // West, seen broadside from the Amar driveway.
    panels(0,0,spine,199,'#434349');
    r(5,13,36,11,coal);
    for(let y=14;y<24;y+=2)r(6,y,35,1,ash);
    pergola(spine);
    glass(71,327,'#527e91',18);
    r(71,39,121,160,'#07273688');
    for(let j=0;j<4;j++){
      const y=39+j*40;
      r(71,y,330,6,'#615d5b');r(71,y,330,1,steel);r(71,y+6,330,2,coal);
      r(71,y+8,330,2,'#10122245');
      r(71,y+35,330,3,'#484849');
    }
    for(const x of [53,69,402]){
      r(x,34,6,165,stone);r(x,34,1,165,ivory);r(x+6,34,4,165,'#1b1f26a8');
    }
    r(187,38,11,161,black);r(188,38,3,161,iron);r(198,38,3,161,'#08152677');
    r(322,39,79,160,coal);
    for(let j=0;j<4;j++){
      const y=39+j*40;
      r(326,y+3,71,35,['#85374b','#285665','#35603c','#a65764'][j]);
      r(326,y+3,71,1,'#ffefee80');r(326,y+35,71,3,'#350c2733');
    }
    canopy();
    r(0,214,W,52,coal);
    for(let x=5;x<124;x+=7){r(x,215,3,51,ash);r(x,215,1,51,steel);}
    for(let x=135;x<245;x+=22){
      r(x,216,20,44,'#324953');r(x+2,219,2,41,'#95b5bb');
      r(x+3,236,17,2,'#98acac');
      r(x+8,237,1,10,stone);
    }
    // Street-level furniture display behind the west glazing. Each bay
    // has a pendant, a timber plinth and one unbroken reflection.
    for(const x of [135,157,201,223]){
      const chair=x<180?'#35615c':'#ad6137';
      r(x+1,217,18,41,night?'#ab693d':'#8b8374');
      r(x+2,221,16,31,'#5c4439');r(x+2,246,16,7,'#a77a4c');
      r(x+10,217,1,11,iron);r(x+7,226,7,4,'#c49652');r(x+6,230,9,1,light);
      r(x+4,237,12,9,chair);r(x+3,242,14,5,chair);
      r(x+5,242,10,2,'#f5cb8a');r(x+6,238,3,4,'#ca9f65');
      for(const z of [5,14])r(x+z,247,1,4,black);
      r(x+1,252,18,1,stone);r(x+1,253,18,4,iron);
      r(x+1,217,18,41,'#4cb8dc28');
      for(let j=0;j<28;j++)r(x+15-Math.floor(j*.48),219+j,3,1,'#e4f7ff50');
    }
    r(133,213,112,5,coal);r(133,216,112,1,light);
    r(180,238,18,1,ivory);r(192,240,1,8,stone);
    panels(245,214,17,52,stone);shop(262,214,144,5);
    r(406,214,8,52,stone);
  }else if(edge===3){
    pergola(0);
    glass(5,72,'#537081',4);
    for(let y=39;y<199;y+=40){
      r(4,y,73,5,stone);r(4,y,73,1,ivory);r(4,y+5,73,3,iron);
    }
    r(0,35,6,164,stone);r(73,35,103,164,stone);
    r(79,39,91,155,coal);
    for(let x=80;x<169;x+=5){
      r(x,39,3,155,'#727675');r(x,39,1,155,'#daddda');
      r(x,39,3,5,'#1c202963');
    }
    r(139,49,21,13,black);
    for(let y=51;y<62;y+=3)r(140,y,19,1,ash);
    canopy();
    r(3,214,170,17,'#862f2e');r(3,214,170,2,'#611f24');r(3,230,170,1,'#ef9b7b');
    shop(4,231,168,5);
  }else if(edge===0){
    panels(0,12,142,187,'#bbbebf');
    glass(142,181,'#7295a6',10);
    for(let j=0;j<4;j++){
      const y=39+j*40;
      r(13,y+13,116,12,ash);r(13,y+13,115,10,black);
      r(14,y+22,114,1,'#60737c');r(13,y+25,116,1,ivory);
      for(let x=29;x<128;x+=17)r(x,y+14,1,9,iron);
      for(const i of [[1,6],[4,7,8],[2],[3,6]][j]){
        const x=142+Math.round(i*18.1);
        r(x,y+6,18,21,'#233540');r(x,y+8,18,13,'#638b9a');
        r(x,y+19,18,4,'#345562');r(x,y+21,18,1,steel);
      }
    }
    r(142,12,181,27,'#9faeb0');r(142,12,181,3,stone);
    for(let x=142;x<323;x+=18)r(x,15,1,24,ash);
    panels(323,0,91,213,iron);
    r(358,9,14,190,coal);
    for(let x=359;x<371;x+=3)r(x,10,2,188,'#b9b6a9');
    r(0,165,323,34,'#c6d9d9db');
    for(let x=0;x<323;x+=18){r(x,165,1,34,ash);r(x+1,165,1,34,stone);}
    canopy();
    r(0,214,W,52,'#191f26');r(0,251,W,15,'#373c40');
    for(let x=10;x<320;x+=63){
      r(x+20,219,15,1,light);r(x+36,222,5,33,iron);
      r(x,214,10,52,steel);r(x+8,214,4,52,ash);
      for(let y=245;y<260;y+=6)r(x,y,8,3,'#af843d');
    }
    for(let i=0;i<14;i++){
      r(339+i*5,259-i*3,6,3,ash);r(339+i*5,259-i*3,6,1,steel);
      r(339+i*5,214,1,45-i*3,stone);
    }
  }else{
    // Rear service bays continue the charcoal stair enclosure.
    panels(0,0,W,H,iron);
    for(let x=12;x<53;x+=5)r(x,12,2,187,steel);
    for(let y=39;y<199;y+=40){
      r(71,y+3,92,28,coal);
      for(let x=73;x<160;x+=18){
        r(x,y+6,16,23,'#42616c');r(x,y+7,16,3,'#233440');
        r(x,y+12,16,1,ash);
      }
      r(68,y+31,98,3,steel);r(68,y+34,98,2,coal);
    }
    r(6,214,51,52,coal);
    for(let y=217;y<264;y+=4)r(7,y,49,2,ash);
  }
  if(night){
    r(0,0,W,199,'rgba(16,24,47,'+night*.55+')');
    r(0,199,W,67,'rgba(16,24,47,'+night*.43+')');
    if(edge===2||edge===3){
      const x=edge===2?262:4;
      r(x,214,W-x-6,46,'#ffb05021');
      for(let u=x+9;u<W-15;u+=31)r(u,edge===2?216:233,12,2,light);
    }
  }
  if(edge===2||edge===3){
    const x=edge===2?spine:0;
    text('AVENUE IMPERIA',x+(W-x)*.51,23,(W-x)*.91,x?21:17,night?'#ffce88':'#612327');
    if(edge===3){
      text('फॅबइंडिया',40,223,67,13,ivory);text('FABINDIA',124,223,87,15,ivory);
    }else{
      text('VCN WORKSPACE',361,59,71,10,ivory);
      text('Femcare',361,94,61,13,ivory);
      text('Fertility',361,106,51,10,ivory);
      text('ORGANIC',361,134,61,11,'#fffbd8');
      text('INDIA',361,146,41,10,'#f3d086');
      text('FABINDIA',361,179,66,12,ivory);
    }
  }
  return true;
}
