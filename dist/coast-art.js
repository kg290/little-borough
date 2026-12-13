import {iso,pix,line,poly,plane,propLayer,noise} from './district-props.js';
import {drawPerson} from './actors.js';
import {sceneryOpacity} from './occlusion.js';
import {halo} from './nightlife.js';

const ink='#344549',ivory='#fff0ba',wood='#714b38';
const colors=[['#a33e33','#df6045','#f68a54'],['#285e77','#358caa','#62bbce'],
  ['#ae672d','#ebab3d','#ffd777'],['#2e6e5f','#45a888','#80d1a7']];
const seconds=s=>s.reduced?0:s.t||0;
function oval(g,x,y,a,b,c){
  for(let k=-b;k<=b;k++){
    const r=Math.round(a*Math.sqrt(1-k*k/(b*b)));
    pix(g,x-r,y+k,2*r+1,1,c);
  }
}

const glyph={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',H:'55755',I:'72227',L:'44447',O:'25552',R:'65655',T:'72222',Y:'55222'};
export function travelSign(point,state,x,y,text){
  const [u,v]=point(x,y);
  return {depth:x+y,draw(g){
    g.translate(Math.round(u),Math.round(v));
    oval(g,0,0,7,2,'#54463244');pix(g,-2,-37,4,37,wood);pix(g,-1,-37,1,37,'#dfad6e');
    pix(g,-17,-32,34,14,ink);pix(g,-16,-31,32,12,ivory);pix(g,-15,-30,30,10,'#176377');
    let dx=1-text.length*2-3;
    for(const a of text){
      for(let j=0;j<5;j++)for(let k=0;k<3;k++)if(Number(glyph[a][j])&(4>>k))pix(g,dx+k,j-27,1,1,ivory);
      dx+=4;
    }
    line(g,[9,-27],[11,-25],ivory);line(g,[11,-25],[9,-23],ivory);
    pix(g,-2,-39,4,4,'#ec8647');pix(g,-1,-39,2,2,ivory);
  }};
}

// Each palette runs from the dunes down through wet sand, foam, shallows and open water.
const palette=hex=>hex.split(' ').map(s=>0xff000000|(parseInt(s.slice(4),16)<<16)|(parseInt(s.slice(2,4),16)<<8)|parseInt(s.slice(0,2),16));
const west=palette('528742 87b651 bccf65 e8ab69 f3c680 ffda95 fff5c3 eba25c cc895c e4efc3 fffff0 94ebcf 54dbc7 2ec6b9 1caeb2 128d9e 146e90 175385 20417a');
const east=palette('387e5b 6daf6d a8c578 e49465 f3ad77 ffc791 ffe7b0 e68f64 c67c6b dbecc2 fff4e4 9aebd4 63dfce 34c7c9 17afbb 1294af 1373a3 105998 19497c');
const tides=Array.from({length:17},(_,n)=>west.map((color,i)=>{
  const channel=shift=>Math.round((((color>>shift)&255)*(16-n)+((east[i]>>shift)&255)*n)/16);
  return 0xff000000|channel(0)|channel(8)<<8|channel(16)<<16;
}));
const edge=160;
function makeGround(depth,shoreline){
  const tiles=new Map();
  function tile(tx,ty){
    const key=tx+','+ty;
    if(tiles.has(key))return tiles.get(key);
    const canvas=document.createElement('canvas');canvas.width=canvas.height=edge;
    const c=canvas.getContext('2d'),image=c.createImageData(edge,edge);
    const pixels=new Uint32Array(image.data.buffer);
    // Reuse each diagonal's coastline samples across every scanline in the tile.
    const rows=Array.from({length:3*edge},(_,k)=>{
      const x=((tx+2*ty)*edge+k)/32;
      return {tide:shoreline(x),bank:3.4+Math.sin(x*.85)+Math.cos(x*.52)*.65,
        cape:1.3-((x-55)/15)**2,colors:tides[Math.max(0,Math.min(16,Math.round((x-40)*.5)))]};
    });
    for(let j=0;j<edge;j++)for(let i=0;i<edge;i++){
      const u=tx*edge+i,v=ty*edge+j,x=(u+2*v)/32,y=(2*v-u)/32;
      const grain=noise(u,v),drift=noise(Math.floor(u/6),Math.floor(v/2));
      const r=grain*.25+drift*.75-.5;
      const row=rows[i+2*j],d=depth(x,y,row.tide)+r*.24;
      let k;
      if(d<-.66){
        const grass=row.bank-y+r*1.76;
        const cape=row.cape-((y-6)/13)**2+r*.11;
        if(grass>0||cape>0||y>25&&d< -2.2+r*.6){
          k=grain<.032?0:grain>.94||grass<.45&&grass>0?2:1;
        }else k=grain<.013?3:grain>.985?6:r>.33?4:5;
      }else if(d<.1)k=d<-.52?7:d<-.2?8:d<-.06?9:10;
      else{
        // Long sand bars under the water cross chunk boundaries in world pixels.
        const sea=d+r*.56+Math.min(1,d*.15)*(.85*Math.sin(u*.04+v*.11)+.65*Math.cos(u*.09-v*.19));
        k=sea<.5?11:sea<1.18?12:sea<2?13:sea<3.42?14:sea<6.4?15:sea<9.8?16:sea<15?17:18;
        if(grain>.98&&r>.24)k--;
      }
      pixels[j*edge+i]=row.colors[k];
    }
    c.putImageData(image,0,0);
    for(let i=0;i<130;i++){
      const u=Math.floor(noise(tx*131+i,ty,7)*edge),v=Math.floor(noise(ty,i+tx*77,4)*edge);
      const x=(u+tx*edge+2*(v+ty*edge))/32,y=(2*(v+ty*edge)-u-tx*edge)/32;
      const d=depth(x,y);
      if(d>1){
        pix(c,u,v,3+i%8,1,i%3?'#b7eacd44':'#2d6e8055');
        if(i%3===0)pix(c,u+3,v+2,2,1,'#abe0d47a');
        if(d<6&&i%4===0){
          const col='#beffde52';
          pix(c,u-2,v+1,3,1,col);pix(c,u+5,v-1,3,1,col);
          pix(c,u-4,v+2,3,1,col);pix(c,u+7,v-2,5,1,col);
        }
      }else if(d< -1&&y>4&&i%2===0){
        pix(c,u,v,2+i%3,1,'#835f4540');
        if(i%7===0){
          pix(c,u,v-1,3,1,'#f9e4ac');pix(c,u+1,v-2,1,2,i%14?'#df8058':'#ffedd9');
        }
      }
    }
    tiles.set(key,canvas);
    if(tiles.size>96)tiles.delete(tiles.keys().next().value);
    return canvas;
  }
  return (ctx,point)=>{
    const [u,v]=point(0,0);
    for(let y=Math.floor(-v/edge);y*edge<ctx.canvas.height-v;y++)
      for(let x=Math.floor(-u/edge);x*edge<ctx.canvas.width-u;x++)
        ctx.drawImage(tile(x,y),Math.round(u)+x*edge,Math.round(v)+y*edge);
  };
}

function pier(g,point,x){
  g.save();g.translate(...point(x,0));
  plane(g,-1.4,13,2.96,8.79,0,'#10344e66');
  plane(g,-1.12,14,2.5,7.65,0,'#072b4b96');
  plane(g,-1.16,-16,2.32,37.4,0,'#755940');
  for(let i=-49;i<=66;i++){
    const y=i*.32;
    plane(g,-1.1,y,2.2,.28,0,['#bd7852','#d79561','#c98657','#d09461'][i&3]);
    line(g,iso(-1.1,y),iso(1.1,y),'#ffd883');
    const grain=noise(i,32)*1.2-.95;
    line(g,iso(grain,y+.17),iso(grain+.26+noise(i,7)*.46,y+.17),'#87503974');
    for(const dx of [-.95,.95])pix(g,...iso(dx,y+.12),1,1,wood);
  }
  for(const dx of [-1.1,1.04])plane(g,dx,-16,.065,37.34,0,'#ebe0ac');
  g.restore();
}

function surf(g,point,x,y,t,angle=0){
  const wave=Math.sin(x*1.3+y+t*2.1);
  const [u,v]=point(x+Math.sin(angle)*wave*.19,y+Math.cos(angle)*wave*.19);
  pix(g,u,v,3+wave,1,'#f8fff4ce');pix(g,u-2,v+1,2,1,'#f8fff496');
  if(wave>.5)pix(g,u-6,v+3,3,1,'#c1f2e8b8');
  const thin=Math.sin(x*.7+y*.8-t*1.6);
  if(thin>-.65){
    const distance=.64+thin*.32;
    const [a,b]=point(x+Math.sin(angle)*distance,y+Math.cos(angle)*distance);
    pix(g,a-1,b,3+thin,1,'#eaffdfa6');
    if(thin>.36)pix(g,a+2,b-2,2,1,'#bdfde7a4');
  }
}

function palm(g,v){
  const h=43+v*3,a=v%2?-1:1;
  oval(g,3,0,12,4,'#75592e47');
  for(let i=0;i<h;i++){
    const x=a*9*Math.sin(i/h*2.85);
    pix(g,x-3,-i,7,1,'#67422d');pix(g,x-2,-i,4,1,i%5?'#ab7845':'#7b5937');
    pix(g,x-2,-i,1,1,'#e5b467');
  }
  // Each frond bends down from a single crown. Dark leaves sit beneath the sunlit ribs.
  for(let i=0;i<12;i++){
    const angle=i*2.4+v*.8,dx=Math.cos(angle)*(24+noise(i,v)*14),dy=Math.sin(angle)*21;
    const stem=f=>[a*3+f*dx,-h+f*dy-Math.sin(f*Math.PI)*(11+i%5)];
    const shade=i<5?['#143848','#20634f','#2f9c54']:['#156259','#4eaa46','#b4da42'];
    for(let j=1;j<25;j++){
      const [x,y]=stem(j/25),size=Math.sin(j/25*Math.PI)*7;
      for(const side of [-1,1]){
        const u=x+dx*.12+side*size*dy/27,l=y+4+Math.abs(dx/28)*size*side;
        line(g,[x,y],[u,l],shade[0]);
        line(g,[x,y-1],[u,l-2],shade[(j+i)%3?1:2]);
      }
      line(g,stem((j-1)/25),[x,y],shade[2]);
    }
  }
  for(let i=-1;i<2;i++){oval(g,a*3+i*4,-h+6+Math.abs(i)*2,3,4,'#5a492c');pix(g,a*3+i*4-1,-h+4+Math.abs(i)*2,3,3,'#a78839');}
}
function sunshade(g,v){
  const [dark,tone,bright]=colors[v];
  oval(g,7,1,25,10,'#78422c3b');
  pix(g,-1,-32,3,33,wood);pix(g,0,-32,1,32,ivory);
  const edge=i=>[Math.cos(i*Math.PI/6)*26,Math.sin(i*Math.PI/6)*11-27];
  for(let i=6;i<18;i++){
    const a=edge(i),b=edge(i+1),light=i%2;
    poly(g,[a,b,[b[0],b[1]+4],[a[0],a[1]+4]],light?'#cbab7c':dark);
    poly(g,[[0,-42],a,b],light?ivory:i<12?dark:i<15?tone:bright);
    line(g,a,b,light?'#fff9d9':bright);
    line(g,[0,-42],a,light?'#f8d394':tone);
  }
  oval(g,0,-42,2,2,'#fdeac8');
}
function cabin(g,v){
  const [dark,tone,bright]=colors[v%4];
  const p=(x,y,z)=>iso(x-1.1,y-.98,z);
  const face=(pts,color)=>poly(g,pts.map(q=>p(...q)),color);
  const bar=(a,b,color)=>line(g,p(...a),p(...b),color);
  plane(g,-1,-.7,2.4,2,0,'#69493055');
  face([[0,1.96,0],[2.2,1.96,0],[2.2,1.96,36],[1.1,1.96,51],[0,1.96,36]],tone);
  face([[2.2,0,0],[2.2,1.96,0],[2.2,1.96,36],[2.2,0,36]],dark);
  for(let i=0;i<=10;i++){
    const x=.22*i;
    bar([x,1.96,0],[x,1.96,35+Math.min(i,10-i)*2.8],i%3?bright:dark);
    bar([2.2,i*.196,0],[2.2,i*.196,35],tone);
  }
  face([[.53,1.96,1],[1.67,1.96,1],[1.67,1.96,30],[.53,1.96,30]],dark);
  for(let i=0;i<5;i++)bar([.65+i*.22,1.96,1],[.65+i*.22,1.96,30],tone);
  for(const x of [.04,.49,1.72,2.17])for(const n of [0,.04,.08])bar([x+n,1.96,0],[x+n,1.96,32],ivory);
  for(const z of [1,2,28,29,31,32])bar([0,1.96,z],[2.2,1.96,z],ivory);
  bar([.59,1.96,4],[1.59,1.96,27],ivory);pix(g,...p(1.51,1.96,14),3,2,'#ecb84e');
  for(let j=0;j<4;j++)bar([.86,1.96,35+j*2],[1.36,1.96,35+j*2],ink);
  face([[1.1,-.19,53],[2.38,-.19,36],[2.38,2.15,36],[1.1,2.15,53]],'#425963');
  for(let i=0;i<8;i++)bar([1.1,-.16+i*.32,53],[2.39,-.16+i*.32,36],'#70868a');
  for(const z of [35,36,37])for(const side of [-.16,2.36])bar([side,2.15,z],[1.1,2.15,z+16],ivory);
}

const ornaments={palm,parasol:sunshade,hut:cabin,
  boards(g){
    oval(g,0,0,25,5,'#79522b51');
    for(const x of [-15,15])pix(g,x,-23,3,26,wood);
    for(const y of [-18,-5])pix(g,-18,y,38,3,wood);
    for(let i=0;i<3;i++){
      const x=i*12-12,y=i*4-4;
      oval(g,x,y-19,6,20,ink);oval(g,x,y-19,5,19,colors[i][1]);
      pix(g,x,y-37,1,36,ivory);
      for(const d of [-22,-18,-14])line(g,[x-4,y+d],[x+4,y+d-3],ivory);
    }
  },
  sandcastle(g){
    oval(g,0,1,15,6,'#b98650');oval(g,0,0,13,5,'#efd192');
    for(const x of [0,-7,7]){
      const y=x?-8:-17;
      pix(g,x-4,y,9,2-y,'#b48851');pix(g,x-4,y,6,1-y,'#dbad68');
      oval(g,x,y,4,2,'#f7db97');pix(g,x-2,y+3,3,4,'#91633c');
      for(const dx of [-3,0,3])pix(g,x+dx,y-3,2,3,'#f7db97');
    }
    pix(g,0,-30,1,12,wood);poly(g,[[1,-30],[11,-27],[1,-25]],'#c34631');
    pix(g,12,-3,6,7,'#b4382a');oval(g,15,-3,3,2,'#e76c31');
  },
  post(g){
    pix(g,-3,-12,6,16,wood);pix(g,-2,-12,2,16,'#b48555');oval(g,0,-12,3,2,'#e6c693');
    for(const y of [-9,-7])pix(g,-3,y,6,1,ivory);
  },
  grass(g,v){
    for(let i=0;i<35;i++){
      const x=noise(i,v)*26-13,y=noise(i,1)*7-3;
      const tip=[x*1.28,y-4-noise(i,2)*9];
      line(g,[x,y],tip,['#557e46','#80a54c','#aebe68'][i%3]);
      if(i%7===0)pix(g,...tip,3,2,i%2?'#e58d54':'#fdf1b2');
    }
  },
  rock(g,v){
    const w=9+v*2,h=8+v*2;
    oval(g,1,0,w+4,5,'#2d4a534f');
    poly(g,[[-w,1],[-w+1,-h*.6],[-2,-h],[w-3,-h*.85],[w+1,-2],[w-5,4],[-w+4,3]],'#656066');
    poly(g,[[-w,0],[-w+1,-h*.6],[-2,-h],[w-3,-h*.85],[w-8,-3],[-3,1]],'#a09180');
    line(g,[-w+1,-h*.6],[-2,-h],'#e6c291');line(g,[-2,-h],[w-3,-h*.85],'#d3b794');
    oval(g,-w,3,4,3,'#827672');pix(g,-w-2,1,4,1,'#c7af8d');
  },
  blanket(g,v){
    plane(g,-.5,-.5,1.1,1.7,0,v?'#459a9b':'#d75f46');
    for(const y of [-.44,-.31,.98,1.1])plane(g,-.5,y,1.1,.07,0,ivory);
    oval(g,9,2,6,3,'#eaba65');oval(g,9,0,4,3,'#ffdc90');pix(g,6,0,7,1,wood);
  },
  telescope(g){
    oval(g,0,1,8,3,'#63534173');pix(g,-2,-22,5,22,ink);pix(g,-1,-22,2,22,'#84a8a1');
    pix(g,-10,-25,19,7,'#87542d');pix(g,-9,-24,16,4,'#e8ac51');pix(g,-9,-24,16,1,ivory);
    pix(g,6,-27,5,10,ink);pix(g,8,-26,2,7,'#80bbbd');
  },
  pennant(g,v){
    pix(g,-1,-34,3,35,wood);pix(g,0,-34,1,34,ivory);
    poly(g,[[2,-33],[20,-28],[2,-22]],['#e8b643','#337fc3','#d14232'][v]);
    line(g,[1,-33],[18,-29],ivory);
  },
  buoy(g){
    oval(g,0,1,8,3,'#7bd0cb');oval(g,0,-1,5,4,'#cf5437');
    pix(g,-2,-12,5,11,'#d54d30');pix(g,-2,-9,5,4,ivory);pix(g,-2,-12,1,11,'#ffbb6c');
  }
};
const cache=new Map();
function ornament(point,state,o){
  const key=o.kind+o.v;
  let image=cache.get(key);
  if(!image){
    image=document.createElement('canvas');image.width=110;image.height=138;
    const g=image.getContext('2d');g.translate(55,101);ornaments[o.kind](g,o.v);cache.set(key,image);
  }
  const [u,v]=point(o.x,o.y),depth=o.kind==='blanket'?-500:o.x+o.y+o.sort;
  const left=Math.round(u)-55,top=Math.round(v+(o.kind==='buoy'?Math.sin(seconds(state)*3+o.x):0))-101;
  return {depth,draw(g){
    const p=state.player;
    if(p&&depth>p.x+p.y+.03){
      const [x,y]=point(p.x,p.y,30);g.globalAlpha*=sceneryOpacity(image,x-left,y-top);
    }
    g.drawImage(image,left,top);
  }};
}

function launch(g,point,state,boat,rider){
  const [u,v]=point(boat.x,boat.y),t=seconds(state);
  g.save();g.translate(Math.round(u),Math.round(v));
  const a=Math.atan2(boat.fy,boat.fx),cx=Math.cos(a),cy=Math.sin(a);
  const pos=(x,y,z=0)=>iso(x*cx-y*cy,x*cy+y*cx,z);
  const hull=[[-1.22,-.54],[.39,-.61],[1.01,-.38],[1.38,0],[1.01,.38],[.39,.61],[-1.22,.54]];
  if(rider&&state.moving){
    for(let i=0;i<45;i++){
      const d=((i*.69+t*7)%5),side=i%2?1:-1;
      const [x,y]=pos(-.68-d,(.4+d*.24+noise(i,8)*.24)*side);
      pix(g,x,y,2+i%5,1,d>3?'#c0edda7d':'#ebffecce');
    }
  }
  for(let i=0;i<8;i++){
    const [x,y]=pos(Math.sin(i*1.4)*1.08,(i%2?1:-1)*.62);
    pix(g,x-2,y+Math.sin(t*3+i),6,1,'#b9f4dd');
  }
  const bob=Math.round(Math.sin(t*2)*1.23);
  const ring=(h,s=1)=>hull.map(([x,y])=>pos(x*s,y*s,h+bob));
  for(const [h,color,scale] of [[-2,'#206576a3',1.04],[0,ink,.96],[2,'#973e2d',.98],[4,'#d8593e',1],[6,ink,1.02],[7,ivory,1],[8,wood,.89],[8,'#ae774a',.77]]){
    poly(g,ring(h,scale),color);
  }
  for(const x of [-.75,.35]){
    poly(g,[pos(x,-.51,9+bob),pos(x+.21,-.51,9+bob),pos(x+.21,.51,9+bob),pos(x,.51,9+bob)],'#e9b36d');
    line(g,pos(x,-.51,9+bob),pos(x,.51,9+bob),ivory);
  }
  const motor=()=>{const [x,y]=pos(-1.24,0,bob);pix(g,x-5,y-11,10,11,ink);pix(g,x-4,y-11,8,4,'#70949b');pix(g,x-3,y-9,6,1,ivory);};
  if(cx+cy>=0)motor();
  if(rider)drawPerson(g,pos(-.12,0,bob+8),{fx:cx,fy:cy,seated:true,outfit:state.outfit,t:state.t,reduced:state.reduced});
  if(cx+cy<0)motor();
  const rim=ring(9);
  for(let i=0;i<hull.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    if(a[0]>b[0])line(g,a,b,ivory);
  }
  g.restore();
}
function swimmer(g,point,state){
  const p=state.player,[x,y]=point(p.x,p.y),t=seconds(state);
  const wave=state.moving?state.step*1.2:t*2;
  g.save();g.translate(Math.round(x),Math.round(y));
  oval(g,0,0,13,4,'#215f736b');
  g.save();g.beginPath();g.rect(-24,-47,48,47);g.clip();
  drawPerson(g,[0,20+Math.round(Math.sin(wave))],{fx:p.fx,fy:p.fy,outfit:state.outfit,t:state.t,reduced:state.reduced});
  g.restore();
  for(const s of [-1,1]){
    const offset=s*Math.sin(wave);
    oval(g,s*(9+offset*3),-2+offset*2,3,2,'#844334');
    oval(g,s*(9+offset*3),-3+offset*2,2,1,'#ffa866');
    pix(g,s*11+offset*3-3,offset*2,6,1,'#caf1e6');
    for(let j=0;j<3;j++)pix(g,s*(4+j*5)-3,2+Math.sin(wave+j)*2,4+j,1,'#d2fff1');
  }
  g.restore();
}

// Fish stay below the waterline and scatter around the swimmer or motorboat.
function shoal(g,x,y,t,seed,player){
  const phase=t*.56+seed,s=Math.cos(phase)>0?1:-1;
  for(let n=0;n<5;n++){
    const a=x+Math.sin(phase)*22+Math.sin(n*1.74)*14;
    const b=y+Math.cos(phase*.7+n)*6+n*3;
    const dx=a-player[0],dy=b-player[1],f=Math.max(0,1-Math.hypot(dx,dy)/44);
    const u=Math.round(a+dx*f),v=Math.round(b+dy*f);
    const tail=Math.round(Math.sin(t*8+n*2));
    pix(g,u-3,v-1,7,2,'#0d3a5f99');pix(g,u-1,v-2,4,1,'#09587082');
    pix(g,u-s*5,v-1+tail,2,2,'#12516eaa');pix(g,u+s*2,v-1,1,1,'#8eedcf9e');
  }
}

function castPalms(g,point,props,hour,t){
  if(hour<6||hour>18.5)return;
  const side=(hour-12)/6;
  g.save();
  for(const o of props){
    if(o.kind!=='palm')continue;
    const [x,y]=point(o.x,o.y);
    if(x< -90||y< -52||x>g.canvas.width+90||y>g.canvas.height+28)continue;
    g.save();g.translate(Math.round(x),Math.round(y));
    const a=side*(34+o.v*4),b=11+o.v;
    poly(g,[[-4,0],[3,1],[a+2,b],[a-2,b]],'#48224446');
    for(let i=0;i<11;i++){
      const angle=i*2.4+o.v,dx=Math.cos(angle)*(21+noise(i,o.v)*11),dy=Math.sin(angle)*12;
      const sway=Math.sin(i+t*1.4)*1.6;
      poly(g,[[a,b],[a+dx*.48-dy*.28,b+dy*.55+dx*.09],[a+dx+sway,b+dy],[a+dx*.54+dy*.34,b+dy*.55-dx*.11]],'#34254838');
    }
    g.restore();
  }
  g.restore();
}

export function coastArt({coast,beaches,depth,shoreline,islands,coastMode}){
  const base=makeGround(depth,shoreline);
  function drawGround(g,point,state){
    base(g,point);
    const [ox,oy]=point(0,0),w=g.canvas.width,h=g.canvas.height,t=seconds(state);
    const player=point(state.player.x,state.player.y),night=state.time<6||state.time>18.5;
    const l=Math.floor(-ox/32-oy/16)-2,r=Math.ceil((w-ox)/32+(h-oy)/16)+2;
    for(let i=l*7;i<r*7;i++){
      const x=i/7;surf(g,point,x,shoreline(x),t);
    }
    for(const [x,y,a,b] of islands)if(x+a>l&&x-a<r)for(let j=0;j<160;j++){
      const angle=j*Math.PI/80;
      surf(g,point,x+Math.sin(angle)*a,y+Math.cos(angle)*b,t,angle);
    }
    for(let i=Math.floor((-ox-42)/26);i<(w-ox+42)/26;i++)for(let j=Math.floor((-oy-25)/14);j<(h-oy+25)/14;j++){
      const x=i*26+noise(i,j)*25,y=j*14+noise(j,i)*13;
      const d=depth(x/32+y/16,y/16-x/32);
      if(d<.65)continue;
      if(d>3&&noise(i,j,8)>.983)shoal(g,ox+x,oy+y,t,i+j,player);
      const ripple=Math.sin(t*2+i*42+j*11);
      if(ripple>-.18){
        pix(g,ox+x+ripple*3,oy+y,2+5*ripple,1,d<3?'#dcfff3ce':'#adebe9ae');
        if(ripple>.9){
          pix(g,ox+x+6,oy+y-1,1,3,'#eefff3');
          halo(g,ox+x+6,oy+y,11,7,(ripple-.9)*4,night?'#13ffda':'#caffec');
        }
      }
    }
    // Boardwalk planks follow the same axis as each approach and meet the two jetties.
    g.save();g.translate(ox,oy);
    for(let j=l*3;j<r*3;j++){
      const x=j/3;
      plane(g,x,6.32,.34,1.38,0,'#a98561');plane(g,x,6.36,.28,1.27,0,j%3?'#ceab7f':'#deb88a');
      for(const y of [6.53,7.38])pix(g,...iso(x+.13,y),1,1,wood);
    }
    g.restore();
    for(const b of beaches)if(b.x>l&&b.x<r)pier(g,point,b.x);
    castPalms(g,point,coast.props,state.time,t);
  }
  function layers(point,state){
    const result=[];
    for(const o of coast.props){
      const [u,v]=iso(o.x,o.y),b=state.view;
      if(b&&(u<b.left-128||u>b.right+128||v<b.top-55||v>b.bottom+120))continue;
      result.push(ornaments[o.kind]?ornament(point,state,o):propLayer(point,state,o));
    }
    for(const {x} of beaches){
      result.push(travelSign(point,state,x-.78,4.46,'CITY'));
      result.push(travelSign(point,state,x-.89,17.82,'BOAT'));
    }
    const boat=state.boat;
    if(boat&&!boat.riding)result.push({depth:boat.x+boat.y+.1,draw:g=>launch(g,point,state,boat,false)});
    return result;
  }
  function drawPlayer(g,point,state){
    const mode=coastMode(state),p=state.player;
    if(mode==='Boat')return launch(g,point,state,p,true);
    if(mode==='Swim')return swimmer(g,point,state);
    const seat=state.seat&&coast.features.find(o=>o.id===state.seat);
    drawPerson(g,point(...(seat?.seat||[p.x,p.y])),{fx:seat?0:p.fx,fy:seat?1:p.fy,moving:state.moving,step:state.step,seated:!!seat,outfit:state.outfit,t:state.t,reduced:state.reduced});
  }
  return {drawGround,layers,drawPlayer};
}
