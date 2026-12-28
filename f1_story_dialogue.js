function drawFleetingFigure(ctx,age,reduced,leap) {
  const sheet=document.getElementById("bisDance")
  if(!sheet?.naturalWidth)return
  if(!drawFleetingFigure.parts){
    const cut=(pose,outline,shade,lights)=>{
      const piece=document.createElement("canvas")
      piece.width=420
      piece.height=800
      const ink=piece.getContext("2d",{willReadFrequently:true})
      ink.clip(new Path2D(outline))
      ink.filter="grayscale(1)"
      ink.drawImage(sheet,0,pose*800,420,800,0,0,420,800)
      ink.filter="none"
      ink.globalCompositeOperation="source-atop"
      ink.fillStyle=shade
      ink.fillRect(0,0,420,800)
      if(lights){
        ink.fillStyle="#211f25"
        ink.fillRect(0,0,420,257)
        ink.clip(new Path2D(lights))
        ink.filter="grayscale(1) contrast(1.16) brightness(1.02)"
        ink.drawImage(sheet,0,pose*800,420,800,0,0,420,800)
      }
      return piece
    }
    const trouser="M191 605Q188 435 218 435Q254 435 262 488L280 570L304 591L296 716L278 799H200V683L187 647Z"
    const arm="M38 274Q172 268 185 312Q218 345 203 392L39 401Z"
    drawFleetingFigure.parts=[
      cut(5,"M46 125H393V354Q323 374 305 378L287 379Q298 461 234 480Q157 536 119 499L144 400H175L148 282L46 278Z","#18171bdf",
        "M140 181L164 158L184 173Q173 174 165 187Q155 201 141 195Z"),
      cut(0,trouser,"#121116f8"),
      cut(0,trouser,"#211f24e1"),
      cut(5,arm,"#18171bdf","M41 280L148 281Q148 314 156 342L145 367L67 383Z")
    ]
  }
  const [body,far,near,sleeve]=drawFleetingFigure.parts
  const t=reduced ? .5 : Math.min(1,Math.max(0,age/2000))
  const travel=t*t*(3-2*t)
  const phase=travel*Math.PI*4
  const lift=Math.sin(phase)
  const speed=reduced?1:.2+.8*Math.sin(t*Math.PI)
  const spread=.38*speed*Math.cos(phase)
  const reach=.995-speed*(.09-.07*Math.abs(lift))
  ctx.save()
  const descent=leap&&!reduced?Math.max(0,1-age/720):0
  ctx.globalAlpha=reduced ? .92 : Math.min(1,age/150,Math.max(0,(2050-age)/730))
  ctx.translate(640+436*travel,560-270*descent)
  if(!reduced&&age>=2050){ctx.restore();return}
  ctx.scale(.45,.45)
  ctx.save()
  ctx.scale(148,17)
  const pool=ctx.createRadialGradient(0,0,0,0,0,1)
  pool.addColorStop(0,"#211c234d")
  pool.addColorStop(1,"#211c2300")
  ctx.fillStyle=pool
  ctx.fillRect(-1,-1,2,2)
  ctx.restore()
  ctx.translate(0,-340*reach)
  for(const side of [-1,1]){
    const x=side*spread,y=reach-.29*speed*Math.max(0,-lift*side)
    const tilt=Math.atan2(-x,y),bend=Math.acos(Math.min(1,Math.hypot(x,y)))
    const leg=side<0?far:near
    ctx.save()
    ctx.translate(side*15,0)
    ctx.rotate(tilt-bend)
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(-73,-48)
    ctx.lineTo(73,-48)
    ctx.lineTo(59,153)
    ctx.arc(0,153,59,0,Math.PI)
    ctx.clip()
    ctx.drawImage(leg,181,413,130,260,-69,-40,156,260)
    ctx.restore()
    ctx.translate(0,170)
    ctx.rotate(2*bend)
    ctx.beginPath()
    ctx.arc(0,0,50,Math.PI,2*Math.PI)
    ctx.lineTo(70,180)
    ctx.lineTo(-70,180)
    ctx.clip()
    ctx.drawImage(leg,181,570,130,230,-61,-53,130,230)
    ctx.restore()
  }
  ctx.rotate(.11+speed*(.28+.035*Math.sin(phase*2)))
  ctx.drawImage(body,-224,-432)
  ctx.translate(-50,-119)
  ctx.rotate(-.25*speed*Math.cos(phase))
  ctx.drawImage(sleeve,-174,-313)
  ctx.restore()
}

