// Bearing in map coordinates (east is zero, positive turns south). The
// Syngenta entrance is to the left of the road as it leaves the junction.
const heading=-13*Math.PI/180;
let cos=Math.cos(heading),sin=Math.sin(heading);
export let radarRotation=-Math.PI/2-heading,viewTurn=0;
export const compassBearing=()=>((heading*4/Math.PI+viewTurn+10)%8);
// Walking snaps to eight bearings. A driver looks along the vehicle axis,
// with the same transform used by the ground, walls, radar and picking.
export function turnStreet(steps){
  setBearing(viewTurn+steps);
}
export function setBearing(turn){
  viewTurn=(turn%8+8)%8;
  const angle=heading+viewTurn*Math.PI/4;
  cos=Math.cos(angle);sin=Math.sin(angle);radarRotation=-Math.PI/2-angle;
}
export function drivingBearing(fx,fy){
  return (Math.atan2(fy,fx)-heading)*4/Math.PI;
}
export const viewAxes=(east,south)=>[south*cos-east*sin,east*cos+south*sin];
export const worldAxes=(right,forward)=>[forward*cos-right*sin,forward*sin+right*cos];
// The original character and cycle art take an isometric facing vector.
export function spriteDirection(dx,dy){
  const [right,forward]=viewAxes(dx,dy);
  return [(right-forward)*Math.SQRT1_2,-(right+forward)*Math.SQRT1_2];
}
export function streetDirection(horizontal,vertical){
  const norm=Math.max(1,Math.hypot(horizontal,vertical));
  return worldAxes(horizontal/norm,-vertical/norm);
}

// A level lens with a vertical offset keeps walls upright. Zoom changes
// the boom length and eye height together, keeping the player's feet framed.
export function camera(x,y,w,h,zoom,rise=0,ceiling=Infinity,windowSeat=false,dashboard=false){
  const portrait=w<h,center=w/2;
  const focal=Math.max(w*.56,h*.405);
  const distance=dashboard?.56:windowSeat?1.5:22/zoom;
  const eye=rise+(dashboard?(Number.isFinite(ceiling)?ceiling:1.42):Math.min(ceiling,Math.min(5.8,7.4*h/focal)/zoom));
  const horizon=dashboard?h*.415:windowSeat?h*.425:h*(portrait?.615:.70)-(eye-rise)*focal/distance;
  const [right,ahead]=viewAxes(x,y),origin=ahead-distance;
  const far=dashboard?178:235,near=dashboard?.42:Math.max(2,distance*.19);
  function project(x,y,z=0){
    const u=y*cos-x*sin-right,d=x*cos+y*sin-origin,scale=focal/Math.max(.1,d);
    return [center+u*scale,horizon+(eye-z)*scale,d];
  }
  function ground(u,v){
    if(v<=horizon)return null;
    const d=focal*(eye-rise)/(v-horizon);
    if(d>far)return null;
    return worldAxes(right+(u-center)*d/focal,origin+d);
  }
  return {w,h,center,eye,rise,focal,horizon,right,origin,distance,far,near,project,ground,dashboard};
}
