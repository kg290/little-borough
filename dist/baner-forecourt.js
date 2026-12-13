// The office approach runs along a sloping road, with two vehicle entries
// and a pedestrian path between them. All anchor points are in map metres.
import {drawGreen} from './baner-green.js';
import {drawVehicle} from './baner-roads.js';
import {junction} from './baner-junction.js';
import {westWalls,westGround} from './baner-west.js';
import {eastWalls,eastGround} from './baner-east.js';
import {plazaWalls,plazaGround} from './baner-plaza.js';
import {diningWalls,diningGround} from './baner-dining.js';
import {laneWalls,laneGround} from './baner-sumati-lane.js';
import {courtWalls,courtGround} from './baner-court.js';
import {blockWalls,blockGround} from './baner-blocks.js';

const front=x=>24+.39*x;
export const west=y=>y< -54?-19.7-(y+54)*.275:-28.9-y*.17;
const onFront=x=>[x,front(x)];
const onWest=y=>[west(y),y];
const walls=[
  [onFront(-31),onFront(-21.2),5,1.97],
  [onFront(-11.6),onFront(-3.5),4,2],
  [onFront(-3.5),onFront(5.5),4,2.96],
  [onFront(5.5),onFront(13.9),4,2],
  [onFront(22),onFront(26),2,2],
  [onFront(26),[31,5],10,2],
  [onWest(12),onWest(-34.3),21,2.04],
  [onWest(-36.6),onWest(-37.2),1,2.04],
  [onWest(-46),onWest(-54),4,2.04],
  [onWest(-54),onWest(-106),24,2.04],
  [[32,69.9],[106,102.76],31,2.22]
];
// Share the wall runs with route planning so paths use the actual openings.
export const perimeter=[...walls,...westWalls,...eastWalls,...plazaWalls,...diningWalls,...laneWalls,...courtWalls,...blockWalls].map(([[x,y],[u,v],kind])=>{
  const k=(kind==='mesh'?.30:.38)/Math.hypot(u-x,v-y),a=(v-y)*k,b=(x-u)*k;
  // Overlap joints at bends so a diagonal movement can't slip between panels.
  const dx=kind==='mesh'?-b/6:0,dy=kind==='mesh'?a/6:0;
  return {poly:[[x+a-dx,y+b-dy],[u+a+dx,v+b+dy],[u-a+dx,v-b+dy],[x-a-dx,y-b-dy]]};
});
const frac=i=>{const v=Math.sin(i*124.71)*8917;return v-Math.floor(v);};
const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
function face(c,points,ink){
  c.fillStyle=ink;c.beginPath();
  for(const [u,v] of points)c.lineTo(Math.round(u),Math.round(v));
  c.closePath();c.fill();
}
function stroke(c,a,b,ink,w=1){
  c.strokeStyle=ink;c.lineWidth=w;
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
}

