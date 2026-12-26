// Individually illustrated neighbours. Keep each window, bay and entrance on
// its physical edge in both the isometric and street projections.
const landmarks=new Map([
  [359809155,kohinoor],[359935319,imperio],[359719207,marathe],
  [359567649,orchid],[359567713,orchid],[1389359455,naidu],
  [358553556965,modiSquare],[359719218,mindseed]
]);
const dark='#202936',shade='#221c314d',recess='#18202f75',shine='#e2fbff63';
const light='#fff0be',gold='#f6bc57';

// The former PMC building has recessed ribbons of glass with tilting
// awning windows. Keep the concrete bands continuous around the corners.
function naidu({r,label,tone,pane,doors,plant,ac,ivory,pale,stone,slate,glass,lit,night,main,name,W,H,top,floor,G,edge,cx,seed}){
  const wall=tone(0xaaa6a5),trim=tone(0xccc8c3),lower=tone(0x76757b),green=tone(0x176461);
  const bays=Math.max(4,Math.round(W/14)),step=(W-4)/bays;
  r(0,0,W,G,wall);r(0,0,W,2,trim);r(0,2,W,1,shade);
  for(let i=0;i<20;i++)r(roll(i+seed)%W,3,1,roll(i)%12,'#5249441f');
  for(let y=top;y<G;y+=floor){
    r(0,y+14,W,18,dark);r(0,y+14,W,2,lower);
    for(let j=0;j<bays;j++){
      const x=2+step*j,n=roll(seed+y+j*5),open=j%2===1&&n%7!==1;
      pane(x,y+16,step,15,n,1,false,!open);
      if(open){
        r(x+1,y+17,step-2,7,dark);
        r(x+1,y+24,step-2,5,slate);
        r(x,y+23,step-1,1,trim);
        r(x+1,y+24,step-3,1,ivory);
        r(x+1,y+17,1,7,stone);r(x+step-3,y+17,1,7,stone);
      }else if(n%5===3)r(x+2,y+17,step-5,2,night?lit:shine);
      if(n%4===0)r(x,y+2,1,11,'#47455b18');
      if(!main&&edge===2&&j%6===4)ac(x,y+4);
    }
    r(0,y+15,W,3,recess);r(0,y+31,W,1,trim);r(0,y+32,W,1,lower);
  }
  r(0,G,W,43,slate);r(0,H-5,W,5,stone);
  for(let i=0;i<bays;i++){
    const x=step*i+2;
    pane(x,G+8,step,27,roll(seed+i),2,true,false);
    if(i%3===0){r(x,G,5,40,wall);r(x,G,1,39,pale);}
  }
  r(0,G,W,10,wall);r(0,G+10,W,3,shade);
  if(!main)return;
  doors(cx,36,lower);
  r(cx-57,G-1,114,15,green);
  r(cx-58,G-2,116,2,pale);
  r(cx-51,G+5,9,3,ivory);r(cx-48,G+2,3,9,ivory);
  label(name,cx-39,G+6,91,9,lit);
  r(cx-59,G+13,118,2,trim);r(cx-59,G+15,118,2,recess);
  for(const sign of [-1,1]){
    r(cx+sign*36,G+16,6,25,trim);
    r(cx+sign*36+4,G+16,2,25,stone);
    plant(cx+sign*49,H-2,true);
    r(cx+sign*60,H-18,13,9,green);
    for(let j=0;j<3;j++)r(cx+sign*60+2,H-16+j*2,8-j,1,pale);
  }
  r(2,G+1,W-4,1,'#fff8ef24');
}

function roll(k){
  const n=Math.imul(k^(k>>>16),0x7feb352d);
  return (n^(n>>>15))>>>0;
}

