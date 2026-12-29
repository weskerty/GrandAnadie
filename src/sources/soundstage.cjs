'use strict'
// Keep construction notes and source paths offline. Only the compact cue
// sheet and four edited, synchronised soundtracks ship with the game.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n))
const names=['footwork','coachwork','powertrain','streetscape']
const all=new Set(),files={}
let bytes=0,seconds=0
for(const bank of names){
 if(process.argv.includes('--partial')&&!fs.existsSync(path.join(root,'sources',bank+'.json')))continue
 const d=JSON.parse(read('sources/'+bank+'.json'))
 const raw=read('data/'+bank+'.ogg')
 assert.equal(raw.toString('ascii',0,4),'OggS')
 bytes+=raw.length
 const clips=files[bank]={}
 let t=0
 for(const [id,q] of Object.entries(d.clips).sort((a,b)=>a[1].start-b[1].start)){
    const name=bank==='footwork'?id.replace(/^metal/,'stepMetal'):id
    assert(!all.has(name)&&/^[a-z][a-z0-9]+$/i.test(name),name)
    all.add(name)
    assert(q.start>=t+.02&&q.duration>.02&&q.rms>0&&q.rms<1,name+' '+JSON.stringify(q))
    if(q.rpm)assert(q.loop&&q.rpm>200&&q.rpm<15000,name)
    t=q.start+q.duration
    clips[name]=[q.start,q.duration,q.rms,+!!q.loop,q.rpm||0]
    seconds+=q.duration
 }
}
const lean=JSON.stringify(files)+'\n'
if(process.argv.includes('--check'))assert.equal(read('data/soundstage.json').toString(),lean,'Run node sources/soundstage.cjs')
else fs.writeFileSync(path.join(root,'data/soundstage.json'),lean)
console.log('PASS',Object.keys(files).length,'audio banks',all.size,'cues',seconds.toFixed(2),'seconds',bytes,'compressed bytes')
