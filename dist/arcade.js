import {courses,courseOfDay,stars,outfits,unlocked,startRun,advanceRun,finishRun,claim} from './play.js';
import {icon,paintTitle} from './play-art.js';
import {drawPerson} from './actors.js';
import {photoBooth} from './photo.js';

const el=id=>document.getElementById(id);
const seconds=t=>Math.max(0,t).toFixed(2)+'s';
function node(tag,parent,text,cls){
  const n=document.createElement(tag);parent.append(n);
  if(text)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function button(parent,label,click,cls='arcade'){
  const b=node('button',parent,label,cls);b.onclick=click;return b;
}
function medal(course,time){
  return time<=course.gold?'Gold':time<=course.gold*1.35?'Silver':'Bronze';
}

export function createArcade(state,actions){
  const title=el('title-screen'),panel=el('arcade'),body=el('arcade-body'),stage=el('stage');
  const {save,refresh,pause,reset,sound,ui}=actions;
  let returnTo=null,fromTitle=false,alertTimer,photo=false;
  const focus=()=>el('world').focus({preventScroll:true});
  paintTitle(el('logo'));
  for(const b of document.querySelectorAll('[data-art]'))b.insertAdjacentHTML('afterbegin',icon(b.dataset.art));
  function tip(message,ms=2600){
    clearTimeout(alertTimer);
    el('tip').textContent=message;el('tip').hidden=false;
    alertTimer=setTimeout(()=>el('tip').hidden=true,ms);
  }
  function update(place){
    const bag=state.play;
    el('district').textContent=place.split(' · ')[0];
    el('balance').textContent=bag.found.length+' / '+stars.length;
    el('locker').setAttribute('aria-label','Stars and outfits, '+bag.found.length+' of '+stars.length+' stars');
    const sky=state.time<6||state.time>=18.5?'moon':'sun';
    if(el('clock').dataset.sky!==sky){
      el('clock').dataset.sky=sky;
      el('clock').querySelector('svg').outerHTML=icon(sky);
    }
    el('dash').hidden=state.riding||state.seat||state.metro.riding||state.lift||state.scene==='coast'||state.paused;
    el('dash').disabled=state.t<state.chargeAt||state.run?.time<0;
    el('dash').style.setProperty('--power',Math.min(100,Math.max(0,(1-(state.chargeAt-state.t)/1.6)*100))+'%');
  }
  function enableSound(){
    state.sound=sound.enable(state.sound);
    el('title-sound').textContent=state.sound?'Sound on':'Sound off';
    el('title-sound').setAttribute('aria-pressed',String(state.sound));
  }
  function enter(){
    fromTitle=false;title.close();enableSound();pause(false);focus();
  }
  function welcome(resuming){
    el('play').querySelector('span').textContent=resuming?'Continue':'Play';
    el('title-sound').textContent=state.sound?'Sound on':'Sound off';
    el('title-sound').setAttribute('aria-pressed',String(state.sound));
    for(const b of title.querySelectorAll('button'))b.disabled=false;
    el('play').focus({preventScroll:true});
    el('play').onclick=()=>{
      enter();sound.play('go');
      if(!resuming)tip(matchMedia('(pointer:coarse)').matches?'Tap a star or drag the pad to move':'WASD to move  ·  Space to dash  ·  E to use',5200);
    };
    el('title-sound').onclick=()=>{state.sound=!state.sound;enableSound();sound.play('bell');};
    el('quick-run').onclick=()=>{fromTitle=true;enableSound();chooseRun();};
    el('chill').onclick=()=>{enter();actions.listen();};
  }
  title.oncancel=e=>e.preventDefault();
  function show(name,kind){
    el('tip').hidden=true;el('arcade-name').textContent=name;
    panel.dataset.kind=kind;body.replaceChildren();body.scrollTop=0;
    if(!panel.open){if(!fromTitle)pause(true);panel.showModal();}
  }
  function close(){
    panel.close();photo=false;
    if(fromTitle){fromTitle=false;el('quick-run').focus();return;}
    if(state.run?.done)leaveRun();
    pause(false);focus();
  }
  panel.oncancel=e=>{e.preventDefault();close();};
  el('arcade-close').onclick=close;
  function wardrobe(){
    show('Stars & outfits','locker');
    const bag=state.play;
    const suits=node('div',body,'','suits');
    for(const [id,label,rule] of outfits){
      const has=unlocked(bag,id),active=id===bag.outfit;
      const b=button(suits,'',()=>{
        state.outfit=bag.outfit=id;save();sound.play('object');wardrobe();
        body.querySelector('[aria-pressed="true"]').focus();
      },'outfit');
      b.disabled=!has;b.setAttribute('aria-pressed',String(active));
      const image=node('canvas',b);image.width=40;image.height=48;
      drawPerson(image.getContext('2d'),[20,44],{fx:1,fy:1,outfit:id,reduced:true});
      node('strong',b,label);node('small',b,active?'Wearing':has?'Wear':rule);
    }
    node('h2',body,'Star hunt  ·  '+bag.found.length+' / '+stars.length);
    node('p',body,bag.found.length===stars.length?'Every star found. The borough is yours!':'Walk over the gold stars. These clues mark every hiding spot.');
    const list=node('ul',body,'','clues');
    for(const s of stars){
      const li=node('li',list,s.id);
      li.insertAdjacentHTML('afterbegin',icon('star'));
      if(bag.found.includes(s.id)){li.className='found';li.setAttribute('aria-label',s.id+' collected');}
    }
  }
  function chooseRun(){
    show('Street runs','courses');
    node('p',body,'Tap each ring or steer through it. Dash for a faster time. Race your best run’s ghost on a replay.');
    const daily=courseOfDay(),bag=state.play;
    if(bag.day!==daily.day){bag.day=daily.day;delete bag.best.daily;delete bag.traces.daily;}
    for(const course of [...courses,daily]){
      const b=button(body,'',()=>launch(course),'course');
      const best=bag.best[course.id];
      const left=node('span',b);
      node('strong',left,course.name);node('small',left,(course.track?course.track+' · ':'')+(course.points.length-1)+' rings · Gold in '+course.gold+'s');
      const right=node('span',b,'','record');
      node('span',right,best?seconds(best):'Start');
      if(best)node('small',right,medal(course,best)+' · Best');
      b.insertAdjacentHTML('beforeend',icon('play'));
    }
    body.querySelector('button').focus();
  }
  function launch(course){
    panel.close();
    if(fromTitle)enter();
    if(!returnTo){
      const {scene,player,seat,riding,step,zoom,metro}=state;
      returnTo={scene,player,seat,riding,step,zoom,metro};
    }
    const [x,y]=course.points[0];
    state.run=startRun(course);state.burst=null;
    Object.assign(state,{scene:'court',player:{x,y,fx:1,fy:0},seat:null,riding:false,metro:{riding:false},zoom:1,step:0,chargeAt:0,dashUntil:0});
    stage.classList.add('racing');el('race-hud').hidden=false;
    el('split').textContent='0 / '+(course.points.length-1);el('timer').textContent=seconds(0);
    el('track-name').textContent=course.name;el('countdown').textContent='3';el('countdown').hidden=false;
    ui.announce('');reset();pause(false);focus();sound.play('countdown');
  }
  function leaveRun(){
    Object.assign(state,returnTo);returnTo=null;state.run=null;state.burst=null;
    state.chargeAt=state.dashUntil=0;
    el('race-hud').hidden=el('countdown').hidden=true;stage.classList.remove('racing');
    reset();refresh();
  }
  function runMenu(){
    const run=state.run;
    show(run.done?'Finish!':'Run paused','results');
    if(run.done){
      node('strong',body,seconds(run.time),'result-time');
      node('h2',body,medal(run.course,run.time)+' · '+(run.record?'Personal best!':'Best '+seconds(state.play.best[run.course.id])));
      if(run.reward)node('p',body,'Sunbeam outfit unlocked!');
    }else button(body,'Resume',close,'arcade primary');
    button(body,run.done?'Run again':'Restart',()=>launch(run.course),'arcade'+(run.done?' primary':''));
    button(body,'Pick a course',chooseRun);
    button(body,'Back to free roam',()=>{leaveRun();close();});
    body.querySelector('button').focus();
  }
  function step(dt){
    const run=state.run,bag=state.play;
    if(run){
      const old=Math.ceil(-run.time),index=run.next;
      advanceRun(run,state.player,dt);
      if(old>0&&old!==Math.ceil(-run.time))sound.play(run.time>=0?'go':'countdown');
      el('countdown').hidden=run.time>.5;
      el('countdown').textContent=run.time<0?Math.ceil(-run.time):'Go!';
      el('split').textContent=(run.next-1)+' / '+(run.course.points.length-1);
      el('timer').textContent=seconds(run.time);
      if(index!==run.next){
        state.burst={...state.player,at:state.t};
        if(!run.done)sound.play('pickup');
        else{
          run.reward=!bag.finished;run.record=finishRun(bag,run);
          sound.play('finish');runMenu();
        }
      }
    }else if(!state.metro.riding&&!state.lift){
      for(const star of stars){
        if(star.scene!==state.scene||Math.hypot(star.x-state.player.x,star.y-state.player.y)>.85||!claim(bag,star))continue;
        state.burst={...star,at:state.t};
        const n=bag.found.length;
        const msg=n===3?'Lagoon outfit unlocked!':n===15?'Twilight outfit unlocked!':n===stars.length?'All 30 stars found!':star.id+'  ·  '+n+' / '+stars.length;
        if(n===3||n===15||n===stars.length)ui.announce(msg);
        else tip(msg);
        sound.play([3,15,stars.length].includes(n)?'level':'pickup');save();refresh();
      }
    }
  }
  function dash(){
    if(!actions.canPlay()||el('dash').hidden||el('dash').disabled||state.t<state.chargeAt)return;
    state.dashUntil=state.t+.29;state.chargeAt=state.t+1.6;
    state.dashForward=!actions.routing();
    sound.play('dash');focus();
  }
  function camera(){
    photo=true;show('Photo mode','photo');
  }
  function capture(){
    photo=false;
    photoBooth(body,el('world'),el('district').textContent,el('clock-label').textContent,sound);
  }
  function open(fn){
    if(actions.canPlay()&&!state.run)fn();
  }
  el('runs').onclick=()=>open(chooseRun);
  el('wardrobe').onclick=el('locker').onclick=()=>open(wardrobe);
  el('location').onclick=()=>open(ui.openMap);
  el('photo').onclick=()=>open(camera);
  el('dash').onclick=dash;
  el('quit-run').onclick=runMenu;
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!actions.canPlay())return;
    if(state.run&&['Escape','KeyP'].includes(e.code)){e.preventDefault();runMenu();return;}
    if(e.code==='Space'&&!state.riding&&!e.target.closest('button')){e.preventDefault();dash();return;}
    const fn={KeyB:wardrobe,KeyC:camera,KeyR:chooseRun}[e.code];
    if(fn&&!state.run){e.preventDefault();fn();}
  },true);
  return {step,welcome,update,capture,get returnTo(){return returnTo;},get photo(){return photo;}};
}
