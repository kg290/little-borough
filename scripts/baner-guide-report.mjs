// Rebuild the audit from the same directory and paths used by the game.
// node scripts/baner-guide-report.mjs <output-directory>
import {writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {guideSnapshot} from './baner-guide-snapshot.mjs';
import {mapsListing} from '../dist/baner-maps-links.js';
import {streetViews,streetKey} from '../dist/baner-guide-views.js';
import {menuSources} from '../dist/baner-restaurant-menus.js';
import {bookEditions} from '../dist/baner-menu-book.js';
import {walks} from '../dist/baner-guide.js';

const dir=process.argv[2];
if(!dir)throw Error('Supply a folder for the guide exports.');
await mkdir(dir,{recursive:true});
const {guide:{all,byId},paths}=guideSnapshot();
const routes=walks(paths),origin=byId.get('w359567759').approach;
const food=p=>['Food','Cafés'].includes(p.group);
const yes=b=>b?'Yes':'';
const total=(list,items)=>list.reduce((n,p)=>n+(p[items]?.length||0),0);
const at=list=>list.map(p=>streetViews[streetKey(p)]).filter(Boolean).length;
const summary=[300,500,700].map(radius=>{
  const list=all.filter(p=>p.radius<=radius),count=f=>list.filter(f).length;
  return {radius,places:list.length,food:count(food),walkInFood:count(p=>food(p)&&!p.deliveryOnly&&!p.temporarilyClosed),
    hours:count(p=>p.hours&&!p.temporarilyClosed),foodHours:count(p=>food(p)&&p.hours&&!p.temporarilyClosed),priced:count(p=>p.dishes?.length),
    items:total(list,'dishes'),photoMenus:count(p=>p.menuPages?.length),pages:total(list,'menuPages'),
    entries:count(p=>p.entrance),fronts:at(list),buildings:new Set(list.map(p=>p.key).filter(Boolean)).size,
    pinned:count(p=>p.mapsId)};
});
console.table(summary);

function field(value){
  const s=String(value??'').replace(/[\r\n]+/g,' ');
  const plain=typeof value==='string'&&/^\s*[=+@-]/.test(s)?"'"+s:s;
  return '"'+plain.replaceAll('"','""')+'"';
}
async function write(name,rows){
  await writeFile(join(dir,name+'.csv'),'\uFEFF'+rows.map(row=>row.map(field).join(',')).join('\r\n')+'\r\n');
}
const places=[['Guide ID','Place','Type','Category','From Amar (m)','Game walk (m)','Walk (min)','Access','Building','In-game entrance','Game street preview','Latitude','Longitude','Address','Cuisine','Amenities','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','Hours source','Priced entries','Menu photos','Menu sources','Business link','Google Maps']];
const dishes=[['Guide ID','Place','From Amar (m)','Source','Section','Dish','Rupees','Vegetarian','Listed servings','Meal','Price note','Date on record','Menu link']];
const cards=[['Guide ID','Place','From Amar (m)','Page','Section','Credit','Original source','Photo link']];
const gap=[['Guide ID','Place','From Amar (m)','Access','Price list missing','Original photo missing','Weekly hours missing','Google Maps']];
for(const p of all){
  const path=routes(origin,p.approach),menus=p.dishes?.length?menuSources(p):[];
  const access=p.temporarilyClosed?'Temporarily closed':p.deliveryOnly?'Delivery only':'';
  const vi=streetViews[streetKey(p)];
  const key=[p.id,p.name,p.radius];
  places.push([p.id,p.name,p.kind,p.group,p.radius,path?.metres,path?.minutes,access,p.building,
    p.entrance?'Mapped approach':'Nearby walkable point',vi?.[0],p.lat,p.lon,p.address||p.location,
    p.cuisine,p.amenities?.join(' · '),...(!p.temporarilyClosed&&p.hours||Array(7).fill('')),p.hoursUrl,p.dishes?.length||0,
    p.menuPages?.length||0,menus.map(s=>s.url).join(' | '),p.url||p.listing,mapsListing(p)]);
  if(!food(p))continue;
  for(const s of menus)for(const d of s.items){
    dishes.push([...key,s.label,d.section,d.name,d.price,d.veg==null?'':d.veg?'Yes':'No',d.servings,d.meal,s.note,s.date,s.url]);
  }
  const photos=bookEditions(p).find(e=>e.photos);
  for(const [i,page] of (photos?.pages||[]).entries()){
    cards.push([...key,i+1,page.title,page.credit,photos.url,page.url]);
  }
  if(p.radius<=300&&(!menus.length||!photos||!p.hours)){
    gap.push([...key,access,yes(!menus.length),yes(!photos),yes(!p.hours),mapsListing(p)]);
  }
}
await write('amar-300m',places.filter((r,i)=>!i||r[4]<=300));
await write('amar-300m-food-gaps',gap);
await write('baner-places',places);
await write('baner-menu-prices',dishes);
await write('baner-menu-pages',cards);
await write('baner-coverage',[Object.keys(summary[0]),...summary.map(r=>Object.values(r))]);
