'use strict'
// Read only the given local collection. Never serve input WAVs from the game tree.
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..')
function inside(folder,item){
  const rel=path.relative(folder,item)
  return !path.isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+path.sep)
}
function collection(dir){
  if(!dir||dir.startsWith('--'))throw Error('Expected the unpacked local sample directory. See docs/audio.md.')
  const base=fs.realpathSync(dir)
  if(inside(root,base)||inside(base,root)||!fs.statSync(base).isDirectory())
    throw Error('Keep the unpacked sample library outside the project.')
  return base
}
function wav(base,file,limit=Infinity){
  if(!base)throw Error('Local collection missing')
  const input=fs.realpathSync(path.resolve(base,file))
  if(!inside(base,input)||!fs.statSync(input).isFile())throw Error('Invalid sample '+file)
  const fd=fs.openSync(input,'r')
  try{
    const n=Math.min(limit,fs.fstatSync(fd).size)
    if(n<44||n>64*1024*1024)throw Error('Unexpected sample length '+file)
    const b=Buffer.allocUnsafe(n)
    let pos=0
    while(pos<n){
      const read=fs.readSync(fd,b,pos,n-pos,null)
      if(!read)throw Error('Incomplete sample '+file)
      pos+=read
    }
    if(b.toString('ascii',0,4)!=='RIFF'||b.toString('ascii',8,12)!=='WAVE')
      throw Error('Expected a full WAV file, not a placeholder, for '+file)
    return b
  }finally{fs.closeSync(fd)}
}
module.exports={collection,wav}
