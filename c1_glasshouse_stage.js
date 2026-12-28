function makeGlasshouse(canvas,hall,dancers,faces,cello,finale=false) {
  const ctx=canvas.getContext("2d",{alpha:false})
  const market=hall.id==="market"
  const galerie=hall.id==="galerie"
  const bridge=hall.id==="bridge"
  const observatory=hall.id==="observatory"
  const rematch=hall.id==="fracture"
  const opponent=lead=>finale?6:observatory?5:bridge?4:galerie?3:market?2:lead^1
  const ink="#211f23", ivory="#fffcf6", blue="#b9dfd9", ash="#585459"
  const tau=Math.PI*2
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  const laneX=d=>1160+d*120
  const serif='"Times New Roman",serif'
  const sans='"Segoe UI",sans-serif'
  const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches
  function txt(s,x,y,size,color=ivory,face="normal",track=0,align="center"){
    ctx.fillStyle=color
    ctx.font=face==="label"?"600 "+size+"px "+sans:face+" "+size+"px "+serif
    ctx.textAlign=align
    ctx.textBaseline="middle"
    ctx.letterSpacing=track+"px"
    ctx.fillText(s,x,y)
  }
  function box(x,y,w,h,c){
    ctx.fillStyle=c
    ctx.fillRect(x,y,w,h)
  }
  function stroke(x,y,u,v,c,w=1) {
    ctx.lineWidth=w
    ctx.strokeStyle=c
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.lineTo(u,v)
    ctx.stroke()
  }
  function ring(x,y,r,c,width=1,h=r,fill=false){
    ctx.beginPath()
    ctx.ellipse(x,y,r,h,0,0,tau)
    if(fill){ctx.fillStyle=c;ctx.fill()}
    else{ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()}
  }
  function star(x,y,r,col=ivory) {
    ctx.beginPath()
    for(let i=0;i<8;i++){
      let a=i*tau/8, radius=i%2?r*.3:r
      ctx.lineTo(x+Math.cos(a)*radius*.78,y+Math.sin(a)*radius)
    }
    ctx.closePath()
    ctx.fillStyle=col
    ctx.fill()
  }
  function glow(x,y,r,c){
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,c)
    g.addColorStop(1,"#ffffff00")
    box(x-r,y-r,r*2,r*2,g)
  }
  function specks(time,n){
    ctx.save()
    for(let i=0;i<n;i++){
      const d=(i*37%29)/29
      const px=(i*417.71+time*(7+17*d))%1660-30
      const py=(i*219.32+time*(19+35*d))%980-40
      const r=(.8+d*5)*(1+.5*Math.sin(time*2+i*7))
      ctx.globalAlpha=.25+.6*d
      if(i%4===0)star(px,py,r*1.4,ink)
      else star(px,py,r,ivory)
    }
    ctx.restore()
  }
  function petals(time) {
    const t=reduced?0:time
    ctx.save()
    for(let i=0;i<34;i++) {
      const layer=(i*23%31)/31
      const angle=t*(.89+.48*layer)+i*11.2
      const x=(i*262.71+43*Math.cos(angle)+t*(7+18*layer))%1660-30
      const y=(i*149.15+t*(43+39*layer)+10*Math.sin(angle))%935-26
      const size=6+layer*10
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(.6*angle+.45*Math.sin(angle*1.7))
      ctx.scale(.55+.45*Math.sin(angle*.92),1)
      ctx.beginPath()
      ctx.moveTo(0,size)
      ctx.bezierCurveTo(-size*.2,size*.2,-size*1.5,-size*1.1,size*.08,-size*.84)
      ctx.bezierCurveTo(size*1.62,-size*1.1,size*.5,size*.72,0,size)
      ctx.fillStyle=i%6?"#fffdf8ec":"#67616d86"
      ctx.fill()
      ctx.lineWidth=1.25
      ctx.strokeStyle="#675b617d"
      ctx.stroke()
      ctx.restore()
    }
    ctx.restore()
  }
  function letters(beat) {
    const time=reduced?0:beat
    for(let i=0;i<10;i++){
      const depth=(i*7%11)/11
      const a=i*2.25+time*(.23+.23*depth)
      const x=45+(i*385%1000)+Math.sin(a)*64
      const y=(i*239+time*(21+22*depth))%850+64
      const size=.4+.6*depth
      ctx.save()
      ctx.translate(x,y)
      ctx.rotate(.36*Math.sin(a*1.55)+i*.52)
      ctx.scale(size,size*(.82+.18*Math.cos(a)))
      ctx.globalAlpha=.42+.44*depth
      box(-21,-14,42,28,"#615552")
      box(-19,-12,38,24,"#fffdf6")
      for(const sign of [-1,1]){
        stroke(19*sign,11,0,-3,"#d0c3b2",1.4)
        stroke(19*sign,-11,0,3,"#938274",1.5)
      }
      ring(0,2,4.5,"#624344",1,4.5,true)
      star(0,2,3,"#ede0ce")
      ctx.restore()
    }
  }
  function grooves(beat){
    ctx.save()
    ctx.rotate(reduced?0:beat*tau/8)
    ring(0,0,106,ink,1,106,true)
    for(let r=45;r<104;r+=5)ring(0,0,r,r%2?"#99928d6d":"#ece9d979",1.25)
    for(const offset of [0,Math.PI]){
      ctx.beginPath()
      ctx.arc(0,0,75,offset,offset+.5)
      ctx.lineWidth=55
      ctx.strokeStyle="#faf6e629"
      ctx.stroke()
    }
    ring(0,0,42,"#286164",1,42,true)
    ring(0,0,37,blue,2)
    star(0,0,34,ivory)
    ring(0,0,6,ink,1,6,true)
    ctx.restore()
  }
  function gasFlame(x,y,size,t) {
    const flicker=reduced?0:Math.sin(t*tau*1.5)*.07+Math.sin(t*13)*.035
    glow(x,y-size*.49,size*1.74,"#85dcffe0")
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(size,size)
    for(const [width,height,color] of [[.36,1,"#2e637d"],[.27,.85,"#80dbfe"],[.15,.56,"#fffdf6"]]){
      ctx.beginPath()
      ctx.moveTo(0,0)
      ctx.bezierCurveTo(-width*1.48,-.06,-width,-.42,flicker,-height+flicker)
      ctx.bezierCurveTo(-flicker,-height*.61,width*2,-.25,0,0)
      ctx.fillStyle=color
      ctx.fill()
    }
    ctx.restore()
  }
  function bridgeLights(t,dx,dy,sx,sy) {
    for(const [x,y,size] of [[161,162,26],[1441,162,26],[500,340,11],[1099,340,11]]){
      gasFlame(dx+sx*x,dy+sy*(y+size*.5),size*sy,t+x*.1)
    }
  }
  function accompanist(beat){
    const x=602,y=665
    const phase=reduced?1:[0,1,2,3,2,1][Math.floor(Math.max(0,beat)*3)%6]
    ctx.save()
    ctx.translate(x,y)
    ring(0,-7,93,"#31203324",1,15,true)
    ring(0,-6,65,"#2d253332",1,10,true)
    ctx.save()
    ctx.scale(1,-.57)
    ctx.globalAlpha=.045
    ctx.drawImage(cello,0,phase*640,540,640,-113,-268,226,268)
    ctx.restore()
    ctx.drawImage(cello,0,phase*640,540,640,-113,-268,226,268)
    ctx.restore()
  }
  const reflections=new Map()
  function hatReflection(pose) {
    if(!reflections.has(pose)){
      const frame=document.createElement("canvas")
      frame.width=420
      frame.height=800
      const layer=frame.getContext("2d")
      layer.translate(210,800)
      layer.drawImage(dancers[0],0,pose*800,420,800,-210,-800,420,800)
      drawEmptySocket(layer,"dance",pose)
      reflections.set(pose,frame)
    }
    return reflections.get(pose)
  }
  function clockFace(time,x,y,r,past) {
    const dark="#393339",silver="#857865"
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(r/400,r/400)
    const face=ctx.createRadialGradient(0,0,90,0,0,420)
    face.addColorStop(0,"#fffefb")
    face.addColorStop(.8,"#f1eee8")
    face.addColorStop(1,"#d3cbbc")
    ring(0,0,400,face,1,400,true)
    for(const radius of [401,392,362,307,302,268,135])ring(0,0,radius,dark,radius===392?5:1.6)
    const hours=["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"]
    for(let i=0;i<60;i++){
      const a=i*tau/60
      ctx.save()
      ctx.rotate(a)
      stroke(0,-390,0,i%5?-378:-362,dark,i%5?1.5:4)
      if(i%5===0){
        txt(hours[i/5],0,-334,37,dark)
        star(0,-284,9,silver)
        stroke(0,-266,0,-138,"#92847252",1)
      }
      ctx.restore()
    }
    ctx.save()
    ctx.rotate(Math.sin(time*1.7)*.15)
    ctx.scale(1,.48)
    ring(0,0,259,silver,2)
    ctx.restore()
    ctx.save()
    ctx.rotate(.64)
    ctx.scale(.56,1)
    ring(0,0,264,silver,1.5)
    ctx.restore()
    stroke(0,52,0,-201,dark,11)
    star(0,-187,23,dark)
    ctx.rotate(past?tau/60:0)
    stroke(0,72,0,-302,dark,5)
    ring(0,-242,16,dark,4)
    star(0,-283,24,"#b5985e")
    ring(0,0,21,dark,1,21,true)
    ring(0,0,13,ivory,2.2)
    star(0,0,9,ivory)
    ctx.restore()
  }
  function curtain(time,chapter=1) {
    const t=reduced?0:time
    const drift=14*Math.sin(t*.28)
    if(finale){
      ctx.drawImage(hall,-400,-450,2400,1350)
    } else if(rematch){
      box(0,0,1600,108,ink)
      ctx.drawImage(hall,0,108,1600,900)
    } else if(market||galerie||bridge||observatory)ctx.drawImage(hall,-22+drift,0,1644,925)
    else ctx.drawImage(hall,-235+drift,-50,1910,1075)
    if(!rematch)box(0,0,1600,900,"#fffdf937")
    if(finale&&chapter===7)clockFace(t,810,510,379,document.getElementById("storyScene").dataset.pastMidnight==="true")
    specks(t,rematch?14:80)
    if(chapter===2)petals(t)
    if(chapter===3)letters(t*.56)
    if(bridge)bridgeLights(t,-22+drift,0,1644/1600,925/900)
  }
  function burst(x,y,p,pale) {
    if(p<0||p>1)return
    ctx.save()
    ctx.globalAlpha=(1-p)**1.5
    ring(x,y,44+p*90,pale?ivory:ash,2)
    if(!reduced)for(let j=0;j<16;j++){
      const a=tau*j/16
      const r=38+Math.sqrt(p)*(j%2?85:120)
      star(x+Math.cos(a)*r,y+Math.sin(a)*r+p*p*65,(5+j%5)*(1-p),j%3?ivory:blue)
    }
    ctx.restore()
  }
  function dial(x,y,r,words,beat,beats,labels=false) {
    ctx.save()
    ctx.translate(x,y)
    ring(0,0,r+5,"#e3dbca90")
    ring(0,0,r-6,"#e3dbca90")
    const ticks=words.length*5
    for(let i=0;i<ticks;i++) {
      const hit=i%5===0 && words[i/5].typed===words[i/5].word.length
      ctx.save()
      ctx.rotate(tau*i/ticks)
      if(i%5===0) {
        if(hit)glow(0,-r,21,"#adfbf3ac")
        star(0,-r,hit?13:8,hit?blue:"#a59c92")
        if(labels) {
          ctx.translate(0,-r+35)
          ctx.rotate(-tau*i/ticks)
          txt(words[i/5].lastWord,0,0,words.length>12?10:13,hit?blue:"#999598","label",1)
        }
      } else stroke(0,-r,0,-r+4,"#ffffff65")
      ctx.restore()
    }
    ctx.rotate(beat/beats*tau)
    stroke(0,6,0,-r*(labels?.63:.81),"#eee4d599",1.5)
    ring(0,0,4,ivory,1,4,true)
    ctx.restore()
  }
  function panel(x,w) {
    const g=ctx.createLinearGradient(0,100,0,900)
    g.addColorStop(0,"#16151aeb")
    g.addColorStop(.52,"#262429e6")
    g.addColorStop(1,"#161519fa")
    box(x,0,w,900,g)
    for(const b of [x+5,x+w-5])stroke(b,0,b,900,"#ede2d478")
  }
  const namesOfMoves=["Left","Reach","Dip","Right"]
  const strike=[1,4,3,2]
  const keys="JKL;"
  const center=1340
  const hitLine=678
  function project(x,z) {
    const f=1/(1/.54+((z+100)/200)*(1/.858-1/.54))
    const y=rematch?684+123*(f-.54)/.318:268+f*631
    return {x:(rematch?312:395)+x*1.62*f/.858,y,s:f}
  }
  function renderFigure(which,spot,pose) {
    const {x,y,s}=spot
    const image=dancers[which]
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(s,s)
    const spread=[1,2,3,6,9].includes(pose)?148:103
    ring(0,0,spread,"#211c2635",1,17,true)
    ring(0,0,spread*.82,"#211c2621",1,10,true)
    ctx.save()
    ctx.scale(1,-.65)
    ctx.globalAlpha=rematch ? .05 : .134
    if(finale&&which===0)ctx.drawImage(hatReflection(pose),-210,-800)
    else ctx.drawImage(image,0,pose*800,420,800,-210,-800,420,800)
    ctx.restore()
    ctx.drawImage(image,0,pose*800,420,800,-210,-800,420,800)
    if(finale&&which===0)drawEmptySocket(ctx,"dance",pose)
    ctx.restore()
  }
  function footpath(point,dest,color,dash) {
    ctx.save()
    ctx.setLineDash(dash)
    stroke(point.x,point.y,dest.x,dest.y,color,3)
    ctx.restore()
  }
  function rosette(at,beat,next,top) {
    const {x,y,s}=at
    const on=1-(beat%1)
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(s,s*.39)
    if(next) {
      ctx.setLineDash([11,12])
      ring(0,0,76,"#4b4a4f9e",4)
      ctx.setLineDash([])
      star(0,0,26,"#4b4a4fa8")
    } else if(!top) {
      ring(0,0,117,"#fcfcfbd8",1,117,true)
      ring(0,0,108,"#244445",1,108,true)
      ring(0,0,97,blue,4)
      ring(0,0,83,"#7ba9a3",2)
      ring(0,0,110+19*on,"#30606188",3)
      ctx.rotate(galerie||observatory?0:beat*tau/24)
      for(let i=0;i<12;i++){
        ctx.rotate(tau/12)
        if(observatory){
          if(i!==11)stroke(0,75,0,94,ivory,i%3===2?5:3)
        }else star(0,85,i%3?6:14,ivory)
      }
      star(0,0,77,"#bfe9e5")
      ctx.rotate(tau/8)
      star(0,0,60,ivory)
      if(galerie)grooves(beat)
    } else {
      for(const [r,c,w] of [[115,"#fff",6],[109,"#183c3f",4],[99,blue,4]]){
        ctx.beginPath()
        ctx.arc(0,0,r,.02,Math.PI-.02)
        ctx.lineWidth=w
        ctx.strokeStyle=c
        ctx.stroke()
      }
      ctx.scale(1,2.56)
      star(0,38,16,"#1a3b3e")
      star(0,38,10,ivory)
    }
    ctx.restore()
  }
  function pin(at,proximity,beat) {
    const seated=proximity===50
    const gap=seated?0:3+14*(1-proximity/50)
    ctx.save()
    ctx.translate(at.x,at.y+39*at.s)
    ctx.scale(at.s,at.s)
    if(seated&&!reduced)glow(0,0,42,"#ffedb1cf")
    ring(0,0,25,ink,1,23,true)
    ring(0,0,24,"#e5c593",2,22)
    const r=seated&&!reduced?19+3*(1-beat%1):19
    for(let i=0;i<4;i++){
      ctx.rotate(tau/4)
      ctx.fillStyle=i%2?ivory:"#ecc283"
      ctx.beginPath()
      ctx.moveTo(-4.5,-gap-4)
      ctx.lineTo(0,-gap-r)
      ctx.lineTo(4.5,-gap-4)
      ctx.lineTo(0,-gap+1)
      ctx.fill()
    }
    if(seated)star(0,0,9,"#fffbea")
    ctx.restore()
  }
  function dancePose(beat,action,walking) {
    const age=action&&action.beat<=beat?beat-action.beat:Infinity
    if(age<.61)return strike[action.dir]
    if(age<.8)return [7,5,9,7][action.dir]
    return walking?[8,6,7,6][Math.floor(beat*4)%4]:6
  }
  function rivalStep(beat,steps) {
    const index=steps.findLastIndex(step=>step.beat<=beat)
    const cue=steps[index]
    const next=steps[index+1]
    const from=cue??{beat:0,x:0,z:0}
    let x=from.x,z=from.z,walking=false
    if(next&&(next.x!==x||next.z!==z)) {
      const start=Math.max(from.beat+.61,next.beat-1.5)
      const t=smooth((beat-start)/(next.beat-start))
      walking=t>0&&t<1
      x+=(next.x-x)*t
      z+=(next.z-z)*t
    }
    const spot=project(0,z)
    spot.x=rematch?875-x*.46:865+x*.48
    const pose=dancePose(beat,cue,walking)
    return {spot,pose,age:cue?beat-cue.beat:Infinity}
  }
  function floor(beat,duel,lead,fb) {
    const player=project(duel.x,duel.z)
    const rival=rivalStep(beat,duel.steps)
    const pose=dancePose(beat,duel.action,duel.walking)
    const active=duel.target
    const upcoming=duel.nextTarget
    const goal=active&&project(active.x,active.z)
    if(goal){
      if(upcoming){
        const ghost=project(upcoming.x,upcoming.z)
        footpath(goal,ghost,"#3b3b404a",[4,8])
        rosette(ghost,beat,true,false)
      }
      rosette(goal,beat,false,false)
    }
    const drawRival=()=>{
      if(rival.age<.61&&!reduced) {
        const {x,y,s}=rival.spot
        const t=clamp(rival.age/.61)
        ctx.save()
        ctx.globalAlpha=.72*(1-t)
        const radius=s*(95+100*t)
        ring(x,y,radius,ink,3,radius*.2)
        ring(x,y,radius+6,ivory,3,radius*.2+2)
        ctx.restore()
      }
      renderFigure(opponent(lead),rival.spot,rival.pose)
    }
    const drawPlayer=()=>renderFigure(lead,player,pose)
    if(player.y>rival.spot.y){drawRival();drawPlayer()}
    else{drawPlayer();drawRival()}
    if(goal) {
      rosette(goal,beat,false,true)
      if(observatory)pin(goal,duel.proximity,beat)
      if(bridge)gasFlame(goal.x,goal.y-18,goal.s*64,beat)
      const d=Math.hypot(player.x-goal.x,player.y-goal.y)
      if(d>24) {
        footpath(player,goal,"#ffffffdd",[])
        footpath(player,goal,"#274c50",[7,5])
        ring(goal.x,goal.y,11,ink,1,11,true)
        star(goal.x,goal.y,9,ivory)
      }
    }
    ring(player.x,player.y,17,ivory,4,8)
    ring(player.x,player.y,15,"#254549",3,7)
    const took=fb&&beat-fb.beat
    if(fb&&took<1&&!duel.items[fb.index].word&&fb.grade!=="Miss"){
      const at=project(fb.x,fb.z)
      ctx.save()
      ctx.globalAlpha=1-took
      for(const r of [89,105]){
        const radius=(r+took*170)*at.s
        ring(at.x,at.y,radius,"#3a696d",3,radius*.25)
      }
      ctx.restore()
      if(!reduced)for(let j=0;j<13;j++){
        const a=tau*j/13
        const r=at.s*(80+took*110)
        star(at.x+Math.cos(a)*r,at.y+Math.sin(a)*r*.23-took*137,(1-took)*(j%2?12:9),j%2?"#35595c":ivory)
      }
    }
    if(active){
      const dx=active.x-duel.x,dz=active.z-duel.z
      const text=duel.proximity===50?"":[Math.abs(dz)>1?(dz<0?"W":"S"):"",Math.abs(dx)>1?(dx<0?"A":"D"):""].filter(Boolean).join(" + ")
      box(0,841,1080,59,"#19181cfa")
      txt("MOVE",67,868,16,ivory,"label",2)
      txt(text||"✦",153,869,text.length>1?22:30,blue,"label")
      stroke(214,854,214,883,"#ffffff44")
      txt("FLOOR",282,868,16,ivory,"label",2)
      box(341,865,216,6,"#ffffff39")
      box(341,865,216*duel.proximity/50,6,blue)
      txt("+"+duel.proximity,606,867,27,blue,"label")
      txt(" / 50",661,870,16,"#dfdcdf","label")
      stroke(713,854,713,883,"#ffffff44")
      txt(duel.combo+"   COMBO",887,868,20,ivory,"label",2)
    }
  }
  function timing(beat,duel,fb) {
    if(!fb||duel.items[fb.index].word)return
    const dt=beat-fb.beat
    if(dt<0||dt>1.1)return
    const hit=fb.grade!=="Miss"
    if(hit)burst(laneX(duel.items[fb.index].dir),hitLine,dt,true)
    ctx.save()
    ctx.globalAlpha=clamp((1.1-dt)*3)
    txt(fb.grade,center,818,44,hit?blue:"#ffc0b7","italic")
    if(hit)txt("+"+(fb.grade==="Perfect"?100:60)+"   /   FLOOR  +"+fb.bonus,center,858,17,ivory,"label",2)
    ctx.restore()
  }
  function changeCue(left,typing,preview) {
    const count=Math.ceil(left)
    const x=typing?1100:458,y=typing?132:735,w=typing?480:684,h=typing?157:130
    const cy=y+h/2,cx=x+w-78
    const face=typing?blue:ivory
    const shade=typing?"#244949":"#3e3834"
    box(x,y,w,h,face)
    ctx.strokeStyle=shade
    ctx.lineWidth=1.2
    ctx.strokeRect(x+6,y+6,w-12,h-12)
    for(const sx of [x+6,x+w-6])for(const sy of [y+6,y+h-6])star(sx,sy,6,shade)
    const main=typing?x+170:x+136
    txt(typing?"TYPING IN":"DANCE IN",main,cy-23,23,shade,"label",3)
    txt(preview,main,cy+22,typing?32:34,ink,"bold",1)
    if(!typing) {
      stroke(x+254,y+25,x+254,y+h-25,"#615b5559")
      txt("W A S D",x+319,cy-19,21,ink,"label")
      txt("J K L ;",x+319,cy+19,21,ink,"label")
      txt("Move",x+430,cy-18,25,shade,"italic")
      txt("Dance",x+430,cy+20,25,shade,"italic")
    }
    ring(cx,cy,44,ink,1,44,true)
    ring(cx,cy,50,shade+"68",2)
    ctx.beginPath()
    ctx.arc(cx,cy,50,-tau/4,tau*((reduced?count:left)/4-.25))
    ctx.lineWidth=4
    ctx.strokeStyle=shade
    ctx.stroke()
    txt(String(count),cx+1,cy-5,54,face,"bold")
    txt(count===1?"BEAT":"BEATS",cx,cy+23,13,face,"label",1)
  }
  function runways(beat,duel,fb,words) {
    panel(1080,520)
    if(beat>=duel.beats-3.35){
      dial(center,453,224,words,beat,duel.beats,true)
      txt("TypeDance",center,412,48,ivory,"italic")
      txt("-Minuit-!!",center,456,30,ivory,"italic")
      txt(duel.words+" / "+words.length,center,493,21,blue,"label",3)
      return
    }
    const pitch=160
    ctx.save()
    ctx.beginPath()
    ctx.rect(1091,116,498,622)
    ctx.clip()
    for(let i=0;i<5;i++)stroke(1100+120*i,116,1100+120*i,739,"#ffffff37")
    for(let n=Math.floor(beat);n<beat+4;n++){
      const y=hitLine-(n-beat)*pitch
      stroke(1100,y,1580,y,n%4?"#ffffff27":"#ffffff63")
      if(n%4===0)for(let x of [1100,1580])star(x,y,8)
    }
    const action=duel.action
    for(let d=0;d<4;d++){
      const x=laneX(d)
      const hot=action&&action.dir===d&&beat>=action.beat&&beat-action.beat<.55
      ring(x,hitLine,47,hot?blue:ivory,2.5)
      ring(x,hitLine,41,"#d5d3cf6e")
      if(hot)ring(x,hitLine,40,"#78aaa5aa",1,40,true)
      txt(keys[d],x,hitLine+(d===3?-4:2),d===3?55:45,hot?ivory:"#aaa7ab","bold")
    }
    for(const i of duel.steps){
      const db=i.beat-beat
      if(i.grade||db>3.8||db<-.33)continue
      const x=laneX(i.dir),y=hitLine-db*pitch
      const ready=Math.abs(db)<=(duel.hitWindow??.32)
      if(ready)glow(x,y,80,"#aff5ed77")
      ring(x,y,38,ready?blue:ivory,1,38,true)
      ring(x,y,34,ash,1.1)
      txt(keys[i.dir],x,y+(i.dir===3?-4:2),i.dir===3?54:45,ink,"bold")
    }
    ctx.restore()
    for(let d=0;d<4;d++)txt(namesOfMoves[d],laneX(d),758,26,ivory,"italic")
    if(beat<7.12) {
      if(beat<4) {
        txt(duel.song||"Steal the Day",center,245,(duel.song?.length>15?39:52),ivory,"italic")
        txt((duel.bpm||100)+" BPM    /    "+(duel.duration||"1:36"),center,303,18,blue,"label",3)
        txt(observatory?"Align the star pin":bridge?"Follow the blue flame":"Move to the star",center,381,32)
        txt("W   A   S   D",center,436,33,blue,"label")
        txt("J  K  L  ;   ·   Dance",center,515,25,ivory,"label")
      } else {
        txt(8-Math.floor(beat),center,245,84,ivory,"italic")
        txt("GET READY",center,314,17,blue,"label",3)
      }
    }
    const next=words.find(i=>i.beat>beat)
    if(next&&next.beat-beat<=4)changeCue(next.beat-beat,true,next.word)
    if(!fb?.grade||duel.items[fb.index].word) {
      const returning=words.some(i=>beat>=i.beat+4&&beat<i.beat+6)
      if(returning) {
        box(1100,792,480,78,ivory)
        txt("TAP ON THE RING",center,831,22,ink,"label",3)
        for(const x of [1155,1525])star(x,830,10,ink)
      }
    }
    timing(beat,duel,fb)
  }
  function rivalMouth(age) {
    if(age<0)return 0
    if(age>=2.35)return 3
    return [1,0,2,1,0,2,1,0,2,1,0,1][Math.floor(age*5)]
  }
  function callWords(line,age,x,y,size) {
    if(age<0) {
      for(let i=-1;i<=1;i++)star(x+i*33,y,7+(reduced?0:3*Math.sin(age*tau+i)),blue)
      return
    }
    const parts=("“"+line+"”").split(" ")
    ctx.save()
    ctx.font="italic "+size+"px "+serif
    ctx.letterSpacing="0px"
    const gap=ctx.measureText(" ").width
    const widths=parts.map(w=>ctx.measureText(w).width)
    const width=widths.reduce((n,w)=>n+w,0)+gap*(parts.length-1)
    let left=x-width/2
    for(const [i,word] of parts.entries()) {
      const t=reduced?1:clamp((age-.135*i)/.38)
      const last=i===parts.length-1
      const enter=1-(1-t)**3
      const drift=(1-enter)*(last?112:84)
      const lift=reduced?0:Math.sin(t*Math.PI)*10
      const w=widths[i]
      ctx.globalAlpha=enter
      txt(word,left+drift,y-lift,size,last?blue:ivory,"italic",0,"left")
      if(last) {
        const end=left+w*.91
        const trace=reduced?1:smooth((age-.135*i-.18)/.6)
        const edge=left+(end-left)*trace
        stroke(left,y+size*.59,edge,y+size*.59,blue,1.6)
        if(trace>0&&trace<1) {
          glow(edge,y+size*.59,22,"#c5fffab0")
          star(edge,y+size*.59,10,ivory)
        }
      }
      left+=w+gap
    }
    ctx.restore()
  }
  function earlyCall(beat,words,lead,names) {
    const v=words.find(w=>beat>=w.callBeat&&beat<w.beat)
    if(!v)return
    const age=beat-v.callBeat
    const enter=reduced?1:smooth(age/.24)
    ctx.save()
    ctx.beginPath()
    const ax=1080-390*enter,bx=1080-470*enter
    ctx.moveTo(ax,112)
    ctx.lineTo(1080,112)
    ctx.lineTo(1080,840)
    ctx.lineTo(bx,840)
    ctx.closePath()
    ctx.clip()
    box(610,112,470,728,ink)
    ctx.drawImage(hall,945,0,480,900,610,112,470,728)
    box(610,112,470,728,"#f9f8f364")
    ctx.save()
    ctx.translate(863,684)
    ctx.scale(-1.31,1.31)
    ctx.drawImage(faces[opponent(lead)],0,rivalMouth(age)*440,400,440,-200,-440,400,440)
    ctx.restore()
    box(610,638,470,202,"#1b1a1ef7")
    stroke(610,645,1080,645,ivory)
    txt(names[lead^1].toUpperCase()+"    /    QUARREL",859,689,16,blue,"label",3)
    callWords(v.call,age,859,754,42)
    stroke(ax+4,112,bx+4,840,ink,9)
    stroke(ax+9,112,bx+9,840,ivory,3)
    stroke(ax+14,112,bx+14,840,ink,1)
    ctx.restore()
  }
  function verse(beat,duel,lead,v,words,fb) {
    const age=beat-v.beat
    const won=v.typed===v.word.length
    const index=words.indexOf(v)
    const acting=v.typed>0
    const accent=fb&&duel.items[fb.index]===v?beat-fb.beat:100
    const mouth=won?3:!acting?0:accent<.38?1+v.typed%2:0
    const voice=beat-v.callBeat
    const call=rivalMouth(voice)
    for(let side of [0,1]) {
      if(side&&voice<0) {
        renderFigure(opponent(lead),{x:1380,y:803,s:.78},6)
        continue
      }
      const active=side?voice<2.35:acting
      const img=faces[side?opponent(lead):lead]
      const pose=side?call:mouth
      const scale=1.46+(active?.10:0)
      ctx.save()
      ctx.translate(side?1407:193,907)
      ctx.scale(side?-scale:scale,scale)
      ctx.drawImage(img,0,pose*440,400,440,-200,-440,400,440)
      if(finale&&!side&&lead===0)drawEmptySocket(ctx,"rap",pose)
      ctx.restore()
    }
    panel(434,732)
    txt("QUARREL   /   "+String(index+1).padStart(2,"0"),800,164,18,blue,"label",3)
    callWords(v.call,voice,800,228,50)
    if(duel.language==="ja"&&v.callJa&&voice>=0)txt(v.callJa.replace("僕／私",lead?"僕":"私"),800,272,20,blue,"normal")
    stroke(510,304,1090,304,"#ffffff66")
    star(800,304,10)
    const prompt=won?"COMPLETE":acting?"KEEP TYPING":"TYPE NOW"
    box(647,329,306,52,blue)
    txt(prompt,800,355,23,ink,"label",3)
    const full=v.word
    const increment=49
    const slip=fb?.grade==="Slip"&&accent<.27
    const shake=slip&&!reduced?Math.sin(accent*65)*6:0
    const y=464
    for(const [j,c] of [...full].entries()) {
      const x=800+shake+(j-(full.length-1)/2)*increment
      const typed=j<v.typed,current=j===v.typed
      const col=current?ink:typed?blue:ivory
      if(typed&&accent<.25&&j===v.typed-1)glow(x,y,38,"#8acabf90")
      if(current)box(x-increment*.48,y-34,increment*.96,67,slip?"#ffb7ae":ivory)
      if(c===" "){
        stroke(x-11,y+1,x-11,y+9,col,2.5)
        stroke(x-11,y+9,x+11,y+9,col,2.5)
        stroke(x+11,y+9,x+11,y+1,col,2.5)
      } else txt(c,x,y+2,increment*1.09,col,"bold")
      if(typed)stroke(x-increment*.42,y+32,x+increment*.42,y+32,blue,3)
    }
    if(duel.language==="ja"&&v.replyJa)txt(v.replyJa[lead],800,544,23,ivory,"normal")
    box(494,583,612,6,"#ffffff30")
    box(494,583,612*clamp(1-age/4),6,age>3.2&&!won?"#edc3b8":blue)
    txt((v.typed*20).toLocaleString("en-US")+" PTS",495,629,24,blue,"label",1,"left")
    txt(v.typed+" / "+full.length,800,629,22,ivory,"label")
    txt(((4-age)*60/(duel.bpm||100)).toFixed(1)+" s",1103,629,24,ivory,"label",0,"right")
    if(won) {
      burst(800,453,accent,true)
      txt("Quarrel complete",800,699,34,blue,"italic")
    } else if(slip)txt("Try that key again",800,696,26,"#ffb7ae","italic")
    else txt(full[v.typed]===" "?"SPACE":"20 PTS PER KEY   ·   INCLUDE SPACES",800,696,16,blue,"label",2)
    const next=words[index+1]
    if(next&&next.beat===v.beat+4) {
      txt("NEXT LINE",800,764,16,"#c9c5c8","label",3)
      txt(next.word,800,811,24,ivory,"label",1.7)
    } else {
      const first=duel.steps.find(i=>i.beat>=v.beat+4)
      if(first)changeCue(4-age,false,"FIRST   "+keys[first.dir])
    }
  }
  function hud(beat,duel,lead,names,words,v) {
    box(0,0,1600,113,"#18181bf5")
    stroke(0,108,1600,108,"#fffcf670")
    const score=s=>String(s).padStart(5,"0")
    for(let side of [0,1]){
      const x=side?1374:199
      txt(names[lead^side],x-48,43,39,ivory,"italic")
      txt(side?"RIVAL":"YOU",x+72,48,15,side?"#ddd8d3":blue,"label",2)
      txt(score(side?duel.rival:duel.score),x,83,25,ivory,"label",5)
    }
    const titleX=800
    const left=Math.max(0,Math.ceil((duel.beats-beat)*60/(duel.bpm||100)))
    txt(Math.floor(left/60)+":"+String(left%60).padStart(2,"0"),459,43,25,ivory,"label",2)
    txt(beat>=duel.beats-16?"FINALE":(duel.song||"Steal the Day").toUpperCase(),459,78,duel.song?.length>15?12:15,blue,"label",2)
    txt(v?"A – Z   +   SPACE":"W A S D   /   J K L ;",1117,43,21,ivory,"label",1)
    txt(v?"TYPE THE LINE":"MOVE    /    DANCE",1117,78,15,blue,"label",2)
    const modeColor=v?blue:ivory
    if(v)box(608,0,384,108,blue)
    for(const sign of [-1,1]){
      const x=titleX+sign*113
      stroke(x,40,x+sign*42,40,v?ink:ivory)
      star(x,40,8,v?ink:ivory)
    }
    txt(v?"Typing":"Dance",titleX,42,45,v?ink:modeColor,"italic")
    for(let i=0;i<words.length;i++) {
      const won=words[i].typed===words[i].word.length
      const x=titleX+(i-(words.length-1)/2)*(words.length>18?15:words.length>12?21:28)
      if(won&&!v)glow(x,84,18,"#adfbf368")
      const col=v?(won?ink:v===words[i]?ivory:words[i].grade?"#987670":"#799895"):(won?blue:words[i].grade?"#8d706f":"#79777a")
      star(x,84,won||v===words[i]?(words.length>18?8:words.length>12?9:12):words.length>18?5:7,col)
    }
    box(0,109,1600*clamp(beat/duel.beats),4,modeColor)
  }
  function perform(beat,duel,lead,names) {
    const fb=duel.feedback?.beat<=beat?duel.feedback:null
    const words=duel.verses
    const v=duel.verse
    const swing=reduced||v?0:Math.sin(beat*tau/16)
    const zoom=v?1.28:1.065+.01*swing
    if(finale){
      ctx.drawImage(hall,-400,-450,2400,1350)
    } else if(rematch){
      if(v)ctx.drawImage(hall,0,0,1600,900)
      else {
        box(0,0,1600,900,ink)
        ctx.drawImage(hall,140,0,1320,900,0,107,1080,736)
      }
    } else if(market||galerie||bridge||observatory){
      box(0,0,1600,110,ink)
      ctx.drawImage(hall,-18+7*swing,90,1640,815)
      if(!v){
        const trim=bridge||observatory?72:galerie?92:160
        ctx.drawImage(hall,trim,0,1600-trim*2,900,-10+6*swing,107,1104,795)
      }
    } else ctx.drawImage(hall,(v?800:540)-800*zoom+10*swing,650-650*zoom,1600*zoom,900*zoom)
    if(!rematch)box(0,0,1600,900,"#fffffc34")
    if(finale)clockFace(reduced?0:beat*.5,v?800:540,460,337,false)
    specks(reduced?0:beat*60/(duel.bpm||100),rematch?14:85)
    if(duel.stageNumber===2)petals(beat*60/duel.bpm)
    if(galerie&&!v)letters(beat)
    if(bridge&&!v)bridgeLights(beat,-10+6*swing-72*1104/1456,107,1104/1456,795/900)
    if(rematch&&!v)accompanist(beat)
    if(v)verse(beat,duel,lead,v,words,fb)
    else {
      floor(beat,duel,lead,fb)
      earlyCall(beat,words,lead,names)
      runways(beat,duel,fb,words)
    }
    hud(beat,duel,lead,names,words,v)
  }
  function teach(time,lead,example) {
    curtain(time)
    const {step,beat,position,goal,action,walking,spoken}=example
    if(step===2) {
      const talk=spoken!==null&&time-spoken<.38
      const pose=reduced||!talk?0:rivalMouth((time-spoken)*3)
      ctx.drawImage(faces[lead],0,440*pose,400,440,92,148,650,715)
      return
    }
    const player=project(position.x,position.z)
    const mark=goal&&project(goal.x,goal.z)
    if(mark){
      footpath(player,mark,ink,[5,8])
      rosette(mark,beat,false,false)
    }
    renderFigure(lead,player,dancePose(beat,action,walking))
    if(mark)rosette(mark,beat,false,true)
    ring(player.x,player.y,18,ivory,5,8)
    ring(player.x,player.y,16,"#254549",3,7)
  }
  return {curtain,perform,teach}
}
