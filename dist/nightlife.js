import {font} from './trade-art.js';

// The map, neighborhood lights and events share the same district boundaries.
export const districts=[
  {name:'Market Row',x:-15,y:11.3},{name:'Civic Terrace',x:6.5,y:-8.3},
  {name:'Glasshouse Gardens',x:39,y:7.6},{name:'Station Yard',x:6.5,y:28.5},
  {name:'Canal Wharf',x:39,y:33.5},{name:'Central Avenue',x:66.4,y:9.4},
  {name:'Westbank',x:-35.6,y:10.45},
  {name:'Orchard Green',x:-60,y:10.45,to:'green-bandstand'},
  {name:'Harbor Point',x:98,y:10.45,to:'point-light'}
];
export function nearestDistrict(x,y){
  let name='Bramble Court',best=(x-12)**2+(y-9)**2;
  for(const d of districts){
    const distance=(x-d.x)**2+(y-d.y)**2;
    if(distance<best){best=distance;name=d.name;}
  }
  return name;
}

const localHour=state=>state.clockTime??state.time;
const grid=['Central Avenue','Bramble Court',...districts.map(d=>d.name).filter(n=>n!=='Central Avenue')];
export function blackoutDistrict(state){
  const mode=state.blackout??'auto';
  if(mode!=='auto')return grid.includes(mode)?mode:null;
  const hour=localHour(state);
  return hour>=2&&hour<3?grid[((state.day||1)-1)%grid.length]:null;
}
export function powerOut(x,y,state){
  const area=blackoutDistrict(state);
  return !!area&&area===nearestDistrict(x,y);
}

const hours={
  workshop:[8,18],bakery:[6,19],florist:[8,20],clockmaker:[9,18],
  cafe:[7,23],chandlery:[6,18],cinema:[12,1],exchange:[7,21]
};
const label=h=>(h%12||12)+(h<12?' AM':' PM');
export function shopStatus(id,state){
  if(!Object.hasOwn(hours,id))return null;
  const [start,end]=hours[id],hour=localHour(state);
  const open=start<end?hour>=start&&hour<end:hour>=start||hour<end;
  return {open,opensAt:start,hours:label(start)+'–'+label(end)};
}

// Tube and trim colours also feed the ripples on the pavement.
export const neon={
  alder:['#26f9e7','#ff4589'],gazette:['#ff559c','#58ddff'],cinema:['#ff286d','#ffd459'],
  station:['#43ccff','#ffba40'],cafe:['#ff567a','#49ffdc'],chandlery:['#5ccfff','#ffe364'],
  workshop:['#4cf9cd','#ffaa38'],bakery:['#ff9646','#ff5287'],florist:['#ff59bc','#4afad5'],
  clockmaker:['#e994ff','#63dfff'],exchange:['#38e9bf','#ff9555']
};
export const boardWords=['MARKET','GARDEN','WHARF','RAIL','POST','TIDES','HERBS','DAILY','LYRIC','GAZETTE','ALDER','PLAZA','ORCHARD'];
const boardColors=[neon.florist,neon.alder,neon.chandlery,neon.station,neon.gazette,neon.station,
  neon.exchange,neon.clockmaker,neon.cinema,neon.gazette,neon.alder,neon.bakery,neon.bakery];
const boards=new WeakMap();
export function signs(street){
  if(!boards.has(street))boards.set(street,(street.props||[]).filter(o=>o.kind==='board'&&boardWords[o.v]).map(o=>({
    ...o,text:boardWords[o.v],colors:boardColors[o.v],shop:o.v===8?'cinema':null
  })));
  return boards.get(street);
}
const shows={
  spring:{name:'Blossom Walk',where:'Glasshouse Gardens',colors:['#ff77b7','#ffdaa2','#9af2d8']},
  summer:{name:'Midsummer Lights',where:'Central Avenue',colors:['#ff6166','#ffcc40','#37eeeb']},
  autumn:{name:'Orchard Harvest',where:'Orchard Green',colors:['#ff8222','#ffe26b','#e63f69']},
  winter:{name:'Snowlight Market',where:'Market Row',colors:['#6aecff','#ffeaa2','#ad9aff']}
};
const showFor=state=>shows[state.season]||shows.summer;
export function festivalInfo(state){
  const {name,where}=showFor(state),hour=localHour(state),forced=state.festival==='on';
  const active=forced||(state.festival!=='off'&&hour>=18&&hour<23);
  return {name,where,when:'6–11 PM · Fireworks 8–10 PM',active,fireworks:forced||(active&&hour>=20&&hour<22)};
}

