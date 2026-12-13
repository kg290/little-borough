import {windows} from './trade-art.js';
import {sash,wallParts} from './indoor-finishes.js';
import {halo} from './nightlife.js';
import {weatherWetness} from './weather.js';

const layouts=new WeakMap();
const clamp=n=>Math.max(0,Math.min(1,n));
// Keep shafts, rain and floor projections registered to the same segmented walls as the painter.
export function roomWindows(scene){
  if(layouts.has(scene))return layouts.get(scene);
  const result=[];
  const {x:liftX,w:liftWidth}=scene.lift;
  const pane=(axis,a,b,z,h)=>{
    if(axis==='y'&&a<liftX+liftWidth&&b>liftX){
      // The lift shaft blocks the rear sash, even when its doors are open.
      if(a<liftX)pane(axis,a,liftX,z,h);
      if(b>liftX+liftWidth)pane(axis,liftX+liftWidth,b,z,h);
      return;
    }
    if(b-a<.6)return;
    const at=(s,inset,height)=>axis==='x'?[inset,s,height]:[s,inset,height];
    result.push({a,b,z,h,at,columns:b-a>2.4?3:2});
  };
  if(scene.buildingId==='greenhouse'){
    const [w,d]=scene.frontSize;
    for(const [side,len] of [['x',d],['y',w]]){
      const count=Math.round(len/(scene.floor===1?3.2:2.55));
      for(let i=0;i<count;i++){
        if(scene.floor===1&&side==='x'&&i%2===0)continue;
        pane(side,i*len/count+.12,(i+1)*len/count-.12,scene.floor===1?20:12,scene.floor?25:40);
      }
    }
  }else if(scene.originalShell){
    for(const win of windows[scene.id])pane(...win);
  }else for(const {x,y,endX,endY,style,area} of scene.walls){
    if(style!=='outside')continue;
    const len=endX-x+endY-y,parts=wallParts(len,style),width=len/parts;
    for(let j=0;j<parts;j++){
      const opening=sash(width,j,scene.areas[area].material,scene.buildingId);
      if(!opening)continue;
      const [a,b,z,h]=opening,start=x+y+width*j;
      pane(endX>x?'y':'x',a+start,b+start,z,h);
    }
  }
  layouts.set(scene,result);
  return result;
}

export function indoorSky(state){
  const {time}=state;
  const rain=weatherWetness(state.clockTime??time,state.weather);
  const day=clamp(Math.min(time-5.1,19.8-time)/1.9);
  const low=clamp((Math.abs(time-12)-2.2)/4.8);
  return {rain,low,day,sun:day*(1-rain*.87),reach:.095+.052*low,glow:1-day*.92+day*rain*.34};
}

function shape(c,points,color){
  c.beginPath();
  for(let i=0;i<points.length;i++){
    const x=Math.round(points[i][0]),y=Math.round(points[i][1]);
    if(i)c.lineTo(x,y);else c.moveTo(x,y);
  }
  c.closePath();
  if(color){c.fillStyle=color;c.fill();}
}

export function floorLight(c,point,scene,state){
  const {day,low,sun,reach}=indoorSky(state);
  if(scene.areas[0].openAir)return;
  c.save();
  c.globalCompositeOperation='screen';
  c.globalAlpha=.34*sun+.12*(1-day);
  const light=day<.4?'#729cd8':low>.52?'#ffab3b':'#ffdd85';
  for(const {a,b,z,h,at,columns} of roomWindows(scene)){
    const project=(s,v)=>point(...at(s,v*reach,0));
    for(let i=0;i<columns;i++){
      const l=a+(b-a)*i/columns+.07,r=a+(b-a)*(i+1)/columns-.065;
      for(const bottom of [z,z+h*.5]){
        const top=bottom+h*.5-1.3;
        shape(c,[project(l,bottom),project(r,bottom),project(r,top),project(l,top)],light);
      }
    }
  }
  c.restore();
}

