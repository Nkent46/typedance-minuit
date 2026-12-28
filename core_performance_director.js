(() => {
  const byId = id => document.getElementById(id)
  const names = ["Lucien","Colette"]
  const theatre = byId("theatre")
  const music = byId("music")
  const archive=makeMidnightStory()
  const last=lastStoryEnglish()
  const english={stages:[...firstStoryEnglish(),...middleStoryEnglish(),...last.stages],ending:last.ending}
  const tracks=[
    {source:music.src,bpm:100,backdrop:"hall"},
    {source:byId("secondTrack").src,bpm:104,backdrop:"market"},
    {source:byId("thirdTrack").src,bpm:108,backdrop:"galerie"},
    {source:byId("fourthTrack").src,bpm:112,backdrop:"bridge"},
    {source:byId("fifthTrack").src,bpm:114,backdrop:"observatory"},
    {source:byId("sixthTrack").src,bpm:118,backdrop:"fracture"},
    {source:byId("seventhTrack").src,bpm:120,backdrop:"clock",image:"hall"}
  ]
  const memory=new Map()
  function save(key,value) {
    memory.set(key,String(value))
    try{localStorage.setItem(key,String(value))}catch{}
  }
  function load(key) {
    if(memory.has(key))return memory.get(key)
    try{return localStorage.getItem(key)}catch{return null}
  }
  let chart,chapter,cast,recordKey,beatLength,rate
  let number=Number(load("minuit-stage"))||1
  let language=load("minuit-language")==="en"?"en":"ja"
  let storyMode=load("minuit-mode")==="story"
  const tr=(ja,en)=>language==="ja"?ja:en
  const clearKey=(n,c)=>"minuit-clear-"+n+"-"+c
  const cleared=(n,c)=>load(clearKey(n,c))==="yes"
  const allClear=()=>archive.stages.every((_,i)=>cleared(i+1,0)&&cleared(i+1,1))
  byId("freePlay").checked=load("minuit-free")==="yes"
  const actors=["luc","maid","noel","margot","benoit","celeste"]
  const sprites=suffix=>actors.map(key=>byId(key+suffix))
  const dancers=sprites("Dance"),faces=sprites("Rap"),portraits=[...sprites("Talk"),byId("inesTalk"),byId("bisTalk")]
  const cello=byId("inesCello")
  dancers.push(byId("bisDance"))
  faces.push(byId("bisRap"))
  const stages=new Map(tracks.map(({backdrop,image=backdrop})=>[backdrop,makeGlasshouse(byId("stage"),byId(image),dancers,faces,cello,backdrop==="clock")]))
  let stage=stages.get("hall")
  const previews = [["stepExample","rapExample"],["otherStep","otherRap"]].map(ids => ids.map(id => byId(id).src))
  const media=Promise.all([byId("cover"),...new Set(tracks.map(t=>byId(t.image??t.backdrop))),...dancers,...faces,...portraits,cello].map(img=>img.decode()))
  let lead = load("minuit-lead")==="1"?1:0
  let mode = "title"
  let duel
  let generation = 0
  let high = 0
  let lastTime = -1
  let position = 0
  let down = new Set()
  const lesson=createFirstSteps(()=>play(true))
  const dialogue=createStoryDialogue({
    names,save,load,archive,english,
    portraits,voices:[...sprites("Voice"),byId("inesVoice"),byId("bisVoice")],
    battle:teach=>{
      if(!teach)return play(true)
      show("tutorial")
      lesson.open(language,chart.find(cue=>cue.word===chapter.previewWord),chapter.bpm)
      const now=performance.now()
      stage.teach(now/1000,lead,lesson.advance(now))
    },exit:stop,allClear,
    progression:()=>{
      if(number===7)return stop()
      select(number+1)
      openStory("intro")
    }
  })
  function modeButtons() {
    const locked=number!==1&&!byId("freePlay").checked&&!cleared(number,0)&&!cleared(number,1)
    byId("start").disabled=locked
    byId("start").title=locked?tr("物語で勝利するか、Free Play をオンにしてください","Win this chapter in Story or enable Free Play"):""
    byId("start").setAttribute("aria-pressed",String(!locked&&!storyMode))
    byId("story").setAttribute("aria-pressed",String(locked||storyMode))
    byId("temporary").textContent=number===1?"Tutorial":number>=4?tr("上級","Expert"):""
    byId("stageHint").textContent=locked?tr("Story で勝利、または Free Play でバトルを解放","Win this chapter in Story or enable Free Play to unlock Battle"):cleared(number,lead)?tr("✦　この章はクリア済み","✦　Chapter complete"):""
  }
  function setLanguage(lang) {
    language=lang==="en"?"en":"ja"
    save("minuit-language",language)
    byId("storyScene").lang=language
    document.querySelectorAll("[data-lang]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.lang===language)))
    modeButtons()
    dialogue.setLanguage(language)
    lesson.setLanguage(language)
  }
  function select(n) {
    number=Number.isInteger(n)&&n>0&&n<=7?n:1
    save("minuit-stage",number)
    chapter=archive.stages[number-1]
    chart=makeMinuitScore(number,chapter.exchanges,chapter.offsets)
    cast=names.slice()
    if(chapter.rivalEn)cast[lead^1]=chapter.rivalEn
    const beats=chart.at(-1).beat+4
    const track=tracks[number-1]
    const sourceTempo=track.bpm
    beatLength=60/sourceTempo
    rate=chapter.bpm/sourceTempo
    stage=stages.get(track.backdrop)
    const src=track.source
    if(music.src!==src)music.src=src
    music.defaultPlaybackRate=rate
    music.playbackRate=rate
    const seconds=Math.round(beats*60/chapter.bpm)
    byId("trackTitle").textContent=chapter.song
    byId("tempo").textContent=chapter.bpm+" BPM"
    byId("duration").textContent=Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0")
    byId("name").textContent=names[lead]
    byId("stepExample").src=previews[lead][0]
    byId("rapExample").src=previews[lead][1]
    byId("stages").querySelectorAll("button").forEach(b=>{
      const k=Number(b.dataset.stage)
      b.setAttribute("aria-pressed",String(number===k))
      b.classList.toggle("cleared",cleared(k,lead))
      b.title=archive.stages[k-1].song
    })
    recordKey=(number===7?"minuit-best-midnight-climax-s":number===6?"minuit-best-rematch-s":number===5?"minuit-best-observatory-s":number>=4?"minuit-best-expert-s":"minuit-best-s")+number+"-"+lead
    const saved=Number(load(recordKey)??(number===1?load("minuit-best-13500"):0))
    high=Number.isSafeInteger(saved)&&saved>0?saved:0
    byId("record").textContent=high?"BEST   "+high.toLocaleString("en-US"):""
    modeButtons()
    document.activeElement?.blur()
  }
  function openStory(part="resume") {
    storyMode=true
    save("minuit-mode","story")
    modeButtons()
    music.pause()
    show("story")
    stage.curtain(performance.now()/1000,number)
    dialogue.open({chart,number,lead,part})
  }
  function direct() {
    if(byId("start").disabled)return
    storyMode=false
    save("minuit-mode","battle")
    modeButtons()
    play(true)
  }
  function show(next) {
    if(mode==="story"&&next!=="story")dialogue.close()
    if(mode==="tutorial"&&next!=="tutorial")lesson.close()
    mode=next
    byId("storyScene").hidden=mode!=="story"
    byId("tutorial").hidden=mode!=="tutorial"
    theatre.dataset.mode=next
    byId("overlay").hidden=!["pause","help","results"].includes(mode)
    byId("manual").hidden=mode!=="help"
    byId("intermission").hidden=mode!=="pause"
    byId("summary").hidden=mode!=="results"
    byId("pause").hidden=mode!=="playing"
    byId("record").textContent=high?"BEST   "+high.toLocaleString("en-US"):""
    byId("notice").hidden=true
    document.activeElement?.blur()
    down.clear()
    lastTime=-1
  }
  function changeLead() {
    lead=1-lead
    save("minuit-lead",lead)
    select(number)
  }
  function stop() {
    generation++
    music.pause()
    music.currentTime=0
    select(number)
    show("title")
  }
  function pause() {
    if(mode==="tutorial")return lesson.release()
    if(mode!=="playing")return
    generation++
    music.pause()
    duel.clearMotion(beat())
    show("pause")
  }
  function fail() {
    stop()
    byId("notice").textContent="Playback failed. Check the game files and open again in Chrome or Edge."
    byId("notice").hidden=false
  }
  async function play(restart) {
    if(restart) {
      duel=createDuel(chart)
      duel.bpm=chapter.bpm
      duel.song=chapter.song
      duel.duration=byId("duration").textContent
      duel.stageNumber=number
      duel.language=language
      position=0
      music.currentTime=0
    }
    const id=++generation
    show("playing")
    music.playbackRate=rate
    try {
      await Promise.all([media,music.play()])
      if (id===generation && document.hidden) pause()
    } catch {
      if(id===generation) fail()
    }
  }
  function finish() {
    if(mode!=="playing")return
    duel.finish()
    let win=duel.score>duel.rival
    const tie=duel.score===duel.rival
    const best=duel.score>high
    if(best) {
      high=duel.score
      save(recordKey,high)
    }
    if(storyMode&&win)save(clearKey(number,lead),"yes")
    byId("advanceStage").hidden=!storyMode||!win
    byId("advanceStage").textContent=tr("決着の会話へ","Continue story")
    byId("afterLoss").hidden=!storyMode||win
    byId("afterLoss").textContent=tr("決着の会話へ","After the duel")
    byId("review").hidden=!storyMode||win
    byId("review").textContent=tr("決め台詞をもう一度","Revisit exchange")
    byId("verdict").textContent=tie?"A draw":win?"You win":"Rival wins"
    byId("winner").textContent=best?"✦  NEW BEST  ✦":"✦  FINAL SCORE  ✦"
    byId("you").textContent=names[lead]+" · YOU"
    byId("cpu").textContent=cast[1-lead]
    byId("youScore").textContent=duel.score.toLocaleString("en-US")
    byId("cpuScore").textContent=duel.rival.toLocaleString("en-US")
    byId("grades").textContent="Perfect  "+duel.perfect+"     Good  "+duel.good+"     Miss  "+duel.miss
    byId("positionScore").textContent="Floor  +"+duel.bonus.toLocaleString("en-US")+"　·　"+duel.letters+" characters  +"+(duel.letters*20).toLocaleString("en-US")
    byId("metrics").textContent=duel.accuracy.toFixed(1)+"%     "+duel.maxCombo+" Combo     "+duel.words+"/"+duel.verses.length+" Quarrels"
    show("results")
  }
  music.onended=finish
  const click=(id,fn)=>byId(id).onclick=fn
  for(const id of ["prev","next","choose"]) click(id,changeLead)
  for(const b of document.querySelectorAll("[data-lang]"))b.onclick=()=>{setLanguage(b.dataset.lang);b.blur()}
  for(const b of byId("stages").querySelectorAll("button"))b.onclick=()=>select(Number(b.dataset.stage))
  byId("freePlay").onchange=e=>{save("minuit-free",e.target.checked?"yes":"no");modeButtons();e.target.blur()}
  click("story",()=>openStory())
  click("start",direct)
  click("advanceStage",()=>openStory("win"))
  click("afterLoss",()=>openStory("loss"))
  click("review",()=>openStory("highlight"))
  for(const id of ["retry","again"]) click(id,()=>play(true))
  click("guide",()=>show("help"))
  click("closeGuide",stop)
  click("back",stop)
  click("home",stop)
  click("pause",pause)
  click("resume",()=>play(false))
  click("mute",()=>{
    music.muted=!music.muted
    byId("mute").classList.toggle("silent",music.muted)
    byId("mute").title=music.muted?"Unmute music":"Mute music"
    byId("mute").setAttribute("aria-label",byId("mute").title)
  })
  click("fullscreen",async()=>{
    try {
      if(document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      byId("notice").textContent="Use F11 for fullscreen."
      byId("notice").hidden=false
    }
  })
  function beat() {
    if(!music.seeking)position=Math.max(position,Math.round(music.currentTime/beatLength*100000)/100000)
    return position
  }
  function gameKey(e) {
    if(/^Key[A-Z]$/.test(e.code))return e.code[3]
    if(e.code==="Space")return " "
    if(e.key===";"||e.key==="；"||e.code==="Semicolon"&&["Process","Unidentified"].includes(e.key))return ";"
    return /^[a-z]$/.test(e.key)?e.key.toUpperCase():e.key
  }
  function input(key,pointer=false) {
    const time=beat()
    duel.advance(time)
    if(duel.verse&&pointer)return
    if(!duel.verse&&/^[WASD]$/.test(key))duel.move(time,key,true)
    else duel.press(time,key)
    lastTime=-1
  }
  window.addEventListener("blur",pause)
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pause()})
  window.addEventListener("keyup",e=>{
    const key=gameKey(e)
    down.delete(e.code||key)
    if(mode==="tutorial"&&/^[WASD]$/.test(key))lesson.key(key,false)
    if(mode==="playing"&&/^[WASD]$/.test(key)) {
      e.preventDefault()
      duel.move(beat(),key,false)
      lastTime=-1
    }
  })
  window.addEventListener("keydown",e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    const key=gameKey(e)
    if(mode==="tutorial"){
      if(!/^([A-Z; ]|Enter|Escape|ArrowLeft|ArrowRight)$/.test(key))return
      if(key==="Enter"&&document.activeElement.tagName==="BUTTON")return
      e.preventDefault()
      if(e.repeat)return
      if(key==="Escape")lesson.skip()
      else lesson.key(key,true)
      return
    }
    if(key==="Escape"){
      if(e.repeat)return
      if(mode==="playing")pause()
      else if(mode==="pause")play(false)
      else if(mode!=="title")stop()
      return
    }
    if(mode==="story") {
      if(!/^( |Enter|ArrowLeft|ArrowRight)$/.test(key))return
      if(document.activeElement.tagName==="BUTTON"&&key==="Enter")return
      e.preventDefault()
      if(!e.repeat)dialogue.key(key)
      return
    }
    if(mode==="playing") {
      if(!/^([A-Z; ]|Enter)$/.test(key))return
      e.preventDefault()
      const id=e.code||key
      if(e.repeat||down.has(id))return
      down.add(id)
      if(key!=="Enter")input(key)
      return
    }
    if(e.repeat)return
    if(mode==="title"&&/^[1-7]$/.test(key))return select(Number(key))
    if(["BUTTON","INPUT"].includes(document.activeElement.tagName) && ["Enter"," "].includes(key))return
    if(["Enter"," "].includes(key)){
      e.preventDefault()
      if(mode==="help")stop()
      else if(mode==="title")storyMode||byId("start").disabled?openStory():direct()
      else if(mode==="results"&&storyMode&&duel.score>duel.rival)openStory("win")
      else play(mode!=="pause")
    } else if(mode==="title"&&["A","D","ArrowLeft","ArrowRight"].includes(key)) {
      e.preventDefault()
      changeLead()
    }
  })
  byId("stage").addEventListener("pointerdown",e=>{
    if(mode!=="playing")return
    const r=e.currentTarget.getBoundingClientRect()
    const x=(e.clientX-r.left)*1600/r.width
    const y=(e.clientY-r.top)*900/r.height
    if(!duel.verse&&x>=1100&&x<1580&&y>605&&y<795)input("JKL;"[Math.floor((x-1100)/120)],true)
  })
  function redraw(now) {
    if(mode==="playing") {
      const b=beat()
      if(b!==lastTime){
        duel.advance(b)
        stage.perform(b,duel,lead,cast)
        lastTime=b
      }
    } else if(mode==="tutorial") {
      stage.teach(now/1000,lead,lesson.advance(now))
    } else if(mode==="title"||mode==="help"||mode==="story") {
      if(lastTime<0||now-lastTime>33) {
        const view=mode==="story"&&dialogue.backdrop()
        if(view)stages.get(view).curtain(now/1000,view==="market"?2:6)
        else stage.curtain(now/1000,number)
        if(mode==="story")dialogue.frame(now)
        lastTime=now
      }
    }
    requestAnimationFrame(redraw)
  }
  select(number)
  setLanguage(language)
  show("title")
  media.then(()=>{requestAnimationFrame(redraw)}).catch(fail)
})()
