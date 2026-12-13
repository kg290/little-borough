import {assetURL} from './asset-url.js';
import {pix,poly,line,noise} from './district-props.js';
import {drawPerson} from './actors.js';
import {weatherWetness} from './weather.js';

// Draw in artwork pixels, then composite a single layer into the observer's viewport.
const backdrop=typeof Image==='undefined'?null:new Image();
if(backdrop){
  backdrop.fetchPriority='low';
  backdrop.src=assetURL('./art/under-city.webp',import.meta.url);
}
const wave=t=>.5+Math.sin(t)*.5;
const mod=(v,m)=>v-m*Math.floor(v/m);
function bloom(g,x,y,r,color,strength){
  const glow=g.createRadialGradient(x,y,0,x,y,r);
  glow.addColorStop(0,color);glow.addColorStop(1,'#f9973400');
  g.save();g.globalCompositeOperation='screen';g.globalAlpha*=strength;
  g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
}
function disc(g,x,y,r,color){
  for(let i=-r;i<=r;i++){
    const w=Math.floor(Math.sqrt(r*r-i*i));
    pix(g,x-w,y+i,2*w+1,1,color);
  }
}

const lines=[
  ['#183941','#176262','#459486','#f6c36b'],
  ['#4f272d','#9b3f30','#dc7750','#ffd975'],
  ['#263246','#365879','#6d8fa0','#f2ba52'],
];
const carriages=new Map();
// These 3 carriages share a coupling point at y=77 and the rail at y=86.
function carriage(route,part){
  const key=route*3+part;
  if(carriages.has(key))return carriages.get(key);
  const image=document.createElement('canvas');
  image.width=216;image.height=87;
  const c=image.getContext('2d');
  const [shade,paint,trim,pin]=lines[route];
  const dark='#111926',steel='#4c5052';
  const rect=(x,y,w,h,color)=>pix(c,x,y,w,h,color);

  // Axle boxes, suspension and the couplers between cars.
  rect(0,74,216,5,dark);rect(0,74,216,1,steel);
  rect(16,70,184,12,dark);rect(64,78,86,6,'#2b3037');
  for(let i=66;i<=146;i+=6)rect(i,80,4,2,steel);
  for(const x of [24,50,165,191]){
    disc(c,x,78,8,dark);disc(c,x,78,6,'#535559');disc(c,x,78,4,'#2e343c');
    rect(x-1,76,3,3,'#888474');rect(x-6,73,12,3,'#31343a');
  }
  for(const x of [25,166]){
    rect(x,74,24,5,'#343a41');rect(x+1,78,23,1,'#776d61');
    for(let j=0;j<3;j++)rect(x+4,75+j*2,15,1,'#1b2531');
  }
  // A stepped, rolled roof and two rain-stained ventilation cowls.
  const profile=[[12,7],[202,7],[208,11],[212,21],[212,66],[207,74],[7,74],[4,70],[4,18]];
  poly(c,profile,dark);
  rect(9,11,197,7,'#807968');rect(14,8,187,5,'#b2a581');
  rect(13,10,189,1,'#d1bb90');rect(9,14,197,2,'#564f4b');
  for(const x of [37,135]){
    rect(x,4,44,8,'#41434b');rect(x+2,2,40,3,'#7b776d');
    rect(x+4,2,35,1,'#c2aa81');rect(x,5,44,1,'#938975');
    for(let i=0;i<9;i++)rect(x+5+i*4,7,2,4,'#242d37');
  }
  rect(5,17,205,54,shade);rect(6,18,202,33,'#e7c794');
  rect(6,19,202,3,'#f1d9a8');rect(6,23,202,2,'#956645');
  rect(6,50,202,16,paint);rect(6,66,202,3,shade);
  rect(6,51,202,2,pin);rect(6,54,202,1,shade);rect(6,64,202,2,trim);
  rect(5,17,204,1,'#fbe0a4');
  for(const x of [26,63,139,176]){
    rect(x-9,56,20,6,shade);
    rect(x-8,56,18,5,paint);
    rect(x-8,55,18,1,trim);
  }
  for(let i=0;i<62;i++){
    const x=7+Math.floor(noise(i,2)*195);
    rect(x,55+noise(i,9)*7,1+noise(i,3)*4,1,'#241d292d');
  }
  for(const x of [6,88,186,206]){
    rect(x,21,2,46,'#442e353d');rect(x+2,21,1,46,'#fff3c11a');
    for(const y of [23,50,59,64])rect(x+1,y,1,1,'#fff2bc8c');
  }
  // Backlit seats, grab rails and separate silhouettes in each window.
  for(const [i,x] of [13,37,61,129,153,177].entries()){
    const n=part*9+i;
    rect(x,26,21,21,'#493e3e');rect(x-1,28,23,17,shade);
    rect(x+1,28,19,17,'#f0ad5c');rect(x+2,31,18,6,'#ffe3a0');
    rect(x+2,30,17,1,'#fffad0');rect(x+3,28,1,17,'#b99658');
    rect(x+1,42,19,3,'#a3583b');rect(x-1,47,22,1,'#f7e4ae');
    if(noise(n,route)>.17){
      const a=x+7+Math.floor(noise(n,1)*9),b=34+Math.floor(noise(n,2)*5);
      const coat=['#495752','#8a4938','#453c42','#735245'][n%4];
      disc(c,a,b,3,'#5a392f');rect(a-2,b+2,4,4,coat);
      rect(a-4,b+4,8,45-b-4,coat);rect(a-3,b+3,6,2,coat);
      rect(a-2,b-3,4,1,'#dd8851');
    }
    line(c,[x+1,37],[x+7,29],'#ffefc686');
    line(c,[x+1,40],[x+9,29],'#ffefc64b');
  }
  rect(86,20,38,50,'#2a3035');rect(87,20,36,2,'#977053');
  for(const x of [88,106]){
    rect(x,23,16,45,paint);rect(x+1,24,14,40,trim);
    rect(x+2,25,12,24,dark);rect(x+3,27,10,20,'#ffcf77');
    rect(x+3,30,10,5,'#fff4ac');rect(x+3,43,10,4,'#b97346');
    rect(x,51,16,2,pin);rect(x+2,55,12,8,paint);rect(x+1,66,14,1,shade);
  }
  rect(87,70,36,2,'#b9a888');rect(90,73,30,2,'#675e52');
  if(part===2){
    rect(184,26,26,21,shade);
    poly(c,[[187,28],[209,28],[209,44],[187,44]],'#849893');
    line(c,[190,40],[198,29],'#c1cbc0');line(c,[193,42],[201,30],'#c1cbc0');
    disc(c,192,37,4,dark);rect(188,40,9,5,dark);
    rect(196,41,12,4,'#162933');rect(202,41,3,1,pin);
    rect(207,52,6,10,dark);rect(209,54,4,6,'#fff8b1');rect(193,66,17,4,'#212c37');
    rect(207,71,8,4,steel);
  }else if(part===0){
    rect(3,51,5,11,dark);rect(3,53,3,6,'#ff4932');
  }
  carriages.set(key,image);return image;
}

