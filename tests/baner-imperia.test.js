import test from 'node:test';
import assert from 'node:assert/strict';
import {imperiaFacade,imperiaRoofCut} from '../dist/baner-imperia.js';
import {storeName} from '../dist/baner-street-walls.js';

const id=1389330264;
function paint(edge,night,scale=1,front=false){
  const w=(edge%2||front?176:414)*scale,h=266*scale;
  const signs=new Map(),g={
    fillRect(x,y,a,d){
      assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=w&&y+d<=h);
    },
    fillText(text,x,y){signs.set(text,[x/w,y/h]);}
  };
  assert.equal(imperiaFacade(g,w,h,{edge,night},{id},front),true);
  return signs;
}

test('Avenue Imperia keeps its west directory and south showroom on separate elevations',()=>{
  for(const night of [0,.5,1])for(const scale of [.5,1]){
    const west=paint(2,night,scale),south=paint(3,night,scale);
    assert.ok(west.get('VCN WORKSPACE')[0]>.79);
    assert.ok(west.get('VCN WORKSPACE')[1]<west.get('Femcare')[1]);
    assert.ok(west.get('Femcare')[1]<west.get('FABINDIA')[1]);
    assert.ok(south.get('फॅबइंडिया')[0]<south.get('FABINDIA')[0]);
    assert.ok(south.get('FABINDIA')[1]>.76);
    assert.equal(storeName(id,2,...west.get('VCN WORKSPACE')),'VCN Coworking');
    assert.equal(storeName(id,2,...west.get('Femcare')),'Femcare Fertility');
    assert.equal(storeName(id,2,...west.get('ORGANIC')),'Organic India Store');
    assert.equal(storeName(id,2,...west.get('FABINDIA')),'Fabindia');
    assert.equal(storeName(id,3,...south.get('FABINDIA')),'Fabindia');
    assert.equal(paint(0,night,scale).size+paint(1,night,scale).size,0);
  }
  assert.ok(paint(undefined,0,.5,true).has('FABINDIA'));
  assert.equal(paint(undefined,0,.5,false).size,0);
  assert.equal(imperiaFacade(null,414,266,{edge:2},{id:359567759}),false);
});

test('the penthouse wraps the north corners and steps down to the south pergola',()=>{
  const cuts=[0,1,2,3].map(edge=>imperiaRoofCut(id,edge));
  for(let edge=0;edge<4;edge++)assert.equal(cuts[edge](1),cuts[(edge+1)%4](0));
  assert.equal(cuts[2](.1),0);
  assert.ok(cuts[2](.5)>0);
  assert.equal(cuts[2](.5),cuts[3](.5));
  assert.equal(imperiaRoofCut(359567759,0),undefined);
});