// Baked once with the ground tiles, so paver joints stay put while scrolling.
export function forecourtGround(c,p,view){
  const slab=(a,b,d,e,ink)=>face(c,[a,b,d,e].map(([x,y])=>p(x,y)),ink);
  // Both ground cameras project onto flat tiles. All pavers lie inside
  // their parent corners. Leave two pixels for rounding and thin seams.
  const right=c.canvas.width+2,bottom=c.canvas.height+2;
  function outside([x1,y1],[x2,y2],[x3,y3],[x4,y4]){
    return Math.max(x1,x2,x3,x4)<-2||Math.min(x1,x2,x3,x4)>right||
      Math.max(y1,y2,y3,y4)<-2||Math.min(y1,y2,y3,y4)>bottom;
  }
  const path=(a,b,d,e,n,m,color)=>{
    const corners=[p(...a),p(...b),p(...d),p(...e)];
    if(Number.isInteger(n)&&Number.isInteger(m)&&outside(...corners))return;
    face(c,corners,color);
    for(let i=0;i<n;i++){
      const l=mix(a,e,i/n),r=mix(b,d,i/n),u=mix(a,e,(i+1)/n),v=mix(b,d,(i+1)/n);
      const start=p(...l);
      let top=start,base=p(...u);
      for(let j=0;j<m;j++){
        const t=(j+1)/m,nextTop=p(...mix(l,r,t)),nextBase=p(...mix(u,v,t));
        face(c,[top,nextTop,nextBase,base],frac(i*97+j)>.48?'#faf0cf1a':'#58423713');
        stroke(c,top,base,'#45383a40',.6);
        top=nextTop;
        base=nextBase;
      }
      stroke(c,start,p(...r),'#53443a59',.7);
    }
  };
  blockGround(view,path,slab);
  if(view.left>680||view.right< -325||view.top>255||view.bottom< -218)return;
  westGround(view,path,slab);
  eastGround(view,path,slab);
  plazaGround(view,path,slab);
  diningGround(view,path,slab);
  laneGround(view,path,slab);
  courtGround(view,path,slab);
  if(view.right< -92||view.left>133||view.top>116)return;
  // The mapped grass court separates the two entries to the loop drive.
  slab([-31,12],[21,32],[25,5],[-26,-5],'#918e7f');
  path([-31,12],[24,33],[22,42],[-34,19],9,52,'#b8aa9b');
  path([-20,-.5],[24,6.7],[23,12],[-21,5],7,42,'#aa9b90');
  path([-20,1],[-10,3],[-15,26],[-23,23],26,10,'#b4a296');
  path([16,9],[25,10],[20,40],[13,38],29,9,'#b2a292');
  path([-6,2],[16,5],[14,14],[-8,10],9,21,'#c4b7a2');
  path([-8,23],[11,31],[10,36],[-10,28],5,24,'#89905d');
  slab([-8.2,26.2],[11.6,30.1],[14.6,14.7],[-5.2,10.8],'#809350');
  for(let j=0;j<13;j++){
    const a=j/13,b=(j+1)/13;
    if(j%2===0)slab(mix([-5.2,10.8],[-8.2,26.2],a),mix([14.6,14.7],[11.6,30.1],a),
      mix([14.6,14.7],[11.6,30.1],b),mix([-5.2,10.8],[-8.2,26.2],b),'#acc35331');
  }
  // Side gate, apron, scooter strip and ground-floor parking.
  for(const [a,b] of [[-107,-54],[-54,12]]){
    const edge=(y,d)=>[west(y)+d,y];
    slab(edge(a,-2.3),edge(b,-2.3),edge(b,13),edge(a,13),'#99978c');
    for(let y=a;y<b-1;y+=1.1)if(y< -48||y> -35)stroke(c,p(...edge(y,-2.3)),p(...edge(y,-.1)),'#e5daaf6b',.7);
  }
  path([-29,-46],[-4,-41],[-6,-33],[-30,-38],9,25,'#a69d93');
  path([-24,43],[-6,51],[-9,56],[-25,48],6,18,'#b4a897');
  path([-63,28],[-34,40],[-37,49],[-66,39],8,24,'#aba193');
  // The shopfronts have a dusty shoulder and a red paved parking apron.
  path([52,42],[85,58],[84,70],[50,55],8,34,'#ad987d');
  path([95,63],[128,72],[127,88],[92,74],11,28,'#ac957e');
  path([-75,21],[-52,31],[-55,47],[-76,40],11,26,'#a79083');
  for(let i=0;i<=6;i++){
    const x=-71+i*3.1,y=36+i*1.16;
    stroke(c,p(x,y),p(x+2,y-5.3),'#e6d9bd90',.74);
  }
  for(const [a,b] of [[[-29,10],[-21,14]],[[-9,20],[13,29]],[[-30,10],[-27,-10]]]){
    stroke(c,p(...a),p(...b),'#292f3655',5);
  }
  for(const [x,y,dx,dy,num] of [[-21,-30,-.59,3.6,10],[28,6,-.55,3.5,6]]){
    for(let i=0;i<=num;i++){
      const a=x+dx*i,b=y+dy*i;
      stroke(c,p(a-3,b-.6),p(a+3,b+.6),'#fff0cb97',1.1);
    }
  }
  for(const [x,y] of [[-10,29.6],[9,37.6],[28,46.3],[-30,43.2],[-7,53.25]]){
    const [u,v]=p(x,y);
    c.save();c.transform(.66,.82,-.98,.23,u,v);
    c.fillStyle='#c0af98';c.fillRect(-5,-3,10,6);
    c.fillStyle='#4f4a43';c.fillRect(-4,-2,8,4);
    c.fillStyle='#998e7f';for(let i=-3;i<=3;i+=2)c.fillRect(i,-2,1,4);
    c.restore();
  }
}

