// node scripts/test-discovery.cjs http://127.0.0.1:4173 <output> [desktop|mobile|compact|landscape|walk|touch|pins|overview|hours|catalog|food|signs|links|live|arrival]
// A local preview uses isolated, in-memory profile reservations.
const assert=require('node:assert/strict');
const {mkdirSync,existsSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright');
const url=new URL(process.argv[2]),out=process.argv[3];
assert(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)&&out,'Local preview and output directory required');
mkdirSync(out,{recursive:true});
const sizes={desktop:[1440,900],mobile:[390,844],compact:[320,600],landscape:[812,375],touch:[390,844],pins:[390,844],overview:[1248,702],food:[390,844],signs:[1240,700],links:[320,600],live:[390,844]};
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
async function verify(browser,size){
  const [width,height]=sizes[['walk','hours','catalog','arrival'].includes(size)?'desktop':size],touch=!['desktop','walk','overview','hours','catalog','signs','arrival'].includes(size);
  const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,timezoneId:'America/New_York',reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('response',response=>{
    if(response.status()>=400&&response.url().startsWith(url.origin)&&!response.url().includes('/_vercel/'))errors.push(response.status()+' '+response.url());
  });
  const $=q=>page.locator(q);
  const guide=$('#guide');
  // Never send a key or a query to an external service during a browser test.
  let mapsLoads=0;
  await page.route('https://maps.googleapis.com/**',async route=>{
    mapsLoads++;
    const request=new URL(route.request().url());
    if(size!=='live'||request.searchParams.get('key')!=='local-test-only')return route.abort();
    await route.fulfill({contentType:'application/javascript',body:`
      window.google={maps:{importLibrary:async library=>{
        if(library!=='places')throw Error('Expected Places UI Kit');
        if(customElements.get('gmp-place-search'))return;
        customElements.define('gmp-place-search',class extends HTMLElement{});
        customElements.define('gmp-place-text-search-request',class extends HTMLElement{
          set textQuery(q){
            const el=this.parentElement;
            if(!el.selectable||this.maxResultCount!==10||!el.querySelector('gmp-place-all-content')||
              Math.abs(this.locationBias.lat-18.5665964)>.0001||Math.abs(this.locationBias.lng-73.7720174)>.0001)throw Error('Location bias or attribution missing');
            window.query=q;
            const place={id:'fake-place',location:{lat:()=>q.startsWith('outside')?18.9:18.56576,lng:()=>73.77246}};
            el.places=q.startsWith('empty')?[]:[place];
            el.dispatchEvent(new Event(q.startsWith('failure')?'gmp-error':'gmp-load'));
            if(el.places.length&&!q.startsWith('failure')){
              const pick=document.createElement('button');pick.textContent='Select sample place';
              pick.onclick=()=>el.dispatchEvent(Object.assign(new Event('gmp-select'),{place}));
              el.append(pick);
            }
          }
        });
      }}};
      window.littleBoroughMapsReady();
    `});
  });
  // Exercise both delivery paths without opening the OS share UI or writing
  // to someone's desktop clipboard.
  await page.addInitScript(useShare=>{
    Object.defineProperty(navigator,'share',{value:useShare?async data=>{window.shared=data.url;}:undefined});
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.shared=text;}}});
  },touch);
  const click=text=>guide.getByRole('button',{name:text,exact:true}).click();
  async function shot(name){
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:join(out,size+'-'+name+'.png'),timeout:15000});
  }
  async function fits(){
    const bounds=await guide.evaluate(e=>{
      const panel=e.querySelector('.g-panel');
      const rows=Array.from(e.querySelectorAll('.g-tabs,.g-picks,.g-tabs button,.g-picks button'));
      return [e.scrollWidth-e.clientWidth,panel.scrollWidth-panel.clientWidth,Math.max(0,e.getBoundingClientRect().bottom-innerHeight),
        ...rows.map(r=>r.scrollWidth-r.clientWidth)];
    });
    assert.ok(bounds.every(x=>x<=1),'Horizontal or vertical overflow in '+size+' '+bounds);
  }
  try{
    if(size==='signs'||size==='food'){
      if(touch)await page.addInitScript(()=>{
        // At 6.2 units/s a 48.39 ms frame leaves 0.000027 m after
        // a full stride. Historically this looked like a blocked waypoint.
        const frame=window.requestAnimationFrame.bind(window);
        let last,clock=0;
        window.requestAnimationFrame=callback=>frame(t=>{
          if(t!==last){
            const atRisk=document.getElementById('target')?.textContent==='Upsouth';
            clock+=atRisk?48.39:t-(last??0);
            last=t;
          }
          return callback(clock);
        });
      });
      const {streetViews}=await import('../dist/baner-guide-views.js');
      const branches=[
        [359567702,'Food Farmaish','food pharmaish','crispy corn',84,'18.5657687,73.7724668',[594,286]],
        [1389631780,'Upsouth','up south','upma',80,'18.5656821,73.7734032',[491,335]]
      ];
      async function boot([,x,y,bearing,zoom]){
        await page.addInitScript(({x,y,zoom})=>{
          localStorage.setItem('little-borough.pune.profiles.v1',JSON.stringify([{name:'Guide Test',key:'c'.repeat(32),avatar:'bloom',primary:true}]));
          localStorage.setItem('little-borough.baner.v1',JSON.stringify({pos:[x,y],camera:'street',time:16,mode:'walk',zoom,rain:false,sound:false,clockRuns:false,dynamicWeather:false}));
        },{x,y,zoom});
        await page.goto(url.href,{waitUntil:'domcontentloaded'});
        if(touch){
          // Making the directory before Play must not lose the four street carts.
          await $('#browse-guide:enabled').tap();
          await $('.g-place').first().waitFor();
          for(const [,name,q] of branches){
            await guide.getByRole('searchbox').fill(q);
            assert.deepEqual(await $('.g-place strong').allTextContents(),[name]);
          }
          await click('Close guide');
        }
        await $('.profile-next').click();
        await page.waitForSelector('#loading',{state:'detached'});
        await $('#world[data-scene="baner"]').waitFor();
        for(let i=0;i<Math.min(bearing,8-bearing);i++)await page.keyboard.press(bearing>4?'[':']');
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      }
      if(touch)await boot(streetViews[359567759]);
      for(const [key,name,q,dish,count,destination,xy] of branches){
        if(touch){
          await $('#map').tap();
          const search=$('#search');
          await search.fill('Empty test & missing café');
          const external=new URL(await $('#results a').getAttribute('href'));
          assert.equal(external.searchParams.get('query'),'Empty test & missing café near Amar Paradigm, Baner, Pune');
          await search.fill(q);
          assert.equal(await $('#results button').count(),1);
          await $('#restaurants').tap();
          const rows=await $('#results button').allTextContents();
          assert.ok(rows.length>=120&&rows.some(s=>s.includes('Midnight Tandoor')));
          for(const label of [name,'KFC','Way Down South'])assert.equal(rows.filter(s=>s.includes(label)).length,1,label);
          await search.fill(dish);
          await $('#results button').filter({hasText:name}).waitFor();
          await search.fill(q);
          await $('#results button').filter({hasText:name}).tap();
          assert.equal(await $('#destination h3').textContent(),name);
          const listing=$('#map-listing');
          assert.ok(await listing.isVisible());
          assert.equal(new URL(await listing.getAttribute('href')).origin,'https://www.google.com');
          assert.equal(await listing.getAttribute('aria-label'),'Open '+name+' in Google Maps');
          assert.ok(await $('#navigate').isEnabled()&&await $('#taxi').isEnabled());
          await shot(key+'-map');
          await $('#guide-details').tap();
        }else{
          await boot(streetViews[key]);
          await shot(key+'-street');
          await page.mouse.click(...xy);
        }
        await $('.g-detail h3').waitFor();
        assert.equal(await $('.g-detail h3').textContent(),name);
        assert.equal(await $('.g-dish').count(),24);
        await $('.g-more-dishes').click();
        assert.equal(await $('.g-dish').count(),count);
        assert.match(await $('.g-detail').textContent(),/Delivery menu/);
        assert.equal(new URL(await $('.g-actions a').getAttribute('href')).searchParams.get('destination'),destination);
        await $('.g-street img').evaluate(img=>img.decode());
        await fits();
        await shot(key+'-details');
        const upsouth=name==='Upsouth';
        const menuSearch=guide.getByLabel('Find a dish on this menu');
        await menuSearch.fill(upsouth?'ghee plain dosa':'chicken hakka noodles');
        assert.deepEqual(await $('.g-dish strong').allTextContents(),[upsouth?'₹189':'₹309']);
        await menuSearch.fill('');
        await $('.g-menu-sources button').filter({hasText:'Zomato'}).click();
        assert.equal(new URL(await $('.g-menu-note a').first().getAttribute('href')).hostname,'www.zomato.com');
        if(upsouth){
          await $('.g-more-dishes').click();
          assert.ok(await $('.g-dish').count()>60);
        }
        await guide.getByLabel('Menu section').selectOption(upsouth?'Plain Dosa':"Thali's");
        await menuSearch.fill(upsouth?'ghee plain dosa':'maharashtrian thali');
        assert.deepEqual(await $('.g-dish strong').allTextContents(),[upsouth?'₹120':'₹149']);
        await guide.getByLabel('Menu prices for').selectOption('2');
        assert.deepEqual(await $('.g-dish strong').allTextContents(),[upsouth?'₹240':'₹298']);
        await fits();await shot(key+'-menu');
        // A photographed menu and a guide edition share this entry point.
        // Returning from either must preserve the user's per-person estimate.
        await guide.getByRole('button',{name:'Open menu book'}).click();
        assert.equal(await $('.mb-reader h2').textContent(),name);
        if(upsouth)assert.ok(await $('.mb-paper').count());
        else assert.match(await $('.mb-caption').textContent(),/thalis/);
        await $('.mb-close').click();
        await $('.mb-reader').waitFor({state:'detached'});
        assert.deepEqual(await $('.g-dish strong').allTextContents(),[upsouth?'₹240':'₹298']);
        await menuSearch.fill('');
        await $('.g-menu-sources button').filter({hasText:'Swiggy'}).click();
        await $('.g-more-dishes').click();
        assert.equal(await $('.g-dish').count(),count);
        if(!touch){await click('Close guide');continue;}
        await click('Walk in game');
        await $('#trip').waitFor();
        assert.equal(await $('#target').textContent(),name);
        await $('#trip').waitFor({state:'hidden',timeout:100000});
        await $('#action:visible').waitFor();
        assert.ok((await $('#action').innerText()).includes(name));
        await shot(key+'-arrival');
        await $('#action').tap();
        assert.equal(await $('.g-detail h3').textContent(),name);
        await click('Close guide');
      }
      assert.deepEqual(errors,[]);
      console.log(size+' OK · Food Farmaish and Upsouth');return;
    }
    if(size==='arrival'){
      const stops=[
        ['local-kiosk-kaffee',[349,-431.3],'Kiosk Kaffee','Caffee Aromica · Cummins'],
        ['ov-2fe0516e-84f7-4f0b-8a77-64b9f68465d0',[488,-5.5],'Miya Kebabs','The Sleep Company'],
        ['ir-g0zyywtdz2',[447.65,-70.08],'EatSure Food Court','We Idliwale Barroom']
      ];
      await page.addInitScript(stops=>{
        const pos=stops.find(([id])=>id===new URL(location.href).searchParams.get('place'))?.[1];
        if(!pos)return;
        localStorage.setItem('little-borough.pune.profiles.v1',JSON.stringify([{name:'Guide Test',key:'c'.repeat(32),avatar:'bloom',primary:true}]));
        localStorage.setItem('little-borough.baner.v1',JSON.stringify({pos,camera:'street',time:16,mode:'walk',zoom:1,rain:false,sound:false,clockRuns:false,dynamicWeather:false}));
      },stops);
      for(const [id,,name,other] of stops){
        await page.goto(new URL('?place='+id,url).href,{waitUntil:'domcontentloaded'});
        await guide.getByRole('heading',{name,exact:true}).waitFor();
        await click('Play & visit');
        await $('.profile-next').click();
        await $('#world[data-scene="baner"]').waitFor();
        await $('#trip').waitFor();
        assert.equal(await $('#target').textContent(),name);
        await $('#trip').waitFor({state:'hidden',timeout:50000});
        await $('#action:visible').waitFor();
        await shot(id+'-arrival');
        assert.ok((await $('#action').innerText()).includes(name),name+' reached '+await $('#action').innerText());
        await page.keyboard.press('e');
        await $('.g-detail h3').waitFor();
        assert.equal(await $('.g-detail h3').textContent(),name);
        await $('.g-neighbours').getByRole('button',{name:other,exact:true}).click();
        assert.equal(await $('.g-detail h3').textContent(),other);
        if(id==='ir-g0zyywtdz2'){
          await $('.g-neighbours').getByRole('button',{name:'Faasos',exact:true}).click();
          assert.match(await $('.g-meta').first().innerText(),/Delivery only/);
        }
        await fits();await shot(id+'-shared');
      }
      assert.equal(mapsLoads,0);assert.deepEqual(errors,[]);
      console.log('Shared doors and queued visits OK');return;
    }
    if(size==='hours'){
      // In a New York browser advance from 10:59 am to 11:00 am in Pune,
      // then past closing, without navigating away or changing the filters.
      await page.addInitScript(()=>{
        window.instant=Date.parse('2026-12-28T05:29:00Z');
        Date.now=()=>window.instant;
      });
      const at=async iso=>page.evaluate(iso=>{
        window.instant=Date.parse(iso);document.dispatchEvent(new Event('visibilitychange'));
      },iso);
      await page.goto(new URL('?place=n2605733302',url).href);
      await guide.getByRole('heading',{name:'KFC',exact:true}).waitFor();
      assert.match(await $('.g-time').innerText(),/10:59 am/);
      assert.match(await $('.g-detail .g-meta').innerText(),/Opens at 11:00 am/);
      await at('2026-12-28T05:30:00Z');
      assert.match(await $('.g-detail .g-meta').innerText(),/Open until 11:00 pm/);
      await click('Discover');
      await guide.getByRole('searchbox').fill('KFC open now');
      assert.equal(await $('.g-place').count(),1);
      await at('2026-12-28T17:30:00Z');
      assert.equal(await $('.g-place').count(),0);
      await at('2026-12-29T05:30:00Z');
      assert.equal(await $('.g-place').count(),1);
      assert.deepEqual(errors,[]);
      console.log('Pune schedule in a New York browser OK');return;
    }
    if(size==='touch'||size==='overview'){
      await page.addInitScript(touch=>{
        localStorage.setItem('little-borough.pune.profiles.v1',JSON.stringify([{name:'Guide Test',key:'c'.repeat(32),avatar:'bloom',primary:true}]));
        localStorage.setItem('little-borough.baner.v1',JSON.stringify({pos:touch?[-16,-155]:[-24,-41],
          camera:touch?'street':'overview',time:16,mode:'walk',zoom:.9,rain:false,sound:false,clockRuns:false,dynamicWeather:false}));
      },touch);
      await page.goto(url.href,{waitUntil:'domcontentloaded'});
      await $('.profile-next').click();
      await page.waitForSelector('#loading',{state:'detached'});
      await $('#world[data-scene="baner"]').waitFor();
      if(touch)for(let i=0;i<4;i++)await page.keyboard.press(']');
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
      await shot('start');
      // Touch-generated compatibility clicks must not activate buttons in the
      // sheet that just opened. These four signs share the Emirus frontage.
      const targets=touch?[[44,449,'Irani Cafe'],[120,450,'Baokin'],[141,425,'Yana'],[258,470,'1BHK']]:
        [[700,110,'Baner Biz Bay'],[1050,257,'Amar Paradigm']];
      for(const [x,y,expected] of targets){
        if(touch)await page.touchscreen.tap(x,y);else await page.mouse.click(x,y);
        await $('.g-detail h3').waitFor();
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        assert.ok((await $('.g-detail h3').innerText()).includes(expected),expected);
        await fits();
        if(touch)await guide.getByRole('button',{name:'Close guide'}).tap();
        else if(expected==='Amar Paradigm'){
          await click('Enter building');
          await page.waitForSelector('#leave:visible');
          assert.match(await $('#leave').innerText(),/Exit at Gate 3/);
          assert.equal(await $('#action').isVisible(),false,'the same door should only appear once');
          await $('#leave').click();
          await page.waitForSelector('#leave',{state:'hidden'});
        }else await click('Close guide');
        await guide.waitFor({state:'hidden'});
      }
      assert.deepEqual(errors,[]);
      console.log(size+' OK · '+targets.length+' destinations');
      return;
    }
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#browse-guide:enabled');
    await shot('welcome');
    if(size==='pins')await page.evaluate(()=>{
      // Record the actual painted number centres. Several offices have an identical entrance.
      const proto=CanvasRenderingContext2D.prototype,drawText=proto.fillText;
      proto.fillText=function(text,x,y,...args){
        if(this.canvas.closest('.g-chart')&&/^[1-4]$/.test(text)){
          const point=this.getTransform().transformPoint({x,y}),rect=this.canvas.getBoundingClientRect();
          (window.pinCenters??={})[text]=[rect.left+point.x*rect.width/this.canvas.width,rect.top+point.y*rect.height/this.canvas.height];
        }
        return drawText.call(this,text,x,y,...args);
      };
    });
    await $('#browse-guide').click();
    await $('.g-place').first().waitFor();
    if(size==='pins'){
      const names=(await $('.g-place strong').allTextContents()).slice(0,4);
      await shot('shared-entrance');
      const centres=await page.evaluate(()=>window.pinCenters);
      assert.deepEqual(Object.keys(centres),['1','2','3','4']);
      for(const [index,name] of names.entries()){
        await page.touchscreen.tap(...centres[index+1]);
        await $('.g-detail h3').waitFor();
        assert.equal(await $('.g-detail h3').textContent(),name);
        await click('Places');await $('.g-place').first().waitFor();
      }
      assert.deepEqual(errors,[]);console.log('Shared entrance pins OK',names);return;
    }
    if(size==='links'||size==='live'){
      const search=guide.getByRole('searchbox');
      const live=guide.getByRole('button',{name:'Live search'});
      await search.fill('A & B + गल्लीत');
      const maps=new URL(await $('.g-summary a').getAttribute('href'));
      assert.equal(maps.searchParams.get('query'),'A & B + गल्लीत near Amar Paradigm, Baner, Pune');
      assert.equal(maps.origin,'https://www.google.com');
      assert.equal(mapsLoads,0);
      await fits();await shot('search');
      if(size==='links'){
        assert.equal(await live.count(),0);
        await search.fill('Food Pharmaish');
        await $('.g-place').first().click();
        const href=async name=>new URL(await guide.getByRole('link',{name,exact:true}).getAttribute('href'));
        assert.equal((await href('Google Maps')).searchParams.get('query_place_id'),'ChIJ71PLyo-_wjsR7nlxP3g6z_o');
        assert.equal((await href('Directions')).searchParams.get('destination_place_id'),'ChIJ71PLyo-_wjsR7nlxP3g6z_o');
        assert.equal((await href('Street View')).searchParams.get('viewpoint'),'18.5657687,73.7724668');
        await fits();await shot('links');
        assert.equal(mapsLoads,0);
      }else{
        await live.click();
        await click('Select sample place');
        assert.equal(await page.evaluate(()=>window.query),'A & B + गल्लीत near Amar Paradigm, Baner, Pune');
        assert.match(await $('.g-actions a').getAttribute('href'),/query_place_id=fake-place/);
        await fits();await shot('chosen');
        for(const [query,expected] of [['outside',/Outside the 700 m/],['empty',/No Google Maps/],['failure',/could not complete/]]){
          await guide.getByLabel('Live place search').fill(query);
          await click('Search');
          if(query==='outside')await click('Select sample place');
          await page.waitForFunction(re=>new RegExp(re).test(document.querySelector('.g-form [role=status]').textContent),expected.source);
        }
        assert.equal(mapsLoads,1);
        await click('Back to places');
        assert.equal(await search.inputValue(),'A & B + गल्लीत');
        assert.doesNotMatch(await page.evaluate(()=>JSON.stringify(localStorage)),/fake-place/);
      }
      assert.deepEqual(errors,[]);console.log(size+' OK');return;
    }
    if(size==='catalog'){
      const stats=await guide.evaluate(async panel=>{
        const find=q=>panel.querySelector(q);
        const more=()=>{while(find('.g-more'))find('.g-more').click();};
        more();
        const rows=[...panel.querySelectorAll('.g-place')].map(row=>[row.dataset.place,row.querySelector('strong').textContent]);
        const menus=new Set(),previews=new Set(),photos=new Set(),ids=new Set();
        let prices=0,hours=0,books=0,pages=0;
        for(const [id,name] of rows){
          const selector='.g-place[data-place="'+id+'"]';
          while(!find(selector)&&find('.g-more'))find('.g-more').click();
          find(selector).click();
          const url=new URL(find('.g-actions a').href);
          const links=[...panel.querySelectorAll('.g-detail .g-links a')];
          for(const title of ['Google Maps','Street View']){
            const a=links.find(link=>link.textContent===title);
            if(!a||new URL(a.href).origin!=='https://www.google.com'||a.target!=='_blank')throw Error('Invalid '+title+' link for '+id);
          }
          if(find('.g-detail h3').textContent!==name||ids.has(id)||!/^18\.\d+,73\.\d+$/.test(url.searchParams.get('destination'))){
            throw Error('Incorrect listing '+id+' '+name);
          }
          ids.add(id);
          const spans=panel.querySelectorAll('.g-hours');
          const book=find('.g-open-book');
          if(book){
            books++;
            pages+=Number(book.textContent.match(/(\d+) original photo/)?.[1]||0);
          }
          if(spans.length===7)hours++;
          else if(spans.length)throw Error('Missing weekday '+name);
          const buttons=[...panel.querySelectorAll('.g-menu-sources button')];
          for(const tab of buttons.length?buttons:[null]){
            tab?.click();
            find('.g-more-dishes')?.click();
            const values=panel.querySelectorAll('.g-dish strong');
            if(values.length&&!find('.g-menu-note a'))throw Error('Missing price source '+name);
            if(tab&&!tab.textContent.endsWith('· '+values.length))throw Error('Wrong number of prices '+name);
            for(const price of values){
              if(!/^₹[\d,.]+$/.test(price.textContent))throw Error('Missing price '+name);
              menus.add(id);prices++;
            }
          }
          for(const img of panel.querySelectorAll('img[src]')){
            const set=img.closest('.g-street')?previews:photos;
            if(set.has(img.src))continue;
            img.loading='eager';
            await img.decode();
            if(!img.naturalWidth)throw Error('Image failed '+img.src);
            set.add(img.src);
          }
          find('.g-actionbar .g-back').click();
        }
        return {places:ids.size,hours,menus:menus.size,prices,books,pages,previews:previews.size,photos:photos.size};
      });
      console.log('Browser directory check',stats);
      assert.equal(mapsLoads,0);
      const {guideSnapshot}=await import('../scripts/baner-guide-snapshot.mjs');
      const {all}=guideSnapshot().guide;
      assert.equal(stats.places,all.length);
      assert.equal(stats.menus,all.filter(p=>p.dishes?.length).length);
      assert.equal(stats.books,all.filter(p=>p.dishes?.length||p.menuPages?.length).length);
      assert.equal(stats.pages,all.reduce((total,p)=>total+(p.menuPages?.length||0),0));
      assert.equal(stats.prices,all.reduce((total,p)=>total+(p.dishes?.length||0),0));
      assert.equal(stats.hours,all.filter(p=>p.hours&&!p.temporarilyClosed).length);
      assert.ok(stats.places>1000&&stats.menus>=300&&stats.prices>=20000&&stats.hours>300&&stats.previews>=80&&stats.photos>=8);
      assert.deepEqual(errors,[]);return;
    }
    await fits();await shot('discover');
    const search=guide.getByRole('searchbox');
    await search.fill('dosa under ₹150');
    await $('.g-place').filter({hasText:'Way Down South'}).click();
    await guide.getByRole('heading',{name:'Way Down South'}).waitFor();
    await page.waitForFunction(()=>document.querySelector('.g-street img')?.naturalWidth>300);
    await shot('street-guide');
    if(await $('.g-expand').isVisible()){
      await click('Map');
      await $('.g-chart canvas').waitFor();
      await click('List');
    }
    await $('.g-dish img').first().scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>document.querySelector('.g-dish img').naturalWidth>0);
    assert.ok((await $('.g-dish').count())>=3);
    const selected=$('.g-dish.g-match');
    const price=Number((await selected.locator('strong').textContent()).replace(/[^0-9.]/g,''));
    assert.ok(price>0&&price<=150);
    await guide.getByLabel('Menu prices for').selectOption('2');
    assert.equal(Number((await selected.locator('strong').textContent()).replace(/[^0-9.]/g,'')),price*2);
    await guide.getByLabel('Menu prices for').selectOption('1');
    await click('Share');
    await page.waitForFunction(()=>window.shared);
    const shared=new URL(await page.evaluate(()=>window.shared));
    assert.equal(shared.searchParams.get('place'),'n11299739784');
    await fits();await shot('menu');
    await click('Save');
    await click('Close guide');
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForSelector('#browse-guide:enabled');
    await $('#browse-guide').click();
    await click('Saved');
    assert.ok((await $('.g-place').allTextContents()).some(s=>s.includes('Way Down South')));
    await click('Discover');
    await click('Filters');
    await guide.getByLabel('Total budget').selectOption('250');
    await guide.getByLabel('Food preference').selectOption('veg');
    await guide.getByLabel('Menu with prices').check();
    await guide.getByLabel('In-person visits').check();
    await click('Show places');
    assert.ok(await $('.g-place').count());
    assert.doesNotMatch(await $('.g-list').innerText(),/Delivery only|Temporarily closed/);
    await click('Clear');
    await search.fill('Baner Biz Bay');
    await $('.g-place').filter({hasText:'Baner Biz Bay'}).first().click();
    await guide.getByRole('button',{name:'We Idliwale Mini'}).click();
    await fits();await shot('details');
    assert.match(await guide.getByRole('link',{name:'Directions'}).getAttribute('href'),/^https:\/\/www.google.com\/maps\/dir\/\?api=1&destination=18\.\d+,73\.\d+/);
    await click('Plan a visit');
    await guide.getByRole('combobox',{name:'Day',exact:true}).selectOption({index:1});
    if(size==='compact'||size==='desktop')await guide.getByLabel('From Amar Paradigm').selectOption('300');
    await guide.getByLabel('Start time (IST)').fill('13:00');
    await fits();await shot('planner');
    await click('Find a plan');
    await $('.g-route').waitFor();
    assert.equal(await $('.g-stop').count(),2);
    assert.match(await $('.g-route').innerText(),/coffee|americano|espresso|cappuccino|latte|flat white/i);
    await fits();await shot('itinerary');
    const first=await $('.g-route').innerText();
    await click('Another plan');
    assert.notEqual(await $('.g-route').innerText(),first);
    if(await $('.g-expand').isVisible()){
      await click('Map');await click('Zoom guide in');await click('Fit guide map');await shot('map');
      await click('List');
    }
    await click('Close guide');
    await page.goto(new URL('?place=n2605733302',url).href);
    await guide.getByRole('heading',{name:'KFC',exact:true}).waitFor();
    await fits();
    await click('Play & visit');
    const playerName='G'+Date.now().toString(36)+size.slice(0,4);
    await $('#player-name').fill(playerName);
    await $('.profile-next').click();
    await page.waitForSelector('.face-grid');
    await $('.profile-next').click();
    await $('#world[data-scene="baner"]').waitFor();
    await $('#trip').waitFor();
    assert.match(await $('#target').textContent(),/KFC/);
    await shot('game');
    await $('#trip').click();
    await $('#sheet').getByRole('button',{name:'Stop route',exact:true}).click();
    await $('#view-mode').click();await shot('street');
    await $('#view-mode').click();
    await $('#nearby').click();
    await click('Saved');
    await $('.g-place').filter({hasText:'Way Down South'}).first().waitFor();
    await click('Close guide');
    await $('#phone').click();
    await $('[data-app=Discover]').waitFor();
    await shot('phone');
    await $('[data-app=Food]').click();
    await page.waitForSelector('.g-picks [aria-pressed=true][data-group=Food]');
    await click('Close guide');await $('#close').click();
    await $('#map').click();
    await $('#search').fill('Way Down South');
    await $('#results button').first().click();
    await $('#guide-details').click();
    await guide.getByRole('heading',{name:'Way Down South'}).waitFor();
    await click('Game map & taxi');
    assert.match(await $('#destination h3').textContent(),/Way Down South/);
    assert.equal(await $('#taxi').isEnabled(),true);
    await shot('atlas');
    await $('#close').click();
    await page.keyboard.press('g');
    await $('.g-place').first().waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await guide.isVisible(),false);
    if(size==='walk'){
      await $('#phone').click();
      await $('[data-app=Plan]').click();
      const origin=guide.getByRole('combobox',{name:'Start and finish'});
      if(await origin.count())await origin.selectOption('amar');
      await guide.getByRole('combobox',{name:'Day',exact:true}).selectOption({index:1});
      await guide.getByLabel('Start time (IST)').fill('13:00');
      await click('Find a plan');
      const names=await $('.g-stop>div>b').allTextContents();
      assert.equal(names.length,2);
      for(let i=0;i<=names.length;i++){
        const finished=i===names.length;
        const target=finished?'Amar Paradigm':names[i];
        await click(finished?'Return to start':i?'Go to stop '+(i+1):'Try in game');
        await $('#trip').waitFor();
        assert.equal(await $('#target').textContent(),target);
        await $('#trip').waitFor({state:'hidden',timeout:100000});
        await shot('arrival-'+i);
        const visited=await page.evaluate(user=>JSON.parse(localStorage.getItem('little-borough.baner-guide.visited.'+user)),playerName.toLowerCase());
        assert.ok(visited?.length>=Math.min(i+1,names.length));
        console.log('Arrived',target,await $('#toast').innerText());
        if(!finished){
          await $('#nearby').click();
          await click('Continue your outing');
          assert.equal(await $('.g-stop .g-num').filter({hasText:'✓'}).count(),i+1);
          await shot('progress-'+i);
        }
      }
      await $('#nearby').click();
      assert.equal(await guide.getByRole('button',{name:'Continue your outing'}).count(),0);
      await click('Close guide');
      await $('#action').click();
      await page.waitForSelector('#leave:visible');
      await shot('lobby');
      await $('#leave').click();
      await page.waitForSelector('#leave',{state:'hidden'});
      await page.waitForSelector('#action:visible');
      assert.match(await $('#action').innerText(),/Enter Amar Paradigm/);
    }
    assert.deepEqual(errors,[]);
    console.log(size+' OK');
  }catch(err){
    console.error(size,errors);
    if(await guide.isVisible())console.error((await guide.ariaSnapshot()).slice(0,1200));
    console.error((await page.locator('body').innerText().catch(()=>'' )).slice(0,550));
    await shot('failure').catch(()=>{});throw err;
  }finally{await context.close();}
}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:existsSync(chrome)?chrome:undefined});
  try{
    for(const size of process.argv.length>4?process.argv.slice(4):[...Object.keys(sizes).filter(size=>size!=='live'),'arrival','hours','catalog','walk'])await verify(browser,size);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
