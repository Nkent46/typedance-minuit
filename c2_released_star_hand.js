const danceSockets=[[176.5,228,10],[155.5,296.5,11],[146,242,11],[145.5,289.5,11],[146,173,10],[125,190.5,11],[156.5,209.5,10],[144.5,239.5,10],[153.5,198,10],[192.5,362.5,11],[163,234,10],[149.5,257,10]]
function drawEmptySocket(ctx,kind,pose,w=480) {
  const dance=kind==="dance",talk=kind==="talk"
  const pin=dance?danceSockets[pose]:talk?[117.5,166.5,24]:kind==="rap"?[93,159.5,24]:null
  if(!pin)return
  const [x,y,r]=pin
  ctx.save()
  if(talk)ctx.scale(w/480,w/480)
  ctx.translate(x-(talk?240:dance?210:200),y-(talk?0:dance?800:440))
  if(dance&&pose===4){
    ctx.beginPath()
    ctx.moveTo(-3,-12)
    ctx.lineTo(12,-12)
    ctx.lineTo(6,12)
    ctx.lineTo(-3,-7)
    ctx.clip()
  }
  ctx.scale(r/24,r/24)
  ctx.rotate(-.2)
  ctx.beginPath()
  ctx.ellipse(0,0,22,24,0,0,Math.PI*2)
  ctx.clip()
  const cloth=document.getElementById(talk?"lucTalk":"lucRap")
  ctx.drawImage(cloth,talk?105:31,talk?91:165,46,50,-23,-25,46,50)
  if(talk||dance){
    const seam=ctx.createLinearGradient(-16,-8,16,8)
    seam.addColorStop(0,"#231d2100")
    seam.addColorStop(1,"#231d215e")
    ctx.fillStyle=seam
    ctx.fillRect(-23,-25,46,50)
  }
  const stud=ctx.createRadialGradient(-2,-3,1,0,0,10)
  stud.addColorStop(0,"#6c615e")
  stud.addColorStop(.55,"#403639")
  stud.addColorStop(.72,"#2a2325")
  stud.addColorStop(.85,"#6a5c5a")
  stud.addColorStop(1,"#30282a")
  ctx.fillStyle=stud
  ctx.beginPath()
  ctx.arc(0,0,10,0,Math.PI*2)
  ctx.fill()
  ctx.restore()
}
