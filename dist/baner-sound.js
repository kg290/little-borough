import {nearby} from './baner-world.js';
import {viewAxes} from './baner-camera.js';

const radius=36;
const falloff=d=>Math.max(0,1-d/radius)**2/(1+d*.08);
const pitch={bus:.73,truck:.66,car:1,auto:1.24,scooter:1.59};
const unit=v=>Math.max(0,Math.min(1,v));

// Per-model exhaust balance, idle / redline playback rates and horn pitch.
// A deeper half-order pulse gives the auto and single cylinders a rough idle.
const motors={
  hatch:     {bass:.06,edge:.09,idle:.62,top:2.82,horn:1.08},
  sedan:     {bass:.11,edge:.05,idle:.58,top:2.51,horn:1},
  suv:       {bass:.21,edge:.04,idle:.55,top:2.25,horn:.87},
  sport:     {bass:.12,edge:.16,idle:.72,top:3.25,horn:.94},
  motorcycle:{bass:.18,edge:.14,idle:.84,top:3.58,horn:1.16},
  scooter:   {bass:.13,edge:.1,idle:1.02,top:3.12,horn:1.28},
  auto:      {bass:.23,edge:.09,idle:.76,top:2.56,horn:1.22}
};

// Short, seamless loops. Several harmonics over tyre noise, a brighter
// compressed-air rush, and independent patter on each side of the street.
function texture(audio,kind,tone){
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
      if(kind==='engine'&&tone){
        const t=2*Math.PI*i/rate,phase=t*84+.09*Math.sin(t*4);
        sample=tone.bass*Math.sin(.5*phase)+.27*Math.sin(phase)+.13*Math.sin(2*phase+.4)
          +tone.edge*Math.sin(3*phase)+.16*low+.045*air;
      }else if(kind==='chain'){
        const t=i/rate,tick=t*36%1;
        sample=(.52*(noise-air)+.24*Math.sin(t*2*Math.PI*1480))*Math.exp(-tick*14);
      }else if(kind==='wind'){
        sample=(low*.83+air*.07)*(.8+.2*Math.sin(2*Math.PI*i/rate));
      }else if(kind==='skid'){
        const t=2*Math.PI*i/rate,phase=t*630+1.7*Math.sin(19*t);
        sample=.49*(air-low)+.15*Math.sin(phase)+.09*Math.sin(t*764+.52*Math.sin(13*t));
      }else if(kind==='engine'){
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
  function voice(buffer,offset=0,stereo=true,attack=.055){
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
        const now=audio.currentTime,waking=!level;
        if(level!==volume)gain.gain.setTargetAtTime(volume,now,volume>level?attack:.055);
        level=volume;
        if(!volume)return;
        if(pan)pan.pan.setTargetAtTime(balance,now,.045);
        if(rate!==pitch)source.playbackRate.setTargetAtTime(rate,now,waking?.004:.06);
        pitch=rate;
      },
      stop(){source.stop();source.disconnect();gain.disconnect();if(pan)pan.disconnect();}
    };
  }
  const motor=texture(audio,'engine');
  const engines=[voice(motor),voice(motor,.31),voice(motor,.73)];
  const rain=voice(texture(audio,'rain'),0,false),air=voice(texture(audio,'air'));
  const all=new Set([...engines,rain,air]);
  let last,rail,drive,tyres,horn,bell,wind,skid;
  let shiftAt=-Infinity;
  function vehicleMix(s){
    const bus=s?.bus?.coach,body=bus||s?.drive;
    if(!body){
      drive?.mix(0);tyres?.mix(0);horn?.mix(0);bell?.mix(0);wind?.mix(0);skid?.mix(0);
      return;
    }
    const model=bus?'bus':body.model||s.mode,bike=model==='bike';
    const tone=motors[model]||motors.sedan;
    // Buses and passengers without model data share the traffic loop.
    // Keep a single local engine source, even after changing vehicles.
    const timbre=bike?'chain':motors[body.model];
    if(!drive||drive.timbre!==timbre){
      if(drive){drive.stop();all.delete(drive);}
      const buffer=bike?texture(audio,'chain'):timbre?texture(audio,'engine',tone):motor;
      drive=voice(buffer,.17,false);
      drive.timbre=timbre;
      all.add(drive);
    }
    if(!tyres){
      tyres=voice(texture(audio,'air'),0,false);
      wind=voice(texture(audio,'wind'),0,false);
      all.add(tyres);all.add(wind);
    }
    const speed=Math.abs(body.speed),rolling=unit(speed/18);
    const load=body.braking?0:bus?.52:Math.min(1,Math.abs(body.throttle||0));
    if(bike){
      // The freehub ticks faster when the rider stops pedalling.
      drive.mix(unit(speed/2)*(load?.014:.022),0,(.27+speed*.19)*(load?.57:1));
    }else if(bus){
      const gear=speed<7?1:speed<13?.66:speed<20?.49:.4;
      drive.mix(.022+.016*load+.007*rolling,0,.59+speed*gear*.052+.08*load);
    }else{
      // Unload briefly at a real shift. Never treat mounting or unmuting
      // as a downshift. Passenger snapshots only carry road speed.
      if(last?.body!==body||s.t<last.t)shiftAt=-Infinity;
      else if(last.gear>0&&body.gear>0&&last.gear!==body.gear&&s.t-last.t<.3&&s.t-shiftAt>.26)shiftAt=s.t;
      const cut=unit(1-(s.t-shiftAt)/.16);
      const revs=unit(((body.rpm||850+speed*180)-850)/7050);
      drive.mix((.014+.015*load+.007*revs)*(1-.55*cut),0,tone.idle+(tone.top-tone.idle)*revs);
    }
    const scrape=body.impact&&['scrape','kerb','divider'].includes(body.impact.kind)?
      unit(1-(s.t-body.impact.at)*4)*unit(body.impact.strength*4):0;
    const braking=Math.max(scrape,body.braking?Math.min(1,speed/4):0);
    const vent=bus&&bus.dwell>0?.033*Math.max(0,1-bus.dwell/.42)+.023*4*bus.doors*(1-bus.doors):0;
    const wet=s.wet??(s.rain?1:0),loose=body.surface==='gravel';
    const cabin=bus||s.mode==='car';
    tyres.mix(rolling*(.012+wet*.012+(loose?.012:0))+braking*.014+vent,0,
      .31+rolling*.51+braking*.65+(vent?.82:0)+(loose?.42:0));
    const gust=unit((speed-2)/28);
    wind.mix(gust*(cabin?.024:.046),0,(cabin?.55:.82)+.52*gust);
    const slide=unit(Math.max(body.skid||0,Math.abs(body.slip||0)*2,body.handbrake?.2:0)-.06)*unit((speed-1)/6);
    if(slide&&!skid){skid=voice(texture(audio,'skid'),0,false,.018);all.add(skid);}
    skid?.mix(slide*(loose?.009:.026-wet*.012),0,.72+rolling*.25+slide*.2);
    const age=s.t-s.hornAt;
    if(!bus&&!bike&&age>=0&&age<.34){
      if(!horn){horn=voice(texture(audio,'horn'),0,false,.008);all.add(horn);}
      horn.mix(.047*Math.min(1,(.34-age)*12),0,tone.horn);
    }else horn?.mix(0);
    // The same metal chime rings once on a cycle and twice for bus doors.
    if(bike&&age>=0&&age<.56||bus&&bus.dwell>3.56&&bus.dwell<4.05){
      if(!bell){bell=voice(texture(audio,'chime'),0,false,.008);all.add(bell);}
      if(bike){bell.mix(.045*Math.exp(-age*7),0,1.72);return;}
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
    if(last&&last.phase===phase&&last.mode===mode&&last.body===s.drive&&last.horn===s.hornAt&&dt>=0&&dt<.06)return;
    const continuous=last&&dt>0&&dt<.3&&Math.hypot(x-last.x,y-last.y)<dt*48;
    const vx=continuous?(x-last.x)/dt:0,vy=continuous?(y-last.y)/dt:0;
    vehicleMix(s);
    last={x,y,t,phase,mode,horn:s.hornAt,body:s.drive,gear:s.drive?.gear};
    if(phase==='platform'||phase==='ride'){
      const platform=phase==='platform';
      const speed=platform||s.metro.sample?.station?0:s.metro.speed||0;
      for(const e of engines)e.mix(0);
      rain.mix(s.rain?(platform?.006:.002):0);
      air.mix(platform?.006:.004,0,platform?.47:.32);
      if(speed&&!rail){
        rail=voice(texture(audio,'rail'),0,false);
        all.add(rail);
      }
      rail?.mix(.023*Math.sqrt(speed),0,.55+.83*speed);
      return;
    }
    rail?.mix(0);
    const cab=s.taxi&&!['pickup','dropoff'].includes(s.taxi.phase);
    const outside=s.windowGain??(cab||s.drive&&s.mode==='car'?.23:s.bus?.coach&&!s.bus.coach.person?.35:s.drive?.model==='auto'?.8:1);
    rain.mix(s.rain?.014*outside:0,0,.46+.54*outside);

    const cars=[];
    let hiss=0,position=0;
    const pan=(a,b)=>.86*(s.overview?(a-b)*Math.SQRT1_2:viewAxes(a,b)[0])/Math.hypot(a,b,3);
    const near=(u,v)=>(u-x)**2+(v-y)**2<radius**2;
    function hear(u,v,dx,dy,kind,id,motion){
      const a=u-x,b=v-y,d=Math.hypot(a,b),speed=motion.speed;
      const radial=((dx*speed-vx)*a+(dy*speed-vy)*b)/Math.max(2,d);
      const rate=pitch[kind]*(.77+id%9*.005+speed*.035)*343/(343+radial);
      const gain=(kind==='bus'||kind==='truck'?.023:.017)*motion.opacity*falloff(d)*(.27+.73*Math.min(1,speed/9));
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
