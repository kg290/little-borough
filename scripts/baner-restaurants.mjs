// Build the offline restaurant catalogue from reviewed public branch IDs.
// All prices and menu sections are facts. Photos and descriptions stay on
// the publisher's site. The guide links to both the listing and its source.
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {restaurantAPI,validId} from './baner-restaurant-api.mjs';
import {reviewedPages} from './baner-menu-pages.mjs';
import {weeklyHours} from './baner-nearby.mjs';

const kinds={'fast-food':'fast_food',restaurant:'restaurant',cafe:'cafe',bar:'bar',sweets:'confectionery',
  bakery:'bakery','food-court':'food_court','cloud-kitchen':'restaurant'};
const amenityNames={takeaway:'Takeaway',delivery:'Delivery',air_conditioning:'Air conditioning',outdoor_seating:'Outdoor seating'};
const label={osm:'OpenStreetMap',website:'Restaurant website',owner:'Restaurant',zomato:'Zomato',swiggy:'Swiggy',
  magicpin:'Magicpin',overture:'Overture Maps',google:'Google Maps'};
const clean=str=>str?.replace(/\s+/g,' ').trim();
const publicLink=url=>/^https:\/\//i.test(url)?url:undefined;
// The provider has paired these menus with a different place card. Only
// reuse the reviewed source, never adopt the other outlet's hours or pin.
const detachedMenus={
  'IRR-0CTJE7FWHA':'https://www.zomato.com/pune/chens-chinese-balewadi/order',
  'IRR-2E3Y4D0CR5':'https://www.zomato.com/pune/matoshri-biryani-house-and-thali-balewadi/order',
  'IRR-4T20RBMG7T':'https://www.zomato.com/pune/mr-henry-american-fried-chicken-1-baner/order',
  'IRR-FNQPAW02AB':'https://www.zomato.com/pune/the-good-bowl-balewadi/order',
  'IRR-H90ND12CMZ':'https://thecitybarbecue.com/our-menu.html',
  'IRR-Z28M124SMK':'https://www.zomato.com/pune/toast-office-by-soy-affair-baner/order',
  'IRR-2D7QBHNBGK':'https://www.zomato.com/pune/gong-baner/order'
};
// Unrelated or explicitly marked sample menus on otherwise valid listings.
const ignoreCards=new Set(['IRR-N86A04NGBF','IRR-ZAWQ2DZ9FB','IRR-C35GY4QC1Y','IRR-FJM3D7Q1MF']);
export function reviewOf(...rings){
  const ids=new Map(),targets=new Map();
  for(const ring of rings){
    for(const group of ['matches','additions','omit']){
      for(const [source,value] of Object.entries(ring[group]||{})){
        if(!validId(source)||ids.has(source)||!value)throw Error('Invalid or repeated review '+source);
        if(group==='additions'?(typeof value!=='object'||Array.isArray(value)):typeof value!=='string'||!value.trim())
          throw Error('Invalid '+group+' record '+source);
        const id=group==='omit'?undefined:group==='matches'?value:'ir-'+source.slice(4).toLowerCase();
        if(id&&targets.has(id))throw Error('Two sources for '+id+': '+source+' and '+targets.get(id));
        if(id)targets.set(id,source);
        const {detached,skipMenu,...place}=group==='additions'?value:{};
        ids.set(source,{id,extra:group==='additions'?place:null,reason:group==='omit'?value:null,
          detached:detached||ring.detached?.includes(source),skipMenu});
      }
    }
  }
  return ids;
}

