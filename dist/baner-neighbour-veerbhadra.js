// Veerbhadra Nagar Road. Street View (Dec 2024 and 2026) informed the low south
// frontage and the salon opposite. The dimensions and rear yards are
// estimates. Signs are part of the artwork, not new destinations.
import {compound,face,fixtures} from './baner-neighbour-details.js';
import {label} from './baner-west.js';

// Local metres parallel and perpendicular to OSM way 103404719. Positive
// u points east, v runs south. The kerbs are at v = +/-4.
const length=Math.hypot(77.6,18.3),c=77.6/length,s=-18.3/length;
const x0=-20,y0=290.6+37.8*s/c;
const dir=(u,v)=>[u*c-v*s,u*s+v*c];
const pt=(u,v)=>[x0+u*c-v*s,y0+u*s+v*c];
const outline=(x,y,w,d)=>[pt(x,y+d),pt(x+w,y+d),pt(x+w,y),pt(x,y)];
const kitchen=-7110,shed=-7111,utility=-7112,salon=359924556;
const garage=-7113,store=-7114,post=-7115;
const row=[
  [kitchen,-12.5,10.4,16,10.6,4.65],
  [shed,-39.4,13.5,21.6,12.8,5.1],
  [utility,5.7,11.9,8.4,8.1,4.2]
];
const plot=(kind,u,v,w,d,seed)=>({kind,x:x0*c+y0*s+u,y:y0*c-x0*s+v,w,d,seed});

export function prepareVeerbhadra(map){
  if(!map.roads?.some(r=>r.id===103404719))return;
  for(const [id,u,v,w,d,height] of row){
    if(map.buildings.some(b=>b.id===id))continue;
    const [x,y]=pt(u+w/2,v+d/2),plots=[];
    if(id===utility)plots.push({...plot('tanks',u+1,v+1.05,6.3,4.65,147),pale:true});
    if(id===kitchen)plots.push(plot('ducts',u+2,v+5,5.2,4,43),plot('skylight',u+9,v+3,5,3.7,12));
    map.buildings.push({id,x,y,height,poly:outline(u,v,w,d),kind:'commercial',name:'',
      inferred:true,veerbhadra:true,veerbhadraRoof:{c,s,plots}});
  }
  // Behind the hoarding the two service roofs follow the yard, not the
  // diagonal road. Keep the loading side of the longer roof open to view.
  for(const [id,l,t,w,d,height] of [
    [garage,-69,330,12.2,28.4,5.3],[store,-52,363,29.5,7,4.2],[post,-68.4,301.4,4.9,6.4,3.2]
  ]){
    if(map.buildings.some(b=>b.id===id))continue;
    const poly=[[l,t+d],[l+w,t+d],[l+w,t],[l,t]];
    map.buildings.push({id,x:l+w/2,y:t+d/2,height,poly,kind:'commercial',name:'',
      inferred:true,veerbhadra:true,veerbhadraRoof:{c:1,s:0,plots:[]}});
  }
}

// The lane between the corrugated workshop and the kitchens stays open.
export const veerbhadraWalls=[
  [-45,9,-45,30,'mesh'],[-45,30,-17.3,30,'divider'],[-17.3,30,-17.3,17,'divider'],
  [-44.9,9,-38,9,'divider'],[-36,9,-31,9,'divider'],[-24,9,-19,9,'divider'],
  [-12.8,22,-12.8,26,'mesh'],[-12.8,26,19,26,'stoneMesh'],[19,26,19,15,'mesh'],
  [19,15,23,15,'divider'],[23,15,23,11,'divider'],
  [-40,-11,-40,-18,'planter'],[-18,-15,-6.6,-15,'stoneMesh'],[11,-13,16,-13,'rail']
].map(([a,b,u,v,kind])=>[pt(a,b),pt(u,v),kind]);

