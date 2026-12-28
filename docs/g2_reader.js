const languages=document.querySelectorAll("[data-locale]")
const labels=["alt","aria-label"]
const phrases=Array.from(document.querySelectorAll("[data-en]"),node=>[node,...node.childNodes])
const attributes=Array.from(document.querySelectorAll("[data-alt],[data-label]"),node=>{
  const name=labels[Number(node.hasAttribute("data-label"))]
  return [node,name,node.getAttribute(name),node.dataset.alt||node.dataset.label]
})
function setGuideLanguage(lang){
  const english=lang==="en"
  document.documentElement.lang=lang
  document.title=english?"Player’s guide | TypeDance -Minuit-!!":"操作ガイド｜TypeDance -Minuit-!!"
  for(const [node,...original] of phrases){
    if(english)node.textContent=node.dataset.en
    else node.replaceChildren(...original)
  }
  for(const [node,key,ja,en] of attributes)node.setAttribute(key,english?en:ja)
  for(const option of languages)option.setAttribute("aria-pressed",String(option.dataset.locale===lang))
  document.getElementById("tutorial").src="images/tutorial-"+lang+".png"
}
for(const option of languages)option.onclick=()=>setGuideLanguage(option.dataset.locale)
if(new URLSearchParams(location.search).get("lang")==="en")setGuideLanguage("en")

const viewer=document.getElementById("viewer")
const fullImage=viewer.querySelector("img")
const scaleView=document.getElementById("scaleView")
function setScale(native){
  viewer.classList.toggle("native",native)
  scaleView.setAttribute("aria-pressed",String(native))
  const pane=fullImage.parentElement
  const focus=fullImage.src.includes("tutorial-") ? 0.75 : fullImage.src.endsWith("dance.png") ? 0.83 : 0.5
  pane.scrollTo(pane.scrollWidth*focus-pane.clientWidth/2,(pane.scrollHeight-pane.clientHeight)/2)
}
scaleView.onclick=()=>setScale(!viewer.classList.contains("native"))
for(const frame of document.querySelectorAll(".shot")){
  frame.onclick=()=>{
    const picture=frame.querySelector("img")
    fullImage.src=picture.src
    fullImage.alt=picture.alt
    viewer.setAttribute("aria-label",picture.alt)
    viewer.showModal()
    setScale(false)
  }
}
viewer.onclick=event=>{if(event.target===viewer)viewer.close()}
