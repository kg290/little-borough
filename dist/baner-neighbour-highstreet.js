// Normalised storefronts on the five public faces of the High Street arcade.
// Each maps to a sorted shopRows entry. The third coordinate locates the door
// along the wall. The gap on the east side is the shared pedestrian entrance.
const bays={
  3:[[.796,1,.947]],
  4:[[0,.139,.113],[.139,.182,.173],[.182,.212,.191],[.212,.284,.249],
    [.284,.362,.321],[.362,.475,.402],[.6,.834,.722],[.834,1,.912]],
  5:[[0,1,.413]],
  7:[[0,.421,.297],[.421,.692,.555],[.692,1,.820]],
  8:[[0,.241,.047],[.241,.63,.450],[.63,1,.810]]
};
const H=91,fascia=34;
export function highStreetShopAt(profile,u,v){
  if(!(u>=0&&u<=1&&v>=fascia/H&&v<=1))return;
  const index=bays[profile.edge]?.findIndex(([a,b])=>a<=u&&(u<b||u===1&&b===1));
  if(index>=0)return profile.shops?.[index];
}

// Store name and category always come from the map. These trims follow it
// round the corner, clockwise from the bar beside the south entrance.
const trim={
  3:[['foundry','#252831','#ffb05b','slab']],
  4:[['bistro','#f4dbb0','#214d43','script'],['apache','#652437','#ffd262','slab'],
    ['bank','#ad412d','#fff0ca'],['swig','#1a3943','#89e8e0','italic'],
    ['nawab','#3e2844','#ffd995','serif'],['cake','#a1dbc6','#6c3741','serif'],
    ['market','#992c33','#ffe4ac','serif'],['coffee','#154438','#fff5d4']],
  5:[['burger','#97292d','#ffde73']],
  7:[['tim','#ae222c','#fff3d9','script'],['poetry','#f6caba','#6f3742','serif'],
    ['gong','#251e29','#e7a263','slab']],
  8:[['bread','#68372b','#ffd39a','serif'],['incognito','#204d53','#fff0bc','script'],
    ['grill','#303138','#f4935e','slab']]
};
const dark='#161f2d',shadow='#10142480',ink='#262330',cream='#fff0c9',gold='#edac5b';
const fonts={script:'italic bold',italic:'italic bold',serif:'bold',slab:'900'};
function hash(n){
  const value=Math.imul(n^(n>>>13),0x7feb352d);
  return (value^(value>>>16))>>>0;
}

