import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {iso,indexWorld,placesForMap,makeStops,prepareDiningBlock} from '../dist/baner-world.js';
import {prepareSites} from '../dist/baner-sites.js';
import {prepareShrines} from '../dist/baner-shrines.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {assignShopfronts} from '../dist/baner-buildings.js';
import {paintNeighbourRoof,roofPlan} from '../dist/baner-neighbour-roofs.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
prepareDiningBlock(map);prepareShrines(map);prepareSites(map);
const grid=indexWorld(map);
assignShopfronts(map,grid);
prepareFrontages(map,grid,placesForMap(map,makeStops(map)));
const buildings=map.buildings.filter(b=>b.landmark==='amar'||b.frontages&&b.landmark!=='highstreet');
function block(b){
  return {...b,frontages:[{main:true,style:'society',home:true,floors:6,seed:b.id>>>0}]};
}
function draw(b,night=0){
  const v=b.poly.map(([x,y])=>iso(x,y,b.height)),marks=[],signs=[];
  let shear=0,ox=0,oy=0;
  const g={
    beginPath(){},closePath(){},save(){},restore(){shear=ox=oy=0;},fill(){},stroke(){},
    moveTo(x,y){marks.push([x,y,this.strokeStyle]);},lineTo(x,y){this.moveTo(x,y);},
    fillRect(x,y,w,h){
      marks.push([ox+x,oy+y+shear*x,this.fillStyle],[ox+x+w,oy+y+h+shear*(x+w),this.fillStyle]);
    },
    transform(a,b,c,d,x,y){shear=b;ox=x;oy=y;},fillText(word){signs.push(word);}
  };
  const m=new Proxy({night},{get:(o,k)=>o[k]??(k+night)});
  const painted=paintNeighbourRoof(g,v,b,m,iso);
  if(!painted)assert.deepEqual(marks,[]);
  const left=Math.min(...v.map(p=>p[0])),right=Math.max(...v.map(p=>p[0]));
  const top=Math.min(...v.map(p=>p[1])),bottom=Math.max(...v.map(p=>p[1]));
  for(const [x,y] of marks){
    // cityRenderer allocates 34 pixels of air above a structure sprite.
    assert.ok(x>=left-1&&x<=right+1&&y>=top-34&&y<=bottom+1,b.id+' '+[x,y]);
  }
  return {painted,marks,signs};
}

test('every fixture has a clear footprint even where a notch cuts through a roof',()=>{
  const notch=block({id:980,poly:[[0,0],[14,0],[14,13],[6,13],[6,2],[5.9,2],[5.9,13],[0,13]]});
  assert.ok(roofPlan(notch).plots.length);
  let painted=0;
  for(const b of [notch,...buildings]){
    const {plots,c,s}=roofPlan(b);
    if(plots.length)painted++;
    for(const [i,{x,y,w,d}] of plots.entries()){
      for(const p of plots.slice(0,i)){
        assert.ok(p.x+p.w<=x||x+w<=p.x||p.y+p.d<=y||y+d<=p.y);
      }
      for(const a of [x,x+w/2,x+w])for(const k of [y,y+d/2,y+d]){
        const X=a*c-k*s,Y=a*s+k*c;
        let inside=false;
        for(let j=0;j<b.poly.length;j++){
          const [l,t]=b.poly[j],[r,u]=b.poly.at(j-1);
          if(t>Y!==u>Y&&X<l+(r-l)*(Y-t)/(u-t))inside=!inside;
        }
        assert.ok(inside,b.id+' '+[X,Y]);
      }
      if(b===notch)assert.ok(x+w<5.9||x>6);
    }
  }
  assert.ok(painted>buildings.length*.95,painted);
});

test('small roofs defer to the existing details and the two surveyed signs stay with their buildings',()=>{
  const tiny=block({height:4,id:9,poly:[[0,0],[3,0],[3,2],[0,2]]});
  assert.equal(draw(tiny).painted,false);
  for(const [id,title] of [[359931898,'WAY DOWN SOUTH'],[359931901,'techlead']]){
    const b=buildings.find(b=>b.id===id);
    for(const night of [0,1])assert.equal(draw(b,night).signs.join(' '),title);
  }
});

test('the office roof separates its planted viewing deck and its services',()=>{
  const b=buildings.find(item=>item.landmark==='amar'),{plots}=roofPlan(b);
  const bay=kind=>plots.find(p=>p.kind===kind);
  assert.ok(bay('garden')&&bay('pergola')&&bay('plant')&&bay('stairs')&&bay('solar'));
  assert.ok(bay('pergola').y>bay('plant').y);
  assert.ok(bay('garden').y>bay('stairs').y);
  assert.equal(draw(b,1).painted,true);
});

test('the skyline is stable in both lighting conditions and uses a mix of residential and commercial equipment',()=>{
  const kinds=new Set();
  for(const [index,item] of buildings.entries()){
    for(const p of roofPlan(item).plots){
      kinds.add(p.kind);
      if(item.kind==='construction')assert.equal(p.kind,'formwork');
    }
    const {marks,painted}=draw(item);
    if(painted&&index%19===0){
      assert.deepEqual(draw(item).marks,marks);
      assert.notDeepEqual(draw(item,1).marks,marks);
    }
  }
  for(const kind of ['tiles','pergola','solar','tanks','plant','laundry','stairs','formwork',
    'heater','garden','ducts','patio','skylight'])assert.ok(kinds.has(kind),kind);
});