const width=1672,height=941;
function services(g,t,flow,wet){
  // Fan blades rotate inside a fixed brass guard. Stay clear of the painted frame.
  g.save();g.translate(1185,292);
  disc(g,0,0,54,'#1c171b');
  for(let k=-48;k<53;k+=8){
    const span=Math.sqrt(54*54-k*k);
    pix(g,-span,k,span*2,2,'#543c34');
  }
  for(let j=0;j<5;j++){
    const angle=t*(1.6+flow*.7)+j*(Math.PI*2/5);
    const p=(r,s=0)=>[Math.cos(angle)*r-Math.sin(angle)*s,Math.sin(angle)*r+Math.cos(angle)*s];
    poly(g,[p(7,-2),p(42,-21),p(52,-6),p(46,7),p(8,4)],'#926c4e');
    poly(g,[p(7,-2),p(42,-21),p(52,-6),p(12,1)],'#bd9268');
    line(g,p(9,-3),p(43,-20),'#ffda9b');
  }
  for(const [r,col] of [[15,'#402d2b'],[13,'#bd925c'],[9,'#635142'],[4,'#f5ce78']])disc(g,0,0,r,col);
  g.restore();

  // The boiler pressure follows the active water service. The gauges are small at fit zoom.
  const angle=-.72+.42*Math.sin(t*2)*flow;
  for(const [x,y,r] of [[977,276,18],[1465,326,12]]){
    const tip=[x+r*Math.cos(angle),y+r*Math.sin(angle)];
    for(const dy of [0,1])line(g,[x,y+dy],tip,'#8f2316');
    pix(g,x-2,y-2,5,5,'#3a2626');
  }
  for(const [i,x] of [522,562,602,635].entries()){
    const lit=wave(t*1.4+i*3)> .24;
    pix(g,x-3,338,7,5,lit?'#bcf292':'#623f28');
    if(lit)bloom(g,x,341,13,'#80e67f',.6);
  }

  // Free fall before the water hits the channel, then a ribbon of ripples and foam.
  for(let i=0;i<46;i++){
    const f=mod(t*(1.6+flow)+noise(i,4),1);
    const x=874+noise(i,7)*47+11*f+3*Math.sin(f*5+i);
    pix(g,x,441+f*f*74,2+noise(i,5)*3,2+f*12,i%3?'#e5ffffce':'#177873da');
  }
  for(let i=0;i<(wet?38:23);i++){
    const f=mod(t*1.85+noise(i,23),1);
    pix(g,912+(noise(i,18)-.5)*(29+f*127),521-f*(1-f)*(20+noise(i,26)*66),3,4,'#edffffcf');
  }
  for(let i=0;i<70;i++){
    const seed=noise(i,12),x=741+mod(t*(21+40*seed)+noise(i,3)*931,931);
    const y=517+seed*18+Math.sin(t*4+i)*2;
    pix(g,x,y,4+noise(i,14)*15,2,i%3===0?'#044c5ead':'#a5ffffbb');
  }
  // A little pressure bleeds off at the valve by the service ladder.
  for(let i=0;i<17;i++){
    const f=mod(t*.62+noise(i,10),1);
    const x=405+Math.sin(f*7+i)*f*12-f*38,y=319-77*f;
    pix(g,x,y,5+f*15,4+f*14,'#ffe5cd21');
  }
}
function lighting(g,t){
  for(const [i,[x,y]] of [
    [205,269],[547,270],[876,263],[1513,271],[181,669],[529,669],[857,668],[1191,670],[1536,669]
  ].entries()){
    bloom(g,x,y,88,'#ffba48',.11+.14*wave(t*2+i)+.05*wave(t*5+i));
    for(let j=0;j<4;j++){
      const f=mod(t*.28+noise(j,i),1);
      const a=x-41+noise(i,j)*82+8*Math.sin(t+j);
      pix(g,a,y+62-f*75,2,3,'#ffdf9c7c');
    }
  }
}
function metro(g,t,l,r,route,offset,still){
  const scale=2.38,length=648*scale,span=r-l;
  const distance=span+length+span*.23;
  const progress=still ? .5 : mod(.5+(t*368+offset)/distance,1);
  const nose=l+distance*progress-span*.115;
  for(const x of [1028,352,1352]){
    const signal=nose>x&&nose<x+225+length;
    pix(g,x-10,737,21,59,'#1b2329');
    pix(g,x-12,742,25,49,'#273335');
    for(const [y,active,col] of [[753,signal,'#fa352e'],[777,!signal,'#a4f575']]){
      disc(g,x,y,9,'#101b1c');disc(g,x,y,6,active?col:'#492d23');
      if(active)bloom(g,x,y,32,col,.8);
    }
  }
  if(nose<l-330||nose-length>r+32)return;
  const y=884-scale*86;
  g.save();g.translate(Math.round(nose),Math.round(y));g.scale(scale,scale);
  pix(g,-647,84,647,5,'#110e1daa');
  g.save();g.globalCompositeOperation='screen';
  const beam=g.createLinearGradient(-5,0,112,30);
  beam.addColorStop(0,'#fff5a9aa');beam.addColorStop(1,'#ffc26700');
  poly(g,[[-5,54],[111,25],[120,90],[-5,60]],beam);g.restore();
  g.imageSmoothingEnabled=false;
  for(let part=0;part<3;part++){
    const x=(part-3)*216;
    if(part){
      pix(g,x-5,19,10,53,'#171b25');
      for(let i=-4;i<4;i+=2)pix(g,x+i,22,1,46,'#403946');
    }
    g.drawImage(carriage(route,part),x,0);
    // Warm reflections travel along the train body as it passes the tunnel lamps.
    for(const lamp of [181,529,857,1191,1536]){
      const local=(lamp-nose)/scale-x;
      if(local>0&&local<216)bloom(g,x+local,15,31,'#ffeac0',.24);
    }
  }
  bloom(g,-4,57,31,'#fff4bb',.98);bloom(g,-643,57,19,'#fa4c28',.64);
  g.restore();
}

