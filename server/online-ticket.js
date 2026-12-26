import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';

const lifetime=30_000;
function requireSecret(secret){
  if(typeof secret!=='string'||Buffer.byteLength(secret.trim())<32)throw Error('Invalid multiplayer configuration');
}
const sign=(secret,body)=>createHmac('sha256',secret).update('pune-online-v1.'+body).digest('base64url');

export function issueTicket({endpoint,secret},{id,name,avatar,code},now,preview){
  requireSecret(secret);
  if(typeof endpoint!=='string'||!URL.canParse(endpoint))throw Error('Invalid game endpoint');
  const url=new URL(endpoint);
  const local=preview&&url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname);
  if((url.protocol!=='https:'&&!local)||url.href!==url.origin+'/')throw Error('Invalid game endpoint');
  const claims={v:1,id,name,avatar,code,exp:now+lifetime,nonce:randomBytes(16).toString('base64url')};
  const body=Buffer.from(JSON.stringify(claims)).toString('base64url');
  return {enabled:true,endpoint:url.origin,ticket:body+'.'+sign(secret,body)};
}

// Share one verifier across all rooms in a process. Multiple hosts need a shared nonce store.
export function createTicketVerifier(secret,clock=Date.now){
  requireSecret(secret);
  const used=new Map();
  let sweepAt=0;
  const reject=()=>{throw Error('Request a new multiplayer ticket.');};
  return (ticket,code)=>{
    if(typeof ticket!=='string'||ticket.length>768||!/^[-\w]+\.[-\w]{43}$/.test(ticket))reject();
    const [body,signature]=ticket.split('.');
    if(!timingSafeEqual(Buffer.from(signature),Buffer.from(sign(secret,body))))reject();
    const {v,id,name,avatar,code:room,exp,nonce}=JSON.parse(Buffer.from(body,'base64url'));
    const now=clock();
    if(v!==1||room!==code||!Number.isSafeInteger(exp)||exp<=now||used.has(nonce))reject();
    if(now>=sweepAt){
      for(const [key,expires] of used)if(expires<=now)used.delete(key);
      sweepAt=now+1000;
    }
    // Never evict a still-valid nonce to make room for a new ticket.
    if(used.size>=16_384)reject();
    used.set(nonce,exp);
    return {id,name,avatar,code};
  };
}
