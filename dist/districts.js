import {facadeLayer} from './facades.js';
import {districts} from './nightlife.js';
import {centralBuildings,centralFacade,dressAvenue} from './central.js';
import {roadMaterial,stopPoles} from './street-surfaces.js';
import {iso,pix,line,poly,plane,noise,propLayer} from './district-props.js';
import {marketHall,dressWestbank,westbankGround,windpumpLayer,westbankLights} from './westbank.js';
import {frontageLayer} from './frontages.js';
import {seasonalGround} from './seasons.js';
import {dressHarborPoint,harborPointGround,harborPointLayers,harborPointLights,harborPiers} from './harbor-point.js';
import {dressOrchard,orchardMaterial,orchardGround,orchardLayers} from './orchard.js';

const bounds=[-76,-18,114,43];
const buildings=[
  ['bakery','Hearthline Bakery',-23,.8,8,5.2,2.2],
  ['florist','Moss & Stem',-14,.8,7.2,5.2,4.5],
  ['clinic','Willow Lane Clinic',-20,-17,8.3,6,3.8],
  ['post','Borough Post Office',.4,-17,8.4,6,2.5],
  ['clockmaker','Pendulum Works',12.7,-17,7.3,6,4.7],
  ['greenhouse','Palm House',31,-.6,9.2,6.8,4.4],
  ['cafe','Juniper Café',42,.2,8,6,2.4],
  ['station','Eastbank Station',1.5,18.8,9.2,5.2,4.4],
  ['chandlery','Anchor Chandlery',38,18.6,9,5.5,5.2]
].map(([id,name,x,y,w,d,door])=>({id,name,x,y,w,d,door}));
const mainRoads=[
  ...[[8.62,12.47],[-10.1,-6.55],[25.15,28.55]].map(([t,b])=>[bounds[0]+.2,t,bounds[2]-.2,b]),
  [-5.9,-17.7,-2.15,32.4],[25.45,-17.7,29.25,36.8],[45.55,28,49.15,38.5],
  [65.30,-17.7,69.25,37.50],[-36.36,-17.7,-32.64,32.4],
  [-61.82,-17.7,-58.18,36.8],[96.18,-17.7,99.82,36.8]
];
const rideZones=[...mainRoads,
  [-21.6,12.12,-17.8,13.68],[31.6,12.1,35.8,13.67],[5.05,28.1,9.2,30.25]
];
const solids=buildings.map(b=>[b.x,b.y,b.x+b.w,b.y+b.d]);
const features=buildings.map(b=>({id:b.id+'-door',x:b.x+b.door,y:b.y+b.d+.63,label:'Enter '+b.name,action:'enter',target:b.id}));
const props=[],houses=[];
for(const b of [...centralBuildings,marketHall]){
  solids.push([b.x,b.y,b.x+b.w,b.y+b.d]);
  features.push({id:b.id+'-door',target:b.id,label:'Enter '+b.name,action:'enter',x:b.x+b.door,y:b.y+b.d+.63});
}
const base={
  tree:[-.24,-.22,.27,.25],market:[-.10,0,2.98,1.35],lamp:[-.14,-.14,.15,.16],planter:[0,0,1.65,.65],
  bench:[.03,.01,1.7,.55],cafeSet:[-.71,-.16,1.36,.79],fountain:[-.99,-.91,1.0,.95],
  board:[-.11,-.11,.14,.14],gardenBed:[0,0,2.4,1.15],cargo:[0,0,1.72,.99],quayPost:[-.04,-.04,.32,.3],
  crane:[-.4,-.43,.61,.57],railcar:[-.1,0,5.05,1.3],shunter:[-.17,-.05,4,1.41],
  netRack:[0,-.05,2.32,.57],switchStand:[0,0,.68,.42],shelter:[-.08,0,3.26,1.04],clock:[-.15,-.14,.17,.14],
  iron:[-.04,-.04,1.34,.07],basket:[0,0,.92,.92],yardhouse:[0,0,3.71,2.11],
  kiosk:[0,0,1.5,1.11],washing:[0,-.05,2.65,.08],cart:[-.12,.03,1.38,.84],rescue:[-.25,-.13,.35,.17],
  stopPole:[-.10,-.11,.11,.11],beacon:[-.09,-.09,.11,.11],posterColumn:[-.34,-.34,.34,.34],
  drinkingTap:[-.22,-.20,.22,.20],newspaperStand:[-.04,-.08,.93,.39]
};
function prop(kind,x,y,v=0,solid=true){
  const f=kind==='yardhouse'&&v%4===0?[0,0,4.8,3.1]:base[kind];
  const sort=kind==='workboat'?3.4:kind==='tree'?0:kind==='yardhouse'?(f[2]+f[3])*.46:f?(f[2]+f[3])*.36:0;
  props.push({kind,x,y,v,sort});
  if(solid&&kind==='yardhouse'&&v%2===1)houses.push({x:x+f[2]/2,y:y+f[3]+.5});
  if(solid&&f)solids.push([x+f[0],y+f[1],x+f[2],y+f[3]]);
  if(kind==='arch'&&solid)for(const j of [0,3.55])solids.push([x+j,y,x+j+.34,y+.4]);
  if(kind==='festoon'&&solid)for(const j of [0,4.6])solids.push([x+j-.04,y-.04,x+j+.04,y+.04]);
}
function inspect(id,x,y,label,text){features.push({id,x,y,label,action:'inspect',text});}
function seat(id,x,y,text){
  prop('bench',x,y);
  features.push({id,x:x+.8,y:y+1.08,label:'Sit on the bench',action:'sit',text,seat:[x+.83,y+.31,5],seatDepth:x+y+.92,seatFacing:[0,1]});
}
function row(kind,coords){for(const a of coords)prop(kind,...a);}

