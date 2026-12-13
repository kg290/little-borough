import {weatherWetness} from './weather.js';
import {halo,powerOut,neon,shopStatus,plaque,signs} from './nightlife.js';

const clamp=v=>Math.max(0,Math.min(1,v));
function ramp(hour,from,to){
  const t=clamp((hour-from)/(to-from));
  return t*t*(3-2*t);
}
const band=(hour,a,b,c,d)=>ramp(hour,a,b)*ramp(hour,d,c);
const night=hour=>Math.max(ramp(hour,6.9,4.2),ramp(hour,17.8,19.9));
const quiet=hour=>band(hour,.25,2.75,4.8,6.5);

function lampPower(state,index){
  // Individual loose contacts fade, then catch. Avoid fast periodic flashes,
  // particularly when a whole row of lights is visible in the overview.
  if(state.reduced||state.time<1.5||state.time>4.6)return 1;
  const t=((state.t||0)+index*3.71)%9.2;
  return 1-.8*band(state.time,1.5,2.8,3.6,4.6)*band(t,0,.22,.33,.68);
}

// Ground receives a single union of all shadows. A row of trees should
// cast one patch of shade, even where their crowns overlap.
const casting=new WeakMap();
// Break up the edge of the shade and leave little shafts of light in the canopy.
const crowns=Array.from({length:28},(_,i)=>{
  const angle=i*2.4,r=Math.sqrt((i+1)/28);
  return [Math.sin(angle)*r,Math.cos(angle)*r,2+(i*7)%4];
});
const fringes=crowns.slice(14);
export function drawShadows(ctx,point,state,street){
  const hour=state.time,day=band(hour,5.4,7.4,18.2,19.35);
  const {width,height}=state.projectionSize||ctx.canvas;
  const dark=night(hour);
  if(dark>.01){
    ctx.save();ctx.globalAlpha=dark;
    for(const [i,lamp] of street.lights.entries()){
      const [x,y]=point(lamp.x,lamp.y),r=lamp.radius;
      if(x< -r*2||x>width+r*2||y< -r||y>height+r)continue;
      if(powerOut(lamp.x,lamp.y,state))continue;
      const lit=lampPower(state,i);
      halo(ctx,x,y,r*1.8,r*.85,.62*lit,'#ffda79');
      halo(ctx,x,y,r*1.12,r*.48,.48*lit,'#fff5bb');
    }
    ctx.restore();
  }
  if(day<.01)return;
  const sun=(hour-12)/6;
  const dx=sun*(.55+.82*sun*sun),dy=.16+.21*sun*sun;
  let objects=casting.get(street);
  if(!objects){
    objects=street.props.filter(o=>o.kind==='tree'||o.kind==='yardhouse')
      .concat(street.buildings,street.lights.filter(l=>l.height===35||l.height===38));
    casting.set(street,objects);
  }
  ctx.save();ctx.beginPath();
  const leaves=[];
  function polygon(points){
    ctx.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
    ctx.closePath();
  }
  for(const obj of objects){
    const [x,y]=point(obj.x,obj.y);
    if(x< -320||x>width+320||y< -185||y>height+68)continue;
    if(obj.kind==='tree'||obj.height){
      const tree=obj.kind==='tree',h=tree?45:obj.height;
      const u=x+h*dx,v=y+h*dy,r=tree?3:1.35;
      polygon([[x-r,y],[x+r,y],[u+r,v],[u-r,v]]);
      const w=tree?(obj.v===2?12:21)+Math.abs(dx)*12:6;
      ctx.moveTo(u+w,v);ctx.ellipse(u,v,w,tree?10:3,0,0,Math.PI*2);
      if(tree){
        if(!state.projectionSize)leaves.push([u,v,w]);
        for(const [a,b,r] of fringes){
          ctx.moveTo(u+a*w+r,v+b*12);ctx.ellipse(u+a*w,v+b*12,r,3,0,0,Math.PI*2);
        }
      }
      continue;
    }
    const yard=obj.kind==='yardhouse',shed=yard&&obj.v%4===0;
    const w=yard?shed?4.8:3.71:obj.w,d=yard?shed?3.1:2.11:obj.d;
    const h=yard?32:Math.min(125,obj.h||69);
    const corners=[[x,y],[x+w*16,y+w*8],[x+(w-d)*16,y+(w+d)*8],[x-d*16,y+d*8]];
    const shifted=corners.map(([u,v])=>[u+h*dx,v+h*dy]);
    polygon(shifted);
    for(let i=0;i<4;i++){
      const j=(i+1)%4,a=corners[i],b=corners[j];
      if((b[0]-a[0])*dy<(b[1]-a[1])*dx)polygon([b,a,shifted[i],shifted[j]]);
    }
  }
  const wet=weatherWetness(state.clockTime??hour,state.weather);
  ctx.fillStyle='#202043';ctx.globalAlpha=(.21+.16*Math.abs(sun))*day*(1-wet*.77);
  ctx.fill();
  ctx.fillStyle='#ffdf91';ctx.globalAlpha*=.8;
  const t=state.reduced?0:state.t||0;
  for(const [u,v,w] of leaves){
    for(const [a,b,r] of crowns){
      const x=Math.round(u+a*w+Math.sin(t*1.35+a*7)*1.6),y=Math.round(v+b*11);
      ctx.fillRect(x-1,y,r,1);ctx.fillRect(x+1,y+1,r-1,1);
    }
  }
  ctx.restore();
}

