function moveOnFloor(state,vx,vz,delta) {
  if(delta<=0||!(vx||vz))return
  const stride=108*delta/Math.hypot(vx,vz)
  state.x=Math.max(-140,Math.min(140,state.x+vx*stride))
  state.z=Math.max(-100,Math.min(100,state.z+vz*stride))
}

function createDuel(chart) {
  const items=chart.map(event=>({...event,typed:0,errors:0,grade:null,bonus:0}))
  const steps=items.filter(i=>!i.word)
  const verses=items.filter(i=>i.word)
  const beats=Math.max(160,(items.at(-1)?.beat||0)+4)
  const hitWindow=steps.some((s,i)=>i&&s.beat-steps[i-1].beat<.65) ? .24 : .32
  const held=new Set()
  let cursor=0
  let time=0
  let possible=0
  let maximum=0
  const state={
    beats,items,steps,verses,hitWindow,advance,press,move,clearMotion,finish,
    x:0,z:0,bonus:0,action:null,walking:false,verse:null,
    target:steps[0],nextTarget:null,proximity:0,
    combo:0,maxCombo:0,score:0,rival:0,accuracy:0,
    words:0,letters:0,perfect:0,good:0,miss:0,feedback:null
  }

  function refresh() {
    const target=steps.find(i=>!i.grade)
    state.target=target
    state.nextTarget=target&&steps.find(i=>!i.grade&&(i.x!==target.x||i.z!==target.z))
    const distance=target?Math.hypot(state.x-(target.x??0),state.z-(target.z??0)):Infinity
    state.proximity=Math.max(0,Math.round(50*(1-distance/160)+1e-9))
    state.walking=held.has("A")!==held.has("D")||held.has("W")!==held.has("S")
  }

  function travel(beat) {
    const entry=verses.find(i=>i.beat>time&&i.beat<=beat)
    const delta=(entry?entry.beat:Math.min(beat,beats))-time
    const vx=Number(held.has("D"))-Number(held.has("A"))
    const vz=Number(held.has("S"))-Number(held.has("W"))
    if(!state.verse)moveOnFloor(state,vx,vz,delta)
    state.verse=verses.find(i=>beat>=i.beat&&beat<i.beat+4)??null
    if(entry||state.verse||beat>=beats){
      held.clear()
      state.action=null
    }
    time=beat
  }

  function resolve(beat,grade) {
    const item=items[cursor++]
    const wordValue=item.word?20*item.word.length:0
    item.grade=grade
    state[grade.toLowerCase()]++
    maximum+=wordValue||150
    state.rival=Math.round(maximum*.65)
    possible+=wordValue||100
    if (grade==="Miss"||(item.word&&item.typed<item.word.length)) {
      state.combo=0
    } else {
      if(item.word) state.words++
      else {
        item.bonus=state.proximity
        state.bonus+=item.bonus
        state.score+=(grade==="Perfect"?100:60)+item.bonus
      }
      state.combo++
      state.maxCombo=Math.max(state.maxCombo,state.combo)
    }
    state.feedback={beat,grade,index:cursor-1,bonus:item.bonus,x:state.x,z:state.z}
    state.accuracy=100*(state.score-state.bonus)/possible
    refresh()
  }

  function advance(beat) {
    if (beat<time)return
    travel(beat)
    while(cursor<items.length) {
      const item=items[cursor]
      const end=item.beat+(item.word?4:hitWindow)
      if(item.word?beat<end:beat<=end)break
      resolve(end,item.typed>0?"Good":"Miss")
    }
    refresh()
  }

  function move(beat,key,pressed) {
    advance(beat)
    if(!pressed)held.delete(key)
    else if(!state.verse&&beat<beats&&/^[WASD]$/.test(key))held.add(key)
    refresh()
  }

  function clearMotion(beat) {
    advance(beat)
    held.clear()
    refresh()
  }

  function press(beat,key) {
    advance(beat)
    if(beat<time||beat>=beats||!/^[A-Z; ]$/.test(key))return
    const item=items[cursor]
    if(state.verse) {
      if(item!==state.verse||key===";")return
      if(key!==item.word[item.typed]) {
        item.errors++
        state.combo=0
        state.feedback={beat,grade:"Slip",index:cursor}
      } else {
        state.letters++
        state.score+=20
        item.typed++
        if(item.typed===item.word.length)resolve(beat,item.errors?"Good":"Perfect")
        else state.feedback={beat,grade:"Letter",index:cursor}
      }
      return
    }
    const dir="JKL;".indexOf(key)
    if(dir<0)return
    state.action={beat,dir}
    if(!item||item.word||beat<item.beat-hitWindow)return
    if(dir!==item.dir){
      item.errors++
      resolve(beat,"Miss")
      return
    }
    const centered=beat>=item.beat-.14&&beat<=item.beat+.14
    resolve(beat,centered?"Perfect":"Good")
  }

  function finish() {
    advance(Infinity)
  }

  refresh()
  return state
}
