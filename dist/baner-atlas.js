import {distance,metres,clamp,routeLength,travelTime,nearby,searchText} from './baner-world.js';
import {congestion} from './baner-flow.js';
import {radarRotation} from './baner-camera.js';
import {createCabRoutes} from './baner-cabs.js';

function path(c,poly){
  c.beginPath();
  for(const [x,y] of poly)c.lineTo(x,y);
}
function dot(c,x,y,r,color,ring=''){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=color;c.fill();
  if(ring){c.lineWidth=r*.32;c.strokeStyle=ring;c.stroke();}
}
export function atlasFit({left,right,top,bottom},w,h){
  return Math.min(w/(right-left+250),h/(bottom-top+250));
}
function paint(c,map,k,outline,rect,mini=false){
  c.fillStyle=mini?'#d0d7aa':'#254445';c.fillRect(...rect);
  for(const a of map.areas){
    path(c,a.poly);
    if(a.kind==='stream'||a.kind==='river'){
      c.strokeStyle='#5499a4';c.lineWidth=a.kind==='stream'?3:19;c.stroke();
    }else{
      const green=/park|garden|grass|wood|pitch|stadium|recreation|sports|scrub/.test(a.kind);
      c.fillStyle=a.kind==='water'?'#579da9':green?(mini?'#85b37c':'#45725a'):(mini?'#e4d5ae':'#345253');c.fill();
    }
  }
  c.fillStyle=mini?'#b69781':'#54716c';
  for(const b of map.buildings){
    path(c,b.poly);c.fill();
    if(mini){c.closePath();c.strokeStyle='#886e69';c.lineWidth=.9;c.stroke();}
  }
  c.lineJoin='round';
  if(mini)for(const r of map.roads){
    if(r.kind==='rail')continue;
    path(c,r.poly);c.strokeStyle='#897564';c.lineWidth=Math.max(2,r.width*.88)+2.5;c.stroke();
  }
  for(const r of map.roads){
    if(r.kind==='rail')continue;
    path(c,r.poly);
    c.strokeStyle=mini?(r.width>=7?'#ffca64':'#fff7d9'):
      r.kind==='trunk'?'#ffbb72':r.width>=7?'#f6dda7':r.access==='private'?'#638280':'#95aba0';
    c.lineWidth=Math.max(1/k,r.width*.88);c.stroke();
  }
  c.setLineDash([9,6]);c.strokeStyle=mini?'#a8426d':'#c0acd1';c.lineWidth=3;
  for(const r of map.roads)if(r.kind==='rail'){path(c,r.poly);c.stroke();}
  c.setLineDash([]);
  path(c,outline);c.closePath();
  c.rect(...rect);c.fillStyle='#0b2228ab';c.fill('evenodd');
  path(c,outline);c.closePath();
  c.lineWidth=3/k;c.strokeStyle='#dac798';c.stroke();
}

