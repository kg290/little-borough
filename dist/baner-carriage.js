import {drawPerson} from './baner-people.js';
import {doorOpening} from './baner-rail-trip.js';
import {clamp} from './baner-world.js';

// Pink wayfinding markers are screen-sized, like the passport prompts.
// Project the public gate, not the stopping point above the roadway.
export function markGates(c,point,s){
  if(!s.stations)return;
  s.gateHits=[];
  if(s.photo||s.taxi)return;
  const {width:w,height:h}=c.canvas;
  for(const {approach:[x,y],station} of s.stations){
    const d=Math.hypot(x-s.player.x,y-s.player.y);
    if(d<9||d>92)continue;
    const [u,v,depth]=point(x,y);
    if(depth<6||u<10||u>w-10||v<35||v>h)continue;
    const a=Math.round(u),b=Math.round(v)-20;
    s.gateHits.push({a,b,station});
    c.save();c.translate(a,b);
    c.fillStyle='#1b3035';c.fillRect(-10,-10,21,21);
    c.fillStyle='#fff1d0';c.fillRect(-9,-9,19,19);
    c.fillStyle='#b61759';c.fillRect(-8,-8,17,17);
    c.fillStyle='#fff4d6';c.fillRect(-5,-4,2,9);c.fillRect(4,-4,2,9);
    c.fillRect(-3,-3,2,4);c.fillRect(2,-3,2,4);c.fillRect(-1,0,3,3);
    for(let i=0;i<5;i++)c.fillRect(i-4,12+i,9-2*i,1);
    c.restore();
  }
}