export function paintLandmark(g,w,h,m,b,profile){
  const paint=landmarks.get(b.id);
  if(!paint||!profile)return false;
  if(profile.shops?.length&&(paint!==modiSquare||profile.shops.some(p=>!['Maratha Samrat','Ellipsa Fitness Studio'].includes(p.name))))return false;
  const {main,span,edge,seed,door=.5}=profile;
  const W=Math.max(4,Math.round(span*10)),floors=Math.max(1,Math.min(22,profile.floors));
  const top=8,floor=paint===orchid?30:paint===kohinoor?37:33;
  const G=top+(floors-1)*floor,H=G+43;
  const X=x=>Math.max(0,Math.min(w,Math.round(w*x/W)));
  const Y=y=>Math.max(0,Math.min(h,Math.round(h*y/H)));
  function r(x,y,a,d,c){
    if(a<=0||d<=0)return;
    const l=X(x),t=Y(y),u=X(x+a),v=Y(y+d);
    if(l>=u||t>=v)return;
    g.fillStyle=c;g.fillRect(l,t,u-l,v-t);
  }
  function label(word,x,y,a,size,colour){
    const width=X(x+a)-X(x),font=Math.round(size*h/H);
    if(!word||width<10||font<4)return;
    g.fillStyle=colour;
    g.font='bold '+font+'px "Nirmala UI","Segoe UI",sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    g.fillText(word.toUpperCase(),X(x+a*.5),Y(y),width);
  }
  const dim=(m.shadow?.19:0)+(m.night||0)*.67,night=m.night>.28;
  function tone(rgb){
    const mix=(i,n)=>Math.round(((rgb>>i)&255)*(1-dim)+n*dim);
    return 'rgb('+mix(16,19)+','+mix(8,32)+','+mix(0,53)+')';
  }
  const ivory=tone(0xfff6e3),pale=tone(0xe9e6db),stone=tone(0x988e84),slate=tone(0x686970);
  const sky=tone(0x9bb9c5),glass=tone(0x406075),leaf=tone(0x54863c),bud=tone(0xa9bd65),clay=tone(0xb5623c);
  const wallSeed=roll(seed+edge*977),lit=night?light:ivory;
  function plant(x,y,large=false){
    const n=large?1.45:1;
    r(x-3*n,y-5*n,6*n,5*n,clay);r(x-4*n,y-5*n,8*n,n,pale);
    r(x-5*n,y-10*n,10*n,5*n,'#234c3c');r(x-4*n,y-12*n,6*n,7*n,leaf);
    r(x-5*n,y-11*n,4*n,3*n,bud);r(x+n,y-9*n,5*n,3*n,leaf);
    r(x+n,y-12*n,3*n,3*n,bud);
    if(large){
      r(x-n,y-17*n,2*n,10*n,leaf);r(x-3*n,y-19*n,3*n,6*n,bud);
      for(const side of [-1,1]){
        r(x+side*4*n-3*n,y-16*n,6*n,3*n,leaf);
        r(x+side*8*n-n,y-15*n,2*n,4*n,bud);
      }
    }
  }
  function ac(x,y){
    r(x+1,y+2,10,7,recess);r(x,y,10,7,stone);r(x,y,10,6,pale);
    r(x+1,y+1,5,4,slate);r(x+2,y+2,3,2,dark);r(x+7,y+1,2,1,glass);
  }
  function pane(x,y,a,d,k,n=2,grille=false,clear=true){
    const width=(a-1)/n,warm=night&&k%5<2;
    r(x,y,a,d,dark);
    for(let i=0;i<n;i++){
      const u=x+1+width*i,z=width-1;
      r(u,y+1,z,d-2,warm?'#92583d':glass);
      r(u,y+1,z,d*.46,warm?'#f1c180':sky);
      r(u,y+2,1,d-4,shine);
      if(k%3===0||grille){
        const curtain=warm?'#ffdda172':'#e7ddca70';
        r(u,y+1,z*.32,d-2,curtain);r(u+z*.69,y+1,z*.31,d-2,curtain);
        if(k%2)r(u+1,y+1,z-2,4,curtain);
      }
      if(!warm&&k%7===2)r(u,y+1,z,d-2,shade);
      if(k%4===3&&z>5)r(u+1,y+d-6,z-2,4,shade);
      // Live windows must never repaint a hotel sign, terrace laundry or
      // a street-level doorway when the evening lighting changes.
      if(night&&m.window&&clear&&y<G&&i===k%n){
        const l=X(u+1),t=Y(y+2),right=X(u+z-1),bottom=Y(y+Math.min(d-2,grille?8:12));
        if(right-l>=3&&bottom-t>=3)m.window(l,t,right-l,bottom-t,paint===orchid&&k%4===0);
      }
    }
    if(grille){
      for(let t=9;t<d;t+=3)r(x,y+t,a,1,recess);
      for(let u=3;u<a-1;u+=4)r(x+u,y+9,1,d-9,recess);
    }
    r(x,y,a,2,recess);r(x,y+d,a,1,pale);
  }
  function doors(cx,width,frame){
    const l=cx-width/2;
    r(l-2,H-30,width+4,29,frame);r(l,H-29,width,26,dark);
    for(const u of [l,cx]){
      r(u+1,H-28,width/2-2,22,night?'#9e6545':glass);
      r(u+1,H-28,width/2-2,4,shine);r(u+1,H-24,width/2-2,1,dark);
      r(u+2,H-23,1,15,shine);
    }
    for(const d of [-2,2])r(cx+d,H-17,1,5,lit);
    for(let i=0;i<3;i++){
      r(l-2-i,H-6+i*2,width+4+i*2,2,stone);
      r(l-2-i,H-6+i*2,width+4+i*2,1,pale);
    }
  }
  r(0,0,W,H,pale);
  paint({r,label,tone,pane,doors,plant,ac,ivory,pale,stone,slate,glass,lit,night,
    main,name:profile.name||'',W,H,top,floor,G,edge,cx:W*door,seed:wallSeed});
  r(0,0,1,H,ivory);r(W-1,0,1,H,shade);
  return true;
}

