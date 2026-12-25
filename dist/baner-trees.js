// Coordinates run up from the root of a 118 × 104 pixel sprite. Use the
// same specimen when looking down from a balcony and walking past it.
const street=['neem','rain','mango','almond','neem','ashoka','gulmohar','rain',
  'mango','banyan','neem','bahava','rain','almond','mango','neem'];
const palms=['royal','coconut','date','coconut'];
export function specimen(id,kind){
  // Road ids for palms are all multiples of 8. Mix the upper bits before
  // choosing the species and use independent bits for the growth habit.
  let h=Math.imul(id^(id>>>16),0x7feb352d);
  h=Math.imul(h^(h>>>15),0x846ca68b);
  h^=h>>>16;
  const growth=(id+(id>>>3)+(id>>>8))&7;
  return [kind==='tree'?street[h&15]:kind==='palm'?palms[h&3]:kind,growth];
}

const leaf={
  rain:    [0x182f32,0x1d413a,0x2a593e,0x407442,0x639247,0x8bac55,0xb9c967,0xe1dc8a],
  neem:    [0x253832,0x334936,0x455f35,0x5f7834,0x789540,0x9eb54e,0xc6cc68,0xebe591],
  banyan:  [0x172933,0x1d3a38,0x24513b,0x326843,0x508448,0x75a151,0xa0bd66,0xcbd77e],
  mango:   [0x162d38,0x193a3a,0x225046,0x33684b,0x4c854b,0x73a24d,0xa0be58,0xd8d47b],
  almond:  [0x292f31,0x394730,0x4d5d35,0x6e7833,0x929339,0xb5a444,0xd4bd58,0xefd77a],
  ashoka:  [0x172e31,0x1c403b,0x265742,0x377043,0x508841,0x79a746,0xa8c55d,0xd4d87b],
  sparse:  [0x393831,0x4a4a35,0x595f3e,0x777539,0x928e48,0xb0a555,0xd3bf71,0xf0d990],
  date:    [0x223031,0x2d443d,0x425e49,0x5b7755,0x7b925a,0x9eac6d,0xb7c67f,0xd4d891],
  royal:   [0x142d2c,0x1e4238,0x29553a,0x38703f,0x538e42,0x76a255,0xb0be5c,0xd0d57b],
  coconut: [0x172c2c,0x203e36,0x32563a,0x49703d,0x68913d,0x91a94d,0xbbc45a,0xe2d785]
};
const red=[0x762e2b,0xa43928,0xd44527,0xed5a28,0xfe8131,0xffb548,0xffda79];
const pink=[0x783b54,0x9e4c6a,0xbf627d,0xdf8199,0xf4a5b2,0xffc8c3,0xffeddb];
const gold=[0x8a5127,0xb56d26,0xd99420,0xf5b326,0xffcf41,0xffe66c,0xfff3a2];
const wood=[0x32272a,0x493532,0x62483a,0x805b43,0x9e7553,0xbf9769];
const grey=[0x2a282b,0x403735,0x594e45,0x766656,0x96836c,0xb7a284];
const lime=[0x6e6960,0x978e7c,0xb7aa90,0xd6c6a8,0xeadbc0,0xffeed4];
const ochre=[0x5e3932,0x794538,0x9a5540,0xb86a4c,0xce8154,0xe79564];
const tone=(ramp,k)=>ramp[Math.max(0,Math.min(ramp.length-1,Math.round(k)))];

