// Requires Playwright. Run against an isolated local preview with in-memory profiles.
// node scripts/test-online.cjs http://127.0.0.1:4173 <output directory> [rounds]
const assert=require('node:assert/strict');
const {mkdirSync,writeFileSync,existsSync}=require('node:fs');
const {join}=require('node:path');
const {randomBytes}=require('node:crypto');
const {setTimeout:pause}=require('node:timers/promises');

const base=new URL(process.argv[2]||'http://127.0.0.1:4173');
const hosts=['localhost','127.0.0.1','[::1]'];
assert(base.protocol==='http:'&&hosts.includes(base.hostname),'Local HTTP preview only');
const out=process.argv[3];
assert(out,'Specify an output directory for the screenshots and measurements');
const rounds=Number(process.argv[4]||1);
assert(Number.isSafeInteger(rounds)&&rounds>0,'Specify a positive number of rounds');
const {chromium}=require('playwright');
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const people=['Mira','Sahil'].map((name,i)=>({
  name:name+' '+randomBytes(2).toString('hex'),avatar:i?'bloom':'monsoon',
  key:randomBytes(16).toString('hex'),primary:true
}));

function bootstrap({profile,pos,hosts,other,peer}){
  if(!hosts.includes(location.hostname))return;
  if(!localStorage.getItem('little-borough.pune.profiles.v1')){
    localStorage.setItem('little-borough.pune.profiles.v1',JSON.stringify([profile]));
    localStorage.setItem('little-borough.baner.v1',JSON.stringify({
      pos,zoom:1.6,camera:'overview',mode:'walk',time:13,sound:false,clockRuns:false,dynamicWeather:false
    }));
  }
  const probe=window.probe={opens:0,sockets:new Set(),draws:[[],[]],keys:[],peer};
  const label=CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText=function(text,x,y,...rest){
    if(text===other&&document.querySelector('#world')?.dataset.scene==='inside'){
      probe.indoorLabel=Date.now();
    }
    return label.call(this,text,x,y,...rest);
  };
  window.WebSocket=class extends WebSocket{
    constructor(url,...args){
      if(!hosts.includes(new URL(url,location.href).hostname))throw Error('Non-local WebSocket blocked');
      super(url,...args);
      this.addEventListener('open',()=>{probe.opens++;probe.sockets.add(this);});
      this.addEventListener('close',()=>probe.sockets.delete(this));
    }
  };
  for(const type of ['keydown','keyup'])addEventListener(type,e=>{
    if(['a','d'].includes(e.key)&&!e.repeat)probe.keys.push(Date.now());
  },true);
}

// Track actual avatar draw calls. Nameplates shift independently near a
// doorway. The 44×60 sprites use a unique coat colour for each profile.
function trackSprites(colours){
  const ctx=document.querySelector('#world').getContext('2d'),draw=ctx.drawImage;
  const known=new WeakMap();
  let sequence=0;
  ctx.drawImage=function(sprite){
    draw.apply(this,arguments);
    if(sprite.width!==44||sprite.height!==60)return;
    const m=ctx.getTransform();
    const indoor=ctx.canvas.dataset.scene==='inside';
    if(Math.abs(Math.abs(m.a)-(indoor?1:.8))>.001)return;
    if(!known.has(sprite)){
      const pixels=sprite.getContext('2d').getImageData(0,0,44,60).data;
      let who=-1;
      for(let i=0;i<pixels.length&&who<0;i+=4){
        who=colours.indexOf((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]);
      }
      known.set(sprite,{who,frame:++sequence});
    }
    const {who,frame}=known.get(sprite);
    if(who>=0&&m.e>0&&m.e<ctx.canvas.width&&m.f>0&&m.f<ctx.canvas.height){
      const point={t:Date.now(),x:m.e,y:m.f,frame};
      if(!indoor)probe.draws[who].push(point);
      else if(who===probe.peer)probe.indoor=point;
    }
  };
}

