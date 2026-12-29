'use strict'
// Shared by the optional offline pedestrian builders. No browser profiles,
// account details, raw input archives or copies of the game are required.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const argv=process.argv.slice(2)
const has=k=>argv.includes('--'+k)
const fetch=has('fetch'),list=has('list'),verify=has('verify')
const folder=argv.find(s=>s.startsWith('--input='))?.slice(8)
function options({extra=[],names=[],required=true}={}){
  for(const token of argv)if(!['--list','--fetch','--verify',...extra,...names].includes(token)&&
      !/^--input=.+/.test(token))throw Error('Unexpected option '+token)
  assert(argv.filter(s=>s.startsWith('--input=')).length<=1,'Choose one input directory')
  if(list){
    assert(argv.length===1,'Use --list by itself')
    return
  }
  assert(!fetch||!folder,'Choose local inputs or --fetch')
  if(required)assert(fetch||folder,'Choose --input="/path/to/materials" or --fetch. Use --list for the files and terms.')
}
const dep=id=>require(require.resolve(id,{paths:[__dirname,path.resolve(path.dirname(process.execPath),'..')]}))
function input(file){
 const p=path.resolve(folder,file)
 const entry=fs.statSync(p,{throwIfNoEntry:false})
 if(!entry?.isFile())throw Error('Please supply '+file+' in the input directory. Use --list for the names and terms.')
 return p
}
function remote(url,{head=false,range,max=28*1024*1024}={}){
 if(!fetch)throw Error('This operation needs a local file or explicit --fetch')
 const flags=['-fsSL','--proto','=https','--proto-redir','=https','--max-time','80','--retry','1']
 if(head)flags.push('-I')
 else flags.push('--max-filesize',String(max))
 if(range)flags.push('--range',range)
 return execFileSync(process.platform==='win32'?'curl.exe':'curl',[...flags,url],{maxBuffer:max,windowsHide:true})
}
// Only read the numerical array itself. Never execute an edited script.
function table(name){
 const src=fs.readFileSync(path.resolve(__dirname,'../parts/walkers.js'),'utf8')
 const at=src.indexOf('const '+name+'=')
 assert(at!==-1,'Missing '+name)
 const start=src.indexOf('[',at)
 assert(start!==-1,'Missing table '+name)
 let depth=0,end=start
 do{
    if(src[end]==='[')depth++
    else if(src[end]===']')depth--
    end++
 }while(depth&&end<src.length)
 assert(!depth,'Incomplete table '+name)
 return JSON.parse(src.slice(start,end).replace(/\/\/.*$/gm,'').replace(/,\s*\]/g,']'))
}
const digest=bytes=>require('node:crypto').createHash('sha256').update(bytes).digest('hex')
module.exports={argv,has,fetch,list,verify,folder,options,dep,input,remote,table,digest}
