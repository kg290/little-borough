import {createRadio} from './lofi-audio.js';
import {project} from './world.js';
import {drawTrain,preloadTrain} from './train-window.js';
import {drawWindowSeat,preloadWindowSeat} from './window-seats.js';

const el=id=>document.getElementById(id);
// Start and end points for slow camera movements in the simulated streets.
const takes=[
  [54,8.3,66,9.5,38], [36,6.8,46,8,48], [4,25,9,29,35],
  [-20,8,-11,14,34], [62,-11,54,-9,52], [44,33,34,37,26],
  [105,31,110,36,56], [10,8.1,0,10,42], [70.2,9,78,7.9,58],
  [1,-8,15,-9,48], [-39,7,-30,14,45], [-73,15,-65,21,42]
];

export function createListening(state,actions){
  const studio=el('studio'),dialog=el('observer');
  const select=el('record-select'),play=el('audio-play'),mixPanel=el('mix-panel');
  const music=el('music-level'),ambience=el('room-level');
  const deck=createRadio(),film=document.createElement('canvas');
  const filmCtx=film.getContext('2d');
  const last=document.createElement('canvas');
  let place=null,paused=false,elapsed=0,wakeTimer,lastFrame=-1,crossfade=0,previousShot=-1;

  function wake(){
    clearTimeout(wakeTimer);
    studio.classList.remove('idle');
    if(!place||!mixPanel.hidden)return;
    wakeTimer=setTimeout(()=>{
      if(!studio.matches(':focus-within')&&!studio.querySelector('button:hover, select:hover'))studio.classList.add('idle');
    },3900);
  }
  function updateButton(){
    play.dataset.paused=String(paused);
    play.setAttribute('aria-label',paused?'Play audio':'Pause audio');
  }
  function toggle(){
    if(paused)paused=!deck.resume();
    else {deck.pause();paused=true;}
    updateButton();wake();
  }
  function change(next){
    const initial=!place;
    if(initial){
      music.value=Math.round(state.musicLevel*100);ambience.value=Math.round(state.roomLevel*100);
      deck.mix(state.musicLevel,state.roomLevel);
      paused=!deck.start(next);
    }else deck.setPlace(next);
    select.value=next;place=next;
    studio.dataset.scene=place;
    elapsed=0;lastFrame=-1;previousShot=-1;crossfade=0;
    updateButton();wake();
  }
  function start(next){
    actions.begin();
    preloadWindowSeat('apartment');preloadWindowSeat('cafe');
    preloadTrain(innerWidth/innerHeight<1.15).catch(()=>{});
    dialog.classList.add('listening');studio.hidden=false;
    change(next);el('city').focus({preventScroll:true});
  }
  function stop(){
    clearTimeout(wakeTimer);
    deck.stop();place=null;studio.hidden=true;
    dialog.classList.remove('listening');mixPanel.hidden=true;
    el('mix').setAttribute('aria-expanded','false');actions.end();
  }
  function skip(by){
    change(select.options[(select.selectedIndex+by+select.length)%select.length].value);
  }
  function levels(){
    state.musicLevel=Number(music.value)/100;
    state.roomLevel=Number(ambience.value)/100;
    deck.mix(state.musicLevel,state.roomLevel);wake();
  }
  for(const input of [music,ambience]){
    input.oninput=levels;input.onchange=actions.save;
  }
  select.onchange=()=>{change(select.value);select.blur();};
  el('scene-next').onclick=()=>skip(1);
  el('radio-return').onclick=actions.close;
  el('radio-back').onclick=stop;
  play.onclick=toggle;
  el('mix').onclick=()=>{
    mixPanel.hidden=!mixPanel.hidden;el('mix').setAttribute('aria-expanded',String(!mixPanel.hidden));wake();
  };
  for(const type of ['pointermove','pointerdown','focusin','focusout'])studio.addEventListener(type,wake);
  studio.addEventListener('click',e=>{
    if(e.detail&&e.target.closest('button'))e.target.closest('button').blur();
    if(e.target===studio&&!mixPanel.hidden)el('mix').click();
    wake();
  });
  function key(e){
    wake();
    if(e.target.matches('select,input'))return;
    if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)toggle();}
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();skip(e.code==='ArrowRight'?1:-1);}
  }

  function draw(ctx,dt,tour){
    elapsed+=dt;
    if(elapsed-lastFrame<1/30)return;
    lastFrame=elapsed;
    const {width,height}=ctx.canvas;
    if(place==='city'){
      const index=state.reduced?0:Math.floor(elapsed/24)%takes.length;
      const [x,y,a,b,z]=takes[index],s=state.reduced?.5:(1-Math.cos(Math.PI*(elapsed%24)/24))/2;
      if(previousShot!==index){
        if(previousShot!==-1){
          last.width=width;last.height=height;
          last.getContext('2d').drawImage(ctx.canvas,0,0);crossfade=elapsed;
        }
        previousShot=index;
      }
      const position=project(x+(a-x)*s,y+(b-y)*s,z);
      tour(...position,Math.max(1.4,Math.min(width/545,height/240)));
      if(crossfade&&elapsed-crossfade<1.4){
        ctx.save();ctx.globalAlpha=1-(elapsed-crossfade)/1.4;
        ctx.drawImage(last,0,0,width,height);ctx.restore();
      }
      return;
    }
    const scale=Math.max(width/800,height/690,1);
    const w=Math.round(width/scale),h=Math.round(height/scale);
    if(film.width!==w||film.height!==h){film.width=w;film.height=h;filmCtx.imageSmoothingEnabled=false;}
    if(place==='train')drawTrain(filmCtx,elapsed,state.reduced);
    else drawWindowSeat(filmCtx,place,elapsed,state.reduced);
    ctx.drawImage(film,0,0,width,height);
  }
  return {start,stop,key,draw,get active(){return !!place;}};
}
