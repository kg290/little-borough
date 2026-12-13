import {assetURL} from './asset-url.js';

function image(name){
  if(typeof Image==='undefined')return null;
  const img=new Image();img.src=assetURL('./art/palm-house-'+name+'.webp',import.meta.url);return img;
}
let specimens,garden,details;
const loaded=img=>Boolean(img?.complete&&img.naturalWidth);
export function palmArtVersion(){
  if(specimens===undefined){specimens=image('specimens');garden=image('garden');details=image('fittings');}
  return Number(loaded(specimens))+2*Number(loaded(garden))+4*Number(loaded(details));
}
const fittings={
  palm:[0,1.17],lilyBasin:[1,.98],birdParadise:[2,1.19],orchids:[3,.98],
  ferns:[4,1.12],benchGreen:[5,1.07],waterTank:[6,1.03],potting:[7,.99],
  specimens:[8,.88],seedDrawers:[9,1.02],readingTable:[10,1.03],library:[11,.99],
  coldFrame:[12,.98],clayPots:[13,.83],seedShelves:[14,1.02],herbariumPress:[15,.99],
  plant:[2,1.09],fernCase:[4,.99],flowerBuckets:[4,.91]
};
export function palmFixture(c,kind,w,d,on,frame,{iso,pixel,box}){
  const fitting=fittings[kind];if(!fitting)return false;
  if(!loaded(specimens)){
    if(!['lilyBasin','birdParadise','herbariumPress','seedShelves','fernCase'].includes(kind))return false;
    box(c,.04,.04,w-.08,d-.08,0,7,['#bbac8e','#967e64','#786751']);
    if(kind==='lilyBasin')box(c,.16,.16,w-.32,d-.32,7,8,['#6a9992','#527572','#527572']);
    return true;
  }
  const [i,scale]=fitting,size=Math.round((w+d)*16*scale);
  const [x,y]=iso(w*.5,d*.5),bottom=y+Math.round((w+d)*1.94);
  c.save();c.imageSmoothingEnabled=false;c.translate(x,bottom);
  if(kind==='benchGreen')c.scale(-1,1);
  c.drawImage(specimens,(i%4)*112,Math.floor(i/4)*112,112,112,-Math.round(size/2),-size,size,size);
  if(on&&kind==='coldFrame'){
    for(const offset of [-.28,0,.26]){const dx=Math.round(size*offset),dy=-Math.round(size*.25-offset*11);
      pixel(c,dx-4,dy,9,2,'#e8ba60');pixel(c,dx-2,dy,5,1,'#fff1ac');}
  }
  if(on&&kind==='waterTank'){
    for(let i=0;i<8;i++){
      const dx=Math.round(size*.27)+i*2,dy=-Math.round(size*.49)+Math.floor((i+Number(frame))%3);
      pixel(c,dx,dy,2,1,i%3?'#b3d9d8':'#f3fff0');
    }
  }
  c.restore();return true;
}

