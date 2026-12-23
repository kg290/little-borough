// The shop bays and floor heights are in elevation coordinates so both
// cameras and pavement picking agree even when the texture changes size.
const parapet=7,storey=33,ground=45;
const levels=p=>Math.min(36,Math.max(1,Math.round(p.floors||1)));
const height=p=>parapet+storey*(levels(p)-1)+ground;
export function neighbourShopAt(profile,u,v){
  const row=profile.shops;
  if(!row?.length||!(u>=0&&u<=1&&v>=1-ground/height(profile)&&v<=1))return;
  return row[Math.min(row.length-1,Math.floor(u*row.length))];
}

const ink='#1b2832',coal='#2a343e',silk='#fff7d9',lamp='#ffd596',wood='#89543b';
const glint='#e2f4ff6e',shadow='#1b142742',half='#17152376';
const fabrics=['#a84232','#e5b24f','#428083','#36634e','#e4d2a7','#a35774'];
const stone=['#e6d3b3','#e8dfce','#dbd2bc','#e4d1bb','#d0d6cf','#eadabe'];
const trim=['#744737','#647678','#8a623d','#5c504b','#805d54','#6f6a66'];
const sky=['#5b899d','#63859b','#679496','#637f95','#668695','#7090a7'];
const dark=['#2c4a5c','#2d435b','#2a5158','#3b5267','#314c60','#40536e'];
function pattern(n){
  const a=Math.imul(n^(n>>>15),0x7feb352d);
  return (a^(a>>>16))>>>0;
}

function materials(m,style,seed){
  const night=m.night||0,tint=Math.min(.87,(m.shadow?.22:0)+night*.65);
  function colour(hex){
    const c=parseInt(hex.slice(1),16);
    const ch=(i,d)=>Math.round(((c>>i)&255)*(1-tint)+d*tint);
    return 'rgb('+ch(16,21)+','+ch(8,34)+','+ch(0,54)+')';
  }
  const i=seed%stone.length,j=(seed>>>9)%sky.length;
  return {
    wall:colour(({fins:'#45505b',terracotta:'#b76146',market:'#ceb589',clinic:'#e5ece9',
      workshop:'#b8b9ad',glass:'#73808b'})[style]||stone[i]),
    trim:colour(({fins:'#d5c9ac',terracotta:'#733e2d',market:'#826a58',clinic:'#227478',
      corner:'#6d645d',workshop:'#44586a'})[style]||trim[i]),
    cap:colour('#fff8e0'),lit:colour('#f3ead5'),shade:colour('#897f76'),
    glass:colour(sky[j]),base:colour(dark[j]),reflection:colour('#aac5cf'),
    leaf:colour('#5b803b'),sun:colour('#a7b75d'),pot:colour('#b56842'),night,colour
  };
}

