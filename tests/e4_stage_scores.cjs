const assert = require("node:assert/strict")
const { existsSync,readFileSync } = require("node:fs")
const { join } = require("node:path")
const { runInNewContext } = require("node:vm")
const load = (file,name) => runInNewContext(readFileSync(join(__dirname,"..",file),"utf8")+"\n"+name)
const makeMinuitScore = load("a1_minuit_performance_score.js","makeMinuitScore")
const createDuel = load("b1_duel_judgment.js","createDuel")
const keys = "JKL;"
const steps = chart => chart.filter(event=>!event.word)
const verses = chart => chart.filter(event=>event.word)
const pairs = chart => Array.from(verses(chart),({call,word})=>({call,word}))
const first = makeMinuitScore()
assert.deepEqual(makeMinuitScore(1),first)
const cues = Array(160).fill(".")
const marks = [[8,-78,0],[16,-78,-80],[24,48,-80],[56,108,-80],[64,108,65],[72,44,65],[104,-20,65],[112,-20,5],[120,-80,5],[152,-80,-58]]
for(const {beat,dir,x,z} of steps(first)) {
  cues[beat]=keys[dir]
  assert.deepEqual([x,z],marks.findLast(([start])=>start<=beat).slice(1))
}
assert.equal(cues.join("").match(/.{4}/g).join(" "),".... .... J.L. K.;. J.;. L.K. JL.; ;KJ. .... .... .... .... ..J; L.KJ ;.JL K.;. JLK; ;LJK J.L; K.L. .... .... .... .... ..LK J;LJ ;.KJ LK;L KJ.; ;LJK L.;K JKL. .... .... .... .... ..JK ;JLK ;JLK ;...")
assert.equal(pairs(first).map(p=>p.call).join("|"),"Need a break?|In too deep?|Where’s the beat?|You’re the best!|Dance, my dear?|Mind the glass!|Strike a pose!|Take it slow.|One last spin?|Off the floor!|Beat the chime?|Say goodnight.")
assert.equal(pairs(first).map(p=>p.word).join("|"),"WIDE AWAKE|NO SLEEP|AT MY FEET|LET ME REST|COME HERE|LET ME PASS|LIKE A ROSE|LET IT FLOW|LET ME WIN|ONE MORE|EVERY TIME|SLEEP TIGHT")

function simulate(chart,partial,bpm=100) {
  const duel=createDuel(chart)
  const beatSeconds=60/bpm
  let free=0,letters=0
  for(const event of chart) {
    if(event.word) {
      const word=partial?event.word.slice(0,-1):event.word
      for(const [i,key] of [...word].entries()) {
        const elapsed=.3+i*.2
        assert.ok(elapsed<4*beatSeconds,event.word+" exceeds four beats at "+bpm+" BPM")
        duel.press(event.beat+elapsed/beatSeconds,key)
        assert.equal(duel.letters,++letters)
      }
      free=event.beat+4
      duel.advance(free)
      assert.equal(duel.feedback.grade,partial?"Good":"Perfect")
    } else {
      for(const [axis,pos,neg] of [["x","D","A"],["z","S","W"]]) {
        const delta=event[axis]-duel[axis]
        if(Math.abs(delta)<1e-7) continue
        duel.move(free,delta>0?pos:neg,true)
        free+=Math.abs(delta)/108
        assert.ok(free<=event.beat,"Unreachable mark at "+event.beat)
        duel.clearMotion(free)
        assert.ok(Math.abs(duel[axis]-event[axis])<1e-7)
      }
      duel.press(event.beat,keys[event.dir])
      assert.equal(duel.feedback.grade,"Perfect")
      free=event.beat
    }
  }
  duel.finish()
  const count=steps(chart).length
  const lines=verses(chart)
  const n=lines.length
  const maximum=count*150+20*lines.reduce((n,v)=>n+v.word.length,0)
  assert.deepEqual([duel.score,duel.rival,duel.bonus],[maximum-(partial?20*n:0),Math.round(maximum*.65),count*50])
  assert.deepEqual([duel.perfect,duel.good,duel.miss,duel.words],partial?[count,n,0,0]:[count+n,0,0,n])
  return duel.score
}

