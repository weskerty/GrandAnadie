// One-stop J service. The station owns both the train and the ambient
// service clock. This provider owns the occupied train's position, shared
// passenger frame, guided step through a real doorway and camera views.
;(()=>{
'use strict'
const {abs,min,max,sin,cos,atan2,sqrt,PI}=Math
const clamp=x=>min(1,max(0,x)),mix=(x,y,w)=>x+(y-x)*w
function ease(a,b,t){const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
function turn(a,b,w){return a+atan2(sin(b-a),cos(b-a))*w}
const arrows=['↑','↗','→','↘','↓','↙','←','↖']
const routes=['subway','bowery']
const doors=[-6.87,-2.29,2.29,6.87],carPitch=18.32
const shift=car=>car===3?-carPitch:0
const name=id=>id==='subway'?'Canal St':'Bowery'
const next=id=>id==='subway'?'bowery':'subway'
const landing=id=>id==='subway'?-1.367:-1.217
const run=sqrt(45/.35),tunnel=18,cruise=.7*run
const seats=[
 // Hip centres on the six-seat banks. Keep the two east seats of the
 // central banks free on both sides, including the user's seat.
 [-5.755,0],[-3.405,1],[-.705,0],[5.285,1],
 [-4.345,0],[-5.285,1],[-1.175,1],[3.875,0]
]
const downtown=[
 [-5.285,0],[-.705,1],[4.345,0],[5.755,1],
 [-4.345,1],[-3.405,0],[-.235,0],[3.405,1]
]
// Train-local +X points down the line. +Z is inward from the platform.
// U, eye height, V, heading, pitch, view. Entry selects its own door.
const views=[
 [0,1.635,1.46,0,-.079,'Standing · aisle'],
 [1.175,1.17,2.572,-.27,-.043,'Bench · platform'],
 [2.29,1.495,.419,-.594,-.055,'Door window'],
 [1.175,1.17,.476,PI+.287,-.035,'Bench · track'],
 [.016,1.623,1.517,PI*.5+.09,-.084,'Standing · front'],
 [-2.29,1.501,2.609,PI+.584,-.042,'Trackside window']
]
function doorway(u){
   let best=doors[0]
   for(let i=1;i<4;i++)if(abs(doors[i]-u)<abs(best-u))best=doors[i]
   return best
}
// Coach coordinates are relative to the occupied car. The cab at one
// end and two-seat return at the other reverse between 8584 and 8585.
// The three six-seat rows and both aisle stanchions stay in place.
const mid=1.524,endPost=7.668
const rows=[-4.58,0,4.58],poles=[-3.10,5.84]
function seatSide(w,x,z,width,pad,side){
   // Rounded row ends allow a shoulder to slide into the door pocket.
   const u=w.u-x,v=side>0?w.v:2*mid-w.v
   const dx=abs(u)-width,dv=v-z
   if(dx>=pad||dv>=pad)return
   if(dx<=0)w.v+=side*(pad-dv)
   else if(dv<=0)w.u+=Math.sign(u)*(pad-dx)
   else{
      const r=dx*dx+dv*dv
      if(r<pad*pad){
         const d=pad/sqrt(r)-1
         w.u+=Math.sign(u)*dx*d;w.v+=side*dv*d
      }
   }
}
function keepOut(w,x,v,r){
   const a=w.u-x,b=w.v-v,d=a*a+b*b
   if(d>=r*r)return
   if(d<1e-10){w.v+=v>=mid?-r:r;return}
   const scale=r/sqrt(d)-1
   w.u+=a*scale;w.v+=b*scale
}
function gate(w,x){
   seatSide(w,x,.686,1.455,.257,1)
   seatSide(w,x,.686,1.455,.257,-1)
}
function bound(w){
   w.u=min(w.rear?7.32:8.515,max(w.rear?-8.515:-7.32,w.u))
   w.v=min(2*mid-.344,max(.344,w.v))
}
function baseYaw(q){return PI+Math.sign(q.f.door)*(q.f.door>6?1.622:1.503)}
function subwayRide(k){
 let ride=null,offer=null,marks,canal,bowery,legs=0
 const guests=[],riders={subway:roster(seats,2900),bowery:roster(downtown,2920)}
 function roster(map,base){
   return map.map(([u,side],i)=>{
      const car=i<4?4:3
      return {index:base+i,seat:.449,car,u:u+shift(car),v:side?2.588:.460,a:side*PI}
   })
 }
 function station(x,y,z){
   if(k.flying)return
   // Resolve once, after the registry is published. No frame-by-frame
   // registry walks or calls into the station clock across Manhattan.
   if(marks!==k.world?.marks){
      marks=k.world?.marks
      canal=marks?.station||marks?.places?.find(o=>o.name==='subway')
      bowery=marks?.places?.find(o=>o.name==='bowery')
   }
   if(canal&&abs(x-canal.b.x)<112&&abs(z-canal.b.z)<112&&y<canal.Y-3.48)return 'subway'
   if(bowery&&abs(x-bowery.b.x)<112&&abs(z-bowery.b.z)<112&&y<bowery.Y-6.82)return 'bowery'
 }
 function open(q,id){
   return q&&q.id===id&&q.from===id&&q.phase>=24.45&&q.phase<44.3&&q.doors>.998&&
      abs(q.d)<.002&&q.sealed<.001
 }
 function near(x,y,z){
   offer=null
   if(ride||!k.subTrain)return null
   const id=station(x,y,z)
   if(!id)return null
   const service=k.subTrain,p=service.platform(id,id)
   if(!p||abs(y-p.y-1.641)>.247)return null
   // Both fully fitted coaches share car 4's moving reference. Convert
   // into the nearest coach before picking an opening or camera target.
   const dx=x-p.x,dz=z-p.z,x4=dx*p.c-dz*p.s,v=dx*p.s+dz*p.c
   const car=x4< -carPitch*.5?3:4,u=x4-shift(car)
   const canal=id==='subway',close=v>=(canal?-2.031:-1.799)
   if(v>-.277||v<(canal?-7.92:-5.44)||abs(u)>39)return null
   const door=doorway(u),r=abs(door-u),t=k.time.value,q=service.at(t)
   const title='J · '+name(next(id))
   if(!open(q,id)||!service.ready(id)){
      if(!close||abs(u)>8.58)return null
      const waiting=!q||q.id!==id||q.from!==id
      return {enabled:false,label:(waiting?'Next train · ':q.phase<24.45?'Arriving · ':'Departing · ')+title}
   }
   // Return doors line up on both platforms. The central Canal stairwell
   // and the end of one bench interrupt three straight crossing paths.
   // Point along that aisle to a clear crossing. Once the player reaches
   // the boarding side, all eight openings are usable.
   const rail=canal?-.815:-.797
   if(!close||r>1.552||abs(v-rail)<.318&&r>1.18){
      const face=k.camera?.rotation?p.a-k.camera.rotation.y:PI
      if(!close&&!service.secondary||r>28||(!close||r>6.4)&&-cos(face)<.53)return null
      const far=canal&&v<-5.98
      let goal=door
      if(far&&car===3&&door>6)goal=2.29
      if(far&&car===4&&door< -6)goal=-2.29
      if(far&&car===3&&door< -6)goal=-2.29
      const dx=goal-u,dz=landing(id)-v
      const along=abs(dx)>.396&&(close||far||!canal)
      const heading=along?(dx>0?PI*.5:-PI*.5):dz>0?PI:0
      const arrow=arrows[Math.round((heading-face)*4/PI)&7]
      const range=max(1,Math.round(abs(dx)+(close?0:abs(dz))))
      return {enabled:false,label:title+' · '+arrow+' '+range+' m'}
   }
   offer={id,car,door,u,v,h:y-p.y,t}
   return {enabled:true,label:'Board · '+title}
 }
 function board(){
   const t=k.time.value,f=offer,s=k.subTrain
   offer=null
   if(!f||ride||!s||k.flying||abs(t-f.t)>.65||!s.ready(f.id)||!open(s.at(t),f.id))return false
   const to=next(f.id)
   const p=s.platform(f.id,f.id)
   if(!p||!s.platform(to,f.id)||!s.begin(f.id,t,f.car))return false
   f.a=k.camera?.rotation?p.a-k.camera.rotation.y:PI
   f.pitch=max(-.233,min(.108,k.camera?.rotation?.x??-.079))
   const align=max(.12,abs(f.door-f.u)/1.581)
   const enter=align+(1.46-f.v)/1.774
   const close=6,roll=close+4,seal=roll+run
   const approach=seal+tunnel,stop=approach+run
   ride={from:f.id,to,f,aisle:f.door,align,enter,close,roll,seal,approach,stop,duration:stop+4.526,
      pose:p,t:0,index:0,requested:false,done:false,stamp:undefined,crossed:false,hidden:0,
      progress:0,legs:++legs,motion:{localSubway:true,from:f.id,station:f.id,car:f.car,pose:{},
         speed:0,distance:0,tunnel:0,exposure:0,door:1,side:Math.sign(f.door),end:abs(f.door),exitDoor:f.door,u:f.u+shift(f.car),v:f.v}}
   advance(t)
   return true
 }
 function request(){
   if(!ride)return false
   if(ride.t<ride.approach)ride.requested=true
   return true
 }
 function changeSeat(){
   if(!ride||ride.t<ride.enter||ride.t>=ride.stop-1.195)return false
   ride.index=(ride.index+1)%views.length
   ride.body=null
   if(!ride.index)ride.aisle=available(ride,ride.f.door)
   const d=ride.index?doorway(views[ride.index][0]):ride.aisle
   ride.motion.exitDoor=d
   ride.motion.side=Math.sign(d);ride.motion.end=abs(d)
   return true
 }
 // A small shoulder correction at the two handholds makes it possible
 // to walk the length of the aisle without fighting a head-on post. Keep
 // deliberate strafe input and the opposite side free.
 function clearSide(q,x,range=.84){
   for(const g of riders[q.from])if(g.car===q.f.car&&abs(g.u-shift(g.car)-x)<range)
      return g.v>mid?-1:1
   return 0
 }
 function doorBusy(q,d){
   const crowd=k.jDoorRiders
   if(crowd)for(const g of crowd)if(g.from===q.from&&g.car===q.f.car&&g.v>-.3&&g.v<2.27&&abs(g.u-shift(g.car)-d)<.665)return true
   return false
 }
 function available(q,d){return abs(d)>6&&doorBusy(q,d)?Math.sign(d)*2.29:d}
 function startWalk(q){
   const i=q.index,[x,h,v,a]=views[i],sit=i===1||i===3
   return q.body={rear:q.f.car===3,u:i?x:q.aisle,h,v,yaw:i?a:baseYaw(q),
      rise:sit?.67:abs(h-1.635)>.05?.34:0,sit,age:0,du:0,dv:0,stride:0,bob:0,
      left:clearSide(q,poles[0])||-1,right:clearSide(q,poles[1])||-1}
 }
 function contact(q,w,u,v){
   const z=shift(q.f.car),list=riders[q.from],start=w.rear?4:0
   bound(w)
   for(const x of rows)if(abs(w.u-x)<1.72)gate(w,x)
   if(abs(w.u)>7.39)gate(w,(w.rear?-1:1)*(endPost+1.455))
   // The toe of a seated commuter can reach 1.16 m from the wall.
   for(let i=start;i<start+4;i++){
      const g=list[i],x=g.u-z
      if(abs(w.u-x)<.4)seatSide(w,x,1.16,.156,.22,g.v<mid?1:-1)
   }
   const crowd=k.jDoorRiders
   if(crowd)for(const g of crowd){
      if(g.car!==q.f.car||g.from!==q.from||g.v<-.2)continue
      if(g.v>2.27)seatSide(w,g.u-z,2*mid-g.v,0,.542,-1)
      else keepOut(w,g.u-z,g.v,.542)
   }
   // At a pole next to an occupied seat, a simple radial correction
   // could push the shoulder back into the knee. Constrain it against
   // both surfaces, or keep the previous contact on a closed corner.
   for(const x of poles){
      if(abs(w.u-x)>.267||abs(w.v-mid)>.267)continue
      keepOut(w,x,mid,.267)
      for(let i=start;i<start+4;i++){
         const g=list[i]
         if(abs(w.u-g.u+z)<.4)seatSide(w,g.u-z,1.16,.156,.22,g.v<mid?1:-1)
      }
      if((w.u-x)**2+(w.v-mid)**2<.267*.267-1e-9){w.u=u;w.v=v}
   }
   bound(w)
 }
 function pace(q,w,dt,du,dv){
   const u=w.u,v=w.v
   w.du+=(du-w.du)*min(1,dt*(du?11:15))
   w.dv+=(dv-w.dv)*min(1,dt*(dv?11:15))
   const dx=w.du*dt
   let dz=w.dv*dt
   if(abs(w.du)>.19&&abs(w.dv)<abs(w.du)*.42){
      const x=u<0?poles[0]:poles[1],ahead=(x-u)*Math.sign(dx)
      if(ahead>-.12&&ahead<1.12&&abs(v-mid)<.35){
         const side=abs(x-u)<.272?Math.sign(v-mid):x<0?w.left:w.right
         const target=mid+side*.313
         const delta=(target-v)*min(1,dt*7)
         if(side*delta>side*dz)dz=side*min(abs(dx)*.627,abs(delta))
      }else if(abs(w.dv)<abs(w.du)*.148&&abs(v-mid)<.652){
         // Recover the line of travel beyond the post rather than
         // carrying the slight default camera angle into a rider's legs.
         const bias=ease(.09,.328,abs(v-mid))
         dz=mix(dz,Math.sign(mid-v)*abs(dx)*.283,bias)
      }
   }
   w.u+=dx;w.v+=dz
   contact(q,w,u,v)
   const moved=sqrt((w.u-u)**2+(w.v-v)**2)
   w.stride+=moved*9.35
   w.bob+=(min(1,moved/(dt*1.32))-w.bob)*min(1,dt*12)
 }
 function walk(dt,forward,right,worldYaw){
   const q=ride
   if(!q||q.t<q.enter||q.t>=q.stop-1.195||!(dt>0)||!Number.isFinite(forward+right+worldYaw))return false
   if(!q.body&&!forward&&!right)return false
   const w=q.body||startWalk(q)
   // Input is sampled against the last displayed heading. The new
   // station's axis can already have been published by railCrowd.
   const yaw=worldYaw+(q.axis??q.pose.a),c=cos(yaw),s=sin(yaw)
   const gain=1/max(1,sqrt(forward*forward+right*right))
   const f=forward*(forward<0?1.09:1.535)*gain,r=right*1.292*gain
   const du=f*s+r*c,dv=-f*c+r*s
   let left=min(.167,dt)
   if(w.age<w.rise){
      const used=min(left,w.rise-w.age)
      w.age+=used;left-=used
      const view=views[q.index]
      w.h=mix(view[1],1.635,ease(.05*w.rise,w.rise,w.age))
      if(w.sit)w.v=mix(view[2],mid,ease(0,w.rise,w.age))
      if(w.age<w.rise)return true
   }
   if(!forward&&!right&&abs(w.du)+abs(w.dv)+w.bob<.003){
      w.du=w.dv=w.bob=0
      return true
   }
   // No tunnelling across the two thin posts on a slow frame.
   while(left>1e-7){
      const h=min(left,.02)
      pace(q,w,h,du,dv);left-=h
   }
   return true
 }
 // On arrival move into the aisle, pass on the unobstructed side of
 // the post and centre on the nearest doorway before crossing the sill.
 function routeV(q,w,u,back){
   const x=u<0?poles[0]:poles[1],d=abs(u-x)
   if(d>=.746)return mid
   const held=!back&&abs(w.u-x)<.267
   const side=held?Math.sign(w.v-mid):x<0?w.left:w.right
   let span=.306*ease(.746,.127,d)
   if(held){
      // The player can be alongside an occupied end seat. Preserve
      // that clearance until the end of the row is behind the camera.
      const start=w.rear?4:0
      for(let i=start;i<start+4;i++){
         const g=riders[q.from][i]
         if((g.v-mid)*side<=0)continue
         const dx=max(0,abs(g.u-shift(g.car)-u)-.156)
         if(dx<.22)span=min(span,mid-1.16-sqrt(.22*.22-dx*dx))
      }
   }
   return mid+side*span
 }
 function cancel(){
   const q=ride
   ride=offer=null
   if(q)k.subTrain.release(k.time.value,!q.done)
 }
 // Walkers sample the simulation before world.update publishes k.time.
 // Integrate once per timestamp, including on pause and across a seat cut.
 function advance(now){
   const q=ride
   if(!q||q.stamp===now)return
   const dt=q.stamp==null?0:min(.214,max(0,now-q.stamp))
   q.stamp=now
   const service=k.subTrain,m=q.motion
   let t=min(q.duration,q.t+dt)
   // Move the actual camera to stream the new station. Both cuts occur
   // inside the opaque part of the tunnel. A slow station build can keep
   // the tunnel running indefinitely without opening onto a cold deck.
   if(!q.crossed&&t>=q.seal+(q.requested?.419:5.733))q.crossed=true
   const id=q.crossed?q.to:q.from,ready=q.crossed&&service.ready(id)
   if(q.crossed){
      q.hidden+=dt
      if(!ready){
         if(q.t<q.approach)t=min(t,q.approach-.001)
         else if(q.t<q.stop+.86)t=min(t,q.stop+.86)
      }else if(q.requested&&q.hidden>.626&&q.t<q.approach){
         t=q.skip=q.stop-4.217
      }
   }
   q.t=t
   const into=t-q.roll,left=q.stop-t
   const a=max(0,min(run,into)),b=max(0,min(run,left))
   const d=q.crossed?-.35*b*b:.35*a*a
   const phase=q.crossed?22-min(run,left):50+min(run,into)
   const door=1-ease(46,47.74,phase)-(q.crossed?1-ease(23,24.45,phase):0)
   const sealed=max(ease(22,42,abs(d)),q.skip?1-ease(q.skip+.158,q.skip+1.642,t):0)
   const dash=ease(q.seal,q.seal+4,t)*(1-ease(q.approach-4,q.approach,t))
   const speed=.7*min(a,b)+(16.35-cruise)*dash
   const pace=q.skip?mix(2.96,speed,ease(q.skip,q.skip+.38,t)):speed
   m.distance+=dt*(m.speed+pace)*.5
   m.updateTime=now;m.station=id;m.phase=phase;m.speed=pace
   m.requested=q.requested;m.skip=!!q.skip
   m.door=door;m.tunnel=sealed
   const p=q.pose=service.place(id,d,door,sealed,now,m.distance,phase)||q.pose
   // Existing train listeners and weather use centred +Z forward. The J
   // model is +X forward and measures Z from the platform-facing skin.
   const h=m.pose,offset=shift(q.f.car)
   h.x=p.x+offset*p.c+1.524*p.s;h.z=p.z-offset*p.s+1.524*p.c;h.y=p.y
   h.s=p.c;h.c=-p.s;h.a=p.a+PI*.5
   q.progress=t/q.duration
   q.done=ready&&t>=q.duration
   const label=t<q.close?'Boarding':t<q.roll?'Closing doors':
      left< -2.45?'Leaving train':left<5.8?'Arriving':
      q.crossed&&!ready&&t>q.approach-.21?'Approaching':
      t<q.seal?'Leaving '+name(q.from):'J · Nassau St'
   q.label=(q.requested&&!q.skip?'Next stop':label)+' · '+name(q.to)
 }
 function boardGuests(p,n,d){
   // The curtains at Canal and Bowery are 72.0 and 84.97 m from the
   // platform centre. Clip each rider just behind the wall, accounting
   // for the full coach spacing on approach and departure. Distance
   // fade remains in railCrowd, independent of where the train stopped.
   const stop=p.ends+1.1,origin=d+carPitch*.5
   const list=riders[p.from],limit=list.length
   for(let i=0;i<limit;i++){
      const g=list[i]
      if(abs(origin+g.u)>stop)continue
      g.x=p.x+g.u*p.c+g.v*p.s;g.z=p.z-g.u*p.s+g.v*p.c
      g.y=p.y;g.dir=p.a+g.a
      guests[n++]=g
   }
   return n
 }
 function passengers(t=k.time.value){
   const s=k.subTrain,eye=k.eye
   let primary,d=0
   if(ride){
      advance(t)
      primary=ride.pose
   }else{
      if(!s||!station(eye.x,eye.y,eye.z))return null
      const q=s.at(t)
      if(!q?.pose||!s.ready(q.id))return null
      primary=q.pose;d=q.d
   }
   const other=s.secondary,second=other?.pose
   // Four fixed guests per coach per direction. No roster changes when
   // the trains exchange roles or the player boards directly opposite.
   let n=0
   for(const id of routes){
      const p=primary?.from===id?primary:second?.from===id?second:null
      if(!p||(!ride||p!==primary)&&(abs(eye.x-p.x)>76||abs(eye.z-p.z)>76||abs(eye.y-p.y)>3.68))continue
      n=boardGuests(p,n,p===primary?d:other.d)
   }
   guests.length=n
   return n?guests:null
 }
 function step(){
   const q=ride
   if(!q)return null
   advance(k.time.value)
   const p=q.pose,f=q.f,t=q.t,j=q.index,view=views[j]
   const arrival=t-q.stop,w=q.body
   let u=j?view[0]:q.aisle,h=view[1],v=view[2],aim=j?view[3]:baseYaw(q)
   let pitch=view[4]
   q.axis=p.a
   if(w){
      u=w.u;h=w.h;v=w.v;aim=w.yaw
      const bob=w.bob*(1-ease(-1.195,-.82,arrival))
      h+=.012*bob*sin(w.stride)
      pitch+=.0026*bob*sin(w.stride*.5)
      if(arrival> -1.195){
         const out=ease(2.51,4.526,arrival),exit=w.exit??=available(q,doorway(u))
         // If wedged between a shoe and a pole, take the few cm back
         // that let the shoulders turn before crossing the centreline.
         const post=u<0?poles[0]:poles[1]
         const back=u>post-.267&&u<post&&(v-mid)*clearSide(q,post,.391)<0
         if(back)u=mix(u,post-.302,ease(-1.195,-.949,arrival))
         const ready=ease(back?-.946:-1.195,-.196,arrival),go=ease(-.181,2.234,arrival)
         const waiting=v<1.44&&abs(u-exit)<.48
         u=mix(u,exit,go)
         if(!waiting)v=mix(v,routeV(q,w,u,back),ready)
         v=mix(v,landing(q.to),out)
         h=mix(h,1.641,ready)+.014*sin(4*PI*out)
         aim=turn(aim,0,ease(-.29,2.287,arrival))
         pitch=mix(pitch,-.042,out)
      }
   }else if(t<q.enter){
      // Step sideways in front of the barrier. Cross only when centred
      // between the two jambs and pivot into the aisle once past them.
      const align=ease(0,q.align,t),across=ease(q.align,q.enter,t)
      u=mix(f.u,f.door,align);v=mix(f.v,v,across)
      h=mix(f.h,h,across)+.019*sin(PI*4*across)+.009*sin(2*PI*align)
      aim=turn(turn(f.a,PI,ease(0,min(.68,q.align+.31),t)),aim,ease(.677,.994,across))
      pitch=f.pitch
   }else if(arrival> -1.195){
      // Stand up into the aisle before moving down it. At the last
      // seat post the body is already well clear of the bench edge.
      const up=ease(-1.195,.055,arrival),walk=ease(.06,2.236,arrival)
      const out=ease(2.51,4.526,arrival),exit=doorway(u)
      u=mix(u,exit,walk)
      h=mix(h,1.641,up)+.014*sin(4*PI*out)
      v=mix(mix(v,1.46,up),landing(q.to),out)
      aim=turn(aim,0,ease(-.29,2.287,arrival))
      pitch=mix(pitch,-.042,out)
   }
   const pace=q.motion.speed/16.35,shake=q.motion.distance
   const roll=pace*(.006*sin(2.28*t)+.003*sin(shake*1.172))
   const sway=pace*(.012*sin(1.932*t)+.004*sin(shake*.293))
   const lift=pace*.004*sin(shake*.69)
   if(w){
      const d=w.exit??available(q,doorway(w.u))
      q.motion.exitDoor=d;q.motion.side=Math.sign(d);q.motion.end=abs(d)
   }
   u+=shift(f.car);v+=sway
   q.motion.u=u;q.motion.v=v
   return {x:p.x+u*p.c+v*p.s,y:p.y+h+roll+lift,z:p.z-u*p.s+v*p.c,
      yaw:aim-p.a,pitch:pitch+roll*.34,label:q.label,progress:q.progress,exit:q.done}
 }
 function flightView(){
   if(!ride)return null
   const s=ride.pose.site
   return [s.b.x,s.b.z,s.Y+31,-s.b.ry,-.51,71]
 }
 return {near,board,step,changeSeat,request,cancel,flightView,passengers,walk,
   get seat(){return ride?views[ride.body?0:ride.index][5]:''},get riding(){return !!ride},
   get motion(){return ride?.motion||null},get rainCabin(){return ride?.motion.pose||null},
   rainExposure:0,cameraFov:71.7,viewCode:()=>ride?.from==='bowery'?'bowery-return':'platform',
   stats:()=>({site:ride?.motion.station,ready:!!k.subTrain,moving:!!ride,
      legs,seconds:ride?.t,tripTime:ride?.duration,car:ride?.f.car,door:ride?.f.door,view:ride?.index})}
}
// walk.js expects one rail object (identity controls E, T, C, F and
// HUD presentation). Keep both providers resident, latching only a
// successful board. The Metro-North parked-car pass still runs at idle.
function railRide(k,mn=window.CityMetroNorth?.(k)){
 const j=subwayRide(k)
 let offer=null
 const selected=()=>j.riding?j:mn||j
 function near(x,y,z){
   offer=null
   if(j.riding||mn?.riding)return null
   const sub=j.near(x,y,z)
   if(sub){offer=j;return sub}
   const rail=mn?.near(x,y,z)
   if(rail)offer=mn
   return rail||null
 }
 function board(){
   const p=offer
   offer=null
   return !!p&&!j.riding&&!mn?.riding&&p.board()
 }
 function cancel(){
   const p=j.riding||mn?.riding?selected():offer||mn
   offer=null
   p?.cancel()
 }
 function passengers(t){
   if(j.riding)return j.passengers(t)
   const riders=mn?.passengers(t)
   return mn?.riding||riders?.length?riders:j.passengers(t)
 }
 return {near,board,cancel,passengers,step:()=>selected().step(),
   walk:(dt,f,r,yaw)=>j.riding&&j.walk(dt,f,r,yaw),
   request:()=>selected().request(),changeSeat:()=>selected().changeSeat(),
   flightView:()=>selected().flightView(),viewCode:()=>selected().viewCode(),
   stats:()=>selected().stats(),get riding(){return !!(j.riding||mn?.riding)},
   get seat(){return selected().seat},get cameraFov(){return selected().cameraFov},
   get motion(){return selected().motion},get rainCabin(){return selected().rainCabin},
   get rainExposure(){return selected().rainExposure}}
}
window.CitySubwayRide=subwayRide
window.CityRailRide=railRide
})()
