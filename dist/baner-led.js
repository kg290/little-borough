// A 104 × 60 LED surface sits inside the original frame. The local artwork
// shows through between spots, including the steel mounting and sign lamps.
export function ledPanel(c,s,x,y,w,h,chai=false,offset=0){
  if(s.night<.34)return;
  const t=s.reduced?0:s.t;
  const time=(t+offset)%15;
  const slide=s.reduced?1:Math.min(1,Math.max(0,(10-time)*2.5),(.5+time)*2.5);
  if(!slide)return;
  c.save();
  c.translate(x,y);c.scale(w/104,h/60);
  c.globalAlpha*=Math.min(1,(s.night-.34)*3.6);
  c.beginPath();c.rect(0,0,Math.round(104*slide),60);c.clip();
  const bar=(a,b,width,height,ink)=>{c.fillStyle=ink;c.fillRect(a,b,width,height);};
  const type=(label,x,y,size,width,ink)=>{
    c.font='900 '+size+'px "Nirmala UI", sans-serif';
    c.textAlign='center';c.fillStyle=ink;c.fillText(label,x,y,width);
  };
  if(chai){
    bar(0,0,104,60,'#4e143f');bar(0,0,104,40,'#892951');
    bar(0,0,104,3,'#ff9860');bar(0,56,104,4,'#ffbb59');
    for(let i=-2;i<9;i++)bar(15*i+Math.round(t*3)%15,4,6,35,'#c447572e');
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      const rise=(i+Math.floor(t*5))%10;
      bar(16+5*j+Math.round(Math.sin(j+t*3+rise*.7)),18-rise,2,1,rise<6?'#fff5ca':'#ffb991');
    }
    bar(10,19,24,4,'#ffefb5');bar(13,23,18,14,'#ffbf69');
    bar(31,23,6,3,'#ffe8af');bar(35,23,3,10,'#ffbf69');bar(30,31,6,3,'#ffbf69');
    bar(16,36,12,3,'#ffecd2');bar(9,39,26,2,'#ffc672');
    bar(14,20,16,2,'#72252a');bar(15,24,2,10,'#fff6b8');
    type('कटिंग चहा',69,20,12,54,'#fff59e');
    type('CHAI',68,37,19,55,'#fff6d3');
    type('HOT   •   FRESH   •   PUNE',52,51,7,94,'#ffe7a8');
  }else{
    bar(0,0,104,60,'#192044');bar(0,18,104,20,'#3e367f');
    bar(0,31,104,13,'#bc3d8c');
    bar(65,7,18,24,'#ffd984');bar(62,10,24,17,'#ffd984');
    bar(65,20,20,2,'#ff8b8b');
    for(let i=0;i<17;i++){
      const y=25+(i*11%13);
      bar(i*7,y,8,60-y,'#162142');
      for(let j=y+2;j<43;j+=4)bar(i*7+2,j,3,1,(i+j)%4?'#7c84de':'#ffc576');
    }
    bar(0,46,104,1,'#80ebfb');
    for(let i=0;i<3;i++){
      const x=153-Math.round(t*19)%156-i*18;
      bar(x,38,17,7,'#fd5986');bar(x,38,17,1,'#f8eefe');
      for(let j=1;j<15;j+=4)bar(x+j,40,3,2,'#ffe7ab');
      if(i===0)bar(x,42,2,2,'#fff8d6');
    }
    type('PUNE',30,20,17,50,'#fff1d7');
    type('AFTER  HOURS',43,56,8,78,'#8feafa');
    for(let i=0;i<6;i++)bar(81+i*3,55,2,-(2+Math.round(2*Math.sin(i*1.4+t*4.1)+2)),'#fe93be');
  }
  for(let y=1;y<60;y+=3)bar(0,y,104,1,'#16112c36');
  c.restore();
}