export function paintShops(g,w,h,m,b,profile){
  const {style,main,edge=0,span,name,shops,venue,door=.5}=profile;
  const seed=(profile.seed??b.id)>>>0,floors=levels(profile);
  const W=Math.min(1536,Math.max(1,Math.round(span*10))),H=height(profile),G=H-ground;
  const X=x=>Math.max(0,Math.min(w,Math.round(x*w/W)));
  const Y=y=>Math.max(0,Math.min(h,Math.round(y*h/H)));
  function r(x,y,width,depth,colour){
    if(width<=0||depth<=0)return;
    const a=X(x),d=Y(y),u=X(x+width),v=Y(y+depth);
    if(u<=a||v<=d)return;
    g.fillStyle=colour;
    g.fillRect(a,d,u-a,v-d);
  }
  function word(label,x,y,width,size,colour){
    const pixels=X(x+width)-X(x),font=Math.round(size*h/H);
    if(!label||pixels<13||font<4)return;
    // Stack narrow fascia names at street resolution. The tenant entry
    // stays intact for the building directory and the selection overlay.
    if(size>8&&pixels<label.length*font*.31&&font>=8){
      const half=label.length/2,left=label.lastIndexOf(' ',half),right=label.indexOf(' ',half);
      const cut=right<0||left>0&&half-left<=right-half?left:right;
      if(cut>0){
        word(label.slice(0,cut),x,y-2.5,width,4.5,colour);
        word(label.slice(cut+1),x,y+2,width,4.5,colour);
        return;
      }
    }
    g.font='bold '+font+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=colour;
    g.fillText(label.toUpperCase(),X(x+width*.5),Y(y),pixels);
  }
  const p=materials(m,style,seed),front=main||shops?.length,detail=w>=W*.56&&h>=H*.53;
  const lit=p.night>.27,white=lit?lamp:p.cap;
  const sideSeed=(seed+Math.imul(edge+1,977))>>>0;
  function plant(x,y,size){
    r(x-size*.34,y-4,size*.68,4,p.pot);r(x-size*.4,y-5,size*.8,1,p.lit);
    r(x-size*.48,y-9,size*.88,5,'#274734');r(x-size*.23,y-12,size*.59,7,p.leaf);
    r(x-size*.42,y-10,size*.5,3,p.sun);r(x+size*.13,y-13,size*.18,3,p.sun);
  }
  function condenser(x,y){
    r(x+1,y+2,10,6,half);r(x,y,10,6,p.lit);r(x,y+5,10,1,p.shade);
    r(x+1,y+1,5,3,p.shade);r(x+2,y+1,3,3,coal);
    r(x+7,y+1,2,1,p.trim);r(x+9,y+2,2,1,p.shade);
  }
  function windows(x,y,a,d,n,k,clear=d,curtains=false){
    const width=a/n;
    r(x,y,a,d,ink);r(x,y+d,a,1,p.shade);
    for(let i=0;i<n;i++){
      const u=x+i*width+1,z=width-1,id=pattern(k+i*19)%31;
      const warm=lit&&id<9;
      r(u,y+1,z,d-2,warm?'#ab724d':p.glass);
      r(u,y+1,z,d*.43,warm?'#edbc73':p.reflection);
      r(u,y+d*.59,z,d*.41-1,warm?'#704336':p.base);
      r(u,y+1,1,d-2,glint);
      if(!warm&&id%4===0)r(u,y+1,z,d-2,shadow);
      if(id%5===1||curtains){
        const end=curtains?d-2:3+id%(d*.48);
        r(u,y+1,z,end,warm?'#edc48d8a':'#e3dcd07a');
        if(curtains)r(u+z*.32,y+1,z*.35,d-2,half);
        if(detail)for(let t=2;t<end;t+=3)r(u,y+t,z,1,shadow);
      }else if(detail){
        r(u,y+d-4-id%5,z*.63,3+id%5,shadow);
        r(u+2,y+2,z-4,1,warm?'#fff8cd':'#cbe6eb8a');
        if(z>=8&&id%4===1){
          r(u+1,y+d-7,z-3,2,coal);
          r(u+2,y+d-11,z*.46,4,coal);
        }
      }
      // The live patch must stay above the rail and behind all mullions.
      if(lit&&m.window&&id%3===0&&!curtains&&clear>6){
        const left=i===0&&style==='fins'?u+3:u+1;
        const A=X(Math.max(7,left)),B=Y(y+2),C=X(Math.min(W-7,u+z-1)),D=Y(y+clear-2);
        if(C-A>=3&&D-B>=3)m.window(A,B,C-A,D-B);
      }
    }
    r(x,y,a,2,half);
  }
  function railing(x,y,a,k){
    r(x,y+3,a,6,'#39556189');
    for(let j=2;j<a-1;j+=4)r(x+j,y+1,1,8,coal);
    r(x,y+1,a,1,ink);r(x,y,a,1,p.cap);
    r(x-1,y+9,a+2,2,p.shade);r(x-1,y+9,a+2,1,p.lit);
    if(k%3===0&&a>15)plant(x+(k%2?.72:.27)*a,y+9,9);
  }
  function louvres(x,y,a,d){
    r(x,y,a,d,ink);
    for(let j=1;j<d-1;j+=3){
      r(x+1,y+j,a-2,2,p.shade);r(x+1,y+j,a-2,1,p.lit);
    }
  }

  r(0,0,W,H,p.wall);
  if(w<7||W<11||h<9){
    r(0,0,W*.6,H,p.trim);r(0,0,W,3,p.cap);r(W-1,0,1,H,half);
    for(let y=parapet;y<G;y+=storey)r(0,y,W,2,p.shade);
    r(0,G,W,ground,shadow);return true;
  }
  if(b.kind==='kindergarten'&&!shops?.length){
    school(r,word,windows,plant,p,profile,W,G,H,sideSeed);
    return true;
  }
  if(b.kind==='construction'&&!shops?.length){
    construction(r,word,p,profile,W,G,H,sideSeed);
    return true;
  }

  // Bays repeat in metres. Projecting slab edges, shutters and sun screens
  // run across the entire storey instead of restarting inside every window.
  const glazed=style==='glass'||style==='fins'||style==='corner'||style==='campus';
  const width=(glazed?28:35)+(seed>>>3)%10;
  const count=Math.max(1,Math.round(W/width)),a=W/count;
  const shaft=count>4?(sideSeed%2?1:count-2):-1;
  const service=!front&&count>=2?sideSeed%count:-1;
  const screen=style==='glass'?(seed>>>13)%4:-1;
  const braces=front&&screen===0&&count>=3?(seed%2?0:count-1):-1;
  const tower=style==='campus'||style==='fins';
  for(let j=0;j<floors-1;j++){
    const y=parapet+j*storey;
    r(0,y,W,2,shadow);
    for(let i=0;i<count;i++){
      const x=i*a,k=pattern(sideSeed+i*37+j*173)%97;
      if(i===service){
        r(x,y,a,storey,p.trim);r(x+2,y,a-4,storey,half);
        louvres(x+4,y+3,a-8,7);
        r(x+a-5,y,2,storey,p.shade);r(x+a-5,y,1,storey,p.cap);
        if(a>=20)condenser(x+5,y+15);
        if(a>=32)condenser(x+16,y+15);
        r(x+2,y+23,a-5,2,p.wall);
        continue;
      }
      if(glazed){
        const slim=style==='fins',campus=style==='campus',curve=style==='corner';
        const fins=screen===3&&(i+j%2)%3===0;
        const inset=slim?3:campus?2:fins?4:0,top=slim?2:campus?6:curve||screen===1?4:0;
        const balcony=curve&&i===(j%2?0:count-1)&&a>=22;
        if(campus||curve)r(x,y,a,storey,p.lit);
        if(tower&&i===shaft)continue;
        const clear=i===braces?0:balcony?15:fins?29:slim?27:storey-top*2;
        windows(x+inset,y+top,a-2*inset,storey-top*2,Math.max(1,Math.round(a/11)),k,clear);
        if(slim){
          r(x,y,5,storey,p.trim);r(x,y,1,storey,p.lit);r(x+5,y,2,storey,half);
          r(x+1,y,1,storey,p.shade);r(x+3,y,1,storey,p.shade);
          r(x+5,y+29,a-6,4,coal);
        }
        if(fins){
          r(x,y,4,storey,p.trim);r(x,y,1,storey,p.cap);
          r(x+a-4,y,4,storey,p.lit);r(x+a-1,y,1,storey,shadow);
          r(x,y+29,a,4,p.trim);r(x,y+29,a,1,p.cap);
        }
        if(balcony){
          r(x,y+23,a,7,p.base);railing(x+2,y+20,a-4,j*3);
        }
      }else if(style==='terracotta'){
        if((i===shaft||k%6===0)&&a>=20){
          r(x+2,y+2,a-4,28,p.trim);
          for(let v=0;v<6;v++)for(let u=4+v%2*2;u<a-5;u+=5){
            r(x+u,y+4+v*4,3,2,ink);r(x+u,y+6+v*4,3,1,p.pot);
          }
        }else{
          r(x+2,y+3,a-4,26,p.trim);
          windows(x+5,y+5,a-10,21,a>23?2:1,k,k%3===0?9:21);
          r(x+3,y+26,a-6,2,p.cap);
          if(k%3===0&&a>=20)plant(x+10,y+26,8);
        }
      }else if(style==='clinic'){
        r(x,y,a,storey,p.lit);r(x,y,1,storey,shadow);
        windows(x+3,y+4,a-7,16,Math.max(1,Math.round(a/12)),k,9);
        r(x+4,y+13,a-9,6,'#aedbdad0');r(x+1,y+21,a-2,3,p.trim);
        if(k%3===1&&a>18)louvres(x+4,y+25,a-8,6);
      }else if(style==='workshop'){
        for(let u=1;u<a-2;u+=4){
          r(x+u,y,1,storey,shadow);r(x+u+1,y,1,storey,glint);
        }
        if(k%4===1)louvres(x+2,y+5,a-4,14);
        else windows(x+3,y+4,a-6,13,Math.max(1,Math.round(a/8)),k);
        r(x,y,2,storey,p.trim);
      }else{
        const hotel=style==='hotel',arcade=style==='arcade';
        r(x+2,y+2,a-4,28,p.shade);r(x+2,y+2,a-4,3,half);
        windows(x+5,y+5,a-10,21,a>=28?3:1,k,10,hotel&&k%4!==1);
        if(arcade){
          for(let n=0;n<3;n++){
            r(x+2,y+2+n,5-n*2,1,p.wall);r(x+a-7+n*2,y+2+n,5-n*2,1,p.wall);
          }
          r(x,y,3,storey,p.lit);r(x+3,y,2,storey,shadow);
        }
        if(!arcade&&!hotel&&k%4===0&&a>=25){
          condenser(x+3,y+20);r(x+12,y+22,2,9,p.lit);
          r(x+5,y+4,a-10,4,p.trim);
        }else if(!arcade&&!hotel&&k%3===0){
          r(x+2,y+15,a-4,3,p.trim);
          for(let u=4;u<a-5;u+=5)r(x+u,y+15,2,3,p.wall);
          r(x+2,y+18,a-4,2,shadow);
          r(x+3,y+25,a-6,3,p.wall);
          if(a>=17)plant(x+a*.57,y+25,8);
        }else railing(x+2,y+19,a-4,k);
        if(hotel&&a>=20){
          const u=x+(i%2?1:a-6);
          r(u,y,5,storey,p.trim);r(u,y,1,storey,p.lit);
          r(u+2,y,1,storey,shadow);r(u+4,y,1,storey,shadow);
        }
      }
    }
    if(screen===1){
      r(0,y+29,W,5,p.lit);r(0,y+29,W,1,p.cap);
      r(0,y+31,W,1,p.trim);r(0,y+33,W,2,half);
    }else if(style==='corner'||style==='campus'){
      const band=style==='corner'?6:8,shift=(j+seed)%3;
      r(0,y+storey-band/2,W,band,p.lit);r(0,y+storey-band/2,W,1,p.cap);
      for(let z=1;z<band;z+=2)r(0,y+storey-band/2+z,W,1,'#4d361a26');
      r(0,y+storey+band/2-1,W,2,shadow);r(0,y+storey-band/2,4+shift*4,band,p.shade);
    }else if(style!=='fins'){
      r(0,y+storey-2,W,2,style==='glass'?coal:p.trim);
      r(0,y+storey-2,W,1,style==='glass'?p.base:p.cap);
    }
  }

  if(floors>1&&glazed){
    // Sky streaks and reflected blocks line up across panes and floor joints.
    for(let i=1;i<9;i++){
      const x=W*i/10,z=11+(sideSeed+i*53)%21;
      r(x,G-z,W*.1,z-2,'#25344d27');r(x+2,G-z-3,W*.05,3,'#25344d27');
    }
    if(front&&(style==='glass'||style==='fins')){
      for(let y=parapet;y<G-1;y+=2){
        const x=W*(.45+seed%4*.12)-(y-parapet)*.52;
        r(x,y,W*.087,2,'#ddf6ff21');r(x-4,y,2,2,'#e6f6ff26');
      }
    }
    if(shaft>=0&&service!==shaft&&tower){
      const x=shaft*a;
      r(x,0,a,G,style==='campus'?p.trim:p.wall);r(x+2,0,2,G,p.lit);
      for(let y=parapet;y<G;y+=storey){
        if(style==='campus')louvres(x+6,y+2,a-12,25);
        else for(let i=7;i<a-6;i+=6)r(x+i,y+4,3,20,ink);
      }
      r(x+a-2,0,2,G,shadow);r(x+a,0,3,G,half);
    }
    if(braces>=0){
      const x=braces===0?3:W-a;
      r(x,0,a-3,G,'#28414c55');
      for(let y=parapet;y<G;y++){
        const u=Math.floor((y-parapet)/storey),t=(y-parapet)/storey-u;
        for(const z of [t,1-t])r(x+z*(a-6),y,3,1,p.lit);
      }
    }
    if(front&&W>100&&style!=='fins'&&count>=4){
      const n=(seed>>>7)%3,c=(seed>>>8)%2?W-6:0;
      r(c,0,6,G,p.lit);r(c+1,0,1,G,p.cap);r(c+5,0,2,G,half);
      if(n===0)for(let y=parapet;y<G;y+=storey){
        r(c,y+2,6,13,p.trim);r(c,y+2,6,1,p.cap);
      }
    }
  }

  if(!front){
    // Corner glazing turns the corner with the street entrance. Reserve
    // the service door for a single rear wall, even on irregular footprints.
    const ring=b.frontages,n=ring?.length||4,entry=ring?.findIndex(f=>f.main)??0;
    const turn=(edge-entry+n)%n,back=turn===Math.round(n/2);
    const gap=Math.max(1,Math.round(W/48)),unit=W/gap;
    r(0,G,W,ground,p.shade);r(0,G,W,4,half);r(0,H-4,W,4,p.trim);
    for(let i=0;i<gap;i++){
      const x=i*unit,k=pattern(sideSeed+i*31);
      const corner=turn===1&&i===0||turn===n-1&&i===gap-1;
      if(unit>=25&&back&&i===gap-1){
        louvres(x+4,G+7,unit-10,8);
        const u=x+unit*.5-8;
        r(u,H-25,16,25,ink);r(u+1,H-24,14,23,p.trim);
        r(u+3,H-21,10,5,p.glass);r(u+12,H-13,2,1,p.cap);
        r(u-1,H-27,18,1,white);
      }else if(unit>=24&&(corner||!back&&k%3!==1)){
        r(x,G+3,unit,39,p.wall);r(x+3,G+4,unit-6,5,p.trim);
        windows(x+4,G+10,unit-9,23,Math.round(unit/13),k,0);
        r(x+4,G+24,unit-9,2,glint);r(x+2,G+33,unit-5,2,p.cap);
        if(corner||k%3===0){
          r(x+3,H-7,unit-7,5,p.trim);r(x+3,H-7,unit-7,1,p.lit);
          for(let t=9;t<unit-6;t+=11)plant(x+t,H-4-k%3,9);
        }
      }else if(unit>=26&&k%3!==2){
        louvres(x+4,G+7,unit-10,8);
        condenser(x+6,H-17);r(x+15,H-15,unit-17,1,p.lit);
        r(x+6,H-10,unit-14,2,p.trim);
        r(x+3,G+16,1,15,p.trim);r(x+3,G+30,4,1,p.trim);
      }else if(unit>=22){
        r(x+3,G+6,unit-7,34,ink);
        louvres(x+4,G+7,unit-9,32);r(x+unit*.5,G+7,2,32,p.trim);
      }
      r(x,G+2,2,ground-2,p.lit);r(x+2,G+2,1,ground-2,shadow);
    }
    r(W-4,0,2,H,p.trim);r(W-3,0,1,H,p.lit);
    for(let y=G+8;y>0;y-=22)r(W-5,y,4,2,ink);
  }else{
    const bays=shops?.length||1,unit=W/bays;
    for(let i=0;i<bays;i++){
      const s=shops?.[i];
      const kind=s?.kind||venue||(b.kind==='office'||b.kind==='commercial'?'office':style);
      const label=s?s.name:name;
      const x=i*unit;
      function local(u,v,dx,dy,colour){
        const l=Math.max(0,u),t=Math.max(0,v);
        r(x+l,G+t,Math.min(unit,u+dx)-l,Math.min(ground,v+dy)-t,colour);
      }
      const mid=unit*(bays===1?door:.5);
      store(local,unit,p,kind,(sideSeed+i*79)>>>0,mid,detail);
      const signWidth=Math.min(unit-6,Math.max(76,(label?.length||0)*6));
      const signX=Math.max(3,Math.min(unit-3-signWidth,mid-signWidth*.5));
      word(label,x+signX,G+7,signWidth,8.2,lit?'#ffdda1':silk);
      if(unit>40){
        if(mid>23)plant(x+7,H-3,9);
        if(mid<unit-23)plant(x+unit-7,H-3,9);
      }
    }
    for(let i=0;i<=bays;i++){
      const x=unit*i;
      r(x-2,G,4,ground,p.wall);r(x-2,G,1,ground,p.cap);r(x+1,G,1,ground,p.shade);
    }
  }

  r(0,0,W,parapet,p.trim);r(0,0,W,2,p.cap);r(0,2,W,1,p.shade);
  r(0,parapet-1,W,2,half);r(0,G,W,1,p.cap);r(0,G+1,W,1,shadow);
  if(main&&name&&shops?.length&&floors>1&&name!==shops[0].name){
    const width=Math.min(W-2,name.length*5+10);
    r(1,0,width,parapet,coal);
    word(name,2,3.5,width-2,6,white);
  }
  r(0,0,1,H,p.lit);r(W-1,0,1,H,half);
  return true;
}

