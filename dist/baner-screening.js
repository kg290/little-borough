import {sliderFor} from './baner-activities.js';
import {terraceView,roofWeather} from './baner-terrace.js';

export function filmRange(duration,start,end){
  const length=Math.min(.2,duration);
  const from=Math.max(0,Math.min(duration-length,Number.isFinite(start)?start:0));
  const to=Math.min(duration,Math.max(from+length,Number.isFinite(end)?end:duration));
  return [from,to];
}

const tracks=['Original sound','Evening keys','Silent'];
const seconds=n=>n.toFixed(1)+' s';

// Playback and the studio monitor use the same in/out points. The optional
// piano part is synthesized locally and follows the video position.
function player(ctx,video,cut,error){
  const url=URL.createObjectURL(cut.blob);
  let beat=-1,frame,closed=false,playing=false;
  video.playsInline=true;video.preload='auto';
  function tick(){
    if(closed||!playing)return;
    video.muted=!ctx.state.sound||cut.track!==0;
    if((video.ended||video.currentTime>=cut.to)&&!video.seeking){
      video.currentTime=cut.from;
      if(video.paused)video.play().catch(failed);
    }
    const n=Math.floor(Math.max(0,video.currentTime-cut.from)*2.75);
    const mix=ctx.audio.mix;
    if(!video.paused&&!video.seeking&&cut.track===1&&ctx.state.sound&&mix&&n!==beat){
      const {context:a,destination}=mix;
      const note=[220,330,392,494,196,294,392,440,175,262,330,392,196,294,370,440][n%16];
      for(const [pitch,level] of [[note,.039],[note*2,.009]]){
        const node=a.createOscillator(),gain=a.createGain(),t=a.currentTime;
        node.frequency.value=pitch;node.connect(gain);gain.connect(destination);
        gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.015);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.46);
        node.start(t);node.stop(t+.5);
      }
    }
    beat=n;
    frame=requestAnimationFrame(tick);
  }
  function failed(e){
    if(!closed&&playing&&e.name!=='AbortError'){pause();error();}
  }
  function pause(){playing=false;video.pause();cancelAnimationFrame(frame);}
  function start(){
    if(closed)return;
    pause();playing=true;beat=-1;
    video.muted=!ctx.state.sound||cut.track!==0;
    if(video.readyState)video.currentTime=cut.from;
    video.play().catch(failed);tick();
  }
  function dispose(){
    closed=true;pause();video.onloadedmetadata=video.onerror=video.ondurationchange=video.onseeked=null;
    video.removeAttribute('src');video.load();URL.revokeObjectURL(url);
  }
  video.onerror=()=>{if(!closed)error();};
  video.src=url;
  return {start,pause,dispose,video,get playing(){return playing;}};
}

function editor(ctx,source){
  const {sheet,body,el,button,photos,save,state,audio,onClose,close,message}=ctx;
  sheet('B-102 · Edit a clip','workshop editor');
  const video=el('video','',body,'viewfinder');
  video.setAttribute('aria-label','Trim preview');
  const status=el('small','Reading the local clip…',body,'work-feedback');
  const cut={...source,track:source.track??0};
  let ready=false,live=true;
  function failed(){status.textContent='This video cannot play here. Try a short WebM or MP4 file.';}
  const preview=player(ctx,video,cut,failed);
  onClose(()=>{live=false;preview.dispose();});
  const slider=sliderFor(ctx);
  function init(duration){
    if(ready||!live||!video.readyState)return;
    if(!video.videoWidth)return failed();
    if(!(duration>0&&Number.isFinite(duration)))return;
    ready=true;cut.duration=duration;
    [cut.from,cut.to]=filmRange(duration,cut.from,cut.to);
    const from=slider('In',0,duration,0,.05,seconds,n=>trim(n,cut.to,false));
    const to=slider('Out',0,duration,duration,.05,seconds,n=>trim(cut.from,n,true));
    function trim(a,b,tail){
      preview.pause();
      [cut.from,cut.to]=filmRange(duration,a,b);
      from.value=cut.from;to.value=cut.to;
      from.nextElementSibling.textContent=seconds(cut.from);to.nextElementSibling.textContent=seconds(cut.to);
      video.currentTime=tail?Math.max(cut.from,cut.to-.06):cut.from;
      status.textContent='Selection · '+seconds(cut.to-cut.from)+' of '+seconds(duration);
    }
    trim(cut.from,cut.to,false);
    const track=el('select','');track.setAttribute('aria-label','Soundtrack');
    for(const [i,title] of tracks.entries())el('option',title,track).value=i;
    track.value=cut.track;track.onchange=()=>{cut.track=+track.value;};
    const row=el('div','',body,'work-tools');
    button('Preview',()=>preview.start(),row);
    button('Pause',preview.pause,row);
    if(!state.sound)button('Enable sound',e=>{
      state.sound=audio.enable(true);save();if(state.sound)e.currentTarget.remove();
    },row);
    const commit=button('Save edit',async()=>{
      preview.pause();commit.disabled=true;
      const permanent=await photos.cut.save(cut);
      if(!live)return;
      close();message(permanent?'Edit saved · Screen it on Amar floor 6.':'Session only · Screen it on Amar floor 6.',3800);
    },body,'gold');
    el('small','Saved on this device for this profile. Replaces the previous edit. The original file stays unchanged.');
  }
  video.ondurationchange=()=>init(video.duration);
  video.onloadedmetadata=()=>{
    if(ready)return;
    // WebM often omits its duration. Seek the local file to its end before
    // using the recorder timer, which includes startup and encoding delays.
    if(video.duration===Infinity){
      video.onseeked=()=>{
        video.onseeked=null;
        if(!ready)init(Number.isFinite(video.duration)?video.duration:source.duration);
        if(!ready)failed();
      };
      video.currentTime=1e7;
    }else init(video.duration);
  };
  if(video.readyState)video.onloadedmetadata();
}