function sign(c,x,y,n){
  c.translate(x,y);
  c.fillStyle='#554132';c.fillRect(-1,-30,2,30);
  c.beginPath();c.arc(0,-29,5.5,0,7);c.fillStyle='#b52c22';c.fill();
  c.fillStyle=n?'#bfc4c5':'#fff0dc';c.fillRect(-5,-31,10,4);
  c.fillStyle='#20282d';c.textAlign='center';c.font='bold 3px sans-serif';c.fillText('NO PARKING',0,-28,9);
}

function booth(c,p,n,x,y,side){
  const at=(u,v,z)=>side?p(x+v,y+u,z):p(x+u,y+.39*u-v,z);
  const faceAt=(u,a,v,b,z,t,ink)=>face(c,[at(u,a,z),at(v,b,z),at(v,b,t),at(u,a,t)],ink);
  for(const [u,a,v,b] of [[0,0,2.9,0],[0,0,0,2.4],[2.9,0,2.9,2.4]]){
    faceAt(u,a,v,b,0,2.68,n?'#474654':'#a7a9a7');
    faceAt(u,a,v,b,1,2.48,n?'#c39c6c':'#293e47');
    faceAt(u,a,v,b,1.9,2.35,n?'#f6d690':'#526774');
    for(const f of [0,.52,1]){
      const l=u+(v-u)*f,r=a+(b-a)*f;
      stroke(c,at(l,r,1),at(l,r,2.45),'#30383a',1.25);
    }
  }
  const lid=[[-.28,-.25],[3.15,-.25],[3.15,2.7],[-.28,2.7]];
  face(c,lid.map(q=>at(...q,2.92)),n?'#787779':'#ebe2ce');
  for(let i=0;i<4;i++)faceAt(...lid[i],...lid[(i+1)%4],2.49,2.92,n?'#888178':'#ded6c5');
  const [u,v]=at(1.45,-.28,2.62),k=at(1,0,0)[1]-at(1,0,1)[1];
  if(k>3){
    c.textAlign='center';c.font='bold '+Math.max(3,Math.round(.37*k))+'px sans-serif';
    c.fillStyle='#372729';c.fillText(side?'GATE · 3':'GATE · 2',u,v,2.28*k);
  }
}

