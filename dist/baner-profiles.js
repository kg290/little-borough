import {getAvatar} from './baner-avatars.js';

// Shared with the API. Reject invisible characters before normalising spaces.
export function profileName(value){
  if(typeof value!=='string'||value.length>100||/[\p{C}\p{Default_Ignorable_Code_Point}]/u.test(value))return '';
  const name=value.normalize('NFKC').trim().replace(/\s+/gu,' ');
  return [...name].length<=18&&/^[\p{L}\p{N}][\p{L}\p{N}\p{M} _-]*$/u.test(name)?name:'';
}
export const nameKey=name=>profileName(name).toLowerCase().toUpperCase().toLowerCase().normalize('NFKC');
export const validKey=key=>typeof key==='string'&&/^[a-f0-9]{32}$/.test(key);
export const profileStorage=(profile,base)=>profile&&!profile.primary?base+'.'+nameKey(profile.name):base;

const bookKey='little-borough.pune.profiles.v1';
export function newKey(){
  return Array.from(crypto.getRandomValues(new Uint8Array(16)),i=>i.toString(16).padStart(2,'0')).join('');
}
export function profileBook(storage){
  function read(){
    const value=JSON.parse(storage.getItem(bookKey)||'[]');
    if(!Array.isArray(value))throw Error('Invalid profile list');
    return value.filter(p=>validKey(p?.key)&&profileName(p.name)&&getAvatar(p.avatar));
  }
  function write(rows){storage.setItem(bookKey,JSON.stringify(rows));}
  function list(){return read().filter(p=>!p.pending);}
  function pending(name){return read().find(p=>p.pending&&(!name||nameKey(name)===nameKey(p.name)))||null;}
  function prepare(name,avatar){
    const rows=read(),same=rows.find(p=>nameKey(p.name)===nameKey(name));
    if(same&&!same.pending)throw Error('Already saved on this browser');
    const legacy=!rows.length&&storage.getItem('little-borough.pune.guest');
    const key=same?.key||(validKey(legacy)?legacy:newKey());
    // Write first, so an interrupted registration can retry with its original secret.
    const draft={name:profileName(name),key,avatar,pending:true};
    write([draft,...rows.filter(p=>p.key!==key)]);
    return draft;
  }
  function discard(draft){write(read().filter(p=>!p.pending||p.key!==draft.key));}
  function accept(draft){
    const rows=read(),saved=rows.find(p=>!p.pending&&p.key===draft.key);
    // Unscoped photos may outlive a localStorage reset. Only inherit that
    // database when there is also evidence of a pre-profile Baner save.
    const legacy=storage.getItem('little-borough.baner.v1')||storage.getItem('little-borough.pune.saved-pins')||
      validKey(storage.getItem('little-borough.pune.guest'));
    const primary=!!legacy&&!rows.some(p=>!p.pending);
    const profile=saved||{name:draft.name,key:draft.key,avatar:draft.avatar,primary};
    write([profile,...rows.filter(p=>p.key!==profile.key)]);
    return Object.freeze(profile);
  }
  return {list,pending,prepare,accept,discard,select:accept};
}
