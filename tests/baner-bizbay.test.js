import test from 'node:test';
import assert from 'node:assert/strict';
import {bizBayFacade} from '../dist/baner-bizbay.js';

const ellora=652379168,biz=359770208;
function facade(id,edge,night=0,w=250,front=false){
  const labels=new Map(),panels=[];
  const g={
    fillRect:(...args)=>panels.push(args),
    fillText:(word,x,y)=>labels.set(word,{x,y})
  };
  const drawn=bizBayFacade(g,w,180,{edge,night},{id},front);
  return {labels,panels,drawn};
}

test('east elevations retain the order and levels of west lane tenants by day and night',()=>{
  for(const night of [0,.5,1]){
    const e=facade(ellora,10,night),b=facade(biz,8,night);
    for(const side of [e,b]){
      assert.equal(side.drawn,true);
      assert.deepEqual(side.panels[0],[0,0,250,180]);
      assert.ok(side.panels.every(p=>p.every(Number.isFinite)));
    }
    assert.ok(e.labels.get('GARGI INN').y<e.labels.get('MystyQ').y);
    assert.ok(e.labels.get('MystyQ').y<e.labels.get('Equitas').y);
    assert.equal(b.labels.has('Bank of Baroda'),false);
    for(const [up,down] of [['ANURA','CSB Bank'],["mother's kitchen",'CANARA BANK'],['SMALL WONDER','La Chérie']]){
      assert.ok(b.labels.get(up).y<b.labels.get(down).y);
      assert.ok(Math.abs(b.labels.get(up).x-b.labels.get(down).x)<8);
    }
    const bays=['CSB Bank','CANARA BANK','WE IDLI WALE','La Chérie','BAARBEQUE MISAL'];
    for(let i=1;i<bays.length;i++)assert.ok(b.labels.get(bays[i-1]).x<b.labels.get(bays[i]).x);
    assert.ok(b.labels.get('BANER BIZ BAY').x<b.labels.get('बाणेर बिझ बे').x);
    for(const name of ['CLOUD INTELLECT','Nilons'])assert.ok(b.labels.get(name).y<b.labels.get('ANURA').y);
    assert.equal(facade(biz,9,night,67).labels.size,0);
  }
});

test('entrances remain on the same edges and Amar is untouched',()=>{
  for(const [id,primary] of [[ellora,10],[biz,8]]){
    assert.equal(facade(id,0).labels.size,0);
    assert.equal(facade(id,primary-1,0,4).labels.size,0);
    assert.ok(facade(id,undefined,0,111).labels.size);
    assert.equal(facade(id,undefined,0,111,true).labels.size,0);
  }
  assert.deepEqual(facade(359567759,0),{drawn:false,labels:new Map(),panels:[]});
});

test('Ellora keeps the hotel at the crown and separates the bank and foyer',()=>{
  for(const night of [0,.5,1]){
    const {labels}=facade(ellora,10,night,411);
    const {x,y}=labels.get('GARGI INN');
    assert.ok(x<411*.08&&y<180*.13);
    assert.ok(labels.get('MystyQ').x<411*.4);
    assert.ok(labels.get('इक्विटास').x<labels.get('Equitas').x);
    assert.ok(labels.get('Equitas').x<labels.get('Baner').x);
    assert.ok(labels.get('Baner').x<411*.58);
    assert.ok(labels.get('ELLORA PRIDE').x>411*.62);
    assert.ok(labels.get('एलोरा प्राईड').y<labels.get('ELLORA PRIDE').y);
  }
});