function plaque(g,building,route){
  const [shade,paint,,brass]=lines[route];
  for(const [w,h,col] of [[133,28,'#160e10'],[130,25,brass],[128,23,shade],[124,19,paint]]){
    pix(g,856-w,764-h,w*2,h*2,col);
  }
  for(const x of [736,976])disc(g,x,764,3,brass);
  g.font='bold 22px monospace';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#fff3c3';g.fillText(building.name.toUpperCase(),856,766,224);
}

function windows(g,building){
  const garden=building.type===2||['florist','greenhouse','exchange'].includes(building.id);
  const home=building.type===1||['home','alder'].includes(building.id);
  if(building.id==='bakery'||building.id==='cafe')return;
  for(const [i,x] of [749,841,933].entries()){
    pix(g,x-7,0,73,27,home?'#764338':'#202937');
    if(home){
      for(const u of [0,7,46,53])pix(g,x+u,0,5,27,'#ca8054');
      pix(g,x+27,3,3,20,'#432726');pix(g,x+19,22,19,4,'#291f22');
      poly(g,[[x+21,1],[x+36,1],[x+43,14],[x+14,14]],'#ffc767');
      pix(g,x+16,12,25,2,'#ffeca4');
    }else if(garden){
      for(const u of [11,29,46]){
        const h=10+noise(i,u)*10;
        pix(g,x+u-5,18,11,9,'#b25436');
        pix(g,x+u-6,17,13,3,'#e4824a');
        pix(g,x+u-1,21-h,2,h-4,'#9bba4a');
        disc(g,x+u-5,14,4,'#426936');disc(g,x+u+4,11,4,'#87a540');
        disc(g,x+u,21-h,4,['#f3b3c8','#ffb734','#ed693e'][i]);
      }
    }else{
      for(let j=0;j<7;j++){
        const h=11+Math.floor(noise(j+13*i,Math.round(building.x))*16);
        const u=x+2+j*8;
        pix(g,u,27-h,6,h,['#af723f','#58827b','#a54934','#c19e69'][(i+j)%4]);
        pix(g,u,29-h,6,2,'#dfbf78');pix(g,u+1,22,4,1,'#f9e5ab');
      }
    }
    line(g,[x+6,21],[x+21,0],'#ffe7b742');
    line(g,[x+10,21],[x+25,0],'#ffe7b742');
  }
}

