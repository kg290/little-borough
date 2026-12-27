import {paintStreetWall,shopAt} from './baner-buildings.js';
import {coreFront,coreName} from './baner-core-fronts.js';
import {animateBuilding} from './baner-window-light.js';
import {shrineHeights,shrineRoofCut} from './baner-shrines.js';
import {siteName,sites} from './baner-sites.js';
import {crosswindRoofCut} from './baner-crosswind.js';
import {commerciaRoofCut} from './baner-commercia.js';
import {imperiaRoofCut} from './baner-imperia.js';
import {sumatiRoofCut} from './baner-sumati.js';
import {viewAxes,viewTurn,overheadOpacity} from './baner-camera.js';
import {cache,surface} from './baner-canvas.js';
import {clamp,exterior,metroHeight} from './baner-world.js';

// Trim the texture and its hit area together. The gap above each parapet
// must show whatever is actually behind it, including the moving night sky.
function roofCut(id,i){
  if(shrineHeights[id])return shrineRoofCut(id,i);
  if(sites[id]?.roofCut)return sites[id].roofCut(i);
  if(id===359567485&&i===0)return u=>Math.min(3,Math.floor(5*((u*144-72)/26)**2))/64;
  if(id===359719372&&i===2)return u=>u>10/85&&u<75/85?10/114:0;
  if(id===1462856901&&i===0)return u=>(15-Math.floor(u*15))/167;
  if(id===359786503&&i===0)return u=>(12-Math.floor(u*12))/173;
  return imperiaRoofCut(id,i)||sumatiRoofCut(id,i)||crosswindRoofCut(id,i)||commerciaRoofCut(id,i);
}

// Directed edges keep the exterior on the camera side. Store the camera axes
// once per footprint. Only translation changes while crossing the city.
function edges(b){
  const points=exterior(b.poly);
  const faces=[];
  for(let i=0;i<points.length;i++){
    const [x,y]=points[i],[u,v]=points[(i+1)%points.length];
    const width=Math.hypot(u-x,v-y);
    if(width<.1)continue;
    faces.push({i,x,y,u,v,width,front:Math.abs(u-x)>Math.abs(v-y),cut:roofCut(b.id,i)});
  }
  // A projecting upper bay has its own depth. Use the same section of
  // wall art and the same hit coordinates, with pavement clear underneath.
  for(const [[x,y],[u,v],i,left,right,top,bottom] of sites[b.id]?.bays||[]){
    const wall=faces.find(e=>e.i===i);
    if(wall)faces.push({...wall,x,y,u,v,bay:{left,right,top,bottom}});
  }
  return faces;
}

