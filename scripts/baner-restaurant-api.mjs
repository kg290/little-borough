// Public, keyless API. Only the maintainer runs this, never the player's tab.
// https://indiarestros.com/blog/free-restaurant-api-india
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';

const root='https://indiarestros.com/api/v1/restaurants';
export const validId=id=>/^IRR-[0-9A-Z]{10}$/.test(id);
const project='Little-Borough/1.0 (https://little-borough-bice.vercel.app)';
const center=[18.5665964,73.7720174];
const searchQuery='?lat='+center[0]+'&lon='+center[1]+'&radius_m=700&limit=50';

function validListing({id,url,lat,lon,dist_m}){
  if(!validId(id)||!Number.isFinite(lat)||!Number.isFinite(lon)||!Number.isFinite(dist_m)||dist_m<0||dist_m>700)return false;
  const metres=Math.hypot((lat-center[0])*110687,(lon-center[1])*105562);
  return Math.abs(metres-dist_m)<2&&/^https:\/\/indiarestros\.com\/r\/[a-z0-9-]+$/.test(url)&&
    url.endsWith('-'+id.slice(4).toLowerCase());
}

export function publicListing({id,name,kind,cuisines,diet,lat,lon,dist_m,url,address,hours,menu_items,confidence,service}){
  return {id,name,kind,cuisines,diet,lat,lon,dist_m,url,address,hours,menu_items,confidence,service};
}
export function publicBranch({id,name,status,geo,address,menu,amenities,sources,hours,hours_parsed,
  service,kind,cuisine_labels,scores,updated,menu_photos}){
  // Keep only references to the provider's pages. A restaurant page is never
  // interchangeable with a thumbnail, a dish photograph or a nearby branch.
  const pages=new Map();
  for(const page of menu_photos||[]){
    const m=page?.url?.match(/^\/img\/(IRR-[A-Z0-9]{10})\/([a-f0-9]{12})-1200\.webp$/);
    if(m&&m[1]===id&&!pages.has(m[2]))pages.set(m[2],page.src);
  }
  return {id,name,status,geo,address,menu,amenities,sources,hours,hours_parsed,service,kind,cuisine_labels,scores,updated,
    pages:pages.size?[...pages]:undefined};
}
export function publicMenu({restaurant,name,url,source,source_url,updated,sections}){
  return {restaurant,name,url,source,source_url,updated,sections:sections.map(s=>({name:s.name,
    items:s.items.map(({name,price,veg,dish})=>({name,price,veg,dish}))}))};
}

export function restaurantAPI({cache,offline=false,request=fetch,wait=delay}={}){
  if(offline&&!cache)throw Error('Offline imports need a cache directory');
  // Limit each process to at most 100 calls per minute, below the public limit.
  let next=0;
  async function get(path){
    for(let attempt=0;attempt<4;attempt++){
      await wait(Math.max(0,next-Date.now()));
      next=Date.now()+610;
      let response;
      try{
        response=await request(root+path,{headers:{'User-Agent':project,Accept:'application/json'},signal:AbortSignal.timeout(35000)});
      }catch(error){
        if(attempt===3)throw error;
        next=Date.now()+1500*(attempt+1);continue;
      }
      if(response.ok)return response.json();
      if(response.status!==429&&response.status<500)throw Error('IndiaRestros '+response.status+' for '+path);
      const retry=response.headers.get('Retry-After');
      const backoff=retry&&Number.isFinite(+retry)?+retry*1000:Date.parse(retry)-Date.now();
      next=Date.now()+Math.max(2000,backoff||(response.status===429?61000:3000));
    }
    throw Error('Could not retrieve '+path);
  }
  async function cached(file,ttl,load){
    if(!cache)return load();
    const path=join(cache,file);
    try{
      if(offline||Date.now()-(await stat(path)).mtimeMs<ttl*1000)
        return JSON.parse((await readFile(path,'utf8')).replace(/^\uFEFF/,''));
    }catch(e){if(e.code!=='ENOENT')throw e;}
    if(offline)throw Error('Missing local restaurant response '+file);
    const record=await load();
    await writeFile(path,JSON.stringify(record));
    return record;
  }
  async function search(){
    if(cache&&!offline)await mkdir(cache,{recursive:true});
    const entries=new Map();
    for(let offset=0;;offset+=50){
      const rows=await cached('search-'+offset+'.json',300,async()=>{
        const data=await get(searchQuery+(offset?'&offset='+offset:''));
        if(data.offset!==offset||!Array.isArray(data.results)||data.results.length>50||
          data.next_offset!=null&&data.next_offset!==offset+data.results.length)throw Error('Unexpected search page '+offset);
        return data.results.map(publicListing);
      });
      for(const row of rows){
        if(!validListing(row)||entries.has(row.id))throw Error('Unexpected search outlet '+row.id);
        entries.set(row.id,row);
      }
      if(rows.length<50)break;
    }
    if(!entries.size)throw Error('Empty restaurant directory');
    return entries;
  }
  async function outlet(id,menu=false){
    if(!validId(id))throw Error('Invalid restaurant ID');
    const result=await cached(id+(menu?'-menu':'')+'.json',menu?3600:600,async()=>{
      const response=await get('/'+id+(menu?'/menu':''));
      if((menu?response.restaurant:response.id)!==id)throw Error('Wrong outlet returned for '+id);
      return (menu?publicMenu:publicBranch)(response);
    });
    if((menu?result.restaurant:result.id)!==id)throw Error('Wrong local outlet for '+id);
    return result;
  }
  return {search,branch:id=>outlet(id),menu:id=>outlet(id,true)};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const cache=process.argv[2];
  if(!cache)throw Error('Specify a local staging directory outside the published site.');
  const api=restaurantAPI({cache});
  const rows=await api.search();
  console.log(rows.size+' branch candidates');
  // Allow an audit of a price source without importing anything into dist.
  if(process.argv.includes('--menus')){
    const failures=[];
    let count=0;
    for(const row of rows.values()){
      if(!row.menu_items)continue;
      try{
        await api.branch(row.id);
        await api.menu(row.id);
        if(++count%20===0)console.log('Checked',count,'menus');
      }catch(e){failures.push(row.id+' '+e.message);}
    }
    console.log({count,failures});
    if(failures.length)process.exitCode=1;
  }
}
