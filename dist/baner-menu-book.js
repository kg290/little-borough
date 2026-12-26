import {fold} from './baner-guide-places.js';
import {menuSources} from './baner-restaurant-menus.js';

// Menu photographs have their own order and prices. Keep app and counter
// prices in labelled editions, never typeset them over an original photograph.
const sectionOf=d=>d.section||d.meal||'Menu';
const price=d=>'₹'+d.price.toLocaleString('en-IN',{minimumFractionDigits:d.price%1?2:0,maximumFractionDigits:2});

function printedPages(items){
  const pages=[];
  let page,units=0,last='';
  for(const dish of items){
    const group=sectionOf(dish);
    const cost=1.3+Math.floor(fold(dish.name).length/23);
    if(!page||units+cost+(last!==group?1.8:0)>19){
      page={title:group,items:[]};
      pages.push(page);units=0;last='';
    }
    if(group!==last)units+=1.8;
    units+=cost;
    last=group;
    page.items.push(dish);
  }
  return pages;
}

export function bookEditions(place){
  const editions=[];
  if(place.menuPages?.length){
    const pages=place.menuPages.map(([hash,credit,title,terms])=>({
      url:'https://indiarestros.com/img/'+place.listingId+'/'+hash+'-1200.webp',credit,title,terms
    }));
    editions.push({label:'Menu photos',url:place.cardUrl,photos:true,pages});
  }
  if(place.dishes?.length)for(const source of menuSources(place)){
    editions.push({label:source.label,url:source.url,note:source.note,date:source.date,pages:printedPages(source.items)});
  }
  return editions;
}

export function lookUpPage(editions,query){
  const text=fold(query);
  if(!text)return [];
  const terms=text.split(' '),hits=[];
  editions.forEach(({pages,photos},edition)=>pages.forEach(({title,items,terms:index},page)=>{
    if(photos){
      // Index only visible text. A different price list can have the same
      // dish, or a dish the restaurant never printed on these pages.
      const match=[title,...(index?.split('|')||[])].find(s=>s&&terms.every(t=>fold(s).includes(t)));
      if(match)hits.push({edition,page,title:match,score:0});
    }
    for(const dish of items||[]){
      const name=fold(dish.name);
      if(terms.every(t=>name.includes(t)))hits.push({edition,page,dish,score:name===text?1:2});
    }
  }));
  return hits.sort((a,b)=>a.score-b.score);
}

export function photoResolution(width,height,zoom){
  // Downsample once into a pixel grid. Zoom re-samples from the original,
  // restoring the small print instead of magnifying a low-res thumbnail.
  const scale=zoom>=4?1:Math.min(1,zoom*.79,zoom*440/Math.max(width,height));
  return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}

function node(parent,tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!=null)el.textContent=text;
  parent.append(el);
  return el;
}
function control(parent,text,label,fn){
  const b=node(parent,'button','',text);
  b.type='button';b.title=label;b.setAttribute('aria-label',label);b.onclick=fn;
  return b;
}

function printed(leaf,page,chosen,edition,number){
  const sheet=node(leaf,'div','mb-paper');
  let last;
  for(const d of page.items){
    const group=sectionOf(d);
    if(group!==last)node(sheet,'h3','',group);
    last=group;
    const row=node(sheet,'div',d===chosen?'mb-item mb-selected':'mb-item');
    if(d.veg!=null){
      const mark=node(row,'span',d.veg?'mb-veg':'mb-meat');
      node(mark,'span','sr',d.veg?'Vegetarian':'Non-vegetarian');
    }
    node(row,'span','',d.name);
    node(row,'strong','',price(d));
  }
  const folio=node(leaf,'div','mb-folio');
  node(folio,'span','',edition.label+' · Guide edition');
  node(folio,'strong','',number+' / '+edition.pages.length);
}