// Only explicit section / dish clues feed the meal filters. Leave extras,
// sauces, water, supplements, alcohol and ambiguous items out of meal plans.
export function mealFor(section,dish){
  const title=(section+' '+dish).toLowerCase();
  if(/\b(add[ -]?ons?|extras?|accompaniments?|dips?|sauces?|chutneys?|papads?|packaged water|bottled water|beer|wine|whisky|whiskey|alcohol|vodka|rum|gin|cocktails?|liqueur)\b/.test(title))return '';
  if(/\b(desserts?|sweets?|ice ?creams?|kulfi|cakes?|pastr(y|ies)|tiramisu|brownies?|sundaes?|gelato|halwa|jamun|kheer|waffles?|cookies?|cheesecakes?|mousse)\b/.test(title))return 'Dessert';
  if(/\bsoups?\b/.test(title))return 'Snack';
  if(/\b(drinks?|beverages?|teas?|chai|coffee|espresso|cappuccino|latte|americano|shakes?|milkshakes?|juices?|coolers?|smoothies|smoothie|mojito|f(rappe|rappuccino)|lassi|mocha|chaas|soda|buttermilk|lemonade|mocktails?)\b/.test(title))return 'Drink';
  if(/\b(breakfast|nashta|idlis?|dos[aei]s?|uttap+ams?|upma|pohe?|poha|sabudana khichdi|med[uh] vada)\b/.test(title))return 'Breakfast';
  if(/\b(snacks?|starters?|fries|momos?|samos[ae]s?|sandwich(es)?|appeti[sz]ers?|rolls?|wraps?|puffs?|chaats?|tikkas?|vada pav|wada pav|garlic bread|salads?|soups?)\b/.test(title))return 'Snack';
  if(/\b(lunch|dinner|main course|mains|meals?|thalis?|biryani|biriyani|curr(y|ies)|rice|bowls?|noodles?|pasta|pizzas?|burgers?|parathas?|misal|pav bhaji|kebabs?|kabab|sabzi|dal|pulao|kulcha)\b/.test(title))return 'Main';
  return '';
}

export function menuSections(menu){
  const seen=new Set();
  const output=[];
  for(const s of menu.sections){
    const section=clean(s.name)||'Other',items=[];
    for(const item of s.items){
      const name=clean(item.name);
      if(!name||/^(?:parcel|packaging|delivery|packing) charges?\b/i.test(name)||!Number.isFinite(item.price)||item.price<.01)continue;
      const price=+item.price.toFixed(2);
      const key=[section.toLowerCase(),name.toLowerCase(),price,item.veg].join('|');
      if(seen.has(key))continue;
      seen.add(key);
      items.push([name,price,typeof item.veg==='boolean'?item.veg:null,mealFor(section,name)]);
    }
    if(items.length)output.push([section,items]);
  }
  return output;
}

const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
export function schedule(details){
  const direct=weeklyHours(details.hours?.raw);
  if(direct)return direct;
  const parsed=details.hours_parsed;
  if(!Array.isArray(parsed)||parsed.length!==7||!parsed.every(day=>Array.isArray(day)&&day.every(pair=>
    Array.isArray(pair)&&pair.length===2&&pair.every(t=>Number.isInteger(t)&&t>=0&&t<=1440)&&pair[0]<1440&&pair[0]!==pair[1])))return;
  if(parsed.some(d=>d.length))return parsed.map(day=>day.map(([a,b])=>clock(a)+'-'+clock(b)).join(','));
}
export function compileBranch(row,review,details,menu){
  if(!review?.id||details.status!=='open')return;
  const [lon,lat]=details.geo?.coordinates||[];
  if(details.id!==row.id||details.name!==row.name||details.kind!==row.kind||lon!==row.lon||lat!==row.lat)
    throw Error('Mismatched branch or location '+row.id);
  if(menu&&(menu.restaurant!==row.id||menu.name!==row.name||menu.url!==row.url+'/menu'||
    menu.source!==details.menu?.src||menu.updated!==details.menu.updated||
    menu.sections.reduce((n,s)=>n+s.items.length,0)!==details.menu.items))throw Error('Mismatched menu '+row.id);
  const extra=review.extra;
  const source=src=>publicLink(details.sources?.find(s=>s.src===src)?.url);
  const mapsId=!review.detached&&details.sources?.find(s=>s.src==='google')?.id;
  const info={id:review.id,ref:row.id,url:row.url,date:details.updated?.slice(0,10),
    mapsId:/^ChI[\w-]{12,100}$/.test(mapsId)?mapsId:undefined};
  if(extra){
    const kind=kinds[row.kind];
    if(!kind)throw Error('Unknown restaurant type '+row.kind);
    const cuisine=details.cuisine_labels?.join(' · ')||undefined;
    const amenities=new Set((details.amenities||[]).map(a=>amenityNames[a]).filter(Boolean));
    for(const k of ['delivery','takeaway'])if(details.service?.[k]===true)amenities.add(amenityNames[k]);
    const address=clean(details.address?.street)||undefined;
    info.place=review.detached?{...extra}:{name:clean(row.name),kind,lat:row.lat,lon:row.lon,address,cuisine,
      amenities:amenities.size?[...amenities]:undefined,
      deliveryOnly:row.kind==='cloud-kitchen'||details.service?.delivery_only===true||undefined,...extra};
  }
  // Hours and pins already verified against the branch are preferred at join.
  if(details.hours&&!review.detached){
    info.hours=schedule(details);
    info.hoursFrom=label[details.hours.src]||details.hours.src;
    info.hoursUrl=source(details.hours.src);
  }
  if(menu&&!review.skipMenu){
    const sections=menuSections(menu);
    if(sections.length)info.menu={date:menu.updated?.slice(0,10),source:label[menu.source]||menu.source,
      sourceUrl:publicLink(menu.source_url)||source(menu.source),url:menu.url,sections};
  }
  if(details.pages?.length&&!review.detached&&!ignoreCards.has(row.id)){
    const pages=reviewedPages(details.pages,label);
    if(pages.length)info.pages=pages;
  }
  if(review.detached){
    if(!info.menu?.sourceUrl||info.menu.sourceUrl!==detachedMenus[row.id])throw Error('Unconfirmed menu source '+row.id);
    info.detached=true;
  }
  if(info.place&&(!info.place.name||!info.place.kind||!Number.isFinite(info.place.lat+info.place.lon)))
    throw Error('Missing restaurant information '+row.id);
  return info;
}

