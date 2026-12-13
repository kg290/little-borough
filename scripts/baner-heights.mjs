// Run explicitly after baner-map.mjs. Only this script reads the remote rasters.
// Google Research Open Buildings Temporal v1, June 2023, ODbL 1.0, Copernicus Sentinel-2.
// https://storage.googleapis.com/open-buildings-temporal-data/v1/manifests/3b_EPSG_32643_2023_06_30.json
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {inflateSync} from 'node:zlib';

const base='https://storage.googleapis.com/open-buildings-temporal-data/v1/geotiffs/3bc2c_2023_06_30/';
const files=['tile_2DNHa7-VevQ.tif','tile_sLUpHHDznnw.tif'];
const width=3125,side=512,across=Math.ceil(width/side);

// EPSG:32643 at Amar Paradigm relative to the west tile's (359848,2062372).
// shortcut: the local affine fit is within 1 m in Baner, reproject for other cities.
export function pixel([x,y]){
  return [(10549.8945+.9998*x-.00682*y)/4,(9096.8531+.9998*y+.00682*x)/4];
}

export async function range(dir,url,start,end){
  if(end<start||end-start>=8*1024*1024)throw Error('Invalid TIFF block row');
  const file=new URL(url).pathname.split('/').at(-1);
  const path=join(dir,file+'-'+start+'-'+end);
  try{
    const cached=await readFile(path);
    if(cached.length===end-start+1)return cached;
  }catch(e){if(e.code!=='ENOENT')throw e;}
  const response=await fetch(url,{headers:{Range:'bytes='+start+'-'+end},signal:AbortSignal.timeout(60000)});
  if(response.status!==206||!response.headers.get('content-range')?.startsWith('bytes '+start+'-'+end+'/')){
    await response.body?.cancel();
    throw Error('Expected partial TIFF response, got '+response.status+' for '+file);
  }
  const bytes=Buffer.from(await response.arrayBuffer());
  if(bytes.length!==end-start+1)throw Error('Incomplete TIFF range');
  await writeFile(path,bytes);
  return bytes;
}

// Both public datasets use square, little-endian TIFFs with floating-point prediction.
export function blockIndex(header,pixels,blockSize,bands){
  const u16=i=>header.readUInt16LE(i),u32=i=>header.readUInt32LE(i);
  if(header.toString('hex',0,4)!=='49492a00')throw Error('Expected little endian TIFF');
  const visited=new Set();
  for(let p=u32(4);p&&!visited.has(p);){
    visited.add(p);
    const n=u16(p),tags={};p+=2;
    for(let i=0;i<n;i++,p+=12)tags[u16(p)]=u32(p+8);
    if(tags[256]===pixels&&tags[257]===pixels&&tags[322]===blockSize&&tags[323]===blockSize&&
      tags[259]===8&&tags[317]===3&&tags[284]===(bands===1?1:2)&&tags[277]===bands){
      return i=>[u32(tags[324]+i*4),u32(tags[325]+i*4)];
    }
    p=u32(p);
  }
  throw Error('Missing '+pixels+' px TIFF index');
}

export function decodeBlock(data,size=side){
  const bytes=size*size*4,raw=inflateSync(data,{maxOutputLength:bytes});
  if(raw.length!==bytes)throw Error('Incomplete TIFF block');
  const out=new Float32Array(size*size),value=Buffer.alloc(4);
  // Predictor 3 stores deltas across the entire shuffled row, most significant bytes first.
  for(let row=0;row<raw.length;row+=4*size){
    for(let i=row+1;i<row+4*size;i++)raw[i]+=raw[i-1];
    for(let x=0;x<size;x++){
      const i=row+x;
      for(let j=0;j<4;j++)value[j]=raw[i+j*size];
      out[row/4+x]=value.readFloatBE();
    }
  }
  return out;
}

