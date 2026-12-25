import {cache,glow,surface} from './baner-canvas.js';
import {drawGreen} from './baner-green.js';
import {pix,line,noise,poly,iso} from './district-props.js';
import {altitude} from './baner-terrain.js';
import {drawRailLights,stormLight} from './baner-sky.js';
import {exterior} from './baner-world.js';
import {paintTraffic} from './baner-traffic.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const bearings=['North','North-east','East','South-east','South','South-west','West','North-west'];
const palette={
  day:['#5ba8cd','#b3d3d7','#ffe8bf','#879ea7','#5a7983','#5e8972','#617982','#decbac','#d2b28d','#d9c3a0','#778787','#36576a'],
  amber:['#637bb0','#f79672','#ffdf96','#aa8081','#6b6678','#646653','#70616c','#e6b083','#cf895c','#ffce8d','#815e5a','#494b61'],
  dusk:['#4a537f','#a9778d','#f49e82','#866d89','#53546f','#394f55','#535269','#a67773','#87636d','#d98968','#695162','#343e5a'],
  night:['#111e41','#26345b','#625375','#343e61','#1b2b4e','#203f40','#2a3851','#3b556f','#4b5266','#755364','#242f46','#131f33'],
  rain:['#526a83','#8399a9','#c0cbcb','#89a0a9','#566f79','#4a6d62','#596d77','#9caaa7','#9f958a','#b9a990','#677780','#364961'],
  wetNight:['#101932','#243755','#524973','#353d59','#1b2646','#193538','#27364a','#36506d','#454e6a','#635563','#2a324b','#101d37']
};

function colourOf(s){
  if(s.rain)return s.night>.54?'wetNight':'rain';
  if(s.night>.69)return 'night';
  if(s.night>.25)return 'dusk';
  const hour=s.time??12;
  return hour>16.9||hour<7.8?'amber':'day';
}

// Keep data in the map's east/south metres. Each terrace uses its own
// coordinates and the same height field and footprint vertices as the street.
function contains(poly,x,y){
  let inside=false;
  for(let i=0;i<poly.length;i++){
    const [a,b]=poly[i],[u,v]=poly[(i+1)%poly.length];
    if((b>y)!==(v>y)&&a+(u-a)*(y-b)/(v-b)>x)inside=!inside;
  }
  return inside;
}
export function surroundings(map,stop){
  const [x,y]=stop.pos??[0,0],buildings=[],roads=[],trees=[];
  const terrain=map?.terrain,level=terrain?altitude(terrain,x,y)??0:0;
  let eye=18;
  for(const b of map?.buildings||[]){
    const distance=Math.hypot(x-b.x,y-b.y);
    if(distance>1300||!b.poly?.length)continue;
    if(b.id===stop.key||distance<2||distance<180&&contains(b.poly,x,y)){
      eye=Math.max(9,b.height||15)+4;
      continue;
    }
    const rise=terrain?(altitude(terrain,b.x,b.y)??level)-level:0;
    buildings.push({b,distance,rise});
  }
  for(const r of map?.roads||[]){
    const points=r.poly;
    if(!points?.length)continue;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      if(Math.min(a[0],b[0])>x+340||Math.max(a[0],b[0])<x-340||
         Math.min(a[1],b[1])>y+340||Math.max(a[1],b[1])<y-340)continue;
      const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
      if(length<.5)continue;
      const k=clamp((r.width||5)/2,1,16)/length;
      roads.push({a,b,u:-dy*k,v:dx*k,main:k*length>=4});
    }
  }
  for(const p of map?.trees||[])if(Math.hypot(p[0]-x,p[1]-y)<260)trees.push(p);
  return {x,y,eye,level,terrain,buildings,roads,trees};
}

