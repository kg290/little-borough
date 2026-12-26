// Both buildings are west of the side road. Their east elevations run
// south to north in the renderer's normalized footprint order.
export function bizBayFacade(g,w,h,m,b,front){
  const ellora=b.id===652379168;
  if(!ellora&&b.id!==359770208)return false;
  const main=m.edge===undefined?!front&&w>75:m.edge===(ellora?10:8);
  const night=m.night||0;
  const coal='#242932',ivory='#f7f0d9',white='#eef2ef';
  g.fillStyle=ellora?'#51555c':'#cdc5b5';
  g.fillRect(0,0,w,h);
  // Draw in the proportions of each elevation, snapping adjoining edges
  // onto the same texel in the smaller overhead texture.
  const width=ellora?206:250,height=ellora?144:196;
  const X=x=>Math.round(w*x/width),Y=y=>Math.round(h*y/height);
  function block(x,y,a,d,ink){
    g.fillStyle=ink;
    g.fillRect(X(x),Y(y),X(x+a)-X(x),Y(y+d)-Y(y));
  }
  function word(text,x,y,span,size,ink,script=false){
    g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
    g.font=(script?'italic bold ':'bold ')+Math.max(4,Y(size))+'px '+(script?'Georgia,serif':'"Nirmala UI","Segoe UI",sans-serif');
    g.fillText(text,X(x),Y(y),X(span));
  }
  function dusk(){
    if(night)block(0,0,width,height,'rgba(18,27,46,'+night*.71+')');
  }
  function glazing(x,y,a,d,n){
    block(x,y,a,d,coal);
    for(let i=0;i<n;i++){
      const u=x+1+i*(a-1)/n,pane=(a-1)/n-1,k=(i*31+y*7)%11;
      const lit=night>.35&&k<3;
      block(u,y+1,pane,d-2,lit?'#ffdb91':k%3?'#77a5bd':'#8eb7ca');
      block(u,y+1,pane,2,'#21384866');
      block(u,y+d*.56,pane,d*.44-1,lit?'#bb794b':'#49758b');
      block(u,y+2,1,d-3,'#d3edee66');
      if(k<6)block(u+1,y+d*.4,pane*.52,d*.57,'#273f5269');
      if(lit)block(u+1,y+2,pane-2,1,'#fff7d0');
      if(k===7||k===8)for(let j=3;j<d-1;j+=2)block(u,y+j,pane,1,'#d7dedc7a');
    }
  }
  function entrance(x,y,a){
    block(x,y,a,height-y,coal);
    for(let i=0;i<5;i++){
      const u=x+i*a/5;
      block(u+1,y+1,a/5-2,height-y-5,i===2?'#151f2a':'#3d5462');
      block(u+1,y+2,a/5-2,3,'#72939e');
      if(i!==2)block(u+2,y+6,2,height-y-10,'#aebfbb80');
      block(u+3,y+1,a/5-6,1,night>.3?'#ffdb8e':'#d9d2b6');
    }
    for(let i=0;i<3;i++){
      block(x,y+(height-y)-6+i*2,a,1,'#b2afa4');
      block(x,y+(height-y)-5+i*2,a,1,'#706f6e');
    }
  }
  function bank(x,y,a,accent){
    entrance(x,y,a);
    const lamp=night?'#ffde92':'#dae7df',u=x+a*.05,v=height-7;
    // Cash machine with a recessed screen, lobby chairs and teller desks.
    block(u,v-13,7,13,'#172838');block(u+.5,v-12,6,12,ivory);
    block(u+.5,v-12,6,2,accent);block(u+1.3,v-9,4.4,3,coal);
    block(u+2,v-8.4,3,1.55,'#64aebd');block(u+1.3,v-5,4.4,1,'#2f3a3e');
    block(u+.5,v-3,6,3,'#a8a7a2');
    for(const j of [1,3,4]){
      const left=x+j*a/5+1.4,span=a/5-2.8;
      block(left,y+3,span,1,lamp);block(left,v-3,span,3,'#27333e');
      if(j===1){
        for(let i=0;i<3;i++){
          const chair=left+i*span/3;
          block(chair,v-5,span/3-1,3,accent);block(chair,v-2,span/3,1,ivory);
        }
      }else{
        block(left,v-5,span,5,'#878382');block(left,v-5,span,1,ivory);
        block(left+1,v-8,5,3,'#102331');block(left+2,v-8,3,1,'#6cb2c3');
        block(left+span-2,v-7,1,2,'#cf993d');
      }
      block(left+1,y+4,1.6,v-y-4,'#c3e3e741');
    }
    for(const d of [-1,1])block(x+a/2+d,v-9,1,6,ivory);
  }
  function foodWindow(x,a,bakery){
    const frame=bakery?'#704149':'#653627',warm=bakery?'#e6ad8c':'#ba6b39';
    const lamp=night?'#fff2a3':'#ffe0ad';
    for(const left of [x+.8,x+a*.61]){
      const span=a*.37;
      block(left,175,span,15,frame);block(left+.8,176,span-1.6,12,warm);
      block(left+1,176,span-2,1,lamp);block(left+1,178,span-2,9,'#483237');
      if(bakery){
        // Chocolate, berry and cream cakes in a two-shelf glass case.
        for(let j=0;j<2;j++)for(let i=0;i<3;i++){
          const u=left+1.5+i*(span-2)/3,v=180+j*4;
          block(u,v,2.7,1.8,['#b56a46','#e28b8a','#fcdf9d'][(i+j)%3]);
          block(u,v-.4,2.7,.72,ivory);block(u+.7,v-1.2,.8,.8,'#d22343');
        }
        for(const y of [182,186])block(left+.6,y,span-1.2,.8,lamp);
        block(left+.8,187,span-1.6,2,'#dcad9c');
      }else{
        // Backlit spice tins and steel serving pots.
        for(let i=0;i<4;i++){
          const u=left+1.5+i*2.3;
          block(u,179,1.55,2,i%2?'#dfb449':'#d0704a');block(u,178.5,1.55,.65,ivory);
        }
        block(left+1,181,span-2,.74,lamp);block(left+1,186,span-2,3,'#a05c35');
        for(const u of [left+1.7,left+6.1]){
          block(u,183,3.5,3,'#a2aaa4');block(u+.4,183,.8,3,ivory);
          block(u-.4,182.6,4.4,.8,'#dbd7c0');block(u+1,182,1.3,.7,coal);
        }
      }
      block(left+1.8,176,1,13,'#c3e3e744');
    }
    const mid=x+a/2;
    block(mid-2.6,176,5.2,13,'#4e4440');block(mid-2.4,177,4.8,5,'#789092');
    block(mid-2.4,183,4.8,1,ivory);block(mid-1,181,.8,6,lamp);
  }
  function corner(span,tint){
    block(0,0,span,height,coal);
    block(0,0,span,7,white);block(0,6,span,1,'#bac7cd');
    for(let j=0;j<5;j++){
      const y=9+j*22;
      block(0,y+1,span,19,tint);
      block(0,y+1,span,3,'#182e4d61');
      block(0,y+13,span,1,coal);
      block(0,y+14,span,6,'#13273b55');
      block(0,y+15,span,1,'#c3eafa4d');
      block(0,y+1,span*.1,19,'#d7f6ff63');
      block(span*.9,y,span*.1,21,'#13273b7a');
    }
    // The stilt floor is open. Recessed supports sit in shadow behind it.
    block(0,119,span,22,'#171d25');block(0,129,span,12,'#2c3238');
    block(0,120,span,2,'#61636a');block(0,139,span,3,'#797675');
    if(main){
      block(5,124,6,1,'#dfd6b6');block(8,129,2,10,'#5f5e61');
      block(2,121,3,20,'#848486');block(2,121,1.5,20,'#bebcb5');
    }
  }
  if(ellora&&m.edge>=2&&m.edge<=9){
    // Each narrow segment is one pane. Only the last sliver is on edge 10.
    const tint=['#304664','#3c6585','#5a95ba','#9dc4d1','#73aec3','#497b9b','#35536d','#293f54'][m.edge-2];
    corner(width,tint);
    if(m.edge===9)block(54,121,29,20,'#8c8989');
    if(m.edge===4||m.edge===8)block(32,121,64,20,'#817e7e');
    dusk();return true;
  }
  if(w<12){
    block(0,0,width,5,white);block(0,5,width,2,coal);
    block(0,8,width,height-10,ellora?'#43667a':'#a89d8d');
    block(0,8,width*.25,height-10,'#fcf4e459');
    dusk();return true;
  }
  if(ellora){
    for(let y=6;y<141;y+=7){
      block(0,y,width,1,'#30333b');
      block(0,y+1,width,.5,'#828386');
      for(let i=0;i<6;i++)block(i*36+y%2*18,y+1,.5,6,'#383e47');
    }
    block(0,0,width,4,'#80848a');
    block(0,4,width,2,coal);
    if(!main){
      const bays=m.edge===1?3:m.edge===11?6:15;
      for(const y of [15,39,63,87,111])glazing(7,y,190,15,bays);
      dusk();return true;
    }
    corner(15,'#446278');
    for(const x of [5,10])block(x,9,.5,110,coal);
    block(15,0,6,120,'#bdbdb7');block(15,0,1,120,white);
    block(19,0,2,120,'#86888b');block(21,0,1,120,coal);
    block(15,120,5,21,'#bbb9af');block(18,120,2,21,'#727377');
    block(22,4,3,102,'#14152437');block(115,4,3,102,'#14152432');
    for(let j=0;j<7;j++)block(22+j*13,6,5,3+j%3*4,'#20212a1c');
    // Four small grille windows in the broad granite wall, above the spa.
    for(const y of [12,35])for(const x of [41,78]){
      block(x-1,y-1,19,20,'#32373e');block(x,y,17,17,'#19222b');
      block(x+1,y+2,15,13,night&&x===41&&y===35?'#daa26b':'#344455');
      for(let i=0;i<4;i++){
        block(x+1+i*4,y,1.5,17,ivory);block(x+2.5+i*4,y,.5,17,'#777d82');
      }
      block(x,y,17,1,white);block(x,y+16,17,1,ivory);
      block(x-1,y+17,19,1,'#9d9c95');
    }
    // Faded medical advertising above Equitas, with no invented tenant.
    block(24,76,91,30,coal);block(25,77,89,28,'#ccbeb0');
    block(25,77,89,4,'#945358');block(25,102,89,3,'#904e52');
    block(28,83,19,17,'#ad928a');block(35,85,4,12,ivory);block(31,89,12,4,ivory);
    block(50,83,52,3,'#884b50');
    for(let i=0;i<4;i++){
      block(50,88+i*3,27-i*2,1,'#866d69');block(81,88+i*3,25-i*3,1,'#886962');
    }
    bank(20,119,98,'#b52b40');
    for(let x=24;x<112;x+=19)block(x,130,15,1,'#f4eada70');
    // The office entrance sits in a separate dark recess between fin banks.
    block(118,0,68,144,'#191d24');
    for(let i=0;i<4;i++){
      const y=10+i*23;
      block(129,y,43,17,'#0d121b');
      for(let j=0;j<5;j++){
        const x=130+8*j;
        block(x,y+3,7,11,night&&i+j===4?'#bc8159':'#334451');
        block(x,y+4,7,1,'#dce7e666');block(x,y+11,7,3,'#16182b7e');
      }
      block(129,y+16,43,1,'#87817c');
      block(136,y+17,25,5,i%2?'#504c49':'#3c434e');
      block(138,y+18,5,3,i%2?'#c09564':'#8eb8c2');block(145,y+19,13,1,ivory);
      block(190,y,12,13,'#191f27');
      for(let j=0;j<5;j++)block(190,y+2+j*2,12,.5,'#909495');
    }
    for(const [x,n] of [[118,4],[172,5]])for(let i=0;i<n;i++){
      const u=x+i*2.75;
      block(u,1,1.75,140,'#9399a0');block(u,1,1,140,white);
    }
    entrance(129,119,43);
    for(let j=0;j<3;j++)block(190,110+8*j,12,5,'#292f36');
    dusk();
    if(night){
      for(const x of [5,26,45,65,84,103,132,148,164]){
        block(x,121,6,1,'#ffdfa0');block(x,122,6,4,'#f8ad6440');
      }
      for(let i=0;i<4;i++)block(162-i*8,14+i*23,7,1,'#ffdea3');
    }
    block(0,8,15,7,'#bfc0ba');word('GARGI INN',7.5,11.5,14,4,'#6b1c31');
    block(32,9,74,13,'#44324a');block(33,10,72,11,'#fff3df');
    block(36,14,8,3,'#c3546d');block(39,11,2,9,'#c3546d');
    word('NOVA IVF',69,16,44,9,'#722955');
    block(93,10,12,11,'#853458');word('5F',99,16,10,7,ivory);
    block(124,9,56,13,'#1c1b23');block(125,10,54,1,'#d8b989');
    word('MACHU',146,16,34,8,'#f6d6a0',true);word('6F',172,16,9,6,ivory);
    block(30,57,78,17,'#172327');block(31,58,76,15,'#263a3f');
    word('MystyQ',58,65,48,12,'#e7c787',true);word('THE SPA',93,68,21,5,ivory);
    block(20,106,98,13,'#faf6ec');
    block(20,107,37,11,'#b52b40');block(84,107,34,11,'#b52b40');
    word('इक्विटास',38.5,113,31,7,white);
    word('Equitas',70.5,111,25,7,'#154680');
    word('Small Finance Bank',70.5,116,24,3,'#154680');
    word('Baner',101,113,24,6,white);
    block(128,102,53,9,'#25232a');word('एलोरा प्राईड',154.5,107,45,7,ivory);
    block(128,111,53,8,'#643d32');word('ELLORA PRIDE',154.5,115,48,6,white);
    return true;
  }

  // Continuous stone spandrels over the shop podium at Baner Biz Bay.
  const north=m.edge===9,panes=north?7:main?26:Math.max(3,Math.round(w/11));
  block(0,0,width,9,coal);block(0,1,width,1,'#787d81');
  for(let j=0;j<7;j++){
    const y=10+22*j;
    block(0,y,width,21,'#ded5be');
    for(let i=0;i<panes;i+=2)block(i*width/panes,y,north?3:1,8,'#b6ab99');
    block(0,y+1,width,1,'#f7efde');
    block(0,y+6,width,2,'#938675');
    if(!main&&!north){
      glazing(3,y+8,244,14,panes);
      continue;
    }
    // The same black-framed ribbon wraps the short north return.
    const pitch=width/panes,bar=north?4:1;
    block(0,y+8,width,14,'#141c25');
    for(let i=0;i<panes;i++){
      const x=i*pitch+bar,d=pitch-bar,k=(i*17+j*23+i*j*3)%31;
      const lit=night>.35&&k%8===0;
      block(x,y+9,d,12,lit?'#ffc888':k%3?'#568fb3':'#7cafca');
      block(x,y+9,d,2,'#182c3c64');block(x,y+16,d,5,'#1d35476b');
      block(x,y+10,bar,10,'#d2f2fa55');
      if(k%5===1){
        const drop=3+k%7;
        block(x,y+9,d,drop,'#bfbfb0');
        for(let z=1;z<drop;z+=2)block(x,y+9+z,d,.5,'#767e81');
      }else if(k%7===2){
        block(x,y+9,d,6,'#172731');
        block(x,y+10,d,2,'#3e5e74');block(x,y+12,d,1,'#91b6c6');
      }else if(lit)block(x+bar,y+10,d-2*bar,1,ivory);
    }
    const count=north?2:9;
    for(let i=0;i<count;i++){
      const x=north?44+103*i:15+27.5*i;
      const n=(i+j)%3===0?5:3;
      for(let k=0;k<n;k++){
        const u=x+bar*(k-(n-1)/2)*1.5;
        block(u,y+8,bar*1.5,14,'#1b304678');
        block(u,y+8,bar*.75,13,'#d9dcd7');
      }
    }
  }
  if(!main){
    block(0,164,width,32,'#888686');glazing(6,166,238,25,panes);
    dusk();return true;
  }
  bank(0,173,68,'#153969');bank(68,173,67,'#087cad');
  entrance(135,164,45);entrance(180,173,37);entrance(217,174,33);
  foodWindow(180,37,true);foodWindow(217,33,false);
  for(const x of [136,152,174]){
    block(x,143,6,48,'#948977');block(x,143,4,48,'#e1d4ba');block(x,143,1,48,ivory);
    block(x,185,5,5,'#a29387');
  }
  for(let i=0;i<5;i++){
    block(155,148+i*4,16,3,i%2?'#312d32':'#6c5b4c');
    block(157,149+i*4,9,1,'#d6c8ad');
  }
  // Slatted wood, a recessed acoustic door and amber glass distinguish
  // the studio lobby from the five adjoining glazed retail entrances.
  block(154,164,20,27,'#332427');
  for(let i=0;i<7;i++){
    block(154+i*2.87,164,1.78,27,'#a16545');
    block(154+i*2.87,164,.58,27,'#e6a45e');
  }
  block(157,175,14,16,'#211f25');
  block(158,176,8,15,'#673e31');block(159,177,6,6,'#293d43');
  block(159,177,6,1,'#cfbf91');block(164,183,1,5,ivory);
  block(167,176,3,14,night?'#ffc671':'#94795a');
  block(167,179,3,1,'#4b3026');block(167,185,3,1,'#4b3026');
  block(142,165,10,25,'#312525');block(143,166,8,23,'#683e27');
  for(const x of [143,149]){
    block(x,166,2,19,'#956240');block(x,169,2,3,'#ffdc95');
  }
  for(let j=0;j<3;j++){
    block(144,175+j*2,6,1.4,'#b5b5a9');block(145,175+j*2,3,.62,white);
  }
  block(143,181,8,1.3,ivory);block(143,183,8,6,'#4c3734');
  for(let j=0;j<4;j++)block(143+j*2,183,.8,6,'#d1a36e');
  dusk();
  block(153,165,22,10,'#243430');block(153,165,22,1,'#cc9254');
  word('B-102',164,168.15,19,4.6,'#f3d397');
  word('STUDIO',164,172.4,20,4.2,ivory);
  if(night){
    block(157,175,14,1,'#ffe997');block(167,176,3,13,'#ffc05fa1');
    for(const x of [5,40,71,106,140,183,207,224,239])
      block(x,175,7,1,'#ffdc9b');
  }
  block(0,54,width,8,'#22252d');
  word('BANER BIZ BAY',54,58,84,6,white);word('बाणेर बिझ बे',205,58,66,6,white);
  block(60,98,57,8,'#304761');word('CLOUD INTELLECT',88,102,54,5,white);
  block(173,76,32,8,'#b22831');word('Nilons',189,80,28,7,ivory,true);
  block(131,120,62,8,'#19404a');block(182,120,11,8,'#217877');
  word('CrelioHealth',156,124,45,6,white);word('8F',187,124,8,5,white);
  block(0,143,68,16,'#50352b');
  word('ANURA',34,149,48,9,'#f0cd96');
  word('WELLNESS SPA & SALON',34,156,62,5,ivory);
  block(68,143,67,10,'#faf0d5');
  word("MARATHI BANA",101,148,63,8,'#a62d35',true);
  block(68,153,67,7,'#31424a');
  for(let x=69;x<135;x+=11)block(x,153,1,7,'#82959b');
  for(const x of [91,113]){
    block(x,154,10,6,'#ded5bb');block(x+1,155,8,1,'#974842');
    block(x+1,158,8,1,'#54515c');
  }
  block(0,160,68,14,'#153969');block(3,163,8,8,'#e99338');
  word('CSB Bank',39,167,52,10,white);
  block(68,160,67,14,'#087cad');block(68,172,67,2,'#f68836');
  word('CANARA BANK',101,166,62,8,white);
  for(let i=-9;i<=9;i++){
    const half=10-Math.abs(i);
    block(144-half,157+i,2*half,1,'#17191c');
  }
  word('WE IDLI WALE',144,157,17,4,white);
  block(180,143,37,16,'#1b2026');
  word('SMALL WONDER',198,149,35,6,white);
  word('KIDS CLINIC',198,156,33,5,white);
  block(180,160,37,14,'#f1ded3');
  word('La Chérie',198,167,35,8,'#57202e',true);
  block(217,158,33,17,'#5b2d1d');
  word('THORAT’S',233,163,30,6,ivory);
  word('BAARBEQUE MISAL',233,171,31,6,'#ffce50');
  return true;
}
