import {paintTree,specimen} from './baner-trees.js';
import {cache} from './baner-canvas.js';

// Keep a whole daylight set plus the recently seen dusk/night variants.
// The shared canvas cache evicts old lighting frames by pixel count.
const sprites=cache(2000000);
const smallPlant=kind=>kind==='pot'||kind==='bush'||kind==='scrub';
const greens=[
  [0x22382b,0x304b2f,0x415c32,0x567935,0x70933d,0x96ac49,0xbdc95b,0xe1d879],
  [0x23372d,0x2d4a35,0x38613e,0x497948,0x67914d,0x8cb159,0xb8c568,0xe5d993],
  [0x24362f,0x34472e,0x485933,0x627338,0x83903a,0x9da746,0xc7bc58,0xe5d47a],
  [0x1b322e,0x25463e,0x2a5b46,0x477041,0x558b40,0x79a84f,0xacbd68,0xe0d98b]
];
const flowers=[0x863827,0xaa3824,0xd94c28,0xef6928,0xff9443,0xffcb65];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

function paint(kind,seed,night){
  const small=smallPlant(kind);
  const w=kind==='scrub'?40:small?36:118,h=small?26:104;
  const art=document.createElement('canvas');art.width=w;art.height=h;
  const pen=art.getContext('2d'),frame=pen.createImageData(w,h),data=frame.data;
  let state=(seed+11)*8753;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const j=n=>(rand()-.5)*n;
  const palette=greens[(Math.floor(seed/2)+seed)%greens.length];
  function dot(x,y,color){
    const u=Math.round(x)+w/2,v=h-5-Math.round(y);
    if(u<0||u>=w||v<0||v>=h)return;
    const at=(u+w*v)*4;
    data[at]=(color>>16)*(1-night*.45);
    data[at+1]=(color>>8&255)*(1-night*.38);
    data[at+2]=(color&255)*(1-night*.1)+night*9;
    data[at+3]=255;
  }
  function line(x,y,u,v,color){
    const n=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)));
    for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,color);
  }
  // An irregular leaf spray. Dark undersides, reflected light on the right,
  // and small grouped highlights instead of a flat silhouette.
  function leaves(x,y,rx,ry,light,bloom=false){
    const count=Math.max(6,rx*ry*.22);
    for(let k=0;k<count;k++){
      const t=rand()*Math.PI*2,r=Math.sqrt(rand());
      const dx=Math.cos(t)*r,dy=Math.sin(t)*r;
      const a=x+dx*rx,b=y+dy*ry;
      const bright=light+1.7*dy-1.1*dx+j(2.5);
      const size=1+rand();
      for(let i=-size;i<=size;i++){
        const d=Math.sqrt(size*size-i*i)*(.64+rand()*.4);
        for(let s=-d;s<=d;s++){
          const level=Math.round(bright+(s-i*.44)/size+j(1.9));
          dot(a+i,b+s,palette[clamp(level,0,7)]);
        }
      }
      if(bloom&&dy>-.45&&rand()>.34){
        for(let i=0;i<18;i++){
          const u=j(5),v=j(4);
          dot(a+u,b+v,flowers[clamp(Math.round(2.15+v*.81-u*.4+j(2)),0,5)]);
        }
      }
    }
  }

  if(kind==='pot'){
    const terra=[0x633726,0x93523b,0xbc724a,0xe2975b];
    for(let y=0;y<6;y++){
      const d=y>=4?4:2+y*.32;
      for(let x=-d;x<=d;x++)dot(x,y,terra[y===3?0:x< -1?3:x<1?2:1]);
    }
    for(let i=0;i<11;i++){
      const x=j(11),y=10+rand()*4-Math.abs(x)*.46;
      line(0,5,x,y,palette[1+i%4]);line(x*.6,y-2,x+1,y+1,palette[3+i%4]);
    }
  }else if(kind==='scrub'){
    // Dry seed heads, mixed tufts and the basalt chips of an open plot.
    const straw=[0x5b462e,0x805836,0x6a6437,0x858449,0xad8c50,0xc7995d,0xe9c684];
    for(let i=0;i<10;i++){
      const x=j(28),y=j(3),v=rand()*2.2;
      line(x,y,x+v+1,y,0x554237);line(x,y+1,x+v,y+1,i%2?0xb99e81:0x81735e);
    }
    for(let i=0;i<5;i++){
      const x=j(24),y=j(3),h=3+rand()*9;
      for(let t=-5;t<6;t++){
        const u=x+t*.95,v=y+(1-Math.abs(t)*.105)*h+j(3);
        line(x,y,u,v,straw[Math.floor(rand()*4)]);
        line((x+u)/2,(y+v)/2,u,v,straw[3+Math.floor(rand()*3)]);
        if(rand()>.76)line(u,v,u+.45,v+2.5,straw[6]);
      }
    }
  }else if(kind==='bush'){
    for(let k=0;k<7;k++)leaves(-9+k*3,4+j(2),3.6,3.6,3.5+j(2),seed%6===0);
  }else paintTree(kind,seed,rand,dot,line);
  pen.putImageData(frame,0,0);
  return art;
}

export function drawGreen(c,seed,kind,night=0){
  const [form,index]=smallPlant(kind)?[kind,Math.abs(Math.trunc(seed))%12]:specimen(seed,kind);
  const dark=Math.round(night*3)/3;
  const art=sprites(form+'/'+index+'/'+dark,()=>paint(form,index,dark));
  c.drawImage(art,-art.width/2,5-art.height);
}
