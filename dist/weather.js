import {halo,neon,powerOut,shopStatus,signs} from './nightlife.js';

// Draw shallow pools in the existing lanes. The same piece of asphalt stays wet as the camera pans.
const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,value));
const sites=new WeakMap();

export function weatherWetness(time,setting='auto'){
  if(setting==='clear')return 0;
  if(setting==='rain')return 1;
  if(!Number.isFinite(time))return 0;
  const hour=(time%24+24)%24;
  const shower=(peak,width)=>{
    const fraction=clamp(1-Math.abs(hour-peak)/width);
    return fraction*fraction*(3-2*fraction);
  };
  return Math.max(shower(3,1.5)*.56,shower(7.25,1.55)*.82,shower(20.65,2.10)*.95);
}

// Surface water is a simulation value, shared by both cameras. A storm fills
// the gutters quickly. After it passes, evaporation and drainage take longer.
export function updateRain(state,dt){
  if(state.paused||!(dt>0)||!Number.isFinite(dt)||state.clockRate===0)return;
  const hour=state.clockTime??state.time;
  const rain=weatherWetness(hour,state.weather);
  const previous=Number.isFinite(state.runoff)?clamp(state.runoff):0;
  const seconds=dt*(state.clockRate??1);
  const drain=hour>8&&hour<17?.047:.031;
  state.runoff=previous<rain?Math.min(rain,previous+seconds*rain/5):Math.max(rain,previous-seconds*drain);
}

function roadSites(scene){
  if(sites.has(scene))return sites.get(scene);
  const candidates=(scene.rideZones||[]).filter(([l,t,r,b])=>Math.max(r-l,b-t)>14);
  const roads=candidates.filter(([l,t,r,b],i)=>!candidates.some(([x,y,z,w],j)=>
    i!==j&&x<=l&&y<=t&&z>=r&&w>=b&&(x<l||y<t||z>r||w>b||j<i)));
  let seed=153;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const pools=[];
  for(const [l,t,r,b] of roads){
    const across=r-l>b-t,length=across?r-l:b-t,span=across?b-t:r-l;
    for(let n=1;n<length-.65;n+=1.1+rand()*2.32){
      const bank=.70+rand()*Math.min(.91,span*.26);
      const side=rand()<.13?span*.49+rand()*.24:rand()<.5?bank:span-bank;
      pools.push({x:l+(across?n:side),y:t+(across?side:n),
        size:Math.floor(Math.min(bank*21,8+rand()*15)),phase:rand()*3,sill:rand()*.32});
    }
  }
  const reflections=[];
  for(const lamp of scene.lights||[]){
    let closest=Infinity,near=null;
    for(const [l,t,r,b] of roads){
      const x=clamp(lamp.x,l+.38,r-.38),y=clamp(lamp.y,t+.38,b-.38),distance=(x-lamp.x)**2+(y-lamp.y)**2;
      if(distance<closest){closest=distance;near={x,y,phase:rand()*3,source:lamp};}
    }
    if(near&&closest<5.2)reflections.push(near);
  }
  const fronts=(scene.buildings||[]).filter(b=>neon[b.id]).map(b=>({
    x:b.x+b.door,y:b.y+b.d,shop:b.id,colors:neon[b.id],facade:true
  }));
  const result={pools,reflections,neons:[...fronts,...signs(scene)]};sites.set(scene,result);return result;
}

// A distorted reflection stays directly below its sign. Broken scanlines
// lengthen as the water builds up and ripple without moving the footprint.
function reflectedSign(ctx,x,y,sign,amount,t){
  const width=sign.facade?23:13,rows=Math.ceil((sign.facade?58:39)*Math.sqrt(amount));
  ctx.globalAlpha=amount;
  halo(ctx,x,y+rows*.62,width*1.45,rows*.8,.32,sign.colors[0]);
  for(let i=2;i<rows;i++){
    const f=i/rows,ripple=Math.sin(i*2.72+t*2.6+sign.x),edge=Math.sin(i*4.5+sign.y);
    if(edge+ripple<-.9)continue;
    const l=Math.max(2,Math.round(width*(.32+.22*Math.cos(f*5)+.19*f+.18*edge)));
    const u=x+Math.round(ripple*(2+f*5));
    ctx.globalAlpha=amount*(.25+.62*f)*(1-f**5)*(.72+.27*edge);
    ctx.fillStyle=sign.colors[0];ctx.fillRect(u-l,y+i,2*l+2,1);
    if(i%3!==1)continue;
    ctx.fillStyle=sign.colors[1];ctx.fillRect(u+Math.round(edge*width*.8),y+i,3,1);
    ctx.fillStyle='#ffe4bd';ctx.fillRect(u+Math.round(edge*3),y+i,2,1);
  }
}

