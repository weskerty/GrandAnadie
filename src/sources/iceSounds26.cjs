// Split the original skates field into a streaming-free mono sprite.
// Keep the matching offsets (milliseconds) in sound.js synchronized.
// Usage: node sources/iceSounds26.cjs PATH_TO_ORIGINAL_WAV
const path=require('node:path'),{execFileSync}=require('node:child_process')
const root=path.resolve(__dirname,'..')
const samples=require('./localSamples.cjs'),file=process.argv[2]
if(!file)throw Error('Expected the original skate WAV. See docs/audio.md.')
const input=samples.wav(samples.collection(path.dirname(file)),path.basename(file))
if(require('node:crypto').createHash('sha256').update(input).digest('hex')!=='ff516ce78d21b84a160cbf9541d3118387479bbd24cedcaea4202283c2d40fe1')
  throw Error('Unexpected skate WAV. Offsets require the exact source recording.')
const rate=48000,ms=rate/1000
const run=(args,input)=>execFileSync('ffmpeg',['-v','error','-nostdin',...args],{input,maxBuffer:4e6,windowsHide:true})
const data=run(['-i','pipe:0','-ar','48000','-ac','1','-af','highpass=f=80:p=2,lowpass=f=16900:p=2','-f','f32le','-'],input)
const wav=new Float32Array(data.buffer,data.byteOffset,data.length/4)
const packed=[],offsets={}
let off=0
function add(a){packed.push(Buffer.from(a.buffer,a.byteOffset,a.byteLength));off+=a.length/ms}
function take(name,start,end,overlap=0){
 const a=wav.slice(ms*start,ms*end)
 if(a.length!==(end-start)*ms)throw Error('Missing '+name)
 const n=a.length-overlap*ms,mean=a.reduce((x,y)=>x+y,0)/a.length
 for(let i=0;i<a.length;i++)a[i]-=mean
 for(let i=0;i<n;i++){
   if(overlap){
     if(i<overlap*ms){
       const f=(i+.5)/(overlap*ms)*Math.PI/2
       a[i]=Math.cos(f)*a[i+n]+Math.sin(f)*a[i]
     }
   }else{
     const f=Math.min(1,i/(ms*6),(n-i-1)/(ms*36))
     a[i]*=.5-.5*Math.cos(Math.PI*f)
   }
 }
 const peak=a.subarray(0,n).reduce((x,y)=>Math.max(x,Math.abs(y)),0)
 const env=Array.from({length:Math.floor(n/(ms*30))},(_,i)=>{
   const from=ms*30*i
   return Math.sqrt(a.subarray(from,from+ms*30).reduce((x,y)=>x+y*y,0)/(ms*30))
 }).sort((x,y)=>y-x)
 if(!env[0]||!peak)throw Error('Blank '+name)
 const gain=Math.min(.715/peak,.125/env[0],.054/env[Math.floor(env.length*.35)])
 console.log(name,'gain peak body dB',...[gain,peak*gain,env[Math.floor(env.length*.35)]*gain].map(v=>(20*Math.log10(v)).toFixed(2)))
 for(let i=0;i<n;i++)a[i]*=gain
 add(new Float32Array(ms*80))
 offsets[name]=[off,n/ms]
 add(a.subarray(0,n))
}
take('iceLeft',515,1005)
take('iceRight',1030,1670)
take('iceRun',3940,5350,130)
take('iceStop',7390,8460)
take('iceTick',9000,9230)
add(new Float32Array(ms*80))
console.log(offsets,off)
run(['-f','f32le','-ar','48000','-ac','1','-i','pipe:0','-map_metadata','-1','-c:a','libvorbis','-q:a','5','-fflags','+bitexact','-y',path.join(root,'data','skates.ogg')],Buffer.concat(packed))
