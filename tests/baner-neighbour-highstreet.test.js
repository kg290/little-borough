import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {exterior,indexWorld,iso,unproject} from '../dist/baner-world.js';
import {assignShopfronts} from '../dist/baner-buildings.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {paintHighStreet,paintHighStreetDeck,highStreetShopAt} from '../dist/baner-neighbour-highstreet.js';

const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url),'utf8'));
const grid=indexWorld(map);
assignShopfronts(map,grid);
prepareFrontages(map,grid,[]);
const block=map.buildings.find(b=>b.id===668673535);
const poly=exterior(block.poly);
const walls=block.frontages;
const sign=name=>name.replace(/Balewadi High Street/i,'').trim().toUpperCase();

function render(profile,w,h,night){
  const labels=[],panes=[],colors=new Set();
  let hash=1;
  function bounds(x,y,a,d){
    assert.ok([x,y,a,d].every(Number.isInteger));
    assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h,[profile.edge,w,h,x,y,a,d].join('/'));
    hash=Math.imul(hash,37)+x+y*131+a*733+d*1123|0;
  }
  const g={
    fillRect(x,y,a,d){bounds(x,y,a,d);colors.add(this.fillStyle);},
    fillText(word,x,y,a){
      assert.ok(Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w&&y<h&&a>0&&a<=w);
      labels.push([word,x/w,y/h]);
    }
  };
  const m={night,shadow:profile.edge===4,window(x,y,a,d){
    bounds(x,y,a,d);panes.push([x,y,a,d]);
  }};
  assert.equal(paintHighStreet(g,w,h,m,block,profile),true);
  return {labels,panes,colors,hash};
}

test('the 16 mapped tenants stay on their own side and their original map coordinates select the right bay',()=>{
  let count=0;
  for(const wall of walls){
    for(const {u,place} of block.shopRows?.[wall.edge]||[]){
      for(const v of [.49,.82,.97])assert.equal(highStreetShopAt(wall,u/wall.span,v),place,place.name);
      assert.equal(highStreetShopAt(wall,u/wall.span,.28),undefined);
      count++;
    }
  }
  assert.equal(count,16);
  for(const [edge,u,v] of [[3,.22,.8],[4,.54,.77],[0,.35,.8],[6,.9,.8],[4,-.02,.8],[4,1.1,.8],[7,.3,1.1],[5,.2,-.1]])
    assert.equal(highStreetShopAt(walls[edge],u,v),undefined);
});

test('signs coincide with taps at either street density, in daylight and after dark',()=>{
  for(const wall of walls)for(const density of [7,14])for(const t of [0,.5,1]){
    const width=Math.min(1536,Math.round(wall.span*density)),h=Math.round(block.height*density);
    const {labels,panes}=render(wall,width,h,t);
    for(const place of wall.shops){
      const signs=labels.filter(([word])=>word===sign(place.name));
      assert.equal(signs.length,1,place.name);
      const [,u,v]=signs[0];
      assert.equal(highStreetShopAt(wall,u,v),place,place.name);
    }
    if(!wall.shops.length)assert.equal(labels.filter(([word])=>block.shops.some(s=>word===sign(s.name))).length,0);
    if(!t)assert.equal(panes.length,0);
    if(t===1&&density===14&&wall.edge===4)assert.ok(panes.length>0);
    const gate=wall.edge===3?[.31,.492]:wall.edge===4?[.475,.6]:undefined;
    if(gate)for(const [x,,a] of panes){
      assert.ok(x+a<=Math.round(width*gate[0])||x>=Math.round(width*gate[1]),'night window overlaps the entrance');
    }
  }
});

test('overview, service returns and grazing corners stay within their own texture',()=>{
  for(const p of walls){
    const [x,y]=poly[p.edge],[u,v]=poly[(p.edge+1)%poly.length];
    const w=Math.max(1,Math.round(4*Math.abs((u-x)-(v-y))));
    const day=render(p,w,39,0);
    if(p.edge===3)for(const label of ['THE URBAN FOUNDRY','BALEWADI HIGH STREET'])
      assert.ok(day.labels.some(([text])=>text===label),label);
    assert.deepEqual(day,render(p,w,39,0));
    const late=render(p,w,39,1);
    assert.notDeepEqual(day.colors,late.colors);
    render(p,2,2,0);render(p,3,51,1);
  }
});

test('the terrace stays on the southern deck and clears the office tower in projection',()=>{
  const center=iso(block.x,block.y,block.height);
  const point=(x,y,z)=>{
    assert.ok(x-block.x>=-28.01&&x-block.x<=21.01&&y-block.y>=59.99&&y-block.y<=76.01);
    return iso(x,y,z,-center[0],-center[1]);
  };
  function visible(x,y){
    const [u,v]=unproject(x,y);
    assert.ok(u>=-32&&u<23&&v<80&&(u< -15||v>57),'occluded terrace at '+[u,v]);
  }
  for(const night of [0,1]){
    let bulbs=0;
    const g={
      beginPath(){},lineTo:visible,closePath(){},fill(){},
      createRadialGradient(){bulbs++;return {addColorStop(){}};},
      fillRect(x,y,w,h){
        if(typeof this.fillStyle==='object')return;
        for(const u of [x,x+w])for(const v of [y,y+h])visible(u,v);
      }
    };
    paintHighStreetDeck(g,block,point,{night});
    assert.equal(bulbs>0,!!night);
  }
});
