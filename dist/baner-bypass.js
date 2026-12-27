// The two OSM deck ways have separate carriageways 14 m apart. Use their
// common axis for the span, embankments, camera, traffic and kerb markings.
// Approach lengths, grade, beam depth and clearance are art estimates.
const deck=new Set([52875676,52875679]);
const bypass=new Set([...deck,1484133384,1484133408,1494628498,1494628502]);
export const onDeck=r=>deck.has(r.id);
const origin=[-666.2,-386.75],dx=.3391,dy=.94075,span=102.05,ramp=94;
const along=(x,y)=>(x-origin[0])*dx+(y-origin[1])*dy;
const offset=(x,y)=>(x-origin[0])*dy-(y-origin[1])*dx;
const height=t=>Math.max(0,7*(1-Math.max(0,-t,t-span)/ramp));
export const roadLevel=(road,x,y)=>bypass.has(road.id)?height(along(x,y)):0;
export function bypassPosition(t,d){
  // The western approach curves outwards just after the southern abutment.
  if(d<0&&t>span)d*=1+.0032*(t-span);
  return [origin[0]+t*dx+d*dy,origin[1]+t*dy-d*dx];
}
const near=(x,y)=>x>-752&&x< -556&&y> -512&&y< -168;
const level=new WeakMap();
export function bypassHeight(s){
  const p=s.player;
  if(Number.isFinite(s.drive?.level)){
    level.set(p,s.drive.level>0);
    return s.drive.level;
  }
  if(!near(p.x,p.y)){
    level.delete(p);
    return 0;
  }
  const t=along(p.x,p.y),d=offset(p.x,p.y),z=height(t);
  if(!z||Math.abs(d)>13.35+(d<0?Math.max(0,t-span)*.043:0)){
    level.delete(p);
    return 0;
  }
  // At the crossing itself a saved position may be on either street. A
  // vehicle follows its lane. A walker stays at the level they entered on
  // even when they turn across a lane or face towards a mural.
  let upper=level.get(p);
  if(s.taxi?.phase==='drive')upper=Math.abs(p.fx*dx+p.fy*dy)>.946;
  else if(upper===undefined||Math.abs(t-d-54)>23)upper=Math.abs(t-d-54)>23;
  level.set(p,upper);
  return upper?z:0;
}
export function bridgeEye(x,y,z){
  if(z||!near(x,y))return Infinity;
  const t=along(x,y),d=offset(x,y);
  // Ease the boom down at either mouth, clear of the 5.8 m soffit.
  const gap=Math.max(0,Math.abs(d)-12,Math.abs(t-d-54)-18);
  return gap>=22?Infinity:4.22+gap*gap*.012;
}

function slab(c,points,ink){
  c.beginPath();
  for(const [u,v] of points)c.lineTo(u,v);
  c.closePath();c.fillStyle=ink;c.fill();
  c.lineWidth=.7;c.strokeStyle=ink;c.stroke();
}
export function bypassShade(c,p,view){
  if(view.left> -584||view.right< -714||view.top> -248||view.bottom< -415)return;
  for(let i=0;i<3;i++){
    const a=-13.3-i*1.65,b=13.3+i*1.65;
    slab(c,[[-10,a],[-10,b],[116,b],[116,a]].map(([t,d])=>p(...bypassPosition(t,d))),i?'#201b3111':'#19203563');
  }
}

