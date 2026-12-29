'use strict'
// Recorded passengers, couriers and vendors share the normal master, listener and pause state.
// Each activity loads just its own mono recordings on the first job.
window.CityFareVoice=function(k,{ctx,gain,pan,target,dry,available}){
 const banks=Object.create(null),lastChoice=Object.create(null)
 const expires={order:1.25,ready:1.08,guide:3.6,call:.76,thanks:.82,hail:1.1,sit:1.75,ride:2.2,hit:.55,arrive:1.3,leave:2.3}
 const index=Object.create(null),requested=new Set()
 let waiting,current
 const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n))
 const omitted=window.CityAssets?.missing
 const stem=prefix=>'data/'+(prefix==='c'?'cart':prefix==='g'?'tour':prefix?'courier':'fare')+'-voice'
 const installed=(prefix,part='')=>!omitted?.length||(
   !omitted.includes(stem(prefix)+'.json')&&!omitted.includes(stem(prefix)+(part?'-'+part:'')+'.ogg'))
 const response=async (prefix,path)=>{
   const r=await fetch(stem(prefix)+path)
   if(!r.ok)throw Error('Passenger audio unavailable')
   return r
 }
 // Source.start() may detach arrays returned by getChannelData. Read
 // once before playing and retain only a 100 Hz mouth track (~11 kB).
 // A 28 ms forward window anticipates the jaw's opening response.
 const hz=100
 function envelope(buffer){
   const pcm=buffer.getChannelData(0),step=buffer.sampleRate/hz
   const width=Math.ceil(.028*buffer.sampleRate)
   const levels=new Float32Array(Math.ceil(pcm.length/step))
   for(let n=0;n<levels.length;n++){
     const from=Math.floor(n*step),to=Math.min(pcm.length,from+width)
     let energy=0
     for(let i=from;i<to;i+=8)energy+=pcm[i]*pcm[i]
     levels[n]=clamp((Math.sqrt(energy/Math.ceil((to-from)/8))-.005)*6.3)
   }
   return levels
 }
 function load(prefix=''){
   if(requested.has(prefix))return
   requested.add(prefix)
   if(prefix==='g'||prefix==='c'){
     if(!installed(prefix))return
     response(prefix,'.json').then(r=>r.json()).then(d=>{
       if(prefix==='c'){
         const take=event=>[...d.hotdog[event],...d.coffee[event]]
         index.c={order:take('order'),ready:take('ready')}
       }else if(d.length===3&&d.every(t=>t.length===4))index.g={guide:d.flat()}
     }).catch(()=>{})
     response(prefix,'.ogg').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{
       banks[prefix]={buffer:b,levels:envelope(b)}
     }).catch(()=>{})
     return
   }
   const voices=['f','m'].filter(part=>installed(prefix,part))
   if(!voices.length)return
   response(prefix,'.json').then(r=>r.json()).then(d=>{
     for(const key of ['f','m'])index[prefix+key]=d[key]
   }).catch(()=>{})
   for(const key of voices){
     response(prefix,'-'+key+'.ogg').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{
       banks[prefix+key]={buffer:b,levels:envelope(b)}
     }).catch(()=>{})
   }
 }
 const atCounter=()=>!k.fares?.mode&&!k.playerCar&&!k.bikeRide?.riding&&!k.flying&&!k.passenger&&!!k.eye
 k.vendorVoice=(event,stand)=>{
   if(!stand?.operator||event!=='order'&&event!=='ready'||!atCounter())return
   return cue(event,stand,stand.operator)
 }
 function present({q,a,event,sight,key}){
   if(key==='c')return atCounter()&&q.operator===a&&
      (q.x-k.eye.x)**2+(q.z-k.eye.z)**2+(q.y-k.eye.y)**2<14**2
   if(event==='guide')return q.pilot===a&&!a.blocked&&a.sight===sight&&a.phase==='tour'
   if(event==='thanks')return q.departures===k.courierDepartures&&!!q.departures?.includes(a)
   return q.actor===a
 }
 function release(line){
   if(current!==line)return
   current=null
   line.a.speakingUntil=0
   line.a.speakingLevel=0
   line.a.speakingCue=null
   if(line.q.spoken?.owner===line.a)line.q.spoken=null
 }
 function stop(){
   waiting=null
   if(!current)return
   const t=ctx.currentTime,l=current,g=l.volume.gain
   g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.009)
   l.node.stop(t+.046)
   release(l)
 }
 function cue(event,q,a){
   if(event==='clear'){
     if(waiting?.a===a)waiting=null
     if(current?.a===a)stop()
     return
   }
   if(!available()||!a||!expires[event])return
   const street=event==='call'||event==='thanks',counter=event==='order'||event==='ready'
   const prefix=counter?'c':event==='guide'?'g':street?'b':''
   load(prefix)
   const part=counter||prefix==='g'?'':a.voice==='female'?'f':'m'
   if(!installed(prefix,part))return
   const key=prefix+part
   const now=ctx.currentTime
   let start=now
   if(current){
     if(current.a===a&&((event==='guide'&&current.event==='guide')||
        (event==='leave'&&current.event==='arrive')||
        (event==='ride'&&current.event==='sit'))){
       start=current.end+.18
     }else{
       if(event==='ride'&&current.event==='hit')return
       stop()
       start=now+.057
     }
   }
   waiting={event,q,a,key,start,sight:a.sight,deadline:now+expires[event]}
   tick()
   return true
 }
 function speak(row,bank,cues,t){
   const {event,q,a,key}=row
   const id=key+event
   // Alternate takes per voice, including when two consecutive fares have
   // the same passenger model.
   const choice=key==='c'?(q.type==='coffee'?2:0)+(q.variant&1):
     event==='guide'?q.course*4+row.sight.guide:
     event==='thanks'&&a.callChoice!=null?a.callChoice%cues.length:
     lastChoice[id]===undefined?(Math.abs(a.seed|0)%cues.length):(lastChoice[id]+1)%cues.length
   if(event==='call')a.callChoice=choice
   lastChoice[id]=choice
   const c=cues[choice]
   if(!c)return
   const start=t+.008,end=start+c.duration
   const node=ctx.createBufferSource()
   const side=pan(dry,0),volume=gain(side,0)
   node.buffer=bank.buffer
   node.connect(volume)
   const line=current={event,q,a,key,node,side,volume,bank,start,end,offset:c.start,sight:row.sight}
   node.onended=()=>{
     release(line)
     node.disconnect();volume.disconnect();side.disconnect()
   }
   node.start(start,c.start,c.duration)
   // Reference the already-decoded envelope only while this take is
   // playing. The passenger can time glances and captions to its pauses.
   a.speakingCue={event,choice,text:c.text,duration:c.duration,start:c.start,hz,levels:bank.levels}
   if(event==='call'||event==='thanks'||event==='guide'){
     q.spoken={owner:a,event,line:'“'+c.text+'”'}
   }
   // The taxi card has room for a short line. Keep the destination-specific
   // text for silent rides, and match the actual greeting when it plays.
   if(event==='sit'&&q.trip&&q.phase==='ride'&&!q.trip.hits){
     q.trip.notice='“'+c.text+'”'
     q.trip.noticeTime=c.duration+.77
   }
 }
 function tick(){
   const mode=k.fares?.mode
   const job=mode==='taxi'||mode==='courier'||mode==='tour'
   if(!available()||!job&&(current||waiting)?.key!=='c'){if(current||waiting)stop();return}
   if(current?.q.mode&&current.q.mode!==mode||waiting?.q.mode&&waiting.q.mode!==mode)stop()
   if(job)load(mode==='tour'?'g':mode==='courier'?'b':'')
   const t=ctx.currentTime
   if(current&&current.end<=t)release(current)
   if(waiting){
     const {q,a,key,event,start,deadline}=waiting
     if(!present(waiting)||t>deadline)waiting=null
     else if(!current&&t>=start&&banks[key]&&index?.[key]?.[event]?.length){
       const row=waiting
       waiting=null
       speak(row,banks[key],index[key][event],t)
     }
   }
   if(!current)return
   const {a,q,volume,side,bank,start,end,offset,event}=current
   if(!present(current))return stop()
   const pos=(offset+Math.max(0,t-start))*hz,i=Math.floor(pos)
   const lo=bank.levels[i]||0,hi=bank.levels[i+1]||0
   a.speakingLevel=lo+(hi-lo)*(pos-i)
   a.speakingUntil=(current.key==='c'?k.time?.value||0:q.clock)+Math.max(0,end-t)
   const car=k.playerCar,street=event==='hail'||event==='leave'
   let level=.79,p=car?.cockpit ? .15 : .07
   if(current.key==='c'){
     const dx=q.x-k.eye.x,dz=q.z-k.eye.z,d=Math.hypot(dx,q.y-k.eye.y,dz)
     const m=k.camera?.matrixWorld?.elements
     p=m?clamp((dx*m[0]+dz*m[2])/Math.max(1,d),-1,1)*.61:0
     level=.76/(1+Math.max(0,d-2)*.18)
   }else if(event==='guide'){
     // Driver sits forward and to the left of the rear passenger.
     const m=k.camera?.matrixWorld?.elements
     p=m&&car?clamp((car.fx+car.fz*.55)*m[0]+(car.fz-car.fx*.55)*m[2],-1,1)*.33:-.18
     level=.77
   }else if(event==='call'||event==='thanks'){
     // Use the rider as the source of distance. The horizontal camera
     // axis controls stereo so a look back still places the voice correctly.
     const bike=k.bikeRide?.bike
     if(!bike)return stop()
     const dx=a.x-bike.x,dz=a.z-bike.z,d=Math.hypot(dx,dz)
     if(d>22)return stop()
     const m=k.camera?.matrixWorld?.elements
     const right=m?dx*m[0]+dz*m[2]:dx*Math.cos(bike.yaw)+dz*Math.sin(bike.yaw)
     p=clamp(right/Math.max(1,d),-1,1)*.71
     level=(event==='call'?.87:.71)/(1+Math.max(0,d-2)*.078)
   }else if(street&&car){
     const dx=a.x-car.x,dz=a.z-car.z,d=Math.hypot(dx,dz)||1
     p=clamp((dx*-car.fz+dz*car.fx)/d,-1,1)*.64
     level=(event==='hail' ? .77 : .68)/(1+Math.max(0,d-3)*.088)
   }
   target(volume.gain,level,.014)
   target(side.pan,p,.07)
 }
 // A single broad dip in the surrounding street per line leaves the
 // engine audible between syllables. Keep impacts sharp under a yelp.
 function backdrop(){
   if(!current)return 1
   switch(current.event){
     case 'order':case 'ready':return .74
     case 'hit':return .91
     case 'call':case 'thanks':case 'hail':case 'leave':return .76
     default:return .65
   }
 }
 return {cue,tick,stop,backdrop}
}
