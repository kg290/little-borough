import {face,fixtures,furnishings} from './baner-neighbour-details.js';

// Small street boards use the published place ID. A pin without a surveyed
// shop unit gets a wayfinding board on the shoulder, never a guessed tenant on
// the nearest apartment wall. The last pair of numbers follows the kerb.
const berry='#802c37',leaf='#165848',navy='#224265',plum='#582746',clay='#8e4028';
const ink='#1e282e',paper='#fff2ce',gold='#f3b860';
export const boards=[
  // The Ramsmruti lane is north of Biz Bay. Keep the corner clear by the coffee kiosk.
  ['ir-ze8pcabzg5','AM JUICE','CENTRE',leaf,-41.1,-98.5,.98,.17,'juice'],
  ['ir-ay5vctbc7j','PN PARATHA','HUB',clay,-37.8,-98,.98,.17,'paratha'],
  ['ir-kxxba582ag','ROLL POINT','',berry,-34.9,-97.5,.98,.17,'roll'],
  ['ir-zh5kr8t0dw','DAKSHINI','DOSA',leaf,-32,-97,.98,.17,'dosa'],
  // Baner Road and the service lane running past the hotel.
  ['ir-t317mqynk9','ANNA','DOSA',navy,87,59.6,.15,-.99,'dosa'],
  ['ir-n7ma7v2hvn','INDORILAAL','',berry,85.8,63.6,0.91,0.42,'rice'],
  ['ir-wn2t9p6jwb','HOTEL','ANNAPURNA',clay,121.5,82.5,.96,.3],
  ['ir-xgb2d7nz2a','SALAD','TUB',leaf,162.5,74.2,-.14,.99],
  ['local-mh99-baner','MH99','BURGERS',berry,172.9,132,-0.93,-0.37,'burger'],
  ['ov-425d2905-57b6-4ea2-90bb-83fd6503d759','YAA','RAWAJI',clay,196.1,139.5,-0.93,-0.37,'rice'],
  ['ir-batc0rp0vs','BAKES','by RJ',plum,267.8,7.5,.99,.11],
  ['ir-n95z773kwh','VANAKKAM','',leaf,127.8,226.4,0.35,-0.94,'dosa'],
  ['ir-57cgraqw11','HOTEL SWAD','MAHARASHTRACHA',berry,29.2,257.4,0.96,-0.27,'rice'],
  // Along the lane towards Modi Square.
  ['ir-0q1gjzgxyv','CHINESE STATION','& BIRYANI',berry,-31.9,-280.1,-0.41,-0.91,'wok'],
  ['ir-1nhf2bwnrh','HOT','PIZZA',navy,-41.6,-288.6,-0.41,-0.91,'pizza'],
  ['ir-8h1c4t5pxd','ROLLS','EAT',clay,-71.5,-261.2,-1,-0.01,'roll'],
  // West of Amar, by the DMart and hospital approaches.
  ['ir-nn1c67t52b','BHAGVATI','PRASADALAYA',clay,-93.6,106.7,0.94,0.34,'rice'],
  ['ir-yc6dc84dvs','ATITHI','PAN SHOP',leaf,-198.1,-19.4,-0.94,-0.33,'pan'],
  ['ir-f9446zg0rc','THE SOUTH','KITCHEN',plum,-188.2,-167.9,.99,.08,'dosa'],
  ['ir-h61zxzwrgh',"SAM’S",'KITCHEN',navy,-272.1,-2.78,0.14,-0.99,'cook'],
  ['ir-ebvae2wkme','A 1 JUICE','',leaf,-270.8,-126,-0.28,-0.96,'juice'],
  // The branches publish street addresses, without a confirmed shop bay.
  ['local-kidzee','KIDZEE','BANER',plum,141.9,8.5,-.15,.99],
  ['ov-755dc503-2c66-44a5-87e7-a89d81ac4ddc','TOOTHAASTU','DENTALAIRE',navy,105,252,.99,-.09],
  ['ov-884ca00d-e70a-4d84-926f-d304ab9859ad','AUHTEL','BHS',navy,117,-313,.05,.99]
];

