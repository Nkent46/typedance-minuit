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
const names=['Lucien','Colette']

function verifyStories({ja,en,charts}){
  const japanese=/[ぁ-ヿ一-龯]/
  const translated=(source,text,where)=>{
    assert.match(source,japanese,where)
    assert.match(text,/[a-z]/i,where)
    assert.doesNotMatch(text,japanese,where)
    assert.doesNotMatch(text,/undefined|null|\ufffd/i,where)
  }
  const pages=(source,text,where)=>{
    assert.ok(source.length>0,where)
    assert.equal(text.length,source.length,where)
    for(const [i,s] of source.entries()){
      if(japanese.test(s))translated(s,text[i],where+' page '+(i+1))
      else assert.equal(text[i],s,where)
    }
    return source.length
  }
  assert.equal(ja.stages.length,7)
  assert.equal(en.stages.length,7)
  assert.equal(ja.ending.length,14)
  assert.equal(ja.stages[6].rival,'ビス')
  assert.equal(ja.stages[6].rivalEn,'Bis')
  const pageTotals={intro:[7,7,9,6,8,7,6],win:[6,6,6,8,8,7,13],loss:[1,1,1,1,1,1,1]}
  for(const script of [ja,en]){
    const rematch=script.stages[5]
    assert.equal(rematch.location,script.stages[0].location)
    assert.doesNotMatch(JSON.stringify(rematch),/ひび割れ|亀裂|踏み砕く|天井が白く割れ|cracked glass|cracks in the roof|step on glass/i)
    assert.doesNotMatch(JSON.stringify(rematch),/八時|[零〇0０]?[８8](?:時|[:：][0０]{2}|\s*[ap]\.?m\.?)|稽古帳|署名|予約|\beight\b|\bin ink\b|\bbooking\b|\bsign here\b/i)
    const leads=script===ja?['ルシアン','コレット']:names
    for(const [lead,opening] of rematch.intro.entries()){
      assert.ok(opening[0].startsWith(leads[lead]))
      assert.ok(opening[1].startsWith(leads[lead^1]))
      assert.doesNotMatch(opening.slice(0,2).join(' '),/イネス|Inés|チェロ|cello|cellist/i)
      assert.match(opening[2],/イネス|Inés|チェロ|cello|cellist/i)
    }
  }
  for(const [script,marks,question] of [
    [ja,[/人影/,/ノエル/,/マルゴ/,/ブノワ/,/セレスト/,/ビス/],/？/],
    [en,[/figure/i,/Noël/,/Margot/,/Benoît/,/Céleste/,/Bis/],/\?/]
  ]){
    const leads=script===ja?['ルシアン「','コレット「']:['Lucien “','Colette “']
    assert.match(script.ending[0],script===ja?/夜花市場/:/night flower market/i)
    assert.match(script.ending[1],script===ja?/ビスと二人で畳んだ/:/Bis helped her fold/i)
    assert.match(script.ending[2],script===ja?/幕/:/curtain/i)
    for(const line of script.ending.slice(0,5))assert.ok(!leads.some(prefix=>line.startsWith(prefix)),'The street and arrivals precede dialogue')
    assert.ok(script.ending[5].startsWith(leads[1]),'Colette addresses Lucien after his arrival')
    for(const lead of [0,1]){
      const [first,market,arcade,bridge,observatory,rematch,finale]=script.stages
      const witness=index=>(script===ja?ja.stages[index].rival+'「':ja.stages[index].rivalEn+' “')
      assert.match(first.intro[lead][0],marks[0])
      assert.ok(market.intro[lead][3].startsWith(witness(1)),'Noël keeps the pair at his stall')
      assert.match(market.intro[lead][3],script===ja?/百本.*さよなら？/:/hundred.*goodbye\?/i)
      assert.match(market.win[lead][3],marks[2])
      assert.ok(arcade.intro[lead][2].startsWith(witness(2)),'Margot speaks before the reveal')
      assert.match(arcade.intro[lead][2],script===ja?/返してくれた本/:/book you returned/i)
      assert.match(arcade.intro[lead][3],script===ja?/試験を辞退/:/withdraw.*exam/i)
      assert.ok(arcade.intro[lead][4].startsWith(witness(2)),'Margot confronts Lucien')
      assert.match(arcade.intro[lead][4],question)
      assert.match(arcade.win[lead][2],script===ja?/受けるよ/:/take the exam/i)
      for(let index=1;index<=4;index++){
        const earlier=script.stages[index-1].win[lead]
        const encounter=script.stages[index].intro[lead]
        assert.ok(earlier.some(line=>marks[index].test(line)),"Missing witness lead "+index)
        const asked=encounter.findIndex(line=>leads.some(name=>line.startsWith(name))&&marks[index].test(line)&&
          (question.test(line)||index===2&&/どちらへ……/.test(line)))
        assert.ok(asked>=0,"Missing inquiry "+index)
        assert.ok(encounter.slice(asked+1).some(line=>line.startsWith(witness(index))),"Missing testimony "+index)
      }
      assert.match(first.win[lead].join(' '),script===ja?/点検扉.*外から.*修理/:/service door.*outside.*fix/i)
      assert.match(arcade.intro[lead].slice(4).join(' '),script===ja?/逃げる気.*あとで.*今よ/:/running away.*later.*now/i)
      assert.match(bridge.win[lead].join(' '),script===ja?/温室の当番.*母屋/:/glasshouse.*main house/i)
      assert.match(bridge.win[lead].join(' '),script===ja?/温室を取り壊す.*大時計はうちで引き取る.*運ぶ人/:/taking down.*clock.*movers/i)
      assert.match(rematch.win[lead].join(' '),script===ja?/鍵を回し.*小さな手.*星針.*軸/:/turns all four keys.*small hand.*Star Hand.*spindle/i)
      const directions=observatory.intro[lead].filter(line=>line.startsWith(witness(4))).join(' ')
      assert.match(directions,script===ja?/屋敷の方に戻っていった/:/\b(?:back|returned|headed)\b.*\b(?:manor|estate|mansion|house)\b/i)
      assert.match(directions,script===ja?/屋敷にお帰りなさい.*お断り/:/go back.*no\./i)
      assert.ok(observatory.win[lead].some(line=>marks[5].test(line)))
      assert.match(finale.intro[lead][2],question)
      assert.match(finale.intro[lead][3],script===ja?/願い.*鍵/:/wish.*keys/)
      assert.match(finale.intro[lead][4],script===ja?/二回.*零時/:/twice.*midnight/)
      const farewell=finale.win[lead].slice(6)
      assert.doesNotMatch(farewell.join(' '),/背中合わせで座|あくび|眠り込|寝入|back to back|yawn|asleep/i)
      assert.match(farewell[0],script===ja?/懐中時計.*十秒.*工具箱/:/pocket watch.*ten ticks.*toolbox/i)
      assert.ok(farewell[1].startsWith(leads[0]),'Lucien prepares to return to the workshop')
      assert.match(farewell[1],script===ja?/工房/:/workshop/i)
      assert.ok(farewell[2].startsWith(leads[1]),'Colette offers to see Lucien out')
      assert.match(farewell[2],script===ja?/門/:/gate/i)
      assert.ok(!leads.some(prefix=>farewell[3].startsWith(prefix)),'The walk to the gate is narrated')
      assert.ok(farewell[4].startsWith(leads[lead^1]))
      assert.ok(farewell[5].startsWith(leads[lead]))
      assert.equal(farewell[6],script===ja?
        'ルシアンが向かいの工房に帰り着くまで、コレットとビスは門の内側で手を振っていた。':
        'Colette and Bis waved from inside the gates until Lucien reached his workshop across the street.')
    }
  }
  let pageCount=pages(ja.ending,en.ending,'Ending')
  let contexts=0
  for(const [s,original] of ja.stages.entries()){
    const localized=en.stages[s]
    const stage='Stage '+(s+1)
    for(const key of ['title','location'])translated(original[key],localized[key],stage+' '+key)
    for(const key of ['intro','win','loss']){
      assert.equal(original[key].length,2,stage+' '+key)
      assert.equal(localized[key].length,2,stage+' '+key)
      for(const [lead,name] of names.entries()){
        assert.equal(original[key][lead].length,pageTotals[key][s],stage+' '+key+' '+name)
        pageCount+=pages(original[key][lead],localized[key][lead],stage+' '+key+' '+name)
      }
    }
    const count=s===4||s===5?24:s>=3?18:12
    assert.equal(original.exchanges.length,count,stage)
    assert.equal(localized.context.length,count,stage)
    assert.equal(charts[s].length,count,stage)
    assert.equal(new Set(original.exchanges.map(item=>item.word)).size,count,stage+' unique replies')
    assert.equal(new Set(original.exchanges.map(item=>item.call)).size,count,stage+' unique calls')
    assert.equal(charts[s].filter(item=>item.word===original.previewWord).length,1,stage+' preview')
    for(const [i,item] of original.exchanges.entries()){
      const label=stage+' line '+(i+1)
      const line=charts[s][i]
      for(const key of ['call','word','callJa','replyJa','context'])assert.deepEqual(line[key],item[key],label+' '+key)
      assert.equal(item.replyJa.length,2,label)
      assert.equal(item.context.length,2,label)
      assert.equal(localized.context[i].length,2,label)
      translated(item.callJa,item.call,label)
      for(const [lead,name] of names.entries()){
        translated(item.replyJa[lead],item.word,label+' '+name)
        translated(item.context[lead],localized.context[i][lead],label+' '+name)
        contexts++
      }
    }
  }
  return {stages:ja.stages.length,routes:names.length*ja.stages.length,pageCount,contexts}
}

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
        controls:[...document.querySelectorAll('#listen,#cueTime,#sampleProgress,#listenLabel,#practiceLine,#promptTip,#redoLine,#skipPractice,#chapterMarks,#toPractice,#storyScene [data-typed]')].map(el=>el.id)
      }))
      assert.deepEqual(state,{playback:[],playing:[],controls:[]})
    }
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    let seekingTrack=null
    page.on('requestfailed',req=>{
      if(req.resourceType()==='media'&&req.url()===seekingTrack&&req.failure()?.errorText==='net::ERR_ABORTED')return
      errors.push('Failed '+req.url().slice(0,140))
    })
    page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Remote '+req.url().slice(0,140))})
    const press=key=>page.keyboard.press(key)
    const click=id=>page.click('#'+id)
    const read=id=>page.textContent('#'+id)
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
    const selected=async lang=>{
      const active=await page.evaluate(()=>['language','storyLanguage'].map(id=>
        [...document.querySelectorAll('#'+id+' button[aria-pressed="true"]')].map(b=>b.dataset.lang)))
      assert.deepEqual(active,[[lang],[lang]])
      assert.equal(await page.getAttribute('#storyScene','lang'),lang)
    }
    const choose=async (lang,id='storyLanguage')=>{
      await page.click('#'+id+' button[data-lang="'+lang+'"]')
      await selected(lang)
      await silence()
    }
    await page.goto(pathToFileURL(target).href)
    await mode('title')
    await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0))
    const data=await page.evaluate(()=>{
      const ja=window.makeMidnightStory()
      const last=window.lastStoryEnglish()
      const en={stages:[...window.firstStoryEnglish(),...window.middleStoryEnglish(),...last.stages],ending:last.ending}
      const charts=ja.stages.map((_,i)=>window.makeMinuitScore(i+1).filter(item=>item.word))
      return {ja,en,charts}
    })
    const totals=verifyStories(data)
    const samples=data.ja.stages.flatMap((_,i)=>names.map((_,lead)=>[i+1,lead]))
    for(const [stage,lead] of samples){
      const text=lang=>data[lang].stages[stage-1]
      const {exchanges,previewWord}=text('ja')
      const position=exchanges.findIndex(entry=>entry.word===previewWord)
      const item=exchanges[position]
      if(stage===5){
        assert.equal(position,15)
        assert.equal(item.word,'WE STAY')
      }
      if(stage===6){
        assert.equal(position,17)
        assert.equal(item.word,'YOUR TURN')
        assert.equal(exchanges[3].word,'GAVE ALL')
        assert.equal(await page.locator('#booking,#bookingSignatures').count(),0)
      }
      if(stage===7){
        assert.equal(item.word,'WE GO ON')
        assert.equal(text('ja').song,'Past Midnight (0:01)')
      }
      const dialogue=async (lang,index,part='intro')=>{
        await mode('story')
        assert.equal(await page.isVisible('#pageText'),true)
        assert.equal(await read('pageText'),text(lang)[part][lead][index])
        if(stage===3){
          assert.equal(await read('storySong'),'Spin the Wax')
          if(index===2)assert.ok((await read('pageKind')).startsWith(lang==='ja'?'マルゴ':'Margot'))
        }
        if(stage===4){
          assert.equal(await read('storySong'),'Gaslight Step')
          if(part==='loss'||index===1)assert.ok((await read('pageKind')).startsWith(lang==='ja'?'ブノワ':'Benoît'))
        }
        if(stage===5){
          assert.equal(await read('storySong'),'Starlight Alibi')
          if(part==='loss'||index===1)assert.ok((await read('pageKind')).startsWith(lang==='ja'?'セレスト':'Céleste'))
        }
        if(stage===6){
          assert.equal(await read('storySong'),'Glass and Chime')
          const speaks=part==='intro'&&(index===3||index===6)||part==='win'&&index===1
          assert.equal((await read('pageKind')).startsWith(lang==='ja'?'イネス':'Inés'),speaks)
          assert.equal(await page.locator('#booking,#bookingSignatures').count(),0)
        }
        if(stage===7){
          assert.equal(await read('storySong'),text('ja').song)
          const speaks=part==='loss'||part==='intro'&&[1,3,4].includes(index)||part==='win'&&[1,5].includes(index)
          assert.equal((await read('pageKind')).startsWith(lang==='ja'?'ビス':'Bis'),speaks)
        }
      }
      const line=async lang=>{
        await mode('story')
        assert.equal(await page.isVisible('#storyReply'),true)
        assert.equal(await read('storyCall'),item.call)
        assert.equal(await read('storyReply'),item.word)
        if(stage===3)assert.equal(await read('rivalName'),lang==='ja'?'マルゴ':'Margot')
        if(stage===4)assert.equal(await read('rivalName'),lang==='ja'?'ブノワ':'Benoît')
        if(stage===5)assert.equal(await read('rivalName'),lang==='ja'?'セレスト':'Céleste')
        if(stage===7){
          assert.equal(await read('rivalName'),lang==='ja'?'ビス':'Bis')
          assert.equal(await read('storySong'),text('ja').song)
        }
        if(stage===6){
          assert.equal(await read('rivalName'),(lang==='ja'?['ルシアン','コレット']:names)[lead^1])
          assert.equal(await page.locator('#booking,#bookingSignatures').count(),0)
        }
        assert.equal(await page.isEnabled('#nextLine'),true)
        const next=stage===1?['チュートリアルへ','Tutorial']:['本番へ','Start battle']
        assert.equal(await read('nextLine'),next[lang==='ja'?0:1]+'　↵')
        const expected=lang==='ja'?item.context[lead]:text('en').context[position][lead]
        assert.equal(await page.isVisible('#storyContext'),true)
        assert.equal(await read('storyContext'),expected)
        assert.equal(await page.isVisible('#replySubtitle'),lang==='ja')
        if(lang==='ja'){
          assert.equal(await page.isVisible('#callSubtitle'),true)
          assert.equal(await read('callSubtitle'),item.callJa.replace('僕／私',lead?'僕':'私'))
          assert.ok((await read('replySubtitle')).includes(item.replyJa[lead]))
        }else{
          assert.equal(await read('callSubtitle'),'')
          assert.equal(await read('replySubtitle'),'')
        }
      }
      await press(String(stage))
      if(await read('name')!==names[lead])await press('d')
      assert.equal(await read('name'),names[lead])
      await choose('ja','language')
      await choose('en','language')
      await click('story')
      await dialogue('en',0)
      await click('readNext')
      for(const lang of ['ja','en','ja']){
        await choose(lang)
        await dialogue(lang,1)
        if(stage===1&&!lead)await screen('dialogue-'+lang)
      }
      await press('Enter')
      await dialogue('ja',2)
      await choose('en')
      await dialogue('en',2)
      if(stage===6){
        await press('Enter')
        await dialogue('en',3)
        await choose('ja')
        await dialogue('ja',3)
        await choose('en')
      }
      await click('skipPrologue')
      await line('en')
      if(stage===6){
        await click('prevLine')
        await dialogue('en',6)
        await choose('ja')
        await dialogue('ja',6)
        if(!lead)await screen('fracture-cello-ja')
        await choose('en')
        await dialogue('en',6)
        await press('Enter')
        await line('en')
      }
      if(!lead)await screen('reading-en-'+stage)
      await choose('ja')
      await line('ja')
      if(!lead)await screen('reading-ja-'+stage)
      const saved=lead?'ja':'en'
      await choose(saved)
      await press(item.word[0].toLowerCase())
      await line(saved)
      await press('Backspace')
      await line(saved)
      assert.equal(await page.evaluate(slot=>localStorage.getItem(slot),'minuit-rehearsal-'+stage+'-'+lead),'highlight')
      await page.reload()
      await mode('title')
      await selected(saved)
      assert.equal(await read('name'),names[lead])
      assert.equal(await page.getAttribute('#stages button[data-stage="'+stage+'"]','aria-pressed'),'true')
      await press('Enter')
      await line(saved)
      for(const lang of [saved==='ja'?'en':'ja',saved]){
        await choose(lang)
        await line(lang)
      }
      if(stage===1||stage>=4){
        await click('nextLine')
        if(stage===1){
          await mode('tutorial')
          await selected(saved)
          assert.equal(await page.isVisible('#tutorial'),true)
          await click('skipTutorial')
        }
        await mode('playing')
        await page.waitForFunction(()=>{
          const a=document.getElementById('music')
          return !a.paused&&Number.isFinite(a.duration)&&a.currentTime>0
        })
        const source=await page.$eval('#music',a=>a.currentSrc.startsWith('file:')?a.currentSrc:null)
        seekingTrack=source
        await page.$eval('#music',a=>{a.currentTime=a.duration-.6})
        await page.waitForSelector('#summary',{state:'visible'})
        seekingTrack=null
        assert.ok(await page.$eval('#music',(a,src)=>!a.error&&a.ended&&Math.abs(a.currentTime-a.duration)<.05&&(!src||a.currentSrc===src),source))
        await mode('results')
        assert.ok((await read('metrics')).includes('0/'+exchanges.length+' Quarrels'))
        await click('afterLoss')
        await dialogue(saved,0,'loss')
        for(const lang of [saved==='ja'?'en':'ja',saved]){
          await choose(lang)
          await dialogue(lang,0,'loss')
        }
      }
      if(stage===1){
        await click('readNext')
        await mode('playing')
        await page.waitForFunction(()=>{
          const a=document.getElementById('music')
          return !a.paused&&!a.seeking&&a.currentTime>.05&&a.currentTime<1
        })
        await press('Escape')
        await mode('pause')
        await click('back')
      }else await press('Escape')
      await mode('title')
      await selected(saved)
    }
    console.log('PASS',JSON.stringify({target,executablePath,...totals,samples,errors}))
  } finally {
    await browser.close()
  }
}
run().catch(error=>{console.error(error);process.exitCode=1})
