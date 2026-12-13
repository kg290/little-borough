// The same sections supply both cameras, the ground cache and pathfinding.
// Keep these bindings separate from the building directory. The latter is
// also used by the importer and by the map without creating a canvas.
import {kalamkarGround,kalamkarLife,kalamkarObstacles,kalamkarVerge,kalamkarWalls} from './baner-kalamkar-street.js';
import {phataGround,phataBlock,phataObstacles,phataVerge,phataWalls} from './baner-phata-street.js';
import {linkRoadGround,linkRoadBlock,linkRoadObstacles,linkRoadVerge,linkRoadWalls} from './baner-link-street.js';
import {jupiterGround,jupiterBlock,jupiterObstacles,jupiterVerge,jupiterWalls} from './baner-jupiter-street.js';
import {gaonGround,gaonBlock,gaonObstacles,gaonVerge,gaonWalls} from './baner-gaon-street.js';
import {northGround,northBlock,northObstacles,northVerge,northWalls} from './baner-north-street.js';
import {odhaGround,odhaBlock,odhaObstacles,odhaVerge,odhaWalls} from './baner-odha-street.js';
import {highwayGround,highwayStreet,highwayVerge,highwayWalls} from './baner-highway-street.js';
import {southwestGround,southwestStreet,southwestVerge,southwestWalls} from './baner-southwest-street.js';
import {pallodGround,pallodBlock,pallodObstacles,pallodVerge,pallodWalls} from './baner-pallod-street.js';

export const blockWalls=[...highwayWalls,...southwestWalls,...kalamkarWalls,...phataWalls,...linkRoadWalls,...jupiterWalls,...gaonWalls,...northWalls,...odhaWalls,...pallodWalls];
export const blockObstacles=[...kalamkarObstacles(),...phataObstacles(),...linkRoadObstacles(),...jupiterObstacles(),...gaonObstacles(),...northObstacles(),...odhaObstacles(),...pallodObstacles()];
export const blockVerge=(x,y)=>highwayVerge(x,y)||southwestVerge(x,y)||kalamkarVerge(x,y)||phataVerge(x,y)||linkRoadVerge(x,y)||jupiterVerge(x,y)||gaonVerge(x,y)||northVerge(x,y)||odhaVerge(x,y)||pallodVerge(x,y);
export function blockGround(view,path,slab){
  highwayGround(view,path,slab);
  southwestGround(view,path,slab);
  kalamkarGround(view,path,slab);
  phataGround(view,path,slab);
  linkRoadGround(view,path,slab);
  jupiterGround(view,path,slab);
  gaonGround(view,path,slab);
  northGround(view,path,slab);
  odhaGround(view,path,slab);
  pallodGround(view,path,slab);
}
export function blockLife(c,p,s,add,visible,panel,sprite){
  highwayStreet(c,p,s,add,visible,panel,sprite);
  southwestStreet(c,p,s,add,visible,panel,sprite);
  kalamkarLife(c,p,s,add,visible,panel,sprite);
  phataBlock(c,p,s,add,visible,panel,sprite);
  linkRoadBlock(c,p,s,add,visible,panel,sprite);
  jupiterBlock(c,p,s,add,visible,panel,sprite);
  gaonBlock(c,p,s,add,visible,panel,sprite);
  northBlock(c,p,s,add,visible,panel,sprite);
  odhaBlock(c,p,s,add,visible,panel,sprite);
  pallodBlock(c,p,s,add,visible,panel,sprite);
}
