import {canStand,routeTo,validPoint} from './world.js';

// Tile footprints, native pixel heights. The same rectangles drive collision,
// tap targets and the sprite art. Approach points stay outside the footprint.
const fixtures=[
  ['bed','bed',.49,.42,3.48,3.68,23],
  ['side','nightstand',4.14,.42,.88,.94,27],
  ['tv','television',5.29,.23,2.21,.96,33],
  ['books','library',7.62,.21,1.68,.89,39],
  ['wardrobe','linenCabinet',9.39,.28,1.11,.99,34],
  ['shower','shower',10.94,.23,1.37,1.41,44],
  ['mirror','washstand',12.43,.25,1.22,1.04,21],
  ['fridge','fridge',.22,4.32,1.17,1.09,36],
  ['kettle','kitchen',.22,5.55,1.36,3.27,30],
  ['dining','dining',3.48,6.29,2.35,1.42,20],
  ['stool','stool',3.87,7.84,.77,.68,8],
  ['sofa','couch',7.32,3.55,3.1,1.34,18],
  ['table','lowMagazines',7.67,6.4,2.26,1.03,7],
  ['computer','desk',10.02,8.98,3.44,1.37,25],
  ['seat','stool',11.19,8.12,.86,.69,8],
  ['umbrella','umbrella',13.31,8.04,.51,.53,21],
  ['shoes','shoes',13.28,6.74,.62,1.19,11],
  ['plant','maranta',.28,9.2,.94,1.02,24],
  ['lift','lift',14.34,.04,2.45,.81,57],
  ['hallplant','fernPot',16.99,.34,.77,.79,23],
  ['stairs','stairs',16.35,4.49,1.65,3.01,17],
  ['garden','bouquets',.43,11.13,1.24,.92,25],
  ['tree','orangeTree',.27,12.44,1.21,1.22,34],
  ['bistro','bistroTable',3.14,11.91,2.81,1.66,22],
  ['rack','rack',10.42,11.91,2.55,1.37,19],
  ['herbs','maranta',13.03,11.12,.76,.84,18]
];
const fitted=fixtures.map(([, ,x,y,w,d])=>[x,y,x+w,y+d]);
const walls=[
  [14,7.5,18,14.5], // open cutaway beyond the public corridor
  [13.92,0,14.15,4.5],[13.92,6.39,14.15,7.5],
  [10.62,0,10.77,3.58],[10.75,3.45,11.51,3.58],[12.93,3.45,14,3.58],
  [0,10.61,6.71,10.8],[9.21,10.61,14,10.8],
  [0,13.92,14,14.5]
];
const stops=[
  ['Front hall',[
    ['door',15,5.35,'Open the front door'],['bell',14.86,3.9,'Ring the bell'],
    ['lift',15.53,1.58,'Lift to the street'],['stairs',16.98,3.76,'Walk downstairs']
  ]],
  ['Kitchen',[
    ['kettle',2.16,7.81,'Brew masala chai'],['fridge',2.08,4.82,'Open the fridge'],
    ['stove',2.13,6.42,'Cook poha'],['dining',5.24,8.3,'Sit at the table']
  ]],
  ['Lounge & desk',[
    ['tv',6.35,1.91,'Watch TV'],['sofa',8.87,5.57,'Sit on the sofa'],
    ['computer',10.52,8.33,'Use the computer'],['books',8.58,1.82,'Open the bookshelf'],
    ['doorInside',13.12,5.42,'Step into the hall']
  ]],
  ['Bedroom & bathroom',[
    ['bed',3.15,4.8,'Sleep until morning'],['curtains',4.55,3.8,'Draw the curtains'],
    ['wardrobe',9.99,2.04,'Choose an outfit'],['shower',11.53,2.21,'Take a shower'],
    ['mirror',13.06,2.12,'Check the mirror']
  ]],
  ['Balcony',[
    ['balcony',8,9.84,'Open the balcony'],['glass',8,11.47,'Close the balcony'],
    ['bistro',5.67,11.32,'Sit outside'],['rack',10.97,11.39,'Hang out laundry'],
    ['garden',2.03,11.68,'Water the plants'],['cat',8.86,12.97,'Pet the cat']
  ]]
];
export const defaultLayout={chair:[11.25,6.18],lamp:[10.42,6.25],frame:[1.04,0]};
export const furniture={
  chair:{title:'Reading chair',w:1.34,d:1.3,h:20,slots:{'Beside the rug':defaultLayout.chair,'Sun nook':[1.86,8.92],'By the bed':[5.14,3.18]}},
  lamp:{title:'Floor lamp',w:.54,d:.54,h:35,slots:{'Beside the rug':defaultLayout.lamp,'At the desk':[9.14,9.34],'Bedside':[5.07,2.57]}},
  frame:{title:'Photo frame',w:2.43,d:.14,h:56,slots:{'Above the bed':defaultLayout.frame,'Above the TV':[5.18,0],'Over the books':[7.86,0],'Beside the desk lamp':[12.61,9.38]}}
};