// Enamel shade, pierced brass rim and a pull chain on a forged bracket.
function sconce(c,x,y,dir,on){
  const dot=(u,v,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dir*u-(dir<0?w-1:0),y+v,w,h);};
  dot(-6,-15,3,11,'#412934');dot(-6,-14,2,9,'#976446');
  for(let j=0;j<6;j++)dot(j-5,-14+j,2,2,'#583535');
  dot(-5,-10,6,1,'#db9659');dot(-1,-9,3,5,'#513634');dot(0,-9,1,4,'#efb964');
  dot(4,-1,1,10,'#704431');dot(4,8,1,2,'#eba14e');
  dot(-4,-1,9,3,'#422330');dot(-2,1,5,2,on?'#fff6ae':'#c6a272');
  for(let i=0;i<5;i++){
    dot(-i-1,i-5,3+i*2,1,'#442b36');dot(-i,i-5,1+i*2,1,'#20665f');
    dot(-i,i-5,i+1,1,'#467c68');dot(1-i,i-5,1,1,'#86a46e');
  }
  dot(-5,0,11,1,'#c1803e');dot(-4,1,9,1,on?'#ffdd80':'#835330');
}

function garland(c,point,length,height,glow){
  const count=Math.floor(length*1.4);
  c.globalCompositeOperation='source-over';
  let lastY;
  for(let i=0;i<=count*10;i++){
    const t=i/(count*10),sag=Math.abs(Math.sin(t*Math.PI*3));
    const [u,v]=point(.14,.19+t*(length-.29),height-3-sag*4);
    const x=Math.round(u),y=Math.round(v);
    c.fillStyle='#442432';
    c.fillRect(x,Math.min(y,lastY??y),2,1+Math.abs(y-(lastY??y)));
    lastY=y;
    if(i%10!==5)continue;
    c.fillRect(x,y,1,3);
    c.fillStyle='#be783f';c.fillRect(x-1,y+3,3,2);
    c.fillStyle=glow>.25?'#ffef9a':'#e6cd9c';c.fillRect(x,y+3,1,3);
    if(glow>.25){
      c.globalCompositeOperation='screen';
      halo(c,x,y+4,10,12,glow*.78,'#ff9c2e');
      c.globalCompositeOperation='source-over';
    }
  }
}

