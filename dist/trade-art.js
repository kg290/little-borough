// The masonry, glazing and light cast on the floor share these openings.
// [wall, start, end, sill, height] in tile lengths and native pixel heights.
export const windows={
  home:[['y',7.07,10.55,21,25],['x',4.04,6.14,29,17]],
  workshop:[['x',3.27,6.74,29,17]],
  reading:[['y',8.74,12.68,22,25],['x',7.05,10.42,23,23]],
  bakery:[['y',7.3,11.85,27,21],['x',3.3,6.67,24,22]],
  florist:[['y',7.4,11.66,26,23],['x',6.47,10.77,20,26]],
  post:[['x',5.65,9.8,22,25],['y',8.6,12.5,24,23]],
  clinic:[['y',8.17,12.45,24,24],['x',6.2,10.2,22,23]],
  cafe:[['x',2.94,7.34,19,28],['y',6.25,9.45,26,22]],
  clockmaker:[['y',6.5,10.7,27,22],['x',6.4,9.75,23,23]],
  station:[['x',2.7,6.5,24,24],['y',6.23,8.36,23,25]],
  greenhouse:[],
  chandlery:[['x',5.54,9.54,24,24],['y',6.04,9.85,27,22]]
};
export const font={
 A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',
 H:'101101111101101',I:'111010010010111',J:'001001001101010',K:'101101110101101',L:'100100100100111',M:'101111111101101',N:'101111111111101',O:'010101101101010',P:'110101110100100',Q:'010101101111011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',V:'101101101101010',W:'101101111111101',X:'101101010101101',Y:'101101010010010',Z:'111001010100111',
 '0':'111101101101111','1':'010110010010111','2':'110001010100111','3':'110001010001110','4':'101101111001001','5':'111100110001110','6':'011100110101010','7':'111001010010010','8':'010101010101010','9':'010101011001110'
};
const wood=['#c99d69','#986b49','#76503d'], dark=['#a47954','#70503e','#594337'];
const brass=['#e7c584','#bd965c','#91764a'], iron=['#9aa99d','#697d76','#4f605b'];
const green=['#a2ac84','#708872','#536f61'], red=['#d88c6c','#ad604e','#8d5145'];
const linen=['#f1dfb6','#d2be99','#b2a38a'], blue=['#8fa6a3','#678989','#506d74'];
const ink='#414740', paper='#eee0b8', light='#f7e2ab';
const blossoms=['#e8b04f','#cb6c60','#c493ac','#f0d799','#997d9e','#d69a72'];

