import {drawRoomGround,roomLayers} from './rooms.js';
import {frontageLayer} from './frontages.js';
import {street} from './street-art.js';
import {privateBuildings} from './apartments.js';
import {workLayers} from './workstations.js';
import {drawPerson} from './actors.js';
import {propLayer} from './district-props.js';
import {arrangeStoreys,paintShaft} from './cutaway.js';
import {liftAt} from './residents.js';

// Keep the native pixel grid for both the walls and the actors. Scaling individual
// sprites would make their contact points drift during camera movement.
const buffers=new WeakMap();
function frameBuffer(ctx){
  if(!buffers.has(ctx)){
    const current=document.createElement('canvas'),previous=document.createElement('canvas');
    buffers.set(ctx,{current,previous,room:null,changedAt:-Infinity});
  }
  return buffers.get(ctx);
}
function ease(p){
  const t=Math.min(1,Math.max(0,p));
  return t*t*(3-2*t);
}

function paintFloor(canvas,room,state,people,lift){
  const [w,d]=room.frontSize;
  const width=Math.ceil((w+d)*16)+24,height=Math.ceil((w+d)*8)+91;
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  const g=canvas.getContext('2d');
  g.imageSmoothingEnabled=false;
  g.clearRect(0,0,width,height);
  const ox=Math.round(d*16)+12,oy=71;
  const point=(x,y,z=0)=>[ox+(x-y)*16,oy+(x+y)*8-z];
  const followed=people.find(p=>p.id===state.followId);
  const player=state.scene===room.id?state.player:null;
  const local={...state,scene:room.id,view:null,player:followed||player,
    seat:player&&!followed?state.seat:null,lift:lift??(player?state.lift:null),work:state.work||{}};
  drawRoomGround(g,point,local);
  const layers=roomLayers(point,local);
  layers.push(...people);
  // Material being carried travels with the player. Stock and completed work
  // stay visible on their home fixtures even if the player is across town.
  const stage=local.work[room.buildingId];
  if(player||!(stage===1||stage===2)){
    layers.push(...workLayers(room,{...local,player,seat:player?state.seat:null}));
  }
  if(player){
    const seat=state.seat&&room.features.find(f=>f.id===state.seat);
    const pos=seat?.seat||[player.x,player.y];
    layers.push({depth:seat?.seatDepth??player.x+player.y+.03,draw(ctx){
      drawPerson(ctx,point(...pos),{fx:seat?.seatFacing?.[0]??player.fx,fy:seat?.seatFacing?.[1]??player.fy,
        outfit:state.outfit,t:state.t,reduced:state.reduced,step:state.step,moving:state.moving,seated:!!seat});
    }});
  }
  layers.sort((a,b)=>a.depth-b.depth);
  for(const layer of layers){
    g.save();layer.draw(g,point);g.restore();
  }
  const dark=Math.max(0,Math.min(1,state.time<12?(7-state.time)/2:(state.time-17.25)/3));
  if(dark>0){
    g.save();g.globalCompositeOperation='source-atop';
    g.fillStyle='rgba(44,44,80,'+dark*.22+')';g.fillRect(0,0,width,height);g.restore();
  }
  if(followed){
    const [x,y]=point(followed.x,followed.y,46);
    g.save();g.translate(Math.round(x),Math.round(y+(state.reduced?0:Math.sin(state.t*3))));
    g.fillStyle='#243a35';
    for(let i=0;i<6;i++)g.fillRect(i-5,i-5,11-2*i,1);
    g.fillStyle='#fff2cb';g.fillRect(-3,-4,7,1);
    g.fillStyle='#ffba51';g.fillRect(-2,-3,5,1);g.fillRect(-1,-2,3,1);g.fillRect(0,-1,1,1);
    g.restore();
  }
  return point;
}

