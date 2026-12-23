// Worksites on either side of Baner Road. The boundaries and
// road are mapped. Positions inside the sites are illustrative, in metres
// along the width/depth of each lot from the north-west corner.
const lots=[
  {
    id:1496288690,x:-199.2,y:-112.3,sin:.11,track:[29,4,61],
    shells:[
      [-7001,'frame',4,7,22,24,10.6,0],
      [-7002,'cabin',33,36,12,6,3.35,0]
    ],
    stock:[
      ['loader',16,42,9,4],['stone',6,40,6,6],['brick',22,50,5,3],
      ['rods',13,49,8,2],['pipes',38,12,8,4],['sand',41,22,7,7],
      ['brick',36,29,5,3],['tank',41,48,3,3],['power',35,47,4,2]
    ]
  },
  {
    id:1527577725,x:-195.8,y:-16,sin:.23,track:[8,17,132],
    shells:[
      [-7003,'cabin',19,24,10,5,3.2,2],
      [-7004,'frame',16,44,18,27,13.7,2],
      [-7005,'shed',14,91,17,13,5.1,2]
    ],
    stock:[
      ['crane',36.9,59,4,4],['rods',20,37,9,2],['tank',33,27,3,3],
      ['brick',30,38,5,3],['pipes',17,77,7,3],['mixer',25,82,9,4],
      ['power',32,87,4,2],['stone',27,115,8,7],['sand',17,116,7,6],
      ['rods',17,125,9,2],['brick',28,125,5,3]
    ]
  },
  // Unfinished block across from Baner depot, west of Calibre House.
  {
    id:1496288691,x:-324.4,y:-153.5,sin:.266,
    shells:[[-7015,'frame',5,5,39,38,24.6,0]],stock:[]
  },
  // The long building site between the back of Manipal and Vinayak
  // Residency. Separate pours, leaving the service lane to their north.
  // The imagery shows the extent. Heights and individual bays are estimates.
  {
    anchors:[1122248412,1112455654],x:-324,y:141,sin:.069,
    shells:[
      [-7007,'frame',0,0,55,20,7.4,2],
      [-7008,'frame',56,0,39,21,10.3,2],
      [-7009,'frame',96,0,24,20,13.6,1],
      [-7010,'shed',32,-26,29,5.5,3.8,0],
      [-7011,'shed',68,-25,35,5.8,3.6,0]
    ],stock:[]
  },
  // Short service buildings on either side of the approach to Dr Naidu.
  {
    anchors:[1389359455,359935300],x:212,y:-196,sin:0,
    shells:[
      [-7012,'shed',21,7,13,7,4.35,0],
      [-7013,'cabin',41,1,8.3,10.2,3.55,3],
      [-7014,'cabin',-.8,8.6,5.6,7.2,3.15,1]
    ],stock:[]
  }
];
for(const lot of lots){
  const {x,y,sin}=lot,c=Math.sqrt(1-sin*sin);
  lot.xy=(u,v)=>[x+u*c-v*sin,y+v*c+u*sin];
  lot.box=(u,v,w,d)=>[lot.xy(u,v+d),lot.xy(u+w,v+d),lot.xy(u+w,v),lot.xy(u,v)];
}

export function prepareWorks(map){
  const ids=new Set(map.buildings.map(b=>b.id)),barriers=[];
  for(const lot of lots){
    if(lot.anchors?!lot.anchors.every(id=>ids.has(id)):!map.areas?.some(a=>a.id===lot.id&&a.kind==='construction'))continue;
    for(const [id,type,u,v,w,d,height,entry] of lot.shells){
      if(ids.has(id))continue;
      const [x,y]=lot.xy(u+w/2,v+d/2);
      map.buildings.push({id,x,y,height,poly:lot.box(u,v,w,d),name:'',inferred:true,
        kind:type==='frame'?'construction':'shed',worksite:{type,w,d,entry}});
    }
    for(const [,u,v,w,d] of lot.stock)barriers.push({poly:lot.box(u-w/2,v-d/2,w,d)});
  }
  // A separate new frame behind the silver and blue sheets on Lane 4.
  // Fit it between the two apartment plots, clear of the access spur.
  if(ids.has(359567761)&&ids.has(359567637)&&!ids.has(-7006)){
    map.buildings.push({id:-7006,x:137,y:-181,height:10.2,kind:'construction',name:'',inferred:true,
      poly:[[127,-173],[147,-173],[147,-189],[127,-189]],
      worksite:{type:'frame',w:20,d:16,entry:3}});
  }
  return barriers;
}