// Produce traders occupy the inner market block. The spaces between rows are public paths.
row('market',[[-22.6,14.2,0],[-17.7,14.2,1],[-12.8,14.2,2],[-21.5,20.2,2],[-16.6,20.2,0],[-11.6,20.2,1]]);
row('basket',[[-19.45,15.05,1],[-14.46,15.35,0],[-18.23,20.6,2],[-12.91,21.18,2],[-8.1,21.19,0]]);
row('festoon',[[-22.35,18.95],[-16.75,18.95]]);
row('cart',[[-9.28,14.33,0],[-22.85,21.38,0],[-7.9,29.9,1],[10.14,32.10,1],[23.8,30.65,1],[36.6,31.4,1]]);
row('planter',[[-22.4,7.07,0],[-15.52,7.15,1],[-9.05,7.15,2],[-22.7,23.2,3],[-16.4,23.2,0],[-10.14,23.2,2]]);
row('board',[[-12.2,7.17,0],[-19.15,18.1,7],[-22.65,-11.3,4],[-.28,-11.22,4],[22.7,-10.88,0]]);
prop('kiosk',-9.0,16.5,0);seat('market-seat',-22.4,17.7,'The canvas stalls snap gently in the breeze. A vendor wraps a bunch of flowers in yesterday’s paper.');
inspect('market-prices',-19.1,18.78,'Read the market slate','Apples by the pound, herbs in tied bunches. The pear price has been rubbed out and chalked in twice.');
inspect('market-flowers',-11.58,16.08,'Inspect the flower stall','Brown paper cones keep the flowers upright. A misting bottle sits under the counter beside a folded length of twine.');

// Back lanes carry clotheslines, greenhouses and delivery yards, with paths through to the court.
row('yardhouse',[[-23,-5.65,3],[-17.9,-5.65,1],[-12.3,-5.65,3],[.25,-5.5,1],[7.1,-5.45,3],[16.55,-5.65,0]]);
row('washing',[[-21.7,-1.65,2],[-16.8,-1.5,3],[4.1,-2.45,3],[10.95,-1.55,1]]);
row('cargo',[[-9.15,-2.55,2],[21.5,-2.15,1],[-21.4,-14.5,0],[10.35,-14.8,3],[22.49,-12.5,5]]);
row('tree',[[-23,-11.64,2],[-9.55,-15.7,0],[-.54,-14.7,2],[9.86,-12.2,2],[21.6,-16.05,0],[-7.5,-4.7,2],[-.9,-4.8,2],[14.25,-2.3,0],[23.8,-3.7,2]]);
row('planter',[[-18.72,-10.83,2],[4.48,-10.85,1],[14.27,-10.83,0],[18.38,-10.85,3]]);
prop('clock',10.4,-11.5);inspect('civic-clock',10.42,-10.82,'Read the terrace clock','The maker’s enamel plate dates the clock to the first year of the borough tram service. A newer keyhole shines below it.');
seat('terrace-seat',-8.8,-12.0,'Someone has carved a tiny leaf in the back rail. From here you can see both ends of the terrace.');
row('iron',[[-12,-12.65],[-10.65,-12.65],[-1.4,-16.85],[22.5,-15.3]]);

