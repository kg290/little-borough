import {westWings} from './indoor-west.js';
import {eastWings} from './indoor-east.js';
import {centralInteriors} from './central-interiors.js';
import {upperFloors} from './upper-floors.js';
import {canStand,routeTo} from './world.js';
import {liftGeometry} from './lift-art.js';

// Two upper rooms are chosen per address from its authored furnishings and activities.
// References 0–3 are the original rooms. References 4–7 are the post and café upper rooms.
const plans={
  exchange:['Covered market',1,2,'floralBench','flowerBuckets','floralBench'],
  home:['Living & sleeping room',2,3,'desk','linenCabinet','sewingDesk'],
  workshop:['Repair counter',2,1,'counter','partsBin','testBench'],
  reading:['Reading hall',2,3,'readingTable','flatFile','bookPress'],
  bakery:['Bakehouse',2,1,'breadCase','flourSacks','doughBench'],
  florist:['Flower shop',1,2,'floralBench','flowerBuckets','potting'],
  clinic:['Reception & examination',1,2,'clinicDesk','medicine','autoclave'],
  post:['Post hall',4,6,'postalGrille','pigeonholes','lightDesk'],
  cafe:['Coffee bar',4,6,'coffeeBar','cupBoard','espresso'],
  clockmaker:['Clock showroom',3,2,'clockBench','partsBin','gearLathe'],
  station:['Ticket hall',1,2,'ticketBooth','luggageCart','clinicDesk'],
  greenhouse:['Palm gallery',3,2,'potting','specimens','coldFrame'],
  chandlery:['Ship supply shop',1,2,'ropeRack','ropeRack','sailMachine'],
  alder:['Apartment vestibule',2,3,'letterBank','plant','specimens'],
  gazette:['Publications hall',1,2,'newsstand','pigeonholes','rotaryPress'],
  cinema:['Lyric ticket foyer',1,2,'ticketBooth','reelCabinet','filmProjector']
};
export const centralSize={alder:[13,11],gazette:[14,11],cinema:[14.5,12],exchange:[13,11]};
const areaIds=['annex-center','annex-store','annex-work'];
const tags=['','Upper','Loft'];
const additionalGoods={
  cafeLoft:[['espresso',7.25,4.45,2.45,1.28]],
  cinemaUpper:[['reelCabinet',3.24,4.86,1.46,.82]]
};
const rect=g=>[g[1],g[2],g[1]+g[3],g[2]+g[4]];
const overlaps=([l,t,r,b],[L,T,R,B],gap=0)=>r+gap>L&&l-gap<R&&b+gap>T&&t-gap<B;
function nearestDistance([l,t,r,b],x,y){
  return Math.hypot(x-Math.max(l,Math.min(x,r)),y-Math.max(t,Math.min(y,b)));
}
export function setupFloor(scene,source,base,wanted,extra=[],stair){
  const {floor}=scene;
  const [nativeW,nativeD]=source.size||[12,10];
  const w=Math.min(13,nativeW),d=Math.min(12,nativeD),sx=w/nativeW,sy=d/nativeD;
  const goods=[...source.goods,...(additionalGoods[scene.id]||[])],features=source.features.map(f=>({...f}));
  for(const [g,f] of extra){goods.push([...g]);features.push({...f});}
  if(stair){goods.push([stair.kind,stair.x,stair.y,stair.w,stair.d,stair.feature.id]);features.push({...stair.feature});}
  const records=goods.map(g=>({original:[...g],item:[g[0],g[1]*sx,g[2]*sy,g[3]*sx,g[4]*sy,g[5]]}));
  // The call station stays in sight of the street door. Favor an existing gap between back-wall cabinets.
  const liftW=2.65,liftD=1.65;let best=Infinity,liftX=0;
  for(let x=.34;x+liftW<w-.28;x+=.17){
    const blocked=[x-.12,0,x+liftW+.12,liftD+.72];
    let score=Math.abs(x+liftW/2-w*.48)*.25;
    for(const {item} of records){const [L,T,R,B]=rect(item);
      const contact=Math.max(0,Math.min(R,blocked[2])-Math.max(L,blocked[0]))*Math.max(0,Math.min(B,blocked[3])-Math.max(T,0));
      if(contact)score+=12+contact*3+(item[5]?4:0)+(item[0]==='pictureScreen'?65:0);
    }
    if(score<best){best=score;liftX=x;}
  }
  const cx=liftX+liftW/2;
  scene.lift={x:liftX,y:0,w:liftW,d:liftD,floor,building:base};
  const {cabin,landing:liftLanding}=liftGeometry(scene.lift);
  scene.lift.cabin=cabin;scene.liftLanding=liftLanding;
  const front=4.75*sx;
  const held=[[liftX-.10,0,liftX+liftW+.1,liftD+.75],[cx-.48,liftD,cx+.48,d*.44]];
  if(!floor)held.push([front-.65,d-2.55,front+.65,d],
    [cx-.46,liftD,cx+.46,d-1.9],[Math.min(front,cx)-.46,d-2.65,Math.max(front,cx)+.46,d-1.83]);
  function fits(x,y,fw,fd){
    return x>=.11&&y>=.1&&x+fw<=w-.12&&y+fd<=d-.12&&!held.some(b=>overlaps([x,y,x+fw,y+fd],b,.055));
  }
  const waiting=[];
  for(const rec of records){
    const [,x,y,fw,fd]=rec.item;
    if(fits(x,y,fw,fd))held.push(rect(rec.item));else waiting.push(rec);
  }
  for(const rec of waiting){
    const [,ox,oy,fw,fd]=rec.item;let winner=null,rank=Infinity;
    for(let y=.21;y+fd<=d-.12;y+=.24)for(let x=.21;x+fw<=w-.12;x+=.24){
      if(!fits(x,y,fw,fd))continue;
      const value=Math.hypot(x-ox,y-oy)+Math.max(0,1.25-Math.abs(x+fw/2-cx))*.7;
      if(value<rank){rank=value;winner=[x,y];}
    }
    if(!winner)throw new Error('No place for '+rec.item[0]+' in '+scene.id);
    [rec.item[1],rec.item[2]]=winner;held.push(rect(rec.item));
  }
  scene.frontSize=[w,d];scene.bounds=[0,0,w,d];scene.wingGoods=records.map(rec=>rec.item);
  scene.solids=scene.wingGoods.map(rect);
  scene.solids.push([liftX,0,liftX+.10,liftD],[liftX+liftW-.10,0,liftX+liftW,liftD]);
  scene.features=[];scene.walls=[];scene.partitions=[];scene.passages=[];
  const wall=(x,y,endX,endY,style)=>scene.walls.push({x,y,endX,endY,style,area:0});
  if(!scene.originalShell){
    const style=source.openAir?'sill':'outside';
    if(liftX>.2)wall(0,0,liftX,0,style);
    if(liftX+liftW<w-.2)wall(liftX+liftW,0,w,0,style);
    wall(0,0,0,d,style);
  }
  wall(w,0,w,d,'sill');
  if(floor)wall(0,d,w,d,'sill');
  else{wall(0,d,front-1.03,d,'sill');wall(front+1.03,d,w,d,'sill');}
  const occupied=[[...cabin],[...scene.liftLanding]];
  const reference={x:scene.liftLanding[0],y:scene.liftLanding[1]};
  function landing(x,y,space=.60){
    const isClear=(px,py)=>canStand(scene,px,py,.25)&&occupied.every(([a,b])=>Math.hypot(px-a,py-b)>=space);
    if(isClear(x,y)&&routeTo(scene,reference,[x,y]))return [x,y];
    const candidates=[];
    for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
      const dx=i*.23,dy=j*.23,step=Math.hypot(dx,dy),px=x+dx,py=y+dy;
      if(!isClear(px,py))continue;
      candidates.push([px,py,step]);
    }
    candidates.sort((a,b)=>a[2]-b[2]);
    for(const [px,py] of candidates){if(routeTo(scene,reference,[px,py]))return [px,py];}
    throw new Error('No interaction landing '+scene.id+' '+x+','+y);
  }
  for(const f of features){
    let x=f.x*sx,y=f.y*sy;
    const linked=records.find(({original:g})=>g[5]&&g[5]===f.id);
    if(f.action==='exit'){x=front;y=d-.59;}
    else{
      const rec=linked||records.reduce((best,r)=>nearestDistance(rect(r.original),f.x,f.y)<nearestDistance(rect(best.original),f.x,f.y)?r:best,records[0]);
      if(rec){x+=rec.item[1]-rec.original[1]*sx;y+=rec.item[2]-rec.original[2]*sy;}
    }
    [f.x,f.y]=landing(x,y);occupied.push([f.x,f.y]);
    if(f.action==='sit'&&linked){
      const [,a,b,fw,fd]=linked.item;f.seat=[a+fw*.5,b+fd*.6,5];f.seatFacing=[0,1];f.seatDepth=a+b+(fw+fd)*.51+.025;
    }
    scene.features.push(f);
  }
  scene.features.push({id:'elevator',action:'lift',x:cabin[0],y:cabin[1],label:'Use elevator',range:1.75});
  const hero=scene.wingGoods.find(g=>g[0]===wanted)||scene.wingGoods[0],[,hx,hy,hw,hd]=hero;
  const activityPoint=landing(hx+hw*.5,hy+hd+.50,1.05);
  const area={id:areaIds[floor],name:source.name,bounds:scene.bounds,material:scene.originalShell?undefined:source.material,accent:source.accent,
    openAir:!!source.openAir,entry:!floor,doorOffset:front,activityPoint,activityKind:hero[0]};
  scene.areas=[area];scene.floorName=source.name;scene.buildingId=base;scene.level=floor+1;
  scene.spawn=floor?[...scene.liftLanding]:landing(front,d-2.35);
  const sx1=cx-scene.spawn[0],sy1=2-scene.spawn[1],length=Math.hypot(sx1,sy1)||1;
  scene.spawnFacing=[sx1/length,sy1/length];
  return scene;
}
// Route checks for furniture and lift landings are expensive. Keep every
// address enumerable, but compute each floor once, on its first visit.
export function registerFloor(directory,scene,...layout){
  let floor;
  Object.defineProperty(directory,scene.id,{
    enumerable:true,get(){return floor??=setupFloor(scene,...layout);}
  });
}

