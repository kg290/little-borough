export function createSoundscape(createStreet){
  let audio, output, wind, waking, street, enabled=false, nextChirp=0;
  function tone(freq, duration, volume, wave='sine', offset=0, end=freq) {
    if(!enabled || !audio || audio.state !== 'running') return;
    const t=audio.currentTime+offset, osc=audio.createOscillator(), gain=audio.createGain();
    osc.type=wave; osc.frequency.setValueAtTime(freq,t); osc.frequency.exponentialRampToValueAtTime(end,t+duration);
    gain.gain.setValueAtTime(.0001,t); gain.gain.exponentialRampToValueAtTime(volume,t+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    osc.connect(gain);gain.connect(output);osc.start(t);osc.stop(t+duration+.01);
  }
  // A short, bright overtone gives the shared reward motif a mallet attack.
  function chime(notes,gap){
    notes.forEach((frequency,index)=>{
      const start=index*gap;
      tone(frequency,index===notes.length-1 ? .58 : .27,.036,'sine',start);
      tone(frequency*2,.085,.008,'triangle',start);
    });
  }
  function dash(){
    if(!wind){
      // A short gust. The filtered noise narrows as the footfall recedes.
      const wave=new Float32Array(4800);
      let air=0;
      for(let i=0;i<wave.length;i++){
        const t=i/wave.length;
        air+=(.39-.33*t)*(Math.random()*2-1-air);
        wave[i]=.092*air*Math.sin(Math.PI*Math.sqrt(t));
      }
      wind=audio.createBuffer(1,wave.length,24000);
      wind.copyToChannel(wave,0);
    }
    const burst=audio.createBufferSource();
    burst.buffer=wind;burst.connect(output);burst.start();
    tone(220,.16,.026,'triangle',0,54);
  }
  return {
    enable(value) {
      enabled=value;
      try {
        if(value){
          if(!audio){
            audio=new (window.AudioContext || window.webkitAudioContext)();
            output=createStreet?audio.createGain():audio.destination;
            if(createStreet)output.connect(audio.destination);
          }
          waking=audio.resume().catch(()=>{});
        }
        else if(audio){
          street?.stop();street=null;
          audio.suspend().catch(()=>{});
        }
      } catch {enabled=false;}
      return enabled;
    },
    get mix(){return enabled&&audio?{context:audio,destination:output}:null;},
    // Record only this game's mix. No microphone or system sound is requested.
    recordInto(stream){
      if(!enabled||!createStreet||!audio?.createMediaStreamDestination)return null;
      const target=audio.createMediaStreamDestination();
      const [track]=target.stream.getAudioTracks();
      if(!track)return null;
      stream.addTrack(track);
      output.connect(target);
      return ()=>output.disconnect(target);
    },
    street(state,grid) {
      if(!enabled||audio?.state!=='running'||!createStreet)return;
      if(state)street??=createStreet(audio,output);
      street?.update(state,grid);
    },
    async play(kind) {
      // The title screen plays a cue in the same gesture that resumes audio.
      if(enabled&&audio?.state==='suspended')await waking;
      if(!enabled||audio?.state!=='running')return;
      if(kind==='dash')dash();
      else if(kind==='pickup')chime([988,1318],.056);
      else if(kind==='level'){tone(196,.75,.023,'triangle');chime([494,587,740,988],.087);}
      else if(kind==='finish'){
        tone(196,.61,.030,'triangle');tone(262,.84,.027,'triangle',.32);
        chime([659,784,988,1175,1047,1318],.106);
      }
      else if(kind==='countdown'){tone(523,.14,.041);tone(1569,.044,.009,'triangle');}
      else if(kind==='go'){tone(523,.42,.026,'triangle');tone(1047,.58,.049);tone(1568,.41,.015,'sine',.04);}
      else if(kind==='shutter'){
        tone(1510,.042,.021,'triangle',0,140);tone(420,.042,.019,'square',.02,70);
        tone(1150,.052,.018,'triangle',.096,270);tone(245,.073,.034,'triangle',.102,80);
      }
      else if(kind==='lift-call'){tone(880,.17,.025);tone(1320,.21,.014,'sine',.06);}
      else if(kind==='lift-run'){tone(90,.65,.014,'triangle',0,112);}
      else if(kind==='lift-arrive'){tone(1046,.36,.027);tone(784,.44,.020,'sine',.14);}
      else if(kind==='bell'){tone(1090,.8,.06);tone(2175,.45,.018);tone(868,.44,.025,'sine',.17);}
      else if(kind==='door'){tone(250,.11,.03,'triangle',0,125);tone(100,.08,.035,'triangle',.1,65);}
      else if(kind==='step')tone(115,.045,.014,'triangle',0,62);
      else if(kind==='punch')tone(220,.095,.024,'triangle',0,72);
      else if(kind==='knife'){tone(740,.14,.014,'sine',0,340);tone(1100,.09,.006,'triangle',.018,610);}
      else if(kind==='impact')tone(136,.14,.06,'triangle',.065,42);
      else tone(630,.095,.028,'sine',0,450);
    },
    ambient(t,scene,district,day) {
      if(t<nextChirp || !enabled) return;
      nextChirp=t+6+Math.random()*6;
      if(scene==='court'){
        if(/wharf|quay/i.test(district)){tone(960,.32,.012,'sine',0,680);tone(820,.23,.008,'sine',.33,540);}
        else if(/station|rail/i.test(district)){tone(607,.5,.011);tone(807,.75,.009,'sine',.24);}
        else if(day){tone(1600,.12,.012,'sine',0,2380);tone(1960,.14,.013,'sine',.16,2480);}
      }else if(['clockmaker','workshop','gazette','cinema'].includes(scene)){
        for(let i=0;i<4;i++)tone(i%2?375:480,.04,.009,'square',i*.5);
      }else if(['bakery','cafe','cafeUpper','home'].includes(scene)){
        tone(1650,.18,.006);tone(1175,.24,.005,'sine',.21);
      }else if(scene==='greenhouse'||scene==='florist'){
        tone(710,.10,.01,'sine',0,470);tone(625,.10,.007,'sine',.32,440);
      }
    }
  };
}