export function projectCity(city,w,h,index,look,view){
  const angle=index*Math.PI/4,sin=Math.sin(angle),cos=Math.cos(angle);
  const focal=view?.focal??(view?.traffic?h*1.28:Math.min(w*.72,h*1.32));
  const horizon=Math.round(h*(view?.horizon??(look?.36:.248)));
  // A little setback lets the eye see the streets directly below the parapet.
  const eye=view?.eye??city.eye+(look?3:13),setback=view?.setback??(look?21:36);
  function axes(x,y){
    const dx=x-city.x,dy=y-city.y;
    return [dx*cos+dy*sin,setback+dx*sin-dy*cos];
  }
  function project(x,y,z=0){
    const [r,d]=axes(x,y),scale=focal/Math.max(12,d);
    return [w*.5+r*scale,horizon+(eye-z)*scale,d];
  }
  const towers=[];
  for(const {b,distance,rise} of city.buildings){
    const [r,d]=axes(b.x,b.y);
    if(d<14||Math.abs(r)>d*w/(2*focal)+55)continue;
    const poly=exterior(b.poly);
    const top=rise+(b.height||6);
    const roof=poly.map(([x,y])=>project(x,y,top));
    if(roof.every(([u])=>u<-2)||roof.every(([u])=>u>w+2))continue;
    const feet=poly.map(([x,y])=>project(x,y,rise));
    towers.push({b,distance,roof,feet,d,above:eye>top});
  }
  towers.sort((a,b)=>b.d-a.d);
  return {w,h,focal,horizon,eye,towers,project,sin,cos};
}

function hills(c,city,lens,col){
  const {w,horizon,eye,sin,cos,focal}=lens;
  const {terrain,x,y,level}=city;
  if(!terrain)return;
  // Sample the terrain in the viewing direction, including the Baner–Pashan ridge.
  for(const [far,near,tone] of [[7400,3100,col[3]],[3100,510,col[4]]]){
    for(let u=0;u<w;u+=2){
      const offset=(u-w*.5)/focal;
      const dx=sin+offset*cos,dy=-cos+offset*sin;
      let crest=horizon;
      for(let d=near;d<far;d+=Math.max(27,d*.027)){
        const rise=altitude(terrain,x+d*dx,y+d*dy);
        if(rise===undefined)continue;
        crest=Math.min(crest,horizon+(eye+level-rise)*focal/d);
      }
      if(crest<horizon)pix(c,u,crest,2,horizon-crest+Math.min(8,eye*focal/900),tone);
    }
  }
}

function sky(c,city,lens,col,index,hour,rain,dark){
  const {w,h,horizon}=lens;
  const grad=c.createLinearGradient(0,0,0,horizon);
  grad.addColorStop(0,col[0]);grad.addColorStop(.65,col[1]);grad.addColorStop(1,col[2]);
  c.fillStyle=grad;c.fillRect(0,0,w,horizon+1);
  const haze=c.createLinearGradient(0,horizon,0,horizon+Math.max(2,lens.eye*lens.focal/360));
  haze.addColorStop(0,col[2]);haze.addColorStop(.45,col[3]);haze.addColorStop(1,col[5]);
  c.fillStyle=haze;c.fillRect(0,horizon,w,h-horizon);
  // Anchor clouds and stars to the same compass as the sun. Seeding the
  // noise from the changing camera angle makes them jump during an orbit.
  const at=turn=>w*.5+(((turn-index+12)%8)-4)*w*.45;
  if(dark&&!rain)for(let i=0;i<250;i++){
    const u=at(noise(i,6)*8);
    if(u>=0&&u<w)pix(c,u,horizon*.79*noise(i,3),1,1,i%5?'#bdd5ef7e':'#fff4db');
  }
  if(!rain){
    const ang=(hour<6?hour+24:hour)-(dark?18:6);
    const u=at(2+ang/3),v=horizon*(.88-.51*Math.sin(ang/12*Math.PI));
    const r=dark?6:9;
    if(u>=-r&&u<=w+r){
      glow(c,u,v,36,dark?'#d6b6ea57':'#ffed8dd2');
      for(let i=-r;i<=r;i++){
        const a=Math.round(Math.sqrt(r*r-i*i));
        pix(c,u-a,v+i,2*a+1,1,dark?'#f5dfbe':'#fff2ad');
      }
    }
  }
  for(let i=0;i<48;i++){
    const x=at(noise(i,9)*8),y=(.1+.68*noise(7,i))*horizon;
    if(x< -100||x>w)continue;
    for(let j=0;j<5;j++)pix(c,x+noise(i,j)*42,y+noise(j,i)*7,14+noise(i,j+5)*42,1+noise(j,i)*3,rain?'#303e581d':dark?'#6d7caa13':'#fffaee38');
  }
  hills(c,city,lens,col);
  if(rain){
    for(let i=0;i<9;i++)pix(c,0,horizon-13+2*i,w,2,'#e2ecf91b');
  }
}

