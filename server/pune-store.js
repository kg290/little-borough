import {createHash} from 'node:crypto';

// The preview is process-local. Deployed rooms use shared storage, never
// a per-instance players array. Set both REST values for persistent scores.
export function memoryStore(clock=Date.now){
  const map=new Map(),profiles=new Map();
  function get(key){
    const entry=map.get(key);
    if(entry&&entry.expires>clock())return entry.data;
    map.delete(key);return null;
  }
  return {kind:'preview',get,read:keys=>keys.map(get),
    profiles:{
      get:name=>profiles.get(name),
      claim(name,record){
        if(!profiles.has(name))profiles.set(name,record);
        return profiles.get(name);
      }
    },
    set(key,data,ttl){
      if(map.size>4096){
        for(const k of map.keys())get(k);
        if(map.size>4096)map.delete(map.keys().next().value);
      }
      map.set(key,{data,expires:clock()+ttl*1000});
    }};
}

function redisStore(url,token){
  async function command(...params){
    const response=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify(params),signal:AbortSignal.timeout(3500)});
    if(!response.ok)throw Error('Room storage unavailable');
    const {result,error}=await response.json();
    if(error)throw Error('Room operation unavailable');
    return result;
  }
  return {kind:'redis',
    async get(key){return JSON.parse(await command('GET',key));},
    async read(keys){return (await command('MGET',...keys)).map(v=>v&&JSON.parse(v));},
    set:(key,value,ttl)=>command('SET',key,JSON.stringify(value),'EX',ttl),
    reserve:async(key,value,ttl)=>!!await command('SET',key,JSON.stringify(value),'EX',ttl,'NX'),
    async scores(key,id,ms){
      if(id){
        await command('ZADD',key,'LT',ms,id);
        await command('ZREMRANGEBYRANK',key,100,-1);
      }
      const scores=await command('ZRANGE',key,0,14,'WITHSCORES');
      const list=[];
      for(let i=0;i<scores.length;i+=2)list.push({id:scores[i],ms:Number(scores[i+1])});
      return list;
    }};
}

// One immutable object per canonical name. Use create-only writes even when
// two different function instances just saw the same name as available.
export function profileStore(blob){
  const path=name=>'names/v1/'+createHash('sha256').update(name).digest('hex')+'.json';
  async function get(name){
    const file=await blob.get(path(name),{access:'private',useCache:false});
    return file?new Response(file.stream).json():null;
  }
  return {get,async claim(name,record){
    try{
      await blob.put(path(name),JSON.stringify(record),{access:'private',addRandomSuffix:false,
        allowOverwrite:false,contentType:'application/json'});
      return record;
    }catch(error){
      // A retry after a dropped response must recover the original claim.
      const existing=await get(name);
      if(existing)return existing;
      throw error;
    }
  }};
}

export async function deploymentStore(){
  const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL;
  const token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
  const preview=process.env.VERCEL!=='1'?memoryStore():null;
  const profiles=process.env.BLOB_READ_WRITE_TOKEN?profileStore(await import('@vercel/blob')):preview?.profiles;
  if(url&&token)return {...redisStore(url,token),profiles};
  if(preview)return {...preview,profiles};
  const {getCache}=await import('@vercel/functions');
  const cache=getCache();
  return {kind:'temporary',profiles,
    get:key=>cache.get(key),
    read:keys=>Promise.all(keys.map(key=>cache.get(key))),
    set:(key,data,ttl)=>cache.set(key,data,{ttl})};
}
