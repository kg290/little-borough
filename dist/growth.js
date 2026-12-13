import {street} from './street-art.js';
import {privateBuildings} from './apartments.js';
import {pix,line,poly,noise,iso} from './district-props.js';
import {sceneryOpacity} from './occlusion.js';

// Existing addresses keep the same doors, floor graph and collision all four days.
// Facade coordinates are native pixels relative to the structure's projected origin.
const projects=[
  {building:street.buildings.find(b=>b.id==='alder'),left:-88,y:44,right:36,door:-25,height:114,
    notice:[60.25,6.67],title:'Alder Court',notes:[
      'The masons are lifting reclaimed brick. The residents’ entrance under the scaffold is open.',
      'The patched brickwork is drying. A copper canopy is next on the list.',
      'The canopy is in place. The crew is fitting flower boxes and testing the new lights.',
      'The scaffolding is gone. The copper canopy shelters the front steps, and the balconies are in bloom.'
    ]},
  {building:privateBuildings.find(b=>b.id==='yard-30'),left:-49,y:24,right:27,door:-9,height:46,
    notice:[75.43,23.55],title:'Brick Kiln',notes:[
      'The old store is getting a brick front. The entrance stays open between the supports.',
      'The potters chose warm red bricks for the new kiln room. The next delivery is for the roof.',
      'The new roof is on. The last scaffold is still up while the potters hang their sign.',
      'A glazed pot hangs over the new brick arch. Sunlight reaches the workbenches through the tall windows.'
    ]}
];
const gardenNotes=[
  'Young climbing flowers have taken root beside the fountain. The gardener tied the first shoots to the trellis.',
  'The vines are halfway up the supports. Several new leaves have unfurled since yesterday.',
  'The buds are nearly open. A few petals are showing between the leaves.',
  'The trellis is full of flowers now. Bees move between the blossoms and the planters across the street.'
];
export function growthProgress(state){
  const day=Math.min(4,Math.max(1,Math.floor(state.day||1)));
  const hour=state.clockTime??state.time??12;
  return {day,step:Math.min(12,4*(day-1)+Math.max(0,Math.min(3,Math.floor(hour/6)))),
    working:day<4&&hour>=7&&hour<18};
}
const notices=Array.from({length:4},(_,i)=>{
  const entries=projects.map(({building,notice,title,notes})=>({
    id:'works-'+building.id+'-'+(i+1),x:notice[0],y:notice[1],action:'inspect',
    label:i===3?'Read the restoration plaque':'Read the work notice',noteTitle:title+' · Day '+(i+1),text:notes[i]
  }));
  entries.push({id:'climbing-flowers-'+(i+1),x:60.52,y:13.94,action:'inspect',label:'Inspect the climbing flowers',
    noteTitle:'Fountain garden · Day '+(i+1),text:gardenNotes[i]});
  return entries;
});
export function growthFeatures(state){return notices[growthProgress(state).day-1];}

