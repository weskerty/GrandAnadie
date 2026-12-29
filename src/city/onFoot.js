'use strict'
// Follow the same performer on foot and into the GT. The camera moves
// independently of the player's feet, which stay authoritative for street
// addresses, picking up a ride, doorways and saved views.
;(()=>{
const {PI,atan2,exp,sin,cos,hypot,max,min,abs,tan,ceil}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
// Shared by walking and the final frames of the GT tracking shot.
function shoulder(q,cam,a,pitch,fov,speed=0){
 const sy=sin(a),cy=cos(a),field=fov*PI/180
 const boom=clamp(1.727/tan(.5*field),2.17,4.32)+min(.255,abs(speed)*.043)
 const tilt=clamp(pitch*.899-.158,-1.24,.082)
 const offset=min(.381,cam.aspect*.333)
 q.x=cy*offset-sy*boom*cos(tilt)
 q.z=sy*offset+cy*boom*cos(tilt)
 q.y=-boom*sin(tilt)
 q.angle=tilt+max(0,pitch-.266)*.867+min(0,pitch+1.205)*.716
 q.range=boom
 return q
}
window.CityOnFoot=function CityOnFoot(k,valid){
 const cam=k.camera,driver=k.tourerDriver??=CityTourerDriver(k)
 const actor=driver.group,offset={}
 let active=false,prime=false,pending=false,show=false
 let px=0,pz=0,at=0,yaw=0,speed=0,leg=0,distance=0
 let rx=0,ry=0,rz=0,vx=0,vz=0,reach=0
 let lastX=Infinity,lastZ=0,lastA=0,lastB=0,lastY=0,lastTime=0,staticGap=1
 function warm(){
   if(!driver.ready||prime||pending)return
   if(!k.prepare||actor.parent){prime=true;return}
   // Reuse the same shader queue as car entry without holding the game
   // clock or leaving a half-loaded figure at the origin.
   pending=true
   actor.visible=true
   k.prepare.swap(actor,()=>{pending=false;prime=true},()=>driver.ready)
 }
 function hide(){
   if(actor.parent===k.scene){
     actor.visible=false
     actor.removeFromParent()
   }
   active=show=false
   lastX=Infinity
   distance=0
 }
 // Ray vs an oriented footprint, projected along the actual shoulder
 // offset. Check the height of the roof at the closest contact.
 function traffic(x,z,fx,fz,l,r,velocity,y,kind){
   if(abs(y-ry)>2.2||kind==='cycle')return
   const dx=x-rx,dz=z-rz
   const u=dx*fx+dz*fz,v=dz*fx-dx*fz
   const a=vx*fx+vz*fz,b=vz*fx-vx*fz
   const L=l+.116,R=r+.127
   if(abs(u)>L+abs(a)*reach||abs(v)>R+abs(b)*reach)return
   const t0=abs(a)<1e-6?-1:(u-Math.sign(a)*L)/a
   const t1=abs(a)<1e-6?2:(u+Math.sign(a)*L)/a
   const t2=abs(b)<1e-6?-1:(v-Math.sign(b)*R)/b
   const t3=abs(b)<1e-6?2:(v+Math.sign(b)*R)/b
   const near=max(0,t0,t2)
   if(near<min(reach,t1,t3))reach=near
 }
 function check(x,y,z,dx,dz,t){
   const moved=hypot(x-lastX,z-lastZ)+abs(y-lastY)+hypot(dx-lastA,dz-lastB)
   if(moved>.042||t-lastTime>.134){
     lastX=x;lastZ=z;lastA=dx;lastB=dz;lastY=y;lastTime=t
     const n=max(1,ceil(hypot(dx,dz)/.349))
     staticGap=1
     for(let i=1;i<=n;i++){
       const d=i/n
       if(!valid(x+dx*d,z+dz*d)){
         staticGap=max(0,(i-1.18)/n)
         break
       }
     }
   }
   rx=x;ry=y;rz=z;vx=dx;vz=dz;reach=staticGap
   k.world?.motion?.v?.nearCars?.(x,z,5.7,traffic)
   return reach
 }
 function pose(x,z,eye,a,pitch,steps,t,jump=null){
   if(!driver.ready||driver.error)return
   warm()
   if(!prime)return
   const dx=x-px,dz=z-pz,delta=hypot(dx,dz)
   const start=!active||delta>1.28||t<at
   const dt=start?0:clamp(t-at,0,.12)
   if(start){
     yaw=a;speed=0;leg=steps;distance=0;lastX=Infinity
     if(actor.parent!==k.scene)k.scene.add(actor)
     active=true
   }
   if(dt>0){
     const v=min(5.93,delta/dt,max(0,(steps-leg)/dt))
     let goal=0
     if(v>.034){
       const h=atan2(dx,-dz)
       // A short step back keeps the character facing the street.
       // For a sprint, turn the body fully and play the forward run.
       const back=v<3.15&&abs(turn(a,h))>2.29
       const target=h+(back?PI:0)
       const change=turn(yaw,target)
       yaw+=change*(1-exp(-dt*(abs(change)>1.38?19:14)))
       goal=v*(back?-1:1)
     }
     speed+=(goal-speed)*(1-exp(-dt*(goal?28:21)))
     if(abs(speed)<.036)speed=0
   }
   const floor=eye-1.655
   px=x;pz=z;at=t;leg=steps
   actor.position.set(x,floor,z)
   actor.rotation.set(0,PI-yaw,0)
   driver.walk(t,speed,dt,jump,start||!dt?0:delta)
   const {range:boom,angle,x:u,z:v}=shoulder(offset,cam,a,pitch,cam.fov,speed)
   const limit=check(x,floor,z,u,v,t)
   if(start)distance=limit
   else distance=min(limit,distance+(limit-distance)*(1-exp(-dt*7.3)))
   // A very short boom in a doorway is less useful than the view from
   // eye height. Hysteresis prevents a repeated switch on a corner.
   // A stopped car just over a metre behind the player still leaves
   // room for a close shoulder view. Avoid waiting for it to drive away.
   // Keep the longer doorway threshold for static obstructions.
   const inTraffic=limit<staticGap&&boom*staticGap>1.31
   show=boom*distance>(show?1.037:inTraffic?1.077:1.31)
   actor.visible=show
   if(!show)return
   const h=1.184+.287*(1-distance)
   cam.position.set(x+u*distance,floor+h+distance*offset.y,z+v*distance)
   cam.rotation.set(angle,-a,0,'YXZ')
 }
 function face(a){
   if(!active||!Number.isFinite(a))return
   yaw=a
   actor.rotation.set(0,PI-yaw,0)
 }
 return {pose,hide,warm,face,get active(){return active},get shown(){return show},
   get state(){return {ready:driver.ready,prime,active,show,yaw,speed,distance,x:px,z:pz}},driver}
}
// This is computed only once at the start of a parking animation.
window.CityOnFoot.landing=(cam,x,z,y,a)=>{
 const pitch=-.064,fov=67,o=shoulder({},cam,a,pitch,fov)
 return {position:cam.position.clone().set(x+o.x,y+1.184+o.y,z+o.z),
   rotation:cam.quaternion.clone().setFromEuler(cam.rotation.clone().set(o.angle,-a,0,'YXZ')),
   yaw:a,pitch,fov}
}
})()