// Physical edges run south, east, north and west. The cabin doors always
// face their respective yards, even when the camera orbits the site.
export function paintWorksWall(g,w,h,m,b,profile){
  if(!b.worksite)return false;
  const {type,entry,w:width,d:depth}=b.worksite,edge=profile?.edge??m.edge??0;
  const front=edge===entry,W=Math.round((edge%2?depth:width)*10),H=Math.round(b.height*10);
  const night=m.night>.34,shade=m.shadow;
  function r(x,y,a,d,c){
    const l=Math.max(0,Math.round(x*w/W)),t=Math.max(0,Math.round(y*h/H));
    const right=Math.min(w,Math.round((x+a)*w/W)),bottom=Math.min(h,Math.round((y+d)*h/H));
    if(right<=l||bottom<=t)return;
    g.fillStyle=c;g.fillRect(l,t,right-l,bottom-t);
  }
  const concrete=night?'#444754':shade?'#908d83':'#bbb3a4';
  const light=night?'#7e7e7a':shade?'#c3bfb5':'#e5dcc7';
  const steel=night?'#293846':'#465667',dark=night?'#131d2c':'#2f3339';
  const blue=night?'#234065':shade?'#306181':'#3e7a9e',warm=night?'#ffd17b':'#fff1ca';
  const rust=night?'#683e33':'#ad5434',wood=night?'#805b39':'#b28052';
  const shadow='#1917295c';
  if(b.id===-7015){
    // Baner Road, opposite the depot. Six rows of open reveals over
    // a double-height colonnade. The wind screen hangs from the corners.
    const row=(H-48)/6,bays=edge%2?10:11,bay=W/bays;
    r(0,0,W,H,concrete);
    for(let j=0;j<bays;j++){
      const x=j*bay;
      for(let k=0;k<6;k++){
        const y=k*row,m=(j*23+edge*17+k*7)%21;
        r(x,y,bay,row,m%2?'#7c6d5a25':'#fbf0dd0f');
        r(x+1,y,1,row,'#4a433732');
        r(x+4,y,2+m%6,7+m,'#49372915');
        r(x,y+row-2,bay,2,'#241d3248');
        r(x,y,bay,1,light);
        if(j===bays-3&&!front){
          r(x+6,y+6,bay-12,3,dark);
        }else{
          r(x+5,y+6,bay-10,row-11,light);
          r(x+6,y+6,bay-11,row-12,dark);
          r(x+9,y+11,bay-14,row-17,night?'#21293a':m%5?'#454644':'#676c66');
          r(x+bay-9,y+6,4,row-12,shadow);
          if(m===4||m===6)r(x+9,y+row-13,bay-18,7,rust);
          if(m===0)r(x+9,y+17,5,5,warm);
          if(front&&j%4===1)r(x+bay/2-1,y+6,3,row-11,concrete);
        }
      }
      r(x,H-47,bay,47,dark);r(x,H-36,bay,36,steel);
      r(x+bay*.68,H-36,4,35,concrete);r(x+bay*.68,H-36,2,35,shadow);
      r(x,H-47,6,47,concrete);r(x,H-46,2,46,light);r(x+5,H-45,3,44,shadow);
      r(x,H-4,bay,4,concrete);
    }
    r(W-5,H-47,5,47,concrete);
    r(0,0,W,4,concrete);r(0,0,W,1,light);
    const count=front?13:edge===1?8:4;
    for(let j=0;j<count;j++){
      const x=edge===1?W-15*(j+1):15*j,h=1+Math.floor((count-j)*4/count)*row;
      r(x,0,15,h,night?'#06594483':'#157962ae');
      for(let t=5;t<h;t+=4)r(x,t,15,1,'#9cd5993d');
      r(x,0,1,h+9,wood);
      for(let t=4;t<h;t+=16){
        r(x,t,15,1,light);
        if(j%2)for(let i=0;i<15;i++)r(x+i,t+i,1,1,'#c0b694ab');
      }
    }
    if(front){
      const x=bay*8;
      r(x-2,0,23,H,shadow);
      for(let t=2;t<H;t+=8)r(x,t,18,2,rust);
      for(const a of [x,x+15]){r(a,0,3,H,rust);r(a,0,1,H,'#e98c59');}
      r(x-5,H-89,28,18,rust);r(x-3,H-87,24,9,dark);
      for(let i=0;i<24;i+=4)r(x-3+i,H-87,1,10,wood);
      r(x-5,H-73,28,2,warm);
    }
    return true;
  }
  if(type==='frame'){
    const brick=b.id===-7004||b.id===-7009,n=Math.max(1,Math.round(b.height/3.5)),step=H/n,count=Math.max(1,Math.round(W/46)),bay=W/count;
    r(0,0,W,H,steel);
    for(let f=0;f<n;f++){
      const y=step*f;
      r(0,y,W,10,dark);
      for(let j=0;j<count;j++){
        const x=j*bay,k=(edge*7+f*9+j*13)%17;
        r(x+bay*.68,y+7,5,step-7,concrete);r(x+bay*.68,y+7,3,step-7,shadow);
        if(brick||k%3===1){
          const rows=brick?3+k%4:k%4;
          for(let v=0;v<rows;v++){
            const a=bay*(v<3?1:1-(v-2)*.18),t=y+step-(v+1)*4;
            r(x,t,a,4,rust);r(x,t,a,1,wood);
            for(let u=6+v%2*5;u<a;u+=10)r(x+u,t,1,4,shadow);
          }
        }
        r(x,y,5,step,concrete);r(x,y,2,step,light);r(x+5,y,3,step,shadow);
        r(x+3,y+step-11,bay-4,1,wood);r(x+3,y+step-7,bay-4,1,wood);
        r(x+bay*.5,y+step-12,1,12,wood);
        if(k%5===0){r(x+9,y+6,8,3,dark);r(x+10,y+7,6,1,warm);}
      }
      r(0,y,W,5,concrete);r(0,y,W,1,light);r(0,y+4,W,2,shadow);
    }
    const start=edge%2?W*.35:0,end=Math.min(W,start+W*(brick?.43:.64));
    for(let x=start;x<end;x+=15){
      const tail=H-14-Math.round(x)%11;
      r(x,3,15,tail,brick?'#24817a78':'#23618a79');
      for(let j=6;j<tail;j+=4)r(x,j,15,1,'#e4fff21e');
      r(x,0,1,H,wood);
      for(let y=5;y<H;y+=15){
        r(x,y,15,1,light);
        if((y+edge)%2===0)for(let i=0;i<15;i++)r(x+i,y+i,1,1,wood);
      }
    }
    if(front){
      const x=brick?W*.76:W*.25;
      r(x-9,1,18,H,dark);
      for(let y=1;y<H;y+=7)r(x-7,y,14,1,wood);
      for(const u of [x-9,x+6]){r(u,1,3,H,wood);r(u,1,1,H,light);}
      r(x-8,H-22,16,21,blue);
      for(let i=1;i<16;i+=3)r(x-8+i,H-20,1,19,shadow);
      r(x-8,H-22,16,3,warm);r(x-8,H-13,16,2,steel);
    }
    r(W-4,0,4,H,concrete);r(0,H-3,W,3,dark);
    return true;
  }
  const shed=type==='shed',trim=night?'#324d5e':b.id<=-7012?'#3e7c73':b.id<=-7010?'#786e6a':b.id===-7003?'#367870':blue;
  r(0,0,W,H,shed?trim:light);
  for(let j=1;j<W;j+=4){
    r(j,2,1,H-4,'#17294346');r(j+1,2,1,H-4,'#faf7e13e');
  }
  r(0,0,W,4,trim);r(0,0,W,1,light);r(0,4,W,2,shadow);
  r(0,H-4,W,4,steel);r(0,H-6,W,2,trim);
  for(let x=1;x<W;x+=27)r(x,0,2,H,trim);
  if(shed&&W>165&&front){
    // Narrow stores facing the service lane, with individual shutters.
    const count=Math.round(W/44),span=W/count;
    for(let j=0;j<count;j++){
      const x=j*span,d=j%3?H-12:H*.38;
      r(x+3,6,span-6,H-8,dark);
      if(j%3===0){
        for(let i=0;i<4;i++)r(x+6+i*7,H-8-(i%2)*4,6,6+i%2*4,i%2?rust:wood);
        r(x+8,12,10,2,warm);
      }
      r(x+4,6,span-8,d,steel);
      for(let y=7;y<5+d;y+=3)r(x+4,y,span-8,1,concrete);
      r(x+6,1,7,3,j%2?light:wood);r(x+2,H-3,span-5,2,light);
    }
    return true;
  }
  if(shed){
    for(let x=6;x<W-16;x+=27){
      r(x,9,18,8,dark);
      for(let j=0;j<3;j++)r(x+1+j*6,10,4,6,night?'#9f7550':'#a4bec4');
    }
    if(front){
      r(27,5,W-54,H-5,dark);r(29,6,W-58,9,concrete);
      for(let y=7;y<16;y+=3)r(29,y,W-58,1,light);
      for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
        const x=33+j*24,y=H-11-i*10;
        r(x,y,22,9,wood);r(x+1,y+1,20,1,light);r(x+4,y,2,9,steel);r(x+16,y,2,9,steel);
      }
      for(const x of [27,W-35]){
        r(x,16,8,H-16,steel);
        for(let i=0;i<7;i++)r(x+1,18+i*5,6,2,'#f3b63e');
      }
    }
  }else{
    for(let x=7;x<W-(front?57:16);x+=31){
      r(x,9,16,12,dark);
      for(let i=0;i<2;i++)r(x+1+i*7,10,6,9,night?'#e1aa64':'#6c96ab');
      r(x-1,20,18,2,trim);r(x,12,15,1,steel);
    }
    if(front){
      r(W-28,5,19,H-6,steel);r(W-26,6,15,H-8,trim);r(W-24,8,11,8,night?warm:dark);
      r(W-15,20,2,1,light);r(W-29,H-2,21,2,concrete);
      r(W-40,7,10,11,warm);r(W-39,8,8,2,rust);r(W-39,12,6,1,steel);
      r(W-26,4,15,1,warm);
    }
  }
  return true;
}

