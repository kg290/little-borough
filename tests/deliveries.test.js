import test from 'node:test';
import assert from 'node:assert/strict';
import {shipments,deliveryAt,stockFeatures,deliveryLayers,shelfFor,paintShelf} from '../dist/deliveries.js';
import {rooms} from '../dist/rooms.js';
import {street} from '../dist/street-art.js';
import {populationAt,localPeople} from '../dist/residents.js';
import {canStand,findFeature,routeTo,project} from '../dist/world.js';
import {stationPoints} from '../dist/workstations.js';

for(const [id,shop] of Object.entries(shipments)){
  const room=rooms[id];
  const at=seconds=>({clockTime:shop.hour+seconds/75,time:21,day:1});
  const porter=state=>populationAt(state).find(p=>p.id==='local-'+shop.carrier);
  test(id+' runs three timed deliveries from cart to shelf',()=>{
    assert.equal(deliveryAt(id,at(-1)).stock,0);
    for(let n=0;n<3;n++){
      const tick=t=>at(n*25+t);
      assert.equal(deliveryLayers(tick(1)).length,1);
      assert.equal(deliveryAt(id,tick(1)).onCart,3-n);
      assert.equal(deliveryAt(id,tick(4)).onCart,2-n);
      for(const [t,scene] of [[4,street],[9,room]]){
        const p=porter(tick(t));
        assert.equal(p.delivery,id);
        assert.equal(p.scene,scene.id);
        assert.ok(p.loaded&&p.moving);
        assert.ok(localPeople(scene,tick(t)).some(q=>q.id===p.id));
      }
      const atShelf=porter(tick(14));
      assert.deepEqual([atShelf.x,atShelf.y],shop.point);
      assert.ok(!atShelf.loaded);
      for(let i=0;i<4;i++)assert.equal(deliveryAt(id,tick(12.5+i)).stock,3*n+i);
      assert.equal(porter(tick(24)).scene,street.id);
    }
    for(let i=0;i<75;i+=.25){
      const p=porter(at(i));
      assert.ok(canStand(p.scene===street.id?street:room,p.x,p.y));
    }
    assert.equal(deliveryAt(id,at(75)).stock,9);
    assert.equal(deliveryAt(id,at(75)).active,false);
    assert.equal(deliveryAt(id,{time:23}).stock,0);
    assert.equal(deliveryAt(id,{time:shop.hour+24,day:2}).stock,0);
    assert.equal(deliveryAt(id,at(30)).stock,3);
  });

  test(id+' has a reachable, inspectable rack whose pixels change on each load',()=>{
    const rack=room.wingGoods.filter(g=>shelfFor(room,g,at(1)));
    assert.equal(rack.length,1);
    const [f]=stockFeatures(room,at(75));
    const player={x:room.spawn[0],y:room.spawn[1],fx:1,fy:0};
    assert.ok(routeTo(room,player,[f.x,f.y]));
    const points=room.features.concat(stationPoints(room,{[id]:2}),f);
    for(const target of points){
      assert.equal(findFeature(room,{...player,x:target.x,y:target.y},points),target);
    }
    assert.ok(f.text.includes(shop.goods));
    assert.ok(f.text.includes('9 of 9'));
    const hashes=new Set();
    for(const t of [0,20,45,70]){
      const pixels=new Map();
      const c={fillRect(x,y,w,h){
        for(let a=x;a<x+w;a++)for(let b=y;b<y+h;b++)pixels.set(a+','+b,this.fillStyle);
      }};
      paintShelf(c,project,rack[0][3],rack[0][4],shelfFor(room,rack[0],at(t)));
      hashes.add(JSON.stringify([...pixels]));
    }
    assert.equal(hashes.size,4);
  });
}

test('deliveries do not occupy unrelated buildings or create extra residents',()=>{
  assert.deepEqual(stockFeatures(rooms.cafeUpper,{time:10}),[]);
  assert.deepEqual(stockFeatures(street,{time:8}),[]);
  assert.deepEqual(deliveryLayers({time:3}),[]);
  const ids=populationAt({time:3}).map(p=>p.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const {carrier} of Object.values(shipments))assert.ok(ids.includes('local-'+carrier));
  for(const {hour} of Object.values(shipments)){
    assert.deepEqual(populationAt({time:hour}).map(p=>p.id),ids);
  }
});
