import {segment,exterior,nearby,facadeHeight,stationClearance} from './baner-world.js';
import {bizBayFacade} from './baner-bizbay.js';
import {rajyogFacade} from './baner-rajyog.js';
import {megaplexFacade} from './baner-megaplex.js';
import {iconFacade} from './baner-icon.js';
import {tiffinsFacade} from './baner-tiffins.js';
import {indoreFacade} from './baner-indore.js';
import {ranadeFacade} from './baner-ranade.js';
import {tiaraFacade} from './baner-tiara.js';
import {emirusFacade} from './baner-emirus.js';
import {crosswindFacade} from './baner-crosswind.js';
import {commerciaFacade} from './baner-commercia.js';
import {krushnaiFacade} from './baner-krushnai.js';
import {imperiaFacade} from './baner-imperia.js';
import {empireFacade} from './baner-empire.js';
import {sumatiFacade} from './baner-sumati.js';
import {gatewayFacade} from './baner-gateway.js';
import {shrineFacade,shrineRoof} from './baner-shrines.js';
import {hasIllustration} from './baner-frontages.js';
import {paintHomes} from './baner-neighbour-homes.js';
import {paintShops,neighbourShopAt} from './baner-neighbour-shops.js';
import {paintHighStreet,highStreetShopAt,paintHighStreetDeck} from './baner-neighbour-highstreet.js';
import {paintNeighbourRoof} from './baner-neighbour-roofs.js';
import {paintLandmark} from './baner-neighbour-landmarks.js';
import {paintWorksWall} from './baner-neighbour-works.js';
import {paintDepotWall} from './baner-neighbour-depot.js';
import {paintVeerbhadraWall} from './baner-neighbour-veerbhadra.js';
import {hillFacade,hillRoof} from './baner-hill.js';
import {sites,paintSite} from './baner-sites.js';
import {windowLights} from './baner-window-light.js';
import {coreFront,paintCoreFront} from './baner-core-fronts.js';

// Distances pick the closest outline, including POIs slightly outside the wall.
const shops=/^(restaurant|cafe|fast_food|bakery|chemist|pharmacy|pastry|bank|clothes|electronics|furniture|general|supermarket|ice_cream|optician|florist|bar|pub|convenience|beauty|bookshop|fitness_centre|jewelry|jewellery|shoes|mobile_phone|hairdresser|greengrocer|confectionery|laundry|bicycle|sports|hardware|butcher|department_store|tailor|books|stationery|variety_store|deli|dry_cleaning|paint|copyshop|alcohol|tyres|car_repair)$/;
export function assignShopfronts(map,grid){
  for(const b of map.buildings){b.shops=[];delete b.shopRows;}
  const walls=new Map();
  for(const place of map.places){
    if(!shops.test(place.kind)||!place.name)continue;
    const {x,y}=place;
    const blocks=grid?nearby(grid,{left:x-13,top:y-13,right:x+13,bottom:y+13},'buildings').buildings:map.buildings;
    let best=13,store,edge,u;
    for(const b of blocks){
      if(b.id===359770248||Math.abs(x-b.x)>140||Math.abs(y-b.y)>140||b.height<3||
        /^(train_station|hospital|stadium|house|temple|roof|hut|shed|construction)$/.test(b.kind)||b.use==='place_of_worship')continue;
      if(!walls.has(b))walls.set(b,exterior(b.poly));
      const poly=walls.get(b);
      for(let i=0;i<poly.length;i++){
        const a=poly[i],z=poly[(i+1)%poly.length];
        const [px,py,d]=segment(x,y,a,z);
        if(d>=best)continue;
        best=d;store=b;edge=i;u=Math.hypot(px-a[0],py-a[1]);
      }
    }
    if(!store||store.shops.some(p=>p.name===place.name))continue;
    store.shops.push(place);
    store.shopRows??={};
    (store.shopRows[edge]??=[]).push({place,u});
  }
  for(const b of walls.keys()){
    b.shops.sort((a,b)=>a.x-a.y-b.x+b.y);
    if(b.shopRows)for(const row of Object.values(b.shopRows))row.sort((a,b)=>a.u-b.u);
  }
}

