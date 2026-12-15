import {createHash,randomBytes} from 'node:crypto';
import {deploymentStore,memoryStore} from '../server/pune-store.js';

const capacity=6,lifetime=18;
const roomKey=(code,i)=>'pune-v1-'+code+'-'+i;
const hash=key=>createHash('sha256').update(key).digest('hex').slice(0,16);
const validCode=code=>typeof code==='string'&&/^(BANER|[A-F0-9]{8})$/.test(code);
const validId=id=>typeof id==='string'&&/^[a-f0-9]{16}$/.test(id);
const number=(x,lo,hi)=>Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):0;
const courses=[17,42,35,78]; // Absolute lower bounds even with uninterrupted boosts.
function check(ok,message,status=400){
  if(!ok)throw Object.assign(Error(message),{status});
}
function pose(input,id,time){
  const p=input.pose;
  check(p&&Number.isFinite(p.x)&&Number.isFinite(p.y),'Missing position');
  const mode=['walk','auto','bike','car','motorcycle','scooter'].includes(p.mode)?p.mode:'walk';
  const room=typeof p.room==='string'&&/^[a-z0-9-]{1,30}$/.test(p.room)?p.room:null;
  return {id,at:time,room,floor:Math.floor(number(p.floor,0,90)),mode,
    paint:Math.floor(number(p.paint,0,5)),
    x:number(p.x,-2070,3730),y:number(p.y,-2080,2690),
    fx:number(p.fx,-1,1),fy:number(p.fy,-1,1),moving:!!p.moving,seated:!!p.seated,
    outfit:['red','teal','gold','violet'].includes(p.outfit)?p.outfit:'red',
    speed:number(p.speed,-16,60),steer:number(p.steer,-1,1),braking:!!p.braking,
    seat:mode==='car'&&!room&&!!p.seat,ready:!!p.ready,
    passenger:validId(p.passenger)&&p.passenger!==id?p.passenger:null};
}
export function createService(db=memoryStore(),clock=Date.now){
  // Serialise changes to the same room within one instance. Across instances
  // each rider owns one independent short-lived slot, not a shared document.
  const current=new Map();
  async function locked(key,action){
    const next=(current.get(key)||Promise.resolve()).catch(()=>{}).then(action);
    current.set(key,next);
    try{return await next;}finally{if(current.get(key)===next)current.delete(key);}
  }
  async function board(input,id){
    const {course,action}=input;
    check(Number.isInteger(course)&&course>=0&&course<courses.length,'Unknown run');
    const key='pune-scores-v1-'+course,stamp='pune-start-'+id;
    if(action==='start'){
      const ticket=randomBytes(12).toString('hex');
      await db.set(stamp,{course,at:clock(),ticket},1800);
      return {ticket};
    }
    return locked(key,async()=>{
      let entry;
      if(action==='finish'){
        const start=await db.get(stamp),ms=Math.round(input.elapsed*1000);
        check(start&&start.course===course&&start.ticket===input.ticket,'No matching run');
        check(Number.isSafeInteger(ms)&&ms>=courses[course]*1000&&ms<=clock()-start.at+3500&&ms<=1800000,'Unverified run time');
        await db.set(stamp,null,1);
        entry={id,ms};
      }
      let scores;
      if(db.scores)scores=await db.scores(key,entry?.id,entry?.ms);
      else{
        scores=(await db.get(key))||[];
        if(entry){
          scores=[...scores,entry].sort((a,b)=>a.ms-b.ms)
            .filter((row,i,list)=>list.findIndex(v=>v.id===row.id)===i).slice(0,15);
          await db.set(key,scores,7*86400);
        }
      }
      return {scores: scores.slice(0,15),kind:db.kind,id};
    });
  }
  return async input=>{
    check(input&&typeof input.key==='string'&&/^[a-f0-9]{32}$/.test(input.key),'Invalid guest key');
    const id=hash(input.key),{action}=input;
    if(['board','start','finish'].includes(action))return board(input,id);
    check(['join','create','sync','leave','shoot'].includes(action),'Unknown action');
    const code=action==='create'?randomBytes(4).toString('hex').toUpperCase():input.code;
    check(validCode(code),'Use an eight-character room code');
    return locked(code,async()=>{
      const now=clock(),keys=Array.from({length:capacity},(_,i)=>roomKey(code,i));
      const all=await db.read(keys);
      const members=all.map(m=>m&&m.at>now-lifetime*1000?m:null);
      let slot=members.findIndex(p=>p?.id===id);
      if(action==='leave'){
        if(slot!==-1)await db.set(keys[slot],null,1);
        return {left:true};
      }
      if(action==='join'&&code!=='BANER')check(members.some(Boolean),'Room expired or code not found',404);
      if(action==='create')check(!members.some(Boolean),'Try creating a new room',409);
      const self=pose(input,id,now);
      const existing=members[slot];
      if(action==='shoot'){
        check(existing,'Join a room first');
        self.shot=now+4000;
      }else if(existing?.shot>now-2000)self.shot=existing.shot;
      if(self.passenger){
        const driver=members.find(m=>m?.id===self.passenger&&m.seat&&!m.passenger);
        const riding=existing?.passenger===self.passenger;
        const full=members.filter(p=>p?.passenger===self.passenger).length>=3;
        if(!driver||!riding&&(full||Math.abs(driver.speed)>1.5||Math.hypot(driver.x-self.x,driver.y-self.y)>14||self.room)){
          self.passenger=null;
        }else{
          self.seat=false;self.mode='car';self.x=driver.x;self.y=driver.y;
        }
      }
      let reserved=false;
      if(slot===-1){
        const start=parseInt(id.slice(0,4),16)%capacity;
        for(let i=0;i<capacity;i++){
          const n=(start+i)%capacity;
          if(members[n])continue;
          if(db.reserve&&!await db.reserve(keys[n],self,lifetime))continue;
          slot=n;reserved=!!db.reserve;break;
        }
        check(slot!==-1,'This room has six players. Try another room.',409);
      }
      if(!reserved)await db.set(keys[slot],self,lifetime);
      members[slot]=self;
      const peers=members.flatMap((m,i)=>m&&m.id!==id?[{...m,slot:i}]:[]);
      return {id,code,now,slot,kind:db.kind,passenger:self.passenger,shot:self.shot||0,peers};
    });
  };
}

