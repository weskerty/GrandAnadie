// Short chase camera for the bicycle. Riding, streaming and the sound
// listener use the bicycle, regardless of where the lens can fit.
;(()=>{
'use strict'
window.CityCycleCamera=function CityCycleCamera(k,valid){
 const cam=k.camera,{cos,sin,abs,exp,max,min,ceil,hypot}=Math
 let startX=0,startZ=0,base=0,u=0,v=0,y=0,reach=1
 let wx=Infinity,wz=0,wu=0,wv=0,old=-1e4,fixed=1
 let moving=0,active=false,checked=-1e4
 // Clip a line segment against traffic footprints. Keep sight of the
 // rider over a low bonnet, but never park the lens inside another car.
 function vehicle(x,z,fx,fz,l,r,speed,h,kind){
   if(kind==='cycle'||abs(h-base)>3.65)return
   const dx=x-startX,dz=z-startZ
   const x0=dx*fx+dz*fz,z0=dz*fx-dx*fz
   const ax=u*fx+v*fz,az=v*fx-u*fz
   const L=l+.205,R=r+.237
   if(abs(x0)>L+abs(ax)*reach||abs(z0)>R+abs(az)*reach)return
   let a=0,b=reach
   if(abs(ax)>.0001){
      a=max(a,(x0-Math.sign(ax)*L)/ax)
      b=min(b,(x0+Math.sign(ax)*L)/ax)
   }
   if(abs(az)>.0001){
      a=max(a,(z0-Math.sign(az)*R)/az)
      b=min(b,(z0+Math.sign(az)*R)/az)
   }
   if(a>b||a>=reach)return
   const top=h+(l>3.4?3.6:r>1?2.52:1.98)
   if(base+1.092+y*(y>0?a:b)<top)reach=a
 }
 function reset(){
   wx=Infinity;old=checked=-1e4
   moving=0;active=false
 }
 function pose(r,yaw,pitch,time){
   // View pitch pivots about the rider's upper back. Aim slightly
   // above that pivot so the front crossing is never hidden by a helmet.
   const turn=max(-1.28,min(.26,pitch-.148))
   const boom=3.09+min(1,max(abs(r.speed),r.brace?.pace||0)/8)*.384
   const distance=boom*cos(turn)
   startX=r.x-.096*sin(r.yaw);startZ=r.z+.096*cos(r.yaw)
   base=r.ground
   u=-distance*sin(yaw);v=distance*cos(yaw)
   y=max(-.594,-boom*sin(turn)+.072)
   const dt=min(.12,max(0,time-old))
   if(abs(startX-wx)+abs(startZ-wz)+abs(u-wu)+abs(v-wv)>.052||time-checked>.143||time<old){
     fixed=1
     const count=max(1,ceil(distance/.308))
     // The bridge lane rides one level above the ordinary city mask.
     if(!r.bridge)for(let i=1;i<=count;i++){
       const d=i/count
       if(!valid(startX+u*d,startZ+v*d)){
         fixed=max(0,(i-1.26)/count)
         break
       }
     }
     wx=startX;wz=startZ;wu=u;wv=v;checked=time
   }
   reach=fixed
   k.world?.motion?.v?.nearCars?.(startX,startZ,7,vehicle)
   if(old<0||time<old)moving=reach
   else moving=min(reach,moving+(reach-moving)*(1-exp(-dt*6.8)))
   old=time
   const before=active
   active=moving*boom>(active?1.11:1.41)
   if(before!==active)k.lens?.smooth?.reset()
   if(!active)return false
   cam.position.set(startX+u*moving,base+1.092+y*moving,startZ+v*moving)
   const angle=Math.atan2(.375+(.092-.375)*moving-y*moving,distance*moving)
   cam.rotation.set(angle,-yaw,.06*r.lean,'YXZ')
   return true
 }
 return {reset,pose,get active(){return active},get reach(){return moving}}
}
})()