const cars=[
  [-17.4,7.5,1,0,20,'car'],[-10.8,7.35,.6,-.8,9],[-9.1,7.39,.6,-.8,10],
  [-7.3,7.37,.45,-.89,14],[2,7.29,.45,-.89,4],[4.2,7.43,.68,-.74,6],
  [11,7.54,-.55,-.84,3],[-27,-8.6,.6,.8,6],[-25,-8.65,.6,.8,1]
].map(([u,v,a,b,id,kind])=>[...pt(u,v),...dir(a,b),id,kind]);
const trees=[
  [-6.5,-7.9,1.52,'palm'],[-14.6,-9.3,1.74],[-32.6,-8.7,1.67],
  [-38.5,-13.2,1.55,'blossom'],[-39,-7.4,1.49],[-11,-16.4,1.43],
  [12.7,-8.7,1.49],[16.1,-14.6,1.54,'sparse'],[22.8,-6.7,1.18],
  [-42,15,1.18],[-43.2,25.8,1.46],[-29,28.2,1.4,'palm'],[-10.7,24,1.24],
  [-18.9,28.3,.96,'blossom'],[.1,24.2,.79,'palm'],[16.4,24.1,.68,'cycad'],
  [6.4,39,1.07,'blossom'],[13,36,.92,'scrub'],[17.1,36.9,1.08,'palm'],
  [8.5,24,.82,'bush'],[11.2,24,.91,'scrub'],[16.8,20.9,.94,'bush'],[17.8,17,.76,'scrub'],
  [-38,11.9,.71,'scrub'],[-34,10.3,.86,'bush'],[-22.2,10.5,.84,'scrub'],
  [-12.9,9.9,1.03,'pot'],[4,10.1,1.14,'pot'],[22.1,13,.73,'scrub']
].map(([u,v,k,kind])=>[...pt(u,v),k,kind]);
const poles=[-35.8,-13.5,8,22.6],truck=[17.5,9.6],cart=[24.6,7.6];
const street={walls:veerbhadraWalls,cars,trees,seed:751,lamps:[pt(-23,-7.1),pt(13,-7)]};
const solid=([u,v],w,d)=>({poly:outline(u-w/2,v-d/2,w,d)});
const stock=[
  ...fixtures(street),solid(truck,6.3,2.64),solid(cart,2.64,1.46),
  solid([-33.15,11.5],4,1.4),solid([-21.15,11.6],3.8,1.55)
];
export const veerbhadraFixtures=[...stock,...poles.map(u=>solid([u,6.5],.28,.28))];

export function veerbhadraGround(view,brush){
  if(view.left>10||view.right< -69||view.top>325||view.bottom<261)return;
  const {line,slab,path}=brush;
  slab(...outline(-45,5.85,63.8,22),'#b097738d');
  slab(...outline(-44.6,8.84,27.3,20.4),'#aa916e');
  slab(...outline(14,7.1,12.7,6.2),'#b89a76');
  slab(...outline(-12.7,21.2,31.6,4.7),'#87855581');
  slab(...outline(16.3,15.1,2.6,8.8),'#79774278');
  path(...outline(-8.1,21,12.8,2.04),2,11,'#ad9f8e');
  path(...outline(-12.85,6.2,27.5,5.9),6,31,'#b69b84');
  path(...outline(-4.5,-6.9,12,2),2,18,'#ad9081');
  path(...outline(14,8,7.3,4.4),4,7,'#8c887d');
  for(const x of [-28.7,-26.7,-15.8,-13.8]){
    line(pt(x,5.95),pt(x,13.5),'#63493949',2.6);
    line(pt(x+.26,5.95),pt(x+.26,13.5),'#ffe1a344',1.15);
  }
  for(let i=0;i<2;i++){
    const v=9.46+i*.46;
    slab(...outline(-12.5,v,16,.53),i?'#b8ac95':'#988d7c');
    line(pt(-12.5,v),pt(3.5,v),'#eee0cb',1.52);
  }
  for(const {poly} of stock)slab(...poly,'#30241c42');
  slab(...outline(14.5,8.45,6.68,3.25),'#281d1a36');
  for(const [x,y] of trees)slab([x-.72,y-.58],[x+.68,y-.58],[x+.68,y+.56],[x-.72,y+.56],'#4335245e');
  for(const [a,b] of veerbhadraWalls)line(a,b,'#493b354a',3);
}

