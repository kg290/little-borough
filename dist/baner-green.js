// Small reusable pixel atlases. Heights are measured up from the roots.
const cache=new Map();
const greens=[
  [0x22382b,0x304b2f,0x415c32,0x567935,0x70933d,0x96ac49,0xbdc95b,0xe1d879],
  [0x23372d,0x2d4a35,0x38613e,0x497948,0x67914d,0x8cb159,0xb8c568,0xe5d993],
  [0x24362f,0x34472e,0x485933,0x627338,0x83903a,0x9da746,0xc7bc58,0xe5d47a],
  [0x1b322e,0x25463e,0x2a5b46,0x477041,0x558b40,0x79a84f,0xacbd68,0xe0d98b]
];
const bark=[0x3a2b24,0x50362b,0x67503c,0x865e3e,0xa67b4f,0xc99b62];
const flowers=[0x863827,0xaa3824,0xd94c28,0xef6928,0xff9443,0xffcb65];
const pink=[0x663c4b,0x8b4859,0xb76b76,0xe398a1,0xf9c0ba,0xffdbd1];
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));

function paint(kind,seed,night){
  const small=kind==='pot'||kind==='bush'||kind==='scrub',palm=kind==='palm'||kind==='cycad';
  const w=small?36:118,h=small?26:104;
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
  function limb(x,y,u,v,width,tip,bow=0){
    const length=Math.hypot(u-x,v-y)||1;
    for(let i=0;i<=length;i++){
      const f=i/length,px=x+(u-x)*f+bow*Math.sin(f*Math.PI);
      const py=y+(v-y)*f,r=Math.max(.38,(width+(tip-width)*f)/2);
      const bands=palm&&i%4===0?-1:0;
      for(let s=-r;s<=r;s++){
        const tone=clamp(Math.round(2.6-1.9*s/r+j(1.9)+bands),0,5);
        dot(px+s,py,bark[tone]);
        if(r>1)dot(px+s,py+.6,bark[Math.max(0,tone-1)]);
      }
    }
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
      const size=(small?1:1.7)+rand()*(small?1:2.3);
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
          dot(a+u,b+v,(kind==='blossom'?pink:flowers)[clamp(Math.round(2.15+v*.81-u*.4+j(2)),0,5)]);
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
  }else if(palm){
    const y=kind==='cycad'?19:57+rand()*7,x=kind==='cycad'?0:j(20);
    limb(0,0,x,y,5,3,j(10));
    for(let i=0;i<7;i++){
      const dx=j(25),reach=8+rand()*11;
      line(x,y,x+dx,y+reach,palette[4+i%4]);
      line(x+1,y,x+dx*.9,y+reach-2,palette[3]);
    }
    for(let k=0;k<14;k++){
      const dir=k%2?1:-1,back=k<7;
      const dx=dir*(10+rand()*22),drop=back?-12+rand()*19:4+rand()*18;
      const arch=back?8+rand()*9:6+rand()*7;
      for(let i=0;i<=32;i++){
        const t=i/32,u=x+dx*t,v=y+4*t*(1-t)*arch-drop*t;
        const blade=(.35+Math.sin(t*Math.PI))*(3.5+rand()*4);
        const tone=back?2:3;
        if(i%4)line(u,v,u+dir*blade*.48,v-blade,palette[tone-(i%3?1:2)]);
        if(i%2)line(u,v,u+dir*blade*.74,v-blade*.6,palette[tone+Math.floor(rand()*3)]);
        dot(u,v,palette[dir>0?4:6]);
        if(i%4===0)dot(u,v+1,palette[6]);
      }
    }
    for(let i=0;i<4;i++)leaves(x+j(5),y+j(5),1,2,1.2);
  }else{
    const species=seed%6,flame=species===1,banyan=species===2,tiers=species===3;
    const broad=flame||banyan;
    const x=j(9),height=47+rand()*13;
    const radius=(broad?33:tiers?19:23)+j(9),depth=(flame?12:tiers?24:19)+j(5);
    const fork=height*(.3+rand()*.16);
    const thickness=banyan?10:flame?6:4+rand()*3;
    for(let i=0;i<8;i++)limb(0,5,j(thickness*2.4),j(2),thickness*.5,.9);
    limb(0,0,x,fork,thickness,thickness*.72,j(4));
    const axis=x+j(11);
    limb(x,fork-1,axis,height,thickness*.75,1,j(5));
    const clusters=[];
    for(let k=0;k<16;k++){
      const side=k%2?1:-1;
      const offset=side*(.1+rand()*.9);
      const dx=offset*radius*(tiers?1-.3*(k%4):1);
      const dz=tiers?(Math.floor(k/4)-1.5)*9:(j(1.15)-offset*offset*.62)*depth;
      const a=x+dx,b=height+dz;
      const mx=x+dx*(.33+rand()*.4),my=fork+(b-fork)*(.39+rand()*.38);
      const along=rand()*.42;
      limb(x+(axis-x)*along,fork+(height-fork)*along,mx,my,1.5+rand()*2.2,1.4,j(5));
      limb(mx,my,a,b,1.7,.6,j(8));
      if(banyan&&rand()>.54){
        const d=rand()*my*.8;
        for(let n=0;n<3;n++)line(mx+n,my,mx+n,my-d*rand(),bark[n]);
      }
      const light=2.9+dz/depth-dx/radius*.75;
      clusters.push({a,b,light,size:8+rand()*6});
    }
    if(seed%5===0){
      for(let y=2;y<15;y++){
        const z=y/fork,u=x*z;
        for(let k=-2;k<=2;k++)dot(u+k,y,y<8?(k<=0?0xd8c8ad:0x969283):(k<=0?0xae5f47:0x854734));
      }
    }
    // Paint shadowed undergrowth first, then sun-facing leaf clusters.
    clusters.sort((a,b)=>a.light-b.light);
    for(const {a,b,light,size} of clusters){
      const ry=size*(kind==='sparse'?.31:tiers?.39:flame?.61:.84);
      leaves(a,b,size,ry,light-.4);
      leaves(a-1,b+ry*.49,size*.86,ry*.75,light+1,kind==='blossom'||flame&&kind!=='sparse');
    }
  }
  pen.putImageData(frame,0,0);
  return art;
}

export function drawGreen(c,seed,kind,night=0){
  const index=Math.abs(Math.trunc(seed))%(kind==='tree'?36:12);
  const dark=Math.round(night*3)/3,key=kind+'/'+index+'/'+dark;
  if(!cache.has(key))cache.set(key,paint(kind,index,dark));
  const art=cache.get(key);
  c.drawImage(art,-art.width/2,5-art.height);
}
