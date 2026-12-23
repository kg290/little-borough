import {boundaries,blockProps,lights,line,rect,label} from './baner-west.js';
import {crossingActive,crossingClear,furniture,rearLamps,rearWalls,scooterBays,stripes,treePits} from './baner-rear.js';
import {cache,glow,surface} from './baner-canvas.js';

const iron='#253339',stone='#d8bd99',gold='#eeb656',milk='#fff0cd',teal='#155049';

// Line-of-sight check in the active projection. Only a foreground
// furnishing that actually overlaps the character becomes transparent.
function obstructs(p,s,x,y,w,h){
  if(!s.screen)return false;
  const [a,b,d]=p(x,y),[u,v,depth]=s.screen,k=b-p(x,y,1)[1];
  if(depth!==undefined?d>=depth:b<v)return false;
  return Math.abs(a-u)<(w/2+.49)*k&&b-h*k<v+.45*k;
}

// The glass roof is split along its depth so the pedestrian and the
// columns sort independently as the camera passes through the entrance.
function awning(c,p,s,add,x,y,w,end,z,home){
  const night=s.night>.36,count=home?2:5,dy=(end-y)/count;
  const [,v,d]=p(x,y),[,b1,d1]=p(x,end);
  const lip=(d===undefined?v>b1:d<d1)?0:count-1;
  for(let j=0;j<count;j++){
    const a=y+dy*j,b=a+dy,mid=(a+b)*.5;
    if(p(x,mid)[2]<6.5)continue;
    add(x,mid,()=>{
      const left=x-w/2,right=x+w/2;
      if(obstructs(p,s,x,mid,w,z+1.2))c.globalAlpha*=.21;
      const edge=(u,v,t=z)=>p(u,v,t);
      const quad=(A,B,C,D,ink)=>{
        c.fillStyle=ink;c.beginPath();
        for(const [u,v] of [A,B,C,D])c.lineTo(Math.round(u),Math.round(v));
        c.closePath();c.fill();
      };
      quad(edge(left,a),edge(right,a),edge(right,b),edge(left,b),home?'#635542':j%2?'#648787eb':'#879c98db');
      for(let i=0;i<=6;i++){
        const u=left+w*i/6;
        line(c,edge(u,a),edge(u,b),home?'#a5764a':'#29383e',1.48);
        line(c,edge(u+.08,a),edge(u+.08,b),home?'#d39a5c':'#c2d2c9',.72);
      }
      line(c,edge(left,b),edge(right,b),iron,1.16);
      for(const u of [left,right]){
        quad(edge(u,a),edge(u,b),edge(u,b,z-.34),edge(u,a,z-.34),home?'#85422d':'#424848');
        line(c,edge(u,a,z-.34),edge(u,b,z-.34),night?milk:stone,1.16);
      }
      if(j===lip){
        const y0=lip?b:a;
        quad(edge(left,y0),edge(right,y0),edge(right,y0,z-.84),edge(left,y0,z-.84),home?teal:iron);
        line(c,edge(left,y0),edge(right,y0),gold,1.47);
        line(c,edge(left,y0,z-.84),edge(right,y0,z-.84),night?milk:gold,1.39);
        const [l,t]=edge(left,y0,z-.41),[r,f]=edge(right,y0,z-.41);
        const width=Math.abs(r-l),height=Math.abs(t-edge(left,y0,z+.29)[1]);
        if(width<16||width<height*2)return;
        c.save();c.translate((l+r)*.5,(t+f)*.5);
        c.transform(1,(f-t)/(r-l),0,1,0,0);
        label(c,home?'CROSSWINDS':'AMAR · REAR',0,0,width*.91,Math.max(4,Math.round(height*.92)),milk);
        c.restore();
      }
    },true);
  }
}

