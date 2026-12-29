// Optional local activities. Distances are metres in the same ground plane
// as CityMotor. Money is integer cents earned in the simulation.
;(()=>{
'use strict'
const {abs,max,min,cos,sin,hypot,ceil,floor,round,atan2,tan}=Math
const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const hereName='Take fares here'
const riderMotion=typeof module==='object'&&module.exports?require('./taxiRider.js'):window.CityTaxiRider
const money=cents=>'$'+(cents/100).toFixed(2)
const feet=d=>d>=161?(d/1609.344).toFixed(1)+' mi':max(5,round(d*.656168)*5)+' ft'
function clock(t,tenths=false){
 const n=max(0,tenths?floor(t*10):ceil(t)*10)
 return floor(n/600)+':'+String(floor(n/10)%60).padStart(2,'0')+(tenths?'.'+n%10:'')
}

// No input listeners, workers or scene objects are installed in free roam.
// The host advances the activity on its existing pause-aware simulation tick.
function CityFares(k,nav){
 const stats=loadRecords()
 let q=null,hud=null,lastSave=true,basket=null,cargo=null
 const motor=()=>nav.motor?.()
 const road=(x,z)=>k.playerCar?.roadHeight?.(x,z)??k.world?.height?.(x,z)??k.height?.(x,z)??0
 const route=()=>q?.pilot?null:q?.mode==='courier'?q.guide:q?.driver?.state.guide
 const view={}
 function driveKeys(keys){return q?.pilot?q.pilot.keys():keys}
 function freeLook(){q?.pilot?.freeLook()}
 function save(){lastSave=saveRecords(stats)}
 function attachBasket(mesh){
   basket=mesh
   if(q?.parcel)pack(q.parcel)
 }
 function releaseParcel(mesh){
   if(!mesh)return
   mesh.removeFromParent()
   mesh.geometry.dispose()
 }
 function putBack(){
   if(!cargo)return
   basket.add(cargo)
   cargo.position.set(0,.7866,.581);cargo.quaternion.identity()
 }
 function pack(parcel){
   releaseParcel(cargo);cargo=null
   if(!basket||!parcel)return
   cargo=new k.T.Mesh(parcelGeometry(k.T,parcel),basket.material)
   cargo.name='Courier · '+parcel
   cargo.receiveShadow=true
   putBack()
 }
 function walkOn(dt,leaving=false){
   const guests=k.courierDepartures
   if(!guests)return
   // Dismounting can put the player right next to the recipient. Keep
   // that conversation in the world while the player walks alongside.
   // A teleport or a fresh game retires the old party and its geometry.
   for(let i=guests.length-1;i>=0;i--){
     const a=guests[i]
     if(dt==null||!k.eye||dist(k.eye,a)>(leaving?135:165)){
       releaseParcel(a.departure.item)
       guests.splice(i,1)
     }else carryAway(a,dt)
   }
   if(!guests.length)k.courierDepartures=null
 }
 function leaveCourier(){
   const hadGuests=q.departures
   q.departures=null
   stop()
   if(hadGuests)walkOn(0,true)
 }
 // A finished ride is part of the street, not a HUD element. Its
 // clock continues through a new dispatch, ending the shift or parking.
 function detachArrival(old){
   riderMotion.cue(k,old,'clear')
   const a=old.actor
   if(!a?.taxi?.bye)return
   a.taxi.bye.clock=old.clock
   const list=k.taxiDepartures??=[]
   list.push(a)
 }
 function walkArrivals(dt){
   const list=k.taxiDepartures
   const eye=k.playerCar||k.eye||k.parkedCar
   for(let i=list.length-1;i>=0;i--){
     const a=list[i]
     if(!eye||!riderMotion.walkAway(a,a.taxi.bye.clock+dt,eye,dt))list.splice(i,1)
   }
   if(!list.length)k.taxiDepartures=null
 }
 function stop(){
   if(!q){walkOn(null);return false}
   const old=q;q=null
   if(old.mode==='taxi')detachArrival(old)
   if(old.pilot){
     k.fareVoice?.('clear',old,old.pilot)
     if(k.guideSpeaker===old.pilot)k.guideSpeaker=null
     old.pilot.release()
   }
   pack(null)
   if(old.departures)walkOn(null)
   k.farePassenger=null;k.fareBrake=false;k.fareWalk=null
   if(old.driver){
     if(old.planning||old.driver.guide?.goal===old.route)old.driver.guide.finish()
     const s=old.driver.state
     if(old.pilot&&(!s.tour||s.startCount===old.startCount))s.tourDestination=''
     if((old.mode==='taxi'||old.pilot)&&s.startCount===old.startCount){
       // A cab stays yellow when the driver steps out. Its meter and
       // passenger clear even if the door animation is interrupted.
       old.driver.taxi?.(!!(s.parked||s.boarding==='out'),false)
       if(old.pilot)s.tour=false
       s.taxiFare=0
     }
   }
   hud?.hide()
   return true
 }
 function guide(now=false){
   const g=q.driver?.guide,s=q.driver?.state
   if(!g||!s.active||!q.goal)return
   if(!now&&g.active&&g.goal===q.route)return
   if(!now&&(q.recalc>0||q.distance<20))return
   if(g.start(q.goal.x,q.goal.z,q.goal.label)){
     q.route=g.goal;q.recalc=5
   }
 }
 function destination(p){
   q.goal=p;q.dwell=0;q.retry=0;q.blocked=q.yielding=false;q.near=false;q.wait=null
   q.distance=dist(q.driver.state,p)
   q.recalc=0
   guide(true)
 }
 function dispatch(place){
   if(q.actor?.taxi?.bye)detachArrival(q)
   q.place=place;q.choice=0
   q.tour=null;q.via=false;q.favor=null
   q.driver.state.taxiFare=0
   q.tr=null;q.actor=null;q.trip=trip(q.driver.state);q.driver.taxi(true,false)
   k.farePassenger=null;k.fareBrake=false
   if(q.local){
     q.driver.guide?.finish()
     q.phase='search';q.job=q.goal=q.route=q.planning=q.jobs=q.failedAt=null
     q.searchAt=q.clock;q.retry=0;q.loadingIssue=false
     q.distance=0;q.blocked=q.yielding=q.near=false
     return
   }
   q.phase='pickup';q.job=booking(q.place,0,stats.rides)
   destination({...stands[place].pickup,label:q.job.who})
 }
 function search(s,dt){
   if(q.planning){
     const task=q.planning
     if(task.jobs){
       q.planning=null
       if(dist(task.point,s)<18||dist(task.point,s)>174)return
       q.jobs=task.jobs;q.job=q.jobs[0];q.phase='pickup'
       destination({...task.point,label:q.job.who})
       presentRider()
     }else if(task.failed||q.clock-task.at>6){
       q.planning=null;q.loadingIssue=true;q.retry=1.5
       q.failedAt={x:s.x,z:s.z}
       q.driver.guide?.finish()
     }
     return
   }
   if((q.retry-=dt)>0||q.failedAt&&dist(q.failedAt,s)<18)return
   q.failedAt=null
   const slot=localCurb(k,s,road)
   if(!slot||!q.driver.guide?.plan){
     q.retry=.78
     q.loadingIssue=q.clock-q.searchAt>1.55
     return
   }
   const task=q.planning={point:slot.point,at:q.clock}
   const active=()=>q?.planning===task
   choosePickup(k,{x:s.x,z:s.z,yaw:s.yaw,fx:s.fx,fz:s.fz,speed:s.speed},road,
     task,stats.rides,q.seen,q.driver.guide,active).then(jobs=>{
     if(active()){task.jobs=jobs;task.failed=!jobs}
   },()=>{if(active())task.failed=true})
 }
 function confirmDrop(dt){
   if(!q.local||q.checked||q.distance>114||(q.surveyDelay-=dt)>0)return
   q.surveyDelay=.69
   const slot=localCurb(k,q.goal,road,true)
   if(!slot)return
   q.checked=true
   const p={...slot.point,label:q.goal.label}
   // A change of lane alone never requires a fresh worker route.
   if(dist(q.goal,p)>7)destination(p)
   else{q.goal=p;q.distance=dist(q.driver.state,p)}
 }
 function nextParcel(){
   const prev=q.count?rounds[q.course].stops[q.count-1][0]:rounds[q.course].start
   const spec=rounds[q.course]
   q.guide=cycleGuide(spec,prev,q.count)
   q.goal=q.guide.goal;q.parcel=spec.stops[q.count][2]
   pack(q.parcel)
   q.recipient=riders[(stats.deliveries*3+q.course*5+2)%riders.length]
   q.distance=q.guide.total;q.near=false;q.dwell=0;q.wait=null
   // The loaded frame may be a pedal bike or an e-bike. Use its actual
   // sprint speed and budget time to accelerate and come to a full stop.
   const top=q.bike.bike===2&&!spec.park?8.06:6.71
   q.limit=ceil(q.guide.total/(top*[.69,.8,.91][q.count])+5)
   q.legTime=0
 }
 function receive(s,dt){
   // Each finished stop owns its original actor and the very same parcel
   // mesh that was on the rack. Keep them until this round is closed.
   if(q.departures)for(const a of q.departures){
     carryAway(a,dt)
     if(k.farePassenger===a&&a.departure.index>=a.departure.clear){
       a.deliveryTarget=a.home
       k.farePassenger=null
     }
   }
   if(q.exchange)return
   if(!q.goal||q.distance>85)return
   if(!q.actor){
     if(q.retryAt>q.clock)return
     const candidate=recipientPosition(k,rounds[q.course],q.guide)
     q.retryAt=q.clock+.42
     if(!candidate)return
     q.actor=k.farePassenger={...candidate,home:candidate,deliveryTarget:candidate,seed:7879+stats.deliveries*31+q.course*11,
       distance:0,mode:'idle',fade:1}
   }
   const a=q.actor,d=dist(a,s)
   // Call only once, on an actual approach. Delivery confirmation belongs
   // to the successful transfer below, never to an interrupted pickup.
   if(!a.called&&a.voice&&q.phase==='run'&&d<10.6&&d>3.1&&s.speed>.43&&
     (a.x-s.x)*sin(s.yaw)-(a.z-s.z)*cos(s.yaw)>-.1&&k.fareVoice){
     a.called=true
     k.fareVoice('call',q,a)
   }
   if(dist(a,a.home)>.05||a.via?.length){
     walkCustomer(a,a.home,dt,1.47)
     return
   }
   a.mode=d<48?'hail':'idle'
   a.deliveryTarget=a.home
   if(d>.71){a.fx=(s.x-a.x)/d;a.fz=(s.z-a.z)/d}
 }
 function startExchange(s){
   const a=q.actor,p={x:s.x,z:s.z,yaw:s.yaw,fx:sin(s.yaw),fz:-cos(s.yaw)}
   if(a&&(dist(a,a.home)>.05||a.via?.length)){q.dwell=0;return}
   const path=a&&deliveryPath(k,rounds[q.course],p,a,s.ground)
   if(!path){q.dwell=0;q.blocked=true;return}
   const {target,via,retreat,length}=path,walkTime=length/1.68
   q.blocked=false
   a.deliveryTarget=target;a.via=via.slice()
   q.exchange={start:p,elapsed:0,wait:0,walkTime,via,retreat,duration:walkTime+1.04,target,rack:at(p,.581),
     onTime:q.legTime<=q.limit,from:null}
   q.phase='handoff'
 }
 function exchange(s,dt){
   const e=q.exchange,a=q.actor
   // The bike stays under manual control. Until the parcel is in their
   // hands the rider can pull away and retry at the same customer.
   if(abs(s.speed)>.61||dist(s,e.start)>.33||cos(s.yaw-e.start.yaw)<.925){
     if(e.from)putBack()
     if(a){
       a.parcelBlend=0;a.parcelReach=null
       a.via=e.via.slice(0,e.via.length-a.via.length).reverse()
     }
     q.exchange=null;q.dwell=0;q.phase='run'
     say(q.trip,'Stop beside '+q.recipient+' to deliver')
     return false
   }
   if(!e.elapsed&&a?.waitBike){e.wait+=dt;return false}
   e.elapsed+=dt
   if(a){
     const hand=e.elapsed-e.walkTime
     if(!e.away)walkCustomer(a,e.target,dt,1.68)
     if(hand>=0){
       a.mode='idle'
       if(!e.away)face(a,e.rack,dt*13)
       // As the bottom clears the elastic, take one step back from the
       // front wheel. Leave room for the rider to depart immediately.
       if(e.retreat&&hand>.701){
         const p=e.target,r=e.retreat,u=smooth((hand-.701)/.335)
         const step=dist(p,r)*(u-(e.away||0))
         a.x=mix(p.x,r.x,u);a.y=mix(p.y,r.y,u);a.z=mix(p.z,r.z,u)
         a.pace=step/max(.0001,dt);a.distance+=step
         if(a.pace>.03)a.mode='walk'
         e.away=u
       }
       a.parcelBlend=smooth((hand-.07)/.31)
       if(cargo&&a.parcelBlend){
         // Retain the rack's heading until the bottom clears both elastic
         // straps. Then turn the parcel and tuck it in toward the chest.
         const u=clamp((hand-.41)/.55)
         if(u>0){
           if(!e.from){
             k.scene.attach(cargo)
             e.from=cargo.position.clone()
             e.rotation=cargo.quaternion.clone()
           }
           const lift=smooth(u/.52),pull=smooth((u-.51)/.49)
           holdParcel(a,cargo)
           const to=cargo.position.y,top=max(e.from.y+.188,to+.034)
           cargo.position.lerp(e.from,1-pull)
           cargo.position.y=mix(mix(e.from.y,top,lift),to,pull)
           cargo.quaternion.slerp(e.rotation,1-pull)
         }
         // The animator grips the actual world-space mesh position,
         // including the current grades of the path and the bicycle.
         const p=cargo.getWorldPosition(e.point??=new k.T.Vector3())
         const r=cargo.getWorldQuaternion(e.dir??=new k.T.Quaternion())
         const grip=a.parcelReach??={...cargo.geometry.userData.contact}
         grip.x=p.x;grip.y=p.y;grip.z=p.z
         grip.yaw=atan2(-2*(r.x*r.z+r.y*r.w),2*(r.x*r.x+r.y*r.y)-1)
         grip.amount=1
       }
     }
   }
   if(e.elapsed<e.duration)return false
   if(a){
     a.via=null;a.pace=0;a.mode='idle'
     const path=departurePath(k,rounds[q.course],q.guide,a,e.via)
     a.departure={...path,item:cargo,index:0,speed:0,age:0,pace:1.225+(a.seed%13)*.019}
     if(!q.departures)k.courierDepartures=q.departures=[]
     q.departures.push(a)
     k.fareVoice?.('thanks',q,a)
     // Retain the cyclist priority guard on k.farePassenger until the
     // recipient clears the lane. Release the booking immediately.
     q.actor=null
     cargo=null
   }
   q.phase='run'
   return true
 }
 function start(mode,course=0){
   const options=mode==='taxi'?shifts:mode==='trial'?trials:mode==='courier'?rounds:
     mode==='tour'?window.CityTours?.routes:null
   const local=mode==='taxi'&&course===3
   if(!options||!Number.isInteger(course)||course<0||!local&&course>=options.length||!k.world)return false
   const ride=mode==='courier'
   if(ride?!(k.directory?.jump&&window.CityBikeRide&&window.HudsonGreenway&&(!options[course].park||window.ParkDrive)&&
     (!options[course].broadway||window.BroadwayRide?.ready)):!nav.drive)return false
   stop()
   nav.keys?.clear()
   const spec=options[course]
   let driver,missing
   if(ride){
     const r=k.bikeRide?.bike,here=pathPoint(spec,spec.start)
     if(!(k.bikeRide?.riding&&k.directory.selected===spec.id&&dist(here,r)<.1&&abs(r.speed)<.1)){
       if(!k.directory.jump(spec.id))return false
     }
   }else if(local){
     driver=motor()
     if(!driver?.driving||driver.state.boarding==='out'){
       const pos=nav.state?.()
       if(pos&&!k.parkedCar&&!nearbyRoad(k,pos[0],pos[1])){
         missing={x:pos[0],z:pos[1],id:k.directory?.selected}
         driver=null
       }else{
         if(!nav.drive())return false
         driver=motor()
         if(!driver)return false
       }
     }
     driver?.taxi(true,false)
   }else{
     const initial=mode==='tour'?spec.start:stands[mode==='taxi'?spec[1]:spec.start].drop
     if(!nav.drive(driveCode(initial)))return false
     driver=motor()
     if(!driver)return false
     if(mode==='taxi')driver.taxi(true,false)
     if(mode==='tour'){
       driver.guide?.finish()
       driver.taxi(true,true)
       driver.state.tour=true;driver.state.tourDestination=spec.goal.label;driver.state.taxiFare=0
     }
   }
   q={mode,course,driver,local,missing,seen:[],startCount:driver?.state.startCount,phase:missing?'missing':'spawn',goal:null,route:null,guide:null,
     count:0,total:0,streak:0,ratings:0,trip:trip(driver?.state),travel:0,splits:[],recalc:0,clock:0,
     near:false,prior:null,distance:0,best:false,previous:null}
   if(mode==='tour'){
     q.pilot=window.CityTours.create(k,driver,course)
     k.guideSpeaker=q.pilot
     q.goal=spec.goal
   }
   if(!hud&&typeof document!=='undefined'&&document.createElement)hud=interfacePanel(k,action,nav.keys)
   hud?.show(mode)
   update(0)
   return true
 }
 function boarded(s){
   q.phase='ride';q.trip=trip(s);q.tr=null;q.travel=0
   q.tour=!q.job.rush&&tours[q.place]||null
   q.seen.push(q.job.goal.label)
   q.surveyDelay=0;q.checked=false
   s.taxiFare=350
   q.driver.taxi(true,true)
   k.fareBrake=false;k.fareWalk=null;q.driver.passenger(0)
   destination(q.job.goal)
   say(q.trip,'“'+(lines[q.job.to]||localLines[(stats.rides*3+q.choice)%localLines.length])+'”',4.6)
   riderMotion.cue(k,q,'sit')
 }
 function finishTaxi(){
   riderMotion.cue(k,q,'leave')
   const path=sidewalkExit(k,q.goal,q.actor,road)
   riderMotion.departure(q,path,road,path&&nextCrossing(k,path,road,q.actor.seed),k.eco)
   const level=driverRank(stats)
   const prize=q.prize=receipt(q.job,q.trip,q.streak,level.bonus)
   q.phase=++q.count===3?'complete':'receipt'
   q.streak=prize.qualified?q.streak+1:0
   q.total+=prize.total;q.ratings+=prize.rating
   stats.rides++;stats.cash+=prize.total;stats.tips+=prize.tip;stats.stars+=prize.rating
   if(prize.clean)stats.clean++
   if(prize.qualified)stats.points++
   q.promoted=driverRank(stats).level>level.level
   if(q.phase==='complete'){
     stats.shifts++
     q.best=q.total>stats.bestShift
     stats.bestShift=max(stats.bestShift,q.total)
   }
   save()
   q.driver.taxi(true,false);q.tr=null;q.goal=null;q.atReceipt=q.clock
   k.fareBrake=false;k.fareWalk=null;q.driver.passenger(0)
 }
 function presentRider(){
   if(q.distance>116||q.wait||q.retry>0)return
   q.wait=waitingPlace(k,q.goal,road)
   if(!q.wait){
     q.retry=.34
     return
   }
   q.actor=riderMotion.prepare({distance:0},q.job)
   movePassenger(q.actor,q.wait,'hail')
   k.farePassenger=q.actor
 }
 function board(s,inbound){
   // Probe the actual car door and its sweep before holding the brake.
   const seat=q.driver.passenger()
   const curb=inbound?q.wait:waitingPlace(k,{...q.goal,...at(q.goal,along(q.goal,s))},road)
   const path=seat.doorMax&&curb&&curbPath(k,s,curb,seat)
   q.yielding=false
   if(!path){
     if(curb&&movingDoor(k,s,seat)){
       q.yielding=true;q.blocked=false;q.retry=.2
       return
     }
     q.blocked=true;q.dwell=0;q.retry=.42
     return
   }
   q.blocked=false
   const corridor=crossing(path,s.y)
   if(!canCross(k,corridor)){
     q.yielding=true;q.retry=.22
     return
   }
   q.phase=inbound?'boarding':'leaving'
   if(!inbound){
     s.taxiFare=q.job.base
     if(q.trip.favor==='active')q.trip.favor='missed'
     if(q.trip.favor==='offered')q.trip.favor='expired'
   }
   q.tr=transfer(q.actor,path,inbound)
   if(!inbound)riderMotion.cue(k,q,'arrive')
   if(q.driver.guide?.goal===q.route)q.driver.guide.finish()
   q.route=null
   k.fareWalk=corridor;k.fareBrake=true
   transferPose(q.tr,q.driver,road)
 }
 function placePassenger(s,dt){
   if(q.tr){
     const tr=q.tr
     tr.elapsed=min(tr.duration,tr.elapsed+dt*(nav.keys?.has('Space')?2.2:1))
     transferPose(tr,q.driver,road)
   }else sit(q.actor,q.driver.passenger())
   riderMotion.alignCabin(q.actor,s)
 }
 // The street rig runs before the gameplay tick. Move only the pose
 // into the motor's frame, leaving directions, safety and scoring on
 // their usual clock. A manual update without a motor tick still works.
 function passengerFrame(s,dt){
   if(q?.mode!=='taxi'||q.driver?.state!==s||!q.actor||
      s.startCount!==q.startCount||s.parked||(!q.tr&&q.phase!=='ride'))return
   if(q.tr&&(s.repairCount!==q.trip.repairs||abs(s.speed)>.36))return
   if(paused())return
   placePassenger(s,dt)
   q.placed=true
 }
 function taxi(s,dt,moved){
   const placed=q.placed
   q.placed=false
   if(q.phase==='search')return search(s,dt)
   if(q.phase==='receipt'||q.phase==='complete'){
     if(q.actor&&!riderMotion.walkAway(q.actor,q.clock,s,dt)){
       riderMotion.cue(k,q,'clear')
       k.farePassenger=null;q.actor=null
     }
     if(q.phase==='receipt'&&abs(s.speed)>1.7)dispatch(q.job.to)
     return
   }
   if(q.tr){
     const tr=q.tr
     if(s.repairCount!==q.trip.repairs||abs(s.speed)>.36||moved>1.5){
       // Recovery while a door is open must also release the service brake.
       k.fareWalk=null;k.fareBrake=false;q.driver.passenger(0)
       q.tr=null;q.dwell=0;q.phase=tr.inbound?'pickup':'ride'
       if(tr.inbound)movePassenger(q.actor,q.wait,'hail')
       else sit(q.actor,q.driver.passenger())
       guide(true)
       return
     }
     if(!placed)placePassenger(s,dt)
     riderMotion.update(k,q,s,dt,true)
     if(tr.elapsed>=tr.duration){
       if(tr.inbound)boarded(s)
       else{q.actor.mode='idle';finishTaxi()}
     }
     return
   }
   const inbound=q.phase==='pickup'
   if(inbound){
     q.trip.repairs=s.repairCount
     presentRider()
     riderMotion.update(k,q,s,dt)
   }else{
     if(!placed)placePassenger(s,dt)
     riderMotion.update(k,q,s,dt,true)
     confirmDrop(dt)
     // The quote is a cap. Circling the block cannot raise the fare.
     const booked=q.job.length+(q.tour&&(q.via||q.trip.toured)?q.tour.extra:0)
     s.taxiFare=max(s.taxiFare,350+25*floor((q.job.base-350)*clamp(q.travel/booked)/25))
     q.trip.time+=dt;assess(q.trip,s,dt,k.world)
     checkRide(q,s,dt,moved)
     if(q.job.rush&&q.trip.time>=q.job.limit&&q.trip.time-dt<q.job.limit)
       say(q.trip,'Running late · Finish for the fare')
     if(q.via){
       // The rider wants a view of the landmark, not another drop-off.
       // Passing slowly earns the supplement, stopping also works.
       if(q.distance<16&&abs(s.speed)<11.4){
         q.via=false
         q.trip.tourTip=q.trip.hits?0:q.tour.tip
         q.trip.toured=true
         destination(q.job.goal)
         if(q.trip.tourTip)say(q.trip,'“Perfect view!”  ·  +'+money(q.tour.tip),4.1)
       }
       return
     }
   }
   const forward=along(q.goal,s),side=across(q.goal,s)
   q.near=abs(forward)<10.25&&abs(side)<8.25&&abs(q.goal.fx*s.fx+q.goal.fz*s.fz)>.43
   const stopped=q.near&&abs(s.speed)<.2&&abs(s.drift)<.1&&abs(s.spin)<.07
   if(!stopped){q.blocked=q.yielding=false;q.dwell=0}
   else if(q.retry<=0&&(!inbound||q.wait)){
     q.dwell+=dt
     if(q.dwell>=.32)board(s,inbound)
   }
 }
 function trial(s,dt,moved){
   if(q.phase==='complete')return
   if(q.phase==='ready'){
     if(abs(s.speed)<.04&&moved<.01)return
     q.phase='run'
   }
   const t=q.trip,spec=trials[q.course]
   t.time+=dt;assess(t,s,dt,k.world,true)
   const elapsed=round(1000*(t.time+t.penalty)),idx=q.count
   checkPace(q.pace,idx,s,elapsed,dt,q.distance,t.hits||moved>8)
   if(q.distance>=11.5)return
   const best=stats.times[q.course]?.[idx]
   q.splits.push(elapsed)
   ++q.count
   q.pace.next=0;q.pace.x=s.x;q.pace.z=s.z
   q.pace.delta=best&&!t.hits?elapsed-best:null
   q.pace.until=elapsed+3600
   if(q.count===spec.gates.length){
     q.phase='complete';q.goal=null
     q.previous=best
     q.best=!t.hits&&(!best||elapsed<best)
     if(q.best){
       stats.times[q.course]=q.splits.slice()
       stats.pace[q.course]=q.pace.markers
       save()
     }
     if(q.driver.guide?.goal===q.route)q.driver.guide.finish()
     return
   }
   const mark=best&&!t.hits?paceText(elapsed-best):clock(elapsed*.001,true)
   say(t,'Gate '+q.count+'  ·  '+mark,3.6)
   destination(stands[spec.gates[q.count]].drop)
 }
 function courier(dt){
   const bike=k.bikeRide,s=bike?.bike,spec=rounds[q.course]
   if(q.phase==='spawn'){
     if(k.directory.selected!==spec.id||k.flying||k.playerCar)return stop()
     if(q.bike&&(!bike?.riding||q.bike!==s))return stop()
     if(!bike?.riding){
       if(q.clock>12)q.loadingIssue=true
       return
     }
     if(!q.bike){q.bike=s;q.checkedAt=q.clock}
     // A dock can release its bike as soon as the surface data arrives.
     // The first frame of the new neighborhood can still be in the
     // render queue. Keep the loading prompt until the path is visible.
     if(k.world.arrive&&abs(s.speed)<.03&&q.clock-q.checkedAt<1.6){
       const cell=k.world.live?.get(floor(s.x/160)+'_'+floor(s.z/160))
       if(!cell?.group||cell.dead)return
     }
     q.phase='ready'
     nextParcel()
   }
   if(!bike?.riding||s!==q.bike)return leaveCourier()
   if(q.phase==='complete'){receive(s,dt);return}
   followBike(q.guide,s)
   q.distance=dist(s,q.goal)
   receive(s,dt)
   if(q.phase==='ready'){
     if(abs(s.speed)<.03)return
     q.phase='run'
   }
   const t=q.trip
   // Red time affects elapsed time but not the delivery tip. Only pause
   // while stopped at a real crossing with the bike facing the route.
   q.signal=spec.broadway?s.street?.light(s,k.signalPhase?.(k.world.motion?.v?.clock??0)):''
   q.waitRed=!!q.signal&&abs(s.speed)<.35&&!q.exchange&&q.distance>=4.35
   t.time+=dt
   if(!q.waitRed)q.legTime+=dt
   t.noticeTime=max(0,t.noticeTime-dt)
   if(abs(q.previousSpeed)>3.2&&s.speed===0&&dt<.12){
     t.bumps++;say(t,'Package jolted · −$1')
   }
   q.previousSpeed=s.speed
   q.near=q.distance<4.35
   if(!q.exchange){
     if(!q.near||abs(s.speed)>.34){q.dwell=0;q.blocked=false}
     else if((q.dwell+=dt)>.17)startExchange(s)
     return
   }
   if(exchange(s,dt)){
     const onTime=q.exchange.onTime,bonus=onTime?250:0
     q.exchange=null
     const earned=max(200,475+25*round(q.guide.total/35)+bonus-100*t.bumps)
     q.paid=earned;q.total+=earned;q.count++;stats.deliveries++;t.bumps=0
     q.streak=onTime?q.streak+1:0
     if(q.count===spec.stops.length){
       q.phase='complete';q.goal=q.guide=null
       q.parcel=null;pack(null)
       q.previous=stats.runs[q.course];q.best=q.total>q.previous
       if(q.best)stats.runs[q.course]=q.total
     }else{
       say(t,q.recipient+'  ·  +'+money(earned)+(onTime?' on time':''),3.2)
       nextParcel()
     }
     save()
   }
 }
 function passengerRide(dt){
   const p=q.pilot,s=q.driver.state
   if(k.playerCar!==s||s.startCount!==q.startCount||!q.driver.driving||s.parked||
      !s.tour&&p.phase!=='leaving')return stop()
   p.update(dt)
   q.phase=p.phase;q.count=p.index;q.distance=p.distance;q.blocked=p.blocked
   // Let the cab approach the facade before the driver points it out.
   // These are distance windows, so a long red light cannot skip stops.
   if(p.phase==='tour'&&!p.blocked&&p.sight?.guide!=null&&p.introduced!==p.sight&&
      p.ahead<=44&&p.ahead> -5&&k.fareVoice?.('guide',q,p))p.introduced=p.sight
   if(p.phase==='leaving'&&(!nav.leaveTour||nav.leaveTour()))stop()
 }
 function paused(){
   return k.directory?.open||k.driveHelp?.open||k.menu?.open||k.photo?.active||
     typeof document!=='undefined'&&document.hidden
 }
 function update(dt){
   if(!q&&!k.courierDepartures&&!k.taxiDepartures)return
   dt=Number.isFinite(dt)?clamp(dt,0,.1):0
   if(paused())return
   if(k.taxiDepartures)walkArrivals(dt)
   if(!q)return walkOn(dt)
   q.clock+=dt
   if(q.missing){
     const [x,z]=nav.state()
     if(k.playerCar||q.missing.id!==k.directory?.selected||dist(q.missing,{x,z})>9)return stop()
     if(q.clock<2.5&&nearbyRoad(k,x,z))return start('taxi',3)
     if(q.clock>8)return stop()
   }else if(q.mode==='courier')courier(dt)
   else if(q.pilot)passengerRide(dt)
   else{
     const s=k.playerCar
     if(!s||!q.driver.driving||s!==q.driver.state||s.parked||s.startCount!==q.startCount||s.boarding==='out')return stop()
     if(s.active&&!s.boarding){
       const moved=q.prior?dist(s,q.prior):0
       if(moved>8&&s.repairCount===q.trip.repairs)return stop()
       q.travel+=moved;q.prior={x:s.x,z:s.z}
       if(q.phase==='spawn'){
         if(q.mode==='taxi')dispatch(q.local?'local':shifts[q.course][1])
         else{
           q.phase='ready'
           q.pace=paceLog(s,stats.pace[q.course])
           destination(stands[trials[q.course].gates[0]].drop)
         }
       }
       if(q.goal){
         q.distance=dist(s,q.goal);q.recalc-=dt;q.retry-=dt
         if(!q.tr)guide()
       }
       if(q.mode==='taxi')taxi(s,dt,moved)
       else trial(s,dt,moved)
     }
   }
   if(q&&hud)hud.update(q,route(),stats,lastSave)
 }
 function action(button){
   if(!q||button!=='J'&&button!=='K')return false
   const first=button==='J',next=(q.course+1)%(q.mode==='courier'?rounds.length:3)
   if(q.pilot){
     if(!first)q.pilot.stop()
     else if(q.phase==='complete'||q.blocked)return start('tour',next)
     else if(q.phase==='ready'||q.phase==='tour')q.pilot.focusNext()
     else return false
     return true
   }
   if(q.missing)return first?start('taxi'):stop()
   if(q.phase==='search'&&q.loadingIssue)return first?start('taxi'):stop()
   if(q.phase==='complete'){
     if(q.mode==='taxi')return first?start(q.mode,q.local?3:next):stop()
     return start(q.mode,first?q.course:next)
   }
   if(q.mode==='taxi'){
     if(q.phase==='ride'&&q.tour&&!q.trip.tourTip&&!q.trip.hits&&first&&!q.via&&q.travel<32){
       q.via=true
       destination(q.tour.goal)
       say(q.trip,'“Could you slow down there?”')
     }else if(q.phase==='ride'&&q.via&&!first){
       q.via=false;q.tour=null
       destination(q.job.goal)
       say(q.trip,'Taking the direct route')
     }else if(q.phase==='ride'&&first){
       if(!promiseRide(q))return false
     }else if(q.phase==='receipt'){
       if(!first)return stop()
       dispatch(q.job.to)
     }else if(q.phase==='pickup'){
       if(first){
         if(q.local||q.count||q.travel>2)return false
         return start('taxi',next)
       }
       riderMotion.cue(k,q,'clear')
       q.choice=1-q.choice
       q.job=q.local?q.jobs[q.choice]:booking(q.place,q.choice,stats.rides)
       q.goal.label=q.job.who
       if(q.route)q.route.label=q.job.who
       if(q.driver.state.guide)q.driver.state.guide.destination=q.job.who
       if(q.actor)riderMotion.prepare(q.actor,q.job)
       q.dwell=0
     }else return false
   }else if(!first&&(q.phase==='ready'||q.phase==='spawn')){
     return start(q.mode,next)
   }else if(first&&q.phase==='run'){
     return start(q.mode,q.course)
   }else return false
   update(0)
   return true
 }
 function key(e){
   if(!q||e.altKey||e.ctrlKey||e.metaKey||k.directory?.open||k.driveHelp?.open||k.photo?.active||k.menu?.open||
      e.target?.isContentEditable||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName))return false
   if(e.code!=='KeyJ'&&e.code!=='KeyK')return false
   if(!e.repeat&&!action(e.code.at(-1)))return false
   e.preventDefault?.()
   return true
 }
 // Mirror only the choices that can be made right now. A controller
 // polls every frame, including when the DOM card is hidden or throttled.
 // Do not clone the route or assign a restart key during a moving run.
 const choices={j:'',k:'',transfer:''}
 function padActions(){
   if(!q)return null
   const p=q.pilot,t=q.trip,phase=q.phase
   let j='',k='',transfer=''
   if(p){
     if(phase==='leaving'||phase==='stopping')return null
     k=phase==='boarding'?'Cancel ride':'Get out'
     if(phase==='complete'||q.blocked)j='Next tour'
     else if(phase==='ready'||phase==='tour')j=p.auto?'Free look':'Follow sights'
   }else if(q.missing||phase==='search'&&q.loadingIssue){
     j='Fifth Avenue';k='Clock out'
   }else if(q.mode==='taxi'){
     if(q.tr)transfer=q.tr.inbound?'Board faster':'Exit faster'
     else if(phase==='complete'||phase==='receipt'){
       j=phase==='complete'?'New shift':'Next fare';k='Clock out'
     }else if(phase==='pickup'){
       if(!q.local&&!q.count&&q.travel<=2)j='Change start'
       k=q.job.rush?'Smooth fare':'Rush fare'
     }else if(phase==='ride'){
       if(q.via)k='Skip sightseeing'
       else if(q.tour&&!t.tourTip&&!t.hits&&q.travel<32)j='Sightseeing'
       else if(t.favor==='offered'&&!q.near&&!t.hits&&!(t.noticeTime>0)&&q.clock<q.favor.until)j='Say yes'
     }
   }else{
     const bike=q.mode==='courier'
     if(phase==='complete')j=bike?'Ride again':'Race again'
     if(phase==='ready'||phase==='complete'||phase==='spawn'&&q.loadingIssue)k=bike?'Next route':'Next course'
     if(phase==='run'&&!q.exchange&&(bike?!q.near&&!q.waitRed&&q.legTime>6&&abs(q.bike.speed)<.1:
          t.time>4&&abs(q.driver.state.speed)<.1))j='Restart'
   }
   if(!j&&!k&&!transfer)return null
   choices.j=j;choices.k=k;choices.transfer=transfer
   return choices
 }
 function snapshot(){
   if(!q)return null
   return {mode:q.mode,course:q.course,phase:q.phase,count:q.count,total:q.total,streak:q.streak,
    trip:{...q.trip},goal:q.goal&&{...q.goal},job:q.job&&{...q.job,goal:{...q.job.goal}},prize:q.prize&&{...q.prize},
    quote:q.job?.base||0,meter:q.driver?.state.taxiFare||0,
    progress:q.exchange?clamp(q.exchange.elapsed/q.exchange.duration):null,pace:q.pace?.delta??null,
    sight:q.pilot?.sight?.label??null,focus:q.pilot?.focused??false,reason:q.pilot?.reason??'',green:q.pilot?.green??0,
    via:q.via||false,tour:q.tour&&{name:q.tour.goal.label,extra:q.tour.extra,tip:q.tour.tip},
    near:q.near,blocked:q.blocked,yielding:q.yielding,distance:q.distance,best:q.best,splits:q.splits.slice(),saved:lastSave}
 }
 function courses(mode){
   if(mode==='taxi')return shifts.map(row=>row[0]).concat(hereName)
   if(mode==='courier')return rounds.map(row=>row.name)
   if(mode==='trial')return trials.map(row=>row.name)
   if(mode==='tour')return window.CityTours?.routes.map(row=>row.name)||[]
   return []
 }
 return {start,stop,key,update,action,snapshot,stats,courses,attachBasket,driveKeys,freeLook,
   preview:()=>q?hud?.preview?.(q.mode):undefined,
   get rank(){return driverRank(stats)},get padActions(){return padActions()},
   passengerFrame,get mode(){return q?.mode||''},get active(){return !!q},get guide(){return route()||null},
   get guidance(){return q&&window.CityJourney?.guidance?.(view,q.mode,q.phase,q.goal,route(),q.distance,q.pilot)||null},
   get goal(){return q?.goal||null},
   get status(){return q?summary(q):''}}
}
function summary(q){
 if(q.pilot)return q.pilot.spec.name+(q.pilot.sight?' · '+q.pilot.sight.label:'')
 if(q.phase==='complete')return q.mode==='trial'?clock(q.trip.time+q.trip.penalty,true):money(q.total)+' earned'
 if(q.mode==='courier')return q.count+' of 3 deliveries'
 if(q.mode==='trial')return q.count+' of 3 gates'
 return q.count+' of 3 fares · '+money(q.total)
}

function at(p,forward=0,right=0){
 return {x:p.x+p.fx*forward-p.fz*right,z:p.z+p.fz*forward+p.fx*right}
}
const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z)
const along=(p,q)=>(q.x-p.x)*p.fx+(q.z-p.z)*p.fz
const across=(p,q)=>(q.z-p.z)*p.fx-(q.x-p.x)*p.fz