function puddle(ctx,x,y,rx,ry,depth,phase,t,rain){
  // Stagger the edges and break up the reflected skyline. The pixel outline
  // changes only with water level, so panning never makes the water fizz.
  ctx.fillStyle='#25475d';ctx.globalAlpha=.1+.44*depth;
  for(let row=-ry;row<=ry;row++){
    const width=Math.round(rx*Math.sqrt(1-(row/(ry+.35))**2));
    const offset=Math.round(Math.sin(row*1.9+phase*3)*1.8);
    ctx.fillRect(x-width+offset,y+row,2*width,1);
  }
  ctx.fillStyle='#80b2c2';ctx.globalAlpha=depth*.53;
  ctx.fillRect(x-rx+2,y-1,rx*2-4,2);
  ctx.fillRect(x-Math.ceil(rx*.55),y+1,rx,1);
  ctx.fillStyle='#cce5db';ctx.globalAlpha=.18+depth*.48;
  ctx.fillRect(x-rx+1,y,Math.max(2,Math.floor(rx*(.28+phase*.25))),1);
  ctx.fillRect(x+2,y+1,Math.max(1,Math.floor((rx-4)*(1-phase*.26))),1);
  ctx.fillRect(x-Math.floor(rx*.42),y+ry,Math.ceil(rx*.77),1);
  if(rain<=.04)return;
  const beat=(t+phase)%(1.7-.62*rain);
  if(beat>.34)return;
  const r=1+Math.floor(beat*18);
  ctx.fillStyle='#e6f5ea';ctx.globalAlpha=(1-beat*2.5)*Math.sqrt(rain);
  ctx.fillRect(x-r,y,2,1);ctx.fillRect(x+r,y,2,1);
  if(r<3)ctx.fillRect(x,y-3,1,2);
  else {ctx.fillRect(x-1,y-1,4,1);ctx.fillRect(x-2,y+1,4,1);}
}

function gutter(ctx,x,y,depth,phase,t){
  // Feed both sides of a grate along the 2:1 curb, then cover its slots
  // from the centre out. Leave the iron rim legible even at high water.
  const length=Math.round(7+depth*(9+phase%4*3));
  const width=Math.round(.7+depth*2.1);
  ctx.fillStyle='#23546e';ctx.globalAlpha=.62*Math.sqrt(depth);
  for(let i=-length;i<length;i+=2){
    const r=Math.round(width*(1-Math.abs(i/length)**2)+.47*Math.sin(phase+i));
    ctx.fillRect(x+i,y+i/2-r,2,2*r+1);
  }
  ctx.fillStyle='#88bcca';ctx.globalAlpha=depth*.73;
  for(let i=-length+4;i<length-4;i+=2)ctx.fillRect(x+i,y+i/2-1,2,1+Number((i+phase)%3===0));
  for(let j=0;j<6;j++){
    const u=x-4+Math.round(j*1.52),v=y-2+Math.round(j*.76);
    ctx.fillStyle='#263f4d';ctx.globalAlpha=.68*depth;ctx.fillRect(u,v,1,2);
    if(Math.abs(j-2.5)<depth*3){
      ctx.fillStyle='#c6eef0';ctx.globalAlpha=.86*depth;ctx.fillRect(u,v,1,1);
    }
  }
  ctx.fillStyle='#d0efe9';
  for(const side of [-1,1]){
    const f=(t*.94+phase*.31+side*.12+1)%1;
    const d=Math.round((length-4)*(1-f))+4;
    ctx.globalAlpha=Math.sin(Math.PI*f)*depth*.94;
    for(let i=0;i<3;i++)ctx.fillRect(x+side*(d-i*2),y+Math.round(side*(d/2-i)),2,1);
  }
}

