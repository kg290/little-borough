// Copernicus GLO-30 Public, N18 E073. EGM2008 elevations, in metres.
// https://registry.opendata.aws/copernicus-dem/
// https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM
import {mkdir,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {blockIndex,decodeBlock,range} from './baner-heights.mjs';

const name='Copernicus_DSM_COG_10_N18_00_E073_00_DEM';
const url='https://copernicus-dem-30m.s3.amazonaws.com/'+name+'/'+name+'.tif';
const side=1024;
const source='produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.';
const notice='The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.';
const licence='https://dataspace.copernicus.eu/sites/default/files/media/files/2025-06/copernicus_contributing_mission_data_access_v2_cop_dem_licenses.pdf#page=22';

// One arcsecond sample centres start at 73° E, 19° N. The entire district
// and its horizon fit inside column 2, row 1 of this 4-by-4 block layout.
export function elevation(tile,x,y){
  const col=(73.7718478+x/105561.833-73)*3600-2*side;
  const row=(19-18.5662296+y/110686.936)*3600-side;
  const u=Math.floor(col),v=Math.floor(row),i=u+side*v;
  if(u<0||u+1>=side||v<0||v+1>=side)throw Error('Outside the Baner terrain block');
  const mix=j=>tile[j]+(tile[j+1]-tile[j])*(col-u);
  return mix(i)*(1-row+v)+mix(i+side)*(row-v);
}

export function relief(surface,cols){
  function filter(source,reduce){
    return source.map((_,i)=>{
      const values=[];
      for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
        const j=i+y*cols+x;
        if(i%cols+x>=0&&i%cols+x<cols&&j>=0&&j<source.length)values.push(source[j]);
      }
      return reduce(values);
    });
  }
  // The source is a surface model. A local median removes single-point noise,
  // then a morphological opening suppresses narrow roofs while retaining hills.
  const median=filter(surface,a=>a.sort((x,y)=>x-y)[a.length>>1]);
  const lows=filter(median,a=>Math.min(...a));
  const opened=filter(lows,a=>Math.max(...a));
  return filter(opened,a=>Math.round(a.reduce((sum,h)=>sum+h,0)/a.length));
}

export function terrain(tile){
  const left=-4500,top=-4320,step=30,cols=351,rows=305;
  const points=Array.from({length:cols*rows},(_,i)=>
    elevation(tile,left+i%cols*step,top+Math.floor(i/cols)*step));
  if(points.some(h=>!Number.isFinite(h)||h<400||h>1000))throw Error('Invalid Pune elevation');
  return {source,notice,licence,left,top,step,cols,rows,values:relief(points,cols)};
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const dir=process.argv[2];
  if(!dir)throw Error('Usage: node scripts/baner-elevation.mjs <cache-directory>');
  await mkdir(dir,{recursive:true});
  const entry=blockIndex(await range(dir,url,0,4095),3600,side,1);
  const [start,length]=entry(6);
  const grid=terrain(decodeBlock(await range(dir,url,start,start+length-1),side));
  await writeFile(join(dir,'terrain.json'),JSON.stringify(grid)+'\n');
  console.log('Terrain',grid.cols,grid.rows,'step (m)',grid.step);
}
