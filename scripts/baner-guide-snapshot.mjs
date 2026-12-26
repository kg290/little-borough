import {readFileSync} from 'node:fs';
import {prepareDiningBlock,makeStops,indexWorld,placesForMap} from '../dist/baner-world.js';
import {prepareShrines} from '../dist/baner-shrines.js';
import {prepareSites} from '../dist/baner-sites.js';
import {perimeter} from '../dist/baner-forecourt.js';
import {workBarriers,vendingBays} from '../dist/baner-neighborhood.js';
import {createPaths} from '../dist/baner-path.js';
import {assignShopfronts} from '../dist/baner-buildings.js';
import {prepareFrontages} from '../dist/baner-frontages.js';
import {prepareInfill} from '../dist/baner-neighbour-infill.js';
import {preparePlots} from '../dist/baner-neighbour-plots.js';
import {prepareWorks} from '../dist/baner-neighbour-works.js';
import {prepareVeerbhadra} from '../dist/baner-neighbour-veerbhadra.js';
import {createDirectory} from '../dist/baner-guide-places.js';

// Match the game’s footprint preparation order, including its walkable approaches.
export function guideSnapshot(){
  const map=JSON.parse(readFileSync(new URL('../dist/baner.json',import.meta.url)));
  prepareDiningBlock(map);prepareShrines(map);prepareSites(map);prepareInfill(map);prepareVeerbhadra(map);
  const equipment=prepareWorks(map);
  const places=placesForMap(map,makeStops(map)),grid=indexWorld(map);
  assignShopfronts(map,grid);prepareFrontages(map,grid,places);
  const barriers=[...perimeter,...workBarriers(map,perimeter).barriers,...vendingBays,...equipment];
  const walls=preparePlots(map,grid,places,barriers);
  const paths=createPaths({...map,barriers:barriers.concat(walls)});
  const guide=createDirectory({map,places,paths});
  return {map,places,grid,paths,guide};
}
