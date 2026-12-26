import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assignShopfronts,drawBuilding,paintStreetWall,shopAt} from '../dist/baner-buildings.js';
import {indexWorld,iso} from '../dist/baner-world.js';
import {streetWalls,storeName} from '../dist/baner-street-walls.js';
import {camera,turnStreet} from '../dist/baner-camera.js';
import {makeStops,placesForMap} from '../dist/baner-world.js';

test('unnamed retail bays and empty arcade rows render without inventing tenant signs',()=>{
  const map=JSON.parse(readFileSync('dist/baner.json'));
  const blank={...map.buildings.find(b=>b.id===1124059143),id:1};
  const labels=[];
  const gradient=()=>({addColorStop(){}});
  const ctx=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,fillText:t=>labels.push(t)},
    {get:(o,k)=>o[k]??(()=>{})});
  for(const b of [blank,{...blank,landmark:'highstreet',shops:[]}]){
    for(const night of [0,1])paintStreetWall(ctx,b,155,108,true,true,night,0);
    assert.deepEqual(labels,b.landmark?['BALEWADI HIGH STREET','BALEWADI HIGH STREET']:[]);
    labels.length=0;
  }
  paintStreetWall(ctx,{...blank,shops:[{name:'Test Store',kind:'general'}]},155,108,true,true,0,0);
  assert.deepEqual(labels,['TEST STORE']);
});

test('sky above the recessed Tiara glass is visible and cannot be selected as a shop',t=>{
  const map=JSON.parse(readFileSync('dist/baner.json'));
  const b=map.buildings.find(b=>b.id===359719372);
  const walls=streetWalls(),original=globalThis.document;
  const g=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  turnStreet(2);
  t.after(()=>{globalThis.document=original;turnStreet(-2);});
  const cam=camera(270,154,640,360,.9),queue=[];
  walls.collect(cam,[b],{night:1},queue);
  const [x,y]=cam.project(271.65,179.7,15.7);
  assert.equal(walls.pick(x,y),undefined);
  assert.ok(queue.find(item=>item.x===Math.floor(x)).top>y);
  assert.equal(walls.pick(...cam.project(277,179.97,15.7)),b);
  assert.equal(walls.storefront(...cam.project(274,179.82,5.25)),'Pizza Hut');
});

test('the projected wall resolves the actual shop even from an oblique angle',t=>{
  const map=JSON.parse(readFileSync('dist/baner.json'));
  const row=map.buildings.find(b=>b.id===1462856918);
  row.height=5.3;
  const walls=streetWalls(),original=globalThis.document;
  const g=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  turnStreet(2);
  t.after(()=>{globalThis.document=original;turnStreet(-2);});
  for(const [w,h] of [[360,640],[640,360]]){
    const cam=camera(174,111,w,h,1);
    walls.collect(cam,[row],{night:0},[]);
    for(const [a,name] of [[.88,'Nisarg Misal'],[.66,'Toy House'],[.46,'7A Detailing'],
      [.29,'Hotel Sasarwadi Mutton Khanawal'],[.1,'Parihar Cycles']]){
      const [x,y]=cam.project(188.4-a*26.5,140.4-a*7.6,3.9);
      assert.equal(walls.pick(x,y),row);
      assert.equal(walls.storefront(x,y),name);
    }
    assert.equal(walls.storefront(-1,0),undefined);
  }
});

test('storefront signs on shared buildings resolve to destinations in the same building',()=>{
  const map=JSON.parse(readFileSync('dist/baner.json'));
  const places=placesForMap(map,makeStops(map));
  for(const [id,edge,x,y,name] of [[359719372,2,.25,.8,'Pizza Hut'],[359719372,2,.76,.8,'KFC'],
    [359719140,2,.46,.84,'Tattoos 1960'],[359719140,2,.17,.86,'Simply Awesome Miss-N-Mr'],
    [359719368,1,.51,.88,'Apollo Pharmacy'],[1462856904,0,.79,.5,'Baner Pharma'],
    [359567489,1,.72,.85,'IndusInd Bank'],[1462856901,0,.6,.54,'Bello by Livspace'],
    [1462856901,0,.6,.72,'P. N. Gadgil Exclusive'],[359786503,0,.4,.86,'Punjab National Bank']]){
    assert.equal(storeName(id,edge,x,y),name);
    assert.equal(places.find(p=>p.name===name)?.key,id);
    assert.equal(storeName(id,3,x,y),undefined);
  }
});

test('backing the camera past Unity never leaves a strip covering the bank',t=>{
  const map=JSON.parse(readFileSync('dist/baner.json'));
  const blocks=map.buildings.filter(b=>[359719140,359786503].includes(b.id));
  const walls=streetWalls(),original=globalThis.document;
  const g=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>g})};
  turnStreet(-2);
  t.after(()=>{globalThis.document=original;turnStreet(2);});
  for(const [x,y,z] of [[318,175.5,.89],[320,182,.81]]){
    const cam=camera(x,y,620,349,z),queue=[];
    walls.collect(cam,blocks,{night:0},queue);
    assert.ok(queue.length>40);
    assert.equal(walls.pick(...cam.project(323,152.22,4))?.id,359786503);
    assert.ok(!queue.some(q=>q.depth<cam.distance*.46));
  }
});

