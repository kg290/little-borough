import {pix,line,noise} from './district-props.js';

const colors=['#21323d','#fff2c8','#db5366','#ffac53','#f4dd67','#6db773','#42ccc3','#4d76b7','#9462bd','#e98cb0'];
const clamp=(n,max)=>Math.min(max,Math.max(0,n));
export function restoreScreens(saved){
  const s=saved||{};
  const art=Array.isArray(s.art)&&s.art.length===144?s.art.map(n=>Number.isInteger(n)?clamp(n,9):0):Array(144).fill(0);
  const score=v=>Number.isSafeInteger(v)&&v>0?v:0;
  return {art,channel:score(s.channel)%3,arcade:score(s.arcade),catch:score(s.catch)};
}
export function screenLayer(x,y,h,kind,state){
  const tall=kind==='arcade'||kind==='catch',wide=kind==='tv',w=wide?15:tall?11:10;
  return {depth:x+y+.94,draw(g,p){
    const [u,v]=p(x,y,h);
    g.translate(Math.round(u),Math.round(v));
    const trim=kind==='catch'?'#ffb748':tall?'#f06693':'#dfc48c';
    const ink='#25242e',t=state.reduced?0:state.t;
    // A 2:1 face with solid pixel columns keeps even the tiny controls sharp.
    function face(x,y,width,height,color){
      g.fillStyle=color;
      for(let i=x;i<x+width;i++)g.fillRect(i,Math.floor(y+i/2),1,height);
    }
    function casing(top,bottom,depth,col){
      for(let i=depth;i>0;i--){
        face(-w+i,top-i,w*2,2,i===depth?ink:col);
        face(w+i-1,top-i,1,bottom-top,i===depth?ink:'#383340');
      }
      face(-w,top,w*2,bottom-top,ink);
    }
    if(!h){
      g.translate(-6,4);
      casing(-25,0,12,tall?'#96486c':'#a8704d');
      face(-w+2,-22,w*2-4,19,tall?'#614065':'#855938');
      for(const j of [-12,-9,-6])face(1,j,6,1,ink);
      face(-8,-13,6,5,ink);face(-7,-12,4,2,trim);
      if(tall)for(let i=1;i<12;i++)face(w+i-1,-18-i,1,3,trim);
      g.translate(2,-25);
    }
    const r=tall?23:17;
    if(!tall){
      face(-8,-1,16,3,ink);face(-3,-6,6,6,'#574649');
      g.translate(0,-4);
    }
    casing(-r-1,1,tall?9:4,'#716772');
    face(-w,-r,2*w,r,trim);face(-w+1,-r+1,2*w-2,r-3,'#1c2839');
    face(w-4,-2,2,1,state.powerCut?'#853324':'#66ff96');
    if(!state.powerCut){
      if(!tall&&(!wide||state.screens?.channel===2)){
        face(-8,-15,16,9,'#385065');
        state.screens?.art.forEach((n,i)=>{if(n)face(i%16-8,Math.floor(i/16)-15,1,1,colors[n]);});
        face(-7,-5,12,1,'#77b6b1');face(-5,-13,2,2,'#fff0cc');
      }else if(wide){
        for(let j=0;j<6;j++)face(-13,-15+j*2,26,2,(state.screens?.channel===1?
          ['#65d8d0','#49afbd','#3d96ab','#397692','#2d617a','#264864']:
          ['#805381','#ab6478','#e89672','#ffbe75','#884b66','#343549'])[j]);
        if(state.screens?.channel===1){
          for(let j=0;j<3;j++)face(-12+Math.floor((t*4+j*7)%20),-13+j*3,4,2,'#ffb95d');
        }else{
          face(4,-12,5,4,'#fff5ae');
          for(let i=-13;i<13;i+=2){const a=Math.floor(noise(i,1)*5);face(i,-6-a,2,3+a,'#372c47');}
        }
      }else{
        for(let i=0;i<7;i++)face(-8+(i%3)*6,-20+Math.floor((t*6+i*5)%13),2,2,i%2?trim:'#56dde1');
        face(-8+Math.round((Math.sin(t*3)+1)*6),-6,5,2,'#f6d786');
      }
    }
    if(tall){
      face(-w-1,-r-8,w*2+2,8,ink);face(-w,-r-7,2*w,5,trim);
      for(let j=0;j<6;j++)face(-9+j*3,-r-6,2,3,'#633a4d');
      face(-w-2,0,w*2+2,5,ink);face(-w-1,1,w*2,2,'#825475');
      face(-7,-2,2,5,ink);face(-8,-4,4,4,'#ed5251');
      face(3,0,3,2,'#ecc157');face(7,1,3,2,'#81d8bd');
    }
  }};
}

