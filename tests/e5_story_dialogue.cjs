const assert = require('node:assert/strict')
const { existsSync, mkdirSync } = require('node:fs')
const { resolve, join } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')

const target=resolve(process.argv[2] || join(__dirname,'..','index.html'))
const testDir=resolve(process.env.MINUIT_SHOTS || join(__dirname,'smoke'))
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const executablePath=process.env.MINUIT_BROWSER || (existsSync(chrome) ? chrome : edge)

async function run(){
  assert.ok(existsSync(target),target)
  mkdirSync(testDir,{recursive:true})
  const browser=await chromium.launch({
    executablePath,
    headless:true,
    args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--mute-audio']
  })
  try {
    const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
    page.setDefaultTimeout(6000)
    await page.addInitScript(()=>{
      window.storyPlayback=[]
      for(const event of ['play','playing']){
        document.addEventListener(event,e=>{
          if(['story','tutorial'].includes(document.getElementById('theatre')?.dataset.mode))window.storyPlayback.push([event,e.target.id])
        },true)
      }
    })
    const silence=async()=>{
      const state=await page.evaluate(()=>({
        playback:window.storyPlayback,
        playing:[...document.querySelectorAll('audio,video')].filter(media=>!media.paused).map(media=>media.id),
        controls:[...document.querySelectorAll('#listen,#cueTime,#sampleProgress,#listenLabel,#practiceLine,#promptTip,#redoLine,#skipPractice,#chapterMarks,#toPractice,#storyScene [data-typed],#storyScene input,#storyScene textarea')].map(el=>el.id)
      }))
      assert.deepEqual(state,{playback:[],playing:[],controls:[]})
    }
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    page.on('requestfailed',req=>errors.push('Failed '+req.url().slice(0,140)))
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Remote '+req.url().slice(0,140))})
    const press=key=>page.keyboard.press(key)
    const type=line=>page.keyboard.type(line.toLowerCase())
    const click=id=>page.click('#'+id)
    const read=id=>page.textContent('#'+id)
    const stages=[1,2,3,4,5,6,7]
    const highlights=['AT MY FEET','SO BRIGHT','NEW STAGE','MY TURN','WE STAY','YOUR TURN','WE GO ON']
    const featured=(lines,n)=>{
      const matches=lines.filter(item=>item.word===highlights[n-1])
      assert.equal(matches.length,1,'Unique story exchange for chapter '+n)
      return matches[0]
    }
    const tempos=[100,104,108,112,114,118,120]
    const beats=n=>[160,256,256,216,288,304,332][n-1]
    const backgrounds=['hall','market','galerie','bridge','observatory','fracture']
    const location=n=>backgrounds[n-1]||'hall'
    const guests={2:'noel',3:'margot',4:'benoit',5:'celeste',7:'bis'}
    const battleLinesPerStage=[]
    const audioState=async n=>{
      const state=await page.$eval('#music',a=>({
        time:a.currentTime,duration:a.duration,rate:a.playbackRate,
        second:a.currentSrc===document.getElementById('secondTrack').src,
        third:a.currentSrc===document.getElementById('thirdTrack').src,
        fourth:a.currentSrc===document.getElementById('fourthTrack').src,
        fifth:a.currentSrc===document.getElementById('fifthTrack').src,
        sixth:a.currentSrc===document.getElementById('sixthTrack').src,
        seventh:a.currentSrc===document.getElementById('seventhTrack').src
      }))
      const expectedDuration=beats(n)*60/tempos[n-1]
      assert.equal(state.second,n===2,'Market track selection for stage '+n)
      assert.equal(state.third,n===3,'Galerie track selection for stage '+n)
      assert.equal(state.fourth,n===4,'Bridge track selection for stage '+n)
      assert.equal(state.fifth,n===5,'Observatory track selection for stage '+n)
      assert.equal(state.sixth,n===6,'Glasshouse rematch track selection for stage '+n)
      assert.equal(state.seventh,n===7,'Clock finale track selection for stage '+n)
      assert.ok(Math.abs(state.duration-expectedDuration)<.1,JSON.stringify({n,state,expectedDuration}))
      assert.equal(state.rate,1,'Original recording speed for stage '+n)
      return state
    }
    const stageButton=n=>'#stages button[data-stage="'+n+'"]'
    const mode=async name=>{
      assert.deepEqual(errors,[])
      assert.equal(await page.getAttribute('#theatre','data-mode'),name)
      assert.equal(await page.isVisible('#notice'),false)
      if(name==='story'||name==='title'||name==='tutorial')await silence()
      else assert.deepEqual(await page.evaluate(()=>window.storyPlayback),[])
    }
    const screen=async name=>{
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
      await page.screenshot({path:join(testDir,name+'.png')})
    }
    const load=async reload=>{
      const loadedTracks=[]
      const watch=req=>{
        if(req.resourceType()==='media')loadedTracks.push(req.url().slice(0,100))
      }
      page.on('request',watch)
      if(reload)await page.reload()
      else await page.goto(pathToFileURL(target).href)
      await mode('title')
      await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))
      page.off('request',watch)
      assert.deepEqual(loadedTracks,[],'Opening or restoring a chapter should wait for the battle to load music')
      assert.equal(await page.locator('#practiceTrack').count(),0)
      assert.ok(await page.$eval('#seventhTrack',a=>a.src.startsWith('data:audio/mpeg;base64,')||a.src.startsWith('data:audio/ogg;base64,T2dnUwAC')||a.src.endsWith('/assets/midnight.mp3')))
      await page.evaluate(()=>{
        const create=window.createDuel
        window.createDuel=(...args)=>window.battleUnderTest=create(...args)
        const prototype=CanvasRenderingContext2D.prototype
        const draw=prototype.drawImage
        const clear=prototype.clearRect
        window.drawTrace={stage:new Set(),portraits:new Set()}
        const story=document.getElementById('story')
        story.addEventListener('click',()=>window.drawTrace.stage.clear(),true)
        story.addEventListener('click',()=>window.entryFrame=Array.from(window.drawTrace.stage))
        prototype.clearRect=function(...args){
          if(this.canvas.id==='portraits')window.drawTrace.portraits.clear()
          return clear.apply(this,args)
        }
        prototype.drawImage=function(image,...args){
          const output=draw.call(this,image,...args)
          const trace=window.drawTrace[this.canvas.id]
          if(trace&&image.id&&(this.canvas.id!=='portraits'||args[2]===480))trace.add(image.id)
          return output
        }
      })
      assert.equal(await page.evaluate(ids=>new Set(ids.map(id=>document.getElementById(id).src)).size,backgrounds),backgrounds.length)
    }
    const backdrop=async n=>{
      await page.evaluate(()=>window.drawTrace.stage.clear())
      await page.waitForFunction(ids=>ids.some(id=>window.drawTrace.stage.has(id)),backgrounds)
      const ids=await page.evaluate(()=>Array.from(window.drawTrace.stage))
      assert.deepEqual(ids.filter(id=>backgrounds.includes(id)),[location(n)],'Backdrop for stage '+n)
    }
    const portrait=async id=>{
      await page.waitForFunction(id=>window.drawTrace.portraits.has(id),id)
    }
    const guestCue=async (n,beat,face=false)=>{
      await page.$eval('#music',(a,time)=>new Promise(resolve=>{
        a.pause()
        a.addEventListener('seeked',()=>resolve(true),{once:true})
        window.drawTrace.stage.clear()
        a.currentTime=time
      }),beat*60/tempos[n-1])
      await page.waitForFunction(ids=>ids.some(id=>window.drawTrace.stage.has(id)),backgrounds)
      const ids=await page.evaluate(()=>Array.from(window.drawTrace.stage))
      const label='Stage '+n+' cue '+beat+' drew '+ids.join(', ')
      assert.deepEqual(ids.filter(id=>backgrounds.includes(id)),[location(n)],label)
      const others=Object.values(guests).filter(key=>key!==guests[n])
      assert.ok(!ids.some(id=>others.some(key=>id.startsWith(key))),label)
      if(n===6){
        if(face){
          assert.deepEqual(ids.filter(id=>id.endsWith('Rap')).sort(),['lucRap','maidRap'],label)
        }else{
          assert.ok(ids.includes('inesCello'),label)
          for(const id of ['lucDance','maidDance'])assert.ok(ids.indexOf('inesCello')<ids.indexOf(id),label)
        }
      }else if(face)assert.ok(ids.includes(guests[n]+'Rap'),label)
    }
    const selected=async n=>{
      await mode('title')
      const buttons=await page.$$eval('#stages button[data-stage]',nodes=>
        nodes.map(b=>[Number(b.dataset.stage),b.getAttribute('aria-pressed')]))
      assert.deepEqual(buttons,stages.map(i=>[i,String(i===n)]))
      if(n===5){
        assert.equal(await read('trackTitle'),'Starlight Alibi')
        assert.equal(await read('tempo'),'114 BPM')
        assert.equal(await read('duration'),'2:32')
      }
      if(n===6){
        assert.equal(await read('trackTitle'),'Glass and Chime')
        assert.equal(await read('tempo'),'118 BPM')
        assert.equal(await read('duration'),'2:35')
        assert.doesNotMatch(await read('temporary'),/仮音源|practice|temporary/i)
      }
      if(n===7){
        assert.equal(await read('trackTitle'),'Past Midnight (0:01)')
        assert.equal(await read('tempo'),'120 BPM')
        assert.equal(await read('duration'),'2:46')
        assert.doesNotMatch(await read('temporary'),/仮音源|practice|temporary/i)
      }
    }
    const linesFor=n=>page.evaluate(stage=>window.makeMinuitScore(stage).filter(i=>i.word),n)
    const dialogue=async()=>{
      await mode('story')
      assert.equal(await page.isVisible('#prose'),true)
      assert.ok((await read('prose')).trim().length>0)
    }
    const checkReadingKeys=async()=>{
      const state=()=>page.evaluate(()=>({
        text:document.getElementById('storyScene').innerText,
        reply:document.getElementById('storyReply').innerHTML,
        lead:document.getElementById('name').textContent,
        stage:document.getElementById('chapter').textContent,
        mode:document.getElementById('theatre').dataset.mode
      }))
      const before=await state()
      await type('abcdefghijklmnopqrstuvwxyz')
      assert.deepEqual(await state(),before)
      await press('Backspace')
      assert.deepEqual(await state(),before)
      await mode('story')
    }
    const readPage=async key=>{
      await dialogue()
      const before=await read('prose')
      if(key)await press('Enter')
      else await click('readNext')
      await page.waitForFunction(text=>{
        const prose=document.getElementById('prose')
        return !prose.getClientRects().length||prose.textContent!==text
      },before)
    }
    const intro=async()=>{
      await click('story')
      await dialogue()
      assert.equal(await page.isVisible('#skipPrologue'),true)
      await checkReadingKeys()
    }
    const line=async expected=>{
      await mode('story')
      assert.equal(await page.isVisible('#prose'),false)
      assert.equal(await page.isVisible('#storyCall'),true)
      assert.equal(await page.isVisible('#storyReply'),true)
      assert.equal(await read('storyCall'),expected.call)
      assert.equal(await read('storyReply'),expected.word)
      assert.equal((await read('lineNumber')).trim(),'QUARREL')
      assert.equal(await page.isEnabled('#nextLine'),true)
    }
    const tutorial=async()=>{
      await mode('tutorial')
      assert.equal(await page.isVisible('#tutorial'),true)
      assert.equal(await page.isVisible('#storyScene'),false)
      assert.equal(await page.isVisible('#skipTutorial'),true)
      assert.equal(await page.isEnabled('#skipTutorial'),true)
    }
    const battle=async stage=>{
      await mode('playing')
      assert.equal(await page.isVisible('#tutorial'),false)
      await page.waitForFunction(()=>{
        const a=document.getElementById('music')
        return !a.paused&&!a.seeking&&a.currentTime>.05&&a.currentTime<1
      })
      await audioState(stage)
      const state=await page.evaluate(()=>{
        const {items,score,letters,words,miss,x,z}=window.battleUnderTest
        return {score,letters,words,miss,x,z,items:items.map(({beat,dir,word,call})=>[beat,dir,word,call])}
      })
      const expected=await page.evaluate(n=>window.makeMinuitScore(n).map(({beat,dir,word,call})=>[beat,dir,word,call]),stage)
      assert.deepEqual(state,{score:0,letters:0,words:0,miss:0,x:0,z:0,items:expected})
    }
    const leaveBattle=async()=>{
      await press('Escape')
      await mode('pause')
      await click('back')
      await mode('title')
    }
    const winFirstBattle=async()=>{
      await battle(1)
      await page.$eval('#music',a=>a.pause())
      const events=await page.evaluate(()=>window.makeMinuitScore(1))
      for(const event of events){
        await page.$eval('#music',(a,beat)=>new Promise(resolve=>{
          a.addEventListener('seeked',()=>resolve(true),{once:true})
          a.currentTime=beat*.6
        }),event.beat+(event.word ? .1 : 0))
        if(event.word)await type(event.word)
        else await press('jkl;'[event.dir])
      }
      await page.$eval('#music',a=>{a.currentTime=a.duration-.6;return a.play()})
      await page.waitForSelector('#summary',{state:'visible'})
      await mode('results')
      assert.equal(await read('verdict'),'You win')
      const total=events.filter(event=>event.word).length
      assert.ok((await read('metrics')).includes(total+'/'+total+' Quarrels'))
      await click('advanceStage')
      await readPage(true)
    }
    await load(false)
    assert.equal(await page.isChecked('#freePlay'),false)
    await selected(1)
    await click('start')
    await battle(1)
    await leaveBattle()
    for(const n of stages){
      await press(String(n))
      await selected(n)
      await backdrop(n)
      assert.equal(await page.isEnabled('#story'),true)
      assert.equal(await page.isEnabled('#start'),n===1)
      if(n===2){
        await page.check('#freePlay')
        assert.equal(await page.isEnabled('#start'),true)
        await page.uncheck('#freePlay')
        assert.equal(await page.isEnabled('#start'),false)
      }
      const lines=await linesFor(n)
      const groupSize=n===5||n===6?8:n>=4?6:4
      assert.equal(lines.length,groupSize*3)
      if(n===5)assert.equal(lines[15].word,'WE STAY')
      if(n===6){
        assert.equal(lines[3].word,'GAVE ALL')
        assert.equal(lines[17].word,highlights[n-1])
      }
      battleLinesPerStage.push(lines.length)
      for(const item of lines)assert.match(item.word,/^[A-Z]+(?: [A-Z]+)*$/)
      const starts=n===1?[32,80,128]:n<=3?[64,144,224]:n===4?[48,112,176]:n===5?[52,144,236]:[64,160,256]
      assert.deepEqual(lines.map(i=>i.beat),starts.flatMap(start=>Array.from({length:groupSize},(_,i)=>start+4*i)))
      if(n===1||n===7)continue
      await intro()
      assert.deepEqual(await page.evaluate(()=>window.entryFrame),[location(n)],'Opening frame for stage '+n)
      await backdrop(n)
      if(n===2){
        await readPage(true)
        await portrait('noelTalk')
        await readPage(true)
        await portrait('lucTalk')
      }
      if(n===6){
        const cast=()=>page.evaluate(()=>Array.from(window.drawTrace.portraits).sort())
        await portrait('lucTalk')
        assert.deepEqual(await cast(),['lucTalk','maidTalk'])
        await screen('fracture-intro')
        await readPage(true)
        assert.deepEqual(await cast(),['lucTalk','maidTalk'])
        await readPage(true)
        await portrait('inesTalk')
        assert.deepEqual(await cast(),['inesTalk','lucTalk','maidTalk'])
        await readPage(true)
        assert.match(await read('pageKind'),/^(イネス|Inés)/)
        assert.deepEqual(await cast(),['inesTalk','lucTalk','maidTalk'])
        assert.equal(await page.locator('#booking,#bookingSignatures').count(),0)
        await screen('fracture-cellist')
      }
      if(n>=3&&guests[n]){
        assert.doesNotMatch(await read('temporary'),/仮音源|practice|temporary/i)
        if(n===3)await readPage(true)
        await readPage(true)
        await portrait(guests[n]+'Talk')
        const cast=await page.evaluate(()=>Array.from(window.drawTrace.portraits).sort())
        assert.deepEqual(cast,['lucTalk','maidTalk',guests[n]+'Talk'].sort())
        await screen(location(n)+'-intro')
      }
      await click('skipPrologue')
      const cue=featured(lines,n)
      await line(cue)
      await backdrop(n)
      if(guests[n])await portrait(guests[n]+'Talk')
      await checkReadingKeys()
      if(n===2)await press('Space')
      if(n===3)await click('nextLine')
      if(n>=4)await press(n===4?'ArrowRight':'Enter')
      await battle(n)
      if(n===6){
        await guestCue(n,14)
        await screen('fracture-dance')
        for(const beat of starts){
          await guestCue(n,beat-5)
          await guestCue(n,beat+1.5,true)
          await guestCue(n,beat+29.5,true)
        }
        await screen('fracture-quarrel')
      }
      if(n>=3&&guests[n]){
        await backdrop(n)
        await page.waitForFunction(id=>window.drawTrace.stage.has(id),guests[n]+'Dance')
        await screen(location(n)+'-dance')
        for(const beat of starts){
          await guestCue(n,beat-.5)
          await guestCue(n,beat+1.5,true)
          if(n>=4)await guestCue(n,beat+(groupSize-1)*4+1.5,true)
        }
        await screen(location(n)+'-quarrel')
      }
      await leaveBattle()
      await selected(n)
      assert.equal(await page.$eval('#music',a=>a.paused),true)
    }
    const stage=1
    await page.click(stageButton(stage))
    await selected(stage)
    if(await read('name')!=='Colette')await press('d')
    assert.equal(await read('name'),'Colette')
    await screen('story-title')
    await intro()
    const opening=await read('pageText')
    await readPage(false)
    await backdrop(1)
    await portrait('maidTalk')
    if(await page.isVisible('#prose'))await readPage(true)
    if(await page.isVisible('#prose'))await click('skipPrologue')
    const lines=await linesFor(stage)
    const cue=featured(lines,stage)
    await line(cue)
    await screen('read-reply')
    await checkReadingKeys()
    await press('ArrowLeft')
    await dialogue()
    const lastPage=await read('pageText')
    await press('ArrowRight')
    await line(cue)
    await click('prevLine')
    await dialogue()
    assert.equal(await read('pageText'),lastPage)
    await press('Enter')
    await line(cue)
    await click('reread')
    await dialogue()
    assert.equal(await read('pageText'),opening)
    await press('Space')
    await dialogue()
    assert.notEqual(await read('pageText'),opening)
    await click('skipPrologue')
    await line(cue)
    assert.equal(await read('name'),'Colette')
    await screen('story')
    await page.waitForTimeout(450)
    await line(cue)
    await load(true)
    await selected(stage)
    assert.equal(await read('name'),'Colette')
    await press('Enter')
    await line(cue)
    await press('ArrowRight')
    await tutorial()
    await click('skipTutorial')
    await battle(stage)
    await page.$eval('#music',a=>{a.currentTime=a.duration-.6})
    await page.waitForSelector('#summary',{state:'visible'})
    await mode('results')
    assert.equal(await read('youScore'),'0')
    assert.ok((await read('metrics')).includes('0/'+lines.length+' Quarrels'))
    assert.equal(await page.isVisible('#advanceStage'),false)
    assert.equal(await page.isVisible('#home'),true)
    await click('review')
    await line(cue)
    await press('Space')
    await tutorial()
    await press('Escape')
    await winFirstBattle()
    if(await page.getAttribute('#theatre','data-mode')==='story')await press('Escape')
    await mode('title')
    await press('7')
    await selected(7)
    await intro()
    await backdrop(7)
    await portrait('bisTalk')
    assert.deepEqual(await page.evaluate(()=>Array.from(window.drawTrace.portraits).sort()),['bisTalk','lucTalk','maidTalk'])
    await click('skipPrologue')
    const lastCue=featured(await linesFor(7),7)
    await line(lastCue)
    await portrait('bisTalk')
    await checkReadingKeys()
    await press('Escape')
    await selected(7)
    assert.equal(await page.$eval('#music',a=>a.paused),true)
    await click('story')
    await line(lastCue)
    await press('Enter')
    await battle(7)
    await page.waitForFunction(()=>{
      const a=document.getElementById('music')
      return !a.paused&&a.currentTime>2.7&&a.currentTime<4
    })
    await page.waitForFunction(()=>window.drawTrace.stage.has('bisDance'))
    for(const beat of [64,160,256]){
      await guestCue(7,beat-.5)
      await guestCue(7,beat+1.5,true)
      await guestCue(7,beat+21.5,true)
    }
    for(const beat of [282,294,310,328]){
      await guestCue(7,beat)
      await page.waitForFunction(()=>window.drawTrace.stage.has('bisDance'))
      assert.ok(Math.abs((await audioState(7)).time-beat/2)<.05)
    }
    await mode('playing')
    await leaveBattle()
    await page.click(stageButton(2))
    await selected(2)
    if(await page.isDisabled('#start'))await page.check('#freePlay')
    assert.equal(await page.isEnabled('#start'),true)
    await click('start')
    await battle(2)
    await backdrop(2)
    await page.waitForFunction(()=>window.drawTrace.stage.has('noelDance'))
    for(const beat of [63.5,64.5,143.5,144.5,224.5])await guestCue(2,beat)
    await press('Escape')
    await mode('pause')
    await click('retry')
    await battle(2)
    await load(true)
    await selected(2)
    if(await page.isDisabled('#start'))await page.check('#freePlay')
    await press('Enter')
    await battle(2)
    await leaveBattle()
    await selected(2)
    console.log('PASS',JSON.stringify({target,executablePath,stages,highlights,battleLinesPerStage,storyPlayback:await page.evaluate(()=>window.storyPlayback),errors}))
  } finally {
    await browser.close()
  }
}
run().catch(error=>{console.error(error);process.exitCode=1})