// Draw real depth on the projecting canopy. Splitting the lip into six
// sections keeps it occluded by the near pier when viewed down Baner Road.
function canopy(c,p,prop,n){
  const at=(t,d,h)=>[-3.38+t*19.36-d*.162,1.61+t*3.18+d*.987,h];
  const pt=(t,d,h)=>p(...at(t,d*1.28,h));
  for(let i=0;i<6;i++){
    const a=i/6,b=(i+1)/6;
    const [x,y]=at((a+b)/2,2.11,0);
    prop(x,y,()=>{
      face(c,[pt(a,0,8),pt(b,0,8),pt(b,3.2,8),pt(a,3.2,8)],n?'#585460':'#897f70');
      for(let k=0;k<3;k++)stroke(c,pt(a,k,8),pt(b,k,8),'#302b2959',.7);
      stroke(c,pt(a,0,8),pt(a,3.2,8),'#473b365f',1);
      for(const d of [1,2.5])stroke(c,pt(a+.06,d,8),pt(a+.08,d,8),n?'#fff4bd':'#c9bfa3',1.3);
      face(c,[pt(a,3.2,8),pt(b,3.2,8),pt(b,3.2,8.78),pt(a,3.2,8.78)],n?'#99948b':'#d7cbb4');
      stroke(c,pt(a,3.2,8.78),pt(b,3.2,8.78),n?'#edc989':'#f5ebd1');
      const apex=pt((a+b)/2,.04,11.07);
      for(const t of [a+.01,b-.01]){
        stroke(c,apex,pt(t,3,8.77),'#5f6a70',1.1);
        stroke(c,apex,pt(t,2.95,8.8),'#c9c3aa',.5);
      }
      if(!i||i===5){
        const t=i?1:0;
        face(c,[pt(t,0,8),pt(t,3.2,8),pt(t,3.2,8.78),pt(t,0,8.78)],n?'#695c54':'#a7a08e');
      }
    },32,96,true);
  }
}

