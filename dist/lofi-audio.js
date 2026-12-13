import {assetURL} from './asset-url.js';

// "Window Seat" — a 16-bar electric piano arrangement. The seven-bar brush
// pattern runs independently, so its fills turn up under different chords.
const sampleRate=18000;
const beat=60/78;
const places=['apartment','cafe','train','city'];
const chords=[
  [36,52,55,59,62],[40,50,55,59,64],[33,52,55,59,60],[31,52,57,59,60],
  [41,52,55,57,60],[38,53,57,60,64],[31,53,55,60,64],[31,53,57,59,64],
  [36,52,55,59,64],[35,53,57,62,65],[40,50,56,60,65],[33,52,55,59,60],
  [38,52,54,57,60],[38,53,57,60,64],[31,53,57,60,62],[31,53,57,59,62]
];
const tune=[
  [2.58,67],[3.04,71],[3.63,74],[5.5,71],[6.12,67],[9.58,69],[10.1,72],
  [11.58,76],[12.59,74],[14,72],[16.63,69],[17.6,67],[18.1,64],[22.58,65],
  [23.07,69],[24.6,72],[25.09,74],[28.58,71],[30.59,69],[31.09,67],
  [34.6,76],[35.11,74],[35.63,71],[37.09,69],[38.6,65],[41.62,68],
  [42.13,71],[43.69,74],[44.59,72],[46.09,69],[49.05,66],[50.1,64],
  [51.59,62],[54.08,65],[55.61,69],[57.02,72],[59.68,69],[62.05,67]
];
const tau=Math.PI*2;
const pitch=note=>440*2**((note-69)/12);
const sine=cycles=>Math.sin(tau*cycles);
function noiseGenerator(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/2147483648-1;
  };
}

// Mix directly into a circular stereo tape. Tails crossing the end of a loop
// carry into its beginning, including the delayed notes and cymbal releases.
function tape(duration,seed){
  const size=Math.round(duration*sampleRate);
  const left=new Float32Array(size),right=new Float32Array(size);
  const noise=noiseGenerator(seed);
  function add(at,length,pan,volume,wave){
    const samples=Math.round(length*sampleRate),offset=Math.round(at*sampleRate);
    const l=volume*(1-pan*.52),r=volume*(1+pan*.52);
    for(let i=0;i<samples;i++){
      const envelope=Math.min(1,i/35,(samples-i)/145);
      const value=wave(i/sampleRate,i)*envelope;
      const index=(offset+i)%size;
      left[index]+=value*l;right[index]+=value*r;
    }
  }
  function bell(at,frequency,volume,pan,length){
    add(at,length,pan,volume,t=>
      Math.exp(-5*t/length)*(sine(frequency*t)+.34*sine(frequency*2.72*t)+.14*sine(frequency*4.13*t)));
  }
  function hiss(at,length,volume,pan){
    let previous=0;
    add(at,length,pan,volume,t=>{
      const sample=noise(),high=sample-previous;previous=sample;
      return high*Math.sin(Math.PI*t/length);
    });
  }
  return {left,right,noise,add,bell,hiss};
}
function music(){
  const track=tape(64*beat,1903);
  const {noise,add,left,right}=track;
  function key(at,note,length,level,pan){
    const hz=pitch(note)*(1+noise()*.0009);
    add(at*beat,length,pan,level,t=>{
      const phase=hz*t;
      const tine=Math.exp(-7*t);
      return Math.min(t*62,1)*Math.exp(-2.2*t)*
        (sine(phase+.095*tine*sine(phase*2.005))+.30*sine(phase*1.003)+.19*sine(phase*2.002)+.13*tine*sine(phase*4.02));
    });
  }
  function bass(at,note,length,level){
    const hz=pitch(note);
    add(at*beat,length,0,level,t=>{
      const phase=t*hz;
      return Math.min(1,t*48)*Math.exp(-2.9*t)*(sine(phase)+.31*sine(2*phase)+.12*sine(3*phase));
    });
  }
  for(const [bar,[root,...notes]] of chords.entries()){
    const at=bar*4;
    for(const [j,note] of notes.entries()){
      key(at+j*.018,note,2.6,.040+noise()*.004,(j-1.5)*.24);
      if(bar%4!==3&&j>0)key(at+2.62+j*.016,note,1.35,.021,(1.5-j)*.27);
    }
    bass(at+.02,root,1.4,.115);
    bass(at+(bar%3===1?1.62:2.06),root+(bar%2?7:12),.93,.07);
    if(bar%2)bass(at+3.61,chords[(bar+1)%chords.length][0]-1,.28,.044);
  }
  for(const [at,note] of tune)key(at,note,1.71,.041,.20+noise()*.18);
  // Short tape return with a longer, quieter opposite-channel echo.
  const short=Math.round(beat*.58*sampleRate),long=Math.round(beat*.83*sampleRate);
  const dryLeft=left.slice(),dryRight=right.slice(),n=left.length;
  for(let i=0;i<n;i++){
    left[i]+=.19*dryRight[(i+n-short)%n]+.08*dryLeft[(i+n-long)%n];
    right[i]+=.13*dryLeft[(i+n-long)%n]+.09*dryRight[(i+n-short)%n];
  }
  return track;
}
function brushes(){
  const track=tape(28*beat,1071);
  const {noise,add,left,right}=track;
  for(let bar=0;bar<7;bar++){
    const at=bar*4;
    for(const hit of [0,bar%3===1?1.62:2.11,...(bar===5?[3.64]:[])]){
      add((at+hit)*beat,.42,0,.077,t=>Math.exp(-11*t)*sine(t*51+.98*(1-Math.exp(-48*t))));
    }
    for(const hit of [1.045,3.045]){
      add((at+hit)*beat,.29,.18,.047,t=>Math.exp(-20*t)*(noise()+.31*sine(t*181)));
    }
    for(let h=0;h<8;h++){
      if(h===7&&bar%3===0)continue;
      const start=(at+h/2+(h%2?.084:0)+noise()*.013)*beat;
      let last=0;
      add(start,h===6?.22:.12,-.33,.016+noise()*.005,t=>{
        const sample=noise(),high=sample-last;last=sample;
        return high*Math.exp(-(h===6?23:47)*t);
      });
    }
  }
  for(let i=0;i<left.length;i++){
    const dust=.0022*noise();
    left[i]+=dust;right[i]+=dust*.8;
  }
  for(let i=0;i<58;i++)track.hiss((noise()+1)*14*beat,.006,.013,noise());
  return track;
}

