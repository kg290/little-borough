import {roadExtent} from './baner-amar.js';
import {roadLevel} from './baner-bypass.js';
import {paintTraffic} from './baner-traffic.js';
import {customVerge,streetTemplate} from './baner-life.js';
import {exterior} from './baner-world.js';
import {bodies,trafficBody} from './baner-vehicles.js';

const range=56;
const outlines=new WeakMap();

// Resolve only the street-facing edges of real footprints. A narrow
// angular cut keeps the side windows and the road ahead out of the mirror.
function facades(buildings,right,back){
  const walls=[];
  for(const building of buildings||[]){
    if(!outlines.has(building))outlines.set(building,exterior(building.poly));
    const poly=outlines.get(building);
    for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[a,b]=poly[(i+1)%poly.length];
      let d=back(x,y),e=back(a,b);
      if(d<1&&e<1||Math.min(d,e)>76)continue;
      let u=-right(x,y),v=-right(a,b);
      if(d<1){u+=(v-u)*(1-d)/(e-d);d=1;}
      if(e<1){v+=(u-v)*(1-e)/(d-e);e=1;}
      u/=d;v/=e;
      if(v-u<.015||v< -1.05||u>1.05)continue;
      walls.push({building,u,v,d,e,depth:(d+e)/2,lit:Math.abs(a-x)>Math.abs(b-y)});
    }
  }
  return walls.sort((a,b)=>a.depth-b.depth).slice(0,14);
}

