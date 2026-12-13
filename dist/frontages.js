import {loadImage} from './asset-url.js';
import {seasonalSprite} from './seasons.js';
import {drawFacadeLight} from './daylight.js';
import {paintedAt,sceneryOpacity} from './occlusion.js';
import {propLayer} from './district-props.js';
import {project} from './world.js';

// Cell order follows the streets. The known raster origins match the world-space door anchors.
const art={
  home:[0,'#477769'],workshop:[1,'#3c6675'],reading:[2,'#764b4c'],bakery:[3,'#aa4d39'],
  florist:[4,'#486d49'],clinic:[5,'#356f71'],post:[6,'#a04e33'],clockmaker:[7,'#6d4c68'],
  greenhouse:[8,'#47796b'],cafe:[9,'#b45c41'],station:[10,'#446268'],chandlery:[11,'#405d74'],
  alder:[12,'#6c7052'],gazette:[13,'#315e71'],cinema:[14,'#a8444b'],
  exchange:[15,'#176453']
};
const width=296,height=368,cache=new Map();
let atlas,hall;
function surface(id){
  if(cache.has(id))return cache.get(id);
  if(atlas===undefined){
    atlas=loadImage('./art/shopfronts.png',import.meta.url);
    hall=loadImage('./art/westbank-exchange.webp',import.meta.url);
  }
  // Dimensions arrive with the header. Caching a cell before its pixels
  // finish loading would leave an invisible frontage until the next reload.
  const source=id==='exchange'?hall:atlas;
  if(!art[id]||!source?.complete||!source.naturalWidth)return null;
  const [n]=art[id],image=document.createElement('canvas');
  image.width=width;image.height=height;
  const c=image.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
  if(id==='exchange'){
    // Fit each elevation independently so the door and both corners land on their tiles.
    c.imageSmoothingEnabled=true;
    c.drawImage(hall,0,0,380,469,1,129,108,190);
    c.drawImage(hall,380,0,148,469,109,129,94,190);
  }else c.drawImage(atlas,n%4*width,Math.floor(n/4)*height,width,height,0,0,width,height);
  cache.set(id,image);return image;
}
export function buildingAt(buildings,u,v){
  for(const b of buildings){
    if(b.private){
      const x=u-(b.x-b.y)*16,y=v-(b.x+b.y)*8;
      if(x>=-54&&x<98&&y>=-75&&y<77){
        const prop=propLayer(project,{time:12},b);
        if(paintedAt(prop.image,u-prop.left,v-prop.top))return b;
      }
      continue;
    }
    const image=surface(b.id);
    const x=u-(b.x-b.y-b.d)*16+8,y=v-(b.x+b.y)*8+225;
    if(image?paintedAt(image,x,y):x>=8&&x<=(b.w+b.d)*16+8&&y>110&&y<265)return b;
  }
  return null;
}
function shape(ctx,points,color){
  ctx.beginPath();ctx.fillStyle=color;
  points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));
  ctx.closePath();ctx.fill();
}
function doorLanding(c,p,b,t,homeLit){
  const a=b.x+b.door,y=b.y+b.d,wide=b.id==='cinema'||b.id==='station'?1.18:.76;
  const rug=art[b.id][1],night=t<6||t>=18.5;
  const tile=(x0,y0,x1,y1,col)=>shape(c,[p(x0,y0),p(x1,y0),p(x1,y1),p(x0,y1)],col);
  tile(a-wide-.12,y-.06,a+wide+.10,y+.60,'#858277');
  tile(a-wide-.11,y-.06,a+wide+.09,y+.50,'#dfcbaa');
  tile(a-wide,y+.07,a+wide,y+.44,'#a48a66');
  tile(a-wide+.06,y+.08,a+wide-.06,y+.39,rug);
  for(const u of [a-wide+.15,a+wide-.18])tile(u,y+.12,u+.065,y+.35,'#ddc791');
  if(night||homeLit){
    shape(c,[p(a-.47,y),p(a+.45,y),p(a+.99,y+1.03),p(a-.25,y+1.05)],'rgba(255,197,104,.19)');
    shape(c,[p(a-.4,y),p(a+.34,y),p(a+.68,y+.70),p(a-.19,y+.74)],'rgba(255,212,129,.17)');
  }
}
export function frontageLayer(project,state,b){
  const image=seasonalSprite(art[b.id]&&surface(b.id),'building',state.season,b.id);
  if(!image)return null;
  const player=state.player,leftEdge=b.x+b.y+b.d-.02;
  const behind=player&&((player.y<=b.y&&player.x>=b.x&&player.x<=b.x+b.w)||(player.x<=b.x&&player.y>=b.y&&player.y<=b.y+b.d));
  const depth=behind?Math.max(leftEdge,player.x+player.y+.05):leftEdge;
  return {depth,draw(c){
    const [px,py]=project(b.x,b.y),left=Math.round(px-8-b.d*16),top=Math.round(py-225);
    const frame=state.projectionSize||c.canvas;
    if(left>frame.width||left+width<0||top>frame.height||top+height<0)return;
    const ex=b.x+b.w,ey=b.y+b.d,reach=b.id==='alder'||b.id==='post'||b.id==='gazette'?1.52:.98;
    shape(c,[[b.x,b.y],[ex,b.y],[ex+reach,b.y+.31],[ex+reach,ey+.58],[b.x+.4,ey+.58]].map(pt=>project(...pt)),'rgba(37,54,60,.26)');
    shape(c,[[b.x,b.y],[ex,b.y],[ex+.23,b.y+.13],[ex+.24,ey+.26],[b.x+.1,ey+.27]].map(pt=>project(...pt)),'rgba(38,46,47,.33)');
    doorLanding(c,project,b,state.time,b.id==='home'&&state.lamp);
    if(player&&!state.seat&&depth>player.x+player.y+.03){
      const head=project(player.x,player.y,state.riding?38:32);c.globalAlpha*=sceneryOpacity(image,head[0]-left,head[1]-top);
    }
    c.drawImage(image,left,top);
    drawFacadeLight(c,image,b,left,top,state);
  }};
}