let live;
const rates=new Map();
function allow(ip){
  const time=Date.now(),previous=rates.get(ip);
  if(!previous||time-previous.since>10000){
    if(rates.size>4096)rates.delete(rates.keys().next().value);
    rates.set(ip,{since:time,count:1});return true;
  }
  return ++previous.count<=120;
}
export function createHandler(service){
  return async(req,res)=>{
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    const reply=(status,obj)=>{res.statusCode=status;res.end(JSON.stringify(obj));};
    try{
      check(req.method==='POST','POST required',405);
      check(req.headers['content-type']?.split(';')[0]==='application/json','JSON required',415);
      check(!req.headers.origin||new URL(req.headers.origin).host===req.headers.host,'Invalid origin',403);
      check(allow(req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown'),'Please slow down',429);
      const limit=3072;
      check(!(Number(req.headers['content-length'])>limit),'Message too long',413);
      let data=req.body;
      if(!data){
        const chunks=[];let size=0;
        for await(const chunk of req){
          size+=chunk.length;check(size<=limit,'Message too long',413);chunks.push(chunk);
        }
        data=Buffer.concat(chunks).toString();
      }
      if(typeof data==='string'||Buffer.isBuffer(data))data=JSON.parse(String(data));
      check(JSON.stringify(data).length<=limit,'Message too long',413);
      const handle=service||await(live??=deploymentStore().then(db=>createService(db)));
      reply(200,await handle(data));
    }catch(error){
      const status=error.status||((error instanceof SyntaxError||error instanceof TypeError)?400:503);
      reply(status,{error:error.status?error.message:status===400?'Invalid request':'City service unavailable'});
    }
  };
}
export default createHandler();
