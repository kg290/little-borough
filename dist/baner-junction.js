// The Baner Road intersection seen from the western approach. Model heights
// and offsets are estimates in map metres. Draw each support at its own depth.
import {ledPanel} from './baner-led.js';
const tau=Math.PI*2;
function line(c,a,b,width,color){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
}
function spot(c,x,y,r,strength){
  const bloom=c.createRadialGradient(x,y,0,x,y,r);
  bloom.addColorStop(0,'rgba(255,225,165,'+strength+')');
  bloom.addColorStop(1,'rgba(255,221,160,0)');
  c.fillStyle=bloom;c.fillRect(x-r,y-r,r*2,r*2);
}
function pillar(c,p,x,y,h,r,n){
  const a=p(x,y),b=p(x,y,h),scale=(a[1]-b[1])/h;
  const radius=Math.max(.55,r*scale);
  const paint=(offset,w,ink)=>line(c,[a[0]+offset,a[1]],[b[0]+offset,b[1]],w,ink);
  paint(0,2*radius,n?'#42414a':'#57554f');
  paint(-radius*.3,radius,n?'#726954':'#b7b29d');
  paint(-radius*.65,Math.max(.42,radius*.38),n?'#827662':'#e4dac0');
  return scale;
}
export function signalLight(t,side){
  const phase=(t+5)%32,active=side?phase>=22:phase<20;
  return active?(side?phase>30:phase>18)?1:2:0;
}

// The incoming edge ends at a mapped junction node. Stop short of it on
// the same lines as street traffic, but let vehicles already across continue.
export function distanceToRed(player,[x,y],t){
  const side=x===-39&&y===7.1&&player.y<y;
  const main=x===-43.1&&y===19.1&&player.x<x||x===-28.2&&y===35.5&&player.x>x;
  if(!(side||main)||signalLight(t,side))return Infinity;
  const gap=Math.hypot(x-player.x,y-player.y)-(side?1.85:10);
  return gap<-.001?Infinity:Math.max(0,gap);
}
function streetSignal(c,x,y,k,t,n,side){
  c.save();c.translate(x,y);c.scale(k*.72,k*.72);
  c.fillStyle='#554832';c.fillRect(-.35,-.15,.78,1.84);
  c.fillStyle='#202829';c.fillRect(-.32,-.11,.64,1.76);
  // The two approaches take turns. Short amber interval before each change.
  const light=signalLight(t,side);
  for(let i=0;i<3;i++){
    const y=i*.55+.19;
    c.fillStyle='#14181d';c.fillRect(-.36,y-.25,.7,.24);
    c.fillStyle=i===light?['#ff5231','#ffca35','#63eeae'][i]:['#683832','#634e29','#28483c'][i];
    c.beginPath();c.arc(0,y,.18,0,tau);c.fill();
    if(n&&i===light)spot(c,0,y,1.1,.45);
  }
  c.restore();
}
function highMast(c,p,x,y,n){
  const z=16.3,k=pillar(c,p,x,y,z,.17,n);
  const [u,v]=p(x,y,z);
  const at=(a,r,h)=>p(x+Math.cos(a)*r,y+Math.sin(a)*r,h);
  for(let i=0;i<8;i++){
    const a=i*tau/8,[l,b]=at(a,1.32,z+.3);
    line(c,[u,v],[l,b],Math.max(.7,k*.076),'#4b4843');
    line(c,at(a,1,z),at(a+tau/8,1,z),Math.max(.6,k*.051),'#686256');
    c.save();c.translate(l,b);c.rotate(Math.sin(a)*.42);
    c.fillStyle='#30343a';c.fillRect(-k*.215,-k*.26,k*.43,k*.52);
    c.fillStyle=n?'#fff3d6':'#878884';c.fillRect(-k*.15,-k*.15,k*.30,k*.34);
    if(n)spot(c,0,0,1.7*k,.34);
    c.restore();
  }
  line(c,[u,v],[u,v-1.2*k],Math.max(1,.065*k),'#656153');
  const [bx,by]=p(x,y);
  c.fillStyle=n?'#5b514b':'#9d917c';c.fillRect(bx-k*.38,by-k*.9,.76*k,.91*k);
  c.fillStyle=n?'#77706a':'#d2c5ac';c.fillRect(bx-k*.4,by-k*.91,.49*k,.87*k);
}

