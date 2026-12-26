import {amar,separation} from './baner-guide-places.js';
import {bindSurface} from './baner-navigation.js';

const ink='#322234';
const shortName=p=>p.name.length>24?p.name.slice(0,23)+'…':p.name;
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
function trace(c,points){
  c.beginPath();
  for(const [x,y] of points)c.lineTo(x,y);
}

// Paint the neighbourhood once at map resolution. Pointer movement then
// redraws just the visible crop and the small number of labelled pins.
function baseLayer(map){
  const paper=document.createElement('canvas'),c=paper.getContext('2d');
  paper.width=paper.height=3200;
  c.fillStyle='#f6e8cc';c.fillRect(0,0,paper.width,paper.height);
  c.scale(1.6,1.6);c.translate(1000,1000);
  const local=p=>p.poly.some(([x,y])=>Math.abs(x)<1100&&Math.abs(y)<1100);
  for(const a of map.areas.filter(local)){
    const green=/park|garden|green|grass|wood|pitch|stadium|recreation|sports|scrub/.test(a.kind);
    if(green||a.kind==='water'){
      trace(c,a.poly);c.fillStyle=green?'#b8c98c':'#86cbff';c.fill();
    }
    if(['stream','river'].includes(a.kind)){
      trace(c,a.poly);c.strokeStyle='#86cbff';c.lineWidth=a.kind==='river'?18:3;c.stroke();
    }
  }
  const roads=map.roads.filter(local);
  c.lineJoin=c.lineCap='round';
  for(const outline of [true,false])for(const r of roads){
    if(r.kind==='rail')continue;
    trace(c,r.poly);
    c.strokeStyle=outline?'#d2b997':r.width>=8?'#ffcf79':'#fff7de';
    c.lineWidth=r.width+(outline?2:0);c.stroke();
  }
  for(const p of map.trees){
    if(Math.abs(p.x)>1000||Math.abs(p.y)>1000)continue;
    c.fillStyle='#8bb68b';c.fillRect(p.x-2,p.y-2,4,4);
  }
  for(const b of map.buildings.filter(local)){
    c.save();c.translate(1,2);trace(c,b.poly);c.fillStyle='#cdac90';c.fill();c.restore();
    trace(c,b.poly);c.closePath();
    c.fillStyle=b.height>17?'#d9b28d':'#eed2aa';c.fill();
    c.strokeStyle='#bd9276';c.lineWidth=.85;c.stroke();
  }
  c.setLineDash([6,4]);c.strokeStyle='#bb6184';c.lineWidth=2.5;
  for(const r of roads)if(r.kind==='rail'){trace(c,r.poly);c.stroke();}
  return paper;
}