function pavement(c,city,lens,col,dark,balcony){
  const {w,h,horizon,project}=lens;
  lens.lanes=[];
  // The moving drone only needs the silhouette at this range. Keep the
  // distant map heights and spacing without re-drawing thousands of windows.
  for(const {b,rise,width} of city.distant||[]){
    const [u,v,d]=project(b.x,b.y,rise+(b.height||6));
    if(d<12||u< -60||u>w+60)continue;
    const scale=lens.focal/d,span=width*scale,height=(b.height||6)*scale;
    pix(c,u-span*.5,v,span,height,col[b.id%2?3:6]);
    pix(c,u-span*.5,v,span,1,col[7]+'99');
    if(dark&&b.id%3&&height>3)pix(c,u,v+2,1,1,'#ffc777');
  }
  const ground=horizon+(h-horizon)*.18;
  for(let i=0;i<900;i++){
    const u=w*noise(i,8),v=ground+(h-ground)*noise(8,i);
    const size=Math.pow((v-horizon)/(h-horizon),1.3);
    pix(c,u,v,1+17*size,1+5*size,i%2?'#172c443d':'#e8d98515');
  }
  if(balcony)for(const {a,b,u,v} of city.roads){
    const k=1+1.55/Math.hypot(u,v),l=project(...a),r=project(...b);
    if(l[2]<13||r[2]<13||Math.min(l[2],r[2])>146)continue;
    poly(c,[project(a[0]-u*k,a[1]-v*k),project(a[0]+u*k,a[1]+v*k),
      project(b[0]+u*k,b[1]+v*k),project(b[0]-u*k,b[1]-v*k)],dark?'#434151':'#a3937c');
  }
  for(const {a,b,u,v,main} of city.roads){
    const l=project(...a),r=project(...b);
    if(l[2]<13||r[2]<13||Math.min(l[1],r[1])>h+45||Math.min(l[0],r[0])>w+45||Math.max(l[0],r[0])<-45)continue;
    const road=[project(a[0]-u,a[1]-v),project(a[0]+u,a[1]+v),project(b[0]+u,b[1]+v),project(b[0]-u,b[1]-v)];
    poly(c,road,col[6]);
    if(main){
      line(c,road[0],road[3],dark?'#be875e':'#c4b396');
      line(c,road[1],road[2],dark?'#be875e':'#c4b396');
      line(c,l,r,dark?'#f4c08a55':'#e7ca914c');
      if(dark){pix(c,l[0],l[1],2,2,'#ffe293');glow(c,l[0],l[1],7,'#ffc57266');}
      if(Math.hypot(l[0]-r[0],l[1]-r[1])>22&&lens.lanes.length<70)lens.lanes.push([l,r]);
    }
  }
  for(const [x,y,id] of city.trees){
    const [u,v,d]=project(x,y);
    if(d<12||u< -12||u>w+12||v>h+22)continue;
    const k=Math.min(.24,lens.focal/d/13);
    c.save();c.translate(Math.round(u),Math.round(v));c.scale(k,k);
    drawGreen(c,id,'tree',dark?1:0);
    c.restore();
  }
}

