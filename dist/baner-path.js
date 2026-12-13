// Coordinates are metres east and south of Amar Paradigm.
import {bounds as worldBounds,district,publicWay} from './baner-world.js';

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const cell=x=>Math.floor(x/40);
const key=(i,j)=>i*1024+j;
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];

export function project(p,a,b){
  const x=b[0]-a[0],y=b[1]-a[1];
  const t=((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y);
  return t<=0?a:t>=1?b:mix(a,b,t);
}

function bounds(poly){
  const {left,top,right,bottom}=worldBounds(poly);
  return [left,top,right,bottom];
}

function index(grid,item,[l,t,r,b]){
  for(let i=cell(l);i<=cell(r);i++)for(let j=cell(t);j<=cell(b);j++){
    const k=key(i,j);
    if(!grid.has(k))grid.set(k,[]);
    grid.get(k).push(item);
  }
}

function crossesRay(a,b,x,y){
  return (a[1]>y)!==(b[1]>y)&&x<a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]);
}

function contains({poly,box:[l,t,r,b],rows},x,y){
  if(x<l||x>r||y<t||y>b)return false;
  let inside=false;
  // A river outline can span kilometres. Keep only the original edges that
  // can cross the horizontal ray in this 40 m row, preserving exact vertices.
  if(rows){
    const row=cell(y);
    let edges=rows.get(row);
    if(!edges){
      edges=[];
      for(let i=0,j=poly.length-1;i<poly.length;j=i++){
        const a=poly[j],b=poly[i];
        if(cell(Math.min(a[1],b[1]))<=row&&cell(Math.max(a[1],b[1]))>=row)edges.push(a,b);
      }
      rows.set(row,edges);
    }
    for(let i=0;i<edges.length;i+=2){
      if(crossesRay(edges[i],edges[i+1],x,y))inside=!inside;
    }
    return inside;
  }
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    if(crossesRay(poly[j],poly[i],x,y))inside=!inside;
  }
  return inside;
}

// Only a shared vertex connects OSM ways. Crossing under a flyover doesn't
// let a walker turn onto the deck.
export function search(start,end,neighbors,limit=Infinity,passable){
  const best=new Map(),open=[];
  function visit(p,cost,prev){
    const id=p.join(',');
    if(best.get(id)<=cost)return;
    // Only test geometry when this step could improve the local route.
    if(passable&&prev&&!passable(prev.p,p))return;
    best.set(id,cost);
    const rank=cost+distance(p,end);
    let l=0,r=open.length;
    while(l<r){
      const m=(l+r)>>1;
      if(open[m].rank>rank)l=m+1;else r=m;
    }
    open.splice(l,0,{p,id,rank,cost,prev});
  }
  visit(start,0,null);
  while(open.length&&limit-->0){
    const n=open.pop();
    if(best.get(n.id)<n.cost)continue;
    if(!distance(n.p,end)){
      const path=[];
      for(let at=n;at;at=at.prev)path.push(at.p);
      return path.reverse();
    }
    for(const p of neighbors(n.p))visit(p,n.cost+distance(n.p,p),n);
  }
  return null;
}

