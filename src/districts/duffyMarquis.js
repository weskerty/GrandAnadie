// New York Marriott Marquis. Metres, Broadway to the right (+x), 45th
// Street below (+z). All alignments use the same origin as the survey in
// theatres.js. See research/marquis.md for references and approximations.
'use strict'
;(()=>{
 const {PI,sin,cos,atan2,abs,hypot,max,min,round,floor,ceil,sqrt}=Math
 const H=PI*.5,TAU=PI*2,S=[-1,1],clamp=(n,a=0,b=1)=>max(a,min(b,n))
 const X=-1082.6030789169,Z=-4058.152541758,A=.062746573139162,C=cos(A),S0=sin(A)
 const local=(x,z)=>[(x-X)*C-(z-Z)*S0,(z-Z)*C+(x-X)*S0]
 const world=(x,z)=>[X+x*C+z*S0,Z+z*C-x*S0]
 const ground=.046,mezz=6.982,lobby=32.154,sky=57.13,kitchen=157.81,bar=163.272
 const cx=-5.219,cz=-.197,liftX=cx+8.297,liftZ=cz
 const archX=54.021,archR=11.591,archZ=-.179
 const ring=17.943,spinR=13.081
 const hotel='Marriott Marquis'
 const floors=[
   [1,ground,'45th and 46th Streets'],
   [3,mezz,'Marquis Theatre'],
   [8,lobby,'Broadway Lounge & Perch'],
   [16,sky,'Sky lobby'],
   [47,kitchen,'The View • Dining Room'],
   [48,bar,'The View • Bar & Lounge']
 ]
 const stores=[
   [-29.5,-16.269,'Swatch',0xd34338],[-16.269,-.617,'Levi’s',0xd8222c],
   [-.617,6.327,'Anita Gelato',0x164d3f],[6.327,17.583,'Sephora',0x292227],
   [17.583,29.5,'T-Mobile',0xe41679]
 ]
 const shopX=61.701,shopZ=-.462,shopA=H+atan2(.2461,1),shopC=cos(shopA),shopS=sin(shopA)
 const shopAt=(u,v)=>[shopX+u*shopC+v*shopS,shopZ+v*shopC-u*shopS]
 const near=(x,z,X,Z,a,b)=>abs(x-X)<a&&abs(z-Z)<b
 const inside=(x,z,r)=>x*x+z*z<r*r
 const shell=[[-60.997,16.212],[-60.989,-.131],[-38.273,-.129],[-38.266,-16.18],[-31.246,-16.18],
   [-31.241,-29.304],[54.916,-29.304],[68.869,28.174],[59.181,28.157],[59.181,30.181],
   [-43.558,30.171],[-43.557,28.915],[-48.274,28.914],[-48.268,16.213]]
 const coreX=6.496,coreR=6.569,cageHalf=1.407
 const poleX=-24.819,walkX=-18.281
 const levels=[ground,mezz,lobby,sky,kitchen,bar]
 const priority=y=>y>162.353?bar:y>138?kitchen:y>48?sky:y>22?lobby:y>5.331?mezz:ground
 function state(k,b){
   const [ox,oz]=local(b.x,b.z),base=k.height?.(b.x,b.z)??15.72
   return {k,b,ox,oz,base,y:ground,from:ground,to:ground,ride:null,
     boards:[{y:kitchen,speed:TAU/3600,angle:0},{y:bar,speed:TAU/2700,angle:H}],
     props:[[],[],[],[],[],[],[]],slots:[],turn:{x:0,z:0,angle:0},people:[[],[]]}
 }
 let current=null
 const boardFor=(s,y)=>s.boards[y===bar?1:0]
 function diningPivot(s,y){return abs(y-bar)<.734?1:abs(y-kitchen)<.734?0:-1}
 // Routes use the same measured local frame as the floors. Convert
 // once to the engine's landmark frame when CityWalkers requests them.
 window.MarquisAisles=aisle=>{
   const s=current
   if(!s)return
   function path(deck,points,gap,pace,width=.131,hint=deck+1.655){
     aisle('marriottMarquis',points.map(([x,z])=>[x-s.ox,z-s.oz]),gap,deck,pace,width,hint)
   }
   path(ground,[[-21.883,29.296],[-21.883,-28.316]],13.736,1.217,.219)
   path(ground,[[-18.419,27.52],[-18.419,1.571],[-17.613,-.197],[-7.685,-.197]],15.123,.979,.162)
   path(ground,[[18.751,27.79],[18.751,-27.35]],18.91,1.082,.196)
   path(ground,[[17.036,13.467],[-16.433,13.467],[-20.371,10.006]],18.231,1.049)
   path(mezz,[[-26.928,-22.589],[-26.928,22.367],[-19.914,22.367],[-17.582,17.194]],19.136,.978)
   path(lobby,[[-26.141,-21.918],[6.581,-21.918]],10.548,.813)
   path(lobby,[[-6.689,-.197],[-18.834,-.197],[-19.848,-2.144],[-19.848,-13.942],
     [-18.193,-15.655],[-5.933,-19.762],[1.177,-19.762]],16.132,1.133)
   path(lobby,[[-22.292,12.968],[-19.667,13.881],[30.934,13.881],[33.632,12.328],
     [33.83,4.572],[35.429,2.527],[44.251,2.527]],14.371,1.116,.179)
   path(lobby,[[11.217,-13.833],[30.453,-13.833],[33.461,-12.197],[34.008,-3.171],
     [35.527,-1.847],[54.873,-1.847],[57.437,-.604]],16.761,1.053,.162)
   path(lobby,[[50.298,-3.788],[50.298,-21.531],[50.909,-24.255]],11.06,.947,.113,8)
   path(lobby,[[52.372,6.328],[52.372,12.938],[53.66,13.663],[59.668,13.663],
     [60.692,14.743],[60.692,20.783]],13.361,.919,.109,8)
   path(sky,[[-21.738,-.213],[-21.738,11.633],[-19.861,13.322],[35.14,13.322],
     [37.122,11.562],[37.122,-9.132]],23.99,.877,.129)
 }
 // Keep the wall, exterior glazing, service core and elevator fixed.
 // The ring, furniture, diners and the feet of a standing spectator move
 // together. The host supplies simulation time only while walking.
 const [diningX,diningZ]=world(cx,cz)
 window.MarquisTurntable=(x,z,eye,dt)=>{
   const s=current
   if(!s||s.ride||!dt||eye<s.base+kitchen-.4||eye>s.base+bar+3.2)return null
   const dx=x-diningX,dz=z-diningZ,r2=dx*dx+dz*dz
   if(r2>ring*ring)return null
   const n=diningPivot(s,eye-s.base-1.655)
   if(n<0)return null
   const seconds=clamp(dt,0,.121)
   for(const q of s.boards)q.angle=(q.angle+q.speed*seconds)%TAU
   if(r2<=spinR*spinR)return null
   const t=s.turn,a=t.angle=s.boards[n].speed*seconds,c=cos(a),u=sin(a)
   t.x=diningX+c*dx-u*dz;t.z=diningZ+u*dx+c*dz
   return t
 }
 const nobody=[]
 window.MarquisDiners=eye=>{
   const s=current
   if(!s||!eye||eye.y<s.base+kitchen-2||eye.y>s.base+bar+6||
       !near(eye.x,eye.z,diningX,diningZ,25,25))return nobody
   const n=eye.y-s.base>bar-.178?1:0,q=s.boards[n],slots=s.people[n]
   const a=A-q.angle,c=cos(a),u=sin(a)
   for(let j=0;j<slots.length;j++){
     const p=slots[j]
     p.x=diningX+c*p.px+u*p.pz;p.z=diningZ-u*p.px+c*p.pz
     p.heading=p.face+a;p.yaw=PI-p.heading
   }
   return slots
 }
 window.MarquisPianist=eye=>{
   if(!eye||!current||eye.y<current.base+kitchen-.34||eye.y>=current.base+bar-.178)return null
   const a=window.MarquisDiners(eye)
   for(let i=0;i<a.length;i++)if(a[i].pianist)return a[i]
   return null
 }
 // A real lift is part of the building. The normal destination chooser
 // drives it, including skip, cancellation and direct links to high floors.
 function stops(s){
   const calls=[],x=liftX-s.ox,z=liftZ-s.oz
   for(let [fromFloor,y,landingLabel] of floors){
     for(let [toFloor,h,name] of floors){
       if(fromFloor===toFloor)continue
       const call={x,z,y,r:1.289,bank:hotel,openAir:true,glassCabin:true,building:hotel,
         fromFloor,toFloor,name,landingLabel,deckLabel:landingLabel,duration:3.481+abs(h-y)/15.753,
         to:{x,z,y:h,yaw:H,pitch:h>y?.123:-.12,fov:71},
         progress(t){
           if(s.ride!==call)s.departed=s.k.time?.value??0
           s.ride=call;s.from=y;s.to=h;s.y=y+t*(h-y)
         },
         leave(arrived){
           if(s.ride!==call)return
           s.y=arrived?h:y;s.from=s.to=s.y;s.ride=null
         }}
       calls.push(call)
     }
   }
   return calls
 }
 // Collision furniture and seating come from the same placements used by
 // the renderer, independently of which detail level is currently resident.
 function populate(s){
   const [street,level3,level8,level16,level47,level48]=s.props
   function put(list,type,x,z,a,w,d,variant=0){
     list.push({type,x,z,a,w,d,variant,c:cos(a),s:sin(a)})
   }
   for(let i=0;i<stores.length;i++){
     const [l,r]=stores[i],w=r-l
     for(let side of S){
       const [x,z]=shopAt((l+r)*.5+side*w*.251,-4.445)
       put(street,'retail',x,z,shopA,w*.234,2.661,i)
     }
   }
   // South coffee kiosk and north theatre tickets. The two broad
   // cross-aisles are on the same grade as the taxi lane and the bank.
   const hall=s.props[6]
   put(hall,'round',9.644,24.872,.067,2.328,1.481,4)
   put(hall,'round',9.664,20.311,-.181,2.328,1.481,5)
   put(hall,'round',6.113,20.413,.133,2.328,1.481,5)
   put(hall,'bench',10.711,-18.777,PI,5.847,.961,8)
   put(hall,'bench',9.867,-24.768,0,6.174,.941,8)
   for(let [x,z] of [[13.936,19.394],[5.992,25.731],[13.094,-23.391],[7.161,-18.67]])
     put(hall,'plant',x,z,0,.844,.844)
   put(level3,'desk',-22.43,-6.762,-H,3.307,1.221,3)
   for(let i=0;i<4;i++)put(level3,'bench',-23.177,2.662+i*4.81,H,2.314,.767,i)
   put(level8,'desk',-10.63,-24.346,0,19.631,1.748,8)
   put(level8,'desk',6.49,-23.612,0,5.662,1.354,9)
   put(level8,'desk',-24.182,8.169,H,5.151,1.08,10)
   put(level8,'bar',19.342,-2.871,0,13.29,3.371,8)
   for(let j=0;j<5;j++){
     const x=11.566+4.874*j
     put(level8,'round',x,8.331,j%2?.211:-.172,2.38,1.491,j%2)
     put(level8,'round',x,-8.418,j%2?-.117:.221,2.38,1.491,j%2)
   }
   for(let j=0;j<5;j++)put(level8,'bench',18.721+j*2.169,1.114,PI,1.886,.687,8)
   for(let j=0;j<4;j++)put(level8,'plant',9.447+j*7.732,5.97,0,.932,.932,j)
   for(let d of S)for(let j=0;j<4;j++){
     if(j!==3)put(level8,'round',36.863+4.82*j,archZ+d*8.663,d*.09,2.413,1.368,4)
     if(j!==1)put(level8,'round',[39.49,0,47.917,55.262][j],archZ+d*5.12,-d*.124,2.392,1.363,6)
   }
   for(let j=-3;j<=3;j++){
     const a=H+j*.366
     put(level8,'round',archX+9.328*sin(a),archZ+9.328*cos(a),a,2.323,1.378,5)
   }
   for(let [x,z,a] of [[53.121,-13.902,0],[53.221,-18.248,0],[52.337,-22.493,0],
     [62.913,13.873,0],[63.881,18.546,.09],[65.042,23.516,.12],[60.626,23.556,.194]]){
     put(level8,'round',x,z,a,2.307,1.424,7)
   }
   for(let j=0;j<4;j++)put(level16,'bench',39.16,-10.93+7.317*j,H,2.786,.769,9)
   for(let j=0;j<6;j++)put(level16,'plant',-10.29+8*j,14.861,0,.937,.937,j)
   for(let n=0;n<2;n++){
     const y=levels[4+n],list=s.props[4+n],count=n?16:20,rad=n?15.483:15.519
     for(let j=0;j<count;j++){
       const a=TAU*(j+.5)/count,x=rad*sin(a),z=rad*cos(a)
       if(n===0&&j===5){
         const u=x-.039,v=z-.027,px=u-1.235*sin(a),pz=v-1.235*cos(a)
         put(list,'piano',u,v,a,2.976,2.066)
         put(list,'drape',17.024*sin(a),17.024*cos(a),a,4.102,.561)
         put(list,'stool',px,pz,a,.796,.351)
         s.people[n].push({id:'marquis',model:'pianist',pianist:true,index:199,
           px,pz,face:a,x:0,z:0,y:s.base+y,seat:.49,heading:0,yaw:0})
         continue
       }
       put(list,'round',x,z,a,2.245,1.486,n?48:47)
       if((n+j)%3!==1)put(list,'banquette',16.611*sin(a),16.611*cos(a),a,2.314,.686,n?48:47)
       if(j%2){
         const theta=TAU*j/count
         put(list,'console',15.967*sin(theta),15.967*cos(theta),theta,.512,2.113,n?48:47)
       }
       if((n*2+j)%3===1)continue
       for(let side of S){
         const u=.754*side,v=.073
         s.people[n].push({id:'marquis',model:'marquis',index:n*100+j*2+(side+1)*.5,
           px:x+u*cos(a)+v*sin(a),pz:z-u*sin(a)+v*cos(a),face:a-side*H,
           x:0,z:0,y:s.base+y,seat:.471,heading:0,yaw:0})
       }
     }
     if(n){
       for(let i=-3;i<=3;i++){
         const a=i*.253+H
         put(list,'counter',12.314*sin(a),12.314*cos(a),a,3.16,1.144,i)
       }
     }else for(let i=-5;i<=5;i++){
       const a=i*.357+H
       put(list,'bench',12.366*sin(a),12.366*cos(a),a,2.476,.938,47)
     }
     const board=s.boards[n],mobile=p=>p.type!=='bench'&&p.type!=='counter'
     board.mobile=list.filter(mobile);board.fixed=list.filter(p=>!mobile(p))
   }
 }
 function obstructed(list,x,z){
   for(let i=0;i<list.length;i++){
     const q=list[i],u=x-q.x,v=z-q.z
     if(abs(u*q.c-v*q.s)<q.w*.5+.137&&abs(v*q.c+u*q.s)<q.d*.5+.137)return true
   }
   return false
 }
 const rampX=-17.436,rampWidth=3.486,rampZ=-23.762,rampEnd=-10.337
 const treadSpeed=.621,treadCount=39,treadRun=rampEnd-rampZ,treadLength=treadRun/treadCount
 function driveSteps(k,s){
   if(k.preview||!k.shared||k.shared.marquisSteps)return
   k.shared.marquisSteps=true
   ;(k.escalators||=[]).push(function marquisStairs(x,z,eye,dt,translate){
     const dx=x-X,dz=z-Z,feet=eye-s.base-1.655
     if(dx*dx+dz*dz>1211||feet<ground-.198||feet>mezz+.213)return false
     const u=dx*C-dz*S0-rampX,v=dz*C+dx*S0
     if(abs(u)<.193||abs(u)>rampWidth*.5-.19)return false
     const up=u<0
     if(up?v<rampZ-.11||v>rampEnd+.218:v<rampZ-.161||v>rampEnd+.11)return false
     if(abs(rampH(v)-feet)>.397)return false
     const step=(up?1:-1)*treadSpeed*min(.119,dt)
     translate(step*S0,step*C)
     return true
   })
 }
 function rampH(z){return ground+(mezz-ground)*clamp((z-rampZ)/(rampEnd-rampZ))}
 function onRamp(x,z,y){
   return abs(x-rampX)<rampWidth*.5+.151&&z>rampZ-.157&&z<rampEnd+.206&&y<mezz+2.151
 }
 // The circular lobby has a common west bridge on all public decks. Cut
 // the east opening at the same place as the visitor's clear glass car.
 function bank(x,z){
   if(abs(z)<1.295&&x<0)return true
   if(x>5.838&&abs(z)<1.123){
     if(x<=7.618)return true
     return inside(x-7.925,z,1.493)
   }
   if(!inside(x,z,6.005))return false
   return !(abs(x)<1.072&&abs(abs(z)-2.028)<1.041)
 }
 function streetClear(s,x,z){
   if(x< -62||x>72||z< -30.422||z>31.299)return true
   if(x>31.53&&x<60.274&&z>29.314&&z<31.259)return false
   if(x>31.596&&x<46.259&&z< -28.745&&z> -30.212)return false
   if(x> -43.732&&x< -30.412&&z>29.439&&z<31.069)return false
   if(x>41.026){
     const dx=x-shopX,dz=z-shopZ,u=dx*shopC-dz*shopS,v=dz*shopC+dx*shopS
     if(v> .132)return true
     if(abs(u)<30.136&&v> -8.816){
       for(let [l,r] of stores)if(u>l+.342&&u<r-.342){
         if(v> -1.311)return abs(u-(l+r)*.5)<1.263
         return v> -7.485&&u>l+.833&&u<r-.833&&!obstructed(s.props[0],x,z)
       }
       return false
     }
   }
   if(x> -30.733&&x< -14.136){
     if(z> -29.822&&z<30.801){
       if(x< -30.402||x> -14.601&&abs(z-cz)>1.295&&abs(z-cz)<10.793)return false
       if(abs(x-poleX)<.594&&abs(z-round(z/9.51)*9.51)<.596)return false
       if(abs(x-rampX)<rampWidth*.5+.221&&z>rampZ-.109&&z<rampEnd+.533)return false
       return true
     }
   }
   if(x> -14.263&&x<driveX+.183){
     if(z>30.429||z< -29.591)return true
     if(abs(x-glassX)<.318)return abs(abs(z)-entryZ)<2.059
     if(x>glassX){
       if(x>driveX-.434||abs(x-curbX)<.753&&abs(z-round(z/9.51)*9.51)<.739)return false
       return true
     }
     if(z>29.947)return abs(x-2.643)<1.379
     if(z< -29.112)return abs(x+10.213)<1.379
     if(x<5.94&&abs(z-cz)<10.753)return bank(x-cx,z-cz)
     if(near(x,z,-6.318,26.039,6.062,3.243)||near(x,z,-.91,-25.791,6.052,3.116))return false
     return !obstructed(s.props[6],x,z)
   }
   return !CityGeo.contains(shell,x,z)
 }
 function perch(x,z){
   if(z< -11.481){
     const lip=shopX+.2461*(z-shopZ)+.651
     return z> -27.591&&x>48.623&&x<lip-.551
   }
   if(z>10.763){
     const lip=shopX+.2461*(z-shopZ)+.651
     return z<26.902&&x>(z<15.593?50.634:59.608)&&x<lip-.551
   }
   return false
 }
 // Both dining rooms turn around a stationary service core. The
 // scarlet stair hugs this core, so it stays aligned with the openings
 // after either of the two rings has completed a partial revolution.
 const stairIn=10.747,stairOut=12.692,stairFirst=.254,stairLast=1.108
 const rise=bar-kitchen
 function viewStair(x,z,y){
   const u=x-cx,v=z-cz
   if(u> -3.871||v<2.049||v>12.157)return null
   const r2=u*u+v*v
   if(r2>=spinR*spinR||r2<=10.427*10.427)return null
   const a=atan2(v,-u)
   if(a<stairFirst-.019||a>stairLast+.018)return null
   if(r2<(stairIn+.218)**2||r2>(stairOut-.217)**2)return -1
   const h=kitchen+rise*clamp((a-stairFirst)/(stairLast-stairFirst))
   return abs(y-h-1.655)>.761?-1:h
 }
 function hotelClear(s,x,z,h){
   const u=x-cx,v=z-cz,r=h===mezz?10.371:11.716
   if(h>=kitchen){
     if(!inside(u,v,ring-.73))return false
     if(inside(u,v,10.428))return bank(u,v)
     const b=boardFor(s,h),a=b.angle,c=cos(a),w=sin(a)
     const px=u*c+v*w,pz=v*c-u*w
     // The back bar and inner banquettes are fixed at the core. The
     // west access aisle must remain passable at every point in a turn.
     if(inside(u,v,spinR)){
       const theta=abs(atan2(v,u))
       if(h===bar&&v>0&&theta>1.575)return true
       return h===bar?theta>.958&&(theta<1.146||theta>2.36):theta>1.999
     }
     return !obstructed(b.mobile,px,pz)
   }
   if(abs(u)<r&&abs(v)<r)return bank(u,v)
   if(h===mezz){
     if(!near(x,z,-7.597,.096,22.229,28.738))return false
     if(abs(x-rampX)<rampWidth*.5+.264&&z<rampEnd+.076&&z>rampZ-.228)return false
     return !obstructed(s.props[1],x,z)
   }
   if(h===sky){
     if(!near(x,z,6.388,0,35.49,15.796))return false
     if(x>cx+r-.112&&x<35.464&&abs(v)<r)return false
     return !obstructed(s.props[3],x,z)
   }
   if(h!==lobby||x< -29.181||z< -27.94||z>15.277&&x<58.943)return false
   if(x>34.616){
     if(abs(z-archZ)<11.036){
       if(x>archX&&!inside(x-archX,z-archZ,archR-.467))return false
     }else{
       const door=abs(x-(z<0?50.379:52.312))<1.148
       if(door&&abs(z-archZ)<12.447)return true
       if(abs(z-archZ)<11.963||!perch(x,z))return false
     }
   }
   if(x>16.044&&x<=34.616&&z< -15.62)return false
   if(x<16.044&&z< -26.621)return false
   return !obstructed(s.props[2],x,z)
 }
 function walking(s,x,z,y){
   if(x< -62||x>73||z< -32.12||z>32.391)return null
   if(onRamp(x,z,y))return rampH(z)
   const h=priority(y)
   if(h===ground){
     if(x> -30.768&&x<driveX+.079&&z> -29.612&&z<30.55)return ground
     if(x> -30.36&&x<driveX+.076&&z> -31.081&&z<31.625)
       return ground*clamp(min(z+31.081,31.625-z))
     if(x>41.263&&x<72.583){
       const dx=x-shopX,dz=z-shopZ,u=dx*shopC-dz*shopS,v=dx*shopS+dz*shopC
       if(abs(u)<29.653&&v<2.646&&v> -8.932)return ground-.013*clamp(v*.632)
     }
     return null
   }
   if(h>=kitchen){
     const stair=viewStair(x,z,y)
     return stair>0?stair:inside(x-cx,z-cz,ring+.352)?h:null
   }
   if(h===mezz)return near(x,z,-7.643,0,23.381,30.401)?h:null
   if(h===lobby)return x> -31.4&&x<71.451&&z> -30.431&&z<30.582?h:null
   return near(x,z,6.473,0,36.602,16.662)?h:null
 }
 function barriers(s,x,z,y){
   if(x< -63||x>74||z< -32.122||z>32.392)return false
   if(onRamp(x,z,y)){
     const u=abs(x-rampX)
     return u>rampWidth*.5-.19||u<.189
   }
   const h=priority(y)
   if(h===ground)return !streetClear(s,x,z)
   if(h>=kitchen){
     const stair=viewStair(x,z,y)
     if(stair!==null)return stair<0
   }
   if(walking(s,x,z,y)==null)return !streetClear(s,x,z)
   return !hotelClear(s,x,z,h)
 }
 const categories=['façade','stores','throughway','atrium','eighth floor','sky lobby','dining room',
   'lounge','dining deck','lounge deck','glass elevator']
 const views=new WeakMap()
 function prepareView(group,eye,o){
   const s=o.p.marquis
   if(!s||!group.children.length)return
   let q=views.get(group)
   if(!q){
     const zones=Array.from({length:categories.length},()=>[])
     for(const m of group.children){
       const i=m.material?.userData?.marquis
       if(i>0)zones[i].push(m)
     }
     q={zones,mask:-1,height:-999,rotation:[-1,-1]}
     views.set(group,q)
   }
   const dx=eye.x-X,dz=eye.z-Z,x=dx*C-dz*S0,z=dz*C+dx*S0,y=eye.y-o.Y
   const r2=(x-cx)*(x-cx)+(z-cz)*(z-cz)
   const interior=x> -32&&x<71&&abs(z)<31
   const hub=interior&&(r2<941||x>5&&y>28&&y<155)
   const moving=!!s.ride
   const footprint=moving||interior&&x> -30.93&&x<7.431&&y> -1.21
   const street=y<14.72&&x>31&&x<122&&abs(z)<77
   const arrival=y<19.96&&x<66.14&&x> -74.114&&abs(z)<97
   const hotel=hub||footprint||moving
   const dining=r2<940&&y>154.11&&y<171
   const onStairs=dining&&x<cx-2.497&&z>cz+.714&&r2<258
   const mid=hotel&&y>17.25&&y<156.2
   const east=y>19&&y<46&&x>32&&x<114&&abs(z)<61
   const upper=y>135&&y<177&&r2<2125
   const flag=(street?2:0)|(arrival?4:0)|(hotel?8:0)|(mid&&y<89||east?16:0)|
     (mid&&y>32?32:0)|(upper&&(y<bar+.414||dining)?64:0)|(upper&&(y>bar-.44||onStairs)?128:0)|
     (dining&&(y<bar+.41||onStairs)?256:0)|(dining&&(y>bar-.39||onStairs)?512:0)|(footprint||hub?1024:0)
   if(q.mask!==flag){
     q.mask=flag
     for(let i=1;i<q.zones.length;i++)for(const m of q.zones[i])m.visible=!!(flag&(1<<i))
   }
   if(flag&1024){
     if(!moving)s.y=priority(y)
     // The car doors shut after boarding, slide open at the destination
     // and reset immediately on a skip, directory jump or cancellation.
     const elapsed=(s.k.time?.value??0)-(s.departed??0)
     const depart=max((elapsed-.184)/.317,abs(s.y-s.from)/.137)
     const t=moving?clamp(min(depart,abs(s.y-s.to)/.293)):0
     const door=t*t*(3-2*t)
     const floor=s.y<mezz?1+2*(s.y-ground)/(mezz-ground):s.y<lobby?3+5*(s.y-mezz)/(lobby-mezz):
       s.y<sky?8+8*(s.y-lobby)/(sky-lobby):s.y<kitchen?16+31*(s.y-sky)/(kitchen-sky):
       47+(s.y-kitchen)/(bar-kitchen)
     for(const m of q.zones[10])
       m.material.uniforms.cycle.value.set(door,round(floor),moving?(s.to>s.from?1:-1):0)
     if(s.y!==q.height){
       q.height=s.y
       for(const m of q.zones[10]){m.position.y=s.y;m.updateMatrix()}
     }
   }
   const keys=s.k.shared?.marquisMat8?.uniforms.hammers
   if(keys&&dining&&window.MarquisHammers)window.MarquisHammers(s.k.time.value,keys.value)
   if(dining)for(let i=0;i<2;i++){
     const a=s.boards[i].angle
     if(a===q.rotation[i])continue
     q.rotation[i]=a
     const c=cos(a),v=sin(a)
     for(const m of q.zones[8+i]){
       m.position.set(diningX*(1-c)+diningZ*v,0,diningZ*(1-c)-diningX*v)
       m.rotation.y=-a;m.updateMatrix()
     }
   }
 }
 function init(k,b){
   const s=this.marquis=current=state(k,b)
   // Positions are relative to the hotel shell, on the actual floor of
   // the coffee concession and ticket booth. Keep their queue inside
   // the glass, clear of both street doors and the central crossing.
   this.exteriorVendors=[]
   this.exteriorGuests=[]
   for(let d of S){
      const x=d>0?-6.318:-.91,z=d>0?27.014:-26.831
      const at=(u,v)=>({x:x-d*u-s.ox,z:z-d*v-s.oz,y:ground})
      for(let i of S){
         this.exteriorVendors.push({...at(i*2.211,2.036),yaw:d>0?PI:0,indoor:true,
            clerk:d<0,apron:d>0?'forest':undefined,counter:1.044,reach:.388})
         this.exteriorGuests.push({...at(i*2.211-.139,4.332),yaw:d>0?.029:PI-.038,role:'order'})
      }
      this.exteriorGuests.push({...at(d>0?3.433:-.863,5.583),yaw:d>0?.377:PI-.473,role:'phone'})
   }
   for(let [store,u,v,a] of [[0,-2.737,-2.412,-.177],[1,3.156,-2.112,.223],
      [1,-3.671,-6.581,2.681],[3,-2.531,-2.228,.173],[4,2.857,-2.275,.128]]){
      const [l,r]=stores[store],[x,z]=shopAt((l+r)*.5+u,v)
      this.exteriorGuests.push({x:x-s.ox,z:z-s.oz,y:ground,yaw:shopA+PI+a,role:'shopping'})
   }
   // Conversations by the side post and the two walls leave a straight
   // route to the escalators down the middle of the theatre arcade.
   this.exteriorGroups=[[-27.731,26.274,.328],[-27.587,-25.471,2.194]].map(([x,z,yaw])=>
      ({x:x-s.ox,z:z-s.oz,y:ground,yaw,size:2,formal:true}))
   for(let [x,z,yaw,roller] of [
      [-16.076,25.862,-2.393,-1],[-29.186,-22.743,-1.468,0],
      [20.499,-23.813,-1.231,1],[20.427,24.073,1.931,-1]]){
      this.exteriorGuests.push({x:x-s.ox,z:z-s.oz,y:ground,yaw,role:'view',roller})
   }
   populate(s);driveSteps(k,s)
   this.lifts=stops(s)
   this.walk=(u,v,h=1.655)=>walking(s,u+s.ox,v+s.oz,h)
   this.block=(u,v,h=1.655)=>barriers(s,u+s.ox,v+s.oz,h)
 }
 const iron=0x29292e,jet=0x11141a,steel=0x818991,ink=0x131422,pane=0x31556e
 const brass=0xc1904b,bronze=0x845734,gold=0xe7b96b,ivory=0xe7d7bb,stone=0x908981
 const light=0xffefc8,pearl=0xfffbeb,silver=0xbcbebd,beam=0x363236,walnut=0x693c2a
 const blue=0x224463,teal=0x146161,ruby=0x9e2331,mahogany=0x73352b,copper=0xb46137
 // One shared art sheet for the full block. All artwork is drawn at
 // first approach. The upper campaign is a continuous duplex across the
 // side returns. The five smaller displays use independent retail art.
 const cards={
   campaign:[0,0,1024,222],carDisplay:[0,896,128,64],coffee:[128,896,128,64],
   menu:[0,960,128,64],tile:[128,960,64,64],music:[192,960,64,64],screen:[256,896,256,128],
   city0:[512,896,128,128],city1:[640,896,128,128],speaker:[768,896,256,128],
   reader:[0,1024,768,132],blade:[768,1024,256,192],dots:[768,1216,256,88],
   willCall:[0,1156,282,148],espresso:[282,1156,218,148],direction:[500,1156,268,148],
   bridge:[0,1304,362,232],storm:[362,1304,188,232],
   roast:[550,1304,253,232],denim:[803,1304,221,232]
 }
 for(let j=0;j<5;j++)cards['ad'+j]=[j*204,222,204,162]
 const typefaces=[
   ['mark','MARRIOTT|M A R Q U I S'],['hotel','MARRIOTT  MARQUIS'],
   ['view','The View'],['lounge','BROADWAY|L O U N G E'],['perch','P E R C H'],['rye','REVEL  &  RYE'],
   ['club','M  CLUB'],['sky','SKY  LOBBY'],
   ['store0','swatch'],['store1','Levi’s'],['store2','Anita'],['store3','S E P H O R A'],['store4','T-Mobile'],
   ['marquis','MARQUIS  THEATRE'],['gift','GIFT  SHOP'],['tickets','BOX  OFFICE'],
   ['drive','NEW YORK  MARRIOTT  MARQUIS'],['elevators','E L E V A T O R S'],
   ['entry','WELCOME  TO  NEW  YORK'],['lobby','8    LOBBY  &  RECEPTION'],
   ['register','G U E S T   S E R V I C E S'],['bar','BAR   &   LOUNGE'],['dining','D I N I N G   R O O M'],
   ['north','N O R T H    /    4 6 T H   S T'],['south','S O U T H    /    4 5 T H   S T'],
   ['exit','EXIT  BEHIND  YOU'],['one','1'],['three','3'],['eight','8'],['sixteen','16'],['forty7','47'],['forty8','48']
 ]
 const digits=typefaces.slice(-6).map(a=>a[0])
 for(let i=0;i<typefaces.length;i++)cards[typefaces[i][0]]=[i%4*256,384+(i>>2)*64,256,64]
 function atlas(k,after){
   if(k.shared.marquisArt)return after()
   const rng=k.rng(15351985),ice='#cbe9ff',gold='#ffdb90',white='#fff7ed',black='#0a0a11'
   let c,a
   function card(key,draw){
     const [x,y,w,h]=cards[key]
     c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();draw(w,h);c.restore()
   }
   function ramp(g,cs){cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g}
   function tone(x,y,X,Y,...cs){return ramp(c.createLinearGradient(x,y,X,Y),cs)}
   function pool(x,y,r,...cs){return ramp(c.createRadialGradient(x,y,0,x,y,r),cs)}
   function fill(x,y,w,h,v){c.fillStyle=v;c.fillRect(x,y,w,h)}
   function words(str,x,y,w,h,v,font='Arial',weight=700){
     c.save();c.translate(x,y);c.font=weight+' '+h+'px '+font
     c.textAlign='center';c.textBaseline='middle';c.fillStyle=v
     c.scale(w/max(1,c.measureText(str).width),1);c.fillText(str,0,.038*h);c.restore()
   }
   function oval(x,y,w,h,v,theta=0){
     c.beginPath();c.ellipse(x,y,w,h,theta,0,TAU);c.fillStyle=v;c.fill()
   }
   function arc(x,y,w,h,t,v,start=0,end=TAU,theta=0){
     c.beginPath();c.ellipse(x,y,w,h,theta,start,end);c.lineWidth=t;c.strokeStyle=v;c.stroke()
   }
   function line(x,y,X,Y,t,v){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=t;c.strokeStyle=v;c.stroke()}
   function path(d,w,v,fill=false){
     const p=new Path2D(d)
     if(fill){c.fillStyle=v;c.fill(p)}
     else{c.strokeStyle=v;c.lineWidth=w;c.stroke(p)}
   }
   function campaign(){
     card('campaign',(w,h)=>{
       c.scale(w/1604,1)
       fill(0,0,1604,h,tone(0,0,0,222,'#101749','#304394','#0a1134','#070819'))
       for(let [x,y,r] of [[422,97,427],[1221,146,483]]){
         fill(x-r,0,2*r,h,pool(x,y,r,'#2dc3fb','#4330af92','#04115900'))
         for(let i=0;i<32;i++){
           const radius=123+i*i*.396
           arc(x,y,radius,radius,.34+i%3*.31,'#a3dcff5a')
         }
       }
       for(let i=0;i<176;i++){
         const x=i*9.125,T=sin(i*.131+1)*16+sin(i*.394)*24+55
         line(x,h-T,x,h,.86,'#697ff451')
       }
       words('OVERTONE',801,102,423,91,white,'Arial',900)
       words('M 5      /      S T U D I O   W I R E L E S S',801,162,325,16,ice)
       for(let x of [171,1432]){
         words('M 5',x,89,133,71,white)
         words('O V E R T O N E',x,145,161,17,ice)
       }
     })
   }
   // Aluminium circumaural headphones. Each side of the wrap has an
   // independent three-quarter view so the silhouette survives a corner.
   function phones(s){
     card('campaign',(w,h)=>{
       c.scale(w/1604,1);c.translate(802+s*374,139);c.scale(-s,1);c.rotate(-.338)
       const metal=tone(-112,0,118,16,'#152037','#67788b','#f8faff','#6d859d','#293047','#a8bed4','#eaf7ff','#303b5b')
       const pad=tone(0,-93,0,94,'#344063','#10182a','#151925','#020615','#233340')
       const hoop='M -97 14 C -154 -205, 90 -235, 105 -42 L 108 26'
       path(hoop,31,'#0a0f21');path(hoop,23,metal);path(hoop,15,'#111828')
       path('M -107 -54 C -96 -179, 51 -203, 96 -88',4,'#cadfff')
       for(let [x,y,a,t] of [[-79,-3,.127,.721],[63,2,-.126,1]]){
         c.save();c.translate(x,y);c.rotate(a)
         oval(-13,8,60*t,83,'#0b102883')
         oval(-19,2,57*t,88,pad)
         for(let j=-14;j<1;j+=2)arc(j,0,58*t,86,1,j%4?'#50628188':'#181b24')
         oval(0,0,56*t,85,pad)
         oval(-4,0,49*t,78,metal)
         oval(-2,-1,48*t,71,pad)
         if(t<1){
           oval(-5,0,31,51,'#050615')
           arc(-5,0,32,52,2,'#53647f',.211,3.115)
           c.restore();continue
         }
         for(let j=0;j<151;j++){
           const u=j*TAU/151
           line(cos(u)*53,sin(u)*75,cos(u+.008)*59,sin(u+.008)*83,.42,'#7183a461')
         }
         oval(11,-1,54,77,tone(-22,-56,45,61,'#c6e0f9','#404967','#151831','#112342','#74a1ce'))
         oval(20,0,52,74,metal)
         oval(24,-1,52,73,tone(0,-71,0,73,'#a6cbea','#11172a','#485776','#101425','#223961'))
         oval(23,1,49,69,pool(48,-38,91,'#6187a7','#1a2a43','#0b101f'))
         arc(23,1,49,69,1.42,'#cabffe',4.27,6.238)
         for(let i=-13;i<=13;i++)for(let j=-10;j<=10;j++){
           if(i*i+1.79*j*j>152)continue
           const x=23+j*4.75+(i%2)*2.171,y=1+i*4.881
           oval(x,y,.875,1.258,'#010318')
         }
         arc(23,1,19,26,5.27,'#8da8be',-.714,4.527,.054)
         line(25,-31,22,-5,4.8,'#cbeaff')
         line(-13,-73,-11,-23,11,metal)
         oval(-12,-27,6.832,9.318,metal)
         oval(-12,-27,3.87,5.777,'#192235')
         line(-4,66,4,69,2.04,'#65e4ff')
         c.restore()
       }
     })
   }
   function shopSigns(){
     card('ad0',(w,h)=>{
       const trim='#fffbe7'
       fill(0,0,w,h,tone(0,0,w,h,'#ffc8ae','#fb8067','#ed4859'))
       c.save();c.translate(77,79);c.rotate(.37)
       fill(-32,-155,64,325,'#e31f38')
       for(let j=-10;j<=10;j++)fill(-29,j*13,58,11,'#fa3446')
       oval(0,0,66,66,trim)
       oval(0,0,58,58,'#cf0b31')
       for(let j=0;j<60;j++){
         const a=TAU*j/60,x=cos(a),y=sin(a),r=j%5?53:45
         line(x*r,y*r,x*56,y*56,j%5?1.15:3.3,trim)
       }
       line(0,0,-29,-17,4,white);line(0,0,31,-37,2.9,white)
       oval(0,0,4,4,trim);c.restore()
       words('swatch',150,138,95,28,white)
     })
     card('ad2',(w,h)=>{
       fill(0,0,w,h,tone(0,0,w,h,'#ffd6cf','#eda8ac','#a7d5bf'))
       c.save();c.translate(149,108);c.rotate(.199)
       c.beginPath();c.moveTo(-43,-14);c.lineTo(43,-14);c.lineTo(3,101);c.lineTo(-5,101);c.closePath()
       c.fillStyle=tone(-41,-11,40,0,'#b27043','#fec27e','#ac5521');c.fill()
       c.save();c.clip()
       for(let i=-9;i<13;i++)for(let sign of S)line(i*12,-32,i*12+sign*126,87,1.88,'#ffe2a6ad')
       c.restore()
       const pistachio=['#daf18e','#739349','#3e6237'],rose=['#ffeadd','#e78b9b','#922e69']
       for(let j=0;j<2;j++){
         const tones=j?rose:pistachio
         const x=j?3:-14,y=j?-57:-30
         oval(x,y,42,33,pool(x-22,y-21,74,...tones))
         for(let i=0;i<34;i++){
           const r=rng()*31,a=rng()*TAU,t=3.6+rng()*7
           oval(x+cos(a)*r,y+sin(a)*r*.777,t,t*.442,tones[i%3]+'83',a)
         }
       }
       c.restore()
       oval(54,83,44,58,'#0a533f')
       arc(54,83,41,54,1.33,'#f2c87f')
       words('Anita',54,79,71,34,'#fff1d1','Georgia',700)
       words('G E L A T O',54,105,60,10,'#e8b879')
     })
   }
   function clothing(){
     card('ad1',(w,h)=>{
       fill(0,0,w,h,tone(0,0,w,h,'#111837','#496fa0','#173983','#152444'))
       for(let i=-h;i<w;i+=2)line(i,0,i+h,h,.61,'#d5edff40')
       for(let i=0;i<321;i++)line(rng()*w,rng()*h,rng()*w,rng()*h,.118,'#5787ad33')
       c.save();c.translate(102,74);c.rotate(-.201);c.setLineDash([4,2])
       for(let y of [0,4]){
         c.translate(0,y)
         path('M -93 -72 L -74 54 L 0 84 L 74 54 L 93 -72 M -85 -43 L 85 -43 M -85 -8 Q -24 -15 0 17 Q 28 -15 85 -8',1.8,'#ffd795')
       }
       c.setLineDash([]);fill(77,-31,16,36,'#ce2427')
       for(let s of S)oval(s*82,-46,4,4,'#cc8d50')
       c.restore()
       words('501',101,86,135,73,white,'Georgia')
       words('ORIGINAL FIT',102,129,124,15,'#ffebda')
     })
     card('ad3',(w,h)=>{
       fill(0,0,w,h,'#f5e7d9')
       c.save();c.translate(76,84);c.rotate(-.473)
       for(let j=-5;j<7;j++)fill(j*32,-175,16,350,'#151019')
       c.restore()
       const sheen=tone(-21,0,21,0,'#141019','#41404c','#09070d','#17141c','#6e6670','#15141a')
       c.save();c.translate(105,97);c.rotate(.214)
       fill(-23,-1,46,107,sheen)
       fill(-15,-45,30,47,tone(-15,0,15,0,'#493530','#fff3da','#e0956e','#472d26'))
       path('M -12 -45 L -12 -75 Q -10 -88 11 -62 L 11 -45 Z',0,'#d61239',true)
       line(-5,-74,-5,-46,2.8,'#ff638499');c.restore()
       fill(0,119,w,43,'#100c16');words('S E P H O R A',102,139,161,22,white)
     })
     card('ad4',(w,h)=>{
       fill(0,0,w,h,pool(130,75,151,'#fa96df','#f61595','#a60262'))
       for(let j=0;j<13;j++)arc(145,72,22+j*12,54+j*8,2.111,'#ffdbee52',0,TAU,-.529)
       c.save();c.translate(118,81);c.rotate(.332)
       fill(-35,-71,70,142,'#efc3dc')
       fill(-33,-70,67,140,'#100b17')
       fill(-29,-65,59,129,tone(-31,-58,6,36,'#5f52ff','#ff846b','#d829bd','#321f83'))
       fill(-11,-64,22,5,'#151028');c.restore()
       words('5G',63,88,101,77,white)
       words('T-Mobile',52,142,85,19,white)
     })
   }
   function type(i0){
     for(let i=i0;i<i0+8;i++){
       const [key,str]=typefaces[i],serif=i===2||i===5||i===10||i===13
       card(key,(w,h)=>{
         const bg=i===25?'#bf191f':i===9?'#c8192c':i===12?'#d00070':i===10?'#0f493b':i===8?'#fffcf7':'#13131b'
         const fg=i===8||i===10?'#161318':i===2||i===5||i===22?gold:white
         fill(0,0,w,h,bg)
         if(key==='mark'){
           words('M',44,35,48,57,'#d72442','Georgia',800)
           words('MARRIOTT',152,22,143,24,white)
           words('M A R Q U I S',152,45,141,19,white)
         }else if(key==='store2'){
           words('Anita',72,32,109,50,'#fff3cd','Georgia',700)
           words('LA MAMMA',185,23,86,16,'#ffe3b3','Arial',600)
           words('DEL GELATO',185,43,97,16,'#ffe3b3','Arial',600)
         }else if(key==='lounge'){
           words('BROADWAY',128,22,178,27,fg,'Georgia')
           words('L O U N G E',128,47,148,14,fg)
         }else if(i>=26){
           words(str,128,32,str.length===1?28:57,58,white,'Arial',600)
         }else{
           let font=serif?'Georgia':'Arial'
           words(str,128,32,i===9?173:i===8?189:i===10?188:218,min(str.length<10?52:41,676/str.length),
             fg,font,i===2?400:700)
           if(i===2||i===13)for(let y of [5,57])fill(18,y,219,1.4,'#ca915e')
         }
       })
     }
   }
   function accent(){
     card('carDisplay',(w,h)=>{
       fill(0,0,w,h,'#111520');c.scale(.5,.5)
       words('MARRIOTT',85,19,134,16,white)
       words('SELECT A FLOOR',79,53,126,12,ice)
       words('PLEASE ENTER',70,77,108,11,gold)
       words('A',198,69,54,83,white)
       for(let i=1;i<=6;i++)fill(17+i*18,101,14,8,i===2?'#c9f0ff':'#688496')
     })
     card('coffee',(w,h)=>{
       fill(0,0,w,h,'#143e32')
       words('STARBUCKS',64,28,109,24,white,'Arial',800)
       words('C O F F E E',64,48,78,12,'#bdd5c1')
     })
     card('menu',(w,h)=>{
       fill(0,0,w,h,tone(0,0,w,h,'#171b1a','#69553c','#233630'))
       words('ESPRESSO',32,9,56,10,gold)
       words('BREWED',92,9,47,10,gold)
       for(let j=0;j<5;j++){
         const y=21+j*8
         for(let q of [0,61]){
           fill(4+q,y,29+10*cos(j*2.18+q),1.871,'#f2e8d7')
           fill(49+q,y,7.72,1.871,'#d0b288')
         }
       }
     })
     const mural=(key,day)=>card(key,(w,h)=>{
       fill(0,0,w,h,day?tone(0,0,0,h,'#232746','#c36448','#f7cf8a'):tone(0,0,0,h,'#0f2339','#326a9b','#dd96a9'))
       const c=day?'#e7a962':'#c9e3fc'
       oval(day?91:37,31,13,21,day?'#ffd591':'#eef5ff')
       for(let j=0;j<2;j++)for(let i=0;i<21;i++){
         const x=i*6.39-2,y=(j?68:31)+rng()*48,v=6+rng()*6
         fill(x,y,v,h-y,j?'#181a26':'#39364a')
         if(i%2)fill(x+v*.3,y-rng()*6,v*.4,7,'#312f3f')
         for(let u=1;u<v-1;u+=2.23)for(let t=y+1;t<h;t+=4.34)
           if(rng()>.56)fill(x+u,t,1.287,2.021,rng()>.37?c:'#f8ccb2')
       }
       const x=day?45:89
       for(let j=0;j<6;j++)fill(x-7+j,23-j*1.873,14-2*j,61,'#242435')
       fill(x-.77,4,1.366,22,'#191924')
       for(let u=-5;u<=5;u+=2)fill(x+u,29,1.151,43,c)
       for(let j=0;j<5;j++)fill(x-5+j,19+j*2.25,10-2*j,1.284,'#ffcc7c')
       for(let i=0;i<7;i++)line(0,124-i*1.51,w,110-i*1.451,.73,i%2?'#d3452d':c)
     })
     mural('city0',false);mural('city1',true)
     card('screen',(w,h)=>{
       fill(0,0,w,h,tone(0,0,w,h,'#39100f','#da3520','#3a141e','#0b090c'))
       for(let i=0;i<23;i++){
         const x=rng()*w,y=42+rng()*66
         fill(x,y,7+rng()*19,h-y,'#130c13')
         if(i%2)line(x+4,y-18,x+4,y,1.1,black)
       }
       for(let i=0;i<8;i++)line(115,82,217-i*40,135,2,'#ffbe73')
       words('STRANGER THINGS',126,42,205,31,white,'Georgia')
       words('THE FIRST SHADOW',128,72,177,19,white)
       words('MARQUIS    THEATRE',128,106,143,12,gold)
     })
     card('tile',(w,h)=>{
       fill(0,0,w,h,'#2c343b')
       for(let i=0;i<76;i++){
         const y=rng()*h
         line(0,y,w,y+1,1,['#b99863','#192531','#989c90','#5a7777'][i%4])
       }
       for(let j=0;j<6;j++)arc(j*58,64,31,57,1.8,'#fff0ab73')
     })
     card('music',(w,h)=>{
       fill(0,0,w,h,'#f8ecd8')
       for(let j=0;j<3;j++){
         const top=8+j*17
         for(let i=0;i<5;i++)line(4,top+1.89*i,w-4,top+1.89*i,.57,'#372d2b')
         for(let i=0;i<4;i++)line(4+18.6*i,top,4+18.6*i,top+7.47,.67,'#272222')
         for(let i=0;i<12;i++){
           const x=6+i*4.473,y=top+3.871+3.253*sin(i*2.265+j*3.637)
           oval(x,y,1.434,1.027,'#212127',-.397)
           line(x+1.137,y,x+1.137,y-4.701,.801,'#252222')
         }
       }
     })
     card('speaker',(w,h)=>{
       fill(0,0,w,h,tone(0,0,w,h,'#0d1347','#285999','#0e2759','#0c1544'))
       for(let i=0;i<21;i++)arc(-1,117,78+i*6.97,69+i*5.81,.761,'#8ae2ff73')
       for(let j=0;j<44;j++){
         const x=j*5.9,y=23+18*sin(.37*j)*cos(.174*j)
         line(x,117-y*.5,x,117+y*.5,2.571,'#689be4aa')
       }
       words('STUDIO',145,42,131,31,white,'Arial',800)
       words('W I R E L E S S',144,77,139,22,ice)
     })
   }
   // The play is represented through lightning, a line of utility
   // poles and a sunset. No cast photographs or existing playbills.
   function production(){
      const rand=k.rng(153546)
      const heat='#ffae53',teal='#4de4fc',coal='#0e101d'
      function storm(w,h,x,y){
         fill(0,0,w,h,tone(0,0,w,h,'#09132c','#095677','#311037','#c91c2f','#460b20'))
         fill(0,0,w,h,pool(x,y,max(87,h*.747),'#ffe1a9','#fb5a3f','#ce22278a','#290a2600'))
         for(let i=0;i<98;i++){
            const u=rand()*w,v=rand()*h
            oval(u,v,rand()*35,rand()*4,rand()<.613?'#210e3227':'#f65f3875',-.236)
         }
         for(let i=0;i<185;i++){
            const u=rand()*w,v=rand()*h
            oval(u,v,.453+rand()*1.3,.184+rand()*.581,rand()<.5?heat:'#ffe0aa',-.557)
         }
         for(let j=0;j<5;j++){
            let a=x+(rand()-.5)*w,b=h*(.046+.081*rand())
            for(let i=0;i<11;i++){
               const U=a+rand()*23-11.5,V=b+3.118+rand()*11.017
               line(a,b,U,V,2.687,'#ff74175e');line(a,b,U,V,.866,'#fff2cd')
               if(rand()<.248)line(a,b,a+4+rand()*17,b+12,.817,'#ffdab7')
               a=U;b=V
            }
         }
         for(let i=0;i<w;i+=4){
            const z=3+rand()*rand()*24
            line(i,h,i,h-z,4.366,coal)
            if(rand()<.271)line(i,h,i,h-z-rand()*11,.843,coal)
         }
         for(let s of S){
            let previous
            for(let i=0;i<4;i++){
               const u=x+s*(.181+.211*i)*h,v=y-h*(.277+.108*i)
               line(u,h,u+s*2,v,2.759+i*.676,coal)
               line(u-11,v+4,u+13,v+3,2.911,coal)
               if(previous){
                  const [X,Y]=previous
                  for(let j=0;j<2;j++){
                     const W=X+j*7,E=u+j*7
                     line(W,Y+4,(W+E)*.5,(Y+v)*.5+11,.914,coal)
                     line((W+E)*.5,(Y+v)*.5+11,E,v+5,.914,coal)
                  }
               }
               previous=[u,v]
            }
         }
      }
      function condensed(x,y,w,h,value,ink=white){
         words(value,x+1.4,y+2.125,w,h,'#190d13','Arial',900)
         words(value,x,y,w,h,ink,'Arial',900)
      }
      card('reader',(w,h)=>{
         storm(w,h,626,99)
         fill(0,0,551,h,tone(0,0,551,0,'#071226e3','#0d1031f3','#200d1bef','#14082600'))
         for(let s of S)line(26,62+s*44,462,62+s*44,1,'#f4b452')
         condensed(244,53,415,53,'STRANGER THINGS')
         condensed(241,88,322,19,'T H E   F I R S T   S H A D O W',heat)
         words('A    B R O A D W A Y    P L A Y',244,118,128,9,white)
      })
      card('blade',(w,h)=>{
         storm(w,h,151,124)
         fill(0,0,w,h,tone(0,0,0,h,'#04071b9c','#330b2000','#070a24eb'))
         condensed(128,52,211,48,'STRANGER')
         condensed(128,93,153,45,'THINGS')
         condensed(128,133,218,21,'THE FIRST SHADOW',heat)
         line(43,153,213,153,1.247,heat)
         words('B R O A D W A Y',128,169,133,14,white)
      })
      card('storm',(w,h)=>{
         storm(w,h,86,173)
         fill(0,0,w,143,tone(0,0,0,138,'#100b20e7','#200c2781','#25122e00'))
         condensed(94,55,157,32,'STRANGER')
         condensed(94,86,126,31,'THINGS')
         condensed(94,113,143,15,'THE FIRST SHADOW',heat)
         words('M A R Q U I S   T H E A T R E',94,211,139,10,white)
      })
      card('dots',(w,h)=>{
         fill(0,0,w,h,tone(0,0,0,h,'#b7a891','#fef8df','#cec6ac'))
         for(let j=0;j<10;j++)for(let i=0;i<29;i++){
            const u=(i+(j%2?.671:.171))*w/29,v=(j+.5)*h/10
            oval(u,v,1.113+rand()*2.675,2.296+rand()*1.132,rand()<.72?'#5b574d':'#fffceb',.246)
         }
      })
   }
   function streetArt(){
      const rand=k.rng(153545),amber='#ffbc61'
      card('willCall',(w,h)=>{
         fill(0,0,w,h,tone(0,0,w,h,'#0e163e','#183b70','#071933'))
         words('M A R Q U I S   T H E A T R E',141,21,221,15,white)
         words('BOX OFFICE',141,56,208,38,gold)
         line(22,81,259,81,1.517,'#ebbd739f')
         words('TICKETS     /     WILL CALL',141,103,194,16,white)
         words('W E S T   4 6 T H   S T R E E T',141,124,197,11,ice)
      })
      card('espresso',(w,h)=>{
         fill(0,0,w,h,tone(0,0,w,h,'#124231','#132f2a','#091d19'))
         for(let s of S)line(18,71+49*s,201,71+49*s,1.773,amber)
         words('E S P R E S S O',109,43,149,21,white)
         const drinks=['AMERICANO','FLAT WHITE','CAPPUCCINO','LATTE']
         for(let i=0;i<4;i++){
            words(drinks[i],74,65+i*13,72,11,white)
            words('•     •     •',140,65+i*13,34,8,'#9f9887')
            words('✦',183,65+i*13,7,8,gold)
         }
         words('F R E S H L Y   B R E W E D',109,132,154,10,ice)
      })
      card('direction',(w,h)=>{
         fill(0,0,w,h,tone(0,0,w,h,'#27292c','#0e0e14'))
         words('M',47,41,42,45,'#d84643','Georgia')
         words('MARRIOTT',153,31,123,21,white)
         words('M  A  R  Q  U  I  S',154,55,128,13,white)
         for(let i=0;i<2;i++){
            const y=91+i*31
            line(18,y-16,251,y-16,1,'#e5ce80')
            words(i?'MARQUIS  THEATRE':'LOBBY    /    RECEPTION',102,y,142,13,white)
            words(i?'3':'8',210,y,14,21,gold)
            line(238,y-9,238,y+9,2,white)
            for(let t of S)line(237.71,y-9,238+t*6,y-2,2,white)
         }
      })
      card('bridge',(w,h)=>{
         fill(0,0,w,h,tone(0,0,0,h,'#141834','#37528a','#ea775e','#17203c'))
         oval(251,97,43,43,'#ffd477')
         for(let j=0;j<2;j++)for(let i=0;i<38;i++){
            const x=i*10.213-3,y=63+rand()*81+26*j
            const a=j?'#192139':'#4b3847'
            fill(x,y,11,203-y,a);fill(x+3,y-3,5,3.472,a)
            for(let u=0;u<3;u++)for(let v=y;v<203;v+=5)
               if(rand()<.415)fill(x+1.715+u*3,v+1.577,1.412,2.535,rand()<.7?gold:'#c0d8d5')
         }
         fill(0,201,w,32,'#172448')
         for(let j=0;j<126;j++)line(rand()*w,208+rand()*24,rand()*w,206+rand()*24,.521,'#e5b77752')
         for(let x of [76,234]){
            fill(x-9,48,31,154,'#141424')
            fill(x-1,74,14,69,'#ec946b');fill(x-8,134,30,28,'#231c2c')
            for(let y of [48,59,152,193])fill(x-13,y,40,3.517,'#35283a')
            for(let i=-16;i<=16;i++){
               const u=x+i*5,y=51+87*(1-(abs(i)/16-1)**2)
               line(u,y,u,166,1,'#373141')
               line(u,y,u+3,y+2,1.317,'#ffdf9b')
            }
         }
         line(0,171,362,146,7,'#171425');line(0,165,362,140,1.716,'#f89b55')
         words('N  E  W    Y  O  R  K',196,24,151,15,white,'Georgia')
      })
   }
   function windowArt(){
      const rand=k.rng(153547)
      card('roast',(w,h)=>{
         fill(0,0,w,h,tone(0,0,w,h,'#064135','#009060','#532719'))
         for(let i=0;i<83;i++)oval(rand()*w,rand()*h,rand()*3,rand()*9,'#ffe5c661',-.69)
         fill(0,133,w,99,tone(0,133,0,h,'#cf9e58','#341a12'))
         const mug=(x,y,k)=>{
            c.save();c.translate(x,y);c.scale(k,k)
            path('M -33 4 L 36 4 L 25 92 Q 0 97 -24 92 Z',0,tone(-31,0,35,0,'#ac9b83','#fff9e7','#b8a792'),true)
            path('M -29 24 L 32 24 L 28 66 L -26 66 Z',0,tone(-31,0,35,0,'#132d24','#016441','#143a31'),true)
            fill(-32,-4,66,8,'#1a1616');fill(-36,3,74,7,'#241916')
            words('COFFEE',1,48,42,11,'#e9dbbf')
            c.restore()
         }
         mug(171,68,1.162);mug(91,103,.965)
         words('S T A R B U C K S',127,26,183,22,white)
         words('W E S T     4 5 T H',127,209,114,13,white)
      })
      card('denim',(w,h)=>{
         fill(0,0,w,h,tone(0,0,w,h,'#132639','#4f6980','#172435'))
         for(let i=-231;i<w;i++)if(i%2===0)line(i,0,i+231,h,.831,'#8e9fc449')
         fill(147,0,74,232,'#b42737')
         for(let i=0;i<71;i++)line(151+i,0,151+i,232,.73,'#e9a08941')
         const g='#f9d894'
         for(let j=1;j<25;j++)line(13,j*10,13,j*10+6,1.665,g)
         words('501',85,68,111,58,'#fff5e6','Georgia',900)
         words('ORIGINAL',83,116,117,26,white)
         words('F   I   T',81,146,87,23,white)
         words('1 8 7 3',83,204,76,17,g)
         c.save();c.translate(184,112);c.rotate(-H)
         words('DENIM',0,0,164,36,white)
         c.restore()
      })
   }
   function editorial(){
      // Use one crop of the original campaign contact sheet inside this
      // shop. The sewn-paper poster remains on low-bandwidth loads.
      const q=window.Landmarks.timesPlaza
      q?.onCampaign?.(k,a,()=>{
         const page=q.primeCampaigns(k)
         if(!page?.ready)return
         card('denim',(w,h)=>{
            c.imageSmoothingEnabled=true
            c.drawImage(page.img,1026,2,508,508,-26,0,h,h)
            fill(0,0,39,h,'#b31120')
            for(let i=0;i<2;i++)for(let j=0;j<21;j++)fill(4+31*i,j*11,1.14,5.43,'#fbe5c4')
            c.save();c.translate(20,115);c.rotate(-H)
            words('O R I G I N A L',0,0,176,16,white);c.restore()
            fill(39,149,182,84,tone(0,149,0,226,'#26121a00','#17141aec'))
            words('501',130,196,88,42,white,'Georgia',900)
         })
      })
   }
   function finish(){
     if(k.shared.marquisArt){a.dispose();return}
     editorial()
     a.name='Marquis | retail and hotel';a.anisotropy=4
     a.needsUpdate=true;k.shared.marquisArt=a
   }
   k.phases(function sheet(){a=k.tex(1024,1536,ctx=>{c=ctx})},
     campaign,function phone1(){phones(-1)},function phone2(){phones(1)},shopSigns,clothing,
     function name1(){type(0)},function name2(){type(8)},function name3(){type(16)},function name4(){type(24)},
     accent,production,streetArt,windowArt,finish,after)
 }
 // Materials are batched by room and transparency, not by finish.
 // The camera, pendant falloff, reflections and moving cars use the same
 // metre-based coordinate system as the public walking surfaces.
 function surface(k,zone,glass){
   const key='marquisMat'+zone+(glass?'Glass':'')
   if(k.shared[key])return k.shared[key]
   const T=k.T,frame=k.frame().clone().invert()
   const m=k.shared[key]=new T.ShaderMaterial({
     vertexColors:true,side:T.DoubleSide,transparent:glass,depthWrite:!glass,fog:true,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),art:{value:k.shared.marquisArt},
       site:{value:frame},clock:k.time||{value:0},room:{value:zone},cycle:{value:new T.Vector3()},
       hammers:{value:new T.Vector4(0,0,0,0)}},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       #include <fog_pars_vertex>
       uniform mat4 site;
       uniform float clock;
       uniform vec3 cycle;
       uniform vec4 hammers;
       varying vec3 point,nor,tint,still;
       varying vec2 mark;
       void main(){
         mat4 M=modelMatrix;
         tint=color;
         #ifdef USE_INSTANCING
           M=M*instanceMatrix;
           #ifdef USE_INSTANCING_COLOR
             tint*=instanceColor;
           #endif
         #endif
         vec4 w=M*vec4(position,1.);
         still=(site*vec4(position,1.)).xyz;
         mark=uv;
         if(mark.x>=22.&&mark.x<26.){
           // Identical cleats repeat every tread pitch. Shift less than
           // half a pitch either way so the combs hide the return path.
           float d=${treadLength},a=(fract(clock*${treadSpeed}/d)-.5)*d;
           if(mod(floor(mark.x),2.)>.5)a=-a;
           vec3 delta=vec3(0.,a*${(mezz-ground)/treadRun},a);
           w.xyz+=delta*mat3(site);
           mark.x=mark.x<24.?17.12:1.12;
         }
         if(mark.x>=26.&&mark.x<28.){
           float shift=(mark.x<27.?1.:-1.)*1.259*(1.-cycle.x);
           w.xyz+=vec3(0.,0.,shift)*mat3(site);
         }
         if(mark.x>191.){
           // Full 88-note keyboard. Its frame turns with the dining room.
           float id=floor(mark.x)-192.;
           bool dark=id>=128.;
           id-=dark?128.:0.;
           vec4 gate=1.-step(vec4(.1),abs(floor(hammers)-vec4(id)));
           w.y-=dot(gate,fract(hammers))*(dark?.0109:.0121);
           mark.x=dark?29.293:7.293;
         }
         if(mark.x>32.){
           float car=floor((mark.x-32.)/8.);
           mark.x-=32.+8.*car;
           // Cars wait at a landing, accelerate, brake, and dwell again.
           // Different trip bands avoid synchronised waves up the shaft.
           float end=car<3.?157.81:(car<7.?113.274:62.901);
           float phase=fract(clock/(62.+car*5.678)+car*.381966);
           float t=smoothstep(.094,.917,1.-abs(phase*2.-1.));
           w.y+=mix(car<6.?.046:32.154,end,t);
         }
         nor=normalize(mat3(site)*mat3(M)*normal);point=(site*w).xyz;
         vec4 mvPosition=viewMatrix*w;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       #include <fog_pars_fragment>
       uniform float clock,room;
       uniform vec3 cycle;
       uniform mat4 site;
       uniform sampler2D art;
       varying vec3 point,nor,tint,still;
       varying vec2 mark;
       float speck(vec2 x){
         vec3 v=fract(x.xyx*vec3(.1031,.1037,.0973));
         v+=dot(v,v.yzx+31.317);
         return fract((v.x+v.y)*v.z);
       }
       float grain(vec2 p){
         vec2 t=floor(p),u=fract(p);u*=u*(3.-2.*u);
         return mix(mix(speck(t),speck(t+vec2(1.,0.)),u.x),
           mix(speck(t+vec2(0.,1.)),speck(t+1.),u.x),u.y);
       }
       float lamp(float a){return 1./(1.+a*a);}
       float sparkle(vec3 d,vec3 r,float power){
         return pow(max(0.,dot(normalize(d),r)),power);
       }
       float pane(vec2 uv){
         vec2 t=abs(fract(uv)-.5);
         return (1.-smoothstep(.212,.381,t.x))*(1.-smoothstep(.237,.326,t.y));
       }
       float amber(float v){return .5+.5*cos(v);}
       float seatShade(vec2 panel,vec2 size){
         return exp(-length(max(abs(panel)-size,vec2(0.)))*3.1);
       }
       float diode(vec2 uv,vec2 center,vec2 size){
         vec2 d=max(vec2(0.),abs(uv-center)-size);
         return 1.-smoothstep(.004,.054,length(d));
       }
       float digit(vec2 uv,float n){
         if(n<0.)return 0.;
         float bits=n<.5?63.:n<1.5?6.:n<2.5?91.:n<3.5?79.:n<4.5?102.:
           n<5.5?109.:n<6.5?125.:n<7.5?7.:n<8.5?127.:111.;
         float value=0.;
         vec2 h=vec2(.171,.024),v=h.yx;
         value+=mod(bits,2.)*diode(uv,vec2(0.,.4),h);
         value+=mod(floor(.5*bits),2.)*diode(uv,vec2(.199,.2),v);
         value+=mod(floor(.25*bits),2.)*diode(uv,vec2(.199,-.2),v);
         value+=mod(floor(.125*bits),2.)*diode(uv,vec2(0.,-.4),h);
         value+=mod(floor(.0625*bits),2.)*diode(uv,vec2(-.199,-.2),v);
         value+=mod(floor(.03125*bits),2.)*diode(uv,vec2(-.199,.2),v);
         value+=mod(floor(.015625*bits),2.)*diode(uv,vec2(0.),h);
         return value;
       }
       vec3 skyline(vec3 p,vec3 r){
         vec3 hit=p+41.*r;
         float a=(hit.x+.76*hit.z)*.069;
         float h=5.+speck(vec2(floor(a),171.))*175.;
         float wi=step(.13,fract(10.*a))*step(.198,fract(hit.y*.278));
         float c=speck(floor(vec2(10.*a,hit.y*.278)));
         vec3 sky=mix(vec3(.51,.628,.804),vec3(.228,.43,.74),max(.0,r.y));
         vec3 city=vec3(.057,.081,.123)*(.734+.583*c+.118*wi)+wi*step(.968,c)*vec3(.441,.34,.163);
         city+=vec3(.218,.065,.071)*step(hit.y,32.)*smoothstep(.1,.721,fract(a*1.32));
         return mix(city,sky,smoothstep(h-.219,h+.378,hit.y));
       }
       void main(){
         #include <logdepthbuf_fragment>
         vec3 p=point,N=normalize(nor)*(gl_FrontFacing?1.:-1.);
         vec3 eye=(site*vec4(cameraPosition,1.)).xyz;
         vec3 V=normalize(eye-p),R=reflect(-V,N);
         vec3 warm=vec3(1.,.647,.346),blue=vec3(.279,.492,.909);
         vec3 tinting=tint,lit,glint,col;
         float dist=length(eye-p),alpha=1.,ao=1.;
         float nv=min(abs(dot(V,N)),1.),fres=pow(1.-nv,3.);
         vec2 rel=p.xz+vec2(5.219,.197);
         float r=length(rel);
         float kind=floor(mark.x);
         vec2 st=vec2(fract(mark.x),mark.y);
         vec2 plane=abs(N.y)>.58?still.xz:vec2(abs(N.x)>.74?still.z:still.x,still.y);
         if(kind>=10.&&kind<=13.)tinting*=texture2D(art,st).rgb;
         float floorY=0.;
         if(room<.5){
           lit=vec3(.711,.707,.701)+.34*max(0.,dot(N,normalize(vec3(-.48,.57,.36))));
           glint=skyline(p,R);
         }else if(room<1.5){
           // Shopfronts facing the long sign. Back-lit fixtures, a
           // daylight edge and a lightly coloured wash from the lower LEDs.
           float front=abs(.971*(p.x-61.701)-.239*(p.z+.462));
           float wet=exp(-front*.536);
           vec2 tileCoord=mod(p.xz+1.24,2.48)-1.24;
           vec3 lampDir=vec3(-tileCoord.x,6.746-p.y,-tileCoord.y);
           float pool=lamp(length(tileCoord)*.773);
           lit=vec3(.286,.255,.232)+vec3(.77,.76,.73)*pool*lamp((p.y-5.)*.21);
           lit+=vec3(.526,.578,.764)*wet+warm*.295*lamp((front-7.481)*1.3);
           glint=vec3(.537,.776,1.)*wet*.51+warm*(.111+2.37*sparkle(lampDir,R,30.));
           floorY=.046;
         }else if(room<2.5){
           floorY=p.y>6.93?6.982:.046;
           vec2 d=mod(p.xz+1.731,3.462)-1.731;
           float outside=smoothstep(17.82,31.,abs(p.z));
           float side=lamp((p.x+14.341)*.852);
           float light=lamp(length(d)*.84)*lamp((p.y-floorY-3.9)*.361);
           vec3 lampDir=vec3(-d.x,floorY+5.9-p.y,-d.y);
           lit=vec3(.134,.121,.116)+warm*(.79*light+.38*side)+vec3(.711,.752,.817)*outside;
           glint=warm*(.174+1.52*sparkle(lampDir,R,19.))+skyline(p,R)*outside*.69;
           if(p.y<6.5){
             // Reflected daylight falls off beneath the deep canopies.
             // Keep the pale, close ceiling from washing out the aisle.
             float arch=1.-smoothstep(4.81,8.82,abs(p.x+22.407));
             lit*=1.-arch*(.176+.226*outside);
             if(p.y<.631){
               float edge=min(abs(p.x+30.366),abs(p.x-31.435));
               float nearest=min(abs(p.x+24.819),abs(p.x-22.317));
               float post=length(vec2(nearest,mod(p.z+4.755,9.51)-4.755));
               ao*=.458+.542*smoothstep(.414,1.563,post);
               ao*=.671+.329*smoothstep(.022,.814,edge);
               float wet=exp(-abs(abs(p.z)-28.5)*.763);
               glint+=wet*mix(warm,vec3(.372,.542,.822),step(p.z,.0))*.37;
             }
           }
         }else if(room>5.5&&room<9.5){
           floorY=room==6.||room==8.?157.81:163.272;
           float h=p.y-floorY;
           vec2 dir=normalize(rel+vec2(.0001));
           vec3 outward=vec3(dir.x,.163,dir.y);
           float rim=smoothstep(10.,17.88,r);
           float cove=lamp((h-4.22)*2.369);
           float table=lamp((r-15.51)*1.496)*lamp((h-1.126)*1.4);
           float rings=lamp((r-12.91)*2.61)+lamp((r-16.173)*2.94);
           float sun=pow(max(.0,-dot(N,outward)),2.);
           float glazing=smoothstep(.0,.516,abs(sin(32.*atan(dir.x,dir.y)+h*.271)));
           lit=vec3(.161,.124,.117)+vec3(.518,.599,.71)*rim*(.451+.571*sun);
           lit*=.742+.258*glazing;
           lit+=warm*(.527*table+.405*cove+rings*(.461+.369*cove));
           glint=.278*skyline(p,R)*rim+warm*(.096+.524*rings+1.512*sparkle(vec3(-dir.x,1.,-dir.y),R,18.));
           ao=1.-.403*exp(-abs(17.77-r)*2.863);
           if(h<.17){
             vec2 q=still.xz+vec2(5.219,.197);
             float n=room==8.?20.:16.;
             float phase=(atan(q.x,q.y)/6.2831853)*n;
             float u=(fract(phase)-.5)*6.2831853*r/n;
             ao*=1.-.798*seatShade(vec2(u,r-15.501),vec2(.758,.349));
             ao*=1.-.427*lamp((r-12.297)*2.671);
             ao*=1.-.337*seatShade(vec2(u,r-16.581),vec2(.789,.279));
             float sunlit=sin(32.*atan(rel.x+.412*(17.81-r),rel.y+.73*(17.81-r)));
             ao*=.699+.274*smoothstep(.047,.483,abs(sunlit));
           }
         }else{
           // Daylight falls through the tall well and from the east
           // glazing. A cool skylight mixes with each warm gallery slot.
           floorY=room==5.?57.13:room==4.?32.154:max(.046,p.y-mod(p.y-.046,3.117));
           float gallery=abs(mod(p.y-32.154,3.117)-.737);
           float top=smoothstep(30.,154.,p.y);
           float sky=lamp((p.x-41.)*.062)*lamp((p.y-53.)*.059);
           float windowLight=smoothstep(25.,61.,p.x);
           float panel=lamp((r-8.741)*.774);
           float brass=lamp((abs(rel.y)-13.721)*1.148);
           float slots=brass*lamp(gallery*2.168);
           float end=step(27.,p.y)*(1.-smoothstep(145.,155.,p.y));
           float hall=lamp((p.y-33.833)*.332);
           float reception=lamp((p.z+24.211)*.552)*hall;
           float barLight=lamp((p.x-19.368)*.221)*lamp((p.z+2.836)*.361)*hall;
           lit=vec3(.159,.141,.124)+vec3(.369,.419,.483)*end*(.417+.871*top+.391*sky);
           lit+=warm*(.238*.872+panel*.257+slots*.752+reception*.663+barLight*.931);
           lit+=vec3(.415,.516,.679)*windowLight*(.53+.42*max(0.,-N.x));
           glint=warm*(.096+.65*slots+panel*.27+barLight*.482);
           glint+=skyline(p,R)*(.111+.51*windowLight+.201*top);
           if(room==4.&&p.y<32.251){
             ao*=1.-.731*seatShade(p.xz-vec2(19.34,-2.87),vec2(6.737,1.743));
             ao*=1.-.738*seatShade(p.xz-vec2(-10.63,-24.346),vec2(9.711,.961));
           }
         }
         float y=p.y-floorY;
         if(abs(N.y)<.634&&room>0.)ao*=1.-.373*exp(-abs(y)*5.6);
         if(kind==3.){
           float weave=grain(plane*vec2(33.,3.13));
           float stroke=grain(plane*1.116+weave*.34);
           tinting*=.671+.493*weave+.197*stroke;
           tinting=mix(tinting,vec3(.41,.269,.137),smoothstep(.691,.91,stroke)*.441);
         }else if(kind==4.){
           vec2 t=plane*.82;
           float vein=grain(t)+grain(t*3.)*.511+grain(t*8.)*.177;
           vec2 f=abs(fract(plane*vec2(.8333,1.25)+.5)-.5);
           float joint=(1.-smoothstep(.002,.011,min(f.x,f.y)))*(1.-smoothstep(3.,13.,dist));
           tinting*=.812+.189*vein-.191*exp(-abs(vein-.8)*19.)-.3*joint;
         }else if(kind==5.){
           tinting*=.844+.19*grain(plane*vec2(8.,1.))+.127*grain(plane*vec2(51.,2.3));
         }else if(kind==6.){
           tinting*=.831+.337*max(.0,N.y)+.493*fres;
         }else if(kind==15.){
           float d=(1.-smoothstep(34.,109.,dist));
           vec2 u=vec2(plane.x/2.607,(p.y-32.154)/3.117);
           vec2 cell=abs(fract(u+.5)-.5);
           float seam=exp(-min(cell.x,cell.y)*97.);
           float rib=cos(plane.x*114.)*d;
           tinting*=.886+.076*rib+.089*grain(plane*vec2(8.,1.7))+.064*speck(floor(u));
           tinting*=1.-.378*seam*(1.-smoothstep(69.,222.,dist));
         }else if(kind==16.){
           vec2 panel=vec2(plane.x/3.306,(p.y-32.154)/3.117);
           vec2 uv=fract(panel);
           float door=1.-step(.152,abs(uv.x-.5));
           float frame=1.-step(.171,abs(uv.x-.5));
           float wall=smoothstep(.057,.618,uv.y)*(1.-smoothstep(.728,1.,uv.y));
           float lampLine=exp(-abs(uv.x-.179)*41.)*exp(-abs(uv.y-.47)*6.);
           tinting*=.394+.287*wall+.128*speck(floor(panel));
           tinting=mix(tinting,vec3(.097,.058,.037),frame*step(uv.y,.796));
           tinting=mix(tinting,vec3(.227,.129,.076),door*step(uv.y,.766));
           float latch=exp(-abs(uv.y-.367)*114.)*step(.558,uv.x)*step(uv.x,.629);
           float trim=step(uv.y,.045);
           tinting*=1.-.719*trim;
           tinting+=warm*(lampLine*1.831+.413*latch);
           tinting*=1.-.231*step(.766,uv.y);
         }else if(kind==17.){
           float m=1.-smoothstep(27.,114.,dist);
           tinting*=.865+.294*amber(plane.x*62.21)*m;
         }else if(kind==18.){
           float a=atan(rel.x,rel.y),b=mod(a+3.14159265+1.57,3.14159265)-1.57;
           float u=6.24*tan(b-.469*floor(b/.469+.5));
           float seam=exp(-abs(u)*124.);
           tinting*=.684+.294*amber(17.17*u+V.x*1.19)+.114*grain(vec2(u*172.,p.y*1.58));
           tinting*=1.-.891*seam;
         }
         col=tinting*lit*ao;
         if(kind==1.||kind==18.)col+=tinting*(1.844*glint+.327*fres)+glint*.121;
         else if(kind==2.||kind==11.)col=tinting*(kind==2.?1.721:1.232);
         else if(kind==4.||kind==7.||kind==5.){
           col+=min(glint,vec3(kind==7.?.91:.327))*((kind==7.?.247:.058)+fres*(kind==5.?.089:.253));
           if(room==2.&&kind==4.&&N.y>.8){
             float d=abs(mod(p.x+1.731,3.462)-1.731);
             col+=warm*(.083+.28*fres)*exp(-d*5.41);
           }
         }else if(kind==26.||kind==27.){
           if(abs(rel.y)>1.182||cycle.x<.002)discard;
           float seam=smoothstep(.002,.017,abs(still.z+.197));
           float brush=grain(vec2(still.y*137.,still.z*3.66));
           col=(.832+.149*brush)*tinting*(lit*.791+glint*.341+vec3(.137));
           col*=.134+.866*seam;
         }else if(kind==28.){
           vec2 u=vec2((st.x-.5)*2.53,st.y-.5);
           float N=cycle.y;
           float x=u.x-(N<10.?.337:.607);
           float d=digit(vec2(x,u.y),mod(N,10.))+digit(vec2(x+.562,u.y),N<10.?-1.:floor(N*.1));
           float a=abs(u.x+.62);
           float arrow=diode(vec2(a,u.y*cycle.z+a),vec2(0.,.209),vec2(.246,.036));
           arrow+=diode(vec2(a,u.y*cycle.z),vec2(0.,-.026),vec2(.034,.252));
           col=vec3(.003,.005,.011)+warm*2.316*d;
           if(cycle.z!=0.)col+=vec3(.339,1.661,.867)*arrow;
         }else if(kind==29.){
           // Lacquer catches narrow room reflections in the black piano.
           // A faint reflection of each pale clerestory moves on its lid.
           float angle=atan(R.x,R.z);
           float mullion=1.-smoothstep(.031,.092,abs(sin(32.*angle)));
           float window=1.-smoothstep(.211,.433,abs(R.y-.053));
           vec3 reflected=skyline(p,R)*(.3+.66*window);
           reflected*=1.-.776*mullion;
           float strip=exp(-abs(abs(R.y)-.384)*104.);
           float arc=exp(-abs(length(R.xz+.032*N.xz)-.597)*229.);
           vec3 polish=warm*(.469*arc+.211*strip);
           col=tinting*(.256+.272*lit)+polish+reflected*(.042+.346*fres);
         }else if(kind==30.){
           float rib=.856+.144*amber(dot(p.xz,vec2(145.,211.)));
           float halo=.64+.31*max(.0,N.y)+.375*fres;
           col=tinting*(rib*halo*2.016)+vec3(.277,.128,.054);
         }else if(kind==31.){
           float sheen=pow(amber(dot(N.xz,vec2(11.,7.))+R.x*2.922),17.);
           float sparkle=smoothstep(.488,.875,abs(N.y));
           col=skyline(p,R)*.733+warm*(.39+sheen*1.661+sparkle*.792);
           alpha=clamp(.182+.571*fres+sheen*.311+sparkle*.171,.09,.973);
         }else if(kind==20.){
           vec2 q=vec2(.971*p.x-.239*p.z,.239*p.x+.971*p.z);
           vec2 joints=abs(fract(q*vec2(1.53846,.90909)+.5)-.5);
           float joint=1.-smoothstep(.003,.013,min(joints.x,joints.y));
           float occl=smoothstep(.09,1.4,abs(p.x-61.99-.2461*(p.z+.462)));
           col*=.664+.17*grain(q*31.)+.148*grain(q*1.67)+.146*occl-.353*joint;
           col+=vec3(.036,.047,.066)*fres;
         }else if(kind==21.){
           vec2 q=still.xz;
           float fabric=grain(q*33.)*.27+grain(q*5.)*.16;
           float a=atan(q.y+.197,q.x+5.219);
           float edge=exp(-abs(length(q+vec2(5.219,.197))-13.776)*37.);
           float seam=exp(-abs(sin(24.*a))*61.);
           col*=.633+fabric+.161*edge-.063*seam;
           col+=warm*(.003+.048*edge);
         }else if(kind==6.)col+=glint*fres*.188;
         else if(kind==8.){
           float flash=pow(amber(dot(N.xz,vec2(57.,41.))+R.x*18.+R.y*11.),9.);
           col=tinting*(.847+flash*2.84)+warm*glint*.491;
         }else if(kind==9.){
           float facing=abs(dot(N,normalize(vec3(1.,0.,.47))));
           vec3 reflection=skyline(p,R);
           float clear=float(eye.y>156.&&length(eye.xz+vec2(5.219,.197))<18.1);
           if(room==4.&&eye.x<67.&&eye.y>31.)clear=1.;
           if(room==10.)clear=.931;
           col=reflection*.495+glint*.277+tinting*.477;
           float base=room==3.?.133:room==1.?.187:.229;
           alpha=(.36+.64*(1.-clear))*(base+.381*fres+.044*facing);
         }else if(kind==10.)col+=tinting*glint*.162;
         else if(kind==12.||kind==13.){
           vec3 artColor=tinting;
           if(kind==12.){
             // The front and both returns share a single offset. A narrow
             // glint crosses the aluminium and a deep-blue wash travels
             // through the backplate without washing out the typography.
             float u=st.x+.047*(st.y-.85);
             float f=mod(clock*.079,2.11)-.32;
             float pulse=.5-.5*cos(6.2831853*fract(clock/33.));
             float line=exp(-abs(u-f)*89.);
             float radiance=.64+.36*amber(st.x*38.-clock*2.35);
             float bg=(1.-smoothstep(.113,.546,artColor.r))*smoothstep(.05,.32,artColor.b);
             vec3 alt=vec3(.437*artColor.b,.191*artColor.b,1.18*artColor.g);
             artColor=mix(artColor,alt,.868*bg*pulse);
             artColor+=vec3(.018,.104,.227)*bg*radiance+line*vec3(.357,.552,.74);
             artColor*=1.537;
           }else{
             float blink=amber(clock*.767+st.x*29.);
             artColor*=1.364+.136*blink;
           }
           float gate=1.-smoothstep(7.3,17.9,dist);
           float led=.903+.097*amber(p.y*331.);
           vec2 cell=abs(fract(plane/1.721+.5)-.5);
           float seam=.021*exp(-min(cell.x,cell.y)*72.);
           col=artColor*(mix(1.,led,gate)-seam)+vec3(.004,.006,.009);
         }
         gl_FragColor=vec4(clamp(col,vec3(.0),vec3(7.)),alpha);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   m.name='Marquis | '+categories[zone]+(glass?' glass':'')
   m.userData.marquis=zone
   m.userData.noShadow=true
   return m
 }
 // One shared trace across the two elevations. The surrounding hotel
 // curtains, the office blinds and both bay grids stay independent.
 function windows(k,east=false){
   const key=east?'broadwayCurtain':'marquisWindows'
   if(k.shared[key])return k.shared[key]
   const T=k.T,m=k.shared[key]=new T.ShaderMaterial({
     fog:true,vertexColors:true,side:T.DoubleSide,
     uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),eastTower:{value:east}},
     vertexShader:`
       #include <common>
       #include <fog_pars_vertex>
       #include <logdepthbuf_pars_vertex>
       varying vec2 panel;
       varying vec3 p,n,paint;
       void main(){
         panel=uv;paint=color;
         vec4 world=modelMatrix*vec4(position,1.);
         p=world.xyz;n=normalize(mat3(modelMatrix)*normal);
         vec4 mvPosition=viewMatrix*world;
         gl_Position=projectionMatrix*mvPosition;
         #include <logdepthbuf_vertex>
         #include <fog_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <fog_pars_fragment>
       #include <logdepthbuf_pars_fragment>
       varying vec2 panel;
       varying vec3 p,n,paint;
       uniform bool eastTower;
       float marquisRand(vec2 x){
         vec3 v=fract(x.xyx*vec3(.1031,.1037,.0973));
         v+=dot(v,v.yzx+31.317);
         return fract((v.x+v.y)*v.z);
       }
       float panelHash(vec2 a){
         vec3 v=fract(a.xyx*vec3(.1124,.1037,.1073));
         v+=dot(v,v.yzx+27.139);
         return fract((v.x+v.y)*v.z);
       }
       float pointLine(float x,float w,float aa){return 1.-smoothstep(w-.5*aa,w+.5*aa,x);}
       void main(){
         #include <logdepthbuf_fragment>
         vec3 V=normalize(cameraPosition-p),N=normalize(n)*(gl_FrontFacing?1.:-1.);
         vec3 dir=reflect(-V,N);
         float t=abs(dot(N,V)),d=distance(cameraPosition,p);
         vec2 view=vec2(dot(dir,vec3(N.z,0.,-N.x)),dir.y)/max(eastTower?.152:.173,t);
         vec2 u=fract(panel),span=min(u,1.-u),tile=floor(panel);
         vec2 aa=clamp(fwidth(panel),vec2(eastTower?.0007:.001),vec2(eastTower?.277:.222));
         float seed=eastTower?panelHash(tile):marquisRand(tile);
         vec3 sky,vista;
         if(eastTower){
           sky=mix(vec3(.782,.832,.942),vec3(.158,.334,.561),sqrt(max(0.,dir.y)));
           float worldFloor=p.y+94.*dir.y;
           vista=mix(vec3(.059,.074,.091),sky,smoothstep(-5.,92.,worldFloor));
         }else{
           sky=mix(vec3(.731,.852,.982),vec3(.203,.437,.678),sqrt(max(0.,dir.y)));
           vista=mix(vec3(.045,.053,.063),sky,smoothstep(.018,.267,dir.y+p.y*.0018));
         }
         #ifdef CITY_LOCAL_GLASS
           float amount=eastTower?1.-smoothstep(145.,277.,d):1.-smoothstep(126.,221.,d);
           if(amount>(eastTower?.001:.01)&&t>(eastTower?.021:.02)&&abs(N.y)<(eastTower?.15:.151)){
             vec2 q=u-.5;
             vec2 lean=view+(eastTower?.012:.016)*q*(1.-4.*q.yx*q.yx);
             if(eastTower)lean+=(seed-.5)*.009;
             vista=mix(vista,mirrorVista(p,N,lean,vista,sky,eastTower?.93:.874),amount);
           }
         #endif
         vec3 col;
         if(eastTower){
           float green=step(paint.b,paint.g);
           float block=panelHash(floor(panel/vec2(5.,1.)));
           vec2 q=u;
           float colLine=pointLine(span.x,.014,aa.x),rowLine=pointLine(span.y,.009,aa.y);
           vec2 r=q+view*vec2(.241,.115);
           vec3 office=vec3(.017,.021,.024);
           float blinds=step(1.146-.62*block,q.y);
           office=mix(office,vec3(.218,.193,.151)*(.918+.082*cos(q.y*174.)),blinds*.676);
           if(block>.733){
             vec2 dist=abs(fract(r)-vec2(.492,.737));
             float light=(1.-smoothstep(.121,.142,dist.x))*(1.-smoothstep(.017,.031,dist.y));
             office+=vec3(.852,.69,.465)*(light+.079*block);
           }
           vec3 tint=mix(vec3(.293,.409,.552),vec3(.275,.544,.541),green);
           tint*=.81+.249*seed;
           col=mix(vista*tint,office,.032+.367*t);
           float belt=pointLine(span.y,mix(.119,.163,green),aa.y);
           float lip=pointLine(abs(span.y-mix(.121,.164,green)),.008,aa.y);
           col=mix(col,mix(paint*(.706+seed*.164),vista*tint,.381),belt);
           col+=lip*mix(.018,.12,green);
           vec3 metal=mix(vec3(.019,.024,.033),vec3(.246,.256,.255),green);
           col=mix(col,metal,max(colLine,rowLine));
         }else{
           float bay=seed;
           float drape=marquisRand(tile+19.);
           vec2 back=u+.291*view;
           float curtain=smoothstep(.214,1.119,drape);
           float fabric=step(.441-.389*curtain,abs(u.x-.482+.036*view.x));
           float yarn=.849+.152*cos(u.x*166.)*(1.-smoothstep(46.,141.,d));
           vec3 interior=mix(vec3(.013,.012,.017),vec3(.329,.269,.22)*yarn,fabric*(.267+.733*drape));
           if(bay>.792){
             vec2 fixture=abs(back-vec2(.741,.411));
             float shade=step(fixture.y,.065)*step(fixture.x,.079);
             interior+=vec3(.877,.492,.217)*(shade+.371*exp(-length(fixture)*4.39));
           }
           float metal=1.-smoothstep(.009-aa.x*.43,.009+aa.x*.43,min(span.x,abs(u.x-.5)));
           float bar=1.-smoothstep(.019-aa.y*.423,.019+aa.y*.423,span.y);
           float pier=1.-smoothstep(.112-aa.y*.44,.112+aa.y*.44,span.y);
           float lintel=1.-smoothstep(.004,.039,abs(span.y-.099));
           col=mix(vista*vec3(.617,.751,.91),interior,.526*t+.077);
           col*=.641+.236*bay+.119*(1.-t);
           col=mix(col,vec3(.047,.051,.056),metal*.848);
           col=mix(col,paint*(.517+.238*lintel+.268*bay),pier);
           col=mix(col,paint*.284,bar*.734);
         }
         gl_FragColor=vec4(col,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
         #include <fog_fragment>
       }`
   })
   m.name=east?'1540 Broadway | curtain wall':'Marquis | guest rooms'
   m.userData.noShadow=true
   window.CityLocalGlass?.(k,m,true)
   return m
 }
 // East Broadway uses the same batched shape vocabulary. Its atlas and
 // materials are independent, while the cabin’s UV convention stays local.
 function toolkit(k,lod,config=null){
   const tiles=config?.cards||cards,sx=config?.width||1024,sy=config?.height||(config?1024:1536)
   const T=k.T,G=k.group,near=lod===0,bank=new Map(),labels=new Map(),table=[]
   const p=new T.Vector3(),scale=new T.Vector3(),axis=new T.Vector3(0,1,0),q=new T.Quaternion()
   const M=new T.Matrix4(),e=new T.Euler(),color=new T.Color()
   const origin=k.frame().clone(),win=config?.windows?config.windows(k):windows(k)
   function tr(x,y,z,w,h,d,a=0,t=0,j=0){
     return M.compose(p.set(x,y,z),q.setFromEuler(e.set(t,a,j,'YXZ')),scale.set(w,h,d))
   }
   function detail(g,c,f,key){
     const a=g.attributes.position.count,U=[],C=[],A=g.attributes.uv
     color.set(c)
     for(let i=0;i<a;i++){
       C.push(color.r,color.g,color.b)
       if(key){
         const [x,y,w,h]=tiles[key]
         U.push(f+(x+2.071+A.getX(i)*(w-4.142))/sx,1-(y+2.071+(1-A.getY(i))*(h-4.142))/sy)
       }else if(f===28&&!config)U.push(28.001+.998*A.getX(i),A.getY(i))
       else if(f>=0)U.push(f+.293,.351)
     }
     if(U.length)g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
     g.setAttribute('color',new T.Float32BufferAttribute(C,3))
     return g
   }
   function primitive(kind,n,c,f){
     const key=c+':'+f+':'+kind+':'+n
     let g=bank.get(key)
     if(!g){
       g=kind===0?new T.BoxGeometry():kind===1?new T.CylinderGeometry(1,1,1,n):
         kind===2?new T.SphereGeometry(1,n,4):new T.PlaneGeometry()
       detail(g,c,f);bank.set(key,g)
     }
     return g
   }
   function zone(id){
     if(table[id])return table[id]
     // All transforms are baked in world coordinates by the city batcher.
     // Capture one immutable building frame even inside a rotated shop.
     const lookup=glass=>{
       if(config?.material)return config.material(k,id,glass,origin)
       const key='marquisMat'+id+(glass?'Glass':'')
       const m=k.shared[key]||surface(k,id,glass)
       m.uniforms.site.value.copy(origin).invert()
       return m
     }
     const opaque=lookup(false),glass=lookup(true)
     const add=(g,f)=>k.add(g,f===9||f===31?glass:opaque,M)
     function B(x,y,z,w,h,d,c,f=0,a=0,t=0,j=0){
       if(w<=0||h<=0||d<=0)return
       if(c?.isMaterial){k.box(x,y,z,w,h,d,c,a,t,j);return}
       tr(x,y,z,w,h,d,a,t,j)
       add(primitive(0,0,c,f),f)
     }
     function R(x,y,z,X,Y,Z,r,c,f=0,n=7){
       const h=scale.set(X-x,Y-y,Z-z).length()
       if(h<=.000001)return
       if(c?.isMaterial){k.rod(x,y,z,X,Y,Z,r,c,n);return}
       q.setFromUnitVectors(axis,scale.normalize())
       M.compose(p.set((x+X)*.5,(y+Y)*.5,(z+Z)*.5),q,scale.set(r,h,r))
       add(primitive(1,n,c,f),f)
     }
     function O(x,y,z,w,h,d,c,f=0,a=0,t=0,j=0,n=9){
       tr(x,y,z,w,h,d,a,t,j)
       add(primitive(2,n,c,f),f)
     }
     // Reuse the same revolved profiles for cups, upholstery, ceramic
     // pots and brushed bases. Smooth normals keep small silhouettes
     // legible from a seated eye height without many radial segments.
     function profile(x,y,z,w,h,d,c,f=0,n=8,shape=0){
       const key=c+':'+f+':profile:'+n+':'+shape
       let g=bank.get(key)
       if(!g){
         const path=[
           [[0,0],[.96,.034],[1,.993],[0,1]],
           [[.61,0],[1,.188],[1,.742],[.872,.948],[0,1]],
           [[0,0],[1,.033],[1,.554],[.399,.683],[.39,1]],
           [[.043,0],[.115,.307],[.923,.472],[1,.682],[.838,1]],
           [[0,0],[.719,.032],[1,.911],[.941,.997],[0,1]],
           [[.827,0],[1,.764],[.693,1],[0,1]]
         ][shape]
         const pts=path.map(([u,v])=>new T.Vector2(u,v))
         g=detail(new T.LatheGeometry(pts,n),c,f)
         bank.set(key,g)
       }
       tr(x,y,z,w,h,d)
       add(g,f)
     }
     function P(x,y,z,w,h,c,f=0,a=0,t=0,j=0){
       tr(x,y,z,w,h,1,a,t,j)
       add(primitive(3,0,c,f),f)
     }
     function image(key,x,y,z,w,h,a=0,f=11,t=0,j=0){
       const name=key+':'+f
       let g=labels.get(name)
       if(!g){
         g=detail(new T.PlaneGeometry(),0xffffff,f,key);labels.set(name,g)
       }
       tr(x,y,z,w,h,1,a,t,j);add(g,f)
     }
     function mesh(P,I,c,f=0,uv,key){
       const g=new T.BufferGeometry()
       g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I)
       if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
       g.computeVertexNormals()
       if(c?.isMaterial)k.add(g,c)
       else k.add(detail(g,c,f,key),f===9?glass:f<0?win:opaque)
     }
     function join(a,b,c,f=0,key,repeat=1,rows=1){
       const V=[],I=[],U=[],n=a.length-1,ratio=repeat/n
       for(let i=0;i<n;i++){
         const j=i*4,x=f<0?i*ratio:(i*repeat%n)/n,X=f<0?x+ratio:min(1,x+ratio)
         V.push(...a[i],...a[i+1],...b[i+1],...b[i])
         U.push(x,0,X,0,X,rows,x,rows);I.push(j,j+1,j+2,j+2,j+3,j)
       }
       mesh(V,I,c,f,U,key)
     }
     function sheet(a,b,h,Y,c,f=0,key,columns=1,rows=1){
       join([[a[0],h,a[1]],[b[0],h,b[1]]],[[a[0],Y,a[1]],[b[0],Y,b[1]]],c,f,key,columns,rows)
     }
     function plate(ring,y,c,f=0,holes=[]){
       const points=q=>q.map(([x,z])=>new T.Vector2(x,z))
       const tris=T.ShapeUtils.triangulateShape(points(ring),holes.map(points)).flat()
       const P=[ring,...holes].flat().flatMap(([x,z])=>[x,y,z])
       mesh(P,tris.reverse(),c,f)
     }
     function edge(x,z,X,Z,fn){
       G((x+X)*.5,0,(z+Z)*.5,atan2(z-Z,X-x),()=>fn(hypot(x-X,z-Z)))
     }
     function trim(x,y,z,w,h,c=brass,f=1,b=.061,d=.081){
       for(let s of S){
         B(x+s*(w-b)*.5,y,z,b,h,d,c,f)
         B(x,y+s*(h-b)*.5,z,w-2*b,b,d,c,f)
       }
     }
     function pipe(pts,r,c,f=1,n=6){
       for(let i=1;i<pts.length;i++)R(...pts[i-1],...pts[i],r,c,f,n)
     }
     function band(x,y,z,r,h,c,f=0,n=24,start=0,end=TAU){
       join(arc(x,y,z,r,start,end,n),arc(x,y+h,z,r,start,end,n),c,f)
     }
     function hoop(x,y,z,r,t,c,f=1,n=24,start=0,end=TAU){
       pipe(arc(x,y,z,r,start,end,n),t,c,f,5)
     }
     return table[id]={k,T,G,B,R,O,P,profile,image,mesh,join,sheet,plate,edge,trim,pipe,band,hoop,lod,near,opaque,glass}
   }
   return zone
 }
 // These sites all use the same pane tags. Share the reflection pass
 // while preserving tint, opacity, room frames, revolving doors and the
 // moving lift. Stage beams also use tag 31 indoors, so opt in per room.
 const coatings={Astor:0,Paramount:1,Three:2,Skywalk:3,Knick:4}
 function streetGlass(k,m,site){
   const U=m.uniforms
   U.paneFamily={value:coatings[site]}
   U.roomFrame??=U.local
   U.car??={value:0}
   m.vertexShader=`
     #include <common>
     #include <fog_pars_vertex>
     #include <logdepthbuf_pars_vertex>
     uniform mat4 roomFrame;
     uniform int paneFamily;
     uniform float clock,car;
     varying vec3 p,n,paint,world;
     varying float pane;
     void main(){
       pane=uv.x;
       vec4 pt=vec4(position,1.);
       vec3 N=normal;
       paint=color;
       #ifdef USE_INSTANCING
         pt=instanceMatrix*pt;N=mat3(instanceMatrix)*N;
       #endif
       #ifdef USE_INSTANCING_COLOR
         paint*=instanceColor;
       #endif
       vec4 w=modelMatrix*pt;
       if(paneFamily==3&&floor(pane)==31.)w.y+=car;
       p=(roomFrame*w).xyz;
       n=normalize(mat3(roomFrame)*mat3(modelMatrix)*N);
       if(paneFamily==2&&floor(pane)==31.){
         float j=floor((p.z+.482)/4.141+.5);
         vec2 c=vec2(21.277,4.141*j-.482);
         float angle=clock*.685+j*.426,a=cos(angle),b=sin(angle);
         mat2 M=mat2(a,b,-b,a);
         vec2 orig=p.xz;
         p.xz=M*(p.xz-c)+c;
         n.xz=M*n.xz;
         w.xyz+=vec3(p.x-orig.x,0.,p.z-orig.y)*mat3(roomFrame);
       }
       world=w.xyz;
       vec4 mvPosition=viewMatrix*w;
       gl_Position=projectionMatrix*mvPosition;
       #include <logdepthbuf_vertex>
       #include <fog_vertex>
     }`
   m.fragmentShader=`
     #include <common>
     #include <fog_pars_fragment>
     #include <logdepthbuf_pars_fragment>
     uniform mat4 roomFrame;
     uniform int paneFamily;
     uniform float clock,room;
     varying vec3 p,n,paint,world;
     varying float pane;
     float rng(vec2 v){
       vec3 r=fract(v.xyx*vec3(.1024,.1471,.1293));
       r+=dot(r,r.zxy+22.36);
       return fract((r.x+r.z)*r.y);
     }
     float spot(float d){return 1./(1.+d*d);}
     float hash(vec2 a){
       vec3 q=fract(a.xyx*vec3(.107,.131,.154));
       q+=dot(q,q.yzx+19.41);
       return fract((q.x+q.y)*q.z);
     }
     float noiseP(vec2 a){
       vec2 c=floor(a),t=fract(a);t=t*t*(3.-2.*t);
       float s=mix(hash(c),hash(c+vec2(1.,0.)),t.x);
       float r=mix(hash(c+vec2(0.,1.)),hash(c+1.),t.x);
       return mix(s,r,t.y);
     }
     vec3 city(vec3 r){
       vec3 v=p+r*44.;
       vec2 w=vec2(v.x*.141+v.z*.171,v.y*.29);
       float h=hash(floor(w/vec2(3.,21.)));
       float sky=smoothstep(52.+121.*h,56.+121.*h,v.y);
       vec3 blue=mix(vec3(.793,.838,.861),vec3(.141,.358,.626),max(0.,r.y));
       vec3 facade=mix(vec3(.076,.112,.166),vec3(.438,.396,.318),h);
       float shift=hash(floor(w*vec2(3.,1.))+.272);
       facade*=.42+.725*shift;
       facade+=.149*step(.892,shift)*vec3(1.,.773,.481);
       vec2 screen=vec2(w.x*.321,w.y*.219);
       float neon=step(.43,hash(floor(screen)+20.12));
       vec3 light=.5+.45*sin(vec3(.1,1.8,4.57)+floor(screen.y)+7.21*floor(screen.x)+clock*.093);
       facade+=neon*light*(1.-smoothstep(44.,68.,v.y))*.121;
       return mix(facade,blue,sky);
     }
     void main(){
       #include <logdepthbuf_fragment>
       bool rotunda=paneFamily==2,skywalk=paneFamily==3;
       vec3 V=normalize(mat3(roomFrame)*(cameraPosition-world));
       vec3 N=normalize(n);
       if(rotunda){if(dot(V,N)<0.)N=-N;}
       else N*=gl_FrontFacing?1.:-1.;
       vec3 R=reflect(-V,N),a=abs(N);
       float f=rotunda?max(0.,dot(V,N)):abs(dot(N,V));
       float fres=pow(1.-min(1.,f),3.);
       vec3 sky=skywalk?mix(vec3(.731,.823,.917),vec3(.194,.428,.663),sqrt(max(0.,R.y))):
         mix(vec3(.752,.807,.858),vec3(.193,.379,.634),sqrt(max(0.,R.y)));
       vec3 col=skywalk?city(R):mix(vec3(.117,.134,.186),sky,smoothstep(-32.,91.,p.y+R.y*144.));
       #ifdef CITY_LOCAL_GLASS
         if(a.y<(skywalk?.11:.216)&&f>(skywalk?.03:.032)&&distance(cameraPosition,world)<(skywalk?76.:85.)){
           vec3 normal=N*mat3(roomFrame);
           vec2 slope=vec2(dot(R,vec3(N.z,0.,-N.x)),R.y)/max(skywalk?.161:.159,f);
           col=mirrorVista(world,normal,slope,col,sky,skywalk?.913:.926);
         }
       #endif
       float alpha;
       if(rotunda){
         float line=spot((R.y-.289)*11.)+.41*spot((R.y+.142)*8.);
         float sparkle=pow(max(0.,dot(R,normalize(vec3(.657,.41,-.626)))),17.);
         float strip=spot((R.x-.592)*7.)+.417*spot((R.z+.177)*11.);
         col=mix(col,paint,.218)+vec3(1.,.822,.584)*(.284*strip+.366*sparkle+.098*line);
         alpha=.181+fres*.314;
         if(room==3.||room==1.)alpha=.051+.231*fres;
         if(floor(pane)==31.)alpha=.154+.197*fres;
       }else if(skywalk){
         vec2 plane=a.y>.69?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
         float grain=noiseP(plane*38.937),dust=noiseP(plane*vec2(11.18,2.401));
         vec3 cold=vec3(.491,.721,1.);
         col=mix(col,paint,.442)+cold*(spot((R.y-.163)*11.)*.154+.059*dust);
         alpha=.027+.224*fres+.011*grain;
         if(a.y>.851){
           vec2 dots=abs(fract(plane*62.5)-.5);
           float fade=smoothstep(.005,.017,length(fwidth(plane)));
           float mark=mix(1.-smoothstep(.114,.234,length(dots)),.084,fade);
           alpha=.141+.537*fres+.315*mark;
           col+=cold*(.151+.188*mark);
         }
       }else{
         vec2 plane=a.y>.723?p.xz:vec2(a.x>a.z?p.z:p.x,p.y);
         float gr=rng(floor(plane*327.03));
         alpha=.072+.368*fres+.015*gr;
         if(paneFamily==1){
           col+=vec3(1.,.669,.286)*(.084+.133*spot((abs(R.y)-.197)*13.281));
           alpha=.067+.367*fres+.011*gr;
         }else if(paneFamily==4){
           alpha=.064+.331*fres+.013*gr;
           if(room==0.&&p.y>13.){
             float outside=(a.x>a.z?-V.x:-V.z);
             alpha=outside<.0?.034+.109*fres:.209+.291*fres;
           }
           if(room==5.)alpha=.042+.238*fres;
         }
       }
       gl_FragColor=vec4(clamp(col,vec3(0.),vec3(rotunda?4.136:5.)),alpha);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`
   window.CityLocalGlass?.(k,m,true)
 }
 toolkit.streetGlass=streetGlass
 toolkit.windows=windows
 window.BroadwayMeshes=toolkit
 const arc=(x,y,z,r,a=0,b=TAU,n=32)=>Array.from({length:n+1},(_,j)=>{
   const t=a+(b-a)*j/n
   return [x+r*sin(t),y,z+r*cos(t)]
 })
 const square=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]]
 const around=(x,z,r,n=32,a=0,b=TAU)=>arc(x,0,z,r,a,b,n).map(([x,y,z])=>[x,z])
 // The top panorama and the five independent retail faces share an
 // accurately phased metre grid. One UV run continues over the two sharp
 // corners. The upper edge stands in front of the two terraces.
 const frontLeft=shopAt(-32.417,1.816),frontRight=shopAt(30.591,1.816)
 const run=32.417+30.591
 const tail=(100.279-run)*.5
 const display=[[frontLeft[0]-tail-1.4,frontLeft[1]],frontLeft,frontRight,[frontRight[0]-tail+1.4,frontRight[1]]]
 function broadway(t){
   const {B,G,image,mesh,edge,near,k,plate,P,trim,R}=t
   function lightbox(){
     const V=[],I=[],UV=[]
     let distance=0
     for(let j=1;j<display.length;j++){
       const [x,z]=display[j-1],[X,Z]=display[j],length=hypot(x-X,z-Z)
       const J=V.length/3
       V.push(x,17.018,z,X,17.018,Z,X,30.923,Z,x,30.923,z)
       UV.push(distance/100.279,0,(distance+length)/100.279,0,(distance+length)/100.279,1,distance/100.279,1)
       I.push(J,J+1,J+2,J,J+2,J+3)
       distance+=length
       edge(x,z,X,Z,w=>{
         B(0,19.516,-.678,w+.023,j===2?25.061:24.993,1.185,jet)
         B(0,7.217,-.671,w+.041,.307,1.684,iron)
         B(0,16.638,-.023,w+.082,.672,.148,jet)
         B(0,31.457,-.348,w+.128,1.029,.864,ink)
         B(0,32.013,-.419,w+.057,.078,1.113,steel,1)
         if(j!==2){
           image('speaker',0,11.928,.003,w-.156,8.75,0,13)
           image('mark',0,16.666,.068,3.241,.573)
           image('hotel',0,31.402,.103,7.612,.793)
         }
         if(near){
           for(let i=0;i<ceil(w/2.462);i++)
             B((i+.5)*w/ceil(w/2.462)-w*.5,7.041,-.754,.092,.063,1.389,0x44434a,1)
         }
       })
     }
     mesh(V,I,0xffffff,12,UV,'campaign')
     for(let j=1;j<3;j++){
       const [x,z]=display[j]
       B(x,19.469,z,.119,25.07,.124,0x17171e,1)
     }
     edge(...frontLeft,...frontRight,w=>{
       for(let j=0;j<5;j++){
         const u=(j-2)*w*.2
         image('ad'+j,u,11.908,.015,w*.2-.225,8.683,0,13)
         trim(u,11.909,.012,w*.2-.018,8.829,iron,1,.089,.067)
         if(j<4)B(u+w*.1,11.872,.037,.163,9.201,.172,jet)
       }
       for(let j=-1;j<=1;j++){
         image('mark',j*19.048,16.636,.082,3.414,.546)
         if(j)image('mark',j*19.028,31.481,.108,4.613,.759)
       }
       if(near)for(let j=0;j<24;j++){
         const x=(j+.5)*w/24-w*.5
         B(x,7.017,-.469,.287,.073,.172,light,2)
       }
     })
     // The rounded lounge projects over the flat upper picture.
     t.band(archX,31.123,archZ,archR+.229,1.027,jet,0,20,H-.844,H+.844)
     for(let a of [0,.341,-.341]){
       const x=archX+(archR+.27)*cos(a),z=archZ-(archR+.27)*sin(a)
       G(x,31.628,z,H+a,()=>{
         if(!a){
           B(0,0,.087,4.414,.913,.197,jet)
           image('mark',0,0,.212,4.257,.846)
         }
       })
     }
   }
   function terraces(){
     const roof=[[43,-29.991],[frontRight[0]-.517,frontRight[1]+.542],
       [frontLeft[0]-.66,frontLeft[1]-.631],[43,29.812]]
     plate(roof,lobby-.011,0x807975,20)
     const line=[shopAt(-31.09,1.11),shopAt(-12.329,1.11),shopAt(9.88,1.11),shopAt(29.101,1.11)]
     for(let j of [0,2]){
       const a=line[j],b=line[j+1]
       edge(...a,...b,w=>{
         B(0,lobby+.627,0,w,1.24,.037,pane,9)
         for(let y of [.08,1.269])B(0,lobby+y,0,w,.071,.084,steel,1)
         const n=ceil(w/1.667)
         for(let j=0;j<=n;j++)B((j/n-.5)*w,lobby+.628,0,.044,1.283,.109,iron,1)
       })
     }
     for(let side of S){
       const z=side>0?27.788:-28.288,x=side>0?59.397:48.42
       B(x,lobby+1.241,z,.183,2.501,2.696,stone,15)
       B(x+4.572,lobby+.81,z,9.291,1.613,.186,0x684a39,5)
       if(near)for(let j=0;j<9;j++){
         const u=x+j*.921+.904
         B(u,lobby+1.128,z-.287*side,.879,1.248,.583,0x323234,7)
         for(let i=0;i<3;i++){
           t.O(u+(i-1)*.291,lobby+1.924+.151*sin(j*3.753+i),z-.302*side,.343,.449,.287,
             [0x436132,0x476035,0x203f2c][(j+i)%3],0)
         }
       }
     }
   }
   k.phases(lightbox,terraces)
 }
 const eastGroup=[
   [-31.24,54.916,-29.304,-16.995,-24.991,46.198],
   [-48.258,63.621,30.172,16.095,-31.668,48.233]
 ]
 function farShell(k){
   for(let [x,X,z,Z] of eastGroup){
     k.box((x+X)*.5,74.5,(z+Z)*.5,X-x,152.524,abs(Z-z),0x55545a)
   }
   k.box(-7.132,75.443,-.343,47.026,150.657,33.21,0x444349)
   k.box(30.978,31.586,-.342,29.184,64.623,33.172,0x5a5450)
   k.box(-3.716,16.313,.431,105.648,33.594,55.416,0x434047)
   k.box(53.667,15.897,.297,14.707,32.12,58.531,0x2a3247,shopA-H)
   k.rod(cx,150.236,cz,cx,168.448,cz,17.84,0x3a4650,16)
   k.rod(cx,168.439,cz,cx,175.9,cz,10.77,0x58565b,14)
 }
 function massing(t){
   const {k,G,B,O,R,P,edge,sheet,band,plate,image,hoop,near,join}=t
   const cladding=k.finish('concrete'),masonry=k.finish('granite'),roof=k.finish('slate')
   const slate=0x5b5652,concrete=0xa59e97,cap=0x857b73
   function base(){
     // The throughway penetrates the whole block. The west service mass
     // steps back twice to follow the true lot lines behind the canopy.
     B(-45.769,15.227,8.047,30.436,33.789,16.332,masonry)
     B(-39.417,15.614,22.544,17.709,33.101,12.637,masonry)
     B(-37.054,15.122,29.434,13.04,33.071,1.431,cladding)
     B(-34.431,15.074,-8.217,7.666,33.537,15.959,masonry)
     B(-30.921,15.111,-22.739,.628,33.478,13.117,cladding)
     for(let s of S){
       const z=s>0?30.139:-29.263,d=abs(z)-10.602
       B(-3.828,6.562,z-s*d*.5,20.372,.192,d,cladding)
       B(7.128,22.438,z-s*(abs(z)-11.871)*.5,74.938,18.609,abs(z)-11.871,cladding)
     }
     B(37.183,2.842,.414,11.032,7.442,59.311,masonry)
     B(29.124,10.063,.426,28.467,6.976,59.292,cladding)
     B(28.062,22.826,-.08,42.513,18.662,23.633,cladding)
     B(-23.963,22.521,-.115,13.289,19.071,23.622,cladding)
     // A short infill behind the skewed Broadway shop backs.
     const start=shopAt(-29.439,-8.643),end=shopAt(29.439,-8.643)
     const base=[[42.613,-29.301],[end[0],-29.272],end,start,[42.59,30.126]]
     for(let i=1;i<base.length;i++)sheet(base[i-1],base[i],-.78,7.06,0x332e30,15)
     for(let s of S){
       const z=s>0?30.174:-29.336
       G(11.763,0,z,s>0?0:PI,()=>{
         B(0,23.142,.018,57.131,17.516,.237,0x876e60,15)
         B(0,16.651,.183,57.415,.213,.39,steel,1)
         B(0,29.87,.156,57.281,2.351,.289,0x453e40,15)
         sheet([-26.86,.319],[26.86,.319],28.845,30.931,0x524947,-1,null,19,1)
         B(0,31.238,.266,57.359,.497,.573,beam)
         if(near)for(let x=-26.4;x<28.62;x+=3.477)B(x,22.563,.211,.061,11.71,.143,cap,1)
       })
     }
     // Close the gallery recesses above the motor court, leaving the
     // circular lift openings continuous through the conference floors.
     for(let y of [13.19,31.909]){
       const size=y<20?10.611:11.716
       plate(square(-30.527,-29.306,42.271,30.147),y,0x4c4644,15,
         [square(cx-size,cz-size,cx+size,cz+size)])
     }
   }
   function ribbons(x,z,X,Z,y,h,rows,cols,c=slate){
     sheet([x,z],[X,Z],y,h,c,-1,null,cols,rows)
     edge(x,z,X,Z,w=>{
       for(let i=0;i<=rows;i++){
         const Y=y+i*(h-y)/rows
         B(0,Y,.109,w+.016,.309,.347,0x504943,15)
         if(near)B(0,Y-.147,.281,w+.009,.044,.116,0x968b79,1)
       }
       if(near&&w>15){
         const n=ceil(cols/3)
         for(let i=1;i<n;i++)B(w*(i/n-.5),(y+h)*.5,.068,.047,h-y,.164,0x2f2b29)
       }
     })
   }
   function flank(j){
     const s=j?1:-1,[x,X,z,Z,a,d]=eastGroup[j]
     const rear=j?X-4.435:X
     const width=abs(z-Z),endZ=j?28.11:z,y0=38.371,top=150.624
     B((x+rear)*.5,94.401,(z+Z)*.5,rear-x,112.366,width,cladding)
     if(j)B((rear+X)*.5,94.375,(Z+endZ)*.5,X-rear+.006,112.389,abs(endZ-Z),cladding)
     if(j)ribbons(a,z+.179,d,z+.179,y0,top,36,22)
     else ribbons(d,z-.179,a,z-.179,y0,top,36,20)
     for(let [u,v] of [[x,a-.122],[d+.129,rear]]){
       B((u+v)*.5,94.364,z+.052*s,v-u-.119,112.407,.213,concrete,15)
     }
     // The two east end panels are nearly blank precast concrete with
     // a very narrow continuous glazed slit a third of the way across.
     const zm=(endZ+Z)*.5,slot=zm-s*1.683,height=150.595
     B(X+.093,(y0+height)*.5,zm,.274,height-y0,abs(endZ-Z)-.162,concrete,15)
     sheet([X+.258,slot+.81],[X+.258,slot-.81],y0,height,0x373530,-1,null,1,37)
     for(let a of S)B(X+.294,(y0+height)*.5,slot+a*.855,.145,height-y0,.069,0x3e3938,1)
     if(near)for(let l=0;l<=37;l++)B(X+.316,y0+(height-y0)*l/37,slot,.209,.086,1.718,0x443f3e,1)
     B(x-.093,94.339,(z+Z)*.5,.277,112.495,width-.201,0x908579,15)
     sheet([x-.269,zm-.91],[x-.269,zm+.91],y0,height,0x3e3837,-1,null,1,37)
     const w0=j?-43.512:-31.163,w1=j?50.254:48.147
     B((w0+w1)*.5,35.258,z,(w1-w0),6.431,.269,0xa59883,15)
     sheet([s>0?w0:w1,z+s*.161],[s>0?w1:w0,z+s*.161],32.541,37.403,slate,-1,null,round((w1-w0)/3.7),1)
     // Partly recessed window wall facing the Broadway bowl.
     B((X+16.287)*.5,107.259,Z-s*.077,X-16.592,86.776,.163,0x998c82,15)
     B((X+45.433)*.5,51.027,Z-s*.089,X-45.612,26.273,.181,0xa09589,15)
     B((x+X)*.5,150.603,zm,X-x,.364,abs(endZ-Z)-.10,roof)
     for(let a of [z,Z])B((x+rear)*.5,150.911,a,rear-x+.049,.653,.211,cap,15)
     for(let a of [x,X])B(a,150.918,zm,.218,.667,abs(endZ-Z),cap,15)
     for(let i=0;i<5;i++){
       const u=j?16.99+i*8.059:17.11+i*7.72
       B(u,151.063,zm,4.999,.836,4.032,stone,15)
       B(u,151.519,zm,5.13,.173,4.177,steel,1)
       if(near)for(let a of S)R(u+a*1.319,151.543,zm,u+a*1.319,151.77,zm,.917,iron,7,12)
     }
   }
   function curtain(){
     // Two deeply set bridges, visible from the square between the
     // long bedroom slabs. The lower roof is exposed from the air.
     B(12.326,107.331,-.412,7.961,86.751,33.163,cladding)
     B(45.196,52.013,-.409,.49,23.986,33.089,cladding)
     B(-34.344,94.37,-.389,.864,112.513,33.119,masonry)
     B(-30.766,54.874,-.417,.37,44.978,33.213,cladding)
     B(-25.903,108.683,-.394,16.392,88.792,33.082,cladding)
     B(30.876,63.594,-.444,29.231,.813,33.164,roof)
     B(45.644,63.932,-.443,.297,.756,33.181,concrete,15)
     B(30.616,64.267,-.327,18.371,.853,6.326,0x676362,15)
     for(let i=0;i<7;i++){
       const x=22.98+2.464*i
       B(x,64.859,-.281,2.224,.39,5.931,steel,1)
       for(let s of S)R(x,64.964,-.19+s*1.44,x,65.318,-.19+s*1.44,.989,iron,7,near?12:6)
     }
     ribbons(16.522,16.062,16.522,-16.953,64.335,150.638,28,12)
     ribbons(45.762,16.083,45.762,-16.941,40.123,63.439,7,13)
     ribbons(-34.91,-16.905,-34.91,16.011,38.497,150.533,36,10)
     // The high facade changes plane across one intermediate service
     // level. Both setbacks and their illuminated soffits are dimensional.
     B(18.752,100.839,-.412,4.613,2.149,33.121,beam,15)
     B(21.11,100.511,-.456,.126,.108,32.88,light,2)
     B(21.14,101.588,-.479,.218,.227,33.112,steel,1)
     if(near)for(let s of S){
       B(22.715,77.26,15.879*s-.399,.128,13.032,.461,cap,15)
       B(22.737,70.748,15.876*s-.399,.183,.091,.661,steel,1)
     }
   }
   function roofLine(){
     // The View is a double ring above the guest wings. The lift shaft
     // remains clear through both floors and the rotating service joint.
     const r=ring
     plate(square(-34.55,-17.024,16.41,16.143),150.743,0x444345,15,
       [square(cx-11.682,cz-11.682,cx+11.682,cz+11.682)])
     band(cx,150.678,cz,r-.276,kitchen-150.678,0x625a53,15,56)
     band(cx,151.417,cz,r-.161,1.718,0x2b2c32,17,56)
     for(let h of [kitchen,bar]){
       const top=h===bar?168.317:bar
       band(cx,h-.449,cz,r+.037,.692,0x786b60,1,64)
       band(cx,h+.163,cz,r-.116,top-h-.463,0x4e6975,9,64)
       if(!near)band(cx,h+.061,cz,r-.79,top-h-.083,0x403530,17,36)
       band(cx,top-.48,cz,r+.063,.318,iron,1,64)
       if(near||h===bar)for(let i=0;i<64;i++){
         const a=TAU*i/64,x=cx+r*sin(a),z=cz+r*cos(a)
         B(x,(h+top)*.5,z,.152,top-h-.138,.347,0x756150,1,a)
       }
     }
     R(cx,168.218,cz,cx,168.789,cz,r+.129,0x73685f,15,64)
     R(cx,168.778,cz,cx,169.083,cz,r-.711,0x38373d,15,56)
     R(cx,169.061,cz,cx,169.435,cz,13.879,0x585252,15,48)
     R(cx,169.416,cz,cx,175.871,cz,10.557,0x666466,15,44)
     for(let h of [169.593,174.802,175.837])band(cx,h,cz,10.72,.223,iron,1,44)
     for(let j=0;j<12;j++){
       const a=j*TAU/12,x=cx+7.726*sin(a),z=cz+7.726*cos(a)
       R(x,175.875,z,x,175.992,z,.793,0x2f2d30,7,near?12:6)
     }
     B(cx,176.16,cz,6.667,.652,6.119,0x827972,15)
   }
   k.phases(base,function northWing(){flank(0)},function southWing(){flank(1)},curtain,roofLine)
 }
 function retail(t,street,s){
   const {k,G,B,R,O,P,join,image,trim,near}=t
   const wall=[0xc8d5df,0xb09d90,0xf3cbb7,0xffefea,0xefdfcc]
   const base=[0xe2e3df,0xac8960,0x9dd5bc,0x222026,0xf2eae2]
   const coffer=[0xe2e1d9,0x35312f,0xa65b43,0x131218,0x1a161b]
   const glass=0x517589
   function shop(i){
     const [l,r,name,identity]=stores[i],w=r-l-.026,a=(l+r)*.5
     const frame=i===2?brass:i===1?iron:coal
     G(a,0,0,0,()=>{
       // Recessed shop rooms with two open leaves. At middle distance
       // retain the cases, brand band and a lit back wall.
       const {B:b,image:sign,trim:border}=street
       b(0,ground-.092,-4.339,w,.184,8.779,i===1?0xb58a60:i===4?0x635552:0xb0a79f,i===1||i===4?5:4)
       b(0,6.968,-3.542,w,.171,10.652,coffer[i],i===4?5:0)
       b(0,3.447,-8.686,w,7.057,.172,wall[i],i===1?5:0)
       for(let dir of S){
         b(dir*(w*.5-.103),3.432,-4.302,.197,7.122,8.681,wall[i],i===1?5:0)
         b(dir*(w*.5-.114),3.447,.086,.246,7.066,.428,frame,1)
         const span=w*.5-1.618
         if(span<=.1)continue
         const n=ceil(span/1.951)
         for(let j=0;j<n;j++){
           const x=dir*(1.491+span*(j+.5)/n)
           b(x,1.661,.004,span/n-.051,3.232,.046,glass,9)
           b(x+dir*span*.5/n,1.677,.029,.061,3.297,.134,frame,1)
         }
         b(dir*1.478,1.686,.058,.132,3.337,.317,frame,1)
         b(dir*(1.446+span*.5),.179,.041,span,.214,.191,frame,1)
         if(near){
           b(dir*1.439,1.692,-.595,.067,3.163,1.349,glass,9)
           b(dir*1.441,1.677,-1.227,.102,3.238,.09,frame,1)
           b(dir*1.376,1.29,-1.056,.045,1.184,.057,silver,1)
           for(let y of [.193,3.223])b(dir*1.411,y,-.598,.12,.105,1.34,frame,1)
         }
       }
       b(0,3.388,.026,w,.256,.241,frame,1)
       b(0,5.161,.019,w-.314,3.356,.046,glass,9)
       const n=max(3,round(w/1.872))
       for(let j=1;j<n;j++)b((j/n-.5)*w,5.192,.032,.078,3.468,.184,frame,1)
       b(0,6.787,.088,w,.213,.237,frame,1)
       if(i===3){
         const x=-w*.249
         for(let j=0;j<5;j++)b(x,3.873+j*.587,.176,w*.438,.585,.071,j%2?ink:0xdacfc2,j%2?0:2)
         b(.313,3.459,.263,w-.807,.687,.253,ink,7)
         sign('store3',.431,3.569,.407,w-.959,.692)
       }else if(i===2){
         b(0,5.158,.181,w-.169,3.202,.209,0x244739,7)
         b(0,5.148,.288,w-.241,2.876,.122,0xc9a062,1)
         sign('store2',0,5.147,.377,w-.363,2.722)
         b(0,3.602,.414,w-.132,.191,.891,brass,1)
         b(0,3.44,.793,w-.147,.288,.091,0x267059,1)
         if(near)for(let j=-6;j<=6;j++)b(j*.491,3.487,.801,.249,.334,.111,0xeee4cc)
       }else if(i===1){
         denimFace()
       }else{
         const W=i===4?6.324:5.319
         b(0,3.78,.279,W+.284,1.156,.485,i===4?0x6b0647:0xa3a09c,1)
         sign('store'+i,0,3.803,.535,W,.986)
       }
       sign('ad'+i,0,3.531,-8.547,min(w*.764,7.379),4.217,0,13)
       sign('store'+i,0,6.051,-8.518,min(4.22,w*.62),.692)
       if(!near)return
       for(let j=-1;j<=1;j++){
         const x=w*j*.292
         B(x,6.683,-4.151,.094,.141,8.042,steel,1)
         for(let m=0;m<5;m++){
           const z=-1.003-m*1.534
           B(x,6.558,z,.132,.215,.197,frame,7)
           B(x,6.412,z,.116,.083,.155,pearl,2)
         }
       }
       if(i===2){counterLights();return}
       for(let side of S){
         const x=side*(w*.5-.24)
         G(x,0,-4.451,-side*H,()=>{
           B(0,1.879,.076,7.599,3.562,.243,base[i],i===1?5:7)
           image('ad'+i,-1.914,2.121,.226,2.812,2.564)
           B(1.704,1.54,.233,3.43,2.674,.131,coffer[i])
           for(let j=0;j<5;j++){
             const y=.643+.422*j
             B(1.667,y,.307,3.183,.073,.369,base[i],1)
             B(1.661,y+.038,.439,3.173,.046,.061,light,2)
             for(let u=0;u<6;u++){
               const c=i===1?[0x334968,0x31323b,0x7996ae,0x644a3c][(u+j)%4]:
                 [identity,0x343434,0xe4b782,0xd1c8a2][(j+u*3)%4]
               B(.381+.507*u,y+.16,.342,i===1?.433:.199,i===1?.139:.24,.178,c,i===1?6:7)
             }
           }
         })
       }
       if(i===1){
         denimShop(w)
         for(let side of S){
           const x=side*4.527
           B(x,.267,-.756,1.284,.448,.846,0xb08758,5)
           G(x,.491,-.699,side*-.362,()=>mannequin(side))
         }
       }
       if(i===3){
         for(let j=0;j<4;j++)B(0,ground+.009,-1.843-j*.677,2.76,.018,.214,jet,7)
       }
     })
   }
   const coal=0x303032
   // The sign housing is tapered and the lower edge scalloped. Keep the
   // individual returns so that its depth is visible up and down Broadway.
   function denimFace(){
      const {T,mesh}=street,band=[[-.5,.5],[-.429,-.5]]
      for(let j=1;j<=18;j++){
         const u=j/18
         band.push([.858*u-.429,-.5+.116*abs(sin(TAU*u))])
      }
      band.push([.5,.5])
      const ring=band.map(([x,y])=>new T.Vector2(x*5.68,4.115+y*2.054))
      const P=[],U=[],curtain=[],ix=[]
      const I=T.ShapeUtils.triangulateShape(ring,[]).flat()
      for(let i=0;i<ring.length;i++){
         const a=ring[i],b=ring[(i+1)%ring.length],k=curtain.length/3
         P.push(a.x,a.y,.911)
         U.push(.5+band[i][0],.5+band[i][1])
         curtain.push(a.x,a.y,.169,b.x,b.y,.169,b.x,b.y,.91,a.x,a.y,.91)
         ix.push(k,k+1,k+2,k,k+2,k+3)
      }
      mesh(curtain,ix,0x79141b,7)
      mesh(P,I,0xffffff,11,U,'store1')
      k.night?.panel(0,4.081,.932,5.129,1.746,0xec2526)
   }
   function denimShop(w){
      const {B,image,R,O,trim}=t
      const ink=0x283a53,wash=0x7288a3,tan=0xc38e59
      const rng=k.rng(1873501)
      B(0,6.798,-4.266,w-.52,.11,8.597,0x28221e,5)
      for(let j=-8;j<=8;j++){
         B(j*.865,6.733,-4.337,.392,.111,8.361,j%2?0x494238:0x796355,5)
         if(j%4===2||j%4===-2)B(j*.865,6.662,-4.348,.117,.054,7.97,pearl,2)
      }
      // Two unequal window displays, suspended from the track instead
      // of attached to the glass. Leave the centre pair of doors clear.
      G(-5.238,4.834,-.932,.151,()=>{
         B(0,0,0,2.553,2.531,.152,iron,7)
         image('denim',0,0,.098,2.454,2.448,0,11)
         trim(0,0,.091,2.533,2.547,steel,1,.049,.093)
         for(let s of S)R(s*.887,1.236,0,s*.887,1.927,0,.017,steel,1,6)
      })
      G(5.234,4.124,-.679,-.238,()=>{
         const store=[0x324562,0x737f87,0x98543c,0x263850,0x52657d]
         R(-1.824,1.419,0,1.824,1.419,0,.029,steel,1,7)
         for(let s of S)R(s*1.71,1.401,0,s*1.71,2.666,0,.023,steel,1,6)
         for(let j=-2;j<=2;j++){
            const x=.629*j,dy=j%2?.197:.017,m=store[j+2]
            B(x,1.387,.011,.405,.041,.18,tan,5)
            for(let s of S){
               R(x+s*.176,1.388,.024,x+s*.176,1.222,.034,.016,brass,1,6)
               B(x+s*.139,.205+dy,.033,.262,1.827-1.53*dy,.103,m,6,0,0,s*.021)
               B(x+s*.25,.203+dy,.092,.015,1.818-1.541*dy,.012,0xcbb886,1,0,0,s*.021)
               B(x+s*.147,-.641+1.7*dy,.032,.26,.147,.149,wash,6,0,0,s*.021)
            }
            B(x,.982,.055,.542,.396,.114,m,6)
            B(x,1.176,.064,.568,.097,.137,m,6)
            B(x,1.191,.123,.129,.071,.019,tan,5)
         }
      })
      for(let s of S){
         const x=s*(w*.5-.714)
         G(x,0,-4.271,-s*H,()=>{
            // Reclaimed shelving continues above the original sales
            // counter. Some rows are empty and others carry folded piles.
            for(let j=0;j<4;j++)B((j-1.5)*2.079,4.715,-.26,.118,3.247,.243,iron,7)
            for(let q=0;q<3;q++){
               const h=3.518+.781*q
               B(0,h,-.129,6.73,.121,.717,tan,5)
               B(0,h-.056,.159,6.661,.046,.073,light,2)
               for(let j=-4;j<=4;j++){
                  const x=.718*j,color=[ink,ruby,0x8e7556,wash,0xb4ae8e][floor(rng()*5)]
                  const n=1+floor(rng()*4)
                  for(let p=0;p<n;p++)
                     B(x+rng()*.036,h+.138+.139*p,-.124,.592,.138,.517,color,6,.118*rng())
                  B(x+.129,h+.122+.139*(n-1),.158,.143,.078,.028,0xae7b49,5)
               }
            }
         })
         G(s*3.479,0,-.794,s*-.19,()=>{
            B(0,.186,0,.63,.348,.611,0x86684a,5)
            for(let j=0;j<5;j++)B(0,.433+j*.107,.023,.53,.11,.411,j%2?ink:wash,6,j*.019)
            B(0,.561,.323,.432,.554,.061,iron,7)
            image('ad1',0,.581,.361,.417,.436)
         })
         for(let j=0;j<4;j++){
            const u=s*(1.827+.168*j),z=-5.681+.813*j
            R(u,5.759,z,u,6.728,z,.012,steel,1,5)
            R(u,5.563,z,u,5.841,z,.145,bronze,1,8)
            O(u,5.528,z,.138,.12,.138,light,2)
         }
      }
   }
   function mannequin(side){
     const denim=side>0?0x334764:0x63798b,jacket=side>0?0xaa7d50:0x332d2e
     const bone=0xad8c6b
     const loop=(x,y,z,w,d,n=10)=>arc(x,y,z,1,0,TAU,n).map(([u,b,v])=>[x+(u-x)*w,b,z+(v-z)*d])
     for(let s of S){
       const shift=s*-.061+side*.074
       O(s*.136,.061,shift+.079,.088,.071,.171,0x231c1a,7)
       join(loop(s*.136,.086,shift,.081,.083),loop(s*.111,.573,0,.096,.111),denim,6)
       join(loop(s*.111,.573,0,.096,.111),loop(s*.093,.969,.009,.126,.137),denim,6)
       R(s*.249,1.411,0,s*.321,1.128,.029,.077,jacket,6,7)
       R(s*.321,1.128,.029,s*.261,.913,.084,.063,jacket,6,7)
       O(s*.262,.863,.082,.042,.091,.047,bone,1)
       O(s*.136,.027,shift+.081,.091,.032,.173,0x463b31,7)
       R(s*.136,.109,shift,s*.134,.173,shift,.09,0x6b8598,6,8)
       R(s*.113,.477,.083,s*.096,.874,.124,.007,0xc2a074,1,4)
       R(s*.255,1.166,.089,s*.288,1.083,.091,.006,0xc09861,1,4)
       B(s*.109,1.242,.131,.121,.149,.031,side>0?0x8f6444:0x534540,6,0,0,s*.117)
       B(s*.103,1.294,.157,.136,.044,.024,side>0?0x985c35:0x443739,6,0,0,s*.117)
       B(s*.067,1.444,.113,.076,.194,.046,side>0?ivory:0x767369,6,0,0,s*-.587)
     }
     const hem=side>0?.69:.904
     const w=side>0?.263:.217
     join(loop(0,hem,0,w,.155),loop(0,1.103,0,.183,.14),jacket,6)
     join(loop(0,1.103,0,.183,.14),loop(0,1.421,0,.261,.141),jacket,6)
     join(loop(0,1.421,0,.261,.141),loop(0,1.512,0,.094,.083),jacket,6)
     B(0,(1.359+hem)*.5,.147,.026,1.409-hem,.023,0x241b1b,5)
     R(0,1.488,0,0,1.592,0,.077,bone,1,7)
     O(0,1.684,.014,.117,.156,.133,0xb79a77,1)
     for(let i=0;i<4;i++)R(0,1.318-i*.115,.154,0,1.318-i*.115,.173,.013,brass,1,6)
   }
   // Where the retail line meets 45th and 46th, both flagships return
   // along the skew of the Broadway glass. Keep the structure, the
   // advertising faces and the shop interior on separate planes.
   function corners(){
     const {edge,B,image,trim,plate}=street
     for(let i of [0,4]){
       const u=i?29.563:-29.561
       edge(...shopAt(u,i?.062:-8.741),...shopAt(u,i?-8.742:.063),w=>{
         const col=i?0x711042:0xc6c1ba,line=i?0xf02a95:0xa1aab5
         B(0,3.391,.049,w-.037,7.091,.131,col,1)
         B(0,.309,.161,w,.639,.151,iron,1)
         B(0,5.714,.196,w-.171,2.318,.129,i?0xca086a:0xe4e1d7,7)
         image('store'+i,0,5.671,.274,w*.751,1.352)
         for(let side of S){
           const x=side*(w*.25-.052)
           B(x,2.568,.209,w*.5-.277,3.711,.144,iron,7)
           image(side*(i?1:-1)>0?'ad'+i:'speaker',x,2.586,.296,w*.5-.34,3.506,0,13)
           trim(x,2.568,.291,w*.5-.218,3.688,line,1,.074,.093)
         }
         B(0,4.499,.216,w-.063,.093,.198,steel,1)
         if(near){
           B(0,4.403,.336,w-.21,.041,.09,light,2)
           for(let d of S)B(d*(w*.5-.087),3.433,.169,.129,7.067,.397,ink,7)
         }
       })
     }
     const cover=[shopAt(-29.566,-8.719),shopAt(-29.566,.011),
       [71.014,30.481],[60.129,30.415]]
     plate(cover,6.947,0x27252d,1)
     plate([shopAt(29.562,-8.739),shopAt(29.562,.071),
       [56.079,-30.49],[45.922,-30.451]],6.941,0x312d2f,1)
   }
   function display(){
     const {B,image,trim}=street
     // Denims and fitting displays sit behind a continuous, low iron
     // shopfront on 45th Street, beneath the LED return.
     G(51.28,0,30.221,0,()=>{
       B(0,3.349,.014,17.731,7.272,.182,0x252323,1)
       B(0,.393,.384,17.57,.852,.676,0x765743,5)
       B(0,4.947,.361,17.691,.584,.673,0x353032,7)
       B(0,5.921,.196,17.674,1.548,.269,0x412c25,17)
       image('store1',-.221,5.934,.379,4.32,1.326)
       for(let i=-2;i<=2;i++){
         const x=3.485*i
         B(x,2.698,.201,3.411,3.889,.148,i%2?0x674833:0x17191d,i%2?5:7)
         if(i%2&&near){
           G(x,.812,.496,i>0?-.163:.232,()=>mannequin(i))
           B(x,3.694,.29,2.93,1.331,.103,0x262227,7)
           image('store1',x,3.694,.359,2.677,1.107)
         }else{
           image(i===0?'denim':'ad1',x,2.693,.297,3.191,3.573,0,13)
         }
         B(x,2.718,.782,3.392,3.919,.023,0x456578,9)
         if(near){
           B(x+1.722,2.576,.746,.083,4.22,.144,steel,1)
           B(x,4.658,.629,3.362,.077,.081,light,2)
           B(x,1.223,.736,3.367,.027,.116,brass,1)
         }
       }
       B(0,.172,.751,17.642,.369,.193,0x41332e,4)
       B(0,.769,.713,17.729,.097,.286,0x756963,1)
       for(let i of S)B(i*8.766,3.399,.419,.171,6.99,.786,0x25262b,1)
       if(near)for(let j=-9;j<=9;j++)B(.921*j,6.752,.194,.611,.056,.084,light,2)
     })
   }
   function house(){
     const {B,P,image,trim,edge}=street
     function stage(width,poster,sign){
       const w=width-.094
       B(0,3.379,.116,w,7.208,.338,0x424042,15)
       B(0,.263,.351,w-.058,.586,.239,0x27262b,1)
       B(0,4.491,.413,w-.043,.371,.536,iron,1)
       B(0,4.286,.677,w-.219,.071,.133,light,2)
       B(0,5.732,.328,w-.089,2.173,.167,0x382f2d,17)
       image(sign,0,5.631,.435,min(w-1,8.416),1.132)
       for(let i=-1;i<=1;i++){
         const x=i*w*.327,d=w*.302
         if(i){
           B(x,2.409,.389,d,3.611,.192,iron,7)
           image(i>0?poster:'city0',x,2.407,.514,d-.179,3.341,0,poster==='screen'?13:10)
           trim(x,2.407,.49,d-.091,3.42,0x937660,1,.089,.174)
           if(near)B(x,4.12,.628,d-.076,.047,.09,light,2)
         }else{
           const W=min(d,2.989)
           B(x,2.062,.361,W+.091,4.072,.164,jet,7)
           for(let side of S){
             B(side*W*.248,1.781,.446,W*.472,3.521,.171,0x3d3734,1)
             B(side*W*.247,2.303,.536,W*.416,2.327,.029,0x243248,7)
             if(near){
               B(side*W*.246,.201,.532,W*.429,.241,.068,0x716055,1)
               B(side*.129,1.57,.598,.041,.879,.071,brass,1)
               B(side*W*.248,1.351,.57,W*.437,.061,.056,0x574433,1)
             }
           }
           B(0,3.802,.479,W-.067,.423,.103,0x612325,7)
           image('mark',0,3.796,.549,1.627,.339)
         }
       }
       B(0,6.796,.377,w-.022,.211,.471,ink,7)
     }
     edge(31.67,30.151,42.341,30.151,w=>stage(w,'city1','hotel'))
     edge(46.061,-29.371,31.692,-29.371,w=>stage(w,'screen','marquis'))
     edge(-43.587,30.176,-30.604,30.176,w=>stage(w,'city1','hotel'))
     // Return jamb and belt from the stage sign to the larger board.
     for(let [x,z,X,h] of [[31.617,30.169,51.207,31.87],[38.946,-29.383,31.785,31.731],[-43.496,30.146,-30.586,30.197]]){
       const w=abs(X-x)-.073
       G((x+X)*.5,0,z,z>0?0:PI,()=>{
         B(0,(h+6.932)*.5,.205,w,h-6.932,.531,0x755f4f,15)
         B(0,10.692,.459,w-.443,6.248,.194,0x453b39,17)
         B(0,13.734,.528,w-.068,.346,.274,steel,1)
         B(0,h-.679,.427,w-.092,1.367,.193,0x3d3534,17)
         if(x<0)image('mark',0,10.414,.574,8.763,3.073)
         else image('city'+(z>0?0:1),0,10.737,.588,w-.867,5.771,0,10)
         if(near){
           const n=ceil(w/1.733)
           for(let j=0;j<=n;j++)B(w*(j/n-.5),22.144,.543,.163,16.404,.267,0x61564a,1)
           B(0,13.981,.577,w-.143,.059,.261,0xffd384,2)
         }
       })
     }
     edge(46.179,-27.051,46.179,-29.351,w=>{
       B(0,3.423,.052,w,7.198,.118,0x3e3236,17)
       image('marquis',0,2.577,.146,w-.32,.659)
     })
   }
   // The narrow centre bay now houses the gelateria. Its long case,
   // rows of globe pendants and mint tile read through the Broadway glass.
   const mint=0x95bcaa,forest=0x164b39,pink=0xf6beb5
   function counterLights(){
     const cx=-1.441
     B(cx,3.561,-4.391,.057,.057,7.433,brass,1)
     for(let j=0;j<8;j++){
       const z=-1.17-j*.913
       if(j%3===0||j===7)R(cx,3.57,z,cx,6.728,z,.019,brass,1,5)
       for(let q of S){
         const x=cx+q*.208,y=q<0?3.611:3.348
         R(cx,3.552,z,x,y,z,.021,brass,1,5)
         O(x,y,z,.174,.174,.174,0xffefce,2,0,0,0,7)
       }
     }
     B(0,3.421,-8.41,5.791,6.591,.182,forest,7)
     for(let j=-5;j<=5;j++)B(j*.54,3.404,-8.287,.021,6.481,.073,brass,1)
     for(let j=0;j<11;j++)B(0,.544+.542*j,-8.291,5.812,.018,.079,0x967953,1)
     image('store2',0,3.212,-8.217,4.106,.999)
     trim(0,3.188,-8.223,4.273,1.129,brass,1,.073,.097)
     // Bronze shelves for the milk, coffee and cone service. The
     // centre passage continues through to the back of the display.
     for(let side of S){
       G(3.221*side,0,-4.468,-side*H,()=>{
         B(0,3.167,.084,7.962,6.314,.183,side>0?pink:forest,4)
         for(let i=-9;i<=9;i++)B(i*.413,2.913,.174,.019,5.773,.034,0xc29d84,1)
         for(let i=1;i<=11;i++)B(0,.456*i,.193,7.938,.012,.056,0xbd9b81,1)
         B(0,3.96,.182,7.733,.371,.273,brass,1)
         if(side<0){
           B(.041,1.137,.239,6.651,1.066,.356,0xc69f80,5)
           for(let j=0;j<3;j++){
             const y=1.694+j*.591
             B(0,y,.271,5.961,.095,.503,brass,1)
             B(0,y+.039,.527,5.927,.026,.041,light,2)
             for(let q=-4;q<=4;q++){
               const x=q*.589,h=j===0?.309:.384
               R(x,y+.048,.286,x,y+h,.286,.117,q%2?pink:mint,7,6)
               R(x,y+h,.286,x,y+h+.039,.286,.119,brass,1,6)
             }
           }
         }else{
           image('ad2',1.453,2.308,.247,3.388,2.63,0,10)
           image('store2',-1.743,2.341,.246,2.761,.866)
         }
       })
     }
   }
   function gelato(w,display){
     const metal=0xa49480
     if(display){
       B(0,.469,.003,w-.131,.838,2.593,forest,7)
       B(0,.797,.013,w,.088,2.677,0xd3a164,1)
       B(0,.89,.029,w-.086,.096,2.548,metal,1)
       for(let s of S){
         B(0,1.162,s*1.28,w-.083,.575,.027,pane,9)
         B(s*(w*.5-.077),1.142,.011,.026,.611,2.557,pane,9)
         B(s*(w*.5-.077),1.432,.01,.044,.037,2.569,brass,1)
         B(s*w*.46,.781,0,.089,.093,2.68,light,2)
         image('store2',0,.485,s*1.311,1.246,.399,s>0?0:PI)
       }
       B(0,1.443,0,w-.106,.024,2.591,0x668197,9)
       const flavors=[0xe2ce81,0x67382c,0xf299ab,0xe1b66a,0xafc779,0xc46278,
         0x78443a,0xecd8c1,0x9cb25e,0xea873f,0xb4d5bf,0xe8b1c9]
       for(let j=0;j<12;j++){
         const x=j<6?.362:-.131,z=j%6*.399-.997,y=.967
         B(x,.923,z,.434,.055,.379,metal,1)
         const c=flavors[j],h=.246+.057*sin(j*4.17)
         let last=arc(x,y,z,.162,0,TAU,7)
         for(let row=1;row<=5;row++){
           const q=row*.2,t=q*h
           const next=arc(x+.016*sin(q*13.91),y+t,z+.019*cos(q*14.4),.184*(1-q*q*.984),0,TAU,7)
           join(last,next,c);last=next
         }
         R(x+.113,1.041,z,x+.119,1.277,z,.009,metal,1,5)
         R(x+.111,1.262,z,x+.135,1.262,z,.047,ivory,7,7)
       }
       R(-.511,.963,-.984,-.511,1.555,-.984,.057,0xe7ad72,7,6)
       for(let j=0;j<3;j++){
         const z=j*.341+.313
         R(-.554,1.448,z,-.554,1.724+(.1*j),z,.11,j%2?mint:pink,7,7)
         for(let u=0;u<4;u++)R(-.554,1.476+u*.051,z,-.554,1.49+u*.051,z,.119,ivory,1,7)
       }
     }else{
       B(.192,.314,.016,.711,.579,2.568,forest,7)
       B(.164,.646,.011,.729,.156,2.627,mint,6)
       B(.528,.962,.014,.142,.856,2.617,mint,6)
       for(let s of S){
         const z=s*.748
         R(-.421,.011,z,-.421,.154,z,.274,bronze,1,8)
         R(-.419,.143,z,-.419,.769,z,.052,brass,1,6)
         R(-.421,.758,z,-.421,.832,z,.397,0xe7ceae,4,12)
         R(-.391,.833,z,-.391,.973,z,.066,s>0?mint:pink,7,6)
         R(-.391,.974,z,-.391,.993,z,.076,ivory,7,6)
       }
     }
   }
   function counter(p){
     const i=p.variant,a=stores[i][3],w=p.w
     G(p.x,ground,p.z,p.a,()=>{
       if(i===2){gelato(w,(p.x-shopX)*shopC-(p.z-shopZ)*shopS<(stores[i][0]+stores[i][1])*.5);return}
       B(0,.071,0,w-.123,.142,2.398,iron,7)
       B(0,.451,0,w,.694,2.649,base[i],i===1?5:7)
       B(0,.806,0,w+.037,.08,2.672,i===3?pearl:ivory,4)
       for(let side of S){
         B(0,.526,side*1.336,w-.177,.481,.039,coffer[i],7)
         image('store'+i,0,.531,side*1.366,min(w*.788,1.711),.348,side>0?0:PI)
       }
       if(i===0){
         const n=3
         for(let sign of S){
           B(sign*(w*.5-.026),1.136,0,.041,.62,2.592,pane,9)
           B(0,1.141,sign*1.281,w-.084,.608,.044,pane,9)
           B(0,.853,sign*1.244,w-.063,.031,.062,light,2)
         }
         B(0,1.451,0,w,.024,2.587,pane,9)
         for(let row=0;row<3;row++)for(let j=0;j<n;j++){
           const x=(j-(n-1)*.5)*.453,z=(row-1)*.742,y=1.002+row*.06
           const c=[ruby,blue,0xe6d161,teal,0xe78736,jet][(j*2+row)%6]
           B(x,(y+.761)*.5,z-.022,.199,y-.781,.212,ivory,7)
           B(x,y,z+.088,.073,.271,.032,c,1)
           R(x,y+.009,z+.067,x,y+.009,z+.139,.073,c,1,9)
           R(x,y+.009,z+.133,x,y+.009,z+.149,.058,pearl,7,9)
           B(x+.011,y+.022,z+.153,.014,.057,.009,jet,1,0,0,-.572)
         }
       }else if(i===1){
         for(let j=-1;j<=1;j++)for(let row=0;row<3;row++)for(let m=0;m<4;m++){
           const c=[0x384b69,0x798695,0x313337,0x152c56][(j+2+row)%4]
           const x=j*.797+.014*cos(m+j),z=(row-1)*.731
           B(x,.899+.087*m,z,.648,.096,.557,c,6,m*.024)
           if(m===3)B(x+.17,1.216,z,.173,.016,.103,0xb58a5c,5)
         }
       }else if(i===3){
         for(let row=-1;row<=1;row++){
           const z=row*.686
           B(0,.912,z,w*.791,.143,.523,jet,7)
           for(let j=-3;j<=3;j++){
             const x=j*.223
             const c=[0xbc2634,0xeb764a,0x9e6c61,0xcd7071,0xbe8398,0x732055,0x9d3b3d][j+3]
             B(x,1.068,z,.141,.203,.108,c,7)
             B(x,1.201,z,.121,.082,.091,blackLabel,7)
             B(x,1.075,z+.06,.078,.048,.012,ivory,1)
           }
         }
       }else{
         for(let j=-1;j<=1;j++)for(let d of S){
           const x=d*w*.211,z=j*.724
           B(x,.879,z,.298,.077,.278,whiteCase,1)
           B(x,.991,z,.091,.237,.068,ink)
           B(x,1.146,z+.023,.214,.344,.042,iron,1,0,-.183)
           image('ad4',x,1.146,z+.049,.196,.301,0,11,-.183)
         }
       }
     })
   }
   const whiteCase=0xcec8bc,blackLabel=0x1e1a20
   // Separate small phases keep dense shelves out of a single frame.
   G(shopX,0,shopZ,shopA,()=>{
     street.B(0,ground-.104,1.269,59.173,.194,2.712,0x988e83,20)
     k.phases(...stores.map((v,i)=>function showroom(){shop(i)}))
   })
   k.phases(corners,display,house)
   if(near)k.phases(...s.props[0].map(p=>function merchandise(){counter(p)}))
 }
 // West theatre arcade with columns on the service side. The doors
 // from both streets lead to the footbridge and the stage escalators.
 // Independent channel letters on the north perforated metal grille.
 // Each ink face, rolled silver lip and navy return can be seen from the
 // sidewalk. The same outlines serve at the two short ends of the sign.
 function theatreLetters(t,x,y,z,w,h,d){
    const {mesh,T}=t
    const oval=(a,b,u,v,n,from=0,to=TAU)=>Array.from({length:n},(_,j)=>{
       const q=from+(to-from)*j/n
       return [a+u*cos(q),b+v*sin(q)]
    })
    const form={
       M:[88,[[0,0],[0,100],[18,100],[44,40],[70,100],[88,100],[88,0],[72,0],[72,66],[50,15],[38,15],[16,66],[16,0]]],
       A:[87,[[0,0],[36,100],[51,100],[87,0],[69,0],[61,23],[26,23],[18,0]],[[31,38],[43,77],[56,38]]],
       R:[77,[[0,0],[0,100],[40,100],[55,98],[65,92],[71,83],[74,73],[72,59],[66,50],[56,44],[75,0],[57,0],[39,41],[17,41],[17,0]],
             [[17,55],[17,85],[39,85],[49,83],[54,78],[56,71],[55,63],[51,58],[42,55]]],
       Q:[94,[[54,1],[71,-12],[92,-12],[70,9],...oval(44,50,44,50,22,-.86,4.914)],oval(44,50,26,35,20)],
       U:[78,[[0,100],...oval(39,37,39,37,12,PI),[78,37],[78,100],[61,100],...oval(39,37,22,22,10,TAU,PI),[17,37],[17,100]]],
       I:[17,[[0,0],[0,100],[17,100],[17,0]]],
       S:[77,[[0,16],[11,28],[19,21],[30,16],[45,15],[55,18],[59,24],[58,32],[53,37],[42,41],[25,46],[14,51],
              [6,59],[4,68],[6,83],[12,91],[22,97],[35,100],[49,99],[60,96],[73,87],[63,75],[52,82],[39,85],
              [29,84],[22,79],[21,72],[25,65],[39,59],[57,54],[68,48],[75,39],[77,29],[75,17],[69,10],[59,4],[45,0],[29,0],[14,5]]],
       T:[75,[[0,85],[0,100],[75,100],[75,85],[46,85],[46,0],[29,0],[29,85]]],
       H:[79,[[0,0],[0,100],[17,100],[17,59],[62,59],[62,100],[79,100],[79,0],[62,0],[62,44],[17,44],[17,0]]],
       E:[66,[[0,0],[0,100],[66,100],[66,85],[17,85],[17,59],[61,59],[61,44],[17,44],[17,15],[66,15],[66,0]]],
       ' ':[34]
    }
    const label='MARQUIS THEATRE',gap=11
    const scale=w/([...label].reduce((s,c)=>s+form[c][0]+gap,0)-gap)
    const ink=[],trim=[],wall=[],ip=[],it=[],iw=[]
    function quad(P,I,a,b,c,d){
       const k=P.length/3
       P.push(...a,...b,...c,...d);I.push(k,k+1,k+2,k+2,k+3,k)
    }
    let u=x-w*.5
    for(let ch of label){
       const [width,...rings]=form[ch]
       if(!rings.length){u+=scale*(width+gap);continue}
       const outlines=rings.map(list=>list.map(([a,b])=>new T.Vector2(u+scale*a,y+(b*.01-.5)*h)))
       const base=ink.length/3
       for(const ring of outlines)for(const p of ring)ink.push(p.x,p.y,z+d)
       for(let tri of T.ShapeUtils.triangulateShape(outlines[0],outlines.slice(1)))ip.push(...tri.map(k=>k+base))
       for(let i=0;i<outlines.length;i++){
          const ring=outlines[i],n=ring.length
          const clockwise=T.ShapeUtils.area(ring)<0
          if(clockwise===(i===0))ring.reverse()
          const normals=ring.map((a,j)=>{
             const b=ring[(j+1)%n]
             return new T.Vector2(b.y-a.y,a.x-b.x).normalize()
          })
          const lip=ring.map((a,j)=>{
             const b=normals[(j+n-1)%n],c=normals[j]
             const s=h*.0148/max(.496,1+b.dot(c))
             return [a.x+s*(b.x+c.x),a.y+s*(b.y+c.y),z+d-.012*h]
          })
          for(let j=0;j<n;j++){
             const k=(j+1)%n,a=ring[j],b=ring[k],A=lip[j],B=lip[k]
             quad(trim,it,A,B,[b.x,b.y,z+d],[a.x,a.y,z+d])
             quad(wall,iw,[A[0],A[1],z],[B[0],B[1],z],B,A)
          }
       }
       u+=(width+gap)*scale
    }
    mesh(wall,iw,0x172333,7)
    mesh(trim,it,0xbac8de,2)
    mesh(ink,ip,0x123771,2)
 }
 function northPanels(t){
    const {B,image,G,trim,near}=t,base=11.463
    // West two bays over the ticket arcade and their eastern return
    // over the drive have different materials, heights and grid widths.
    G(base,0,0,0,()=>{
       const w=22.776,W=w/10
       B(0,9.969,.377,w,6.661,.386,0x534e48,17)
       for(let j=-5;j<5;j++){
          const x=(j+.5)*W
          B(x,9.758,.651,W-.024,6.102,.315,0x686c71,17)
          B(x-W*.5+.022,9.721,.828,.077,6.189,.093,0x888b91,1)
          if(near){
             for(let i=0;i<6;i++)B(x,7.116+i*.984,.815,W-.167,.016,.046,0x4b4e54)
          }
       }
       for(let y of [6.756,8.753,10.711,12.796])B(0,y,.833,w,.064,.11,steel,1)
       theatreLetters(t,-.261,11.627,.864,20.684,1.559,.381)
       t.k.night?.panel(0,11.541,1.307,20.466,1.459,0x547de4)
       if(!near)return
       for(let j=-4;j<=4;j++){
          const x=j*W
          B(x,6.613,.564,.198,.134,.57,iron,7)
          B(x,6.529,.718,.128,.071,.118,pearl,2)
       }
    })
    G(-11.442,0,0,0,()=>{
       B(0,10.127,.266,22.674,6.781,.257,0x716758,17)
       const W=3.172
       for(let j=-3;j<=3;j++){
          const x=W*j
          B(x,10.466,.415,3.037,4.983,.206,0x2b2627,7)
          B(x,10.74,.602,2.896,4.228,.024,0x5c748f,9)
          B(x,9.586,.658,3.073,.073,.136,steel,1)
          if(near){
             B(x,11.911,.538,1.455,.296,.041,pearl,2)
             B(x+.773,10.387,.594,.106,4.56,.279,iron,1)
          }
       }
       B(0,12.976,.443,22.541,.214,.733,0x948b80,15)
    })
 }
 // At 46th Street the blade is the end of the reader itself. Its
 // perforated light band wraps the corner over a satin metal soffit.
 function northReader(t){
    const {B,image,G,trim,near,R,k}=t,alloy=0xbab6ac,ivory=0xd0ccc1
    B(0,10.183,-.093,16.038,7.411,.581,0x807465,17)
    B(0,9.698,.173,16.072,.292,.428,0x62574e,15)
    B(0,5.946,1.371,16.212,1.113,3.204,alloy,1)
    B(0,7.718,2.767,16.146,2.452,.381,iron,7)
    B(0,6.501,2.932,16.218,.137,.344,steel,1)
    image('reader',0,7.733,2.985,15.974,2.276,0,13)
    trim(0,7.719,2.931,16.163,2.452,jet,7,.077,.189)
    k.night?.panel(0,7.721,3.039,15.987,2.276,0xe65939)
    B(0,5.394,2.923,16.269,.117,.351,ivory,1)
    for(let j=0;j<6;j++)image('dots',(j-2.5)*2.703,5.931,2.996,2.699,.971,0,11)
    for(let s of S)G(s*8.097,0,1.537,s*H,()=>{
       B(0,7.711,0,2.917,2.441,.134,ink,7)
       image('blade',0,7.731,.092,2.822,2.283,0,13)
       trim(0,7.708,.067,2.985,2.436,jet,7,.066,.111)
       B(0,5.932,.013,3.012,1.074,.115,ivory,2)
       if(near)theatreLetters(t,.025,5.961,.082,2.666,.234,.069)
       else image('marquis',0,5.932,.089,2.701,.517)
    })
    for(let s of S)B(s*7.936,3.37,.077,.256,6.57,.466,0x675e52,15)
    B(-4.738,4.228,.431,4.172,1.474,.471,jet,7)
    image('direction',-4.736,4.23,.684,3.975,1.386,0,11)
    if(!near)return
    for(let s of S){
       B(-4.737+s*1.764,5.123,.327,.086,.682,.145,steel,1)
       R(s*6.996,8.922,2.776,s*6.996,10.116,.295,.039,steel,1,6)
    }
    for(let j=-6;j<=6;j++){
       const x=j*1.237
       B(x,5.321,1.436,1.221,.102,2.896,0xa59b87,1)
       for(let q=0;q<3;q++){
          const z=.461+q*.917
          R(x,5.228,z,x,5.288,z,.137,steel,1,8)
          R(x,5.209,z,x,5.261,z,.096,pearl,2,8)
       }
    }
    B(0,10.834,.202,14.192,1.143,.161,0x493f38,17)
    for(let j=-6;j<=6;j++)B(j*1.056,10.807,.303,.092,1.074,.155,steel,1)
 }
 function return46(t,d){
    // Daylit clerestories behind both street signs. A real recess is
    // unavailable at the upper mass, so bring the deep precast surround
    // forward of the glazed wall and build a return on all four edges.
    const {B,G,near}=t
    G(0,0,d>0?30.186:-29.342,d>0?0:PI,()=>{
       for(let [u,count] of d>0?[[.138,8],[23.984,3]]:[[1.331,8],[22.401,4]]){
          const w=count*2.356
          B(u,20.824,.363,w+.251,10.249,.392,0x675b50,15)
          B(u,20.851,.608,w-.249,9.578,.237,0x252835,7)
          for(let j=0;j<count;j++){
             const x=u+(j+.5-.5*count)*2.356
             B(x,20.819,.883,2.312,9.232,.051,0x637987,9)
             B(x+1.149,20.818,.888,.144,9.507,.182,0x373535,1)
             if(near){
                B(x,22.137,.773,1.413,.291,.054,j%5===2?0x8b7e69:0xffcb82,j%5===2?7:2)
                B(x,18.641,.783,.827,.187,.031,j%3===1?0xe8d5ab:0x77766a,2)
             }
          }
          for(let s of S){
             B(u+s*w*.5,20.742,.889,.649,10.652,1.381,0x918676,15)
             B(u,20.711+s*5.051,.973,w+.154,.837,1.284,0x8f8270,15,0,s*-.349)
          }
          B(u,20.697,.931,w-.45,.171,.217,iron,1)
          for(let s of S)B(u,20.713+s*2.216,.921,w-.371,.105,.179,0x403835,1)
       }
    })
 }
 // Shop return facing the street. The counters are inward-facing and
 // leave a shallow strip between their back walls and the public glass.
 // Fit the displays into that strip respecting the existing mullion grid.
 function streetCases(t,d,z){
    if(!t.near)return
    const {B,G,trim,image,R,O,profile,k}=t
    const coffee=d>0,left=coffee?-14.339:-8.479,right=coffee?.909:glassX
    const w=(right-left)/ceil((right-left)/1.865)
    const n=coffee?7:6,wood=coffee?0x60432a:0x333647,border=coffee?0x9c783e:0x9098a4
    for(let j=1;j<=n;j++)G(left+(j+.5)*w,0,z,coffee?0:PI,()=>{
       const panel=coffee?(j===2?'roast':j===4?'coffee':j===6?'espresso':''):
          (j===1?'storm':j===3?'willCall':j===4?'direction':j===6?'storm':'')
       B(0,2.849,-.928,w-.031,5.614,.142,wood,coffee?5:7)
       B(0,.573,-.409,w-.059,1.014,.753,coffee?0x875639:0x494a53,coffee?5:1)
       B(0,1.061,-.394,w-.018,.092,.729,border,1)
       B(0,3.412,-.438,w-.019,.172,.822,border,1)
       B(0,3.283,-.419,w-.494,.049,.134,light,2)
       for(let x of [-.559,.559]){
          B(x,4.491,-.821,.108,2.159,.128,bronze,1)
          if(x<0&&j%2||x>0&&j%2===0)continue
          R(x,4.608,-.451,x,5.617,-.451,.013,jet,7,6)
          profile(x,4.521,-.451,.159,.307,.159,bronze,1,8,2)
          O(x,4.528,-.451,.107,.102,.107,light,2)
       }
       if(panel){
          const height=panel==='storm'?2.069:panel==='coffee'?.819:1.411
          B(0,2.126,-.557,w-.281,height+.13,.188,jet,7)
          image(panel,0,2.129,-.449,w-.377,height,0,coffee?10:11)
          trim(0,2.134,-.466,w-.26,height+.119,border,1,.061,.089)
          if(j===4)k.night?.panel(0,2.193,.064,w-.327,height,coffee?0x68b88c:0x7d97de)
          if(height>1.6)return
          for(let u of S)B(u*.446,1.327,-.581,.071,.567,.097,border,1)
          return
       }
       for(let s of S)B(s*.552,2.212,-.696,.076,2.387,.119,border,1)
       if(coffee){
          for(let q=0;q<3;q++){
             const y=1.155+q*.561
             B(0,y,-.493,w-.231,.068,.556,0xb68659,5)
             B(0,y-.013,-.202,w-.253,.041,.039,bronze,1)
             for(let i=-2;i<=2;i++){
                const x=i*.246
                if(q===2){
                   profile(x,y+.033,-.427,.086,.185,.086,i===0?ruby:pearl,7,7,4)
                   R(x,y+.084,-.428,x,y+.167,-.428,.093,0x196049,7,7)
                   continue
                }
                B(x,y+.219,-.414,.186,.356,.146,[0x835334,0x0e4c38,0xa88351][(i+q+j+3)%3],5)
                B(x,y+.405,-.412,.205,.032,.111,0xb98552,1)
                B(x,y+.178,-.326,.116,.174,.026,ivory,7)
             }
          }
       }else{
          // Programs under the poster cases. The uplight bounces off
          // the sleeve rather than another surface across the glass.
          for(let q=0;q<3;q++){
             const y=1.149+q*.632
             B(0,y,-.434,w-.288,.102,.479,jet,7)
             for(let i=-1;i<=1;i++){
                const u=i*.386
                B(u,y+.28,-.441,.353,.465,.093,brass,1,0,-.112)
                image((i+j+q)%2?'storm':'city1',u,y+.283,-.373,.327,.428,0,10,-.112)
             }
             B(0,y+.064,-.175,w-.341,.097,.027,border,1)
          }
       }
    })
 }
 function arrival(t,ext,s){
   const {k,G,B,O,R,P,plate,image,trim,sheet,edge,band,near,pipe}=t
   const ash=0xa79682,honey=0xffbc4d,white=0xebdfcf
   function porte(){
     for(let [v,d] of [[-30.111,1.991],[30.925,1.591]])
       B(-22.519,ground-.109,v,15.979,.183,d,0xa39586,4)
     B(-27.733,ground-.163,.417,5.863,.326,59.496,0x766d63,4)
     B(-19.432,ground-.157,.447,10.739,.314,59.429,0xac9b8a,4)
     B(poleX,.096,.434,.227,.194,59.525,0xc8bcb0,4)
     B(-28.44,ground+.012,.444,.098,.019,59.188,0xc5b89b)
     B(-29.888,ground+.009,.422,1.011,.021,59.259,0xb7aba4,4)
     for(let j=-3;j<=3;j++){
       const z=j*9.51
       R(poleX,ground+.01,z,poleX,6.561,z,.481,ash,4,near?22:10)
       for(let y of [.153,.338,6.414])band(poleX,y,z,.529,.099,bronze,1,16)
       if(near){
         for(let y of [1.799,3.237,4.683])band(poleX,y,z,.484,.013,0x6e584b,0,16)
         if(abs(j)%3!==1){
           G(poleX,2.394,z,H,()=>{
             B(0,0,.467,.612,.773,.109,jet)
             image('mark',0,.19,.536,.549,.219)
             image(j>0?'north':'south',0,-.103,.539,.511,.15)
           })
         }
       }
     }
     G(-30.493,0,.391,H,()=>{
       B(0,3.297,0,59.449,6.497,.164,0x50443f,4)
       B(0,.491,.193,59.462,.891,.248,0x846d58,4)
       for(let j=-3;j<=3;j++){
         const x=j*8.434
         B(x,3.091,.092,8.297,4.724,.109,j%2?0x42322d:0x3c3431,5)
         B(x,5.687,.288,8.361,.078,.231,bronze,1)
         if(j%2){
           image(j===-3?'blade':j===-1?'city1':j===1?'screen':'bridge',x,3.091,.162,7.752,4.233,0,10)
           trim(x,3.091,.148,7.846,4.313,brass,1,.047,.079)
         }else{
           image(j?'drive':'entry',x,3.143,.163,5.24,.841)
           if(near)for(let u of S)B(x+u*3.783,3.062,.191,.029,3.824,.071,honey,2)
         }
       }
     })
     // The glazed side of the court faces an interior wall lined in
     // amber. An opening across the middle leads directly to the lifts.
     for(let side of S){
       const end=cz+side*10.532
       const length=abs(end-cz)-1.417,z=end-side*length*.5
       B(-14.279,3.312,z,.09,6.614,length,0x638298,9)
       B(-14.236,.269,z,.183,.448,length,iron,1)
       B(-14.254,4.222,z,.208,.214,length,brass,1)
       B(-14.227,6.119,z,.247,.786,length,0xb49468,1)
       const n=ceil(length/2.186)
       for(let j=0;j<=n;j++){
         const v=end-side*j*length/n
         B(-14.274,3.106,v,.277,6.084,.082,0x776149,1)
         if(near&&j%3===1){
           B(-14.446,2.351,v,.165,4.614,.434,0x645344,4)
           B(-14.541,2.38,v,.052,2.513,.078,light,2)
         }
       }
       // Slab edges of the service wings return against the elevator well.
       P(-14.038,3.358,z,.997*length,6.741,0x71432a,5,-H)
       if(near){
         for(let j=0;j<3;j++){
           const v=cz+side*(2.74+j*3.337)
           B(-14.096,3.118,v,.053,5.286,1.837,j%2?0xaa6928:0x873026,5)
           B(-14.147,3.096,v,.081,5.694,.021,honey,2)
         }
       }
     }
     const z=cz
     B(-14.766,4.796,z,.92,1.113,8.117,jet,7)
     image('drive',-15.249,4.841,z,7.49,.832,-H)
     B(-14.836,4.141,z,1.287,.171,8.267,brass,1)
     for(let side of S){
       B(-14.199,2.182,z+side*1.453,.589,4.301,.219,bronze,1)
       B(-14.521,2.137,z+side*1.469,.094,4.083,.033,honey,2)
       B(-14.59,2.157,z+side*2.118,.117,4.164,1.139,pane,9)
       B(-14.646,1.634,z+side*1.851,.094,1.205,.042,silver,1)
     }
   }
   function ceiling(){
     const cut=square(rampX-1.814,rampZ-.251,rampX+1.814,rampEnd+.163)
     plate(square(-30.483,-29.425,-14.051,30.293),6.644,0xd4c9ba,0,[cut])
     for(let j=-8;j<=8;j++){
       const z=j*3.462
       B(-27.667,6.477,z,5.402,.264,3.249,0x83664c,5)
       if(j%3===0){
         B(-27.667,6.343,z,5.142,.081,3.008,white,2)
         if(near){
           for(let i=-5;i<=5;i++)B(-27.667+i*.441,6.294,z,.037,.073,2.994,0x593f30,1)
           for(let i=-2;i<=2;i++)B(-27.666,6.291,z+i*.516,5.131,.071,.033,0x5b4133,1)
         }
       }else{
         B(-27.672,6.339,z,5.151,.061,2.946,ivory)
         R(-27.666,6.107,z,-27.666,6.338,z,1.11,bronze,1,16)
         R(-27.663,6.056,z,-27.663,6.147,z,1.047,0xffbc4f,2,16)
         if(near){
           B(-27.663,6.035,z,.076,.058,2.096,bronze,1)
           B(-27.662,6.031,z,2.094,.039,.069,bronze,1)
         }
       }
       for(let x of [-22.376,-20.309,-17.282,-15.107]){
         if(j<=-3&&j>=-7&&x> -19.43)continue
         R(x,6.393,z,x,6.68,z,.164,0x827164,1,6)
         R(x,6.369,z,x,6.423,z,.129,pearl,2,6)
       }
     }
     for(let x of [-30.262,-25.163,-23.731,-19.698]){
       B(x,6.415,.428,.136,.46,59.327,0xbbad9b)
       B(x,6.183,.431,.064,.034,59.215,light,2)
     }
   }
   function marquee(){
     const {B,R,image,trim}=ext
     for(let side of S){
       const z=side>0?30.162:-29.361
       G(-22.402,0,z,side>0?0:PI,()=>{
         if(side<0)return northReader(ext)
         B(.029,6.773,.838,16.022,.513,2.253,0x492f29,1)
         for(let y of [5.888,7.563])B(0,y,1.089,16.213,.227,2.181,0x886747,1)
         B(0,6.827,1.849,16.082,1.618,.417,0x181921,7)
         image('drive',-.047,6.8,2.082,11.841,1.182)
         for(let s of S){
            B(s*6.839,6.798,2.097,.766,.835,.101,0x38151c,7)
            for(let t of S){
               const x=s*6.839+t*.282
               B(x,6.78,2.203,.11,.826,.119,0xca2937,2)
               B(s*6.839+t*.143,6.862,2.193+t*.009,.111,.675,.133,0xca2937,2,0,0,t*-.417)
            }
            B(s*7.971,6.801,1.045,.125,1.568,2.102,iron,7)
            image('mark',s*8.049,6.791,1.055,1.933,.911,s*H,11)
         }
         B(0,5.768,1.718,16.226,.084,.341,light,2)
         B(0,10.697,-.078,15.973,6.211,.379,0x74655a,15)
         image('mark',.17,10.482,.139,10.674,3.859)
         trim(.171,10.481,.143,10.841,4.042,brass,1,.082,.116)
         image('south',0,4.969,1.072,4.471,.644)
         B(0,4.952,.998,4.612,.751,.111,ink,7)
         for(let x of [-7.941,7.92])B(x,3.414,.054,.289,6.801,.517,0x645b57,15)
         if(!near)return
         for(let s of S)R(s*1.741,5.249,.988,s*1.741,5.987,.988,.028,steel,1,6)
         for(let j=0;j<18;j++){
            const x=(j-8.5)*.887
            B(x,5.741,.817,.867,.123,1.463,0x997151,5)
            R(x,5.646,1.133,x,5.714,1.133,.146,brass,1,7)
            R(x,5.629,1.133,x,5.667,1.133,.119,light,2,7)
         }
         k.night?.panel(0,6.796,2.115,11.617,1.178,0xffddba)
       })
     }
   }
   function escalators(){
     const n=treadCount,w=rampWidth-.112,d=treadLength,h=(mezz-ground)/n
     G(rampX,ground,rampZ,0,()=>{
       const rise=mezz-ground,length=rampEnd-rampZ,m=hypot(length,rise)
       const theta=-atan2(rise,length)
       B(0,rise*.5-.438,length*.5,w+.181,.574,m+.204,0x55565b,7,0,theta)
       for(let side of S)for(let j=0;j<n;j++){
         const y=(j+.5)*h,z=(j+.5)*d,x=side*w*.25,f=side<0?22:23
         B(x,y-h*.677,z,w*.5-.052,h*1.372,d+.005,iron,f)
         B(x,y-.006,z-d*.423,w*.5-.079,.024,.042,0xe9b948,f+2)
       }
       for(let i=-1;i<=1;i++){
         const x=i*w*.5
         B(x,rise*.5+.514,length*.5,.084,1.078,m+.043,0x6a8083,9,0,theta)
         B(x,rise*.5+.13,length*.5,.221,.228,m+.234,steel,1,0,theta)
         B(x,rise*.5+.987,length*.5,.152,.079,m+.201,jet,0,0,theta)
         B(x,rise*.5+.941,length*.5,.138,.026,m+.116,light,2,0,theta)
         for(let side of S){
           const z=side>0?length:0,y=side>0?rise:0
           B(x,y+.453,z,.139,.957,.341,steel,1)
           B(x,y+.963,z,.169,.124,.356,jet)
         }
       }
       for(let z of [-.264,length+.297]){
         const y=z<0?.016:rise+.017
         B(0,y,z,w+.22,.027,.539,steel,1)
         if(near)for(let j=-5;j<=5;j++)B(0,y+.018,z+j*.041,w,.013,.014,iron)
       }
     })
   }
   function lounge3(){
     const c=0x442c31
     const [u,v,U,V]=[-30.448,-29.299,15.019,30.124]
     const cut=[square(cx-10.371,cz-10.371,cx+10.371,cz+10.371),
       square(rampX-1.773,rampZ-.163,rampX+1.773,rampEnd+.117)]
     // The escalator and the west edge of the lift opening are close
     // at only one corner. Use a single outline for the joined void.
     const hole=[cut[1][0],cut[1][1],[cut[1][1][0],cut[0][0][1]],cut[0][1],cut[0][2],cut[0][3],
       [cut[0][0][0],cut[1][3][1]],cut[1][3]]
     plate(square(u,v,U,V),mezz,c,3,[hole])
     for(let side of S){
       const z=side>0?V-.444:v+.536
       B(-7.727,10.121,z,45.491,6.566,.214,0x723b2b,5)
       B(-7.706,7.096,z-side*.137,45.329,.217,.128,brass,1)
       image(side>0?'south':'north',-5.241,9.164,z-side*.289,5.7,1.139,side>0?PI:0)
       const x=side>0?14.613:-30.279
       G(x,mezz,.164,-side*H,()=>{
         B(0,3.048,0,58.317,6.462,.166,0x764c37,5)
         B(0,4.962,.114,58.294,1.061,.129,0x401c19,6)
         B(0,4.318,.173,58.312,.063,.117,gold,2)
         B(0,.137,.156,58.304,.289,.147,brass,1)
         for(let j=-4;j<=4;j++){
           const a=6.476*j
           if(j%2){
             image('screen',a,2.174,.114,4.481,2.693)
             trim(a,2.173,.123,4.627,2.819,brass,1,.076,.092)
           }else{
             B(a,1.751,.138,4.517,3.522,.241,mahogany,5)
             for(let d of S){
               const x=a+d*1.112
               trim(x,1.721,.289,2.197,3.416,brass,1,.067,.084)
               B(x,2.184,.287,1.822,1.931,.09,0x301823,7)
               B(a+d*.319,1.022,.394,.044,.792,.076,brass,1)
             }
             image('marquis',a,3.876,.221,4.786,.68)
           }
         }
       })
     }
     for(let j=-2;j<=2;j++){
       const x=-22.552+7.783*(j+1)
       if(x<u||x>U||abs(x-cx)<10.844)continue
       B(x,13.036,.113,.148,.277,58.611,bronze,1)
       B(x,12.913,.083,.031,.048,58.622,light,2)
     }
     // Rails on the landing follow the exact void; leave the two
     // walking widths and the west lobby bridge open.
     for(let x of [rampX-1.797,rampX+1.811])guard(t,x,rampZ-.201,x,rampEnd-.206,mezz)
     guard(t,rampX-1.789,rampZ-.256,rampX+1.736,rampZ-.256,mezz)
     bridgeGuard(t,10.37,mezz)
   }
   if(!near){
     // Only the daylight end of this tunnel is visible from an adjacent
     // avenue. Keep a true opening, canopies and columns at city range.
     k.phases(marquee,function arcade(){
       B(-22.348,.018,.413,16.211,.06,59.481,ash,4)
       B(-22.396,6.569,.427,16.324,.217,59.534,ivory)
       B(-14.237,3.314,.377,.191,6.551,59.346,bronze,1)
       for(let j=-3;j<=3;j++)R(poleX,ground,j*9.51,poleX,6.612,j*9.51,.48,ash,4,7)
     })
     return
   }
   k.phases(porte,ceiling,marquee,escalators,lounge3)
 }
 function guard(t,x,z,X,Z,h){
   const {edge,B,P,near}=t
   edge(x,z,X,Z,w=>{
     P(0,h+.613,0,w,1.149,0x547684,9)
     B(0,h+.117,0,w,.213,.124,0x4a4848,1)
     B(0,h+1.171,0,w,.059,.081,0x917559,1)
     if(near){
       const n=ceil(w/2.883)
       for(let i=0;i<n;i++)B((i/n-.5)*w,h+.611,.011,.042,1.099,.063,steel,1)
     }
   })
 }
 function bridgeGuard(t,r,y,end=cx+r){
   const x=cx-r
   for(let dir of S){
     const z=cz+dir*r
     guard(t,x,z,end,z,y)
     guard(t,x,cz+dir*1.461,x,z,y)
   }
   guard(t,end,cz-r,end,cz+r,y)
 }
 // Twelve express cars around Portman's cylindrical shaft. The visitor
 // uses the eastern car with a clear outlook along the atrium. Other cars
 // move in the vertex program and share one batch with the shaft.
 function elevator(t,car){
   const {k,G,B,P,R,band,sheet,trim,image,near,plate,pipe,hoop,join}=t
   const rail=0x473d3a,buff=0xbfaf95,sand=0xd1bfac,panel=0xcfd5d7
   const angles=[0,-.522,.439,-1.054,.878,-1.58,1.317,-2.109,1.756,-2.636,2.195,2.634]
   // The western slot stays clear of the footbridge. Cover it only
   // between occupied levels. Short lintels also close the east door.
   function tower(){
     for(let sign of S){
       const x=cx+sign*6.406
       const a=sign>0?.209:.234,b=sign>0?.234:.209
       const low=(sign>0?H:-H)+a,high=(sign>0?3*H:H)-b
       band(cx,-.106,cz,coreR,168.36,0x19181b,7,24,low,high)
       for(let i=0;i<levels.length;i++){
         const y=levels[i],h=(levels[i+1]??168.19)-y-2.907
         B(x,y+2.891+h*.5,cz,.372,h+.057,3.31,0x302e31,7)
       }
     }
     for(let [j,a] of angles.entries()){
       const theta=H+a
       G(cx,0,cz,theta,()=>{
         if(j!==0)B(0,83.947,6.689,1.609,168.142,.13,0x131216,7)
         for(let dir of S){
           B(dir*1.256,83.921,6.752,.208,168.138,.456,0x483c36,1)
           B(dir*1.337,83.931,7.149,.116,168.229,.381,0x958576,1)
           B(dir*1.226,83.956,7.346,.044,168.269,.061,silver,1)
           if(near)B(dir*1.193,83.941,6.99,.036,168.136,.039,0x8f8277,1)
         }
       })
       const b=angles.slice().sort((x,y)=>x-y),i=b.indexOf(a),end=b[(i+1)%b.length]
       const arc=(end-a+TAU)%TAU
       if(arc>.597)continue
       const theta2=theta+arc*.5
       G(cx,0,cz,theta2,()=>{
         const width=arc*7.215-2.488
         B(0,83.964,7.017,width,168.42,1.407,buff,15)
         B(0,83.977,7.732,width-.127,168.37,.239,sand,15)
         if(near)for(let side of S)
           B(side*(width*.5-.176),83.993,7.859,.043,168.268,.083,brass,1)
       })
     }
     // The lower meeting floors have narrower voids. Dim wall washers
     // behind each rim pass the rider before the atrium opens overhead.
     for(let dir of S){
       const x=cx+dir*10.589,z=cz+dir*10.569
       B(cx,22.551,z,21.141,18.762,.138,0x514038,17)
       B(x,22.542,cz,.193,18.749,21.07,0x53423e,17)
       for(let i=0;i<4;i++){
         const y=13.217+i*4.637
         B(cx,y,z-dir*.102,21.079,.689,.184,iron,1)
         B(cx,y+.291,z-dir*.262,20.879,.063,.173,light,2)
         B(x-dir*.131,y+.005,cz,.249,.693,20.834,iron,1)
         B(x-dir*.288,y+.277,cz,.072,.063,20.746,light,2)
       }
     }
     plate(square(cx-10.66,cz-10.649,cx+10.645,cz+10.618),-.105,jet)
   }
   function station(i){
     const y=levels[i],r=i===0?9.342:i===1?10.371:i>3?10.428:11.716
     G(cx,y,cz,0,()=>{
       // Floors without an atrium outlook have a landing identification
       // panel just beyond the curved glass front of the car.
       if(i===0||i>=4){
         const x=i===0?10.406:10.207
         G(x,0,0,-H,()=>{
           B(0,1.795,0,3.724,2.441,.093,0x2e2725,7)
           trim(0,1.795,.067,3.681,2.393,brass,1,.066,.093)
           image(i?'view':'mark',0,2.124,.061,3.277,.994)
           image(i===5?'bar':i?'dining':'entry',0,1.435,.062,2.966,.351)
           image('exit',0,.975,.063,2.028,.326)
         })
       }
       const granite=i>3?0x694234:0xb1a492
       const floor=i===1?0x564038:i>3?0x9f704e:0xcfc3ad
       // A flush, solid bridge on the west and a separate threshold on
       // the east leave the public car free to rise past the landings.
       plate(around(0,0,6.537,48),0,floor,i===1?3:i>3?5:4)
       const left=6.294
       B(-(r+left)*.5,-.139,0,r-left+.022,.271,2.961,granite,4)
       B(6.484,-.097,0,.949,.176,2.684,0x887a6c,1)
       const n=near?24:16
       for(let side of S){
         const a=(side>0?H:-H)+(side>0?.214:.242),b=(side>0?3*H:H)-(side>0?.242:.214)
         band(0,.006,0,6.326,3.168,granite,4,n,a,b)
         band(0,.013,0,6.244,.183,bronze,1,n,a,b)
         band(0,2.749,0,6.271,.078,light,2,n,a,b)
         const x=side>0?6.37:-6.342
         const z=side>0?1.391:1.522
         for(let d of S){
           B(x,1.486,d*z,.516,2.981,.237,bronze,1)
           B(x-side*.303,1.379,d*z,.134,2.681,.122,side>0?light:gold,2)
         }
         B(x,2.955,0,.62,.329,3.261,bronze,1)
         if(side>0)image('elevators',x-.344,2.939,0,2.717,.342,-H)
         else image(i>=4?'view':i===1?'marquis':i===2?'rye':i===3?'sky':'entry',
           x+.336,2.946,0,2.784,.346,H)
       }
       // Backlit reveal, tread, fascia and a glazed waist-high railing
       // on each side of the bridge, not across the circulation lane.
       const span=r-left
       for(let side of S){
         const z=side*1.472
         B(-(r+left)*.5,.57,z,span-.058,1.132,.029,pane,9)
         B(-(r+left)*.5,.124,z,span+.062,.247,.149,granite,4)
         B(-(r+left)*.5,1.13,z,span+.058,.069,.089,brass,1)
         if(near){
           B(-(r+left)*.5,.271,z,span,.034,.071,light,2)
           B(-r+.021,.577,z,.086,1.162,.089,bronze,1)
         }
       }
       B(-r-.049,3.756,0,.432,1.263,5.546,iron,7)
       image(i>3?'view':i===1?'marquis':i===2?'lobby':i===3?'sky':'elevators',
         -r-.287,3.768,0,5.16,.974,-H)
       B(-r-.058,3.092,0,.516,.098,5.661,brass,1)
       for(let side of S){
         B(-r-.042,1.58,side*1.672,.308,3.176,.259,brass,1)
         B(-r-.232,2.115,side*1.764,.114,.443,.643,0x292326,7)
         image(digits[i],-r-.305,2.117,side*1.763,.574,.376,-H)
       }
       // Closed landing doors in the surrounding curve. Vertical bronze
       // grain, inset panels, lighted blades, narrow central parting seam.
       for(let side of S)for(let j=-2;j<=2;j++){
         const theta=j*.469+(side===1?0:PI)
         G(0,0,0,theta,()=>{
           B(0,1.353,6.243,2.018,2.693,.157,iron,1)
           P(0,1.279,6.157,1.769,2.517,0x908273,18,PI)
           P(0,1.292,6.144,.023,2.536,jet,0,PI)
           B(.912,1.618,6.137,.053,.786,.079,j===0?light:gold,2)
           if(j===0||abs(j)===2)image(digits[i],-.998,1.78,6.118,1.278,.356,PI)
         })
       }
       for(let d of S){
         const z=d*2.028
         B(0,1.572,z,1.93,3.143,1.862,i>=4?0x533020:0x8f7a68,5)
         B(0,.082,z,1.989,.161,1.925,bronze,1)
         B(0,2.809,z,1.992,.073,1.929,gold,2)
         for(let q of S){
           B(q*.982,1.392,z,.128,.748,.876,iron,7)
           image('carDisplay',q*1.067,1.472,z,.725,.394,q*H)
           B(q*1.069,1.196,z,.037,.076,.655,silver,1)
           if(near)for(let j=0;j<5;j++)B(q*1.096,1.193,z+(j-2)*.114,.034,.046,.084,ink)
         }
         image(i>=4?'view':'mark',0,1.87,z-d*.949,1.606,.54,d>0?PI:0)
       }
       R(0,3.067,0,0,3.283,0,6.509,0xd8c8af,0,n)
       for(let radius of [2.864,5.606])band(0,2.978,0,radius,.111,light,2,n)
       if(near)for(let j=0;j<12;j++){
         const x=4.5*sin(TAU*j/12),z=4.5*cos(TAU*j/12)
         R(x,2.991,z,x,3.11,z,.114,pearl,2,6)
       }
     })
   }
   function capsule(){
     const {G,B,P,R,O,band,image,plate,pipe}=car
     G(liftX,0,liftZ,H,()=>{
       const r=1.544,n=near?20:10
       // The stationary deck starts at the clear threshold on the west.
       // The glass curves around the other three sides of the car.
       const rim=around(0,-.119,r,n,-H,H)
       const outline=[[-r,-1.553],...rim,[r,-1.553]]
       plate(outline,0,0xb09b85,4)
       plate(outline,2.76,0xbfb9a9,7)
       band(0,.103,-.119,r,2.593,0x8eabbf,9,n,-H,H)
       for(let [y,h,c,f] of [[-.346,.52,0xae9478,1],[.17,.064,light,2],[2.427,.387,steel,1],
         [2.807,.173,bronze,1],[2.953,.063,light,2]]){
         band(0,y,-.119,r+.019,h,c,f,n,-H,H)
         for(let d of S)B(d*(r+.003),y+h*.5,-.853,.073,h,1.477,c,f)
       }
       for(let d of S){
         B(d*r,1.306,-.854,.032,2.671,1.464,0x6c91af,9)
         for(let z of [-1.579,-.111]){
           B(d*r,1.337,z,.113,2.747,.134,steel,1)
           B(d*(r-.069),1.384,z,.034,2.398,.053,light,2)
         }
         B(d*1.409,1.094,-.813,.074,.069,1.391,steel,1)
         B(d*.611,1.263,-1.562,1.223,2.497,.087,0xbdab93,d<0?26:27)
         B(d*1.353,1.321,-1.538,.407,2.677,.207,bronze,1)
         B(d*1.412,1.354,-1.422,.243,.856,.061,jet,7)
         B(d*1.409,1.529,-1.383,.174,.303,.041,0x8ffff0,2)
       }
       pipe(arc(0,1.096,-.119,1.414,-H,H,n),.038,steel,1,7)
       for(let i=-3;i<=3;i++){
         const a=i*.422
         B(1.519*sin(a),2.462,1.519*cos(a)-.119,.193,.143,.207,light,2,a)
       }
       B(0,2.358,1.217,.729,.323,.151,bronze,1)
       B(0,2.351,1.131,.679,.298,.036,jet)
       P(0,2.353,1.104,.619,.242,0xffffff,28,PI)
       B(0,2.621,-1.54,2.867,.286,.196,bronze,1)
       image('hotel',0,2.613,-1.421,2.174,.219)
       R(0,2.64,-.374,0,2.711,-.374,.871,ivory,2,16)
       R(0,2.614,-.369,0,2.674,-.369,.734,steel,1,16)
       R(0,-.368,-.122,0,-.171,-.122,r,panel,1,n)
     })
   }
   function cars(start,end){
     const rim=0x908c89
     for(let i=start;i<end;i++){
       const a=H+angles[i],radius=i===11?1.222:1.349
       const x=cx+8.276*sin(a),z=cz+8.276*cos(a)
       const n=near?14:8,f=32+8*(i-1)
       G(x,0,z,a,()=>{
         const c=i%3===1?0xffdfac:i%3===0?0xa8d0e4:0xfff5c8
         R(0,-.233,0,0,.37,0,radius,rim,f+1,n)
         R(0,2.389,0,0,2.927,0,radius+.008,silver,f+1,n)
         band(0,.339,0,radius-.07,2.094,0x253844,f+7,n)
         band(0,.066,0,radius+.022,.108,c,f+2,n)
         band(0,2.604,0,radius+.017,.106,c,f+2,n)
         B(0,1.371,-1.207,2.007,2.832,.856,steel,f+1)
         for(let d of S){
           B(d*radius,1.287,0,.081,2.589,.184,panel,f+1)
           B(d*.861,1.381,radius*.769,.072,2.259,.102,panel,f+1)
         }
         if(near){
           R(0,-.313,0,0,-.196,0,.986,c,f+2,n)
           R(0,-.362,0,0,-.276,0,.823,buff,f+1,n)
         }
       })
     }
   }
   k.phases(tower,...levels.map((v,i)=>function landing(){station(i)}),capsule,
     function lowerCars(){cars(1,6)},function upperCars(){cars(6,angles.length)})
 }
 // Looking up from 8 reveals the full stack of balcony rails. From 16
 // the public route runs all the way around a rectangular well, ending
 // against the upper bridge. Do not run gallery slabs through the cars.
 function atrium(t,s){
   const {k,G,B,R,P,image,plate,edge,sheet,trim,join,band,hoop,near}=t
   const rail=11.716,wide=35.464,west=cx-rail,east=cx+rail
   const ash=0xb7ab99,trav=0xd0c3ae,wood=0x523b2f
   const low=38.388,high=63.324,roof=150.591
   const y0=cz-rail,y1=cz+rail
   function galleries(from,to,lo,hi,w,depth,outer){
     const gr=3.117
     for(let [u,v,U,V] of outer)edge(u,v,U,V,length=>{
       P(0,(lo+hi)*.5,-depth,length,hi-lo,0xe7cfb0,16)
       for(let i=from;i<to;i++){
         const y=lobby+i*gr,z=.101
         if(y<lo-.166||y>hi-.597||i===8)continue
         // Shadow line, pale cast balustrade, polished cap, thin
         // downlights. Stairs and vestibules remain behind the skin.
         B(0,y-.089,-depth*.524,length-.023,.281,depth+.031,0xa99984,15)
         B(0,y+.411,z,length,.995,.255,trav,15)
         B(0,y+.968,z+.017,length+.011,.137,.267,0xc5b79e,1)
         B(0,y-.086,z+.113,length-.059,.119,.098,0x765839,1)
         if(near&&i%2===0)B(0,y+.064,z+.117,length-.099,.032,.109,0xffdaa6,2)
       }
       for(let j=1;j<w;j++){
         const x=(j/w-.5)*length
         B(x,(lo+hi)*.5,.266,.551,hi-lo,.414,0xbbaf9f,15)
         B(x+.112,(lo+hi)*.5,.456,.071,hi-lo,.11,0xae997f,1)
       }
     })
   }
   function lower(){
     // Portman's broader mid-level atrium has an open end in front of
     // the Broadway Lounge. Face each edge into the void.
     const west=-29.611,east=42.617
     galleries(2,10,low,high,7,3.778,[[west,y0,east,y0],[east,y1,west,y1]])
     galleries(2,10,low,high,3,1.915,[[west,y1,west,y0],[east,y0,east,y1]])
     // A set-back lobby wall blocks the spare space behind each return.
     for(let s of S){
       const z=cz+s*16.167
       B(.639,50.744,z,87.928,25.097,.286,ash,15)
     }
   }
   function upper(begin,end){
     const back= -16.858,front=7.142
     const L=lobby+begin*3.117,U=min(roof,lobby+end*3.117)
     galleries(begin,end,L,U,3,3.292,[[back,y0,front,y0],[front,y1,back,y1],
       [back,y1,back,y0],[front,y0,front,y1]])
   }
   function observatory(){
     const landing=[square(west,y0,wide,y1)]
     const shell=square(-29.839,-16.563,43.114,15.937)
     plate(shell,sky,0x958e84,4,landing)
     plate(shell,sky-.282,0x645545,0,landing)
     for(let d of S){
       const z=cz+d*rail
       const u=d>0?wide:west,v=d>0?west:wide
       const w=wide-west+.002
       B((wide+west)*.5,sky-.286,z,w,.617,.367,0xbdad99,15)
       B((wide+west)*.5,sky-.388,z-d*.192,w+.013,.065,.143,light,2)
       // Break the ordinary room rail where the corridor crosses the
       // western opening. Keep side galleries open on level 16 as well.
       B((wide+west)*.5,sky+.231,z,w,.32,.112,0x454440,1)
       const v0=cz+d*14.169
       B(6.432,sky+.017,v0,63.743,.033,2.391,0x34465b,3)
       for(let b of S)B(6.429,sky+.041,v0+b*1.123,63.629,.018,.039,gold,1)
     }
     bridgeGuard(t,rail,sky,wide)
     B(42.346,sky+2.861,cz,.296,5.772,32.724,0x8f7d70,17)
     B(42.111,sky+.149,cz,.239,.337,32.613,brass,1)
     image('sky',42.181,sky+3.163,cz,6.933,1.386,-H)
     trimWall(t,42.14,sky+3.166,cz,7.135,1.51,-H)
     for(let j=-3;j<=3;j++){
       const z=cz+j*4.166
       if(j!==0){
         B(42.093,sky+2.846,z,.233,5.516,.426,wood,5)
         B(41.964,sky+2.977,z,.071,5.326,.097,light,2)
       }
     }
     // Blue carpet, wall display, planter grove and a brassy roof cove.
     B(-29.592,sky+2.798,cz,.348,5.891,32.867,wood,5)
     image('mark',-29.391,sky+2.746,cz,7.426,2.053,H)
     B(-22.947,sky+.012,cz,8.332,.024,30.841,0x29334a,3)
     for(let dir of S){
       const z=cz+dir*10.041
       B(-29.373,sky+2.796,z,.271,5.701,8.077,0x9a8770,17)
       image('tile',-29.211,sky+2.863,z,7.232,3.613,H,10)
     }
     // The shoulder deck below the upper tower has a skylight border.
     const aperture=square(west,y0,east+.33,y1)
     plate(shell,63.214,0xc1b29e,15,[aperture])
     plate(shell,63.036,0xb2b3ae,0,[aperture])
     for(let j=-2;j<=2;j++){
       const z=cz+j*4.731
       B(23.572,62.893,z,30.189,.488,.334,0x826f54,5)
       B(23.567,62.641,z,30.147,.061,.102,0xffefbf,2)
     }
     for(let i=0;i<13;i++){
       const x=8.642+i*2.532
       B(x,62.994,cz,2.247,.037,22.784,0xbed6e8,2)
     }
   }
   function crown(){
     // Trusses spanning the high luminous roof. Vertical slats and
     // cross bars are visible from both the eighth floor and glass car.
     const xmin=west-.891,xmax=east+1.061
     const dark=0x635c53
     const block=square(xmin,y0-.693,xmax,y1+.711)
     const opening=around(cx,cz,10.082,40).slice(1)
     plate(block,150.29,0xa8c4d2,2,[opening])
     for(let d of S){
       const x=cx+d*10.871,z=cz+d*10.931
       B(x,149.921,cz,.297,.886,24.361,dark,1)
       B(cx,149.901,z,24.281,.883,.278,dark,1)
       for(let j=-9;j<=9;j++){
         B(cx+j*1.125,150.01,z,.073,.451,2.711,dark,1)
         B(x,150.021,cz+j*1.138,2.639,.452,.071,dark,1)
       }
     }
     band(cx,150.041,cz,10.214,7.733,0x493f38,17,40)
     for(let y of [150.139,152.218,155.252,157.27]){
       band(cx,y,cz,10.091,.23,brass,1,40)
       band(cx,y+.273,cz,10.092,.132,0xffe8c3,2,40)
     }
   }
   k.phases(lower,function towerLo(){upper(10,24)},function towerHi(){upper(24,38)},observatory,crown)
 }
 function trimWall(t,x,y,z,w,h,a){
   t.G(x,y,z,a,()=>t.trim(0,0,0,w,h,brass,1,.071,.079))
 }
 // The check-in run is on the north side. South are M Club and the
 // breakfast room. East of the well, Revel & Rye opens to Broadway
 // Lounge and two outside terraces on the shoulders of the screen.
 function eighth(t,ext,s){
   const {k,B,R,O,P,G,edge,sheet,plate,trim,image,band,near,pipe,join}=t
   const y=lobby,rail=11.716,stone=0xe1d7c5,dark=0x342a29,soffit=0xb6a890,blue=0x2c405a
   function hall(){
     const boundary=[[-30.517,-29.258],[16.462,-29.258],[16.462,-16.22],[34.622,-16.22],
       [34.622,archZ-archR],[archX,archZ-archR],...around(archX,archZ,archR,27,0,PI).slice(1,-1).reverse(),
       [archX,archZ+archR],[34.622,archZ+archR],[34.622,15.742],[-30.517,15.742]]
     plate(boundary,y,0xd0c8b9,4,[square(cx-rail,cz-rail,cx+rail,cz+rail)])
     bridgeGuard(t,rail,y)
     // Long carpets lead to the bar and lounge. Each has two narrow
     // borders in brass and linen, set just over the marble course.
     for(let d of S){
       const z=cz+d*13.684
       B(5.708,y+.012,z,55.891,.024,2.783,blue,3)
       for(let v of S)B(5.707,y+.029,z+v*1.197,55.863,.013,.068,0xccaa7f,3)
       B(5.211,y+5.983,z,59.263,.348,4.127,soffit)
       B(5.12,y+5.832,z-d*2.029,59.191,.27,.196,0x9e7548,1)
       B(5.125,y+5.663,z-d*1.954,59.268,.094,.14,light,2)
     }
     B(-20.942,y+.014,cz,5.21,.028,24.352,blue,3)
     for(let side of S)B(-20.934+side*2.463,y+.033,cz,.054,.014,24.321,0xbe9972,3)
     B(-23.832,y+5.937,cz,13.679,.433,23.655,soffit)
     B(-17.028,y+5.724,cz,.166,.257,23.842,0xb58149,1)
     B(-17.074,y+5.562,cz,.043,.081,23.698,light,2)
     for(let dir of S){
       const z=cz+dir*rail
       B(cx,y-.089,z,23.471,.337,.181,iron,1)
       B(cx,y-.058,z-dir*.088,23.476,.068,.154,honey,2)
     }
     for(let dir of S){
       const x=cx+dir*rail
       B(x,y-.086,cz,.154,.306,23.309,0x79654d,1)
     }
     // Western concierge and bell stand face back into the well.
     G(-29.652,y,.101,H,()=>{
       B(0,3.104,0,31.053,6.325,.507,0x745442,5)
       B(0,.201,.279,31.007,.409,.099,0x957252,1)
       B(0,4.643,.241,30.977,.659,.177,0x3f3028,7)
       image('entry',0,4.644,.347,6.013,.592)
       for(let j=-3;j<=3;j++){
         const u=4.329*j
         B(u,2.298,.308,4.124,3.661,.184,0x574136,5)
         if(!j)image('mark',u,2.32,.419,3.706,1.195)
         else if(j%2)image('tile',u,2.372,.429,3.812,2.263,0,10)
         else{
           B(u,1.773,.428,3.419,3.036,.17,0x372b23,5)
           for(let d of S){
             trim(u+d*.873,1.74,.526,1.676,2.929,brass,1,.052,.081)
             B(u+d*.237,1.383,.607,.058,1.017,.076,brass,1)
           }
         }
         B(u+2.121,2.487,.483,.071,3.964,.043,light,2)
       }
     })
   }
   const honey=0xffc569
   function registration(){
     const x=-6.671,z=-26.993
     B(x,y+2.936,z,46.492,6.117,.372,0x6d5447,5)
     B(x,y+5.806,-20.564,46.778,.401,11.672,ivory)
     B(x,y+5.493,-20.47,43.836,.325,9.32,0xc7b9a3)
     for(let d of S){
       B(x,y+5.398,-20.523+d*4.562,44.607,.113,.349,light,2)
       B(x+d*22.105,y+5.421,-20.478,.317,.098,8.953,light,2)
     }
     B(-21.945,y+2.977,z+.188,14.467,5.941,.251,0x3e3b3d,7)
     B(3.121,y+2.942,z+.156,18.491,5.923,.228,0xb9ab98,17)
     image('register',-10.847,y+4.664,z+.572,6.901,.912)
     image('lobby',6.421,y+3.248,z+.411,6.806,1.099)
     for(let i=0;i<7;i++){
       const u=-20.562+3.494*i
       B(u,y+2.267,z+.367,3.37,3.392,.178,0x2f2727,7)
       if(i!==3)image('tile',u,y+2.407,z+.473,2.961,2.668,0,10)
       else image('mark',u,y+2.293,z+.483,3.03,1.236)
       B(u+1.719,y+2.517,z+.393,.049,4.398,.146,light,2)
     }
     if(near)for(let j=-4;j<=4;j++)for(let m=-1;m<=1;m++){
       const u=x+j*4.573,v=-20.219+m*3.17
       R(u,y+5.287,v,u,y+5.363,v,.088,light,2,7)
     }
     // Two wing returns: the south club and north arcade outside the
     // main void. A third, perpendicular wall caps the gift-shop aisle.
     function storefront(z,first,last,dir,key){
       const w=last-first,n=ceil(w/3.893)
       G((first+last)*.5,y,z,dir>0?0:PI,()=>{
         B(0,2.877,-.241,w,5.836,.298,0x342b2b,7)
         B(0,4.712,.112,w+.11,1.486,.347,0x624736,5)
         B(0,3.926,.108,w+.12,.081,.447,light,2)
         B(0,.238,.032,w,.413,.281,0x624631,4)
         image(key,0,4.726,.301,5.664,1.139)
         for(let j=0;j<n;j++){
           const u=w*((j+.5)/n-.5)
           P(u,2.161,.094,w/n-.138,3.407,pane,9)
           B(u-w/n*.5,2.19,.141,.111,3.452,.252,brass,1)
           if(j%3===1)image(j%2?'city1':'city0',u,2.014,.001,w/n-.177,2.76,0,10)
           else{
             B(u,1.721,.036,w/n-.239,3.22,.072,0x3d261f,5)
             for(let side of S)B(u+side*.148,1.393,.218,.059,1.032,.078,brass,1)
           }
         }
       })
     }
     storefront(15.754,-29.653,15.122,-1,'club')
     storefront(15.755,15.127,34.676,-1,'rye')
     storefront(-16.021,16.152,34.654,1,'gift')
     B(16.359,y+2.892,-21.473,.303,5.944,10.927,0x593a29,5)
     image('tile',16.159,y+2.847,-21.518,7.257,3.021,-H,10)
   }
   function revel(){
     // Downlights in the walnut leaf spread radially over the long bar;
     // a perimeter slot and narrow reflected chevrons trace the atrium.
     B(19.744,y+.012,-.336,25.882,.024,22.367,0x655045,5)
     B(19.156,y+5.832,-3.021,20.453,.551,13.135,0x594030,5)
     B(19.158,y+5.461,-3.027,20.302,.164,12.961,0x433124,5)
     for(let side of S){
       B(19.141,y+5.352,-3.027+6.398*side,20.28,.094,.154,honey,2)
       B(19.146+10.009*side,y+5.351,-3.03,.143,.089,12.742,honey,2)
       B(34.769,y+2.961,archZ+side*13.508,.307,6.148,4.007,dark,5)
       image('lounge',34.495,y+3.513,archZ+side*13.502,3.339,.964,-H)
       for(let j=-3;j<=3;j++){
         const a=.314*j
         const u=19.239+2.72*j,v=-3.018+3.218*side
         B(u,y+5.246,v,.174,.151,5.776,bronze,1,a*.166*side)
         B(u,y+5.154,v,.063,.059,5.758,light,2,a*.166*side)
       }
     }
     // A high edge sign identifies the restaurant when viewed from a
     // gallery or the car. The wall screens are a second, low-level band.
     B(8.949,y+4.016,-3.116,.219,2.591,9.659,jet)
     image('rye',8.822,y+4.123,-3.113,8.473,1.781,-H)
     image('mark',9.084,y+3.964,-3.219,6.799,1.826,H)
     for(let i=0;i<5;i++){
       const x=11.586+i*4.321
       R(x,y+5.794,-2.944,x,41.364,-2.944,.05,0x65462f,1,5)
     }
     for(let j=0;j<4;j++){
       const x=13.911+j*3.492
       B(x,y+3.601,-2.894,3.126,1.853,.134,jet)
       for(let d of S)image(j%2?'tile':'rye',x,y+3.603,-2.895+d*.081,2.876,1.609,d>0?0:PI,11)
       B(x,y+4.982,-2.883,.126,.912,.141,bronze,1)
     }
   }
   function lounge(){
     const n=near?27:18,top=39.916,r=archR,a=archX,z=archZ
     const {B,band,image,plate,P,edge}=ext
     const cap=[[34.353,z-r],[a,z-r],...around(a,z,r,27,0,PI).slice(1,-1).reverse(),[a,z+r],[34.353,z+r]]
     plate(cap,top,0x554f4d,15)
     plate(cap,top-.404,0x5f4939,5)
     band(a,y-.06,z,r,.473,bronze,1,n,0,PI)
     band(a,y+.409,z,r+.019,6.796,0x536b79,9,n,0,PI)
     band(a,top-.708,z,r+.091,.812,0x5a493b,1,n,0,PI)
     for(let h of [y+.322,y+3.207,y+5.975,top-.884])band(a,h,z,r-.017,.091,0x443e3f,1,n,0,PI)
     for(let j=0;j<=n;j++){
       const theta=PI*j/n
       G(a,0,z,theta,()=>{
         B(0,y+3.823,r,.116,7.719,.226,0x46392f,1)
         if(near){
           B(0,y+3.773,r-.132,.033,7.061,.056,0xcca16b,1)
           B(0,y+.938,r-.274,.079,1.151,.076,0x453735,1)
         }
       })
     }
     for(let d of S){
       const v=z+d*r,door=d<0?50.379:52.312
       for(let [u,U] of [[34.445,door-1.316],[door+1.316,a]]){
         const x=(u+U)*.5,w=U-u
         B(x,y+3.862,v,w,7.712,.062,0x687a85,9)
         B(x,y+.216,v,w,.441,.216,0x675541,1)
         B(x,top-.298,v,w,.837,.267,0x53483d,1)
         const m=ceil(w/1.91)
         for(let i=1;i<m;i++)B(u+i*w/m,y+3.847,v,.104,7.728,.231,0x5a4534,1)
       }
       B(44.258,y+5.378,v,19.65,4.521,.041,0x584137,5)
       B(44.261,y+3.134,v,19.696,.177,.221,brass,1)
       for(let s of S){
         B(door+s*1.323,y+1.644,v,.132,3.228,.27,0x72553c,1)
         B(door+s*1.318,y+1.659,v-d*.594,.054,2.893,1.311,0x537988,9)
         B(door+s*1.313,y+1.651,v-d*1.212,.069,2.879,.059,bronze,1)
       }
       image('perch',door,y+3.693,v-d*.101,2.462,.739,d>0?PI:0)
       image('lounge',door,y+3.703,v+d*.099,3.069,.923,d>0?0:PI)
       B(44.248,top-.505,z+d*(r-.201),19.764,.11,.123,light,2)
     }
     // Slender rail and bench plinth around the glass tooth.
     t.pipe(arc(a,y+1.121,z,r-.291,0,PI,n),.041,0x755230,1,6)
     t.band(a,y+.023,z,r-.552,.283,0x573c30,5,n,0,PI)
     t.band(a,y+.289,z,r-.458,.051,honey,2,n,0,PI)
     t.B(44.253,y+.014,z,19.477,.028,21.87,0x553f30,5)
     image('lounge',34.418,y+5.452,z,8.674,2.27,-H)
     B(34.564,y+5.435,z,.242,2.508,8.931,jet,7)
     B(34.534,top-.896,z,.279,2.181,23.238,dark,5)
     B(34.544,y+4.076,z,.358,.113,9.389,gold,2)
   }
   function terrace(){
     const {B,edge,image}=ext
     // The end walls change material underneath the bedroom wings. At
     // this level the plans step in to give both terraces a broad view.
     for(let d of S){
       const [x,X,z,Z]=eastGroup[d>0?1:0]
       const inner=d>0?59.213:48.237
       const v=d>0?27.891:-28.214
       const end=d>0?15.772:-11.714
       const w=abs(end-v)
       B(inner,y+3.086,(end+v)*.5,.387,6.328,w,0x86624c,5)
       B(inner+.227,y+5.942,(end+v)*.5,.317,.236,w,brass,1)
       B(inner+.336,y+5.838,(end+v)*.5,.094,.069,w-.039,light,2)
       B(inner+.298,y+.331,(end+v)*.5,.227,.647,w+.014,0x5a5048,4)
       if(near)for(let j=0;j<ceil(w/.293);j++)
         B(inner+.189,y+3.247,end+d*(j+.5)*.291,.121,5.442,.068,0x564130,5)
       B((34.69+inner)*.5,y+3.177,end,inner-34.69,6.09,.277,0x67574c,15)
       if(d>0){
         B(55.101,y+2.923,end-.042,8.209,5.958,.247,0x785441,17)
         B(50.361,y+2.968,13.597,.279,5.933,4.418,0x66513b,5)
       }
       const x1=d>0?62.78:51.411
       image('perch',inner+.324,y+3.045,(end+v)*.5,4.234,1.051,H)
       const point=shopAt(d>0?-12.329:9.88,1.111)
       guard(ext,archX+2.716,archZ+d*11.339,...point,y+.001)
       for(let j=0;j<3;j++){
         const zz=d*(14.655+j*4.338),u=shopX+.2461*(zz-shopZ)+.081
         G(u,y,zz,shopA-H,()=>{
           B(0,.313,0,.617,.608,2.297,0x503b2c,5)
           B(0,.642,0,.696,.089,2.344,0x302827,7)
           if(near)for(let m=0;m<6;m++){
             const z=(m-2.5)*.344
             t.O(.072*cos(m*2.52),.927,z,.301,.326+.128*sin(j*3.13+m*1.11),.41,
               [0x395426,0x324927,0x415b32,0x496b37][(j+m)%4],0,0,0,0,7)
           }
         })
       }
     }
   }
   function chandelier(){
     const x=48.146,z=-.204
     // Long ceiling hoops and warm suspended glass fins. Place the
     // brighter pool over the middle of the room, outside sight height.
     for(let ring of [1.5,2.53,3.483,4.294]){
       const n=near?28:16,h=3.619+.414*ring
       band(x,y+h,z,ring,.174,0xa37231,1,n)
       band(x,y+h-.041,z,ring-.044,.091,0xffdf9b,2,n)
       for(let j=0;j<(near?12:6);j++){
         const a=TAU*j/(near?12:6)+ring
         const u=x+ring*sin(a),v=z+ring*cos(a),depth=.491+.316*sin(5*a+ring)
         B(u,y+(7.388+h)*.5,v,.026,7.359-h,.027,brass,1)
         B(u,y+h-depth*.5,v,.083,depth,.124,0xffc575,8,a)
       }
     }
     for(let d of S){
       for(let j=0;j<4;j++){
         const x=38.176+j*4.281,v=d*7.156
         B(x,y+5.299,v,.044,4.166,.038,bronze,1)
         R(x,y+2.897,v,x,y+3.421,v,.437,0xffcb76,8,12)
         band(x,y+2.891,v,.448,.066,brass,1,12)
       }
     }
   }
   if(near)k.phases(hall,registration,revel,lounge,terrace,chandelier)
   else k.phases(lounge,terrace)
 }
 // Common furniture vocabulary. Every occupied table uses the same
 // coordinates as both the navigation and the dining-party controller.
 function furniture(t,s,level,props=s.props[level]){
   const {k,G,B,O,R,P,join,mesh,plate,image,trim,profile,near}=t
   const high=level>=4,y=levels[level]
   const chair=[0x363238,0x715038,0x583e39,0x63242e,0x614235,0xa4562b,0x244552,0xa48d76]
   const glaze=0xf1e4cf,ochre=0xb27341
   function checkin(p){
     const w=p.w,d=p.d
     const theatre=level===1,b=theatre?brass:0xe6dcc9
     B(0,.104,0,w-.118,.197,d-.098,0x59402d,1)
     B(0,.198,0,w-.066,.084,d-.044,0xffca73,2)
     B(0,.632,0,w,.866,d,b,theatre?5:4)
     B(0,1.062,0,w+.053,.076,d+.067,glaze,4)
     const n=max(1,round(w/3.17))
     for(let i=0;i<n;i++){
       const x=(i+.5)*w/n-w*.5
       B(x,1.137,-.316,.441,.058,.288,jet)
       B(x,1.268,-.312,.098,.267,.057,ink)
       B(x,1.492,-.294,.71,.405,.087,iron,7,0,.125)
       P(x,1.498,-.344,.652,.344,0x546273,2,PI,-.124)
       image('mark',x,1.487,-.239,.471,.172)
       B(x+.649,1.152,.223,.24,.099,.294,ink,7,0,.22)
       if(i)B(i*w/n-w*.5,.633,d*.5+.009,.028,.803,.022,0x908171,1)
       if(!near)continue
       B(x-.606,1.238,.323,.446,.276,.056,brass,1)
       image(theatre?'tickets':'hotel',x-.605,1.237,.362,.421,.229)
       if(i%2===0){
         const u=x+1.028
         profile(u,1.096,-.032,.127,.366,.127,0x5e3a23,7,9,1)
         for(let j=-1;j<=1;j++){
           R(u,1.414,0,u+j*.161,1.677+j*.057,j*.038,.014,0x486437,0,4)
           O(u+j*.163,1.715+j*.065,j*.043,.127,.073,.121,j===1?0xffcd87:0xc15551,6,0,0,0,6)
         }
       }
     }
     if(theatre)image('tickets',0,.687,d*.5+.022,2.235,.512)
   }
   function bench(p){
     const c=p.variant===47?0x59322a:p.variant===8?0x57453a:p.variant===9?0x194450:0x72212c
     const w=p.w,d=p.d
     B(0,.163,0,w-.124,.274,d-.107,0x3c2720,5)
     B(0,.29,0,w,.078,d,bronze,1)
     B(0,.686,-d*.373,w,.762,d*.242,c,6,0,-.086)
     B(0,1.071,-d*.425,w-.017,.056,.173,0x996842,1)
     const n=max(2,round(w/.903))
     for(let i=0;i<n;i++){
       const x=w*((i+.5)/n-.5)
       B(x,.421,d*.091,w/n-.024,.196,d*.777,c,6)
       if(near)B(x,.781,-d*.246,w/n-.042,.477,.147,c,6,0,-.107)
     }
     for(let d0 of S)B(d0*(w*.5-.055),.483,.037,.114,.332,d*.831,0x553b31,5)
   }
   function foliage(p){
     const c=[0x52653b,0x344d3a,0x4d6034,0x68763e]
     profile(0,.032,0,.386,.713,.367,0x5b493f,4,9,4)
     profile(0,.683,0,.381,.026,.373,0x30251d,5,8)
     const n=near?11:4
     for(let j=0;j<n;j++){
       const a=j*2.419+p.variant,h=.386+.796*(1-j/n),r=.337-h*.097
       const x=r*sin(a),z=r*cos(a)
       if(near)R(0,.72,0,x,.712+h,z,.021,c[j%4],0,4)
       O(x,.807+h,z,.113,.317,.084,c[(j+1)%4],0,a,r+.04,0,5)
     }
   }
   function table(p){
     const variant=p.variant,patio=variant===7,bar=variant===48
     const upholstery=variant===47?0xa4704d:bar?0x1a2537:chair[variant]
     const timber=variant===47?0x452716:bar?0x362626:patio?0x534a43:0x7c563d
     const rim=patio?steel:bronze
     const h=bar?.728:.781
     if(near){
       R(0,.021,0,0,.068,0,.282,rim,1,8)
       R(0,.064,0,0,h-.021,0,.096,0x342421,1,7)
     }else B(0,.362,0,.237,.71,.237,rim,1)
     if(patio||bar){
       R(0,h-.092,0,0,h-.028,0,.534,rim,1,10)
       profile(0,h-.053,0,.523,.053,.516,patio?0xb7b1a7:timber,patio?4:7,10,0)
     }else{
       B(0,h-.076,0,.892,.062,1.131,rim,1)
       B(0,h-.035,0,.936,.071,1.144,timber,5)
     }
     for(let side of S){
       const x=(level===0?.829:.754)*side,z=.073
       const metal=patio?0x958b7d:0x74513c
       if(!near){
         B(x,.25,z,.443,.457,.549,upholstery,6)
         B(x+side*.201,.753,z,.142,.56,.541,upholstery,6)
         continue
       }
       // Slim brass frames at The View, dark lounge shells at floor 8.
       for(let dir of S){
         B(x+.014,.21,z+dir*.194,.034,.429,.027,metal,1)
         B(x+.017*side,.043,z+dir*.194,.421,.038,.026,metal,1)
         B(x+side*.213,.546,z+dir*.169,.025,.51,.026,metal,1)
       }
       profile(x,.337,z,.258,.139,.321,upholstery,6,9,1)
       const arc=(r,y)=>Array.from({length:7},(_,i)=>{
         const a=i*.377-1.131
         return [x+side*r*cos(a),y,z+.341*sin(a)]
       })
       const low=arc(.271,.646),top=arc(.293,.942),inner=arc(.208,.936)
       join(low,top,upholstery,6)
       join(top,inner,upholstery,6)
       join(inner,arc(.198,.647),upholstery,6)
       B(x+side*.278,.718,z,.054,.037,.284,metal,1)
       if(level===0){
          const row=k.parent?.userData
          if(row){
             const [X,Z]=world(p.x+x*p.c+z*p.s,p.z-x*p.s+z*p.c)
             ;(row.bistro??=[]).push([X,Z,A+p.a-side*H,s.base+ground,.476,true,.069,true,'diner',
                undefined,false,{group:'window marquis '+p.x,style:'chair',edge:.361,top:.782}])
          }
          const u=side*.196
          R(u,h+.003,-.101,u,h+.021,-.101,.134,glaze,7,9)
          profile(u,h+.015,-.101,.072,.172,.072,0xf1e7d1,7,9,4)
          R(u,h+.074,-.101,u,h+.133,-.101,.071,0x125940,7,9)
          R(u,h+.179,-.101,u,h+.209,-.101,.082,0x2a2826,7,9)
          B(u,h+.014,.251,.218,.018,.241,0xc19d76,4,.137)
          for(let j=-2;j<=2;j++){
             O(u+.042*j,h+.057,.241+.111*sin(j*.543),.061,.043,.056,0xc9833d,6,0,0,.217*j,5)
          }
          continue
       }
       if(bar||patio)continue
       // Two place settings, napkin, stem and polished cream glass rim.
       const u=side*.257
       R(u,h+.003,.058,u,h+.027,.058,.158,glaze,7,9)
       B(u,h+.043,.081,.105,.029,.218,0xe4d2b5,6,-side*.058)
       B(u,h+.015,-.152,.208,.013,.022,silver,1)
       const v=side*.273
       profile(v,h+.029,.349,.056,.216,.056,0x9a9b8e,31,7,3)
       if(high)R(v,h+.003,.349,v,h+.028,.349,.052,silver,1,5)
     }
     if(near){
       if(level===0)return
       const v=bar||patio?0:-.307
       profile(0,h+.002,v,.067,.157,.067,0xffc781,30,8,4)
       R(0,h+.069,v,0,h+.179,v,.044,0xffcb6b,2,6)
       if(bar){
         for(let dir of S){
           const x=dir*.269,z=dir*.123
           profile(x,h+.002,z,.067,.127,.067,0x9d805f,31,7,4)
           R(x,h+.099,z,x,h+.114,z,.061,0x792b16,7,7)
         }
       }
     }
   }
   function banquette(p){
     const c=p.variant===48?0x182737:0x462625,w=p.w,d=p.d
     B(0,.203,0,w-.079,.347,d-.112,0x38251c,5)
     B(0,.348,-.021,w,.062,d,0x916640,1)
     B(0,.687,d*.374,w-.007,.839,.139,0x47322b,5)
     B(0,1.117,d*.346,w+.037,.037,.197,0x97623c,1)
     for(let side of S){
       B(side*w*.247,.433,-.062,w*.484,.162,d*.828,c,6)
       B(side*w*.245,.793,d*.132,w*.487,.528,.154,c,6,0,.112)
       B(side*(w*.5-.042),.603,-.026,.112,.414,d*.777,c,6)
       if(near&&side<0)B(side*w*.378,.699,-.04,.335,.353,.133,p.variant===48?0xa47555:0x803c2f,6,-.136,.117,-.171)
     }
   }
   function consoleLamp(p){
     // A bronze reading lamp and a slim screen divide two dining bays.
     const w=p.w,d=p.d,n=p.variant===48
     B(0,.106,0,w-.044,.19,d-.056,0x381f1a,5)
     B(0,.506,0,w*.69,.721,d-.228,0x54291e,17)
     B(0,.871,0,w,.077,d,0x81523b,5)
     B(0,.926,0,w+.019,.039,d+.025,0xb78044,1)
     if(!near)return
     B(0,1.047,.298,.119,.208,d-.79,n?0x353540:0x673e2d,6)
     B(0,1.162,.294,.154,.047,d-.741,bronze,1)
     R(0,.949,-.524,0,.986,-.524,.128,bronze,1,8)
     R(0,.964,-.524,0,1.327,-.524,.024,brass,1,6)
     profile(0,1.225,-.524,.204,.251,.204,0xffd392,30,9,5)
     R(0,1.468,-.524,0,1.512,-.524,.057,brass,1,6)
   }
   function barBack(p){
     B(0,.574,0,p.w-.177,1.112,p.d-.327,0x513426,17)
     B(0,.135,0,p.w-.138,.099,p.d-.213,brass,1)
     B(0,1.136,0,p.w,.144,p.d,0xc5b49a,4)
     B(0,1.214,0,p.w-.092,.021,p.d-.131,0x3f322a,7)
     B(0,1.591,-.316,p.w*.89,.756,.776,0x442718,5)
     B(0,1.987,-.312,p.w*.892,.114,.824,brass,1)
     for(let row of S){
       const n=near?37:9
       for(let j=0;j<n;j++){
         const x=p.w*.836*((j+.5)/n-.5),z=row>0?.463:-.893
         const h=.262+.086*sin(j*1.392+row)
         const c=[0x734825,0x48261a,0x25482a,0xc19454,0x395758][j%5]
         profile(x,1.224,z,.067,h,.071,c,7,5,2)
         if(near&&j%2)B(x,1.361,z+row*.067,.082,.068,.017,0xe0d4b0,7)
       }
       for(let j=0;j<4;j++){
         const x=(j-1.5)*3.294
         B(x,1.291,1.334*row,.591,.193,.257,jet,7)
         B(x,1.497,1.312*row,.672,.361,.08,iron,7,0,-row*.324)
         image('rye',x,1.497,1.312*row+.06*row,.574,.283,row>0?0:PI,11,-.324)
       }
       B(0,.939,row*1.552,p.w-.118,.093,.069,light,2)
     }
   }
   function stool(){
     B(0,.398,0,.791,.067,.349,jet,29)
     B(0,.452,0,.774,.079,.338,0x231e20,6)
     for(let side of S)for(let dir of S){
       B(side*.313,.219,dir*.119,.054,.409,.052,0x241c1b,29)
       B(side*.313,.054,dir*.119,.056,.091,.059,brass,1)
     }
   }
   function drape(){
     // The piano has a curved, midnight-blue proscenium on the dining
     // floor. Folded cloth and the cornice turn with the instrument.
     const a=[],b=[],c=[],d=[],n=76
     for(let j=0;j<=n;j++){
       const u=j/n-.5,x=u*4.119,fold=.081*cos(j*PI*.5)
       const z=-u*u*.848
       a.push([x,.031,z+fold])
       b.push([x,2.401,z+fold*.781])
       c.push([x,4.687,z+fold*.913])
       d.push([x,4.702,z-.124])
     }
     join(a,b,0x19335a,6)
     join(b,c,0x162d56,6)
     join(c,d,0x754229,5)
     const rail=d.filter((_,i)=>i%4===0)
     t.pipe(rail,.091,bronze,1,6)
     t.pipe(rail.map(([x,y,z])=>[x,y-.079,z-.038]),.025,0xffd997,2,5)
     for(let s of S){
       R(s*2.067,.019,-.207,s*2.067,4.743,-.207,.048,brass,1,6)
       R(s*1.913,.044,-.307,s*1.913,.137,-.307,.109,bronze,1,7)
       R(s*1.913,.113,-.307,s*1.913,.154,-.307,.08,0xffce76,2,7)
     }
   }
   function piano(){
     // An open baby grand, down to its pedals, brass strings and keys.
     const plan=[[-1.112,-.82],[.984,-.82],[1.223,-.696],[1.301,-.143],[1.197,.334],
       [1.001,.51],[.468,.613],[.137,.9],[-.913,.907],[-1.119,.612]]
     plate(plan,.782,0x4b2918,5)
     for(let j=0;j<plan.length;j++)t.sheet(plan[j],plan[(j+1)%plan.length],.674,.963,jet,29)
     B(0,.701,-.846,2.161,.122,.318,ink,29)
     B(0,.776,-.921,2.006,.026,.182,near?0x1c1616:ivory,7)
     if(near){
       B(0,.811,-.837,1.973,.015,.009,0x733324,7)
       for(let j=0;j<52;j++){
         const x=(25.5-j)*.038
         const midi=21+12*Math.floor(j/7)+[0,2,3,5,7,8,10][j%7]
         B(x,.802,-.929,.036,.014,.166,0xede7d6,192+midi)
         if(j<51&&j%7!==1&&j%7!==4)B(x-.018,.826,-.889,.019,.041,.116,jet,320+midi+1)
       }
       for(let j=-16;j<=16;j++)B(.019+j*.055,.846,-.032,.006,.009,1.512,brass,1)
       for(let side of S){
         B(side*.649,.828,-.038,.072,.048,1.436,0x8d6431,1,side*.194)
         B(side*.927,.853,-.804,.109,.114,.226,0x141216,29)
       }
       B(0,.891,-.567,1.971,.08,.091,0x604129,5)
       B(0,1.172,-.712,.759,.398,.038,jet,29,0,.215)
       B(0,.994,-.749,.787,.029,.084,0x12151b,29)
       for(let side of S){
         B(side*.176,1.182,-.749,.341,.319,.017,0xded0ad,4,0,.215)
         image('music',side*.176,1.186,-.766,.329,.307,PI,10,-.215)
       }
     }
     for(let [x,z] of [[-.851,-.607],[.901,-.631],[-.637,.744]]){
       R(x,.031,z,x,.706,z,.069,jet,29,7)
       R(x,.014,z,x,.084,z,.091,brass,1,7)
     }
     R(-.042,.101,-.681,0,.69,-.683,.061,bronze,1,6)
     for(let j=-1;j<=1;j++)B(j*.089,.109,-.833,.057,.046,.297,brass,1)
     G(0,.989,0,0,()=>{
       const V=plan.map(([x,z])=>[x,(z+.79)*.592,z])
       const outline=[...V,V[0]]
       join(outline,outline.map(([x,y,z])=>[x,y+.066,z]),jet,29)
       const I=t.T.ShapeUtils.triangulateShape(plan.map(([x,z])=>new t.T.Vector2(x,z)),[]).flat()
       mesh(V.map(([x,y,z])=>[x,y+.057,z]).flat(),I,jet,29)
     })
     R(-.716,.888,.512,-.814,1.779,.534,.024,bronze,1,5)
   }
   function counter(p){
     const c=0x7b3520
     for(let side of S){
       const x=side*.776
       R(x,.017,.357,x,.074,.357,.246,brass,1,9)
       R(x,.061,.357,x,.748,.357,.068,brass,1,7)
       profile(x,.693,.357,.284,.169,.251,c,6,9,1)
       B(x,.981,.582,.49,.319,.095,c,6,0,.12)
       B(x,.941,.633,.328,.066,.04,brass,1)
     }
   }
   const models={desk:checkin,plant:foliage,bench,round:table,bar:barBack,piano,drape,stool,counter,banquette,console:consoleLamp}
   function place(i){
     const p=props[i],x=p.x+(high?cx:0),z=p.z+(high?cz:0)
     G(x,y,z,p.a,()=>models[p.type](p))
   }
   const stages=[],step=near?4:9
   for(let j=0;j<props.length;j+=step)stages.push(function restaurantDetails(){
     for(let i=j;i<min(j+step,props.length);i++)place(i)
   })
   k.phases(...stages)
 }
 // A stair cut into the stationary strip joins the two restaurant
 // levels. Use the same angular limits for the walk surface, the
 // carpet, the guard and the openings through five ceiling trays.
 const stairA=stairFirst-H,stairB=stairLast-H
 const opening=()=>[
   ...around(cx,cz,stairIn-.087,21,stairA,stairB),
   ...around(cx,cz,stairOut+.071,21,stairA,stairB).reverse()
 ]
 function scarletStairs(t){
   const {k,G,B,R,O,plate,join,image,pipe,edge,band,hoop,trim}=t
   const runner=0x932232,mahogany=0x513025,edgeTone=0xb48c48,vanilla=0xffc877
   const n=31,dy=rise/n,dA=(stairB-stairA)/n
   const pt=(r,a,y)=>[cx+r*sin(a),y,cz+r*cos(a)]
   const point=(r,j,offset)=>pt(r,stairA+j*dA,kitchen+dy*j+offset)
   const path=(r,offset)=>Array.from({length:n+1},(_,i)=>point(r,i,offset))
   const trimIn=stairIn+.144,trimOut=stairOut-.144
   function carpet(){
     for(let i=0;i<n;i++){
       const a=stairA+i*dA,b=a+dA,y=kitchen+i*dy,Y=y+dy
       const L=pt(stairIn,a,Y),M=pt(stairOut,a,Y)
       join([pt(stairIn,a,y),pt(stairOut,a,y)],[L,M],0x7b2430,3)
       join([L,M],[pt(stairIn,b,Y),pt(stairOut,b,Y)],runner,3)
       // Inset brass binding, one clean edge at the nose of each tread.
       join([pt(trimIn,a,Y+.007),pt(trimOut,a,Y+.007)],
          [pt(trimIn,a+.0023,Y+.007),pt(trimOut,a+.0023,Y+.007)],edgeTone,1)
     }
     for(let [a,b,y] of [[-H+.093,stairA,kitchen],[stairB,stairB+.244,bar]]){
       const Y=y+.014
       join(arc(cx,Y,cz,stairIn,a,b,8),arc(cx,Y,cz,stairOut,a,b,8),runner,3)
       for(let r of [trimIn,trimOut])join(arc(cx,Y+.006,cz,r,a,b,8),
         arc(cx,Y+.006,cz,r+.027,a,b,8),edgeTone,1)
     }
     join(path(stairIn,-.276),path(stairOut,-.276),mahogany,5)
   }
   function rail(r,inner){
     // Wrapped side stringer, glazed balustrade and bent brass top.
     const s=inner?1:-1
     join(path(r,-.304),path(r,.257),mahogany,5)
     join(path(r+.014*s,.183),path(r+.014*s,.257),edgeTone,1)
     join(path(r+.025*s,.114),path(r+.025*s,.154),vanilla,2)
     join(path(r+.028*s,.242),path(r+.028*s,1.01),0x6b533b,9)
     pipe(path(r+.033*s,1.047),.039,0xe4aa66,1,6)
     for(let j of [0,4,8,12,16,20,24,28,n]){
       const w=j===0||j===n
       R(...point(r+.028*s,j,.152),...point(r+.028*s,j,1.077),w?.049:.023,edgeTone,1,6)
       if(w)O(...point(r+.028*s,j,1.093),.076,.086,.076,0xffcf82,30)
     }
   }
   function balcony(){
     const y=bar
     // Continuous crown of the cut, preventing a sightline into the
     // hollow space between the stepped dining ceiling and bar floor.
     const a=stairA,b=stairB
     for(let r of [stairIn-.087,stairOut+.071]){
       const side=r<11?1:-1
       band(cx,y-1.083,cz,r,1.089,mahogany,5,21,a,b)
       band(cx,y-1.069,cz,r+side*.011,.051,vanilla,2,21,a,b)
       band(cx,y-.178,cz,r+side*.018,.246,edgeTone,1,21,a,b)
       band(cx,y+.074,cz,r,.951,0x765136,9,21,a,b)
       hoop(cx,y+1.073,cz,r,.046,edgeTone,1,21,a,b)
       for(let j=0;j<=7;j++){
         const theta=a+(b-a)*j/7
         R(...pt(r,theta,y),...pt(r,theta,y+1.093),.029,brass,1,7)
       }
     }
     for(let a of [stairA,stairB]){
       const [x,,z]=pt(stairIn-.086,a,y),[X,,Z]=pt(stairOut+.073,a,y)
       edge(x,z,X,Z,w=>{
         B(0,y-.523,0,w,1.089,.059,mahogany,5)
         B(0,y-1.05,.004,w,.071,.097,brass,1)
         if(a===stairA){
           B(0,y+.072,.003,w,.119,.109,edgeTone,1)
           B(0,y+.532,.001,w-.141,.948,.029,0x65472e,9)
           R(-w*.5,y+1.073,0,w*.5,y+1.073,0,.049,edgeTone,1,7)
         }
       })
     }
     // A suspended brass light with milk glass globes follows the curve,
     // clear of head height above every tread.
     const ceilingY=y+4.217
     for(let j=0;j<7;j++){
       const r=11.757,a=stairA+.047+j*.114
       const [x,,z]=pt(r,a,y)
       const h=y-.721+j*.581
       R(x,ceilingY,z,x,h+.106,z,.021,brass,1,6)
       R(x,h+.148,z,x,h+.264,z,.077,brass,1,7)
       O(x,h,z,.174,.206,.174,0xffe2aa,30)
     }
   }
   function wayfinding(){
     for(let n=0;n<2;n++){
       const a=n?-.297:stairA+.062,y=n?bar:kitchen
       G(cx,y,cz,a,()=>{
         B(0,1.831,10.487,1.737,1.656,.164,jet,7)
         image(n?'forty7':'forty8',0,2.087,10.585,1.36,.781)
         image(n?'dining':'bar',0,1.371,10.592,1.568,.353)
         trim(0,1.833,10.565,1.795,1.698,brass,1,.048,.095)
       })
     }
   }
   k.phases(carpet,function innerHandrail(){rail(stairIn,true)},
      function outerHandrail(){rail(stairOut,false)},balcony,wayfinding)
 }
 // Above the hotel, two concentric dining floors turn at different
 // rates. The outer glass and the elevator core remain stationary. An
 // unbroken brass joint separates the fixed foyer from the moving floor.
 function viewRestaurant(t,m,s,n){
   const {k,G,B,R,P,image,band,plate,join,trim,near,hoop,profile}=t
   const y=levels[4+n],top=n?168.118:bar-.181,h=top-y
   const clear=10.428,rim=ring-.129,N=near?64:40
   const trimOak=0x4d2f26,ink=0x211a1e,velvet=n?0x162d53:0x972134
   const gap=.164,first=-H+gap,last=3*H-gap
   function foyer(){
     const c=around(cx,cz,spinR+.059,N).slice(1)
     const hole=around(cx,cz,clear,N).slice(1)
     plate(c,y,0x8c644a,4,n?[hole,opening()]:[hole])
     band(cx,y-.147,cz,spinR-.041,.189,0xb08053,1,N)
     band(cx,y+.029,cz,spinR-.061,.019,0x80572c,1,N)
     // Behind the fixed oak screen is the open well, not an infilled
     // cylinder. Use a gap at the western footbridge on both decks.
     band(cx,y-.061,cz,clear-.131,h+.073,0x49291e,17,N,first,last)
     for(let [Y,width,c,f] of [[.076,.192,bronze,1],[h-.653,.377,trimOak,5],[h-.288,.066,gold,2]])
       band(cx,y+Y,cz,clear-.032,width,c,f,N,first,last)
     if(near)for(let j=0;j<=31;j++){
       const theta=first+(last-first)*j/31
       const x=cx+(clear-.048)*sin(theta),z=cz+(clear-.048)*cos(theta)
       B(x,y+2.176,z,.068,4.123,.089,j%4?0x865638:brass,1,theta)
     }
     for(let d of [-1]){
       // The View title and floor number follow the tangent so they
       // can be read as soon as a rider exits onto the turntable.
       const theta=-H+d*.466
       G(cx,y,cz,theta,()=>{
         B(0,2.297,clear+.004,3.651,2.328,.159,ink,7)
         image('view',0,2.487,clear+.103,3.486,1.382)
         image(n?'bar':'dining',0,1.518,clear+.105,3.318,.451)
         trim(0,2.291,clear+.097,3.689,2.409,brass,1,.043,.059)
       })
     }
     band(cx,y+.029,cz,rim-.154,.306,trimOak,5,N)
     band(cx,y+.302,cz,rim-.209,.065,bronze,1,N)
     band(cx,y+1.003,cz,rim-.137,.089,0x563c2a,1,N)
     if(near)for(let j=0;j<32;j++){
       const a=TAU*j/32,x=cx+(rim-.121)*sin(a),z=cz+(rim-.121)*cos(a)
       B(x,y+.596,z,.071,.923,.081,bronze,1,a)
     }
   }
   function cove(){
     // Broad stepped ceiling with an inset illuminated trough, a very
     // thin perimeter slot, and a lower overhang above the back bar.
     const hole=around(cx,cz,10.197,N).slice(1),holes=n?[hole]:[hole,opening()]
     for(let [r,Y,h,c,f] of [[ring-.051,top-.121,.435,0x9e846f,7],
       [16.876,top-.342,.223,0x78503c,5],[16.284,top-.472,.183,0x836346,1],
       [13.811,top-.631,.568,0x604737,5],[12.924,top-.889,.603,trimOak,5]]){
       plate(around(cx,cz,r,N).slice(1),Y,c,f,holes)
       band(cx,Y,cz,r,h,c,f,N)
     }
     for(let [r,Y,c] of [[17.313,top-.217,light],[16.208,top-.509,gold],
       [13.793,top-.672,0xffc375],[12.891,top-.93,light]]){
       band(cx,Y,cz,r,.041,c,2,N)
     }
     for(let j=0;j<(near?36:18);j++){
       const a=j*TAU/(near?36:18)
       G(cx,y,cz,a,()=>{
         B(0,h-.419,16.463,.041,.139,1.289,brass,1)
         if(j%2===0){
           B(0,h-.711,13.523,.121,.201,.188,brass,1)
           B(0,h-.811,13.522,.167,.037,.17,light,2)
         }
       })
     }
   }
   function floor(){
     const r=spinR+.004
     const hole=around(cx,cz,r,N).slice(1)
     m.plate(around(cx,cz,ring-.142,N).slice(1),y+.012,velvet,21,[hole])
     m.band(cx,y-.09,cz,r,.113,bronze,1,N)
     // The service aisle, plumbing and banquettes remain fixed. The
     // outer carpet, window seating and diners rotate around them.
     if(n===0){
       for(let i=-5;i<=5;i++){
         const a=H+i*.357
         G(cx,y,cz,a,()=>{
           B(0,.659,11.626,3.986,1.227,.182,0x542921,5)
           B(0,1.283,11.619,3.981,.073,.249,brass,1)
           if(!near||i%2) return
           B(1.576,.515,12.063,.569,1.008,.814,0x3f2722,5)
           B(1.579,1.021,12.063,.609,.063,.862,brass,1)
           profile(1.573,1.051,12.066,.124,.412,.126,0xffbe66,8,9,4)
         })
       }
     }else{
       for(let d of S)for(let j=0;j<3;j++){
         if(d>0&&j<2)continue
         const a=-H+d*(.988+j*.398)
         G(cx,y,cz,a,()=>{
           // Alcoves face the windows. Their backs sit over the joint.
           B(0,.367,11.719,3.876,.586,.862,0x181723,6)
           B(0,.781,11.389,3.893,.765,.183,0x172330,6)
           B(0,1.179,11.393,3.903,.048,.168,brass,1)
           for(let j of S){
             B(j*1.572,.773,11.593,.442,.496,.179,0x82543c,6,-j*.16,-.139,j*.07)
             profile(j*.893,.066,12.529,.177,.593,.183,bronze,1,7,0)
             profile(j*.893,.619,12.527,.379,.064,.373,0x302527,7,10,0)
             profile(j*.892,.681,12.524,.077,.252,.079,0xffc57b,30,7,4)
           }
         })
       }
     }
   }
   function shelves(){
     // A warm backlit wall wraps the eastern half of the cocktail bar.
     // The lower level uses a darker oak screen with a ribbon of brass.
     const a=H-.904,b=H+.904
     if(!n){
       for(let j=0;j<9;j++){
         G(cx,y,cz,H+(j-4)*.393,()=>{
           B(0,2.428,11.349,3.748,1.316,.226,0x6e4131,17)
           image(j%2?'tile':'view',0,2.426,11.485,3.319,.997,0,10)
           trim(0,2.427,11.482,3.493,1.119,brass,1,.044,.049)
           B(0,3.179,11.501,3.521,.064,.142,light,2)
         })
       }
       return
     }
     const N=near?23:16
     band(cx,y+.019,cz,11.823,1.071,0x6b4129,17,N,a,b)
     band(cx,y+.133,cz,11.911,.106,brass,1,N,a,b)
     band(cx,y+1.061,cz,12.193,.113,0x382623,7,N,a,b)
     band(cx,y+1.177,cz,12.236,.048,brass,1,N,a,b)
     join(arc(cx,y+1.224,cz,11.079,a,b,N),arc(cx,y+1.224,cz,12.234,a,b,N),0x543525,7)
     band(cx,y+1.209,cz,11.177,2.798,0xeba263,8,N,a,b)
     for(let j=-3;j<=3;j++){
       const theta=j*.254+H
       G(cx,y,cz,theta,()=>{
         B(-1.382,2.607,11.149,.083,2.93,.264,0x513323,1)
         for(let h=0;h<4;h++){
           const y=1.329+h*.643
           B(0,y,11.387,2.91,.066,.517,bronze,1)
           B(0,y-.054,11.518,2.889,.043,.134,light,2)
           if(near)for(let i=0;i<6;i++){
             const x=(i-2.5)*.398,v=11.47+.046*cos(j*3.47+i*.97)
             const c=[0x6f3220,0x203f26,0xa46024,0xcb8e39,0x552625,0x694225][(i+h+3+j)%6]
             profile(x,y+.036,v,.091,.402+.104*cos(2.531*i+j*.87+h*.987),.087,c,7,5,2)
             if(i%2)B(x,y+.187,v+.087,.114,.116,.014,0xe5c18f,7)
           }
         }
         if(j%2===0){
           R(0,2.844,12.447,0,h-.683,12.447,.036,brass,1,5)
           t.O(0,2.936,12.439,.351,.379,.349,0xffcf83,30)
           B(0,2.939,12.79,.031,.704,.047,brass,1)
         }
       })
     }
   }
   k.phases(foyer,cove,floor,shelves,function seating(){
     furniture(t,s,4+n,s.boards[n].fixed)
     furniture(m,s,4+n,s.boards[n].mobile)
   })
 }
 // The documented ground plan puts the porte-cochère east of the
 // central bank. The theatre occupies the quieter western return.
 // Two glazed vestibules connect the arrival lane to the public lobby.
 const curbX=22.317,glassX=15.342,driveX=31.512,entryZ=13.467
 function apron(t,ext,s){
   const {k,G,B,P,O,R,plate,sheet,trim,edge,near,image,band,profile}=t
   const cream=0xdac4a7,flash=0xffdf91,umber=0x523425,black=0x252024
   function court(){
     const x=(glassX+curbX)*.5,u=(curbX+driveX)*.5
     B(x,ground-.137,.417,curbX-glassX,.274,59.51,0xcbbaa6,4)
     B(u,ground-.141,.424,driveX-curbX,.282,59.489,0x8b8074,20)
     B(curbX,.097,.406,.184,.194,59.591,cream,4)
     B(driveX-.795,.058,.428,1.314,.027,59.426,0xccc2b7,4)
     B(u-.363,.061,.412,.121,.023,59.438,cream,4)
     for(let [v,d] of [[-30.104,1.987],[30.918,1.582]])B(23.426,ground-.133,v,16.18,.247,d,0xab998b,4)
     for(let j=-3;j<=3;j++){
       const z=j*9.51
       R(curbX,.055,z,curbX,6.481,z,.561,0xb5a795,4,near?16:8)
       if(near){
         for(let h of [.15,.381,1.969,3.791,5.704])
           band(curbX,h,z,h<1?.612:.566,h<1?.109:.026,h<1?bronze:0x827363,1,14)
         for(let dir of S){
           G(curbX,2.466,z,dir>0?0:PI,()=>{
             B(0,0,.51,.527,.784,.124,0x383437,1)
             image('mark',0,.133,.582,.463,.216)
             image(dir>0?'north':'south',0,-.137,.584,.476,.176)
           })
         }
       }
     }
     G(driveX-.043,0,.438,-H,()=>{
       B(0,3.296,0,59.527,6.521,.153,0x574843,4)
       B(0,.561,.174,59.469,1.039,.256,0x736050,4)
       for(let j=-3;j<=3;j++){
         const x=j*8.401
         B(x,3.437,.109,8.24,4.825,.148,j%2===0?0x49352a:0x413433,5)
         B(x,5.896,.224,8.27,.139,.267,brass,1)
         if(j%2){
           image(j===3?'bridge':j===1?'direction':j===-1?'city1':'blade',x,3.481,.207,7.986,4.513,0,10)
           trim(x,3.477,.199,8.093,4.634,0x87613d,1,.074,.11)
         }else{
           image(j?'entry':'drive',x,3.492,.226,j?5.252:6.618,.948)
           if(near)for(let d of S)B(x+d*3.732,3.476,.218,.033,4.038,.086,flash,2)
         }
       }
     })
     B(23.423,6.516,.422,16.178,.131,59.452,cream)
   }
   function skylights(){
     const x=26.491,z0=.316,w=7.327
     for(let j=-7;j<=7;j++){
       const z=z0+j*3.943
       B(x,6.343,z,w,.221,3.772,0x806551,5)
       if(abs(j)%3===1){
         B(x,6.192,z,w-.354,.128,3.53,0xf8eee6,2)
         if(near){
           for(let i=-7;i<=7;i++)B(x+i*.444,6.098,z,i%4?.027:.061,.078,3.505,umber,1)
           for(let i=-3;i<=3;i++)B(x,6.091,z+i*.454,w-.381,.082,i%3?.027:.094,umber,1)
         }
       }else{
         B(x,6.23,z,w-.291,.093,3.48,ivory)
         if(near){
           B(x,6.182,z,w-.747,.079,3.168,0xd4b17b,7)
           B(x,6.141,z,w-1.163,.071,3.005,0xf3dfba,2)
         }
         R(x,5.959,z,x,6.172,z,1.296,0x745132,1,14)
         R(x,5.927,z,x,5.997,z,1.214,0xffc15e,2,14)
         B(x,5.899,z,.071,.058,2.411,0x6a3c1f,1)
         B(x,5.891,z,2.408,.051,.069,0x593319,1)
       }
       for(let X of [16.736,19.863]){
         B(X,6.384,z,.228,.151,.231,0x69513c,1)
         B(X,6.301,z,.146,.039,.149,pearl,2)
       }
     }
     for(let x of [21.684,22.651,30.213]){
       B(x,6.26,.361,.244,.49,59.35,0xb8a18a)
       B(x,6.017,.369,.117,.056,59.32,flash,2)
     }
   }
   function portals(){
     const x=glassX
     for(let [u,v]of [[-29.342,-entryZ-2.415],[-entryZ+2.415,entryZ-2.415],[entryZ+2.415,30.167]]){
       const z=(u+v)*.5,w=v-u,n=ceil(w/1.983)
       P(x,3.267,z,w,6.533,0x6a8090,9,H)
       B(x,.179,z,.231,.264,w,0x705d49,1)
       B(x,3.687,z,.274,.162,w,brass,1)
       B(x,5.979,z,.234,.912,w,0x55473d,1)
       for(let j=0;j<=n;j++){
         const q=u+j*w/n
         B(x,3.116,q,.164,6.266,.089,0x76583b,1)
         if(j&&j<n&&j%3===1&&near){
           B(x+.07,2.77,q,.293,5.379,.526,0x604932,4)
           B(x+.234,2.993,q,.054,3.008,.113,light,2)
         }
       }
     }
     for(let side of S){
       const z=entryZ*side
       G(x,0,z,H,()=>{
         B(0,4.956,0,4.889,3.019,.196,0x644333,5)
         B(0,4.162,.192,5.718,1.097,.476,0x211f22,7)
         image('hotel',0,4.185,.449,5.504,.839)
         image('elevators',0,3.198,.371,3.316,.533)
         B(0,3.209,.266,3.481,.621,.168,black,7)
         image('entry',0,4.051,-.118,4.53,.726,PI)
         for(let d of S){
           B(2.422*d,1.857,0,.161,3.693,.461,bronze,1)
           B(2.429*d,1.876,.238,.057,3.221,.033,light,2)
           B(2.249*d,1.616,-.941,.087,3.024,1.891,0x6b8995,9)
           B(2.245*d,1.647,-1.886,.118,3.154,.123,bronze,1)
           B(2.191*d,1.381,-1.543,.049,1.172,.066,brass,1)
         }
         B(0,.073,-.127,4.728,.037,2.557,0x514a41,3)
       })
     }
   }
   function vestibule(){
     const outline=[[-14.065,-29.327],[glassX,-29.327],[glassX,30.164],[-14.065,30.164],
       [-14.065,10.307],[5.609,10.307],[5.609,-10.692],[-14.065,-10.692]]
     plate(outline,.054,0xe3d7c4,4)
     plate(outline,6.428,0xd4c5ae)
     const limits=[[-14.086,10.314],[5.61,10.314],[5.61,-10.695],[-14.086,-10.695]]
     for(let i=1;i<=3;i++){
       const [u,v]=limits[i-1],[U,V]=limits[i]
       // Face the circulation side of each wall.
       edge(u,v,U,V,w=>{
         B(0,3.246,0,w,6.519,.119,0x7c573b,5)
         B(0,.252,.079,w,.43,.168,0x795d48,4)
         B(0,4.631,.076,w,.784,.207,0x48342d,5)
         B(0,4.106,.164,w,.034,.133,light,2)
           for(let j=-2;j<=2;j++){
           const x=j*w/5
           B(x,2.186,.126,w*.188,3.239,.195,0x302a29,7)
           image(j?['city0',i===3?'storm':'bridge','mark','city1',i===1?'roast':'direction'][j+2]:'mark',x,2.293,.238,w*.16,j?2.717:1.073,0,j?10:11)
           if(near)B(x+w*.096,2.263,.196,.053,3.489,.058,flash,2)
         }
       })
     }
     // A dark wainscot recedes behind the glass elevator on the first
     // level. Keep the landing identifier face on the cabin side.
     B(5.442,2.923,cz,.147,5.817,7.891,0x3e322f,17)
     for(let side of S){
       for(let j=-2;j<=2;j++){
         const x=j*5.919+.579,z=side*17.309
         B(x,6.273,z,5.762,.304,12.643,0xc6b69f)
         B(x,6.126,z,5.519,.056,12.299,0xffe8bb,2)
         B(x,6.044,z,5.278,.216,12.064,0xd3bfa4,4)
         if(near)for(let q of [-3.577,0,3.577]){
           R(x,5.889,z+q,x,6.082,z+q,.134,bronze,1,6)
           R(x,5.871,z+q,x,5.964,z+q,.091,light,2,6)
         }
       }
       if(side===1)for(let x of [6.671,13.884]){
         B(x,6.228,cz,.253,.394,22.776,0xa37a50,5)
         B(x,6.021,cz,.091,.081,22.763,flash,2)
       }
       // A person coming from either motor-court door can see which way
       // to turn toward the common elevator bank before reaching the wall.
       G(-13.051,0,entryZ*side,H,()=>{
         B(0,3.343,0,4.587,.798,.192,jet,7)
         B(0,2.925,.003,4.561,.063,.103,brass,1)
         image('elevators',-side*.28,3.337,.127,3.524,.507)
         for(let d of S){
           R(d*1.547,3.751,0,d*1.547,6.043,0,.019,bronze,1,6)
           B(1.886*side,3.342+d*.097,.114,.292,.069,.066,ivory,2,0,0,-side*d*.792)
         }
       })
       B(.683,.069,entryZ*side,28.678,.021,2.566,0x5b4853,3)
       for(let q of S)B(.647,.083,entryZ*side+q*1.109,28.578,.008,.044,0xc8a783,3)
     }
   }
   function concession(){
     // Coffee concession along the south wall and glass ticket counters
     // on the north wall. Placement includes clear entries on each side.
     for(let d of S){
       const x=d>0?-6.318:-.91,z=d>0?27.014:-26.831
       G(x,0,z,d>0?PI:0,()=>{
         B(0,2.651,-.514,11.549,5.292,1.942,0x533e30,5)
         B(0,5.054,.983,11.661,.813,4.562,0x473229,5)
         B(0,4.587,3.207,11.716,.154,.428,bronze,1)
         B(0,4.472,3.222,11.658,.074,.173,light,2)
         B(0,3.891,3.062,6.933,1.058,.363,jet,7)
         image(d>0?'coffee':'tickets',0,3.884,3.261,6.481,.866)
         for(let j=-2;j<=2;j++){
           const u=j*2.224
           if(d>0){
             B(u,2.862,.537,2.116,1.209,.208,jet,7)
             image(abs(j)===2?'roast':j===-1?'menu':j===1?'espresso':'coffee',u,2.863,.664,2.041,1.102,0,11)
             for(let m=0;m<3;m++){
               B(u,.813+.438*m,.649,2.137,.091,.592,bronze,1)
               if(near)for(let q=0;q<5;q++){
                 const x=u+.364*(q-2),h=.162+.044*(q%2)
                 B(x,.939+m*.438,.617,.199,h,.212,(q+j)%2?0x7e643e:0x244d42,7)
                 B(x,.994+m*.438,.728,.093,.078,.027,ivory,1)
               }
             }
           }else{
             B(u,2.173,.64,2.071,2.863,.313,0x322527,7)
             image(j===0?'willCall':abs(j)===1?'storm':'city1',u,2.152,.824,1.846,2.273)
             B(u,2.264,2.772,2.157,2.503,.039,pane,9)
             B(u+1.077,2.339,2.787,.077,2.648,.127,bronze,1)
           }
         }
         B(0,.527,3.088,11.398,.989,1.442,d>0?0x584431:0x462a2e,17)
         B(0,1.022,3.093,11.53,.136,1.573,0xdfd0bd,4)
         B(0,.841,3.811,11.394,.047,.081,light,2)
         if(!near)return
         for(let j=-2;j<=2;j++){
            const x=j*2.211
            // The customer screen and contactless reader sit on the public
            // edge. There is a clear worktop in front of both staff members.
            B(x,1.172,3.239,.393,.159,.238,jet,7)
            B(x,1.361,3.211,.441,.289,.066,steel,7,0,.114)
            image(d>0?'coffee':'tickets',x,1.359,3.251,.389,.217,0,11,.114)
            B(x-.438,1.159,3.561,.211,.107,.256,jet,7,0,.221)
            B(x-.439,1.216,3.578,.174,.023,.17,0x529499,7,0,.221)
            B(x+.678,1.344,3.379,.314,.446,.056,brass,1)
            image(d>0?'roast':'storm',x+.678,1.342,3.414,.291,.419)
            if(d>0){
               // Ceramic mugs, steel steamer, paper sleeves and folded bags.
               if(j===0){
                  B(x,1.369,2.537,.754,.523,.361,steel,1)
                  B(x,1.501,2.738,.77,.211,.121,iron,7)
                  for(let t of S){
                     const X=x+t*.173
                     B(X,1.357,2.79,.112,.077,.157,bronze,1)
                     R(X,1.103,2.806,X,1.243,2.806,.071,ivory,7,8)
                     R(X,1.234,2.806,X,1.254,2.806,.059,0x573229,7,8)
                     R(X,1.525,2.774,X,1.525,2.817,.049,pearl,2,7)
                  }
               }else if(abs(j)===2){
                  for(let m=-2;m<=2;m++){
                     const X=x+.253*m
                     B(X,1.237,2.633,.192,.285,.131,m%2?0xc29464:0xd9c19b,5)
                     B(X,1.39,2.641,.199,.041,.084,bronze,1)
                     B(X,1.219,2.706,.128,.147,.03,m%2?teal:0x592827,7)
                  }
               }else for(let t of S){
                  const X=x+t*.471
                  R(X,1.082,2.727,X,1.29,2.727,.071,ivory,7,8)
                  R(X,1.169,2.727,X,1.261,2.727,.076,0x165741,7,8)
                  R(X,1.276,2.727,X,1.313,2.727,.081,jet,7,8)
               }
            }else{
               B(x,1.948,2.849,.219,.221,.033,iron,1)
               for(let t of S)B(x+t*.211,1.384,2.819,.061,.533,.086,bronze,1)
               for(let q=0;q<4;q++)
                  B(x+.378,1.103+.027*q,3.001,.202,.028,.331,q%2?pearl:0xf9dc80,4,q*.024)
            }
         }
       })
     }
   }
   function lobby3D(){
     const {B,image}=ext
     for(let d of S){
       const z=d>0?30.193:-29.367,door=d>0?2.643:-10.213
       for(let [x,X] of [[-14.339,door-1.734],[door+1.734,glassX]]){
         const w=X-x,n=ceil(w/1.865),u=(x+X)*.5
         B(u,2.891,z,w,5.701,.061,0x506b76,9)
         B(u,.211,z,w,.404,.298,0x615447,4)
         B(u,3.661,z,w,.124,.234,0x726152,1)
         B(u,5.989,z,w,1.111,.251,0x765b4b,17)
         for(let j=0;j<=n;j++)B(x+j*w/n,2.811,z,.079,5.632,.229,0x5d493b,1)
       }
       G(door,0,z,d>0?0:PI,()=>{
         for(let s of S){
           B(s*1.732,1.971,.031,.202,3.897,.252,bronze,1)
           B(s*1.52,1.788,-.853,.068,3.469,1.741,0x657597,9)
           B(s*1.498,1.813,-1.721,.076,3.569,.089,brass,1)
         }
         B(0,4.932,0,3.559,2.487,.168,0x544237,5)
         B(0,4.247,.124,4.212,.993,.477,jet)
         image(d>0?'coffee':'tickets',0,4.263,.386,4.061,.821)
         B(0,.002,.561,3.532,.057,2.296,0xa9957c,4)
       })
       streetCases(ext,d,z)
       return46(ext,d)
       // High conference and theatre facades span both vestibules.
       G(8.842,0,z,d>0?0:PI,()=>{
         B(0,10.363,.102,45.833,7.689,.481,0x7f6f61,15)
         B(0,13.883,.287,46.081,.377,.469,0x433934,1)
         if(d<0)return northPanels(ext)
         B(0,12.894,.307,45.926,1.188,.232,0x423939,5)
         B(0,9.903,.397,45.592,4.789,.118,0x25212a,7)
         const n=13
         for(let j=0;j<n;j++){
           const u=(j-6)*3.468
           B(u,9.926,.439,3.331,4.626,.087,0x5a4140,17)
           B(u+1.752,9.962,.464,.082,4.816,.147,brass,1)
         }
         image(d>0?'drive':'marquis',0,10.195,.521,17.81,2.663)
         if(near)for(let j of [-5,-4,4,5]){
           image(d>0?'city0':'screen',3.468*j,9.943,.526,3.066,4.217,0,10)
           ext.trim(3.468*j,9.943,.519,3.273,4.386,bronze,1,.078,.094)
         }
       })
       G(23.506,0,z,d>0?0:PI,()=>{
         B(0,6.478,.895,16.391,.548,2.361,0x52463e,1)
         B(0,6.912,1.981,16.528,1.438,.37,jet,7)
         image(d>0?'drive':'hotel',0,6.943,2.191,13.707,1.107)
         B(0,6.147,2.022,16.687,.117,.369,bronze,1)
         B(0,6.059,2.043,16.513,.058,.147,light,2)
         if(near)for(let j=-9;j<=9;j++)B(.839*j,6.132,1.286,.114,.127,.119,light,2)
       })
     }
   }
   if(near)k.phases(court,skylights,portals,vestibule,concession,lobby3D)
   else k.phases(court,portals,lobby3D)
 }
 function build(k,b,lod=0){
   const s=current
   if(lod===2){k.group(X,0,Z,A,()=>farShell(k));return}
   atlas(k,()=>k.group(X,0,Z,A,()=>{
     const zone=toolkit(k,lod),street=zone(0)
     k.phases(function hotel(){massing(street)},function ledWrap(){broadway(street)})
     // LOD1 is over 150 m beyond the footprint. Avoid allocating guest
     // galleries, elevators, characters' furnishings or turntables there.
     if(lod===1){
       k.phases(function storefront(){retail(street,street,s)},function canopy(){arrival(street,street,s)},
         function outerCourt(){apron(street,street,s)},function lounge(){eighth(street,street,s)})
       return
     }
     k.phases(
       function frontage(){retail(zone(1),street,s)},function drive(){arrival(zone(2),street,s)},
       function motorCourt(){apron(zone(2),street,s)},function coffee(){furniture(zone(2),s,0,s.props[6])},
       function elevators(){elevator(zone(3),zone(10))},function loft(){atrium(zone(5),s)},
       function reception(){eighth(zone(4),street,s)},
       function furniture3(){furniture(zone(2),s,1)},function furniture8(){furniture(zone(4),s,2)},
       function furniture16(){furniture(zone(5),s,3)},
       function winding(){scarletStairs(zone(6))},
       function lowerView(){viewRestaurant(zone(6),zone(8),s,0)},
       function upperView(){viewRestaurant(zone(7),zone(9),s,1)})
   }))
 }
 const LM=window.Landmarks||={}
 if(LM.theatreTowers)LM.theatreTowers.bins=LM.theatreTowers.bins.filter(id=>+id!==1024727)
 LM.marriottMarquis={
   label:'New York Marriott Marquis',phased:true,phaseMid:true,
   bins:['1024727'],ignoreBins:['1024727'],north:29,h:175.9,
   nearRange:154,midRange:565,init,prepareView,build
 }
})()
