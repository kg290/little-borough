import {clamp} from './baner-world.js';

// All speeds in m/s. Steering is a signed fraction of full lock, slip is
// the angle between the direction of motion and the nose of the vehicle.
const move=(a,b,step)=>a+clamp(b-a,-step,step);
const ease=(a,b,rate,dt)=>b+((a||0)-b)*Math.exp(-rate*dt);
const ratio=x=>clamp(x,0,1);

export function bump(v,strength){
  v.heave=(v.heave||0)+strength*1.8;
  v.bump=Math.max(v.bump||0,strength);
}

function tyreGrip(v,rain,surface){
  return (rain?.82:1)*(surface==='gravel'?.72:v.kerb?.86:1);
}

// Include time to lift off and look across the kerb lane. This is a
// cue only. The same vehicle and surface still determine actual braking.
export function brakingCue(s,m){
  const v=s.drive,speed=Math.max(0,v.speed);
  return speed*1.5+speed*speed/(2*m.brake*tyreGrip(v,s.rain,v.surface));
}

export function pedals(s,m,dt,steer,gas,hand,surface){
  const v=s.drive,old=v.speed,abs=Math.abs(old);
  const gravel=surface==='gravel',rain=s.rain;
  const grip=tyreGrip(v,rain,surface);
  if(surface==='hump'&&v.surface!=='hump'&&abs>.5)bump(v,Math.min(1,.12+abs/16));
  v.surface=surface;
  v.bump=move(v.bump||0,0,dt*2.1);
  v.heave=(v.heave||0)-dt*(20*(v.heave||0)+295*(v.vertical||0));
  v.vertical=(v.vertical||0)+v.heave*dt;
  v.suspension=v.vertical+(gravel?.014*ratio(abs/5)*Math.sin(v.distance*3.7):0);

  const sensitivity=s.steeringSensitivity==='low'?.76:s.steeringSensitivity==='high'?1.26:1;
  const high=ratio((abs-4)/15);
  const rate=(steer?(7.4-3.6*high)*sensitivity:9-2.8*high);
  const before=v.steer;
  v.steer=move(v.steer,steer,dt*rate);
  v.handbrake=hand;
  v.throttle=hand?0:gas;
  v.braking=hand||old*gas<0||(!m.reverse&&gas<0);
  // Braking through zero requires holding reverse briefly. Releasing and
  // pressing again is intentional and should respond immediately.
  if(v.braking){
    const drag=hand?1.48-.64*Math.abs(v.steer):1;
    v.speed=move(old,0,dt*m.brake*grip*drag);
    if(!v.speed){v.pause=.2;v.release=hand?0:Math.sign(gas);}
  }else if(!gas||v.pause>0&&v.release===Math.sign(gas)){
    v.speed=move(old,0,dt*((m.coast??1.42)+old*old*.0028+(gravel?1.5:0)));
    v.pause=gas?Math.max(0,(v.pause||0)-dt):0;
  }else{
    v.pause=0;
    const target=gas>0?m.top:-m.reverse;
    const force=m.accel*Math.abs(gas)*(gas<0?.62:1-.58*ratio(abs/(m.curve||m.top)));
    v.speed=move(old,target,dt*force*(1-(1-grip)*(1-high)));
  }
  if(v.kerb)v.speed=clamp(v.speed,-2.5,2.5);
  if(surface==='hump'&&abs>5)v.speed=move(v.speed,0,dt*5.6);
  if(gravel&&abs>6)v.speed=move(v.speed,0,dt*2.4);
  v.pitch=ease(v.pitch,(v.speed-old)/dt*.005,10,dt);

  // Limit lateral acceleration at speed, retaining full lock for parking.
  // A handbrake pull lets the body rotate ahead of the rear tyres.
  const wheel=(before+v.steer)*.5;
  const limit=(m.lateral||13.8)*grip*(1+(sensitivity-1)*high);
  const speed=Math.abs((old+v.speed)*.5);
  v.axle=m.half*.55*ratio((10-speed)/5);
  const radius=Math.sqrt(m.radius*m.radius-v.axle*v.axle);
  const turn=wheel*Math.min(speed/radius,m.yaw,limit/Math.max(1,speed));
  const drift=hand&&old>0?ratio((abs-3)/7)*(m.drift??1):0;
  const slide=-(turn*.052*(1-grip)+wheel*drift*(.45+.4*(1-grip)));
  v.slip=ease(v.slip,slide,drift?8:9*grip,dt);
  v.skid=ratio(Math.abs(v.slip)*2.7+(hand?.22*ratio(abs/12):0));
  v.roll=ease(v.roll,clamp(turn*abs/14,-1,1),8,dt);
  return turn*(1+.82*drift)*Math.sign(old+v.speed)*dt;
}

// Follow small changes of tangent only after the wheel is released. The
// fade between shallow bends and intentional turns is continuous.
export function straighten(s,lane,d,steer){
  const {drive:v,player:p}=s;
  const manual=steer||v.handbrake||s.steeringAssist==='off';
  if(manual||!lane?.road?.oneway||d<0)v.line=null;
  if(!lane||manual)return 0;
  const along=p.fx*lane.fx+p.fy*lane.fy;
  let offset=(p.fx*lane.fy-p.fy*lane.fx)*Math.sign(along);
  const strong=s.steeringAssist==='strong',strength=strong?.42:.26;
  const fade=ratio((.52-Math.abs(offset))/.23)*ratio(1-Math.abs(v.steer)*1.7);
  const response=fade*(1-Math.exp(-strength*Math.abs(d)));
  if(lane.road?.oneway&&along>.85&&d>0){
    const side=(p.y-lane.a[1])*lane.fx-(p.x-lane.a[0])*lane.fy;
    // Predict the lateral position once the wheels have straightened.
    // Ease small errors into the passing gap. A deliberate lane change
    // keeps its own line around bends until the next steering input.
    if(v.line==null&&v.speed>5&&!v.steer&&Math.abs(offset)<.2&&lane.road.width>=8&&lane.road.lanes>=2){
      const aim=side-offset/strength;
      v.line=aim*ratio((Math.abs(aim)-(strong?.78:.55))/1.2);
    }
    if(v.line==null)return offset*response;
    offset-=clamp((side-v.line)*.16,-.105,.105);
    // Start following a shallow bend just before the front bumper reaches
    // it. Waiting for the centre to pass the joint pushes the outside
    // wheels into the neighbouring lane. Sharp turns still need a driver.
    const n=lane.next;
    if(n&&lane.fx*n.fx+lane.fy*n.fy>.93){
      const ahead=(lane.b[0]-s.player.x)*lane.fx+(lane.b[1]-s.player.y)*lane.fy;
      offset+=(lane.fx*n.fy-lane.fy*n.fx)*ratio(1-ahead/5);
    }
  }
  return offset*response;
}
