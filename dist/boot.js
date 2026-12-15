(async function(){
  const root=document.documentElement;
  const packaged=root.dataset.build;
  let release,updating=false,checking=null,lastCheck=Date.now();
  async function manifest(){
    const response=await fetch('./release.json',{cache:'no-cache'});
    if(!response.ok)throw Error('Release information unavailable');
    const data=await response.json();
    if(!/^[0-9a-f]{16}$/.test(data.build)||!Array.isArray(data.modules))throw Error('Invalid release information');
    return data;
  }
  async function compare(build){
    if(!build||build===release?.build||updating||!navigator.onLine)return;
    updating=true;
    const pending=[];
    window.dispatchEvent(new CustomEvent('borough:before-update',{detail:{waitUntil:p=>pending.push(p)}}));
    await Promise.allSettled(pending);
    if(!navigator.onLine){updating=false;return;}
    location.reload();
  }
  function check(){
    if(!document.hidden&&!checking&&Date.now()-lastCheck>=30000){
      lastCheck=Date.now();
      checking=manifest().then(next=>compare(next.build)).catch(()=>{}).finally(()=>{checking=null;});
    }
    return checking;
  }
  try{
    release=packaged?{build:packaged}:await manifest();
  }catch{}
  try{
    if(release&&!packaged){
      const imports={};
      for(const name of release.modules)imports['./'+name]='./'+name+'?v='+release.build;
      const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports});
      document.head.append(map);
      root.dataset.build=release.build;
    }
    const entry=packaged?document.getElementById('game-entry').href:
      document.querySelector('main[data-city="baner"]')?'./baner.js':'./game.js';
    await import(entry);
    if(root.hasAttribute('data-live-preview')){
      const stream=new EventSource('./__changes');
      stream.addEventListener('version',e=>compare(e.data));
    }
    document.addEventListener('visibilitychange',check);
    window.addEventListener('focus',check);
    window.addEventListener('pageshow',check);
    window.addEventListener('online',check);
    // Active production tabs also check on focus and reconnect. Avoid a
    // request per minute per player during long uninterrupted sessions.
    setInterval(check,packaged?300000:60000);
  }catch(error){
    console.error(error);
    document.getElementById('title-screen')?.close();
    document.getElementById('profiles')?.close();
    const loading=document.getElementById('loading');
    if(loading){
      loading.querySelector('p').textContent='The city could not load. Check your connection and try again.';
      loading.querySelector('button').hidden=false;
      return;
    }
    const toast=document.getElementById('toast');
    toast.hidden=false;toast.replaceChildren('The game could not open. ');
    const again=document.createElement('button');again.textContent='Try again';again.onclick=()=>location.reload();toast.append(again);
  }
})();
