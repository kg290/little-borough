import test from 'node:test';
import assert from 'node:assert/strict';
import {paintShops,neighbourShopAt} from '../dist/baner-neighbour-shops.js';

const styles=['arcade','market','glass','fins','terracotta','campus','hotel','clinic','workshop','corner'];
const shops=[{name:'Blue Tokai Coffee Roasters',kind:'cafe'},{name:'Cromā',kind:'electronics'}];
const front={style:'arcade',seed:1389330264,floors:5,main:true,edge:2,span:26,name:'',shops};

function facade(profile=front,w=364,h=250,night=0,building={id:profile.seed}){
  const names=[],panes=[],ink=new Set();
  let hash=1;
  function shape(x,y,a,d){
    assert.ok([x,y,a,d].every(Number.isInteger));
    assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,
      [profile.style,w,h,x,y,a,d].join(' '));
    hash=Math.imul(hash,31)+x+y*131+a*769+d*1331|0;
  }
  const g={
    fillRect(...box){
      assert.equal(typeof this.fillStyle,'string');
      ink.add(this.fillStyle);
      shape(...box);
    },
    fillText(name,x,y,width){
      assert.ok([x,y,width].every(Number.isInteger));
      assert.ok(x>=0&&x<w&&y>=0&&y<h&&width>0&&width<=w);
      names.push(name);
    }
  };
  const m={night,shadow:!profile.main,street:w>100,window(...p){shape(...p.slice(0,4));panes.push(p);}};
  paintShops(g,w,h,m,building,profile);
  assert.ok(ink.size);
  return {hash,names,panes,colours:[...ink]};
}

test('window, step and shop details stay on each wall at both texture densities and grazing angles',()=>{
  for(const style of styles){
    for(const [w,h,span,floors] of [[2,2,.25,1],[3,155,8,6],[16,43,2.3,2],[104,108,26,5],[364,252,26,5],[815,634,58.2,15]]){
      facade({...front,style,floors,span,main:false,shops:[]},w,h);
      facade({...front,style,floors,span},w,h,1);
    }
  }
});

test('shop taps follow the painted bays and never select the floor above',()=>{
  const p={...front,shops:[...shops,{name:'Apollo Pharmacy',kind:'pharmacy'}]};
  assert.equal(neighbourShopAt(p,.04,.93),p.shops[0]);
  assert.equal(neighbourShopAt(p,1/3,.99),p.shops[1]);
  assert.equal(neighbourShopAt(p,.89,.94),p.shops[2]);
  for(const [x,y] of [[-.05,.91],[.45,.21],[.5,1.01],[1.01,.99]])
    assert.equal(neighbourShopAt(p,x,y),undefined);
  assert.equal(neighbourShopAt({...p,shops:[]},.9,.9),undefined);
  assert.deepEqual(facade(p).names,p.shops.map(s=>s.name.toUpperCase()));
});

test('a signed side wall serves its own tenants, leaving the building name for the front',()=>{
  const p={...front,main:false,name:'Baner',shops:[shops[0]]};
  assert.deepEqual(facade(p).names,[shops[0].name.toUpperCase()]);
  assert.deepEqual(facade({...p,main:true}).names,[shops[0].name.toUpperCase(),'BANER']);
  assert.deepEqual(facade({...p,shops:[]}).names,[]);
  assert.equal(neighbourShopAt({...p,floors:1},.2,.3),shops[0]);
  assert.equal(neighbourShopAt({...p,floors:22},.2,.9),undefined);
  assert.equal(neighbourShopAt({...p,floors:22},.2,.98),shops[0]);
});

test('a single-storey shop wraps its display at the front corner and reserves the opposite wall for service',()=>{
  const p={...front,main:false,edge:1,shops:[],floors:1,span:9};
  const frontages=[{main:true},{main:false},{main:false},{main:false}];
  const side=facade(p,126,66,0,{id:p.seed,frontages});
  const back=facade(p,126,66,0,{id:p.seed,frontages:[frontages[1],frontages[1],frontages[1],frontages[0]]});
  assert.deepEqual(side.names,[]);
  assert.deepEqual(back.names,[]);
  assert.notEqual(side.hash,back.hash);
});

