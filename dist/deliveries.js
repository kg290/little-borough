import {iso,line,pix,poly} from './district-props.js';
import {roomWalk,pathThrough} from './resident-routes.js';

// Each load fits one shelf. The rack uses an existing solid fixture, and the
// porter and player stand at the same clear point beside it.
export const shipments={
  bakery:{carrier:168,hour:6,cart:-18,fixture:'pantry',point:[9.6,4.16],goods:'flour sacks',
    label:'Check the mill delivery',kind:'baker',trim:'#ab6441',note:'The mill stamps the grinding date on every sack.'},
  florist:{carrier:170,hour:8,cart:-11,fixture:'flowerBuckets',point:[9.76,10.38],goods:'flower pots',
    label:'Check the flower stand',kind:'gardener',trim:'#54836e',note:'We keep the roots damp in moss on the boat.'},
  cafe:{carrier:174,hour:10,cart:47,fixture:'cupBoard',point:[8.42,3.87],goods:'coffee tins',
    label:'Check the coffee shelf',kind:'server',trim:'#657f87',note:'Listen for the beans rattling inside the tins.'},
  exchange:{carrier:183,hour:12,cart:-37,fixture:'pantry',point:[9.57,2.36],goods:'fruit baskets',
    label:'Check the fruit crates',kind:'sailor',trim:'#a85a4b',note:'The fruit arrives on the noon ferry wrapped in straw.'}
};

const tripSeconds=25,loads=3,loadTime=2.8,unpack=13,leave=16;
export function deliveryAt(id,state){
  const shop=shipments[id];
  if(!shop)return null;
  const hour=(((state.clockTime??state.time??12)%24)+24)%24;
  const elapsed=(hour-shop.hour)*tripSeconds*loads+1e-8;
  const trip=Math.floor(elapsed/tripSeconds),phase=elapsed-trip*tripSeconds;
  const active=trip>=0&&trip<loads;
  const onCart=active?loads-trip-Number(phase>=loadTime):0;
  const shelved=trip*3+Math.max(0,Math.min(3,Math.floor(phase-unpack)+1));
  const sold=Math.floor(Math.max(0,hour-14)*1.12);
  const stock=Math.max(0,Math.min(9,shelved)-sold);
  return {id,shop,active,trip,phase,onCart,stock,day:((state.day||1)-1)%3};
}

export function stockFeatures(room,state){
  const batch=deliveryAt(room.id,state);
  if(!batch)return [];
  const {shop,stock,active,trip}=batch,[x,y]=shop.point;
  const status=active?'Unloading crate '+(trip+1)+' of 3.':'Daily delivery at '+(shop.hour===12?'noon.':shop.hour+' am.');
  return [{id:'delivery-shelf',x,y,action:'inspect',range:1.08,label:shop.label,
    noteTitle:shop.label,text:status+' '+stock+' of 9 '+shop.goods+' on the rack. '+shop.note}];
}

// Plan each crossing of the threshold once. Sampling the actor plan uses the
// same time boundaries as the cart and rack, even when scrubbing backwards.
export function planDelivery(daily,flat,room,door,street,grid){
  const shop=shipments[room.id],pickup=[shop.cart,8.4];
  const node=grid.nearest(...pickup),commute=grid.path(flat.start,node);
  const approach=roomWalk(street,grid.nodes[node],pickup);
  const outside=roomWalk(street,pickup,[door.x,door.y]);
  const inside=roomWalk(room,room.spawn,shop.point);
  const atCart=pathThrough([pickup]),atRack=pathThrough([shop.point]);
  daily.home(flat,true);
  daily.walk(commute,'Walking to work');
  daily.walk(approach,'Collecting a delivery');
  daily.until(atCart,'Checking the delivery slip',shop.hour);
  const carrying='Carrying '+shop.goods;
  function leg(route,scene,activity,duration,reverse=false,loaded=false){
    const step=daily.add(route,activity,scene,duration,false,reverse);
    step.delivery=room.id;
    step.loaded=loaded;
    if(route.length)step.pace=route.length/duration/daily.profile.speed;
  }
  for(let trip=0;trip<loads;trip++){
    leg(atCart,'court','Lifting a crate',loadTime);
    leg(outside,'court',carrying,6.3-loadTime,false,true);
    leg(inside,room.id,carrying,unpack-6.3,false,true);
    leg(atRack,room.id,'Unpacking '+shop.goods,leave-unpack);
    leg(inside,room.id,'Going back to the cart',6,true);
    leg(outside,'court','Returning to the cart',tripSeconds-leave-6,true);
  }
  daily.walk(approach,'Leaving the shop',true);
  daily.walk(commute,'Walking home',true);
  daily.home(flat,false);
}