// Project both visible faces of a solid fixture from its collision bounds.
// The panels meet at the same corners as the camera rotates around them.
function solid(c,p,s,kind,x,y,w,d,night){
  const home=kind==='gate',guard=kind==='cabin',ramp=kind==='shutter';
  const height=guard?3.1:ramp?3.44:home?3.8:4.21;
  const width=guard?30:ramp?74:home?10:6;
  const corners=[[x-w/2,y+d/2],[x+w/2,y+d/2],[x+w/2,y-d/2],[x-w/2,y-d/2]];
  if(obstructs(p,s,x,y,w,height))c.globalAlpha*=.19;
  for(let j=0;j<4;j++){
    const [l,t]=corners[j],[u,v]=corners[(j+1)%4];
    const [a,b]=p(l,t),[q,h]=p(u,v);
    if(q-a<.4)continue;
    const scale=(b+h-p(l,t,1)[1]-p(u,v,1)[1])/20;
    c.save();c.translate((a+q)/2,(b+h)/2);
    c.transform((q-a)/width,(h-b)/width,0,scale,0,0);
    if(j%2&&ramp){
      const r=rect(c);
      r(-37,-34,74,34,'#766e65');r(-37,-34,74,4,iron);
    }else if(guard)cabin(c,night);
    else if(ramp)shutter(c,night);
    else pillar(c,home,night);
    if(j%2){
      c.fillStyle='#172b4040';c.fillRect(-width/2,-height*10,width,height*10);
    }
    c.restore();
  }
  c.beginPath();
  for(const [u,v] of corners){
    const [a,b]=p(u,v,height);c.lineTo(Math.round(a),Math.round(b));
  }
  c.closePath();c.fillStyle=guard?stone:iron;c.fill();
}

function pillar(g,home,night){
  const r=rect(g),h=home?38:42,w=home?10:6;
  r(-w/2,-h,w,h,home?'#956048':'#616562');
  r(-w/2,-h,w*.68,h,home?'#d0a174':'#c6c9b9');
  for(let i=-h+4;i<-3;i+=4)r(-w/2,i,w,.46,'#43373266');
  r(-w/2-.4,-h,w+.8,3,iron);r(-w/2,-5,w,5,iron);
  r(-2,-29,4,7,iron);r(-1.3,-28,2.6,5,night?'#ffeb9e':'#efe2bd');
  r(-2.3,-16,4.6,6,iron);r(-1.5,-15,3,2,'#6db980');
  for(const x of [-1,0,1])r(x,-12,.6,.82,stone);
}

function cabin(g,night){
  const r=rect(g);
  r(-15,-28,30,28,'#554944');r(-14,-27,28,26,stone);
  r(-14,-22,28,13,iron);r(-13,-21,26,11,night?'#bc8751':'#506e79');
  r(-12,-20,24,3,night?'#ffe5a6':'#809ca2');
  // Desk, visitor book, security monitor and intercom.
  r(-12,-14,9,5,iron);r(-11,-13,7,3,'#80a795');
  r(1,-11,5,2,'#eee6d4');r(7,-13,2,4,'#954438');
  for(const x of [-13,-1,11])r(x,-22,1,13,'#c2b899');
  r(-15,-10,30,1,iron);r(-15,-3,30,3,'#685549');
  r(-17,-30,34,6,teal);r(-18,-31,36,1,gold);
  label(g,'SECURITY',0,-26.7,30,4.9,milk);
}

function shutter(g,night){
  const r=rect(g);
  r(-37,-34,74,34,'#a79886');r(-37,-34,74,8,iron);
  r(-36,-33,72,1.1,gold);r(-32,-26,64,26,'#303644');
  for(let i=0;i<9;i++)r(-30,-24+i*2.6,60,1.65,night?'#4e555f':'#697075');
  for(let i=-4;i<=4;i++)r(i*6.3-1.5,-4,3,2,gold);
  for(const x of [-33,33]){
    r(x-1.5,-22,3,6,'#463632');r(x-1,-21,2,3,'#dd5b44');
  }
  label(g,'BASEMENT · CLOSED',0,-29.7,65,5.4,milk);
}

function bench(g){
  const r=rect(g);
  for(const x of [-13,12]){r(x,-11,1.65,11,iron);r(x-1,-1,3,1,iron);}
  for(const y of [-11,-8,-5]){
    r(-16,y,32,2.52,'#743925');r(-16,y,32,1.5,'#c27644');r(-16,y,32,.46,'#f3bd72');
    for(const x of [-13,12])r(x,y+.74,.74,.77,iron);
  }
}

function slide(g){
  const r=rect(g);
  for(const x of [-17,-10,-5,9])r(x,x===9?-8:-24,1.35,x===9?8:24,teal);
  for(let j=1;j<7;j++)r(-17,-j*2.72,8,1.1,'#ce9134');
  r(-20,-25,18,2.2,'#a33e28');
  for(let i=0;i<6;i++)r(-19+i,-25-i,16-2*i,1.52,i%2?'#d65731':'#ee7040');
  r(-18,-18,15,2.5,gold);
  for(let i=0;i<20;i++){
    const y=-18+Math.round(15*(.5-.5*Math.cos(i*Math.PI/19)));
    r(-4+i,y,1.25,4.1,'#ad442a');r(-4+i,y,1.25,1.53,'#ffbb50');
  }
  r(16,-3,5,2.68,'#d75e30');r(16,-3,5,.85,gold);
}