test('the edge of Bhagat behind the chase camera does not leave a floating strip across the east lane',t=>{
  const map=JSON.parse(readFileSync('dist/baner.json'));
  const b=map.buildings.find(b=>b.id===1389631778);
  const g=new Proxy({},{get:()=>()=>{}}),original=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>g})};
  t.after(()=>globalThis.document=original);
  for(const [x,y] of [[57,-20],[56,-7]]){
    const walls=streetWalls(),queue=[];
    walls.collect(camera(x,y,620,349,.96),[b],{night:0},queue);
    assert.equal(queue.length,0);
  }
});

test('looking along the snack counter keeps the wall facing the player intact',t=>{
  const map=JSON.parse(readFileSync('dist/baner.json'));
  const shop=map.buildings.find(b=>b.id===359567702);
  const gradient=()=>({addColorStop(){}});
  const g=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})});
  const original=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>g})};
  t.after(()=>globalThis.document=original);
  const walls=streetWalls(),queue=[],cam=camera(74,66,620,349,.87);
  walls.collect(cam,[shop],{night:0},queue);
  const [u,v]=cam.project(72,64.82,2);
  assert.equal(walls.pick(u,v),shop);
  assert.ok(queue.filter(q=>Math.abs(q.x-u)<5).every(q=>q.opacity===1));
  const drivingPast=camera(72,70.3,620,349,.93);
  const side=[];
  walls.collect(drivingPast,[shop],{night:0},side);
  assert.ok(side.length>15&&side.every(q=>q.opacity===1),'an unobstructed corner went transparent');
});

test('the High Street arcade and Avenue Imperia use the nearby mapped tenants',()=>{
  const {buildings,places}=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url),'utf8'));
  assignShopfronts({buildings,places});
  const signs=id=>buildings.find(b=>b.landmark===id).shops.map(s=>s.name);
  assert.ok(signs('highstreet').includes('The Urban Foundry'));
  assert.ok(signs('highstreet').includes('Starbucks'));
  assert.ok(signs('avenue').includes('Fabindia'));
  assert.ok(buildings.filter(b=>b.kind==='train_station').every(b=>b.shops.length===0));
});

test('assign each business to only the closest wall, once, without attaching distant places',()=>{
  const building=x=>({x,y:5,height:10,poly:[[x-5,0],[x+5,0],[x+5,10],[x-5,10]]});
  const buildings=[building(0),building(20)];
  const cafe={kind:'cafe',name:'Cafe',x:13,y:3};
  const places=[cafe,{...cafe},{...cafe,x:75,name:'Distant'},{...cafe,kind:'bus_stop',name:'Transit'}];
  assignShopfronts({buildings,places});
  assert.deepEqual(buildings.map(b=>b.shops),[[],[cafe]]);
});

test('shops around a corner stay on the same wall and in the same order from either camera angle',()=>{
  const places=[{name:'Right',x:15,y:20},{name:'Side',x:20,y:10},{name:'Left',x:5,y:20}].map(p=>({...p,kind:'cafe'}));
  const b={id:321,kind:'commercial',height:11,x:10,y:10,poly:[[0,0],[20,0],[20,20],[0,20]]};
  const map={places,buildings:[b],roads:[],areas:[]};
  const labels=[];
  const g=new Proxy({createLinearGradient:()=>({addColorStop(){}}),fillText:t=>labels.push(t)},
    {get:(o,k)=>o[k]??(()=>{})});
  for(const grid of [undefined,indexWorld(map)]){
    assignShopfronts(map,grid);
    for(const primary of [true,false]){
      for(const [edge,names] of [[0,['LEFT','RIGHT']],[1,['SIDE']],[2,[]]]){
        labels.length=0;
        paintStreetWall(g,b,140,77,true,primary,0,edge);
        assert.deepEqual(labels,names);
      }
    }
    assert.equal(shopAt(b,0,20,.75,.9),'Right');
    assert.equal(shopAt(b,1,20,.5,.9),'Side');
    assert.equal(shopAt(b,0,20,.25,.1),undefined);
    assert.equal(shopAt(b,2,20,.5,.9),undefined);
  }
});