// The two street-facing elevations meet at the nearest corner, our local
// origin. Peel the upper storeys away, then fold each wall about its sill.
function openShell(ctx,room,state,anchor,scale,progress,building){
  const b=building||(room.private?privateBuildings:street.buildings).find(entry=>entry.id===room.buildingId);
  if(!b)return;
  const project=(x,y)=>[(x-b.x-b.w-y+b.y+b.d)*16,(x-b.x-b.w+y-b.y-b.d)*8];
  const shell=b.private?propLayer(project,{time:state.time},{...b,kind:'yardhouse'}):
    frontageLayer(project,{time:state.time,lamp:state.lamp},b);
  if(!shell)return;
  const rise=ease(progress/.71),fold=ease((progress-.21)/.69);
  const seam=b.private?19:48;
  ctx.save();ctx.translate(...anchor);ctx.scale(scale,scale);
  if(rise<1){
    ctx.save();ctx.translate(0,-rise*107);ctx.globalAlpha*=1-ease((rise-.34)/.66);
    ctx.beginPath();ctx.moveTo(-310,-430);ctx.lineTo(310,-430);ctx.lineTo(310,-155-seam);
    ctx.lineTo(0,-seam);ctx.lineTo(-310,-155-seam);ctx.closePath();ctx.clip();
    shell.draw(ctx);ctx.restore();
  }
  for(const side of [-1,1]){
    const angle=fold*1.25,slope=-side*.5;
    const horizontal=side*Math.sin(angle)*.89,vertical=Math.cos(angle)-Math.sin(angle)*.45;
    ctx.save();ctx.globalAlpha*=1-ease((fold-.32)/.68);
    ctx.transform(1+horizontal*slope,slope*(1-vertical),-horizontal,vertical,0,0);
    ctx.beginPath();ctx.moveTo(0,-seam);ctx.lineTo(side*310,-seam-155);
    ctx.lineTo(side*310,50);ctx.lineTo(0,50);ctx.closePath();ctx.clip();
    shell.draw(ctx);ctx.restore();
  }
  ctx.restore();
}

export function drawCutaway(ctx,floors,state,bounds,progress,occupants,building){
  const frame=frameBuffer(ctx);
  if(!frame.storeys){
    frame.storeys=[];
    frame.hoist=document.createElement('canvas');
    frame.hoist.width=160;
  }
  const p=state.reduced?1:Math.max(0,Math.min(1,progress));
  const lift=liftAt(building.id,state)??{floor:0,openness:1,direction:0,moving:false};
  const images=floors.map((room,i)=>{
    const image=frame.storeys[i]??=document.createElement('canvas');
    const doors={...lift,floor:Math.round(lift.floor),openness:Math.abs(lift.floor-i)<.02?lift.openness:0};
    paintFloor(image,room,state,occupants[i].filter(person=>!person.lift),doors);
    return image;
  });
  const layout=arrangeStoreys(images,bounds,floors);
  const {slots,shaft,width,height}=layout;
  const unfold=ease((p-.16)/.84),travel=ease(p/.85);
  const fit=layout.scale,scale=fit*(.44+.56*travel);
  const cx=bounds.x+bounds.width/2,cy=bounds.y+bounds.height/2;
  const [fromX,fromY]=bounds.origin||[cx,cy+height*fit*.21];
  const centerX=fromX+(cx-fromX)*travel,centerY=fromY+(cy-fromY)*travel;
  const left=centerX-width*scale*.5,top=centerY-height*scale*.5;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.translate(left,top);ctx.scale(scale,scale);
  const hoist=frame.hoist;
  if(hoist.height!==height)hoist.height=height;
  const g=hoist.getContext('2d');
  g.clearRect(0,0,hoist.width,hoist.height);
  paintShaft(g,slots,hoist.width/2,lift);
  ctx.save();ctx.globalAlpha*=ease((p-.54)/.38);
  ctx.drawImage(hoist,shaft-hoist.width/2,0);ctx.restore();
  for(const [i,slot] of slots.entries()){
    const {image}=slot;
    slot.x=Math.round(slot.x*unfold+(width-image.width)*.5*(1-unfold));
    slot.y=Math.round(slot.y*unfold+(height-image.height)*.5*(1-unfold));
    ctx.save();ctx.globalAlpha*=ease((p-.04-i*.09)/.46);
    ctx.drawImage(image,slot.x,slot.y);ctx.restore();
  }
  ctx.restore();
  if(p<.9){
    const start=bounds.originScale??fit*.6;
    const shellScale=building.private?fit*2.9:fit*1.32;
    const anchor=[centerX,centerY+travel*fit*112];
    openShell(ctx,floors[0],state,anchor,start+(shellScale-start)*travel,p,building);
  }
  // Use the actual diamond and wall profile. Adjacent room rectangles overlap
  // by design and a rectangular target would steal taps on the floor below.
  return (screenX,screenY)=>{
    const u=(screenX-left)/scale,v=(screenY-top)/scale;
    for(let i=slots.length-1;i>=0;i--){
      const slot=slots[i],room=floors[i];
      if(Math.abs(u-shaft)<55&&Math.abs(v-slot.landing+26)<20)return room;
      const [w,d]=room.frontSize;
      const x=u-slot.x-Math.round(d*16)-12,y=v-slot.y-71;
      if(x< -16*d-2||x>16*w+2)continue;
      if(y<Math.abs(x)*.5-66||y>(w+d)*8-Math.abs(x-(w-d)*16)*.5+13)continue;
      return room;
    }
    return null;
  };
}

