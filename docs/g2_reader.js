const one=selector=>document.querySelector(selector)
const all=selector=>Array.from(document.querySelectorAll(selector))
const languages=all("[data-locale]")
const phrases=all("[data-en]").map(node=>[node,...node.childNodes])
const attributes=all("[data-alt],[data-label]").map(node=>{
  const name=node.hasAttribute("data-label")?"aria-label":"alt"
  return [node,name,node.getAttribute(name),node.dataset.alt||node.dataset.label]
})
let english=false
let chapter=1
const stageInfo=[
  ["白い袖の人影","A Figure in White","温室舞踏室で、コレットとルシアンが鉢合わせ。床の星を追ううちに、なぜか足まで同じ拍を刻みだす。","Lucien and Colette collide at the ballroom door. While chasing a figure across the stars on the floor, the two fall into step."],
  ["半歩ぶんの舞踏室","Half a Step of Ballroom","レ・アール夜花市場。白薔薇が売れなくて困っている花屋のノエルが、ふたりにお客を呼ぶダンスを持ちかける。","Noël has a basket full of unsold roses. A dance at the night flower market might draw a crowd."],
  ["針が跳ぶ、その先","One Groove Further","硝子屋根のパサージュ。司書のマルゴが、返した本に挟まっていた手紙を取り出す。針の跳ねるレコードに合わせて踏み出そう。","In the glass-roofed arcade, Margot the librarian has a letter from a returned book. Step in time to a skipping record."],
  ["灯守の帰り道","The Lamplighter’s Way Home","霧のセーヌ石橋。灯守のブノワが点火棒で石畳を打つ。青い炎を目印に、ここからは半拍の連打にも挑戦。","On the foggy Seine bridge, Benoît taps his lighting pole on the cobbles. Follow the blue flame as half-beat steps join the dance."],
  ["零時のアリバイ","An Alibi for Midnight","鉄塔の天文回廊で、天文学者セレストが行く手を阻む。星図に浮かんだ足跡を一歩ずつたどろう。","Céleste blocks the way through the observatory. Follow the footprints as they appear on the star chart."],
  ["お辞儀の返事","A Bow in Return","ふたりが言い争う温室に、チェロを抱えたイネスがやってくる。弓が動き出すと、最初の相手との再戦が始まる。","Back in the glasshouse, Inés steps between the arguing pair. As her bow touches the strings, you face your first rival again."],
  ["拍手をするひと","The One Who Claps","天体時計の文字盤が最後の舞台。全336打、58の目標地点。最後の23秒は16地点を巡りながら73打のダンスを踊りきろう。","The astronomical clock becomes your final stage. There are 336 taps and 58 targets. The final 23 seconds take you through 73 taps across 16 positions."]
]
function showTrack(number){
  chapter=number
  const choices=all("[data-track]")
  choices.forEach((b,i)=>b.setAttribute("aria-pressed",String(i+1===number)))
  const b=choices[number-1],info=stageInfo[number-1],name=info[Number(english)]
  const img=one("#stageCard img")
  img.src="images/stage"+number+".webp"
  img.alt=(english?"Stage ":"第")+number+(english?" · ":"章　")+name
  one("#stageCard button").setAttribute("aria-label",(english?"Enlarge ":"拡大　")+img.alt)
  one("#trackTitle").textContent=name
  one("#trackStory").textContent=info[2+Number(english)]
  one("#trackInfo").textContent=b.querySelector("span").textContent+"   ·   "+b.querySelector("small").textContent
}
const trackDetails=document.createElement("div")
trackDetails.id="trackInfo"
one("#trackTitle").before(trackDetails)
all("[data-track]").forEach((b,i)=>{
  b.setAttribute("aria-label",b.querySelector("span").textContent)
  b.onclick=()=>showTrack(i+1)
})
const viewer=one("#viewer"),large=one(".viewframe img"),scale=one("#scaleView")
function setScale(native){
  viewer.classList.toggle("native",native)
  scale.setAttribute("aria-pressed",String(native))
  const pane=large.parentElement
  const focus=large.src.includes("tutorial-")?.75:large.src.includes("dance.webp")?.83:.5
  pane.scrollTo(pane.scrollWidth*focus-pane.clientWidth/2,(pane.scrollHeight-pane.clientHeight)/2)
}
scale.onclick=()=>setScale(!viewer.classList.contains("native"))
for(const button of all(".shot")){
  button.onclick=()=>{
    const picture=button.querySelector("img")
    large.src=picture.src
    large.alt=picture.alt
    viewer.setAttribute("aria-label",picture.alt)
    viewer.showModal()
    setScale(false)
  }
}
viewer.onclick=event=>{if(event.target===viewer)viewer.close()}
const phrase="AT MY FEET",input=one("#typing")
const letters=Array.from(phrase,c=>{
  const span=document.createElement("span")
  span.textContent=c===" "?"␣":c
  one(".letters").append(span)
  return span
})
function paintTyping(wrong=false){
  const count=input.value.length
  letters.forEach((letter,i)=>letter.className=i===count?"lit":i<count?"done":"")
  const text=english?["Complete","Try again","Press Space"]:["成功！","もう一度","空白は Space"]
  const tip=count===10?text[0]:phrase[count]===" "?text[2]:wrong?text[1]:""
  one("#typed").textContent=count+" / 10　·　"+count*20+" pt"+(tip?"　"+tip:"")
}
input.addEventListener("input",()=>{
  const value=input.value.toUpperCase()
  let index=0
  while(index<value.length&&value[index]===phrase[index])index++
  input.value=value.slice(0,index)
  paintTyping(index<value.length)
})
one("#reset").onclick=()=>{input.value="";paintTyping();input.focus()}
const held=new Set(),keyboard=Object.fromEntries(all("[data-key]").map(b=>[b.dataset.key,b]))
const dancer=one("#dancer"),sprite=one("#dancer img"),gesture=one("#gesture")
let x=54,z=86,frame=0,walk=0,tick=0,timer=0,pose=0
const clip=(val,min,max)=>Math.min(max,Math.max(min,val))
function renderDancer(){
  dancer.style.left=x+"%"
  dancer.style.top=z+"%"
  dancer.style.setProperty("--scale",1+(z-86)*.009)
  sprite.style.transform="translateY("+(-100*(pose||walk)/12)+"%)"
}
function move(now){
  const dx=Number(held.has("D"))-Number(held.has("A"))
  const dz=Number(held.has("S"))-Number(held.has("W"))
  const speed=Math.min(43,now-tick)/Math.max(1,Math.hypot(dx,dz))
  x=clip(x+dx*speed*.038,15,85)
  z=clip(z+dz*speed*.022,67,95)
  walk=(dx||dz)?[7,8,7,9][Math.floor(now/175)%4]:0
  renderDancer()
  tick=now
  frame=held.size?requestAnimationFrame(move):0
}
function startKey(key){
  const button=keyboard[key]
  if(!button)return
  button.classList.add("hit")
  gesture.textContent=key
  if("WASD".includes(key)){
    held.add(key)
    if(!frame){
      tick=performance.now()-42
      move(performance.now())
    }
  }else{
    clearTimeout(timer)
    for(const b of all(".poses button"))if(b!==button)b.classList.remove("hit")
    pose=[1,4,3,2]["JKL;".indexOf(key)]
    renderDancer()
    timer=setTimeout(()=>{button.classList.remove("hit");gesture.textContent="✦";pose=0;renderDancer()},660)
  }
}
function stopKey(key){
  if(!held.delete(key))return
  keyboard[key].classList.remove("hit")
  if(!held.size&&!pose)gesture.textContent="✦"
}
function release(){for(const key of [...held])stopKey(key)}
for(const [key,button] of Object.entries(keyboard)){
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);startKey(key)}
  button.onlostpointercapture=()=>stopKey(key)
  button.onclick=e=>{if(!e.detail){startKey(key);setTimeout(()=>stopKey(key),175)}}
}
const eventKey=e=>e.key===";"?";":e.code.startsWith("Key")?e.code.slice(3):""
window.addEventListener("keydown",e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||viewer.open||e.target===input)return
  const box=dancer.parentElement.getBoundingClientRect()
  if(box.bottom<65||box.top>innerHeight)return
  startKey(eventKey(e))
})
window.addEventListener("keyup",e=>stopKey(eventKey(e)))
window.addEventListener("blur",release)
for(const player of all("[data-player]")){
  player.onclick=()=>{
    sprite.src="images/"+player.dataset.player+"Dance.webp"
    all("[data-player]").forEach(b=>b.setAttribute("aria-pressed",String(b===player)))
  }
}
function setGuideLanguage(lang){
  english=lang==="en"
  document.documentElement.lang=lang
  document.title=english?"TypeDance Minuit | Dance and typing game":"TypeDance Minuit ｜ ダンスと口論のリズムゲーム"
  for(const [node,...original] of phrases){
    if(english)node.textContent=node.dataset.en
    else node.replaceChildren(...original)
  }
  for(const [node,key,ja,en] of attributes)node.setAttribute(key,english?en:ja)
  for(const option of languages)option.setAttribute("aria-pressed",String(option.dataset.locale===lang))
  one("#tutorial").src="images/tutorial-"+lang+".png"
  one("#storyShot").src=english?"images/story-en.webp":"images/story.webp"
  showTrack(chapter)
  paintTyping()
}
for(const option of languages)option.onclick=()=>setGuideLanguage(option.dataset.locale)
setGuideLanguage(new URLSearchParams(location.search).get("lang")==="en"?"en":"ja")
