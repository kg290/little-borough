import {rearPaving} from './baner-rear.js';

// Local survey coordinates in metres east and south of Amar Paradigm.
// The frontage follows the compound wall, the kerbs follow the road survey.
export const front=x=>24+.39*x;
// The marked centreline stays put. On the divided roads only the outer
// (left) kerb has space for a wider shoulder, away from the median.
export const baner=r=>r.name==='Gopal Hari Deshmukh Marg'||r.name==='Baner Road';
const openApproaches=new Set([
  52875949,60884951,944756385,944756614,944756617, // Baner flyover approaches
  276154595,327073035, // northern Balewadi High Street
  345742758,345742759,345742762,345742763 // Baner – Balewadi Road
]);
// Three farther stretches already meet the shopfronts at the old kerb.
const tightFrontages=new Set([52876683,1057239131,1483724519]);
export const roadShoulder=r=>r.oneway&&!r.bridge&&r.width>=8&&
  (baner(r)&&!tightFrontages.has(r.id)||openApproaches.has(r.id))?.6:0;
// Leave a full scooter length and a clear aisle outside the wall. The
// short southern return still meets the southwest corner of the compound.
export const westSlope=y=>y< -54?.275:y>0?.225:.17;
export const west=y=>y< -54?-19.08-(y+54)*.275:-28.26-y*westSlope(y);
export const parkingRows=[[-87,-51],[-31,5]];
export const scooterRows=[[-28,1],[-58,-48],[-94,-76]];
export const autoRows=[[-75,-59,4],[1.4,11.9,3]];
const wall=y=>[west(y),y];
const fence=x=>[x,front(x)];
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];

// The mapped width includes both shoulders. Ease back to the full
// section at the end of the scooter stand, before the restaurant lane.
export const westHalf=(y,width)=>4.25+(width/2-4.25)*Math.max(0,Math.min(1,(-y-98)/10))
  +Math.min(.9,Math.max(0,(y-8.6)*.15)); // Flare into Baner Road beyond the last stand.
export const roadExtent=(road,y,side)=>road.id===103404832?westHalf(y,road.width):
  road.width/2+(side<0?roadShoulder(road):0);

// Sample a cross section at a given x on Baner Road, or y on the side
// street. Convert normal distance to a horizontal/vertical offset, so a
// bend never changes the effective width of a lane.
function section(road,vertical,sign){
  const axis=vertical?1:0;
  const points=road.poly.slice();
  if(points[0][axis]>points.at(-1)[axis])points.reverse();
  return (t,d=0)=>{
    let i=1,end=points.length-1;
    while(i<end){
      const mid=(i+end)>>1;
      if(points[mid][axis]<t)i=mid+1;
      else end=mid;
    }
    const a=points[i-1],b=points[i];
    const slope=(b[1-axis]-a[1-axis])/(b[axis]-a[axis]);
    const v=a[1-axis]+(t-a[axis])*slope+sign*d*Math.hypot(1,slope);
    return vertical?[v,t]:[t,v];
  };
}

const layouts=new WeakMap();
export function amarLayout(roads){
  if(!layouts.has(roads)){
    const main=roads.find(r=>r.id===239844585),opposite=roads.find(r=>r.id===250162145);
    const side=roads.find(r=>r.id===103404832);
    if(!main||!opposite||!side)return;
    const north=section(main,false,-1),south=section(opposite,false,1),lane=section(side,true,1);
    const half=y=>westHalf(y,side.width);
    const layout={north,south,lane,half,mainWidth:main.width/2,oppositeWidth:opposite.width/2};
    // Shop aprons were drawn against a simplified median. Trim their
    // outer corners at the surveyed kerb without moving the buildings.
    const lip=.42; // Keep the painted kerbstones visible between apron and asphalt.
    const nearWidth=roadExtent(main,0,-1)+lip,farWidth=roadExtent(opposite,0,-1)+lip;
    const start=Math.max(main.poly[0][0],opposite.poly.at(-1)[0]);
    const end=Math.min(main.poly.at(-1)[0],opposite.poly[0][0]);
    layout.trimApron=point=>{
      const [x,y]=point;
      if(x<start||x>end)return point;
      const near=north(x,nearWidth);
      if(y>near[1]&&y<north(x)[1])return near;
      const far=south(x,farWidth);
      if(y<far[1]&&y>south(x)[1])return far;
      return point;
    };
    layout.surface=planSurface(layout,roadShoulder(main));
    layouts.set(roads,layout);
  }
  return layouts.get(roads);
}