const base=(p,x)=>Math.round(p.y+(x-p.left)*.5);
const inside=(view,u,v,w,h,b)=>!view||u+w>=view.left&&u-w<=view.right&&v+b>=view.top&&v-h<=view.bottom;
function stroke(g,x,y,u,v,c){line(g,[x,y],[u,v],c);}
function disk(g,x,y,r,c){
  for(let j=-r;j<=r;j++){
    const span=Math.floor(Math.sqrt(r*r-j*j));pix(g,x-span,y+j,2*span+1,1,c);
  }
}
function cached(map,key,w,h,x,y,paint){
  if(!map.has(key)){
    const image=document.createElement('canvas');image.width=w;image.height=h;
    const g=image.getContext('2d');g.translate(x,y);paint(g);map.set(key,image);
  }
  return map.get(key);
}
function masonry(g,p,l,r,height){
  const bricks=['#b65734','#a74936','#d5744b','#a95539','#b86947'];
  for(let x=l;x<r;x++){
    const y=base(p,x);
    pix(g,x,y-height,1,height,'#6d3d35');
    for(let k=1;k<height;k+=5){
      const joint=x-l+(k%2)*5;
      if(joint%10===0)continue;
      const col=bricks[Math.floor(noise(Math.floor(joint/10),k)*5)];
      pix(g,x,y-k-4,1,4,col);pix(g,x,y-k-4,1,1,'#e9975559');
    }
  }
}
function pallet(g,x,y){
  pix(g,x-11,y,22,3,'#4b3526');pix(g,x-10,y,19,1,'#d6a357');
  for(let k=0;k<3;k++)for(let n=0;n<3;n++){
    const u=x-10+n*6+k%2,v=y-3-k*3;
    pix(g,u,v,6,3,'#713728');pix(g,u,v,5,2,k%2?'#d86936':'#b55530');
    pix(g,u,v,4,1,'#f1a567');
  }
  for(const u of [x-7,x+5])pix(g,u,y-10,1,10,'#584135');
}
function workDeck(g,p,left,right,top){
  // Leave a three-tile clear opening through the lower scaffold.
  const tiers=Math.ceil(top/38),step=Math.round(top/tiers);
  for(let level=1;level<=tiers;level++){
    const z=level*step,a=base(p,left)-z,b=base(p,right)-z;
    for(let k=0;k<6;k++)stroke(g,left-2,a+k,right+2,b+k,['#f3c987','#d29b55','#6d462b','#a26b42','#583b2d','#372d2b'][k]);
    for(const h of [8,15]){
      stroke(g,left,a-h,right,b-h,'#473b36');
      stroke(g,left,a-h-1,right,b-h-1,'#d88935');
    }
    for(let x=left+5;x<right;x+=11){
      const y=base(p,x)-z;
      stroke(g,x-2,y-1,x+1,y+1,'#674532');pix(g,x,y-10,1,9,'#594844');
    }
  }
  const middle=(left+right)/2;
  for(const x of [left,middle,right]){
    const y=base(p,x);
    pix(g,x-2,y-top-17,4,top+17,'#382f30');
    pix(g,x-1,y-top-16,2,top+15,'#ada891');
    pix(g,x-1,y-top-16,1,top+15,'#efdeae');
    pix(g,x-4,y-1,9,3,'#554336');pix(g,x-3,y-3,7,2,'#978979');
    for(let z=0;z<top;z+=step){
      pix(g,x-3,y-z-6,6,4,'#572f1f');pix(g,x-2,y-z-6,5,3,'#dc8a32');
      pix(g,x,y-z-5,2,2,'#302f2d');
    }
  }
  for(const [a,b] of [[left,middle],[middle,right]]){
    for(let z=0;z<top;z+=step){
      const start=base(p,a)-z-4,end=base(p,b)-z-step+3;
      stroke(g,a,start,b,end,'#41342d');stroke(g,a+1,start,b+1,end,'#ebac52');
      stroke(g,a,start-step+6,b,end+step-6,'#60533e');
    }
  }
}
function dustSheet(g,p,l,r,high,low){
  for(let x=l;x<r;x++){
    const y=base(p,x)-high;
    const length=high-low+Math.round(3*Math.sin((x-l)/(r-l)*Math.PI));
    pix(g,x,y,1,length,x%8===0?'#49918bcd':'#195460cb');
    pix(g,x,y,1,1,'#bde6c9');pix(g,x,y+length,1,1,'#b8ba93');
    if(x%5===0)pix(g,x,y+length-3,2,2,'#d7af65');
    for(let j=2;j<length;j+=6)pix(g,x,y+j,1,1,'#a6cbc337');
  }
}
function crane(g){
  // Narrow lattice mast, counterweight and pulleys above the working facade.
  const dark='#483930',iron='#a65b22',gold='#efaa37',lit='#ffe395';
  for(const x of [74,86]){
    pix(g,x,-212,4,295,dark);pix(g,x+1,-211,2,294,gold);
    pix(g,x-2,82,8,4,dark);pix(g,x-1,82,6,1,lit);
  }
  for(let y=-208;y<78;y+=13){
    stroke(g,77,y,86,y+12,dark);stroke(g,78,y,87,y+12,gold);
    stroke(g,77,y+12,86,y,iron);pix(g,76,y,12,2,iron);pix(g,76,y,12,1,lit);
  }
  for(const [x,y] of [[-86,-202],[31,-202],[141,-202]]){
    stroke(g,81,-236,x,y,'#442e24');stroke(g,82,-236,x+1,y,'#ebae55');
  }
  for(let x=-101;x<144;x+=12){
    stroke(g,x,-192,x+6,-201,dark);stroke(g,x+1,-192,x+7,-201,gold);
    stroke(g,x+6,-201,x+12,-192,iron);
  }
  for(const y of [-203,-192]){
    pix(g,-102,y,255,4,dark);pix(g,-101,y,253,2,gold);pix(g,-101,y,253,1,lit);
  }
  pix(g,78,-237,7,36,iron);pix(g,79,-237,4,36,gold);pix(g,80,-240,3,4,'#ff6b39');
  pix(g,119,-189,32,18,dark);pix(g,120,-188,30,13,'#7c7769');
  for(let i=0;i<4;i++)pix(g,121+i*7,-186,5,10,'#aea289');
  pix(g,60,-191,32,22,dark);pix(g,61,-189,29,16,gold);pix(g,63,-187,25,10,'#244150');
  for(let x=64;x<86;x+=8){pix(g,x,-186,6,8,'#739799');pix(g,x,-186,5,2,'#cddfc9');}
  for(let x=65;x<89;x+=7)stroke(g,x,-172,x+3,-169,'#ffc14f');
}
function hoist(g,day,t){
  const x=-68+Math.round(17*Math.sin(t*.39)),y=-153+Math.round(63*(1+Math.cos(t*.46)));
  pix(g,x-6,-191,13,6,'#5c4329');pix(g,x-5,-190,11,3,'#edb150');
  for(const dx of [-2,2])pix(g,x+dx,-186,1,186+y,'#382d2a');
  pix(g,x-3,y,7,6,'#412c1d');pix(g,x-2,y+1,5,4,'#ffbe47');
  for(const dx of [-11,11])stroke(g,x,y+6,x+dx,y+29,'#302820');
  if(day===1)pallet(g,x,y+28);
  else for(let j=0;j<4;j++){
    pix(g,x-14,y+19+j*3,28,3,'#345552');pix(g,x-13,y+19+j*3,26,1,'#b9ddae');
  }
}

