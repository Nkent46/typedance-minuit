const assert = require('node:assert/strict')
const { existsSync, mkdirSync } = require('node:fs')
const { resolve, join } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')

const target = resolve(process.argv[2] || join(__dirname, '..', 'index.html'))
const testDir = resolve(process.env.MINUIT_SHOTS || join(__dirname, 'smoke'))
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const executablePath = process.env.MINUIT_BROWSER || (existsSync(chrome) ? chrome : edge)
const close = (a,b) => assert.ok(Math.abs(a-b)<.05, String(a)+' vs '+b)

async function run() {
  assert.ok(existsSync(target),target)
  mkdirSync(testDir, {recursive:true})
  const browser = await chromium.launch({
    executablePath,
    headless:true,
    args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--mute-audio']
  })
  try {
    const page = await browser.newPage({viewport:{width:1280,height:720},offline:true})
    page.setDefaultTimeout(6000)
    const errors = []
    page.on('pageerror', err=>errors.push(err.message))
    page.on('requestfailed', req=>errors.push('Failed '+req.url().slice(0,140)))
    page.on('request', req=>{if(/^https?:/.test(req.url()))errors.push('Remote '+req.url().slice(0,140))})
    const press=key=>page.keyboard.press(key)
    const down=key=>page.keyboard.down(key)
    const up=key=>page.keyboard.up(key)
    const type=line=>page.keyboard.type(line.toLowerCase())
    const danceKeys=['j','k','l',';']
    const sendKey=(code,key)=>page.evaluate(({code,key})=>{
      for(const type of ['keydown','keyup']){
        window.dispatchEvent(new KeyboardEvent(type,{code,key,bubbles:true,cancelable:true}))
      }
    },{code,key})
    const labels=()=>page.evaluate(()=>window.stageLabels)
    const read=id=>page.textContent('#'+id)
    const score=async id=>Number((await read(id)).replaceAll(',',''))
    const mode=async name=>{
      assert.deepEqual(errors,[])
      assert.equal(await page.getAttribute('#theatre','data-mode'),name)
      assert.equal(await page.isVisible('#notice'),false)
    }
    const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
    const screen=async name=>{
      await frame()
      await page.screenshot({path:join(testDir,name+'.png')})
    }
    const currentTime=()=>page.$eval('#music',audio=>audio.currentTime)
    const freeze=async()=>{
      await page.waitForFunction(()=>{
        const audio=document.getElementById('music')
        return !audio.paused&&!audio.seeking&&audio.currentTime>.06&&audio.currentTime<1
      })
      await page.$eval('#music',audio=>audio.pause())
    }
    const seek=async beat=>{
      await page.$eval('#music',(audio,b)=>new Promise((resolve,reject)=>{
        audio.addEventListener('seeked',resolve,{once:true})
        audio.addEventListener('error',()=>reject(Error('Seek failure')),{once:true})
        audio.currentTime=b*.6
      }),beat)
      await frame()
      assert.deepEqual(errors,[])
    }
    const state=()=>page.evaluate(()=>{
      const {x,z,action,verse,score,bonus,letters,walking,words,miss}=window.sessionUnderTest
      return {x,z,action,score,bonus,letters,walking,words,miss,line:verse?.word,typed:verse?.typed,draw:window.dancerUnderTest}
    })
    const result=async()=>{
      await mode('playing')
      await page.$eval('#music',audio=>{audio.playbackRate=1;return audio.play()})
      await seek(159)
      try {
        await page.waitForSelector('#summary',{state:'visible'})
      } catch(error) {
        console.error(await page.evaluate(()=>{
          const a=document.querySelector('audio')
          return {mode:document.querySelector('main').dataset.mode,time:a.currentTime,duration:a.duration,paused:a.paused,ended:a.ended,ready:a.readyState,error:a.error?.message}
        }),errors)
        throw error
      }
      await mode('results')
    }
    await page.goto(pathToFileURL(target).href)
    await mode('title')
    const gameTitle='TypeDance -Minuit-!!'
    assert.equal(await page.title(),gameTitle)
    assert.equal((await page.textContent('h1')).trim().replace(/\s+/g,' '),gameTitle)
    assert.ok((await page.textContent('.subhead')).includes('QUARREL'))
    assert.match(await page.getAttribute('#stage','aria-label'),/Quarrel/i)
    await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))
    const chart=await page.evaluate(()=>{
      const originalFactory=window.createDuel
      window.createDuel=(...args)=>window.sessionUnderTest=originalFactory(...args)
      window.stageLabels=[]
      const originalText=CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText=function(text,...args){
        if(this.canvas.id==='stage')window.stageLabels.push(String(text).trim().replace(/\s+/g,' '))
        return originalText.call(this,text,...args)
      }
      const originalDraw=CanvasRenderingContext2D.prototype.drawImage
      CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
        if(image.id==='hall')window.stageLabels=[]
        const transform=this.getTransform()
        if(image.id==='lucDance'&&args.length===8&&transform.d>0){
          window.rivalUnderTest={pose:args[1]/args[3],scale:transform.a,x:transform.e,y:transform.f}
        }
        if(image.id==='maidDance'&&args.length===8&&transform.d>0){
          window.dancerUnderTest={pose:args[1]/args[3],height:args[7]*transform.d,x:transform.e,y:transform.f}
        }
        return originalDraw.call(this,image,...args)
      }
      return makeMinuitScore()
    })
    const steps=chart.filter(e=>!e.word)
    const lines=chart.filter(e=>e.word)
    const letters=lines.reduce((s,i)=>s+i.word.length,0)
    const max=steps.length*150+letters*20
    const bonus=steps.reduce((s,i)=>s+Math.max(0,Math.round(50-Math.hypot(i.x,i.z)*50/160)),0)
    const points=steps.length*100+bonus+letters*20
    assert.deepEqual([steps.length,lines.length,letters,max],[74,12,120,13500])
    assert.deepEqual(lines.slice(0,2).map(i=>i.word),['WIDE AWAKE','NO SLEEP'])
    assert.ok(lines.every(i=>i.word.includes(' ')&&i.word.length<=11))
    assert.equal(await read('name'),'Lucien')
    assert.match(await page.textContent('.keyhint'),/J\s*K\s*L\s*;/)
    await screen('title')
    await press('ArrowRight')
    assert.equal(await read('name'),'Colette')
    await press('a')
    assert.equal(await read('name'),'Lucien')
    await press('d')
    assert.equal(await read('name'),'Colette')
    await page.click('#guide')
    await mode('help')
    assert.match(await page.textContent('.guideKeys kbd:last-child'),/^;\s*·\s*Right/)
    await screen('help')
    await press('Escape')
    await mode('title')
    await press('Enter')
    await mode('playing')
    await page.waitForFunction(()=>document.querySelector('#music').currentTime>.2)
    const duration=await page.$eval('#music',a=>a.duration)
    assert.ok(Math.abs(duration-96)<.1)
    await down('a')
    await press('Escape')
    await up('a')
    await mode('pause')
    const paused=await currentTime()
    const frozenX=(await state()).x
    await screen('pause')
    assert.equal(await currentTime(),paused)
    await press('Enter')
    await mode('playing')
    await page.waitForFunction(t=>document.querySelector('#music').currentTime>t+.1,paused)
    close((await state()).x,frozenX)
    const restart=async()=>{
      await press('Escape')
      await page.click('#retry')
      await mode('playing')
      await freeze()
      assert.ok(await currentTime()<1)
    }
    await restart()
    await seek(1)
    const idle=await state()
    assert.equal(idle.action,null)
    assert.equal(idle.draw.pose,6)
    assert.equal(await page.evaluate(()=>window.rivalUnderTest.pose),6)
    assert.ok((await labels()).includes(';'))
    assert.ok((await labels()).includes('W A S D / J K L ;'))
    for(const [i,key] of danceKeys.entries()){
      await seek(1.1+i*.2)
      await press(key)
      await frame()
      const s=await state()
      assert.equal(s.action.dir,i)
      assert.equal(s.draw.pose,[1,4,3,2][i])
      assert.deepEqual([s.score,s.x,s.z],[0,0,0])
    }
    await seek(2)
    await press('j')
    await sendKey('Quote',':')
    assert.equal((await state()).action.dir,0)
    await press('Shift+Semicolon')
    await frame()
    assert.equal((await state()).action.dir,0)
    assert.equal((await state()).draw.pose,1)
    for(const key of ['；','Process']){
      await press('j')
      assert.equal((await state()).action.dir,0)
      await sendKey('Semicolon',key)
      await frame()
      assert.equal((await state()).action.dir,3)
      assert.equal((await state()).draw.pose,2)
    }
    await seek(3)
    assert.equal((await state()).draw.pose,6)
    await down('w')
    await seek(3.8)
    await up('w')
    const far=await state()
    assert.ok(far.z<0 && far.draw.height<idle.draw.height && far.draw.y<idle.draw.y)
    await screen('far')
    await down('s')
    await seek(5.4)
    await up('s')
    const near=await state()
    assert.ok(near.z>0 && near.draw.height>idle.draw.height && near.draw.y>idle.draw.y)
    await screen('near')
    await down('w')
    await seek(6.2)
    await up('w')
    await down('a')
    await seek(6.45)
    await press('k')
    const moving=await state()
    assert.equal(moving.action.dir,1)
    assert.equal(moving.walking,true)
    close(moving.x,-27)
    await seek(6.2+78/108)
    await up('a')
    close((await state()).x,-78)
    close((await state()).z,0)
    await seek(8)
    for(const key of ['w','a','s','d','f','ArrowRight'])await press(key)
    assert.equal((await state()).score,0)
    await press('j')
    assert.equal((await state()).score,150)
    await screen('center')
    await seek(8.7)
    await press('l')
    assert.equal((await state()).action.dir,2)
    assert.equal((await state()).score,150)
    await seek(31.7)
    await down('d')
    await seek(32.15)
    const locked=await state()
    close(locked.x,-78+108*.3)
    assert.equal(locked.line,lines[0].word)
    assert.equal(locked.walking,false)
    await up('d')
    await type('wi')
    await mode('playing')
    assert.equal((await state()).score,locked.score+40)
    await press('x')
    assert.equal((await state()).letters,2)
    await down('w')
    await seek(36.1)
    const partial=await state()
    assert.equal(partial.line,lines[1].word)
    assert.equal(partial.typed,0)
    assert.equal(partial.score,locked.score+40)
    assert.equal(partial.words,0)
    await type(lines[1].word)
    await frame()
    assert.ok((await labels()).includes('Quarrel complete'))
    assert.equal((await state()).words,1)
    assert.equal((await state()).letters,2+lines[1].word.length)
    await press('j')
    await down('a')
    await seek(37)
    assert.equal((await state()).action,null)
    await up('a')
    await seek(48.5)
    const exit=await state()
    assert.deepEqual([exit.x,exit.z,exit.walking],[locked.x,locked.z,false])
    await up('w')
    await down('d')
    await seek(49)
    await up('d')
    assert.ok((await state()).x>locked.x)
    await restart()
    const switches=[32,48,80,96,128,144]
    for(const boundary of switches){
      const firstLine=lines.find(i=>i.beat===boundary)
      const title=firstLine?'TYPING IN':'DANCE IN'
      const preview=firstLine?.word||'FIRST '+'JKL;'[steps.find(i=>i.beat>=boundary).dir]
      for(const count of [4,3,2,1]){
        await seek(boundary-count+(firstLine?.word ? .6 : .5))
        const visible=await labels()
        for(const label of [title,String(count),preview]){
          assert.ok(visible.includes(label),JSON.stringify({boundary,count,label,visible}))
        }
        if(count===2)await screen('countdown-'+boundary)
      }
      if(boundary===32) {
        await seek(31.74)
        assert.ok((await labels()).includes("LUCIEN / QUARREL"))
        await screen("rival-early")
      }
      await seek(boundary+.1)
      const active=await labels()
      assert.ok(active.includes(firstLine?'Typing':'Dance'),JSON.stringify({boundary,active}))
      assert.ok(!active.includes(title))
      if(boundary===48)await screen('dance-return')
      if(boundary===80) {
        assert.ok(active.includes("“Dance,"))
        await seek(80.76)
        await screen("rival-together")
      }
      if(boundary===128) {
        assert.ok(!active.includes("“One"))
        assert.ok(active.includes("TYPE NOW"))
        await screen("rival-before")
        await seek(129.76)
        assert.ok((await labels()).includes("“One"))
        await screen("rival-after")
      }
    }
    await restart()
    for(const i of chart){
      await seek(i.beat+(i.word ? .1 : 0))
      if(i.word){
        const split=Math.ceil(i.word.length/2)
        await type(i.word.slice(0,split))
        if(i===lines[0])await screen('quarrel')
        if(i===lines.at(-1)){
          await seek(142.4)
          await screen('longest')
        }
        await type(i.word.slice(split))
      } else {
        if(i===steps.find(step=>step.dir===3)){
          const before=(await state()).score
          await sendKey('Quote',':')
          assert.equal((await state()).score,before)
          await press('Shift+Semicolon')
          assert.equal((await state()).score,before)
        }
        const rival=await page.evaluate(()=>({...window.rivalUnderTest,time:document.getElementById('music').currentTime}))
        assert.ok(rival.scale>0)
        assert.equal(rival.pose,[1,4,3,2][i.dir],"Rival at beat "+i.beat+" "+JSON.stringify(rival))
        await press(danceKeys[i.dir])
        if(i===steps[4])await screen('dance')
        if(i===steps[3])await screen('right')
        if(i.beat===30){
          await seek(30.22)
          await screen('first-typing')
          await seek(31.74)
          await screen('rival-entrance')
        }
      }
    }
    await seek(157.5)
    const completion=await state()
    assert.equal(completion.score,points,JSON.stringify(await page.evaluate(()=>window.sessionUnderTest.items.filter(i=>i.grade!=='Perfect'))))
    await screen('finale')
    await result()
    await screen('result')
    assert.equal(await read('verdict'),'You win')
    assert.match(await read('you'),/Colette/)
    assert.match(await read('cpu'),/Lucien/)
    assert.equal(await score('youScore'),points)
    assert.equal(await score('cpuScore'),max*.65)
    assert.ok((await read('metrics')).includes('12/12 Quarrels'))
    assert.match(await read('grades'),/Miss\s+0/i)
    await page.click('#again')
    await mode('playing')
    await freeze()
    await result()
    assert.equal(await score('youScore'),0)
    assert.equal(await read('verdict'),'Rival wins')
    await page.click('#home')
    await mode('title')
    await press('ArrowLeft')
    assert.equal(await read('name'),'Lucien')
    await page.click('#start')
    await mode('playing')
    await freeze()
    await seek(32.1)
    await type('wide aw')
    await seek(36.5)
    await result()
    assert.equal(await score('youScore'),140)
    assert.match(await read('you'),/Lucien/)
    await press('Escape')
    await mode('title')
    console.log('PASS',JSON.stringify({target,executablePath,duration,steps:steps.length,lines:lines.length,letters,points,bonus,max,partial:140,switches,depth:[far.draw.height,near.draw.height],errors}))
  } finally {
    await browser.close()
  }
}
run().catch(error=>{console.error(error);process.exitCode=1})