export function makeTradeArt(p) {
  const {iso,noise,pixel,line,poly,patch,face,box,stroke,oval,floorRug,drawWindow,framed,tabletop,book,mug,pot,drawer}=p;
  function text(c,s,plane,start,z,label,color,size=.073) {
    for(const letter of label){
      const pattern=font[letter];
      if(pattern)for(let i=0;i<15;i++)if(pattern[i]==='1'){
        const a=start+i%3*size,h=z-Math.floor(i/3)*size*15;
        face(c,s,plane,a,a+size+.008,h-size*16,h,color);
      }
      start+=size*4;
    }
  }
  function sign(c,s,plane,start,z,label,bg,fg,size=.08){
    const w=label.length*size*4+.24;
    face(c,s,plane,start,start+w,z-5*size*16-3,z+2,'#584f40');
    face(c,s,plane+.015,start+.04,start+w-.04,z-5*size*16-2,z+1,bg);
    text(c,s,plane+.04,start+.12,z,label,fg,size);
  }
  function bottle(c,x,y,z,col,scale=1) {
    const [px,py]=iso(x,y,z);
    pixel(c,px-2*scale,py-5*scale,4*scale,5*scale,col);pixel(c,px-scale,py-7*scale,2*scale,3*scale,col);
    pixel(c,px-scale,py-8*scale,2.5*scale,scale,'#807152');pixel(c,px-2*scale,py-3.5*scale,3*scale,1.8*scale,'#dfcda0');
    pixel(c,px-2*scale,py-5*scale,scale,scale,'#e3c99a');
  }
  function can(c,x,y,z,r,h,colors){
    const [a,b]=iso(x,y,z);
    pixel(c,a-r,b-h,r*2+1,h,colors[1]);pixel(c,a+r-1,b-h,2,h,colors[2]);
    oval(c,x,y,z,r,Math.max(1,Math.floor(r*.35)),colors[1]);oval(c,x,y,z+h,r,Math.max(1,Math.floor(r*.35)),colors[0]);
    pixel(c,a-r+1,b-h+1,1,Math.max(1,h-2),colors[0]);
  }
  function clock(c,a,b,r,angle=-.9){
    for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
      const d=x*x+y*y;
      if(d<=r*r)pixel(c,a+x,b+y,1,1,d>(r-1)**2?'#665744':d>(r-2)**2?'#ba955e':paper);
    }
    for(let i=0;i<12;i++){const s=i*Math.PI/6;pixel(c,a+Math.sin(s)*(r-2),b-Math.cos(s)*(r-2),1,1,'#837156');}
    line(c,[a,b],[a+Math.cos(angle)*(r-3),b+Math.sin(angle)*(r-3)],ink);
    line(c,[a,b],[a-(r-3)*.6,b-(r-3)*.2],ink);pixel(c,a,b,1,1,'#9b6d42');
  }
  function reel(c,x,y,z,r,col){
    const [a,b]=iso(x,y,z);
    for(let k=r;k>0;k-=2){
      const h=Math.max(1,Math.round(k*.56));
      const pts=[[-k,0],[-k*.65,-h],[1,-h],[k*.69,-h*.7],[k,0],[k*.64,h],[-k*.4,h],[-k,0]];
      for(let i=1;i<pts.length;i++)line(c,[a+pts[i-1][0],b+pts[i-1][1]],[a+pts[i][0],b+pts[i][1]],col);
    }
  }
  function flowers(c,x,y,z,n,seed,col=null,tall=13){
    can(c,x,y,z,3,6,['#a7ada0','#738b82','#536d66']);
    const [a,b]=iso(x,y,z+6);
    for(let i=0;i<n;i++){
      const dx=Math.round((noise(i+seed,2)-.5)*17),dy=5+Math.round(noise(i,seed+4)*tall);
      line(c,[a,b],[a+dx,b-dy],'#556f54');
      line(c,[a+dx*.45,b-dy*.46],[a+dx*.45+(i%2?3:-3),b-dy*.46-2],'#839759');
      const shade=col||blossoms[(seed+i*3)%6];
      pixel(c,a+dx-1,b-dy-2,3,4,shade);pixel(c,a+dx-2,b-dy-1,5,2,shade);pixel(c,a+dx,b-dy-1,1,2,light);
    }
  }
  function crate(c,x,y,w,d,z,h,colors=wood){
    box(c,x,y,w,d,z,z+h,colors);
    for(let i=1;i<3;i++){face(c,'y',y+d+.02,x+.06,x+w-.06,z+h*i/3,z+h*i/3+1,colors[2]);face(c,'x',x+w+.02,y+.05,y+d-.05,z+h*i/3,z+h*i/3+1,colors[1]);}
    stroke(c,x+.1,y+d+.025,z+1,x+w-.14,y+d+.025,z+h-1,colors[0]); 
    for(const a of [x+.08,x+w-.14])face(c,'y',y+d+.035,a,a+.075,z+.4,z+h,colors[0]);
  }
  function parcel(c,x,y,z,w,d,h,col=wood){
    box(c,x,y,w,d,z,z+h,col);patch(c,x+w*.47,y,.09,d,z+h+.1,'#dac79c');
    face(c,'y',y+d+.02,x+w*.47,x+w*.47+.09,z,z+h,'#c4b589');
    patch(c,x,y+d*.50,w,.065,z+h+.15,'#e3cc98');patch(c,x+w*.64,y+d*.1,w*.25,d*.33,z+h+.2,paper);
    stroke(c,x+w*.68,y+d*.19,z+h+.5,x+w*.83,y+d*.19,z+h+.5,'#968572');
  }
  function bonnet(c,x,y,z,lit,r=6){
    const [a,b]=iso(x,y,z);
    poly(c,[[a-r,b+2],[a+r,b+2],[a+r-2,b-3],[a+1,b-6],[a-2,b-5],[a-r+2,b-2]],lit?'#daa54e':'#719078');
    pixel(c,a-r,b+2,r*2,2,lit?'#ffe49b':'#4f6e61');pixel(c,a-2,b-6,4,1,'#bbaa7b');
  }
  function pulley(c,x,y,z,size){
    const [a,b]=iso(x,y,z);oval(c,x,y,z,size,size,'#866e4f');oval(c,x,y,z,size-2,size-2,'#c7ab6f');
    line(c,[a,b-size+1],[a,b+size-1],'#685b48');pixel(c,a-1,b-1,3,3,'#90714f');
  }
  function tradeWalls(c,id,w,d,night){
    const wall=(side,a,z,n,v=0)=>side==='x'?iso(v,n+a,z):iso(n+a,v,z);
    function panel(side,n,width,z,height,bg,frame){
      face(c,side,.13,n,n+width,z,z+height,frame);
      face(c,side,.16,n+.09,n+width-.09,z+2,z+height-2,bg);
    }
    function poster(side,n,z,theme){
      const w=1.12,h=18,at=(a,b)=>wall(side,a,b,n,.21);
      panel(side,n,w,z,h,theme==='botany'?'#dbd4ad':'#d9c198','#705f4d');
      face(c,side,.2,n+.13,n+w-.13,z+h-5,z+h-3,theme==='route'?green[2]:red[1]);
      if(theme==='botany'){
        line(c,at(.51,z+4),at(.61,z+13),'#536e50');
        for(let i=0;i<5;i++){const a=.48+i*.026,b=z+5+i*1.5,dir=i%2?1:-1;
          poly(c,[at(a,b),at(a+dir*.24,b+1),at(a+dir*.29,b+3),at(a+dir*.06,b+1.5)],i%2?'#728957':'#8d9a67');}
      }else if(theme==='route'){
        const pts=[[.16,4],[.44,7],[.49,7],[.49,10],[.78,12]];
        for(let i=1;i<pts.length;i++)line(c,at(pts[i-1][0],z+pts[i-1][1]),at(pts[i][0],z+pts[i][1]),red[1]);
        for(const [a,b] of pts)pixel(c,...at(a,z+b),2,2,'#485e56');
      }else{
        for(let i=0;i<4;i++)face(c,side,.2,n+.18,n+.69+(i%2)*.19,z+4+i*2,z+5+i*2,'#9e8d73');
      }
    }
    function swungLamp(side,n,z){
      const hanger=wall(side,0,z,n,.02),arm=wall(side,.08,z+2,n,.7),pend=wall(side,.08,z-5,n,.7);
      line(c,hanger,arm,'#5c5f50');line(c,arm,pend,'#6d715d');
      const a=side==='x'?[.7,n+.08]:[n+.08,.7];bonnet(c,...a,z-8,night,5);
    }
    if(id==='bakery'){
      // Hung peels and a long-handled proofing brush beside the brick oven.
      const at=(a,z)=>wall('x',a,z,1.0,.16);
      for(let i=0;i<3;i++){const u=i*.62;
        line(c,at(u,39),at(u+.12,23),wood[2]);line(c,at(u+.06,39),at(u+.18,23),wood[0]);
        poly(c,[at(u-.12,26),at(u+.28,25),at(u+.43,21),at(u+.39,16),at(u-.11,16),at(u-.17,19)],i%2?iron[1]:wood[1]);
        line(c,at(u-.09,17),at(u+.35,17),i%2?iron[0]:wood[0]);
      }
      poster('y',5.60,24,'price');swungLamp('y',6.4,47);
    }else if(id==='florist'){
      poster('x',.92,25,'botany');poster('x',2.33,27,'botany');
      const at=(a,z)=>wall('y',a,z,3.8,.23);
      line(c,at(0,47),at(2.6,47),brass[2]);
      for(let k=0;k<5;k++){
        const a=.28+k*.49;line(c,at(a,47),at(a+.08,42),wood[2]);
        for(let j=0;j<4;j++){
          const b=a-.15+j*.1,h=34+Math.floor(noise(k,j)*4);
          line(c,at(a+.08,42),at(b,h),green[2]);pixel(c,...at(b,h),2,3,j%2?'#af8992':'#c2a2a4');
        }
      }
    }else if(id==='post'){
      poster('x',.82,18,'route');poster('x',2.19,20,'price');
      const at=(a,z)=>wall('y',a,z,6.16,.16);
      panel('y',6.16,2.0,27,16,'#c3b38b',wood[2]);
      for(let i=0;i<4;i++){const a=.13+i*.41,z=31+(i%2)*3;
        poly(c,[at(a,z),at(a+.48,z),at(a+.48,z+7),at(a,z+7)],i%2?paper:'#d0d4bd');
        pixel(c,...at(a+.21,z+6),1,2,red[1]);}
      swungLamp('x',4.0,47);
    }else if(id==='clinic'){
      panel('y',5.6,1.25,26,18,'#e8e0bd',green[2]);const a=6.22;
      face(c,'y',.2,a-.12,a+.12,30,40,green[1]);face(c,'y',.2,a-.37,a+.37,33,36,green[1]);
      poster('x',4.96,28,'botany');poster('x',.5,25,'price');
      for(let h=20;h<49;h+=3)face(c,'y',.13,11.93,11.93+(h%2?.16:.27),h,h+1,iron[1]);
    }else if(id==='cafe'){
      for(let i=0;i<3;i++)swungLamp('y',.92+i*1.5,46);
      poster('x',8.25,26,'price');poster('x',9.72,26,'botany');
      const stripe=['#a96552','#d8b57f','#688e7b'];
      for(let i=0;i<3;i++)face(c,'x',.13,0,d,18.3+i*1.5,19.3+i*1.5,stripe[i]);
    }else if(id==='clockmaker'){
      for(let i=0;i<3;i++){const a=4.24+i*.63,at=(u,z)=>wall('x',u,z,a,.21);
        stroke(c,.2,a,20,.2,a,35,'#958566');line(c,at(0,23),at(.07,14),brass[2]);pulley(c,.2,a+.07,14,2);}
      poster('y',11.17,26,'price');swungLamp('y',5.43,48);
    }else if(id==='station'){
      // Bolted station columns and diagonal braces frame the original waiting hall.
      for(const [side,len] of [['x',d],['y',w]])for(let a=.28;a<len;a+=4.2){
        face(c,side,.18,a,a+.19,0,53,iron[2]);face(c,side,.20,a+.03,a+.085,2,51,'#98a593');
        const q=(u,h)=>wall(side,u,h,a,.20);
        line(c,q(.13,43),q(.93,52),green[2]);line(c,q(.16,45),q(.71,52),iron[0]);
        for(const h of [5,18,41,49])pixel(c,...q(.11,h),1,1,brass[0]);}
      poster('x',7.73,25,'route');poster('x',9.32,25,'route');swungLamp('y',6.25,50);
    }else if(id==='greenhouse'){
      for(let j=0;j<4;j++){
        const a=2.0+j*2.5;
        stroke(c,a,0,51,a+.42,0,44,green[2]);stroke(c,a+.42,0,44,a+.9,0,51,green[2]);
        stroke(c,.01,a,51,.01,a+.68,43,green[2]);}
      poster('x',7.86,23,'botany');poster('x',9.22,22,'botany');
    }else if(id==='chandlery'){
      for(let i=0;i<6;i++){
        const n=4.68+i*.91,at=(a,z)=>wall('y',a,z,n,.17);
        line(c,at(0,48),at(.83,48),dark[1]);
        poly(c,[at(0,48),at(.63,48),at(.48,39),at(.10,37)],i%2?red[1]:blue[1]);
        line(c,at(.11,45),at(.53,42),paper);
      }
      poster('x',.65,24,'route');swungLamp('x',4.43,45);
    }
  }
  function tiles(c,w,d,kind,colors){
    const f=colors.slice(4);
    patch(c,0,0,w,d,0,kind==='linoleum'?'#819e92':'#978b70');
    if(kind==='planks'||kind==='parquet'){
      const row=kind==='parquet'?.56:.68;
      for(let y=0;y<d;y+=row)for(let x=-2+(Math.round(y/row)%3)*.77;x<w;x+=2.3){
        const a=Math.max(0,x),b=Math.min(x+2.3,w);if(b<=a+.035)continue;
        patch(c,a+.018,y+.018,b-a-.026,Math.min(d-y,row)-.028,0,f[Math.floor(noise(x,y)*3)]);
        if(b-a>.7){
          stroke(c,a+.14,y+row*.43,0,a+.57,y+row*.43,0,'#937d604a');
          if(kind==='planks')stroke(c,a+.1,y+row*.7,0,a+.15,y+row*.7,0,'#785e47');
        }
      }
    }else{
      const step=kind==='brickpath'?.61:kind==='mosaic'?.68:.9;
      let j=0;
      for(let y=0;y<d;y+=step,j++){
        const tw=kind==='brickpath'?step*1.95:step;
        for(let x=kind==='brickpath'&&j%2?-tw/2:0,i=0;x<w;x+=tw,i++){
          const a=Math.max(0,x),b=Math.min(w,x+tw),h=Math.min(d-y,step);
          if(b-a<.03||h<.03)continue;
          let tone=f[Math.floor(noise(i,j)*3)];
          if(kind==='checker')tone=(i+j)%2===0?f[0]:f[1];
          if(kind==='mosaic')tone=i%5===0||j%5===0?f[1]:f[0];
          patch(c,a+.013,y+.014,b-a-.025,h-.03,0,tone);
          if(kind==='linoleum'&&noise(x,y)>.7)stroke(c,a+.10,y+.4,0,a+.23,y+.43,0,'#c8d6c3');
          if(kind==='mosaic'&&i%5===0&&j%5===0)patch(c,a+.12,y+.12,.23,.23,.1,'#6e867a');
        }
      }
    }
  }
  function shell(c,id,room,night){
    const [w,d]=room.size,[wall,side,rail,base]=room.colors;
    tiles(c,w,d,room.floor,room.colors);
    for(const [s,len,fill] of [['x',d,side],['y',w,wall]]){
      face(c,s,0,0,len,0,55,fill);face(c,s,.018,0,len,0,17,base);face(c,s,.028,0,len,0,3,rail);
      face(c,s,.034,0,len,15,18,rail);face(c,s,.04,0,len,52,55,rail);face(c,s,.045,0,len,51,52,linen[0]);
      if(room.wall==='glass'){
        for(let a=.04;a<len;a+=1.4){
          const b=Math.min(a+1.34,len);face(c,s,.045,a,b,3,51,night?'#5a7672':'#adcdc0');
          const pt=(u,z)=>s==='y'?iso(u,.047,z):iso(.047,u,z);
          poly(c,[pt(a,11),pt(b,24),pt(b,40),pt(a,30)],night?'#657c79':'#c0d8c6');
          for(let i=0;i<7;i++){const t=a+i*(b-a)/7;face(c,s,.06,t,t+(b-a)/7,3,7+noise(t,2)*9,night?'#4c6658':'#92ae8c');}
          face(c,s,.07,a,a+.07,1,53,rail);
        }
        for(const z of [13,34,49])face(c,s,.08,0,len,z,z+1.5,'#698b79');
      }else if(['brick','wharf','cafe','tile'].includes(room.wall)){
        const low=room.wall==='tile'?1:19,ht=room.wall==='tile'?5:6;
        for(let z=low,r=0;z<51;z+=ht,r++)for(let a=(r%2)*-.48;a<len;a+=.93){
          const u=Math.max(a,0),v=Math.min(a+.91,len);
          if(v>u)face(c,s,.042,u,v,z,z+ht-1,room.wall==='tile'?(s==='x'?'#acc7bf':'#c8d5c0'):noise(a,z)>.72?(s==='x'?'#b18d73':'#d5ac84'):fill);
        }
      }else{
        for(let a=.25;a<len;a+=.76)face(c,s,.06,a,a+.04,3,15,rail);
        if(room.wall==='paper')for(let a=.42;a<len;a+=.51)for(let z=22;z<50;z+=6)face(c,s,.06,a,a+.07,z,z+2,'#bec1a2');
      }
    }
    for(const [s,a,b,z,h] of windows[id])drawWindow(c,s,a,b,z,h,night,id==='florist'||id==='cafe');
    const band={bakery:'FRESH DAILY',florist:'CUT STEMS',post:'PARCEL POST',clinic:'DISPENSARY',cafe:'JUNIPER',clockmaker:'REGULATORS',station:'EASTBANK',greenhouse:'PALM HOUSE',chandlery:'RIGGING'}[id];
    sign(c,'y',.12,.6,49,band,rail,paper,.088);
    if(id==='station'){
      const [a,b]=iso(7.12,.15,41);clock(c,a,b,8);
      framed(c,'x',7.45,1.43,25,19,'calendar');sign(c,'x',.12,1.12,34,'TICKETS',rail,paper,.072);
    }else if(id==='clockmaker'){
      for(let k=0;k<4;k++){const [a,b]=iso(.15,.91+k*1.29,36+(k%2)*4);clock(c,a,b,5+k%3,-1.8+k*.46);}
    }else if(id==='chandlery'){
      for(let k=0;k<4;k++){const a=2.25+k*.63;pulley(c,.21,a,35,3);stroke(c,.21,a,32,.21,a+.04,19-(k%2)*3,wood[2]);}
    }else if(id==='bakery'||id==='cafe'){
      const s=id==='bakery'?'x':'y',a=id==='bakery'?7.25:9.88;
      face(c,s,.09,a,a+2.02,25,47,wood[2]);face(c,s,.11,a+.08,a+1.94,26,46,'#40584e');
      text(c,s,.13,a+.19,43,id==='bakery'?'MENU':'CAFE',paper,.07);
      for(let i=0;i<4;i++) {face(c,s,.14,a+.2,a+.81+(i%2)*.25,28+i*3,29+i*3,'#bfcab1');face(c,s,.14,a+1.55,a+1.78,28+i*3,29+i*3,'#cbb37b');}
    }else if(id==='greenhouse'){
      for(let k=0;k<5;k++){
        const a=1.0+k*1.47;
        stroke(c,0,a,52,.32,a,39+k%3,'#786c50');pot(c,.32,a,34+k%3,.57);
        for(let i=0;i<5;i++)stroke(c,.33,a,33,.38+i*.07,a+(i%2)*.18,22+noise(i,k)*7,'#789461');
      }
    }else{
      framed(c,'x',2.3,1.3,30,16,id==='clinic'?'art':'calendar');
      const [a,b]=iso(.12,1.18,38);clock(c,a,b,5);
    }
    if(['post','clinic','station','clockmaker'].includes(id)) {
      const a=4.4;
      face(c,'x',.10,a,a+.84,19,34,rail);face(c,'x',.14,a+.08,a+.77,20,33,paper);
      for(let i=0;i<4;i++)face(c,'x',.16,a+.17,a+.64,23+i*2,24+i*2,'#a2a892');
    }
    if(id==='cafe')floorRug(c,1.0,7.35,3.1,2.45,['#ad6b56','#e0ba88','#754b43']);
    if(id==='clockmaker')floorRug(c,3.3,3.65,3.0,4.9,['#66867d','#d3b780','#4f6861']);
    if(id==='station')for(const y of [3.2,8.85])patch(c,.25,y,w-.5,.16,0,'#c8ad70');
    if(id==='greenhouse')for(let y=1.4;y<11.6;y+=1.35){patch(c,5.15,y,.2,1.12,.1,'#7e8071');for(let j=0;j<5;j++)patch(c,5.15,y+j*.22,.19,.05,.2,'#4f6359');}
    tradeWalls(c,id,w,d,night);
  }
  function loaf(c,x,y,z,brown,round=false){
    oval(c,x+.05,y+.08,z,round?4:6,2,'#8e6748');
    oval(c,x,y,z+2,round?4:6,round?3:2,brown?'#b87542':'#d89e5d');
    const [a,b]=iso(x,y,z+2);for(const i of [-2,0,2])line(c,[a+i,b-1],[a+i+1,b-2],brown?'#d9a970':'#f0ca89');
  }
  function legs(c,x,y,w,d,h,col=iron){
    for(const a of [x+.08,x+w-.19])for(const b of [y+.08,y+d-.19])box(c,a,b,.12,.12,0,h,col);
  }
  function palm(c,x,y,z,size=1){
    const [a,b]=iso(x,y,z);can(c,x,y,z,Math.round(6*size),Math.round(8*size),wood);
    line(c,[a,b-6*size],[a+size,b-22*size],'#7e7052');line(c,[a-1,b-8*size],[a+2,b-23*size],'#948356');
    for(let k=0;k<4;k++)line(c,[a-1,b-(9+3*k)*size],[a+2,b-(10+3*k)*size],'#827454');
    for(let i=0;i<10;i++){
      const dx=(i%2?-1:1)*(7+noise(i,2)*12)*size, dy=(i%3)*2*size, top=b-(23+noise(i,9)*5)*size;
      const mid=[a+dx*.6,top-4*size],tip=[a+dx,top+dy+2*size];
      const fill=['#4e7458','#789455','#6c8b60','#95a463'][i%4];
      poly(c,[[a+1,b-21*size],[mid[0]-Math.sign(dx)*2,mid[1]-3*size],[mid[0]+Math.sign(dx)*3,mid[1]-2*size],tip,[mid[0]+Math.sign(dx)*2,mid[1]+size]],fill);
      line(c,[a+1,b-21*size],mid,'#a0ad6f');line(c,mid,tip,'#789963');
      for(let k=1;k<=6;k++){
        const t=k/7,lx=a+dx*t,ly=b-22*size-Math.sin(t*Math.PI)*(5+i%3)*size;
        line(c,[lx,ly],[lx+Math.sign(dx)*2*size,ly+(4.3*(1-t)+1)*size],i%3===0?'#a1aa69':i%3===1?'#537858':'#7f995c');
        line(c,[lx,ly],[lx+Math.sign(dx)*2*size,ly-2*size],'#79975d');
      }
    }
  }
  function skin(c,x,y,w,d,h,col){
    box(c,x,y,w,d,0,h,col);
    box(c,x-.04,y-.03,w+.08,d+.07,h,h+2,wood);
    for(let a=x+.18;a<x+w-.3;a+=.73){
      face(c,'y',y+d+.015,a,Math.min(a+.53,x+w-.16),2,h-2,col[2]);
      face(c,'y',y+d+.03,a+.06,Math.min(a+.48,x+w-.2),3,h-3,col[1]);
    }
  }
  function sprig(c,x,y,z,seed,size=1){
    const [a,b]=iso(x,y,z);
    for(let j=0;j<8;j++){const dx=(noise(j,seed)-.5)*12*size,dy=(3+noise(seed,j)*8)*size;
      line(c,[a,b],[a+dx,b-dy],['#6c8b59','#83985f','#456f56'][j%3]);
      pixel(c,a+dx-1,b-dy-1,3,2,['#90a66a','#7c965c','#658758'][j%3]);
    }
  }
  function fixture(c,item,id,lit,frame){
    const [kind,x,y,w,d]=item,cx=x+w/2,cy=y+d/2;
    switch(kind){
    case 'oven':{
      box(c,x,y,w,d,0,39,['#d3a072','#a96d51','#915e4b']);
      for(const [s,plane,start,len] of [['y',y+d,x,w],['x',x+w,y,d]]){
        for(let r=0;r<8;r++)for(let a=start-(r%2)*.24;a<start+len;a+=.51){
          const u=Math.max(start,a),v=Math.min(start+len,a+.47);
          if(v>u)face(c,s,plane+.018,u,v,2+r*4.4,5+r*4.4,(r+Math.round((a-start)*5))%3?'#b37552':'#c58d64');
        }
      }
      box(c,x+.24,y+.27,1.0,.83,39,54,dark);box(c,x+.14,y+.17,1.18,1.01,52,56,wood);
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)face(c,'y',y+1.105,x+.27+k*.3,x+.51+k*.3,40+j*4,43+j*4,'#a2785c');
      for(let i=0;i<4;i++)box(c,x+.14+i*.73,y+d-.36,.69,.42,37,40,[wood[0],'#bd8c64','#996b51']);
      patch(c,x+.25,y+.38,.82,.5,56.2,'#69584b');
      const at=(q,h)=>iso(q,y+d+.03,h),a=x+w*.19,b=x+w*.83;
      const opening=[at(a,6),at(b,6),at(b,21),at(b-.15,25),at(b-.45,28),at(a+.5,28),at(a+.16,25),at(a,21)];
      poly(c,opening,'#5d4a41');face(c,'y',y+d+.05,a+.14,b-.14,7,20,'#463f37');
      for(let k=0;k<8;k++){
        const q=a+.2+k*(b-a-.55)/8, h=8+(lit?7:2)*noise(k,frame?8:2);
        poly(c,[at(q,8),at(q+.21,8),at(q+.19,h+2),at(q+.12,h+4),at(q+.065,h+1)],lit?'#db7b37':'#a55740');
        if(lit)face(c,'y',y+d+.08,q+.07,q+.14,8,h,'#f2b852');
      }
      box(c,x+.16,y+d-.05,w-.32,.36,4,8,iron);
      for(let n=0;n<8;n++){
        const theta=Math.PI*n/7,lo=9+Math.sin(theta)*15.6,q=a+(b-a)*n/7;
        const pt=at(q,lo+3);pixel(c,pt[0]-1,pt[1]-2,3,3,'#c49165');
      }
      stroke(c,x+w-.38,y+d+.19,11,x+w-.38,y+d+.19,29,iron[2]);pulley(c,x+w-.38,y+d+.19,28,3);
      break;
    }
    case 'proofRack':{
      legs(c,x,y,w,d,32,iron);
      for(let k=0;k<5;k++){const z=3+k*6.3;box(c,x,y,w,d,z,z+1.4,iron);
        for(const u of [.24,.74,1.25])loaf(c,x+u,y+.47,z+2,k%3===0,true);
      }break;
    }
    case 'pantry':case 'cupBoard':{
      box(c,x,y,w,d,0,31,kind==='pantry'?wood:green);
      for(let j=0;j<3;j++){
        const z=3+j*9;face(c,'y',y+d+.02,x+.13,x+w-.13,z,z+7,'#5d5849');
        for(let n=0;n<Math.floor(w*2.1);n++){
          const a=x+.36+n*(w-.55)/Math.floor(w*2.1); 
          if(kind==='cupBoard')mug(c,a,y+d+.04,z+2,[linen[0],blue[1],red[1]][(n+j)%3]);
          else bottle(c,a,y+d+.05,z+1,['#bfa777','#869687','#bb7e5b'][(j+n)%3],.7);
        }
        box(c,x+.04,y+d-.03,w-.08,.21,z-1,z+1,wood);
      }break;
    }
    case 'flourSacks':case 'mailSacks':{
      for(let j=0;j<4;j++){
        const a=x+.3+(j%2)*w*.43,b=y+.35+Math.floor(j/2)*d*.43,[px,py]=iso(a,b,1);
        const s=j===0?1.12:1,col=kind==='mailSacks'?'#929b88':'#d8c39d';
        poly(c,[[px-5*s,py],[px+6*s,py],[px+7*s,py-4],[px+4*s,py-12],[px+2,py-16],[px-2,py-16],[px-5*s,py-10],[px-6*s,py-3]],col);
        line(c,[px-4,py-2],[px-2,py-11],'#ab997c');pixel(c,px-3,py-14,6,2,'#7b795f');pixel(c,px-2,py-7,6,3,kind==='mailSacks'?'#617d72':'#ad815d');
      }break;
    }
    case 'doughBench':{
      tabletop(c,x,y,w,d,15);parcel(c,x+.18,y+.24,1,1,.64,6);
      patch(c,x+.16,y+.21,w*.43,d-.47,15.2,'#e1cea5');
      for(let k=0;k<5;k++)loaf(c,x+.48+(k%3)*.38,y+.48+Math.floor(k/3)*.41,16,false,true);
      const [a,b]=iso(x+w*.69,y+.65,17);line(c,[a-7,b-4],[a+7,b+4],'#836143');line(c,[a-4,b-3],[a+5,b+2],'#d4a368');line(c,[a-4,b-2],[a+4,b+2],'#e8ba79');
      can(c,x+w-.42,y+.42,15,4,5,linen);mug(c,x+w-.47,y+1.04,15,blue[1]);break;
    }
    case 'breadCase':case 'cakeCase':case 'gearCase':{
      skin(c,x,y,w,d,10,kind==='cakeCase'?green:wood);
      const top=kind==='gearCase'?20:23; 
      face(c,'y',y+d-.03,x+.07,x+w-.07,12,top,'#8d9c90');
      for(let z=0;z<2;z++){
        const shelf=12+z*5;box(c,x+.06,y+.12,w-.12,d-.15,shelf,shelf+1,linen);
        for(let k=0;k<Math.floor(w*2);k++){
          const a=x+.25+k*(w-.46)/Math.floor(w*2);
          if(kind==='breadCase')loaf(c,a,y+d-.3,shelf+2,k%3===0,k%2===0);
          else if(kind==='cakeCase'){can(c,a,y+d-.35,shelf+1,3,3,k%2?red:linen);pixel(c,...iso(a,y+d-.35,shelf+6),2,2,'#ae6457');}
          else{const [px,py]=iso(a,y+d-.3,shelf+2);pixel(c,px-2,py-2,4,3,'#80633f');pixel(c,px-1,py-2,2,2,'#d9be78');}
        }
      }
      for(const a of [x+.05,cx,x+w-.08])stroke(c,a,y+d,12,a,y+d,top+2,iron[2]);
      stroke(c,x,y+d,top+2,x+w,y+d,top+2,iron[0]);stroke(c,x,y,top+2,x+w,y,top+2,iron[0]);
      for(const a of [x+.15,cx+.14])stroke(c,a,y+d-.28,top-3,a+.41,y+d-.28,top+1,'#d8e0d0'); 
      break;
    }
    case 'breadTray':case 'baskets':{
      crate(c,x,y,w,d,0,5);for(let k=0;k<5;k++)loaf(c,x+.3+(k%3)*w*.25,y+.25+Math.floor(k/3)*d*.5,7,k%2===0,kind==='baskets');break;
    }
    case 'flowerCooler':case 'medicine':{
      box(c,x,y,w,d,0,35,kind==='medicine'?linen:green);
      for(let k=0;k<3;k++){
        const a=x+.13+k*(w-.25)/3,b=a+(w-.25)/3-.09,plane=y+d+.03;
        face(c,'y',plane,a,b,4,32,kind==='medicine'?'#73948b':lit?'#d4e3c9':'#669086');
        if(kind==='medicine'){
          for(let j=0;j<2;j++)for(let n=0;n<3;n++)bottle(c,a+.17+n*(b-a)*.26,plane+.02,6+j*11,['#9a7048','#698c7d','#ab8653'][(k+j+n)%3],.65);
        }else{flowers(c,(a+b)/2,plane+.02,8,6,k+2,blossoms[k],12);}
        stroke(c,a+.14,plane+.035,25,b-.12,plane+.035,30,lit?'#f2efc8':'#bdd1be');
        face(c,'y',plane+.06,b-.13,b-.07,14,20,brass[0]);face(c,'y',plane+.07,a,b,4,5,iron[2]);
      }
      box(c,x-.03,y-.02,w+.06,d+.06,34,37,kind==='medicine'?iron:green);break;
    }
    case 'bouquets':case 'flowerBuckets':{
      if(kind==='bouquets')tabletop(c,x,y,w,d,10,green);
      const z=kind==='bouquets'?10:0,n=Math.max(3,Math.floor(w*d*1.2));
      for(let k=0;k<n;k++)flowers(c,x+.3+(k%3)*(w-.53)/3,y+.32+Math.floor(k/3)*(d-.46)/Math.ceil(n/3),z,6,k+3,blossoms[(k+(id==='florist'?2:0))%6],8+k%3*3);
      break;
    }
    case 'flowerWire':case 'floralBench':{
      tabletop(c,x,y,w,d,14,wood);
      if(kind==='flowerWire'){
        for(let k=0;k<Math.floor(w*2);k++){const a=x+.27+k*.46;can(c,a,y+.39,14,3,6,[brass[0],blossoms[k%6],brass[2]]);reel(c,a,y+.39,21,3,linen[0]);}
        for(const a of [x+.48,x+w-.62])flowers(c,a,y+d-.23,14,4,9,'#bd887e',6);
      }else{
        patch(c,x+.16,y+.18,w*.46,d-.36,14.4,'#c6ad83');sprig(c,x+.63,y+.71,15,6,.95);
        stroke(c,x+1.15,y+.68,15,x+1.65,y+.93,15,'#687c69');stroke(c,x+1.2,y+.92,15,x+1.64,y+.66,15,'#98654f');
        can(c,x+w-.51,y+.48,14,4,7,blue);flowers(c,x+w-1.02,y+1.19,14,5,3,null,7);
      }break;
    }
    case 'seedDrawers':case 'springs':{
      box(c,x,y,w,d,0,27,wood);
      for(let j=0;j<4;j++)for(let k=0;k<5;k++){const a=y+.08+k*(d-.14)/5;drawer(c,'x',x+w+.025,a,a+(d-.19)/5-.035,2+j*6,5);}
      for(let j=0;j<3;j++)if(kind==='springs')pulley(c,cx,y+.42+j*.53,29,3);else pot(c,cx,y+.37+j*.7,27,.47);
      break;
    }
    case 'pigeonholes':{
      box(c,x,y,w,d,0,36,dark);
      for(let j=0;j<5;j++)for(let k=0;k<9;k++){const a=x+.13+k*(w-.25)/9,b=a+(w-.25)/9-.09,z=3+j*6.3;
        face(c,'y',y+d+.025,a,b,z,z+4.9,'#493f36');
        if((k+j*2)%4!==0){face(c,'y',y+d+.04,a+.04,b-.05,z,z+2.7,paper);face(c,'y',y+d+.06,a+.16,b-.09,z+.8,z+1.4,'#998b72');}
        face(c,'y',y+d+.065,a+.12,a+.25,z-1,z,brass[0]);
      }break;
    }
    case 'sortingTable':case 'stampTable':{
      tabletop(c,x,y,w,d,14);const n=kind==='sortingTable'?7:3;
      for(let i=0;i<n;i++){
        const a=x+.22+i%4*w*.22,b=y+.24+Math.floor(i/4)*.56;
        patch(c,a,b,.56,.36,14.3,paper);stroke(c,a+.04,b+.03,14.6,a+.28,b+.23,14.6,'#ada088');stroke(c,a+.28,b+.23,14.6,a+.52,b+.03,14.6,'#ada088');
        patch(c,a+.42,b+.05,.09,.11,14.8,i%2?red[1]:blue[1]);
      }
      for(let i=0;i<2;i++)can(c,x+w-.45,y+.39+i*.38,14,2,5,dark);break;
    }
    case 'parcelStack':{
      parcel(c,x,y,0,w,d,8);parcel(c,x+.12,y+.11,8,w*.63,d*.75,6,linen);
      parcel(c,x+.13,y+.13,14,w*.46,d*.46,3,wood);break;
    }
    case 'postalGrille':case 'ticketBooth':{
      skin(c,x,y,w,d,13,kind==='ticketBooth'?green:dark);const z=kind==='ticketBooth'?40:33,plane=y+d-.09;
      for(const a of [x+.08,x+w*.5,x+w-.13])box(c,a,plane,.13,.14,14,z,wood);
      for(let a=x+.35;a<x+w-.18;a+=.24){
        const gap=a>x+w*.28&&a<x+w*.72;
        stroke(c,a,plane+.06,gap?22:15,a,plane+.06,z-2,brass[2]);
      }
      stroke(c,x+.08,plane+.05,26,x+w-.08,plane+.05,26,brass[1]);
      box(c,x,y+d-.18,w,.27,z-2,z,wood);sign(c,'y',plane+.11,x+w*.30,z-3,kind==='ticketBooth'?'TICKETS':'POST',green[2],paper,.066);
      book(c,x+.35,y+.28,15,.75,.43,red[1],true);
      if(kind==='ticketBooth'){bonnet(c,x+w-.57,y+.45,25,lit);can(c,x+w-.57,y+.45,15,2,6,brass);
        if(lit){c.globalAlpha=.56;oval(c,x+w-.57,y+.62,16,7,2,'#ffcf69');c.globalAlpha=1;}}
      break;
    }
    case 'scaleDesk':case 'weighMachine':{
      const h=kind==='scaleDesk'?13:0;if(h)tabletop(c,x,y,w,d,h,wood);
      const a=cx,b=cy;
      box(c,a-.43,b-.3,.86,.6,h,h+3,green);can(c,a,b,h+3,3,9,green);
      const [i,j]=iso(a,b,h+14);clock(c,i,j,5,lit?.45:-1.5);
      oval(c,a-.3,b+.36,h+5,7,2,iron[0]);if(lit)can(c,a-.3,b+.36,h+5,3,4,brass);
      if(h)parcel(c,x+w-.75,y+.3,h,.6,.54,6);break;
    }
    case 'washstand':case 'medicalCart':{
      if(kind==='washstand'){skin(c,x,y,w,d,13,linen);
        patch(c,x+.22,y+.16,w*.55,d*.69,15.1,iron[0]);patch(c,x+.32,y+.25,w*.45,d*.54,15.2,blue[1]);
        stroke(c,x+.34,y+.24,16,x+.34,y+.24,22,iron[1]);stroke(c,x+.34,y+.24,22,x+.52,y+.34,22,iron[0]);
        bottle(c,x+w-.43,y+.48,15,blue[1]);face(c,'y',y+d+.12,x+w*.58,x+w*.88,4,16,'#e3d9ac');
      }else{
        legs(c,x,y,w,d,14);box(c,x,y,w,d,4,6,iron);box(c,x,y,w,d,13,15,iron);
        for(const a of [x+.15,x+w-.15])for(const b of [y+.17,y+d-.17])oval(c,a,b,2,2,2,iron[2]);
        for(let j=0;j<3;j++)bottle(c,x+.22+j*.31,y+.3,16,[blue[1],wood[1],green[1]][j],.64);
        box(c,x+.15,y+.13,w*.57,d*.48,6,9,linen);oval(c,x+w*.66,cy+.19,15,4,2,linen[0]);
      }break;
    }
    case 'examCot':{
      legs(c,x,y,w,d,11);box(c,x,y,w,d,10,13,iron);
      box(c,x+.06,y+.05,w-.12,d-.1,13,16,['#dce8cf','#a7bca9','#88a59a']);
      box(c,x+.18,y+.14,w-.36,d*.25,16,19,linen);
      patch(c,x+.08,y+d*.55,w-.16,d*.40,16.2,'#8ca9a1');
      for(let i=0;i<3;i++)stroke(c,x+.11,y+d*.62+i*.2,16.5,x+w-.11,y+d*.62+i*.2,16.5,'#a7c1af');
      const lx=x+w-.1,ly=y+.22;
      stroke(c,lx,ly,1,lx,ly,38,iron[1]);stroke(c,lx,ly,38,cx,y+.65,35,iron[1]);bonnet(c,cx,y+.65,34,lit,7);
      if(lit){c.globalAlpha=.57;oval(c,cx,y+1.25,16.8,10,4,'#ffe4a1');c.globalAlpha=1;}break;
    }
    case 'privacyScreen':{
      for(let i=0;i<4;i++){
        const a=y+i*d/4,side=x+w*(i%2?.7:.34),end=a+d/4;
        stroke(c,side,a,0,side,a,32,iron[2]);face(c,'x',side,a+.02,end-.02,6,31,i%2?'#c4c6a8':'#aaba9e');
        stroke(c,side,a,31,side,end,31,iron[0]);for(let q=a+.13;q<end;q+=.22)stroke(c,side,q,8,side,q,29,'#96a993');
      }break;
    }
    case 'clinicDesk':{
      skin(c,x,y,w,d,13,green);book(c,x+.36,y+.44,15,1.05,.67,'#826c58',true);
      for(let k=0;k<4;k++){const a=x+w-1.05+k*.18;box(c,a,y+.27,.14,.58,15,21+(k%2),[paper,blossoms[k],wood[2]]);}
      mug(c,x+w*.54,y+.63,15,blue[1]);box(c,x+w-.74,y+d-.52,.52,.35,15,17,iron);break;
    }
    case 'lowMagazines':case 'rugStool':case 'campStool':{
      tabletop(c,x,y,w,d,7,kind==='campStool'?blue:wood);
      book(c,x+.12,y+.12,7,w*.61,d*.49,kind==='lowMagazines'?red[1]:blue[1]);
      if(kind==='lowMagazines')book(c,x+.25,y+.22,9,w*.55,d*.46,green[1]);break;
    }
    case 'espresso':{
      skin(c,x,y,w,d,14,dark);const a=x+.35,b=y+.28,ww=w*.52,dd=d*.57;
      box(c,a,b,ww,dd,16,27,['#c1c4ac','#849c8e','#648079']);
      for(let k=0;k<3;k++){
        const u=a+.31+k*ww*.28;
        stroke(c,u,b+dd+.03,26,u,b+dd+.03,21,iron[2]);stroke(c,u,b+dd+.03,21,u+.22,b+dd+.1,20,dark[2]);
        mug(c,u,b+dd+.13,16,linen[0]);
      }
      const q=iso(a+.31,b+dd+.06,25);clock(c,...q,3);
      for(let k=0;k<4;k++)mug(c,a+.3+k*.39,b+.26,27,linen[0]);
      can(c,x+w-.6,y+.57,16,5,7,dark);can(c,x+w-.6,y+.57,23,4,6,wood);
      if(lit){const [px,py]=iso(a+ww+.2,b+.7,21);for(let j=0;j<3;j++){
        const dx=(j%2?2:-1)+(frame?1:0);line(c,[px+j,py-2],[px+j+dx,py-6-j],'#d8d8c2');
        line(c,[px+j+dx,py-6-j],[px+j+dx-2,py-10-j*2],'#e9e4cc');}}
      break;
    }
    case 'coffeeBar':{
      skin(c,x,y,w,d,15,green);
      for(let j=0;j<4;j++)for(let k=0;k<2;k++)mug(c,x+.4+j*.36,y+.32+k*.32,17,j%2?linen[0]:blue[0]);
      for(let i=0;i<4;i++)oval(c,cx+.5,cy,17+i*.85,5,2,i%2?'#e7d5b2':'#92a699');
      box(c,x+w-.97,y+.3,.72,.55,17,22,['#91a395','#627a70','#4e625c']);patch(c,x+w-.83,y+.36,.38,.22,22,'#354e49');break;
    }
    case 'bistroTable':case 'pastryStand':{
      const z=kind==='bistroTable'?12:15;
      oval(c,cx,cy,1,7,3,iron[2]);can(c,cx,cy,1,2,z-1,iron);
      oval(c,cx,cy,z,kind==='bistroTable'?14:10,kind==='bistroTable'?7:5,wood[2]);
      oval(c,cx,cy,z+2,kind==='bistroTable'?14:10,kind==='bistroTable'?7:5,kind==='bistroTable'?'#d7b692':linen[0]);
      if(kind==='bistroTable'){mug(c,cx-.17,cy+.12,z+2,red[1]);bottle(c,cx+.19,cy-.18,z+2,green[1],.5);}
      else for(let i=0;i<3;i++)loaf(c,x+.32+i*.22,cy,z+3,true,true);
      break;
    }
    case 'longClock':case 'regulator':case 'clockPedestal':{
      const h=kind==='clockPedestal'?27:kind==='longClock'?43:37;
      const cabinet=kind==='regulator'?green:dark;
      box(c,x+.02,y+.04,w-.04,d-.06,0,h-3,cabinet);box(c,x-.05,y-.03,w+.1,d+.07,0,3,wood);
      box(c,x-.08,y-.06,w+.15,d+.12,h-5,h-2,cabinet);
      if(kind==='longClock'){
        const crown=(u,hh)=>iso(u,y+d*.75,hh);
        poly(c,[crown(x-.06,h-3),crown(x+.14,h+1),crown(cx-.07,h+4),crown(cx+.09,h+4),crown(x+w-.12,h+1),crown(x+w+.07,h-3)],wood[1]);
        for(const a of [x+.04,cx,x+w-.045])can(c,a,y+d*.72,h-1,1,4,brass);
        for(const a of [x+.09,x+w-.15])face(c,'y',y+d+.06,a,a+.09,4,h-19,wood[0]);
      }
      const plane=y+d+.025;
      face(c,'y',plane,x+.14,x+w-.14,5,h-16,'#4d5046');
      const [a,b]=iso(cx,plane,h-10),[px,py]=iso(cx,plane,8);clock(c,a,b,kind==='clockPedestal'?5:7,kind==='regulator'?1.2:-1.2);
      const dx=frame?2:-2;line(c,[px,py-h*.35],[px+dx,py],brass[1]);oval(c,cx+dx/16,plane,8,3,3,brass[0]); 
      return;
    }
    case 'clockBench':{
      tabletop(c,x,y,w,d,14);patch(c,x+.19,y+.19,w*.59,d-.35,14.2,'#6b8676');
      for(let k=0;k<9;k++)pulley(c,x+.38+noise(k,4)*w*.49,y+.3+noise(k,7)*d*.62,16,2+k%2);
      book(c,x+w*.66,y+.57,14,.82,.55,red[1],true);can(c,x+w*.53,y+.29,14,3,3,brass);
      const lx=x+w-.52,ly=y+.47;can(c,lx,ly,14,4,2,brass);stroke(c,lx,ly,14,lx,ly,28,brass[2]);bonnet(c,lx,ly,27,lit);
      if(lit){c.globalAlpha=.5;oval(c,lx-.26,ly+.32,14.6,8,3,'#ffe49d');c.globalAlpha=1;}
      for(let k=0;k<4;k++)stroke(c,x+1.7+k*.19,y+1.0,15,x+1.83+k*.19,y+1.35,15,k%2?iron[1]:wood[2]);break;
    }
    case 'clockStack':{
      skin(c,x,y,w,d,8,wood);
      for(let k=0;k<3;k++){const a=x+.13+k*w*.30;box(c,a,y+.25,w*.26,.51,10,18+k%2, k%2?green:dark);
        const pt=iso(a+w*.13,y+.78,15);clock(c,...pt,3);}
      break;
    }
    case 'departures':{
      legs(c,x+.24,y+.12,w-.48,d-.24,25,iron);
      box(c,x,y,w,d,17,42,['#a39372','#434f47','#59695e']);const plane=y+d+.035;
      text(c,'y',plane,x+.25,39,'DEPARTURES',paper,.077);
      const names=['LOCAL','PORT','MARKET'];
      for(let k=0;k<3;k++){const z=31-k*4.5;
        face(c,'y',plane,x+.14,x+w-.14,z-3.7,z+.9,'#35423d');
        text(c,'y',plane+.02,x+.26,z,names[k],'#d5ceb0',.045);
        for(let j=0;j<3;j++)face(c,'y',plane+.03,x+w*.58+j*.38,x+w*.58+j*.38+.21,z-2,z-1,'#cbc6a8');
      }break;
    }
    case 'ticketMachine':case 'vending':{
      const col=kind==='ticketMachine'?red:green;box(c,x,y,w,d,0,27,col);
      face(c,'y',y+d+.025,x+.17,x+w-.17,13,24,'#455d55');face(c,'y',y+d+.04,x+.23,x+w-.23,18,22,paper);
      for(let j=0;j<3;j++)face(c,'y',y+d+.06,x+.24+j*.23,x+.32+j*.23,15,16.5,brass[0]);
      face(c,'y',y+d+.05,x+.32,x+w-.3,6,9,'#454e47');face(c,'y',y+d+.07,x+.36,x+w-.39,6,6.8,iron[0]);
      break;
    }
    case 'stationBench':case 'benchGreen':{
      legs(c,x,y,w,d,7,dark);const col=kind==='benchGreen'?green:wood;
      box(c,x,y,w,d,6,8,col);box(c,x,y+.04,w,.17,8,18,col);
      for(let i=0;i<3;i++)stroke(c,x+.05,y+.22,9+i*3,x+w-.04,y+.22,9+i*3,col[0]);
      for(const a of [x+.08,x+w-.15]){box(c,a,y+.13,.08,d-.26,10,12,iron);stroke(c,a,y+d-.22,7,a,y+d-.22,12,iron[2]);}
      break;
    }
    case 'luggage':case 'luggageCart':{
      const h=kind==='luggageCart'?6:1;
      if(h===6){box(c,x,y,w,d,3,6,iron);for(const a of [x+.18,x+w-.19])for(const b of [y+.13,y+d-.17])oval(c,a,b,2,3,2,iron[2]);stroke(c,x+.18,y+.15,5,x+.18,y+.15,17,iron[1]);}
      for(let k=0;k<3;k++){
        const a=x+.12+k%2*w*.45,b=y+.09+Math.floor(k/2)*d*.43,ww=w*.42,dd=d*.43,z=h;
        box(c,a,b,ww,dd,z,z+7,k%2?red:wood);
        for(const f of [.14,.78]){patch(c,a+ww*f,b,.07,dd,z+7.1,brass[0]);face(c,'y',b+dd+.01,a+ww*f,a+ww*f+.07,z,z+7,brass[1]);}
        stroke(c,a+ww*.36,b+dd*.6,z+8,a+ww*.63,b+dd*.6,z+8,dark[2]);
      }break;
    }
    case 'palm':palm(c,cx,cy,0,1.57);break;
    case 'orchids':case 'specimens':case 'ferns':{
      const h=kind==='ferns'?4:kind==='orchids'?11:8;
      if(h>5)tabletop(c,x,y,w,d,h,green);else crate(c,x,y,w,d,0,h,wood);
      const n=Math.max(4,Math.round(w*d*1.5));
      for(let k=0;k<n;k++){const a=x+.25+(k%3)*(w-.51)/2.4,b=y+.25+Math.floor(k/3)*(d-.52)/Math.ceil(n/3);
        if(kind==='orchids')flowers(c,a,b,h,4,k+1,blossoms[(k%3)*2],11+k%3*2);
        else if(kind==='ferns'){can(c,a,b,h,3,4,wood);sprig(c,a,b,h+4,k+3,1.55);}
        else{pot(c,a,b,h,.52);const [u,v]=iso(a+.13,b+.08,h+5);line(c,[u,v],[u+2,v-4],'#b7a27a');pixel(c,u+1,v-5,3,2,paper);}
      }break;
    }
    case 'waterTank':{
      for(const a of [x+.27,x+w-.3])for(const b of [y+.24,y+d-.27])box(c,a,b,.21,.22,0,5,iron);
      can(c,cx,cy,5,15,23,['#92ac9c','#658d80','#526f68']);
      for(const z of [10,23])oval(c,cx,cy,z,15,4,'#627b70');
      can(c,cx,cy,24,14,4,['#92ac9c','#75958b','#607e75']);can(c,cx,cy,28,4,2,iron);
      const q=[x+w-.06,y+d-.25];stroke(c,...q,1,...q,17,brass[2]);stroke(c,...q,16,x+w-.48,y+d-.14,16,brass[0]);
      const [a,b]=iso(...q,10);pixel(c,a-3,b-1,7,3,red[1]);pixel(c,a-1,b-3,3,7,red[1]);
      if(lit)for(let i=0;i<18;i++){const dx=noise(i,frame?1:2)*19;pixel(c,a+dx,b+dx*.35+noise(i+4,5)*5,1,1,i%2?'#c4dad1':'#9fbdb3');}
      break;
    }
    case 'potting':{
      tabletop(c,x,y,w,d,13,wood);crate(c,x+.22,y+.25,1.04,.8,1,5);can(c,x+.55,y+.48,13,4,5,red);pot(c,x+1.26,y+.53,13,.7);
      patch(c,x+2.0,y+.23,1.03,.7,13.1,'#937657');
      for(let k=0;k<10;k++)pixel(c,...iso(x+2.02+noise(k,1)*.9,y+.25+noise(k,2)*.62,13.2),1,1,'#685b48');
      for(let k=0;k<3;k++)can(c,x+w-.46,y+.48,13+k*2,4,3,red);
      stroke(c,x+1.74,y+1.03,14,x+2.32,y+1.34,14,'#5c6b58');break;
    }
    case 'clayPots':{
      for(let j=0;j<3;j++)for(let k=0;k<2+j%2;k++)can(c,x+.25+(j%2)*.55,y+.24+Math.floor(j/2)*.5,k*3,4,4,red);
      break;
    }
    case 'ropeRack':{
      box(c,x,y,w,d,0,32,dark);const plane=y+d+.025;
      face(c,'y',plane,x+.13,x+w-.13,4,29,'#645a46');
      for(let i=0;i<8;i++){const a=x+.34+i*(w-.57)/8,h=22+(i%3)*2,[px,py]=iso(a,plane+.05,h);
        pixel(c,px-1,py-1,3,3,brass[0]);
        const w0=3+i%2,hh=10+i%3*2, pts=[[0,0],[-w0,3],[-w0,hh],[0,hh+2],[w0,hh],[w0,3],[0,0]];
        for(let k=1;k<pts.length;k++)for(let m=0;m<2;m++)line(c,[px+pts[k-1][0]+m,py+pts[k-1][1]],[px+pts[k][0]+m,py+pts[k][1]],m?'#c3a473':'#a18661');
        face(c,'y',plane+.13,a-.11,a+.15,5,7,paper);
      }break;
    }
    case 'sailLoft':{
      skin(c,x,y,w,d,13,wood);
      for(let k=0;k<4;k++){
        const a=x+.2+k*.65,b=y+.3;box(c,a,b,.7,.60,15,18+k%2,linen);
        stroke(c,a+.06,b+.19,18+k%2,a+.65,b+.19,18+k%2,'#9c9883');
      }
      reel(c,x+w-.52,cy,16,4,'#815f4b');break;
    }
    case 'lanternBench':{
      tabletop(c,x,y,w,d,12,wood);
      for(let k=0;k<3;k++){const a=x+.36+k*(w-.56)/3,b=cy,[u,v]=iso(a,b,17);
        can(c,a,b,12,3,2,brass);pixel(c,u-2,v-4,5,7,lit?'#ffcf72':'#a8b6a0');pixel(c,u-1,v-4,2,5,lit?'#fff1ae':'#d1d2b1');
        pixel(c,u-3,v-5,7,2,iron[2]);line(c,[u-2,v-5],[u-2,v-8],iron[2]);line(c,[u-2,v-8],[u+2,v-8],iron[1]);line(c,[u+2,v-8],[u+2,v-5],iron[2]);
        if(lit&&k===1){c.globalAlpha=frame?.4:.27;oval(c,a,b,13,7,2,'#ffdf87');c.globalAlpha=1;}}
      break;
    }
    case 'ropeCoils':case 'fenders':{
      crate(c,x,y,w,d,0,5,wood);
      for(let k=0;k<3;k++){const a=x+.37+(k%2)*w*.39,b=y+.35+Math.floor(k/2)*d*.4;
        if(kind==='ropeCoils')reel(c,a,b,6,6,brass[1]);
        else{can(c,a,b,5,4,6,blue);reel(c,a,b,12,4,'#abc0ad');}}
      break;
    }
    case 'chartTable':{
      tabletop(c,x,y,w,d,14,dark);patch(c,x+.18,y+.16,w*.62,d-.32,14.2,paper);
      const map=[[.23,.38],[.52,.45],[.8,.28],[1.13,.32],[1.44,.56],[1.56,.88],[1.82,1.02],[2.18,.96]];
      for(let k=1;k<map.length;k++)stroke(c,x+map[k-1][0],y+map[k-1][1],15,x+map[k][0],y+map[k][1],15,blue[1]);
      for(let k=0;k<3;k++)stroke(c,x+.36+k*.53,y+.23,15,x+.36+k*.53,y+1.29,15,'#c0bba0');
      pulley(c,x+w-.72,y+.52,16,4);stroke(c,x+w-.98,y+.92,16,x+w-.58,y+1.26,16,brass[2]);
      stroke(c,x+w-.98,y+.92,16,x+w-.96,y+1.29,16,brass[2]);book(c,x+w-1.19,y+.12,14,.55,.4,dark[1]);break;
    }
    case 'signalFlags':{
      skin(c,x,y,w,d,12,wood);
      for(let i=0;i<6;i++){
        const a=x+.19+i%3*w*.295,b=y+.14+Math.floor(i/3)*d*.42;
        patch(c,a,b,.53,.37,14.2,blossoms[i]);patch(c,a+.20,b,.1,.37,14.4,linen[0]);
      }break;
    }
    case 'shipModel':{
      tabletop(c,x,y,w,d,13,wood);
      const a=cx,b=cy,at=(u,v,z)=>iso(a+u,b+v,z);
      const hull=[at(-.97,0,19),at(-.67,-.27,20),at(.67,-.24,20),at(1.08,0,21),at(.7,.24,18),at(-.65,.22,17)];
      poly(c,hull,'#557e7a');line(c,hull[0],hull[5],dark[1]);line(c,hull[5],hull[4],dark[1]);line(c,hull[4],hull[3],dark[1]);
      for(const u of [-.35,.34]){const h=u<0?35:31;line(c,at(u,0,18),at(u,0,h),brass[2]);poly(c,[at(u-.04,0,h-1),at(u-.04,0,22),at(u-.5,0,22)],paper);}
      line(c,at(-.96,0,19),at(-.35,0,35),wood[1]);line(c,at(.34,0,31),at(1.03,0,21),wood[1]);break;
    }
    default:throw new Error('Unknown interior fixture '+kind);
    }
  }
  return {shell,fixture};
}
