import test from 'node:test';
import assert from 'node:assert/strict';
import {areaSearch,directions,liveEnabled,mapsListing,showLivePlaces,streetView} from '../dist/baner-maps-links.js';

const branch={name:'Café A & B + २',lat:18.5657687,lon:73.7724668,address:'15, Baner Road',mapsId:'ChIJ71PLyo-_wjsR7nlxP3g6z_o'};
test('the free build never contacts Maps to render links or browse a menu',async()=>{
  assert.equal(liveEnabled,false);
  await assert.rejects(showLivePlaces({},'coffee'),/off/);
  for(const value of [areaSearch('A & B + २'),mapsListing(branch),directions(branch),streetView(branch)]){
    const url=new URL(value);
    assert.equal(url.origin,'https://www.google.com');
    assert.equal(url.searchParams.get('api'),'1');
    assert.equal(url.searchParams.has('key'),false);
  }
  assert.equal(new URL(areaSearch('  A & B + २ ')).searchParams.get('query'),'A & B + २ near Amar Paradigm, Baner, Pune');
});
test('Google links target a branch and its real pin, independent of the game entrance',()=>{
  const search=new URL(mapsListing(branch)).searchParams,way=new URL(directions(branch)).searchParams;
  assert.equal(search.get('query_place_id'),branch.mapsId);
  assert.match(search.get('query'),/Café A & B \+ २, 15, Baner Road/);
  assert.equal(way.get('destination_place_id'),branch.mapsId);
  assert.equal(way.get('destination'),'18.5657687,73.7724668');
  assert.equal(way.get('travelmode'),'walking');
  assert.equal(new URL(streetView({...branch,approach:[67,51]})).searchParams.get('viewpoint'),way.get('destination'));
  const plain={...branch,mapsId:undefined};
  assert.equal(new URL(directions(plain)).searchParams.has('destination_place_id'),false);
  assert.equal(new URL(mapsListing(plain)).searchParams.has('query_place_id'),false);
  for(const url of ['https://www.google.com/maps?cid=2426343631228535576','https://www.google.com/maps/place/Example/@18.56,73.77,18z']){
    assert.equal(mapsListing({...plain,hoursUrl:url}),url);
  }
  assert.equal(mapsListing({...plain,url:'https://www.google.com.evil.test/maps/place/Example'}),mapsListing(plain));
});
test('map links use the Baner or Balewadi locality in the address only once',()=>{
  const query=address=>new URL(mapsListing({name:'Cafe',address})).searchParams.get('query');
  assert.equal(query('By Fabindia, Baner'),'Cafe, By Fabindia, Baner, Pune, India');
  assert.equal(query('Balewadi High Street'),'Cafe, Balewadi High Street, Pune, India');
  assert.equal(query('Main Road'),'Cafe, Main Road, Baner, Pune, India');
  assert.equal(query('Baner, Pune'),'Cafe, Baner, Pune, India');
});
