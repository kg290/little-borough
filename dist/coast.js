import {canStand} from './world.js';
import {coastArt,travelSign} from './coast-art.js';

const beaches=[
  {id:'shell-beach',name:'Shell Beach',x:16,street:[-68.95,38.18],from:'Orchard Green'},
  {id:'crescent-bay',name:'Crescent Bay',x:96,street:[106.73,38.17],from:'Harbor Point'}
];
export const coastEntrances=beaches.map(({id,name,x,street:[u,v]})=>({
  id,x:u,y:v,action:'travel',label:'Visit '+name,target:'coast',landing:[x,7]
}));
export function coastStreetLayers(point,state){
  return coastEntrances.map(f=>travelSign(point,state,f.x-.89,f.y+.48,'BEACH'));
}

// Signed distance measured in tiles. Share the exact tidal line between the art and movement.
const islands=[[31,36,6.4,4.6],[76,34,7.8,5.3],[56,44,4.7,2.9]];
function shoreline(x){
  return 15.2+1.5*Math.sin(x*.187+1.5)+.52*Math.cos(x*.54)+.25*Math.sin(x*1.27)
    +7.8*Math.exp(-((x-55)**2)/46);
}
function depth(x,y,tide=shoreline(x)){
  let d=y-tide;
  if(y>18)for(const [u,v,w,h] of islands){
    const dx=(x-u)*h/w,dy=y-v;
    if(dx*dx+dy*dy<(d+h)**2)d=Math.min(d,Math.sqrt(dx*dx+dy*dy)-h);
  }
  return d;
}
const onJetty=(x,y,pad=0)=>y<=21.3+pad&&y>=9-pad&&beaches.some(b=>Math.abs(x-b.x)<=1.1+pad);
const props=[],features=[],solids=[],lights=[];
function prop(kind,x,y,v=0,w=0,h=w){
  props.push({kind,x,y,v,sort:(w+h)*.28});
  if(w)solids.push([x-w/2,y-h/2,x+w/2,y+h/2]);
  if(kind==='lamp')lights.push({x,y,height:35,radius:23});
}
function seat(id,x,y,text){
  props.push({kind:'bench',x,y,v:0,sort:.8});
  solids.push([x,y,x+1.7,y+.55]);
  features.push({id,x:x+.8,y:y+1.08,action:'sit',label:'Sit by the sea',text,
    seat:[x+.83,y+.31,5],seatDepth:x+y+.92,seatFacing:[0,1]});
}
function inspect(id,x,y,label,text){features.push({id,x,y,label,text,action:'inspect'});}
for(const [i,b] of beaches.entries()){
  const {x,id,street,from}=b;
  features.push({id:id+'-return',x,y:5,action:'travel',label:'Return to '+from,target:'court',landing:street.slice()});
  features.push({id:id+'-jetty',x,y:20,action:'coast',label:b.name+' jetty',range:1.5});
  for(const [dx,y] of [[-1.8,4.3],[2.1,4.27],[-1,11.85],[-1,19.22]])prop('lamp',x+dx,y,0,.22);
  prop('rescue',x+1,14.6,0,.3);
  for(const y of [12,15.7,18.2,21.1])for(const side of [-1,1])prop('post',x+side*.96,y);
  for(const dx of i?[-7.3,-4.2,5,10.6]:[-11,-7,-4,4.5,8.3,12]){
    const u=x+dx,v=shoreline(u)-3.3-(dx%3)*.55;
    prop('parasol',u,v,(i*2+Math.round(dx+12))%4,.26);
    prop('blanket',u+.55,v+.67,i);
  }
  for(const [dx,y] of [[-13,5.6],[-8,3.2],[-6.2,4.05],[-3.4,6.9],[3,6.28],[6.12,2.16],[13,3.02]]){
    prop('palm',x+dx,y,Math.round(dx+14)%4,.53);
  }
  for(let j=0;j<3;j++)prop('hut',x+4.2+j*2.57,4.32+(i&&j!==1?-1:0),i*3+j,2.2,1.96);
  inspect(id+'-cabins',x+6.77,6,'Look inside a bathing hut',i?'A row of striped towels dries on a brass rail. Blue chalk marks last summer’s high tide.':'A pair of sandy shoes sits beside a string bag filled with polished shells.');
  prop('kiosk',x-10.51,5.15,1);
  solids.push([x-10.51,5.15,x-9,6.26]);
  inspect(id+'-stall',x-9.8,6.93,i?'Read the chalk menu':'Check the ice box',i?'Grilled corn, mango slices and fresh lime soda. A tiny brass bell keeps the menu in place.':'The last paper-wrapped fruit ice sits on a bed of bright blue freezer blocks.');
  seat(id+'-seat',x-6.8,6.93,i?'The lighthouse is just visible over the tops of the dunes.':'The surf rolls up over a hundred tiny pink shells.');
}
prop('boards',84.7,9.88,0,2.07,.71);
inspect('board-rental',84.7,10.78,'Read the surf report','Gentle rollers until mid-afternoon. The board hire ticket says to bring them back before the tide turns.');
prop('boards',103.62,9.3,0,2.07,.71);
prop('sandcastle',22.4,11.63,0,.77);
prop('sandcastle',7.34,10.5,0,.77);
inspect('shell-castle',22.4,12.6,'Inspect the sandcastle','Tiny scallop shells line the moat. A paper pennant flutters from the tallest tower.');
for(const x of [-8,-5,-3,115,118,121]){
  prop('palm',x,5.1+Math.sin(x*2.6),Math.abs(x)%4);
  prop('rock',x,shoreline(x)+.22,Math.abs(x)%4);
}
for(const x of [8,38,68,96])prop('workboat',x,55.5+Math.sin(x),0);
for(let x=-24;x<138;x+=3.2){
  const y=-1.2+Math.sin(x*1.73);
  prop('palm',x,y,Math.abs(Math.round(x))%4);
  prop('grass',x+1.7,y+1.3);
}
for(const x of [1,26,30,33,35,38,46,50,56,62,66,71,74,76,79,84,109,111]){
  const y=3+Math.cos(x)*1.7;
  prop('palm',x,y,x%4,.56);
  prop('grass',x-1.1,y+.6);
  prop('grass',x+.72,y-.36);
}
for(const x of [1,2,31,32,33,36,37,41,45,46,48,49,51,54,58,59,61,63,64,67,69,70,72,78,80,81,109,110,111]){
  const y=shoreline(x)-.68+Math.sin(x*9)*.59;
  prop('rock',x,y,x%4,1.03,.89);
  if(x%2)prop('grass',x-.68,y-1);
}
for(const x of [34,39,44,50,59,67,73,79]){
  prop('palm',x,8.7+Math.sin(x*3),x%4,.49);prop('grass',x+1,8.3);
}
for(const x of [36,46,54,63,72,82])prop('lamp',x,5.9,0,.23);
prop('netRack',38,11.41);prop('netRack',71.25,10.81);
solids.push([38,11.41,40.32,11.98],[71.25,10.81,73.57,11.38]);
prop('arch',53.2,11.64);solids.push([53.2,11.64,53.54,12.04],[56.75,11.64,57.09,12.04]);
seat('cape-seat',54.2,16.65,'A warm updraft lifts the gulls in slow circles above the headland.');
prop('lamp',52.63,16.88,0,.24);prop('lamp',57.42,16.88,0,.24);
prop('telescope',55.57,19.85,0,.47);
inspect('cape-lookout',55.46,20.63,'Look out to sea','Three little islands break the swell. You can make out a red pennant on the smallest one.');
for(const [i,[x,y,w]] of islands.entries()){
  prop('palm',x-1.52,y-.34,i,.58);prop('grass',x-2.1,y+.04);
  prop('rock',x+w*.63,y-.2,i,1,.89);
  prop('grass',x+w*.59,y+.48);
  if(i<2)prop('palm',x+1.31,y-1.91,3-i,.51);
  prop('pennant',x,y-.64,i,.22);
  inspect('islet-'+i,x,y+.24,['Read the sandbar marker','Inspect the seabird colony','Examine the red pennant'][i],[
    'A weathered plaque reads Gull Bank. The date underneath is almost gone.',
    'Round footprints in the sand lead to a driftwood nest tucked above the tide.',
    'The flag is stitched from sailcloth. Someone has tied a shell to the rope to keep it taut.'
  ][i]);
}
for(let x=3;x<112;x+=8.4)prop('buoy',x,48.85,x%2);
for(const x of [1.2,110.7])for(const y of [23,30,37,44])prop('buoy',x,y,1);
const coast={id:'coast',name:'The Coast',openAir:true,bounds:[0,0,112,50],spawn:[16,7],props,features,solids,lights,buildings:[],
  areas:[
    {id:'shell',name:'Shell Beach',bounds:[0,0,36,22],activityPoint:[16,10]},
    {id:'cape',name:'The Headland',bounds:[36,0,78,24],activityPoint:[55.46,20.63]},
    {id:'crescent',name:'Crescent Bay',bounds:[78,0,112,22],activityPoint:[96,10]},
    ...islands.map(([x,y,w,h],i)=>({id:'island-'+i,name:['Gull Bank','Tern Island','Pennant Cay'][i],
      bounds:[x-w,y-h,x+w,y+h],activityPoint:[x,y+.24]}))
  ]};
