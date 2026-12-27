// Run against a local preview. Usage: node scripts/test-hud.cjs http://127.0.0.1:4173 <output> [controls|map|indoor|phone|travel|driving|rail|bus|sizes|guest]
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {existsSync,mkdirSync}=require('node:fs');
const {chromium}=require('playwright');
const url=new URL(process.argv[2]),out=process.argv[3];
assert(out&&url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname),'Local URL and screenshot directory required');
mkdirSync(out,{recursive:true});
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const suites=['controls','map','indoor','phone','travel','driving','rail','bus','sizes','guest'];
const desktop=[1248,702,false],phone=[390,844,true],small=[320,600,true],wide=[568,320,true];
async function run(browser,suite,[width,height,touch]){
  const context=await browser.newContext({viewport:{width,height},isMobile:touch,hasTouch:touch,reducedMotion:'reduce',acceptDownloads:false});
  const page=await context.newPage(),errors=[];
  const $=selector=>page.locator(selector),btn=name=>page.getByRole('button',{name,exact:typeof name==='string'});
  const click=async target=>{
    const el=typeof target==='string'?$(target):target;
    if(touch)await el.tap();else await el.click();
  };
  const key=k=>page.keyboard.press(k);
  const hidden=q=>$(q).waitFor({state:'hidden'});
  const shot=async name=>{
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:join(out,suite+'-'+width+'-'+name+'.png')});
  };
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack?.slice(0,400));});
  await page.route('**/*',route=>route.request().url().startsWith(url.origin+'/')?route.continue():route.abort());
  const title=async text=>assert.equal(await $('#title').textContent(),text);
  const game=async (extra={})=>{
    await page.addInitScript(state=>{
      localStorage.setItem('little-borough.pune.profiles.v1',JSON.stringify([{name:'Local Controls',key:'c'.repeat(32),avatar:'bloom',primary:true}]));
      localStorage.setItem('little-borough.baner.v1',JSON.stringify({pos:[-18,23.5],camera:'overview',time:16,mode:'walk',zoom:.95,sound:false,clockRuns:false,...state}));
    },extra);
    await page.goto(url.href);
    await play();
  };
  async function play(){
    const start=$('.profile-next');
    if(touch)await start.tap({timeout:20000});else await start.click({timeout:20000});
    await $('#loading').waitFor({state:'detached',timeout:20000});
    await $('#world[data-scene="baner"]').waitFor();
  }
  async function search(name){
    if(await $('#map-return').isVisible())await click('#map-return');
    await $('#search').fill(name);
    await click($('#results button').filter({hasText:name}).first());
    assert.equal(await $('#destination h3').textContent(),name);
  }
  const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  async function controls(state,selector='#hud button,#pad,#camera button,#studio button'){
    await settle();
    const issues=await page.evaluate(selector=>{
      const shown=el=>el.checkVisibility({visibilityProperty:true})&&el.getBoundingClientRect().width>0;
      const items=Array.from(document.querySelectorAll(selector)).filter(shown);
      const problems=[];
      const box=el=>el.getBoundingClientRect();
      const overlap=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
      const name=el=>el.id||el.textContent.trim().slice(0,35)||el.className;
      const north=document.querySelector('#radar span');
      if(shown(north)){
        const marker=box(north),map=box(north.parentElement);
        if(marker.x<map.x+2||marker.right>map.right-2||marker.y<map.y+2||marker.bottom>map.bottom-2)problems.push('North cut off');
      }
      for(const [i,el] of items.entries()){
        const r=box(el),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
        const size=[Math.round(r.width),Math.round(r.height)].join('×');
        if(r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5)problems.push(name(el)+' outside');
        if(r.width<43.9||r.height<43.9)problems.push(name(el)+' small '+size);
        if(!el.contains(hit))problems.push(name(el)+' covered by '+(hit?name(hit):'nothing'));
        for(const other of items.slice(i+1))if(overlap(r,box(other)))problems.push(name(el)+' overlaps '+name(other));
        for(const badge of document.querySelectorAll('#tip,#toast,#meter'))if(shown(badge)&&overlap(r,box(badge)))problems.push(name(el)+' under '+name(badge));
      }
      return problems;
    },selector);
    assert.deepEqual(issues,[],state+' '+issues.join(', '));
  }
  try{
    if(suite==='guest'){
      await page.goto(url.href);
      await click('#browse-guide');
      await $('#guide .g-place').filter({hasText:'Syngenta India'}).first().click();
      await click($('#guide').getByRole('button',{name:'Save',exact:true}));
      await click(btn('Play & visit'));
      await $('#player-name').fill('Door'+Date.now().toString(36));await shot('name');
      await click('.profile-next');await $('.face-grid').waitFor();await shot('avatars');
      await play();
      await $('#toast').filter({hasText:'Syngenta India'}).waitFor();
      await shot('arrival');
      await click('#nearby');await click($('#guide').getByRole('button',{name:'Saved',exact:true}));
      await $('#guide .g-place').filter({hasText:'Syngenta India'}).first().waitFor();
      await click(btn('Close guide'));await click('#phone');await click('[data-app=Maps]');
      await click($('.pin-row button:first-child').filter({hasText:'Syngenta India'}));
      assert.equal(await $('#save-place').getAttribute('aria-pressed'),'true');
      await click('#save-place');await click('#close');
      await click('#nearby');await click($('#guide').getByRole('button',{name:'Saved',exact:true}));
      assert.equal(await $('#guide .g-place').count(),0);
    }else if(suite==='map'){
      await game();
      await click('#map');
      await controls('map filters','.search-row button,#search');
      assert.equal(await $('.search-row button :is(canvas,svg)').count(),4);
      assert.ok(await $('.search-row button').evaluateAll(list=>list.every(b=>b.scrollWidth<=b.clientWidth)),'Full map filter labels');
      await $('#all-places').press('ArrowRight');
      assert.equal(await $('#restaurants').getAttribute('aria-pressed'),'true');
      await $('#restaurants').press('Home');
      assert.equal(await $('#all-places').getAttribute('aria-pressed'),'true');
      await shot('nearby');
      await click(btn('Zoom map in'));await click(btn('Zoom map out'));await click(btn('Centre on me'));
      await click('#map-traffic');await click('#map-traffic');
      const a='Mitra The Quarter Bar',b='Heaven Rooftop & Club';
      await search(a);await click('#save-place');await search(b);
      assert.equal(await $('#save-place').getAttribute('aria-pressed'),'false');
      await click('#save-place');
      if(await $('#map-return').isVisible())await click('#map-return');
      await click('#saved-filter');assert.equal(await $('#results button[data-id]').count(),2);
      await click('#close');await page.reload();await play();
      await click('#district');await click('#saved-filter');
      assert.equal(await $('#results button[data-id]').count(),2);
      await click($('#results button').filter({hasText:a}));await click('#guide-details');
      await $('#guide .g-detail h3').filter({hasText:a}).waitFor();
      const bookmark=$('#guide .g-actionbar button[aria-pressed]');
      assert.equal(await bookmark.getAttribute('aria-pressed'),'true');
      await click(bookmark);await click(btn('Close guide'));
      await hidden('#guide');
      await $('#save-place[aria-pressed="false"]').waitFor();
      if(await $('#map-return').isVisible())await click('#map-return');
      assert.equal(await $('#results button[data-id]').count(),1);
      assert.match(await $('#results').textContent(),/Heaven Rooftop/);
      await click('#all-places');
      await search('Sanjot');
      assert.match(await $('#navigate').textContent(),/Walk.*232 m.*25s/);
      assert.match(await $('#taxi').textContent(),/1\.25 km/);
      await click('#fit-route');await shot('route');
      if(await $('#map-return').isVisible())await click('#map-return');
      await $('#search').fill('missing location zzz');
      assert.equal(await $('#destination').isVisible(),false);
      assert.equal(await $('#taxi').isVisible(),false);
      await $('#search').press('Enter');assert.ok(await $('#sheet').isVisible());
      await $('#search').fill('Food Farmaish');await $('#search').press('Enter');
      await $('#destination').waitFor();
      if(!touch||height>720){
        await $('#map-front').waitFor();
        await page.waitForFunction(()=>document.querySelector('#map-front img').naturalWidth>0);
        assert.equal(await $('#results .chosen').isVisible(),false,'A single match becomes the storefront preview');
        await controls('map preview','#map-front,#guide-details,#navigate,#taxi,#map-listing');
      }
      await shot('food');
      await controls('map tools','.map-view button');
      const scale=await $('#scale').boundingBox(),credit=await $('.map-view .credit').boundingBox();
      assert.ok(credit.x+credit.width<scale.x,'Map credits and distance scale must be separate');
      await click('#navigate');await $('#trip').waitFor();
      assert.match(await $('#journey').textContent(),/WALK/);
      assert.equal(await $('#target').textContent(),'Food Farmaish');
      await controls('route');await shot('navigating');
      await click('#trip');await click(btn('View on map'));await $('#paper').waitFor();
      await key('Escape');await title('Food Farmaish');
      await click(btn('Resume'));await click('#stop-route');await hidden('#trip');
      await click('#map');await click('#restaurants');await search('Food Farmaish');
      await click('#taxi');await $('#trip').waitFor();await controls('taxi');
      await hidden('#metro');await hidden('#trails');
      await click('#map');assert.equal(await $('#navigate').isVisible(),false);
      await click('#taxi');await click(btn('End taxi ride'));await hidden('#trip');
    }else if(suite==='controls'){
      await game({pos:[155,71],camera:'street',zoom:1.12});
      await controls('street');await shot('street');
      assert.deepEqual(await $('#bar nav [role=group]').evaluateAll(groups=>groups.map(g=>[...g.querySelectorAll('button')].map(b=>b.id))),
        [['map','nearby'],['ride','metro'],['trails','photo']]);
      if(!touch){
        await page.mouse.move(600,330);await $('#point-label').waitFor();await shot('hover');
        await page.mouse.click(600,330,{button:'right'});await hidden('#sheet');await hidden('#guide');
        await page.mouse.down();await page.mouse.move(730,350);await page.mouse.move(600,330);await page.mouse.up();
        await hidden('#sheet');await hidden('#guide');
      }
      if(await $('#lens-tools').isVisible())await click('#lens-tools');
      await controls('lens');await click('#turn-right');await click('#turn-left');
      await click('#minus');await click('#reset-view');await click('#plus');
      await click('#view-mode');await hidden('#turn-left');await shot('overview');
      await click(await $('#radar').isVisible()?'#radar':'#district');await $('#paper').waitFor();await key('Escape');await hidden('#sheet');
      await click('#clock');await title('Time & weather');
      await click($('#body button').filter({hasText:'Monsoon rain'}));
      await click('#close');await $('#conditions').filter({hasText:'Rain'}).waitFor();
      await key('u');await hidden('#map');await controls('minimal');await shot('minimal');
      await click('#fold');await $('#map').waitFor();
      await click('#menu');await shot('options');
      const tab=name=>page.getByRole('tab',{name,exact:true});
      await controls('menu tabs','[role=tab],#close');
      assert.ok(await $('#title').evaluate(el=>el.scrollWidth<=el.clientWidth),'Show the entire menu heading');
      assert.equal(await tab('Explore').getAttribute('aria-selected'),'true');
      await click(tab('Settings'));await shot('settings');
      await click($('#body .option').filter({hasText:'Controls & credits'}));await title('How to play');
      await key('Escape');assert.equal(await tab('Settings').getAttribute('aria-selected'),'true');
      await click('#sound-switch');assert.equal(await $('#sound-switch').getAttribute('aria-pressed'),'true');
      await click('#sound-switch');assert.equal(await $('#sound-switch').getAttribute('aria-pressed'),'false');
      await click($('#body .option').filter({hasText:'Time & weather'}));await title('Time & weather');
      await click('#back');assert.equal(await tab('Settings').getAttribute('aria-selected'),'true');
      const vertical=height<=520&&width>height;
      assert.equal(await $('.menu-tabs').getAttribute('aria-orientation'),vertical?'vertical':'horizontal');
      await tab('Settings').focus();await key(vertical?'ArrowDown':'ArrowRight');
      assert.equal(await tab('Profile').getAttribute('aria-selected'),'true');
      await $('#body .option').filter({hasText:'Switch profile'}).waitFor();await shot('profile');
      await key('Home');assert.equal(await tab('Explore').getAttribute('aria-selected'),'true');
      await click($('#body .option').filter({hasText:'Rides'}));await title('Choose your ride');
      await click('#back');await click($('#body .option').filter({hasText:'Pink Line'}));await title('Pune Metro');
      await click('#back');await click($('#body .option').filter({hasText:'Baner guide'}));
      await click(btn('Close guide'));await title('Little Borough · Pune');
      await click($('#body .option').filter({hasText:'Apps, messages'}));
      await click('[data-app=Weather]');await click(btn('Time and weather controls'));
      for(const name of ['Weather','Pune','Little Borough · Pune']){await click('#back');await title(name);}
      await click($('#body .option').filter({hasText:'Baner passport'}));
      await click($('#body .option').filter({hasText:'Restaurants'}));
      await click($('#body .option').first());await $('#paper').waitFor();
      for(const name of ['Restaurants','Baner passport','Little Borough · Pune']){await key('Escape');await title(name);}
      await click('#close');
      await click('#photo');await controls('photo');await shot('camera');
      await click('#selfie');await click('#filter');await click('#capture');await hidden('#camera');
      await click('#phone');await click('[data-app=Gallery]');await shot('gallery');
      await click('#back');await click('[data-app=Film]');await click(btn('Fly a drone'));
      await controls('film');await shot('film');await click(btn('+ Frame 0'));await click(btn('Undo'));
      await click(btn('Exit'));await $('#hud').waitFor();
    }else if(suite==='indoor'){
      await game();await click('#action');await $('#world[data-scene=inside]').waitFor({timeout:16000});
      await controls('inside');await shot('room');
      await click('#directory');await shot('directory');
      await click($('#body .option').filter({hasText:'Explore this floor'}));
      await click('#back');await title('Choose a floor');
      const floors=$('.floor-list button');
      assert.equal(await floors.count(),10);
      await click(floors.nth(8));await controls('rooftop');await shot('roof');
      await click('#floors');await shot('basement');await click('#directory');
      assert.equal(await floors.nth(9).getAttribute('aria-current'),'true');
      await click(floors.first());await click('#leave');await $('#world[data-scene=baner]').waitFor();
    }else if(suite==='phone'){
      await game();await click('#phone');await shot('apps');
      for(const name of ['Maps','Cab','Camera','Gallery','Music','Weather','Messages','Friends','Film','Discover','Food','Plan']){
        await click('[data-app="'+name+'"]');
        if(['Discover','Food','Plan'].includes(name)){
          await $('#guide').waitFor();await click(btn('Close guide'));
        }else if(name==='Camera'){
          await click('#return');
        }else{
          if(name==='Maps'){
            await click($('#sheet').getByRole('button',{name:'Open street map'}));await $('#paper').waitFor();await key('Escape');await title('Maps');
          }else if(name==='Weather'){
            await click(btn('Time and weather controls'));await click('#back');await title('Weather');
          }else if(name==='Cab'){
            await click(btn('Where to?'));await click('#back');await title('Cab');
          }
          await click('#back');
        }
        if(!await $('#sheet').isVisible())await click('#phone');
        await title('Pune');
      }
      await click('#close');await controls('returned');
    }else if(suite==='driving'){
      await game({time:9,dynamicWeather:false});
      const option=name=>click($('#body .option').filter({hasText:name}).first());
      const turn=()=>touch?click('#drive-view'):key('v');
      const atSpeed=async min=>page.waitForFunction(limit=>{
        const match=document.getElementById('speed').textContent.match(/(\d+) km\/h/);
        return match&&Number(match[1])>=limit;
      },min,{timeout:22000});
      if(touch){
        await click('#ride');await option('Driving options');
        await click(btn('Auto-accelerate'));await click(btn('Resume game'));
      }
      await click('#ride');await option('Garage');
      await click(btn('Coupé'));await click(btn('Paprika'));await shot('garage');
      await click(btn('Drive Coupé'));await $('#speed').waitFor();
      if(touch)await click('#pedal-gas');else await page.keyboard.down('w');
      await atSpeed(112);
      await controls('driving at speed');await shot('chase');
      if(touch){
        await click('#pedal-brake');
        assert.equal(await $('#pedal-gas').getAttribute('aria-pressed'),'false');
      }else await page.keyboard.up('w');
      await turn();await $('#hud.cockpit').waitFor();await controls('dashboard');await shot('dashboard');
      await turn();await $('#speed').waitFor();await shot('overview');
      await turn();await shot('aerial');
      await turn();await turn();
      assert.equal(await $('#drive-view span').textContent(),'Dashboard');
      if(touch){
        const b=await $('#pedal-hand').boundingBox();
        await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();
      }else await page.keyboard.down('Space');
      await $('#speed').filter({hasText:/\s0 km\/h/}).waitFor({timeout:12000});
      if(touch)await page.mouse.up();else await page.keyboard.up('Space');
      await settle();
      if(touch){await click('#ride');await option('Instant replay');}
      else await key('i');
      await $('#studio .shot-seek').waitFor();await click(btn('Pause'));
      // Reduced motion starts with one camera, without automatic cuts.
      await click(btn('Chase'));await btn('Roadside').waitFor();
      await controls('replay','#studio button');await shot('replay');
      await click(btn('Exit'));await hidden('#studio');
      if(touch){await click('#ride');await option('Driving options');await option('Recover vehicle');}
      else await key('r');
      await $('#toast').filter({hasText:'Back on the road'}).waitFor();
      if(touch)await click('#action');
      else{
        await page.keyboard.down('s');await $('#speed').filter({hasText:/^R\s/}).waitFor();
        await page.keyboard.up('s');await key('f');
      }
      await hidden('#speed');await controls('parked');
    }else if(suite==='travel'){
      await game();await click('#ride');await shot('rides');
      assert.equal(await $('.ride-choice').count(),9);
      await click(btn('Taxi'));await search('Food Farmaish');await click('#taxi');
      await $('#trip').waitFor();await controls('taxi');await shot('taxi');await click('#ride');await click(btn('End taxi ride'));
      for(const mode of ['Cycle','Auto','Scooter','Motorcycle','Car']){
        await click('#ride');await click(btn(mode));await hidden('#sheet');await controls(mode);await shot(mode);
        if(height>width)assert.ok(await $('#radar').isVisible());
        assert.equal(await $('#ride-name').textContent(),'Ride');
        if(await $('#speed').isVisible()&&mode!=='Car')await click('#action');
      }
      await $('#speed').waitFor();
      await click('#map');await search('Food Farmaish');
      assert.match(await $('#navigate').textContent(),/Start GPS/);
      await click('#navigate');await $('#trip').waitFor();await controls('GPS');await shot('gps');
      await click('#metro');await $('.rail-origin select').selectOption('2');await click('[data-station="4"]');
      await click(btn('Taxi to gate'));await click($('.rail-access button').last());
      await $('#paper').waitFor();await key('Escape');await title('Pune Metro');
      assert.equal(await $('.rail-origin select').inputValue(),'2');
      assert.equal(await $('[data-station="4"]').getAttribute('aria-pressed'),'true');
      assert.equal(await $('#board-metro').textContent(),'Taxi + metro');
      await key('Escape');await $('#speed').waitFor();
      await click('#ride');await click(btn('Public bus'));await shot('bus');await key('Escape');
      await $('.ride-grid').waitFor();await click('#close');await $('#speed').waitFor();
      assert.match(await $('#journey').textContent(),/GPS/);
      assert.equal(await $('#target').textContent(),'Food Farmaish');
      for(let i=0;i<3;i++){await click('#drive-view');await controls('drive'+i);await shot('drive'+i);}
      await click('#stop-route');await hidden('#trip');
      await click('#action');await hidden('#speed');
      const choose=label=>click($('#body .option').filter({hasText:label}).first());
      await click('#trails');await choose('Time trials');await choose('Amar Straight');
      await $('#trip').waitFor();await controls('trial start');await shot('time-trial');
      assert.equal(await $('#target').textContent(),'Amar Straight');
      await click('#trip');await click(btn('End time trial'));await hidden('#trip');
      await click('#trails');await choose('Taxi driver');await choose('Taste of Indore');
      await $('#trip').waitFor();await controls('taxi pickup');
      await click('#action');await settle();
      await page.waitForFunction(()=>document.getElementById('target').textContent==='Taste of Indore');
      await click('#trip');await click(btn('End taxi trip'));await hidden('#trip');
      await click('#trails');await choose('Boost runs');await choose('Baner breakfast');await $('#trip').waitFor();
      await controls('street run');await shot('run');await click('#action');await click('#trip');
      await click(btn('End run'));await hidden('#trip');await controls('finished');
    }else if(suite==='bus'){
      await game();await click('#ride');await click(btn('Public bus'));
      await click(btn('Speed 1×'));await click(btn('Speed 3×'));await click(btn('Walk & ride'));
      await $('#trip').waitFor();await controls('bus');await shot('active');
      await click('#ride');await title('Bus journey');await click(btn('Resume'));
      await $('#journey').filter({hasText:'PMPML'}).waitFor({timeout:70000});
      await controls('aboard');await shot('aboard');
      await $('#trip').waitFor({state:'hidden',timeout:100000});await controls('got off');
      await shot('arrival');
    }else if(suite==='rail'){
      await game({pos:[302,-434]});
      await click('#metro');await click('button[data-station="4"]');await shot('planner');
      await click('#board-metro');await $('#rail').waitFor();await controls('station');await shot('station');
      if(await $('#rail-view').textContent()==='Skip wait'&&await $('#rail-view').isEnabled())await click('#rail-view');
      await $('#world[data-scene=metro]').waitFor({timeout:30000});await click('#rail-rate');
      await click('#rail-phone');await click('#close');await click('#rail-photo');await click('#return');
      await click('#rail-view');await controls('on train');await shot('train');
      await click('#rail-trip');await click(btn('Resume'));
      await $('#world[data-scene=baner]').waitFor({timeout:85000});
      await hidden('#rail');await controls('arrival');await shot('exit');
    }else if(suite==='sizes'){
      await game();
      const resize=async stage=>{
        for(const [width,height] of [[320,568],[360,740],[375,667],[390,844],[430,896],[480,320],[568,320],[667,375],[820,420],[800,600],[768,1024],[960,540],[1024,768],[1366,768]]){
          await page.setViewportSize({width,height});await controls(stage+' '+width+'×'+height);
        }
      };
      await resize('walking');await click('#view-mode');await resize('street');
      await click('#map');await search('Sanjot');await click('#navigate');await $('#trip').waitFor();
      await resize('route');await click('#stop-route');
      await click('#ride');await click(btn('Car'));await $('#speed').waitFor();
      await resize('car');await click('#drive-view');await resize('alternate camera');
      if(!await $('#photo').isVisible())await click('#drive-view');
      await click('#photo');await resize('photo');
    }
    assert.deepEqual(errors,[]);
    console.log(suite,width,'passed');
  }catch(e){
    await shot('error').catch(()=>{});throw e;
  }finally{await context.close();}
}
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||(existsSync(chrome)?chrome:undefined)});
  let failures=0;
  try{
    for(const suite of process.argv.length>4?process.argv.slice(4):suites){
      assert(suites.includes(suite),'Unknown suite '+suite);
      const screens=['sizes','driving'].includes(suite)?[phone,desktop]:suite==='rail'?[small]:['guest','bus'].includes(suite)?[phone]:[desktop,phone,small,wide];
      for(const size of screens)try{await run(browser,suite,size);}
      catch(error){console.error(suite,size[0],error.stack?.slice(0,680));failures++;}
    }
  }finally{await browser.close();}
  if(failures)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