const depth=1.55;
const seats=[[157,59],[156,76],[180,20.6],[180,31.5],[-54,-302],[-69,-303]];
const pots=[[154.7,59],[159.1,59],[153.9,76],[158.1,76],[162,79.5],
  [178.1,20.6],[182,20.6],[178,31.5],[182,31.5],[190.8,34.3],[170,28.7],
  [-56,-302],[-52,-302],[-71,-303],[-67,-303],[-49.3,-303.6],[-43.5,-98.5],[-30,-96.8]];
// Only fixed counters and benches obstruct movement. Loose boards share
// the walkable shoulder. Keep the approach on the open side of each hatch.
export const counterFixtures=fixtures({seats});
const aprons=[];
for(const [,,,,x,y,dx,dy,kind] of boards){
  if(!kind)continue;
  const at=(w,d)=>[x+dx*w+dy*d,y+dy*w-dx*d];
  counterFixtures.push({poly:[at(-1.4,0),at(1.4,0),at(1.4,depth),at(-1.4,depth)]});
  if(y>=-99&&y<=-97)continue; // The four lane stalls share one pad.
  const a=at(-2.3,1.85),b=at(2.3,1.85),c=at(2.3,-1.6),d=at(-2.3,-1.6);
  aprons.push({a,b,c,d,light:kind==='juice'||kind==='pan'||kind==='dosa'});
  pots.push(at(-1.88,.15),at(1.87,.54));
}

// Paver seams run parallel to each service lane; end the border before the
// carriageway. Keep the hotel approach open between the two seating areas.
export function counterGround(view,{path,line}){
  for(const {a,b,c,d,light} of aprons){
    if(view.right<a[0]-6||view.left>a[0]+6||view.bottom<a[1]-6||view.top>a[1]+6)continue;
    path(a,b,c,d,4,5,light?'#baa38c':'#ae8871');
    line(c,d,'#896952',2);line(b,c,'#d9b486',1.2);
  }
  if(view.right>149&&view.left<192&&view.top<83&&view.bottom>18){
    path([151,58],[166,59],[163.35,78],[151,77],13,10,'#ba9d84');
    path([152,65],[165,66],[164.3,71],[152,70],4,11,'#c9b399');
    line([166,59],[163.35,78],'#785b4c',1.5);
    path([172.2,61.4],[174.6,61.8],[169.5,82],[169.2,81.9],17,2,'#b59b89');
    path([178.5,18.8],[184.8,19.7],[182.5,31.9],[176.7,32],10,5,'#b08b72');
    path([176.7,32],[191.4,32],[191,36],[176.3,34.6],3,12,'#c2997a');
    line([178.5,18.8],[176.3,34.6],'#f3d3a5',1.3);
    for(let x=178;x<191;x+=1.35)line([x,34.55+.094*(x-176)],[x+.8,34.62+.094*(x-176)],'#784d39',1.4);
  }
  if(view.right> -44&&view.left< -28&&view.top< -93&&view.bottom> -102){
    path([-44,-102],[-28,-99],[-28,-94],[-44,-96.5],5,13,'#b19882');
    line([-44,-96.7],[-28,-94.2],'#674e44',1.35);
  }
  if(view.right> -74&&view.left< -48&&view.top< -297&&view.bottom> -317){
    path([-74,-316.3],[-49,-315.5],[-49,-310.9],[-74,-312.4],4,19,'#b69c83');
    path([-73,-304.8],[-49,-303.4],[-49,-298.6],[-73,-300],4,17,'#a4907d');
    line([-74,-312.4],[-49,-310.9],'#f9d2ab',1.5);
    line([-73,-304.8],[-49,-303.4],'#6f5646',1.5);
  }
}

// Front and return are drawn in one layer so depth sorting cannot detach
// the awning. Use the same projection as the panel for the two near corners.
function cover(c,p,x,y,dx,dy,colour,a,b,k){
  const u=(b[0]-a[0])*1.4,v=(b[1]-a[1])*1.4;
  const left=[a[0]-u,a[1]-v],right=[a[0]+u,a[1]+v];
  const top=([i,j])=>[i,j-35*k];
  const back=(f,z,d=depth)=>p(x+dy*d+f*dx,y-dx*d+f*dy,z);
  const side=back(0,0)[0]<a[0]?-1.4:1.4,front=side<0?left:right;
  face(c,colour,front,back(side,0),back(side,3.5),top(front));
  face(c,'#131f3170',front,back(side,0),back(side,3.5),top(front));
  face(c,'#bea78b',top(left),top(right),back(1.4,3.5),back(-1.4,3.5));
  face(c,'#755847',top(left),top(right),back(1.4,3.5,.2),back(-1.4,3.5,.2));
}