test('a long name on a 2.3 m shop sign wraps onto two lines',()=>{
  const shop={name:'Sadanand Resorts',kind:'restaurant'};
  const p={...front,style:'hotel',floors:4,span:2.3,name:shop.name,shops:[shop]};
  assert.deepEqual(facade(p,32,185).names,['SADANAND','RESORTS']);
  assert.equal(neighbourShopAt(p,.5,.95),shop);
});

test('single lobbies and stores can align with the pavement while shared bays keep their centres',()=>{
  for(const row of [[],[shops[0]]]){
    const p={...front,shops:row};
    assert.notEqual(facade({...p,door:.25}).hash,facade({...p,door:.75}).hash);
    assert.deepEqual(facade({...p,door:.5}),facade(p));
  }
  assert.deepEqual(facade({...front,door:.3}),facade(front));
});

test('wall styles vary by architecture and seed, without invented tenant names',()=>{
  const shapes=new Set();
  for(const style of styles){
    const profile={...front,style,shops:[]};
    const a=facade(profile);
    assert.deepEqual(facade(profile),a);
    assert.deepEqual(a.names,[]);
    assert.ok(a.colours.length>=13);
    assert.notEqual(facade({...profile,seed:375811}).hash,a.hash);
    shapes.add(a.hash);
  }
  assert.equal(shapes.size,styles.length);
});

test('Mindseed has a school entrance and side mural distinct from offices',()=>{
  const building={id:359719218,kind:'kindergarten'};
  const school={...front,seed:building.id,style:'campus',shops:[],floors:2,name:'Mindseed Preschool & Daycare'};
  for(const [span,main] of [[8.33,true],[15.36,false],[8.34,false],[15.46,true]]){
    const p={...school,span,main};
    for(const [w,h,night] of [[Math.round(span*14),95,0],[Math.round(span*6),41,1]]){
      const wall=facade(p,w,h,night,building);
      assert.notEqual(wall.hash,facade(p,w,h,night).hash);
      assert.deepEqual(wall.names,main?[p.name.toUpperCase()]:[]);
    }
  }
});

test('commercial and civic offices have reception entrances, not stock shelves',()=>{
  const p={...front,style:'market',shops:[]};
  const office=facade({...p,venue:'office'});
  for(const venue of ['it','company','community_centre','political_party']){
    assert.deepEqual(facade({...p,venue}),office);
  }
  assert.deepEqual(facade(p,364,250,0,{id:p.seed,kind:'office'}),office);
  assert.deepEqual(facade({...p,venue:'hostel'}),facade({...p,venue:'hotel'}));
});

test('mapped construction sites retain their names with scaffolding instead of lit shops',()=>{
  const p={...front,style:'workshop',shops:[],floors:3,span:59.2,name:'Solitare Business Hub'};
  const b={id:709201554,kind:'construction'};
  for(const [w,h] of [[830,164],[284,72],[36,47]]){
    const site=facade(p,w,h,1,b);
    assert.notEqual(site.hash,facade(p,w,h,1).hash);
    assert.deepEqual(site.panes,[]);
    if(w>=280)assert.equal(site.names.join(' '),p.name.toUpperCase());
    assert.deepEqual(facade({...p,main:false},w,h,1,b).names,[]);
  }
});

test('store type changes the display itself, even with identical sign text',()=>{
  const kinds=['electronics','furniture','clothes','cafe','pharmacy','bank','books','grocery','salon','gym','jewelry',
    'restaurant','fast_food','bakery','ice_cream','pub','alcohol','workshop','bicycle','butcher','studio','office','copyshop','showroom'];
  const signs=kinds.map(kind=>facade({...front,shops:[{name:'Sample',kind}]}));
  assert.equal(new Set(signs.map(s=>s.hash)).size,kinds.length);
});

test('an upper floor can switch off independently of the ground floor',()=>{
  const day=facade(front),late=facade(front,364,250,1);
  assert.notDeepEqual(day.colours,late.colours);
  assert.ok(late.panes.length>0);
  for(const [x,y,w,h] of late.panes)
    assert.equal(neighbourShopAt(front,(x+w/2)/364,(y+h)/250),undefined);
});
