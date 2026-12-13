import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {releaseManifest} from '../scripts/release.mjs';

test('the release changes when nested artwork changes and is independent of manifest writes',async()=>{
  const root=await mkdtemp(join(tmpdir(),'borough-release-'));
  try{
    await mkdir(join(root,'art'));await writeFile(join(root,'game.js'),'export {}');
    const file=join(root,'art','test.png');await writeFile(file,'first');
    const release=await releaseManifest(root);assert.deepEqual(release.modules,['game.js']);
    await writeFile(join(root,'release.json'),JSON.stringify(release));
    assert.deepEqual(await releaseManifest(root),release);
    await writeFile(file,'second');assert.notEqual((await releaseManifest(root)).build,release.build);
  }finally{await rm(root,{recursive:true,force:true});}
});
