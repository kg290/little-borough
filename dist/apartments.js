import {expansion} from './districts.js';
import {registerFloor} from './indoor-layout.js';
import {eastWings} from './indoor-east.js';
import {westWings} from './indoor-west.js';

// Only the solid structures on the playable island have doorways. Keep the
// numbering of the inhabited houses stable for the residents' home routes.
const names=['Thyme Cottage','Aster House','Cherry Cottage','Beech House','Laurel Cottage',
  'Lavender Cottage','Hazel House','Linden Cottage','Plane House','Rowan House','Rose Cottage',
  'Grove House','Sorrel Cottage','Plum Cottage','Ash House','Foxglove Cottage','Fern House',
  'Mallow Cottage','Dock Cottage','Bay House','Holly Cottage',
  'Pippin Cottage','Cider House','Beacon House','Saltmarsh Cottage'];
const storeNames=['Sail Loft','Old Ferry Store','Canal Workshop','Net Loft','East Quay Goods',
  'Rail Stores','Brick Kiln','Riggers’ Loft','Boatbuilders’ Yard','Apple Packing Shed','Pilot Stores'];
const nurseryNames=['Citrus House','Orchid House','The Fernery','Seed Exchange','Winter Garden','Grafting House','Seagrass Nursery'];
const [l,t,r,b]=expansion.bounds;
const plots=expansion.props.filter(p=>p.kind==='yardhouse'&&p.x>=l&&p.x<r&&p.y>=t&&p.y<b);
const counters=[0,0,0];
// Existing save files use yard-0 through yard-34. Append new blocks after those addresses.
const outer=p=>p.x< -44||p.x>=82;
export const privateBuildings=plots.sort((a,b)=>outer(a)-outer(b)||(b.v%2)-(a.v%2)).map((p,index)=>{
  const type=p.v%2?1:p.v%4,n=counters[type]++;
  const name=[storeNames,names,nurseryNames][type][n]||['Store','House','Nursery'][type]+' '+(n+1);
  const w=type?3.71:4.8,d=type?2.11:3.1;
  return {...p,w,d,door:[2.52,3.20,1.76,2.93][p.v%4],name,id:'yard-'+index,private:true,type,n};
});

export const sideDoors=privateBuildings.map(p=>({id:p.id+'-door',target:p.id,action:'enter',
  label:'Enter '+p.name,x:p.x+p.door,y:p.y+p.d+.69}));

// Pairs of work and living spaces change by household. At either end of a
// room we can exchange the furniture groups without blocking its central aisle.
const crafts=[
 ['Sewing room','sewingDesk','A tracing wheel rests in the fold of a half-cut velvet collar.'],
 ['Illustrator’s studio','lightDesk','A blue pencil marks the reflections in a sketch of the ferry.'],
 ['Reading parlour','readingTable','A ferry ticket holds the page in a collection of sea songs.'],
 ['Winter garden','floralBench','The pots turn a little each day to keep the stems upright.'],
 ['Watch room','clockBench','Tiny screws sit in a saucer in order of size.'],
 ['Print room','flatFile','The top drawer holds prints of every bridge in the borough.'],
 ['Radio nook','testBench','A tuning chart lists three stations across the river.']
];
const palettes=['#a26055','#487376','#7f8456','#8c6273','#98713e','#658392','#996c5a'];
function dwelling(n,floor){
  const [title,piece,text]=crafts[n%crafts.length];
  const variation=Math.floor(n/crafts.length)%4;
  const anchor=(n+variation+floor)%2===0;
  const left=anchor?.48:7.54,right=anchor?7.54:.48;
  const shelf=['pantry','linenCabinet','shelf','library'][variation],accent=palettes[(n+floor*3)%7];
  const goods=floor?[
    ['bed',left,.46,3.55,3.95],[piece,right,.52,3.25,1.55,'craft'],
    ['stool',right+2.25,2.62,.98,.86],['needleBasket',right+.12,3.22,.83,.61],
    ['nightstand',left+2.9,4.66,.87,.76],['plant',right+3.41,.56,.82,.85],
    [['library','linenCabinet','desk','shelf'][variation],right,6.65,3.3,1.3],
    ['hamper',left+.28,4.82,.84,.75],['chair',left+1.48,7.15,1.47,1.37,'nook'],
    [['plant','bookBin','lowTeaTable'][n%3],right+.88,8.32,1.39,.87],
    ['bootTray',left+.25,8.68,1,.62],['portableRadio',left+3.06,7.86,1,.64]
  ]:[
    ['kitchen',.41,.41,1.46,3.43],[shelf,2.19,.46,2.64,1.18],
    [['washstand','sewingDesk','desk'][n%3],7.38,.52,3.01,1.28],
    ['plant',10.69,.62,.86,.9],['readingTable',right+.35,4.53,3.06,1.69],
    ['stool',right+.76,6.57,1,.82],['stool',right+2.14,6.57,1,.82],
    ['couch',left+.12,4.72,2.42,1.43,'nook'],['lowTeaTable',left+.64,7.14,1.58,.85],
    ['portableRadio',left+2.91,5.18,1.07,.71],['bootTray',3.02,8.9,1.21,.65],
    [['bookBin','hamper','plant','needleBasket'][variation],9.9,8.43,.9,.81],
    [['librarySide','privacyScreen','plant','librarySide'][variation],10.84,2.01,.76,2.29]
  ];
  const features=floor?[
    {id:'craft',action:'inspect',x:right+1.15,y:2.68,label:'Look closer',text},
    {id:'nook',action:'sit',x:left+2.02,y:9.17,label:'Sit in the reading chair'}
  ]:[
    {id:'nook',action:'sit',x:left+1.29,y:6.65,label:'Sit on the sofa'},
    {id:'kettle',action:'inspect',x:2.36,y:2.44,label:'Look in the kitchen',text:
      ['Thin slices of apple are drying on a rack.','The scent of cardamom hangs over a blue pot.','A jar of green pears stands in the light.','Fresh mint leaves float in a glass jug on the sill.'][variation]}
  ];
  return {name:floor?title:['Kitchen & parlour','Breakfast room','Garden flat','Sun parlour'][variation],goods,features,accent,
    material:floor?['planks','carpet','mosaic','planks'][variation]:['planks','tile','mosaic'][n%3]};
}
function annex(house,floor){
  const pool=house.type===2?[...westWings.florist,...eastWings.greenhouse]:
    [...westWings.workshop,...eastWings.chandlery,...westWings.reading];
  const room=pool[(house.n+floor*3)%pool.length];
  const extra=house.type===2?['plant','flowerBuckets','specimens']:['partsBin','crateBins','rolledCords'];
  return {...room,accent:palettes[(house.n+floor)%7],goods:[...room.goods,[extra[(house.n+floor)%3],6.6,4.9,1.37,1.12]]};
}
export const privateRooms={};
for(const h of privateBuildings){
  for(const floor of [0,1]){
    const id=h.id+(floor?'-1':''),source=h.type===1?dwelling(h.n,floor):annex(h,floor);
    if(!floor)source.features=[{id:'front-door',action:'exit',label:'Return to street',x:4.75,y:9.38},...source.features];
    const scene={id,floor,private:true,botanical:h.type===2,surround:h.type===2?'garden':h.type===0?'yard':'court',name:h.name};
    registerFloor(privateRooms,scene,source,h.id,source.goods[0][0]);
  }
}
