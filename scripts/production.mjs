// Build into an empty directory. Server code stays outside the public game.
import assert from 'node:assert/strict';
import {copyFile, mkdir, readFile, readdir, writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {basename, dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {dist, releaseManifest} from './release.mjs';
import {unpackMap} from '../dist/baner-data.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFile(join(dist, name), 'utf8');
const csv = join(root, 'BANER-LOCATIONS.csv');
const fingerprint = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 16);

// Repeated field names and similar values compress together. JSON writes an
// absent property in a column as null, so keep tables with real nulls verbatim.
function packTable(rows) {
  if (!rows.length || rows.some(row => Object.values(row).includes(null))) return rows;
  const columns = [];
  for (const name of new Set(rows.flatMap(Object.keys))) {
    const values = rows.map(row => row[name]);
    const units = name === 'id' ? 1 : name === 'x' || name === 'y' ? 10 : 0;
    const delta = units && values.every(v => typeof v === 'number' && Number.isSafeInteger(v * units)) ? units : 0;
    if (delta) {
      for (let i = values.length - 1; i >= 0; i--) {
        values[i] = values[i] * delta - (i ? values[i - 1] * delta : 0);
      }
    }
    columns.push([name, delta, values]);
  }
  return {length:rows.length, columns};
}

// Short integer deltas compress much better than repeated decimal coordinates.
// Keep features at higher precision verbatim if they appear in a future survey.
export function packMap(original) {
  const data = structuredClone(original);
  data.encoding = 'delta-1';
  if (data.values) {
    for (let i = data.values.length - 1; i > 0; i--) data.values[i] -= data.values[i - 1];
  } else {
    for (const features of [data.roads, data.buildings, data.areas]) {
      for (const feature of features) {
        const offsets = [];
        let x = 0, y = 0;
        for (const [u, v] of feature.poly) {
          const a = u * 10, b = v * 10;
          if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) break;
          offsets.push(a - x, b - y);
          x = a;
          y = b;
        }
        if (offsets.length === feature.poly.length * 2) feature.poly = offsets;
      }
    }
    for (const group of ['roads', 'buildings', 'areas', 'places']) {
      if (data[group]) data[group] = packTable(data[group]);
    }
  }
  const packed = JSON.stringify(data);
  assert.deepEqual(unpackMap(JSON.parse(packed)), original, 'Map packing lost data');
  return packed;
}

