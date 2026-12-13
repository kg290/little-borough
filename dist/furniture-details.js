import {loadImage} from './asset-url.js';
let original,crafts,prints,fittings;
const loaded=image=>Boolean(image?.complete&&image.naturalWidth);
// A room first drawn on a slow connection must replace only the sprites that have since arrived.
export function furnitureArtReady(){
  if(fittings===undefined){
    original=loadImage('./art/furniture-atlas.png',import.meta.url);
    crafts=loadImage('./art/indoor-crafts.webp',import.meta.url);
    prints=loadImage('./art/indoor-prints.webp',import.meta.url);
    fittings=loadImage('./art/borough-fittings.webp',import.meta.url);
  }
  return Number(loaded(original))+2*Number(loaded(crafts))+4*Number(loaded(prints))+8*Number(loaded(fittings));
}
export function paintPrint(ctx,index,a,b,height,frame=0){
  if(!prints?.complete||!prints.naturalWidth)return false;
  const width=Math.max(1,Math.round(Math.abs(b[0]-a[0]))),dir=b[0]>=a[0]?1:-1;
  const sx=index%2*128,sy=Math.floor(index/2)*64;
  ctx.imageSmoothingEnabled=false;
  // Upright pixel columns follow either sloping wall without blurring their outer edges.
  for(let i=0;i<width;i++){
    const u=i/width,dy=Math.round(a[1]+(b[1]-a[1])*u);
    const sample=frame?Math.min(127,Math.floor(u*123)+4):Math.floor(u*128);
    ctx.drawImage(prints,sx+sample,sy,1,64,Math.round(a[0])+dir*i,dy,1,height);
  }
  return true;
}
const heritage={couch:[0,18],sofa:[0,18],plant:[1,25],library:[2,39],librarySide:[2,39],espresso:[3,28],breadCase:[4,20],clockBench:[5,32]};
// Each entry describes the source column, row, and height above the projected footprint.
const crafted={
  bed:[0,0,23],chair:[1,0,20],desk:[2,0,25],kitchen:[0,1,30],readingTable:[1,1,25],cupBoard:[2,1,37],
  nightstand:[0,2,27],enamelBath:[1,2,15],laundryDrum:[2,2,21],
  rotaryPress:[3,0,34],cinemaSeats:[4,0,16],filmProjector:[5,0,43],
  workbench:[3,1,36],copyDesk:[4,1,25],pigeonholes:[5,1,35],
  ticketBooth:[3,2,37],longClock:[4,2,53],ropeRack:[5,2,36],
  examCot:[6,0,27],medicine:[7,0,35],oven:[8,0,39],
  floralBench:[6,1,24],potting:[7,1,27],flowerCooler:[8,1,40],
  stationBench:[6,2,17],bistroTable:[7,2,17],palm:[8,2,45],
  sewingDesk:[9,0,29],sailMachine:[9,0,31],flatFile:[10,0,23],newsRolls:[11,0,22],
  coldFrame:[9,1,25],chandleryCounter:[10,1,34],signalCab:[11,1,38],
  bookPress:[9,2,36],cakeCase:[10,2,27],typeCases:[11,2,25],
  cuttingTable:[12,0,24],threadRack:[13,0,33],linenCabinet:[14,0,35],
  autoclave:[12,1,31],gearLathe:[13,1,28],flourSacks:[14,1,19],
  ticketMachine:[12,2,37],flowerBuckets:[13,2,22],doughBench:[14,2,23]
};
const fitted={
  clinicDesk:[0,0,20],washstand:[1,0,21],hamper:[2,0,10],lowMagazines:[3,0,7],
  parcelStack:[0,1,13],partsBin:[1,1,14],regulator:[2,1,42],rugStool:[3,1,8],
  luggage:[0,2,16],weighMachine:[1,2,27],postalGrille:[2,2,29],benchGreen:[3,2,13],
  proofRack:[0,3,31],pantry:[1,3,34],scaleDesk:[2,3,20],cart:[3,3,16],
  uprightPiano:[4,0,32],drumRoaster:[5,0,34],bakeryMixer:[6,0,31],chartTable:[7,0,16],
  ropeCoils:[4,1,9],fenders:[5,1,18],signalFlags:[6,1,12],shipModel:[7,1,26],
  vending:[4,2,29],gearCase:[5,2,20],medicalCart:[6,2,22],privacyScreen:[7,2,30],
  departures:[4,3,35],leverFrame:[5,3,27],reelCabinet:[6,3,29],platformScale:[7,3,30],
  caneChair:[8,0,18],waitingChair:[9,0,18],leatherChair:[10,0,20],draftingChair:[11,0,19],
  fernPot:[8,1,23],orangeTree:[9,1,35],maranta:[10,1,24],bouquets:[11,1,25],
  coffeeBar:[8,2,21],stool:[9,2,8],portableRadio:[10,2,11],breadTray:[11,2,22],
  sailLoft:[8,3,19],lanternBench:[9,3,27],cabinet:[10,3,29],viseCart:[11,3,20]
};
const seats={cafe:'caneChair',florist:'caneChair',post:'waitingChair',clinic:'waitingChair',reading:'leatherChair',gazette:'draftingChair',clockmaker:'draftingChair'};
const plants={home:'maranta',alder:'maranta',cafe:'orangeTree',bakery:'orangeTree',clinic:'fernPot',reading:'fernPot',florist:'fernPot',workshop:'maranta',station:'maranta',cinema:'fernPot'};
// Redraw the near arm from the same sprite as the seat, after the seated actor.
export function paintSeatedEdge(ctx,asset,kind,building,project,x,y){
  const style=kind==='chair'?seats[building]:kind;
  if(style==='caneChair'||style==='draftingChair')return;
  const [ox,oy]=project(x,y),k=(project(x+1,y)[0]-ox)/16;
  const left=Math.round(ox+asset.x*k),top=Math.round(oy+asset.y*k);
  const width=asset.canvas.width*k,height=asset.canvas.height*k;
  const arm=style==='waitingChair'?[[.57,.53],[.89,.37],[.92,.43],[.61,.60],[.61,.83],[.57,.84]]
    :[[.53,.60],[.84,.40],[.90,.45],[.88,.61],[.57,.80],[.53,.78]];
  ctx.save();ctx.beginPath();
  for(const [i,[u,v]] of arm.entries()){
    if(i===0)ctx.moveTo(left+width*u,top+height*v);
    else ctx.lineTo(left+width*u,top+height*v);
  }
  ctx.closePath();ctx.clip();ctx.drawImage(asset.canvas,left,top,width,height);ctx.restore();
}
function pilot(c,x,y,color){
  c.fillStyle='#383c3b';c.fillRect(Math.round(x)-1,Math.round(y)-1,4,4);
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),2,2);
}
function ellipse(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();
}
export function paintFurnitureDetail(ctx,kind,x,y,w,d,active,project,frame=false,building,floor){
  if(kind==='pictureScreen'&&loaded(prints)){
    const a=project(x,y+d),b=project(x+w,y+d);
    const width=Math.round(b[0]-a[0]),height=40;
    const edges=[a,b].map(([px,py])=>[px,py-height-7]);
    ctx.save();ctx.imageSmoothingEnabled=false;
    for(let i=0;i<width;i++){
      const u=i/width,left=Math.round(a[0])+i,top=Math.round(edges[0][1]+(b[1]-a[1])*u);
      ctx.fillStyle='#4a2836';ctx.fillRect(left,top-3,1,height+10);
      ctx.fillStyle=active?'#131e28':'#b9b2a1';ctx.fillRect(left,top+2,1,height-3);
      ctx.fillStyle='#c69755';ctx.fillRect(left,top-2,1,2);ctx.fillRect(left,top+height+1,1,1);
      if(u<.095||u>.915){
        ctx.fillStyle=['#712a40','#93374b','#a54a54','#642639'][i%4];ctx.fillRect(left,top+1,1,height);
      }
      if(!active&&u>.095&&u<.915){
        ctx.fillStyle=i%3?'#c7c4b3':'#c2bfae';ctx.fillRect(left,top+5,1,height-9);
      }
    }
    if(active){
      const P=t=>[a[0]+(b[0]-a[0])*t,edges[0][1]+(b[1]-a[1])*t+4];
      paintPrint(ctx,0,P(.095),P(.915),height-8,Number(frame));
    }
    ctx.restore();return true;
  }
  let artKind=kind;
  if(kind==='chair')artKind=seats[building]||kind;
  if(kind==='plant')artKind=plants[building]||kind;
  if(kind==='pastryStand')artKind='stool';
  if(kind==='luggageCart')artKind='luggage';
  if(kind==='weighMachine'&&building==='station')artKind='platformScale';
  if(kind==='floralBench'&&building==='reading')artKind='chartTable';
  if(building==='chandlery'&&kind==='counter')artKind='chandleryCounter';
  if(building==='home'&&floor===2){
    if(kind==='floralBench')artKind='cuttingTable';
    if(kind==='flowerWire')artKind='threadRack';
  }
  const item=fitted[artKind]||crafted[artKind]||heritage[artKind];
  if(!item)return false;
  const sheet=fitted[artKind]?fittings:crafted[artKind]?crafts:original;
  if(!loaded(sheet))return false;
  const cols=sheet===fittings?12:sheet===crafts?15:3,size=sheet.width/cols;
  const cell=sheet===original?item[0]:item[0]+cols*item[1],elevation=item.at(-1);
  const [left]=project(x,y+d),[right]=project(x+w,y);
  const [,foot]=project(x+w,y+d),[,back]=project(x,y);
  const width=Math.max(12,right-left),height=foot-back+elevation,top=foot-height;
  const X=f=>left+width*f,Y=f=>top+height*f;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ellipse(ctx,X(.53),foot-(foot-back)*.31,width*.46,Math.max(2,(foot-back)*.3),'rgba(47,37,40,.28)');
  if(kind==='librarySide'||(kind==='kitchen'||kind==='privacyScreen')&&d>w){ctx.translate(2*left+width,0);ctx.scale(-1,1);}
  const sx=(cell%cols)*size,sy=Math.floor(cell/cols)*size;
  if(kind==='luggageCart'){
    for(const u of [.20,.83]){
      ellipse(ctx,X(u),Y(.88),width*.046,3.4,'#393d38');
      ellipse(ctx,X(u),Y(.88),1.2,1.4,'#b9874e');
    }
    ctx.beginPath();ctx.moveTo(X(.02),Y(.72));ctx.lineTo(X(.61),Y(.87));ctx.lineTo(X(.97),Y(.71));ctx.lineTo(X(.97),Y(.77));ctx.lineTo(X(.61),Y(.94));ctx.lineTo(X(.02),Y(.78));ctx.closePath();ctx.fillStyle='#845d3d';ctx.fill();
    ctx.drawImage(sheet,sx,sy,size,size,X(.05),top,width*.82,height*.83);
    ctx.strokeStyle='#7e623e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(.85),Y(.79));ctx.lineTo(X(.91),Y(.48));ctx.lineTo(X(.98),Y(.44));ctx.stroke();
  }else ctx.drawImage(sheet,sx,sy,size,size,left,top,width,height);
  if(kind==='pastryStand'){
    ellipse(ctx,X(.50),Y(.32),width*.35,Math.max(2,height*.12),'#7e7360');
    ellipse(ctx,X(.5),Y(.28),width*.34,Math.max(2,height*.11),'#d8c8a9');
    for(const [u,v] of [[.32,.27],[.49,.24],[.65,.28],[.47,.32]]){
      ellipse(ctx,X(u),Y(v),width*.088,height*.053,'#a96939');
      ctx.fillStyle='#edb773';ctx.fillRect(Math.round(X(u))-1,Math.round(Y(v))-1,2,1);
    }
  }
  if(kind==='espresso'&&active){
    ctx.fillStyle='#faf2d8ac';
    for(let i=0;i<5;i++)ctx.fillRect(Math.round(X(.36)+Math.sin(i+Number(frame))*2),Math.round(Y(.35)-i*2),2,2);
  }
  const shade={clockBench:[.2,.22,.25,.48],copyDesk:[.66,.14,.49,.37],desk:[.35,.12,.56,.45],examCot:[.42,.17,.54,.53]}[kind];
  if(shade){
    const [lx,ly,cx,cy]=shade;
    ellipse(ctx,X(lx),Y(ly),width*.068,Math.max(1,height*.023),active?'#ffea9fba':'#32475893');
    if(active)ellipse(ctx,X(cx),Y(cy),width*.15,height*.042,'#ffe8a389');
  }
  if(kind==='rotaryPress'&&active){
    const run=frame?2:0;
    for(let j=0;j<3;j++){ctx.fillStyle='#343f3c';ctx.fillRect(Math.round(X(.20)+run),Math.round(Y(.53)+j*2),Math.max(3,width*.105),1);}
    ellipse(ctx,X(.77+run*.014),Y(.51-run*.017),1.6,1.2,'#ffe6a2');pilot(ctx,X(.87),Y(.60),'#b5d282');
  }
  if(kind==='filmProjector'&&active){
    const dx=frame?-.027:.026;
    for(const [cx,cy] of [[.23,.39],[.64,.15]])ellipse(ctx,X(cx+dx),Y(cy+.03),2.1,1.2,'#f1c783');
    ellipse(ctx,X(.14),Y(.54),4,3,'#ffd97a');ellipse(ctx,X(.14),Y(.54),2,1,'#fff9c9');
  }
  if(kind==='laundryDrum'&&active){
    ellipse(ctx,X(.22),Y(.59),width*.10,height*.10,'#acc8c6a9');
    ellipse(ctx,X(frame?.20:.24),Y(frame?.56:.62),width*.055,height*.027,'#f5e8c9');pilot(ctx,X(.36),Y(.29),'#eac367');
  }
  if(kind==='flowerCooler'&&active){
    ctx.fillStyle='#b8f6e87f';ctx.fillRect(Math.round(X(.08)),Math.round(Y(.28)),Math.round(width*.67),2);
    for(const px of [.16,.43,.65])ellipse(ctx,X(px),Y(.51),2.1,1.3,'#e0f9d9a1');
  }
  if(kind==='oven'&&active){
    ellipse(ctx,X(.46),Y(.58),width*.105,height*.032,'#fa802fda');
    for(let j=0;j<4;j++)ellipse(ctx,X(.4+j*.035),Y(.58-((j+Number(frame))%3)*.013),2,2,'#ffcc60');
  }
  if(kind==='longClock'){
    ellipse(ctx,X(frame?.482:.516),Y(.614),Math.max(1,width*.048),Math.max(1,height*.024),'#edba68');
  }
  if(kind==='regulator'){
    ellipse(ctx,X(frame?.48:.52),Y(.79),Math.max(1,width*.032),Math.max(1,height*.018),'#e6bc6c');
  }
  if(active&&kind==='ticketBooth'){
    ellipse(ctx,X(.47),Y(.54),width*.14,height*.045,'#f8d58f9a');
    pilot(ctx,X(.60),Y(.45),'#ffe8a3');
  }
  if(active&&(kind==='sewingDesk'||kind==='sailMachine')){
    ellipse(ctx,X(.43),Y(.45),width*.14,height*.055,'#ffde96a0');
    ctx.fillStyle='#e9d8ae';ctx.fillRect(Math.round(X(.44)),Math.round(Y(frame?.34:.37)),1,4);
  }
  if(active&&kind==='coldFrame'){
    for(const u of [.24,.49,.73]){ellipse(ctx,X(u),Y(.47),width*.065,height*.065,'#f8d4b66a');}
    pilot(ctx,X(.81),Y(.71),'#fce2a0');
  }
  if(active&&kind==='signalCab'){
    for(const u of [.66,.74,.82])pilot(ctx,X(u),Y(frame?.31:.39),'#f8d683');
  }
  if(active&&kind==='bookPress'){
    ellipse(ctx,X(.43),Y(.62),width*.14,height*.025,'#efd0a5');
    pilot(ctx,X(frame?.40:.56),Y(.125),'#f6d994');
  }
  if(active&&kind==='gearLathe'){
    ellipse(ctx,X(frame?.46:.50),Y(.39),width*.04,height*.03,'#f7d47b');
    pilot(ctx,X(.65),Y(.55),'#e8c360');
  }
  if(active&&kind==='autoclave'){
    for(let i=0;i<3;i++)ellipse(ctx,X(.43+i*.022),Y(.17-i*.038),2,1,'#ece5cda9');
    pilot(ctx,X(.68),Y(.59),'#efc67b');
  }
  if(active&&kind==='bakeryMixer'){
    ellipse(ctx,X(.49),Y(.58),width*.13,Math.max(1,height*.035),'#e3cd9f');
    ctx.fillStyle='#857961';ctx.fillRect(Math.round(X(frame?.41:.48)),Math.round(Y(.57)),3,1);
  }
  if(active&&kind==='leverFrame'){
    ctx.strokeStyle='#d89a45';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(.50),Y(.75));ctx.lineTo(X(frame?.44:.46),Y(.43));ctx.stroke();
    pilot(ctx,X(.68),Y(.73),'#f0c674');
  }
  if(active&&kind==='drumRoaster'){
    ellipse(ctx,X(.38),Y(.58),width*.10,height*.09,'#d98b3b');
    ellipse(ctx,X(frame?.35:.40),Y(.57),width*.038,height*.03,'#ffd08a');
  }
  if(active&&kind==='scaleDesk'){
    ctx.fillStyle='#71523a';ctx.fillRect(Math.round(X(.72)),Math.round(Y(.42)),Math.max(3,width*.09),3);
    ctx.fillStyle='#edc478';ctx.fillRect(Math.round(X(.72)),Math.round(Y(.41)),Math.max(3,width*.085),1);
  }
  if(active&&kind==='uprightPiano')for(const u of [.15,.74]){
    ellipse(ctx,X(u),Y(.36),width*.07,height*.11,'#ffe7a552');
    ellipse(ctx,X(u),Y(.36),1.3,2.2,'#fff2ad');
  }
  if(active&&kind==='lanternBench')for(const [u,v] of [[.18,.39],[.48,.52],[.74,.61]]){
    ellipse(ctx,X(u),Y(v),width*.06,height*.09,'#f5ba69aa');
    ellipse(ctx,X(u),Y(v),1.2,2,'#ffeaa2');
  }
  ctx.restore();return true;
}
