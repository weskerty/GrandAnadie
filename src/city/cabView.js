'use strict'
// Camera rig for an autonomous yellow-cab ride. It follows the sprung
// chassis inside, and the world horizon for an outside sightseeing angle.
// Local +X faces the passenger's door. Forward is -Z.
window.CityCabView=function CityCabView(k){
 const {T}=k
 const {sin,cos,abs,exp,atan2,hypot,PI,min,max}=Math
 const wrap=a=>atan2(sin(a),cos(a))
 const clamp=(x,lo,hi)=>min(hi,max(lo,x))
 const blend=(n,dt)=>1-exp(-n*dt)
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
 const v=new T.Vector3(),seat=new T.Vector3()
 const position=new T.Vector3(),goal=new T.Vector3()
 const names=['Back seat','Window','Street','Chase']
 let guestHand=null
 let scene=null,index=0,pan=0,tilt=0,zoom=0,cabYaw=0,tiltY=0
 let axis=0,sweep=0,forward=false,follow=null,depart=null,arrival=null,loaded=false,inside=false
 const label=document.getElementById('motor-view'),camera=document.getElementById('motor-camera')
 const oldTitle=camera?.title
 function optics(cam,f){
   if(abs(cam.fov-f)>.001){
     cam.fov=f;cam.updateProjectionMatrix()
   }
 }
 function clearMotion(){
   k.lens?.smooth?.reset?.()
 }
 function labelView(){
   if(!label)return
   const text=depart||arrival?.reverse?'Stepping out':arrival?'Getting in':follow?'Landmark':forward?'Road ahead':names[index]
   if(label.textContent!==text)label.textContent=text
 }
 function ui(on){
   document.body.classList.toggle('cab-tour',on)
   if(camera)camera.title=on?'Back seat, window, street or chase camera (C)':oldTitle
   if(!on&&label)label.textContent=['Chase','Driver','Hood'][k.playerCar?.view||0]
   if(on)labelView()
 }
 function close(){
   clearEntry()
   if(!scene)return
   if(depart&&k.fareWalk===depart.guard){
      k.fareWalk=null;k.fareBrake=false
      if(depart.motor.state?.startCount===depart.start)depart.motor.passenger(0)
   }
   forward=inside=loaded=false
   scene=follow=depart=null
   ui(false)
 }
 function sync(){
   const car=k.playerCar
   if(scene&&(!car||!car.tour||!car.active||scene!==car))close()
   else if(scene)labelView()
 }
 function enter(s){
   if(scene!==s)close()
   scene=s;index=0;pan=tilt=zoom=0
   forward=false;inside=true;loaded=false
   cabYaw=s.yaw;tiltY=-.042
   ui(true);clearMotion()
 }
 function cycle(){
   if(depart||arrival)return
   k.fares?.freeLook?.()
   forward=false;follow=null;index=(index+1)%4;loaded=false
   pan=tilt=zoom=0;inside=index<2
   clearMotion();labelView()
 }
 function look(dx,dy){
   if(depart||arrival||!Number.isFinite(dx+dy))return
   if(follow||forward){k.fares?.freeLook?.();forward=false;follow=null;loaded=false;clearMotion()}
   pan=wrap(pan+dx)
   tilt=clamp(tilt-dy,-1.11,1.18)
 }
 function magnify(d){
   if(!arrival&&Number.isFinite(d))zoom=clamp(zoom+.024*d,-32,13)
 }
 function aim(target,between=false){
   if(depart||arrival||target&&!Number.isFinite(target.x+target.y+target.z))return
   sweep=.19
   if(target||between){
     if(!follow&&!forward)clearMotion()
     forward=!!between;follow=target
   }else if(follow||forward){
     forward=false;follow=null;loaded=false;clearMotion()
   }
   labelView()
 }
 k.tourLook=aim
 function local(p,x,y,z,root){
   return p.set(x,y,z).applyQuaternion(root.quaternion).add(root.position)
 }
 // The camera moves around the outside of the windscreen before
 // approaching a side window. The path stays clear of the A pillars.
 function rail(root,a){
   const angle=abs(a),side=a<0?-1:1
   const aft=ease((angle-.687)/.867)
   // Clear the rear pillar if the passenger was looking over a shoulder
   // when they selected the automatic view.
   const wing=.977+.144*ease((angle-2.58)/.48)
   return local(position,side*wing*ease(angle/.72),1.297-.079*aft,-1.049+1.735*aft,root)
 }
 function sight(s,root,dt,fresh){
   const current=wrap(cabYaw-s.yaw)
   let target=0,rise=-.037
   if(follow){
     const u=wrap(atan2(follow.x-s.x,s.z-follow.z)-s.yaw)
     // Compensate the bearing for the offset of the lens from the centre
     // of the car. This is most noticeable beside a close facade.
     rail(root,u)
     goal.set(follow.x,follow.y,follow.z).sub(position)
     target=wrap(atan2(goal.x,-goal.z)-s.yaw)
     rise=clamp(atan2(goal.y,hypot(goal.x,goal.z)),-.5,1.149)
   }
   // Sweep across the street in front of the car. A shortest-path turn
   // around the rear can jump between opposite windows at the same yaw.
   const dx=target-current,dy=rise-tiltY
   sweep=min(1,sweep+3.6*dt)
   const ratio=fresh?1:min(blend(8.4,dt),2.07*dt*sweep/max(.001,hypot(dx,dy)))
   const a=current+dx*ratio
   cabYaw=s.yaw+a;tiltY+=dy*ratio
   rail(root,a)
 }
 function pose(s,root,cam,dt,instant=false){
   if(!s?.active)return
   if(scene!==s||s.startCount!==axis){axis=s.startCount;enter(s)}
   if(arrival)return stepInside(s,root,cam,dt)
   if(depart)return stepOutside(s,root,cam,dt)
   const fresh=!loaded||instant
   loaded=true
   const gain=fresh?1:blend(6.8,dt)
   const horizon=s.yaw
   const speed=clamp(abs(s.speed)*.065,0,1)
   const tall=max(0,1.28-cam.aspect)
   let fov=73,pitch=0,yaw=0,roll=0
   inside=!follow&&!forward&&index<2
   if(follow||forward){
     sight(s,root,dt,fresh)
     yaw=cabYaw;pitch=tiltY;fov=69
   }else if(inside){
     const side=index===1
     const angle=wrap((side?1.46:.031)+pan)
     // A small head shift toward whichever window the passenger turns to.
     // Stay clear of the B-pillar, glass, seatback and headliner.
     const emphasis=ease((abs(angle)-.33)/.83)
     const gaze=side?clamp(.52+.48*sin(angle),-.26,.98):sin(angle)
     const lean=.046+(.416*gaze+.006)*emphasis
     const move=clamp((s.accel||0)*.0011,-.014,.016)
     const jounce=.0034*speed*sin(s.time*4.23)
     local(position,lean,(side?1.144:1.171)+jounce-.026*emphasis,.952+move-.188*emphasis,root)
     yaw=horizon+angle
     pitch=clamp(tilt+(side?.038:-.092)+s.pitch*cos(angle)*.8+s.roll*sin(angle)*.55,-1.23,1.24)
     roll=s.roll*.61*cos(angle)-s.pitch*.59*sin(angle)
     fov=side?67:74
     cabYaw=yaw;tiltY=pitch
   }else if(index===2){
     // Ahead of the bonnet, as low as the passenger's eyes.
     local(position,0,1.291+.017*speed,-1.837,root)
     yaw=horizon+pan
     pitch=clamp(tilt-.018+.394*s.pitch,-1.23,1.24)
     roll=s.roll*.23;fov=67
     cabYaw=yaw;tiltY=pitch
   }else{
     // The chase arm still uses real building and terrain validity.
     cabYaw+=wrap(horizon+pan-cabYaw)*gain
     const sx=sin(cabYaw),sz=-cos(cabYaw)
     const height=clamp(2.41-4.23*tilt,1.21,7.61)
     let range=6.48+.41*speed
     for(let i=2.86;i<range;i+=.52){
       const x=s.x-sx*i,z=s.z-sz*i
       if(k.world?.valid&&!k.world.valid(x,z,true)){range=max(2.82,i-.51);break}
     }
     position.set(s.x-sx*range,s.y+height+(6.48-range)*.21,s.z-sz*range)
     position.y=max(position.y,(k.height?.(position.x,position.z)||0)+.618)
     yaw=cabYaw;pitch=-atan2(position.y-s.y-.86,range+.34)
     tiltY=pitch;fov=55
   }
   cam.position.copy(position)
   cam.rotation.set(pitch,-yaw,roll,'YXZ')
   optics(cam,clamp(fov+zoom+min(14,tall*18),33,94))
 }
 // A request from the tour controller is the only way to enter from
 // outside. A camera cycle, resumed tab or blocked lane starts seated.
 function clearEntry(){
   const q=arrival
   if(!q)return
   arrival=null
   guestHand?.dismiss()
   if(k.fareWalk===q.guard){
     k.fareWalk=null;k.fareBrake=false
     if(q.motor.state?.startCount===q.start)q.motor.passenger(0)
   }
 }
 function pathToDoor(s,x,y,z,right,ground,back,distance){
   // Pre-sample once. Blend an abrupt kerb over a single stride so even
   // at 120 Hz the eye never snaps down a 145 mm step in one frame.
   const count=max(9,Math.ceil(distance/.082)),levelAt=new Float32Array(count+1)
   const floor=new Float32Array(count+1)
   for(let i=0;i<=count;i++){
     const u=i/count
     const h=s.roadHeight?.(x+(right-x)*u,z+(back-z)*u)
     levelAt[i]=Number.isFinite(h)?h+1.645:y+(ground+1.645-y)*u
     if(i&&abs(levelAt[i]-levelAt[i-1])>.29)return null
   }
   for(let i=0;i<=count;i++){
     let sum=0
     for(let j=-3;j<=3;j++)sum+=levelAt[clamp(i+j,0,count)]*(4-abs(j))
     const endpoint=y+(ground+1.645-y)*i/count
     floor[i]=endpoint+(sum/16-endpoint)*ease(min(i,count-i)*.25)
   }
   return {count,floor,distance,beats:max(1,Math.round(distance/.774)),
     feet:{track:{},speed:0,x:0,y:0,z:0,distance:0}}
 }
 // Move the lens and the footfall source along the same surveyed line.
 // A return to the curb simply runs the distance backwards.
 function walkToDoor(q,s,w,duration){
   w=clamp(w,0,1)
   const a=min(w,1-w)
   const stride=(a<.138?.5*a*a/.138:a-.069)/.862
   const walk=w<.5?stride:1-stride
   const {floor,count,distance,beats,feet}=q.path
   const sample=walk*count,i=min(count-1,Math.floor(sample))
   const y=floor[i]+(floor[i+1]-floor[i])*(sample-i)
   feet.distance=walk*distance
   feet.speed=min(1,a/.138)*distance/(.862*duration)
   feet.x=q.x+(q.right-q.x)*walk;feet.y=y-1.645;feet.z=q.z+(q.back-q.z)*walk
   const load=sin(PI*walk),rhythm=PI*(walk*beats+.42),side=.017*load*sin(rhythm)
   v.set(feet.x+s.fx*side,y-.013*load*cos(2*rhythm),feet.z+s.fz*side)
   return walk
 }
 function beginEntry(motor){
   const s=motor?.state
   if(!s?.active||!s.tour||!s.taxi||!motor.root||!k.camera||
      !motor.passengerLanding||!motor.passenger||s.boarding||s.parked||depart||
      abs(s.speed)>.045||abs(s.spin)>.034||abs(s.drift)>.044||k.fareWalk||k.fareBrake)return false
   const landing=motor.passengerLanding()
   if(!landing)return false
   const [x,z,y]=landing,seatPose=motor.passenger(0)
   const {boardX:right,boardY:ground,boardZ:back,doorMax:width}=seatPose
   const dx=x-s.x,dz=z-s.z,across=-dx*s.fz+dz*s.fx,along=dx*s.fx+dz*s.fz
   const distance=hypot(x-right,z-back)
   // The emergency exit can use a checked road mark. A normal pickup
   // needs an actual sidewalk and enough room for the camera's arc.
   const level=k.world.measure?.(x,z,true)
   if(!Number.isFinite(width+distance+y+ground)||width<.70||across<1.82||
      distance>6.78||abs(y-ground-1.65)>.49||level==null||level===-.145||level===-.135)return false
   const guard=aisle(s,x,z,along,across)
   let busy=false
   k.world.motion?.v?.nearCars?.(guard.x,guard.z,49,(X,Z,u,v,l,w,speed,h,kind)=>{
     if(kind==='parked'||abs(h-s.y)>1.72||abs(speed)<.23)return
     const c=abs(u*s.fx+v*s.fz),r=abs(u*s.fz-v*s.fx)
     const x=guard.x-X,z=guard.z-Z
     if(abs(z*u-x*v)>w+c*guard.halfWidth+r*guard.halfLength)return
     const ahead=(x*u+z*v)*(speed<0?-1:1)
     const safe=l+c*guard.halfLength+r*guard.halfWidth
     // Traffic sees the reserved aisle on the next tick. Leave 260 ms
     // to react, a deceleration margin below its 7.3 m/s² limit and a
     // full metre beyond the bumper. This includes an adjacent lane.
     if(ahead> -safe&&ahead-safe<.26*abs(speed)+speed*speed/11+1.1){
       busy=true;return false
     }
   })
   if(busy)return false
   const path=pathToDoor(s,x,y,z,right,ground,back,distance)
   if(!path)return false
   if(scene!==s||axis!==s.startCount){axis=s.startCount;enter(s)}
   const walk=clamp(distance/1.79+.247,.61,3.94)
   const q=arrival={motor,guard,x,y,z,right,ground,back,start:s.startCount,walk,path,
     total:walk+2.486,time:0,next:0,reverse:false,complete:false,angle:atan2(-dx,dz),
     low:-atan2(.75,max(1.65,hypot(dx,dz))),tuck:.1+.56*max(0,.9-width)}
   k.fareBrake=true;k.fareWalk=guard
   if(motor.passenger(0).doorMax<.7){clearEntry();return false}
   forward=false;follow=null;loaded=false
   inside=false;index=0;pan=tilt=zoom=0
   clearMotion();labelView()
   guestHand??=window.CityTourHand?.(k)
   if(guestHand)motor.root.add(guestHand.group)
   stepInside(s,motor.root,k.camera,0)
   return true
 }
 function reverseEntry(){
   if(!arrival)return false
   arrival.reverse=true
   arrival.next=arrival.time
   labelView()
   return true
 }
 // The tour reads keys before updating suspension, glass and trim. Sample
 // one hinge fraction for the whole frame, including the recording cues.
 function doorAtExit(t){return ease((t-.12)/.48)*(1-ease((t-1.43)/.5))}
 function prepareDoor(){
   const q=arrival||depart
   if(!q||!arrival&&!q.normal)return
   const s=q.motor.state
   if(!s.tour||s.startCount!==q.start||k.fareWalk!==q.guard){clearEntry();return}
   q.time=q.next
   if(!arrival){
     q.prepared=true
     q.motor.passenger(doorAtExit(q.time))
     return
   }
   const t=q.time-q.walk
   const fraction=ease((t-.035)/.521)*(1-ease((t-1.432)/.552))
   q.motor.passenger(fraction)
 }
 function stepInside(s,root,cam,dt){
   const q=arrival
   const t=q.time-q.walk
   const walk=walkToDoor(q,s,q.time/q.walk,q.walk)
   const out=1.98-t
   const slide=ease((out-.55)/.73),stand=ease((out-1.013)/.54)
   const aft=.777+.005*slide+q.tuck*(ease((slide-.55)/.42)+.12*ease((slide-.733)/.18))
   local(seat,.304+.882*slide,1.161-.161*sin(PI*slide),aft,root)
   seat.lerp(v,stand)
   const settle=ease((t-1.446)/1.04)
   local(position,.046,1.171,.952,root)
   cam.position.copy(seat).lerp(position,settle)
   const bend=ease((t+.537)/.511)*(1-ease((t-.311)/.372))
   const draw=ease((t-.924)/.459)*(1-ease((t-1.84)/.474))
   if(bend||draw){
     v.set(-.074*bend+.045*draw,-.153*bend-.038*draw,-.145*bend)
     cam.position.add(v.applyQuaternion(root.quaternion))
   }
   const atHandle=ease((walk-.22)/.78)
   const look=wrap(q.angle-s.yaw)
   const turn=ease((t-.398)/1.109)
   const first=look+wrap(-.72-look)*atHandle
   const yaw=s.yaw+first+(1.29-first)*turn
   const pitch=q.low+(-.512-q.low)*atHandle+.444*ease((t-.17)/.844)
   const finish=-.092+s.pitch*cos(.031)*.8+s.roll*sin(.031)*.55
   const roll=s.roll*.61*cos(.031)-s.pitch*.59*sin(.031)
   const pan=.17*bend+.337*ease((t+.09)/.405)*(1-ease((t-.34)/.47))
   cam.rotation.set(pitch+(finish-pitch)*settle-.126*bend-.224*draw,
     -yaw-wrap(s.yaw+.031-yaw)*settle-pan,roll*settle,'YXZ')
   const tall=max(0,1.28-cam.aspect)
   const rise=ease((t-.017)/.36)
   optics(cam,67+5*rise+(2+min(14,tall*18))*settle)
   inside=slide<.74
   guestHand?.pose(t,s,root,cam)
   if(q.reverse&&q.time===0)q.complete=true
   if(!q.reverse&&q.time===q.total){
     clearEntry()
     loaded=false;inside=true
     clearMotion();labelView()
     return
   }
   q.next=clamp(q.time+(q.reverse?-1:1)*clamp(dt,0,.066),0,q.total)
 }
 function aisle(s,x,z,along,across){
   return {x:(s.x-s.fz-s.fx*.77+x)*.5,z:(s.z+s.fx-s.fz*.77+z)*.5,
     fx:s.fx,fz:s.fz,halfLength:.61+abs(along+.77)*.5,
     halfWidth:.38+abs(across-1)*.5,y:s.y}
 }
 function prepareExit(motor){
   if(!motor?.state?.tour)return true
   const s=motor.state
   if(abs(s.speed)>.222||abs(s.drift)>.1||abs(s.spin)>.07)return false
   if(depart)return depart.complete
   const landing=motor.passengerLanding?.()
   const fallback=landing||motor.passengerLanding?.(true)
   if(!fallback)return false
   const [x,z,y]=fallback
   // Keep the aisle protected until the passenger is on a real surface.
   const dx=x-s.x,dz=z-s.z
   const along=dx*s.fx+dz*s.fz,across=-dx*s.fz+dz*s.fx
   const guard=aisle(s,x,z,along,across)
   k.fareBrake=true;k.fareWalk=guard
   const seatPose=motor.passenger(0)
   const {boardX:right,boardY:ground,boardZ:back}=seatPose
   const distance=hypot(x-right,z-back)
   const path=landing&&seatPose.doorMax>=.5&&pathToDoor(s,x,y,z,right,ground,back,distance)
   const normal=!!path
   const step=normal?max(.62,distance/2.21+.238):.04
   const angle=atan2(-dx,dz),dist=max(1.65,hypot(dx,dz))
   const low=-atan2(.75,dist)
   depart={guard,motor,x,y,z,step,angle,low,tuck:.1+.56*max(0,.9-seatPose.doorMax),time:0,normal,complete:false,
      anchor:k.camera.position.clone(),rotation:k.camera.quaternion.clone(),
      seated:inside,fov:k.camera.fov,
      right,back,path,start:s.startCount,next:0,prepared:false}
   forward=false;follow=null;loaded=false;inside=true
   clearMotion();labelView()
   return false
 }
 function stepOutside(s,root,cam,dt){
   const q=depart
   const delta=min(.066,max(0,dt))
   if(!q.prepared){
     q.time+=delta
     if(q.normal)q.motor.passenger(doorAtExit(q.time))
   }
   q.prepared=false;q.next=q.time+delta
   // An obstructed side uses a direct cut to a checked fallback. Never
   // interpolate the player's head through a wall, parked truck or sign.
   if(!q.normal){
     inside=false;cam.position.set(q.x,q.y,q.z);cam.rotation.set(q.low,-q.angle,0,'YXZ')
     optics(cam,67);q.complete=true;return
   }
   const t=q.time
   const turn=ease(t/.716)
   const slide=ease((t-.55)/.73),stand=ease((t-1.013)/.54)
   const face=ease((t-1.3)/min(1.48,.53+q.step))
   // A duck under the head rail, then a step out and turn back.
   // When a parked vehicle limits the swing, pass the pillar first,
   // then lean back through the widest part of the opening.
   const aft=.777+.005*slide+q.tuck*(ease((slide-.55)/.42)+.12*ease((slide-.733)/.18))
   local(seat,.304+.882*slide,1.161-.161*sin(PI*slide),aft,root)
   const walk=1-walkToDoor(q,s,1-(t-1.56)/q.step,q.step)
   seat.lerp(v,stand)
   const bearing=s.yaw+1.47
   // Keep the door in view until both shoulders have cleared the edge.
   const yaw=bearing+wrap(q.angle-bearing)*face-1.08*q.tuck*(1-stand)
   const pitch=-.084-.166*slide*(1-stand)+face*(q.low+.084)
   cam.position.copy(seat);cam.rotation.set(pitch,-yaw,0,'YXZ')
   if(turn<1){
     // The door sequence starts at the rear seat. Never fly from a
     // chase or street shot through bodywork and the glass partition.
     if(q.seated||q.anchor.distanceToSquared(seat)<.27){
       cam.position.lerp(q.anchor,1-turn);cam.quaternion.slerp(q.rotation,1-turn)
     }
   }
   optics(cam,72-5*walk+(q.seated?q.fov-72:0)*(1-turn))
   inside=slide<.74
   if(t>max(2.012,1.56+q.step)){q.complete=true;clearMotion()}
 }
 function handoff(motor){
   if(arrival){
     if(!arrival.reverse)reverseEntry()
     if(!arrival.complete)return null
     const q=arrival
     close()
     return [q.x,q.z,q.angle,q.low,67]
   }
   if(!prepareExit(motor)||!depart?.complete)return null
   const q=depart
   k.fareWalk=null;k.fareBrake=false
   motor.passenger(0);close()
   return [q.x,q.z,q.angle,q.low,67]
 }
 return {sync,pose,look,cycle,magnify,handoff,close,beginEntry,reverseEntry,prepareDoor,
    get boarding(){return !!arrival},get boardingTime(){return arrival?arrival.time-arrival.walk:0},
    get approach(){return (arrival||depart)?.path?.feet},
    get active(){return !!scene},get inside(){return inside},
    get leaving(){return !!depart||!!arrival?.reverse},get index(){return index},get focus(){return follow}}
}
