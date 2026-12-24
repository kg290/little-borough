import {getAvatar,jacket} from './baner-avatars.js';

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
  const bike=cycle||parked||kind==='scooter';
  const seed=Math.abs(Math.trunc(id)),car=kind==='car';
  const player=motion?.player,motorcycle=!cycle&&bike&&seed%3===2;
  const travel=motion?.distance||0;
  const suspension=(auto||bike)&&!parked?Math.sin(travel*1.75)*.04:0;
  const look=getAvatar(rider?.avatar),helmetInk=headwear(look,rider?.outfit);
  // Keep each vehicle's proportions stable across turns and camera changes.
  const model=car?Math.floor(seed/5)%3:0,hatch=model===1,utility=model===2;
  const [l,w,h]=bus?[5.8,1.45,3.8]:auto?[1.7,.9,2.22+suspension]:bike?[1.18,.49,2.36]:
    hatch?[2.12,.99,1.85]:utility?[2.42,1.1,2.07]:[2.45,1.07,1.86];
  const norm=Math.hypot(dx,dy)||1;
  dx/=norm;dy/=norm;
  function p(u,v,z){return project(x+dx*u-dy*v,y+dy*u+dx*v,z);}
  const centre=p(0,0,0);
  if(!centre||centre[2]<1)return;
  const top=p(0,0,h);
  if(!top||top[2]<1)return;
  const unit=(centre[1]-top[1])/h;
  if(unit<.45)return;
  const detail=unit>5,close=unit>9,lit=!parked&&night>.36;
  const braking=!parked&&motion?.braking;
  const door=taxi&&motion?.door||0;
  const turn=parked?0:motion?.turn||0,blink=Math.abs(turn)>.22&&(motion.t||0)%.74<.36?Math.sign(turn):0;
  const [light,body,dark]=bus?(seed%3?['#75bc86','#318260','#185842']:['#e68a69','#bb4336','#812d28']):
    auto?['#585a5d','#33363a','#1a1f26']:taxi?['#fffef5','#e5e8e6','#acb9c6']:
    (player||motion?.showcase)&&car?(liveries[motion.paint]||liveries[0]).slice(1):
    player&&motorcycle?['#74b7ea','#296699','#223d66']:
    player&&bike?['#a8ecce','#52afa4','#2b756e']:
    car&&id===-14?['#f7c65a','#dba138','#885325']:paints[seed%paints.length];
  const headlights=lit?'#fffac6':'#e5e7db',rear=braking?'#ff4126':lit?'#f95136':'#ad251d';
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
    if(lit||!front&&braking){
      dot(u,v,z,front?'#ffe99e35':'#fa331d40',width*1.9,.42);
      dot(u,v,z,front?'#fff4b558':'#ff351457',width*1.34,.26);
    }
    dot(u,v,z,ink,width,.12);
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
  function wheel(u,v,r,rim=true){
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
  shape('#1b1e285c',...corners);
  roof('#191c27a0',-l*.92,l*.92,w*.87,.01);
  if(rain&&lit&&detail){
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
  if(lit){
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
      c.restore();return;
    }
    const lean=turn*.23*Math.min(1,(motion?.speed||0)*.2);
    if(cycle){
      // One crank turn per 9.6 world units. Opposed pedals drive both knees.
      const phase=travel*Math.PI/4.8,sway=Math.sin(phase)*.055,frame='#eb5530';
      const skin=look?.skin[3]||'#b77850',cap=player?helmetInk:gold;
      const hip=p(-.24,0,1.13),shoulder=p(.1,sway,1.76),crank=p(-.04,0,.44);
      const tube=(a,b)=>{line('#5b2927',a,b,.135);line(frame,a,b,.075);};
      function rim(u){
        const r=.4,hub=p(u,0,r);
        const at=(a,k=1)=>p(u+r*k*Math.sin(a),0,r+r*k*Math.cos(a));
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
        const elbow=p(.23,s*.31,1.44),hand=p(.5,s*.38,1.34);
        line(shirt,p(.1,s*.19+sway,1.73),elbow,.19);
        line(skin,elbow,hand,.13);dot(.5,s*.38,1.34,black,.13);
      }
      rim(-.75);rim(.75);leg(-nearSide);
      const rearHub=p(-.75,0,.4),post=p(-.21,0,1),fork=p(.54,0,1.05);
      line(trim,rearHub,crank,.12);tube(rearHub,post);tube(post,crank);
      tube(post,fork);tube(crank,fork);tube(fork,p(.75,0,.4));
      line(glint,fork,p(.5,0,1.34),.09);
      line(black,p(.5,-.45,1.34),p(.5,.45,1.34),.085);
      line(black,p(-.46,0,1.1),p(-.09,0,1.1),.14);
      dot(-.04,0,.44,trim,.29);dot(-.04,0,.44,glint,.14);
      const sideView=Math.abs(fork[0]-post[0])>unit*.33;
      if(approaching||sideView)lamp(.59,0,1.2,true,.2);
      if(!approaching||sideView)lamp(-.51,0,.93,false,.19);
      arm(-nearSide);leg(nearSide);
      function pack(){
        line('#302931',p(-.47,0,1.28),p(-.22,sway,1.76),.43);
        line(motion?.parcel?gold:'#965336',p(-.47,0,1.3),p(-.23,sway,1.73),.35);
        dot(-.4,sway,1.52,ivory,.27,.06);
      }
      if(approaching)pack();
      line('#1d2833',hip,shoulder,.56);line(shirt,hip,shoulder,.48);
      if(!approaching)pack();
      arm(nearSide);
      dot(.19,sway,1.88,skin,.24,.28);
      dot(.22,sway,2.03,look?.hair[1]||black,.44,.39);
      if(approaching||sideView){
        dot(.33,sway,2,skin,approaching?.35:.22,.28);
        dot(.41,sway,2.04,black,approaching?.36:.13,.07);
      }
      dot(.21,sway,2.2,cap,.52,.18);dot(.2,sway,2.31,cap,.36,.1);
      dot(.19,sway,2.29,ivory,.27,.05);dot(.45,sway,2.13,cap,.25,.07);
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
      line(black,p(.43,s*.4,1.32),p(.35,s*.59,1.58));
      dot(.35,s*.59,1.58,trim,.17,.12);
    }
    function handle(){
      line(black,p(.49,-.53,1.31),p(.49,.53,1.31),.09);
      dot(.5,0,1.29,light,.55,.29);
      if(approaching)lamp(.58,0,1.32,true,.33);
      if(approaching&&blink)dot(.56,.28*blink,1.28,'#ffb21c',.14,.14);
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
        line(look?.skin[3]||'#ac7251',p(.02,s*.37+lean*.6,1.39),p(.44,s*.44,1.31),.13);
        dot(.43,s*.44,1.32,black,.14,.1);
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
      dot(-1.08,0,.55,ivory,.34,.16);
      if(blink)dot(-1.1,.23*blink,.74,'#ffb21c',.12,.12);
    }
    c.restore();return;
  }

  const belt=bus?1.39:auto?.88:utility?1.11:1.01,r=bus?.55:auto?.31:utility?.41:.36;
  const axles=bus?[-3.62,3.68]:auto?[-1.1]:hatch?[-1.37,1.34]:[-1.49,1.54];
  const cap=bus?l:auto?1.19:hatch?.48:.58,back=bus?-l:auto?-1.53:utility?-1.81:hatch?-1.58:-1.27;
  const capW=bus?w:auto?w*.94:w*.81;
  const nose=hatch?1.3:1.45,tail=utility||hatch?-l+.07:-2;
  const broadside=Math.abs(p(1,0,0)[0]-centre[0])>Math.abs(p(0,1,0)[0]-centre[0]);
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
        for(const d of signs)dot(f,d*w*.7,.68,s>0?headlights:rear,.33,.16);
      }
    }
    if(above)roof(auto?black:bus?ivory:light,back,cap,capW,h);
    if(taxi)dot(-.24,0,h+.18,gold,1.1,.36);
    c.restore();return;
  }
  if(door&&motion.side!==nearSide){rearDoor();motion.passenger?.();}
  for(const u of axles)for(const s of signs)wheel(u,w*s*.79,r,false);
  roof(black,-l,auto?1.15:l,w,.31);
  roof(light,-l,auto?1.23:l,w,belt);
  if(car||taxi){
    for(const s of signs){
      line('#ffffff61',p(nose,s*w*.73,belt),p(l-.1,s*w*.58,belt),.06);
      line('#20273447',p(nose,s*w*.78,belt),p(l-.1,s*w*.67,belt),.04);
    }
    if(!hatch&&!utility)line(dark,p(-l+.12,-w*.82,belt),p(-l+.12,w*.82,belt));
  }
  for(const s of signs){
    const v=w*s;
    const side=s>0?corners[2][0]-corners[1][0]:corners[0][0]-corners[3][0];
    if(side<.55)continue;
    const panel=(ink,a,b,z,t)=>shape(ink,p(a,v,z),p(b,v,z),p(b,v,t),p(a,v,t));
    const sideInk=s>0?body:dark;
    panel(sideInk,-l,auto?.98:l,.3,belt);
    panel(trim,-l,auto?.98:l,.27,.38);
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
        seat(pane,.33,player&&car);
        if(player&&car&&rider?.guest)seat(pane,-.91,true,false,rider.guest,getAvatar(rider.guestAvatar));
        if(taxi&&rider!==null&&!(door&&s===motion.side))seat(pane,-.91,true);
        shape('#17344761',pane(tail+.26,.12),pane(nose-.28,.12),pane(cap-.07,.84),pane(back+.11,.84));
      }
      line('#ffffff53',p(-l+.1,v,belt-.05),p(l-.08,v,belt-.05),.06);
      panel('#171c2f50',-l+.15,l-.12,.39,.52);
      if(player){
        panel('#232c37',-l+.09,l-.09,.36,.44);
        panel('#fff1b8',-.9,.94,.57,.62);
        panel('#ffaa70',-.95,.78,.54,.57);
      }
      if(utility)panel('#353c44',-l+.05,l-.05,.29,.45);
      if(taxi){
        panel('#d3831e',-l,l,.62,.79);
        panel('#ffbf36',-l,l,.69,.79);
        panel('#748292',-1.13,1.14,.39,.45);
      }
      line(black,pane(-.15,.01),pane(-.25,.95),.12);
      line(glint,pane(cap-.2,.85),pane(nose-.34,.18));
      for(const u of [-.15,1.12]){
        line('#1b212860',p(u,v,.4),p(u,v,belt));
        dot(u-.92,v,belt-.19,trim,.26,.08);
        dot(u-.92,v,belt-.16,glint,.17,.05);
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
      dot(1.03,v*1.08,belt+.13,trim,.32,.21);
      dot(1.01,v*1.09,belt+.18,blink===s?'#ffbc28':light,.28,.1);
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
    end(body,-edge,edge,auto&&front?.56:.28,belt);
    if(auto&&front){
      end(black,-edge,edge,.51,.63);
      end(gold,-edge,edge,.7,belt);
      end(trim,-.23,.23,.29,.58);
      end(body,-.16,.16,.32,.55);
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
      }
    }
    for(const d of signs){
      const a=d*edge*.77,z=bus?.89:auto?.7:belt-.19;
      end(front?trim:'#68241d',a-.2,a+.2,z-.14,z+.14);
      if(!front&&utility)end(rear,a-.09,a+.09,z,z+.33);
      if(lit||!front&&braking)lamp(f,a,z,front,.33);
      else end(front?headlights:rear,a-.17,a+.17,z-.07,z+.07);
      if(blink===d)dot(f,a+d*.13,z,'#ffb21c',.15,.14);
      if(!front&&player&&motion.reversing)dot(f,a*.64,z,'#fffbea',.21,.12);
      if(!bus&&!auto)dot(s*.95,w*d*1.12,belt+.13,trim,.18,.13);
    }
    if(taxi){
      end(black,-.4,.4,.38,.62);
      end('#ffc332',-.36,.36,.4,.59);
      for(let i=0;i<5;i++)end('#785523',-.28+i*.12,-.21+i*.12,.45,.54);
    }else{
      const z=bus?.47:auto?.41:.5;
      end(trim,-.36,.36,z-.02,z+.18);
      end(auto||bus?gold:ivory,-.32,.32,z,z+.15);
      if(close&&span>26)for(let j=0;j<5;j++)end(trim,-.24+j*.11,-.19+j*.11,z+.04,z+.09);
    }
  }
  if(above)roof(auto?black:bus?'#e5e6de':light,back,cap,capW,h);
  if(above&&player&&car){
    // Smoked glass, a painted edge and a narrow roof antenna mark the
    // player's car even in a packed lane seen from high overhead.
    roof(black,back+.18,cap-.12,capW*.82,h+.01);
    roof(lit?'#263c4b':'#415c70',back+.22,cap-.16,capW*.75,h+.02);
    roof(lit?'#48607a':'#91b0ba',cap-.36,cap-.21,capW*.74,h+.03);
    line('#e5f1ec55',p(back+.24,-.42,h+.03),p(cap-.2,.21,h+.03),.15);
    line(black,p(back+.1,0,h+.04),p(back-.12,0,h+.26),.065);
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
