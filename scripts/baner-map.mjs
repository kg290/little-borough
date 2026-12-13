// Rebuild from one local Overpass JSON export. No live service is used in play.
import {readFile,writeFile} from 'node:fs/promises';
const center=[18.5662296,73.7718478];
// Hand-set, convex play limits in local metres. Enclose the original disk,
// the full Baner village, the Ramnadi crossing and the southern link road.
const boundary=[
  [-2070,-600],[-1710,-1330],[-995,-1920],[-400,-2080],[500,-2080],[1080,-1930],
  [3380,-590],[3730,800],[3730,1830],[3330,2230],[2100,2690],[-560,2690],[-1580,1760],[-2070,580]
];
const radius=Math.ceil(Math.max(...boundary.map(([x,y])=>Math.hypot(x,y))));
const sides=boundary.map(([x,y],i)=>{
  const [a,b]=boundary[(i+1)%boundary.length],u=a-x,v=b-y,len=Math.hypot(u,v);
  return ([px,py])=>((px-x)*v-(py-y)*u)/len;
});
const inside=p=>sides.every(d=>d(p)<=0);
const query='[out:json][timeout:180][bbox:18.539,73.749,18.588,73.811];(way["highway"];way["building"];way["landuse"];way["natural"];way["waterway"];way["leisure"];way["railway"];node["name"];node["natural"="tree"];way["amenity"]["name"];way["shop"]["name"];);out tags geom;';
if(!process.argv[2]){console.log(query);process.exit(0);}
const input=JSON.parse(await readFile(process.argv[2],'utf8'));
if(input.remark||!input.elements?.length)throw Error(input.remark||'Empty Overpass export');
const estimates=process.argv[3]?JSON.parse(await readFile(process.argv[3],'utf8')):{};
const round=x=>Math.round(x*10)/10;
// Local tangent plane at Baner with WGS84 metres per degree.
const phi=center[0]*Math.PI/180;
const f=1-.00669437999014*Math.sin(phi)**2;
const lonM=6378137*Math.PI/180*Math.cos(phi)/Math.sqrt(f);
const latM=6378137*Math.PI/180*.99330562000986/f**1.5;
const xy=({lon,lat})=>[round((lon-center[1])*lonM),round((center[0]-lat)*latM)];
const roads=[],buildings=[],areas=[],places=[],trees=[];
const widths={trunk:11,primary:9,secondary:9,tertiary:8,residential:5.5,service:4,track:3.8,footway:2,path:2,steps:2,cycleway:2,rail:3.6};
const specials={
  359567759:['amar','Amar Paradigm',28],549525699:['siemens','Siemens',24],
  1016934080:['abz','Amar Business Zone'],652021497:['jupiter','Jupiter Hospital'],
  1122248412:['manipal','Manipal Hospital',28],668673535:['highstreet','Balewadi High Street'],
  656496104:['stadium','Balewadi Stadium',15],632400774:['panchshil','Panchshil IT Park'],
  359567649:['orchid','Orchid Towers',34],359567713:['orchid','Orchid Towers',34],
  530735239:['abp','Amar Business Park',31],1364743261:['nandan','Nandan PRO BIZ'],
  652379168:['ellora','Ellora Pride',17],1389330264:['avenue','Avenue Imperia',19]
};
function area(poly){
  return Math.abs(poly.reduce((s,[x,y],i)=>{
    const [u,v]=poly[(i+1)%poly.length];return s+x*v-y*u;
  },0))/2;
}
const mean=(poly,i)=>round(poly.reduce((s,p)=>s+p[i],0)/poly.length);
for(const {id,type,tags:t,...data} of input.elements){
  const name=(t['name:en']||t.name||'').trim();
  if(type==='node'){
    const [x,y]=xy(data);
    if(!inside([x,y]))continue;
    if(t.natural==='tree')trees.push([x,y,id]);
    if(name)places.push({id,x,y,name,kind:t.highway||t.amenity||t.tourism||t.leisure||t.shop||t.railway||t.place||t.office||'place'});
    continue;
  }
  const poly=data.geometry.map(xy).filter(([x,y],i,a)=>!i||x!==a[i-1][0]||y!==a[i-1][1]);
  // Keep complete crossing ways for bridges, metro and traffic. Only reject
  // ways wholly outside the same edge, beyond the street camera's horizon.
  if(poly.length<2||sides.some(d=>poly.every(p=>d(p)>255)))continue;
  if(t.highway||t.railway==='subway'){
    const kind=t.highway||'rail',oneway=['yes','1','-1'].includes(t.oneway);
    if(t.oneway==='-1')poly.reverse();
    const lanes=parseInt(t.lanes)||0;
    const width=parseFloat(t.width)||Math.max(widths[kind]||5,Math.min(lanes,5)*3.1);
    const road={id,poly,kind,name,oneway,lanes,width:round(width),bridge:!!t.bridge&&t.bridge!=='no'};
    if(t.access)road.access=t.access;
    if(Number(t.layer))road.layer=Number(t.layer);
    if(t.tunnel&&t.tunnel!=='no')road.tunnel=t.tunnel;
    if(t.surface)road.surface=t.surface;
    if(t.lane_markings==='yes'||t.lane_markings==='no')road.laneMarkings=t.lane_markings==='yes';
    if(t.sidewalk)road.sidewalk=(t.oneway==='-1'&&({left:'right',right:'left'})[t.sidewalk])||t.sidewalk;
    roads.push(road);
    continue;
  }
  if(poly[0][0]===poly.at(-1)[0]&&poly[0][1]===poly.at(-1)[1])poly.pop();
  if(t.building&&poly.length>=3){
    const size=area(poly);
    if(size<4)continue;
    const [landmark,label,artHeight]=specials[id]||[];
    // An elevated construction deck has the same underpass as the finished
    // station. Treating the whole projection as a lot severs Baner Road.
    const deck=t.construction==='train_station'&&Number(t.layer)>0;
    const kind=deck?'train_station':t.building;
    const mapped=parseFloat(t.height)||parseFloat(t['building:levels'])*3.25;
    const low=kind==='house'||kind==='detached'||size<85;
    const estimate=!mapped&&!landmark&&estimates[id];
    const height=mapped||artHeight||estimate||(kind==='train_station'?13:kind==='roof'||kind==='shed'?4:
      (low?1+id%2:kind==='apartments'?5+id%7:kind==='office'||kind==='commercial'?4+id%5:size>550?4+id%6:2+id%4)*3.2);
    const use=t.amenity||t.shop||t.tourism||t.office||t['building:use'];
    buildings.push({id,poly,kind,name:label||name,x:mean(poly,0),y:mean(poly,1),height:round(height),
      ...(mapped?{measured:true}:estimate?{estimated:true}:{}),...(landmark?{landmark}:{}),
      ...(deck?{construction:true}:{}),...(Number(t.layer)?{layer:Number(t.layer)}:{}),
      use,religion:t.religion,roof:t['roof:shape']});
  }else if(!t.railway&&!(t.waterway&&t.tunnel==='yes')){
    areas.push({id,poly,kind:t.natural||t.landuse||t.waterway||t.leisure||t.amenity||t.shop,name});
  }
}
if(process.argv[4]){
  const infill=JSON.parse(await readFile(process.argv[4],'utf8'));
  const ids=new Set(buildings.map(b=>b.id));
  for(const b of infill){
    if(!b.inferred||ids.has(b.id)||!b.poly.every(inside))throw Error('Invalid infill roof '+b.id);
    ids.add(b.id);
    buildings.push(b);
  }
}
const source=['© OpenStreetMap contributors',process.argv[3]&&'Google Open Buildings',
  process.argv[4]&&'Microsoft Global ML Building Footprints','ODbL 1.0'].filter(Boolean).join(' · ');
const map={center,boundary,radius,source,date:input.osm3s.timestamp_osm_base.slice(0,10),roads,buildings,areas,places,trees};
console.log(Object.fromEntries(Object.entries({roads,buildings,areas,places}).map(([k,v])=>[k,v.length])));
await writeFile(new URL('../dist/baner.json',import.meta.url),JSON.stringify(map)+'\n');