function block(c,P,x,y,w,d,z,h,top,front,side){
  const a=P(x,y+d,z+h),b=P(x+w,y+d,z+h),e=P(x+w,y,z+h);
  poly(c,[a,b,P(x+w,y+d,z),P(x,y+d,z)],front);
  poly(c,[e,b,P(x+w,y+d,z),P(x+w,y,z)],side);
  poly(c,[P(x,y,z+h),a,b,e],top);
}

// Goods share a pixel silhouette between the handcart and the indoor display.
function product(c,id,x,y,i){
  const r=(dx,dy,w,h,color)=>pix(c,x+dx,y+dy,w,h,color);
  r(-5,-1,10,2,'#392e2a');
  if(id==='bakery'){
    r(-4,-7,8,7,'#a27248');r(-3,-8,6,7,'#e5ba78');r(-2,-10,4,2,'#ffdc97');
    r(-2,-8,4,1,'#734333');r(-3,-6,2,4,'#ffe2a1');
    r(-1,-5,3,3,['#a45e37','#697867','#966256'][i%3]);r(0,-5,1,2,'#fff3c9');
  }else if(id==='cafe'){
    r(-4,-8,8,8,'#3f2b25');r(-3,-7,6,7,['#b34c39','#4b8278','#d48538'][i%3]);
    r(-4,-9,8,2,'#deb568');r(-3,-9,4,1,'#fff4ce');r(-3,-5,5,3,'#ffecbd');r(-1,-4,2,1,'#875142');
    r(2,-7,1,6,'#804626');
  }else if(id==='florist'){
    r(-3,-4,6,4,'#ab5734');r(-4,-5,8,2,'#e18a52');r(-2,-3,1,2,'#ffc37a');
    r(-3,-8,6,3,'#498453');r(-5,-7,4,1,'#aad159');r(0,-6,5,1,'#7aaa54');
    for(const dx of [-3,0,3]){
      const dy=dx?-9:-11;
      r(dx-1,dy,3,3,['#ff8362','#ffe985','#e3a6d1'][i%3]);r(dx,dy+1,1,1,'#fff1be');
    }
  }else{
    r(-5,-5,10,4,'#ba7744');r(-4,-3,8,1,'#f1b974');r(2,-5,1,4,'#81502d');
    for(const dx of [-3,0,3]){
      const dy=dx?-7:-9;
      r(dx-1,dy,3,3,['#ed6c39','#a5bf4b','#efb042'][i%3]);r(dx-1,dy,1,1,'#ffe5a1');
      r(dx,dy-1,2,1,'#82904a');
    }
  }
}

export function shelfFor(room,item,state){
  const shop=shipments[room.id];
  if(!shop||item[0]!==shop.fixture||item[3]<2.5)return null;
  return deliveryAt(room.id,state);
}