// Pixel elevations use the physical face index. The left bay of the kitchen
// is east when looking south from the road. Keep this order when orbiting.
export function paintVeerbhadraWall(g,w,h,m,b,profile){
  const id=b.id,edge=profile?.edge??m.edge;
  if(id===salon?edge!==0:!b.veerbhadra)return false;
  const night=m.night>.36,dim=(m.shadow?.17:0)+.61*(m.night||0);
  function tint(n){
    const ch=(i,q)=>Math.round((n>>i&255)*(1-dim)+q*dim);
    return 'rgb('+ch(16,18)+','+ch(8,29)+','+ch(0,53)+')';
  }
  const W=Math.max(8,Math.round((profile?.span||8)*12)),H=Math.round(b.height*12);
  const X=x=>Math.max(0,Math.min(w,Math.round(x*w/W))),Y=y=>Math.max(0,Math.min(h,Math.round(y*h/H)));
  function r(x,y,a,d,ink){
    const l=X(x),t=Y(y),u=X(x+a),v=Y(y+d);
    if(u<=l||v<=t)return;
    g.fillStyle=ink;g.fillRect(l,t,u-l,v-t);
  }
  function sign(text,x,y,width,size){
    const font=Y(size),span=X(x+width)-X(x);
    if(font>=4&&span>=12)label(g,text,X(x+width/2),Y(y),span,font,'#fffae7');
  }
  const ink='#17212c',shadow='#18213559',glint='#f9f4d369';
  const pale=tint(0xfff5dd),stone=tint(0xb6ada2),steel=tint(0x656871),glass=tint(0x4d7487);
  const wall=tint(id===utility?0xf0d58e:id===salon?0xe0c4a2:0xded9c9);
  const light=night?'#ffdf9f':pale,red=night?'#a52524':'#b02420',gold='#f5b332';
  function pane(x,y,a,d){
    r(x,y,a,d,ink);r(x+1,y+1,a-2,d-2,glass);r(x+2,y+1,a-4,3,glint);
    r(x+a*.5-1,y,1,d,ink);r(x-1,y+d,a+2,2,stone);r(x,y+d+2,a,2,shadow);
  }
  function shutter(x,y,width,d){
    r(x,y,width,d,steel);
    for(let j=1;j<d-1;j+=2)r(x+1,y+j,width-2,1,stone);
    r(x+3,y,2,d,shadow);r(x+width*.77,y,4,d,'#fff4e71f');
    r(x,y+d-1,width,2,ink);r(x,y,width,2,shadow);
  }
  r(0,0,W,H,wall);r(0,0,W,2,pale);r(0,2,W,2,shadow);r(0,H-5,W,5,stone);
  if(id===post){
    r(0,2,W,H-6,tint(0xe6d8af));r(0,0,W,3,tint(0x965b44));
    r(0,3,W,3,shadow);r(W-4,2,2,H-4,steel);
    if(edge===3){
      r(9,11,18,H-12,ink);r(10,12,15,H-14,glass);r(20,24,4,1,pale);
      pane(33,12,24,16);
    }else{
      r(W*.44,13,10,8,stone);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)r(W*.44+1+i*3,14+j*2,2,1,ink);
    }
    return true;
  }
  if(id===shed||id===garage||id===store){
    // Open bays reveal corrugated back panels, steel bracing, stacked
    // boards and crates through the gap above the painted half wall.
    const n=Math.max(1,Math.round(W/48)),span=W/n,board=tint(0xb27e50);
    r(0,0,W,H,steel);r(0,7,W,H*.57,ink);
    for(let i=0;i<W;i+=4)r(i,0,2,6,stone);
    for(let j=0;j<n;j++){
      const x=j*span,open=edge===(id===garage?3:2)&&(j===1||j===2);
      r(x+3,11,span-4,H*.5,tint(0x41484d));
      for(let i=5;i<span-2;i+=3)r(x+i,11,1,22,shadow);
      for(let k=0;k<12;k++){
        r(x+2+k*1.25,7+k,3,2,steel);r(x+span-2-k*1.25,7+k,2,2,steel);
      }
      r(x,9,span,2,shadow);r(x,20,span,1,steel);
      if(open){
        r(x+2,24,span-2,H-24,ink);r(x+2,H-5,span-2,5,stone);
        r(x+span/2,11,1,9,ink);r(x+span/2-3,18,7,2,stone);r(x+span/2-2,20,5,1,light);
        if(j===1){
          for(let k=0;k<7;k++){
            const a=x+4+k%2;
            r(a,H-8-k*3,span*.62+(k%2)*6,2,board);
            r(a,H-8-k*3,5,2,stone);
          }
          for(const u of [x+12,x+span*.47])r(u,H-27,2,22,shadow);
        }else{
          for(let k=0;k<6;k++)for(let n=0;n<3;n++){
            const a=x+5+k*6,b=H-12-n*6;
            r(a,b,5,6,steel);r(a,b+1,5,4,stone);r(a+1,b+1,3,3,ink);
          }
          r(x+3,H-25,span-8,1,steel);
        }
      }else{
        r(x,36,span,22,stone);r(x,36,span,2,pale);r(x,39,span,1,shadow);
        for(let n=0;n<4;n++)r(x+7+7*n,41+n%2*7,4,2,'#5d544b2a');
        for(let n=0;n<9;n++)r(x+3+n*5,56-(j+n*3)%6,4,6,shadow);
      }
      r(x,6,3,H-6,steel);r(x,7,1,H-8,stone);
    }
    r(0,5,W,1,pale);r(0,7,W,2,shadow);r(W-2,7,2,H-7,steel);
    return true;
  }
  if(id===salon){
    for(let x=10;x<W-24;x+=39){
      pane(x,9,25,19);
      for(let j=2;j<23;j+=4)r(x+j,17,1,10,steel);
      r(x-2,7,29,2,stone);r(x-1,9,27,2,shadow);
      r(x+4,10,3,12,glint);
      if(x===49||x===88){
        r(x+2,23,7,4,tint(0xa55031));r(x,21,10,3,tint(0x4a6934));r(x+4,19,4,3,tint(0x7b953e));
      }
    }
    r(0,32,W,4,stone);r(0,32,W,1,pale);r(0,36,W,1,shadow);
    const a=Math.round(W*.55);
    r(3,37,W-6,36,ink);r(6,39,a-10,10,'#15161a');
    sign('BROWN LOOK',7,43,a-12,9);
    for(let i=0;i<4;i++){
      const x=7+i*(a-12)*.25;
      r(x,51,(a-12)*.25-2,21,glass);
      if(i===0||i===3){
        r(x+4,55,9,8,stone);r(x+5,56,7,6,light);
        r(x+7,65,3,6,steel);r(x+3,62,11,5,ink);
        r(x+5,61,7,1,stone);r(x+4,70,9,1,stone);
      }else r(x+(i===1?13:2),59,1,7,light);
      r(x+2,53,2,15,glint);
      r(x,51,(a-12)*.25-2,2,light);
    }
    r(a-2,36,4,38,pale);r(a+2,37,W-a-5,7,tint(0x287774));
    shutter(a+3,44,W-a-7,5);
    const colours=[light,red,gold,tint(0x698841),glass];
    for(let j=0;j<3;j++){
      for(let i=0;i<10;i++)r(a+7+i*5.3,51+j*6,4,4,colours[(i+j*2)%5]);
      r(a+4,55+j*6,W-a-14,1,stone);
    }
    for(let i=0;i<5;i++)r(W-11,51+i*4,4,3,colours[i]);
    r(a+6,65,W-a-19,8,tint(0xa45732));r(a+4,64,W-a-14,2,pale);
    for(let i=1;i<5;i++)r(a+6+i*10,66,1,7,shadow);
    r(2,H-3,W-4,2,pale);
    return true;
  }
  if(id===utility||edge!==2){
    r(0,5,W,1,pale);r(W-7,2,2,H-2,steel);r(W-7,4,1,H-4,stone);
    r(4,9,10,5,steel);r(5,11,8,1,stone);
    if(edge===2){
      r(11,14,23,34,steel);r(12,15,20,32,glass);
      for(let j=0;j<6;j++)r(13,18+j*4,17,1,shadow);
      r(28,29,2,5,light);
      pane(45,14,33,20);r(46,15,31,10,ink);
      for(let i=0;i<3;i++)r(45-i,14+i*3,33+i*2,3,i===2?steel:glass);
      r(43,22,37,1,pale);r(44,23,35,3,shadow);
      r(87,6,1,40,steel);r(84,24,7,10,stone);r(85,26,5,3,steel);r(85,30,2,2,red);
    }else{
      r(0,7,W,1,steel);r(17,7,1,H-7,stone);r(18,8,1,H-8,shadow);
      const rear=edge===0&&id===kitchen;
      for(let x=23;x<W-27;x+=43){
        pane(x,12,23,12);
        for(let i=1;i<5;i++)r(x+i*4,13,1,10,ink);
        r(x-2,10,27,2,stone);r(x-1,12,25,3,shadow);
      }
      if(rear){
        r(68,18,24,36,ink);r(70,19,20,33,glass);
        for(let j=0;j<6;j++)r(72,22+j*3,16,2,shadow);
        r(86,41,2,4,pale);r(65,16,30,4,stone);r(63,53,34,3,pale);
      }
      r(W-26,25,15,11,shadow);r(W-28,23,15,11,stone);
      for(let j=0;j<4;j++)r(W-26,25+j*2,8,1,steel);
      r(W-13,27,7,1,steel);
    }
    return true;
  }
  const half=W/2;
  r(0,3,W,14,red);r(0,3,W,1,gold);
  sign("ATHASHREE'S SHARDA KITCHEN",3,10,half-7,8);
  sign('मुरलीधर मिसळ हाऊस',half+4,10,half-7,10);
  r(half-1,3,2,14,shadow);r(0,17,W,3,pale);r(0,20,W,2,shadow);
  for(let i=0;i<2;i++){
    const x=i*half+4,a=half-8;
    r(x,22,a,H-25,ink);
    shutter(x+1,22,a-2,i?28:8);
    if(!i){
      r(x+8,31,a-21,1,light);
      for(let j=0;j<6;j++){
        const u=x+7+j*12;
        r(u,38-j%3,8,6,stone);r(u-1,37-j%3,10,1,pale);r(u+2,39-j%3,2,4,glint);
      }
      r(x+4,42,a-8,9,tint(0x875438));r(x+3,41,a-6,2,pale);
      for(let k=0;k<9;k++)r(x+7+k*9,43,2,8,shadow);
      r(x+6,34,3,7,red);r(x+9,36,4,5,gold);
      r(x+a-14,35,5,6,light);r(x+a-14,35,5,2,red);
      if(night)shutter(x+1,22,a-2,23);
    }
    for(let j=0;j<36;j++){
      const u=x+j*(a-1)/35,v=19+Math.round(6*Math.abs(Math.sin(j*Math.PI/12)));
      r(u,v,3,3,j%3?gold:'#e46b20');r(u,v+3,2,1,shadow);
      if(j%6===0)r(u,v+3,2,3,tint(0x507332));
    }
  }
  r(half-6,21,12,30,red);r(half-5,23,10,2,gold);
  for(let j=0;j<7;j++){
    r(half-4,27+j*3,4+j%2,1,light);r(half+3,27+j*3,1,1,gold);
  }
  r(1,H-5,W-2,2,pale);r(0,H-3,W,1,steel);r(0,H-2,W,1,pale);
  return true;
}

