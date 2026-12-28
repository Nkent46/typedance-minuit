const fs=require("node:fs")
const path=require("node:path")
const {execFileSync}=require("node:child_process")
const assert=require("node:assert/strict")
const mime={mp3:"audio/mpeg",gif:"image/gif",webp:"image/webp"}
const docs=["README.txt","LICENSE.txt","STREAMING.txt"]
const types=file=>path.extname(file).slice(1)
const read=file=>fs.readFileSync(path.join(__dirname,file),"utf8")
const escapeText=s=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")
function build(output){
  const root=path.join(output,"Original")
  fs.mkdirSync(root,{recursive:true})
  let html=read("index.html")
    .replace(/<link rel="stylesheet" href="([\w.-]+\.css)">/g,(_,f)=>"<style>"+read(f)+"</style>")
    .replace(/<script src="([\w.-]+\.js)"><\/script>/g,(_,f)=>"<script>\n"+read(f)+"\n</script>")
  const notices=docs.map(f=>{
    const content=read(f).trim()+"\n"
    fs.writeFileSync(path.join(root,f),"\ufeff"+content.replace(/\r?\n/g,"\r\n"))
    return '<template data-notice="'+f+'">'+escapeText(content)+'</template>'
  })
  html=html.replace("</body>",()=>notices.join("\n")+"\n</body>")
  const pattern=/src="assets\/([\w.-]+\.(?:webp|gif|mp3))"/g
  const sources=[...new Set(Array.from(html.matchAll(pattern),m=>m[1]))]
  const encoded=new Map()
  const sizes={}
  for(const file of sources){
    const type=types(file)
    const bytes=fs.readFileSync(path.join(__dirname,"assets",file))
    sizes[type]=(sizes[type]||0)+bytes.length
    encoded.set(file,"data:"+mime[type]+";base64,"+bytes.toString("base64"))
  }
  assert.equal(sources.filter(f=>types(f)==="mp3").length,7)
  assert.equal(sources.length,50)
  html=html.replace(pattern,(_,f)=>'src="'+encoded.get(f)+'"')
  assert.doesNotMatch(html,/<(?:img|audio|script|link)\b[^>]*\s(?:src|href)="(?!data:)/i)
  fs.writeFileSync(path.join(root,"index.html"),html)
  const zip=path.join(output,"TypeDance-Minuit.zip")
  execFileSync(process.env.PYTHON||"python",["-m","zipfile","-c",zip,"index.html",...docs],{cwd:root,windowsHide:true})
  console.log(sizes,Buffer.byteLength(html),fs.statSync(zip).size)
}
function run(){
  if(!process.argv[2])throw Error("Usage: node r1_offline_release.cjs OUTPUT_DIRECTORY")
  const output=path.resolve(process.argv[2])
  build(output)
}
run()