// Modi Square. The restaurant occupies level 1 (OSM node 12307314917).
// The entrance is on the south return, across the corner from the longer
// dining-room windows on Lane 4. Leave the service walls unbranded.
function modiSquare({r,label,tone,pane,doors,plant,ac,ivory,pale,stone,slate,night,W,H,G,edge,seed}){
  const street=edge===3,entry=edge===0;
  const garnet=tone(0x83291e),timber=tone(0x683d2e),brass=night?'#efb661':'#d59047';
  const window=night?'#c77c41':'#5b5850',lamp=night?'#ffedb4':'#ffd496';
  const n=street?5:3,bay=(W-6)/n;
  r(0,0,W,H,tone(0xd1bfa0));r(0,1,W,2,ivory);r(0,3,W,2,shade);
  r(0,G-2,W,4,slate);r(0,G+1,W,1,pale);
  if(!street&&!entry){
    for(let j=0;j<2;j++)for(let i=0;i<n;i++){
      const x=3+bay*i,y=9+j*37;
      pane(x,y,bay-4,17,seed+i,2,true);
      r(x-2,y-2,bay,2,pale);r(x-1,y+17,bay-1,2,stone);
      if((i+edge+j)%3===0)ac(x+3,y+20);
    }
    r(0,H-4,W,4,slate);return;
  }
  // Rosewood arches, scalloped lamp shades and set tables, behind glazing.
  r(2,5,W-4,G-5,timber);
  for(let i=0;i<n;i++){
    const x=3+i*bay,c=x+bay/2;
    r(x,13,bay-1,25,dark);r(x+1,14,bay-3,22,window);
    for(const side of [-1,1]){
      const edge=side<0?x:x+bay-1;
      for(const k of [0,1,2,3])r(edge+(side<0?0:k-4),14+k,4-k,1,timber);
      r(c+side*bay*.32-1,29,3,8,timber);
    }
    r(c-1,14,1,6,dark);r(c-3,19,5,2,brass);r(c-4,21,7,2,lamp);
    if(night)r(c-6,23,11,7,'#ff984c47');
    r(c-5,30,10,2,ivory);r(c-1,32,2,6,timber);
    r(c-2,28,4,2,brass);r(x+2,15,2,20,shine);
    r(x+bay-3,14,2,24,timber);r(x+bay-2,14,1,24,brass);
    r(x,35,bay,3,garnet);
    if(i%2===0)plant(x+4,39);
  }
  r(0,3,W,12,garnet);r(0,3,W,1,brass);r(0,14,W,1,brass);
  if(street){
    label('मराठा सम्राट',3,9,W*.4,8,lamp);
    r(W*.44,6,1,6,brass);
    label('Maratha Samrat',W*.46,9,W*.52,8,lamp);
  }else label('मराठा सम्राट',3,9,W-6,10,lamp);
  r(0,G,W,2,ivory);r(0,G+2,W,3,recess);
  if(street){
    // The open stilt bays have stop blocks and painted hazard stripes.
    r(0,G+4,W,39,dark);r(0,H-4,W,4,stone);
    for(let i=0;i<4;i++){
      const x=2+i*(W-4)/4,a=(W-4)/4;
      r(x,G+5,a-2,5,slate);r(x+11,G+10,10,1,lamp);
      r(x+4,G+15,a-7,22,tone(0x4c4b49));r(x+6,H-8,a-10,3,stone);
      r(x,G+4,5,38,pale);r(x,G+28,5,14,dark);
      for(let j=0;j<2;j++)r(x,G+30+5*j,5,2,brass);
      if(i===1||i===2){
        // Two wheelers tucked under the upper floor.
        for(const u of [x+10,x+22]){
          r(u,H-11,9,2,dark);r(u+3,H-12,3,8,dark);
          r(u+1,H-16,7,8,i===1?slate:garnet);r(u+1,H-18,7,3,dark);
          r(u+3,H-20,3,2,brass);r(u-1,H-21,11,1,stone);
          r(u+2,H-14,5,2,ivory);r(u+3,H-10,3,2,slate);
        }
      }
    }
    plant(W-10,H-1,true);
  }else{
    const mid=W*.41;
    r(4,G+3,W-8,37,timber);r(6,G+5,W-12,34,dark);
    doors(mid,24,brass);
    // Stair treads rise toward the entrance, in cutaway behind the glass.
    for(let j=0;j<10;j++){
      const x=mid+12+j*2.5,y=H-5-j*2;
      r(x,y,4,H-y,stone);r(x,y,4,1,ivory);r(x,y-9,3,1,brass);
      if(j%3===0)r(x,y-9,1,9,slate);
    }
    r(3,G+2,W-6,10,timber);label('Modi Square',5,G+7,W-10,7,lamp);
    plant(9,H-1,true);plant(W-6,H-2);
  }
  // Ellipsa shares the address. Its directory plaque doesn't assign it
  // to a specific floor as only the restaurant level is mapped.
  const x=street?W*.53:W*.63,y=street?G+3:G+13,a=street?W*.43:W*.31;
  r(x,y,a,12,dark);r(x+.6,y+.6,a-1.2,10.8,tone(0x1b4645));
  r(x,y+11,a,1,night?'#b1f4bf':'#88c3a3');
  label('Ellipsa',x+1,y+4,a-2,street?7:5,ivory);
  label('Fitness Studio',x+1,y+9,a-2,4,night?'#e9ffb9':'#b6dbb7');
}

