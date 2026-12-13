import test from 'node:test';
import assert from 'node:assert/strict';
import {cityCamera,fitCity} from '../dist/city-camera.js';
import {project} from '../dist/world.js';
import {street} from '../dist/street-art.js';

test('city zoom keeps the selected facade under the pointer and fits the whole map on reset',()=>{
  for(const [width,height] of [[1360,790],[390,844],[1800,570]]){
    const view=cityCamera(width,height,street.bounds);
    for(const b of street.buildings){
      view.reset();view.step(0,true);
      const [u,v]=view.point(b.x,b.y);
      assert.ok(u>0&&v>0&&u<width&&v<height);
      view.zoom(2,u,v);view.step(.01,true);
      const [x,y]=view.at(u,v),[px,py]=project(b.x,b.y);
      assert.ok(Math.hypot(px-x,py-y)<.001);
    }
    view.reset();view.resize(height,width);view.step(0,true);
    assert.equal(view.camera.scale,fitCity(height,width));
  }
});