// Centre-of-cell scanlines retain concave outlines and exclude adjacent roofs.
function* cells(poly){
  const ys=poly.map(p=>p[1]),bottom=Math.max(...ys);
  for(let y=Math.ceil(Math.min(...ys)-.5)+.5;y<bottom;y++){
    const cuts=[];
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[u,v]=poly[j];
      if((b>y)!==(v>y))cuts.push(a+(u-a)*(y-b)/(v-b));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i<cuts.length;i+=2){
      for(let x=Math.ceil(cuts[i]-.5);x+.5<cuts[i+1];x++)yield [x,y-.5];
    }
  }
}

const block=(x,y)=>Math.floor(y/side)*across+Math.floor((x%width)/side);
export async function raster(dir,buildings){
  const tiles=files.map(()=>new Map());
  for(const {poly} of buildings)for(const [x,y] of cells(poly)){
    if(x<0||x>=2*width||y<0||y>=width)throw Error('Outside the Baner rasters');
    const tile=tiles[Math.floor(x/width)],id=block(x,y);
    if(!tile.has(id))tile.set(id,[]);
  }
  for(const [i,file] of files.entries()){
    // The 4 m overview matches the model's effective resolution.
    const tile=tiles[i],entry=blockIndex(await range(dir,base+file,0,131071),width,side,3);
    for(let row=0;row<across;row++){
      const ids=[...tile.keys()].filter(id=>Math.floor(id/across)===row).sort((a,b)=>a-b);
      if(!ids.length)continue;
      // Coalesce adjacent blocks of band 2 (metres) and band 3 (building presence).
      for(const band of [1,2]){
        const ranges=ids.map(id=>entry(band*across*across+id));
        const start=ranges[0][0],[last,len]=ranges.at(-1);
        const chunk=await range(dir,base+file,start,last+len-1);
        ranges.forEach(([offset,n],j)=>tile.get(ids[j]).push(decodeBlock(chunk.subarray(offset-start,offset-start+n))));
      }
    }
  }
  return (x,y)=>{
    const bands=tiles[Math.floor(x/width)].get(block(x,y));
    const p=(y%side)*side+(x%width)%side;
    return [bands[0][p],bands[1][p]];
  };
}

const skip=new Set(['construction','shed','roof','garage','garages','guardhouse','hut','toilets','train_station','stadium']);
export function estimate(poly,kind,sample){
  if(skip.has(kind))return;
  let total=0;
  const heights=[];
  for(const [x,y] of cells(poly)){
    const [height,presence]=sample(x,y);
    if(presence>=.45&&presence<=1&&height>0&&height<=100)heights.push(height);
    total++;
  }
  if(heights.length<3||heights.length<total*.4)return;
  heights.sort((a,b)=>a-b);
  const h=heights[Math.floor((heights.length-1)*.5)];
  // Baner's level-tagged apartments run about 4 m above the raster. Above
  // 36 m the model overstates tower heights, so retain half the excess.
  const metres=h>36?(h+36)/2:kind==='apartments'?Math.min(36,h+4):h;
  // Reject implausible towers on small roofs beside a much taller neighbour.
  if(h<2.5||metres>2*total+4)return;
  return Math.round(metres*10)/10;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=process.argv[2];
  if(!dir)throw Error('Usage: node scripts/baner-heights.mjs <cache-directory>');
  const map=JSON.parse(await readFile(new URL('../dist/baner.json',import.meta.url),'utf8'));
  if(map.center[0]!==18.5662296||map.center[1]!==73.7718478)throw Error('Unexpected map origin');
  await mkdir(dir,{recursive:true});
  const buildings=map.buildings.map(b=>({...b,poly:b.poly.map(pixel)}));
  const sample=await raster(dir,buildings),heights={},errors=[];
  for(const b of buildings){
    const h=estimate(b.poly,b.kind,sample);
    if(!h)continue;
    if(b.measured)errors.push(Math.abs(h-b.height));
    if(b.landmark)console.log(b.name,b.height,h);
    if(!b.measured&&!b.landmark)heights[b.id]=h;
  }
  errors.sort((a,b)=>a-b);
  console.log('Estimates',Object.keys(heights).length,'mapped checks',errors.length,
    'median absolute error (m)',errors[Math.floor(errors.length/2)]?.toFixed(1));
  await writeFile(join(dir,'heights.json'),JSON.stringify(heights)+'\n');
}
