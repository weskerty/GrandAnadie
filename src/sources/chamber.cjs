'use strict'
// Create a compact note bank for the live Carnegie Hall score. Requires
// ffmpeg and the unpacked Community Edition sample directory.
// Versilian Studios Chamber Orchestra 2 CE, CC0 1.0
// https://versilian-studios.com/vsco-community/
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
// Expected local collection VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e
const samples=require('./localSamples.cjs'),folder='Strings/'
let base
const violin=n=>'Solo Violin/Arco Vib/LLVln_ArcoVib_'+n+'_p.wav'
const viola=n=>'Viola Section/susvib/ViolaEns_susvib_'+n+'_v1_1.wav'
const cello=n=>'Cello Section/susvib/susvib_'+n+'_v1_1.wav'
const convert=(input,options)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error',...options,'pipe:1'],{windowsHide:true,input,maxBuffer:4194304})
async function take(file){
 const source=samples.wav(base,folder+file)
 const data=convert(source,['-i','pipe:0','-ac','1','-ar','24000','-f','f32le'])
 const pcm=new Float32Array(data.buffer,data.byteOffset,data.length/4)
 return pcm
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
// Raw stems remain in memory. Only the game's trimmed mono audio atlas
// (2.4 seconds per slot) is written to disk. The ensemble files use a
// different octave numbering from the violin files.
const files=[
 ...['C4','E4','G4','C5','E5','G5'].map(violin),
 ...['D2','G2','B2','D3','F3'].map(viola),
 ...['C1','E1','G1','B1','D2'].map(cello)]
const keys=[60,64,67,72,76,79,50,55,59,62,65,36,40,43,47,50]
const rate=24000,slot=rate*2.4
function prepare(pcm,index){
 const rms=[],step=480
 for(let i=0;i<pcm.length-step;i+=step){
   let power=0
   for(let j=i;j<i+step;j++)power+=pcm[j]*pcm[j]
   rms.push(Math.sqrt(power/step))
 }
 const median=a=>a.sort((x,y)=>x-y)[a.length>>1]
 const level=median(rms.slice(43,-78))
 let start=Math.max(0,rms.findIndex(x=>x>level*.67)-4)
 start=Math.min(start,99)
 const scale=.118/level,pad=new Float32Array(slot)
 let envelope=.93
 for(let i=0;i<slot;i++){
   const j=i+start*step
   const f=Math.floor(j/step),local=rms[f]||level
   envelope+=.00024*(Math.max(.54,Math.min(2.35,Math.pow(level/Math.max(.00005,local),.6)))-envelope)
   const fade=Math.min(1,i/426,(slot-i)/1380)
   const sample=scale*envelope*pcm[j]
   pad[i]=Math.tanh(sample)*fade
 }
 const notes=pitch(pad,keys[index]).slice(1,8)
 const note=median(notes.map(a=>a[0]))
 console.log(index,files[index].split('/').at(-1),keys[index],note,start*step/rate,level.toFixed(4))
 if(!Number.isFinite(note)||Math.abs(note-keys[index])>.8)throw Error('Check intonation of '+files[index])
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
 fs.writeFileSync(path.join(__dirname,'../data/chamber.ogg'),compressed)
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
