import {distance,metres,clamp,routeLength,travelTime,nearby,searchText} from './baner-world.js';
import {congestion} from './baner-flow.js';
import {radarRotation} from './baner-camera.js';
import {createCabRoutes} from './baner-cabs.js';
import {areaSearch,mapsListing} from './baner-maps-links.js';
import {bindSurface,bindTabKeys,samePin} from './baner-navigation.js';
import {drawTools} from './baner-hud.js';
import {icon} from './play-art.js';

export function routePreview(origin,direct,plan,mode){
  const car=mode==='cab'||mode==='drive';
  const points=!car?direct:!plan?[]:mode==='cab'
    ?[...plan.pickup,...plan.drive,...plan.dropoff]:plan.drive.slice();
  const length=routeLength(origin,points);
  const walk=mode==='drive'&&points.length?routeLength(points.at(-1),plan.dropoff):0;
  return {points,length,eta:walk>5?'Walk '+metres(walk):car?'':travelTime(mode,length)};
}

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
// Include every bend. Keep the two ends clear of the zoom tools and credits.
export function routeFrame(points,w,h){
  let [left,top]=points[0],right=left,bottom=top;
  for(const [x,y] of points){
    left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
  }
  const above=Math.min(84,h*.31),below=Math.min(68,h*.25);
  const scale=Math.min((w-60)/Math.max(105,right-left),(h-above-below)/Math.max(85,bottom-top));
  return {cx:(left+right)/2,cy:(top+bottom)/2+(below-above)/(2*scale),scale};
}

// The player and the destination need a clear margin even when an entire
// street fits under one finger. Use this list for painting AND hit testing.
export function mapMarkers(items,origin,scale,cx,cy,w,h,footer=44){
  const markers=[],gap=16/scale,margin=22/scale;
  for(const p of items){
    if(!p.approach)continue;
    const [x,y]=p.approach;
    const u=(x-cx)*scale+w/2,v=(y-cy)*scale+h/2;
    if(u<8||u>w-8||v<8||v>h-footer)continue;
    if(v<61&&(u<84||u>w-210))continue;
    if(distance(p.approach,origin)<margin)continue;
    if(markers.some(m=>Math.abs(m.approach[0]-x)<gap&&Math.abs(m.approach[1]-y)<gap))continue;
    markers.push(p);
  }
  return markers;
}
function paint(c,map,k,outline,rect,mini=false){
  c.fillStyle='#f7ebcf';c.fillRect(...rect);
  for(const a of map.areas){
    path(c,a.poly);
    if(a.kind==='stream'||a.kind==='river'){
      c.strokeStyle='#5aa9e3';c.lineWidth=a.kind==='stream'?3:19;c.stroke();
    }else{
      const green=/park|garden|grass|wood|pitch|stadium|recreation|sports|scrub/.test(a.kind);
      c.fillStyle=a.kind==='water'?'#94d7ff':green?'#b6cc91':'#fff2dc';c.fill();
    }
  }
  c.fillStyle='#ddbc95';
  for(const b of map.buildings){
    path(c,b.poly);c.fill();
    if(mini){c.closePath();c.strokeStyle='#a37a64';c.lineWidth=.9;c.stroke();}
  }
  c.lineJoin='round';
  if(mini||k>1)for(const r of map.roads){
    if(r.kind==='rail')continue;
    path(c,r.poly);c.strokeStyle=mini?'#ac7e5e':'#e0bf94';
    c.lineWidth=mini?Math.max(2,r.width*.88)+2.5:Math.max(1/k,r.width*.88)+2/k;c.stroke();
  }
  for(const r of map.roads){
    if(r.kind==='rail')continue;
    path(c,r.poly);
    c.strokeStyle=mini?(r.width>=7?'#ffce79':'#fff7d9'):
      r.kind==='trunk'?'#d28542':r.width>=7?'#ffe099':r.access==='private'?'#e2c7ab':'#fffdf6';
    c.lineWidth=Math.max(1/k,r.width*.88);c.stroke();
  }
  c.setLineDash([9,6]);c.strokeStyle=mini?'#a8426d':'#ba6d76';c.lineWidth=3;
  for(const r of map.roads)if(r.kind==='rail'){path(c,r.poly);c.stroke();}
  c.setLineDash([]);
  path(c,outline);c.closePath();
  c.rect(...rect);c.fillStyle='#52304590';c.fill('evenodd');
  path(c,outline);c.closePath();
  c.lineWidth=3/k;c.strokeStyle='#a37a64';c.stroke();
}