// The horticultural quarter alternates a palm walk, working beds and a café terrace.
for(let j=0;j<3;j++)for(let i=0;i<5;i++)prop('gardenBed',30.95+i*4.12,-16.75+j*2.03,(i+j)%4);
for(let j=0;j<4;j++)for(let i=0;i<3;i++)prop('gardenBed',31.05+i*3.65,14.0+j*2.35,(i+2*j)%4);
row('yardhouse',[[42.7,-5.75,2],[47.53,-5.6,2],[31.08,-5.74,2]]);
row('arch',[[36.65,-5.57,0],[37.65,13.32,1]]);
row('tree',[[30.48,-12,2],[39,-12.03,2],[50,-11.59,2],[51.2,-5,2],[30.58,6.85,4],[40.93,3.35,4],
  [50.95,7.12,4],[30.56,14.5,2],[30.58,20.1,2],[35.25,23.4,4],[50.8,16.4,4],[49.7,22.45,4]]);
row('cafeSet',[[44.4,7.42,0],[48.58,7.43,1],[44.4,14.55,1],[48.27,14.55,0]]);
row('planter',[[31.3,7.25,0],[38,7.16,3],[41.4,7.16,2],[49.44,14,0],[48.4,16.44,2]]);
prop('fountain',44.6,16.7);prop('board',33.1,7.6,1);prop('board',34.45,14.81,6);
seat('garden-fountain-seat',48.05,18.18,'Water runs over the stone lip while bees work the pots of thyme on the garden wall.');
inspect('garden-labels',34.67,15.79,'Read the plant labels','Four rows carry the nursery’s copper tags. Mint is confined to its own buried pot so the roots cannot take over the bed.');
inspect('fountain-lip',45.99,16.85,'Inspect the fountain','A narrow groove in the limestone sends overflow towards the thirsty planting bed.');
prop('kiosk',30.66,-4.02,1);

// Rail passengers approach through the south square. The loading platform and rolling stock
// sit beyond the waiting shelters, with public crossings between train and quay.
row('yardhouse',[[-22,29.55,0],[-15.8,29.85,1],[12.6,19.45,0],[19.32,19.4,0]]);
row('cargo',[[-22.28,32.9,2],[-17.19,31.5,1],[16.9,22.9,0],[18.75,23.15,2],[22.1,23.15,3],
  [42.65,17.4,0],[44.53,17.55,2],[48.66,22.29,5],[30.1,32.76,2],[33.64,33.01,3],
  [36.7,33.32,0],[38.56,33.87,5],[43.18,31.2,1],[49.76,32.2,5],[34.4,35.58,4]]);
row('shelter',[[-11.5,30.43,0],[.24,30.87,0],[11.45,30.94,0],[17.24,30.88,0]]);
prop('clock',9.9,30.9);prop('kiosk',-1.05,20.55,1);
row('board',[[-8.15,31.65,3],[10.2,24.46,3],[36.4,23.24,2],[34.73,37.66,5]]);
row('railcar',[[-21.92,34.07,0],[-16.74,34.07,1],[-11.59,34.07,0],[1.2,34.07,1],[6.38,34.07,0],[11.56,34.07,1]]);
prop('shunter',16.77,34.07);row('switchStand',[[21.25,32.7],[-6.8,33.08]]);
inspect('shunter-plate',18.25,33.21,'Read the engine plate','No. 17 is a tank engine. The paint around the brass works plate is worn smooth where the crew polish it each morning.');
seat('station-seat',4.2,30.69,'The platform clock ticks above the empty tracks. Faded paint on its bracket marks where the old timetable hung.');
inspect('station-timetable',-7.93,32.21,'Read the station board','The local service calls at three market towns. Someone has pencilled a bicycle symbol next to the last carriage.');
row('planter',[[1.15,24.32,2],[8.68,24.37,0],[39.0,24.44,1],[45.0,24.43,3]]);
row('tree',[[-22.51,24.25,2],[-23,30.6,0],[-.88,23.9,2],[11.8,24.31,2],[24.28,21.62,2],[31.1,24.35,2]]);
row('lamp',[[-21.18,7.5],[-7.28,7.52],[24.47,7.53],[31.04,7.63],[50.79,7.54],
  [-21.2,13.75],[-7.17,13.7],[30.53,13.66],[50.58,13.61],[-22.7,-10.8],[-7.1,-11.1],[.14,-11.1],[23.8,-11.0],[41.2,-11],
  [-7.1,24.4],[.23,24.45],[12.42,24.4],[24.21,24.5],[30.56,29.55],[41.2,29.55],[51,29.5]]);