// Draw in the street renderer's pixel grid. The gaps in the carriage are
// windows onto the live scene, projected at the height of the elevated line.
export function drawCarriage(canvas,s){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const m=s.metro,wait=m.phase==='platform',night=s.night>.48;
  const portrait=w<h;
  const dark='#182633',rubber='#27373f',rim='#54646b',silver=night?'#a4a9ad':'#c6cbc6';
  const glow=night?'#fff0ba':'#fff8df',pink='#db3478';
  const r=(x,y,l,k,color)=>{
    g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.round(x+l)-Math.round(x),Math.round(y+k)-Math.round(y));
  };
  const line=(x,y,u,v,c,d=1)=>{
    g.beginPath();g.moveTo(Math.round(x)+.5,Math.round(y)+.5);
    g.lineTo(Math.round(u)+.5,Math.round(v)+.5);g.lineWidth=d;g.strokeStyle=c;g.stroke();
  };
  const text=(word,x,y,size,max,c=glow)=>{
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+Math.round(size)+'px "Segoe UI",sans-serif';g.fillText(word,Math.round(x),Math.round(y),max);
  };
  function tint(x,y,l,k,a,b){
    const grad=g.createLinearGradient(0,y,0,y+k);
    grad.addColorStop(0,a);grad.addColorStop(1,b);r(x,y,l,k,grad);
  }
  function pole(x,top,end,width=6){
    r(x,top,width,end-top,rubber);
    r(x+1,top,width-2,end-top,'#9aabad');r(x+2,top,1,end-top,'#e5e3d0');
    for(const y of [top,end-4])r(x-1,y,width+2,4,rim);
  }
  function person(x,y,scale,fx,fy,id,walk=0){
    g.save();g.translate(Math.round(x),Math.round(y));
    g.fillStyle='#10182965';g.beginPath();g.ellipse(0,1,scale*10,scale*1.7,0,0,7);g.fill();
    g.scale(scale,scale);
    drawPerson(g,[0,0],{kind:id?'walker':'player',outfit:s.outfit,avatar:s.avatar,id,fx,fy,t:s.t,
      moving:!!walk,step:walk*9,reduced:s.reduced});
    g.restore();
  }
  const open=doorOpening(s);
  const dest=m.journey.stops[m.end],stop=m.sample.station||m.sample.next;
  const size=Math.min(h*.0069,w*.0094);
  const floor=h*.806,top=h*.213,base=h*.684;
  const date=m.journey.stopTimes[m.sample.lastIndex],age=s.railTime-date;
  function sign(x,y,name,width){
    const height=clamp(width*.196,23,42);
    r(x-width/2-2,y-2,width+4,height+5,dark);
    r(x-width/2,y,width,height,'#284456');r(x-width/2,y+height-4,width,4,pink);
    text(name,x,y+height*.44,height*.47,width-10);
  }
  function platform(){
    // Column lines, translucent windscreen and tactile edge.
    r(0,floor-8,w,h-floor+8,night?'#4e5260':'#b6a995');
    r(0,h*.57,w,floor-h*.57,'#586267');
    r(0,h*.59,w,3,'#d9d6bb');r(0,h*.65,w,5,rubber);
    for(let x=-17;x<w;x+=58){
      r(x,h*.32,2,h*.28,'#7e9296');r(x+2,h*.32,55,h*.27,'#a4ced42c');
      r(x+4,h*.33,2,h*.242,'#ddfcfa55');
    }
    for(let x=-12;x<w;x+=Math.round(w*.45)){
      r(x,0,21,h*.66,'#6e7d7d');r(x+3,0,11,h*.66,silver);r(x,0,3,h*.661,'#c5c4b8');
      for(let i=0;i<6;i++)line(x+20,h*.34-i*4,x+78-i*3,top-4,rubber,2);
      r(x,h*.54,21,4,pink);
    }
    tint(0,0,w,top,'#262d37','#6f8085');
    for(let i=0;i<w;i+=24)line(i,-2,i-50,top,'#20293383',2);
    r(0,top-9,w,12,dark);r(0,top,w,2,rim);
    for(let i=0;i<w;i+=128)r(i+10,top-8,91,4,glow);
    const signW=Math.min(214,w*.58);
    for(let x=0;x<w;x+=55){
      r(x,h*.636,54,1,'#374b51');
      for(let i=0;i<5;i++)r(x+5+i*9,h*.647,3,12,'#4b585c');
    }
    for(const y of [floor-25,floor-11])for(let x=-6;x<w;x+=19){
      r(x,y,4,7,'#494d51');r(x+1,y,2,1,silver);
    }
    r(0,floor-33,w,34,'#272c36');
    for(const d of [8,22]){r(0,floor-d,w,2,'#acb1ad');r(0,floor-d+2,w,3,'#515154');}
    const t=Math.max(0,-age);
    const offset=s.reduced?(t>0?w+320:0):Math.min(w*2+300,t*t*14);
    // The leading cab and sliding door arrive together at the boarding mark.
    const hc=Math.min(h*.486,w*.94),y=floor-hc,x=w*.5+offset;
    const bay=hc*1.47,l=x-bay*.87;
    if(l<w){
      r(l+10,y,w-l+10,hc,rubber);
      r(l+4,y+6,w-l+2,hc-8,silver);
      r(l,y+hc*.17,22,hc*.8,dark);
      r(l+7,y+hc*.15,15,hc*.34,'#52879c');
      r(l+5,y+hc*.72,12,6,glow);
      r(l+17,y+5,w,hc*.106,pink);r(l+17,y+hc*.65,w,hc*.24,pink);
      r(l+17,y+hc*.23,w,hc*.355,rubber);
      tint(l+17,y+hc*.65,w,hc*.24,'#f9a9bd40','#7306335c');
      r(l+19,y+hc*.89,w,2,glow);r(l+19,floor-6,w,4,rim);
      for(let i=0;i<4;i++)r(l+19,floor-14+i*2,w,1,'#55586550');
      for(let v=l+hc*.23;v<w+bay;v+=bay){
        for(let i=0;i<3;i++){
          const u=v+i*hc*.303;
          r(u,y+hc*.251,hc*.278,hc*.298,night?'#f9cf8b':'#52768a');
          r(u,y+hc*.26,hc*.278,3,glow);r(u,y+hc*.51,hc*.278,5,'#15242f5c');
          if(i!==1){
            const px=u+hc*(i===0?.104:.162),py=y+hc*.409;
            r(px-4,py,9,8,'#9f7662');r(px-5,py-2,10,4,'#362d32');
            r(px-4,py+1,4,5,'#44363a');r(px-2,py+7,5,2,'#8a6554');
            r(px-6,py+9,13,hc*.127-9,i?'#403250':'#293c55');
          }
          line(u+hc*.22,y+hc*.265,u+hc*.069,y+hc*.53,'#bfebff23',6);
          r(u,y+hc*.531,hc*.278,2,'#8399a7');
        }
        for(let i=0;i<4;i++)r(v+i*4,y+hc*.674,2,7,'#f0c8c266');
        text('PUNE  METRO',v+hc*.445,y+hc*.77,Math.min(13,hc*.063),hc*.62);
        r(v+hc*.309,y+hc*.817,hc*.275,1,'#ffd6d3ad');
        r(v+hc*.45,y+hc*.129,hc*.34,hc*.071,rim);
        for(let i=0;i<4;i++)r(v+hc*.46,y+hc*(.138+i*.015),hc*.32,1,dark);
        const q=v+hc*1.049;
        r(q-hc*.09,y+hc*.129,hc*.18,hc*.032,open?'#76dca1':dark);
        r(q-hc*.193,y+hc*.172,hc*.386,hc*.798,dark);
        r(q-hc*.179,y+hc*.19,hc*.358,hc*.745,'#b6af94');
        r(q-hc*.142,y+hc*.29,hc*.284,hc*.329,'#526673');
        r(q-hc*.14,y+hc*.671,hc*.278,12,'#267186');
        for(const j of [-1,1]){
          const u=q+(j<0?-.184:0)*hc+j*open*hc*.163;
          r(u,y+hc*.18,hc*.182,hc*.776,silver);
          r(u,y+hc*.18,2,hc*.776,rubber);
          r(u+2,y+hc*.18,1,hc*.746,glow);
          r(u+3,y+hc*.25,hc*.182-6,hc*.334,'#27485b');
          r(u+5,y+hc*.26,hc*.182-10,2,'#a9bcbf');
          r(u+4,y+hc*.68,hc*.182-8,hc*.092,pink);
        }
      }
      r(l+17,y+hc*.08,hc*.73,14,dark);
      text(dest.short,l+17+hc*.365,y+hc*.08+7,10,hc*.69,'#ffd27d');
    }
    r(0,floor-2,w,5,glow);
    for(let i=0;i<w;i+=36)line(i,floor,i-31,h,'#31364044');
    for(let j=4;j<h-floor;j+=26)r(0,floor+j,w,1,'#1f262e66');
    r(0,floor+6,w,10,'#e9ad3e');
    for(let i=0;i<w;i+=5)for(let j=8;j<16;j+=4)r(i,floor+j,2,2,'#986326');
    person(w*.14,floor+22,size*.84,-.4,-.85,11);
    person(w*.83,floor+19,size*.81,-.88,-.12,2);
    person(w*.9,floor+24,size*.86,-.57,-.82,6);
    const walk=s.reduced?0:clamp((age-1)/2,0,1);
    person(w*(.419+walk*.085),floor+29-walk*30,size*(1-.18*walk),-.27,-.95,0,walk);
    // Keep the suspended destination readable above the arriving coach.
    sign(w*.5,top+2,m.from.short,signW);
  }
  function saloon(){
    const door=w*(portrait?.686:.726),dw=w-door-8,left=14,right=door-16;
    const glassY=top+9,glassH=base-glassY;
    const atStop=m.sample.station;
    const nextTime=m.journey.stopTimes[m.sample.lastIndex+1];
    const gap=atStop?0:Math.min(age-6,nextTime-s.railTime);
    // A platform passes the windows only near its scheduled stop.
    if(gap<8){
      const station=atStop||(age-6<nextTime-s.railTime?m.journey.stops[m.sample.lastIndex]:m.sample.next);
      const side=m.reverse?-1:1,shift=s.reduced?0:side*(station===m.sample.next?1:-1)*Math.max(0,gap)**2*w/36;
      g.save();g.translate(shift,0);
      r(-w*.2,h*.58,w*1.4,h*.33,'#999487');r(-w*.2,h*.58,w*1.4,3,'#ece1c6');
      r(-w*.2,h*.695,w*1.4,6,'#ddb253');
      for(let i=-1;i<4;i++)pole(i*w*.37+w*.193,top-8,h*.58,9);
      r(-w*.2,h*.33,w*1.4,4,rim);
      sign(w*.39,h*.395,station.short,Math.min(w*.415,158));
      for(let x=-w*.2;x<w*1.2;x+=14)r(x,h*.696,7,2,'#9b7033');
      person(w*.818,h*.681,size*.49,-1,0,10);
      person(w*.162,h*.663,size*.55,.7,.12,8);
      g.restore();
    }
    // Narrow vertical reflections stay fixed on the glass as the city passes.
    r(left,glassY,right-left,glassH,night?'#7295af2e':'#a5cbd41f');
    for(const x of [left+20,right-61]){
      line(x+34,glassY,x,base,'#e0faff15',14);line(x+47,glassY,x+13,base,'#e0faff24',3);
    }
    tint(0,0,w,glassY,'#394750','#afbab9');
    for(let i=0;i<5;i++)r(0,i*4,w,1,'#121a255c');
    r(0,top-20,w,9,'#757b79');r(0,top-18,w,5,glow);r(0,top-12,w,2,'#354655');
    r(0,top-9,w,15,silver);r(0,top+3,w,3,'#97a7aa');
    for(let x=9;x<w;x+=31){
      r(x,top-5,2,2,'#596771');r(x+1,top-5,1,1,'#e9ece5');
      r(x,top-27,25,1,'#293946');
      r(x,top-25,25,1,'#b5b9ad');
    }
    r(0,base,w,h-base,'#777f84');tint(0,floor,w,h-floor,'#3e4e5b','#74818a');
    for(let i=0;i<9;i++)r(0,floor+i*4,w,1,'#abcbd11a');
    for(let x=0;x<w;x+=58)line(x,floor,x+(x-w/2)*.22,h,'#2633415f');
    r(0,top,left,h*.8-top,silver);r(right,top,door-right,h*.8-top,silver);
    for(const [i,c] of [[4,rim],[2,dark],[0,rubber]]){
      g.strokeStyle=c;g.lineWidth=4;
      g.beginPath();g.roundRect(left-i,glassY-i,right-left+i*2,glassH+i*2,8);g.stroke();
    }
    // Doors split around a platform window, with the floor visible beneath.
    const t=top+4,b=floor-4,k=dw/2;
    r(door-6,t-7,dw+15,8,dark);r(door+dw,t,10,b-t,rim);r(door,t,3,b-t,rubber);
    r(door-1,b,dw+3,4,glow);r(door,b+5,dw,3,'#d3ad5e');
    g.save();g.beginPath();g.rect(door,t,dw,b-t);g.clip();
    for(const j of [-1,1]){
      const x=door+(j===1?k:0)+j*open*k*.94;
      r(x,t,k,glassY+21-t,silver);r(x,base-13,k,b-base+13,silver);
      for(const q of [x,x+k-9]){
        r(q,glassY,9,base-glassY,silver);
        r(q+(q===x?7:0),glassY+18,2,base-glassY-28,rubber);
      }
      r(x,glassY+17,k,3,rubber);r(x,base-15,k,2,rubber);
      r(x+2,base+4,k-4,5,pink);r(x+2,base+11,k-4,2,'#933251');
      r(x+k*.24,base+16,k*.52,6,'#fff2ce');
      r(x+k*.3,base+18,k*.4,2,'#b74339');
      r(x+k*.3,glassY+6,k*.4,6,'#ce9f48');
      r(x+k*.34,glassY+8,k*.32,1,'#664135');
      r(x+(j<0?k-2:0),t,2,b-t,dark);
      for(let i=0;i<4;i++)r(x+k*.16,b-16+i*3,k*.68,1,'#46575b');
    }
    g.restore();
    r(door+dw*.28,t-6,dw*.44,3,open?'#8efb9d':'#f58b5a');
    // Moulded bench with individual backs, trims and pedestal.
    r(0,base-2,right+6,8,dark);r(0,base+2,right+6,5,silver);
    r(1,floor-22,right,22,'#263441');
    const seats=portrait?4:7,width=(right-7)/seats;
    for(let j=0;j<seats;j++){
      const x=5+j*width,y=base+8;
      r(x,y,width-2,floor-y-11,'#174553');r(x+2,y,width-6,floor-y-14,'#31697a');
      r(x+3,y+1,width-8,3,'#71a2a7');r(x,floor-19,width-2,7,'#4990a1');
      for(let i=0;i<3;i++)r(x+6,y+7+i*3,width-14,1,'#172f394f');
      r(x,floor-14,width-2,3,'#8cbdbe');r(x,floor-11,width-2,3,'#263844');
    }
    pole(door-14,top-5,floor+15,7);
    pole(5,top-4,floor+20);
    r(0,top+4,right,4,'#384853');r(0,top+5,right,1,'#e2e6de');
    for(let i=33;i<right-9;i+=portrait?53:74){
      const sway=s.reduced?0:Math.round(Math.sin(s.t*3.6+i*.02)*m.speed*2);
      const y=top+27;
      line(i,top+5,i+sway,y,rubber,4);
      const x=i+sway;
      line(x-1,y,x-7,y+12,'#e6b961',3);line(x,y,x+7,y+12,'#efce86',3);
      r(x-8,y+11,17,4,'#e8bc68');r(x-5,y+11,11,1,'#ffeba6');
    }
    if(!portrait)person(w*.941,floor+19,size*.94,-.22,.81,11);
    person(w*(portrait?.18:.214),floor+h*.052,size,.22,-1,0);
    pole(w*(portrait?.272:.279),top+1,floor+h*.089,6);
    if(!portrait){
      const x=w*.862,y=top*.445,d=Math.min(w*.202,145),start=x-d*.5;
      r(start-3,y-11,d+6,23,rim);r(start-2,y-10,d+4,21,'#d8d8ca');
      r(start,y-6,d,12,dark);
      const reached=m.sample.lastIndex;
      const sign=Math.sign(m.to.index-m.from.index),current=m.from.index+sign*reached;
      for(let i=0;i<7;i++){
        const mark=start+(i+.5)*d/7;
        const active=(i-current)*sign>=0&&(i-dest.index)*sign<=0;
        if(i<6)r(mark,y,d/7,1,'#b84e76');
        r(mark-2,y-2,5,5,i===current?'#ffd77e':active?'#ff6a9a':'#738088');
        if(i===dest.index)r(mark-1,y-1,3,3,glow);
      }
      for(let i=0;i<8;i++)r(w*.033+i*.016*w,y-9,3,17,'#33434c');
    }else{
      r(0,h*.138,w,24,dark);r(0,h*.138,w,2,pink);
      text((atStop?'NOW   ':'NEXT   ')+stop.short.toUpperCase(),w/2,h*.138+13,12,w*.85,'#ffdf85');
    }
  }
  g.save();g.imageSmoothingEnabled=false;
  if(wait)platform();else saloon();
  const shade=g.createRadialGradient(w*.5,h*.5,w*.19,w*.5,h*.5,Math.hypot(w,h)*.54);
  shade.addColorStop(0,'#14273800');shade.addColorStop(1,'#09132666');
  r(0,0,w,h,shade);g.restore();
}
