import {drawGreen} from './baner-green.js';

// South pavement, between 45 Baner Street and the Rajyog stop. Offsets are
// relative to the grass strip, with the blue site sheets 6.66 m farther back.
const vergeY=x=>.38*x+54.5;
const poles=[[-191,8.2],[-165,8.55],[-137,8.35],[-108,8.1]];

function cabinet(c,red,night){
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const a=red?5:10,h=red?15:21;
  const dark=red?'#702d27':'#465659',light=red?'#f18452':'#c9ccc2';
  r(-a-1,-3,2*a+2,3,'#706d63');r(-a-1,-3,2*a+2,1,'#b0a891');
  r(-a,-h,2*a,h-3,dark);r(-a+1,-h+1,2*a-3,h-5,red?'#bd3c2a':'#8e9e99');
  r(-a+1,-h+1,1,h-6,light);r(-a-1,-h-1,2*a+2,1,light);
  if(!red){
    r(-1,-h+1,1,h-5,dark);r(0,-h+1,1,h-5,light);
    for(const x of [-7,2])for(const y of [-19,-17,-7,-6])r(x,y,5,.7,dark);
    for(const x of [-2,1])r(x,-13,1,3,'#2e3839');
    r(6,-14,1,1,'#fbc552');r(7,-13,1,1,'#612c27');
  }else{
    r(-3,-6,5,1,dark);r(2,-12,1,3,'#e0c19b');
  }
  // Torn paper edges and printed colour bands on the metal doors.
  for(const [x,y,paper,print] of red?[[-4,-14,'#ffe588','#b72b63']]:
    [[-8,-15,'#eae4cb','#2a6491'],[2,-12,'#f8cf54','#ba282a']]){
    r(x,y,5,5,paper);r(x+1,y+5,2,1,paper);r(x,y,5,1,print);
    r(x+1,y+2,3,1,print);r(x+1,y+3,2,.5,'#45363c');r(x+3,y+4,1,1,'#fff4dd');
  }
  if(night)r(-a,-h-1,2*a,h+1,'#17223e66');
}

function line(c,a,b,color,w){
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=color;c.lineWidth=w;c.stroke();
}

export function verge(c,p,s,add,visible,panel,sprite){
  if(!visible(-148,0,550))return;
  const depth=add.vehicle&&s.player?p(s.player.x,s.player.y)[2]:0;
  const front=(x,y)=>!depth||p(x,y)[2]>=depth-1.2;
  const t=s.reduced?0:s.t||0;
  function plant(x,offset,k,id,kind='tree',lean=0){
    const y=vergeY(x)+offset;
    if(kind!=='bush')add.treeShade?.(x,y,k*.86);
    const foot=p(x,y);
    if(depth&&foot[2]<depth-1.2)return;
    sprite(x,y,()=>{
      if(depth)c.globalAlpha*=Math.min(1,(foot[2]-depth+1.2)/2.4);
      else if(s.screen&&Math.abs(foot[0]-s.screen[0])<33*k&&foot[1]>s.screen[1]&&foot[1]<s.screen[1]+58*k)c.globalAlpha*=.26;
      c.scale(k,k);
      // The leaning trunk points towards the road even in the reverse view.
      const tilt=lean?(foot[0]-p(x+.35,y-.93)[0])*lean/(foot[1]-p(x,y,1)[1]):0;
      if(kind!=='bush')c.transform(1,0,tilt+(s.reduced?0:.011*Math.sin(t*.89+id)),1,0,0);
      drawGreen(c,id,kind,s.night);
    },115);
  }
  for(const tree of [
    [-196,1.3,2.15,12,'neem'],[-186,.4,2.7,14,'rain'],[-177,1.3,2,11,'sparse'],[-172,-.5,2.42,3,'almond'],
    [-158,1,2.1,5,'neem'],[-149,.3,2.86,26,'rain',.27],[-142,1.1,1.54,3,'sparse'],
    [-132,.1,2.32,18,'gulmohar'],[-127,1.3,1.72,9,'neem'],[-112,.5,2.38,10,'mango'],[-105,1.1,1.92,2,'sparse'],
    [-190,14,2.68,30],[-178,10,2.21,17],[-167,18,3.08,32],[-155,12,2.65,10],
    [-140,17,2.7,11],[-128,11,2.25,21],[-116,16,3.04,20]
  ])plant(...tree);
  for(const x of [-189,-183,-181,-174,-156,-153,-146,-135,-134,-113,-110])plant(x,2+x%3*.36,.84,x,'bush');
  for(const [x,red] of [[-168.1,false],[-166.35,true],[-139.25,false],[-109.7,true]]){
    const y=vergeY(x)-.2;
    if(front(x,y))panel(x,y,red?12:22,g=>cabinet(g,red,s.night>.42),.935,.355);
  }

  // Depth-sort short spans separately so wires can pass behind the trees.
  for(let i=0;i<poles.length;i++){
    const [x,h]=poles[i],y=vergeY(x)-.85;
    if(front(x,y)&&visible(x,y,86))add(x,y,()=>{
      const base=p(x,y),top=p(x,y,h),k=(base[1]-top[1])/h;
      line(c,base,top,'#554f49',Math.max(1,k*.21));
      line(c,base,top,'#a89e89',Math.max(.55,k*.12));
      line(c,base,p(x,y,.94),'#6a6760',Math.max(1,k*.31));
      for(const z of [1.22,1.63,h-1.2,h-.22])line(c,p(x,y,z),p(x,y,z+.14),z<2?'#daaa42':'#36383b',Math.max(1.2,k*.27));
      line(c,p(x-.21,y+.56,h-.2),p(x+.21,y-.56,h-.2),'#4f4943',Math.max(.8,k*.11));
      for(const d of [-1,1])line(c,p(x+.16*d,y-.42*d,h-.2),p(x+.16*d,y-.42*d,h),'#282a31',Math.max(.8,k*.13));
    },true);
    if(!i)continue;
    const [u,z]=poles[i-1];
    for(let j=0;j<12;j++){
      const a=j/12,b=(j+1)/12,m=u+(x-u)*(a+b)/2,v=vergeY(m)-.85;
      if(!front(m,v)||!visible(m,v,90))continue;
      add(m,v,()=>{
        for(const d of [-1,0,1]){
          const at=t=>{
            const l=u+(x-u)*t;
            const height=z+(h-z)*t-(d?0:1.2)-4*t*(1-t)*(d?.82:1.45);
            return p(l+.16*d,vergeY(l)-.85-.42*d,height);
          };
          line(c,at(a),at(b),d?'#1e2128a6':'#181a20bd',d?.58:.84);
        }
      },true);
    }
  }
}