function createStoryDialogue({portraits,voices,names,save,load,archive,english,battle,exit,allClear,progression}) {
  const el=id=>document.getElementById(id)
  const ctx=el("portraits").getContext("2d")
  const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches
  const pad=n=>String(n).padStart(2,"0")
  const local=(ja,en)=>lang==="ja"?ja:en
  const script=()=>local(archive,english)
  const scene=()=>script().stages[number-1]
  const name=c=>local(["ルシアン","コレット"][c],names[c])
  const speaker=()=>local(archive.stages[number-1].rival,archive.stages[number-1].rivalEn)||name(lead^1)
  let item,englishContext,lead=0,slot="",live=false
  let lang="ja",number=1,part="intro",page=0
  let entrance=0,active=null
  const actors=["ルシアン","コレット","ノエル","マルゴ","ブノワ","セレスト","イネス","ビス"]
  const portraitLayout=[
    {width:430,top:147},
    {width:382,top:141},
    {width:519,top:149},
    {width:519,top:149},
    {width:519,top:146},
    {width:452,top:141},
    {width:394,top:168},
    {width:436,top:143}
  ]
  const endingShots=["street","morning","notice","waiting","arrival","exam","result","retry","encore","noel","curtain","offer","invitation","applause"]
  function shot() {
    if(part==="ending")return endingShots[page]
    if(number===7&&part==="win") {
      if(page>=10)return "gate"
      if(page===9)return "departure"
    }
    return ""
  }
  const landscape=()=>["departure","gate","street","morning","notice"].includes(shot())
  function backdrop() {
    if(part==="ending")return "market"
    if(shot()==="departure")return "fracture"
  }
  const cellist=()=>number===6&&(part==="intro"&&page>=2||part==="win"&&page<4)
  const guestIndex=()=>{
    if(part==="ending")return shot()==="noel"?2:shot()==="applause"?7:-1
    if(landscape())return -1
    return cellist()?6:actors.indexOf(archive.stages[number-1].rival)
  }
  const sighting=()=>number===1&&(part==="intro"&&page===0||part==="win"&&page===1)||
    number===2&&part==="win"&&page===3||
    number===4&&part==="win"&&page===2||
    number===5&&part==="win"&&page===0
  const scriptLine=()=>part==="ending"?archive.ending[page]:part==="highlight"?item.context[lead]:archive.stages[number-1][part][lead][page]
  function attribution() {
    const text=scriptLine()
    const actor=actors.slice(0,2).findIndex(a=>text.startsWith(a+"「")||text.startsWith(a+"（"))
    if(actor>=0)return name(actor)+(text.startsWith(actors[actor]+"（")?local("・心の声"," · Thoughts"):"")
    if(text.startsWith("イネス「"))return local("イネス","Inés")
    const guest=archive.stages.find(s=>s.rival&&text.startsWith(s.rival+"「"))
    if(guest)return local(guest.rival,guest.rivalEn)
    return part==="ending"&&page>=4?"Lucien ＆ Colette":local("情景","Scene")
  }
  function frame(now) {
    if(!live)return
    if(!portraits.every(img=>img.complete&&img.naturalWidth))return
    const exchange=part==="highlight"
    const guest=guestIndex()
    const rival=archive.stages[number-1].rival?guest:lead^1
    const age=Math.max(0,now-entrance)
    const original=scriptLine()
    const said=actors.findIndex(a=>original.startsWith(a+"「"))
    const thought=actors.findIndex(a=>original.startsWith(a+"（"))
    const present=[lead,lead^1]
    const trio=guest===6
    const group=guest>=2&&!trio
    const aside=exchange&&said===(lead^1)&&said!==rival?1200:0
    const replyAt=aside+1420
    const readingReply=exchange&&age>=replyAt
    const turn=!exchange?said:readingReply?lead:age<aside?said:rival
    const lineTime=!exchange?Math.min(5100,580+original.length*66):readingReply?replyAt+680+item.word.length*72:aside+1260
    const talking=!reduced&&turn>=0&&age>100&&age<lineTime
    const compose=actor=>{
      const leadHere=actor===lead
      const friend=group&&actor===(lead^1)
      const right=actor===6?lead===0:group?actor===guest:!leadHere
      let pose=0
      const bow=part==="win"&&(number===6&&page===0&&actor<2||number===7&&page===2&&actor===7)
      const margotLetter=actor===3&&number===3&&part==="intro"&&(page===1||page===3)
      const downcast=thought===actor||actor===4&&original.includes("一礼し")||actor===1&&original.includes("声が震えた")||margotLetter||actor===1&&(/目を伏せた|咳払い|眠たい目を細め|眠たげな目を細め|一言も口をきかなかった|知らぬふり/.test(original)||original.includes("こほん")&&age<600)
      const gentle=part==="ending"&&page>7||actor===7&&part==="win"&&page>2||[3,4,6].includes(actor)&&part==="win"||actor===2&&/苦笑|まいったな/.test(original)||actor===0&&/嫌いじゃないぜ|へいへい|へへっ/.test(original)||actor===1&&original.includes("ふふ")||original.includes("小さく吹き出した")
      if(downcast||bow&&age>(actor===1?160:650)&&age<(actor===1?920:1470))pose=2
      else if(gentle&&(!talking||turn!==actor))pose=3
      else if(!reduced&&age>1200&&(now+actor*1270)%4630<135&&turn!==actor)pose=2
      const liveMouth=talking&&actor===turn&&!downcast
      const {width,top}=portraitLayout[actor]
      const w=friend?Math.round(width*.87):width
      const center=actor===6?(right?1031:569):group?(friend?153:right?1353:411):right?1370:230
      const y=friend?top+39:top
      return {actor,pose,liveMouth,w,center,y,right,friend}
    }
    const returned=number===6&&part==="win"&&page>=4
    const cast=landscape()?[]:shot()==="waiting"?[1]:returned?(page===6?[1]:[]):trio?[guest,...present]:group?[lead^1,lead,guest]:present
    if(number===1&&part==="intro"&&page<2)cast.splice(1)
    const layout=cast.map(compose)
    const shadow=sighting()
    const progress=shadow&&!reduced?Math.min(52,Math.floor(age/40)):0
    const arrival=shot()==="arrival"&&!reduced?Math.min(1,age/600):1
    const signature=[turn,thought,shadow,progress,arrival,...layout.map(c=>c.actor+"-"+c.pose+"-"+c.liveMouth)].join("/")
    if(signature===active)return
    active=signature
    ctx.clearRect(0,0,1600,900)
    if(shadow)drawFleetingFigure(ctx,age,reduced,number===5||part==="intro")
    el("storyScene").dataset.speaker=actors[turn]||""
    for(const voice of voices)voice.hidden=true
    for(const {actor,pose,liveMouth,w,center,y,right,friend} of layout){
      const listening=turn>=0&&turn!==actor
      ctx.save()
      if(actor===0)ctx.globalAlpha=arrival
      ctx.translate(center,y)
      if(right)ctx.scale(-1,1)
      if(listening&&actor!==6)ctx.filter="brightness(0.91)"
      ctx.drawImage(portraits[actor],0,pose*760,480,760,-w/2,0,w,w*760/480)
      if(actor===0&&(number===7||part==="ending"))drawEmptySocket(ctx,"talk",pose,w)
      ctx.restore()
      if(liveMouth){
        const voice=voices[actor]
        voice.style.left=(center-w/2)/16+"%"
        voice.style.top=y/9+"%"
        voice.style.width=w/16+"%"
        voice.style.transform=right?"scaleX(-1)":""
        voice.style.clipPath=actor===0?"ellipse(18% 12% at 61% 29%)":actor===1?"ellipse(20% 12% at 64% 34%)":actor===7?"ellipse(11% 5% at 65% 35%)":actor>=5?"ellipse(14% 7% at 63% 34%)":actor===4?"ellipse(16% 9% at 57% 24%)":actor===3?"ellipse(18% 11% at 62% 24%)":"ellipse(20% 12% at 60% 24%)"
        voice.hidden=false
      }
      if(friend&&part!=="ending"){
        ctx.save()
        ctx.fillStyle="#201f22ed"
        ctx.fillRect(22,451,196,39)
        ctx.font='500 17px "Yu Gothic UI", "Segoe UI", sans-serif'
        ctx.textAlign="center"
        ctx.fillStyle="#fffdf8"
        ctx.fillText(local("同行　","Partner  ·  ")+name(actor),120,477)
        ctx.restore()
      }
    }
  }
  function render() {
    el("storyScene").dataset.guest=String(guestIndex()>=2)
    el("rivalName").textContent=speaker()
    el("leadName").textContent=name(lead)
    el("replyLabel").textContent=local("返答","REPLY")
    el("storyReply").textContent=item.word
    el("callSubtitle").textContent=local(item.callJa.replace("僕／私",lead===0?"私":"僕"),"")
    el("storyContext").textContent=local(item.context[lead],englishContext[lead])
    el("replySubtitle").textContent=local("「"+item.replyJa[lead]+"」","")
    el("replySubtitle").hidden=lang!=="ja"
    el("storyCall").textContent=item.call
    el("prevLine").textContent=local("‹　前へ","‹　Previous")
    el("reread").textContent=local("章の最初から","Restart chapter")
    el("nextLine").textContent=number===1?local("チュートリアルへ　↵","Tutorial　↵"):local("本番へ　↵","Start battle　↵")
  }
  function showHomeward(visible) {
    el("storyScene").dataset.homeward=String(visible)
    el("homeward").hidden=!visible
  }
  function enter(kind) {
    part=kind
    el("storyScene").dataset.pastMidnight="false"
    chapterLabel()
    el("prose").hidden=part==="highlight"
    for(const id of ["script","exchange"])el(id).hidden=part!=="highlight"
    entrance=performance.now()
    active=null
    document.activeElement?.blur()
  }
  function highlight() {
    enter("highlight")
    showHomeward(false)
    el("storyScene").dataset.shot=""
    save(slot,"highlight")
    render()
    frame(entrance)
  }
  function pages() {
    return part==="ending"?script().ending:scene()[part][lead]
  }
  function prose() {
    const text=pages()
    const last=page+1===text.length
    const label={intro:local("開幕","Prologue"),win:local("勝利","After the duel"),loss:local("再挑戦","Another chance"),ending:local("真エピローグ","Epilogue")}
    const view=shot()
    showHomeward(view==="gate")
    el("storyScene").dataset.shot=view
    el("place").textContent=view==="gate"?local("屋敷の門前","Manor gates"):view==="departure"?local("温室","Glasshouse"):part==="ending"?script().stages[1].location:scene().location
    el("episode").textContent=part==="ending"?local("アンコールは、今夜","An Encore Tonight"):scene().title
    el("storyScene").dataset.pastMidnight=String(number===7&&part==="win"&&page>=2)
    const reveal=number===3&&part==="intro"&&page===3
    const starHand=number===5&&part==="intro"&&(page===4||page===5)
    el("storyScene").dataset.guest=String(guestIndex()>=2)
    el("sceneTitle").hidden=reveal||starHand||sighting()
    el("starHand").toggleAttribute("hidden",!starHand)
    el("letter").hidden=!reveal
    if(reveal){
      el("letterOffice").textContent=local("パリの時計工房","Paris Clockworks")
      el("letterRecipient").textContent=local("親方殿","To the Master Clockmaker")
      el("letterSender").textContent=local("差出人　ルシアン","From Lucien")
    }
    el("pageKind").textContent=attribution()+"　 /　"+label[part]
    el("pageNumber").textContent=pad(page+1)+"　/　"+pad(text.length)
    el("pageText").textContent=text[page]
    el("pageText").classList.toggle("long",text[page].length>local(85,165))
    el("previousPage").disabled=page===0
    el("previousPage").textContent=local("‹　前へ","‹　Back")
    el("skipPrologue").hidden=part==="win"||part==="ending"||part==="intro"&&last
    el("skipPrologue").textContent=part==="loss"?local("決め台詞へ　›","Revisit exchange　›"):local("開幕をスキップ　›","Skip prologue　›")
    el("readNext").textContent=(!last||part==="intro"?local("次へ","Next"):part==="loss"?local("再戦","Retry"):part==="ending"?local("タイトルへ","Title"):allClear()?local("エピローグ","Epilogue"):number===7?local("タイトルへ","Title"):local("次の章へ","Next stage"))+"　↵"
    active=-1
  }
  function read(kind,index=0) {
    enter(kind)
    page=index
    if(kind==="intro")save(slot,"intro-"+page)
    prose()
    frame(entrance)
  }
  function chapterLabel() {
    if(part==="ending"){
      el("chapter").textContent="FIN"
      el("storySong").textContent="TypeDance -Minuit-!!"
      return
    }
    el("chapter").textContent="STAGE "+pad(number)+" / 07"
    el("storySong").textContent=archive.stages[number-1].song
  }
  function setLanguage(language) {
    lang=language
    if(!live)return
    el("leaveStory").textContent=local("‹　タイトル","‹　Title")
    chapterLabel()
    active=null
    if(part==="highlight")render()
    else prose()
  }
  function open(options) {
    live=true
    lead=options.lead
    number=options.number
    const title=el("sceneTitle")
    if(number>=6)el("pageNumber").before(title)
    else el("prose").prepend(title)
    const replies=options.chart.filter(cue=>cue.word)
    const index=replies.findIndex(cue=>cue.word===archive.stages[number-1].previewWord)
    item=replies[index]
    englishContext=english.stages[number-1].context[index]
    slot="minuit-rehearsal-"+number+"-"+lead
    const saved=load(slot)
    const legacy=/^\d+$/.test(saved)&&Number(saved)<replies.length
    const intro=Number(/^intro-(\d+)$/.exec(saved)?.[1])
    if(options.part==="highlight")highlight()
    else if(options.part!=="resume")read(options.part)
    else if(saved==="highlight"||legacy)highlight()
    else read("intro",Number.isInteger(intro)&&intro>=0&&intro<scene().intro[lead].length?intro:0)
    setLanguage(lang)
  }
  function close() {
    for(const voice of voices)voice.hidden=true
    live=false
  }
  function advance() {
    if(!live)return
    if(part==="highlight")return start()
    if(page+1<pages().length)return read(part,page+1)
    if(part==="intro")return highlight()
    if(part==="loss")return start()
    if(part==="ending")return exit()
    if(allClear())return read("ending")
    return progression()
  }
  function start() {
    save(slot,"intro-0")
    battle(number===1&&part==="highlight")
  }
  function previous() {
    if(part==="highlight")read("intro",scene().intro[lead].length-1)
    else if(page>0)read(part,page-1)
  }
  function key(k) {
    if(!live)return
    if(k==="Enter"||k==="ArrowRight"||k===" ")advance()
    else if(k==="ArrowLeft")previous()
  }
  el("previousPage").onclick=previous
  el("readNext").onclick=advance
  el("skipPrologue").onclick=highlight
  el("reread").onclick=()=>read("intro")
  el("prevLine").onclick=previous
  el("nextLine").onclick=advance
  el("leaveStory").onclick=exit
  return {open,close,frame,key,setLanguage,backdrop}
}