const supplied=pairs(first).reverse()
supplied[0].word="NO"
supplied.forEach(Object.freeze)
Object.freeze(supplied)
const signatures=Array.from({length:4},()=>new Set())
let previousTravel=0
for(let stage=1;stage<=7;stage++) {
  const chart=makeMinuitScore(stage)
  const dance=steps(chart),lines=verses(chart)
  assert.deepEqual([dance.length,lines.length,dance[0].beat,dance.at(-1).beat],[74,12,8,156])
  assert.ok(chart.every(({beat},i)=>Number.isInteger(beat)&&(!i||beat>chart[i-1].beat)))
  assert.equal(lines.reduce((n,line)=>n+line.word.length,0),120)
  for(const [i,line] of lines.entries()) {
    const passage=Math.floor(i/4),beat=32+48*passage+4*(i%4)
    assert.equal(line.beat,beat)
    assert.equal(line.callBeat,beat+(i%4===0?passage-1:0))
    assert.ok(line.word.length>=8&&line.word.length<=11)
    assert.equal(line.lastWord,line.word.split(" ").at(-1))
    assert.ok(dance.every(s=>s.beat<=beat-2||s.beat>=beat+6))
  }
  for(let i=0;i<12;i+=4) {
    const group=source=>pairs(source).slice(i,i+4).map(pair=>JSON.stringify(pair)).sort()
    assert.deepEqual(group(chart),group(first))
  }
  for(let dir=0;dir<4;dir++) assert.ok([18,19].includes(dance.filter(s=>s.dir===dir).length))
  const path=dance.filter(({x,z},i)=>!i||dance[i-1].x!==x||dance[i-1].z!==z).map(({x,z})=>[x,z])
  assert.equal(path.length,10)
  assert.equal(new Set(path.map(p=>String(p))).size,10)
  const travel=path.reduce((n,[x,z],i)=>i?n+Math.abs(x-path[i-1][0])+Math.abs(z-path[i-1][1]):n,0)
  assert.ok(travel>previousTravel)
  previousTravel=travel
  const patterns=[dance.map(s=>s.beat),dance.map(s=>s.dir),path,pairs(chart)]
  patterns.forEach((pattern,i)=>signatures[i].add(JSON.stringify(pattern)))
  assert.equal(simulate(chart,false),13500)
  assert.equal(simulate(chart,true),13260)
  const custom=makeMinuitScore(stage,supplied)
  assert.deepEqual(pairs(custom),supplied)
  assert.deepEqual(steps(custom),dance)
  for(const [i,line] of verses(custom).entries()) {
    assert.deepEqual([line.beat,line.callBeat],[lines[i].beat,lines[i].callBeat])
    assert.equal(line.lastWord,supplied[i].word.split(" ").at(-1))
  }
  simulate(custom,false)
  assert.deepEqual(makeMinuitScore(stage),chart)
}
assert.deepEqual(signatures.map(s=>s.size),[7,7,7,7])
function checkOffsets(chart,offsets,longForm=false,advanced=false,stage=0) {
  const lines=verses(chart)
  const starts=advanced?(stage===4?[48,112,176]:stage===5?[52,144,236]:[64,160,256]):(longForm?[64,144,224]:[32,80,128])
  const size=lines.length===24?8:advanced?6:4
  assert.equal(lines.length,size*starts.length)
  for(const [i,line] of lines.entries()) {
    const section=Math.floor(i/size)
    assert.equal(line.beat,starts[section]+4*(i%size))
    assert.equal(line.callBeat-line.beat,i%size===0?offsets[section]:0)
  }
}
const longStages=[2,3,5,6,7]
const interludeSignatures=Array.from({length:3},()=>new Set())
for(let n=1;n<=7;n++) {
  const short=makeMinuitScore(n)
  const full=makeMinuitScore(n,undefined,undefined,true)
  assert.deepEqual(short,makeMinuitScore(n,undefined,undefined,false))
  if(!longStages.includes(n)) {
    assert.deepEqual(full,short)
    continue
  }
  const dance=steps(full)
  assert.deepEqual([full.length,dance.length,dance[0].beat,dance.at(-1).beat],[150,138,8,252])
  assert.equal(Object.keys(full).length,full.length)
  assert.ok(full.every(({beat},i)=>Number.isInteger(beat)&&(!i||beat>full[i-1].beat)))
  checkOffsets(full,[-1,0,1],true)
  const offsets=Object.freeze([1,-1,0])
  const custom=makeMinuitScore(n,supplied,offsets,true)
  checkOffsets(custom,offsets,true)
  assert.deepEqual(pairs(custom),supplied)
  assert.deepEqual(steps(custom),dance)
  const added=dance.filter(({beat})=>[32,112,192].some(start=>beat>=start&&beat<start+32))
  assert.equal(added.length,64)
  for(let dir=0;dir<4;dir++) assert.equal(added.filter(step=>step.dir===dir).length,16)
  const runs=dance.filter(({x,z},i)=>!i||x!==dance[i-1].x||z!==dance[i-1].z)
  assert.equal(runs.length,22)
  for(const [index,entry] of [64,144,224].entries()) {
    const section=added.filter(s=>s.beat>=entry-32&&s.beat<entry)
    assert.equal(section[0].beat,entry-32)
    assert.equal(section.at(-1).beat,entry-2)
    assert.equal(dance.find(s=>s.beat>=entry).beat,entry+18)
    assert.ok(section.length>=20&&section.length<=24)
    assert.ok(section.every(s=>Math.abs(s.x)<=140&&Math.abs(s.z)<=100))
    const before=dance.findLast(s=>s.beat<entry-32)
    assert.deepEqual([section.at(-1).x,section.at(-1).z],[before.x,before.z])
    interludeSignatures[index].add(section.map(s=>s.beat+keys[s.dir]).join(""))
  }
  const shifted=short.map(s=>{
    const shift=32*[32,80,128].filter(start=>s.beat>=start).length
    return s.word?{...s,beat:s.beat+shift,callBeat:s.callBeat+shift}:{...s,beat:s.beat+shift}
  })
  assert.equal(JSON.stringify(full.filter(s=>!added.includes(s))),JSON.stringify(shifted))
  assert.equal(simulate(full,false),23100)
  assert.equal(simulate(full,true),22860)
}
for(const signatures of interludeSignatures) assert.equal(signatures.size,5)
for(const a of [-1,0,1]) for(const b of [-1,0,1]) for(const c of [-1,0,1]) {
  const offsets=Object.freeze([a,b,c])
  const chart=makeMinuitScore(1,supplied,offsets)
  checkOffsets(chart,offsets)
  assert.deepEqual(pairs(chart),supplied)
  assert.deepEqual(steps(chart),steps(first))
}
for(const offsets of [null,[],[0,1],[1,1,0,-1],[-2,0,1],[0,.5,0],[0,1,"0"],[0,,1]]) {
  assert.throws(()=>makeMinuitScore(1,supplied,offsets),{name:"RangeError"})
}
for(const stage of [0,8,2.5,"1",null,NaN]) assert.throws(()=>makeMinuitScore(stage),{name:"RangeError"})
for(const invalid of [null,[],supplied.slice(1),[...supplied,supplied[0]]]) {
  assert.throws(()=>makeMinuitScore(1,invalid),{name:"RangeError"})
}
for(const word of ["A","ABCDEFGHIJKL","A  B","A B ","AB!","ab",null]) {
  assert.throws(()=>makeMinuitScore(1,[{...supplied[0],word},...supplied.slice(1)]),{name:"TypeError"})
}
assert.deepEqual(makeMinuitScore(),first)
console.log("PASS seven original scores and five extended scores, 96 new beats, movement, full and partial typing and custom exchanges")