// The rendered panel is a sheared quadrilateral. Record its actual transform,
// including an opposite-side view, instead of looking up the nearest map pin.
export function registerBoard(add,id,origin,end,width,height,k){
  const dx=end[0]-origin[0],half=Math.abs(dx)*width/20;
  if(half<3||height*k<5)return;
  add.sign({id,x:Math.round(origin[0]),y:Math.round(origin[1]),half,
    height:height*k,slope:(end[1]-origin[1])/dx,depth:origin[2]});
}
export function onBoard(board,x,y){
  const dx=x-board.x,dy=board.y+dx*board.slope-y;
  return Math.abs(dx)<=board.half&&dy>=0&&dy<=board.height;
}

function paint(g,title,sub,colour,kind,lit,t){
  function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
  function text(name,y,w,size,c){
    g.font='bold '+size+'px "Segoe UI",sans-serif';
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(name,0,y,w);
  }
  const lamp=lit?'#ffe39c':paper;
  if(!kind){
    // Two-footed chalkboard, enamel blade or framed cream menu.
    const light=colour===leaf||colour===clay,blade=colour===navy||colour===plum;
    if(blade){
      r(-1.1,-8,2.2,8,ink);r(-4,-1,8,1,ink);
      r(-.7,-7,.7,6,'#a6ae9b');
    }else for(const x of [-9,8]){
      r(x,-25,1.8,25,'#512e20');r(x,-25,.7,24,'#d19861');
      r(x-.6,-1,3.2,1,ink);
    }
    const frame=blade?ink:'#74432f';
    r(-12,-24,24,blade?17:21,frame);
    r(-11,-23,22,blade?15:19,light?lamp:colour);
    r(-12,-24,24,.7,light?colour:gold);
    const fg=light?colour:lamp;
    text(title,sub?-18.5:-16.5,20,sub?5.6:6,fg);
    if(sub)text(sub,-13.5,20,4.6,fg);
    if(blade){r(-9,-10,18,.45,gold);return;}
    // Painted plate and steam. Decorative ticks stand in for small print.
    r(-8,-8,5,.45,fg);r(4,-8,4,.45,fg);
    r(-2.5,-8,5,1,fg);r(-1.5,-7,3,.9,fg);
    for(const x of [-1,1])r(x,-10,.55,1.5,fg);
    return;
  }
  const juice=kind==='juice',pan=kind==='pan',oven=kind==='pizza'||kind==='burger';
  const warm=kind==='cook'||kind==='wok'||kind==='rice';
  // Shade cloth and a deep counter are continuous along the service lane.
  r(-14,-35,28,35,ink);r(-13,-31,26,30,colour);
  r(-12,-23,24,14,lit?'#885136':'#48393a');r(-12,-22,24,1,lamp);
  r(-14,-35,28,1,gold);
  const name=sub?title+' '+sub:title;
  if(name.length>17){text(title,-32,26,3.9,lamp);text(sub,-28,25,3.7,lamp);}
  else text(name,-29.8,26,5.1,lamp);
  for(let i=0;i<7;i++){
    const x=i*4-14;
    r(x,-26,4,2,i%2?(warm?'#e0ac68':oven?'#d74a2a':gold):paper);
    r(x+.45,-24,3,1,i%2?'#ad6031':'#f7c780');
  }
  r(-14,-11,28,2,ink);r(-14,-11,28,.8,'#e8dbc3');
  r(-13,-8,26,6,'#1c233043');r(-12,-7,24,4,colour);
  for(let i=0;i<6;i++)r(i*4-11,-7,1,4,'#e8b38944');
  if(pan){
    // Glass jars, display packets and fresh betel leaves.
    r(-11,-18,22,.8,gold);r(-11,-13,22,.8,gold);
    for(let i=0;i<7;i++){
      const x=i*3-10;
      r(x,-21,2.2,3,i%2?'#b44f34':'#73ab4b');r(x,-21,2.2,.6,lamp);
      r(x,-16,2.2,3,'#9ab8b2');r(x,-15,2.2,2,i%2?'#e8b044':'#934331');r(x,-17,2.2,1,lamp);
    }
    r(-11,-14,9,3,'#388244');r(-10,-14,7,1,'#99c858');
  }else if(oven){
    // Hot plates or an oven with a tiled splashback.
    for(let i=0;i<4;i++)r(-11,-20+i*2,22,1.5,i%2?'#a6623d':'#88472d');
    r(-10,-19,13,8,ink);r(-9,-18,11,5,'#62332a');
    if(kind==='pizza'){
      for(let i=0;i<4;i++)r(-8+i*2,-15-i%2,1,2,'#f98833');
      r(-9,-14,10,2,'#e59845');r(-8,-14,8,1,'#f5d57c');
    }else for(const x of [-9,-3]){
      r(x,-16,5,4,'#e7ad54');r(x,-15,5,1,'#6d311b');r(x,-14,5,1,'#9acd57');
      r(x+1,-17,3,1,'#ffc37d');
    }
    r(5,-16,2.5,5,'#cb3d2b');r(8,-16,2.5,5,'#dda23e');
    r(6,-18,1,2,paper);r(9,-18,1,2,paper);
    for(let i=0;i<8;i++)r(-12+i*3,-7,2,2,i%2?lamp:ink);
  }else if(juice){
    r(-11,-15,12,4,'#b87e47');
    for(let i=0;i<7;i++){
      const x=-11+3*(i%4),y=i>3?-18:-16;
      r(x,y,2.6,2.7,i%3===0?'#db532c':i%3===1?'#aad151':'#ffc149');r(x+.8,y,.8,.9,lamp);
    }
    r(3,-14,7,3,ink);r(4,-21,5,7,'#9ad0ca');r(4.5,-18,4,4,'#ed9439');r(3,-21,7,1,ink);
  }else{
    r(-11,-13,12,2,'#20262c');r(-10,-13,9,.6,'#928d79');
    if(kind==='paratha'){
      for(let i=0;i<4;i++)r(-10+i%2,-14-i,7.5,.8,i%2?gold:'#ce7537');
    }else if(kind==='roll'){
      for(let i=0;i<3;i++){
        r(-10+3*i,-19+i%2,2.3,6,'#f1c373');
        r(-10+3*i,-16,2.3,3,paper);r(-10+3*i,-19,2.3,1,i%2?'#ba5a2f':'#7eab49');
      }
    }else if(warm){
      const wok=kind==='wok';
      r(-11,-16,10,1,lamp);r(-10,-15,8,2,wok?'#222934':'#adb7b4');
      r(-9,-14,6,1,wok?'#ff9442':'#687981');
      r(-10,-17,8,1,kind==='cook'?'#e6784f':'#f8cf7b');r(-8,-18,5,1,paper);
      if(wok)r(-3,-16,4,1,'#a58361');
      for(let j=0;j<4;j++)r(1+j*2.6,-21,2,3,j%2?gold:'#c45337');
      r(0,-18,11,1,'#996549');
    }else{
      for(let i=0;i<5;i++)r(-10+i,-14-i,8-i*1.5,1.2,i%2?'#f9d479':'#d89843');
    }
    for(let i=0;i<2;i++){
      const f=(i*.5+t*.45)%1;
      r(-8+4*i+Math.sin(f*4),-18-f*4,1,1.5,'#ffeecc88');
      const x=3+i*5;
      r(x,-16,4,5,'#aca99d');r(x-.5,-17,5,.9,paper);r(x+1,-16,.6,4,lamp);
    }
  }
}

export function streetBoards(c,p,s,add,visible,panel){
  const {bench,plant}=furnishings(c,p,s,add,visible);
  for(const seat of seats)bench(...seat);
  for(const [i,[x,y]] of pots.entries())plant(x,y,3635+i,.7+i%3*.13,'pot');
  for(const [id,title,sub,colour,x,y,dx,dy,kind] of boards){
    if(!visible(x,y,62))continue;
    if(kind)add.light?.(x,y,2.8,'#ffb851',.55);
    const other=kind&&p(x+dx,y+dy)[0]<p(x,y)[0];
    const a=other?x+dy*depth:x,b=other?y-dx*depth:y,u=other?-dx:dx,v=other?-dy:dy;
    panel(a,b,kind?28:24,g=>paint(g,title,sub,colour,kind,s.night>.27,s.reduced?0:s.t||0),
      u,v,kind?35:24,id,kind?(o,e,k)=>cover(c,p,a,b,u,v,colour,o,e,k):null);
  }
}