export function forecourt(c,p,s,add,visible,person){
  if(!visible(0,21,585))return;
  const n=s.night>.45,[px,py]=s.screen;
  junction(c,p,s,add);
  for(const x of [-1,5,11])add.light?.(x,6+x*.16,5.5,'#ffe2a7',.62);
  add.light?.(-19,17,3.7,'#ffbf6e',.5);
  add.light?.(-18,-41,5,'#bcdfff',.35);
  for(const x of [-67,-59,-52])add.light?.(x,60+x*.39,5,'#99e0e9',.4);
  function prop(x,y,render,width=16,height=28,world=false){
    if(!add.vehicle&&!visible(x,y,Math.max(width,height)+12))return;
    const [u,v]=p(x,y);
    add(x,y,()=>{
      if(!add.vehicle&&Math.abs(px-u)<width+6&&v>py-10&&v<py+height)c.globalAlpha=.25;
      render(Math.round(u),Math.round(v));
    },world);
  }
  function shade(x,y,w,h,offset){
    if(add.vehicle)return;
    const [u,v]=p(x,y);
    c.fillStyle='#20252342';c.beginPath();c.ellipse(u+offset,v-offset*.25,w,h,-.25,0,7);c.fill();
  }
  function plant(x,y,seed,kind,k=1){
    const small=kind==='bush'||kind==='pot';
    if(!small)add.treeShade?.(x,y,k*(kind==='palm'?.85:1.5));
    // The chase camera can back into trees across the lane. Cull their
    // crowns when they are between the lens and the character.
    if(add.vehicle&&!small&&p(x,y)[2]<p(s.player.x,s.player.y)[2]-2)return;
    k*=small?.89:.85;
    shade(x,y,small?11:24,small?4:10,small?3:18);
    const sparse=kind==='sparse'||kind==='blossom';
    prop(x,y,(u,v)=>{
      c.translate(u,v);c.scale(sparse?k*.76:k,sparse?k*1.16:k);
      if(!s.reduced&&kind==='palm')c.transform(1,0,.017*Math.sin(s.t*.9+x+y*.21),1,0,0);
      drawGreen(c,seed,kind,s.night);
    },(small?12:30)*k,(small?9:76)*k);
  }
  function wall(a,b,count,h=2.35){
    for(let i=0;i<count;i++){
      const [x,y]=mix(a,b,i/count),[l,r]=mix(a,b,(i+1)/count);
      const A=p(x,y),B=p(l,r),C=p(l,r,h),D=p(x,y,h);
      const side=A[1]>B[1];
      if(!add.vehicle)face(c,[A,B,[B[0]+8,B[1]-2],[A[0]+8,A[1]-2]],'#24252e55');
      prop((x+l)/2,(y+r)/2,()=>{
        face(c,[A,B,C,D],n?'#565864':side?'#92938f':i%2?'#bdbeba':'#b7bab9');
        stroke(c,A,D,'#6d65589c');
        stroke(c,A,B,'#776f65',2);
        for(const z of [h/3,h*2/3])stroke(c,p(x,y,z),p(l,r,z),'#554d4b66',.7);
        stroke(c,D,C,n?'#958d79':'#dedacc',1.3);
      },Math.abs(B[0]-A[0])/2,18,true);
    }
  }
  // Leave openings where the mapped driveways actually reach the street.
  const board=(x,y,z,w,h,text,bg,fg)=>{
    prop(x,y,(u,v)=>{
      c.translate(u,v);c.fillStyle=bg;c.fillRect(-w/2,-z-h,w,h);
      c.textAlign='center';c.fillStyle=fg;c.font='bold '+Math.floor(h*.68)+'px sans-serif';
      c.fillText(text,0,-z-h*.26,w-1);
    },w/2,z+h);
  };
  if(add.vehicle)canopy(c,p,prop,n);
  for(const run of walls)wall(...run);
  // Like the tree crowns, omit a foreground roof when it crosses the
  // player’s feet and makes the character appear to stand on the roof.
  for(const [x,y,side] of [[-21.1,front(-21.1),false],[west(-46),-46,true]]){
    if(add.vehicle){
      const cx=x+(side?1.2:1.45),cy=y+(side?1.45:-.63);
      const [u,v,d]=p(cx,cy,2.92),unit=p(cx,cy,1)[1]-p(cx,cy,2)[1];
      if(d<p(s.player.x,s.player.y)[2]&&Math.abs(u-px)<unit*2.25&&v<py+unit*.55)continue;
    }
    prop(x,y,()=>booth(c,p,n,x,y,side),side?22:26,side?32:34,true);
  }
  // Red-and-white barrier and white umbrella by the right return.
  prop(-15,17,()=>{
    const at=(t,z)=>p(-18.5+6.3*t,15.7+2.45*t,z);
    for(let i=0;i<13;i++)stroke(c,at(i/13,1.04),at((i+1)/13,1.04),i%2?'#c34534':'#fffcf0',2.1);
    for(const t of [0,.99])stroke(c,at(t,0),at(t,1.24),'#af493b',2.2);
  },36,18,true);
  prop(-10,18.5,()=>{
    const top=p(-10,18.5,3.23);
    stroke(c,top,p(-10,18.5),'#867c65',1.6);
    const rim=i=>p(-10+2.18*Math.cos(i*Math.PI/4),18.5+2.18*Math.sin(i*Math.PI/4),2.59);
    for(let i=0;i<8;i++)face(c,[top,rim(i),rim(i+1)],n?'#a59a8f':i%2?'#e0dccb':'#fff9e6');
  },23,36,true);
  board(-10.75,20.06,6,7,9,'P','#ab4131','#fdf2cf');
  for(const y of [-45.5,-44,-42.4,-38.8,-37.3,-35.7]){
    const x=west(y);
    if(y< -41.8||y> -39)prop(x,y,()=>{
      for(let i=0;i<6;i++)stroke(c,p(x,y+i*.25,0),p(x,y+i*.25,1.58),n?'#6e6557':'#c4b8a0',1.1);
      for(const z of [.15,1.42])stroke(c,p(x,y,z),p(x,y+1.32,z),'#766c5e');
    },10,19,true);
  }
  for(const [x,y] of [[-19,-42],[-13,-40.2],[-17,-36.8],[-26,-30],[-17.8,-64]]){
    prop(x,y,(u,v)=>{
      face(c,[[u-2,v],[u,v-7],[u+2,v]],'#c44723');
      stroke(c,[u-1,v-3],[u+1,v-3],'#ffddac');stroke(c,[u-3,v],[u+3,v],'#81342b',1.5);
    },4,8);
  }
  prop(12.8,34.2,(u,v)=>sign(c,u,v,n),8,36);
  for(const [x,y,dx,dy,count] of [[-21.5,16.9,-.32,1.15,5],[-11.5,20,-.27,1.13,6],[13.4,30.7,-.25,1.2,5],[22.5,34.1,-.28,1.12,5]]){
    for(let i=0;i<count;i++)prop(x+i*dx,y+i*dy,(u,v)=>{
      c.fillStyle='#343838';c.fillRect(u-1,v-8,2,8);
      c.fillStyle='#87837a';c.fillRect(u-1,v-8,1,7);
      c.fillStyle='#ded6bb';c.fillRect(u-1,v-6,2,1);
    },2,9);
  }
  for(let i=0;i<13;i++){
    const x=-11+i*1.9,y=front(x);
    plant(x,y+6,5+i,'bush',.84);
    if(i%3===0)plant(x,y+2.1,i,'cycad',.55);
    if(i%2===1)plant(x,y-1.6,i+2,'bush',1.2);
  }
  plant(-9.8,22.5,1,'cycad',1.45);
  for(const [x,y,k] of [[12,17,1.24],[9,21,1.13],[12,25,1.36],[23,24,1.64],[26,27,1.79],[30,31,1.61],[34,38,1.37]])plant(x,y,x+32,'palm',k);
  for(const [x,y,id,k] of [[-74,32,4,2.1],[-54,39,9,2.4],[-50,46,14,1.65]])plant(x,y,id,'sparse',k);
  for(const [x,y,seed,k] of [[1,61,32,1.6],[12,65,14,1.68],[37,74,15,1.75],[53,46,35,1.46],[41,47,16,1.21],[26,36,6,1.38]])plant(x,y,seed,'tree',k);
  for(const y of [-56,-51,-31,-20,-10,1,7]){
    plant(west(y)+2.45,y,Math.abs(y),y< -45?'blossom':'sparse',y< -45?1.64:1.6);
  }
  for(let i=0;i<6;i++)plant(west(-60-i*8)+2,-60-i*8,12+i,'tree',1.6+i%2*.6);
  for(const x of [-28,-25.5,-23])plant(x,front(x)-1.45,8,'tree',.51);
  for(const [x,y] of [[-4,5],[-1,5.5],[11,7],[14,7.5],[-5,-42],[-5,-36]])plant(x,y,6,'pot',1.44);
  function vehicle(x,y,dx,dy,kind,id){
    if(add.vehicle)add.vehicle(x,y,dx,dy,kind,id);
    else if(visible(x,y,55))prop(x,y,()=>drawVehicle(c,p,x,y,dx,dy,kind,id,0),19,21);
  }
  for(const y of [3,-1,-5,-9,-13,-17,-21,-25,-29,-53,-59,-64,-68,-73,-79,-84]){
    vehicle(west(y)+6,y,1,.17,'car',Math.floor(Math.abs(y))%6);
  }
  for(const [start,end] of [[-28,1],[-58,-48],[-94,-76]]){
    for(let i=0,y=start;y<end;i++,y+=1.12){
      vehicle(west(y)-1.28,y,1,.24+frac(i)*.34,'parked',i);
    }
  }
  for(const y of [3.4,7.3,11.3,-61,-65,-69,-73])vehicle(west(y)-1.62,y,-.24,1,'auto',Math.abs(y)|0);
  for(let i=0;i<6;i++)vehicle(-68.5+i*3.1,33.8+i*1.16,-.39,1,'car',[1,6,0,5,12,3][i]);
  for(const [x,y,dx,dy,id] of [[-25,-31,-.16,1,4],[9,36,.92,.4,0],[25,43,.92,.4,5],[5,58,1,.42,2]]){
    vehicle(x,y,dx,dy,'car',id);
  }
  for(const [x,y,kind,variant] of [[-17.7,17.5,'post',1],[-26,16,'reader',0],[-22.2,-39,'post',1],[-18,-41,'walker',3],[19,31,'walker',2]]){
    prop(x,y,(u,v)=>person(c,u,v,{kind,variant,fx:variant%2?1:-1,fy:.2,umbrella:s.rain,t:s.t,reduced:s.reduced}),7,24);
  }
}