// Centres and half-extents in each 296 x 368 frontage cell. The emission
// map uses the colour of each pane, leaving glazing bars and signs intact.
const panes={
  home:[[38,212,11,15],[79,220,11,14],[80,270,12,16],[141,218,11,14],[138,259,10,13]],
  workshop:[[42,245,16,19],[83,256,24,27],[147,255,24,27],[14,225,9,9]],
  reading:[[66,215,40,18],[70,260,41,32],[149,217,16,18],[149,264,17,17]],
  bakery:[[67,210,46,39],[76,273,52,31],[176,242,12,9],[174,280,13,16]],
  florist:[[47,224,34,28],[47,259,43,19],[156,267,49,25]],
  clinic:[[69,221,56,41],[186,208,26,33],[77,280,56,28],[185,285,30,27]],
  post:[[76,203,57,47],[189,208,32,51],[76,282,66,36],[185,287,29,21],[84,140,13,13]],
  clockmaker:[[58,267,54,38],[161,228,23,14],[157,286,34,27],[9,238,8,9]],
  greenhouse:[[89,288,70,27],[207,283,45,25]],
  cafe:[[70,213,44,34],[172,215,41,41],[76,279,59,30],[169,287,48,31]],
  station:[[81,232,16,16],[87,276,73,36],[200,286,29,25]],
  chandlery:[[69,256,51,29],[124,286,27,35],[198,289,37,20]],
  alder:[[74,163,52,90],[177,196,30,103],[76,278,60,35]],
  gazette:[[96,80,18,17],[85,186,20,64],[87,281,60,31]],
  cinema:[[40,182,13,35],[79,242,74,24],[86,211,23,28],[193,214,36,15]],
  exchange:[[59,230,48,44],[159,251,40,39],[60,277,15,17]]
};
const emission=new WeakMap(),unlit=new WeakMap();
function windowMap(image,regions,house=false,off=false){
  const {width,height}=image;
  const pixels=image.getContext('2d').getImageData(0,0,width,height);
  const tile=document.createElement('canvas');tile.width=width;tile.height=height;
  const g=tile.getContext('2d'),map=g.createImageData(width,height);
  // Quiet the baked amber light across the whole sprite so a shutter never
  // cuts a rectangular patch through the surrounding brick or plaster.
  if(off)regions=[[width/2,height/2,width/2-1,height/2-1]];
  for(const [cx,cy,rx,ry] of regions){
    for(let v=cy-ry;v<=cy+ry;v++)for(let u=cx-rx;u<=cx+rx;u++){
      const at=(v*width+u)*4;
      const r=pixels.data[at],green=pixels.data[at+1],blue=pixels.data[at+2];
      const strength=house?clamp((green-24)/45)*clamp((blue-r+15)/24):
        clamp((r-127)/91)*clamp((green-72)/58)*clamp((green-blue-12)/38);
      if(strength<=.01)continue;
      map.data[at]=off?42:house?255:164;map.data[at+1]=off?60:house?161:101;map.data[at+2]=off?104:50;
      map.data[at+3]=strength*pixels.data[at+3];
    }
  }
  g.putImageData(map,0,0);
  return tile;
}

