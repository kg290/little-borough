// Each façade already has its own cached canvas. Keep a tiny list of panes
// in that texture's coordinates and repaint only the pixels that changed.
// In particular, a car passing a tower must not rebuild all its wall art.
const windows=new WeakMap();

export function windowLights(image,b,edge,height,left=0,top=0,slope=0){
  if(!image?.getContext||Math.abs(slope)>1.25)return;
  let seed=(b.id+(edge||0)*503)|0;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return (x,y,w,h,tv=false,flat=false)=>{
    const phase=random();
    // The houses supply a measured patch inside the glass. The older
    // painters still need a fixed margin for signage and shop awnings.
    const min=flat&&!tv?2:3;
    if(y<(flat?0:12)||y+h>height-(flat?0:34)||w<min||h<min||phase>(tv?.145:.86))return;
    if(!windows.has(image))windows.set(image,{rooms:[],tv:false});
    const plan=windows.get(image);
    plan.tv||=tv;
    plan.rooms.push({x:left+Math.round(x),y:top+y+slope*x,slope,w:Math.floor(w),h:Math.floor(h),
      tv,flat,phase,close:tv?21+random()*4:flat?20.5+random()*4.5:18.5+random()*7.5,open:5.5+random()*3});
  };
}

export function animateBuilding(image,s){
  const plan=windows.get(image);
  if(!plan||!Number.isFinite(s?.time))return;
  const minute=Math.floor(s.time*60),tick=plan.tv&&!s.reduced?Math.floor((s.t||0)*2):0;
  if(plan.minute===minute&&plan.tick===tick)return;
  plan.minute=minute;plan.tick=tick;
  const c=image.getContext('2d');
  c.save();
  for(const room of plan.rooms){
    const {x,y,w,h,slope,tv,flat,phase,open,close}=room;
    const awake=s.time>=open?s.time<close:s.time+24<close;
    const next=awake?(tv?tick:1):-1;
    if(next===room.last)continue;
    room.last=next;
    // Integer columns prevent anti-aliasing from accumulating at the edges
    // of sheared windows on repeated updates to an isometric sprite.
    function strip(ox,oy,width,height,color){
      c.fillStyle=color;
      if(!slope)c.fillRect(x+ox,Math.round(y)+oy,width,height);
      else for(let i=ox;i<ox+width;i++)c.fillRect(x+i,Math.round(y+slope*(i+.5))+oy,1,height);
    }
    if(!awake){
      strip(0,0,w,h,'#192e45');
      if(h>2)strip(0,1,w,1,'#35475d');
    }else if(tv){
      const frame=tick+Math.floor(phase*420),field=frame%16<9;
      strip(0,0,w,h,field?'#71cad3':'#f0a5bc');
      strip(0,h-2,w,2,field?'#41877e':'#836fb5');
      strip(frame%(w-1),1,1,Math.min(2,h-1),'#ffefbd');
      strip(0,h-1,w,1,'#233c50');
    }else if(flat){
      const warm=phase<.63;
      strip(0,0,w,h,warm?'#f5b968':'#91b5c7');
      strip(0,0,w,1,warm?'#ffe9ae':'#c2e5ef');
      if(h>3)strip(0,h-1,w,1,warm?'#bc6b42':'#6385a0');
      if(w>=6)strip(Math.floor(w*.61),1,1,h-1,warm?'#df9951':'#7b9da9');
    }else{
      const warm=phase<.64;
      strip(0,0,w,h,warm?'#896248':'#547694');
      strip(0,1,w,1,warm?'#ffdaa0':'#b1edff');
      strip(0,h-1,Math.max(2,Math.floor(w*.7)),1,'#443c45');
    }
  }
  c.restore();
}
