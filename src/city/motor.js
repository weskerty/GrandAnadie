// Free driving in the same projected metre space as the street survey. The
// directed centerlines are suggestions for getting in and recovering. Once
// moving, the swept tyre contact patches and traffic determine where we go.
;(()=>{
'use strict'
const {min,max,sqrt,hypot,atan2,sin,cos,tan,abs,sign,floor,PI}=Math
const wrap=a=>atan2(sin(a),cos(a)),clamp=(x,a,b)=>max(a,min(x,b)),ease=(k,t)=>-Math.expm1(-k*t)
const toward=(v,u,d)=>v+clamp(u-v,-d,d)
const route={
 met:[-591.257,-7024.590,3.079491,0,true],fifth:[-456.364,-4999.275,3.076028,0,true],park:[-141.1,-4684.32,3.074],madison:[-267.6,-4373,-.063],
 west:[-1359.609,-5568.080,-.06274657,0,true],south:[-730,-5174,1.506],bryant:[-605,-3804,-1.633],
 times:[-991,-4101,3.078],greene:[0,-86,.002],library:[-433,-3814,1.51],
 transverse:[-619.490314,-6804.713257,-1.510124,0,true],crosstown:[-1424.834708,-7317.646249,1.413495,0,true],
 soho:[0,-86,.002],cpw:[-1359.609,-5568.080,-.06274657,0,true],plaza:[-643,-5179,-1.633]
}
function parse(id){
 if(!id||id==='drive')return route.met
 const near=id.startsWith('drive/near/')
 const key=id.slice(near?11:6)
 if(Object.hasOwn(route,key))return route[key]
 if(!/^-?\d{1,8}\/-?\d{1,8}\/-?\d{1,5}\/[0-2]$/.test(key))return null
 const [x,z,a,m]=key.split('/').map(Number)
 if(x< -6800000||x>5100000||z< -19900000||z>3940000||abs(a)>31416)return null
 return [x*.001,z*.001,a*.0001,m,!near]
}
// Replay the same road and tyre probes offline when validating the map's
// driving links. Park trails and upper pedestrian landings can never be a
// shortcut between disconnected pieces of asphalt.
function roadProfile(k,inDistrict){
 const map=k.survey
 function level(x,z){
   // Maritime survey under the Broadway lift span is canal water.
   // Keep solid posts (null) distinct from the ends of the deck.
   if(z< -18120&&z> -18339&&x> -2675&&x< -2575){
     const deck=window.Landmarks?.broadwayBridge?.roadLevel?.(x,z)
     if(deck!==undefined)return deck
   }
   if(inDistrict(x,z)){
     let walk=false
     for(let i=0;i<map.X.length;i++){
       const d=map.W[i]-abs(map.X[i]-x)
       if(d>3.34)return -.145
       if(d>.43)walk=true
     }
     for(let j=0;j<map.Z.length;j++){
       const d=map.H[j]-abs(map.Z[j]-z)
       if(d>3.3)return -.145
       if(d>.43)walk=true
     }
     return walk?0:null
   }
   return k.world?.measure(x,z,true)
 }
 function surface(x,z){return level(x,z)===-.145}
 // Slightly recede bumper probes so the overhang can nose over a low kerb
 // before the tyres touch it. Both long edges stay inside the road mesh.
 function fits(x,z,u,w,margin=0,test=surface){
   if(!test(x,z))return false
   const r=.85+margin,l=1.55+margin
   for(let i=-1;i<=1;i+=2){
     const a=x+i*l*u,b=z+i*l*w
     if(!test(a-r*w,b+r*u)||!test(a+r*w,b-r*u)||!test(x+i*(2.22+margin)*u,z+i*(2.22+margin)*w))return false
   }
   return test(x-w*r,z+u*r)&&test(x+w*r,z-u*r)
 }
 return {surface,fits,level}
}
function CityMotor(k,inDistrict){
 const {T,camera:cam}=k
 const root=new T.Group(),seat=new T.Vector3(),v=new T.Vector3()
 root.name='Touring / electric fastback'
 const s={x:0,z:0,y:0,yaw:0,fx:0,fz:-1,speed:0,steer:0,wheel:0,brake:0,headlights:false,
   reverse:false,cockpit:false,active:false,time:0,dt:0,halfLength:2.43,halfWidth:.965,
   travel:0,pitch:0,roll:0,throttle:0,stopped:'',distance:0,roadHeight:grade,queueSignal:null,
   door:0,doorSide:-1,doorMax:1,rearDoor:false,latch:0,boarding:null,boardProgress:1,guardDoor:null,
   taxi:false,hired:false,tour:false,taxiFare:0,repairCount:0,startCount:0,grip:1,
   suspension:new Float32Array(4),wheelLoad:new Float32Array(4),surface:'asphalt',assist:false,roadHits:[],roadCount:0,
   damage:new Float32Array(6),wear:0,impact:null,drift:0,spin:0,slip:0,scrape:0,bump:0,indicator:0,blink:false,parked:false,guide:null}
 let board,approach
 const entryDemo=typeof location!=='undefined'&&new URLSearchParams(location.search).has('enter')
 let intent=null,body,cabin,prepared=false,warming=false,alive=true,timeout=0,view=0
 const shoulderStop=2.425
 let shoulder=false,pan=0,tilt=0,focus=0,drag=0,zoom=0,boom=6.38,lift=0,hold=0,wantExit=false
 let yawCam=0,pitchCam=0,rollCam=0,lookBack=false,roadYaw=NaN,lastInfoX=1e5,lastInfoZ=1e5
 let resetHeld=-1,resetStamp=0
 const labels=['Manhattan','Grand touring'],dials={speed:'',gear:'',note:'',mode:''}
 const $=id=>document.getElementById(id)
 const hud=$('motor'),control=$('drive'),pace=$('motor-speed'),gear=$('motor-gear'),note=$('motor-note')
 const label=$('motor-view'),lights=$('motor-lights')
 let wantedRoad=null
 const rideMotion=()=>k.world?.motion?.v
 const effects=window.CityImpactFX?.(k,s)
 const guide=window.CityDriveGuide?.(k,s,ordinal)
 const {surface,fits,level}=roadProfile(k,inDistrict)
 function asphalt(x,z){
   if(inDistrict(x,z))return (k.sohoGrade||0)-.145
   // Terrace Drive is above the walkable Bethesda gallery.
   if(x> -962&&x< -838&&z> -6178&&z< -6125&&window.ParkDrive&&k.height)return ParkDrive.height(k,x,z)
   if(z< -6700&&z> -7400&&x< -570&&x> -1480&&window.CityTransverse&&k.height)return CityTransverse.ground(k.height,x,z)-.145
   if(z< -18120&&z> -18339&&x> -2675&&x< -2575){
     const y=window.Landmarks?.broadwayBridge?.vehicleGround?.(x,z)
     if(Number.isFinite(y))return y-.145
   }
   return (k.height?.(x,z)||0)-.145
 }
 // Layer heights in CityGeometry are material IDs as well as elevations.
 // In particular, -.135 is water, only 1 cm above the nominal roadbed.
 function paved(v){return v===0||v===.007||v===.014||v===.017||v===-.19}
 function curbLift(x,z,v){
   if(!paved(v))return 0
   const h=inDistrict(x,z)?k.crossingHeight?.(x,z):k.shared?.cityRamp?.(x,z,v)
   return .145+(h??v)
 }
 function grade(x,z){
   return asphalt(x,z)+curbLift(x,z,level(x,z))
 }
 // Keep deliberate player movement separate from road-only placement,
 // lane validation and pickup. Only leave the cheap asphalt path at a
 // sidewalk, plaza, hard/grass median or a land seam between them.
 function supported(x,z){
   const v=level(x,z)
   if(v===-.145)return true
   if(!paved(v))return false
   if(inDistrict(x,z)){
     for(const b of k.blocks||[])if(abs(x-b[0])<b[2]+.22&&(x-b[0])**2+(z-b[1])**2<(b[2]+.22)**2)return false
     return true
   }
   if(!k.world.valid?.(x,z,true))return false
   // The walking solver also allows elevated landings and stairs. Keep
   // those separate from a low kerb even if a sidewalk continues below.
   return !k.world.height||abs(k.world.height(x,z)-asphalt(x,z))<=.225
 }
 let support=surface,onPavement=false,probePavement=false
 // Record which surface supported the candidate. Only place() commits
 // it, so the usual asphalt path needs no extra chassis queries.
 function travelFits(x,z,u,w,margin=0){
   probePavement=!fits(x,z,u,w,margin)
   return !probePavement||support===supported&&fits(x,z,u,w,margin,supported)
 }
 // Four-axis SAT. Query the traffic representation used for simulation,
 // including the two separately moving sections of articulated buses.
 let px,pz,py,pu,pw,pl,pr,penetration,hit
 const obstacle={nx:0,nz:0,along:0,side:0,vx:0,vz:0,body:null}
 // The curb and lane solver still sees people during placement, door
 // clearance and assisted stops. In manual motion collect soft contacts
 // separately. Only the pose actually reached may deliver an impulse.
 let manual=false
 const contacts=[]
 function candidate(o,cycle,x,z,vx,vz,y){
   if(o&&k.roadActors?.hidden(o))return
   contacts.push({o,cycle,x,z,vx,vz,y})
 }
 function roadImpact(q){
   const {o,cycle,x,z,vx,vz,y}=q
   if(o&&k.roadActors?.hidden(o))return
   const u=s.fx,w=s.fz,dx=x-s.x,dz=z-s.z
   const f=dx*u+dz*w,r=dz*u-dx*w,front=clamp(f,-2.39,2.39),lateral=clamp(r,-.94,.94)
   const lf=f-front,lr=r-lateral,d=hypot(lf,lr)
   if(d>(cycle?1.11:.408))return
   const nf=d>.0001?lf/d:abs(f)>.9?sign(f):0,nr=d>.0001?lr/d:nf?0:sign(r)
   const nx=nf*u-nr*w,nz=nf*w+nr*u
   const tx=s.speed*u-s.drift*w,tz=s.speed*w+s.drift*u
   const rvx=tx-vx,rvz=tz-vz,closing=rvx*nx+rvz*nz
   if(closing<-.04||hypot(tx,tz)<.14)return
   // Grazes carry a little tangential velocity, with much less kick
   // than a bumper at right angles. Resolve each actor once per contact.
   const slides=rvz*nx-rvx*nz
   const strength=hypot(max(0,closing),.26*slides)
   if(strength<.14)return
   const kind=cycle?'cycle':'pedestrian'
   if((!o||!k.roadActors)&&s.roadHits.some(a=>a.kind===kind&&a.age<1.4&&hypot(a.x-x,a.z-z)<.41))return
   const ratio=(cycle?95:74)/(mass+(cycle?95:74))
   const dv=min(1.22,max(0,closing)*ratio*.93),side=lateral/.94,along=front/2.39
   const evt={id:++s.roadCount,kind,x,y,z,nx,nz,vx,vz,tx,tz,age:0,
     speed:strength,closing,along,side,drift:slides,fx:u,fz:w}
   if(o&&k.roadActors?.hit(o,evt)===false)return
   s.roadHits.unshift(evt)
   if(s.roadHits.length>8)s.roadHits.pop()
   s.speed-=nf*dv
   s.drift=clamp(s.drift-nr*dv,-7.8,7.8)
   s.spin=clamp(s.spin+(nf*lateral-nr*front)*dv*.093,-1.1,1.1)
   vp-=nf*dv*.079;vr+=nr*dv*.116
   vy+=min(.095,dv*.152)
   shockF=clamp(shockF+nf*dv*.024,-.095,.095)
   shockR=clamp(shockR+nr*dv*.029,-.083,.083)
   s.bump=max(s.bump,min(.53,strength*.042))
   if(cycle&&strength>3.9)damage(side,along,-nf,'cycle',min(5.1,.28*strength))
 }
 function pushFixture(b){
   const f=k.world?.motion?.f
   if(!f?.impact||b.down)return
   const xf=b.x-s.x,zf=b.z-s.z
   const along=clamp((xf*s.fx+zf*s.fz)/2.39,-1,1),side=clamp((zf*s.fx-xf*s.fz)/.94,-1,1)
   const speed=hypot(s.speed,s.drift)
   if(speed<.1)return
   // Spread loose objects away from the struck corner. Their inertia
   // takes only a fraction of the car's momentum.
   const a=s.speed/speed,c=s.drift/speed+side*.51,m=hypot(a,c)
   const fx=a/m,fz=c/m,nx=fx*s.fx-fz*s.fz,nz=fx*s.fz+fz*s.fx
   const closing=max(0,fx*s.speed+fz*s.drift)
   if(!f.impact(b,nx,nz,closing))return
   const impulse=min(2.14,closing*b.mass/(mass+b.mass))
   s.speed-=fx*impulse;s.drift-=fz*impulse
   s.spin=clamp(s.spin+(fx*side-fz*along*2.39)*impulse*.138,-1.38,1.38)
   vp-=fx*impulse*.087;vr+=fz*impulse*.112;vy+=min(.132,impulse*.19)
   shockF=clamp(shockF+fx*impulse*.032,-.095,.095)
   shockR=clamp(shockR+fz*impulse*.037,-.083,.083)
   s.bump=max(s.bump,min(.68,impulse*.69))
   s.impact={id:++impactId,x:b.x,y:b.ground+.32,z:b.z,nx:-nx,nz:-nz,side,along,
     kind:b.part,normalSpeed:closing,speed,age:0}
   if(closing>2.6){
     previousFold.set(s.visibleDamage)
     damage(side,along,-fx,b.part,min(b.part==='lamp'?11.2:8,impulse*4.6))
   }
 }
 function test(cx,cz,fx,fz,l,r,speed,h,kind,phase,reason,handle,rider,fixture){
   if(abs(py-h)>2.1)return
   const dx=cx-px,dz=cz-pz,along=abs(pu*fx+pw*fz),side=abs(pu*fz-pw*fx)
   const f=dx*pu+dz*pw,t=dz*pu-dx*pw,a=dx*fx+dz*fz,b=dz*fx-dx*fz
   const u=pl+along*l+side*r-abs(f),v=pr+along*r+side*l-abs(t)
   const w=l+along*pl+side*pr-abs(a),q=r+along*pr+side*pl-abs(b)
   const overlap=min(u,v,w,q)
   if(overlap<=0)return
   // Let the shoes hold at parking speed. Once a real collision shears
   // a lamp, its shaft is free and no longer a wall for subsequent probes.
   if(manual&&fixture?.mass&&k.world.motion.f.locked?.(fixture,hypot(s.speed,s.drift))===false){
     contacts.push({fixture})
     return
   }
   if(manual&&kind==='cycle'){
     if(abs(py-h)<1.58)candidate(rider||handle,true,cx,cz,fx*speed,fz*speed,h)
     return
   }
   if(overlap<=penetration)return
   penetration=overlap;hit=kind
   // Normal along the minimum translation axis, pointing towards us.
   let nx,nz
   if(overlap===u){nx=-sign(f)*pu;nz=-sign(f)*pw}
   else if(overlap===v){nx=sign(t)*pw;nz=-sign(t)*pu}
   else if(overlap===w){nx=-sign(a)*fx;nz=-sign(a)*fz}
   else {nx=sign(b)*fz;nz=-sign(b)*fx}
   const nf=nx*pu+nz*pw,nr=nz*pu-nx*pw
   obstacle.nx=nx;obstacle.nz=nz
   obstacle.along=abs(nf)>.24?-sign(nf):clamp(f/pl,-1,1)
   obstacle.side=abs(nr)>.24?-sign(nr):clamp(t/pr,-1,1)
   obstacle.body=handle;obstacle.vx=fx*speed;obstacle.vz=fz*speed
   // At a parallel bumper the resultant acts at the centre of the
   // shared interval, not at the centre of the other vehicle. If one
   // face is angled, intersect its support corner with that interval.
   // Use the actual collision boxes, not the meshes' visual overhangs.
   if(handle){
     const na=nx*fx+nz*fz,nb=nz*fx-nx*fz
     const du=abs(na)>.031?sign(na)*l:0,dv=abs(nb)>.031?sign(nb)*r:0
     const contactF=f+du*(pu*fx+pw*fz)+dv*(pw*fx-pu*fz)
     const contactR=t+du*(pu*fz-pw*fx)+dv*(pu*fx+pw*fz)
     const openF=(du?0:l*along)+(dv?0:r*side)
     const openR=(du?0:l*side)+(dv?0:r*along)
     obstacle.armF=abs(nf)>.031?-sign(nf):.5*(clamp((contactF-openF)/pl,-1,1)+clamp((contactF+openF)/pl,-1,1))
     obstacle.armR=abs(nr)>.031?-sign(nr):.5*(clamp((contactR-openR)/pr,-1,1)+clamp((contactR+openR)/pr,-1,1))
   }
 }
 // Project crosswalk users and the moving lane ahead into car space.
 // Progressive braking gives people room to finish crossing before the
 // swept contact test. Steering always remains under the driver's control.
 let pathSign=1,pathSpeed=0,limit=Infinity,hazard='',curve=0
 function rangeLimit(X,Z,u,w,l,r,speed,h,kind,phase,reason){
   const walk=kind==='pedestrian'
   if(!s.assist)return
   if(abs(s.y-h)>(walk?1.58:2.1))return
   const dx=X-s.x,dz=Z-s.z,along=(dx*s.fx+dz*s.fz)*pathSign
   if(along<.4)return
   const tangent=(u*s.fx+w*s.fz)*pathSign,right=w*s.fx-u*s.fz
   const across=dz*s.fx-dx*s.fz
   const depth=walk?.29:abs(tangent)*l+abs(right)*r,width=walk?.31:abs(tangent)*r+abs(right)*l
   const gap=along-depth-2.43
   const head=speed*tangent,drift=speed*right
   const t=clamp(gap/max(1.4,pathSpeed-head),0,1.76)
   const turn=clamp(curve*along*(along+pathSign*2.92)*.5,-6,6)
   // A long bus can be almost parallel while the lane bends by a few
   // centimetres over our braking distance. Ease off early at speed,
   // releasing the preview margin at parking pace or alongside it.
   const nearBus=(kind==='bus'||kind==='trailer')&&abs(tangent)>.965
   const extra=nearBus?.15*clamp(min((pathSpeed-1.8)*.16,gap*.42),0,1):0
   const side=across-turn,buffer=.987+width+(walk?.18:.034)+extra
   const predicted=abs(side+drift*t)
   if(abs(side)>buffer&&predicted>buffer)return
   if(predicted>buffer+.41&&abs(side)<=buffer&&gap>max(.4,pathSpeed*.18))return
   if(!walk&&gap<-.01&&abs(side)>width+.82)return
   // Beyond a tight bend the tangent is no longer a useful approximation.
   if(abs(curve)*along>.68&&gap>2)return
   const spare=gap-(walk?1.15:kind==='cycle'?.75:.73)
   const lead=max(0,head),safe=spare<=0?min(lead,max(0,(gap-.18)*3)):
     sqrt(lead*lead+max(0,spare)*(walk?11.8:10.6)*s.grip)
   if(safe<limit){
     limit=safe;hazard=kind
     s.queueSignal=reason==='signal'&&(phase==='red'||phase==='amber')?phase:null
   }
 }
 function person(X,Z,u,w,speed,h){
   rangeLimit(X,Z,u,w,.29,.29,speed,h,'pedestrian')
 }
 // Use the visible upright parts of curbside fixtures for tire sweeps,
 // door swings and optional brake assist. Empty bays remain accessible.
 function barriers(boxes,kind,visit){
   if(!boxes?.length)return
   for(const b of boxes)visit(b.x,b.z,b.dx,b.dz,b.len*.5,b.width*.5,0,b.ground??grade(b.x,b.z)+.145,
     kind||b.part||b.kind,null,null,null,null,b.mass?b:null)
 }
 function streetBoxes(x,z,r,visit){
   barriers(k.world?.motion?.a?.boxes?.(x,z,r+1),'wall',visit)
   barriers(k.steam?.boxes?.(x,z,r+1),'utility',visit)
   barriers(k.docks?.boxes?.(x,z,r+1),'dock',visit)
   barriers(k.busStops?.boxes?.(x,z,r+1),'shelter',visit)
   barriers(window.BroadwayCycles?.boxes?.(x,z,r+1),null,visit)
   barriers(k.world?.motion?.f?.boxes?.(x,z,r+1),null,visit)
 }
 function guard(forward,reverse){
   limit=Infinity;hazard='';s.queueSignal=null
   pathSpeed=abs(s.speed)
   if(!s.assist||!forward&&!reverse&&pathSpeed<.05)return
   pathSign=pathSpeed>.05?sign(s.speed):reverse?-1:1
   curve=-tan(s.steer)/2.92
   const range=min(54,5.7+pathSpeed*pathSpeed*.112/s.grip)
   rideMotion()?.nearCars?.(s.x,s.z,range,rangeLimit)
   streetBoxes(s.x,s.z,range,rangeLimit)
   k.world.motion?.p?.nearPeds?.(s.x,s.z,range,person)
 }
 function foot(X,Z,u,w,speed,h,person){
   if(abs(py-h)>1.63)return
   const dx=X-px,dz=Z-pz
   const depth=abs(dx*pu+dz*pw),side=abs(dx*pw-dz*pu)
   const d=min(pl+.31-depth,pr+.28-side)
   if(manual){
     if(d>0)candidate(person,false,X,Z,u*speed,w*speed,h)
     return
   }
   if(d>penetration){penetration=d;hit='pedestrian'}
 }
 function occupied(x,z,u,w,l=2.465,r=1){
   if(contacts.length)contacts.length=0
   px=x;pz=z;pu=u;pw=w;pl=l;pr=r;py=grade(x,z)+.145;penetration=0;hit=''
   rideMotion()?.nearCars?.(x,z,l+r,test)
   streetBoxes(x,z,l+r,test)
   k.world?.motion?.p?.nearPeds?.(x,z,l+r+.4,foot)
   return penetration
 }
 function ordinal(raw){
   return String(raw||'Manhattan').replace(/\s+/g,' ').replace(/\b(\d+) (Street|Avenue)\b/g,
     (_,n,a)=>n+((n%100>10&&n%100<14)?'th':['th','st','nd','rd'][n%10]||'th')+' '+a)
 }
 // road rows = XZ XZ in decimetres, street id, half width, type, direction
 function streets(x,z,yaw,range,forEntry){
   const u=sin(yaw),w=-cos(yaw),out=[]
   for(const cell of k.world.live.values()){
     const rows=cell.data?.r
     if(!rows)continue
     for(const row of rows){
       if(row[6]!==1||row[5]<19)continue
       const a=row[0]*.1,b=row[1]*.1,du=row[2]*.1-a,dw=row[3]*.1-b
       if(abs(a-x)>range+abs(du)||abs(b-z)>range+abs(dw))continue
       const len=sqrt(du*du+dw*dw)
       if(len<.5)continue
       const dx=du/len,dz=dw/len,t=clamp((x-a)*dx+(z-b)*dz,0,len)
       const X=a+dx*t,Z=b+dz*t,d=(X-x)**2+(Z-z)**2
       if(d>range*range)continue
       const dot=dx*u+dz*w,dir=row[7]||sign(dot)||1
       const W=row[5]*.1,score=d+(forEntry?95*(1-dot*dir)+max(0,6-W)*15+max(0,12-len)*2:
          (1-abs(dot))*10)
       out.push({row,X,Z,fx:dir*dx,fz:dir*dz,len,W,d,score,t:dir>0?t:len-t})
     }
   }
   return out.sort((a,b)=>a.score-b.score)
 }
 // Trip planning starts where the walker is standing. Check the approach
 // before navigation teardown as well as the selected lane, since a
 // platform or an underground passage can share a street's coordinates.
 function canPickup(foot){
   if(!foot||!Number.isFinite(foot.x+foot.z+foot.eye))return false
   const ground=inDistrict(foot.x,foot.z)?k.sohoGrade||0:k.height?.(foot.x,foot.z)||0
   return abs(foot.eye-1.655-ground)<=1.85
 }
 function localPickup(foot,x,z){
   return (x-foot.x)**2+(z-foot.z)**2<=foot.local**2&&abs(foot.eye-1.655-grade(x,z))<=2.15
 }
 function find(x,z,yaw,exact=false,range=160,foot=null){
   if(exact){
     const u=sin(yaw),w=-cos(yaw)
     // Keep named starts and restored driving views in the requested lane,
     // even when a vehicle has just moved into the saved space.
     for(const d of [0,3.5,-3.5,7,-7,11,-11,17,-17]){
       const a=x+u*d,b=z+w*d
       if((!foot||localPickup(foot,a,b))&&fits(a,b,u,w)&&!occupied(a,b,u,w,d?3.05:2.53,1.015))return [a,b,yaw]
     }
   }
   const roads=streets(x,z,yaw,range,true)
   let best=Infinity,slot=null
   for(let c of roads){
     if(c.score>best)break
     const {row,X,Z,fx,fz,W,t,len}=c
     const side=row[7]?0:W>=3.35?min(W*.42,2.35):.62
     const edge=min(len*.27,9),middle=clamp(t,edge,len-edge)-t
     const lanes=!row[7]?[side,side+2.98,side*.62,0]:W>=6?[0,3.06,-3.06,1.55,-1.55]:[0,1.24,-1.24]
     for(let d of [0,-6.8,6.8,-13.7,13.7,-21,21,-29,29]){
       const offset=middle+d
       if(t+offset<.25||t+offset>len-.25)continue
       const base=c.score+offset*offset
       if(base>=best)continue
       for(let lane of lanes){
         if(abs(lane)>W-.99)continue
         let score=base+abs(lane-side)*5
         if(score>=best)continue
         const a=X+fx*offset-fz*lane,b=Z+fz*offset+fx*lane
         if(foot&&!localPickup(foot,a,b))continue
         if(!fits(a,b,fx,fz,.14)||occupied(a,b,fx,fz,3.88,1.115))continue
         if(!surface(a+fx*4.25,b+fz*4.25))continue
         // Compare the visible queue down each lane. The clearance probe
         // extends forward only. A parked car behind needn't rule out a start.
         if(occupied(a+fx*16,b+fz*16,fx,fz,16,1.04)){
           score+=occupied(a+fx*6.8,b+fz*6.8,fx,fz,6.8,1.075)?270:109
         }
         if(best<=score)continue
         slot=[a,b,atan2(fx,-fz)];best=score
       }
     }
     if(slot&&best<3)return slot
   }
   return slot
 }
 function roadInfo(){
   if((s.x-lastInfoX)**2+(s.z-lastInfoZ)**2<13)return
   lastInfoX=s.x;lastInfoZ=s.z
   const roads=streets(s.x,s.z,s.yaw,116,false),c=roads[0]
   roadYaw=NaN
   if(!c)return
   const street=k.world.plan.streets,id=c.row[4]
   labels[0]=ordinal(street[id])
   const dot=s.fx*c.fx+s.fz*c.fz
   if(c.d<(c.W+1)**2&&abs(dot)>.85)roadYaw=atan2(c.fx,-c.fz)+(dot<0?PI:0)
   const next=roads.find(v=>v.row[4]!==id&&abs(s.fx*v.fx+s.fz*v.fz)<.65&&
     (v.X-s.x)*s.fx+(v.Z-s.z)*s.fz> -3)
   labels[1]=next?(next.d<110?'At ':'Toward ')+ordinal(street[next.row[4]]):'Manhattan'
 }
 // Localize a solid edge only if a swept probe loses support. Recover
 // its normal from a small ring, rather than kicking back along the car.
 const probes=[0,2.22,0,-2.22,-.85,1.55,.85,1.55,-.85,-1.55,.85,-1.55,-.85,0,.85,0,0,0]
 const rim=Array.from({length:16},(_,i)=>[cos(PI*i/8),sin(PI*i/8)])
 const edge={nx:0,nz:0,along:0,side:0,vx:0,vz:0,body:null}
 function boundary(x,z,fx,fz){
   let first=1,endX=x,endZ=z,dx=s.x-x,dz=s.z-z,r=0,f=0
   for(let i=0;i<probes.length;i+=2){
     const a=probes[i],b=probes[i+1],u=x-fz*a+fx*b,w=z+fx*a+fz*b
     if(support(u,w))continue
     const U=s.x-s.fz*a+s.fx*b,W=s.z+s.fx*a+s.fz*b
     let lo=0,hi=first
     if(first<1&&support(U+(u-U)*hi,W+(w-W)*hi))continue
     for(let j=0;j<5;j++){
       const v=(lo+hi)*.5
       if(support(U+(u-U)*v,W+(w-W)*v))lo=v
       else hi=v
     }
     if(hi>=first&&i&&r*r+f*f>0)continue
     endX=U+(u-U)*hi;endZ=W+(w-W)*hi;dx=U-u;dz=W-w
     r=a;f=b;first=hi
   }
   let nx=0,nz=0
   for(const v of rim){
     if(support(endX+.114*v[0],endZ+.114*v[1])){nx+=v[0];nz+=v[1]}
   }
   if(nx*dx+nz*dz<.000001){nx=dx;nz=dz}
   let mag=hypot(nx,nz)
   if(mag<1e-8){nx=-s.fx*(sign(s.speed)||1);nz=-s.fz*(sign(s.speed)||1);mag=1}
   edge.nx=nx/mag;edge.nz=nz/mag
   edge.along=abs(f)>2?sign(f):f/2.27
   edge.side=r/.85
   edge.kind=support===supported||k.world.valid?.(endX-edge.nx*.4,endZ-edge.nz*.4,true)===false?'wall':'kerb'
   return edge
 }
 // Planar contact solver. Drift and spin are residual velocities in the
 // local vehicle frame, in m/s and rad/s, on top of the rolling motion.
 let impactId=0,contactLock=0,rest=0,repairTime=0,shockF=0,shockR=0
 let lastBody=null,lastKind=''
 // Record the permanent loss of panel length at contact, then let the
 // visible crease propagate over the first few frames. A second strike
 // starts from the current deformation, including when braking at 15 fps.
 const previousFold=new Float32Array(6),shell=Object.create(s)
 shell.damage=s.visibleDamage=new Float32Array(6)
 function shape(){
   const e=s.impact,fold=s.visibleDamage
   if(!e||e.age>=.102){
     fold.set(s.damage)
     return
   }
   const t=clamp((.007+e.age)/(.062+min(.047,e.normalSpeed*.0028)),0,1)
   const depth=t*(2-t)
   for(let i=0;i<6;i++)fold[i]=previousFold[i]+depth*(s.damage[i]-previousFold[i])
 }
 function release(repair){
   resetHeld=-1
   if(repair){s.damage.fill(0);s.wear=0}
   s.visibleDamage.set(s.damage)
   s.impact=null;s.roadHits.length=0;s.suspension.fill(0)
   contactLock=rest=repairTime=shockF=shockR=0;lastBody=null;lastKind=''
   s.spin=s.drift=s.bump=s.slip=s.scrape=0;s.assist=false
   effects?.reset()
 }
 function crease(id,w){
   s.damage[id]+=clamp(w,0,1)*(1-s.damage[id])
   s.wear=max(s.wear,s.damage[id])
 }
 function damage(side,along,normal,kind,closing){
   // Bumper crush scales with the normal kinetic energy. A broad hit
   // folds the full apron, a glancing one works only the struck corner.
   const d=clamp((closing-(kind==='kerb'?2.8:1.1))*.069,0,1)
   const a=d*(.36+.64*d)*(kind==='kerb'?.54:1)
   if(!a)return
   const end=along<0?4:0
   if(abs(along)>.53||abs(normal)>.8){
     const w=a*clamp(.26+abs(normal)*.87,.26,1)
     crease(end,w*clamp(1-side*1.08,0,1))
     crease(end+1,w*clamp(1+side*1.08,0,1))
   }
   if(abs(side)>.38)crease(side<0?2:3,a*clamp(1.44-abs(along)*.52-abs(normal)*.65,.1,1))
 }
 // Use angular inertia m * 2.24 m² about the up axis. The lane solver
 // exposes the other body's contact velocity and effective inverse masses,
 // so a turning corner or a moving cab reacts to the same world impulse.
 const partner={vx:0,vz:0,invMass:0,invTangent:0},mass=1860
 function strike(o,kind,dt,rate){
   const {nx,nz}=o,traffic=o.body&&rideMotion()
   const nf=nx*s.fx+nz*s.fz,nr=nz*s.fx-nx*s.fz
   const along=traffic?.contact?o.armF:o.along,side=traffic?.contact?o.armR:o.side
   const f=along*2.37,r=side*.942,lever=f*nr-r*nf
   const x=s.x+s.fx*f-s.fz*r,z=s.z+s.fz*f+s.fx*r
   const pair=traffic?.contact?.(o.body,x,z,-nx,-nz,partner)
   const dynamic=pair&&partner.invMass>0
   const other=pair?partner:o
   const vx=s.speed*s.fx-s.drift*s.fz-other.vx,vz=s.speed*s.fz+s.drift*s.fx-other.vz
   const closing=max(0,-vx*nx-vz*nz-lever*rate)
   const arm=-(f*nf+r*nr)
   const slide=vx*nz-vz*nx+(dynamic?arm*rate:0),tangent=abs(slide)
   const curb=kind==='kerb',speed=abs(s.speed)
   const repeated=kind===lastKind&&o.body===lastBody&&s.impact&&s.impact.age<1.6
   const fresh=closing>.62&&(!repeated||!contactLock&&closing>max(1.64,.24*s.impact.normalSpeed))
   const bounce=fresh?min(.193,closing*.022)*(curb?.81:1):0
   const j=closing*(1+bounce)/(1+lever*lever/2.24+(dynamic?mass*partner.invMass:0))
   // Coulomb friction at the contact, clamped so a grazing tap cannot
   // remove all the momentum along the rail. Transmit even small pushes.
   const drag=dynamic?clamp(-slide/(1+arm*arm/2.24+mass*partner.invTangent),-.26*j,.26*j):0
   if(dynamic&&j>1e-5)traffic.impact(o.body,-nx,-nz,closing,x,z,
     -mass*(j*nx+drag*nz),-mass*(j*nz-drag*nx))
   if(fresh){
     s.impact={id:++impactId,x,y:grade(x,z)+(curb?.144:.49),z,nx,nz,side,along,kind,
       normalSpeed:closing,speed,age:0}
     lastBody=o.body;lastKind=kind;contactLock=.265
     if(!dynamic&&o.body)traffic?.impact?.(o.body,-nx,-nz,closing,x,z)
     previousFold.set(s.visibleDamage)
     damage(side,along,nf,kind,closing)
     // Compression at the front or the struck sill. A raised kerb also
     // lifts the chassis directly. Release the springs to settle it.
     vp+=clamp(nf*j*.037,-.46,.46)
     vr+=clamp(-nr*j*.088,-.67,.67)
     vy+=min(curb?.47:.19,j*(curb?.063:.019))
     shockF=clamp(shockF-nf*j*.011,-.095,.095)
     shockR=clamp(shockR-nr*j*.012,-.083,.083)
     s.bump=max(s.bump,min(1,closing*.147))
     s.slip=max(s.slip,clamp((j-1.6)*.13,0,1))
     if(closing>3.5&&abs(nf)>.67)rest=min(.52,.208+.018*closing)
   }else if(s.impact&&s.impact.kind===kind&&tangent>.45){
     s.impact.x=x;s.impact.z=z;s.impact.nx=nx;s.impact.nz=nz
   }
   const maxSpin=dynamic?2.64:1.94
   s.spin=clamp(s.spin+(j*lever+drag*arm)/2.24,-maxSpin,maxSpin)
   s.speed+=nf*j+nr*drag
   s.drift+=nr*j-nf*drag
   // Only a fixed obstacle needs the final velocity projection. Repeating
   // that constraint against a moving body would erase its share of momentum.
   if(!dynamic){
     const carry=clamp(other.vx*nx+other.vz*nz,-24,3.4)
     const into=min(0,s.speed*nf+s.drift*nr-carry-bounce*closing*.8)
     const alongFace=(s.speed*nr-s.drift*nf)*min(.23,j*.061+dt*.43)
     s.speed-=nf*into+nr*alongFace
     s.drift+=-nr*into+nf*alongFace
   }
   s.speed=clamp(s.speed,-9.8,s.tope||24)
   s.drift=clamp(s.drift,-7.8,7.8)
   if(tangent>.45)s.scrape=max(s.scrape,min(1,(tangent-.45)*.09))
   if(!(dynamic&&fresh)&&(speed<.44&&closing<1.35&&abs(s.drift)<.48&&abs(s.spin)<.32||abs(s.speed)<.105&&abs(s.drift)<.17&&abs(s.spin)<.14)){
     s.speed=s.drift=s.spin=0;s.stopped=kind;s.brake=1;s.throttle=0
   }else if(fresh&&closing>1.3)s.brake=1
 }
 function place(x,z,yaw,fx,fz,d){
   onPavement=probePavement
   s.x=x;s.z=z;s.yaw=wrap(yaw);s.fx=fx;s.fz=fz
   s.wheel+=d/.354;s.distance+=abs(d);s.travel+=d
   if(manual)for(let i=0;i<contacts.length;i++){
     const q=contacts[i]
     if(q.fixture)pushFixture(q.fixture)
     else roadImpact(q)
   }
 }
 // Signed bicycle kinematics measured at the rear axle. The steering rack
 // unwinds faster than it winds up. Reduce authority at speed to keep lane
 // changes on a keyboard controllable without restricting direction.
 function roadGrip(){
   const wet=clamp(k.weather?.wet??k.atmosphere?.wet??0,0,1)
   const rain=clamp(k.weather?.rain??k.atmosphere?.rain??0,0,1)
   if(s.surface==='tunnel')return 1
   const layer=max(wet,rain)
   return 1-layer*(s.surface==='setts'?.172:.124)-.024*rain
 }
 function advance(dt,gas,back,turn,parking,request,pressure){
   contactLock=max(0,contactLock-dt);rest=max(0,rest-dt)
   const speed=s.speed,a=abs(speed),side=s.drift,spin=s.spin
   const full=pressure===1,still=full?.02:0
   let braking=parking||wantExit||gas&&back||back&&speed>still||gas&&speed< -still
   let next=speed,pedal=pressure
   // Blend a feathered pedal from the existing coasting force to full
   // engine or brake demand. Roll resistance fades near zero so light
   // pressure can ease the car up to a passenger without a minimum jump.
   const drag=1.02+.0046*a*a+.33*s.wear
   if(rest>0)next=toward(speed,0,dt*3.45)
   else if(braking){
     if(full||parking||wantExit)next=toward(speed,0,dt*(parking||wantExit?10.6:7.9)*s.grip)
     else next=toward(speed,0,dt*(drag+(7.9*s.grip-drag)*pressure))
     if(!next&&back&&speed>0)hold=.32
   }else if(gas){
     const traction=1.-(1-s.grip)*.43*clamp(1-a*.075,0,1)
     const thrust=(s.fu||1)*max(1.2,5.33-.155*a*24/(s.tope||24))*(1-.26*s.wear)*traction
     if(!full)next=clamp(speed+dt*(pressure*thrust-(1-pressure)*drag*min(1,a*.26)),0,s.tope||24)
     else if(request===undefined)next=min(s.tope||24,speed+dt*thrust)
     else{
       // The passenger tour's pilot can meter the pedal instead of
       // pulsing full throttle. Both limits are the normal car's, and
       // the same queue guard can always demand a harder stop below.
       const demand=clamp(request,-7.9*s.grip,thrust)
       next=clamp(speed+dt*demand,0,s.tope||24)
       pedal=clamp((demand+drag)/(thrust+drag),0,1)
       braking=demand< -drag||!next&&demand<=0
     }
   }else if(back&&hold<=0){
     if(full)next=max(-6.7,speed-dt*3.6*(.66+.34*s.grip))
     else next=clamp(speed-dt*(pressure*3.6*(.66+.34*s.grip)-(1-pressure)*drag*min(1,a*.41)),-6.7,0)
   }else next=toward(speed,0,dt*drag)
   hold=back?max(0,hold-dt):0
   const rack=.58/(1+.011*a*a)
   const steering=turn*rack
   s.steer=toward(s.steer,steering,dt*(turn?1.54:2.72)*(.36+.64*rack/.58))
   s.brake=parking||wantExit||hold>0||rest>0||!gas&&!back&&a<.12?1:braking?pressure:0
   s.reverse=next<-.001&&(!rest||back)||back&&!braking&&a<.02&&hold<=0
   s.throttle=braking||rest>0||hold>0||!gas&&!back?0:pedal
   if(sign(next)===pathSign&&abs(next)>limit){
     next=pathSign*max(limit,a-11.4*dt*s.grip)
     s.brake=+(limit<=a);s.throttle=0
     if(limit<.06&&abs(next)<.06){s.stopped=hazard;next=0}
   }
   const ds=dt*.5*(speed+next)
   s.speed=next
   if(!ds&&!side&&!spin)return
   let da=-ds*tan(s.steer)/2.92
   // Preserve the parking lock on wet streets. Under load, the steering
   // still reaches its commanded angle while the tyres describe a wider
   // path. Simultaneous braking leaves less lateral grip.
   if(s.grip<1&&a>2.8){
     const demand=a*a*abs(tan(s.steer))/2.92
     const loss=(1-s.grip)*clamp((demand-2.66)/8.4,0,1)*(braking?1.19:.83)
     da*=1-loss
     s.slip=max(s.slip,min(.82,loss*2.69))
   }
   // Damp a small persistent drift after a very short key tap.
   if(!turn&&abs(s.steer)<.002&&Number.isFinite(roadYaw)&&speed>2&&!spin&&!side){
     const delta=wrap(roadYaw-s.yaw)
     if(abs(delta)<.067)da=delta*ease(2.85,dt)
   }
   const yaw=s.yaw+da,fx=sin(yaw),fz=-cos(yaw)
   const forward=ds*.5+1.46,rear=ds-forward
   let x=s.x+rear*s.fx+forward*fx,z=s.z+rear*s.fz+forward*fz
   let out=yaw,u=fx,w=fz
   if(side||spin){
     // Resolve the impulse in world space. Rotation on a slide is about
     // the centre of mass, not the rear axle. Tyre grip takes over again.
     const d=spin*dt
     x-=s.fz*side*dt;z+=s.fx*side*dt
     s.speed=next*cos(d)+side*sin(d)
     s.drift=toward(side*cos(d)-next*sin(d),0,dt*9.1*s.grip)
     s.spin=toward(spin,0,dt*(2.12+abs(spin)*2.04)*s.grip)
     out+=d;u=sin(out);w=-cos(out)
     s.slip=max(s.slip,clamp((abs(side)+abs(spin)*1.87)*.28,0,1))
   }
   const rate=dt?(out-s.yaw)/dt:0
   if(!travelFits(x,z,u,w)){
     const e=boundary(x,z,u,w)
     const n=(s.x-x)*e.nx+(s.z-z)*e.nz
     const b=(e.nz*s.fx-e.nx*s.fz)*e.along*2.22-(e.nx*s.fx+e.nz*s.fz)*e.side*.85
     const offset=max(0,n-b*(out-s.yaw))+.002
     strike(e,e.kind,dt,rate)
     // Keep a safe tangential step if a tyre is running along the edge.
     if(!s.stopped&&(abs(s.speed)>.08||abs(s.drift)>.09)){
       const a=x+e.nx*offset,c=z+e.nz*offset
       if(travelFits(a,c,u,w)&&!occupied(a,c,u,w)){
         place(a,c,out,u,w,(a-s.x)*s.fx+(c-s.z)*s.fz)
       }
     }
     return
   }
   const overlap=occupied(x,z,u,w)
   if(overlap>0){
     const old=occupied(s.x,s.z,s.fx,s.fz)
     if(overlap>=old-.00001){
       // The shortest separation at the end of a step can be the wrong
       // face on a tiny corner overlap. Solve at the first touching pose.
       let lo=0,hi=1
       const dx=x-s.x,dz=z-s.z,dy=out-s.yaw
       if(!old&&abs(ds)+abs(side*dt)+abs(dy)*2>.002){
         for(let i=0;i<8;i++){
           const t=.5*(hi+lo),a=s.yaw+dy*t
           if(occupied(s.x+dx*t,s.z+dz*t,sin(a),-cos(a)))hi=t
           else lo=t
         }
       }
       const ang=s.yaw+dy*hi
       occupied(s.x+dx*hi,s.z+dz*hi,sin(ang),-cos(ang))
       const kind=hit
       if(lo>0){
         const a=s.yaw+dy*lo,X=s.x+dx*lo,Z=s.z+dz*lo
         if(travelFits(X,Z,sin(a),-cos(a)))place(X,Z,a,sin(a),-cos(a),ds*lo)
       }
       if(kind==='pedestrian'||kind==='cycle'){
         s.speed=s.drift=s.spin=0;s.brake=1;s.stopped=kind;s.throttle=0
       }else{
         strike(obstacle,kind,dt,rate)
       }
       return
     }
   }
   place(x,z,out,u,w,ds)
 }
 // Four coils and separate bump/rebound valves. The tyre stays on its
 // surveyed patch. Spring forces act on one rigid sprung mass in heave,
 // pitch and roll. All lengths in metres, radians, seconds and newtons.
 const bed=new Float64Array(4),rise=new Float64Array(4),force=new Float64Array(4)
 let vy=0,vp=0,vr=0
 function surfaceType(x,z){
   if(inDistrict(x,z))return 'setts'
   if(z< -6700&&z> -7400&&x< -570&&x> -1480&&window.CityTransverse?.locate?.(x,z)?.seg?.deck)return 'tunnel'
   if(z< -18120&&z> -18339&&x> -2675&&x< -2575)return 'bridge'
   return 'asphalt'
 }
 function springs(dt,instant,fl,fr,rl,rr){
   // When the two axles straddle a step, support the chassis on the
   // wheels. A change below the centre alone must not pop the body up.
   const middle=asphalt(s.x,s.z),delta=(fl+fr+rl+rr)*.25-middle
   const y=middle+(onPavement?clamp(delta,-.066,.22):clamp(delta,-.021,.058))
   const pitch=clamp(atan2(fl+fr-rl-rr,5.84),-.26,.26)
   const roll=clamp(atan2(fr+rr-fl-rl,3.316),-.17,.17)
   s.surface=surfaceType(s.x,s.z)
   if(instant){
     vy=vp=vr=0;s.y=y;s.pitch=pitch;s.roll=roll
     bed[0]=fl;bed[1]=fr;bed[2]=rl;bed[3]=rr
     s.wheelLoad.fill(1)
     return
   }
   if(!dt)return
   // Interpolate each road sample across the small integration intervals.
   // A little road texture at the contact patch excites the dampers. At
   // rest there is no texture excitation. The hub always uses the real grade.
   const n=max(1,Math.ceil(dt*150)),h=dt/n,stone=s.surface==='setts'
   let mean=0
   for(let i=0;i<4;i++){
     const f=i<2?1.46:-1.46,r=i%2?.829:-.829
     const a=s.x+f*s.fx-r*s.fz,b=s.z+f*s.fz+r*s.fx
     const wave=stone?.0037*sin(a*18+b*17)+.0025*sin(a*5-b*9):
       .0016*sin(a*1.9+b*1.17)+.00095*sin(a*3.82-b*3.4)
     const end=(i<2?(i?fr:fl):(i===2?rl:rr))+wave*min(1,abs(s.speed)*.38)
     rise[i]=(end-bed[i])/dt
     mean+=rise[i]*.25
   }
   const corner=clamp(tan(s.steer)*s.speed*s.speed/2.92,-9.2,9.2)
   const mass=1860,kSpring=39400
   for(let j=0;j<n;j++){
     let up=0,p=0,r=0
     for(let i=0;i<4;i++){
       bed[i]+=h*rise[i]
       const a=i<2?1.46:-1.46,b=i%2?.829:-.829
       const d=clamp(bed[i]-s.y-a*s.pitch-b*s.roll,-.11,.072)
       const v=clamp(rise[i]-vy-a*vp-b*vr,-.62,.62)
       force[i]=d*kSpring+v*(v>0?3430:4690)+max(0,d-.047)*148000+min(0,d+.079)*121000
       s.wheelLoad[i]=max(0,1+force[i]/4561)
       if(!j)s.bump=max(s.bump,clamp((abs(rise[i]-mean)-.021)*2.4,0,1))
       up+=force[i];p+=force[i]*a;r+=force[i]*b
     }
     // Both anti-roll bars respond to the difference between actual
     // strokes on that axle, leaving articulation over a camber free.
     r+=.829*2*7800*(bed[1]-bed[0]+bed[3]-bed[2]-3.316*s.roll)
     vy+=h*up/mass
     vp+=h*(p/mass+.46*s.accel)/1.94
     vr+=h*(r/mass-.337*corner)/.748
     s.y+=h*vy;s.pitch+=h*vp;s.roll+=h*vr
     // Protect the suspension from a discontinuous streaming/deck seam.
     const target=y+(dt-(j+1)*h)*-mean
     if(abs(s.y-target)>.064){s.y=target+clamp(s.y-target,-.064,.064);vy=clamp(vy,-.7,.7)}
     s.pitch=clamp(s.pitch,pitch-.041,pitch+.041)
     s.roll=clamp(s.roll,roll-.058,roll+.058)
   }
   // Apply travel limits to the body before clamping individual struts.
   // This keeps the tyres planted at the end of a hard braking dive.
   const dp=1.46*(s.pitch-pitch),dr=.829*(s.roll-roll)
   const span=abs(dp)+abs(dr)
   if(span>.084){
     s.pitch=pitch+dp*.084/(span*1.46);s.roll=roll+dr*.084/(span*.829)
   }
   const a=1.46*sin(s.pitch),b=.829*sin(s.roll)*cos(s.pitch)
   const t0=fl-a+b,t1=fr-a-b,t2=rl+a+b,t3=rr+a-b
   const lo=max(t0,t1,t2,t3)-.070,hi=min(t0,t1,t2,t3)+.108
   if(lo<=hi&&lo<y+.09&&hi>y-.09)s.y=clamp(s.y,lo,hi)
 }
 // Roll the .354 m tyre onto a step before its centre passes the edge.
 // Sample both ways for reverse, subtracting the circular tread's rise
 // at each contact. Do this only while the footprint overlaps a lip.
 function tyreGrade(x,z){
   const road=asphalt(x,z)
   if(!onPavement)return road
   let h=curbLift(x,z,level(x,z))
   if(h<.16)for(let i=1;i<=3;i++){
     const d=.085*i,dx=s.fx*d,dz=s.fz*d
     const loss=.354-sqrt(.354*.354-d*d)
     if(h+loss>=.162)break
     h=max(h,curbLift(x+dx,z+dz,level(x+dx,z+dz))-loss,curbLift(x-dx,z-dz,level(x-dx,z-dz))-loss)
   }
   return road+h
 }
 // The centres of wheels shift in plan when the chassis rolls or pitches.
 // Project the hub down onto the road before solving vertical travel. Feed the
 // previous spring position back as a first estimate of height on a grade.
 function stroke(i,lateral,longitudinal,sp,cp,sr,cr){
   const hub=.354+s.suspension[i]
   const right=lateral*cr-hub*sr,back=longitudinal*cp+(lateral*sr+hub*cr)*sp
   const y=tyreGrade(s.x-s.fz*right-s.fx*back,s.z+s.fx*right-s.fz*back)
   return clamp((y+.354-s.y+longitudinal*sp-lateral*sr*cp)/(cr*cp)-.354,-.110,.072)
 }
 function chassis(dt,instant=false,placementOnly=false){
   const {x,z,fx,fz}=s
   if(instant)onPavement=!fits(x,z,fx,fz)
   const dx=1.46*fx,dz=1.46*fz,sx=.829*fz,sz=-.829*fx
   const fl=tyreGrade(x+dx+sx,z+dz+sz),fr=tyreGrade(x+dx-sx,z+dz-sz)
   const rl=tyreGrade(x-dx+sx,z-dz+sz),rr=tyreGrade(x-dx-sx,z-dz-sz)
   springs(dt,instant,fl,fr,rl,rr)
   // Independently seat each tyre. Pitch and roll belong to the sprung
   // mass, the wheel centre follows its own sampled point on the road.
   const sp=sin(s.pitch),cp=cos(s.pitch),sr=sin(s.roll),cr=cos(s.roll)
   s.suspension[0]=stroke(0,-.829,-1.46,sp,cp,sr,cr)
   s.suspension[1]=stroke(1, .829,-1.46,sp,cp,sr,cr)
   s.suspension[2]=stroke(2,-.829, 1.46,sp,cp,sr,cr)
   s.suspension[3]=stroke(3, .829, 1.46,sp,cp,sr,cr)
   root.position.set(x,s.y,z)
   root.rotation.set(s.pitch,-s.yaw,s.roll,'YXZ')
   if(placementOnly)return
   board?.apply()
   // The rear door and cabin share this frame's sprung transform.
   // Place the passenger before fixing the hinge uniforms or drawing
   // the street actors. Camera-only chassis refreshes have no elapsed time.
   if(dt>0&&!instant&&s.taxi&&!s.tour&&!s.boarding&&(s.hired||k.fareBrake))
     k.fares?.passengerFrame?.(s,dt)
   shape()
   body.update(shell);cabin.update(s)
   board?.resolve()
 }
 function carCamera(dt,instant=false){
   if(s.tour&&k.cabView?.pose)return k.cabView.pose(s,root,cam,dt,instant)
   const q=s.cockpit,hood=view===2&&!lookBack
   if(focus>0)focus-=dt
   else if(abs(s.speed)>.75&&!lookBack){
     pan*=Math.exp(-3.65*dt);tilt*=Math.exp(-3.65*dt)
   }
   const look=lookBack?PI:pan,fast=min(1,abs(s.speed)*.06)
   drag+=wrap(s.yaw-drag)*(instant?1:ease(8.6,dt))
   const fov=clamp((q?65:hood?66:54)+max(0,cam.aspect<1.36?(1.36-cam.aspect)*26:0)+zoom+(q?0:fast*3),36,91)
   if(q||hood){
     // A right shoulder check in a cab can reach the actual passenger.
     // Clear the headrest on wide lenses and lift the resting gaze from
     // the instruments to the centre opening in the partition. All of
     // this follows manual look, including recentering after a shift.
     shoulder=q&&look>1.04&&(s.taxi||shoulder)
     let turn=0,wide=0
     if(shoulder){
       const u=clamp((look-1.6)/(shoulderStop-1.6),0,1)
       turn=u*u*(3-2*u)
       const v=clamp((look-1.04)/.42,0,1)
       wide=v*v*(3-2*v)*clamp((cam.aspect*tan(fov*PI/360)-1.14)*.119,0,.184)
     }
     seat.set(q?-.365+.034*turn:0,q?1.126+.007*turn:1.188,q?.008+.022*turn-wide:-.906)
       .applyQuaternion(root.quaternion).add(root.position)
     yawCam=s.yaw+look
     pitchCam=(q?-.16+.189*turn:-.073)+s.pitch*cos(look)+tilt
     rollCam=s.roll*cos(look)
     cam.position.copy(seat)
   }else{
     yawCam=drag+look
     const u=sin(yawCam),w=-cos(yawCam)
     const dist=(6.45+.56*fast)*cos(tilt)
     // Check line of sight to the follow camera, even on the inside of a
     // narrow bend. Walkway geometry is fine. Buildings and big buses
     // between the camera and the tail force an elevated, shorter boom.
     let gap=dist
     for(let n=2.95;n<dist+.32;n+=.64){
       const X=s.x-u*n,Z=s.z-w*n
       if(surface(X,Z))continue
       if(!k.world.valid(X,Z,true)){gap=max(2.76,n-.54);break}
     }
     // A car passing the rear bumper does not obstruct an elevated
     // chase view. Allow a closer framing only while manoeuvring.
     const low=clamp((8.5-s.speed)/5.8,0,1),settle=low*low*(3-2*low)
     let follow=dist
     if(rideMotion()?.nearCars)rideMotion().nearCars(s.x,s.z,dist+1,(X,Z,dx,dz,l,r,speed,y,kind)=>{
       if(abs(y-.145-s.y)>2.2||kind==='cycle')return
       const t=(s.x-X)*u+(s.z-Z)*w,b=(s.x-X)*w-(s.z-Z)*u
       if(t<.3||abs(b)>r+.56+l*abs(dx*w-dz*u))return
       const near=t-l*abs(dx*u+dz*w)-r*abs(dx*w-dz*u)
       if(near>dist+.2)return
       if(kind==='bus'||kind==='trailer')gap=min(gap,max(2.8,near-.46))
       else if(settle&&abs(b)<r+.42){
         // Settle a little closer to the car in stopped traffic. Keep
         // the tail in the shot without hiding a following driver's hood
         // in the renderer, including when the car reverses into a gap.
         const side=clamp((r+.42-abs(b))/.51,0,1)
         const trim=max(0,dist-max(5.18,near+1.63+.19*fast))
         follow=min(follow,dist-settle*side*side*(3-2*side)*trim)
       }
     })
     const wanted=min(gap,follow)
     boom=instant?wanted:min(gap,boom+(wanted-boom)*ease(wanted<boom?10.8:5.6,dt))
     const raise=(dist-boom)*.26
     lift+=(raise-lift)*(instant?1:ease(8.65,dt))
     const gradeY=grade(s.x-u*boom,s.z-w*boom)-s.y
     const y=max(1.58,2.36+lift+.17*fast-6.35*sin(tilt)+clamp(gradeY,-1,1))
     cam.position.set(s.x-u*boom,s.y+y,s.z-w*boom)
     pitchCam=-atan2(y-.78,boom+.92)+clamp(gradeY*.125,-.105,.105)
     rollCam=0
   }
   // A restrained seat-belt and boom impulse. It tracks the direction
   // of contact and always decays to the exact original camera pose.
   if(shockF||shockR){
     const r=q?.21:hood?.34:.78
     cam.position.x+=(shockF*s.fx-shockR*s.fz)*r
     cam.position.z+=(shockF*s.fz+shockR*s.fx)*r
     pitchCam-=shockF*(q?.18:.131);rollCam-=shockR*(q?.153:.092)
   }
   cam.rotation.set(pitchCam,-yawCam,rollCam,'YXZ')
   if(abs(cam.fov-fov)>.0001){cam.fov=fov;cam.updateProjectionMatrix()}
 }
 // Rear traffic is batched only when a new mirror image is due. Reuse
 // the just-rendered scene matrices and shadows. A single HDR target is
 // sampled at three angles, with a fallback while entering the cabin.
 const mirrors=!globalThis.location?.search?.includes('noMirror')
 let rearCam,rearTarget,frustum,rearMatrix,rearAt=-1,rearBound=false
 function rearFrame(prime=false){
   s.mirror=null
   if(!mirrors||(!s.cockpit&&!prime)||!k.viewGlass?.rear){
     clearRear()
     return
   }
   if(!rearCam){
     rearCam=new T.PerspectiveCamera(Math.atan(tan(57*PI/180)/3)*360/PI,3,.14,6800)
     rearMatrix=new T.Matrix4();frustum=new T.Frustum()
     rearTarget=new T.WebGLRenderTarget(576,192,{type:T.HalfFloatType,generateMipmaps:false})
     rearTarget.texture.name='GT / rear mirror'
   }
   if(s.time<rearAt)return
   rearCam.position.set(0,1.19,2.15).applyQuaternion(root.quaternion).add(root.position)
   rearCam.rotation.set(.035-s.pitch,PI-s.yaw,-s.roll,'YXZ')
   rearCam.updateMatrixWorld()
   s.mirror=frustum.setFromProjectionMatrix(rearMatrix.multiplyMatrices(rearCam.projectionMatrix,rearCam.matrixWorldInverse))
 }
 // Attach the actual mirror material before linking the scene. Its first
 // capture needs the finished world matrices and shadow cache. Keep this
 // separate from the live mirror clock and leave the chosen camera alone.
 function primeRear(){
   if(!prepared||s.cockpit)return
   rearFrame(true)
   if(!s.mirror)return
   // The mirror frustum also selects traffic, notably the coach, route
   // and unit signs on buses behind the car. Batch those at the same
   // simulation time so their first capture uses the initial upload pass.
   if(s.active)rideMotion()?.update?.(0,0)
   s.mirror=null
   cabin.setRear?.(rearTarget.texture)
   return ()=>{
     try{k.viewGlass.rear(rearCam,rearTarget,root)}
     finally{cabin.setRear?.(null)}
   }
 }
 function clearRear(){
   if(rearBound){
     body?.setRear?.(null);cabin?.setRear?.(null)
     rearBound=false
   }
   rearAt=-1;s.mirror=null
 }
 function renderRear(){
   if(!s.mirror||!s.active)return
   k.viewGlass.rear(rearCam,rearTarget,root)
   if(!rearBound){
     cabin.setRear?.(rearTarget.texture)
     body.setRear?.(rearTarget.texture)
     rearBound=true
   }
   rearAt=s.time+(s.dt>.03?.15:abs(s.speed)<.08?.123:.079)
   s.mirror=null
 }
 // Use the car's own eyes and mirrors during the covered part of boot.
 // Keep the initial camera controls, including the slight pan at a start
 // picked from the directory. Never take control of a cab passenger.
 function audition(){
   if(!s.active||s.tour||s.boarding||k.playerCar!==s||board?.live)return
   const saved=[view,pan,tilt,focus,zoom,drag,lookBack,shoulder]
   let changed=false
   return next=>{
     if(k.playerCar!==s||!s.active||s.tour||board?.live)return
     if(next!=null){
       camera(next)
       changed=true
     }else if(changed){
       ;[view,pan,tilt,focus,zoom,drag,lookBack,shoulder]=saved
       s.view=view
       s.cockpit=view===1
       chassis(0);carCamera(0,true);board?.frame(0);refresh()
       changed=false
     }
   }
 }
 function camera(index){
   if(s.tour)return k.cabView?.cycle()
   view=index===undefined?(view+1)%3:index
   s.view=view;s.cockpit=view===1&&(!board?.live||s.boardProgress>.969)
   shoulder=false;pan=tilt=focus=zoom=0
   lookBack=false;drag=s.yaw
   if(s.active){chassis(0);carCamera(0,true);board?.frame(0);refresh()}
 }
 function look(dx,dy){
   if(s.tour)return k.cabView?.look(dx,dy)
   if(!s.active||lookBack||board?.look(dx,dy))return
   if(view===1&&(s.taxi||shoulder))pan=clamp(pan+dx,-1.6,s.taxi?shoulderStop:max(1.6,pan))
   else{
     pan=wrap(pan+dx)
     if(view!==0)pan=clamp(pan,-1.6,1.6)
   }
   tilt=clamp(tilt-dy,view===0?-.84:-.75,view===0?.157:.62)
   focus=1.46
 }
 let flashStart=0,committed=false,indicatorDraw=0,transferWarn=false,autoWarn=false
 function signal(to){
   autoWarn=false
   s.indicator=to===s.indicator?0:to
   flashStart=s.time;committed=false
 }
 function blink(){
   // Warn passing traffic only while a rider crosses the traffic lane
   // at a stopped taxi. A driver choice always owns the switch, including
   // turning off the automatic pair before the passenger has reached safety.
   const transfer=!!(s.active&&s.taxi&&abs(s.speed)<.08&&
     (k.fareBrake&&k.fareWalk||s.tour&&(s.rearDoor||k.cabView?.leaving)))
   if(transfer!==transferWarn){
     transferWarn=transfer
     if(transfer&&!s.indicator){signal(2);autoWarn=true}
     else if(!transfer&&autoWarn)signal(0)
   }
   if(s.indicator&&s.indicator!==2){
     if(-s.steer*s.indicator>.125&&abs(s.speed)>.75)committed=true
     if(committed&&abs(s.steer)<.023||s.time-flashStart>18)signal(0)
   }
   s.blink=!!s.indicator&&(s.time-flashStart)%.74<.38
   const n=s.blink?s.indicator:0
   if(n!==indicatorDraw){
     indicatorDraw=n
     gear.dataset.signal=n
   }
 }
 const refresh=()=>{
   const mph=Math.round(abs(s.speed)*2.236936)
   const g=s.boarding?'P':s.reverse?'R':s.active&&!s.parked?'D':'P'
   const n=!s.active?'Finding a clear lane…':s.boarding==='in'?'Getting in':s.boarding==='out'?'Getting out':wantExit?'Stopping…':resetHeld>=.09?'Keep holding to reset…':repairTime>0?'Repaired':s.impact?.age<2.4&&s.impact.normalSpeed>2.8&&s.wear>.015?
       (window.CityPad?.motion?'Hold '+window.CityPad.label(1)+' · Repair':'R · Repair'):
      s.stopped==='wall'?'Obstruction':s.stopped==='kerb'?'At the curb':s.stopped==='pedestrian'?'Crosswalk':
      s.stopped&&s.queueSignal?s.queueSignal==='red'?'Red light ahead':'Light changing':
      s.stopped==='parked'?'Parked vehicle':s.stopped==='utility'?'Street work':s.stopped==='dock'?'Bike dock':
      s.stopped==='shelter'?'Bus stop':s.stopped==='lamp'?'Streetlamp':s.stopped==='signal'?'Signal post':
      s.stopped==='kiosk'?'Kiosk':s.stopped==='bench'?'Bench':s.stopped==='hydrant'?'Hydrant':
      s.stopped==='bin'?'Litter basket':s.stopped?'Traffic ahead':s.assist?'Brake assist':''
   if(g!==dials.gear)gear.textContent=dials.gear=g
   if(mph!==dials.speed)pace.textContent=dials.speed=mph
   if(dials.note!==n){note.textContent=dials.note=n;note.hidden=!n}
   if(dials.mode!==view){
     dials.mode=view;label.textContent=['Chase','Driver','Hood'][view]
     document.body.classList.toggle('at-wheel',view===1)
   }
 }
 // The loader can build the GT in reserve, without selecting a lane,
 // switching cameras or making the player part of traffic.
 function load(){
   if(prepared||warming||!alive)return prepared
   const start=performance.now()
   if(!body){body=CityGrandTourer(k);root.add(body.group)}
   if(body.ready===false){body.build(max(.1,4+start-performance.now()));return false}
   if(!cabin){cabin=CityTouringCabin(k);root.add(cabin.group)}
   if(cabin.ready===false){cabin.build(max(.1,4+start-performance.now()));return false}
   if(window.CityBoarding&&window.CityTourerPose&&window.CityTourerDriver&&window.CityTourerDoor){
     board??=CityBoarding(k,s,root,cabin,inDistrict,occupied,surface)
     if(!board.prepare())return false
   }
   warming=true
   const ready=()=>{prepared=true;warming=false}
   if(k.prepare){
     k.prepare.stageCar?.(root)
     k.prepare.swap(root,ready,()=>alive)
     if(warming&&s.taxi)cabin?.prepareMeter?.()
   }
   else ready()
   return prepared
 }
 function mount(slot){
   const [x,z,yaw]=slot
   Object.assign(s,{x,z,yaw,fx:sin(yaw),fz:-cos(yaw),active:true,accel:0,steer:0,speed:0,dt:0,
     brake:1,throttle:0,reverse:false,stopped:'',travel:0,roll:0,pitch:0})
   if(k.lens?.smooth)k.lens.smooth.subject=root
   k.playerCar=s;wantExit=false;hold=0;clearRear()
   signal(0);blink()
   root.visible=true
   if(!root.parent)k.scene.add(root)
   // Boarding needs the banked wheel placement. The driver's camera
   // immediately runs chassis again after choosing a door and view.
   // Resolve the visible pose once, preserving both tyre iterations.
   chassis(0,true,!s.tour)
   if(approach&&board)board.begin(false,approach)
   approach=null
   if(s.tour){
     s.view=view=0;s.cockpit=lookBack=false
     carCamera(0,true)
   }else{
     camera(intent[3]||0)
     if(!board?.live&&!intent[4]&&!view){pan=-.33;focus=.08;carCamera(0,true)}
   }
   lastInfoX=1e5;roadInfo();refresh();k.shadowDirty=true
 }
 // If the nearest clear lane overlaps the player, leave a real path to
 // the driver's door. Keep explicit start positions and parked cars fixed.
 function pickup(slot,foot){
   if(!foot?.frame||!slot)return slot
   const [x,z,a]=slot,u=sin(a),w=-cos(a),dx=foot.x-x,dz=foot.z-z
   const across=-dx*w+dz*u,along=dx*u+dz*w
   if(abs(across)>1.28||abs(along)>2.73)return slot
   for(const [r,d] of [[2.28,.77],[1.64,.84],[1.63,2.01],[0,3.18],[0,-3.18]]){
     const X=foot.x-w*r+u*d,Z=foot.z+u*r+w*d
     if(foot.local>0&&!localPickup(foot,X,Z))continue
     if(!fits(X,Z,u,w,.14)||!surface(X+4.25*u,Z+4.25*w))continue
     if(occupied(X,Z,u,w,3.88,1.115)||occupied(X+1.45*w,Z-1.45*u,u,w,1.28,.58))continue
     return [X,Z,a]
   }
   return slot
 }
 function locate(dt){
   // Use time already spent waiting for shaders or the drop-off block.
   // A clear lane is always usable on the same frame it becomes ready.
   if(warming&&s.taxi)cabin?.prepareMeter?.()
   if(!load()||!intent||s.active)return
   const [x,z,yaw,,exact]=intent
   const local=approach?.local>0?approach:null
   if(local&&!canPickup(local))return cancel()
   timeout+=dt
   if(wantedRoad>timeout||timeout<.8&&!inDistrict(x,z)&&!k.world.live.get(floor(x/160)+'_'+floor(z/160))?.group){
     if(s.taxi)cabin?.prepareMeter?.()
     return
   }
   wantedRoad=timeout+.175
   // Returning to a car parked on a sidewalk keeps its pose. Fresh
   // spawns and URL starts still require a clear lane.
   const parked=intent[5]&&(!local||localPickup(local,x,z))&&
     fits(x,z,sin(yaw),-cos(yaw),0,supported)&&!occupied(x,z,sin(yaw),-cos(yaw))
   const slot=parked?[x,z,yaw]:local?
     find(local.x,local.z,local.yaw??yaw,false,local.local+4,local):
     find(x,z,yaw,exact,timeout>.6?380:170)
   if(slot)mount(parked||exact&&!local?slot:pickup(slot,approach))
   else if(timeout>1.38){
     if(local)return cancel()
     // A request from a boat, park interior or an island may have no local
     // street. Stream a reachable road before making a second placement.
     let best=Infinity,pos=route.fifth
     for(const q of Object.values(route)){
       const d=(x-q[0])**2+(z-q[1])**2
       if(d<best&&d>180**2){pos=q;best=d}
     }
     intent=pos;timeout=0;wantedRoad=null
     cam.position.set(pos[0],grade(pos[0],pos[1])+1.65,pos[1]);cam.rotation.set(.02,-pos[2],0,'YXZ')
   }
 }
 // Walking to or from a parked car goes through the same navigation
 // teardown as a map jump. Only the explicit parked-car token may restore
 // that vehicle's bodywork. Every trip starts with a fresh meter.
 let parkedTaxi=false
 function start(target,foot=null){
   ++s.startCount
   s.tour=s.cockpit=false
   lampDemand=null
   autoLights()
   const returning=!!target[5]&&(parkedTaxi||s.taxi)
   parkedTaxi=false;s.taxiFare=0
   taxi(returning,false)
   board?.cancel()
   approach=foot||(entryDemo?{}:null)
   release(!target[5])
   intent=target;timeout=0;wantedRoad=null
   s.parked=false;k.parkedCar=null
   s.active=false;wantExit=false;s.speed=0;s.stopped='';view=intent[3]||0
   if(root.parent)root.removeFromParent()
   root.visible=false
   control.setAttribute('aria-pressed','true')
   control.title='Stop and get out (V)';$('drive-name').textContent='Exit'
   document.body.classList.add('driving')
   dials.mode=-1;hud.hidden=false
   k.playerCar=s
   refresh()
   locate(0)
 }
 function cancel(){
   s.tour=false
   if(!intent&&!s.parked)return
   parkedTaxi=s.taxi;s.taxiFare=0
   taxi(false)
   board?.cancel();approach=null
   guide?.finish();release(false)
   if(s.parked){k.parkedCar=null;s.parked=false}
   s.active=false;s.speed=0;s.throttle=0;s.cockpit=false
   signal(0);blink()
   k.playerCar=null
   clearRear()
   if(k.lens?.smooth)k.lens.smooth.subject=null
   intent=null;root.removeFromParent()
   control.setAttribute('aria-pressed','false')
   control.title='Drive nearby (V)';$('drive-name').textContent='Drive'
   document.body.classList.remove('driving','at-wheel')
   hud.hidden=true
 }
 // Exit on the driver's side when clear. If another vehicle is beside
 // the door, prefer the sidewalk or the far door to a live traffic lane.
 function exitPoint(){
   if(!s.active)return intent.slice(0,3)
   if(abs(s.speed)>.025||abs(s.drift)>.06||abs(s.spin)>.045){wantExit=true;return null}
   if(board?.live){board.lift();return null}
   closePassenger()
   if(board?.complete){
     const slot=board.take()
     if(slot)return slot
   }else if(board?.begin(true,null)){
     wantExit=false;clearRear()
     return null
   }
   let near=null
   for(let d of [1.55,2.07,2.83,3.95,5.36,6.7,8.2,9.45,10.6,12.5,14.6])for(let side of [-1,1])for(let t of [0,1.34,-1.34]){
     const x=s.x+s.fx*t-s.fz*d*side,z=s.z+s.fz*t+s.fx*d*side
     if(occupied(x,z,s.fx,s.fz,.48,.44))continue
     if(inDistrict(x,z)?k.blocks.some(b=>(x-b[0])**2+(z-b[1])**2<(b[2]+.24)**2):!k.world.landingSite(x,z))continue
     const target=[x,z,s.yaw]
     if(!surface(x,z))return target
     near??=target
   }
   return near||[s.x,s.z,s.yaw]
 }
 function park(){
   if(!prepared)return
   s.tour=false
   closePassenger()
   taxi(s.taxi||parkedTaxi,false)
   s.taxiFare=0
   board?.cancel();release(false)
   Object.assign(s,{parked:true,active:true,cockpit:false,reverse:false,speed:0,accel:0,steer:0,throttle:0,brake:0,dt:0,indicator:0,blink:false,headlights:false})
   lights.setAttribute('aria-pressed','false')
   k.parkedCar=s
   if(k.lens?.smooth)k.lens.smooth.subject=root
   if(!root.parent)k.scene.add(root)
   root.visible=true;chassis(0,true)
   control.title='Return to the car (V)'
 }
 function nearby(x,z){
   return s.parked&&(x-s.x)**2+(z-s.z)**2<24**2?[s.x,s.z,s.yaw,view,true,true]:null
 }
 function blocks(x,z,y){
   const dx=x-s.x,dz=z-s.z
   if(!s.parked||abs(dx)>3||abs(dz)>3||abs(y-1.655-s.y)>1.7)return false
   const along=max(0,abs(dx*s.fx+dz*s.fz)-2.12)
   const side=max(0,abs(dz*s.fx-dx*s.fz)-.69)
   return along*along+side*side<.50*.50
 }
 function reset(){
   if(!s.active)return
   s.tour=false
   ++s.repairCount
   closePassenger()
   k.roadActors?.clear()
   const spot=find(s.x,s.z,s.yaw,false)
   board?.cancel();approach=null
   release(true);repairTime=1.15
   if(spot)intent=[...spot,view,true]
   mount(spot||[s.x,s.z,s.yaw])
 }
 // Reset can move the car to a different lane. A fresh button edge arms
 // one hold. Returning from a menu, reconnecting or keeping it held
 // through a reset must never start another one.
 function armReset(){
   const pad=window.CityPad
   if(!pad?.motion||!pad.down(1)||!intent||!s.active||s.boarding||s.tour||k.fareBrake||wantExit)return
   resetHeld=0;resetStamp=pad.time
 }
 function step(dt,keys){
   if(!intent)return
   autoLights()
   if(!s.active){locate(dt);return}
   if(board?.live){
     board.advance(dt,keys)
     if(board.complete)return true
     s.dt=dt;s.time+=dt
     if(s.impact)s.impact.age+=dt
     s.bump=s.scrape=s.slip=0
     s.cockpit=!s.tour&&view===1&&(!board.live||s.boardProgress>.969)
     lookBack=false
     blink();chassis(dt);effects?.update(dt);carCamera(dt)
     board.frame(dt);refresh()
     return false
   }
   const boarding=!!k.fareBrake
   if(!boarding&&passengerGuard)closePassenger()
   const input=window.__CS?.pal||window.CityPad
   const pad=input?.motion&&!boarding&&!wantExit?input:null
   if(resetHeld>=0){
     const gap=pad?.time-resetStamp
     if(!pad||!pad.down(1)||s.tour||!(gap>=0&&gap<=200))resetHeld=-1
     else{
       resetStamp=pad.time;resetHeld+=gap*.001
       if(resetHeld>=.65){reset();return false}
     }
   }
   // Autonomous taxi tours own the drivetrain. The same triggers control
   // only the back-seat camera there. A hired, manually driven cab keeps
   // the normal road controls except during the passenger door interlock.
   const manualPad=pad&&!s.tour
   if(pad&&s.tour&&pad.lt!==pad.rt)k.cabView?.magnify?.((pad.lt-pad.rt)*dt*975)
   const rt=boarding?0:keys.has('KeyW')||keys.has('ArrowUp')?1:manualPad?clamp(pad.rt||0,0,1):0
   const lt=boarding?0:keys.has('KeyS')||keys.has('ArrowDown')?1:manualPad?clamp(pad.lt||0,0,1):0
   const gas=rt>0,back=lt>0
   const pressure=gas&&back?(s.speed<0?rt:lt):rt||lt||1
   const left=keys.has('KeyA')||keys.has('ArrowLeft'),right=keys.has('KeyD')||keys.has('ArrowRight')
   const axis=manualPad?clamp(pad.lx||0,-1,1):0
   const turn=boarding?0:left||right?+left- +right:-axis*(.64+.36*abs(axis))
   lookBack=keys.has('KeyX')
   s.cockpit=!s.tour&&view===1&&!lookBack
   s.stopped=''
   // A held accelerator means go, including into stopped or moving traffic.
   // Queue assist also covers people and bicycles. Engage it while
   // coming to a stop for a requested dismount.
   s.assist=keys.has('KeyZ')||wantExit
   repairTime=max(0,repairTime-dt)
   if(s.impact)s.impact.age+=dt
   shockF=toward(shockF,0,dt*(.064+abs(shockF)*7.1))
   shockR=toward(shockR,0,dt*(.058+abs(shockR)*7.8))
   s.slip=toward(s.slip,0,dt*2.76)
   s.scrape=toward(s.scrape,0,dt*6.8)
   s.bump=toward(s.bump,0,dt*6.2)
   for(let i=s.roadHits.length-1;i>=0;i--)if((s.roadHits[i].age+=dt)>1.5)s.roadHits.length=i
   s.grip=roadGrip()
   guard(gas,back)
   const old=s.speed
   const count=max(1,Math.ceil(dt*65))
   manual=!s.assist
   // Queue assist stays in the street. If engaged halfway over a lip
   // (including braking to get out), don't collide with our own tyres.
   support=manual||onPavement?supported:surface
   const request=s.tour&&s.assist&&keys.has('KeyW')&&Number.isFinite(keys.acceleration)?keys.acceleration:undefined
   for(let i=0;i<count;i++)advance(dt/count,gas,back,turn,boarding||keys.has('Space'),request,pressure)
   manual=false
   s.accel+=(clamp((s.speed-old)/max(.001,dt),-10,6)-s.accel)*ease(8,dt)
   const lateral=abs(tan(s.steer)*s.speed*s.speed/2.92)
   if(keys.has('Space')||lateral>7)s.slip=max(s.slip,clamp((lateral+(keys.has('Space')?4.6:0)-6.6)*.31,0,.84))
   s.dt=dt;s.time+=dt
   roadInfo();blink();guide?.update(dt);chassis(dt);effects?.update(dt);carCamera(dt);rearFrame();refresh()
   return wantExit&&abs(s.speed)<=.025&&abs(s.drift)<=.06&&abs(s.spin)<=.045
 }
 // The driver's switch takes priority until the next daylight or rain
 // transition. Hysteresis keeps a passing shower from pulsing the lamps.
 let lampDemand=null
 function autoLights(){
   const sky=k.daylight,rain=k.weather?.rain??k.atmosphere?.rain??0
   const dim=max(sky?.night??0,1-(sky?.day??1),rain*.89)
   const demand=dim>(lampDemand?.124:.194)
   if(lampDemand===demand)return
   lampDemand=demand
   if(demand!==s.headlights)headlights()
 }
 function headlights(){
   s.headlights=!s.headlights;lights.setAttribute('aria-pressed',String(s.headlights))
 }
 // The taxi opens on the right behind the front passenger seat. Reserving
 // that door must leave the driver's own entry and exit sequence intact.
 let passengerGuard=null
 const passengerPose={},hip=new T.Vector3()
 // Along is positive ahead of the car centre. Side is positive to its right.
 const frontSeat={seatAlong:-.012,seatSide:.365,floor:.281,height:.206,
   boardAlong:-.536,boardSide:1.411,doorCenter:.063,doorLength:1.16}
 const rearSeat={seatAlong:-.787,seatSide:.366,floor:.288,height:.21,
   boardAlong:-1.44,boardSide:1.30,doorCenter:-.716,doorLength:.451}
 function closePassenger(){
   s.rearDoor=false
   if(!passengerGuard)return
   if(s.guardDoor===passengerGuard){
     s.guardDoor=null
     if(!s.boarding){s.door=0;s.doorMax=1;s.doorSide=-1;s.latch=0}
   }
   passengerGuard=null
 }
 function taxi(on,hired=false){
   if(s.taxi!==!!on)closePassenger()
   s.taxi=!!on
   s.hired=!!on&&!!hired
   if(!on){closePassenger();cabin?.cancelMeter?.()}
 }
 function passenger(doorFraction=0){
   const {x,z,fx,fz}=s
   // Transfer the floor through the sprung chassis so the rider stays on
   // the pan over changes of grade. The waiting feet remain on the ground.
   const seat=s.taxi?rearSeat:frontSeat
   const {seatAlong,seatSide,boardAlong,boardSide,doorCenter,doorLength}=seat
   hip.set(seatSide,seat.floor,-seatAlong).applyQuaternion(root.quaternion).add(root.position)
   const bx=x-fz*boardSide+fx*boardAlong,bz=z+fx*boardSide+fz*boardAlong
   const pose=passengerPose
   pose.x=hip.x;pose.y=hip.y;pose.z=hip.z;pose.fx=fx;pose.fz=fz
   pose.seatHeight=seat.height;pose.boardX=bx;pose.boardZ=bz;pose.boardY=grade(bx,bz)
   pose.seatAlong=seatAlong;pose.seatSide=seatSide;pose.boardAlong=boardAlong;pose.boardSide=boardSide
   pose.doorCenter=doorCenter;pose.doorLength=doorLength;pose.rear=s.taxi
   const allow=s.active&&!s.parked&&!s.boarding&&!board?.live&&!wantExit&&
     abs(s.speed)<.22&&abs(s.drift)<.1&&abs(s.spin)<.07
   const reserve=doorFraction>0||!!(k.fareWalk&&k.fareBrake)
   if(!allow||!reserve)closePassenger()
   let width=passengerGuard?.span||0
   if(!width&&allow&&window.CityTourerDoor){
     // Reserve the entire swing before the first frame. A rider arriving
     // at the handle must not invalidate an already open doorway.
     for(let j=10;j>=5;j--){
       const angle=j*.1*69*PI/180
       const edge=s.taxi?(CityTourerDoor.rear?.point(1,j*.1,.954,.766,1.037)?.[0]??
         .898+.056*cos(angle)+.662*sin(angle)):CityTourerDoor.point(1,j*.1,.954,.72,.348)[0]
       const extent=max(1.69,edge+.18),mid=(extent+.95)*.5
       const X=x-fz*mid+fx*doorCenter,Z=z+fx*mid+fz*doorCenter,W=(extent-.95)*.5
       if(occupied(X,Z,fx,fz,doorLength,W+.021))continue
       if(!supported(x-fz*edge+fx*doorCenter,z+fx*edge+fz*doorCenter)||!supported(bx,bz))continue
       width=j*.1
       if(reserve){
         passengerGuard=s.guardDoor={x:X,z:Z,fx,fz,y:s.y,halfLength:doorLength,halfWidth:W,span:width}
       }
       break
     }
   }
   if(passengerGuard){
     s.rearDoor=s.taxi
     s.doorSide=1;s.doorMax=width;s.door=clamp(doorFraction,0,1)*width
     s.latch=clamp(s.door*9,0,1)*clamp(2.1-5*s.door,0,1)
   }
   pose.doorMax=width
   return pose
 }
 // Pick a continuous walking line from behind the open rear leaf to
 // confirmed pavement. Keep a shoulder's width clear on either side.
 // For a cut away from a blocked door, allow a separate safe landing
 // on either curb. Return absolute eye height for the walking camera.
 function passengerLanding(fallback=false){
   if(!s.active||abs(s.speed)>.22||abs(s.drift)>.1||abs(s.spin)>.07)return null
   const {fx,fz}=s,seat=s.taxi?rearSeat:frontSeat
   function free(x,z){
     if(!supported(x,z)||occupied(x,z,fx,fz,.318,.301))return false
     if(inDistrict(x,z))return true
     return !k.world.landingSite||k.world.landingSite(x,z)
   }
   function site(x,z){
     const h=inDistrict(x,z)?grade(x,z):k.world.height?.(x,z)??grade(x,z)
     return [x,z,h+1.65]
   }
   let road=null,best=null,score=Infinity
   if(fallback){
     for(let d=1.61;d<15;d+=.54)for(const side of [1,-1])for(const a of [seat.boardAlong,0,1.45,-2.75,2.85]){
       const x=s.x+fx*a-fz*d*side,z=s.z+fz*a+fx*d*side
       if(!free(x,z))continue
       if(paved(level(x,z)))return site(x,z)
       road??=site(x,z)
     }
     return road
   }
   const at=passenger(0)
   if(!at.doorMax||!free(at.boardX,at.boardZ))return null
   // Slightly diagonal paths can clear a post or the edge of a bay.
   // Stop at the first obstruction. Never skip through a parked car.
   for(const slope of [0,-.38,.38,-.77,.77]){
     let curb=Infinity,lastRoad=null
     for(let i=1;i<=38;i++){
       const d=i*.226,offset=slope*d,cost=d*sqrt(1+slope*slope)
       if(cost>=score)break
       const x=at.boardX-fz*d+fx*offset,z=at.boardZ+fx*d+fz*offset
       if(!free(x,z))break
       if(paved(level(x,z))){
         if(curb===Infinity)curb=d
         if(d-curb>=.426){best=site(x,z);score=cost;break}
       }else{
         curb=Infinity
         if(d<=.92)lastRoad=site(x,z)
       }
     }
     road??=lastRoad
   }
   return best||road
 }
 function code(){
   const [x,z,yaw]=s.active?[s.x,s.z,s.yaw]:intent
   return ['drive',Math.round(x*1e3),Math.round(z*1e3),Math.round(wrap(yaw)*1e4),view].join('/')
 }
 function dispose(){
   cancel();alive=false
   board?.dispose();body?.dispose?.();cabin?.dispose?.();effects?.dispose?.();rearTarget?.dispose()
 }
 return {root,start,step,signal,park,nearby,blocks,renderRear,primeRear,audition,get rear(){return rearTarget},look,reset,camera,headlights,taxi,passenger,passengerLanding,cancel,dispose,code,exitPoint,canPickup,find,fits:travelFits,occupied,
   armReset,labels,root,guide,effects,get board(){return board},state:s,get driving(){return !!intent},
   zoom(d){zoom=clamp(zoom+d*.021,-17,19)},
   async prepare(reserve=false){
     while((intent||reserve)&&!prepared&&!k.prepare){
       if(load())break
       await new Promise(r=>setTimeout(r,0))
     }
     if(reserve&&prepared&&!intent){
       chassis(0,true)
       return root
     }
     if(intent&&!s.active){
       // Connect streamed lanes before selecting the initial gap. This is
       // the same clock as the first tick, with zero simulated motion.
       if(!k.prepare)rideMotion()?.update?.(0,0)
       locate(0)
     }
   }}
}
CityMotor.roadProfile=roadProfile
CityMotor.parse=parse
CityMotor.routes=route
window.CityMotor=CityMotor
})()
