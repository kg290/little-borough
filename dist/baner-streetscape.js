import {distance,clamp} from './baner-world.js';
import {chaiSteam} from './baner-atmosphere.js';
import {foodTruck} from './baner-food-truck.js';

// Site endpoints run down the shoulder. A strip, including the end fences,
// is reserved in both the pedestrian graph and the vehicle clearance test.
const worksites=[
  {a:[52.3,.8],b:[50.55,10.7],width:1.85,face:[[39.4,-1.4],[48.6,.1]],road:'Sumati Lane'},
  {a:[-92.4,14.4],b:[-95.8,24.1],width:1.6,face:[[-101.5,62],[-89.4,64.8]],road:'Pride Gateway'},
  {a:[20.85,75],b:[18.2,88.2],width:1.72,face:[[12.7,127.8],[26.7,131.8]],road:'Rajyog Internal Lane'}
];
const sites=[
  ['amar',-6.4,21.95,'AMAR','Paradigm'],
  // A taller post clears the planted wall on both sides of the gate.
  ['crosswinds',42.2,-126.9,'CROSSWINDS','Society',15],
  ['bizbay',-35.8,-58.6,'BIZ BAY','Baner'],
  ['imperia',30.15,39.35,'AVENUE','Imperia'],
  ['cpcb',60.8,18.65,'CPCB','Pune'],
  ['highstreet',null,null,'HIGH ST','Balewadi'],
  ['park',null,null,'AMAR','Business Park'],
  ['abz',null,null,'AMAR','Business Zone'],
  ['siemens',null,null,'SIEMENS','Baner'],
  ['orchid',null,null,'ORCHID','Towers'],
  ['manipal',null,null,'MANIPAL','Hospital'],
  ['jupiter',null,null,'JUPITER','Hospital'],
  ['museum',null,null,'R K LAXMAN','Museum'],
  // Directory-only sites use the building key shared by all their tenants.
  [652379168,-43.3,-27.4,'ELLORA','Pride'],
  [652379169,-63.1,40.5,'PRIDE','Gateway'],
  [1389631779,56,-17.3,'TREEBO','Sumati']
];
function offset(site,along,across){
  const {a,b}=site,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
  return [a[0]+(along*dx-across*dy)/l,a[1]+(along*dy+across*dx)/l];
}
export function workBarriers(map){
  const zones=worksites.filter(w=>map.roads.some(r=>r.kind!=='rail'&&r.poly.some(p=>distance(p,w.a)<33)));
  const barriers=zones.map(z=>{
    const l=distance(z.a,z.b),d=z.width/2;
    return {poly:[offset(z,-.14,-d),offset(z,l+.14,-d),offset(z,l+.14,d),offset(z,-.14,d)]};
  });
  function blocked(x,y){
    return zones.some(({a,b,width})=>{
      const u=b[0]-a[0],v=b[1]-a[1];
      const t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v),0,1);
      return Math.hypot(x-a[0]-t*u,y-a[1]-t*v)<width*.5+.12;
    });
  }
  return {zones,barriers,blocked};
}
export function houseNumbers(stops,places){
  const signs=[],addresses=new Map();
  for(const [id,x,y,owner,title,rise=0] of sites){
    const stop=stops.find(p=>p.id===id);
    const key=typeof id==='number'?id:stop?.key;
    if(!key)continue;
    // Stable game wayfinding numbers. Never presented as postal addresses.
    const code=String(key).slice(-4);
    addresses.set(key,'BNR '+code);
    if(stop)stop.address=addresses.get(key);
    signs.push([x??stop.approach[0]+2.2,y??stop.approach[1]-.85,code,owner,title,rise]);
  }
  for(const place of places)if(addresses.has(place.key))place.address=addresses.get(place.key);
  return signs;
}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function word(c,text,x,y,font,color,width){
  c.font='bold '+font+'px sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(text,x,y,width);
}
function drawSign(c,number,title,suffix,night,rise){
  rect(c,-7,-3,15,4,'#3d3943');rect(c,-6,-3,12,2,'#877d70');
  rect(c,-3,-18-rise,7,16+rise,'#263a40');rect(c,-2,-18-rise,2,15+rise,'#9ba494');
  c.translate(0,-rise);
  rect(c,-19,-33,39,26,'#182936');rect(c,-18,-32,37,23,night?'#1c4a55':'#255452');
  rect(c,-17,-32,35,1,'#bbd5be');rect(c,-18,-17,37,8,night?'#ffcf7b':'#e7b461');
  word(c,title,.5,-25,6.2,'#fff2cf',34);word(c,suffix,.5,-19,5.4,'#bfe3d2',33);
  word(c,'BNR '+number,.5,-11,5.6,'#242f32',34);
}
function segmentLine(c,a,b,col,w=1){
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function shape(c,ps,col){
  c.fillStyle=col;c.beginPath();
  for(const [x,y] of ps)c.lineTo(x,y);
  c.closePath();c.fill();
}
function scaffold(c,p,s,site,add,visible,street){
  const [a,b]=site.face;
  if(!visible(...a,190)&&!visible(...b,190))return;
  const point=(t,z)=>p(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z);
  const steel=s.night>.55?'#697179':'#b2b7ad';
  for(let i=0;i<4;i++){
    const start=i/4,end=(i+1)/4,[u,v,d]=point(start,0),[, ,e]=point(end,0);
    if(street&&(d<1||e<1))continue;
    const x=a[0]+(b[0]-a[0])*(i+.5)/4,y=a[1]+(b[1]-a[1])*(i+.5)/4;
    add(x,y,()=>{
      c.save();
      for(let j=0;j<4;j++){
        const z=j*2.4,H=z+2.4,A=point(start,z),B=point(end,z),C=point(end,H),D=point(start,H);
        if(j>0&&(i+j!==4))shape(c,[A,B,C,D],'#356b5eba');
        segmentLine(c,A,C,'#425958',1.25);segmentLine(c,D,B,'#77978a',.8);
        segmentLine(c,D,C,'#423c3c',2.5);segmentLine(c,D,C,j%2?'#cb9258':'#907758',1);
      }
      for(const t of [start,end]){
        segmentLine(c,point(t,0),point(t,10.5),'#38474a',2.2);
        segmentLine(c,point(t,0),point(t,10.5),steel,.95);
      }
      segmentLine(c,point(start,10.3),point(end,10.3),'#e79741',1.2);
      c.restore();
    },true);
  }
}
function trench(c,p,s,site,add,visible,street){
  const l=distance(site.a,site.b),d=site.width/2;
  const at=(t,n,z=0)=>p(...offset(site,t,n),z);
  const signal=s.traffic?.workSignal?.(site);
  function strip(a,b,w,z,color){
    const verts=[at(a,-w,z),at(a,w,z),at(b,w,z),at(b,-w,z)];
    if(!street||verts.every(pt=>pt[2]>.8))shape(c,verts,color);
  }
  if(!visible(...site.a,135)&&!visible(...site.b,135))return;
  for(let j=0;j<l-.01;j++){
    const end=Math.min(l,j+1);
    strip(j,end,d+.13,.02,'#a97f56');strip(j,end,d-.2,.03,'#654c41');
    strip(j,end,.24,.05,'#874e38');strip(j,end,.13,.06,'#cc7041');
    if(j%4===1)strip(j,end,d+.11,.1,'#685e57');
  }
  for(const t of [0,l/3,l*2/3,l]){
    for(const n of [-d,d]){
      const [x,y]=offset(site,t,n);
      if(!visible(x,y,22))continue;
      const [u,v]=p(x,y);
      add(x,y,()=>{
        c.save();c.translate(Math.round(u),Math.round(v));
        rect(c,-4,-2,9,3,'#3d3c41');rect(c,-3,-5,7,3,'#e76831');
        rect(c,-2,-8,5,3,'#ffe6bc');rect(c,-1,-11,3,3,'#f27c3d');
        if(s.night>.3&&(s.reduced||Math.sin(s.t*4+t)>.15))rect(c,-1,-13,3,2,'#ffe28a');
        c.restore();
      });
    }
  }
  for(const t of [0,l]){
    const [x,y]=offset(site,t,0),[u,v]=p(x,y);
    if(!visible(x,y,36))continue;
    add(x,y,()=>{
      c.save();c.translate(Math.round(u),Math.round(v));
      for(const m of [-7,7])rect(c,m,-13,2,13,'#574339');
      rect(c,-10,-14,21,8,'#352d31');rect(c,-9,-13,19,6,'#f6c25d');
      for(let i=-7;i<6;i+=6)for(let j=0;j<3;j++)rect(c,i+j*2,-13+2*j,3,2,'#482f2d');
      const lane=at(t,(signal?.side||1)*2);
      c.scale(lane[0]<u?-1:1,1);
      rect(c,-7,-21,15,7,'#d75c31');
      rect(c,-5,-18,10,1,'#fff3be');rect(c,2,-19,2,3,'#fff3be');rect(c,1,-20,1,5,'#fff3be');
      c.restore();
    });
    if(!signal)continue;
    // The stop board and the simulated alternating lane read the same signal.
    const approaching=t===0,active=approaching?signal.a:signal.b;
    const [lx,ly]=offset(site,t+(approaching?-1.8:1.8),signal.side*d);
    const [px,py]=p(lx,ly);
    if(!visible(lx,ly,44))continue;
    const colors=['#ff5144','#ffbc39','#4ad681'];
    add(lx,ly,()=>{
      c.save();c.translate(Math.round(px),Math.round(py));
      rect(c,-4,-3,9,4,'#2e3436');rect(c,-3,-4,7,2,'#ce8528');
      rect(c,-1,-17,3,14,'#4f5351');rect(c,0,-14,1,10,'#a8a89a');
      rect(c,-4,-31,9,19,'#c3752e');rect(c,-3,-30,7,17,'#202936');
      for(let i=0;i<3;i++){
        const y=-29+i*5;
        rect(c,-2,y,5,4,'#111c24');rect(c,-1,y,3,3,active===i?colors[i]:'#4c4642');
        if(active===i){
          rect(c,0,y,1,1,'#ffffb8');
          if(s.night>.4){
            c.save();c.globalAlpha*=.22;rect(c,-4,y-2,9,7,colors[i]);c.restore();
          }
        }
      }
      c.restore();
    });
    const stop=t+(approaching?-4:4),n=signal.side*(d+1.92);
    const a=at(stop,n-1.25,.03),b=at(stop,n+1.25,.03);
    if(!street||a[2]>.6&&b[2]>.6)segmentLine(c,a,b,'#efe3bf',1.55);
  }
  for(let j=0;j<l-1;j+=1.6){
    const side=(signal?.side||-1)*d;
    const a=at(j,side,1.01),b=at(Math.min(j+1.6,l),side,1.01);
    if(!street||a[2]>1&&b[2]>1)segmentLine(c,a,b,j%3.2<1?'#fce2a3':'#e67434',1.45);
  }
}

export function paintStreetscape(c,p,s,add,visible,cam,works,signs){
  for(const [x,y,no,name,suffix,rise=0] of signs){
    if(!visible(x,y,66))continue;
    const [u,v,d]=p(x,y);
    if(cam&&d>68)continue;
    const crosses=!cam&&Math.abs(u-s.screen[0])<24&&v>=s.screen[1]-2&&v<s.screen[1]+38+rise;
    const fade=crosses||Math.hypot(x-s.player.x,y-s.player.y)<3.2?.2:1;
    add(x,y,()=>{
      c.save();c.translate(Math.round(u),Math.round(v));c.scale(.86,.86);
      drawSign(c,no,name,suffix,s.night>.43,rise);c.restore();
    },false,fade);
  }
  for(const z of works.zones){
    trench(c,p,s,z,add,visible,cam);
    scaffold(c,p,s,z,add,visible,cam);
  }
}
export function stallArt(c,p,s,add,visible,stall){
  const {x,y,truck,open,name}=stall;
  if(!visible(x,y,82))return;
  if(truck)return foodTruck(c,p,s,add,stall);
  const [u,v]=p(x,y),night=s.night>.36;
  add(x,y,()=>{
    c.save();c.translate(Math.round(u),Math.round(v));
    if(!add.vehicle)c.scale(.84,.84);
    c.fillStyle='#15162150';c.beginPath();c.ellipse(0,0,19,3,0,0,7);c.fill();
    for(const a of [-11,10]){
      rect(c,a-2,-6,5,6,'#242634');rect(c,a-3,-5,7,4,'#242634');
      rect(c,a-1,-5,3,4,'#aeb0a2');rect(c,a,-4,1,2,'#665049');
    }
    rect(c,-17,-12,35,8,'#52373a');rect(c,-16,-11,33,6,'#237669');
    for(let i=-15;i<=14;i+=5){
      rect(c,i,-10,3,5,'#428771');rect(c,i,-10,1,4,'#69a478');
    }
    rect(c,-18,-14,37,3,'#85512d');rect(c,-18,-14,37,1,'#f4c787');rect(c,-16,-7,32,1,'#eab05b');
    if(open>0){
      const top=Math.round(-14-17*open);
      for(const a of [-16,15])rect(c,a,top,2,-top-14,'#553638');
      rect(c,-14,top,29,-top-14,night?'#975736':'#633e30');
      rect(c,-14,top+1,29,5,'#52352c');
      for(let i=0;i<7;i++){
        const x=-20+6*i;
        rect(c,x,top-3,6,5,i%2?'#ffedc5':'#d34b36');
        rect(c,x+1,top+2,4,1,i%2?'#e9bc82':'#873d32');
        rect(c,x+1,top-4,5,1,i%2?'#e1c18c':'#f5734d');
      }
      if(open>.65){
        rect(c,-14,top-11,29,8,'#223c40');word(c,name,0,top-5,6,'#ffe294',26);
        rect(c,-12,top-11,25,1,'#fab457');rect(c,-14,top+8,28,1,'#e0a661');
        for(let i=2;i<13;i+=4){
          rect(c,i,top+4,3,4,i===6?'#87322c':'#ca7037');rect(c,i,top+4,3,1,'#e8da9e');rect(c,i,top+6,1,2,'#ffd889');
        }
        for(let i=-12;i<=12;i+=6)rect(c,i,top+3,2,2,night?'#fffbc8':'#ead499');
        rect(c,-10,-20,9,6,'#454550');rect(c,-9,-19,6,4,'#9ba6a3');
        rect(c,-11,-21,11,2,'#dfded1');rect(c,-7,-23,3,2,'#474340');
        for(let a=3;a<=11;a+=4){
          rect(c,a,-18,3,4,'#e9c68b');rect(c,a,-18,3,1,'#fff4cd');rect(c,a,-17,2,2,'#98522d');
        }
        rect(c,-16,-19,3,5,'#d4813b');rect(c,-15,-20,2,2,'#fcd38c');rect(c,-16,-18,2,2,'#7da863');
        if(open>.72)chaiSteam(c,(_x,_y,z=0)=>[-6,-z*10],s,x,y,2.2);
      }
    }else{
      rect(c,-14,-20,29,6,'#486b68');rect(c,-10,-22,8,2,'#b98c63');
    }
    c.restore();
  });
}