function tv(c,t,data){
  if(data.channel===2){
    pix(c,0,0,256,144,'#343044');
    data.art.forEach((color,i)=>pix(c,57+(i%16)*9,32+Math.floor(i/16)*9,9,9,colors[color]));
    return;
  }
  if(data.channel===1){
    for(let i=0;i<12;i++)pix(c,0,12*i,256,12,'hsl(184 53% '+(39-i*2)+'%)');
    for(let i=0;i<36;i++){
      const x=noise(i,14)*256,y=145-(t*(4+i%4)+i*53)%156;
      pix(c,x,y,2,2,'#a7e6d5');
      for(let j=0;j<18;j++)pix(c,x+Math.sin(t+j*.29)*3,143-j*noise(i,7)*2,3,3,'#47795b');
    }
    for(let i=0;i<11;i++){
      const x=(t*(14+i)+i*87)%302-22,y=22+noise(i,4)*87+Math.sin(t+i)*6;
      const color=i%2?'#ffac54':'#eac894';
      pix(c,x,y,17,7,color);pix(c,x+3,y-2,10,11,color);
      pix(c,x-4,y-1,5,9,color);pix(c,x+5,y-2,3,11,'#fff1d6');pix(c,x+13,y+1,2,2,'#30243c');
    }
    return;
  }
  for(let i=0;i<10;i++)pix(c,0,i*10,256,10,'hsl('+(245+i*14)+' 51% '+(42+i*4)+'%)');
  for(let k=-16;k<=16;k++){const r=Math.sqrt(256-k*k);pix(c,179-r,59+k,r*2,1,'#ffe599');}
  for(let j=0;j<33;j++){
    const x=j*9-4,y=92-noise(j,4)*47;
    pix(c,x,y,12,100-y,'#383954');pix(c,x+5,y-4,1,5,'#383954');
    for(let k=0;k<5;k++)if(y+k*5<91)pix(c,x+3,y+3+k*5,3,2,'#eaba78');
  }
  pix(c,0,98,256,46,'#356880');
  for(let j=0;j<80;j++)pix(c,noise(j,22)*254+Math.sin(t+j)*5,99+noise(j,4)*44,4+j%8,1,j%4?'#648693':'#eda26d');
  const x=(t*12)%306-44;pix(c,x,115,41,5,'#342f43');pix(c,x+8,107,27,8,'#f4dfae');
  for(let i=0;i<4;i++)pix(c,x+10+i*6,109,4,3,'#665065');
}

export function gameRound(){
  return {lane:1,time:0,score:0,ended:false,objects:[],wave:0,next:.35};
}
export function advanceRound(game,dt,catching){
  if(game.ended)return;
  game.time+=dt;
  if(game.time>=game.next){
    const lane=Math.floor(noise(game.wave++,91)*3);
    game.objects.push({lane,y:0});
    game.next=game.time+Math.max(.57,1.16-game.score*.025);
  }
  for(const o of game.objects){
    if(o.done)continue;
    o.y+=dt*Math.min(128,67+game.score*2);
    if(o.y>=109){
      o.done=true;
      if((o.lane===game.lane)!==catching){game.ended=true;break;}
      game.score++;
    }
  }
  game.objects=game.objects.filter(o=>o.y<144);
}
function playfield(c,game,catching){
  pix(c,0,0,256,144,'#242437');
  for(let i=0;i<3;i++){
    const x=32+64*i;
    pix(c,x,0,63,144,i===game.lane?'#414267':'#343251');
    for(let j=-1;j<12;j++)pix(c,x,14*j+(game.time*44)%14,2,6,'#89779a');
    for(let n=0;n<6;n++)pix(c,x+noise(i,n)*59,noise(n,i)*144,1,1,'#96779d');
  }
  for(const o of game.objects){
    const x=64+o.lane*64,y=o.y;
    if(catching){
      for(let i=-6;i<=6;i++)pix(c,x-7+Math.abs(i),y+i,14-2*Math.abs(i),1,'#ffbe48');
      pix(c,x-1,y-4,2,8,'#fffad4');pix(c,x-4,y-1,8,2,'#fffad4');
    }else{
      pix(c,x-11,y-8,22,16,'#bf4050');pix(c,x-8,y-10,16,20,'#ef685b');
      pix(c,x-4,y-7,8,14,'#ffb04d');pix(c,x-8,y-10,16,2,'#572d4d');
    }
  }
  const x=64+game.lane*64;
  pix(c,x-12,121,24,9,'#21beaf');pix(c,x-14,118,28,5,'#f5e8b4');
  if(!catching){pix(c,x-7,109,14,10,'#68d9e0');pix(c,x-5,112,10,5,'#2e5070');}
  c.fillStyle='#fff2bb';c.font='bold 11px monospace';c.fillText(String(game.score),8,16);
  if(game.ended){pix(c,61,54,135,33,'#211d31');c.fillStyle='#ffe59a';c.fillText('Round over · '+game.score,79,74);}
}

