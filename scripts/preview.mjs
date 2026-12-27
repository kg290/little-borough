import {createServer} from 'node:http';
import {randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {watch} from 'node:fs';
import {extname,resolve,sep} from 'node:path';
import {dist,releaseManifest} from './release.mjs';
import {createHandler,createService} from '../api/pune.js';
import {attachOnline} from '../server/online.js';

const packed=process.argv[3];
const root=resolve(packed||dist);
const port=Number(process.argv[2]||4173);
const clients=new Set();
const endpoint='http://127.0.0.1:'+port,secret=randomBytes(32).toString('hex');
const separate=!!process.env.PUNE_GAME_URL;
const multiplayer=createHandler(createService(undefined,Date.now,separate?undefined:{endpoint,secret}));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.json':'application/json','.ttf':'font/ttf'};
let current=packed?null:releaseManifest(root);
const version=build=>'id: '+build+'\nevent: version\ndata: '+build+'\n\n';
let timer;
if(!packed)watch(root,{recursive:true},(_,file)=>{
  if(file==='release.json')return;
  clearTimeout(timer);
  timer=setTimeout(async()=>{
    const next=releaseManifest(root),previous=current;current=next;
    try{const release=await next;if(current===next)for(const res of clients)res.write(version(release.build));}
    catch{if(current===next)current=previous;}
  },350);
});
const server=createServer(async(req,res)=>{
  if(req.url==='/api/pune'){await multiplayer(req,res);return;}
  if(online&&req.url==='/online/seat'){await online.seat(req,res);return;}
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(!packed&&path==='/baner-online.js'){
      const {build}=await import('esbuild');
      const bundle=await build({entryPoints:[resolve(root,'baner-online.js')],format:'esm',bundle:true,write:false,target:'es2022'});
      res.writeHead(200,{'Content-Type':types['.js'],'Cache-Control':'no-store'}).end(bundle.outputFiles[0].contents);
      return;
    }
    if(!packed&&path==='/__changes'){
      const {build}=await current;
      res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'});res.write(': connected\n\n');
      res.write(version(build));
      clients.add(res);res.on('close',()=>clients.delete(res));return;
    }
    if(!packed&&path==='/release.json'){
      const release=await current;
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(req.method==='HEAD'?undefined:JSON.stringify(release));return;
    }
    const file=resolve(root,'.'+(path==='/'?'/index.html':path));
    if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:!packed&&extname(file)==='.html'?bytes.toString().replace('<html lang="en">','<html lang="en" data-live-preview>'):bytes);
  }catch{res.writeHead(404).end();}
});
const online=separate?null:await attachOnline(server,{secret,origin:endpoint});
server.listen(port,'127.0.0.1',()=>console.log('Little Borough live at '+endpoint+'/'));