export function amarGround(view,roads,brush){
  const front=view.left<40&&view.right> -60&&view.top<66&&view.bottom> -108;
  const rear=view.left<74&&view.right> -22&&view.top< -80&&view.bottom> -154;
  if(!front&&!rear)return;
  const layout=amarLayout(roads);
  if(!layout)return;
  if(front)for(const [kind,points] of layout.surface.layers)brush[kind](...points);
  if(rear)for(const [kind,points] of layout.surface.rear)brush[kind](...points);
}

// Project the 14 cm kerb faces before fog, traffic and people. Dropped
// crossings have no vertical face. The overhead camera uses the flat cap.
export function streetKerbs(c,cam,roads){
  const {project,focal,w,h,near}=cam;
  const edges=layouts.get(roads)?.surface.edges;
  if(!edges)return;
  c.save();
  c.fillStyle='#71675b';c.strokeStyle='#ebdec1';c.lineWidth=.9;
  for(const [x,y,u,v] of edges){
    const [a,b,d]=project(x,y);
    if(d<near||d>74||b>h+18||a< -36||a>w+36)continue;
    const [e,f,g]=project(u,v);
    if(g<near)continue;
    const top=b-.14*focal/d,end=f-.14*focal/g;
    c.beginPath();c.moveTo(a,b);c.lineTo(e,f);c.lineTo(e,end);c.lineTo(a,top);c.fill();
    c.beginPath();c.moveTo(a,top);c.lineTo(e,end);c.stroke();
  }
  c.restore();
}

