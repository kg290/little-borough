import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {linkRoad} from '../dist/baner-link.js';
import {linkRoadGround,linkRoadObstacles} from '../dist/baner-link-street.js';
import {prepareSites} from '../dist/baner-sites.js';
import {paintStreetWall} from '../dist/baner-buildings.js';
import {storeName} from '../dist/baner-street-walls.js';
import {createPaths} from '../dist/baner-path.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {exterior,segment} from '../dist/baner-world.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
prepareSites(map);
const sites=map.buildings.filter(b=>linkRoad[b.id]);

test('the passport office occupies the gap east of the lane and Iriz uses the observed nine levels',()=>{
  prepareSites(map);
  assert.equal(map.buildings.filter(b=>b.id===-2649).length,1);
  assert.equal(sites.find(b=>b.id===359796581).height,9*3.25);
  const paths=createPaths({...map,barriers:perimeter});
  for(const [x,y] of linkRoadObstacles())assert.ok(paths.canWalk(x,y),x+','+y);
  const paving=[],put=(...points)=>paving.push(points.slice(0,4));
  linkRoadGround({left:0,top:0,right:500,bottom:500},put,put);
  assert.equal(paving.length,0);
  linkRoadGround({left:1800,top:1300,right:2800,bottom:2700},put,put);
  assert.ok(paving.length>32&&paving.flat(2).every(Number.isFinite));
});

test('Link Road entrances land in front of the correct shop',()=>{
  for(const building of sites){
    const site=linkRoad[building.id],poly=exterior(building.poly);
    for(const [name,x,y,l=0,r=1,t=0,b=1,i=site.front] of site.doors||[]){
      const a=poly[i],end=poly[(i+1)%poly.length];
      const [u,v,dist]=segment(x,y,a,end);
      const fraction=Math.hypot(a[0]-u,a[1]-v)/Math.hypot(a[0]-end[0],a[1]-end[1]);
      assert.ok(dist<3&&fraction>=l&&fraction<=r,name);
      assert.equal(storeName(building.id,i,(l+r)/2,(t+b)/2),name);
    }
  }
});

test('the main shop rows follow the street photographs in order',()=>{
  for(const [id,edge,y,points] of [
    [1039534118,2,.94,[[.13,'7-Eleven'],[.32,'MR.DIY'],[.53,'Pizza Hut · Montclaire'],[.7,'Style Union']]],
    [359777523,3,.84,[[.13,'Pan India Eatery'],[.42,'Pagdandi Books Chai Cafe'],[.87,'IDFC FIRST Bank - Baner Branch']]],
    [359796588,0,.89,[[.16,'Cafe Peiskos'],[.53,'Uttam Super Store'],[.83,'Uttam Medico']]],
    [359990961,0,.89,[[.29,'Aditya Electricals'],[.49,'Mont Vert Arcade'],[.88,'IDBI Bank']]]
  ])for(const [x,label] of points)assert.equal(storeName(id,edge,x,y),label);
});

test('the main and corner walls including curved signs draw at noon, dusk and night',()=>{
  const labels=new Set();
  const g={save(){},restore(){},translate(){},scale(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},
    createLinearGradient(){return {addColorStop(){}};},
    fillRect(x,y,w,h){assert.ok(Number.isFinite(x+y+w+h)&&w>=0&&h>=0);},
    fillText(label,x,y){assert.ok(Number.isFinite(x+y));labels.add(label);}
  };
  for(const b of sites){
    const poly=exterior(b.poly);
    for(let i=0;i<poly.length;i++){
      const [x,y]=poly[i],[u,v]=poly[(i+1)%poly.length];
      const w=Math.round(14*Math.hypot(x-u,y-v)),h=Math.round(14*b.height);
      for(const n of [0,.5,1])paintStreetWall(g,b,w,h,i===linkRoad[b.id].front,true,n,i);
    }
  }
  for(const name of ['MONTCLAIRE','REGENT PLAZA','Pagdandi','18 High Street','THE KODE',
    'EUPHORIA','cloudnine','zudio','HABIBS','BOXOFFICE SPACE','ARCADE'])
    assert.ok(labels.has(name),name);
});
