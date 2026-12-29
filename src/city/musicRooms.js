'use strict'
// Performances share the simulator clock. Music is opt-in, with each
// sample set loaded once, only when the listener comes within earshot.
;(()=>{
 const {min,max,floor,abs,sin,cos,exp,hypot,PI}=Math
 const clamp=(u,a,b)=>max(a,min(b,u)),soft=t=>clamp(t,0,1)**2*(3-2*clamp(t,0,1))
 const wrap=(t,n)=>t-n*floor(t/n)
 const order=(a,b)=>a.at-b.at
 const tempo=60/84,measure=4*tempo
 // West of the Clock, an original 32-bar AABA in E-flat. The paired
 // eighths lean into the second beat of each phrase. Each cell names
 // a bass, a shell voicing and the eight melody slots (0 sustains).
 const A=[
  [39,[50,55,62],[0,67,70,72,74,0,72,70]],
  [38,[50,53,57],[67,0,65,63,62,0,-1,65]],
  [36,[51,55,58],[67,70,72,0,0,70,67,63]],
  [41,[51,57,62],[65,0,69,72,74,0,0,69]],
  [41,[51,56,60],[68,0,65,67,68,0,72,0]],
  [46,[50,56,60],[70,0,65,62,65,68,67,65]],
  [43,[53,58,62],[67,0,0,0,0,62,65,67]],
  [48,[52,58,63],[69,0,68,0,67,0,0,-1]]
 ]
 const B=[
  [44,[51,55,60],[0,72,75,79,77,0,75,72]],
  [43,[50,53,59],[74,0,0,71,67,68,71,74]],
  [36,[51,55,58],[75,0,74,72,70,67,63,0]],
  [46,[52,55,60],[64,0,67,70,72,0,-1,67]],
  [41,[50,57,64],[69,0,72,0,76,74,72,69]],
  [42,[52,58,63],[68,70,73,0,0,70,68,66]],
  [41,[51,56,60],[65,0,68,72,75,0,0,72]],
  [46,[50,56,60],[74,72,70,68,65,0,0,-1]]
 ]
 const A2=A.slice(0,5).concat([
   [46,[50,56,60],[74,0,72,70,68,0,65,62]],
   [39,[50,55,62],[63,0,0,0,0,67,65,63]],
   [39,[53,55,61],[65,0,0,67,70,0,0,0]]
 ])
 A2[0]=[39,[50,55,62],[-1,70,67,70,72,0,74,77]]
 const ending=A.slice(0,4).concat([
   [41,[51,56,60],[68,0,72,75,77,75,72,68]],
   [46,[50,56,60],[70,0,0,67,65,68,70,74]],
   [39,[50,55,60],[75,0,0,0,0,72,70,67]],
   [46,[50,56,60],[65,0,-1,62,63,0,0,-1]]
 ])
 const bars=[...A,...A2,...B,...ending],cycle=bars.length*measure
 const notes=[],hands=[[],[]]
 const white=[0,.5,1,1.5,2,3,3.5,4,4.5,5,5.5,6]
 function event(t,keys,which,dur,intensity){
   const center=keys.reduce((a,b)=>a+b,0)/keys.length,n=Math.round(center)
   const slot=white[n%12]+7*(floor(n/12)-2)+2
   hands[which].push({at:t,x:clamp((25.5-slot)*.038,which?-.37:.061,which?-.043:.37),height:slot%1?.019:0})
   for(let i=0;i<keys.length;i++){
     const key=keys[i],index=clamp(Math.round((key-36)/4),0,13)
     const pitch=2**((key-36-index*4)/12)
     notes.push({at:t+.011*i,key,index,pitch,dur,
       level:intensity/(1+.318*(keys.length-1))*(1-.032*i)})
   }
 }
 for(const [b,[bass,chord,melody]] of bars.entries()){
   const at=b*measure,down=1+.074*sin(b*.82)+.036*cos(b*1.626)
   event(at,[bass],0,tempo*(b%4===3?1.14:1.78),.428*down)
   event(at+tempo*(b%3===0?1.013:1.581),chord,0,tempo*(b%4===2?2:1.61),.302*down)
   if(b%4===0||b%4===3)event(at+tempo*3.008,chord.slice(0,2),0,tempo*.682,.238)
   const pulse=j=>tempo*(floor(j/2)+(j%2?.582:0))
   for(let i=0;i<8;i++){
     if(melody[i]<=0)continue
     let j=i+1
     while(j<8&&!melody[j])j++
     const held=pulse(j)-pulse(i),lead=melody[i]
     const time=at+pulse(i)+.016+.013*cos(4*b+i)
     const accent=down*(i%2===1?.79:i===0?1.02:.931)
     event(time,held>1&&lead>67&&b%2===0?[lead-5,lead]:[lead],1,
       held*.87+tempo*.172,.528*accent)
   }
 }
 notes.sort(order)
 // Pack up to four simultaneous attacks into the rotating room's
 // existing material. Key positions are number + fractional travel,
 // so the visual hammers and the audio envelope share the same onset.
 window.MarquisHammers=(t,out)=>{
   t=wrap(t,cycle)
   let first=0,end=notes.length
   while(first<end){
     const m=(first+end)>>>1
     if(notes[m].at>t+.025)end=m;else first=m+1
   }
   out.set(0,0,0,0)
   let n=0
   for(let i=first-1;i>first-10&&n<4;i--){
     const a=notes[wrap(i,notes.length)],age=t-a.at+(i<0?cycle:0)
     if(age>.39)break
     const sustain=min(.267,.66*a.dur)
     const hit=soft((age+.024)/.049)*soft((sustain+.102-age)/.102)
     if(hit>.003)out.setComponent(n++,a.key+.827*hit)
   }
   return n
 }
 // Move at the wrist before striking. A held note keeps the heel
 // low. Recover to the next chord over a short smooth arc.
 window.MarquisKeys=(time,s)=>{
   const t=wrap(time,cycle),part=hands[s>0?0:1]
   let lo=0,hi=part.length
   while(lo<hi){const m=(lo+hi)>>>1;if(part[m].at>t)hi=m;else lo=m+1}
   const a=part[(lo+part.length-1)%part.length],b=part[lo%part.length]
   const prev=t-a.at+(lo?0:cycle),wait=b.at-t+(lo===part.length?cycle:0)
   const h=soft(1-wait/min(.307,(prev+wait)*.77))
   return {x:a.x+h*(b.x-a.x),rise:(1-h)*a.height+h*b.height+.031*sin(PI*h)-.009*exp(-prev*22)}
 }
 // A pair of hour bells followed by a miniature in 3/4. The last
 // note fades just as the clockwork figures return to their alcoves.
 const chimes=[]
 for(const at of [0,1])chimes.push({at,key:62,dur:2.9,level:.59,bell:true})
 const carousel=[
   [79,83,86,83,79,76],[78,81,86,0,81,78],[76,79,83,86,88,86],[83,0,0,81,79,78],
   [76,79,84,83,81,79],[78,81,86,88,90,86],[83,86,79,83,76,79],[81,0,0,86,0,-1],
   [88,86,84,83,81,79],[78,76,74,78,81,86],[83,86,88,86,83,81],[79,0,86,0,91,0]
 ]
 for(const [j,row] of carousel.entries()){
   const at=2+1.5*j
   const chord=[67,62,64,67,60,62,64,62,60,62,67,67][j]
   chimes.push({at,key:chord,dur:1.46,level:.188})
   for(let i=0;i<6;i++)if(row[i]>0)
     chimes.push({at:at+i*.25,key:row[i],dur:.788+(i===4&&j===11?.477:0),level:i%2?.201:.257})
 }
 chimes.sort(order)
 function timbre(ctx,bell){
   const rate=ctx.sampleRate,n=floor(rate*(bell?3.04:1.53))
   const voice=ctx.createBuffer(1,n,rate),v=voice.getChannelData(0)
   const parts=bell?[[.498,.176,1.6],[1,.41,1.58],[1.008,.171,1.19],[1.188,.124,1.152],[1.501,.1,.746],[2.005,.237,.968],[2.69,.074,.63],[3.008,.072,.347],[4.15,.061,.195]]:
                     [[1,.601,.459],[1.002,.173,.395],[3.929,.18,.158],[5.81,.062,.077],[6.965,.023,.136]]
   for(const [ratio,g,d] of parts){
     const w=2*PI*ratio*(bell?293.665:783.991)/rate,h=exp(-1/(rate*d))
     let amp=g
     for(let i=0;i<n;i++){v[i]+=sin(i*w)*amp;amp*=h}
   }
   for(let i=0;i<n;i++)v[i]*=soft(i/(.0026*rate))*soft((n-i)/(.17*rate))
   return voice
 }
 function room(ctx,out,schedule,span,source,volume){
   const master=ctx.createGain(),tone=ctx.createBiquadFilter(),pan=ctx.createStereoPanner()
   tone.type='lowpass';tone.Q.value=.38;tone.frequency.value=8100
   master.gain.value=0;master.connect(tone);tone.connect(pan);pan.connect(out)
   const live=new Set()
   const stats={voices:0,peak:0,played:0,error:'',loaded:false}
   let muted=true,last=-Infinity,previous=0,prevClock=0
   function silence(){
     if(muted)return
     const now=ctx.currentTime
     master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(0,now,.017)
     for(const s of live)s.stop(now+.047)
     last=-Infinity;muted=true
   }
   function play(n,now,delta){
     const spec=source(n)
     if(!spec)return
     const {buffer,offset=0,rate=1,extent=buffer.duration}=spec
     const age=max(0,-delta),at=now+max(.002,delta)
     const dur=min(extent/rate,n.dur+.354),length=dur-age
     if(length<.043||live.size>=32)return
     const node=ctx.createBufferSource(),env=ctx.createGain()
     node.buffer=buffer;node.playbackRate.value=rate
     node.connect(env);env.connect(master)
     const attack=min(age?.029:.0021,length*.21)
     const hold=min(max(attack,length-.326),length*.913)
     env.gain.setValueAtTime(0,at)
     env.gain.linearRampToValueAtTime(n.level,at+attack)
     env.gain.setValueAtTime(n.level,at+hold)
     env.gain.exponentialRampToValueAtTime(.00016,at+length-.003)
     env.gain.linearRampToValueAtTime(0,at+length)
     live.add(node)
     node.onended=()=>{live.delete(node);node.disconnect();env.disconnect();stats.voices=live.size}
     node.start(at,offset+age*rate);node.stop(at+length)
     stats.voices=live.size;stats.peak=max(stats.peak,live.size);stats.played++
   }
   function update(sec,now,panAt,distance,radius){
     if(!stats.loaded)return
     if(!muted&&abs(sec-previous-now+prevClock)>.246)silence()
     previous=sec;prevClock=now
     if(muted){muted=false;master.gain.cancelScheduledValues(now)}
     const reach=soft((radius-distance)/(radius*.39))
     master.gain.setTargetAtTime(volume*reach/(1+.087*distance),now,.067)
     tone.frequency.setTargetAtTime(2400+7120/(1+.073*distance),now,.107)
     pan.pan.setTargetAtTime(panAt,now,.075)
     const start=span*floor(sec/span),covered=last
     for(let j=-1;j<=1;j++){
       const base=start+span*j
       if(base>sec+.285||base+span<sec-3.83)continue
       for(const n of schedule){
         const at=base+n.at
         if(at>sec+.285)break
         if(at<=covered)continue
         last=at
         if(at+n.dur+.354>sec)play(n,now,at-sec)
       }
     }
   }
   return {silence,stats,update}
 }
 window.CityRecitals=(ctx,out,initial=null)=>{
   let piano=initial,hour=null,celesta=null
   const lounge=room(ctx,out,notes,cycle,n=>({buffer:piano,offset:n.index*3.75,extent:3.729,rate:n.pitch}),1.084)
   const clock=room(ctx,out,chimes,60,n=>n.bell?{buffer:hour}:{buffer:celesta,rate:2**((n.key-79)/12)},.548)
   // The Mulberry Street pianist picks up the second A of the standard.
   const cortile=room(ctx,out,notes,cycle,n=>({buffer:piano,offset:n.index*3.75,extent:3.729,rate:n.pitch}),.806)
   const stats={piano:lounge.stats,clock:clock.stats,cortile:cortile.stats}
   let requested=false
   if(initial)stats.piano.loaded=true
   function fetchPiano(){
     requested=true
     if(window.CityAssets?.missing?.includes('data/piano.ogg'))return
     fetch('data/piano.ogg').then(r=>{
       if(!r.ok)throw Error('Piano bank '+r.status)
       return r.arrayBuffer()
     }).then(bytes=>ctx.decodeAudioData(bytes)).then(b=>{
       if(b.duration<52.46)throw Error('Short piano bank')
       piano=b;stats.piano.loaded=true
     }).catch(e=>{stats.piano.error=e.message;console.warn('Piano unavailable',e.message)})
   }
   function update(p,c,eye,yaw,t,now){
     const cafe=window.CityRecitals.cafe(eye)
     if(cafe){
       if(!requested&&!piano)fetchPiano()
       cortile.stats.loaded=!!piano
       const {dx,dz,d,reach}=cafe
       cortile.update(t+160/7,now,.853*(dx*cos(yaw)+dz*sin(yaw))/hypot(d,1.65),d,reach)
     }else cortile.silence()
     const dx=p?p.x-eye.x:0,dz=p?p.z-eye.z:0
     const d=p?hypot(dx,dz,p.y+.771-eye.y):Infinity
     if(d<33){
       if(!requested&&!piano)fetchPiano()
       lounge.update(t,now,.844*(dx*cos(yaw)+dz*sin(yaw))/hypot(d,1.66),d,33)
     }else lounge.silence()
     if(c&&Number.isFinite(c.phase)){
       const x=c.x-eye.x,z=c.z-eye.z,r=hypot(x,z,c.y-eye.y)
       if(r<47){
         if(!hour){hour=timbre(ctx,true);celesta=timbre(ctx,false);stats.clock.loaded=true}
         const u=t+wrap(c.phase-t+30,60)-30
         clock.update(u,now,.863*(x*cos(yaw)+z*sin(yaw))/hypot(r,1.78),r,47)
         return
       }
     }
     clock.silence()
   }
   return {stats,update,silence(){lounge.silence();clock.silence();cortile.silence()}}
 }
 window.CityRecitals.room=room
 window.CityRecitals.cafe=eye=>{
   if(!eye||abs(eye.x-500)>25||abs(eye.z-297)>18||abs(eye.y-7.94)>3.9)return null
   const a=1.7062347627,b=eye.x-507.72375,c=eye.z-292.411
   const u=b*cos(a)-c*sin(a),v=c*cos(a)+b*sin(a)
   const outside=max(0,-9.61-u,u-3.05,v,-22.63-v,abs(eye.y-8)-2.22)
   if(outside>=3.84)return null
   const dx=499.3908-eye.x,dz=296.9386-eye.z,d=hypot(dx,dz,7.686-eye.y)
   return {dx,dz,d,reach:d+(d*.82+4)*(1-outside/3.84)}
 }
})()

