'use strict'
// The Cage. One actor in the same batches, portrait atlas, shadow pass and
// level-of-detail tiers as the other people on West Fourth. The transform
// is just a floor anchor. All joints and the ball socket stay in its frame.
;(()=>{
const {sin,cos,sqrt,abs,min,max,PI,atan2,hypot}=Math
const clamp=(v,a,b)=>min(b,max(a,v))
const mix=(a,b,t)=>a+t*(b-a)
function smooth(a,b,t){
 const v=clamp((t-a)/(b-a),0,1)
 return v*v*(3-2*v)
}
window.CityHoopPlayer=function(k){
 const {T}=k,group=new T.Group()
 group.name='The Cage • rebounder'
 const V=()=>new T.Vector3()
 const H=1.081,W=1.125,arm=1.148,hand=1.075
 const bones=Array.from({length:17},()=>new T.Matrix4())
 const from=V(),to=V(),joint=V(),ray=V(),pole=V(),pivot=V(),axis=V()
 const X=V(),Y=V(),Z=V(),up=V(),along=V(),across=V(),angle=new T.Euler()
 const handRot=new T.Quaternion(),world=new T.Matrix4()
 const ball=V(),caught=V().set(0,.12,.47)
 let actor,clock=0,run=0,focus=0,dip=0,effort=0,curl=0,ready=false
 let lastX=0,lastZ=0,lastYaw=0,travel=0,sweep=0,acrossStep=0,backStep=0,turnStep=0
 const bridge={collect,write}
 k.hoopRebound=bridge
 function dress(){
   const o=k.walkers.create(488172,6)
   Object.assign(o,{hoopRebound:bridge,athlete:true,rest:true,flatCourt:true,putAway:true,
     fadeFar:62,scale:H,width:W,build:1.018,shoulder:1.03})
   // The original skyline print, mesh side panels, white leather and gum.
   const c=new T.Color()
   function dye(i,rgb){c.setHex(rgb).toArray(o.colors,i*4)}
   dye(0,0x905c42);dye(1,0x211c1c);dye(2,0x2a6090);dye(3,0x252b36)
   dye(4,0xeae6de);dye(6,0xc65c25);dye(9,0xd0b298)
   o.colors[11]=14;o.colors[27]=1;o.colors[39]=1.144
   return o
 }
 function collect(offer){
   if(!ready)return
   for(let p=group;p;p=p.parent)if(!p.visible)return
   group.updateWorldMatrix(true,false)
   const a=group.matrixWorld.elements
   const o=actor??=dress()
   o.x=a[12];o.z=a[14];o.dir=atan2(a[8],a[10])
   o.platform=a[13]-(k.height?.(o.x,o.z)||0)
   offer(o)
 }
 // Keep the neutral rig's pivots fixed as the supporting foot or grip
 // moves. The two-bone solve never stretches the humerus or the shin.
 function bind(i,x,y,p,w,h,d){
   const a=bones[i].scale(axis.set(w,h,d)).elements
   a[12]=p.x-a[0]*x-a[4]*y
   a[13]=p.y-a[1]*x-a[5]*y
   a[14]=p.z-a[2]*x-a[6]*y
 }
 function torso(i,x,y,p,pitch,yaw,roll){
   bones[i].makeRotationFromEuler(angle.set(pitch,yaw,roll,'YXZ'))
   bind(i,x,y,p,W,H,H)
 }
 function hinge(a,b,px,py,pz){
   ray.subVectors(to,from)
   const length=max(.0001,ray.length())
   ray.multiplyScalar(1/length)
   const d=min(a+b-.00001,length)
   const l=(d*d+a*a-b*b)/(2*d)
   pole.set(px,py,pz).addScaledVector(ray,-pole.dot(ray)).normalize()
   joint.copy(from).addScaledVector(ray,l).addScaledVector(pole,sqrt(max(0,a*a-l*l)))
 }
 function limb(i,x,y,a,b,len){
   Y.subVectors(a,b).normalize()
   // Choose flexion about local X. No roll singularity at horizontal.
   X.set(hypot(Y.y,Y.z),0,0)
   X.y=-Y.x*Y.y/X.x;X.z=-Y.x*Y.z/X.x
   Z.crossVectors(X,Y)
   bones[i].makeBasis(X,Y,Z)
   bind(i,x,y,a,W,len,H)
 }
 // When the rebounder pivots or backs away to make space, the upper
 // body has both hands busy. Derive a shorter shuffle from the moving
 // floor anchor, including rotation even when its origin stands still.
 function retreat(step,hold){
   const yaw=group.rotation.y,dx=group.position.x-lastX,dz=group.position.z-lastZ
   const spin=atan2(sin(yaw-lastYaw),cos(yaw-lastYaw))
   lastX=group.position.x;lastZ=group.position.z;lastYaw=yaw
   const distance=ready&&hold&&step?hypot(dx,dz)+.247*abs(spin):0
   travel+=distance
   const blend=step?1-Math.exp(-step*26):1
   const a=smooth(.044,.862,distance/max(.001,step))/max(.00001,distance)
   sweep=mix(sweep,distance*a,blend)
   acrossStep=mix(acrossStep,(dx*cos(yaw)-dz*sin(yaw))*a,blend)
   backStep=mix(backStep,(dz*cos(yaw)+dx*sin(yaw))*a,blend)
   turnStep=mix(turnStep,.247*spin*a,blend)
   if(sweep<.002)travel=0
 }
 function leg(s,b,gait,strideWeight,steady,load,push){
   const x=s*.094
   from.set(x,.924,0).applyMatrix4(bones[0])
   // 2.28 m running cycle, opposite shoes one half cycle apart. Match
   // court speed through the stance and fold the trailing heel on swing.
   const u=(gait+(s<0?.5:0))%1
   const flight=clamp((u-.365)/.635,0,1)
   const swing=sin(PI*flight),lift=swing*swing
   const toe=.48*smooth(.208,.377,u)*(1-smooth(.42,.737,u))
   const heel=-.148*(1-smooth(.0,.103,u)+smooth(.842,1,u))
   const roll=mix(s<0?.174*push:0,toe+heel,strideWeight)
   const z=.415-2.28*u+2.28*smooth(0,1,flight)
   const planted=s>0?.108:-.155
   to.set(s*mix(.255,.114,strideWeight),
     .001+H*(.061*cos(roll)+max(.188*sin(roll)-.011*cos(roll),.079*sin(roll),-.079*sin(roll)))+.158*lift*strideWeight,
     mix(planted,z,strideWeight)+H*(.061*sin(roll)+(roll>0?.183:-.079)*(1-cos(roll))))
   let pivot=0
   if(sweep>.002){
     const part=(.22+travel/1.03+(s<0?.5:0))%1
     const lift=clamp((part-.512)/.488,0,1)
     const away=.253-part+smooth(0,1,lift)
     to.y+=.087*sweep*sin(PI*lift)**2
     to.x+=.364*away*(acrossStep+planted/.247*turnStep)
     to.z+=.666*away*(backStep-s*turnStep)
     pivot=1.39*away*turnStep
   }
   hinge(.43*H,.43*H,s*(.29+.818*load)*steady,0,1)
   limb(b,x,.924,from,joint,H);limb(b+1,x,.494,joint,to,H)
   torso(b+2,x,.064,to,roll,s*.357*steady+pivot,0)
 }
 // Local X is the back of the left hand, local -Y follows the fingers,
 // and Z is the thumb. Rotating the palm around the ball, rather than the
 // wrist, keeps its pads on the cover as the elbows move independently.
 function grip(s,b,angle,roll,fan,open,load,strideWeight,swing){
   const x=.20327*s
   from.set(x,1.43,0).applyMatrix4(bones[1])
   const pitch=mix(angle,-.132+.892*swing,strideWeight)
   const ca=cos(pitch),sa=sin(pitch),cr=cos(roll),sr=sin(roll)
   const cf=cos(fan),sf=sin(fan)
   along.set(0,sa,ca)
   across.set(cr,-s*sr*ca,s*sr*sa)
   X.copy(across).multiplyScalar(cf).addScaledVector(along,-s*sf)
   Y.copy(along).multiplyScalar(-cf).addScaledVector(across,-s*sf)
   Z.crossVectors(X,Y)
   bones[b+5].makeBasis(X,Y,Z)
   to.copy(ball).addScaledVector(X,s<0?-.14:.139).addScaledVector(Y,s<0?.098:.081).addScaledVector(Z,s<0?.022:.018)
   to.x+=s*open
   to.x=mix(to.x,s*(.253-.055*swing),strideWeight)
   to.y=mix(to.y,1.158+.204*swing,strideWeight)
   to.z=mix(to.z,.154+.295*swing,strideWeight)
   hinge(.253*arm,.271*arm,s*(.53-.943*load),-.823,-.937)
   limb(b+3,x,1.43,from,joint,arm)
   // Bring the forearm to the grip's pronation along the shortest arc.
   up.setFromMatrixColumn(bones[b+5],1)
   Y.subVectors(joint,to).normalize()
   handRot.setFromUnitVectors(up,Y)
   bones[b+4].makeRotationFromQuaternion(handRot).multiply(bones[b+5])
   bind(b+4,x,1.177,joint,W,arm,H)
   bind(b+5,x,.906,to,hand,hand,hand)
   bones[b+6].copy(bones[b+5])
 }
 // reach ends on the incoming ball. hold lifts from that same pose. pass
 // ends at the release frame. follow starts there and opens the hands.
 function pose(dt,w){
   const {phase,target}=w,t=clamp(w.t||0,0,1)
   const gather=phase==='reach',hold=phase==='hold',pass=phase==='pass',follow=phase==='follow'
   const amount=gather?smooth(0,1,t):hold||pass?1:follow?1-smooth(.19,1,t):0
   const step=clamp(dt||0,0,.12)
   clock+=step
   const pace=smooth(.016,1.46,w.speed||0)
   run=mix(run,pace,ready&&step?1-Math.exp(-step*(run<pace?16:10.5)):1)
   retreat(step,hold)
   const move=run*(gather?1-smooth(.0,.791,t):1-amount),steady=1-move
   const gait=max(0,w.stride||0)/2.28,cycle=2*PI*gait
   const swing=cos(cycle-.074),pulse=sin(clock*2.61),rest=steady*(1-amount)
   const load=pass?smooth(0,.26,t)*(1-smooth(.26,.81,t)):0
   const launch=pass?max(0,(t-.26)/.74):follow?1:0
   const push=follow?1-smooth(.15,.895,t):smooth(.146,.964,t)*Number(pass)
   const reach=launch*launch
   const snap=follow?sin(PI*smooth(0,.613,t)):0
   const opening=follow?smooth(.02,.352,t):0
   const lift=hold?smooth(0,1,t):pass||follow?1:0
   if(gather&&target)caught.set(clamp(target.x,-.14,.14),clamp(target.y,.12,1.62),clamp(target.z,.425,.555))
   const cradle=sin(PI*lift)*mix(.049,-.014,smooth(.38,1.06,caught.y))
   const breath=lift*(pass?1-smooth(0,.279,t):hold?1:0)*pulse
   const x=mix(caught.x,-.021,lift)+.021*reach
   const y=mix(caught.y,1.225,lift)-.036*load+.193*reach+.004*breath
   const z=mix(caught.z,.381,lift)+cradle-.036*load+.437*reach+.006*snap
   ball.set(x*amount,1.124+.007*pulse*rest+(y-1.124)*amount,mix(.426,z,amount))
   const low=clamp((1.124-ball.y)/1.004,0,1)
   const settle=hold?.019*sin(PI*smooth(0,.41,t))*(1-low):0
   const lean=.187+1.167*low+.026*amount*sin(low*PI)+.039*push-.047*load+.046*move+.011*pulse*rest
   const sway=.013*sin(clock*1.86)*rest-.019*move*sin(cycle)
   const shift=.419*ball.x+.033*push
   const height=.912-.458*low**1.076-.033*load+.024*push-settle+.006*pulse*rest
   const hip=mix(height,.855-.048*cos(2*cycle-.91),move)
   const back=-.031-.145*low+.076*push-.022*load
   const turn=.226*ball.x-.052*load+.045*push
   torso(0,0,.924,pivot.set(sway+shift,hip,back),.038+.742*low,turn*.52-.135*move*swing,-.024*move*swing)
   torso(1,0,1.076,pivot.set(0,1.076,0).applyMatrix4(bones[0]),lean,turn+.191*move*swing,-.204*ball.x+.034*move*swing)
   // Lead the catch with the eyes and return to the receiver before the pass.
   const track=gather?smooth(0,.372,t):hold?1-smooth(.05,.824,t):0
   const scan=target&&(phase==='run'||phase==='wait')?target:null
   pivot.set(0,1.506,0).applyMatrix4(bones[1])
   const look=scan||caught
   const nod=clamp(atan2(pivot.y+.126-look.y,max(.182,look.z-pivot.z)),-.283,1.025)
   const followBall=track+(scan?.562*(1-track):0)
   focus=clamp(atan2(look.x-pivot.x,max(.26,look.z-pivot.z)),-.552,.552)*followBall
   focus+=rest*(.054*sin(1.521*clock)+.032*sin(3.72*clock))
   dip=mix(.042+.012*pulse+.056*load-.042*push,nod,followBall)
   effort=move*.72+amount*(.36+.43*low+.4*push)
   pivot.y-=.012
   torso(2,0,1.506,pivot,dip,focus,.009*pulse-.019*turn)
   const angle=mix(-.402,mix(-.974,.44,smooth(.125,1.5,ball.y))+.298*smooth(1.331,1.79,ball.y)-.379*reach-.314*opening,amount)
   const roll=mix(.307,.33+.113*sin(PI*low)-.28*reach-.23*opening,amount)
   const fan=mix(-.041,.021+.068*lift+.216*reach+.044*opening,amount)
   const open=.134*(1-amount)+.036*opening*amount
   curl=.021*move-.012*(gather?sin(PI*amount):opening*amount)
   for(let s=-1;s<=1;s+=2){
     const b=s<0?3:10
     leg(s,b,gait,move,steady,low,push)
     grip(s,b,angle,roll,fan,open,low,move,-s*swing)
   }
   ready=true
   return ball
 }
 function mark(data,i,b,x,y,z,value){
   pivot.set(x,y,z).applyMatrix4(bones[b]).applyMatrix4(group.matrixWorld)
   data[i]=pivot.x-actor.x;data[i+1]=pivot.y-actor.ground;data[i+2]=pivot.z-actor.z;data[i+3]=value
 }
 function write(data,off,alpha){
   const o=actor
   for(let j=0;j<17;j++){
     const a=world.multiplyMatrices(group.matrixWorld,bones[j]).elements,i=off+j*12
     data[i]=a[0];data[i+1]=a[4];data[i+2]=a[8];data[i+3]=a[12]
     data[i+4]=a[1];data[i+5]=a[5];data[i+6]=a[9];data[i+7]=a[13]
     data[i+8]=a[2];data[i+9]=a[6];data[i+10]=a[10];data[i+11]=a[14]
   }
   data.set(o.colors,off+204)
   const i=off+252
   data[i-45]=1+curl
   data[i-41]=1+.006*sin(clock*2.61)
   data[i-17]=1-.549*dip
   data[i]=o.x;data[i+1]=H;data[i+2]=o.z;data[i+3]=alpha
   mark(data,i+4,2,0,1.649,.015,.034+effort*(.119+.047*sin(4.762*clock)))
   mark(data,i+8,5,-.094,.027,.017,.083-.061*effort)
   mark(data,i+12,12,.094,.027,.017,.094-.184*effort)
   mark(data,i+16,4,-.094,.494,0,44)
   mark(data,i+20,11,.094,.494,0,6)
   data[i+24]=o.ground;data[i+25]=data[i+26]=0;data[i+27]=focus*.615
   data[i+28]=o.build;data[i+29]=o.shoulder;data[i+30]=.97;data[i+31]=28
   data[i+32]=8;data[i+33]=.997;data[i+34]=1.028
   data[i+35]=5-smooth(.0,.067,abs(clock%3.82-2.129))
 }
 function dispose(){
   ready=false
   if(k.hoopRebound===bridge)k.hoopRebound=null
   group.removeFromParent()
 }
 return {group,pose,dispose}
}
})()