export function createScreens(state,actions){
  const dialog=document.getElementById('device'),canvas=dialog.querySelector('canvas'),c=canvas.getContext('2d');
  const bar=dialog.querySelector('footer'),status=dialog.querySelector('p'),title=dialog.querySelector('h2');
  let kind,round,previous,chosen=4,frame=0;
  const playing=()=>kind==='arcade'||kind==='catch';
  function add(text,act){
    const b=document.createElement('button');b.textContent=text;b.type='button';b.onclick=act;bar.append(b);return b;
  }
  function lane(dir){if(round&&!round.ended)round.lane=clamp(round.lane+dir,2);}
  function changeChannel(){
    const data=state.screens;
    status.textContent=['01 · Harbor sunset','02 · Aquarium','03 · Your pixel studio'][data.channel];actions.save();
  }
  function draw(now){
    if(!dialog.open)return;
    const dt=Math.min(.06,(now-previous)/1000);previous=now;
    if(playing()){
      const over=round.ended;
      advanceRound(round,dt,kind==='catch');
      if(!over&&round.ended){
        state.screens[kind]=Math.max(round.score,state.screens[kind]);actions.save();
        status.textContent='Score '+round.score+' · Best '+state.screens[kind]+' · Press Enter to retry';
      }
      playfield(c,round,kind==='catch');
    }else if(kind==='pc'){
      state.screens.art.forEach((v,i)=>{
        const x=i%16*16,y=Math.floor(i/16)*16;
        pix(c,x,y,16,16,'#4c525e');pix(c,x,y,15,15,colors[v]);
      });
    }else tv(c,state.reduced?0:now*.001,state.screens);
    frame=requestAnimationFrame(draw);
  }
  const paint=e=>{
    if(kind!=='pc')return;
    const r=canvas.getBoundingClientRect();
    const x=clamp(Math.floor((e.clientX-r.left)*16/r.width),15),y=clamp(Math.floor((e.clientY-r.top)*9/r.height),8);
    state.screens.art[y*16+x]=chosen;
  };
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);paint(e);};
  canvas.onpointermove=e=>{if(e.buttons)paint(e);};canvas.onpointerup=actions.save;
  function start(){
    round=gameRound();
    status.textContent=(kind==='catch'?'Catch the stars':'Avoid the lanterns')+' · Arrows or A/D · Best '+state.screens[kind];
  }
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{cancelAnimationFrame(frame);actions.resume();};
  dialog.onkeydown=e=>{
    if(e.key==='Escape')return;
    e.stopPropagation();
    if(playing()&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
      e.preventDefault();lane(e.code==='KeyA'||e.code==='ArrowLeft'?-1:1);
    }else if(playing()&&round.ended&&e.key==='Enter'){e.preventDefault();start();}
  };
  return function open(device){
    kind=device;round=null;bar.replaceChildren();
    title.textContent={arcade:'Lantern Run',catch:'Star Catch',pc:'Pixel studio',tv:'Borough TV'}[kind];
    if(playing()){
      start();add('← Left',()=>lane(-1));add('Restart',start);add('Right →',()=>lane(1));
    }else if(kind==='tv'){
      const tune=by=>{state.screens.channel=(state.screens.channel+by+3)%3;changeChannel();};
      changeChannel();add('Previous',()=>tune(-1));add('Next channel',()=>tune(1));
    }else{
      status.textContent='Choose a colour and draw. See your picture on TV channel 03.';
      colors.forEach((color,i)=>{
        const b=add('',()=>{chosen=i;for(const el of bar.children)el.setAttribute('aria-pressed',String(b===el));});
        b.style.backgroundColor=color;b.className='swatch';b.setAttribute('aria-label',['Ink','Ivory','Red','Orange','Yellow','Green','Teal','Blue','Purple','Rose'][i]);b.setAttribute('aria-pressed',String(chosen===i));
      });
    }
    actions.pause();dialog.showModal();previous=performance.now();frame=requestAnimationFrame(draw);
  };
}