// The far spray is part of the road. Near-side drops must be drawn on the
// vehicle layer so the wheel does not hide them but a nearer tree still can.
const foreground=new WeakMap();
export function drawWheelSpray(ctx,vehicle,state){
  const batch=foreground.get(vehicle);
  if(!batch)return;
  foreground.delete(vehicle);
  // An offscreen vehicle may not have consumed the previous camera's batch.
  if(batch.ctx!==ctx||batch.t!==state.t||state.reduced)return;
  const alpha=ctx.globalAlpha;
  for(const [dx,dy,power,i] of batch.drops){
    ctx.globalAlpha=alpha*power;
    ctx.fillStyle=i%3===0?'#b1dbea':'#e7faf4';
    ctx.fillRect(dx,dy,i%4===0?1:2,1);
    if(i%3===0)ctx.fillRect(dx,dy+1,1,1);
  }
  ctx.globalAlpha=alpha;
}

// Launch a droplet from an earlier tire position only if the contact was
// actually wet. Trails then land behind the vehicle as it clears the pool.
function spray(ctx,point,vehicle,patches,t,front){
  const {x,y,speed,kind,length,width,opacity=1}=vehicle;
  if(!(speed>.19)||opacity<.1)return;
  const [u,v]=point(x,y);
  const nearby=patches.filter(w=>Math.abs(w.x-u)<86&&Math.abs(w.y-v)<49);
  if(!nearby.length)return;
  const bicycle=kind==='cycle',bus=kind==='bus';
  const fx=vehicle.fx??Math.cos(vehicle.angle),fy=vehicle.fy??Math.sin(vehicle.angle);
  const axles=bicycle?[-.54,.54]:bus?[.74-length/2,length/2-.80]:[.52-length/2,length/2-.54];
  const span=bicycle?0:width/2,pace=Math.min(1,speed/2.4);
  for(const sign of [-1,1])for(const axle of axles){
    const [cx,cy]=point(x+axle*fx-sign*span*fy,y+axle*fy+sign*span*fx);
    const count=bicycle?8:bus?18:14;
    for(let i=0;i<count;i++){
      const age=(t*3.1+i*.618+sign*.17+axle+3)%1;
      const back=age*speed*.32;
      const sx=cx-back*(fx-fy)*16,sy=cy-back*(fx+fy)*8;
      const patch=nearby.find(w=>((sx-w.x)/w.rx)**2+((sy-w.y)/w.ry)**2<1);
      if(!patch)continue;
      const power=pace*Math.sqrt(patch.depth)*(bicycle?.7:1);
      const lateral=sign*age*power*(.46+(i%5)*.21);
      const lift=age*(1-age)*4*power*(4+(i*7)%11);
      const dx=Math.round(sx-lateral*(fy+fx)*16);
      const dy=Math.round(sy+lateral*(fx-fy)*8-lift);
      if(front&&sign===(fx>=fy?1:-1)){
        front.push([dx,dy,(1-age*.55)*power,i]);
        ctx.globalAlpha=opacity*(1-age)*power*.52;
        ctx.fillStyle='#bfe5ea';ctx.fillRect(dx,Math.round(dy+lift),3,1);
        continue;
      }
      ctx.globalAlpha=opacity*(1-age*.68)*power;
      ctx.fillStyle=i%3===1?'#b1dbea':'#e7faf4';
      ctx.fillRect(dx,dy,i%4===0?1:2,1);
      if(i%3===0)ctx.fillRect(dx,dy+1,1,1);
    }
  }
}

