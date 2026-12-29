'use strict'
// Getting into the GT. All positions below are car-local metres, +Z aft.
// A stopped car owns one temporary buffer on the opening side. It is
// released on a mode switch, a jump, an interrupted shot and a normal close.
;(()=>{
const {min,max,hypot,atan2,cos,sin,abs,ceil,PI}=Math
const clamp=(a,l=0,h=1)=>max(l,min(h,a))
const mix=(a,b,t)=>a+(b-a)*t
const arc=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function CityBoarding(k,s,root,cabin,inDistrict,occupied,surface){
 const {T,camera}=k,door=window.CityTourerDoor
 const driver=k.tourerDriver??=CityTourerDriver(k)
 const actor=driver.group
 const aim=new T.Vector3(),end=new T.Vector3(),delta=new T.Vector3(),from=new T.Vector3()
 const local=new T.Vector3(),inverse=new T.Quaternion()
 const boardMotion={}
 let pose,q,done=null,last=null
 const X=(x,z)=>s.x-x*s.fz-z*s.fx
 const Z=(x,z)=>s.z+x*s.fx-z*s.fz
 function ground(x,z){
   if(surface(x,z))return s.roadHeight(x,z)
   return inDistrict(x,z)?(k.sohoGrade||0):k.world.height?.(x,z)??s.roadHeight(x,z)+.145
 }
 function boardGround(x,z){
   // Convert back to the banked body frame. The two soles may be on
   // different materials where a kerb runs alongside the car.
   local.set(x,0,z).applyQuaternion(root.quaternion)
   const cosY=1-2*(root.quaternion.x**2+root.quaternion.z**2)
   return (ground(s.x+local.x,s.z+local.z)-s.y-local.y)/max(.75,cosY)
 }
 s.boardGround=boardGround
 function clear(x,z,r,landing=false){
   const a=X(x,z),b=Z(x,z)
   if(occupied(a,b,s.fx,s.fz,r,r))return false
   if(inDistrict(a,b))return !k.blocks.some(p=>(p[0]-a)**2+(p[1]-b)**2<(p[2]+r)**2)
   if(!surface(a,b)&&!k.world.valid(a,b,true))return false
   if(landing&&!k.world.landingSite(a,b)&&!surface(a,b))return false
   return abs(boardGround(x,z))<.356
 }
 function plan(){
   if(!driver.ready||!pose)return null
   let choice=null
   for(const side of [-1,1]){
     const spot=pose.spot(side)
     if(!clear(spot[0],spot[1],.305,true)||!clear(1.31*side,-.05,.255))continue
     // Check the sweep, not just where the open door comes to rest.
     let span=0
     for(let j=1;j<=10;j++){
       let ok=true
       for(const z of [.348,-.063,-.491]){
         const [x,,v]=door.point(side,j*.1,side*.954,.72,z)
         if(!clear(x,v,.124)){ok=false;break}
       }
       if(!ok)break
       span=j*.1
     }
     if(span<.57)continue
     // A parked car may overlap only the last few degrees of the
     // reservation. Try the smaller openings already cleared by this
     // sweep before dropping the door animation. Keep both margins.
     while(span>=.57){
       const guard=buffer(side,span)
       if(!occupied(guard.x,guard.z,s.fx,s.fz,guard.halfLength+.04,guard.halfWidth+.07))break
       span=Math.round(span*10-1)*.1
     }
     if(span<.57)continue
     const score=span+(side===-1?.38:0)
     if(!choice||score>choice.score)choice={spot,side,span,score}
     if(score>1)break
   }
   return choice
 }
 function clearSegment(a,b){
   const len=hypot(a[0]-b[0],a[1]-b[1]),n=ceil(len/.24)
   for(let i=1;i<=n;i++){
     const t=i/n,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t)
     const l=max(0,abs(x)-.69),v=max(0,abs(z)-2.13)
     if(l*l+v*v<.553**2||!clear(x,z,.229))return false
   }
   return true
 }
 function path(shot,foot){
   const {spot,side}=shot,to=[spot[0],spot[1]]
   if(!foot||!Number.isFinite(foot.x+foot.z+foot.eye)||abs(foot.eye-s.y-1.655)>.9)return null
   const x=foot.x-s.x,z=foot.z-s.z,r=-x*s.fz+z*s.fx,b=-x*s.fx-z*s.fz
   const start=[r,b]
   if(hypot(r-to[0],b-to[1])>6.4||hypot(r-to[0],b-to[1])<.22)return null
   const ways=[[start,to]]
   if(r*side<1.25){
     for(const end of [2.92,-2.92]){
       const around=[start]
       if(abs(b)<2.61)around.push([-1.57*side,end])
       around.push([1.57*side,end],to)
       ways.push(around)
     }
   }
   for(const points of ways){
     let len=0,good=true
     for(let i=1;i<points.length;i++){
       const a=points[i-1],b=points[i]
       if(!clearSegment(a,b)){good=false;break}
       len+=hypot(b[0]-a[0],b[1]-a[1])
       a[2]=len
     }
     if(good&&len<8.1)return {points,len}
   }
   return null
 }
 function reserve(shot){
   s.guardDoor=buffer(shot.side,shot.span)
 }
 function buffer(side,span){
   const [u]=door.point(side,span,side*.954,.72,.348)
   const extent=max(1.89,abs(u)+.19)
   const mid=(extent+.95)*.5*side
   return {x:X(mid,-.063),z:Z(mid,-.063),y:s.y,fx:s.fx,fz:s.fz,
     halfLength:1.186,halfWidth:(extent-.95)*.5}
 }
 function land(shot){
   const {side,spot}=shot
   let preferred=null
   for(const t of [[spot[0],spot[1]],[side*1.68,.693],[side*1.94,.786],[side*2.31,.926],[side*1.69,1.13]]){
     const [a,b]=t
     if(!clear(a,b,.309,true))continue
     const x=X(a,b),z=Z(a,b)
     const slot=[x,z,s.yaw]
     if(!surface(x,z)&&clearSegment(spot,t))return slot
     preferred??=slot
   }
   return preferred
 }
 function alignActor(){
   if(actor.parent!==root)root.add(actor)
   actor.position.set(0,0,0);actor.quaternion.identity()
 }
 function prepare(){
   if(driver.error)return true
   if(!driver.ready)return false
   if(!pose){
     pose=CityTourerPose(k,driver,cabin)
     alignActor()
     actor.visible=true
     s.boardProgress=1
   }
   return driver.costume?.(s)!==false
 }
 function landing(q){
   const [x,z]=q.slot
   const view=k.exitCamera?.(x,z,ground(x,z),atan2(s.x-x,z-s.z),hypot(s.x-x,s.z-z))
   if(view)q.slot.view=view
   q.frame=view
 }
 function begin(out,foot){
   const shot=plan()
   if(!shot)return false
   if(out){
     const slot=land(shot)
     if(!slot)return false
     foot={x:slot[0],z:slot[1],eye:ground(slot[0],slot[1])+1.655}
     shot.slot=slot
   }
   shot.walk=path(shot,foot)
   if(out)landing(shot)
   else if(foot?.frame){
     const gap=hypot(foot.x-X(...shot.spot),foot.z-Z(...shot.spot))
     // A person standing in the intended lane has no walkable approach.
     // Blend away from their actual eye even when the actor starts at the
     // door. Across districts or between floors this is still a teleport.
     if(shot.walk||gap<13&&abs(foot.eye-s.y-1.655)<1.48){
       shot.frame=foot.frame
       shot.cross=!shot.walk&&gap>.23
     }
   }
   shot.pre=shot.walk?max(.33,shot.walk.len/(shot.walk.len>3?1.99:1.59)+.092):0
   shot.duration=shot.side===1?4.45:out?3.35:3.57
   shot.t=out?shot.duration:-shot.pre
   shot.out=out;shot.rate=1;shot.look=0;shot.pitch=0
   shot.yaw=shot.spot[2]
   shot.length=null;shot.stepped=false
   q=shot;done=null;last=null
   s.doorSide=shot.side;s.doorMax=shot.span
   s.boarding=out?'out':'in'
   s.boardProgress=out?1:0
   s.door=s.latch=s.speed=s.steer=s.drift=s.spin=s.throttle=s.accel=0
   s.brake=1;s.reverse=s.manual=false;s.stopped=''
   reserve(shot)
   alignActor()
   k.shadowDirty=true
   return true
 }
 function stop(){
   q=null;last=null
   s.boardMotion=null
   s.boarding=null;s.door=s.latch=0;s.boardProgress=1;s.guardDoor=null
   if(actor.parent===root)alignActor()
 }
 function cancel(){
   done=null
   stop()
   if(actor.parent===root)actor.visible=false
 }
 function lift(){
   if(!q)return false
   if(q.out)q.rate=3.3
   else{
     // A second press should bring the player back outside. While the
     // person is in the doorway, retrace the actual movement to the latch.
     const slot=land(q)
     if(!slot){q.rate=3.3;return true}
     q.out=true;s.boarding='out'
     q.slot=slot
     if(q.t>=0){
       q.walk=path(q,{x:slot[0],z:slot[1],eye:ground(slot[0],slot[1])+1.655})
       q.pre=q.walk?max(.33,q.walk.len/1.59+.092):0
     }else{
       const a=q.walk?.points[0]
       if(a)q.slot=[X(...a),Z(...a),s.yaw]
     }
     landing(q)
   }
   return true
 }
 function advance(dt,keys){
   if(!q)return
   const rate=keys.has('Space')?3.35:q.rate
   const elapsed=dt*rate
   const t=q.t+(q.out?-elapsed:elapsed)
   q.t=clamp(t,-q.pre,q.duration)
   const p=s.boardProgress=clamp(q.t/q.duration)
   const poseTime=pose.marks(q.side,p,q.span)
   s.door=poseTime.door;s.latch=poseTime.latch
   if(q.out?t<=-q.pre:t>=q.duration){
     if(q.out){
       done=q.slot
       if(done.view)done.face=s.yaw+(q.walk?q.yaw:q.spot[2])
     }
     stop()
   }
 }
 function stroll(dt){
   const {points,len}=q.walk,t=1+q.t/q.pre
   // Ease in and out over the first and last tenth of a stride.
   const s0=min(t,1-t),edge=.109
   const v=(s0<edge?s0*s0/(2*edge):s0-edge/2)/(1-edge)
   const dist=len*(t<.5?v:1-v)
   let i=0
   while(i<points.length-2&&dist>points[i][2])i++
   const a=points[i],b=points[i+1],base=i?points[i-1][2]:0
   const f=clamp((dist-base)/max(.00001,a[2]-base))
   const x=mix(a[0],b[0],f),z=mix(a[1],b[1],f)
   const heading=atan2(b[0]-a[0],a[1]-b[1])
   const speed=min(5.9,last===null?0:abs(dist-last)/max(.0001,dt))
   last=dist
   const away=1-smooth(0,.475,len-dist)
   const turn=q.out&&speed>.2&&len>1.32?PI:0
   const yaw=arc(heading+turn,q.spot[2],away)
   if(!q.stepped)q.yaw=q.out?q.spot[2]:yaw
   q.yaw=arc(q.yaw,yaw,1-Math.exp(-dt*16))
   q.stepped=true
   actor.position.set(x,boardGround(x,z),z)
   // Report the same graded world position and arc as the walking rig.
   // The sound mixer samples this intermittently, including on a retrace.
   local.copy(actor.position).applyQuaternion(root.quaternion)
   boardMotion.x=s.x+local.x;boardMotion.y=s.y+local.y;boardMotion.z=s.z+local.z
   boardMotion.speed=speed;boardMotion.distance=dist
   s.boardMotion=boardMotion
   inverse.copy(root.quaternion).invert()
   actor.quaternion.setFromAxisAngle(axis,PI-s.yaw-q.yaw).premultiply(inverse)
   driver.walk(s.time,q.out&&!turn?-speed:speed,dt,undefined,q.out?dist:len-dist)
 }
 const axis=new T.Vector3(0,1,0)
 function resolve(){
   s.boardMotion=null
   if(!pose)return
   const moving=q&&q.t<0&&q.walk
   actor.visible=!s.parked&&!s.cockpit&&!done
   if(!actor.visible)return
   if(moving)stroll(s.dt)
   else{
     alignActor()
     pose.update(s)
     driver.update?.(s)
   }
 }
 function apply(){
   if(!pose)return
   cabin.actor?.(true)
 }
 function look(dx,dy){
   if(!q)return false
   q.look=clamp(q.look+dx,-.76,.76)
   q.pitch=clamp(q.pitch+dy,-.38,.45)
   return true
 }
 // A position on the driver's side, just aft of the B pillar, gives a
 // view of the grip and the space behind the moving door. Orbit into the
 // actual chase camera, so a change of angle cannot cut through the car.
 function frame(dt){
   if(!q)return
   const p=s.boardProgress,side=q.side
   if(s.view&&p>.969)return
   const toRear=s.view?0:smooth(.739,1,p)
   const travel=smooth(.196,.75,p)
   const outside=q.t<0&&q.walk?1-smooth(-.58,0,q.t):0
   const focusX=mix(side*mix(1.127,.654,travel),actor.position.x,outside)
   const focusZ=mix(.364-.49*travel,actor.position.z,outside)
   const focusY=mix(1.,.805,travel)
   aim.set(X(focusX,focusZ),s.y+focusY,Z(focusX,focusZ))
   aim.y+=clamp(actor.position.y,-.22,.22)*outside
   const fov=camera.fov
   end.copy(camera.position)
   const dist=3.18+.421*(1-travel)+.52*outside
   // Reveal the inside arm as the fingers curl around the shut door.
   // Ease aft as soon as the handle and elbow clear the pillar.
   const reveal=(1-smooth(.165,.364,p))*(1-outside)
   const angle=side*(1.28-.47*travel+.427*reveal)-q.look
   const pitch=(.213-.053*travel+q.pitch)
   if(toRear){
     from.set(0,0,-1).applyQuaternion(camera.quaternion)
     const scale=hypot(end.x-s.x,end.z-s.z)+.92
     delta.copy(end).addScaledVector(from,scale)
     aim.lerp(delta,toRear)
   }
   const dx=end.x-aim.x,dz=end.z-aim.z,d0=hypot(dx,dz)
   const current=atan2(dx,dz)
   const yaw=arc(angle-s.yaw,current,toRear)
   const u=sin(yaw),w=cos(yaw)
   const wanted=mix(dist,d0,toRear)
   let gap=wanted
   // Lift over a neighbouring sedan or a passing bus. Pull the boom
   // inside a wall only when the endpoint itself is behind that wall.
   let raise=0
   if(toRear<.994){
     for(let d=1.13;d<wanted+.09;d+=.425){
       const x=aim.x+u*d,z=aim.z+w*d
       if(!surface(x,z)&&!k.world.valid(x,z,true)){
         gap=max(1.31,d-.29)
         break
       }
       if(occupied(x,z,s.fx,s.fz,.192,.192)){
         const need=1.09*wanted/d
         raise=max(raise,min(2.8,need))
       }
     }
   }
   q.length=q.length===null?gap:min(gap,q.length+(gap-q.length)*(1-Math.exp(-5.8*dt)))
   q.height=q.height===undefined?raise:q.height+(raise-q.height)*(1-Math.exp(-(raise>q.height?17:6.9)*dt))
   const reach=mix(q.length,wanted,toRear)
   const lift=(max(0,dist-reach)*.42+q.height)*(1-toRear)
   const y=mix(aim.y+dist*sin(pitch),end.y,toRear)+lift
   camera.position.set(aim.x+reach*u,y,aim.z+reach*w)
   camera.lookAt(aim)
   const aperture=clamp(44+max(0,1.37-camera.aspect)*25+outside*4+(wanted-gap)*6.4,42,79)
   camera.fov=mix(aperture,fov,toRear)
   // Match the walking boom at the kerb. Arc around the actor instead
   // of interpolating a straight line through a shoulder or the door.
   const elapsed=q.t+q.pre
   const interval=q.cross?1.04:q.frame?.first?.86:.73
   if(q.frame&&elapsed<interval){
     const {position,rotation,fov,first}=q.frame
     const blend=1-smooth(.008,interval,elapsed)
     const x=q.slot?.[0]??X(...(q.walk?.points[0]||q.spot))
     const z=q.slot?.[1]??Z(...(q.walk?.points[0]||q.spot))
     if(first||q.cross){
       camera.position.lerp(position,blend)
       camera.position.y+=(q.cross?.76:.21)*4*blend*(1-blend)
       // Do not render the back of the head through the first-person lens.
       const [u,v]=q.t<0&&q.walk?[actor.position.x,actor.position.z]:q.spot
       if(hypot(camera.position.x-X(u,v),camera.position.z-Z(u,v))<.55)actor.visible=false
     }else{
       const a=camera.position.x-x,b=camera.position.z-z
       const c=position.x-x,d=position.z-z
       const edge=arc(atan2(a,b),atan2(c,d),blend)
       const radius=mix(hypot(a,b),hypot(c,d),blend)
       camera.position.set(x+sin(edge)*radius,mix(camera.position.y,position.y,blend),z+cos(edge)*radius)
     }
     camera.quaternion.slerp(rotation,blend)
     camera.fov=mix(camera.fov,fov,blend)
   }
   camera.updateProjectionMatrix()
 }
 return {
   get live(){return !!q},get complete(){return !!done},get driver(){return driver},
   get clock(){return q?.t??0},get pose(){return pose},
   prepare,begin,advance,cancel,apply,resolve,frame,look,lift,
   take(){
     const slot=done;done=null
     if(!slot||occupied(slot[0],slot[1],s.fx,s.fz,.243,.232))return null
     return slot
   },
   dispose(){cancel();pose?.dispose?.();if(actor.parent===root)actor.removeFromParent()}
 }
}
window.CityBoarding=CityBoarding
})()