// Two filtered noise bands model distant traffic and air. The channels use
// different seeds so the window and the train carriage have audible width.
function surroundings(place){
  const train=place==='train',cafe=place==='cafe',apartment=place==='apartment';
  const duration=train?24.96:23.7;
  const track=tape(duration,6059+places.indexOf(place)*1307);
  const {noise,add,bell,hiss,left,right}=track;
  const rain=apartment?.061:cafe?.014:0;
  for(const channel of [left,right]){
    let air=0,street=0,glass=0;
    for(let i=0;i<channel.length;i++){
      const white=noise();
      air+=.33*(white-air);
      glass+=.072*(white-glass);
      street+=.023*(white-street);
      const breeze=.84+.12*sine(3*i/channel.length)+.05*sine(7*i/channel.length);
      channel[i]=(street*(train?.31:.18)+air*.012+(air-glass+.12*white)*rain)*breeze;
    }
  }
  if(apartment||cafe){
    for(let i=0;i<(apartment?525:105);i++){
      const hz=530+720*(noise()+1);
      add((noise()+1)*duration/2,.08,noise(),(.6+.37*noise())*rain,t=>
        Math.exp(-65*t)*(.58*sine(hz*t*(1+.8*t))+.65*noise()));
    }
  }
  if(cafe){
    // Small overlapping vowel fragments without words, like voices two tables away.
    for(let voice=0;voice<6;voice++){
      const hz=119+voice*22,pan=noise()*.8;
      for(let start=1+noise();start<duration;start+=2.6+noise()*1.6){
        const syllables=4+Math.floor((noise()+1)*3);
        for(let j=0;j<syllables;j++){
          const base=hz*(1+noise()*.12),glide=noise()*.43;
          add(start+j*.145,.13+noise()*.041,pan,.011,t=>{
            const phase=base*t*(1+glide*t);
            return Math.sin(t/.19*Math.PI)*(.25*sine(phase)+.65*sine(phase*2)+.34*sine(phase*3)+.17*sine(phase*6)+.16*noise());
          });
        }
      }
    }
    for(const at of [1.9,7.78,13.2,20.4]){
      bell(at,1430+noise()*240,.031,.48,.34);bell(at+.14,2093,.016,.45,.26);
    }
    hiss(4.21,1.58,.009,-.64);hiss(16.83,2.1,.009,-.64);
  }
  if(train){
    for(let i=0;i<32;i++){
      const at=i*.78;
      for(const gap of [0,.143]){
        add(at+gap,.23,i%2?.32:-.32,gap?.031:.048,t=>
          Math.exp(-21*t)*(sine(76*t)+.51*sine(127*t)+.4*noise()));
      }
    }
    for(let i=0;i<left.length;i++){
      const phase=i/left.length;
      const hum=.018*sine(phase*1572+.21*sine(phase*3))+.009*sine(phase*3145);
      left[i]+=hum;right[i]+=hum;
    }
    bell(13.35,659,.019,.43,1.5);bell(13.91,494,.018,.43,1.63);
    hiss(15.20,2.8,.005,.58);
  }else{
    for(const at of [1.65,9.3,17.2]){
      let rumble=0;
      add(at,3.85,noise(),apartment?.048:.078,t=>{
        rumble+=.072*(noise()-rumble);
        return Math.sin(t*Math.PI/3.85)*(rumble+.045*sine(85*t-t*t*2.5));
      });
    }
    if(place==='city'){
      bell(4.38,1254,.023,.47,.86);bell(4.56,1318,.014,.48,.78);
      for(const at of [2.9,3.16,11.5,11.87,18.2]){
        add(at,.17,noise(),.015,t=>Math.sin(Math.PI*t/.17)*sine(t*(1460+3510*t)));
      }
    }
  }
  return track;
}