// Open slabs show through the debris net. Keep the work gate and project
// board on the actual street side, with continuous hoarding on the return.
function construction(r,word,p,profile,W,G,H,seed){
  const [concrete,slab,brick,cane,fence]=['#a19a8f','#d4cbb7','#b26d49','#b88c60','#4a7382'].map(p.colour);
  const net=p.night>.27?'#205b52a8':'#368d73aa';
  const bays=Math.max(1,Math.round(W/41)),unit=W/bays;
  r(0,0,W,H,p.base);
  for(let y=parapet;y<=G;y+=storey){
    const k=pattern(seed+y);
    r(0,y,W,6,ink);
    for(let i=0;i<bays;i++){
      const x=i*unit;
      r(x+unit*.6,y+5,5,28,p.shade);r(x+unit*.6,y+5,2,28,half);
      if((k+i)%3!==0){
        const rows=1+pattern(k+i)%6;
        for(let j=0;j<rows;j++){
          const a=unit*(1-j*.1);
          r(x,y+29-j*4,a,4,brick);r(x,y+29-j*4,a,1,shadow);
          for(let v=5+j%2*4;v<a-2;v+=9)r(x+v,y+29-j*4,1,4,shadow);
        }
      }
      r(x,y,5,storey,concrete);r(x,y,1,storey,slab);r(x+5,y,2,storey,half);
      if(y===parapet)for(let j=1;j<5;j+=2)r(x+j,0,1,6,p.trim);
    }
    r(0,y-3,W,5,concrete);r(0,y-3,W,1,slab);r(0,y+1,W,1,shadow);
  }
  const start=seed%2?0:Math.floor(W*.35);
  for(let x=start;x<Math.min(W,start+W*.65);x+=16){
    const end=G+(pattern(seed+x)%4)*3;
    r(x,3,16,end,net);
    for(let y=4;y<end;y+=3)r(x,y,16,1,'#9dd6b535');
    r(x,2,1,end,cane);
    for(let y=6;y<end;y+=16){
      r(x,y,16,1,cane);r(x,y,2,2,slab);
      if((x+y)%3===0)for(let j=1;j<16;j++)r(x+j,y+j,1,1,cane);
    }
  }
  const top=H-23;
  r(0,top,W,23,fence);r(0,top,W,1,slab);
  for(let x=1;x<W;x+=4){
    r(x,top+1,1,21,shadow);r(x+1,top+1,1,21,glint);
    if(x%32===1)r(x,top,2,23,concrete);
  }
  r(0,H-3,W,3,p.shade);
  if(profile.main){
    const gate=Math.min(W-2,44),mid=Math.min(W-gate*.5,Math.max(gate*.5,W*(profile.door??.5)));
    const x=mid-gate*.5;
    r(x,top-3,gate,26,ink);r(x+1,top-1,gate-2,24,p.trim);
    r(x,top+7,gate,3,ink);
    for(let i=1;i<gate-4;i+=7)for(let j=0;j<3;j++)r(x+i+j,top+9-j,3,1,lamp);
    r(mid,top,1,23,ink);r(mid-2,top+12,5,2,slab);
    if(profile.name){
      const width=Math.min(W,profile.name.length*6+8),left=Math.max(0,Math.min(W-width,mid-width*.5));
      r(left,top-14,width,12,ink);r(left,top-14,width,1,slab);
      word(profile.name,left+2,top-8,width-4,8,silk);
    }
  }
}

