// Keep the roof plan in metres. Equipment follows each block's own bearing
// and taller details can rise above the back edge of the projected roof.
const sai=359931898,tech=359931901;
function shuffle(n){
  n=Math.imul(n^(n>>>16),0x45d9f3b);
  return (n^(n>>>16))>>>0;
}

// A centre test alone misses courtyards. Reject any wall segment that
// intersects the expanded base, using its normal and the two box axes.
function clear(poly,x,y,w,d){
  let inside=false;
  const u=x+w/2,v=y+d/2,a=w/2+.42,k=d/2+.42;
  let [l,t]=poly[poly.length-1];
  for(const [r,b] of poly){
    const dx=r-l,dy=b-t;
    if(t>v!==b>v&&u<l+dx*(v-t)/dy)inside=!inside;
    if(Math.max(l,r)>=u-a&&Math.min(l,r)<=u+a&&Math.max(t,b)>=v-k&&Math.min(t,b)<=v+k&&
      Math.abs(dx*(v-t)-dy*(u-l))<=a*Math.abs(dy)+k*Math.abs(dx))return false;
    l=r;t=b;
  }
  return inside;
}

export function roofPlan(b){
  if(b.veerbhadra)return b.veerbhadraRoof;
  const amar=b.landmark==='amar';
  const profile=b.frontages?.find(p=>p?.main)||b.frontages?.find(Boolean);
  const plots=[];
  if(!profile&&!amar||b.poly.length<3)return {plots};
  const seed=shuffle(profile?.seed??b.id);
  let c=1,s=0,best=0;
  for(let i=0;i<b.poly.length;i++){
    const [x,y]=b.poly[i],[u,v]=b.poly[(i+1)%b.poly.length];
    let dx=u-x,dy=v-y;
    const length=Math.hypot(dx,dy);
    if(length<=best)continue;
    best=length;
    if(Math.abs(dy)>Math.abs(dx))[dx,dy]=[dy,-dx];
    c=Math.abs(dx)/length;s=(dx<0?-dy:dy)/length;
  }
  const poly=b.poly.map(([x,y])=>[c*x+s*y,c*y-s*x]);
  const X=poly.map(p=>p[0]),Y=poly.map(p=>p[1]);
  const l=Math.min(...X),t=Math.min(...Y),w=Math.max(...X)-l,d=Math.max(...Y)-t;
  const layout={c,s,plots};
  if(Math.min(w,d)<5)return layout;
  if(b.id===1122242502){
    // Photovoltaics in two banks above the depot's service hall.
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const x=l+2.1+i*13.2,y=t+2+j*6.25;
      if(clear(poly,x,y,10.6,4.8))plots.push({kind:'solar',x,y,w:10.6,d:4.8,seed});
    }
    return layout;
  }
  if(amar){
    // On this long slab keep maintenance access down the middle. The
    // public end faces Baner Road, with the plant on the north wing.
    const deck=[
      ['plant',3,3,10,9],['ducts',17,3,9,8],
      ['solar',3,15,9,8],['solar',17,15,9,8],
      ['ducts',4,28,8,9],['plant',17,29,9,7],
      ['skylight',4,42,7,11],['stairs',18,44,7,7],
      ['stairs',4,60,7,8],['garden',15,59,10,9],
      ['garden',3,73,10,8],['pergola',16,72,9,9],
      ['pergola',4,84,9,8],['patio',17,84,8,8]
    ];
    for(const [kind,a,k,width,length] of deck){
      const x=l+a,y=t+k;
      if(clear(poly,x,y,width,length))plots.push({kind,x,y,w:width,d:length,seed:shuffle(seed+a*19+k)});
    }
    return layout;
  }
  const {home,style,floors}=profile;
  const sign=b.id===sai?'sai':b.id===tech?'tech':'';
  const villa=home&&floors<=3&&/^(bungalow|veranda|rowhouse|courtyard)$/.test(style);
  if((sign||villa&&seed%7<3&&Math.max(w,d)<24)&&clear(poly,l+.9,t+.9,w-1.8,d-1.8)){
    plots.push({kind:sign||'tiles',x:l+.9,y:t+.9,w:w-1.8,d:d-1.8,seed});
    return layout;
  }
  const terrace=style==='hotel'||style==='restaurant'||b.use==='hotel'||b.id===654020977;
  const program=style==='clinic'?['plant','ducts','solar','stairs','solar','tanks']:
    home&&floors>8?['stairs','pergola','solar','garden','tanks','plant']:
    home?['stairs','pergola','tanks','laundry','solar','garden']:
    terrace?['pergola','garden','stairs','plant','pergola','solar']:['plant','solar','stairs','plant','garden','pergola'];
  // Vary the position of each service independently: identical apartment
  // outlines often stand side by side along these lanes.
  for(let i=program.length-1;i>0;i--){
    const j=shuffle(seed+i*3323)%(i+1);
    [program[i],program[j]]=[program[j],program[i]];
  }
  if(terrace){
    const i=program.indexOf('pergola');
    [program[0],program[i]]=[program[i],program[0]];
  }
  function place(x,y,w,d,n){
    let kind=program[plots.length%program.length];
    if(kind==='pergola'&&Math.min(w,d)<4.4)kind=home?'garden':'plant';
    if(kind==='solar'&&n%3!==0)kind=home?'heater':'skylight';
    if(kind==='plant'&&n%3&&w>4.7&&d>4.2)kind='ducts';
    if(kind==='pergola'&&n%4===1&&w>5.5&&d>5.5)kind='patio';
    if(b.kind==='construction')kind='formwork';
    plots.push({kind,x,y,w,d,seed:n});
  }
  // A few larger bays on a broad slab, smaller ones on a narrow house.
  // On stepped plans try the two ends independently before giving up a bay.
  const size=Math.max(8+seed%5,Math.sqrt(w*d/28));
  const cols=Math.max(1,Math.round(w/size)),rows=Math.max(1,Math.round(d/size));
  const span=w/cols,depth=d/rows;
  const cuts=[[0,0,1,1],[.11,.11,.78,.78],[0,0,.58,1],[.42,0,.58,1],[0,0,1,.58],[0,.42,1,.58],[.2,.2,.6,.6]];
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const n=shuffle(seed+(row*cols+col)*7877);
    if(plots.length>2&&n%5===0)continue;
    for(const [dx,dy,fx,fy] of cuts){
      const x=l+span*(col+dx)+.85,y=t+depth*(row+dy)+.85,a=span*fx-1.7,k=depth*fy-1.7;
      if(Math.min(a,k)<3.3||!clear(poly,x,y,a,k))continue;
      place(x,y,a,k,n);
      break;
    }
  }
  // On a curved or deeply notched roof (notably Emirus), whole wings
  // can fall between bays. Search the remaining clear patches largest first.
  const area=Math.abs(poly.reduce((sum,[x,y],i)=>sum+x*Y[(i+1)%poly.length]-y*X[(i+1)%poly.length],0))/2;
  let used=plots.reduce((sum,p)=>sum+p.w*p.d,0);
  if(used<area*.32)for(const a of [8.2,5.6,4.1]){
    const hopsX=Math.min(30,Math.max(1,Math.floor((w-a)/3))),hopsY=Math.min(30,Math.max(1,Math.floor((d-a)/3)));
    for(let i=0;i<=hopsX;i++)for(let j=0;j<=hopsY;j++){
      if(used>=area*.43||plots.length>=32)return layout;
      const x=l+.7+(w-a-1.4)*i/hopsX,y=t+.7+(d-a-1.4)*j/hopsY;
      if(plots.some(p=>x-.8<p.x+p.w&&x+a+.8>p.x&&y-.8<p.y+p.d&&y+a+.8>p.y))continue;
      if(clear(poly,x,y,a,a)){
        place(x,y,a,a,shuffle(seed+6721*(plots.length+1)));
        used+=a*a;
      }
    }
  }
  return layout;
}

