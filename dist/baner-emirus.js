// Emirus G Wing. The east elevation reads south to north on the street
// and on the descending face in the southeast overview.
export function emirusFacade(g,w,h,m,b,front){
  if(b.id!==652379167)return false;
  // In overview the short curved returns can descend too. Only the
  // straight east podium spans 39 metres at four pixels per metre.
  const main=m.edge===undefined?!front&&w===156:m.edge===0;
  const night=m.night||0,lit=night>.35;
  const ivory='#eae3d3',white='#fff9e7',ink='#171e29',deep='#101721';
  const gold=lit?'#ffe19a':'#cd9a51',red=lit?'#ff5136':'#da2e23';
  const X=x=>Math.round(x*w/273),Y=y=>Math.round(y*h/315);
  function r(x,y,a,d,color){
    const u=Math.max(0,X(x)),v=Math.max(0,Y(y)),l=Math.min(w,X(x+a)),t=Math.min(h,Y(y+d));
    if(u>=l||v>=t)return;
    g.fillStyle=color;g.fillRect(u,v,l-u,t-v);
  }
  function label(word,x,y,span,size,color=white,font='"Nirmala UI","Segoe UI",sans-serif'){
    g.font='900 '+Math.max(4,Y(size))+'px '+font;
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.fillText(word,X(x),Y(y),X(span));
  }
  // The courtyard and curved ends are split across dozens of short faces.
  // Match their floor lines at the corners and fit bays to each actual run.
  if(!main){
    const span=b.frontages?.[m.edge]?.span;
    const count=Math.max(1,Math.round(span?span/3.6:w/(m.edge===undefined?12:21))),a=273/count;
    const seed=m.edge??w;
    r(0,0,273,315,'#bfb8ac');
    r(0,2,273,8,'#686567');r(0,10,273,2,ivory);
    for(let i=0;i<count;i++){
      const x=i*a;
      // A bay is fixed to the building, even on the rounded end walls.
      const bay=(u,y,n,d,col)=>r(x+u*a,y,a*n,d,col);
      const id=(seed*31+i*13)%83;
      const lobby=[4,13,30,45,54].includes(seed)&&i===Math.floor(count/2);
      r(x,2,.13*a,250,'#e0d8c6');
      bay(0,253,1,62,'#888276');
      bay(.12,255,.86,24,'#313b46');
      for(let j=0;j<6;j++){
        bay(.12,256+j*4,.86,1.5,j===0?ivory:'#afa793');
        bay(.16,258+j*4,.82,1,'#1e2732');
      }
      bay(.48,255,.06,24,'#908879');bay(.13,280,.87,2,ivory);
      bay(.14,282,.86,33,'#283541');bay(.14,283,.86,5,ink);
      bay(.14,308,.86,7,'#8e887c');bay(.15,313,.84,2,'#c7c0af');
      bay(.32,288,.46,1,lit?white:'#beb8ac');
      if(lobby){
        bay(.23,255,.7,56,'#614635');
        bay(.27,257,.62,23,'#416073');
        for(let j=0;j<3;j++)bay(.28,259+j*7,.6,5,lit?'#dcab68':'#7b9ea4');
        for(let j=0;j<2;j++){
          bay(.28+j*.29,286,.27,24,lit?'#e5a35d':'#668993');
          bay(.29+j*.29,287,.23,6,lit?'#ffde9f':'#aabfc4');
          bay(.32+j*.29,289,.04,17,'#d5eff26d');
          bay(.51+j*.09,296,.03,7,gold);
        }
        bay(.09,281,.91,5,'#392e2a');bay(.12,283,.86,1,gold);
        bay(.46,269,.26,1,ivory);bay(.49,266,.19,1,ivory);
        for(let k=0;k<3;k++)bay(.21-k*.05,310+k*1.6,.68+k*.1,.85,ivory);
      }else if(id%4!==0&&w/count>10){
        // A few cars sit well back from the footpath under the podium.
        const enamel=['#98615a','#d4d9cc','#708596','#515e69','#acaaa1'][id%5];
        bay(.21,308,.7,2,ink);
        bay(.28,295,.51,5,enamel);bay(.31,296,.45,4,'#3f5462');
        bay(.34,296,.17,2,'#94afb9');bay(.21,300,.66,8,enamel);
        bay(.22,305,.65,2,'#3e4346');bay(.45,304,.18,2,'#ffe9b5');
        for(const start of [.24,.7]){
          bay(start,301,.14,2,id%2?'#a94536':'#ffe2ac');bay(start,307,.1,2,ink);
        }
      }else{
        for(const offset of [.3,.65]){
          bay(offset,303,.19,6,ink);bay(offset+.02,298,.15,7,'#597381');
          bay(offset-.04,298,.27,1,'#cecebd');bay(offset+.04,300,.09,2,gold);
        }
      }
      bay(0,253,.14,62,'#cdc4b4');bay(.12,253,.04,62,'#7f796f');
      bay(.01,303,.11,12,'#4d5155');
      for(const y of [304,309])bay(.01,y,.11,2,'#deab54');
      for(let j=0;j<12;j++){
        const y=12+j*20,t=(id*7+j*11+j*j*5)%31;
        r(x,y,a,2,'#655953');r(x+.13*a,y+2,.83*a,14,ink);
        r(x+.19*a,y+3,.71*a,11,lit&&t<10?'#ffc98b':t%2?'#456375':'#3c566b');
        bay(.18,y+3,.73,2,lit&&t<10?'#ffda87':'#1526397a');
        if(t%3===1){
          bay(.2,y+3,.18,10,t%2?'#cbb89e':'#b1ac9f');
          bay(.31,y+3,.03,9,'#776853');
        }
        if(t%7===6){
          bay(.14,y+2,.75,6,'#789589');
          for(let k=0;k<3;k++)bay(.15+k*.18,y+2,.045,6,'#ddd0ab');
        }
        r(x+.53*a,y+3,.06*a,11,'#323b43');
        if((j+id)%4===0&&w/count>6){
          const u=t%2?.7:.19;
          bay(u,y+10,.21,3,'#a6583f');bay(u-.04,y+9,.29,1,'#df9360');
          bay(u-.04,y+7,.22,2,'#507344');bay(u+.08,y+6,.16,3,'#799049');
          bay(u+.19,y+7,.08,2,'#344c37');
        }
        if(count<3||i%3){
          r(x,y+8,a,6,'#6089a67e');r(x,y+8,a,.7,'#b3ced6');
          for(const u of [.24,.72])bay(u,y+8,.034,6,'#3b515e');
          if(t%3===0)bay(.45,y+9,.11,4,'#c8eff449');
          r(x,y+14,a,5,ivory);r(x,y+19,a,1,'#653f42');
        }else{
          r(x+.1*a,y+12,.9*a,4,'#706562');
          for(let k=0;k<4;k++)r(x+(.18+k*.19)*a,y+12,.1*a,4,'#b7ac9e');
        }
      }
    }
    r(0,0,273,315,'rgba(10,19,42,'+(night*.38+.095)+')');
    return true;
  }
  // The outer edges of the balcony slabs fold away from the centre.
  function wing(right){
    const box=(x,y,a,d,c)=>r(right?273-x-a:x,y,a,d,c);
    box(22,0,103,252,'#726465');
    for(let j=0;j<12;j++){
      const y=12+j*20,seed=17*j+(right?13:1);
      box(23,y,101,20,'#907c72');
      box(24,y,99,14,'#574848');
      for(let i=0;i<12;i++){
        const x=26+i*8,t=(i*7+seed)%23,lamp=lit&&t<6;
        box(x,y,8,15,ink);
        box(x+.8,y+1,6.6,12,lamp?'#efa86c':['#456274','#496678','#395565','#354855'][t%4]);
        box(x+1,y+1,6,3,lamp?'#ffe9ac':'#1829377b');
        box(x+1,y+4,1,9,'#c9efff45');
        if(t%5===2)box(x+4,y+2,3,11,lamp?'#fbd598':'#aca89c');
        if(i===2||i===8){
          box(x,y,9,14,'#655c56');
          for(let k=0;k<9;k+=2)box(x+k,y,.9,14,'#c7b9a3');
        }
      }
      for(const x of [33,57,65,83,110]){
        box(x,y,2,15,'#413639');box(x,y,1,15,'#ddd0bb');
      }
      // Planters and shaded wall lights behind the blue glass.
      const plant=31+seed%5*16;
      box(plant,y+10,5,4,'#a76b4e');
      box(plant-1,y+8,7,3,'#304638');box(plant+1,y+6,3,4,'#5d8250');
      box(plant+3,y+7,3,2,'#819957');
      for(const x of [45,93])box(x,y+1,3,1,lit?'#ffdf95':'#ae9883');
      for(let i=0;i<20;i++){
        const x=24+5*i,k=i<5?4-i:i>13?13-i:0,v=y+14-Math.round(Math.abs(k)*.66);
        box(x,v-6,5,6,k?'#50758dbe':'#689dbbb3');
        box(x,v-6,5,.7,'#d4e5e4');box(x,v-5.3,5,.6,'#364153');
        if(i%2===0)box(x,v-6,.7,6,'#454852');
        if(i%6===1)box(x+1,v-5,2,5,'#b8e8ff50');
        box(x,v,5,5,k?'#cac1b2':ivory);
        box(x,v,5,.8,white);box(x,v+4.6,5,2,'#673d40');
        box(x,v+6.3,5,1.2,'#392832');
      }
    }
    // Recessed roof arches, with a double cream rim and dark soffits.
    box(22,0,103,12,ivory);
    const inset=[8,5,3,2,1,0];
    for(let i=0;i<3;i++){
      const x=27+i*32;
      inset.forEach((k,j)=>box(x+k,1+j,28-k*2,11-j,'#938478'));
      inset.forEach((k,j)=>box(x+k+1,3+j,26-k*2,9-j,'#536572'));
      box(x,10,28,1,ink);
      for(let j=1;j<28;j+=5)box(x+j,10,.6,2,ink);
    }
  }
  // Silver ribbons across dark metal screens become rows of perforations
  // as the ivory panels flare out above the restaurant canopy.
  function screen(x,a,flip){
    const box=(u,y,width,d,c)=>r(x+(flip?a-u-width:u),y,width,d,c);
    box(0,0,a,252,'#8a7e75');box(1,0,a-3,252,ivory);
    box(1,0,3,252,white);box(a-6,0,4,252,'#cfc3b1');
    const half=a/2;
    for(let y=4;y<182;y++){
      const phase=y*.083,span=(half-4)*Math.min(1,Math.sqrt((y-3)/12),(182-y)/23);
      const left=half-span;
      box(left,y,span*2,1,y%3?'#44505b':'#2c3640');
      for(let k=-1;k<=1;k++){
        const t=phase+k*1.1,u=half+Math.sin(t)*span*.75,d=1.3+.55*Math.cos(t);
        box(u-d,y,2*d,1,'#a0a3a0');box(u-d,y,d,1,'#e1ddd1');
      }
    }
    for(let j=0;j<19;j++){
      const y=165+j*4.3;
      for(let i=-2;i<=2;i++){
        const curve=Math.sin(j*.31+i*.32),u=half+i*(half-5)/2+curve*2.9;
        const v=y+Math.abs(i)*2.5,d=.7+.92*(.5+.5*Math.cos(j*.38+i*.5));
        if(v>248||v<181-Math.abs(i)*4)continue;
        box(u-d*.64,v-d,d*1.28,2*d,ink);box(u-d,v-d*.64,d*2,d*1.28,ink);
      }
    }
    box(0,0,a,2,white);box(0,2,a,1,'#9e9288');
  }
  r(0,0,273,315,ivory);
  wing(false);wing(true);
  screen(0,25,false);screen(121,31,false);screen(248,25,true);
  r(0,252,273,63,'#606269');
  for(let i=0;i<273;i+=9){
    for(let k=0;k<5;k++)r(i+k,252+k,9-2*k,1,k<2?'#e0dacd':'#b8b5ad');
  }
  // Alternating rows of hexagonal mesh on the restaurant mezzanine.
  r(0,257,273,25,'#b8b9ae');
  for(let j=0;j<8;j++)for(let x=j%2?2:0;x<273;x+=4){
    const y=258+j*3;
    r(x+.5,y+.5,3,2,'#565754');r(x+1,y,2,3,'#6a6c68');
    r(x+1,y+.5,2,1,'#46484b');
  }
  for(let x=0;x<273;x+=27)r(x,257,1,25,'#a6a8a5');
  r(0,257,273,1,'#3f3d43');r(0,281,273,2,ink);
  if(night)r(0,0,273,315,'rgba(10,19,42,'+night*.43+')');
  // Yana's oval and the open bays at street level.
  r(115,258,46,18,ink);r(138,258,22,17,'#1c1919');r(139,262,20,13,'#2e2423');
  for(let i=0;i<11;i++){
    const a=10.5*Math.sqrt(1-((i-5)/5.5)**2);
    r(126-a,261+i,2*a,1,'#0f1116');
  }
  label('YANA',126,267,18.5,6.5,red,'Georgia,serif');
  label('याना',126,273,15,3.4,red,'Georgia,serif');
  // The right-hand half of the light box is a sizzling platter pictogram.
  r(139,260,20,14,'#331e20');
  for(let i=0;i<3;i++){
    r(142+i,269+i,14-2*i,1,lit?'#ff984f':'#d26036');
    for(let j=0;j<6;j++)r(144+i*4+Math.sin(j*1.2+i),262+j,1.2,1,white);
  }
  r(145,272,8,.8,gold);r(141,268,16,1,white);
  for(const x of [115,160])r(x,258,.6,18,'#bd8d5d');
  function doors(x,y,a,trim,pane){
    r(x,y,a,314-y,deep);
    for(const u of [x+1,x+a/2+.5]){
      const span=a/2-1.5;
      r(u,y+1,span,312-y,lit?'#844128':pane);
      r(u,y+1,span,5,lit?'#bc7946':'#53656e');
      r(u+1,y+1,span-2,.7,lit?white:gold);
      r(u,305,span,7,lit?'#62402c':'#3c302b');
      r(u+.5,305,span-1,1,trim);
      r(u+1,306,span-2,4,'#1b223055');
      for(const f of [.2,.7])r(u+f*span,306,.7,5,trim);
      r(u+.5,y+1,1,310-y,'#adcfd844');
      for(let k=0;k<4;k++)r(u+span-1.3-k,y+4+k,1,2,'#e8eac238');
      r(u,312,span,1,trim);
    }
    for(const u of [x+a/2-1.8,x+a/2+.9])r(u,302,.95,5,gold);
    r(x-.6,313,a+1.2,.8,lit?'#c5ac84':'#b4a999');
  }
  function planter(x,y){
    r(x-3.5,y-1,7,1,ink);r(x-2.5,y-4,5,4,'#97503a');r(x-3,y-5,6,1,'#dc8758');
    for(let i=0;i<6;i++){
      const u=x+Math.sin(i*1.2)*2.4,v=y-6-i*.75;
      r(u-.8,v,2,2,'#30462e');r(u,v-1,1.5,2.6,i%2?'#6f9346':'#98a455');
    }
  }
  // Irani Cafe. Pendant lights, a checkerboard dado and teal patio rail.
  r(0,282,88,31,'#173331');r(1,291,86,20,'#312524');
  for(let i=0;i<8;i++){
    const x=2+i*10.5;
    r(x,293,9.5,15,lit?'#9c6240':'#644237');
    r(x,297,9,9,'#2c2022');r(x,302,9,1,'#ba935e');
    r(x+4,292,.7,5,ink);r(x+2.5,296,4,1,gold);r(x+3,297,3,1,white);
    for(let j=0;j<4;j++)r(x+1+j*2,299+j%2,1,3-j%2,j%2?'#9c5841':'#d6b68c');
    for(let j=0;j<5;j++)r(x+2*j,306+j%2*2,2,2,ivory);
  }
  doors(35,293,17,'#a27c53','#415854');
  r(0,282,88,10,'#092422');r(0,282,88,.6,gold);r(0,291,88,.7,gold);
  label('इराणी कॅफे',20,287,36,7.2);
  const star=[1,2,7,5,3,5];
  star.forEach((a,i)=>r(42-a/2,284+i,a,1,red));
  r(41.5,289,1,1,'#092422');
  label('IRANI CAFE',66,287,40,7.5,white,'Georgia,serif');
  for(let i=0;i<26;i++){
    const x=i*3.4,y=292+Math.round(2*Math.abs(Math.sin(i*.37)));
    r(x,y,3.5,.5,'#c9b188');r(x+.5,y,2.5,1,i%2?red:ivory);r(x+1,y+1,1.5,1,i%2?red:ivory);
  }
  for(const x of [0,53]){
    // Marble-topped café tables, bentwood chairs and tiny chai glasses.
    for(const t of [x+4,x+15,x+26]){
      r(t+.6,303,2,6,'#81503a');r(t+6.7,303,2,6,'#9a5c39');
      r(t+4,305,1,5,ink);r(t+1,304,7,1.25,ivory);
      r(t+3,302,1.5,2,gold);r(t+5.6,302.8,1,1.2,white);
    }
    r(x,309,35,5,'#185451');r(x,305,35,1,'#55a39b');
    for(let u=x;u<x+35;u+=3)r(u,306,1,7,'#317d75');
    r(x,312,35,1,'#398b7b');
  }
  // Baokin's double sign, red lanterns and white edged light box.
  r(88,282,51,32,'#712129');r(89,283,49,8,white);
  r(90,284,47,6,red);label('BAOKIN',113.5,287,40,7.4);
  r(90,292,47,21,deep);doors(106,297,15,'#9b4b39','#4f332e');
  for(const x of [100.6,122]){
    r(x,293,4.4,19,'#702822');r(x+.4,293,3.6,18,'#431e20');
    for(let i=0;i<4;i++){
      const y=294+4.3*i;
      r(x+.6,y,3.4,.6,gold);r(x+2,y,.62,2.3,gold);r(x+1.5,y+2,2.6,.7,gold);
    }
  }
  for(const x of [94,128]){
    r(x-3,292,9,20,lit?'#73402e':'#3c4851');
    r(x+1,292,.6,3,ink);r(x-1,295,5,6,red);r(x-2,296,7,4,red);
    r(x-.5,296,1,4,'#ff9974');r(x,301,3,1,gold);
    r(x+1,302,1,2,red);r(x-2,307,7,1,'#c58556');
  }
  label('BAOKIN',113.5,295,25,5,red);
  r(139,282,30,32,'#22252a');
  doors(143,293,22,'#af7954','#664438');r(140,285,28,6,'#b52925');
  label('SIZZLERS & WOK',154,288,26,4.8);
  for(const x of [140.5,166.5]){
    r(x,293,1.1,14,gold);
    r(x-1,297,3,4,'#8a4c31');r(x-.5,297.5,2,2.5,lit?white:'#ecaf5b');
  }
  r(143,292,22,.64,lit?white:gold);
  planter(141.8,314);planter(166.8,314);
  // C2 lobby in charcoal stone, then the champagne-coloured 1BHK arch.
  r(169,282,35,32,'#38393a');r(171,282,31,32,deep);
  doors(178,293,17,'#607178','#455c63');label('C2',174,287,5,4,gold);
  label('EMIRUS',188,288,20,4.6,gold,'Georgia,serif');
  for(const x of [173,199]){
    r(x,293,1,19,'#8d744b');r(x-.5,298,2,4,lit?white:gold);
  }
  r(204,282,69,33,lit?'#ad8055':'#d4b793');
  for(let x=204;x<273;x+=4){
    r(x,282,.5,31,'#77624d55');r(x+1,282,.5,31,'#fff2cd66');
  }
  for(let i=0;i<12;i++){
    const a=Math.sqrt(144-(11.5-i)**2);
    r(249-a,284+i,2*a,30-i,'#654433');r(250-a,285+i,2*a-2,29-i,lit?'#aa734b':'#483429');
    if(i%2===1)for(const x of [249.3-a,248.8+a])r(x,284+i,.86,.84,lit?white:gold);
  }
  for(let i=0;i<11;i++){
    const x=242+i*1.4,y=290-Math.sin(i*Math.PI/10)*4;
    r(x,y,.7,294-y,i%2?'#79543c':gold);
  }
  r(239,293,20,.68,lit?white:'#bc9c63');
  doors(240,294,18,'#ad8159','#493127');
  for(const x of [234,263]){
    r(x,295,1.5,6,'#685040');r(x+.25,296,1,4,lit?white:gold);
  }
  label('1',221,292,17,19,'#af1e20','Arial,sans-serif');
  label('BHK',221,303,24,10,ink,'Arial,sans-serif');
  label('SUPERBAR',221,309,25,3.5,ink);
  planter(236,314);planter(263,314);
  r(0,314,273,1,'#716868');
  if(lit)for(const x of [5,28,60,80,93,133,154,186,215,231,266]){
    r(x-5,292,10,9,'#ffd48013');r(x-3,292,6,5,'#ffd48028');r(x-1,292,2,1,white);
  }
  return true;
}