// Reusable, sharply centred kernels for the pool on the ground and the
// much smaller streak of light around a glazed lantern.
const halos=new Map();
export function halo(ctx,x,y,rx,ry,amount,col='#ffb741'){
  let tile=halos.get(col);
  if(!tile){
    tile=document.createElement('canvas');tile.width=tile.height=96;
    const g=tile.getContext('2d'),gradient=g.createRadialGradient(48,48,0,48,48,48);
    gradient.addColorStop(0,col);gradient.addColorStop(.27,col+'ac');
    gradient.addColorStop(.57,col+'43');gradient.addColorStop(1,col+'00');
    g.fillStyle=gradient;g.fillRect(0,0,96,96);halos.set(col,tile);
  }
  const opacity=ctx.globalAlpha;
  ctx.globalAlpha=opacity*amount;ctx.drawImage(tile,x-rx,y-ry,2*rx,2*ry);
  ctx.globalAlpha=opacity;
}

// Lettering is the same three-pixel face used inside the shops.
export function plaque(g,x,y,word,colors,brightness){
  const [tube,trim]=colors,w=word.length*4+5,a=x-(w>>1);
  g.save();
  g.fillStyle='#252339';g.fillRect(a,y-4,w,9);
  g.fillStyle='#44405c';g.fillRect(a+1,y-5,w-2,1);g.fillRect(a+1,y+5,w-2,1);
  g.fillStyle=tube;g.fillRect(a+2,y-5,w-4,1);g.fillRect(a+2,y+5,w-4,1);
  for(const u of [a,a+w-1]){
    g.fillStyle=tube;g.fillRect(u,y-3,1,7);
    g.fillStyle=trim;g.fillRect(u,y-1,1,3);
  }
  g.fillStyle=brightness>.2?'#fff9d6':trim;
  for(let i=0;i<word.length;i++)for(let j=0;j<15;j++){
    if(font[word[i]][j]==='1')g.fillRect(a+3+i*4+j%3,y-2+Math.floor(j/3),1,1);
  }
  if(brightness>0){
    g.globalCompositeOperation='lighter';g.globalAlpha*=brightness;
    halo(g,x,y,w*.95,16,.37,tube);
    halo(g,x,y,w*.74,6,.3,tube);
    halo(g,a,y,6,8,.56,trim);
  }
  g.restore();
}

export function nightlifeLayers(point,state,street){
  const layers=[];
  const dark=Math.min(1,state.time<12?(7-state.time)/2:(state.time-17.5)/2);
  if(dark>.01)for(const sign of signs(street)){
    const {x,y,text,colors,sort,shop}=sign;
    if(powerOut(x,y,state)||shop&&!shopStatus(shop,state).open)continue;
    layers.push({depth:x+y+sort+.001,draw(g,p=point){
      const [u,v]=p(x,y,26);
      if(point&&(u< -46||u>g.canvas.width+46||v< -20||v>g.canvas.height+20))return;
      g.globalAlpha*=dark;
      plaque(g,Math.round(u),Math.round(v),text,colors,dark);
    }});
  }
  // Suspend strings from actual pairs of lamp posts, including the new west end.
  const {active,where}=festivalInfo(state);
  if(!active)return layers;
  const lamps=street.lights.filter(l=>l.height===35&&l.y>6&&l.y<14&&nearestDistrict(l.x,l.y)===where).sort((a,b)=>a.x-b.x);
  for(const a of lamps){
    const b=lamps.find(l=>l.x>a.x&&l.x-a.x<=21&&Math.abs(a.y-l.y)<1);
    if(!b)continue;
    layers.push({depth:(a.x+a.y+b.x+b.y)*.5+.01,draw(g,p=point){
      const start=p(a.x,a.y,54),end=p(b.x,b.y,54);
      if(point&&(end[0]<-10||start[0]>g.canvas.width+10||end[1]<-28||start[1]>g.canvas.height+12))return;
      const boards=signs(street).filter(o=>o.x>a.x-1&&o.x<b.x+1&&Math.abs(o.y-a.y)<2).map(o=>p(o.x,o.y,26));
      garland(g,start,end,state,powerOut(a.x,a.y,state),boards);
    }});
  }
  return layers;
}

function garland(g,start,end,state,off,boards){
  const [x,y]=start,w=end[0]-x,h=end[1]-y;
  const {colors}=showFor(state),t=state.reduced?0:state.t||0;
  const count=Math.max(4,Math.round(w/14)),sag=Math.min(10,w*.04);
  const cord=k=>Math.round(y+h*k+4*sag*k*(1-k));
  for(const [a,b] of [start,end]){
    const u=Math.round(a),v=Math.round(b);
    g.fillStyle='#3f3f47';g.fillRect(u-1,v,2,20);
    g.fillStyle='#bd9069';g.fillRect(u,v,1,20);g.fillRect(u-2,v-2,4,3);
  }
  g.fillStyle='#373047';
  for(let i=0;i<=w;i++)g.fillRect(Math.round(x+i),cord(i/w),1,1);
  for(let i=1;i<count;i++){
    const k=i/count,u=Math.round(x+w*k),v=cord(k),col=colors[i%3];
    if(boards.some(([x,y])=>Math.abs(u-x)<20&&Math.abs(v+5-y)<12))continue;
    const sway=Math.round(Math.sin(t*1.3+i*.6));
    g.fillStyle='#4f384a';g.fillRect(u,v,1,4);
    if(i%2){
      g.fillStyle=col;g.fillRect(u-1,v+1,3,3);
      g.fillStyle='#fffbc6';g.fillRect(u,v+1,1,2);
    }else{
      ornament(g,u+sway,v+6,col,state.season);
    }
    if(off)continue;
    g.globalCompositeOperation='lighter';
    halo(g,u,v+4,i%2?8:15,i%2?8:15,.67+.14*Math.sin(i+t*1.7),col);
    halo(g,u,v+5,3,5,.71,'#fff6ab');
    g.globalCompositeOperation='source-over';
  }
}

