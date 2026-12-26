import {elevation} from './baner-elevations.js';
import {kalamkar} from './baner-kalamkar.js';
import {phata} from './baner-phata.js';
import {highway} from './baner-highway.js';
import {pallod} from './baner-pallod.js';
import {odha} from './baner-odha.js';
import {kapil} from './baner-kapil.js';
import {linkRoad} from './baner-link.js';
import {jupiter} from './baner-jupiter.js';
import {gaon} from './baner-gaon.js';
import {southwest} from './baner-southwest.js';
import {santKrupa} from './baner-sant.js';
import {north} from './baner-north.js';

// Keep visual changes, readable shop signs and real approaches together. A
// directory entry is [name,x,y,left,right,top,bottom,edge] on the front unless
// specified. Only model additional buildings when the source has a real gap.
export const sites={...highway,...kalamkar,...phata,...odha,...kapil,...linkRoad,...jupiter,...gaon,...southwest,...santKrupa,...pallod,...north};
export function prepareSites(map){
  const existing=new Map(map.buildings.map(b=>[b.id,b]));
  for(const [key,site] of Object.entries(sites)){
    const {name,height,poly}=site,id=Number(key);
    let b=existing.get(id);
    if(poly){
      const mean=i=>poly.reduce((s,p)=>s+p[i],0)/poly.length;
      if(!b){
        b={id,name,kind:'retail',height};
        map.buildings.push(b);
      }
      // A corrected footprint stays at the source ID, keeping saved routes
      // and directory entries consistent with collision and both cameras.
      b.poly=poly;b.x=mean(0);b.y=mean(1);
    }
    if(!b)continue;
    if(name)b.name=name;
    if(site.kind)b.kind=site.kind;
    // An explicitly surveyed floor count may correct a stale building:levels
    // tag. Leave the imported record intact in baner.json.
    if(site.observedLevels)b.height=site.observedLevels*3.25;
    else if(height&&!b.measured)b.height=height;
  }
  // Current street signs supersede these earlier tenant pins on this block.
  const superseded=new Set([9401950402,11966764817,9401950405,12770261255,11159366022,
    9348389664,9348358181,9348358180,9348358179,11111744795,13920500383,13920500386,3987038638,9965876221]);
  map.places=map.places.filter(p=>!superseded.has(p.id));
}
export function sitePins(map){
  const list=[];
  for(const {id,name} of map.buildings){
    const site=sites[id];
    if(!site?.doors)continue;
    for(const [label,x,y] of site.doors){
      const subtitle=label===name?site.road||'Baner Road':name;
      list.push([label,subtitle,id,[x,y]]);
    }
  }
  return list;
}
export function siteName(id,edge,u,v){
  const site=sites[id];
  if(!site)return;
  let corner;
  for(const [name,,,left=0,right=1,top=0,bottom=1,i=site.front] of site.doors||[]){
    if(u<left||u>right||v<top||v>bottom)continue;
    if(edge===i)return name;
    if(i===site.front&&site.corner?.includes(edge))corner??=name;
  }
  return corner;
}
export function paintSite(g,w,h,m,b,primary){
  const site=sites[b.id];
  if(!site)return false;
  const edge=m.edge??(primary?site.front:-1);
  const a=elevation(g,w,h,m,b.id+edge);
  site.draw(a,edge,b);
  a.finish();return true;
}