export async function collect(api,decisions){
  const found=await api.search(),published=[],unknown=[],unavailable=[];
  for(const row of found.values()){
    if(!decisions.has(row.id))unknown.push(row);
  }
  for(const [ref,decision] of decisions){
    if(!decision.id)continue;
    const row=found.get(ref);
    if(!row){unavailable.push(ref);continue;}
    const details=await api.branch(ref);
    const menu=row.menu_items&&details.status==='open'&&!decision.skipMenu?await api.menu(ref):null;
    const branch=compileBranch(row,decision,details,menu);
    if(branch)published.push(branch);else unavailable.push(ref);
  }
  return {published,unknown,unavailable};
}

export async function reviews(){
  return reviewOf(...await Promise.all(['centre','middle','outer'].map(area=>import('./baner-restaurants-'+area+'.mjs'))));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2);
  const cache=args.includes('--cache')?args[args.indexOf('--cache')+1]:undefined;
  if(args.includes('--offline')&&!cache)throw Error('Use --cache with --offline');
  const api=restaurantAPI({cache,offline:args.includes('--offline')});
  const decisions=await reviews();
  const {published,unknown,unavailable}=await collect(api,decisions);
  if(unknown.length)console.log('New candidates',unknown.map(p=>[p.id,p.name]));
  if(unavailable.length)throw Error('Recheck missing or closed outlets before replacing the directory: '+unavailable.join(', '));
  if(!published.length)throw Error('No reviewed venues in the response');
  const menus=published.filter(b=>b.menu);
  console.log('Reviewed',decisions.size,'published',published.length,'new',published.filter(p=>p.place).length,
    'menus',menus.length,'prices',menus.reduce((n,b)=>n+b.menu.sections.reduce((s,[,items])=>s+items.length,0),0));
  const date=new Date(Date.now()+330*60000).toISOString().slice(0,10);
  const js='// Generated from reviewed IndiaRestros IDs. Source and attribution links live on the cards.\n'+
    'export const restaurantDate='+JSON.stringify(date)+';\nexport const restaurants=[\n'+
    published.sort((a,b)=>a.id.localeCompare(b.id,'en')).map(b=>JSON.stringify(b)).join(',\n')+'\n];\n';
  if(!args.includes('--check'))await writeFile(new URL('../dist/baner-restaurant-data.js',import.meta.url),js);
}