function drawTower(c,block,col,dark,hour,rain){
  const {b,roof,feet,d}=block;
  const w=c.canvas.width,h=c.canvas.height;
  const tint=col[7+b.id%3],glass=b.kind==='commercial'||b.kind==='office';
  const faces=[];
  for(let j=0;j<roof.length;j++){
    const k=(j+1)%roof.length;
    // exterior() orders only the camera-facing edges from left to right.
    if(roof[k][0]-roof[j][0]<.55||roof[k][0]<0||roof[j][0]>w)continue;
    faces.push({j,k,z:roof[j][2]+roof[k][2]});
  }
  faces.sort((a,b)=>b.z-a.z);
  c.save();
  for(const {j,k} of faces){
    const a=feet[j],p=feet[k],q=roof[k],r=roof[j];
    const width=Math.abs(q[0]-r[0]),height=Math.max(1,(a[1]-r[1]+p[1]-q[1])*.5);
    const shade=q[2]>r[2];
    poly(c,[a,p,q,r],glass?col[10]:shade?col[6]:tint);
    if(width<2||height<3||d>540)continue;
    const nx=Math.min(24,Math.max(1,Math.floor(width/(d>180?3:6))));
    const ny=Math.max(1,Math.min(23,Math.round((b.height||6)/3.45),Math.floor(height/2)));
    const opacity=dark?clamp((25-(hour<5?hour+24:hour))/6,.12,.68):.07;
    for(let f=0;f<ny;f++){
      const s=(f+.21)/ny;
      const y=r[1]+(a[1]-r[1])*s,v=q[1]+(p[1]-q[1])*s;
      if(Math.min(y,v)>h||Math.max(y,v)+height/ny<0)continue;
      if(glass&&height/ny>3)line(c,[r[0],y-1],[q[0],v-1],dark?'#627fa177':'#e2ece682');
      for(let n=0;n<nx;n++){
        const t=(n+.12)/nx;
        const x=r[0]+(q[0]-r[0])*t;
        const lit=noise(f,n,b.id)<opacity;
        const tone=lit?((n+f+b.id)%3?'#f1b76a':'#ffeab1'):glass&&!dark?col[4]:col[11];
        const win=Math.round(width/nx*(glass?.79:.57));
        if(x<w&&x+win>0)pix(c,x,y+(v-y)*t,win,Math.max(1,height/ny*(glass?.62:.46)),tone);
      }
    }
  }
  if(block.above)poly(c,roof,glass?col[6]:col[10]);
  for(let j=0;j<roof.length;j++)line(c,roof[j],roof[(j+1)%roof.length],dark?'#9eb0d238':'#ffe9b375');
  if(d<260&&roof.length>2){
    const cx=roof.reduce((n,p)=>n+p[0],0)/roof.length;
    const cy=roof.reduce((n,p)=>n+p[1],0)/roof.length;
    const r=clamp(500/d,1,9);
    pix(c,cx-r,cy-r*.46,2*r,r,col[11]);pix(c,cx-r,cy-r*.46,2*r,1,col[7]);
    if(b.height>23&&b.id%3){
      pix(c,cx,cy-r*2,1,r*1.7,col[11]);pix(c,cx,cy-r*2,2,1,dark?'#ff836e':col[7]);
    }
  }
  // Far buildings lose contrast through the monsoon haze.
  if(d>125){
    c.globalAlpha=clamp((d-125)/1130+(rain?.13:0),0,.71);
    for(const {j,k} of faces)poly(c,[feet[j],feet[k],roof[k],roof[j]],col[3]);
    if(block.above)poly(c,roof,col[3]);
  }
  c.restore();
}

function mapLabels(c,lens,index){
  const {w,h,towers}=lens;
  c.save();
  c.font='bold 8px Segoe UI,sans-serif';c.textAlign='center';
  const occupied=[];
  for(let j=towers.length-1;j>=0&&occupied.length<3;j--){
    const {b,roof,distance}=towers[j];
    if(!b.name||distance>520)continue;
    const [x,y]=roof.reduce((best,p)=>p[1]<best[1]?p:best);
    const text=b.name+' · '+Math.round(distance)+' m';
    const size=Math.ceil(Math.min(w*.43,Math.max(52,(c.measureText(text)?.width??text.length*4.5)+11))*.5);
    if(x<size+7||x>w-size-7||y<h*.33||y>h*.74||occupied.some(([u,r])=>Math.abs(u-x)<r+size+7))continue;
    occupied.push([x,size]);
    const yy=y-24;
    pix(c,x,yy+6,1,18,'#ffe4a0');pix(c,x-1,y-1,3,3,'#ffe4a0');
    pix(c,x-size,yy-7,size*2,14,'#152738e5');
    pix(c,x-size,yy+6,size*2,1,'#e9b562');
    c.fillStyle='#fff6d4';c.fillText(text,x,yy+3,size*2-6);
  }
  pix(c,w/2-39,h*.19-9,78,15,'#132937d9');
  c.fillStyle='#ffe6a0';c.fillText('‹    '+bearings[Math.round(index)%8]+'    ›',w*.5,h*.19+1);
  for(const x of [w*.065,w*.935]){
    const dir=x>w/2?-1:1;
    pix(c,x-8,h*.5-11,17,23,'#172535cc');
    line(c,[x+3*dir,h*.5-5],[x-2*dir,h*.5],'#fff5cd');
    line(c,[x+3*dir,h*.5+5],[x-2*dir,h*.5],'#fff5cd');
  }
  c.restore();
}