function checkAdvanced(chart,number) {
  const dance=steps(chart),lines=verses(chart)
  const beats=number===4?216:number===5?288:number===7?332:304
  const [taps,replies,marks]=number===5?[270,24,43]:number===6?[280,24,45]:number===7?[336,18,58]:[207,18,33]
  const duel=createDuel(chart)
  assert.equal(duel.beats,beats)
  assert.equal(duel.hitWindow,.24)
  assert.deepEqual([dance.length,lines.length,dance[0].beat,dance.at(-1).beat],[taps,replies,8,beats-4])
  assert.equal(new Set(lines.map(line=>line.word)).size,replies)
  assert.ok(chart.every(({beat},i)=>Number.isInteger(2*beat)&&(!i||beat>chart[i-1].beat)))
  const targets=dance.filter(({x,z},i)=>!i||x!==dance[i-1].x||z!==dance[i-1].z)
  assert.equal(targets.length,marks)
  assert.equal(new Set(targets.map(({x,z})=>x+","+z)).size,marks)
  assert.ok(targets.every(({x,z})=>Math.abs(x)<=140&&Math.abs(z)<=100))
  if(number===7) {
    for(const dir of [0,1,2,3])assert.equal(dance.filter(step=>step.dir===dir).length,84)
    const encore=dance.filter(step=>step.beat>=lines.at(-1).beat+4)
    assert.deepEqual([encore.length,encore[0].beat,encore.at(-1).beat],[73,282,328])
    const span=encore.at(-1).beat-encore[0].beat
    const motion=part=>{
      const moves=part.slice(1).map((n,i)=>Math.hypot(n.x-part[i].x,n.z-part[i].z)).filter(Boolean)
      return {count:moves.length,distance:moves.reduce((sum,d)=>sum+d,0)}
    }
    const finale=motion(encore)
    assert.equal(finale.count,15)
    for(const step of dance){
      if(step.beat+span>=lines.at(-6).beat)break
      const slice=dance.filter(n=>n.beat>=step.beat&&n.beat<=step.beat+span)
      const previous=motion(slice)
      assert.ok(encore.length>slice.length&&finale.count>previous.count&&finale.distance>previous.distance,"Final dance should exceed the earlier passage at "+step.beat)
    }
    const flurry=encore.slice(-10,-1)
    assert.ok(flurry.every((n,i)=>n.beat===322+i/2&&n.x===encore.at(-1).x&&n.z===encore.at(-1).z))
    for(const start of [294,310]){
      const run=encore.filter(step=>step.beat>=start&&step.beat<start+2)
      assert.equal(run.map(step=>keys[step.dir]).join(""),"KJL;")
      assert.ok(run.every((step,i)=>step.beat===start+i/2&&step.x===run[0].x&&step.z===run[0].z))
    }
    for(const [i,step] of dance.entries()) {
      if(!i)continue
      const prev=dance[i-1]
      assert.notEqual(step.dir,prev.dir)
      const travel=Math.abs(step.x-prev.x)+Math.abs(step.z-prev.z)
      if(!travel)continue
      const locked=lines.filter(line=>line.beat>prev.beat&&line.beat<step.beat).length*4
      assert.ok(step.beat-prev.beat-locked-travel/108>=.25,"Too little movement time at "+step.beat)
    }
    for(let hour=0;hour<12;hour++) {
      const angle=hour*Math.PI/6
      const {x,z}=targets[hour]
      assert.ok(Math.abs(x-108*Math.sin(angle))<2&&Math.abs(z+80*Math.cos(angle))<2)
    }
    for(const start of [64,160,256]) {
      assert.equal(dance.findLast(step=>step.beat<start).beat,start-2)
      assert.equal(dance.find(step=>step.beat>start).beat,start+26)
    }
    assert.equal(keys[dance.at(-1).dir],"L")
    assert.equal(dance.at(-1).beat-dance.at(-2).beat,2)
  }
  const gaps=dance.slice(1).map(({beat},i)=>beat-dance[i].beat)
  assert.equal(Math.min(...gaps),.5)
  assert.ok(gaps.every(gap=>gap>2*duel.hitWindow))
  for(const step of dance) {
    assert.ok(Number.isInteger(step.dir)&&keys[step.dir])
    assert.ok(lines.every(line=>step.beat<=line.beat-2||step.beat>=line.beat+6),"Quarrel spacing at "+step.beat)
  }
  for(const delta of [-.241,-.239,.239,.241]) {
    const replay=createDuel(chart)
    for(const step of replay.steps) {
      replay.press(step.beat+delta,keys[step.dir])
      assert.equal(step.grade,delta<-.24?null:delta>.24?"Miss":"Good","Step "+step.beat+" offset "+delta)
    }
  }
}