export function paintTree(kind,seed,rand,dot,line){
  const j=n=>(rand()-.5)*n;
  const palm=['date','coconut','royal','cycad'].includes(kind);
  const bark=['banyan','rain','royal','blossom'].includes(kind)?grey:wood;
  const green=leaf[kind]||(kind==='cycad'?leaf.ashoka:kind==='bahava'?leaf.neem:leaf.rain);

  // Tapered boughs carry their grain along the curve. The white and ochre
  // tree paint follows the bark, including on a leaning trunk.
  function limb(x,y,u,v,base,tip,bend=0,band=false){
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)||1,n=Math.ceil(len*1.4);
    const ax=dy/len,ay=-dx/len;
    for(let i=0;i<=n;i++){
      const t=i/n,w=base+(tip-base)*t,b=4*t*(1-t)*bend;
      const px=x+dx*t+ax*b,py=y+dy*t+ay*b;
      const ramp=band&&py>1&&py<13?(py<7?lime:ochre):bark;
      const ring=palm&&((Math.floor(py+.15*px)%5)===0);
      const r=Math.max(0,(w-1)*.5);
      for(let a=-r;a<=r+.01;a+=.72){
        const f=a/(r||1);
        let level=2.4-f*(ax*1.9-ay)+j(1.05);
        if(w>3){
          if(f<-.92||f>.8)level-=1.5;
          if(Math.sin(f*10+t*6)>.55)level-=.96;
          if(ring)level-=1.7;
        }
        dot(px+ax*a,py+ay*a,tone(ramp,level));
      }
    }
  }
  function roots(w){
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const x=side*w*(.58+rand()*.62);
        limb(side*w*.17,4+rand()*3,x,j(1.9),w*.42,1,side*j(2));
      }
    }
  }

  if(palm){
    const coconut=kind==='coconut',date=kind==='date',low=kind==='cycad';
    const h=low?15+j(3):date?37+j(13):coconut?52+j(15):61+j(12);
    const x=coconut?(seed%2?1:-1)*(5+rand()*12):j(low?2:7);
    const width=low?7:date?8:coconut?5:6;
    roots(width*.84);
    limb(0,0,x,h,width,low||date?width-1:3.6,coconut?-x*.32:date||low?0:j(2));
    if(date||low){
      for(let i=2;i<h;i+=3)for(let k=-1;k<2;k++){
        const a=x*i/h+k*2;
        line(a-1,i+1,a,i,wood[k<0?4:3]);dot(a+1,i+1,wood[1]);
      }
    }else if(!coconut){
      for(let i=-2;i<=2;i++)line(x+i,h-11,x+i,h+1,green[4-i]);
    }
    // Rib first, then the leaflets. Upright inner leaves, broad side fans
    // and old fronds hanging below the crown have different arcs.
    function frond(dx,dy,arch,length,light){
      const n=Math.ceil(Math.hypot(dx,dy)+arch*1.4);
      for(let i=1;i<=n;i++){
        const t=i/n,u=x+t*dx,v=h+t*dy+arch*4*t*(1-t);
        const f=Math.sin(t*Math.PI)**.62,blade=length*f*(.82+rand()*.35);
        const side=Math.sign(dx),fall=low||date?.24:coconut?.94:.72;
        const slope=dy+4*arch*(1-2*t),l=Math.hypot(slope,dx)||1;
        const a=slope/l*side,b=-Math.abs(dx)/l,gloss=light+1.15*f+j(1);
        if(t>.1&&rand()>(coconut?.22:.07)){
          const du=dx/l*.42+a*(1-fall),dv=slope/l*.5+b*.56-fall;
          line(u,v,u+blade*du,v+blade*dv,tone(green,gloss-1.8));
          if(i%3!==0){
            line(u,v,u+blade*(du+side*.12),v+blade*dv*.82,tone(green,gloss-.2));
            line(u,v,u+blade*(dx/l*.43-a*.45),v+blade*(slope/l*.52-b*.46),tone(green,gloss+.6));
          }
        }
        dot(u,v,tone(green,gloss+1.1));
      }
    }
    // A rigid date fan, an open, wind-swept coconut and an upright royal
    // palm read differently even at the smallest Overview zoom.
    const fan=date||low?[[3,27,1],[10,24,2],[15,21,3],[21,18,3],[26,12,4],
      [29,6,5],[29,0,6],[25,-6,5],[21,-12,5],[15,-15,4],[9,-18,3]]:
      coconut?[[4,20,2],[16,14,6],[24,7,10],[35,-3,12],[30,-14,15],[19,-23,12],[9,-27,8]]:
      [[5,23,2],[11,18,4],[18,14,6],[24,9,7],[28,2,10],[23,-7,12],[17,-14,11],[11,-15,9],[6,-19,8]];
    const spread=(low?.57:1)+j(.12),wind=j(coconut?13:6);
    for(let i=0;i<fan.length;i++)for(const side of [1,-1]){
      const [dx,dy,arch]=fan[i],k=i/(fan.length-1);
      const light=(side<0?3.45:2.42)-k*k*1.72+j(.85);
      frond((dx+j(4))*side*spread+wind*(1-k), (dy+side*wind*.63+j(6))*spread,
        (arch+j(2))*spread,low?2.15:date?3.75:coconut?7.6:5.6,light);
    }
    if(coconut)for(const [a,b] of [[-3,0],[1,-1],[-1,-4],[3,-4]]){
      for(let k=-1;k<=1;k++)line(x+a+k,h+b+1,x+a+k,h+b-2,leaf.almond[3-k]);
      dot(x+a-1,h+b+1,leaf.almond[6]);
    }
    return;
  }

  const long=kind==='mango'||kind==='ashoka';
  const fine=kind==='rain'||kind==='sparse'||kind==='neem'||kind==='gulmohar';
  const width=.76+rand()*.24,height=.81+rand()*.22;
  const mirror=rand()<.5?-1:1,lean=j(10),sun=j(.82);
  const crowns=[];
  // A tuft has a shadowed lower edge, a few joined leaves and a highlight
  // facing the sun. Vary the stroke, not just the palette, between species.
  function tuft(x,y,rx,ry,value,ramp){
    const r=Math.round(rx),lo=tone(ramp,value-1),mid=tone(ramp,value);
    for(let k=-r;k<=r;k++){
      const d=ry*Math.sqrt(1-(k/(r+.3))**2),bottom=Math.floor(-d+j(1.7));
      const top=Math.round(d+j(1.3)-k*.18);
      for(let h=bottom;h<=top;h++)dot(x+k,y+h,h===bottom||h< -d*.43&&k>=0?lo:mid);
      if(k<1&&rand()<.57)dot(x+k,y+top,tone(ramp,value+1));
    }
  }
  function crown(x,y,rx,ry,value){
    const light=value+sun-x*.016;
    const count=Math.max(11,Math.round(rx*ry*(fine?.32:.22)));
    // Build overlapping groups from the shaded underside upwards.
    for(let i=0;i<count;i++){
      const b=i/count*1.82-.87+j(.2);
      const a=j(1.92)*Math.sqrt(1-b*b);
      const u=x+a*rx,v=y+b*ry;
      const level=light+b*2.25-a*.74+j(1.85)-.7;
      const size=(fine?1.5:2.1)+rand()*(fine?1.7:2);
      const old=kind==='almond'&&rand()<.14||kind==='mango'&&b>.58&&rand()<.08;
      const ink=old?ochre:green;
      tuft(u,v,size,size*(long?1.13:fine?.57:.75),level,ink);
      if(long){
        const length=2+rand()*4,dir=(a+u/32)*1.45;
        for(let k=-1;k<=1;k++){
          line(u+k,v,u+dir+k*1.7,v-length+j(3),tone(ink,level+j(2.2)));
        }
      }else if(fine){
        for(let k=0;k<3;k++){
          const p=u+j(7),q=v+j(5);
          line(p,q,p+1,q+rand(),tone(ink,level+j(2.7)));
        }
      }
    }
    if(kind==='gulmohar'||kind==='blossom'){
      const flame=kind==='gulmohar',ramp=flame?red:pink;
      for(let k=0;k<rx*ry*(flame?.09:.19);k++){
        const f=j(1.8),h=(flame?.26:-.34)+rand()*(flame?.71:1.31);
        const a=x+rx*f,b=y+ry*(h-f*f*.39);
        const shade=light*.65+h*2.2-f*.7+j(2);
        tuft(a,b,1+rand()*1.65,1+rand()*1.35,shade,ramp);
        dot(a-1,b+1,tone(ramp,shade+2));
      }
    }else if(kind==='bahava'){
      for(let k=0;k<rx*.5;k++){
        const a=x+j(rx*1.75),b=y+j(ry*1.3),n=3+rand()*8;
        for(let i=0;i<n;i++){
          const u=a+j((1-i/n)*2.5),v=b-i;
          dot(u,v,tone(gold,light*.81+j(2.2)-i/n));
          if(rand()<.72)dot(u-1,v+1,tone(gold,light+.3+j(2)));
        }
      }
    }
  }
  if(kind==='ashoka'){
    // Narrow, tapered mast with long drooping sprays down a central leader.
    const h=88*height;
    roots(4);limb(0,0,lean,h,4,1,j(1));
    for(let i=0;i<9;i++){
      const t=i/9,y=h*(.25+.74*t),x=lean*y/h,r=width*(10+2*Math.sin(t*5)-6*t);
      for(const side of [1,-1,0]){
        crown(x+side*r*.68,y+j(4),r*.65,6+rand()*4,3.3-side*.89+t);
      }
    }
    crown(lean,h-3,3.6,6,4.65);
    return;
  }

  const banyan=kind==='banyan',shade=kind==='rain'||kind==='gulmohar';
  const thick=banyan?10:shade?7:kind==='sparse'?3.5:kind==='mango'?6:4.6;
  const fork=(banyan?17:kind==='almond'?32:23+j(12))*height;
  const base=lean*.6;
  roots(thick);
  limb(0,0,base,fork,thick,thick*.79,j(4),seed===3&&!banyan);
  // Each scaffold starts at the main fork. Its lateral branches carry
  // individual masses of foliage with gaps through to the sky.
  function bough(x,y,...tips){
    const u=base+x*width*mirror+j(5),v=y*height+j(6);
    const start=thick*(.39+tips.length*.09);
    limb(base,fork-1,u,v,start,Math.max(1.6,start*.59),j(6));
    for(const [dx,dy,w,h,l=3.65] of tips){
      const a=lean+dx*width*mirror+j(5),b=dy*height+j(5);
      const r=w*width*(1+j(.22)),d=h*height*(1+j(.22));
      const bend=j(5);
      limb(u,v,a,b,start*.62,1,bend);
      for(const side of [-1,1]){
        const s=.58+rand()*.22;
        limb(u+(a-u)*s,v+(b-v)*s,a+side*r*.78,b+j(d*1.3),1.5,1,j(3));
      }
      crowns.push([a,b,r,d,l+j(.77)]);
    }
    if(banyan&&Math.abs(x)>10){
      // Some aerial roots thicken to supporting columns and reach the soil.
      if(x<0||seed%3===0){
        const foot=u*.76+j(4);
        limb(u,v,foot,0,1.6,3.4,j(4));
        limb(foot,6,foot-3,0,2.1,1);
        limb(foot,4,foot+3,0,2.1,1);
      }
      for(let i=0;i<6;i++){
        const a=u+j(11),b=v-6-rand()*(v-10);
        line(u,v,a,v-4,bark[1]);line(a,v-4,a+j(2),b,bark[i%3]);
      }
    }
  }
  if(shade){
    bough(-21,37,[-34,47,13,7,3.2],[-23,53,14,8],[-13,44,10,6,2.8]);
    bough(17,34,[33,46,13,7],[23,51,13,9,3.2],[11,43,12,6,2.7]);
    bough(-9,47,[-21,60,12,7,4],[-6,65,16,9,4.3]);
    bough(7,44,[19,59,15,8,3.9],[6,62,13,9,4]);
    bough(-2,35,[-3,52,14,9,3.7]);
  }else if(banyan){
    bough(-19,32,[-31,44,12,12,3],[-18,52,17,15],[-15,37,11,9,2.6]);
    bough(18,36,[30,47,13,13,3],[14,50,16,14],[21,34,12,8,2.85]);
    bough(-4,45,[-15,63,15,13,4.1],[5,66,17,13,4.2],[20,60,13,11]);
    bough(2,32,[-1,44,17,12,3.1]);
    for(let i=-2;i<=2;i++)limb(i*3,0,base+i*1.2,fork+4,2.6,1,j(5));
  }else if(kind==='almond'){
    limb(base,fork,lean,73*height,3.6,1,j(2));
    for(let i=0;i<4;i++){
      const y=37+i*12,r=24-i*5.6;
      for(const side of [-1,1]){
        const a=lean+side*r*width+j(4),b=y*height+j(4);
        limb(base+(lean-base)*i/4,b-6,a,b,2.3,1,j(2));
        crowns.push([a,b,11-i,5.4,3.1+i*.35],[a*.54,b+3,10,5.6,3.6+i*.3]);
      }
      crowns.push([lean,y*height+2,10,5.5,3.65+i*.31]);
    }
  }else if(kind==='mango'){
    bough(-14,35,[-21,43,11,11,3],[-15,54,14,14],[-11,34,11,9,3]);
    bough(12,36,[20,47,12,14,3],[14,58,13,13],[13,35,12,11,2.9]);
    bough(1,46,[-10,65,13,11,4.1],[5,69,13,11,4.5],[2,49,16,15]);
  }else if(kind==='sparse'&&seed%2){
    bough(-15,34,[-28,46,9,4.5],[-17,53,12,6],[-8,45,8,4]);
    bough(14,35,[16,47,14,6],[30,45,9,5]);
    bough(3,46,[8,56,11,5.5,4],[-6,57,8,4.5,4.2]);
  }else if(kind==='sparse'){
    bough(-14,33,[-25,44,10,4.6],[-11,49,9,5]);
    bough(12,37,[24,50,10,5],[16,41,7,4,3]);
    bough(1,46,[7,61,12,6,4.2],[-9,59,9,5],[-2,40,6,4,3]);
  }else{
    // Neem and flowering avenue trees have open, upright forks.
    bough(-12,36,[-23,46,10,8,3],[-14,56,12,10],[-9,39,8,6,2.9]);
    bough(11,39,[22,51,11,9,3.3],[13,63,11,9],[11,42,8,6,3]);
    bough(-3,47,[-12,68,11,9,4.2],[2,73,12,10,4.4],[1,55,11,9]);
  }
  crowns.sort((a,b)=>a[1]-b[1]);
  for(const group of crowns)crown(...group);
}
