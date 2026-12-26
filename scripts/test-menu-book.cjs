// node scripts/test-menu-book.cjs http://127.0.0.1:4173 <output> [--real]
// Offline by default. --real requests only the restaurant images the reader opens.
const assert=require('node:assert/strict');
const {mkdirSync,existsSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright');
const url=new URL(process.argv[2]),out=process.argv[3],real=process.argv.includes('--real');
assert(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)&&out,'Use a local preview and an output folder');
mkdirSync(out,{recursive:true});
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';

async function verify(browser,mobile,guide){
  const size=mobile?'phone':'desktop',viewport=mobile?{width:390,height:844}:{width:1240,height:780};
  const ctx=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
  const page=await ctx.newPage(),errors=[],requests=[];
  page.setDefaultTimeout(11000);
  page.on('pageerror',error=>errors.push(String(error)));
  let broken=false;
  await page.route(/^https:/,async route=>{
    const src=route.request().url();
    if(!src.startsWith('https://indiarestros.com/img/')){
      if(src.includes('maps.googleapis.com'))errors.push('Unexpected paid request');
      return route.abort();
    }
    requests.push(src);
    if(broken)return route.abort();
    if(real)return route.continue();
    const [w,h]=src.includes('088bd2bd95f1')?[900,654]:[420,600];
    return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><rect width="100%" height="100%" fill="#452523"/></svg>'});
  });
  const $=selector=>page.locator(selector),reader=$('.mb-reader'),guideUI=$('#guide');
  const click=async label=>reader.getByRole('button',{name:label,exact:true}).click();
  const tap=async el=>mobile?el.tap():el.click();
  const shot=async name=>page.screenshot({path:join(out,size+'-'+name+'.png')});
  const open=async id=>{
    const before=requests.length;
    const link=new URL(url);
    link.searchParams.set('place',id);
    await page.goto(link.href,{waitUntil:'domcontentloaded'});
    await $('.g-open-book').waitFor();
    assert.equal(requests.length,before,'No menu photos until the book is opened');
    await tap($('.g-open-book'));
    await reader.waitFor();
    assert.equal(await reader.locator('h2').textContent(),guide.byId.get(id).name);
  };
  const ready=async count=>page.waitForFunction(n=>document.querySelectorAll('.mb-leaf canvas').length===n,count);
  async function noOverflow(){
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.deepEqual(await reader.evaluate(d=>{
      const bounds=d.getBoundingClientRect();
      const bad=[];
      for(const el of d.querySelectorAll('.mb-paper,.mb-top,.mb-bottom,.mb-top button,.mb-bottom button,.mb-bottom select,.mb-sources')){
        const r=el.getBoundingClientRect();
        if(!r.width)continue;
        if(r.x<bounds.x||r.right>bounds.right+1||r.top<bounds.top||r.bottom>bounds.bottom+1||
          el.matches('.mb-paper')&&(el.scrollHeight>el.clientHeight||el.scrollWidth>el.clientWidth))bad.push([el.className,el.getAttribute('aria-label'),r.x,r.y,r.width,r.height]);
      }
      return bad;
    }),[]);
  }
  async function lookup(value){
    await click('Search menu book');
    await $('.mb-search input').fill(value);
    await $('.mb-results button').first().waitFor();
    await $('.mb-search input').press('Enter');
    assert.ok(await $('.mb-search').isHidden());
  }
  const at=()=>$('.mb-pick').inputValue();
  try{
    await open('local-food-farmaish');await ready(1);
    assert.equal(requests.length,1);
    assert.match(requests[0],/IRR-SK11QK40BQ\/088bd2bd95f1-1200\.webp$/);
    assert.equal(await $('.mb-credit').getAttribute('href'),guide.byId.get('local-food-farmaish').cardUrl);
    const image=$('.mb-reader canvas');
    assert.deepEqual(await image.evaluate(c=>[c.width,c.height,getComputedStyle(c).imageRendering]),[440,320,'pixelated']);
    await noOverflow();await shot('food-farmaish');
    if(mobile){await image.tap();await image.tap();}else await image.dblclick();
    await page.waitForSelector('.mb-large canvas');
    assert.equal(await $('.mb-zoom button').nth(1).textContent(),'2×');
    await click('Zoom in');await click('Zoom in');await ready(1);
    assert.deepEqual(await image.evaluate(c=>[c.width,c.height]),[900,654]);
    assert.equal(await $('.mb-stage').evaluate(s=>s.scrollWidth>s.clientWidth),true);
    await shot('food-farmaish-detail');
    if(!mobile){
      const old=await $('.mb-stage').evaluate(s=>s.scrollLeft);
      await page.mouse.move(365,390);await page.mouse.down();await page.mouse.move(496,390,{steps:4});await page.mouse.up();
      assert.ok(await $('.mb-stage').evaluate(s=>s.scrollLeft)<old);
    }
    await click('Fit menu to screen');await ready(1);
    await lookup('maharashtrian thali');
    await ready(1);
    await click('Search menu book');await $('.mb-search input').fill('xyz-missing');
    assert.equal(await $('.mb-results p').count(),1);
    await page.keyboard.press('Escape');assert.ok(await $('.mb-search').isHidden());
    await page.keyboard.press('Escape');await reader.waitFor({state:'detached'});
    assert.ok(await guideUI.isVisible());
    if(!mobile)assert.ok(await $('.g-open-book').evaluate(el=>document.activeElement===el));

    await open('front-lacherie');await ready(mobile?1:2);
    await noOverflow();await shot('la-cherie');
    const next=mobile?'1':'2';
    await page.keyboard.press('ArrowRight');assert.equal(await at(),next);
    await ready(mobile?1:2);
    await page.keyboard.press('ArrowLeft');assert.equal(await at(),'0');
    await ready(mobile?1:2);
    if(mobile){
      const box=await image.boundingBox(),y=box.y+box.height/2;
      const session=await ctx.newCDPSession(page);
      for(const [type,x] of [['touchStart',265],['touchMove',186],['touchMove',93],['touchEnd',0]])
        await session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]});
      await page.waitForFunction(()=>document.querySelector('.mb-pick').value==='1');
    }else{
      await image.nth(1).dblclick();await ready(1);
      assert.equal(await at(),'1');await page.keyboard.press('0');await ready(2);
    }
    await click('Close menu book');
    await open('front-atithipureveg');await ready(mobile?1:2);
    await lookup('garlic bread');await ready(mobile?1:2);
    assert.equal(await at(),'2');assert.match(await $('.mb-caption').textContent(),/Sandwiches/);
    await shot('atithi-sandwiches');
    await $('.mb-pick').selectOption('4');await ready(1);
    await click('Previous page');assert.equal(await at(),mobile?'3':'2');
    await ready(mobile?1:2);
    await click('Close menu book');

    await open('local-upsouth');
    assert.equal(await $('.mb-leaf canvas').count(),0);
    await lookup('Ghee plain dosa');
    assert.equal(await $('.mb-selected strong').textContent(),'₹189');
    await click('Search menu book');await $('.mb-search input').fill('ghee plain dosa');
    await $('.mb-results button').filter({hasText:'₹120'}).first().click();
    assert.equal(await $('.mb-selected strong').textContent(),'₹120');
    assert.match(await $('.mb-credit').textContent(),/Zomato/);
    await shot('upsouth');
    for(const [width,height] of [[320,600],[375,667],[568,320],[812,375],[1240,780]]){
      await page.setViewportSize({width,height});await noOverflow();
    }
    await page.setViewportSize(viewport);
    await click('Close menu book');
    await guideUI.getByRole('button',{name:'Discover',exact:true}).click();
    await $('.g-tune').click();
    await guideUI.getByLabel('From Amar Paradigm').selectOption('300');
    await guideUI.getByLabel('Menu photos').check();
    await guideUI.getByRole('button',{name:'Show places',exact:true}).click();
    const eligible=guide.all.filter(p=>p.radius<=300&&p.menuPages?.length);
    assert.match(await $('.g-summary span').first().textContent(),new RegExp('^'+eligible.length+' places'));
    await $('.g-place').filter({hasText:'Food Farmaish'}).click();
    // Use a different, uncached branch to exercise errors and recovery.
    assert.equal(await $('.g-detail h3').first().textContent(),'Food Farmaish');
    broken=true;await open('ir-t317mqynk9');
    await reader.getByRole('button',{name:'Retry page 1'}).waitFor();
    broken=false;await click('Retry page 1');await ready(1);await click('Close menu book');
    assert.deepEqual(errors,[]);
    console.log(size,'OK',eligible.length,'nearby photo books,',requests.length,'image requests');
  }finally{await ctx.close();}
}

(async()=>{
  const {guideSnapshot}=await import('../scripts/baner-guide-snapshot.mjs');
  const {guide}=guideSnapshot();
  const browser=await chromium.launch({headless:true,...(existsSync(chrome)?{executablePath:chrome}:{})});
  try{for(const mobile of [false,true])await verify(browser,mobile,guide);}
  finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