export function drawWetGround(ctx,point,scene,state,amount){
  if(!(amount>.01)||!scene.rideZones?.length)return;
  const {pools,reflections,neons}=roadSites(scene),{width:w,height:h}=state.projectionSize||ctx.canvas;
  const visible=(x,y)=>x>=-32&&x<=w+32&&y>=-19&&y<=h+19;
  const rain=weatherWetness(state.clockTime??state.time,state.weather);
  const level=clamp(state.runoff??amount),film=Math.max(level,rain*.14);
  const t=state.reduced?0:state.t||0,patches=[];
  ctx.save();
  for(const pool of pools){
    if(film<=pool.sill)continue;
    const [u,v]=point(pool.x,pool.y);if(!visible(u,v))continue;
    const depth=(film-pool.sill)/(1-pool.sill);
    const x=Math.round(u),y=Math.round(v),rx=Math.round(pool.size*(.33+.67*Math.sqrt(depth)));
    const ry=Math.max(1,Math.round(rx*.31));
    puddle(ctx,x,y,rx,ry,depth,pool.phase,t,state.reduced?0:rain);
    patches.push({x,y,rx,ry,depth});
  }
  for(const [i,drain] of (scene.drains||[]).entries()){
    const [u,v]=point(drain.x,drain.y);if(!visible(u,v))continue;
    const x=Math.round(u),y=Math.round(v);
    gutter(ctx,x,y,level,i,t);
    if(level>.16)patches.push({x,y,rx:10,ry:3+level*3,depth:level});
  }
  const dark=clamp(state.time<12?(7-state.time)/2:(state.time-17.25)/3);
  if(dark>.01){
    ctx.fillStyle='#ffcf88';
    for(const lamp of reflections){
      const [u,v]=point(lamp.x,lamp.y);if(!visible(u,v))continue;
      if(powerOut(lamp.source.x,lamp.source.y,state))continue;
      const x=Math.round(u),y=Math.round(v);
      for(let i=0;i<5;i++){
        const width=13-i*2,offset=Math.round(Math.sin(i*2.1+lamp.phase+t*1.8)*3);
        ctx.globalAlpha=film*dark*(.62-.085*i);ctx.fillRect(x-(width>>1)+offset,y+i,width,1);
      }
    }
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(const sign of neons){
      const [u,v]=point(sign.x,sign.y);
      if(u< -40||u>w+40||v< -84||v>h+12)continue;
      if(powerOut(sign.x,sign.y,state)||sign.shop&&shopStatus(sign.shop,state)?.open===false)continue;
      reflectedSign(ctx,Math.round(u),Math.round(v),sign,film*dark,t);
    }
    ctx.restore();
  }
  if(!state.reduced&&patches.length){
    if(state.clockRate!==0)for(const vehicle of state.vehicles||[]){
      const front=[];
      spray(ctx,point,vehicle,patches,t,front);
      if(front.length)foreground.set(vehicle,{ctx,t:state.t,drops:front});
    }
    if(state.riding&&state.bike)spray(ctx,point,{...state.bike,kind:'cycle'},patches,t);
  }
  ctx.restore();
}

export function drawRain(ctx,state,amount){
  if(!(amount>.01)||state.scene&&state.scene!=='court')return;
  const w=ctx.canvas.width,h=ctx.canvas.height,t=state.t||0;
  ctx.save();ctx.fillStyle='#3c5873';ctx.globalAlpha=amount*.11;ctx.fillRect(0,0,w,h);ctx.restore();
  if(state.reduced)return;
  const count=Math.min(330,Math.ceil(w*h/1050*amount)),wrap=(n,m)=>(n%m+m)%m;
  // Use camera offset at a fraction of the ground speed so the rain retains a little depth.
  const ox=(state.view?.left||0)*.22,oy=(state.view?.top||0)*.22;
  ctx.save();ctx.fillStyle='#d6e4e1';
  for(let i=0;i<count;i++){
    const fall=t*(58+(i%4)*8);
    const x=Math.round(wrap(i*149.41-ox-fall*.25,w+12))-6;
    const y=Math.round(wrap(i*73.29-oy+fall,h+12))-6;
    ctx.globalAlpha=(.33+.09*(i%3))*Math.min(1,amount*2);
    ctx.fillRect(x,y,1,2);ctx.fillRect(x-1,y+2,1,2+i%2);
  }
  ctx.restore();
}