// Mindseed on the Emirus cross street. A low roofline and an illustrated
// entrance distinguish the preschool from the four-storey housing beside it.
function mindseed({r,label,tone,pane,doors,plant,pale,stone,slate,main,W,H,G,seed}){
  const teal=tone(0x235e67),honey=tone(0xedac36),red=tone(0xb64b38);
  const colours=[teal,honey,red,tone(0x6e9d42),tone(0x4a89ab)];
  const count=Math.round(W/24),step=(W-4)/count;
  r(0,0,W,H,tone(0xf3d9aa));r(0,1,W,3,teal);r(0,4,W,1,shade);
  for(let i=0;i<count;i++){
    const x=2+i*step,c=colours[i%5];
    r(x,10,step-1,26,c);pane(x+2,12,step-5,21,seed+i,2,true);
    r(x,34,step-1,3,pale);r(x,37,step-1,2,shade);
    if(!main)pane(x+2,G+10,step-5,16,seed+i,2,true);
    for(let j=0;j<3;j++){
      const y=H-9-(i*5+j*7)%6;
      r(x+step*j/3,y,step/3-1,H-y,colours[(i*3+j)%5]);
      r(x+step*j/3+1,y-1,step/3-3,1,colours[(i*3+j)%5]);
    }
  }
  r(0,G-2,W,5,stone);r(0,G-2,W,1,pale);r(0,G+3,W,2,shade);
  if(!main)return;
  r(3,G+2,W-6,12,teal);label('mindseed',6,G+8,W-12,9,light);
  doors(W/2,21,red);
  for(const x of [6,W-17]){
    r(x,H-27,12,11,honey);r(x+1,H-25,9,1,slate);r(x+1,H-22,6,1,red);
    plant(x+6,H-2);
  }
}

