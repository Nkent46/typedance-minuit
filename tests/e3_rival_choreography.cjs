const assert=require("node:assert/strict")
const {readFileSync}=require("node:fs")
const {join}=require("node:path")
const {runInNewContext}=require("node:vm")
function load(file,name) {
  const source=readFileSync(join(__dirname,"..",file),"utf8")
  return runInNewContext(source+"\n"+name,{matchMedia:()=>({matches:false})})
}
const chart=load("a1_minuit_performance_score.js","makeMinuitScore")()
const createDuel=load("b1_duel_judgment.js","createDuel")
const makeGlasshouse=load("c1_glasshouse_stage.js","makeGlasshouse")
const steps=chart.filter(i=>!i.word)
const lines=chart.filter(i=>i.word)
assert.equal(steps.length,74)
assert.equal(lines.length,12)
assert.deepEqual(Array.from(lines,i=>i.callBeat-i.beat),[-1,0,0,0,0,0,0,0,1,0,0,0])
const dancers=[{},{}], faces=[{},{}], names=["Lucien","Colette"]
const noop=()=>{}
const gradient=()=>({addColorStop:noop})
function capture(hall={},cello=null) {
  const stack=[],calls=[]
  let framing,visible=false
  let transform={x:0,y:0,sx:1,sy:1}
  const ctx=new Proxy({
    measureText:text=>({width:text.length*20}),
    ellipse(x,y,r,h){assert.ok(Number.isFinite(r)&&Number.isFinite(h)&&r>=0&&h>=0)},
    createRadialGradient:gradient,
    createLinearGradient:gradient,
    save(){stack.push({...transform})},
    restore(){assert.ok(stack.length);transform=stack.pop()},
    scale(x,y){transform.sx*=x;transform.sy*=y},
    translate(x,y){transform.x+=transform.sx*x;transform.y+=transform.sy*y},
    drawImage(image,left,top,width,height,dx,dy,dw,dh){
      if(image===hall&&hall.id==="fracture"&&dx===0&&dw>=1080){
        assert.ok(left>=0&&top>=0&&left+width<=1600&&top+height<=900)
        assert.ok(Math.abs(dw*height/width-dh)<=1,"Rematch keeps the proportions of the painted room")
        assert.ok(dy<=112&&dy+dh>=840,"Complete dance floor")
        const bounds=[left,top,width,height,dx,dy,dw,dh]
        if(framing)assert.deepEqual(bounds,framing,"Stable window frames while dancing")
        framing=bounds
        visible=true
      }
      if(!dancers.includes(image)&&!faces.includes(image)&&image!==cello)return
      const {x,y,sx,sy}=transform
      calls.push({image,frame:top/height,x:x+(dx+dw/2)*sx,y:y+(dy+dh)*sy,sx,sy})
    }
  },{get:(o,key)=>o[key]??noop})
  const stage=makeGlasshouse({getContext:()=>ctx},hall,dancers,faces,cello)
  return (beat,duel,lead)=>{
    calls.length=0
    visible=false
    stage.perform(beat,duel,lead,names)
    if(hall.id==="fracture"&&!duel.verse)assert.ok(visible,"Glasshouse covers the dance stage")
    assert.equal(stack.length,0)
    return calls
  }
}
const seekRender=capture()
const seeking=createDuel(chart)
for(const step of steps){
  seeking.press(step.beat,"JKL;"[step.dir])
  for(const beat of [0,step.beat-5,step.beat-.01])seekRender(beat,seeking,0)
}
const schedule=new Set([0,1,3.7,6.4,30.99,31,31.75,32,79.8,80,127.95,128,128.65,129,159.99])
for(const {beat} of steps) {
  for(const offset of [-.05,0,.01,.3,.6,.61001,.69,.79999,.80001,.96])schedule.add(beat+offset)
}
for(const {beat} of lines) {
  for(const offset of [0,.7,1.9,3.9999])schedule.add(beat+offset)
}
const common=new Map()
let rendered=0
for(const lead of [0,1])for(const input of ["none","hit","wrong"]) {
  const render=capture()
  const duel=createDuel(chart)
  const times=new Set(schedule)
  const gap={none:1.811,hit:.287,wrong:.49}[input]
  for(let t=.133;t<160;t+=gap)times.add(t)
  for(const beat of [...times].sort((a,b)=>a-b)) {
    duel.advance(beat)
    const note=steps.find(i=>i.beat===beat)
    if(note&&input!=="none") {
      const dir=(note.dir+Number(input==="wrong"))%4
      duel.press(beat,"JKL;"[dir])
      duel.clearMotion(beat)
      duel.move(beat,"WASD"[dir],true)
    }
    const line=lines.find(i=>beat>=i.beat&&beat<i.beat+4)
    if(line&&beat===line.beat&&input==="hit")for(const key of line.word)duel.press(beat,key)
    const calls=render(beat,duel,lead)
    const context="lead="+lead+" input="+input+" beat="+beat
    rendered++
    if(line) {
      const body=calls.filter(c=>dancers.includes(c.image))
      assert.ok(body.every(c=>beat>=128&&beat<129&&c.image===dancers[lead^1]),context)
      assert.ok(calls.some(c=>c.image===faces[lead]),context)
      assert.equal(calls.some(c=>c.image===faces[lead^1]),beat>=line.callBeat,context)
      assert.equal(body.length>0,beat<line.callBeat,context)
      continue
    }
    assert.equal(calls.some(c=>c.image===faces[lead^1]),beat>=31&&beat<32,context)
    const bodies=calls.filter(c=>dancers.includes(c.image)&&c.sy>0)
    assert.equal(bodies.length,2,context)
    const rival=bodies.find(c=>c.image===dancers[lead^1])
    const player=bodies.find(c=>c.image===dancers[lead])
    assert.ok(rival&&player&&rival.x>player.x,context)
    assert.ok(rival.sx>0,"Mirrored rival "+context)
    const cue=steps.findLast(i=>beat>=i.beat)
    const age=cue?beat-cue.beat:Infinity
    if(beat>=31&&beat<32)assert.equal(rival.frame,6,context)
    if(age<.61) {
      const scale=200/((100-cue.z)/.54+(100+cue.z)/.858)
      assert.ok(Math.abs(rival.x-(865+cue.x*.48))<1e-6,context)
      assert.ok(Math.abs(rival.y-(268+631*scale))<1e-6,context)
      assert.ok(Math.abs(rival.sx-scale)<1e-6&&Math.abs(rival.sy-scale)<1e-6,context)
    }
    if(age<.61)assert.equal(rival.frame,[1,4,3,2][cue.dir],context)
    else if(age<.8)assert.equal(rival.frame,[7,5,9,7][cue.dir],context)
    else assert.ok([6,7,8].includes(rival.frame),"Unexpected rest pose "+rival.frame+" "+context)
    if(schedule.has(beat)) {
      const sample=[rival.x,rival.y,rival.sx,rival.sy,rival.frame]
      if(common.has(beat))assert.deepEqual(sample,common.get(beat),context)
      else common.set(beat,sample)
    }
  }
  assert.equal(duel.perfect,input==="hit"?86:0)
}
console.log("PASS 74 rival moves, 2 leads, 3 input schedules, 12 Quarrel lines, "+rendered+" rendered frames")

