const assert = require('node:assert/strict')
const { existsSync } = require('node:fs')
const { resolve, join } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')

const target=resolve(process.argv[2] || join(__dirname,'..','index.html'))
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe'
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const executablePath=process.env.MINUIT_BROWSER || (existsSync(chrome) ? chrome : edge)
const names=['Lucien','Colette']
const highlights=['AT MY FEET','SO BRIGHT','NEW STAGE','MY TURN','WE STAY','YOUR TURN','WE GO ON']
const pad=n=>String(n).padStart(2,'0')

async function run(){
  assert.ok(existsSync(target),target)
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
        controls:[...document.querySelectorAll('#listen,#cueTime,#sampleProgress,#listenLabel')].map(el=>el.id)
      }))
      assert.deepEqual(state,{playback:[],playing:[],controls:[]})
    }
    const errors=[],wins=[],lateInputs=[]
    const backgrounds=['hall','market','galerie','bridge','observatory','fracture']
    const guestDance=['','noelDance','margotDance','benoitDance','celesteDance','','bisDance']
    const finalPassage=[128,224,224,176,236,256,256]
    let readExchanges=0,battleExchanges=0
    page.on('pageerror',err=>errors.push(err.message))
    page.on('requestfailed',req=>errors.push('Failed '+req.url().slice(0,140)))
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Remote '+req.url().slice(0,140))})
    const click=id=>page.click('#'+id)
    const read=id=>page.textContent('#'+id)
    const type=line=>page.keyboard.type(line.toLowerCase())
    const mode=async name=>{
      assert.deepEqual(errors,[])
      assert.equal(await page.getAttribute('#theatre','data-mode'),name)
      assert.equal(await page.isVisible('#notice'),false)
      if(name==='story'||name==='title'||name==='tutorial')await silence()
      else assert.deepEqual(await page.evaluate(()=>window.storyPlayback),[])
    }
    const load=async reload=>{
      if(reload)await page.reload()
      else await page.goto(pathToFileURL(target).href)
      await mode('title')
      await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))
      await page.evaluate(()=>{
        const create=window.createDuel
        window.createDuel=(...args)=>{
          window.battleArt=new Set()
          return window.battleUnderTest=create(...args)
        }
        const prototype=CanvasRenderingContext2D.prototype
        const draw=prototype.drawImage
        prototype.drawImage=function(image,...args){
          const output=draw.call(this,image,...args)
          if(this.canvas.id==='stage'&&document.getElementById('theatre').dataset.mode==='playing'&&image.id){
            window.battleArt.add(image.id)
          }
          return output
        }
      })
    }
    const cleared=async count=>{
      const marks=await page.$$eval('#stages button.cleared',nodes=>nodes.map(b=>Number(b.dataset.stage)))
      assert.deepEqual(marks,Array.from({length:count},(_,i)=>i+1))
    }
    const prose=async (pages,kind,finalAction)=>{
      await mode('story')
      assert.ok(pages.length)
      assert.equal(await page.isVisible('#prose'),true)
      for(const [i,text] of pages.entries()){
        await silence()
        assert.ok((await read('pageKind')).endsWith(kind))
        assert.equal(await read('pageText'),text)
        assert.equal(await read('pageNumber'),pad(i+1)+'　/　'+pad(pages.length))
        if(i===pages.length-1)assert.ok((await read('readNext')).startsWith(finalAction),finalAction)
        await click('readNext')
      }
    }
    const dialogue=async (n,chapter,lead)=>{
      await mode('story')
      const exchange=chapter.exchanges.find(line=>line.word===highlights[n-1])
      assert.ok(exchange,'Missing highlight for stage '+n)
      if(n===6)assert.equal(chapter.exchanges.indexOf(exchange),17)
      const state=await page.evaluate(slot=>{
        const el=id=>document.getElementById(id)
        return {
          visible:['storyCall','storyReply','storyContext','callSubtitle','replySubtitle','nextLine','prevLine'].every(id=>el(id).getClientRects().length>0),
          call:el('storyCall').textContent,reply:el('storyReply').textContent,
          context:el('storyContext').textContent,callJa:el('callSubtitle').textContent,subtitle:el('replySubtitle').textContent,
          practiceControls:document.querySelectorAll('#practiceLine,#promptTip,#redoLine,#skipPractice,#chapterMarks,#storyScene [data-typed]').length,
          label:el('lineNumber').textContent,next:!el('nextLine').disabled&&el('nextLine').textContent,
          saved:localStorage.getItem(slot)
        }
      },'minuit-rehearsal-'+n+'-'+lead)
      assert.equal(state.visible,true)
      assert.equal(state.call,exchange.call)
      assert.equal(state.reply,exchange.word)
      assert.equal(state.callJa,exchange.callJa)
      assert.ok(state.context.includes(exchange.context[lead]),state.context)
      assert.ok(state.subtitle.includes(exchange.replyJa[lead]),state.subtitle)
      assert.equal(state.practiceControls,0)
      assert.equal(state.label,'QUARREL')
      assert.match(state.next,n===1?/^チュートリアルへ\s*↵$/:/^本番へ\s*↵$/)
      assert.equal(state.saved,'highlight')
    }
    const playSection=(from,to)=>page.evaluate(([from,to])=>{
      const duel=window.battleUnderTest
      for(const item of duel.items.slice(from,to)){
        if(item.word){
          for(const [i,key] of [...item.word].entries())duel.press(item.beat+3*(i+1)/item.word.length,key)
        } else duel.press(item.beat,'JKL;'[item.dir])
      }
    },[from,to])
    const playLate=async (chart,lead,stage,source)=>{
      const line=chart.findIndex(item=>item.word&&item.beat===finalPassage[stage-1])
      const step=line-1
      assert.ok(step>0&&chart[step].beat>160&&!chart[step].word)
      if(stage===5)assert.equal(chart[step].beat,234)
      if(stage===6||stage===7)assert.equal(chart[step].beat,254)
      await playSection(0,step)
      for(const i of [step,line]){
        const item=chart[i]
        await page.$eval('#music',(a,time)=>new Promise(resolve=>{
          a.addEventListener('seeked',()=>resolve(true),{once:true})
          a.currentTime=time
        }),(item.beat+(item.word?.length ? .1 : 0))*60/source)
        const before=await page.evaluate(i=>{
          const duel=window.battleUnderTest
          return [duel.items[i].grade,duel.score,duel.words]
        },i)
        assert.equal(before[0],null)
        if(item.word){
          await page.$eval('#music',a=>a.play())
          await type(item.word)
          await page.$eval('#music',a=>a.pause())
        } else await page.keyboard.press('jkl;'[item.dir])
        const hit=await page.evaluate(i=>{
          const duel=window.battleUnderTest
          const {grade,typed,bonus}=duel.items[i]
          return {grade,typed,bonus,score:duel.score,words:duel.words,dir:duel.action?.dir,call:duel.verse?.call}
        },i)
        assert.equal(hit.grade,'Perfect')
        assert.equal(hit.typed,item.word?.length??0)
        assert.equal(hit.words,before[2]+Number(Boolean(item.word)))
        assert.equal(hit.score-before[1],item.word?item.word.length*20:100+hit.bonus)
        if(item.word)assert.equal(hit.call,item.call)
        else assert.equal(hit.dir,item.dir)
        lateInputs.push({stage,lead,beat:item.beat,input:item.word||'JKL;'[item.dir]})
      }
      await playSection(line+1,stage===7?chart.length-1:chart.length)
    }
    const finaleOutro=async chart=>{
      const last=chart.at(-1)
      assert.equal(last.beat,328)
      await page.$eval('#music',a=>new Promise(resolve=>{
        a.addEventListener('seeked',()=>resolve(true),{once:true})
        a.currentTime=164
      }))
      assert.equal(await page.evaluate(()=>window.battleUnderTest.items.at(-1).grade),null)
      await page.keyboard.press('jkl;'[last.dir])
      assert.equal(await page.evaluate(()=>window.battleUnderTest.items.at(-1).grade),'Perfect')
      await mode('playing')
      await page.$eval('#music',a=>a.play())
      await page.waitForFunction(()=>document.getElementById('music').currentTime>=165)
      assert.equal(await page.isVisible('#summary'),false)
      await mode('playing')
    }
    const victory=async (n,lead,chapter,chart)=>{
      await mode('playing')
      assert.equal(await page.isVisible('#tutorial'),false)
      await page.waitForFunction(()=>{
        const a=document.getElementById('music')
        return !a.paused&&!a.seeking&&a.currentTime>.05&&a.currentTime<1
      })
      await page.waitForFunction(ids=>ids.some(id=>window.battleArt.has(id)),backgrounds)
      const state=await page.$eval('#music',a=>{
        a.pause()
        const d=window.battleUnderTest
        return {
          second:a.currentSrc===document.getElementById('secondTrack').src,
          third:a.currentSrc===document.getElementById('thirdTrack').src,
          fourth:a.currentSrc===document.getElementById('fourthTrack').src,
          fifth:a.currentSrc===document.getElementById('fifthTrack').src,
          sixth:a.currentSrc===document.getElementById('sixthTrack').src,
          seventh:a.currentSrc===document.getElementById('seventhTrack').src,
          provisional:Boolean(d.practice),
          art:Array.from(window.battleArt),
          duration:a.duration,rate:a.playbackRate,stage:d.stageNumber,beats:d.beats,score:d.score,
          chart:d.items.map(({beat,dir,word,call,callBeat,x,z})=>[beat,dir,word,call,callBeat,x,z])
        }
      })
      const beats=[160,256,256,216,288,304,332][n-1]
      const source=[100,104,108,112,114,118,120][n-1]
      assert.equal(state.stage,n)
      assert.equal(state.beats,beats)
      assert.equal(state.score,0)
      assert.equal(state.second,n===2,'Market track selection for stage '+n)
      assert.equal(state.third,n===3,'Galerie track selection for stage '+n)
      assert.equal(state.fourth,n===4,'Bridge track selection for stage '+n)
      assert.equal(state.fifth,n===5,'Observatory track selection for stage '+n)
      assert.equal(state.sixth,n===6,'Glasshouse rematch track selection for stage '+n)
      assert.equal(state.seventh,n===7,'Clock finale track selection for stage '+n)
      assert.equal(state.provisional,false,'Practice label for stage '+n)
      assert.deepEqual(state.art.filter(id=>backgrounds.includes(id)),[backgrounds[n-1]||'hall'],'Battle backdrop for stage '+n)
      const player=lead?'maidDance':'lucDance'
      const guest=guestDance[n-1]||(lead?'lucDance':'maidDance')
      assert.deepEqual(state.art.filter(id=>id.endsWith('Dance')).sort(),[player,guest].sort(),'Dance cast for stage '+n)
      assert.ok(Math.abs(state.duration-beats*60/source)<.1,JSON.stringify({stage:n,lead,duration:state.duration,rate:state.rate,need:beats*60/source}))
      assert.equal(chapter.bpm,source)
      assert.equal(state.rate,1)
      assert.deepEqual(state.chart,chart.map(({beat,dir,word,call,callBeat,x,z})=>[beat,dir,word,call,callBeat,x,z]))
      const steps=chart.filter(item=>!item.word)
      const targets=steps.filter(({x,z},i)=>!i||x!==steps[i-1].x||z!==steps[i-1].z)
      assert.equal(steps.length,[74,138,138,207,270,280,336][n-1],'Dance taps for stage '+n)
      assert.equal(targets.length,[10,22,22,33,43,45,58][n-1],'Floor targets for stage '+n)
      if(n>=5)assert.equal(new Set(targets.map(({x,z})=>x+','+z)).size,targets.length)
      assert.equal(steps.at(-1).beat,beats-4,'Final tap for stage '+n)
      const exchanges=state.chart.filter(([, ,word])=>word).map(([, ,word,call])=>[call,word])
      assert.equal(exchanges.length,n===5||n===6?24:n>=4?18:12)
      assert.deepEqual(exchanges,chapter.exchanges.map(({call,word})=>[call,word]))
      battleExchanges+=exchanges.length
      if(n>=2)await playLate(chart,lead,n,source)
      else await playSection(0,chart.length)
      if(n===7)await finaleOutro(chart)
      else await page.$eval('#music',a=>{a.currentTime=a.duration-.65;return a.play()})
      await page.waitForSelector('#summary',{state:'visible'})
      await mode('results')
      assert.equal(await page.$eval('#music',a=>a.ended&&!a.error&&Math.abs(a.currentTime-a.duration)<.05),true)
      const result=await page.evaluate(()=>{
        const {score,rival,perfect,words,letters,miss,maxCombo}=window.battleUnderTest
        return {score,rival,perfect,words,letters,miss,maxCombo}
      })
      assert.equal(result.perfect,chart.length)
      assert.equal(result.maxCombo,chart.length)
      assert.equal(result.words,exchanges.length)
      assert.equal(result.letters,chapter.exchanges.reduce((sum,e)=>sum+e.word.length,0))
      assert.equal(result.miss,0)
      assert.ok(result.score>result.rival)
      assert.equal(await read('verdict'),'You win')
      assert.equal(await read('you'),names[lead]+' · YOU')
      if(n===3)assert.equal(await read('cpu'),'Margot')
      if(n===4)assert.equal(await read('cpu'),'Benoît')
      if(n===5)assert.equal(await read('cpu'),'Céleste')
      if(n===6)assert.equal(await read('cpu'),names[lead^1])
      if(n===7)assert.equal(await read('cpu'),'Bis')
      assert.equal(await read('youScore'),result.score.toLocaleString('en-US'))
      assert.equal(await read('cpuScore'),result.rival.toLocaleString('en-US'))
      assert.ok((await read('metrics')).includes(result.words+'/'+exchanges.length+' Quarrels'))
      wins.push({stage:n,lead:names[lead],score:result.score,taps:steps.length,targets:targets.length,lines:result.words})
      await click('advanceStage')
    }
    await load(false)
    const story=await page.evaluate(()=>window.makeMidnightStory())
    assert.equal(story.stages.length,7)
    assert.equal(story.ending.length,14)
    assert.equal(await page.isChecked('#freePlay'),false)
    for(const [lead,name] of names.entries()){
      if(lead){
        await load(true)
        await cleared(7)
        await page.keyboard.press('d')
      }
      assert.equal(await read('name'),name)
      await cleared(0)
      await page.keyboard.press('1')
      await click('story')
      for(const [index,chapter] of story.stages.entries()){
        const n=index+1
        assert.equal(await read('chapter'),'STAGE '+pad(n)+' / 07')
        assert.equal(await read('episode'),chapter.title)
        assert.equal(await read('name'),name)
        if(n===6){
          assert.equal(chapter.intro[lead].length,7)
          assert.equal(chapter.win[lead].length,7)
          assert.equal(await page.locator('#booking,#bookingSignatures').count(),0)
        }
        await prose(chapter.intro[lead],'開幕','次へ')
        const chart=await page.evaluate(n=>window.makeMinuitScore(n),n)
        await dialogue(n,chapter,lead)
        const action=['Enter','ArrowRight','Space',null][readExchanges%4]
        if(action)await page.keyboard.press(action)
        else await click('nextLine')
        readExchanges++
        if(n===1){
          await mode('tutorial')
          assert.equal(await page.isVisible('#tutorial'),true)
          assert.equal(await page.isVisible('#storyScene'),false)
          await cleared(0)
          if(lead===0)await page.keyboard.press('Escape')
          else await click('skipTutorial')
        }
        await victory(n,lead,chapter,chart)
        const ending=wins.length===14
        await prose(chapter.win[lead],'勝利',ending?'エピローグ':n===7?'タイトルへ':'次の章へ')
        if(ending){
          assert.equal(await read('chapter'),'FIN')
          assert.equal(await read('place'),'東・レ・アール夜花市場')
          assert.equal(await read('episode'),'アンコールは、今夜')
          await prose(story.ending,'真エピローグ','タイトルへ')
        }
      }
      await mode('title')
      await cleared(7)
    }
    await load(true)
    await cleared(7)
    await page.keyboard.press('a')
    await cleared(7)
    const legacy=['0','5','11','11','17','17','17']
    await page.evaluate(values=>values.forEach((v,i)=>localStorage.setItem('minuit-rehearsal-'+(i+1)+'-0',v)),legacy)
    await load(true)
    assert.equal(await read('name'),names[0])
    for(const [index] of legacy.entries()){
      const n=index+1
      await page.keyboard.press(String(n))
      await click('story')
      await dialogue(n,story.stages[index],0)
      await type('AZ')
      await page.keyboard.press('Backspace')
      await dialogue(n,story.stages[index],0)
      await click('reread')
      assert.equal(await read('pageText'),story.stages[index].intro[0][0])
      await click('skipPrologue')
      await dialogue(n,story.stages[index],0)
      await click('prevLine')
      assert.equal(await read('pageText'),story.stages[index].intro[0].at(-1))
      await page.keyboard.press('Escape')
      await mode('title')
    }
    await cleared(7)
    assert.equal(wins.length,14)
    assert.equal(readExchanges,14)
    assert.equal(battleExchanges,names.length*story.stages.reduce((sum,chapter)=>sum+chapter.exchanges.length,0))
    assert.equal(lateInputs.length,2*names.length*(story.stages.length-1))
    assert.deepEqual(errors,[])
    console.log('PASS',JSON.stringify({target,wins,readExchanges,battleExchanges,legacy,lateInputs,epilogue:story.ending.length,errors}))
  } finally {
    await browser.close()
  }
}
run().catch(error=>{console.error(error);process.exitCode=1})
