'use strict'
// Recorded layers for the street mixer. Decode each shared sprite once,
// on demand. Voices read ranges from it without copying PCM on the UI
// thread. The procedural sources stay available while the files load.
window.CityRecordings=function(k,{ctx,gain,pan,target,room,dry,street,events,active,reportHorn,warnRider}){
 const {sin,cos,abs,min,max,hypot,random,exp,log,PI,floor}=Math
 const clamp=x=>max(0,min(1,x)),unit=x=>max(-1,min(1,x))
 const files=new Map(),cues=Object.create(null),rotations=new Map(),beds=new Map()
 let frameId=0
 const electric=new URLSearchParams(location.search).has('electric')
 const stats=k.recordingStats={loaded:[],failed:[],fired:Object.create(null),loops:0,bytes:0,gear:0,rpm:0}
 const actions=stats.actions={steps:0,cycles:0,pickups:0,rides:0,deliveries:0,passengerDoors:0,brakes:0,thresholds:0,
   horns:0,blockedHorns:0,alarmPulses:0,cycleWarnings:0,trainDoors:0,deckSteps:0,deckPlates:0}
 const recordError=key=>{if(!stats.failed.includes(key))stats.failed.push(key)}
 // The cue sheet describes the four cut-up banks. The dedicated
 // rain, ferry and commuter loops can be restored individually.
 const omitted=window.CityAssets?.missing
 const noSheet=omitted?.includes('data/soundstage.json')
 const rainOnly=(noSheet||omitted?.includes('data/streetscape.ogg'))&&!omitted?.includes('data/street-rain.ogg')
 if(noSheet)stats.disabled=true
 const manifest=noSheet?Promise.resolve(null):fetch('data/soundstage.json').then(r=>{
   if(!r.ok)throw Error('cue sheet')
   return r.json()
 }).catch(()=>{recordError('index');return null})
 const motors=[],exhaust=[]
 const has=name=>!!cues[name]
 const read=async name=>{
   if(noSheet||omitted?.includes('data/'+name+'.ogg'))return
   const index=await manifest
   // A public code build can deliberately omit licensed sound banks.
   if(index&&typeof index==='object'&&!Object.keys(index).length){stats.disabled=true;return}
   const table=index?.[name]
   if(!table)throw Error('unknown audio bank')
   const response=await fetch('data/'+name+'.ogg')
   if(!response.ok)throw Error('soundtrack')
   const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
   const list=[]
   for(const [id,[start,duration,rms,loop,rpm]] of Object.entries(table)){
     if(!Number.isFinite(start+duration+rms)||rms<=0||start<0||duration<=0||
        start+duration>buffer.duration+.0001)throw Error('bad sound range')
     list.push({id,start,duration,rms,loop,rpm,buffer})
   }
   for(const q of list){
     cues[q.id]=q
     if(q.rpm)(q.id.startsWith('exhaust')?exhaust:motors).push(q)
   }
   if(name==='powertrain'){
     motors.sort((a,b)=>a.rpm-b.rpm);exhaust.sort((a,b)=>a.rpm-b.rpm)
   }
   stats.loaded.push(name)
   stats.bytes+=4*buffer.numberOfChannels*buffer.length
 }
 function request(name){
    if(!files.has(name))files.set(name,read(name).catch(()=>recordError(name)))
 }
 function vehicle(){
   request('coachwork');request('powertrain')
 }
 if(k.playerCar?.active)vehicle()
 request('footwork');request('streetscape')
 function choose(name,count=2){
   // Draw without immediate repetitions, independently for each material.
   const prev=rotations.get(name)||0
   let n=1+Math.floor(random()*(prev?count-1:count))
   if(prev&&n>=prev)n++
   rotations.set(name,n)
   return name+n
 }
 const jitter=()=>.958+random()*.084
 function volume(q,rms){return min(1.45,rms/max(.018,q.rms))}
 function voice(q,bus,level,pos,speed,point=false){
   const s=ctx.createBufferSource(),p=pan(bus,unit(pos)),v=gain(p,level)
   // Fold the location recorder's left/right movement into one point
   // before following the actual vehicle across the player's view.
   if(point){v.channelCountMode='explicit';v.channelCount=1}
   s.buffer=q.buffer;s.playbackRate.value=speed;s.connect(v)
   const a={s,p:p.pan,v:v.gain,bus,q}
   s.onended=()=>{s.disconnect();p.disconnect();v.disconnect();events.delete(s);a.done?.()}
   return a
 }
 const impacts=new Set()
 let rattleAt=0
 function hit(id,rms,pos=0,speed=1,delay=0,bus=room,point=false,origin=null){
   const q=cues[id]
   if(!q)return false
   if(!active()||rms<.0005||events.size>=24)return true
   // A car and a bike can meet the same bumper in one simulation step.
   // Both make contact, but we hear just one dashboard shake.
   if(id==='cabinHit'){
     if(ctx.currentTime<rattleAt)return true
     rattleAt=ctx.currentTime+.181
   }
   const a=voice(q,bus,volume(q,rms),pos,speed,point||!!origin),s=a.s
   if(origin){
     a.origin=origin;a.level=rms;a.done=()=>impacts.delete(a)
     impacts.add(a)
   }
   events.add(s)
   const lead=min(q.duration*.5,origin?.lead||0)
   s.start(ctx.currentTime+delay,q.start+lead,q.duration-lead)
   stats.fired[id]=(stats.fired[id]||0)+1
   return true
 }
 // A short release leaves the end of a pass-by intact. Only bands with
 // nonzero gain, plus the outgoing tails, are actually playing.
 function bed(id,rms,pos,speed,bus,fade=.126,pitchFade=.07,key=id,point=false,phase){
   const q=cues[id]
   if(!q?.loop||!(rms>=.00035))return
   let a=beds.get(key)
   // A remount can replace the cabin filter. A traffic slot can also
   // change vehicle type without needing another decoded buffer.
   if(a&&(a.bus!==bus||a.q!==q)){
     target(a.v,0,.012);a.s.stop(ctx.currentTime+.075);a=null
   }
   if(!a){
     a=voice(q,bus,0,pos,speed,point);beds.set(key,a)
     a.s.loopStart=q.start;a.s.loopEnd=q.start+q.duration;a.s.loop=true
     a.s.start(ctx.currentTime,q.start+(phase??random())*q.duration*.964)
   }
   a.now=ctx.currentTime;a.fade=fade;a.frame=frameId
   target(a.v,volume(q,rms),fade)
   target(a.p,unit(pos),min(.071,fade))
   target(a.s.playbackRate,speed,pitchFade)
 }
 function endFrame(){
    const now=ctx.currentTime
    for(const [key,a] of beds){
      if(a.frame===frameId)continue
      target(a.v,0,a.fade)
      if(now-a.now>max(.24,a.fade*6)){
         a.s.stop(now+.025);beds.delete(key)
      }
    }
    frameId++;stats.loops=beds.size
 }
 // Use streamed building outlines for the closest streets. Geometry stays
 // in world coordinates, so looking around never changes an obstruction.
 const blocks=[]
 // The authored Greene Street façades are deliberately absent from the
 // streamed lot list. Register their surveyed wall planes once, using
 // the same front-centre origin and inward depth as the building mesh.
 let rows
 function soho(v){
   const plan=k.survey
   if(!plan?.lots||v.x<plan.X[0]-185||v.x>plan.X.at(-1)+185||
     v.z<plan.Z[0]-185||v.z>plan.Z.at(-1)+185)return
   if(!rows){
     rows=[]
     for(const b of [...plan.lots,...(plan.hero||[])]){
       if(!Number.isFinite(b.x+b.z+b.ry+b.w+b.h+b.depth))continue
       const c=cos(b.ry),s=sin(b.ry),w=b.w*.5,d=b.depth
       const x=b.x-w*c,z=b.z+w*s,X=b.x+w*c,Z=b.z-w*s
       const shape=[[x,z],[X,Z],[X-d*s,Z-d*c],[x-d*s,z-d*c]]
       rows.push({x0:min(x,X)+min(0,-d*s),x1:max(x,X)+max(0,-d*s),
         z0:min(z,Z)+min(0,-d*c),z1:max(z,Z)+max(0,-d*c),shape,b})
     }
   }
   for(const row of rows){
     if(row.x1<v.x-58||row.x0>v.x+58||row.z1<v.z-58||row.z0>v.z+58)continue
     if(row.b.h+(k.height?.(row.b.x,row.b.z)||0)>=v.y)blocks.push(row)
   }
 }
 const field=stats.field={day:1,rain:0,wet:0,wind:1,autumn:0,facades:0,seal:0,
   rear:0,window:0,bonnet:0,chase:0,tunnel:0,nearby:0,passing:0}
 const streets=[[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]]
 const smooth=t=>{const v=clamp(t);return v*v*(3-2*v)}
 const fraction=(v,base=0)=>Number.isFinite(v)?clamp(v):base
 let scanAt=0,scanX=0,scanZ=0,scanY=0,lastTime=-1
 // Fraction of a horizontal segment before the first exterior wall.
 function wall(x,z,dx,dz){
   let first=1
   const l=min(x,x+dx),r=max(x,x+dx),n=min(z,z+dz),s=max(z,z+dz)
   for(const b of blocks){
     if(b.x0>r||b.x1<l||b.z0>s||b.z1<n)continue
     const p=b.shape
     for(let i=0,j=p.length-1;i<p.length;j=i++){
       const a=p[j],u=p[i][0]-a[0],v=p[i][1]-a[1]
       const cross=dx*v-dz*u
       if(abs(cross)<1e-6)continue
       const X=a[0]-x,Z=a[1]-z,t=(X*v-Z*u)/cross
       if(t<=.003||t>=first)continue
       const along=(X*dz-Z*dx)/cross
       if(along>=0&&along<=1)first=t
     }
   }
   return first
 }
 // Nearby crowns form a broad source. Survey positions remain in the
 // world frame between scans so even a quick turn keeps the same grove
 // in place. Fade down distant and screened trees before averaging.
 let groveX=0,groveZ=0
 function canopyAt(v,live,size){
   let x=0,z=0,total=0
   for(let i=floor((v.x-26)/size);i<=floor((v.x+26)/size);i++)
     for(let j=floor((v.z-26)/size);j<=floor((v.z+26)/size);j++){
       const cell=live.get(i+'_'+j),trees=cell?.data?.d?.t
       if(!trees||cell.dead)continue
       for(const tree of trees){
         const dx=tree[0]-v.x,dz=tree[1]-v.z,d2=dx*dx+dz*dz
         if(!(d2<676))continue
         const edge=1-d2/676,crown=.21+fraction(tree[2]*2,.39)
         const power=crown*edge*edge/(1+.009*d2)
         if(power<.012||d2>4&&wall(v.x,v.z,dx,dz)<.984)continue
         const weight=power/Math.sqrt(d2+10)
         total+=power;x+=dx*weight;z+=dz*weight
       }
     }
   field.canopy=clamp(total*.284)
   groveX=x/(total+.23);groveZ=z/(total+.23)
 }
 function streetsAt(v,now,exposed){
   if(now<scanAt&&abs(v.x-scanX)+abs(v.z-scanZ)<5&&abs(v.y-scanY)<2)return
   scanX=v.x;scanZ=v.z;scanY=v.y;scanAt=now+(k.eco?.39:.252)
   blocks.length=0;field.facades=field.canopy=groveX=groveZ=0
   const live=k.world?.live
   if(!exposed)return
   soho(v)
   const size=window.CityGeo?.unit||160,i=floor(v.x/size),j=floor(v.z/size)
   if(live?.size)for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
     const cell=live.get(a+'_'+b)
     if(!cell?.lots||cell.dead)continue
     for(const lot of cell.lots){
       if(lot.x1<v.x-58||lot.x0>v.x+58||lot.z1<v.z-58||lot.z0>v.z+58||
          lot.base+lot.h<v.y||lot.clearance&&lot.base+lot.clearance>v.y||!lot.shape?.length)continue
       blocks.push(lot)
     }
   }
   if(live?.size)canopyAt(v,live,size)
   let bounce=0
   for(const [dx,dz] of streets)bounce+=1-wall(v.x,v.z,dx*36,dz*36)
   field.facades=bounce/streets.length
 }
 // Read the same clock and weather fractions as daylight and the road.
 // Keep falling rain distinct from water that remains on the pavement.
 function begin(v,now,quiet,depth,flight,riding,jump,held=false){
   if(jump){
     scanAt=0
     if(lastTime>=0){reset();engine=null}
   }
   const dt=lastTime<0||jump?1:max(.001,min(.23,now-lastTime))
   lastTime=now
   const air=k.atmosphere,car=k.playerCar
   const hour=Number.isFinite(air?.hour)?(air.hour%24+24)%24:14.5
   field.day=smooth(hour-4.9)*smooth(19+13/60+.5-hour)
   field.dawn=clamp(1-abs(hour-6)/1.94)
   field.rain=fraction(air?.rain)
   field.wet=max(fraction(air?.wet),field.rain*.68)
   field.autumn=fraction(air?.autumn)
   field.wind=Number.isFinite(air?.wind)?max(0,min(2.4,air.wind)):1
   field.nearby=0
   const rail=v.railCar,enclosed=rail?rail.tunnel:car?.active&&car.surface==='tunnel'?1:0
   // The passenger rig owns its own cameras. A landmark look moves
   // outside the glass, while the rear door lets the street in before
   // the passenger's head clears the roof. Keep one running drivetrain.
   const cab=car?.active&&car.tour?k.cabView:null
   const rear=!!cab?.inside,nearWindow=rear&&cab.index===1
   const external=cab&&!rear&&!cab.focus&&!cab.leaving
   const outside=car?.active&&!car.tour&&!car.cockpit&&!car.boarding
   const bonnet=external&&cab.index===2||outside&&car.view===2&&v.range<2.3
   const chase=outside||external&&cab.index===3?fraction((v.range-1.85)/4.66):0
   const opened=smooth(fraction((car?.door||0)/(car?.doorMax||1)))
   const passengerDoor=car?.taxi&&car.doorSide===1&&!car.boarding?opened:0
   const shut=rail?1-.78*rail.door:cab?(rear?1-.87*opened:0):
     car?.active&&car.view===1&&car.boarding?
     smooth(((car.boardProgress||0)-.43)/.32)*(1-.82*fraction(car.door)):car?.cockpit?1-.47*passengerDoor:riding?1:0
   const blend=1-exp(-dt*14)
   field.follow=v.follow||0
   field.viewSide=v.side||0
   // The rear-facing camera rides ahead of the bonnet. From there the
   // engine is on the near end of the car, even at the full chase range.
   field.ahead=car?.active?chase*fraction((v.offsetX*car.fx+v.offsetZ*car.fz-.84)/3.9):0
   field.seal+=(shut-field.seal)*blend
   field.rear+=((rear?1:0)-field.rear)*blend
   field.window+=((nearWindow?1:0)-field.window)*blend
   field.bonnet+=((bonnet?1:0)-field.bonnet)*blend
   field.chase+=(chase-field.chase)*blend
   field.tunnel+=(enclosed-field.tunnel)*(1-exp(-dt*(enclosed?12:6.2)))
   field.sky=rail?rail.exposure:(1-quiet)*(1-depth)*(1-field.tunnel)*clamp(1-flight/93)
   passage(v,dt,held)
   commuter(v,dt,held)
   if(jump||held||field.held){
      lastOther=k.world?.motion?.v?.collisionHistory?.[0]?.id??lastOther
      impacts.clear()
   }
   if(held&&!field.held){
      waiting=brakingBike=null
      queueAfter=max(queueAfter,now+8)
      // Keep environmental beds running, retire the active pass-bys and
      // let endFrame release every moving source that no longer updates.
      for(const a of moving.values()){target(a.v,0,.025);a.s.stop(now+.14)}
      moving.clear();field.passing=field.people=field.peoplePan=field.seated=0
      field.ventLevel=field.ventPan=0
   }
   field.held=held
   if(held)return field
   streetsAt(v,now,!rail&&!v.deck&&flight<7&&depth<.2&&quiet<.5)
   field.treePan=unit(groveX*v.c+groveZ*v.s)
   trackPasses(v,now)
   passenger(k.rider,v,now)
   fares(v,now)
   streetLife(v,now)
   vent(v)
   return field
 }
 // Optional loops are normalized to -18 dBFS RMS. Load each on first
 // use, with no work on a dry street. A late decode only installs the
 // cue. The next live mix decides whether there is still a listener.
 function prepareLoop(state,file,id){
    if(stats[state])return
    stats[state]='loading'
    manifest.then(async index=>{
      if(!noSheet&&!index?.streetscape){stats[state]='disabled';return}
      if(omitted?.includes('data/'+file+'.ogg')){stats[state]=noSheet?'disabled':'fallback';return}
      const response=await fetch('data/'+file+'.ogg')
      if(!response.ok)throw Error('optional recording')
      const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
      if(!(buffer.duration>.38))throw Error('optional duration')
      cues[id]={id,start:0,duration:buffer.duration,rms:.126,loop:true,buffer}
      stats[state+'Bytes']=4*buffer.numberOfChannels*buffer.length
      stats[state]='ready'
    }).catch(()=>{stats[state]='fallback'})
 }
 // Deck position, helm and speed come from the same sampled pose as
 // the camera. Keep the wash astern for a moment after the ferry slows.
 let voyage=null,wake=0,diesel,deckAir
 // Use travel on the hull, not the ferry's speed over water. The
 // passenger may switch rails, stand from a bench or simply drift.
 let deckDistance=0,deckX=0,deckZ=0,deckStride=.39,deckHeel=1,afterDeck=0
 function deckSteps(q,held){
   const step=q.distance-deckDistance,x=q.localX,z=q.localZ
   const moved=hypot(x-deckX,z-deckZ)
   deckDistance=q.distance;deckX=x;deckZ=z
   if(held||q.id!==voyage||!q.walking||q.seated>.01||!(q.pace>.08&&step>=0&&step<.85&&moved<step+.15)){
     deckStride=.39
     return
   }
   deckStride+=step/stride(q.pace)
   if(deckStride<1||ctx.currentTime<afterDeck||!has('stepMetal1'))return
   deckStride%=1;afterDeck=ctx.currentTime+.143
   if(events.size>=18)return
   const plate=q.river?abs(x)>3.16:q.route==='whitehall'?abs(x)>9.01||abs(z)>41.6:abs(x)>4.05||z>12.8
   deckHeel=-deckHeel
   const pace=clamp((q.pace-1.8)/2.11)
   const level=(plate?.044:.047)*(1+.29*pace)*(1+.037*deckHeel)
   hit(choose(plate?'stepMetal':'asphalt',4),level,deckHeel*.146,jitter()+.061*pace-.038*field.wet)
   actions.deckSteps++
   if(plate)actions.deckPlates++
 }
 function passage(v,dt,held){
    const boat=v.deck
    field.shore=1
    field.rail=field.wakePan=field.wake=field.deckWind=0
    if(!boat){voyage=null;return}
    deckSteps(boat,held)
    const cat=boat.river,large=boat.route==='whitehall'
    const port=boat.side??(boat.id==='liberty:1'?-1:1)
    const load=fraction(abs(boat.speed)/(boat.cruise||(cat?9.3:large?5.46:4.21)))
    const pace=.55*load+.45*fraction(abs(boat.speed)/9.3)
    const seat=fraction(boat.seated)
    field.shore=.046+.36*(1-smooth(pace*1.82))+(boat.stop?.085:boat.approaching?.04:0)
    field.rail=-port*v.across
    if(voyage!==boat.id){voyage=boat.id;wake=pace}
    if(held)return
    wake+=(pace-wake)*(1-exp(-dt*(pace>wake?2.74:1.24)))
    const pan=field.wakePan=.44*field.rail-.55*v.bow
    field.wake=wake
    field.deckWind=(.006+.007*field.wind+.025*pace)*(1-.34*seat)
    if(has('trees')){
      if(!deckAir){
         deckAir=ctx.createBiquadFilter();deckAir.type='highpass'
         deckAir.frequency.value=1060;deckAir.Q.value=-3;deckAir.connect(room)
      }
      bed('trees',field.deckWind,.33*v.bow+.18*field.rail,1.014+.28*pace,
        deckAir,.22,.24,'deckBreeze',true,.392)
    }
    bed('water',wake*(cat?.055:.043)*(1-.13*seat),pan,.833+.494*wake,room,.176,.15,'wake',true,.601)
    prepareLoop('ferry','ferry-diesel','marine')
    const dedicated=has('marine')
    if(!dedicated){
       if(stats.ferry!=='fallback')return
       if(!files.has('powertrain')&&has('streetBusy'))request('powertrain')
       if(!has('idle'))return
    }
    const cutoff=dedicated?(large?815:cat?1540:1175)+243*load:(large?192:cat?322:254)+86*load
    if(!diesel){
       diesel=ctx.createBiquadFilter();diesel.type='lowpass'
       diesel.frequency.value=cutoff;diesel.Q.value=-3;diesel.connect(room)
    }else target(diesel.frequency,cutoff,.187)
    // The smaller catamaran's machinery is closer to the afterdeck.
    // Preserve the width of the marine recording, with a slight bias
    // towards the centre of the hull as the passenger moves to a rail.
    const level=(cat?.022:.016)+load*(cat?.027:.021)
    const pitch=dedicated?(large?.738:cat?.876:.805)+.154*load:(large?.48:cat?.675:.574)+.221*load
    bed(dedicated?'marine':'idle',level*(1+.079*seat),-.17*field.rail-.118*v.bow,
      pitch,diesel,.148,.192,'ferryMotor',!dedicated,0)
 }
 // One continuous cabin through the cut between Grand Central and the
 // viaduct. The rail service supplies its signed speed independently of
 // the seat location and the much longer distance between streamed sets.
 // The J uses the same decoded carriage as Metro-North. Its door pairs
 // face the other way and its pneumatic cue follows the service clock.
 function subwayAir(close,level,side){
   if(!has('busHiss1')||events.size>=18)return false
   hit(choose('busHiss'),level,side,close?.923:1.057)
   actions.subwayDoors=(actions.subwayDoors||0)+1
   return true
 }
 let journey,railTone,opening=0,railLoad=0
 function commuter(v,dt,held){
   const q=v.railCar
   field.train=!!q
   field.trainPace=field.trainPan=field.trainLevel=field.trainWindow=field.trainDoor=0
   if(!q){journey=null;return}
   const p=q.pose,open=field.trainDoor=q.door,local=q.localSubway
   const pace=clamp(abs(q.speed)/(local?16.35:20.378))
   if(q!==journey||held){
     journey=q;opening=open;railLoad=pace
     if(held)return
   }
   prepareLoop('commuter','commuter-rail','railRun')
   const dx=v.x-p.x,dz=v.z-p.z,right=dx*p.c-dz*p.s,along=dx*p.s+dz*p.c
   const glass=field.trainWindow=clamp((abs(right)-.23)/.96)
   const across=p.c*v.c-p.s*v.s,down=p.s*v.c+p.c*v.s
   const nearEnd=abs(along)>1?Math.sign(along):q.side
   const x=(local?1.48:-1.51)-right,z=(local?(abs(along)>4.58?6.87:2.29):q.end)*nearEnd-along
   const side=field.trainPan=.82*(x*across+z*down)/hypot(x,z,1.18)
   const closing=opening>=.96&&open<.96,arriving=opening<=.04&&open>.04
   if(!local&&(closing||arriving)&&has('busHiss1')&&events.size<18){
      const gain=.042/(1+.076*hypot(x,z))
      hit(choose('busHiss'),gain,side,closing?.91:1.028)
      actions.trainDoors++
   }
   opening=open
   railLoad+=(pace-railLoad)*(1-exp(-dt*5.2))
   field.trainPace=railLoad
   if(railLoad<.003)return
   const dedicated=has('railRun')
   if(!dedicated&&(local||stats.commuter!=='fallback'))return
   // Pull the carriage back while the overhead speaker is live. The
   // procedural wheel and traction layers cover a cold or missing file.
   const presence=(1+.077*glass)*(local?(v.cabinPA?.68:.93):1)
   const level=field.trainLevel=clamp(railLoad*16)*(.006+.038*Math.sqrt(railLoad))*
     (1+.22*field.tunnel)*presence*(dedicated?1:.62)
   const hz=dedicated?7210+990*glass-2440*field.tunnel:485+145*railLoad
   if(!railTone){
     railTone=ctx.createBiquadFilter();railTone.type='lowpass'
     railTone.frequency.value=hz;railTone.Q.value=-3;railTone.connect(room)
   }else target(railTone.frequency,hz,.133)
   const tilt=-.108*unit(right)*across-.075*unit(along*.13)*down
   const rate=dedicated?.586+.435*Math.sqrt(railLoad):.51+.267*railLoad
   bed(dedicated?'railRun':'streetQuiet',level,tilt,rate,railTone,.13,.174,'commuter',!dedicated,.02)
 }
 // A rider moves with their own bus. Keep it out of the roadside slots
 // and follow the service door and brake release from inside instead.
 let coach=null,door=0,coachSpeed=0,airAt=0
 function passenger(q,v,now){
   if(!q?.bus){coach=null;return}
   if(!files.has('powertrain'))request('powertrain')
   const speed=max(0,q.speed||0),open=q.bus.open||0
   if(q!==coach){coach=q;door=open;coachSpeed=speed;airAt=0}
   const roll=clamp(speed/12)
   bed('idle',.023+.017*roll,-.08,.66+.47*roll,room,.093,.121,'coach')
   bed('roll',.026*roll,0,.58+.51*roll,room,.106,.09,'coachTyres')
   if(now>airAt&&((open>.04)!==(door>.04)||coachSpeed>.28&&speed<=.28)){
     const p=unit((q.dx||0)*v.s-(q.dz||0)*v.c)
     hit(choose('busHiss'),.051,p*.57,open>door?.93:1.063)
     airAt=now+.47
   }
   door=open;coachSpeed=speed
 }
 // A single recorded relay or latch confirms a change of service state.
 // Neither money accumulating on the meter nor an abandoned job counts.
 let jobs=null
 function fares(v,now){
   const service=k.fares,car=k.playerCar,total=service?.stats
   if(!total){jobs=null;return}
   const tour=!!(car?.active&&car.tour)
   const taxi=service.mode==='taxi'&&car?.active&&car.taxi&&!tour
   const hired=!!(taxi&&car.hired),courier=service.mode==='courier'
   if((taxi||courier)&&!files.has('coachwork'))request('coachwork')
   const angle=(taxi||tour)&&car.doorSide===1&&!car.boarding?clamp((car.door||0)/(car.doorMax||1)):0
   if(!jobs){
     jobs={rides:total.rides,deliveries:total.deliveries,hired,angle}
     return
   }
   const j=jobs
   if((taxi||tour)&&has('handle')){
     // Project the right rear door in the current view. From behind the
     // car it is nearer the centre and quieter than from the back seat.
     const dx=-(car.fz||0)*.89-(car.fx||0)*.84-v.offsetX
     const dz=(car.fx||0)*.89-(car.fz||0)*.84-v.offsetZ
     const right=.79*(dx*v.c+dz*v.s)/hypot(dx,dz,.86),level=1-.32*field.chase
     if(angle>.055&&j.angle<=.055&&k.fareBrake){
       j.door={opened:now,closing:false}
       hit('handle',.043*level,right,1.035)
       hit(hired||tour?'open2':'open1',.037*level,right,1.018,.06)
     }
     if(j.door){
       if(!j.door.closing&&j.angle>.81&&angle<j.angle){
          j.door.closing=true
          hit('seat',.024*level,right*.7,hired?1.075:.98)
       }
       if(angle<.071&&angle<j.angle){
          if(now-j.door.opened>.3&&j.door.closing){
            hit(car.cockpit||tour&&k.cabView?.inside?'insideClose':'close2',.089*level,right,1.011)
            actions.passengerDoors++
          }
          j.door=null
       }
       if(!k.fareBrake||j.door&&now-j.door.opened>4)j.door=null
     }
     if(hired&&!j.hired){
       hit('blinker1',.031,.095,1.184,.084,dry)
       actions.pickups++
     }
     if(taxi&&total.rides>j.rides){
       hit('blinker2',.032,.095,1.139,.037,dry)
       actions.rides++
     }
   }else j.door=null
   if(courier&&total.deliveries>j.deliveries&&has('unlock')){
     hit('cloth2',.012,.16,.953)
     hit('unlock',.03,.082,1.224,.051,dry)
     actions.deliveries++
   }
   j.angle=angle;j.hired=hired;j.rides=total.rides;j.deliveries=total.deliveries
 }
 // Hold only a few foreground actors. Query the walker's existing
 // spatial shortlist at a lower rate, then read each live foot phase.
 const nearFeet=[],ranks=[]
 let groupX=0,groupZ=0,groupSize=0,seated=0
 let shoes=new WeakMap(),pedAt=0,scatterAt=0,wakeAt=0,wakes=new WeakMap(),tyreBand
 let brakingBike,brakingSpeed=0,brakingAt=0,warningCheck=0
 const warned=new WeakMap()
 function tyreTone(){
   if(!tyreBand){
      tyreBand=ctx.createBiquadFilter();tyreBand.type='highpass'
      tyreBand.frequency.value=714;tyreBand.Q.value=-3;tyreBand.connect(room)
   }
   return tyreBand
 }
 // Reuse just the upper road texture, leaving the wheel hub and pedal
 // state independent. A hard stop takes about five m/s off each second.
 let cycle,cycleAt=0,cycleSpeed=0,rollingAt=0
 function bicycle(r,fast,ground){
   const now=ctx.currentTime,dt=now-cycleAt
   const fresh=cycle!==r||dt>.18||dt<=0
   if(fresh||fast<1.86)rollingAt=now
   const brake=fresh||r.speed<=0?0:clamp(((cycleSpeed-fast)/dt-2.75)/2.25)
   cycle=r;cycleSpeed=fast;cycleAt=now
   if(fast<.16)return
   if(now-rollingAt>2.4&&!files.has('powertrain'))request('powertrain')
   const soft=ground==='grass'||ground==='soft',rough=ground==='gravel'||ground==='stone'
   const pace=clamp(fast/7.4),side=field.viewSide*.76
   const contact=pace*(1-.49*field.follow)*(soft?.63:rough?1.22:r.bridge?1.13:1)
   const spray=contact*field.wet*field.sky
   if(has('roll'))bed('roll',contact*(.017+.014*brake+.006*clamp(abs(r.lean||0)*4)),
     side,(.843+.321*pace)*(rough?.86:1),tyreTone(),.073,.081,'cycleRoad',true,.384)
   if(spray>.027&&has('water'))bed('water',.022*spray,side,.84+.683*pace,
     tyreTone(),.087,.098,'cycleSpray',true,.735)
 }
 function streetLife(v,now){
   field.people=field.peoplePan=field.seated=0
   const car=k.playerCar
   if(!has('concrete1')||k.flying||k.rider||field.sky<.32||field.seal>.67||
      car?.active&&abs(car.speed)>8.4){nearFeet.length=0;pedAt=0;return}
   const limit=k.eco?2:3
   if(now>=pedAt){
     pedAt=now+(k.eco?.216:.163);nearFeet.length=ranks.length=0
     groupX=groupZ=groupSize=seated=0
     const pedestrians=k.world?.motion?.p
     function include(x,z,dx,dz,pace,y,o,atTable=false){
       if(!o||o.bike||o.enclosed||o.shopFade<.2||!Number.isFinite(x+z+y)||abs(y+1.47-v.bodyY)>1.74)return
       const X=x-v.x,Z=z-v.z,d=X*X+Z*Z
       if(d>256||d>2.25&&wall(v.x,v.z,X,Z)<.985)return
       // The low-level recorded crowd also follows a line of people
       // waiting at a crossing. Keep the bearing in world space so a
       // quick turn can pan without repeating the spatial query.
       const range=hypot(X,Z,1.55),voice=atTable?(o.talk?.94:o.dining?.68:.42):o.rest?.68:1
       const weight=(.75*clamp((10.9-range)/9.35)+.25*clamp((16-range)/10))*voice*fraction(o.shopFade,1)
       groupSize+=weight;groupX+=weight*X/range;groupZ+=weight*Z/range
       if(atTable){seated+=weight;return}
       if(d>39.69||o.rest||pace<.36||!Number.isFinite(o.gait))return
       let i=ranks.length
       if(i>=limit&&d>=ranks[i-1])return
       while(i&&ranks[i-1]>d){
         if(i<limit){nearFeet[i]=nearFeet[i-1];ranks[i]=ranks[i-1]}
         i--
       }
       ranks[i]=d;nearFeet[i]=o
     }
     pedestrians?.nearPeds?.(v.x,v.z,16,include)
     // Occupied tables and steps are absent from the walking collision
     // list. Read the uncropped occupants, including those behind us.
     const sitting=pedestrians?.seating?.social
     if(sitting)for(const o of sitting){
       if(abs(o.x-v.x)>16||abs(o.z-v.z)>16||o.party||o.jazz||o.enclosed)continue
       const h=(k.height?.(o.x,o.z)||0)+(o.platform||0)
       include(o.x,o.z,0,0,0,h,o,true)
     }
   }
   let side=0,weight=0
   for(const o of nearFeet){
     const dx=o.x-v.x,dz=o.z-v.z,d=hypot(dx,dz,1.36)
     if(!Number.isFinite(d)||d>6.5||o.rest||o.shopFade<.2||k.roadActors?.hidden?.(o))continue
     const p=(dx*v.c+dz*v.s)/d,near=clamp((6.5-d)/5.2)
     weight+=near;side+=near*p
     // Animated heels land half a gait cycle apart. Suppress catch-up
     // after a stream handoff, a stopped walker or a missing pose.
     const phase=o.gait%1
     let state=shoes.get(o)
     if(!state){state={phase,at:now};shoes.set(o,state)}
     const contact=(phase>=.5)!==(state.phase>=.5)&&(phase-state.phase+1)%1<.38&&now-state.at<.21
     state.phase=phase;state.at=now
     if(!contact||now<scatterAt||events.size>=15||wall(v.x,v.z,dx,dz)<.984)continue
     const ground=o.platform??0
     const surface=ground===-.145?'asphalt':ground===-.173||ground===.017?'grass':
       ground===-.158?'gravel':ground===.007?'stone':'concrete'
     const pitch=(o.jog?1.075:.985)*jitter()/max(.88,min(1.14,o.scale||1))
     const rms=.024*near/(1+.113*d*d)*(1-.79*field.seal)
     if(rms>.0015){
       hit(choose(surface,4),rms,.91*p,pitch,d/343)
       scatterAt=now+.074;actions.steps++
     }
   }
   const voices=weight+.44*groupSize
   field.people=clamp(weight*.33+groupSize*.158)
   field.seated=clamp(seated*.25)
   if(voices)field.peoplePan=unit((side+.44*(v.c*groupX+v.s*groupZ))/voices)
   const crew=k.walkers,bikes=crew?.bikes
   // A greenway or bridge rider can be visible to a walker without
   // needing a traffic collision token. Include the rendered riders.
   const actors=!car?.active&&crew?.active
   const list=car?.active?bikes?.roadRiders:actors||bikes?.visibleRiders
   if(!list?.length)return
   const n=actors?min(list.length,crew.stats?.drawn??list.length):list.length
   let rider,dist=9
   for(let i=0;i<n;i++){
     const q=list[i]
     if(!q||actors&&!q.bike||q===k.bikeRide?.bike||!(q.speed>=1.2)||q.visibility<.19||
       abs(q.x-v.x)>dist||abs(q.z-v.z)>dist||k.roadActors?.hidden?.(q))continue
     const floor=actors&&k.height?k.height(q.x,q.z)+(q.platform||0):(q.ground??v.y-1.5)
     const d=hypot(q.x-v.x,q.z-v.z,floor+.77-v.y,1.25)
     if(d<dist){rider=q;dist=d}
   }
   if(!rider)return
   const dx=rider.x-v.x,dz=rider.z-v.z
   if(wall(v.x,v.z,dx,dz)<.985)return
   const pan=(dx*v.c+dz*v.s)/dist,pace=clamp(rider.speed/7.4)
   const level=clamp((9-dist)/7.65)*pace*(1-.8*field.seal)
   if(!files.has('powertrain'))request('powertrain')
   if(has('roll'))bed('roll',level*(.024+.013*field.wet),.89*pan,.914+.258*pace,tyreTone(),.058,.08,'bikeTyre',true)
   const rx=rider.speed*rider.dx-v.vx,rz=rider.speed*rider.dz-v.vz
   const arrival=-(dx*rx+dz*rz)/max(1,rx*rx+rz*rz)
   // Use the rider's own reason for yielding and a measured drop in
   // speed. A person simply passing a bike lane should hear its tyres.
   const yielding=car?.active?rider.wait==='vehicle'&&!car.tour&&!k.fareBrake&&!k.fareWalk:
     rider.wait==='visitor'
   const X=rider.x-v.bodyX,Z=rider.z-v.bodyZ,bodyArrival=-(X*rx+Z*rz)/max(1,rx*rx+rz*rz)
   if(yielding&&rider===brakingBike&&now-brakingAt<.16&&now>warningCheck&&
      rider.speed>1.94&&brakingSpeed-rider.speed>.068&&bodyArrival>.44&&bodyArrival<1.69&&
      dist>2.88&&dist<8.2&&abs(X*rider.dz-Z*rider.dx)<1.46&&now>=(warned.get(rider)||0)){
      warningCheck=now+.9
      warnRider?.(rider,()=>{
        warned.set(rider,ctx.currentTime+82)
        actions.cycleWarnings++
      })
   }
   brakingBike=rider;brakingSpeed=rider.speed;brakingAt=now
   if(now>=wakeAt&&now>=(wakes.get(rider)||0)&&dist<4.3&&events.size<15&&
      arrival>.03&&arrival<.342&&rx*rx+rz*rz>10){
      hit(choose('swish'),.024*level,.83*pan,1.11)
      wakeAt=now+.88;wakes.set(rider,now+4.8);actions.cycles++
   }
 }
 // Isolate the air in the recorded breeze. Use the visible outlet's
 // actual height and plume strength. A grate is much quieter than a
 // stack and becomes inaudible as soon as its short wisp disperses.
 let airBand
 function vent(v){
   field.ventLevel=field.ventPan=0
   if(!k.steam?.near||!has('trees')||!field.sky||k.flying)return
   const q=k.steam.near(v.x,v.z,13)
   if(!q||!(q.power>.029))return
   const dx=q.x-v.x,dz=q.z-v.z,dy=q.y-v.y,d=hypot(dx,dz,dy,1)
   const ventRange=q.kind==='grate'?6.8:13
   if(!(d<ventRange)||wall(v.x,v.z,dx,dz)<.982)return
   const near=clamp((ventRange-d)/(ventRange-2))/(1+.087*d*d)
   const level=.039*fraction(q.power)*near*field.sky*(1-.84*field.seal)
   if(level<.00094)return
   if(!airBand){
     airBand=ctx.createBiquadFilter()
     airBand.type='highpass';airBand.frequency.value=1900;airBand.Q.value=-3
     airBand.connect(room)
   }
   const rate=1.286*(1+.093*unit((dx*v.vx+dz*v.vz)/(d*32)))
   const pan=unit((dx*v.c+dz*v.s)/d)*.946
   field.ventLevel=level;field.ventPan=pan
   bed('trees',level,pan,rate,airBand,.092,.08,q,true)
 }
 // Airborne rain and lingering tyre spray respond independently. Keep
 // the filtered shore recording as a fallback until the first storm is
 // decoded. A separate bed key permits the two recordings to crossfade.
 let rainTone,rainTop
 function rainfall(){
   const wet=field.rain*field.sky
   field.rainLevel=0
   if(wet<.009)return
   if(!field.held)prepareLoop('rain','street-rain','showers')
   const dedicated=has('showers'),floor=dedicated?152:640
   // Tame bright spray outdoors. Glass takes out the sizzle but lets
   // through more of the lower patter, especially by the side window.
   const glass=1-(dedicated?.515:.68)*field.seal+.071*field.window+.05*field.trainWindow
   const level=field.rainLevel=(dedicated?.026:.039)*wet*glass
   if(!rainTone){
      rainTop=ctx.createBiquadFilter();rainTop.type='lowpass';rainTop.Q.value=-3;rainTop.connect(dry)
      rainTone=ctx.createBiquadFilter();rainTone.type='highpass';rainTone.Q.value=-3
      rainTone.frequency.value=floor;rainTone.connect(rainTop)
   }else target(rainTone.frequency,floor,.21)
   const cutoff=dedicated?7510-5110*field.seal+360*field.window:11700-9380*field.seal
   target(rainTop.frequency,cutoff,.103)
   if(dedicated)bed('showers',level,.015,.954+.046*field.wind,rainTone,.18,.21,'showers',false,.17)
   else bed('water',level,.034,1.43+.096*field.wind,rainTone,.18,.21,'rain')
 }
 function ambience(x,z,yaw,density,open,urban,park,water,hall,jet,bearing,waterPan,now,stationDepth=0){
   if(!has('streetBusy')){if(rainOnly)rainfall();return}
   const {day,dawn,wind,rain,autumn,nearby}=field
   const busy=clamp(.16+density*.94),a=clamp(open*(1-hall)),green=park*a
   const city=(1-.67*hall)*(1-.32*green)
   const pulse=sin(now*.304+x*.002)*.035
   const activity=.48+.52*day
   const space=1-.36*nearby
   bed('streetQuiet',(.032-.019*busy)*city*(.78+.22*day),pulse,.986,street,.28)
   bed('streetBusy',(.007+.032*busy)*city*activity*space,-pulse,1.007,street,.231)
   // Downstairs the platform voices stay present even with the street
   // bus closed. Inside the train they follow the gap between door leaves.
   let people=field.train?.005+.005*field.trainDoor:clamp(urban*.8+green*.4+hall*.39)*(.006+.012*busy)
   if(stationDepth)people=stationDepth<0?.0032+.011*field.trainDoor:max(people,.012*stationDepth)
   const gathered=field.people||0
   // Let the stereo recording carry the diffuse voices on its own. A
   // quieter gathering at the far curb should still favour its true side.
   const side=.47*gathered*(1.93-.93*gathered)*(field.peoplePan||0)
   bed('crowd',people*(.24+.76*day)*(1-.57*rain*(1-hall))*(1+.43*gathered+.29*(field.seated||0)),side,.994,room,.36)
   const foliage=field.canopy||0,canopy=field.treePan||0
   const shelter=green*(1+.17*foliage)+a*(1-park)*.186*smooth((foliage-.34)/.57)
   const birds=.027*shelter*day*(1+.44*dawn)*(1-.81*rain)*(1-.54*autumn)
   bed('parkBirds',birds,.56*canopy,.974,dry,.33)
   const rustle=a*(.002+.017*park+.007*foliage)*(1+.14*sin(.672*now))*(.31+.69*wind)*(1+.36*autumn+.32*rain)
   if(!voyage)bed('trees',rustle,.39*canopy,.96+.059*wind,dry,.31)
   bed('water',(.042*water*a+.043*jet),jet>water*a?bearing*.73:waterPan*.72,jet>.4?1.117:.923,room,.224)
   rainfall()
 }
 // Follow the actual vehicle even when another driver takes its engine
 // slot. These are recording-relative peak times, measured in seconds.
 const passPeak={pass1:1.48,pass2:2.2,pass3:2.52}
 const moving=new Map()
 let passed=new WeakMap(),passAt=0,lastPass=''
 // One small filter per active pass or occupied foreground slot. Soften
 // the high end behind the head and much more behind an exterior wall.
 function sourceTone(a,d,front){
   const hz=a.hidden?836:12200-5480*clamp(-front)-3870*clamp(d/43)
   if(!a.tone){
     const f=a.tone=ctx.createBiquadFilter()
     f.type='lowpass';f.frequency.value=hz;f.Q.value=-3;f.connect(street)
   }else target(a.tone.frequency,hz,.063)
   return a.tone
 }
 function trackPasses(v,now){
   for(const [q,a] of moving){
     const dx=q.x-v.x,dz=q.z-v.z,d=hypot(dx,dz,1.6)
     if(!Number.isFinite(d)||d>55||q.active===false||q.speed<1.3){
       target(a.v,0,.035);a.s.stop(now+.18);moving.delete(q)
       continue
     }
     const side=(dx*v.c+dz*v.s)/d,front=(dx*v.s-dz*v.c)/d
     if(now>=a.wallAt){
       a.wallAt=now+.147
       a.hidden=d>5&&wall(v.x,v.z,dx,dz)<.986
     }
     sourceTone(a,d,front)
     target(a.p,.935*side,.029)
     target(a.v,a.level*clamp((41-d)/26)*(.89+.11*front)*(a.hidden?.18:1),.052)
     if(!a.hidden)field.nearby=max(field.nearby,clamp(1-d/18))
   }
   field.passing=moving.size
 }
 function pass(q,v,dx,dz,dy,rx,rz,bus,now){
   if(now<passAt||now<(passed.get(q)||0)||q.speed<2.3||abs(dy)>3.8||
      moving.size>=(k.eco?1:2)||events.size>=18||!active())return
   const speed2=rx*rx+rz*rz
   if(speed2<21)return
   const arrival=-(dx*rx+dz*rz)/speed2
   if(arrival<.053||arrival>1.34)return
   const gap=hypot(dx+rx*arrival,dz+rz*arrival)
   // Leave room for a car braking in the listener's own lane.
   if(gap<1.02+(k.playerCar?.active?.94:0)||gap>9.6)return
   const speed=Math.sqrt(speed2)
   // Alternate close and more distant views in a procession. Let the
   // wet tyre recording lead after a gap in traffic.
   const recent=now-passAt<5?lastPass:''
   let id=field.wet>.58&&recent!=='pass2'?'pass2':
     gap>6.3?'pass3':speed>15?'pass1':random()<.68?'pass1':'pass3'
   if(id===recent)id=id==='pass1'?'pass3':'pass1'
   const clip=cues[id]
   if(!clip)return
   const pitch=(bus?.804:.906)+min(.282,speed*.01)+.054*(random()-.5)
   const skip=max(0,passPeak[id]-arrival*pitch)
   const rms=(bus?.094:.077)*(1-.52*gap/10)*(.59+.41*clamp(speed/14))
   const d=hypot(dx,dz,1.6),side=(dx*v.c+dz*v.s)/d
   const filter=sourceTone({},d,(dx*v.s-dz*v.c)/d)
   const a=voice(clip,filter,0,.935*side,pitch,true)
   a.tone=filter;a.wallAt=now+.147;a.level=volume(clip,rms)
   a.done=()=>{filter.disconnect();if(moving.get(q)===a)moving.delete(q)}
   moving.set(q,a);events.add(a.s);stats.fired[id]=(stats.fired[id]||0)+1
   target(a.v,a.level,.025)
   a.s.start(now,clip.start+skip,clip.duration-skip)
   lastPass=id;passAt=now+1.34+.39*clamp(1-speed/21)+.16*gap/10
   passed.set(q,now+6.7);field.passing=moving.size
 }
 // Look past the closest engine slots to a driver who has really been
 // delayed. Following a queue to its head avoids honking behind a light,
 // crossing or bus stop. The path is read-only and uses no traffic query
 // unless the player has left a car across another lane.
 let hornScan=0,hornAfter=0,queueAfter=11,waiting=null
 const honked=new WeakMap()
 function streetHorns(v,now,density,city,ground){
   if(now<hornScan||now<hornAfter)return
   hornScan=now+.37
   const road=k.world?.motion?.v,drivers=road?.drivers,car=k.playerCar
   if(!drivers||k.flying||k.rider||k.skiff||k.fareWalk||k.fareBrake||
      city<.18||field.sky<.48||events.size>=15||!active()||
      (k.time?.value??now)-k.streetHorn?.at<6){waiting=null;return}
   const queue=density>.35&&now>=queueAfter
   const stopped=car?.active?!car.tour&&!car.boarding&&!car.guardDoor&&abs(car.speed)<.33:
     !k.seated&&!k.bikeRide?.riding&&ground==='road'&&abs(v.vx)+abs(v.vz)<.29
   if(!queue&&!stopped){waiting=null;return}
   let who,obstructed,rank=Infinity,X,Z,Y
   for(const q of drivers){
     if(!q.active||q.bus||!q.brake||q.speed>.46||q.want>.64||q.fresh||
        q.reaction?.motion||abs(q.x-v.x)>43||abs(q.z-v.z)>43||now<(honked.get(q)||0))continue
     let blocked=false
     if(!q.ahead&&!q.waitCause&&stopped){
       const dx=(car?.active?car.x:v.bodyX)-q.x,dz=(car?.active?car.z:v.bodyZ)-q.z
       const gap=dx*q.dx+dz*q.dz-q.len*.5,side=abs(dx*q.dz-dz*q.dx)
       // A normal driver waiting in line or loading passengers is left
       // alone. For a visitor on foot, require a prolonged stop in-lane.
       blocked=car?.active?gap>0&&gap<4&&side<2.7&&q.dx*car.fx+q.dz*car.fz<.56&&
         road.playerDistance?.(q)<1.4:gap>.45&&gap<2.1&&side<.88
     }
     if(!blocked){
       if(!queue||!q.ahead&&q.waitCause!=='queue')continue
       let head=q
       for(let i=0;i<10&&head.ahead&&(!head.waitCause||head.waitCause==='queue')&&
          !head.bus&&head.speed<.82;i++)head=head.ahead
       if(head.ahead||head.bus||head.waitCause!=='queue'||head.speed>.82)continue
     }
     const nose=min(2,q.len*.38),dx=q.x+q.dx*nose-v.x,dz=q.z+q.dz*nose-v.z
     const d=dx*dx+dz*dz,cost=d*(blocked?.08:1)*(q===waiting?.q ? .6:1)
     if(!(cost<rank)||d>43*43||!blocked&&d<4.8*4.8)continue
     const y=q.r?.deck?q.roadY:q.dirty?k.height?.(q.x,q.z):q.y
     if(!Number.isFinite(y)||abs(y+.9-v.y)>3.25||wall(v.x,v.z,dx,dz)<.985)continue
     X=dx;Z=dz;Y=y;rank=cost;who=q;obstructed=blocked
   }
   if(!who){waiting=null;return}
   if(waiting?.q!==who||waiting.blocked!==obstructed||now-waiting.last>.9){
     waiting={q:who,blocked:obstructed,start:now,last:now}
     return
   }
   waiting.last=now
   if(now-waiting.start<(obstructed?4.1:4.9)+(who.serial||0)%7*.267)return
   const d=hypot(X,Z,Y+.9-v.y,1.6)
   const pan=.93*(X*v.c+Z*v.s)/d,front=(X*v.s-Z*v.c)/d
   const strength=(obstructed?.08:.071)*(.82+.18*front)*(.73+.27*field.day)/(1+d*.055)
   const before=events.size
   hit(choose('horn',3),strength,pan,(who.model===6?.89:.962)+random()*.074,d/343,street,true)
   if(events.size===before)return
   reportHorn?.(X+v.x,Y,Z+v.z)
   actions.horns++
   if(obstructed)actions.blockedHorns++
   honked.set(who,now+96);waiting=null
   hornAfter=now+21
   queueAfter=now+(29+random()*23)*(1.9-.9*field.day)
 }
 // The existing nearest-driver slots own at most one resonant engine
 // and one road contact each. The quieter distant bed fills the gaps.
 const brakes=new WeakMap()
 let nextAir=0
 function pressure(q,speed,level,p,d,now){
   let a=brakes.get(q)
   if(!a){
     if(speed<3.45)return
     a={cooldown:0,at:now,speed,slow:0,high:speed}
     brakes.set(q,a)
   }
   const dt=now-a.at,drop=a.speed-speed
   if(dt>.24||drop<-.12||speed>a.high){a.high=speed;a.slow=0}
   if(drop>.014&&dt<.24)a.slow+=dt
   if(a.speed>.38&&speed<=.38){
     // The pressure release is a truck recording. Keep it separate
     // from buses and require a sustained slowing from road speed.
     if(now>nextAir&&now>a.cooldown&&a.high>3.45&&a.slow>.33&&level>.12&&
        events.size<15&&has('busHiss1')&&active()){
       const strength=clamp((a.high-2)/6)
       hit(choose('busHiss'),level*(.026+.017*strength),p,.887+.119*strength,d/343,street)
       actions.brakes++;nextAir=now+9.8;a.cooldown=now+47
     }
     a.high=0;a.slow=0
   }
   a.at=now;a.speed=speed
 }
 function traffic(q,slot,v,d,p,dx,dz,dy,rx,rz,doppler,load,level,now){
   if(now>=slot.wallAt){
     slot.wallAt=now+(k.eco?.264:.162)
     slot.hidden=abs(dy)>4.8&&d<28||d>5&&d<58&&wall(v.x,v.z,dx,dz)<.986
   }
   const visible=slot.hidden?.19:1
   const speed=max(0,q.speed||0),bus=!!q.bus
   if(!bus&&q.model===6&&d<25&&!slot.hidden&&abs(dy)<3.2&&abs(v.vx)+abs(v.vz)<10)
      pressure(q,speed,level,p,d,now)
   if(d<40&&!slot.hidden)pass(q,v,dx,dz,dy,rx,rz,bus,now)
   if(d>42||slot.index>=(k.eco?2:3))return visible
   if(!has('roll')){
     if(d<26&&speed>1.8&&!files.has('powertrain'))request('powertrain')
     return visible
   }
   const weight=min(1.23,level)*visible*clamp((42-d)/15)
   const roll=clamp(speed/13),heavy=bus||q.model===5||q.model===6
   const note=(heavy?.697:.895+((q.model||0)%5)*.039)+(.53*roll+.154*load)*(heavy?.72:1)
   const tone=sourceTone(slot,d,(dx*v.s-dz*v.c)/d)
   if(!slot.motorKey){slot.motorKey='motor@'+slot.index;slot.roadKey='road@'+slot.index}
   bed(heavy?'idle':'motor1',weight*(.011+.017*load+.008*roll),p,note*doppler,tone,.059,.061,slot.motorKey)
   bed('roll',weight*roll*(.034+.022*field.wet),p,(.638+.456*roll)*doppler,tone,.051,.04,slot.roadKey)
   field.nearby=max(field.nearby,clamp(weight)*roll)
   return visible*.36
 }
 let heel=1,stamp=-1,phase=0,stepAt=0,stepYaw=0,prevSpeed=0,pivot=0,launched=0,landed=0,clothAt=0
 // Half-stride distances from the Nocturne walk and run clips. Carry
 // surplus distance so a slow rendering frame does not slow the shoes.
 function stride(speed){
   if(speed<1.4)return .44649+.28151*clamp((speed-.48)/.92)
   if(speed<2.28)return .728+.0965*(speed-1.4)/.88
   if(speed<3.15)return .8245+.36237*(speed-2.28)/.87
   return 1.18687+.25863*clamp((speed-3.15)/1.05)
 }
 const surfaces={road:'asphalt',tile:'stone',sand:'gravel',soft:'grass',metal:'stepMetal'}
 // Only during the scripted walk to or from a driver door. Distance
 // can run backwards on exit. Never catch up after a pause or jump.
 function approach(d,m,car,v,now){
   const step=abs(m.distance-(d.walk??m.distance))
   d.walk=m.distance
   if(!has('concrete1')||step<=0||step>.72||m.speed<.11)return
   d.stride=(d.stride??.42)+step/stride(m.speed)
   if(d.stride<1||now<(d.after||0))return
   d.stride%=1;d.after=now+.137
   const dx=m.x-v.x,dz=m.z-v.z,r=hypot(dx,dz,v.y-m.y,.76)
   const pan=.84*(dx*v.c+dz*v.s)/r
   const ground=m.y-car.y>.085?'concrete':car.surface==='setts'?'stone':'asphalt'
   hit(choose(ground,4),.055/(1+.137*r),pan,jitter()+.056*clamp((m.speed-2)/3))
 }
 let nextSill=0
 function threshold(listener,now,heading){
   if(!listener||now<nextSill)return
   const site=k.portals?.site?.(listener.bodyX,listener.bodyZ)
   if(!site||site.p.manual||!Number.isFinite(site.u+site.p.y+site.v)||abs(site.u)>.59||
      abs(listener.bodyY-site.p.y-1.655)>1.22)return
   const {p}=site
   // The glass leaf already stands open. Change the actual foot contact
   // where it falls on the metal sill or the outside stone landing.
   const heel=site.v+.135*(sin(heading)*p.s-cos(heading)*p.c)
   if(heel>=-.153&&heel<=.218){
      nextSill=now+.74;actions.thresholds++
      return 'stepMetal'
   }
   if(heel>.218&&heel<max(.355,p.stairs?.run||0,(p.gap||0)+.18))return 'stone'
 }
 function onFoot(ground,travel,yaw,now,enabled,listener){
   const m=k.footMotion
   if(!m||!has('concrete1'))return false
   const value=surfaces[ground]||ground
   const surface=has(value+'1')?value:'concrete'
   const soft=surface==='grass'||surface==='gravel'
   const wet=field.wet*field.sky
   if(!enabled||stamp<0||travel<stamp||travel-stamp>1.8){
     stamp=travel;phase=0;stepYaw=yaw;prevSpeed=0;launched=m.launch;landed=m.landing
     return true
   }
   const speed=m.speed||0,run=clamp((speed-2.85)/2.74)
   const heading=speed>.1&&Number.isFinite(m.vx+m.vz)?Math.atan2(m.vx,-m.vz):yaw
   const rear=field.follow,foot=1-.39*rear,fabric=1-.54*rear
   const width=(1-.61*rear)*cos(heading-yaw),side=.78*field.viewSide
   if(launched!==m.launch){
     launched=m.launch
     hit(choose(soft?'gritTurn':'scuff',3),.042*foot,side+.12*width*heel,jitter()*.91)
     hit(choose('swish'),.027*fabric,side-.23*width*heel,jitter(),.071,dry)
   }
   if(m.air){stamp=travel;phase=0;return true}
   if(landed!==m.landing){
     landed=m.landing;stamp=travel;stepAt=now+.129;phase=0
     const force=clamp(m.landingSpeed*.185)
     hit(choose(soft?'softLand':'hardLand'),(.054+.086*force)*foot,side-.123*width*heel,jitter())
     hit(choose(surface,4),.047*foot,side+.17*width*heel,.891*jitter(),.054)
     hit(choose('cloth',4),.026*fabric,side,jitter(),.083,dry)
   }
   const angle=prevSpeed>.1?abs(Math.atan2(sin(heading-stepYaw),cos(heading-stepYaw))):0
   if(speed>.1)phase+=(travel-stamp)/stride(speed)
   else phase=0
   stamp=travel
   if(phase>=1&&now>=stepAt){
     stepAt=now+.134;phase%=1;heel=-heel
     const pitch=jitter()+.058*run+.012*heel-.047*wet
     const rms=(.061+.035*run)*(1+.045*heel)*(.96+.08*random())
     const entry=threshold(listener,now,heading),sill=entry==='stepMetal'
     hit(choose(entry||surface,4),rms*foot*(sill?.79:1),side+.163*width*heel,pitch*(sill?1.062:1))
     if(now>=clothAt){
       hit(choose('cloth',4),((sill?.016:.011)+.009*run)*fabric,side-.07*width*heel,jitter(),.039,dry)
       clothAt=now+.231
     }
     if(run>.35||soft||wet>.19)hit(choose(soft?'gritTurn':'scuff',3),
       (.014+.011*run+.01*wet)*foot,side-.105*width*heel,jitter()*(1+.21*wet),.082)
   }
   if(now>=pivot&&(prevSpeed>2.03&&speed<.71||angle>.34&&speed>.15)){
     hit(choose(soft?'gritTurn':'scuff',3),(.029+.012*run)*foot,side+.135*width*heel,jitter(),.017)
     pivot=now+.36
   }
   prevSpeed=speed;stepYaw=heading
   return true
 }
 // Crossfade the two neighbouring recordings on a logarithmic RPM
 // axis. A shared target RPM keeps each bank on pitch through a shift.
 function harmonics(list,hz,level,pan,bus){
   let i=0
   while(i+2<list.length&&list[i+1].rpm<hz)i++
   const a=list[i],b=list[i+1]
   const theta=.5*PI*clamp(log(hz/a.rpm)/log(b.rpm/a.rpm))
   bed(a.id,level*cos(theta),pan,hz/a.rpm,bus,.045,.026)
   bed(b.id,level*sin(theta),pan,hz/b.rpm,bus,.045,.026)
 }
 const ratios=[0,434,283,199,151,117,92]
 let engine
 function drive(car,e,speed,c,s,bias,rolling,now){
   vehicle()
   const inCar=car.tour?k.cabView?.inside:car.cockpit,reverse=!!car.reverse
   const throttle=clamp(car.throttle||0),accel=(car.accel||0)*(reverse?-1:1)
   const demand=throttle*clamp(.71+.061*accel+.082*fraction(car.wear))
   const spread=1-.72*field.chase,centre=.51*field.viewSide
   const nose=centre+s*(.26+.121*field.rear)*spread,w=clamp(speed/24)
   if(!engine||engine.car!==car||engine.bus!==e.filter){
     let gear=1
     while(!reverse&&gear<6&&speed*ratios[gear]>4930)gear++
     engine={car,bus:e.filter,rpm:950,at:now,gear,start:0,next:0,load:demand}
   }
   const a=engine,dt=min(.136,max(.002,now-a.at))
   a.at=now;a.load+=(demand-a.load)*(1-exp(-dt*(demand>a.load?21:12)))
   const load=a.load
   const skid=clamp(car.slip||0),rub=clamp(car.scrape||0)
   const steer=car.steer||0,slipPan=unit(centre+(.625*c*unit(steer*2)+s*.16+.32*bias*c)*spread)
   const {seal,wet}=field,stone=car.surface==='setts',bridge=car.surface==='bridge'
   const forces=car.wheelLoad
   const weight=forces?Math.sqrt(min(2,max(0,(forces[0]+forces[1]+forces[2]+forces[3])*.25))):1
   const tread=rolling*weight*(1-.306*seal-.18*field.chase)*(stone?1.23:bridge?1.16:1)
   const wheelPan=unit(centre+(.68*bias*c+.082*s)*spread)
   const spray=wet*(1-.83*field.tunnel)
   bed('roll',tread*(.011+.042*w)*(1+.22*spray),wheelPan,(.69+.571*w)*(stone?.84:bridge?1.094:1),e.filter,.071,.067)
   if(spray>.015&&rolling&&has('water')){
      if(!a.spray){
        const f=a.spray=ctx.createBiquadFilter()
        f.type='highpass';f.frequency.value=1090;f.Q.value=-3;f.connect(e.filter)
      }
      bed('water',tread*spray*(.006+.065*w),unit(wheelPan-.27*s),.814+.707*w,a.spray,.095,.079,'tyreSpray')
   }
   bed('scrub',rolling*skid*(.019+.039*w),slipPan,.788+.31*w,e.filter,.032)
   bed('skid',clamp((speed-2)*.189)*clamp((skid-.24)*1.61)*.106*(1-.48*wet),slipPan,.86+skid*.15+.082*w,e.filter,.026)
   if(rub>.015&&rolling){
     const q=car.impact,end=q?.kind==='kerb'
     const panel=.8*c*(q?.side||0)+.47*s*(q?.along||0)
     bed(end?'rub2':'rub1',(.033+.083*w)*rub*rolling,unit(centre+spread*panel),.772+.52*w,e.filter,.024)
   }
   if(electric||motors.length<2||exhaust.length<2)return false
   if(car.boarding==='in'&&car.boardProgress<.805)return true
   if(!a.started){
     a.started=true
     if(speed<.28&&car.boarding!=='out'&&!car.tour){
       hit('start',.089,inCar?.08:nose,1,0,e.filter)
       a.start=now+.621
     }else a.start=now-1
     a.rpm=max(950,min(5400,speed*ratios[a.gear]))
   }
   if(car.boarding==='out'&&car.boardProgress<.54)return true
   const previous=a.gear
   if(reverse||speed<.73)a.gear=1
   else if(now>=a.next&&speed>1.75){
     const rpm=speed*ratios[a.gear]
     if(a.gear<6&&rpm>3450+2290*load)a.gear++
     else if(a.gear>1&&rpm<1420+985*load)a.gear--
   }
   if(a.gear!==previous&&speed>.98&&!reverse){
     a.next=now+.438
     a.changed=now
     hit(a.gear>previous?'shift1':'shift2',(.038+.022*load)*(1-.46*field.rear),.105*c,jitter(),.008,e.filter)
   }
   if(a.reverse!==undefined&&reverse!==a.reverse&&speed<2)hit('shift',.031,.226,1,0,inCar?dry:e.filter)
   a.reverse=reverse
   const shift=clamp(1-(now-(a.changed??-1))/.212)
   const kick=shift*(1-shift)*4
   const road=speed*(reverse?426:ratios[a.gear])
   const flare=load*clamp(1-speed/8.1)*1030
   const idle=950+sin(now*3.41)*11+sin(now*11.51)*3
   const goal=min(6970,max(idle,road)+flare+load*127)
   a.rpm+=(goal-a.rpm)*(1-exp(-dt*(goal>a.rpm?14:10.5)))
   const body=max(clamp((now-a.start)/.68),clamp(speed*.4))
   const fire=load*(1-kick*.71)
   const strength=body*(1-.227*seal)*(1+.076*field.tunnel)
   const overrun=clamp((speed-3)*.09)*(1-load)*(.73+.53*clamp(-accel*.23))
   // From the back seat the intake is beyond the firewall and front
   // seats. Keep more of the low exhaust and road contact underneath.
   const intake=1-.31*field.rear-.24*field.chase+.062*field.bonnet+.16*field.ahead
   const pipe=1-.38*seal-.25*field.bonnet-.08*field.chase-.21*field.ahead
   harmonics(motors,a.rpm,strength*(.033+.071*fire+.015*w+.012*overrun)*intake,nose,e.filter)
   harmonics(exhaust,a.rpm,strength*(.023+.082*fire+.028*w+.017*overrun)*pipe,centre-s*.26*spread,e.filter)
   stats.gear=reverse?-1:a.gear;stats.rpm=Math.round(a.rpm)
   return true
 }
 // Delay material layers relative to first contact. A glancing scrape
 // never gets the high-energy glass and debris burst of a square impact.
 function crash(event,side,inside,pitch,level=1,delay=0,bus=room,repeat=false,origin=null){
   if(!has('thud1'))return false
   const v=event.normalSpeed,hard=clamp((v-1.3)/12)
   const steel=clamp((v-1.8)/7.83),glass=clamp((v-8.1)/7)
   const kind=event.kind,curb=kind==='kerb'
   // A light fixture can fly away fast while transferring little energy
   // into the GT. Keep that rattle distinct from a folding body panel.
   const loose=kind==='bench'||kind==='hydrant'||kind==='bin'
   if(loose){
     const bin=kind==='bin',wood=kind==='bench'
     hit(choose('thud'),level*(.024+.079*hard)*(bin?.68:1),side*.84,pitch*(bin?1.22:.94),delay,bus)
     if(v>1.25&&!repeat){
       if(!wood)hit(choose('metal',3),level*(.019+.054*steel),side,pitch*(bin?1.31:.885),delay+.009,bus)
       if(v>3)hit(choose('debris'),level*(.014+.029*steel),side,(wood?.887:1.193)*jitter(),delay+.054,bus)
     }
     return true
   }
   // Four correlated attacks share the hard hit. Leave the small
   // contacts alone while making room for deformation and debris.
   level*=1-.28*hard
   const p=unit(side),f=pitch*(.993-hard*.166)
   // Preserve headroom for immediate player actions during a pile-up.
   const cap=origin?20:24
   if(events.size>=cap)return true
   hit(choose('thud'),level*(.038+hard*.193)*(curb?.71:1),origin?p:p*.66,f,delay,bus,false,origin)
   if(v<1.68||repeat||events.size>=cap)return true
   if(inside&&v>2.5)hit('cabinHit',level*(.028+.104*hard)*(curb?.56:1),-p*.356,jitter(),delay+.023,dry)
   if(curb){
     if(v>2.21)hit(choose('debris'),level*(.019+hard*.027),p,1.106*jitter(),delay+.064,bus)
     return true
   }
   hit(choose('metal',3),level*(.018+.128*steel),p,pitch,delay+.004,bus,false,origin)
   if(glass>.025&&events.size<cap)hit(choose('glass'),level*.119*glass,origin?p:p*.712,1.02*jitter(),delay+.037+.017*random(),bus,false,origin)
   if(v>4.5&&events.size<cap)hit(choose('crumple'),level*.165*clamp((v-4.5)/5.5),origin?p:p*.83,f,delay+.011+.024*random(),bus,false,origin)
   if(steel>.21&&events.size<cap)hit(choose('debris'),level*(.025+.074*steel),p,jitter(),delay+.131+.102*random(),bus,false,origin)
   return true
 }
 let lastOther=0
 function distanceLoss(d){return clamp(1-d/68)/(1+.081*d)}
 // A factory alarm uses the same horn for every pulse. Keep the
 // attack and its reflections together. The glass and metal of the
 // strike itself occupy the first flash, before the horn starts.
 const alarmTicks=new Map()
 let alarmAfter=0
 function alarm(q,v,inside){
   const {id,age,type,slot,count,cadence,x,y,z}=q
   const phase=age-slot*cadence
   if(!(slot>0&&slot<count&&phase>=.014)||slot<=(alarmTicks.get(id)??-1))return
   alarmTicks.set(id,slot)
   if(alarmTicks.size>8)alarmTicks.delete(alarmTicks.keys().next().value)
   // Never catch up missed pulses after a menu or a dropped frame.
   if(phase>.144||events.size>=18||ctx.currentTime<alarmAfter||!active())return
   const dx=x-v.x,dz=z-v.z,d=hypot(dx,dz,v.y-y,1.6)
   const rise=abs(y-v.bodyY)
   if(!(d<68&&rise<13))return
   const hidden=rise>4.7||d>5&&wall(v.x,v.z,dx,dz)<.986
   const loss=distanceLoss(d),taper=slot===count-1?.48:slot===count-2?.76:1
   const level=(inside?.035:.054)*loss*(hidden?.24:1)*taper
   if(level<.0009||!has('horn1'))return
   const pos=(dx*v.c+dz*v.s)/d
   const source={alarm:id,x,y,z,loss,lead:.052}
   const speed=(type?1.137:1.012)*(1-.009*(slot%2))
   if(hit('horn1',level,pos,speed,max(0,d/343-phase),inside?street:room,true,source)){
     actions.alarmPulses++
     alarmAfter=ctx.currentTime+.392
     hornAfter=max(hornAfter,ctx.currentTime+2.45)
   }
 }
 function secondary(v,inside){
   // Secondary impacts stay down on the street as we pass them. Update
   // one bearing per contact, shared by its metal, glass and debris.
   const pulse=k.world?.motion?.v?.alarm?.(v.x,v.z,75)
   if(pulse)alarm(pulse,v,inside)
   for(const a of impacts){
     const h=a.origin
     if(pulse&&pulse.id===h.alarm){h.x=pulse.x;h.y=pulse.y;h.z=pulse.z}
     if(h.frame!==frameId){
       h.frame=frameId
       const dx=h.x-v.x,dz=h.z-v.z,d=hypot(dx,dz,h.y-v.y,1.6)
       h.pan=(dx*v.c+dz*v.s)/d
       h.ratio=min(1.56,distanceLoss(d)/h.loss)
     }
     target(a.p,h.pan,.032)
     target(a.v,volume(a.q,a.level*h.ratio),.052)
   }
   const list=k.world?.motion?.v?.collisionHistory
   if(!list?.length||list[0].id===lastOther)return
   const last=lastOther
   lastOther=list[0].id
   if(events.size>=20)return
   let first=null,second=null
   for(let j=0;j<list.length;j++){
     const q=list[j]
     if(q.id<=last)break
     if(q.age>.242||q.normalSpeed<1.31)continue
     const y=q.y??v.y,dx=q.x-v.x,dz=q.z-v.z,d=hypot(dx,dz,y-v.y,1.6)
     const rise=abs(y-v.bodyY)
     if(!(d<68)||rise>16)continue
     const hidden=rise>4.7||d>5&&wall(v.x,v.z,dx,dz)<.986
     const loss=distanceLoss(d),level=(inside?.68:.85)*loss*(hidden?.24:1)
     const rank=level*min(16,q.normalSpeed)
     if(rank<.07||second&&rank<=second.rank)continue
     const h={x:q.x,y,z:q.z,q,d,loss,level,rank,pan:(dx*v.c+dz*v.s)/d}
     // The traffic solver may resolve more than one pair around the
     // same bumper. Give the nearest two distinct crashes the voices.
     if(first&&hypot(h.x-first.x,h.z-first.z)<1.42&&abs(q.age-first.q.age)<.075){
       if(rank>first.rank)first=h
     }else if(!first||rank>first.rank){second=first;first=h}
     else second=h
   }
   for(let h=first;h&&events.size<20;h=h===first?second:null){
     // A collision in a different car cannot shake this dashboard.
     // The time since the physics step is part of the propagation time.
     crash(h.q,h.pan,false,jitter(),h.level,max(0,h.d/343-(h.q.age||0)),inside?street:room,false,h)
   }
 }
 function exit(){
   // Stop only this car's loops. Street ambience and door tails continue.
   if(engine)for(const [id,a] of beds)if(a.bus===engine.bus||a.bus===engine.spray){
     target(a.v,0,.018);a.s.stop(ctx.currentTime+.109);beds.delete(id)
   }
   engine=null
   stats.gear=stats.rpm=0
 }
 function reset(){
    waiting=brakingBike=cycle=voyage=journey=null;queueAfter=max(queueAfter,ctx.currentTime+8)
    for(const a of beds.values()){target(a.v,0,.008);a.s.stop(ctx.currentTime+.044)}
    beds.clear();stats.loops=0
    for(const a of moving.values()){target(a.v,0,.008);a.s.stop(ctx.currentTime+.044)}
    moving.clear();field.passing=0;passAt=0;lastPass='';passed=new WeakMap()
    nearFeet.length=0;pedAt=scatterAt=wakeAt=0;shoes=new WeakMap();wakes=new WeakMap();jobs=null
    stamp=-1;phase=0;stepAt=pivot=clothAt=nextSill=0;lastTime=-1;scanAt=0;blocks.length=0;coach=null
    impacts.clear();rattleAt=alarmAfter=0
    alarmTicks.clear()
    lastOther=k.world?.motion?.v?.collisionHistory?.[0]?.id||0
 }
 return {hit,has,choose,begin,drive,crash,secondary,bicycle,onFoot,approach,ambience,traffic,streetHorns,endFrame,exit,reset,subwayAir}
}
