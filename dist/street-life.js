import {canStand} from './world.js';
import {drawBird} from './actors.js';


const feedingSpots=[
  [65.48,12.87],[55.32,8.02],[77.5,14.5],[14.5,13.6],[3.4,8.02],
  [6.3,24.6],[-12.6,13.2],[-35.7,7.77],[33,8.14],[43.85,26.18],
  [-4.2,-5.9],[68.35,-10.7],[29.8,34.9],[-36.73,36.6],[50.9,28.97],
  [-68.81,1.03],[-50.5,17.15],[89.88,36.74],[106.97,7.25]
];
function flight(g,[u,v],bird,t){
  g.save();
  g.translate(Math.round(u),Math.round(v));
  g.fillStyle='rgba(48,53,66,.28)';g.fillRect(-4,-1,8,2);
  g.translate(0,-Math.round(bird.z));
  if(bird.facing<0)g.scale(-1,1);
  const flap=Math.sin(t*31+bird.seed);
  const wing=(side,colour)=>{
    for(let i=1;i<=6;i++){
      g.fillStyle=i>4?'#485361':colour;
      g.fillRect(side*i-2,Math.round(-3-flap*i-i*.25),4-(i>>2),i<4?3:2);
    }
  };
  wing(-1,'#85909c');
  g.fillStyle='#3b4652';g.fillRect(-5,-2,9,2);g.fillRect(2,-5,3,4);
  g.fillStyle='#a4b2bf';g.fillRect(-2,-3,5,2);g.fillStyle='#517671';g.fillRect(2,-4,2,2);
  g.fillStyle='#ffc057';g.fillRect(5,-4,2,1);wing(1,'#bfccd0');g.restore();
}

// Sample nearby pavement before take-off. A bird may cross an obstacle in
// flight, but its feet always land on open ground, clear of the character.
function scatter(bird,scene,player,t){
  const angle=Math.atan2(bird.y-player.y,bird.x-player.x)+Math.sin(bird.seed)*.7;
  for(let i=0;i<14;i++){
    const a=angle+(i%2?1:-1)*.26*i,d=(i<7?4.7:3.4)+Math.cos(bird.seed);
    const x=bird.x+Math.cos(a)*d,y=bird.y+Math.sin(a)*d;
    if(!canStand(scene,x,y,.16)||Math.hypot(x-player.x,y-player.y)<2.65)continue;
    takeOff(bird,x,y,t);return;
  }
}
function takeOff(b,x,y,t){
  b.trip={x,y,fromX:b.x,fromY:b.y,start:t,duration:.65+Math.hypot(b.x-x,b.y-y)*.107};
  b.facing=Math.sign(x-b.x-y+b.y)||1;
}
export function createFlock(scene){
  const birds=[];
  for(const [i,[x,y]] of feedingSpots.entries()){
    for(const [j,[dx,dy]] of [[0,0],[.55,.1],[.08,.68]].entries()){
      if(j===2&&i%2)continue;
      const a=x+dx,b=y+dy;
      if(canStand(scene,a,b,.16))birds.push({x:a,y:b,z:0,homeX:a,homeY:b,seed:i*7+j*2,facing:1});
    }
  }
  function step(state){
    const {t,player,riding}=state;
    const near=(x,y)=>state.scene===scene.id?Math.hypot(x-player.x,y-player.y):Infinity;
    for(const b of birds){
      if(state.reduced){
        b.trip=null;b.x=b.homeX;b.y=b.homeY;b.z=0;continue;
      }
      if(b.trip){
        const f=b.trip,s=Math.min(1,(t-f.start)/f.duration),k=s*s*(3-2*s);
        b.x=f.fromX+(f.x-f.fromX)*k;b.y=f.fromY+(f.y-f.fromY)*k;
        b.z=Math.sin(s*Math.PI)*(22+4*Math.sin(b.seed));
        if(s===1){b.trip=null;b.z=0;b.rest=t+3.5+Math.cos(b.seed);}
      }else if(near(b.x,b.y)<(riding?2.25:1.55)+Math.sin(b.seed)*.18)scatter(b,scene,player,t);
      else if(t>b.rest&&near(b.homeX,b.homeY)>3.4&&(b.x!==b.homeX||b.y!==b.homeY))takeOff(b,b.homeX,b.homeY,t);
    }
  }
  function layers(state){
    const time=state.clockTime??state.time;
    if(time<5||time>=19.5)return [];
    const t=state.reduced?0:state.t;
    return birds.map(b=>({depth:b.x+b.y+.04+b.z/10,draw(g,p){
      const at=p(b.x,b.y);
      if(b.trip)flight(g,at,b,t);
      else drawBird(g,at,t,b.seed);
    }}));
  }
  return {step,layers,birds};
}

function newspaper(g,[u,v],t,seed,z){
  g.save();g.translate(Math.round(u),Math.round(v));
  g.fillStyle='#4f473f4a';g.fillRect(-5,0,10,2);
  g.translate(0,-Math.round(z));
  const turn=t*5+seed,fold=z>1?Math.cos(turn):.88;
  g.rotate((Math.round(2*Math.sin(t*2+seed))+.75)*Math.PI/9);
  g.scale(1,fold<0?-1:1);
  const h=Math.max(1,Math.round(6*Math.abs(fold)));
  g.fillStyle='#695546';g.fillRect(-5,-h+1,10,h);
  g.fillStyle='#f3e5c2';g.fillRect(-5,-h,10,h);
  if(h>2){
    g.fillStyle='#903d2b';g.fillRect(-4,1-h,8,1);
    g.fillStyle='#777460';g.fillRect(-4,2-h,3,h-2);
    for(let i=3;i<h;i+=2)g.fillRect(0,i-h,4,1);
  }
  if(z>1){g.fillStyle='#edce91';g.fillRect(3,-h-1,2,2);}
  g.restore();
}

// Paper skitters in gusts, catching air and settling between gusts. Wrap at the
// two shoreline edges so the paper travels continuously across each road.
const lanes=[9.34,11.75,26.62,-8.8];
export function paperLayers(state,[start,,end]){
  const t=state.reduced?0:state.t;
  const layers=[];
  for(const [row,lane] of lanes.entries()){
    const distance=end-start;
    for(let i=0;i<6;i++){
      const seed=(row*6+i)*1.17;
      const beat=t*1.23+seed;
      const gust=(1-Math.cos(beat))*.5;
      const x=start+((i*distance/6+row*13.3+2.14*(t-Math.sin(beat)/1.23))%distance+distance)%distance;
      const y=lane+Math.sin(beat*.5+seed)*.43;
      const z=state.reduced?0:gust*gust*(2+Math.abs(Math.sin(beat*2.5))*6);
      layers.push({depth:x+y+.03,draw(g,p){newspaper(g,p(x,y),t,seed,z);}});
    }
  }
  return layers;
}
