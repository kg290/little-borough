import {blockProps,line} from './baner-west.js';
import {glow} from './baner-canvas.js';
import {rect} from './baner-neighbour-details.js';

// Orchid Towers, residential outline 1467687769. Keep the two existing
// service drives: the one beside the guard room turns into the west loop.
// The shaded south apron outside the mapped compound includes the pool
// and tiled roof visible from above. Its exact dimensions are estimated.
const fence=[
  [[239.6,2.9],[264.32,4.39]],[[283.42,5.53],[284.93,5.62]],
  // Leave a pedestrian exit facing the open lane north of La Ratan.
  [[284.93,5.62],[291.98,-55.4]],[[292.58,-60.6],[297.6,-104.06]],
  [[297.6,-104.06],[246.76,-106.9]],
  [[246.76,-106.9],[241.08,-19.4]],[[240.42,-9.4],[239.6,2.9]]
];
const pool=[242,6.4,6,13],club=[250.5,7.6,12,7.6],booth=[273,3.69,2.5,1.21];
const carport=[250,-30,5.6,14];
export const orchidFixtures=[pool,club,booth,carport].map(rect);
export const orchidWalls=[
  ...fence,[[264.32,4.39],[268.56,4.63]],
  [[250.1,-12.9],[254.45,-12.9]],[[257.85,-87],[264.5,-87]]
].map(([a,b])=>[a,b,'orchid']);