async function play(page,i,colours){
  page.setDefaultTimeout(18000);
  await page.route('**/*',route=>hosts.includes(new URL(route.request().url()).hostname)?route.continue():route.abort());
  await page.addInitScript(bootstrap,{profile:people[i],pos:i?[304,-395]:[-18,23.5],hosts,other:people[1-i].name,peer:1-i});
  await page.goto(base.href,{waitUntil:'domcontentloaded'});
  await page.locator('.profile-next',{hasText:'Play'}).click();
  await page.locator('#loading').waitFor({state:'detached'});
  await page.evaluate(trackSprites,colours);
  await page.waitForFunction(id=>probe.draws[id].length>=2,i);
  assert.equal(await page.evaluate(()=>probe.opens),0,'Solo opened a socket');
  await page.keyboard.press('p');
  await page.getByText('Friends',{exact:true}).first().click();
}

async function joinRoom(page,code){
  await page.getByLabel('Room code').fill(code);
  await page.getByText('Join',{exact:true}).click();
}

async function pairVisible(page){
  await page.waitForFunction(()=>!document.hidden&&probe.sockets.size===1&&
    probe.draws.every(frames=>frames.length>=3&&frames.at(-3).t>Date.now()-500));
}

async function gap(page){
  return page.evaluate(()=>probe.draws[1].at(-1).x-probe.draws[0].at(-1).x);
}

async function meet(pages){
  const [a,b]=pages;
  await a.getByText('Create private room',{exact:true}).click();
  const label=await a.locator('.player-card strong').innerText();
  assert.match(label,/^Room [A-F0-9]{8}$/);
  await joinRoom(b,label.slice(5));
  await Promise.all(pages.map(async(page,i)=>{
    await page.locator('.members').getByText(people[1-i].name,{exact:true}).waitFor();
    await page.keyboard.press('p');
    await page.locator('dialog[open]').waitFor({state:'hidden'});
    await pairVisible(page);
  }));
  await pause(600);
  assert((await Promise.all(pages.map(gap))).every(dx=>dx>10),'Players overlap at the meeting point');
  return label.slice(5);
}

async function leave(page){
  await page.locator('.crew-badge').click();
  await page.getByText('Leave room',{exact:true}).click();
  await page.locator('.crew-badge').waitFor({state:'hidden'});
  await page.waitForFunction(()=>probe.sockets.size===0);
}

async function interiors(pages,capture){
  const [a,b]=pages;
  const together=async()=>Promise.all(pages.map(p=>p.waitForFunction(()=>
    Date.now()-probe.indoor?.t<250&&Date.now()-probe.indoorLabel<250)));
  await meet(pages);
  for(const page of pages){
    await page.keyboard.press('e');
    await page.locator('#world[data-scene="inside"]').waitFor();
  }
  await together();
  await pause(400);
  await capture('lobby');
  for(const [actor,observer,key] of [[a,b,'a'],[b,a,'d']]){
    const x=await observer.evaluate(()=>probe.indoor.x);
    await actor.keyboard.down(key);
    await pause(350);
    await actor.keyboard.up(key);
    await observer.waitForFunction(x=>Math.abs(probe.indoor.x-x)>2,x);
  }
  await a.keyboard.press('f');
  await a.locator('.floor-list button').nth(3).click();
  await pause(650);
  for(const p of pages)assert.ok(await p.evaluate(()=>Date.now()-Math.max(probe.indoor.t,probe.indoorLabel)>300),
    'Player or name visible on another floor');
  await b.locator('.crew-badge').click();
  await b.locator('.members').getByText(/Floor 3/i).waitFor();
  await b.getByText('Take lift',{exact:true}).click();
  await together();
  for(const p of pages)assert.match(await p.locator('#street').innerText(),/^3 /);
  await capture('reunited');
  for(const p of pages)await p.locator('#leave').click();
  await Promise.all(pages.map(pairVisible));
  await Promise.all(pages.map(leave));
}

