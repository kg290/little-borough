export const seasons=['spring','summer','autumn','winter'];

// Keep the original texture and one derived season. Replacing an evicted ground
// chunk or a placeholder sprite also releases its recoloured copy.
const variants=new WeakMap();
function redraw(source,season,paint){
  const previous=variants.get(source);
  if(previous?.season===season)return previous.image;
  const image=document.createElement('canvas');
  image.width=source.naturalWidth||source.width;image.height=source.naturalHeight||source.height;
  const g=image.getContext('2d',{willReadFrequently:true});
  g.drawImage(source,0,0);
  paint(g,image.width,image.height);
  variants.set(source,{season,image});
  return image;
}

// Both the walking map and the distant harbour plate use the same colour families.
// Vary the snow in world space so it crosses tile and chunk seams continuously.
export function seasonalGround(source,season,ox=0,oy=0){
  if(!source||!season||season==='summer')return source;
  return redraw(source,season,(g,w,h)=>{
    const pixels=g.getImageData(0,0,w,h),d=pixels.data;
    const snow=season==='winter',autumn=season==='autumn';
    const ridges=new Float32Array(w);
    if(snow)for(let x=0;x<w;x++)ridges[x]=Math.sin((x+ox)*.115)*.12+Math.sin((x+ox)*.031)*.09;
    for(let y=0;y<h;y++){
      const drift=snow?Math.sin((y+oy)*.137)*.1+Math.sin((y+oy)*.034)*.07:0;
      for(let x=0,i=y*w*4;x<w;x++,i+=4){
        if(d[i+3]<180)continue;
        const r=d[i],v=d[i+1],b=d[i+2];
        const grass=v>r+9&&v>b+24&&r>90;
        if(!snow){
          if(grass){
            d[i]=r+(autumn?44:2);
            d[i+1]=v+(autumn?-18:12);
            d[i+2]=b+(autumn?-21:-7);
          }
          continue;
        }
        if(r<100||v>r+27&&b>=v-8)continue; // open water
        const density=ridges[x]+drift;
        const luminance=(v-164)*.34;
        const mix=grass ? .91 : r>144&&v>122 ? Math.min(.86,.55+density) : .075;
        d[i]=r+(216+luminance-r)*mix;
        d[i+1]=v+(231+luminance-v)*mix;
        d[i+2]=b+(240+luminance-b)*mix;
      }
    }
    g.putImageData(pixels,0,0);
  });
}

