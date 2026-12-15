// Instrument artwork shares the renderer's low-resolution canvas. Everything
// outside the cowl stays transparent, including the space between handlebars.
export function drawDashboard(canvas,s){
  const v=s.drive;
  if(!v)return;
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const car=s.mode==='car',scooter=s.mode==='scooter',night=s.night>.45;
  const speed=Math.round(Math.abs(v.speed)*3.6),steer=v.steer||0;
  const scale=Math.min(w/305,h/321);
  const dark='#0e171e',shell=night?'#202630':'#303c48',edge=night?'#4e5961':'#73808a';
  const white='#f9f6df',metal=night?'#89959e':'#c0c7ca',red='#ff6547',mint='#70ebcc',amber='#ffc765';
  const trim=car?'#a14834':scooter?'#438989':'#28527c';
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
  function dial(x,y,r,f){
    disc(x,y,r+2,dark);disc(x,y,r,metal);disc(x,y,r-1,shell);disc(x,y,r-3,dark);
    for(let i=0;i<=18;i++){
      const a=(.78+i*.08)*Math.PI,rx=Math.cos(a),ry=Math.sin(a);
      line(x+rx*(r-4),y+ry*(r-4),x+rx*(r-(i%3?5:7)),y+ry*(r-(i%3?5:7)),i>=15?red:white,i%3?1:1.55);
    }
    const a=(.78+Math.min(1,f)*1.44)*Math.PI;
    line(x,y,x+(r-6)*Math.cos(a),y+(r-6)*Math.sin(a),red,2);
    disc(x,y,3,edge);disc(x,y,1.8,metal);
  }
  function display(){
    const reverse=v.speed<-.05;
    box(-26,-15,52,34,shell);
    box(-24,-13,48,30,dark);
    for(let i=0;i<12;i++)box(-22+i*3.8,-12,3,2,i<speed/8?(i>9?red:mint):shell);
    label(String(speed),-4,0,18,white);label('km/h',-4,11,7,mint);
    label(reverse?'R':v.speed>.05?'D':'N',17,0,10,reverse?amber:mint);
    if(v.braking){disc(17,11,4,red);disc(17,11,3,dark);label('!',17,11,7,red);}
    if(Math.abs(steer)>.22&&tick%.74<.36){
      const a=steer>0?1:-1;
      panel(mint,a*23,-20,a*16,-24,a*16,-21,a*10,-21,a*10,-19,a*16,-19,a*16,-16);
    }
  }
  g.save();
  if(car){
    const base=h-69*scale;
    // Broad A-pillars at the outer corners and a sliver of the bonnet.
    for(const k of [-1,1]){
      const x=k<0?0:w;
      panel(dark,x,0,x+k*w*.04,h,x-k*w*.078,base,x-k*3,0);
      line(x-k*2,0,x-k*w*.079,base,edge,2);
    }
    panel('#823f34',0,base+7,w*.13,base-6*scale,w*.71,base-9*scale,w,base+6,w,h,0,h);
    line(w*.13,base-5*scale,w*.71,base-8*scale,night?'#ca8760':'#f9b47b',1.5);
    // The sweep is anchored to the scuttle. It clears the view between
    // passes and stays parked for the reduced-motion setting.
    for(const k of [.34,.82]){
      const a=s.rain&&!s.reduced?Math.PI-.12-(.5-.5*Math.cos(tick*5.1))*1.83:Math.PI-.08;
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
  }
  g.translate(Math.round(w*.5),Math.round(h-61*scale));g.scale(scale,scale);
  if(car){
    // Right-hand driving position. The centre console and vents sit on the left.
    for(const sign of [-1,1]){
      const x=sign<0?-158:104;
      box(x,21,54,27,edge);box(x+2,23,50,23,dark);
      for(let i=0;i<5;i++)box(x+4,25+i*4,46,1,edge);
      box(x+23,31,8,6,metal);
    }
    panel(dark,-91,40,-82,-7,-54,-24,54,-24,82,-7,91,40);
    line(-82,-6,-54,-24,edge,2);line(-54,-24,54,-24,edge,2);line(54,-24,82,-6,edge,2);
    dial(-48,3,20,speed/100);
    dial(48,3,20,.1+(speed%24)*.03);
    display();
    // Keep the spokes clear of the gear and speed display at full lock.
    g.save();g.translate(0,54);g.rotate(steer*.72);
    const ring=(r,width,ink)=>{
      g.beginPath();g.ellipse(0,0,r,r,0,0,Math.PI*2);
      g.lineWidth=width;g.strokeStyle=ink;g.stroke();
    };
    ring(89,15,dark);ring(89,11,shell);ring(94,1,edge);ring(87,1,'#171f29');
    for(const sign of [-1,1]){
      panel(dark,sign*88,-21,sign*20,-13,sign*19,15,sign*86,11);
      line(sign*76,-15,sign*25,-9,metal,3);
      line(sign*41,1,sign*26,13,edge,3);
      for(let i=0;i<3;i++)box(sign*56-3,-9+i*5,6,2,i===1?mint:metal);
    }
    disc(0,2,29,dark);disc(0,2,26,shell);disc(0,2,12,metal);disc(0,2,10,dark);
    panel(metal,-6,3,-2,-4,1,-4,-3,3);panel(metal,0,3,4,-4,7,-4,3,3);
    g.restore();
  }else{
    const offset=steer*8;
    g.translate(offset,0);g.rotate(steer*.072);
    for(const sign of [-1,1]){
      // Chrome stalks and a ribbed rubber grip with a separate brake lever.
      const x=sign*100,y=5-sign*steer*7;
      line(0,33,x,y,dark,13);line(0,32,x,y,edge,8);line(0,30,x,y-2,metal,2);
      line(sign*75,8,x,-31,dark,4);line(sign*75,8,x,-31,metal);
      const u=sign*110;
      panel(dark,u-19,-45,u+15,-45,u+20,-39,u+16,-25,u-16,-25,u-20,-34);
      box(u-15,-42,30,14,night?'#424a5a':'#7da1ad');
      box(u-12,-40,23,2,night?'#796557':'#bdd4d5');
      box(u-15,-32,30,4,edge);box(u-7,-31,4,2,red);
      line(x-sign*10,y-8,x+sign*32,y-15,dark,4);
      line(x-sign*10,y-9,x+sign*32,y-16,metal,2);
      line(x,y,x+sign*33,y-3,dark,13);
      for(let i=0;i<10;i++)line(x+sign*(3*i),y-5-i*.3,x+sign*(3*i),y+4-i*.3,edge);
      box(x-8,y-9,16,18,shell);box(x-6,y-7,12,5,sign<0?mint:red);
      box(x-4,y+2,8,5,dark);line(x+sign*11,y+4,x+sign*29,y+58,dark,22);
      line(x+sign*11,y+4,x+sign*29,y+58,trim,17);line(x+sign*9,y,x+sign*10,y+12,shell,20);
      line(x+sign*12,y-4,x+sign*17,y+5,edge,3);
    }
    if(scooter){
      panel(dark,-82,15,-58,-26,58,-26,82,15,57,38,-57,38);
      panel(trim,-80,15,-56,-24,56,-24,80,15,56,36,-56,36);
      panel(shell,-66,7,-47,-22,47,-22,66,7,52,29,-52,29);
      for(let i=0;i<4;i++)for(const sign of [-1,1])box(sign*43-6,-7+6*i,12,3,i===3?amber:mint);
    }else{
      box(-36,-27,72,56,dark);box(-33,-25,66,51,edge);box(-31,-23,62,48,dark);
      dial(-54,1,21,speed/100);dial(54,1,21,.1+speed%27*.031);
      panel(trim,-44,65,-30,35,30,35,44,65);
      disc(0,54,16,metal);disc(0,54,12,shell);box(-7,50,14,6,edge);
    }
    display();
  }
  g.restore();
}
