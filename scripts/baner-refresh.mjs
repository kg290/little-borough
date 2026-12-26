// A single maintenance entry point. Players do no imports and need no API keys.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {forecast} from '../dist/baner-forecast.js';
import {osmDate} from '../dist/baner-osm-places.js';
import {branchUpdates} from '../dist/baner-branch-updates.js';
import {overtureRelease} from '../dist/baner-overture.js';
import {restaurantDate} from '../dist/baner-restaurant-data.js';

const sourceDates={
  weather:Object.keys(forecast)[0].slice(0,10),
  places:osmDate,
  restaurants:restaurantDate,
  branches:Object.values(branchUpdates).map(b=>b.checked).sort()[0],
  overture:overtureRelease.slice(0,10)
};
const jobs={
  weather:['baner-nearby.mjs','weather'],
  places:['baner-nearby.mjs','places'],
  restaurants:['baner-restaurants.mjs'],
  branches:['baner-branches.mjs'],
  overture:['baner-overture.mjs','--refresh']
};
export function dueImports(today,dates=sourceDates){
  const age=key=>(Date.parse(today)-Date.parse(dates[key]))/86400000;
  return Object.keys(jobs).filter(key=>{
    if(key==='weather')return age(key)>=1;
    // Overture releases monthly. Check after midmonth if this month's
    // release has not yet been imported.
    if(key==='overture')return today.slice(0,7)>dates[key].slice(0,7)&&+today.slice(-2)>=15;
    return age(key)>=7;
  });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const today=new Date(Date.now()+330*60000).toISOString().slice(0,10);
  const tasks=process.argv.includes('--all')?Object.keys(jobs):dueImports(today);
  console.log('Pune '+today+' · '+(tasks.join(', ')||'Nothing due'));
  if(process.argv.includes('--check'))console.table(sourceDates);
  else for(const key of tasks){
    const [file,...args]=jobs[key];
    const version=key==='overture'&&!process.argv.includes('--all')?[overtureRelease]:[];
    execFileSync(process.execPath,[fileURLToPath(new URL(file,import.meta.url)),...args,...version],{stdio:'inherit',windowsHide:true});
  }
}
