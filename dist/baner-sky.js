import {viewTurn} from './baner-camera.js';
import {paintRidges,paintTowers} from './baner-terrain.js';

// Atmospheric perspective for the far end of Baner's streets. The sky and the
// distance fog share one palette, including during twilight and rain.
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>t*t*(3-2*t);
function mix(a,b,t){
  const u=1-t;
  return Math.round((a>>16)*u+(b>>16)*t)<<16 |
    Math.round((a>>8&255)*u+(b>>8&255)*t)<<8 |
    Math.round((a&255)*u+(b&255)*t);
}
function skyLight({time=17.15,night=0,rain=false}){
  const dusk=smooth(clamp((time-15.2)/2.5));
  const dawn=smooth(clamp((8.6-time)/2.1));
  const warm=Math.max(dusk,dawn);
  const color=(day,low,dark,wet)=>mix(
    mix(mix(day,low,warm),dark,night),mix(wet,0x202c40,night),Number(rain));
  return {
    zenith:color(0x4b92c3,0x647698,0x101c36,0x506579),
    middle:color(0x98c5df,0xeaa78c,0x303f62,0x83939b),
    haze:color(0xf1e4ce,0xffd99b,0x695770,0xb2b7b6),
    fog:color(0xc2cdd0,0xe1af91,0x40455f,0x97a5ac),
    shade:color(0xa4bdd4,0xaa7e86,0x26324e,0x394c61),
    rim:color(0xfffbed,0xffda9c,0x566283,0xbec9cb),
    land:color(0x506977,0x5c5366,0x101b31,0x36495a),
    glow:warm*(1-night)*(1-Number(rain)),night,rain:Number(rain)
  };
}
export function horizonColor(s){
  return '#'+skyLight(s).fog.toString(16).padStart(6,'0');
}

function random(x,y){
  let k=Math.imul(41282731,x)^Math.imul(12475373,y);
  k=Math.imul(k^k>>>15,0x7feb352d);
  k=Math.imul(k^k>>>16,0x846ca68b);
  return ((k^k>>>16)>>>0)/4294967296;
}
function noise(x,y){
  const a=Math.floor(x),b=Math.floor(y),u=smooth(x-a),v=smooth(y-b);
  const top=(1-u)*random(a,b)+u*random(a+1,b);
  const bottom=(1-u)*random(a,b+1)+u*random(a+1,b+1);
  return top*(1-v)+bottom*v;
}
// Precompute the cloud shapes only when the viewport changes. The smaller
// streaks gather near the horizon as the cloud layer recedes.
function makeClouds(w,h){
  const field=new Float32Array(w*h);
  for(let y=0;y<h;y++){
    const k=y/h,v=k*3.8+k*k*7;
    for(let x=0;x<w;x++){
      const u=(x-w/2)/Math.max(h,w*.16)*(.84+k*.64)+10+viewTurn*4;
      const fine=noise(u*7,v*9+23)*.105+noise(u*16,v*17)*.06;
      field[y*w+x]=noise(u,v+4)*.49+noise(u*2,v*2.7)*.22+noise(u*4,v*5)*.125+fine;
    }
  }
  return field;
}

function backdrop(ctx,w,h,extra,field,light){
  const frame=ctx.createImageData(w,h+extra),data=frame.data;
  const {zenith,middle,haze,shade,rim,fog,night,rain,glow}=light;
  function pixel(x,y,col){
    if(x<0||x>=w||y<0||y>=h+extra)return;
    const p=(x+y*w)*4;
    data[p]=col>>16;data[p+1]=col>>8&255;data[p+2]=col&255;data[p+3]=255;
  }
  const cloudSun=mix(rim,shade,.21+rain*.54);
  for(let y=0;y<h;y++){
    const k=y/h;
    const sky=k<.58?mix(zenith,middle,k/.58):mix(middle,haze,(k-.58)/.42);
    const limit=.57+.09*k-rain*.26;
    for(let x=0;x<w;x++){
      const i=y*w+x,d=field[i]-limit;
      let col=mix(sky,0xffce86,glow*clamp(x/w-.28)*k*.75);
      if(night&&random(x,y)<.0012)col=mix(col,0xffefd5,night*(1-k)*.8);
      if(d>-.035){
        const under=field[i]-field[Math.min(h-1,y+3)*w+x];
        const edge=clamp(under*6+.24-d*2.6);
        const lit=mix(shade,cloudSun,clamp(.65-rain*.46+under*2-d*1.7));
        const cloud=mix(lit,rim,edge);
        col=mix(col,cloud,clamp((d+.035)*14)*(1-k*k*.72));
      }
      pixel(x,y,col);
    }
  }

  // From the crest even the most distant sampled terrain can fall below
  // the optical horizon. Continue its sky haze behind the valley.
  for(let y=h;y<h+extra;y++)for(let x=0;x<w;x++){
    const i=((h-1)*w+x)*4;
    pixel(x,y,mix(data[i]<<16|data[i+1]<<8|data[i+2],fog,Math.min(1,(y-h)/14)));
  }
  // Reuse the expensive cloud lighting while the player moves.
  const sky=data.slice(),distance=new Uint8ClampedArray(data.length),depths=new Float32Array(w*(h+extra));
  let ridges;
  return (cam,terrain,grid)=>{
    if(cam&&terrain){
      if(!ridges||terrain!==ridges.terrain||cam.eye!==ridges.eye||
        Math.hypot(cam.right-ridges.right,cam.origin-ridges.origin)>ridges.reuse){
        data.set(sky);
        ridges=paintRidges(cam,terrain,light,mix,pixel,extra);
        distance.set(data);
      }else data.set(distance);
      if(grid&&ridges)paintTowers(cam,grid,ridges,light,mix,pixel,depths);
    }else data.set(sky);
    const top=cam?Math.floor(cam.horizon):h,drop=terrain&&ridges?ridges.rows-top:0;
    const fade=Math.max(2,Math.round(h*.04)),end=Math.max(h,top+drop);
    for(let y=Math.max(0,h-fade);y<end;y++)for(let x=0;x<w;x++){
      const i=(x+y*w)*4;
      const color=data[i]<<16 | data[i+1]<<8 | data[i+2];
      if(drop&&y>=top){
        data[i+3]*=smooth(clamp((end-y-1)/Math.max(fade,drop*.49)));
      }else if(drop<fade)pixel(x,y,mix(color,fog,smooth(clamp((y-end+fade+1)/fade))));
    }
    ctx.putImageData(frame,0,0);
    return drop;
  };
}

