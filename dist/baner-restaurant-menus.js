import {restaurants,restaurantDate} from './baner-restaurant-data.js';
import {updates as centrePrices} from './baner-prices-centre.js';
import {updates as middlePrices} from './baner-prices-middle.js';
import {updates as outerPrices} from './baner-prices-outer.js';
import {updates as menuCards} from './baner-prices-cards.js';

export const priceUpdates=[...centrePrices,...middlePrices,...outerPrices,...menuCards];

// Keep outlet-specific, first-hand information (including discontinuities
// in service and local closures). Never spread a chain menu across branches.
const sameItem=d=>d.name.toLowerCase().replace(/[^\p{L}\d]/gu,'')+'|'+d.price;
function menuLabel(url){
  if(!url)return 'Selected dishes';
  const host=new URL(url).hostname.replace(/^www\./,'');
  return {'swiggy.com':'Swiggy','district.in':'District','zomato.com':'Zomato','magicpin.in':'Magicpin',
    'indiarestros.com':'IndiaRestros','justdial.com':'Justdial','google.com':'Menu card'}[host]||'Restaurant';
}
export function priceLabel(p,dish){
  return dish?.source||p.priceNote||'Menu estimate';
}
export function menuSources(p){
  const listed=p.listedMenu;
  const primary={label:menuLabel(p.menuUrl),note:p.priceNote,url:p.menuUrl,items:p.dishes,
    date:/undated/i.test(p.priceNote)?undefined:p.dishes.every(d=>d.priceChecked)?p.dishes[0].priceChecked:p.checked};
  if(!listed)return [primary];
  const imported={label:listed.source||'IndiaRestros',note:listed.source+' menu',date:listed.date,
    url:listed.sourceUrl||listed.url,items:p.dishes};
  if(listed.combined)return [{...imported,note:p.delivery?imported.label+' delivery menu':imported.note}];
  primary.items=p.dishes.filter(d=>!d.source);
  imported.items=p.dishes.filter(d=>d.source);
  return [primary,imported].filter(source=>source.items.length);
}
export function applyRestaurant(place,record){
  const {menu}=record;
  if(!record.detached){
    place.listing=record.url;
    place.listingDate=record.date;
  }
  place.listingId=record.ref;
  place.mapsId??=record.mapsId;
  place.sourceDate??=record.date;
  if(!place.hours&&!place.temporarilyClosed&&record.hours){
    place.hours=record.hours;
    place.hoursUrl=record.hoursUrl||record.url;
    place.hoursChecked=record.date;
    place.hoursFrom=record.hoursFrom;
  }
  if(record.pages?.length){
    place.cardUrl=record.url;
    place.menuPages=record.pages;
  }
  if(!menu)return;
  const previous=place.dishes||[];
  const viaListing=place.menuUrl?.startsWith(record.url);
  const sameSource=viaListing||place.menuUrl===menu.sourceUrl;
  // A complete menu supersedes earlier samples from that exact listing.
  // Keep verified serving sizes and tags on matching dishes. Independent
  // lists, e.g. a counter menu and a delivery app, get separate tabs.
  const covered=new Map(previous.map(item=>[sameItem(item),item]));
  const more=[];
  for(const [section,items] of menu.sections)for(const [name,price,veg,meal] of items){
    const dish={name,price,section,meal,source:menu.source||'IndiaRestros'};
    const prior=covered.get(sameItem(dish));
    if(veg!==null)dish.veg=veg;
    if(prior&&sameSource){
      if(prior.meal)dish.meal=prior.meal;
      if(prior.veg!=null&&dish.veg==null)dish.veg=prior.veg;
      if(prior.servings)dish.servings=prior.servings;
    }
    more.push(dish);
  }
  if(!more.length&&!sameSource)return;
  place.dishes=sameSource?more:previous.concat(more);
  place.menuUrl??=menu.sourceUrl||menu.url;
  place.listedMenu={source:menu.source,sourceUrl:menu.sourceUrl,url:menu.url,date:menu.date,
    detached:record.detached,combined:sameSource||!previous.length};
  if(!previous.length)place.priceNote=(menu.source||'IndiaRestros')+' menu';
}

// The data file is separate from hand-authored game pins. Unreviewed API
// results cannot be silently attached to whichever branch has the same name.
export function addRestaurants(rows,alias){
  for(const entry of restaurants){
    const id=alias.get(entry.id)||entry.id;
    if(entry.place)rows.set(id,{...entry.place,id,checked:restaurantDate});
  }
  for(const {id,...facts} of priceUpdates){
    const place=rows.get(alias.get(id)||id);
    if(place)Object.assign(place,facts);
  }
  for(const entry of restaurants){
    const place=rows.get(alias.get(entry.id)||entry.id);
    if(place)applyRestaurant(place,entry);
  }
}