// Narrow hotel with grilled corner windows, a ribbed metal awning,
// two hanging lanterns and a gold-on-charcoal arrival sign.
function kohinoor({r,label,tone,pane,doors,plant,ac,ivory,pale,stone,slate,lit,main,name,W,H,top,floor,G,cx,seed}){
  const pearl=tone(0xd2d1cb),ash=tone(0x888994),charcoal=tone(0x555766);
  const count=Math.max(1,Math.round(W/37)),bay=W/count;
  r(0,0,W,G,pearl);
  for(let y=top;y<G;y+=floor){
    for(let i=0;i<count;i++){
      const x=i*bay,k=roll(seed+y+i*43),end=i===0||i===count-1;
      r(x,y,bay,4,shade);
      r(x+2,y+4,bay-4,26,pale);
      const a=end?bay-9:bay-14;
      pane(x+4,y+6,a,20,k,Math.round(a/10),true);
      r(x+2,y+27,a+4,3,charcoal);r(x+2,y+27,a+4,1,ivory);
      if(!end){
        r(x+bay-8,y,2,floor,stone);r(x+bay-8,y,1,floor,ivory);
        if(k%4)ac(x+bay-11,y+17);
      }
    }
    r(0,y+floor-5,W,5,slate);r(0,y+floor-4,W,2,ivory);r(0,y+floor-2,W,1,stone);
  }
  r(0,0,W,top,slate);r(0,0,W,3,ivory);r(0,4,W,2,pale);
  r(0,G,W,43,pale);r(0,H-4,W,4,stone);
  for(let i=0;i<count;i++){
    const x=i*bay;
    pane(x+3,G+12,bay-6,19,roll(seed+i),3,true);
    r(x+3,G+12,bay-6,19,'#62794161');r(x,G+7,2,33,ivory);
  }
  r(0,G+1,W,9,ash);
  for(let x=0;x<W-2;x+=4){r(x,G+2,1,7,shade);r(x+1,G+2,1,7,shine);}
  r(0,G+9,W,2,charcoal);r(0,G+11,W,2,shade);
  if(main){
    doors(cx,20,slate);
    r(cx-10,H-4,20,4,'#296556');
    r(4,G-6,W-8,17,dark);r(5,G-5,W-10,15,'#49363a');
    r(5,G-5,W-10,1,lit);r(5,G+9,W-10,1,stone);
    const [title,...line]=name.split(' ');
    label(title,6,G-.75,W-12,7.5,gold);
    label(line.join(' '),6,G+5.75,W-12,6,gold);
    for(const x of [11,W-11]){
      r(x,G+11,1,5,dark);r(x-3,G+15,7,7,'#b84025');r(x-2,G+16,5,4,'#ef8733');
      r(x,G+16,1,4,gold);r(x-1,G+22,3,3,gold);plant(x,H-1);
    }
  }else{
    for(let x=15;x<W;x+=43)plant(x,H-1,roll(seed+x)%3!==0);
  }
}