export function createAtlas(map,s,places,paths,travel,close,grid,rail={pins:[]}){
  let cabRoute;
  function cab(from,to,driver,roadPin){
    cabRoute??=createCabRoutes(map,paths,s.traffic?.diversion);
    return cabRoute(from,to,driver,roadPin);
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
  function draw(c,scale,cx,cy,small,selected=null,route=[],pins=s.stops,footer=44){
    const {width:w,height:h}=c.canvas;
    const {x,y,fx,fy}=s.player;
    c.fillStyle='#f7ebcf';c.fillRect(0,0,w,h);
    c.save();c.translate(w/2,h/2);
    if(small)c.rotate(s.overview?Math.PI/4:radarRotation);
    c.scale(scale,scale);c.translate(-cx,-cy);
    // Reuse the street index when zoomed in. The cached district bitmap
    // has less than one pixel per metre and blurs neighbouring entrances.
    const ratio=small?1:w/c.canvas.clientWidth;
    const detail=!small&&scale/ratio>.48;
    const pixel=ratio/scale;
    // Use the same clearances in the local and district views. Leave space
    // for dots, the player arrow, the tall destination pin and travel lines.
    const labels=small?null:pins.map(({approach:[a,b]})=>[a,b,7*pixel,7*pixel]);
    if(!small){
      labels.push([x,y,14*pixel,14*pixel]);
      if(selected)labels.push([selected.approach[0],selected.approach[1]-13*pixel,12*pixel,15*pixel]);
      for(const peer of s.peers||[])if(!peer.room)labels.push([peer.x,peer.y,7*pixel,7*pixel]);
      const reserveLine=points=>{
        for(let i=1;i<points.length;i++){
          const [a,b]=points[i-1],[u,v]=points[i];
          labels.push([(a+u)/2,(b+v)/2,Math.abs(a-u)/2+4*pixel,Math.abs(b-v)/2+4*pixel]);
        }
      };
      if(pins===stations)reserveLine(rail.poly);
      if(route.length)reserveLine([[x,y],...route]);
    }
    function label(name,u,v){
      const half=c.measureText(name).width/2+4*pixel;
      if(Math.abs(u-cx)+half>w/(2*scale))return;
      for(const offset of [0,-17,17]){
        const ty=v+offset*pixel,screenY=(ty-cy)/pixel+h/(2*ratio);
        if(screenY<64||screenY>h/ratio-footer)continue;
        if(labels.some(([x,y,r,t])=>Math.abs(x-u)<half+r&&Math.abs(y-ty)<t+9*pixel))continue;
        labels.push([u,ty,half,9*pixel]);
        c.strokeText(name,u,ty);c.fillText(name,u,ty);
        return;
      }
    }
    if(detail){
      const dx=w/(2*scale)+18,dy=h/(2*scale)+18;
      const block=nearby(grid,{left:cx-dx,right:cx+dx,top:cy-dy,bottom:cy+dy});
      paint(c,block,scale,outline,rect);
      for(const b of block.buildings){
        const chosen=b.id===selected?.key;
        if(!chosen&&!surveyed.has(b.id))continue;
        path(c,b.poly);c.closePath();
        c.fillStyle=chosen?'#ffb580':'#efbc85';c.fill();
        c.strokeStyle=chosen?'#af4831':'#a37a64';c.lineWidth=(chosen?2:1)*ratio/scale;c.stroke();
      }
      c.font='bold '+12*ratio/scale+'px Segoe UI, sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.lineWidth=3.5*ratio/scale;c.strokeStyle='#fffdfa';
      // Give the selected building priority when labels share a block.
      for(const b of block.buildings.sort((a,b)=>Number(b.id===selected?.key)-Number(a.id===selected?.key))){
        const pin=surveyed.get(b.id);
        if(!pin)continue;
        const name=(b.id===selected?.key?selected.name:b.name)||pin.name;
        c.fillStyle=b.id===selected?.key?'#702900':'#352337';
        label(name,b.x,b.y);
      }
    }else if(small)drawPatch(c,cx,cy);
    else c.drawImage(base,...rect);
    if(!small&&conditions){
      const peak=congestion(s.time,s.trafficDensity);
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
      for(const peer of s.peers||[])if(!peer.room)dot(c,peer.x,peer.y,5*ratio/scale,'#883247','#fff6cc');
    }
    if(!small&&!detail){
      c.textAlign='center';c.textBaseline='middle';c.lineWidth=3*pixel;c.strokeStyle='#fffbf4f5';c.fillStyle='#352337';
      for(const {x:u,y:v,name,kind} of grid.labels){
        const suburb=kind==='suburb';
        if(!suburb&&kind!=='place'&&scale/ratio<.1)continue;
        if(Math.abs(v-cy)>h/(2*scale)||Math.abs(u-cx)>w/(2*scale))continue;
        c.font='bold '+(suburb?12:11)*pixel+'px Segoe UI, sans-serif';
        label(suburb?name.toUpperCase():name,u,v);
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
      c.lineWidth=(small?12:8)*ratio/scale;c.strokeStyle=small?'#352337':'#fffdf7';c.stroke();
      c.lineWidth=(small?7:4)*ratio/scale;c.strokeStyle=small?'#ffbd57':'#a43436';c.stroke();
    }
    for(const stop of pins){
      const [u,v]=stop.approach;
      if(selected&&distance(stop.approach,selected.approach)*scale<26*ratio)continue;
      if(pins===stations){
        dot(c,u,v,6*ratio/scale,'#fbf0cd','#bd2463');continue;
      }
      if(!small&&s.savedPlaces?.some(p=>samePin(p,stop))){
        dot(c,u,v,5*ratio/scale,'#ff8c6f','#fff6cc');continue;
      }
      const stamps=pins===s.stops?s.visits:s.tasted;
      dot(c,u,v,(small?8:5*ratio)/scale,stamps.includes(stop.id)?'#df7158':'#ffba48','#312a3b');
    }
    if(small)for(const station of stations)dot(c,...station.approach,10/scale,'#e63980','#ffe6d0');
    if(selected){
      c.save();c.translate(...selected.approach);c.scale(ratio/scale,ratio/scale);
      path(c,[[0,0],[-10,-11],[-10,-22],[-6,-26],[6,-26],[10,-22],[10,-11]]);
      c.closePath();c.fillStyle='#f36340';c.fill();c.lineWidth=2;c.strokeStyle='#fff2da';c.stroke();
      dot(c,0,-16,4,'#fff5cf');c.restore();
    }
    dot(c,x,y,(small?17:10)*ratio/scale,'#fff6dc','#352337');
    c.translate(x,y);c.rotate(Math.atan2(fy,fx));c.scale(ratio/scale,ratio/scale);
    const l=small?28:13;
    path(c,[[l,0],[-l*.45,-l*.5],[-l*.23,0],[-l*.45,l*.5]]);
    if(small){c.closePath();c.strokeStyle='#322435';c.lineJoin='round';c.lineWidth=6;c.stroke();}
    c.fillStyle=small?'#f45a39':'#c54437';c.fill();
    c.restore();
  }
  const radar=document.querySelector('#radar canvas').getContext('2d');
  const north=radar.canvas.nextElementSibling;
  let radarKey;
  function mini(){
    const angle=s.overview?Math.PI/4:radarRotation;
    // During a trip the route mutates in place, even when the player pauses.
    const {x,y,fx,fy}=s.player;
    const key=s.route.length?null:[angle,x,y,fx,fy,s.visits.length,radar.canvas.width,radar.canvas.height].join('/');
    if(key&&key===radarKey)return;
    radarKey=key;
    // The compass letter is CSS-sized while the radar draws at double resolution.
    const {width,height}=radar.canvas,dx=Math.sin(angle)/width,dy=-Math.cos(angle)/height;
    const extent=(size,limit)=>Math.max(1,Math.min(limit,50-2000/size));
    const radius=1/Math.max(Math.abs(dx)/extent(width,42),Math.abs(dy)/extent(height,37));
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
          p.station&&'Metro '+p.station.short,...(p.aliases||[]),...(p.dishNames||[]),
          ...(p.menu||[]).map(([dish])=>dish)].filter(Boolean).map(searchText);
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
    body.innerHTML=`<div class="map-view">
      <canvas id="paper" aria-label="Baner street map, north up. Tap a street to set a destination."></canvas>
      <div class="controls">
        <button aria-label="Zoom map in" title="Zoom in">+</button><button aria-label="Zoom map out" title="Zoom out">−</button>
        <button aria-label="Centre on me" title="Centre on me">◎</button>
        <button id="fit-route" title="Fit the route">Fit</button>
      </div>
      <button id="map-traffic" aria-pressed="false">Traffic</button>
      <span class="traffic-key" hidden title="Typical traffic for this time of day"><b>Free</b><b>Slow</b><b>Jam</b></span>
      <a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"></a><span id="scale"></span>
    </div>
    <section id="sidebar">
      <div class="search-row">
        <div role="group" aria-label="Show places">
          <button id="all-places" aria-pressed="true"><i data-tool="map"></i>Nearby</button>
          <button id="restaurants" aria-pressed="false"><i data-tool="meal"></i>Food</button>
          <button id="metro-filter" aria-pressed="false"><i data-tool="metro"></i>Metro</button>
          <button id="saved-filter" aria-pressed="false">${icon('star')}Saved</button>
        </div>
        <input id="search" type="search" aria-label="Search Baner" placeholder="Search places or dishes" autocomplete="off" enterkeyhint="search">
      </div>
      <div id="results" aria-label="Places"></div>
      <button id="map-front" hidden><img alt="" loading="lazy" decoding="async"><span></span></button>
      <div id="destination" hidden>
        <button id="map-return">‹ Back to results</button>
        <div class="destination-name"><h3></h3><button id="save-place" aria-label="Save selected place">☆</button></div>
        <small></small>
        <div class="map-actions"><button id="navigate"></button><button id="taxi"></button></div>
        <button id="rail-ticket" hidden>Take metro</button>
        <div class="map-links"><button id="guide-details" hidden>Baner guide</button><a id="map-listing" target="_blank" rel="noopener noreferrer" hidden>Google Maps ↗</a></div>
      </div>
    </section>`;
    const get=q=>body.querySelector(q);
    const credit=get('.credit');
    credit.textContent=map.source;
    const canvas=get('#paper'),c=canvas.getContext('2d');
    const sidebar=get('#sidebar'),info=get('#destination'),search=get('#search'),results=get('#results');
    const strip=get('.search-row [role=group]');
    drawTools(strip);bindTabKeys(strip);
    const origin=[s.player.x,s.player.y];
    const navigate=get('#navigate'),taxi=get('#taxi'),ticket=get('#rail-ticket'),heart=get('#save-place');
    const details=get('#guide-details'),external=get('#map-listing'),fitButton=get('#fit-route');
    const front=get('#map-front'),photo=front.querySelector('img');
    photo.onerror=()=>{front.hidden=true;};
    const all=get('#all-places'),food=get('#restaurants'),metro=get('#metro-filter'),saved=get('#saved-filter');
    metro.hidden=!stations.length;
    const traffic=get('#map-traffic'),legend=get('.traffic-key');
    function conditionsLabel(){
      traffic.setAttribute('aria-pressed',String(conditions));legend.hidden=!conditions;
    }
    conditionsLabel();
    traffic.onclick=()=>{conditions=!conditions;conditionsLabel();refresh();};
    function updateExternal(){
      const entry=selected&&options.guide?.spot(selected);
      details.hidden=external.hidden=!entry||!!options.cab||!!selected.station;
      const view=!details.hidden&&options.guide.frontage(entry);
      front.hidden=!view;
      if(view){
        photo.src=view.src;front.lastElementChild.textContent='In game · '+view.label;
        front.setAttribute('aria-label','View '+entry.name+' in the guide');
      }else photo.removeAttribute('src');
      if(!external.hidden){
        external.href=mapsListing(entry);
        external.setAttribute('aria-label','Open '+entry.name+' in Google Maps');
      }
    }
    details.onclick=front.onclick=()=>options.guide.open({spot:selected});
    function star(){
      const on=s.savedPlaces?.some(p=>samePin(p,selected));
      heart.textContent=on?'★':'☆';heart.setAttribute('aria-pressed',String(!!on));
      heart.title=on?'Remove saved place':'Save selected place';heart.setAttribute('aria-label',heart.title);
    }
    heart.onclick=()=>{
      if(!selected||!options.favorite)return;
      options.favorite(selected);star();
      if(filter===saved){clearSelection();listing();}
      refresh();
    };
    heart.hidden=!options.favorite;
    const nearestFirst=(a,b)=>distance(a.approach,origin)-distance(b.approach,origin);
    let catalog=places,restaurants=places.filter(p=>p.menu||p.stall).sort(nearestFirst);
    let nearest,shared,filter,selected,preview=[],mag=1,cx=midX,cy=midY,scale=1,frame;
    let matchesInMap=[],targets=[];
    const pins=()=>filter===metro?stations:filter===food?restaurants:filter===saved?s.savedPlaces:filter===all?nearest:s.stops;
    function index(){
      nearest=catalog.filter(p=>p.approach&&(p.guideId||s.stops.includes(p))).sort(nearestFirst).slice(0,60);
      if(!nearest.length)nearest=s.stops;
    }
    index();
    const fit=()=>atlasFit(paths.region,canvas.clientWidth,canvas.clientHeight);
    const spanZoom=span=>Math.max(1,Math.min(canvas.clientWidth,canvas.clientHeight)/(fit()*span));
    const controls=body.querySelectorAll('.controls button');
    function refresh(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      if(!w||!h)return;
      const ratio=Math.min(2,devicePixelRatio||1);
      const width=Math.round(w*ratio),height=Math.round(h*ratio);
      if(canvas.width!==width)canvas.width=width;
      if(canvas.height!==height)canvas.height=height;
      if(frame==='route'&&selected){
        const box=routeFrame([origin,...preview,selected.approach],w,h);
        cx=box.cx;cy=box.cy;mag=Math.max(1,box.scale/fit());
      }else if(frame==='local'){
        [cx,cy]=origin;mag=Math.max(.65/fit(),spanZoom(540));
      }else if(frame==='district'){
        cx=midX;cy=midY;mag=1;
      }
      scale=fit()*mag;
      const footer=Math.max(44,credit.offsetHeight+17);
      targets=filter===metro?stations:frame==='route'?[]:
        mapMarkers(matchesInMap,origin,scale,cx,cy,w,h,footer);
      draw(c,scale*ratio,cx,cy,false,selected,preview,targets,footer);
      controls[0].disabled=mag>=spanZoom(80);
      controls[1].disabled=mag<=1;
      fitButton.textContent=selected?'Fit':'All';
      fitButton.title=selected?'Fit the route':'Show the whole district';
      fitButton.setAttribute('aria-label',fitButton.title);
      const unit=[1000,500,200,100,50,25,10,5].find(n=>scale*n<=Math.min(100,w*.24))||5;
      const bar=get('#scale');
      bar.textContent=unit===1000?'1 km':unit+' m';bar.style.width=scale*unit+'px';
    }
    function clearSelection(){
      selected=null;preview=[];info.hidden=front.hidden=true;
      navigate.onclick=taxi.onclick=ticket.onclick=null;
      navigate.onfocus=taxi.onfocus=navigate.onblur=taxi.onblur=null;
      if(frame==='route')frame=null;
    }
    function action(button,title,detail){
      const line=document.createElement('span');
      line.textContent=detail;
      button.replaceChildren(title,line);
    }
    function select(item,focus=false){
      const approach=item.approach||paths.nearest(...item.pos);
      if(!approach)return;
      const station=item.station??stations.find(p=>p.station.id===item.stationId||
        p.station.key===item.key||p.id===item.id)?.station;
      selected={...item,approach,station};info.hidden=false;
      updateExternal();star();
      const direct=paths.route(origin,approach);
      const here=distance(approach,origin)<1;
      const riding=options.currentTrip&&samePin(s.destination,selected);
      const plan=here||options.currentTrip?null:cab(origin,approach);
      ticket.hidden=!station||!!options.cab||!!options.currentTrip;
      ticket.onclick=station?()=>rail.plan(station):null;
      if(station)ticket.textContent=station===rail.nearest(...origin)?'Metro destinations':'Take metro to '+station.short;
      const mode=s.drive?'Drive':{walk:'Walk',bike:'Cycle',auto:'Auto'}[s.mode]||'Walk';
      const driving=s.drive&&!here&&!options.currentTrip;
      const route=routePreview(origin,direct,driving?cab(origin,approach,s,selected.roadPin):plan,s.drive?'drive':s.mode);
      const ride=routePreview(origin,direct,plan,'cab');
      const name=info.querySelector('h3');
      name.textContent=item.name+(item.stall?(item.stall.open>.65?' · Open':' · Closed'):'');
      const subtitle=item.address||item.subtitle||item.menu?.map(([dish])=>dish).join(' / ');
      const caption=info.querySelector('small');
      caption.textContent=here?'You are here':subtitle===item.name?'':subtitle||'';
      caption.title=caption.textContent;
      navigate.disabled=here||!route.points.length;
      navigate.hidden=!!options.cab||!!options.currentTrip;
      navigate.onclick=()=>travel(selected,null,direct);
      action(navigate,s.drive?'Start GPS':mode,here?'Here':navigate.disabled?'No route':
        [metres(route.length),route.eta].filter(Boolean).join(' · '));
      taxi.hidden=here&&!options.currentTrip;
      taxi.disabled=!plan&&!options.currentTrip;
      taxi.onclick=options.currentTrip||(()=>travel(selected,plan));
      const pickup=plan?.pickup.length?travelTime('walk',routeLength(origin,plan.pickup)):'now';
      action(taxi,options.currentTrip?'Trip options':options.cab?'Book cab':'Take taxi',riding?metres(routeLength(origin,s.route))+' left':
        options.currentTrip?'Finish this trip to reroute':
        plan?metres(ride.length)+' · pickup '+pickup:here?'Here':'Unavailable');
      if(here&&!options.currentTrip){
        const enter=options.doorAt?.(item.key);
        navigate.disabled=navigate.hidden=false;navigate.onclick=enter||close;
        action(navigate,enter?'Enter building':'Back to game','You are here');
        caption.textContent=subtitle||'';
      }
      const showCab=!!(options.cab||riding||!route.points.length&&plan);
      function show(asCab){
        preview=riding?s.route:asCab?ride.points:route.points;
        navigate.classList.toggle('gold',!asCab&&!navigate.disabled);
        taxi.classList.toggle('gold',asCab&&!taxi.disabled);
        refresh();
      }
      navigate.onfocus=()=>show(false);taxi.onfocus=()=>show(true);
      navigate.onblur=taxi.onblur=()=>show(showCab);
      if(focus)frame='route';
      show(showCab);
      for(const button of results.children)button.classList.toggle('chosen',button.dataset.id===String(item.id));
      if(focus){
        if(document.activeElement===search)search.blur();
        if(info.offsetTop+info.offsetHeight>sidebar.clientHeight+sidebar.scrollTop)info.scrollIntoView({block:'nearest'});
      }
    }
    function listing(){
      results.replaceChildren();
      const q=searchText(search.value),source=filter===all?catalog:pins();
      const matchesHere=q?matches(source,q):shared||pins();
      matchesInMap=filter===all&&!q&&!shared?[...(s.savedPlaces||[]),...nearest]:matchesHere;
      if(shared&&!q){
        const label=document.createElement('button');
        label.textContent='‹ All places · '+shared.length+' at this entrance';
        label.className='all-places';label.onclick=()=>changeFilter(all);
        results.append(label);
      }
      if(!matchesHere.length){
        results.textContent=filter===saved&&!q?'Star a place to find it here.':'No match. Tap a street on the map.';
        if(q&&filter!==metro&&filter!==saved){
          const link=document.createElement('a');
          link.href=areaSearch(search.value);link.target='_blank';link.rel='noopener noreferrer';
          link.textContent='Search Google Maps ↗';results.append(link);
        }
      }
      for(const p of matchesHere){
        const el=document.createElement('button');el.dataset.id=p.id;
        el.classList.toggle('chosen',samePin(selected,p));
        const tried=p.stall?s.regulars?.[p.id]:p.menu&&s.tasted.includes(p.id);
        el.append((tried?'✓ ':'')+p.name);
        const sub=document.createElement('span');sub.textContent=metres(distance(p.approach||p.pos,origin));el.append(sub);
        el.onclick=()=>select(p,true);results.append(el);
      }
    }
    search.oninput=()=>{
      shared=null;clearSelection();listing();results.scrollTop=sidebar.scrollTop=0;refresh();
    };
    search.onkeydown=e=>{
      if(e.isComposing)return;
      const row=results.querySelector('button[data-id]');
      if(e.key==='Enter'){e.preventDefault();row?.click();}
      if(e.key==='ArrowDown'&&row){e.preventDefault();row.focus();}
    };
    results.onkeydown=e=>{
      const rows=Array.from(results.querySelectorAll('button[data-id]')),i=rows.indexOf(e.target);
      if(i<0||!['ArrowDown','ArrowUp'].includes(e.key))return;
      e.preventDefault();
      if(i===0&&e.key==='ArrowUp')search.focus();
      else rows[i+(e.key==='ArrowDown'?1:-1)]?.focus();
    };
    function changeFilter(tab,place){
      filter=tab;
      for(const b of [all,food,metro,saved])b.setAttribute('aria-pressed',String(filter===b));
      shared=null;
      if(place?.key&&filter===all){
        const same=catalog.filter(p=>p.key===place.key&&p.approach);
        if(same.length>1)shared=same;
      }
      search.value='';
      search.placeholder=filter===food?'Search places or dishes':filter===metro?'Find a station':
        filter===saved?'Search saved places':'Search all of Baner';
      clearSelection();listing();
      results.scrollTop=sidebar.scrollTop=0;
      frame=filter===metro?'district':'local';
      if(place)select(place,filter!==metro);
      else if(filter===metro)select(stations[rail.nearest(...origin).index]);
      else refresh();
      results.querySelector('.chosen')?.scrollIntoView({block:'nearest'});
    }
    for(const tab of [all,food,metro,saved])tab.onclick=()=>{
      changeFilter(tab);
      if(!tab.offsetWidth)get('#map-return').focus({preventScroll:true});
    };
    const zoom=factor=>{
      mag=clamp(mag*factor,1,spanZoom(80));frame=mag===1?'district':null;refresh();
    };
    controls[0].onclick=()=>zoom(1.6);controls[1].onclick=()=>zoom(1/1.6);
    controls[2].onclick=()=>{frame='local';refresh();};
    fitButton.onclick=()=>{frame=selected?'route':'district';refresh();};
    bindSurface(canvas,{
      zoom:inside=>zoom(inside?1.4:1/1.4),start:()=>[cx,cy],
      pan:([x,y],dx,dy)=>{
        frame=null;cx=clamp(x-dx/scale,left,right);cy=clamp(y-dy/scale,top,bottom);refresh();
      },
      tap(x,y,r){
        const pos=[cx+(x-r.width/2)/scale,cy+(y-r.height/2)/scale];
        if(selected){
          const dx=(x-r.width/2)-(selected.approach[0]-cx)*scale;
          const dy=(y-r.height/2)-(selected.approach[1]-cy)*scale;
          if(Math.abs(dx)<17&&dy>=-33&&dy<=6){
            if(!details.hidden)details.click();
            else if(!ticket.hidden)ticket.click();
            else info.scrollIntoView({block:'nearest'});
            return;
          }
        }
        const closest=targets.reduce((a,b)=>!a||distance(b.approach,pos)<distance(a.approach,pos)?b:a,null);
        if(closest&&distance(pos,closest.approach)*scale<16){
          const tied=(filter===all?catalog:pins()).filter(p=>p.approach&&distance(p.approach,closest.approach)<.5);
          if(tied.length>1){
            clearSelection();shared=tied;search.value='';listing();refresh();
            results.scrollTop=sidebar.scrollTop=0;return;
          }
          select(closest);
        }else if(paths.region.contains(...pos)){
          const approach=paths.canWalk(...pos)?pos:paths.nearest(...pos);
          if(approach)select({name:'Dropped pin',subtitle:'Baner',pos,approach,roadPin:true});
        }
      }
    });
    get('#map-return').onclick=()=>{
      clearSelection();refresh();sidebar.scrollTop=0;
      (results.querySelector('.chosen')||search).focus({preventScroll:true});
    };
    const target=initial||s.destination;
    changeFilter(target?.station||target?.stationId!=null?metro:all,target);
    // Keep current searches, panning, and selections while the guide arrives.
    options.guide?.atlas?.().then(atlas=>{
      if(!search.isConnected||!document.querySelector('#sheet').open)return;
      catalog=atlas.catalog;index();
      restaurants=atlas.restaurants.slice().sort(nearestFirst);
      if(initial?.key&&filter===all&&selected?.key===initial.key&&!search.value){
        const same=catalog.filter(p=>p.key===initial.key&&p.approach);
        if(same.length>1)shared=same;
      }
      updateExternal();listing();refresh();
      results.querySelector('.chosen')?.scrollIntoView({block:'nearest'});
    },()=>{});
    function syncSaved(){
      if(selected)star();
      if(filter===saved||filter===all)listing();
      refresh();
    }
    const guideDialog=document.getElementById('guide');
    guideDialog.addEventListener('close',syncSaved);
    const observer=new ResizeObserver(refresh);observer.observe(canvas);
    options.onClose(()=>{observer.disconnect();guideDialog.removeEventListener('close',syncSaved);});
  }
  return {mini,open,cab};
}