export function paintNeighbourRoof(g,v,b,m,point){
  const {c,s,plots}=roofPlan(b);
  if(!plots.length)return false;
  // The facade rise is rounded by drawBuilding. Anchor our projection to
  // that exact parapet rather than rounding a second time.
  const [u,t]=point(...b.poly[0]);
  const ox=v[0][0]-u,oy=v[0][1]-t;
  const lit=m.night>.3;
  const steel=lit?'#222f40':'#41414a',black=lit?'#162333':'#2b3039';
  const shadow='#21182a55',wood=lit?'#493332':'#905236',timber=lit?'#795543':'#cd8b55';
  const terracotta=lit?'#723c3c':'#bc5333',clay=lit?'#9c5746':'#ed9462';
  const leaf=lit?'#35544c':'#53803d',bud=lit?'#995453':'#e45d58';
  function line(a,b,color,width=1){
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();
    g.moveTo(Math.round(a[0])+.5,Math.round(a[1])+.5);
    g.lineTo(Math.round(b[0])+.5,Math.round(b[1])+.5);g.stroke();
  }
  function slab(points,color){
    g.fillStyle=color;g.beginPath();
    for(const [x,y] of points)g.lineTo(Math.round(x),Math.round(y));
    g.closePath();g.fill();
  }
  function pixels(x,y,w,h,color){
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),w,h);
  }
  const depth=p=>(p.x+p.w/2)*(c+s)+(p.y+p.d/2)*(c-s);
  plots.sort((a,b)=>depth(a)-depth(b));
  for(const {kind,x,y,w,d,seed} of plots){
    function at(i,j,z=0){
      const [a,b]=point((x+i)*c-(y+j)*s,(x+i)*s+(y+j)*c,z);
      return [a+ox,b+oy];
    }
    function floor(a,k,width,length,z,color){
      slab([at(a,k,z),at(a+width,k,z),at(a+width,k+length,z),at(a,k+length,z)],color);
    }
    function box(a,k,width,length,z,h,top,front=m.sill,side=m.wall){
      const l=a+width,r=k+length;
      slab([at(l,k,z),at(l,r,z),at(l,r,z+h),at(l,k,z+h)],side);
      slab([at(a,r,z),at(l,r,z),at(l,r,z+h),at(a,r,z+h)],front);
      floor(a,k,width,length,z+h,top);
    }
    function mast(a,k,h){
      box(a-.3,k-.3,.6,.6,0,.4,m.pale);
      const [u,v]=at(a,k,h);
      line(at(a,k),[u,v],steel);line(at(a+.6,k),[u,v+5],m.iron);
      for(let i=1;i<h-.5;i+=1)line(at(a,k,i-.8),at(a+.5,k,i),m.sill);
      pixels(u-4,v+4,9,1,steel);pixels(u-2,v+2,5,1,m.pale);
      pixels(u,v,2,2,lit?'#ff5d3a':terracotta);
    }
    function planter(a,k,z,n){
      const [u,v]=at(a,k,z);
      const pot=n%4?terracotta:m.sill;
      pixels(u-2,v-3,4,3,pot);pixels(u-3,v-4,6,2,n%4?clay:m.pale);
      pixels(u-3,v-6,6,3,m.shade);pixels(u-4,v-7,4,3,leaf);
      pixels(u,v-8,4,3,m.leaf);pixels(u-2,v-9,3,2,m.lime);
      if(n%3)for(let j=0;j<3;j++)pixels(u-3+j*2,v-8+(n+j*5)%3,2,1,j===1?m.glow:bud);
    }
    function palm(a,k,h){
      const [u,v]=at(a,k,h);
      box(a-.55,k-.55,1.1,1.1,0,.62,m.ink,m.sill,m.wall);
      line([u,v],at(a,k,.62),wood,2);
      for(let j=-2;j<=2;j++){
        const x=u+j*2.5,y=v-5+Math.abs(j)*1.7;
        line([u,v],[x,y],m.leaf,2);
        pixels(x-1,y,3,2,j>0?m.shade:m.lime);
        pixels(x+j-1,y+2,3,3,j>0?m.shade:leaf);
      }
    }
    function tank(a,k,z){
      const [u,v]=at(a,k,z);
      const tint=(seed>>>7)%7;
      const shell=tint===1?m.wall:tint===2?m.glass:black;
      const rib=tint===1?m.sill:tint===2?m.sky:steel;
      pixels(u-4,v-8,9,8,shell);pixels(u-3,v-9,7,10,shell);
      for(let j=0;j<3;j++)pixels(u-4,v-7+3*j,8,1,rib);
      pixels(u-3,v-8,1,7,tint===1?m.pale:m.iron);pixels(u-3,v-9,7,2,rib);
      pixels(u-2,v-10,5,2,shell);pixels(u-2,v-10,4,1,m.wall);
    }
    function bench(a,k,width,z){
      for(const q of [a+.15,a+width-.15])line(at(q,k,z),at(q,k,z+.9),steel);
      box(a,k,width,.55,z+.38,.15,timber,wood,wood);
      line(at(a,k,z+.85),at(a+width,k,z+.85),wood,2);
    }
    function stairs(blue=false){
      const design=kind==='stairs'?(seed>>>3)%4:0;
      const glazed=design===1,sloping=design===2;
      const a=Math.min(4.6+design*.6,w-.65),k=Math.min(glazed?5:3.6,d-.6),h=glazed?3.2:2.65;
      const face=blue?(lit?'#1e4684':'#2259b0'):glazed?m.glass:sloping?m.plaster:design===3?m.sill:m.pale;
      floor(0,0,a+.65,k+.5,0,shadow);
      box(.15,.15,a-.3,k-.3,0,h,m.iron,face,glazed?steel:design===3?m.wall:m.sill);
      if(glazed){
        for(let j=.5;j<k-.35;j+=.78){
          line(at(a-.15,j,.65),at(a-.15,j,h),m.glass,2);
          line(at(a-.15,j,h-1),at(a-.15,j,h),lit?m.glow:m.sky);
        }
        for(let z=.32;z<h;z+=1.12)line(at(.35,k-.15,z),at(a-.15,k-.15,z),steel);
        for(let i=.45;i<a-.4;i+=.9)line(at(i,k-.15,.24),at(i,k-.15,h),m.pale);
      }else{
        for(let i=.6;i<a-.65;i+=.7){
          line(at(i,k-.15,h),at(i,k-.15,h-.26-(seed+i*3)%1),shadow);
        }
        line(at(1.8,k-.15,0),at(a-.15,k-.15,0),m.wall,2);
      }
      slab([at(.45,k-.15,0),at(1.55,k-.15,0),at(1.55,k-.15,2.1),at(.45,k-.15,2.1)],steel);
      line(at(.6,k-.15,1.75),at(1.4,k-.15,1.75),lit?m.glow:m.sky,2);
      if(!glazed)for(let j=0;j<4;j++)line(at(a-.15,.55,1.25+j*.23),at(a-.15,k-.5,1.25+j*.23),m.ink);
      if(sloping){
        slab([at(0,0,h+.65),at(a,0,h+.65),at(a,k,h),at(0,k,h)],terracotta);
        for(let i=0;i<a;i+=.5)line(at(i,0,h+.65),at(i,k,h),clay);
        line(at(0,k,h),at(a,k,h),wood,2);
        line(at(a,0,h+.65),at(a,k,h),wood,2);
      }else{
        box(0,0,a,k,h,.18,glazed?m.sky:m.plaster,m.glint,m.pale);
        line(at(.12,.12,h+.2),at(a-.12,.12,h+.2),m.glint);
        if(design===3){
          for(let i=.5;i<a-1;i+=1.5)box(i,.65,.86,1.4,h+.18,.54,m.pale,m.wall,steel);
        }else if(!blue&&!glazed)tank(a*.55,k*.5,h+.17);
      }
      if(w>a+1.8&&kind==='stairs'&&seed%4)mast(a+.85,1.25,4.6);
      if(d>k+1.7){
        box(.35,k+.12,1.35,.45,0,.14,m.pale);
        planter(a-.7,k+.55,0,seed);
      }
      if(kind==='stairs'&&d>k+3.6){
        bench(.6,d-1.85,Math.min(3,w-1.25),0);
        if(w>5.9)palm(w-1.5,d-1.7,2.25);
      }
      if(kind==='stairs'&&w>a+4){
        box(a+1.9,.5,2.1,2.2,0,.38,m.sill);
        tank(a+2.95,1.55,.38);
        line(at(a-.1,1.8,.8),at(a+2.5,1.8,.8),m.glint);
      }
    }
    function tiles(){
      // Four sloping planes, with the ridge parallel to the long side.
      const along=w>=d?at:(i,j,z)=>at(j,i,z);
      const a=Math.max(w,d),k=Math.min(w,d),end=k*.42;
      const h=Math.min(3,k*.27),top=along(end,k/2,h),far=along(a-end,k/2,h);
      const weathered=seed%3===0,face=weathered?wood:terracotta,edge=weathered?timber:clay;
      floor(0,0,w,d,0,shadow);
      slab([along(0,0),along(a,0),far,top],wood);
      slab([along(0,0),along(0,k),top],timber);
      slab([along(0,k),along(a,k),far,top],face);
      slab([along(a,0),along(a,k),far],weathered?m.ink:wood);
      const rows=Math.ceil(k/.9);
      for(let j=0;j<rows;j++){
        const f=j/rows,b=end*f,v=k*(1-f/2),z=h*f;
        line(along(b,v,z),along(a-b,v,z),j%2?'#50222661':shadow);
        line(along(a-b,k-v,z),along(a-b,v,z),shadow);
        for(let i=(j%2)*.7;i<a-2*b-.45;i+=1.35){
          line(along(b+i,v,z+.2),along(b+i+.44,v,z+.2),edge);
        }
      }
      for(const [x,z] of [[0,top],[a,far]]){
        line(along(x,0),z,timber);line(along(x,k),z,edge,2);
      }
      line(top,far,wood,3);line(top,far,edge);
      if(seed%5<2&&a>9&&k>5){
        const [u,v]=along(a*.6,k*.67,h*.66);
        pixels(u-2,v-6,4,6,m.sill);pixels(u-2,v-6,2,6,m.pale);
        pixels(u-3,v-8,6,2,steel);pixels(u-2,v-9,4,1,m.glint);
      }
    }
    function pergola(){
      const a=Math.min(w-.3,9),k=Math.min(d-.3,7.5),h=2.7;
      box(0,0,w,d,0,.2,wood,m.wall,m.ink);
      for(let i=.4;i<w;i+=.58)line(at(i,0,.2),at(i,d,.2),timber);
      floor(.3,.3,a,k,.21,shadow);
      for(const u of [.3,a])for(const v of [.3,k])line(at(u,v,.2),at(u,v,h),steel,2);
      bench(.7,.85,a-1.4,.22);
      box(a*.5-.6,k*.55,1.2,.8,.22,.56,timber,wood,steel);
      const p=at(a*.5,k*.55+.4,.78);
      pixels(p[0],p[1]-2,2,2,m.glint);
      for(const u of [.15,a+.15])line(at(u,.1,h),at(u,k+.25,h),wood,2);
      if(seed%3){
        // A weathered shade cloth, with the front corner pulled tight.
        const fabric=seed%2?m.glass:terracotta;
        const outer=seed%2?m.sky:clay;
        const mid=at(a*.5,k*.5,h-.34);
        slab([at(.2,.2,h),at(a,.25,h),mid,at(.25,k,h)],outer);
        slab([at(a,.25,h),mid,at(.25,k,h),at(a,k,h-.16)],fabric);
        line(at(.25,k,h),mid,m.pale);line(mid,at(a,.25,h),m.pale);
        for(let j=.7;j<k;j+=1.3)line(at(.14,j,h),at(a,j,h-.12),'#41393130');
      }else for(let j=.2;j<k;j+=.75)line(at(0,j,h),at(a+.3,j,h),timber,2);
      line(at(.1,k,h),at(a+.2,k,h),wood,2);
      line(at(a,.1,h),at(a,k,h),steel,2);
      for(let i=0;i<a;i+=.7){
        const [u,v]=at(i+.25,k,h);
        pixels(u,v,1,2,steel);
        if(lit)pixels(u-1,v+1,3,3,'#ffb54166');
        pixels(u,v+2,1,1,lit?'#ffda8b':m.glint);
      }
      for(let j=0;j<5;j++){
        const [u,v]=at(.35+j*.25,k,h+.15);
        pixels(u-1,v,3,3+(seed+j*3)%5,m.shade);pixels(u-2,v,3,2,m.leaf);
        if(j%2)pixels(u-2,v+2,1,2,bud);
      }
      planter(.7,k,.2,seed);
      planter(a-.55,k,.2,seed+1);
      if(w-a>2)for(let j=1;j<d-.7;j+=1.8)planter(w-.85,j,.2,seed+Math.round(j));
      if(d-k>2)bench(1,d-1.5,Math.min(3,w-2),.2);
    }
    function solar(){
      const a=Math.min(w-.7,9),k=Math.min(d-.6,9);
      const rows=Math.max(1,Math.floor(k/(seed%2?3.2:2.25))),run=k/rows;
      for(let i=0;i<rows;i++){
        const y=i*run+.15;
        const panel=(u,v)=>at(.15+u*a,y+v*(run-.38),1.34-v*.88);
        floor(.15,y,a+.5,run-.14,0,shadow);
        for(const x of [.12,.88])line(at(.15+x*a,y),panel(x,0),steel);
        slab([panel(0,0),panel(1,0),panel(1,1),panel(0,1)],lit?'#152238':seed%2?'#284b67':'#25334a');
        slab([panel(.2,0),panel(.55,0),panel(.38,1),panel(.04,1)],'#cfe9f227');
        for(let j=0;j<=3;j++)line(panel(0,j/3),panel(1,j/3),j===0?m.glint:m.glass);
        const cols=Math.ceil(a/1.15);
        for(let j=0;j<=cols;j++)line(panel(j/cols,0),panel(j/cols,1),m.sky);
        line(panel(0,1),panel(1,1),steel);
      }
    }
    function heater(){
      // Domestic evacuated tubes and a horizontal insulated header tank.
      const count=w>6.3&&seed%2?2:1;
      for(let i=0;i<count;i++){
        const a=(i+.5)*w/count-1.23,k=d*.32;
        floor(a,k,2.7,2,0,shadow);
        for(const j of [a+.2,a+2.28])line(at(j,k),at(j,k,1.58),steel);
        slab([at(a,k,1.42),at(a+2.45,k,1.42),at(a+2.45,k+1.76,.24),at(a,k+1.76,.24)],black);
        for(let j=.12;j<2.4;j+=.33)line(at(a+j,k,1.42),at(a+j,k+1.76,.24),m.glass);
        line(at(a,k,1.65),at(a+2.5,k,1.65),steel,5);
        line(at(a+.2,k,1.65),at(a+2.3,k,1.65),m.pale,4);
        line(at(a+.2,k,1.83),at(a+2.3,k,1.83),m.glint);
        line(at(a+.5,k,1.45),at(a+.5,k,.2),m.iron);
      }
      if(w>5&&d>5.25){
        line(at(w*.5,.5,.1),at(w*.5,d*.36,.1),m.pale);
        line(at(1.1,.5,.1),at(w*.5,.5,.1),m.pale);
        box(.25,.25,1.9,1.45,0,.38,m.sill);tank(1.2,1,.38);
        for(let i=1;i<w-1;i+=2)planter(i,d-.7,0,Math.floor(seed+i));
      }
    }
    function skylight(){
      const a=Math.min(w-.5,9),k=Math.min(d-.5,7);
      floor(.3,.4,a,k,0,shadow);
      box(.05,.05,a,k,0,.48,steel,m.wall,m.iron);
      const ridge=i=>at(.05+i,.05+k*.5,1.62);
      slab([at(.05,.05,.48),at(a,.05,.48),ridge(a),ridge(0)],m.glass);
      slab([ridge(0),ridge(a),at(a,k,.48),at(.05,k,.48)],lit?m.glow:m.sky);
      slab([at(a,.05,.48),ridge(a),at(a,k,.48)],m.iron);
      for(let i=0;i<a;i+=1.12){
        line(at(i,.05,.48),ridge(i),m.pale);
        line(ridge(i),at(i,k,.48),steel);
      }
      line(ridge(0),ridge(a),m.glint);
      line(at(.05,k,.48),at(a,k,.48),m.pale);
    }
    function ducts(){
      const a=Math.min(w-.45,8.6),k=Math.min(d-.45,7);
      floor(.3,.4,a,k,0,shadow);
      box(.22,.1,a-.4,1.48,0,1.64,m.pale,m.iron,m.wall);
      for(let z=.35;z<1.46;z+=.32)line(at(.45,1.58,z),at(a-.45,1.58,z),steel);
      for(let i=.5;i<a-.5;i+=1.4)line(at(i,.1,1.66),at(i,1.58,1.66),m.sill);
      for(const i of [.65,a-1.75]){
        box(i,1.58,1,k-2.4,.15,.83,m.sky,m.wall,m.glass);
        for(let j=2;j<k-.75;j+=1.2)line(at(i,j,.98),at(i+1,j,.98),m.glint);
      }
      box(.4,k-1.05,a-.8,.78,0,.84,m.pale,m.sill,m.wall);
      for(let i=.7;i<a-.8;i+=1.55)line(at(i,k-.28,.06),at(i,k-.28,.85),m.wall);
      if(a>5.6){
        box(a*.5-.85,1.82,1.7,1.65,0,1.25,m.sill,steel,m.wall);
        const [u,v]=at(a*.5,2.65,1.26);
        pixels(u-3,v-1,7,3,steel);pixels(u-2,v-2,5,5,black);
        pixels(u-2,v,5,1,m.iron);pixels(u,v,1,1,m.pale);
      }
    }
    function patio(){
      box(.24,.3,w-.58,d-.62,0,.18,m.pale,m.wall,m.iron);
      for(let i=1.15;i<w-.45;i+=1.14)line(at(i,.35,.18),at(i,d-.35,.18),shadow);
      const u=w*.5,v=d*.53;
      for(const k of [u-1.55,u+1.1])box(k,v-.36,.55,.7,.18,.54,wood,m.wall,m.iron);
      box(u-.8,v-.5,1.6,1,.18,.72,timber,wood,steel);
      line(at(u,v,.75),at(u,v,2.56),steel,2);
      const top=at(u,v,2.66);
      for(let j=0;j<8;j++){
        const rim=i=>at(u+1.94*Math.cos(i*Math.PI/4),v+1.94*Math.sin(i*Math.PI/4),2.1);
        slab([top,rim(j),rim(j+1)],j%2?m.glint:seed%3?terracotta:m.glass);
      }
      palm(w-1.45,1.45,2.32);
      for(let i=1;i<w-.8;i+=1.8)planter(i,d-1,.2,Math.floor(seed+i));
    }
    function plant(){
      // Banks of air handlers, paired circular fan grilles and a header duct.
      const cols=Math.min(3,Math.floor(w/3)),rows=Math.min(2,Math.floor(d/3));
      box(.2,.18,w-.4,.55,.18,.5,m.pale,m.iron,m.wall);
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const a=(i+.5)*w/cols,k=(j+.5)*d/rows;
        box(a-.28,Math.max(.25,k-d/rows),.56,d/rows-.35,.2,.42,m.sky);
        floor(a-1.2,k-1,2.7,2.4,0,shadow);
        box(a-1.2,k-1,2.4,2,0,1.4,m.pale,m.sill,m.wall);
        for(let z=.35;z<1.3;z+=.32)line(at(a-.94,k+1,z),at(a+.98,k+1,z),steel);
        for(const u of [-.54,.54]){
          const [p,q]=at(a+u,k,1.4);
          pixels(p-2,q-1,5,3,steel);pixels(p-1,q-2,3,5,black);
          pixels(p-1,q,3,1,m.iron);pixels(p,q,1,1,m.pale);
        }
        line(at(a-1.2,k-1,1.42),at(a+1.2,k-1,1.42),m.glint);
      }
    }
    function laundry(){
      const fabrics=[m.glint,bud,m.sky,clay,m.pale];
      const a=Math.min(w-.8,7),k=d*.36;
      for(const u of [.4,a+.4])line(at(u,k),at(u,k,2),steel);
      line(at(.4,k,1.85),at(a+.4,k,1.85),steel);
      for(let i=.55;i<a-.2;i+=.85){
        const [u,v]=at(i,k,1.8),n=Math.floor(i*3+seed)%5;
        pixels(u,v,3,n%2?7:5,fabrics[n]);
        pixels(u+1,v,1,4,shadow);pixels(u,v-1,1,2,timber);
      }
      for(let i=.8;i<w-.55;i+=1.65)planter(i,d-.8,0,Math.floor(seed+i));
    }
    function garden(){
      if(seed%3&&Math.min(w,d)>5){
        floor(.2,.2,w-.4,d-.4,0,leaf);
        floor(.9,.9,w-1.8,d-1.8,0,m.leaf);
        for(let i=1;i<w-1;i+=1.1)floor(i,d*.59,.72,.6,0,i%3<1?m.pale:m.sill);
        for(let i=2;i<w-1.65;i+=.56)box(i,.45,.55,.64,0,.35+i%1*.16,m.lime,leaf,m.shade);
        const width=Math.min(w-3,4);
        bench(1.25,d*.45,width,0);
        palm(1.45,1.5,2.1);palm(w-1.5,1.5,2.7);
        for(let j=1;j<w-.5;j+=1.7)planter(j,d-.9,0,Math.floor(j+seed));
        for(let j=2;j<d-1.5;j+=1.5){
          box(w-.92,j,.55,.6,0,.48,lit?m.glow:m.glint,m.iron,m.ink);
        }
      }else{
        const rows=Math.min(4,Math.floor(d/2.25));
        for(let i=0;i<rows;i++){
          const a=(i+.5)*d/rows;
          if(i===1){bench(.5,a,Math.min(4,w-1),0);continue;}
          box(.3,a-.5,w-.6,.85,0,.45,wood,terracotta,m.iron);
          for(let j=1;j<w-.5;j+=1.52)planter(j,a,.46,Math.floor(i+j+seed));
        }
      }
    }
    function tanks(){
      const count=Math.min(2+seed%3,Math.max(1,Math.floor(w/2.4)));
      const k=d*.45,lift=seed%4===0&&d>5?.95:.32;
      const a=Math.min(count*2.45,w-.42),l=(w-a)*.5;
      floor(l-.16,k-1.15,a+.3,2.42,0,shadow);
      if(lift>.5)for(const u of [l+.18,l+a-.58]){
        for(const j of [k-1,k+.6])box(u,j,.4,.4,0,lift,m.iron,m.sill,m.wall);
      }
      box(l,k-1,a,2,lift>.5?lift-.28:0,.28,m.sill,m.wall,m.iron);
      for(let i=0;i<count;i++)tank(l+(i+.5)*a/count,k,lift);
      for(const i of [l+.35,l+a-.42])line(at(i,k+1.18,.1),at(i,k+1.18,lift+.22),m.pale);
      line(at(l+.35,k+1.18,lift+.22),at(l+a-.42,k+1.18,lift+.22),m.glint);
      if(w>a+3.1)box(.35,k-.65,.85,1.2,0,1.35,m.pale,m.iron,m.wall);
      if(d>5)for(let i=1;i<w-.8;i+=1.62)planter(i,d-.9,0,Math.floor(seed+i));
    }
    function formwork(){
      for(const a of [.65,w-.65])for(const k of [.65,d-.65]){
        const h=(seed%5+3)*.33;
        box(a-.35,k-.35,.7,.7,0,h,m.sill,wood,m.wall);
        for(const i of [-.24,.24])line(at(a+i,k,h),at(a+i,k,h+1.1),steel);
        for(let j=.24;j<h;j+=.45)line(at(a-.35,k+.35,j),at(a+.35,k+.35,j),timber);
      }
      if(w>4.5&&d>4.5){
        for(let j=0;j<4;j++)box(1.15,1.4+j*.38,w-2.3,.33,0,.45,timber,wood,m.wall);
        if(seed%2)box(w*.34,1.28,w*.29,1.72,.42,.14,m.glass,m.sky,steel);
      }
    }
    function hoarding(blue){
      stairs(blue);
      const a=blue?w*.16:.1,k=d-.45,stop=w-a;
      const edge=u=>k-(blue?0:1.92*(u-a)/(stop-a));
      const color=blue?(lit?'#214378':'#134ca6'):'#86291f';
      if(blue)for(const i of [.25,w-2.55]){
        for(const p of [i,i+2.3])line(at(p,k),at(p,k,2.2),color,2);
        line(at(i,k,2.2),at(i+2.3,k,2.2),color,3);
      }
      mast(w-1.25,d*.28,5.2);
      if(blue){
        mast(2,d*.52,4.2);
        for(let i=0;i<3;i++)planter(3.5+i*1.75,4.5,0,i+1);
      }
      for(let j=0;j<4;j++){
        const u=a+j*(stop-a)/3,v=edge(u);
        line(at(u,v),at(u,v,3.1),steel);
        line(at(u,v-1),at(u,v,2.4),m.iron);
      }
      const [x,y]=at(a,k,3.1),[r,b]=at(stop,edge(stop),3.1),width=r-x;
      if(width<6)return;
      g.save();g.transform(1,(b-y)/width,0,1,x,y);
      pixels(0,0,Math.round(width),blue?12:15,color);
      pixels(1,1,Math.round(width)-2,blue?10:13,blue?m.glint:'#4b2522');
      pixels(0,0,Math.round(width),1,blue?m.sky:clay);
      g.textAlign='center';g.textBaseline='middle';g.font='bold '+(blue?9:7)+'px Arial, sans-serif';
      g.fillStyle=blue?(lit?'#61d68b':'#167845'):lit?'#ffe393':'#ffa338';
      if(blue)g.fillText('techlead',width/2,6.5,width-2);
      else{
        g.fillText('WAY DOWN',width/2,5,width-2);
        g.fillText('SOUTH',width/2,11,width-2);
      }
      g.restore();
    }
    // Water marks, repairs and joints on the exposed slab.
    if(kind!=='tiles')for(let i=0;i<Math.min(32,w*d*.26);i++){
      const n=shuffle(seed+i*8377),a=.12+(n%100)*.01*(w-1.55),k=.12+(n>>>12)%100*.01*(d-.6);
      floor(a,k,.32+n%8*.14,.18+n%4*.09,0,n%3?'#362f2922':'#ffe4a529');
    }
    switch(kind){
      case 'sai':hoarding(false);break;
      case 'tech':hoarding(true);break;
      case 'stairs':stairs();break;
      case 'tiles':tiles();break;
      case 'pergola':pergola();break;
      case 'plant':plant();break;
      case 'ducts':ducts();break;
      case 'patio':patio();break;
      case 'heater':heater();break;
      case 'skylight':skylight();break;
      case 'laundry':laundry();break;
      case 'garden':garden();break;
      case 'solar':solar();break;
      case 'tanks':tanks();break;
      case 'formwork':formwork();break;
    }
  }
  return true;
}
