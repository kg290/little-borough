import {iso,pix,line,poly,plane,noise} from './district-props.js';
import {sceneryOpacity} from './occlusion.js';

// Paths meet the three long streets and the pier. Keep a clear strip on both sides of the lanes.
export function orchardMaterial(x,y){
  if(y>=37)return 'quay';
  if(Math.abs(x+60)<3||y>=-11&&y< -6||y>=8&&y<13||y>=24&&y<30)return 'stone';
  if(y>=30)return x< -60?'quay':y>=34&&y<36?'gravel':'garden';
  if(y< -11)return x< -60?'grit':'garden';
  if(x> -60&&y>=13)return 'brick';
  if(y>=0&&y<2||y>=18&&y<20)return 'gravel';
  if(x>=-70&&x< -68||x>=-52&&x< -50)return 'gravel';
  if(y>=13&&Math.hypot(x+69,y-17.5)<4.15)return 'gravel';
  return 'garden';
}

export function orchardGround(c,x,y){
  if(x< -76||y< -18||y>=39)return;
  const floor=orchardMaterial(x+.5,y+.5);
  if(floor==='garden'){
    for(const [dx,dy,a,b] of [[0,0,-1,0],[.93,0,1,0],[0,0,0,-1],[0,.93,0,1]]){
      if(orchardMaterial(x+.5+a,y+.5+b)==='garden')continue;
      plane(c,x+dx,y+dy,a?.07:1,b?.07:1,0,'#c1c28b');
    }
    // Groups of tiny daisies in the longer grass beside the paths.
    if(noise(x,y,3)>.57)for(let n=0;n<4;n++){
      const [u,v]=iso(x+.2+noise(x+n,y,1)*.57,y+.15+noise(x,y+n,2)*.68);
      pix(c,u,v,2,1,'#638656');pix(c,u,v-1,1,1,n%2?'#f6e3a2':'#ebeabe');
    }
  }else if(floor==='gravel'&&noise(x,y,7)>.66){
    const [u,v]=iso(x+.55,y+.6);
    pix(c,u-2,v,4,1,'#a89e7a');pix(c,u-1,v-1,3,1,'#e4d5a5');
  }
}