function shape(c,col,...points){
  c.fillStyle=col;c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
  c.closePath();c.fill();
}
const trim='#d9c8a8',deep='#45374c',metal='#383d45',cream='#fdf1d2';
export function orchidGround(c,p,view){
  if(view.right<238||view.left>299||view.top>21||view.bottom< -108)return;
  const quad=(col,...v)=>shape(c,col,...v.map(([x,y])=>p(x,y)));
  const box=(x,y,w,d,col)=>quad(col,[x,y],[x+w,y],[x+w,y+d],[x,y+d]);
  const border=(x,y,w,d,t,col)=>{
    box(x,y,w,t,col);box(x,y+d-t,w,t,col);box(x,y,t,d,col);box(x+w-t,y,t,d,col);
  };
  function court(x,y,w,d,col){
    box(x,y,w,d,col);
    for(let i=1;i<w;i++)box(x+i,y,.09,d,'#3c2e2a37');
    for(let j=1;j<d;j++)box(x,y+j,w,.09,'#46363230');
    border(x,y,w,d,.22,trim);
  }
  // South approach to the gate. Keep 4 m clear where the drive rejoins
  // the east service lane. The red band leads to the club entrance.
  quad('#81925f',[238,2.85],[280,5],[278,21],[238,21]);
  court(240.9,5.2,8.2,15.3,'#d5c4a6');
  court(249.1,6.2,14.8,12.8,'#c19378');
  box(249.35,16.7,15.4,1.61,'#e3c8a3');
  quad('#bca38c',[264,4.1],[280,5],[278,19],[264,18.98]);
  for(let i=0;i<14;i++)box(264,5+i,13,.08,'#76412d41');
  for(const x of [268.8,272.96])box(x,4.51,.14,7.8,trim);
  for(let i=0;i<7;i++)box(269.28+i*.52,5.5,.22,1.5,cream);
  const [x,y,w,d]=pool;
  box(...pool,'#25889e');border(...pool,.26,'#d9eee4');border(x+.3,y+.3,w-.6,d-.6,.09,'#67c7d1');
  for(let i=0;i<6;i++)box(x+.41,y+.48+i*.4,w-.83,.13,'#8fdad1');
  for(const offset of [1.68,4.2]){
    box(x+offset,y+3,.1,d-4.35,'#07507a9c');
    box(x+offset-.39,y+d-1.35,.88,.14,'#07507a9c');
  }
  // Lawn, paved walks and exercise courts inside the residential plot.
  quad('#829362',[239,3.4],[285.4,6.2],[298.2,-104.6],[246.2,-107.5]);
  quad('#bba88f',[239.3,3.38],[285.28,6.12],[285.7,-5.3],[256.5,-6.8],[245.6,-4.78]);
  court(246.9,-14.8,10.3,9.1,'#c4ae92');
  box(247.8,-14.1,8.6,7.3,'#ac6251');
  box(248.2,-13.64,7.8,6.47,'#d7a156');
  for(let i=0;i<7;i++)box(248.75+i,-8.94,.68,.68,i%2?'#877094':'#528f88');
  court(249.3,-31,9,15.78,'#a59583');
  box(...carport,'#534c54');
  for(let i=0;i<6;i++)box(250,-30+2.8*i,5.6,.13,'#e9d6b2');
  court(257.22,-37.8,22.6,3.27,'#b6a48f');
  court(273.1,-71.5,10.9,22.1,'#c9bfa9');
  for(const y of [-70.9,-64.1,-57.3]){
    box(273.63,y,3.07,6.1,'#859356');border(273.63,y,3.07,6.1,.18,cream);
    for(let j=0;j<6;j++)box(278,y+j,5,.78,'#b2a08b');
  }
  // Full court with a central net, doubles sidelines and two service boxes.
  box(257.5,-94.4,7.27,14.8,'#4f8274');
  border(257.85,-93.72,6.56,13.44,.09,'#ece1bf');
  border(258.35,-93,5.56,12,.09,'#e2d9bb');
  for(const y of [-89,-85])box(257.9,y,6.4,.09,'#e2d9bb');
  for(const y of [-93.72,-85])box(261.09,y,.09,4.72,'#e2d9bb');
  court(257,-77.6,7.5,2.76,'#baad9c');
  function drive([x,y],[u,v]){
    const len=Math.hypot(u-x,v-y),a=(y-v)/len,b=(u-x)/len;
    const at=(t,d)=>[x+t*(u-x)+a*d,y+t*(v-y)+b*d];
    function strip(l,r,col){quad(col,at(0,l),at(0,r),at(1,r),at(1,l));}
    strip(-2.12,2.12,'#8d8985');
    for(const d of [-2,1.81]){
      strip(d,d+.17,'#e3cfad');
      strip(d+.2,d+.26,'#665c54');
    }
    strip(-.87,-.39,'#54463d12');strip(.48,.93,'#54463d12');
    for(let j=1;j<len;j++)quad('#39303c1a',at(j/len,-1.79),at(j/len,1.79),at((j+.07)/len,1.79),at((j+.07)/len,-1.79));
  }
  for(const route of [[[285.4,-50.1],[280.3,1.6],[278,20.5]],
    [[254.6,-97],[242.5,-11.6],[245.3,-4.8],[252.9,-1],[271.5,.7],[280.3,1.6]]]){
    for(let i=1;i<route.length;i++)drive(route[i-1],route[i]);
  }
  for(let i=0;i<3;i++)box(277.98,3.93+i*.4,3.72,.18,i===1?'#976253':'#ecdfbd');
  for(let i=0;i<7;i++)box(269.14+i*.5,-1.3,.3,3.94,'#eddfc3');
  for(let i=0;i<5;i++)box(269.07,2.81+i*.41,3.49,.29,i%2?'#e2d6ba':'#ac8975');
  for(const x of [243,248.9,255.6,263.7]){
    const y=2.69+(x-243)*.057;
    box(x-1.15,y-1.03,2.3,1.62,'#6c804a');
    border(x-1.15,y-1.03,2.3,1.62,.16,trim);
  }
}


