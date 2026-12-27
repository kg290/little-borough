import {baner} from './baner-amar.js';

// Game cruise speeds in map metres per second. The paired lane on a
// two-way street carries oncoming traffic, even on a very wide street.
export function roadProfile(road){
  const {id,kind,name,width,oneway,lanes}=road;
  const divided=oneway&&width>=7&&lanes!==1;
  if(kind==='trunk'&&(name==='Katraj - Dehu Road Bypass'||name==='Westerly Diversion'))
    return {area:'bypass',speed:16.5,passing:divided?19.5:null};
  if(baner(road))return {area:'baner',speed:9.2,passing:divided?11.3:null};
  if(name==='Balewadi High Street')return {area:'high-street',speed:7,passing:divided?8.6:null};
  // Amar Paradigm's west approach and the two narrow pickup streets
  // behind and east of the compound. Its private driveways stay private.
  if(id===103404832||id===250171833||id===250171867)
    return {area:'office',speed:id===103404832?6.8:4.8,passing:null};
  if(kind==='service'||kind==='living_street')return {area:'service',speed:3.8,passing:null};
  if(kind==='residential')return {area:'residential',speed:5.25,passing:null};
  if(width>=7)return {area:'arterial',speed:8.4,passing:divided?10.2:null};
  return {area:'local',speed:5.25,passing:null};
}

// Multipliers, acceleration, braking (m/s²), following time (s), and
// willingness to make room. A delivery rider remains a moving scooter.
const traits={
  learner: [.85,2.0,4.9,1.6,.92],
  cautious:[.93,2.4,5.3,1.3,.80],
  commuter:[1,2.8,5.8,1.04,.63],
  brisk:   [1.08,3.2,6.2,.84,.38],
  delivery:[1.05,3.5,6,.91,.69],
  auto:    [.91,2.3,5.4,1.12,.72]
};

export function driverProfile(kind,id,road,laneSpeed){
  if(kind==='truck'){
    // Slow-lane freight holds its line, leaving room to pass on the right.
    const cruise=Math.min(13,laneSpeed??roadProfile(road).speed);
    return {style:'truck',cruise,accel:1.25,brake:4.4,following:1.8,yields:0};
  }
  if(kind==='bus'){
    // Service calls depend on cruise²/5. The caller supplies the existing
    // seeded cruise, never the fast lane's target or a second random roll.
    const base=road.id===239844585||road.id===250162145?9.2:7.8;
    return {style:'bus',cruise:laneSpeed??base,accel:1.45,brake:5.8,following:1.35,yields:0};
  }
  // Traffic IDs survive turns and lane changes. Keep the same personality
  // regardless of which road a camera happened to load first.
  const seed=Math.imul(id^(id>>>16),0x9e3779b1)>>>0;
  const rank=seed>>>24;
  const style=kind==='auto'?'auto':kind==='scooter'&&(seed>>>8&255)<64?'delivery':
    kind==='car'&&rank<12?'learner':rank<56?'cautious':rank<209?'commuter':'brisk';
  const [pace,accel,brake,gap,willing]=traits[style];
  const variation=(seed>>>16&255)/255-.5,patience=(seed&255)/255-.5;
  const speed=(laneSpeed??roadProfile(road).speed)*(pace+.05*variation);
  const cruise=kind==='auto'?Math.min(speed,14):kind==='scooter'?Math.min(speed,17.5):speed;
  return {style,cruise,accel:accel+.2*variation,brake,
    following:gap+.1*patience,yields:willing+.1*patience};
}
