import {avatars,getAvatar} from './baner-avatars.js';
import {drawPerson} from './baner-people.js';
import {portrait} from './baner-portrait.js';
import {newKey,profileName,nameKey,profileBook} from './baner-profiles.js';

const storageError='Allow site storage in this browser to save a profile, then try again.';
const nameHint='Use 1–18 characters. Start with a letter or number. Spaces, hyphens and underscores are OK.';
async function reserve(action,{key,name,avatar}){
  let response,data;
  try{
    response=await fetch('/api/pune',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({action,key,name,avatar}),signal:AbortSignal.timeout(12000)});
    data=await response.json();
  }catch{throw Error('Could not connect. Check your connection and try again.');}
  if(!response.ok)throw Object.assign(Error(data.error||'Please try again.'),{status:response.status});
  if(action==='register'&&(nameKey(data.name)!==nameKey(name)||!getAvatar(data.avatar)))throw Error('Could not confirm this profile. Try again.');
  return data;
}

function add(parent,tag,style='',text=''){
  const node=document.createElement(tag);
  if(style)node.className=style;
  node.textContent=text;parent.append(node);return node;
}
function button(parent,label,style,action){
  const node=add(parent,'button',style,label);
  node.type=action?'button':'submit';
  if(action)node.onclick=action;
  return node;
}
function choice(parent,kind,avatar,label,selected,change){
  const look=getAvatar(avatar),item=add(parent,'label','profile-choice');
  item.style.setProperty('--sky',look.coat[3]);item.style.setProperty('--hill',look.coat[1]);
  const radio=add(item,'input','sr');
  radio.type='radio';radio.name=kind;radio.value=label;radio.checked=selected;
  radio.setAttribute('aria-label',label);
  radio.onchange=()=>{if(radio.checked)change();};
  const frame=add(item,'span','headshot'),picture=add(frame,'canvas');
  picture.width=82;picture.height=93;picture.setAttribute('aria-hidden','true');
  picture.getContext('2d').drawImage(portrait('red',avatar),0,0);
  add(item,'i','profile-check').setAttribute('aria-hidden','true');
  return item;
}