// Shared by the flat pavement, raised blocks and player vehicle footprint.
export function amarCrossing(x,pad=0){
  return x> -51-pad&&x< -27+pad||x>19-pad&&x<26+pad||x>109-pad&&x<116+pad;
}
export function amarMedian(roads){
  // Both surveyed carriageways bend by the pharmacy. Sample across the
  // road normal so the midpoint follows the bend, even at survey vertices.
  function edge(id){
    const road=roads.find(r=>r.id===id);
    const points=road?.poly.filter(([x])=>x>=-65&&x<=200);
    if(!points||points.length<2)return;
    const a=points[0],[u,v]=points.at(-1);
    const shift=road.width*.5*(v-a[1])/Math.hypot(u-a[0],v-a[1]);
    if(a[0]>u)points.reverse();
    return x=>{
      x+=shift;
      let i=1;
      while(i+1<points.length&&points[i][0]<x)i++;
      const [l,y]=points[i-1],[r,z]=points[i];
      return y+(x-l)*(z-y)/(r-l);
    };
  }
  const east=edge(239844585),west=edge(250162145);
  if(!east||!west)return;
  const half=.31,height=.09,center=x=>(east(x)+west(x))*.5;
  const blocked=(x,y)=>x>=-26.6&&x<156&&!amarCrossing(x)&&Math.abs(y-center(x))<=half;
  return {center,blocked,half,height};
}

