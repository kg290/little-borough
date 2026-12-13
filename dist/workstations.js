import {assetURL} from './asset-url.js';
// Each material moves between a real stockroom, work surface and public room.
const trades={
  exchange:[4,'Collect the morning stems','Bind a ferry bouquet','Set out the ferry bouquet'],
  home:[0,'Take a square of linen','Embroider the linen','Lay out the stitched mat'],
  workshop:[1,'Collect a brass blank','Cut a replacement cog','Set out the finished gear'],
  reading:[2,'Collect a loose volume','Bind the book','Shelve the repaired volume'],
  bakery:[3,'Scoop a batch of flour','Shape and bake a loaf','Put the loaf on the bread board'],
  florist:[4,'Gather stems and twine','Tie a hand bouquet','Display the bouquet'],
  post:[5,'Collect a letter bundle','Sort and stamp the letters','Place the outgoing mail'],
  clinic:[6,'Select clean linen','Fold a fresh linen pack','Set out the linen pack'],
  cafe:[7,'Collect a clean cup','Brew a café crème','Set the cup on the counter'],
  clockmaker:[8,'Select a wheel blank','Fit the wheel to its spindle','Display the wheel assembly'],
  station:[9,'Take a ticket roll','Stamp a platform ticket','File the ticket at the desk'],
  greenhouse:[10,'Collect a softwood cutting','Pot the cutting','Set the plant in the light'],
  chandlery:[11,'Lift a length of line','Whip and coil the rope','Hang the finished coil'],
  alder:[12,'Collect garden cuttings','Press a leaf in the ledger','Lay out the botanical sheet'],
  gazette:[13,'Pick up the galley proof','Mark up the proof','Lay the corrected proof on the desk'],
  cinema:[14,'Collect a film reel','Wind the leader onto the reel','Set the reel on the programme stand']
};
const stations=['annex-store','annex-work','annex-center'];
export function stationPoints(room,work){
  const key=room.buildingId||room.id,trade=trades[key];if(!trade)return [];
  const stage=work[key]||0,index=stage%3;
  const area=room.areas?.find(a=>a.id===stations[index]);
  if(!area?.activityPoint)return [];
  const [x,y]=area.activityPoint;
  return [{id:'work-'+index,x,y,range:1.05,action:'work',label:trade[index+1],index}];
}
export function advanceWork(room,work,feature){
  const key=room.buildingId||room.id,stage=work[key]||0;
  if(feature.index!==stage%3)return '';
  work[key]=feature.index+1;
  if(feature.index===2)return feature.label+'. Ready for someone to use.';
  return feature.label+'. '+(feature.index===0?'The workbench is on floor 2.':'Take the finished piece to the ground floor.');
}
// Each 32 px cell is bottom-centred, with supplies above the finished pieces.
const sheet=typeof Image==='undefined'?null:new Image();
if(sheet)sheet.src=assetURL('./art/work-materials.webp',import.meta.url);

// Material contact points within the actual fixture footprint, in the fixture's own coordinates.
// Short stacks and uprights keep stock at their front edge, with boxes and soft goods on a shelf.
const contacts={
  breadCase:[.70,.76,21],floralBench:[.60,.78,14],postalGrille:[.58,.85,15],
  clinicDesk:[.67,.79,14],coffeeBar:[.68,.78,16],clockBench:[.69,.75,14],
  ticketBooth:[.62,.86,16],potting:[.69,.77,17],ropeRack:[.80,.93,8],
  desk:[.65,.78,15],counter:[.65,.79,16],readingTable:[.63,.78,13],
  letterBank:[.77,.90,14],newsstand:[.72,.88,13],flourSacks:[.73,.92,5],
  flowerBuckets:[.70,.88,9],pigeonholes:[.69,.90,13],medicine:[.69,.85,19],
  cupBoard:[.66,.91,15],partsBin:[.61,.72,11],luggageCart:[.64,.79,8],
  specimens:[.68,.80,14],linenCabinet:[.62,.88,16],flatFile:[.70,.75,16],
  plant:[.75,.94,3],reelCabinet:[.62,.85,17]
};
function drawMaterial(g,index,finished,point,size,resting){
  if(!sheet?.naturalWidth)return;
  const [x,y]=point,col=index%4,row=Math.floor(index/4)+(finished?4:0);
  if(resting){
    g.save();g.fillStyle='rgba(46,38,34,.32)';g.beginPath();
    g.ellipse(Math.round(x),Math.round(y)-1,size*.31,1.5,0,0,Math.PI*2);g.fill();g.restore();
  }
  g.drawImage(sheet,col*32,row*32,32,32,Math.round(x-size/2),Math.round(y-size),size,size);
}
export function workLayers(room,state){
  const key=room.buildingId||room.id,trade=trades[key];if(!trade)return [];
  const stage=state.work[key]||0,layers=[];
  const showStock=stage%3===0,showDisplay=stage===3;
  for(const area of room.areas||[]){
    const stock=area.id===stations[0]&&showStock,display=area.id===stations[2]&&showDisplay;
    if(!stock&&!display)continue;
    const fixture=room.wingGoods.find(item=>item[0]===area.activityKind);
    if(!fixture)continue;
    const [kind,x,y,w,d]=fixture,[u,v,h]=contacts[kind]||[.63,.76,14];
    layers.push({depth:x+y+(w+d)*.51+.012,draw(g,project){
      drawMaterial(g,trade[0],display,project(x+u*w,y+v*d,h),display?21:19,true);
    }});
  }
  if(stage===1||stage===2){
    const player=state.player,seat=state.seat?room.features.find(f=>f.id===state.seat):null;
    const [x,y,z]=seat?.seat||[player.x,player.y,0];
    const [fx,fy]=seat?.seatFacing||[player.fx,player.fy];
    const side=fx-fy<0?-1:1,away=fx+fy<0,depth=seat?.seatDepth??player.x+player.y+.03;
    layers.push({depth:depth+(away?-.002:.002),draw(g,project){
      const [px,py]=project(x,y,z);
      drawMaterial(g,trade[0],stage===2,[px+side*(away?7:6),py-(seat?7:11)],16,false);
    }});
  }
  return layers;
}
