'use strict'
;(()=>{
 // Local deck coordinates in metres. +Z is the molded bow, +X is port.
 // Reproject the camera through the same full roll and heave matrix that
 // drives the instanced hull. The player's feet never use dry-land height.
 const {abs,min,max,hypot,sin,cos,atan2,ceil,round}=Math
 const clamp=(n,a,b)=>min(b,max(a,n))
 const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
 function layout(model,crew,benches){
   const east=model==='cat',lib=model==='statue'
   const shapes=[],caps=[]
   const slab=(x,z,a,b,p=.246)=>shapes.push([x-a*.5-p,z-b*.5-p,x+a*.5+p,z+b*.5+p])
   const cap=(x,z,r)=>caps.push([x,z,r*r])
   if(east){
     // Closed wheelhouse, chart locker, side door latch and raft racks.
     slab(0,5.826,5.24,5.924,.267)
     slab(0,1.875,3.815,2.117,.267)
     // A narrow cordon beyond the last public viewing position keeps
     // the service gap behind the lookout and life rafts closed.
     slab(0,6.713,7.826,4.38,.156)
     for(const s of [-1,1]){
       slab(s*2.704,3.649,.396,1.148,.234)
       slab(s*3.217,7.267,.738,2.781)
       slab(s*3.664,-6.226,.256,.99,.205)
       for(let i=0;i<8;i++)slab(s*benches.x,benches.z(i)-.025,1.881,.507,.221)
     }
   }else if(lib){
     slab(0,8.818,5.725,5.933,.291)
     slab(0,-6.317,3.46,5.84,.279)
     for(const s of [-1,1]){
       slab(s*3.06,10.195,.484,1.682)
       slab(s*2.889,7.355,.138,3.329,.215)
       slab(s*2.97,7.46,.29,.987)
       slab(s*2.914,8.781,.29,.287)
       for(let i=0;i<7;i++)slab(s*benches.x,benches.z(i)-.01,.799,.724)
       for(const z of [-14.915,-5.83,6.41])cap(s*4.714,z,.47)
     }
   }else{
     // The double-ended boat has two long side promenades joining
     // broad open viewing decks around its paired bridge towers.
     slab(0,0,16.347,59.02,.305)
     for(const s of [-1,1]){
       slab(0,33*s,9.664,10.238,.29)
       for(const v of [-1,1]){
         slab(7.484*v,42.458*s,.326,3.119)
         slab(7.041*v,41.958*s,.549,1.11)
       }
     }
     cap(6.36,-42.928,.4)
   }
   function inBounds(x,z){
     const a=abs(x)
     if(east)return z> -9.476&&z<8.431&&a<3.53
     if(lib){
       if(z< -19.172||z>15.176)return false
       const edge=4.461-.153*max(0,z-10.12)-.431*max(0,z-13.46)-.358*max(0,-18.307-z)
       return a<edge
     }
     const d=abs(z)
     return d<43.462&&a<min(9.633,10.002-.246*max(0,d-34.32))
   }
   function valid(x,z){
     if(!inBounds(x,z))return false
     for(let i=0;i<shapes.length;i++){
       const r=shapes[i]
       if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])return false
     }
     for(let i=0;i<caps.length;i++){
       const r=caps[i]
       if((x-r[0])**2+(z-r[1])**2<r[2])return false
     }
     for(let i=0;i<crew.length;i++){
       const c=crew[i]
       if(c.active&&(x-c.x)**2+(z-c.z)**2<c.r2)return false
     }
     return true
   }
   function height(x,z){
     if(east)return 4.224
     if(!lib)return 8.92
     // Raised observation mat and the low central ventilation plinth.
     const mat=smooth((3.449-abs(x))/.26)*smooth((1.734-abs(z-13.157))/.23)
     const plinth=clamp(min(2.4975-abs(x),9.6855-abs(z+5.143))/.334,0,1)
     return 7.571+.033*mat+.135*plinth
   }
   return {valid,height}
 }
 function create({model,side=1,dir,crew,benches,sample}){
   const {valid,height}=layout(model,crew,benches)
   const east=model==='cat',lib=model==='statue',stature=east?1.638:1.63
   let port=side<0?-1:1,x=0,z=0,previous=null,distance=0,pace=0
   let seated=false,seatX=0,seatZ=0,origin=true
   function reset(s){
     port=s
     x=east?s*3.34:lib?s*3.17:s*.577*dir
     z=east?.489:lib?12.888:41.256*dir
     seatX=s*2.998;seatZ=east?benches.z(7)+.076:0
     seated=false;origin=true;previous=null;pace=0
   }
   reset(port)
   function benchTarget(){
     const s=abs(x)>.042?x<0?-1:1:port
     const i=clamp(round((z-.592-benches.z(0))/1.207),0,7)
     // Other travellers occupy the middle cushion. Use the nearest
     // aisle or window cushion and leave a clear standing point just
     // in front of it for walking away, even when a rail is alongside.
     const X=s*(abs(x)>2.561?3.177:1.945),Z=benches.z(i)+.076
     const cut=hypot(x-X,z-Z-.513)>.809||abs(x)>2.088&&abs(x)<3.031
     return {X,Z,cut}
   }
   function seatCut(){return east&&!origin&&benchTarget().cut}
   function sit(){
     seated=true
     if(origin)return
     const {X,Z,cut}=benchTarget()
     seatZ=Z;seatX=X
     if(cut){x=X;z=Z+.513}
   }
   function clearance(){
     // A handrail traveller can settle a few centimetres closer when
     // their final stance loads. Escape in the shortest free direction.
     if(valid(x,z))return
     for(let i=1;i<=25;i++)for(let j=0;j<16;j++){
       const angle=j*.3926990817,a=x+.017*i*cos(angle),b=z+.017*i*sin(angle)
       if(valid(a,b)){x=a;z=b;origin=false;return}
     }
   }
   // Slide along furniture on oblique impacts and keep steps shorter
   // than even the slimmest protected coaming when the frame rate dips.
   function advance(dx,dz){
     const n=max(1,ceil(hypot(dx,dz)/.047))
     dx/=n;dz/=n
     for(let i=0;i<n;i++){
       const a=x+dx,b=z+dz
       if(valid(a,b)){x=a;z=b}
       else if(abs(dx)>abs(dz)){
         if(valid(a,z))x=a
         else if(valid(x,b))z=b
       }else{
         if(valid(x,b))z=b
         else if(valid(a,z))x=a
       }
     }
   }
   function frame(time,dt,yaw,forward=0,right=0,fast=false,side=port,amount=0){
     const sign=side<0?-1:1
     if(sign!==port)reset(sign)
     const q=east?clamp(+amount||0,0,1):0
     const result=sample(time,port,q)
     if(!result)return null
     const {pose,matrix}=result,m=matrix.elements
     const sec=clamp(Number.isFinite(dt)?dt:0,0,.25)
     if(!seated)clearance()
     if(q>0&&!seated)sit()
     if(q===0)seated=false
     const base=pose.yaw
     if(!Number.isFinite(yaw))yaw=base
     if(previous!==null){
       const d=atan2(sin(base-previous),cos(base-previous))
       if(abs(d)<.35)yaw+=d
     }
     previous=base
     const a=x,b=z,magnitude=hypot(forward,right)
     if(sec>0&&magnitude>.001&&Number.isFinite(magnitude)&&!seated){
       const net=(fast?3.91:1.987)*sec/max(magnitude,1)
       const U=(sin(yaw)*forward+cos(yaw)*right)*net,V=(-cos(yaw)*forward+sin(yaw)*right)*net
       advance(U*m[0]+V*m[2],U*m[8]+V*m[10])
     }
     const moved=hypot(x-a,z-b)
     if(moved>1e-8)origin=false
     distance+=moved;pace=sec>0?moved/sec:0
     const X=x+(seatX-x)*(origin?q:smooth(q/.834))
     const Z=z+(seatZ-z)*(origin?q:smooth((q-.11)/.89))
     const Y=height(x,z)+stature-.429*q
     if(!origin){
       pose.x=m[0]*X+m[4]*Y+m[8]*Z+m[12]
       pose.y=m[1]*X+m[5]*Y+m[9]*Z+m[13]
       pose.z=m[2]*X+m[6]*Y+m[10]*Z+m[14]
     }
     pose.localX=X;pose.localZ=Z;pose.localY=Y
     pose.walking=pace>.02;pose.pace=pace;pose.distance=distance
     return pose
   }
   return {frame,valid,height,seatCut,get x(){return x},get z(){return z}}
 }
 window.CityDeckWalk=create
})()
