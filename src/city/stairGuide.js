'use strict'
// Sight turns continuously with the flight. The player still controls
// pace, forward/back, pitch, and the angle at which they look around.
;(()=>{
const {sin,cos,atan2,abs,hypot,min,max,exp,round}=Math
const diff=a=>atan2(sin(a),cos(a)),pin=t=>max(0,min(1,t))
function path(site,way){
 const nodes=[]
 let d=0,risers=0
 for(const [u,h,v] of way){
   const [x,z]=site.toWorld(u,v),y=site.Y+1.655+h,last=nodes.at(-1)
   if(last){
     const len=hypot(x-last.x,y-last.y,z-last.z)
     if(len<.00001)continue
     d+=len
     if(abs(y-last.y)>.045)risers++
   }
   nodes.push({x,y,z,d,num:risers})
 }
 function at(s){
   let l=1,r=nodes.length-1
   while(l<r){
     const m=(l+r)>>>1
     if(nodes[m].d<s)l=m+1
     else r=m
   }
   const a=nodes[l-1],b=nodes[l],t=pin((s-a.d)/(b.d-a.d))
   return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),z:a.z+t*(b.z-a.z),step:a.num+round(t*(b.num-a.num))}
 }
 function aim(s){
   const a=at(s-.26),b=at(s+.332)
   return atan2(b.x-a.x,a.z-b.z)
 }
 return {nodes,d,at,aim,risers,up:nodes.at(-1).y>nodes[0].y}
}
window.CityStairGuide=(k,button)=>{
 let stairs,near,guide
 const label=button?.querySelector('span')
 const title=txt=>{
   if(!button)return
   if(button.hidden===!!txt)button.hidden=!txt
   if(label&&txt&&label.textContent!==txt)label.textContent=txt
 }
 function release(){guide=near=null;title('')}
 function update(x,z,y,visible){
   if(!visible){near=null;title('');return}
   if(guide){
     const {trail,last}=guide
     title((trail.up?'Crown':'6P')+' · '+last.step+' / '+trail.risers+'   W/S · Release')
     return
   }
   // Lazy. No island lookup or search during an ordinary city walk.
   if(z<5040||z>5140||x< -1120||x> -1025||y<40||y>86||!window.LibertyAscent){
     if(near)release()
     return
   }
   if(!stairs){
     const site=k.world?.marks?.places.find(o=>o.name==='liberty')
     if(!site?.p?.lifts?.length||!window.LibertyAscent.helix)return
     stairs=window.LibertyAscent.helix().filter(a=>a.length>1).map(a=>path(site,a))
   }
   near=null
   let best=.68
   for(const trail of stairs){
     const {nodes}=trail
     for(let i=1;i<nodes.length;i++){
       const a=nodes[i-1],b=nodes[i]
       if(abs(y-a.y)>.692)continue
       const u=b.x-a.x,v=b.z-a.z,h=b.y-a.y
       const t=pin(((x-a.x)*u+(z-a.z)*v+(y-a.y)*h)/(u*u+v*v+h*h))
       const dx=a.x+u*t-x,dz=a.z+v*t-z,dy=a.y+h*t-y
       const offset=dx*dx+dz*dz+dy*dy*1.8,s=a.d+(b.d-a.d)*t
       // Enter from the proper end of each helix. Mid-flight release
       // and reacquisition work even when directly over the other lane.
       if(offset>=best||s>trail.d-.51||abs(dy)>.375)continue
       if(s>.82&&dx*dx+dz*dz>.142)continue
       best=offset
       near={trail,s}
     }
   }
   title(near?.trail.up?'Guide up to the crown':near?'Guide down to the pedestal':'')
 }
 function toggle(x,z,y,yaw){
   if(guide){release();return true}
   if(!near)return false
   const {s,trail}=near,last=trail.at(s)
   guide={s,trail,last,turn:diff(trail.aim(s)-yaw),ox:x-last.x,oy:y-last.y,oz:z-last.z,mix:1}
   return true
 }
 function move(dt,direction,fast,yaw,valid){
   if(!guide)return
   const a=guide,{trail}=a
   const prev=a.s,ds=Math.sign(direction)*dt*(fast?1.547:.917)
   const s=max(0,min(trail.d,prev+ds)),n=trail.at(s)
   // Ease from the approach point, without jumping to a different tread.
   const mix=a.mix*exp(-dt*7.2),turn=a.turn*exp(-dt*5.6)
   const x=n.x+mix*a.ox,y=n.y+mix*a.oy,z=n.z+mix*a.oz
   if(!valid(x,z)){release();return}
   const angle=diff(trail.aim(s)-trail.aim(prev))+a.turn-turn
   a.mix=mix;a.turn=turn;a.s=s;a.last=n
   if(ds&&(s===trail.d||s===0))release()
   return {x,y,z,yaw:yaw+angle,moved:abs(s-prev)}
 }
 return {update,toggle,move,release,get active(){return !!guide},
   state:()=>guide?{distance:guide.s,total:guide.trail.d,step:guide.last.step,steps:guide.trail.risers,up:guide.trail.up}:null}
}
})()