export function dressOrchard({row,prop,seat,inspect,solids}){
  row('yardhouse',[[-74.5,-16.84,1],[-67.9,-16.82,3],[-55.96,-16.7,2],[-75.06,29.85,0]]);
  row('washing',[[-73.6,-13.12,1],[-67.28,-13.15,3]]);
  row('gardenBed',[[-50.3,-16.43,3],[-47.25,-16.45,0],[-50.26,-13.96,1],[-47.3,-13.96,2],
    [-56.38,-4.71,1],[-53.58,-4.71,0],[-56.4,-2.48,2],[-53.61,-2.45,3],
    [-49.73,3.65,2],[-46.81,3.61,0],[-49.71,5.71,3],[-46.82,5.67,1],
    [-55.88,30.94,0],[-52.8,30.94,3],[-49.38,31.02,2]]);
  row('tree',[[-75.25,-12.01,1],[-69.46,-15.39,2],[-63.25,-15.55,1],[-51.23,-13.59,4],
    [-75.19,-5.04,3],[-62.96,-4.89,1],[-75.03,6.98,2],[-62.91,6.02,3],
    [-49.43,-4.04,0],[-45.06,-4.33,4],[-56,4.16,2],[-53.57,5.65,1],
    [-74.62,14.11,3],[-71.62,14.26,0],[-64.23,14.42,1],[-74.36,21.92,4],[-63.18,22.72,2],
    [-56.33,14.25,2],[-45.2,14.11,3],[-56.59,22.7,1],[-45.1,22.1,0],
    [-56.61,33.23,2],[-45.33,30.96,4],[-47.68,36.42,1]]);
  for(const [i,x] of [-73.5,-70.7,-67.12,-64.52].entries()){
    for(const [j,y] of [-4.26,-1.53,3.48].entries())prop('tree',x,y+i%2*.44,5+(i+j)%3);
  }
  row('basket',[[-72.69,-.55,1],[-66.45,2.82,0],[-64.82,3.59,2],[-56.23,-1.02,2],[-47.22,-2.81,1]]);
  row('iron',[[-73.97,7.21],[-72.62,7.21],[-66.57,7.21],[-65.22,7.21],[-56.32,7.36],[-48.67,7.36],[-47.32,7.36]]);
  prop('arch',-71.05,7.15);prop('board',-67.02,6.94,12);
  inspect('green-harvest',-66.84,7.91,'Read the harvest board','The chalk dates beside each apple variety stretch from the first week of summer to the end of autumn.');
  prop('drinkingTap',-63.93,1.88);prop('cart',-48.95,-2.15,1);
  seat('green-garden',-55.83,2.44,'Water drips from the end of a green hose. A robin hops through the mist.');
  // A public bandstand at the centre of a round gravel clearing.
  solids.push([-71.03,15.47,-66.97,19.53]);
  inspect('green-bandstand',-69,20.25,'Read the bandstand plaque','The orchard growers paid for the copper roof a sheet at a time. Each sheet bears a different family’s initials.');
  seat('green-lawn',-74.14,16.7,'The bandstand roof carries every note across the grass.');
  seat('green-elms',-65.55,16.72,'Light falls through the trees in patches over the broad steps.');
  row('planter',[[-73.6,19.92,0],[-66.11,20.14,2],[-71.94,22.42,2],[-67.47,22.41,1],[-55.22,23.4,1],[-48.19,23.37,0]]);
  row('market',[[-54.94,14.62,1],[-49.69,14.56,2],[-54.86,20.04,0]]);
  row('basket',[[-51.75,15.59,2],[-46.5,15.09,0],[-46.27,16.13,2],[-55.9,20.77,1],[-51.56,20.82,0]]);
  row('cafeSet',[[-48.92,20.68,1],[-46.58,22.08,0],[-53.34,36.32,1]]);
  prop('festoon',-53.33,18.39);prop('kiosk',-46.51,18.92,1);
  inspect('green-press',-53.5,16.65,'Check the juice stall','Small bottles stand in a basin of ice. The label on today’s batch reads Bramley and pear.');
  row('lamp',[[-75.06,-10.96],[-62.87,-11.12],[-56.95,-11.09],[-45.12,-10.94],[-75.21,7.84],[-62.83,7.69],[-56.94,7.63],[-45.28,7.52],
    [-72.01,19.14],[-65.99,19.01],[-62.8,24.29],[-56.95,24.37],[-45.21,24.27],[-75.29,29.54],[-63.01,29.69],[-56.93,29.63],[-70.19,40.41],[-45.16,37.75]]);
  row('beacon',[[-63.32,8.09],[-56.55,13.03]]);
  row('cargo',[[-67.09,30.29,1],[-64.89,30.42,2],[-67.05,31.68,4],[-74.55,34.83,0],[-72.46,35,3]]);
  prop('cart',-69.53,32.34,0);prop('crane',-64.5,36.22);prop('netRack',-74.61,37.24);
  row('quayPost',[[-75.34,38.36],[-71.33,38.38],[-66.55,38.39],[-62.2,38.36],[-57.28,38.27],[-51.26,38.26],[-45.16,38.36],[-70.32,42.08],[-67.62,42.08]]);
  seat('green-jetty',-69.96,40.71,'A cormorant surfaces in the wake of a boat. The jetty rocks gently under the bench.');
  seat('green-quay',-50.89,36.49,'The scent of fresh mint drifts down from the herb beds.');
  prop('rescue',-67.64,39.43);prop('workboat',-75.25,40.24,1,false);prop('boat',-54.69,40.42,2,false);
}