// Metre footprints are projected by the camera. Paint each vertical face flat,
// then shear it into the footprint without filtering the individual pixels.
let sheet;
function seeded(id){
  let n=id|0;
  return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
}
function mix(from,to,t){
  const a=parseInt(from.slice(1),16),b=parseInt(to.slice(1),16);
  const ch=shift=>Math.round(((a>>shift)&255)*(1-t)+((b>>shift)&255)*t);
  return 'rgb('+ch(16)+','+ch(8)+','+ch(0)+')';
}
function rect(g,x,y,w,h,col){
  if(w<=0||h<=0)return;
  g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function band(g,x,y,w,h,top,base){
  const wash=g.createLinearGradient(0,y,0,y+h);
  wash.addColorStop(0,top);wash.addColorStop(1,base);rect(g,x,y,w,h,wash);
}
function line(g,a,b,col,width=1){
  g.strokeStyle=col;g.lineWidth=width;g.beginPath();
  g.moveTo(Math.round(a[0])+.5,Math.round(a[1])+.5);
  g.lineTo(Math.round(b[0])+.5,Math.round(b[1])+.5);g.stroke();
}
function path(g,points){
  g.beginPath();
  for(const [x,y] of points)g.lineTo(Math.round(x),Math.round(y));
  g.closePath();
}
function slab(g,points,color){
  path(g,points);g.fillStyle=color;g.fill();
}
function inscription(g,word,x,y,w,size,ink){
  if(!word||w<17)return;
  g.font='bold '+size+'px "Nirmala UI","Segoe UI",sans-serif';
  g.textBaseline='middle';g.textAlign='center';
  g.fillStyle=ink;g.fillText(word,Math.round(x),Math.round(y),w);
}
const stone=[
  ['#ebd6b5','#ae9991','#a66445'],['#ddcbb8','#978b88','#546764'],
  ['#eedcc2','#b2a297','#8f725a'],['#dbc7a9','#968980','#af6937'],
  ['#ebd8c7','#a49392','#71637b'],['#d7d3c7','#938e8e','#937159'],
  ['#e5bd93','#a08177','#865448'],['#e8d0a6','#a99a8b','#788489']
];
function materials(b,shadow,night){
  const [sun,shade,accent]=stone[Math.abs(b.id)%stone.length];
  const paint=(a,b)=>mix(shadow?b:a,'#253144',night*.83);
  return {
    night,shadow,plaster:paint(sun,shade),accent:paint(accent,'#615860'),
    glint:paint('#fff3cf','#dbcec0'),pale:paint('#e8e2ce','#9d9da2'),
    sill:paint('#a99580','#716966'),wall:paint('#827161','#544e55'),
    ink:paint('#423d3a','#272e38'),glass:paint('#59767e','#365264'),
    sky:paint('#91b0b6','#638394'),iron:paint('#776f64','#515057'),
    leaf:paint('#69934b','#436444'),lime:paint('#9fad59','#72874e'),
    shade:paint('#264e39','#213c32'),pot:paint('#c6734b','#874531'),
    glow:mix('#fff2c9','#ffd287',night)
  };
}
function planter(g,x,y,m,rng){
  rect(g,x-2,y-3,5,3,m.pot);rect(g,x-3,y-4,7,1,m.sill);
  for(let k=0;k<11;k++){
    const dy=Math.floor(rng()*6),dx=Math.floor(rng()*9)-4;
    rect(g,x+dx,y-5-dy,2,2,dy>3&&dx<1?m.lime:dy<3?m.shade:m.leaf);
  }
  if(rng()<.35)rect(g,x-1,y-10,2,2,m.pot);
}
function cooler(g,x,y,m){
  rect(g,x+1,y+2,9,6,'#20182761');rect(g,x,y,9,6,m.sill);
  rect(g,x,y,9,5,m.pale);rect(g,x,y,9,1,m.glint);
  rect(g,x+1,y+1,4,3,m.iron);rect(g,x+2,y+2,2,1,m.ink);
  rect(g,x+6,y+1,2,1,m.sill);
}
function windowBay(g,x,y,w,h,m,rng){
  const lit=rng()<.32&&m.night>0;
  rect(g,x-1,y-1,w+2,h+3,m.sill);rect(g,x,y,w,h,m.ink);
  band(g,x+1,y+1,w-2,h-2,lit?m.glow:m.sky,lit?'#b1653f':m.glass);
  if(rng()<.66){
    rect(g,x+1,y+1,w-2,2+rng()*(h-5),lit?'#eab877ad':'#ddd7c25e');
    rect(g,x+w-4,y+1,3,h-2,lit?'#f6d18688':'#f5e3bf38');
  }
  rect(g,x+w/2,y,1,h,m.ink);rect(g,x,y,w,2,'#21182345');
  rect(g,x-1,y+h,w+2,1,m.glint);rect(g,x,y+h+2,w+2,1,'#201e2b42');
  if(rng()<.64&&lit){
    rect(g,x+2,y+h-4,3,3,'#432d3580');
    rect(g,x+2,y+1,w-4,1,'#fff5c5');
  }
  if(!lit)m.window?.(x+2,y+3,Math.min(8,w/2-2),Math.min(5,h-5),true);
}
function apartment(g,w,h,m,b,rng){
  const n=Math.max(1,Math.round(h/22)),floor=h/n;
  const bays=Math.max(1,Math.round((w-6)/(19+b.id%10))),step=(w-6)/bays;
  const pattern=b.id%5;
  rect(g,0,0,w,h,m.plaster);
  for(let j=0;j<bays;j++){
    const left=Math.round(j*step)+3,right=Math.round((j+1)*step)+3,bw=right-left;
    const balcony=(pattern!==4||b.landmark==='orchid')&&(j+pattern)%3!==2&&bw>14;
    if((j+pattern)%4===2)rect(g,left-2,0,bw+3,h,m.accent);
    if(j%4===1&&bays>3&&b.id%3===2){
      rect(g,left+2,0,bw-5,h,m.wall);
      for(let y=3;y<h;y+=4)rect(g,left+1,y,bw-3,2,m.sill);
      rect(g,right-3,0,3,h,m.pale);
      continue;
    }
    if(!balcony){
      rect(g,left,0,1,h,m.sill);rect(g,left+1,0,1,h,m.glint);
    }
    for(let i=0;i<n;i++){
      const top=Math.round(i*floor),y=Math.round((i+1)*floor);
      if(balcony){
        rect(g,left-1,top+1,bw+2,floor-1,m.iron);
        rect(g,left,top+2,bw-1,floor-2,m.sill);
        band(g,left,top+1,bw-1,floor-1,'#131d32bb','#312b3940');
        windowBay(g,left+2,top+4,bw-6,floor-6,m,rng);
        rect(g,left-2,top,bw+4,2,m.pale);rect(g,left-1,top+2,bw+3,1,m.wall);
        rect(g,left-2,y-3,bw+4,3,m.pale);rect(g,left-2,y-3,bw+4,1,m.glint);
        if(rng()<.48)planter(g,rng()<.5?left+3:right-5,y-3,m,rng);
        if(pattern===0)rect(g,left-2,y-8,bw+4,5,'#387d868f');
        for(let t=left-1;t<right+2;t+=pattern===0?7:4)rect(g,t,y-8,1,6,m.ink);
        rect(g,left-1,y-8,bw+3,1,m.ink);
        if(rng()<.15){
          rect(g,left+4,y-8,6,5,m.accent);rect(g,left+4,y-7,6,1,m.pale);
        }
      }else{
        const ww=Math.max(6,Math.min(14,bw-6)),x=left+(bw-ww)/2;
        windowBay(g,x,top+4,ww,Math.max(7,Math.round(floor*.47)),m,rng);
        rect(g,x-1,top+2,ww+3,2,m.pale);
        if(rng()<.43)cooler(g,right-9,y-7,m);
      }
    }
    if((j+pattern)%3===1){
      rect(g,left-3,1,2,h-1,m.wall);rect(g,left-4,1,1,h-1,m.pale);
      for(let k=3;k<h;k+=11)rect(g,left-4,k,3,1,m.iron);
    }
  }
  rect(g,0,h-3,w,3,m.wall);
  // Recessed stilt floor or shaded entrance.
  const entry=Math.min(w-6,Math.max(12,Math.round(w*.25))),x=Math.floor((w-entry)/2);
  rect(g,x-2,h-18,entry+4,18,m.sill);rect(g,x,h-16,entry,15,m.ink);
  rect(g,x+2,h-15,entry-4,13,m.glass);rect(g,w/2,h-15,1,13,m.iron);
  rect(g,x-3,h-19,entry+6,2,m.pale);rect(g,x-3,h-17,entry+6,2,m.accent);
  if(m.night)rect(g,x+2,h-15,entry-4,1,m.glow);
  if(b.name&&w>41)inscription(g,b.name.toUpperCase(),w/2,h-21,w*.64,6,m.ink);
  rect(g,x-2,h-2,entry+4,1,m.pale);rect(g,x-4,h-1,entry+8,1,m.sill);
}

// The reflection is one continuous skyline, interrupted by mullions and
// different interior lights behind the glass.
function curtain(g,x,y,w,h,m,rng,tone='blue',ribbon=false){
  if(w<5||h<6)return;
  const aqua=tone==='aqua',copper=tone==='copper';
  const top=m.shadow?(aqua?'#538c8f':'#447599'):(copper?'#c6a678':aqua?'#7eacaf':'#75a9c7');
  const bottom=copper?'#604541':aqua?'#274954':'#273e52';
  band(g,x,y,w,h,mix(top,'#192e4a',m.night*.86),mix(bottom,'#131e32',m.night));
  const cols=Math.max(1,Math.round(w/9)),rows=Math.max(1,Math.round(h/19));
  const dx=w/cols,dy=h/rows;
  const horizon=y+h*.61;
  const cloud=seeded(rng()*4294967296);
  if(!m.night){
    // Broken highlights from the last warm strip of sky above the skyline.
    for(let r=0;r<7;r++){
      const center=x+cloud()*w,v=y+Math.round(cloud()*h*.47);
      for(let j=0;j<6;j++){
        const u=Math.max(x,center-cloud()*w*.18);
        rect(g,u,v+cloud()*5,Math.min(x+w-u,w*(.1+cloud()*.12)),1+cloud()*3,'#ffebb721');
      }
    }
    band(g,x,horizon-h*.16,w,h*.29,'#ffa95c00','#ef996648');
  }
  for(let u=x;u<x+w;u+=4){
    const a=Math.round(Math.sin((u-x)/w*5)*h*.05);
    rect(g,u,horizon-8+a,Math.min(4,x+w-u),10,'#f5be8120');
  }
  for(let u=x;u<x+w;){
    const span=Math.min(x+w-u,5+Math.round(rng()*22));
    const v=Math.round(horizon+rng()*h*.43-h*.12);
    rect(g,u,v,span,y+h-v,'#0d293d55');
    if(span>9)rect(g,u+2,v-3,5,3,'#0d263d55');
    for(let f=v+4;f<y+h-1;f+=5){
      if(f<y||rng()>.63)continue;
      rect(g,u+1,f,span-2,1,m.night?'#fbba754a':'#9cbfd22f');
    }
    u+=span;
  }
  for(let i=0;i<cols;i++){
    const sx=x+Math.round(i*dx),width=x+Math.round((i+1)*dx)-sx;
    rect(g,sx,y,width,h,i%3===0?'#0012300c':'#c9f5ff09');
    for(let j=0;j<rows;j++){
      const sy=y+Math.round(j*dy),height=y+Math.round((j+1)*dy)-sy;
      const light=rng();
      if(light<.35&&m.night){
        const warm=light<.25;
        rect(g,sx+1,sy+1,width-1,height-2,warm?'#ce895892':'#8cbce56b');
        rect(g,sx+1,sy+2,width-2,2,warm?'#ffe1ab':'#b8eff1');
        rect(g,sx+2,sy+height-5,width-4,3,'#382d3c77');
        if(sy>17&&sy+height<y+h-4)m.window?.(sx+2,sy+6,width-3,height-9);
      }else if(light>.6){
        rect(g,sx+1,sy+1,width-1,height-1,light>.87?'#cae6ef1d':'#08243b20');
      }
      if(rng()>.62){
        const shade=Math.round(height*(.12+.64*rng()));
        rect(g,sx+1,sy+1,width-2,shade,m.night?'#eacca639':'#cbe1dc42');
        rect(g,sx+1,sy+shade,width-2,1,'#eaf8ff40');
      }
    }
    rect(g,sx,y,1,h,'#152b4094');
    if(i%5===0)rect(g,sx+1,y,1,h,'#d9f7fb41');
  }
  for(let j=0;j<rows;j++){
    const v=y+Math.round(j*dy);
    rect(g,x,v,w,1,'#142839a6');rect(g,x,v+1,w,1,'#dbfafc28');
    if(ribbon){
      rect(g,x,v,w,4,m.iron);rect(g,x,v,w,3,m.pale);
      rect(g,x,v+4,w,2,'#1417233e');rect(g,x,v,w,1,m.glint);
    }
  }
  rect(g,x,y,w,2,'#11132355');rect(g,x,y,2,h,'#11132333');
}
function foyer(g,x,y,w,h,m,rng){
  rect(g,x,y,w,h,m.ink);
  const cols=Math.max(2,Math.round(w/15)),unit=w/cols;
  for(let j=0;j<cols;j++){
    const sx=x+Math.round(j*unit);
    rect(g,sx+1,y+2,unit-2,h-3,m.glass);
    rect(g,sx+1,y+4,unit-3,h-8,m.night?'#d58e55aa':'#11232e8c');
    rect(g,sx+1,y+2,unit-2,1,m.night?m.glow:m.sky);
    if(j%3===0)rect(g,sx,y,3,h,m.sill);
    if(j%2===0)planter(g,sx+5,y+h-1,m,rng);
  }
  const cx=x+w*.5;
  rect(g,cx-10,y+h-15,20,14,m.iron);
  rect(g,cx-9,y+h-14,8,13,m.glass);rect(g,cx+1,y+h-14,8,13,m.glass);
  rect(g,cx-3,y+h-8,1,4,m.glint);rect(g,cx+2,y+h-8,1,4,m.glint);
  rect(g,cx-14,y+h-2,28,1,m.glint);rect(g,cx-16,y+h-1,32,1,m.sill);
  rect(g,x-2,y-3,w+4,3,m.pale);rect(g,x-2,y-4,w+4,1,m.glint);
  rect(g,x,y,w,3,'#1e1b2e59');
}
// A continuous reflection across the glass, with each pane catching slightly
// different amounts of sky. Keep the silhouette fixed as light changes.
function skyMirror(g,x,y,w,h,m,rng,dark=false){
  const sky=g.createLinearGradient(x,y,x+w*.18,y+h);
  const n=m.night;
  sky.addColorStop(0,mix(dark?'#45647b':'#24699b','#0f2237',n));
  sky.addColorStop(.47,mix(dark?'#57829b':'#619bc1','#1f3a60',n));
  sky.addColorStop(.82,mix(dark?'#9cabb3':'#9cbac3','#57435a',n));
  sky.addColorStop(1,mix('#49738c','#293552',n));
  rect(g,x,y,w,h,sky);
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  for(let i=0;i<9;i++){
    const a=x+w*rng(),v=y+h*(.2+.62*rng());
    for(let j=0;j<8;j++)rect(g,a-rng()*22,v+rng()*5,6+rng()*18,1+rng()*2,n?'#eacda405':'#ffe9c90e');
  }
  for(let a=x-1;a<x+w;){
    const bw=6+Math.floor(rng()*16);
    const top=y+Math.round(h*(.61+.24*rng()));
    rect(g,a,top,bw,y+h-top,'#102838a5');
    rect(g,a+2,top-4,bw-5,4,'#0c283f94');
    rect(g,a+bw*.72,top,bw*.28,y+h-top,'#1020385c');
    for(let j=top+3;j<y+h;j+=5){
      rect(g,a+2,j,bw-4,1,'#101d324f');
      if(rng()>.68)rect(g,a+2,j,2,1,n?'#ffb77188':'#c7d6da42');
    }
    a+=bw;
  }
  const cols=Math.max(2,Math.round(w/10)),rows=Math.max(1,Math.round(h/11));
  for(let i=0;i<cols;i++){
    const u=x+Math.round(i*w/cols),dx=Math.round((i+1)*w/cols)+x-u;
    const side=rng()<.5;
    rect(g,u,y,dx,h,side?'#ffffff08':'#0e243e0b');
    for(let j=0;j<rows;j++){
      const v=y+Math.round(j*h/rows),dy=Math.ceil(h/rows);
      if(rng()<.3){
        rect(g,u,v,dx,dy,n?'#ffb77a43':'#d5f6ff09');
        if(n)rect(g,u+1,v+2,dx-2,1,'#ffda95bd');
        if(v>y+4&&v+dy<y+h-3)m.window?.(u+1,v+1,dx-2,dy-2);
      }
      rect(g,u,v,dx,1,'#10283c47');
    }
    rect(g,u,y,1,h,'#152e4154');
  }
  rect(g,x,y,w,4,'#15263c30');rect(g,x,y,2,h,'#1a30423b');
  g.restore();
}
function limestone(g,w,h,m,rng){
  band(g,0,0,w,h,m.glint,m.pale);
  for(let u=0;u<w;u+=10){
    rect(g,u,0,1,h,'#513d3a21');
    for(let v=3;v<h;v+=11){
      rect(g,u+1,v,9,10,rng()>.55?'#856e5610':'#f5ddbc10');
    }
  }
  for(let v=3;v<h;v+=11)rect(g,0,v,w,1,'#4b3d3524');
}
function portal(g,w,h,m,rng){
  const frame=Math.round(w*.14),opening=w-2*frame,crown=32,deck=h-56;
  limestone(g,w,h,m,rng);
  band(g,frame,4,opening,crown,m.wall,m.ink);
  // Pierced lintel, deep vents and the shadow of the projecting lid.
  for(let x=frame+5;x<w-frame;x+=16){
    rect(g,x,4,5,11,m.sill);rect(g,x,4,3,11,m.pale);
  }
  rect(g,frame,12,opening,3,m.sill);
  for(let x=frame;x<w-frame;x+=2){
    rect(g,x,15,1,15,m.pale);
    if((x-frame)%8===0)rect(g,x,15,1,15,m.glint);
  }
  rect(g,frame,30,opening,2,m.glint);
  skyMirror(g,frame,crown,opening,deck-crown,m,rng);
  rect(g,frame-2,crown,2,deck-crown,m.glint);rect(g,w-frame,crown,2,deck-crown,m.sill);
  const ink=m.night?m.glow:'#253a50';
  rect(g,0,deck-21,frame+12,15,m.pale);
  inscription(g,'AMAR',(frame+11)/2,deck-17,frame+8,6,ink);
  inscription(g,'PARADIGM',(frame+11)/2,deck-10,frame+8,6,ink);
  rect(g,frame,deck,opening,h-deck,m.wall);
  for(let i=0;i<2;i++){
    const v=deck+3+i*16;
    band(g,frame,v,opening,13,m.ink,m.night?'#866151':'#314b51');
    for(let k=frame+2;k<w-frame;k+=9){
      rect(g,k,v,1,13,m.iron);
      if(m.night)rect(g,k+1,v+3,4,1,'#ffc98570');
    }
    rect(g,frame,v+13,opening,3,m.pale);
  }
  for(let i=1;i<4;i++)rect(g,frame+i*opening/4,deck,4,36,m.sill);
  band(g,frame,deck,opening,21,'#090e17c9','#10152400');
  foyer(g,frame,deck+37,opening,h-deck-37,m,rng);
  rect(g,1,h-41,frame+21,12,m.pale);
  inscription(g,'syngenta',(frame+22)/2,h-36,frame+19,9,ink);
  inscription(g,'सिंजेंटा',w-frame/2,h-34,frame-2,7,ink);
}

// North elevation facing the service drive. The lobby is recessed between
// the glazed stairwell and the ventilation tower, under the covered walk.
function paradigmRear(g,w,h,m){
  const X=x=>Math.round(w*x/290),Y=y=>Math.round(h*y/280);
  const r=(x,y,a,d,color)=>{
    const u=X(x),v=Y(y),width=X(x+a)-u,height=Y(y+d)-v;
    if(width>0&&height>0)rect(g,u,v,width,height,color);
  };
  const n=m.night,metal=mix('#afb2ac','#505f6c',n),shell=mix('#eee6d5','#617081',n);
  const deep='#1e3240',brass='#c59554',lamp=n?'#ffe7a7':'#f1e2bd';
  r(0,0,290,280,metal);r(0,0,290,3,shell);r(0,4,290,3,deep);
  for(const [x,a] of [[0,8],[49,8],[238,8],[283,7]]){
    r(x,7,a,273,shell);r(x+a-2,7,2,273,metal);
    for(let k=18;k<279;k+=13)r(x,k,a,1,'#29344645');
  }
  r(8,7,41,269,deep);r(57,7,181,269,deep);r(246,7,37,269,deep);
  for(let row=0;row<7;row++){
    const y=8+row*31;
    // A lit landing and two offset flights behind the stairwell glazing.
    r(10,y,37,29,n?'#725341':'#638596');
    r(11,y+2,35,1.5,lamp);r(13,y+5,5,19,'#364859');
    r(20,y+4,15,9,n?'#be7949':'#9aafb3');
    for(let i=0;i<12;i++){
      const u=13+2.31*i,v=y+(row%2?24-i:i+13);
      r(u,v,3,3,metal);r(u,v-6,3,1,'#303e45');if(i%3===0)r(u,v-6,1,7,deep);
    }
    r(9,y+26,38,2,m.pale);
    for(const x of [19,30,41])r(x,y,1,29,deep);
    // Adjacent offices share spandrels, with uneven blind heights,
    // screens and shadows in individual bays.
    for(let j=0;j<10;j++){
      const x=58+18*j,t=(j*7+row*13+j*row)%29;
      const pane=n&&t%4===1?'#c68e60':mix(t%3?'#669ab6':'#87b3c2','#2b495f',n);
      r(x,y,17,27,pane);r(x,y,17,3,'#172d4b52');
      r(x,y+18,17,9,'#142e4699');r(x+1,y+2,1,22,'#b0e3ea62');
      r(x+4,y+3,7+t%6,1,lamp);
      if(t%5<2){
        for(let i=0;i<3+t%7;i++){
          r(x+1,y+3+2*i,15,1.55,metal);r(x+1,y+4.5+2*i,15,.5,deep);
        }
      }else{
        r(x+2,y+20,13,1,deep);r(x+6,y+15,8,5,deep);
        r(x+7,y+16,6,3,t%3===1?'#80a6af':'#395265');r(x+3,y+21,1,5,metal);
        m.window?.(X(x+3),Y(y+3),X(12),Y(10));
      }
      if(j%3===0)r(x,y,1,28,shell);
    }
    r(57,y+27,181,2,metal);r(57,y+29,181,1,shell);
    r(248,y,33,29,metal);r(250,y+3,29,21,deep);
    for(let j=0;j<6;j++){
      r(251,y+4+j*3,27,1.8,m.iron);r(251,y+4+j*3,27,.8,m.pale);
    }
    r(263,y+3,1,21,metal);
  }
  // Downpipes have their own shadows and brackets at each slab.
  for(const x of [4,241,285]){
    r(x,5,3,267,'#39414a');r(x,5,1.5,267,metal);
    for(let y=15;y<263;y+=31)r(x-1,y,5,2,m.iron);
  }
  r(8,225,275,8,shell);r(8,233,275,3,'#4e4a45');
  r(9,236,273,44,deep);
  for(const x of [11,32,58,79,100,192,213,247,263]){
    r(x,238,16,38,n?'#82634e':'#4a6971');r(x+1,240,14,2,lamp);
    r(x+2,245,2,27,'#d7e9d92f');r(x,262,16,14,'#212f3a6f');
    r(x,254,16,1,m.pale);r(x,275,16,2,m.iron);
  }
  r(118,234,73,46,'#6d4c39');
  for(let i=0;i<22;i++)r(119+i*3.25,235,1.37,45,'#aa8254');
  r(126,245,57,35,deep);
  for(const x of [128,141,155,169]){
    r(x,246,12,32,n?'#df9950':'#ae8050');r(x,247,12,3,lamp);
    r(x,252,12,25,n?'#91593a':'#546867');r(x+2,252,1,24,'#fff2c85c');
    r(x,265,12,1.5,lamp);r(x,271,12,5,'#352c3270');
  }
  for(const x of [150,157])r(x,264,1.7,8,brass);
  r(118,232,73,12,'#223632');r(118,231,73,1.3,brass);
  inscription(g,'AMAR PARADIGM',X(154),Y(238),X(68),Y(8),lamp);
  inscription(g,'प्रवेश',X(154),Y(256),X(34),Y(6.7),lamp);
  r(54,243,54,12,deep);r(54,243,54,1,brass);
  inscription(g,'RECEPTION',X(81),Y(249),X(49),Y(6.9),lamp);
  r(6,278,278,2,m.iron);
}

// The two wings turn into a concave bay over the west lobby. The cladding
// and tenant names wrap the two piers, with uninterrupted glass in between.
// The service side looks into the residential lane. The parapets, broken
// balcony lines and tree canopy are reflected through the last few rows
// of curtain wall. Break at each mullion instead of smearing an image.
function paradigmReflection(g,x,span,deck,u,edge,night){
  const tall=edge>=8,fold=u<.29?u*.73:.21-(u-.29)*.18;
  const top=deck-(tall?44:23)-Math.round(fold*(tall?120:75));
  const left=Math.round(x),width=Math.max(1,span-1);
  rect(g,left,top,width,deck-top,night?'#09131e69':'#22416872');
  for(let z=top+3;z<deck-2;z+=9){
    rect(g,left,z,width,1,'#c1d9d960');
    rect(g,left,z+1,width,1,'#172e4b86');
    rect(g,left+1,z+3,Math.max(1,width-3),Math.min(4,deck-z-3),'#10263e55');
    if(night&&(edge*3+z)%8<2)rect(g,left+1,z+3,width-2,2,'#f0c28860');
  }
  for(let n=0;n<width;n+=2){
    const a=u*23+n*.046+edge;
    const h=7+Math.round(18*Math.abs(Math.sin(a))**.54+3*Math.cos(4*a));
    rect(g,left+n,deck-h,Math.min(2,width-n),h,night?'#0a1b29a8':'#123c50a2');
    rect(g,left+n,deck-h,2,3,'#8fb0a44f');
  }
}

// Seen through the lobby glass. Leave the joins and reflected sky for the
// outside layer so the doors, turnstiles and desk sit at different depths.
function glazedLobby(g,x,y,width,height,m,doors){
  const r=(u,v,a,b,ink)=>rect(g,x+width*u,y+height*v,width*a,height*b,ink);
  const dark='#192632',wood=m.night?'#b57c46':'#8f6544',light=m.night?'#fff2ad':'#dfcfad';
  r(0,0,1,1,dark);
  r(.02,.06,.96,.69,m.night?'#9e663d':'#605444');
  r(.04,.18,.92,.56,m.night?'#734b33':'#383b37');
  for(let i=0;i<7;i++)r(.1+i*.13,.21,.024,.49,wood);
  r(.04,.73,.92,.23,m.night?'#937755':'#4b514c');
  for(const u of [.12,.39,.67])r(u,.12,.19,.034,light);
  if(doors){
    for(const u of [.16,.74]){
      r(u,.54,.1,.28,dark);r(u,.53,.08,.19,m.iron);
      r(u,.51,.09,.04,'#79c5a3');r(u+.04,.43,.035,.08,dark);
    }
    r(.34,.25,.32,.53,'#19232c');
    for(const u of [.39,.5])r(u,.3,.095,.45,m.night?'#a66b43':'#655744');
    r(.22,.91,.56,.09,dark);
  }else{
    r(.2,.47,.56,.27,dark);r(.19,.45,.55,.24,wood);
    r(.18,.44,.59,.036,light);r(.46,.34,.15,.1,dark);
    r(.81,.49,.11,.29,'#a27854');
    for(let i=0;i<5;i++)r(.77+i*.033,.39-Math.sin(i*.73)*.19,.052,.17+i%2*.1,i%2?'#768b55':'#445c41');
  }
  r(0,0,1,1,m.night?'#2744592b':'#37607854');
}

function paradigmStreet(g,w,h,m,rng,front){
  const edge=m.edge??(front?0:17),lobby=edge===0,n=m.night;
  const east=edge>=1&&edge<=10;
  const white=mix('#eeede7','#626979',n),metal=mix('#9ba3a7','#374458',n);
  const blue=n?m.glow:'#142e5e',ink=n?m.glow:'#262b38';
  const panel=Math.max(5,Math.round(w/(lobby?24:Math.max(1,Math.round(w/9)))));
  band(g,0,0,w,h,white,mix('#c8c9c7','#454856',n));
  for(let x=panel;x<w;x+=panel)rect(g,x,0,1,h,'#343c522f');
  for(let y=9;y<h;y+=10)rect(g,0,y,w,1,'#303c5129');
  if(edge>=13&&edge<=16){
    const english=edge===13;
    if(edge===14||edge===15){
      skyMirror(g,0,38,w,h-87,m,rng,true);
      band(g,0,h-45,w,13,m.ink,n?'#c09661':'#576869');
      for(let x=2;x<w-3;x+=8)rect(g,x,h-44,5,1,n?'#ffed9a':'#a2b5bb');
      rect(g,0,h-30,w,3,'#4d4b49');
      rect(g,0,h-29,w,1,n?m.glow:'#c4aa7f');
      glazedLobby(g,0,h-26,w,26,m,edge===15);
      rect(g,0,h-13,w,1,'#acc8cc77');
      rect(g,0,h-2,w,2,metal);
      for(let x=2;x<w;x+=10)rect(g,x,h-26,1,26,metal);
      if(edge===15)for(const d of [-2,2])rect(g,w/2+d,h-13,1,7,m.glint);
    }else{
      const label=(name,local,y,size,color=ink)=>inscription(g,english?name:local,w*.54,y,w-10,size,color);
      label('FlytBase','फ्लायटबेस',14,8);
      rect(g,3,22,6,7,'#e6c030');rect(g,3,22,3,4,'#be4d37');
      label('ALTEN','अल्टेन',25,8);
      for(let i=0;i<4;i++)rect(g,3+i,69-i,1,7,'#e3793c');
      label('Mylab','मायलॅब',71,10);
      label('Discovery Solutions','डिस्कव्हरी सोल्युशन्स',78,4);
      inscription(g,'315',w*.27,98,w*.42,11,n?'#83cce7':'#22709f');
      inscription(g,english?'WORK':'वर्क',w*.7,95,w*.43,6,n?'#b6da93':'#418038');
      inscription(g,english?'AVENUE':'अव्हेन्यू',w*.7,101,w*.43,6,n?'#b6da93':'#418038');
      label('syngenta','सिंजेंटा',118,9,blue);
      label('syngenta','सिंजेंटा',h-27,8,blue);
    }
    return;
  }
  const left=lobby?Math.round(w*.154):edge===12?27:3;
  const right=lobby?Math.round(w*.154):edge===17?27:3;
  const opening=w-left-right,deck=h-(lobby?57:47);
  if(opening<=7)return;
  band(g,left,6,opening,12,'#737778',white);
  const bays=lobby?6:Math.max(2,Math.round(opening/23));
  for(let i=1;i<bays;i++){
    const x=left+opening*i/bays;
    rect(g,x-1,5,4,13,metal);rect(g,x-1,6,2,12,white);
  }
  rect(g,left,18,opening,22,'#232d37');
  for(let x=left+1;x<w-right;x+=3){
    rect(g,x,19,2,18,metal);rect(g,x,19,1,18,white);
  }
  rect(g,left,37,opening,2,white);
  const glass=g.createLinearGradient(0,40,0,deck);
  glass.addColorStop(0,mix('#4486b6','#0b213c',n));
  glass.addColorStop(.66,mix('#73afcf','#264462',n));
  glass.addColorStop(1,mix('#9cc3d2','#524a54',n));
  rect(g,left,40,opening,deck-40,glass);
  // The adjoining office block reflects diagonally up the east end of the glass.
  const cols=lobby?20:Math.max(3,Math.round(opening/8)),rows=12;
  for(let i=0;i<cols;i++){
    const x=Math.round(left+i*opening/cols),r=Math.round(left+(i+1)*opening/cols);
    if(east&&deck>128)paradigmReflection(g,x,r-x,deck,(i+.5)/cols,edge,n);
    if(lobby&&i>=12){
      const top=deck-13-(i-12)*3.5;
      rect(g,x,top,r-x,deck-top,'#0c2239c7');
      for(let j=0;j<3;j++)if(top+j*11<deck-4)rect(g,x,top+j*11,r-x-1,3,'#5893a887');
    }
    for(let j=0;j<rows;j++){
      const y=40+Math.round(j*(deck-40)/rows),height=Math.round((deck-40)/rows);
      rect(g,x,y,r-x,height,rng()>.46?'#f9fafa0b':'#18273809');
      rect(g,x,y,r-x,1,j%3===0?'#1534544d':'#193f612b');
      if(!east&&height>=6&&r-x>4){
        // Curtains are grouped by office, at different heights. Keep the
        // lower glass clear where the neighbouring tower is reflected.
        const pattern=(edge+Math.floor(i/3)*7+Math.floor(j/2)*13)%19;
        if(j%2===0&&j<10){
          if(pattern<5){
            for(let k=2;k<height-(pattern%3);k+=2)rect(g,x+1,y+k,r-x-1,1,'#d8f1e934');
          }else if(pattern<13)rect(g,x+2,y+2,r-x-3,1,n?'#ffcf854d':'#e7f8f53b');
        }else if(j%2===1&&pattern>8&&j<9){
          rect(g,x+1,y+height-3,r-x-1,3,'#233d572a');
          rect(g,x+2,y+height-5,r-x-4,3,'#1c3b5024');
        }
      }
      if(east&&(i+edge+j*3)%13<2&&j<9){
        rect(g,x+1,y+2,r-x-1,height*.44,'#ddeeea15');
        rect(g,x+1,y+2,r-x-1,1,'#f8fff735');
      }
      if(n&&rng()<.13){
        rect(g,x+1,y+1,r-x-2,height-2,n===1?'#ffcf8485':'#ffcf8445');
        m.window?.(x+1,y+1,r-x-2,height-2);
      }
    }
    rect(g,x,40,1,deck-40,'#17374f50');
  }
  rect(g,w-right-2,39,2,deck-39,'#152938ac');
  for(const x of [0,w-15]){
    if(!lobby&&(x===0?left:right)<20)continue;
    for(let y=13;y<28;y+=5){
      rect(g,x,y,15,5,'#1e263853');rect(g,x,y,15,3,metal);
      rect(g,x,y,15,1,m.glint);rect(g,x,y+2,15,1,m.ink);
    }
    if(!lobby){
      rect(g,x+2,46,11,14,m.ink);rect(g,x,48,15,10,m.ink);
      band(g,x+3,49,9,10,m.sky,'#15364e');
    }
  }
  const spans=lobby?3:Math.max(2,Math.round(opening/34));
  for(let i=0;i<spans;i++){
    const x=left+i*opening/spans,span=opening/spans-5;
    for(const [y,height] of [[deck+6,14],[deck+26,h-deck-26]]){
      band(g,x,y,span,height,m.ink,n?'#c7a373':'#4b625e');
      for(let u=x+7;u<x+span;u+=8)rect(g,u,y,1,height,'#15182971');
      rect(g,x,y,span,2,'#1016239a');
      if(n)for(let u=x+2;u<x+span-1;u+=7)rect(g,u,y+4,3,1,m.glow);
      if(east&&span>=19){
        // Recessed service bays, vents and fire-red standpipe, in a
        // 6.7 m plinth below the offices, with no second storefront.
        rect(g,x,y+2,span,1,n?'#c2935b':'#667578');
        if(y===deck+6){
          for(let z=4;z<height-1;z+=2)rect(g,x+1,y+z,span-2,1,'#10212abe');
          rect(g,x+span*.5,y+2,1,height-2,metal);
        }else{
          const end=x+span,cx=Math.round(x+span/2);
          if((i+edge)%3===0){
            rect(g,cx-6,h-18,12,18,'#151c24');
            rect(g,cx-5,h-17,10,16,n?'#625246':'#768280');
            rect(g,cx-3,h-14,5,4,'#23313f');rect(g,cx+3,h-9,1,3,'#dbcea9');
            rect(g,x+3,y+1,2,height-2,'#a7402d');rect(g,x+3,h-7,5,2,'#a7402d');
          }else{
            for(let z=7;z<height;z+=3)rect(g,x+1,y+z,span-2,1,'#9bb8b737');
            rect(g,cx-5,y+1,10,1,n?'#ffeeb1':'#a7b8b1');
            rect(g,x,h-2,span,2,'#131c2499');
          }
          for(let z=h-8;z<h;z+=4){
            rect(g,end+1,z,3,4,'#303234');rect(g,end+1,z,3,2,'#e5ad47');
          }
        }
      }
    }
  }
  if(!lobby)return;
  inscription(g,'AMAR',left*.37,deck-19,left*.6,6,ink);
  inscription(g,'Paradigm',left/2,deck-13,left-3,7,blue);
  slab(g,[[left-12,deck-21],[left-3,deck-23],[left-6,deck-17],[left-12,deck-16]],blue);
  rect(g,left-10,deck-21,4,3,'#ca8843');
  inscription(g,'syngenta',left/2,h-24,left-2,9,blue);
  rect(g,left*.55,h-30,3,2,'#469f66');
  inscription(g,'सिंजेंटा',w-right/2,h-24,right-3,8,blue);
  const middle=left+opening/3,bay=opening/3-5;
  // Recessed glass entry. The lobby lights sit behind reflections of the
  // plants and the road, interrupted by the frames of the double doors.
  for(let i=0;i<3;i++){
    const x=left+opening*i/3;
    glazedLobby(g,x,h-29,bay,29,m,i===1);
    rect(g,x,h-27,bay,2,'#0e1828aa');
    for(let j=0;j<4;j++){
      const u=x+j*bay/4;
      rect(g,u+2,h-24,bay/4-4,1,n?'#fff5bb':'#ceb792');
      rect(g,u+1,h-19,bay/4-1,7,'#8bafba40');
      rect(g,u+1,h-13,bay/4-1,2,'#e3dac637');
      rect(g,u+1,h-8,bay/4-1,2,'#14243280');
      rect(g,u,h-26,1,26,metal);
      rect(g,u+1,h-24,1,18,'#d4e5ed4a');
    }
    rect(g,x,h-12,bay,1,'#d0dddb85');
    rect(g,x,h-3,bay,3,'#151d28a0');
    if(i!==1)rect(g,x+1,h-26,bay-2,25,'#20293622');
  }
  for(const d of [-2,2])rect(g,middle+bay/2+d,h-15,1,7,m.glint);
  for(let i=0;i<5;i++)rect(g,middle-4+i,h-5+i,opening/3+5-i*2,1,i%2?metal:white);
  band(g,left,deck,opening,11,'#101623e6','#171c2400');
}
// Under the shop lettering, draw stock and ceiling lights behind a shared
// glass plane. Keep the reflections and the handles in front of the displays.
function showroom(g,x,y,w,h,m,kind){
  const fabric=kind==='fabric',sofa=kind==='sofa';
  const glow=mix('#ad8b68','#ffd288',m.night),floor=y+h-3;
  const panes=Math.max(3,Math.round(w/12)),unit=w/panes;
  const door=Math.floor(panes/2);
  band(g,x,y,w,h,sofa||fabric?'#583931':'#243346','#16222b');
  rect(g,x,y,w,2,'#171519');
  for(let i=0;i<panes;i++){
    const l=x+unit*i,right=l+unit-1;
    const warm=fabric||sofa;
    const light=warm?glow:m.night?'#e3f9f6':'#a8c1cb';
    rect(g,l+1,y+2,unit-3,1,light);
    band(g,l+1,y+3,unit-2,h-6,warm?'#ffb85d5c':'#8abfde60','#ffe9bf00');
    if(i===door)continue;
    if(fabric){
      // Short hanging kurtas against a dark timber rail.
      rect(g,l+1,y+5,unit-1,1,'#ceb384');
      for(let a=l+2;a<right-2;a+=3){
        rect(g,a,y+6,3,h-11,['#d99037','#7c3730','#579595','#eec08b'][Math.floor(a)%4]);
        rect(g,a+2,y+7,1,h-12,'#361d2f89');
      }
    }else if(sofa){
      rect(g,l+unit*.5,y+3,1,4,'#372621');
      rect(g,l+unit*.5-2,y+6,5,2,'#e0a04e');rect(g,l+unit*.5-1,y+8,3,1,glow);
      rect(g,l+1,floor-6,unit-2,6,'#9d562e');
      rect(g,l+2,floor-7,unit-4,4,'#cb8a57');
      rect(g,l+2,floor-4,unit-4,2,'#f1c183');
      rect(g,l+2,floor-6,3,3,i%2?'#456b6d':'#eead51');
      rect(g,l+2,floor-1,unit-4,1,'#47302b');
    }else{
      // TVs, appliance bays and the contrasting price cards in the front row.
      if(i%3===0){
        for(let a=l+1;a<right-3;a+=5){
          rect(g,a,floor-10,4,10,'#97a5a6');
          rect(g,a+1,floor-9,1,8,'#d1d8cb');rect(g,a,floor-6,4,1,'#3c4546');
        }
      }else{
        rect(g,l+1,floor-9,unit-2,7,'#111f2a');
        rect(g,l+2,floor-8,unit-4,5,i%2?'#558daf':'#418581');
        rect(g,l+2,floor-6,unit-4,1,i%2?'#df9959':'#91b96d');
        rect(g,l+unit/2,floor-2,2,2,'#7b8690');
      }
      rect(g,right-3,floor-4,3,2,'#faad3f');
    }
  }
  rect(g,x,floor,w,3,m.ink);rect(g,x,floor,w,1,m.pale);
  for(let i=0;i<panes;i++){
    const u=x+i*unit;
    rect(g,u,y,unit,h-3,m.night?'#09112d22':'#5e869d38');
    rect(g,u,y,1,h,'#243139');rect(g,u+1,y+2,1,h-6,'#cad8df50');
    if(i%2)slab(g,[[u+2,y+3],[u+4,y+3],[u+unit-1,floor-2],[u+unit-4,floor-2]],'#c4ecf21c');
  }
  const centre=x+(door+.5)*unit;
  rect(g,centre,y+1,1,h-3,'#76878b');
  for(const d of [-2,2])rect(g,centre+d,floor-7,1,4,'#ffedc4');
  rect(g,x,y,w,2,'#14152078');
}
// Aspirations presents its narrow end to Baner Road. Its long elevation
// runs back up the plot, so the largest visible face is usually the side.
function aspirations(g,w,h,m,rng,entrance){
  const ash=mix('#dfdedb','#586270',m.night),slate=mix('#777678','#353340',m.night);
  band(g,0,0,w,h,ash,slate);
  if(!entrance){
    // The returns run more than sixty metres down the side lane. Continue
    // the panel joints, then vary the service bays and ventilation grilles
    // along the plinth. The showroom sign belongs only on the short face.
    const unit=Math.max(1,Math.round(w/34)),lift=Math.floor(unit*.57);
    rect(g,0,h-9,w,9,m.iron);
    for(let y=5;y<h-8;y+=11)rect(g,0,y,w,1,'#25293927');
    for(let i=0;i<unit;i++){
      const x=i*w/unit,span=w/unit;
      rect(g,x,1,1,h,m.sill);
      rect(g,x+1,1,1,h-9,'#fffddd6b');
      rect(g,x+span*.52,4,1,h-13,'#242a4025');
      if(unit>4&&i===lift){
        rect(g,x+2,2,span-4,h-3,'#283646');
        for(let y=7;y<h-18;y+=12){
          rect(g,x+5,y,span-10,9,m.glass);
          for(let j=1;j<9;j+=2)rect(g,x+5,y+j,span-10,1,m.sill);
        }
        rect(g,x+6,h-18,span-12,17,m.iron);
        for(let j=1;j<17;j+=2)rect(g,x+7,h-18+j,span-14,1,slate);
        rect(g,x+span*.4,h-19,7,1,m.night?m.glow:m.glint);
        continue;
      }
      for(let y=12;y<h-23;y+=22){
        windowBay(g,x+5,y,span-10,11,m,rng);
        rect(g,x+3,y-2,span-6,1,m.glint);
        rect(g,x+3,y-1,span-6,2,'#26314180');
      }
      if(i%3===1){
        cooler(g,x+4,h-15,m);cooler(g,x+15,h-15,m);
        rect(g,x+4,h-9,19,1,m.sill);
      }
      if(i%4===2){
        rect(g,x-1,3,3,h-4,slate);rect(g,x,3,1,h-6,m.pale);
        for(let y=12;y<h-3;y+=17)rect(g,x-1,y,3,1,m.iron);
      }
      for(let j=0;j<11;j++){
        const u=x+2+rng()*(span-4);
        rect(g,u,h-9-rng()*2,1+rng()*2,2+rng()*4,'#38283139');
        if(j%2===0)rect(g,u,3,1,2+rng()*7,'#3523391a');
      }
      rect(g,x+4,h-7,span-7,5,'#283748');
      for(let j=6;j<span-4;j+=3)rect(g,x+j,h-6,1,4,m.sill);
    }
    rect(g,0,1,w,2,m.glint);rect(g,0,3,w,2,'#16162780');
    return;
  }
  // The three plaques use the 134-pixel elevation in both cameras. Otherwise
  // changing the wall texture density relocates the shop beneath a tap.
  g.save();
  if(h!==134)g.scale(1,h/134);
  const base=134-57;
  rect(g,2,4,w-4,base-5,ash);
  for(let y=8;y<base;y+=10)rect(g,3,y,w-6,1,'#484a5424');
  for(let x=7;x<w-3;x+=11)rect(g,x,5,1,base-7,'#39384926');
  const l=Math.floor(w*.43),span=Math.ceil(w*.15);
  rect(g,l,4,span,base-4,'#11141d');
  for(let y=8;y<base-7;y+=17){
    rect(g,l+1,y,span-2,14,'#1f3041');
    rect(g,l+2,y+2,span-4,1,m.night?m.glow:'#91a8b5');
  }
  inscription(g,'digiCloud',w*.73,base*.41,Math.max(17,w*.4),6,'#3d617f');
  rect(g,w*.73,base*.41+4,w*.21,1,'#3597ba');
  rect(g,1,base-1,w-2,54,slate);
  rect(g,4,base+2,w-8,49,'#131a21');
  inscription(g,'INTERIOR COMPANY',w/2,base+7,w-10,7,'#fffdf1');
  skyMirror(g,6,base+13,w-12,17,{...m,window:undefined},rng,true);
  rect(g,6,base+13,w-12,17,'#0a0b14aa');
  for(let x=9;x<w-9;x+=8)rect(g,x,base+15,1,15,'#46505a');
  rect(g,7,base+14,w-14,14,'#311e29');
  rect(g,8,base+14,w-16,1,'#c4915b');
  inscription(g,"ANNIE'S",w/2,base+20,w-20,8,m.night?'#ffdb8f':'#f4c886');
  inscription(g,'BAR & KITCHEN',w/2,base+25,w-18,4,'#f9e4cc');
  showroom(g,6,base+32,w-12,19,m,'sofa');
  for(let i=0;i<3;i++)rect(g,4,128+i*2,w-8,1,ash);
  g.restore();
}

function foodCounter(g,x,y,w,m){
  const end=x+w,top=y-9,steel='#b0a68e',light=m.night?'#ffe6a3':'#dbb66e';
  const owner=x+Math.floor(w*.58);
  band(g,x,y-24,w,24,'#101319','#40251f');
  for(const j of [y-11,y-15])rect(g,x+1,j,w-3,1,'#715139');
  for(let u=x+3;u<end-3;u+=5){
    rect(g,u,y-14,3,3,['#854b33','#784230','#9d732f'][Math.floor(u)%3]);
    rect(g,u,y-14,3,1,'#cea85d');
  }
  // A cook behind the counter, one arm reaching for the tea glasses.
  rect(g,owner-4,top-5,9,5,'#dbccb2');
  rect(g,owner-3,top-4,6,4,'#975541');
  rect(g,owner-2,top-9,5,5,'#9e5934');
  rect(g,owner-2,top-9,3,4,'#d49661');
  rect(g,owner-1,top-7,1,1,'#362219');
  rect(g,owner-3,top-10,6,2,'#221819');rect(g,owner+2,top-8,1,2,'#221819');
  rect(g,owner-8,top-2,5,2,'#c68650');
  rect(g,x+1,top,w-2,9,'#643324');
  for(let u=x+2;u<end-3;u+=9){
    rect(g,u,top+2,8,6,'#933f2c');rect(g,u,top+2,8,1,'#b5603e');
  }
  rect(g,x,top,w,2,'#79726a');rect(g,x,top,w,1,steel);
  // Two shelves of snacks behind glass and a lidded biscuit jar.
  const display=Math.round(w*.24);
  rect(g,x+2,top-9,display,9,'#658080');
  rect(g,x+3,top-8,display-2,7,'#302724');
  for(const row of [top-7,top-3]){
    for(let u=x+4;u<x+display-2;u+=4){
      rect(g,u,row,3,2,'#cc722d');rect(g,u+1,row-1,1,2,'#f5ba54');
    }
    rect(g,x+3,row+2,display-2,1,steel);
  }
  rect(g,x+5,top-8,2,7,'#fbfffd59');rect(g,x+3,top-9,display,1,'#e6d3ac');
  const jar=x+display+4;
  rect(g,jar,top-6,5,6,'#978470');rect(g,jar,top-7,5,1,'#b63923');
  for(const d of [1,3,5])rect(g,jar+1,top-d,3,1,'#f3bc55');
  rect(g,jar,top-5,1,4,'#ebf5ee81');
  for(const u of [end-9,end-13]){
    for(let j=0;j<3;j++){
      rect(g,u,top-2-j*2,3,2,'#aa9588');rect(g,u,top-2-j*2,3,1,'#ffebcb');
    }
  }
  rect(g,end-6,top-5,5,5,steel);rect(g,end-7,top-5,7,1,'#e0d6c7');
  rect(g,end-5,top-6,3,1,'#43382d');rect(g,end-5,top-4,1,4,'#fff5ce');
  for(let u=x+8;u<end-2;u+=17){
    rect(g,u,y-22,1,4,'#634b39');rect(g,u-1,y-18,3,2,light);
    rect(g,u,y-18,1,1,'#fff7d8');
    if(m.night)band(g,u-3,y-17,7,9,'#ffb73e5c','#ffc43d00');
  }
}

// One bay at street scale. The door, counter and sign scale down together
// on the much smaller overview wall. The two corners face different roads.
function restaurantBay(g,x,w,h,m,rng,south){
  const sign=south?'UPSOUTH':'FOOD FARMAISH',panel=south?'#175348':'#76282a';
  const trim=south?'#f4b632':'#d28d53',timber=m.night?'#563332':'#995137';
  const top=Math.round(h*(south?.045:.25)),door=Math.round(h*(south?.34:.49));
  const entrance=x+Math.round(w*.41),right=x+Math.round(w*.59);
  rect(g,x,top-1,w,h-top+1,m.ink);
  rect(g,x+1,top,w-2,door-top,panel);
  rect(g,x+1,top,w-2,1,trim);
  rect(g,x+1,door-2,w-2,1,trim);
  const mid=(top+door)/2;
  for(const centre of [x+w*.1,x+w*.9]){
    rect(g,centre-4,mid,9,2,trim);rect(g,centre-2,mid+2,5,1,trim);
    rect(g,centre-1,mid-4,1,3,m.glow);rect(g,centre+1,mid-3,1,2,m.glow);
  }
  inscription(g,sign,x+w*.5,mid,w*.68,Math.max(6,door-top-4),'#fff1c9');
  if(!m.street||w<90){
    rect(g,x+2,door,w-4,h-door,m.glass);rect(g,entrance,door,right-entrance,h-door,m.ink);
    rect(g,x+2,h-4,w-4,2,timber);return;
  }
  // Glazed entrance between a row of booths and a staffed takeaway counter.
  const dine=x+4;
  band(g,dine,door,entrance-dine,h-door-3,m.night?'#d98946':'#635044','#34282b');
  for(let i=0;i<3;i++){
    const u=dine+Math.round((entrance-dine)*(i+.5)/3);
    rect(g,u,door,1,5,m.ink);rect(g,u-3,door+5,7,2,trim);rect(g,u-2,door+7,5,1,m.glow);
    rect(g,u-6,h-11,12,7,panel);rect(g,u-7,h-9,14,2,m.glint);
    rect(g,u-1,h-12,2,3,m.pale);rect(g,u+2,h-10,4,1,'#fde0ab');
    rect(g,u-8,door,1,h-door-2,m.ink);
    rect(g,u-6,door+1,2,h-door-6,'#fffce323');
  }
  rect(g,entrance+2,door+2,right-entrance-4,h-door-4,m.glass);
  rect(g,entrance+3,door+3,right-entrance-6,h-door-7,m.night?'#bc783d':'#293b3d');
  const cx=Math.round(x+w*.5);
  rect(g,cx,door,1,h-door,m.iron);
  for(const dx of [-2,2])rect(g,cx+dx,h-16,1,6,m.glow);
  rect(g,entrance,h-2,right-entrance,2,m.glint);
  foodCounter(g,right,h-1,x+w-right-4,m);
  const counter=x+w-right-4;
  for(let i=0;i<counter;i+=6){
    const col=i%12?trim:panel;
    rect(g,right+i,door,Math.min(6,counter-i),h-25-door,col);
    rect(g,right+i,h-26,Math.min(5,counter-i),2,col);
  }
  for(const u of [x,x+w-4,entrance-2,right-1]){
    rect(g,u,door,4,h-door,timber);rect(g,u,door,1,h-door,trim);
  }
  rect(g,x,door,w,2,m.ink);
  for(const u of [x+4,entrance-5,right+4,x+w-5])planter(g,u,h,m,rng);
}

function snackHouse(g,w,h,m,rng,front){
  const cream=mix('#dfcfad','#636271',m.night),brick=mix('#b25842','#672f36',m.night);
  const entry=m.edge===undefined?front:m.edge===0,corner=m.edge===3;
  const floor=h-24,left=Math.round(w*.14),split=Math.round(w*.48);
  band(g,0,0,w,h,cream,m.sill);
  for(let i=0;i<w;i++){
    const x=rng()*w,y=rng()*(floor-4);
    rect(g,x,y,1+rng()*4,1+rng()*3,i%2?'#78604626':'#fff9d22e');
    rect(g,x,2,1,rng()*7,'#6237311f');
  }
  rect(g,0,0,w,2,brick);rect(g,0,2,w,2,'#452c2c45');
  // Recessed, barred opening on the upper level. Continue its weathered
  // plaster on the side that can be seen when arriving from Fabindia.
  rect(g,left-1,8,12,17,cream);rect(g,left,9,10,14,'#333134');
  rect(g,left+2,10,8,12,m.night?'#e9ae6b':'#57595a');
  for(let x=left+2;x<left+10;x+=2)rect(g,x,10,1,12,'#26272d');
  rect(g,left,16,10,1,'#26272d');rect(g,left-2,23,14,2,m.glint);
  if(!entry){
    const centre=Math.round(w*.38);
    rect(g,centre-8,8,16,15,m.sill);rect(g,centre-7,9,14,13,'#523b33');
    for(let v=10;v<22;v+=2)rect(g,centre-6,v,12,1,'#917158');
    rect(g,centre,9,1,13,'#4c3526');
    rect(g,centre-9,22,18,1,m.glint);
    const pipe=Math.round(w*.32);
    rect(g,pipe,1,2,h,'#74503c');
    for(let v=4;v<h;v+=12)rect(g,pipe-1,v,4,1,'#47352d');
    for(let i=0;i<3;i++){
      const x=1+i*w/3,l=x+w/3;
      rect(g,x,3,2,3,m.ink);
      line(g,[x,5],[(x+l)/2,8],m.ink);line(g,[(x+l)/2,8],[l,5],m.ink);
    }
    cooler(g,Math.round(w*.2),h-19,m);
    rect(g,Math.round(w*.2)+8,h-13,1,13,'#634833');
  }
  if(entry||corner){
    rect(g,split,6,w-split-2,floor-6,'#403937');
    rect(g,split+3,9,w-split-8,floor-9,m.night?'#947053':'#64574c');
    rect(g,split+8,11,9,floor-12,'#28282c');
    for(let x=split;x<w-2;x+=3)rect(g,x,floor-11,1,8,'#292830');
    for(const y of [floor-12,floor-8,floor-4])rect(g,split,y,w-split,1,m.ink);
    rect(g,split-2,floor-3,w-split+2,2,cream);
  }
  rect(g,0,floor,w,2,brick);
  if(!entry&&!corner)return;
  const start=entry?2:Math.round(w*.68);
  const span=w-start-2;
  foodCounter(g,start,h,span,m);
  for(let x=start;x<w-1;x+=Math.ceil(span/3))rect(g,x,floor+2,2,22,m.iron);
  for(let i=0;i<span;i+=6){
    const width=Math.min(6,span-i);
    rect(g,start+i,floor+1,width,4,i%12?cream:brick);
    rect(g,start+i,floor+5,width,1,i%12?m.sill:'#863f33');
  }
  if(corner){
    restaurantBay(g,Math.round(w*.08),Math.round(w*.6),h,m,rng,false);
    if(m.street){
      for(let i=0;i<3;i++){
        const x=start+span*(i+.5)/3;
        rect(g,x-9,9,18,15,m.iron);rect(g,x-8,10,16,13,m.glass);
        rect(g,x-7,11,14,3,m.sky);rect(g,x-1,10,2,13,m.ink);
        rect(g,x-10,23,20,2,m.sill);
      }
      rect(g,start,floor-12,span,12,'#372527');
      inscription(g,'ANTARA SNACKS',start+span/2,floor-6,span-4,9,m.glow);
    }
  }
  if(entry){
    const sign=Math.max(19,w*.36);
    rect(g,w*.52-sign/2,floor-7,sign,9,'#221f22');
    inscription(g,'स्नॅक्स',w*.52,floor-2,sign-2,7,'#fdf1d1');
  }
}

// Tan commercial frontage east of Aspirations, with a strip of black
// glazing, flower garlands and a canvas shade.
function diningHouse(g,w,h,m,rng,entrance){
  const dark=mix('#a37958','#513537',m.night),tan=mix('#e2c69f','#856251',m.night);
  band(g,0,0,w,h,tan,dark);
  for(let x=3;x<w-2;x+=5)rect(g,x,5,1,h,'#532d2038');
  for(const y of [9,16,h-41,h-34])rect(g,1,y,w-2,1,'#5a382c70');
  const top=15,slit=Math.max(7,h-57);
  rect(g,1,top,w-2,slit,'#21252a');
  for(let x=2;x<w-8;x+=9){
    band(g,x,top+2,8,slit-4,'#273137','#48535a');
    rect(g,x,top+slit*.55,8,1,'#74889566');
  }
  for(let x=6;x<w-9;x+=12)rect(g,x,h-24,10,24,m.ink);
  if(!entrance)return;
  // February 2026 view from the turn beside Aspirations.
  inscription(g,'दावणगिरी',w*.36,8,w*.42,11,'#315d41');
  inscription(g,'लोणी डोसा',w*.725,10,w*.3,6,'#764534');
  for(let i=0;i<4;i++){
    const x=Math.round(w*.315+i*w*.1);
    rect(g,x,top+slit,6,7,'#4a3133');
    rect(g,x+1,top+slit+1,4,5,['#91644b','#385374','#f1d891','#7b3931'][i]);
    rect(g,x+2,top+slit+2,2,2,'#df984f');
    rect(g,x+1,top+slit+5,4,1,'#ffcc6b');
  }
  foodCounter(g,3,h,w-6,m);
  for(let x=1;x<w-2;x+=5)rect(g,x,h-30,5,7,x%2?'#d1b18e':'#dbc49d');
  rect(g,0,h-24,w,1,'#ffddac');rect(g,0,h-23,w,2,'#362a2360');
  for(let x=0;x<w;x+=2){
    const y=h-35+Math.sin(x*Math.PI/16)**2*4;
    rect(g,x,y,2,3,x%8?'#e17e2e':'#be4e1e');rect(g,x,y,2,1,'#f8c540');
  }
  for(const x of [5,w-7])planter(g,x,h-1,m,rng);
}

function arcade(g,w,h,m,rng,b){
  const count=Math.max(1,Math.round(w/64)),unit=w/count;
  for(let i=0;i<count;i++){
    const x=Math.round(i*unit),y=h-17,u=Math.round(unit);
    // Unknown tenants keep a plain fascia. Mapped names go on the main face.
    const color=shopTints[(i+b.id)%shopTints.length];
    rect(g,x,y,u,17,m.ink);
    rect(g,x+2,y,u*.36,15,m.iron);
    for(let k=0;k<7;k++)rect(g,x+2,y+k*2,u*.36,1,m.sill);
    band(g,x+u*.41,y,u*.56,14,m.night?m.glow:m.sky,m.wall);
    for(let k=0;k<3;k++)rect(g,x+u*(.4+k*.2),y,1,15,m.ink);
    rect(g,x+1,y-12,u-2,12,color);rect(g,x+1,y-1,u-2,1,m.glow);
    if(rng()>.5)planter(g,x+u-6,h-1,m,rng);
  }
}
function office(g,w,h,m,b,rng,front,primary){
  const type=b.landmark,name=b.name||'',amar=type==='amar'||b.id===359567759;
  const siemens=type==='siemens'||/Siemens/i.test(name),abz=type==='abz'||/Amar Business Zone/i.test(name);
  const medical=/hospital|manipal|jupiter/i.test(type+' '+b.kind+' '+name);
  const retail=b.kind==='retail'||(!type&&!medical&&!name&&b.id%3===0);
  const podium=retail?30:Math.min(31,Math.floor(h*.35));
  if(amar&&front&&w>50&&h>90){portal(g,w,h,m,rng);return;}
  const ribbon=medical||siemens||amar||b.id%3===1;
  const skin=siemens||medical||b.id%5===1?'aqua':abz||amar||b.id%3?'blue':'copper';
  const inset=medical?9:abz?5:4;
  rect(g,0,0,w,h,m.pale);
  curtain(g,inset,5,w-inset*2,h-podium-5,m,rng,skin,ribbon);
  const spacing=abz?55:medical?34:amar?45:72;
  for(let i=spacing;i<w-6;i+=spacing){
    rect(g,i-1,5,abz?6:3,h-podium-5,abz?m.ink:m.pale);
    rect(g,i-2,5,1,h-podium-5,m.glint);
    if(abz)rect(g,i-1,5,1,h-podium-5,m.night?'#ffbf6e':m.pot);
  }
  if(medical){
    rect(g,1,4,6,h-podium,m.accent);
    rect(g,w-7,4,6,h-podium,m.accent);
  }
  if(amar){
    for(let i=5;i<h-podium;i+=19){
      rect(g,0,i,w,5,m.pale);
      rect(g,0,i+5,w,4,'#1b243662');
    }
  }
  if(retail)arcade(g,w,h,m,rng,b);
  else{
    foyer(g,4,h-podium+8,w-8,podium-8,m,rng);
    if(w>47&&name&&primary&&!amar){
      const title=abz?'ABZ   AMAR BUSINESS ZONE':name.toUpperCase();
      const sw=Math.min(w-10,Math.max(68,title.length*7+12)),x=(w-sw)/2;
      rect(g,x,h-podium-5,sw,11,m.pale);
      inscription(g,title,w/2,h-podium,sw-4,9,m.night?m.glow:siemens?'#0b777d':medical?'#255271':m.ink);
      if(siemens||abz||medical){
        rect(g,x,2,sw,15,m.pale);
        inscription(g,title,w/2,10,sw-6,12,m.night?m.glow:siemens?'#176f79':medical?'#215479':m.ink);
      }
    }
  }
}

const shopTints=['#6d3d38','#3b6258','#343d54','#803933','#303e40','#523838','#445357','#8a513b'];
function shopfront(g,x,y,w,h,m,rng,place,i){
  const ink=shopTints[i%shopTints.length];
  const sign=place.name.replace(/Balewadi High Street/i,'').trim();
  rect(g,x,y,w,h,m.ink);
  band(g,x+2,y+10,w-4,h-12,m.night?'#d88d50':'#805543',m.ink);
  for(let k=x+4;k<x+w-3;k+=7){
    rect(g,k,y+h-8,4,4,m.iron);
    if(rng()<.58){
      rect(g,k,y+11,1,4,m.ink);
      rect(g,k-1,y+15,3,1,m.glow);
    }
  }
  if(m.street&&w>38&&h>=25){
    // Window seating, table lights and chairs sit behind the mullions.
    if(/^(restaurant|cafe|bakery|bar|pastry|fast_food)$/.test(place.kind)){
      const ground=y+h-1;
      for(let u=x+12;u<x+w-21;u+=22){
        rect(g,u-1,ground-6,2,6,m.ink);rect(g,u-6,ground-7,12,2,m.pot);
        rect(g,u-5,ground-7,10,1,m.glint);rect(g,u,ground-10,1,3,m.glow);
        for(const side of [-1,1]){
          rect(g,u+side*8,ground-9,2,9,m.ink);
          rect(g,u+side*6-2,ground-4,6,2,m.ink);
        }
      }
    }
    for(let u=x+5;u<x+w-10;u+=23){
      line(g,[u,y+h-3],[u+6,y+12],m.night?'#ffe8bb1a':'#e1f2ff33',3);
    }
  }
  for(let k=2;k<w-3;k+=10){
    rect(g,x+k,y+11,1,h-11,m.ink);
    rect(g,x+k+1,y+11,3,h-11,'#eed4b532');
  }
  rect(g,x+1,y+1,w-2,11,ink);
  inscription(g,sign.toUpperCase(),x+w/2,y+6,w-7,9,m.night?m.glow:'#fff1d8');
  rect(g,x+2,y+12,w-4,1,m.glow);
  if(m.street&&w>38&&h>=25){
    if(i%3!==1){
      rect(g,x+2,y+12,w-4,3,ink);
      for(let u=x+3;u<x+w-4;u+=6)rect(g,u,y+12,2,3,'#fbe1aeae');
      rect(g,x+2,y+15,w-4,1,m.ink);
    }
    if(m.night)band(g,x+3,y+16,w-6,7,'#ffc26d91','#ff9b4700');
    planter(g,x+5,y+h-1,m,rng);
  }
  rect(g,x+w-16,y+h-9,7,9,m.pot);rect(g,x+w-15,y+h-8,5,7,m.ink);
  rect(g,x+w-14,y+h-7,3,1,m.pale);rect(g,x+w-14,y+h-4,3,1,m.sill);
}
const shopWidth=36;
function shopLayout(b,edge,w){
  const row=b.shopRows?.[edge];
  const stores=row?row.map(s=>s.place):edge===undefined||!b.shopRows?b.shops:null;
  if(!stores?.length||w<24)return;
  const count=Math.min(stores.length,Math.max(1,Math.floor(w/27)));
  const span=Math.min(w,count*86);
  const middle=row?7*row.reduce((s,v)=>s+v.u,0)/row.length:w/2;
  return {count,span,stores,x:Math.max(0,Math.min(w-span,middle-span/2))};
}
export function shopAt(b,edge,width,u,v){
  const profile=b.frontages?.[edge];
  if(profile&&!profile.custom){
    const pick=b.landmark==='highstreet'?highStreetShopAt:neighbourShopAt;
    return pick(profile,u,v)?.name;
  }
  const w=Math.min(1536,Math.round(width*7)),h=Math.min(768,Math.round(b.height*7));
  if(h<30||v<1-29/h||b.landmark==='highstreet'||b.landmark==='amar')return;
  const layout=shopLayout(b,edge,w);
  if(!layout)return;
  const i=Math.floor((u*w-layout.x)*layout.count/layout.span);
  if(i>=0&&i<layout.count)return layout.stores[i].name;
}
function streetShops(g,w,h,m,rng,b){
  const layout=shopLayout(b,m.edge,w);
  if(!layout)return;
  const {count,span,stores,x}=layout;
  for(let i=0;i<count;i++){
    shopfront(g,x+i*span/count,h-29,span/count,29,m,rng,stores[i],Math.abs(b.id)+i);
  }
}
// The retail wing turns at the eastern arcade. Keep the two shop rows separate.
function highStreetTenants(b,front){
  return b.shops?.filter(p=>front?p.x<274:p.x>=274);
}
function mall(g,w,h,m,rng,b,front){
  const stores=highStreetTenants(b,front);
  const count=stores?.length||Math.max(1,Math.round(w/75)),unit=w/count;
  rect(g,0,0,w,h,m.ink);
  for(let i=0;i<count;i++){
    const x=i*unit;
    shopfront(g,x,16,unit,h-16,m,rng,stores?.[i]||{name:''},i);
    rect(g,x,3,3,h-3,m.iron);
  }
  // Pierced white screens run continuously above the restaurant storefronts.
  const ceramic=mix('#f4eddc','#a8aabb',m.night*.78);
  const inset=mix('#554c47','#b67d46',m.night);
  band(g,0,0,w,16,ceramic,m.pale);
  for(let i=0;i<w;i+=8){
    slab(g,[[i+1,6],[i+4,3],[i+7,6],[i+4,9]],inset);
    slab(g,[[i-3,11],[i,8],[i+3,11],[i,14]],inset);
    rect(g,i+3,5,2,2,m.night?m.glow:m.ink);
    rect(g,i,10,1,2,m.night?m.glow:m.ink);
  }
  for(let i=0;i<w;i+=32)rect(g,i,2,2,13,ceramic);
  rect(g,0,15,w,1,m.glint);rect(g,0,16,w,2,'#0b102755');
  const cx=w/2,bw=Math.min(w*.8,130);
  rect(g,cx-bw/2,3,bw,11,m.ink);
  inscription(g,'BALEWADI HIGH STREET',cx,9,bw-8,9,m.night?'#ffe7a1':'#f6e4ba');
}
function glassWing(g,p,q,h,m,rng){
  const width=Math.round(q[0]-p[0]);
  if(width<5)return;
  g.save();g.translate(p[0],p[1]-h);
  g.transform(1,(q[1]-p[1])/width,0,1,0,0);
  skyMirror(g,0,0,width,h,m,rng,m.shadow);
  for(let i=0;i<width-4;){
    const span=3+Math.round(rng()*6);
    rect(g,i,0,span,h,rng()<.5?'#1d293fa6':'#c8e8ff15');
    rect(g,i,0,1,h,'#111d30ce');
    if(rng()<.4)rect(g,i+1,0,1,h,m.sky);
    i+=span;
  }
  for(let y=12;y<h;y+=20)rect(g,0,y,width,2,'#12233666');
  rect(g,0,h-4,width,4,m.ink);
  g.restore();
}
function upperArcade(g,b,point,m,rng){
  // Step the office cubes back from the low terrace. Their height is limited
  // by the depth of the existing footprint in this projection.
  const at=(x,y,z=0)=>point(b.x+x,b.y+y,b.height+z);
  const edge=Math.min(...b.poly.map(([x,y])=>point(x,y,b.height)[1]));
  for(const [x,y,w,d,max] of [[-8,-23,29,23,130],[-17,7,37,25,186],[-15,39,36,18,153]]){
    const v=[at(x,y),at(x+w,y),at(x+w,y+d),at(x,y+d)];
    const h=Math.min(max,Math.floor(v[0][1]-edge));
    if(h<12)continue;
    const top=v.map(([u,a])=>[u,a-h]);
    slab(g,[v[1],v[2],[v[2][0]+22,v[2][1]-7],[v[1][0]+22,v[1][1]-7]],'#15192855');
    glassWing(g,v[3],v[2],h,m,rng);
    glassWing(g,v[2],v[1],h,materials(b,true,m.night),rng);
    slab(g,top,m.iron);
    path(g,top);g.strokeStyle=m.sill;g.lineWidth=3;g.stroke();
    for(let j=0;j<d;j+=4){
      line(g,at(x+2,y+j,h/7),at(x+w-2,y+j,h/7),'#161f2c42');
    }
    for(let j=0;j<3;j++)plantRoom(g,top[0][0]+(j-1)*28,top[0][1]+54+(j-1)*14,m,rng,true);
  }
}
// Small utility footprints need a different scale from an apartment. Keep
// the booth window at street height and the carport open below its canopy.
function serviceWing(g,w,h,m,b,edge){
  const guard=b.id===709201552,post=b.id===709201553,carport=b.id===1122248435;
  if(!guard&&!post&&!carport&&b.id!==1019373497&&b.id!==159863263124)return false;
  const k=h/b.height,front=guard?edge===5:post?edge===1:b.id===159863263124?edge===2:edge===0;
  const count=Math.max(1,Math.round(w/k/(guard?2.4:3.65))),bay=w/count;
  const lit=m.night>.36?m.glow:m.sky;
  rect(g,0,0,w,h,guard?m.pale:post?m.sill:m.plaster);
  rect(g,0,h-k*.41,w,k*.41,m.wall);
  for(let i=0;i<count;i++){
    const x=i*bay;
    if(carport){
      rect(g,x,k*.38,bay,h,m.ink);
      rect(g,x+k*.12,k*.8,bay-k*.2,h*.53,m.iron);
      for(let j=0;j<4;j++)rect(g,x+bay*.14+j*bay*.21,k,1,h*.5,m.wall);
      rect(g,x,h*.68,bay,h*.3,m.wall);
      rect(g,x,h*.73,bay,1,m.sill);
      rect(g,x,0,k*.26,h,m.ink);rect(g,x,0,k*.15,h,m.pale);
      for(let j=0;j<4;j++)rect(g,x,h-(j+1)*k*.31,k*.26,2,'#ebae49');
    }else if(front&&i===0&&bay>k*1.4){
      const a=Math.min(1.6*k,bay*.72),y=h-2.24*k;
      rect(g,x+.25*k,y,a,h-y,m.ink);
      rect(g,x+.25*k+2,y+2,a-4,1.96*k,m.glass);
      rect(g,x+.25*k+3,y+3,a-6,.78*k,lit);
      rect(g,x+.25*k+a*.7,y+k*1.21,2,k*.19,m.pale);
    }else if(guard||post||front){
      const y=h-2.18*k,left=x+.14*bay,width=.72*bay;
      rect(g,left,y,width,1.26*k,m.ink);rect(g,left+1,y+1,width-2,1.26*k-2,lit);
      rect(g,left,y,width,.21*k,'#2433386b');
      for(let j=1;j<(guard?2:5);j++)rect(g,left+j*width/(guard?2:5),y,1,1.26*k,m.ink);
      rect(g,left-2,y+1.26*k,width+4,k*.14,m.sill);
      rect(g,left-2,y-2,width+4,2,m.pale);
      if(guard&&i===count-1){
        rect(g,left+2,y+.57*k,width*.4,.56*k,m.pale);
        rect(g,left+2,y+.64*k,width*.4,1,m.pot);
      }
    }else{
      rect(g,x+bay*.24,k*.85,bay*.44,k*.57,m.iron);
      for(let j=0;j<3;j++)rect(g,x+bay*.24,k*(.85+j*.17),bay*.44,1,m.ink);
    }
    if(post)for(let j=0;j<4;j++)rect(g,x+bay*.24,k*(.9+j*.16),bay*.47,1,m.ink);
  }
  rect(g,0,0,w,.31*k,guard?m.ink:m.iron);
  rect(g,0,.32*k,w,.23*k,'#201b2d43');rect(g,0,0,w,1,m.glint);
  if(guard&&front){
    rect(g,0,0,w,.7*k,m.ink);
    inscription(g,'SECURITY',w*.5,.33*k,w*.72,Math.max(4,Math.round(k*.47)),m.glow);
  }
  return true;
}
function station(g,w,h,m,b,rng){
  rect(g,0,0,w,h,m.iron);
  if(b.id===1481769133){
    // Only long platform faces carry a station board. Narrow bevels keep
    // the same sill, stripe and upper vents as the neighbouring glass bays.
    const lower=h*.65,n=Math.max(1,Math.round(w/(h*.39))),bay=w/n;
    const lit=m.night>.32?m.glow:m.pale;
    rect(g,0,0,w,h,m.sill);rect(g,0,h*.12,w,lower,m.glass);
    for(let j=0;j<n;j++){
      const x=bay*j;
      rect(g,x,h*.18,bay,lower*.7,m.sky);
      rect(g,x+1,h*.33,bay-2,h*.29,m.glass);
      rect(g,x,h*.46,bay,h*.16,'#17243c7c');
      rect(g,x,h*.57,bay,1,m.sky);
      rect(g,x+bay*.17,h*.22,bay*.69,2,lit);
      rect(g,x,h*.15,bay*.07,lower,m.ink);
      rect(g,x,h*.15,bay*.04,lower,m.pale);
      if(!(j%4)){
        rect(g,x,h*.075,bay*.17,h*.89,m.iron);
        rect(g,x,h*.075,bay*.09,h*.89,m.glint);
      }
      rect(g,x,h*.8,bay-1,h*.18,m.iron);
      for(let i=0;i<3;i++)rect(g,x+2,h*(.82+i*.052),bay-4,1,m.ink);
    }
    rect(g,0,0,w,h*.13,m.pale);rect(g,0,h*.13,w,h*.03,m.ink);
    for(let i=0;i<3;i++)rect(g,0,h*(.02+i*.039),w,1,m.wall);
    rect(g,0,lower,w,h*.15,'#684486');rect(g,0,lower,w,1,lit);
    rect(g,0,h*.8,w,1,m.pale);rect(g,0,h*.97,w,h*.03,m.ink);
    if(w>h*1.25){
      const boards=Math.max(1,Math.round(w/(h*4.3)));
      const font=Math.max(5,Math.floor(h*.094)),span=w/boards;
      for(let i=0;i<boards;i++){
        const x=(i+.5)*span,a=Math.min(span*.89,h*2.44);
        rect(g,x-a/2-2,h*.59,a+4,h*.27,m.ink);
        rect(g,x-a/2,h*.59+1,a,h*.27-3,'#56347b');
        if(h>=52)inscription(g,'बालेवाडी हाय स्ट्रीट',x,h*.654,a-4,font+1,m.glow);
        inscription(g,'M  •  '+b.name.toUpperCase(),x,h*(h>=52?.77:.715),a-4,font,'#fffbea');
      }
    }
    return;
  }
  curtain(g,0,4,w,h-19,m,rng,'aqua');
  for(let x=3;x<w;x+=16)rect(g,x,2,2,h-18,m.pale);
  for(let x=9;x<w;x+=29)rect(g,x,2,4,h-18,m.pale);
  rect(g,0,h-16,w,13,'#684486');rect(g,0,h-3,w,3,m.sill);
  rect(g,0,h-17,w,1,m.glint);rect(g,0,0,w,4,m.pale);
  const signs=Math.max(1,Math.round(w/170));
  for(let j=0;j<signs;j++){
    inscription(g,'M  •  '+(b.name||'PUNE METRO').toUpperCase(),w*(j+.5)/signs,h-9,w/signs-6,9,'#fffce9');
  }
}
function frontage(g,p,q,b,primary,night,rng){
  if(b.frontages||hasIllustration(b))return;
  const w=q[0]-p[0],slope=(q[1]-p[1])/w;
  if(w<42||Math.abs(slope)>1.2||b.height<4.5||b.kind==='train_station'||b.kind==='stadium')return;
  slab(g,[p,q,[q[0]+4,q[1]+2],[p[0]+4,p[1]+2]],'#191a214f');
  const sign=slope>0?-1:1,at=(u,d,z)=>[p[0]+u+sign*d,p[1]+u*slope+d*.5-z];
  const m=materials(b,slope<.06,night);
  const mall=b.landmark==='highstreet';
  const tenants=mall?highStreetTenants(b,slope>0):primary?b.shops:null;
  const n=mall?tenants?.length:Math.min(tenants?.length||0,Math.floor(w/shopWidth));
  function pot(u,d,s){
    const [x,y]=at(u,d,0);
    rect(g,x-5,y-1,16,3,'#3120234b');
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);
    planter(g,0,0,m,rng);g.restore();
    if(rng()<.45){
      rect(g,x,y-13,1,7,m.wall);
      for(let k=0;k<6;k++){
        const dx=k-3;
        line(g,[x,y-10],[x+dx*2,y-19+Math.abs(dx)],k%2?m.leaf:m.lime);
      }
    }
  }
  if(!n){
    if(b.landmark==='amar'&&slope>0)return;
    const garden=b.landmark==='amar'||b.kind==='office'||b.kind==='commercial';
    const gap=garden?34:62;
    for(let u=10;u<w-8;u+=gap){
      if(Math.abs(u-w/2)<14||(!garden&&rng()<.38))continue;
      pot(u,4,1.15+rng()*.5);
      if(garden)pot(u+6,4,1);
    }
    return;
  }
  const span=mall?w:Math.min(w,n*86),unit=span/n;
  for(let i=0;i<n;i++){
    const j=sign===1?n-i-1:i;
    const x=(w-span)/2+j*unit;
    const shop=tenants[j],k=mall?j:b.id+j;
    const awning=k%3!==1;
    const a=x+3,z=x+unit-4;
    if(awning){
      const cloth=['#964938','#32554d','#a9865c','#7b3940'][k%4];
      slab(g,[at(a,0,0),at(z,0,0),at(z,12,0),at(a,12,0)],'#251e3347');
      slab(g,[at(a,0,18),at(z,0,18),at(z,7,17),at(a,7,17)],cloth);
      for(let u=a;u<z-3;u+=8){
        slab(g,[at(u,0,18),at(u+3,0,18),at(u+3,7,17),at(u,7,17)],'#fbe1aeae');
      }
      line(g,at(a,7,16),at(z,7,16),m.wall,2);
      line(g,at(a,7,17),at(z,7,17),night?m.glow:m.glint);
    }
    for(let u=a+3;u<z;u+=10){
      const [x,y]=at(u,awning?7:0,awning?14:17);
      rect(g,x-1,y,3,1,m.glow);
      if(night){
        const light=g.createRadialGradient(x,y,0,x,y,13);
        light.addColorStop(0,'#ffbe6d84');light.addColorStop(1,'#fba64900');
        rect(g,x-13,y-13,26,26,light);
      }
    }
    pot(a+2,8,1.3);pot(z-3,9,1.15);
    if(unit>57&&/^(restaurant|cafe|bakery|bar|pastry)$/.test(shop.kind)){
      const [x,y]=at(a+19,11,0);
      rect(g,x-8,y,17,2,'#24193455');
      rect(g,x-1,y-7,2,7,m.wall);rect(g,x-6,y-8,12,3,m.pot);
      rect(g,x-6,y-8,12,1,m.glint);rect(g,x-3,y-11,2,3,m.glow);
      for(const side of [-1,1]){
        rect(g,x+side*8,y-7,2,8,m.ink);rect(g,x+side*7-2,y-3,5,2,m.accent);
      }
    }
  }
}
function paintFace(ctx,p,q,b,primary,night,rng,edge){
  const front=p[1]<q[1];
  const h=facadeHeight(b),stationFloor=b.kind==='train_station'?stationClearance:0;
  const H=Math.max(1,h-stationFloor),w=Math.round(q[0])-Math.round(p[0]);
  if(w<1)return;
  const slope=(Math.round(q[1])-Math.round(p[1]))/w;
  const m=materials(b,slope<.06,night);
  if(night)m.window=windowLights(ctx.canvas,b,edge,H,Math.round(p[0]),Math.round(p[1])-h,slope);
  if(sites[b.id]||b.id===359770248||b.id===652379167)m.edge=edge;
  // One scratch texture is shared by all buildings. No per-window canvases.
  if(!sheet)sheet=ctx.canvas.ownerDocument.createElement('canvas');
  if(sheet.width<w)sheet.width=Math.ceil(w/128)*128;
  if(sheet.height<H)sheet.height=Math.ceil(H/64)*64;
  wallTexture(sheet.getContext('2d'),b,w,H,front,primary,m,rng,edge);
  ctx.save();
  ctx.imageSmoothingEnabled=false;
  ctx.transform(1,slope,0,1,Math.round(p[0]),Math.round(p[1])-h);
  ctx.drawImage(sheet,0,0,w,H,0,0,w,H);
  ctx.restore();
}

