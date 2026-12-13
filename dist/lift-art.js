import {font} from './trade-art.js';
import {iso as groundIso,line,pix,plane as groundPlane,poly} from './district-props.js';

const liveries={
  conservatory:{shell:'#43665a',edge:'#2b463f',light:'#a7b38a',door:'#84977c',shine:'#d7bf85',wood:'#927453',dark:'#594c3f',glass:'#68847c'},
  brass:{shell:'#4c716b',edge:'#344c4c',light:'#a9b2a0',door:'#a18864',shine:'#dec398',wood:'#a47755',dark:'#694b43'},
  steel:{shell:'#59747c',edge:'#344a55',light:'#a3b4b3',door:'#849c9b',shine:'#cbd6be',wood:'#86674f',dark:'#514a47'},
  wine:{shell:'#814e55',edge:'#513b46',light:'#b98878',door:'#ac876e',shine:'#efd1a0',wood:'#9a684d',dark:'#654448'}
};
const ink='#343b3e',gold='#c79b60',glint='#edcd8e',cached=new Map();
// Allow a standing passenger's head to clear the near lintel in this cutaway projection.
const height=z=>z>17?Math.round(17+(z-17)*1.32):z;
const iso=(x,y,z=0)=>groundIso(x,y,height(z));
const plane=(c,x,y,w,d,z,color)=>groundPlane(c,x,y,w,d,height(z),color);
function liveryFor(id){
  if(id==='greenhouse')return 'conservatory';
  if(['cinema','bakery','post','gazette'].includes(id))return 'wine';
  if(['station','clinic','workshop','chandlery'].includes(id))return 'steel';
  return 'brass';
}
export function liftGeometry(lift){
  const {x,y,w=2.65,d=1.65}=lift;
  return {cabin:[x+w*.45,y+d*.70],landing:[x+w*.5,y+d+.55]};
}
function face(c,axis,base,a,b,bottom,top,color){
  if(b<=a||top<=bottom)return;
  const at=(n,z)=>axis==='y'?iso(n,base,z):iso(base,n,z);
  poly(c,[at(a,bottom),at(b,bottom),at(b,top),at(a,top)],color);
}
function rod(c,from,to,color){line(c,iso(...from),iso(...to),color);}
function apertureFloor(c,w,d){
  plane(c,-.055,-.03,w+.13,d+.30,.05,ink);
  plane(c,.035,.02,w-.06,d+.21,.1,'#b6a480');
  plane(c,.15,.12,w-.30,d-.06,.15,'#776553');
  for(let n=.20;n<w-.16;n+=.28)plane(c,n,.17,.17,d-.36,.2,'#a08c69');
  for(let n=.14;n<w-.1;n+=.23){
    const xx=n,ww=Math.min(.13,w-n);
    plane(c,xx,d-.08,ww,.26,.4,n%1<.5?'#d3b77f':'#d8c495');
  }
  // The grooved sill and the two inlaid chevrons are on the walkable landing.
  for(let j=0;j<3;j++)plane(c,.10,d+.12+j*.052,w-.20,.022,.48,'#66675b');
  for(const yy of [d+.39,d+.61]){
    rod(c,[w*.5-.16,yy+.095,.2],[w*.5,yy-.09,.2],gold);
    rod(c,[w*.5+.16,yy+.095,.2],[w*.5,yy-.09,.2],glint);
  }
}
function rear(c,w,d,v){
  apertureFloor(c,w,d);
  const back=(a,b,bot,top,col)=>face(c,'y',0,a,b,bot,top,col);
  const left=(a,b,bot,top,col)=>face(c,'x',0,a,b,bot,top,col);
  const side=(a,b,bot,top,col)=>face(c,'x',w,a,b,bot,top,col);
  back(0,w,0,48,ink);left(0,d,0,48,v.edge);
  for(let i=0;i<4;i++){
    const a=.06+i*(w-.12)/4,b=.05+(i+1)*(w-.12)/4;
    back(a,b,2,46,v.wood);back(a+.025,b-.035,4,17,v.dark);
    back(a+.08,b-.09,5,15,v.wood);back(a,b,18,19,'#e0b886');
  }
  back(.22,w-.22,23,42,v.dark);back(.27,w-.27,24,41,gold);back(.34,w-.34,25,40,'#89a4a4');
  back(.42,w-.43,26,31,'#698a8e');
  for(const x of [.45,1.04,1.28])rod(c,[x,.01,26],[x+.49,.01,38],'#c1d0bb');
  back(.36,w-.36,39,40,'#d4d4b4');
  for(let j=0;j<3;j++){const a=.03+j*d/3;left(a,a+d/3-.04,3,45,v.wood);left(a+.07,a+d/3-.11,5,16,v.dark);}
  for(const x of [.16,w-.18])back(x,x+.08,11,15,v.dark);
  back(.12,w-.10,14,16,'#7e684f');back(.12,w-.10,15,16,glint);
  left(.16,d-.14,14,16,gold);
  plane(c,.02,.03,w-.04,.23,47,'#d8bc86');
  back(w*.30,w*.72,43,46,'#fff0b4');back(w*.38,w*.64,44,46,'#fff4cf');
  // The visible flank shows the riveted shaft casing; the passenger draws in front of this layer.
  side(-.025,d,0,49,v.edge);side(.04,d-.09,2,47,v.shell);
  for(const [bottom,top] of [[5,20],[23,41]]){
    side(.17,d-.18,bottom,top,v.edge);side(.22,d-.24,bottom+1,top-1,v.shell);
    side(.26,d-.26,top-2,top-1,v.light);
  }
  for(let y=.18;y<d-.09;y+=.37)for(const z of [3,44])pix(c,...iso(w,y,z),1,1,glint);
  if(v.glass){
    side(.31,d-.31,24,40,v.glass);
    for(const z of [25,32,39])rod(c,[w,.31,z],[w,d-.31,z],v.shine);
    for(const y of [.34,d*.50,d-.34])rod(c,[w,y,25],[w,y,39],v.edge);
    for(const y of [.35,d*.5]){const end=y+d*.5-.35;
      rod(c,[w,y,33],[w,end,39],v.light);rod(c,[w,y,39],[w,end,33],v.light);}
  }else{
    for(let z=26;z<37;z+=2){
      side(.39,d-.38,z-1,z,v.edge);side(.39,d-.38,z,z+1,'#6e9187');
    }
    side(.34,d-.33,8,17,v.dark);side(.4,d-.4,9,16,gold);side(.46,d-.46,10,15,v.edge);
    for(let y=.50;y<d-.42;y+=.13)side(y,y+.05,11,14,v.light);
  }
  for(const a of [.06,d-.15]){
    side(a,a+.05,3,46,v.light);
    for(const z of [5,21,42])pix(c,...iso(w,a,z),2,1,glint);
  }
  plane(c,-.04,-.055,w+.10,.27,49,v.light);
  plane(c,w-.18,.08,.26,d-.12,49,v.light);
}
function leaf(c,a,b,shift,d,v){
  const lo=Math.max(a,a+shift),hi=Math.min(b,b+shift);
  if(hi<=lo+.002)return;
  const section=(x0,x1,z0,z1,col)=>face(c,'y',d,Math.max(lo,x0+shift),Math.min(hi,x1+shift),z0,z1,col);
  const width=b-a;
  section(a,b,1,41,v.door);
  for(let n=0;n<7;n++){
    const x=a+width*(n/7);
    section(x,x+width*.075,2,40,[v.door,v.shine,'#ad987c','#c4af8c','#998a77',v.door,'#ad9f85'][n]);
  }
  section(a+.09,b-.09,5,37,v.dark);section(a+.14,b-.14,6,36,v.door);
  section(a+.18,b-.18,33,35,v.shine);section(a+.18,b-.18,7,8,'#b19b7a');
  const mid=a+width*.50;
  for(let j=-1;j<=1;j++){
    const s=mid+j*.185;
    section(s-.076,s+.076,10+Math.abs(j)*3,31-Math.abs(j)*3,v.dark);
    section(s-.025,s+.038,10+Math.abs(j)*3,30-Math.abs(j)*3,glint);
    section(s-.08,s+.08,19,22,'#94572f');
    section(s-.04,s+.04,20,21,'#ffe389');
  }
  if(v.glass){
    section(a+.13,b-.13,16,37,v.edge);section(a+.18,b-.18,17,36,v.glass);
    c.save();c.beginPath();
    const clip=[iso(lo,d,16),iso(hi,d,16),iso(hi,d,37),iso(lo,d,37)];
    clip.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.clip();
    const l=a+.19+shift,r=b-.19+shift,mid=(l+r)/2;
    for(const z of [18,26]){
      const corners=[[mid,z],[r,z+4],[mid,z+8],[l,z+4],[mid,z]];
      for(let i=1;i<corners.length;i++)rod(c,[corners[i-1][0],d,corners[i-1][1]],[corners[i][0],d,corners[i][1]],v.shine);
    }
    c.restore();section(a+.16,b-.16,15,17,v.shine);
  }
  section(a,b,1,4,'#937b62');section(a,b,3,4,v.shine);
  section(a,a+.055,1,41,ink);section(b-.045,b,1,41,'#5f5854');
}
function front(c,w,d,v,open){
  const faceFront=(a,b,lo,hi,col,y=d+.04)=>face(c,'y',y,a,b,lo,hi,col);
  const gap=.17,mid=w/2,travel=(mid-gap)*open;
  leaf(c,gap,mid,-travel,d,v);leaf(c,mid,w-gap,travel,d,v);
  for(const a of [-.045,w-.19]){
    faceFront(a,a+.24,0,47,v.edge);faceFront(a+.025,a+.155,2,46,v.shell);
    faceFront(a+.06,a+.105,5,44,v.light);
    faceFront(a-.015,a+.25,0,4,v.dark);faceFront(a-.015,a+.25,3,5,gold);
    faceFront(a-.025,a+.26,39,42,v.shell);faceFront(a-.025,a+.26,41,42,glint);
  }
  faceFront(-.085,w+.08,41,50,v.edge);faceFront(-.06,w+.06,43,49,v.shell);
  faceFront(-.08,w+.08,48,50,gold);faceFront(-.07,w+.07,49,50,glint);
  plane(c,-.095,d-.22,w+.19,.29,50,v.light);
  faceFront(-.10,w+.095,40,42,ink);faceFront(-.10,w+.095,42,43,gold);
  // A separate exterior call plate remains visible with either door fully retracted.
  const [x,y]=iso(w+.01,d-.53,22);
  pix(c,x-2,y-2,5,11,ink);pix(c,x-1,y-1,3,9,gold);pix(c,x,y,1,1,'#694e46');
  pix(c,x-1,y+2,3,3,open>.02?'#ffe8a0':'#b48f55');pix(c,x,y+3,1,1,open>.02?'#fff5c7':'#f3d69b');
  pix(c,x,y+6,1,1,v.dark);
}
function letters(c,word,x,y,col){
  for(const ch of word){
    const g=font[ch];
    if(g)for(let i=0;i<15;i++)if(g[i]==='1')pix(c,x+i%3,y+Math.floor(i/3),1,1,col);
    x+=4;
  }
}
function display(c,w,d,v,number,direction,moving){
  const [x,y]=iso(w*.5,d+.09,48),col=moving?'#ffe791':'#dfc17e';
  // The enamel display housing hangs above the jamb, clear of the door travel.
  pix(c,x-14,y-6,28,11,ink);pix(c,x-13,y-5,26,9,gold);pix(c,x-12,y-4,24,7,'#35484a');
  letters(c,'LIFT',x-11,y-3,'#eedcb0');pix(c,x+5,y-4,1,7,'#827457');
  letters(c,number,x+7,y-3,col);
  if(direction){
    const yy=direction>0?y-2:y+1,a=direction>0?1:-1;
    pix(c,x+11,yy,1,1,col);pix(c,x+10,yy+a,3,1,col);
  }
}
function sprite(key,w,d,paint){
  let img=cached.get(key);if(img)return img;
  const x0=Math.ceil(d*16)+8,y0=65;
  const cv=document.createElement('canvas');
  cv.width=x0+Math.ceil(w*16)+11;cv.height=y0+Math.ceil((w+d)*8)+12;
  const c=cv.getContext('2d');c.translate(x0,y0);paint(c);
  img={cv,x0,y0};cached.set(key,img);return img;
}
export function liftLayers(project,state,lift,hitSprites){
  if(!lift)return [];
  const {x,y,w=2.65,d=1.65}=lift,tag=liveryFor(lift.building),v=liveries[tag];
  const motion=state.lift,step=Math.round(16*Math.max(0,Math.min(1,motion?.openness||0)));
  const floor=String(motion?.floor??lift.floor??'G'),number=floor==='0'?'G':floor.slice(-1);
  const direction=Math.sign(motion?.direction||0),moving=Boolean(motion?.moving);
  const key=tag+'/'+w+'/'+d+'/',at=project(x,y),k=(project(x+1,y)[0]-at[0])/16;
  function draw(c,img){
    const left=Math.round(at[0]-k*img.x0),top=Math.round(at[1]-k*img.y0);
    c.drawImage(img.cv,left,top,img.cv.width*k,img.cv.height*k);
    if(hitSprites)hitSprites.push({id:'elevator',image:img.cv,left,top});
  }
  const backDepth=x+y+w*.5+.015,doorDepth=x+y+w*.5+d+.045;
  return [
    {depth:backDepth,draw(c){draw(c,sprite(key+'rear',w,d,g=>rear(g,w,d,v)));}},
    {depth:doorDepth,draw(c){
      draw(c,sprite(key+'doors/'+step,w,d,g=>front(g,w,d,v,step/16)));
      draw(c,sprite(key+'display/'+number+'/'+direction+'/'+moving,w,d,g=>display(g,w,d,v,number,direction,moving)));
    }}
  ];
}
