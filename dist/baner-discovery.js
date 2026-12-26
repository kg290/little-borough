import {createDirectory,separation,position,amar,fold} from './baner-guide-places.js';
import {areaSearch,directions,mapsListing,streetView,liveEnabled,showLivePlaces} from './baner-maps-links.js';
import {availability,costFor,dayStart,isoTime,portions,puneNow,searchGuide,suggestPlans,timeLabel,walks,weatherAt,weekDay} from './baner-guide.js';
import {guideMap} from './baner-guide-map.js';
import {streetViews,streetImage,streetKey} from './baner-guide-views.js';
import {forecast} from './baner-forecast.js';
import {overtureCredits} from './baner-overture.js';
import {assetURL} from './asset-url.js';
import {dishPhoto} from './baner-food-photos.js';
import {menuSources,priceLabel} from './baner-restaurant-menus.js';
import {openBook} from './baner-menu-book.js';
import {profileStorage} from './baner-profiles.js';

const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const money=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const metres=n=>n<1000?Math.round(n)+' m':(n/1000).toFixed(1)+' km';
const distanceText=leg=>leg?leg.metres<2?'Here':metres(leg.metres)+' · '+leg.minutes+' min walk':'';
const venueType=p=>p.cuisine||p.kind.replaceAll('_',' ').replace(/^./,c=>c.toUpperCase());
const linksToMore='https://github.com/kg290/little-borough/blob/main/BANER-REFERENCES.md';
const icons={
  back:'M14 6l-6 6 6 6M8 12h12',
  close:'M6 6l12 12M18 6 6 18',
  search:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14M15 15l6 6',
  save:'M6 3h12v18l-6-4-6 4z',
  share:'M16 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M2 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M8 11l8-4m0 10-8-4',
  next:'M9 6l6 6-6 6',
  map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16',
  pin:'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0M12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
  tune:'M3 8h4m4 0h10M3 16h10m4 0h4M7 6h4v4H7zM13 14h4v4h-4z',
  clock:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l4 2',
  plan:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5',
  go:'M3 6h9v12H3zM12 9h4v6h-4zm4 2h4v2h-4z',
  ext:'M9 5H4v15h15v-5m-9-1L20 4M13 4h7v7'
};
function icon(name){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>';
}
function el(parent,tag,cls='',text=''){
  const item=document.createElement(tag);
  item.className=cls;item.textContent=text;parent.append(item);return item;
}
function button(parent,label,action,cls='',art=''){
  const btn=el(parent,'button',cls,label);btn.type='button';btn.onclick=action;
  if(art)btn.insertAdjacentHTML('afterbegin',icon(art));
  return btn;
}
function link(parent,label,url,cls=''){
  if(!/^(https?:\/\/|tel:\+?\d)/i.test(url))return;
  const a=el(parent,'a',cls,label);a.href=url;
  a.target='_blank';a.rel='noopener noreferrer';return a;
}
function stateText(state){
  if(state.temporarilyClosed)return 'Temporarily closed';
  if(state.deliveryOnly)return 'Delivery only';
  if(state.open===undefined)return 'Hours unlisted';
  if(state.always)return 'Open 24 hours';
  if(state.open)return 'Open until '+timeLabel(state.until);
  return state.next&&state.next<dayStart(puneNow())+1440?'Opens at '+timeLabel(state.next):'Closed';
}
function status(target,state,queryTime){
  const text=queryTime&&state.open?'Open at '+timeLabel(queryTime):stateText(state);
  const badge=target.firstElementChild||el(target,'span');
  badge.className=state.open?'g-open':state.open===false?'g-closed':'';
  badge.textContent=text;
}
const readList=key=>{
  try{const values=JSON.parse(localStorage.getItem(key));return Array.isArray(values)?values:[];}
  catch{return [];}
};
function storeList(key,ids){
  try{localStorage.setItem(key,JSON.stringify(ids));return true;}catch{return false;}
}
function select(parent,label,values,initial,change){
  const field=el(parent,'label','g-field',label);
  const input=el(field,'select');
  for(const [value,text] of values)input.add(new Option(text,value));
  input.value=initial??'';input.onchange=()=>change(input.value);
  return input;
}
function totalText(item,people){
  return money(costFor(item,people))+(people>1?' for '+people:'');
}
const blankFilters=()=>({q:'',group:'',open:false,prices:false,pages:false,walkIn:false,veg:'',meal:'',budget:null,people:1,maxWalk:null,radius:null,wifi:false,work:false,outdoor:false,parking:false,power:false});
function radiusPicker(parent,form){
  return select(parent,'From Amar Paradigm',[[300,'Within 300 m'],[500,'Within 500 m'],['','Within 700 m']],form.radius,v=>form.radius=Number(v)||null);
}
export function createGuide(host){
  const {dialog,map,paths}=host;
  const directory=createDirectory(host);
  const {all,byId}=directory;
  const anchor=byId.get('w359567759');
  const routes=walks(paths);
  dialog.innerHTML='<header class="g-head"><div class="g-brand">'+
    '<svg aria-hidden="true" viewBox="0 0 26 23" shape-rendering="crispEdges"><path fill="#102831" d="M3 0h20v3h2v4h1v6h-2v10H2V13H0V7h1V3h2z"/><path fill="#ffc669" d="M4 2h18v3h2v6H2V5h2zM4 11h18v10H4z"/><path fill="#548d89" d="M5 12h9v6H5zm11 0h5v9h-5z"/><path fill="#abebd6" d="M5 13h8v3H5zm12 0h3v4h-3z"/><path fill="#fff4d2" d="M3 4h20v6H3z"/><path fill="#e76643" d="M3 4h4v6H2V7h1zm8 0h4v6h-4zm8 0h4v3h1v3h-5z"/></svg>'+
    '<h2 id="guide-title">Baner guide</h2></div><div class="g-time"></div><button aria-label="Close guide">'+icon('close')+'</button></header>'+
    '<nav aria-label="Guide sections" class="g-tabs"></nav><div class="g-window"><section class="g-panel" aria-label="Guide contents"></section><div class="g-chart"></div></div>';
  const panel=dialog.querySelector('.g-panel'),tabs=dialog.querySelector('.g-tabs');
  const chart=guideMap(dialog.querySelector('.g-chart'),map,p=>{if(p.id)detail(p);});
  const windowPane=dialog.querySelector('.g-window');
  const scene=el(windowPane,'figure','g-street');
  const image=el(scene,'img'),caption=el(scene,'figcaption');
  image.decoding='async';
  function frontage(p){
    const key=streetKey(p),view=streetViews[key];
    if(view)return {src:assetURL(streetImage(key),import.meta.url),label:view[0]};
  }
  function preview(p){
    const view=frontage(p);
    windowPane.classList.toggle('g-preview',!!view);
    if(!view){image.removeAttribute('src');return;}
    image.alt=view.label+' street frontage in Little Borough';
    image.src=view.src;
    caption.textContent='In game · '+view.label;
  }
  const clock=dialog.querySelector('.g-time');
  dialog.querySelector('.g-head button').onclick=()=>dialog.close();
  let section,filters=blankFilters(),start,origin,saved,timer,lastMinute,onMinute,backView,roll=0,limit,selection,lastItem;
  const storage=type=>host.game?profileStorage(host.game.profile,'little-borough.baner-guide.'+type):'little-borough.baner-guide.guest.'+type;
  const guidePin=id=>id&&directory.atlas.catalog.find(p=>p.guideId===id);
  function connect(){
    // Stars, phone destinations and guide bookmarks share one profile list.
    // Import guest and older guide saves once, retaining any unrecognised IDs.
    for(const key of [storage('saved'),'little-borough.baner-guide.guest.saved']){
      const ids=readList(key);
      if(!ids.length)continue;
      const pins=ids.map(id=>guidePin(byId.get(id)?.id)).filter(Boolean);
      if(pins.length&&host.game.pins.importFavorites(pins)){
        const imported=new Set(pins.map(p=>p.guideId));
        storeList(key,ids.filter(id=>!imported.has(byId.get(id)?.id)));
      }
    }
  }
  if(host.game)connect();
  const planForm={people:2,budget:500,minutes:90,interests:['Coffee','Food'],veg:'',date:'',hour:'',radius:null};
  let outing;
  function tick(){
    const now=puneNow(),weather=weatherAt(now,forecast);
    clock.textContent='Pune · '+timeLabel(now);
    if(weather)el(clock,'span','',weather.temp+'°C');
    if(lastMinute!==now){lastMinute=now;onMinute?.(now);}
  }
  document.addEventListener('visibilitychange',()=>{if(dialog.open&&!document.hidden)tick();});
  function open(options={}){
    const game=host.game;
    const current=game?.pos();
    start=current&&separation(current,anchor.approach)<850?current:anchor.approach;
    origin=separation(start,anchor.approach)<4?'Amar Paradigm':'Here';
    const ids=game?game.s.savedPlaces.map(p=>p.guideId??p.id):readList(storage('saved'));
    saved=new Set(ids.map(id=>byId.get(id)?.id).filter(Boolean));
    tick();clearInterval(timer);timer=setInterval(tick,30000);
    filters={...blankFilters(),group:options.group||''};
    const picked=byId.get(options.id)||directory.forSpot(options.spot);
    if(options.building&&!picked){host.go(options.building,true);return;}
    if(options.page==='plan'){if(outing)results(outing);else showPlan();return;}
    if(picked){section='discover';detail(picked,()=>browse());return;}
    browse();
  }
  let lastArrival;
  function near(point){
    if(lastArrival&&separation(point,lastArrival.approach)>=4)lastArrival=undefined;
    return directory.near(point,lastArrival);
  }
  function arrived(spot){
    const id=spot?.guideId||spot?.id;
    lastArrival=byId.get(id);
    if(!byId.has(id))return;
    const key=storage('visited');
    storeList(key,[id,...readList(key).filter(savedId=>savedId!==id)].slice(0,35));
    if(outing&&outing.next<outing.plan.stops.length&&outing.plan.stops[outing.next].p.id===id){
      outing.next++;
      host.game.message(spot.name+' · '+outing.next+'/'+outing.plan.stops.length+' visited · Open Guide to continue',4600);
    }
  }
  function begin(name,view){
    section=name;onMinute=backView=undefined;
    preview(null);
    panel.replaceChildren();panel.scrollTop=0;
    dialog.dataset.page=view;dialog.classList.remove('g-full');
    tabs.replaceChildren();
    for(const [key,label,art] of [['discover','Discover','search'],['saved','Saved','save'],['plan','Plan a visit','plan']]){
      const btn=button(tabs,label,()=>{
        if(key==='plan'){if(outing)results(outing);else showPlan();}
        else{filters=blankFilters();browse(key);}
      },'',art);
      if(key===name)btn.setAttribute('aria-current','page');
    }
    const expand=button(tabs,'Map',()=>{
      const full=dialog.classList.toggle('g-full');
      expand.lastChild.textContent=full?'List':'Map';expand.setAttribute('aria-pressed',String(full));
    },'g-expand','map');
    if(dialog.open)tabs.querySelector('[aria-current]')?.focus({preventScroll:true});
  }
  function show(items=[],extra={}){
    chart.show({items,start,origin,legs:[],...extra});
  }
  function previous(parent,label,fn){
    backView=fn;
    button(parent,label,fn,'g-back','back');
  }
  function credits(parent){
    const row=el(parent,'div','g-links');
    link(row,'OpenStreetMap · ODbL','https://www.openstreetmap.org/copyright');
    link(row,'Overture Places','https://docs.overturemaps.org/attribution/#places');
    link(row,'IndiaRestros','https://indiarestros.com/');
    link(row,'Weather by Open-Meteo','https://open-meteo.com/');
    const info=el(parent,'details','g-info');
    el(info,'summary','','About this guide');
    el(info,'p','','Routes follow the game map at 4.5 km/h. Times use Pune local time. Menus show published items with prices. Availability, taxes and delivery rates can vary.');
    el(info,'p','','Restaurant details and menus via IndiaRestros and the sources on each listing.');
    el(info,'p','','OpenStreetMap contributors, '+directory.osmDate+'. '+overtureCredits+', '+directory.overtureRelease+'.');
    link(info,'CDLA Permissive 2.0',assetURL('./CDLA-Permissive-2.0.txt',import.meta.url));
    el(info,'p','','Hourly forecast rounded for Baner. Open-Meteo data under CC BY 4.0.');
    link(info,'CC BY 4.0','https://creativecommons.org/licenses/by/4.0/');
    link(info,'Street research',linksToMore);
  }
  function browse(tab='discover',restore=0){
    begin(tab,'browse');
    const controls=el(panel,'div','g-tools');
    const bar=el(controls,'div','g-find');bar.innerHTML=icon('search');
    const input=el(bar,'input');input.type='search';input.setAttribute('aria-label','Search places and dishes');
    input.placeholder='Dosa under ₹150';input.value=filters.q;input.maxLength=100;
    const tune=button(bar,'Filters',()=>filterPage(),'g-tune','tune');
    const picks=el(controls,'div','g-picks');
    for(const group of ['','Food','Cafés','Shops','Work','Activities','Services']){
      const b=button(picks,group||'All',()=>{filters.group=group;render();});
      b.dataset.group=group;
    }
    const summary=el(panel,'div','g-summary');
    const count=el(summary,'span');count.setAttribute('role','status');
    const google=link(summary,'Google Maps',areaSearch());
    const query=()=>filters.q.trim()||filters.group||'places';
    if(liveEnabled)button(summary,'Live search',()=>livePage(query(),tab));
    const reset=button(summary,'Clear',()=>{filters=blankFilters();input.value='';render();});
    const list=el(panel,'div','g-list');
    function render(preserve=0){
      selection=undefined;
      const custom=Object.keys(blankFilters()).filter(k=>!['q','group'].includes(k)&&filters[k]!==blankFilters()[k]).length;
      tune.lastChild.textContent=custom?'Filters ('+custom+')':'Filters';
      for(const b of picks.children)b.setAttribute('aria-pressed',String(b.dataset.group===filters.group));
      reset.hidden=!custom&&!filters.q&&!filters.group;
      google.href=areaSearch(query());
      google.title='Search for '+query()+' near Amar Paradigm on Google Maps';
      const spots=tab==='saved'?all.filter(p=>saved.has(p.id)):all;
      const result=searchGuide(spots,{...filters,time:puneNow(),start,routes});
      onMinute=now=>{
        if(filters.open||/\bopen\b/i.test(filters.q)){
          const updated=searchGuide(spots,{...filters,time:now,start,routes});
          if(updated.length!==result.length||updated.some((r,i)=>r.p!==result[i].p)){
            restore=panel.scrollTop;render(limit);return;
          }
        }
        for(const [i,row] of list.querySelectorAll('.g-place').entries()){
          const {p,queryTime}=result[i];
          if(!queryTime)status(row.querySelector('.g-meta'),availability(p,now));
        }
      };
      count.textContent=result.length+' '+(result.length===1?'place':'places')+(origin==='Here'?' · From here':' · From '+origin);
      list.replaceChildren();limit=0;roll=0;
      const more=()=>{
        const end=Math.min(limit+24,result.length);
        list.querySelector('.g-more')?.remove();
        for(let i=limit;i<end;i++){
          const {p,state,dish,unpriced,walk,people,relevant,queryTime}=result[i];
          const row=button(list,'',()=>{roll=panel.scrollTop;lastItem=p;detail(p,()=>browse(tab,roll),result[i]);},'g-place');
          row.dataset.place=p.id;
          const num=el(row,'span','g-num',String(i+1));num.setAttribute('aria-hidden','true');
          const name=el(row,'span','g-placecopy');
          el(name,'strong','',p.name);
          const summary=dish&&relevant?dish.name+' · '+totalText(dish,people):
            !dish&&unpriced?unpriced+' · Price unavailable':venueType(p)+(dish?' · '+dish.name+' '+totalText(dish,people):'');
          el(name,'span','g-sub',summary);
          const info=el(name,'span','g-meta');
          status(info,state,queryTime);
          if(walk)el(info,'span','',walk.minutes?walk.minutes+' min':'Here');
          if(p.menuPages?.length)el(info,'span','g-book-tag','Menu photos');
          if(dish&&relevant&&dish.source)el(info,'span','',dish.source);
          else if(dish&&p.delivery&&!p.deliveryOnly)el(info,'span','','Delivery');
          if(saved.has(p.id))row.insertAdjacentHTML('beforeend',icon('save'));
          else row.insertAdjacentHTML('beforeend',icon('next'));
          row.onpointerenter=row.onfocus=()=>chart.highlight(p);
          row.onpointerleave=row.onblur=()=>chart.highlight(null);
        }
        limit=end;
        if(end<result.length)button(list,'More places',more,'g-more');
      };
      if(!result.length){
        const empty=el(list,'div','g-empty');
        const none=tab==='saved'&&!saved.size;
        el(empty,'h3','',none?'Save your favourites':'No matching places');
        el(empty,'p','',none?'Open a place and tap Save to keep it here.':'Try a dish, a café name or a wider budget.');
        button(empty,none?'Browse Baner':'Reset filters',()=>{filters=blankFilters();browse(none?'discover':tab);},'g-primary');
      }
      more();
      while(limit<preserve&&limit<result.length)more();
      if(restore&&lastItem){
        const at=result.findIndex(r=>r.p===lastItem);
        while(limit<=at&&limit<result.length)more();
      }
      show(result.map(r=>r.p));
      panel.scrollTop=restore;restore=0;
    }
    input.oninput=()=>{filters.q=input.value;render();};
    input.onkeydown=e=>{if(e.key==='Enter')list.querySelector('.g-place')?.click();};
    render();credits(panel);
    if(outing)button(controls,'Continue your outing',()=>results(outing),'g-resume','plan');
  }
  function livePage(query,tab){
    begin(tab,'live');
    const block=el(panel,'div','g-form');
    previous(block,'Back to places',()=>browse(tab));
    el(block,'h3','','Google Maps');
    const form=el(block,'form','g-find');
    const input=el(form,'input');input.type='search';input.value=query;input.maxLength=100;
    input.required=true;input.setAttribute('aria-label','Live place search');
    el(form,'button','g-primary','Search').type='submit';
    const status=el(block,'p','g-sub');status.setAttribute('role','status');
    const selection=el(block,'div','g-actions');
    const results=el(block,'div','g-provider');
    function search(){
      if(!input.value.trim())return;
      selection.replaceChildren();results.replaceChildren();show();
      const current=el(results,'div');
      const report=text=>{if(current.isConnected)status.textContent=text;};
      report('Looking around Amar Paradigm…');
      showLivePlaces(current,input.value,place=>{
        selection.replaceChildren();
        const pos=position(place),approach=separation(pos,amar)<=700&&paths.nearest(...pos);
        link(selection,'Google Maps',mapsListing({...place,name:place.lat+','+place.lon}),'g-secondary');
        if(approach){
          const pin={name:'Google Maps pin',pos,approach};
          const leg=routes(start,approach);
          report(distanceText(leg)||'Selected place');
          show([pin],{featured:pin,legs:[leg]});
          const game=host.game;
          if(leg&&game&&!game.racing()&&!game.s.taxi&&!game.s.bus&&!game.s.metro&&!game.s.passenger){
            button(selection,'Visit in game',()=>host.go(pin),'g-primary');
          }
        }else{report('Outside the 700 m guide area.');show();}
        selection.scrollIntoView({block:'nearest'});
      },report).catch(()=>report('Google Maps could not load live results.'));
    }
    form.onsubmit=e=>{e.preventDefault();search();};
    search();
  }
  function filterPage(){
    const tab=section;
    begin(tab,'filters');
    const temp={...filters};
    const block=el(panel,'div','g-form');
    previous(block,'Back',()=>browse(tab));
    el(block,'h3','','Filter places');
    const pairs=el(block,'div','g-fields');
    const number=(values,suffix)=>[['','Any'],...values.map(n=>[n,suffix?String(n)+suffix:money(n)])];
    select(pairs,'Total budget',number([100,150,250,500,750,1000,1500,2000]),temp.budget,v=>temp.budget=Number(v)||null);
    select(pairs,'People',Array.from({length:8},(_,i)=>[i+1,String(i+1)]),temp.people,v=>temp.people=Number(v));
    select(pairs,'Walking time',number([3,5,10,15,20],' min'),temp.maxWalk,v=>temp.maxWalk=Number(v)||null);
    select(pairs,'Meal',[['','Any'],...['Breakfast','Lunch','Dinner','Snack','Drink','Dessert'].map(v=>[v,v])],temp.meal,v=>temp.meal=v);
    select(pairs,'Food preference',[['','Any'],['veg','Vegetarian'],['nonveg','Non-vegetarian']],temp.veg,v=>temp.veg=v);
    radiusPicker(pairs,temp);
    for(const [key,text] of [['open','Open now'],['prices','Menu with prices'],['pages','Menu photos'],['walkIn','In-person visits'],['work','Laptop friendly'],['wifi','Wi-Fi'],['power','Power sockets'],['outdoor','Outdoor seating'],['parking','Parking']]){
      const label=el(block,'label','g-check');
      const input=el(label,'input');input.type='checkbox';input.checked=temp[key];input.onchange=()=>temp[key]=input.checked;
      el(label,'span','',text);
    }
    el(block,'p','g-sub','Budget covers one item each or enough listed group portions to share.');
    const actions=el(block,'div','g-actions');
    button(actions,'Reset',()=>{filters=blankFilters();browse(tab);},'g-secondary');
    button(actions,'Show places',()=>{filters=temp;browse(tab);},'g-primary');
  }

  // The same venue panel is used by the game, map, phone and shared links.
  function detail(p,back,match){
    if(!p)return;
    const prior=section||'discover';
    const returnTo=back||(prior==='plan'&&selection?()=>results(selection):()=>browse(prior==='saved'?'saved':'discover'));
    begin(prior,'detail');
    const body=el(panel,'div','g-detail');
    const top=el(body,'div','g-actionbar');
    previous(top,prior==='plan'?'Plan':'Places',returnTo);
    const save=button(top,'',()=>{
      if(saved.has(p.id))saved.delete(p.id);else saved.add(p.id);
      const ok=host.game?host.game.pins.favorite(guidePin(p.id)):storeList(storage('saved'),[...saved]);
      if(!ok)feedback.textContent='Saved in this session only.';
      sync();
    },'g-tool','save');
    const sync=()=>{
      save.setAttribute('aria-pressed',String(saved.has(p.id)));
      save.lastChild.textContent=saved.has(p.id)?'Saved':'Save';
    };
    save.append(document.createTextNode(''));sync();
    button(top,'Share',async()=>{
      const url=new URL(location.pathname,location.origin);url.searchParams.set('place',p.id);
      try{
        if(navigator.share){await navigator.share({url:url.href,title:p.name+' · Baner guide'});return;}
        await navigator.clipboard.writeText(url.href);feedback.textContent='Link copied';
      }catch(error){
        if(error.name==='AbortError')return;
        feedback.replaceChildren();
        const field=el(feedback,'input');field.value=url.href;field.readOnly=true;field.setAttribute('aria-label','Link to this place');field.select();
      }
    },'g-tool','share');
    const feedback=el(body,'div','g-feedback');feedback.setAttribute('role','status');
    el(body,'h3','',p.name);
    const leg=routes(start,p.approach);
    const sub=el(body,'div','g-meta');status(sub,availability(p,puneNow()));
    onMinute=now=>status(sub,availability(p,now));
    el(sub,'span','',distanceText(leg));
    const address=p.address||p.location;
    el(body,'p','g-sub',[venueType(p),address&&address!==p.name?address:'Baner, Pune'].join(' · '));
    const actions=el(body,'div','g-actions');
    const busy=host.game?.racing()||host.game?.s.taxi||host.game?.s.bus||host.game?.s.metro||host.game?.s.passenger;
    if(!busy){
      const here=host.game&&separation(host.game.pos(),p.approach)<1;
      const enter=host.game?.doorAt(p.key);
      const label=p.deliveryOnly||p.temporarilyClosed?'See building in game':enter?'Enter building':!host.game?'Play & visit':here?'View on map':host.game.s.drive?'Drive in game':
        host.game.s.mode==='bike'?'Cycle in game':host.game.s.mode==='auto'?'Ride in game':'Walk in game';
      button(actions,label,enter?()=>{dialog.close();enter();}:()=>host.go(p,here),'g-primary','map');
    }
    const dir=link(actions,p.deliveryOnly||p.temporarilyClosed?'Building directions':'Directions',directions(p),'g-secondary');
    dir.insertAdjacentHTML('afterbegin',icon('ext'));
    if(p.menuPages?.length||p.dishes?.length){
      const read=button(body,'',()=>openBook(p,dialog),'g-open-book','next');
      read.setAttribute('aria-haspopup','dialog');
      read.setAttribute('aria-label','Open menu book');
      const label=el(read,'span');
      el(label,'strong','','Open menu book');
      const n=p.menuPages?.length;
      el(label,'small','',n?n+(n===1?' original photo':' original photos'):'Guide edition · '+p.dishes.length+(p.dishes.length===1?' priced item':' priced items'));
    }
    if(host.game&&!busy)button(body,'Game map & taxi',()=>host.go(p,true),'g-back');
    if(p.gates&&!busy){
      const gates=el(body,'div','g-gates');
      el(body,'p','g-sub','Entrances in Little Borough');
      body.append(gates);
      for(const gate of p.gates)button(gates,gate.label,()=>host.go({...p,approach:gate.approach,name:p.name+' · '+gate.label},true),'g-secondary');
    }
    const contact=el(body,'div','g-links');
    link(contact,'Google Maps',mapsListing(p));
    link(contact,'Street View',streetView(p));
    if(p.phone){
      const phone=p.phone.split(/[;,]/)[0].replace(/[^\d+]/g,'');
      if(/^\+?\d{7,15}$/.test(phone))link(contact,'Call '+phone,'tel:'+phone);
    }
    if(p.url&&p.url!==p.listing&&p.url!==p.menuUrl&&!/^https:\/\/www\.google\.com\/maps/.test(p.url))link(contact,'Website',p.url);
    if(p.menuUrl&&!p.dishes?.length)link(contact,'Menu source',p.menuUrl);
    if(p.listing)link(contact,p.cardUrl?'Menu photos · IndiaRestros':'IndiaRestros',p.listing);
    if(p.galleryUrl)link(contact,'Venue photos',p.galleryUrl);
    if(p.cuisine)el(body,'p','g-sub',p.cuisine);
    if(p.amenities?.length)el(body,'p','g-amenities',p.amenities.join(' · '));
    if(p.hoursNote)el(body,'p','g-sub',p.hoursNote);
    if(p.hours&&!p.temporarilyClosed){
      const hours=el(body,'details','g-info');
      el(hours,'summary','','Weekly hours');
      p.hours.forEach((window,i)=>{
        const row=el(hours,'div','g-hours');
        el(row,'b','',days[i]);el(row,'span','',window?window.replaceAll(',',', '):'Closed');
      });
      if(p.hoursChecked)el(hours,'p','',[p.hoursFrom,'Hours as of '+p.hoursChecked].filter(Boolean).join(' · '));
      if(p.hoursUrl)link(hours,'Hours source',p.hoursUrl);
    }else if(p.hoursUrl&&p.hoursUrl!==p.url&&p.hoursUrl!==p.menuUrl)link(contact,'Hours source',p.hoursUrl);
    if(p.dishes?.length)menu(body,p,match);
    else if(!p.menuItems?.length&&['Food','Cafés'].includes(p.group))
      el(body,'p','g-sub',p.cardUrl?'See the menu photos for prices.':'No verified item prices yet.');
    if(p.menuItems?.length){
      el(body,'h4','',p.dishes?.length?'More items':'On the menu');
      el(body,'p','g-sub',p.menuItems.join(' · '));
      el(body,'p','g-sub','Prices unavailable for these items.');
      if(p.extrasUrl)link(body,'Item source',p.extrasUrl,'g-back');
    }
    const occupants=directory.buildings.get(p.key);
    const siblings=(occupants||all).filter(peer=>peer!==p&&(occupants||
      !peer.key&&separation(p.approach,peer.approach)<2&&separation(p.pos,peer.pos)<25));
    if(siblings?.length){
      for(const delivery of [false,true]){
        const group=siblings.filter(peer=>!!peer.deliveryOnly===delivery);
        if(!group.length)continue;
        el(body,'h4','',delivery?'Delivery only':p.building?'Also at '+p.building:occupants?'In this building':'At this stop');
        const row=el(body,'div','g-neighbours');
        for(const peer of group)button(row,peer.name,()=>detail(peer,returnTo),'g-secondary');
      }
    }
    const info=el(body,'div','g-links');
    if(p.osm)link(info,'OpenStreetMap','https://www.openstreetmap.org/'+({n:'node',w:'way',r:'relation'})[p.osm[0]]+'/'+p.osm.slice(1));
    if(p.overture)link(info,'Overture Places','https://explore.overturemaps.org/?selectedFeatureId='+p.overture.slice(3));
    if(p.amenitiesUrl)link(info,'Amenity source',p.amenitiesUrl);
    if(p.survey)link(info,'Street research',linksToMore);
    if(p.listingDate)el(body,'p','g-sub','Listing updated · '+p.listingDate);
    if(p.checked)el(body,'p','g-sub','Guide checked · '+p.checked);
    else if(p.sourceDate&&!p.listingDate)el(body,'p','g-sub','Source date · '+p.sourceDate);
    credits(body);
    preview(p);
    show([p],{legs:[leg],featured:p});
  }
  function menu(body,p,match){
    const heading=el(body,'h4','','On the menu');
    const selection=match?.relevant?match.dish:null;
    const sources=menuSources(p);
    let source=sources.find(s=>s.items.includes(selection))||sources[0];
    let people=match?.people||1;
    const adjust=el(heading,'select');adjust.setAttribute('aria-label','Menu prices for');
    for(let i=1;i<=8;i++)adjust.add(new Option(i===1?'1 person':i+' people',i));
    if(people>8)adjust.add(new Option(people+' people',people));
    adjust.value=String(people);
    const tabs=el(body,'div','g-interests g-menu-sources');
    const switches=sources.length<2?[]:sources.map(s=>button(tabs,s.label+' · '+s.items.length,()=>{
      if(s!==source){source=s;choose();}
    }));
    const foot=el(body,'div','g-menu-note');
    const filters=el(body,'div','g-field g-menu-filters');
    const query=el(filters,'input');
    query.placeholder='Find a dish';query.setAttribute('aria-label','Find a dish on this menu');
    const category=el(filters,'select');category.setAttribute('aria-label','Menu section');
    const count=el(body,'p','g-sub');count.setAttribute('role','status');
    const list=el(body,'div','g-menu-list');
    const photos=el(body,'div','g-menu-credits');
    const section=d=>d.section||d.meal||'Other';
    const totals=[];
    function choose(){
      switches.forEach((b,i)=>b.setAttribute('aria-pressed',String(sources[i]===source)));
      foot.replaceChildren();
      const details=[source.note,source.date,'Prices may vary'].filter(Boolean).join(' · ');
      el(foot,'p','g-sub',details);
      const row=el(foot,'div','g-links');
      link(row,'Menu source',source.url);
      if(p.listedMenu&&source.url!==p.listedMenu.url&&source.items.some(d=>d.source)){
        if(p.listedMenu.detached){
          const credit=el(foot,'details','g-info');
          el(credit,'summary','','Menu data credit');
          el(credit,'p','','The data provider groups this menu under a different listing. Use the menu source above for this branch.');
          link(credit,'IndiaRestros source record',p.listedMenu.url);
        }else link(row,'Via IndiaRestros',p.listedMenu.url);
      }
      const sections=new Set(source.items.map(section));
      category.replaceChildren(new Option('All sections',''));
      for(const name of sections)category.add(new Option(name,name));
      category.hidden=sections.size<2;
      filters.hidden=source.items.length<12&&!query.value;
      render();
    }
    function render(expand=false){
      const phrase=fold(query.value),terms=phrase.split(' ');
      const items=source.items.filter(d=>!category.value||section(d)===category.value);
      const exact=phrase&&items.filter(d=>fold(d.name)===phrase);
      const dishes=exact.length?exact:items.filter(d=>terms.every(t=>fold(d.name).includes(t)));
      if(selection&&dishes.includes(selection))dishes.unshift(...dishes.splice(dishes.indexOf(selection),1));
      const shown=expand?dishes:dishes.slice(0,24);
      const seen=new Set();
      list.replaceChildren();photos.replaceChildren();totals.length=0;
      let group;
      for(const d of shown){
        if(d!==selection&&group!==section(d)&&source.items.length>=12){
          group=section(d);
          el(list,'h5','g-course',group);
        }
        const item=el(list,'div','g-dish'),photo=dishPhoto(d.name);
        if(selection===d)item.classList.add('g-match');
        if(photo){
          seen.add(photo);
          const img=el(item,'img');img.loading='lazy';img.width=60;img.height=48;
          img.alt=d.name+' illustration';img.src=assetURL(photo.file,import.meta.url);
        }
        const text=el(item,'div');
        el(text,'b','',d.name);
        const sub=el(text,'small','g-sub'),price=el(item,'strong');
        totals.push(()=>{
          const line=people>1?portions(d,people)+' × '+money(d.price):d.meal;
          const serves=d.servings>1&&!/\b(?:serves?|for)\b/i.test(d.name)?'Serves '+d.servings:'';
          sub.textContent=[line,serves,d.veg===true?'Vegetarian':d.veg===false?'Non-veg':''].filter(Boolean).join(' · ');
          price.textContent=money(costFor(d,people));
        });
      }
      adjust.onchange();
      count.textContent=dishes.length?
        [shown.length<dishes.length?shown.length+' of '+dishes.length+' items':dishes.length===1?'1 item':dishes.length+' items',
          seen.size?'Example photos':''].filter(Boolean).join(' · '):'No dishes match. Try another name or section.';
      if(shown.length<dishes.length)button(list,'Show all '+dishes.length+' items',()=>render(true),'g-secondary g-more-dishes');
      if(seen.size){
        const info=el(photos,'details','g-info');
        el(info,'summary','','Illustrative photos & credits');
        el(info,'p','','Example dishes. Actual servings vary by venue.');
        for(const photo of seen){
          const row=el(info,'div','g-links');
          link(row,photo.author,photo.source);
          if(photo.licenseUrl)link(row,photo.license,photo.licenseUrl);else el(row,'span','',photo.license);
        }
      }
    }
    adjust.onchange=()=>{people=Number(adjust.value);for(const update of totals)update();};
    query.oninput=category.onchange=()=>render();
    choose();
  }
  function showPlan(){
    begin('plan','plan');
    const block=el(panel,'form','g-form');
    el(block,'h3','','What should I do today?');
    const roundTrip=()=>origin==='Here'?'Walk from here and back.':'Round trip on foot from '+origin+'.';
    const coords=el(block,'p','g-sub',roundTrip());
    if(host.game&&separation(host.game.pos(),anchor.approach)>=4&&separation(host.game.pos(),anchor.approach)<850){
      select(block,'Start and finish',[['here','Your position'],['amar','Amar Paradigm']],origin==='Amar Paradigm'?'amar':'here',v=>{
        start=v==='amar'?anchor.approach:host.game.pos();
        origin=v==='amar'?'Amar Paradigm':'Here';
        coords.textContent=roundTrip();show();
      });
    }
    const form=planForm;
    const grid=el(block,'div','g-fields');
    const price=el(grid,'label','g-field','Group budget (₹)');
    const amount=el(price,'input');amount.type='number';amount.min=0;amount.max=100000;amount.required=true;
    amount.inputMode='numeric';amount.value=form.budget;
    amount.oninput=()=>form.budget=amount.valueAsNumber;
    select(grid,'People',Array.from({length:8},(_,i)=>[i+1,String(i+1)]),form.people,v=>form.people=+v);
    select(grid,'Available time',[[30,'30 minutes'],[45,'45 minutes'],[60,'1 hour'],[90,'1½ hours'],[120,'2 hours'],[180,'3 hours']],form.minutes,v=>form.minutes=+v);
    select(grid,'Food preference',[['','Any'],['veg','Vegetarian'],['nonveg','Non-vegetarian']],form.veg,v=>form.veg=v);
    const now=puneNow();
    if(form.date&&form.date<isoTime(now).slice(0,10))form.date='';
    const key=i=>isoTime(now+i*1440).slice(0,10);
    const date=select(grid,'Day',Array.from({length:7},(_,i)=>[key(i),i<2?['Today','Tomorrow'][i]:days[weekDay(now+i*1440)]]),form.date||key(0),v=>{form.date=v;update();});
    const clock=el(grid,'label','g-field','Start time (IST)');
    const hour=el(clock,'input');hour.type='time';hour.value=form.hour||isoTime(now).slice(11);hour.required=true;
    hour.onchange=()=>{form.hour=hour.value;update();};
    radiusPicker(block,form);
    const forecastLine=el(block,'p','g-weather');
    const when=()=>Date.parse(date.value+'T'+hour.value+':00Z')/60000;
    function update(){
      if(!hour.value)return;
      const t=when(),weather=weatherAt(t,forecast);
      forecastLine.hidden=!weather;
      if(weather)forecastLine.textContent='Baner forecast · '+weather.temp+'°C · '+weather.chance+'% chance of rain'+
        (weather.chance>=50||weather.temp>=33?' · Shorter walks preferred':'');
    }
    update();
    const group=el(block,'fieldset');
    el(group,'legend','','What sounds good?');
    const picks=el(group,'div','g-interests');
    for(const name of ['Coffee','Food','Work','Activities','Shops','Outdoors','Explore']){
      const pick=button(picks,name,()=>{
        if(form.interests.includes(name))form.interests=form.interests.filter(i=>i!==name);
        else form.interests.push(name);
        pick.setAttribute('aria-pressed',String(form.interests.includes(name)));
      });
      pick.setAttribute('aria-pressed',String(form.interests.includes(name)));
    }
    el(block,'p','g-sub','Up to three stops. The budget covers listed dishes. Check desk fees, activities and shopping separately. Explore stays outside.');
    const feedback=el(block,'p','g-feedback');feedback.setAttribute('role','status');
    const submit=el(block,'button','g-primary','Find a plan');submit.type='submit';
    block.onsubmit=e=>{
      e.preventDefault();
      if(!form.interests.length){feedback.textContent='Choose at least one interest.';return;}
      const time=when();
      if(time<puneNow()-2){feedback.textContent='Choose a later time or another day.';return;}
      const options={...form,start,origin,time,routes,forecast,weather:weatherAt(time,forecast),visited:readList(storage('visited'))};
      const choices=suggestPlans(all,options);
      if(!choices.length){feedback.textContent='No outing fits those hours and budget. Try a different start time or choose Explore.';return;}
      results({choices,options,plan:choices[0],next:0});
    };
    credits(block);show();
  }
  function results(trip){
    begin('plan','itinerary');selection=trip;
    const {plan,choices,options}=trip;
    const active=outing===trip;
    const block=el(panel,'div','g-detail');
    previous(block,active?'New plan':'Edit plan',()=>{outing=undefined;showPlan();});
    el(block,'h3','',plan.stops.map(s=>s.interest).join(' + '));
    const stats=el(block,'div','g-stats');
    el(stats,'strong','',plan.stops.some(s=>s.dish)?money(plan.total)+' / '+money(options.budget):'No food ordered');
    el(stats,'span','',plan.duration+' min · '+options.people+(options.people===1?' person':' people'));
    el(block,'p','g-sub',days[weekDay(options.time)]+' · '+isoTime(options.time).slice(0,10)+' · Pune time');
    const cards=el(block,'div','g-route');
    el(cards,'b','',timeLabel(options.time)+' · '+options.origin);
    for(const [i,stop] of plan.stops.entries()){
      const leg=plan.legs[i];
      el(cards,'p','g-walk',distanceText(leg));
      const card=button(cards,'',()=>detail(stop.p,()=>results(trip),{relevant:true,dish:stop.dish,people:options.people}),'g-stop');
      el(card,'b','g-num',active&&trip.next>i?'✓':String(i+1));
      const text=el(card,'div');
      el(text,'b','',stop.p.name);
      el(text,'span','g-sub',timeLabel(stop.begin)+' – '+timeLabel(stop.end));
      if(stop.dish){
        el(text,'span','',portions(stop.dish,options.people)+' × '+stop.dish.name+' · '+money(stop.cost));
        el(text,'small','g-sub',priceLabel(stop.p,stop.dish));
      }else el(text,'span','g-sub',({Explore:'Exterior visit',Activities:'Visit the venue · check availability and fees',
        Work:'Workspace visit · check desk availability and fees',Outdoors:stop.exterior?'Garden frontage · exterior only':'Garden walk'})[stop.interest]||'Browse the shops');
      card.insertAdjacentHTML('beforeend',icon('next'));
    }
    el(cards,'p','g-walk',distanceText(plan.legs.at(-1)));
    el(cards,'b','',timeLabel(options.time+plan.duration)+' · Back at '+(options.origin==='Here'?'your starting point':options.origin));
    el(block,'p','g-sub','Food estimate before extras. Shopping, desk fees and admission costs aren’t included.');
    const actions=el(block,'div','g-actions');
    const step=plan.stops[trip.next];
    const busy=host.game?.racing()||host.game?.s.taxi||host.game?.s.bus||host.game?.s.metro||host.game?.s.passenger;
    if(!busy){
      if(step)button(actions,active?'Go to stop '+(trip.next+1):'Try in game',()=>{outing=trip;host.go(step.p);},'g-primary','map');
      else button(actions,'Return to start',()=>{
        outing=undefined;
        host.go({name:options.origin==='Here'?'Starting point':options.origin,pos:options.start,approach:options.start});
      },'g-primary','map');
    }
    if(!active&&choices.length>1)button(actions,'Another plan',()=>results({...trip,plan:choices[(choices.indexOf(plan)+1)%choices.length]}),'g-secondary');
    show(plan.stops.map(s=>s.p),{legs:plan.legs,start:options.start,origin:options.origin});
  }
  dialog.oncancel=e=>{
    if(backView){e.preventDefault();backView();}
  };
  return {open,near,arrived,directory,connect,frontage,close(){clearInterval(timer);onMinute=undefined;chart.close();}};
}