// The reader is a native modal above the open guide. Closing it returns
// focus to the same branch without losing filters, scroll or group size.
export function openBook(place,guide){
  const editions=bookEditions(place);
  if(!editions.length)return;
  const book=node(document.body,'dialog','mb-reader');
  book.setAttribute('aria-labelledby','mb-venue');
  const head=node(book,'div','mb-top');
  const heading=node(head,'div','mb-heading');
  node(heading,'h2','',place.name).id='mb-venue';
  const credit=node(heading,'a','mb-credit');
  credit.target='_blank';credit.rel='noopener noreferrer';
  const sources=node(head,'select','mb-sources');
  sources.setAttribute('aria-label','Menu edition');
  editions.forEach((e,i)=>sources.add(new Option(e.photos?e.label:e.label+' list',i)));
  sources.hidden=editions.length===1;
  const find=control(head,'','Search menu book',()=>setSearch(search.hidden));
  find.className='mb-find';
  find.innerHTML='<svg width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';
  const close=control(head,'×','Close menu book',()=>book.close());
  close.className='mb-close';close.autofocus=true;
  const search=node(book,'div','mb-search');
  const query=node(search,'input');query.type='search';query.placeholder='Dish or photo section';
  query.setAttribute('aria-label','Search dishes and photo sections');
  const results=node(search,'div','mb-results');
  search.hidden=true;
  const stage=node(book,'div','mb-stage');
  const cover=node(stage,'div','mb-cover');
  const leaves=node(cover,'div','mb-pages');
  const hint=node(book,'div','mb-hint');
  const chapter=node(hint,'strong');
  const gesture=node(hint,'span');
  const bottom=node(book,'div','mb-bottom');
  const paging=node(bottom,'div','mb-paging');
  const prev=control(paging,'‹','Previous page',()=>turn(-1));
  const pick=node(paging,'select','mb-pick');
  pick.setAttribute('aria-label','Go to page');
  const next=control(paging,'›','Next page',()=>turn(1));
  const caption=node(bottom,'span','mb-caption');
  caption.setAttribute('role','status');
  const zooms=node(bottom,'div','mb-zoom');
  const smaller=control(zooms,'−','Zoom out',()=>magnify(zoom-1));
  const reset=control(zooms,'Fit','Fit menu to screen',()=>magnify(1));
  const bigger=control(zooms,'+','Zoom in',()=>magnify(zoom+1));
  let edition=editions[0],at=0,width=1,start=0,zoom=1,chosen,drag,tap;
  const columns=()=>stage.clientWidth>=748&&edition.pages.length>1&&zoom===1?2:1;
  const images=new Map();

  function setSearch(show){
    search.hidden=!show;find.setAttribute('aria-expanded',String(show));
    if(show){query.value='';results.replaceChildren();query.focus();}
    else find.focus();
  }
  query.oninput=()=>{
    results.replaceChildren();
    if(!query.value.trim())return;
    const hits=lookUpPage(editions,query.value);
    if(!hits.length)node(results,'p','','No matching dish or indexed photo section.');
    for(const hit of hits){
      const result=node(results,'button');
      result.type='button';
      node(result,'span','',hit.title||hit.dish.name+' · '+price(hit.dish));
      node(result,'small','',editions[hit.edition].label+' · p. '+(hit.page+1));
      result.onclick=()=>{setSearch(false);choose(hit.edition,hit.page,hit.dish);};
    }
  };
  query.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing){e.preventDefault();results.querySelector('button')?.click();}
    if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus();}
  };
  sources.onchange=()=>{if(!search.hidden)setSearch(false);choose(+sources.value);};
  pick.onchange=()=>show(+pick.value);
  function choose(i,page=0,dish){
    edition=editions[i];sources.value=String(i);
    chosen=dish;zoom=1;
    pick.replaceChildren();
    edition.pages.forEach((p,n)=>{
      const index=new Option((n+1)+' / '+edition.pages.length,n);
      if(p.title)index.title=p.title;
      pick.add(index);
    });
    show(page);
  }
  function draw(leaf,page,index){
    const status=node(leaf,'p','mb-status','Loading page '+(index+1)+'…');
    let image=images.get(page.url);
    if(!image){
      image=new Image();
      image.referrerPolicy='no-referrer';
      image.src=page.url;
      images.set(page.url,image);
    }
    image.decode().then(()=>{
      if(!leaf.isConnected)return;
      status.remove();
      const canvas=node(leaf,'canvas');
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',place.name+' menu, page '+(index+1)+(page.title?' · '+page.title:''));
      const w=image.naturalWidth,h=image.naturalHeight;
      [canvas.width,canvas.height]=photoResolution(w,h,zoom);
      canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
      leaf.dataset.ratio=w/h;
      // Refit a landscape menu as one wide sheet so the entire original fits.
      fit();
    }).catch(()=>{
      if(!leaf.isConnected)return;
      images.delete(page.url);
      status.textContent='This menu photo didn’t load.';
      control(status,'Retry','Retry page '+(index+1),()=>{status.remove();draw(leaf,page,index);});
      if(editions.length>1)control(status,'See prices','See price list',()=>choose(1));
    });
  }
  function fit(){
    const [page]=leaves.children;
    if(!page)return;
    const ratios=Array.from(leaves.children,p=>Number(p.dataset.ratio)||.72);
    const available=Math.max(120,stage.clientWidth-54);
    const height=Math.max(100,stage.clientHeight-40);
    const h=Math.floor(Math.min(available/ratios.reduce((a,b)=>a+b),height)*zoom);
    Array.from(leaves.children).forEach((p,i)=>p.style.setProperty('--page-w',Math.floor(h*ratios[i])+'px'));
    cover.style.setProperty('--page-h',h+'px');
    cover.style.setProperty('--type',h*.72/24.5+'px');
    // Smaller phones benefit from larger type on short pages. On dense pages
    // retain the full list, including the price column, above the folio.
    for(const sheet of leaves.querySelectorAll('.mb-paper')){
      for(const size of ['1.19em','1.09em','1em','.92em']){
        sheet.style.fontSize=size;
        if(sheet.scrollHeight<=sheet.clientHeight)break;
      }
    }
    hint.hidden=zoom>1||width!==1||height-h<162;
    hint.style.bottom=(book.clientHeight-bottom.offsetTop+(height-h)/2-56)+'px';
    search.style.top=head.offsetHeight+'px';
  }
  function show(index,dir=0){
    const {pages,photos}=edition;
    at=Math.max(0,Math.min(pages.length-1,index));
    start=at-at%columns();
    width=Math.min(columns(),pages.length-start);
    tap=null;
    const visible=pages.slice(start,start+width);
    book.classList.toggle('mb-large',zoom>1);
    cover.classList.toggle('mb-spread',width===2);
    prev.disabled=start===0;next.disabled=start+width>=pages.length;
    smaller.disabled=reset.disabled=zoom===1;bigger.disabled=zoom>=4;
    reset.textContent=zoom===1?'Fit':zoom+'×';
    pick.value=String(at);
    pick.disabled=pages.length===1;
    paging.classList.toggle('mb-only',pages.length===1);
    credit.href=edition.url;
    const origin=[...new Set(visible.map(p=>p.credit))].join(' / ');
    credit.textContent=photos?origin+' via IndiaRestros ↗':[edition.label,edition.date].filter(Boolean).join(' · ')+' ↗';
    credit.title=photos?'Original menu listing · prices may have changed':(edition.note||edition.label)+' · Prices may vary';
    caption.textContent=photos?(visible.map(p=>p.title).filter(Boolean).join('  /  ')||'Original menu photos'):'Listed prices per portion';
    chapter.textContent=photos?caption.textContent:pages[at].title;
    gesture.textContent=(pages.length>1?'Swipe to turn pages · ':'')+'Double-tap to zoom';
    leaves.replaceChildren();
    for(const [offset,page] of visible.entries()){
      const index=start+offset;
      const leaf=node(leaves,'div','mb-leaf');
      leaf.setAttribute('aria-label','Page '+(index+1)+' of '+pages.length);
      leaf.setAttribute('role','group');
      if(photos)draw(leaf,page,index);
      else printed(leaf,page,chosen,edition,index+1);
      if(dir&&(width===1||offset===(dir===1?1:0)))leaf.classList.add(dir===1?'mb-forward':'mb-reverse');
    }
    for(const url of images.keys())if(!visible.some(p=>p.url===url))images.delete(url);
    fit();
    stage.scrollTo(0,0);
  }
  function turn(step){
    if(step<0?prev.disabled:next.disabled)return;
    const target=step<0?start-columns():start+width;
    chosen=undefined;
    show(target,step);
  }
  function magnify(level,focusX,focusY){
    if(level<1||level>4||level===zoom)return;
    const old=leaves.children[at-start]?.dataset.ratio;
    const x=focusX??(stage.scrollLeft+stage.clientWidth/2)/stage.scrollWidth;
    const y=focusY??(stage.scrollTop+stage.clientHeight/2)/stage.scrollHeight;
    zoom=level;
    show(at);
    if(width===1&&old){leaves.firstElementChild.dataset.ratio=old;fit();}
    stage.scrollTo(x*stage.scrollWidth-stage.clientWidth/2,y*stage.scrollHeight-stage.clientHeight/2);
  }
  stage.onpointerdown=e=>{
    if(e.target.closest('button')||!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop,leaf:e.target.closest('.mb-leaf')};
    if(zoom>1&&e.pointerType==='mouse')stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove=e=>{
    if(drag&&zoom>1&&stage.hasPointerCapture(e.pointerId)&&e.pointerType==='mouse')
      stage.scrollTo(drag.left+drag.x-e.clientX,drag.top+drag.y-e.clientY);
  };
  stage.onpointercancel=()=>{drag=tap=null;};
  stage.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y,leaf=drag.leaf;
    drag=null;
    if(zoom===1&&Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5){turn(dx<0?1:-1);return;}
    if(!leaf?.isConnected||Math.hypot(dx,dy)>10){tap=null;return;}
    const {clientX:x,clientY:y,timeStamp:time}=e;
    if(tap?.leaf!==leaf||time-tap.time>350||Math.hypot(x-tap.x,y-tap.y)>22){
      tap={leaf,x,y,time};return;
    }
    at=start+Array.from(leaves.children).indexOf(leaf);
    const rect=leaf.getBoundingClientRect();
    magnify(zoom===1?2:1,(x-rect.left)/rect.width,(y-rect.top)/rect.height);
  };
  book.oncancel=e=>{if(!search.hidden){e.preventDefault();setSearch(false);}};
  book.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='Escape'&&!search.hidden){e.preventDefault();setSearch(false);return;}
    if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input, select')||!search.hidden)return;
    const key=e.key;
    if(key==='ArrowLeft'||key==='ArrowRight')turn(key==='ArrowLeft'?-1:1);
    else if(key==='Home'||key==='End')show(key==='Home'?0:edition.pages.length-1);
    else if(key==='+'||key==='='||key==='-')magnify(zoom+(key==='-'?-1:1));
    else if(key==='0')magnify(1);
    else if(key==='/')setSearch(true);
    else return;
    e.preventDefault();
  };
  const resize=new ResizeObserver(()=>{
    const first=at-at%columns();
    if(first!==start||Math.min(columns(),edition.pages.length-first)!==width)show(at);else fit();
  });
  const dismiss=()=>book.close();
  guide.addEventListener('close',dismiss);
  book.onclose=()=>{
    resize.disconnect();images.clear();guide.removeEventListener('close',dismiss);book.remove();
  };
  book.showModal();
  choose(0);
  resize.observe(stage);
}
