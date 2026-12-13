import test from 'node:test';
import assert from 'node:assert/strict';
import {renderRadioTrack} from '../dist/lofi-audio.js';

test('the stereo tapes loop cleanly with headroom for simultaneous music and crossfades',()=>{
  const peaks=[],signatures=new Set();
  for(const name of ['keys','brushes','apartment','cafe','train','city']){
    const [left,right]=renderRadioTrack(name);
    assert.equal(left.length,right.length);
    assert.ok(left.length>18000*15);
    let peak=0,energy=0,stereo=0;
    for(let i=0;i<left.length;i++){
      peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
      energy+=left[i]**2+right[i]**2;
      stereo+=Math.abs(left[i]-right[i]);
    }
    assert.ok(Math.sqrt(energy/(left.length*2))>.004,name+' has audible signal');
    assert.ok(stereo/left.length>.0001,name+' has stereo width');
    for(const channel of [left,right])assert.ok(Math.abs(channel.at(-1)-channel[0])<.001,name+' loop seam');
    signatures.add(energy.toFixed(3));peaks.push(peak);
  }
  assert.equal(signatures.size,peaks.length);
  const [keys,drums,...places]=peaks;
  assert.ok(keys+drums+2*Math.max(...places)<.92);
});