async function measure(pages,who,key,hold,sprint=false){
  const actor=pages[who],viewer=pages[1-who];
  if(sprint)await actor.keyboard.down('Shift');
  await actor.keyboard.down(key);
  await pause(hold);
  await actor.keyboard.up(key);
  if(sprint)await actor.keyboard.up('Shift');
  const [down,up]=await actor.evaluate(()=>probe.keys.slice(-2));
  await pause(750);
  const frames=await viewer.evaluate(({who,down})=>{
    const all=probe.draws[who];
    return all.slice(all.findLastIndex(p=>p.t<down));
  },{who,down});
  const start=frames[0],end=frames.at(-1),sign=key==='d'?1:-1;
  assert(start?.t<down&&end.t>up+400,'Observer stopped painting the other player');
  const first=frames.find(p=>sign*(p.x-start.x)>0);
  assert(first&&sign*(end.x-start.x)>1,'No visible '+key+' movement from '+people[who].avatar);
  const stopped=frames[frames.findLastIndex(p=>p.x!==end.x||p.y!==end.y)+1];
  const path=frames.filter(p=>p.t>=first.t&&p.t<=stopped.t);
  const result={avatar:people[who].avatar,key,sprint,heldMs:up-down,startMs:first.t-down,
    stopMs:Math.max(0,stopped.t-up),pixels:end.x-start.x,positions:new Set(frames.map(p=>p.x)).size,
    poses:new Set(path.map(p=>p.frame)).size,
    fps:Math.round(1000*(frames.length-1)/(end.t-start.t))};
  console.log(JSON.stringify(result));
  assert(result.positions>=3,'The player jumped directly to the destination');
  assert(result.poses>=2,'The remote avatar slid without animating');
  assert(end.t-stopped.t>=180,'The player continued moving after key release');
  return result;
}

// A start/stop test alone can pass with a renderer that cuts corners or
// keeps sliding in the previous direction. Reverse without pausing instead.
async function reversals(pages,who,keys){
  const actor=pages[who],viewer=pages[1-who];
  // Finish back at the entrance. An odd number of legs leaves players
  // outside the other phone's viewport during the later reconnect test.
  const path=[...keys,...keys,...keys];
  const start=await actor.evaluate(()=>probe.keys.length);
  for(const key of path){
    await actor.keyboard.down(key);
    await pause(315);
    await actor.keyboard.up(key);
  }
  const times=await actor.evaluate(start=>probe.keys.slice(start),start);
  assert.equal(times.length,2*path.length);
  await pause(480);
  const frames=await viewer.evaluate(({who,from})=>probe.draws[who].filter(p=>p.t>=from),{who,from:times[0]});
  return path.slice(1).map((key,i)=>{
    const down=times[(i+1)*2],end=times[(i+1)*2+1],sign=key==='d'?1:-1;
    const turn=frames.find((p,index)=>index>0&&p.t>=down&&p.t<end&&sign*(p.x-frames[index-1].x)>0);
    assert(turn,'Missed '+key+' reversal by '+people[who].avatar);
    return {avatar:people[who].avatar,key,turnMs:turn.t-down};
  });
}

