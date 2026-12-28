const assert = require("node:assert/strict")
const { readFileSync } = require("node:fs")
const { join } = require("node:path")
const { runInNewContext } = require("node:vm")
const load = (file, name) => runInNewContext(readFileSync(join(__dirname, "..", file), "utf8") + "\n" + name)
const createDuel = load("b1_duel_judgment.js", "createDuel")
const chart = load("a1_minuit_performance_score.js", "makeMinuitScore")()
const keys = [..."JKL;"]
const step = (beat, dir, x = 0, z = 0) => ({ beat, dir, x, z })
const quarrel = (beat, word) => ({ beat, word, call: "Stay.", lastWord:word.split(" ").at(-1) })
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a+" != "+b)
for (let beat = .5; beat < 160; beat++) {
  for (const [k, key] of keys.entries()) {
    for (const sign of [-1, 1]) {
      for (const [delta, grade] of [[0, "Perfect"], [0.14, "Perfect"], [0.140001, "Good"], [0.32, "Good"], [0.320001, "Miss"]]) {
        const state = createDuel([step(beat,k)])
        const t = beat + sign * delta
        state.press(t, key)
        state.press(t, key)
        state.finish()
        assert.equal(state.items[0].grade, grade)
        assert.equal(state.score, { Perfect: 150, Good: 110, Miss: 0 }[grade])
        assert.equal(state.rival, 98)
        assert.equal(state.perfect + state.good + state.miss, 1)
      }
    }
    const spam = createDuel([step(beat,k)])
    spam.press(beat, keys[(k + 1) % 4])
    assert.equal(spam.action.dir, (k + 1) % 4)
    spam.press(beat, key)
    assert.equal(spam.miss, 1)
    assert.equal(spam.score + spam.bonus, 0)
    assert.equal(spam.items[0].errors, 1)
  }
}
const timing = createDuel([quarrel(0, "DAY"), quarrel(4, "MY WAY"), step(8, 0)])
timing.press(0, "ArrowRight")
assert.equal(timing.items[0].typed, 0)
timing.press(0, "D")
assert.equal(timing.score,20)
timing.press(1, "A")
timing.advance(3.999)
assert.equal(timing.miss, 0)
timing.press(4, "M")
assert.deepEqual([timing.items[0].grade,timing.words,timing.score],["Good",0,60])
assert.deepEqual([timing.items[1].typed,timing.feedback.grade],[1,"Letter"])
timing.press(4.05, "T")
assert.deepEqual([timing.feedback.grade,timing.score,timing.items[1].typed,timing.items[1].errors],["Slip",60,1,1])
timing.press(4.1, "Y")
timing.press(4.2, " ")
assert.equal(timing.score,100)
timing.press(4.3,"W")
timing.press(4.4,"A")
timing.press(7.67, "Y")
timing.press(7.9, "J")
assert.deepEqual([timing.items[2].grade,timing.action],[null,null])
timing.press(8.32, "J")
assert.deepEqual([timing.score,timing.good,timing.words,timing.feedback.index],[270,3,1,2])
const draw = createDuel([step(1,0), step(2,1), step(3,2,64), step(4,3)])
for (const key of ["W","A","S","D","N","E","ArrowLeft","ArrowDown","ArrowRight","ArrowUp"]) draw.press(1,key)
assert.deepEqual([draw.action,draw.items[0].grade],[null,null])
for (const [i,k] of keys.entries()) {
  draw.press(1.4 + i * 0.05,k)
  assert.equal(draw.action.dir,i)
}
assert.equal(draw.score,0)
draw.press(2,"K")
draw.press(3.3,"L")
draw.finish()
assert.deepEqual([draw.score,draw.accuracy,draw.maxCombo,draw.combo],[240,40,2,0])
for (let d=0; d<=170; d++) {
  const game=createDuel([step(1,0,d*.8,d*.6)])
  game.press(1,"J")
  assert.equal(game.bonus,Math.max(0,Math.round((160-d)*50/160)))
  assert.equal(game.score,100+game.bonus)
  assert.equal(game.accuracy,100)
}
const movement=createDuel([step(.25,3),quarrel(2,"WASD JKL"),quarrel(6,"RAIN"),step(11,3)])
movement.move(0,"D",true)
movement.move(0,"W",true)
movement.press(.25,":")
assert.equal(movement.action,null)
movement.press(.25,";")
assert.deepEqual([movement.walking,movement.action.dir,movement.perfect],[true,3,1])
movement.clearMotion(.5)
movement.advance(1.5)
near(Math.hypot(movement.x,movement.z),54)
movement.move(1.5,"A",true)
movement.advance(2.3)
near(movement.x,54/Math.SQRT2-54)
for (const ch of "WASD JKL") movement.press(2.4,ch)
assert.deepEqual([movement.letters,movement.words,movement.walking,movement.action],[8,1,false,null])
movement.move(2.5,"S",true)
movement.move(8,"D",true)
movement.advance(10.5)
near(movement.x,54/Math.SQRT2-54)
near(movement.z,-54/Math.SQRT2)
assert.equal(movement.action,null)
movement.move(10.5,"S",true)
movement.advance(11)
near(movement.z,54-54/Math.SQRT2)
for (const [t,vertical,side,x,z] of [[12,"W","D",140,-100],[22,"S","A",-140,100]]) {
  movement.clearMotion(t)
  for(const dir of [vertical,side]) movement.move(t,dir,true)
  movement.advance(t+9)
  assert.deepEqual([movement.x,movement.z],[x,z])
}
chart.forEach(Object.freeze)
Object.freeze(chart)
const full=createDuel(chart), silent=createDuel(chart), jump=createDuel(chart)
const replies=chart.filter(i=>i.word), steps=chart.filter(i=>!i.word)
assert.deepEqual([replies.length,steps.length,replies.reduce((sum,line)=>sum+line.word.length,0)],[12,74,120])
for(let i=0;i<12;i+=4) {
  const start=replies[i].beat, end=start+16
  for(let j=0;j<4;j++) assert.equal(replies[i+j].beat,start+4*j)
  assert.ok(steps.some(s=>s.beat<=start-2)&&steps.some(s=>s.beat>=end+2))
  assert.ok(steps.every(s=>s.beat<=start-2||s.beat>=end+2),"Dance steps inside typing buffer at beat "+start)
}
assert.ok(steps.every(i=>Number.isInteger(i.dir)&&i.dir>=0&&i.dir<4))
const maxScore = chart.reduce((total,i)=>total+(i.word ? 20*i.word.length : 150),0)
assert.equal(maxScore,13500)
let free=0
for (const event of chart) {
  if (event.word) {
    assert.match(event.word,/^[A-Z]+( [A-Z]+)+$/)
    assert.ok(event.word.length<=11&&event.word.endsWith(event.lastWord))
    const partial=createDuel([event])
    for(const ch of event.word.slice(0,-1)) partial.press(event.beat+3.999,ch)
    partial.press(event.beat+4,event.word.at(-1))
    assert.deepEqual([partial.score,partial.words,partial.good],[20*(event.word.length-1),0,1])
    for(const [j,letter] of [...event.word].entries()) {
      const score=full.score
      const seconds=.30+j*.20
      assert.ok(seconds<2.4)
      full.press(event.beat+seconds/.6,letter)
      assert.equal(full.score,score+20)
      assert.equal(full.feedback.grade,j===event.word.length-1?"Perfect":"Letter")
    }
    free=event.beat+4
  } else {
    for(const [axis,plus,minus] of [["x","D","A"],["z","S","W"]]) {
      const delta=event[axis]-full[axis]
      if (Math.abs(delta)<1e-7) continue
      full.move(free,delta>0?plus:minus,true)
      free+=Math.abs(delta)/108
      assert.ok(free<=event.beat,"Unreachable target at "+event.beat)
      full.clearMotion(free)
      near(full[axis],event[axis])
    }
    full.press(event.beat,keys[event.dir])
    free=event.beat
  }
  silent.advance(event.beat)
}
full.finish()
silent.finish()
jump.advance(160)
assert.deepEqual([full.perfect,full.maxCombo,full.words,full.accuracy],[86,86,12,100])
assert.deepEqual([full.score,full.bonus,full.rival],[maxScore,3700,Math.round(maxScore*.65)])
assert.equal(full.letters,chart.reduce((count,i)=>count+(i.word?.length || 0),0))
assert.deepEqual([silent.score,silent.miss,silent.rival],[0,86,full.rival])
assert.equal(JSON.stringify(jump.items),JSON.stringify(silent.items))
const empty=createDuel([])
empty.finish()
assert.deepEqual([empty.score,empty.accuracy],[0,0])
let seed=3253
function sample(n) {
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  return seed%n
}
for(let run=0;run<64;run++) {
  const sparse=createDuel(chart), dense=createDuel(chart)
  for(let tick=0;tick<1600;tick++) {
    const beat=tick/10
    dense.advance(beat)
    if(sample(17)<12) continue
    const key="JKL;WASD "[sample(9)]
    dense.press(beat,key)
    sparse.press(beat,key)
    assert.ok(dense.score>=0 && dense.score<=maxScore)
    assert.ok(dense.accuracy>=0 && dense.accuracy<=100)
    assert.ok(dense.combo<=dense.maxCombo && dense.maxCombo<=dense.good+dense.perfect)
  }
  dense.finish()
  sparse.finish()
  assert.equal(dense.miss+dense.perfect+dense.good,chart.length)
  assert.equal(dense.rival,full.rival)
  assert.equal(JSON.stringify(dense),JSON.stringify(sparse))
  const saved=JSON.stringify(dense)
  dense.finish()
  assert.equal(JSON.stringify(dense),saved)
}
console.log("PASS 6400 timing cases, 640 wrong keys, 171 distances, quarrel and pause locks, depth, reachability, 3 buffered passages, 120 characters at 5/s, partial timeouts, "+maxScore+" full run and 64 frame schedules")
