'use strict'
;(()=>{
// The right rear grab and the polished lever on the outer skin move with
// different pins. Work in sprung body metres through both rotations.
window.CityTourHand=function(k){
 const leaf=window.CityTourerDoor?.rear
 if(!leaf||!window.CityHandSkin)return null
 const skin=window.CityHandSkin(k,1)
 const {group,mesh,hand:h,local,bind,place}=skin
 group.name='Rear passenger · right hand'
 mesh.name='Right hand · blue sleeve'
 const T=k.T,V=T.Vector3
 const {sin,cos,min,max,sqrt,hypot}=Math
 const ease=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
 const mix=(a,b,t)=>a+(b-a)*t
 const beta=.555,co=cos(beta),si=sin(beta)
 const fullY=.036/beta*(1-co)+.058*si,fullX=.036/beta*si+.058*co
 const width=[-.03185,-.00975,.0117,.0316],level=[0,.004,.001,-.007]
 const length=[.085,.090,.0855,.0685],spread=[-.0275,-.007,.0155,.033]
 // One unrolled knuckle chart per grip. Fold the pads around the
 // cylindrical pull. The fingernails inherit the same bend as the skin.
 let last=-1,wo=0,wu=0
 function chart(grip,outside){
   const key=outside?grip:2+grip
   if(last===key)return
   last=key
   const radius=outside?.0248:.0264
   const bar=(outside?.027:.032)+.051*(1-grip)
   wo=bar+fullX;wu=radius+fullY
   for(let i=h.start;i<h.handEnd;i++){
     const v=bind[i]
     if(v.a)continue
     const f=v.tip,id=v.id
     let x=v.x,o,u
     if(id>=0&&id<4){
       const L=length[id],s=spread[id],l=sqrt(L*L-s*s)
       const offset=f*(.8+.2*f),d=hypot(l,s*(.8+.4*f))
       // Separate the fingertips on approach, then rotate their cross
       // sections about individual axes into a parallel hook.
       x=width[id]+s*offset*mix(.154,.036,grip)+(v.x-width[id]-s*offset)*d/l
       const root=id===3?1-ease(.087,.275,f):0
       x+=.002*root
       const run=level[id]+L*f-bar+.003*root
       const a=max(0,run)/radius
       const depth=v.z-(.0104-.002*ease(.65,.96,f))+(outside?.007*ease(1.445,2.234,a):id===3?-.00072*ease(.15,.51,f):0)
       o=-min(0,run)-(radius+depth)*sin(a)
       u=(radius+depth)*cos(a)
       if(outside&&o<-.024){
         // Compress the back of the last joint in the narrow pocket.
         o=-.024+(o+.024)*.44
       }
     }else{
       const l=max(0,-v.y-.036),b=beta*max(0,min(1,-v.y/.036))
       const z=v.z-.022+.011*ease(-.067,-.006,v.y)
       o=bar+.036/beta*sin(b)+co*l-max(0,v.y)-z*sin(b)
       u=radius+.036/beta*(1-cos(b))+si*l+z*cos(b)
       if(id===4){
         const t=ease(.05,1,f),a=mix(.49,1.128,grip)*t
         const e=x+.045,g=u-.03
         x=-.045+e*cos(a)-g*sin(a)
         u=.03+e*sin(a)+g*cos(a)
         o+=mix(.012,outside?-.0083:-.0043,grip)*t
         if(outside){
           const arch=grip*ease(.19,.60,f)*(1-ease(.60,.96,f))
           x-=.006*arch;u-=.004*arch
         }
       }
     }
     const j=i*3
     local[j]=x;local[j+1]=-(o-wo)*co-(u-wu)*si;local[j+2]=-(o-wo)*si+(u-wu)*co
   }
 }
 const O=new V(),U=new V(),P=new V(),eye=new V(),right=new V(),front=new V()
 const free=new V(),aim=new V(),edge=new V(),inv=new T.Quaternion(),turn=new T.Quaternion()
 const {W,S,T:across,D,N}=h
 const yAxis=new V(0,1,0)
 mesh.geometry.boundingSphere.set(new V(.91,.904,.86),1.9)
 group.visible=false
 function pose(t,s,root,cam){
   const outer=t<.83
   if(s.doorSide!==1||!s.rearDoor||t<=-.64||t>=2.31||t>.625&&t<1.152){
     group.visible=false
     return
   }
   inv.copy(root.quaternion).invert()
   eye.copy(cam.position).sub(root.position).applyQuaternion(inv)
   right.set(1,0,0).applyQuaternion(cam.quaternion).applyQuaternion(inv);right.y=0;right.normalize()
   front.set(right.z,0,-right.x)
   const fraction=s.door,latch=s.latch,angle=leaf.angle(1,fraction)
   const reach=outer?ease(-.64,-.168,t)*(1-ease(.365,.626,t)):
     ease(1.152,1.385,t)*(1-ease(1.711,2.121,t))
   const grip=outer?ease(-.209,-.016,t)*(1-ease(.129,.204,t)):
     ease(1.365,1.458,t)*(1-ease(1.552,1.72,t))
   S.copy(eye).addScaledVector(right,outer?.125:.114).addScaledVector(front,outer?.067:.102)
   S.y-=outer?.33:.217
   chart(grip,outer)
   if(outer){
     P.fromArray(leaf.handle(1,fraction,latch));P.y+=.0045
     const yaw=mix(angle+Math.asin(.042/.074)*latch,-.65,ease(.147,.329,t))
     O.set(cos(yaw),0,-sin(yaw))
     U.set(0,1,0);P.addScaledVector(O,.0015)
   }else{
     // Grab the satin rail, 84 mm higher and farther forward than
     // the marked armrest anchor, where the actual bar rakes upward.
     P.fromArray(leaf.point(1,fraction,.687,.711,.623))
     turn.setFromAxisAngle(yAxis,angle)
     U.set(0,.837,.547).normalize().applyQuaternion(turn)
     O.set(-.997,.0448,-.0685).applyQuaternion(turn)
     O.addScaledVector(U,-O.dot(U)).normalize()
     const roll=.775
     aim.copy(O)
     O.multiplyScalar(cos(roll)).addScaledVector(U,-sin(roll))
     U.multiplyScalar(cos(roll)).addScaledVector(aim,sin(roll))
   }
   across.crossVectors(U,O)
   D.copy(O).multiplyScalar(-co).addScaledVector(U,-si)
   N.copy(O).multiplyScalar(-si).addScaledVector(U,co)
   // Withdraw above the bar so the fingers clear before the wrist.
   const lift=(outer?.041:.019)*(1-ease(.03,.59,grip))
   W.copy(P).addScaledVector(O,wo).addScaledVector(U,wu+lift)
   if(outer){
     const clear=ease(.151,.373,t)
     edge.set(1.539,.858,1.112)
     W.lerp(edge,clear)
     free.copy(eye).addScaledVector(right,.234).addScaledVector(front,.204);free.y-=.542
   }else{
     const up=ease(1.16,1.28,t)
     const tuck=.033*(1-ease(1.161,1.224,t))
     free.set(max(.457,eye.x+.104+.08*up-tuck),.562+.038*up,.698+.008*up)
   }
   W.lerp(free,1-reach)
   if(!outer){
     const u=ease(1.725,1.919,t)
     if(u>0){
       const rest=ease(1.96,2.19,t)
       aim.set(.4+.093*rest,-.027-.298*rest,-.88+.18*rest).normalize()
       aim.lerp(D,1-u).normalize()
       turn.setFromUnitVectors(D,aim)
       D.copy(aim);N.applyQuaternion(turn);across.applyQuaternion(turn)
     }
   }
   if(outer)place(1,.09,-.76)
   else{
     aim.subVectors(W,S).normalize()
     const {x,y,z}=aim,r=max(.0001,hypot(x,z))
     const a=-.49-1.24*(1-ease(1.169,1.287,t))+.178*ease(1.23,1.46,t)-.671*ease(1.637,1.94,t)
     place((y*x*cos(a)-z*sin(a))/r,-r*cos(a),(y*z*cos(a)+x*sin(a))/r)
   }
   group.visible=true
 }
 function dismiss(){group.visible=false;group.removeFromParent()}
 return {group,pose,dismiss,dispose:skin.dispose}
}
})()
