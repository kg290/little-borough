import {fold,separation} from './baner-guide-places.js';

// Minute values are local Pune wall time on the UTC calendar. IST has no DST.
export const puneNow=(ms=Date.now())=>Math.floor(ms/60000)+330;
export const dayStart=t=>Math.floor(t/1440)*1440;
export const isoTime=t=>new Date(t*60000).toISOString().slice(0,16);
export const weekDay=t=>(new Date(t*60000).getUTCDay()+6)%7;
export function timeLabel(t){
  const h=Math.floor(t/60)%24;
  return (h%12||12)+':'+String(t%60).padStart(2,'0')+(h<12?' am':' pm');
}
export function weatherAt(t,forecast){
  const hour=forecast[isoTime(t).slice(0,13)];
  if(hour)return {temp:hour[0],chance:hour[1]};
}
const minutes=time=>Number(time.slice(0,2))*60+Number(time.slice(3));
function periods(p,day){
  const index=weekDay(day);
  if(index===5&&p.closedSaturdays?.includes(Math.ceil(new Date(day*60000).getUTCDate()/7)))return [];
  const value=p.hours?.[index];
  if(!value)return [];
  return value.split(',').map(window=>{
    const [a,b]=window.trim().split('-').map(minutes);
    return [day+a,day+b+(b<=a?1440:0)];
  });
}
export function availability(p,time){
  if(p.temporarilyClosed)return {open:false,temporarilyClosed:true};
  if(p.deliveryOnly)return {deliveryOnly:true};
  if(!p.hours)return {};
  if(!p.closedSaturdays&&p.hours.every(day=>day==='00:00-24:00'))return {open:true,until:Infinity,always:true};
  const day=dayStart(time);
  const spans=[...periods(p,day-1440),...periods(p,day),...periods(p,day+1440)];
  let until;
  for(const [a,b] of spans){
    if(a>(until??time))return until?{open:true,until}:{open:false,next:a};
    if(b>time)until=Math.max(b,until||0);
  }
  return until?{open:true,until}:{open:false};
}

