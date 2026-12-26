import {gameLength} from './baner-world.js';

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
    frames.push({...p,t,step:(last?.step||0)+stride});
    if(frames.length>12)frames.shift();
  }
  function sample(t){
    while(frames.length>1&&frames[1].t<=t)frames.shift();
    const [a,b]=frames;
    if(!a)return;
    if(!b||t<=a.t)return {...a,moving:a.moving&&t-a.t<100};
    const f=(t-a.t)/(b.t-a.t),result={...b,moving:b.step>a.step};
    for(const k of ['x','y','step'])result[k]=a[k]+(b[k]-a[k])*f;
    return result;
  }
  return {push,sample};
}
