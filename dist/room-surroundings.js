import {assetURL} from './asset-url.js';

const plates=['garden','court','yard','rooftops','arcade'];
const surroundings={
  exchange:'yard',
  greenhouse:'garden',florist:'garden',workshop:'yard',station:'yard',chandlery:'yard',gazette:'yard',
  bakery:'arcade',cafe:'arcade',post:'arcade',cinema:'arcade'
};
// A low-resolution strip of the same paintings keeps slow or interrupted loads drawable.
const preview=typeof Image==='undefined'?null:new Image();
if(preview)preview.src='data:image/webp;base64,UklGRh4CAABXRUJQVlA4IBICAABQDQCdASqgABYAPt1gpU4opaMiKzbeIRAbiWU8p6PiwlzwbIIxIBTd5/19dnT24is2PDn0r+Lyf0CSTz2t05L46+nKhVqAzIMiI3kqtJ476WM6T6wx/0/gNqpGhx7LEHaYOa+cGvFv9Z4Boury2zYeg0IAAP4jPuDQ4ZS9sMV/ZS9ipzQBBmb1sSdOErOAkTTiVDlD8ihcvH843du20IA90OLVS0Gkt3P6NDFtGlv3bf1vfBrX5DagVXdtzODHCsP5Bewtf+f9gbff/lUY3DAYx0WVSUrYtKittUI/ENywHi+TrRGfnbHgHFEHWi15E82s/JJ25dD1Ky3+X/wDhQUkgP/EoMsUKngnllEi/vbjqbBBgX8IZKjjfIgaLvUNRD5gQ4SI76iQiiGLfOdfp9/d5+o/ikJG6CUvEi0wO8a5ZtqxExnhVaqblGvnLy/K9el5NwQuV7dkHuzV3j9Eyyj3auTByLyVIcLgPa/wO8k6PmgM5H3oUeblGMdvkb1mR5BrgRHLNAxV0Y1TbwIPj6j+dCeL4D1x3vpxK2BHJPVlCXomIv9iqVzHpBwfIeVT5dNrCqKb3Uh8ieMsxzCV2OeNrYxATteUUftGfDaM9UiwdEfZ5iBCL5YXsAVPiKx0O8k+y8yg63XU5rfPkK98pRAGVLpROFU5QctEyO5fhRpkXCN0/QXT7T5vM+WLSaF4t4uAAA==';
const pictures=new Map();
const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));

export function drawRoomSurroundings(ctx,project,state,scene){
  const base=scene.surround||surroundings[scene.buildingId]||'court';
  const floor=scene.floor??0;
  const name=floor>=2&&(base==='court'||base==='arcade')?'rooftops':base;
  let image=pictures.get(name);
  if(!image&&preview){
    image=new Image();image.src=assetURL('./art/surround-'+name+'.webp',import.meta.url);
    pictures.set(name,image);
  }
  const {width,height}=ctx.canvas;
  const scale=Math.max(width/3,height/2)*1.07;
  const w=Math.ceil(3*scale),h=Math.ceil(2*scale);
  const [l,t,r,b]=scene.bounds;
  const [cx,cy]=project((l+r)/2,(t+b)/2,20);
  const dx=state.reduced?0:clamp((cx-width*.5)*.15,-14,14);
  const dy=state.reduced?0:clamp((cy-height*.5)*.12,-9,9);
  const x=Math.round(clamp((width-w)*.50+dx,width-w,0));
  const y=Math.round(clamp((height-h)*(.58-.10*floor)+dy,height-h,0));
  ctx.imageSmoothingEnabled=false;
  if(image?.complete&&image.naturalWidth)ctx.drawImage(image,x,y,w,h);
  else if(preview?.naturalWidth)ctx.drawImage(preview,plates.indexOf(name)*32,0,32,22,x,y,w,h);
  else {ctx.fillStyle='#47554f';ctx.fillRect(0,0,width,height);}
  const dark=clamp(state.time<12?(7-state.time)/2:(state.time-17)/3,0,1);
  // Keep the surrounding street behind the cutaway even in full sun.
  ctx.fillStyle='rgba(26,24,48,'+(.21+dark*.42)+')';ctx.fillRect(0,0,width,height);
}