// Ramp samples run from deep occlusion through sunlit leaf tips.
const tones={
  green:['152e29','2e543a','507c3f','82a542','b1d661','e0ec95'],
  lime:['19352c','365f42','629945','9abe53','c2da66','efed96'],
  rose:['382535','754052','b56579','e795a2','ffc9c3','fff0d6'],
  orange:['381e23','733322','ac4825','dd7229','f6aa3c','ffe071'],
  gold:['35281c','6f4323','a1621c','cf8816','f7bf34','fff18c'],
  red:['391d20','71252a','a93829','d6532c','f38044','ffc675'],
  snow:['1d333b','3f5c60','719291','a9c5c3','dcebed','fffef6']
};
const ramps={};
for(const [name,values] of Object.entries(tones)){
  const rgb=values.map(value=>[0,2,4].map(i=>parseInt(value.slice(i,i+2),16)));
  ramps[name]=Array.from({length:256},(_,v)=>{
    const n=v/51,i=Math.min(4,Math.floor(n));
    return rgb[i].map((a,k)=>a+(rgb[i+1][k]-a)*(n-i));
  });
}
const leaves={
  spring:['rose','lime','lime','green','rose'],summer:['green','lime','green','lime','green'],
  autumn:['orange','red','gold','orange','red'],winter:['snow','snow','snow','snow','snow']
};
// Trace eaves in the native shopfront cells. The ground footprint, doors,
// windows and vertical walls stay exposed even where adjacent roofs overlap.
const roofs={
  home:[[6,190],[89,159],[177,182],[104,208]],
  workshop:[[8,203],[73,169],[102,173],[154,180],[185,199],[116,228]],
  reading:[[11,184],[59,161],[199,184],[119,198]],
  bakery:[[9,168],[38,135],[160,150],[221,163],[128,191]],
  florist:[[6,202],[38,165],[96,176],[202,226],[121,253]],
  clinic:[[12,162],[48,142],[186,146],[236,160],[143,181]],
  post:[[8,139],[48,109],[169,123],[250,144],[150,170]],
  clockmaker:[[6,218],[27,182],[101,196],[101,232]],
  greenhouse:[[10,230],[40,191],[177,206],[263,245],[155,287]],
  cafe:[[7,167],[62,136],[107,139],[106,168],[134,181]],
  station:[[12,211],[46,188],[144,196],[167,210],[191,235],[160,246],[159,233],[134,212],[118,230],[99,219],[80,198],[57,215],[39,198],[16,213]],
  chandlery:[[8,196],[32,166],[196,176],[218,189],[149,231]],
  alder:[[14,87],[60,54],[175,60],[227,84],[140,108]],
  cinema:[[50,176],[78,148],[232,171],[134,190]],
  exchange:[[6,186],[37,153],[163,169],[200,186],[110,229]]
};
const backRoofs=[
  [[32,87],[63,61],[159,90],[113,109]],
  [[48,79],[63,60],[145,80],[105,97]],
  [[45,102],[71,66],[135,80],[147,101],[103,116]],
  [[42,86],[66,70],[141,87],[111,105]]
];
// Dormers and clock faces rise above the slopes. Keep their lit glass uncovered.
const dormers={
  home:[[64,185,10,10]],
  bakery:[[40,161,10,10],[69,164,11,10],[98,167,10,10]],
  reading:[[48,187,9,7]],
  florist:[[39,194,11,16],[73,201,10,14]],
  post:[[84,136,14,16],[49,131,8,10],[123,144,9,11]],
  clinic:[[49,160,10,9],[84,164,10,9],[116,165,10,9]],
  clockmaker:[[39,209,9,10],[80,214,9,10]],
  cafe:[[52,166,10,9],[90,169,10,9]],
  chandlery:[[69,202,10,14]],
  alder:[[75,90,21,13]],
  exchange:[[57,211,17,20]]
};
function roofSnow(g,points,id){
  if(!points)return;
  g.save();g.globalCompositeOperation='source-atop';
  if(dormers[id]){
    g.beginPath();g.rect(0,0,g.canvas.width,g.canvas.height);
    for(const [x,y,w,h] of dormers[id]){
      g.moveTo(x-w,y);
      g.ellipse(x,y,w,h,0,Math.PI,2*Math.PI);
      g.lineTo(x+w,y+h*.86);g.lineTo(x-w,y+h*.86);g.closePath();
    }
    if(id==='bakery')g.rect(164,141,31,51);
    g.clip('evenodd');
  }
  g.beginPath();
  for(const [x,y] of points)g.lineTo(x,y);
  g.closePath();
  const snow=g.createLinearGradient(points[0][0],0,points[points.length-2][0],0);
  snow.addColorStop(0,'#f6ffffb0');snow.addColorStop(.52,'#ddecf695');snow.addColorStop(1,'#a5c9e09d');
  g.fillStyle=snow;g.fill();
  g.clip();
  // Little wind-blown patches break the even layer along the exposed eaves.
  const start=Math.min(...points.map(p=>p[1])),end=Math.max(...points.map(p=>p[1]));
  g.fillStyle='#f8fbfc6c';
  for(let y=start;y<end;y+=2){
    for(let x=(y*67)%19;x<g.canvas.width;x+=17){
      const drift=Math.sin(x*.11+y*.13)+Math.sin(y*.39-x*.18);
      if(drift>.6)g.fillRect(x,y,2+Math.round(drift*2),1);
    }
  }
  g.restore();
}
const garden=new Set(['tree','gardenBed','planter','flowers','arch']);
const caps={yardhouse:3,building:4,market:3,lamp:2,streetlamp:2,clock:2,bench:2,van:3,kiosk:2,shelter:3,cart:2};
export function seasonalSprite(source,kind,season,variant=0){
  const plant=garden.has(kind),snow=season==='winter';
  if(!source||!leaves[season]||!plant&&!(snow&&caps[kind]))return source;
  return redraw(source,season,(g,w,h)=>{
    const pixels=g.getImageData(0,0,w,h),d=pixels.data;
    const tree=kind==='tree',ramp=ramps[leaves[season][variant%5]]||ramps.green;
    let bottom=0,left=w,right=0;
    for(let x=0;x<w;x++){
      let top=-1;
      for(let y=0,i=x*4;y<h;y++,i+=4*w){
        if(d[i+3]<165)continue;
        if(top===-1)top=y;
        if(!plant){
          const depth=y-top;
          if(depth>caps[kind]+1)break;
          const alpha=depth<2 ? .9 : .66;
          d[i]+=(225-d[i])*alpha;d[i+1]+=(239-d[i+1])*alpha;d[i+2]+=(249-d[i+2])*alpha;
          continue;
        }
        bottom=Math.max(bottom,y);left=Math.min(left,x);right=Math.max(right,x);
        const r=d[i],v=d[i+1],b=d[i+2];
        const blossom=tree&&variant===4&&b>v*.76&&b>50;
        const leaf=tree&&v>r*.63&&v>b+8&&v>108;
        if(!blossom&&!leaf&&!(v>r*(tree ? .84 : 1)&&v>b+8))continue;
        const shade=Math.min(255,Math.floor((r*2+v*5+b)/8*(snow?1.21:1.08)));
        const color=ramp[shade];
        d[i]=color[0];d[i+1]=color[1];d[i+2]=color[2];
      }
    }
    g.putImageData(pixels,0,0);
    if(kind==='building')roofSnow(g,roofs[variant],variant);
    if(kind==='yardhouse')roofSnow(g,backRoofs[variant%4]);
    if(tree&&season!=='summer'){
      const center=(left+right)*.5;
      g.globalCompositeOperation='destination-over';
      for(let i=0;i<36;i++){
        const a=i*2.4,r=Math.sqrt(i/36);
        g.fillStyle=colours[season][i%3];g.globalAlpha=.62;
        g.fillRect(Math.round(center+Math.cos(a)*r*23),Math.round(bottom+Math.sin(a)*r*8),snow?4:2,1);
      }
    }
  });
}