export function registerFloors(directory,scene,kit){
  const base=scene.id,[hall,one,two,...heroes]=plans[base],upper=upperFloors[base+'Upper'];
  const central=centralInteriors[base],size=scene.bounds.slice(2);
  const ground=central?{...central.rooms[0],name:hall,features:[...scene.features,...central.rooms[0].features]}:
    {name:hall,size,goods:kit,features:scene.features};
  const catalog=[ground,...(central?central.rooms.slice(1):westWings[base]||eastWings[base]),...(upper?.rooms||[])];
  const selected=[0,one,two],extras=[[],[],[]];
  // Keep every functional machine. A device from an unselected room gets a position on its nearest relevant floor.
  for(const [i,room] of catalog.entries()){
    if(selected.includes(i))continue;
    for(const f of room.features.filter(f=>f.action==='toggle')){
      const g=room.goods.find(g=>g[5]===f.id);
      if(!g)continue;
      const destination=/scale|ribbon|roller|roast/.test(f.id)?1:2;
      extras[destination].push([g,f]);
    }
  }
  selected.forEach((which,floor)=>{
    const source=catalog[which],id=base+tags[floor];
    const output=floor?{id,building:base,name:scene.name+' · '+source.name}:{...scene};
    output.floor=floor;output.originalShell=!floor&&!central;
    const stairs=upper&&(floor===0?upper.lowerStair:floor===1?upper.upperStair:null);
    registerFloor(directory,output,source,base,heroes[floor],extras[floor],stairs);
  });
}