// These landings follow the patches of sun. They stay in reserved aisles
// so moving a reading chair doesn't strand the cat or the player.
export function catSpot(flat,s){
  if(s.night>.5||s.rain)return [6.74,5.46,6.16,5.58,'By the sofa'];
  if(flat.curtains)return [8.86,12.97,8.64,13.48,'On the balcony'];
  if(s.time<12)return [7.24,9.1,6.77,9.34,'By the window'];
  return [7.74,12.81,7.15,12.94,'On the balcony'];
}

export function flatPlan(layout=defaultLayout,door=false,balcony=false){
  const solids=[...walls,...fitted];
  if(!door)solids.push([13.92,4.5,14.15,6.39]);
  if(!balcony)solids.push([6.71,10.61,9.21,10.8]);
  const items=[...fixtures],features=[];
  for(const [area,list] of stops)for(const [id,x,y,label] of list)
    features.push({area,id,x,y,label,range:id==='curtains'?.83:1.05});
  for(const [id,{w,d,h}] of Object.entries(furniture)){
    if(!layout[id])continue;
    const [x,y]=layout[id];
    items.push([id,id,x,y,w,d,h]);
    if(id==='frame'){
      const [a,b]=y?[12.69,8.4]:x>7?[7.62,1.89]:x>5?[5.29,1.94]:[4.37,2.23];
      features.push({area:x>5?'Lounge & desk':'Bedroom & bathroom',id,x:a,y:b,label:'Frame a photo',range:1.03});
    }else solids.push([x,y,x+w,y+d]);
  }
  const scene={bounds:[0,0,18,14.5],spawn:[15,5.35],features,solids,items};
  for(const id of ['chair','lamp']){
    if(!layout[id])continue;
    const [x,y]=layout[id],{w,d,title}=furniture[id];
    const edges=[[x+w/2,y-.55],[x-.55,y+d/2],[x+w/2,y+d+.55],[x+w+.55,y+d/2]];
    const at=edges.find(([a,b])=>canStand(scene,a,b)&&features.every(f=>Math.hypot(a-f.x,b-f.y)>.57));
    if(at)features.push({area:'Lounge & desk',id,x:at[0],y:at[1],label:title,range:.95});
  }
  return scene;
}

// Keep a clear path for both exits and the balcony even when an edit starts
// on the opposite side of a closed door.
const overlap=([a,b,c,d],[x,y,u,v])=>x<c&&u>a&&y<d&&v>b;
const same=(a,b)=>validPoint(a)&&a[0]===b[0]&&a[1]===b[1];
export const aisles=[[10.49,0,14,4.1],[2.04,5,14,5.92],[6.51,7.5,9,10.65]];
export function placement(layout,id,at,actor){
  if(!Object.hasOwn(furniture,id)||at!==null&&!validPoint(at))return null;
  const result={...layout,[id]:at};
  if(at&&id==='frame'){
    if(!Object.values(furniture.frame.slots).some(pos=>same(at,pos)))return null;
  }else if(at){
    const [x,y]=at,{w,d}=furniture[id],rect=[x,y,x+w,y+d];
    if(x<.3||y<.3||x+w>13.75||y+d>10.39||aisles.some(r=>overlap(rect,r)))return null;
    const other=flatPlan({...layout,[id]:null},true,true);
    if(other.solids.some(s=>overlap(rect,s)))return null;
  }
  const scene=flatPlan(result,true,true);
  if(actor&&(!canStand(scene,actor.x,actor.y)||!routeTo(scene,actor,scene.spawn)))return null;
  const start={x:scene.spawn[0],y:scene.spawn[1]};
  for(const key of ['chair','lamp'])if(result[key]&&!scene.features.some(f=>f.id===key))return null;
  if(scene.features.some(f=>!routeTo(scene,start,[f.x,f.y])))return null;
  return result;
}

export function restoreLayout(saved){
  if(!saved||typeof saved!=='object'||Object.keys(furniture).every(id=>same(saved[id],defaultLayout[id])))return {...defaultLayout};
  let layout={chair:null,lamp:null,frame:null};
  for(const id of Object.keys(furniture)){
    const at=Object.hasOwn(saved,id)?saved[id]:defaultLayout[id];
    layout=placement(layout,id,at)||layout;
  }
  return layout;
}