// The smaller residential sprites have cool, unlit glass in the daytime.
const housePanes=[
  [[51,103,7,7],[135,118,9,6]],
  [[62,87,4,6],[84,95,5,6],[127,96,4,6],[127,121,4,6],[83,116,5,6]],
  [[61,105,8,8],[98,116,8,9],[127,112,5,8]],
  [[71,114,5,6],[128,121,4,6]]
];
export function drawHouseLights(ctx,image,v,left,top,state){
  const dark=night(state.time);
  if(!(dark>.01))return;
  const regions=housePanes[v%4];
  let tile=emission.get(image);
  if(!tile){tile=windowMap(image,regions,true);emission.set(image,tile);}
  ctx.save();ctx.translate(left,top);ctx.globalCompositeOperation='lighter';
  ctx.globalAlpha*=dark*(1-quiet(state.time)*.66);
  ctx.drawImage(tile,0,0);
  for(const [x,y] of regions)halo(ctx,x,y,13,14,.35,'#ffad48');
  ctx.restore();
}

function shutter(g,x,y,wide){
  const width=wide?22:10;
  for(let dx=-width;dx<=width;dx+=2){
    const u=x+dx,v=y+Math.round(dx*.5);
    g.fillStyle='#2a3040';g.fillRect(u,v-30,2,30);
    if(Math.abs(dx)===width)continue;
    for(let j=3;j<30;j+=3){
      g.fillStyle=j>26?'#818690':'#5c6774';g.fillRect(u,v-j,2,2);
      g.fillStyle='#83909a';g.fillRect(u,v-j,2,1);
    }
  }
  g.fillStyle='#cab188';g.fillRect(x-1,y-5,4,2);
}

// Twin strips follow the door posts and step into the arcade above the door.
function doorway(g,x,y,colors,wide,t){
  const [tube,trim]=colors;
  for(const direction of [-1,1]){
    const w=wide?26:15;
    for(let i=0;i<=w;i+=2){
      const dx=i*direction,u=x+dx,v=y+Math.round(dx*.5);
      g.fillStyle=tube;
      g.fillRect(u,v-39+Math.round(6*(i/w)**3),2,2);
      g.fillStyle=trim;
      if((i/2+Math.floor(t*3))%5<2)g.fillRect(u,v-36+Math.round(6*(i/w)**3),1,1);
    }
    const u=x+w*direction,v=y+Math.round(w*.5);
    g.fillStyle=tube;g.fillRect(u,v-33,1,19);g.fillRect(u+2*direction,v-31,1,12);
    g.fillStyle=trim;g.fillRect(u,v-12,1,5);g.fillRect(u-1,v-10,3,1);
    halo(g,u,v-23,10,21,.48,tube);
  }
  halo(g,x,y-37,26,10,.42,tube);
}

