import {canStand,moveActor,routeTo} from './world.js';
import {pix,line} from './district-props.js';
import {coastMode} from './coast.js';

export const pets=[
  ['miso','Miso','cat',62.36,11.98,'#e29447'],
  ['pip','Pip','dog',14.58,13.38,'#b87344'],
  ['bean','Bean','dog',-68.43,21.94,'#f1dbaf'],
  ['fig','Fig','cat',91.3,18.46,'#71788a'],
  ['plum','Plum','cat',36.84,15.28,'#e9d7b6']
].map(([id,name,kind,x,y,color])=>({id,name,kind,x,y,color}));

export function restorePet(data){
  return pets.some(p=>p.id===data?.id)?{id:data.id,following:data.following!==false}:null;
}
function animalLayer(a,state,friend){
  const {x,y,spec}=a;
  return {depth:x+y+.035,draw(g,p){
    const [u,v]=p(x,y);
    g.save();g.translate(Math.round(u),Math.round(v));g.scale(a.side,1);
    const cat=spec.kind==='cat',fur=spec.color,t=state.reduced?0:state.t;
    const step=a.walking?Math.round(Math.sin(t*17)):0;
    const ink='#413331',light='#fff2c9';
    const swimming=a.scene==='coast'&&coastMode({player:a})==='Swim';
    if(swimming){
      const bob=Math.round(Math.sin(t*5));
      pix(g,-9,bob,20,2,'#347a8c');pix(g,-6,bob,18,1,'#b9f2df');
      pix(g,-10,bob-2,4,1,'#f2ffef');pix(g,2,bob+2,6,1,'#c4f5ed');
      g.translate(-3,6+bob);
    }else{
      pix(g,-9,-1,18,3,'#242a3850');pix(g,-6,-8,12,7,ink);
      pix(g,-5,-8,10,6,fur);pix(g,-3,-3,7,1,light);
      for(const k of [-1,1])pix(g,k*4+step*k,-3,2,4,ink);
      const s=Math.round(Math.sin(t*4)*2);
      line(g,[-6,-5],[-10,-8+s],ink);line(g,[-6,-6],[-10,-9+s],fur);
      if(cat){pix(g,-10,-13+s,2,5,fur);pix(g,-10,-14+s,2,2,ink);}
    }
    pix(g,2,-13,9,8,ink);pix(g,3,-12,7,6,fur);
    if(cat){for(const j of [2,8]){pix(g,j,-15,3,4,ink);pix(g,j+1,-14,1,3,'#ef9e85');}}
    else{pix(g,1,-12,3,6,'#693b2e');pix(g,8,-9,5,3,light);pix(g,12,-9,2,2,ink);}
    pix(g,8,-11,1,2,ink);pix(g,4,-6,5,1,friend?'#fc5145':'#468a8e');
    if(friend&&!swimming)pix(g,7,-5,2,2,'#ffce50');
    g.restore();
  }};
}
export function createCompanions(state){
  const animals=pets.map((spec,i)=>({spec,side:1,scene:'',x:0,y:0,next:i*.62,route:[]}));
  const active=(a,id)=>a.spec.id===state.pet?.id?(state.pet.following?id===state.scene:id==='home'):
    id==='court'||id==='haven';
  function step(floor,dt,meetingPet){
    for(const [i,a] of animals.entries()){
      const mine=a.spec.id===state.pet?.id,follow=mine&&state.pet.following;
      if(!active(a,floor.id)||state.boat.riding||state.metro.riding)continue;
      if(a.spec.id===meetingPet&&a.scene===floor.id){a.walking=false;a.next=state.t+2;a.route=[];continue;}
      const home=floor.id==='court'?[a.spec.x,a.spec.y]:floor.id==='home'?[4.76,7.25]:[2.3+i*2.3,5.5];
      const [x,y]=follow?[state.player.x,state.player.y]:home;
      const clear=(u,v)=>canStand(floor,u,v,.14);
      if(a.scene!==floor.id||a.follow!==follow||Math.hypot(x-a.x,y-a.y)>10){
        a.scene=floor.id;a.follow=follow;a.route=[];a.next=0;
        [a.x,a.y]=[[x-.71,y+.47],[x+.65,y-.48],[x,y],[x,y-.91],[x+1,y]].find(p=>clear(...p))||floor.spawn;
      }
      if(state.t>=a.next){
        a.next=state.t+(follow?.36:3+i*.37);
        const phase=state.t*.72+i*2.3;
        const goal=follow?[x,y]:[x+Math.cos(phase)*1.48,y+Math.sin(phase)*1.45];
        if(clear(...goal))a.route=routeTo(floor,a,goal,clear)||[];
      }
      a.walking=false;
      if(!a.route.length||follow&&Math.hypot(a.x-x,a.y-y)<1.04)continue;
      const [tx,ty]=a.route[0],dx=tx-a.x,dy=ty-a.y,d=Math.hypot(dx,dy);
      if(d<.08){a.route.shift();continue;}
      const k=Math.min(1,dt*(follow?5.8:1.25)/d);
      a.walking=moveActor(a,dx*k,dy*k,clear)>.001;
      if(Math.abs(dx-dy)>.01)a.side=dx>dy?1:-1;
    }
  }
  function local(id){
    return animals.filter(a=>a.scene===id&&active(a,id)&&!state.metro.riding&&!state.boat.riding);
  }
  function features(){
    return local(state.scene).map(a=>{
      const {id,name,kind}=a.spec;
      return {id:'pet-'+id,pet:id,x:a.x,y:a.y,action:'adopt',range:1.7,label:(id===state.pet?.id?'Pet ':'Befriend ')+name+' the '+kind};
    });
  }
  function layers(visual){
    return local(visual.scene).map(a=>animalLayer(a,visual,a.spec.id===state.pet?.id));
  }
  return {step,features,layers};
}
