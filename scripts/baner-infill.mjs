// Microsoft Global ML Building Footprints, India quadkey 123301202, CDLA-Permissive-2.0.
// https://github.com/microsoft/GlobalMLBuildingFootprints#introduction
// Save this tile as ms-india.geojsonl.gz in the directory passed to this script.
// https://bfppub.z5.web.core.windows.net/2026-08-13/global-buildings.geojsonl/RegionName=India/quadkey=123301202/part-00111-110f5303-ff85-4c71-a2bf-c6070024fec8.c000.csv.gz
// The unmodified agreement shipped in dist/CDLA-Permissive-2.0.txt comes from
// https://raw.githubusercontent.com/Community-Data-License-Agreements/Releases/main/CDLA-Permissive-2.0.txt
// This tile has no height or confidence values. Require independent roof evidence
// from Google Open Buildings Temporal and let every mapped feature take priority.
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {bounds,district,distance,exterior,indexWorld,makeStops,nearby,placesForMap,prepareDiningBlock,segment} from '../dist/baner-world.js';
import {prepareShrines,shrineEntrances} from '../dist/baner-shrines.js';
import {prepareSites} from '../dist/baner-sites.js';
import {estimate,pixel,raster} from './baner-heights.mjs';

const round=x=>Math.round(x*10)/10;
const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
const cross=([x,y],[u,v],[a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
const intersects=(a,b,p,q)=>cross(a,b,p)*cross(a,b,q)<0&&cross(p,q,a)*cross(p,q,b)<0;
function inside(poly,[x,y]){
  let hit=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [u,v]=poly[i],[a,b]=poly[j];
    if((v>y)!==(b>y)&&x<u+(a-u)*(y-v)/(b-v))hit=!hit;
  }
  return hit;
}

// A vertex-only check misses e.g. a long road running through the middle of
// a roof. Test containment, proper intersections and minimum segment distance.
function touches(poly,other,pad,closed=true){
  if(inside(poly,other[0])||closed&&inside(other,poly[0]))return true;
  const {left,right,top,bottom}=bounds(poly,pad);
  for(let i=closed?0:1;i<other.length;i++){
    const a=other[i],b=other[i?i-1:other.length-1];
    if(Math.min(a[0],b[0])>right||Math.max(a[0],b[0])<left||
       Math.min(a[1],b[1])>bottom||Math.max(a[1],b[1])<top)continue;
    for(let j=0;j<poly.length;j++){
      const p=poly[j],q=poly[(j+1)%poly.length];
      if(intersects(a,b,p,q)||segment(...a,p,q)[2]<=pad||segment(...b,p,q)[2]<=pad||
        segment(...p,a,b)[2]<=pad||segment(...q,a,b)[2]<=pad)return true;
    }
  }
  return false;
}

function candidate(points,region,sample){
  if(!Array.isArray(points)||points.length<3||points.length>128||!points.every(p=>point(p)&&region.contains(...p,-2)))return;
  if(new Set(points.map(String)).size!==points.length)return;
  const ring=exterior(points);
  // Normalize both the winding and the first vertex for reproducible IDs.
  const first=ring.reduce((j,[x,y],i)=>x<ring[j][0]||x===ring[j][0]&&y<ring[j][1]?i:j,0);
  const poly=ring.slice(first).concat(ring.slice(0,first));
  let area=0,perimeter=0;
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length];
    area+=q[0]*p[1]-q[1]*p[0];perimeter+=distance(p,q);
    for(let j=i+2;j<poly.length;j++)if(intersects(p,q,poly[j],poly[(j+1)%poly.length]))return;
  }
  area/=2;
  if(area<48||area>2500||area<perimeter*1.4)return;
  let strong=0,total=0;
  const height=estimate(poly.map(pixel),'yes',(x,y)=>{
    const [m,p]=sample(x,y);
    if(m>=2.5&&m<=100&&p>=.55&&p<=1)strong++;
    total++;
    return [m,p];
  });
  if(!height||strong<3||strong*2<total)return;
  const id=50000000001+createHash('sha256').update(JSON.stringify(poly)).digest().readUIntBE(0,5);
  const mean=i=>round(poly.reduce((s,p)=>s+p[i],0)/poly.length);
  const building={id,poly,x:mean(0),y:mean(1),height,kind:'yes',name:'',inferred:true};
  return {building,score:strong/total,area};
}

