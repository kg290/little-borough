import {createHash,randomBytes} from 'node:crypto';
import {deploymentStore,memoryStore} from '../server/pune-store.js';
import {issueTicket} from '../server/online-ticket.js';
import {profileName,nameKey,validKey} from '../dist/baner-profiles.js';
import {getAvatar} from '../dist/baner-avatars.js';
import {carModels} from '../dist/baner-vehicles.js';

const capacity=6,lifetime=18;
const roomKey=(code,i)=>'pune-v1-'+code+'-'+i;
const hash=key=>createHash('sha256').update(key).digest('hex').slice(0,16);
const validCode=code=>typeof code==='string'&&/^(BANER|[A-F0-9]{8})$/.test(code);
const validId=id=>typeof id==='string'&&/^[a-f0-9]{16}$/.test(id);
const number=(x,lo,hi)=>Number.isFinite(x)?Math.max(lo,Math.min(hi,x)):0;
const courses=[17,42,35,78,9,14,29]; // Existing ride indices, then the three driving trials.
function check(ok,message,status=400){
  if(!ok)throw Object.assign(Error(message),{status});
}
export function pose(input,id,time){
  const p=input.pose;
  check(p&&Number.isFinite(p.x)&&Number.isFinite(p.y),'Missing position');
  const mode=['walk','auto','bike','car','motorcycle','scooter'].includes(p.mode)?p.mode:'walk';
  const room=typeof p.room==='string'&&/^[a-z0-9-]{1,30}$/.test(p.room)?p.room:null;
  const model=carModels.some(([id])=>id===p.model)?p.model:'sedan';
  const [course,start]=Array.isArray(p.challenge)?p.challenge:[];
  const challenge=Number.isInteger(course)&&course>=4&&course<courses.length&&
    Number.isSafeInteger(start)&&start>time&&start<=time+14000?[course,start]:null;
  return {id,at:time,room,floor:Math.floor(number(p.floor,0,90)),mode,
    paint:Math.floor(number(p.paint,0,5)),model,challenge,
    lamps:Math.floor(number(p.lamps,0,63)),level:Math.round(number(p.level,0,7)*100)/100,
    x:number(p.x,-2070,3730),y:number(p.y,-2080,2690),
    fx:number(p.fx,-1,1),fy:number(p.fy,-1,1),moving:!!p.moving,seated:!!p.seated,
    outfit:['red','teal','gold','violet'].includes(p.outfit)?p.outfit:'red',
    speed:number(p.speed,-16,60),steer:number(p.steer,-1,1),braking:!!p.braking,
    seat:mode==='car'&&!room&&!!p.seat,ready:!!p.ready,
    passenger:validId(p.passenger)&&p.passenger!==id?p.passenger:null};
}
// The rider sends the seat request. Only the driver supplies the vehicle pose.
export function followDriver(rider,driver){
  const {x,y,fx,fy,moving,speed,braking,steer,paint,model,lamps,level}=driver;
  Object.assign(rider,{x,y,fx,fy,moving,speed,braking,steer,paint,model,lamps,level,
    mode:'car',seat:false,seated:false,passenger:driver.id,transit:null});
}
export function createService(db=memoryStore(),clock=Date.now,online={
  endpoint:process.env.PUNE_GAME_URL,secret:process.env.PUNE_GAME_SECRET
}){
  async function profile(input,id){
    const name=profileName(input.name),{avatar,action}=input;
    check(name,'Use 1–18 letters or numbers, spaces, hyphens or underscores.');
    if(action!=='check')check(getAvatar(avatar),'Choose an avatar.');
    const key=nameKey(name);
    check(db.profiles,'Could not reach the profile service. Try again.',503);
    let saved;
    try{
      saved=action==='register'?await db.profiles.claim(key,{id,name,avatar}):await db.profiles.get(key);
      // Local previews can restart while the browser still holds a saved profile.
      if(!saved&&db.kind==='preview'&&action!=='check')saved=await db.profiles.claim(key,{id,name,avatar});
    }catch{
      check(false,'Could not reach the profile service. Try again.',503);
    }
    check(!saved||saved.id===id,'That name is taken. Try another.',409);
    if(action==='check')return {available:true};
    check(saved,'Create a profile before joining.',403);
    return {name:saved.name,avatar:saved.avatar};
  }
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
      const player=input.name!==undefined?await profile(input,id):null;
      await db.set(stamp,{course,at:clock(),ticket,name:player?.name},1800);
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
        if(start.name)entry.name=start.name;
      }
      let scores;
      if(db.scores){
        if(entry?.name)await db.set('pune-name-'+id,entry.name,7*86400);
        scores=await db.scores(key,entry?.id,entry?.ms);
        if(scores.length){
          const names=await db.read(scores.map(row=>'pune-name-'+row.id));
          scores.forEach((row,i)=>{if(names[i])row.name=names[i];});
        }
      }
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
    check(validKey(input?.key),'Invalid guest key');
    const id=hash(input.key),{action}=input;
    if(action==='check'||action==='register')return profile(input,id);
    if(action==='admit'){
      if(!online.endpoint||!online.secret)return {enabled:false};
      const {code}=input;
      check(code===null||validCode(code),'Use an eight-character room code');
      const player=await profile(input,id);
      return issueTicket(online,{...player,id,code},clock(),db.kind==='preview');
    }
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
      if(existing?.name)Object.assign(self,{name:existing.name,avatar:existing.avatar});
      else if(input.name!==undefined)Object.assign(self,await profile(input,id));
      if(action==='shoot'){
        check(existing,'Join a room first');
        self.shot=now+4000;
      }else if(existing?.shot>now-2000)self.shot=existing.shot;
      if(self.passenger){
        const driver=members.find(m=>m?.id===self.passenger&&m.mode==='car'&&m.seat&&!m.passenger);
        const riding=existing?.passenger===self.passenger;
        const full=members.filter(p=>p?.passenger===self.passenger).length>=3;
        if(!driver||!riding&&(full||Math.abs(driver.speed)>1.5||Math.hypot(driver.x-self.x,driver.y-self.y)>14||self.room)){
          Object.assign(self,{passenger:null,seat:false,mode:'walk',speed:0,moving:false,lamps:0,level:0});
        }else{
          followDriver(self,driver);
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
function allow(ip,limit=120){
  const time=Date.now(),previous=rates.get(ip);
  if(!previous||time-previous.since>10000){
    if(rates.size>4096)rates.delete(rates.keys().next().value);
    rates.set(ip,{since:time,count:1});return true;
  }
  return ++previous.count<=limit;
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
      if(data?.action==='register'||data?.action==='check'){
        const ip=req.headers['x-real-ip']||req.socket?.remoteAddress||'unknown';
        check(allow('profile-'+ip,12),'Please wait a few seconds before trying again.',429);
      }
      const handle=service||await(live??=deploymentStore().then(db=>createService(db)));
      reply(200,await handle(data));
    }catch(error){
      const status=error.status||((error instanceof SyntaxError||error instanceof TypeError)?400:503);
      reply(status,{error:error.status?error.message:status===400?'Invalid request':'City service unavailable'});
    }
  };
}
export default createHandler();
