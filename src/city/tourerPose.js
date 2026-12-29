/* Nocturne • articulated boarding for the open GT.
   The rig faces +Z. All targets and both analytic IK chains live in the
   chassis frame so the contacts survive pitch, bank and a sloping curb. */
;(()=>{
'use strict'
const {abs,cos,sin,PI,sqrt,min,max}=Math
const clamp=x=>max(0,min(1,x)),mix=(a,b,w)=>a+(b-a)*w
function phase(t,l,h){const w=clamp((t-l)/(h-l));return w*w*(3-2*w)}
function marks(side,p,limit=1){
 return {door:clamp(limit)*phase(p,.145,.35)*(1-phase(p,.775,.945)),
  latch:phase(p,.09,.145)*(1-phase(p,.158,.203))+phase(p,.901,.945)*(1-phase(p,.947,.981))}
}
function spot(side=-1){return [side*1.411,.536,-side*.594]}
// The Nocturne coach motion uses monotone Hermite slopes. Compile each
// track once so a held boot or a braced palm has exactly zero drift.
function path(keys){
 const n=keys.length-1,slopes=keys.map((b,i)=>b.map((_,j)=>{
   if(!i||i===n)return 0
   const a=keys[i-1],c=keys[i+1],u=(b[j]-a[j])/(b[0]-a[0]),v=(c[j]-b[j])/(c[0]-b[0])
   return u*v>0?2*u*v/(u+v):0
 }))
 return (p,q)=>{
   let i=0
   while(i<n-1&&p>keys[i+1][0])i++
   const a=keys[i],b=keys[i+1],d=b[0]-a[0],u=clamp((p-a[0])/d),h=u*u*(3-2*u)
   for(let j=1;j<a.length;j++)q[j-1]=mix(a[j],b[j],h)+u*(u-1)*d*((u-1)*slopes[i][j]+u*slopes[i+1][j])
   return q
 }
}
// Axial position from centre, height, Z, turn inward, bend, lean outward,
// shoulder turn relative to hips, gaze relative to shoulders.
const torso=path([
 [0,1.411,.923,.536,.594,.036,0,0,0],
 [.067,1.416,.909,.596,.442,.413,-.012,-.101,.439],
 [.128,1.443,.887,.633,.401,.764,-.19,-.226,.665],
 [.164,1.456,.883,.636,.375,.747,-.174,-.223,.569],
 [.226,1.475,.89,.652,.34,.385,-.049,-.147,.121],
 [.281,1.385,.877,.554,.459,.208,-.082,-.092,.168],
 [.354,1.245,.724,.158,.319,.194,-.159,.053,.256],
 [.418,1.135,.612,.014,.102,.18,-.617,.072,.421],
 [.488,.951,.607,-.016,-.043,.134,-.794,.078,.271],
 [.558,.718,.601,.012,-.266,.14,-.743,.104,.105],
 [.621,.576,.572,.018,-.361,.267,-.393,-.12,-.255],
 [.682,.542,.559,.022,-.277,.366,.056,-.044,-.352],
 [.76,.563,.566,-.054,-.046,.435,.798,.221,-.455],
 [.805,.552,.566,-.055,-.046,.439,.797,.221,-.424],
 [.863,.412,.551,-.033,-.018,.371,.43,.058,-.158],
 [.933,.365,.535,.009,0,.079,.089,-.053,.012],
 [1,.365,.535,.012,0,-.131,0,0,0]
])
// Ankle tracks: transverse, vertical, longitudinal, yaw and toe drop.
// Inner foot crosses the sill first. The near foot holds the pavement
// until the pelvis has reached the bolster.
const footIn=path([
 [0,1.283,.087,.57,.54,0],[.292,1.283,.087,.57,.54,0],
 [.368,1.167,.257,.192,.563,.085],[.423,.927,.443,-.14,.485,-.068],
 [.486,.568,.434,-.383,.373,-.128],[.557,.342,.376,-.519,.14,-.137],
 [.703,.268,.373,-.558,.06,-.094],[1,.246,.374,-.566,.021,-.099]
])
const footOut=path([
 [0,1.539,.087,.481,.624,0],[.282,1.539,.087,.481,.624,0],
 [.324,1.362,.149,.249,.337,.096],[.373,1.191,.087,-.078,-.045,0],
 [.575,1.191,.087,-.078,-.045,0],[.631,1.097,.278,-.17,-.011,.164],
 [.681,.92,.475,-.316,.194,-.056],[.736,.641,.431,-.434,.078,-.145],
 [.818,.543,.374,-.537,-.061,-.131],[1,.542,.374,-.568,-.025,-.102]
])
function CityTourerPose(k,driver,cabin){
 const {Vector3:V,Quaternion:Q,Euler,Matrix4}=k.T
 const at=Array.from({length:24},()=>new V()),rot=at.map(()=>new Q())
 const d=new V(),h=new V(),l=new V(),init=new V(),q=new Q(),e=new Euler()
 const v=new V(),u=new V(),pole=new V(),goal=new V(),aim=new V(),normal=new V()
 const hand=new Q(),handGoal=new Q(),axes=new Matrix4(),xAxis=new V(),yAxis=new V(),zAxis=new V()
 const body=new Float64Array(8),f=new Float64Array(5)
 let bones,bind,rig,mesh
 let called=-1,opened=-1,released=-1,exiting=false
 function greetPassenger(s,time){
   // A glimpse in the mirror as the customer approaches, then a
   // glance over the right shoulder on the first swing of the door.
   // Nodding toward the mirror leaves both hands on the steering rim.
   // Tours start with a running meter, so "hired" alone would play
   // the regular fare's farewell before the guest even got inside.
   if(s.boarding||!s.taxi||s.parked||time<called||s.tour&&k.cabView?.boarding){
     called=opened=released=-1
     return
   }
   if(k.fareBrake&&s.rearDoor){
     if(called<0||released>=0){
       called=time;opened=released=-1;exiting=!!s.hired
     }
     if(opened<0&&s.door>.135)opened=time
   }else if(called>=0&&released<0)released=time
   const rider=s.hired&&!k.fareBrake&&k.farePassenger?.taxi
   if(rider&&rider.speech>.001&&rider.lastEvent!=='hit'){
     // Brief mirror check on the first words from the rear seat.
     // The driver returns to the road before the line is complete.
     const t=rider.clock-rider.lastLine
     const listening=phase(t,.188,.471)*(1-phase(t,.799,1.214))*rider.speech
     const glance=listening*(1-.69*phase(abs(s.speed||0),.27,7.3))
     const head=bones[rig.head].rotation
     head.y-=.218*glance
     head.x+=(-.073+.084*phase(t,.44,.568)*(1-phase(t,.579,.812)))*glance
   }
   if(called<0)return
   const release=released<0?1:1-phase(time-released,0,.324)
   if(!release){called=opened=released=-1;return}
   const elapsed=time-called,turn=opened<0?-1:time-opened
   const stop=release*(1-phase(abs(s.speed||0),.12,.72))
   const mirror=phase(elapsed,.074,.363)*(1-phase(elapsed,.69,1.139))
   const glance=phase(turn,0,.346)*(1-phase(turn,exiting?1.11:.761,exiting?1.514:1.213))
   const settle=phase(turn,.79,1.207)*(1-phase(turn,1.572,1.967))
   const t=exiting?elapsed-.152:turn-1.161
   const nod=phase(t,0,.158)*(1-phase(t,.211,.447))
   const check=(mirror+.849*settle)*(1-glance)
   const head=bones[rig.head].rotation
   head.y-=stop*(.332*check+.991*glance)
   head.x+=stop*(-.079*check+.029*glance+.128*nod)
   head.z+=stop*(.039*glance-.019*check)
 }
 // From the back seat the driver's right ear and crown are in view.
 // Point with a glance, keeping both hands on the wheel. Ease home on
 // signal changes, interrupted dialogue or a car entering the junction.
 let tourId=-1,lastLook=-1,guideYaw=0,guideTilt=0
 let line=-1,onset=0,accent=0,stress=0,lastWord=-10
 function guideLook(s,g,shock){
   if(g.clock<lastLook||s.startCount!==tourId){
     tourId=s.startCount;lastLook=g.clock;line=-1;lastWord=-10;guideYaw=guideTilt=0
   }
   const dt=min(.1,g.clock-lastLook)
   lastLook=g.clock
   let yaw=0,tilt=0
   const cue=g.speakingCue
   if(!cue)line=-1
   if(!shock&&g.phase==='boarding'&&s.rearDoor&&k.cabView?.boarding&&abs(s.speed)<.12){
     // Mirror as the passenger approaches, then the rear quarter. Give
     // a small nod when their view has turned forward past the divider.
     const t=k.cabView.boardingTime??0
     const mirror=phase(t,-1.54,-1.18)*(1-phase(t,-.97,-.57))
     const shoulder=phase(t,.14,.586)*(1-phase(t,1.09,1.576))
     const welcome=phase(t,1.76,2.092)*(1-phase(t,2.317,2.474))
     const nod=phase(t,2.12,2.292)*(1-phase(t,2.314,2.478))
     yaw=-.307*mirror-.469*shoulder-.367*welcome
     tilt=-.069*mirror+.017*shoulder-.041*welcome+.131*nod
   }else if(!shock&&g.phase==='tour'&&!g.blocked&&g.reason!=='pedestrian'&&!s.rearDoor){
     if(cue?.event==='guide'&&cue.levels&&g.speakingUntil>=g.clock&&g.sight){
       // The cue starts at an offset in the decoded reel. Locate the
       // first words and a single late accent once, never per syllable.
       lastWord=g.clock
       if(line!==cue.choice){
         line=cue.choice;onset=accent=Infinity
         const {start,duration,hz,levels}=cue
         let peak=.13
         for(let i=Math.ceil(start*hz);i<(start+duration*.79)*hz;i++){
           const at=i/hz-start
           if(levels[i]>.09&&onset===Infinity)onset=at
           if(at<duration*.39)continue
           const energy=(levels[i-4]+2*levels[i]+levels[i+4])*.25
           if(energy>peak){
             peak=energy;accent=at
             // Give isolated words a little more emphasis.
             stress=.99-.19*(levels[i-13]+levels[i-17]+levels[i-22])
           }
         }
       }
       // Use actual playback time, even if a line loads late at a light.
       const age=cue.duration-(g.speakingUntil-g.clock),t=age-onset
       const indicate=phase(t,.013,.36)*(1-phase(t,.54,.947))
       const nod=phase(age-accent,-.207,-.031)*(1-phase(age-accent,.02,.283))
       const height=phase(g.sight.h,6,27)
       const toward=g.sight.side==='right'?-1:1
       const lateral=abs((g.sight.x-s.x)*s.fz-(g.sight.z-s.z)*s.fx)
       const offAxis=phase(lateral/max(12,g.ahead),.17,1.19)
       yaw=toward*indicate*(.222+.102*offAxis)-.066*nod*stress
       tilt=-(.052+.061*height)*indicate+.085*nod*stress
     }else if(g.reason==='signal'){
       const t=min(g.dwell,g.clock-lastWord+.42)-.123*(g.index%3||0)
       const rear=phase(t,1.019,1.398)*(1-phase(t,1.753,2.194))
       const cross=phase(t,6.12,6.509)*(1-phase(t,6.798,7.253))
       yaw=-.346*rear+.223*cross
       tilt=-.031*rear+.018*cross
     }
     if(yaw||tilt){
       const road=(1-phase(abs(s.steer||0),.033,.176))*(1-phase(-(s.accel||0),2.17,5.28))
       yaw*=road;tilt*=road
     }
   }
   if(!yaw&&!tilt&&abs(guideYaw)+abs(guideTilt)<.000001){guideYaw=guideTilt=0;return}
   const w=1-Math.exp(-16*dt)
   guideYaw+=max(-2*dt,min(2*dt,(yaw-guideYaw)*w))
   guideTilt+=max(-dt,min(dt,(tilt-guideTilt)*w))
   const head=bones[rig.head].rotation
   head.set(head.x+guideTilt,head.y+guideYaw,head.z+.071*guideYaw,'YXZ')
 }
 function chain(i,j){
   const P=j<0?mesh.position:at[j],R=j<0?mesh.quaternion:rot[j]
   at[i].copy(bones[i].position).applyQuaternion(R).add(P)
   rot[i].multiplyQuaternions(R,bones[i].quaternion)
 }
 function absolute(i,j,r){
   bones[i].quaternion.copy(rot[j]).invert().multiply(r);chain(i,j)
 }
 // Half the elbow angle drives the original independent sleeve hinge in
 // driver.update(). Always solve from the exported bone lengths.
 function solve(a,b,c,parent,effector){
   const A=bind[b].length(),B=bind[c].length()
   d.subVectors(goal,at[a])
   const len=max(.00001,d.length()),r=min(A+B-.00008,max(abs(A-B)+.0001,len))
   d.multiplyScalar(1/len)
   const along=(A*A-B*B+r*r)/(2*r),drop=sqrt(max(0,A*A-along*along))
   pole.addScaledVector(d,-pole.dot(d)).normalize()
   h.copy(d).multiplyScalar(along).addScaledVector(pole,drop).normalize()
   l.copy(d).multiplyScalar(r-along).addScaledVector(pole,-drop).normalize()
   init.copy(bind[b]).normalize().applyQuaternion(rot[parent])
   q.setFromUnitVectors(init,h).multiply(rot[parent]);absolute(a,parent,q)
   init.copy(bind[c]).normalize().applyQuaternion(rot[a])
   q.setFromUnitVectors(init,l).multiply(rot[a]);absolute(b,a,q)
   absolute(c,b,effector)
 }
 // Align the original knuckle ray (-Y) and the back of the palm (+/-X)
 // independently. This keeps fingers pointed around the lever or rim.
 function palm(a,weight,knuckle=true){
   aim.normalize()
   yAxis.copy(aim).negate()
   zAxis.crossVectors(normal,yAxis).multiplyScalar(a).normalize()
   xAxis.crossVectors(yAxis,zAxis)
   handGoal.setFromRotationMatrix(axes.makeBasis(xAxis,yAxis,zAxis))
   hand.slerp(handGoal,weight)
   if(knuckle)v.addScaledVector(aim,-.091)
   goal.lerp(v,weight)
 }
 function update(s){
   if(!driver.ready)return false
   ;({bones,bind,rig,mesh}=driver)
   driver.reset()
   const p=s.boarding?clamp(s.boardProgress??0):1,side=s.doorSide===1?1:-1
   const D=window.CityTourerDoor,open=s.door??0,wide=1-(s.doorMax??1)
   const ground=(x,z)=>s.boardGround?.(x,z)||0
   const t=torso(p,body),cross=side>0?phase(p,.801,.985):0
   const pinch=phase(wide,.129,.412)*phase(p,.277,.357)*(1-phase(p,.418,.557))
   const reach=phase(p,.651,.762)*(1-phase(p,.82,.93)),narrow=wide*reach
   const stand=1-phase(p,.283,.398)
   // Sample the four actual landing points, not the moving hip and
   // airborne ankle. A curb between the passenger and the door is a
   // discrete jump to the height sampler, never to the animation.
   const heelIn=p<.43?ground(side*1.283,.57):0
   const before=p<.422?ground(side*1.539,.481):0
   const after=p>.251&&p<.69?ground(side*1.191,-.078):0
   const step=after>before?phase(p,.261,.318):phase(p,.361,.42)
   const heelOut=mix(before,after,step)
   const stance=stand?min(heelIn,heelOut):0
   const grade=stand*mix(p<.071?ground(side*1.411,.536):0,stance,phase(p,0,.071))
   const drive=phase(p,.941,1),motion=clamp(abs(s.speed||0)*.258)
   const time=s.time||0,steer=s.steer||0,accel=min(7,max(-9,s.accel||0))
   const breath=sin(1.63*time),look=steer*(.245+.246*motion)+.021*sin(1.097*time)+.011*sin(2.27*time)
   const lean=.109*motion*steer-.22*(s.roll||0)+.006*breath
   const transfer=sin(PI*cross)
   const X=side*(t[0]-.099*pinch*phase(p,.307,.371))-.73*cross-side*.237*narrow
   const Y=t[1]+grade*(1-.79*phase(p,.035,.105)*(1-phase(p,.161,.224)))+.052*transfer-.067*pinch*phase(p,.335,.39)
   const Z=t[2]-.045*transfer+.104*narrow
   const turn=t[3]+.235*transfer-.159*pinch,pitch=t[4]+.472*transfer,roll=side*(t[5]-1.017*narrow)+lean*.25*drive
   mesh.position.set(X,0,Z);mesh.rotation.set(0,PI+side*turn,0)
   bones[rig.hip].position.y=Y
   bones[rig.hip].rotation.set(pitch*.74,0,roll*.78,'ZXY');chain(rig.hip,-1)
   const tuck=phase(p,.321,.426)*(1-phase(p,.869,.989)),sit=phase(p,.29,.5)
   bones[rig.head].position.y-=.007*sit+.016*tuck
   bones[rig.chest].position.y-=.012*sit+.014*tuck-.002*drive*breath
   bones[rig.chest].rotation.set(pitch*.26,side*t[6],roll*.22,'ZXY')
   // The moving cabin drives both rigs. Keep the shoulder midpoint on
   // its cockpit trajectory while allowing a restrained bend about it.
   const hit=!s.boarding&&s.impact,shock=hit&&cabin?.impulse?.()
   if(shock){
     const x=shock*max(-1,min(1,hit.side||0)),z=shock*max(-1,min(1,hit.along||0))
     const y=-shock*(.47+.53*clamp(s.bump||0))
     const chest=bones[rig.chest]
     u.lerpVectors(bind[rig.arms[-1].upper],bind[rig.arms[1].upper],.5)
     v.copy(u).applyQuaternion(chest.quaternion)
     chest.rotation.x+=.057*z
     chest.rotation.z+=.034*x
     v.sub(u.applyQuaternion(chest.quaternion))
     u.set(.012*x,.005*y,-.022*z).applyQuaternion(q.copy(rot[rig.hip]).invert())
     chest.position.add(u).add(v)
   }
   chain(rig.chest,rig.hip)
   bones[rig.head].rotation.set(-pitch*(.63-.546*tuck)+.545*phase(p,.015,.082)*(1-phase(p,.146,.246)),side*t[7],-roll*(.55-.397*tuck),'YXZ')
   bones[rig.head].rotation.y+=drive*look
   bones[rig.head].rotation.z+=drive*.631*lean
   bones[rig.head].rotation.x+=drive*(.009*breath-.0057*accel)
   if(s.taxi||called>=0)greetPassenger(s,time)
   if(s.tour&&k.guideSpeaker&&!s.boarding&&!s.parked)guideLook(s,k.guideSpeaker,shock)
   if(shock){
     // A delayed nod as the shoulders take the initial load.
     const follow=shock*(phase(hit.age,.024,.096)-.41)
     bones[rig.head].rotation.x+=.088*follow*max(-1,min(1,hit.along||0))
     bones[rig.head].rotation.z+=.059*follow*max(-1,min(1,hit.side||0))
   }
   bones[rig.skirt].rotation.x=-.31*phase(p,.404,.644)
   for(let a=-1;a<=1;a+=2){
     const inner=a===side,{hip,knee,foot}=rig.legs[a]
     ;(inner?footIn:footOut)(p,f)
     const slide=side>0?phase(p,inner?.731:.826,inner?.915:.986):0
     const floor=1-phase(p,inner?.33:.583,inner?.43:.69)
     const ox=side*f[0],oz=mix(f[2],a<0?-.566:-.568,slide)
     goal.set(mix(ox,a<0?-.246:-.542,slide),f[1]+floor*(inner?heelIn:heelOut)+.126*sin(slide*PI),oz)
     const brake=clamp(s.brake||0),gas=clamp(s.throttle||0)
     if(a<0&&drive){
       goal.x-=.117*brake*drive
       goal.z-=(.015*brake+.009*gas)*drive
       f[4]+=.049*(brake+gas)*drive
     }
     const ang=mix(side*f[3],a<0?-.021:.025,slide)
     hand.setFromEuler(e.set(f[4],PI+ang,0,'YXZ'))
     const seated=phase(p,inner?.443:.637,inner?.575:.779)
     const legYaw=mix(side*turn,0,seated)
     pole.set(-sin(legYaw)-a*mix(.096,.38,seated),.29,-cos(legYaw))
     if(inner){
       const retreat=phase(p,.139,.191)*(1-phase(p,.205,.271))
       pole.x+=side*.453*retreat
       const over=phase(p,.343,.398)*(1-phase(p,.469,.558))
       pole.x-=side*(.458*over+.831*reach)
       pole.y+=.452*over
       const steering=side<0?phase(p,.446,.529)*(1-phase(p,.702,.777)):phase(p,.776,.845)*(1-phase(p,.937,.984))
       pole.lerp(u.set(side<0?.82:-1.384,side<0?.829:.432,.184),steering)
     }else{
       pole.x-=side*.327*pinch
       const steering=side>0?phase(p,.776,.845)*(1-phase(p,.937,.984)):0
       pole.lerp(u.set(.61,.774,.235),steering)
     }
     chain(hip,rig.hip);solve(hip,knee,foot,rig.hip,hand)
   }
   for(let a=-1;a<=1;a+=2){
     const inner=a===side,{upper,lower,hand:wrist,fingers,curl,thumb}=rig.arms[a]
     chain(upper,rig.chest)
     const wheel=phase(p,inner?(side<0?.532:.845):.934,inner?(side<0?.732:.972):1)
     const handle=inner?phase(p,.008,.102)*(1-phase(p,.182,.251)):0
     const pull=inner?0:phase(p,.62,.745)*(1-phase(p,side<0?.928:.84,side<0?.988:.915))
     const lift=phase(p,.298,.444)*(1-phase(p,.55,.735))
     goal.set(a*(.051+.073*lift),-.509+.175*lift,.106+.211*lift).applyQuaternion(rot[rig.chest]).add(at[upper])
     hand.copy(rot[rig.chest])
     pole.set(a*.629,-.41,-.72).applyQuaternion(rot[rig.chest])
     if(!inner){
       const balance=phase(p,.014,.112)*(1-phase(p,.175,.274))
       v.set(side*1.74,.831,.636)
       aim.set(-side*.16,-.954,.284);normal.set(side,.249,.197)
       palm(a,balance,false);pole.lerp(u.set(side*.337,-.19,.637),balance)
     }
     if(handle&&D){
       v.fromArray(D.handle(side,open,s.latch??0))
       const release=phase(p,.166,.221)
       v.x+=side*(.018+.12*release+.017*(1-(s.latch||0)));v.z+=.369*release
       aim.set(-side*.062,-.827,-.375);normal.set(side,.347,.43)
       palm(a,handle);pole.lerp(u.set(side*.685,-.413,.194),handle)
     }
     if(inner){
       const brace=phase(p,.273,.347)*(1-phase(p,.538,.68)),over=phase(p,.357,.514)
       v.set(side*mix(1.124,.593,over),.953-.037*over,.017-.411*over)
       aim.set(.16*side,-.61,-.81);normal.set(-side,.37,.167)
       palm(a,brace,false)
       pole.lerp(u.set(.66*side,-.941,-.382),brace)
     }else if(pinch){
       goal.lerp(u.set(side*1.203,.677,.066),pinch)
       pole.lerp(u.set(side*.027,-.827,.886),pinch)
     }
     if(!inner){
       // A brief brace on the raised knee before reaching back out.
       const thigh=rig.legs[a],assist=phase(p,.329,.466)*(1-phase(p,.553,.698))
       v.lerpVectors(at[thigh.knee],at[thigh.hip],.372)
       v.x+=side*.044;v.y+=.109
       aim.set(-side*.216,-.686,-.674);normal.set(side*.562,.714,-.812)
       palm(a,assist);pole.lerp(u.set(side*.779,-.203,.736),assist)
     }
     if(pull&&D){
       const release=s.boarding==='out'?phase(p,.875,.926)*(1-phase(p,.955,.99)):0
       if(window.CityCabinGrip){
         window.CityCabinGrip(s,v,'pull')
         if(release)v.lerp(window.CityCabinGrip(s,u,'lever'),release)
       }else v.fromArray(D.inside(side,open))
       const angle=D.angle(side,open)
       aim.set(side*.961,-.083,-.411)
       normal.set(-side,.792,.278).applyAxisAngle(u.set(0,1,0),angle)
       palm(a,pull);pole.lerp(u.set(side*.126,-.772,.49),pull)
     }
     const fitted=wheel&&driver.fitted
     const loose=fitted?cabin?.release?.(-a)||0:0
     let offset=0
     if(wheel){
       if(!cabin?.grip?.(-a,v))v.set(-.365-a*.171,.783,-.379)
       // Keep the fitted palm outside the rim. The wrist target comes
       // from the cabin, angled across the leather towards the thumb.
       const y=(v.y-.768)*.953-(v.z+.462)*.302
       normal.set(v.x+.365,y*.953,-y*.302)
       const r=normal.length()
       normal.normalize()
       aim.set(0,-.302,-.953)
       if(fitted){
         const depth=max(.041,(v.y-.768)*.302+(v.z+.462)*.953)
         u.set(normal.y/.953,-normal.x*.953,normal.x*.302).multiplyScalar(a)
         // Fit the 33 mm palm depth beyond the 159 mm rim radius.
         // The bent wrist moves up to 8 mm from its neutral reach.
         offset=120*(r-.185-.005*loose)
         const edge=.1924+.00166*offset+.0035*loose
         aim.addScaledVector(normal,(edge-r)/depth).addScaledVector(u,.422-.045*offset)
         normal.addScaledVector(u,.078+.07*offset)
       }else aim.addScaledVector(normal,-.231)
       palm(a,wheel,false);pole.lerp(u.set(-a*.409,-1,.212),wheel)
     }
     const flex=.221+.792*max(wheel,pull,handle*phase(p,.089,.131))
     bones[fingers].rotation.z=-a*flex;bones[curl].rotation.z=-a*flex*.817
     bones[thumb].rotation.set(-.336*flex,a*.582*flex,-a*.24*flex)
     if(fitted){
       // The Boulevard fingertips are curved in the bind pose. Use the
       // cabin's release phase for the unloaded hand in each transfer.
       bones[fingers].rotation.z=-a*mix(flex,.892-.085*offset-.165*loose,wheel)
       bones[curl].rotation.z=-a*mix(flex*.817,.844-.055*offset-.27*loose,wheel)
       bones[thumb].rotation.set(mix(-.336*flex,-.597+.091*offset,wheel),
          a*mix(.582*flex,-.082-.179*offset,wheel),-a*mix(.24*flex,.554+.019*offset,wheel))
     }
     solve(upper,lower,wrist,rig.chest,hand)
   }
   // The pelvis rolls back first as each thigh goes over the sill.
   // Counter-transform its children to retain the solved hand, eye,
   // ankle and knee targets in car space.
   const sitBack=phase(p,.322,.424)*(1-phase(p,.843,1))
   const seatPitch=.29*phase(p,.334,.438)+.15*sitBack
   if(seatPitch){
     const swing=phase(p,.395,.424)*(1-phase(p,.472,.519))
     const guide=phase(p,.473,.559)*(1-phase(p,.817,.891))
     const heel=phase(p,.377,.431)*(1-phase(p,.553,.629))
     const settle=phase(p,.582,.64)*(1-phase(p,.717,.79))
     const braced=pinch*phase(p,.395,.424)*(1-phase(p,.462,.486))
     // A higher outside foothold shortens the stance. Roll away from
     // the lifted knee before the foot reaches down into the footwell.
     const curb=(phase(heelOut,0,.06)+.34*phase(heelOut,.121,.166))*phase(p,.322,.348)*(1-phase(p,.422,.445))
     const lift=curb*pinch
     // The driver tucks the inner knee around the steering column.
     const column=side<0?phase(p,.45,.488)*(1-phase(p,.54,.62)):0
     const leanBack=.23*pinch*phase(p,.355,.39)*(1-phase(p,.4,.434))+.084*curb*(1-phase(p,.402,.418))
     const pitch=leanBack-.12*column-seatPitch-.126*swing-.159*heel-.25*settle
     const yaw=.31*column+.225*lift*(1-phase(p,.351,.377))+.35*guide-.301*swing+.296*settle-.17*braced
     const roll=.075*column-lift*(.103+.153*(1-phase(p,.367,.389)))+.305*heel-.238*settle+.193*braced
     q.setFromEuler(e.set(pitch,side*yaw,side*roll,'YXZ'))
     bones[rig.hip].quaternion.multiply(q)
     q.invert()
     for(const child of bones[rig.hip].children)if(child.matrixAutoUpdate){
       child.position.applyQuaternion(q)
       child.quaternion.premultiply(q)
     }
   }
   if(p<.064&&driver.walk){
     // Enter from exactly the same idle clip used by the approach.
     const w=phase(p,0,.064)
     for(let i=0;i<bones.length;i++){at[i].copy(bones[i].position);rot[i].copy(bones[i].quaternion)}
     driver.walk(s.time||0,0,0)
     bones[rig.hip].position.y+=grade
     mesh.position.set(X,0,Z);mesh.rotation.set(0,PI+side*turn,0)
     for(let i=0;i<bones.length;i++){
       bones[i].position.lerp(at[i],w);bones[i].quaternion.slerp(rot[i],w)
     }
     bones[rig.hip].position.y+=.0163*sin(w*PI)
   }
   return true
 }
 return {update,marks,spot,dispose(){bones=bind=rig=mesh=null}}
}
window.CityTourerPose=Object.assign(CityTourerPose,{marks,spot})
})()
