// This small section of the existing profile save contains no binary media.
// Each floor owns its switches, even when it shares a plan with another office.
export function restoreInteriors(value){
  const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const saved=value?.version===1?value:{};
  const flat=record(saved.flat)?{...saved.flat}:{};
  // A temporary Gallery id is valid only until this page is closed.
  if(!Number.isSafeInteger(flat.photo)||flat.photo<1)delete flat.photo;
  const fixtures={};
  for(const [id,fields] of Object.entries(saved.fixtures||{})){
    if(!/^[a-z][a-z0-9-]{0,30}$/.test(id)||!record(fields))continue;
    fixtures[id]=Object.fromEntries(Object.entries(fields).filter(([key,on])=>
      /^[0-9]+\/[a-zA-Z0-9-]+$/.test(key)&&typeof on==='boolean'));
  }
  const restored={version:1,flat,fixtures};
  if(fixtures.amar?.['9/parked']&&Number.isInteger(saved.parkingPaint)&&saved.parkingPaint>=0&&saved.parkingPaint<6){
    restored.parkingPaint=saved.parkingPaint;
  }
  return restored;
}

export function streetExit(stop,entry,door){
  if(!stop?.gates||!door)return entry;
  const side={'front-door':'front','west-door':'west','rear-door':'rear',ramp:'rear'}[door];
  return !side||side===entry?.side?entry:stop.gates.find(gate=>gate.side===side)??entry;
}
