import {distance} from './baner-world.js';
import {radarRotation} from './baner-camera.js';

// Both the game menu and the map rebuild their content on selection.
// Keep the arrow keys local to the tab strip, away from search and movement.
export function bindTabKeys(strip){
  strip.onkeydown=e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const vertical=strip.getAttribute('aria-orientation')==='vertical';
    const tabs=[...strip.children].filter(tab=>!tab.hidden),i=tabs.indexOf(e.target),n=tabs.length;
    if(i<0)return;
    let next;
    if(e.key==='Home')next=0;
    else if(e.key==='End')next=n-1;
    else if(e.key===(vertical?'ArrowDown':'ArrowRight'))next=(i+1)%n;
    else if(e.key===(vertical?'ArrowUp':'ArrowLeft'))next=(i+n-1)%n;
    else return;
    e.preventDefault();
    if(i===next)return;
    tabs[next].focus({preventScroll:true});
    tabs[next].click();
  };
}

// Use a short look-ahead to prevent the arrow flipping at a waypoint.
// The map rotates with the camera, not with the player's facing direction.
export function routeBearing({player,route,overview}){
  const {x,y}=player;
  const ahead=route.find(([a,b])=>Math.hypot(a-x,b-y)>3)||route.at(-1);
  if(!ahead)return null;
  const angle=Math.atan2(ahead[1]-y,ahead[0]-x)+(overview?Math.PI/4:radarRotation);
  const degrees=Math.round(angle*180/Math.PI+90);
  return (degrees%360+360)%360;
}

// Picking can involve several building faces. Nothing runs on an idle frame.
export function pointLabels(canvas,label,pick){
  let frame,timer,x,y;
  function clear(){
    label.hidden=true;canvas.style.cursor='';
    cancelAnimationFrame(frame);frame=null;clearTimeout(timer);
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||e.buttons)return;
    x=e.clientX;y=e.clientY;
    if(frame)return;
    frame=requestAnimationFrame(()=>{
      frame=null;
      const name=pick(x/canvas.clientWidth,y/canvas.clientHeight);
      if(!name){clear();return;}
      if(label.textContent!==name)label.textContent=name;
      label.hidden=false;canvas.style.cursor='pointer';
      label.style.left=Math.max(6,Math.min(x+16,canvas.clientWidth-label.offsetWidth-6))+'px';
      label.style.top=Math.max(6,y>54?y-label.offsetHeight-13:y+22)+'px';
      clearTimeout(timer);timer=setTimeout(clear,2600);
    });
  },{passive:true});
  for(const event of ['pointerleave','pointerdown','wheel'])canvas.addEventListener(event,clear,{passive:true});
  return clear;
}

// A door can serve several businesses. Coordinates identify a dropped pin,
// but are never sufficient to identify a named place behind that door.
const legacy=p=>typeof p.id==='string'&&p.id.startsWith('favorite:');
const raw=p=>p.pin||(!p.guideId&&p.id==null)||(legacy(p)&&/^Pin -?\d+ \/ -?\d+$/.test(p.name));
export function samePin(a,b){
  if(!a||!b)return false;
  if(a.guideId&&b.guideId)return a.guideId===b.guideId;
  if(a.id!=null&&a.id===b.id)return true;
  if(!a.approach||!b.approach||distance(a.approach,b.approach)>=1)return false;
  if(raw(a)&&raw(b))return true;
  if(legacy(a)||legacy(b))return a.name===b.name;
  return (a.guideId||a.id)===(b.guideId||b.id);
}

export function savedPin(spot){
  const {id,guideId,key,approach,name,station,pos}=spot;
  const pin=raw(spot);
  return {
    id:id??'pin:'+approach.join('/'),guideId,key,pin,stationId:station?.id??spot.stationId,
    name:name==='Dropped pin'?'Pin '+Math.round(approach[0])+' / '+Math.round(approach[1]):name,
    subtitle:spot.subtitle||'Saved place',approach:approach.slice(),pos:(pos||approach).slice(),
    ...(spot.roadPin?{roadPin:true}:{})
  };
}

// Keep dragging, pinching and tapping mutually exclusive, even if the finger
// comes back to where it started. Ignore contacts owned by other controls.
export function bindSurface(canvas,{tap,start,pan,zoom,slop=6}){
  let down;
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    if(!e.isPrimary||down){down=null;return;}
    down={id:e.pointerId,x:e.clientX,y:e.clientY,origin:start?.()};
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    if(down?.id!==e.pointerId)return;
    const dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(!down.moved&&Math.hypot(dx,dy)<=slop)return;
    down.moved=true;
    pan?.(down.origin,dx,dy);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(down?.id===e.pointerId)down=null;
  };
  canvas.onpointerup=e=>{
    if(down?.id!==e.pointerId)return;
    const p=down;down=null;
    if(p.moved||e.button!==0||Math.hypot(e.clientX-p.x,e.clientY-p.y)>slop)return;
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    if(x>=0&&y>=0&&x<r.width&&y<r.height)tap(x,y,r);
  };
  canvas.onwheel=e=>{
    if(e.ctrlKey||e.metaKey||!e.deltaY)return;
    e.preventDefault();zoom(e.deltaY<0);
  };
  // Avoid a compatibility click on a dialog the tap has just opened.
  canvas.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
  return ()=>{down=null;};
}
