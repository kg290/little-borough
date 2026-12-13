// The original walker atlas has three four-frame walks and four resting poses.
export function poseCell(options,rear,profile){
  if(options.riding||options.seated)return (options.riding?14:12)+Number(rear);
  const start=rear?4:profile?8:0;
  if(!options.moving||options.reduced)return start;
  const phase=Math.floor((options.step||0)/(Math.PI*.5))%4;
  return start+[1,2,3,0][phase];
}

const fabrics={teal:[49,120,94],gold:[165,112,53],violet:[109,84,128]};
const variants=new Map();

// Only dye the blue-green wool and the top of the cap. The seated and
// cycling poses are lower on the last row. Keep the original light and wear.
export function dyeCloth(data,width,outfit){
  if(!Object.hasOwn(fabrics,outfit))return;
  const fabric=fabrics[outfit];
  for(let i=0;i<data.length;i+=4){
    if(!data[i+3])continue;
    const row=Math.floor(i/(4*width));
    const y=row%44-(row>=132?7:0);
    const r=data[i],g=data[i+1],b=data[i+2];
    const cap=y>=3&&y<=7&&r>g*1.3&&r>65;
    const coat=y>=12&&y<=26&&g>r+5&&b>r+4&&b<g+14;
    if(!cap&&!coat)continue;
    const light=(r*.3+g*.59+b*.11)/(cap?126:92);
    for(let k=0;k<3;k++)data[i+k]=data[i+k]*.14+fabric[k]*light*.86;
  }
}

export function playerAtlas(source,outfit){
  // The starter save key is "red" for the rust cap. Use the untouched sheet.
  if(!Object.hasOwn(fabrics,outfit))return source;
  if(!variants.has(outfit)){
    const atlas=document.createElement('canvas');
    atlas.width=source.width;atlas.height=source.height;
    const c=atlas.getContext('2d');
    c.drawImage(source,0,0);
    const image=c.getImageData(0,0,atlas.width,atlas.height);
    dyeCloth(image.data,atlas.width,outfit);
    c.putImageData(image,0,0);variants.set(outfit,atlas);
  }
  return variants.get(outfit);
}