// Only the current bearing and palette are kept. The road and building
// geometry stays cached while rain, rail lights and the game clock move.
export function terraceView(map,stop,view){
  const city=surroundings(map,stop);
  if(view?.orbit){
    city.distant=city.buildings.filter(({distance})=>distance>440).sort((a,b)=>b.distance-a.distance);
    for(const block of city.distant){
      const {x,y,poly}=block.b;
      block.width=clamp(Math.max(...poly.map(([a,b])=>Math.hypot(a-x,b-y)))*1.4,4,56);
    }
    city.buildings=city.buildings.filter(({distance})=>distance<=440);
    const b=map?.buildings?.find(b=>b.id===stop.key);
    if(b)city.buildings.push({b,distance:0,rise:0});
  }
  const streets=view?.traffic?map?.roads?.filter(r=>r.width>=4.5&&r.kind!=='rail'&&
    r.poly.some(([x,y])=>Math.hypot(city.x-x,city.y-y)<120)):[];
  let last,background,foreground,labels,lens;
  return (c,s,index,look=false)=>{
    const {width:w,height:h}=c.canvas,tone=colourOf(s),hour=Math.floor(s.time??12);
    const key=[w,h,tone,index,look,hour].join('/');
    if(key!==last){
      const col=palette[tone],dark=tone==='night'||tone==='wetNight'||tone==='dusk';
      lens=projectCity(city,w,h,index,look,view);
      if(background?.width!==w||background?.height!==h){background=surface(w,h);foreground=surface(w,h);}
      const lower=background.getContext('2d'),upper=foreground.getContext('2d');
      upper.clearRect(0,0,w,h);
      sky(lower,city,lens,col,index,hour,s.rain,dark);
      pavement(lower,city,lens,col,dark,view?.traffic);
      for(const block of lens.towers)drawTower(upper,block,col,dark,hour,s.rain);
      if(view?.balcony&&map?.roads)view.balcony(lower,upper,lens,dark,s.rain,map.roads,streets);
      labels=look&&!view?.orbit?surface(w,h):null;
      if(labels)mapLabels(labels.getContext('2d'),lens,index);
      last=key;
    }
    c.drawImage(background,0,0);
    drawRailLights(c,s,w,lens.horizon);
    const t=s.reduced?0:(s.t||0);
    for(const [i,[a,b]] of lens.lanes.entries()){
      if(view?.traffic&&Math.min(a[2],b[2])<125)continue;
      const k=(noise(i,7)+t*(.076+i%4*.018))%1;
      const q=(i%2?k:1-k);
      const x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;
      if(x<0||x>w||y>h)continue;
      const size=clamp(lens.focal/(a[2]+(b[2]-a[2])*q),.5,2);
      pix(c,x,y,2*size,size,s.night>.36?i%2?'#ffd087':'#ff765a':i%3?'#d7dbd2':'#d58255');
      if(s.night>.36)glow(c,x,y,3.5*size,'#ffc66347');
    }
    if(view?.traffic&&s.traffic){
      const visible=(x,y)=>{
        const [u,v,d]=lens.project(x,y);
        return d>12&&d<125&&u>-72&&u<w+72&&v<h+55;
      };
      const paint=(x,y,dx,dy,kind,id,motion)=>{
        c.save();
        c.globalAlpha=motion.opacity;
        paintTraffic(c,lens.project,x,y,dx,dy,kind,id,s.night,null,motion,s.rain);
        c.restore();
      };
      for(const road of streets||[])s.traffic.draw(road,visible,paint);
    }
    c.drawImage(foreground,0,0);
    if(labels&&!s.photo&&!s.selfie)c.drawImage(labels,0,0);
    if(!look){
      const shade=c.createLinearGradient(0,0,0,h);
      shade.addColorStop(0,'#11213900');shade.addColorStop(.4,'#1824383d');shade.addColorStop(1,view?.traffic?'#15263742':'#152637b5');
      c.fillStyle=shade;c.fillRect(0,0,w,h);
    }
  };
}

function paintLights(c,p,lit){
  for(const [a,b] of [[[.19,9.45],[.19,.32]],[[.19,.32],[4.64,.32]],[[7.92,.32],[11.64,.32]],[[11.64,.32],[11.64,8.98]]]){
    const height=53;
    for(const [x,y] of [a,b]){
      line(c,p(x,y),p(x,y,height),'#342d36');
      line(c,p(x+.07,y),p(x+.07,y,height),'#85653b');
      pix(c,...p(x-.12,y,height),5,2,'#2e3740');
    }
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*1.33);
    let last=p(...a,height);
    for(let i=1;i<=2*n;i++){
      const t=i/(2*n),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
      const point=p(x,y,height-Math.sin(t*Math.PI)*8);
      line(c,last,point,'#322c35');last=point;
      if(i%2===0)continue;
      const [u,v]=point;
      pix(c,u,v,1,4,'#503b2d');pix(c,u-1,v+3,3,2,'#af6f39');
      pix(c,u-1,v+5,3,3,lit?'#ffe397':'#dfc697');pix(c,u,v+7,1,2,lit?'#fffbd7':'#ddad6c');
      if(lit)glow(c,u,v+6,13,'#ffb531a8');
    }
  }
}

