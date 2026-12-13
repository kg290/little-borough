export function surface(w,h){
  const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c;
}
// Limit pixel memory rather than count. A single stadium can dwarf a whole block.
export function cache(budget){
  const store=new Map();let used=0;
  return (key,create)=>{
    if(store.has(key)){
      const img=store.get(key);store.delete(key);store.set(key,img);return img;
    }
    const img=create();
    used+=img.width*img.height*(img.deck?2:1);
    while(used>budget&&store.size){
      const oldest=store.keys().next().value,old=store.get(oldest);
      used-=old.width*old.height*(old.deck?2:1);store.delete(oldest);
    }
    store.set(key,img);return img;
  };
}

export function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(255,158,66,0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