const detailedWalls=new Set([...Object.keys(shrineHeights).map(Number),1389330264,1379102888,1389631778,1389631779,1389330265,1389330272,359567515,1483440484,1389330286,358553556965]);
const signedEdge={
  359567702:3,1389631780:0,
  1389330294:1,359719405:0,1122248413:2,
  652379168:10,652379169:7,359770208:8,359770248:2,359567759:11,654020977:1,359931898:0,359719218:2,
  652379167:0,359567485:0,359786387:2,1429718506:2,[-611]:0,359567616:0,
  1462856918:2,1462856903:0,1462856904:0,1482855408:0,359924624:0,
  359786407:0,1462856901:0,359786503:0,359719372:2,1124059143:3,359719140:2,359719368:1
};
// Use the drawing coordinates of the actual shop bays. On a corner or a
// blank side wall fall back to the building directory.
export function storeName(id,edge,u,v){
  const unit=coreFront(id,edge);
  const tenant=unit&&coreName(unit,u,v);
  if(tenant)return tenant;
  if(sites[id])return siteName(id,edge,u,v);
  if(id===359786434&&edge===0)return 'Davangiri Loni Dosa';
  if(id===1482855408&&edge===0){
    if(u>.175&&u<.825&&v>=15/89&&v<29/89)return 'Spiceflix Restaurant';
    if(v>=47/89)return 'Taste of Indore';
  }
  if(id===359567702){
    if(edge===3&&u>=.08&&u<.68&&v>.22)return 'Food Farmaish';
    if(edge===0&&v>.45||edge===3&&u>=.68&&v>.48)return 'Antara Snacks';
  }
  if(id===1389631780&&(edge===0||edge===1&&u<.44))return 'Upsouth';
  if(id===359786462&&edge===0){
    const y=v*134;
    if(y>=90&&y<107)return "Annie's Bar and Kitchen";
    if(y>=76)return 'Interior Company';
    if(u>.52&&y>=23&&y<40)return 'digiCloud';
  }
  if(id===359567759){
    // Signs sit on the two piers. A tap between them still enters the lobby.
    const y=v*196;
    if(edge===0){
      if(u<.16&&y>113&&y<134)return 'Amar Paradigm';
      if((u<.16||u>.84)&&y>163&&y<182)return 'Syngenta India';
    }
    if(edge===11&&u>.18&&u<.66&&v>.82&&v<.92)return 'Amar Paradigm · Rear entrance';
    if(edge===13||edge===16){
      if(y>7&&y<20)return 'FlytBase Labs';
      if(y>=20&&y<33)return 'ALTEN';
      if(y>62&&y<84)return 'Mylab Discovery Solutions';
      if(y>88&&y<107)return '315Work Avenue';
      if(y>110&&y<126||y>161&&y<177)return 'Syngenta India';
    }
  }
  if(id===1389330264){
    if(edge===3&&v>=202/266)return 'Fabindia';
    if(edge===2&&u>=.79&&u<=.97&&v>=39/266&&v<199/266){
      return ['VCN Coworking','Femcare Fertility','Organic India Store','Fabindia'][Math.floor((v*266-39)/40)];
    }
  }
  if(id===1379102888){
    if(edge===2&&v>=.12&&v<.24&&u<.38)return 'Mitra The Quarter Bar';
    if(edge===2&&v>.885&&u>.28&&u<.71)return 'Mitra The Quarter Bar';
    if(edge===2&&v>=190/314)return u<.41?'Dynamic Distributors':'Wooden Street';
    if(edge===3&&v>=190/314&&v<=252/314)return 'Wooden Street';
  }
  if(id===358553556965){
    if(edge===0&&v>=.51&&v<.63)return 'Modi Square';
    if(edge===3&&u>.52&&u<.97&&v>.5&&v<.69)return 'Ellipsa Fitness Studio';
    if(edge===0&&u>.62&&u<.95&&v>.63&&v<.8)return 'Ellipsa Fitness Studio';
    if((edge===0||edge===3)&&v<.5||edge===0&&u>=.22&&u<=.62)return 'Maratha Samrat';
  }
  if(id===359719218&&edge===2&&v>=.5&&(v<=.68||u>.33&&u<.67))return 'Mindseed Preschool & Daycare';
  if(id===654020977&&edge===1){
    if(v<35/165)return 'Spice Factory';
    if(v>=83/165&&v<107/165&&u<.43)return 'FlexifyMe';
    if(v>=107/165&&v<131/165)return 'Kidz Avenue';
    if(v>=131/165)return u<59/108?"Men's Avenue":'Zeqon';
  }
  if(id===359931898){
    if(edge===0&&(v<.1||v>.59))return 'Way Down South';
    if((edge===0&&u<.13||edge===3&&u>.87)&&v>=33/144&&v<=114/144)return 'Way Down South';
  }
  if(id===652379169&&edge===7){
    const x=u*207,y=v*320;
    if(y>=260)return 'Croma';
    if(x>=113&&x<189&&y>=31&&y<45)return 'MOC Cancer Care';
    if(x>=17&&x<79&&y>=197&&y<210)return 'Tata AIA Life Insurance';
  }
  if(id===652379169&&edge===6&&u>=3/125&&u<70/125&&v>=263/320)return 'The Boardroom';
  if(id===359770208&&edge===8){
    const x=u*250,y=v*196;
    if(y>=54&&y<62)return 'Baner Biz Bay';
    if(x>=60&&x<117&&y>=98&&y<106)return 'Cloud Intellect';
    if(x>=173&&x<205&&y>=76&&y<84)return 'Nilon’s';
    if(x>=131&&x<193&&y>=120&&y<128)return 'CrelioHealth';
    if(y>=143){
      if(x<68)return y<160?'Anura Wellness':'CSB Bank';
      if(x<135)return y<160?"Marathi Bana":'Canara Bank';
      if(x<153&&y>=147&&y<=190)return 'We Idli Wale';
      if(x>=153&&x<175&&y>=165)return 'B-102 · Film studio';
      if(x>=180&&x<217)return y<160?'Small Wonder Kids Clinic':'La Chérie';
      if(x>=217&&y>=158)return 'Thorat’s Baarbeque Misal';
    }
  }
  if(id===652379168&&edge===10){
    const x=u*206,y=v*144;
    if(x>=32&&x<106&&y>=9&&y<22)return 'Nova IVF';
    if(x>=124&&x<180&&y>=9&&y<22)return 'Machu Tattoo & Piercing Studio';
    if(x>=20&&x<118&&y>=106)return 'Equitas Small Finance Bank';
    if(x>=30&&x<108&&y>=57&&y<75)return 'MystyQ Spa';
    if(x<16&&y>=7&&y<19)return 'Gargi Inn';
    if(x>=128&&x<181&&y>=101)return 'Ellora Pride';
  }
  if(id===359567489&&(edge===0||edge===1)){
    const x=edge===0?u*93:93+u*107;
    if(v<.28)return 'Workflo by OYO';
    if(v>=.77)return x<62?'SBI InTouch':x<133?'Ola':'IndusInd Bank';
    if(v>.7)return 'State Bank of India · RACPC III';
  }
  if(id===1462856919&&edge===2&&v>.64)return 'Bluestone';
  if(id===1462856902&&edge===2&&v>.85&&u<.36)return 'iSprout';
  if(signedEdge[id]!==edge)return;
  switch(id){
    case 1389330294:
      if(v>=44/203&&v<63/203&&u>.10&&u<.9)return 'Marvex Fitness Baner';
      if(v>=117/203&&v<138/203&&u>.08&&u<.92)return 'De Dana Dan Restaurant Baner';
      if(v>=167/203)return 'Atithi Pure Veg';
      return '45 Baner Street Raichandani';
    case 359719405:
      if(v<.12&&u<.2)return 'IDeaS';
      if(v<.12&&u>.36&&u<.65)return 'Sodales Labs India';
      return v>.66?'DMart':'Amar Megaplex';
    case 1122248413:if(v>101/147)return "Domino's";break;
    case -611:return u<.5?'Kolhapuri Khanaval':'Paramhans Pure Veg';
    case 359567616:return 'Bottle Story';
    case 1429718506:
      if(v>=290/336){
        if(u<.25)return 'Max';
        if(u>=182/380&&u<221/380)return 'Silvostyle';
      }
      return 'La Commercia';
    case 652379167:
      if(v>=282/315)return u<88/273?'Irani Cafe':u<139/273?'Baokin':u<169/273?'Yana Sizzlers & Wok':u<204/273?'Emirus':'1BHK Superbar';
      if(v>=258/315&&u>.4&&u<.6)return 'Yana Sizzlers & Wok';
      return 'Emirus';
    case 359567485:
      return v<.5?'Krushnai':['Sugarcane juice','Maruti Mobile','Bake Time Cake Shop','Ishwari Optical','Titan Royal Time','Agastya Pav Bhaji & Misal Pav'][Math.min(5,Math.floor(6*u))];
    case 359786387:
      if(v>=53/84){
        if(u<44/160)return 'Crompton';
        if(u>=56/160&&u<108/160)return u<82/160?'Finolex':'Cut & Beard';
        if(u>=134/160)return 'Vishal Xerox';
      }
      return 'Jagannath Krupa Sadan';
    case 1462856918:
      return u<42/193?'Parihar Cycles':u<75/193?'Hotel Sasarwadi Mutton Khanawal':
        u<109/193?'7A Detailing':u<150/193?'Toy House':'Nisarg Misal';
    case 1462856904:return u<26/105?'Balaji Mobile':u<67/105?'Traya Hairloss Solutions':'Baner Pharma';
    case 359924624:if(v>.62)return 'Kool Look';break;
    case 359786407:if(v>.37)return 'Girija Jewellers';break;
    case 1462856901:if(v>.42)return v<101/167?'Bello by Livspace':'P. N. Gadgil Exclusive';break;
    case 359786503:if(v>.52)return v<.74?'AccioJob':'Punjab National Bank';break;
    case 359719372:if(v>.22)return v<75/114?'HDFC Life':u<44/85?'Pizza Hut':'KFC';break;
    case 359719140:
      if(v<22/147)return 'Stats Rooftop Sports Lounge';
      if(v<50/147)return 'HR Remedy India';
      if(v<78/147)return '0 to 9 Women’s Care & Fertility Center';
      if(v<108/147)return u<.47?'Strongbones Orthopaedic Clinic':'The Gastro Clinic';
      return u<.324?'Simply Awesome Miss-N-Mr':u<.667?'Tattoos 1960':'Goan Canteen';
    case 359719368:
      if(v<.13&&u<.52)return 'Sangriya Developers';
      if(v>.21&&v<.34&&u<.27)return 'Dental Inn';
      if(v>.52&&v<.73&&u>.5)return 'Dr Batra’s';
      if(v>=.73)return u<42/129?'Shree Sagar':u<85/129?'Apollo Pharmacy':'Inner Casuals';
  }
}

