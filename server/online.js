import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {matchMaker} from '@colyseus/core';
import {WebSocketTransport} from '@colyseus/ws-transport';
import {createTicketVerifier} from './online-ticket.js';
import {createGeometry} from './baner-geometry.js';
import {BanerRoom} from './live-room.js';
import {ONLINE_VERSION} from '../dist/baner-online-walk.js';

// Route reservations here instead of exposing the general matchmaker. Only
// verified, single-use tickets can reserve one of the six seats.
export async function attachOnline(server,{secret,origin}){
  const verify=createTicketVerifier(secret);
  const active=new Map(),geometry=createGeometry();
  const localhost=origin?.startsWith('http://127.0.0.1:')&&origin.replace('127.0.0.1','localhost');
  const allowed=from=>from===origin||from===localhost||(!origin&&!from);
  const transport=new WebSocketTransport({
    server,maxPayload:4096,pingInterval:4000,pingMaxRetries:2,
    beforeUpgrade(req){
      if(!allowed(req.headers.get('origin')))return new Response(null,{status:403});
    }
  });
  await matchMaker.setup();
  matchMaker.defineRoomType('baner',class extends BanerRoom{
    active=active;
    geometry=geometry;
  });
  await matchMaker.accept();
  let meet;
  async function reserve(member){
    const code=member.code;
    if(code==='BANER'){
      if(meet)await meet;
      if(!matchMaker.getLocalRoomById(code)){
        meet=matchMaker.create('baner',{roomCode:code,member});
        try{return await meet;}finally{meet=null;}
      }
    }
    if(code)return matchMaker.joinById(code,{member});
    let roomCode;
    do{roomCode=randomBytes(4).toString('hex').toUpperCase();}while(matchMaker.getLocalRoomById(roomCode));
    return matchMaker.create('baner',{roomCode,member});
  }
  async function seat(req,res){
    const reply=(status,data)=>res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(data));
    if(!allowed(req.headers.origin))return reply(403,{error:'Unknown game origin.'});
    res.setHeader('Access-Control-Allow-Origin',req.headers.origin||'null');
    res.setHeader('Vary','Origin');
    res.setHeader('Access-Control-Allow-Headers','Content-Type');
    res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
    if(req.method==='OPTIONS')return res.writeHead(204).end();
    if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return reply(400,{error:'Expected a game ticket.'});
    let member;
    try{
      let data='';
      for await(const bytes of req){
        data+=bytes;
        if(data.length>1536)return reply(413,{error:'Game ticket too large.'});
      }
      const {ticket,code,version}=JSON.parse(data);
      if(version!==ONLINE_VERSION)return reply(409,{error:'Multiplayer has been updated. Reload the game.'});
      member=verify(ticket,code);
    }catch{return reply(403,{error:'Your join request expired. Try again.'});}
    const {id,code}=member;
    if(active.has(id))return reply(409,{error:'This profile is already playing online.'});
    active.set(id,null);
    try{
      const reservation=await reserve(member);
      const sid=reservation.sessionId;
      active.set(id,sid);
      // Abandoned HTTP reservations must release their profile as well.
      setTimeout(()=>{
        if(active.get(id)===sid&&!matchMaker.getLocalRoomById(reservation.roomId)?.players.has(sid))active.delete(id);
      },9500).unref();
      return reply(200,reservation);
    }catch{
      active.delete(id);
      if(code&&!matchMaker.getLocalRoomById(code))return reply(404,{error:'Room expired or code not found.'});
      return reply(409,{error:'This room is full. Try another room.'});
    }
  }
  async function shutdown(){
    await matchMaker.gracefullyShutdown();
    transport.shutdown();
  }
  return {seat,shutdown};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(!process.env.PUNE_SITE_ORIGIN)throw Error('Set PUNE_SITE_ORIGIN to the game website origin.');
  const origin=new URL(process.env.PUNE_SITE_ORIGIN).origin;
  const server=createServer((req,res)=>{
    if(req.url==='/online/seat')return service.seat(req,res);
    if(req.url==='/health')return res.writeHead(200).end('OK');
    res.writeHead(404).end();
  });
  const service=await attachOnline(server,{secret:process.env.PUNE_GAME_SECRET,origin});
  server.listen(Number(process.env.PORT||2567),process.env.PUNE_BIND_HOST,()=>console.log('Baner multiplayer is ready.'));
  for(const event of ['SIGINT','SIGTERM'])process.once(event,()=>service.shutdown());
}