// The van, cart, canopies and cables use the road axes, including the
// camera orbit. Draw each object in its own depth slot.
export function paintVeerbhadra(ctx,p,state,add,visible){
  if(!visible(-26,293,460))return;
  const {item,iron,cream,stone,wood,gold,dark}=compound(ctx,p,state,add,visible,street);
  const green=dark?'#527427':'#99c939',lime=dark?'#9bbc3a':'#d4f43f',red=dark?'#a42d33':'#d93630';
  const black='#20212a',metal=dark?'#484e5f':'#858b90',light=dark?'#ffe79d':cream;
  function prop([u,v],paint){
    item(...pt(u,v),(at,bar,_,k)=>{
      const local=(x,y,z=0)=>[...dir(x,y),z];
      const q=(x,y,z)=>at(...local(x,y,z));
      const beam=(a,b,col,w)=>bar(local(...a),local(...b),col,w);
      function slab(x,y,w,d,z,h,col,cap=col){
        const corners=[[x,y+d],[x+w,y+d],[x+w,y],[x,y]];
        const floor=corners.map(a=>q(...a,z)),top=corners.map(a=>q(...a,h));
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          if(floor[i][0]>=floor[j][0])continue;
          face(ctx,col,floor[i],floor[j],top[j],top[i]);
          if(i%2)face(ctx,'#1d213044',floor[i],floor[j],top[j],top[i]);
        }
        const [a,b,d0]=top;
        if((b[0]-a[0])*(d0[1]-a[1])<(d0[0]-a[0])*(b[1]-a[1]))face(ctx,cap,...top);
      }
      function dot(x,y,z,r,col){
        const [a,b]=q(x,y,z);
        ctx.beginPath();ctx.arc(a,b,Math.max(.6,k*r),0,7);ctx.fillStyle=col;ctx.fill();
      }
      paint(q,beam,slab,dot);
    },90);
  }
  prop(truck,(q,beam,box,dot)=>{
    const front=q(1,0)[0]<q(-1,0)[0];
    const l=front?-1:1;
    box(-2.91,-1.12,5.82,2.24,.45,.78,black,stone);
    for(const x of [-2.02,1.78])for(const [r,col] of [[.46,black],[.27,metal],[.13,cream]])dot(x,l*1.13,.47,r,col);
    box(-2.95,-1.11,1.6,2.22,.76,2.36,green,lime);
    box(-2.92,-1.13,1.37,2.26,1.4,2.24,'#36556b',lime);
    box(-2.99,-1.17,1.68,2.34,2.24,2.38,green,lime);
    beam([-2.18,l*1.14,1.42],[-2.18,l*1.14,2.22],lime,.1);
    box(-3.02,-1.13,.12,2.26,.83,1.04,metal);
    dot(-2.94,l*1.1,1.19,.13,light);
    box(-1.34,-1.13,4.25,2.26,.77,2.7,green,lime);
    if(front){
      box(-1.13,-1.18,3.79,.09,1.36,2.38,black,cream);
      for(let i=0;i<8;i++)box(-.99+i*.44,-1.26,.22,.21,1.4,1.69+i%3*.13,[gold,red,cream][i%3]);
      box(-1.21,-1.45,3.99,.38,1.31,1.45,metal,cream);
      box(-1.1,-1.5,3.85,.45,2.27,2.42,lime);
      beam([-.93,-1.33,2.23],[2.45,-1.33,2.23],light,.08);
      beam([-1.06,-1.14,1],[2.74,-1.14,1],lime,.11);
    }else{
      for(const v of [-.92,1.12,2.57])beam([v,1.15,.79],[v,1.15,2.64],green,.12);
      for(let i=0;i<3;i++)beam([1.52,1.16,1.81+i*.17],[2.34,1.16,1.81+i*.17],iron,.08);
      beam([-1.2,1.16,1.07],[2.8,1.16,1.07],cream,.1);
    }
    dot(2.83,l*1.14,1,.1,red);
    for(const x of [-3.14,3.14])for(const y of [-1.34,1.34])beam([x,y,0],[x,y,3.3],iron,.11);
    box(-3.36,-1.58,6.72,3.16,3.22,3.34,iron,metal);
    for(let i=-3.2;i<3.3;i+=.31)beam([i,-1.58,3.35],[i,1.58,3.35],stone,.07);
    beam([-3.36,-1.58,3.32],[3.36,-1.58,3.32],cream,.09);
  });
  prop(cart,(q,beam,box,dot)=>{
    const front=q(1,0)[0]<q(-1,0)[0];
    for(const x of [-.87,.87]){
      const y=front?-.61:.61;
      dot(x,y,.38,.38,black);dot(x,y,.38,.29,metal);dot(x,y,.38,.11,iron);
    }
    box(-1.29,-.66,2.58,1.32,.65,1,wood,stone);
    for(let i=0;i<9;i++)for(let j=0;j<4;j++){
      const x=-1.1+i*.272,y=-.46+j*.28,h=1.07+(j===2?.13:0);
      dot(x,y,h,.15,i>6?green:i%3?gold:'#ffe754');
      dot(x-.04,y,h+.08,.044,cream);
    }
    for(const x of [-1.23,-.4,.4,1.23])beam([x,-.68,.65],[x,-.68,1.04],iron,.07);
    beam([0,0,1],[0,0,2.94],iron,.1);
    const tip=q(0,0,3.04),rim=i=>q(1.7*Math.cos(i*Math.PI/6),1.7*Math.sin(i*Math.PI/6),2.54);
    for(let i=0;i<12;i++){
      const a=rim(i),b=rim(i+1);
      if(a[0]<b[0])continue;
      face(ctx,i%2?red:'#ac252a',a,b,tip);
      face(ctx,cream,a,b,[b[0],b[1]+1.5],[a[0],a[1]+1.5]);
    }
    dot(0,0,3.07,.1,cream);
  });
  for(const [x,y] of [[-33.15,11.5],[-21.15,11.6]])prop([x,y],(q,beam,box)=>{
    for(let i=0;i<6;i++)box(-1.86,-.68,3.72-i%2*.15,1.36,i*.19,i*.19+.14,i%3?stone:metal,cream);
    for(const a of [-1.2,1.2])beam([a,-.71,0],[a,-.71,1.14],iron,.08);
  });
  for(const [i,u] of poles.entries()){
    const v=6.5;
    prop([u,v],(q,beam)=>{
      beam([0,0,0],[0,0,6.62],metal,.17);
      beam([0,0,5.7],[0,-1.2,6.16],iron,.14);
      beam([0,-1.2,6.16],[0,-2.06,6.2],light,.2);
      beam([0,-.31,6.48],[0,.31,6.48],iron,.12);
    });
    if(!i)continue;
    const a=poles[i-1],step=(u-a)/6;
    const h=j=>6.48-.79*Math.sin(j*Math.PI/6);
    for(let j=0;j<6;j++)prop([a+(j+.5)*step,v],(q,beam)=>{
      beam([-step/2,0,h(j)],[step/2,0,h(j+1)],'#202634a6',.035);
    });
  }
}