// Raised ivory frames divide the deep mocha bays. The main wall opens
// onto a sheltered drop-off with a blue name board and globe sconces.
function imperio({r,label,tone,pane,doors,plant,ac,ivory,pale,stone,slate,lit,main,name,W,H,top,floor,G,cx,seed}){
  const mocha=tone(0x936951),coffee=tone(0x6b4b3e),chalk=tone(0xf5edda);
  const wide=W>120,count=wide?3:2,unit=W/count;
  r(0,0,W,G,chalk);
  for(let i=0;i<count;i++){
    const x=i*unit,u=x+(i===0?0:unit*.13),a=unit-(i===0||i===count-1?unit*.13:unit*.26);
    const double=wide&&i===1;
    r(u,2,a,G-2,mocha);r(u,2,a,1,pale);r(u+a-1,3,2,G-3,shade);
    r(u+7,2,a-14,5,chalk);
    for(let y=top;y<G;y+=floor){
      const k=roll(seed+y+i*23);
      r(u,y+floor-1,a,1,shade);r(u,y+2,a,1,shade);
      const d=double?2:1,span=(a-14)/d;
      for(let j=0;j<d;j++){
        const l=u+7+j*span;
        r(l,y+3,span-2,26,coffee);r(l+2,y+5,span-5,24,chalk);
        pane(l+2,y+5,span-5,17,k+j,span>33?3:2);
      }
      if(i!==0){
        const v=x-unit*.13;
        r(v,y,unit*.26,floor-5,shade);r(v,y,unit*.12,floor-5,shade);
        r(v,y+floor-6,unit*.26,4,ivory);
        if(wide&&k%2)ac(v+3,y+13);
      }
    }
  }
  r(0,G,W,43,coffee);r(0,G+3,W,36,slate);r(0,G+3,W,5,recess);r(0,H-5,W,5,stone);
  for(let i=0;i<count;i++){
    const x=i*unit;
    pane(x+6,G+9,unit-12,24,roll(seed+i),wide?4:2);
    r(x,G,5,39,chalk);r(x+5,G,2,39,shade);r(x+1,G+1,4,4,stone);
    r(x+6,G+26,unit-12,2,shine);
    if(!main||i!==1){
      r(x+7,G+29,unit-14,4,coffee);r(x+9,G+30,unit-18,1,stone);
      r(x+unit*.5,G+9,1,4,dark);r(x+unit*.5-3,G+13,7,3,lit);
      plant(x+unit*.34,H-3,true);
      if(wide)plant(x+unit*.7,H-3);
    }
  }
  r(0,G-2,W,3,coffee);r(W-5,G,5,40,chalk);
  if(!main)return;
  doors(cx,24,coffee);
  r(cx-37,G+1,74,10,coffee);r(cx-36,G+2,72,6,mocha);
  for(let i=-34;i<34;i+=4)r(cx+i,G+2,1,6,shade);
  r(cx-38,G+8,76,2,ivory);r(cx-38,G+11,76,2,recess);
  const [brand,...place]=name.split(' ');
  r(cx-61,G-12,43,24,'#22396b');r(cx-60,G-11,41,22,'#284691');
  label(brand,cx-58,G,37,8,gold);
  r(cx-15,G-5,42,13,lit);r(cx-17,G-3,46,9,lit);
  label(place.join(' '),cx-13,G+2,38,8,'#833838');
  for(const x of [cx-26,cx+26]){
    r(x-4,G+25,9,17,coffee);r(x-5,G+23,11,3,mocha);
    r(x-1,G+20,3,4,dark);r(x-3,G+15,7,5,lit);r(x-2,G+14,5,7,lit);
    plant(x+(x<cx?-10:10),H-1);
  }
}