const green='#315c56',deep='#233f3c',sun='#a5b98b',cream='#e2cda0',brass='#b69b64';
const stone=[['#d4c3a6','#ddceb0','#d2bea0','#e0cdae'],['#baad88','#c5b593','#bfad8b','#c1b796'],['#bc9d81','#c9ad8d','#ba9d82','#c2a889']];
function galleryFloor(c,scene,night,t){
  const [w,d]=scene.frontSize,{patch,box,stroke,oval,line,iso}=t,floor=scene.floor,tile=stone[floor];
  box(c,0,0,w,d,-4,0,['#81765c','#8e795d','#6d6755']);
  const run=floor===1?1.10:.80;
  for(let j=0;j<Math.ceil(d/run);j++){
    const y=j*run,h=Math.min(run,d-y);
    for(let i=-1;i<Math.ceil(w/1.6);i++){
      const start=i*1.6+(j%2)*.8,l=Math.max(.04,start+.033),r=Math.min(w-.04,start+1.57);
      if(r>l&&h>.06)patch(c,l,y+.025,r-l,h-.05,.04,tile[(j*7+i*11+121)%4]);
    }
  }
  const border=floor===1?'#76634f':green,colors=['#ece0b4',border,'#dfc388',border];
  colors.forEach((colour,i)=>{
    const m=.22+i*.075,thick=i===1?.115:.055;
    patch(c,m,m,w-2*m,thick,.12,colour);patch(c,m,d-m-thick,w-2*m,thick,.12,colour);
    patch(c,m,m,thick,d-2*m,.12,colour);patch(c,w-m-thick,m,thick,d-2*m,.12,colour);
  });
  if(floor===0){
    const x=w*.48,y=d*.46;
    oval(c,x,y,.2,21,10,'#8c8d71');oval(c,x,y,.3,19,9,cream);oval(c,x,y,.4,16,7,'#839884');
    const [cx,cy]=iso(x,y);
    for(let i=0;i<8;i++){
      const a=Math.PI*i/4,dx=Math.cos(a),dy=Math.sin(a);
      line(c,[cx,cy],[cx+dx*14,cy+dy*6],'#e1c991');line(c,[cx+dx*3,cy+dy],[cx+dx*9-dy*2,cy+dy*4+dx],'#355f58');
    }
    const a=scene.areas[0].doorOffset;
    patch(c,a-.85,d-1.43,1.7,1.31,.3,'#ad986f');patch(c,a-.76,d-1.36,1.52,1.18,.33,'#495e50');
    for(let j=0;j<6;j++)patch(c,a-.64,d-1.27+j*.165,1.29,.042,.36,'#baa77e');
  }else if(floor===2){
    for(const x of [w*.31,w*.70]){
      patch(c,x,.52,.22,d-1.05,.13,'#54716a');for(let y=.6;y<d-.52;y+=.20)stroke(c,x+.035,y,.14,x+.19,y,.14,'#bfae8a');
    }
  }else{
    patch(c,3.55,3.1,4.6,2.8,.15,'#746149');patch(c,3.65,3.2,4.4,2.6,.2,'#a06142');
    for(const inset of [.20,.28]){const x=3.55+inset,y=3.1+inset,r=8.15-inset,b=5.9-inset;
      for(const [a,e] of [[[x,y],[r,y]],[[r,y],[r,b]],[[r,b],[x,b]],[[x,b],[x,y]]])stroke(c,...a,.21,...e,.21,'#d4bd84');}
  }
  if(!night){
    c.save();c.globalAlpha=.22;
    for(let y=.65;y<d-2;y+=2.24)for(let n=0;n<3;n++){
      const x=.53+n*1.10;patch(c,x,y+n*.34,.85,1.02,.42,'#fff3b8');
    }
    c.restore();
  }
  for(const [,x,y,fw,fd] of scene.wingGoods){
    c.save();c.globalAlpha=.15;patch(c,x+.12,y+.12,fw,fd,.25,'#4b4a37');c.restore();
  }
}