// Compute the intersections and paving runs once per map.
function planSurface({north,south,lane,half,mainWidth,oppositeWidth},shoulder){
  const layers=[],edges=[];
  const record=kind=>(...points)=>layers.push([kind,points]);
  const line=record('line'),slab=record('slab'),path=record('path');
  const stone='#baab95',joint='#69574c83',cream='#f4e3be',lip='#ded0af';
  // A shallow gutter, split kerbstones and a narrow tactile strip leave
  // the walking line readable at street height and in the overhead view.
  function kerb(a,b,low=false){
    line(a,b,low?'#72675c':'#544f48',low?1.4:2.8);
    line(a,b,low?'#c2ab8d':lip,low?.72:1.55);
    const count=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/1.12));
    for(let i=0;i<count;i++){
      const start=mix(a,b,i/count),end=mix(a,b,(i+.84)/count);
      if(!low)edges.push([...start,...mix(a,b,(i+.97)/count)]);
      line(start,end,i%3===1?'#948779':'#e8dbbf',low?.54:1.05);
    }
  }
  function drain(at,t,d){
    slab(at(t-.61,d),at(t+.61,d),at(t+.61,d+.55),at(t-.61,d+.55),'#484b49');
    for(let i=-2;i<=2;i++)line(at(t+i*.21,d+.05),at(t+i*.21,d+.5),'#b1a490',.52);
  }

  // Internal parking and the two wings of the west service road.
  for(const [a,b] of [[-106,-54],[-54,0],[0,12]]){
    const at=(y,d)=>[west(y)+d,y];
    slab(wall(a),wall(b),at(b,13),at(a,13),'#98948b');
    for(let y=a+2;y<b;y+=4.5)line(at(y,0),at(y+2,13),'#5a534c55',.72);
  }
  for(const [a,b] of parkingRows){
    for(let y=a;y<=b;y+=4){
      const x=west(y),rise=y< -54?.75:.47;
      line([x+3.25,y-rise],[x+8.7,y+rise],'#fff0cbab',1.05);
      if(y<b){
        const base=[x+3.74,y+.76],tip=[x+3.5,y+2.39];
        line(base,tip,'#463f3b',2.65);
        for(const i of [0,2,4])line(mix(base,tip,i/5),mix(base,tip,(i+1)/5),'#eaba5c',1.72);
      }
    }
  }
  // Keep all driveway widths inside the actual openings in the wall.
  slab(wall(12),fence(26),[31,5],[-26,-5],'#999288');
  path([-16,-1.1],[24,5.5],[22.8,12],[-18,6.7],8,43,'#a4998b');
  path([-7.7,.9],[20.3,5.5],[19.9,7.8],[-8.1,3.2],3,29,'#d4bf9d');
  path([-5.8,3.6],[15.3,7],[14.1,14.1],[-7,10.6],8,23,'#bdaa94');
  path([-19.3,-.6],[-12.1,.62],fence(-11.6),fence(-21.2),22,9,'#b3957e');
  path([16.5,7.3],[24.7,8.6],fence(22),fence(13.9),25,9,'#b3957e');
  // Granite threshold and canopy shadow follow the angled glass face.
  slab([-3.38,1.61],[15.98,4.79],[15.32,8.88],[-4.04,5.7],'#45353435');
  const entry=(x,d)=>[x-d*.16,2.16+x*.164+d];
  for(const d of [.4,.82,1.24]){
    line(entry(2.7,d),entry(9.8,d),joint,1.6);
    line(entry(2.7,d+.06),entry(9.8,d+.06),cream,.79);
  }
  for(const x of [-12.5,16.9])line(entry(x,2.2),entry(x,5.1),lip,1.4);
  for(let i=0;i<7;i++){
    const d=3+i*.75;
    slab(entry(4.6,d),entry(7.8,d),entry(7.8,d+.32),entry(4.6,d+.32),'#f9e7c6bf');
  }
  // The lawn ends at the inner face of the central wall.
  const lawn=[[-9.9,10.9],[15.4,15],fence(12.9),fence(-11.6)];
  slab(...lawn,'#788b4e');
  for(let i=0;i<12;i+=2){
    const a=i/12,b=(i+1)/12;
    slab(mix(lawn[0],lawn[3],a),mix(lawn[1],lawn[2],a),
      mix(lawn[1],lawn[2],b),mix(lawn[0],lawn[3],b),'#bad06036');
  }
  for(const [a,b] of [[-30,-21.3],[-11.6,13.9],[22,26]])line(fence(a),fence(b),'#44372c57',3);

  // Shoulder sections end at each vertex of the west lane. The path
  // passes between through traffic and the wall-side scooter parking.
  const east=(y,d=0)=>lane(y,half(y)+d);
  const shop=(y,d=0)=>lane(y,-half(y)-d);
  const bends=[-108,-102.5,-100.5,-99,-98,-94.5,-93.3,-90,-88.1,-87,-78,-69.6,-61,-56.9,-54,-53.6,-51.6,-48.2,-45.4,-41.9,-37,-20.7,-13.7,-9.4,-5.2,0,2.2,7.1];
  const park=y=>[west(y)-Math.min(2.92,Math.max(0,(y+99)*.65)),y];
  // Tie the back of each apron to the shopfront or the return at its end.
  const outside=y=>{
    if(y< -87)return shop(y,5.2);
    if(y<=-45.4)return [-40.6-(y+51.6)*.153,y];
    if(y<=-9.4)return [-45-(y+38.5)*.127,y];
    return [-48.7-Math.min(2.8,(y+9.4)*2/3),y];
  };
  for(let i=1;i<bends.length;i++){
    const a=bends[i-1],b=bends[i],n=Math.max(1,Math.round(b-a));
    const gate=a>=-45.4&&b<=-37,delivery=a>=-93.3&&b<=-88.1;
    if(!gate){
      slab(park(a),park(b),wall(b),wall(a),'#908478');
      path(east(a),east(b),park(b),park(a),3,n,stone);
      line(park(a),park(b),'#685c50',1.25);
      line(east(a,.52),east(b,.52),'#e1b15d',1.14);
      path(shop(a),shop(b),outside(b),outside(a),7,n,delivery?'#aa9182':'#a18e7e');
      path(shop(a),shop(b),shop(b,2.12),shop(a,2.12),3,n,'#b89d87');
      line(shop(a,2.12),shop(b,2.12),joint);
      kerb(east(a),east(b),b<=-102.5);
      kerb(shop(a),shop(b),delivery||a>=-100.5&&b<=-98||a>=-61&&b<=-56.9);
      if(!delivery)for(const at of [east,shop]){
        line(at(a,-.31),at(b,-.31),'#ece2c97d',.73);
      }
    }
  }
  for(const [a,b] of scooterRows){
    for(let y=a-.54;y<=b;y+=1.12){
      const rise=1.2*westSlope(y);
      line([west(y)-2.88,y-rise],[west(y)-.48,y+rise],'#ebd9ad9c',.68);
    }
  }
  for(const y of [-52.9,-50.4,-45.8])
    line(shop(y,2.21),shop(y,4.56),'#f0dbadbc',.94);
  // Vehicles sit behind the guard rails, leaving a continuous shop walk.
  for(const y of [-71.2,-67.2,-65.3,-59.5])
    line(outside(y),[outside(y)[0]+2.55,y+.39],'#f0dbadbc',.94);
  for(const [at,y] of [[shop,-61],[shop,-57],[shop,-100.5],[shop,-98],[east,-107.6],[east,-102.6]])
    line(at(y,.22),at(y,1.53),'#ecbc5e',2.2);
  // Cross on the diagonal where the western shoulder widens at the kiosk.
  for(let j=0;j<11;j++){
    const x=-20.38+j*1.07,y=-99.8-j*.51;
    line([x-.36,y-1.1],[x+.36,y+1.1],'#ecdfbbbc',2.5);
  }
  for(const y of [-35.96,-33,-24.5,-21.5,-12.5,-9.5])
    line(shop(y,3.32),[outside(y)[0]+.3,y-.78],'#efd9b68f',.89);
  // Match the grade change at Gate 3 on both sides of the street.
  path(east(-45.4),[-3.8,-41.4],[-5.4,-33.4],east(-37),9,23,'#ab9582');
  path(shop(-45.4),[-44,-47.8],[-45,-39.6],shop(-37),8,11,'#a28d7d');
  // Continue the pedestrian route north of the service turn into the
  // recessed west entrance. The last three steps meet the glazed corner.
  const lobby=(t,d)=>[4.1-2.4*t-d,-44.5+6.4*t-d*.21];
  path([-4.4,-45.8],lobby(0,0),lobby(1,0),[-5.62,-39.3],8,9,'#bfa78c');
  for(const d of [.24,.64,1.04])line(lobby(.13,d),lobby(.88,d),cream,1.17);
  for(let i=0;i<7;i++){
    const d=7.25+i*.72;
    slab(lobby(.31,d),lobby(.7,d),lobby(.7,d+.31),lobby(.31,d+.31),'#f3dfbebf');
  }
  line(east(-43.25),[-11.1,-41.3],'#e7b96c',1.37);
  line([-11.1,-41.3],[-9.3,-43.6],'#e7b96c',1.37);
  for(const y of [-44.4,-38])line(east(y,.21),east(y,1.9),'#765d487c',1.52);
  for(const at of [east,shop]){
    kerb(at(-45.4),at(-37),true);
    for(const y of [-72,-50,-32,-7])drain(at,y,.02);
  }
  // Front footway with two inset parking bays. A continuous clear strip
  // follows the back of the bays and runs level across the driveway mouths.
  // Move the gutter and drains together. Taper to the existing back of the
  // pavement so the parking bays, fence and shop entrances stay in place.
  const offset=d=>d+shoulder*Math.min(1,Math.max(0,(2.1-d)/1.45));
  const frontEdge=(x,d=0)=>north(x,mainWidth+offset(d));
  const farEdge=(x,d=0)=>south(x,oppositeWidth+offset(d));
  const turns=[-34,-30.1,-26.35,-21.6,-14.45,-8.6,-1,3.5,5.9,12.1,13.65,16.4,20.7,21.85,28.25,29.3,34,37.2];
  const inset=x=>x>=5.9&&x<=12.1||x>=21.85&&x<=28.25;
  const guide=x=>.98+2.06*Math.max(0,Math.min(1,(x+1)/4.5,(34-x)/4.7));
  for(let i=1;i<turns.length;i++){
    const a=turns[i-1],b=turns[i],mid=(a+b)*.5;
    const gate=mid> -21.6&&mid< -14.45||mid>13.65&&mid<20.7;
    const bay=inset(mid),cross=mid> -30.1&&mid< -26.35;
    const n=Math.max(1,Math.round((b-a)*1.18));
    const inner=x=>frontEdge(x,bay?2.44+shoulder:0);
    const back=x=>frontEdge(x,guide(x)+1.32);
    path(frontEdge(a),frontEdge(b),back(b),back(a),4,n,gate?'#ba977d':stone);
    if(bay){
      slab(frontEdge(a),frontEdge(b),inner(b),inner(a),'#847e77');
      for(const x of [a,b]){
        line(frontEdge(x,.06),frontEdge(x,2.4+shoulder),cream,1.1);
        kerb(frontEdge(x),inner(x));
      }
      line(frontEdge(a,.2),frontEdge(b,.2),'#d2bd96',.85);
    }
    kerb(inner(a),inner(b),gate||cross);
    line(back(a),back(b),joint);
    line(frontEdge(a,guide(a)),frontEdge(b,guide(b)),gate?'#e2bd84':'#dfac52',1.36);
  }
  // Only the two lips of each ramp have warning tiles, even when a
  // survey vertex falls in the middle of a driveway.
  for(const [a,b] of [[-30.1,-26.35],[-21.6,-14.45],[13.65,20.7]]){
    for(const x of [a+.28,b-.28])line(frontEdge(x,.34),frontEdge(x,guide(x)+.87),'#ecbc5e',2.2);
  }
  for(const [a,b] of [[-34,-21.6],[-14.45,13.65],[20.7,26],[26,37.2]]){
    const rear=x=>x< -31?wall(12):x<=26?fence(x):x<29.3?
      mix(fence(26),[29.3,39.6],(x-26)/3.3):[x,39.6+(x-29.3)*2.4/12.3];
    const edge=x=>frontEdge(x,guide(x)+1.31);
    const xs=[a,...turns.filter(x=>x>a&&x<b),b];
    for(let i=1;i<xs.length;i++){
      const l=xs[i-1],r=xs[i];
      path(edge(l),edge(r),rear(r),rear(l),4,Math.ceil(r-l),'#ac9581');
    }
  }
  // Front planting is kept off the walking strip and out of the drives.
  path(fence(-10.8),fence(11.6),[10.55,31.2],[-11.65,22.1],3,23,'#88945c');
  for(const [a,b,l,r] of [[-21.6,-14.45,-21.2,-11.6],[13.65,20.7,13.9,22]]){
    const end=x=>frontEdge(x,guide(x)+1.32);
    path(end(a),end(b),fence(r),fence(l),6,8,'#b3957e');
    line(end(a),fence(l),lip);line(end(b),fence(r),lip);
  }
  // Sweep the two corners back into the lane. The radius leaves turning
  // space for traffic and carries the pavement right up to the crossing.
  function corner(from,control,to,inside,dropped=true){
    let prev=from;
    for(let i=1;i<=8;i++){
      const t=i/8,next=mix(mix(from,control,t),mix(control,to,t),t);
      path(prev,next,mix(next,inside,.61),mix(prev,inside,.61),3,2,stone);
      slab(mix(prev,inside,.61),mix(next,inside,.61),inside,inside,'#ad9784');
      line(mix(prev,inside,.22),mix(next,inside,.22),'#deaf60',1.15);
      kerb(prev,next,dropped&&i<=2);
      prev=next;
    }
  }
  slab(east(7.1),wall(7.1),wall(12),wall(12),stone);
  slab(shop(7.1),outside(7.1),frontEdge(-51.5),frontEdge(-50),stone);
  corner(east(7.1),[-35.6,15.85],frontEdge(-34),wall(12));
  corner(shop(7.1),[-46,11.7],frontEdge(-50),outside(7.1));
  for(const [a,b,count] of autoRows){
    slab(park(a),park(b),wall(b),wall(a),'#908478');
    for(let i=0;i<=count;i++){
      const y=a+(b-a)*i/count;
      line(park(y),wall(y),'#f7e0a5ab',1.13);
    }
  }
  // Pull the landing back around the bus overhang at the bend. The
  // zebra ends on the low section before the mouth of the showroom lane.
  const landing=(x,d=0)=>farEdge(x,d+Math.min(.58,(x+47)*.066)+Math.max(0,x+35)*.66);
  for(const [a,b] of [[-47,-39.7],[-39.7,-37.5],[-37.5,-35],[-35,-33.6]]){
    slab(farEdge(a),farEdge(b),landing(b),landing(a),'#827e76');
    path(landing(a),landing(b),landing(b,2.55),landing(a,2.55),3,Math.ceil(b-a),stone);
    kerb(landing(a),landing(b),a>=-37.5);
    line(landing(a,1.28),landing(b,1.28),'#d6ab60',1.31);
  }
  for(const x of [-37.2,-34])line(landing(x,.3),landing(x,2.28),'#e7b153',2.2);
  // Round the facing corner to clear the swept path of the left turn.
  slab([-29.55,46.8],farEdge(-27.6),farEdge(-23),[-25,47.8],'#83817c');
  corner([-28.8,46.8],farEdge(-26.55),farEdge(-23),[-25,47.8],false);
  path(farEdge(-23),farEdge(-9),[-9.7,55.9],[-25,47.8],6,17,'#ae9985');
  for(const [a,b] of [[-23,-17],[-17,-3],[-3,16.8]]){
    const n=Math.ceil(b-a);
    path(farEdge(a),farEdge(b),farEdge(b,2.62),farEdge(a,2.62),3,n,'#b4a08a');
    kerb(farEdge(a),farEdge(b));
    line(farEdge(a,.84),farEdge(b,.84),'#d3aa65',1.14);
  }
  slab(farEdge(1.92,1.48),farEdge(13.6,1.48),farEdge(13.6,3.98),farEdge(1.92,3.98),'#897c72');
  for(const x of [1.92,7.76,13.6])line(farEdge(x,1.5),farEdge(x,3.93),cream,1.11);
  for(const x of [-25,-11.5,2.2,30.5])drain(frontEdge,x,.09);
  for(const x of [-16,-2.5,12.8])drain(farEdge,x,.08);
  const firstRear=layers.length;
  rearPaving({line,path,slab,kerb,drain});
  const rear=layers.splice(firstRear);
  return {layers,edges,rear};
}