// Two nearby preschool footprints have very different widths. The mural
// wraps the side walls, with the gate only on the mapped entrance edge.
function school(r,word,windows,plant,p,profile,W,G,H,seed){
  const {main,name,door=.5}=profile;
  const [teal,yellow,red,leaf,sky]=['#157576','#ffc24b','#d55c46','#89b648','#9dd6df'].map(p.colour);
  const colours=[teal,yellow,red,leaf];
  const bays=Math.max(1,Math.round(W/31)),unit=W/bays;
  r(0,0,W,H,p.lit);r(0,0,W,5,teal);r(0,0,W,1,p.cap);
  for(let y=parapet;y<G;y+=storey){
    for(let i=0;i<bays;i++){
      const x=i*unit,c=colours[(seed+i)%4];
      r(x+1,y,unit-2,30,c);r(x+4,y+2,unit-8,27,shadow);
      windows(x+5,y+4,unit-10,21,2,seed+i*7+y,11);
      r(x+3,y+25,unit-6,2,p.cap);r(x+4,y+27,unit-8,1,shadow);
      for(let t=6;t<unit-7;t+=4)r(x+t,y+15,1,10,ink);
      r(x+5,y+15,unit-10,1,ink);
    }
  }
  r(0,G,W,ground,sky);r(0,G,W,2,teal);
  for(let i=0;i<bays;i++){
    const x=i*unit+unit*.5;
    if(main||i%3===1){
      r(x-unit*.36,G+14,unit*.72,17,p.cap);
      windows(x-unit*.36+2,G+16,unit*.72-4,13,2,seed+i,0);
    }else{
      r(x-7,G+10,16,3,p.cap);r(x-3,G+8,7,3,p.cap);
      r(x-1,G+21,2,18,wood);r(x-8,G+20,15,8,teal);
      r(x-5,G+17,10,8,leaf);r(x-2,G+16,5,6,leaf);
      r(x-3,G+19,2,2,yellow);r(x+4,G+24,2,2,red);
    }
    r(x-unit*.5,H-8,unit,8,teal);r(x-8,H-10,16,3,leaf);
    for(let t=0;t<unit-3;t+=5){
      const u=i*unit+t+1;
      r(u,H-11,3,9,p.cap);r(u+1,H-12,1,1,p.cap);
    }
  }
  r(0,H-8,W,1,p.shade);r(0,H-2,W,2,p.shade);
  if(main){
    const d=Math.min(W-4,19),cx=Math.max(d*.5+2,Math.min(W-d*.5-2,W*door)),left=cx-d*.5;
    r(left-2,G+12,d+4,32,yellow);r(left,G+14,d,30,ink);
    r(left+1,G+15,d-2,26,p.night>.27?'#9d6841':teal);
    r(left+2,G+17,d-4,14,p.glass);r(cx,G+15,1,26,ink);
    r(cx-2,G+28,1,3,p.cap);r(cx+2,G+28,1,3,p.cap);
    r(left-1,H-3,d+2,3,p.cap);r(left-2,H-2,d+4,1,p.shade);
    if(left>14)plant(left-8,H-1,10);
    if(left+d<W-14)plant(left+d+8,H-1,10);
    r(0,G+1,W,11,'#155256');r(0,G+12,W,1,yellow);r(0,G+13,W,2,shadow);
    word(name,2,G+7,W-4,8,p.night>.27?lamp:silk);
  }
  r(0,0,1,H,p.cap);r(W-2,0,2,H,half);
}

