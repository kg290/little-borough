import {iso,noise,pix,line,poly,plane,propLayer} from './district-props.js';
import {drawRoomSurroundings} from './room-surroundings.js';
import {screenLayer} from './screens.js';
import {drawDeckBackdrop} from './terrace-details.js';

// These doors do not replace the building entrance. Returning from a balcony
// keeps the old street doorway so the apartment still exits at its own address.
const decks=[
  {id:'balcony',name:'Mending Flat balcony',from:'home',door:[8.84,9.42],size:[10,5],accent:'#8e5746',address:[4,6]},
  {id:'aerie',name:'Alder rooftop garden',from:'alderLoft',door:[5.95,9.38],size:[15,12],accent:'#537964',address:[60,7]},
  {id:'veranda',name:'Juniper balcony',from:'cafeLoft',door:[6.22,9.35],size:[13,7],accent:'#9c674c',address:[44,7]}
];
export const lots=[
  {id:'sunbeam',name:'Sunbeam Arcade',x:80.65,y:-3.44,opens:4,size:[14,11],accent:'#684970',sign:'ARCADE',trim:'#ffb184'},
  {id:'haven',name:'Paws on the Pier',x:90.58,y:-3.44,opens:3,size:[14,10],accent:'#456c68',sign:'PAWS',trim:'#fbdf90'}
];
export const lotSolids=lots.map(l=>[l.x,l.y,l.x+4.56,l.y+3.02]);
export function lotDoors(day){
  return lots.map(l=>({id:l.id+'-door',x:l.x+2.24,y:l.y+3.8,target:l.id,landing:terraces[l.id].spawn,
    action:day>=l.opens?'travel':'inspect',label:day>=l.opens?'Enter '+l.name:'Read the construction sign',noteTitle:l.name,
    text:l.name+' opens on day '+l.opens+'. '+(day===1?'The foundation has just set.':'The builders are fitting the new frontage.')}));
}
export const roomExtras={
  home:[{id:'tv',x:5.25,y:2.25,display:[5.52,3.04,20],action:'screen',device:'tv',label:'Watch television'},
    {id:'pc',x:7.87,y:4.12,display:[9.45,3.47,15],action:'screen',device:'pc',label:'Use the computer'}],
  cinema:[{id:'cabinet',x:10.53,y:3.91,display:[10.65,2.57,0],action:'screen',device:'arcade',label:'Play Lantern Run'}],
  reading:[{id:'terminal',x:6.34,y:2.59,display:[5.52,.85,25],action:'screen',device:'pc',label:'Use the library computer'}]
};
for(const d of decks)(roomExtras[d.from]??=[]).push({id:'outside-'+d.id,x:d.door[0],y:d.door[1],action:'travel',target:d.id,label:'Step onto '+d.name,landing:[d.size[0]/2,1.9]});
export function roomExtraLayers(id,state){
  const layers=[];
  for(const f of roomExtras[id]||[]){
    if(f.device){
      layers.push(screenLayer(...f.display,f.device,state));
    }else{
      layers.push({depth:-500,draw(g,p){
        const [x,y]=p(f.x,f.y);
        for(let j=0;j<2;j++){
          line(g,[x-6,y-4+j*3],[x,y+j*3],'#fff1bd');line(g,[x,y+j*3],[x+6,y-4+j*3],'#fff1bd');
        }
      }});
    }
  }
  return layers;
}
function deck(spec){
  const {id,name,from,size:[w,d],accent}=spec;
  const onRoof=id==='aerie',game=id==='sunbeam',pets=id==='haven',small=id==='balcony';
  const scenery=[],solids=[],features=[],machines=[];
  const exitX=w*.5;
  const street=!from;
  features.push({id:'back',action:'travel',x:exitX,y:.86,target:from||'court',landing:spec.door||[spec.x+2.24,spec.y+3.93],
    label:street?'Return to street':'Go back inside'});
  const add=(kind,x,y,width,depth,v=0)=>{
    scenery.push({kind,x,y,v,sort:(width+depth)*.42});
    if(width)solids.push([x,y,x+width,y+depth]);
  };
  function seat(x,y){
    add('bench',x,y,1.72,.53);
    features.push({id:'seat-'+x,x:x+.81,y:y+1.05,action:'sit',label:'Sit and watch the skyline',seat:[x+.81,y+.3,5],seatFacing:[0,1],seatDepth:x+y+.94,text:'Buses turn at the crossing far below. A light comes on across the rooftops.'});
  }
  function machine(x,y,device,label){
    solids.push([x-.69,y-.58,x+.69,y+.43]);machines.push([x,y,device]);
    features.push({id:'game-'+machines.length,x,y:y+1.07,display:[x,y,0],action:'screen',device,label});
  }
  const pot=(x,y,v)=>add('planter',x,y,1.6,.65,v);
  const lamp=(x,y)=>add('lamp',x,y,.19,.19);
  if(game){
    machine(1.85,1.6,'arcade','Play Lantern Run');machine(4.1,1.6,'catch','Play Star Catch');
    machine(9.92,1.6,'pc','Use the pixel studio');machine(12.15,1.6,'tv','Tune the television');
    add('kiosk',.8,5.55,1.52,1.1,1);add('cafeSet',10,6.15,1.44,.85);
    add('festoon',1.25,4.12,0,0);add('festoon',8.2,4.12,0,0);
    pot(1.14,9.32,2);pot(11.26,9.32,0);seat(5.03,8.34);lamp(12.98,5.55);
    features.push({id:'radio',x:1.61,y:7.3,action:'listen',label:'Play the rooftop radio'});
  }else if(pets){
    pot(.67,.82,0);pot(11.18,.82,1);seat(9.8,2.58);seat(1.09,7.13);
    add('kiosk',2.82,1.24,1.48,1.12);add('gardenBed',10.29,7.06,2.4,1.13,1);
    add('arch',5.22,7.76,0,0);lamp(12.9,4.56);
    features.push({id:'adopt',x:3.42,y:2.97,action:'adopt',label:'Meet the animals'});
  }else if(onRoof){
    add('yardhouse',.48,.48,3.71,2.11,2);
    for(let j=0;j<3;j++)for(const x of [.69,11.24])add('gardenBed',x,4.45+j*2.16,2.39,1.14,j);
    add('fountain',7.55,5.85,0,0);solids.push([6.55,4.88,8.54,6.83]);
    pot(9.88,.69,1);pot(12,.66,3);seat(5.23,9.12);seat(9.07,9);
    lamp(4.24,4.24);lamp(10.31,4.27);add('festoon',5.12,3.03,0,0);
    features.push({id:'view',x:7.51,y:10.94,label:'Look over the city',action:'look'});
    features.push({id:'herbs',x:2.2,y:3.35,label:'Check the seedlings',action:'inspect',text:'A neat row of lemon trees is soaking up the last heat of the day.'});
  }else{
    seat(.85,1.46);pot(w-2.34,.86,2);pot(.8,d-1.04,0);lamp(w-.58,d-1.02);
    if(!small){add('cafeSet',8.6,3.28,1.34,.88);add('festoon',3.73,1.12,0,0);pot(2.8,d-1.08,1);}
    features.push({id:'view',x:w*.55,y:d-.66,label:'Look over the city',action:'look'});
  }
  const scene={id,name,bounds:[0,0,w,d],openAir:true,spawn:[exitX,1.9],spawnFacing:[0,1],solids,features,
    address:spec.address||[spec.x,spec.y],surround:'rooftops'};
  scene.lights=scenery.filter(o=>o.kind==='lamp').map(({x,y})=>({x,y,height:35,radius:26}));
  scene.glows=[[exitX,0,30,game?'#ff429a':pets?'#4ce6de':'#ffaf50']];
  for(const [x,y,kind] of machines){
    scene.glows.push([x,y,36,{arcade:'#ff3589',catch:'#ff9955',pc:'#4ae4bf',tv:'#65aaff'}[kind]]);
  }
  for(const o of scenery){
    if(o.kind==='kiosk')scene.glows.push([o.x+.69,o.y+.89,17,'#ff9746']);
    if(o.kind==='fountain')scene.glows.push([o.x,o.y,6,'#22d3f6']);
    if(o.kind==='festoon')for(let i=1;i<14;i+=3){
      scene.glows.push([o.x+i*4.6/14,o.y,28-Math.sin(i/14*Math.PI)*5,i%2?'#ff638d':'#ffd855',9]);
    }
  }
  scene.drawGround=(g,p,state)=>{
    drawRoomSurroundings(g,p,state,scene);
    const [ox,oy]=p(0,0);g.save();g.translate(ox,oy);
    const front=iso(w,d),L=iso(0,d),R=iso(w,0);
    for(const [a,b,shade] of [[L,front,'#915e49'],[front,R,'#66493f']]){
      poly(g,[a,b,[b[0],b[1]+180],[a[0],a[1]+180]],shade);
      for(let j=6;j<170;j+=33){
        line(g,[a[0],a[1]+j],[b[0],b[1]+j],'#382e30');
        line(g,[a[0],a[1]+j+1],[b[0],b[1]+j+1],'#d49663');
        for(let k=8;k<b[0]-a[0]-11;k+=30){
          const x=a[0]+k,y=a[1]+(b[1]-a[1])*k/(b[0]-a[0])+j+5;
          pix(g,x,y,14,21,'#493739');pix(g,x+1,y+1,12,18,state.time>=18||state.time<6?'#fbd187':'#68878a');
          pix(g,x+6,y,2,20,'#523e35');pix(g,x,y+8,14,2,'#674a37');pix(g,x-1,y+20,16,2,'#c7956e');
        }
      }
    }
    plane(g,0,0,w,d,0,'#856951');
    for(let x=0;x<w;x++)for(let y=0;y<d;y++){
      const n=noise(x,y,9);
      plane(g,x,y,.98,small?.46:.97,0,game?((x+y)%2?'#746474':'#8c7982'):pets&&x>3&&x<w-4&&y>2&&y<7?'#91ae6e':n>.55?'#cba47c':'#d2b089');
      if(small)plane(g,x,y+.5,.98,.46,0,n>.35?'#cca177':'#deb785');
      const a=iso(x+.26,y+.56);pix(g,...a,2,1,'#634a3c45');
      if(game){
        if((x+y)%2)plane(g,x+.42,y+.42,.16,.16,0,'#fdba9b');
        if(y===4||y===8)plane(g,x+.08,y+.07,.85,.09,0,y===4?'#ef6989':'#50e5cf');
      }else if(pets&&x>3&&x<w-4&&y>2&&y<7){
        for(let k=0;k<6;k++){
          const [a,b]=iso(x+noise(x+k,y),y+noise(k,y+x,7));
          pix(g,a,b,3,1,'#508849');pix(g,a+1,b-1,1,1,k?'#b2d767':'#fff3b4');
        }
      }else{
        line(g,iso(x+.07,y+.09),iso(x+.46+n*.42,y+.09),'#fee4b16b');
        if(n<.5)line(g,iso(x+.1,y+.24),iso(x+.1,y+.43),'#9670544c');
      }
    }
    plane(g,exitX-1,.16,2,1,0,accent);
    for(let j=0;j<5;j++)plane(g,exitX-.87+j*.38,.21,.12,.92,0,'#e7bd86');
    for(const [x,y,dx,dy] of [[0,0,w,0],[0,0,0,d]]){
      for(let i=0;i<Math.max(dx,dy);i++)line(g,iso(x+(dx?i:0),y+(dy?i:0)),iso(x+(dx?i:0),y+(dy?i:0),15),'#364e4a');
      for(const z of [3,13,14,15])line(g,iso(x,y,z),iso(dx,dy,z),z===15?'#f9d493':'#3f5551');
    }
    drawDeckBackdrop(g,spec,state);
    g.restore();
  };
  scene.layers=(p,state)=>{
    const list=scenery.map(o=>propLayer(p,state,o));
    for(const [x,y,k] of machines){
      const layer=screenLayer(x,y,0,k,state);
      list.push({depth:layer.depth,draw:g=>layer.draw(g,p)});
    }
    list.push({depth:exitX-.12,draw(g){
      const [x,y]=p(exitX,0);g.translate(x,y);
      for(let i=-18;i<=18;i++){
        const j=i*.5;
        pix(g,i,j-48,1,48,Math.abs(i)>14?'#52362d':i<1?'#5b8780':'#476963');
        pix(g,i,j-51,1,5,accent);pix(g,i,j-51,1,1,'#fbd08e');
        if(Math.abs(i)<12){pix(g,i,j-40,1,21,'#99c2bc');pix(g,i,j-39,1,6,'#bad7c9');}
      }
      for(const z of [11,15,28,42])line(g,[-12,-6-z],[12,6-z],'#30454a');
      for(const x of [-11,-5,0,6,11])line(g,[x,x*.5-42],[x,x*.5-18],'#2e4b53');
      line(g,[-11,-27],[-4,-35],'#ddfceca0');line(g,[1,-20],[10,-30],'#ddfceca0');
      pix(g,8,-12,3,3,'#ffcf60');
    }});
    list.push({depth:w+d+1,draw(g){
      g.globalAlpha*=.83;
      for(const [dx,dy] of [[w,0],[0,d]]){
        for(let j=0;j<=dx+dy;j++){
          const x=dx?j:w,y=dy?j:d;
          line(g,p(x,y),p(x,y,10),'#3c4b42');line(g,p(x+.05,y),p(x+.05,y,10),'#b4aa83');
        }
        for(const z of [1,8,9,10])line(g,p(w-dx,d-dy,z),p(w,d,z),z===10?'#f0c990':'#364743');
      }
    }});
    return list;
  };
  return scene;
}
export const terraces=Object.fromEntries([...decks,...lots].map(spec=>[spec.id,deck(spec)]));
