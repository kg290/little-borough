// Optional, offline importer. OCR code and language data stay out of the game.
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const normalize=s=>s.normalize('NFKD').replace(/\p{Mark}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
export function menuLines(text){
  const rows=[];
  let veg;
  for(const raw of text.split(/\r?\n/)){
    const line=raw.replace(/\s+/g,' ').trim();
    const heading=line.toUpperCase().replace(/[^A-Z]/g,'');
    if(heading.startsWith('NONVEGETARIAN')||/^NON[- ]?VEG$/i.test(line)){veg=false;continue;}
    if(heading.startsWith('VEGETARIAN')||/^VEG$/i.test(line)){veg=true;continue;}
    const m=line.match(/^(.{2,80}?)(?:\s+|\.{2,}\s*|\s*(?=₹))(?:₹|INR|Rs\.?)?\s*((?:\d{1,2},\d{3}|\d{1,5})(?:\.\d{1,2})?)(?:\/-)?$/i);
    if(!m)continue;
    const name=m[1].replace(/[\s·.\-–—:]+$/g,'').trim();
    const numbered=/\b(?:chicken|paneer|gobi|mushroom|veg|prawn|fish) 65$/i.test(name);
    if(!/\p{Letter}/u.test(name)||!numbered&&/\d$/.test(name)||/^(?:tel|tax|total|address|service charge|gst)\b/i.test(name))continue;
    const price=Number(m[2].replace(',',''));
    if(price>0)rows.push({name,price,...(veg===undefined?{}:{veg})});
  }
  return rows;
}
export function compareMenu(place,rows){
  const prior=new Map();
  for(const d of place.dishes||[]){
    const key=normalize(d.name);
    if(!prior.has(key))prior.set(key,new Set());
    prior.get(key).add(d.price);
  }
  return rows.flatMap(row=>{
    const prices=prior.get(normalize(row.name));
    if(!prices)return [row];
    if(prices.has(row.price))return [];
    const values=[...prices];
    return [{...row,previous:values.length===1?values[0]:values}];
  });
}
async function scan(file){
  if(/\.txt$/i.test(file))return readFile(file,'utf8');
  const require=createRequire(import.meta.url);
  const {createWorker,OEM}=require('tesseract.js');
  const {langPath}=require('@tesseract.js-data/eng');
  const worker=await createWorker('eng',OEM.LSTM_ONLY,{langPath,cacheMethod:'none'});
  try{return (await worker.recognize(file)).data.text;}
  finally{await worker.terminate();}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [, ,file,id]=process.argv;
  if(!file)throw Error('Usage: node scripts/baner-menu.mjs <menu.png|menu.jpg|menu.txt> [branch ID]');
  const branch=id&&(await import('./baner-guide-snapshot.mjs')).guideSnapshot().guide.byId.get(id);
  if(id&&!branch)throw Error('Unknown branch '+id);
  const rows=menuLines(await scan(file));
  console.log(JSON.stringify(branch?{id,source:branch.menuUrl,changes:compareMenu(branch,rows)}:rows,null,2));
}