// Each stand has a drop point, a second curb downstream for the next
// pickup, and two dispatch choices. The last numbers are the booked route
// lengths from the directed street graph. A detour cannot inflate a fare.
function stand(label,x,z,yaw,advance=0,local,metres,rush,express){
 const drop={x,z,yaw,fx:sin(yaw),fz:-cos(yaw),label}
 return {drop,pickup:{...drop,...at(drop,advance)},bookings:local?[[local,metres],[rush,express]]:[]}
}
const stands={
 plaza:stand('The Plaza',-475.548,-5147.776,3.079,80,'rock',570,'hall',670),
 rock:stand('Rockefeller Center',-434.816,-4499.819,3.077,80,'library',645,'duffy',825),
 hall:stand('Carnegie Hall',-1049.691,-4948.763,3.078,80,'duffy',730,'radio',755),
 library:stand('Public Library',-389.248,-3775.788,3.076,80,'empire',560,'penn',1230),
 duffy:stand('Times Square',-996.159,-4141.721,3.053,61,'bryant',720,'penn',1065),
 radio:stand('Radio City',-739.493,-4473.165,-.066,80,'park',765,'plaza',970),
 empire:stand('Empire State',-348.922,-3135.813,3.078),
 penn:stand('Penn Station',-928.084,-3017.826,3.085),
 bryant:stand('Bryant Park',-555.868,-3803.928,1.507),
 park:stand('Central Park South',-933.304,-5163.867,-1.633,74,'hall',260,'duffy',1070),
 guggenheim:stand('Guggenheim',-622.556,-7498.901,3.078,68,'met',430,'amnh',1585),
 met:stand('The Met',-591.211,-6999.862,3.079,80,'kerbs',485,'amnh',1215),
 amnh:stand('Natural History',-1440.288,-6783.786,3.077,83,'dakota',490,'lincoln',820),
 kerbs:stand('Conservatory Water',-555.214,-6433.683,3.081,76,'zoo',740,'plaza',1210),
 dakota:stand('The Dakota',-1404.657,-6213.771,3.079,80,'lincoln',250,'columbus',650),
 lincoln:stand('Lincoln Square',-1383.98,-5882.496,3.079,80,'columbus',315,'ballet',775),
 zoo:stand('Central Park Zoo',-504.456,-5617.811,3.065),
 ballet:stand('Lincoln Center',-1688.142,-5348.601,-1.625),
 columbus:stand('Columbus Circle',-1359.265,-5485.803,3.081),
 diamond:stand('Diamond District',-719.846,-4163.137,-.063,80,'radio',230,'duffy',590),
 sixth:stand('Herald Square',-658.735,-3215.300,-.070,80,'diamond',870,'radio',1180)
}
const shifts=[
 ['Fifth Avenue','plaza'],['Museum Mile','guggenheim'],['Theater District','sixth']
]
// Optional sightseeing requests on regular crosstown and Midtown rides.
// The extra distance is the sum of the two directed legs minus the direct
// route. A rider always has the original destination as the final stop.
function tour(id,extra){
 return {goal:stands[id].drop,extra,tip:25*round((2+extra*.009)*4)}
}
const tours={
 plaza:tour('radio',1100),rock:tour('duffy',1170),hall:tour('radio',705),
 library:tour('sixth',950),duffy:tour('sixth',1285),radio:tour('hall',720),
 diamond:tour('duffy',1020),sixth:tour('bryant',935)
}
const trials=[
 {name:'Fifth Avenue',start:'plaza',gates:['rock','library','empire'],gold:148},
 {name:'Across the park',start:'guggenheim',gates:['met','amnh','dakota'],gold:207},
 {name:'Midtown turns',start:'plaza',gates:['hall','duffy','bryant'],gold:197}
]
// Track coordinates refer to the existing bicycle paths, so the map,
// recipient and road paint agree around every bend. Stay out of crossings.
const rounds=[
 {name:'Chelsea Piers',id:'bike-hudson-north',start:14,side:-1,stops:[
  [-169,'Pier 57','Bakery order'],[-459,'Pier 59','Golf gloves'],[-849,'Pier 62','Skate wheels']]},
 {name:'West Drive',id:'bike-central-loop',start:3651,side:1,park:true,stops:[
  [3832,'Tavern on the Green','Lunch order'],[4062,'Sheep Meadow','Picnic basket'],[4366,'Heckscher','Team shirts']]},
 {name:'Village waterfront',id:'bike-hudson',start:14,side:1,stops:[
  [248,'Gansevoort','Photo prints'],[510,'West Village','Book order'],[902,'Pier 40','Match tickets']]},
 {name:'Broadway',id:'bike-broadway',start:0,side:1,broadway:true,stops:[
  [97.73,'Flatiron Plaza','Coffee for two',-3.08],[417.12,'Ladies’ Mile','Fabric samples',2.34],
  [637.16,'Union Square','Market flowers',3.62]]}
]
const riders=['Sam','Imani','Lou','Kai','Remy','Riley','Dani','Jordan','Ari','Noor','Robin','Jules','Cameron','Sasha','Alex','Toni']
const localLines=[
 'Mind the flowers, please.','I’ve got a train to catch.',
 'The cake’s on my lap.','They’re holding a table for me.',
 'Taking these prints home.','I’m late for an audition.',
 'My coffee’s still hot.','The show starts soon!'
]
const lines={
 rock:'My first time skating here.',hall:'Curtain goes up soon!',
 library:'Please go easy. First editions.',duffy:'I have a matinee to catch.',
 radio:'I’m singing in the next show.',empire:'We’re meeting on the 86th floor.',
 penn:'My train boards in a minute.',bryant:'I booked a girls’ chess lesson.',
 park:'The horses are waiting.',plaza:'I promised I’d be there for tea.',
 met:'I’m sketching in the galleries.',amnh:'My nephew loves dinosaurs.',
 kerbs:'Careful with the model yacht!',zoo:'It’s feeding time at the zoo.',
 dakota:'There’s a piano lesson at three.',lincoln:'That cello took a year to build.',
 ballet:'We’re late for rehearsal.',columbus:'I’m meeting a friend at the circle.',
 diamond:'Easy does it. Watch parts.'
}
function booking(place,choice,seq){
 const [to,length]=stands[place].bookings[choice]
 return quote(to,stands[to].drop,length,choice,seq)
}
function quote(to,goal,length,choice,seq){
 const rush=choice===1
 const base=25*round((3.5+length*.011)*4)
 const tip=25*round(base*(rush?.56:.34)/25)
 const limit=rush?ceil(length/7.5+24):0
 const seed=2287+seq*131+choice*41
 return {to,goal,length,rush,base,tip,limit,seed,who:riders[(seq*5+choice*3)%riders.length]}
}

