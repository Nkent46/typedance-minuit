const assert=require("node:assert/strict")
const {chromium}=require("playwright")
const {join,resolve}=require("node:path")
const {pathToFileURL}=require("node:url")
const {existsSync,mkdirSync}=require("node:fs")
const target=resolve(process.argv[2]||join(__dirname,"..","index.html"))
const chrome="C:/Program Files/Google/Chrome/Application/chrome.exe"
const browserPath=process.env.MINUIT_BROWSER||(existsSync(chrome)?chrome:"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe")
async function run(){
  const browser=await chromium.launch({executablePath:browserPath,headless:true,args:["--disable-background-networking","--mute-audio"]})
  try{
    for(const [lead,lang] of [[0,"ja"],[1,"en"]]){
      const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
      page.setDefaultTimeout(5500)
      const errors=[]
      page.on("pageerror",e=>errors.push(e.message))
      const press=k=>page.keyboard.press(k)
      const click=id=>page.click("#"+id)
      const status=()=>page.textContent("#lessonStatus")
      const step=async i=>{
        await page.waitForSelector('#theatre[data-mode="tutorial"] #tutorial[data-step="'+i+'"]')
        assert.deepEqual(await page.evaluate(()=>[document.querySelector("#music").paused,window.plays,document.querySelector("#storyScene").hidden]),[true,0,true])
      }
      const shot=async label=>{
        if(!process.env.MINUIT_SHOTS)return
        mkdirSync(process.env.MINUIT_SHOTS,{recursive:true})
        await page.screenshot({path:join(process.env.MINUIT_SHOTS,lang+"-"+label+".png")})
      }
      await page.addInitScript(({lead,lang})=>{
        localStorage.setItem("minuit-lead",String(lead))
        localStorage.setItem("minuit-language",lang)
        localStorage.setItem("minuit-mode","story")
        localStorage.setItem("minuit-stage","1")
        localStorage.setItem("minuit-rehearsal-1-"+lead,"highlight")
        window.plays=0
        document.addEventListener("play",e=>{if(e.target.id==="music")window.plays++},true)
      },{lead,lang})
      const enter=async()=>{
        await page.goto(pathToFileURL(target).href)
        await page.waitForFunction(()=>[...document.images].every(img=>img.complete&&img.naturalWidth))
        await page.evaluate(()=>{
          const make=window.createDuel
          window.createDuel=chart=>{
            const d=make(chart)
            if(chart.length>1)window.liveRound=d
            return d
          }
        })
        await click("story")
        assert.equal(await page.textContent("#storyReply"),"AT MY FEET")
        assert.equal(await page.textContent("#nextLine"),lang==="ja"?"チュートリアルへ　↵":"Tutorial　↵")
        await press("Space")
        await step(1)
      }
      const battle=async()=>{
        await page.waitForFunction(()=>document.querySelector("#theatre").dataset.mode==="playing"&&document.querySelector("#music").currentTime>.08)
        await page.waitForTimeout(150)
        assert.deepEqual(await page.evaluate(()=>{
          const d=window.liveRound
          return [window.plays,d.score,d.combo,d.letters,d.x,d.z,d.steps.length,d.verses.length,document.getElementById("tutorial").hidden,localStorage.getItem("minuit-clear-1-"+localStorage.getItem("minuit-lead"))]
        }),[1,0,0,0,0,0,74,12,true,null])
      }
      await enter()
      await shot("move")
      const walk=async(key,go)=>{
        await page.keyboard.down(key)
        try{await page.waitForFunction(go)}finally{await page.keyboard.up(key)}
      }
      await walk("a",()=>!document.querySelectorAll("#lessonMove kbd")[1].classList.contains("suggest"))
      await walk("w",()=>document.querySelector("#lessonCaption").textContent.includes("1 / 2"))
      await walk("d",()=>!document.querySelectorAll("#lessonMove kbd")[3].classList.contains("suggest"))
      await walk("s",()=>document.querySelector("#lessonCaption").textContent.includes("2 / 2"))
      await shot("arrival")
      await press("Enter")
      await step(2)
      await press("k")
      assert.equal(await page.locator("#lessonDance .passed").count(),0)
      await page.waitForTimeout(285)
      await shot("dance")
      for(const [i,key] of Array.from("jkl;").entries()){
        await page.waitForFunction(()=>document.getElementById("lessonNote").classList.contains("ready"))
        if(i===3){
          await press("Shift+Semicolon")
          assert.equal(await page.locator("#lessonDance .passed").count(),3)
        }
        await press(key)
        assert.equal(await page.locator("#lessonDance .passed").count(),i+1)
      }
      await shot("four")
      await click("lessonNext")
      await step(3)
      await page.keyboard.type("at")
      assert.equal(await page.textContent("#lessonWord .current"),"␣")
      await press("m")
      assert.equal(await page.locator("#lessonWord .typed").count(),2)
      assert.match(await status(),/Space/)
      await shot("space")
      await press("Space")
      await page.keyboard.type("my")
      assert.equal(await page.textContent("#lessonWord .current"),"␣")
      await page.click('#lessonLanguage [data-lang="'+(lang==="ja"?"en":"ja")+'"]')
      assert.equal(await page.locator("#lessonWord .typed").count(),5)
      await page.click('#lessonLanguage [data-lang="'+lang+'"]')
      await page.keyboard.type(" feet")
      assert.equal(await page.locator("#lessonWord .typed").count(),10)
      await step(3)
      await shot("typed")
      await press("Enter")
      await battle()
      for(const i of [1,2,3]){
        await enter()
        for(let j=1;j<i;j++)await press("Enter")
        await step(i)
        if(i===1)await page.keyboard.down("w")
        if(i===2)await click("skipTutorial")
        else await press("Escape")
        await battle()
        if(i===1)await page.keyboard.up("w")
      }
      await enter()
      await press("ArrowRight")
      await press("ArrowLeft")
      await step(1)
      await page.locator("#lessonTabs button").nth(2).click()
      await step(3)
      await click("lessonNext")
      await battle()
      assert.deepEqual(errors,[])
      await page.close()
      console.log("PASS",lang,"move, four timed keys, semicolon, two spaces, language switch, skip on all three pages, navigation, clean round")
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
