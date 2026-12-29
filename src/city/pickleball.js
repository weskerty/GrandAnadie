// Summer recreation on the Wollman Rink platform. Court origins and
// playing surfaces are shared with districts/parkSouth.js. Axes below
// are metres along the net and along the court. See research/wollman.md.
;(()=>{
'use strict'
const {PI,abs,min,max,cos,sin,hypot,atan2,sqrt}=Math
const gravity=9.81,radius=.037,grip=.213,turn=78*PI/180
const zones=[[-.5,-16.5,6],[-3.75,0,5],[-11,16.5,3]]
const clamp=(x,l=0,h=1)=>max(l,min(h,x))
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const mod=(n,d)=>n-d*Math.floor(n/d)
function frame(site,row,lane){
 const [cx,cz,n]=zones[row],u=cx+(lane-(n-1)*.5)*8
 const [x,z]=site.toWorld(-101+cos(turn)*u-sin(turn)*cz,155+sin(turn)*u+cos(turn)*cz)
 const a=site.b.ry-turn,C=cos(a),S=sin(a)
 return {x,z,C,S,a,xy:(u,v)=>[x+u*C+v*S,z-u*S+v*C]}
}
// The wrist follows an underhand arc. At the strike, the forearm aims
// across the paddle face. The raised outside edge lifts a bouncing ball.
// The very same target locates the ball ends and the fingers in the rig.
function stroke(o,age,shot,time=0){
 const {hand:r,scale:h,delay=0}=o
 const blink=sin(3.82*time+delay),sway=sin(2.3*time+delay)
 const swing=smooth(-.39,-.055,age)*(1-smooth(.16,.555,age))
 const prepare=smooth(-.482,-.232,age)*(1-smooth(-.192,0,age))
 const follow=smooth(0,.219,age)*(1-smooth(.222,.65,age))
 const contact=smooth(-.29,-.091,age)*(1-smooth(.071,.354,age))
 const low=shot.ground?1:0,cut=shot.cut
 const drive=age*Math.exp(-88*age*age)
 const rest=1-smooth(-.48,-.11,age)*(1-smooth(.139,.68,age))
 const waiting=sin(1.611*time+delay*1.71)
 const hz=.788-.062*low*contact+.033*follow+.026*(1-swing)*blink+.031*rest*waiting
 const lift=.373-.17*swing-.056*low*contact-.064*prepare+.151*follow+.935*drive+
   rest*(.056*waiting+.061*blink-.087)
 const span=.128+(.232+.027*cut)*swing+.182*prepare-.214*follow+.091*rest*sway-.812*drive
 const depth=.452-.212*prepare-.044*follow-.052*(1-swing)+2.34*drive+.034*rest*waiting
 const roll=1.21-(1.384+.481*low)*swing-1.134*prepare+.34*follow+.103*(1-swing)*sway+
   3.88*drive+rest*(.45*sway+.29*waiting-.388)
 const angle=r*(.045*cut*contact-.413*prepare+.51*follow+rest*.24*blink-3.34*drive)
 const loft=.118+.235*low*contact+.285*prepare-.206*follow
 const nx=sin(angle)*cos(loft),ny=sin(loft),nz=cos(angle)*cos(loft)
 const ax=r*cos(roll)*cos(angle)-sin(roll)*sin(angle)*sin(loft)
 const ay=sin(roll)*cos(loft)
 const az=-r*cos(roll)*sin(angle)-sin(roll)*cos(angle)*sin(loft)
 const x=r*h*span,y=h*(hz+lift),z=h*depth
 return {x,y,z,ax,ay,az,nx,ny,nz,contact,swing,prepare,follow,hz,
   face:[x+ax*grip,y+ay*grip,z+az*grip],
   ball:[x+ax*grip+nx*(radius+.008),y+ay*grip+ny*(radius+.008),z+az*grip+nz*(radius+.008)]}
}
// Each rally alternates ends. Deeper strokes strike the court once.
// Solve the approach and rebound, then fit horizontal speed through both
// endpoints and through the same contact point on each player's paddle.
function flight(a,b,arc){
 const p=a.contact,q=b.contact
 const dx=q[0]-p[0],dz=q[2]-p[2],travel=hypot(dx,dz)
 const bounce=b.ground
 const T=bounce?1.036+.105*arc+.051*max(0,.8-p[1]):.433+.062*arc+.049*max(0,travel-5)
 const H=bounce?radius:q[1],V=(H-p[1])/T+gravity*T*.5
 const rebound=(gravity*T-V)*.643
 const second=bounce?(rebound-sqrt(max(0,rebound**2-2*gravity*(q[1]-radius))))/gravity:0
 const roll=.785,run=T+second*roll
 const point=t=>{
   const after=t>T
   const u=(after?T+roll*(t-T):t)/run
   const h=after?radius+(t-T)*(rebound-.5*gravity*(t-T)):p[1]+t*(V-.5*gravity*t)
   return [p[0]+dx*u,h,p[2]+dz*u]
 }
 const cross=-p[2]/dz*run,net=point(cross)
 return {duration:T+second,point,bounce:bounce?point(T):null,net,T,pace:travel/run,clear:net[1]-(.895+.018*abs(net[0]))-radius}
}
const wardrobe=[0xeeeeeb,0x205574,0x932b31,0x244b3d,0x427e90,0xede0ca,0xcca770,0x442f54,0xd55832,0x71866b,0x1c344e]
function game(k,create,site,row,lane,doubles,seed,offset){
 const space=frame(site,row,lane),teams=[],rand=k.rng(seed)
 const count=doubles?4:2,n=16
 for(let j=0;j<count;j++){
   const type=6+((seed+j+(j===3?1:0))&1)
   const o=create((seed*831+j*2291)>>>0,type)
   const f=j%2?-1:1,wing=doubles?(j<2?-1:1):0
   // Leave each player a full stride of lateral clearance.
   const u=wing*1.245+(rand()-.5)*.28
   const depth=doubles?2.86+.13*rand():4.33+.74*rand()
   Object.assign(o,{f,u,depth,hand:j===2||j===0&&seed%3===1?-1:1,platform:.063,space,athlete:true,rest:true,wing,dir:space.a+(f<0?PI:0),putAway:true,flatCourt:true,fadeFar:82})
   const tone=new k.T.Color(wardrobe[(seed+3*j)%wardrobe.length])
   o.colors.set([tone.r,tone.g,tone.b],8)
   o.colors[11]=1;o.colors[27]=1
   o.scale=clamp(o.scale,.914,1.026)
   teams.push(o)
 }
 const rally=[]
 for(let i=0;i<n;i++){
   const j=(i+seed)%16
   const player=teams[(i%2)+(doubles&&((0x8b66>>j)&1)?2:0)]
   const shot={player,cut:rand()*2-1,ground:!doubles||((0x1249>>j)&1)!==0}
   const [du,h,dv]=stroke(player,0,shot,0).ball
   // Lateral weight transfer is shared by planted shoes, body and ball.
   shot.bias=(rand()*2-1)*(doubles?.17:.262)
   shot.contact=[player.u+shot.bias+du*player.f,h,(-player.depth+dv)*player.f]
   rally.push(shot)
 }
 let length=0,minClear=Infinity
 for(let i=0;i<n;i++){
   const a=rally[i],b=rally[(i+1)%n]
   let arc=.21+.51*rand()
   let track=flight(a,b,arc)
   for(let j=0;j<10&&(track.clear<.115||abs(track.point(track.duration)[1]-b.contact[1])>1e-5);j++)
     track=flight(a,b,arc+=.19)
   a.track=track;a.at=length
   length+=track.duration;minClear=min(minClear,track.clear)
 }
 function sample(time){
   const phase=mod(time+offset,length)
   let i=0
   while(i+1<n&&rally[i+1].at<=phase)i++
   const a=rally[i],age=phase-a.at
   const ball=a.track.point(age)
   const [x,z]=space.xy(ball[0],ball[2])
   const height=k.height(x,z)+.063+ball[1]
   for(const o of teams){
     let best=null,d=99
     for(const shot of rally)if(shot.player===o){
       const t=mod(phase-shot.at+.5*length,length)-.5*length
       if(abs(t)<abs(d)){d=t;best=shot}
     }
     const slide=smooth(-.72,-.091,d)*(1-smooth(.085,.71,d))
     o.age=d;o.shot=best
     o.side=best.bias*slide+(1-slide)*(.084*sin(time*2.1+o.delay)+.062*sin(time*3.78+o.id))
     ;[o.x,o.z]=space.xy(o.u+o.side,-o.f*o.depth)
     o.action=stroke(o,d,best,time)
     o.lookAt=atan2(o.f*(ball[0]-o.u-o.side),max(.64,o.f*ball[2]+o.depth))
     o.watch=atan2(1.471*o.scale-ball[1],hypot(ball[0]-o.u,ball[2]+o.f*o.depth))
   }
   return [x,height,z,ball[1]]
 }
 return {space,teams,rally,length,minClear,sample,offset}
}


// Local ball centre under the spare hand. Lift to chest height, then
// press down for 85 ms. Match the release speed to a bounce at -0.39 s.
// The controller reads this same curve up to release at age -0.64.
function gather(age){
 const lift=smooth(-1.127,-.725,age)
 const drive=clamp((age+.725)/.085),push=.0425*(drive*drive-1)
 return [.116+.74246*push-.223*(1-lift),1.193-3.39775*push-.217*(1-lift),
   .466+.1314*push-.071*(1-lift)]
}
const returnShot={ground:true,cut:0}
function opponent(k,create,site,row,lane){
 const space=frame(site,row,lane),o=create(6823914,6)
 o.rival={row,lane,last:-Infinity,split:-Infinity,gather:null,left:{s:-1},right:{s:1}}
 Object.assign(o,{space,dir:space.a,platform:.063,flatCourt:true,athlete:true,rest:true,putAway:true,
    hand:1,f:1,side:0,scale:1,width:.987,build:.993,shoulder:1,shot:returnShot,fadeFar:64})
 // Rust jersey, navy shorts and chalk trainers against the blue pad.
 const c=new k.T.Color()
 for(const [channel,hex] of [[8,0xc44b30],[12,0x172b40],[16,0xece5d5],[24,0xefe6cc]]){
   c.setHex(hex);o.colors.set([c.r,c.g,c.b],channel)
 }
 return o
}
// Place the centre of the stance phase under the passing hip. Keep
// that world-space shoe fixed through support, then arc it to the
// next placement with zero horizontal speed at lift and landing.
// Advance here, including when the player looks away from the court.
function footwork(q,u,v,du,dv,t,speed,action,reset){
 const run=smooth(.48,4.48,speed),period=.392-.093*run
 const share=min(.542,.292/(max(.2,speed)*period))
 const active=smooth(.047,.441,speed)
 const start=reset||!q.running
 if(start)q.phase=share*.5+(du>0?.5:0)
 else q.phase=mod(q.phase+(t-q.last)/period,1)
 q.running=active>0
 const width=.202+.055*active+.059*run+.014*action.contact+.026*q.air
 const stagger=.092+.041*action.prepare-.046*run
 for(let i=0;i<2;i++){
   const p=i?q.right:q.left,s=p.s
   const cycle=active?mod(q.phase+i*.5+share*.5,1):0
   const f=clamp((cycle-share)/(1-share)),swing=smooth(0,1,f)
   const support=cycle<share||f>.974
   const lead=period*(share*.5-cycle+swing)
   const x=u+s*width+du*lead,z=v-s*stagger+dv*lead
   if(!reset&&p.plant&&!support){
     const correction=start?.335:.128
     p.dx=clamp(p.u-x+du*period*swing,-correction,correction)
     p.dz=clamp(p.v-z+dv*period*swing,-correction,correction)
   }
   // End the take-off correction before a landing wraps the cycle.
   if(reset||support){p.dx=p.dz=0}
   const lift=support?0:(.042+.074*run)*sin(PI*f)*active
   const planted=p.lift<.0015&&lift<.0015
   if(reset||active&&!planted||q.air>.21){
     p.u=x+p.dx*(1-swing);p.v=z+p.dz*(1-swing)
   }
   p.plant=support
   p.x=s*max(.078,s*(p.u-u));p.z=p.v-v
   p.lift=lift
   p.push=i?.174*action.follow*(1-active):0
 }
}
// Never retain or modify the borrowed controller state. Keep the actor's
// root exactly on u,v, including weight shifts, misses and full sprints.
function play(o,state){
 const q=o.rival,{u,v,ball,t,gesture}=state,age=clamp(state.age,-5,5)
 const du=state.du||0,dv=state.dv||0,speed=hypot(du,dv)
 const dt=t-q.last,reset=dt<0||dt>.28||hypot(u-q.u,v-q.v)>.21+dt*5.3
 const next=age<-.29&&!state.feed&&gesture==='play'
 if(reset||gesture!==q.gesture){q.since=t;q.gesture=gesture}
 if(reset)q.split=-Infinity
 if(next&&(!q.incoming||age<q.age-.24||reset))q.split=t
 q.incoming=next
 const phase=t-q.since,split=t-q.split
 const failed=state.miss&&gesture!=='ready'
 const miss=failed?smooth(-.32,-.048,age)*(1-smooth(.17,.68,age)):0
 const a=o.action=stroke(o,age-.104*miss,returnShot,t)
 const atRest=1-a.swing,still=1-smooth(.6,2.42,speed)
 // During the 800 ms ready beat, finish acknowledging the previous
 // point and present the cupped hand before the ball appears.
 const ready=gesture==='ready'&&!state.feed&&age>.61
 const feed=state.feed?1-smooth(-.625,-.264,age):ready?smooth(.37,.744,phase):0
 const settle=smooth(0,.249,phase)
 const wave=gesture==='bye'?settle:ready?
   smooth(.04,.192,phase)*(1-smooth(.25,.55,phase)):0
 const cheer=gesture==='win'?settle*(1-smooth(.524,1.21,phase)):0
 const loss=gesture==='lose'?settle*(1-smooth(.536,1.28,phase)):0
 const blend=reset?1:1-Math.exp(-dt*17)
 q.wave=reset?wave:q.wave+(wave-q.wave)*blend
 q.cheer=reset?cheer:q.cheer+(cheer-q.cheer)*blend
 q.loss=reset?loss:q.loss+(loss-q.loss)*blend
 q.hello=q.wave*atRest*(1-feed)
 q.pump=q.cheer*atRest*(1-feed)
 q.dip=q.loss*atRest*(1-feed)
 q.palm=feed
 q.sweep=sin(t*14.2)*q.hello
 const hop=still*atRest
 q.air=hop*sin(PI*smooth(.087,.238,split))
 const bend=hop*(sin(PI*smooth(0,.148,split))+.76*sin(PI*smooth(.183,.411,split)))
 const run=smooth(.39,4.6,speed)
 const height=.047*q.air-.043*bend+atRest*(.039*q.hello+.028*q.pump-.029*q.dip-.057*run)-.041*a.follow*smooth(.26,1.75,speed)
 a.hz+=height
 // Open a lane for the dribble and soften the ready position during
 // point gestures. No offset survives a serve or return at contact.
 const dx=.187*feed+.072*q.hello,dz=-.079*feed-.046*q.hello
 const dy=height-.082*q.hello-.054*q.dip
 a.x+=dx;a.y+=dy;a.z+=dz
 a.face[0]+=dx;a.face[1]+=dy;a.face[2]+=dz
 a.ball[0]+=dx;a.ball[1]+=dy;a.ball[2]+=dz
 if(feed){
   const p=q.gather=gather(ready?-2:age)
   // The fingers finish the downward press after the ball separates.
   const s=ready?0:clamp((age+.64)/.067),follow=.067*s*(1-.5*s)
   p[0]+=.74246*follow;p[1]-=3.39775*follow;p[2]+=.1314*follow
 }
 q.turn=atRest*(.037*du-.092*q.hello+.06*q.pump+.067*feed)
 q.lean=atRest*(.042*run+.094*q.dip-.084*q.hello-.083*q.pump)+.056*miss
 q.roll=atRest*(-.033*du+.069*q.pump)-.051*miss
 footwork(q,u,v,du,dv,t,speed,a,reset)
 o.u=u;o.depth=-v;o.age=age
 o.x=o.space.x+o.space.C*u+o.space.S*v
 o.z=o.space.z-o.space.S*u+o.space.C*v
 const follow=1-max(q.hello,q.pump,q.dip)
 const held=state.feed&&age<=-.64?q.gather:null
 const x=held?held[0]:ball?ball[0]-u:0,z=held?held[2]:ball?ball[2]-v:8
 const look=follow*atan2(x,max(.41,z)),watch=follow*atan2(1.47-(held?.[1]??ball?.[1]??1.4),max(.32,hypot(x,z)))+
   .506*q.dip-.13*q.pump+.135*q.hello*sin(t*7)
 o.lookAt=reset?look:o.lookAt+(look-o.lookAt)*blend
 o.watch=reset?watch:o.watch+(watch-o.watch)*blend
 q.u=u;q.v=v;q.last=t;q.age=age
}

// Reuse the ordinary visitors' skin, clothing, contact shadows and shared
// pose texture. Solve elbows from the grip and knees from planted shoes.
function rig(T,data){
 const bones=Array.from({length:17},()=>new T.Matrix4())
 const V=()=>new T.Vector3()
 const axis=V(),along=V(),bend=V(),hinge=V(),from=V(),to=V(),pin=V(),goal=V()
 const X=V(),Y=V(),Z=V(),hand=V(),origin=V(),e=new T.Euler(),down=new T.Vector3(0,-1,0)
 const rot=new T.Quaternion(),root=new T.Matrix4(),blade=new T.Matrix4()
 const checks={extension:0,loss:0,knee:0,wrist:0,palm:0}
 function bind(i,x,y,p,w,h,d){
   const m=bones[i].scale(axis.set(w,h,d)),r=m.elements
   r[12]=p.x-r[0]*x-r[4]*y
   r[13]=p.y-r[1]*x-r[5]*y
   r[14]=p.z-r[2]*x-r[6]*y
 }
 function aim(i,x,y,a,b,w,d,rest){
   along.subVectors(b,a)
   const h=along.length()
   rot.setFromUnitVectors(down,along.multiplyScalar(1/h))
   bones[i].makeRotationFromQuaternion(rot)
   bind(i,x,y,a,w,h/rest,d)
 }
 function body(i,x,y,p,w,h,pitch,yaw=0,roll=0){
   bones[i].makeRotationFromEuler(e.set(pitch,yaw,roll,'YXZ'))
   bind(i,x,y,p,w,h,h)
 }
 function hingePoint(a,b,d1,d2,px,py,pz,part){
   along.subVectors(b,a)
   const len=along.length(),scale=max(1,len/(d1+d2))
   checks.extension=max(checks.extension,scale);checks[part]=max(checks[part],scale)
   along.multiplyScalar(1/len)
   const reach=(len*len+(d1*d1-d2*d2)*scale*scale)/max(2*len,1e-5)
   bend.set(px,py,pz).addScaledVector(along,-bend.dot(along)).normalize()
   hinge.copy(a).addScaledVector(along,reach).addScaledVector(bend,sqrt(max(0,d1*d1*scale*scale-reach*reach)))
 }
 function pose(o,t,slot,alpha,bat,idx){
   const {hand:r,f,scale:h,width:w,side,action:a,ground}=o
   const q=o.rival
   const pulse=sin(4.12*(q?q.last:t)+o.delay)
   const turn=r*(-.064*a.swing+.316*a.prepare-.382*a.follow)-.122*r*pulse*(1-a.swing)+.114*o.lookAt*(1-a.swing)+(q?q.turn:0)
   const lean=.167+.126*a.contact+.04*a.prepare+.02*pulse+(q?q.lean:0)
   const off=slot*288
   root.makeRotationY(o.dir).setPosition(o.x,ground,o.z)
   // Rotate the back hip and shoulder away from the net in preparation.
   body(0,0,.924,pin.set(0,h*a.hz,-.034),w,h,-.056,turn*.39,.033*pulse)
   body(1,0,1.076,pin.set(0,1.076,0).applyMatrix4(bones[0]),w,h,lean,turn,-.124*r*a.contact+.031*r*a.follow+(q?q.roll:0))
   body(2,0,1.505,pin.set(0,1.505,0).applyMatrix4(bones[1]),w,h,clamp(o.watch*.77,-.148,.805),clamp(o.lookAt,-.671,.671))
   // Face and grip share a frame. Keep the edge square to the ball at
   // each hit. A following foot clears the surface on weight transfer.
   Y.set(a.ax,a.ay,a.az)
   Z.set(a.nx,a.ny,a.nz)
   X.crossVectors(Y,Z).normalize()
   blade.makeBasis(X,Y,Z).setPosition(a.face[0],a.face[1],a.face[2])
   blade.premultiply(root)
   bat.setMatrixAt(idx,blade)
   for(let s=-1;s<=1;s+=2){
     const b=s<0?3:10,x=.094*s
     const shift=side*f,lead=shift*s>0
     const slide=(lead?.78:.31)*shift
     const move=abs(shift)>.015?sin(PI*smooth(0,.148,abs(shift))):0
     const shoe=q&&(s<0?q.left:q.right)
     const heel=shoe?shoe.lift+.047*q.air:.036*move*(lead?1:.33)
     from.set(x,.924,0).applyMatrix4(bones[0])
     if(shoe){
       to.set(shoe.x,.068+heel+.148*shoe.push,shoe.z+.049*shoe.push)
       // Protect the knee at a reversal faster than a support change.
       const reach=.856**2-(to.y-from.y)**2,u=to.x-from.x,v=to.z-from.z
       if(u*u+v*v>reach){
         const gain=sqrt(max(0,reach)/(u*u+v*v))
         to.x=from.x+u*gain;to.z=from.z+v*gain
       }
     }else to.set(.201*s*w+slide-shift,.064*h+heel+.004,-s*r*(.092+.039*a.prepare))
     hingePoint(from,to,.43*h,.43*h,s*.236,0,1,'knee')
     aim(b,x,.924,from,hinge,w,h,.43);aim(b+1,x,.494,hinge,to,w,h,.43)
     body(b+2,x,.064,to,w,h,(shoe?shoe.push:0)-heel*.671,s*.16)
     const sx=.17727*s,sideX=sx+.026*s
     from.set(sx,1.43,0).applyMatrix4(bones[1])
     if(s===r){
       hand.set(a.x,a.y,a.z)
       if(q){
         // Across the curled fingers, with the thumb towards the head.
         // Wrist roll follows the actual handle through the backswing.
         Y.set(-a.nx,-a.ny,-a.nz);Z.set(a.ax,a.ay,a.az);X.crossVectors(Y,Z)
         Y.addScaledVector(X,-.382*a.contact+.185*a.follow-.16*a.prepare).addScaledVector(Z,-.77*a.prepare-.288*a.contact+.638*a.follow).normalize()
         X.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y)
         to.copy(hand).addScaledVector(Y,.087).addScaledVector(X,.039*w)
       }else{
         along.set(s*.58,.084-.43*a.ay,.762).normalize()
         to.copy(hand).addScaledVector(along,-.079*h)
       }
     }else{
       to.set(s*(.107+.226*a.swing+.091*a.prepare)*h,(1.123+.058*pulse+.092*a.follow)*h,(.452-.283*a.prepare-.127*a.swing)*h)
       if(q){
         to.lerp(axis.set(-.369+.108*q.sweep,1.561,.261),q.hello)
         to.lerp(axis.set(-.283,1.463,.288),q.pump)
         to.lerp(axis.set(-.328,.991,.248),q.dip)
         if(q.palm){
           const p=q.gather
           to.lerp(axis.set(p[0]-.055,p[1]+.054,p[2]-.05671),q.palm)
         }
         axis.set(.025,.035,.078)
         axis.lerp(pin.set(.041*q.sweep,.079,.013),q.hello)
         axis.lerp(pin.set(.044,.052,.027),q.pump)
         axis.lerp(pin.set(.055,0,.05671),q.palm)
         hand.copy(to).addScaledVector(axis.normalize(),.079)
       }else hand.copy(to).add(axis.set(-s*.025,.035,.078).multiplyScalar(h))
     }
     hingePoint(from,to,.253*h,.271*h,s*.59,-.85,-.697,s===r?'wrist':'palm')
     aim(b+3,sx,1.43,from,hinge,w,h,.253)
     aim(b+4,sideX,1.177,hinge,to,w,h,.271)
     if(q&&s===r){
       bones[b+5].makeBasis(X,Y,Z);bind(b+5,sideX,.906,to,w,h,h)
     }else aim(b+5,sideX,.906,to,hand,w,h,.079)
     if(q&&q.palm&&s<0){
       // Turn the fingers over the ball rather than spearing its centre.
       const m=bones[b+5]
       X.setFromMatrixColumn(m,0).normalize().lerp(down,q.palm)
       Y.subVectors(to,hand).normalize()
       Z.crossVectors(X,Y).normalize();X.crossVectors(Y,Z)
       m.makeBasis(X,Y,Z);bind(b+5,sideX,.906,to,w,h,h)
     }
     bones[b+6].copy(bones[b+5])
     if(s===r){
       pin.set(q?sideX-.039:sideX,q?.819:.827,0).applyMatrix4(bones[b+5])
       checks.loss=max(checks.loss,pin.distanceTo(hand))
     }
   }
   for(let j=0;j<17;j++){
     const a=bones[j].premultiply(root).elements,i=off+j*12
     data[i]=a[0];data[i+1]=a[4];data[i+2]=a[8];data[i+3]=a[12]
     data[i+4]=a[1];data[i+5]=a[5];data[i+6]=a[9];data[i+7]=a[13]
     data[i+8]=a[2];data[i+9]=a[6];data[i+10]=a[10];data[i+11]=a[14]
   }
   data.set(o.colors,off+204)
   data[off+207]=1.077
   const i=off+252
   data[i]=o.x;data[i+1]=h;data[i+2]=o.z;data[i+3]=alpha
   function mark(n,b,x,y,z){
     pin.set(x,y,z).applyMatrix4(bones[b])
     data[i+4*n]=pin.x-o.x;data[i+4*n+1]=pin.y-ground
     data[i+4*n+2]=pin.z-o.z;data[i+4*n+3]=0
   }
   mark(1,2,0,1.649,.015)
   mark(2,5,-.094,.027,.017);mark(3,12,.094,.027,.017)
   mark(4,4,-.094,.494,0);mark(5,11,.094,.494,0)
   data[i+24]=ground;data[i+25]=o.slopeX||0;data[i+26]=o.slopeZ||0;data[i+27]=pulse*.39
   data[i+28]=o.build;data[i+29]=o.shoulder;data[i+30]=1;data[i+31]=3+4*(o.id%8)
   data[i+32]=(o.type%2)+2*(o.id%7);data[i+33]=.986;data[i+34]=1
   data[i+35]=5-smooth(.014,.107,abs(mod(t+o.delay,3.93)-1))
 }
 return {pose,checks}
}

// Rounded paddle with a pale edge protector, two-tone graphics, taped
// grip and a flared butt cap. The matrix origin is the sweet spot.
function paddle(T){
 const pos=[],rgb=[],idx=[],ink=new T.Color()
 function shape(pts,z,tone){
   const n=pts.length,b=pos.length/3
   ink.setHex(tone)
   for(const s of [-1,1])for(const [x,y] of pts){
     pos.push(x,y,s*z);rgb.push(ink.r,ink.g,ink.b)
   }
   for(let j=1;j<n-1;j++)idx.push(b,b+j+1,b+j,b+n,b+n+j,b+n+j+1)
   for(let j=0;j<n;j++){
     const i=b+j,t=b+(j+1)%n
     idx.push(i,t,i+n,i+n,t,t+n)
   }
 }
 const shell=[[-.027,-.143],[.027,-.143],[.085,-.096],[.1,-.066],[.1,.063],[.09,.095],[.069,.114],[.044,.121],[-.044,.121],[-.069,.114],[-.09,.095],[-.1,.063],[-.1,-.066],[-.085,-.096]]
 shape(shell,.008,0xe8dbc4)
 shape(shell.map(([x,y])=>[x*.91,y*.94]),.0095,0x162a36)
 shape([[-.087,-.053],[.086,.008],[.086,.028],[-.087,-.034]],.0101,0x358988)
 shape([[-.087,-.025],[.086,.037],[.086,.047],[-.087,-.015]],.0103,0xe7b53b)
 const grip=(w,y,top,c)=>shape([[-w,y],[w,y],[w,top],[-w,top]],w*.898,c)
 grip(.018,-.28,-.143,0x21242a)
 for(let i=0;i<9;i++)grip(.0187,-.269+i*.0144,-.264+i*.0144,0x414547)
 grip(.021,-.286,-.274,0x667a7d)
 grip(.020,-.157,-.149,0xe7bd65)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const layouts=[[0,1,false,28,2.341],[0,3,true,32,4.163],[0,5,false,45,1.657],
               [1,1,true,52,8.316],[1,3,true,69,5.74],[2,1,false,41,3.04]]
function games(k,create,site){
 return layouts.map(row=>game(k,create,site,...row))
}
function CityPickleball(k,create,data){
 let all,venue,tools,handset,guide,pedals,rival
 const {T}=k,transform=new T.Matrix4()
 const stats={games:0,players:0,paddles:0,balls:0}
 function group(name,g,m,n){
   const mesh=new T.InstancedMesh(g,m,n)
   mesh.name=name;mesh.frustumCulled=false;mesh.receiveShadow=true
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.visible=false;mesh.count=0;mesh.matrixAutoUpdate=false
   if(!m.transparent)k.inMotion?.(m)
   k.scene.add(mesh);return mesh
 }
 function prepare(site){
   all=games(k,create,site)
   tools=rig(T,data)
   stats.rig=tools.checks
   handset=group('Wollman · paddles',paddle(T),new T.MeshStandardMaterial({roughness:.748,vertexColors:true,side:T.DoubleSide}),20)
   const lime=new T.MeshStandardMaterial({color:0xe3ec38,emissive:0x252405,roughness:.81})
   const ball=new T.SphereGeometry(radius,16,10)
   // Perforations suggested by small dark sockets on a rotating shell.
   const colors=[]
   for(let i=0;i<ball.attributes.position.count;i++){
     const l=i%17,j=Math.floor(i/17)
     const s=(j===3||j===7)&&l%2===0||j===5&&l%2===1?.188:1
     colors.push(s,s,s)
   }
   ball.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   lime.vertexColors=true
   guide=group('Wollman · ball',ball,lime,all.length)
   pedals=group('Wollman · court shadow',new T.CircleGeometry(1,12).rotateX(-PI/2),
     new T.MeshBasicMaterial({color:0x091728,transparent:true,opacity:.49,depthWrite:false}),all.length)
 }
 function collect(time,offer){
   if(!k.world?.marks)return
   if(!venue)venue=k.world.marks.places.find(m=>m.name==='parkSouth')
   if(!venue)return
   const [x,z]=venue.toWorld(-101,155)
   const seen=venue.current===0&&venue.group?.visible&&
     (x-k.eye.x)**2+(z-k.eye.z)**2+(k.eye.y-11.224)**2<113**2
   if(!seen&&!all)return
   if(!all)prepare(venue)
   handset.count=guide.count=pedals.count=0
   stats.players=stats.games=stats.balls=stats.paddles=0
   if(!seen)return
   const reach=k.eco?60:82
   for(const match of all){
     const {space,teams}=match
     if((space.x-k.eye.x)**2+(space.z-k.eye.z)**2+(k.eye.y-11.224)**2>reach*reach)continue
     const [bx,y,bz,height]=match.sample(time)
     for(const o of teams){o.fadeFar=reach+4;offer(o)}
     // All the balls share one batch even when several adjacent courts
     // are active. Their small shadows stay on the pad, including bounces.
     transform.makeRotationX(time*13.42+space.x).setPosition(bx,y,bz)
     guide.setMatrixAt(guide.count++,transform)
     const r=.052+.016*height
     const dir=k.sun?.position,at=k.sun?.target.position
     const slope=dir&&at?height/max(1,dir.y-at.y):0
     const X=bx+(slope?slope*(at.x-dir.x):0),Z=bz+(slope?slope*(at.z-dir.z):0)
     transform.makeScale(r,1,r*1.09).setPosition(X,k.height(X,Z)+.068,Z)
     pedals.setMatrixAt(pedals.count++,transform)
     stats.players+=teams.length;stats.games++
   }
   // Six exhibition games use 18 of the 20 existing paddle slots.
   // The first-person controller draws its own ball.
   const state=k.rally?.actor
   if(state){
     const {row,lane}=state
     if(!rival||rival.rival.row!==row||rival.rival.lane!==lane)
       rival=opponent(k,create,venue,row,lane)
     play(rival,state)
     offer(rival)
     stats.players++
   }else if(rival)rival.rival.last=-Infinity
   stats.balls=guide.count
 }
 function pose(o,t,j,alpha){
   tools.pose(o,t,j,alpha,handset,handset.count++)
   stats.paddles++
 }
 function commit(report){
   if(!all)return
   for(const m of [handset,guide,pedals]){
     m.visible=m.count>0
     if(m.visible){
       m.instanceMatrix.needsUpdate=true
       report.triangles+=m.count*m.geometry.index.count/3
       report.batches++
     }
   }
 }
 return {collect,pose,commit,stats}
}
CityPickleball.frame=frame
CityPickleball.stroke=stroke
CityPickleball.gather=gather
if(typeof window!=='undefined')window.CityPickleball=CityPickleball
if(typeof module!=='undefined')module.exports={games,frame,stroke,flight,rig,paddle}
})()

