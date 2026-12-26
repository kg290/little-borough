import {canStand,moveActor,routeTo,findFeature} from './world.js';
import {conditions,advanceWeather} from './baner-weather.js';
import {catSpot,flatPlan,furniture,placement,restoreLayout} from './baner-flat-plan.js';
import {flatPainter} from './baner-flat-art.js';

const outfits=['red','teal','gold','violet'];
const outfitName=value=>value==='red'?'Original':value[0].toUpperCase()+value.slice(1);
const channels=['Off','Pune weather','Football','City lights'];
export const seats={sofa:[8.74,4.56,6],dining:[4.25,8.22,3],bistro:[5.42,12.52,6]};
const cats=['Chiku','Miso','Biscuit'];
const hall=x=>x>14;
const outside=y=>y>10.7;

export function createFlat(stop,{flat={},state={},entry,profileName='',save=()=>{},play=()=>{},message=()=>{},
  menu,backdrop,photo,choosePhoto}={}){
  if(!outfits.includes(state.outfit))state.outfit='red';
  flat.layout=restoreLayout(flat.layout);
  flat.room='crosswinds-5b';
  flat.balconyOpen=flat.balconyOpen!==false;
  flat.laundry=flat.laundry!==false;
  for(const id of ['lamp','computer','curtains','meal'])flat[id]=flat[id]===true;
  if(!Number.isInteger(flat.tv)||!channels[flat.tv])flat.tv=0;
  if(!cats.includes(flat.pet))flat.pet=cats[0];
  if(!Number.isInteger(flat.plants)||flat.plants<0||flat.plants>3)flat.plants=1;
  if(!Number.isInteger(flat.food)||flat.food<0||flat.food>3)flat.food=2;
  if(!Number.isSafeInteger(flat.photo))delete flat.photo;
  let door=false,scene=flatPlan(flat.layout,door,flat.balconyOpen);
  const actor={x:scene.spawn[0],y:scene.spawn[1],fx:-1,fy:0};
  let route=[],goal,step=0,moving=false,seat,placing,undo,view;
  const effects={},paint=flatPainter({profileName,backdrop,photo});
  const rebuild=()=>{scene=flatPlan(flat.layout,door,flat.balconyOpen);positionCat();};
  const allowed=(x,y)=>canStand(scene,x,y);
  const feature=id=>scene.features.find(f=>f.id===id);
  function positionCat(){
    const cat=feature('cat'),[x,y,px,py,where]=catSpot(flat,state);
    Object.assign(cat,{x,y,px,py,where});
  }
  positionCat();
  const current=()=>findFeature(scene,actor);
  const changed=(text,sound='bell')=>{save();if(sound)play(sound);return text;};
  const event=(id,duration)=>{effects[id]=(state.t||0)+duration;};
  function label(f){
    if(!f)return '';
    switch(f.id){
      case 'door':return door?'Step inside':f.label;
      case 'curtains':return flat.curtains?'Open the curtains':f.label;
      case 'tv':return flat.tv?'TV · '+channels[flat.tv]:f.label;
      case 'computer':return flat.computer?'Computer · Home desk':f.label;
      case 'chair':return 'Sit in the reading chair';
      case 'balcony':case 'glass':return flat.balconyOpen?'Close balcony doors':'Open balcony doors';
      case 'lamp':return flat.lamp?'Switch off the lamp':'Switch on the lamp';
      case 'rack':return flat.laundry?'Bring in the laundry':f.label;
      case 'cat':return 'Pet '+flat.pet;
      case 'dining':return flat.meal?'Eat your poha':f.label;
      case 'frame':return flat.photo?'Change framed photo':f.label;
      default:return f.label;
    }
  }
  function walkTo(x,y,id){
    seat=null;placing=null;
    const front=door||hall(actor.x)!==hall(x);
    const glass=flat.balconyOpen||outside(actor.y)!==outside(y);
    const next=front!==door||glass!==flat.balconyOpen?flatPlan(flat.layout,front,glass):scene;
    route=routeTo(next,actor,[x,y])||[];
    if(!route.length){goal=null;message('Choose a clear spot on the floor.');return;}
    if(front!==door){door=front;play('door');}
    if(glass!==flat.balconyOpen){flat.balconyOpen=glass;changed('','door');}
    scene=next;positionCat();
    goal=id;
  }
  function visit(id){
    const f=feature(id);
    walkTo(f.x,f.y,id);
  }
  function place(id,at){
    const next=placement(flat.layout,id,at,actor);
    if(!next)return 'That spot is blocked. Keep doors, furniture and walking routes clear.';
    undo=[id,flat.layout[id]];
    flat.layout=next;placing=null;rebuild();
    return changed(furniture[id].title+(at?' placed.':' kept in storage.'));
  }
  function moveMenu(id){
    const {title,slots}=furniture[id];
    const changes=Object.entries(slots).map(([name,pos])=>({
      label:name,detail:'Place here',run:()=>place(id,pos)
    }));
    if(id!=='frame')changes.push({label:'Choose a floor spot',detail:'Tap the floor to place it',run:()=>{
      placing=id;return 'Tap a clear spot. Use the action button to cancel.';
    }});
    if(flat.layout[id])changes.push({label:'Keep in storage',detail:'Restore it from Home at any time',run:()=>place(id,null)});
    menu(title,changes);
  }
  function edit(){
    const rows=Object.keys(furniture).map(id=>({label:furniture[id].title,
      detail:flat.layout[id]?'Move or store':'Restore from storage',run:()=>moveMenu(id)}));
    if(undo)rows.push({label:'Undo last move',detail:furniture[undo[0]].title,run:()=>{
      const prior=undo,result=place(...prior);
      if(undo!==prior)undo=null;
      return result;
    }});
    menu('Arrange furniture',rows);
  }
  function home(){
    if(!menu)return;
    placing=null;goal=null;route=[];moving=false;seat=null;
    positionCat();
    const areas=[...new Set(scene.features.map(f=>f.area))];
    const skip=outside(actor.y)?'balcony':'glass';
    const details={
      'Front hall':'Front door, bell, lift and stairs','Kitchen':'Chai, fridge and poha',
      'Lounge & desk':'TV, sofa, computer and books','Bedroom & bathroom':'Rest, dress and shower',
      'Balcony':'Sliding doors, garden, laundry and '+flat.pet
    };
    const rows=areas.map(area=>({label:area,detail:details[area],run:()=>menu(area,
      scene.features.filter(f=>f.area===area&&f.id!==skip)
        .map(f=>({label:label(f),detail:f.where||'Walk here',run:()=>visit(f.id)})))}));
    rows.push({label:'Arrange furniture',detail:'Chair, lamp, picture frame and storage',run:edit});
    menu('Crosswinds · Flat 5B',rows);
  }
  function hang(){
    if(!choosePhoto)return 'Take a photograph with the phone camera first.';
    choosePhoto(id=>{
      if(Number.isSafeInteger(id)){
        flat.photo=id;message(changed('Your photograph is in the frame.'));
      }
    });
  }
  function interact(){
    route=[];moving=false;goal=null;
    if(placing){placing=null;return 'Move cancelled.';}
    if(seat){seat=null;return 'Back on your feet.';}
    const f=current();
    if(!f)return 'Use Home to walk to a room.';
    const id=f.id;
    switch(id){
      case 'stairs':return 'exit';
      case 'lift':play('lift-arrive');return 'exit';
      case 'door':walkTo(11.65,5.43);return 'Welcome home · Flat 5B';
      case 'doorInside':walkTo(15,5.35);return 'Lift or stairs to the street.';
      case 'bell':event('bell',1.3);play('bell');return '5B · '+(profileName||'Your home');
      case 'lamp':
        flat.lamp=!flat.lamp;return changed(flat.lamp?'Reading lamp on.':'Reading lamp off.');
      case 'curtains':
        flat.curtains=!flat.curtains;positionCat();return changed(flat.curtains?'Curtains drawn.':'Curtains open.');
      case 'balcony':case 'glass':
        if(actor.y>10.36&&actor.y<11.05)return 'Step away from the sliding door.';
        flat.balconyOpen=!flat.balconyOpen;rebuild();
        return changed(flat.balconyOpen?'Balcony open · Listen to the street.':'Balcony closed.','door');
      case 'bed':
        state.time=7.25;advanceWeather(state,0,0);event('wake',1);
        return changed('Good morning · 7:15 am');
      case 'shower':event('shower',5);play('pickup');return 'The shower runs for a few seconds.';
      case 'mirror':event('mirror',3);return 'Mirror · '+(profileName||'At home')+' · '+outfitName(state.outfit||'red').toLowerCase()+' outfit';
      case 'wardrobe':
        if(menu)return menu('Wardrobe',outfits.map(value=>({label:outfitName(value),selected:state.outfit===value,
          detail:state.outfit===value?'Wearing':'Change outfit',run:()=>{state.outfit=value;return changed('Outfit · '+outfitName(value));}})));
        state.outfit=outfits[(outfits.indexOf(state.outfit)+1)%outfits.length];return changed('Outfit · '+state.outfit);
      case 'frame':return hang();
      case 'computer':{
        flat.computer=true;save();
        const weather=conditions(state);
        if(!menu)return 'Desk on · '+weather.temperature+'°C';
        const options=[
          {label:'Check the weather',detail:'Local conditions',run:()=>weather.sky+' · '+weather.temperature+' °C'},
          {label:'Arrange furniture',detail:'Open the floor plan',run:edit},
          {label:'Switch off',detail:'Power down the monitor',run:()=>{flat.computer=false;return changed('Computer off.');}}
        ];
        if(flat.layout.frame)options.splice(1,0,{label:'Frame a photo',detail:'From your Gallery',run:hang});
        return menu('Home desk',options);
      }
      case 'tv':
        flat.tv=(flat.tv+1)%channels.length;return changed('TV · '+channels[flat.tv]);
      case 'books':
        if(menu)return menu('Take down a book',[
          {label:'A short walk',detail:'Baner field notes',run:()=> 'Cross the rear lane for the kiosk. Walk past Biz Bay to reach Gate 3.'},
          {label:'The kitchen notebook',detail:'Kanda poha',run:()=> 'Rinse the poha and temper mustard seeds, curry leaves, peanuts and onion.'}
        ]);
        return 'The shelf holds a guide to Baner and a recipe notebook.';
      case 'kettle':
        event('tea',5);effects.tasting={kind:'cup',start:state.t||0};play('pickup');return 'Masala chai · Ginger and cardamom.';
      case 'fridge':
        event('fridge',2.5);
        if(flat.food===3)return 'Fridge full · Three portions ready to cook.';
        ++flat.food;return changed('Ingredients stored · '+flat.food+' / 3 portions','door');
      case 'stove':
        if(flat.meal)return 'Your poha is waiting at the table.';
        if(!flat.food)return 'Get more ingredients from the fridge.';
        flat.food--;flat.meal=true;event('stove',5);
        return changed('Poha ready · Take a seat at the table.','pickup');
      case 'rack':
        flat.laundry=!flat.laundry;
        return changed(flat.laundry?(state.rain?'The clothes are getting wet.':'Clothes drying on the balcony.'):'Laundry brought in.');
      case 'garden':
        event('water',2);flat.plants=Math.min(3,flat.plants+1);return changed('Watered the balcony garden.');
      case 'cat':
        event('purr',3);
        if(menu)return menu(flat.pet+' · Your cat',[
          {label:'Scratch behind the ears',detail:'Pet '+flat.pet,run:()=>{event('purr',4);play('pickup');return flat.pet+' starts purring.';}},
          ...cats.filter(name=>flat.pet!==name).map(name=>({label:'Call the cat '+name,detail:'Save name',run:()=>{flat.pet=name;return changed('Meet '+name+'.');}}))
        ]);
        return flat.pet+' starts purring.';
      case 'chair':case 'sofa':case 'bistro':case 'dining':
        seat=id;
        if(id==='dining'&&flat.meal){
          flat.meal=false;effects.tasting={kind:'poha',start:state.t||0};return changed('A warm bowl of poha.','pickup');
        }
        return id==='bistro'?'A balcony seat overlooking Baner.':'Take a moment to relax.';
    }
  }
  function tick(dt,dx,dy,sprint){
    const manual=dx||dy;
    if(manual){route=[];goal=null;}
    if(goal!=='cat'&&!(effects.purr>state.t))positionCat();
    let left=Math.min(dt,.1)*(sprint?4.8:3.1);moving=false;
    while(left>.0001&&(manual||route.length)){
      if(!manual){dx=route[0][0]-actor.x;dy=route[0][1]-actor.y;}
      const d=Math.hypot(dx,dy);
      if(!manual&&d<.001){route.shift();continue;}
      if(!d)break;
      seat=null;actor.fx=dx/d;actor.fy=dy/d;
      const stride=Math.min(left,.1,manual?Infinity:d);
      const moved=moveActor(actor,actor.fx*stride,actor.fy*stride,allowed);
      if(moved<.0001){route=[];break;}
      step+=moved*4.5;left-=stride;moving=true;
    }
    if(!route.length&&!manual)goal=null;
    if(door&&(actor.x>14.78||actor.x<12.75)&&(!route.length||hall(route.at(-1)[0])===hall(actor.x))){
      door=false;rebuild();play('door');
    }
    if(effects.tasting&&(state.t-effects.tasting.start>=3||moving))effects.tasting=null;
  }
  function tap(x,y){
    if(!view)return;
    const {pick,ground}=view;
    const [a,b]=ground(x,y);
    if(placing){
      const {w,d}=furniture[placing];
      message(place(placing,[Math.round((a-w/2)*4)/4,Math.round((b-d/2)*4)/4]));
      return;
    }
    const id=pick(x,y);
    if(id&&feature(id))visit(id);
    else if(a>=0&&b>=0&&a<18&&b<14.5)walkTo(a,b);
  }
  function player(){
    const [x,y,z]=seat==='chair'?[flat.layout.chair[0]+.65,flat.layout.chair[1]+.83,6]:
      seats[seat]||[actor.x,actor.y,0];
    return {...actor,x,y,z,step,moving,seated:!!seat,
      ...(seat?{fx:0,fy:seat==='dining'?-1:1}:{})};
  }
  return {
    name:stop.name+' · Flat 5B',entry,exitDoor:'front-door',floor:0,floors:1,destinations:['Flat 5B'],outdoors:false,
    get player(){return player();},
    canWalk:allowed,
    correct(x,y){if(!seat&&allowed(x,y)){actor.x=x;actor.y=y;}},
    get balconyOpen(){return flat.balconyOpen||outside(actor.y);},
    get atExit(){return !placing&&!seat&&['stairs','lift'].includes(current()?.id);},
    get prompt(){return placing?'Cancel move':seat?'Stand up':label(current());},
    tick,tap,interact,menu:home,
    describe:(x,y)=>view&&!placing?label(feature(view.pick(x,y))):'',
    draw(canvas,s){
      view=paint(canvas,s,{flat,door,scene,effects,player:player(),placing,cat:feature('cat'),
        target:goal?feature(goal):null});
    },
    nextFloor:()=>stop.name,goTo:()=>stop.name
  };
}