function surface(g,t,route,wet,night,l,r,still){
  if(night){
    g.fillStyle='#0d184877';g.fillRect(l,0,r-l,149);
    bloom(g,871,2,114,'#ffb23b',.84);
  }
  for(let j=0;j<2;j++){
    const dir=j?-1:1;
    const x=l-55+mod((r-l+110)*(.68-j*.34)+t*dir*(96+j*13),r-l+110);
    g.save();g.translate(Math.round(x),j?113:99);g.scale(2,2);
    drawPerson(g,[0,0],{kind:j?'gardener':'student',fx:dir,fy:-dir,variant:(route+j)%6,
      umbrella:wet,step:t*7+j,moving:!still,dog:!j&&!wet});
    g.restore();
  }
  if(wet){
    for(let i=0;i<Math.ceil((r-l)/11);i++){
      const y=mod(t*(237+noise(i,0)*155)+noise(i,9)*140,140);
      const x=l+mod(noise(i,4)*(r-l)-y*.12,r-l);
      line(g,[x,y],[x-2,y+8],'#d8ebebaf');
    }
  }
}

// Retain a readable, continuous cross-section on a slow connection before the artwork decodes.
function foundation(g,start,end){
  const span=end-start;
  for(const [top,bottom,color] of [[0,145,'#9d8d73'],[149,552,'#65432e'],[591,867,'#223237']]){
    pix(g,start,top,span,bottom-top,color);
    for(let y=top;y<bottom;y+=27){
      pix(g,start,y,span,3,'#17172862');
      for(let x=start+y%54;x<end;x+=67)pix(g,x,y,2,27,'#17172755');
    }
  }
  for(const y of [263,344,424]){
    pix(g,start,y,span,38,'#271917');pix(g,start,y+3,span,27,'#935739');
    pix(g,start,y+10,span,5,'#d39456');
  }
  for(const y of [855,883]){
    pix(g,start,y,span,12,'#121524');pix(g,start,y,span,4,'#c2b5a3');
  }
}

