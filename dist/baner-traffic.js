import {getAvatar,jacket} from './baner-avatars.js';
import {bodies,carModels,trafficBody} from './baner-vehicles.js';

// Vehicle-local coordinates run forward along the road, right across it, then up.
const paints=[
  ['#f4f2e7','#d8d8cf','#929897'],['#d5ddd9','#98a6ad','#5b7283'],
  ['#638392','#375773','#1f344c'],['#cc6647','#a43a30','#68262b'],
  ['#b7b1a6','#817e7b','#4a4a50'],['#efebe0','#cbc7b8','#8f8e87'],
  ['#636875','#393f49','#242832'],['#f8f4e9','#e1ddd3','#a8adaf'],
  ['#a4625d','#6c3039','#411f2d'],['#9ab0a6','#546f67','#374749']
];
const black='#202229',rubber='#16191f',trim='#454c50',glass='#324a56',sky='#7799ab',glint='#c6d7d5';
const gold='#f3b732',ivory='#efdfbe',signs=[-1,1];
// Cab, cargo boards, raised battens and tarpaulin.
const freight=[
  ['#168580','#a33f28','#e17136','#365364'],
  ['#db7932','#276e71','#5fac99','#344b57'],
  ['#aa4330','#904128','#df8839','#3a5851']
];
const truckAxles=[-3.23,-1.95,3.15];
const carBodies=new Map(carModels.map(([id])=>[id,bodies[id]]));
const tyreProfile=Array.from({length:16},(_,i)=>[Math.sin(i*Math.PI/8),Math.cos(i*Math.PI/8)]);
const shirts=['#586575','#205658','#7b5040','#584658'];
const caps={red:'#bb5033',teal:'#399579',gold:'#e8aa42',violet:'#9467b0'};
function headwear(look,outfit){
  if(!look)return Object.hasOwn(caps,outfit)?caps[outfit]:caps.red;
  return ['scout','sunny','monsoon'].includes(look.id)?look.accent[2]:look.hair[1];
}
export const liveries=[
  ['Paprika','#ff8c5d','#dd5539','#96322d'],['Kingfisher','#75c8ef','#357ab2','#244667'],
  ['Marigold','#ffe49b','#ecab3a','#a96021'],['Jade','#91ddbd','#3c9080','#25595c'],
  ['Pearl','#fffbe5','#e9e4d7','#89949a'],['Plum','#be8dc5','#89548d','#533652']
];

// Overview uses a taller vertical scale. Supply depth for the same front/side
// visibility tests as Street without changing the map coordinates.
export function overviewVehicle(point,x,y){
  return (a,b,z)=>[...point(a,b,z*1.7),100+x+y-a-b];
}