// Local dispatch starts with a legal-direction lane on the currently
// streamed street. Prefer a clear stop ahead without a turn. At the other
// end the same search can move a provisional drop out of an intersection.
function nearbyRoad(k,x,z){
 for(const c of k.world.live.values())for(const [a,b,A,B,,w,t] of c.data?.r||[]){
   if(t!==1||w<24||abs(a*.1-x)>135+abs(A-a)*.1||abs(b*.1-z)>135+abs(B-b)*.1)continue
   const dx=(A-a)*.1,dz=(B-b)*.1,u=x-a*.1,v=z-b*.1
   const f=clamp((u*dx+v*dz)/(dx*dx+dz*dz||1))
   if((dx*f-u)**2+(dz*f-v)**2<135**2)return true
 }
 return false
}
function localCurb(k,s,road,drop=false,skip=[]){
 const distance=drop?0:clamp(65+abs(s.speed||0)*3,65,124),look=at(s,distance)
 const range=drop?49:155,candidates=[]
 for(const cell of k.world.live.values()){
   if(!cell.data?.r||cell.dead||cell.dist>range+133)continue
   for(const row of cell.data.r){
     const [x,z,X,Z,id,width,type,way]=row
     if(type!==1||width<24||!id||abs(x*.1-s.x)>range+abs(X-x)*.1||abs(z*.1-s.z)>range+abs(Z-z)*.1)continue
     const u=(X-x)*.1,v=(Z-z)*.1,L=hypot(u,v)
     if(L<14)continue
     const dir=way||Math.sign(u*s.fx+v*s.fz)||1,fx=dir*u/L,fz=dir*v/L
     const a=(dir>0?x:X)*.1,b=(dir>0?z:Z)*.1,w=width*.1
     const edge=min(L*.33,15),mid=clamp((look.x-a)*fx+(look.z-b)*fz,edge,L-edge)
     const forward=fx*s.fx+fz*s.fz
     if(drop&&forward<.6)continue
     const lane=way?max(0,w-5.1):max(w*.37,w-5.1)
     const current=(s.z-b)*fx-(s.x-a)*fz
     const keep=!drop&&forward>.96&&abs(current)<w-1.15&&abs(current-lane)<2.8
     for(const shift of [0,-9,9,-19,19,-32,32]){
       const d=mid+shift
       if(d<edge||d>L-edge)continue
       for(const lateral of keep&&abs(current-lane)>.36?[current,lane]:[lane]){
         const p={x:a+fx*d-fz*lateral,z:b+fz*d+fx*lateral,fx,fz}
         const gap=dist(p,s)
         if(gap>range||!drop&&gap<27)continue
         const angle=1-forward
         const score=dist(p,look)+angle*45+max(0,3.5-w)*3+(drop?0:along(s,p)<14?75:0)
         candidates.push({p,score})
       }
     }
   }
 }
 candidates.sort((a,b)=>a.score-b.score)
 const checked=[]
 for(const {p} of candidates){
   if(skip.some(t=>dist(t,p)<18))continue
   if(checked.some(t=>dist(t,p)<1.1))continue
   checked.push(p)
   if(checked.length>32)break
   if(curbLevel(k,p.x,p.z)!==-.145)continue
   const slot=accessibleStop(k,p,road)
   if(!slot)continue
   p.yaw=atan2(p.fx,-p.fz)
   return {point:p,curb:slot}
 }
 return null
}
async function choosePickup(k,s,road,task,seq,seen,guide,active){
 const skip=[]
 // A parallel one-way or a transverse underpass can be close in plan
 // but require a long loop. Verify the route from the actual driver's
 // seat before asking the passenger to stand at that curb.
 for(let i=0;i<6&&active();i++){
   const p=task.point
   const approach=await guide.plan([s.x,s.z,s.yaw,p.x,p.z])
   if(!active())return null
   if(approach&&approach.offset<7.5&&approach.total<335){
     const leg=approach.legs.at(-1)
     const dot=leg&&((leg[2]-leg[0])*p.fx+(leg[3]-leg[1])*p.fz)/(leg[5]||1)
     if(dot>.61){
       const jobs=await localBookings(k,p,seq,seen,guide,active)
       if(jobs)return jobs
     }
   }
   if(!active())return null
   skip.push(p)
   const next=localCurb(k,s,road,false,skip)
   if(!next)break
   task.point=next.point
 }
 return null
}
function accessibleStop(k,p,road){
 const y=road(p.x,p.z)
 let open=true
 k.world.motion?.v?.nearCars?.(p.x,p.z,7,(x,z,fx,fz,l,w,speed,h,kind)=>{
   if(kind!=='parked'||abs(h-y)>1.3)return
   const o={x,z}
   if(abs(along(p,o))<l+2.72&&across(p,o)>-w-1.05&&across(p,o)<w+1.79){
     open=false
     return false
   }
 })
 if(!open)return
 const curb=waitingPlace(k,p,road)
 if(!curb)return
 // Route planning happens before the cab is at the stop. Survey the
 // same standing mark and swing as the taxi's rear passenger opening.
 const door=at(p,-1.44,1.30)
 const path=curbPath(k,{...p,y},curb,{boardX:door.x,boardY:y,boardZ:door.z,
   rear:true,doorCenter:-.716,doorLength:.451})
 if(path&&path.length<12.7)return curb
}