function glazedWall(c,length,onLeft,floor,night,t){
  const {iso,line,poly,pixel}=t;
  const pt=(s,z)=>onLeft?iso(0,s,z):iso(s,0,z);
  const fill=(a,b,lo,hi,col)=>poly(c,[pt(a,lo),pt(b,lo),pt(b,hi),pt(a,hi)],col);
  const rail=(a,b,z,col)=>line(c,pt(a,z),pt(b,z),col);
  const height=[62,54,49][floor],sill=[12,20,11][floor],bays=Math.max(3,Math.round(length/(floor===1?3.2:2.55))),span=length/bays;
  fill(0,length,0,height,deep);
  for(let i=0;i<bays;i++){
    const lo=i*span+.10,hi=(i+1)*span-.11,yTop=height-4;
    const curve=u=>yTop-7*(1-Math.sqrt(Math.max(0,1-(2*u-1)**2)));
    const [ax]=pt(lo,0),[bx]=pt(hi,0),width=Math.abs(bx-ax),direction=Math.sign(bx-ax);
    for(let col=0;col<width;col++){
      const u=col/width,s=lo+(hi-lo)*u,h=Math.round(curve(u));
      const [px,py]=pt(s,0);
      const framed=floor===1&&onLeft&&i%2===0;
      if(framed){
        pixel(c,px,py-h,1,h-sill,'#c4ba91');
        if(loaded(details)&&u>.17&&u<.84){
          const src=3+i/2%3,sx=(src%3)*72+Math.floor((u-.17)/.67*72);
          c.drawImage(details,sx,72,1,72,px,py-h+5,1,h-sill-8);
        }
      }else if(loaded(garden)){
        const gardenX=Math.min(511,Math.floor((onLeft?268-242*s/length:265+244*s/length)));
        c.drawImage(garden,gardenX,20+(floor*11),1,195,ax+direction*col,py-h,1,h-sill);
      }else pixel(c,px,py-h,1,h-sill,night?'#526868':'#aec9b1');
      if(night)pixel(c,px,py-h,1,h-sill,'#34445db3');
      pixel(c,px,py-h,1,1,sun);
    }
    fill(lo,hi,1,sill-1,floor===1?'#846c50':onLeft?'#6a8070':'#778e7a');
    fill(lo+.09,hi-.09,2,sill-4,floor===1?'#957c59':onLeft?'#889481':'#95a28b');
    for(let row=0;row<2;row++){
      const z=row===0?sill+1:height-17;
      rail(lo,hi,z,deep);rail(lo,hi,z+1,green);if(row===0)rail(lo,hi,z+2,sun);
    }
    for(const u of floor===1&&onLeft&&i%2===0?[]:[.33,.67]){
      const s=lo+(hi-lo)*u;
      line(c,pt(s,sill),pt(s,curve(u)),green);
    }
    // Narrow cast-iron spandrels leave the garden visible through the arch.
    const mid=(lo+hi)/2;
    line(c,pt(lo,height-12),pt(mid,height-5),green);
    line(c,pt(mid,height-5),pt(hi,height-12),green);
    if(floor!==1){
      const [gx,gy]=pt(mid,height-14);
      pixel(c,gx-2,gy-1,4,2,brass);pixel(c,gx-1,gy-3,2,5,'#adad80');
    }
    const s=i*span;
    fill(s,s+.15,0,height+1,deep);
    fill(s+.045,s+.095,2,height,sun);
    fill(s-.045,s+.20,0,3,green);fill(s-.045,s+.20,height-4,height,green);
  }
  for(const [z,color] of [[height+2,deep],[height+1,green],[height,sun],[height-1,green],[sill,brass],[3,green],[2,deep]])rail(0,length,z,color);
  if(loaded(details)){
    const hang=(s,index,width,h)=>{
      const [x,y]=pt(s,height),lamp=index===2;
      c.drawImage(details,index*72,0,72,72,x-Math.round(width/2),y+1,width,h);
      if(lamp&&night){pixel(c,x-2,y+h*.59,4,3,'#fcdfa1');pixel(c,x-1,y+h*.55,2,3,'#ffefd1');}
    };
    if(floor===0){if(onLeft)hang(length*.73,1,28,32);else hang(length*.31,0,27,32);}
    else if(floor===2&&onLeft)hang(length*.46,0,22,28);
    else if(!onLeft)hang(length*.77,2,10,19);
  }
}
export function paintPalmRoom(c,scene,night,t){
  galleryFloor(c,scene,night,t);c.imageSmoothingEnabled=false;
  const [w,d]=scene.frontSize;
  glazedWall(c,d,true,scene.floor,night,t);glazedWall(c,w,false,scene.floor,night,t);
}