function mailboxes(g,parcel){
  const r=rect(g),width=parcel?38:42;
  r(-width/2,-20,width,20,iron);r(-width/2-1,-22,width+2,2,parcel?'#b65f37':teal);
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){
    const w=width/6,x=-width/2+j*w,y=-19+i*6;
    r(x+.4,y,w-.83,5.1,parcel?'#806e60':'#c49763');
    if(parcel){
      if((i*7+j)%5===0)continue;
      r(x+.87,y+1.3,w-1.8,3.9,j%2?'#c48f57':'#e4bb82');r(x+2,y+1.3,1.1,3.9,'#ffdd99');
    }else{
      r(x+1,y+.74,w-2,.69,iron);r(x+1,y+2.6,2,1.2,milk);r(x+w-2.1,y+2.6,.9,.9,iron);
    }
  }
}

function charger(g){
  const r=rect(g);
  r(-6,-19,12,19,iron);r(-5,-18,10,17,'#e1d9c4');r(-4,-16,8,7,teal);
  r(-3,-15,6,2,'#87d89c');r(-3,-12,3,1.1,'#e9d588');
  for(const side of [-1,1]){
    r(5*side,-15,1.1,9,iron);r(7*side,-12,1.12,8,iron);r(side*6-1,-5,3,1,iron);
  }
  label(g,'EV',0,-5.3,8,4.62,teal);
}

function parkingArm(g){
  const r=rect(g);
  r(-4,-11,8,11,'#a75420');r(-3,-11,5,11,gold);r(-3,-9,5,2,iron);
  r(-1,-42,2,32,milk);
  for(let y=-42;y< -10;y+=7)r(-1,y,2,3.6,'#c24332');
}

function board(g,ramp){
  const r=rect(g),w=ramp?18:31;
  for(const x of [-w/2+1,w/2-2])r(x,-22,1.35,22,iron);
  r(-w/2,-24,w,17,iron);r(-w/2+1,-23,w-2,15,ramp?'#345576':teal);
  r(-w/2,-25,w,1.36,gold);
  if(ramp){label(g,'B',0,-17,15,11,milk);label(g,'PARK',0,-10.4,15,3.5,milk);}
  else{label(g,'मागील प्रवेश',0,-19.4,28,6.7,milk);label(g,'AMAR',0,-12,25,6.7,gold);}
}

function beacon(g,active,lit){
  const r=rect(g);
  r(-1,-29,2,29,iron);r(-1,-27,.65,25,'#d4d3c1');r(-2,-4,4,4,iron);
  r(-4,-32,8,10,iron);r(-3,-31,6,8,'#714325');
  r(-2,-30,4,6,lit?'#fff079':active?'#cc7536':'#9f7243');
  r(-4,-20,8,8,iron);r(-3,-19,6,6,active?'#65d58c':'#be5235');
  r(-2,-10,4,3,gold);
}

// Street replaces its projector on every camera move. Overview keeps a
// projector and pans by whole pixels, so each panel can follow its anchor.
// Retain the original depth order even when a person walks between rails.
const panelViews=new WeakMap();
function wallPanels(c,p,street,night){
  let images=panelViews.get(p);
  if(!images){
    images=cache(850000);panelViews.set(p,images);
    // Avoid allocating canvases for a street view used for a single frame.
    if(street)return;
  }
  return (x,y,at,paint)=>{
    const [u,v,d]=p(x,y);
    // In dashboard view the near end can be right against the lens.
    // Clip such panels directly on the screen instead of allocating a
    // texture for their much larger off-screen projection.
    if(street&&d<6)return paint(c);
    const tile=images(x+'/'+y+'/'+night,()=>{
      const a=at(0,0),b=at(1,0),l=at(0,2.1),r=at(1,2.1);
      const left=Math.floor(Math.min(a[0],b[0]))-2,top=Math.floor(Math.min(l[1],r[1]))-2;
      const w=Math.max(a[0],b[0])-left+2,h=Math.max(a[1],b[1])-top+2;
      if(w*h>120000)return {width:0,height:0};
      const image=surface(w,h);
      const g=image.getContext('2d');
      g.translate(-left,-top);paint(g);
      image.dx=left-u;image.dy=top-v;
      return image;
    });
    if(tile.width)c.drawImage(tile,Math.round(u+tile.dx),Math.round(v+tile.dy));
    else paint(c);
  };
}

