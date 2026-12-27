import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {streetTemplate} from '../dist/baner-life.js';
import {createPaths} from '../dist/baner-path.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {publicWay,segment} from '../dist/baner-world.js';
import {drawGround} from '../dist/baner-roads.js';
import {roadSurface} from '../dist/baner-road-surface.js';

const map=JSON.parse(readFileSync('dist/baner.json'));
const paths=createPaths({...map,barriers:perimeter});
const road=id=>map.roads.find(r=>r.id===id);
const humps=[[473560019,39],[345742751,62],[250171853,108]];
const gravel=[[250171847,58,-1.24],[1181997042,32,1.17],[250171860,130,1.25]];

test('low humps span both local lanes and end before either gutter',()=>{
  for(const [id,d] of humps){
    const r=road(id),{at}=streetTemplate(r);
    for(const side of [-1,1]){
      for(const along of [-.59,0,.59]){
        const p=at(d+along,side*(r.width/2-.31));
        assert.ok(paths.canWalk(...p));
        assert.equal(roadSurface(r,...p),'hump');
      }
      assert.equal(roadSurface(r,...at(d+side*.61,0)),'');
      assert.equal(roadSurface(r,...at(d,side*(r.width/2-.29))),'');
    }
  }
});

test('gravel stays on one side and leaves the centre and opposite lane free',()=>{
  for(const [id,d,offset] of gravel){
    const r=road(id),{at}=streetTemplate(r);
    for(const sign of [-1,1]){
      assert.equal(roadSurface(r,...at(d+sign*2.8,offset)),'gravel');
      assert.equal(roadSurface(r,...at(d+sign*3.2,offset)),'');
      assert.equal(roadSurface(r,...at(d,offset+sign*.9)),'gravel');
      assert.equal(roadSurface(r,...at(d+sign*2.8,offset+.9)),'');
    }
    for(const side of [0,-offset,Math.sign(offset)*r.width/2])assert.equal(roadSurface(r,...at(d,side)),'');
  }
});

test('patches stay clear of buildings and junctions without affecting roads at a different level',()=>{
  for(const [id,station,offset=0] of [...humps,...gravel]){
    const r=road(id),{at}=streetTemplate(r),p=at(station,offset),[x,y]=p;
    assert.equal(r.kind,'residential');
    assert.ok(paths.canWalk(...p));
    for(const other of map.roads){
      if(other===r||other.width<=2.5||!publicWay(other))continue;
      for(let i=1;i<other.poly.length;i++){
        assert.ok(segment(x,y,other.poly[i-1],other.poly[i])[2]>10+other.width/2,'too near '+other.id);
      }
    }
    for(const other of [239844585,250162145,103404832,345742763])assert.equal(roadSurface(road(other),...p),'');
    assert.equal(roadSurface({...r,bridge:true},...p),'');
    assert.equal(roadSurface({...r,poly:[p,p]},...p),'');
    assert.equal(roadSurface(null,...p),'');
  }
});

// Record the local support of the paint before the view transform. The
// source tile may start halfway across the patch on a different camera.
function paint(r,x,y,overview=false,edge=-12){
  const marks=[];
  let frame;
  const c=new Proxy({
    transform(dx,dy,u,v,a,b){frame=[a/8,b/8,dx,dy];},
    fillRect(u,v,w,h){
      if(this.fillStyle==='#39393a'||this.fillStyle==='#b49975be')
        marks.push({frame,u:u/8,v:v/8,w:w/8,h:h/8});
    }
  },{get:(obj,key)=>obj[key]??(()=>{})});
  const view={left:x+edge,right:x+12,top:y-12,bottom:y+12,overview};
  const project=overview?(x,y)=>[(x-y)*6,(x+y)*3.25]:(x,y)=>[x*4,y*4];
  drawGround(c,view,project,[r],[],0);
  return marks;
}

test('both cameras paint each strip over its physical footprint even across a tile seam',()=>{
  for(const [id,d,offset=0] of [...humps,...gravel]){
    const r=road(id),[x,y,dx,dy]=streetTemplate(r).at(d,offset);
    const marks=paint(r,x,y);
    assert.ok(marks.length);
    assert.deepEqual(paint(r,x,y,true,.1),marks);
    assert.deepEqual(paint(r,x,y+20),[]);
    for(const {frame,u,v,w,h} of marks){
      for(const [i,n] of [x,y,dx,dy].entries())assert.ok(Math.abs(n-frame[i])<1e-6);
      const at=a=>[x+a*dx-(v+h/2)*dy,y+a*dy+(v+h/2)*dx];
      for(const a of [u+.01,u+w-.01]){
        assert.equal(roadSurface(r,...at(a)),offset?'gravel':'hump');
        assert.ok(paths.canWalk(...at(a)));
      }
      for(const a of [u-.01,u+w+.01])assert.equal(roadSurface(r,...at(a)),'');
    }
  }
});