export function roomLight(c,point,scene,state){
  if(scene.areas[0].openAir)return;
  const [w,d]=scene.frontSize,greenhouse=scene.buildingId==='greenhouse';
  const {rain,day,sun,low,reach,glow}=indoorSky(state);
  const t=state.reduced?0:state.t||0;
  const height=greenhouse?[62,54,49][scene.floor]:scene.originalShell?54:48;
  const warm=low>.52?'#ff973f':'#ffd789';
  const power=!state.powerCut;
  c.save();
  shape(c,[point(0,0,height),point(w,0,height),point(w,0),point(w,d),point(0,d),point(0,d,height)]);
  c.clip();
  // Keep the far corners cool and dark. The inner pools below bring back the colour of each lamp.
  c.globalCompositeOperation='multiply';
  c.globalAlpha=.11+.42*glow;
  c.fillStyle='#434075';c.fillRect(0,0,c.canvas.width,c.canvas.height);
  c.globalCompositeOperation='screen';c.globalAlpha=1;
  for(const [index,{a,b,z,h,at,columns}] of roomWindows(scene).entries()){
    const project=(s,v,inset=0)=>point(...at(s,inset,v));
    const [x,y]=project((a+b)*.5,z+h*.55),size=(b-a)*16;
    halo(c,x,y,size*.98,38,.19+sun*.15,day<.4||rain>.5?'#669cfe':warm);
    if(sun>.05){
      const target=project((a+b)*.5,0,(z+h)*reach);
      const beam=c.createLinearGradient(x,y,...target);
      beam.addColorStop(0,warm+'99');beam.addColorStop(.6,warm+'49');beam.addColorStop(1,warm+'04');
      c.globalAlpha=sun*(greenhouse?.25:.42);
      for(let i=0;i<columns;i++){
        const l=a+(b-a)*i/columns+.09,r=a+(b-a)*(i+1)/columns-.09;
        shape(c,[project(l,z+h),project(r,z+h),project(r,0,(z+h)*reach),project(l,0,(z+h)*reach)],beam);
      }
      c.globalAlpha=1;
    }
    for(let i=0;i<7;i++){
      const k=i+index*11,phase=(k*.371+t*(rain>.3?.63:.094))%1;
      const s=a+(.1+.8*(k*.613%1))*(b-a);
      if(rain>.3){
        const [u,v]=project(s,z+3+(h-6)*(1-phase));
        c.fillStyle='#b6e9ff98';c.fillRect(Math.round(u),Math.round(v),1,2+k%3);
      }else if(sun>.15){
        const [u,v]=project(s,(1-phase)*(z+h*.55),phase*(z+h*.55)*reach);
        c.globalAlpha=sun*.83*Math.sin(phase*Math.PI);
        c.fillStyle='#fff2b0';c.fillRect(Math.round(u+Math.sin(k+t*.8)*2),Math.round(v),1,1);
      }
    }
    c.globalAlpha=1;
  }
  if(['cafe','home','florist','bakery','cinema'].includes(scene.id))garland(c,point,d,height,power?glow:0);
  for(const dir of [1,-1]){
    const [a,b]=dir===1?[.47,d-.69]:[w-.69,.47];
    const [u,v]=point(a,b,height-19);
    c.globalCompositeOperation='source-over';sconce(c,Math.round(u),Math.round(v),dir,power&&glow>.24);
    if(power){
      c.globalCompositeOperation='screen';
      halo(c,u,v+2,20,19,glow*.85,'#ffaf38');
      halo(c,u,v+14,40,44,glow*.62,'#ff761c');
      halo(c,...point(a+dir*.89,b-dir*.89),58,25,glow*.52,'#ffa426');
    }
  }
  c.globalCompositeOperation='screen';
  if(power){
    const {x,w:width,d:depth}=scene.lift;
    halo(c,...point(w*.46,d*.46,6),106,72,glow*.27,'#ffb45a');
    halo(c,...point(x+width*.5,depth+.18,36),36,36,glow*.37,'#ff9d4a');
    halo(c,...point(x+width*.5,depth+1.3),53,23,glow*.46,'#ffb13d');
  }
  for(const [kind,x,y,fw,fd,id] of scene.wingGoods){
    const active=power&&(kind==='desk'?state.lamp:id&&state.switches?.[scene.id+'/'+id]);
    const [u,v]=point(x+fw*.5,y+fd*.5);
    if(power&&(active||kind==='readingTable'||kind==='nightstand'||kind==='cakeCase')){
      const fire=kind==='oven',light=active?.57:glow*.48;
      const lamp=kind==='desk'||kind==='readingTable'||kind==='nightstand';
      const lx=u-(kind==='desk'?fw*2.6:0),ly=v-(lamp?25:14);
      halo(c,lx,ly,27,24,light,fire?'#ff6418':'#ffa533');
      halo(c,u,v-3,48,23,light*.59,'#ff9536');
    }
    if(kind==='lowTeaTable'||active&&(kind==='espresso'||kind==='oven'||kind==='autoclave')){
      const [bx,by]=kind==='lowTeaTable'?point(x+fw-.35,y+fd*.5,12):point(x+fw*.35,y+fd*.5,24);
      for(let i=0;i<8;i++){
        const rise=(i*1.73+t*5)%14;
        c.globalAlpha=.72*(1-rise/14);
        c.fillStyle='#ffecc1';c.fillRect(Math.round(bx+1.8*Math.sin(rise*.52+t*2)),Math.round(by-rise),2,2);
      }
      c.globalAlpha=1;
    }
  }
  c.restore();
}
