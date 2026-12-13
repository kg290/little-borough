import {loadImage} from './asset-url.js';
// Source cells have an alpha ground line at the bottom, and all offsets are native game pixels.
let atlas,buildings,furnishings;
export function detailArtReady(){
  if(atlas===undefined){
    atlas=loadImage('./art/market-atlas.png',import.meta.url);
    buildings=loadImage('./art/streetside-buildings.png',import.meta.url);
    furnishings=loadImage('./art/borough-street-props.png',import.meta.url);
  }
  return Number(Boolean(atlas?.complete&&atlas.naturalWidth))+2*Number(Boolean(buildings?.complete&&buildings.naturalWidth))+4*Number(Boolean(furnishings?.complete&&furnishings.naturalWidth));
}
const pieces={
  tree:[0,-34,-74,68,78],van:[1,-25,-25,84,63],produce:[2,-27,-30,76,64],
  florist:[3,-25,-30,75,63],handcart:[4,-9,-15,46,35],rope:[5,-14,-18,52,41]
};
export function paintStreetDetail(ctx,kind,variant){
  if(furnishings?.complete&&furnishings.naturalWidth){
    let cell=-1,x=0,y=0;
    if(kind==='market'&&variant===1){cell=0;x=14;y=33;}
    else if(kind==='kiosk'){cell=1;x=3;y=21;}
    else if(kind==='tree'&&variant>=2){cell=2+(variant-2)%3;y=1;}
    else if(kind==='cart'&&variant===1){cell=5;x=5;y=15;}
    if(cell!==-1){
      ctx.fillStyle='rgba(35,49,39,.20)';ctx.beginPath();
      ctx.ellipse(x+5,y-2,cell===0?28:cell===1?17:12,cell===0?6:4,.14,0,Math.PI*2);ctx.fill();
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(furnishings,cell%3*100,Math.floor(cell/3)*112,100,112,x-50,y-95,100,112);
      return true;
    }
  }
  if(kind==='yardhouse'&&buildings?.complete&&buildings.naturalWidth){
    const type=variant%4;
    const w=type===0?4.8:3.71,d=type===0?3.10:2.11;
    const slab=(x,y,dx,dy,color)=>{
      ctx.fillStyle=color;ctx.beginPath();
      for(const [i,p] of [[x,y],[x+dx,y],[x+dx,y+dy],[x,y+dy]].entries()){
        const sx=Math.round((p[0]-p[1])*16),sy=Math.round((p[0]+p[1])*8);
        if(i)ctx.lineTo(sx,sy);else ctx.moveTo(sx,sy);
      }
      ctx.closePath();ctx.fill();
    };
    slab(-.12,-.16,w+.38,d+.70,'#9c9b80');
    slab(-.09,-.13,w+.30,d+.61,type===0?'#b5aba0':'#c1af8e');
    const entrance=[2.52,3.20,1.76,2.93][type];
    for(let i=0;i<3;i++)slab(entrance-.44,d+.40+i*.22,.81,.19,i%2?'#b7a585':'#c9b99b');
    if(type===1||type===3){
      slab(.06,d+.08,.98,.30,'#806d52');
      for(let j=0;j<7;j++){
        const x=.11+j*.128,y=d+.20+Math.cos(j)*.055,a=Math.round((x-y)*16),b=Math.round((x+y)*8);
        ctx.fillStyle='#698352';ctx.fillRect(a-2,b-2,4,2);ctx.fillStyle=j%2?'#e9b7a1':'#d5c879';ctx.fillRect(a,b-3,1,2);
      }
    }
    slab(.12,.1,w+.16,d+.12,'rgba(44,51,47,.22)');
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(buildings,(type%2)*152,Math.floor(type/2)*152,152,152,-54,-75,152,152);
    return true;
  }
  if(!atlas?.complete||!atlas.naturalWidth)return false;
  let id=kind;
  if(kind==='market')id=variant===2?'florist':variant===0?'produce':null;
  if(kind==='cart')id=variant===0?'handcart':null;
  if(kind==='cargo')id=variant===0?'rope':null;
  if(kind==='tree'&&variant>1)return false;
  const piece=pieces[id];
  if(!piece)return false;
  const [cell,x,y,w,h]=piece;
  ctx.save();
  ctx.fillStyle='rgba(39,53,48,.22)';
  ctx.beginPath();ctx.ellipse(x+w*.55,y+h*.9,w*.39,h*.085,.12,0,Math.PI*2);ctx.fill();
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(atlas,cell%3*160,Math.floor(cell/3)*160,160,160,x,y,w,h);
  ctx.restore();
  return true;
}
