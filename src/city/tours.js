'use strict'
;(()=>{
const {min,max,abs,sqrt,hypot,atan2,floor,ceil}=Math
// These three southbound sightlines lie on actual, continuous through
// lanes. Coordinates refer to the street and landmark meshes in the
// city model. Heights above paving look at the facade from a back seat.
function route(name,start,end,places){
 const [x,z]=start,dx=end[0]-x,dz=end[1]-z,length=hypot(dx,dz)
 const fx=dx/length,fz=dz/length,yaw=atan2(fx,-fz)
 const stations=places.map(([label,X,Z,h,detail,guide])=>({
   label,x:X,z:Z,h,detail,guide,at:(X-x)*fx+(Z-z)*fz,
   side:(Z-z)*fx-(X-x)*fz>0?'right':'left'
 }))
 const goal={label:stations.at(-1).label,x:end[0],z:end[1],yaw,fx,fz}
 const legs=[[x,z,goal.x,goal.z,0,length]]
 return {name,stations,start:{x,z,yaw,fx,fz},goal,length,legs}
}
const routes=[
 route('Fifth Avenue',[-475.548,-5147.776],[-429.029,-4411.107],[
   ['The Plaza Hotel',-546.8,-5140,20,'The green roof',0],
   ['Bergdorf Goodman',-484.1,-5065,7,'Display windows'],
   ['Tiffany & Co.',-448.2,-4992.3,11.55,'The Atlas clock',1],
   ['St. Regis',-437,-4835.3,14,'Five tall bays'],
   ['Saint Thomas Church',-455.9,-4724,11,'Carved stone arches',2],
   ['St. Patrick’s Cathedral',-407.2,-4499.6,30,'Twin spires',3],
   ['Rockefeller Center',-483.9,-4410.8,5,'Channel Gardens']
 ]),
 route('Museum Mile',[-647.303,-7932.24],[-591.223,-7045.085],[
   ['Jewish Museum',-628.2,-7881,10,'Warburg Mansion',0],
   ['Cooper Hewitt',-605.9,-7736,8,'Garden walls',1],
   ['Heavenly Rest',-614.7,-7674,10,'The stone portal'],
   ['Guggenheim Museum',-607.1,-7572,10,'The spiral rotunda',2],
   ['Neue Galerie',-594.8,-7352,8,'The corner mansion'],
   ['The Met',-628.5,-7044,9,'The main staircase',3]
 ]),
 route('Central Park West',[-1441.063,-6795.761],[-1399.215,-6126.941],[
   ['Natural History',-1475.5,-6741.1,16,'The main entrance',0],
   ['77th Street wing',-1463.2,-6638.3,17,'Garden trees'],
   ['The San Remo',-1426.63,-6374.97,53.6,'Upper terraces',1],
   ['The Langham',-1422,-6293.8,6,'Entrance canopy'],
   ['The Dakota',-1416,-6213,16,'Iron balconies',2],
   ['The Majestic',-1412.1,-6136.4,13,'Art Deco windows',3]
 ])
]
const hold=new Set(['KeyZ','Space'])
const toLane=(p,s)=>(s.x-p.x)*p.fx+(s.z-p.z)*p.fz
function create(k,driver,index){
 const spec=routes[index],s=driver.state
 const {start,stations,length}=spec
 const throttle=new Set(['KeyW','KeyZ'])
 const q={spec,phase:'spawn',index:0,here:0,distance:length,sight:null,
  auto:false,focused:false,blocked:false,reason:'',dwell:0,clock:0,leaving:0,ready:0}
 let dropping=null,focus=null,bar=null,between=false
 let boarded=false,requested=false,greenAt=0,checkAt=0,until=0,obstruction=0
 function gaze(){
   const target=q.auto&&q.sight&&q.visible&&q.phase!=='leaving'?q.sight:null
   const road=q.auto&&!target&&q.phase==='tour'
   if(focus===target&&between===road)return
   focus=target;between=road;q.focused=!!target
   if(!target){k.tourLook?.(null,road);return}
   const {x,z,h,label}=target
   k.tourLook?.({x,z,y:(k.height?.(x,z)||0)+h,label})
 }
 function observe(){
   q.here=toLane(start,s)
   q.distance=max(0,length-q.here)
   while(q.index<stations.length-1&&q.here>stations[q.index].at+14)q.index++
   q.sight=stations[q.index]
   q.ahead=q.sight.at-q.here
   q.visible=q.ahead<108&&q.ahead> -49
   gaze()
 }
 function focusNext(){
   q.auto=!q.auto
   gaze()
 }
 function freeLook(){
   q.auto=false
   gaze()
 }
 function stop(){
   if(requested)return
   requested=true
   if(q.phase==='boarding'&&k.cabView?.reverseEntry?.()){
     q.phase='leaving';q.leaving=q.clock
     return
   }
   const v=max(0,s.speed)
   dropping=min(length,toLane(start,s)+(v>.17?v*v/4.72+1.36:0))
   freeLook()
   q.phase='stopping'
 }
 // Look beyond the GT's emergency braking range. Allow a walking person
 // to cross in front of the car while it still has room to slow gently.
 let crossing=Infinity,queue=Infinity
 function person(x,z,ux,uz,pace,y){
   const ahead=(x-s.x)*s.fx+(z-s.z)*s.fz
   if(ahead<2.2||abs(y-s.y)>1.58)return
   const side=(z-s.z)*s.fx-(x-s.x)*s.fz
   if(abs(side)>5)return
   const along=(ux*s.fx+uz*s.fz)*pace,lateral=(uz*s.fx-ux*s.fz)*pace
   const gap=max(0,ahead-4.16),time=min(2.74,gap/max(1.5,s.speed-along))
   if(abs(side+lateral*time)>1.37)return
   crossing=min(crossing,max(0,gap+along*time))
 }
 function traffic(x,z,ux,uz,l,r,pace,y){
   const dot=ux*s.fx+uz*s.fz
   if(dot<.972||pace*dot>s.speed+1.75||abs(s.y-y)>1.75)return
   const offset=(z-s.z)*s.fx-(x-s.x)*s.fz
   if(abs(offset)>.89+r)return
   const gap=(x-s.x)*s.fx+(z-s.z)*s.fz-l*dot-2.465
   if(gap<0)return
   // Match a leading vehicle by allowing for its own stopping distance.
   const lead=max(0,pace*dot)
   queue=min(queue,gap-.95+lead*lead/4.6)
 }
 function keys(){
   if(k.cabView?.boarding||k.cabView?.leaving)k.cabView.prepareDoor?.()
   if(!s.active||!s.tour||s.boarding||q.blocked)return hold
   if(q.phase!=='tour'&&q.phase!=='stopping')return hold
   const v=max(0,s.speed)
   // Brake at the actual stop bar. The traffic manager also checks
   // cross traffic, downstream queues and the amber clearance window.
   bar=k.world.motion?.v?.approach?.(s,55)
   const red=bar&&!bar.clear
   const gap=red?bar.distance-1.55:Infinity
   const left=(dropping??length)-toLane(start,s)-1.18
   crossing=queue=Infinity
   k.world.motion?.p?.nearPeds?.(s.x,s.z,30,person)
   k.world.motion?.v?.nearCars?.(s.x,s.z,33,traffic)
   const space=max(0,min(left,gap,crossing,queue))
   if(v<.2&&space<.7)return hold
   // Ease past a landmark at 18 mph, returning to 22 mph between sights.
   const show=min(1,max(0,min((49-q.ahead)/23,(q.ahead+13)/14)))
   const cruise=10-1.87*show*show*(3-2*show)
   // A 2.3 m/s² stop has speed sqrt(2*a*space). Anticipate the next
   // speed along that curve, then taper off at walking pace. The GT
   // can still demand stronger braking at a crosswalk or a bus ahead.
   const ease=1.47*(sqrt(4.6*space)-v)-2.3
   let request=min(2.18,1.26*(cruise-v),ease,1.77*(1.85*space-v))
   const dt=min(.067,s.dt||.04),current=s.accel||0
   if(v*v<=space*6)request=max(request,current-5.6*dt)
   throttle.acceleration=min(request,current+4.1*dt)
   return throttle
 }
 function update(dt){
   q.clock+=dt
   if(!s.active||s.boarding)return
   observe()
   if(q.phase==='spawn'){
     q.phase='ready';q.ready=q.clock
     const lateral=abs((s.z-start.z)*start.fx-(s.x-start.x)*start.fz)
     q.blocked=lateral>1.44||abs(q.here)>27||s.fx*start.fx+s.fz*start.fz<.998
     if(!q.blocked&&k.cabView?.beginEntry?.(driver))q.phase='boarding'
   }
   if(q.phase==='boarding'){
     if(k.cabView?.boarding)return
     q.phase='ready';q.ready=q.clock;boarded=true
   }
   if(q.phase==='ready'&&q.clock-q.ready>(boarded?.72:1.62)&&!q.blocked)q.phase='tour'
   if(q.phase!=='tour'&&q.phase!=='stopping')return
   const moving=abs(s.speed)>.12||abs(s.drift)>.08||abs(s.spin)>.065
   q.dwell=moving?0:q.dwell+dt
   q.reason=q.dwell>.46?(bar&&!bar.clear&&bar.distance<34?bar.reason:
     crossing<1?'pedestrian':s.stopped||'traffic'):''
   q.green=0
   if(q.reason==='signal'&&k.signalPhase){
     const now=k.world.motion.v.clock
     if(Number.isFinite(now)){
       if(greenAt<=now){
         for(let i=1;i<92;i++){
           if(k.signalPhase(floor(now)+i)===bar.axis){greenAt=floor(now)+i;break}
         }
       }
       q.green=max(0,ceil(greenAt-now))
     }
   }else greenAt=0
   if(q.dwell>.17){
     if(requested){
       // A passing bus can cover a clear landing for a second or two.
       // Keep the door shut until its tail clears the walking corridor.
       if(!until)until=q.clock+3.6
       if(q.clock<until&&driver.passengerLanding){
         q.reason='door'
         if(q.clock<checkAt)return
         checkAt=q.clock+.13
         if(!driver.passengerLanding())return
       }
       q.phase='leaving';q.leaving=q.clock
       return
     }
     if(q.distance<2.4){q.phase='complete';return}
   }
   // A full intersection can cost a whole green phase. Count only a
   // continuous obstruction between signals as a blocked route.
   obstruction=moving||q.reason==='signal'?0:obstruction+dt
   if(obstruction>80)q.blocked=true
 }
 function release(){
   // A menu jump can replace this tour while its rear door is moving.
   if(k.cabView?.boarding||k.cabView?.leaving)k.cabView.close?.()
   freeLook()
 }
 return Object.assign(q,{keys,update,stop,focusNext,freeLook,release})
}
function describe(p){
 const v={top:'Taxi tour',value:p.spec.name,title:'Finding a cab',shape:'window',
   sub:'Preparing the route',j:'',k:'Get out',note:'',fill:null}
 if(p.phase==='spawn')return v
 if(p.phase==='boarding'){
   v.title='Getting in';v.sub='Right rear door';v.k='Cancel ride'
   return v
 }
 if(p.phase==='leaving'||p.phase==='stopping'){
   v.title=p.phase==='leaving'?'Getting out':'Stopping the cab'
   v.sub=p.phase==='leaving'?'Watch your step':p.reason==='door'?'Waiting for a clear door':'Waiting for a safe stop'
   v.k='';return v
 }
 if(p.blocked){
   v.title='Lane blocked';v.sub='Try another tour'
   v.j='Next tour';return v
 }
 if(p.phase==='complete'){
   v.title=p.spec.goal.label;v.shape='check';v.sub='End of the ride'
   v.j='Next tour';v.fill=1
   return v
 }
 v.j=p.auto?'Free look':'Follow sights'
 if(p.phase==='ready'&&!p.auto){
   v.title='Window seat';v.sub='Drag to look  ·  C for views'
   return v
 }
 const sight=p.sight
 v.top='Taxi tour  ·  '+(p.index+1)+' / '+p.spec.stations.length
 v.title=sight.label
 const side=sight.side==='right'?'Right':'Left'
 v.sub=p.visible?side+'  ·  '+sight.detail:'Ahead on your '+sight.side
 v.note=p.reason==='signal'?(p.green?'Light turns green in '+p.green+' s':'Waiting for green'):p.reason==='crossing'||p.reason==='pedestrian'?'Yielding at the crossing':
   p.reason?'Waiting in traffic':''
 v.fill=max(0,min(1,p.here/p.spec.length))
 return v
}
const api={routes,create,describe}
if(typeof module==='object'&&module.exports)module.exports=api
if(typeof window!=='undefined')window.CityTours=api
})()