function mason(g,p,t,last){
  const x=last?-74:-62+Math.round(7*Math.cos(.49*t)),y=base(p,x)-39;
  for(const dx of [-4,2]){
    pix(g,x+dx,y-12,4,11,'#263742');pix(g,x+dx+1,y-11,2,8,'#3e5a67');
    pix(g,x+dx-1,y-3,6,3,'#332627');
  }
  pix(g,x-6,y-23,13,12,'#4b3429');pix(g,x-5,y-22,11,10,'#ce5625');
  pix(g,x-5,y-17,11,2,'#ffdc52');pix(g,x-1,y-22,2,10,'#ffe27e');
  pix(g,x-5,y-31,10,10,'#3e251f');pix(g,x-2,y-28,8,6,'#d88c60');pix(g,x+3,y-27,1,2,'#1a1c22');
  pix(g,x-6,y-33,12,5,'#d27b25');pix(g,x-4,y-34,8,5,'#ffb62f');
  pix(g,x-5,y-33,6,2,'#fff4a5');pix(g,x-7,y-29,16,2,'#f5a423');
  const lift=Math.round(3*Math.cos(t*3));
  for(let k=0;k<4;k++)stroke(g,x+4,y-21+k,x+10,y-20+lift+k,k===0?'#201d21':'#4c6470');
  stroke(g,x+10,y-17+lift,x+12+lift,y-26+lift,'#493025');
  pix(g,x+10+lift,y-26+lift,6,3,'#756c58');pix(g,x+10+lift,y-26+lift,6,1,'#bec8b5');
  pix(g,x+9,y-19+lift,4,4,'#ecb378');
}
function canopy(g,p){
  for(let x=p.door-24;x<=p.door+24;x++){
    const y=base(p,x)-48;
    for(let k=0;k<10;k++){
      const stripe=Math.floor((x-p.door+24)/5)%2;
      pix(g,x-k,y+k,2,2,stripe?'#438877':'#256259');
    }
    pix(g,x-9,y+9,1,6,'#153e38');pix(g,x-9,y+9,1,1,'#efbb72');
    if(x%5===0){pix(g,x-10,y+14,3,3,'#a77246');pix(g,x-9,y+15,2,1,'#fff3a0');}
  }
}
function garland(g,x,y,width,dy,lit){
  for(let j=0;j<width;j++){
    const v=y+dy*(j/width)+5*Math.sin(j/width*Math.PI);
    pix(g,x+j,v,1,1,'#392f2b');
    if(j%6===1){
      pix(g,x+j-1,v+1,3,4,'#b27d4a');pix(g,x+j,v+2,2,2,lit?'#fff7aa':'#ffdc92');
      if(lit)disk(g,x+j,v+3,5,'#ffd95724');
    }
  }
}
function flowerBox(g,x,y,width,snow){
  for(let j=0;j<width;j++){
    const h=y+j*.47;
    pix(g,x+j,h,1,5,'#733e30');pix(g,x+j,h,1,1,'#f09d61');
    const leaf=3+noise(j,x)*6;
    pix(g,x+j,h-leaf,2,leaf,snow?'#7bada5':'#30673e');
    if(j%2)pix(g,x+j,h-2,2,3,snow?'#e1f2ee':'#7eab45');
    if(j%3===1){
      disk(g,x+j,h-leaf,2,snow?'#d6ecf4':j%2?'#d54665':'#f39e48');
      pix(g,x+j-1,h-leaf-1,2,1,'#ffebbf');
    }
  }
}
function workNotice(g,x,y,day){
  pix(g,x,y,13,12,'#462e24');pix(g,x+1,y+1,11,10,day<4?'#f7dc9a':'#d6a758');
  pix(g,x+2,y+2,9,2,day<4?'#a13425':'#386152');
  for(let i=0;i<3;i++)pix(g,x+3,y+5+i*2,7-i,1,'#644633');
}
function renovate(g,p,day,snow,lit){
  if(day<3)crane(g);
  if(day===1){
    dustSheet(g,p,p.left,p.right,114,46);
    dustSheet(g,p,p.door+18,p.right,45,3);
    masonry(g,p,p.door+25,p.right,14);
  }
  if(day<3){
    const left=p.door-21,right=p.door+21;
    workDeck(g,p,p.left,left,p.height);
    workDeck(g,p,right,p.right,day===1?p.height:76);
    for(const z of [38,76,...(day===1?[114]:[])]){
      for(let k=0;k<4;k++)stroke(g,left,base(p,left)-z+k,right,base(p,right)-z+k,k===0?'#dfab54':'#7b5030');
    }
    if(day===2)dustSheet(g,p,p.left,left,76,45);
    pallet(g,p.left+9,base(p,p.left+9)-1);
    pallet(g,p.right-13,base(p,p.right-13)-39);
  }
  if(day>=3){
    canopy(g,p);
    for(const [x,y] of [[-47,-10],[-47,-73]])flowerBox(g,x,y,41,snow);
    if(day===3)workDeck(g,p,p.left,p.door-21,38);
    else{
      for(const x of [-80,6]){
        const h=base(p,x);
        for(const z of [14,45,77,109])flowerBox(g,x,h-z,20,snow);
      }
      for(let j=0;j<3;j++)garland(g,-81+39*j,-111+14*j,39,14,lit);
    }
  }
}
function kiln(g,p,day,snow,lit){
  if(day===1)dustSheet(g,p,p.left,p.right,48,28);
  if(day>=2){
    masonry(g,p,p.left,p.door-13,41);masonry(g,p,p.door+13,p.right,41);
    for(const x of [p.left+7,p.right-17]){
      for(let j=0;j<12;j++){
        const y=base(p,x+j)-33;
        pix(g,x+j,y,1,28,'#573025');pix(g,x+j,y,1,3,'#e6bb74');
        if(j>1&&j<10)pix(g,x+j,y+5,1,19,j===5||j===6?'#714535':lit?'#ffbf59':'#b2d0be');
        pix(g,x+j,y+15,1,2,'#664138');pix(g,x+j,y+26,1,2,'#edbd7c');
      }
    }
    for(let j=-13;j<=13;j++){
      const x=p.door+j,y=base(p,x),high=28+Math.sqrt(169-j*j);
      pix(g,x,y-high,1,high,'#5f3928');
      if(Math.abs(j)<11)pix(g,x,y-high+4,1,high-4,j%4===0?'#133e39':'#2d645b');
      if(Math.abs(j)<8)pix(g,x,y-high+6,1,11,lit?'#ffda7e':'#b7ccb1');
      pix(g,x,y-high-3,1,5,j%4===0?'#885539':'#f4c580');
    }
    pix(g,p.door+6,base(p,p.door)-10,3,3,'#f4c35d');
  }
  if(day<3){
    workDeck(g,p,p.left,p.door-15,38);workDeck(g,p,p.door+15,p.right,38);
    pallet(g,p.left+11,base(p,p.left+11));
  }else{
    // A folded copper roof follows the sloping ridge of the depot.
    for(let j=0;j<76;j++){
      const x=p.left+j,h=base(p,x)-45;
      for(let k=0;k<24;k++){
        const color=j%9===0?'#264a49':j%9===1?'#adb990':k<4?'#458582':'#33726a';
        pix(g,x+k,h-k*.88,2,2,snow&&k>4?'#c9e3eb':color);
      }
      pix(g,x,h,1,3,'#5b3c2f');pix(g,x,h,1,1,'#e8ad63');
    }
    if(day===3)workDeck(g,p,p.left,p.door-16,38);
    else{
      for(const x of [p.left+5,p.right-19])flowerBox(g,x,base(p,x)-6,15,snow);
      garland(g,p.left,-17,39,19,lit);garland(g,p.door,2,35,17,lit);
      const x=p.door-3,y=base(p,p.door)-42;
      disk(g,x,y,10,'#562c22');disk(g,x,y,9,'#eabb63');disk(g,x,y,8,'#214a41');
      disk(g,x,y+1,5,'#d97739');pix(g,x-3,y-5,6,5,'#dc7334');
      pix(g,x-4,y-5,8,2,'#fcd17c');pix(g,x-2,y+1,7,2,'#ffa354');
    }
  }
}
const structures=new Map();
function siteLayer(p,progress,state){
  const {day,working}=progress,b=p.building;
  const main=b.id==='alder',[u,v]=iso(b.x,b.y);
  const snow=state.season==='winter',lit=state.time<6||state.time>=18.5;
  const key=[b.id,day,snow,lit].join('/');
  const painter=main?renovate:kiln;
  const depth=b.x+b.y+(main?b.d-.01:b.sort+.01);
  return {depth,draw(g,point){
    if(!inside(state.view,u,v,160,242,115))return;
    const [px,py]=point(b.x,b.y),x=Math.round(px),y=Math.round(py);
    const image=cached(structures,key,300,368,112,246,c=>{
      painter(c,p,day,snow,lit);
      workNotice(c,main?-5:-49,main?60:5,day);
    });
    g.save();
    const person=state.player;
    if(person&&!state.seat&&depth>person.x+person.y){
      const [a,h]=point(person.x,person.y,state.riding?38:32);
      g.globalAlpha*=sceneryOpacity(image,a-x+112,h-y+246);
    }
    g.drawImage(image,x-112,y-246);
    if(main&&day<4&&working){
      const t=state.reduced?0:(state.t||0);
      g.translate(x,y);
      if(day<3)hoist(g,day,t);
      mason(g,p,t,day===3);
    }
    g.restore();
  }};
}

