'use strict'
// Motion lives in the plaza's local frame, measured from the middle of
// the ice. The view, the walking controller and the published pose use
// world space. Keep all input, camera and audio ownership in the caller.
window.CityRinkRide=function(k){
 const pi=Math.PI,tau=2*pi,clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
 const angle=a=>a-tau*Math.floor((a+pi)/tau)
 const q={x:0,z:0,eye:0,yaw:0,active:false,roll:0,pitch:0,speed:0,stroke:0,
   side:-1,edge:0,brake:0,hit:0,pushes:0,impacts:0,lap:0,progress:0,last:0,best:0,laps:0}
 let places,site,ice,c,s,X,Z,Y,x,z,joining,vx,vz,thrust,span,cooldown
 let arc=0,previous=null,rail=null
 const actors=[]
 function near(wx,eye,wz){
   const list=k.world?.marks?.places
   if(places!==list){
     places=list;site=list?.find(a=>a.name==='rockefellerPlaza')
     ice=site?.p.rink
     if(ice){
       c=Math.cos(site.b.ry);s=Math.sin(site.b.ry)
       X=site.b.x+c*ice.x+s*ice.z;Z=site.b.z-s*ice.x+c*ice.z;Y=site.Y+ice.y+1.655
     }
   }
   if(!ice||Math.abs(eye-Y)>.27||Math.abs(wx-X)>22||Math.abs(wz-Z)>22)return false
   const u=(wx-X)*c-(wz-Z)*s,v=(wx-X)*s+(wz-Z)*c
   const gap=ice.edge(ice.x+u,ice.z+v)
   // Match the existing two walk-through gates. Do not offer entry on
   // the other side of a closed section of the red boards.
   return gap<=-.224||u>0&&gap<=.54&&Math.abs(v)>8.65&&Math.abs(v)<10.46
 }
 function resetLap(){
   arc=q.lap=q.progress=0;previous=null
 }
 function stop(){
   q.active=false;rail=null
   vx=vz=thrust=cooldown=q.speed=q.edge=q.stroke=q.brake=q.roll=q.pitch=q.hit=0
   resetLap()
 }
 function start(wx,eye,wz,yaw){
   if(q.active||!near(wx,eye,wz))return false
   stop()
   x=(wx-X)*c-(wz-Z)*s;z=(wx-X)*s+(wz-Z)*c
   joining=x>ice.w-.225
   q.active=true;q.x=wx;q.z=wz;q.yaw=yaw;q.eye=eye
   for(const a of actors)a.time=null
   return true
 }
 // The lap line is the player's starting bearing, not a rail or waypoint.
 // Integrate signed winding around a clear central oval so reversing or
 // circling a small patch never accumulates a score.
 function circuit(h){
   const u=x/(ice.w*.45),v=z/(ice.l*.59)
   if(u*u+v*v<1){resetLap();return}
   const a=Math.atan2(v,u)
   if(previous===null){
     if(q.speed>.28)previous=a
     return
   }
   const turn=angle(a-previous)
   previous=a;arc+=turn;q.lap+=h
   if(Math.abs(arc)>=tau){
     const rest=(Math.abs(arc)-tau)/Math.abs(turn)*h
     q.last=q.lap-rest;q.laps++
     if(!q.best||q.last<q.best)q.best=q.last
     q.lap=rest;arc-=Math.sign(arc)*tau
   }
   q.progress=Math.abs(arc)/tau
 }
 function impact(speed){
   resetLap()
   if(speed<.72||cooldown>0)return
   cooldown=.43;q.impacts++;q.hit=clamp(speed/4,.18,1)
 }
 function boards(){
   const d=ice.edge(x+ice.x,z+ice.z)+.225
   if(d<=0){if(d<-.001)rail=null;return false}
   const w=ice.w-ice.r,l=ice.l-ice.r
   const dx=x-clamp(x,-w,w),dz=z-clamp(z,-l,l),r=Math.hypot(dx,dz)
   const nx=dx/r,nz=dz/r,dot=Math.max(0,nx*vx+nz*vz)
   rail=Math.atan2(nx,-nz)
   x-=nx*d;z-=nz*d
   // Lose the outward component but preserve a shallow glancing slide.
   vx=(vx-nx*dot)*Math.max(.72,1-.06*dot);vz=(vz-nz*dot)*Math.max(.72,1-.06*dot)
   if(dot>.35&&vx*vx+vz*vz<.002)thrust=q.stroke=0
   impact(dot)
   return true
 }
 function traffic(h,t){
   const p=site.p
   if(!p.skater||site.current>0)return false
   let contact=false
   for(let i=0,n=p.skaterCount(k.eco);i<n;i++){
     const a=actors[i]??={time:null}
     const dt=t-a.time,live=a.time!==null&&dt>0&&dt<.11,oldX=a.x,oldZ=a.z
     p.skater(i,t,a);a.time=t
     const u=x+ice.x-a.x,v=z+ice.z-a.z,d2=u*u+v*v,R=a.r+.288
     if(d2>(R+.23)**2)continue
     const d=Math.sqrt(d2),nx=d>1e-5?u/d:a.fz,nz=d>1e-5?v/d:-a.fx
     const vn=vx*nx+vz*nz,closing=live?((a.x-oldX)*nx+(a.z-oldZ)*nz)/dt-vn:-vn
     // A moving visitor brushes a stationary player aside instead of
     // carrying them along the orbit. Do not transfer free skating speed.
     if(closing>0||d<R){
       const shoulder=(u*a.fz-v*a.fx<0?-1:1)*Math.min(1.9,Math.max(.32,closing))*
         clamp((R+.23-d)/.23,0,1)*h
       x+=a.fz*shoulder;z-=a.fx*shoulder
     }
     if(d>=R)continue
     const shift=Math.min(4.1*h,R-d)
     x+=nx*shift;z+=nz*shift
     if(vn<0){vx-=nx*vn;vz-=nz*vn}
     contact=true;impact(closing)
   }
   return contact
 }
 function advance(h,f,r,brake,t){
   cooldown-=h;q.hit=Math.max(0,q.hit-h*3.7)
   const v=q.speed,steer=clamp(r,-1,1),slow=brake||f<0
   // At rest the blades pivot with the view. At speed the available
   // lateral grip sets a turning radius. Looking ahead leads the carve.
   const limit=Math.min(2.62,5.9/(v+.1))
   q.yaw+=steer*h*Math.min(2.01,limit*.89)
   if(joining){
     x=Math.max(ice.w-.225,x-1.52*h)
     joining=x>ice.w-.225
     q.eye+=(Y-q.eye)*(1-Math.exp(-h*9))
     return
   }
   let aim=q.yaw+site.b.ry,drive=1
   if(rail!==null){
     // A skater braced against the boards can immediately peel away.
     // Project any oblique push along the rail, with no force head-on.
     const offset=angle(aim-rail)
     if(Math.abs(offset)<pi/2){
       aim=rail+Math.sign(offset)*pi/2
       drive=clamp((Math.abs(offset)-.1)*1.6,0,1)
     }
   }
   const heading=v>.17?Math.atan2(vx,-vz):aim
   const turn=clamp(angle(aim-heading)*8.6,-limit,limit)
   const carve=turn*v/5.9
   // One tap gives one push. Holding W alternates the loaded foot,
   // leaving a real coast between impulses. Stopping cancels the push.
   if(slow)thrust=0
   if(!slow&&drive>0&&f>0&&thrust<=0){
     thrust=span=.634-.034*v;q.pushes++;q.side=-q.side
   }
   const phase=thrust>0?(1-thrust/span)/.69:1
   q.stroke=phase<1?drive*Math.sin(pi*phase)**2:0
   thrust=Math.max(0,thrust-h)
   const force=5.8*q.stroke*(1-(v/5.62)**2)
   const drag=.092+.015*v*v+.34*Math.abs(carve)+(slow?5.4:0)
   const speed=Math.max(0,v+h*(force-drag)),a=heading+h*turn
   vx=speed*Math.sin(a);vz=-speed*Math.cos(a)
   x+=vx*h;z+=vz*h
   const touched=traffic(h,t),wall=boards()
   q.speed=wall||touched?Math.hypot(vx,vz):speed
   if(!touched&&!wall)circuit(h)
   const ease=1-Math.exp(-h*11)
   q.brake+=((slow?Math.min(v,1):0)-q.brake)*ease
   q.edge+=(Math.abs(carve)-q.edge)*ease
   q.roll+=(-.078*carve-.011*q.side*q.stroke-q.roll)*ease
   q.pitch+=(-.0047*v-.009*q.stroke+.012*q.brake-q.pitch)*ease
   q.eye+=(Y+.017-.006*v-.019*q.stroke-.033*q.edge-.052*q.brake-.019*q.hit-q.eye)*ease
 }
 function step(dt,f,r,brake,yaw,seconds=k.time?.value||0){
   if(!q.active)return q
   q.yaw=yaw
   // Bound contact travel even at the navigation loop's longest frame.
   dt=clamp(dt,0,.1)
   const n=Math.ceil(dt*90),h=dt/(n||1)
   for(let i=0;i<n;i++)advance(h,f,r,brake,seconds-(n-1-i)*h)
   q.x=X+c*x+s*z;q.z=Z-s*x+c*z
   return q
 }
 return {near,start,stop,step,get active(){return q.active},state:q}
}