async function run(){
  const {getAvatar}=await import('../dist/baner-avatars.js');
  const colours=people.map(p=>parseInt(getAvatar(p.avatar).coat[2].slice(1),16));
  const errors=[],results=[],turns=[];
  mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||(existsSync(chrome)?chrome:undefined),
    args:['--disable-background-networking','--disable-sync','--no-first-run']});
  const pages=[];
  async function capture(tag){
    await Promise.all(pages.map((page,i)=>page.screenshot({path:join(out,tag+'-'+people[i].avatar+'.png')})));
  }
  try{
    for(let i=0;i<people.length;i++){
      const context=await browser.newContext({viewport:{width:550,height:464},deviceScaleFactor:1,serviceWorkers:'block'});
      context.on('page',page=>page.on('pageerror',e=>errors.push(e.message)));
      context.on('request',r=>{
        if(r.url()===base.origin+'/api/pune'&&r.method()==='POST'&&r.postDataJSON()?.action==='sync')
          errors.push('HTTP movement polling is still running');
      });
      pages.push(await context.newPage());
    }
    const [a,b]=pages;
    await Promise.all(pages.map((page,i)=>play(page,i,colours)));
    const code=await meet(pages);
    await capture('arrival');
    const duplicate=await b.context().newPage();
    await play(duplicate,1,colours);
    await joinRoom(duplicate,code);
    await duplicate.getByText('This profile is already playing online.',{exact:true}).waitFor();
    await duplicate.close();
    await Promise.all(pages.map(pairVisible));
    for(let round=0;round<rounds;round++){
      // Rejoin at the same entrance to prevent input timing drift accumulating.
      if(round){await Promise.all(pages.map(leave));await meet(pages);}
      for(const who of [0,1]){
        const keys=who?['d','a']:['a','d'];
        for(const [duration,sprint] of [[520,false],[250,true]]){
          for(const key of keys){
            results.push(await measure(pages,who,key,duration,sprint));
            if(results.length===1||results.length===5)await capture('moved-'+people[who].avatar);
          }
        }
        turns.push(...await reversals(pages,who,keys));
      }
    }
    await capture('walked');
    await Promise.all(pages.map(leave));
    await meet(pages);
    // Losing Wi-Fi while walking must release movement, even when the keyup
    // happens while disconnected. The other browser stays online throughout.
    const opened=await b.evaluate(()=>probe.opens);
    await b.keyboard.down('d');
    await pause(160);
    await b.context().setOffline(true);
    await b.keyboard.up('d');
    await b.waitForFunction(()=>!navigator.onLine&&probe.sockets.size===0);
    await pause(1400);
    assert.equal(await a.evaluate(()=>probe.sockets.size),1);
    await b.context().setOffline(false);
    await b.waitForFunction(previous=>probe.opens>previous,opened);
    await Promise.all(pages.map(pairVisible));
    await pause(600);
    results.push(await measure(pages,1,'d',400));
    results.push(await measure(pages,0,'a',400));
    await capture('reconnected');
    // Both players walk towards one another. The cameras follow different people,
    // so compare separation rather than absolute coordinates.
    const before=await Promise.all(pages.map(gap));
    await Promise.all([a.keyboard.down('d'),b.keyboard.down('a')]);
    await pause(320);
    await Promise.all([a.keyboard.up('d'),b.keyboard.up('a')]);
    await pause(600);
    const after=await Promise.all(pages.map(gap));
    assert(after.every((dx,i)=>before[i]-dx>8)&&Math.abs(after[0]-after[1])<3,'Concurrent moves diverged');
    await capture('together');
    await leave(b);
    await a.waitForFunction(()=>probe.draws[0].at(-1).t-probe.draws[1].at(-1).t>600);
    await leave(a);
    await interiors(pages,capture);
    assert.deepEqual(errors,[]);
    const p95=(trials,key)=>trials.map(r=>r[key]).sort((a,b)=>a-b)[Math.ceil(trials.length*.95)-1];
    const summary={trials:results.length,turns:turns.length,p95StartMs:p95(results,'startMs'),
      p95StopMs:p95(results,'stopMs'),p95TurnMs:p95(turns,'turnMs')};
    writeFileSync(join(out,'movement.json'),JSON.stringify({summary,results,turns},null,2));
    console.log(summary);
    assert(Math.max(summary.p95StartMs,summary.p95StopMs,summary.p95TurnMs)<=250,'95th percentile exceeded 250 ms');
  }catch(error){
    writeFileSync(join(out,'partial.json'),JSON.stringify({results,turns,error:error.message},null,2));
    await capture('failure').catch(()=>{});
    if(errors.length)console.error(errors);
    throw error;
  }finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