export function walks(paths){
  const cache=new Map();
  return (a,b)=>{
    const k=a+'>'+b;
    if(!cache.has(k)){
      const near=separation(a,b)<1;
      const path=near?[b]:paths.route(a,b);
      let metres=0,prev=a;
      for(const step of path){metres+=separation(prev,step);prev=step;}
      // Real map metres at 4.5 km/h. The playable avatar moves considerably faster.
      if(cache.size>=1800)cache.clear();
      cache.set(k,path.length?{points:[a,...path],metres:Math.round(metres),minutes:near?0:Math.ceil(metres/75)}:null);
    }
    return cache.get(k);
  };
}
const numbers={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,fifteen:15,twenty:20};
const amount=raw=>Number(raw)||numbers[raw];
const meals={breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',drinks:'Drink',drink:'Drink',snack:'Snack',snacks:'Snack',dessert:'Dessert'};
export function parseQuery(q,time){
  let input=fold(q.replace(/(\d),(\d{3})/g,'$1$2').replace(/₹/g,' rs '))
    .replace(/\bup south\b/g,'upsouth')
    .replace(/\b(?:biriyani|biryaani)\b/g,'biryani').replace(/\b(?:dosas|dosai)\b/g,'dosa')
    .replace(/\b(?:idly|idlis)\b/g,'idli').replace(/\b(?:bikes?|cycles?)\b/g,'bicycle');
  const f={};
  const take=(pattern,fn)=>{input=input.replace(pattern,(...args)=>{fn(...args);return ' ';});};
  // Parse units before "within 300" can be read as a group budget.
  take(/\b(?:(?:within|in|under|up to)\s+)?(\d+)\s*(?:m|metres?|meters?)\b(?:\s+(?:of|from|around)\s+amar(?: paradigm)?)?/,
    (_,n)=>{f.radius=Number(n);});
  take(/\b(?:menu (?:photos?|pages?|images?)|(?:photographed|photo) menus?)\b/,()=>{f.pages=true;});
  // Qualify a neighbourhood query without swallowing the name when someone
  // searches for Amar Paradigm itself or for a business in that building.
  take(/\b(?:near|around|by|close to|nearby)\s+(?:amar(?: paradigm)?|baner(?: road)?)\b/,()=>{f.walkIn=true;});
  take(/\b(?:nearby|near|walking|walk)\b/,()=>{f.walkIn=true;});
  take(/\b(?:cheap|cheapest|affordable)\b/,()=>{f.byPrice=true;});
  take(/\bmenus?\b/,()=>{f.menu=true;});
  take(/\b(?:under|upto|up to|below|within|max|less than)\s+(?:rs\s*)?(\d+)\b(?!\s*min)/,(_,n)=>{f.budget=+n;});
  take(/\brs\s*(\d+)\b/,(_,n)=>{f.budget=+n;});
  f.label=input.trim().replace(/\s+/g,' ');
  take(/\b(?:for|group of)\s+([1-9]\d?|one|two|three|four|five|six|seven|eight|nine|ten)\b(?:\s+people)?/,(_,n)=>{f.people=amount(n);});
  take(/\b(?:within\s+)?(\d+|one|two|three|four|five|six|ten|fifteen|twenty)\s*(?:minutes?|mins?)\b/,(_,n)=>{f.maxWalk=amount(n);});
  take(/\b(?:open\s+)?(?:after|at)\s+(\d{1,2})(?:\s+(\d{2}))?\s*(am|pm)\b/,(_,h,m,part)=>{
    f.at=dayStart(time)+(+h%12+(part==='pm'?12:0))*60+Number(m||0);f.open=true;
  });
  take(/\bopen(?: now)?\b/,()=>{f.open=true;});
  // Keep an intact dish name before interpreting words such as "breakfast"
  // as filters. The menu also contains dishes like English breakfast tea.
  f.phrase=input.trim().replace(/\s+/g,' ');
  take(/\b(non veg(?:etarian)?|nonveg|vegetarian|veg)\b/,(_,v)=>{f.veg=v.startsWith('non')?'nonveg':'veg';});
  take(/\b(breakfast|lunch|dinner|drinks?|snacks?|dessert)\b/,(_,m)=>{f.meal=meals[m];});
  take(/\b(food|restaurants?|cafes?|coffee shops?|shops?)\b/,(_,word)=>{
    f.group=word.startsWith('shop')?'Shops':word.startsWith('c')?'Cafés':'Food';
  });
  take(/\b(?:laptop friendly|laptop|working|work)\b/,()=>{f.work=true;});
  take(/\b(?:wi fi|wifi)\b/,()=>{f.wifi=true;});
  take(/\b(?:outdoor seating|outdoors?)\b/,()=>{f.outdoor=true;});
  take(/\b(?:car )?parking\b/,()=>{f.parking=true;});
  take(/\b(?:power sockets?|charging points?)\b/,()=>{f.power=true;});
  take(/\b(?:date|dates)\b/,()=>{f.group='Food';f.people??=2;f.walkIn=true;});
  f.tokens=input.split(/\s+/).filter(t=>t&&!/^(?:with|and|for|a|an|i|can|find|show|me|near|nearby|places?|of|the|to|walking|walk|suitable|people|in|around|have|get|please|where|pune)$/.test(t));
  return f;
}
function matchesDiet(item,veg){
  return !veg||item.veg===(veg==='veg');
}
function matchesMeal(d,meal){
  return !meal||d.meal===meal||d.meal==='Main'&&(meal==='Lunch'||meal==='Dinner');
}
const dishWords=new WeakMap();
function dishName(d){
  if(dishWords.has(d))return dishWords.get(d);
  const name=fold(d.name);
  const text=/\b(chai|tea|matcha)\b/.test(name)?name+(/^(?:irani |masala )?tea\b/.test(name)?' chai':' tea'):
    !/\bsoups?\b/.test(name)&&/\b(espresso|americano|macchiato|cappuccino|latte|mocha|flat white)\b/.test(name)?name+' coffee':name;
  dishWords.set(d,text);
  return text;
}
const menuTerms=new Set(['coffee','dosa','idli','pizza','chai','tea','samosa','sandwich','burger','biryani','thali','misal']);
// A side can be found on its own menu, but shouldn't win a lunch suggestion
// just because it's the cheapest thing in a main-course section.
const bread=/^(?:(?:plain|butter|garlic|cheese|tawa|tandoori?|whole|wheat|lac+c?h?a|lach+h?a|lach+h?edar|choora|rumali|maida|malabar|kerala|jowar|bajra|rice|single|jodi|\d+) )*(?:naans?|kulchas?|para[nt]+has?|rotis?|chapath?is?|pavs?|parottas?|bhaka?ris?|bread)\b/;
const side=/^(?:(?:plain|butter|steam(?:ed)?|jeera|indrayani|basmati|masala|roasted|fried|mixed|veg|boondi|onion|green|extra) )*(?:curd|dahi|raita|papads?|rice|pickles?|thecha|chutney|ketchup|(?:mineral|tonic|packaged) water|sambar|(?:thali|potato) bhaji)(?:$| \d| (?:plain|butter|regular|half|full|pcs?|wati|jodi|h f|butter roti)$)/;
function standalone(d){
  if(/^(?:extras?|sides?|add[ -]?ons?|accompaniments?|dips?|sauces?)\b/i.test(d.section||''))return false;
  const name=dishName(d);
  if(side.test(name)||/^(?:extra |add on |side of |choice of |veg parcel$|chicken parcel$)/.test(name))return false;
  return !bread.test(name)||/\b(?:with|combo|stuffed|thali|meal|paneer|chicken|mutton|bhaji|sabzi|dal|egg|pattice|aloo)\b/.test(name);
}
const includesTerm=(text,t)=>t==='tea'?/\btea\b/.test(text):t==='thali'?/\bthalis?\b/.test(text):text.includes(t);
const matchesItem=(dish,t)=>includesTerm(dishName(dish),t);
const itemIndex=new WeakMap();
function fullName(p,phrase){
  if(!p.dishes?.length||!phrase)return;
  if(!itemIndex.has(p.dishes)){
    const names=new Map();
    for(const dish of p.dishes){
      const key=fold(dish.name);
      if(!names.has(key))names.set(key,[]);
      names.get(key).push(dish);
    }
    itemIndex.set(p.dishes,names);
  }
  return itemIndex.get(p.dishes).get(phrase);
}
// Count people only when the menu says so. "4 pcs" has no serving size.
export function portions(dish,people){
  if(people===1)return 1;
  const size=dish.servings||amount(dish.name.match(/\b(?:serves?|for)\s+([2-9]|two|three|four|five|six|seven|eight|nine|ten)\b(?![-–]\d)/i)?.[1].toLowerCase())||1;
  return Math.ceil(people/size);
}
export const costFor=(dish,people)=>Math.round(dish.price*100)*portions(dish,people)/100;
const edible=p=>p.group==='Cafés'||p.group==='Food';
const words=new WeakMap();
const names=new WeakMap();
const nameKey=s=>fold(s).replaceAll(' ','');
function exactNames(all,q){
  if(!q)return;
  if(!names.has(all)){
    const index=new Map();
    for(const p of all)for(const name of [p.name,p.marathi,...(p.aliases||[])].filter(Boolean)){
      const k=nameKey(name);
      if(!index.has(k))index.set(k,new Set());
      index.get(k).add(p);
    }
    names.set(all,index);
  }
  return names.get(all).get(nameKey(q));
}
function searchable(p){
  if(!words.has(p)){
    // An address such as “Shree Capital, near KFC” belongs to Shree Capital.
    const address=p.address?.replace(/\b(?:near|opp|opposite|beside|next to|behind)\b[^,]*/gi,' ');
    const terms=[p.name,...(p.aliases||[]),p.kind,p.marathi,p.cuisine,address,p.location,p.building,p.group,...(p.amenities||[])];
    words.set(p,fold(terms.filter(Boolean).join(' ')));
  }
  return words.get(p);
}
function canWork(p){
  return p.kind==='coworking_space'||p.amenities?.some(a=>/laptop|work.friend/i.test(a));
}
export function searchGuide(all,opts){
  const {q='',time,start,routes}=opts;
  let selected=exactNames(all,q.trim());
  const f=selected?{tokens:[]}:parseQuery(q,time);
  // A branch name plus qualifiers (e.g. KFC open now) still identifies a
  // branch. Dishes such as “KFC style burger” belong to other restaurants.
  if(!selected&&f.tokens.length&&!f.tokens.every(t=>menuTerms.has(t)))
    selected=exactNames(all,f.phrase)||exactNames(all,f.tokens.join(' '));
  // Searching a building should also surface the businesses at that address.
  const blocks=new Set();
  if(selected){
    f.tokens=[];
    for(const p of selected){
      const complex=['commercial','building','apartments','residential'].includes(p.kind);
      const host=['hospital','hotel'].includes(p.kind)&&p.name===p.building;
      if(p.key&&(complex||host))blocks.add(p.key);
    }
  }
  const radius=Math.min(opts.radius??Infinity,f.radius??Infinity);
  const veg=f.veg||opts.veg,meal=f.meal||opts.meal,cap=f.budget??opts.budget;
  const people=f.people||opts.people||1,group=f.group||opts.group,at=f.at??time;
  const priced=Number.isFinite(cap)||meal||veg||f.byPrice;
  const visit=f.walkIn||f.maxWalk||opts.maxWalk||f.work||opts.work||priced;
  const beverage=f.tokens.length===1&&/^(?:coffee|chai|tea)$/.test(f.tokens[0]);
  const main=meal==='Lunch'||meal==='Dinner';
  const namedDish=f.tokens.length===1&&menuTerms.has(f.tokens[0]);
  const original=fold(q);
  const out=[];
  for(const p of blocks.size?all:selected||all){
    if(blocks.size&&!blocks.has(p.key)&&!selected.has(p))continue;
    if(p.radius>radius)continue;
    if((opts.pages||f.pages)&&!p.menuPages?.length)continue;
    // Words such as "open", "café" or "veg" can be part of a dish name.
    // A literal item still has to pass every explicit filter in the UI.
    const direct=!selected&&fullName(p,original);
    const literal=direct||(!selected&&(fullName(p,f.label)||fullName(p,f.phrase)));
    const category=literal?opts.group:group;
    if(category==='Food'?!edible(p):category&&category!==p.group)continue;
    if(opts.prices&&!p.dishes?.length)continue;
    if(opts.walkIn&&(p.deliveryOnly||p.temporarilyClosed))continue;
    if(!selected&&!direct&&visit&&(p.deliveryOnly||p.temporarilyClosed))continue;
    if(f.menu&&!selected&&!edible(p))continue;
    if((f.work||opts.work)&&!canWork(p))continue;
    if((f.wifi||opts.wifi)&&!p.amenities?.includes('Wi-Fi'))continue;
    if((opts.outdoor||f.outdoor)&&!p.amenities?.includes('Outdoor seating'))continue;
    if((opts.parking||f.parking)&&p.kind!=='parking'&&!p.amenities?.includes('Parking'))continue;
    if((opts.power||f.power)&&!p.amenities?.includes('Power sockets'))continue;
    const state=availability(p,at);
    if((f.open&&!literal||opts.open)&&!state.open)continue;
    const rest=f.tokens.filter(t=>!includesTerm(searchable(p),t));
    const specific=f.tokens.filter(t=>menuTerms.has(t)||rest.includes(t)||p.dishes?.some(d=>matchesItem(d,t))||
      p.menuItems?.some(name=>includesTerm(fold(name),t)));
    // A name-only listing can satisfy a search, never a price or diet filter.
    // Every dish term has to belong to the same menu item.
    const unpriced=!priced&&specific.length?p.menuItems?.find(name=>specific.every(t=>includesTerm(fold(name),t))):undefined;
    const budget=direct?opts.budget:cap;
    const dishes=(literal||p.dishes||[]).filter(d=>matchesDiet(d,literal?opts.veg:veg)&&matchesMeal(d,literal?opts.meal:meal)&&
      (!Number.isFinite(budget)||costFor(d,people)<=budget)&&(literal||
      (!beverage||d.meal==='Drink')&&(!(main||namedDish||!specific.length&&priced)||standalone(d))&&
      specific.every(t=>matchesItem(d,t))));
    if((priced||literal||rest.length&&!unpriced)&&!dishes.length)continue;
    const walk=routes(start,p.approach);
    if((f.maxWalk||opts.maxWalk)&&(!walk||walk.minutes>(f.maxWalk||opts.maxWalk)))continue;
    const exact=f.tokens.length&&fold(p.name).includes(f.tokens.join(' '));
    const match=dishes.filter(d=>f.tokens.length&&f.tokens.every(t=>matchesItem(d,t)));
    const candidates=match.length?match:dishes;
    const featured=!f.tokens.length&&!meal?candidates.filter(d=>d.meal&&standalone(d)):candidates;
    const primary=!f.tokens.length&&!meal&&featured.filter(d=>p.group==='Cafés'?d.meal==='Drink':d.meal!=='Drink'&&d.meal!=='Dessert');
    const mains=primary?.length&&p.group==='Food'&&!f.byPrice&&primary.filter(d=>/^(?:Lunch|Dinner|Main)$/.test(d.meal));
    const options=mains?.length?mains:primary?.length?primary:featured.length?featured:candidates;
    const dish=options.reduce((a,b)=>!a||costFor(b,people)<costFor(a,people)?b:a,undefined);
    const relevant=!!(priced||specific.length||match.length||literal);
    out.push({p,state,dish,unpriced,walk,people,at,queryTime:f.at,relevant,
      score:selected?.has(p)?5:literal?4:exact?3:match.length?2:p.temporarilyClosed?-2:p.deliveryOnly?-1:relevant&&(dish||unpriced)?1:0});
  }
  return out.sort((a,b)=>(f.byPrice&&costFor(a.dish,people)-costFor(b.dish,people))||b.score-a.score||
    (a.walk?.metres??Infinity)-(b.walk?.metres??Infinity));
}

// Keep the lowest price in each meal category. A cheaper snack can still
// leave enough in the group budget for another stop.
const stayMinutes={Explore:10,Outdoors:20,Activities:30,Food:25,Work:40,Coffee:15,Shops:15};
function choices(p,interest,options){
  if(p.temporarilyClosed||p.deliveryOnly)return;
  const {budget,people,veg,time,minutes}=options;
  const food=edible(p);
  switch(interest){
    case 'Food':case 'Coffee':if(!food)return;break;
    case 'Work':if(!canWork(p))return;break;
    case 'Shops':if(p.group!=='Shops')return;break;
    case 'Explore':if(p.kind!=='commercial'&&p.kind!=='park')return;break;
    case 'Outdoors':if(p.kind!=='park'&&p.kind!=='garden')return;break;
    case 'Activities':
      if(p.group!=='Activities'||!['sports_centre','fitness_centre','arts_centre','amusement_arcade','gym'].includes(p.kind))return;
      break;
    default:return;
  }
  const stay=stayMinutes[interest];
  const exterior=interest==='Explore'||interest==='Outdoors'&&!p.hours;
  if(!exterior){
    const opening=availability(p,time);
    if(!opening.open&&(opening.next==null||opening.next+stay>time+minutes))return;
  }
  if(!food)return {p,interest,stay,exterior,quotes:[{cost:0}]};
  const drink=interest!=='Food';
  const diet=drink&&veg==='nonveg'?'':veg;
  const cheapest=new Map();
  for(const dish of p.dishes||[]){
    const {meal}=dish;
    if(!meal||meal==='Dessert'||drink!==(meal==='Drink')||!matchesDiet(dish,diet)||!standalone(dish))continue;
    if(!Number.isFinite(dish.price)||dish.price<=0)continue;
    if(drink&&/\b(?:soups?|mocktails?|cocktails?|martini)\b/i.test(dish.name+' '+(dish.section||'')))continue;
    if(interest==='Coffee'&&!/\bcoffee\b/.test(dishName(dish)))continue;
    const cost=costFor(dish,people);
    if(cost<=budget&&cost<(cheapest.get(meal)?.cost??Infinity))cheapest.set(meal,{dish,cost});
  }
  if(cheapest.size)return {p,interest,stay,quotes:[...cheapest.values()].sort((a,b)=>a.cost-b.cost)};
}
export function suggestPlans(all,opt){
  const {start,routes,time,minutes,budget,people,interests,weather,forecast,radius}=opt;
  if(!Number.isFinite(time)||!Number.isFinite(minutes)||!Number.isFinite(budget)||budget<0||minutes<=0||
      !Number.isInteger(people)||people<1||!interests?.length)return [];
  const visited=new Set(opt.visited),limit=time+minutes;
  const places=all.filter(p=>(radius==null||p.radius<=radius)&&separation(start,p.approach)>=2);
  const direct=(a,b)=>Math.ceil(separation(a,b)/75);
  const firstHour=Math.floor(time/60);
  const outlook=[];
  for(let h=Math.ceil(limit/60)-1;h>=firstHour;h--){
    const w=forecast&&weatherAt(h*60,forecast)||weather;
    const wet=w?.chance>=50,hot=w?.temp>=33;
    const following=outlook[h-firstHour+1];
    const until=following?.wet===wet&&following.hot===hot?following.until:(h+1)*60;
    outlook[h-firstHour]={wet,hot,weight:wet||hot?3:1,until};
  }
  const conditions=t=>outlook[Math.floor(t/60)-firstHour];
  const minWeight=Math.min(...outlook.map(w=>w.weight));
  function walkingCost(at,length){
    let loss=0;
    while(length>0){
      const segment=Math.min(length,60-at%60);
      loss+=segment*conditions(at).weight;
      at+=segment;length-=segment;
    }
    return loss;
  }
  function penalty(stop,w){
    const {p,exterior,interest}=stop;
    return (visited.has(p.id)?12:0)+(p.delivery?5:0)
      +((exterior||interest==='Outdoors')&&w.wet?18:0)
      +(w.hot&&!p.amenities?.includes('Air conditioning')?3:0);
  }
  const pools=[];
  for(const type of new Set(interests)){
    const list=places.map(p=>choices(p,type,opt)).filter(Boolean);
    if(!list.length)continue;
    for(const stop of list){
      stop.home=direct(stop.p.approach,start);
      stop.loss=Math.min(...outlook.map(w=>penalty(stop,w)));
    }
    pools.push({list,stay:list[0].stay,cost:Math.min(...list.map(s=>s.quotes[0].cost))});
  }
  const picked=[];
  const rank=(a,b)=>b.score-a.score||a.total-b.total||a.duration-b.duration;
  const used=new Set(),covered=new Set();
  let winner;
  // Search longest outings first. Straight-line distances at the guide's
  // 75 m/min are only lower bounds. Every accepted leg uses the street route.
  function next(prev,remaining,need){
    const {stops,total,legs,at,here,score}=prev;
    for(const pool of remaining){
      const rest=remaining.filter(p=>p!==pool);
      const reserve=key=>rest.map(p=>p[key]).sort((a,b)=>a-b).slice(0,need-1).reduce((a,b)=>a+b,0);
      const extra=reserve('stay'),spend=reserve('cost'),potential=score+100*need-reserve('loss');
      const longest=(need-1)*Math.max(0,...rest.map(p=>p.stay));
      for(const candidate of pool.list){
        const {p,stay,interest,exterior,quotes,home,loss,repeat}=candidate;
        if(Math.round((total+quotes[0].cost+spend)*100)/100>budget||
           stops.some(s=>s.p.id===p.id||separation(s.p.approach,p.approach)<2||
             s.p.key&&p.key===s.p.key&&(interest==='Explore'||s.interest==='Explore')))continue;
        const outward=direct(here,p.approach);
        if(at+outward+Math.max(need,home)+stay+extra>limit)continue;
        if(winner){
          const left=potential-loss-repeat-winner.score;
          const homeMinutes=need===1&&candidate.back?candidate.back.minutes:Math.max(need,home);
          // If even the slowest competitive route finishes within this forecast,
          // its remaining walk is subject to the same rain or heat.
          const w=conditions(at);
          const weight=at+longest+stay+left<=w.until?w.weight:minWeight;
          if(walkingCost(at,outward)+homeMinutes*weight>left)continue;
        }
        if(need===1&&candidate.back===undefined)candidate.back=routes(p.approach,start);
        if(need===1&&!candidate.back)continue;
        const journey=routes(here,p.approach);
        if(!journey)continue;
        const begin=at+journey.minutes,end=begin+stay;
        if(end+extra+need>limit)continue;
        if(!exterior){
          const opening=availability(p,begin);
          if(!opening.open||opening.until<end)continue;
        }
        const points=score+100-repeat-penalty(candidate,conditions(begin))-walkingCost(at,journey.minutes);
        // Meal tags are a ranking preference. Only listed hours govern access.
        const hour=begin%1440/60;
        const meal=hour<11?'Breakfast':hour<17?'Lunch':'Dinner';
        for(const {dish,cost} of quotes){
          const nextTotal=Math.round((total+cost)*100)/100;
          if(Math.round((nextTotal+spend)*100)/100>budget)break;
          const preferred=interest!=='Food'||matchesMeal(dish,meal);
          if(!preferred&&dish!==quotes[0].dish)continue;
          const stop={p,interest,stay,exterior,dish,cost,begin,end};
          const path={stops:[...stops,stop],total:nextTotal,legs:[...legs,journey],at:end,here:p.approach,score:points-(preferred?0:4)};
          if(need>1)next(path,rest,need-1);
          else{
            if(picked.some(t=>t.stops.every(s=>path.stops.some(v=>v.p.id===s.p.id))))break;
            const back=candidate.back;
            if(end+back.minutes>limit)break;
            const plan={...path,legs:[...path.legs,back],duration:end+back.minutes-time,
              score:path.score-walkingCost(end,back.minutes)};
            if(!winner||rank(plan,winner)<0)winner=plan;
          }
          if(preferred)break;
        }
      }
    }
  }
  for(let n=Math.min(3,pools.length);n>0&&!picked.length;n--){
    // Rerank each alternative so comparable walks offer genuinely different stops.
    while(picked.length<3){
      winner=undefined;
      for(const pool of pools){
        for(const s of pool.list)s.repeat=(used.has(s.p.id)?3:0)+(covered.has(s.interest)?1:0);
        pool.list.sort((a,b)=>2*(a.home-b.home)+(a.loss+a.repeat)-(b.loss+b.repeat));
        pool.loss=Math.min(...pool.list.map(s=>s.loss+s.repeat));
      }
      next({stops:[],total:0,legs:[],at:time,here:start,score:0},pools,n);
      if(!winner)break;
      picked.push(winner);
      for(const s of winner.stops){used.add(s.p.id);covered.add(s.interest);}
    }
  }
  return picked;
}