// Small flocks alternate between short bursts of flapping and gliding.
// Draw after the skyline so the street and tree canopy occlude each bird.
function birds(c,w,h,t){
  const phase=(t+viewTurn*11+6)%41;
  if(phase>26)return;
  c.fillStyle='#233343ad';
  for(let i=0;i<6;i++){
    const x=Math.round(phase*(w+96)/22-32-i*11+Math.sin(i*4+t*.5)*6);
    if(x< -4||x>w+4)continue;
    const y=Math.round(h*(.28+.055*Math.sin(t*.42+i*.2)+.04*i)+Math.sin(i*4)*8);
    const lift=(t+i*.23)%2.9<1.4?Math.round(Math.sin(t*17+i*3)):-1;
    c.fillRect(x,y,2,1);
    for(const side of [-1,1]){
      c.fillRect(x+side,y-1,1,1);
      c.fillRect(x+side*2,y-1+lift,1,1);
    }
  }
}

let tile,clouds,lastLight,bearing,compose,lastCam,lastTerrain,lastGrid,activeProjection,drop=0;
export function drawSky(c,w,h,horizon,s,cam,terrain,grid){
  activeProjection=cam?.project;
  const rows=Math.min(h,Math.ceil(horizon)+2);
  if(rows<1||w<1){drop=0;return;}
  const extra=cam&&terrain&&grid?Math.round(Math.min(h*.145,cam.focal*.16)):0;
  if(!tile||tile.width!==w||tile.height!==rows+extra||bearing!==viewTurn){
    bearing=viewTurn;
    tile=document.createElement('canvas');tile.width=w;tile.height=rows+extra;
    clouds=makeClouds(w,rows);
    lastLight=null;
  }
  const light=skyLight(s);
  const relight=!lastLight||lastLight.zenith!==light.zenith||lastLight.middle!==light.middle||
    lastLight.haze!==light.haze||lastLight.fog!==light.fog||lastLight.rain!==light.rain;
  if(relight){
    compose=backdrop(tile.getContext('2d'),w,rows,extra,clouds,light);
    lastLight=light;
  }
  // At the near edge of the skyline this shift corresponds to about one pixel.
  const moved=cam?!lastCam||cam.distance!==lastCam.distance||cam.focal!==lastCam.focal||
    Math.hypot(cam.right-lastCam.right,cam.origin-lastCam.origin)*cam.focal>=cam.far:!!lastCam;
  if(relight||moved||terrain!==lastTerrain||grid!==lastGrid){
    drop=compose(cam,terrain,grid);
    lastCam=cam;lastTerrain=terrain;lastGrid=grid;
  }
  c.drawImage(tile,0,0);
  if(!s.rain&&!s.reduced&&s.night<.25)birds(c,w,rows,s.t||0);
}

// The street ground clears everything below the horizon. Restore only
// the valley strip, before the route, nearby walls, plants and people.
export function drawHillView(c){
  if(!drop)return;
  const y=Math.floor(lastCam.horizon),w=tile.width;
  c.drawImage(tile,0,y,w,drop,0,y,w,drop);
}

// A root on the flat near plane must disappear as it crosses the lip
// of the slope, or it would float over the roofs in the valley below.
export function hillVisibility(project,feet){
  if(!drop||project!==activeProjection)return 1;
  return smooth(clamp((feet-lastCam.horizon-drop*.71)/Math.min(11,drop*.29)));
}
