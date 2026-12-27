export const streetKinds=new Set(['primary','secondary','tertiary','trunk','primary_link','secondary_link',
  'tertiary_link','trunk_link','residential','living_street','service','unclassified']);

// Stations along a polyline use cumulative chainage, including the portions
// outside the cache tile. A median or viaduct pier never jumps at a tile edge.
export function stations(poly,view,spacing,start,paint){
  let at=start;
  for(let i=1;i<poly.length;i++){
    const [x,y]=poly[i-1],[u,v]=poly[i],len=Math.hypot(u-x,v-y);
    if(!len)continue;
    const dx=(u-x)/len,dy=(v-y)/len;
    for(;at<len;at+=spacing){
      const a=x+at*dx,b=y+at*dy;
      if(!view||a>=view.left-20&&a<=view.right+20&&b>=view.top-20&&b<=view.bottom+20)
        paint(a,b,dx,dy);
    }
    at-=len;
  }
}

// Authored local details in metres from the start of a way and across it.
// Keep fast routes clear. Positive offsets lie right of the way direction.
const details=new Map([
  [473560019,['hump',39,0]],   // Pride Gateway lane
  [345742751,['hump',62,0]],   // Lane Number 4
  [250171853,['hump',108,0]],  // Omega Residency Lane
  [250171847,['gravel',58,-1.24]],
  [1181997042,['gravel',32,1.17]],
  [250171860,['gravel',130,1.25]]
]);
const cache=new WeakMap();

// Resolve each detail once. Both the ground tile and tyres use this frame.
export function roadPatch(road){
  const detail=details.get(road?.id);
  if(!detail||road.kind!=='residential'||road.bridge)return;
  if(cache.has(road))return cache.get(road);
  const [kind,d,offset]=detail;
  let patch;
  stations(road.poly,null,Infinity,d,(x,y,dx,dy)=>{
    const half=kind==='hump'?.6:3,width=kind==='hump'?road.width/2-.3:1;
    patch={kind,x:x-dy*offset,y:y+dx*offset,dx,dy,half,width};
  });
  cache.set(road,patch);
  return patch;
}

export function roadSurface(road,x,y){
  const p=roadPatch(road);
  if(!p)return '';
  const a=x-p.x,b=y-p.y;
  const u=(a*p.dx+b*p.dy)/p.half,v=(b*p.dx-a*p.dy)/p.width;
  if(p.kind==='gravel')return u*u+v*v<=1?'gravel':'';
  return Math.abs(u)<=1&&Math.abs(v)<=1?'hump':'';
}