export const coastScenes={coast};
const canSail=(x,y)=>canStand(coast,x,y,1.18)&&depth(x,y)>1.6&&!onJetty(x,y,1.34);
const dockBoat=x=>({x:x+2.5,y:20,fx:0,fy:1,riding:false});
export function restoreBoat(data){
  if(!data||!canSail(data.x,data.y))return dockBoat(beaches[0].x);
  const moving=Number.isFinite(data.fx)&&Number.isFinite(data.fy)&&Math.hypot(data.fx,data.fy)>.01;
  return {x:data.x,y:data.y,fx:moving?data.fx:0,fy:moving?data.fy:1,riding:data.riding===true};
}
export function coastAllowed(state,x,y){
  const b=state.boat;
  if(b?.riding)return canSail(x,y);
  return canStand(coast,x,y)&&(!b||Math.hypot(x-b.x,y-b.y)>.88);
}
export function coastMode(state){
  if(state.boat?.riding)return 'Boat';
  const {x,y}=state.player;
  return !onJetty(x,y)&&depth(x,y)>.71?'Swim':'Walk';
}
export function coastSpeed(state){
  const mode=coastMode(state);
  return mode==='Boat'?8.5:mode==='Swim'?2.1:3.1;
}
const close=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<=2.75;
export function coastFeatures(state){
  const {player,boat}=state;
  if(!boat)return features;
  if(boat.riding)return [{id:'leave-boat',action:'coast',x:player.x,y:player.y,label:'Leave boat'}];
  const actions=features.map(f=>f.action==='coast'?{...f,label:close(f,boat)?'Board boat':'Call boat to jetty'}:f);
  // Provide a reachable boarding point on the swimmer’s side of the hull.
  const angle=Math.atan2(player.y-boat.y,player.x-boat.x);
  const x=boat.x+1.15*Math.cos(angle),y=boat.y+1.15*Math.sin(angle);
  if(coastAllowed(state,x,y))actions.push({id:'board-boat',action:'coast',x,y,label:'Board boat',range:1.5});
  return actions;
}
export function useCoast(state,f){
  const {boat,player}=state;
  if(boat.riding){
    const parked={x:player.x,y:player.y,fx:player.fx,fy:player.fy,riding:false};
    const dock=beaches.find(b=>Math.hypot(player.x-b.x,Math.max(0,player.y-20.4))<=2.6);
    let landing;
    if(dock)landing=[dock.x,Math.min(20.4,player.y)];
    else for(let i=0;i<12;i++){
      const a=Math.atan2(player.fy,player.fx)+Math.PI/2+i*Math.PI/6;
      const x=player.x+1.54*Math.cos(a),y=player.y+1.54*Math.sin(a);
      if(canStand(coast,x,y)){landing=[x,y];break;}
    }
    if(!landing)return 'Move a little farther from the rocks.';
    state.boat=parked;[player.x,player.y]=landing;
    return coastMode(state)==='Swim'?'Swimming · Approach the boat to climb back aboard.':'Back on the jetty.';
  }
  if(!close(f,boat)){
    state.boat=dockBoat(f.x);
    return 'The boat is ready. Use the jetty again to board.';
  }
  boat.riding=true;
  Object.assign(player,{x:boat.x,y:boat.y,fx:boat.fx,fy:boat.fy});
  return 'Aboard · Steer with movement controls. Use to step off.';
}
Object.assign(coast,coastArt({coast,beaches,depth,shoreline,islands,coastMode}));