// The masks belong to the building layer, under foreground trees and riders.
export function drawFacadeLight(ctx,image,building,left,top,state){
  const {id}=building,regions=panes[id],dark=night(state.time);
  const shop=shopStatus(id,state);
  const desk=id==='home'&&state.lamp;
  if(!regions||dark<.01&&!shop&&!desk)return;
  const dx=building.x+building.door,dy=building.y+building.d;
  const x=Math.round(8+building.door*16),y=Math.round(225+(building.door+building.d)*8);
  const closed=shop&&!shop.open,out=powerOut(dx,dy,state);
  ctx.save();ctx.translate(left,top);
  if(desk&&!out){
    ctx.save();ctx.globalCompositeOperation='lighter';
    halo(ctx,80,270,17,22,.76,'#ffb43b');
    halo(ctx,80,270,8,11,.51,'#fff6ac');
    ctx.restore();
  }
  if(dark>.01||closed){
    const cache=closed||out?unlit:emission;
    let tile=cache.get(image);
    if(!tile){tile=windowMap(image,regions,false,closed||out);cache.set(image,tile);}
    ctx.save();
    if(closed||out){
      ctx.globalCompositeOperation='multiply';ctx.globalAlpha*=.34+.58*dark;
    }else{
      ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha*=dark*(1-quiet(state.time)*.54);
    }
    ctx.drawImage(tile,0,0);
    if(!closed&&!out&&neon[id]){
      if(id==='cinema'){
        halo(ctx,40,182,21,45,.67,'#ff266c');
        halo(ctx,78,242,84,30,.52,'#ff215b');
        halo(ctx,152,229,22,22,.48,'#ef4bff');
      }else doorway(ctx,x,y,neon[id],id==='station',state.reduced?0:state.t||0);
    }
    ctx.restore();
  }
  if(closed){
    shutter(ctx,x,y,id==='cinema');
    plaque(ctx,x,y-17,'CLOSED',['#b17c55','#ffddb1'],0);
  }else if(shop){
    const side=id==='workshop'||building.door>building.w*.55?-1:1;
    plaque(ctx,x+side*23,y-20+side*11,'OPEN',out||dark<.1?['#71957c','#ffe5ab']:neon[id],out?0:dark);
  }
  ctx.restore();
}

// Hour, ambient light reflected by the street, skylight lifting the shadows.
// The same endpoints at midnight keep time scrubbing and live play continuous.
const sky=[
  [0,0x7388d0,0x080e21],[3,0x507bad,0x06172a],[4,0x637fa2,0x111733],
  [5,0xa69bb8,0x32273d],[6,0xe2b3ad,0x322229],[7.4,0xf7e4c7,0x100e0f],
  [9,0xf1f7ff,0x060d0f],[12,0xfffdf3,0x0d0d06],[15,0xfff9ed,0x040303],
  [17,0xffe2c1,0x0e0909],[18,0xf8c49f,0x130c11],[19,0xb49fa5,0x13111b],
  [20,0x8595ac,0x0b1019],[22,0x758eb8,0x090d1b],[24,0x7388d0,0x080e21]
];
function lightColour(a,b,t){
  return 'rgb('+[16,8,0].map(i=>Math.round((a>>i&255)*(1-t)+(b>>i&255)*t)).join(',')+')';
}
function skyLight(ctx,hour,w,h,dark,wet){
  const index=sky.findIndex(([t])=>t>hour);
  const a=sky[index-1],b=sky[index],fraction=ramp(hour,a[0],b[0]);
  // Burn only a fraction of the midtones. Window highlights survive without
  // crushing the shaded side of the façades or dark clothes.
  if(dark>.01){
    ctx.globalCompositeOperation='color-burn';ctx.globalAlpha=.40*dark;
    ctx.fillStyle='#8387be';ctx.fillRect(0,0,w,h);
  }
  ctx.globalCompositeOperation='multiply';ctx.globalAlpha=1;
  ctx.fillStyle=lightColour(a[1],b[1],fraction);ctx.fillRect(0,0,w,h);
  if(wet>.01){
    ctx.globalAlpha=wet*(1-.6*dark);ctx.fillStyle='#b7c8df';ctx.fillRect(0,0,w,h);
    ctx.globalAlpha=1;
  }
  ctx.globalCompositeOperation='screen';ctx.fillStyle=lightColour(a[2],b[2],fraction);
  ctx.fillRect(0,0,w,h);

  const dawn=band(hour,4,5.25,6.3,9),sunset=band(hour,15,17.8,18.3,19.9);
  if(dawn+sunset>.01){
    const light=ctx.createLinearGradient(dawn?w:0,0,dawn?0:w,h*.65);
    light.addColorStop(0,dawn?'#ffab83aa':'#ffac4099');
    light.addColorStop(.48,dawn?'#f88e6a3a':'#ff773327');
    light.addColorStop(1,'#c378c219');
    ctx.globalAlpha=(dawn+sunset)*.5*(1-wet*.78);ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  }
}

