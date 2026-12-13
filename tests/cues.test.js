import test from 'node:test';
import assert from 'node:assert/strict';
import {createSoundscape} from '../dist/audio.js';

test('arcade cues schedule distinct, bounded envelopes and respect mute',async t=>{
  const played=[],bursts=[];
  const previous=globalThis.window;
  t.after(()=>{if(previous)globalThis.window=previous;else delete globalThis.window;});
  globalThis.window={AudioContext:class {
    currentTime=1;state='running';
    async resume(){await Promise.resolve();this.state='running';}
    async suspend(){this.state='suspended';}
    createBuffer(channels,length,rate){
      assert.equal(channels,1);
      return {copyToChannel(samples){
        assert.equal(samples.length,length);
        assert.ok(length/rate<.3&&Math.max(...samples)>.006&&Math.max(...samples)<.15);
      }};
    }
    createBufferSource(){return {connect(){},start(){bursts.push(this.buffer);}};}
    createGain(){
      return {connect(){},gain:{setValueAtTime(){},exponentialRampToValueAtTime(v){assert.ok(v>0&&v<.1);}}};
    }
    createOscillator(){
      let start,frequency;
      return {connect(){},frequency:{setValueAtTime(f){frequency=f;},exponentialRampToValueAtTime(){}},
        start(t){start=t;},stop(t){assert.ok(t>start&&start>=1&&t<3);played.push([start,frequency]);}};
    }
  }};
  const sound=createSoundscape(),cues=['pickup','shutter','countdown','go','finish','level','dash'];
  assert.equal(sound.enable(true),true);
  const signatures=new Set();
  for(const cue of cues){
    await sound.play(cue);
    assert.ok(played.length>0, cue);
    signatures.add(JSON.stringify(played.splice(0)));
  }
  assert.equal(signatures.size,cues.length);
  assert.equal(bursts.length,1);
  sound.enable(false);
  for(const cue of cues)await sound.play(cue);
  assert.equal(played.length,0);
  assert.equal(bursts.length,1);
  sound.enable(true);
  await sound.play('go');
  assert.equal(played.length,3,'the first cue after unmuting waits for the context to resume');
});
