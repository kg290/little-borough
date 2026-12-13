import test from 'node:test';
import assert from 'node:assert/strict';
import {weatherWetness} from '../dist/weather.js';

test('night rain eases before paper deliveries and explicit weather overrides the clock',()=>{
  const rain=weatherWetness(3);
  assert.ok(rain>0&&rain<weatherWetness(20.65));
  assert.equal(weatherWetness(5),0);
  for(let minute=0;minute<1440;minute+=5){
    const t=minute/60;
    assert.equal(weatherWetness(t,'clear'),0);
    assert.equal(weatherWetness(t,'rain'),1);
    assert.ok(Math.abs(weatherWetness(t)-weatherWetness(t+24))<1e-9);
  }
});