function divider(c,p,add,n,{center,half,height:rise}){
  const at=(x,d,z)=>p(x,center(x)+d,z);
  function face(ink,...vertices){
    c.fillStyle=ink;c.beginPath();
    for(const [x,y] of vertices)c.lineTo(x,y);
    c.closePath();c.fill();
  }
  for(let i=0;i<166;i++){
    const x=-26.6+i*1.1;
    const u=x+(i%9===5?.89:1.055),mid=(x+u)*.5;
    if(amarCrossing(mid,(u-x)*.5))continue;
    add(mid,center(mid),()=>{
      const height=i%17===3?rise*.7:rise;
      const a=at(x,-half,height),b=at(u,-half,height),d=at(u,half,height),e=at(x,half,height);
      face('#28212764',at(x,-half,0),at(u,-half,0),at(u,half+.14,0),at(x,half+.14,0));
      for(const k of [-half,half]){
        face(n?'#4a4644':i%4===0?'#62574a':'#887967',at(x,k,0),at(u,k,0),at(u,k,height),at(x,k,height));
      }
      face(n?'#32333a':'#605347',at(x,-half,0),at(x,half,0),e,a);
      face(n?'#6a6460':i%4===0?'#ad9e84':'#c6b8a2',a,b,d,e);
    },true);
  }
}
function hoarding(c,n,shop,s,back=false){
  c.fillStyle='#696665';c.fillRect(-7,-41,14,42);
  c.fillStyle='#bdb7aa';c.fillRect(-6,-41,8,41);
  c.fillStyle=n?'#535158':'#d1c7ac';c.fillRect(-55,-102,110,67);
  c.fillStyle='#302b31';c.fillRect(-53,-100,106,62);
  if(back){
    c.fillStyle='#696969';c.fillRect(-52,-99,104,60);
    for(let x=-51;x<50;x+=17){
      line(c,[x,-99],[x,-39],2,'#343538');
      line(c,[x,-99],[x+17,-39],1.4,'#9f9d92');
    }
    for(const y of [-98,-69,-40])line(c,[-52,y],[52,y],2,'#343538');
    return;
  }
  c.fillStyle=shop?'#301e31':'#244c80';c.fillRect(-52,-99,104,60);
  if(shop){
    for(let i=0;i<5;i++){
      const u=(i-2)*20;
      c.strokeStyle='#d7a554';c.lineWidth=1;c.beginPath();c.arc(u,-98,8,0,Math.PI);c.stroke();
      c.fillStyle='#f1c977';c.fillRect(u-2,-90,4,6);c.fillRect(u-1,-84,2,3);
    }
    c.fillStyle='#922f4b';c.fillRect(-22,-77,44,15);
  }else{
    c.fillStyle='#e4b34a';c.fillRect(-48,-94,96,9);
    for(let i=0;i<5;i++){
      const x=-46+i*19;
      c.fillStyle=i%2?'#acc7d2':'#89aabe';c.fillRect(x,-81,17,22);
      c.fillStyle='#dec6a7';c.fillRect(x+6,-77,6,8);
      c.fillStyle='#302d36';c.fillRect(x+5,-79,8,4);
      c.fillStyle=i%2?'#284875':'#628eaf';c.fillRect(x+2,-69,13,10);
      c.fillStyle='#f7e3ad';c.fillRect(x,-57,17,2);
    }
  }
  c.textAlign='center';c.fillStyle='#fff2d3';c.font='bold 10px "Nirmala UI",sans-serif';
  c.fillText(shop?'PNG':'JEE    •    NEET',0,shop?-66:-45);
  if(shop){c.font='bold 7px Georgia';c.fillText('Generational Legacy',0,-52);}
  if(n)ledPanel(c,s,-52,-99,104,60,shop,shop?0:5);
  for(let i=-45;i<=45;i+=30){
    c.fillStyle='#383838';c.fillRect(i-1,-105,2,5);c.fillRect(i-4,-106,8,2);
    if(n)spot(c,i,-100,23,.62);
  }
}
export function junction(c,p,s,add){
  const n=s.night>.4,t=s.reduced?0:s.t;
  // A mast a few metres behind the character can fill the entire screen.
  // Let the close foreground pass out of view like nearby trees.
  const depth=add.vehicle?p(s.player.x,s.player.y)[2]:0;
  const fixture=(x,y,paint)=>{
    if(add.vehicle&&p(x,y)[2]<depth*.7)return;
    add(x,y,()=>paint(x,y),true);
  };
  fixture(-24,32.5,(x,y)=>highMast(c,p,x,y,n));
  add.light?.(-24,32.5,14,'#ffdd98',.34);
  for(const [x,y,arm,side] of [[-26.2,31.55,1,false],[-24.2,20.6,0,true],[-61,16,0,false]]){
    fixture(x,y,()=>{
      const h=arm?7.3:5.25,k=pillar(c,p,x,y,h,.105,n);
      line(c,p(x,y,.25),p(x,y,h),Math.max(.6,k*.14),n?'#977044':'#bc8b43');
      streetSignal(c,...p(x,y,5.12).slice(0,2),k,t,n,side);
      if(arm){
        const bx=x+2.1,by=y-5.5;
        line(c,p(x,y,h),p(bx,by,h),k*.16,'#584f44');
        line(c,p(x,y,h-.87),p(bx,by,h),k*.075,'#6d6352');
        streetSignal(c,...p(bx,by,h+.2).slice(0,2),k,t,n,false);
      }
    });
  }
  for(const [x,y] of [[-28,18],[-11.4,23.7],[4.3,34.7],[23,40.25],[33,43],[-11,50.8],[15,62.5]]){
    add.light?.(x,y,3.9);
    fixture(x,y,()=>{
      const k=pillar(c,p,x,y,3.55,.085,n),[a,b]=p(x,y,3.55);
      c.fillStyle='#39362d';c.fillRect(a-.14*k,b,.28*k,1.2*k);
      c.fillStyle=n?'#ffeac0':'#d9d4bd';c.beginPath();
      c.moveTo(a-.36*k,b-.54*k);c.lineTo(a+.36*k,b-.54*k);c.lineTo(a+.09*k,b);c.lineTo(a-.09*k,b);c.fill();
      c.fillStyle='#5b5548';c.fillRect(a-.38*k,b-.6*k,.76*k,.09*k);
      if(n)spot(c,a,b,2.3*k,.56);
    });
  }
  for(const [x,y,shop] of [[-6.5,54,true],[60,42,false]]){
    const [u,v]=p(x,y);
    if(n)add.light?.(x,y,6.8,shop?'#f5699c':'#78caff',.53);
    if(add.vehicle){
      // Face the two hoardings along the road, leaving a clear view across
      // the pavement to Fabindia and Food Farmaish.
      const a=shop?p(x+1.8,y-2.6):p(x-3,y-1.1),b=shop?p(x-1.8,y+2.6):p(x+3,y+1.1);
      if(Math.min(a[2],b[2])<depth*.7)continue;
      add(x,y,()=>{
        const k=(v-p(x,y,1)[1])*.096;
        if(Math.abs(b[0]-a[0])<k*4){
          line(c,[u,v],[u,v-101*k],Math.max(1,k*4),'#625f5e');return;
        }
        c.translate(u,v);c.transform((b[0]-a[0])/110,(b[1]-a[1])/110,0,k,0,0);
        hoarding(c,n,shop,s,b[0]<a[0]);
      },true);
      continue;
    }
    add(x,y,()=>{
      if(!add.vehicle&&Math.abs(s.screen[0]-u)<62&&v>s.screen[1]-10&&v<s.screen[1]+110)c.globalAlpha*=.2;
      c.translate(Math.round(u),Math.round(v));c.transform(1,shop?-.11:.04,0,1,0,0);hoarding(c,n,shop,s);
    });
  }
  // Long suspended wires are split for depth sorting across streets and facades.
  if(!add.vehicle)return;
  const median=s.traffic?.median;
  if(median)divider(c,p,add,n,median);
  const lamps=[2,47,92].map(x=>[x,median?.center(x)??43.08+x*.444,9.2]);
  for(const [x,y] of lamps){
    for(const side of [-1,1])add.light?.(x-1.5*side,y+3.4*side,7,'#ffdd9c',.31);
    fixture(x,y,()=>{
      const k=pillar(c,p,x,y,9.2,.082,n);
      for(const d of [-1,1]){
        const tip=p(x-.82*d,y+1.86*d,9.68);
        line(c,p(x,y,8.8),tip,Math.max(.55,k*.078),'#57544e');
        line(c,tip,p(x-.61*d,y+1.36*d,9.68),Math.max(.8,k*.2),n?'#ffd796':'#574f43');
        if(n)spot(c,tip[0],tip[1],1.6*k,.43);
      }
    });
  }
  for(const [[x,y,z],[a,b,h],sag] of [
    [[-74,2,10],[-26.2,31.55,7.3],1.1],[[-26.2,31.55,7.3],[56,54,10],1.45],
    [[-36,-24,12],[-26.2,31.55,7.3],1.35],[[-26.2,31.55,7.3],[-8,62,12],.93],
    [[-17,-8,13],[29,72,10],2.4],[[-17,-8,13.6],[29,72,10.35],2.15],
    [lamps[0],lamps[1],1.25],[lamps[1],lamps[2],1.35],
    [lamps[2],[138,100.43,10.4],1.75],
    [[138,100.43,10.4],[174,114.83,10.4],1.3],[[174,114.83,10.4],[204,126.9,10.4],1.2],
    [[204,126.9,10.4],[252,147.5,10.4],1.55],[[252,147.5,10.4],[288,161.95,10.4],1.38],
    [[288,161.95,10.4],[327,177.13,10.4],1.5],[[327,177.13,10.4],[361,187.43,10.4],1.34],
    [[288,161.95,10.4],[277.9,137.7,12.6],1.21],[[288,161.95,10.4],[277.7,180,13.1],1.23],
    [[327,177.13,10.4],[306.7,151.8,12.1],1.67],[[327,177.13,10.4],[323.8,192.5,15.7],1.27]
  ]){
    const at=t=>[x+(a-x)*t,y+(b-y)*t,z+(h-z)*t-4*sag*t*(1-t)];
    for(let i=0;i<16;i++){
      const l=at(i/16),r=at((i+1)/16),from=p(...l),to=p(...r);
      if(Math.min(from[2],to[2])<3||Math.max(from[1],to[1])<0)continue;
      fixture(...at((i+.5)/16).slice(0,2),()=>line(c,from,to,.53,'#2d293076'));
    }
  }
}