function face(c,ink,...pts){
  c.beginPath();
  for(const [x,y] of pts)c.lineTo(Math.round(x),Math.round(y));
  c.closePath();c.fillStyle=ink;c.fill();
}
function line(c,a,b,ink,width){
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}

// These compacted access tracks, tyre marks and formwork pads are cached
// with the ground. No part of the treatment crosses the surrounding road.
export function worksGround(c,p,view){
  if(view.left> -149||view.right< -225||view.top>127||view.bottom< -113)return;
  for(const lot of lots){
    if(!lot.track)continue;
    const [lane,start,end]=lot.track,north=lot.id===1496288690;
    if(north?view.top> -37:view.bottom< -16)continue;
    const at=(u,v)=>p(...lot.xy(u,v));
    const slab=(x,y,w,d,ink)=>face(c,ink,at(x,y),at(x+w,y),at(x+w,y+d),at(x,y+d));
    slab(lane-3.1,start,6.2,end-start,'#bb9c79');
    for(let v=start;v<end-3;v+=3){
      for(const side of [-1,1]){
        const x=lane+side*1.16+.18*Math.sin(v*.28);
        slab(x,v,.5,3,'#77553839');slab(x+.18,v,.12,2.8,'#fff2c836');
        for(let i=0;i<4;i++)slab(x,v+i*.74,.49,.15,'#5d483842');
      }
    }
    for(const [u,v,len] of north?[[6,35,23],[29,32,16]]:[[8,31,11],[8,74,25],[8,87,21],[8,107,16]]){
      slab(u,v,len,4,'#c6a78094');
      for(const z of [.7,2.8])slab(u,v+z,len,.43,'#6d472738');
    }
    for(const [,type,x,y,w,d] of lot.shells){
      slab(x-1.5,y-1.5,w+3,d+3,'#ac977d');slab(x-.8,y-.8,w+1.6,d+1.6,'#cec2ab');
      for(let i=0;i<w;i+=3){
        slab(x+i,y-1,.15,d+2,'#73655179');
        if(type==='frame')slab(x+i,y-1.3,.7,.4,'#f7cb66');
      }
    }
    for(const [,x,y,w,d] of lot.stock){
      slab(x-w/2-.4,y-d/2-.3,w+.8,d+.6,'#895c3836');
      slab(x-w/2+.3,y-d/2+.4,w+.5,d+.1,'#58433151');
    }
    // Shallow excavation and gridded tie steel on the unused casting bed.
    const [x,y,w,d]=north?[32,18,5,7]:[15,106,16,5];
    slab(x-.6,y-.6,w+1.2,d+1.2,'#b99a72');slab(x,y,w,d,'#796856');
    slab(x+.4,y+.4,w-.4,d-.4,'#938877');
    for(let i=1;i<w;i+=.82)slab(x+i,y,.1,d,'#593e2d97');
    for(let i=1;i<d;i+=.82)slab(x,y+i,w,.1,'#593e2d97');
    for(let i=1;i<130;i++){
      const u=5+((i*71)%127)/127*(north?40:30),v=7+((i*53)%131)/131*(north?45:125);
      slab(u,v,.18+i%7*.14,.18+i%3*.1,i%2?'#86593337':'#ffefc443');
    }
  }
}

