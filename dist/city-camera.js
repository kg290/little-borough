import {project} from './world.js';
import {street} from './street-art.js';

const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));

// Camera positions stay in native projected pixels. A town tile is always 32 by 16.
export function fitCity(width,height,bounds=street.bounds){
  const [l,t,r,b]=bounds;
  const span=r-l+b-t;
  return Math.min(width/(span*16+760),Math.max(140,height-92)/(span*8+545));
}

export function cityCamera(width,height,bounds){
  const [west,north,east,south]=bounds;
  const center=project((west+east)/2,(north+south)/2,70);
  const minimum=()=>fitCity(width,height,bounds);
  const camera={x:center[0],y:center[1],scale:minimum()};
  const goal={...camera};
  function focus(x,y,scale){
    const [l,t,r,b]=bounds;
    const a=clamp(x/32+y/16,l-2,r+2),c=clamp(y/16-x/32,t-2,b+2);
    [goal.x,goal.y]=project(a,c);
    goal.scale=clamp(scale,minimum(),5);
  }
  function reset(){
    focus(...center,minimum());
  }
  function resize(w,h){
    const fitted=goal.scale<=minimum()+.001;
    width=w;height=h;
    if(fitted)reset();
    else focus(goal.x,goal.y,goal.scale);
  }
  function zoom(ratio,u=width/2,v=height/2){
    const scale=clamp(goal.scale*ratio,minimum(),5);
    if(scale<=minimum()+.0001){reset();return;}
    const diff=1/goal.scale-1/scale;
    focus(goal.x+(u-width/2)*diff,goal.y+(v-height/2)*diff,scale);
  }
  function pan(dx,dy){
    focus(goal.x-dx/goal.scale,goal.y-dy/goal.scale,goal.scale);
    Object.assign(camera,goal);
  }
  function step(dt,snap){
    const amount=snap?1:1-Math.exp(-dt*10);
    for(const key of ['x','y','scale']){
      camera[key]+=(goal[key]-camera[key])*amount;
      if(Math.abs(goal[key]-camera[key])<.0001)camera[key]=goal[key];
    }
  }
  function at(u,v){
    return [camera.x+(u-width/2)/camera.scale,camera.y+(v-height/2)/camera.scale];
  }
  function point(x,y,z=0){
    const [u,v]=project(x,y,z);
    return [width/2+(u-camera.x)*camera.scale,height/2+(v-camera.y)*camera.scale];
  }
  return {camera,goal,focus,reset,resize,zoom,pan,step,at,point};
}