export async function production(directory) {
  const esbuild = createRequire(import.meta.url)('esbuild');
  await mkdir(directory, {recursive:true});
  if ((await readdir(directory)).some(name => name !== '.vercel')) throw Error('Choose an empty build directory');
  const site = join(directory, 'public');
  const assets = join(site, 'assets');
  const source = await releaseManifest();
  // Separate entry bundles avoid a network round trip for every common
  // module. Rooms load only when the player walks through a door.
  const {outputFiles} = await esbuild.build({
    absWorkingDir:dist,
    entryPoints:['baner.js', 'baner-rooms.js', 'baner-online.js', 'baner-discovery.js', 'game.js', 'lofi-audio.js'],
    bundle:true, format:'esm', target:'es2022', minify:true,
    define:{__PLACES_BROWSER_KEY__:JSON.stringify(process.env.PUBLIC_GOOGLE_MAPS_BROWSER_KEY?.trim()||'')},
    write:false, outdir:assets
  });
  const urls = {};
  async function asset(name, bytes) {
    const key = fingerprint(bytes);
    const path = 'assets/' + key + '/' + name;
    urls['./' + name] = './' + path;
    await mkdir(dirname(join(site, path)), {recursive:true});
    await writeFile(join(site, path), bytes);
  }
  const modules = [];
  for (const file of outputFiles) {
    const name = basename(file.path);
    await asset(name, file.contents);
    modules.push(urls['./' + name].slice(2));
  }
  const map = await read('baner.json');
  await asset('baner.json', map);
  await asset('baner-map.json', packMap(JSON.parse(map)));
  await asset('baner-terrain.json', packMap(JSON.parse(await read('baner-terrain.json'))));
  await asset('CDLA-Permissive-2.0.txt', await read('CDLA-Permissive-2.0.txt'));
  await asset('baner-discovery.css',await read('baner-discovery.css'));
  for (const file of (await readdir(join(dist, 'art'))).sort()) {
    await asset('art/' + file, await readFile(join(dist, 'art', file)));
  }

  // The release changes when the templates or build process change. Each
  // unchanged asset keeps its own URL and remains reusable across releases.
  const build = createHash('sha256').update(source.build).update(await readFile(new URL(import.meta.url)))
    .update(await readFile(csv)).update(modules.join('\n')).digest('hex').slice(0, 16);
  const boot = await read('boot.js');
  const analytics = `<script>
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  </script>
  <script defer src="/_vercel/insights/script.js"></script>`;
  const table = '<script type="application/json" id="asset-paths">' +
    JSON.stringify(urls).replaceAll('<', '\\u003c') + '</script>';
  const linkArt = text => text.replace(/\.\/art\/[\w.-]+/g, name => {
    assert.ok(urls[name], 'Unpublished artwork ' + name);
    return urls[name];
  });
  for (const [page, entry, style] of [['index.html','baner.js','baner.css'], ['classic.html','game.js','styles.css']]) {
    const hints = ['<link id="game-entry" rel="modulepreload" href="' + urls['./' + entry] + '">'];
    if (page === 'index.html') {
      for (const file of ['./baner-map.json', './baner-terrain.json']) {
        hints.push('<link rel="preload" as="fetch" crossorigin href="' + urls[file] + '">');
      }
    }
    const css = linkArt(await read(style));
    const html = linkArt(await read(page))
      .replace('<html lang="en">', '<html lang="en" data-build="' + build + '">')
      .replace('</head>', () => '  ' + analytics + '\n</head>')
      .replace('<link rel="stylesheet" href="./' + style + '">', () => hints.join('\n  ') + '\n  <style>' + css + '</style>')
      .replace('<script src="./boot.js"></script>', () => table + '\n  <script>' + boot + '</script>');
    if (!html.includes('<style>') || !html.includes('data-build=') || !html.includes(boot) || !html.includes(analytics)) throw Error('Unexpected template for ' + page);
    await writeFile(join(site, page), html);
  }
  for (const file of ['favicon.ico', 'baner-pune.jpg', 'classic-central-avenue.jpg']) {
    await copyFile(join(dist, file), join(site, file));
  }
  await copyFile(csv, join(site, 'baner-locations.csv'));
  await writeFile(join(site, 'release.json'), JSON.stringify({build, source:source.build, modules}) + '\n');
  // Prebuilt deployments share the Git integration's headers but skip its build step.
  const {headers} = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'));
  for(const folder of ['api','server','dist'])await mkdir(join(directory,folder),{recursive:true});
  for(const file of ['api/pune.js','server/pune-store.js','server/online-ticket.js','dist/baner-avatars.js','dist/baner-profiles.js','dist/baner-vehicles.js']){
    await copyFile(join(root,file),join(directory,file));
  }
  const {dependencies}=JSON.parse(await readFile(join(root,'package.json'),'utf8'));
  for(const name of Object.keys(dependencies))if(name.startsWith('@colyseus/'))delete dependencies[name];
  await writeFile(join(directory,'package.json'),JSON.stringify({private:true,type:'module',dependencies},null,2)+'\n');
  await writeFile(join(directory, 'vercel.json'), JSON.stringify({outputDirectory:'public', headers}, null, 2) + '\n');
  return {build, site};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const {build, site} = await production(resolve(process.argv[2] || 'build'));
  console.log('Little Borough ' + build + ' in ' + site);
}
