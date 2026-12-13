import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {iconFacade} from '../dist/baner-icon.js';
import {iso} from '../dist/baner-world.js';

const {buildings}=JSON.parse(readFileSync('dist/baner.json'));
const icon=359567489,greystone=1462856902,prospera=1462856919;
function edges(id){
  const p=buildings.find(b=>b.id===id).poly.slice();
  if(p.reduce((a,[x,y],i)=>a+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0)>0)p.reverse();
  return p.map(([x,y],i)=>{
    const [u,v]=p[(i+1)%p.length];
    return Math.round(Math.hypot(u-x,v-y)*7);
  });
}
function paint(id,w,h,night,parts){
  const pixels=new Array(w*h),labels={},colors=new Set();
  let offset=0;
  for(const [edge,width] of parts){
    const g={
      fillRect(x,y,a,d){
        assert.ok([x,y,a,d].every(Number.isInteger));
        assert.ok(x>=0&&y>=0&&a>0&&d>0&&x+a<=width&&y+d<=h,id+' on edge '+edge+' '+[x,y,a,d]);
        colors.add(this.fillStyle);
        for(let row=y;row<y+d;row++)pixels.fill(this.fillStyle,row*w+offset+x,row*w+offset+x+a);
      },
      fillText(text,x,y,span){
        assert.ok(span>0&&x>=0&&x<width&&y>=0&&y<h,text);
        assert.ok(!(text in labels),'Repeated sign '+text);
        labels[text]=[offset+x,y,span];
      }
    };
    assert.equal(iconFacade(g,width,h,{edge,night},{id},true),true);
    offset+=width;
  }
  return {pixels,labels,colors};
}
test('Icon Tower keeps one continuous white grid and one set of signs across its two street walls',()=>{
  const [a,b]=edges(icon);
  assert.deepEqual([a,b],[93,107]);
  for(const night of [0,.5,1]){
    const actual=paint(icon,a+b,182,night,[[0,a],[1,b]]);
    const full=paint(icon,a+b,182,night,[[undefined,a+b]]);
    assert.deepEqual(actual.pixels,full.pixels);
    assert.deepEqual(actual.labels,full.labels);
    const signs=actual.labels;
    assert.ok(signs.SBI[0]<signs['ओला'][0]&&signs.OLA[0]<signs['IndusInd Bank'][0]);
    assert.ok(signs.icon[1]<signs.OLA[1]);
    assert.ok(signs['by OYO'][1]<signs.icon[1]);
  }
});

test('the overhead camera draws the Icon street tenants once across both coplanar faces',()=>{
  const b=buildings.find(b=>b.id===icon),signs=[];
  const g={fillRect(){},fillText(word){signs.push(word);}};
  const [x,y,z]=b.poly.slice(-3).map(p=>Math.round(iso(...p)[0]));
  for(const width of [y-z,x-y])iconFacade(g,width,156,{},b,true);
  for(const name of ['icon','SBI','OLA','IndusInd Bank'])assert.equal(signs.filter(s=>s===name).length,1);
});

test('the north-facing offices retain their tenants and long glazed sides through dusk',()=>{
  for(const [id,h,names] of [
    [icon,182,[]],[greystone,277,['iSprout','GREYSTONE']],
    [prospera,186,['PROSPERA','ब्लूस्टोन','BLUESTONE','FINE JEWELLERY']]
  ]){
    for(const [edge,w] of edges(id).entries()){
      if(id===icon&&edge<2)continue;
      const day=paint(id,w,h,0,[[edge,w]]),night=paint(id,w,h,1,[[edge,w]]);
      assert.deepEqual(day.labels,night.labels);
      assert.deepEqual(Object.keys(day.labels).sort(),edge===2?names.slice().sort():[]);
      assert.notDeepEqual(day.colors,night.colors);
      assert.ok(day.colors.size>10);
      if(id===prospera&&edge===2){
        assert.ok(day.labels['ब्लूस्टोन'][0]<day.labels.BLUESTONE[0]);
        assert.ok(day.labels.PROSPERA[1]<day.labels.BLUESTONE[1]);
      }
    }
  }
  assert.equal(iconFacade({},100,100,{}, {id:359924624},true),false);
});