// One set of concrete pours for the overhead and street cameras. Divide the
// wide surface across the median so distant traffic is occluded by the rim.
export function flyover(c,p,s,add,cam,level){
  const player=s.player;
  if(Math.abs(player.x+650)>355||Math.abs(player.y+335)>427)return;
  const street=!!cam,under=!level&&near(player.x,player.y),night=s.night>.4;
  const pavement=night?'#31333f':'#666363',trim=night?'#736e70':'#cfc6b2',lip=night?'#4a494d':'#a39a8c';
  const black=night?'#262630':'#3d4043',paint=night?'#a28e59':'#dbaf55',white=night?'#989593':'#ded5ba';
  const shade=night?'#262633':'#54545a',edge=night?'#44424e':'#817c77';
  const at=(t,d,z=0)=>p(...bypassPosition(t,d),height(t)+z);
  function panel(points,ink){
    // Clip a crossing edge before perspective division. The camera projects
    // points behind the eye with a divisor of .1, so recover their offsets.
    if(!street||points.every(q=>q[2]>=.5))return slab(c,points,ink);
    const clipped=[];
    let a=points.at(-1);
    for(const b of points){
      if((a[2]>=.5)!==(b[2]>=.5)){
        const f=(.5-a[2])/(b[2]-a[2]);
        const lerp=(i,origin)=>origin+2*((1-f)*(a[i]-origin)*Math.max(.1,a[2])+f*(b[i]-origin)*Math.max(.1,b[2]));
        clipped.push([lerp(0,cam.center),lerp(1,cam.horizon)]);
      }
      if(b[2]>=.5)clipped.push(b);
      a=b;
    }
    if(clipped.length>=3)slab(c,clipped,ink);
  }
  function section(a,b,l,r,i){
    const t=(a+b)/2,d=(l+r)/2,z=height(t);
    const [x,y]=bypassPosition(t,d),[u,v,depth]=p(x,y,z);
    if(street){
      // The ceiling crosses the near plane above the lens. Never discard
      // an entire panel by its centre when the far corners are in view.
      if(depth< -3.05||depth>cam.far||depth>3.2&&(u< -cam.focal*6/depth||u>cam.w+cam.focal*6/depth))return;
    }else if(Math.abs(u-s.screen[0])>1100||Math.abs(v-s.screen[1])>700)return;
    const upper=!street||cam.eye>=z;
    const alpha=under&&!street?Math.min(1,.13+Math.hypot(u-s.screen[0],v-s.screen[1])/160):1;
    add(x,y,()=>{
      const band=(m,n,h,k,ink)=>panel([at(a,m,h),at(a,n,k),at(b,n,k),at(b,m,h)],ink);
      if(upper){
        band(l,r,0,0,pavement);
        for(const o of [-12.2,-8.9,-5.2,-1.53,1.53,5.2,8.9,12.2]){
          if(o<l||o>=r)continue;
          const rim=Math.abs(o)>11||Math.abs(o)<2;
          if(rim||i%3===1)band(o,o+.12,.02,.02,rim?white:trim);
        }
        if(l===0||r===0){
          const q=l===0?1:-1;
          band(0,q*.91,.1,.1,edge);
          band(q*.86,q*.86,0,.46,i%2?paint:black);
          band(0,q*.86,.46,.46,trim);
        }
      }else{
        band(l,r,-1.2,-1.2,shade);
        band(l,l+.24,-1.25,-1.25,edge);
        if(i%2===1)panel([at(a,l,-1.22),at(a,r,-1.22),at(a+.11,r,-1.22),at(a+.11,l,-1.22)],black);
        if(Math.abs(d)<6&&i%3===0){
          const m=t-.78,n=t+.78;
          panel([at(m,d,-1.27),at(n,d,-1.27),at(n,d+.3,-1.27),at(m,d+.3,-1.27)],night?'#ffddb0':'#ccbea3');
        }
      }
      if(l!==-13.35&&r!==13.35)return;
      const q=d<0?-1:1,D=13.35*q;
      const bottom=Math.max(-z,-1.2);
      if(z>1.2&&(t< -20||t>125))
        panel([at(a,D,-height(a)),at(b,D,-height(b)),at(b,D,-1.19),at(a,D,-1.19)],night?'#354155':i%2?'#7d9195':'#899da3');
      band(D,D,bottom,-.25,edge);
      band(D,D,-.25,.06,trim);
      band(D,D,.06,.88,i%2?black:paint);
      band(D-q*.4,D,.88,.88,lip);
      band(D,D,.88,1,trim);
    },true,alpha);
  }
  // Split exactly at the endpoints so ramp slopes meet the level deck.
  for(const [start,end,count] of [[-ramp,0,24],[0,span,26],[span,span+ramp,24]]){
    for(let i=0;i<count;i++){
      const a=start+(end-start)*i/count,b=start+(end-start)*(i+1)/count;
      for(const l of [-13.35,-8.9,-4.45,0,4.45,8.9])section(a,b,l,l===8.9?13.35:l+4.45,i);
    }
  }
}