// Clear afternoons catch in the haze above the roofs. The narrow rays drift
// with the same wind as the leaves, while the broad skylight stays still.
function airLight(ctx,w,h,hour,wet,t){
  const strength=(band(hour,5.7,7.2,9,12)+band(hour,12,15.7,17.6,19))*(1-wet);
  if(strength<.01)return;
  const east=hour<12;
  ctx.save();
  if(east){ctx.translate(w,0);ctx.scale(-1,1);}
  ctx.globalCompositeOperation='screen';ctx.globalAlpha=strength;
  halo(ctx,w*.14,0,w*.62,h*.96,.18,'#ffda9d');
  const drift=Math.sin(t*.13)*.014;
  const light=ctx.createLinearGradient(w*drift,0,w*(.62+drift),-w*.29);
  for(const [position,alpha] of [[0,'00'],[.06,'19'],[.09,'05'],[.12,'00'],[.20,'00'],[.24,'21'],[.37,'01'],[.42,'0c'],[.45,'00'],[.69,'00'],[.77,'13'],[.91,'00']]){
    light.addColorStop(position,'#ffdf98'+alpha);
  }
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);ctx.restore();
}

let mist;
function morningMist(ctx,x,y,scale,t,amount){
  if(!mist){
    mist=document.createElement('canvas');mist.width=512;mist.height=256;
    const g=mist.getContext('2d');
    for(let i=0;i<25;i++){
      const u=(i*197)%512,v=(i*83)%256,r=64+i*37%87;
      for(const dx of [0,u<256?512:-512])for(const dy of [0,v<128?256:-256]){
        halo(g,u+dx,v+dy,r,6+i*5%17,.6,'#fff2db');
      }
    }
  }
  const wrap=(n,m)=>((n%m)+m)%m;
  ctx.save();ctx.imageSmoothingEnabled=false;
  const {width,height}=ctx.canvas;
  for(const depth of [.75,1.1]){
    const size=Math.max(.64,scale*depth),ox=wrap(x*.67/size+t*7*depth,512),oy=wrap(y*.74/size,256);
    ctx.save();ctx.scale(size,size);ctx.translate(Math.round(ox),Math.round(oy));
    ctx.globalAlpha=amount*(depth<1?.41:.23);
    ctx.fillStyle=ctx.createPattern(mist,'repeat');ctx.fillRect(-512,-256,width/size+514,height/size+258);
    ctx.restore();
  }
  ctx.restore();
}