// Pass null for an empty cab at pickup or drop-off, {outfit} while aboard.
export function paintTraffic(c,project,x,y,dx,dy,kind,id=0,night=0,rider,motion,rain=false){
  const taxi=kind==='taxi';
  const delivery=kind==='delivery';
  const bus=kind==='bus',auto=kind==='auto',parked=kind==='parked'||delivery,cycle=kind==='bike';
  const bike=cycle||parked||kind==='scooter'||kind==='motorcycle';
  const seed=Math.abs(Math.trunc(id)),car=kind==='car';
  const player=motion?.player,motorcycle=!cycle&&bike&&(kind==='motorcycle'||motion?.model==='motorcycle'||seed%3===2);
  const ride=player&&(car||bike||auto);
  const travel=motion?.wheelDistance??motion?.distance??0;
  const turn=parked?0:motion?.turn||0,speed=Math.abs(motion?.speed||0);
  const steering=turn*(player?.49/(1+speed*speed*.011):.36);
  const suspension=(auto||bike)&&!parked?Math.sin(travel*1.75)*.04:0;
  const look=getAvatar(rider?.avatar),helmetInk=headwear(look,rider?.outfit);
  // Keep each vehicle's proportions stable across turns and camera changes.
  const selected=car&&(player||motion?.showcase);
  const model=selected&&(motion.model||(seed===bodies.sport.id?'sport':null));
  const dims=cycle?bodies.bike:bike?motorcycle?bodies.motorcycle:bodies.scooter:
    model&&carBodies.get(model)||trafficBody(kind,seed)||bodies.sedan;
  const hatch=dims===bodies.hatch,utility=dims===bodies.suv,sport=dims===bodies.sport;
  const {half:l,width:w}=dims,h=dims.height+(auto?suspension:0);
  const norm=Math.hypot(dx,dy)||1;
  dx/=norm;dy/=norm;
  // Keep contact patches planted. The sprung body pitches on the
  // brakes, leans out of a corner and settles after a raised crossing.
  const heave=motion?.suspension||0,pitch=motion?.pitch||0,roll=(motion?.roll||0)*.05;
  const bank=player&&bike?(motion.roll??turn*Math.min(speed/6,1))*(cycle?.135:.185):
    player&&auto?-(motion.roll??turn*Math.min(speed/6,1))*.041:0;
  function fixed(u,v,z){
    return project(x+dx*u-dy*v,y+dy*u+dx*v,z);
  }
  function p(u,v,z){
    if(bank){v+=z*bank;z*=1-bank*bank*.5;}
    if(player&&z>.3)z+=Math.min(1,(z-.3)*3)*(heave+pitch*u+roll*v);
    return fixed(u,v,z);
  }
  const centre=p(0,0,0);
  if(!centre||centre[2]<1)return;
  const top=p(0,0,h);
  if(!top||top[2]<1)return;
  const unit=(centre[1]-top[1])/h;
  if(unit<.45)return;
  const detail=unit>5,close=unit>9,lit=!parked&&night>.36;
  // Windows and cabin shading follow the sky even with the lamps off.
  const switched=player&&typeof motion.headlights==='boolean';
  const running=switched?motion.headlights:lit;
  const braking=!parked&&motion?.braking;
  const door=taxi&&motion?.door||0;
  const driverDoor=player&&car?Math.min(1,Math.max(0,motion.door||0)):0;
  const driverSide=motion?.side===-1?-1:1;
  const signal=player?motion.indicator:motion?.indicator??(Math.abs(turn)>.22?Math.sign(turn):0);
  const pulse=!parked&&(motion?.t||0)%.74<.36;
  const blinking=side=>pulse&&(motion?.hazards||signal===side);
  const [light,body,dark]=bus?(seed%3?['#75bc86','#318260','#185842']:['#e68a69','#bb4336','#812d28']):
    auto?['#585a5d','#33363a','#1a1f26']:taxi?['#fffef5','#e5e8e6','#acb9c6']:
    (player||motion?.showcase)&&car?(liveries[motion.paint]||liveries[0]).slice(1):
    player&&motorcycle?['#74b7ea','#296699','#223d66']:
    player&&bike?['#a8ecce','#52afa4','#2b756e']:
    car&&id===-14?['#f7c65a','#dba138','#885325']:paints[seed%paints.length];
  const headlights=running?'#fffac6':'#e5e7db',rear=braking?'#ff4126':running?'#f95136':'#ad251d';
  // Omitting a body crossing the near plane prevents enormous inverted polygons.
  const corners=[p(-l,-w,0),p(-l,w,0),p(l,w,0),p(l,-w,0)];
  const topCorners=[p(-l,-w,h),p(-l,w,h),p(l,w,h),p(l,-w,h)];
  for(const a of [...corners,...topCorners]){
    if(!a||a[2]<1)return;
  }
  // At dashboard height a taller vehicle's roof faces away from us.
  // The projected winding also works for the overhead isometric view.
  const [a,b,d]=topCorners;
  const above=(b[0]-a[0])*(d[1]-a[1])<(b[1]-a[1])*(d[0]-a[0]);
  // Ignore projection roundoff when travelling exactly across the camera.
  // Otherwise the near leg and the visible lights can swap every few frames.
  const approaching=corners[2][2]<corners[1][2]-1e-6;
  const nearSide=corners[2][2]<corners[3][2]-1e-6?1:-1;
  const window=lit?'#172732':glass,reflection=lit?'#375366':sky;
  function shape(color,...points){
    c.fillStyle=color;c.beginPath();
    for(const a of points){
      if(!a||a[2]<1)return;
      c.lineTo(Math.round(a[0]),Math.round(a[1]));
    }
    c.closePath();c.fill();
  }
  function dot(u,v,z,color,width,height=width){
    const a=p(u,v,z);
    if(!a||a[2]<1)return;
    const size=unit*centre[2]/a[2],b=Math.max(1,Math.round(width*size)),d=Math.max(1,Math.round(height*size));
    c.fillStyle=color;c.fillRect(Math.round(a[0]-b/2),Math.round(a[1]-d/2),b,d);
  }
  function line(color,a,b,width=.05){
    if(!a||!b||a[2]<1||b[2]<1)return;
    c.strokeStyle=color;c.lineWidth=Math.max(1,Math.round(unit*width));
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();
  }
  function roof(color,a,b,v,z){
    shape(color,p(a,-v,z),p(a,v,z),p(b,v,z),p(b,-v,z));
  }
  function lamp(u,v,z,front,width){
    const ink=front?headlights:rear;
    if(running||!front&&braking){
      dot(u,v,z,front?'#ffe99e35':'#fa331d40',width*1.9,.42);
      dot(u,v,z,front?'#fff4b558':'#ff351457',width*1.34,.26);
    }
    dot(u,v,z,ink,width,.12);
  }
  function indicator(u,v,z){
    if(!blinking(Math.sign(v)))return;
    if(player)dot(u,v,z,'#ff9e254c',.39,.29);
    dot(u,v,z,'#ffb21c',bike?.14:.18,.14);
  }
  function reverseLamp(u,v,z,width=.21){
    if(!player||!motion.reversing)return;
    dot(u,v,z,'#fffcdd47',width*1.54,.22);
    dot(u,v,z,'#fffbea',width,.11);
  }
  function taxiLight(){
    const a=p(-.24,0,h+.04),size=unit*centre[2]/a[2];
    const width=Math.max(14,Math.round(size*1.2)),height=Math.max(7,Math.round(size*.47));
    const left=Math.round(a[0]-width/2),bottom=Math.round(a[1]);
    if(lit){
      c.fillStyle='#ffb23740';c.fillRect(left-3,bottom-height-3,width+6,height+6);
    }
    c.fillStyle=black;c.fillRect(left-1,bottom-height-1,width+2,height+2);
    c.fillStyle=lit?'#ffdb64':gold;c.fillRect(left,bottom-height,width,height);
    c.fillStyle='#fff1ad';c.fillRect(left+1,bottom-height,width-2,1);
    c.fillStyle=black;c.font='bold '+height+'px Arial,sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    c.fillText('TAXI',Math.round(a[0]),bottom-Math.floor(height/2),width-1);
  }
  // The front edge stays on the B-pillar. The rear edge swings clear of
  // the wheel arch, carrying the glass, belt stripe, lock and reflector.
  function rearDoor(){
    const angle=door*1.24,side=motion.side;
    const at=(d,z)=>p(-.18-d*Math.cos(angle),side*(w+d*Math.sin(angle)-.22*Math.max(0,z-1)),z);
    const band=(ink,a,b,z,t)=>shape(ink,at(a,z),at(b,z),at(b,t),at(a,t));
    shape(side>0?body:dark,at(0,.35),at(.91,.35),at(1.21,.82),at(1.21,1.05),at(0,1.05));
    band(black,0,1.21,1.02,1.75);
    band(lit?'#854e365e':'#5780969c',.06,1.12,1.11,1.68);
    band(lit?'#bd855d':sky,.07,1.12,1.51,1.68);
    line(glint,at(.06,1.7),at(1.16,1.7),.05);
    band('#d3831e',0,1.08,.61,.79);
    band('#ffbf36',0,1.1,.69,.79);
    band(trim,.79,1.04,.85,.91);
    line('#4c5358',at(1.2,1.68),at(1.2,.82),.07);
    line(black,at(1.2,.82),at(.91,.35),.07);
    line(lit?'#ffda85':ivory,at(.06,.4),at(.9,.4),.055);
    line('#f76733',at(1.03,.55),at(1.12,.71),.08);
  }
  // Fit the silhouette to the visible pane so the cap stays inside the glass on turns.
  function seat(pane,u,passenger,fromBehind=false,outfit=rider?.outfit,person=look){
    const actor=passenger&&person;
    const band=(ink,r,z,t)=>shape(ink,pane(u-r,z),pane(u+r,z),pane(u+r,t),pane(u-r,t));
    if(passenger){c.save();c.globalAlpha*=rider?.opacity??1;}
    band(black,.28,.11,.35);
    band(actor?jacket(actor,outfit)[2]:passenger?'#296566':'#b8b7aa',.24,.13,.34);
    band('#38282a',.17,.34,.7);
    if(!fromBehind)band(actor?actor.skin[3]:'#c18a64',.14,.37,.6);
    if(passenger){
      band(actor?actor.hair[1]:'#672f27',.22,.59,.69);
      band(headwear(actor,outfit),.18,.65,.82);
      c.restore();
    }
  }
  // Project both edges of a tyre. A flat ellipse has no visible tread
  // when followed directly from behind. Axles ignore the sprung body.
  function playerWheel(u,v,r,rim){
    const yaw=u>0?steering:0,cos=Math.cos(yaw),sin=Math.sin(yaw);
    const width=car?(sport?.155:.132):motorcycle?.123:.102;
    const lateral=v-Math.sign(v)*width;
    const at=(a,b,z)=>fixed(u+a*cos-b*sin,lateral+a*sin+b*cos+bank*z,z);
    const span=at(r,0,r)[0]-at(-r,0,r)[0];
    const face=width*(span<0?-1:1);
    const ring=(k,d=face)=>tyreProfile.map(([a,b])=>at(a*r*k,d,r*(1+b*k)));
    const inner=ring(1,-face),outer=ring(1);
    shape('#191820ba',at(-.16,-width,0),at(.16,-width,0),at(.16,width,0),at(-.16,width,0));
    shape(rubber,...inner);
    const start=inner[4][2]<inner[12][2]?0:8;
    for(let i=start;i<start+8;i++){
      const next=(i+1)%16;
      shape(i%4===1?'#23262e':rubber,inner[i],inner[next],outer[next],outer[i]);
    }
    shape(rubber,...outer);
    if(!rim||Math.abs(span)<3)return;
    const metal=sport?'#9cabb3':'#c9c9bf';
    shape(metal,...ring(sport?.76:.68));
    shape(sport?'#232931':'#343a44',...ring(sport?.65:.54));
    const hub=at(0,face,r),phase=travel/r,spokes=sport?7:5;
    for(let i=0;i<spokes;i++){
      const theta=phase+i*2*Math.PI/spokes,k=r*(sport?.67:.56);
      line(metal,hub,at(k*Math.sin(theta),face,r+k*Math.cos(theta)),.045);
    }
    shape(sport?gold:'#eef1e3',...ring(.17));
  }
  function wheel(u,v,r,rim=true){
    if(ride)return playerWheel(u,v,r,rim);
    const a=p(u,v,r);
    const steer=u>0?turn*.36:0;
    const forward=r*Math.cos(steer),across=r*Math.sin(steer);
    const span=(p(u+forward,v+across,r)[0]-p(u-forward,v-across,r)[0])*.5;
    const ry=r*unit*centre[2]/a[2],rx=Math.max(.34*ry,Math.abs(span));
    for(const [k,ink] of [[1,rubber],[.63,'#bdc0bd'],[.48,trim]]){
      c.fillStyle=ink;c.beginPath();c.ellipse(a[0],a[1],rx*k,ry*k,0,0,Math.PI*2);c.fill();
      if(!rim||!detail||rx<2)return;
    }
    if(!close)return;
    // The axle keeps its phase through stops and restarts, including on bends.
    const phase=parked?seed:travel/r;
    for(let i=0;i<5;i++){
      const angle=phase+i*Math.PI*.4;
      const dx=Math.sin(angle)*span*.48,dy=-Math.cos(angle)*ry*.48;
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(a[0]+dx,a[1]+dy);
      c.strokeStyle='#afb6bb';c.lineWidth=Math.max(1,ry*.12);c.stroke();
    }
    dot(u,v,r,'#dedfd4',r*.36);
  }
  c.save();
  if(ride){
    const k=w*(bike?.72:1);
    for(const [scale,ink] of [[1,'#1b1e285c'],[.89,'#191c27a0']]){
      const x=l*scale,y=k*scale,end=auto?.35:.7;
      shape(ink,p(-x,-y*.7,0),p(-x,y*.7,0),p(-x*.76,y,0),p(x*.66,y,0),
        p(x,y*end,0),p(x,-y*end,0),p(x*.66,-y,0),p(-x*.76,-y,0));
    }
  }else{
    shape('#1b1e285c',...corners);
    roof('#191c27a0',-l*.92,l*.92,w*.87,.01);
  }
  if(rain&&detail&&(running||player&&!approaching&&braking)){
    // Reflections trail towards the camera, regardless of the lane bearing.
    const end=approaching?l:-l;
    for(const side of bike||auto?[0]:signs){
      const [a,b]=p(end,side*w*.7,0);
      c.save();
      c.fillStyle=approaching?'#ffe6a1':braking?'#ff321d':'#e8542e';
      c.globalAlpha*=(approaching||braking) ? .54 : .32;
      for(let i=0;i<15;i++){
        const r=unit*(.17+.095*Math.sin(seed+i*8));
        c.fillRect(Math.round(a-r+Math.sin(i*17)),Math.round(b+unit*i*.12),Math.ceil(2*r),Math.ceil(unit*.07));
        c.globalAlpha*=.89;
      }
      c.restore();
    }
  }
  // The player's switched beams are projected onto the road before traffic.
  if(lit&&!switched){
    const beams=bike||auto?[0]:signs;
    for(const s of beams)for(let i=0;i<5;i++){
      const d=2+i*1.12,v=s*w*.7,k=d*.2+.11,aim=v+turn*d*.2;
      shape('#ffda8310',p(l,v-.25,.03),p(l,v+.25,.03),p(l+d*.78,aim+k,.03),
        p(l+d,aim+k*.51,.03),p(l+d,aim-k*.51,.03),p(l+d*.78,aim-k,.03));
    }
  }
  if(lit&&braking){
    for(const s of bike?[0]:signs){
      const v=s*w*.7;
      shape('#fa281222',p(-l,v-.12,.01),p(-l,v+.12,.01),p(-l-1.1,v+.34,.01),p(-l-1.1,v-.34,.01));
    }
  }
  if(bike){
    const shirt=player?(look?jacket(look,rider.outfit)[2]:'#246166'):['#a16144','#8eaaa5','#c3b8a5','#5b7c96','#46465c','#d7d2c2','#8b4d55','#608384'][seed%8];
    if(!detail){
      line(black,p(-.77,0,.31),p(.77,0,.31),.55);
      dot(-.35,0,.76,body,.91,.54);
      if(!parked){
        dot(-.16,0,1.42,shirt,.68,.86);
        dot(0,0,2.1,black,.55,.57);
      }
      dot(approaching?.61:-1,0,approaching?1.26:.75,approaching?headlights:rear,.43,.19);
      if(player)for(const side of signs)indicator(approaching?.61:-1,.24*side,approaching?1.26:.75);
      if(!approaching)reverseLamp(-1,0,.6,.12);
      c.restore();return;
    }
    const lean=player?0:turn*.23*Math.min(1,speed*.2);
    const bar=(u,v)=>u-v*Math.sin(steering);
    if(cycle){
      // At chase angles the projected rim nearly folds onto itself.
      // Rounded joins keep the bottom of the tyre at ground level.
      c.lineJoin='round';
      // One crank turn per 9.6 world units. Opposed pedals drive both knees.
      const phase=travel*Math.PI/4.8,sway=Math.sin(phase)*.055,frame='#eb5530';
      const skin=look?.skin[3]||'#b77850',cap=player?helmetInk:gold;
      const hip=p(-.24,0,1.13),shoulder=p(.1,sway,1.61),crank=p(-.04,0,.44);
      const radius=.345,axle=l-radius-.015;
      const tube=(a,b)=>{line('#5b2927',a,b,.135);line(frame,a,b,.075);};
      function rim(u){
        const r=radius,hub=fixed(u,r*bank,r),yaw=u>0?steering:0;
        const at=(a,k=1)=>{
          const z=r+r*k*Math.cos(a),d=r*k*Math.sin(a);
          return fixed(u+d*Math.cos(yaw),d*Math.sin(yaw)+z*bank,z);
        };
        if(close)for(let i=0;i<6;i++)line('#c4c7be',hub,at(travel/r+i*Math.PI/3,.93),.025);
        c.beginPath();
        for(let i=0;i<20;i++){
          const [a,b]=at(i*Math.PI/10);
          c.lineTo(a,b);
        }
        c.closePath();c.strokeStyle=rubber;c.lineWidth=Math.max(2,Math.round(unit*.11));c.stroke();
        line('#ffb52e',at(travel/r,.63),at(travel/r,.92),.09);
        dot(u,0,r,trim,.13);
      }
      function leg(s){
        const side=.18*s,u=-.04+s*.205*Math.sin(phase),z=.44+s*.205*Math.cos(phase);
        const du=u+.24,dz=z-1.13;
        // Bend the knee forward while keeping the heel planted on its pedal.
        const bend=Math.sqrt(Math.max(0,.25/(du*du+dz*dz)-.25));
        const knee=p(-.24+du*.5-dz*bend,side,1.13+dz*.5+du*bend),shoe=p(u,side,z);
        line(trim,crank,shoe,.08);
        line('#232737',hip,knee,.24);line('#33405a',knee,shoe,.18);
        line(black,p(u-.12,side,z),p(u+.16,side,z),.15);
        line(ivory,p(u-.12,side,z-.04),p(u+.16,side,z-.04),.045);
      }
      function arm(s){
        const grip=bar(.5,s*.38),elbow=p(.23,s*.31,1.4),hand=p(grip,s*.38,1.34);
        line(shirt,p(.1,s*.19+sway,1.59),elbow,.19);
        line(skin,elbow,hand,.13);dot(grip,s*.38,1.34,black,.13);
      }
      rim(-axle);rim(axle);leg(-nearSide);
      const rearHub=p(-axle,0,radius),post=p(-.21,0,1),fork=p(.54,0,1.05);
      line(trim,rearHub,crank,.12);tube(rearHub,post);tube(post,crank);
      tube(post,fork);tube(crank,fork);tube(fork,p(axle,0,radius));
      line(glint,fork,p(.5,0,1.34),.09);
      line(black,p(bar(.5,-w),-w,1.34),p(bar(.5,w),w,1.34),.085);
      line(black,p(-.46,0,1.1),p(-.09,0,1.1),.14);
      dot(-.04,0,.44,trim,.29);dot(-.04,0,.44,glint,.14);
      const sideView=Math.abs(fork[0]-post[0])>unit*.33;
      if(approaching||sideView)lamp(.59,0,1.2,true,.2);
      if(!approaching||sideView)lamp(-.51,0,.93,false,.19);
      arm(-nearSide);leg(nearSide);
      function pack(){
        line('#302931',p(-.47,0,1.19),p(-.22,sway,1.64),.43);
        line(motion?.parcel?gold:'#965336',p(-.47,0,1.2),p(-.23,sway,1.61),.35);
        dot(-.4,sway,1.4,ivory,.27,.06);
      }
      if(approaching)pack();
      line('#1d2833',hip,shoulder,.56);line(shirt,hip,shoulder,.48);
      if(!approaching)pack();
      arm(nearSide);
      dot(.19,sway,1.71,skin,.24,.28);
      dot(.22,sway,1.86,look?.hair[1]||black,.44,.39);
      if(approaching||sideView){
        dot(.33,sway,1.83,skin,approaching?.35:.22,.28);
        dot(.41,sway,1.87,black,approaching?.36:.13,.07);
      }
      dot(.21,sway,2.03,cap,.52,.18);dot(.2,sway,2.14,cap,.36,.1);
      dot(.19,sway,2.12,ivory,.27,.05);dot(.45,sway,1.96,cap,.25,.07);
      if(player){
        for(const side of signs)indicator(bar(.5,side*w),side*w,1.34);
        if(!approaching)reverseLamp(-.55,0,.8,.11);
      }
      c.restore();return;
    }
    for(const u of [-.78,.79])wheel(u,0,.33);
    line(trim,p(-.77,0,.36),p(.77,0,.36),.16);
    line(black,p(-.94,.28,.36),p(-.12,.28,.41),.14);
    line('#bab9ac',p(-.93,.28,.37),p(-.53,.28,.39),.07);
    line(motorcycle?glint:light,p(.8,0,.36),p(.44,0,1.31),motorcycle?.1:.26);
    shape(body,p(.59,-.25,.56),p(.59,.25,.56),p(.96,.24,.61),p(1.11,0,.53),p(.96,-.24,.61));
    if(!motorcycle){
      shape(body,p(.72,-.24,.36),p(.72,.24,.36),p(.57,.36,1.23),p(.57,-.36,1.23));
      line(light,p(.58,-.27,1.12),p(.58,.27,1.12),.05);
      line(dark,p(.65,0,.51),p(.57,0,1.08),.12);
    }
    roof(body,-1.08,-.05,.37,.78);roof(black,-.98,.06,.32,.98);
    if(motorcycle){
      dot(.16,0,.92,body,.49,.44);dot(.15,0,1.13,light,.33,.09);
      dot(.02,0,.58,trim,.51,.38);
      if(player){
        for(let i=0;i<3;i++)line(glint,p(-.06,.25*nearSide,.58+i*.08),p(.17,.25*nearSide,.58+i*.08),.035);
        line(ivory,p(.06,.25*nearSide,.98),p(.36,.22*nearSide,1.09),.08);
        line(trim,p(-.88,.36*nearSide,.4),p(-.25,.34*nearSide,.38),.18);
        line(glint,p(-.89,.36*nearSide,.46),p(-.41,.34*nearSide,.45),.05);
      }
    }else if(player){
      roof('#6f3d2b',-1.02,.1,.33,.99);
      line('#d8a46c',p(-1.05,.33*nearSide,.95),p(.01,.33*nearSide,.95),.06);
      line(ivory,p(.59,.32*nearSide,1.15),p(.69,.22*nearSide,.56),.12);
    }
    for(const s of signs){
      shape(body,p(-1.09,s*.31,.82),p(-.13,s*.37,.9),p(.04,s*.32,.51),p(-.78,s*.32,motorcycle?.73:.51));
      line(light,p(-1.04,s*.33,.83),p(-.18,s*.37,.88));
      line(trim,p(-1.01,s*.31,.95),p(-.34,s*.31,.97),.06);
      if(close)line(dark,p(-.73,s*.36,.7),p(-.31,s*.37,.79));
      line(black,p(bar(.43,s*.4),s*.4,1.32),p(bar(.35,s*.59),s*.59,1.58));
      dot(bar(.35,s*.59),s*.59,1.58,trim,.17,.12);
    }
    function handle(){
      line(black,p(bar(.49,-.53),-.53,1.31),p(bar(.49,.53),.53,1.31),.09);
      dot(.5,0,1.29,light,.55,.29);
      if(approaching)lamp(.58,0,1.32,true,.33);
      if(approaching)for(const side of signs)indicator(.56,.28*side,1.28);
    }
    if(!approaching||parked)handle();
    if(delivery){
      // An insulated box on the pillion seat. Show the lid and the two
      // visible sides as the player walks around the scooter.
      for(const sign of signs){
        const y=.395*sign;
        shape('#e6b635',p(-1.16,y,.99),p(-.36,y,.99),p(-.36,y,1.72),p(-1.16,y,1.72));
        line('#3d3527',p(-1.15,y,1.56),p(-.37,y,1.56),.05);
        line('#7c581e',p(-.98,y,1.13),p(-.57,y,1.13),.07);
      }
      const end=approaching?-.36:-1.16;
      shape('#b78427',p(end,-.4,.98),p(end,.4,.98),p(end,.4,1.72),p(end,-.4,1.72));
      line(black,p(end,-.4,1.56),p(end,.4,1.56),.06);
      roof('#f5ce5b',-1.16,-.36,.41,1.72);
    }
    if(parked)line(trim,p(-.2,0,.42),p(-.28,w,0));
    else{
      const shoulder=(motorcycle?.04:-.11)+suspension;
      const helmet=player?helmetInk:seed%5===3?'#75352b':seed%5===1?'#c7c9bf':black;
      function limbs(s){
        line('#252939',p(-.25,s*.24,1),p(.25,s*.32,.84),.21);
        line('#2f3546',p(.25,s*.32,.84),p(.09,s*.36,.45),.18);
        line(black,p(.06,s*.36,.44),p(.31,s*.36,.45),.13);
        line(shirt,p(shoulder,s*.26+lean,1.71),p(.02,s*.37+lean*.6,1.39),.2);
        line(look?.skin[3]||'#ac7251',p(.02,s*.37+lean*.6,1.39),p(bar(.44,s*.44),s*.44,1.31),.13);
        dot(bar(.43,s*.44),s*.44,1.32,black,.14,.1);
      }
      limbs(-nearSide);
      line('#2b2a33',p(-.24,0,.98),p(-.24,0,1.2),.55);
      line(shirt,p(-.25,0,1.07),p(shoulder,lean,1.78),.58);
      line('#19223655',p(-.22,-.22,1.11),p(shoulder,-.22+lean,1.73),.13);
      limbs(nearSide);
      if(seed%2===0&&!approaching){
        dot(-.39,lean*.5,1.45,'#1d2832',.48,.58);
        dot(-.46,lean*.5,1.44,'#494f59',.39,.47);
        dot(-.48,lean*.5,1.41,'#c19a62',.3,.06);
      }
      const head=shoulder+.06;
      dot(head,lean,1.84,'#895438',.25,.25);
      dot(head,lean,2.04,helmet,.4,.44);dot(head,lean,2.08,helmet,.49,.27);
      dot(head,lean,2.29,helmet,.34,.1);
      dot(head,lean,2.31,'#d2d5d888',.23,.06);
      if(player)dot(head-.09,lean,2.22,ivory,.3,.05);
      if(approaching||Math.abs(p(1,0,0)[0]-centre[0])>unit*.73){
        dot(head+.14,lean,2.06,'#1b2631',approaching?.43:.24,.2);
        dot(head+.15,lean,2.1,reflection,approaching?.36:.18,.08);
      }else dot(head-.1,lean,1.94,'#8d4735',.21,.06);
      if(approaching)handle();
    }
    if(!approaching){
      dot(-1.08,0,.76,trim,.48,.22);lamp(-1.08,0,.76,false,.31);
      reverseLamp(-1.08,0,.66,.14);
      dot(-1.08,0,.55,ivory,.34,.16);
      for(const side of signs)indicator(-1.1,.23*side,.74);
    }
    c.restore();return;
  }

  if(kind==='truck'){
    const [cab,box,rib,tarp]=freight[seed%freight.length];
    const split=1.7,cap=3.14;
    // The load stands proud of the cab. Its front lip stays visible over
    // the windscreen even when the dashboard camera is below roof level.
    if(approaching)shape(tarp,p(split,-w,cap),p(split,w,cap),p(split,w,h),p(split,-w,h));
    for(const s of signs){
      const span=s>0?corners[2][0]-corners[1][0]:corners[0][0]-corners[3][0];
      if(span<.55)continue;
      const v=s*w;
      const panel=(ink,a,b,z,t)=>shape(ink,p(a,v,z),p(b,v,z),p(b,v,t),p(a,v,t));
      panel(black,-l,l,.52,1.2);
      panel(box,-l,split,1.09,2.95);
      panel(tarp,-l,split,2.88,h);
      panel(cab,split,l,.66,cap);
      panel(window,2.14,4.08,1.88,2.82);
      if(detail&&span>9){
        panel(trim,-1.22,.53,.45,1.03);
        panel('#879291',-1.13,.44,.82,.96);
        panel(black,split,1.85,1.05,cap);
        panel(black,-l,split,1.1,1.26);
        panel(gold,-l,split,1.26,1.35);
        panel(rib,-l,split,2.69,2.85);
        panel('#21162244',-l,split,2.56,2.69);
        for(let i=0;i<=6;i++){
          const u=-l+.07+i*.975;
          panel(rib,u-.056,u+.056,1.34,2.7);
          if(close&&span>35&&i<6){
            // Hand-painted lozenges in the six boarded sections.
            shape(ivory,p(u+.22,v,2),p(u+.49,v,2.26),p(u+.76,v,2),p(u+.49,v,1.74));
            dot(u+.49,v,2,cab,.17);
          }
        }
        for(let i=0;i<4;i++){
          const u=-3.55+i*1.5;
          line('#b2a68b',p(u,v,h),p(u,v,2.73));
          if(close){
            shape('#13253270',p(u-.72,v,2.88),p(u,v,3.45),p(u-.07,v,2.88));
            line('#232b32',p(u-.52,v,3),p(u,v,3.36));
          }
        }
        panel(reflection,2.15,4.07,2.42,2.79);
        panel(black,2.7,2.81,1.87,2.83);
        panel(ivory,1.87,l,1.57,1.75);
        panel(gold,1.87,l,2.88,3.05);
        panel(black,2.15,2.49,1.76,1.84);
        panel(trim,3.84,l,.39,.6);
        if(close){
          panel('#29313d8c',2,2.06,.7,2.84);
          panel('#29313d8c',2.04,2.57,.88,.95);
          panel('#29313d8c',3.82,4.2,1.07,1.14);
          panel(black,3.77,3.98,2.06,2.52);
          panel(glint,3.77,3.98,2.37,2.51);
          panel('#ffffff60',3.37,3.54,1.89,2.8);
        }
        if(s<0)panel('#20192a2b',-l,l,1,cap);
        if(running)for(const u of [-4,-1.3,1.45])dot(u,v,1.17,'#ffd65d',.14,.1);
      }
      if(span>9)indicator(4.05,v,1.38);
      if(unit>2)for(const u of truckAxles)wheel(u,v,.53);
    }
    if(above){
      roof(tarp,-l,split,w,h);
      roof(ivory,split,l,w,cap);
      if(detail){
        roof('#ffffff20',-l,split,w*.76,h);
        for(let i=0;i<4;i++){
          const u=-3.55+i*1.5;
          line('#c6b89f',p(u,-w,h),p(u,w,h),.07);
        }
        roof(cab,split+.1,l-.24,w*.92,cap);
        if(close)for(const side of signs)line('#fff9ce5a',p(2.01,side*.77,cap),p(3.81,side*.77,cap),.08);
      }
    }
    for(const s of signs){
      const front=s>0,f=s*l;
      const span=front?corners[3][0]-corners[2][0]:corners[1][0]-corners[0][0];
      if(span<.55)continue;
      const end=(ink,a,b,z,t)=>shape(ink,p(f,a,z),p(f,b,z),p(f,b,t),p(f,a,t));
      for(const side of signs)end(rubber,side*.8,side*1.23,.02,.65);
      end(black,-w,w,.48,1.17);
      if(front){
        end(cab,-w,w,.86,cap);
        end(window,-1.22,1.22,1.87,2.79);
        if(detail){
          end(reflection,-1.22,1.22,2.39,2.77);
          end(black,-.06,.06,1.87,2.8);
          end(black,-.72,.72,.84,1.57);
          for(let i=0;i<4;i++)end('#b5bdbc',-.67,.67,.94+i*.17,1+i*.17);
          end(ivory,-w,w,1.64,1.78);
          end(gold,-w,w,2.85,3.06);
          end('#ae3b27',-.58,.58,2.85,3.06);
          for(const side of signs){
            line(black,p(f,side*1.18,1.88),p(f,side*.54,2.1));
            dot(f,side*1.15,3,running?'#ffdf81':ivory,.16,.1);
            end(black,side*.84,side*1.24,.85,1.06);
            if(close){
              end('#ffffff49',side*.88,side*.99,2.01,2.77);
              end(black,side*1.08,side*1.21,2.1,2.53);
              end('#f1e5b1',side*.77,side*.95,2.88,3.03);
            }
          }
        }
      }else{
        end(box,-w,w,1.13,2.92);
        end(tarp,-w,w,2.88,h);
        end(ivory,-1.15,1.15,1.49,2.47);
        if(detail){
          end(rib,-w,w,2.62,2.82);
          end(gold,-w,w,1.22,1.34);
          for(const side of signs){
            end(rib,side*1.16,side*1.29,1.34,2.7);
            line('#c6b89f',p(f,side*1.1,h),p(f,side*.65,2.75));
            shape(cab,p(f,side*.82,1.98),p(f,side*.97,2.35),p(f,side*1.11,1.98),p(f,side*.97,1.61));
          }
          if(span>=44){
            // Keep the hand-painted tailboard lettering on its own plane.
            const a=p(f,-.8,2.42),b=p(f,.8,2.42),size=p(f,0,1.54)[1]-p(f,0,2.42)[1];
            c.save();
            c.transform((b[0]-a[0])/54,(b[1]-a[1])/54,0,size/24,a[0],a[1]);
            c.font='900 12px monospace';c.textAlign='center';c.textBaseline='middle';
            c.fillStyle='#8e3020';c.fillText('HORN OK',27,6,53);
            c.fillStyle='#1f4b53';c.fillText('PLEASE',27,18,49);
            c.restore();
          }else if(span>10){
            end('#a25b3e',-.69,.69,2.08,2.28);
            end('#486565',-.59,.59,1.69,1.89);
          }
        }
      }
      if(detail)end(gold,-.3,.3,.55,.75);
      if(span>2)for(const side of signs){
        lamp(f,side*.99,.84,front,.31);
        indicator(f,side*1.22,.85);
      }
    }
    c.restore();return;
  }

  const belt=bus?1.39:auto?.88:utility?1.11:sport?.88:1.01,r=bus?.55:auto?.31:utility?.41:sport?.372:.36;
  const axles=bus?[-3.62,3.68]:auto?[-1.1]:selected?[-l+.65,l-.69]:hatch?[-1.37,1.34]:[-1.49,1.54];
  const cap=bus?l:auto?1.19:hatch?.48:sport?.24:.58,back=bus?-l:auto?-1.53:utility?-1.81:hatch?-1.58:sport?-.88:-1.27;
  const capW=bus?w:auto?w*.94:w*.81;
  const nose=hatch?1.3:sport?1.14:1.45,tail=utility||hatch?-l+.07:sport?-1.86:-2;
  const broadside=Math.abs(p(1,0,0)[0]-centre[0])>Math.abs(p(0,1,0)[0]-centre[0]);
  const hinge=sport?.88:1.12,pillar=sport?-.52:-.15;
  // The glass and mirror swing on the same hinge as the front door.
  function frontDoor(){
    const a=driverDoor*1.18,length=hinge-pillar;
    const at=(d,z)=>p(hinge-d*Math.cos(a),driverSide*(w+d*Math.sin(a)-Math.max(0,z-belt)*.19),z);
    const band=(ink,start,end,z,t)=>shape(ink,at(start,z),at(end,z),at(end,t),at(start,t));
    const edge=hinge-cap+.05;
    shape(black,at(0,.4),at(length,.4),at(length,h-.04),at(edge,h-.04),at(0,belt));
    shape(window,at(.1,belt+.05),at(length-.08,belt+.05),at(length-.08,h-.13),at(edge,h-.13));
    line(reflection,at(edge,h-.19),at(length-.07,h-.19),.11);
    band(driverSide>0?body:dark,.02,length-.03,.44,belt);
    band(light,.02,length-.03,belt-.08,belt);
    band(trim,length-.34,length-.12,belt-.22,belt-.14);
    band('#ff6041',length-.18,length-.05,.48,.54);
    line(black,at(.04,belt+.11),at(.27,belt+.11),.16);
  }
  // Which flank is visible depends on the camera position, including at
  // shallow angles where the vehicle itself hides the far door.
  const sideSpan=s=>s>0?corners[2][0]-corners[1][0]:corners[0][0]-corners[3][0];
  const doorInFront=sideSpan(driverSide)>=.55;
  if(!detail){
    for(const s of signs){
      const v=s*w,f=s*l;
      if((corners[2][0]-corners[1][0])*s>0){
        shape(dark,p(-l,v,.14),p(l,v,.14),p(l,v,belt),p(-l,v,belt));
        shape(window,p(bus||auto?-l:tail,v,belt),p(bus||auto?l:nose,v,belt),p(cap,v,h),p(back,v,h));
        if(auto)line(gold,p(-l,v,.88),p(l,v,.88),.12);
        if(car)line(body,p(-.17,v,belt),p(-.17,v,h),.1);
        if(bus){
          line(ivory,p(-l,v,belt),p(l,v,belt),.37);
          for(let u=-4;u<l;u+=1.6)line(black,p(u,v,belt),p(u,v,h));
        }
        if(taxi)line(gold,p(-l,v,.72),p(l,v,.72),.2);
        if(unit>2){
          for(const u of axles)dot(u,v,r,rubber,r*1.85,r*1.85);
          if(auto)dot(1.35,0,.3,rubber,.52,.58);
        }
      }
      if((s>0)===approaching){
        shape(body,p(f,-w,.18),p(f,w,.18),p(f,w,belt),p(f,-w,belt));
        const edge=s>0?cap:back;
        shape(auto&&!approaching?black:reflection,p(f,-w,belt),p(f,w,belt),p(edge,capW,h),p(edge,-capW,h));
        if(auto)line(gold,p(f,-w,belt),p(f,w,belt),.27);
        for(const d of signs){
          dot(f,d*w*.7,.68,s>0?headlights:rear,.33,.16);
          if(player)indicator(f,d*w*.9,.68);
          if(s<0)reverseLamp(f,d*w*.45,.68);
        }
      }
    }
    if(above)roof(auto?black:bus?ivory:light,back,cap,capW,h);
    if(taxi)dot(-.24,0,h+.18,gold,1.1,.36);
    c.restore();return;
  }
  if(door&&motion.side!==nearSide){rearDoor();motion.passenger?.();}
  if(driverDoor&&!doorInFront)frontDoor();
  for(const s of signs){
    if(ride&&sideSpan(s)>=.55)continue;
    for(const u of axles)wheel(u,ride?w*s:w*s*.79,r,false);
  }
  if(ride)roof(black,-l+.39,auto?1.15:l-.39,w*.83,.33);
  else roof(black,-l,auto?1.15:l,w,.31);
  roof(light,-l,auto?1.23:l,w,belt);
  if(car||taxi){
    for(const s of signs){
      line('#ffffff61',p(nose,s*w*.73,belt),p(l-.1,s*w*.58,belt),.06);
      line('#20273447',p(nose,s*w*.78,belt),p(l-.1,s*w*.67,belt),.04);
    }
    if(!hatch&&!utility)line(dark,p(-l+.12,-w*.82,belt),p(-l+.12,w*.82,belt));
    if(sport){
      for(const side of signs){
        shape(dark,p(1.08,side*.32,belt),p(1.22,side*.51,belt),p(1.84,side*.4,belt),p(1.91,side*.31,belt));
        line(black,p(1.27,side*.39,belt),p(1.71,side*.35,belt),.085);
      }
    }
  }
  for(const s of signs){
    const v=w*s;
    if(sideSpan(s)<.55)continue;
    const panel=(ink,a,b,z,t)=>shape(ink,p(a,v,z),p(b,v,z),p(b,v,t),p(a,v,t));
    const sideInk=s>0?body:dark;
    panel(sideInk,-l,auto?.98:l,.3,belt);
    panel(trim,-l,auto?.98:l,ride?.31:.27,.38);
    if(bus){
      panel('#e5e7df',-l,l,belt,h);
      panel('#ced8d1',-l,l,1.17,1.39);
      panel(light,-l,l,1.04,1.17);
      panel(dark,-l,l,.43,.51);
      shape(light,p(-l,v,1.22),p(-2,v,.68),p(1,v,.63),p(-1.8,v,.46));
      line('#ffffff88',p(-l,v,1.23),p(-1.8,v,.5),.04);
      panel(black,-l+.11,l-.12,1.65,3.51);
      for(let i=0;i<10;i++){
        const a=-l+.21+i*1.13,b=a+1.02;
        if(s<0&&(i===4||i===9)){
          // Folding leaves reveal the lit aisle and three high-contrast treads.
          const open=motion?.doors||0,leaf=.51-.44*open;
          panel(black,a,b,.3,3.46);
          if(open){
            panel(lit?'#815941':'#343942',a,b,.78,3.27);
            panel(lit?'#f2c989':'#88969b',a,b,2.95,3.23);
            panel(lit?'#fff5b5':ivory,a+.17,b-.17,3.17,3.26);
            panel('#24262e',a+.22,b-.22,1.04,2.92);
            for(let j=0;j<3;j++){
              const z=.34+j*.19;
              panel('#616361',a,b,z,z+.1);
              panel('#ffcd55',a,b,z+.1,z+.16);
            }
            for(const u of [a+.15,b-.15])line(gold,p(u,v,.88),p(u,v,2.54),.06);
          }
          for(const d of signs){
            const edge=d>0?a:b,rail=edge+d*leaf;
            panel(black,edge,rail,.31,3.4);
            if(leaf>.14){
              panel(lit?'#936845':glass,edge+d*.03,rail-d*.07,.63,3.31);
              panel(lit?'#efb96e':sky,edge+d*.03,rail-d*.07,2.73,3.31);
              panel(trim,edge,rail,1.1,1.19);
            }
            line(gold,p(rail-d*.055,v,1.25),p(rail-d*.055,v,2.35),.05);
          }
          panel(ivory,a,b,.31,.37);
          continue;
        }
        panel(lit?'#936845':glass,a+.04,b-.04,1.71,3.36);
        panel(lit?'#efb96e':sky,a+.04,b-.04,2.73,3.36);
        const seated=player&&rider&&i===6;
        if(seated||(i+seed)%3||i===9){
          const z=2.17+(i%3)*.08;
          dot(a+.49,v,z-.38,seated?(look?jacket(look,rider.outfit)[2]:'#286965'):shirts[(i+seed)%4],.52,.45);
          dot(a+.49,v,z-.16,'#885844',.2,.18);
          dot(a+.48,v,z,'#202932',.31,.38);
          if(close){
            panel(lit?'#d79868':'#96634d',a+.46,a+.64,z-.14,z+.06);
            panel('#202932',a+.35,a+.66,z+.07,z+.15);
            panel('#bdd2dd25',a+.05,b-.05,1.88,2.55);
          }
          if(seated)dot(a+.49,v,z+.13,helmetInk,.42,.18);
        }
        panel('#1b2935',a,b,2.69,2.78);
        if(close)line('#d2ebf644',p(a+.12,v,2.26),p(a+.42,v,3.33),.13);
      }
      if(close){
        for(const u of [-4.27,-2.67,1.61,2.61,4.26]){
          panel('#18283277',u,u+.04,.54,1.05);
          panel('#e4dfce',u+.09,u+.24,.88,.94);
        }
        for(const u of [-5.65,1.94,4.32]){
          panel('#ffb344',u,u+.15,.54,.63);
          panel('#ffc363',u,u+.15,3.55,3.64);
        }
        panel('#f6f3dd',-2.46,-1.05,.6,.95);
        const [u,t]=p(-1.75,v,.76);
        c.fillStyle='#1f5549';c.textAlign='center';c.textBaseline='middle';
        c.font='bold '+Math.round(unit*.33)+'px sans-serif';c.fillText('PMPML',u,t,1.26*unit);
      }
      for(let j=0;j<4;j++)panel(dark,-5.56,-4.51,.45+j*.13,.5+j*.13);
    }else if(auto){
      shape(black,p(-l,v,.84),p(cap,v,.84),p(cap,v,h),p(back,v,h),p(-l,v,1.92));
      panel('#58463d',-1.18,.03,.92,1.95);
      panel('#373c40',.15,cap,.92,1.95);
      if(!player&&motion&&seed%3){
        dot(-.73,v,1.33,seed%2?'#985849':'#527c79',.53,.68);
        dot(-.71,v,1.77,'#352834',.33,.36);dot(-.6,v,1.73,'#a26d50',.18,.2);
      }
      panel('#1a2329',.16,.71,.95,1.13);
      // The front pane already carries the driver in a head-on view.
      if(broadside||!approaching){
        const driver=player&&look,shirt=driver?jacket(look,rider.outfit)[2]:'#b29d80';
        const skin=driver?look.skin[3]:'#b08058',seatZ=1.35+suspension;
        line(shirt,p(.48,v,1.08),p(.61,v,seatZ+.23),.42);
        dot(.63,v,seatZ+.39,skin,.32,.35);
        dot(.56,v,seatZ+.46,driver?look.hair[1]:black,.27,.21);
        dot(.62,v,seatZ+.56,player?helmetInk:black,.39,.12);
        line(shirt,p(.61,v,seatZ+.2),p(.75,v,seatZ-.01),.17);
        line(skin,p(.75,v,seatZ-.01),p(1.02,v,1.26),.11);
      }
      dot(1.02,v,1.26,black,.12);
      panel('#342f2e',-1.1,.04,.95,1.13);panel('#986142',-1.09,-.04,1.08,1.17);
      panel('#784733',-1.18,-1.03,1.17,1.64);panel('#cf965c',-1.16,-1.03,1.61,1.66);
      line('#c69050',p(-.94,v,1.89),p(-.28,v,1.89),.045);
      panel(black,-1.05,.94,.49,.83);
      panel('#988168',-.6,.13,.6,.67);
      panel(gold,-l,cap,.81,.94);panel('#26292e',back,cap,1.99,h);
      for(const u of [-1.19,.1,1.1]){
        panel(trim,u,u+.08,.91,2.12);
        panel('#d8c8a7',u,u+.04,.91,1.97);
      }
      panel('#ce7920',back,cap,h-.17,h-.04);
      panel(gold,back,cap,h-.13,h-.05);
      line('#ffe394',p(back,v,h-.06),p(cap,v,h-.06),.045);
      shape('#ca8c26',p(cap,v,.84),p(l,v*.78,.84),p(cap,v*.94,h));
      shape(body,p(.96,v,.35),p(l,v*.78,.56),p(l,v*.78,.89),p(.96,v,.89));
      line(gold,p(l,v*.78,.87),p(cap,v,.87),.1);
      line(black,p(1.12,v,1.27),p(1.24,v*1.22,1.56),.065);
      dot(1.24,v*1.22,1.56,black,.2,.26);
      dot(1.24,v*1.22,1.59,approaching?trim:glint,.14,.17);
    }else{
      const pane=(u,z)=>p(u,v*(1-.19*z),belt+(h-belt)*z);
      shape(sideInk,pane(tail,0),pane(nose,0),pane(cap,1),pane(back,1));
      shape(black,pane(tail+.13,.04),pane(nose-.11,.04),pane(cap-.02,.95),pane(back+.04,.95));
      shape(window,pane(tail+.24,.13),pane(nose-.27,.13),pane(cap-.06,.88),pane(back+.09,.88));
      shape(reflection,pane(tail+.33,.66),pane(cap+.04,.66),pane(cap-.08,.88),pane(back+.1,.88));
      line('#d6ecee50',pane(-.77,.81),pane(-1.08,.15),.18);
      line('#d6ecee38',pane(-.62,.81),pane(-.92,.15),.06);
      if(broadside&&(taxi||motion)&&!motion?.showcase){
        // A two-seater has no rear bench. Only the occupant nearest the
        // camera fits inside the low side window of the coupé.
        if(!sport||s>0||!rider?.guest)seat(pane,sport?-.06:.33,player&&car);
        if(player&&car&&rider?.guest&&(!sport||s<0))seat(pane,sport?-.06:-.91,true,false,rider.guest,getAvatar(rider.guestAvatar));
        if(taxi&&rider!==null&&!(door&&s===motion.side))seat(pane,-.91,true);
        shape('#17344761',pane(tail+.26,.12),pane(nose-.28,.12),pane(cap-.07,.84),pane(back+.11,.84));
      }
      line('#ffffff53',p(-l+.1,v,belt-.05),p(l-.08,v,belt-.05),.06);
      panel('#171c2f50',-l+.15,l-.12,.39,.52);
      if(selected){
        panel('#232c37',-l+.09,l-.09,.36,.44);
        if(sport){
          shape(black,p(-1.11,v,.52),p(-.86,v,.75),p(-.68,v,.76),p(-.89,v,.52));
          shape(light,p(-1.11,v,.45),p(.94,v,.58),p(1.06,v,.63),p(-.84,v,.58));
        }else{
          line('#ffffff66',p(-1.15,v,.56),p(1.18,v,.68),.055);
          if(hatch)panel(dark,-.83,.89,.39,.47);
        }
      }
      if(utility)panel('#353c44',-l+.05,l-.05,.29,.45);
      if(taxi){
        panel('#d3831e',-l,l,.62,.79);
        panel('#ffbf36',-l,l,.69,.79);
        panel('#748292',-1.13,1.14,.39,.45);
      }
      line(black,pane(pillar,.01),pane(pillar-.1,.95),.12);
      line(glint,pane(cap-.2,.85),pane(nose-.34,.18));
      for(const u of [pillar,hinge]){
        line('#1b212860',p(u,v,.4),p(u,v,belt));
        if(sport&&u===pillar)continue;
        const lock=sport?-.29:u-.92;
        dot(lock,v,belt-.19,trim,.26,.08);
        dot(lock,v,belt-.16,glint,.17,.05);
      }
      if(driverDoor&&s===driverSide){
        panel(black,pillar,hinge,.42,belt);
        panel('#5c4943',pillar+.06,hinge-.34,.51,.74);
        line(ivory,p(pillar,v,.41),p(hinge,v,.41),.07);
      }
      if(door&&s===motion.side){
        shape('#1d2129',p(-.16,v,.39),p(-1.1,v,.39),p(-1.4,v,.84),pane(-1.2,.92),pane(-.22,.92));
        panel('#51423c',-1.08,-.32,.57,.83);
        panel('#91735b',-1.08,-.37,.78,.87);
        line(lit?'#ffda85':ivory,p(-1.07,v,.43),p(-.18,v,.43),.07);
        if(broadside&&rider!==null)seat(pane,-.91,true);
      }
      panel(rear,-l,-l+.26,belt-.15,belt-.01);
      panel(headlights,l-.25,l,belt-.22,belt-.1);
      if(!driverDoor||s!==driverSide){
        dot(hinge-.09,v*1.08,belt+.13,trim,.32,.21);
        dot(hinge-.11,v*1.09,belt+.18,blinking(s)?'#ffbc28':light,.28,.1);
      }
    }
    for(const u of axles)wheel(u,v,r);
  }
  if(auto&&(approaching||broadside)){
    wheel(1.44,0,.32);
    line(trim,p(1.44,0,.3),p(1.29,0,.61),.09);
    shape(body,p(1.09,0,.56),p(1.21,0,.69),p(1.65,0,.63),p(1.75,0,.49));
  }
  for(const s of signs){
    const f=s*l;
    const span=s>0?corners[3][0]-corners[2][0]:corners[1][0]-corners[0][0];
    if(span<.55)continue;
    const end=(ink,a,b,z,t)=>shape(ink,p(f,a,z),p(f,b,z),p(f,b,t),p(f,a,t));
    const front=s>0;
    const edge=auto&&front?w*.78:w;
    const sill=ride?(auto?.42:sport?.39:.47):.28;
    end(body,-edge,edge,auto&&front?.56:sill,belt);
    if(auto&&front){
      end(black,-edge,edge,.51,.63);
      end(gold,-edge,edge,.7,belt);
      end(trim,-.23,.23,.29,.58);
      end(body,-.16,.16,.32,.55);
    }else if(ride){
      end(black,-edge*.66,edge*.66,sport?.21:.25,sill+.06);
      end('#252933',-edge,edge,sill-.055,sill+.04);
      end('#191d3054',-edge,edge,sill+.04,sill+.09);
    }else{
      end(black,-edge,edge,.28,.39);
      end('#191d3054',-edge,edge,.39,.48);
    }
    if(span<2)continue;
    if(bus){
      end('#e5e7df',-w,w,belt,h);
      end(black,-1.35,1.35,1.38,3.57);
      end(window,-1.25,1.25,1.48,2.99);
      end(reflection,-1.24,1.24,2.47,2.97);
      end('#ffffff33',-.89,-.75,1.8,2.94);
      end(trim,-.04,.04,1.47,3.01);
      if(front){
        dot(f,.58,1.81,'#16212e',.62,.43);
        dot(f,.56,2.19,'#23242e',.31,.37);
        end(black,-1.23,1.23,1.48,1.64);
        for(const d of signs){
          line(black,p(f,1.03*d,1.57),p(f,.37*d,2.07),.08);
          line(trim,p(f,1.28*d,3.25),p(f,1.74*d,3.2),.09);
          dot(f,1.73*d,2.96,black,.21,.48);
        }
      }
      if(span>25){
        const [u,t]=p(f,0,3.28);
        c.fillStyle=lit?'#ffe88c':gold;c.font='bold '+Math.round(unit*.42)+'px sans-serif';
        c.textAlign='center';c.textBaseline='middle';
        c.fillText(player&&motion.destination&&span>55?motion.destination.toUpperCase():'PMPML',u,t,span*.77);
      }else for(let i=0;i<8;i++)end(gold,-.94+i*.27,-.75+i*.27,3.22,i%3?3.4:3.33);
      if(front){
        end(black,-1.39,1.39,.71,1.08);
        end(glint,-.69,.69,.86,.98);
        dot(f,0,.92,trim,.31,.19);
      }else{
        for(let j=0;j<4;j++)end(trim,-.79,.79,.76+j*.13,.83+j*.13);
        end(braking?rear:'#932224',-.6,.6,3.58,3.68);
      }
    }else if(auto&&!front){
      end(black,-w,w,belt,1.94);
      shape('#292b31',p(-l,-w,1.94),p(-l,w,1.94),p(back,capW,h),p(back,-capW,h));
      end(gold,-w,w,.83,.95);
      end('#626262',-.68,.68,1.17,1.79);
      end(window,-.61,.61,1.21,1.73);
      end(reflection,-.6,.6,1.47,1.71);
      if(!player&&motion&&seed%3)dot(f,.27,1.4,black,.33,.37);
      line(gold,p(back,-capW,h-.08),p(back,capW,h-.08),.11);
      end(braking?'#ff4e28':'#942b25',-.25,.25,1.86,1.93);
      end('#9e8d70',-.71,.71,1.02,1.06);
      for(let j=0;j<3;j++)end(trim,-.49,.49,.53+j*.11,.59+j*.11);
    }else{
      const a=auto?l:front?nose:tail,b=front?cap:back;
      shape(auto?gold:body,p(a,-edge,belt),p(a,edge,belt),p(b,capW,h),p(b,-capW,h));
      const pane=(v,z)=>p(a+(b-a)*z,v,belt+(h-belt)*z);
      shape(black,pane(-edge*.95,.02),pane(edge*.95,.02),pane(capW*.94,.93),pane(-capW*.94,.93));
      shape(window,pane(-edge*.89,.09),pane(edge*.89,.09),pane(capW*.89,.85),pane(-capW*.89,.85));
      if(!broadside&&(auto||taxi||motion)&&!motion?.showcase){
        seat(pane,auto?0:.42,player&&(car||auto),!front);
        if(player&&car&&rider?.guest)seat(pane,-.4,true,!front,rider.guest,getAvatar(rider.guestAvatar));
        if(taxi&&rider!==null)seat(pane,-.4,true,!front);
      }
      shape(lit?'#0c1d3278':'#789caf55',pane(-edge*.88,.1),pane(edge*.88,.1),pane(capW*.88,.86),pane(-capW*.88,.86));
      shape(lit?'#87a8b533':'#cee0e857',pane(-edge*.86,.2),pane(-edge*.57,.2),pane(-.12,.84),pane(-capW*.77,.84));
      line(reflection,pane(-capW*.86,.79),pane(capW*.86,.79),.09);
      line(glint,pane(-capW*.86,.88),pane(capW*.86,.88));
      if(auto){
        const angle=rain?Math.sin((motion?.t||0)*5.2)*1.06:1.06;
        const wiper=d=>pane(-.11+d*Math.sin(angle),.1+d*Math.cos(angle)*.72);
        line(black,wiper(0),wiper(.67),.05);
        line(black,wiper(.33),wiper(.82),.085);
        line(gold,pane(-capW,.94),pane(capW,.94),.14);
        dot(f,0,.75,trim,.22,.13);
      }else if(front&&sport){
        shape(black,p(f,-.63,.62),p(f,.63,.62),p(f,.45,.29),p(f,-.45,.29));
        end(trim,-.47,.47,.36,.41);
        end(light,-.29,.29,.71,.79);
        for(const side of signs){
          end(black,side*.72,side*.98,.39,.55);
          end(glint,side*.73,side*.95,.48,.52);
          line(trim,pane(side*.72,.12),pane(side*.12,.18));
        }
      }else if(front){
        end(black,-.63,.63,.62,.86);
        end(black,-.65,.65,.36,.51);
        end(glint,-.58,.58,.77,.84);
        dot(f,0,.77,trim,.24,.17);
        end('#ffffff71',-w+.08,w-.08,belt-.07,belt-.01);
        line(trim,pane(-.67,.1),pane(-.07,.17));
        line(trim,pane(.11,.1),pane(.78,.17));
      }else{
        line(braking?rear:'#772725',pane(-.29,.73),pane(.29,.73),.08);
        if(utility||hatch)line(black,pane(-.14,.18),pane(.53,.29));
        end('#1526394a',-.56,.56,.54,.72);
        end(glint,-.51,.51,.69,.75);
        end('#ffffff67',-w+.13,w-.13,belt-.06,belt-.01);
        if(selected){
          for(const side of signs){
            end(trim,side*.38,side*.61,.29,.4);
            end(rubber,side*.41,side*.58,.31,.38);
            if(sport)end('#65747a',side*.23,side*.29,.22,.37);
          }
          if(sport){
            end(black,-.98,.98,.63,.82);
            end(rear,-.75,.75,.73,.79);
          }else if(hatch||utility){
            line(trim,pane(-.65,.91),pane(.65,.91),.08);
            line(light,pane(-.67,.96),pane(.67,.96),.06);
            end(trim,-.13,.13,.84,.9);
          }
        }
      }
    }
    for(const d of signs){
      const a=d*edge*.77,z=bus?.89:auto?.7:belt-.19;
      if(selected){
        const endInk=front?trim:'#612526';
        const inner=front?.56:.5;
        shape(endInk,p(f,d*inner,z+.11),p(f,d*(edge-.04),z+.15),p(f,d*(edge-.07),z-.1),p(f,d*(inner+.08),z-.1));
        end(front?headlights:rear,d*(inner+.01),d*(edge-.09),z+.045,z+.095);
        if(hatch&&!front)end(rear,d*(edge-.06),d*(edge-.14),z-.065,z+.22);
      }else end(front?trim:'#68241d',a-.2,a+.2,z-.14,z+.14);
      if(!front&&utility)end(rear,a-.09,a+.09,z,z+.33);
      if(running||!front&&braking)lamp(f,a,z,front,.33);
      else end(front?headlights:rear,a-.17,a+.17,z-.07,z+.07);
      indicator(f,a+d*.13,z);
      if(!front)reverseLamp(f,a*.64,z);
      if(selected){
        if(!driverDoor||d!==driverSide){
          line(black,p(hinge-.1,w*d*.93,belt+.04),p(hinge-.1,w*d*1.15,belt+.14),.075);
          dot(hinge-.1,w*d*1.15,belt+.14,trim,.21,.15);
          dot(hinge-.1,w*d*1.15,belt+.16,front?light:glint,.16,.08);
        }
      }else if(!bus&&!auto)dot(s*.95,w*d*1.12,belt+.13,trim,.18,.13);
    }
    if(taxi){
      end(black,-.4,.4,.38,.62);
      end('#ffc332',-.36,.36,.4,.59);
      for(let i=0;i<5;i++)end('#785523',-.28+i*.12,-.21+i*.12,.45,.54);
    }else{
      const z=bus?.47:auto?.41:sport?.41:.5;
      end(trim,-.36,.36,z-.02,z+.18);
      end(auto||bus?gold:ivory,-.32,.32,z,z+.15);
      if(close&&span>26)for(let j=0;j<5;j++)end(trim,-.24+j*.11,-.19+j*.11,z+.04,z+.09);
    }
  }
  if(above)roof(auto?black:bus?'#e5e6de':light,back,cap,capW,h);
  if(above&&selected){
    // Smoked glass, a painted edge and a narrow roof antenna mark the
    // player's car even in a packed lane seen from high overhead.
    roof(black,back+.18,cap-.12,capW*.82,h+.01);
    roof(lit?'#263c4b':'#415c70',back+.22,cap-.16,capW*.75,h+.02);
    roof(lit?'#48607a':'#91b0ba',cap-.36,cap-.21,capW*.74,h+.03);
    line('#e5f1ec55',p(back+.24,-.42,h+.03),p(cap-.2,.21,h+.03),.15);
    if(!sport)line(black,p(back+.1,0,h+.04),p(back-.12,0,h+.26),.065);
  }
  if(sport&&!approaching){
    for(const side of signs)line(trim,p(-l+.17,side*.68,belt),p(-l+.16,side*.68,belt+.17),.07);
    roof(black,-l+.05,-l+.3,w*.95,belt+.17);
    line(light,p(-l+.07,-w*.91,belt+.18),p(-l+.07,w*.91,belt+.18),.05);
  }
  if(above&&utility){
    for(const s of signs)line(trim,p(back+.1,s*capW*.86,h+.05),p(cap-.17,s*capW*.86,h+.05),.08);
  }else if(above&&auto){
    for(const u of [back+.31,-.87,.23,1])line('#45454a',p(u,-capW,h),p(u,capW,h),.05);
    for(const s of signs)line('#66605a',p(back,s*capW,h),p(cap,s*capW,h),.045);
    roof(gold,cap-.13,cap,capW,h+.01);
  }else if(above&&!bus){
    line('#ffffff86',p(back+.06,-capW*.92,h),p(cap-.06,-capW*.92,h));
  }
  if(taxi)taxiLight();
  if(driverDoor&&doorInFront)frontDoor();
  if(door&&motion.side===nearSide){
    if(approaching)motion.passenger?.();
    rearDoor();
    if(!approaching)motion.passenger?.();
  }
  if(above&&bus){
    for(let u=-5;u<l;u+=2)line('#bdb5a3',p(u,-1.34,h),p(u,1.34,h));
    roof('#b7b5a8',-2.8,.92,.91,h+.09);roof('#f2eed6',-2.83,.88,.87,h+.19);
    for(let j=0;j<7;j++)line('#878981',p(-2.49+j*.28,-.67,h+.21),p(-2.49+j*.28,.67,h+.21));
  }
  c.restore();
}
