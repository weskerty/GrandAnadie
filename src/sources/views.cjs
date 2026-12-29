'use strict'
// Rebuild the six backgrounds and the single photo-album sheet directly
// from a running local source edition. No Maps services or external media.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const list=[
 ['soho','1','morning'],
 ['terminal','concourse','day'],
 ['square','times','rain'],
 ['sky','midtown-air','golden',[-115,-2420,313,-.576,-.014,38]],
 ['park','park-air','day',[-820,-7030,262,3.10,-.047,32]],
 ['harbor','harbor','golden',[-932,2485,32,.343,.105,44]]
]
const group=['menu','album','all']
const menu=list.map(([id,where,sky,flight])=>({name:'vista-'+id+'.webp',where,sky,flight,width:1664,height:936}))
const album={name:'photo-views.webp',width:1440,height:864,columns:5,rows:6}
const plan=which=>which==='menu'?menu:which==='album'?[album]:[...menu,album]
function options(which,draft=false){
  assert(group.includes(which),'Choose menu, album or all')
  const [width,height]=which==='album'?[864,432]:draft?[832,468]:[1664,936]
  return {width,height,query:'?quality=high&quickStart&noArrival&time=morning#1'}
}
// This function runs inside the local game. Capture the renderer directly.
// Only the one final background or contact sheet leaves the page.
async function scene({entry,album,draft}){
 const {renderer:r,k,cam}=window.walk
 if(!window.CityAssets||window.CityAssets.missing.length!==33)throw Error('Use the ordinary source edition without add-ons')
 const original=window.CityAssets
 if(original.driver||original.cycleHead||k.quality!=='high')throw Error('Check the source version and High quality')
 const gl=r.getContext()
 const frame=()=>new Promise(requestAnimationFrame)
 const sheet=document.createElement('canvas')
 sheet.width=draft?entry.width/2:entry.width
 sheet.height=draft?entry.height/2:entry.height
 const ctx=sheet.getContext('2d',{alpha:false})
 ctx.imageSmoothingQuality='high'
 const report=[]
 async function take(where,sky,flight,index){
   const time=sky==='rain'?'blue':['night','morning','golden','blue'].includes(sky)?sky:'day'
   const weather=sky==='rain'?'rain':sky==='mist'?'mist':'clear'
   const season=sky==='fall'?'autumn':sky==='spring'?'spring':'summer'
   if(flight)walk.fly(...flight)
   else if(!k.directory.jump(where))throw Error('Unknown camera '+where)
   k.conditions.set({time,weather,season,cycle:0})
   const start=performance.now()
   let settled=0,n=0
   do{
     await frame()
     if(gl.isContextLost())throw Error('Lost graphics context')
     n++
     settled=(k.prepare?.busy||k.world.pending()||!k.world.nearReady(k.flying?460:225))?0:settled+1
     if(performance.now()-start>90000)throw Error('Camera did not settle at '+where+' '+JSON.stringify([n,k.world.pending(),k.prepare?.busy,settled]))
   }while(settled<18||n<36)
   if(album){
     k.photo.shelf.update()
     const {current,matched,special}=k.photo.shelf
     if(current?.id!==where||!matched||!special)throw Error('Album view did not match '+where)
   }
   const columns=entry.columns||1,rows=entry.rows||1
   const w=sheet.width/columns,h=sheet.height/rows
   walk.draw(true)
   const canvas=r.domElement
   if(canvas.width<w||canvas.height<h||Math.abs(cam.aspect-w/h)>.01)
      throw Error('Set the correct viewport for '+where+' '+[canvas.width,canvas.height,w,h,cam.aspect])
   ctx.drawImage(canvas,(index%columns)*w,Math.floor(index/columns)*h,w,h)
   if(gl.getError()!==gl.NO_ERROR||walk.errors?.length)throw Error('Rendering error at '+where)
   report.push({where,time,weather,season,index,pose:walk.state().map(v=>+v.toFixed(4)),frames:n,ms:Math.round(performance.now()-start)})
 }
 if(album){
   const rows=[...k.photo.shelf.entries.values()]
   if(rows.length!==30)throw Error('Review album layout before updating')
   // Keep the order of the album file. Visit nearby cameras together.
   const order=[0,1,2,3,4,5,6,7,8,11,9,10,12,13,14,18,20,19,23,21,15,16,22,24,25,26,27,17,28,29]
   for(const index of order){
     const {id,sky}=rows[index]
     await take(id,sky,null,index)
   }
 }else await take(entry.where,entry.sky,entry.flight,0)
 const uri=sheet.toDataURL('image/webp',album ? .82 : .91)
 if(!uri.startsWith('data:image/webp;base64,'))throw Error('No WebP encoder')
 return {report,base64:uri.slice(uri.indexOf(',')+1),size:[sheet.width,sheet.height]}
}
async function render(page,which,draft=false,log=console.log){
 assert(which==='menu'||which==='album')
 const files=new Map()
 for(const entry of plan(which)){
   const {report,base64,size}=await page.evaluate(scene,{entry,album:which==='album',draft})
   const buf=Buffer.from(base64,'base64')
   assert(buf.length>10000&&buf.toString('ascii',8,12)==='WEBP','Check WebP output')
   log(entry.name,buf.length,size,report)
   files.set(entry.name,buf)
 }
 return files
}
async function build({which='all',port=8876,draft=false,log=console.log,channel='chrome'}){
 assert(Number.isSafeInteger(port)&&port>0&&port<=65535)
 assert(group.includes(which))
 const origin='http://127.0.0.1:'+port
 const {chromium}=require(require.resolve('playwright',{paths:[__dirname,path.resolve(path.dirname(process.execPath),'..')]}))
 const opened=await chromium.launch({channel:channel||undefined,headless:true,chromiumSandbox:true,args:['--enable-gpu']})
 const files=new Map()
 try{
   for(const selection of which==='all'?['menu','album']:[which]){
     const {query,width,height}=options(selection,draft)
     const page=await opened.newPage({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block'})
     const errors=[]
     page.on('pageerror',e=>errors.push(e.message))
     page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname])})
     await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
     await page.goto(origin+'/'+query,{waitUntil:'domcontentloaded',timeout:90000})
     await page.waitForFunction(()=>!!window.walk,null,{timeout:240000})
     const results=await render(page,selection,draft,log)
     assert.deepEqual(errors,[],'Review local game errors '+JSON.stringify(errors.slice(0,4)))
     for(const [name,b] of results)files.set(name,b)
     await page.close()
   }
 }finally{await opened.close()}
 return files
}
function output(value){
 const folder=path.resolve(value)
 assert(value&&!fs.existsSync(folder),'Choose a new folder with an existing parent')
 const root=fs.realpathSync(path.resolve(__dirname,'..'))
 const parent=fs.realpathSync(path.dirname(folder))
 const rel=path.relative(root,parent)
 assert(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Keep new captures outside the source edition')
 return folder
}
async function command(args){
 const help='Use --list or (--check | --output=NEW_FOLDER) [--group=menu|album|all] [--port=8876]'
 if(!args.length||args[0]==='--help'){console.log(help);return}
 const opt={which:'all'}
 let check=false,dst
 for(const arg of args){
   if(arg==='--list'&&args.length===1){console.log(JSON.stringify(plan('all'),null,2));return}
   else if(arg.startsWith('--group='))opt.which=arg.slice(8)
   else if(/^--port=\d+$/.test(arg))opt.port=Number(arg.slice(7))
   else if(arg.startsWith('--output=')&&!dst)dst=output(arg.slice(9))
   else if(arg==='--check')check=true
   else throw Error(help)
 }
 assert(check!==!!dst,help)
 const files=await build(opt)
 if(check){console.log('Checked '+files.size+' images in memory. No files written.');return}
 // No scratch frames and no automatic replacement of checked-in files.
 assert.equal(output(dst),dst)
 fs.mkdirSync(dst)
 for(const [name,b] of files)fs.writeFileSync(path.join(dst,name),b,{flag:'wx'})
 console.log('Review '+files.size+' rendered images in '+dst)
}
if(require.main===module)command(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
module.exports={options,plan,render,build}
