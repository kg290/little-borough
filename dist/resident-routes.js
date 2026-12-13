import {canStand,routeTo} from './world.js';

// Walking distances use world tiles. A route can be sampled forwards or backwards
// at any hour, including when the clock jumps over a doorway or a shift change.
export function pathThrough(points){
  let length=0;
  const legs=[];
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y;
    const distance=Math.hypot(dx,dy);
    if(distance<.01)continue;
    legs.push({x,y,fx:dx/distance,fy:dy/distance,start:length,end:length+distance});
    length+=distance;
  }
  return {legs,length,start:points[0]};
}

export function roomWalk(room,from,to){
  const passable=(x,y)=>canStand(room,x,y,.26);
  const actor={x:from[0],y:from[1]};
  const narrow=(x,y)=>canStand(room,x,y,.245);
  return pathThrough([from,...(routeTo(room,actor,to,passable)||routeTo(room,actor,to,narrow)||[])]);
}

// A shuttle runs up and down every shaft. Both floor rendering and commuters
// sample this timetable, so a clock jump does not split a rider from the car.
export function liftTimetable(floors,index){
  const buildingId=floors[0].buildingId;
  const stops=floors.concat(floors.slice(1,-1).reverse());
  const interval=6,ride=3.5,door=.55;
  const period=stops.length*interval,offset=(index*7.37)%period;
  function departure(from,to,earliest){
    const index=to.floor>from.floor?from.floor:stops.length-from.floor;
    const first=offset+index*interval;
    return first+Math.ceil((earliest-first)/period)*period;
  }
  function sample(seconds){
    const phase=((seconds-offset)%period+period)%period;
    const i=Math.floor(phase/interval),t=phase-i*interval;
    const from=stops[i].floor,to=stops[(i+1)%stops.length].floor;
    const p=Math.min(1,Math.max(0,(t-door)/(ride-2*door)));
    const moving=p>0&&p<1;
    return {buildingId,from,to,floor:from+(to-from)*p*p*(3-2*p),
      openness:Math.min(1,Math.max(0,1-t/door,1-(ride-t)/door)),
      moving,direction:moving?Math.sign(to-from):0};
  }
  return {stops,floors,interval,ride,offset,departure,sample};
}

// Hundreds of commuters share one pavement network. Reserve the road for
// vehicles except at junctions, where the paving marks the crossings.
export function pavements(street){
  const [left,top,right,bottom]=street.bounds;
  const width=right-left-1,height=bottom-top-1,count=width*height;
  const roads=street.rideZones.filter(([l,t,r,b])=>r-l>30||b-t>30);
  const horizontal=roads.filter(([l,t,r,b])=>r-l>b-t);
  const vertical=roads.filter(([l,t,r,b])=>r-l<b-t);
  const nodes=new Array(count),adjacent=new Array(count),crossing=new Uint8Array(count);
  const northSouth=new Set([-40,-37,-32,-27,-20,-10,-7,-1,4,10,18,24,30,36,46,50,57,64,70,75,80]);
  const eastWest=new Set([-10.2,-6,0,8.4,12.7,18,24.95,28.85,33,37]);
  const curb=new Map([[-10,-10.2],[8,8.4],[13,12.7],[25,24.95],[29,28.85]]);
  function pavement(x,y,index){
    const onVertical=vertical.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
    const onHorizontal=horizontal.some(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b);
    if(onVertical&&!eastWest.has(y))return false;
    if(onHorizontal&&!northSouth.has(x))return false;
    crossing[index]=onVertical||onHorizontal;
    return true;
  }
  // Inflate obstacles once and compare each axis-aligned edge to the few
  // rectangles that actually touch its row or column.
  const blocks=street.solids.map(([x,y,r,b])=>[x-.24,y-.24,r+.24,b+.24]);
  const colBlocks=Array.from({length:width},(_,col)=>{
    const x=left+col+1;
    return blocks.filter(([l,,r])=>x>=l&&x<=r);
  });
  function connect(a,b,obstacles,axis){
    const end=nodes[b];
    if(!end)return;
    for(const rect of obstacles)if(nodes[a][axis]>=rect[axis]&&end[axis]<=rect[axis+2])return;
    adjacent[a].push(b);
    adjacent[b].push(a);
  }
  for(let row=0;row<height;row++){
    // Keep the narrow strip between the waiting shelters and passing buses.
    const y=curb.get(top+row+1)??top+row+1;
    const rowBlocks=blocks.filter(([,t,,b])=>y>=t&&y<=b);
    for(let col=0;col<width;col++){
      const x=left+col+1,i=row*width+col;
      if(!pavement(x,y,i)||rowBlocks.some(rect=>x>=rect[0]&&x<=rect[2]))continue;
      nodes[i]=[x,y];adjacent[i]=[];
      if(col)connect(i,i-1,rowBlocks,0);
      if(row)connect(i,i-width,colBlocks[col],1);
    }
  }
  const queue=new Int32Array(count),previous=new Int32Array(count);
  function flood(start,end){
    previous.fill(-1);previous[start]=start;queue[0]=start;
    let write=1;
    for(let read=0;read<write;read++){
      const index=queue[read];
      if(index===end)break;
      for(const next of adjacent[index])if(previous[next]===-1){
        previous[next]=index;queue[write++]=next;
      }
    }
  }
  // A fenced-off yard cannot serve as a home or a destination.
  flood(nodes.findIndex(n=>n&&n[0]===0&&n[1]===8.4));
  const connected=previous.slice();
  function nearest(x,y){
    const col=Math.round(x-left-1),row=Math.round(y-top-1);
    let best=-1,score=Infinity;
    for(let r=0;r<=Math.max(width,height)&&score>0;r++){
      for(let j=Math.max(0,row-r);j<=Math.min(height-1,row+r);j++){
        for(let i=Math.max(0,col-r);i<=Math.min(width-1,col+r);i++){
          if(Math.abs(i-col)<r&&Math.abs(j-row)<r)continue;
          const index=j*width+i;
          if(connected[index]===-1||crossing[index])continue;
          const [nx,ny]=nodes[index],distance=(nx-x)**2+(ny-y)**2;
          if(distance<score){best=index;score=distance;}
        }
      }
      if(score<(r+.5)**2)break;
    }
    return best;
  }
  function path(start,end){
    flood(start,end);
    const points=[nodes[end]];
    let lastDirection=0;
    for(let i=end;i!==start;i=previous[i]){
      const direction=previous[i]-i;
      if(lastDirection&&direction!==lastDirection)points.push(nodes[i]);
      lastDirection=direction;
    }
    points.push(nodes[start]);
    return pathThrough(points.reverse());
  }
  return {nearest,path,nodes};
}
