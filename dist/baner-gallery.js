import {profileStorage} from './baner-profiles.js';

// Keep photographs on the device. No base64 payloads in game saves or
// multiplayer packets. IndexedDB can store PNG blobs without another copy.
function openGallery(name,store){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(name,1);
    request.onupgradeneeded=()=>request.result.createObjectStore(store,{keyPath:'id',autoIncrement:true});
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('Gallery busy'));
    request.onsuccess=()=>resolve(request.result);
  });
}
async function withPhotos(name,write,operation,store='photos'){
  const db=await openGallery(name,store);
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction(store,write?'readwrite':'readonly');
      const query=operation(tx.objectStore(store));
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
export function createGallery({body,sheet,el,button,profile,close,s,save}){
  const database=profileStorage(profile,'little-borough.pune.photos');
  const edits=profileStorage(profile,'little-borough.pune.edit');
  let temporary;
  // One non-destructive studio edit per profile. A blocked database still
  // allows the editor and the auditorium to share a cut during this session.
  const cut={
    async read(){
      if(temporary)return temporary;
      try{return await withPhotos(edits,false,p=>p.get(1),'edits');}catch{return null;}
    },
    async save(item){
      try{await withPhotos(edits,true,p=>p.put({...item,id:1}),'edits');temporary=null;return true;}
      catch{temporary=item;return false;}
    },
    async remove(){
      try{await withPhotos(edits,true,p=>p.delete(1),'edits');}
      catch{if(!temporary)return false;}
      temporary=null;
      return true;
    }
  };
  const memory=new Map(),pending=new Set();
  let sequence=0,frame;
  function unframe(id){
    if(frame?.id===id)frame=null;
    const flat=s?.interiors?.flat;
    if(flat?.photo===id){delete flat.photo;save();}
  }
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
  // Decode the chosen print once, outside the game's drawing loop. Keep
  // only its numeric key in the home save, not a second copy of the image.
  function photo(id){
    if(!Number.isSafeInteger(id))return null;
    if(id!==frame?.id){
      const image=new Image();
      frame={id,image};
      const load=entry=>{
        if(image!==frame?.image)return;
        if(entry?.blob)link(image,entry.blob);
        else unframe(id);
      };
      if(id<0)load(memory.get(id));
      else withPhotos(database,false,p=>p.get(id)).then(load,()=>{});
    }
    return frame?.image.complete&&frame.image.naturalWidth?frame.image:null;
  }
  async function show(back,pick){
    sheet(pick?'Choose a print':'Gallery','handset app');
    if(back)button('‹ Apps',back);
    const loading=el('small',pending.size?'Saving photograph…':'Opening photographs…');
    await Promise.allSettled(pending);
    let items=[];
    try{items=await withPhotos(database,false,p=>p.getAll());}catch{}
    if(!loading.isConnected)return;
    items=[...items,...memory.values()].sort((a,b)=>b.date-a.date);
    loading.textContent=items.length?items.length+' on this device'+(memory.size?' · Some saved for this session only':''):'Use the phone camera to take your first picture.';
    const list=el('div','',body,'gallery');
    for(const item of items){
      const btn=button('',()=>{
        if(!pick){inspect(item,back);return;}
        close();pick(item.id);
      },list);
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
          unframe(item.id);
          if(remove.isConnected)show(back);
        }catch{remove.textContent='Could not delete. Try again';}
      };
    });
  }
  return {capture,show,photo,cut,choose:callback=>show(null,callback)};
}