// The office is an original Baner design. The blue stair glazing folds
// around the north-east corner with the same landing band on the return.
function marathe({r,label,tone,pane,doors,plant,ac,ivory,pale,stone,slate,glass,lit,main,name,W,H,top,floor,G,edge,cx,seed}){
  const blue=tone(0x265578),azure=tone(0x528ba4),copper=tone(0xb46a3b);
  const bend=edge===1||edge===2,left=edge===2?26:0,run=W-(bend?26:0);
  const count=Math.max(1,Math.round(run/34)),unit=run/count;
  r(0,0,W,H,slate);
  for(let j=0;j<count;j++){
    const x=left+j*unit;
    for(let y=top;y<G;y+=floor){
      const k=roll(seed+j*97+y);
      r(x,y,unit,30,blue);
      pane(x+2,y+3,unit-4,22,k,3,false,j!==0);
      r(x+2,y+21,unit-4,5,'#20365385');
      r(x+2,y+26,unit-4,3,azure);r(x+2,y+28,unit-4,1,shine);
      r(x,y+30,unit,3,pale);
      if(!bend&&j===0){
        r(x,y,unit,30,stone);r(x+3,y,unit-6,30,shade);
        ac(x+16,y+9);r(x+13,y+17,unit-16,2,pale);
      }
    }
    r(x,2,4,G-2,ivory);r(x+4,2,2,G-2,shade);r(x+1,3,1,G-4,stone);
  }
  if(bend){
    const x=left?0:W-26;
    r(x,0,26,G,blue);
    for(let y=top;y<G;y+=floor){
      pane(x,y+1,26,floor-2,roll(seed+y),3,false,false);
      r(x,y+23,26,8,blue);r(x,y+23,26,1,shine);r(x,y+31,26,2,dark);
    }
    r(x+(left?0:19),0,7,G,'#9bd9f24b');
    for(let y=top;y<G-2;y+=2)r(x+1+((G-y)>>1)%20,y,4,2,'#e6f8fe47');
  }
  const fin=left?26:0;
  r(fin,0,12,G,dark);
  for(let x=fin;x<fin+12;x+=4){r(x,0,2,G,copper);r(x,0,1,G,pale);}
  r(0,0,W,2,pale);r(0,3,W,2,slate);r(0,5,W,2,stone);
  r(0,G,W,43,stone);r(0,H-3,W,3,slate);
  const n=Math.max(1,Math.round(W/38)),bay=W/n;
  for(let i=0;i<n;i++){
    const x=bay*i;
    r(x+2,G+3,bay-4,36,pale);
    pane(x+5,G+10,bay-10,20,roll(seed+i),3,!main);
    r(x+5,G+24,bay-10,2,shine);r(x+4,G+30,bay-8,2,blue);
    r(x,G,2,40,slate);
    if(!main&&(i+edge)%2===1)plant(x+bay*.5,H-1);
  }
  if(!main)return;
  doors(cx,23,blue);
  r(0,G-1,W,12,blue);r(0,G-1,W,1,ivory);r(0,G+9,W,2,copper);
  label(name,4,G+5,W-8,7,lit);
  r(cx-25,G+10,50,4,slate);r(cx-25,G+10,50,1,ivory);r(cx-25,G+14,50,2,shade);
  for(let i=-21;i<=21;i+=7)r(cx+i,G+12,3,1,light);
  for(const x of [cx-19,cx+19]){
    r(x-2,G+14,5,26,stone);r(x-2,G+14,2,26,pale);
    r(x-1,G+22,3,5,dark);r(x,G+23,1,2,lit);
  }
  for(const x of [10,W-10])plant(x,H-1,true);
  r(18,H-13,12,8,dark);r(19,H-12,10,6,glass);r(20,H-10,7,1,pale);
}

