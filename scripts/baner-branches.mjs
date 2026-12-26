// Only first-party locator pages with a published branch address. Delivery
// listings and editorial menu data have their own independent source dates.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {menuFacts} from '../dist/baner-menu-facts.js';
import {branchFacts} from '../dist/baner-guide-places.js';

const branches=[
  ['n2605733302','Tiara Building'],
  ['n10259378215','Panchshil Business Park 2'],
  ['n9348284341','Balewadi High Street'],
  ['n12864105793','Amar Sadanand Tech Park'],
  ['ov-67bcd3bb-3a20-4ec2-9c79-ce49551ef1d3','Tech Park Private Limited Balewadi'],
  ['n6116153862','Pride Gateway'],
  ['n10692810830','Baner Biz Bay',['Sunday']],
  ['ov-d5edbdb9-0518-4d0b-9278-8fa5763c7ecb','Ellora Pride',['Sunday']]
];
const weekdays=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function clock(value){
  const match=value?.trim().match(/^(\d{1,2}):([0-5]\d)(?::00)?\s*(AM|PM)?$/i);
  if(!match||+match[1]>(match[3]?12:23))throw Error('Unknown time '+value);
  const h=match[3]?+match[1]%12+(match[3].toUpperCase()==='PM'?12:0):+match[1];
  return String(h).padStart(2,'0')+':'+match[2];
}
export function weeklySchedule(spec,closed=[]){
  const week=weekdays.map(()=>[]);
  for(const rule of [spec].flat()){
    if(rule.validFrom||rule.validThrough)continue;
    const hours=clock(rule.opens)+'-'+clock(rule.closes);
    for(const label of [rule.dayOfWeek].flat()){
      const idx=weekdays.indexOf(label.split('/').at(-1));
      if(idx>=0&&!week[idx].includes(hours))week[idx].push(hours);
    }
  }
  if(!week.every((day,i)=>day.length||closed.includes(weekdays[i])))throw Error('Missing a weekday');
  return week.map(day=>day.sort().join(','));
}
export function branchData(html,venue,address,closed){
  let hours;
  for(const [,value] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
    if(!value.includes('openingHoursSpecification'))continue;
    const data=JSON.parse(value);
    const shop=[data['@graph']||data].flat().find(item=>item?.openingHoursSpecification&&
      [item.address].flat().some(a=>a?.streetAddress?.includes(address)));
    if(shop){hours=weeklySchedule(shop.openingHoursSpecification,closed);break;}
  }
  if(!hours)throw Error('Branch hours not found for '+venue.name+' at '+address);
  if(!venue.menuUrl||venue.menuUrl!==venue.url)return {hours};
  const menu=new Map(venue.dishes.map(d=>[d.name.toLowerCase(),d.name])),prices={};
  const cards=/<h4 class="card-title" title="([^"]+)"[^>]*>[^<]*<\/h4>.{0,140}?class="price-sec">\s*(?:&#8377;|₹)\s*(\d+(?:\.\d{2})?)\s*<\/span>/gs;
  for(const [,title,price] of html.matchAll(cards)){
    const dish=menu.get(title.trim().toLowerCase());
    if(dish&&+price>0)prices[dish]=Number(price);
  }
  if(!Object.keys(prices).length)throw Error('No matching prices at '+address);
  return {hours,prices};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [directory,date]=process.argv.slice(2);
  const checked=directory?date:new Date(Date.now()+330*60000).toISOString().slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(checked))throw Error('Local input needs a source date (YYYY-MM-DD)');
  const updates={};
  for(const [id,address,closed] of branches){
    const venue=menuFacts.find(v=>v.id===id)||branchFacts.find(v=>v.id===id);
    let html;
    if(directory)html=await readFile(join(directory,id+'.html'),'utf8');
    else{
      const res=await fetch(venue.url,{headers:{'User-Agent':'LittleBorough-Discovery/1.0 (https://github.com/kg290/little-borough)'},signal:AbortSignal.timeout(25000)});
      if(!res.ok)throw Error(venue.name+' returned '+res.status);
      html=await res.text();
    }
    const record=branchData(html,venue,address,closed);
    updates[id]={checked,...record};
    console.log(venue.name+' · '+record.hours.length+' days · '+Object.keys(record.prices||{}).length+' prices');
  }
  await writeFile(new URL('../dist/baner-branch-updates.js',import.meta.url),
    '// First-party schedules and prices. Sources in baner-menu-facts.js and baner-guide-places.js.\nexport const branchUpdates='+JSON.stringify(updates,null,2)+';\n');
}