const crops=new Map();
const petals=[
  ['#aa3f55','#ed6982','#ffc4ad'],['#bb631e','#e9a22f','#ffe98d'],
  ['#714675','#be78b6','#f4bedc'],['#9b4b31','#ef7855','#ffd18b'],
  ['#47718a','#d6eaf6','#fffef2']
];
function blossom(g,x,y,v,r){
  const [shade,mid,tip]=petals[v];
  disk(g,x,y+1,r+1,shade);
  for(const [a,b] of [[-1,0],[0,-1],[1,0],[0,1]])disk(g,x+a*r,y+b*r,Math.max(1,r-1),mid);
  pix(g,x-r,y-r,2,1,tip);pix(g,x+1,y-r-1,1,2,tip);pix(g,x-1,y,2,2,'#ffd466');
}
const beds=street.props.filter(o=>['gardenBed','planter'].includes(o.kind)&&o.x>=street.bounds[0]).map(o=>{
  const wide=o.kind==='gardenBed',trellis=wide&&o.v%2===1;
  const [u,v]=iso(o.x,o.y);
  return {x:o.x,y:o.y,wide,trellis,u,v,colour:(o.v||0)%4,depth:o.x+o.y+o.sort+.01};
});
function grow(g,bed,step,type){
  const {wide,trellis}=bed,span=wide?35:23,scale=step/12;
  if(trellis){
    for(const x of [0,17,34]){
      pix(g,x,Math.round(x*.5)-35,3,34,'#69442d');
      pix(g,x,Math.round(x*.5)-35,1,31,'#d6a56c');pix(g,x-1,Math.round(x*.5)-35,5,2,'#d2ad72');
    }
    for(const z of [14,22,30]){
      stroke(g,0,-z,36,18-z,'#7b5136');stroke(g,0,-z-1,36,17-z,'#c99459');
    }
  }
  const count=wide?15:9;
  for(let j=0;j<count;j++){
    const row=j<Math.ceil(count/2)?0:1;
    const u=2+Math.round((j*5.41)%span),x=u-row*6,y=Math.round(u*.5)+row*6-3;
    const d=noise(j,type+1),h=Math.round(6+scale*((trellis?29:wide?20:16)-row*5)*(d*.32+.68));
    const leaf=type===4?'#528682':'#407444';
    stroke(g,x,y,x-1,y-h,'#254a32');stroke(g,x+1,y,x,y-h,leaf);
    for(let n=3;n<h-1;n+=4){
      const side=(j+n)%3===0?1:-1;
      stroke(g,x,y-n,x+side*4,y-n-3,leaf);
      pix(g,x+side*3-1,y-n-3,3,2,type===4?'#87b5b0':d>.4?'#8db13a':'#64913b');
      pix(g,x+side*4-1,y-n-4,2,1,type===4?'#e2efef':'#b8cd58');
    }
    if(step>=10+Math.floor(d*3))blossom(g,x,y-h,type,wide&&j%3===0?3:2);
    else if(step>=7+Math.floor(d*3))disk(g,x,y-h,2,petals[type][1]);
    else pix(g,x-1,y-h,3,2,'#b6c86d');
  }
}
function plantLayer(bed,step,state){
  const {u,v,depth,wide,trellis}=bed;
  const type=state.season==='winter'?4:state.season==='autumn'?1:bed.colour;
  const key=[wide,trellis,type,step].join('/');
  return {depth,draw(g,point){
    if(!inside(state.view,u,v,54,47,34))return;
    const [x,y]=point(bed.x,bed.y);
    const image=cached(crops,key,72,80,17,47,c=>grow(c,bed,step,type));
    const actor=state.player;
    if(actor&&actor.x+actor.y<depth&&Math.hypot(actor.x-bed.x,actor.y-bed.y)<4)g.globalAlpha*=.58;
    g.drawImage(image,Math.round(x)-17,Math.round(y)-47);
    if(step===12&&trellis&&type!==4&&state.time>=8&&state.time<17&&!state.reduced){
      const t=(state.t||0)+bed.x,a=x+13+Math.sin(t*1.9)*17,b=y-28+Math.cos(t*2.3)*6;
      pix(g,a,b,5,3,'#493527');pix(g,a+1,b,2,2,'#ffbb38');pix(g,a+2,b-1-Math.round(Math.sin(t*24)),3,2,'#dee7cb');
    }
  }};
}

export function growthLayers(state){
  const progress=growthProgress(state);
  const layers=projects.map(p=>siteLayer(p,progress,state));
  for(const bed of beds)layers.push(plantLayer(bed,progress.step,state));
  return layers;
}
