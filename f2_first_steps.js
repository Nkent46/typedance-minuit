function createFirstSteps(start) {
  const el=id=>document.getElementById(id)
  const root=el("tutorial")
  const tabs=Array.from(el("lessonTabs").children)
  const arrows=Array.from(el("lessonMove").children)
  const lanes=Array.from(el("lessonDance").children).slice(0,4)
  const note=el("lessonNote")
  const keys="JKL;"
  const marks=[{x:-88,z:-88},{x:56,z:56}]
  const held=new Set()
  const sample={step:0,position:{x:0,z:0},beat:0}
  let live=false,lang,phrase,ms,epoch,last,count,due,trial,feedback
  const tr=(ja,en)=>lang==="ja"?ja:en
  const text=(id,value)=>{
    if(el(id).textContent!==value)el(id).textContent=value
  }
  function open(language,exchange,bpm) {
    live=true
    lang=language
    phrase=exchange
    ms=60000/bpm
    choose(0)
  }
  function choose(step) {
    if(!live)return
    held.clear()
    epoch=last=performance.now()
    count=0
    feedback=null
    due=2
    Object.assign(sample,{step,position:{x:0,z:0},beat:0,goal:step===0?marks[0]:null,walking:false,action:null,spoken:null})
    trial=step===1?createDuel([{beat:2,dir:0,x:0,z:0}]):step===2?createDuel([{beat:0,word:phrase.word}]):null
    root.dataset.step=String(step+1)
    tabs.forEach((tab,i)=>tab.setAttribute("aria-current",i===step?"step":"false"))
    for(const [i,id] of ["lessonMove","lessonDance","lessonType"].entries())el(id).hidden=i!==step
    if(step===2){
      text("lessonCall","“"+phrase.call+"”")
      el("lessonWord").replaceChildren(...Array.from(phrase.word,key=>{
        const tile=document.createElement("span")
        tile.textContent=key===" "?"␣":key
        return tile
      }))
    }
    document.activeElement?.blur()
    setLanguage(lang)
    advance(epoch)
  }
  function setLanguage(language) {
    lang=language
    if(!live)return
    root.lang=lang
    const i=sample.step
    text("lessonTitle",[
      tr("星の上に移動","Move to the star"),
      tr("輪に合わせてダンス","Dance on the beat"),
      tr("空白も一緒にタイプ","Type the spaces, too")
    ][i])
    text("lessonHint",[
      tr("W・A・S・D で奥・左・手前・右へ。\n星の中心に近いほど、本番での得点が増えます。","Use W, A, S and D to move back, left, forward and right. Get closer to the center of the star for more points."),
      tr("音符が下の輪に重なったら、同じキーを押そう。\n最後は L の右隣のセミコロン（ ; ）です。","Press J, K, L or ; as the note meets its ring. The last key is the semicolon to the right of L."),
      tr("返事を左から入力。␣ はスペースキーです。\n本番では時間内に打てた文字の分だけ得点！","Type the reply from left to right. Press Space for ␣. In battle, every correct character before time runs out scores points.")
    ][i])
    text("skipTutorial",tr("スキップ","Skip tutorial")+"　Esc")
    text("lessonNext",(i===2?tr("バトル開始","Start battle"):tr("次へ","Next"))+"　↵")
    el("lessonSpace").lastElementChild.textContent=tr("空白も 1 文字","Spaces count as letters")
    feedback=null
    paint()
  }
  function paint() {
    const {step,position,goal,beat}=sample
    const complete=count===[marks.length,keys.length,phrase.word.length][step]
    const status=el("lessonStatus")
    let tip="",label=""
    if(step===0) {
      const dx=goal?goal.x-position.x:0,dz=goal?goal.z-position.z:0
      const hint=[dx<-18?"A":dx>18?"D":"",dz<-18?"W":dz>18?"S":""].filter(Boolean)
      arrows.forEach(key=>{
        key.classList.toggle("suggest",hint.includes(key.textContent))
        key.classList.toggle("pressed",held.has(key.textContent))
      })
      label="✦　"+count+" / "+marks.length
      tip=tr("光るキーを押して星へ","Hold the lit keys to reach the star")
      if(hint.length)tip+="　"+hint.join(" + ")
    }else if(step===1){
      const gap=due-beat
      label=complete?"J  K  L  ;":tr("次のキー","NEXT")+"　"+keys[count]
      note.hidden=complete
      if(!complete){
        text("lessonNote",keys[count])
        note.style.left=(12.5+count*25)+"%"
        note.style.top=(79-gap*33)+"%"
        note.classList.toggle("ready",Math.abs(gap)<=trial.hitWindow)
      }
      lanes.forEach((lane,i)=>{
        lane.classList.toggle("passed",i<count)
        lane.classList.toggle("upcoming",i===count)
      })
      tip=tr("音符と輪が重なる瞬間に押そう","Press when the circles meet")
      if(!complete&&Math.abs(gap)<=trial.hitWindow)tip=tr("今！","Now!")+"　"+keys[count]
    }else{
      label="QUARREL　"+count+" / "+phrase.word.length
      const space=phrase.word[count]===" "
      el("lessonSpace").classList.toggle("now",space)
      for(const [i,tile] of Array.from(el("lessonWord").children).entries()){
        tile.classList.toggle("typed",i<count)
        tile.classList.toggle("current",i===count)
      }
      tip=space?tr("ここで Space を押そう","Press Space here"):tr("次のキー","Next key")+"　"+(phrase.word[count]||"")
    }
    if(complete)tip=[tr("星に到着！","On the mark!"),tr("4 つの振り、成功！","All four steps!"),tr("準備完了！","Ready to dance!")][step]
    const show=feedback&&beat<feedback.until&&!complete
    text("lessonCaption",label)
    text("lessonStatus",show?feedback.message:tip)
    status.dataset.tone=complete?"done":show?feedback.tone:""
  }
  function advance(now) {
    const delta=Math.max(0,Math.min(now-last,80))/ms
    last=now
    sample.beat=(now-epoch)/ms
    if(sample.step===0&&sample.goal){
      const vx=Number(held.has("D"))-Number(held.has("A"))
      const vz=Number(held.has("S"))-Number(held.has("W"))
      sample.walking=!!(vx||vz)
      moveOnFloor(sample.position,vx,vz,delta)
      if(Math.hypot(sample.position.x-sample.goal.x,sample.position.z-sample.goal.z)<=27){
        sample.goal=marks[++count]||null
        feedback={message:tr("その調子！　次の星へ","On target! Find the next star."),until:sample.beat+.85,tone:"done"}
        if(!sample.goal)sample.walking=false
      }
    }
    if(sample.step===1&&count<4&&sample.beat>due+trial.hitWindow){
      due+=2*Math.ceil((sample.beat-due-trial.hitWindow)/2)
    }
    paint()
    return sample
  }
  function key(k,pressed) {
    if(!live)return
    const now=performance.now()
    advance(now)
    if(sample.step===0&&/^[WASD]$/.test(k)){
      if(pressed)held.add(k)
      else held.delete(k)
    }else if(!pressed)return
    else if(k==="Enter"||k==="ArrowRight")return next()
    else if(k==="ArrowLeft"&&sample.step>0)return choose(sample.step-1)
    else if(sample.step===1&&keys.includes(k)){
      sample.action={dir:keys.indexOf(k),beat:sample.beat}
      if(count===keys.length)return
      const gap=sample.beat-due
      trial.press(2+gap,k)
      const grade=trial.steps[0].grade
      if(grade==="Good"||grade==="Perfect"){
        count++
        due+=2
        feedback={message:grade+"　✦",until:sample.beat+.95,tone:"done"}
      }else{
        const message=k!==keys[count]?tr("次は ","Try ")+keys[count]:gap<-1.5?tr("次の音符でもう一度","Try the next note"):tr("もう少し待って","Wait a little longer")
        feedback={message,until:sample.beat+.6,tone:"retry"}
      }
      if(count<4)trial=createDuel([{beat:2,dir:count,x:0,z:0}])
    }else if(sample.step===2&&/^[A-Z; ]$/.test(k)&&count<phrase.word.length){
      trial.press(0,k)
      if(trial.letters>count){
        sample.spoken=now/1000
        count=trial.letters
        feedback=null
      }else{
        feedback={message:phrase.word[count]===" "?tr("空白は Space","Press Space"):tr("もう一度　","Try again　")+phrase.word[count],until:sample.beat+.85,tone:"retry"}
      }
    }
    paint()
  }
  function next() {
    if(!live)return
    if(sample.step===2)skip()
    else choose(sample.step+1)
  }
  function release() {
    held.clear()
    sample.walking=false
  }
  function close() {
    live=false
    release()
  }
  function skip() {
    if(!live)return
    close()
    start()
  }
  tabs.forEach((button,i)=>button.onclick=()=>choose(i))
  el("lessonNext").onclick=next
  el("skipTutorial").onclick=skip
  return {open,close,key,advance,release,setLanguage,skip}
}
