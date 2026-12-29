'use strict'
// West 4th is a timed-release shooting game, played on the same ground
// and at the same scale as the rest of the city. Nothing changes the
// outcome of a shot after the ball leaves the shooter's fingers.
;(()=>{
 const {sin,cos,atan2,min,max,abs,sqrt,hypot,exp,PI}=Math
 const clamp=(x,a,b)=>min(b,max(a,x))
 const unit=x=>clamp(x,0,1)
 const lerp=(a,b,t)=>a+(b-a)*t
 function smooth(t){t=unit(t);return t*t*(3-2*t)}
 const wrap=a=>a-2*PI*Math.floor(a/(2*PI)+.5)
 const azimuth=(x,z)=>atan2(-x,z+7.2)
 const spots=[[0,-2.95],[-4.4,-3.4],[-2.31,-1.85],[2.31,-1.85],[4.4,-3.4]]
 const names=['Free throw','Left wing','Left slot','Right slot','Right wing']
 const get=i=>spots[min(4,i>>1)]
 const R=.12
 function rebounder({floor,player,noise}){
   // Plan the run from an independent copy of the ball flight. The ball
   // keeps bouncing live, unaffected by the runner or the camera.
   const scout=CityHoopPhysics({floor})
   let chase,heading=0,pace=0,stride=0,side=1,held,step=0
   const root=player.group,p=root.position
   function begin(){
     step=0;p.set(1.98,floor(1.98,-7.28),-7.28)
     chase=null;side=1;heading=-.43;pace=0;stride=0
     root.rotation.y=heading
     held=player.pose(0,{phase:'wait',speed:0,stride,t:0})
   }
   function plan(from,v,next){
     const b=scout.launch(from,v)
     let best=null
     for(let tick=0;tick<360;tick++){
       scout.step(.02)
       if(!b.bounces||b.age<1.34)continue
       const y=b.y-floor(b.x,b.z)
       if(y>1.55||y<.098)continue
       const cx=next[0]-b.x,cz=next[1]-b.z
       const face=atan2(cx,cz)
       // Keep enough room to turn with the ball at the fence, and do
       // not ask a player to stand in the basket stanchion.
       let chosen=null
       for(const off of [0,.54,-.54,1.16,-1.16,1.65,-1.65,PI]){
         const a=face+off,x=b.x-.47*sin(a),z=b.z-.47*cos(a)
         if(abs(x)>5.07||abs(z)>9.26||hypot(x,abs(z)-9.2)<.45||
            hypot(x-next[0],z-next[1])<1.25)continue
         const d=hypot(x-p.x,z-p.z),height=b.y-floor(x,z)
         const run=.69+(d>1.6?.35+d/4.78:2*sqrt(d/15))
         if(b.age<run+.17||height>1.53||height<.11)continue
         const cost=b.age+abs(off)*.24+max(0,.91-height)*.46+abs(height-1.14)*.05
         if(!chosen||cost<chosen.cost)chosen={x,z,h:height,a,t:b.age,cost}
       }
       if(chosen&&(!best||chosen.cost<best.cost))best=chosen
       if(best&&b.age>best.cost)break
       if(b.out&&b.age>2.55)break
     }
     chase=best
     return best
   }
   const carryGap=1.13
   function walk(dt,x,z,face,paceCap=4.78,visitor,carry=false){
     let dx=x-p.x,dz=z-p.z
     const d=hypot(dx,dz),goal=min(paceCap,sqrt(27*d))
     // A long rebound can put the visitor across both legs of the run.
     // Steer onto the nearer tangent while the straight path is blocked,
     // keeping stride length and easing back out if they step into it.
     if(visitor&&d>.0001){
       const room=carry?carryGap:.87
       const u=p.x-visitor.x,v=p.z-visitor.z,along=u*dx+v*dz,cross=u*dz-v*dx
       if(along<0&&along+d*d>0&&abs(cross)<room*d){
         const radius=min(room,hypot(u+dx,v+dz)),dist=hypot(u,v)
         if(abs(cross)<radius*d&&dist>.0001){
           const inward=dist>radius?sqrt(1-(radius/dist)**2):max(-.86,2*(dist-radius))
           const turn=(cross<0?-1:1)*sqrt(1-inward*inward)
           dx=(-inward*u-turn*v)*d/dist
           dz=(-inward*v+turn*u)*d/dist
         }
       }
     }
     pace=clamp(goal,pace-16*dt,pace+16*dt)
     const r=min(pace*dt,d)
     if(d>.0001){p.x+=dx*r/d;p.z+=dz*r/d;stride+=r}
     if(d<=r)pace=0
     if(stride>step+.99&&pace>1.7){step=stride;noise('run',min(.8,pace/5),p)}
     p.y=floor(p.x,p.z)
     const f=atan2(dx,dz)
     // Use the existing two-hand backpedal to keep the chest toward
     // the visitor and both palms steady through the return.
     const headingAt=!carry&&d>.28&&pace>1.1?f+wrap(face-f)*smooth((1.08-d)/.8):face
     const turn=(carry?3.8:9)*dt
     heading+=clamp(wrap(headingAt-heading),-turn,turn)
     root.rotation.y=heading
   }
   function pose(dt,phase,t,target){
     const h=player.pose(dt,{speed:pace,stride,phase,t:unit(t),target})
     if(h)held=h
   }
   function wait(dt,q){
     const x=side*2.1,z=-7.19
     walk(dt,x,z,atan2(q.x-p.x,q.z-p.z),2.7,q)
     pose(dt,pace>.08?'run':'wait',0)
   }
   function pursue(dt,b,q){
     if(!chase||b.age<.59){wait(dt,q);return}
     const c=chase,lead=c.h<.7?.54:.38
     const t=1-(c.t-b.age)/lead
     walk(dt,c.x,c.z,c.a,4.78,q)
     if(t>0){
       pose(dt,'reach',t,{x:0,y:c.h,z:.47})
     }else pose(dt,pace>.04?'run':'wait',0)
   }
   function gather(dt,q,t,stepOut){
     const a=atan2(q.x-p.x,q.z-p.z)
     const d=hypot(q.x-p.x,q.z-p.z)
     const clear=stepOut&&d<2.86
     // A ball recovered at the shooter's feet calls for a short step
     // back, otherwise keep the feet planted into the pass.
     let x=p.x,z=p.z
     if(clear){
       x=clamp(x-.68*sin(a),-4.90,4.9)
       z=clamp(z-.68*cos(a),-8.86,8.86)
     }
     walk(dt,x,z,t<.05?heading:a,1.64)
     pose(dt,'hold',t)
   }
   function park(dt,q){
     // Carry the ball back to the baseline between games. The last
     // half-step stays clear if somebody walks through that spot.
     const dx=p.x-q.x,dz=p.z-q.z
     let x=side*2.1,z=-7.19
     const d=hypot(x-q.x,z-q.z)
     if(d<carryGap&&hypot(x-p.x,z-p.z)>.001){
       const a=d>.01?atan2(x-q.x,z-q.z):atan2(dx,dz)
       x=q.x+carryGap*sin(a)
       z=q.z+carryGap*cos(a)
     }
     walk(dt,x,z,atan2(-dx,-dz),1.5,q,true)
     pose(dt,'hold',1)
   }
   function pass(dt,t){pose(dt,'pass',t)}
   function follow(dt,t,q){
     pose(dt,'follow',t)
     if(t>=1)side=q.x>0?-1:1
   }
   function possession(out){
     const c=cos(heading),s=sin(heading)
     return out.set(p.x+c*held.x+s*held.z,p.y+held.y,p.z-s*held.x+c*held.z)
   }
   return {position:p,begin,plan,wait,pursue,gather,park,pass,follow,possession}
 }

 window.CityHoopPlay=function({T,floor,player,hands,gear,noise,best,record,board}){
   const height=floor(0,-7.2)+3.05
   const team=rebounder({floor,player,noise})
   const physics=CityHoopPhysics({floor,onEvent:event}),b=physics.ball
   const {ball}=gear,h=hands.group
   const q={x:0,z:-2.95,eye:1.66,yaw:0,pitch:0,phase:'off',time:0,elapsed:0,
     shot:0,points:0,hits:0,streak:0,bestStreak:0,target:best,record:false,clock:0,
     rack:0,label:'',feedback:'',call:'',success:false,marks:[],duration:.72,band:.078,
     aim:0,lift:0,power:0,ready:false}
   let hand='',motion=null,grab=null,charge=0,power=0,miss=0
   let leg=0,cue=0,clutch=false
   let last=-1,letter=0,steps=0,spinSpeed=0
   const p0=new T.Vector3(),passFrom=p0.clone(),to=p0.clone(),axis=p0.clone()
   const net={x:0,y:0,z:0,vx:0,vy:0,vz:0,made:false}
   function phase(name){
     q.phase=name;q.time=0
     q.ready=name==='ready'||name==='load'||name==='final'
   }
   function station(){
     q.rack=min(4,q.shot>>1);q.label=names[q.rack]
     q.duration=q.rack===0?.715:q.rack===1||q.rack===4?.755:.73
     q.band=(q.rack?.066:.081)*(q.shot%2?.89:1)
     q.aim=q.lift=q.power=charge=0;q.feedback=q.call=''
     centre();phase('ready')
   }
   function moveTo(x,z,duration){
     motion={x0:q.x,z0:q.z,x,z,t:0,duration,d:hypot(x-q.x,z-q.z),yaw:q.yaw,pitch:q.pitch}
   }
   function walk(dt){
     const w=motion
     if(!w)return 1
     w.t+=dt;const p=unit(w.t/w.duration),u=smooth(p)
     q.x=lerp(w.x0,w.x,u);q.z=lerp(w.z0,w.z,u)
     if(w.d>.5&&w.d*u>steps+.94){
        noise('plant',.26,q);steps=w.d*u
     }
     if(p>=1){motion=null;steps=0}
     return u
   }
   // The partner and ball persist outside a rack. Leaving during a
   // shot keeps the real rebound running. A held ball gets tossed back
   // on a short arc. The walk camera and controls are released at once.
   const guest={x:0,z:-2.95},returnFrom=new T.Vector3()
   let present=false,opening=true,away='',age=0,span=0,netTime=0
   function setup(){
     if(present)return
     present=true
     team.begin();team.gather(0,guest,1,false)
     team.possession(ball.position)
     ball.visible=player.group.visible=true
   }
   function loose(dt,at){
     if(away==='live'){
       const step=grab?max(0,min(dt,grab.t-b.age)):dt
       physics.step(step)
       ball.position.set(b.x,b.y,b.z)
       spin(step,b.wx,b.wy,b.wz)
       team.pursue(step,b,at)
       net.x=b.x;net.y=b.y-height;net.z=b.z+7.2
       net.vx=b.vx;net.vy=b.vy;net.vz=b.vz;net.made=b.made
       gear.step(dt,net);netTime=1.2
       if(grab&&b.age>=grab.t-.001){
         team.possession(ball.position)
         noise('catch',.68,ball.position)
         away='lift';span=grab.h<.7?.635:.435;age=0
       }else if(!grab&&(b.out||b.age>4.95)){
         away='';team.possession(ball.position)
       }
       return
     }
     if(q.phase==='off'&&netTime>0){netTime-=dt;gear.step(dt,null)}
     if(away==='lift'){
       age+=dt
       team.gather(dt,at,unit(age/span),false)
       team.possession(ball.position)
       if(age>=span)away=''
     }else if(away==='toss'){
       age+=dt
       const u=unit(age/span)
       team.gather(dt,at,1,false)
       team.possession(to)
       ball.position.lerpVectors(returnFrom,to,u)
       ball.position.y+=.5*9.81*span*span*u*(1-u)
       spin(dt,3.4,0,-2.71)
       if(u>=1){
          away=''
          noise('catch',.43,ball.position)
       }
     }else{
       team.park(dt,at);team.possession(ball.position)
     }
   }
   function idle(dt,x,z){
     setup()
     if(abs(x)<6&&abs(z)<10){guest.x=x;guest.z=z}
     else{guest.x=0;guest.z=-2.95}
     loose(dt,guest)
   }
   function start(x,z,yaw,pitch,bestNow){
     q.shot=q.points=q.streak=q.bestStreak=q.hits=q.elapsed=q.clock=0
     q.marks=[];q.record=false;q.target=bestNow;clutch=false
     q.success=false;motion=null;hand='';cue=0;steps=0
     q.x=x;q.z=z;q.yaw=yaw;q.pitch=pitch;q.eye=floor(x,z)+1.655
     const d=hypot(x,z+2.95)
     moveTo(0,-2.95,max(.28,d/2.86))
     q.rack=0;q.label=names[0];q.power=q.aim=q.lift=0
     q.feedback=q.call=''
     setup();phase('walk');last=-1
     opening=true
     ball.visible=player.group.visible=true;h.visible=false
     return q
   }
   function stop(stay=false){
     hand='';h.visible=false
     if(!stay){
       present=false;away=''
       ball.visible=player.group.visible=false
     }else{
       if(q.phase==='flight'){away='live';netTime=1.2}
       else if(q.phase==='hold'){away='lift';age=q.time;span=leg}
       else if(q.phase!=='walk'&&q.phase!=='final'&&q.phase!=='out'){
          returnFrom.copy(ball.position)
          age=0;away='toss';span=clamp(.16+team.position.distanceTo(returnFrom)/10,.265,.936)
       }
       player.group.visible=ball.visible=true
     }
     phase('off');board(-1)
   }
   function face(){
     return atan2(height-floor(q.x,q.z)-1.655,hypot(q.x,q.z+7.2))-.077
   }
   function centre(){
     q.yaw=azimuth(q.x,q.z)+q.aim
     q.pitch=face()+q.lift
     q.eye=floor(q.x,q.z)+1.655
   }
   function look(dx,dy){
     if(q.phase!=='ready'&&q.phase!=='load')return
     q.aim=clamp(q.aim+dx*.214,-.135,.135)
     q.lift=clamp(q.lift-dy*.097,-.115,.115)
   }
   function hold(which){
     if(q.phase==='final'){start(q.x,q.z,q.yaw,q.pitch,max(q.target,q.points));return}
     if(q.phase!=='ready'||hand)return
     hand=which;q.feedback='';q.call='';q.success=false
     phase('load')
   }
   function cancel(){
     if(hand){hand='';station()}
   }
   function release(which){
     if(!hand||which!==hand)return
     hand=''
     const off=q.time-q.duration,excess=abs(off)-q.band,dead=q.rack===0?.013:.009
     // Timing errors change the launch speed. A close miss can still
     // kiss the glass or roll in off the rim.
     power=Math.sign(off)*min(.164,.0041*unit(abs(off)/q.band)+max(0,excess)*.481)
     miss=Math.sign(q.aim)*max(0,abs(q.aim)-dead)
     if(abs(q.lift)>.045)power+=Math.sign(q.lift)*(abs(q.lift)-.045)*.18
     q.feedback=abs(miss)>.014?(miss<0?'Left':'Right'):excess<=0?'On time':off<0?'Early':'Late'
     charge=smooth(q.time/.335)
     q.power=q.time
     phase('shoot')
   }
   function event(kind,speed,x,y,z){
     if(kind==='made'){
       if(away==='live'){noise('swish',.62,{x,y,z});return}
       const pts=1+(q.shot%2)
       q.success=true;q.hits++;q.points+=pts
       q.streak++;q.bestStreak=max(q.bestStreak,q.streak)
       q.marks[q.shot]=pts
       q.call=(letter===2?'Off glass':letter===1?'Bounces in':'Swish')+'  +'+pts
       if(q.streak===3||q.shot===9&&q.points>=10)cue=.24
       noise('swish',min(1,.46+speed*.09),{x,y,z})
     }else if(kind!=='net'&&speed>.38){
       if(kind==='board')letter=2
       if(kind==='rim'&&letter!==2)letter=1
       noise(kind,min(1,speed*.206),{x,y,z})
     }
   }

   function point(v,out=ball.position){
     return out.copy(v).applyQuaternion(h.quaternion).add(h.position)
   }
   function arms(which,t,carry=true){
     h.position.set(q.x,q.eye,q.z);h.rotation.set(q.pitch,-q.yaw,0,'YXZ')
     const v=hands.pose(which,t,q.aspect)
     h.visible=true
     if(carry){
       ball.visible=true;point(v)
       if(which==='ready'||which==='load'){
         ball.rotation.set(.13+.067*q.power,-q.yaw+.56,-.24,'YXZ')
       }else if(which==='shoot'){
         ball.rotation.set(.2+.75*t,-q.yaw+.56,-.24,'YXZ')
       }
     }
   }
   function launch(){
     arms('shoot',1)
     letter=0;clutch=false
     const v=physics.velocity(ball.position,miss,power)
     physics.launch(ball.position,v)
     const next=get(q.shot+1)
     grab=team.plan(ball.position,v,next)
     noise('palm',.6,q)
     phase('flight')
   }
   function steer(p,rate,dt,yOffset=0,blend=1){
     const dx=p.x-q.x,dz=p.z-q.z
     const angle=atan2(dx,-dz),pitch=atan2(p.y+yOffset-q.eye,hypot(dx,dz))
     const target=azimuth(q.x,q.z)
     const t=1-exp(-rate*dt)
     const reach=clamp(wrap(angle-target),-1.08,1.08)
     q.yaw+=clamp(wrap(target+reach*blend-q.yaw)*t,-2.55*dt,2.55*dt)
     q.pitch=lerp(q.pitch,clamp(pitch,-.45,.5),t)
   }
   function breath(delta){
     q.eye=floor(q.x,q.z)+1.655+delta
   }
   function scored(){
     if(!q.success){
       q.streak=0;q.marks[q.shot]=0
       q.call=letter===1?'Rim out':letter===2?'Off glass':'Miss'
     }
   }
   function advance(){
     if(clutch)return
     clutch=true
     scored()
     if(q.shot<9){
       const next=get(q.shot+1),d=hypot(q.x-next[0],q.z-next[1])
       if(d>.03)moveTo(...next,clamp(d/3.1,.85,1.84))
     }
   }
   function drift(dt){
     walk(dt)
     breath(motion?.d?.024*sin(motion.d*motion.t*7/motion.duration):0)
   }
   function spin(dt,x,y,z){
     const w=axis.set(x,y,z).length()
     if(w>.01)ball.rotateOnWorldAxis(axis.divideScalar(w),dt*w)
   }
   function complete(){
     q.record=q.points>q.target
     if(q.record)record(q.points)
     q.clock=Math.floor(q.elapsed)
     phase('final')
     h.visible=false
   }
   function inbound(){
     team.possession(passFrom)
     // Aim at the opening of the receiver's palms, under the sightline.
     // The free arc meets the hands at the .30 contact key of catch.
     if(!opening)q.shot++
     q.aim=q.lift=0
     centre()
     h.position.set(q.x,q.eye,q.z);h.rotation.set(q.pitch,-q.yaw,0,'YXZ')
     q.yaw=passYaw;q.pitch=passPitch
     const v=hands.pose('catch',.30,q.aspect)
     point(v,to)
     h.visible=false
     const d=hypot(passFrom.x-to.x,passFrom.z-to.z)
     leg=clamp(.20+d/10,.34,.925)
     spinSpeed=clamp(d*1.3,3.8,9.6)
     phase('pass')
   }
   let passYaw=0,passPitch=0
   function tick(dt,keys,aspect){
     if(q.phase==='off')return
     q.aspect=aspect
     q.time+=dt
     if(!opening&&q.phase!=='walk'&&q.phase!=='final'){
       q.elapsed+=dt;q.clock=Math.floor(q.elapsed)
     }
     if(cue>0&&(cue-=dt)<=0)noise('cheer',.83,team.position)
     if(q.ready&&q.phase!=='final'){
       const pad=window.CityPad,stick=pad?.motion&&pad.context==='sport'
       const steer=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'))
       // Fine aim uses the same angular limits as mouse and keyboard.
       if(steer||stick)look((steer||(stick?pad.lx:0))*dt*.73,stick?pad.ly*dt*1.37:0)
       if(keys.has('KeyS')||keys.has('ArrowDown')||keys.has('KeyW')||keys.has('ArrowUp'))q.aim=q.lift=0
     }
     const t=q.time
     if(q.phase==='walk'){
       const w=motion,s=walk(dt)
       breath(.012*sin(11*t))
       loose(dt,q)
       const rel=team.position
       const target=atan2(rel.x-q.x,q.z-rel.z)
       const ang=atan2(rel.y+1.32-q.eye,hypot(rel.x-q.x,rel.z-q.z))
       if(w){
         q.yaw=w.yaw+wrap(target-w.yaw)*s
         q.pitch=lerp(w.pitch,ang,s)
       }else steer(rel,5,dt,1.32)
       if(!motion&&!away&&hypot(rel.x-q.x,rel.z-q.z)>2.18){
         q.aim=q.lift=0
         phase('send');leg=.35
       }
     }else if(q.phase==='ready'||q.phase==='load'){
       const held=q.phase==='load',u=held?smooth(t/.335):0
       if(held)q.power=t
       centre();q.eye-=u*.103
       team.wait(dt,q)
       arms(q.phase,held?u:t)
       if(held&&t>q.duration+.401)release(hand)
     }else if(q.phase==='shoot'){
       // Even a quick tap plays through the gather before release.
       const gather=(1-charge)*.128,u=unit((t-gather)/.225)
       centre()
       team.wait(dt,q)
       if(t<gather){
         const s=lerp(charge,1,smooth(t/gather));q.eye-=s*.103;arms('load',s)
       }else{
         q.eye+=lerp(-.103,.093,smooth(u))
         if(u<1)arms('shoot',u)
         else launch()
       }
     }else if(q.phase==='flight'){
       const step=grab?max(0,min(dt,grab.t-b.age)):dt
       physics.step(step)
       if(!clutch&&b.age>1.31&&(b.made||b.bounces>0||b.z< -7.58&&b.vy<0||b.age>2.4))advance()
       drift(dt)
       q.eye+=.093*(1-smooth(t/.275))-.028*sin(PI*unit((t-.265)/.185))
       ball.position.set(b.x,b.y,b.z)
       spin(step,b.wx,b.wy,b.wz)
       team.pursue(step,b,q)
       if(t<.84)arms('follow',t/.84,false)
       else h.visible=false
       // Keep the arc and the rim in frame. Ease attention down to the
       // rebounding player, without snapping around to chase a wild miss.
       const pan=smooth((t-.91)/.96)
       p0.set(b.x,lerp(b.y,team.position.y+1.38,pan),b.z)
       steer(p0,4.7,dt,0,.17+pan*.62)
       if(grab&&b.age>=grab.t-.001){
         advance()
         team.possession(ball.position)
         noise('catch',.76,ball.position)
         phase('hold');leg=grab.h<.7?.635:.435
       }else if(!grab&&(b.out&&t>2.61||t>5.24)){
         // A ball that escaped through the open gate has to be replaced.
         advance()
         ball.visible=false
         phase('out')
       }
     }else if(q.phase==='hold'||q.phase==='send'){
       drift(dt)
       const u=unit(t/leg),passing=q.phase==='send'
       if(passing)team.pass(dt,u)
       else team.gather(dt,q,u,q.shot<9&&t<1.12&&(grab.h>.70||u>.34))
       team.possession(ball.position)
       steer(team.position,6.8,dt,1.31,.93)
       if(u>=1){
         if(q.shot>=9)complete()
         else if(!passing&&!motion){
           phase('send');leg=.335
         }else if(passing){
           passYaw=q.yaw;passPitch=q.pitch
           noise('palm',.64,passFrom.copy(ball.position));inbound()
         }
       }
     }else if(q.phase==='pass'){
       const u=unit(t/leg),e=smooth(u)
       team.follow(dt,t/.48,q)
       ball.position.lerpVectors(passFrom,to,u)
       ball.position.y+=.5*9.81*leg*leg*u*(1-u)
       const dx=to.x-passFrom.x,dz=to.z-passFrom.z
       spin(dt,-dz*spinSpeed/leg*.101,0,dx*spinSpeed/leg*.101)
       centre()
       q.yaw=lerp(passYaw,passYaw+wrap(q.yaw-passYaw),e)
       q.pitch=lerp(passPitch,q.pitch,e)
       const handoff=clamp(.3+(t-leg)/.45,0,.30)
       if(handoff>0)arms('catch',handoff,false)
       if(u>=1){
         noise('catch',.78,q);arms('catch',.3)
         phase('catch');q.time=.135
       }
     }else if(q.phase==='out'){
       drift(dt);team.wait(dt,q)
       if(!motion&&t>.8){
         if(q.shot===9)complete()
         else{
           q.shot++;q.aim=q.lift=0
           centre();phase('catch');q.time=.135;arms('catch',.3)
         }
       }
     }else if(q.phase==='catch'){
       team.wait(dt,q);centre()
       arms('catch',unit(t/.45))
       ball.quaternion.slerp(axisTo(q.yaw),1-exp(-15*dt))
       if(t>=.45){opening=false;station()}
     }else if(q.phase==='final'){
       team.gather(dt,q,1,false)
       team.possession(ball.position)
       q.yaw+=wrap(azimuth(q.x,q.z)-q.yaw)*(1-exp(-dt*5))
       q.pitch=lerp(q.pitch,face(),1-exp(-dt*5))
     }
     if(q.phase==='walk'&&away==='live')return
     if(q.phase==='flight'){
       net.x=b.x;net.y=b.y-height;net.z=b.z+7.2
       net.vx=b.vx;net.vy=b.vy;net.vz=b.vz;net.made=b.made
       gear.step(dt,net)
     }else gear.step(dt,null)
     const key=q.points*1e6+q.rack*1e4+q.clock
     if(key!==last){board(q.points,q.target,q.rack+1,q.clock);last=key}
   }
   const rotation=new T.Euler(),neutral=new T.Quaternion()
   function axisTo(yaw){return neutral.setFromEuler(rotation.set(.13,-yaw+.56,-.24,'YXZ'))}
   return {q,start,stop,idle,person:team.position,tick,look,press:hold,release,cancel}
 }
})()