const developed=new Set(['residential','commercial','retail','industrial']);
const openLines=new Set(['river','stream','tree_row']);
const setback=r=>r.width/2+(r.kind==='rail'?4:r.width>=7?3.2:2);
export function infill(map,polygons,sample,pins=[]){
  const region=district(map),kept=new Map();
  const candidates=polygons.map(p=>candidate(p,region,sample)).filter(Boolean);
  candidates.sort((a,b)=>b.score-a.score||b.area-a.area||a.building.id-b.building.id);
  const reserve=[
    {poly:[[-340,-240],[730,-240],[730,400],[-340,400]],pad:4},
    ...pins.map(p=>({poly:[p],pad:8})),
    ...map.places.filter(p=>['bus_stop','stop','station'].includes(p.kind)).map(p=>({poly:[[p.x,p.y]],pad:8})),
    ...(map.trees||[]).map(([x,y])=>({poly:[[x,y]],pad:2.5}))
  ];
  const buildings=[...map.buildings.filter(b=>!b.inferred),...reserve,...candidates.map(c=>c.building)];
  const grid=indexWorld({...map,buildings});
  const margin=Math.max(14,...map.roads.map(setback));
  for(const {building} of candidates){
    const {id,poly}=building;
    if(kept.has(id))continue;
    const local=nearby(grid,bounds(poly,margin));
    if(local.buildings.some(b=>(!b.inferred||kept.has(b.id))&&touches(poly,b.poly,b.pad??2.5)))continue;
    if(local.roads.some(r=>touches(poly,r.poly,setback(r),false)))continue;
    if(local.areas.some(a=>!developed.has(a.kind)&&
      touches(poly,a.poly,a.kind==='river'?14:a.kind==='stream'?5:3,!openLines.has(a.kind))))continue;
    kept.set(id,building);
  }
  return [...kept.values()].sort((a,b)=>a.id-b.id);
}

export function infillDistrict(map,polygons,sample){
  // Reserve both the original mapped footprints and any new or reshaped
  // shopfronts, temple stairs and doorways loaded by the playable map.
  const original=map.buildings.filter(b=>!b.inferred);
  const game={...map,buildings:original.map(b=>({...b})),roads:map.roads.map(r=>({...r}))};
  prepareDiningBlock(game);
  prepareShrines(game);
  prepareSites(game);
  const places=placesForMap(game,makeStops(game));
  const pins=places.flatMap(p=>p.entrances||(p.approach?[p.approach]:[]));
  const mapped=new Set(original.map(b=>b.poly));
  const buildings=original.concat(game.buildings.filter(b=>!mapped.has(b.poly)));
  return infill({...map,buildings},polygons,sample,pins.concat(Object.values(shrineEntrances)));
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=process.argv[2];
  if(!dir)throw Error('Usage: node scripts/baner-infill.mjs <cache-directory>');
  const map=JSON.parse(await readFile(new URL('../dist/baner.json',import.meta.url),'utf8'));
  if(map.center[0]!==18.5662296||map.center[1]!==73.7718478)throw Error('Unexpected map origin');
  const region=district(map),polygons=[];
  // WGS84 metres per degree at Amar Paradigm, matching baner-map.mjs.
  const xy=([lon,lat])=>[round((lon-map.center[1])*105561.83296354518),round((map.center[0]-lat)*110686.93644147248)];
  const tile=gunzipSync(await readFile(join(dir,'ms-india.geojsonl.gz'))).toString('utf8');
  for(const line of tile.trim().split('\n')){
    const {geometry:g}=JSON.parse(line);
    if(g?.type!=='Polygon'||g.coordinates.length!==1)continue;
    const ring=g.coordinates[0];
    if(ring.length<4||!ring.every(point)||distance(ring[0],ring.at(-1))!==0)continue;
    const poly=ring.slice(0,-1).map(xy);
    if(poly.every(p=>region.contains(...p)))polygons.push(poly);
  }
  if(!polygons.length)throw Error('No Baner footprints found in the tile');
  const original=map.buildings.filter(b=>!b.inferred).map(b=>b.poly);
  const sample=await raster(dir,original.concat(polygons).map(poly=>({poly:poly.map(pixel)})));
  const result=infillDistrict(map,polygons,sample);
  if(!result.length)throw Error('No corroborated footprints found');
  await writeFile(join(dir,'infill.json'),JSON.stringify(result)+'\n');
  console.log('In bounds',polygons.length,'retained',result.length);
}