function streetName(k,id){
 return (k.world.plan?.streets?.[id]||'Next block').replace(/\s+/g,' ').replace(/\b(\d+) (Avenue|Street)\b/g,(_,n,s)=>
    n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th')+' '+s)
}
// Route to a named place if one lies nearby. Farther uptown the road
// graph may be denser than the directory, so allow named street fares.
function localTargets(k,p,seq,seen){
 const targets=[]
 for(const [id,row] of Object.entries(k.directory?.places||{})){
   const [text,x,z,alt]=row
   if(alt||id.startsWith('bike-')||id.startsWith('bus-')||!text||!Number.isFinite(x+z))continue
   const label=text.split(' · ')[0].trim()
   if(label.length>23||label.length<3||seen.includes(label))continue
   const q={x,z,label},d=dist(p,q)
   if(d<285||d>1575||along(p,q)<-.65*d)continue
   const bearing=atan2(across(p,q),along(p,q))
   q.score=abs(d-(450+seq%7*41))+abs(bearing)*146+100*sin(seq*2.45+x+z)
   targets.push(q)
 }
 targets.sort((a,b)=>a.score-b.score)
 const list=[]
 for(const p of targets){
   if(list.every(q=>dist(q,p)>268&&q.label!==p.label))list.push(p)
   if(list.length>=5)break
 }
 for(const [forward,right] of [[660,0],[960,370],[950,-445],[320,660],[250,-720],[-515,265]])
   list.push(at(p,forward,right*(seq%2?1:-1)))
 return list
}
function dropOff(k,target,path){
 if(!path||path.total<232)return
 let end=path.total
 for(let i=path.legs.length-1;i>=0;i--){
   const [x,z,X,Z,id,d]=path.legs[i]
   if(end<235)return
   if(d>20&&id&&k.world.plan?.streets?.[id]){
     const label=streetName(k,id)
     if(!/Highway|Driveway|Entrance|Ramp|Bridge|Tunnel|Expressway|Service Road|FDR Drive|Parkway/i.test(label)){
       const fx=(X-x)/d,fz=(Z-z)/d,t=min(.4*d,18)
       const q={x:X-fx*t,z:Z-fz*t,yaw:atan2(fx,-fz),fx,fz}
       q.label=target.label&&dist(q,target)<95?target.label:label
       return {point:q,length:round(end-t),turns:path.changes.length-1}
     }
   }
   end-=d
 }
}
async function localBookings(k,p,seq,seen,guide,active){
 const targets=localTargets(k,p,seq,seen),choices=[]
 for(let i=0;i<targets.length&&active();i+=3){
   const batch=targets.slice(i,i+3)
   const plans=await Promise.all(batch.map(t=>guide.plan([p.x,p.z,p.yaw,t.x,t.z])))
   if(!active())return null
   for(let j=0;j<plans.length;j++){
     const offer=dropOff(k,batch[j],plans[j])
     if(!offer||offer.length>2900||dist(offer.point,p)<145)continue
     if(choices.some(c=>dist(c.point,offer.point)<145||c.point.label===offer.point.label))continue
     choices.push(offer)
   }
   if(choices.length>=2)break
 }
 if(!choices.length)return null
 choices.sort((a,b)=>a.length-b.length+(a.turns-b.turns)*82)
 return [0,1].map((choice,i)=>{
   const c=choices[i]||choices[0]
   const job=quote('local',c.point,c.length,choice,seq)
   if(choice)job.limit+=c.turns*4
   return job
 })
}
const storageKey='manhattan.activities.v1'
// One point for a clean four- or five-star ride meeting the request.
// Seniority adds a repeat-customer tip. Every activity is available at once.
const ranks=[
 ['Rookie',0,0],['Local',3,50],['Regular',9,100],['Veteran',18,150],['Ace',30,225]
]
function driverRank(stats){
 const points=stats.points
 let i=0
 while(i+1<ranks.length&&points>=ranks[i+1][1])i++
 return {name:ranks[i][0],level:i+1,points,next:ranks[i+1]?.[1]??null,bonus:ranks[i][2]}
}
// Small timed lines across the route actually driven on the best run.
// These belong to one leg at a time. Crossing from behind consumes a
// line permanently so reversing or looping cannot replay a good split.
function paceLog(s,ref){
 return {ref,markers:[[],[],[]],next:0,delta:null,until:0,x:s.x,z:s.z,priorX:s.x,priorZ:s.z}
}
function paceText(ms){
 if(abs(ms)<50)return 'Level with best'
 const amount=abs(ms)<59950?(round(abs(ms)*.01)*.1).toFixed(1)+' s':clock(abs(ms)*.001,true)
 return amount+(ms<0?' ahead':' behind')
}
function checkPace(log,stage,s,ms,dt,distance,skip){
 const px=log.priorX,pz=log.priorZ
 log.priorX=s.x;log.priorZ=s.z
 if(skip||s.speed<-.1||ms>log.until)log.delta=null
 if(skip||s.speed<=.1)return
 const ref=log.ref?.[stage]
 if(ref)for(let i=log.next;i<min(ref.length,log.next+3);i++){
   const point=ref[i],x=point[0]*.1,z=point[1]*.1,yaw=point[2]*.001
   if(abs(s.x-x)>14||abs(s.z-z)>14)continue
   const fx=sin(yaw),fz=-cos(yaw)
   if(fx*s.fx+fz*s.fz<.62)continue
   const before=(px-x)*fx+(pz-z)*fz,after=(s.x-x)*fx+(s.z-z)*fz
   if(before>=0||after<0)continue
   const fraction=after/(after-before)
   const horizontal=(s.z-z+(pz-s.z)*fraction)*fx-(s.x-x+(px-s.x)*fraction)*fz
   if(abs(horizontal)>9)continue
   log.next=i+1
   log.delta=round(ms-fraction*1000*dt)-point[3]
   log.until=ms+7600
   break
 }
 const leg=log.markers[stage]
 if(leg.length>=64||s.speed<2||distance<32)return
 if((log.x-s.x)**2+(log.z-s.z)**2<(leg.length?54:32)**2)return
 for(const p of leg)if((p[0]*.1-s.x)**2+(p[1]*.1-s.z)**2<30*30)return
 leg.push([round(s.x*10),round(s.z*10),round(atan2(s.fx,-s.fz)*1000),ms])
 log.x=s.x;log.z=s.z
}
function readPace(input,times){
 if(!times||!Array.isArray(input)||input.length!==times.length)return null
 const markers=[]
 for(let i=0;i<times.length;i++){
   const source=input[i],leg=[]
   if(!Array.isArray(source)||source.length>64)return null
   let prior=times[i-1]||0
   for(const p of source){
     if(!Array.isArray(p)||p.length!==4||!p.every(Number.isSafeInteger)||
        abs(p[0])>300000||abs(p[1])>300000||abs(p[2])>3142||p[3]<=prior||p[3]>=times[i])return null
     prior=p[3];leg.push(p.slice())
   }
   markers.push(leg)
 }
 return markers
}
function records(raw){
 const safe=(v,cap=1e8)=>Number.isFinite(v)?clamp(floor(v),0,cap):0
 const old=raw&&typeof raw==='object'?raw:{}
 const out={rides:safe(old.rides),cash:safe(old.cash,1e10),stars:safe(old.stars),tips:safe(old.tips,1e10),shifts:safe(old.shifts),
  deliveries:safe(old.deliveries),clean:safe(old.clean),bestShift:safe(old.bestShift),times:[],pace:[],runs:[]}
 out.stars=min(out.stars,out.rides*5)
 out.clean=min(out.clean,out.rides)
 out.points=min(out.clean,safe(old.points))
 for(let n=0;n<trials.length;n++){
   const row=old.times?.[n],splits=[]
   for(let i=0;i<trials[n].gates.length;i++)splits.push(safe(row?.[i],36000000))
   out.times.push(splits.every((v,i)=>v>0&&(!i||v>splits[i-1]))?splits:null)
   out.pace.push(readPace(old.pace?.[n],out.times[n]))
 }
 for(let n=0;n<rounds.length;n++)out.runs.push(safe(old.runs?.[n]))
 return out
}
function loadRecords(){
 try{return records(JSON.parse(localStorage.getItem(storageKey)))}catch{return records()}
}
function saveRecords(rec){
 try{localStorage.setItem(storageKey,JSON.stringify(rec));return true}catch{return false}
}
function trip(s){
 return {time:0,comfort:100,incidents:0,bumps:0,hits:0,penalty:0,tourTip:0,toured:false,
   event:s?.impact?.id||0,roads:s?.roadCount||0,repairs:s?.repairCount||0,
   jolt:0,pavement:0,cool:0,last:0,notice:'',noticeTime:0}
}
function say(t,message,hold=3.1){t.notice=message;t.noticeTime=hold}
function assess(t,s,dt,world,timed=false){
 t.noticeTime=max(0,t.noticeTime-dt)
 t.cool=max(0,t.cool-dt)
 const incident=(fee,loss,note)=>{
   ++t.incidents;t.penalty+=fee;t.comfort=max(0,t.comfort-loss)
   say(t,note+(timed?'  +'+fee+' s':''));t.cool=2.5
 }
 if(s.impact?.id&&t.event!==s.impact.id){
   t.event=s.impact.id
   if(s.impact.normalSpeed>1.1)incident(5,clamp(15+2.5*s.impact.normalSpeed,18,48),'Collision')
 }
 if(s.repairCount>t.repairs){
   t.repairs=s.repairCount
   incident(10,22,'Roadside repair')
 }
 if(s.roadCount>t.roads){
   t.hits+=s.roadCount-t.roads;t.roads=s.roadCount
   t.comfort=0;t.cool=3
   say(t,timed?'Street contact · Unranked':'Street contact · No tip',5)
 }
 const speed=abs(s.speed),corner=abs(tan(s.steer||0))*speed*speed/2.92
 // Normal stopping, the last bit of reverse and steering at a light are
 // intentionally free. Integrate sustained events once in simulation time.
 t.pavement=speed>2&&world?.measure&&world.measure(s.x,s.z,true)===0?t.pavement+dt:0
 if(t.pavement>.55&&t.cool<=0){
   incident(4,17,'Sidewalk');t.pavement=0
 }
 if(timed)return
 const rough=corner>7.4||speed>18.3||speed>9&&s.accel< -8.2
 t.jolt=rough?t.jolt+dt:max(0,t.jolt-2*dt)
 if(t.jolt>.28&&t.cool<=0){
   t.jolt=0;t.cool=3.1;t.bumps++;t.comfort=max(0,t.comfort-10)
   say(t,speed>18.3?'“A little slower, please.”':corner>7.4?'“Easy on the turns!”':'“That was a sudden stop.”')
 }
}
// One optional, short promise per passenger. The ordinary meter, route
// choice, controls and tip calculation are unchanged when it is ignored.
// J belongs to sightseeing until the original choice closes. K is never
// repurposed and an active detour retains exclusive use of the card.
const favorTip=200
function remaining(q,s){
  const d=s.guide?.remaining
  return Number.isFinite(d)?d:q.distance
}
function offerRide(q,s,t){
  const r=q.actor?.taxi
  if(!r||q.clock<r.askAfter||q.travel<32||q.via||q.near||t.noticeTime>0||
     q.clock-r.lastHit<4||q.actor.speakingUntil>q.clock||t.hits)return
  // Reserve room to read, choose and finish before pulling over.
  const goal=min(500,100*floor((remaining(q,s)-69)/30.48))
  if(goal<200)return
  const gentle=q.job.rush||q.job.seed%3===0
  t.favor='offered'
  q.favor={gentle,until:q.clock+11,target:goal*.3048,
    ask:q.job.who+'  ·  '+(gentle?'Easy braking':'30 mph max')+' for '+goal+' ft?',
    label:gentle?'No hard braking':'30 mph max',left:goal}
  riderMotion.react(q,'ask')
}
function promiseRide(q){
  const s=q.driver.state,f=q.favor,t=q.trip
  if(t.favor!=='offered'||q.via||q.near||t.hits||t.noticeTime>0||q.clock>=f.until)return false
  t.favor='active';t.favorFeet=f.left
  f.guide=s.guide;f.nearest=remaining(q,s);f.metres=f.rough=0
  f.incidents=t.incidents
  // If already above the requested pace, let the driver ease off first.
  // Those metres never count towards the promise.
  f.slow=!f.gentle&&s.speed>30.5*.44704
  f.grace=q.clock+2.4
  riderMotion.react(q,'yes')
  return true
}
function checkRide(q,s,dt,moved){
  const t=q.trip
  if(!t.favor)return offerRide(q,s,t)
  if(t.hits&&t.favor!=='void'){
    t.favor='void';t.favorTip=0
    return
  }
  const f=q.favor
  if(t.favor==='offered'){
    if(q.clock>=f.until||remaining(q,s)<f.target+16||q.near||t.noticeTime>0)t.favor='expired'
    return
  }
  if(t.favor!=='active'||dt<=0)return
  const fast=abs(s.speed)>30.5*.44704
  if(!fast)f.slow=false
  const rough=f.gentle?s.speed>4.5&&s.accel< -7.2:fast&&(!f.slow||q.clock>f.grace)
  f.rough=rough?f.rough+dt:0
  if(t.incidents!==f.incidents||f.rough>=(f.gentle?.17:.23)){
    t.favor='missed'
    if(!t.noticeTime)say(t,f.gentle?'Hard braking  ·  No bonus':'Over 30 mph  ·  No bonus')
    riderMotion.react(q,'miss')
    return
  }
  // Count only new forward progress. A recalculated route cannot add
  // metres and the driver cannot farm a tip by reversing or circling.
  const d=remaining(q,s)
  if(f.guide!==s.guide){f.guide=s.guide;f.nearest=d}
  const gain=max(0,f.nearest-d)
  f.nearest=min(f.nearest,d)
  if(moved>0&&s.speed>.1&&!s.guide?.off&&!rough&&!f.slow){
    f.metres+=min(gain,moved*1.05)
    const left=50*ceil((f.target-f.metres)/15.24)
    if(left<f.left)t.favorFeet=f.left=max(0,left)
  }
  if(f.metres>=f.target){
    t.favor='kept';t.favorTip=favorTip
    say(t,q.job.who+' smiles  ·  +$2 tip',3.8)
    riderMotion.react(q,'thank')
  }
}
function riderCard(v,q){
  const t=q.trip,f=q.favor
  if(t.noticeTime>0||t.hits)return
  const line=q.actor?.taxi?.phrase
  if(line)v.note=line.text
  else if(t.favor==='offered'){
    v.note=f.ask
    v.j='Say yes  ·  +$2 tip'
  }else if(t.favor==='active'){
    v.note=f.slow?'Ease down to 30 mph':f.label+'  ·  '+f.left+' ft left  ·  +$2'
  }
}
function receipt(job,t,streak,seniority=0){
 const met=job.rush?t.time<=job.limit:t.comfort>=85
 const clean=!t.hits&&!t.incidents
 const rating=clamp(1+floor(t.comfort/22)-(job.rush&&!met?1:0),1,5)
 const qualified=clean&&met&&rating>=4
 const extra=(qualified?min(3,streak)*75+seniority:0)+(t.hits?0:t.tourTip+(t.favorTip||0))
 const tip=t.hits?0:25*round(job.tip*(met?1:.35)*(clean?1:.5)*t.comfort/2500)+extra
 return {base:job.base,tip,extra,total:job.base+tip,rating,clean,met,qualified,time:t.time}
}
function cycleTrack(spec){
 return spec.broadway?window.BroadwayRide:spec.park?window.ParkDrive:window.HudsonGreenway
}
function routeHeight(k,spec,x,z){
 const g=cycleTrack(spec)
 if(spec.broadway)return k.world.height?.(x,z)??(k.height?.(x,z)||0)+(k.world.measure?.(x,z)??0)
 if(spec.park)return g.height?.(k,x,z)
 return (k.height?.(x,z)||0)+(g.height?.(x,z)||0)
}
function pathPoint(route,s){
 const g=cycleTrack(route)
 const [x,z]=g.spot(s,route.broadway?0:route.park?-.15:route.side)
 return {x,z}
}
function face(a,target,blend){
 const yaw=atan2(a.fx,a.fz),towards=atan2(target.x-a.x,target.z-a.z),d=towards-yaw
 const next=yaw+atan2(sin(d),cos(d))*clamp(blend)
 a.fx=sin(next);a.fz=cos(next)
}
function walkCustomer(a,target,dt,pace){
 while(dt>0){
   const q=a.via?.[0]||target,d=dist(a,q)
   if(d<.002){
     if(q===target){a.mode='idle';return}
     a.via.shift();continue
   }
   const step=min(d,dt*pace),u=step/d
   face(a,q,dt*11)
   a.x=mix(a.x,q.x,u);a.z=mix(a.z,q.z,u);a.y=mix(a.y,q.y,u)
   a.distance+=step;a.pace=pace;a.mode='walk'
   if(step<d||q===target)return
   a.via.shift()
   dt-=step/pace
 }
}
function deliveryPath(k,spec,bike,a,ground){
 const side=across(bike,a)<0?-1:1
 const position=(forward,right)=>{
   const p=at(bike,forward,side*right)
   const y=routeHeight(k,spec,p.x,p.z)
   p.y=y??ground
   return p
 }
 const target=position(1.002,.342)
 const boxes=obstaclesAt(k,a,target)
 // After an overshoot the rider's bars and pedals are between the
 // customer and the rack. Walk down the clear side, then round the wheel.
 const frame={...bike,l:.91,w:.56}
 const turn=intersects(a,target,frame)?position(1.022,.744):null
 // An angled stop beyond the pin can leave the customer behind the
 // back tyre. In that case first step around the tail of the bicycle.
 const rear=turn&&intersects(a,turn,frame)?position(-1.088,.771):null
 const clear=(p,b)=>{
   if(abs(p.y-b.y)>.62||intersects(p,b,frame)||boxes.some(o=>intersects(p,b,o)))return false
   const n=ceil(dist(p,b)/.27)
   for(let i=1;i<=n;i++){
     const x=mix(p.x,b.x,i/n),z=mix(p.z,b.z,i/n)
     if(!pedestrianSpace(k,x,z)||k.docks?.blocked?.(x,z,.27))return false
   }
   return true
 }
 const via=[rear,turn].filter(Boolean)
 let origin=a,length=0
 for(const p of [...via,target]){
   if(!clear(origin,p))return
   length+=dist(origin,p);origin=p
 }
 const back=turn||position(1.022,.744)
 const retreat=clear(target,back)&&(turn||clear(back,a))?back:null
 return {target,turn,via,length,retreat}
}
// Walk the actual shoulder after collecting an order. Offsets use each
// course's survey coordinates. Along Broadway the street bends or ends
// just past each stop. Peel back along the block on the pedestrian side
// of the bollards, tree pits, cycle racks and café tables.
const shoppingWalks=[
 [[0,-4.56],[-2.98,-4.78],[-12.15,-4.67],[-19.73,-5.28],[-21.45,-6.8]],
 [[-.31,3.94],[-2.72,4.16],[-15.43,4.25],[-25.13,4.51],[-26.62,5.21],[-28.43,6.93]],
 [[-.56,5.26],[-2.63,5.61],[-16.81,5.42],[-27.52,5.69],[-34.61,5.79],[-35.91,6.74]]
]
function departurePath(k,spec,guide,a,via){
 const route=[],g=cycleTrack(spec),end=guide.end,idx=spec.stops.findIndex(([u])=>u===end)
 let p=a
 const add=q=>{
   if(dist(p,q)>.002){route.push(q);p=q}
 }
 // Preserve the same corner and reserve the crossing until their feet
 // are safely outside the bike lane. The rider may already be leaving.
 for(let i=via.length-1;i>=0;i--)add(via[i])
 add(a.home)
 const clear=route.length
 if(spec.broadway){
   const controls=shoppingWalks[idx]
   const [u,v]=controls.at(-1),[x,z]=g.spot(end+u,v)
   const boxes=obstaclesAt(k,p,{x,z},5)
   for(const [delta,off] of controls){
      const [x,z]=g.spot(end+delta,off)
      const next={x,z},n=max(1,ceil(dist(p,next)/.318)),origin=p
      for(let j=1;j<=n;j++){
         const t=j/n,x=mix(origin.x,next.x,t),z=mix(origin.z,next.z,t),q={x,z}
         const level=k.world.measure?.(x,z)
         if(level==null||level<-.12||!pedestrianSpace(k,x,z)||k.docks?.blocked?.(x,z,.31)||
             boxes.some(o=>intersects(p,q,o))){
           // Stop short of a temporary obstruction, never cut through it.
           return {route,clear}
         }
         if(j===n||j%8===0){q.y=routeHeight(k,spec,x,z);add(q)}
      }
   }
 }else{
   // The bike lanes on the Hudson are edged by raised planting beds.
   // Keep the whole foot inside the 2.282 m stripe. On the park loop
   // walk out to the wider pedestrian strip, following the road grade.
   const way=spec.park?1:spec.side
   for(let i=0;i<38;i++){
      const shift=i?2.29+i*3.037:1.42,station=end+way*shift
      const off=spec.park?(i?min(4.84+.24*sin(i*.499+idx),g.width(station)[1]-.671):3.92):
        spec.side*(1.894+.019*sin(i*.383+idx))
      const [x,z]=g.spot(station,off)
      add({x,z,y:routeHeight(k,spec,x,z)})
   }
 }
 return {route,clear}
}
// Turn in place first, then accelerate into the next segment. The
// distance accumulator is continuous through approach, lift and exit.
function carryAway(a,dt){
 const d=a.departure
 if(d.done||dt<=0)return
 d.age+=dt
 const q=d.route[d.index]
 a.thanks=d.age<.53?sin(Math.PI*d.age/.53)**2:0
 if(d.age>.303&&q){
   const move=min(dt,d.age-.303),span=dist(a,q)
   const yaw=atan2(a.fx,a.fz),target=atan2(q.x-a.x,q.z-a.z)
   const gap=atan2(sin(target-yaw),cos(target-yaw))
   const heading=yaw+clamp(gap,-move*4.79,move*4.79)
   a.fx=sin(heading);a.fz=cos(heading)
   const pace=d.pace*(1-smooth((abs(gap)-.429)/.99))
   const last=d.index===d.route.length-1
   const aim=last?min(pace,.182+span*2.2):pace
   d.speed=clamp(aim,max(0,d.speed-move*5.6),d.speed+move*3.49)
   const step=min(span,d.speed*move),u=span>0?step/span:1
   a.x=mix(a.x,q.x,u);a.z=mix(a.z,q.z,u);a.y=mix(a.y,q.y,u)
   a.distance+=step;a.pace=d.speed
   a.mode=d.speed>.025?'walk':'idle'
   if(span-step<.002)d.index++
 }
 if(d.index>=d.route.length&&d.age>.53){
   d.done=true
   a.mode='idle';a.pace=0
 }
 if(d.item){
   // Give the box and both hands the same small vertical motion.
   // Keep its bottom level for coffee, pastries and flowers.
   holdParcel(a,d.item)
   const g=a.parcelReach??={},p=d.item.position
   if(a.mode==='walk')p.y+=.011*min(1,d.speed)*sin(a.distance*8.56)
   g.x=p.x;g.y=p.y;g.z=p.z;g.yaw=atan2(a.fx,a.fz);g.amount=1
 }
}
function holdParcel(a,mesh){
 const scale=a.scale||1
 mesh.position.set(a.x+a.fx*.338*scale,a.y+1.01*scale,a.z+a.fz*.338*scale)
 mesh.rotation.set(0,atan2(-a.fx,-a.fz),0)
}
// Recipients stand just outside the travel lane. Keep the delivery pin
// on the same side as the recipient, leaving the rider's steering alone.
function recipientPosition(k,spec,guide){
 const g=cycleTrack(spec),goal=guide.goal
 const boxes=obstaclesAt(k,goal,goal,7)
 for(const move of [0,1.1,-1.1,2.3,-2.3]){
   const offset=spec.broadway?spec.stops.find(([s])=>s===guide.end)[3]:spec.park?1.91:spec.side*1.86
   const [x,z]=g.spot(guide.end+move,offset),p={x,z}
   if(k.world.measure(x,z)==null||!pedestrianSpace(k,x,z)||k.docks?.blocked?.(x,z,.36))continue
   if(boxes.some(o=>abs(along(o,p))<o.l+.09&&abs(across(o,p))<o.w+.09))continue
   const y=routeHeight(k,spec,x,z)
   return {x,z,y:y??k.world.height(x,z),fx:-goal.fx,fz:-goal.fz}
 }
 return null
}
function cycleGuide(route,start,index){
 const [end,label]=route.stops[index],point=pathPoint(route,end),side=route.side
 const prev=pathPoint(route,end-side),yaw=atan2(point.x-prev.x,prev.z-point.z)
 const goal={...point,fx:sin(yaw),fz:-cos(yaw),label}
 const n=max(1,ceil(abs(end-start)/6)),legs=[],along=[]
 let a=pathPoint(route,start),total=0
 for(let i=1;i<=n;i++){
   const b=pathPoint(route,mix(start,end,i/n)),d=dist(a,b)
   legs.push([a.x,a.z,b.x,b.z,0,d]);along.push(total)
   a=b;total+=d
 }
 return {start,end,goal,along,legs,total,progress:0,index:0,destination:label,remaining:total,distance:total,nextTurn:3}
}
function followBike(g,q){
 let best=Infinity
 for(let j=0;j<g.legs.length;j++){
   const [x,z,X,Z,,d]=g.legs[j]
   const t=clamp(((q.x-x)*(X-x)+(q.z-z)*(Z-z))/(d*d||1))
   const dx=mix(x,X,t)-q.x,dz=mix(z,Z,t)-q.z,r=dx*dx+dz*dz
   if(r>=best)continue
   best=r;g.index=j;g.progress=g.along[j]+d*t
 }
 g.remaining=g.distance=max(0,g.total-g.progress)+Math.sqrt(best)
}

// The hand-built SoHo blocks replace this portion of the packed street
// surface. Use the same road and curb model as the actual car here.
const profiles=new WeakMap()
function inDistrict(k,x,z){return k.survey&&window.CityGeo?.zone(x,z)&&window.CityMotor?.roadProfile}
function curbLevel(k,x,z){
 if(!inDistrict(k,x,z))return k.world.measure(x,z,true)
 let profile=profiles.get(k)
 if(!profile)profiles.set(k,profile=CityMotor.roadProfile(k,CityGeo.zone))
 return profile.level(x,z)
}
function pedestrianSpace(k,x,z){
 if(k.steam?.blocked(x,z,.24))return false
 if(inDistrict(k,x,z)){
   if(curbLevel(k,x,z)==null)return false
   return !k.blocks?.some(b=>abs(x-b[0])<b[2]+.28&&(x-b[0])**2+(z-b[1])**2<(b[2]+.28)**2)
 }
 return k.world.valid?.(x,z,true)!==false
}
// The street survey stores fixtures separately from ground. Read only
// cells along this walk. Boxes include the passenger's shoulder clearance.
const furniture={subway:2.12,shelter:1.66,stand:1.52,lift:1.65,bench:.94,hydrant:.271,bin:.358,rack:.483,link:.428}
function obstaclesAt(k,a,b,pad=3.4){
 const boxes=[],size=window.CityGeo?.unit||160
 const l=min(a.x,b.x)-pad,r=max(a.x,b.x)+pad,n=min(a.z,b.z)-pad,s=max(a.z,b.z)+pad
 const inside=(x,z)=>x>=l&&x<=r&&z>=n&&z<=s
 const cx=(l+r)*.5,cz=(n+s)*.5,range=hypot(r-l,s-n)*.5+1
 // Use oriented footprints once the street furniture has loaded. The
 // survey below covers the same location while its tile is streaming.
 const fixtures=k.world.motion?.f?.boxes?.(cx,cz,range)
 function append(parts){
   if(!parts)return
   for(const t of parts)if(inside(t.x,t.z))boxes.push({
     x:t.x,z:t.z,fx:t.dx,fz:t.dz,l:t.len*.5+.24,w:t.width*.5+.24
   })
 }
 append(fixtures)
 const post=(x,z,radius=.16)=>{
   if(inside(x,z))boxes.push({x,z,fx:1,fz:0,w:radius+.245,l:radius+.245})
 }
 for(let i=floor(l/size);i<=floor(r/size);i++)for(let j=floor(n/size);j<=floor(s/size);j++){
   const d=k.world.live?.get(i+'_'+j)?.data?.d
   if(!d)continue
   for(const [x,z,type] of d.f||[]){
     if(!inside(x,z)||fixtures?.some(o=>abs(o.x-x)<.015&&abs(o.z-z)<.015))continue
     post(x,z,furniture[type])
   }
   for(const [x,z] of d.t||[])post(x,z,.24)
 }
 for(const t of k.world.motion?.v?.taxiPoles||[])post(t.x,t.z)
 for(const source of [k.steam,k.docks,k.busStops,window.BroadwayCycles])append(source?.boxes?.(cx,cz,range))
 return boxes
}
// Find a real patch of pavement, first at the stand then at neighbouring
// curb positions. Late arrivals can see an empty ground tile for a frame.
function waitingPlace(k,p,road){
 const w=k.world,boxes=obstaclesAt(k,p,at(p,0,12),7)
 let fallback=null
 for(const offset of [0,-1.3,1.3,-2.8,2.8,-4.3,4.3]){
   let edge=-1
   for(let r=1.55;r<=12.1;r+=.37){
     const q=at(p,offset,r),v=curbLevel(k,q.x,q.z)
     if(v==null)break
     if(v===-.145){edge=-1;continue}
     if(edge<0){edge=r;continue}
     if(r<edge+.63)continue
     if(v<-.21||v===-.135||!pedestrianSpace(k,q.x,q.z))continue
     if(k.docks?.blocked(q.x,q.z,.34))continue
     if(boxes.some(o=>abs(along(o,q))<o.l+.12&&abs(across(o,q))<o.w+.12))continue
     const bespoke=inDistrict(k,q.x,q.z)
     const y=bespoke?road(q.x,q.z):w.height?.(q.x,q.z)??road(q.x,q.z)
     if(abs(y-road(p.x,p.z))>1.1)continue
     const pos={...q,y,fx:p.fz,fz:-p.fx}
     if(bespoke||!w.landingSite||w.landingSite(q.x,q.z))return pos
     fallback??=pos
     if(r-edge>1.7)break
   }
 }
 return fallback
}
function intersects(a,b,o){
 // Clip the segment against both axes of the padded vehicle rectangle.
 let low=0,high=1
 for(let i=0;i<2;i++){
   const axis=i?across:along,origin=axis(o,a),delta=axis(o,b)-origin,r=i?o.w:o.l
   if(abs(delta)<1e-5){
     if(abs(origin)>r)return false
     continue
   }
   const u=(-r-origin)/delta,v=(r-origin)/delta
   low=max(low,min(u,v));high=min(high,max(u,v))
   if(high<low)return false
 }
 return true
}
function movingDoor(k,s,seat){
 const p=at(s,seat.doorCenter??-.716,1.38)
 let moving=false
 k.world.motion?.v?.nearCars?.(p.x,p.z,5,(x,z,fx,fz,l,w,speed,y,kind)=>{
   if(kind==='parked'||abs(speed)<.28||abs(y-s.y)>1.7)return
   const dx=x-p.x,dz=z-p.z
   if(abs(dx*fx+dz*fz)>l+1.06||abs(dz*fx-dx*fz)>w+.72)return
   moving=true
   return false
 })
 return moving
}
function curbPath(k,s,stand,seat){
 const end={x:seat.boardX,y:seat.boardY,z:seat.boardZ}
 // Keep the walk on the door side of the cab, and pass behind the
 // opening door. A stopped driver can creep up if the doorway is boxed in.
 const swing=seat.rear?
   {...at(s,seat.doorCenter,1.37),fx:s.fx,fz:s.fz,l:seat.doorLength+.16,w:.55}:
   {...at(s,.492,1.535),fx:s.fx,fz:s.fz,l:.847,w:.736}
 const obstacles=[{x:s.x,z:s.z,fx:s.fx,fz:s.fz,l:2.59,w:1.145},swing]
 k.world.motion?.v?.nearCars?.(s.x,s.z,15,(x,z,fx,fz,l,w,speed,y,kind)=>{
   if(abs(y-s.y)>1.7||kind==='cycle'||abs(speed)>1.2||obstacles.length>=12)return
   const o={x,z,fx,fz,l:l+.205,w:w+.215}
   if(across(s,o)<-2||along(s,o)>max(3,along(s,stand))+l+2||
      along(s,o)<min(-3,along(s,stand))-l-2)return
   obstacles.push(o)
 })
 obstacles.push(...obstaclesAt(k,stand,end))
 const visible=(a,b)=>{
   for(const o of obstacles)if(intersects(a,b,o))return false
   const n=ceil(dist(a,b)/.26)
   for(let j=1;j<n;j++){
     const x=mix(a.x,b.x,j/n),z=mix(a.z,b.z,j/n)
     if(k.docks?.blocked(x,z,.218)||k.steam?.blocked(x,z,.22))return false
     if(curbLevel(k,x,z)!==-.145&&!pedestrianSpace(k,x,z))return false
   }
   return true
 }
 const n=[stand,end]
 // The shortest route only bends at corners of blocking rectangles.
 if(!visible(stand,end)){
   for(const o of obstacles)for(const f of [-1,1])for(const v of [-1,1]){
     const q=at(o,f*(o.l+.065),v*(o.w+.065))
     if(across(s,q)<1.17||dist(q,s)>15.5||k.docks?.blocked(q.x,q.z,.19))continue
     if(!pedestrianSpace(k,q.x,q.z))continue
     n.push(q)
   }
 }
 const count=n.length,cost=new Float32Array(count).fill(Infinity),used=new Uint8Array(count),via=new Int16Array(count)
 cost[0]=0
 while(!used[1]){
   let a=-1,best=20
   for(let i=0;i<count;i++)if(!used[i]&&cost[i]<best){a=i;best=cost[i]}
   if(a<0)return null
   used[a]=1
   for(let j=1;j<count;j++)if(!used[j]){
     const d=cost[a]+dist(n[a],n[j])
     if(d<cost[j]&&visible(n[a],n[j])){
       cost[j]=d;via[j]=a
     }
   }
 }
 const path=[]
 for(let j=1;;j=via[j]){
   path.unshift({...n[j],at:cost[j]})
   if(j===0)break
 }
 return {path,length:cost[1]}
}
// Reserve the crossing with the lane solver for the entire transfer. On
// bent approaches include the pavement corners of the actual walk.
function crossing(route,y){
 const a=route.path[0],b=route.path.at(-1),d=dist(a,b)||1
 const p={x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,y,fx:(b.x-a.x)/d,fz:(b.z-a.z)/d,halfWidth:.43,halfLength:.55}
 for(const corner of route.path){
   p.halfWidth=max(p.halfWidth,abs(across(p,corner))+.43)
   p.halfLength=max(p.halfLength,abs(along(p,corner))+.55)
 }
 return p
}
function canCross(k,p){
 let clear=true
 k.world.motion?.v?.nearCars?.(p.x,p.z,54,(x,z,fx,fz,l,w,v,y,kind)=>{
   if(abs(y-p.y)>1.7||kind==='parked'||abs(v)<1.2)return
   const dx=p.x-x,dz=p.z-z,speed=abs(v)
   const c=abs(fx*p.fx+fz*p.fz),u=abs(fx*p.fz-fz*p.fx)
   if(abs(dz*fx-dx*fz)>w+u*p.halfLength+c*p.halfWidth)return
   const ahead=(dx*fx+dz*fz)*(v<0?-1:1),reach=l+c*p.halfLength+u*p.halfWidth
   // A visitor should wait if the driver is already inside the braking
   // distance. The car-following solver handles arrivals further away.
   if(ahead> -reach&&ahead-reach<.3*speed+speed*speed/10.8+.45){
     clear=false
     return false
   }
 })
 return clear
}
// Continue onto a piece of the actual sidewalk, away from the stop.
// Evaluate a few short rays with the same grade and padded obstacles
// used for boarding. If the sidewalk is boxed in, stay at the landing.
function sidewalkExit(k,goal,a,road){
 const start={x:a.x,y:a.y,z:a.z,fx:goal.fx,fz:goal.fz}
 const boxes=obstaclesAt(k,at(start,-17),at(start,17),5.8)
 const side=a.seed&1?1:-1
 let best=1.82,end=null
 for(const turn of [0,.133,-.092,.279]){
   for(const sign of [side,-side]){
     let p=start
     for(let i=1;i<=42;i++){
       const d=.39*i,q=at(start,sign*d,turn*d)
       const level=curbLevel(k,q.x,q.z)
       if(level==null||level===-.145||level===-.135||level<-.21||
          !pedestrianSpace(k,q.x,q.z)||k.docks?.blocked(q.x,q.z,.31)||
          boxes.some(o=>intersects(p,q,o)))break
       q.y=road(q.x,q.z)
       if(!Number.isFinite(q.y)||abs(q.y-p.y)>.116)break
       p=q
       if(d>best){best=d;end=q}
     }
     if(best>16)break
   }
   if(best>16)break
 }
 return end?[start,end]:null
}
// Keep the existing fast ray for choosing which way to walk. During the
// farewell, sample it at shoe spacing, then continue down that sidewalk
// until the next crossing. Try a short diagonal around a bin or pole.
// The walk owns its treads, even when the cab leaves the tile first.
function* nextCrossing(k,path,road,seed){
 const [origin,end]=path,d=dist(origin,end)
 if(d<.32)return
 const axis={x:origin.x,z:origin.z,fx:(end.x-origin.x)/d,fz:(end.z-origin.z)/d}
 const step=.337,limit=137+(seed&15),finish=at(axis,step*limit)
 const boxes=[]
 function include(a,b){
   boxes.push(...obstaclesAt(k,a,b,4.5))
   const cx=(a.x+b.x)*.5,cz=(a.z+b.z)*.5
   k.world.motion?.v?.nearCars?.(cx,cz,dist(a,b)*.5+7,(x,z,fx,fz,l,w,speed,y,kind)=>{
     if(kind==='parked'&&abs(y-a.y)<1.7)boxes.push({x,z,fx,fz,l:l+.28,w:w+.29})
   })
 }
 include(origin,finish)
 const car=k.playerCar||k.parkedCar
 if(car)boxes.push({x:car.x,z:car.z,fx:car.fx,fz:car.fz,l:2.68,w:1.208})
 const points=[origin]
 function ground(p,q){
   const h=curbLevel(k,q.x,q.z)
   if(h==null||h===-.145||h===-.135||h<-.21)return -1
   if(!pedestrianSpace(k,q.x,q.z)||k.docks?.blocked(q.x,q.z,.31))return 0
   for(const o of boxes)if(intersects(p,q,o))return 0
   q.y=road(q.x,q.z)
   return Number.isFinite(q.y)&&abs(q.y-p.y)<.107?1:-1
 }
 let offset=0,detours=0,left=184
 street:for(let i=1;i<=limit&&left>0;i++,left--){
   const q=at(axis,step*i,offset)
   yield
   const ok=ground(points.at(-1),q)
   if(ok>0){points.push(q);continue}
   if(ok<0){
     // Stop back from the curb. No timed street crossing without the
     // crossing controller, even when the opposite sidewalk is visible.
     if(i>10)points.length-=3
     // A short block can finish almost at the landing. Continue around
     // a verified corner rather than cutting through the intersection.
     if(i>14&&i<69&&curbLevel(k,q.x,q.z)===-.145){
       const pivot=points.at(-4),fx=-origin.fz,fz=origin.fx
       const r=step*3,around={...at(axis,step*(i-4),offset),fx,fz}
       include(pivot,at(around,20))
       const span=[]
       let p=pivot
       for(let j=1;j<=58&&left>1;j++,left--){
         const t=.1*Math.PI*min(j,5),u=r*sin(t),v=r*(1-cos(t))+max(0,j-5)*step
         const test={x:pivot.x+axis.fx*u+fx*v,z:pivot.z+axis.fz*u+fz*v}
         yield
         if(ground(p,test)<1)break
         // Stay alongside the real cross street, not on a plaza or yard.
         if(j>8&&j%4===0&&curbLevel(k,test.x+axis.fx*2,test.z+axis.fz*2)!==-.145)break
         span.push(test);p=test
       }
       if(span.length>=19){points.length-=3;points.push(...span)}
     }
     break
   }
   if(detours>=2||i<=5)break
   const inside=(origin.fx*axis.fx+origin.fz*axis.fz)>0?1:-1
   let found=false
   for(const lateral of [1.07*inside,-1.07*inside,1.77*inside,2.62*inside]){
     const next=offset+lateral,n=max(6,ceil(abs(lateral)/.257))
     if(abs(next)>2.83||i<n)continue
     const span=[]
     let p=points[i-n]
     for(let j=1-n;j<=6;j++){
       if(--left<=0)break street
       const test=at(axis,step*(i+j),offset+lateral*min(1,(j+n)/n))
       yield
       if(ground(p,test)<1)break
       span.push(test);p=test
     }
     if(span.length===6+n){
       points.length=i-n+1
       points.push(...span)
       i+=6;offset=next;detours++;found=true
       break
     }
   }
   if(!found)break
 }
 if(points.length<6){
   // A parked car may now block even the originally clear landing.
   path.length=0
   return
 }
 path.length=0
 for(const p of points)path.push(p)
 path.surveyed=true
}
function movePassenger(a,q,mode){
 if(a.taxi)a.taxi.walk=null
 a.x=q.x;a.z=q.z;a.y=q.y;a.fx=q.fx;a.fz=q.fz
 a.mode=mode;a.fade=1;a.doorReach=a.sill=null;a.rearSeat=false;a.seatBlend=0
}
function sit(a,seat,t=1){
 if(a.taxi)a.taxi.walk=null
 const p=seat.rear?smooth((t-.035)/.67):smooth(t)
 a.mode='seated';a.seatHeight=seat.seatHeight;a.seatBlend=p;a.fade=1
 a.rearSeat=!!seat.rear;a.doorReach=null
 if(a.rearSeat&&t>0&&t<1){
   const sill=a.sill??={}
   sill.u=t;sill.fx=seat.fx;sill.fz=seat.fz
   sill.narrow=clamp((1-(seat.doorMax??1))*5)
   sill.x=seat.x;sill.y=seat.y;sill.z=seat.z
   sill.boardX=seat.boardX;sill.boardY=seat.boardY;sill.boardZ=seat.boardZ
 }else a.sill=null
 // Turn before crossing the sill, sink into the pan, then bring in the feet.
 const slide=smooth((t-.16)/.84)
 // The rear arch wraps around behind the opening. Step forward from
 // the handle before moving sideways to clear it with the trailing hip.
 // A parked car or post can limit the hinge to 58 degrees. Stay
 // behind the trailing edge for one more step in that smaller opening.
 const wait=.191*(a.sill?.narrow||0)*smooth((t-.104)/.195)*(1-smooth((t-.464)/.297))
 const shift=seat.rear?(seat.seatAlong-seat.boardAlong)*(smooth((t-.035)/.64)-slide)-wait:0
 a.x=mix(seat.boardX,seat.x,slide)+seat.fx*shift
 a.z=mix(seat.boardZ,seat.z,slide)+seat.fz*shift
 a.y=mix(seat.boardY,seat.y,smooth((t-.28)/.66))
 const yaw=atan2(seat.fx,-seat.fz)-(1-smooth(t*1.8))*(seat.rear?.894:1.35)
 a.fx=sin(yaw);a.fz=-cos(yaw)
}
function transfer(actor,path,inbound){
 const pace=actor.taxi?.rush?1.746:1.512
 const walkTime=max(.931,min(5.428,path.length/pace+.745),path.length/2.69+.412)
 const doorTime=.756,seatTime=1.141
 const motion=walkTime+seatTime+doorTime*2
 // On the way out, acknowledge the driver before reaching for the
 // release. Keep the fare brake and traffic guard through the final step.
 return {...path,actor,inbound,walkTime,doorTime,seatTime,motion,elapsed:0,
   startYaw:atan2(actor.fx,actor.fz),duration:motion+(inbound?.097:.285)}
}
const latchArc=Math.asin(.042/.074)
function rearReach(tr,motor,handle,amount,axis){
 if(amount<=0||!handle||!motor.root)return
 const p=tr.point??=motor.root.position.clone()
 p.set(handle[0],handle[1],handle[2]).applyQuaternion(motor.root.quaternion).add(motor.root.position)
 const grip=tr.grip??={side:-1}
 grip.x=p.x;grip.y=p.y;grip.z=p.z;grip.amount=amount
 // Align the knuckles with the pulling handle, including chassis pitch.
 // The seated armrest and interior release use the regular wrist pose.
 if(axis!==undefined){
   p.set(sin(axis),0,cos(axis)).applyQuaternion(motor.root.quaternion)
   grip.angle=atan2(p.x,p.z)
 }else grip.angle=undefined
 tr.actor.doorReach=grip
}
function transferPose(tr,motor,road){
 const {actor:a,doorTime,seatTime,walkTime,inbound}=tr
 if(a.taxi)a.taxi.pullX=a.taxi.pullZ=0
 const t=min(tr.motion,inbound?tr.elapsed:tr.duration-tr.elapsed)
 const opening=smooth(((t-walkTime)/doorTime-.16)/.84)
 const closing=smooth(((tr.motion-t)/doorTime-.16)/.84)
 const seat=motor.passenger(min(opening,closing))
 // Begin the step over the sill as the door swings clear. A full stop
 // here would leave the customer waiting at attention outside the cab.
 const step=seat.rear?.141:0
 const u=clamp((t-walkTime-doorTime+step)/(seatTime+step))
 if(t<walkTime)riderMotion.approach(tr,seat,t,road)
 else sit(a,seat,u)
 if(!seat.rear)return
 const arm=window.CityTourerDoor?.rear,s=motor.state
 if(!u){
   // Square up to the handle while taking the final half-step. Pull it
   // a short way, then step back to let the edge swing past the elbow.
   const turn=smooth((t-walkTime+.30)/.32),lean=turn*(1-smooth((opening-.18)/.45))
   if(t>=walkTime){a.mode='idle';a.rearSeat=false}
   const px=lean*.092*seat.fx,pz=lean*.092*seat.fz
   a.x+=px;a.z+=pz
   if(a.taxi){a.taxi.pullX=px;a.taxi.pullZ=pz}
   // Release over a third of a second. Timing this from hinge angle
   // folded a full shoulder movement into only five frames at mid-swing.
   const grab=smooth((t-walkTime+.268)/.33)*(1-smooth((t-walkTime-.27)/.34))
   if(grab&&arm)rearReach(tr,motor,arm.handle(1,s.door,s.latch),grab,
     arm.angle(1,s.door)+latchArc*clamp(s.latch||0))
 }else if(u>.075){
   // The seated pull uses the inner grip. To get out, unlatch first
   // and slide the hand down to the armrest as the door moves away.
   const reach=smooth((u-.075)/.362)*smooth((tr.motion-t)/.19)
   if(!reach||!arm)return
   const pull=arm.inside(1,s.door)
   if(!inbound&&closing<.69){
     const lever=arm.lever(1,s.door,s.latch),pulling=smooth((closing-.07)/.62)
     for(let i=0;i<3;i++)pull[i]=mix(lever[i],pull[i],pulling)
   }
   rearReach(tr,motor,pull,reach)
 }
}
function driveCode(p){
 return ['drive',round(1000*p.x),round(1000*p.z),round(10000*p.yaw),0].join('/')
}
function turnPoint(g){
 if(!g?.legs?.length||g.arrived||g.nextTurn===3||g.nextTurn===2||g.distance>95)return null
 let i=g.index
 const ahead=g.progress+g.distance
 while(i+1<g.legs.length&&g.along[i]+g.legs[i][5]<ahead-.5)i++
 return {x:g.legs[i][2],z:g.legs[i][3]}
}

// One indexed mesh reuses the checkout bicycle's material. These local
// dimensions are centimetres above the steel rack, between its two elastics.
// No geometry or materials are created in ordinary bicycle play.
// Half-width and height in metres at the two actual palm contacts.
// A flower sleeve is far narrower than the shoe box. Use the broad part
// of the paper or the exposed binding, clear of the elastic on the rack.
const parcelContacts={
 'Bakery order':[.082,.124], 'Golf gloves':[.100,.122], 'Skate wheels':[.099,.114],
 'Lunch order':[.082,.124], 'Picnic basket':[.1005,.1123], 'Team shirts':[.10141,.1145],
 'Photo prints':[.102,.124], 'Book order':[.0885,.124], 'Match tickets':[.100,.124],
 'Coffee for two':[.0873,.113], 'Fabric samples':[.0915,.1188,.00205], 'Market flowers':[.05668,.1155]
}
function parcelGeometry(T,item){
 const pos=[],nor=[],col=[],idx=[],color=new T.Color()
 const m=new T.Matrix4(),n=new T.Matrix3(),v=new T.Vector3(),size=new T.Vector3()
 const rot=new T.Quaternion(),euler=new T.Euler(),axis=new T.Vector3(0,1,0),dir=new T.Vector3()
 const cube=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,12,7)
 const post=new T.CylinderGeometry(1,1,1,10),cup=new T.CylinderGeometry(1,.8,1,12)
 const loop=new T.TorusGeometry(1,.18,6,16)
 const cream=0xfff4da,red=0xc73f2c,ink=0x162433,green=0x1c5246,gold=0xe5ad5b
 function add(g,c,x,y,z,w,h,d,ax=0,ay=0,az=0){
   if(ax!==null)rot.setFromEuler(euler.set(ax,ay,az))
   m.compose(v.set(x,y,z),rot,size.set(w,h,d))
   n.getNormalMatrix(m);color.setHex(c)
   const first=pos.length/3,a=g.attributes
   for(let i=0;i<a.position.count;i++){
     v.fromBufferAttribute(a.position,i).applyMatrix4(m)
     pos.push(v.x*.01,v.y*.01,v.z*.01)
     const shade=.83+.17*clamp(v.y/14)
     col.push(color.r*shade,color.g*shade,color.b*shade)
     v.fromBufferAttribute(a.normal,i).applyMatrix3(n).normalize()
     nor.push(v.x,v.y,v.z)
   }
   for(const i of g.index.array)idx.push(first+i)
 }
 const box=(...args)=>add(cube,...args)
 const oval=(...args)=>add(ball,...args)
 const disc=(c,x,y,z,r,h)=>add(post,c,x,y,z,r,h,r)
 function rod(c,x,y,z,X,Y,Z,r){
   dir.set(X-x,Y-y,Z-z)
   const h=dir.length()
   rot.setFromUnitVectors(axis,dir.normalize())
   add(post,c,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,h,r,null)
 }
 function handle(c,x,y,z,w,h,r){
   let a=x+w,b=y
   for(let j=1;j<=12;j++){
     const X=x+w*cos(Math.PI*j/12),Y=y+h*sin(Math.PI*j/12)
     rod(c,a,b,z,X,Y,z,r);a=X;b=Y
   }
 }
 function paper(c,lip,height=20){
   box(0x66381e,0,height-3.1,0,17.2,.16,14.7)
   for(const sign of [-1,1]){
     box(c,0,height*.5,sign*7.4,18,height,.32)
     box(lip,0,height-.58,sign*7.43,18.2,1.14,.52)
     for(const side of [-1,1]){
       box(lip,sign*8.52,height*.5,side*3.75,.25,height,7.61,0,sign*side*.118)
       rod(lip,sign*8.53,1.1,side*7.63,sign*7.36,height-.17,side*7.62,.145)
     }
   }
 }
 function loaf(x,z,y,tilt){
   // Two scored demi-baguettes. Keep the cuts on the rider-facing side.
   oval(0xd18b39,x,y,z,3.25,11.7,3.31,0,0,tilt)
   for(const t of [-4.1,-.62,2.86,6.34]){
     const X=x-t*sin(tilt),Y=y+t*cos(tilt),Z=z-3.31*Math.sqrt(1-(t/11.7)**2)
     oval(0x9b561e,X,Y,Z,2.16,.82,.22,0,0,-.44+tilt)
     oval(0xffdc88,X+.19,Y+.18,Z-.08,1.88,.62,.23,0,0,-.44+tilt)
   }
 }
 if(item==='Coffee for two'){
   // Molded fibre carrier, printed sleeves and sip-through lids.
   box(0xae7846,0,.58,0,19.64,1.16,10.9)
   for(const s of [-1,1]){
     box(0xd5ab76,0,1.51,s*5.22,20,2.1,.62)
     box(0xc39865,s*9.74,1.51,0,.54,2.1,10.32)
     const x=s*4.93,z=s*.57
     add(cup,0xd5aa78,x,2.46,z,4.62,2.92,4.62)
     add(cup,cream,x,8.36,z,4.17,12.25,4.17)
     add(cup,0x996036,x,8.28,z,4.01,5.52,4.01)
     add(cup,0xcb9057,x,8.39,z,4.075,5.04,4.075)
     for(const a of [-1,1]){
       oval(green,x,8.81,z+a*3.77,1.81,1.84,.23,.11*a)
       oval(cream,x,8.81,z+a*3.94,.65,1.13,.16,.11*a,0,-.43)
     }
     disc(0x493528,x,14.33,z,4.48,.74)
     disc(0x251b17,x,14.93,z,4.17,.77)
     disc(0x533e30,x,15.32,z,3.72,.12)
     disc(0x372419,x,15.39,z,2.77,.13)
     oval(0x110e0e,x,15.5,z+3.17,.91,.105,.32)
     disc(0x180e09,x,15.46,z-2,.16,.08)
   }
   box(0xf6e0c4,0,1.71,-5.58,6.71,1.36,.11)
   for(let i=0;i<6;i++)box(ink,.39+i*.34,1.67,-5.68,i%3?.24:.13,.84,.09)
 }else if(item==='Fabric samples'){
   // Folded cloth bolts, bound with a stitched leather carrying strap.
   const bolts=[0x192636,0x51697d,0x748777,0xeee1c9,0xce9459,0xb1412f,0x674152]
   for(let i=0;i<bolts.length;i++){
     const c=bolts[i],y=i*2.16+1.08,x=sin(i*4.5)*.42,a=cos(i)*.028
     box(c,x,y,0,16.5,2.16,16.3,0,a)
     for(const s of [-1,1]){
       rod(c,x+8.16*s,y,-8.19,x+8.16*s,y,8.19,1.041)
       box(c,x,y+.52,s*8.16,16.2,.82,.42,0,a)
       box(0x352938,x,y-.09,s*8.28,15.7,.12,.11,0,a)
     }
   }
   for(const s of [-1,1]){
     box(0x603419,s*5,15.23,0,1.58,.35,17.16)
     for(const d of [-1,1]){
       box(0x603419,s*5,7.64,d*8.57,1.58,15.34,.51)
       oval(gold,s*5,13.26,d*8.83,.38,.38,.19)
       box(0xf2c887,s*5+.53,7.52,d*8.86,.09,14.88,.06)
     }
   }
   handle(0x4a2415,0,15.36,0,5,4.7,.57)
   box(cream,0,13.73,-8.65,6.23,3.97,.14,0,0,-.116)
   for(let j=0;j<3;j++)box(ink,-.44,14.38-j*.7,-8.80,4.26-j,.21,.11,0,0,-.116)
 }else if(item==='Market flowers'){
   // A kraft cone and folded wrapping around an asymmetric bunch.
   add(cup,0xc3894e,0,9,0,6.1,18,6.1)
   add(cup,0xeed7a7,0,17.1,0,7.36,7.92,7.36)
   for(let j=0;j<9;j++){
     const angle=j*2.4,x=cos(angle),z=sin(angle)
     box(j%2?0xcc955a:0xe5b779,6.23*x,16.55+j%3,6.23*z,5.04,9.05,.22,.25,Math.PI*.5-angle,j%2?-.24:.14)
     const u=x*(j%3?6.43:3.34),v=z*(j%3?6.43:3.34),y=26.64+sin(j*2.54)*3.42
     rod(0x557832,x*2,14,z*2,u,y,v,.28)
     oval(j%2?green:0x657f33,x*6.42,23.52,z*6.42,1.37,4.16,.56,0,-angle,-.58)
     const c=[0xf5c452,0xe76c46,cream,0xda3951][j%4]
     for(let a=0;a<6;a++){
       const t=a*Math.PI/3
       box(c,u+cos(t)*1.27,y,v+sin(t)*1.27,1.87,1.39,2.02,-.65,Math.PI*.5-t)
     }
     disc(j%4?gold:0x482d25,u,y+.44,v,1.11,1.4)
   }
   disc(green,0,11.55,0,5.96,1.78)
   for(const x of [-1,1])box(green,1.22*x,9.1,-5.68,1.42,6.4,.21,0,0,.38*x)
 }else if(item==='Bakery order'){
   paper(0xca8949,0xe5ac6f,19.4)
   loaf(3.48,1.5,24.25,-.157)
   loaf(-3.12,-1.5,22.13,.12)
   box(0x236278,0,15.1,-7.61,17.9,4.53,.19)
   add(loop,cream,0,15.1,-7.77,1.53,1.53,.9)
   for(const d of [-1,1])box(cream,d*5.1,15.13,-7.75,4.32,.31,.1)
 }else if(item==='Golf gloves'){
   box(green,0,6.6,0,20,13.2,19)
   box(0x377461,0,13.53,0,20.6,1.02,19.6)
   for(const side of [-1,1]){
     const X=side*3.81,Y=15.13+side*.45
     oval(cream,X,Y,-.88,3.93,1.19,5.32)
     box(0xf4eedc,X,Y,-5.26,7.29,2.71,3.6)
     box(0x276759,X,Y+1.39,-5.56,6.9,.31,1.36)
     oval(0xe4d6c1,X+side*3.46,Y,1.2,1.04,1.04,3.54,0,side*.38)
     for(let i=0;i<4;i++)oval(cream,X+(i-1.5)*1.64,Y,4.41,.793,.93,[2.84,3.45,3.28,2.26][i])
   }
   oval(0xf5f1e2,7,16.18,6.41,2.1,2.1,2.1)
 }else if(item==='Skate wheels'){
   box(0xce4227,0,6.06,0,19.8,12.12,20.6)
   box(ink,0,12.7,0,20.8,1.23,21.54)
   for(const a of [-1,1])for(const b of [-1,1]){
     const x=4.69*a,z=4.58*b
     disc(a===b?0xe78a31:0xf3eee3,x,15.18,z,4.03,3.68)
     disc(0xa0adb5,x,17.06,z,2.12,.19)
     disc(0x26282b,x,17.21,z,1.42,.16)
     disc(0x666c70,x,17.32,z,.63,.16)
   }
   box(0xeeeee4,0,9.1,-10.41,15,1.22,.31)
   box(0x343d48,0,17.17,0,1.17,.21,19.6)
 }else if(item==='Lunch order'){
   paper(0xb94032,0xd86c4a,19.2)
   for(const z of [-5.82,5.82])handle(0xffd8a1,0,18.8,z,5.69,7.26,.285)
   add(cup,0x49927f,4.01,21.2,.07,3.76,8.57,3.76)
   disc(cream,4.01,25.68,.07,4.13,.93)
   disc(0xe7e1cb,4.01,26.36,.07,3.63,.54)
   box(cream,-4.04,18.89,0,7.18,4.41,12.39)
   for(let i=0;i<3;i++)box(0xffb25b,-4.04,21.18,3.1*i-3.1,6.86,.19,.69)
   for(let i=0;i<3;i++)box(cream,0,12.4+1.42*i,-7.64,10.6-2*i,.64,.18)
 }else if(item==='Picnic basket'){
   box(0x94522a,0,6.6,0,19.7,13.2,19.6)
   for(let j=0;j<7;j++){
     box(j%2?0xbe7d42:0xd08c46,0,j*1.97+1.38,0,20.1,1.59,19.89)
     for(const s of [-1,1])box(0xa36535,s*9.42,7,s*9.78,1.14,14.26,1.14)
   }
   box(0xdd9a53,0,14,0,20.86,1.7,20.73)
   for(let j=0;j<8;j++)for(let i=0;i<7;i++)
     box((j+i)%2?cream:red,2.69*(i-3),14.98,2.34*(j-3.5),2.72,.58,2.36)
   for(const z of [-6,6])handle(0x99532c,0,14.4,z,8.52,10.9,.51)
   oval(0x9aad4e,-3.8,18.76,0,3.77,3.78,3.71)
   oval(0xb32a22,3.8,18.92,.9,3.87,3.9,3.9)
   for(const s of [-1,1])rod(0x604328,s*3.8,22,0,s*3.46,23.45,.3,.23)
 }else if(item==='Team shirts'){
   for(let j=0;j<4;j++){
     const c=[ink,0xf3efde,0x294c75,0x5f9fd0][j],y=2.35+4.55*j
     box(c,0,y,0,17.4,4.53,19.2)
     for(const side of [-1,1]){
       box(c,side*8.5,y,0,1.5,3.91,18.2)
       oval(c,side*9.01,y,0,1.16,1.94,9.42)
     }
     box(j%2?cream:gold,0,y,-9.64,11,1,.16)
   }
   oval(ink,0,18.29,6.24,3.13,.35,2.16)
   add(loop,cream,0,18.46,6.24,3.07,2.16,1.67,Math.PI/2)
   for(const s of [-1,1]){
     box(cream,s*6.11,18.33,0,1.16,.14,19.22)
     box(gold,s*7.01,18.34,0,.45,.14,19.22)
     for(const d of [-1,1])box(cream,s*2.02+d*1.19,18.33,-2.58,.72,.14,6.2)
     for(const d of [-1,0,1])box(cream,s*2.02,18.34,-2.58+d*2.77,3.02,.16,.72)
   }
 }else if(item==='Photo prints'){
   const blue=0x2250a8
   box(ink,0,12.18,0,20.4,24.36,7)
   for(let j=0;j<5;j++)box(j%2?0xd4d3c6:cream,0,20.19,-2.24+j*1.08,18.66,10.9+j*.34,.91)
   box(blue,0,12.31,-3.76,20.62,24.62,1.01)
   box(0x133878,0,13.11,3.71,20.62,26.22,1.01)
   handle(ink,0,24.22,3.11,4.84,4.55,.44)
   for(const s of [-1,1]){
     box(ink,s*7.52,13.56,0,.91,27.12,9.1)
     box(0xabb5b8,s*7.52,21.56,-4.69,1.07,1.18,.22)
   }
   box(cream,0,18.9,-4.31,9.6,7.52,.15)
   box(0x6c9294,0,19.66,-4.43,8.52,4.87,.15)
   oval(0xffcf79,-2.37,20.39,-4.6,1.07,1.07,.14)
   box(0x174034,1.19,18.53,-4.64,2.65,2.54,.16,0,0,.77)
 }else if(item==='Book order'){
   for(let j=0;j<4;j++){
     const y=j*4.15+2.13,c=[0x1b4352,red,0xb67c48,green][j]
     box(cream,0,y,0,16.56,3.47,19.96)
     for(const a of [-1,1])box(c,0,y+a*1.8,0,17.7,.51,21.32)
     box(c,0,y,-10.37,17.64,3.83,.94)
     for(const s of [-1,1])box(gold,s*7.23,y,-10.91,.53,3.89,.29)
     box(gold,0,y,-10.91,8.27-j,.62,.27)
   }
   for(const s of [-1,1])box(gold,s*6.8,16.79,0,.29,.22,18.73)
   for(let j=0;j<3;j++)box(gold,0,16.79,6.12-j*1.19,9.86-j*1.94,.24,.48)
   for(const z of [-4,4])rod(0xdcb77d,-9.38,17.27,z,9.38,17.27,z,.2)
   rod(0xdcb77d,0,17.47,-11,0,17.47,11,.19)
   for(const z of [-11,11])rod(0xdcb77d,0,0,z,0,17.47,z,.19)
 }else{
   // Padded ticket wallet. Two perforated stubs above the snap.
   box(0x343f53,0,10,0,20,20,8.09)
   for(const s of [-1,1]){
     const x=4.34*s,c=s===1?0xe67045:0xebb942,y=22.02+s*.85
     box(cream,x,y,-.44,8.21,12.62,.38)
     box(c,x,y+3,-.78,8.2,6.42,.35)
     for(let i=0;i<8;i++)box(ink,x+(i-3.5)*.81,y-.08,-.92,.37,.21,.19)
     for(let i=0;i<9;i++)box(ink,x+(i-4)*.72,y-1.89,-.92,i%3?.23:.46,1.76,.14)
     oval(cream,x,y+3,-1.12,2.19,2.19,.21)
     oval(ink,x,y+3,-1.27,.78,.78,.17)
   }
   box(0x596678,0,16.22,-4.12,19.82,5.6,.78)
   oval(gold,0,15.78,-4.6,1.06,1.06,.32)
 }
 for(const g of [cube,ball,post,cup,loop])g.dispose()
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geometry.setAttribute('paint',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3),1))
 geometry.setAttribute('rackPart',new T.Uint8BufferAttribute(new Uint8Array(pos.length/3).fill(8),1))
 const [half,center,offset=0]=parcelContacts[item]||[.100,.124]
 geometry.userData.contact={half,center,offset}
 geometry.setIndex(idx)
 return geometry
}