// Displays sit behind the glass. The central leaf and its sill stay
// readable even on a narrow lane or when the camera looks along the wall.
function store(r,w,p,kind,seed,position,detail){
  if(/^(company|it|government|community_centre|political_party)$/.test(kind))kind='office';
  if(kind==='hostel')kind='hotel';
  const food=/^(restaurant|cafe|fast_food|pub|bar|bakery|pastry|ice_cream)$/.test(kind);
  const bar=kind==='pub'||kind==='bar';
  const clinic=/^(clinic|pharmacy|chemist|hospital)$/.test(kind);
  const fashion=/^(clothes|fashion|shoes|tailor)$/.test(kind);
  const lobby=/^(glass|campus|fins|terracotta|corner|hotel|office|apartment|arcade)$/.test(kind);
  const workshop=/^(workshop|car_repair|tyres|hardware)$/.test(kind);
  const striped=food&&!bar&&kind!=='fast_food'||kind==='market'||kind==='grocery';
  const lit=p.night>.27,light=lit?'#ffdf9e':silk;
  const accent=clinic?'#196653':kind==='hotel'?'#713637':bar?'#442e3d':kind==='fast_food'?'#aa3f32':kind==='ice_cream'?'#a85369':
    food?['#954027','#744131','#2b5548','#903e3c'][seed%4]:
    kind==='bank'?'#214778':kind==='electronics'?'#193545':fashion?'#703a49':
    lobby?[coal,'#5c4739','#2c5358','#37363c'][seed%4]:['#385862','#98502f','#425349','#4f4660'][seed%4];
  r(0,0,w,45,ink);
  const wall=bar?'#442b29':food?'#845337':lobby?p.base:clinic?'#6d8e90':'#505560';
  r(2,13,w-4,28,lit?clinic?'#87aaa5':bar?'#835145':'#bd8559':wall);
  r(2,14,w-4,3,half);
  r(2,31,w-4,10,shadow);
  if(workshop){
    const d=seed%2?8:12;
    r(2,12,w-4,d,p.shade);for(let y=13;y<12+d;y+=2)r(2,y,w-4,1,p.lit);
    r(2,11+d,w-4,1,ink);
  }
  const door=Math.min(w*.84,27,Math.max(10,w*.23)),inset=door*.5+1;
  const centre=Math.max(inset,Math.min(w-inset,position)),L=centre-door*.5;
  function counter(x){
    r(x-6,31,12,9,wood);r(x-6,31,12,2,p.lit);
    r(x-4,25,8,5,ink);r(x-3,26,6,3,p.glass);r(x,30,1,1,ink);
    r(x-4,35,8,1,'#e89c5677');
  }
  function couch(u,span,tone){
    r(u+3,28,span-6,9,tone);r(u+4,29,span-8,5,glint);
    r(u+2,32,span-4,6,tone);r(u+5,34,span-10,2,glint);
    r(u+4,38,2,2,ink);r(u+span-6,38,2,2,ink);
  }
  for(const [start,a] of [[2,L-2],[L+door,w-L-door-2]]){
    if(a<5)continue;
    const count=Math.max(1,Math.round(a/33)),span=a/count;
    for(let i=0;i<count;i++){
      const u=start+span*i,mid=u+span*.5,n=pattern(seed+i*29+Math.floor(start));
      const nearest=start===2?i===count-1:i===0;
      const desk=nearest&&(start===2||L<16);
      // Recesses and stone piers break up the very long high-street showrooms.
      if(!nearest&&count>4&&i%4===2){
        r(u,12,span,30,p.wall);r(u,12,span,4,shadow);r(u+2,15,span-4,26,p.trim);
        for(let n=4;n<span-4;n+=4)r(u+n,15,1,26,p.shade);
        r(mid-3,21,6,9,ink);r(mid-2,22,4,7,light);
        r(mid-5,31,10,2,glint);r(mid-7,33,14,2,glint);
        continue;
      }
      if(lit&&n%5===0)r(u,17,span,23,shadow);
      if(span>=10){
        if(food){
          r(mid,14,1,4,ink);r(mid-2,18,5,2,wood);r(mid-3,20,7,1,light);
        }else if(!workshop)r(u+2,16,span-4,1,light);
      }
      if(span>=14){
        if(lobby){
          if(desk)counter(mid);
          else if(nearest){
            r(mid-6,20,12,20,p.shade);r(mid-5,21,10,19,coal);
            r(mid-4,22,8,18,'#87949b');r(mid,22,1,18,ink);r(mid+5,28,1,2,light);
          }else if(n%3===0){
            r(mid-3,34,6,6,p.lit);r(mid,24,1,10,wood);
            r(mid-4,24,8,6,p.leaf);r(mid-2,21,3,10,p.sun);r(mid+2,26,4,5,p.leaf);
          }else{
            couch(u,span,p.trim);r(mid-5,19,10,7,p.lit);r(mid-4,20,8,5,p.glass);
            r(mid-4,23,5,2,p.leaf);
          }
        }else if(kind==='electronics'){
          const t=Math.min(span-4,24),x=mid-t*.5;
          r(x,19,t,13,ink);r(x+1,20,t-2,10,n%3?'#56a6cb':'#cd857e');
          r(x+1,26,t-2,4,n%3?'#398582':'#644875');r(x+2,24,t*.42,4,n%3?'#78bbc5':'#ab6571');r(x+t-5,21,3,3,lamp);
          r(mid-1,32,2,2,ink);r(mid-4,34,8,1,coal);r(x,35,t,3,p.lit);
        }else if(fashion&&nearest&&start>2){
          r(u+2,22,span-4,1,ink);
          for(let v=2;v<span-5;v+=5){
            r(u+v+1,23,1,3,p.lit);r(u+v,25,5,3,fabrics[(n+v)%6]);r(u+v+1,27,3,7+v%3,fabrics[(n+v)%6]);
          }
        }else if(fashion){
          for(const k of [-1,1]){
            const x=mid+k*span*.23;
            r(x-1,21,3,3,'#f1d1ad');r(x,24,1,15,ink);
            r(x-3,24,7,5,fabrics[(n+k+6)%6]);r(x-2,27,5,k===1?8:5,fabrics[(n+k+6)%6]);
            r(x-2,38,5,1,ink);
          }
        }else if(kind==='jewelry'||kind==='jewellery'){
          r(mid-6,26,12,8,ink);r(mid-3,23,6,4,ink);
          for(let i=0;i<4;i++)for(const k of [-1,1])r(mid+k*(4-i),26+i,1,2,lamp);
          r(mid-1,30,3,2,silk);r(u+1,34,span-2,2,light);r(u+1,36,span-2,4,wood);
        }else if(kind==='bank'&&!desk){
          counter(mid);r(mid-6,20,12,2,'#57768f');r(mid+2,22,1,10,p.lit);
        }else if(kind==='bank'){
          r(mid-6,19,12,20,p.lit);r(mid-5,20,10,2,accent);
          r(mid-4,24,8,6,coal);r(mid-3,25,6,4,'#96d6cf');
          r(mid-4,31,8,2,p.shade);r(mid-3,35,6,1,ink);
        }else if(kind==='furniture'){
          couch(u,span,fabrics[(seed+i+1)%6]);
          if(nearest){
            r(mid-5,19,10,6,p.lit);r(mid-4,20,8,4,p.glass);
          }else{
            r(mid,17,1,4,ink);r(mid-3,21,7,3,light);
          }
        }else if(kind==='gym'||kind==='fitness_centre'){
          for(const y of [23,28,33]){
            r(mid-6,y,12,1,p.lit);
            for(const k of [-1,1])r(mid+k*4-1,y-1,3,3,ink);
          }
          r(mid-1,21,2,18,coal);r(mid-6,38,12,1,coal);
        }else if(/^(salon|hairdresser|beauty)$/.test(kind)){
          r(mid-5,19,10,12,wood);r(mid-4,20,8,10,'#acd0ca');
          r(mid-5,32,10,4,ink);r(mid-3,29,6,5,'#84423b');r(mid,36,1,3,p.lit);r(mid-3,39,6,1,p.lit);
        }else if(kind==='ice_cream'||kind==='butcher'||kind==='showroom'){
          const frozen=kind==='ice_cream',colour=frozen?'#eca5a1':kind==='butcher'?'#bc6255':lamp;
          const step=frozen?5:8;
          r(u+1,24,span-2,15,ink);r(u+2,25,span-4,9,'#59777c');
          r(u+2,25,span-4,1,silk);
          for(let t=3;t<span-step;t+=step){
            r(u+t,31,step-1,3,frozen&&t%2?silk:colour);
            r(u+t+1,30-t%3,step-3,2+t%3,frozen&&t%2?lamp:colour);
          }
          r(u+2,31,span-4,2,glint);r(u+1,35,span-2,4,colour);
          if(kind==='showroom')r(mid-4,20,8,4,p.pot);
        }else if(kind==='bakery'||kind==='pastry'){
          r(u+2,25,span-4,15,wood);
          for(const shelf of [26,32]){
            r(u+3,shelf,span-6,5,ink);
            for(let v=3;v<span-6;v+=6){
              r(u+v,shelf+2,5,3,'#c97a45');r(u+v+1,shelf+1,3,2,(n+v)%3?silk:'#edb55d');
            }
          }
        }else if(kind==='alcohol'||bar&&(nearest||i%3===1)){
          for(const y of [28,35]){
            r(u+1,y,span-2,2,wood);r(u+2,y,span-4,1,lamp);
            for(let t=3;t<span-4;t+=4){
              const bottle=t%3?'#3d6449':'#ad5a31';
              r(u+t+1,y-6,1,3,bottle);r(u+t,y-4,3,4,bottle);r(u+t,y-3,3,2,p.lit);
            }
          }
          if(bar){r(u+1,32,span-2,8,wood);r(u+1,32,span-2,1,light);}
        }else if(kind==='fast_food'&&nearest){
          r(u+1,21,span-2,8,ink);
          for(let t=2;t<span-6;t+=7){
            r(u+t,22,6,6,light);r(u+t+1,23,4,3,accent);r(u+t+1,26,4,1,'#eda93f');
          }
          r(u+1,33,span-2,7,accent);r(u+1,33,span-2,1,silk);
          r(mid-3,30,6,3,ink);
        }else if(kind==='cafe'&&desk){
          r(mid-6,24,12,9,coal);r(mid-5,25,10,3,p.lit);
          r(mid-3,28,1,2,light);r(mid+2,28,1,2,light);
          r(mid-4,31,3,2,silk);r(mid+1,31,3,2,silk);
          r(u+1,33,span-2,7,wood);r(u+1,33,span-2,1,p.lit);
        }else if(food&&desk){
          r(mid-6,22,12,7,ink);r(mid-5,23,8,1,light);r(mid-5,25,6,1,p.lit);
          r(u+1,33,span-2,7,wood);r(u+1,32,span-2,2,p.lit);
          for(let v=2;v<span-4;v+=6)r(u+v,29,3,3,(n+v)%3?silk:p.pot);
        }else if(food){
          r(mid,31,1,9,ink);r(mid-6,30,12,2,wood);r(mid-5,30,10,1,'#eca863');
          r(mid-2,28,2,2,silk);r(mid+2,29,3,1,p.lit);
          for(const k of [-1,1]){
            r(mid+k*6,30,1,10,ink);r(mid+k*5-2,35,5,2,ink);
          }
        }else if(kind==='bicycle'){
          for(const k of [-1,1]){
            const x=mid+k*4;
            r(x-3,32,7,5,ink);r(x-2,31,5,7,ink);r(x-2,32,5,5,p.glass);
            r(x-1,33,3,3,p.lit);
          }
          r(mid-4,29,7,2,lamp);r(mid-3,27,1,7,lamp);r(mid+3,27,1,7,lamp);
          r(mid-5,27,4,1,ink);r(mid+2,26,4,1,ink);
          r(mid-2,31,5,3,lamp);r(mid-1,32,2,3,ink);
        }else if(kind==='copyshop'){
          r(mid-4,21,8,6,silk);r(mid-6,26,12,13,p.lit);r(mid-5,28,10,4,coal);
          r(mid-3,31,6,2,silk);r(mid-5,35,10,1,p.shade);
        }else if(kind==='studio'){
          r(mid-6,21,12,11,wood);r(mid-5,22,10,8,silk);r(mid-4,27,8,2,p.glass);
          r(mid-2,24,3,4,p.pot);r(mid-4,32,1,8,wood);r(mid+3,32,1,8,wood);
        }else if(workshop){
          r(u+1,28,span-2,12,n%2?'#aa3d29':'#505968');r(u+1,27,span-2,2,p.lit);
          for(let t=30;t<=36;t+=3)r(u+3,t,span-6,1,ink);
          r(mid-3,29,6,1,p.lit);
        }else{
          const books=kind==='books'||kind==='bookshop',step=books?7:5;
          for(let y=36;y>=23;y-=step){
            for(let j=2;j<span-3;j+=books?3:5){
              r(u+j,y-step+1+(n+j)%2,books?2:4,step-1,clinic?j%3?silk:'#63c0af':fabrics[(n+j+y)%6]);
            }
            r(u+1,y+1,span-2,1,ink);
          }
          if(!books){r(u+1,34,span-2,6,wood);r(u+1,34,span-2,1,p.lit);}
        }
      }
      if(detail&&span>12){
        r(u+1,15,2,24,'#b5e4ff26');
        for(let j=0;j<8;j++)r(u+span*.4-Math.floor(j*.62),18+j*2,3,2,'#cdefff38');
      }
      if(clinic||kind==='bank')r(u,29,span,2,'#d5f3e5bb');
      r(u,14,1,27,coal);r(u,40,span,1,p.shade);
    }
  }
  r(L,14,door,28,ink);r(L+1,15,door-2,26,lit?'#966345':p.base);
  r(L+1,15,door-2,3,glint);r(L+1,18,door-2,1,ink);
  r(L+1,19,door*.36,21,shadow);r(L+2,19,1,21,glint);
  if(door>13){
    r(centre+2,22,door*.27,4,silk);r(centre+3,23,door*.19,1,accent);
    r(L+1,40,door-2,1,p.lit);
  }
  r(centre,19,1,22,ink);r(centre-2,30,1,4,light);r(centre+2,30,1,4,light);
  r(1,42,w-2,3,p.shade);r(1,42,w-2,1,p.lit);r(1,44,w-2,1,p.cap);
  r(1,2,w-2,10,accent);r(2,11,w-4,1,light);
  if(striped){
    r(1,12,w-2,3,accent);
    for(let i=2;i<w-2;i+=7)r(i,12,3,3,p.lit);
    r(1,15,w-2,1,half);
  }else{
    r(1,12,w-2,2,p.shade);r(1,14,w-2,1,half);
    for(let i=8;i<w-5;i+=13)r(i,13,3,1,light);
  }
  if(clinic&&w>34){
    r(3,17,9,9,accent);r(6,18,3,7,silk);r(4,20,7,3,silk);
  }
  if(lobby&&w>48){
    const brass=kind==='hotel',trim=brass?'#d49a53':p.lit;
    for(const x of [L-5,L+door]){
      r(x,15,5,26,p.trim);r(x,15,1,26,trim);r(x+4,15,1,26,half);
      r(x+1,22,3,7,ink);r(x+2,23,1,5,light);r(x+1,30,3,2,glint);
    }
    r(L-8,12,door+16,4,accent);r(L-8,12,door+16,1,trim);r(L-8,16,door+16,2,half);
    for(let x=L-5;x<L+door+7;x+=6)r(x,15,2,1,light);
    for(let i=0;i<3;i++){
      r(L-5-i*2,39+i*2,door+10+i*4,2,p.shade);r(L-5-i*2,39+i*2,door+10+i*4,1,p.lit);
      if(brass)r(centre-6-i,39+i*2,13+i*2,2,accent);
    }
  }
}
