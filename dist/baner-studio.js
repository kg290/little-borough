import {clamp,unproject} from './baner-world.js';
import {drawSelfie} from './baner-portrait.js';
import {createGallery,download} from './baner-gallery.js';

const filters=[['Original','none'],['Amber','sepia(.36) saturate(1.35)'],['Dusk','hue-rotate(322deg) saturate(1.15)'],['Ink','grayscale(1) contrast(1.16)']];
const ease=t=>t*t*(3-2*t);
export function shotAt(shots,elapsed,seconds=4){
  if(!shots.length)return null;
  const cursor=clamp(elapsed/seconds,0,shots.length-1),i=Math.floor(cursor);
  const a=shots[i],b=shots[i+1]||a,u=ease(cursor-i);
  const mix=k=>a[k]+(b[k]-a[k])*u;
  return {x:mix('x'),y:mix('y'),zoom:mix('zoom'),done:cursor>=shots.length-1};
}
export function clipType(sound=false){
  if(typeof MediaRecorder==='undefined'||!MediaRecorder.isTypeSupported)return null;
  const codec=sound?',opus':'';
  return ['video/webm;codecs=vp9'+codec,'video/webm;codecs=vp8'+codec,'video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
}

export function createStudio(game){
  const {canvas,s,keys,paths,button,el,body,sheet,close,release,cameraView,audio,message,location,clock}=game;
  const get=id=>document.getElementById(id);
  const camera=get('camera'),controls=get('studio'),self=get('selfie'),fx=get('filter');
  const gallery=createGallery(game),shots=[];
  const layer=document.createElement('canvas');
  let selfie=false,filter=0,film=null,recording=null,clip=null,drag=null;
  let needsFrame=false,queuedShot=null;
  function overlay(active){
    s.photo=active;get('hud').hidden=active;get('toast').hidden=true;
    controls.hidden=!film;camera.hidden=!active||!!film;
    release();canvas.focus({preventScroll:true});
  }
  function photo(value){
    if(film)exit();
    overlay(value);
    if(!value){selfie=false;filter=0;sync();}
    needsFrame=value;queuedShot=null;
  }
  function sync(){
    needsFrame=true;
    s.selfie=selfie;
    self.setAttribute('aria-pressed',String(selfie));fx.textContent=filters[filter][0];
  }
  self.onclick=()=>{selfie=!selfie;sync();};
  fx.onclick=()=>{filter=(filter+1)%filters.length;sync();};
  get('capture').textContent='Shoot';
  get('capture').title='Save to Gallery';get('capture').onclick=()=>snap(false);
  async function snap(exportPng=false,group=false){
    // A shutter press can arrive before the first frame of a new filter
    // or selfie. Preserve immediate writes for an already composed view.
    if(!group&&needsFrame){queuedShot={exportPng};return;}
    const out=document.createElement('canvas');
    const factor=exportPng?Math.max(1,Math.min(3,Math.floor(2304/Math.max(canvas.width,canvas.height)))):1;
    out.width=canvas.width*factor;out.height=canvas.height*factor;
    const c=out.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(canvas,0,0,out.width,out.height);
    const place=location();
    const caption=(group?'Together · ':selfie?'Selfie · ':'')+place+' · '+clock(s.time);
    audio.play('shutter');
    const writing=gallery.capture(out,caption);
    if(!group)photo(false);
    message('Saving photograph…');
    const result=await writing;
    if(!result){message('Could not capture that frame.');return;}
    const {blob,permanent}=result;
    if(exportPng)download(blob,'Pune - '+place+'.png');
    message(permanent?(group?'Group photo':'Photo')+' saved · Phone → Gallery':'Gallery is available for this session only.');
  }
  function compose(){
    if(!s.photo&&!recording)return;
    const {width:w,height:h}=canvas;
    const c=canvas.getContext('2d');
    if(selfie&&!film)drawSelfie(c,s,w,h);
    if(filter&&!film){
      if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
      layer.getContext('2d').drawImage(canvas,0,0);
      c.save();c.filter=filters[filter][1];c.drawImage(layer,0,0);c.restore();
    }
    needsFrame=false;
    if(queuedShot)snap(queuedShot.exportPng);
    if(recording){
      const {output,ctx,start}=recording;
      ctx.drawImage(canvas,0,0,output.width,output.height);
      const seconds=Math.floor((performance.now()-start)/1000);
      if(film)film.record.textContent='■ Stop '+seconds+'s';
      if(seconds>=90)stopRecording();
    }
  }
  function openFilm(back){
    sheet('Film studio','handset app');
    button('‹ Apps',back);
    el('h3','Pune on film');
    if(clip)button('Download last clip',()=>download(clip.blob,clip.name),body,'gold');
    if(game.getRoom()||s.metro||s.passenger||s.bus||game.racing()){
      el('p','Head outside and finish your trip to set up a city shot.');return;
    }
    el('p','Pan with WASD or drag the city. Zoom and add two camera positions to play a shot. Switch to tracking to walk or drive.');
    button('Fly a drone',()=>enter(false),body,'gold');
    button('Track my character',()=>enter(true));
    if(shots.length>=2)button('Play '+shots.length+' keyframes',()=>{enter(false);play();});
    const soundtrack=s.sound?'Game sounds and playing radio are included where supported.':'Sound is off. Your clip will be silent.';
    el('small',clipType()&&canvas.captureStream?'Record up to 90 seconds. '+soundtrack+' Stop to download.':'This browser supports live shots. Clip export needs canvas recording support.');
  }
  function enter(follow){
    close();
    film={follow,rate:1,elapsed:null,paused:false,sunset:false,before:{zoom:s.zoom,time:s.time,
      rain:s.rain,wet:s.wet,night:s.night,view:s.dashboard?'dashboard':s.overview?'overview':'street'}};
    cameraView('overview');s.lens={x:s.player.x,y:s.player.y};
    controls.replaceChildren();
    film.status=el('div','',controls,'shot-status');film.status.setAttribute('role','status');
    const bar=el('div','',controls,'shot-tools');
    const tool=(name,fn)=>button(name,()=>{fn();canvas.focus({preventScroll:true});},bar);
    tool('Exit',exit);
    film.mode=tool('',()=>{film.follow=!film.follow;film.elapsed=null;release();labels();});
    tool('−',()=>zoom(1/1.15));tool('+',()=>zoom(1.15));
    film.add=tool('+ Frame',addFrame);
    film.undo=tool('Undo',()=>{film.elapsed=null;shots.pop();labels();});
    film.play=tool('Play',play);
    film.speed=tool('¼ Slow',()=>{film.rate=film.rate===1?.25:1;labels();});
    film.sun=tool('Sunset',()=>{film.sunset=!film.sunset;if(film.sunset)s.time=17.15;labels();});
    film.record=tool('● Record',()=>recording?stopRecording():record());
    film.record.disabled=!clipType()||!canvas.captureStream;
    film.record.className='rec';
    overlay(true);labels();
  }
  function labels(){
    if(!film)return;
    film.mode.textContent=film.follow?'Fly drone':'Track me';
    film.undo.disabled=!shots.length;film.play.disabled=shots.length<2;
    film.play.textContent=film.elapsed===null?'Play':film.paused?'Resume':'Pause';
    film.add.disabled=shots.length>=24;film.add.textContent='+ Frame '+shots.length;
    film.speed.setAttribute('aria-pressed',String(film.rate<1));
    film.sun.setAttribute('aria-pressed',String(film.sunset));
    film.status.textContent=film.elapsed!==null?(film.paused?'Paused':'Camera path')+' · '+(shots.length-1)*4+'s':film.follow?'Tracking · Move as usual':'Drone · Drag or use WASD';
  }
  function manual(){
    if(film.elapsed===null)return;
    film.elapsed=null;labels();
  }
  function zoom(factor){
    if(!film)return;
    manual();s.zoom=clamp(s.zoom*factor,.65,1.6);
  }
  function addFrame(){
    if(shots.length<24)shots.push({...s.lens,zoom:s.zoom});
    labels();
  }
  function play(){
    if(shots.length<2)return;
    film.follow=false;release();
    if(film.elapsed===null){film.elapsed=0;film.paused=false;}
    else film.paused=!film.paused;
    labels();
  }
  function exit(){
    if(!film)return;
    stopRecording();
    const {view,...before}=film.before;
    Object.assign(s,before);s.lens=null;
    film=null;drag=null;cameraView(view);overlay(false);controls.replaceChildren();
  }
  function track(dt){
    if(!film)return;
    if(film.sunset&&s.time>=19.7){film.sunset=false;labels();}
    if(film.elapsed!==null){
      if(film.paused)return;
      const frame=shotAt(shots,film.elapsed+=dt);
      s.lens.x=frame.x;s.lens.y=frame.y;s.zoom=frame.zoom;
      if(frame.done){film.elapsed=null;labels();}
    }else if(film.follow){
      const a=s.reduced?1:1-Math.exp(-dt*3.4);
      const ahead=s.drive?Math.min(6,s.drive.speed*.3):0;
      for(const k of ['x','y'])s.lens[k]+=(s.player[k]+s.player['f'+k]*ahead-s.lens[k])*a;
    }else{
      const key=(letter,arrow)=>Number(keys.has(letter)||keys.has('arrow'+arrow));
      const speed=(keys.has('shift')?275:106)*dt/s.zoom;
      pan((key('d','right')-key('a','left'))*speed,(key('s','down')-key('w','up'))*speed);
    }
  }
  function pan(u,v){
    const [dx,dy]=unproject(u,v),{x,y}=s.lens;
    if(paths.region.contains(x+dx,y+dy)){s.lens.x+=dx;s.lens.y+=dy;}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!film)return;
    canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!film||!drag||!canvas.hasPointerCapture(e.pointerId))return;
    const {x,y}=drag;
    if(film.follow){
      keys.clear();
      if(Math.abs(e.clientX-x)>14)keys.add(e.clientX>x?'d':'a');
      if(Math.abs(e.clientY-y)>14)keys.add(e.clientY>y?'s':'w');
    }else{
      manual();
      pan((x-e.clientX)*canvas.width/canvas.clientWidth,(y-e.clientY)*canvas.height/canvas.clientHeight);
      drag={x:e.clientX,y:e.clientY};
    }
  });
  canvas.addEventListener('lostpointercapture',()=>{if(film){drag=null;keys.clear();}});
  function key(e,k){
    if(k==='escape'||k==='c'){e.preventDefault();photo(false);return;}
    if(e.target.tagName==='BUTTON'&&(k==='enter'||k===' '))return;
    if(film){
      if(['a','d','w','s','shift','arrowleft','arrowright','arrowup','arrowdown',' '].includes(k)){e.preventDefault();keys.add(k);}
      if(['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown'].includes(k))manual();
      if(e.repeat)return;
      if(k==='+'||k==='=')zoom(1.15);else if(k==='-')zoom(1/1.15);
      else if(k==='k')addFrame();else if(k==='enter')play();
      else if(k==='r'){if(recording)stopRecording();else record();}
    }else if(k==='enter')snap(true);
  }
  function record(){
    if(recording||!film)return;
    let stream,detach;
    try{
      const output=document.createElement('canvas');
      const factor=Math.min(2,1280/canvas.width,1080/canvas.height);
      output.width=2*Math.round(canvas.width*factor/2);output.height=2*Math.round(canvas.height*factor/2);
      const ctx=output.getContext('2d',{alpha:false});ctx.imageSmoothingEnabled=false;
      ctx.drawImage(canvas,0,0,output.width,output.height);
      stream=output.captureStream(24);
      const create=()=>new MediaRecorder(stream,{mimeType:clipType(!!detach),videoBitsPerSecond:4000000});
      let recorder;
      try{
        if(s.sound)detach=audio.recordInto(stream);
        recorder=create();
      }catch{
        detach?.();detach=null;
        for(const track of stream.getAudioTracks()){stream.removeTrack(track);track.stop();}
        recorder=create();
      }
      const mimeType=recorder.mimeType||clipType(!!detach),chunks=[];
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      const started=performance.now();
      recorder.onstop=()=>{
        detach?.();
        stream.getTracks().forEach(track=>track.stop());
        if(!chunks.length){
          if(film)film.status.textContent='No frames captured · Try a local video at Biz Bay B-102';
          else message('No frames captured · Import a video at Biz Bay B-102.');
          return;
        }
        clip={blob:new Blob(chunks,{type:mimeType}),duration:(performance.now()-started)/1000,
          name:'Pune - '+Date.now()+(mimeType.includes('mp4')?'.mp4':'.webm')};
        download(clip.blob,clip.name);
        if(film)film.status.textContent='Clip ready · Also available in Film';
      };
      recorder.onerror=()=>{stopRecording();message('Recording stopped by this browser.');};
      recorder.start(1000);
      recording={recorder,start:performance.now(),output,ctx};
      film.record.setAttribute('aria-pressed','true');
    }catch{
      detach?.();
      stream?.getTracks().forEach(track=>track.stop());
      film.status.textContent='Recording is unavailable in this browser.';
    }
  }
  function stopRecording(){
    if(!recording)return;
    if(recording.recorder.state!=='inactive')recording.recorder.stop();
    recording=null;
    if(film){film.record.textContent='● Record';film.record.setAttribute('aria-pressed','false');}
  }
  return {photo,snap,compose,track,key,zoom,openFilm,stopRecording,gallery:gallery.show,photos:gallery,
    lastClip:()=>clip,
    delta:dt=>dt*(film?.rate??1),clockDelta:dt=>film?.sunset?dt*.16:undefined,
    drone:()=>film&&!film.follow,savedWeather:()=>film?.before,
    savedView:()=>film?(film.before.view==='overview'?'overview':'street'):null};
}