export function chooseProfile(){
  const dialog=document.getElementById('profiles'),panel=document.getElementById('profile-panel');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let book,saved=[],draft,name='',avatar,back,animate,timer,form,feedback,submit,busy=false;
  let finish;
  const chosen=new Promise(resolve=>{finish=resolve;});
  function play(profile){
    clearInterval(timer);dialog.close();dialog.remove();finish(profile);
  }
  // Show the actual street sprites, with a 16-frame walk cycle for the preview.
  function preview(parent,group=false){
    const canvas=add(parent,'canvas',group?'newcomers':'walk-preview');
    canvas.width=group?90:44;canvas.height=52;canvas.setAttribute('aria-hidden','true');
    const c=canvas.getContext('2d');
    const paint=now=>{
      const t=motion.matches?0:now/1000;
      c.clearRect(0,0,canvas.width,52);
      const ids=group?['bloom','scout','monsoon']:[avatar];
      ids.forEach((id,i)=>{
        const x=group?18+i*27:22,y=group?52:48;
        if(!group){c.fillStyle='#0c1d2888';c.fillRect(x-10,y-2,20,4);c.fillRect(x-7,y-3,14,6);}
        drawPerson(c,[x,y],{avatar:id,fx:group&&i===2?0:1,fy:group&&i>0?1:0,t:t+i*2,
          moving:!group,step:t*5,reduced:motion.matches});
      });
    };
    animate=paint;paint(0);
    timer=setInterval(()=>{if(!motion.matches&&!document.hidden)paint(performance.now());},75);
  }
  dialog.onclose=()=>clearInterval(timer);
  // A second native dialog cancel can be non-cancelable. Escape navigates
  // within setup and must never leave the city waiting without a picker.
  dialog.onkeydown=e=>{
    if(e.key!=='Escape')return;
    e.preventDefault();
    if(!busy&&!e.repeat)back?.();
  };
  dialog.oncancel=e=>{e.preventDefault();if(!busy)back?.();};

  function page(title,stage,previous){
    clearInterval(timer);animate=null;back=previous;busy=false;panel.replaceChildren();
    panel.dataset.page=stage;
    form=add(panel,'form');form.noValidate=true;
    panel.parentElement.querySelector('.newcomers')?.remove();
    if(stage==='name')preview(panel.parentElement,true);
    const head=add(form,'div','profile-heading');
    if(back){
      const prev=button(head,'','profile-back',back);
      prev.setAttribute('aria-label','Back');
    }
    const heading=add(head,'h2','',title);
    heading.id='profile-title';heading.tabIndex=-1;
    if(stage!=='saved'){
      const progress=add(head,'span','profile-steps');
      progress.setAttribute('aria-label',stage==='name'?'Step 1 of 2':'Step 2 of 2');
      add(progress,'i');add(progress,'i');
    }
    if(dialog.open){dialog.scrollTop=0;heading.focus({preventScroll:true});}
  }
  function actions(label,action){
    feedback=add(form,'p','profile-error');feedback.id='profile-feedback';feedback.setAttribute('role','alert');
    submit=button(form,label,'profile-next');
    if(label==='Play')add(form,'p','play-note','Start solo. Open Phone → Friends to create or join a room.');
    form.onsubmit=async event=>{
      event.preventDefault();if(busy)return;
      const controls=[...form.elements];
      busy=true;feedback.textContent='';submit.textContent=label==='Play'?'Starting…':'Checking…';
      controls.forEach(node=>node.disabled=true);
      try{await action();}
      catch(error){
        busy=false;controls.forEach(node=>node.disabled=false);
        submit.textContent=label;feedback.textContent=error.message;
        const field=form.querySelector('#player-name');
        if(field){field.setAttribute('aria-invalid','true');field.focus();}
        else submit.focus();
      }
    };
  }
  function names(problem=''){
    page('New profile','name',saved.length?profiles:null);
    const label=add(form,'label','name-label','Player name');label.htmlFor='player-name';
    const box=add(form,'div','name-entry'),input=add(box,'input');
    input.id='player-name';input.placeholder='Enter a name';input.maxLength=64;input.value=name;
    input.autocomplete='off';input.spellcheck=false;input.enterKeyHint='next';
    input.setAttribute('aria-describedby','name-help profile-feedback');
    const count=add(box,'span');count.setAttribute('aria-hidden','true');
    input.oninput=()=>{
      const size=[...input.value.normalize('NFKC').trim().replace(/\s+/gu,' ')].length;
      count.textContent=size+'/18';count.classList.toggle('over',size>18);
      input.removeAttribute('aria-invalid');feedback.textContent='';
    };
    add(form,'p','profile-tip','Friends will see this name in the game.').id='name-help';
    actions('Choose avatar',async()=>{
      name=profileName(input.value);
      if(!name)throw Error(nameHint);
      if(saved.some(p=>nameKey(p.name)===nameKey(name)))throw Error('Already saved here. Go back to pick this profile.');
      draft=book.pending(name);
      const key=draft?.key||newKey();
      if(draft)avatar=draft.avatar;
      await reserve('check',{name,key});
      avatarsPage();
    });
    add(form,'p','keep-local','Names are unique. Saves stay in this browser.');
    input.oninput();feedback.textContent=problem;
    if(problem)input.setAttribute('aria-invalid','true');
    if(matchMedia('(pointer:fine)').matches){input.autofocus=true;if(dialog.open)input.focus();}
  }

  function avatarsPage(){
    page('Choose avatar','avatar',()=>names());
    const group=add(form,'div','face-grid');
    group.setAttribute('role','radiogroup');group.setAttribute('aria-label','Avatars');
    for(const look of avatars){
      const tile=choice(group,'avatar',look.id,look.label,look.id===avatar,()=>{
        avatar=look.id;change();animate?.(performance.now());
      });
      tile.title=look.label+' · '+look.detail;
    }
    const summary=add(form,'div','profile-preview');
    preview(summary);
    const caption=add(summary,'div');add(caption,'strong','',name);
    const character=add(caption,'span');
    function change(){character.textContent=getAvatar(avatar).label;}
    change();
    actions('Play',async()=>{
      try{draft=book.prepare(name,avatar);}
      catch{
        if(book.list().some(p=>nameKey(p.name)===nameKey(name))){profiles();return;}
        throw Error(storageError);
      }
      let confirmed;
      try{confirmed=await reserve('register',draft);}
      catch(error){
        if(error.status!==409)throw error;
        book.discard(draft);draft=null;names(error.message);return;
      }
      try{play(book.accept({...draft,...confirmed}));}
      catch{throw Error(storageError);}
    });
  }
  function profiles(){
    saved=book.list();
    page(saved.length===1?'Welcome back':'Who’s playing?','saved');
    const group=add(form,'div','saved-list');
    group.setAttribute('role','radiogroup');group.setAttribute('aria-label','Saved profiles');
    let active=saved[0];
    for(const p of saved){
      const tile=choice(group,'saved',p.avatar,p.name,p===active,()=>{active=p;});
      const caption=add(tile,'span');add(caption,'strong','',p.name);add(caption,'span','',getAvatar(p.avatar).label);
    }
    actions('Play',()=>{
      try{book.select(active);}catch{/* An existing profile can still play with a full disk. */}
      play(active);
    });
    button(form,'New profile','add-profile',()=>{
      draft=book.pending();name=draft?.name||'';
      avatar=draft?.avatar||avatars.find(look=>!saved.some(p=>p.avatar===look.id))?.id||avatars[0].id;
      if(draft)avatarsPage();else names();
    });
    if(!dialog.open)submit.autofocus=true;
  }
  try{
    book=profileBook(localStorage);saved=book.list();draft=book.pending();
  }catch{
    panel.setAttribute('role','alert');
    add(panel,'h2','','Browser storage').id='profile-title';
    add(panel,'p','profile-tip',storageError);
    button(panel,'Try again','profile-next',()=>location.reload());
    dialog.showModal();return chosen;
  }
  name=draft?.name||'';
  avatar=draft?.avatar||avatars[0].id;
  if(saved.length)profiles();else if(draft)avatarsPage();else names();
  dialog.showModal();
  return chosen;
}
