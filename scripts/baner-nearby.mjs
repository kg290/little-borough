// All network reads happen at data refresh time, never per player.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export const overpassQuery='[out:json][timeout:50];nwr(around:700,18.5665964,73.7720174)[~"^name(:en|:mr)?$"~"."];out center;';
const center=[18.5665964,73.7720174];
const days=['Mo','Tu','We','Th','Fr','Sa','Su'];
export function weeklyHours(value){
  if(!value)return;
  if(value==='24/7')return Array(7).fill('00:00-24:00');
  const result=Array(7).fill('');
  for(const part of value.split(';')){
    const match=part.trim().match(/^(?:([a-z]{2})(?:-([a-z]{2}))?\s+)?([\d:,\s-]+)$/i);
    if(!match)return;
    const from=match[1]?days.indexOf(match[1]):0;
    const to=match[2]?days.indexOf(match[2]):match[1]?from:6;
    if(from===-1||to===-1)return;
    const windows=match[3].split(',').map(t=>t.trim());
    if(!windows.every(t=>/^(?:[01]\d|2[0-3]):[0-5]\d-(?:[01]\d|2[0-4]):[0-5]\d$/.test(t)))return;
    const times=windows.join(',').replace(/-24:(?!00)/g,'-00:');
    for(let i=from;i<=(to<from?to+7:to);i++)result[i%7]=times;
  }
  return result;
}
const publicBuildings=new Set(['commercial','retail','office','hotel','hospital','university','college','school','train_station',
  'apartments','residential','industrial','civic','government','community_centre','sports_centre','public','mall']);
export function osmDirectory(data){
  if(data.remark||!data.elements?.length)throw Error(data.remark||'No OSM data');
  const rows=[];
  for(const obj of data.elements){
    const t=obj.tags,point=obj.center||obj;
    const name=t?.name||t?.['name:en']||t?.['name:mr'];
    if(!name||!Number.isFinite(point.lat+point.lon)||t.access==='private'||t.disused==='yes'||t.abandoned==='yes')continue;
    const kind=t.amenity||t.shop||t.leisure||t.tourism||t.healthcare||t.craft||
      (t.office?'office':t.highway==='bus_stop'?'bus_stop':t.railway==='station'?'station':
        publicBuildings.has(t.building)?t.building:t.building==='yes'?'building':null);
    if(/^(?:building|apartments|residential)$/.test(kind)&&/^(?:(?:building|tower|block)\s*\w{1,2}|[a-z]\d?|[a-z] wing|residential|apartments)$/i.test(name))continue;
    if(!kind||Math.hypot((point.lat-center[0])*110687,(point.lon-center[1])*105555)>700.5)continue;
    const amenities=[];
    for(const [field,label] of [['outdoor_seating','Outdoor seating'],['takeaway','Takeaway'],['delivery','Delivery'],
      ['wheelchair','Wheelchair access'],['parking','Parking'],['air_conditioning','Air conditioning']]){
      if(t[field]==='yes')amenities.push(label);
    }
    if(t.internet_access==='wlan')amenities.push('Wi-Fi');
    const address=['addr:unit','addr:floor','addr:housenumber','addr:street','addr:suburb'].map(k=>t[k]).filter(Boolean).join(', ');
    const site=t.website||t['contact:website'];
    rows.push({id:obj.type[0]+obj.id,name:name.trim().replace(/\s+/g,' '),kind,
      lat:point.lat,lon:point.lon,marathi:t['name:mr'],address:address||undefined,
      cuisine:t.cuisine?.replaceAll('_',' ').replaceAll(';',', '),
      level:t.level,phone:t['contact:phone']||t.phone,url:/^https?:\/\//i.test(site)?site:undefined,
      amenities:amenities.length?amenities:undefined,hours:weeklyHours(t.opening_hours)});
  }
  return rows.sort((a,b)=>a.id.localeCompare(b.id,'en'));
}
export function weatherTable({timezone,hourly}){
  if(timezone!=='Asia/Kolkata'||!hourly?.time?.length)throw Error('Expected an hourly forecast in IST');
  return Object.fromEntries(hourly.time.map((hour,i)=>{
    const temp=hourly.temperature_2m[i],chance=hourly.precipitation_probability[i];
    if(!Number.isFinite(temp)||!Number.isFinite(chance)||chance<0||chance>100)throw Error('Incomplete forecast');
    return [hour.slice(0,13),[Math.round(temp),chance]];
  }));
}
async function input(url,local){
  if(local)return JSON.parse(await readFile(local,'utf8'));
  const res=await fetch(url,{headers:{'User-Agent':'LittleBorough-Discovery/1.0 (https://github.com/kg290/little-borough)'},signal:AbortSignal.timeout(80000)});
  if(!res.ok)throw Error(res.status+' '+res.statusText);
  return res.json();
}
async function refresh(mode,local){
  if(mode==='places'){
    const data=await input('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(overpassQuery),local);
    const rows=osmDirectory(data);
    if(rows.length<100||!rows.some(r=>r.kind==='cafe'))throw Error('Incomplete Baner export');
    const source='// OpenStreetMap contributors, ODbL 1.0 · https://www.openstreetmap.org/copyright\n'+
      'export const osmDate='+JSON.stringify(data.osm3s.timestamp_osm_base.slice(0,10))+';\nexport const osmPlaces=[\n'+
      rows.map(r=>JSON.stringify(r)).join(',\n')+'\n];\n';
    await writeFile(new URL('../dist/baner-osm-places.js',import.meta.url),source);
    console.log(rows.length+' named places near Amar Paradigm');
  }else if(mode==='weather'){
    const forecast=weatherTable(await input('https://api.open-meteo.com/v1/forecast?latitude='+center[0]+'&longitude='+center[1]+
      '&hourly=temperature_2m,precipitation_probability&timezone=Asia%2FKolkata&forecast_days=7',local));
    const hours=Object.keys(forecast);
    if(hours.length<24)throw Error('Incomplete forecast for Baner');
    await writeFile(new URL('../dist/baner-forecast.js',import.meta.url),
      '// Open-Meteo · CC BY 4.0 · https://open-meteo.com/ · Rounded temperatures, local hours.\nexport const forecast='+JSON.stringify(forecast)+';\n');
    console.log('Hourly forecast for '+hours[0]+' to '+hours.at(-1)+' IST');
  }else throw Error('Expected places or weather, followed by an optional local JSON input');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await refresh(...process.argv.slice(2));