// Geometry only needs a new texture when the window lighting changes band.
export const wallLight=night=>night>.72?1:night>.27?.5:0;

// Keep depth sorting authoritative. A post, shrub or parked vehicle can be
// skipped only if an opaque facade already covers its entire projection.
// Leave a couple of pixels around silhouettes for outlines and rounding.
export function behindFacades(cam,solid){
  const {w,center,focal,horizon,near,project}=cam;
  return (x,y,radius,height,below=0)=>{
    const [u,v,d]=project(x,y);
    if(d-radius<=near)return false;
    const k=focal/(d-radius),drift=radius/(d-radius);
    const wide=k*radius+drift*Math.abs(u-center)+2;
    const extra=drift*Math.abs(v-horizon)+2;
    const top=v-extra-k*height,bottom=v+extra+k*below;
    const end=Math.min(w,Math.ceil(u+wide));
    for(let j=Math.max(0,Math.floor(u-wide));j<end;j++){
      const wall=solid[j];
      if(!wall||wall.opacity!==1||wall.depth>=d-radius||wall.top>top||wall.bottom<bottom)return false;
    }
    return true;
  };
}

// Interpolate 1/depth and texture position/depth along the projected wall.
// A column has one depth from pavement to roof, so it can be sorted with
// the actors, trees and vehicles without splitting the sprite artwork.
export function streetWalls(){
  const textures=cache(13500000);
  const geometry=new WeakMap();
  const lighted=new Set();
  function animate(s){
    for(const image of lighted)animateBuilding(image,s);
  }
  let hits=[];
  const hit=(u,v)=>hits[Math.floor(u)]?.find(h=>v>=h.top+h.trim&&v<h.bottom&&h.opacity>.5);
  const pick=(u,v)=>hit(u,v)?.face.b;
  function storefront(u,v){
    const h=hit(u,v);
    if(!h)return;
    const {b,edge}=h.face,t=(v-h.top)/(h.bottom-h.top);
    const y=edge.bay?edge.bay.top+(edge.bay.bottom-edge.bay.top)*t:t;
    return storeName(b.id,edge.i,h.u,y)??(!sites[b.id]&&!shrineHeights[b.id]?shopAt(b,edge.i,edge.width,h.u,y):undefined);
  }
  function collect(cam,buildings,s,queue){
    const {w,h,eye,origin,right,focal,horizon,center,far,near,distance}=cam;
    const night=wallLight(s.night);
    lighted.clear();
    const solid=new Array(w);
    hits=Array.from({length:w},()=>[]);
    for(const b of buildings){
      if(!geometry.has(b))geometry.set(b,edges(b));
      const base=b.kind==='train_station'?metroHeight-2.3:0;
      const roof=base?Math.max(b.height,metroHeight+5.5):b.height;
      let primary=null,span=0;
      // Continuous steering changes the view every frame. Keep oriented
      // footprints and bay metadata, reproject only the visible vertices.
      const faces=geometry.get(b);
      if(faces.bearing!==viewTurn){
        for(const edge of faces){
          const [r,d]=viewAxes(edge.x,edge.y),[u,v]=viewAxes(edge.u,edge.v);
          edge.r=r;edge.d=d;edge.dr=u-r;edge.dd=v-d;
        }
        faces.bearing=viewTurn;
      }
      for(const edge of faces){
        const r=edge.r-right,d=edge.d-origin,dr=edge.dr,dd=edge.dd;
        if(d*dr<=r*dd||Math.max(d,d+dd)<near||Math.min(d,d+dd)>far)continue;
        const a=d<near?(near-d)/dd:0,z=d+dd<near?(near-d)/dd:1;
        const l=1/(d+a*dd),m=1/(d+z*dd);
        const x=center+(r+a*dr)*l*focal,y=center+(r+z*dr)*m*focal;
        const first=Math.max(0,Math.round(x)),end=Math.min(w,Math.round(y));
        if(first>=end)continue;
        // Only cut walls between the camera and the player. A shop seen
        // along the pavement can be closer than the player on one end.
        const obstructs=!base&&(d-distance)*dr<=r*dd;
        const clearance=Math.max(x-center,center-y,0)*distance/focal;
        const cutaway=obstructs?clamp((2.4-clearance)/1.25,0,1):0;
        // A grazing wall clipped at the near end can otherwise leave a
        // detached sliver over the opposite pavement. Fade the last corner
        // with the rest of that wall, preserving full faces beside the player.
        const farEnd=Math.max(d,d+dd)/distance,nearEnd=Math.min(d,d+dd)/distance;
        const corner=base?1:clamp(Math.max((farEnd-.65)/.15,(nearEnd-.38)/.08),0,1);
        if(!corner)continue;
        const face={b,edge,base,roof};
        if(!edge.bay&&y-x>span){primary=face;span=y-x;}
        const upper=edge.bay?roof-edge.bay.top*(roof-base):roof;
        const lower=edge.bay?roof-edge.bay.bottom*(roof-base):base;
        for(let col=first;col<end;col++){
          const t=(col+.5-x)/(y-x),inv=l+(m-l)*t;
          const depth=1/inv;
          if(depth>far)continue;
          const top=Math.round(horizon+(eye-upper)*inv*focal);
          const bottom=Math.round(horizon+(eye-lower)*inv*focal);
          if(top>=h||bottom<=0)continue;
          // Cut away the near side of a building if the chase camera backed
          // through it. Keep the character and the first few steps visible.
          // Elevated stations clear the player even when directly overhead.
          let opacity=cutaway&&depth<distance+1?
            1-cutaway*clamp(1-(Math.abs(col-center)/center-.18)*2.4-(depth-distance)*.07,0,1):1;
          // When the camera grazes an outside corner, the edge can project
          // down the middle of the screen without crossing the player ray.
          if(!base&&depth<distance*.61)opacity*=clamp((depth/distance-.46)/.15,0,1);
          if(base)opacity*=overheadOpacity(cam,col,depth);
          opacity*=corner;
          if(opacity<.01)continue;
          const pos=(a*l+(z*m-a*l)*t)*depth;
          const u=edge.bay?edge.bay.left+(edge.bay.right-edge.bay.left)*pos:pos;
          const trim=edge.cut?Math.round(edge.cut(u)*(bottom-top)):0;
          hits[col].push({face,depth,top,bottom,u,opacity,trim});
        }
      }
      if(primary)primary.main=true;
    }
    for(let x=0;x<w;x++){
      const column=hits[x];
      column.sort((a,b)=>a.depth-b.depth);
      let covered=h;
      for(const strip of column){
        const {face,depth,bottom,u,opacity,trim}=strip;
        const top=strip.top+trim;
        if(top>=covered)continue;
        const {edge,b,base}=face;
        if(!face.image){
          const profile=b.frontages?.[edge.i];
          const stable=profile&&!profile.custom;
          const key=b.id+'/'+edge.i+'/'+night+'/'+(stable?profile.main:!!face.main);
          face.image=textures(key,()=>{
            // Reserve the larger textures for hand-drawn façades and small signs.
            const density=coreFront(b.id,edge.i)||detailedWalls.has(b.id)||signedEdge[b.id]===edge.i||b.id===652379169&&edge.i===6||
              sites[b.id]||b.veerbhadra||b.id===359924556||
              stable&&(profile.shops.length||profile.main&&profile.name||b.landmark==='highstreet')?14:stable?9:7;
            const im=surface(clamp(Math.round(edge.width*density),2,1536),clamp(Math.round((face.roof-base)*density),2,768));
            paintStreetWall(im.getContext('2d'),b,im.width,im.height,edge.front,!!face.main,night,edge.i);
            return im;
          });
          if(night)lighted.add(face.image);
        }
        const im=face.image;
        const sy=Math.max(0,top),end=Math.min(bottom,covered,h);
        const haze=clamp((depth-23)/(far-23),0,1);
        queue.push({depth,image:im,x,tex:clamp(Math.floor(u*im.width),0,im.width-1),top,bottom,
          crop:edge.bay?Math.round(edge.bay.top*im.height):trim?Math.round(trim*im.height/(bottom-strip.top)):0,
          stop:edge.bay?Math.round(edge.bay.bottom*im.height):im.height,
          opacity,haze:haze*(s.rain?1:.80),sy,end});
        if(!base&&!edge.bay&&opacity===1){
          solid[x]??=queue[queue.length-1];
          covered=Math.max(0,top);
        }
        if(!covered)break;
      }
    }
    return behindFacades(cam,solid);
  }
  return {collect,pick,storefront,animate,depthAt:(x,y)=>hit(x,y)?.depth??Infinity};
}

export function paintColumn(c,item,fog){
  const {image,x,tex,top,bottom,opacity,haze,sy,end}=item;
  c.globalAlpha=opacity;
  const crop=item.crop||0;
  c.drawImage(image,tex,crop,1,(item.stop??image.height)-crop,x,top,1,bottom-top);
  if(haze>.01){
    c.globalAlpha=opacity*haze;c.fillStyle=fog;c.fillRect(x,sy,1,end-sy);
  }
  c.globalAlpha=1;
}
