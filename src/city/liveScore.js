'use strict'
// Three pieces for the live sets. Beats, not audio hardware time, are
// the source of truth, so an interrupted phrase returns with the hands.
;(()=>{
 const {min,max,round,sin,cos,hypot,abs}=Math
 const timbres={rhodes:[15,40,12],bass:[27,28,7],guitar:[34,48,9],harmony:[43,56,7]}
 const clamp=(n,a,b)=>max(a,min(n,b))
 const scoreCache=new Map()
 function arrange(name){
   if(scoreCache.has(name))return scoreCache.get(name)
   const club=name==='havana',roof=name==='pier'
   const tempo=60/(roof?115.2:104),notes=[]
   function hit(t,kind,key,dur,level,pitch=1){
     const shape=timbres[kind]
     let n=kind
     if(shape){
       const [base,root,count]=shape,i=clamp(round((key-root)/4),0,count-1)
       n=base+i;pitch*=2**((key-root-4*i)/12)
     }
     notes.push({at:t*tempo,n,pitch,level,dur:dur*tempo})
   }
   function chord(t,kind,a,dur,gain){
     for(let i=0;i<a.length;i++)hit(t+.012*i,kind,a[i],dur,gain*(1-.097*i))
   }
   // Roof in E minor, Apollo in D. Each has an eight-bar bridge and a
   // softened return. The second phrase trades the wordless top line
   // with the guitar, leaving the organ and the bass room to come out.
   const roofline=[
     [40,55,59,62,66],[36,52,55,59,62],[31,50,55,59,62],[38,54,57,62,64],
     [40,55,59,62,66],[36,55,59,62,64],[33,52,55,60,64],[35,51,57,62,66],
     [36,52,55,59,62],[38,54,57,60,64],[40,55,59,62,66],[35,54,57,63,66],
     [36,52,55,59,62],[33,52,55,60,64],[31,50,55,59,62],[35,57,60,63,66]
   ]
   const theater=[
     [38,54,57,61,64],[37,52,55,57,64],[35,50,54,57,61],[33,49,55,59,64],
     [31,50,54,57,59],[30,52,57,62,66],[28,50,55,59,64],[33,49,55,59,64],
     [34,50,53,57,60],[36,52,55,58,62],[38,54,57,61,64],[35,51,57,60,66],
     [28,50,55,59,64],[30,52,57,62,66],[31,50,54,57,59],[33,49,55,59,64]
   ]
   const clubline=[
     [38,53,57,60,64],[38,53,57,60,62],[36,52,55,58,62],[36,52,55,58,60],
     [34,53,57,62,65],[33,55,58,61,64],[38,53,57,60,64],[33,55,58,61,64],
     [31,53,58,62,65],[36,52,55,58,62],[29,52,57,60,65],[29,51,57,60,63],
     [28,50,55,58,62],[33,49,55,58,64],[38,53,57,60,62],[33,55,58,61,64]
   ]
   const phrases=roof?[
     [0,64,67,0,69,71,0,74],[72,0,71,67,0,0,64,62],
     [59,62,67,0,71,69,67,0],[0,69,66,62,64,0,66,0],
     [67,71,74,0,76,0,74,71],[0,72,71,67,64,0,0,67],
     [69,0,72,69,67,64,0,62],[63,0,66,0,71,0,0,0]
   ]:[
     [0,66,69,0,73,0,71,69],[0,64,0,61,57,0,0,61],
     [62,0,66,69,71,0,0,69],[67,0,0,64,0,61,0,59],
     [59,62,66,0,0,62,59,57],[0,57,62,0,64,0,66,0],
     [67,71,0,69,67,64,62,0],[61,0,64,0,0,0,0,0]
   ]
   const rows=club?clubline:roof?roofline:theater
   for(let bar=0;bar<32;bar++){
     const n=bar<16?bar%8:bar<24?bar-8:bar-24
     const [low,...shape]=rows[n],beat=4*bar
     const [lo,a,b,c]=shape
     const drive=(bar>=8&&bar<16?1.03:bar<4?.846:bar>=24?.938:.973)*(1+.042*sin(2.93*bar))
     const tap=(t,sample,level,d=.211,q=1)=>hit(beat+t,sample,0,d,level*drive,q)
     if(club){
       // A 3-2 clave, separate low tumba, hand-muted conga and quinto.
       // Anticipate the following chord by the final half beat.
       for(const j of (bar%2?[1,2]:[0,1.5,3]))tap(j,7,.143,.26)
       for(let i=0;i<8;i++)tap(i*.5+.016,8,i%2?.107:.082,.161,1+(i%3)*.02)
       for(const [t,i,v] of [[.013,11,.284],[.528,10,.195],[1.019,12,.296],[1.552,10,.154],
          [2.018,11,.379],[2.547,10,.216],[3.017,9,.332],[3.531,9,.236]])tap(t,i,v,.392,(bar%3)*.008+.997)
       if(bar%4===3){tap(2.776,13,.201);tap(3.236,14,.179);tap(3.762,13,.263)}
       hit(beat, 'bass',low,.81,.227)
       hit(beat+1.5,'bass',low+7,1.126,.29)
       hit(beat+2.74,'bass',low,1.009,.338)
       for(const [t,ch] of [[0,[lo,b]],[.5,[a,c]],[1.515,[lo,b]],[2.014,[a,c]],[2.508,[lo,b]],[3.483,[a,b,c]]]){
         chord(beat+t,'rhodes',ch,t===2.014?.196:.31,.222*drive)
       }
       if(bar>3){
         const call=bar%4===3?[c+5,c+3,c,b]:bar%2?[b,c,b,a]:[b+12,c,b,c]
         for(const [i,t] of [0,1.012,1.563,3].entries())hit(beat+t,'rhodes',call[i],i===0?.856:.347,.115)
       }
       continue
     }
     const breakBar=(bar%8===7)
     const swing=roof?.502:.548
     tap(.001,0,.383,.269,1.472)
     tap(2+(bar%2?swing:0),0,.311,.25,1.475)
     if(!breakBar)tap(1+swing,0,.225,.153,1.548)
     else tap(2.002,0,.244,.176,1.432)
     for(let i=0;i<(breakBar?6:8);i++){
       const pos=(i>>1)+(i%2?swing:0)+.005
       tap(pos,i===7&&bar%2?5:i%2?3:4,i===7&&bar%2?.085:i%2?.118:.167,.115,1+.028*sin(bar+i))
     }
     for(const t of [1,3])tap(t+.014,1,.386,.301,.892)
     if(bar%8===0)tap(.006,6,.118,2.49,1.176)
     if(breakBar)for(const [j,t] of [2.768,3.274,3.534,3.78].entries())tap(t,j<2?2:1,.179+.048*j,.233,1.025-j*.094)
     else if(bar%2)tap(2.758,2,.126,.124,.925)
     const bass=(t,k,d,g)=>hit(beat+t,'bass',k,d,g*drive)
     bass(.003,low,.957,.33);bass(1.007+swing,low+7,.313,.267)
     bass(2.006,low+12,.417,.235);bass(2+swing,low,.66,.352)
     const next=rows[n===15||n===7&&bar!==15?0:n+1][0]
     bass(3+swing,next+(low>next?1:-1),.247,.198)
     chord(beat+.027,'rhodes',shape,1.213,.143*drive)
     chord(beat+1+swing,'rhodes',[a,b,c],.37,.127)
     chord(beat+2.441,'rhodes',[lo,b,c],.981,.131)
     const riff=bar>=16&&bar<24
     if(!riff){
       for(const t of [swing,1+swing,2+swing,3.23]){
         chord(beat+t,'guitar',roof?[a,b,c]:[a,b],.124,(roof?.083:.062)*drive)
       }
     }
     const hook=riff?[0,b,c,0,b+12,0,c,a]:phrases[n%8]
     for(let i=0;i<8;i++)if(hook[i]){
       let k=i+1
       while(k<8&&!hook[k])k++
       const t=beat+(i>>1)+(i%2?swing:0)+.022
       const duration=.45*(k-i)
       const voice=riff||bar%8===3||bar%8===7?'guitar':'harmony'
       hit(t,voice,hook[i],duration,(voice==='guitar'?.139:.242)*drive)
       if(!riff&&bar>=8&&i%2===0)hit(t+.032,'harmony',b,.51,.091)
     }
   }
   notes.sort((a,b)=>a.at-b.at)
   const part={notes,span:tempo*128}
   scoreCache.set(name,part)
   return part
 }
 function source(k,eye){
   const venues=k?.venues
   const a=venues?.apollo
   if(a&&window.ApolloAct?.visible?.(a.site,eye))return ['apollo',a,42]
   const b=venues?.pier
   if(b&&eye.y>b.site.Y+19.741&&eye.y<b.site.Y+36.975&&hypot(eye.x-b.x,eye.z-b.z)<60)return ['pier',b,60]
   const h=window.HavanaAct?.voice?.(eye)
   if(h)return ['havana',h,34]
 }
 // The shared 2 s slots are decoded once per sound context and only if
 // M is on inside a venue. The same bank is reused when taking a lift.
 function stage(ctx,out,initial=null){
   let bank=initial,loading=false,current=null
   const stages=new Map()
   const stats={loaded:!!bank,error:'',current:null,tracks:{}}
   const sample=n=>({buffer:bank,offset:n.n*2,rate:n.pitch,extent:1.978})
   function load(){
     if(loading||bank)return
     loading=true
     if(window.CityAssets?.missing?.includes('data/stage.ogg'))return
     fetch('data/stage.ogg').then(r=>{
       if(!r.ok)throw Error('Stage sample bank '+r.status)
       return r.arrayBuffer()
     }).then(q=>ctx.decodeAudioData(q)).then(q=>{
       if(q.duration<99.984)throw Error('Incomplete percussion bank')
       bank=q;stats.loaded=true
     }).catch(e=>{stats.error=e.message;console.warn(e.message)})
   }
   function silence(){
     if(current)current.silence()
     current=null;stats.current=null
   }
   function update(point,eye,yaw,t,now){
     if(!point){silence();return}
     const [id,pos,radius]=point
     if(id!==stats.current){
       silence()
       const {notes,span}=arrange(id)
       current=stages.get(id)
       if(!current){
         current=window.CityRecitals.room(ctx,out,notes,span,sample,id==='apollo'?1.104:id==='havana'?.721:1.231)
         stages.set(id,current)
         stats.tracks[id]=current.stats
       }
       stats.current=id
     }
     if(!bank){load();return}
     current.stats.loaded=true
     const dx=pos.x-eye.x,dz=pos.z-eye.z,d=hypot(dx,dz,eye.y-pos.y)
     if(d>radius){silence();return}
     current.update(t,now,.735*(dx*cos(yaw)+dz*sin(yaw))/hypot(d,3.65),d*.676,radius*.676)
   }
   return {update,stats,silence}
 }
 window.CityStageShow=Object.assign(stage,{source,arrange})
})()