const sixth=load("a2_midnight_scenario.js","makeMidnightStory")().stages[5]
const rematch=load("a1_minuit_performance_score.js","makeMinuitScore")(6,sixth.exchanges,sixth.offsets)
const instrument={}
let signatures=0
for(const lead of [0,1]){
  const render=capture({id:"fracture"},instrument)
  const duel=createDuel(rematch)
  for(const mark of duel.steps) {
    duel.x=mark.x
    duel.z=mark.z
    duel.press(mark.beat,"JKL;"[mark.dir])
    const calls=render(mark.beat,duel,lead).filter(c=>c.sy>0)
    const music=calls.find(c=>c.image===instrument)
    assert.ok(music)
    assert.equal(music.frame,[0,1,2,3,2,1][Math.floor(mark.beat*3)%6])
    const pair=calls.filter(c=>dancers.includes(c.image))
    assert.equal(pair.length,2)
    for(const body of pair){
      assert.ok(body.y>music.y&&body.y<820,"Both sets of shoes stay on the marble at "+mark.beat)
      assert.equal(body.frame,[1,4,3,2][mark.dir])
      assert.ok(body.image===dancers[lead]?body.x<music.x:body.x>music.x)
    }
    signatures++
  }
  assert.equal(duel.steps.length,280)
  for(const beat of [0,.34,.68,1,1.34,1.68,2]){
    const expected=[0,1,2,3,2,1,0][Math.round(beat*3)]
    const pose=render(beat,createDuel(rematch),lead).find(c=>c.image===instrument&&c.sy>0)
    assert.equal(pose.frame,expected)
  }
}
console.log("PASS "+signatures+" rematch steps, both leads stay in front of the cellist, all four bow positions")
