import {assetURL} from './asset-url.js';
import {playerAtlas,poseCell} from './hero.js';
import {playPitch} from './world.js';

const cast={neighbor:0,baker:1,post:2,gardener:3,student:4,server:5,sailor:6,reader:7,usher:7,walker:4};
function sheet(file){
  if(typeof Image==='undefined')return null;
  const image=new Image();image.src=assetURL('./art/'+file+'.png',import.meta.url);return image;
}
const playerSheet=sheet('walker-poses'),townSheet=sheet('townspeople');
const wardrobes=[townSheet];
const fabrics=[[98,132,111],[73,115,141],[157,76,68],[123,90,128],[176,126,61],[75,122,117]];
function wardrobe(variant){
  if(!variant||!townSheet?.naturalWidth)return townSheet;
  if(wardrobes[variant])return wardrobes[variant];
  const atlas=document.createElement('canvas');
  atlas.width=townSheet.width;atlas.height=townSheet.height;
  const ctx=atlas.getContext('2d');ctx.drawImage(townSheet,0,0);
  const image=ctx.getImageData(0,0,atlas.width,atlas.height),data=image.data;
  const fabric=fabrics[variant];
  // Dye the midtones of each coat once. Retain the source shading, skin,
  // outlines and pale apron highlights in the original sprite sheet.
  for(let y=0;y<atlas.height;y++){
    const inCell=y%44;
    if(inCell<17||inCell>31)continue;
    for(let x=0;x<atlas.width;x++){
      const at=(y*atlas.width+x)*4;
      if(!data[at+3])continue;
      const tone=(data[at]*.3+data[at+1]*.59+data[at+2]*.11)/120;
      if(tone<.36||tone>1.58)continue;
      for(let c=0;c<3;c++)data[at+c]=data[at+c]*.23+fabric[c]*tone*.77;
    }
  }
  ctx.putImageData(image,0,0);wardrobes[variant]=atlas;
  return atlas;
}
const umbrellas=[];
function umbrella(ctx,variant){
  if(!umbrellas[variant]){
    const canvas=document.createElement('canvas');canvas.width=30;canvas.height=30;
    const pen=canvas.getContext('2d');
    const canopy=['#466966','#486688','#a74841','#73537d','#c18734','#316b68'][variant];
    const ink='#383b3d';
    const band=(x,y,w,h,color)=>{pen.fillStyle=color;pen.fillRect(x,y,w,h);};
    band(15,0,1,29,ink);band(16,14,1,13,'#cfa975');
    for(const [i,w] of [4,7,9,11,12,13,14,14,15,15].entries()){
      band(15-w,i+2,w*2,1,ink);
      if(i===0)continue;
      band(16-w,i+2,w*2-2,1,canopy);
      band(16-w,i+2,Math.round(w*.6),1,'#ffe4ab60');
      band(15+Math.floor(w*.47),i+2,Math.floor(w*.45),1,'#30283869');
      if(i<6)band(15-Math.round(w*.5),i+2,2,1,'#ffebc094');
    }
    for(let i=0;i<30;i+=6){
      band(i,12,6,1,ink);band(i+1,12,4,1,canopy);band(i+1,13,4,1,ink);
    }
    umbrellas[variant]=canvas;
  }
  ctx.drawImage(umbrellas[variant],-11,-47);
}
function pose(ctx,options,rear,profile,stride){
  const player=!options.kind||options.kind==='player',rider=options.riding;
  const source=player||rider?playerSheet:townSheet;
  if(!source?.complete||!source.naturalWidth)return false;
  const image=player?playerAtlas(source,options.outfit):rider?source:wardrobe(options.variant);
  let cell;
  if(player)cell=poseCell(options,rear,profile);
  else if(options.seated||rider)cell=(rider?14:12)+Number(rear);
  else cell=(cast[options.kind]??0)*2+Number(rear);
  const sx=(cell%4)*40,sy=Math.floor(cell/4)*44;
  const bob=options.moving&&!options.seated&&!options.reduced?Math.floor(Math.abs(stride)*(options.sprinting?2.1:1.45)):0;
  const top=-41+bob+(options.seated?1:0);
  ctx.imageSmoothingEnabled=false;
  if(player||rider||!options.moving)ctx.drawImage(image,sx,sy,40,44,-19,top,38,42);
  else{
    ctx.drawImage(image,sx,sy,40,32,-19,top,38,31);
    const step=Math.round(stride*2.1);
    ctx.drawImage(image,sx,sy+32,20,12,-19-step,top+31,19,11);
    ctx.drawImage(image,sx+20,sy+32,20,12,step,top+31,19,11);
  }
  return true;
}
// Feet share the same ground anchor when a sprite changes pose or direction.
const palettes = {
  player: {ink:'#303935', hat:'#b74e32', hatLight:'#ed8b56', coat:'#397b78', coatLight:'#7caf98', pants:'#374c59', skin:'#d79767', face:'#f4c391', bag:'#bd743e'},
  walker: {ink:'#3d3837', hat:'#79503e', hatLight:'#b97b53', coat:'#a87942', coatLight:'#e4b768', pants:'#4f6158', skin:'#955f45', face:'#c28c66', bag:'#527d77'},
  reader: {ink:'#313e43', hat:'#687879', hatLight:'#b3b5a7', coat:'#82748a', coatLight:'#b19aab', pants:'#3f4b58', skin:'#a86f54', face:'#dfad85', bag:'#75644e'},
  baker:{ink:'#493f39',hat:'#dfcfaf',hatLight:'#fff2d7',coat:'#a36b56',coatLight:'#db9174',pants:'#485a5a',skin:'#ab7756',face:'#d6a474',bag:'#b99972'},
  gardener:{ink:'#48453a',hat:'#bd9a5b',hatLight:'#e5c98a',coat:'#70834d',coatLight:'#a8ac6b',pants:'#655847',skin:'#b07851',face:'#dba47a',bag:'#905e47'},
  post:{ink:'#2e4853',hat:'#476b81',hatLight:'#7797a3',coat:'#3c626e',coatLight:'#86a4a6',pants:'#3f4e57',skin:'#885a44',face:'#bb8865',bag:'#c5935d'},
  sailor:{ink:'#353e48',hat:'#364e5c',hatLight:'#6c8386',coat:'#526f77',coatLight:'#a2b0ab',pants:'#424951',skin:'#bc8565',face:'#ecc398',bag:'#a37650'},
  neighbor:{ink:'#51434f',hat:'#bcb6b3',hatLight:'#e2d5c5',coat:'#a54e70',coatLight:'#da8591',pants:'#4b6173',skin:'#8e604d',face:'#c38e6c',bag:'#a46c39'},
  usher:{ink:'#443548',hat:'#852f46',hatLight:'#cb6971',coat:'#8a3f58',coatLight:'#c76e73',pants:'#494755',skin:'#98664c',face:'#d39b72',bag:'#aa8248'},
  student:{ink:'#374959',hat:'#584137',hatLight:'#946a42',coat:'#3867a1',coatLight:'#7599c4',pants:'#4a5b5b',skin:'#c38864',face:'#efbc91',bag:'#bd8142'}
};
export function drawPerson(ctx, [px,py], options={}) {
  const pal=palettes[options.kind]||palettes.player;
  const sx=(options.fx ?? .6)-(options.fy ?? .3), sy=(options.fx ?? .6)+(options.fy ?? .3);
  const rear=sy<-.23, slope=Math.abs(sx)>.45, side=sx<0?-1:1;
  const seated=options.seated, riding=options.riding;
  const stride=options.moving ? Math.sin(options.step||0) : 0;
  const step=Math.round(stride*(riding?2:3));
  const bob=(options.moving && Math.abs(stride)>.72 ? 1:0)+(seated?4:riding?1:0);
  ctx.save(); ctx.translate(Math.round(px),Math.round(py));
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
  rect(-6,-1,13,2,'#63695472');rect(-4,-2,10,4,'#575b4a44');
  // Undo the play viewport's vertical stretch around each person's feet.
  // Portraits and the independent city camera already use square pixels.
  ctx.scale(side,ctx.canvas.id==='world'?1/playPitch:1);
  if(options.dog){
    ctx.strokeStyle='#77624c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(4,-9);ctx.lineTo(11,-6);ctx.lineTo(18,-8);ctx.stroke();
    rect(13,0,13,2,'#46534455');rect(12,-6,12,6,'#594735');rect(14,-6,9,4,'#c08249');rect(14,-6,6,2,'#e8b76f');
    rect(21,-10,5,6,'#79533b');rect(22,-9,4,4,'#dca069');rect(24,-8,1,1,'#352d2a');rect(25,-6,3,2,'#724635');
    rect(21,-10,2,4,'#513d33');rect(20,-6,4,1,'#3e8c8a');rect(11,-7,2,3,'#765037');rect(10,-8,2,2,'#ca9657');
    for(const [n,k] of [[14,1],[21,-1]])rect(n+(options.moving?Math.round(stride*k):0),-2,2,4,'#614737');
  }
  if(options.kind==='student')ctx.scale(.87,.87);
  if(pose(ctx,options,rear,Math.abs(sx)>Math.abs(sy)*2.1,stride)){
    if(options.scarf){
      const y=(options.kind==='gardener'?-24:-26)+Number(options.moving&&Math.abs(stride)>.72);
      const wool=['#994a3b','#c58e44','#497b79','#d7b266','#983f4d','#8b5896'][options.variant];
      rect(-4,y,8,2,wool);rect(-4,y,5,1,'#fff2c460');
      rect(rear?-4:2,y+1,2,5,wool);
    }
    if(options.umbrella)umbrella(ctx,options.variant);
    ctx.restore();return;
  }
  const foot=(x,y)=>{rect(x,y,3,6,pal.ink);rect(x,y,2,4,pal.pants);rect(x-1,y+4,5,2,pal.ink);rect(x+1,y+4,2,1,'#9a8768');};
  if (seated || riding) {
    rect(-4,-8,7,3,pal.pants);foot(-2,-6+Math.max(0,step));foot(3,-7+Math.max(0,-step));
  } else {foot(-4,-6+Math.max(0,step));foot(1,-6+Math.max(0,-step));}
  ctx.translate(0,bob);
  rect(-5,-16,9,9,pal.ink);rect(-4,-17,7,11,pal.coat);rect(-4,-14,2,6,pal.coatLight);
  rect(1,-15,3,8,pal.coat);rect(-4,-7,8,1,pal.ink);rect(-1,-12,1,5,'#49756c');
  const nearArm=seated||riding?-3:Math.round(-stride*1.5);
  rect(-6,-15+nearArm,3,7,pal.ink);rect(-6,-15+nearArm,2,5,pal.coatLight);rect(-5,-10+nearArm,2,2,pal.skin);
  rect(3,-14-nearArm,2,5,pal.ink);rect(3,-11-nearArm,2,3,pal.skin);
  // Ochre strap and satchel stay readable against the teal jacket at 1×.
  if (rear) {rect(-3,-15,6,7,pal.ink);rect(-2,-15,4,6,pal.bag);rect(-3,-14,6,2,'#de9d61');rect(-1,-12,1,1,'#f8ce80');}
  else {for(let k=0;k<5;k++)rect(2-k,-16+k,2,2,pal.bag);rect(-5,-10,5,4,pal.ink);rect(-5,-10,4,3,pal.bag);rect(-4,-10,2,1,'#efb36d');}
  rect(-3,-18,6,3,pal.ink);rect(-3,-17,5,1,'#e8b557');
  rect(-4,-26,8,9,pal.ink); rect(-4,-24,8,5,pal.skin);
  if (rear) { rect(-4,-24,8,5,'#53433a');rect(-3,-20,6,2,'#675140');rect(3,-22,1,2,pal.skin); }
  else {rect(-3,-24,7,5,pal.face);rect(-4,-24,2,5,'#614638');rect(3,-22,2,2,pal.face);rect(slope?2:1,-23,1,2,pal.ink);if(!slope)rect(-2,-23,1,1,pal.ink);rect(1,-19,2,1,pal.skin);}
  rect(-4,-28,7,4,pal.ink);rect(-5,-26,9,3,pal.ink);rect(-3,-28,5,1,pal.hatLight);
  rect(-4,-27,7,3,pal.hat);rect(-3,-27,4,1,pal.hatLight);rect(-5,-25,10,2,pal.hat);
  rect(-4,-25,6,1,pal.hatLight);rect(2,-24,3,1,'#784d38');
  if(options.kind==='gardener'){rect(-7,-25,14,2,'#ae8c4e');rect(-6,-26,12,1,'#e9ce88');rect(-3,-28,6,2,'#c6a25d');}
  if(options.kind==='post'){rect(0,-25,6,2,'#354e59');rect(-1,-27,2,2,'#d8bf77');rect(-5,-10,5,4,'#ad794a');}
  if(options.kind==='baker'){
    rect(-5,-29,8,3,'#e9dfcc');rect(-4,-30,3,2,'#fff1d8');rect(0,-30,3,2,'#f2e6cf');
    if(!rear){rect(-2,-14,4,7,'#e7d9b8');rect(-3,-10,6,4,'#d1c5ab');rect(-2,-13,1,1,'#bba980');}
  }
  if(options.kind==='sailor'&&!rear){for(const y of [-14,-12,-10])rect(-2,y,5,1,'#c8c8b0');}
  ctx.restore();
}

export function drawBird(ctx,[px,py],t,seed){
  const hop=Math.sin(t*3.1+seed)>.83?-2:0;
  const x=Math.round(px), y=Math.round(py+hop);
  ctx.fillStyle='#565e4c70';ctx.fillRect(x-2,Math.round(py),5,1);
  ctx.fillStyle='#535d55';ctx.fillRect(x-2,y-3,5,3);ctx.fillRect(x+1,y-5,3,3);ctx.fillRect(x-4,y-4,3,1);
  ctx.fillStyle='#98a09a';ctx.fillRect(x-2,y-3,3,1);ctx.fillStyle='#baa070';ctx.fillRect(x+4,y-4,1,1);
}