export function drawOpenRoom(ctx,room,state,bounds,progress,people){
  const frame=frameBuffer(ctx),previous=frame.room;
  const p=state.reduced?1:Math.max(0,Math.min(1,progress));
  if(previous!==room){
    if(previous?.buildingId===room.buildingId&&p===1&&!state.reduced){
      [frame.current,frame.previous]=[frame.previous,frame.current];
      frame.direction=Math.sign(room.floor-previous.floor);
      frame.changedAt=state.t;
    }else frame.changedAt=-Infinity;
    frame.room=room;
  }
  const point=paintFloor(frame.current,room,state,people);
  const {width,height}=frame.current;
  const fit=Math.min(bounds.width/width,bounds.height/height);
  const travel=ease(p/.92),reveal=ease((p-.04)/.46);
  const cx=bounds.x+bounds.width/2,cy=bounds.y+bounds.height/2;
  const [w,d]=room.frontSize;
  const [cornerX,cornerY]=point(w,d);
  const [fromX,fromY]=bounds.origin||[cx,cy+fit*height*.25];
  const destX=cx+(cornerX-width*.5)*fit,destY=cy+(cornerY-height*.5)*fit;
  const anchor=[fromX+(destX-fromX)*travel,fromY+(destY-fromY)*travel];
  const scale=fit*(.44+.56*travel);
  const change=state.reduced?1:ease((state.t-frame.changedAt)/.29);
  const shift=(frame.direction||0)*height*fit*.16;
  const x=Math.round(anchor[0]-cornerX*scale);
  const y=Math.round(anchor[1]-cornerY*scale-(1-change)*shift);
  ctx.save();ctx.imageSmoothingEnabled=false;
  if(change<1){
    const last=frame.previous,lastScale=Math.min(bounds.width/last.width,bounds.height/last.height);
    ctx.save();ctx.globalAlpha*=1-change;
    const lastX=Math.round(cx-last.width*lastScale/2);
    const lastY=Math.round(cy-last.height*lastScale/2+shift*change);
    ctx.drawImage(last,lastX,lastY,last.width*lastScale,last.height*lastScale);
    ctx.restore();
  }
  ctx.save();ctx.globalAlpha*=change*reveal;
  ctx.drawImage(frame.current,x,y,width*scale,height*scale);ctx.restore();
  if(p<.9){
    const start=bounds.originScale??fit*.64;
    openShell(ctx,room,state,anchor,start+(fit*1.24-start)*travel,p);
  }
  ctx.restore();
  return (u,v,z=0)=>{
    const [px,py]=point(u,v,z);
    return [x+px*scale,y+py*scale];
  };
}