function ornament(g,x,y,col,season){
  g.fillStyle='#642d40';g.fillRect(x-2,y-4,5,9);
  g.fillStyle=col;
  if(season==='winter'){
    g.fillRect(x,y-5,1,11);g.fillRect(x-4,y,9,1);
    for(let i=-3;i<=3;i++){g.fillRect(x+i,y+i,1,1);g.fillRect(x-i,y+i,1,1);}
  }else if(season==='spring'){
    for(let i=0;i<5;i++){
      const a=i*2*Math.PI/5;
      g.fillRect(x+Math.round(Math.cos(a)*3)-1,y+Math.round(Math.sin(a)*3)-1,3,3);
    }
  }else if(season==='autumn'){
    g.fillRect(x-4,y-2,9,5);g.fillRect(x-3,y-3,7,7);
    g.fillStyle='#4a7845';g.fillRect(x,y-5,1,2);g.fillRect(x+1,y-5,2,1);
    g.fillStyle='#c5471f';g.fillRect(x-2,y-2,1,5);g.fillRect(x+2,y-2,1,5);
  }else{
    g.fillRect(x-2,y-3,5,7);g.fillRect(x-3,y-2,7,5);
    g.fillRect(x,y+5,1,3);g.fillRect(x-1,y+7,3,1);
  }
  g.fillStyle='#fff4b9';g.fillRect(x-1,y-2,2,4);
}

export function paintNightlife(ctx,point,state){
  const event=festivalInfo(state);
  const roof=state.scene&&state.scene!=='court';
  const outage=!roof&&blackoutDistrict(state);
  if(!event.fireworks&&!outage)return;
  const {width,height}=ctx.canvas;
  const scale=roof?Math.min(1.1,width/350,height/200):(point(1,0)[0]-point(0,0)[0])/16;
  if(outage){
    const area=districts.find(d=>d.name===outage)||{x:12,y:9};
    const [x,y]=point(area.x,area.y,28);
    ctx.save();ctx.globalCompositeOperation='multiply';
    halo(ctx,x,y,342*scale,207*scale,.6,'#5e7fc9');
    ctx.restore();
  }
  if(!event.fireworks)return;
  const center=districts.find(d=>d.name===event.where);
  const [u,v]=roof?[width*.5,height*.19]:point(center.x,center.y,130);
  // High in the air, bursts shrink more slowly than the streets below them.
  const skyScale=roof||scale>=1?scale:Math.sqrt(scale);
  if(u+256*skyScale<0||u-256*skyScale>width||v+150*skyScale<0||v-180*skyScale>height)return;
  const t=state.reduced?1.55:state.t||0;
  const {colors}=showFor(state);
  ctx.save();ctx.translate(u,v-93*(skyScale-scale));ctx.scale(skyScale,skyScale);
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<4;i++){
    const age=(t+i*1.09)%4.36,cycle=Math.floor((t+i*1.09)/4.36);
    if(age>3.05)continue;
    const x=Math.round((i-1.5)*77+17*Math.sin(cycle*2+i)),y=Math.round(16*Math.cos(i*4+cycle));
    const color=colors[(cycle+i)%3];
    if(age<.75){
      const rise=Math.round((roof?32:102)*(1-age/.75)**2);
      ctx.fillStyle=color;
      for(let j=0;j<14;j++){
        ctx.globalAlpha=(1-j/14)**2;ctx.fillRect(x+(j%3)-1,y+rise+j,1,1);
      }
      ctx.globalAlpha=1;halo(ctx,x,y+rise,6,8,.64,color);
      continue;
    }
    const f=(age-.75)/2.3,size=41+10*(i%2);
    ctx.globalAlpha=Math.min(1,(1-f)*1.45);
    halo(ctx,x,y,43,43,.32*(1-f),color);
    for(let j=0;j<45;j++){
      const a=j*2.4+cycle,r=size*(j%3?.91+.09*Math.sin(j):.35+.2*Math.cos(j));
      const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
      ctx.fillStyle=j%3?color:'#fff4bb';
      for(let k=0;k<8;k++){
        const s=Math.max(0,f-k*.022),reach=1-(1-s)**4;
        ctx.globalAlpha=(1-k/8)*Math.min(1,(1-f)*1.52);
        const px=Math.round(x+dx*reach+6*s),py=Math.round(y+dy*reach+29*s*s);
        ctx.fillRect(px,py,k?1:2,1);
        if(!k&&j%3===0)ctx.fillRect(px,py-1,1,3);
      }
    }
  }
  ctx.restore();
}