export function paintWorks(c,p,s,add,visible){
  const street=!!add.vehicle,night=s.night>.34;
  const steel=night?'#263043':'#505862',black=night?'#111823':'#26282c';
  const yellow=night?'#ad7033':'#e79425',gold=night?'#e9aa53':'#ffd16b';
  const concrete=night?'#596172':'#a59f91',pale=night?'#9a9caa':'#eee3c9';
  const clay=night?'#763e2d':'#bd5832',sand=night?'#866749':'#d0a36d';
  const folds=night?'#245052':'#2c7b77',blue=night?'#25425c':'#387199';
  const shade='#19203362',shine='#f8f3dd62';
  const t=s.reduced?0:s.t||0;
  const eye=street&&s.player?p(s.player.x,s.player.y)[2]:0;
  for(const lot of lots){
    if(!lot.track)continue;
    const [,a,b]=lot.track;
    if(!visible(...lot.xy(22,(a+b)/2),b>100?770:415))continue;
    function item(u,v,radius,draw){
      const [x,y]=lot.xy(u,v);
      if(!visible(x,y,radius))return;
      const base=p(x,y),depth=base[2];
      if(street&&(depth<Math.max(6,eye*.45)||depth>167))return;
      const k=base[1]-p(x,y,1)[1];
      if(k<.9)return;
      add(x,y,()=>{
        const at=(x,y,z=0)=>p(...lot.xy(u+x,v+y),z);
        const rod=(u,v,z,x,y,h,colour,d=.09)=>line(c,at(u,v,z),at(x,y,h),colour,Math.max(.6,k*d));
        function box(x,y,z,w,d,h,colour,top=colour){
          const points=lot.box(u+x,v+y,w,d),floor=points.map(q=>p(...q,z)),lid=points.map(q=>p(...q,z+h));
          for(let i=0;i<4;i++){
            const j=(i+1)%4;
            if(floor[i][0]>=floor[j][0])continue;
            face(c,colour,floor[i],floor[j],lid[j],lid[i]);
            if(i%2)face(c,shade,floor[i],floor[j],lid[j],lid[i]);
          }
          const [a,b,d0]=lid;
          if((b[0]-a[0])*(d0[1]-a[1])<(d0[0]-a[0])*(b[1]-a[1]))face(c,top,...lid);
        }
        draw(box,rod,at,k);
      },true);
    }
    for(const [kind,x,y,w,d] of lot.stock){
      const l=-w/2,f=-d/2;
      if(kind==='crane'){
        // Individually sorted spans keep the lattice behind nearer buildings
        // and avoid projecting a long beam through the camera's near plane.
        item(x,y,149,(box,rod)=>{
          box(-2,-2,0,4,4,.62,concrete,pale);
          for(const side of [-.65,.65]){
            for(const corner of [-.65,.65])rod(side,corner,.6,side,corner,16,yellow,.17);
            for(let i=0;i<8;i++){
              const high=2*(i+1),low=high-1.5,left=i%2?.65:-.65;
              rod(left,side,low,-left,side,high,gold);
              rod(side,left,low,side,-left,high,yellow);
              rod(side,-.65,high,side,.65,high,yellow);
              rod(-.65,side,high,.65,side,high,yellow);
            }
          }
          box(-1.15,-1.1,14.4,2.3,2.2,.54,yellow,gold);
          box(-.7,-.9,15,1.4,1.8,1.48,yellow,gold);
          box(-.72,-.92,15.5,1.44,1.84,.76,blue,pale);
          rod(0,-2,16.6,0,0,19,gold,.14);rod(0,0,19,0,2,16.6,gold,.14);
          box(-.13,-.13,19,.26,.26,.24,night?'#ff6743':clay);
        });
        for(let i=-7;i<3;i++)item(x,y+2*i+1,166,(box,rod,at)=>{
          for(const e of [-.52,.52]){
            rod(e,-1,16.6,e,1,16.6,yellow,.18);
            rod(e,-1,16.6,0,0,17.6,gold,.12);rod(0,0,17.6,e,1,16.6,gold,.12);
          }
          rod(0,-1,17.6,0,1,17.6,gold,.17);
          if(i>=1)box(-.66,-.92,15.5,1.32,1.84,1,concrete,pale);
          if(i===-6){
            const h=10.2+.18*Math.sin(t*.42);
            box(-.6,-.5,16.3,1.2,1,.32,black);
            for(const j of [-.22,.22])rod(0,j,16.5,0,j,h,steel,.045);
            box(-.28,-.35,h-.65,.56,.7,.68,yellow,gold);
            line(c,at(0,0,h-.65),at(0,.16,h-1.18),black,1.3);
          }
        });
        continue;
      }
      item(x,y,74,(box,rod,at,k)=>{
        const noseNear=!street||at(1,0)[2]<at(-1,0)[2];
        if(kind!=='stone'&&kind!=='sand'){
          face(c,'#2d211b35',at(l+.14,f+.14),at(-l+.24,f+.14),at(-l+.24,-f+.24),at(l+.14,-f+.24));
        }
        if(kind==='loader'){
          // Parked tracked excavator. Welded bucket, hydraulics, engine
          // louvres, amber cab beacon and a folded yellow articulated arm.
          const front=at(1,0)[0]>at(0,0)[0];
          function tracks(side){
            const v=side*1.12-.36;
            box(-3.9,v,.1,4.3,.72,.8,black,steel);
            for(let i=0;i<8;i++)box(-3.84+i*.53,v-.02,.27,.17,.76,.53,steel,concrete);
          }
          tracks(front?-1:1);
          box(-3.5,-1,.52,3.4,2,.8,steel);
          tracks(front?1:-1);
          box(-3.9,-1.24,1.16,3.9,2.48,.87,yellow,gold);
          box(-3.95,-1.1,1.36,.22,2.2,.42,black);
          box(-2.9,-1.1,2,1.8,1.65,1.49,blue,gold);
          for(const u of [-2.92,-1.15]){
            for(const v of [-1.12,.55])rod(u,v,2,u,v,3.52,yellow,.13);
          }
          box(-3,-1.2,3.5,2,1.85,.17,yellow,gold);
          box(-2.9,-.3,3.67,.28,.28,.29,'#ed6022',gold);
          rod(-.5,.4,1.8,1.6,.4,4.5,yellow,.62);
          rod(-.35,.4,2.3,1.58,.4,4.76,gold,.16);
          rod(1.6,.4,4.55,3.4,.4,.74,yellow,.47);
          rod(.3,.44,2.1,2,.44,3.8,steel,.16);
          rod(1.74,.48,4.65,3.27,.48,1.74,pale,.13);
          box(2.85,-.58,.1,1.27,1.97,.8,steel,black);
          for(let j=0;j<4;j++)box(4,-.5+j*.5,.06,.38,.18,.22,concrete);
        }else if(kind==='mixer'){
          // Drum and hopper on a parked short-wheelbase concrete truck.
          const front=at(1,0)[0]>at(0,0)[0]?1:-1;
          function wheels(side){
            for(const u of [-3.12,-1.6,2.78]){
              const [a,b]=at(u,1.13*side,.61);
              for(const [size,colour] of [[.61,black],[.38,steel],[.21,pale]]){
                c.fillStyle=colour;c.beginPath();c.arc(a,b,k*size,0,Math.PI*2);c.fill();
              }
            }
          }
          function cab(){
            box(1.8,-1.23,1.1,2.1,2.46,1.95,clay,pale);
            box(2.1,-1.24,1.98,1.84,2.48,.89,blue,steel);
            if(!noseNear)return;
            box(3.94,-.8,1.2,.08,1.6,.46,black);
            for(const v of [-1.04,.82])box(3.94,v,1.32,.12,.22,.24,pale);
          }
          wheels(-front);
          box(-4,-1.23,.6,8,2.46,.52,steel);
          wheels(front);
          if(!noseNear)cab();
          box(-3.85,-1,1.23,.78,2,.85,steel,pale);
          for(let i=0;i<9;i++){
            const j=noseNear?i:8-i;
            const x=-3.34+j*.55,z=2.5-j*.045,d=Math.min(2.48,1+j*.43,1.2+(8-j)*.5);
            const [u,v]=at(x,0,z);
            c.fillStyle=j===3||j===6?clay:pale;
            c.beginPath();c.ellipse(u,v,k*d*.42,k*d*.5,0,0,Math.PI*2);c.fill();
            line(c,[u-.18*k,v+.3*k],[u+.18*k,v+.3*k],shade,k*.1);
          }
          rod(-3.92,0,1.1,-3.92,0,3.5,steel,.19);
          rod(-4.21,0,3.48,-3.05,0,3.44,concrete,.44);
          if(noseNear)cab();
        }else if(kind==='brick'){
          for(let i=0;i<3;i++){
            const u=l+i*1.64;
            box(u,f,0,1.43,d,.22,steel,sand);
            const n=i===1?4:6;
            for(let v=0;v<n;v++)box(u+.05,f+.07,.26+v*.24,1.31,d-.14,.2,clay,sand);
            for(const z of [.35,1.06])rod(u+z,f,.24,u+z,f,1.67,steel,.07);
          }
        }else if(kind==='pipes'||kind==='rods'){
          const pipe=kind==='pipes',n=pipe?3:7,size=pipe?.79:.24;
          const end=noseNear?-l:l;
          for(let v=0;v<3;v++)for(let i=0;i<n-v;i++){
            const y=(i-(n-v-1)*.5)*size,z=.12+(v+.5)*size;
            rod(l,y,z,-l,y,z,pipe?concrete:clay,size*.94);
            rod(l,y,z+size*.35,-l,y,z+size*.35,pipe?pale:steel,size*.18);
          }
          if(pipe)for(let v=0;v<3;v++)for(let i=0;i<n-v;i++){
            const [a,b]=at(end,(i-(n-v-1)*.5)*size,.12+(v+.5)*size);
            for(const [radius,colour] of [[.39,pale],[.25,black]]){
              c.fillStyle=colour;c.beginPath();c.ellipse(a,b,k*radius*.72,k*radius,0,0,Math.PI*2);c.fill();
            }
          }
          if(!pipe)for(const x of [-2.4,2.4])rod(x,-.84,.83,x,.84,.83,steel,.15);
        }else if(kind==='stone'||kind==='sand'){
          const soil=kind==='sand',peak=at(soil?.64:-.31,-.28,soil?2.13:1.82);
          let a=at(.46*w,0,.08);
          for(let j=1;j<=12;j++){
            const angle=-j*Math.PI/6,radius=.46-j%3*.03;
            const b=at(w*radius*Math.cos(angle),d*radius*Math.sin(angle),.08);
            if((b[0]-a[0])*(peak[1]-a[1])<(peak[0]-a[0])*(b[1]-a[1])){
              face(c,soil?sand:concrete,a,b,peak);
              if(j%3)face(c,j%3===1?'#3522142e':'#f4e2bd2e',a,b,peak);
              line(c,a,b,shade,k*.14);
            }
            a=b;
          }
          for(let j=0;j<17;j++){
            const angle=j*2.4,u=w*.44*Math.cos(angle),v=d*.45*Math.sin(angle);
            rod(u,v,.1,u+.17+j%3*.09,v,.1,j%3?soil?sand:concrete:shade,.18);
          }
        }else if(kind==='power'){
          box(l,f,0,w,d,.35,steel);box(l+.12,f+.12,.35,w-.24,d-.24,1.42,folds,concrete);
          box(l+.36,f+.06,.64,1.5,.08,.87,black);
          for(let j=0;j<5;j++)rod(l+.44,f,.72+j*.16,l+1.76,f,.72+j*.16,steel,.08);
          rod(l+.7,0,1.75,l+.7,0,2.24,black,.21);
          rod(1,0,1.65,1,0,5.25,steel,.16);
          box(.28,-.21,5.21,1.48,.44,.78,steel);
          for(const u of [.41,1.1])box(u,-.25,5.33,.53,.52,.45,night?'#ffeca6':pale);
          if(night){
            const [u,v]=at(1,0,5.62);
            c.fillStyle='#ffdf7f24';c.beginPath();c.arc(u,v,k*1.55,0,Math.PI*2);c.fill();
          }
        }else{
          box(-1.47,-1.47,0,2.94,2.94,.32,concrete,pale);
          const [u,v]=at(0,0),height=v-at(0,0,2.7)[1];
          c.fillStyle=blue;c.fillRect(u-k*1.19,v-height,2.38*k,height-.35*k);
          for(let i=0;i<5;i++){
            c.beginPath();c.ellipse(u,v-height+i*k*.47,k*1.2,k*.18,0,0,Math.PI*2);
            c.fillStyle=i?shade:steel;c.fill();
          }
          box(-.5,-.5,2.7,1,1,.19,black,steel);
        }
      });
    }
  }
}