// The bandstand is drawn once per light state. Its weather vane moves independently.
const pavilions=new Map();
function bandstand(night,snow){
  const id=night+2*snow;
  if(pavilions.has(id))return pavilions.get(id);
  const image=document.createElement('canvas');
  image.width=140;image.height=148;
  const c=image.getContext('2d');c.translate(70,111);
  const ink='#3b4945',iron='#41605a',brass='#d6a54e',cream='#f7dca3';
  const corners=[[-1,-.4],[-.4,-1],[.4,-1],[1,-.4],[1,.4],[.4,1],[-.4,1],[-1,.4]];
  const ring=(r,h)=>corners.map(([x,y])=>[x*r,y*r/2-h]);
  const rim=(r,h,top,edge)=>{
    poly(c,ring(r,h),top);
    const points=ring(r,h);
    for(let i=0;i<8;i++)line(c,points[i],points[(i+1)%8],edge);
  };
  poly(c,ring(59,0).map(([x,y])=>[x+6,y+3]),'#33393053');
  for(let i=0;i<=9;i++)rim(i<4?56:53,i,'#cba77c',[ink,'#937b64','#bba88a','#e7d3a9','#806550','#9b7051','#af815c','#694a3c',cream,'#735037'][i]);
  for(let y=-20;y<=20;y+=4){
    const u=Math.min(49,Math.floor(70-Math.abs(y)*2));
    line(c,[-u,y-9],[u,y-9],'#ad8057');
    for(let x=-u+(y%3)*5+13;x<u;x+=23)line(c,[x,y-8],[x,y-6],'#b88960');
  }
  const foot=ring(48,10);
  for(let i=0;i<8;i++){
    const [x,y]=foot[i],[u,v]=foot[(i+1)%8];
    if(i!==5){
      for(let j=1;j<7;j++){
        const a=x+(u-x)*j/7,b=y+(v-y)*j/7;
        line(c,[a,b],[a,b-11],iron);pix(c,a-1,b-6,3,2,brass);
      }
      for(const [z,color] of [[2,iron],[10,ink],[11,brass],[12,cream]])line(c,[x,y-z],[u,v-z],color);
    }
    pix(c,x-2,y-44,5,45,ink);pix(c,x-1,y-42,3,41,iron);pix(c,x-1,y-42,1,41,'#acca9e');
    for(const z of [0,3,13,35,39]){
      pix(c,x-3,y-z-2,7,3,ink);pix(c,x-3,y-z-2,6,1,cream);pix(c,x-2,y-z-1,4,1,brass);
    }
    for(const d of [-1,1])line(c,[x,y-31],[x+d*8,y-41],iron);
  }
  for(let j=0;j<4;j++){
    const y=16+j*3,w=17+j*2;
    pix(c,-w,y,2*w,4,'#786454');pix(c,-w,y,2*w,2,'#dac196');pix(c,-w,y,2*w,1,'#f4ddb1');
  }
  for(const [h,edge] of [[50,ink],[51,cream],[52,brass],[53,ink],[54,iron],[55,ink]])rim(59,h,iron,edge);
  const eaves=ring(59,55),peak=[0,-86];
  const roof=['#517366','#588578','#43695f','#31544e','#456e65','#609481','#73ab8a','#669478'];
  for(let j=0;j<8;j++){
    const a=eaves[j],b=eaves[(j+1)%8];
    poly(c,[peak,a,b],roof[j]);line(c,a,b,ink);
    for(let k=1;k<=5;k++){
      const at=(p,t)=>[p[0]*t,peak[1]+(p[1]-peak[1])*t];
      const t=Math.sqrt(k/6);
      line(c,at(a,t),at(b,t),snow?'#e4ede4':'#2e534c7a');
      line(c,peak,at([a[0]+(b[0]-a[0])*k/6,a[1]+(b[1]-a[1])*k/6],1),'#a7c49c44');
    }
    line(c,peak,a,snow?'#ffffff':'#b4ce9c');
  }
  for(let i=3;i<8;i++){
    const a=eaves[i],b=eaves[(i+1)%8];
    for(let n=0;n<7;n++){
      const k=n/7,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k+6;
      pix(c,x-1,y,3,3,ink);pix(c,x-1,y,2,2,night?'#fff4b3':brass);
      if(night)pix(c,x-3,y-2,6,7,'#ffd16833');
    }
  }
  pix(c,-1,-104,3,20,ink);pix(c,-1,-103,1,18,brass);
  for(const [h,w] of [[85,11],[87,7],[90,5],[105,3]]){pix(c,-w/2,-h,w,3,ink);pix(c,-w/2,-h,w-1,2,brass);}
  pavilions.set(id,image);return image;
}

export function orchardLayers(project,state){
  const x=-69,y=17.5,[u,v]=iso(x,y),b=state.view;
  if(b&&(u<b.left-70||u>b.right+70||v<b.top-38||v>b.bottom+112))return [];
  const [a,d]=project(x,y),image=bandstand(state.time<6||state.time>=18.5,state.season==='winter');
  const left=Math.round(a)-70,top=Math.round(d)-111,depth=x+y+1.2;
  return [{depth,image,left,top,draw(c){
    const p=state.player;
    if(p&&depth>p.x+p.y){
      const head=project(p.x,p.y,state.riding?38:32);
      c.globalAlpha*=sceneryOpacity(image,head[0]-left,head[1]-top);
    }
    c.drawImage(image,left,top);
    const wave=state.reduced?0:Math.sin((state.t||0)*3)*2;
    const flag=[[72,9],[82,10+wave],[91,9+wave],[83,14+wave],[89,17+wave],[72,16]];
    poly(c,flag.map(([x,y])=>[x+left,y+top]),'#b5473a');
    line(c,[left+72,top+9],[left+86,top+10+wave],'#ffbd67');
  }}];
}
