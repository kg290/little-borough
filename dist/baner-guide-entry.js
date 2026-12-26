import {assetURL} from './asset-url.js';

// A shared link can be read before the player picks an avatar. Loading the
// guide never blocks the initial profile screen or the first frame of play.
export function guideEntry(map,places,paths){
  const dialog=document.getElementById('guide');
  const browse=document.getElementById('browse-guide');
  const nearby=document.getElementById('nearby');
  let game,guide,pending,request,queued;
  const place=new URL(location.href).searchParams.get('place');
  const host={
    map,places,paths,dialog,
    get game(){return game;},
    go(place,atlas){
      if(!game){queued=place;dialog.close();return;}
      dialog.close();
      if(atlas)game.openMap(place);
      else game.travel(place);
    }
  };
  function prepare(){
    if(!pending){
      const css=document.createElement('link');
      css.rel='stylesheet';css.href=assetURL('./baner-discovery.css',import.meta.url);
      const styled=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=reject;});
      document.head.append(css);
      pending=Promise.all([import(assetURL('./baner-discovery.js',import.meta.url)),styled])
        .then(([app])=>guide=app.createGuide(host)).catch(error=>{pending=null;css.remove();throw error;});
    }
    return pending;
  }
  function open(options={}){
    const token=request=Symbol();
    game?.release();
    if(!dialog.open)dialog.showModal();
    if(guide)return guide.open(options);
    dialog.innerHTML='<p class="guide-loading" id="guide-title" role="status">Opening Baner guide…</p><button>Close</button>';
    dialog.querySelector('button').onclick=()=>dialog.close();
    prepare().then(app=>{if(dialog.open&&request===token)app.open(options);}).catch(()=>{
      const message=dialog.querySelector('.guide-loading');
      if(message&&request===token)message.textContent='Couldn’t load the guide. Check your connection and reopen it.';
    });
  }
  if(browse){browse.disabled=false;browse.onclick=()=>open();}
  nearby.onclick=()=>open();
  dialog.addEventListener('close',()=>{guide?.close();game?.release();});
  if(place)open({id:place});
  return {
    open,get active(){return dialog.open;},
    connect(context){
      game=context;
      guide?.connect();
      if(queued)game.travel(queued);
      const warm=()=>prepare().catch(()=>{});
      if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:5000});
      else setTimeout(warm,1500);
    },
    atlas:()=>prepare().then(app=>app.directory.atlas),
    frontage:entry=>guide?.frontage(entry),
    spot:spot=>guide?.directory.forSpot(spot),
    near:point=>guide?.near(point),
    arrived:spot=>guide?.arrived(spot)
  };
}
