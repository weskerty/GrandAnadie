'use strict'
// Four live voices for Stern Auditorium. The 4/4 score is original.
// Each part is played from the same short CC0 note bank. The browser
// decodes it once, only if the listener enters with sound enabled.
;(()=>{
 const {min,max,floor,abs,hypot,sin,cos}=Math
 const tick=30/76
 const keys=[60,64,67,72,76,79,50,55,59,62,65,36,40,43,47,50]
 const seats=[[3.46,13.36,3.01],[1.433,14.717,3.01],[-1.348,14.827,3.01],[-3.627,13.29,2.47]]
 const span=[[0,6],[0,6],[6,11],[11,16]]
 // First violin in eighths, inner voices in quarters and bass in halves.
 // A zero sustains the bow. A dash in the melodic line is a breath.
 const phrases=[
  [[74,0,69,71,73,0,74,76],[66,69,66,64],[57,54,57,62],[38,45]],
  [[78,0,76,74,73,0,69,0],[69,68,66,64],[61,57,61,57],[37,45]],
  [[71,0,74,0,78,76,74,71],[66,62,66,69],[59,54,59,57],[47,42]],
  [[69,0,67,0,0,0,-1,66],[62,67,71,69],[55,59,62,59],[43,38]],
  [[67,71,76,0,74,0,71,0],[64,67,64,62],[59,55,59,55],[40,47]],
  [[73,0,69,0,71,73,74,76],[64,61,64,67],[57,61,57,55],[45,40]],
  [[78,76,73,0,69,0,66,0],[66,69,66,61],[61,57,54,57],[42,49]],
  [[71,0,0,0,69,0,66,0],[62,66,69,66],[59,54,59,57],[47,45]],
  [[67,0,71,74,79,0,78,76],[62,67,71,74],[59,55,59,62],[43,38]],
  [[74,0,73,0,0,0,69,71],[69,64,67,64],[57,61,57,55],[45,40]],
  [[73,0,78,0,77,0,73,0],[66,69,68,65],[57,61,59,56],[42,37]],
  [[74,0,71,0,66,0,-1,62],[66,62,66,62],[59,54,59,57],[47,45]],
  [[64,67,71,0,76,0,74,71],[59,64,67,64],[55,59,55,59],[40,47]],
  [[73,0,76,78,79,0,71,73],[69,64,69,67],[57,61,59,55],[45,40]],
  [[74,0,0,0,76,74,71,69],[69,66,62,64],[57,62,59,57],[38,45]],
  [[66,0,0,0,-1,69,71,74],[62,57,62,66],[54,57,54,50],[38,42]],
  [[79,0,78,76,74,71,69,67],[71,74,67,62],[62,59,55,59],[43,38]],
  [[66,0,69,0,74,0,69,0],[62,66,69,66],[57,54,57,62],[42,45]],
  [[-1,71,76,74,71,69,67,64],[64,67,71,67],[55,59,55,59],[40,47]],
  [[69,0,0,0,73,0,76,0],[64,61,64,69],[57,61,57,55],[45,49]],
  [[78,0,74,71,66,0,71,74],[69,66,62,66],[59,54,59,62],[47,42]],
  [[79,0,0,0,78,0,76,74],[71,67,71,74],[62,59,55,59],[43,38]],
  [[76,0,74,0,71,69,67,66],[67,64,67,64],[59,55,59,55],[40,47]],
  [[64,0,0,0,-1,69,73,76],[61,64,67,69],[57,55,57,61],[45,40]],
  [[74,0,69,71,73,0,74,76],[66,69,66,64],[57,54,57,62],[38,45]],
  [[78,0,76,74,73,0,69,0],[69,68,66,64],[61,57,61,57],[37,45]],
  [[71,74,78,0,79,78,76,74],[66,62,66,69],[59,54,59,57],[47,42]],
  [[79,0,0,0,74,0,71,0],[71,74,67,62],[62,59,55,59],[43,38]],
  [[76,0,74,71,67,0,64,0],[67,64,59,62],[59,55,59,55],[40,47]],
  [[69,0,73,76,79,78,76,73],[64,69,67,64],[57,61,59,55],[45,40]],
  [[74,0,0,0,69,0,66,0],[69,66,64,62],[54,57,54,57],[38,45]],
  [[62,0,0,0,-1,0,0,0],[57,0,62,0],[54,0,50,0],[38,38]]
 ]
 const cycle=phrases.length*8*tick
 const score=seats.map((_,i)=>{
   const notes=[],[lo,hi]=span[i]
   for(let [bar,voices] of phrases.entries()){
     const line=voices[i],unit=8/line.length
     for(let j=0;j<line.length;j++){
       const note=line[j]
       if(note<0)continue
       if(!note){if(notes.length)notes.at(-1).dur+=unit*tick;continue}
       let ix=lo
       for(let p=lo+1;p<hi;p++)if(abs(keys[p]-note)<abs(keys[ix]-note))ix=p
       const beat=8*bar+j*unit,slack=.007*sin(3.7*beat+.64*i)+.0038*i
       notes.push({at:beat*tick+slack+.008,dur:unit*tick,ix,pitch:2**((note-keys[ix]+.029*sin(beat*2.16+i*5.11))/12),
         strength:[.96,.663,.627,.823][i]*(1+.091*cos(beat*Math.PI/4)+.167*sin((bar+.33)*.39)+.067*sin(beat*.81+i*1.56))})
     }
   }
   return notes
 })
 const fade=(a,b,x)=>min(1,max(0,(x-a)/(b-a)))
 function reflections(ctx){
   const rate=24000,impulse=ctx.createBuffer(2,Math.floor(1.904*rate),rate)
   for(let j=0;j<2;j++){
     const samples=impulse.getChannelData(j)
     let seed=68192+j*471,lp=0
     for(let i=476;i<samples.length;i++){
       const t=i/rate
       seed=(Math.imul(seed,1664525)+1013904223)>>>0
       lp+=(seed/2147483648-1-lp)*(.658-.46*t/1.92)
       samples[i]=.018*lp*fade(.022,.086,t)*Math.exp(-3.292*t)
     }
     for(const [n,u] of [.028,.036,.047,.058,.086,.109].entries())
       samples[floor((u+.002*(n%2?j:1-j))*rate)]+=.17*(n%2?-1:1)/(1+.27*n)
   }
   const convolver=ctx.createConvolver()
   convolver.normalize=false
   // ConvolverNode requires the impulse and rendering context to have
   // the same rate. Interpolate once at the native device sample rate.
   if(ctx.sampleRate!==rate){
     const out=ctx.createBuffer(2,floor(impulse.duration*ctx.sampleRate),ctx.sampleRate)
     for(let j=0;j<2;j++){
       const a=impulse.getChannelData(j),b=out.getChannelData(j)
       for(let i=0;i<b.length;i++){
         const x=i*rate/ctx.sampleRate,h=floor(x)
         b[i]=(a[h]+((a[h+1]||0)-a[h])*(x-h))*rate/ctx.sampleRate
       }
     }
     convolver.buffer=out
   }else convolver.buffer=impulse
   return convolver
 }
 window.CityQuartet=function(ctx,bus,initial=null){
   let packet=initial,tail=null,stopped=true,previous=0,previousClock=0
   const master=ctx.createGain(),filter=ctx.createBiquadFilter(),air=ctx.createGain(),live=new Set()
   filter.type='lowpass';filter.frequency.value=6900;filter.Q.value=.31
   master.gain.value=0;master.connect(filter);filter.connect(bus)
   air.gain.value=.73;air.connect(master)
   const stats={played:0,voices:0,peak:0,error:'',loaded:!!initial}
   const players=seats.map(([x,z,y],j)=>{
     const pan=ctx.createStereoPanner(),channel=ctx.createGain(),wet=ctx.createGain()
     channel.connect(pan);pan.connect(master)
     channel.connect(wet)
     return {x,z,y,pan,channel,wet,last:-Infinity,notes:score[j]}
   })
   function space(){
     if(tail)return
     tail=reflections(ctx);tail.connect(air)
     for(const a of players)a.wet.connect(tail)
   }
   if(!initial&&!window.CityAssets?.missing?.includes('data/chamber.ogg'))fetch('data/chamber.ogg').then(r=>{
      if(!r.ok)throw Error('Chamber bank '+r.status)
      return r.arrayBuffer()
   }).then(b=>ctx.decodeAudioData(b)).then(buffer=>{
      if(buffer.duration<38.34)throw Error('Short chamber bank')
      packet=buffer;stats.loaded=true
   }).catch(e=>{stats.error=e.message;console.warn('Music unavailable',e.message)})
   function silence(){
     if(stopped)return
     const now=ctx.currentTime
     master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.027)
     for(const a of players)a.last=-Infinity
     for(const s of live)s.stop(now+.084)
     stopped=true
   }
   function play(a,n,now,onset){
     const age=max(0,-onset),when=now+max(onset,.002)
     const end=min((2.377/n.pitch),n.dur+.134)
     if(end-age<.107||live.size>=18)return
     const node=ctx.createBufferSource(),envelope=ctx.createGain(),p=envelope.gain
     node.buffer=packet;node.playbackRate.value=n.pitch
     node.connect(envelope);envelope.connect(a.channel)
     p.value=0;p.setValueAtTime(0,when)
     const held=max(.079,n.dur-age),release=when+end-age
     p.linearRampToValueAtTime(n.strength,when+min(held*.357,age?.036:.068))
     p.linearRampToValueAtTime(n.strength*.917,when+held*.622)
     p.linearRampToValueAtTime(n.strength*.663,min(release-.028,when+held*.956))
     p.linearRampToValueAtTime(0,release)
     live.add(node);stats.played++;stats.peak=max(stats.peak,live.size)
     node.onended=()=>{live.delete(node);stats.voices=live.size;node.disconnect();envelope.disconnect()}
     node.start(when,n.ix*2.4+age*n.pitch)
     node.stop(release+.001)
   }
   function update(sec,now,x,z,y,heading){
     if(!packet)return
     if(!Number.isFinite(sec)||!Number.isFinite(heading))return silence()
     const lobby=fade(-15.8,-23.14,z),glow=fade(-31.3,-24.7,z)*(1-.54*fade(13.27,20,abs(x)))
     if(!glow)return silence()
     space()
     if(!stopped&&abs(sec-previous-now+previousClock)>.263)silence()
     if(stopped){master.gain.cancelScheduledValues(now);stopped=false}
     previous=sec;previousClock=now
     master.gain.setTargetAtTime(.82*glow*(1-.79*lobby),now,.069)
     filter.frequency.setTargetAtTime(8100-6940*lobby,now,.085)
     const lap=floor(sec/cycle)
     for(const a of players){
       const dx=a.x-x,dz=a.z-z,r=hypot(dx,dz,a.y-y),d=hypot(dx,dz,4.3)
       a.pan.pan.setTargetAtTime(.91*(dx*cos(heading)+dz*sin(heading))/d,now,.068)
       a.channel.gain.setTargetAtTime(.96/(1+.053*r),now,.076)
       a.wet.gain.setTargetAtTime(.357+.643*fade(1,21,r),now,.128)
       for(let n=lap-1;n<=lap+1;n++){
         const first=n*cycle
         if(first>sec+.238||first+cycle<sec-1.8)continue
         for(const q of a.notes){
           const at=first+q.at
           if(at>sec+.238)break
           if(at<=a.last)continue
           a.last=at
           if(at+q.dur<=sec)continue
           play(a,q,now,at-sec)
         }
       }
     }
     stats.voices=live.size
   }
   return {update,silence,stats}
 }
})()

