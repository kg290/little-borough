// Icons use one 16px grid, both on the stage and in the menus.
const ink='#302f26',white='#fff4d2',gold='#e7be68',orange='#aa6d3d',aqua='#8cc3ab',red='#bc6348',slate='#60736e';
const sprites={
  car:[[ink,'M3 2h10v2h1v2h2v2h-1v6h-3v-1H4v1H1V8H0V6h2V4h1z'],[gold,'M4 3h8v2h1v2h1v5H2V7h1V5h1z'],[ink,'M5 4h6v1h1v2H4V5h1zM6 10h4v2H6z'],[aqua,'M5 5h5v1H5z'],[white,'M3 8h3v2H3zM10 8h3v2h-3z']],
  coffee:[[ink,'M1 5h12v1h2v1h1v5h-2v1h-2v1h2v1h-2v1H2v-1H0v-1h3v-1H2v-1H1z'],[gold,'M2 6h10v1h3v4h-1v1h-3v1H3v-1H2zM1 14h12v1H1z'],[ink,'M12 8h2v3h-2z'],[white,'M2 6h9v6H3v-1H2zM4 1h1v2H4v1H3V2h1zm4-1h1v2H8v2H7V2h1z'],[red,'M4 8h2v1h1V8h2v2H8v1H7v1H6v-1H5v-1H4z']],
  star:[[ink,'M7 0h2v2h1v2h1v1h5v3h-1v1h-1v1h-2v2h1v4h-3v-1H9v-1H7v1H6v1H3v-4h1v-2H2V9H1V8H0V5h5V4h1V2h1Z'],[orange,'M7 3h2v2h1v1h5v1h-2v2h-2v3h1v3h-1v-1H9v-1H7v1H5v1H4v-3h1V9H3V7H1V6h5V5h1Z'],[gold,'M7 3h2v3h4v2h-2v1h-1v3H9v-1H7v1H5V9H4V8H2V6h5Z'],[white,'M7 4h1v3H7v1H4V7h3z']],
  map:[[ink,'M0 3h2V2h2V1h2v1h3v1h2V2h2V1h3v12h-2v1h-2v1H9v-1H6v-1H4v1H2v1H0Z'],[white,'M1 4h2V3h2v9H3v1H1zM11 4h2V3h2v9h-2v1h-2z'],[gold,'M5 3h2v1h3v9H8v-1H5z'],[aqua,'M1 6h2V5h2v2H3v1H1zM10 9h3V8h2v2h-2v1h-3z'],[red,'M6 5h3v1h1v2H9v1H8v2H7V9H6V8H5V6h1z'],[white,'M7 6h1v1H7z']],
  flag:[[ink,'M2 1h12v8H5v6H2Z'],[white,'M3 2h10v6H4v6H3z'],[ink,'M5 2h2v2H5zm4 0h2v2H9zM7 4h2v2H7zm4 0h2v2h-2zM5 6h2v2H5zm4 0h2v2H9z'],[gold,'M2 0h3v2H2zm0 13h3v2H2z']],
  bag:[[ink,'M5 1h6v2h2v2h1v3h1v6h-2v1H3v-1H1V8h1V5h1V3h2z'],[orange,'M4 4h8v2h1v7H3V6h1zM6 2h4v1H6z'],[gold,'M4 5h8v3H4zm1 5h6v2H5z'],[ink,'M4 8h8v1H4z'],[white,'M7 7h2v3H7zM4 5h5v1H4z']],
  camera:[[ink,'M5 2h6v2h4v1h1v8h-1v1H1v-1H0V5h1V4h4z'],[white,'M6 3h4v2h5v2H1V5h5z'],[slate,'M1 7h14v6H1z'],[red,'M2 5h2v2H2z'],[ink,'M6 5h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V7h1V6h1z'],[aqua,'M7 6h2v1h1v1h1v2h-1v1H9v1H7v-1H6v-1H5V8h1V7h1z'],[slate,'M7 8h2v2H7z'],[white,'M6 7h2v2H6z']],
  city:[[ink,'M0 7h3V3h3v2h2V1h6v6h2v8H0z'],[aqua,'M1 8h3V4h1v10H1zm8-6h4v12H9z'],[slate,'M6 6h2v8H6zm7 2h2v6h-2z'],[white,'M10 3h2v2h-2zm0 4h2v2h-2zM2 9h1v2H2z'],[gold,'M10 11h2v2h-2zm-4-3h2v2H6z']],
  music:[[ink,'M5 3h3V2h4V1h3v12h-1v1h-4v-1H9v-3h1V9h2V6H9v1H8v7H7v1H2v-1H1v-3h1v-1h3z'],[aqua,'M6 4h3V3h4V2h1v10h-1v1h-3v-2h1v-1h2V5H9v1H7v7H6v1H2v-2h1v-1h3z'],[white,'M6 4h3v1H6zm3-1h4v1H9z']],
  play:[[ink,'M2 1h3v1h2v1h2v1h2v1h2v1h2v4h-2v1h-2v1H9v1H7v1H5v1H2z'],[white,'M4 3h1v1h2v1h2v1h2v1h2v2h-2v1H9v1H7v1H5v1H4z']],
  sun:[[gold,'M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM12 12h2v2h-2zM2 12h2v2H2zM6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z'],[white,'M6 5h3v1H7v1H6v2H5V6h1z']],
  moon:[[gold,'M6 1h3v1H7v4h1v2h2v1h4v2h-2v2h-2v1H5v-1H3v-2H2V5h1V3h2V2h1z'],[white,'M11 2h1v1h1v1h-1v1h-1V4h-1V3h1z']],
  bolt:[[ink,'M7 0h6l-3 6h4L6 16H4l2-7H2z'],[gold,'M8 1h3L8 7h4l-6 7 2-6H4z']]
};
export function icon(name){
  return '<svg aria-hidden="true" class="sprite" viewBox="0 0 16 16" shape-rendering="crispEdges">'+sprites[name].map(([fill,d])=>'<path fill="'+fill+'" d="'+d+'"/>').join('')+'</svg>';
}