const colours={
  spring:['#ffe6ed','#ffb8be','#f0eec1'],
  autumn:['#b64c27','#d48232','#eed283'],
  winter:['#f5fafb','#cedee5','#eff6fa']
};
export function paintSeason(ctx,point,state){
  const palette=colours[state.season];
  if(!palette)return;
  const snow=state.season==='winter';
  const {width,height}=ctx.canvas;
  const scale=(point(1,0)[0]-point(0,0)[0])/16;
  const t=state.reduced?0:state.t;
  const count=Math.min(310,Math.ceil(width*height/1500))*(snow?1:.52);
  const size=Math.max(1,Math.round(Math.sqrt(scale)));
  const wrap=(n,m)=>((n%m)+m)%m;
  ctx.save();
  ctx.fillStyle=snow?'#c4dbeb24':state.season==='spring'?'#ffe4ce0e':'#e38d2a1d';
  ctx.fillRect(0,0,width,height);
  ctx.globalAlpha=state.time<6||state.time>19?.48:.87;
  for(let i=0;i<count;i++){
    const depth=.46+(i%10)*.06;
    const x=wrap(143.67*i+(t*6+Math.sin(t*1.6+i)*9-state.view.left)*depth*scale,width+12)-6;
    const y=wrap(i*71.86+(t*(snow?18:12)-state.view.top)*depth*scale,height+8)-4;
    ctx.fillStyle=palette[i%3];
    ctx.fillRect(Math.round(x),Math.round(y),size+(i%2&&!snow?size:0),size);
  }
  ctx.restore();
}
