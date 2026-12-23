import {nearby} from './baner-world.js';
import {viewAxes} from './baner-camera.js';

const radius=36;
const falloff=d=>Math.max(0,1-d/radius)**2/(1+d*.08);
const pitch={bus:.73,car:1,auto:1.24,scooter:1.59};

// Short, seamless loops. Several harmonics over tyre noise, a brighter
// compressed-air rush, and independent patter on each side of the street.
function texture(audio,kind){
  const rain=kind==='rain',channels=rain?2:1,rate=16000,length=rate*(rain?4:kind==='rail'?3:1);
  const buffer=audio.createBuffer(channels,length,rate);
  for(let side=0;side<channels;side++){
    const samples=new Float32Array(length);
    let low=0,air=0,drop=0;
    for(let i=0;i<length;i++){
      const noise=Math.random()*2-1;
      low+=(noise-low)*.055;
      air+=(noise-air)*.48;
      let sample;
      if(kind==='engine'){
        const t=2*Math.PI*i/rate,phase=t*84+.045*Math.sin(t*3);
        sample=.31*Math.sin(phase)+.18*Math.sin(2*phase+.4)+.09*Math.sin(3*phase)+.32*low+.1*air;
      }else if(kind==='horn'){
        const t=2*Math.PI*i/rate;
        sample=.31*Math.sin(t*410)+.26*Math.sin(t*516)+.15*Math.sin(t*820)+.09*Math.sin(t*1548);
      }else if(kind==='chime'){
        const t=2*Math.PI*i/rate;
        sample=.38*Math.sin(t*870)+.19*Math.sin(t*1740)+.04*Math.sin(t*2609);
      }else if(kind==='rail'){
        // A pair of axles passing a joint over a low, continuous motor tone.
        const t=i/rate,beat=t%1,phase=2*Math.PI*t*92;
        const joints=Math.exp(-beat*34)+(beat>.13?Math.exp(-34*(beat-.13)):0);
        sample=.13*Math.sin(phase)+.046*Math.sin(phase*4)+low*(.46+.16*joints)+air*(.04+.15*joints);
      }else{
        if(rain)drop=noise>.998?.48:drop*.985;
        sample=Math.max(-1,Math.min(1,(air-low)*(rain?.5+drop:.82)));
      }
      samples[i]=sample*Math.min(1,i/48,(length-1-i)/48);
    }
    buffer.copyToChannel(samples,side);
  }
  return buffer;
}