export function paintTitle(canvas){
  const g=canvas.getContext('2d');
  const glyphs={
    L:[48,48,48,48,48,48,63],I:[15,6,6,6,6,6,15],T:[63,12,12,12,12,12,12],
    E:[63,48,48,62,48,48,63],B:[62,51,51,62,51,51,62],O:[30,51,51,51,51,51,30],
    R:[62,51,51,62,60,54,51],U:[51,51,51,51,51,51,30],G:[31,48,48,55,51,51,30],
    H:[51,51,51,63,51,51,51]
  };
  function row(word,left,top,size,colors){
    const tiles=[];
    for(const letter of word){
      const width=letter==='I'?4:6;
      glyphs[letter].forEach((mask,y)=>{
        for(let x=0;x<width;x++)if(mask&(1<<(width-x-1)))tiles.push([left+x*size,top+y*size,y]);
      });
      left+=(width+1)*size;
    }
    for(const [gap,dy,color] of [[5,6,ink],[5,0,ink],[2,5,'#79344a'],[2,2,'#b85938'],[1,0,colors[2]]]){
      g.fillStyle=color;
      for(const [x,y] of tiles)g.fillRect(x-gap,y+dy-gap,size+2*gap,size+2*gap);
    }
    for(const [x,y,i] of tiles){
      g.fillStyle=colors[i<4?0:1];g.fillRect(x,y,size,size);
      if(!tiles.some(([a,b])=>a===x&&b===y-size)){g.fillStyle='#fffde8';g.fillRect(x,y,size,2);}
    }
  }
  row('LITTLE',53,6,4,['#fffbe7','#efe4c0','#d19d70']);
  row('BOROUGH',9,46,5,['#f7db96','#e4b56d','#ba7343']);
  for(const [x,y,r] of [[27,24,10],[230,16,9],[218,29,4],[38,10,3]]){
    for(const [size,c] of [[r+2,ink],[r,gold],[r*.5,white]]){
      g.fillStyle=c;
      for(let i=0;i<size;i++){const w=Math.ceil((size-i)**2/size*.7);g.fillRect(x-w,y-i,w*2,2*i+1);}
    }
  }
}

let starSprite;
export function drawPickups(g,point,state,items,burst,run){
  if(!items.length&&!run&&(!burst||state.t-burst.at>.55))return;
  if(!starSprite){
    starSprite=document.createElement('canvas');starSprite.width=starSprite.height=16;
    const c=starSprite.getContext('2d');
    for(const [color,d] of sprites.star){c.fillStyle=color;c.fill(new Path2D(d));}
  }
  const t=state.reduced?0:state.t;
  for(const item of items){
    const [x,y]=point(item.x,item.y).map(Math.round);
    if(x< -20||x>g.canvas.width+20||y<0||y>g.canvas.height+30)continue;
    const v=y-17+Math.round(Math.sin(t*2+item.x));
    if(Math.hypot(state.player.x-item.x,state.player.y-item.y)<.85)continue;
    g.fillStyle='#47392364';g.fillRect(x-3,y-1,7,1);
    g.drawImage(starSprite,x-5,v,10,10);
    if(!state.reduced&&Math.sin(t*2+item.x)>.89){
      g.fillStyle=white;g.fillRect(x+3,v-1,1,3);g.fillRect(x+2,v,3,1);
    }
  }
  if(run&&!run.done){
    const [x,y]=run.course.points[run.next],last=run.next===run.course.points.length-1;
    const [u,v]=point(x,y).map(Math.round);
    const tint=last?gold:'#95d5bd';
    g.save();g.translate(u,v);
    for(const [w,c] of [[4,'#29362cd9'],[2,tint],[1,white]]){
      g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.ellipse(0,0,22,11,0,0,Math.PI*2);g.stroke();
    }
    for(let i=-1;i<=1;i+=2){
      g.fillStyle=ink;g.fillRect(i*22-2,-16,5,17);g.fillStyle=tint;g.fillRect(i*22-1,-15,3,14);
    }
    g.translate(0,Math.round(Math.sin(t*5)*2)-14);
    g.fillStyle=ink;g.fillRect(-10,-13,20,13);
    g.fillStyle=tint;g.font='bold 10px monospace';g.textAlign='center';g.fillText(last?'END':String(run.next),0,-3);
    for(let i=0;i<5;i++)g.fillRect(i-5,i,10-i*2,1);
    g.restore();
    const [a,b]=point(state.player.x,state.player.y),angle=Math.atan2(v-b,u-a);
    if(Math.hypot(u-a,v-b)>36){
      g.save();g.translate(a,b);g.rotate(angle);g.translate(32,0);
      g.beginPath();g.moveTo(6,0);g.lineTo(-4,-5);g.lineTo(-2,0);g.lineTo(-4,5);g.closePath();
      g.lineWidth=2;g.strokeStyle=ink;g.stroke();g.fillStyle=tint;g.fill();g.restore();
    }
  }
  if(burst&&!state.reduced){
    const age=state.t-burst.at;
    if(age>.55)return;
    const [x,y]=point(burst.x,burst.y,11);
    for(let i=0;i<8;i++){
      const d=(10+age*44)*(1+i%2*.4);
      g.fillStyle=[gold,white,aqua][i%3];
      const r=Math.ceil((.55-age)*5);
      g.fillRect(Math.round(x+Math.cos(i*2.4)*d),Math.round(y+Math.sin(i*2.4)*d-age*16),r,r);
    }
  }
}