export function renderRadioTrack(name){
  const track=name==='keys'?music():name==='brushes'?brushes():surroundings(name);
  // Join the noise bands at a common zero crossing. Tonal tails already
  // wrap around the tape and must retain their sustain.
  if(name!=='keys'){
    for(const samples of [track.left,track.right]){
      for(let i=0;i<72;i++){
        samples[i]*=i/72;
        samples[samples.length-1-i]*=i/72;
      }
    }
  }
  return [track.left,track.right];
}

// Prepare the tapes off the game thread. Once started, the audio device
// advances every layer, even if the page's animation callbacks are throttled.
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  self.onmessage=({data:name})=>{
    const channels=renderRadioTrack(name);
    self.postMessage({name,channels},channels.map(channel=>channel.buffer));
  };
}

const level=value=>Number.isFinite(value)?Math.max(0,Math.min(1,value)):0;
function fade(node,value,seconds=.04){
  node.gain.setTargetAtTime(value,node.context.currentTime,seconds);
}
function radioSession(context){
  const master=context.createGain(),score=context.createGain(),room=context.createGain();
  score.connect(master);room.connect(master);master.connect(context.destination);
  master.gain.value=0;
  const buffers=new Map(),pending=new Set();
  let worker,place,sceneLayer,playing=false,closed=false;
  function play(name,destination,volume,at=context.currentTime){
    const source=context.createBufferSource(),gain=context.createGain();
    source.buffer=buffers.get(name);source.loop=true;
    source.connect(gain);gain.connect(destination);
    gain.gain.value=0;fade(gain,volume,.18);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    source.start(at);
    return {source,gain,name};
  }
  function update(){
    if(!playing&&buffers.has('keys')&&buffers.has('brushes')){
      const start=context.currentTime+.025;
      play('keys',score,1,start);play('brushes',score,.87,start);
      playing=true;
    }
    if(!buffers.has(place)||sceneLayer?.name===place)return;
    if(sceneLayer){
      fade(sceneLayer.gain,0,.15);
      sceneLayer.source.stop(context.currentTime+1.3);
    }
    sceneLayer=play(place,room,1);
  }
  function receive({name,channels}){
    if(closed)return;
    const buffer=context.createBuffer(2,channels[0].length,sampleRate);
    channels.forEach((samples,i)=>buffer.copyToChannel(samples,i));
    buffers.set(name,buffer);pending.delete(name);
    update();
  }
  function prepare(name){
    if(buffers.has(name)||pending.has(name))return;
    pending.add(name);
    if(worker)worker.postMessage(name);
    else receive({name,channels:renderRadioTrack(name)});
  }
  if(typeof Worker!=='undefined'){
    try{
      worker=new Worker(assetURL('./lofi-audio.js',import.meta.url),{type:'module'});
      worker.onmessage=event=>receive(event.data);
      worker.onerror=event=>{
        event.preventDefault();worker.terminate();worker=null;
        if(!closed)for(const name of pending)receive({name,channels:renderRadioTrack(name)});
      };
    }catch{worker=null;}
  }
  return {
    context,master,score,room,
    tune(next){
      place=next;prepare(next);prepare('keys');prepare('brushes');update();
    },
    close(){
      closed=true;worker?.terminate();buffers.clear();
      context.close().catch(()=>{});
    }
  };
}

export function createRadio(){
  let session,place='apartment',musicLevel=.62,roomLevel=.72,paused=false;
  let releaseTimer,retiring;
  function mix(music,ambience){
    musicLevel=level(music);roomLevel=level(ambience);
    if(session){fade(session.score,musicLevel);fade(session.room,roomLevel);}
  }
  function setPlace(next){
    if(places.includes(next))place=next;
    if(session&&!paused)session.tune(place);
  }
  function resume(){
    if(!session)return false;
    clearTimeout(releaseTimer);paused=false;
    session.context.resume().catch(()=>{});
    fade(session.master,1,.06);session.tune(place);
    return true;
  }
  function finish(){
    clearTimeout(releaseTimer);
    retiring?.close();retiring=null;
  }
  return {
    start(next){
      finish();
      if(!session){
        const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
        if(!Audio)return false;
        try{session=radioSession(new Audio());}catch{return false;}
        mix(musicLevel,roomLevel);
      }
      if(places.includes(next))place=next;
      return resume();
    },
    setPlace,mix,resume,
    pause(){
      if(!session||paused)return;
      paused=true;fade(session.master,0,.009);
      releaseTimer=setTimeout(()=>session?.context.suspend().catch(()=>{}),85);
    },
    stop(){
      if(!session)return;
      clearTimeout(releaseTimer);retiring=session;session=null;
      if(retiring.context.state!=='running')finish();
      else{fade(retiring.master,0,.009);releaseTimer=setTimeout(finish,85);}
    }
  };
}

