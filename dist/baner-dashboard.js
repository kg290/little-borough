import {liveries} from './baner-traffic.js';
import {rearView} from './baner-mirror.js';

// Instrument artwork shares the renderer's low-resolution canvas. Everything
// outside the cowl stays transparent, including the space between handlebars.
export function drawDashboard(canvas,s){
  const v=s.drive;
  if(!v||!s.player)return;
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const car=s.mode==='car',scooter=s.mode==='scooter',night=s.night>.45;
  const bike=s.mode==='bike',auto=s.mode==='auto',sport=car&&v.model==='sport',suv=car&&v.model==='suv';
  const speed=Math.round(Math.abs(v.speed)*3.6),steer=Math.max(-1,Math.min(1,v.steer||0));
  const rpm=Math.round(Math.max(0,Math.min(8000,v.rpm||0)));
  const gear=v.gear??(v.speed<-.05?-1:v.speed>.05?1:0);
  const scale=Math.min(w/304,h/320,1.35),unit=h/(canvas.clientHeight||h*2);
  // On portrait phones the second row of pedals sits above the screen edge.
  const lift=w<h&&w<480?Math.round(106*unit):0;
  const mirror=rearView(s);
  const wipers=(car||auto)&&(v.wipers??s.rain);
  const [,highlight,paint,shade]=liveries[s.carPaint]||liveries[0];
  const dark='#0e171e',shell=night?'#202630':'#303c48',edge=night?'#4e5961':'#73808a';
  const white='#f9f6df',metal=night?'#89959e':'#c0c7ca',red='#ff6547',mint='#70ebcc',amber='#ffc765';
  const gold=night?'#ab6d28':'#efa828';
  const trim=sport?'#be3840':suv?'#876745':car?shade:scooter?'#438989':bike?'#bb6232':auto?'#4b5254':'#28527c';
  const tick=s.reduced?0:s.t||0;
  const box=(x,y,u,t,color)=>{
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(u),Math.round(t));
  };
  function line(x,y,u,t,ink,d=1){
    g.strokeStyle=ink;g.lineWidth=d;g.beginPath();g.moveTo(Math.round(x),Math.round(y));
    g.lineTo(Math.round(u),Math.round(t));g.stroke();
  }
  function panel(ink,...coords){
    g.fillStyle=ink;g.beginPath();
    for(let i=0;i<coords.length;i+=2)g.lineTo(Math.round(coords[i]),Math.round(coords[i+1]));
    g.closePath();g.fill();
  }
  function disc(x,y,r,ink){
    g.fillStyle=ink;g.beginPath();g.ellipse(x,y,r,r,0,0,Math.PI*2);g.fill();
  }
  function label(text,x,y,size,color){
    g.font='bold '+size+'px monospace';g.fillStyle=color;
    g.textAlign='center';g.textBaseline='middle';g.fillText(text,Math.round(x),Math.round(y));
  }
  function dial(x,y,r,f,tach=false){
    disc(x,y,r+2,dark);disc(x,y,r,auto?gold:sport?red:metal);disc(x,y,r-1,shell);disc(x,y,r-3,dark);
    for(let i=0;i<=18;i++){
      const a=(.78+i*.08)*Math.PI,rx=Math.cos(a),ry=Math.sin(a);
      const ink=tach&&i>=15?red:i<=f*18?(auto?amber:sport?red:mint):metal;
      line(x+rx*(r-4),y+ry*(r-4),x+rx*(r-(i%3?5:7)),y+ry*(r-(i%3?5:7)),ink,i%3?1:1.55);
    }
    const a=(.78+Math.min(1,f)*1.44)*Math.PI;
    line(x,y,x+(r-6)*Math.cos(a),y+(r-6)*Math.sin(a),red,2);
    disc(x,y,3,edge);disc(x,y,1.8,metal);
    label(tach?'RPM':'km/h',x,y+10,7,white);
  }
  function arrows(y,span=18){
    for(const a of [-1,1]){
      const on=(v.hazards||v.indicator===a)&&tick%.74<.37;
      const x=a*span;
      panel(on?(v.hazards?amber:mint):shell,x+a*6,y,x,y-4,x,y-1,x-a*5,y-1,x-a*5,y+1,x,y+1,x,y+4);
    }
  }
  function lights(y){
    const lamp=v.headlights?'#7ad8ff':shell,x=bike?-22:0,brake=bike?38:0;
    panel(lamp,x-16,y-3,x-12,y-2,x-11,y+1,x-12,y+3,x-16,y+3);
    for(let i=0;i<3;i++)box(x-21,y-2+2*i,4,1,lamp);
    disc(brake,y,4,v.braking?red:shell);disc(brake,y,3,dark);
    label('!',brake,y,7,v.braking?red:shell);
    if(car||auto){
      const ink=wipers?mint:shell;
      line(11,y-2,14,y+3,ink);line(14,y+3,19,y+3,ink);line(19,y+3,22,y-2,ink);
      line(11,y-2,22,y-2,ink);line(16,y+3,19,y-1,ink);
    }
  }
  function gearBox(x,y){
    const ink=gear<0?amber:gear?mint:metal;
    box(x-7,y-8,13,16,ink);box(x-6,y-7,11,14,dark);
    label(gear<0?'R':gear?String(gear):'N',x,y,12,ink);
  }
  function display(){
    box(-27,-25,54,49,shell);
    box(-26,-24,52,47,dark);
    arrows(-19);
    label(String(rpm),0,-19,8,rpm>=6700?red:white);
    for(let i=0;i<16;i++)box(-23+i*3,-13,2,3,i<rpm/500?(i>=13?red:sport?'#ff946a':mint):shell);
    label(String(speed),-7,0,16,white);label('km/h',-7,10,7,mint);
    gearBox(17,1);
    lights(18);
  }
  function trip(){
    const m=Math.max(0,v.distance||0);
    return m<999.5?Math.round(m)+' m':(m/1000).toFixed(m<100000?2:1)+' km';
  }
  function computer(){
    // A small stem-mounted LCD. No fake gears, ignition or tachometer.
    const lcd=night?'#183839':'#cedab6',ink=night?mint:'#213633';
    box(-46,-22,92,26,dark);
    box(-45,-9,90,1,edge);
    panel(dark,-30,-18,-25,-24,25,-24,30,-18,30,20,24,25,-24,25,-30,20);
    box(-27,-20,54,40,edge);box(-26,-19,52,40,dark);
    box(-24,-16,48,33,lcd);
    label(String(speed),-10,-6,18,ink);label('km/h',12,-4,8,ink);
    box(-21,3,42,1,night?'#447971':'#8f9f87');
    label(trip(),0,10,9,ink);
    box(-11,19,7,2,metal);box(4,19,7,2,metal);
    arrows(-16,38);
    lights(-2);
  }
  function rickshawPanel(){
    panel(dark,-84,-16,-74,-29,74,-29,84,-16,80,26,71,30,-71,30,-80,26);
    panel(trim,-81,-15,-72,-26,72,-26,81,-15,77,24,69,27,-69,27,-77,24);
    box(-75,-21,150,45,dark);
    box(-72,-18,47,27,edge);box(-71,-17,45,25,'#261e18');
    label('TRIP',-48,-11,7,white);label(trip(),-48,0,9,amber);
    dial(0,-5,19,speed/80);
    label(String(speed),42,-7,17,white);label('km/h',42,5,7,amber);
    gearBox(63,-5);
    arrows(17,56);lights(19);
    for(const a of [-1,1]){
      disc(78*a,-14,1.5,metal);disc(77*a,18,1.5,metal);
      box(37*a-5,15,10,4,edge);box(37*a-4,16,8,2,dark);
    }
  }
  function navigator(){
    const {x,y,fx,fy}=s.player;
    const map=(a,b)=>[(b-y)*fx*.61-(a-x)*fy*.61,-(a-x)*fx*.61-(b-y)*fy*.61];
    g.save();g.translate(-154,24);
    box(-38,-23,76,46,dark);box(-36,-21,72,42,edge);box(-35,-20,70,40,'#182b34');
    g.beginPath();g.rect(-35,-20,70,40);g.clip();g.translate(0,8);
    function path(points,ink,width,fromCar=false){
      g.beginPath();
      if(fromCar)g.moveTo(0,0);
      for(const [u,v] of points)g.lineTo(...map(u,v));
      g.strokeStyle=ink;g.lineWidth=width;g.stroke();
    }
    for(const r of s.mirrorRoads||[])if(r.width>=3&&r.kind!=='rail')
      path(r.poly,r.width>=7?'#697b80':'#415763',Math.max(1.2,r.width*.5));
    if(s.route?.length)path(s.route,amber,2.5,true);
    panel(white,-5,4,0,-6,5,4,0,2);panel(mint,-3,2,0,-4,3,2,0,1);
    box(-34,-27,18,9,dark);label('GPS',-25,-22,7,mint);
    g.restore();
  }
  g.save();
  const heave=s.reduced?0:Math.max(-3,Math.min(3,(v.suspension||0)*17+(v.pitch||0)*25));
  const centre=Math.round(h-lift-(61+heave)*scale);
  if(auto){
    // Black canvas canopy over the yellow frame. Its one blade pivots
    // just off centre, matching the arm on the outside of the windscreen.
    const base=centre-12*scale,rail=Math.max(7,11*scale);
    for(const a of [-1,1]){
      const x=a<0?0:w,top=x-a*w*.061,bottom=x-a*w*.083;
      line(top,0,bottom,base+4,dark,rail+6);
      line(top,0,bottom,base+4,gold,rail);
      line(top+a*2,0,bottom+a*2,base+4,night?'#80502d':'#ffd66f',2);
      for(const k of [.24,.74])disc(top+(bottom-top)*k,base*k,1.8*scale,dark);
    }
    panel(dark,0,0,w,0,w,rail,w*.92,rail*2,w*.08,rail*2,0,rail);
    box(w*.064,rail,w*.872,rail*.72,gold);
    line(w*.064,rail,w*.936,rail,'#80502d',2);
    const angle=wipers&&!s.reduced?Math.sin(tick*5.2)*1.41:1.41;
    const reach=Math.min(h*.5,w*.4),x=w*.46,sx=reach*Math.sin(angle),sy=reach*Math.cos(angle);
    line(x,base,x+sx*.7,base-sy*.7,dark,3);
    line(x+sx*.34,base-sy*.34,x+sx,base-sy,dark,4);
    line(x+sx*.36,base-sy*.36-1,x+sx,base-sy-1,edge);
    box(0,base-4,w,h-base+4,dark);box(0,base,w,5*scale,gold);
    box(0,base+6*scale,w,2*scale,'#89613b');
    box(0,base+12*scale,w,h-base,shell);
    for(let i=0;i<4;i++)box(0,base+(22+i*9)*scale,w,2*scale,dark);
  }else if(car){
    const base=centre-8*scale;
    // Broad A-pillars at the outer corners and a sliver of the bonnet.
    for(const k of [-1,1]){
      const x=k<0?0:w;
      panel(dark,x,0,x+k*w*.04,h,x-k*w*.078,base,x-k*3,0);
      line(x-k*2,0,x-k*w*.079,base,edge,2);
    }
    panel(night?shade:paint,0,base+7,w*.13,base-6*scale,w*.71,base-9*scale,w,base+6,w,h,0,h);
    line(w*.13,base-5*scale,w*.71,base-8*scale,night?paint:highlight,1.5);
    if(suv)for(const a of [-1,1]){
      const x=a<0?w*.2:w*.8;
      panel(night?shade:paint,x-34*scale,base,x-17*scale,base-14*scale,x+17*scale,base-14*scale,x+34*scale,base);
      line(x-17*scale,base-14*scale,x+17*scale,base-14*scale,night?paint:highlight,2);
    }
    // The sweep is anchored to the scuttle. It clears the view between
    // passes and stays parked for the reduced-motion setting.
    for(const k of [.34,.82]){
      const a=wipers&&!s.reduced?Math.PI-.12-(.5-.5*Math.cos(tick*5.1))*1.83:Math.PI-.08;
      const d=Math.min(h*.53,w*.38),x=w*k,y=base+3;
      line(x,y,x+d*.58*Math.cos(a),y-d*.58*Math.sin(a),dark,2);
      line(x+d*.28*Math.cos(a),y-d*.28*Math.sin(a),x+d*Math.cos(a),y-d*Math.sin(a),dark,3);
      line(x+d*.31*Math.cos(a),y-d*.31*Math.sin(a)-1,x+d*Math.cos(a),y-d*Math.sin(a)-1,edge);
    }
    panel(dark,0,base,w*.45,base-3,w,base, w,h,0,h);
    panel(shell,0,base+3,w*.45,base,w,base+3, w,h,0,h);
    for(const k of [.2,.75]){
      const a=Math.round(w*k);
      for(let i=0;i<3;i++)box(a,base+6+i*3,w*.1,1,dark);
    }
    box(0,base+21*scale,w,4*scale,dark);
    box(0,base+25*scale,w,2*scale,metal);
    box(0,base+27*scale,w,5*scale,trim);
    const cssWidth=canvas.clientWidth||w*2,landscape=w>=h&&h/unit<=520;
    const route=s.destination||s.route?.length;
    const top=w<h?(route?236:141):landscape?16:cssWidth<930||route?82:16;
    const mw=Math.round(Math.min(w*.35,126*scale)),mh=Math.round(mw*.27);
    const left=landscape?(Math.min(cssWidth*.43,286)+28)*unit:0;
    const mx=Math.round(Math.max(left,(w-mw)/2)),my=Math.round(Math.min(h*.35,top*unit));
    box(mx+mw/2-4,my-13,8,14,dark);
    box(mx-2,my-4,mw+4,mh+9,dark);box(mx-5,my-1,mw+10,mh+3,dark);
    box(mx-2,my-2,mw+4,mh+4,edge);
    mirror(g,mx,my,mw,mh);
    box(mx+mw/2-8,my+mh+2,16,3,shell);
  }
  g.translate(Math.round(w*.5),centre);g.scale(scale,scale);
  if(!s.reduced&&v.roll)g.rotate(Math.max(-.027,Math.min(.027,v.roll*.034)));
  if(car){
    // Right-hand driving position. The centre console and vents sit on the left.
    const gps=w/scale>=400;
    if(gps)navigator();
    for(const sign of gps?[1]:[-1,1]){
      const x=sign<0?-158:104;
      box(x,21,54,27,edge);box(x+2,23,50,23,dark);
      if(suv&&sign>0){
        const p=s.player,bearing=Math.round(Math.atan2(p.fx,-p.fy)*4/Math.PI);
        label(['N','NE','E','SE','S','SW','W','NW'][(bearing+8)%8],x+27,35,13,amber);
        for(const u of [6,46])for(const y of [26,41])box(x+u,y,2,2,metal);
      }else{
        for(let i=0;i<5;i++)box(x+4,25+i*4,46,1,edge);
        box(x+23,31,8,6,metal);
      }
    }
    panel(dark,-91,40,-82,-7,-54,-24,54,-24,82,-7,91,40);
    line(-82,-6,-54,-24,edge,2);line(-54,-24,54,-24,edge,2);line(54,-24,82,-6,edge,2);
    dial(-50,3,20,speed/160);
    dial(50,3,20,rpm/8000,true);
    display();
    // Keep the spokes clear of the gear and speed display at full lock.
    g.save();g.translate(0,55);g.rotate(steer*.6);
    const ring=(r,width,ink)=>{
      g.beginPath();g.ellipse(0,0,r,r,0,0,Math.PI*2);
      g.lineWidth=width;g.strokeStyle=ink;g.stroke();
    };
    ring(98,14,dark);ring(98,10,shell);ring(102,1,edge);ring(96,1,'#171f29');
    if(sport)for(let i=0;i<25;i++){
      const a=(1+i/25)*Math.PI;
      line(Math.cos(a)*95,Math.sin(a)*95,Math.cos(a+.068)*95,Math.sin(a+.068)*95,red);
    }
    box(-3,-103,6,10,sport?red:amber);
    for(const sign of [-1,1]){
      panel(dark,sign*97,0,sign*20,-10,sign*19,15,sign*96,19);
      line(sign*93,1,sign*25,-8,metal,2);
      line(sign*41,4,sign*26,13,edge,3);
      for(let i=0;i<3;i++)box(sign*(55+i*9)-3,0,6,3,i===1?mint:metal);
    }
    disc(0,2,29,dark);disc(0,2,26,shell);disc(0,2,12,metal);disc(0,2,10,dark);
    panel(metal,-6,3,-2,-4,1,-4,-3,3);panel(metal,0,3,4,-4,7,-4,3,3);
    g.restore();
  }else{
    const offset=steer*8;
    const end=79+lift/scale;
    if(auto){
      for(const a of [-1,1]){
        const u=a*115;
        line(a*137,-13,u,-34,dark,6);line(a*137,-13,u,-34,gold,2);
        box(u-26,-62,52,34,dark);box(u-24,-60,48,30,gold);
        mirror(g,u-22,-58,44,26,a);
      }
      panel(dark,-17,10,17,10,34,end,-34,end);
      panel(trim,-10,10,10,10,19,end,-19,end);
    }
    g.save();g.translate(offset,0);g.rotate(steer*.072);
    if(bike){
      // Brake cables loop in front of the fork, under the swept bar.
      for(const a of [-1,1]){
        g.beginPath();g.moveTo(a*91,-5);
        g.bezierCurveTo(a*72,-46,-a*47,-51,-a*8,32);g.lineWidth=2;g.strokeStyle=dark;g.stroke();
      }
      panel(dark,-11,7,11,7,17,end,-17,end);
      panel(trim,-8,8,8,8,12,end,-12,end);
      line(-5,9,-7,end,amber);
    }
    for(const sign of [-1,1]){
      // Chrome stalks and a ribbed rubber grip with a separate brake lever.
      const x=sign*100,y=(auto?16:bike?0:5)-sign*steer*7;
      const bar=bike?12:auto?31:33;
      line(0,bar,x,y,dark,bike?9:13);line(0,bar-1,x,y,edge,bike?6:8);line(0,bar-3,x,y-2,metal,2);
      if(!auto){
        line(sign*75,5,x,-31,dark,4);line(sign*75,5,x,-31,metal);
        const u=sign*110;
        panel(dark,u-23,-54,u+22,-54,u+27,-47,u+24,-24,u-22,-24,u-27,-31);
        box(u-23,-52,46,25,edge);
        mirror(g,u-22,-51,44,23,sign);
      }
      const pull=v.braking?6:0;
      line(x-sign*10,y-8,x+sign*32,y-17+pull,dark,4);
      line(x-sign*10,y-9,x+sign*32,y-18+pull,metal,2);
      disc(x+sign*32,y-17+pull,2,metal);
      line(x,y,x+sign*33,y-3,dark,13);
      for(let i=0;i<10;i++)line(x+sign*(3*i),y-5-i*.3,x+sign*(3*i),y+4-i*.3,edge);
      box(x-8,y-9,16,18,shell);box(x-6,y-7,12,5,sign<0?mint:auto?amber:red);
      if(bike&&sign>0){
        line(x-20,y-2,x-13,y+7,dark,4);
        disc(x-18,y-3,9,dark);disc(x-18,y-3,7,gold);disc(x-19,y-4,5,amber);
        disc(x-20,y-6,2,white);disc(x-18,y-3,1,dark);
      }
      box(x-4,y+2,8,5,dark);line(x+sign*11,y+4,x+sign*29,end,dark,22);
      line(x+sign*11,y+4,x+sign*29,end,trim,17);line(x+sign*9,y,x+sign*10,y+12,shell,20);
      for(let i=0;i<3;i++)line(x+sign*(5+i*5),y-5,x+sign*(7+i*5),y+3,edge,2);
      line(x+sign*3,y+17,x+sign*22,y+13,dark,5);
      line(x+sign*5,y+17,x+sign*20,y+14,bike?amber:edge,2);
    }
    if(bike){
      disc(0,35,10,dark);disc(0,35,8,metal);disc(0,35,6,shell);disc(0,35,2,edge);
      computer();
    }else if(scooter){
      panel(dark,-57,24,57,24,32,end,-32,end);
      panel(trim,-54,24,54,24,29,end,-29,end);
      for(const sign of [-1,1])line(sign*38,35,sign*17,56,edge,2);
      panel(dark,-82,15,-58,-26,58,-26,82,15,57,38,-57,38);
      panel(trim,-80,15,-56,-24,56,-24,80,15,56,36,-56,36);
      panel(shell,-66,7,-47,-22,47,-22,66,7,52,29,-52,29);
      for(let i=0;i<4;i++)for(const sign of [-1,1])
        box(sign*43-6,11-6*i,12,3,i<rpm/2000?(i===3?amber:mint):dark);
    }else if(!auto){
      box(-36,-27,72,56,dark);box(-33,-25,66,51,edge);box(-31,-23,62,48,dark);
      dial(-54,1,21,speed/160);dial(54,1,21,rpm/8000,true);
      panel(dark,-49,end,-44,60,-31,33,31,33,44,60,49,end);
      panel(trim,-46,end,-41,60,-29,35,29,35,41,60,46,end);
      for(const a of [-1,1])line(a*25,37,a*36,60,'#547e9d',2);
      disc(0,54,16,metal);disc(0,54,12,shell);box(-7,50,14,6,edge);
    }
    if(!bike&&!auto)display();
    g.restore();
    // The auto's instrument pack stays fixed to the body as the bars turn.
    if(auto)rickshawPanel();
  }
  g.restore();
}