// One compact turn panel replaces both the street title and the ordinary
// directions panel. Only the nearby turn or stop gets a projected marker.
const shapes={
 window:'M4 28V12a5 5 0 015-5h18a5 5 0 015 5v16H4Zm4 0V17h6v11m0-7h5v7m0-15h7v15m-4-15V9',
 straight:'M18 31V5 M8 15l10-10 10 10',
 right:'M8 30V19q0-8 8-8h14 M23 4l7 7-7 7',
 left:'M28 30V19q0-8-8-8H6 M13 4l-7 7 7 7',
 back:'M28 30V13a10 10 0 00-20 0v14 M2 21l6 6 6-6',
 reverse:'M18 5v26 M8 21l10 10 10-10',
 passenger:'M20 10a4 4 0 11-8 0 4 4 0 018 0Z M6 30v-6q0-6 6-6h7q4 0 7-6l4-8 M23 30v-8',
 flag:'M8 32V5h20l-4 7 4 7H8',
 parcel:'M5 11l13-6 13 6v14l-13 6-13-6Z M5 11l13 6 13-6 M18 17v14 M12 8l13 6v5',
 timer:'M30 21a12 12 0 11-24 0 12 12 0 0124 0Z M18 9V4 M14 4h8 M18 21l5-5 M27 12l3-3',
 check:'M5 19l9 9L31 8',
 stop:'M29 18a11 11 0 11-22 0 11 11 0 0122 0Z M13 18h10',
 wait:'M4 18h1M17.5 18h1M31 18h1'
}
function navLine(q,g,s){
 const d=q.distance,goal=q.goal
 let title=goal.label,sub=feet(g?.remaining||d)
 let shape=q.mode==='trial'?'flag':q.mode==='courier'?'parcel':q.phase==='pickup'?'passenger':'flag'
 if(q.phase==='pickup')title='Pick up '+q.job.who
 if(q.mode==='taxi')sub+='  ·  '+(q.phase==='pickup'?'Stop by the pin':q.via?'Pass at 25 mph or less':'Drop off '+q.job.who)
 if(q.mode==='courier')sub+='  ·  '+q.parcel
 if(q.mode==='trial')sub+='  ·  Pass the flag'
 if(q.near){
   shape='stop'
   sub=q.yielding?'Waiting for traffic':q.blocked?(q.mode==='courier'?'Move to a clear spot':'Leave room at the right door'):
     q.mode==='courier'?abs(q.bike.speed)<.8?'Release S and wait here':'S  ·  Brake to deliver':'Space  ·  Brake to stop'
   if(q.mode==='courier'&&q.actor)title='Deliver to '+q.recipient
 }else if(q.mode==='taxi'&&d<79&&!q.via&&along(s,goal)>-1.6&&abs(across(s,goal))>4.1&&
           s.fx*goal.fx+s.fz*goal.fz>.87&&(!g||g.nextTurn===3||g.arrived)){
   const right=across(s,goal)>0
   sub=feet(d)+'  ·  Move '+(right?'right':'left')+' to stop'
 }else if(d<26&&along(s,goal)<-1.6&&q.mode!=='trial'){
   shape='reverse';sub=feet(d)+' behind  ·  S to back up'
 }else if(g&&!g.arrived&&g.nextTurn!==3&&g.nextStreet){
   shape=g.nextTurn===-1?'left':g.nextTurn===1?'right':g.nextTurn===2?'back':'straight'
   title=g.nextStreet
   sub=(g.nextTurn===2||g.distance<=9?'Now':feet(g.distance))+'  ·  '+goal.label
 }else if(q.mode==='courier'&&d<23){
   sub='Slow down  ·  Stop in '+feet(d)
 }else if(q.mode==='courier'&&d>10){
   const i=min(g.index+2,g.legs.length-1),leg=g.legs[i]
   const ahead={x:leg[2],z:leg[3]},turn=atan2(across(s,ahead),along(s,ahead))
   if(abs(turn)>2.6){shape='back';sub='Turn around  ·  '+feet(d)}
   else if(abs(turn)>.68&&d>22){shape=turn>0?'right':'left';sub='Return to the path  ·  '+feet(d)}
 }else if(d>96&&(!g||g.nextTurn===3))shape='straight'
 return {title,sub,shape}
}
function describe(q,g,stats,saved){
 if(q.pilot)return window.CityTours.describe(q.pilot)
 const t=q.trip,cab=q.mode==='taxi',bike=q.mode==='courier'
 const name=cab?'Taxi':bike?'Courier':'Time trial',n=min(3,q.count+1)
 const v={top:name+'  ·  '+n+' / 3',value:'',title:'',sub:'',shape:'wait',note:'',j:'',k:'',fill:null}
 if(q.phase==='search'||q.missing){
   const trouble=q.missing||q.loadingIssue
   v.title=q.missing?'No street nearby':q.failedAt?'No connecting route':trouble?'No clear pickup':'Finding a rider'
   v.sub=q.missing?'Move closer to a street':trouble?'Drive to the next block':'Checking nearby curbs'
   if(trouble){v.j='Fifth Avenue';v.k='Clock out'}
   return v
 }
 if(q.phase==='spawn'){
   v.title=bike?q.bike?'Loading the path':'Collecting your bike':'Finding a clear lane'
   v.sub=q.loadingIssue?'Try another route':q.local?hereName:cab?shifts[q.course][0]:bike?rounds[q.course].name:trials[q.course].name
   if(q.loadingIssue)v.k='Next route'
   return v
 }
 if(q.phase==='complete'||q.phase==='receipt'){
   v.shape='check';v.fill=1
   const done=q.phase==='complete'
   if(cab){
     const p=q.prize,rank=driverRank(stats)
     v.top=done?'Shift complete':'Fare '+q.count+' of 3'
     v.value=done?(q.ratings/3).toFixed(1)+' ★  ·  3 rides':'★'.repeat(p.rating)+'☆'.repeat(5-p.rating)
     v.title=money(done?q.total:p.total)+(done?' earned':' collected')
     v.sub=(done?'Last ride  ·  ':'')+money(p.base)+' + '+money(p.tip)+' tip'
     if(t.favorTip&&!t.hits)v.sub=money(p.base)+' + '+money(p.tip)+' tip (incl. $2)'
     v.note=q.promoted?rank.name+' rank  ·  +'+money(rank.bonus)+' per clean fare':
       done?(q.best?'New best shift':'Best shift  ·  '+money(stats.bestShift))+'  ·  '+rank.name:
       (p.extra?'Bonuses '+money(p.extra):rank.name+'  '+rank.points+(rank.next?' / '+rank.next:''))+'  ·  Shift '+money(q.total)
     v.j=done?'New shift':'Next fare';v.k='Clock out'
   }else if(bike){
     v.top='Route complete';v.value='3 deliveries';v.title=money(q.total)+' earned'
     v.sub=rounds[q.course].name+'  ·  '+clock(t.time,true)
     v.note=q.best?'Personal best':'Best run  ·  '+money(stats.runs[q.course])
     v.j='Ride again';v.k='Next route'
   }else{
     const total=t.time+t.penalty,gold=trials[q.course].gold
     v.top='Finish';v.value=t.hits?'Unranked':total<=gold?'Gold':total<=gold*1.24?'Silver':'Bronze'
     v.title=clock(total,true)+(q.best?'  ·  Best':'')
     v.sub=trials[q.course].name+(t.penalty?'  ·  +'+t.penalty+' s':'  ·  3 gates')
     v.note=t.hits?'Street contact · No record':q.previous?'Best '+clock(q.previous/1000,true)+'  ·  '+paceText(q.splits.at(-1)-q.previous):'Gold  ·  '+clock(gold)
     v.j='Race again';v.k='Next course'
   }
   if(!saved)v.note='Results saved for this session'
   return v
 }
 if(q.exchange){
   v.shape='parcel';v.title='Wait for '+q.recipient
   v.sub=q.parcel+'  ·  '+q.goal.label
   if(q.bike.speed<-.14)v.sub='Release S to stay here'
   else if(!q.exchange.elapsed&&q.exchange.wait>.3)v.sub=q.exchange.wait>3?'Move to a clear spot':'Waiting for cyclists'
   v.value=q.exchange.onTime?'On time':money(q.total)
   v.fill=q.exchange.elapsed/q.exchange.duration
   return v
 }
 if(q.tr){
   v.shape='passenger';v.title=q.job.who+(q.tr.inbound?' is getting in':' is getting out')
   v.value=money(q.job.base)
   v.sub=q.tr.inbound?'To '+q.job.goal.label:'At '+q.goal.label
   v.note='Hold Space to speed up'
   v.fill=q.tr.elapsed/q.tr.duration
   return v
 }
 const s=bike?{x:q.bike.x,z:q.bike.z,fx:sin(q.bike.yaw),fz:-cos(q.bike.yaw)}:q.driver.state
 Object.assign(v,navLine(q,g,s))
 if(cab){
   const job=q.job,style=job.rush?'Rush':'Smooth'
   v.value=style+'  ·  '+money(job.base)
   if(q.phase==='pickup'){
     v.note='To '+job.goal.label
     v.k=job.rush?'Smooth fare':'Rush fare'
     if(!q.local&&!q.count&&q.travel<=2)v.j='Change start'
   }else{
     const remaining=job.limit-t.time
     v.value=job.rush?(remaining>0?clock(remaining)+' left':'Late'):round(t.comfort)+'% comfort'
     v.note=t.noticeTime>0?t.notice:t.hits?'Street contact  ·  No tip':
       job.rush?'On time  ·  Tip up to '+money(job.tip):'Keep 85%  ·  Tip up to '+money(job.tip)
     if(q.via){
       v.k='Skip sightseeing'
       if(t.noticeTime<=0&&!t.hits)v.note='Pass at 25 mph or less  ·  +'+money(q.tour.tip)
     }else if(q.tour&&!t.tourTip&&q.travel<32&&!t.hits){
       v.j='Via '+q.tour.goal.label+'  ·  +'+money(q.tour.tip)
     }else riderCard(v,q)
     v.fill=job.rush?clamp(remaining/job.limit):t.comfort/100
   }
   if(q.near&&q.dwell>0)v.fill=q.dwell/.32
 }else if(bike){
   const spec=rounds[q.course]
   v.value=q.phase==='ready'?spec.name:q.legTime<q.limit?clock(q.limit-q.legTime)+' left':money(q.total)
   v.note=t.noticeTime>0?t.notice:q.phase==='ready'?(spec.broadway?'Hold W to follow  ·  S to stop':'W to ride  ·  Stop at each pin'):
     q.waitRed?'Paused at the light  ·  Tip protected':q.signal&&!q.near?'S to brake'+q.signal:
     q.legTime<q.limit?'Shift to sprint  ·  +$2.50 on time':'Deliver for the base pay'
   if(q.phase==='ready')v.k='Next route'
   else if(!q.near&&!q.waitRed&&abs(q.bike.speed)<.1&&q.legTime>6)v.j='Restart'
   v.fill=clamp(g.progress/g.total)
 }else{
   const spec=trials[q.course],best=stats.times[q.course]?.at(-1)
   if(q.phase==='ready'){
     v.top='Time trial';v.value='3 gates';v.title=spec.name;v.shape='timer'
     v.sub='W to start  ·  Pass each flag'
     v.note='Gold  '+clock(spec.gold)+(best?'  ·  Best  '+clock(best/1000,true):'  ·  Collisions add time')
     v.k='Next course'
   }else{
     v.value=clock(t.time+t.penalty,true)
     v.note=t.noticeTime>0?t.notice:t.hits?'Street contact  ·  Unranked':
       q.pace?.delta!=null?'Last split  ·  '+paceText(q.pace.delta):
       best?'Best at gate '+(q.count+1)+'  ·  '+clock(stats.times[q.course][q.count]*.001,true):
       'Gold  '+clock(spec.gold)+(t.penalty?'  ·  +'+t.penalty+' s penalty':'  ·  Clean run')
     v.fill=clamp((q.count+(g?.total?g.progress/g.total:0))/3)
     if(abs(s.speed)<.1&&t.time>4)v.j='Restart'
   }
 }
 return v
}
function interfacePanel(k,action,held){
 const panel=document.createElement('aside')
 panel.id='fare-panel'
 panel.className='panel'
 panel.setAttribute('aria-label','Current activity')
 const icon='<svg viewBox="0 0 36 36" aria-hidden="true"><path/></svg>'
 panel.innerHTML='<div class="fare-label"><small></small><b></b></div>'+
   '<div class="fare-order">'+icon+'<div><strong></strong><span></span></div></div>'+
   '<div class="fare-detail" role="status"></div>'+
   '<div class="fare-keys"><button type="button" aria-keyshortcuts="J"><kbd>J</kbd><span></span></button>'+
   '<button type="button" aria-keyshortcuts="K"><kbd>K</kbd><span></span></button></div><i></i>'
 const find=sel=>panel.querySelector(sel),line=find('.fare-detail'),top=find('small'),value=find('b')
 const title=find('strong'),sub=find('.fare-order span'),path=find('path'),bar=find('i'),keys=find('.fare-keys')
 const [j,l]=keys.children
 j.onclick=()=>{action('J');j.blur()}
 l.onclick=()=>{action('K');l.blur()}
 const pin=document.createElement('div')
 pin.id='fare-pin';pin.setAttribute('aria-hidden','true')
 pin.innerHTML=icon
 const pinShape=pin.querySelector('path'),p=new k.T.Vector3()
 const quote=document.createElement('div')
 quote.id='driver-caption'
 quote.setAttribute('role','status')
 quote.hidden=true
 document.body.append(panel,pin,quote)
 // The touch steering pad already owns Space. Reveal it as a brake, and
 // add a hold-to-sprint control only while a delivery is in progress.
 const pad=document.getElementById('pad'),sprint=document.createElement('button')
 const brake=pad?.querySelector('[data-key="Space"]'),oldLabel=brake?.getAttribute('aria-label')
 const touch=matchMedia('(pointer:coarse)')
 sprint.id='fare-sprint';sprint.type='button';sprint.textContent='Sprint'
 sprint.setAttribute('aria-label','Hold to sprint')
 let finger=null
 function endSprint(){
   if(finger!=null){held?.delete('ShiftLeft');finger=null}
 }
 sprint.onpointerdown=e=>{
   if(finger!=null)return
   e.preventDefault();sprint.setPointerCapture(e.pointerId)
   finger=e.pointerId;held?.add('ShiftLeft')
 }
 sprint.onlostpointercapture=e=>{if(e.pointerId===finger)endSprint()}
 pad?.append(sprint)
 const write=(el,v)=>{if(el.textContent!==v)el.textContent=v}
 const visible=(el,on)=>{if(el.hidden===on)el.hidden=!on}
 const draw=(el,shape)=>{const d=shapes[shape];if(el.getAttribute('d')!==d)el.setAttribute('d',d)}
 const shortcut=(el,v)=>{visible(el,!!v);write(el.lastElementChild,v)}
 let next=0,signature='',fraction=-1
 let sample=null,lastPin=''
 function placePin(x,y,scale){
   const t='translate3d('+x+'px,'+y+'px,0) scale('+scale.toFixed(3)+')'
   if(lastPin!==t)pin.style.transform=lastPin=t
 }
 function show(mode){
   sample?.(null)
   document.body.classList.add('fare-active')
   document.body.dataset.fare=mode
   if(mode!=='courier')brake?.setAttribute('aria-label','Brake')
   quote.hidden=panel.hidden=pin.hidden=true
   next=0;signature=''
 }
 function hide(){
   sample?.(null)
   endSprint()
   if(brake){
     if(oldLabel===null)brake.removeAttribute('aria-label')
     else brake.setAttribute('aria-label',oldLabel)
   }
   quote.hidden=panel.hidden=pin.hidden=true
   quote.textContent=''
   document.body.classList.remove('fare-active')
   delete document.body.dataset.fare
 }
 function marker(q,g){
   if(!q.goal||q.pilot||q.tr||q.exchange||q.phase==='spawn'||q.phase==='ready'&&q.mode==='trial')return false
   const turn=turnPoint(g)
   if(!turn&&q.distance>105)return false
   const recipient=q.mode==='courier'?q.actor:null
   const rider=q.phase==='pickup'?q.wait:recipient
   const place=turn||rider||q.goal
   const dx=place.x-k.camera.position.x,dz=place.z-k.camera.position.z
   const d=hypot(dx,dz)
   if(d<2.1||d>110)return false
   const y=rider&&!turn?rider.y:k.playerCar?.roadHeight?.(place.x,place.z)??k.world.height(place.x,place.z)
   const lift=turn?2.6:rider?2.04:q.mode==='courier'?1.34:1.55
   k.camera.updateMatrixWorld()
   p.set(place.x,y+lift+.018*d,place.z).project(k.camera)
   if(!(abs(p.x)<.96&&p.y>-.88&&p.y<.88&&p.z>0&&p.z<1))return false
   const x=round((1+p.x)*innerWidth*.5),h=round((1-p.y)*innerHeight*.5)
   if(x<323&&h<195||h<76&&x>innerWidth-450)return false
   draw(pinShape,turn?(g.nextTurn===1?'right':'left'):q.mode==='courier'?'parcel':rider?'passenger':'flag')
   placePin(x,h,1-.27*clamp(d/95))
   return true
 }
 function update(q,g,stats,saved){
   if(document.body.classList.contains('clear'))return
   if(!sample)visible(pin,marker(q,g))
   const id=q.phase+q.count+q.choice+q.job?.seed+q.near+q.blocked+q.via+q.yielding
   if(q.clock<next&&id===signature)return
   signature=id;next=q.clock+(q.tr||q.dwell ? .038 : .084)
   const v=describe(q,g,stats,saved)
   const spoken=q.spoken
   if(q.pilot){
     // A spoken line and a traffic countdown can overlap. Keep the
     // location card steady and put speech nearer the camera sightline.
     const text=spoken&&q.phase==='tour'&&!q.blocked?spoken.line:''
     write(quote,text)
     visible(quote,!!text)
     if(v.note&&q.pilot.dwell>.82){
       v.value=v.note.replace('Light turns green in ','Green in ')
         .replace('Yielding at the crossing','Yielding').replace('Waiting in traffic','In traffic')
     }
     v.note=''
   }
   if(spoken&&q.mode==='courier'){
     // Preserve the new delivery amount on screen alongside the reply.
     const pay=spoken.event==='thanks'&&q.phase!=='complete'&&q.paid
     if(!q.waitRed&&!q.blocked)v.note=spoken.line+(pay?'  ·  +'+money(pay):'')
   }
   if(touch.matches){
     v.sub=v.sub.replace('Space  ·  ','').replace('S  ·  ','').replace('S to back up','↓ to back up').replace('W to start','↑ to start')
     v.note=v.note.replace('Hold Space','Hold Brake').replace('W to ride','↑ to ride').replace('Shift to sprint','Hold Sprint')
   }
   write(top,v.top);write(value,v.value);write(title,v.title);write(sub,v.sub)
   write(line,v.note);visible(line,!!v.note)
   shortcut(j,v.j);shortcut(l,v.k);visible(keys,!!(v.j||v.k))
   draw(path,v.shape)
   visible(bar,v.fill!=null)
   const f=round(clamp(v.fill)*1000)
   if(f!==fraction){fraction=f;bar.style.width=(f/10)+'%'}
   visible(panel,true)
 }
 function preview(mode){
   sample?.(null)
   if(mode==='tour')return
   const transform=pin.style.transform,hidden=pin.hidden,path=pinShape.getAttribute('d')
   // A hidden taxi pin previously rehearsed a parcel. Exercise the actual
   // rider, turns and destination with the same scale range as marker().
   // Only this callback moves the pin while the curtain is up. A new
   // activity can replace the old one before the previous trip is released.
   let frame=0
   const render=phase=>{
     if(sample!==render)return
     if(phase===null){
       sample=null;lastPin=''
       pin.hidden=hidden
       pin.style.transform=transform
       if(path===null)pinShape.removeAttribute('d')
       else pinShape.setAttribute('d',path)
     }else{
       const target=mode==='courier'?'parcel':mode==='taxi'&&frame<13?'passenger':'flag'
       draw(pinShape,frame>=13&&frame<25?'left':frame>=25&&frame<37?'right':target)
       visible(pin,true)
       placePin(round(innerWidth*(.48+.04*phase)),round(innerHeight*.46),.73+.264*phase)
       ++frame
     }
   }
   sample=render
   return render
 }
 return {show,hide,update,preview}
}

if(typeof module==='object'&&module.exports)module.exports={
 CityFares,stands,shifts,rounds,trials,tours,booking,records,driverRank,receipt,assess,trip,waitingPlace,curbPath,sidewalkExit,
 transfer,transferPose,cycleGuide,followBike,describe,driveCode,pathPoint,dist,at,turnPoint,clock,summary,
 localCurb,localTargets,localBookings,dropOff,parcelGeometry,deliveryPath,paceLog,checkPace,readPace,paceText
}
if(typeof window!=='undefined')window.CityFares=CityFares
})()



