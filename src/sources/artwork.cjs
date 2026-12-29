'use strict'
// Local artwork checks. Network access needs --online on a builder that
// supports it. No checkout edits or visible applications. A successful
// verification checks both the shipped bytes and the release manifest.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const dep=id=>require(require.resolve(id,{paths:[__dirname,path.resolve(path.dirname(process.execPath),'..')]}))
const root=path.resolve(__dirname,'..')
const digest=b=>createHash('sha256').update(b).digest('hex')

function outside(directory){
 const name=path.resolve(directory)
 const parent=fs.realpathSync(path.dirname(name))
 const target=path.join(parent,path.basename(name))
 const rel=path.relative(fs.realpathSync(root),target)
 assert(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel),'Use a separate output directory outside the checkout')
 assert(!fs.lstatSync(target,{throwIfNoEntry:false}),'Choose a new output directory')
 return target
}
async function command(args,collection){
 const only=new Set(),targets=new Map()
 let verify=false,list=false,output=null,input=null
 const needsFiles=collection.some(g=>g.inputs?.length)
 const network=collection.some(g=>g.online)
 const usage='Use --list or [--only=name,name] '+(network?'(--input=MASTERS | --online) ':needsFiles?'--input=MASTERS ':'')+'(--verify | --output=NEW_FOLDER)'
 for(const a of args){
   if(a==='--verify'&&!verify)verify=true
   else if(a==='--list'&&!list)list=true
   else if(a.startsWith('--output=')&&a.length>9&&!output)output=outside(a.slice(9))
   else if(a==='--online'&&network&&!input)input=true
   else if(a.startsWith('--input=')&&a.length>8&&needsFiles&&!input)input=path.resolve(a.slice(8))
   else if(a.startsWith('--only=')&&!only.size){
     for(const name of a.slice(7).split(',')){
       assert(name&&!only.has(name)&&collection.some(g=>g.name===name),usage)
       only.add(name)
     }
   }else throw Error(usage)
 }
 assert(+verify + +!!output + +list===1&&!(list&&input),usage)
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'tools/assets.json'),'utf8')).game
 const pending=[]
 for(const item of collection){
    if(only.size&&!only.has(item.name))continue
    assert(Array.isArray(item.files)&&item.files.length)
    for(const filename of item.files){
      const r=manifest.find(q=>q.name==='data/'+filename)
      assert(r&&/^[\w-]+\.(?:webp|png|jpg|bin)$/.test(filename)&&!targets.has(filename),'Unknown or duplicate artwork '+filename)
      targets.set(filename,r)
    }
    if(list){
      const {name,files,inputs=[],requirements}=item
      console.log(JSON.stringify({name,files:files.map(f=>targets.get(f)),inputs,requirements}))
      continue
    }
    assert(!item.inputs?.length||input&&((input!==true)||item.online),usage)
    pending.push(item)
 }
 assert(targets.size,usage)
 if(list)return
 const results=new Map()
 for(const item of pending){
   const files=await item.build(input)
   assert.deepEqual(Object.keys(files).sort(),item.files.slice().sort(),item.name+' did not return the expected files')
   for(const [name,b] of Object.entries(files)){
     assert(Buffer.isBuffer(b)&&b.length>0,'Empty artwork '+name)
     const r=targets.get(name),match=b.length===r.bytes&&digest(b)===r.sha256
     console.log(name,b.length,digest(b),match?'matched':'different')
     if(verify)assert(match&&fs.readFileSync(path.join(root,r.name)).equals(b),
       'Review the inputs, local libraries, fonts and encoder for '+name+'. Nothing was written.')
     results.set(name,b)
   }
 }
 if(verify){console.log('Verified',results.size,'installed files in memory.');return}
 fs.mkdirSync(output)
 for(const [n,b] of results)fs.writeFileSync(path.join(output,n),b,{flag:'wx'})
 console.log('Review the results separately before changing the game.')
}
module.exports={dep,root,digest,command}