export function paintHighStreet(g,w,h,m,b,profile){
  const {edge,span,shops=[]}=profile,seed=((profile.seed??b.id)+edge*817)>>>0;
  // Design in fixed physical units, snapping both ends of every stroke to the
  // same pixel grid. The isometric, low and high street textures share the art.
  const W=Math.max(1,Math.round(span*14)),detail=w>=W*.52;
  const gate=edge===3?[.31*W,.492*W]:edge===4?[.475*W,.6*W]:undefined;
  const X=x=>Math.min(w,Math.max(0,Math.round(x*w/W)));
  const Y=y=>Math.min(h,Math.max(0,Math.round(y*h/H)));
  function r(x,y,a,d,col){
    const l=X(x),t=Y(y),u=X(x+a),v=Y(y+d);
    if(u<=l||v<=t)return;
    g.fillStyle=col;g.fillRect(l,t,u-l,v-t);
  }
  function sign(text,x,y,a,size,col,font){
    const width=X(x+a)-X(x),height=Math.max(4,Y(size));
    if(width<12||h<9||!text)return;
    const family=font==='serif'||font==='script'?'Georgia,serif':'"Segoe UI",sans-serif';
    g.font=(fonts[font]||'bold')+' '+height+'px '+family;
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=col;
    g.fillText(text,X(x+a/2),Y(y),width);
  }
  const night=m.night||0,late=night>.27;
  const tint=Math.min(.84,night*.69+(m.shadow?.18:0));
  function color(hex){
    const n=parseInt(hex.slice(1),16);
    const c=(i,t)=>Math.round(((n>>i)&255)*(1-tint)+t*tint);
    return 'rgb('+c(16,19)+','+c(8,35)+','+c(0,59)+')';
  }
  const white=color('#fff8e1'),slate=color('#425467'),stone=color('#898584');
  const steel=color('#a7b2b7'),sky=color('#91bdcc'),blue=color('#55748c'),charcoal=color('#3b3840');
  const green=color('#4b7949'),lime=color('#91b958'),leaf=color('#30533d'),cedar=color('#af7043');
  const light=late?'#ffd288':white,shade=late?'#89654e':'#4c4241';
  const porcelain=late?'#adb2b4':white;
  const glass=late?'#dae9f01e':'#cbf0fb45';
  r(0,0,W,H,slate);
  if(w<7||h<10){
    r(0,0,W,11,steel);r(0,13,W,18,white);r(0,fascia,W,H-fascia,dark);
    r(0,fascia+1,W,3,light);return true;
  }

  function hedge(x,y,a,key){
    r(x,y-4,a,5,leaf);
    for(let j=0;j<a-3;j+=3){
      const n=hash(key+j),k=3+n%5;
      r(x+j,y-k,4,k-1,green);
      r(x+j+1,y-k-1,2+n%2,2,lime);
      if(n%7===0)r(x+j,y-k+2,2,2,'#d57261');
    }
    r(x-1,y,a+2,3,charcoal);r(x-1,y,a+2,1,steel);
  }
  function planter(x,y,key){
    r(x-6,y-8,12,9,dark);r(x-5,y-6,10,6,cedar);r(x+2,y-6,3,6,shadow);
    r(x-1,y-16,2,9,cedar);hedge(x-6,y-12,12,key);
  }
  function pane(x,y,a,d,tv){
    if(!late||!m.window)return;
    // Animated panes draw straight onto the cached texture after the sign.
    if(gate&&x+a>gate[0]&&x<gate[1])return;
    const l=X(x),t=Y(y),u=X(x+a),v=Y(y+d);
    if(u-l>=3&&v-t>=3&&t>=12&&v<=h-34)m.window(l,t,u-l,v-t,tv);
  }
  // Projecting planted parapet, alternating reflective fins and a pierced
  // ceramic screen. Lighted panes sit in the gaps, clear of the cross-braces.
  const spacing=90,groups=Math.max(1,Math.round(W/spacing));
  const pitch=W/groups;
  for(let i=0;i<groups;i++){
    const x=i*pitch,n=hash(seed+i*31);
    r(x,0,pitch,fascia,slate);
    r(x,2,pitch,7,sky);
    for(let j=2;j<pitch-2;j+=12)r(x+j,2,1,8,dark);
    if(i%3!==1||edge===3)hedge(x+2,8,pitch-6,n);
    r(x,10,pitch,2,white);r(x,12,pitch,3,shadow);
    r(x,14,pitch,16,late&&n%3===0?'#735748':blue);
    if(i%4===1||!bays[edge]){
      for(let j=2;j<pitch-7;j+=9){
        const h=7+hash(n+j)%11;
        r(x+j,13,6,h,j%3===0?sky:steel);
        r(x+j+6,13,2,h,dark);
        r(x+j,13,1,h,white);
        if(j%4===0)pane(x+j+1,14,4,h-2,j%5===0);
      }
    }else{
      const diamonds=Math.max(1,Math.round(pitch/19));
      const step=pitch/diamonds;
      for(let k=0;k<diamonds;k++){
        const left=x+step*k;
        r(left,14,2,16,slate);
        r(left+2,15,step-3,3,glass);
        for(let j=0;j<8;j++){
          const a=j*step/8;
          r(left+a,14+j*2,step/8+1,3,porcelain);
          r(left+a,28-j*2,step/8+1,3,porcelain);
        }
      }
    }
    r(x,13,3,17,steel);r(x,13,1,17,white);
  }
  r(0,30,W,1,white);r(0,31,W,3,slate);r(0,33,W,1,ink);


  function steps(x,a){
    r(x,84,a,7,dark);r(x,84,a,2,steel);r(x,87,a,1,white);r(x,88,a,2,stone);
  }
  function door(x,y,a,brass){
    r(x-2,y-2,a+4,86-y,dark);
    r(x,y,a,84-y,slate);
    for(let i=0;i<2;i++){
      const u=x+a*i/2;
      r(u+1,y+1,a/2-2,81-y,late?'#ac7753':blue);
      r(u+1,y+1,a/2-2,4,glass);
      r(u+2,y+3,2,72-y,glass);
      r(u+1,80,a/2-2,2,shadow);
      r(u+(i?2:a/2-4),68,2,8,brass);
    }
    r(x-1,y-1,a+2,1,light);steps(x-3,a+6);
  }
  function entrance(x,a){
    r(x,13,a,72,dark);
    r(x+2,14,a-4,18,charcoal);
    r(x+4,16,a-8,1,cedar);r(x+4,30,a-8,1,cedar);
    sign('BALEWADI HIGH STREET',x+7,23,a-14,14,late?cream:'#fff2ca');
    r(x+4,34,a-8,2,steel);r(x+2,36,a-4,3,light);
    const unit=(a-16)/8;
    for(let i=0;i<8;i++){
      const u=x+8+i*unit;
      r(u+1,41,unit-2,43,late?'#9a674a':blue);
      r(u+1,41,unit-2,11,late?'#dda663':sky);
      r(u+1,52,unit-2,2,dark);
      r(u+3,44,unit-9,1,light);
      r(u+2,60,4,21,glass);
      if(i===0||i===7){
        r(u+1,41,unit-2,43,shadow);
      }else if(i<3||i>4){
        // Descending escalator rails, recessed beneath the entrance canopy.
        const off=i<3?(i-1)*6:(6-i)*6;
        for(let j=0;j<6;j++){
          const v=i<3?u+1+j*unit/6:u+unit-1-(j+1)*unit/6;
          r(v,57+(off+j)*1.6,unit/6+1,3,light);
          r(v,61+(off+j)*1.6,unit/6+1,3,slate);
        }
        r(u+1,78,unit-2,5,slate);
      }
    }
    r(x,84,a,7,charcoal);
    const middle=x+a/2;
    door(middle-23,55,22,gold);door(middle+1,55,22,gold);
    steps(middle-31,62);
    for(const u of [x+8,x+a-8]){
      planter(u,84,seed+u);r(u-1,46,2,7,cream);
    }
    for(const u of [x+a*.16,x+a*.84]){
      r(u-5,64,11,20,charcoal);r(u-4,65,9,14,steel);r(u-3,66,7,3,light);
      for(let j=0;j<3;j++)r(u-3,71+j*2,5+j%2,1,ink);
    }
  }
  function garden(u,a,key){
    r(u+7,55,a-12,30,dark);
    for(let j=10;j<a-11;j+=6){
      const n=hash(key+j*11);
      r(u+j,57,5,25,cedar);r(u+j+1,57,1,24,stone);
      r(u+j,57,5,n%13,leaf);
      r(u+j+2,57,2,n%11,lime);
    }
    for(const i of [.26,.76]){
      const x=u+i*a;
      r(x-1,62,2,17,cedar);
      for(let j=-10;j<=10;j+=4){
        const k=hash(key+j);
        r(x+j,62+Math.abs(j)*.4,5,8,green);r(x+j,61+Math.abs(j)*.4,5,2+k%3,lime);
      }
    }
    hedge(u+6,80,a-12,key);
    r(u+5,83,a-10,7,slate);r(u+7,84,a-13,2,steel);
  }
  function retaining(x,a){
    // The west return has loading shutters and a ventilated plinth.
    // Break the dark stone courses at each pier rather than repeating signs.
    const count=Math.max(1,Math.round(a/110)),pitch=a/count;
    for(let i=0;i<count;i++){
      const u=x+i*pitch,n=hash(seed+i*161);
      r(u,34,pitch,57,charcoal);
      for(let k=0;k<6;k++){
        r(u,34+k*9,pitch,1,shadow);
        for(let j=k%2?24:6;j<pitch-1;j+=36){
          r(u+j,34+k*9,1,9,shadow);
          r(u+j+2,36+k*9,Math.min(pitch-j-2,32),1,'#ffffff10');
        }
      }
      r(u+3,36,pitch-6,13,dark);
      for(let j=6;j<pitch-10;j+=11){
        r(u+j,36,9,12,blue);r(u+j,37,9,6,sky);
        r(u+j,36,1,12,glass);r(u+j,46,9,2,shadow);
      }
      if((edge===3||n%5===0)&&i%3!==0){
        garden(u,pitch,n);
      }else if((i+edge)%4===1||count===1){
        r(u+12,53,pitch-24,37,dark);
        for(let j=56;j<88;j+=4){
          r(u+15,j,pitch-30,3,slate);r(u+15,j,pitch-30,1,steel);
        }
        r(u+pitch/2-6,50,12,2,light);
        for(const x of [u+11,u+pitch-13]){
          r(x,71,3,19,gold);r(x,75,3,3,ink);r(x,82,3,3,ink);
        }
      }else if(i%4===2){
        door(u+pitch*.48,58,21,steel);
        for(const y of [58,67]){
          r(u+16,y,19,8,steel);r(u+18,y+1,7,5,slate);
          r(u+19,y+2,5,3,dark);r(u+28,y+1,6,1,white);
        }
        r(u+23,75,2,14,slate);r(u+26,75,1,13,steel);
        r(u+pitch*.48-11,63,7,11,blue);r(u+pitch*.48-10,65,5,1,white);
      }else{
        r(u+12,59,pitch-24,12,dark);
        for(let j=60;j<71;j+=3)r(u+13,j,pitch-26,1,stone);
        hedge(u+6,80,pitch-12,n);
        r(u+5,83,pitch-10,7,slate);
      }
      r(u,34,3,57,stone);r(u+3,34,2,57,shadow);
      r(u+3,37,3,5,light);
      if(late)r(u,37,10,8,'#ffca7d30');
    }
  }
  if(!bays[edge]){
    retaining(0,W);
    return true;
  }
  if(edge===3)retaining(0,W*.796);
  if(gate)entrance(gate[0],gate[1]-gate[0]);

  function pendant(x,y,key){
    const red=key==='gong'||key==='nawab',c=red?'#dd6643':light;
    const a=red?4:3;
    r(x,y,1,60-y,dark);r(x-a+1,59,2*a-1,6,c);
    r(x-a,60,2*a+1,3,c);r(x-1,60,2,4,cream);
    r(x-a+1,58,2*a-1,1,gold);r(x-a+1,64,2*a-1,1,gold);
    if(red)r(x,65,1,3,gold);
    if(late){r(x-6,58,13,9,'#ffcc702c');r(x-4,64,9,6,'#ffcc7017');}
  }
  function counter(x,key,n){
    r(x-11,68,22,15,ink);
    r(x-10,69,20,7,shade);r(x-10,76,20,7,cedar);
    r(x-11,75,22,1,cream);
    if(key==='coffee'||key==='tim'){
      r(x-9,65,13,9,steel);r(x-8,65,11,3,dark);r(x-6,69,5,5,dark);
      r(x-4,71,3,3,cream);r(x+5,68,4,6,'#f1d799');
      r(x+5,67,4,1,ink);r(x+6,70,2,2,key==='coffee'?green:'#a32a29');
    }else if(key==='burger'||key==='grill'){
      // A lit order screen above the pickup ledge.
      r(x-10,60,20,11,ink);r(x-9,61,8,8,'#b4442e');
      r(x-8,63,6,5,gold);r(x-8,65,6,1,'#732a24');
      for(let i=0;i<3;i++)r(x+1,62+i*2,8-i,1,cream);
      r(x+4,71,5,4,'#cc4431');r(x+5,69,3,3,gold);
    }else{
      const pastry=key==='cake'||key==='poetry'||key==='bread';
      for(let i=0;i<3;i++){
        const u=x-9+i*6;
        if(pastry){
          r(u,71,5,4,key==='bread'?'#d8914a':'#d68c75');
          r(u,72,5,1,cream);r(u+2,70,2,1,'#a6373e');
          if(key==='bread')r(u+1,70,3,1,gold);
        }else{
          r(u,70,4,5,[gold,'#d76544','#95ae58'][(n+i)%3]);r(u+1,69,2,1,green);
          r(u,73,4,1,cream);
        }
      }
      r(x-10,69,20,6,glass);r(x-11,68,22,1,sky);
    }
    r(x-8,77,16,1,shadow);
  }
  function display(x,key,n,brand){
    if(key==='bank'){
      r(x-8,61,16,22,steel);r(x-6,63,12,8,ink);
      r(x-5,64,10,4,'#66bfde');r(x-4,74,8,2,ink);r(x-6,77,12,4,brand);return;
    }
    if(key==='market'&&n%3===1){
      // A produce rack slopes towards the pavement.
      for(let i=0;i<3;i++){
        const y=65+i*6;
        r(x-11,y,22,5,cedar);r(x-10,y,20,3,ink);
        for(let j=0;j<5;j++){
          const u=x-9+j*4;
          r(u,y-1,3,3,['#afc657','#e8a756','#c35538'][(i+n)%3]);r(u+1,y-2,2,1,green);
        }
        r(x+4,y+3,4,2,cream);
      }
      return;
    }
    if(key==='market'&&n%3===2||key==='coffee'&&n%3===0){
      r(x-8,60,16,18,ink);r(x-7,61,14,16,brand);
      r(x-5,63,10,1,cream);r(x-4,73,8,1,cream);r(x-3,75,6,1,cream);
      if(key==='coffee'){
        r(x-3,66,6,5,cream);r(x+3,67,2,3,gold);r(x-5,71,10,1,white);
      }else{
        r(x-4,66,8,5,gold);r(x-1,64,4,3,lime);
      }
      return;
    }
    if(key==='foundry'&&n%3===0){
      r(x-6,61,12,18,cedar);r(x-4,59,8,2,steel);
      r(x-5,63,2,14,gold);r(x-7,65,14,2,dark);r(x-7,75,14,2,dark);
      r(x+1,63,2,14,shadow);r(x-9,78,18,6,charcoal);return;
    }
    if(key==='grill'&&n%2===0){
      r(x-9,68,18,10,dark);
      for(let i=0;i<5;i++){
        const a=5+hash(n+i)%6,u=x-7+i*3;
        r(u,77-a,3,a,'#e97138');r(u,80-a,2,a-3,gold);
      }
      r(x-10,77,20,4,dark);r(x-9,77,18,1,steel);return;
    }
    if((key==='coffee'||key==='tim'||key==='cake'||key==='poetry')&&n%3===1)key='seating';
    if(['cake','poetry','bread','market','coffee','tim','burger','grill'].includes(key)){
      if(key==='market'){
        for(let i=0;i<5;i++){
          r(x-9+i*4,63,3,4,[cream,gold,'#dd6843'][i%3]);
          r(x-8+i*4,62,1,1,ink);
        }
        r(x-10,67,20,1,white);
      }
      counter(x,key,n);return;
    }
    if(key==='foundry'||key==='swig'||key==='apache'){
      for(let j=0;j<2;j++){
        for(let i=0;i<5;i++){
          const u=x-9+i*4,y=64+j*7;
          const c=['#bb8d55','#69a57c','#ad5c41','#968278'][(i+n+j)%4];
          r(u,y,3,4,c);r(u+1,y-2,1,2,c);r(u,y+2,3,1,cream);
        }
        r(x-10,68+j*7,20,1,light);
      }
      r(x-10,76,20,7,cedar);r(x-8,78,16,5,shadow);
      return;
    }
    // Two silhouettes and a candle at one table behind the shop glazing.
    for(const j of [-1,1]){
      r(x+j*9-1,71,2,12,ink);r(x+j*7-3,78,6,2,brand);
      if(n%3===0||j===-1&&key==='bistro'){
        r(x+j*6-2,68,4,5,'#3e3334');r(x+j*6-3,73,6,5,ink);
      }
    }
    r(x-1,76,2,7,dark);r(x-6,74,12,2,cedar);r(x-6,74,12,1,cream);
    r(x-1,71,3,3,'#e9b257');r(x,69,1,2,cream);
  }


  function bay(x,a,doorX,shop,[key,brand,accent,font],id){
    const n=hash(seed+id*779),left=x+4,right=x+a-4;
    const width=Math.min(24,Math.round(a*.35));
    const entry=Math.max(left+width/2+3,Math.min(right-width/2-3,doorX));
    const paired=key==='market'||key==='coffee';
    const post=key==='foundry'||key==='grill'||key==='apache';
    const striped=['bistro','cake','tim','bread','poetry'].includes(key);
    const rail=post?cedar:key==='gong'||key==='nawab'?gold:steel;
    r(x,fascia,a,H-fascia,dark);
    r(left,50,a-8,34,late?'#91583b':'#58443b');
    r(left,52,a-8,6,shadow);r(left,68,a-8,16,shade);
    const panels=Math.max(1,Math.round((a-8)/27)),pitch=(a-8)/panels;
    for(let j=0;j<panels;j++){
      const u=left+pitch*j,center=u+pitch/2;
      r(u,55,pitch-1,29,j%2?'#d6ad7240':'#6939234d');
      if(Math.abs(center-entry)>width*.65){
        if(detail||j%2===0)display(center,key,n+j,brand);
        if(key!=='market'&&key!=='burger'&&key!=='grill'&&
          (key!=='foundry'||(n+j)%3!==0)&&j%2===id%2)pendant(center,54,key);
      }
      r(u,54,1,31,ink);r(u+1,54,1,30,rail);
      r(u+3,55,2,27,glass);
      if(detail){
        for(let k=0;k<6;k++)r(u+pitch*.44-k,55+k*3,3,3,glass);
      }else r(u+pitch*.68,55,3,16,glass);
      if(post){
        r(u,55,3,29,charcoal);
        for(let y=58;y<84;y+=10)r(u+1,y,1,2,steel);
      }
    }
    r(left,84,a-8,3,stone);r(left,87,a-8,2,charcoal);
    // Recess the side returns and cap each door with its own transom.
    door(entry-width/2,55,width,rail);
    if(paired&&a>165){
      const echo=entry<x+a/2?x+a-30:x+30;
      door(echo-width/2,55,width,rail);
    }
    if(a>82){
      const first=entry<x+a*.47?right-10:left+10;
      if(!paired||Math.abs(first-(entry<x+a/2?x+a-30:x+30))>18)planter(first,85,n);
      if(a>122&&Math.abs(entry-x-a*.66)>28)planter(x+a*.66,85,n+7);
    }
    if(a>60&&key!=='bank'){
      const k=entry>x+a/2?entry-width/2-11:entry+width/2+11;
      r(k-5,72,10,15,cedar);r(k-4,73,8,12,dark);
      r(k-2,75,4,2,accent);r(k-3,79,6,1,cream);r(k-3,81,4,1,cream);
    }
    if(key==='nawab'||key==='gong'){
      for(let j=0;j<panels;j++){
        const u=left+j*pitch;
        r(u,54,pitch,2,rail);
        r(u,56,4,2,rail);r(u+pitch-4,56,4,2,rail);
        if(key==='gong')r(u+pitch/2,56,2,3,rail);
      }
    }
    if(key==='incognito'){
      r(left,54,a-8,6,brand);
      for(let u=left+2;u<right-1;u+=6)r(u,60,3,2,brand);
    }
    // The fascia and trim differ by tenant. Large bays keep lettering at
    // natural scale while the narrow ATM and corner have shorter panels.
    r(x+2,35,a-4,18,brand);r(x+3,35,a-6,1,'#fff9da80');
    r(x+2,51,a-4,3,shadow);r(x+2,51,a-4,1,accent);
    if(key==='coffee'||key==='grill'||key==='foundry'){
      for(let u=x+5;u<x+a-7;u+=6)r(u,36,2,15,'#0e0c193d');
      r(x+a*.16,36,a*.68,15,brand);
    }
    if(key==='market'){
      r(x+4,38,a-8,9,'#513136');
      for(let u=x+12;u<x+a-12;u+=10)r(u,39,3,1,accent);
      r(x+a*.29,36,a*.42,15,brand);
    }
    if(striped){
      r(x+3,52,a-6,4,brand);
      for(let u=x+5;u<x+a-6;u+=8)r(u,52,4,4,cream);
      r(x+3,56,a-6,1,shadow);
    }else if(key==='swig'||key==='burger'){
      r(left,52,a-8,2,accent);
      if(late)r(left,54,a-8,8,accent+'47');
    }
    const pad=a>89?14:5;
    const name=shop.name.replace(/Balewadi High Street/i,'').trim().toUpperCase();
    const fontSize=Math.max(10,Math.min(14,(a-2*pad)*1.8/Math.max(1,name.length)));
    sign(name,x+pad,44,a-2*pad,fontSize,accent,font);
    for(const u of [x,x+a-3]){
      r(u,34,3,55,stone);r(u,34,1,54,steel);r(u,39,3,1,white);
    }
    if(a>89)for(const u of [x+9,x+a-10]){
      r(u-1,41,3,6,accent);r(u-2,43,5,2,accent);
      if(late)r(u-3,38,7,12,accent+'26');
    }
  }
  for(const [i,[l,u,d]] of bays[edge].entries()){
    if(shops[i])bay(l*W,(u-l)*W,d*W,shops[i],trim[edge][i],i);
    else retaining(l*W,(u-l)*W);
  }
  return true;
}

