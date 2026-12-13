import {canStand} from './world.js';
import {effectLifetime} from './combat-art.js';

const maxHealth=3,reach=1.65;
const attacks={punch:{damage:1,delay:.34},knife:{damage:2,delay:.48}};

// Save consequences by stable resident ID. Animated poses never enter the save file.
export function createCombat(state){
  const wounds=new Map(),events=[];
  state.defeated=new Set();
  let readyAt=0;

  function health(person){
    return state.defeated.has(person.id)?0:maxHealth-(wounds.get(person.id)||0);
  }
  function target(scene,people){
    const a=state.player;
    let best=null,score=Infinity;
    for(const p of people){
      if(p.scene!==scene.id||p.lift||state.defeated.has(p.id))continue;
      const dx=p.x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy);
      if(d>reach)continue;
      const weight=d-(d?(dx*a.fx+dy*a.fy)/d*.32:0);
      if(weight>=score)continue;
      let clear=true;
      const steps=Math.ceil(d/.1);
      for(let i=1;i<steps;i++){
        if(!canStand(scene,a.x+dx*i/steps,a.y+dy*i/steps,.075)){clear=false;break;}
      }
      if(clear){best=p;score=weight;}
    }
    return best;
  }
  function attack(kind,scene,people){
    if(!Object.hasOwn(attacks,kind)||state.scene!==scene.id||state.paused||state.seat||
       state.riding||state.lift||state.t<readyAt)return null;
    const {damage,delay}=attacks[kind];
    const p=target(scene,people),a=state.player;
    readyAt=state.t+delay;
    let dead=false;
    if(p){
      const d=Math.hypot(p.x-a.x,p.y-a.y);
      if(d>.001){a.fx=(p.x-a.x)/d;a.fy=(p.y-a.y)/d;}
      const hp=health(p)-damage;
      dead=hp<=0;
      if(dead){wounds.delete(p.id);state.defeated.add(p.id);}
      else wounds.set(p.id,maxHealth-hp);
    }
    const hit={scene:scene.id,at:state.t,kind,x:a.x,y:a.y,fx:a.fx,fy:a.fy,target:p,dead};
    events.push(hit);
    return hit;
  }
  function reset(){
    state.defeated.clear();wounds.clear();events.length=0;readyAt=0;
  }
  function restore(data,known){
    reset();
    if(Array.isArray(data?.defeated))for(const id of data.defeated)if(known(id))state.defeated.add(id);
    if(Array.isArray(data?.wounds))for(const pair of data.wounds){
      if(!Array.isArray(pair))continue;
      const [id,n]=pair;
      if(known(id)&&!state.defeated.has(id)&&Number.isInteger(n)&&n>0&&n<maxHealth)wounds.set(id,n);
    }
  }
  return {target,health,attack,reset,restore,snapshot:()=>({defeated:[...state.defeated],wounds:[...wounds]}),
    get changed(){return wounds.size>0||state.defeated.size>0;},
    get events(){
      while(events.length&&state.t-events[0].at>=effectLifetime)events.shift();
      return events;
    }
  };
}
