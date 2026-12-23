const pockets=[[24,24],[296,24],[24,296],[296,296]];
const baseline=254;
const disc=(x,y,r,ink)=>({x,y,r,ink,vx:0,vy:0,out:false});

// A seven-coin, single-player board. Step in small fixed increments to keep
// high-power strikes from tunnelling on low frame-rate displays.
export function carromBoard(){
  const coins=[disc(160,160,9,'#ba3a33')];
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3+.13;
    coins.push(disc(160+Math.cos(a)*18.4,160+Math.sin(a)*18.4,9,i%2?'#fff2c8':'#2b3433'));
  }
  const striker=disc(160,baseline,11,'#287576');
  const all=[...coins,striker];
  let moving=false,shots=0,carry=0,score=0;
  function shoot(degrees,power){
    if(moving||score===coins.length)return false;
    const angle=degrees*Math.PI/180,speed=900*power;
    striker.vx=Math.sin(angle)*speed;striker.vy=-Math.cos(angle)*speed;
    moving=true;shots++;return true;
  }
  function step(){
    for(const a of all){
      if(a.out)continue;
      a.x+=a.vx/240;a.y+=a.vy/240;
      if(pockets.some(([x,y])=>Math.hypot(a.x-x,a.y-y)<14)){
        a.out=true;if(a!==striker)score++;continue;
      }
      for(const axis of ['x','y']){
        const v='v'+axis,low=14+a.r,high=320-low;
        if(a[axis]<low||a[axis]>high){
          a[axis]=Math.max(low,Math.min(high,a[axis]));a[v]*=-.79;
        }
        a[v]*=.992;
      }
    }
    for(const [i,a] of all.entries())for(let j=i+1;j<all.length;j++){
      const b=all[j];
      if(a.out||b.out)continue;
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),overlap=a.r+b.r-d;
      if(overlap<=0||!d)continue;
      const u=dx/d,v=dy/d,speed=Math.max(0,((a.vx-b.vx)*u+(a.vy-b.vy)*v)*.95);
      a.x-=u*overlap/2;b.x+=u*overlap/2;a.y-=v*overlap/2;b.y+=v*overlap/2;
      a.vx-=u*speed;b.vx+=u*speed;a.vy-=v*speed;b.vy+=v*speed;
    }
    if(all.some(a=>!a.out&&Math.hypot(a.vx,a.vy)>6))return;
    for(const a of all)a.vx=a.vy=0;
    const x=[160,134,186,108,212,82,238,56,264].find(x=>
      coins.every(c=>c.out||Math.hypot(x-c.x,baseline-c.y)>21))??160;
    Object.assign(striker,{x,y:baseline,out:false});
    moving=false;carry=0;
  }
  return {coins,striker,shoot,get shots(){return shots;},get moving(){return moving;},
    get remaining(){return coins.length-score;},get score(){return score;},
    tick(dt){
      if(!moving)return;
      carry+=Math.min(dt,.1)*240;
      while(carry>=1&&moving){carry--;step();}
    }};
}

function paint(c,board,degrees){
  function circle(x,y,r,ink,stroke=false){
    c.beginPath();c.arc(Math.round(x),Math.round(y),r,0,Math.PI*2);
    if(stroke){c.strokeStyle=ink;c.stroke();}else{c.fillStyle=ink;c.fill();}
  }
  const rect=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h);};
  rect(0,0,320,320,'#452a26');rect(3,3,314,314,'#9c5d37');rect(7,7,306,306,'#643928');
  rect(12,12,296,296,'#2f211a');rect(14,14,292,292,'#f0cd91');
  for(let i=0;i<44;i++)rect(17+(i*39)%112,20+i*6,114+i%5*11,1,i%2?'#b4804419':'#ffeaaa2b');
  for(const [x,y] of pockets){
    circle(x,y,14,'#cd9157');circle(x,y,12,'#1e1918');
  }
  for(const r of [36,31,12])circle(160,160,r,'#934829',true);
  for(let i=0;i<4;i++){
    c.save();c.translate(160,160);c.rotate(i*Math.PI/2);
    for(const y of [85,103])rect(-89,y,178,1,'#8d422d');
    for(const x of [-89,89]){circle(x,94,10,'#4a3529');circle(x,94,8,'#b94328');}
    c.rotate(Math.PI/4);rect(0,92,1,67,'#674532');
    circle(0,92,6,'#674532',true);
    c.restore();
  }
  if(!board.moving&&board.remaining){
    const angle=degrees*Math.PI/180;
    for(let i=23;i<224;i+=8){
      const x=board.striker.x+i*Math.sin(angle),y=baseline-i*Math.cos(angle);
      if(x<18||x>302)break;
      circle(x,y,1.6,'#205a57');
    }
  }
  for(const a of [...board.coins,board.striker])if(!a.out){
    circle(a.x,a.y+2,a.r+1,'#3a271de0');circle(a.x,a.y,a.r,a.ink);
    circle(a.x,a.y,a.r-3,a.ink==='#fff2c8'?'#b18f58':'#fbd992aa',true);
    circle(a.x-2,a.y-3,2,'#ffffff78');
  }
}

export function playCarrom({sheet,el,body,button,play,onClose},slider){
  sheet('Carrom · Solo','workshop');
  const canvas=el('canvas','',body,'viewfinder carrom');
  canvas.width=canvas.height=320;
  canvas.setAttribute('aria-label','Tap the board to aim the teal striker, or use the Aim slider.');
  const c=canvas.getContext('2d');
  const status=el('strong','',body,'work-feedback');
  status.setAttribute('role','status');
  let board=carromBoard(),last=0,frame;
  const draw=()=>paint(c,board,+aim.value);
  const aim=slider('Aim',-80,80,0,1,v=>v+'°',draw);
  const power=slider('Power',20,100,74,1,v=>v+'%');
  const controls=el('div','',body,'work-tools');
  const fire=button('Strike',()=>{
    if(board.shoot(+aim.value,+power.value/100)){
      play('step');fire.disabled=true;last=performance.now();frame=requestAnimationFrame(update);
    }
  },controls,'gold');
  button('New board',()=>{cancelAnimationFrame(frame);board=carromBoard();aim.value=0;aim.oninput();ready();},controls);
  el('small','Tap the board to aim. Pocket all seven coins in as few shots as you can.');
  canvas.onpointerdown=e=>{
    if(board.moving)return;
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*320/r.width,y=(e.clientY-r.top)*320/r.height;
    aim.value=Math.round(Math.atan2(x-board.striker.x,baseline-y)*180/Math.PI);
    aim.oninput();
  };
  function ready(){
    fire.disabled=!board.remaining;
    status.textContent=(board.remaining?board.score+' / 7 pocketed':'Board cleared')+' · '+board.shots+(board.shots===1?' shot':' shots');
    draw();
  }
  function update(t){
    const before=board.score;board.tick((t-last)/1000);last=t;
    if(board.score>before)play(board.remaining?'pickup':'finish');
    if(!board.moving)return ready();
    draw();frame=requestAnimationFrame(update);
  }
  ready();onClose(()=>cancelAnimationFrame(frame));
}
