// Slow-pitch practice on the Great Lawn. The existing city walker owns
// the people, texture rows and contact shadows. Only sports gear is drawn
// here. Three games share these meshes and one sampled clock.
;(()=>{
'use strict'
const {PI,min,max,abs,sin,cos,sqrt,hypot,atan2,floor}=Math
const tau=PI*2,gravity=9.81,radius=.048
const clamp=(x,l=0,h=1)=>max(l,min(h,x))
const mod=(t,d)=>t-floor(t/d)*d
const ease=(a,b,x)=>{const s=clamp((x-a)/(b-a));return s*s*(3-2*s)}
const wrap=a=>mod(a+PI,tau)-PI
const mix=(a,b,t)=>a+(b-a)*t
const mix3=(p,q,t)=>[mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)]
const span=(t,a,b,c,d)=>ease(a,b,t)*(1-ease(c,d,t))
function inWorld(o,[x,y,z],dir){
  const c=cos(dir)*o.scale,s=sin(dir)*o.scale
  return [o.x+c*x+s*z,o.base+o.scale*y,o.z-s*x+c*z]
}
function fly(p,q,t,d){
  const r=mix3(p,q,clamp(t/d))
  r[1]+=.5*gravity*t*(d-t)
  return r
}
const readyLeft=[-.18,1.018,.363],readyRight=[.171,1.029,.277]
function motion(o,t,match){
 const {schedule:m,period}=match
 // The tags are release, bat, shortstop catch, relay, first base catch,
 // return throw and pitcher catch. The catcher and infielders track play.
 const [release,bat,stop,relay,first,send,home]=m
 const phase=t/period*tau,breath=sin(2*phase+o.delay),wait=sin(5*phase+o.delay)
 const nearHit=span(t,bat-.455,bat-.029,bat+.205,bat+.682)
 const s={dir:o.idle,hip:.852+.012*breath-.085*nearHit,lean:.179+.037*wait+.132*nearHit,
   tilt:.026*breath,yaw:.041*wait,watch:.023*wait,look:.097*breath,
   left:readyLeft,right:readyRight,feet:.198,step:.06,heel:0,bias:.016*wait}
 if(o.role===1){
   const age=t-bat
   const prepare=span(age,-.665,-.272,.073,.361)
   const swing=ease(-.223,.18,age),follow=span(age,.005,.213,.437,.904)
   const settle=ease(.372,1.304,age)
   const turn=mix(-.57+.109*wait,-1.316+2.528*swing,1-settle)
   const rise=mix(.84+.083*breath,1.215*(1-swing)-.789*nearHit+.467*follow,1-settle)
   const grip=[-.128+.329*swing-.072*settle,1.299-.1*nearHit+.064*follow,.269+.089*nearHit]
   // Bring the bat back to the same at-rest pose on either side of the loop.
   const keep=span(age,-.869,-.422,.291,.819)
   const az=mix(-.44+.073*wait,turn,keep),el=mix(.998+.036*breath,rise,keep)
   const centre=mix3([-.124,1.314+.016*breath,.271],grip,keep)
   const ax=[sin(az)*cos(el),sin(el),cos(az)*cos(el)]
   const at=d=>centre.map((v,i)=>v+ax[i]*d)
   s.bat={axis:ax,grip:centre,barrel:at(.557)}
   s.contact=at(.554);s.contact[0]+=.077
   s.left=at(-.046);s.right=at(.046)
   s.hip=.832-.042*prepare+.016*breath
   s.step=-.012;s.feet=.253;s.heel=.044*nearHit
   s.bias=-.051*prepare+.064*follow
   s.yaw=(-.36*prepare+.814*swing)*keep
   s.lean=.111+.113*nearHit;s.look=.915-.34*follow
   return s
 }
 if(o.role===4){
   s.hip=.508+.018*breath+.238*span(t,bat+.552,bat+1.343,home-.324,home+.957)
   s.left=[-.08,.897+.171*nearHit,.472];s.right=[.255,.749+.071*wait,.176]
   s.feet=.309;s.step=.011;s.lean=.26;s.watch=-.187
   return s
 }
 if(o.role>=5){
   const load=nearHit*.59+span(t,bat,bat+.45,stop+.16,relay)*.336
   s.hip=.829-.119*load+.018*breath;s.feet=.234+.033*load
   s.left=[-.166,.9-.146*load,.352];s.right=[.202,.974-.26*load,.293]
   s.look=.278*sin(phase+o.delay)
   return s
 }
 const pitch=o.role===0,field=o.role===2
 const receive=pitch?home:field?stop:first
 const toss=pitch?period:field?relay:send
 const catchAt=mod(t-receive+period*.5,period)-period*.5
 const throwAt=mod(t-toss+period*.5,period)-period*.5
 const reach=span(catchAt,-.514,-.04,.057,.384)
 const gather=span(catchAt,.069,.378,toss-receive-.574,toss-receive-.392)
 const pull=span(throwAt,-.517,-.235,-.229,.012)
 const launch=span(throwAt,-.213,-.006,.016,.274)
 const finish=span(throwAt,0,.272,.316,.769)
 const take=span(catchAt,-1.114,-.224,.387,1.005)
 const aim=span(throwAt,-.811,-.168,.371,1.152)
 s.dir=o.idle+wrap(o.catchDir-o.idle)*take+wrap(o.throwDir-o.idle)*aim
 s.hip=.835+.009*breath-.044*pull+.017*reach-.034*finish
 s.lean=.13+.025*wait-.061*pull+.09*finish
 s.yaw=-.13*pull+.061*launch-.043*reach
 s.step=.129*aim+.018;s.heel=.052*finish
 s.bias=.013*wait-.032*pull+.037*finish
 const left=mix3(readyLeft,[-.142,field?1.468:1.244,.535],reach)
 s.left=mix3(left,[-.04,1.083,.327],gather)
 let right=mix3(readyRight,[.042,1.084,.327],gather)
 right=mix3(right,pitch?[.207,1.009,-.241]:[.291,1.661,-.153],pull)
 right=mix3(right,pitch?[.16,.967,.381]:[.186,1.625,.456],launch)
 s.right=mix3(right,pitch?[.159,1.455,.475]:[.046,1.174,.369],finish)
 s.watch=reach*-.107+aim*.039
 // Hand-off is entirely between the palms. At the endpoints there is
 // exact continuity to the physical ball's parabolic paths.
 s.contact=mix3(s.left,s.right,ease(.362,.54,catchAt))
 return s
}
function match(k,create,model,i){
 const f=model.fields[i],seed=i*826914+37723
 const duration=i===2?1.29:i===5?1.434:1.369
 const schedule=[0,duration,duration+1.467,duration+2.821,duration+4.022,duration+5.534,duration+6.474]
 const period=schedule[6]+2.225+.11*i
 const offset=(i===1?.613:i===2?4.76:7.208)
 const colors=[0x2a505c,0x722d35,0x263c53,0x965131,0x4f5840,0x24574e]
 const people=[
   [13.482,.056,8],[.046,-.893,8],[22.574,-8.59,i===5?6:7],
   [13.927,12.633,8],[-1.468,.055,6],[23.438,6.089,7],[16.923,-13.127,6]
 ].map(([u,v,type],role)=>{
   const o=create(seed+757*role,type)
   const [x,z]=model.world(...f.pt(u,v))
   const platform=role===1||role===0?.072:.049
   const tone=new k.T.Color(role===1?0xeee3cd:colors[i])
   o.colors.set([tone.r,tone.g,tone.b],8)
   if(type===8){
     const trouser=new k.T.Color(role===1?0x474b50:0xc3bcaa)
     const cap=new k.T.Color(role===1?0x21384a:colors[i])
     o.colors.set([trouser.r,trouser.g,trouser.b],12)
     o.colors.set([cap.r,cap.g,cap.b],24)
   }
   o.colors[11]=1;o.colors[27]=1
   o.scale=clamp(o.scale,.948,1.028)
   return Object.assign(o,{x,z,u,v,role,softball:true,athlete:true,rest:true,putAway:true,
     flatCourt:true,platform,base:k.height(x,z)+platform,fadeFar:k.eco?72:118})
 })
 function yaw(a,b){return atan2(b.x-a.x,b.z-a.z)}
 for(const [index,o] of people.entries()){
   if(index===1){
     const [a,b]=model.world(...f.pt(0,1)),[c,d]=model.world(...f.pt(0,0))
     o.idle=atan2(a-c,b-d)
   }else o.idle=yaw(o,people[1])
 }
 for(const [idx,from,to] of [[0,3,1],[2,1,3],[3,2,0]]){
   const o=people[idx]
   o.catchDir=yaw(o,people[from]);o.throwDir=yaw(o,people[to])
 }
 const game={schedule,period,people,offset,field:f}
 function point(j,t){
   const o=people[j],s=motion(o,t,game)
   return inWorld(o,s.contact,s.dir)
 }
 const ends=[0,1,2,2,3,3,0,0]
 const travel=ends.map((j,n)=>point(j,n===7?period:schedule[n]))
 function sample(t){
   t=mod(t+offset,period)
   for(const o of people){
     o.action=motion(o,t,game);o.dir=o.action.dir
   }
   let i=0
   while(i<6&&t>=schedule[i+1])i++
   const j=ends[i],o=people[j]
   const ball=i===2||i===4||i===6?inWorld(o,o.action.contact,o.dir):
     fly(travel[i],travel[i+1],t-schedule[i],schedule[i+1]-schedule[i])
   const [x,y,z]=ball
   for(const p of people){
     const {action:s}=p
     if(p.role===1)continue
     const yRot=wrap(atan2(x-p.x,z-p.z)-p.dir),dist=hypot(x-p.x,z-p.z)
     if(dist>.8){
       s.look=mix(s.look,clamp(yRot,-.671,.671),.81)
       s.watch=mix(s.watch,clamp(atan2(p.base+1.48-y,dist),-.418,.481),.85)
     }
   }
   return ball
 }
 return Object.assign(game,{sample,travel})
}
// As in city/pickleball.js, map each posed limb onto the 17-bone
// visitor bind pose, then pack it into that visitor's 72 RGBA texels.
function rig(T,data){
 const vector=()=>new T.Vector3(),bone=Array.from({length:17},()=>new T.Matrix4())
 const pivot=vector(),a=vector(),b=vector(),joint=vector(),axis=vector(),pole=vector(),d=vector(),palm=vector()
 const rot=new T.Quaternion(),e=new T.Euler(),root=new T.Matrix4(),vDown=new T.Vector3(0,-1,0),vUp=new T.Vector3(0,1,0)
 const tool=new T.Matrix4(),scale=vector()
 const checks={arm:0,knee:0}
 function anchor(m,x,y,target,w,h,z){
   const l=m.scale(d.set(w,h,z)).elements
   l[12]=target.x-x*l[0]-y*l[4]
   l[13]=target.y-x*l[1]-y*l[5]
   l[14]=target.z-x*l[2]-y*l[6]
 }
 function orient(id,x,y,target,w,h,rx=0,ry=0,rz=0){
   anchor(bone[id].makeRotationFromEuler(e.set(rx,ry,rz,'YXZ')),x,y,target,w,h,h)
 }
 function aim(id,x,y,p,q,w,h,length){
   axis.subVectors(q,p)
   const n=max(.00001,axis.length())
   rot.setFromUnitVectors(vDown,axis.multiplyScalar(1/n))
   anchor(bone[id].makeRotationFromQuaternion(rot),x,y,p,w,n/length,h)
 }
 function hinge(l1,l2,x,y,z,part){
   axis.subVectors(b,a)
   const n=max(.00001,axis.length()),extend=max(1,n/(l1+l2))
   checks[part]=max(checks[part],extend)
   axis.multiplyScalar(1/n)
   const length=(n*n+(l1*l1-l2*l2)*extend*extend)/(2*n)
   pole.set(x,y,z).addScaledVector(axis,-pole.dot(axis)).normalize()
   joint.copy(a).addScaledVector(axis,length).addScaledVector(pole,sqrt(max(0,l1*l1*extend*extend-length*length)))
 }
 function pose(o,t,row,alpha,bat,glove){
   const {scale:h,width:w,ground,action:s}=o,off=288*row
   root.makeRotationY(s.dir).setPosition(o.x,ground,o.z)
   orient(0,0,.924,pivot.set(s.bias,s.hip*h,-.027),w,h,-.042,s.yaw*.382,s.tilt)
   orient(1,0,1.076,pivot.set(0,1.076,0).applyMatrix4(bone[0]),w,h,s.lean,s.yaw,s.tilt)
   orient(2,0,1.505,pivot.set(0,1.505,0).applyMatrix4(bone[1]),w,h,s.watch,s.look)
   if(s.bat){
     const {axis:dir,grip}=s.bat
     rot.setFromUnitVectors(vUp,d.fromArray(dir).normalize())
     tool.compose(pivot.fromArray(grip).multiplyScalar(h),rot,scale.setScalar(h)).premultiply(root)
     bat.setMatrixAt(bat.count++,tool)
   }
   for(const sign of [-1,1]){
     const k=sign<0?3:10,x=.094*sign,lift=sign>0?s.heel:.001
     a.set(x,.924,0).applyMatrix4(bone[0])
     b.set(sign*s.feet*w,.065*h+lift,-sign*s.step)
     hinge(.43*h,.43*h,.319*sign,0,1,'knee')
     aim(k,x,.924,a,joint,w,h,.43);aim(k+1,x,.494,joint,b,w,h,.43)
     orient(k+2,x,.064,b,w,h,-lift*.825,.17*sign)
     const u=.177*sign,y=.203*sign
     a.set(u,1.43,0).applyMatrix4(bone[1])
     palm.fromArray(sign<0?s.left:s.right).multiplyScalar(h)
     b.copy(palm).addScaledVector(d.subVectors(a,palm).normalize(),.082*h)
     hinge(.253*h,.271*h,.72*sign,-.92,-.56,'arm')
     aim(k+3,u,1.43,a,joint,w,h,.253)
     aim(k+4,y,1.177,joint,b,w,h,.271)
     aim(k+5,y,.906,b,palm,w,h,.079)
     bone[k+6].copy(bone[k+5])
     if(sign<0&&!s.bat){
       rot.setFromEuler(e.set(-.318,s.look*.2,.246,'YXZ'))
       tool.compose(palm,rot,scale.setScalar(h)).premultiply(root)
       glove.setMatrixAt(glove.count++,tool)
     }
   }
   for(let j=0;j<17;j++){
     const m=bone[j].premultiply(root).elements
     for(let r=0;r<3;r++){
       const i=off+j*12+r*4
       data[i]=m[r];data[i+1]=m[4+r];data[i+2]=m[8+r];data[i+3]=m[12+r]
     }
   }
   data.set(o.colors,off+204);data[off+207]=1.064
   const i=off+252
   data[i]=o.x;data[i+1]=h;data[i+2]=o.z;data[i+3]=alpha
   function mark(n,k,x,y,z){
     pivot.set(x,y,z).applyMatrix4(bone[k])
     data[i+n*4]=pivot.x-o.x;data[i+n*4+1]=pivot.y-ground;data[i+n*4+2]=pivot.z-o.z;data[i+n*4+3]=0
   }
   mark(1,2,0,1.649,.015);mark(2,5,-.094,.027,.017);mark(3,12,.094,.027,.017)
   mark(4,4,-.094,.494,0);mark(5,11,.094,.494,0)
   data[i+24]=ground;data[i+25]=0;data[i+26]=0;data[i+27]=s.tilt*7.2
   data[i+28]=o.build;data[i+29]=o.shoulder;data[i+30]=1
   // The ordinary baseball-cap cut is on visitor type 8. Bit one of
   // style minus one hides it.
   data[i+31]=(o.type===8?1:3)+4*(o.id%8)
   data[i+32]=(o.type%2)+2*(o.id%7);data[i+33]=.983;data[i+34]=1
   data[i+35]=5-ease(.014,.107,abs(mod(t+o.delay,3.5)-1))
 }
 return {pose,checks}
}
function stain(T,g,color){
 const pos=g.attributes.position,C=[],ink=new T.Color()
 for(let i=0;i<pos.count;i++){
   ink.setHex(color(pos.getX(i),pos.getY(i),pos.getZ(i),i));C.push(ink.r,ink.g,ink.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(C,3))
 return g
}
function gear(k,capacity){
 const {T}=k
 const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.682})
 const batch=(name,g,n,m=surface)=>{
   const o=new T.InstancedMesh(g,m,n)
   o.name='Great Lawn · '+name;o.frustumCulled=false;o.receiveShadow=true
   o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;o.visible=false;o.matrixAutoUpdate=false
   k.scene.add(o)
   return o
 }
 k.inMotion?.(surface)
 const profile=[[0,-.161],[.028,-.159],[.027,-.144],[.016,-.139],[.015,.109],[.016,.127],
   [.014,.154],[.022,.279],[.025,.294],[.026,.315],[.032,.437],[.033,.662],[.031,.691],[0,.692]]
 const bat=batch('bats',stain(T,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),9),
   (x,y)=>y<.117?0x2a2521:y<.148||y>.283&&y<.31?0xb9693c:y>.676?0x383630:0xb99862),capacity)
 const mitten=new T.SphereGeometry(1,13,8)
 const v=mitten.attributes.position
 for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
   const welt=.011*cos(39*x)*ease(.026,.58,y)
   v.setXYZ(i,x*.126*(1+.213*y)+.02*y,.157*y+.034+welt,z*.076-(1-x*x)*.052+.026*y)
 }
 mitten.computeVertexNormals()
 const glove=batch('mitts',stain(T,mitten,(x,y,z,i)=>i%14===3||i%14===6||i%14===9?0x432717:y>.157?0xad7e54:0x774929),capacity*7)
 const ball=batch('softballs',stain(T,new T.SphereGeometry(radius,14,10),(x,y,z)=>abs(y+.46*x)<.005?0x9f5738:0xeedf5f),capacity)
 const shadow=batch('cast ball shadow',new T.CircleGeometry(1,9).rotateX(-PI/2),capacity,
   new T.MeshBasicMaterial({transparent:true,opacity:.326,color:0x231f19,depthWrite:false}))
 return {bat,glove,ball,shadow}
}
function CitySoftball(k,create,data){
 let venue=null,matches=null,tools=null,batches=null
 const stats={games:0,players:0,bats:0,balls:0},T=k.T,m=new T.Matrix4()
 const home=()=>{
   const p=venue.p
   matches=p.games.map(i=>match(k,create,p,i))
   tools=rig(T,data)
   stats.rig=tools.checks
   batches=gear(k,matches.length)
 }
 function collect(time,offer){
   if(!k.world?.marks)return
   if(!venue)venue=k.world.marks.places.find(q=>q.name==='greatLawn')
   if(!venue)return
   const seen=venue.current===0&&venue.group?.visible&&venue.dist<96&&k.eye.y<101
   if(!seen&&!matches)return
   if(!matches)home()
   const {bat,glove,ball,shadow}=batches
   stats.games=stats.players=stats.bats=stats.balls=0
   bat.count=glove.count=ball.count=shadow.count=0
   if(!seen)return
   for(const game of matches){
     const {people,field:{X,Z}}=game,reach=k.eco?89:134
     const d=(X-k.eye.x)**2+(Z-k.eye.z)**2+(people[0].base-k.eye.y)**2
     if(d>reach*reach)continue
     const [x,y,z]=game.sample(time)
     for(const o of people)offer(o)
     stats.games++;stats.players+=people.length
     if(d>(reach-39)**2)continue
     m.makeRotationX(time*9.84+Z).setPosition(x,y,z)
     ball.setMatrixAt(ball.count++,m)
     const h=max(.08,y-k.height(x,z))
     const L=k.sun?.position,U=k.sun?.target?.position
     const s=L&&U?h/max(1,L.y-U.y):0
     const u=s?x+s*(U.x-L.x):x,v=s?z+s*(U.z-L.z):z
     const r=.059+h*.013
     m.makeScale(r,1,r*1.3).setPosition(u,k.height(u,v)+.091,v)
     shadow.setMatrixAt(shadow.count++,m)
   }
   stats.balls=ball.count
 }
 function pose(o,t,j,alpha){
   tools.pose(o,t,j,alpha,batches.bat,batches.glove)
 }
 function commit(report){
   if(!batches)return
   stats.bats=batches.bat.count
   for(const o of [batches.bat,batches.glove,batches.ball,batches.shadow]){
     o.visible=!!o.count
     if(!o.visible)continue
     o.instanceMatrix.needsUpdate=true
     report.batches++
     report.triangles+=o.count*o.geometry.index.count/3
   }
   report.softball=stats
 }
 return {pose,collect,commit,stats}
}
if(typeof window!=='undefined')window.CitySoftball=CitySoftball
if(typeof module!=='undefined')module.exports={match,motion,fly,rig,inWorld}
})()
