export function validPoint(point) {
  return Array.isArray(point) && point.length === 2 && point.every(Number.isFinite);
}

export function project(x, y, z = 0) {
  return [(x - y) * 16, (x + y) * 8 - z];
}

// The art and hit masks use 2:1 tiles. Apply the steeper play view at the
// viewport, using its inverse for steering so a diagonal still looks diagonal.
export const playPitch=1.085;
export function screenDirection(horizontal, vertical) {
  const depth=vertical*2/playPitch;
  const x = horizontal + depth;
  const y = depth - horizontal;
  const length = Math.hypot(x, y);
  const strength = Math.min(1, Math.hypot(horizontal, vertical));
  return length ? [x / length * strength, y / length * strength] : [0, 0];
}

const solidBuckets=new WeakMap();
const CELL=4;
function nearbySolids(solids,x,y,radius) {
  if(solids.length<36)return solids;
  let grid=solidBuckets.get(solids);
  if(!grid){
    grid=new Map();solidBuckets.set(solids,grid);
    for(const rect of solids)for(let j=Math.floor(rect[1]/CELL);j<=Math.floor(rect[3]/CELL);j++){
      for(let i=Math.floor(rect[0]/CELL);i<=Math.floor(rect[2]/CELL);i++){
        const key=i+','+j;
        if(!grid.has(key))grid.set(key,[]);
        grid.get(key).push(rect);
      }
    }
  }
  const l=Math.floor((x-radius)/CELL),r=Math.floor((x+radius)/CELL);
  const t=Math.floor((y-radius)/CELL),b=Math.floor((y+radius)/CELL);
  if(l===r&&t===b)return grid.get(l+','+t)||[];
  const items=[];
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
    const cell=grid.get(i+','+j);if(cell)items.push(...cell);
  }
  return items;
}
export function canStand(scene,x,y,radius=.23) {
  const [left,rear,right,front]=scene.bounds;
  if(!Number.isFinite(x+y)||x-radius<left||y-radius<rear||x+radius>right||y+radius>front)return false;
  for(const [x0,y0,x1,y1] of nearbySolids(scene.solids,x,y,radius)){
    const dx=x-Math.max(x0,Math.min(x,x1)),dy=y-Math.max(y0,Math.min(y,y1));
    if(dx*dx+dy*dy<radius*radius)return false;
  }
  return true;
}

export function moveActor(actor, dx, dy, allowed) {
  const x = actor.x, y = actor.y;
  if (allowed(x + dx, y + dy)) {
    actor.x += dx;
    actor.y += dy;
  } else {
    if (dx && allowed(actor.x + dx, actor.y)) actor.x += dx;
    if (dy && allowed(actor.x, actor.y + dy)) actor.y += dy;
  }
  return Math.hypot(actor.x - x, actor.y - y);
}

export function findFeature(scene, actor, features=scene.features) {
  let best = null, bestScore = Infinity;
  for (const feature of features) {
    const dx = feature.x - actor.x, dy = feature.y - actor.y;
    const distance = Math.hypot(dx, dy);
    if (distance > (feature.range ?? 1.4)) continue;
    const toward = distance ? (dx * actor.fx + dy * actor.fy) / distance : 0;
    const score = distance - toward * 0.22;
    if (score >= bestScore) continue;
    let clear = true;
    for (let k = 0.2; k < 1; k += 0.2) {
      if (!canStand(scene, actor.x + dx * k, actor.y + dy * k, 0.02)) { clear = false; break; }
    }
    if (clear) { best = feature; bestScore = score; }
  }
  return best;
}

// Plan in half tiles and keep long straight stretches continuous underfoot.
export function routeTo(scene,actor,goal,allowed=(x,y)=>canStand(scene,x,y)) {
  if(!validPoint(goal)||!allowed(...goal))return null;
  const start=[actor.x,actor.y];
  function clear(a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.17));
    for(let i=1;i<=steps;i++)if(!allowed(a[0]+dx*i/steps,a[1]+dy*i/steps))return false;
    return true;
  }
  if(clear(start,goal))return [goal];
  const open=[],visited=new Map(),key=(x,y)=>x+','+y;
  const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
  function push(x,y,cost,parent){
    const id=key(x,y),previous=visited.get(id);
    if(previous&&previous.cost<=cost+.00001)return;
    const node={x,y,cost,parent,rank:cost+Math.hypot(goal[0]-x/2,goal[1]-y/2)};
    visited.set(id,node);
    let i=open.length;open.push(node);
    while(i>0){const p=(i-1)>>1;if(open[p].rank<=node.rank)break;open[i]=open[p];i=p;}
    open[i]=node;
  }
  function pop(){
    const result=open[0],last=open.pop();
    if(open.length){
      let i=0;
      while(i*2+1<open.length){
        let child=i*2+1;
        if(child+1<open.length&&open[child+1].rank<open[child].rank)child++;
        if(open[child].rank>=last.rank)break;
        open[i]=open[child];i=child;
      }
      open[i]=last;
    }
    return result;
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=Math.round(start[0]*2)+i,y=Math.round(start[1]*2)+j;
    if(clear(start,[x/2,y/2]))push(x,y,Math.hypot(start[0]-x/2,start[1]-y/2),null);
  }
  while(open.length){
    const n=pop();
    if(n!==visited.get(key(n.x,n.y)))continue;
    const at=[n.x/2,n.y/2];
    if(Math.hypot(at[0]-goal[0],at[1]-goal[1])<=1&&clear(at,goal)){
      const points=[goal];
      for(let v=n;v;v=v.parent)points.push([v.x/2,v.y/2]);
      points.reverse();let from=start,head=0;const route=[];
      while(head<points.length){
        let last=head;
        while(last+1<points.length&&clear(from,points[last+1]))last++;
        from=points[last];route.push(from);head=last+1;
      }
      return route;
    }
    for(const [dx,dy] of dirs){
      const x=n.x+dx,y=n.y+dy,cost=n.cost+(dx&&dy?.70710678:.5);
      if((visited.get(key(x,y))?.cost??Infinity)<=cost+.00001)continue;
      if(dx&&dy&&(!allowed(x/2,at[1])||!allowed(at[0],y/2)))continue;
      if(clear(at,[x/2,y/2]))push(x,y,cost,n);
    }
  }
  return null;
}

export function loadStore() {
  return new Promise(resolve => {
    let request;
    try { request = indexedDB.open('little-borough', 1); } catch { resolve(null); return; }
    request.onupgradeneeded = () => request.result.createObjectStore('world');
    request.onblocked = request.onerror = () => resolve(null);
    request.onsuccess = () => resolve(request.result);
  });
}

export function readSave(db) {
  if (!db) return Promise.resolve(null);
  return new Promise(resolve => {
    const request = db.transaction('world').objectStore('world').get('outing');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  });
}

export function writeSave(db, record) {
  if (!db) return Promise.resolve(false);
  return new Promise(resolve => {
    try {
      const tx = db.transaction('world', 'readwrite');
      tx.oncomplete = () => resolve(true);
      tx.onerror = tx.onabort = () => resolve(false);
      tx.objectStore('world').put(record, 'outing');
    } catch { resolve(false); }
  });
}
