// The preview is process-local. Deployed rooms use shared storage, never
// a per-instance players array. Set both REST values for persistent scores.
export function memoryStore(clock=Date.now){
  const map=new Map();
  function get(key){
    const entry=map.get(key);
    if(entry&&entry.expires>clock())return entry.data;
    map.delete(key);return null;
  }
  return {kind:'preview',get,read:keys=>keys.map(get),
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

export async function deploymentStore(){
  const url=process.env.UPSTASH_REDIS_REST_URL||process.env.KV_REST_API_URL;
  const token=process.env.UPSTASH_REDIS_REST_TOKEN||process.env.KV_REST_API_TOKEN;
  if(url&&token)return redisStore(url,token);
  if(process.env.VERCEL!=='1')return memoryStore();
  const {getCache}=await import('@vercel/functions');
  const cache=getCache();
  return {kind:'temporary',
    get:key=>cache.get(key),
    read:keys=>Promise.all(keys.map(key=>cache.get(key))),
    set:(key,data,ttl)=>cache.set(key,data,{ttl})};
}