const lights=cache(260000),cladding=cache(840000),rails=cache(152000);
export function terraceLights(c,p,lit){
  const sprite=lights(!!lit,()=>{
    const img=surface(383,255),ctx=img.getContext('2d');
    ctx.translate(174,71);paintLights(ctx,iso,lit);
    return img;
  });
  const [x,y]=p(0,0);c.drawImage(sprite,x-174,y-71);
}

// Two transparent runs let the player see both their feet and the city.
// Draw the far edges first and the front edges over the seated figures.
export function roofRail(c,p,near){
  const sprite=rails(near,()=>{
    const img=surface(356,198),g=img.getContext('2d');
    g.translate(162,18);
    for(const along of [true,false]){
      const len=along?12:10;
      const edge=(n,z)=>along?iso(n,near?10:0,z):iso(near?12:0,n,z);
      const high=near?12:15;
      const ink=near?'#233343c2':'#263e4b';
      poly(g,[edge(0,2),edge(len,2),edge(len,high),edge(0,high)],near?'#97d5dc27':'#8bbaca4c');
      for(let i=0;i<=len;i+=2){
        line(g,edge(i,1),edge(i,high),ink);
        pix(g,...edge(i-.05,3),3,2,ink);
        if(i<len)line(g,edge(i+.25,4),edge(i+.69,high-1),'#eaf9ff55');
      }
      line(g,edge(0,high-1),edge(len,high-1),ink);
      line(g,edge(0,high),edge(len,high),'#e8caa4bb');
      line(g,edge(0,1),edge(len,1),ink);
    }
    return img;
  });
  const [x,y]=p(0,0);c.drawImage(sprite,x-162,y-18);
}

// Show the nearest storeys below the parapet to anchor the usable roof
// to its own building, rather than leaving a free-floating platform.
export function roofFront(c,p,s,office){
  const night=s.night>.38;
  const sprite=cladding([office,night,Math.floor((s.time||12)/3)].join('/'),()=>{
    const img=surface(356,379),g=img.getContext('2d');
    g.translate(162,0);
    for(const side of [true,false]){
      const width=side?12:10;
      const at=(n,z)=>side?iso(n,10,-z):iso(12,n,-z);
      const face=(a,b,z,h,col)=>poly(g,[at(a,z),at(b,z),at(b,z+h),at(a,z+h)],col);
      const trim=night?side?'#45516b':'#293953':side?'#b79e81':'#827566';
      const wall=night?side?'#222d43':'#182338':side?'#465560':'#354454';
      face(0,width,0,300,wall);
      for(let row=0;row<8;row++){
        const z=8+row*36;
        face(0,width,z,5,trim);face(0,width,z+4,1,'#171e2f');
        for(let j=0;j<width;j++){
          const lit=night&&noise(j+Math.floor(s.time/3),row,side?1:2)<.31;
          const glass=lit?'#ad784d':night?'#18243d':side?'#52768a':'#465e71';
          const gap=office?.06:.17;
          face(j+gap,j+1-gap,z+7,office?25:20,glass);
          face(j+gap,j+1-gap,z+7,2,lit?'#f6c477':'#192e42');
          if(lit)face(j+.24,j+.42,z+9,17,'#e1ab68');
          else line(g,at(j+gap,z+22),at(j+1-gap,z+10),night?'#2f4262':'#73919f');
          if(office)face(j,j+.06,z+4,32,trim);
          else face(j+.08,j+.92,z+27,2,trim);
        }
      }
    }
    return img;
  });
  const [x,y]=p(0,0);c.drawImage(sprite,x-162,y);
  roofRail(c,p,false);
}

export function roofWeather(c,s){
  if(!s.rain)return;
  const {width:w,height:h}=c.canvas;
  const t=s.reduced?0:s.t||0;
  for(let i=0;i<Math.ceil(w*h/840);i++){
    const u=(noise(i,4)*w+t*23)%w,v=(noise(i,13)*h+t*156)%h;
    line(c,[u,v],[u+1,v+3+i%4],i%3?'#b1dcf44a':'#cceeff79');
  }
  stormLight(c,w,h,s);
}