export function rearLife(c,p,s,add,visible,panel,sprite){
  if(!visible(31,-117,375))return;
  const {plant,park,depth,street,t}=blockProps(c,p,s,add,visible,sprite);
  const night=s.night>.37,active=(s.mode==='walk'||s.mode==='bike')&&s.player&&crossingActive(s.player)&&crossingClear(s.traffic);
  if(night){
    // Reflective paint follows the actual zebra geometry. Draw it before
    // queued traffic, so a moving car still covers the lines beneath it.
    c.save();c.globalAlpha=s.night*(s.rain?.34:.21);c.fillStyle='#ffe9b9';
    for(const stripe of stripes){
      const [x,y]=stripe[0];
      if(!visible(x,y,48)||street&&p(x,y)[2]<6.4)continue;
      c.beginPath();
      for(const pt of stripe){const [u,v]=p(...pt);c.lineTo(Math.round(u),Math.round(v));}
      c.closePath();c.fill();
    }
    c.restore();
    // Ground illumination is drawn before the props. The street renderer
    // adds rain reflections and Overview uses a flattened pool of light.
    for(const [x,y,r] of [[20.8,-97.1,5],[37.4,-128,5],[30.4,-116.8,4],
      [33.5,-121.3,active?6:4],[36,-124.65,4],[24.6,-106.3,4],[46.5,-82.5,3]]){
      if(!visible(x,y,42))continue;
      if(add.light)add.light(x,y,r,'#ffd286',.69);
      else{
        const [u,v]=p(x,y);
        c.save();c.translate(u,v);c.scale(1,.55);
        c.globalCompositeOperation='screen';c.globalAlpha=s.night*.51;
        glow(c,0,0,r*7,'#ffc173');c.restore();
      }
    }
  }
  boundaries(c,p,s,add,visible,rearWalls,wallPanels(c,p,street,s.night>.42));
  lights(c,p,s,add,visible,depth,()=>0,[],rearLamps);
  for(const [i,[x,y]] of treePits.entries()){
    plant(x,y,74+i,i%4===2?.74:.91,i%4===0?'palm':'tree');
    plant(x-.69,y+.48,41+i,.48,'bush');
  }
  for(const [i,x] of scooterBays.entries())park(x,-132.78,.08,1,51+i);
  // Move the two-wheelers out of the Biz Bay entrance into the EV bays.
  park(29.81,-99.28,-.13,1,2);park(34.7,-98.64,-.13,1,6);
  for(const [x,y,i] of [[5.1,-149,31],[21,-150,4],[21.7,-143.7,32],[3.5,-139.5,50],[28.9,-93.7,43],[13.71,-94.9,42],[39,-93,33]])
    plant(x,y,i,.91,i%3?'tree':'palm');
  for(const [x,y] of [[17.2,-99.52],[24.7,-99.52],[34,-125.93],[40.3,-125.93],[36,-135.2],[42.3,-135.1],[22.9,-136.3]])
    plant(x,y,Math.trunc(x*5),.94,'pot');

  if(visible(21,-95,120))awning(c,p,s,add,21,-99.16,8.38,-90.72,4.21,false);
  if(visible(37,-127,110))awning(c,p,s,add,37.05,-125.95,7.47,-128.92,3.8,true);
  for(const [kind,x,y,w,d] of furniture){
    if(!visible(x,y,86)||street&&p(x,y)[2]<depth*.47)continue;
    const face=g=>{
      if(obstructs(p,s,x,y,w,kind==='barrier'?4.3:3.2))g.globalAlpha*=.22;
      switch(kind){
        case 'barrier':parkingArm(g);break;
        case 'mail':case 'lockers':mailboxes(g,kind==='lockers');break;
        case 'slide':slide(g);break;
        case 'bench':bench(g);break;
        case 'charger':charger(g);break;
        case 'beacon':beacon(g,active,active&&(s.reduced||Math.sin(t*6)>0));break;
        case 'directory':case 'ramp':board(g,kind==='ramp');break;
      }
    };
    if(kind==='entry'||kind==='gate'||kind==='cabin'||kind==='shutter')
      add(x,y,()=>solid(c,p,s,kind,x,y,w,d,night),true);
    else if(kind==='beacon'||kind==='charger'||kind==='barrier')sprite(x,y,()=>face(c));
    else panel(x,y,w*10,face,1,kind==='lockers'?.16:0);
    if(night&&['gate','entry','cabin','directory','ramp'].includes(kind))add.light?.(x,y,3.25,'#ffd084',.63);
  }
}
