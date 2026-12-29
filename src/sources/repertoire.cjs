'use strict'
// Versilian Community Sample Library, TX81Z and percussion. VCSL is CC0 1.0.
// https://github.com/sgossner/VCSL
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
// Expected local collection VCSL/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e
const samples=require('./localSamples.cjs'),folder=''
let base
const convert=(input,options)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error',...options,'pipe:1'],{windowsHide:true,input,maxBuffer:14500000})

const keys=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,40,44,48,52,56,60,64,68,72,76,80,84],rate=24000,slot=rate*2
const files=[
 "Membranophones/Struck Membranophones/Bass Drum 1/BDrumNew_hit_v5_rr1_Sum.wav",
 "Membranophones/Struck Membranophones/Snare Drum, Modern 1/Snare2_HitSN_v5_rr1_Mid.wav",
 "Membranophones/Struck Membranophones/Snare Drum, Modern 1/Snare2_HitNS_v4_rr1_Mid.wav",
 "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v2_rr1_Mid.wav",
 "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitC_v3_rr2_Mid.wav",
 "Idiophones/Struck Idiophones/Hi-Hat Cymbal/HiHat_HitO_rr2_Mid.wav",
 "Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_hit_stick_mp1.wav",
 "Idiophones/Struck Idiophones/Claves/Claves1_Hit_v2_rr1_Mid.wav",
 "Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerHighFaster_Down_rr1.wav",
 "Membranophones/Struck Membranophones/Conga/Conga_HitN_v2_rr1_Sum.wav",
 "Membranophones/Struck Membranophones/Conga/Conga_HitFM_v2_rr1_Sum.wav",
 "Membranophones/Struck Membranophones/Conga/Tumba_HitN_v3_rr1_Sum.wav",
 "Membranophones/Struck Membranophones/Conga/Quinto_HitN_v2_rr1_Sum.wav",
 "Membranophones/Struck Membranophones/Bongos/BongoH_Hit1_v2_rr1_Mid.wav",
 "Membranophones/Struck Membranophones/Bongos/BongoL_Hit1_v2_rr1_Mid.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_E2_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_G#2_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_C3_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_E3_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_G#3_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_C4_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_E4_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_G#4_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_C5_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_E5_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_G#5_vl2.wav",
 "Electrophones/TX81Z/FM Piano/FMPiano_C6_vl2.wav"
]
async function take(file){
 const source=samples.wav(base,folder+file,722000)
 // The local prefix can end mid-frame. Trim the RIFF and payload lengths.
 const body=source.indexOf('data')+8
 if(body<8||source.toString('ascii',0,4)!=='RIFF')throw Error('Expected RIFF')
 const stride=source.readUInt16LE(source.indexOf('fmt ')+20)
 const size=Math.floor((source.length-body)/stride)*stride
 source.writeUInt32LE(size+body-8,4);source.writeUInt32LE(size,body-4)
 const data=convert(source.subarray(0,size+body),['-i','pipe:0','-ac','1','-ar','24000','-f','f32le'])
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
 for(let i=0;i<Math.min(6240,pcm.length);i++){peak=Math.max(peak,Math.abs(pcm[i]));sum+=pcm[i]*pcm[i]}
 const rms=Math.sqrt(sum/6240)
 if(!Number.isFinite(rms)||rms<.0004)throw Error('Silent '+files[index])
 const start=Math.max(0,pcm.findIndex(v=>Math.abs(v)>.068*peak)-104)
 const scale=Math.min(.153/rms,1.184/peak)
 for(let i=0;i<slot;i++){
   const f=Math.min(1,i/38,(slot-i)/4959)
   pad[i]=Math.tanh(scale*(pcm[i+start]||0))*f
 }
 if(!keys[index]){
   console.log(index,files[index].split('/').at(-1),(start/rate).toFixed(3),rms.toFixed(4))
   return pad
 }
 const notes=pitch(pad,keys[index]).slice(0,6).map(a=>a[0]).filter(Number.isFinite).sort((a,b)=>a-b)
 const note=notes[notes.length>>1]
 console.log(index,files[index],keys[index],note,(start/rate).toFixed(3),rms.toFixed(4))
 if(!Number.isFinite(note)||Math.abs(note-keys[index])>.82)throw Error('Check intonation of '+files[index])
 return pad
}
// Four semitones per root. Render the extra voices off the audio
// thread at build time. No oscillators or convolvers run between shows.
const instruments=[['bass',28,7],['clean',48,9],['chorus',56,7]]
function synthetic(voice,key){
 const w=2*Math.PI*440*2**((key-69)/12)/rate
 const pcm=new Float32Array(slot)
 const {exp,sin,cos,PI,min,max,abs,sqrt}=Math
 const bass=voice==='bass',choir=voice==='chorus'
 const partials=bass?19:23
 // Stagger the oscillators, with a slight initial pitch fall. The
 // vocal pad is a three-part wordless vowel with two formant bands.
 for(let h=1;h<partials&&w*h<PI*.91;h++){
   const pitch=h*w*rate/(2*PI)
   const detune=choir?1:sqrt(1+.000061*h*h)
   const gain=choir?(1.21*exp(-(((pitch-679)/314)**2))+.68*exp(-(((pitch-1201)/227)**2))+
          .42*exp(-(((pitch-2637)/395)**2))+.32)/h**.88:
     sin(h*PI*(bass?.214:.144))*cos(h*PI*(bass?.124:.074))*exp(-.062*h)/(h**.934)
   const skew=choir?.13:.06,phase=sin(key*.307+h*.741)*skew
   let p=phase
   const freq=w*h*detune
   for(let i=0;i<slot;i++){
     const t=i/rate
     if(choir){
       p+=freq*(1-.017*exp(-t*34)+.0048*sin(33*t+h*.029)*min(t*4,1))
       pcm[i]+=gain*(sin(p)+.563*sin(p*1.0049+.95)+.432*sin(p*.995-1.2))
     }else{
       p+=freq*(1+.0047*exp(-t*43))
       pcm[i]+=gain*exp(-t*(bass?.777+.38*h:.975+.181*h))*
          (sin(p)+.242*sin(p*1.0027+.038*h))
     }
   }
 }
 let mean=0,seed=Math.imul(key,563999)
 for(let i=0;i<slot;i++){
   const t=i/rate
   seed=Math.imul(seed,1664525)+1013904223|0
   const noise=seed/2147483648
   const volume=choir?min(1,t/.065)*min(1,(2-t)/.367)*(.837-.063*cos(10*t)):
     min(1,t/.0027)*min(1,(2-t)/.184)
   pcm[i]=volume*(Math.tanh(pcm[i]*(bass?1.3:choir?.62:1.779))+
       noise*(choir?.012:exp(-t*(bass?85:67))*.132))
   mean+=pcm[i]*pcm[i]
 }
 const level=.147/Math.sqrt(mean/slot)
 return pcm.map(v=>Math.tanh(v*level))
}
async function run(){
 if(process.argv[2]==='--list'){for(const file of files)console.log(folder+file);return}
 base=samples.collection(process.argv[2])
 const data=new Float32Array((files.length+23)*slot)
 for(let i=0;i<files.length;i+=2){
   const rows=await Promise.all(files.slice(i,i+2).map(async(file,j)=>{
     for(let a=0;a<3;a++){
       try{return prepare(await take(file),i+j)}
       catch(e){if(a===2||e.message.includes('intonation'))throw e}
     }
   }))
   rows.forEach((pcm,j)=>data.set(pcm,(i+j)*slot))
 }
 let n=files.length
 for(const [voice,key,num] of instruments)for(let i=0;i<num;i++)data.set(synthetic(voice,key+i*4),slot*n++)
 if(n*slot!==data.length)throw Error('Unfilled slots')
 const compressed=convert(Buffer.from(data.buffer),['-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-c:a','libopus','-b:a','56k','-vbr','on','-application','audio','-f','ogg'])
 const decoded=convert(compressed,['-i','pipe:0','-ac','1','-ar','24000','-f','f32le'])
 if(Math.abs(decoded.length-data.byteLength)>256)throw Error('Incorrect playback duration')
 console.log('Decoded '+decoded.length/(rate*4)+' seconds. Packed '+compressed.length+' bytes')
 fs.writeFileSync(path.join(__dirname,'../data/stage.ogg'),compressed)
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