test('the camera-facing elevations retain their local signs through sundown',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url),'utf8'));
  assignShopfronts(map);
  const labels=[];
  const gradient=()=>({addColorStop(){}});
  const ctx={
    canvas:{ownerDocument:{createElement:()=>({width:0,height:0,getContext:()=>ctx})}},
    createLinearGradient:gradient,createRadialGradient:gradient,
    save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},
    stroke(){},translate(){},scale(){},clip(){},transform(){},drawImage(){},rect(){},
    isPointInPath:()=>true,fillRect(){},fillText:word=>labels.push(word)
  };
  const landmarks=[
    ['amar','syngenta','PARADIGM'],['avenue','AVENUE IMPERIA','FABINDIA'],
    [1379102888,'SAMSUNG','BOSCH','WOODEN STREET'],
    [652379169,'क्रोमा','Croma'],[359786462,'INTERIOR COMPANY','digiCloud'],
    [359567702,'स्नॅक्स'],
    ['highstreet','BALEWADI HIGH STREET','THE URBAN FOUNDRY']
  ];
  for(const [key,...expected] of landmarks){
    const b=map.buildings.find(b=>b.id===key||b.landmark===key);
    for(const night of [0,.5,1]){
      labels.length=0;
      drawBuilding(ctx,b,iso,night);
      for(const name of expected)assert.ok(labels.includes(name),name);
      if(key==='avenue'){
        assert.ok(!labels.some(label=>['DENTAL','EYE CARE','CLINIC','स्किन'].includes(label)));
        assert.equal(labels.filter(label=>label==='FABINDIA').length,1);
      }
    }
  }
});

test('street textures fill the wall directly, with readable landmark and restaurant signs',()=>{
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url),'utf8'));
  assignShopfronts(map);
  const signs=[],panels=[],positions={};
  const gradient=()=>({addColorStop(){}});
  const g={
    createLinearGradient:gradient,createRadialGradient:gradient,
    save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},stroke(){},closePath(){},fill(){},
    fillRect:(...args)=>panels.push(args),fillText:(word,x,y)=>{signs.push(word);positions[word]=[x,y];}
  };
  for(const [key,w,h,front,edge,...labels] of [
    ['amar',199,196,true,0,'syngenta','Paradigm','सिंजेंटा'],
    ['amar',48,196,false,13,'FlytBase','ALTEN','Mylab','315'],
    ['amar',48,196,false,16,'अल्टेन','मायलॅब'],
    ['avenue',207,133,false,2,'AVENUE IMPERIA','FABINDIA','VCN WORKSPACE','Femcare'],
    ['avenue',88,133,true,3,'AVENUE IMPERIA','FABINDIA','फॅबइंडिया'],
    ['highstreet',840,46,true,0,'BALEWADI HIGH STREET','GONG'],
    ['highstreet',840,46,false,1,'THE URBAN FOUNDRY','STARBUCKS'],
    [1379102888,121,157,true,2,'SAMSUNG','BOSCH','WOODEN STREET','DYNAMIC DISTRIBUTORS'],
    [652379169,145,224,true,7,'Croma','क्रोमा'],
    [359786462,64,134,true,0,'INTERIOR COMPANY','digiCloud',"ANNIE'S"],
    [359567702,80,55,true,0,'स्नॅक्स'],
    [359786434,76,64,true,0,'दावणगिरी','लोणी डोसा'],
    [1481769133,140,30,true,0,'M  •  BALEWADI HIGH STREET']
  ]){
    const b=map.buildings.find(b=>b.id===key||b.landmark===key);
    for(const night of [0,.5,1]){
      signs.length=panels.length=0;
      paintStreetWall(g,b,w,h,front,true,night,edge);
      assert.deepEqual(panels[0],[0,0,w,h]);
      assert.ok(panels.every(panel=>panel.every(Number.isFinite)));
      if(key==='amar')assert.ok(!signs.some(word=>/XORIANT|PubMatic|RECEPTION/i.test(word)));
      for(const label of labels)assert.ok(signs.includes(label),label);
      if(key==='amar'&&edge===0){
        assert.ok(positions.syngenta[0]<w*.2&&positions['सिंजेंटा'][0]>w*.8);
        assert.ok(positions.syngenta[1]>positions.Paradigm[1]);
        assert.ok(!signs.includes('ALTEN'));
      }
      if(key==='avenue'&&edge===2)assert.ok(positions['VCN WORKSPACE'][1]<positions.Femcare[1]);
      if(key===359786462){
        assert.ok(positions.digiCloud[1]<positions['INTERIOR COMPANY'][1]);
        assert.ok(!signs.some(word=>/Orion|Dhande|Barbecues/i.test(word)));
      }
      if(key===1379102888)assert.ok(positions.SAMSUNG[0]<positions.BOSCH[0]);
    }
  }
  // A side wall can become the largest on screen without becoming the entrance.
  for(const [id,edge,w,forbidden] of [
    [359567759,17,238,/syngenta|XORIANT|PubMatic/],
    [1389330264,0,207,/FABINDIA|VCN WORKSPACE|Femcare/],
    [1379102888,3,139,/SAMSUNG|BOSCH|DYNAMIC DISTRIBUTORS/i],
    [652379169,4,106,/crom/i],
    [359786462,1,440,/Orion|Dhande|INTERIOR COMPANY|digiCloud/i],
    [359786434,0,76,/restaurant|cafe|snack|Orion/i],
    [359567702,3,156,/स्नॅक्स/]
  ]){
    const b=map.buildings.find(b=>b.id===id);
    signs.length=0;
    paintStreetWall(g,b,w,Math.round(b.height*7),false,true,0,edge);
    assert.ok(!signs.some(s=>forbidden.test(s)),id+' repeated storefronts on a side wall');
  }
});
