import {profileStorage} from './baner-profiles.js';

// Keep photographs on the device. No base64 payloads in game saves or
// multiplayer packets. IndexedDB can store PNG blobs without another copy.
function openGallery(name){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(name,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('photos',{keyPath:'id',autoIncrement:true});
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('Gallery busy'));
    request.onsuccess=()=>resolve(request.result);
  });
}
async function withPhotos(name,write,operation){
  const db=await openGallery(name);
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('photos',write?'readwrite':'readonly');
      const query=operation(tx.objectStore('photos'));
      tx.oncomplete=()=>resolve(query.result);
      tx.onabort=()=>reject(tx.error||new Error('Photo store unavailable'));
      tx.onerror=()=>reject(tx.error);
    });
  }finally{db.close();}
}
export function download(blob,name){
  const a=document.createElement('a'),url=URL.createObjectURL(blob);
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
export function createGallery({body,sheet,el,button,profile}){
  const database=profileStorage(profile,'little-borough.pune.photos');
  const memory=new Map(),pending=new Set();
  let sequence=0;
  function link(image,blob){
    const url=URL.createObjectURL(blob);
    image.onload=image.onerror=()=>URL.revokeObjectURL(url);
    image.src=url;
  }
  async function store(blob,label){
    const entry={blob,label,date:Date.now()};
    try{await withPhotos(database,true,photos=>photos.add(entry));return true;}
    catch{
      const id=--sequence;memory.set(id,{...entry,id});
      return false;
    }
  }
  // A browser may defer toBlob until the next idle frame, even past a reload.
  // Encode the small pixel canvas at shutter time and start the write now.
  async function capture(canvas,label){
    const data=canvas.toDataURL('image/png').split(',')[1];
    if(!data)return null;
    const binary=atob(data),bytes=new Uint8Array(binary.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
    const blob=new Blob([bytes],{type:'image/png'});
    const write=store(blob,label).then(permanent=>({blob,permanent}));
    pending.add(write);
    try{return await write;}finally{pending.delete(write);}
  }
  async function show(back){
    sheet('Gallery','handset app');
    button('‹ Apps',back);
    const loading=el('small',pending.size?'Saving photograph…':'Opening photographs…');
    await Promise.allSettled(pending);
    let items=[];
    try{items=await withPhotos(database,false,p=>p.getAll());}catch{}
    if(!loading.isConnected)return;
    items=[...items,...memory.values()].sort((a,b)=>b.date-a.date);
    loading.textContent=items.length?items.length+' on this device'+(memory.size?' · Some saved for this session only':''):'Use the phone camera to take your first picture.';
    const list=el('div','',body,'gallery');
    for(const item of items){
      const btn=button('',()=>inspect(item,back),list);
      const img=el('img','',btn);img.alt=item.label;link(img,item.blob);
      el('span',item.label,btn);
    }
  }
  function inspect(item,back){
    sheet('Photograph','handset app');
    button('‹ Gallery',()=>show(back));
    const img=el('img','',body,'print');img.alt=item.label;link(img,item.blob);
    el('strong',item.label);
    button('Download PNG',()=>download(item.blob,'Pune - '+item.date+'.png'),body,'gold');
    const remove=button('Delete photo',()=>{
      remove.textContent='Confirm deletion';
      remove.onclick=async()=>{
        try{
          if(item.id<0)memory.delete(item.id);
          else await withPhotos(database,true,p=>p.delete(item.id));
          if(remove.isConnected)show(back);
        }catch{remove.textContent='Could not delete. Try again';}
      };
    });
  }
  return {capture,show};
}