export function paintShelf(c,P,w,d,batch){
  const {shop,stock,id,day}=batch;
  const wood=(x,y,width,depth,z,h)=>block(c,P,x,y,width,depth,z,h,'#d69a61','#925134','#683c2c');
  const trim=(x,y,z,X,Y,Z,col)=>line(c,P(x,y,z),P(X,Y,Z),col);
  block(c,P,0,.02,w,d-.06,0,44,'#976544','#4f362d','#694230');
  for(let i=0;i<10;i++)trim(w*i/10,d,2,w*i/10,d,43,'#583c2f');
  const span=(w-.25)/3;
  for(let row=0;row<3;row++){
    const z=3+row*14;
    wood(0,d-.21,w,.28,z-3,3);
    trim(0,d+.07,z,w,d+.07,z,'#f6c588');
    for(let col=0;col<3;col++){
      // Fill the high shelf first so the first load clears foreground counters.
      const cell=(2-row)*3+col,x=.125+(col+.5)*span;
      if(cell<stock)product(c,id,...P(x,d,z+1),col+row+day);
      const [u,v]=P(x,d+.08,z-1);
      pix(c,u-2,v,5,2,'#f7d89e');pix(c,u,v,1,1,'#75513c');
    }
  }
  for(const x of [0,w-.14]){
    wood(x,d-.19,.14,.31,0,45);
    trim(x,d+.12,0,x,d+.12,45,'#f5bb75');
  }
  for(let i=1;i<=4;i++){
    trim(w,d*(i/5),1,w,d*(i/5),43,'#472c28');
    trim(w,d*(i/5)+.055,6+i,w,d*(i/5)+.055,42-i,'#82533b');
  }
  for(const z of [2,40]){
    trim(w,.04,z,w,d,z,'#472c28');trim(w,.04,z+1,w,d,z+1,'#975d40');
  }
  block(c,P,-.04,-.03,w+.08,d+.17,44,4,'#dba974',shop.trim,'#5e392e');
  for(let i=0;i<4;i++){
    const y=d*(i+.25)/4;
    trim(0,y,48,w,y,48,'#af7049');
    trim(.04,y+.08,48,w*.35,y+.08,48,'#f3c691');
    trim(w*.64,y+.16,48,w-.12,y+.16,48,'#c68d58');
  }
  trim(0,d+.14,48,w,d+.14,48,'#ffe0a1');
  trim(0,d+.14,44,w,d+.14,44,'#422e2b');
  for(const x of [.12,w-.11])pix(c,...P(x,d+.14,46),2,2,'#ffcd73');
  if(id==='florist'){
    for(const x of [.14,w-.32]){
      const [u,v]=P(x,d+.18,48);
      for(let j=0;j<6;j++)pix(c,u+j%2*2,v+j*2,3,3,j%2?'#4d7749':'#92a955');
      pix(c,u-1,v+3,4,3,'#f5a5a3');pix(c,u,v+4,2,1,'#ffd668');
    }
  }
}

function cargo(c,id,x,y,day){
  const P=(a,b,z)=>[x+(a-b)*16,y+(a+b)*8-z];
  block(c,P,-.36,-.3,.72,.6,0,7,'#633f31','#ae693e','#7f4a31');
  for(const z of [1,5])line(c,P(-.36,.3,z),P(.36,.3,z),'#edb067');
  product(c,id,x,y-5,day);
  line(c,P(-.36,.3,7),P(.36,.3,7),'#ffd394');
  line(c,P(.36,-.3,7),P(.36,.3,7),'#d08d56');
}

export function drawLoad(c,id,x,y,pose,state){
  const bob=pose.moving&&!state.reduced?Math.round(Math.sin(pose.step)):0;
  cargo(c,id,Math.round(x)+(pose.fx>pose.fy?6:-6),Math.round(y)-13+bob,(state.day||1)-1);
}

export function deliveryLayers(state){
  const layers=[];
  for(const id of Object.keys(shipments)){
    const batch=deliveryAt(id,state);
    if(!batch.active)continue;
    const {shop,onCart,day}=batch,x=shop.cart,y=7.52;
    layers.push({depth:x+y+.02,draw(c,point){
      const [u,v]=point(x,y),k=(point(x+1,y)[0]-u)/16;
      c.save();c.translate(Math.round(u),Math.round(v));c.scale(k,k);
      poly(c,[iso(-.84,-.4),iso(1.1,-.28),iso(1.2,.61),iso(-.7,.49)],'rgba(42,40,33,.29)');
      for(const a of [-.61,.64]){
        const [px,py]=iso(a,.39,3);
        pix(c,px-3,py-3,6,6,'#352c2a');pix(c,px-2,py-2,4,4,'#705248');pix(c,px-1,py-1,2,2,'#e3b46d');
      }
      block(c,iso,-.95,-.39,1.9,.78,4,4,'#dea868',shop.trim,'#714834');
      for(const b of [-.3,.3])line(c,iso(-.86,b,7),iso(-1.13,b,17),'#705342');
      line(c,iso(-1.13,-.3,17),iso(-1.13,.3,17),'#e3bb80');
      for(let i=0;i<onCart;i++)cargo(c,id,...iso((i-1)*.61,0,9),day+i);
      c.restore();
    }});
  }
  return layers;
}
