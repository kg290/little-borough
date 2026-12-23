// Small ground-level objects share the same world projection, depth and
// visibility tests in the overhead and street cameras. Dimensions in metres.
import {blockProps,boundaries,line,lights} from './baner-west.js';

export function rect([x,y,w,d]){
  return {poly:[[x,y],[x+w,y],[x+w,y+d],[x,y+d]]};
}
// Align collision with the vehicle's long axis even on sloping drives.
export function parkedBarrier([x,y,dx,dy,,kind]){
  const bus=kind==='bus',car=kind==='car',l=bus?5.68:car?2.04:.9,w=bus?1.38:car?.88:.32;
  const k=1/(Math.hypot(dx,dy)||1);
  const at=(u,v)=>[x+(u*dx-v*dy)*k,y+(u*dy+v*dx)*k];
  return {poly:[at(-l,-w),at(l,-w),at(l,w),at(-l,w)]};
}
// The fixtures list and the artwork use the very same placements. Only
// solid props need a hull. Small verge decoration is walkable.
export function fixtures({cars=[],seats=[],solids=[]}){
  return [...cars.map(parkedBarrier),...seats.map(([x,y])=>rect([x-1.39,y-.33,2.78,.66])),...solids.map(rect)];
}
export function compound(c,p,s,add,visible,{walls,cars=[],seats=[],trees=[],lamps=[],seed}){
  const props=furnishings(c,p,s,add,visible);
  boundaries(c,p,s,add,visible,walls);
  props.lanterns(lamps);
  for(const car of cars)props.park(...car);
  for(const q of seats)props.bench(...q);
  for(let i=0;i<trees.length;i++){
    const [x,y,k,kind]=trees[i],low=kind==='scrub'||kind==='bush'||kind==='pot';
    if(props.street&&p(x,y)[2]>(low?64:142))continue;
    props.plant(x,y,seed+i,k,kind);
  }
  return props;
}
export const noise=n=>{const k=Math.sin(n*41.431)*5396.382;return k-Math.floor(k);};
export function hardscape({slab,path}){
  const box=(x,y,w,d,color)=>slab([x,y],[x+w,y],[x+w,y+d],[x,y+d],color);
  const pad=(x,y,w,d,color,scale=1.3)=>path([x,y],[x+w,y],[x+w,y+d],[x,y+d],Math.ceil(d/scale),Math.ceil(w/scale),color);
  function border(x,y,w,d,color,s=.14){
    box(x,y,w,s,color);box(x,y+d-s,w,s,color);
    box(x,y,s,d,color);box(x+w-s,y,s,d,color);
  }
  return {box,pad,border};
}

export function face(c,color,...pts){
  c.beginPath();for(const [x,y] of pts)c.lineTo(Math.round(x),Math.round(y));
  c.closePath();c.fillStyle=color;c.fill();
}

export function furnishings(c,p,s,add,visible){
  const sprite=(x,y,draw)=>{
    const [a,b]=p(x,y);
    add(x,y,()=>{c.translate(Math.round(a),Math.round(b));draw();});
  };
  const {plant,park,depth,street}=blockProps(c,p,s,add,visible,sprite);
  const dark=s.night>.38,iron=dark?'#222b36':'#353839',stone=dark?'#696572':'#b4a28a';
  const wood=dark?'#653e36':'#985139',gold=dark?'#d09a52':'#e6a549',cream=dark?'#aaa7a2':'#f6e6cb';
  // Each detail has its own depth anchor and fades when the camera crosses
  // it. Near-plane clipping is important on the narrow residential spur.
  function item(x,y,paint,range=78){
    if(!visible(x,y,78))return;
    const d=street?p(x,y)[2]:0;
    if(street&&(d<Math.max(4,depth*.58)||d>range))return;
    add(x,y,()=>{
      const at=(a,b,z=0)=>p(x+a,y+b,z);
      const k=Math.max(.65,at(0,0)[1]-at(0,0,1)[1]);
      if(street&&d<depth-1.4)c.globalAlpha*=.5;
      const bar=(a,b,col,w=.09)=>line(c,at(...a),at(...b),col,Math.max(.75,w*k));
      function box(l,t,w,h,z,a,base,side,cap){
        const A=at(l,t,z),B=at(l+w,t,z),D=at(l+w,t+h,z),E=at(l,t+h,z);
        const U=at(l,t,a),V=at(l+w,t,a),P=at(l+w,t+h,a),Q=at(l,t+h,a);
        if(D[0]>E[0])face(c,base,E,D,P,Q);else face(c,base,A,B,V,U);
        if(B[0]>D[0])face(c,side,B,D,P,V);else face(c,side,A,E,Q,U);
        face(c,cap,U,V,P,Q);
      }
      paint(at,bar,box,k);
    },true);
  }
  const bench=(x,y)=>item(x,y,(_,bar,box)=>{
    for(const dx of [-1.05,1.05])box(dx,-.32,.2,.63,0,.53,stone,iron,cream);
    for(let i=0;i<4;i++)box(-1.39,-.33+i*.17,2.78,.15,.51,.61,wood,iron,'#cf8750');
    for(const a of [-1.1,1.1])bar([a,.22,.48],[a,.31,1.21],iron,.11);
    for(const z of [.82,1.12])bar([-1.36,.29,z],[1.36,.29,z],wood,.21);
  });
  function lanterns(points){lights(c,p,s,add,visible,depth,null,[],points);}
  return {item,bench,lanterns,plant,park,depth,street,dark,iron,stone,wood,gold,cream};
}