export function drawUnderground(ctx,building,state,bounds){
  const {x,y,width:w,height:h}=bounds;
  if(w<=0||h<=0)return;
  const route=building.x<0?0:building.x<32?1:2;
  const offset=building.x*21+building.y*13;
  const flow=.6+noise(Math.round(building.w*100),Math.round(building.d*100))*.8;
  const still=state.reduced,t=still?0:(state.t||0);
  const wet=state.rain>0||weatherWetness(state.clockTime??state.time,state.weather)>.1;
  const night=state.time>=18.5||state.time<6;
  const sy=h/height,sx=Math.max(sy,Math.min(w/width,sy*1.15));
  const span=w/sx;
  const start=span<width?Math.min(873-span/2,width-span):(width-span)/2,end=start+span;
  ctx.save();ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,8);else ctx.rect(x,y,w,h);
  ctx.clip();
  ctx.translate(x-sx*start,y);ctx.scale(sx,sy);
  ctx.fillStyle='#291d1f';ctx.fillRect(start,0,span,height);
  if(backdrop?.naturalWidth){
    // Repeat only outside the central vault on wide screens, keeping the tunnel continuous.
    for(let n=Math.floor(start/width);n<=Math.floor((end-.01)/width);n++){
      ctx.save();ctx.translate(n*width,0);
      if(n%2!==0){ctx.translate(width,0);ctx.scale(-1,1);}
      ctx.imageSmoothingEnabled=true;ctx.drawImage(backdrop,0,0,width,height);
      const visible=n===0 ? width : (span-width)/2;
      if(visible>145)lighting(ctx,t);
      if(visible>350){
        windows(ctx,building);
        services(ctx,t,flow,wet);
      }
      ctx.restore();
    }
  }else foundation(ctx,start,end);
  surface(ctx,t,route,wet,night,start,end,still);
  plaque(ctx,building,route);
  metro(ctx,t,start,end,route,offset,still);
  ctx.restore();
}
