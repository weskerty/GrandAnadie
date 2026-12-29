// Library forecourt in Bryant Park. This part uses the elongated park
// frame from library.js, with +z east toward the rear of the library.
// Survey layout and profiles in research/bryant.md.
;(()=>{
'use strict'
const {abs,cos,sin,PI,min,max}=Math
const top=1.038,base=.042,rise=top-base,front=-64.4,back=-43.89
const flight=1.92,lip=front-flight,half=58,run=11.68,ramps=53.53,rail=1.377
const breaks=[[-55,-52.06],[-51.1,-46.52],[-41.61,-35.72],[-8.19,8.19],[35.72,41.61],[46.52,51.1],[52.06,55]]
const climb=s=>base+rise*min(1,max(0,s))
const steps=s=>base+rise*min(1,max(0,(s+flight/12)/flight))
const stair=a=>a<8.19||a>35.72&&a<41.61||a>46.52&&a<51.10
function walk(x,z,h){
 const a=abs(x)
 if(a>half+flight||z>back||z<front-run)return null
 if(z>=front){
   if(a>half)return steps(half+flight-a)
   return window.BryantGrill?.walk(x,z,top,h)??top
 }
 if(abs(a-ramps)<rail)return climb((z-front+run)/run)
 if(z>=lip&&stair(a))return steps(z-lip)
 return null
}
function block(x,z,h){
 const a=abs(x)
 if(a>half-.16&&a<half+flight+.11&&(abs(z-front)<.219||abs(z-back)<.208))return true
 if(z<front-run-.1||a>half+.24||z>back+.1)return false
 if(z>=front){
   if(window.BryantGrill?.block(x,z,h))return true
   if(z> -43.95)return true
 }
 if(z<front+.2&&z>lip-.15){
   if(!stair(a)&&abs(a-ramps)>rail&&z>=front-.235)return true
   if(abs(a-8.19)<.113||abs(a-35.72)<.146||abs(a-41.61)<.146||abs(a-46.52)<.146||abs(a-51.1)<.146)return true
 }
 if(z<front+.23&&abs(abs(a-ramps)-rail)<.143)return true
 return false
}
function build(k,kit,lod){
 const {box:B,rod:R,group:G,T}=k,{paving,face,texture}=kit
 const near=lod===0,tau=PI*2,stone=0xafa798,coping=0xc9bfad,dark=0x222e29,granite=0x877e71,halfZ=(back-front)*.5,mid=(back+front)*.5,trim=0x49524b
 if(lod===2){
   B(0,.534,mid,116,1.001,back-front,stone)
   return
 }
 const rnd=k.rng(1248)
 function clay(c){
   c.fillStyle='#544842';c.fillRect(0,0,512,512)
   for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
     const x=32*i+(j&1?16:0),y=j*16,v=rnd()*26
     c.fillStyle='rgb('+(129+v|0)+','+(84+v|0)+','+(66+v|0)+')'
     c.fillRect(x+.61,y+.603,30.846,14.85)
     c.fillStyle='#f5ceb735';c.fillRect(x+1,y+1,29.75,.941)
     c.fillStyle='#20101542';c.fillRect(x+.81,y+.44,.48,15.01)
   }
 }
 // Local ochre flecks and dark inclusions share the brick grain.
 function speckle(pixels){
   for(let i=0;i<pixels.length;i+=4){
     const u=rnd()-.5,v=8*u+95*(u*u*u)
     pixels[i]+=v;pixels[i+1]+=v*.89;pixels[i+2]+=v*.73
   }
 }
 const setting=!near?granite:k.paintedSurface?k.paintedSurface(kit.cache,'bryant-cross-hatched',512,512,clay,speckle,.94):
   texture('bryant-cross-hatched',512,512,clay,{roughness:.94},true)
 if(near){setting.map.wrapS=setting.map.wrapT=T.RepeatWrapping;setting.map.repeat.set(.29,.29)}
 B(0,.496,mid,116,.943,back-front,granite)
 // Deep-set flags and the thin running-bond strips meet edge to edge.
 const courses=[-58,-55.16,-54.64,-41.81,-41.29,-36.04,-35.52,-9.2,-8.68,8.68,9.2,35.52,36.04,41.29,41.81,54.64,55.16,58]
 for(let j=1;j<courses.length;j++){
   const lo=courses[j-1],hi=courses[j]
   B((lo+hi)*.5,top-.038,mid,hi-lo,.076,back-front,j%2?paving:setting)
 }
 for(const z of [front+.434,-60.96,-47.162]){
   if(near)B(0,top+.006,z,115.9,.011,.221,setting)
 }
 // Treads rise towards +z. Stone risers continue into the concealed base.
 function stairRun(x,z,ang,w,rails){
   G(x,0,z,ang,()=>{
     for(let j=0;j<6;j++){
       const h=base+rise*(j+1)/6,l=flight/6,t=(j+.5)*l-flight
       B(0,h*.5,t,w,h,l-.002,j&1?0xb4ab9c:0xafa89b)
       if(near){
         // A 7 mm proud nosing separates the exposed return from the tread.
         B(0,h-.011,t-.163,w-.026,.036,.037,coping)
         B(0,h-.047,t-.159,w,.018,.012,granite)
       }
     }
     if(near&&rails)for(const s of [-1,1]){
       const x=s*w*.5
       for(let j=0;j<=3;j++){
         const f=j/3,u=-flight*(1-f)+.057
         const h=base+rise*f
         R(x,h-.054,u,x,h+.992,u,.027,dark,7)
       }
       R(x,base+.981,-flight-.019,x,top+.993,.058,.033,trim,8)
     }
   })
 }
 for(const [a,b] of breaks)if(b-a>3)stairRun((a+b)*.5,front,0,b-a,true)
 for(const s of [-1,1]){
   stairRun(half*s,mid,-PI*.5*s,back-front-.39,false)
   // Return the retaining wall along the stair ends. The progressively
   // lower stones keep a legible edge on approach from 40th and 42nd.
   for(const end of [front+.084,back-.085]){
     for(let j=0;j<3;j++){
       const x=(half+(j+.5)*flight/3)*s,h=top+.107-rise*j/3
       B(x,h*.5,end,flight/3-.001,h,.224,stone)
       if(near){
         B(x,h,end,flight/3-.005,.071,.262,coping)
         B(x,h-.049,end-.002,flight/3-.006,.022,.235,granite)
       }
     }
   }
   const x=ramps*s,angle=Math.atan(rise/run),L=Math.hypot(run,rise)
   B(x,(base+top)*.5-.053,front-run*.5,2*rail,.106,L,paving,0,-angle)
   for(const p of [-1,1]){
     const u=x+p*rail
     B(u,(base+top)*.5-.444,front-run*.5,.175,1.005,L-.026,stone,0,-angle)
     B(u,(base+top)*.5+.051,front-run*.5,.186,.043,L,coping,0,-angle)
     if(!near)continue
     R(u,base+.95,front-run,u,top+.95,front,.038,dark,8)
     R(u,base+.483,front-run,u,top+.483,front,.018,trim,6)
     for(let j=0;j<9;j++){
       const f=(j+.14)/8.28,h=base+rise*f,z=front-run+run*f
       R(u,h+.065,z,u,h+.941,z,.024,trim,7)
     }
   }
 }
 // Low stone retaining courses with a dark painted rail between entrances.
 let start=-half
 for(const [a,b] of [...breaks,[half,half]]){
   const x=(a+start)*.5,w=a-start
   if(w>.21){
     B(x,.578,front-.088,w,1.124,.198,stone)
     B(x,1.14,front-.092,w+.023,.086,.286,coping)
     B(x,.116,front-.117,w,.14,.239,granite)
     if(near){
       for(let j=0,n=Math.max(1,Math.round(w/2.42));j<=n;j++){
         const xx=start+.118+(w-.236)*j/n
         B(xx,.607,front-.142,.212,1.039,.164,0xbeb6a8)
         R(xx,1.18,front-.05,xx,1.94,front-.05,.031,dark,6)
         B(xx,1.969,front-.05,.092,.058,.092,dark)
       }
       for(const [y,r] of [[1.318,.017],[1.877,.029]])R(start+.06,y,front-.05,a-.06,y,front-.05,r,dark,7)
       for(let j=0,n=Math.round(w/.155);j<n;j++)B(start+(j+.5)*w/n,1.603,front-.05,.019,.573,.018,dark)
     }
   }
   start=b
 }
}
window.BryantTerrace={build,walk,block,top}
})()