// The south end of the terrace lies in front of the last office volume.
// Heights start on the existing raised floor. Tall objects stay far enough
// south of the y=57 wall to clear its projected foot, even at their tops.
export function paintHighStreetDeck(g,b,point,m){
  const at=(x,y,z=0)=>point(b.x+x,b.y+y,b.height+z);
  const base=1.4,night=m.night>.27;
  const tile=night?'#203747':'#648d8b',timber=night?'#67473a':'#bc7e50';
  const frame=night?'#484449':'#84523a',trim=night?'#ffd18a':'#edc194';
  const petals=night?'#973e55':'#d54e64',shade='#14152163';
  function pixel([x,y],u,v,w,h,color){
    g.fillStyle=color;g.fillRect(Math.round(x+u),Math.round(y+v),w,h);
  }
  function face(points,color){
    g.fillStyle=color;g.beginPath();
    for(const [x,y] of points)g.lineTo(Math.round(x),Math.round(y));
    g.closePath();g.fill();
  }
  function box(x,y,w,d,z,h,col){
    const a=at(x,y,z+h),c=at(x+w,y,z+h),e=at(x+w,y+d,z+h),f=at(x,y+d,z+h);
    if(h){
      const east=at(x+w,y,z),corner=at(x+w,y+d,z),south=at(x,y+d,z);
      face([c,e,corner,east],m.ink);face([f,e,corner,south],m.wall);
    }
    face([a,c,e,f],col);
  }
  function lamp(x,y,z){
    const p=at(x,y,z);
    if(night){
      const halo=g.createRadialGradient(p[0],p[1],0,p[0],p[1],9);
      halo.addColorStop(0,'#ffa45499');halo.addColorStop(1,'#ffaf4b00');
      pixel(p,-9,-9,18,18,halo);
    }
    pixel(p,-1,-1,3,3,night?'#ffd592':gold);pixel(p,0,-1,1,2,cream);
  }
  function flowers(x,y,z,key,tree=false){
    const center=at(x,y,z),radius=tree?10:5;
    for(let i=0;i<radius*4;i++){
      const n=hash(key+i*99),u=n%(2*radius)-radius,v=(n>>>9)%radius-radius+Math.floor(Math.abs(u)*.44);
      const leaf=v<-radius*.54?m.lime:v<-1?m.leaf:m.shade;
      pixel(center,u,v,tree?5:3,tree?4:3,leaf);
      if(n%4===0)pixel(center,u,v-1,2,2,n%8?petals:trim);
    }
  }
  function seat(x,y,along){
    box(x+.1,y+.45,along?3:1,along?1:3,base,0,shade);
    box(x,y,along?3:1,along?1:3,base,.62,tile);
    box(x,y,along?3:.28,along?.28:3,base+.62,.47,m.pale);
    box(x+.38,y+.4,.5,.52,base+.62,.13,m.pot);
  }
  // Timber terrace on the left and a tiled tea counter on the right.
  box(-28,60,49,16,base,0,m.sill);
  for(let i=0;i<24;i++)box(-27.7+i*2,60.3,1.86,15.2,base,0,i<9?timber:m.pale);
  box(-8.6,60.8,11,14,base,.24,m.shade);
  for(let j=0;j<6;j++)box(-4.6+j%2,61.4+j*2.19,2.12,1.71,base+.24,.08,m.sill);
  for(const [x,y,k] of [[-7.3,65.6,71],[.54,68,13],[-6.8,73,51]]){
    box(x-1,y-1,2,2,base+.24,.33,m.wall);
    box(x-.18,y-.16,.36,.32,base+.57,1.5,frame);
    flowers(x,y,base+2.28,k,true);
    lamp(x+.43,y+1.02,base+.73);
  }
  // Open slatted pergola with a hanging flower border.
  const west=-23.5,east=west+13.2;
  for(let j=0;j<9;j++)box(west+1+j*1.66,64,.59,9.6,base,0,shade);
  for(const x of [west,east])box(x,64,.36,.36,base,3.24,frame);
  seat(west+2,66,true);seat(west+1.2,68,false);seat(west+9,66,true);
  for(const x of [west+4,west+10]){
    box(x,68,1.89,1.7,base,.67,m.pale);
    lamp(x+.87,68.86,base+.95);
  }
  for(const x of [west,east])box(x,71,.36,.36,base,3.24,frame);
  for(const y of [63.73,71])box(west-.46,y,14.35,.5,base+3,.46,timber);
  for(let i=0;i<10;i++)box(west+i*1.48,63.51,.6,8.24,base+3.46,.17,timber);
  for(let j=0;j<8;j++){
    const x=west+.3+j*1.85;
    flowers(x,71.5,base+3.3,472+j);
    if(j%2===0)lamp(x+.41,71.5,base+2.69);
  }
  for(const x of [-24,-18,-13]){
    box(x,74.12,3.41,1.06,base,.64,frame);
    for(let j=0;j<3;j++)flowers(x+.55+j,74.7,base+2,630+j);
  }
  box(4.3,62,15.6,12.54,base,0,tile);
  box(6,64,11.75,1.4,base,1.11,timber);
  for(let i=0;i<6;i++){
    box(6.5+1.9*i,66.16,.9,.88,base,.67,m.pot);
    box(6.7+1.9*i,64.6,.45,.37,base+1.11,.25,m.pale);
  }
  for(const x of [5.35,18.65])box(x,64,.36,.36,base,2.96,frame);
  for(let j=0;j<10;j++){
    const x=4.92+j*1.46;
    box(x,63.95,1.46,2.35,base+2.9,.24,j%2?m.pale:m.pot);
    if(j%2===0)lamp(x+.6,66.4,base+2.71);
  }
  for(const x of [6,14]){
    seat(x,70,false);seat(x+1.2,69,true);
    box(x+2,71,2,1.91,base,.68,timber);lamp(x+3,72,base+.98);
  }
}