export function drawLight(ctx,point,state,street){
  const hour=((state.time%24)+24)%24,dark=night(hour);
  const {width:w,height:h}=ctx.canvas;
  const [x,y]=point(0,0),scale=(point(1,0)[0]-x)/16;
  const wet=weatherWetness(state.clockTime??hour,state.weather);
  ctx.save();skyLight(ctx,hour,w,h,dark,wet);
  airLight(ctx,w,h,hour,wet,state.reduced?0:state.t||0);
  if(dark>.01){
    ctx.globalAlpha=dark;ctx.globalCompositeOperation='lighter';
    if(!state.camera&&!state.projectionSize&&state.player&&scale===1){
      const [u,v]=point(state.player.x,state.player.y,state.riding?26:street.id==='coast'?12:21);
      halo(ctx,u,v,20,23,.23,'#ffae7b');
    }
    // Roof fixtures and beach lamps use local coordinates, independent of the street grid.
    for(const [a,b,z,color,radius=37] of street.glows||[]){
      const [u,v]=point(a,b,z);
      halo(ctx,u,v,radius,radius*.93,radius<12?.72:.42,color);
      if(radius>12)halo(ctx,u,v+z+5,radius*1.3,radius*.41,.28,color);
    }
    for(const [i,lamp] of (street.lights||[]).entries()){
      const [u,v]=point(lamp.x,lamp.y,lamp.height);
      if(u< -35*scale||u>w+35*scale||v< -110*scale||v>h+25*scale)continue;
      if(!street.openAir&&powerOut(lamp.x,lamp.y,state))continue;
      const level=lampPower(state,i);
      const offsets=lamp.height===35?[-6,6]:[0];
      for(const off of offsets){
        const a=u+off*scale;
        halo(ctx,a,v,17*scale,19*scale,.54*level,'#ff9c40');
        halo(ctx,a,v,4*scale,5*scale,.95*level,'#fff0ae');
      }
      halo(ctx,u,v+lamp.height*.74*scale,21*scale,32*scale,.19*level,'#ffb54b');
      halo(ctx,u,v+lamp.height*scale,lamp.radius*scale*1.6,lamp.radius*scale*.67,.32*level,'#ffb855');
    }
    for(const sign of signs(street)){
      const [u,v]=point(sign.x,sign.y,26);
      if(u< -36*scale||u>w+36*scale||v< -18*scale||v>h+18*scale)continue;
      if(powerOut(sign.x,sign.y,state)||sign.shop&&!shopStatus(sign.shop,state).open)continue;
      halo(ctx,u,v,28*scale,13*scale,.34,sign.colors[0]);
      halo(ctx,u,v,18*scale,7*scale,.29,sign.colors[1]);
    }
    const afterHours=quiet(hour);
    for(const b of street.buildings||[]){
      const [u,v]=point(b.x+b.door,b.y+b.d,12);
      if(u< -190*scale||u>w+190*scale||v< -160*scale||v>h+280*scale)continue;
      if(powerOut(b.x+b.door,b.y+b.d,state)||shopStatus(b.id,state)?.open===false)continue;
      ctx.globalAlpha=dark*(1-afterHours*(b.id==='cinema'?.9:.54));
      halo(ctx,u,v,36*scale,34*scale,.37,'#ff9542');
      const colors=neon[b.id];
      if(colors){
        halo(ctx,u,v-24*scale,44*scale,21*scale,.38,colors[0]);
        halo(ctx,u,v+18*scale,43*scale,13*scale,.36,colors[0]);
      }
      const [ox,oy]=point(b.x,b.y);
      for(const [cx,cy,rx,ry] of panes[b.id]||[]){
        const sx=ox+(cx-8-b.d*16)*scale,sy=oy+(cy-225)*scale;
        const marquee=b.id==='cinema'&&(cx===40||cx===79);
        halo(ctx,sx,sy,(rx+10)*scale,(ry+10)*scale,marquee?.56:.36,marquee?'#ff2978':'#ffac4e');
      }
    }
  }
  const fog=band(hour,3.95,5,5.65,8.1);
  if(fog>.01){
    ctx.globalCompositeOperation='screen';
    morningMist(ctx,x,y,scale,state.reduced?0:state.t||0,fog);
  }
  // Cool, feathered edges keep the contrast around the moving player.
  ctx.globalCompositeOperation='multiply';ctx.globalAlpha=.25+dark*.12;
  ctx.scale(w,h);
  const edge=ctx.createRadialGradient(.5,.54,.24,.5,.54,.72);
  edge.addColorStop(0,'#ffffff');edge.addColorStop(.44,'#e2e3ef');edge.addColorStop(1,'#372854');
  ctx.fillStyle=edge;ctx.fillRect(0,0,1,1);
  ctx.restore();
}