prop('crane',35.8,37.05);prop('crane',49.7,37.08);prop('yardhouse',30.3,29.4,0);
row('rescue',[[29.65,38.00],[43.18,37.93],[-6.12,38.32]]);
prop('workboat',30.70,40.23);prop('gangway',33.05,38.93,0,false);prop('netRack',37.8,37.48);
prop('boat',41.8,43.45,1);prop('boat',47.32,40.12,0);prop('boat',17.8,40.0,1);
inspect('lighter-slip',33.4,38.31,'Read the loading slip','The lighter is taking cable drums upriver on the evening tide. Its deckhand has chalked the weight of each drum beside a tiny drawing of the hatch.');
for(let x=-21;x<51;x+=3.3){if((x>26&&x<30)||(x>40&&x<43))continue;prop('quayPost',x,38.74,0);}
row('cargo',[[18.2,37.3,4],[23.4,36.84,3],[43.47,36.5,1],[44.07,35.38,2],[29.7,36.88,1],[31.54,37.04,5]]);
seat('quay-seat',31.1,35.6,'The mooring chains clink softly against the quay. Across the water a narrowboat rests against its fenders.');
inspect('harbour-tides',34.83,38.23,'Check the tide board','A chalk arrow marks high water at the old crane. Waxed string keeps the pencil from washing away.');
inspect('quay-rope',41.04,35.44,'Inspect the coiled rope','The flax line has dried in a neat figure eight. A wooden fid is tucked beneath the last turn.');

// A park, a line of commuter houses and a goods yard continue beyond accessible streets.
dressAvenue({row,prop,seat,inspect});
dressWestbank({row,prop,seat,inspect,solids});
dressOrchard({row,prop,seat,inspect,solids});
dressHarborPoint({row,prop,seat,inspect,solids});
for(const [i,pole] of stopPoles.entries()){
  prop('stopPole',pole.x,pole.y,i);
  inspect('bus-plate-'+i,pole.x-.54,pole.y+.20,'Read the bus stop plate',
    ['The market bus stops beside the produce stalls. A paper map under glass traces its route back to Station Yard.',
     'The terrace service turns towards the post office. The enamel plate has a little brass hole where the previous timetable hung.',
     'The station bus meets the afternoon train. A strip of tape holds the updated platform diagram in place.',
     'The avenue service follows the public gardens. The operator has pencilled a turning circle beside the final stop.'][i]);
}
row('beacon',[[-6.38,8.08],[-.48,13.02],[24.17,-10.54],[30.55,-6.15],[24.05,24.62],[30.58,29.05],[64.04,8.08],[70.75,12.99]]);
row('posterColumn',[[-8.42,7.68,0],[11.54,-10.78,1],[52.4,7.47,2],[74.95,13.50,0]]);
row('drinkingTap',[[39.81,13.14],[2.05,14.32],[46.98,31.16]]);
row('newspaperStand',[[-12.64,13.15,0],[-1.95,-11.13,1],[12.38,29.65,2],[58.9,7.71,1]]);
inspect('market-front-page',-12.94,12.78,'Read the newspaper rack','The early edition is clipped under the blue lid. A notice for the flower market is tucked behind the price strip.');
inspect('garden-water-tap',40.44,13.49,'Inspect the drinking fountain','A brass button opens the little jet. A second, lower bowl catches water for passing dogs.');
inspect('avenue-concert-bill',74.95,12.75,'Read the pasted bills','The top layer advertises a string quartet in the reading room. A torn corner reveals a handbill for last winter’s pantomime.');
for(let x=bounds[0]-6;x<=bounds[2]+8;x+=5.5){
  if(mainRoads.slice(3).some(([left,,right])=>x<right+.5&&x+3.8>left-.5))continue;
  prop('tree',x,-21.3+noise(Math.floor(x),1)*1.2,Math.floor(noise(Math.floor(x),2)*4),false);
  if(x>bounds[0]-1&&x<bounds[2]+1)prop('yardhouse',x,-25.3,1+Math.floor(noise(Math.floor(x),3)*3),false);
  if(x>bounds[0]-1&&x<bounds[2]+3)prop('tree',x,47.3+noise(Math.floor(x),4)*1.7,3,false);
}
for(const y of [-16,-5.3,2.4,14.3,20.4,30.4,35.2]){
  prop('yardhouse',bounds[0]-6.5,y,1+(Math.round(y)+20)%3,false);prop('tree',bounds[0]-2.7,y+2,Math.abs(Math.round(y))%4,false);
  prop('tree',bounds[2]+1.55,y,Math.abs(Math.round(y))%5,false);prop('yardhouse',bounds[2]+4.3,y+1.6,1+(Math.round(y)+20)%3,false);
  prop('gardenBed',bounds[0]-2.78,y,Math.floor(noise(Math.round(y*10),6)*4),false);
}
const piers=[[-70.6,-67.1,42.65],[-41.97,-38.47,42.74],[-4.75,-2.2,42.08],[26.5,29.03,42.12],[40.25,42.9,41.7],...harborPiers];
let shoreStart=bounds[0];
for(const [a,b,end] of piers){
  solids.push([shoreStart,39,a,43.2],[a,end,b,43.2]);
  shoreStart=b;
}
solids.push([shoreStart,39,bounds[2],43.2]);
export const expansion={bounds,solids,features,rideZones,buildings:buildings.concat(centralBuildings,marketHall),districts,
  props:Object.freeze(props),houses:Object.freeze(houses),
  lights:props.filter(o=>o.kind==='lamp').map(o=>({x:o.x,y:o.y,height:35,radius:23})).concat(westbankLights,harborPointLights)};

