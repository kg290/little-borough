import {gameLength} from './baner-world.js';

// Only vehicle turns interpolate. Walk sprites change facing at each new leg.
export function turnPeer(a,b,f,result){
  const yaw=Math.atan2(a.fy,a.fx)+Math.atan2(a.fx*b.fy-a.fy*b.fx,a.fx*b.fx+a.fy*b.fy)*f;
  result.fx=Math.cos(yaw);result.fy=Math.sin(yaw);
  for(const k of ['steer','speed','level'])result[k]=(a[k]||0)*(1-f)+(b[k]||0)*f;
}

// All times are server milliseconds. Keep discrete animation changes on the
// same timeline as feet, even when several updates arrive between draws.
export function peerTrack(){
  const frames=[];
  function push(p,t){
    const prior=frames.at(-1);
    if(prior&&t<=prior.t)return;
    if(prior&&(prior.revision!==p.revision||prior.room!==p.room||prior.floor!==p.floor||
      prior.mode!==p.mode||prior.seated!==p.seated||prior.passenger!==p.passenger||
      Math.hypot(prior.x-p.x,prior.y-p.y)>35))frames.length=0;
    const last=frames.at(-1);
    const distance=last?Math.hypot(p.x-last.x,p.y-last.y):0;
    const stride=p.room?distance*4.5:p.mode==='walk'?gameLength(distance)*1.9:distance*2;
    const wheelDistance=(last?.wheelDistance||0)+(p.speed<0?-distance:distance);
    frames.push({...p,t,step:(last?.step||0)+stride,wheelDistance});
    if(frames.length>12)frames.shift();
  }
  function sample(t){
    while(frames.length>1&&frames[1].t<=t)frames.shift();
    const [a,b]=frames;
    if(!a)return;
    if(!b||t<=a.t)return {...a,moving:a.moving&&t-a.t<100,speed:t-a.t<100?a.speed:0};
    const f=(t-a.t)/(b.t-a.t),result={...b,moving:b.step>a.step};
    for(const k of ['x','y','step','wheelDistance'])result[k]=a[k]+(b[k]-a[k])*f;
    if(b.mode!=='walk')turnPeer(a,b,f,result);
    return result;
  }
  return {push,sample};
}
