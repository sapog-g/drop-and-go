const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch(process.env.CHROME ? {channel:'chrome'} : {})
 try{
  const page=await b.newPage({viewport:{width:1250,height:910},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(String(e)))
  page.setDefaultTimeout(5000)
  await page.goto(pathToFileURL(__dirname+'/../docs/Intelligence.html').href)
  await page.evaluate(()=>document.fonts.ready)
  const count=async()=>Number((await page.innerText('#count')).replace(/\s/g,''))
  assert.equal(await count(),177)
  if(process.env.PREVIEW) await page.screenshot({path:process.env.PREVIEW+'.png',clip:{x:0,y:0,width:1250,height:755}})
  await page.click('#legs button:last-child')
  assert.equal(await count(),0)
  await page.click('#legs button:first-child')
  assert.equal(await count(),1284)
  await page.click('#reset')
  await page.fill('#correction','25')
  assert.equal(await count(),85)
  await page.fill('#orders','10')
  assert.equal(await count(),0)
  await page.click('#reset')
  let sum=0
  for(let i=0;i<18;i++){
    await page.selectOption('#district',String(i))
    sum+=await count()
  }
  assert.equal(sum,177)
  await page.click('#reset')
  for(const [index,n] of [6,15,177].entries()){
   await page.selectOption('#filter',{index})
   assert.equal(await page.locator('#pair option').count(),n)
  }
  await page.evaluate(()=>{
    const sel=document.getElementById('pair')
    for(let i=0;i<177;i++){
      sel.selectedIndex=i
      sel.onchange()
      if(!document.getElementById('bin').href.startsWith('https://www.openstreetmap.org/'))throw Error('Missing OSM link')
      if(!document.getElementById('homes').innerText || /NaN|undefined/.test(document.querySelector('#scheme').innerHTML))throw Error(String(i))
    }
  })
  await page.selectOption('#filter',{index:0})
  if(process.env.PREVIEW)await page.locator('#entrances').screenshot({path:process.env.PREVIEW+'-detail.png'})
  await page.evaluate(()=>document.querySelectorAll('details').forEach(el=>el.open=true))
  for(const width of [320,375,390,768,860,1024,1440]){
    await page.setViewportSize({width,height:840})
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  }
  assert.deepEqual(errors,[])
  console.log('OK · offline, controls, 18 districts, 177 cards, 7 widths')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
