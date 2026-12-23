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

// Overview pans in integer pixels. A panel up to 3.85 m long and 2.86 m
// high fits a 36 px square, including posts, shadows and the lamp halo.
// A single bounded sheet avoids a separate canvas per section of fencing.
const tile=36,across=32;
export function panelSheet(c,point,image=surface(tile*across,tile*across)){
  const g=image.getContext('2d'),tiles=new Map();
  return (x,y,style,paint)=>{
    const key=x+'/'+y+'/'+style;
    const [u,v]=point(x,y),left=Math.round(u)-18,top=Math.round(v)-27;
    let cell=tiles.get(key);
    if(cell===undefined){
      if(tiles.size===across*across){
        const oldest=tiles.keys().next().value;
        cell=tiles.get(oldest);tiles.delete(oldest);
      }else cell=tiles.size;
      const a=cell%across*tile,b=Math.floor(cell/across)*tile;
      g.clearRect(a,b,tile,tile);
      g.save();g.beginPath();g.rect(a,b,tile,tile);g.clip();
      g.translate(a-left,b-top);paint(g);g.restore();
    }else tiles.delete(key);
    tiles.set(key,cell);
    c.drawImage(image,cell%across*tile,Math.floor(cell/across)*tile,tile,tile,left,top,tile,tile);
  };
}

export function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(255,158,66,0)');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
