'use strict'
// Versilian Community Sample Library, JH Piano. VCSL is CC0 1.0.
// https://github.com/sgossner/VCSL
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
// Expected local collection VCSL/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e
const samples=require('./localSamples.cjs'),folder='Chordophones/Zithers/Grand Piano, Steinway B/Sus/'
let base
const convert=(input,options)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error',...options,'pipe:1'],{windowsHide:true,input,maxBuffer:7000000})

const keys=[36,40,44,48,52,56,60,64,68,72,76,80,84,88]
const rate=24000,slot=rate*3.75
const files=keys.map(key=>{
 const c=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][key%12]+(Math.floor(key/12)-1)
 return 'JHPiano_Sus_Close_'+c+'_vl2_rr1.wav'
})
async function take(file){
 const source=samples.wav(base,folder+file,1200000)
 // The local prefix can end mid-frame. Trim the RIFF and payload lengths.
 const body=source.indexOf('data')+8
 if(body<8||source.toString('ascii',0,4)!=='RIFF')throw Error('Expected RIFF')
 const size=Math.floor((source.length-body)/6)*6
 source.writeUInt32LE(size+body-8,4);source.writeUInt32LE(size,body-4)
 const data=convert(source.subarray(0,size+body),['-i','pipe:0','-ac','1','-ar','24000','-t','4.2','-f','f32le'])
 return new Float32Array(data.buffer,data.byteOffset,data.length/4)
}
function pitch(a,key){
 const lag=24000/(440*2**((key-69)/12))
 const out=[]
 for(let i=2400;i<Math.min(a.length-6240,87700);i+=6540){
  let best=.166,max=-1,vol=0
  for(let j=0;j<5200;j+=2)vol+=a[i+j]**2
  let prev=0,older=0
  for(let k=Math.floor(lag*.938)-1;k<=Math.ceil(lag*1.067)+1;k++){
   let d=0,mag=0
   for(let j=0;j<5200;j+=3){d+=a[i+j]*a[i+j+k];mag+=a[i+j]**2+a[i+j+k]**2}
   const c=2*d/mag
   if(prev>=older&&prev>c&&prev>best){best=prev;max=k-1;}older=prev;prev=c
  }
  out.push([+(69+12*Math.log2(24000/max/440)).toFixed(1),+Math.sqrt(vol/2600).toFixed(4)])
 }
 return out
}

function prepare(pcm,index){
 const pad=new Float32Array(slot)
 let peak=0,sum=0
 for(let i=0;i<6240;i++){peak=Math.max(peak,Math.abs(pcm[i]));sum+=pcm[i]*pcm[i]}
 const rms=Math.sqrt(sum/6240)
 if(!Number.isFinite(rms)||rms<.0004)throw Error('Silent '+files[index])
 const start=Math.max(0,pcm.findIndex(v=>Math.abs(v)>.068*peak)-104)
 const scale=Math.min(.153/rms,1.317/peak)
 for(let i=0;i<slot;i++){
   const f=Math.min(1,i/38,(slot-i)/4959)
   pad[i]=Math.tanh(scale*(pcm[i+start]||0))*f
 }
 const notes=pitch(pad,keys[index]).slice(0,6).map(a=>a[0]).filter(Number.isFinite).sort((a,b)=>a-b)
 const note=notes[notes.length>>1]
 console.log(index,files[index],keys[index],note,(start/rate).toFixed(3),rms.toFixed(4))
 if(!Number.isFinite(note)||Math.abs(note-keys[index])>.82)throw Error('Check intonation of '+files[index])
 return pad
}
async function run(){
 if(process.argv[2]==='--list'){for(const file of files)console.log(folder+file);return}
 base=samples.collection(process.argv[2])
 const data=new Float32Array(files.length*slot)
 for(let i=0;i<files.length;i+=2){
   const rows=await Promise.all(files.slice(i,i+2).map(async(file,j)=>{
     for(let a=0;a<3;a++){
       try{return prepare(await take(file),i+j)}
       catch(e){if(a===2||e.message.includes('intonation'))throw e}
     }
   }))
   rows.forEach((pcm,j)=>data.set(pcm,(i+j)*slot))
 }
 const compressed=convert(Buffer.from(data.buffer),['-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-c:a','libopus','-b:a','64k','-vbr','on','-application','audio','-f','ogg'])
 const decoded=convert(compressed,['-i','pipe:0','-ac','1','-ar','24000','-f','f32le'])
 if(Math.abs(decoded.length-data.byteLength)>256)throw Error('Incorrect playback duration')
 console.log('Decoded '+decoded.length/(rate*4)+' seconds. Packed '+compressed.length+' bytes')
 fs.writeFileSync(path.join(__dirname,'../data/piano.ogg'),compressed)
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