// The rear camera shares the vehicle's heading and height. Collect once
// for both handlebar mirrors. No traffic simulation or second city pass.
export function rearView(s){
  const p=s.player,{x,y}=p,norm=Math.hypot(p.fx,p.fy)||1;
  const fx=p.fx/norm,fy=p.fy/norm,level=s.drive.level||0;
  const right=(a,b)=>(b-y)*fx-(a-x)*fy,back=(a,b)=>(x-a)*fx+(y-b)*fy;
  const visible=(a,b,extra=0)=>{
    const d=back(a,b);
    return d+extra>1&&d<range&&Math.abs(right(a,b))<(d+extra)*1.2+3;
  };
  const vehicleVisible=(a,b)=>visible(a,b,bodies.bus.half+1);
  const roads=[],objects=facades(s.mirrorBuildings,right,back);
  for(const road of s.mirrorRoads||[]){
    if(road.kind==='rail'||road.width<2.5)continue;
    const poly=road.poly;
    let station=0;
    for(let i=1;i<poly.length;i++){
      const [a,b]=poly[i-1],[u,v]=poly[i],length=Math.hypot(u-a,v-b);
      const origin=station;
      station+=length;
      if(!length||x<Math.min(a,u)-70||x>Math.max(a,u)+70||y<Math.min(b,v)-70||y>Math.max(b,v)+70)continue;
      const dx=(u-a)/length,dy=(v-b)/length;
      const t=Math.max(0,Math.min(length,(x-a)*dx+(y-b)*dy));
      const z=roadLevel(road,a+t*dx,b+t*dy);
      if(Math.abs(z-level)>2.2)continue;
      const start=Math.max(0,t-68),end=Math.min(length,t+68);
      const l=right(a,b),d=back(a,b),dl=fx*dy-fy*dx,dd=-fx*dx-fy*dy;
      if(Math.max(d+start*dd,d+end*dd)<-road.width||Math.min(d+start*dd,d+end*dd)>range+road.width)continue;
      const left=-roadExtent(road,b+t*dy,-1),rightEdge=roadExtent(road,b+t*dy,1);
      roads.push({l,d,dl,dd,start,end,left,rightEdge,road,origin});
    }
    if(road.width>=4.5)for(const {x,y,kind} of streetTemplate(road).props){
      if(kind==='scooter'||!visible(x,y)||customVerge(x,y)||s.traffic?.atBusBay?.(x,y))continue;
      objects.push({prop:kind,depth:back(x,y),lateral:right(x,y)});
    }
    s.traffic?.draw(road,vehicleVisible,(a,b,dx,dy,kind,id,motion)=>{
      const z=roadLevel(road,a,b)-level;
      if(Math.abs(z)>2.2||motion?.opacity===0)return;
      // A long vehicle may still be visible after its centre passes the eye.
      // Cull its oriented footprint before bounding the painter's depth.
      const body=trafficBody(kind,id)||bodies.scooter;
      const along=Math.abs(fx*dx+fy*dy),across=Math.abs(fx*dy-fy*dx);
      const reach=along*body.half+across*body.width,span=across*body.half+along*body.width;
      if(!visible(a,b,reach+span)||back(a,b)+reach<=1)return;
      objects.push({a,b,dx,dy,kind,id,motion,z,depth:back(a,b),lateral:right(a,b),reach,span});
    },s.bus?.coach);
  }
  objects.sort((a,b)=>b.depth-a.depth);
  const night=s.night>.45,eye=s.mode==='car'?1.42:1.66;
  return (g,x0,y0,w,h,side=0)=>{
    g.save();g.beginPath();g.rect(x0,y0,w,h);g.clip();
    // Mirror the finished projection, so a vehicle on the driver's right
    // stays on the right without inverting the painter's face tests.
    g.translate(x0+w/2,y0);g.scale(-1,1);
    const horizon=Math.round(h*.29),focal=w*(side?.81:.54),aim=side*.38;
    g.fillStyle=night?'#27354b':s.rain?'#9daeb7':'#99bfcb';g.fillRect(-w/2,0,w,horizon);
    g.fillStyle=night?'#78635d':'#e6d8b2';g.fillRect(-w/2,horizon-2,w,2);
    const urban=!!s.mirrorBuildings?.length;
    g.fillStyle=night?'#303634':s.rain?'#6b6f68':urban?'#b19e83':'#8e905c';
    g.fillRect(-w/2,horizon,w,h-horizon);
    for(const r of roads){
      const {l,d,dl,dd,start,end,left,rightEdge,road,origin}=r;
      const visibleHalf=w/(2*focal);
      const outside=(t,sign)=>sign*(l+dl*t-aim*(d+dd*t))-visibleHalf*(d+dd*t)>road.width+1;
      if(outside(start,-1)&&outside(end,-1)||outside(start,1)&&outside(end,1))continue;
      // Clip the four corners in local road coordinates at the near plane
      // before projecting them. This includes lanes crossing behind us.
      function strip(a,b,from,to,ink){
        if(d+Math.max(dd*from,dd*to)+Math.max(dl*a,dl*b)<1)return;
        let last=l+dl*from-dd*b,depth=d+dd*from+dl*b;
        const draw=(u,v)=>g.lineTo(focal*(aim-u/v),horizon+focal*eye/v);
        function point(t,offset){
          const u=l+dl*t-dd*offset,v=d+dd*t+dl*offset;
          if((depth<1)!==(v<1))draw(last+(u-last)*(1-depth)/(v-depth),1);
          if(v>=1)draw(u,v);
          last=u;depth=v;
        }
        g.beginPath();point(from,a);point(to,a);point(to,b);point(from,b);
        g.fillStyle=ink;g.closePath();g.fill();
      }
      strip(left-.7,rightEdge+.7,start,end,night?'#696361':'#c3b59c');
      strip(left,rightEdge,start,end,night?'#363941':s.rain?'#585e63':road.surface==='concrete'?'#898886':'#716e69');
      if(road.width<6||road.laneMarkings===false)continue;
      const lanes=Number(road.lanes)||Math.round(road.width/3.5);
      for(let i=1;i<lanes;i++){
        const line=left+(rightEdge-left)*i/lanes;
        if(!road.oneway&&i*2===lanes)strip(line-.1,line+.1,start,end,'#dcaf62');
        else for(let t=Math.floor((start+origin)/6.2)*6.2-origin;t<end;t+=6.2){
          if(t+2.5>start)strip(line-.1,line+.1,Math.max(t,start),Math.min(t+2.5,end),'#e5dfc7');
        }
      }
    }
    for(const item of objects){
      if(item.building){
        const {u,v,d,e,building,lit}=item;
        const a=focal*(aim+u),b=focal*(aim+v);
        if(a>w/2||b< -w/2)continue;
        const height=building.height,base=eye+level;
        const band=(low,high,ink)=>{
          g.fillStyle=ink;g.beginPath();
          g.moveTo(a,horizon+focal*(base-low)/d);g.lineTo(b,horizon+focal*(base-low)/e);
          g.lineTo(b,horizon+focal*(base-high)/e);g.lineTo(a,horizon+focal*(base-high)/d);
          g.closePath();g.fill();
        };
        band(0,height,night?lit?'#514957':'#393542':lit?'#b9a594':'#877c79');
        for(let z=.9;z<height&&z<13;z+=3.4){
          if(z>base+horizon*Math.max(d,e)/focal)break;
          const glow=(building.id+Math.floor(z/3))%3===0;
          band(z,Math.min(height,z+1.45),night?glow?'#cf9757':'#21293b':'#536573');
        }
        continue;
      }
      const reach=item.reach||0;
      if(Math.abs(item.lateral-aim*item.depth)>(item.depth+reach)*w/(2*focal)+(item.span||2)+Math.abs(aim)*reach)continue;
      if(item.prop){
        const k=focal/item.depth,x=focal*aim-item.lateral*k,y=horizon+(eye+level)*k;
        g.fillStyle=night?'#242231':'#51443a';g.fillRect(x-.12*k,y-4*k,Math.max(1,.24*k),4*k);
        if(item.prop==='tree'){
          g.fillStyle=night?'#1e3435':'#4e683f';g.fillRect(x-1.6*k,y-5*k,3.2*k,2.7*k);
          g.fillStyle=night?'#344744':'#779151';g.fillRect(x-1.2*k,y-5.8*k,2.3*k,2.1*k);
        }else{
          g.fillStyle=night?'#ffeab0':'#d7d6ca';g.fillRect(x-.5*k,y-4*k,1.4*k,Math.max(1,k*.25));
        }
        continue;
      }
      const project=(a,b,z=0)=>{
        // Match the windscreen's vehicle projection. A wheel probe can
        // cross the near plane before the bumper, so bound all probe depths.
        const d=Math.max(1,back(a,b)),scale=focal/d;
        return [focal*aim-right(a,b)*scale,horizon+(eye-z-item.z)*scale,d];
      };
      g.globalAlpha=item.motion?.opacity??1;
      const motion=s.reduced?{...item.motion,t:0,distance:0}:item.motion;
      paintTraffic(g,project,item.a,item.b,item.dx,item.dy,item.kind,item.id,s.night,undefined,motion,s.rain);
      g.globalAlpha=1;
    }
    g.restore();
  };
}