export function paintOrchid(c,p,s,add,visible){
  if(!visible(268,-44,670))return;
  const night=s.night>.37,street=!!add.vehicle;
  const eye=street&&s.player?p(s.player.x,s.player.y)[2]:0;
  const lavender=night?'#685a76':'#baa2b9',plum=night?'#4c3c55':'#866581';
  const stone=night?'#67606a':'#9a9388',pale=night?'#9c9292':'#e6dbbf';
  const white=night?'#b8b8c2':'#fbf5e7',lit=night?'#ffcc78':white;
  const glass=night?'#b58055':'#506f79',shade=night?'#2d3544':'#344850';
  const step=(x,y,w,d,z,col)=>shape(c,col,p(x,y,z),p(x+w,y,z),p(x+w,y+d,z),p(x,y+d,z));
  const face=(x,y,u,v,z,h,col)=>shape(c,col,p(x,y,z),p(u,v,z),p(u,v,h),p(x,y,h));
  function box(x,y,w,d,z,h,col,side=plum,top=white){
    const u=x+w,v=y+d;
    const a=p(x,y,z),b=p(u,y,z),e=p(u,v,z),f=p(x,v,z);
    if(e[0]>f[0])face(x,v,u,v,z,h,col);
    if(a[0]>b[0])face(u,y,x,y,z,h,col);
    if(b[0]>e[0])face(u,v,u,y,z,h,side);
    if(f[0]>a[0])face(x,y,x,v,z,h,side);
    step(x,y,w,d,h,top);
  }
  // A gate, tree or pergola between the chase camera and the player should
  // clear the line of sight. In a car, cull anything crossing the near plane.
  function part(x,y,r,h,draw){
    if(!visible(x,y,Math.max(52,(h+r)*12)))return;
    const [u,v,d]=p(x,y);
    if(street&&d!=null&&(d>122||d<Math.max(r+1.5,eye*.57)))return;
    add(x,y,()=>{
      if(s.screen&&!s.selfie){
        const scale=v-p(x,y,1)[1];
        if((!street||d<eye)&&Math.abs(s.screen[0]-u)<r*scale+5&&v>s.screen[1]-6&&v-s.screen[1]<(h+r*.52)*scale)
          c.globalAlpha*=.2;
      }
      draw();
    },true);
  }
  function lettering(text,x,y,u,v,z,size,col,font='bold'){
    let a=p(x,y,z),b=p(u,v,z);
    if(a[0]>b[0])[a,b]=[b,a];
    const width=b[0]-a[0];
    if(width<11||Math.abs(a[1]-b[1])>width*1.6)return;
    const scale=p(x,y,z-1)[1]-p(x,y,z)[1];
    c.save();c.transform(1,(b[1]-a[1])/width,0,1,a[0],a[1]);
    c.font=font+' '+Math.max(4,Math.round(size*scale))+'px "Segoe UI",sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(text,width/2,0,width);
    c.restore();
  }
  function bulb(x,y,z){
    const [a,b]=p(x,y,z),size=Math.max(1,Math.round((p(x,y,z-.14)[1]-b)));
    if(night)glow(c,a,b,Math.min(22,size*5),'#ffa94293');
    c.fillStyle=lit;c.fillRect(Math.round(a-size/2),Math.round(b-size),size,size*2);
  }
  for(const [[x,y],[a,b]] of fence){
    const n=Math.ceil(Math.hypot(a-x,b-y)/3.55),dx=(a-x)/n,dy=(b-y)/n;
    for(let j=0;j<n;j++){
      const u=x+dx*j,v=y+dy*j,cx=u+.5*dx,cy=v+.5*dy;
      if(!visible(cx,cy,40))continue;
      const detail=!street||p(cx,cy)[2]<52;
      part(cx,cy,1.9,1.92,()=>{
        function wall(l,r,z,h,col){face(u+l*dx,v+l*dy,u+r*dx,v+r*dy,z,h,col);}
        wall(0,1,0,.3,stone);wall(0,1,.3,1.03,lavender);
        wall(.13,.94,.41,.92,plum);wall(.16,.93,.46,.89,pale);
        wall(0,1,1.03,1.15,white);wall(0,1,1.55,1.62,metal);
        if(detail)for(let k=1;k<11;k++)wall(k*.09,k*.09+.018,1.13,1.57,metal);
        else wall(0,1,1.13,1.55,'#41404a42');
        wall(0,.094,0,1.72,plum);wall(.025,.1,.15,1.73,pale);
        wall(-.01,.107,1.71,1.82,white);
        if(j%4===0)bulb(u,v,1.86);
      });
    }
  }
  // Recessed security cabin with a metal service window faces the pavement.
  part(274.25,4.29,1.55,3.66,()=>{
    box(...booth,0,1.04,stone,plum,pale);
    for(let i=0;i<6;i++)face(273,4.9,275.5,4.9,.09+.15*i,.12+.15*i,pale);
    box(...booth,1.04,2.77,glass,shade,white);
    for(const x of [273,273.94,274.64,275.36])face(x,4.9,x+.14,4.9,1.03,2.78,white);
    face(273,4.9,275.5,4.9,2.36,2.44,pale);
    face(273.22,4.9,273.79,4.9,1.25,1.86,cream);
    for(let i=0;i<3;i++)face(273.28,4.9,273.72,4.9,1.65-i*.12,1.69-i*.12,metal);
    box(272.82,3.55,2.84,1.5,2.73,2.97,pale,plum,white);
    bulb(274.4,4.91,2.55);
    lettering('SECURITY',273.3,5.05,275.19,5.05,2.85,.23,deep);
  });
  // Pedestrians keep a straight opening at x=271. The other portal spans
  // the full vehicle lane. The white cap rests on stepped lavender piers.
  for(const [x,y] of [[268.33,4.59],[272.82,4.88],[275.53,5.05],[283.38,5.5]]){
    part(x,y,.56,5.11,()=>{
      box(x-.39,y-.4,.78,.77,0,.64,stone,plum,pale);
      box(x-.3,y-.3,.6,.6,.64,4.52,lavender,plum,white);
      face(x-.15,y+.3,x+.15,y+.3,.72,4.18,pale);
      box(x-.39,y-.36,.78,.73,4.18,4.5,pale,plum,white);
      face(x-.11,y+.32,x+.11,y+.32,1.55,2.15,metal);
      bulb(x,y+.34,1.9);
    });
    if(night)add.light?.(x,y,3,'#ffc985',.48);
  }
  for(const [x,u,name] of [[267.9,273,''],[273,275.36,''],[275.36,283.87,'ORCHID TOWERS']]){
    const y=4.56+(x-267.9)*.06,v=y+.06*(u-x);
    part((x+u)/2,(y+v)/2,(u-x)/2+.3,5.38,()=>{
      face(x,y+.4,u,v+.4,4.42,5.31,white);
      face(x,y+.4,u,v+.4,4.42,4.55,plum);
      face(x,y+.4,u,v+.4,5.22,5.33,pale);
      shape(c,pale,p(x,y+.4,5.33),p(u,v+.4,5.33),p(u,v-.48,5.33),p(x,y-.48,5.33));
      if(name)lettering(name,x+.51,y+.4,u-.51,v+.4,4.89,.54,deep);
      for(let i=0;i<3;i++)bulb(x+(u-x)*(i+.5)/3,y+(v-y)*(i+.5)/3,4.38);
    });
  }
  part(266.25,4.51,1.98,2.74,()=>{
    box(264.32,4.02,3.78,.46,0,2.47,stone,plum,white);
    for(let i=0;i<14;i++)face(264.32,4.5,268.1,4.5,.16*i,.16*i+.032,'#3e37434f');
    face(264.75,4.52,267.67,4.52,.8,2.08,white);
    lettering('Orchid',265,4.52,267.4,4.52,1.64,.69,'#6a314f','italic bold');
    lettering('TOWERS',265.46,4.52,266.98,4.52,1.11,.25,deep);
  });


  const sprite=(x,y,draw)=>{
    const [u,v]=p(x,y);
    add(x,y,()=>{c.translate(Math.round(u),Math.round(v));draw();});
  };
  const {plant,park}=blockProps(c,p,s,add,visible,sprite);
  for(const [x,y,id,k,kind] of [
    [239.4,7.8,14,1.22],[239.1,15.9,5,1.42,'palm'],[241,19.65,35,1.12,'blossom'],
    [248.4,20.1,22,1.21,'palm'],[254.3,20.1,69,1.3],[261.5,20.32,71,1.24,'palm'],
    [264.8,7.7,25,1.02,'palm'],[275.76,16.3,5,1.38],[284.8,8.8,71,1.45],[283.4,17.7,81,1.55,'blossom'],
    [275.34,-68.3,72,1.23],[275.03,-60.7,8,1.33,'palm'],[275,-54.41,11,1.17,'blossom'],
    [243,2.7,15,.9,'palm'],[248.9,2.99,37,1.02,'palm'],[255.6,3.35,45,.91,'palm'],[263.7,3.83,25,.82,'palm'],
    [241.3,-2.9,18,1.16],[247.31,-9.9,12,.88,'blossom'],[247.6,-27,33,.85,'palm'],
    [257.65,-11.8,14,.9],[257.5,-25.9,22,.8,'palm'],[258,-31,8,.8,'palm'],
    [284.5,-8.8,3,.95,'palm'],[285,-14.8,15,1.2],[285.7,-28,16,1.31,'blossom'],
    [288.2,-39,27,1.01,'palm'],[287,-52,31,1.2],[290.8,-57,32,1.13,'blossom'],
    [275,-47.4,9,.79,'palm'],[282.75,-49.72,13,.76,'palm'],[287.1,-65.7,46,1.6],
    [293,-78.5,8,1.45],[292,-93,14,1.12,'palm'],[261.2,-100.6,11,1.63],
    [247.2,-92.6,7,1.22],[247.4,-81.7,43,1.42,'palm'],[245.5,-65.8,11,.95],
    [244.1,-55.6,22,.84,'palm'],[242.91,-41.61,11,1.22]
  ]){
    if(street&&p(x,y)[2]>112)continue;
    plant(x,y,id,k,kind);
  }
  for(const [x,y,a,d,n] of [[244.9,2.75,1.08,.06,15],[284.45,2.43,.16,-1.35,7],
    [257.4,-17,.04,-1.25,6],[273.5,-52,-.035,-1.2,8],[287.1,-53,.67,-.08,6],
    [240.35,6.2,0,1.04,12],[250.9,19.67,1.09,0,12],[265.1,6,.12,1.15,5]]){
    if(!visible(x+a*n/2,y+d*n/2,110))continue;
    for(let i=0;i<n;i++)plant(x+a*i,y+d*i,31+i,.48+i%3*.055,'bush');
  }
  for(const [x,y] of [[257.7,3.17],[247.22,-6.2],[257.31,-17],[279.9,-3.4],[285.66,-20],
    [287.07,-42],[281.98,-51],[273.6,-61],[260.75,-75.3],[255.1,-91.6],
    [249.5,6.5],[263.33,18.5],[275.75,7.6],[240.36,18.9]]){
    if(!visible(x,y,57))continue;
    if(night)add.light?.(x,y,4.3,'#f9cc8c',.52);
    part(x,y,.32,3.3,()=>{
      box(x-.12,y-.12,.24,.24,0,.55,stone);
      box(x-.05,y-.06,.1,.12,.52,2.97,metal,deep,plum);
      box(x-.17,y-.18,.34,.36,2.96,3.27,lit,lit,pale);
      box(x-.24,y-.24,.48,.48,3.27,3.38,deep,plum,stone);
      bulb(x,y,3.1);
    });
  }
  // Break the parking roof into bays. Each bay sorts against its own car.
  for(let i=0;i<5;i++){
    const y=-30+i*2.8;
    if(!visible(252.8,y+1.4,73))continue;
    if(i===1||i===4){
      for(let j=0;j<2;j++)park(253.3,y+.63+j*1.32,-1,.05,3+i+j);
    }else park(252.7,y+1.4,-1,.03,i+4,'car');
    part(252.8,y+1.4,3.2,3.28,()=>{
      for(const x of [250.15,255.26]){
        box(x,y,.16,.14,0,2.75,metal,shade);
        if(i===4)box(x,y+2.62,.16,.15,0,2.75,metal,shade);
      }
      box(249.84,y,5.96,2.8,2.72,2.94,lavender,plum,pale);
      for(let j=0;j<6;j++)step(249.86+j,y,.82,2.75,2.98,j%2?shade:glass);
      bulb(250.15,y+1.42,2.63);
    });
  }
  part(252.2,-12.9,2.65,2.73,()=>{
    for(const x of [250.1,254.45])for(const y of [-13.4,-12.4])
      line(c,p(x,y),p(x,-12.9,2.54),night?'#8f7452':'#b26632',2);
    line(c,p(250.1,-12.9,2.54),p(254.45,-12.9,2.54),night?'#ad995d':'#ffba54',2);
    for(const x of [251,252.9]){
      for(const u of [x,x+.66])line(c,p(u,-12.9,2.53),p(u,-12.91,.47),metal,.84);
      box(x-.04,-13.1,.77,.47,.42,.56,'#ae5936',deep,'#258c83');
    }
  });
  part(261.1,-87,3.62,1.68,()=>{
    face(257.85,-87,264.5,-87,.65,1.6,'#2d3f4096');
    for(const x of [257.85,264.5])box(x,-87.06,.12,.12,0,1.65,white);
    for(let i=0;i<24;i++)face(257.9+i*.274,-87,257.95+i*.274,-87,.65,1.6,shade);
    face(257.85,-87,264.5,-87,1.55,1.65,white);
  });
  // The water stays behind a waist-high safety rail. Only the highlights
  // move; the pool bed and stairs are cached with the paving.
  const frame=s.reduced?0:Math.floor((s.t||0)*3);
  const [left,top,w,d]=pool;
  for(let i=0;i<4;i++){
    const y=top+i*d/4;
    part(left+w/2,y+d/8,3.45,1.12,()=>{
      for(let j=0;j<9;j++){
        const x=left+.44+(j*1.65+i*.64)%4.42;
        step(x,y+.24+j*.28,.38+(j+frame)%4*.1,.084,.04,(j+frame)%3?'#b1f9ef83':'#00567571');
      }
      for(const x of [left,left+w]){
        box(x-.05,y,.1,.1,0,1.08,metal);
        line(c,p(x,y,1.03),p(x,y+d/4,1.03),pale,1.4);
        face(x,y,x,y+d/4,.18,1,'#bbebed44');
      }
    });
  }
  for(const y of [top,top+d])part(left+w/2,y,3.1,1.1,()=>{
    for(const x of [left,left+w/2,left+w])box(x,y,.1,.1,0,1.08,metal);
    line(c,p(left,y,1.03),p(left+w,y,1.03),pale,1.4);
    face(left,y,left+w,y,.18,1,'#bbebed44');
  });
  part(left+.93,top+d-1.15,1.12,1.02,()=>{
    for(const x of [left+.58,left+1.34]){
      line(c,p(x,top+d-.32,.08),p(x,top+d-.32,.92),pale,2);
      line(c,p(x,top+d-.32,.92),p(x,top+d-1.21,.76),white,2);
      line(c,p(x,top+d-1.21,.76),p(x,top+d-1.21,0),pale,2);
    }
    for(const z of [.22,.49])line(c,p(left+.58,top+d-1.21,z),p(left+1.34,top+d-1.21,z),white,1.5);
  });
  // Hip roof with overhanging terracotta tiles and a deep, shaded porch.
  const [a,b,width,depth]=club,u=a+width,v=b+depth;
  part(a+width/2,b+depth/2,7.6,5.4,()=>{
    box(...club,0,3.26,glass,shade,lavender);
    // Pool-facing windows sit between brick piers. Slatted screens shade
    // the corner bays while the two centre bays reflect the water.
    const side=p(u,v)[0]<p(u,b)[0]?u:a;
    const timber=night?'#754a3f':'#a76741',light=night?'#f4b872':'#e4ab6f';
    face(side,b,side,v,0,.75,stone);
    face(side,b,side,v,2.61,3.19,timber);
    for(let i=0;i<4;i++){
      const t=b+i*1.9;
      face(side,t+.1,side,t+1.8,.73,2.66,metal);
      face(side,t+.2,side,t+1.7,.86,2.53,night?(i===1?'#f8b976':'#635164'):'#739397');
      if(i===0||i===3){
        for(let j=0;j<7;j++){
          const r=t+.21+j*.24;
          face(side,r,side,r+.1,.85,2.55,timber);
          face(side,r,side,r+.04,.85,2.55,light);
        }
      }else{
        face(side,t+.2,side,t+1.7,2.15,2.54,'#11334459');
        face(side,t+.2,side,t+1.7,.86,1.13,'#25434e80');
        face(side,t+.93,side,t+1.02,.83,2.56,metal);
        face(side,t+.13,side,t+1.8,.72,.85,cream);
      }
      box(side-.13,t-.08,.26,.17,0,3.18,stone,pale);
      if(i===1||i===3)bulb(side,t,2.23);
    }
    const south=p(a,v)[0]<p(u,v)[0],y=south?v:b;
    for(let i=0;i<7;i++){
      const x=a+i*2;
      box(x-.11,y-.09,.22,.18,0,3.23,pale);
      if(i===6)continue;
      face(x+.11,y,x+1.9,y,2.26,2.4,metal);
      face(x+.11,y,x+1.9,y,2.4,3.2,shade);
      face(x+.12,y,x+1.88,y,1.93,2.28,'#162f4555');
      face(x+.24,y,x+.33,y,.65,2.28,'#fffeea6c');
      if(i!==3)face(x+.1,y,x+1.9,y,0,.65,stone);
      else box(x,y-.34,2,.68,0,.18,cream,plum,pale);
      line(c,p(x+.9,y,.6),p(x+.9,y,2.24),metal,1);
    }
    lettering('CLUB HOUSE',a+3.23,y,u-3.23,y,2.77,.42,lit);
    for(const x of [a+.35,u-.35])bulb(x,y,3);
    box(a-.48,b-.48,width+.96,depth+.96,3.16,3.4,deep,metal,plum);
    const roof=[p(a-.48,b-.48,3.4),p(u+.48,b-.48,3.4),p(u+.48,v+.48,3.4),p(a-.48,v+.48,3.4)];
    const ridge=[p(a+3.2,b+depth/2,5.35),p(u-3.2,b+depth/2,5.35)];
    const tile=night?'#713731':'#b24c32',edge=night?'#b36b51':'#ffab6d';
    for(let i=0;i<4;i++){
      const A=roof[i],B=roof[(i+1)%4];
      const C=ridge[i===0||i===1?1:0],D=ridge[i===1||i===2?1:0];
      if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<=0)continue;
      shape(c,i%2?(night?'#542e36':'#913c27'):tile,A,B,C,D);
      const point=([x,y],[u,v],t)=>[x+t*(u-x),y+t*(v-y)];
      for(let j=1;j<10;j++)line(c,point(A,D,j/10),point(B,C,j/10),'#3b171838',1);
      for(let j=0;j<=16;j++)line(c,point(A,B,j/16),point(D,C,j/16),'#ffbd822a',1);
      line(c,A,D,edge,1.4);line(c,B,C,edge,1.4);
    }
    line(c,...ridge,edge,2);
  });
}
