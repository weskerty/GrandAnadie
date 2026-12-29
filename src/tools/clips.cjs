'use strict'
// Basic local build contract, not a decoder. File signatures and cue ranges
// cannot establish permission, perceptual quality or byte-for-byte fidelity.
const assert=require('node:assert/strict')
// Durations are seconds from each shipped consumer. These minima keep
// a substitute from passing install and then being rejected at playback.
const minimum={
 'ticket-press':7.87,stage:99.984,piano:52.46,chamber:38.34,
 hydrant:7.052,hoops:9.23,rally:2.79,skates:4.11,
 'street-rain':.381,'commuter-rail':.381,'ferry-diesel':.381,'cycle-bell':.381
}
const minSeconds=name=>minimum[name.replace(/^data\//,'').replace(/\.ogg$/,'')]
// Check every Ogg page, including its body. An intact header alone
// should not let a truncated upload or a silent byte error through.
const table=new Uint32Array(256)
for(let i=0;i<table.length;i++){
 let v=i<<24
 for(let j=0;j<8;j++)v=(v<<1)^((v>>>31)*0x04c11db7)
 table[i]=v
}
function crc(b,start,end){
 let c=0
 for(let i=start;i<end;i++){
    const byte=i>=start+22&&i<start+26?0:b[i]
    c=(c<<8)^table[(c>>>24)^byte]
 }
 return c>>>0
}
function duration(b){
 let offset=0,samples=0,rate=0,skip=0,id,count=0,closed=false
 while(offset<b.length){
   assert(!closed&&b.length>=offset+27&&b.toString('ascii',offset,offset+4)==='OggS'&&b[offset+4]===0,'Expected a single Ogg stream')
   const serial=b.readUInt32LE(offset+14)
   const n=b[offset+26],body=offset+27+n
   assert(body<=b.length,'Truncated Ogg table')
   let next=body
   for(let i=0;i<n;i++)next+=b[offset+27+i]
   assert(next<=b.length,'Truncated Ogg page')
   assert(crc(b,offset,next)===b.readUInt32LE(offset+22),'Damaged Ogg page '+count)
   assert((b[offset+5]&2)===(count===0?2:0),'Expected one beginning of stream')
   if(!count){
     assert(next-body>=19,'Truncated Ogg identity')
     id=serial
     const marker=b.toString('ascii',body,body+8)
     if(marker==='OpusHead'){rate=48000;skip=b.readUInt16LE(body+10)}
     else{
       assert(b[body]===1&&marker.slice(1,7)==='vorbis','Use Ogg Opus or Vorbis')
       rate=b.readUInt32LE(body+12)
     }
   }
   assert(serial===id&&b.readUInt32LE(offset+18)===count++,'Unexpected Ogg sequence')
   samples=Number(b.readBigInt64LE(offset+6))
   closed=!!(b[offset+5]&4)
   offset=next
 }
 assert(closed&&rate>0&&Number.isSafeInteger(samples)&&samples>skip,'Incomplete Ogg recording')
 return (samples-skip)/rate
}
const isVoice=name=>name.endsWith('-voice.json')
const isBank=name=>name==='data/soundstage.json'
function cueNames(name,b){
 if(!isVoice(name)&&!isBank(name))return
 const rows=JSON.parse(b)
 if(isBank(name))return Object.fromEntries(Object.entries(rows).map(([id,x])=>[id,Object.keys(x).sort()]))
 const shape=row=>{
   if(row&&Number.isFinite(row.start))return '*'
   if(Array.isArray(row))return row.map(shape)
   assert(row&&typeof row==='object','Bad voice sheet '+name)
   return Object.fromEntries(Object.keys(row).sort().map(k=>[k,shape(row[k])]))
 }
 return shape(rows)
}
// city/recordings.js silently skips non-looping beds and treats every
// non-zero RPM as an engine layer, including cues from unrelated banks.
const beds=new Set('streetBusy streetQuiet crowd parkBirds trees water rub1 rub2 roll skid scrub'.split(' '))
function checkBed(name,cue,rates){
 const family=/^exhaust[1-6]$/.test(name)?'exhaust':/^(idle|motor[1-6])$/.test(name)?'motor':null
 const loop=family||beds.has(name)?1:0,rpm=cue[4]
 assert(cue[3]===loop,'Expected loop marker '+loop+' for '+name)
 if(!family){assert(rpm===0,'Expected zero RPM for '+name);return}
 assert(rpm>200&&rpm<15000,'Expected reference RPM between 200 and 15000 for '+name)
 assert(!rates[family].has(rpm),'Duplicate '+family+' RPM for '+name)
 rates[family].add(rpm)
}
function inspect(files,optional){
 const durations=new Map()
 for(const {name} of optional){
   if(!files.has(name)||!name.endsWith('.ogg'))continue
   try{
     const d=duration(files.get(name)),limit=minSeconds(name)
     if(limit)assert(d>=limit,'Recording must cover at least '+limit+' seconds')
     durations.set(name,d)
   }catch(e){throw Error(name+' / '+e.message)}
 }
 const fits=(id,a,t,tolerance)=>{
   assert(Number.isFinite(a)&&a>=0&&Number.isFinite(t)&&t>0,'Invalid cue for '+id)
   if(durations.has(id))assert(a+t<=durations.get(id)+tolerance,'Recording ends before the last cue in '+id)
 }
 for(const {name,keys} of optional){
   if(!keys||!files.has(name))continue
   const b=files.get(name)
   assert.deepEqual(cueNames(name,b),keys,'Cue layout mismatch in '+name)
   const rows=JSON.parse(b)
   if(isBank(name)){
     const rates={motor:new Set(),exhaust:new Set()}
     for(const [id,group] of Object.entries(rows)){
       for(const [event,cue] of Object.entries(group)){
         assert(Array.isArray(cue)&&cue.length===5&&cue.every(Number.isFinite),'Invalid effects format in '+id)
         assert(cue[2]>0,'Expected a positive RMS level in '+id)
         checkBed(event,cue,rates)
         fits('data/'+id+'.ogg',cue[0],cue[1],.0001)
       }
     }
   }else{
     const check=(row,id)=>{
       if(Number.isFinite(row.start)){
         assert(typeof row.text==='string'&&row.text.trim(),'Missing subtitle in '+id)
         if(id==='data/subway-voice.ogg')assert(row.duration>.05,'Train announcement too short')
         fits(id,row.start,row.duration,.001)
       }else for(const q of Object.values(row))check(q,id)
     }
     const stem=name.slice(0,-5)
     if(rows.f&&rows.m){
       check(rows.f,stem+'-f.ogg')
       check(rows.m,stem+'-m.ogg')
     }else check(rows,stem+'.ogg')
   }
 }
 return durations
}
module.exports={cueNames,duration,inspect,minSeconds}
