// Stable names keep a save valid when the route list or pickup order changes.
export const stars=[
  ['Crosswalk',67,10],['Newsstand',72.51,7.78],['Central square',60.92,17.88],
  ['Lyric poster',56.39,-10.35],['Garden fountain',45.99,16.85],['Canal ropes',41.04,35.44],
  ['Station seat',5,31.77],['Civic clock',10.42,-10.82],['Bramble bench',6.04,16.55],
  ['Market flowers',-11.58,16.08],['Westbank pier',-40.14,42.3],['Orchard bandstand',-69,20.25],
  ['Orchard jetty',-69.16,41.79],['Harbor roses',110.62,.4],['Lighthouse',108.45,36.22],
  ['Mending desk',9.02,5.29,'home'],['Repair ticket',7.72,2.73,'workshop'],
  ['Reading chair',10.9,3.55,'reading'],['Café cakes',11.22,2.74,'cafe'],
  ['Palm House orchids',4.46,2.43,'greenhouse'],['Cinema tickets',2.65,2.72,'cinema'],
  ['Bakery hearth',2.2,3.55,'bakery'],['Alder rooftop',7.51,10.94,'aerie'],
  ['Café veranda',7.15,6.34,'veranda'],['Home balcony',5.5,4.34,'balcony'],
  ['Central platform',2.6,3,'metro-central'],['Westbank platform',4.5,4,'metro-westbank'],
  ['Shell Beach',17,11,'coast'],['Crescent Bay',94,10,'coast'],['Far island',56,44,'coast']
].map(([id,x,y,scene='court'])=>({id,x,y,scene}));

export const courses=[
  {id:'avenue',name:'Avenue dash',gold:8,points:[[63,11],[67,10],[71,12],[75,9],[81,11],[86,9],[91,12]]},
  {id:'market',name:'Market slalom',gold:12,points:[[-42,11],[-36,8],[-32,12],[-27,9],[-22,12],[-17,9],[-12,12],[-6,9],[0,12]]},
  {id:'harbor',name:'Harbor loop',gold:14,points:[[86,10],[92,7],[97,11],[101,7],[106,10],[101,13],[96,11],[91,13],[86,10]]},
  {id:'wharf',name:'Wharf scramble',gold:12,points:[[37,27],[42,29],[46,27],[49,30],[48,34],[43,34],[42,38],[37,36],[33,35]]}
];
// Each day takes a different out-and-back slice. Records stay attached to that layout.
export function courseOfDay(date=new Date()){
  const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
  const base=courses[day%courses.length],offset=Math.floor(day/courses.length)%3;
  const path=base.points.slice(offset,offset+5);
  if(Math.floor(day/12)%2)path.reverse();
  return {id:'daily',name:'Daily double',gold:13,track:base.name,day,points:path.concat(path.slice(0,-1).reverse())};
}
export const outfits=[
  ['red','Classic','Starter outfit'],['teal','Lagoon','Find 3 stars'],
  ['gold','Sunbeam','Finish a run'],['violet','Twilight','Find 15 stars']
];
export function unlocked(bag,id){
  return id==='red'||(id==='teal'&&bag.found.length>=3)||(id==='gold'&&bag.finished)||(id==='violet'&&bag.found.length>=15);
}
export function restorePlay(data){
  const daily=courseOfDay();
  const found=stars.map(s=>s.id).filter(id=>Array.isArray(data?.found)&&data.found.includes(id));
  const bag={found,best:{},traces:{},day:daily.day,finished:data?.finished===true,outfit:'red'};
  for(const {id} of [...courses,daily]){
    const time=data?.best?.[id];
    if(!Number.isFinite(time)||time<=0||(id==='daily'&&data.day!==daily.day))continue;
    bag.best[id]=time;
    const trace=data.traces?.[id];
    if(Array.isArray(trace)&&trace.length>=4&&trace.length<=maxTrace&&trace.length%2===0&&
      trace.every(n=>Number.isInteger(n)&&Math.abs(n)<12000))bag.traces[id]=trace;
  }
  if(unlocked(bag,data?.outfit))bag.outfit=data.outfit;
  return bag;
}
export function claim(bag,star){
  if(bag.found.includes(star.id))return false;
  bag.found.push(star.id);
  return true;
}
// One pair of tile coordinates per tenth of a second. Limit storage to
// 90 seconds per track and keep the time even for longer outings.
const maxTrace=1800;
export function ghostAt(trace,time){
  if(!trace||time<0)return null;
  const frame=time*10,index=Math.floor(frame)*2,blend=frame%1;
  if(index+3>=trace.length)return null;
  const dx=trace[index+2]-trace[index],dy=trace[index+3]-trace[index+1];
  const length=Math.hypot(dx,dy)||1;
  return {x:(trace[index]+dx*blend)/100,y:(trace[index+1]+dy*blend)/100,fx:dx/length,fy:dy/length,moving:!!(dx||dy)};
}
export function startRun(course){
  return {course,time:-3,next:1,done:false,trace:course.points[0].map(n=>Math.round(n*100))};
}
export function advanceRun(run,player,dt){
  if(run.done)return;
  run.time+=dt;
  if(run.time<0)return;
  if(run.trace.length<maxTrace&&run.time*10>=run.trace.length/2)run.trace.push(Math.round(player.x*100),Math.round(player.y*100));
  const [x,y]=run.course.points[run.next];
  if(Math.hypot(player.x-x,player.y-y)<=1.02){
    run.next++;
    run.done=run.next===run.course.points.length;
  }
}
export function finishRun(bag,run){
  if(!run.done)return false;
  bag.finished=true;
  const {id,day}=run.course;
  if(id==='daily'&&bag.day!==day){bag.day=day;delete bag.best.daily;delete bag.traces.daily;}
  if(bag.best[id]<=run.time)return false;
  bag.best[id]=run.time;
  if(run.trace.length>=4&&run.time<90)bag.traces[id]=run.trace;
  else delete bag.traces[id];
  return true;
}