export function createAtlas(map,s,places,paths,travel,close,grid,rail={pins:[]}){
  let cabRoute;
  function cab(from,to){
    cabRoute??=createCabRoutes(map,paths);
    return cabRoute(from,to);
  }
  const stations=rail.pins;
  const corridors=map.roads.filter(r=>r.width>=7&&r.kind!=='rail'&&r.access!=='private');
  let conditions=false;
  const surveyed=new Map();
  for(const pin of places){
    if(pin.key&&pin.approach&&!surveyed.has(pin.key))surveyed.set(pin.key,pin);
  }
  const {left,right,top,bottom,outline}=paths.region;
  const midX=(left+right)/2,midY=(top+bottom)/2;
  const rect=[left-200,top-200,right-left+400,bottom-top+400];
  const base=document.createElement('canvas');
  const k=2048/Math.max(rect[2],rect[3]);
  base.width=Math.ceil(rect[2]*k);base.height=Math.ceil(rect[3]*k);
  const b=base.getContext('2d');
  b.scale(base.width/rect[2],base.height/rect[3]);b.translate(-rect[0],-rect[1]);
  paint(b,map,k,outline,rect);
  // Cache just the streets around the player at compass resolution.
  // The extra margin covers corner-to-corner rotation and short trips.
  const patch=document.createElement('canvas'),size=512;
  patch.width=patch.height=size;
  let px=Infinity,py=Infinity;
  function drawPatch(c,x,y){
    if(Math.abs(px-x)>50||Math.abs(py-y)>50){
      px=Math.round(x);py=Math.round(y);
      const l=px-size/2,t=py-size/2,ctx=patch.getContext('2d');
      ctx.setTransform(1,0,0,1,-l,-t);
      const area=nearby(grid,{left:l-24,top:t-24,right:l+size+24,bottom:t+size+24});
      paint(ctx,area,1,outline,rect,true);
    }
    c.drawImage(patch,px-size/2,py-size/2);
  }
  function draw(c,scale,cx,cy,small,selected=null,route=[],pins=s.stops){
    const {width:w,height:h}=c.canvas;
    const {x,y,fx,fy}=s.player;
    c.fillStyle='#122f33';c.fillRect(0,0,w,h);
    c.save();c.translate(w/2,h/2);
    if(small)c.rotate(s.overview?Math.PI/4:radarRotation);
    c.scale(scale,scale);c.translate(-cx,-cy);
    // Reuse the street index when zoomed in. The cached district bitmap
    // has less than one pixel per metre and blurs neighbouring entrances.
    const ratio=small?1:w/c.canvas.clientWidth;
    const detail=!small&&scale/ratio>1;
    if(detail){
      const dx=w/(2*scale)+18,dy=h/(2*scale)+18;
      const block=nearby(grid,{left:cx-dx,right:cx+dx,top:cy-dy,bottom:cy+dy});
      paint(c,block,scale,outline,rect);
      for(const b of block.buildings){
        const chosen=b.id===selected?.key;
        if(!chosen&&!surveyed.has(b.id))continue;
        path(c,b.poly);c.closePath();
        c.fillStyle=chosen?'#b6744b':'#437575';c.fill();
        c.strokeStyle=chosen?'#ffdb96':'#88aba0';c.lineWidth=(chosen?2:1)*ratio/scale;c.stroke();
      }
      const labels=[];
      c.font='bold '+12*ratio/scale+'px Segoe UI, sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=3.5*ratio/scale;c.strokeStyle='#143031';
      // Give the selected building priority when labels share a block.
      for(const b of block.buildings.sort((a,b)=>Number(b.id===selected?.key)-Number(a.id===selected?.key))){
        const pin=surveyed.get(b.id);
        if(!pin)continue;
        const name=(b.id===selected?.key?selected.name:b.name)||pin.name;
        const half=c.measureText(name).width/2+4*ratio/scale;
        const {x,y}=b;
        if(Math.abs(x-cx)+half>w/(2*scale)||Math.abs(y-cy)+9*ratio/scale>h/(2*scale))continue;
        if(labels.some(([u,v,r])=>Math.abs(u-x)<half+r&&Math.abs(v-y)<18*ratio/scale))continue;
        if(selected&&Math.abs(y-selected.approach[1])*scale<19*ratio&&Math.abs(x-selected.approach[0])<half)continue;
        labels.push([x,y,half]);c.fillStyle=b.id===selected?.key?'#fff3c1':'#e5f2e9';
        c.strokeText(name,x,y);c.fillText(name,x,y);
      }
    }else if(small)drawPatch(c,cx,cy);
    else c.drawImage(base,...rect);
    if(!small&&conditions){
      const peak=congestion(s.time);
      c.save();c.globalAlpha=.87;c.lineCap='round';
      for(const road of corridors){
        const load=peak*(road.kind==='trunk'||road.width>=12?1:road.width>=9?.74:.51);
        path(c,road.poly);c.strokeStyle=load>.78?'#ed6057':load>.37?'#ffad43':'#4fcaa0';
        c.lineWidth=Math.max(3*ratio/scale,road.width*.39);c.stroke();
      }
      if(scale/ratio>.23)for(const {a,b} of s.diversions||[]){
        path(c,[a,b]);c.strokeStyle='#ff7d4e';c.lineWidth=Math.max(4*ratio/scale,2);c.stroke();
        const k=ratio/scale,x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;
        c.beginPath();c.moveTo(x,y-9*k);c.lineTo(x-8*k,y+6*k);c.lineTo(x+8*k,y+6*k);
        c.closePath();c.fillStyle='#ffc262';c.fill();c.strokeStyle='#583831';c.lineWidth=1.4*k;c.stroke();
        c.fillStyle='#583831';c.fillRect(x-k,y-4*k,2*k,5*k);c.fillRect(x-k,y+2*k,2*k,2*k);
      }
      c.restore();
    }
    if(!small){
      for(const spot of s.savedPlaces||[])dot(c,...spot.approach,5*ratio/scale,'#ff8c6f','#fff6cc');
      for(const peer of s.peers||[])if(!peer.room)dot(c,peer.x,peer.y,5*ratio/scale,'#7de7d3','#fff6cc');
    }
    if(!small&&!detail){
      const pixel=ratio/scale,labels=[];
      c.textAlign='center';c.lineWidth=3*pixel;c.strokeStyle='#143031e0';c.fillStyle='#d6e7dc';
      for(const {x:u,y:v,name,kind} of grid.labels){
        const suburb=kind==='suburb';
        if(!suburb&&kind!=='place'&&scale/ratio<.1)continue;
        const label=suburb?name.toUpperCase():name;
        c.font='bold '+(suburb?12:11)*pixel+'px Segoe UI, sans-serif';
        const half=c.measureText(label).width/2+5*pixel;
        if(Math.abs(u-cx)+half>w/(2*scale)||Math.abs(v-cy)+22*pixel>h/(2*scale))continue;
        if(u-cx+half+60*pixel>w/(2*scale)&&v-cy-170*pixel< -h/(2*scale))continue;
        if(pins.some(({approach:[a,b]})=>Math.abs(a-u)<half+3*pixel&&Math.abs(b-v+4*pixel)<11*pixel))continue;
        if(labels.some(([a,b,r])=>Math.abs(u-a)<half+r&&Math.abs(v-b)<17*pixel))continue;
        labels.push([u,v,half]);c.strokeText(label,u,v);c.fillText(label,u,v);
      }
    }
    if(pins===stations){
      c.lineJoin='round';
      path(c,rail.poly);
      c.lineWidth=6*ratio/scale;c.strokeStyle='#3c222d';c.stroke();
      c.lineWidth=3*ratio/scale;c.strokeStyle='#ff74a6';c.stroke();
    }
    if(route.length){
      path(c,[[x,y],...route]);c.lineCap=c.lineJoin='round';
      c.lineWidth=(small?12:8)/scale;c.strokeStyle='#19383a';c.stroke();
      c.lineWidth=(small?7:5)/scale;c.strokeStyle=small?'#40ecda':'#ffc468';c.stroke();
    }
    for(const stop of pins){
      const [u,v]=stop.approach;
      if(pins===stations){
        dot(c,u,v,6*ratio/scale,'#fbf0cd','#bd2463');continue;
      }
      const stamps=pins===s.stops?s.visits:s.tasted;
      dot(c,u,v,(small?8:5)/scale,stamps.includes(stop.id)?'#60d9c2':'#ffba48','#312a3b');
    }
    if(small)for(const station of stations)dot(c,...station.approach,10/scale,'#e63980','#ffe6d0');
    if(selected)dot(c,...selected.approach,10/scale,'#ec6f40','#fff6db');
    dot(c,x,y,(small?17:8)/scale,'#fff6dc','#173844');
    c.translate(x,y);c.rotate(Math.atan2(fy,fx));c.scale(1/scale,1/scale);
    const l=small?28:13;
    path(c,[[l,0],[-l*.45,-l*.5],[-l*.23,0],[-l*.45,l*.5]]);
    if(small){c.closePath();c.strokeStyle='#322435';c.lineJoin='round';c.lineWidth=6;c.stroke();}
    c.fillStyle=small?'#f45a39':'#d65b33';c.fill();
    c.restore();
  }
  const radar=document.querySelector('#radar canvas').getContext('2d');
  const north=radar.canvas.nextElementSibling;
  let radarKey;
  function mini(){
    const angle=s.overview?Math.PI/4:radarRotation;
    // During a trip the route mutates in place, even when the player pauses.
    const {x,y,fx,fy}=s.player;
    const key=s.route.length?null:[angle,x,y,fx,fy,s.visits.length].join('/');
    if(key&&key===radarKey)return;
    radarKey=key;
    const dx=Math.sin(angle)/radar.canvas.width,dy=-Math.cos(angle)/radar.canvas.height;
    const radius=1/Math.max(Math.abs(dx)/42,Math.abs(dy)/37);
    north.style.left=(50+dx*radius)+'%';
    north.style.top=(50+dy*radius)+'%';
    draw(radar,1.14,x,y,true,null,s.route);
  }
  // Build search fields on first use. Preserve directory order inside each
  // rank without sorting every match on every keystroke.
  const fields=new WeakMap();
  function matches(source,q){
    const ranks=[[],[],[],[]];
    for(const p of source){
      let words=fields.get(p);
      if(!words){
        words=[p.name,p.subtitle,p.address,p.stall&&p.kind,p.station&&'Metro '+p.station.name,p.station&&p.station.name+' Metro',
          p.station&&'Metro '+p.station.short,...(p.menu||[]).map(([dish])=>dish)].filter(Boolean).map(searchText);
        fields.set(p,words);
      }
      if(!words.some(text=>text.includes(q)))continue;
      const rank=q==='metro'&&p.station?0:words[0]===q?1:words[0].startsWith(q)?2:3;
      if(ranks[rank].length<60)ranks[rank].push(p);
    }
    return ranks.flat().slice(0,60);
  }
  function open(body,initial,options={}){
    conditions=!!options.traffic;
    body.innerHTML='<div class="map-view"><canvas id="paper" aria-label="Baner street map, north up. Tap a street to set a destination."></canvas>'+
      '<div class="controls"><button aria-label="Zoom map in">+</button><button aria-label="Zoom map out">−</button><button aria-label="Centre on me">◎</button></div>'+
      '<a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"></a><span id="scale"></span></div>'+
      '<section id="sidebar"><div class="search-row"><input id="search" type="search" aria-label="Search Baner" placeholder="Search '+places.length+' places"><button id="metro-filter" aria-pressed="false">Metro</button><button id="restaurants" aria-pressed="false">Restaurants</button></div><div id="results"></div>'+
      '<div id="destination"><h3></h3><small></small><div class="row"><button id="navigate">Route</button><button id="taxi" class="gold">Take taxi</button></div><button id="rail-ticket" hidden>Take metro</button></div></section>';
    body.querySelector('.credit').textContent=map.source;
    const canvas=body.querySelector('#paper'),c=canvas.getContext('2d');
    const info=body.querySelector('#destination'),search=body.querySelector('input'),results=body.querySelector('#results');
    const origin=[s.player.x,s.player.y];
    const navigate=info.querySelector('#navigate'),taxi=info.querySelector('#taxi');
    const heart=document.createElement('button');
    heart.id='save-place';heart.title='Save selected place';heart.setAttribute('aria-label','Save selected place');
    const mapControls=body.querySelector('.controls');
    const traffic=document.createElement('button');traffic.id='map-traffic';
    const legend=document.createElement('span');legend.className='traffic-key';
    legend.textContent='Traffic estimate · Free / Slow / Jam';
    const legendItems=['Free','Slow','Jam'];
    legend.replaceChildren(...legendItems.map(label=>{const node=document.createElement('b');node.textContent=label;return node;}));
    legend.title='Typical traffic for this time of day';
    body.querySelector('.map-view').append(legend);
    function conditionsLabel(){
      traffic.textContent='Traffic';traffic.setAttribute('aria-pressed',String(conditions));
      legend.hidden=!conditions;
    }
    conditionsLabel();mapControls.append(traffic,heart);
    traffic.onclick=()=>{conditions=!conditions;conditionsLabel();refresh();};
    function star(){
      const saved=s.savedPlaces?.some(p=>distance(p.approach,selected.approach)<1);
      heart.textContent=saved?'★':'☆';heart.setAttribute('aria-pressed',String(!!saved));
      heart.setAttribute('aria-label',saved?'Remove saved place':'Save selected place');
    }
    heart.onclick=()=>{if(selected&&options.favorite){options.favorite(selected);star();refresh();}};
    heart.hidden=!options.favorite;
    const occupants=initial?.key?places.filter(p=>p.key===initial.key&&p.approach):[];
    const filter=body.querySelector('#restaurants'),metro=body.querySelector('#metro-filter');
    const ticket=info.querySelector('#rail-ticket');
    metro.hidden=!stations.length;
    const isMetro=()=>metro.getAttribute('aria-pressed')==='true';
    if(initial?.station)metro.setAttribute('aria-pressed','true');
    const restaurants=places.filter(p=>p.menu||p.stall).sort((a,b)=>distance(a.approach,origin)-distance(b.approach,origin));
    const pins=()=>isMetro()?stations:filter.getAttribute('aria-pressed')==='true'?restaurants:s.stops;
    const directory=occupants.length>1;
    if(directory)search.placeholder='Search all of Baner';
    let selected=null,preview=[],mag=1,cx=midX,cy=midY,scale=1,drag=null;
    const fit=()=>atlasFit(paths.region,canvas.clientWidth,canvas.clientHeight);
    const spanZoom=span=>Math.max(1,Math.min(canvas.clientWidth,canvas.clientHeight)/(fit()*span));
    function refresh(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const ratio=Math.min(2,devicePixelRatio||1);
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if(canvas.width!==width)canvas.width=width;
      if(canvas.height!==height)canvas.height=height;
      scale=fit()*mag;
      draw(c,scale*ratio,cx,cy,false,selected,preview,pins());
      const unit=[1000,500,200,100,50,25,10,5].find(n=>scale*n<=Math.min(100,w*.24))||5;
      const bar=body.querySelector('#scale');
      bar.textContent=unit===1000?'1 km':unit+' m';bar.style.width=scale*unit+'px';
    }
    function select(item,focus){
      const approach=item.approach||paths.nearest(...item.pos);
      if(!approach)return;
      selected={...item,approach};
      star();
      const direct=paths.route(origin,approach);
      const here=distance(approach,origin)<1;
      const riding=s.taxi&&distance(approach,s.destination.approach)<1;
      const plan=here||riding?null:cab(origin,approach);
      const gate=item.station||stations.find(p=>p.station.id===item.key)?.station;
      ticket.hidden=!gate;
      ticket.onclick=gate?()=>rail.plan(gate):null;
      if(gate)ticket.textContent=gate===rail.nearest(...origin)?'Metro destinations':'Take metro to '+gate.short;
      const main=riding?s.route:plan?[...plan.pickup,...plan.drive,...plan.dropoff]:direct;
      preview=isMetro()?[]:main;
      const length=routeLength(origin,direct);
      info.querySelector('h3').textContent=item.name+(item.stall?(item.stall.open>.65?' · Open':' · Closed'):'');
      const mode=s.drive?'Drive':{walk:'Walk',bike:'Cycle',auto:'Auto'}[s.mode];
      const detail=riding?metres(routeLength(origin,s.route))+' remaining':here?'You are here':
        plan?metres(routeLength(origin,main))+' · Pickup '+(plan.pickup.length?'in '+travelTime('walk',routeLength(origin,plan.pickup)):'now'):'No taxi route here';
      const caption=text=>info.querySelector('small').textContent=[item.address,item.subtitle,item.menu?.map(([dish])=>dish).join(' / '),text].filter(Boolean).join(' · ');
      caption(detail);
      navigate.disabled=here||(s.drive?!plan:!direct.length);
      navigate.hidden=!!options.cab;
      // The city is paused while the map is open. This is still the path
      // from the player's feet when they confirm the selected destination.
      navigate.onclick=()=>travel(selected,null,direct);
      navigate.textContent=s.drive?'Start GPS':length&&!here?'Route · '+travelTime(s.mode,length):'Route';
      navigate.title=mode+' · '+metres(length);
      taxi.disabled=!plan&&!riding;
      taxi.textContent=riding?'Resume taxi':options.cab?'Book cab':'Take taxi';
      navigate.onpointerenter=navigate.onfocus=()=>{
        if(navigate.disabled)return;
        preview=s.drive?main:direct;caption(navigate.title);refresh();
      };
      navigate.onpointerleave=navigate.onblur=()=>{preview=isMetro()?[]:main;caption(detail);refresh();};
      taxi.onclick=riding?close:()=>travel(selected,plan);
      if(focus){
        [cx,cy]=approach;
        const local=surveyed.has(item.key)&&distance(origin,approach)<95;
        if(local||item.menu||item.stall){
          const span=distance(origin,approach);
          if(span<800){cx=(cx+origin[0])/2;cy=(cy+origin[1])/2;}
          mag=spanZoom(span<800?Math.max(105,span*1.33):1050);
        }else mag=spanZoom(1400);
      }
      for(const button of results.children)button.classList.toggle('chosen',button.dataset.id===String(item.id));
      refresh();
    }
    function listing(){
      results.replaceChildren();
      const q=searchText(search.value);
      const eating=filter.getAttribute('aria-pressed')==='true';
      const source=isMetro()?stations:eating?restaurants:places;
      const options=q?matches(source,q):
        isMetro()?stations:eating?restaurants:directory?occupants:s.stops;
      if(!options.length)results.textContent='No match. Tap a street on the map.';
      for(const p of options){
        const el=document.createElement('button');el.dataset.id=p.id;
        el.classList.toggle('chosen',selected?.id===p.id);
        const tried=p.stall?s.regulars?.[p.id]:p.menu&&s.tasted.includes(p.id);
        el.append((tried?'✓ ':'')+p.name);
        const sub=document.createElement('span');sub.textContent=metres(distance(p.approach||p.pos,origin));el.append(sub);
        el.onclick=()=>select(p,true);results.append(el);
      }
    }
    search.oninput=listing;search.onkeydown=e=>{if(e.key==='Enter')results.querySelector('button')?.click();};
    filter.onclick=()=>{
      metro.setAttribute('aria-pressed','false');
      const eating=filter.getAttribute('aria-pressed')!=='true';
      filter.setAttribute('aria-pressed',String(eating));
      search.value='';search.placeholder=eating?'Place or dish':'Search all of Baner';
      listing();results.scrollTop=0;results.querySelector('button')?.click();
    };
    metro.onclick=()=>{
      const show=!isMetro();
      metro.setAttribute('aria-pressed',String(show));
      filter.setAttribute('aria-pressed','false');
      search.value='';search.placeholder=show?'Find a station':'Search all of Baner';
      listing();results.scrollTop=0;
      mag=1;cx=midX;cy=midY;
      select(show?stations[rail.nearest(...origin).index]:directory?occupants[0]:s.stops[0]);
      results.querySelector('.chosen')?.scrollIntoView({block:'nearest'});
    };
    const zoom=factor=>{mag=clamp(mag*factor,1,spanZoom(95));if(mag===1){cx=midX;cy=midY;}refresh();};
    const buttons=body.querySelectorAll('.controls button');
    buttons[0].onclick=()=>zoom(1.6);buttons[1].onclick=()=>zoom(1/1.6);
    buttons[2].onclick=()=>{[cx,cy]=origin;mag=spanZoom(700);refresh();};
    canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.4:1/1.4);};
    canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,cx,cy];};
    canvas.onpointermove=e=>{
      if(!drag)return;
      cx=clamp(drag[2]-(e.clientX-drag[0])/scale,left,right);
      cy=clamp(drag[3]-(e.clientY-drag[1])/scale,top,bottom);refresh();
    };
    canvas.onpointerup=e=>{
      const last=drag;drag=null;
      if(!last||Math.hypot(e.clientX-last[0],e.clientY-last[1])>6)return;
      const r=canvas.getBoundingClientRect();
      const pos=[cx+(e.clientX-r.left-r.width/2)/scale,cy+(e.clientY-r.top-r.height/2)/scale];
      const nearest=pins().reduce((a,b)=>distance(a.approach,pos)<distance(b.approach,pos)?a:b);
      if(distance(pos,nearest.approach)*scale<16)select(nearest);
      else if(paths.region.contains(...pos))select({name:'Dropped pin',subtitle:'Baner',pos,approach:paths.canWalk(...pos)?pos:paths.nearest(...pos)});
    };
    canvas.onpointercancel=()=>drag=null;
    listing();select(initial||s.destination||s.stops[0],!!initial);
    if(directory)results.querySelector('.chosen')?.scrollIntoView({block:'nearest'});
    const observer=new ResizeObserver(refresh);observer.observe(canvas);
    document.querySelector('#sheet').addEventListener('close',()=>observer.disconnect(),{once:true});
  }
  return {mini,open,cab};
}
