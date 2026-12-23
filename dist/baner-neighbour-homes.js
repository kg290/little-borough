// Pune residences. One drawing unit is a decimetre horizontally. A floor
// occupies 32 units at either resolution. Keep the bays in world space so
// a turn of the camera never adds a window or moves a balcony.
const finishes=[
  // Plaster, trim, accent, reveals and railings
  ['#efd2af','#ffedcd','#b26247','#98705b','#3c4b4c'],
  ['#d6d8c2','#fff1d9','#608176','#858878','#1f4143'],
  ['#eed9bc','#fff6e3','#a48256','#948272','#3f4442'],
  ['#ebc7b4','#f7e8ce','#9a5a53','#93695e','#514444'],
  ['#cbc6bd','#f8e9d1','#775752','#807976','#2d3a41'],
  ['#ebcf95','#fff1c6','#ae7042','#968164','#443d3b'],
  ['#d2d4d2','#f4f2e9','#526775','#7b8085','#303844'],
  ['#d7c2b7','#ffe6cd','#774d47','#8f7468','#433639']
];
const ink='#272c34',wood='#77422b',teak='#b3764b',shade='#28203455';
const cloth=['#478292','#c65758','#dfa447','#f3ded3','#697ab2','#7fa579'];

export function paintHomes(g,w,h,m,b,profile){
  const {style,main,edge=0,span,name,door=.5}=profile;
  const seed=(profile.seed??b.id)>>>0;
  const floors=Math.min(36,Math.max(1,Math.round(profile.floors)));
  const W=Math.max(3,Math.min(1200,Math.round(span*10))),H=6+32*floors;
  const X=x=>Math.round(x*w/W),Y=y=>Math.round(y*h/H);
  function r(x,y,a,d,c){
    const left=Math.max(0,X(x)),top=Math.max(0,Y(y)),right=Math.min(w,X(x+a)),bottom=Math.min(h,Y(y+d));
    if(right<=left||bottom<=top)return;
    g.fillStyle=c;g.fillRect(left,top,right-left,bottom-top);
  }
  const villa=style==='bungalow',tower=style==='tower',court=style==='courtyard';
  const row=style==='rowhouse',veranda=style==='veranda',modern=style==='duplex';
  const society=style==='society',stilt=tower||society||style==='walkup';
  const tint=tower?(seed%3===0?4:6):court?seed%2*5:society?[0,2,3,4][seed%4]:seed%finishes.length;
  const serenade=b.id===359567736,crosswinds=b.id===359770231||b.id===359770211;
  const [plaster,trim,accent,soffit,rail]=b.id===1112455654?
    ['#ebe2cc','#fff8e9','#bf9770','#99856b','#302f34']:serenade?
    ['#e1d3b8','#fff8e4','#c49a7f','#8d7a69','#473831']:
    crosswinds?['#ead9bb','#fff3dc','#ce886e','#876f62','#423d3c']:b.id===359567761?
    ['#d1dcd9','#fff7ec','#8cabae','#6c8086','#2b3536']:
    b.id===359567637?['#ecd3bc','#fff3de','#dca18a','#947e6f','#415154']:finishes[tint];
  const night=m.night||0,lit=night>.3;
  const detail=W<3.2*w&&h>=10*floors;
  const edgeSeed=(seed^Math.imul(edge+1,33851))>>>0;
  // Break diagonal patterns in laundry, lit windows and plants while
  // holding the structure and occupied flats steady across camera views.
  function sample(n){
    const s=Math.imul(n^(n>>>16),0x2c1b3c6d);
    return (s^(s>>>12))>>>0;
  }
  function weather(){
    if(m.shadow)r(0,0,W,H,'#17253b2a');
    if(night)r(0,0,W,H,'rgba(13,25,52,'+night*.49+')');
  }

  r(0,0,W,H,plaster);
  if(W<11||w<6||h<7){
    r(0,0,W*.65,H,soffit);r(0,0,2,H,trim);
    for(let y=6;y<H;y+=32)r(0,y,W,2,accent);
    weather();return true;
  }
  // Register only the unobstructed patch inside a pane. A light coming on
  // later must not paint over the grille, hanging clothes or curtains.
  function glass(x,y,a,d,n,clear){
    const warm=lit&&n%7<=2,closed=n%11===0;
    r(x-1,y-1,a+2,d+2,soffit);r(x,y,a,d,ink);
    const left=x+1,half=a/2;
    r(left,y+1,a-2,d-2,warm?'#ffbe69':lit?'#31435b':n%4?'#64828a':'#748e8c');
    r(left,y+1,a-2,2,warm?'#ffefaa':lit?'#425872':'#a4babe');
    r(left,y+d*.67,a-2,d*.33-1,warm?'#8e5c43':'#374f60');
    r(x+half-.6,y,1.2,d,rail);r(x+half+.5,y+1,.65,d-2,'#f4ebc152');
    if(!detail||a<8)return;
    if(closed){
      r(left,y+1,a-2,d-2,'#dbcea9');
      for(let i=2;i<d-1;i+=2.4)r(left,y+i,a-2,.8,'#ae9b7e');
    }else{
      if(n%4!==1){
        const curtain=n%5?'#e3d6b3':cloth[n%cloth.length];
        r(left,y+1,2.5,d-2,curtain);r(left+2,y+1,.75,d-3,shade);
        r(left+2,y+1,1.5,d*.4,curtain);
      }
      r(x+a-3,y+2,1,d*.52,'#fff4dd55');
      if(warm){
        r(x+3,y+1,a-5,1,'#ffe2a5');r(x+half,y+3,1,d-4,'#36293a88');
      }else if(!lit&&n%3===0){
        r(x+3,y+d*.53,half-4,2,'#273d4c75');r(x+4,y+d*.46,half*.35,2,'#273d4c75');
      }
      if(clear&&m.window){
        const l=X(x+half+1.5),t=Y(y+2),u=X(x+a-2),v=Y(y+Math.min(d*.68,11));
        if(l>=0&&t>=0&&u<=w&&v<=h&&u-l>=2&&v-t>=2)m.window(l,t,u-l,v-t,n%5===1,true);
      }
    }
  }

  function pot(x,y,n){
    r(x-2.3,y-4,5,4,'#a85838');r(x-3,y-5,6,1.6,'#ec935d');
    r(x-1.7,y-3,1,2,'#d88859');r(x,y-11,1,6,'#45623c');
    r(x-3,y-8,6,2,'#254f3a');r(x-4,y-10,2.5,3,'#456f3c');
    r(x+1,y-9,3.5,2.5,'#527f42');r(x-1,y-11,2.5,2,'#729440');
    if(n%3===0){
      r(x-3,y-12,2,2,'#e75875');r(x,y-13,2,2,'#ff9270');r(x+3,y-10,1.5,2,'#ed6185');
    }
  }

  function canopy(x,y,a){
    r(x+1,y+1,a,4,shade);r(x,y,a,3,'#8e3f2d');
    r(x,y,a,1,'#e9955e');r(x-1,y+2.8,a+2,1.4,'#613f32');
    for(let i=1;i<a;i+=3.3)r(x+i,y,1.1,3,'#d16b44');
  }

  function cooler(x,y){
    r(x+1,y+1,10,6,shade);r(x,y,10,6,'#cec8b8');r(x,y,10,.9,trim);
    r(x+1,y+1,5,4,'#616568');r(x+2,y+2,3,2,'#949792');
    r(x+3,y+2,1,2,'#4e5558');r(x+7,y+2,2,1,soffit);
  }

  function windowBay(x,y,a,n){
    const wide=tower||modern,span=wide?a*.8:Math.min(a*.66,main?19:14);
    const l=x+(a-span)/2;
    const grille=!wide&&(n%7===1||villa||row);
    if(wide)r(l-2,y+2,span+4,29,tower?'#344453':accent);
    glass(l,y+6,span,wide?20:14,n,!grille);
    if(grille){
      for(let u=l+3;u<l+span-1;u+=3.6)r(u,y+6,1,14,rail);
      r(l,y+15,span,1,rail);
    }
    if(villa||row&&n%2)canopy(l-2,y+2,span+4);
    else if(!wide){
      r(l-2,y+5,span+5,2,shade);r(l-2,y+3,span+4,2.2,trim);
      r(l-1,y+20,span+2,2,soffit);r(l-1,y+20,span+2,1,trim);
    }
    if(!wide&&detail&&a>23){
      if(n%4===1)cooler(l+span-9,y+23);
      else if(n%3===2)pot(l+4,y+21,n);
    }
  }

  function balcony(x,y,a,n){
    const line=y+28,linen=detail&&!tower&&a>26&&n%8===0;
    r(x,y,a,30,soffit);r(x+2,y+3,a-4,24,'#3323334d');
    r(x+3,y+4,a-6,21,accent);r(x+3,y+4,a-6,5,shade);
    if(detail)for(let j=0;j<5;j++)r(x+3,y+9+j*2,10-j*1.8,2,'#27182d49');
    const pane=Math.min(a-10,a*(tower?.78:.61));
    glass(x+(a-pane)/2,y+5,pane,21,n,!linen&&n%9!==4);
    if(detail){
      if(linen){
        r(x+1,y+7,a-2,.8,rail);
        for(let i=0;i<3;i++){
          const left=x+4+i*(a-6)/3,d=i===1?11:7;
          r(left,y+7,6,d,cloth[(n+i)%6]);r(left+1,y+8,1,d-1,'#fff6ea56');
          r(left+4,y+6,1,2,trim);r(left+4,y+9,1,d-2,shade);
        }
      }else if(serenade&&n%4===2){
        r(x+2,y+1,a-4,6,'#9f4236');
        for(let j=3;j<a-4;j+=5)r(x+j,y+2,2.3,4,'#ffdc9f');
        r(x+2,y+7,a-4,1,'#50352f');
      }else if(n%9===4){
        r(x+2,y+3,a-4,10,'#528275');r(x+2,y+12,a-4,2,'#365f55');
        r(x+3,y+11,a-5,1,'#c8b282');
      }
      if(n%3!==1)pot(x+6,line,n);
      if(a>30&&(veranda||n%5===2))pot(x+a-6,line,n+3);
      if(a>31&&n%6===1){
        r(x+12,line-4,11,1.5,teak);
        for(const dx of [13,21])r(x+dx,line-3,1,4,wood);
        r(x+16,line-7,3,3,trim);r(x+19,line-6,1,1,trim);
      }
    }
    const glassRail=tower||modern||serenade;
    if(glassRail)r(x+1,line-9,a-2,9,'#699ea29c');
    else if(court||society)r(x+1,line-5,a-2,5,court?'#b86646':plaster);
    r(x,line-10,a,1.5,rail);r(x,line-10.5,a,.6,'#e2d5be');
    for(let j=2;j<a-1;j+=glassRail?12:3.6)r(x+j,line-9,1.15,court||society?4:9,rail);
    r(x,y+27,a,4,trim);r(x,y+30,a,2,soffit);
    r(x,y,2,28,veranda?wood:trim);r(x+2,y,1,26,shade);
    if(!veranda)r(x+a-2,y,2,29,trim);
    r(x,y,a,2,shade);
    if(n%6===3&&!glassRail){
      r(x+7,y+17,7,10,cloth[n%5]);r(x+8,y+19,1,7,'#fff6ee59');
      r(x+7,y+25,7,1,'#ffdf86');
    }
    if(veranda&&n%4===0){
      r(x-1,y-1,a+2,6,wood);
      for(let i=0;i<a;i+=7)r(x+i,y-1,3.5,6,'#e1b97a');
    }
  }

  function shaft(x,a){
    // Slit windows at the half-landings behind a perforated screen.
    const screen=court||veranda||crosswinds||society&&seed%2===1;
    r(x,0,a,H-32,society?'#ce8168':accent);r(x+2,3,a-4,H-35,shade);
    for(let y=6;y<=H-64;y+=32){
      if(serenade){
        r(x+2,y-3,a-4,32,'#633d34');
        for(let j=0;j<10;j++){
          r(x+2,y-3+j*3.2,a-4,2.35,'#ab6046');
          r(x+2,y-3+j*3.2,a-4,.7,'#dc9870');
        }
      }else if(screen){
        // Punched concrete jaali, with a reveal above each panel.
        r(x+2,y,a-4,30,trim);
        for(let j=0;j<5;j++)for(let u=5;u<a-4;u+=5){
          r(x+u-1,y+2+j*5,2,4,rail);
          r(x+u-2,y+3+j*5,4,2,ink);
          if(detail)r(x+u-1,y+6+j*5,2,.7,soffit);
        }
        r(x+2,y,a-4,1.5,shade);r(x+2,y+27,a-4,2,soffit);
      }else{
        for(let i=0;i<2;i++){
          const v=y+2+16*i;
          r(x+3,v,a-6,11,ink);r(x+4,v+1,a-8,9,lit?'#b9895e':'#5d767e');
          r(x+4,v+7,a-8,2,'#91958f');r(x+2,v+11,a-4,1.5,trim);
          if(tower)for(let u=7;u<a-5;u+=6)r(x+u,v,1.4,11,rail);
          else for(let k=2;k<9;k+=2)r(x+3,v+k,a-6,.85,rail);
        }
      }
    }
    for(const u of [x,x+a-2])r(u,0,2,H-32,trim);
  }

  function drain(x){
    r(x+1,3,2,H-36,shade);r(x,3,1.8,H-36,'#929691');
    r(x,3,.9,H-36,trim);
    for(let y=10;y<H-32;y+=16)r(x-1,y,4,1.2,rail);
  }

  function parking(x,y,a,n){
    const shadow='#2e323e',steel='#596472';
    r(x,y,a,32,shadow);r(x+2,y+22,a-4,10,'#847770');
    r(x+2,y+5,a-3,9,'#414449');r(x+a*.34,y+4,a*.3,1.5,lit?'#ffca77':soffit);
    if(n%4===0||a<23){
      for(let i=9;i<24;i+=3)r(x+3,y+i,a-5,1.6,steel);
    }else if(n%3===1){
      const l=x+(a-18)/2;
      r(l,y+24,19,3,ink);r(l,y+17,18,7,cloth[n%6]);r(l+2,y+11,14,8,'#aaa49e');
      r(l+3,y+12,12,5,steel);r(l+4,y+12,3,1,'#b4c4c7');r(l+2,y+22,14,2,ink);
      r(l+7,y+22,5,2,'#fff0c3');
      for(const u of [l+1,l+14])r(u,y+19,3,1.5,'#e6cc95');
    }else{
      for(const u of [x+a*.32,x+a*.68]){
        r(u-1,y+21,3,6,ink);r(u-4,y+13,9,2,ink);r(u-3,y+16,7,7,steel);
        r(u-2,y+17,5,3,cloth[n%6]);r(u-1,y+14,3,2,'#ffe89a');
        r(u-4,y+11,1.5,2,steel);r(u+4,y+11,1.5,2,steel);
        r(u-5,y+26,12,1,shade);
      }
    }
    r(x,y,4,32,plaster);r(x,y,1,30,trim);r(x+4,y+5,1,27,shade);
    r(x,y+24,4,8,soffit);r(x,y+24,4,1.5,'#eca44d');r(x,y+28,4,1.5,'#eca44d');
  }

  function entrance(x,y,a,n){
    const doors=stilt||modern,wide=Math.min(a-4,doors?22:15),u=x+(a-wide)*.5;
    const frame=doors?rail:wood;
    r(x,y,a,30,row?finishes[n%8][2]:accent);r(x+2,y+5,a-4,23,shade);
    if(court)for(let i=0;i<=5;i++)r(u+i-3,y+9-i,wide+6-2*i,2,wood);
    r(u-1,y+7,wide+2,22,ink);r(u,y+8,wide,21,frame);
    for(let i=0;i<2;i++){
      const l=u+i*wide/2;
      r(l+1,y+9,wide/2-2,17,doors?lit?'#efad61':'#54757d':row&&n%4?finishes[n%8][1]:teak);
      r(l+1,y+10,wide/2-2,3,doors?lit?'#ffd583':'#91a8a7':wood);
      r(l+1,y+19,wide/2-2,1,frame);
      r(l+(i?1:wide/2-2),y+16,1,5,'#edc978');
    }
    r(x,y+28,a,4,soffit);r(u-2,y+28,wide+4,1.5,trim);
    r(u-3,y+30,wide+6,1.5,plaster);r(u+3,y+28,wide-6,2,'#ae6337');
    if(a>wide+11){
      r(x+3,y+14,3,4,ink);r(x+4,y+15,1,1,'#a7c76b');
      for(const l of [x+3,x+a-5]){
        r(l-1,y+10,4,3,ink);r(l,y+11,2,1.5,lit?'#ffcf78':trim);
      }
      if(detail)pot(x+a-5,y+28,n);
    }
    if(villa||row)canopy(x-1,y+2,a+2);
    else{
      r(x-1,y+1,a+2,4,trim);r(x,y+5,a,1.5,wood);
      r(u,y+6,wide,1,lit?'#ffd887':soffit);
    }
  }

  const unitWidth=row?39:tower?47:veranda?43:34+(seed%6);
  const bays=Math.max(1,Math.round(W/unitWidth)),step=W/bays;
  // Break long slabs into wings sharing a staircase and paired balconies.
  const wings=stilt?Math.max(1,Math.round(bays/6)):1;
  const atWing=i=>Math.ceil(i*bays/wings);
  for(let i=0;i<bays&&floors>1;i++){
    const wing=Math.floor(i*wings/bays),first=atWing(wing),count=atWing(wing+1)-first;
    const x=i*step,index=i-first,side=index===0||index===count-1;
    const n=sample(edgeSeed+Math.imul(i,4973));
    const core=society||tower?Math.floor((count-1)/2):edgeSeed%count;
    if(count>=3&&!villa&&!row&&!modern&&index===core){
      const width=Math.min(step-2,tower?Math.min(27,step-4):20);
      shaft(x+(step-width)/2,width);
      if(!tower)drain(x+2);
      continue;
    }
    const open=main&&(veranda||court&&i%3!==2||tower&&side||society&&(index%4===0||index%4===3)||
      row&&i%2===0||!tower&&!society&&!court&&!row&&(i+seed)%3!==1);
    const pier=modern?7:tower?4:society?3:2;
    if(modern||society||tower||i%3===0)r(x,1,pier,H-33,accent);
    if(!main&&(i%3===1||i===0))drain(x+1);
    const stagger=crosswinds&&side||(modern||society&&side&&count>3&&seed%3!==1)&&main&&!serenade;
    for(let f=0;f<floors-1;f++){
      const y=6+f*32,t=sample(n+Math.imul(f,7771));
      const gallery=step>20&&(stagger?(i+f+seed)%2===0:open||serenade&&side||!main&&side&&n%3===2&&bays>2);
      if(gallery)balcony(x,y,step,t);
      else{
        if(!modern&&!tower&&t%4===3)r(x+2,y+1,step-3,20,'#fff0d315');
        windowBay(x+1,y,step-2,t);
        if(society||tower||modern||villa){
          r(x,y+28,step,3,trim);r(x,y+31,step,1,soffit);
        }
      }
      if(modern&&gallery)r(x,y,4,29,accent);
      if(society&&gallery)r(x+step*.3,y+28,step*.4,2,accent);
    }
    if(wing&&index===0){
      r(x-2,4,4,H-36,soffit);r(x-1,5,2,H-37,rail);
    }
  }

  r(0,0,W,6,soffit);r(0,0,W,2,trim);r(0,2,W,2,plaster);
  if(villa||row)canopy(0,0,W);
  else if(tower||modern){
    for(let i=1;i<bays;i++)r(i*step,0,4,6,trim);
    r(0,4,W,1,accent);
  }else if(veranda)r(0,1,W,3,wood);
  else if(court)for(let u=1;u<W-4;u+=6)r(u,2,4,2,accent);

  const ground=H-32;
  function base(left,width){
    if(width<17){r(left,ground,width,32,plaster);return;}
    const count=Math.max(1,Math.round(width/(row?50:34))),a=width/count;
    for(let i=0;i<count;i++){
      const x=left+a*i,n=sample(edgeSeed+Math.round(left)+i*11);
      if(stilt)parking(x,ground,a,n);
      else if(row&&main)entrance(x,ground,a,n);
      else{
        r(x,ground,a,32,n%3===0?plaster:trim);
        if(modern&&main&&left===0&&i===0&&width>34){
          r(x+2,ground+6,a-4,22,wood);
          for(let j=7;j<27;j+=3)r(x+2,ground+j,a-4,1.5,teak);
        }else windowBay(x,ground,a,n);
        r(x,ground+29,a,3,soffit);
        if(detail&&a>24)pot(x+a-5,ground+29,n);
      }
    }
  }
  let cx;
  if(main){
    const a=Math.min(W,stilt?47:36);
    cx=Math.min(W-a/2,Math.max(a/2,W*door));
    base(0,cx-a/2);base(cx+a/2,W-cx-a/2);
    entrance(cx-a/2,ground,a,seed);
  }else base(0,W);
  r(0,ground-1,W,2,shade);r(0,0,1,H,trim);r(W-1,0,1,H,soffit);
  weather();
  if(main&&lit){
    const radius=Math.min(W-6,modern||stilt?20:14);
    r(cx-radius*.5,ground+10,radius,14,'#ffbf6454');r(cx-radius*.5,ground+9,radius,1.6,'#ffcf78');
    r(cx-radius*.5-2,ground+24,radius+4,4,'#ffb95338');
  }
  if(main&&name&&w>=36&&Y(8)>=5){
    const center=X(cx),size=Math.min(16,Math.max(5,Y(7)));
    const width=Math.min(Math.max(X(58),Math.round(name.length*size*.56)+4),center*2-2,(w-center)*2-2);
    const top=Y(ground);
    if(width<7)return true;
    g.fillStyle=rail;g.fillRect(center-Math.floor(width/2),top,width,Y(8));
    g.fillStyle=lit?'#ffdd90':trim;g.font='bold '+size+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText(name,center,top+Math.floor(Y(8)/2),width-4);
  }
  return true;
}