export function guideMap(node,map,openPlace){
  node.innerHTML='<canvas role="img" aria-label="Map of Baner and Balewadi, north up"></canvas>'+
    '<div class="g-maptools"><button type="button" aria-label="Zoom guide in">+</button><button type="button" aria-label="Zoom guide out">−</button><button type="button" aria-label="Fit guide map">◎</button></div>'+
    '<div class="g-rule"></div><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" class="g-credit">© OpenStreetMap contributors</a>';
  const canvas=node.querySelector('canvas'),ctx=canvas.getContext('2d');
  const strip=node.querySelector('.g-rule');
  let base,state,focus,scale=1,cx,cy,hit=[];
  const screen=([x,y])=>[(x-cx)*scale+canvas.clientWidth/2,(y-cy)*scale+canvas.clientHeight/2];
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||!state)return;
    const ratio=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    const c=ctx;
    c.setTransform(ratio,0,0,ratio,0,0);
    c.fillStyle='#f6e8cc';c.fillRect(0,0,w,h);
    base??=baseLayer(map);
    c.drawImage(base,...screen([-1000,-1000]),2000*scale,2000*scale);
    c.lineJoin=c.lineCap='round';
    const {items,start,legs,featured}=state;
    const selected=focus||featured;
    if(selected?.key){
      const building=map.buildings.find(b=>b.id===selected.key);
      if(building){
        trace(c,building.poly.map(screen));c.closePath();
        c.fillStyle='#ffbc6b';c.fill();c.lineWidth=2;c.strokeStyle='#a05e3a';c.stroke();
      }
    }
    for(const leg of legs){
      if(!leg)continue;
      trace(c,leg.points.map(screen));c.lineWidth=7;c.strokeStyle='#fff9ed';c.stroke();
      c.lineWidth=4;c.strokeStyle='#953433';c.stroke();
      c.setLineDash([2,8]);c.strokeStyle='#ffab74';c.lineWidth=2;c.stroke();c.setLineDash([]);
    }
    hit=[];
    const [u,v]=screen(start);
    const rects=[[w-66,0,w,156],[w-247,h-33,w,h],[0,h-33,110,h]];
    const occupied=(left,top,right,bottom)=>rects.some(([l,t,r,b])=>l<right+2&&r>left-2&&t<bottom+2&&b>top-2);
    const pin=(place,index,primary=false)=>{
      let [x,y]=screen(place.approach);
      if(x<4||x>w-4||y<4||y>h-4)return;
      if(index<0&&!primary){
        if(occupied(x-5,y-5,x+5,y+5)||hit.some(m=>Math.hypot(m.x-x,m.y-y)<16))return;
        c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fillStyle='#8c4441';c.fill();
        c.strokeStyle='#fdf6dc';c.lineWidth=1.5;c.stroke();
        hit.push({x,y,p:place,dot:true});return;
      }
      if(x<16||x>w-16)return;
      // The first few results can be neighbouring doors on a single frontage.
      // Keep their labels distinct and tether a displaced marker to its door.
      const offsets=primary||index<4?[[0,0],[38,0],[-38,0],[0,-15],[0,15],[74,0],[-74,0]]:[[0,0]];
      let flip;
      for(const [dx,dy] of offsets){
        const u=x+dx,v=y+dy;
        if(u<16||u>w-16||v<4||v>h-4)continue;
        const above=v>=32&&!occupied(u-16,v-32,u+16,v+4);
        if(!above&&(v>h-32||occupied(u-16,v-4,u+16,v+32)))continue;
        flip=!above;
        if(dx||dy){
          trace(c,[[x,y],[u,v]]);c.strokeStyle=ink;c.lineWidth=1.5;c.stroke();
          c.fillStyle=ink;c.fillRect(x-2,y-2,4,4);
          x=u;y=v;
        }
        break;
      }
      if(flip===undefined)return;
      hit.push({x,y:y+(flip?15:-15),p:place});
      const glow=primary?'#ffce64':'#fff8e1';
      c.save();c.translate(Math.round(x),Math.round(y));
      if(flip)c.scale(1,-1);
      c.fillStyle='#392a3d44';c.fillRect(-8,-3,17,5);
      trace(c,[[-14,-26],[-11,-26],[-11,-29],[11,-29],[11,-26],[14,-26],[14,-6],[10,-6],[10,-3],[4,-3],[0,2],[-4,-3],[-11,-3],[-11,-6],[-14,-6]]);
      c.closePath();c.fillStyle=glow;c.fill();c.strokeStyle=ink;c.lineWidth=2.3;c.stroke();
      c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold 14px system-ui';
      if(flip)c.scale(1,-1);
      c.fillText(index<0?'•':String(index+1),0,flip?16:-16);
      c.restore();
      rects.push(flip?[x-16,y-4,x+16,y+32]:[x-16,y-32,x+16,y+4]);
    };
    const index=selected?items.indexOf(selected):-1;
    const max=h<260?4:10;
    if(selected)pin(selected,index,true);
    rects.push([u-8,v-8,u+8,v+8]);
    for(let i=0;i<Math.min(items.length,max);i++)if(i!==index)pin(items[i],i);
    function caption(p,text,bold=false){
      const [x,y]=screen(p);
      if(y<11||y>h-24||x<0||x>w)return;
      c.font=(bold?'700':'600')+' 12px system-ui';
      const half=c.measureText(text).width/2+6;
      const middle=clamp(x-half,6,w-2*half-6);
      const sides=[[x+20,y-10],[x-2*half-20,y-10]];
      const places=p===start?[...sides,[middle,y-32],[middle,y+11]]:[[middle,y+11],...sides,[middle,y-55]];
      const slot=places.find(([l,t])=>l>=6&&l+2*half<=w-6&&t>=5&&t+20<=h&&!occupied(l,t,l+2*half,t+20));
      if(!slot)return;
      const [left,top]=slot;
      rects.push([left,top,left+half*2,top+20]);
      c.fillStyle=bold?ink:'#fff9e6ec';c.fillRect(left,top,half*2,20);
      c.fillStyle=bold?'#fff7d6':ink;c.textAlign='center';c.textBaseline='middle';
      c.fillText(text,left+half,top+10);
    }
    if(selected)caption(selected.approach,shortName(selected),true);
    c.beginPath();c.arc(u,v,7,0,Math.PI*2);c.fillStyle='#dc503b';c.fill();c.lineWidth=3;c.strokeStyle='#fff9e4';c.stroke();
    if(state.origin!==selected?.name)caption(start,state.origin,true);
    for(const m of hit)if(m.p!==selected)caption(m.p.approach,shortName(m.p));
    if(!featured&&!focus&&h>250){
      if(state.origin!=='Amar Paradigm')caption([30,-67],'Amar Paradigm');
      caption([48,39],'Baner Road');
      caption([-160,-165],'Baner');
      caption([225,-443],'Balewadi High Street');
      caption([89,235],'Veerbhadra Nagar');
    }
    if(h>260||scale>.9)for(let i=max;i<items.length;i++)if(i!==index)pin(items[i],-1);
    const unit=[500,200,100,50,20,10].find(n=>scale*n<Math.min(w/3,105))||10;
    strip.textContent=unit+' m';strip.style.width=unit*scale+'px';
  }
  function fit(){
    if(!state||!canvas.clientWidth)return;
    const {start,items,legs}=state;
    const small=canvas.clientHeight<260;
    const points=[start,...(legs.length?legs.flatMap(l=>l?.points||[]):items.slice(0,small?4:9).map(p=>p.approach))];
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
    const minSpan=legs.length?110:small?150:365;
    cx=(xmin+xmax)/2;cy=(ymin+ymax)/2;
    scale=clamp(Math.min((canvas.clientWidth-120)/Math.max(minSpan,xmax-xmin),(canvas.clientHeight-90)/Math.max(minSpan,ymax-ymin)),.07,3);
    cx+=20/scale;cy-=6/scale;
    draw();
  }
  const observe=new ResizeObserver(fit);
  const zoom=n=>{scale=clamp(scale*n,.1,4);draw();};
  const buttons=node.querySelectorAll('button');
  buttons[0].onclick=()=>zoom(1.5);buttons[1].onclick=()=>zoom(1/1.5);buttons[2].onclick=fit;
  bindSurface(canvas,{
    zoom:inside=>zoom(inside?1.18:.85),start:()=>[cx,cy],
    pan:([x,y],dx,dy)=>{cx=clamp(x-dx/scale,-750,750);cy=clamp(y-dy/scale,-750,750);draw();},
    tap(x,y){
      const near=hit.map(m=>[separation([m.x,m.y],[x,y]),m]).filter(([d,m])=>d<(m.dot?15:22)).sort((a,b)=>a[0]-b[0])[0];
      if(near)openPlace(near[1].p);
    }
  });
  return {
    show(value){state=value;focus=null;observe.observe(canvas);fit();},
    highlight(p){if(focus!==p){focus=p;draw();}},
    close(){observe.disconnect();state=null;base=null;}
  };
}