export function screeningRoom(ctx,map,stop,set){
  let active,fallback;
  const {photos,studio,sheet,close,el,body,option,save,message}=ctx;
  const studioRoom=stop.id==='bizbay';
  const display=studioRoom?'films':'slides';
  function stopFilm(){active?.dispose();active=null;fallback=null;}
  function slideshow(){
    stopFilm();
    fallback=terraceView(map,stop);
    set(display,true);save();
  }
  function screen(cut){
    stopFilm();set(display,true);save();
    const video=document.createElement('video');
    active=player(ctx,video,cut,()=>{
      slideshow();message('Clip unavailable · Showing Baner views.');
    });
    video.onloadedmetadata=()=>{if(active?.video===video)video.currentTime=cut.from;};
    active.start();
  }
  function drawMedia(g,x,y,w,h){
    if(fallback){
      const c=preview??=document.createElement('canvas');
      if(c.width!==192){c.width=192;c.height=108;}
      const s=ctx.state,t=s.reduced?0:s.t;
      const panel=c.getContext('2d');
      fallback(panel,{...s,photo:true},Math.floor(t/5)%8,true);
      roofWeather(panel,s);
      g.drawImage(c,x,y,w,h);
    }else if(active?.video.readyState>=2)g.drawImage(active.video,x,y,w,h);
  }
  let preview;
  async function open(edit=false){
    sheet(edit?'B-102 · Film studio':studioRoom?'Studio monitor':'Conference projector');
    const status=el('p','Opening saved edit…');
    const cut=await photos.cut.read();
    if(!ctx.dialog.open||!status.isConnected)return;
    const valid=cut?.blob?.size&&Number.isFinite(cut.duration)&&cut.to>cut.from;
    status.textContent=valid?'Saved edit · '+seconds(cut.to-cut.from)+' · '+tracks[cut.track]:
      'No saved edit. Use Phone → Film outside, then visit the studio on floor 1 of Baner Biz Bay.';
    if(edit){
      const last=studio.lastClip();
      if(last)option('Edit last recording','From the Film camera',()=>editor(ctx,last));
      if(valid)option('Adjust saved edit','Change timing or soundtrack',()=>editor(ctx,cut));
      const input=el('input','',body);
      input.type='file';input.accept='video/*';input.hidden=true;input.setAttribute('aria-label','Local video');
      option('Open local video','Choose a short playable clip · Up to 55 MB',()=>input.click());
      input.onchange=()=>{
        const file=input.files[0];
        if(!file)return;
        if(!file.size||file.size>55*1024*1024){status.textContent='Select a clip under 55 MB.';return;}
        editor(ctx,{blob:file,name:file.name});
      };
    }
    if(valid)option('Play saved edit',studioRoom?'Preview on the studio monitor':'Screen on stage in Hall A',()=>{
      close();screen(cut);message('Playing · '+tracks[cut.track]);
    });
    option('Show Baner views','Use the live skyline on this screen',()=>{close();slideshow();});
    if(active||fallback)option('Stop playback','Return to the presentation',()=>{stopFilm();close();});
    if(!studioRoom)option('House lights',ctx.switches['6/house-lights']===false?'Turn the lights up':'Dim the hall',()=>{
      set('house-lights',ctx.switches['6/house-lights']===false);save();close();
    });
    if(valid&&edit){
      const remove=option('Delete saved edit','Remove this edit on this device',()=>{
        remove.querySelector('strong').textContent='Confirm deletion';
        remove.onclick=async()=>{
          remove.disabled=true;
          if(await photos.cut.remove()){stopFilm();if(remove.isConnected)open(true);}
          else {status.textContent='Could not remove this edit.';remove.disabled=false;}
        };
      });
    }
  }
  return {open,stop:stopFilm,drawMedia};
}
