import test from 'node:test';
import assert from 'node:assert/strict';
import {carromBoard} from '../dist/baner-carrom.js';
import {focusLevel} from '../dist/baner-activities.js';
import {filmRange} from '../dist/baner-screening.js';
import {createGallery} from '../dist/baner-gallery.js';

test('a centre break moves the coins, ignores a second shot and eventually comes to rest',()=>{
  const board=carromBoard();
  const before=board.coins.map(({x,y})=>[x,y]);
  assert.equal(board.shoot(0,.91),true);
  assert.equal(board.shoot(0,.91),false);
  for(let i=0;i<1000&&board.moving;i++)board.tick(1/60);
  assert.equal(board.moving,false);
  assert.notDeepEqual(board.coins.map(({x,y})=>[x,y]),before);
  for(const coin of board.coins)assert.ok(coin.x>=0&&coin.x<=320&&coin.y>=0&&coin.y<=320);
  assert.equal(board.remaining+board.score,7);
  assert.equal(board.shots,1);
});

test('a pocketed coin stays off the table and a scratched striker returns to its baseline',()=>{
  const board=carromBoard();
  Object.assign(board.coins[0],{x:24,y:24});
  Object.assign(board.striker,{x:296,y:296});
  board.shoot(0,.4);
  for(let i=0;i<1000&&board.moving;i++)board.tick(1/60);
  assert.equal(board.score,1);
  assert.equal(board.remaining,6);
  assert.equal(board.striker.out,false);
  assert.equal(board.striker.y,254);
});

test('only focused prints are available and trims stay nonempty within a clip',()=>{
  assert.equal(focusLevel(66),0);
  assert.ok(focusLevel(50)>0);
  assert.deepEqual(filmRange(5,2,8),[2,5]);
  assert.deepEqual(filmRange(5,-2,0),[0,.2]);
  assert.deepEqual(filmRange(5,7,3),[4.8,5]);
  assert.deepEqual(filmRange(1.5,NaN,Infinity),[0,1.5]);
});

test('an unavailable temporary print restores the default art without clearing a different frame',t=>{
  const old=globalThis.Image;
  t.after(()=>{if(old)globalThis.Image=old;else delete globalThis.Image;});
  globalThis.Image=class {};
  const flat={photo:-2};
  let saves=0;
  const gallery=createGallery({s:{interiors:{flat}},save:()=>saves++});
  assert.equal(gallery.photo(-1),null);
  assert.equal(flat.photo,-2);
  assert.equal(gallery.photo(-2),null);
  assert.equal(flat.photo,undefined);
  assert.equal(saves,1);
});

test('a blocked media database keeps the studio edit within the current session',async t=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'indexedDB');
  t.after(()=>{if(old)Object.defineProperty(globalThis,'indexedDB',old);else delete globalThis.indexedDB;});
  Object.defineProperty(globalThis,'indexedDB',{configurable:true,get(){throw Error('No storage');}});
  const {cut}=createGallery({});
  const edit={blob:new Blob(['test clip']),duration:3,from:.2,to:2,track:1};
  assert.equal(await cut.save(edit),false);
  assert.deepEqual(await cut.read(),edit);
  assert.equal(await createGallery({}).cut.read(),null);
  assert.equal(await cut.remove(),true);
  assert.equal(await cut.read(),null);
});
