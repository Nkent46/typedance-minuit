const assert=require("node:assert/strict")
const {existsSync}=require("node:fs")
const {resolve,join}=require("node:path")
const {pathToFileURL}=require("node:url")
const {chromium}=require("playwright")
const target=resolve(process.argv[2]||join(__dirname,"..","index.html"))
const chrome="C:/Program Files/Google/Chrome/Application/chrome.exe"
const edge="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const executablePath=process.env.MINUIT_BROWSER||(existsSync(chrome)?chrome:edge)
async function run(){
  const browser=await chromium.launch({executablePath,headless:true,args:["--disable-background-networking","--mute-audio"]})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
    const errors=[]
    page.on("pageerror",e=>errors.push(e.message))
    await page.goto(pathToFileURL(target).href)
    await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth))
    const stats=await page.evaluate(()=>{
      const el=id=>document.getElementById(id)
      const keys=["luc","maid","noel","margot","benoit","celeste","ines","bis"]
      const highlights=["AT MY FEET","SO BRIGHT","NEW STAGE","MY TURN","WE STAY","YOUR TURN","WE GO ON"]
      const japanese=["ルシアン","コレット","ノエル","マルゴ","ブノワ","セレスト","イネス","ビス"]
      const localized=["Lucien","Colette","Noël","Margot","Benoît","Céleste","Inés","Bis"]
      const voices=keys.map(key=>el(key+"Voice"))
      const portraits=keys.map(key=>el(key+"Talk"))
      const check=(c,why)=>{if(!c)throw Error(why)}
      const active=()=>voices.map((v,i)=>v.hidden?"":String(i)).join("")
      const art=el("storyScene").querySelector("img#homeward")
      check(art?.complete&&art.naturalWidth>0&&art.naturalHeight>0,"Missing homeward illustration")
      const checkHomeward=(expected,label)=>{
        check((el("storyScene").dataset.homeward==="true")===expected,"Homeward scene flag "+label)
        const style=getComputedStyle(art)
        const shown=!art.hidden&&style.display!=="none"&&style.visibility!=="hidden"
        check(shown===expected,"Homeward illustration "+label)
        if(expected){
          check(el("letter").hidden&&el("starHand").hasAttribute("hidden"),"Overlay on homeward illustration "+label)
          check(["portraits","voices"].every(id=>getComputedStyle(el(id)).display==="none"),"Homeward cast layers "+label)
          check(!active()&&!Object.keys(cells).length&&!silhouette,"Cast on homeward illustration "+label)
        }
      }
      voices.forEach(img=>{
        const prefix="data:image/webp;base64,"
        const webp=img.src.startsWith(prefix)&&atob(img.src.slice(prefix.length,prefix.length+128)).includes("ANIM")
        const gif=/\.gif$/.test(img.src)||img.src.startsWith("data:image/gif;base64,R0lGOD")
        check(img.naturalWidth===480&&img.naturalHeight===760&&(gif||webp),"Missing animated portrait "+img.id)
      })
      const archive=makeMidnightStory(),last=lastStoryEnglish()
      const english={stages:[...firstStoryEnglish(),...middleStoryEnglish(),...last.stages],ending:last.ending}
      const noop=()=>{}
      const names=localized.slice(0,2)
      let battles=0
      const dialogue=createStoryDialogue({portraits,voices,names,save:noop,load:()=>null,archive,english,battle:()=>battles++,exit:noop,allClear:()=>false,progression:noop})
      const ctx=el("portraits").getContext("2d")
      let cells={},centers={},frames={},silhouette=false,glimpses=0
      const faceLayout=new Map()
      const draw=ctx.drawImage.bind(ctx),clear=ctx.clearRect.bind(ctx)
      ctx.clearRect=(...a)=>{cells={};centers={};frames={};silhouette=false;return clear(...a)}
      ctx.drawImage=(img,...args)=>{
        if(img instanceof HTMLCanvasElement&&img.width===420&&img.height===800)silhouette=true
        if(args[2]===480){
          cells[img.id]=args[1]/760
          centers[img.id]=ctx.getTransform().e
          frames[img.id]={top:ctx.getTransform().f,width:args[6]}
        }
        return draw(img,...args)
      }
      let pages=0,spoken=0,quiet=0,exchanges=0,endingPages=0
      for(const number of [1,2,3,4,5,6,7]){
        const chapter=archive.stages[number-1]
        const guest=[2,3,4,5,7].includes(number)?number:-1
        const checkCast=(cast,lead)=>{
          check(Object.keys(cells).length===cast.length&&cast.every(id=>keys[id]+"Talk" in cells),"Cast "+number+" "+Object.keys(cells))
          const visitor=cast.find(id=>id>=2&&id!==6)
          const midway=el("portraits").width/2
          const eyes=[]
          for(const id of cast){
            const face=frames[keys[id]+"Talk"]
            const partner=visitor!==undefined&&id===(lead^1)
            const slot=id+(partner?"-partner":"-speaker")
            const {width,top}=face
            const size=width+"x"+top
            if(!faceLayout.has(slot))faceLayout.set(slot,size)
            check(faceLayout.get(slot)===size,"Portrait size and eye line changed "+slot)
            const eye=top+width*[206,244,161,163,155,204,189,206][id]/480
            eyes.push(eye)
            const voice=voices[id]
            if(!voice.hidden){
              check(Math.abs(parseFloat(voice.style.width)*16-width)<.01,"Voice scale "+slot)
              check(Math.abs(parseFloat(voice.style.top)*9-top)<.01,"Voice position "+slot)
            }
          }
          if(eyes.length>1)check(Math.max(...eyes)-Math.min(...eyes)<36,"Eye level spread "+eyes)
          if(visitor!==undefined){
            check(centers.lucTalk<midway&&centers.maidTalk<midway&&centers[keys[visitor]+"Talk"]>midway,"Staging "+number)
          }
          if((number===6||number===7)&&visitor===undefined&&cast.length>=2){
            const left=centers[keys[lead]+"Talk"],right=centers[keys[lead^1]+"Talk"]
            check(left<midway&&right>midway,"Leads on opposite sides "+number+" "+lead)
            if(cast.includes(6)){
              const middle=centers.inesTalk
              check(left<middle&&middle<right&&Math.abs(middle-midway)<Math.min(midway-left,right-midway)/2,"Cellist between the two leads "+middle)
            }
          }
        }
        const mainCast=guest<0?[0,1]:[0,1,guest]
        for(const lead of [0,1]){
          const opts={lead,number,chart:makeMinuitScore(number)}
          for(const part of number===7?["intro","win","loss","ending"]:["intro","win","loss"]){
            dialogue.open({...opts,part})
            const sequence=part==="ending"?archive.ending:chapter[part][lead]
            if(number===6)check(sequence.length===(part==="loss"?1:7),"Rematch length "+part)
            if(number===7)check(sequence.length==={intro:6,win:13,loss:1,ending:14}[part],"Final chapter length "+part)
            for(const [page,line] of sequence.entries()){
              if(page)dialogue.key("Enter")
              const at=performance.now()
              const who=japanese.findIndex(name=>line.startsWith(name+"「"))
              const farewell=number===7&&part==="win"&&page>=6
              const homeward=farewell&&page>=10
              const want=who<0||homeward?"":String(who)
              let cast=number===1&&part==="intro"&&page<2?[lead]:mainCast
              if(number===3&&part==="intro"){
                if(page===1||page===3)check(who===-1,"Margot silent during narration "+line)
                if(page===2)check(who===3,"Margot speaks "+line)
              }
              if(number===6){
                const cellist=part==="intro"&&page>=2||part==="win"&&page<4
                const celloLine=part==="intro"&&(page===3||page===6)||part==="win"&&page===1
                check((who===6)===celloLine,"Inés speaking turn "+line)
                if(cellist)cast=[0,1,6]
                if(part==="win"&&page>=4){
                  cast=page===6?[1]:[]
                  check(who===(page===6?1:-1),"Clock and final response "+line)
                }
                if(part==="loss")check(who===0||who===1,"Rematch loss "+line)
              }
              if(number===7){
                const speaks=part==="loss"||part==="intro"&&[1,3,4].includes(page)||part==="win"&&[1,5].includes(page)
                check((who===7)===speaks,"Bis speaking turn "+line)
                if(farewell){
                  cast=page>=9?[]:[0,1,7]
                  check(who===[-1,0,1,-1,lead^1,lead,-1][page-6],"Farewell speaker "+line)
                }
                if(part==="ending"){
                  cast=page<3?[]:page===3?[1]:page===9?[0,1,2]:page===13?[0,1,7]:[0,1]
                  check(who===[-1,-1,-1,-1,-1,1,0,0,1,2,-1,0,1,-1][page],"Epilogue speaker "+line)
                }
              }
              for(const lang of ["ja","en"]){
                dialogue.setLanguage(lang)
                dialogue.frame(at+700)
                check(active()===want,"Speaker "+line+" got "+active())
                if(who>=0)check(el("pageKind").innerText.startsWith((lang==="en"?localized:japanese)[who]),"Label "+line)
                checkCast(cast,lead)
                checkHomeward(homeward,line)
                const background=part==="ending"?"market":farewell&&page===9?"fracture":undefined
                check(dialogue.backdrop()===background,"Backdrop "+lang+" "+line)
                if(part==="ending"&&page===0)check(el("storyScene").dataset.shot==="street","Empty street before the first narration")
                if(farewell&&page===9)check(el("place").textContent===(lang==="ja"?"温室":"Glasshouse"),"Leaving the glasshouse "+lang)
                if(homeward)check(el("place").textContent===(lang==="ja"?"屋敷の門前":"Manor gates"),"Homeward location "+lang)
                if(number===6)check(!el("booking")&&!el("bookingSignatures"),"Removed booking controls")
                const text=lang==="ja"?line:part==="ending"?english.ending[page]:english.stages[number-1][part][lead][page]
                check(el("pageText").textContent===text,"Dialogue text "+lang+" "+line)
                if(who>=0)check(text.startsWith((lang==="ja"?japanese:localized)[who]),"Dialogue speaker "+text)
                if(part==="ending"){
                  check(el("place").textContent===(lang==="ja"?"東・レ・アール夜花市場":"East · Les Halles Night Flower Market"),"Epilogue location "+lang)
                  check(el("episode").textContent===(lang==="ja"?"アンコールは、今夜":"An Encore Tonight"),"Epilogue title "+lang)
                }
                const glimpse=["1-intro-0","1-win-1","2-win-3","4-win-2","5-win-0"].includes(number+"-"+part+"-"+page)
                check(glimpse===silhouette,"Unexpected figure visibility "+number+" "+line)
                if(glimpse){
                  check(el("sceneTitle").hidden,"Figure obstructed by title")
                  glimpses++
                }
                const envelope=number===3&&part==="intro"&&page===3
                check(el("letter").hidden!==envelope,"Envelope visibility "+line)
                if(envelope)check(el("sceneTitle").hidden,"Envelope reveal "+line)
                const starHand=number===5&&part==="intro"&&(page===4||page===5)
                check(el("starHand").hasAttribute("hidden")!==starHand,"Star hand visibility "+line)
                if(starHand)check(el("sceneTitle").hidden&&el("letter").hidden,"Star hand reveal "+line)
                if(number===5)check(cells.celesteTalk===0,"Céleste remains stern "+line)
                if(number===3&&part==="intro"&&(page===1||page===3))check(cells.margotTalk===2,"Margot lowers eyes "+line)
                if(number===3&&part==="win"&&who!==guest)check(cells.margotTalk===3,"Margot smiles "+line)
                if(number===7&&part==="win"&&page===2)check(cells.bisTalk===2,"Bis bows "+line)
                if(farewell&&page<9)check(cells.lucTalk!==2&&cells.maidTalk!==2,"Awake at farewell "+line)
                if(line.includes("目を伏せた")||line.startsWith("コレット（"))check(cells.maidTalk===2,"Downcast "+line)
                if(line.startsWith("ルシアン（"))check(cells.lucTalk===2,"Thought "+line)
              }
              dialogue.frame(at+5500)
              check(active()==="","Open mouth after line "+line)
              if(!matchMedia("(prefers-reduced-motion:reduce)").matches)check(!silhouette,"Figure still visible after escaping "+line)
              if(homeward&&page===10){
                dialogue.key("ArrowLeft")
                dialogue.frame(performance.now()+700)
                checkHomeward(false,"Previous page")
                check(dialogue.backdrop()==="fracture","Glasshouse restored on Back")
                checkCast([],lead)
                check(el("place").textContent==="Glasshouse"&&active()==="","Empty glasshouse before the gate")
                dialogue.key("ArrowRight")
                dialogue.frame(performance.now()+700)
                checkHomeward(true,"Returning to the gates")
                check(dialogue.backdrop()===undefined,"Leave the glasshouse on Next")
              }
              if(part==="ending"&&(page===3||page===4)){
                dialogue.key("ArrowLeft")
                dialogue.frame(performance.now()+700)
                checkHomeward(false,"Return to the market")
                checkCast(page===3?[]:[1],lead)
                check(active()==="","Quiet street before the next arrival")
                dialogue.key("ArrowRight")
                dialogue.frame(performance.now()+700)
                checkCast(cast,lead)
              }
              if(part==="ending"){
                endingPages++
                continue
              }
              pages++
              if(who>=0)spoken++
              else quiet++
            }
          }
          dialogue.open({...opts,part:"highlight"})
          const word=highlights[number-1]
          const index=chapter.exchanges.findIndex(line=>line.word===word)
          const line=chapter.exchanges[index]
          const start=performance.now()
          for(const lang of ["ja","en"]){
            dialogue.setLanguage(lang)
            const context=lang==="ja"?line.context:english.stages[number-1].context[index]
            check(el("storyCall").textContent===line.call,"Call text "+number)
            check(el("storyReply").textContent===word,"Reply text "+number)
            check(el("storyContext").textContent===context[lead],"Context "+number+" "+lang)
            if(guest>=0)check(el("rivalName").textContent===(lang==="ja"?japanese:localized)[guest],"Guest "+number+" "+lang)
            if(number===6)check(el("rivalName").textContent===(lang==="ja"?japanese:localized)[lead^1],"Rematch "+lang)
            dialogue.frame(start+350)
            checkHomeward(false,"Highlight "+number)
            checkCast(mainCast,lead)
            check(active()===(guest>=0?String(guest):chapter.rival?"":String(lead^1)),"Call "+number)
            dialogue.frame(start+1750)
            check(active()===String(lead),"Spoken reply "+number)
            dialogue.frame(start+3400)
            check(active()==="","End reply "+number)
            const content=el("script").textContent
            for(const key of [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ","Backspace"])dialogue.key(key)
            check(el("script").textContent===content&&battles===exchanges,"Read-only dialogue "+number)
          }
          dialogue.key(["Enter","ArrowRight"," "][exchanges%3])
          exchanges++
          check(battles===exchanges,"Start battle "+number)
          dialogue.close()
          check(active()==="","Closed")
        }
      }
      return {pages,spoken,quiet,exchanges,endingPages,glimpses}
    })
    assert.equal(stats.pages,222)
    assert.equal(stats.glimpses,20)
    assert.equal(stats.spoken,162)
    assert.equal(stats.quiet,60)
    assert.equal(stats.endingPages,28)
    assert.equal(stats.spoken+stats.quiet,stats.pages)
    assert.equal(stats.exchanges,14)
    assert.deepEqual(errors,[])
    console.log("PASS",JSON.stringify({stats,target,executablePath,errors}))
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
