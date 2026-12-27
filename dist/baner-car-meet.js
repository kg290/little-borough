import {paintTraffic,liveries} from './baner-traffic.js';
import {vehicles,carModels} from './baner-vehicles.js';
export const carMeet={id:'car-meet',name:'Pride Gateway car meet',subtitle:'Six bays opposite Amar',approach:[-60,30],pos:[-60,30]};
export const meetBay=i=>[-68.5+i*3.1,33.8+i*1.16];

export function paintMeet(c,p,s,add,visible){
  if(!s.showcase)return false;
  const street=!!add.vehicle;
  // One row of six already-marked bays. Keep the aisle clear and return
  // the space to the driver when they join the road.
  for(let i=0;i<6;i++){
    const [x,y]=meetBay(i),owner=s.showcase[i];
    if(!visible(x,y,72))continue;
    if(owner&&owner.mode!=='car'){
      const project=street?p:(a,b,z)=>[...p(a,b,z*1.7),100+x+y-a-b];
      const model=owner.model||'sedan';
      add(x,y,()=>paintTraffic(c,project,x,y,.39,-1,'car',vehicles[model].id,s.night,null,
        {model,speed:0,turn:0,distance:0,t:s.t,paint:owner.paint,showcase:true},s.rain),true);
    }
    const [u,v,d]=p(x+.7,y-2.7);
    if(street&&(d<3||d>65))continue;
    const color=owner?liveries[owner.paint]?.[2]||'#ffc756':'#688b84';
    add(x+.7,y-2.7,()=>{
      c.save();c.translate(Math.round(u),Math.round(v));
      c.fillStyle='#232e34';c.fillRect(-5,-14,11,14);c.fillStyle=color;c.fillRect(-4,-13,9,3);
      c.fillStyle='#fff4d5';c.textAlign='center';c.font='bold 7px sans-serif';c.fillText(i+1,.5,-3);
      c.restore();
    });
    if(owner&&s.night>.2)add.light?.(x,y,3.1,color,.45);
  }
  const [a,b,depth]=p(-70.8,30.8);
  if(street&&depth<10)return true;
  add(-70.8,30.8,()=>{
    c.save();c.translate(Math.round(a),Math.round(b));
    c.fillStyle='#162931';c.fillRect(-15,-35,31,22);c.fillRect(-1,-14,3,14);
    c.fillStyle='#ffc56c';c.fillRect(-14,-34,29,3);c.fillRect(-14,-17,29,2);
    c.fillStyle='#fff0cd';c.font='bold 6px sans-serif';c.textAlign='center';
    c.fillText('PUNE',0,-24,26);c.fillText('MEET',0,-18,26);c.restore();
  });
  return true;
}
export function swatches(game,changed){
  const {s,el,body,button}=game;
  const group=el('div','',body,'garage-colors');
  const title=el('small','',group);
  const row=el('div','',group);
  function refresh(){
    title.textContent='Car colour · '+liveries[s.carPaint][0];
    Array.from(row.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.carPaint)));
  }
  liveries.forEach(([name,,color],i)=>{
    const b=button('',()=>{s.carPaint=i;refresh();changed();},row);
    b.setAttribute('aria-label',name);b.style.setProperty('--finish',color);b.title=name;
  });
  refresh();
}

export function garage(game,drive){
  const {s,el,sheet,body,button,save}=game;
  sheet('Garage','garage');
  const grid=el('div','',body,'garage-grid');
  grid.setAttribute('role','group');grid.setAttribute('aria-label','Car model');
  const choices=carModels.map(([id,name,detail])=>{
    const b=button('',()=>{s.carModel=id;refresh();save();},grid);
    b.setAttribute('aria-label',name);
    const canvas=el('canvas','',b);
    canvas.width=136;canvas.height=68;
    canvas.setAttribute('aria-hidden','true');
    el('strong',name,b);
    const v=vehicles[id];
    el('small',Math.round(v.top*3.6)+' km/h',b);
    return {b,id,name,v,canvas,detail};
  });
  const hint=el('p','',body,'detail');
  hint.setAttribute('role','status');
  swatches(game,()=>{refresh();save();});
  const go=button('',drive,body,'gold');
  function refresh(){
    for(const {b,id,name,v,canvas,detail} of choices){
      const selected=id===s.carModel;
      b.setAttribute('aria-pressed',String(selected));
      if(selected){
        hint.textContent=detail;
        go.textContent=(s.drive?.model===id?'Resume':'Drive')+' '+name;
      }
      const c=canvas.getContext('2d');
      c.clearRect(0,0,canvas.width,canvas.height);
      c.fillStyle=selected?'#5b382b33':'#4430442b';
      c.beginPath();c.ellipse(67,48,51,12,.095,0,2*Math.PI);c.fill();
      const project=(x,y,z=0)=>[68+19*x-9*y,45+3.8*x+7.8*y-15*z,28-x-2*y];
      paintTraffic(c,project,0,0,1,0,'car',v.id,0,null,
        {model:id,speed:0,turn:0,distance:0,t:0,paint:s.carPaint,showcase:true});
    }
  }
  refresh();
}