// Cache diamond-shaped groups in world pixels. Panning at an intersection reuses both streets.
const chunkSize=8, chunks=new Map();
// The camera sees beyond the playable boundary. Keep the route running past the last block.
const roads=mainRoads.map(([l,t,r,b],j)=>j<3?[l-20,t,r+20,b]:[l,t-12,r,b]);
const palette={
  stone:['#dccbb0','#ddccb1','#dfcfb1','#d8c6a9'],brick:['#c2987e','#c49b80','#ca9f80','#bf967b'],
  grit:['#b6ae93','#b7ad90','#bbb296','#b6ab8c'],garden:['#88a971','#8aaa72','#87a770','#89a871'],
  gravel:['#c9bb91','#c7b992','#cdbf99','#c9ba94'],quay:['#a0aaa2','#a8afa3','#a6ada2','#9ea99e'],
  track:['#a49d89','#a59d87','#aaa48e','#a7a08b'],water:['#398c95','#438e99','#3c8a94','#428f97']
};
function terrain(x,y){
  if(y>=39&&y<46.5)return 'water';
  if(x<bounds[0]||x>=bounds[2]||y<bounds[1]||y>=bounds[3]){
    if(roads.some(([l,t,r,b])=>x>l-1.28&&x<r+1.28&&y>t-1.28&&y<b+1.28))return 'stone';
    return 'garden';
  }
  if(x< -44)return orchardMaterial(x,y);
  if(x>=82)return y>=29?'quay':'stone';
  if(y>=32.85&&y<37.65&&x>=-31&&x<25.3)return 'track';
  if(x< -31&&y>=29)return 'quay';
  if(x>=-32&&x<-24&&y>=13&&y<25)return 'garden';
  if(x<-24&&y<-10.5&&y>-17.75)return 'gravel';
  if(y>=37||x>29&&y>=29)return 'quay';
  if(y>=29&&x<25)return 'grit';
  if(x<-6&&y>=13&&y<25)return 'brick';
  if(x>30&&(y<-10.4||y>-6&&y<-.7||y>13&&y<24.9)&&x<51.8)return 'garden';
  if(x<-6&&y<-.6&&y>-6.3||x>=0&&x<25&&y<-.45&&y>-6.2)return 'grit';
  if(x>29&&y>=17.5&&x>=37&&x<50)return 'quay';
  if(y>18&&y<24&&x<0)return 'gravel';
  return 'stone';
}
function gline(c,x,y,u,v,color){line(c,iso(x,y),iso(u,v),color);}
function sprinkle(c,x,y,a,b,n,kind){
  for(let j=0;j<n;j++){
    const k=x*97+j*23,l=y*71+j*17,r=noise(k,l,2),s=noise(k,l,12);
    const [u,v]=iso(x+.05+r*.88,y+.05+s*.88);pix(c,u,v,kind==='water'?2+r*4:1+(r>.86),1,j%4===0?b:a);
  }
}
function groundTile(c,x,y){
  const sx=x+.5,sy=y+.5,kind=terrain(sx,sy),choice=Math.floor(noise(x,y)*4),p=palette[kind];
  plane(c,x,y,1,1,0,p[choice]);
  if(kind==='stone'){
    const shift=((y%2)+2)%2*.5;
    gline(c,x,y+1,x+1,y+1,'#bdaf97');
    if(shift)gline(c,x+.5,y+.08,x+.5,y+.99,'#c2b69c');
    else gline(c,x+.02,y+.05,x+.02,y+.9,'#c3b59d');
    if(noise(x,y,4)>.70)gline(c,x+.1,y+.1,x+.44,y+.1,'#e4d5b8');
    sprinkle(c,x,y,'#c9bda3','#e1d3b7',4,kind);
  }else if(kind==='brick'){
    for(let j=0;j<4;j++){
      const y1=y+j/4,s=(j%2)*.25;
      gline(c,x,y1,x+1,y1,'#ab876f');
      for(let k=s;k<1;k+=.5)gline(c,x+k,y1,x+k,y1+.24,'#b78e75');
    }
    sprinkle(c,x,y,'#d7b393','#ab846e',5,kind);
  }else if(kind==='garden'){
    sprinkle(c,x,y,'#a4b684','#819964',11,kind);
    if(noise(x,y,72)>.60){
      const [u,v]=iso(x+.45,y+.5);
      for(let i=0;i<4;i++){
        const a=u+i*2,b=v+(i&1)*2;
        pix(c,a-1,b,4,1,'#77905d');pix(c,a,b-2,1,2,'#78905b');
        pix(c,a-1,b-3,1,2,'#bac888');pix(c,a+1,b-1,1,1,'#a4b970');
        if(noise(x+i,y,71)>.74)pix(c,a,b-3,2,1,i%2?'#e3cd84':'#e5d7ac');
      }
    }
    if(x>30&&x<51&&y>=-18&&y<25&&(Math.abs((x-30)%4.12)<1.18||y===-10||y===13||y===22))plane(c,x,y,1,1,0,'#c9bc95');
  }else if(kind==='quay'){
    const stagger=(y&1)*.4;
    gline(c,x,y+.5,x+1,y+.5,'#939e94');gline(c,x,y+.99,x+1,y+.99,'#87968e');
    gline(c,x+stagger,y+.05,x+stagger,y+.5,'#8f9d93');gline(c,x+.52-stagger,y+.53,x+.52-stagger,y+.97,'#929e96');
    sprinkle(c,x,y,'#b9beaf','#8e9c93',5,kind);
  }else if(kind==='water'){
    sprinkle(c,x,y,'#81aaa6','#acc6b4',3,kind);
    if((x+y)%6===0){const [u,v]=iso(x+.4,y+.5);pix(c,u-3,v,7,1,'#8db4ac');pix(c,u+5,v-1,4,1,'#759da0');}
  }else sprinkle(c,x,y,kind==='track'?'#817e72':'#a0997d',kind==='track'?'#c2b9a2':'#ddd0ac',8,kind);
}
function roadBits(c,x,y){
  const crossingVertical=([-64,-57,-38,-32,-7,-1,24,30,64,70,94,101].includes(x));
  const crossingHorizontal=(x< -24?[-12,-6,7,13,23,29]:[-11,-6,8,13,24,29]).includes(y);
  let covered=false;
  const material=roadMaterial(x,y);
  for(let j=0;j<roads.length;j++){
    const [x0,y0,x1,y1]=roads[j],a=Math.max(x,x0),b=Math.max(y,y0),k=Math.min(x+1,x1),l=Math.min(y+1,y1);
    if(k<=a||l<=b)continue;
    covered=true;plane(c,a,b,k-a,l-b,0,material[0]);
    const isH=j<3;
    const crossing=isH?roads.slice(3):roads.slice(0,3);
    if(crossing.some(([u,v,r,s])=>x+.5>u&&x+.5<r&&y+.5>v&&y+.5<s))continue;
    const patch=(start,end,col)=>{
      const p=Math.max(isH?b:a,start),q=Math.min(isH?l:k,end);
      if(q>p)plane(c,isH?a:p,isH?p:b,isH?k-a:q-p,isH?q-p:l-b,0,col);
    };
    // The gutter beside the pavement is laid in setts. Wheel paths polish a lighter track through the bitumen.
    const near=isH?y0:x0,far=isH?y1:x1;
    for(const edge of [near,far-.22])patch(edge,edge+.22,material[3]);
    for(const wheel of [near+.60,near+1.17,far-1.17,far-.60])patch(wheel,wheel+.12,material[1]);
  }
  if(!covered)return;
  const inside=(a,b)=>roads.some(([x0,y0,x1,y1])=>a>=x0&&a<=x1&&b>=y0&&b<=y1);
  for(let j=0;j<5;j++){
    const a=x+noise(x*5+j,y,4),b=y+noise(x,y*5+j,5);if(!inside(a,b))continue;
    const p=iso(a,b);pix(c,p[0],p[1],j===0?2:1,1,j%3===0?material[2]:material[1]);
  }
  for(let j=0;j<roads.length;j++){
    const [x0,y0,x1,y1]=roads[j],isH=j<3;
    if(x+1<=x0||x>=x1||y+1<=y0||y>=y1)continue;
    for(const seam of isH?[y0,y1]:[x0,x1]){
      if(isH && seam>=y&&seam<y+1&&!inside(x+.5,seam+(seam===y0?-.09:.09))){
        const a=Math.max(x,x0),b=Math.min(x+1,x1),sign=seam===y0?1:-1;
        gline(c,a,seam,b,seam,'#e1d0ac');gline(c,a,seam+.095*sign,b,seam+.095*sign,'#929183');
        for(const f of [.10,.53])gline(c,a+(b-a)*f,seam,a+(b-a)*f,seam+.15*sign,'#787f74');
      }
      if(!isH&&seam>=x&&seam<x+1&&!inside(seam+(seam===x0?-.09:.09),y+.5)){
        const a=Math.max(y,y0),b=Math.min(y+1,y1),sign=seam===x0?1:-1;
        gline(c,seam,a,seam,b,'#decead');gline(c,seam+.095*sign,a,seam+.095*sign,b,'#919084');
        for(const f of [.10,.53])gline(c,seam,a+(b-a)*f,seam+.15*sign,a+(b-a)*f,'#7a8177');
      }
    }
    const other=isH?roads.slice(3):roads.slice(0,3);
    if(other.some(([l,t,r,b])=>x+.5>l-.8&&x+.5<r+.8&&y+.5>t-.8&&y+.5<b+.8))continue;
    if(isH){
      const ym=(y0+y1)*.5;
      if(crossingVertical){for(let k=0;k<3;k++){const v=y+k/3;if(v>=y0+.20&&v+.12<=y1-.1)plane(c,x+.13,v,.72,.13,0,'#e1dcbe');}}
      else if(y<=ym&&ym<y+1&&(x%3+3)%3===0)plane(c,x+.06,ym,.83,.10,0,'#cdc7a7');
    }else{
      const xm=(x0+x1)*.5;
      if(crossingHorizontal){for(let k=0;k<3;k++){const u=x+k/3;if(u>=x0+.20&&u+.12<=x1-.1)plane(c,u,y+.13,.13,.72,0,'#dedabf');}}
      else if(x<=xm&&xm<x+1&&(y%3+3)%3===0)plane(c,xm,y+.1,.11,.8,0,'#cfc9a7');
    }
  }
}
function infrastructure(c,x,y){
  if(x>=-31&&x<25&&y>=33&&y<38){
    const crossing=(x>=-6&&x<-2)||(x>=20&&x<23);
    if(crossing)plane(c,x,y,1,1,0,'#b3a58b');
    for(const t of [34.14,36.18]){
      const a=Math.max(y,t-.16),b=Math.min(y+1,t+1.28);
      if(a<b)for(const dx of [.05,.51])plane(c,x+dx,a,.16,b-a,0,crossing?'#978d75':'#726e61');
      for(const dy of [0,1.14]){
        const lineY=t+dy;
        if(y<=lineY&&lineY<y+1){gline(c,x,lineY,x+1,lineY,'#58655f');gline(c,x,lineY+.075,x+1,lineY+.075,'#c4c7b3');}
      }
    }
  }
  if(x>=-31&&x<25&&y===32){plane(c,x,32.59,1,.28,0,'#d3bf81');for(const dx of [.12,.45,.78]){const p=iso(x+dx,32.72);pix(c,p[0],p[1],1,1,'#968c6d');}}
  if(x< -44)orchardGround(c,x,y);
  else if(x< -24)westbankGround(c,x,y);
  else if(x>=82)harborPointGround(c,x,y);
  // Crane sleepers are sunk flush with the stone apron. Rivets, paired tracks and
  // worn loading-bay corners explain where freight is transferred along the quay.
  if(x>=30&&x<51&&y===36){
    for(const rail of [36.10,36.84]){
      gline(c,x,rail,x+1,rail,'#7b877c');gline(c,x,rail+.055,x+1,rail+.055,'#bbc1ad');
      const q=iso(x+.16,rail+.10);pix(c,q[0],q[1],1,1,'#707a70');
    }
  }
  if(x>=30&&x<=49&&(y===33||y===35)&&[0,1,6,7].includes((x-30)%8)){
    const left=(x-30)%8===0,right=(x-30)%8===7,z=y+(y===33?.11:.88);
    if(!left&&!right||noise(x,y,5)>.22)gline(c,x+.04,z,x+.85,z,'#d0c49b');
    if(left||right){const u=x+(left?.05:.9);gline(c,u,z,u,z+(y===33?.48:-.48),'#d3c8a0');}
  }
  if(y===38){plane(c,x,38.77,1,.23,0,'#b6b497');gline(c,x,38.97,x+1,38.97,'#637b75');}
  if(y>=39&&y<43){
    for(const [x0,x1,y1] of piers){
      const l=Math.max(x,x0),r=Math.min(x+1,x1),b=Math.min(y+1,y1);
      if(r<=l||y>=y1)continue;
      plane(c,l,y,r-l,b-y,0,'#9d8e71');
      for(let n=0;n<4;n++){const a=y+n/4;if(a<b)gline(c,l,a,r,a,'#786f5e');}
      if(l===x0)gline(c,x0,y,x0,b,'#d0b78c');if(r===x1)gline(c,x1,y,x1,b,'#6d7162');
    }
  }
  const r=noise(x,y,102);
  if(r>.986&&terrain(x+.5,y+.5)==='stone'){
    const p=iso(x+.5,y+.5);pix(c,p[0]-3,p[1]-1,7,3,'#899184');pix(c,p[0]-2,p[1]-2,5,1,'#aab09a');
    for(let i=-2;i<3;i+=2)pix(c,p[0]+i,p[1],1,1,'#676e63');
  }
}
function chunk(cx,cy){
  const key=cx+','+cy;let image=chunks.get(key);if(image)return image;
  image=document.createElement('canvas');image.width=258;image.height=132;
  const c=image.getContext('2d'),x0=cx*chunkSize,y0=cy*chunkSize;
  const [ox,oy]=iso(x0,y0);c.translate(129-ox,1-oy);
  for(let y=y0;y<y0+chunkSize;y++)for(let x=x0;x<x0+chunkSize;x++){groundTile(c,x,y);roadBits(c,x,y);}
  for(let y=y0;y<y0+chunkSize;y++)for(let x=x0;x<x0+chunkSize;x++)infrastructure(c,x,y);
  chunks.set(key,image);
  if(chunks.size>180)chunks.delete(chunks.keys().next().value);
  return image;
}
function screenBounds(project,view,width,height){
  if(view)return view;
  const [ox,oy]=project(0,0);return {left:-ox,top:-oy,right:width-ox,bottom:height-oy};
}
function visible(b,x,y,padX=120,padY=105){
  const [u,v]=iso(x,y);return u>=b.left-padX&&u<=b.right+padX&&v>=b.top-95&&v<=b.bottom+padY;
}
export function drawDistrictGround(ctx,project,state){
  const b=screenBounds(project,state.view,ctx.canvas.width,ctx.canvas.height);
  const xs=[],ys=[];
  for(const x of [b.left,b.right])for(const y of [b.top,b.bottom]){xs.push(x/32+y/16);ys.push(y/16-x/32);}
  const loX=Math.floor(Math.min(...xs)/8),hiX=Math.floor(Math.max(...xs)/8);
  const loY=Math.floor(Math.min(...ys)/8),hiY=Math.floor(Math.max(...ys)/8);
  for(let j=loY;j<=hiY;j++)for(let i=loX;i<=hiX;i++){
    const wx=i*8,wy=j*8,[u,v]=iso(wx,wy);
    if(u+129<b.left||u-129>b.right||v+131<b.top||v-2>b.bottom)continue;
    const [cx,cy]=project(wx,wy),tile=seasonalGround(chunk(i,j),state.season,u-129,v-1);
    ctx.drawImage(tile,Math.round(cx)-129,Math.round(cy)-1);
  }
  if(!state.reduced){
    const t=state.t||0;
    for(let j=bounds[0]+2;j<bounds[2];j+=1.9){
      const x=j+Math.sin(t*.4+j)*.11,y=39.4+(noise(Math.round(j*10),38)*5.6);
      if(!visible(b,x,y,8,5)||piers.some(([l,r,end])=>x>l&&x<r&&y<end))continue;
      const [cx,cy]=project(x,y);if(Math.sin(t*1.4+j)>.25)pix(ctx,cx,cy,3+Math.sin(t+j)*2,1,'#a3c0b1');
    }
  }
}
export function districtLayers(project,state){
  const b=state.view||{left:-Infinity,top:-Infinity,right:Infinity,bottom:Infinity};
  const list=[];
  if(visible(b,marketHall.x,marketHall.y,250,240)){
    list.push(frontageLayer(project,state,marketHall)||facadeLayer(project,state,{...marketHall,id:'bakery'}));
  }
  if(visible(b,-28.45,16.65,90,130))list.push(windpumpLayer(project,state));
  list.push(...orchardLayers(project,state),...harborPointLayers(project,state));
  for(const entry of buildings)if(visible(b,entry.x,entry.y,230,177))list.push(facadeLayer(project,state,entry));
  for(const entry of centralBuildings)if(visible(b,entry.x,entry.y,255,245))list.push(centralFacade(project,state,entry));
  for(const item of props)if(visible(b,item.x,item.y))list.push(propLayer(project,state,item));
  return list;
}
