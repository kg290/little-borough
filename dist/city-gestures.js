export function installGestures(canvas,actions){
  const pointers=new Map();
  let moved=false;
  function gap(){
    const [a,b]=pointers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  }
  canvas.onwheel=e=>{
    e.preventDefault();
    actions.zoom(Math.exp(Math.max(-.55,Math.min(.55,-e.deltaY*.0025))),e.clientX,e.clientY);
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    moved=pointers.size>1;actions.hover(null);
  };
  canvas.onpointermove=e=>{
    const x=e.clientX,y=e.clientY,last=pointers.get(e.pointerId);
    if(!last){
      if(e.pointerType==='mouse'&&!pointers.size)actions.hover(x,y);
      return;
    }
    const dx=x-last.x,dy=y-last.y;
    if(!moved&&Math.hypot(dx,dy)<5)return;
    moved=true;
    const oldGap=pointers.size===2?gap():0;
    pointers.set(e.pointerId,{x,y});
    if(pointers.size===1)actions.pan(dx,dy);
    if(oldGap>0){
      const [a,b]=pointers.values();
      actions.zoom(gap()/oldGap,(a.x+b.x)/2,(a.y+b.y)/2);
    }
  };
  canvas.onpointerup=e=>{
    if(!pointers.delete(e.pointerId))return;
    if(!moved&&!pointers.size)actions.select(e.clientX,e.clientY);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
  canvas.onpointerleave=()=>actions.hover(null);
  return ()=>pointers.clear();
}