export function createPaths(map){
  const {roads,buildings=[],areas=[],barriers=[]}=map;
  const region=district(map);
  const span=Math.hypot(region.right-region.left,region.bottom-region.top);
  const obstacles=new Map(),streets=new Map();
  function block({poly,layer=0},water){
    const box=bounds(poly);
    const [l,t,r,b]=box;
    const rows=poly.length>32&&b-t>40?new Map():null;
    index(obstacles,{poly,box,water,layer,rows},[Math.max(region.left,l),Math.max(region.top,t),
      Math.min(region.right,r),Math.min(region.bottom,b)]);
  }
  for(const b of buildings)if(b.kind!=='train_station')block(b,false);
  for(const wall of barriers)block(wall,null);
  for(const a of areas){
    if(a.kind==='water')block(a,true);
    // The road renderer strokes river and stream centrelines with round
    // joins. Block that strip, not a polygon closing across all the bends.
    const radius=a.kind==='river'?10:a.kind==='stream'?1.5:0;
    if(!radius||a.tunnel)continue;
    for(let i=1;i<a.poly.length;i++){
      const p=a.poly[i-1],q=a.poly[i];
      if(!region.contains(...p,distance(p,q)+radius))continue;
      const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const poly=[];
      for(const end of [p,q])for(let j=0;j<=8;j++){
        const t=angle+(end===p?1:-1)*Math.PI/2+j*Math.PI/8;
        poly.push([end[0]+radius*Math.cos(t),end[1]+radius*Math.sin(t)]);
      }
      block({poly},true);
    }
  }
  const publicWays=roads.filter(publicWay);
  // A mapped bridge or passage clears only its own width. Keep the rest of
  // the footprint solid, including any separately drawn walls across it.
  for(const r of publicWays){
    for(let i=1;i<r.poly.length;i++){
      const a=r.poly[i-1],b=r.poly[i],half=r.width/2;
      const l=Math.min(a[0],b[0])-half,u=Math.max(a[0],b[0])+half;
      const t=Math.min(a[1],b[1])-half,v=Math.max(a[1],b[1])+half;
      const span=[a,b,half];
      for(let x=cell(l);x<=cell(u);x++)for(let y=cell(t);y<=cell(v);y++){
        const lot=obstacles.get(key(x,y));
        if(!lot)continue;
        for(const area of lot){
          if(area.water===null)continue;
          if(area.water?!r.bridge:area.layer===(r.layer||0)&&r.tunnel!=='building_passage')continue;
          const [left,top,right,bottom]=area.box;
          if(left>u||right<l||top>v||bottom<t)continue;
          (area.spans??=new Set()).add(span);
        }
      }
    }
  }
  function passage(area,p){
    if(area.spans)for(const [a,b,r] of area.spans)if(distance(p,project(p,a,b))<=r)return true;
    return false;
  }
  function canWalk(x,y){
    if(!region.contains(x,y))return false;
    const lot=obstacles.get(key(cell(x),cell(y)));
    if(lot)for(const area of lot){
      if(contains(area,x,y)&&!passage(area,[x,y]))return false;
    }
    return true;
  }
  // Test the actual footprint edges. Sampling alone can miss a thin corner.
  function clear(a,b){
    if(!canWalk(...a)||!canWalk(...b))return false;
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const l=Math.min(a[0],b[0]),r=Math.max(a[0],b[0]);
    const t=Math.min(a[1],b[1]),d=Math.max(a[1],b[1]);
    let crossing=false;
    for(let i=cell(l);i<=cell(r);i++)for(let j=cell(t);j<=cell(d);j++){
      const lot=obstacles.get(key(i,j));
      if(!lot)continue;
      for(const area of lot){
        const [x,y,w,h]=area.box;
        if(x>r||w<l||y>d||h<t)continue;
        const poly=area.poly;
        if(area.spans)crossing=true;
        for(let k=0,m=poly.length-1;k<poly.length;m=k++){
          const p=poly[m],q=poly[k],u=q[0]-p[0],v=q[1]-p[1],det=dx*v-dy*u;
          if(!det)continue;
          const sx=p[0]-a[0],sy=p[1]-a[1];
          const at=(sx*v-sy*u)/det,cross=(sx*dy-sy*dx)/det;
          if(at>=0&&at<=1&&cross>=0&&cross<=1&&!passage(area,mix(a,b,at)))return false;
        }
      }
    }
    if(crossing){
      const n=Math.ceil(distance(a,b));
      for(let i=1;i<n;i++)if(!canWalk(...mix(a,b,i/n)))return false;
    }
    return true;
  }

  const nodes=new Map(),links=new Map(),groups=new Map();
  function vertex(p){
    const id=p.join(',');
    if(nodes.has(id))return nodes.get(id);
    nodes.set(id,p);links.set(p,[]);
    return p;
  }
  function connect(a,b){
    const length=distance(a,b);
    if(length<.001||!region.contains(...a,length)||!region.contains(...b,length))return;
    if(!clear(a,b)){
      // Preserve the usable portion of a street clipped by a footprint or the rim.
      if(length>1){
        const mid=mix(a,b,.5);
        connect(a,mid);connect(mid,b);
      }
      return;
    }
    a=vertex(a);b=vertex(b);
    links.get(a).push(b);links.get(b).push(a);
    index(streets,{a,b},bounds([a,b]));
  }
  // Walking and local collisions need only the obstacle index. Build the
  // street network in idle slices, finishing on demand for an early route.
  let network,building=buildNetwork();
  function* buildNetwork(){
    let count=0;
    for(const {poly} of publicWays){
      for(let i=1;i<poly.length;i++){
        connect(poly[i-1],poly[i]);
        if(++count%32===0)yield;
      }
    }
    nodes.clear();
    for(const v of links.keys()){
      if(groups.has(v))continue;
      const group={size:0},pending=[v];
      while(pending.length){
        const p=pending.pop();
        if(groups.has(p))continue;
        groups.set(p,group);group.size++;
        pending.push(...links.get(p));
        if(++count%128===0)yield;
      }
      if(!network||network.size<group.size)network=group;
    }
  }
  function warmup(deadline){
    if(!building)return true;
    while(!building.next().done){
      if(deadline&&deadline.timeRemaining()<=1)return false;
    }
    building=null;
    return true;
  }

  function closest(p,group){
    warmup();
    let result=null;
    for(let range=40;range<span*2+80;range*=2){
      for(let i=cell(p[0]-range);i<=cell(p[0]+range);i++)for(let j=cell(p[1]-range);j<=cell(p[1]+range);j++){
        const segments=streets.get(key(i,j));
        if(!segments)continue;
        for(const {a,b} of segments){
          if(group&&groups.get(a)!==group)continue;
          const q=project(p,a,b),d=distance(p,q);
          if(!result||d<result.d)result={a,b,q,d};
        }
      }
      if(!network||result&&result.d<=range)break;
    }
    return result;
  }
  function nearest(x,y){
    return closest([x,y])?.q??null;
  }
  function restore(pos){
    if(!Array.isArray(pos)||pos.length!==2||!pos.every(Number.isFinite)||!region.contains(...pos))return null;
    return canWalk(...pos)?pos:nearest(...pos);
  }

  // A small metre grid handles the first/last steps off-road, without
  // rasterising the entire district. Returned segments keep free line of sight.
  function local(a,b){
    if(clear(a,b))return [a,b];
    const span=distance(a,b),step=span>120?4:span>36?2:1;
    const path=search(a,b,p=>{
      if(distance(p,b)<step*2&&clear(p,b))return [b];
      const next=[];
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j){
        const q=[Math.round(p[0]/step+i)*step,Math.round(p[1]/step+j)*step];
        next.push(q);
      }
      return next;
    },3000,clear);
    if(!path)return null;
    const result=[a];
    for(let i=1;i<path.length;i++){
      if(i===path.length-1||!clear(result.at(-1),path[i+1]))result.push(path[i]);
    }
    return result;
  }

  function route(from,to,localRange=45){
    if(!canWalk(...from)||!Number.isFinite(to[0]+to[1]))return [];
    const end=canWalk(...to)?to:nearest(...to);
    if(!end||!distance(from,end))return [];
    const localTrip=distance(from,end)<localRange;
    if(!localTrip)warmup();
    if(localTrip||!network){
      const short=local(from,end);
      if(short)return short.slice(1);
    }
    let src=closest(from),dst=closest(end);
    if(!src||!dst)return [];
    if(groups.get(src.a)!==groups.get(dst.a)){
      src=closest(from,network);dst=closest(end,network);
    }
    const first=local(from,src.q),last=local(dst.q,end);
    if(!first||!last)return [];
    const same=src.a===dst.a&&src.b===dst.b;
    const path=same?[src.q,dst.q]:search(src.q,dst.q,p=>{
      const next=links.get(p)||[src.a,src.b];
      return p===dst.a||p===dst.b?[...next,dst.q]:next;
    });
    if(!path)return [];
    const result=[...first,...path,...last].filter((p,i,list)=>i&&distance(p,list[i-1])>1e-6);
    if(result.length)result[result.length-1]=end;
    return result;
  }

  return {canWalk,nearest,route,clear,restore,region,warmup};
}
