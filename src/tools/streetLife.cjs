'use strict'
// This module contains only the packing logic and the browser adapter.
// Its inputs are eight exact, separately authorized files outside the checkout.
const assert = require('node:assert/strict')
const zlib = require('node:zlib')
const actors = ['tourerDriver.bin','tourerWardrobe.bin','cycle-head.bin']
const counts = {footwork:44, streetscape:14, powertrain:20, coachwork:26}
const names = [...actors,'soundstage.json',...Object.keys(counts).map(k=>k+'.ogg')]
const resource = 'data/street-life.bin'

// Runs in the game. One fetch for the whole cast and all four synchronized
// layers. BufferSource decoding detaches its input, so each read takes a slice.
// Do not prefetch on the title screen, export samples or expose an audio URL.
function installStreetLife(url, limits) {
  'use strict'
  let pending
  async function download(){
    const response = await fetch(url)
    if (!response.ok) throw Error('Street performance '+response.status)
    const decoded = response.body.pipeThrough(new DecompressionStream('gzip'))
    const bytes = await new Response(decoded).arrayBuffer()
    if(bytes.byteLength!==limits.at(-1))throw Error('Incomplete performance data')
    return bytes
  }
  async function part(i){
    if(!(i>=0 && i<limits.length-1))throw Error('Unknown performance layer')
    if(!pending)pending=download().catch(()=>download()).catch(e=>{pending=null;throw e})
    const bytes=await pending
    return bytes.slice(limits[i],limits[i+1])
  }
  const soundNames=['footwork','streetscape','powertrain','coachwork']
  window.CityStreetLife=Object.freeze({
    rig(name){return part(['tourerDriver','tourerWardrobe'].indexOf(name))},
    portrait(){return part(2)},
    async cues(){return JSON.parse(new TextDecoder().decode(await part(3)))},
    async decode(context,name){
      const layer=soundNames.indexOf(name)
      if(layer<0)throw Error('Unknown street sound')
      return context.decodeAudioData(await part(layer+4))
    }
  })
}
function pack(files, replaceOnce){
  const blocks=names.map(n=>files.get('data/'+n))
  assert(blocks.every(b=>Buffer.isBuffer(b)&&b.length))
  assert(!files.has(resource))
  for(const [i,tag] of ['NYD1','NYW1','NYC1'].entries())assert.equal(blocks[i].toString('ascii',0,4),tag)
  const cues=JSON.parse(blocks[3])
  assert.deepEqual(Object.keys(cues).sort(),Object.keys(counts).sort())
  for(const [i,[key,count]] of Object.entries(counts).entries()){
    assert.equal(Object.keys(cues[key]).length,count)
    assert.equal(blocks[i+4].toString('ascii',0,4),'OggS')
  }
  const offsets=[0]
  for(const b of blocks)offsets.push(offsets.at(-1)+b.length)
  const packed=zlib.gzipSync(Buffer.concat(blocks),{level:9})
  const roundTrip=zlib.gunzipSync(packed)
  for(const [i,b] of blocks.entries()){
    assert(b.equals(roundTrip.subarray(offsets[i],offsets[i+1])))
  }
  const edit=(name,from,to)=>{
    const code=files.get(name).toString()
    files.set(name,Buffer.from(replaceOnce(code,from,to)))
  }
  const section=(name,start,end,to)=>{
    const source=files.get(name).toString()
    const a=source.indexOf(start), b=source.indexOf(end,a+start.length)
    assert(a>=0&&b>a,'Review '+name+' before packing')
    edit(name,source.slice(a,b),to)
  }
  const driver='city/tourerDriver.js', rider='city/cyclePortrait.js', audio='city/recordings.js'
  section(driver,"const load=name=>fetch('data/'+name+'.bin')",'async function start(){',
     'const load=name=>window.CityStreetLife.rig(name)\n ')
  edit(driver,"if(base.status==='rejected')throw base.reason",
     "if(base.status==='rejected'){error=base.reason;closeFit(suit.value);return boot(null,null)}")
  section(rider,"fetch('data/cycle-head.bin')",'.then(buffer=>{','window.CityStreetLife.portrait()\n   ')
  section(audio,"fetch('data/soundstage.json')",".catch(()=>{recordError('index')",
     'window.CityStreetLife.cues()')
  section(audio,"const response=await fetch('data/'+name+'.ogg')",'const list=[]',
     'const buffer=await window.CityStreetLife.decode(ctx,name)\n   ')
  const boot=files.get('edition.js').toString()
  files.set('edition.js',Buffer.from(boot+'\n;('+installStreetLife.toString()+')('+
    JSON.stringify(resource)+','+JSON.stringify(offsets)+')\n'))
  for(const n of names)assert(files.delete('data/'+n))
  files.set(resource,packed)
  return {resource, actors:actors.length, banks:Object.keys(counts).length, cues:Object.values(counts).reduce((a,b)=>a+b,0)}
}
module.exports={pack,names,resource}
