import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {watch} from 'node:fs';
import {extname,resolve,sep} from 'node:path';
import {dist,releaseManifest} from './release.mjs';
import {createHandler,createService} from '../api/pune.js';

const root=resolve(dist);
const port=Number(process.argv[2]||4173);
const clients=new Set();
const multiplayer=createHandler(createService());
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.json':'application/json','.ttf':'font/ttf'};
let current=releaseManifest(root);
const version=build=>'id: '+build+'\nevent: version\ndata: '+build+'\n\n';
let timer;
watch(root,{recursive:true},(_,file)=>{
  if(file==='release.json')return;
  clearTimeout(timer);
  timer=setTimeout(async()=>{
    const next=releaseManifest(root),previous=current;current=next;
    try{const release=await next;if(current===next)for(const res of clients)res.write(version(release.build));}
    catch{if(current===next)current=previous;}
  },350);
});
createServer(async(req,res)=>{
  if(req.url==='/api/pune'){await multiplayer(req,res);return;}
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(path==='/__changes'){
      const {build}=await current;
      res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-store'});res.write(': connected\n\n');
      res.write(version(build));
      clients.add(res);res.on('close',()=>clients.delete(res));return;
    }
    if(path==='/release.json'){
      const release=await current;
      res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(req.method==='HEAD'?undefined:JSON.stringify(release));return;
    }
    const file=resolve(root,'.'+(path==='/'?'/index.html':path));
    if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
    const bytes=await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:extname(file)==='.html'?bytes.toString().replace('<html lang="en">','<html lang="en" data-live-preview>'):bytes);
  }catch{res.writeHead(404).end();}
}).listen(port,'127.0.0.1',()=>console.log('Little Borough live at http://127.0.0.1:'+port+'/'));