export function createBanerSound(audio,output=audio.destination){
  function voice(buffer,offset=0,stereo=true){
    const source=audio.createBufferSource(),gain=audio.createGain();
    const pan=stereo&&audio.createStereoPanner?.();
    source.loop=true;source.buffer=buffer;source.connect(gain);
    gain.gain.value=0;
    if(pan){gain.connect(pan);pan.connect(output);}
    else gain.connect(output);
    source.start(audio.currentTime,offset);
    let level=0,pitch=1;
    return {
      mix(volume,balance=0,rate=1){
        const now=audio.currentTime;
        if(level!==volume)gain.gain.setTargetAtTime(volume,now,.055);
        level=volume;
        if(!volume)return;
        if(pan)pan.pan.setTargetAtTime(balance,now,.045);
        if(rate!==pitch)source.playbackRate.setTargetAtTime(rate,now,.06);
        pitch=rate;
      },
      stop(){source.stop();source.disconnect();gain.disconnect();if(pan)pan.disconnect();}
    };
  }
  const motor=texture(audio,'engine');
  const engines=[voice(motor),voice(motor,.31),voice(motor,.73)];
  const rain=voice(texture(audio,'rain'),0,false),air=voice(texture(audio,'air'));
  const all=[...engines,rain,air];
  let last,rail,drive,tyres,horn,bell;
  function vehicleMix(s){
    const bus=s?.bus?.coach,body=bus||s?.drive;
    if(!body){
      drive?.mix(0);tyres?.mix(0);horn?.mix(0);bell?.mix(0);
      return;
    }
    if(!drive){
      drive=voice(motor,.17,false);tyres=voice(texture(audio,'air'),0,false);
      all.push(drive,tyres);
    }
    const car=s.mode==='car',bike=s.mode==='motorcycle';
    const speed=Math.abs(body.speed),rolling=Math.min(1,speed/18);
    const load=body.braking?0:bus?.52:Math.min(1,Math.abs(body.throttle||0));
    const idle=bus?.59:car?.72:bike?1.04:1.28;
    // A changing ratio drops revs on the upshift. A step-through scooter
    // uses a continuous belt instead, with a flatter note at road speed.
    const gear=speed<7?1:speed<13?.66:speed<20?.49:.4;
    const revs=(car||bike||bus?speed*gear:Math.sqrt(speed)*2.1)*(bike?.14:bus?.052:.083);
    drive.mix((bus?.022:.016)+.016*load+.007*rolling,0,idle+revs+.08*load);
    const braking=body.braking?Math.min(1,speed/4):0;
    const vent=bus&&bus.dwell>0?.033*Math.max(0,1-bus.dwell/.42)+.023*4*bus.doors*(1-bus.doors):0;
    tyres.mix(rolling*(s.rain?.024:.012)+braking*.014+vent,0,.31+rolling*.51+braking*.65+(vent?.82:0));
    const age=s.t-s.hornAt;
    if(!bus&&age>=0&&age<.34){
      if(!horn){horn=voice(texture(audio,'horn'),0,false);all.push(horn);}
      horn.mix(.047*Math.min(1,(.34-age)*12),0,car?1:bike?1.09:1.17);
    }else horn?.mix(0);
    // Two short notes just before the doors fold shut.
    if(bus&&bus.dwell>3.56&&bus.dwell<4.05){
      if(!bell){bell=voice(texture(audio,'chime'),0,false);all.push(bell);}
      const dt=bus.dwell-3.56;
      bell.mix(.022*Math.exp(-(dt%.25)*9),0,dt<.25?1.25:1);
    }else bell?.mix(0);
  }
  function update(s,grid){
    if(!s||s.sound===false){
      if(last)for(const channel of all)channel.mix(0);
      last=null;
      return;
    }
    const {t,traffic,player:{x,y}}=s,dt=last?t-last.t:0;
    const phase=s.metro?.phase;
    const mode=s.bus?.phase||s.mode;
    if(last&&last.phase===phase&&last.mode===mode&&last.horn===s.hornAt&&dt>=0&&dt<.06)return;
    const continuous=last&&dt>0&&dt<.3&&Math.hypot(x-last.x,y-last.y)<dt*40;
    const vx=continuous?(x-last.x)/dt:0,vy=continuous?(y-last.y)/dt:0;
    last={x,y,t,phase,mode,horn:s.hornAt};
    vehicleMix(s);
    if(phase==='platform'||phase==='ride'){
      const platform=phase==='platform';
      const speed=platform||s.metro.sample?.station?0:s.metro.speed||0;
      for(const e of engines)e.mix(0);
      rain.mix(s.rain?(platform?.006:.002):0);
      air.mix(platform?.006:.004,0,platform?.47:.32);
      if(speed&&!rail){
        rail=voice(texture(audio,'rail'),0,false);
        all.push(rail);
      }
      rail?.mix(.023*Math.sqrt(speed),0,.55+.83*speed);
      return;
    }
    rail?.mix(0);
    const cab=s.taxi&&!['pickup','dropoff'].includes(s.taxi.phase);
    const outside=s.windowGain??(cab||s.drive&&s.mode==='car'?.23:s.bus?.coach&&!s.bus.coach.person?.35:1);
    rain.mix(s.rain?.014*outside:0);

    const cars=[];
    let hiss=0,position=0;
    const pan=(a,b)=>.86*(s.overview?(a-b)*Math.SQRT1_2:viewAxes(a,b)[0])/Math.hypot(a,b,3);
    const near=(u,v)=>(u-x)**2+(v-y)**2<radius**2;
    function hear(u,v,dx,dy,kind,id,motion){
      const a=u-x,b=v-y,d=Math.hypot(a,b),speed=motion.speed;
      const radial=((dx*speed-vx)*a+(dy*speed-vy)*b)/Math.max(2,d);
      const rate=pitch[kind]*(.77+id%9*.005+speed*.035)*343/(343+radial);
      const gain=(kind==='bus'?.023:.017)*motion.opacity*falloff(d)*(.27+.73*Math.min(1,speed/9));
      const held=engines.some(e=>e.id===id);
      cars.push({id,gain,score:gain*(held?1.18:1),rate,balance:pan(a,b)});
      if(kind==='bus'&&motion.stopId){
        const stop=traffic.stops.find(p=>p.id===motion.stopId);
        if(!stop?.dwell)return;
        const brake=Math.max(0,1-stop.dwell/.34);
        const doors=4*stop.doors*(1-stop.doors);
        const volume=(.033*brake+.019*doors)*falloff(Math.hypot(stop.x-x,stop.y-y));
        if(volume>hiss){hiss=volume;position=pan(stop.x-x,stop.y-y);}
      }
    }
    // Read the same lane poses as the renderer, including cars just behind
    // the camera. Reduced motion freezes the traffic clock at its first frame.
    if(!s.reduced){
      const view={left:x-radius,top:y-radius,right:x+radius,bottom:y+radius};
      for(const road of nearby(grid,view,'roads').roads){
        if(road.width>=4.5&&road.kind!=='rail')traffic.draw(road,near,hear,s.bus?.coach);
      }
    }
    air.mix(hiss*outside,position);
    // Keep a passing car on its own voice even as two cars exchange rank.
    const nearest=cars.sort((a,b)=>b.score-a.score).slice(0,engines.length);
    for(const e of engines)if(!nearest.some(car=>car.id===e.id))e.id=null;
    for(const car of nearest){
      const e=engines.find(e=>e.id===car.id)||engines.find(e=>e.id===null);
      e.id=car.id;e.mix(car.gain*outside,car.balance,car.rate);
    }
    for(const e of engines)if(e.id===null)e.mix(0);
  }
  return {update,stop(){for(const channel of all)channel.stop();}};
}