const fabrics=['#dfa447','#45858e','#983f3a','#d8ddd5','#6a7096'];
// Orchid's two lavender shafts are separated by a recessed white stairwell.
// A deep rail and stepped balcony edges wrap onto each long elevation.
function orchid({r,label,tone,pane,doors,plant,ac,ivory,pale,stone,slate,glass,lit,main,name,W,H,top,floor,G,edge,cx,seed}){
  const mauve=tone(0xb8a0b7),plum=tone(0x876d87),deep=tone(0x60485c);
  const wide=W>235,core=wide?38:25,wing=(W-core)/2;
  const balcony=wide?38:15;
  r(0,0,W,H,mauve);r(wing,0,core,G,pale);r(wing,0,core*.62,G,shade);
  r(wing-1,0,2,G,plum);r(wing+core,0,2,G,recess);
  for(let y=top,level=0;y<G;y+=floor,level++){
    const k=roll(seed+y);
    r(wing+5,y+6,6,14,slate);r(wing+6,y+6,4,13,dark);
    if(wide){
      r(wing+13,y+6,6,14,slate);r(wing+14,y+6,4,13,dark);
      r(wing+24,y,2,floor,stone);r(wing+25,y,1,floor,ivory);
      if(k%3===1)ac(wing+23,y+15);
    }
    for(const side of [0,1]){
      const start=side?wing+core:balcony;
      const bays=wide?3:2,step=(wing-balcony)/bays;
      for(let i=0;i<bays;i++){
        const x=start+i*step,mid=x+step*.5,n=roll(k+i+side*83);
        const a=wide?18:16;
        r(mid-a/2-1,y+5,a+2,20,deep);
        pane(mid-a/2,y+6,a,14,n,2,true);
        r(mid-a/2,y+20,a,5,ivory);r(mid-a/2,y+20,a,1,stone);
        if(wide&&i===1&&n%4===1)ac(mid-5,y+21);
      }
      const x=side?W-balcony:0,n=roll(k+side*151);
      r(x,y,balcony,30,plum);r(x,y,balcony,4,shade);
      if(wide)pane(x+5,y+4,balcony-10,17,n,3,false,false);
      else r(x+3,y+3,balcony-6,17,deep);
      if(wide&&n%4===1){
        r(x+3,y+8,balcony-6,1,dark);
        for(let j=0;j<3;j++)r(x+5+j*9,y+9,7,6+(n+j)%4,fabrics[(n+j)%5]);
      }
      if(n%3===0)plant(x+(side?.65:.35)*balcony,y+22);
      for(let t=2;t<balcony;t+=4)r(x+t,y+14,1,9,dark);
      r(x,y+14,balcony,1,dark);r(x,y+15,balcony,1,shine);
      r(x,y+21,balcony,5,ivory);r(x+1,y+26,balcony-2,2,pale);
      r(x+3,y+28,balcony-6,2,shade);
    }
    if(level===3){
      r(0,y+28,W,4,plum);r(0,y+28,W,1,pale);r(0,y+32,W,1,shade);
    }
  }
  for(const x of [0,wing+core]){
    r(x,0,wing,7,ivory);r(x,6,wing,2,stone);r(x,8,wing,1,shade);
  }
  r(wing,0,core,4,plum);r(wing+1,4,core-1,2,pale);
  // Stilt parking, scooter tails and the small watchman's booth.
  const n=Math.max(1,Math.round(W/39)),span=W/n;
  r(0,G,W,43,deep);r(0,G+3,W,6,recess);r(0,H-6,W,6,stone);
  for(let i=0;i<n;i++){
    const x=span*i,mid=x+span*.5,k=roll(seed+i);
    r(x+2,G+14,span-4,21,dark);r(x+2,G+15,span-4,2,slate);
    r(x,G,4,39,pale);r(x+4,G,1,39,shade);r(x,G,4,3,stone);
    r(mid-5,G+6,10,1,k%3?lit:stone);
    if(k%4===1){
      const paint=fabrics[(k>>3&7)%5];
      r(mid-12,H-17,24,12,paint);r(mid-9,H-23,18,8,paint);
      r(mid-8,H-22,16,6,glass);r(mid-7,H-22,9,2,shine);
      r(mid-3,H-12,6,3,pale);
      for(const u of [mid-9,mid+8]){
        r(u-2,H-15,5,3,'#ba402b');r(u-2,H-7,4,3,dark);
      }
    }else if(k%4===0){
      for(const u of [mid-7,mid+6]){
        r(u-2,H-11,4,7,dark);r(u-5,H-16,10,8,u<mid?slate:plum);
        r(u-3,H-14,6,2,'#c55034');r(u-2,H-11,4,2,pale);
        r(u-5,H-18,10,2,dark);r(u,H-22,1,5,stone);r(u-3,H-23,7,1,pale);
      }
    }else if(!main||Math.abs(mid-cx)>42){
      if(k%4===2)plant(mid,H-3,true);
      else{
        r(x+3,G+11,span-6,25,slate);
        for(let y=G+12;y<H-7;y+=4)r(x+4,y,span-8,1,stone);
        r(mid,G+11,1,25,dark);
      }
    }
  }
  r(0,G-2,W,5,plum);r(0,G-2,W,1,pale);r(W-4,G,4,39,ivory);
  if(!main)return;
  const booth=cx>W/2?cx-56:cx+31;
  r(booth,G-5,25,47,mauve);r(booth+1,G+12,23,18,ivory);
  pane(booth+3,G+13,19,15,seed,3);
  for(let y=G+31;y<H-1;y+=3)r(booth,y,25,1,plum);
  r(booth-2,G+9,29,3,ivory);r(booth+2,G+4,20,1,plum);
  r(cx-28,G,56,41,deep);doors(cx,23,pale);
  r(cx-30,G-3,60,15,ivory);r(cx-29,G-2,58,11,deep);
  label(name,cx-27,G+4,54,7,lit);
  for(const x of [cx-25,cx+20]){
    r(x,G+11,5,30,pale);r(x+4,G+11,1,30,stone);
    r(x,G+15,5,7,slate);r(x+1,G+16,3,5,lit);
  }
  plant(cx-20,H-1);plant(cx+20,H-1);
}
