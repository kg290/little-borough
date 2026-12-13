export const floorNumber=room=>room.floor===0?'G':String(room.floor);
export function floorsFor(rooms,room){
  if(!room?.buildingId)return [];
  return Object.values(rooms).filter(f=>f.buildingId===room.buildingId).sort((a,b)=>a.floor-b.floor);
}
export function liftRoute(from,to){
  if(!from?.lift||!to?.lift||from.id===to.id||from.buildingId!==to.buildingId)return null;
  const landing=to.liftLanding;
  if(!Array.isArray(landing)||!landing.every(Number.isFinite))return null;
  return {target:to,landing,direction:Math.sign(to.floor-from.floor)};
}