// The street camera handles perspective and the elevation of station platforms.
export function paintStreetWall(ctx,b,width,height,front,primary,night=0,edge){
  const m=materials(b,!front,night);
  if(night)m.window=windowLights(ctx.canvas,b,edge,height);
  m.street=true;m.edge=edge;
  ctx.save();
  ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip();
  wallTexture(ctx,b,width,height,front,primary,m,seeded(b.id),edge);
  ctx.restore();
}

function wallTexture(g,b,w,H,front,primary,m,rng,edge){
  const unit=coreFront(b.id,edge);
  if(!unit)return elevation(g,b,w,H,front,primary,m,rng,edge);
  if(!unit.full){
    // An animated office pane may lie behind a new plaque. Exclude that
    // patch when registering the pane, or it will repaint over the name.
    if(m.window){
      const pane=m.window;
      m.window=(x,y,a,d,...rest)=>{
        if(y+d<H*(unit.y??.65)||unit.rows&&(x+a<w*unit.x||x>w*(unit.x+unit.w)||y>H*(unit.y+unit.h)))
          pane(x,y,a,d,...rest);
      };
    }
    elevation(g,b,w,H,front,primary,m,rng,edge);
  }
  paintCoreFront(g,w,H,m.night,unit,edge);
}
function elevation(g,b,w,H,front,primary,m,rng,edge){
  // These shops face fixed edges of the oriented map footprints. Choosing
  // the largest projected edge would move the storefronts as we walk past.
  const officeBlock=/^(commercial|office|retail|hotel|hospital|medical_centre|school|university)$/.test(b.kind)||
    /technospace|hotel |business |IT park|Siemens|hospital|TechSummit|biz bay|imperia|infotech|bank|shopping/i.test(b.name);
  rect(g,0,0,w,H,m.plaster);
  if(shrineFacade(g,w,H,m,b,front))return;
  if(hillFacade(g,w,H,m,b))return;
  if(paintSite(g,w,H,m,b,primary))return;
  if(imperiaFacade(g,w,H,m,b,front))return;
  if(empireFacade(g,w,H,m,b,front))return;
  if(sumatiFacade(g,w,H,m,b,front))return;
  if(gatewayFacade(g,w,H,m,b,front))return;
  if(bizBayFacade(g,w,H,m,b,front))return;
  if(rajyogFacade(g,w,H,m,b,front))return;
  if(megaplexFacade(g,w,H,m,b,front))return;
  if(iconFacade(g,w,H,m,b,front))return;
  if(tiffinsFacade(g,w,H,m,b))return;
  if(indoreFacade(g,w,H,m,b,front))return;
  if(ranadeFacade(g,w,H,m,b,front))return;
  if(tiaraFacade(g,w,H,m,b,front))return;
  if(emirusFacade(g,w,H,m,b,front))return;
  if(crosswindFacade(g,w,H,m,b,front))return;
  if(m.street&&b.landmark==='amar'&&m.edge===11)return paradigmRear(g,w,H,m);
  if(commerciaFacade(g,w,H,m,b,front))return;
  if(krushnaiFacade(g,w,H,m,b,front))return;
  if(b.id===359567702){m.edge=edge;return snackHouse(g,w,H,m,rng,front);}
  if(b.id===1389631780){
    band(g,0,0,w,H,m.pale,m.sill);
    rect(g,0,0,w,2,'#175348');rect(g,0,H-4,w,4,m.ink);
    for(let u=8;u<w-12;u+=24){
      rect(g,u,6,15,7,m.glass);
      for(let j=0;j<4;j++)rect(g,u,6+j*2,15,1,m.iron);
    }
    if(edge===0||edge===1)restaurantBay(g,0,edge===0?w:Math.round(w*.44),H,m,rng,true);
    return;
  }
  if(b.id===359786462)return aspirations(g,w,H,m,rng,m.edge===undefined?front:m.edge===0);
  if(b.id===359786434)return diningHouse(g,w,H,m,rng,m.edge===undefined?front:m.edge===0);
  const profile=b.frontages?.[edge];
  if(paintDepotWall(g,w,H,m,b,edge))return;
  if(serviceWing(g,w,H,m,b,edge))return;
  if(b.worksite&&paintWorksWall(g,w,H,m,b,profile??{edge}))return;
  if(profile&&!profile.custom){
    if(paintVeerbhadraWall(g,w,H,m,b,profile))return;
    if(paintLandmark(g,w,H,m,b,profile))return;
    const paint=b.landmark==='highstreet'?paintHighStreet:profile.home?paintHomes:paintShops;
    return paint(g,w,H,m,b,profile);
  }
  if(w<20||H<19){
    rect(g,0,0,w/2,H,m.sill);
    for(let i=5;i<H;i+=22)rect(g,2,i,w-4,Math.min(11,H-i),m.wall);
  }else if(b.kind==='train_station')station(g,w,H,m,b,rng);
  else if(b.kind==='stadium'){
    for(let i=3;i<w;i+=22){
      rect(g,i,4,18,H-9,m.iron);rect(g,i+2,6,14,H-14,m.ink);
      for(let y=7;y<H-15;y+=6)rect(g,i,y,18,2,m.sill);
    }
    rect(g,0,3,w,6,m.accent);
  }else if(m.street&&b.landmark==='amar')paradigmStreet(g,w,H,m,rng,front);
  else if(b.landmark==='highstreet')mall(g,w,H,m,rng,b,front);
  else if(officeBlock&&H>39&&w>31)office(g,w,H,m,b,rng,front,primary);
  else apartment(g,w,H,m,b,rng);
  if((m.street&&b.shopRows||primary)&&b.shops?.length&&b.landmark!=='highstreet'&&b.landmark!=='amar'&&H>=30)streetShops(g,w,H,m,rng,b);
  for(let x=2;x<w;x+=7){
    const age=rng()*rng();
    rect(g,x,3,2+age*3,age*H*.26,'#2f1f2916');
    if(!officeBlock&&age>.24)rect(g,x,H-8,3,6,'#46353036');
  }
  for(let j=0;j<w*H/105;j++){
    const x=rng()*w,y=rng()*H;
    rect(g,x,y,1+rng()*2,1,rng()>.5?'#fff7cb1c':'#171e3221');
  }
  rect(g,0,0,w,2,m.glint);rect(g,0,2,w,1,m.wall);
  rect(g,0,3,w,2,'#15203630');rect(g,0,0,1,H,m.wall);
  rect(g,w-1,0,1,H,m.sill);
  const bandH=Math.min(H*.28,38);
  if(!officeBlock&&b.kind!=='train_station'){
    const wash=g.createLinearGradient(0,0,w,0);
    wash.addColorStop(0,'#2823302a');wash.addColorStop(.18,'#dab26a09');
    wash.addColorStop(.68,'#27233503');wash.addColorStop(1,'#30243232');
    rect(g,0,0,w,H,wash);
    for(let u=1;u<w;u+=13){
      const stain=4+Math.round(rng()*12),top=H-Math.floor(rng()*H);
      band(g,u,top,2,stain,'#26170b20','#26170b00');
    }
  }
  band(g,0,H-bandH,w,bandH,'#110f2100','#1513244d');
}
function plantRoom(g,x,y,m,rng,business){
  const h=business?10:14;
  const v=[[x-16,y],[x,y+8],[x+16,y],[x,y-8]];
  const t=v.map(([u,w])=>[u,w-h]);
  slab(g,[[x-16,y],[x,y+8],[x+22,y-1],[x+5,y-8]],'#20172850');
  slab(g,[v[0],v[1],t[1],t[0]],m.pale);
  slab(g,[v[1],v[2],t[2],t[1]],m.iron);
  slab(g,t,m.glint);line(g,t[0],t[1],m.sill);
  if(business){
    for(let k=2;k<15;k+=2){
      line(g,[x-k,y-k/2+7],[x-k,y-k/2+1],m.iron);
      line(g,[x+k,y-k/2+7],[x+k,y-k/2+1],m.ink);
    }
    for(let i=0;i<2;i++){
      const cx=x+(i?5:-5);
      rect(g,cx-4,y-h-2,8,4,m.wall);rect(g,cx-2,y-h-3,4,6,m.wall);
      rect(g,cx-1,y-h-1,2,2,m.sill);
    }
  }else{
    rect(g,x-10,y-8,5,10,m.wall);rect(g,x-9,y-7,3,9,m.iron);
    if(rng()>.4)planter(g,x-3,y+6,m,rng);
  }
}
function tank(g,x,y,m){
  rect(g,x-3,y-1,17,4,'#1f1c2e4d');
  rect(g,x-6,y-10,12,11,m.ink);rect(g,x-4,y,8,2,m.ink);
  for(let k=0;k<4;k++)rect(g,x-5,y-k*3,9,1,m.iron);
  rect(g,x-4,y-10,1,11,m.iron);rect(g,x-4,y-11,8,3,m.wall);
  rect(g,x-2,y-12,5,2,m.ink);
  rect(g,x+5,y-7,4,1,m.pale);rect(g,x+8,y-7,1,9,m.pale);
}
function collector(g,x,y,m){
  slab(g,[[x-15,y],[x,y+8],[x+19,y-1],[x+7,y-8]],'#21182c63');
  for(let i=0;i<3;i++){
    const a=x-15+10*i,b=y-1+5*i;
    slab(g,[[a,b],[a+9,b+4],[a+20,b-6],[a+11,b-10]],m.ink);
    for(let j=1;j<10;j+=3){
      line(g,[a+j,b-j],[a+9+j,b+4-j],j===7?m.sky:m.glass,2);
    }
    line(g,[a+11,b-10],[a+20,b-6],m.glint);
  }
}
// A promenade across the High Street roof follows its long north/south wing.
function terrace(g,m,b,rng,point){
  const at=(x,y,z=0)=>point(b.x+x,b.y+y,b.height+z);
  function deck(x,y,w,d,z,col){
    slab(g,[at(x,y,z),at(x+w,y,z),at(x+w,y+d,z),at(x,y+d,z)],col);
  }
  function hedge(x,y,w,d){
    deck(x,y,w,d,0,m.iron);
    for(let j=0;j<Math.max(w,d);j+=.8){
      const [u,v]=at(x+(w>d?j:0),y+(w>d?0:j));
      for(let i=0;i<10;i++){
        const h=rng()*10;
        rect(g,u+rng()*10-4,v-h,3+rng()*2,2+rng()*3,h>7?m.lime:h>3?m.leaf:m.shade);
      }
    }
  }
  function festoon(x,y){
    const [u,v]=at(x,y);
    rect(g,u,v-28,2,29,m.ink);
    for(let j=0;j<12;j++){
      const [a,k]=at(x,y-j);
      const drop=Math.round(Math.sin(j/12*Math.PI)*7);
      const [nextX,nextY]=at(x,y-j-1);
      line(g,[a,k-28+drop],[nextX,nextY-28+Math.round(Math.sin((j+1)/12*Math.PI)*7)],m.ink);
      if(j%2)continue;
      rect(g,a,k-28+drop,1,3,m.ink);
      if(m.night){
        const bloom=g.createRadialGradient(a,k-25+drop,0,a,k-25+drop,12);
        bloom.addColorStop(0,'#ffcb695b');bloom.addColorStop(1,'#eb955100');
        rect(g,a-12,k-37+drop,24,24,bloom);
      }
      rect(g,a-1,k-25+drop,3,3,m.night?'#ffcf75':m.pale);
      rect(g,a,k-25+drop,1,1,m.glint);
    }
  }
  deck(-31,-40,55,121,0,m.wall);
  deck(26,-42,17,124,0,m.sill);
  for(let row=-38;row<65;row+=24){
    for(let j=-29;j<20;j+=13){
      deck(j,row,11,21,1.2,m.pale);
      for(let k=0;k<10;k++)line(g,at(j+k,row,1.2),at(j+k,row+21,1.2),m.sill);
      if(j===-3)deck(j+3,row,5,21,1.3,m.sky);
    }
    hedge(26,row,1,21);
    for(let k=0;k<4;k++){
      const [x,y]=at(34,row+4+k*5);
      slab(g,[[x-13,y],[x+1,y+6],[x+23,y-4],[x+10,y-10]],'#1f183050');
      rect(g,x-2,y-15,3,16,m.iron);
      rect(g,x-9,y-9,18,4,m.plaster);rect(g,x-8,y-7,16,2,m.wall);
      for(let i=-1;i<=1;i+=2){
        rect(g,x+i*11-3,y-4,6,5,m.pot);rect(g,x+i*11-3,y-7,6,2,m.accent);
      }
      const cloth=(k+row)%3===0?m.pale:m.pot;
      slab(g,[[x-17,y-15],[x-8,y-20],[x,y-24],[x+15,y-18],[x+17,y-13],[x+3,y-8],[x-10,y-10]],cloth);
      slab(g,[[x,y-24],[x+15,y-18],[x+17,y-13],[x+3,y-8]],'#2718294f');
      line(g,[x,y-24],[x-10,y-10],m.glint);
      line(g,[x,y-24],[x+2,y-8],'#f5e7b373');
    }
    hedge(43,row,1,20);
    festoon(43,row+10);festoon(43,row+22);
  }
  hedge(-28,79,69,1);
  if(b.frontages)paintHighStreetDeck(g,b,point,m);
}
function entrance(g,p,q,m,rng,h){
  const at=(t,d,z)=>[p[0]+(q[0]-p[0])*t-d,p[1]+(q[1]-p[1])*t+d*.48-z];
  const pane=(a,b,start,end,z,col)=>slab(g,[at(a,start,z),at(b,start,z),at(b,end,z),at(a,end,z)],col);
  pane(0,1,0,14,0,'#18172750');
  for(let i=0;i<4;i++){
    pane(.26,.74,i*3,(i+1)*3,0,m.sill);
    line(g,at(.26,i*3,0),at(.74,i*3,0),m.glint);
  }
  for(const a of [.2,.8]){
    const [x,y]=at(a,13,0);
    planter(g,x,y,m,rng);planter(g,x+5,y-1,m,rng);
  }
  // Floating cap over narrow vertical fins, between taller tiled corner piers.
  pane(.12,.88,-3,3,h+4,m.glint);
  line(g,at(.12,3,h+3),at(.88,3,h+3),m.pale,3);
  for(const a of [0,.86]){
    pane(a,a+.14,-6,0,h+9,m.glint);
    slab(g,[at(a,0,h),at(a+.14,0,h),at(a+.14,0,h+9),at(a,0,h+9)],m.pale);
    slab(g,[at(a+.14,-6,h+9),at(a+.14,0,h+9),at(a+.14,0,h),at(a+.14,-6,h)],m.sill);
    for(let k=0;k<3;k++){
      const z=h-9-k*6;
      pane(a,a+.11,0,5,z,m.glint);
      line(g,at(a,5,z-1),at(a+.11,5,z-1),m.iron,2);
    }
  }
  for(const [z,d] of [[21,5],[56,11]]){
    pane(.115,.885,0,d,z,m.sill);
    for(let i=1;i<12;i++)line(g,at(.115+i*.064,0,z),at(.115+i*.064,d,z),'#63504036');
    slab(g,[at(.115,d,z),at(.885,d,z),at(.885,d,z-4),at(.115,d,z-4)],m.pale);
    line(g,at(.115,d,z),at(.885,d,z),m.glint);
    line(g,at(.115,d,z-4),at(.885,d,z-4),m.night?m.glow:m.iron);
  }
}
function roofDetails(g,v,b,m,rng,l,t,w,h){
  const business=/^(commercial|office|hospital|hotel|school)$/.test(b.kind);
  const count=Math.min(26,Math.max(1,Math.round(w*h/14100)));
  const lots=[];
  // Test each base against the projected roof so fixtures never hang off a corner.
  path(g,v);
  for(let i=0;i<count*3&&lots.length<count;i++){
    const u=Math.round(l+w*(i ? .08+rng()*.84 : .36+rng()*.28)),a=Math.round(t+h*(i ? .09+rng()*.82 : .39+rng()*.22));
    if(!g.isPointInPath(u-20,a)||!g.isPointInPath(u+20,a)||
       !g.isPointInPath(u,a-14)||!g.isPointInPath(u,a+14))continue;
    if(lots.some(([x,y])=>Math.abs(x-u)+2*Math.abs(y-a)<51))continue;
    lots.push([u,a,lots.length]);
  }
  lots.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,i] of lots){
    g.save();g.translate(x,y);
    const k=(i+b.id)%8;
    slab(g,[[-16,1],[6,-10],[34,-4],[16,6]],'#3128383f');
    if(k===0||(!business&&k===5)){
      g.scale(1.42,1.42);
      plantRoom(g,0,0,m,rng,false);
      for(let p=0;p<2;p++){
        rect(g,5+p*3,-9-p*2,2,4,m.ink);
        rect(g,5+p*3,-10-p*2,2,1,m.glint);
      }
      if(i===0){
        rect(g,3,-29,1,14,m.wall);rect(g,-1,-25,10,1,m.iron);
        rect(g,3,-30,2,2,m.night?'#ff7255':m.pot);
      }
    }else if(k===1||k===4)collector(g,0,0,m);
    else if(!business&&k===6){
      // Drying lines, terracotta pots and a shaded roof shelter.
      rect(g,-14,-19,1,19,m.wall);rect(g,14,-7,1,19,m.wall);
      line(g,[-14,-18],[14,-6],m.ink);
      for(let j=0;j<4;j++){
        rect(g,-13+j*6,-17+j*2.6,5,j%2?7:10,[m.pot,m.pale,m.accent,m.sky][j]);
        rect(g,-13+j*6,-17+j*2.6,5,1,m.sill);
        planter(g,-18+j*6,1+j*3,m,rng);
      }
    }
    else if(business){
      line(g,[-25,3],[0,-10],m.iron,3);line(g,[-25,2],[0,-11],m.glint);
      plantRoom(g,-8,-4,m,rng,true);plantRoom(g,9,5,m,rng,true);
    }else{
      tank(g,-8,-4,m);tank(g,7,4,m);
      line(g,[-17,-1],[-10,2],m.pale,2);
    }
    g.restore();
  }
}
function roof(g,v,b,night,rng,point){
  if(shrineRoof(g,v,b,night,point))return;
  if(hillRoof(g,v,b,night))return;
  const m=materials(b,false,night);
  const x=v.map(p=>p[0]),y=v.map(p=>p[1]);
  const l=Math.min(...x),t=Math.min(...y),w=Math.max(...x)-l,h=Math.max(...y)-t;
  const station=b.kind==='train_station',stadium=b.kind==='stadium';
  g.save();path(g,v);g.clip();
  rect(g,l-1,t-1,w+2,h+2,m.sill);
  const steel=station||stadium||b.kind==='roof'||b.kind==='shed'||b.veerbhadra&&!b.veerbhadraRoof.plots.length;
  const detailed=(b.frontages||b.landmark==='amar')&&!steel&&b.landmark!=='highstreet';
  if(steel){
    for(let i=l-h*2;i<l+w;i+=6)line(g,[i,t],[i+2*h,t+h],m.pale,3);
    if(stadium)for(let i=l-h*2;i<l+w;i+=33)line(g,[i,t],[i+2*h,t+h],m.accent,5);
  }else{
    const finish=[m.sill,m.pale,m.iron,m.plaster,m.accent][Math.abs(b.id)%5];
    band(g,l,t,w,h,m.iron,m.sill);
    g.save();g.globalAlpha=.56;
    band(g,l,t,w,h,b.landmark?m.sill:finish,b.landmark?m.pale:finish);g.restore();
    for(let k=0;k<w*h/1100;k++){
      const dx=l+rng()*w,dy=t+rng()*h;
      rect(g,dx,dy,5+rng()*20,1+rng()*3,'#3d272010');
    }
    for(let i=l-h*2;i<l+w+h*2;i+=36){
      line(g,[i,t],[i+2*h,t+h],'#352b261d');
      line(g,[i,t],[i-2*h,t+h],'#352b261d');
    }
    for(let j=0;j<w*h/105;j++)rect(g,l+rng()*w,t+rng()*h,1+rng()*4,1,'#39303726');
  }
  path(g,v);g.lineWidth=15;g.strokeStyle='#29222f30';g.stroke();
  path(g,v);g.lineWidth=8;g.strokeStyle='#1b192941';g.stroke();
  path(g,v);g.lineWidth=4;g.strokeStyle=b.landmark?m.glint:m.pale;g.stroke();
  if(b.landmark==='highstreet')terrace(g,m,b,rng,point);
  else if(!steel&&!detailed)roofDetails(g,v,b,m,rng,l,t,w,h);
  g.restore();
  path(g,v);g.lineWidth=1;g.strokeStyle=m.wall;g.stroke();
  if(detailed&&!paintNeighbourRoof(g,v,b,m,point)){
    g.save();path(g,v);g.clip();
    roofDetails(g,v,b,m,rng,l,t,w,h);g.restore();
  }
}
export function drawBuilding(ctx,b,point,night=0){
  const base=b.poly.map(([x,y])=>point(x,y));
  if(base.length<3)return;
  const rng=seeded(b.id);
  const h=facadeHeight(b);
  const edges=base.map((p,i)=>[p,base[(i+1)%base.length]]);
  const winding=edges.reduce((sum,[[u,v],[x,y]])=>sum+u*y-v*x,0);
  const faces=edges.filter(([p,q])=>(p[0]-q[0])*winding>0);
  if(winding>0)for(const edge of faces)edge.reverse();
  faces.sort(([a,b],[c,d])=>a[1]+b[1]-c[1]-d[1]);
  ctx.save();
  if(b.kind==='train_station'){
    const m=materials(b,true,night);
    for(const [p,q] of faces){
      const n=Math.ceil((q[0]-p[0])/90);
      for(let i=0;i<n;i++){
        const x=p[0]+(q[0]-p[0])*(i+.5)/n,y=p[1]+(q[1]-p[1])*(i+.5)/n;
        const depth=stationClearance+2;
        rect(ctx,x-4,y-depth,8,depth,m.iron);rect(ctx,x-4,y-depth,4,depth,m.pale);
        rect(ctx,x-9,y-depth-1,18,8,m.sill);
      }
    }
  }
  let best=0,main;
  for(const [p,q] of faces){
    const weight=(q[0]-p[0])*(p[1]<q[1]?1.35:1);
    if(weight>best){best=weight;main=p;}
  }
  for(const [p,q] of faces){
    const i=base.indexOf(p);
    paintFace(ctx,p,q,b,p===main,night,rng,winding>0?base.length-1-i:i);
    frontage(ctx,p,q,b,p===main,night,rng);
  }
  roof(ctx,base.map(([x,y])=>[x,y-h]),b,night,seeded(b.id+101),point);
  if(b.landmark==='highstreet')upperArcade(ctx,b,point,materials(b,false,night),rng);
  if(b.landmark==='amar'){
    const entry=faces.find(([p,q])=>p[1]<q[1]&&q[0]-p[0]>50);
    if(entry)entrance(ctx,entry[0],entry[1],materials(b,false,night),rng,h);
  }
  ctx.restore();
}