const scenario=join(__dirname,"..","a2_midnight_scenario.js")
if(existsSync(scenario)) {
  const source=readFileSync(scenario,"utf8")+"\n"+readFileSync(join(__dirname,"..","a1_minuit_performance_score.js"),"utf8")
  const {stages,score}=runInNewContext(source+"\n;({stages:makeMidnightStory().stages,score:makeMinuitScore})")
  const tempos=[100,104,108,112,114,118,120]
  const entrances=[[-1,0,1],[-1,-1,0],[0,0,1],[-1,0,1],[-1,1,1],[-1,0,1],[-1,0,1]]
  assert.equal(stages.length,7)
  const maxima=[]
  let totalExchanges=0
  for(const [index,stage] of stages.entries()) {
    const number=index+1
    assert.equal(stage.bpm,tempos[index])
    assert.deepEqual(Array.from(stage.offsets),entrances[index])
    const longForm=longStages.includes(number)
    const advanced=number>=4
    const chart=score(number)
    assert.deepEqual(chart,score(number,stage.exchanges,stage.offsets))
    assert.deepEqual(chart,score(number,undefined,undefined,longForm))
    if(advanced)checkAdvanced(chart,number)
    else assert.equal(JSON.stringify(steps(chart)),JSON.stringify(steps(makeMinuitScore(number,undefined,undefined,longForm))))
    checkOffsets(chart,stage.offsets,longForm,advanced,number)
    assert.equal(stage.exchanges.length,number===5||number===6?24:advanced?18:12)
    totalExchanges+=stage.exchanges.length
    const duration=(chart.at(-1).beat+4)*60/stage.bpm
    assert.ok(longForm?duration>=120&&duration<=180:duration>=60&&duration<=120)
    for(const [i,line] of verses(chart).entries()) {
      const exchange=stage.exchanges[i]
      for(const key of ["call","word","callJa","replyJa","context"]) {
        assert.deepEqual(line[key],exchange[key])
      }
      assert.equal(line.lastWord,exchange.word.split(" ").at(-1))
    }
    const chars=stage.exchanges.reduce((n,e)=>n+e.word.length,0)
    if(number===4)assert.equal(chars,152)
    if(number===5) {
      assert.equal(chars,201)
      assert.ok(Math.abs(duration-151.58)<.01)
      const base=score(4)
      const ratio=duration/(216*60/112)
      const density=(current,previous,tolerance)=>assert.ok(Math.abs(current/previous/ratio-1)<tolerance)
      density(steps(chart).length,steps(base).length,.01)
      density(new Set(steps(chart).map(s=>[s.x,s.z].join())).size,33,.01)
      density(verses(chart).length,verses(base).length,.02)
      density(chars,152,.02)
    }
    if(number===6) {
      assert.equal(chars,195)
      assert.ok(Math.abs(duration-154.6)<.05)
      const lines=verses(chart)
      assert.equal(stage.previewWord,"YOUR TURN")
      assert.equal(lines[3].word,"GAVE ALL")
      assert.equal(lines[10].word,"HER CELLO")
      assert.equal(lines[17].word,stage.previewWord)
      assert.equal(lines[18].word,"OUR FEET")
      assert.equal(lines[20].word,"ONE BEAT")
      assert.equal(lines[22].word,"ALL IN")
      assert.ok(lines.every(line=>line.word!=="AT EIGHT"&&line.word!=="IN INK"))
      assert.equal(steps(chart).findLast(step=>step.beat<256).beat,254)
      assert.ok(Math.abs(steps(chart).length/duration-207/(216*60/112))<.03)
    }
    if(number===7) {
      assert.equal(chars,149)
      assert.equal(duration,166)
      for(const a of [-1,0,1]) for(const b of [-1,0,1]) for(const c of [-1,0,1]) {
        const offsets=Object.freeze([a,b,c])
        const custom=score(7,stage.exchanges,offsets)
        checkOffsets(custom,offsets,true,true,7)
        assert.deepEqual(steps(custom),steps(chart))
        assert.deepEqual(pairs(custom),pairs(chart))
      }
    }
    const maximum=(number===5?270:number===6?280:number===7?336:advanced?207:longForm?138:74)*150+20*chars
    assert.equal(simulate(chart,false,stage.bpm),maximum)
    assert.equal(simulate(chart,true,stage.bpm),maximum-20*stage.exchanges.length)
    if(!advanced) {
      const short=score(number,undefined,undefined,false)
      checkOffsets(short,stage.offsets)
      assert.deepEqual(pairs(short),pairs(chart))
      assert.equal(simulate(short,false,stage.bpm),74*150+20*chars)
    }
    maxima.push(maximum)
    const overrides=[1,1,-1]
    checkOffsets(score(number,undefined,overrides),overrides,longForm,advanced,number)
    const custom=score(number,supplied)
    assert.deepEqual(pairs(custom),supplied)
    checkOffsets(custom,[-1,0,1],longForm)
    assert.equal(JSON.stringify(custom),JSON.stringify(makeMinuitScore(number,supplied,undefined,longForm)))
    assert.equal(JSON.stringify(score(number,supplied,undefined,false)),JSON.stringify(makeMinuitScore(number,supplied)))
  }
  assert.deepEqual(score(),score(1))
  assert.equal(totalExchanges,120)
  console.log("PASS",totalExchanges,"linked exchanges at scenario BPM, density checks for the observatory and glasshouse rematch, maximum scores",maxima.join(", "))
}
