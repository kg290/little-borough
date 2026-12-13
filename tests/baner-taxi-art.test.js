import test from 'node:test';
import assert from 'node:assert/strict';
import {paintTraffic} from '../dist/baner-traffic.js';
import {camera,worldAxes} from '../dist/baner-camera.js';
import {iso} from '../dist/baner-world.js';

function draw(project,angle,rider,kind='taxi',night=0,motion){
  const ink=[],labels=[];
  const ctx={
    save(){},restore(){},beginPath(){},closePath(){},stroke(){ink.push(this.strokeStyle);},
    moveTo:point,lineTo:point,ellipse:point,
    fill(){ink.push(this.fillStyle);},
    fillRect(...args){point(...args);this.fill();},
    fillText(label,...args){point(...args);labels.push(label);}
  };
  function point(...args){assert.ok(args.every(Number.isFinite));}
  const [dx,dy]=worldAxes(Math.sin(angle),Math.cos(angle));
  paintTraffic(ctx,project,0,0,dx,dy,kind,1,night,rider,motion);
  return {ink,labels};
}

test('taxis carry a roof light and seated passenger in either view, including at night',()=>{
  const overhead=(x,y,z)=>[...iso(x,y,z),50];
  for(const project of [camera(0,0,620,349,1).project,overhead]){
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      const occupied=draw(project,angle,{outfit:'violet'},'taxi',i%2);
      const empty=draw(project,angle,null);
      assert.deepEqual(occupied.labels,['TAXI']);
      assert.deepEqual(empty.labels,['TAXI']);
      assert.equal(occupied.ink.filter(ink=>ink==='#9467b0').length,1);
      assert.ok(!empty.ink.includes('#9467b0'));
      assert.ok(occupied.ink.includes(i%2?'#ffdb64':'#f3b732'));
      assert.deepEqual(draw(project,angle,null,'car').labels,[]);
    }
  }
});

test('commercial plates face both ends and the amber stripe runs along both sides',()=>{
  const project=camera(0,0,620,349,1).project;
  for(const angle of [0,Math.PI]){
    assert.ok(draw(project,angle,null).ink.includes('#ffc332'));
    assert.ok(draw(project,angle+Math.PI/2,null).ink.includes('#ffbf36'));
  }
});

test('a taxi crossing the near plane is culled before drawing the roof light',()=>{
  const point=(x,y,z)=>[x,y-z,1.5+x];
  assert.deepEqual(draw(point,0),{labels:[],ink:[]});
});

test('the hinged rear door swings clear of the passenger in both views',()=>{
  for(const project of [camera(0,0,620,349,1).project,(x,y,z)=>[...iso(x,y,z),100-x-y]]){
    for(const side of [-1,1]){
      const frame=door=>{
        const geometry=[];
        let passes=0;
        const record=(x,y,z)=>{geometry.push([x,y,z]);return project(x,y,z);};
        const {ink,labels}=draw(record,side*Math.PI/2,null,'taxi',1,{door,side,passenger(){passes++;}});
        assert.equal(passes,door?1:0);
        assert.equal(ink.includes('#ffda85'),!!door);
        assert.deepEqual(labels,['TAXI']);
        return geometry;
      };
      assert.notDeepEqual(frame(.5),frame(1));
      frame(0);
    }
  }
});
