// Original, generative 16-bar sets. A short look-ahead queue keeps notes
// on the audio clock even when a street tile takes a frame to rebuild.
export const stations=[
  {title:'Monsoon FM',style:'Rainy-day keys',bpm:76,roots:[50,46,53,48],lead:[12,15,19,22,24,27],tone:'sine',swing:.12},
  {title:'Deccan Drive',style:'Night synth',bpm:112,roots:[45,41,48,43],lead:[12,15,17,19,22,24],tone:'triangle',swing:0},
  {title:'Hilltop Radio',style:'Sunrise bells',bpm:90,roots:[48,53,45,43],lead:[16,19,21,24,26,28],tone:'sine',swing:.055}
];
export const playlists=[
  {title:'Long way home',list:[0,2,1]},
  {title:'Late ride',list:[1,0]},
  {title:'Sunday morning',list:[2,0]}
];
export function createPlayer(audio){
  let context,master,timer,active,queue=[],index=0,beat=0,next=0,volume=.42,changed=()=>{};
  function voice(t,type,midi,length,amp,drop=false){
    const osc=context.createOscillator(),env=context.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(440*2**((midi-69)/12),t);
    if(drop)osc.frequency.exponentialRampToValueAtTime(46,t+.07);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(amp,t+.012);
    env.gain.exponentialRampToValueAtTime(.0001,t+length);
    osc.connect(env);env.connect(master);osc.start(t);osc.stop(t+length+.01);
  }
  function schedule(){
    if(!queue.length||context.state!=='running')return;
    next=Math.max(next,context.currentTime);
    while(next<context.currentTime+.18){
      const id=queue[index],{bpm,roots,tone,lead,swing}=stations[id];
      const dt=30/bpm,t=next+(beat%2?swing*dt:0),bar=Math.floor(beat/8),root=roots[bar%4];
      if(beat%8===0){
        for(const semis of [0,7,14])voice(t,'sine',root+semis,dt*10,.061);
      }
      if(beat%4===0||beat%8===5)voice(t,'triangle',root-12,dt*2.9,.113);
      if(beat%4===0||id===1&&beat%2===0)voice(t,'sine',51,.23,.18,true);
      if(beat%4===2)voice(t,'triangle',id===2?77:68,.082,.036);
      if((beat*7+bar)%8<(id===1?6:4)){
        const note=root+lead[(beat*5+Math.floor(beat/3)+bar*2)%lead.length];
        voice(t,tone,note,dt*2.9,.091);
        voice(t+dt*1.5,'sine',note,dt*2.3,.034);
        if(id===2)voice(t,'sine',note+12,dt*1.6,.027);
      }
      next+=dt;
      if(++beat>=128){beat=0;index=(index+1)%queue.length;changed();}
    }
  }
  function stop(){
    clearInterval(timer);queue=[];active=null;
    if(master){
      const fading=master;
      fading.gain.setTargetAtTime(0,context.currentTime,.02);
      setTimeout(()=>fading.disconnect(),160);master=null;
    }
    changed();
  }
  async function play(item){
    stop();
    const mix=audio.mix;
    if(!mix)throw Error('Sound unavailable');
    context=mix.context;
    await context.resume();
    master=context.createGain();master.gain.value=volume;master.connect(mix.destination);
    active=item;queue=item.list||[stations.indexOf(item)];index=beat=0;next=context.currentTime+.04;
    schedule();timer=setInterval(schedule,75);changed();
  }
  return {play,stop,get active(){return active;},get station(){return stations[queue[index]];},
    watch(fn){changed=fn;},next(){if(queue.length){beat=127;next=context.currentTime;schedule();}},
    pause(hidden){if(context&&queue.length)(hidden?context.suspend():context.resume()).catch(()=>{});},
    get volume(){return volume;},set volume(v){volume=v;if(master)master.gain.setTargetAtTime(v,context.currentTime,.035);}};
}
