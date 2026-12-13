// Each production document pins its own files, even during a rollout.
const manifest=globalThis.document?.getElementById?.('asset-paths');
const packaged=manifest?JSON.parse(manifest.textContent):null;

export function assetURL(relative,moduleURL,productionName=relative){
  if(packaged){
    const path=packaged[productionName];
    if(!path)throw new Error('Missing game asset '+productionName);
    return new URL(path,document.baseURI).href;
  }
  const asset=new URL(relative,moduleURL),build=new URL(moduleURL).searchParams.get('v');
  if(build)asset.searchParams.set('v',build);
  return asset.href;
}

export function loadImage(relative,moduleURL){
  if(typeof Image==='undefined')return null;
  const image=new Image();
  image.src=assetURL(relative,moduleURL);
  return image;
}
