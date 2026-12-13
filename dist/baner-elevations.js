// Small pixel details shared by the measured shop rows. Coordinates are local
// to a wall. Paint the whole elevation once, including adjoining corner slices.
export function elevation(g,w,h,m,seed){
  const night=m.night,dim=m.shadow;
  const white=night?'#b8b9bf':dim?'#ccc9bf':'#ede7d5';
  const ink=night?'#171d2a':'#353739',gold=night?'#ffdd8e':'#e4be75';
  const r=(x,y,a,b,color)=>{
    if(a<=0||b<=0)return;
    g.fillStyle=color;
    g.fillRect(Math.round(x),Math.round(y),Math.round(x+a)-Math.round(x),Math.round(y+b)-Math.round(y));
  };
  const line=(x,y,a,b,color,width=1)=>{
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(Math.round(x)+.5,Math.round(y)+.5);
    g.lineTo(Math.round(a)+.5,Math.round(b)+.5);g.stroke();
  };
  const poly=(color,...points)=>{
    g.fillStyle=color;g.beginPath();
    for(let i=0;i<points.length;i+=2)g.lineTo(Math.round(points[i]),Math.round(points[i+1]));
    g.closePath();g.fill();
  };
  const wash=(x,y,a,b,c1,c2)=>{
    const grad=g.createLinearGradient(0,y,0,y+b);
    grad.addColorStop(0,c1);grad.addColorStop(1,c2);r(x,y,a,b,grad);
  };
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  function text(word,x,y,a,size,color=white,bold=true){
    if(a<6||!word)return;
    g.font=(bold?'bold ':'')+Math.max(3,Math.round(size))+'px "Nirmala UI",Arial,sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
    g.fillText(word,Math.round(x),Math.round(y),Math.round(a));
  }
  function sign(x,y,a,b,bg,word,fg='#fff1d8',size=.61){
    r(x+1,y+2,a,b,'#100f1b80');r(x,y,a,b,bg);
    r(x,y,a,1,'#fffce14a');r(x,y+b-1,a,1,'#0c182e60');
    text(word,x+a*.5,y+b*.5,a-5,b*size,fg);
  }
  // Stagger the skyline reflected in each pane. Narrow dark lines and
  // intermittent half-open panels distinguish sealed glass from window bays.
  function glass(x,y,a,b,columns,levels,top,base,panel=false){
    if(a<1||b<1)return;
    const col=a/columns,row=b/levels;
    wash(x,y,a,b,night?'#37475e':top,night?'#121929':base);
    for(let j=0;j<columns;j++){
      const q=x+col*j;
      const z=y+b*(.48+.21*Math.sin(j*.37)+.11*random());
      r(q,z,col,y+b-z,'#15213733');
      r(q,y,col,b,random()>.52?'#c0d2dd16':'#18263816');
      for(let i=0;i<levels;i++){
        const v=y+i*row,k=random();
        if(night&&k<.22){
          wash(q+1,v+2,col-2,row*.64,'#fad797bb','#cb835534');
          r(q+1,v+2,col-3,1,'#fbecb9');
        }else{
          r(q,v,col,row,random()>.68?'#d2e2ed12':'#19283b12');
          if(k<.17)r(q+1,v+row*.23,col-2,1,'#e4e4d452');
          if(k<.036&&panel){
            r(q+1,v+row*.45,col-2,row*.52,'#15202f');
            poly('#4b6a7d',q+1,v+row*.45,q+col-1,v+row*.45,q+col-2,v+row*.8,q+2,v+row*.86);
          }
        }
        r(q,v,col,1,'#14233391');
      }
      r(q,y,1,b,'#19243691');if(col>10)r(q+1,y,1,b,'#f3f9ff29');
    }
    r(x,y+b-2,a,2,ink);
  }
  function shutter(x,y,a,b,color){
    r(x,y,a,b,ink);r(x+2,y+1,a-4,b-2,color);
    for(let i=3;i<b-1;i+=3)r(x+2,y+i,a-4,1,'#151c236b');
    wash(x,y,a,b,'#131920ab','#151e2112');r(x+a/2-3,y+b-5,5,2,white);
  }
  function figure(x,y,size,color){
    const u=size/10;
    r(x-u,y-9*u,2*u,2*u,'#d2a985');r(x-u,y-10*u,2*u,u,ink);
    r(x-u*1.6,y-7*u,u*3.2,u*4,color);
    r(x-u*1.4,y-3*u,u,3*u,ink);r(x+u*.4,y-3*u,u,3*u,ink);
    r(x-2*u,y-6.9*u,u,u*3,'#d1ac94');r(x+1.3*u,y-6.9*u,u,u*3,'#d1ac94');
  }
  // Show windows, counters or clothing racks behind the shop glass. The
  // lettered band is separate so a shop can span floors or turn the corner.
  function display(x,y,a,b,style='glass'){
    if(b<5||a<4)return;
    if(style==='shut'){shutter(x,y,a,b,m.iron);return;}
    const food=style==='food',goods=style==='goods',jewels=style==='gold';
    const col=Math.max(2,Math.round(a/19)),step=a/col;
    wash(x,y,a,b,night||jewels?'#9b7851':'#4a4c4a',night?'#231d23':'#262a2d');
    r(x,y,a,b*.15,'#201e24');
    for(let j=0;j<col;j++){
      const q=x+j*step;
      const color=['#7a9798','#ba6550','#cab995','#8a6457','#555565'][Math.floor(random()*5)];
      r(q+2,y+b*.12,step*.65,1.6,night||jewels?'#fff3bf':'#d7c99d');
      if(food||goods){
        for(let k=0;k<(goods?3:1);k++){
          const yy=y+b*(.21+k*.15);
          for(let a=1;a<step-2;a+=4)r(q+a,yy+random(),3,b*.1,random()<.35?gold:random()>.5?color:'#c1895d');
          r(q,yy+b*.12,step,1,m.sill);
        }
        r(q,y+b*.64,step,b*.31,color);r(q,y+b*.64,step,2,white);
        r(q+2,y+b*.74,step-4,1,m.wall);
        if(food&&j%2===0){
          r(q+2,y+b*.51,step-4,b*.13,'#9b9993');r(q+2,y+b*.52,step-5,1,white);
        }
      }else if(jewels){
        r(q+2,y+b*.53,step-4,b*.12,'#d5b579');
        r(q+3,y+b*.6,step-6,b*.32,'#402a27');
        r(q+step*.35,y+b*.34,step*.3,b*.18,'#e7d5b9');r(q+step*.42,y+b*.41,step*.15,b*.05,gold);
      }else if(style==='dress')figure(q+step*.5,y+b*.94,b*.66,color);
      else{
        r(q+2,y+b*.41,step-5,b*.52,night?'#2c2c349e':'#151d24ad');
        if(j%3===1)r(q+2,y+b*.45,step*.46,b*.27,color);
      }
      if(!goods&&!food){
        r(q,y,step,b,'#7d9da233');
        r(q+1,y,1,b,m.sill);r(q,y,1,b,ink);
        if(j%3===0)line(q+step*.26,y+b*.68,q+step*.62,y+2,'#dce6e62b',Math.min(4,step*.18));
      }
    }
    if(!food&&!goods){
      r(x+a*.5-2,y+b*.5,1,b*.21,white);r(x+a*.5+1,y+b*.5,1,b*.21,white);
    }
    wash(x,y,a,b*.3,'#161a23a1','#20172200');
    r(x,y+b-3,a,2,ink);r(x,y+b-1,a,1,m.sill);
  }
  function cornice(y,height,c=white){
    r(0,y,w,height,c);r(0,y,w,1,m.glint);
    r(0,y+height,w,1,ink);wash(0,y+height+1,w,5,'#10172765','#10172700');
  }
  function finish(){
    // Small changes in panel paint read as material at low play resolution.
    for(let i=0;i<Math.min(w*h/107,1250);i++)r(random()*w,random()*h,random()*3+1,1,random()<.54?'#fbf4de1a':'#16172c23');
    if(night)r(0,0,w,h,'rgba(14,22,46,'+night*.28+')');
    if(dim)r(0,0,w,h,'#24304412');
    r(0,0,1,h,'#16233859');r(w-1,0,1,h,'#16233849');
  }
  return {g,w,h,m,night,white,gold,ink,r,line,poly,wash,random,text,sign,glass,shutter,figure,display,cornice,finish};
}
