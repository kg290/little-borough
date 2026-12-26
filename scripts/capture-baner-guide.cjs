// Render the street previews directly from the local game canvas.
// node scripts/capture-baner-guide.cjs http://127.0.0.1:4173 <folder> [building IDs…]
const {chromium}=require('playwright');
const {existsSync,mkdirSync,writeFileSync}=require('node:fs');
const {join,basename}=require('node:path');
const assert=require('node:assert/strict');
const url=new URL(process.argv[2]),out=process.argv[3];
assert(url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)&&out);
mkdirSync(out,{recursive:true});
(async()=>{
  const {streetViews,streetImage}=await import('../dist/baner-guide-views.js');
  // Try new camera points without publishing a reference to a missing image.
  const views=process.env.BANER_VIEW_DRAFTS?JSON.parse(process.env.BANER_VIEW_DRAFTS):streetViews;
  const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
  const browser=await chromium.launch({headless:true,executablePath:existsSync(chrome)?chrome:undefined});
  const profile={name:'Guide camera',avatar:'bloom',key:'c'.repeat(32),primary:true};
  try{
    const context=await browser.newContext({viewport:{width:1240,height:700},reducedMotion:'reduce'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(()=>{
      if(sessionStorage.shot)localStorage.setItem('little-borough.baner.v1',sessionStorage.shot);
    });
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    for(const key of process.argv.length>4?process.argv.slice(4):Object.keys(views)){
      const [name,x,y,bearing,zoom,time=16]=views[key];
      await page.evaluate(({profile,x,y,zoom,time})=>{
        localStorage.setItem('little-borough.pune.profiles.v1',JSON.stringify([profile]));
        sessionStorage.shot=JSON.stringify({pos:[x,y],camera:'street',mode:'walk',zoom,time,
          rain:false,clockRuns:false,dynamicWeather:false,sound:false});
      },{profile,x,y,zoom,time});
      await page.reload({waitUntil:'domcontentloaded'});
      await page.locator('.profile-next',{hasText:'Play'}).click();
      await page.waitForSelector('#world[data-scene="baner"]');
      await page.waitForSelector('#loading',{state:'detached'});
      await page.evaluate(()=>document.fonts.ready);
      for(let i=0;i<Math.min(bearing,8-bearing);i++)await page.keyboard.press(bearing>4?'[':']');
      const data=await page.evaluate(async()=>{
        await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
        return document.getElementById('world').toDataURL('image/webp',.97);
      });
      assert.match(data,/^data:image\/webp;base64,/);
      assert.deepEqual(errors,[]);
      const bytes=Buffer.from(data.split(',')[1],'base64');
      writeFileSync(join(out,basename(streetImage(key))),bytes);
      console.log(name,key,bytes.length);
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
