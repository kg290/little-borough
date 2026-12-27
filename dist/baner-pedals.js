const keys=[
  ['horn','Horn','Horn','M1 6h4V5h2V4h2V2h2v12H9v-2H7v-1H5v3H3v-4H1zm12-1h2v6h-2z'],
  ['look','Rear','Look behind','M6 1h4v2h4v1h1v7h-1v1H2v-1H1V4h1V3h4zm-3 4v5h10V5zm3 1h5v2H8v1H6z'],
  ['left','','Steer left','M7 1h3v3H8v2h7v4H8v2h2v3H7v-2H5v-2H3V9H1V7h2V5h2V3h2z'],
  ['right','','Steer right','M9 1H6v3h2v2H1v4h7v2H6v3h3v-2h2v-2h2V9h2V7h-2V5h-2V3H9z'],
  ['hand','H-brake','Handbrake','M7 2h2v7H7zm0 9h2v3H7zM3 2h2v2H3v8h2v2H3v-2H1V4h2zm8 0h2v2h2v8h-2v2h-2v-2h2V4h-2z'],
  ['brake','Brake','Brake and reverse','M2 2h12v2H2zm4 4h4v4h4v2h-2v1h-2v2H6v-2H4v-1H2v-2h4z'],
  ['gas','Gas','Accelerate','M6 1h4v2h2v1h2v2h-4v4H6V6H2V4h2V3h2zm-4 11h12v2H2z']
];

export function createPedals({s,hud,horn,look}){
  const doc=hud.ownerDocument,group=doc.createElement('div'),controls={};
  group.id='pedals';
  group.setAttribute('role','group');
  group.setAttribute('aria-label','Driving controls');
  hud.append(group);
  let vehicle=null,automatic=false,powered=false,applied=false;
  const held=name=>controls[name].sources.size>0;
  function mark(name){
    const {button,text,label,caption}=controls[name];
    const cycle=s.drive?.model==='bike';
    const auto=name==='gas'&&automatic;
    const active=auto?powered:held(name);
    button.setAttribute('aria-pressed',String(active));
    if(name==='gas')text.textContent=auto?(active?'Stop':'Start'):cycle?'Pedal':caption;
    if(name==='horn')text.textContent=cycle?'Bell':caption;
    const bikeName=cycle&&({gas:'Pedal',brake:'Brake',horn:'Ring bell'})[name];
    button.title=auto?text.textContent+' automatic acceleration':bikeName||label;
    button.setAttribute('aria-label',button.title);
  }
  function coast(){
    if(!powered)return;
    powered=false;mark('gas');
  }
  function press(name,source){
    if(!vehicle||vehicle!==s.drive||s.passenger)return;
    const first=!held(name);
    controls[name].sources.add(source);
    if(!first)return;
    if(name==='gas'&&automatic){
      powered=!powered&&!held('brake')&&!held('hand');
      applied=false;
    }
    if(name==='brake'||name==='hand'){
      coast();
      lift('gas','activation');
    }
    if(name==='look')look(true);
    if(name==='horn')horn();
    mark(name);
  }
  function lift(name,source,cancel=false){
    if(!controls[name].sources.delete(source))return;
    if(cancel)coast();
    if(held(name))return;
    if(name==='look')look(false);
    mark(name);
  }
  for(const [name,caption,label,path] of keys){
    const button=doc.createElement('button'),text=doc.createElement('span');
    button.id='pedal-'+name;
    button.type='button';
    button.innerHTML='<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="'+path+'"/></svg>';
    text.textContent=caption;
    if(caption)button.append(text);
    group.append(button);
    controls[name]={button,text,label,caption,sources:new Set()};
    // Each finger owns its key until lifted, even when it strays off the button.
    button.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      press(name,e.pointerId);
    };
    button.onpointerup=e=>lift(name,e.pointerId);
    button.onpointercancel=button.onlostpointercapture=e=>lift(name,e.pointerId,true);
    button.oncontextmenu=e=>e.preventDefault();
    button.onkeydown=button.onkeyup=e=>{
      if(e.key!==' '&&e.key!=='Enter')return;
      e.preventDefault();e.stopPropagation();
      if(e.type==='keyup')lift(name,'key');
      else if(!e.repeat)press(name,'key');
    };
    button.onblur=()=>lift(name,'key');
    button.onclick=e=>{
      // Screen readers can activate buttons without a pointer or key event.
      if(e.detail||e.pointerType)return;
      if(held(name))lift(name,'activation');
      else{
        press(name,'activation');
        if(name==='horn'||name==='gas'&&automatic)lift(name,'activation');
      }
    };
    mark(name);
  }
  function release(){
    const rear=held('look');
    powered=false;
    for(const [name] of keys){controls[name].sources.clear();mark(name);}
    if(rear)look(false);
  }
  function refresh(){
    const driver=s.passenger?null:s.drive;
    if(driver!==vehicle||automatic!==!!s.autoAccelerate){
      vehicle=driver;automatic=!!s.autoAccelerate;release();
    }
    group.hidden=!driver;
    hud.classList.toggle('driver-input',!!driver);
  }
  function read(stop=false){
    // An explicit Start can arrive before physics has cleared the last brake.
    if(powered&&(stop||vehicle!==s.drive||s.passenger||applied&&s.drive.braking&&!s.drive.speed))coast();
    applied=powered;
    return {
      steer:Number(held('right'))-Number(held('left')),
      gas:held('brake')?-1:Number(automatic?powered:held('gas')),
      brake:held('hand')
    };
  }
  doc.defaultView?.matchMedia('(max-width:760px),(pointer:coarse),(max-height:520px)').addEventListener('change',release);
  refresh();
  return {read,release,refresh};
}
