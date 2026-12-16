const {chromium}=require('playwright')
const assert=require('node:assert/strict')

async function run(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
  try {
    const page=await browser.newPage({reducedMotion:'reduce'})
    const errors=[]
    const overflow=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.goto(process.env.TEST_URL || 'https://skylarkbyher.vercel.app/')
    await page.waitForSelector('#reader',{timeout:10000})
    for(const [width,height] of [[1440,900],[390,844],[320,568],[1024,768],[768,1024],[844,390]]){
      await page.setViewportSize({width,height})
      await page.waitForFunction(()=>document.querySelector('#reader').classList.contains('single')===matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1), (max-height: 530px)').matches)
      const results=await page.evaluate(async()=>{
        const results=[]
        function assertImagePath(){ if (!document.querySelector('.plate img')?.getAttribute('src')) throw Error('Missing image') }
        for(const key of state.keys){
          history.replaceState(null,'','#'+key)
          render(false)
          await document.fonts.ready
          for(const el of document.querySelectorAll('.leaf,.index li a,.logo,h1,.deck,#controls,.copy,#reader')){
            if(el.scrollWidth>el.clientWidth+3 || (el.classList.contains('leaf') && el.scrollHeight>el.clientHeight+3)){
              results.push([key,el.className||el.tagName,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
            }
          }
          if (state.s && !state.reading) assertImagePath()
        }
        history.replaceState(null,'','#')
        render(false)
        return results
      })
      console.log(width,results.slice(0,15),results.length)
      overflow.push(...results)
      assert.ok(await page.locator('.cover-foot .open').evaluate(e=>e.getBoundingClientRect().bottom <= document.querySelector('#controls').getBoundingClientRect().top+1), 'Cover button outside viewport at '+width)
      if(process.env.CAPTURES){
        for(const key of ['', 'Latest','everest','everest-read']){
          await page.evaluate(key=>{history.replaceState(null,'','#'+key);render(false)},key)
          await page.screenshot({path:'/tmp/layout-'+width+key+'.jpg',quality:80})
        }
      }
    }
    await page.evaluate(()=>{history.replaceState(null,'','#');render(false)})
    await page.setViewportSize({width:1366,height:900})
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.locator('.cover-foot .open').click()
    await page.waitForSelector('.index')
    await page.waitForSelector('.turn',{state:'detached'})
    await page.locator('.index a[href="#deep"]').click()
    await page.waitForSelector('.title-page')
    await page.waitForSelector('.turn',{state:'detached'})
    await page.keyboard.press('ArrowRight')
    await page.waitForSelector('.reading')
    await page.waitForSelector('.turn',{state:'detached'})
    await page.locator('.reading .mark').click()
    await page.locator('[data-action="Saved"]').click()
    await page.waitForSelector('#results a[href="#deep"]')
    await page.keyboard.press('Escape')
    await page.locator('[data-action="Search"]').click()
    await page.fill('input','Junko')
    assert.equal(await page.locator('.result').count(),1)
    await page.locator('.result a').click()
    await page.waitForSelector('[data-story=everest]')
    await page.locator('[data-action=zoom]').click()
    await page.waitForSelector('.single .copy')
    await page.locator('[data-action=zoom]').click()
    await page.setViewportSize({width:390,height:844})
    await page.waitForSelector('.single')
    await page.locator('#reader').evaluate(el=>{
      const point=x=>new Touch({identifier:0,target:el,clientX:x,clientY:150})
      el.dispatchEvent(new TouchEvent('touchstart',{touches:[point(320)]}))
      el.dispatchEvent(new TouchEvent('touchend',{changedTouches:[point(50)]}))
    })
    await page.waitForSelector('[data-story=valaida]')
    console.log('Navigation, turn animation, search, save, zoom and swipe passed')
    assert.deepEqual(errors,[])
    assert.deepEqual(overflow,[])
  }finally{await browser.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
