import {surface} from './baner-canvas.js';
import {terraceView,roofWeather} from './baner-terrace.js';
import {playCarrom} from './baner-carrom.js';

export const focusLevel=value=>Math.max(0,Math.ceil((Math.abs(value-66)-2)/5));

export function sliderFor({el,body}){
  return (name,min,max,initial,step,format,change)=>{
    const row=el('label','',body,'meters');
    el('span',name,row);
    const input=el('input','',row);
    input.type='range';input.min=min;input.max=max;input.step=step;input.value=initial;
    input.setAttribute('aria-label',name);
    const output=el('output',format(+input.value),row);
    input.oninput=()=>{output.textContent=format(+input.value);change?.(+input.value);};
    return input;
  };
}

// Keep the camera pointed inward while circling the office. A single
// continuous projection keeps nearby roofs intact at compass boundaries.
function orbitView(map,stop,s,w,h){
  const view=terraceView(map,stop,{eye:64,setback:78,horizon:.29,focal:w*.67,orbit:true});
  return (c,degrees,t)=>{
    const now={...s,t:s.t+t,photo:true};
    view(c,now,degrees/45,true);roofWeather(c,now);
  };
}
export function activity(id,ctx,map,stop,power,set){
  const {sheet,el,button,body,message,photos,state:s,close,play,save,onClose}=ctx;
  const slider=sliderFor(ctx);
  if(id==='carrom')return playCarrom(ctx,slider);
  const drone=id==='drone';
  sheet(drone?'Flight deck · Amar Paradigm':'Optics · Focus bench','workshop');
  const canvas=el('canvas','',body,'viewfinder');
  const w=canvas.width=480,h=canvas.height=270;
  canvas.setAttribute('aria-label',drone?'Live view of Baner from the camera drone':'Focus test image of the Baner skyline');
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  const status=el('strong','',body,'work-feedback');
  status.setAttribute('role','status');
  const tools=el('div','',body,'work-tools');
  let angle=(ctx.bearing??6)*45,playing=drone&&!s.reduced;
  const capture=button(drone?'Take photo':'Save print',async()=>{
    const label=(drone?'Flight deck · '+Math.round(angle)%360+'°':'Optics print')+' · '+ctx.clock(s.time);
    play('shutter');capture.disabled=true;
    try{
      const shot=await photos.capture(canvas,label);
      if(!shot)throw new Error('No frame');
      if(!drone&&status.isConnected){set('lens-ready',true);save();}
      status.textContent=shot.permanent?'Saved to Gallery · Hang it in Flat 5B.':'Saved for this session only.';
    }catch{status.textContent='Could not save the picture. Try another shot.';}
    finally{capture.disabled=false;}
  },tools,'gold');
  if(drone){
    const draw=orbitView(map,stop,s,w,h);
    const auto=button('',()=>{playing=!playing;sync();},tools);
    button('Recall',close,tools);
    const sync=()=>{
      auto.textContent=playing?'Pause orbit':'Start orbit';
      auto.setAttribute('aria-pressed',String(playing));
    };
    const bearing=slider('Bearing',0,359,Math.floor(angle),1,v=>v+'°',value=>{
      playing=false;angle=value;sync();draw(c,angle,elapsed);
    });
    body.insertBefore(bearing.parentNode,tools);
    const label=bearing.nextElementSibling;
    status.textContent='Use the dial to turn or follow a slow orbit.';
    let frame,last=performance.now(),elapsed=0,rendered=-1;
    function update(now){
      const dt=Math.min(.1,(now-last)/1000);last=now;
      if(playing){
        angle=(angle+dt*12)%360;
        bearing.value=Math.floor(angle);label.textContent=bearing.value+'°';
      }
      elapsed+=dt;
      if(elapsed-rendered>=1/20){
        draw(c,angle,elapsed);rendered=elapsed;
      }
      frame=requestAnimationFrame(update);
    }
    sync();update(last);
    onClose(()=>{cancelAnimationFrame(frame);message('Drone recalled to the pad.');});
    return;
  }
  const test=surface(w,h),original=test.getContext('2d');
  terraceView(map,stop)(original,{...s,photo:true},ctx.bearing??6,true);
  roofWeather(original,s);
  const small=surface(w,h),low=small.getContext('2d');
  function focus(value){
    const blur=focusLevel(value);
    const a=Math.ceil(w/(1+blur)),b=Math.ceil(h/(1+blur));
    low.drawImage(test,0,0,a,b);
    c.drawImage(small,0,0,a,b,0,0,w,h);
    status.textContent=blur?'Turn the dial '+(value<66?'right':'left')+' until the windows come into focus.':'In focus · Ready to print.';
    capture.disabled=!!blur;
  }
  const knob=slider('Focus',0,100,power('lens-ready')?66:30,1,v=>v+'%',focus);
  body.insertBefore(knob.parentNode,tools);focus(+knob.value);
  button('Back to bench',close,tools);
}
