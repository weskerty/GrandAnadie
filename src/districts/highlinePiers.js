'use strict'
// Chelsea Piers 59–62. The survey shares an almost orthogonal frame.
// +X faces inland, −Z uptown. The origin is the gatehouse corner of 59.
// See research/highlinePiers.md for the public reference views.
;(()=>{
 const L=window.Landmarks||={}
 const {abs,max,min,round,floor,ceil,hypot,sin,cos,atan2,PI:pi,sqrt}=Math
 const tau=2*pi,half=pi*.5,S=[-1,1],mix=(a,b,t)=>a+(b-a)*t,clamp=(t,a=0,b=1)=>max(a,min(b,t))
 const north=7.9154625363950775,A=.430741173139162,C=cos(A),D=sin(A),X=-1857.5598,Z=-1751.4797
 const world=(x,z)=>[X+x*C+z*D,Z-x*D+z*C]
 const local=(x,z)=>[(x-X)*C-(z-Z)*D,(x-X)*D+(z-Z)*C]
 // Buildings retain their own survey IDs and original roof profiles.
 const rows=[
  [59,"1012256",-57.31,-131.65,-57.42,-114.84,0,-74.0101563762769,40.74561634832362],
  [60,"1012255",-171.451,-131.65,-172.715,-230.59,-114.84,-74.00996859603701,40.746644678848895],
  [61,"1085935",-285.554,-131.65,-289.14,-347.69,-230.59,-74.00977897178882,40.7476830877162],
  [62,"1012258",-362.52,-33.42,-373.26,-398.83,-347.69,-74.00849039114303,40.74831163142129]
 ]
 const apron=[[ -80.647,-27.862],[-194.332,-145.157],[-308.968,-259.781]]
 const names=['Golf Club','Fitness and Pier Sixty','Sky Rink','Field House']
 const deck=3.797,waterfront=-73.751,bulkhead=-66.857,limit=-267.181
 const marine=0x345881,cobalt=0x285ea0,blue=0x1e4d87,navy=0x263c57,sky=0x7395b2,grey=0x909ba3
 const steel=0x858d8d,iron=0x494e4e,shadow=0x202727,black=0x171c1d,silver=0xb8bfbd,edge=0x65706f
 const white=0xe3e5e2,plaster=0xd4d6d3,cream=0xe3d9c2,red=0xba2925,oxide=0x922e28,rust=0x82402d
 const ivory=0xe6d9be,umber=0x70432b,oak=0xa26539,wood=0x714e39,stone=0xa4a096,concrete=0x8e8e86
 const charcoal=0x34393b,slate=0x454b4a,forest=0x215047,bottle=0x274f4d,sand=0xd4c6ad,gold=0xf4ba41
 const open=(q,t,w=0)=>abs(q-t)<w
 const facing=-57.31,tierH=3.914,teeX=-87.251,rangeWest=-265.72,rangeA=-77.865,rangeB=-34.662
 const bayW=2.742,bayZ=i=>facing+bayW*(i-6),bayX=i=>teeX+.025*(i-6)**2
 const floorY=i=>deck+i*tierH
 const liftX=-71.174,liftZ=-65.039
 const liftLabels=['Golf Club lobby','Second tier','Third tier','Top tier']
 const st={left:-77.567,right:-73.524,z:-61.847,run:.314,n:11,pad:1.696}
 st.du=st.n*st.run
 st.back=st.z-st.du-st.pad
 st.mid=(st.left+st.right)*.5
 const net=(x,z)=>x< -88.849&&x>rangeWest-.019&&z>rangeA-.133&&z<rangeB+.133
 const inStair=(x,z)=>x>=st.left&&x<=st.right&&z<=st.z+.001&&z>=st.back
 function stairY(x,z,y){
    let ratio=clamp((st.z-z)/st.du)
    const a=min(st.n,ceil(ratio*st.n-1e-4))*.5/st.n
    const t=x<st.mid?a:1-a
    const n=clamp(round((y-deck)/tierH-t),0,2)
    return floorY(n+t)
 }
 function land(i,x,z){
    if(z<rows[i][5]-.001||z>rows[i][6]+.001||x>1.426)return false
    if(x>=waterfront-.001){
       if(i===3){
          if(z< -382.216&&x< -60.525)return false
          if(z< -387.649&&x> -30&&z< -387.661+.376*x)return false
       }
       return true
    }
    return i<3&&x>=limit-.001&&z>apron[i][0]&&z<apron[i][1]
 }
 const lower59=(x,z)=>x> -80.858&&x< -54.219&&z> -75.547&&z< -39.073
 const teeArea=(x,z)=>x>=-88.874&&x<=-80.812&&z>=-75.563&&z<=-39.055
 function elevation(i,x,z,y){
   if(i===0){
      if(inStair(x,z))return stairY(x,z,y)
      if(teeArea(x,z)||lower59(x,z)){
         if(x< -65.728)return floorY(clamp(round((y-deck)/tierH),0,3))
         return deck
      }
   }
   return land(i,x,z)?deck:null
 }
 function golfBlock(x,z,y){
    if(teeArea(x,z)){
       if(x< -87.799||z< -74.934||z> -39.686)return true
       const i=round((z-facing)/bayW)+6,v=abs(z-bayZ(i))
       // Keep the rear walkway open across all thirteen stations.
       if(x< -84.319&&v>bayW*.5-.173)return true
       if(abs(x+81.717)<.41&&v>.507)return true
       return false
    }
    if(!lower59(x,z))return false
    if(z< -75.214||z> -39.411)return true
    if(x<-80.436&&abs(z-facing)>1.442)return true
    if(x> -54.874&&abs(z-facing)>1.55)return true
    if(x> -66.358&&abs(z-facing)>3.302)return true
    if(x> -66.495&&x< -65.702&&abs(z-facing)>1.583)return true
    if(x> -66.201&&y>deck+2.641)return true
    if(abs(x-liftX)<1.598&&abs(z-liftZ)<1.553){
       const u=abs(x-liftX),v=z-liftZ
       return u>1.108||v< -1.123||u>.718&&v>1.083
    }
    if(x>=st.left-.257&&x<=st.right+.263&&z<=st.z+.011&&z>=st.back-.251){
       if(x<st.left+.211||x>st.right-.207||z<st.back+.191)return true
       if(z>=st.z-st.du&&abs(x-st.mid)<.136)return true
       if(z>st.z-.09&&x>st.mid&&y<deck+.837)return true
       if(z>st.z-.09&&x<st.mid&&y>floorY(3)-.85)return true
    }
    if(x> -79.621&&x< -67.681&&abs(z+53.64)<.541)return true
    if(x> -79.519&&x< -67.671&&abs(z+42.296)<.453)return true
    if(z> -50.352&&z< -48.141)for(let u of [-78.511,-75.222,-71.941,-68.868])if(abs(x-u)<1.112)return true
    return false
 }
 const gateWidth=i=>[9.76,10.54,10.97,5.171][i]
 function passage(i,x,z){
    const c=rows[i][2],u=abs(z-c)
    if(i===0&&x< -54.663&&u<18.374)return true
    if(i<3&&u<gateWidth(i))return true
    if(i===3&&u<4.843)return true
    return x> -45.086&&x< -33.541
 }
 function blocked(i,x,z,y){
    if(z<rows[i][5]-.171||z>rows[i][6]+.171||x>3.582||x<limit-.21||y>28.891)return false
    const c=rows[i][2],d=abs(z-c)
    if(i===0){
       if(net(x,z))return true
       if(x> -54.649&&x< -50.161){
          const d=abs(z-facing)
          if(abs(x+51.617)<.507&&abs(d-1.839)<.507)return true
          if(abs(x+52.211)<.263&&(abs(d-3.649)<.269||abs(d-8.131)<.259))return true
          if(abs(x+51.047)<.351&&abs(d-7.829)<.338)return true
          if(abs(x+50.938)<.47&&abs(d-3.637)<.845)return true
       }
       if(teeArea(x,z)||lower59(x,z))return golfBlock(x,z,y)
    }
    if(!land(i,x,z))return false
    if(x<waterfront+.628&&i<3&&(z<apron[i][0]+.376||z>apron[i][1]-.376||x<limit+.388)){
       if(x<waterfront+.626&&(z<apron[i][0]+.387||z>apron[i][1]-.394))return true
       if(x<limit+.388)return true
    }
    if(x<=waterfront+.399&&(i===3||z<apron[i][0]+.151||z>apron[i][1]-.161))return true
    if(x>=bulkhead-.222&&x<.267&&!passage(i,x,z))return true
    if((i===1||i===2)&&x<waterfront-.074&&x> -258.456&&d<18.392)return true
    if((i===1||i===2)&&d>=18.392&&d<20.091&&stairHouses.some(p=>abs(x-p)<5.581))return true
    if(i===1||i===2){
       if(x> -74&&x< -72.348&&d>gateWidth(i)-.015&&d<gateWidth(i)+7.147)return true
       if(x< -258.335&&x> -259.936&&abs(d-14.911)<3.276)return true
       const rz=z<c?apron[i][0]:apron[i][1]
       if(abs(z-rz)<.892&&x< -83&&abs((x+84.171)/21.74-round((x+84.171)/21.74))<.031)return true
    }
    if(i!==0&&x< -60.634&&x>bulkhead-.36&&d<gateWidth(i))return false
    if(x> -54.255&&x<.14&&d<gateWidth(i)){
       // Riveted supports for the upper trusses.
       for(let u of [-48.847,-30.592,-12.337])if(abs(x-u)<.648&&abs(d-3.554)<.643)return true
    }
    return false
 }
 function liftCalls(x,z){
    const calls=[]
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
       calls.push({x:liftX-x,z:liftZ-z,y:floorY(i),r:.942,
          name:liftLabels[j],building:'Pier 59',bank:'Pier 59',cabin:'chelseaGolf',
          landingLabel:liftLabels[i],fromFloor:i+1,toFloor:j+1,duration:3.61+.638*abs(i-j),
          to:{x:liftX-x,z:liftZ-z,y:floorY(j),yaw:pi,pitch:-.072,fov:67}})
    }
    return calls
 }
 function register(i,row){
    const [id,bin,c,x,z,a,b,lon,lat]=row
    const key='chelseaPier'+id
    const p=L[key]={label:'Pier '+id+' · '+names[i],lon,lat,north,bins:[bin],ignoreBins:[bin],absoluteY:true,
       w:i===3?84:281,depth:b-a+3.617,h:i===0?58:30,
       phased:true,phaseMid:true,phaseFar:true,nearRange:68.5,midRange:353,farRange:1250,
       walk(u,v,y){return elevation(i,u+x,v+z,y-1.655)},
       block(u,v,y){return blocked(i,u+x,v+z,y-1.655)},
       build(k,b,lod=0){makePier(k,b,lod,i)},
       access:{x,z,a,b,c,deck,world,local,route:q=>q.map(([u,v])=>[u-x,v-z])}}
    if(i===0){
       p.lifts=liftCalls(x,z)
       p.init=installGolf
    }
 }

// A single physics state per world. The rendered ball and aim rings
// belong to the near mesh and can be unloaded without adding callbacks.
const sessions=new WeakMap(),yd=.9144
const goals=[
 [46,-49.61,3.08,0xcfb95b],[73,-66.18,3.669,0xf3e5cc],
 [101,-56.839,4.369,0xe4c569],[128,-45.884,4.022,0xe4d6bf],
 [151,-66.578,5.128,0xefcc57],[177,-56.726,5.884,0xe6dbbf]
].map(([yard,z,r,col])=>({yard,x:teeX-yd*yard,z,r,col}))
function aim(d,x,z,eye){
 const tier=round((eye-1.655-deck)/tierH),bay=round((z-facing)/bayW)+6
 if(tier<0||tier>=4||bay<0||bay>12||abs(z-bayZ(bay))>1.124||
    x> -84.347||x< -87.806||abs(eye-1.655-floorY(tier))>.287)return false
 if(!d.k.camera?.getWorldDirection||d.k.flying)return false
 const q=d.k.camera.getWorldDirection(d.look),dx=q.x*C-q.z*D,dz=q.x*D+q.z*C
 if(dx>-.266)return false
 d.bay=bay;d.tier=tier
 const u=bayX(bay),v=bayZ(bay),targetY=deck+.128
 // Unproject the center of view onto the grass. A small angular
 // capture around each circle helps at the nearly level lower tees.
 let t=min(203,(eye-targetY)/max(.001,-q.y))
 let X=min(u-12,x+dx*t),Z=z+dz*t,tolerance=.0135
 d.goal=null
 for(let g of goals){
    const a=g.x-x,b=targetY-eye,c=g.z-z,n=hypot(a,b,c),w=(a*dx+b*q.y+c*dz)/n
    const off=sqrt(max(0,2-2*w))
    if(off<tolerance){X=g.x;Z=g.z;d.goal=g;tolerance=off}
 }
 const yaw=clamp(atan2(Z-v,u-X),-.569,.569)
 d.yards=clamp(hypot(X-u,Z-v)/yd,20,201)
 d.tx=u-cos(yaw)*yd*d.yards
 d.tz=v+sin(yaw)*yd*d.yards
 d.ox=u;d.oz=v;d.oy=floorY(tier)+.134
 return true
}
function shot(u,v,h,x,z){
 // Linear air drag has an analytic solution. Match the requested
 // carry and keep launch speed within plausible range for a driver.
 const d=hypot(x-u,z-v),g=9.81,k=.115,f=clamp(1.625+sqrt(d)*.275,2.6,5.42)
 const step=t=>(1-Math.exp(-k*t))/k,a=step(f),H=deck+.128
 const vx=(x-u)/a,vz=(z-v)/a,vy=(H-h+g*f/k)/a-g/k
 function point(t){
    const b=step(t)
    return [u+b*vx,h+b*(vy+g/k)-g*t/k,v+b*vz]
 }
 // Clip against the two side curtains and rear catching net.
 const hit=(end,off,v0)=>v0? -Math.log(max(.001,1-k*(end-off)/v0))/k:Infinity
 const left=hit(rangeWest,u,vx),side=hit(vz<0?rangeA:rangeB,v,vz)
 const length=min(f,left,side)
 const [X,Y,Z]=point(length),net=length<f-.0001
 const target=net?null:goals.find(g=>hypot(X-g.x,Z-g.z)<g.r)
 const yard=round(hypot(X-u,Z-v)/yd)
 const roll=net?.711:min(4.563,max(.422,d*.031))
 function pos(t){
    if(t<=length)return point(max(0,t))
    const q=t-length
    if(net)return [X+min(.436,q*.479),max(H,Y-q*q*5.2),Z-Math.sign(vz)*min(.281,.397*q)]
    const w=1-Math.exp(-q*3.3)
    const y=H+.526*abs(sin(8.2*q))*Math.exp(-2.4*q)
    return [max(rangeWest+.177,X+vx*w*roll*k*.147),y,clamp(Z+vz*w*roll*k*.147,rangeA+.1,rangeB-.1)]
 }
 return {u,h,v,point,pos,length,net,target,yard,time:0}
}
function game(k){
 let d=sessions.get(k)
 if(d)return d
 d={k,look:new k.T.Vector3(),bay:-1,tier:0,shots:0,hits:0,ready:false,active:null,last:null,hold:0,
   menu:{label:'',trigger(){
      if(!d.ready||d.active&&d.active.time<d.active.length)return
      d.shots++
      d.last=null;d.hold=0
      d.active=shot(d.ox,d.oz,d.oy,d.tx,d.tz)
      d.active.slot=d.tier*13+d.bay
      k.hitChime?.(1.913,.1)
   }}}
 sessions.set(k,d)
 return d
}
function progress(d,dt){
 const f=d.active
 d.hold=max(0,d.hold-dt)
 if(!f)return
 const old=f.time
 f.time+=dt
 if(old<f.length&&f.time>=f.length){
    d.last=f
    if(f.target){d.hits++;d.k.hitChime?.(1.411,-.13)}
    d.hold=3.387
 }
 if(f.time>f.length+(f.net?2.89:1.85))d.active=null
}
function stop(k,x,z,eye){
 if(x< -1974||x> -1931||z< -1797||z> -1745||!k.world)return null
 const d=game(k)
 d.ready=aim(d,...local(x,z),eye)
 if(!d.ready)return null
 if(d.last&&d.hold>0){
    const q=d.last
    d.menu.label=(q.net?'Net':q.target?'On target':'Carry')+' · '+q.yard+' yd   ·   '+d.hits+' / '+d.shots+' hits'
 }else if(d.active)d.menu.label='In flight · '+round(d.active.yard*clamp(d.active.time/d.active.length))+' yd'
 else d.menu.label=(d.goal?'Target':'Drive')+' · '+round(d.yards)+' yd   ·   Bay '+(d.tier*13+d.bay+1)
 return d.menu
}
function installGolf(k){
 if(!k.animate||!k.shared||k.shared.pierGolfReady)return
 k.shared.pierGolfReady=true
 const d=game(k)
 let site
 k.animate(function golfMotion(time,dt){
    if(!site)site=k.world?.marks?.places.find(o=>o.name==='chelseaPier59')
    const g=site?.group?.userData?.golf
    if(!g||!site.group.visible)return
    const [u,v]=local(k.eye.x,k.eye.z)
    if(v< -146||v>41||u>42||u< -348||k.eye.y>97)return
    progress(d,clamp(dt||0,0,.073))
    g.update(d,u,v,time)
 })
}
// Keyed wrists, rotating shoulders and a rigid shaft. The cue at 2.400 s
// is the same instant used for the ball flight, regardless of frame rate.
// time, wrists xyz, shaft direction xyz, shoulder angle, weight shift
const practice=[
 [0,.074,.764,.419,-.073,-.631,-.419,.033,.004],
 [.643,.04,.746,.403,-.052,-.632,-.403,-.01,.002],
 [1.213,.15,.781,.446,.617,-.531,-.382,-.187,.049],
 [1.681,.461,1.178,.591,.65,.364,-.254,-.706,.072],
 [2.015,.413,1.641,.825,-.722,.229,-.046,-1.057,.096],
 [2.157,.552,1.372,.737,.323,.619,-.165,-.648,.037],
 [2.297,.431,.979,.492,.669,-.315,-.191,-.396,.004],
 [2.4,-.048,.773,.412,.048,-.639,-.412,.023,-.042],
 [2.479,-.433,.925,.478,-.677,-.252,-.203,.476,-.09],
 [2.646,-.597,1.385,.664,-.178,.679,-.145,.815,-.127],
 [2.901,-.441,1.648,.841,.738,.172,.111,1.097,-.153],
 [3.396,-.469,1.677,.786,.708,.258,.164,1.198,-.166],
 [4.123,-.553,1.503,.651,.283,.688,-.055,.993,-.172],
 [4.87,-.587,1.24,.517,-.708,.103,-.152,.733,-.141],
 [5.546,-.263,.962,.447,-.135,-.627,-.363,.346,-.086],
 [7.064,.071,.891,.517,.211,-.627,-.336,.182,-.031],
 [8.461,.104,.83,.484,.076,-.639,-.31,.069,.017],
 [9.453,.074,.764,.419,-.073,-.631,-.419,.033,.004]
]
const clubLength=hypot(.048,.639,.412)
function stroke(t,next){
 let j=0
 while(j<practice.length-2&&practice[j+1][0]<t)j++
 const a=practice[j],b=practice[j+1],p=practice[max(j-1,0)],q=practice[min(practice.length-1,j+2)]
 const w=clamp((t-a[0])/(b[0]-a[0])),u=1-w
 for(let i=1;i<a.length;i++){
    const s=(b[i]-p[i])*(b[0]-a[0])/(b[0]-p[0])
    const r=(q[i]-a[i])*(b[0]-a[0])/(q[0]-a[0])
    next[i]=a[i]+(b[i]-a[i])*w*w*(3-2*w)+s*w*u*u-r*w*w*u
 }
}
function practiceGroup(k,parent,points,tee,mark,pale){
 const {T}=k
 const names=[
    [1,0,3,1.74,0x406e79,0x333942,0xc89365,0xe7e1d9],
    [4,0,4,3.47,0x9b483d,0x252d37,0x895033,0x21354c],
    [9,0,0,7.63,0xe8e6da,0x485c58,0x965b3a,0x965141],
    [3,1,2,6.53,0x627997,0xb19a7a,0xd5956c,0x1c2b35],
    [8,1,5,8.21,0xb1924a,0x303333,0xc78e63,0xeee9df],
    [2,2,0,3.66,0x535859,0x293039,0xc58e67,0x252c3c],
    [10,2,3,.42,0x33598b,0x998069,0x71442f,0xeeebd8],
    [2,3,1,8.05,0x875250,0x353e49,0xd39d72,0xdad0bc],
    [5,3,4,5.31,0xe8dfd3,0x343736,0x8c5139,0x2f3639],
    [10,3,5,2.37,0x244c4b,0x394552,0xba8051,0xe3dccb]
 ]
 const list=names.map(([bay,tier,goal,offset,polo,jeans,skin,hat],i)=>{
    const x=bayX(bay),y=floorY(tier),z=bayZ(bay),g=goals[goal]
    return {x,y,z,bay,tier,slot:bay+13*tier,polo,jeans,skin,hat,offset,period:10.62+i*1.012%5.311,
       f:shot(x,z,y+.134,g.x,g.z),playing:false,hidden:false}
 })
 const mat=resources.get(k).practicing
 const batch=(geo,count,material)=>{
    const mesh=new T.InstancedMesh(geo,material,count)
    mesh.name='Pier 59 · players'
    mesh.position.set(X,0,Z);mesh.rotation.y=A
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.boundingSphere=count===list.length?new T.Sphere(new T.Vector3(-178,12,facing),100):
       new T.Sphere(new T.Vector3(-86.7,10,facing),20)
    mesh.receiveShadow=true
    parent.add(mesh)
    geo.addEventListener('dispose',()=>mesh.dispose())
    return mesh
 }
 const stones=batch(new T.IcosahedronGeometry(1,0),list.length,pale)
 const balls=batch(new T.SphereGeometry(1,k.eco?6:8,k.eco?4:5),list.length*19,mat)
 const rods=batch(new T.CylinderGeometry(.889,1,1,6),list.length*18,mat)
 const shape=[balls,rods],M=new T.Matrix4(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0),color=new T.Color()
 const vec=()=>new T.Vector3()
 const base=vec(),hip=vec(),chest=vec(),head=vec(),hand=vec(),club=vec()
 const a=vec(),b=vec(),c=vec(),d=vec(),e=vec(),v=vec(),mid=vec(),size=vec()
 const next=new Float64Array(9)
 let seeded=false,last=-1,colorsDirty=true
 function draw(o,col){
    o.setMatrixAt(o.count,M)
    if(colorsDirty)o.setColorAt(o.count,color.setHex(col))
    o.count++
 }
 function oval(p,w,h,l,col,angle=0){
    M.makeRotationY(angle).scale(size.set(w,h,l)).setPosition(p)
    draw(balls,col)
 }
 function bar(a,b,w,col,r=1){
    const h=v.subVectors(b,a).length()
    Q.setFromUnitVectors(up,v.normalize())
    M.compose(mid.lerpVectors(a,b,.5),Q,size.set(w,h,w*r))
    draw(rods,col)
 }
 function player(q,t){
    stroke(t,next)
    const lean=next[8],yaw=next[7],twist=sin(yaw),turn=cos(yaw)
    const {x,y,z,polo,jeans,skin,hat}=q
    base.set(x,y,z)
    const high=clamp((next[2]-.784)*1.74),bob=.012*sin(t*2.78)
    hip.set(x+lean,y+.874+high*.055+bob,z+.871)
    chest.set(x+lean,y+1.364+high*.092+bob,z+.622+high*.158)
    hand.set(x+next[1],y+next[2],z+next[3])
    club.set(next[4],next[5],next[6]).setLength(clubLength).add(hand)
    head.copy(chest).add(a.set(-.084*twist,.219,-.116+.104*high))
    oval(hip,.169,.132,.148,jeans,.5*yaw)
    bar(hip,chest,.156,polo,1.103)
    oval(chest,.226,.124,.139,polo,yaw)
    bar(chest,head,.076,skin)
    oval(head,.104,.129,.101,skin,yaw)
    oval(a.copy(head).add(b.set(0,.074,.005)),.118,.081,.116,hat,yaw)
    oval(a.copy(head).add(b.set(-.101*twist,.041,-.109*turn)),.11,.017,.081,hat,yaw)
    oval(a.copy(head).add(b.set(-.099*twist,-.015,-.102*turn)),.022,.031,.025,skin)
    for(let s of S){
       const foot=a.set(x+.232*s,y+.147,z+.842-.024*s)
       const knee=b.set(x+.177*s+lean*.628,y+.506+bob,z+.727+high*.072)
       const pelvis=c.copy(hip).add(d.set(.087*s,0,-.056*s*twist))
       oval(foot,.083,.066,.149,0xe9e4d9,-s*.206)
       oval(knee,.086,.086,.092,jeans)
       bar(foot,knee,.075,jeans)
       bar(pelvis,knee,.097,jeans)
       const shoulder=a.copy(chest).add(b.set(.182*s*turn,.025*s*twist,-.182*s*twist))
       const grip=b.lerpVectors(hand,club,.048*s)
       const normal=c.subVectors(grip,shoulder)
       const L=normal.length()
       normal.normalize()
       d.set(.53*s,-.85,.163).addScaledVector(normal,-d.dot(normal)).normalize()
       const elbow=e.lerpVectors(shoulder,grip,.498).addScaledVector(d,sqrt(max(.00026,.346**2-L**2*.25)))
       const sleeve=c.lerpVectors(shoulder,elbow,.659)
       bar(shoulder,sleeve,.079,polo)
       bar(sleeve,elbow,.063,skin)
       bar(elbow,grip,.051,skin,.927)
       oval(elbow,.054,.057,.059,skin)
       oval(grip,.054,.061,.045,s>0?skin:ivory)
    }
    bar(hand,club,.012,silver)
    bar(a.lerpVectors(hand,club,-.115),b.lerpVectors(hand,club,.195),.019,charcoal)
    oval(club,.052,.031,.073,0x253338)
 }
 function update(time,x,z,eye,d){
    const d2=(x+86)**2+(z-facing)**2
    if(d2>205**2||eye>54)return
    if(time>last&&d2>38**2&&time-last<.042)return
    last=time
    colorsDirty=!seeded
    for(let m of shape)m.count=0
    stones.count=0
    for(let q of list){
       const active=Math.abs(z-q.z)<1.437&&x< -84.198&&x> -90.246&&abs(eye-q.y-1.655)<2.25
       const was=q.hidden,own=d.active?.slot===q.slot
       if(active||own)q.hidden=true
       else if(d2>24**2||abs(eye-q.y-1.655)>5.425)q.hidden=false
       if(was!==q.hidden)colorsDirty=true
       const t=(time+q.offset)%q.period
       const w=t-2.4
       const on=!q.hidden&&w>=0&&w<q.f.length+.87
       if(on){
          const p=q.f.pos(w),r=.025+hypot(p[0]-q.x,p[2]-q.z)*.000341
          mark(stones,stones.count++,...p,r)
       }
       if(!own){
          if(on&&w<.859){tee(q.slot,0);q.playing=true}
          else if(q.playing){tee(q.slot);q.playing=false}
       }
       if(!q.hidden)player(q,t)
    }
    points.instanceMatrix.needsUpdate=true
    for(let m of shape){
       m.instanceMatrix.needsUpdate=true
       if(colorsDirty&&m.instanceColor)m.instanceColor.needsUpdate=true
    }
    if(stones.count)stones.instanceMatrix.needsUpdate=true
    seeded=true
 }
 update(0,0,0,0,{})
 return {update,list,shape,stones}
}
function gear(k,parent){
 const {T}=k,m=new T.Matrix4(),kit=resources.get(k)
 const pale=kit.golfBall??=new T.MeshBasicMaterial({color:0xfff8d6,toneMapped:false})
 const points=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),pale,53)
 points.frustumCulled=false
 const outline=kit.golfTarget??=new T.MeshBasicMaterial({color:0xffe87c,side:T.DoubleSide,toneMapped:false,depthWrite:false})
 const ring=new T.Mesh(new T.RingGeometry(.904,1,36),outline)
 ring.rotation.x=-half;ring.visible=false
 const after=kit.golfTrail??=new T.MeshBasicMaterial({color:0xffeec2,transparent:true,opacity:.535,depthWrite:false,toneMapped:false})
 const dots=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),after,13)
 dots.frustumCulled=false;dots.visible=false
 let active=-1
 const mark=(node,j,x,y,z,s)=>node.setMatrixAt(j,m.makeScale(s,s,s).setPosition(x,y,z))
 function tee(j,size=.027){
    mark(points,j,bayX(j%13),floorY(floor(j/13))+.134,bayZ(j%13),size)
 }
 for(let j=0;j<52;j++)tee(j)
 points.count=52
 for(const a of [points,dots]){
    a.geometry.addEventListener('dispose',()=>a.dispose())
    a.position.set(X,0,Z);a.rotation.y=A
 }
 parent.add(points,dots,ring)
 const players=practiceGroup(k,parent,points,tee,mark,pale)
 parent.userData.golf={players,
    update(d,x,z,time=k.time?.value||0){
       players.update(time,x,z,k.eye.y,d)
       const f=d.active
       const at=d.ready&&!k.flying&&abs(z-d.oz)<1.192&&x< -84.271&&x> -87.964&&abs(k.eye.y-d.oy-1.521)<.377
       ring.visible=Boolean(!f&&at&&d.tx>rangeWest+.34&&d.tz>rangeA+.488&&d.tz<rangeB-.488)
       if(ring.visible){
          const size=max(.334,d.yards*.0093)
          ring.position.set(X+d.tx*C+d.tz*D,deck+.155,Z-d.tx*D+d.tz*C);ring.scale.setScalar(size)
       }
       const n=f&&f.time<.755?f.slot:-1
       if(n!==active){
          if(active!==-1)tee(active)
          if(n!==-1)tee(n,0)
          active=n;points.instanceMatrix.needsUpdate=true
       }
       points.count=f?53:52
       dots.visible=!!f&&f.time<f.length+.179
       if(!f)return
       const [u,y,v]=f.pos(f.time),r=.032+hypot(u-f.u,v-f.v)*.00149
       mark(points,52,u,y,v,r)
       points.instanceMatrix.needsUpdate=true
       if(dots.visible){
          for(let j=0;j<13;j++){
             const t=f.time-(j+1)*.009
             mark(dots,j,...f.pos(t),t>0?r*(.77-.046*j):0)
          }
          dots.instanceMatrix.needsUpdate=true
       }
    }}
}

// A single family of sheet metal, masonry, glazing, range grass and lettering
// atlases is shared by the four independently streamed piers.
const resources=new WeakMap()
function materials(k){
 if(resources.has(k))return resources.get(k)
 const {T}=k,r=k.rng(2584013)
 const prepare=(n,paint,rough=.758,metal=.026,extra={})=>{
    const map=k.tex(n,n,paint)
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=k.eco?2:4
    return new T.MeshStandardMaterial({map,roughness:rough,metalness:metal,...extra})
 }
 const rib=(g,n,col)=>{
    g.fillStyle=col;g.fillRect(0,0,n,n)
    for(let x=0;x<n;x+=8){
       g.fillStyle='#101c253c';g.fillRect(x,0,2,n)
       g.fillStyle='#fffffff0';g.fillRect(x+2,0,.592,n)
       g.fillStyle='#ffffff17';g.fillRect(x+3,0,4,n)
       for(let y=8;y<n;y+=64){
          g.fillStyle='#111621cb';g.fillRect(x+3,y,1.642,1.616)
          g.fillStyle='#ffffff60';g.fillRect(x+3,y+1.685,1.857,1.07)
       }
    }
    for(let i=0;i<425;i++){
       g.fillStyle=r()>.5?'#452f2715':'#fffced21'
       g.fillRect(r()*n,r()*n,.6+r()**2*4,r()**3*n)
    }
 }
 const sheet=prepare(256,(g,n)=>rib(g,n,'#878f95'),.594,.17)
 const blueRib=prepare(256,(g,n)=>rib(g,n,'#265193'),.518,.184)
 const casement=prepare(512,(g,n)=>{
    rib(g,n,'#818791')
    for(let y=0;y<4;y++)for(let x=0;x<8;x++){
       const a=x*64,b=y*128,h=84
       if(x===2&&y===1||x===6&&y===3){g.fillStyle='#274c7c';g.fillRect(a,b,64,h+3);continue}
       g.fillStyle='#1a2f45';g.fillRect(a,b,64,h+4)
       g.fillStyle='#d0d6d2';g.fillRect(a,b,64,h)
       const gradient=g.createLinearGradient(a,b,a+16,b+h)
       gradient.addColorStop(0,'#293643')
       gradient.addColorStop(.67,['#677580','#51626e','#424f5b','#334c69','#455869'][floor(r()*5)])
       gradient.addColorStop(1,'#75828c')
       g.fillStyle=gradient;g.fillRect(a+2,b+4,60,h-8)
       if(r()<.349){
          g.fillStyle=r()>.5?'#88908edf':'#b5b6aeda';g.fillRect(a+3,b+5,58,18+r()*27)
       }
       g.fillStyle='#d4d8d4';g.fillRect(a+2,b+h-23,60,2.311)
       if(r()<.383)g.fillRect(a+31,b+4,2.655,h-8)
       g.fillStyle='#15243596';g.fillRect(a+2,b+4,60,3.475)
    }
 },.221,.144)
 const brick=prepare(256,(g,n)=>{
    g.fillStyle='#604d3f';g.fillRect(0,0,n,n)
    for(let y=0;y<n;y+=16)for(let x=(y%32?-16:0);x<n;x+=32){
       const a=r()*28
       g.fillStyle='rgb('+(125+a)+','+(68+a)+','+(50+a)+')'
       g.fillRect(x+.7,y+.681,30.6,14.644)
       g.fillStyle='#e9c39956';g.fillRect(x+.8,y+.6,30.5,.968)
    }
 })
 const concrete=prepare(256,(g,n)=>{
    g.fillStyle='#928d83';g.fillRect(0,0,n,n)
    g.strokeStyle='#49463ea5';g.lineWidth=1.321;g.strokeRect(0,0,n,n)
    for(let i=0;i<4136;i++){
       g.fillStyle=r()<.461?'#41413835':'#eae7d338'
       g.fillRect(n*r(),n*r(),.7+r()*2.117,.7+r()*2.281)
    }
 })
 const labels=[
  'CHELSEA','PIERS','GOLF CLUB','GOLF PRO SHOP',
  'CHELSEA PIERS','SKY RINK','THE FIELD HOUSE','PIER SIXTY',
  'PIER 59','PIER 60','PIER 61','PIER 62',
  '59    GOLF    →','60    FITNESS','61    ICE SKATING','62    SPORTS',
  'THE GOLF CLUB','WELCOME','PRACTICE AREA','ELEVATOR   ↑',
  'UPTOWN    ↑','DOWNTOWN    ↑','HUDSON RIVER PARK','EXIT    →',
  '1    LOBBY','2    GOLF','3    GOLF','4    GOLF',
  '46','73','101','128','151','177','200','NYC',
  'BAR & LOUNGE','CHECK IN','SKATE RENTAL','ICE HOCKEY',
  'PARKING','RECEPTION','PIER  SIXTY','CRUISES',
  'RESTROOMS    →','GOLF ACADEMY','CAFE','NO ENTRY',
  'WEST SIDE','MEMBER SERVICES','FITNESS','ENTRANCE',
  'CHELSEA  PIERS','LOADING','SOUTH','NORTH',
  '59','60','61','62','18','GOLF','LIFT','PRACTICE'
 ]
 const font=k.tex(1024,1024,g=>{
    for(let [id,word] of labels.entries()){
       const x=id%4*256,y=floor(id/4)*64,large=id===0||id===1
       const bg=large?'#194485':id===2||id===3||id===16||id===18?'#493329':
           id===5||id===6||id===38||id===39?'#21674f':id===7||id===42?'#643f3e':
           id===23||id===47?'#b52e25':id>=28&&id<35?'#21665c':'#1c4275'
       g.fillStyle=bg;g.fillRect(x,y,256,64)
       g.textAlign='center';g.textBaseline='middle'
       g.fillStyle='#fff5e2'
       g.font=(large?'900 ':word.length<8?'800 ':'600 ')+(large?58:word.length<8?47:33)+'px Arial'
       g.fillText(word,x+128,y+34,id===1?196:238)
       if(id>=8&&id<=15){g.fillStyle='#d34431';g.fillRect(x+3,y+57,250,4.2)}
    }
 })
 const sign=new T.MeshStandardMaterial({map:font,roughness:.552,emissive:0x35343c,emissiveMap:font})
 const glass=new T.MeshStandardMaterial({color:0x89b5c7,transparent:true,roughness:.18,metalness:.125,opacity:.245,depthWrite:false,side:T.DoubleSide})
 glass.forceSinglePass=true;glass.userData.noShadow=true
 const gloss=new T.MeshStandardMaterial({color:0x4e6881,roughness:.168,metalness:.247})
 const warm=new T.MeshBasicMaterial({color:0xffe5ae,toneMapped:false})
 warm.userData.noShadow=true
 // Warm wood framed storefronts under the covered drive.
 const spindles=prepare(128,(g,n)=>{
    for(let i=0;i<8;i++){
       g.fillStyle='#c6cbc9';g.fillRect(16*i+6,0,3,n)
       g.fillStyle='#76818b';g.fillRect(16*i+5,0,1,n)
    }
 },.542,.162,{side:T.DoubleSide,transparent:true,depthWrite:false})
 spindles.forceSinglePass=true;spindles.userData.noShadow=true
 const enamel=new T.MeshStandardMaterial({color:0xe4dfd3,emissive:0x362d24,roughness:.442,metalness:.076})
 function rangeMaterials(){
   if(set.turf)return
   const turf=prepare(512,(g,n)=>{
      // Alternating pile, narrow stitched joints, repair strips and flecks.
      const bands=g.createLinearGradient(0,0,n,0)
      for(let [u,c] of [[0,'#395d3f'],[.036,'#36583c'],[.478,'#33573c'],[.503,'#416b4a'],[.791,'#416a46'],[.979,'#426d46'],[1,'#395d3f']])bands.addColorStop(u,c)
      g.fillStyle=bands;g.fillRect(0,0,n,n)
      for(let y=0;y<n;y+=128){
         g.fillStyle='#1b301d85';g.fillRect(0,y,n,.98)
         g.fillStyle='#7c995b7d';g.fillRect(0,y+1,n,1.69)
      }
      for(let j=0;j<16;j++){
         const x=n*r(),y=n*r(),w=17+r()*111
         const fall=g.createRadialGradient(x,y,1,x,y,w)
         fall.addColorStop(0,j%3?'#9e9c4243':'#1d312346');fall.addColorStop(1,'#2c523800')
         g.fillStyle=fall;g.fillRect(x-w,y-w,2*w,2*w)
      }
      for(let i=0;i<9726;i++){
         g.fillStyle=i%3?'#19311c32':'#cdc38e48'
         g.fillRect(n*r(),n*r(),.807+r()**2*3.323,.693+r()**2*2.809)
      }
      for(let i=0;i<1239;i++){
         g.fillStyle=i%2?'#31462f35':'#dedf9e1d'
         g.fillRect(n*r(),n*r(),2+r()**2*13,.494+r()*.87)
      }
   },.914)
   const pads=prepare(256,(g,n)=>{
      // Four wear patterns. Keep the worn oval inside the swing area.
      const green=['#3b6749','#336046','#487450','#3b694c']
      for(let q=0;q<4;q++){
         const a=q%2*128,b=floor(q/2)*128
         g.fillStyle=green[q];g.fillRect(a,b,128,128)
         for(let j=0;j<35;j++){
            const x=a+38+r()*45,y=b+39+r()*50,w=4+r()*22
            const d=g.createRadialGradient(x,y,1,x,y,w)
            d.addColorStop(0,j%4?'#aea35f4f':'#112e2145');d.addColorStop(1,'#1e302000')
            g.fillStyle=d;g.fillRect(x-w,y-w,w*2,w*2)
         }
         g.fillStyle='#122819af'
         for(let j of [11,102])g.fillRect(a+j,b+5,1.119,118)
         g.fillStyle='#aca465b5'
         for(let j of [12,103])g.fillRect(a+j,b+5,.95,118)
         for(let j of [21,52,83,106])g.fillRect(a+107,b+j,13,1.47)
      }
      for(let i=0;i<7432;i++){
         g.fillStyle=i%3?'#1a311f38':'#dcd39a51'
         g.fillRect(n*r(),n*r(),.818+r()**2*1.379,.529+r()**2*1.658)
      }
   },.861)
   const netting=prepare(128,(g,n)=>{
      g.strokeStyle='#403930';g.lineWidth=1.111
      for(let i=0;i<=n;i+=16){
         g.beginPath();g.moveTo(i,0);g.lineTo(i,n);g.moveTo(0,i);g.lineTo(n,i);g.stroke()
         g.fillStyle='#2a2420'
         for(let j=0;j<=n;j+=16)g.fillRect(i-1.12,j-1.19,2.25,2.37)
      }
   },.817,0,{transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.728})
   netting.forceSinglePass=true
   netting.userData.noShadow=true
   const badgeMap=k.tex(512,512,g=>{
      g.textAlign='center';g.textBaseline='middle'
      for(let j=0;j<52;j++){
         const x=j%8*64,y=floor(j/8)*64
         g.fillStyle='#274768';g.fillRect(x,y,64,64)
         g.fillStyle='#e4e4da';g.fillRect(x+2,y+2,60,60)
         g.fillStyle='#30557b';g.fillRect(x+4,y+4,56,56)
         g.fillStyle='#fff4cd';g.font='bold 39px Arial';g.fillText(j+1,x+32,y+34,53)
      }
      g.fillStyle='#d9a331';g.fillRect(0,448,512,64)
      g.fillStyle='#131921';g.font='900 41px Arial';g.fillText('STAY BEHIND THE LINE',256,482,495)
   })
   const badges=new T.MeshStandardMaterial({map:badgeMap,roughness:.713,emissive:0x162336,emissiveMap:badgeMap})
   Object.assign(set,{turf,pads,badges,netting})
 }
 function clubMaterials(){
   if(set.panel)return
   const panel=prepare(256,(g,n)=>{
      g.fillStyle='#a35b32';g.fillRect(0,0,n,n)
      for(let j=0;j<n;j+=16){
         g.fillStyle='rgb('+(152+r()*34)+','+(80+r()*19)+','+(42+r()*17)+')'
         g.fillRect(0,j,n,16)
         g.fillStyle='#3120159d';g.fillRect(0,j,n,2)
         g.fillStyle='#d2a56c';g.fillRect(0,j+2,n,1)
      }
      for(let j=0;j<971;j++){
         g.fillStyle=j%3?'#3e170d28':'#f1ce8841'
         g.fillRect(r()*n,r()*n,2+r()**2*43,.712+r()*.691)
      }
   },.469,.041)
   panel.emissiveMap=panel.map;panel.emissive.setHex(0x855439)
   const shopMap=k.tex(512,512,(g,n)=>{
      const grad=(y,a,b)=>{
         const glow=g.createLinearGradient(0,y,0,y+256)
         glow.addColorStop(0,a)
         glow.addColorStop(.457,'#642e18')
         glow.addColorStop(1,b)
         return glow
      }
      for(let j=0;j<2;j++){
         const y=j*256
         g.fillStyle=grad(y,'#ebc790','#9c8a68');g.fillRect(0,y,512,256)
         for(let a=0;a<5;a++){
            g.fillStyle='#fceabb';g.fillRect(4+a*104,y+9,93,8)
            g.fillStyle='#ac8453';g.fillRect(1+a*104,y+25,6,227)
         }
         if(j===0){
            for(let a=0;a<4;a++){
               const x=8+126*a
               for(let row=0;row<4;row++){
                  const h=37+row*47
                  g.fillStyle='#332a21';g.fillRect(x,y+h,122,43)
                  for(let p=0;p<5;p++){
                     const v=x+6+p*23
                     g.fillStyle=['#d4a96b','#b74b38','#398474','#f5e3be','#c37332','#466e89'][Math.floor(r()*6)]
                     g.fillRect(v,y+h+9+r()*17,18,19)
                     g.fillStyle='#fde3b8';g.fillRect(v+3,y+h+26,10,4)
                  }
                  g.fillStyle='#fed698';g.fillRect(x,y+h+39,122,4)
               }
            }
         }else{
            g.fillStyle='#b7ab98';g.fillRect(0,y+35,n,108)
            g.fillStyle='#38693e';g.fillRect(0,y+142,n,91)
            for(let i=0;i<12;i++){
               g.fillStyle='#eeeece';g.fillRect(19+41*i,y+31,8,157)
               g.fillStyle='#655e43';g.fillRect(19+41*i,y+59,41,5)
            }
            g.fillStyle='#fcd29e';for(let i=0;i<5;i++)g.fillRect(7+107*i,y+12,82,8)
         }
      }
   })
   const display=new T.MeshStandardMaterial({map:shopMap,roughness:.442,emissiveMap:shopMap,emissive:0xbc9d71})
   const washMap=k.tex(128,128,(g,n)=>{
      const a=g.createRadialGradient(n*.5,n*.5,1,n*.5,n*.5,n*.5)
      a.addColorStop(0,'rgba(255,202,126,.53)')
      a.addColorStop(.32,'rgba(253,192,113,.37)')
      a.addColorStop(1,'rgba(250,161,70,0)')
      g.fillStyle=a;g.fillRect(0,0,n,n)
   })
   const wash=new T.MeshBasicMaterial({map:washMap,transparent:true,opacity:.694,depthWrite:false,blending:T.AdditiveBlending})
   wash.userData.noShadow=true
   const practicing=new T.MeshStandardMaterial({roughness:.762,metalness:.026})
   const feedMap=k.tex(512,512,(g,n)=>{
      // Four views of spectator play and four pastel scorecard layouts.
      for(let j=0;j<4;j++){
         const X=(j%2)*256,Y=Math.floor(j/2)*128
         const sky=g.createLinearGradient(X,Y,X,Y+128)
         sky.addColorStop(0,'#4c7ca4');sky.addColorStop(.41,'#e1e6db')
         sky.addColorStop(.415,'#30694b');sky.addColorStop(1,'#728c46')
         g.fillStyle=sky;g.fillRect(X,Y,256,128)
         for(let i=0;i<42;i++){
            const x=X+5+r()*246,y=Y+52+r()*6
            g.fillStyle=i%3?'#254e35':'#5d7c39'
            g.beginPath();g.ellipse(x,y,3+r()*3,5+r()*16,0,0,tau);g.fill()
         }
         const center=X+66+36*j
         g.fillStyle='#9aaa5d';g.beginPath();g.ellipse(center,Y+84,57,13,.057,0,tau);g.fill()
         g.fillStyle='#eee5ce';g.beginPath();g.ellipse(X+42+31*j,Y+99,32,6,-.036,0,tau);g.fill()
         g.fillStyle='#ecece3';g.fillRect(center,Y+42,1.8,41)
         g.fillStyle=j%2?'#e2281f':'#ffb629';g.fillRect(center+1,Y+42,13,7)
         g.fillStyle='#183a55';g.fillRect(X+7,Y+9,38,17)
         g.fillStyle='#f9f5df';g.font='bold 11px Arial';g.fillText('0'+(j+4),X+13,Y+22)
         g.fillStyle='#161d34';g.fillRect(X+12,Y+106,137,17)
         g.fillStyle='#ffd776';g.fillRect(X+141,Y+106,27,17)
         g.fillStyle='#fce8d1';g.font='bold 11px Arial';g.fillText(['PITCHING','BIRDIE PUTT','THE FAIRWAY','APPROACH'][j],X+18,Y+118)
         g.fillStyle='#263040';g.fillText('-'+(j*2+3),X+146,Y+118)
         g.fillStyle='#233c55';g.fillRect(X,Y+256,256,128)
         g.fillStyle='#345a80';g.fillRect(X,Y+256,256,25)
         g.fillStyle='#f2e9d9';g.font='600 16px Arial';g.fillText(['TARGETS','GOLF CLUB','TEE TIME','PRACTICE'][j],X+7,Y+274)
         for(let row=0;row<4;row++){
            const a=Y+288+row*22
            g.fillStyle=row%2?'#364b5c':'#1a2e44';g.fillRect(X,a,256,19)
            g.fillStyle='#eee4c9';g.font='12px Arial'
            g.fillText(['Club speed','Apex height','Carry','Roll'][row],X+5,a+14)
            g.fillStyle=row===2?'#d5b85d':'#96baa8'
            g.fillRect(X+93,a+6,74+r()*63,7)
         }
      }
   })
   const video=new T.MeshStandardMaterial({map:feedMap,emissiveMap:feedMap,emissive:0xc1cdd0,roughness:.232})
   Object.assign(set,{panel,display,wash,video,practicing})
 }
 const set={spindles,enamel,sheet,blueRib,casement,concrete,brick,glass,gloss,warm,sign,rangeMaterials,clubMaterials}
 resources.set(k,set)
 return set
}
function makePier(k,b,lod,i){
 const {T,rod:R,box:B,group:G}=k,near=!lod,far=lod===2,fine=near&&!k.eco
 // Skyline and distant waterfront draws must leave the walk-level
 // lettering and procedural texture atlases completely cold.
 const [id,bin,c,x,z,left,right]=rows[i]
 const m=far?{sheet:grey,blueRib:blue,casement:slate,concrete:stone,turf:0x3d5d42}:materials(k)
 function quad(p,material,uv,reverse=false){
    const q=new T.BufferGeometry()
    q.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3))
    q.setAttribute('uv',new T.Float32BufferAttribute(uv||[0,0,1,0,1,1,0,1],2))
    q.setIndex(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3])
    q.computeVertexNormals()
    k.add(q,material);q.dispose()
 }
 function floor(a,b,y,l,r,mat,size=2.79){
    quad([[a,y,l],[a,y,r],[b,y,r],[b,y,l]],mat,[a/size,l/size,a/size,r/size,b/size,r/size,b/size,l/size])
 }
 function wall(a,z1,b,z2,y,H,mat,w=4.076,h=4.076,v=0){
    const u=hypot(a-b,z1-z2)/w,v1=v+(H-y)/h
    quad([[a,y,z1],[b,y,z2],[b,H,z2],[a,H,z1]],mat,[0,v,u,v,u,v1,0,v1])
 }
 const plate=new T.PlaneGeometry(),matrix=new T.Matrix4(),v3=new T.Vector3()
 function label(id,x,y,z,l,h,yaw=0){
    if(far)return
    const X=256*(id%4),Y=64*Math.floor(id/4)
    for(let j=0;j<4;j++)plate.attributes.uv.setXY(j,(X+2+252*(j%2))/1024,1-(Y+1+(j<2?0:62))/1024)
    k.add(plate,m.sign,matrix.makeRotationY(yaw).scale(v3.set(l,h,1)).setPosition(x,y,z))
 }
 function beam(a,b,width,height,material,extend=0){
    const x=b[0]-a[0],z=b[2]-a[2],y=b[1]-a[1],l=hypot(x,z)
    if(l<.0002&&abs(y)<.0002)return
    B(a[0]+x*.5,a[1]+y*.5,a[2]+z*.5,width,height,hypot(l,y)+extend,material,atan2(x,z),-atan2(y,l))
 }
 function rails(a,b,z,v,y,h,col,step=2.053){
    const l=hypot(a-b,z-v),n=ceil(l/step)
    for(let i=0;i<=n;i++)B(mix(a,b,i/n),y+h*.474,mix(z,v,i/n),.067,h*.977,.066,col)
    for(let t of near?[.19,.517,.833,1]:[.417,1])beam([a,y+t*h,z],[b,y+t*h,v],.054,t===1?.065:.034,col)
 }
 const t={k,T,m,i,id,c,left,right,R,B,G,floor,wall,quad,beam,label,rails,near,far,fine}
 G(b.x,deck,b.z,b.ry,()=>G(-x,0,-z,0,()=>{
    k.phases(function pilesAndApron(){platform(t)},function headHouse(){warehouse(t)})
    if(!far)k.phases(function approach(){portal(t)},function publicPassage(){concourse(t)},function westFacade(){waterGate(t)})
    if(!i){
       if(!far)k.phases(function rangeSurfaces(){m.rangeMaterials()},function clubWalls(){m.clubMaterials()})
       k.phases(function drivingRange(){range(t)},function southNet(){curtains(t,1)},function northNet(){curtains(t,-1)})
       if(!far){
          k.phases(function golfEntrance(){club(t)},function liftAndStairs(){stairs(t)})
          for(let q=0;q<4;q++)k.phases(function teeLevel(){bays(t,q)})
          if(near)k.phases(function equipment(){gear(k,k.parent)},function loungeTables(){clubhouseGuests(t)})
       }
    }else if(i<3){
       k.phases(function marinaShed(){shed(t)})
       if(!far)k.phases(function portSide(){slip(t,1)},function starboard(){slip(t,-1)},function fenders(){marina(t)})
    }
    k.phases(function releaseLettering(){plate.dispose()})
 }))
}
function platform(t){
 const {k,i,c,left,right,B,R,beam,floor,quad,rails,near,far,m}=t
 const apronEnd=i===3?-382.216:left
 function slab(a,b,l,r){
   B((a+b)*.5,-.48,(l+r)*.5,b-a,.931,r-l,concrete)
   floor(a,b,0,l,r,m.concrete)
 }
 slab(waterfront,1.426,apronEnd,right)
 if(i===3){
    slab(-60.525,-29.708,left,apronEnd)
    slab(-29.708,1.426,-387.613,apronEnd)
    quad([[-29.708,0,left],[-29.708,0,-387.613],[1.426,0,-387.613],[-.11,0,-387.705]],stone)
 }
 function rim(a,b,z,v,fender){
    const span=hypot(b-a,v-z)
    if(span<.11)return
    beam([a,-1.21,z],[b,-1.21,v],.35,1.787,0x6d6c60,-.056)
    beam([a,-.155,z],[b,-.155,v],.38,.292,0xb6b3aa)
    if(far)return
    const n=ceil(span/(near?4.355:8.642))
    for(let j=0;j<n;j++){
       const u=mix(a,b,(j+.32)/n),w=mix(z,v,(j+.32)/n)
       B(u,-2.617,w,.457,4.791,.442,0x393631)
       if(near&&fender&&j%4===0){
          B(u,.436,w,.521,1.448,.519,0x574c3b)
          B(u,1.163,w,.568,.118,.572,iron)
       }
    }
    rails(a,b,z,v,.006,1.119,plaster,near?2.416:6)
 }
 if(i!==3){
    const [a,b]=apron[i]
    slab(limit,waterfront,a,b)
    for(let p of [a,b])rim(limit,waterfront,p,p,true)
    rim(limit,limit,a,b,false)
    rim(waterfront,waterfront,left,a,false)
    rim(waterfront,waterfront,b,right,false)
 }else rim(waterfront,waterfront,apronEnd,right,false)
 if(!i){
    rim(waterfront,bulkhead,right,right,false)
    if(!far)rails(bulkhead,0,right-.132,right-.132,0,1.026,silver,2.897)
 }
}
function warehouse(t){
 const {k,i,c,left,right,B,G,R,beam,floor,wall,label,quad,near,far,m}=t
 const l=i===3?-387.662:left,center=(l+right)*.5,height=i===3?16.793:13.717
 const gate=gateWidth(i),wide=right-l
 // Pull the east face out from the core for corner strips and shadow gaps.
 B(-33.421,(height+6.482)*.5,center,66.502,height-6.482,wide-.07,i===3?cobalt:steel)
 B(-33.428,height+.146,center,66.849,.267,wide-.041,0x777977)
 for(let [a,b] of [[l,c-gate],[c+gate,right]]){
    if(b-a<.2)continue
    const v=(a+b)*.5
    B(-16.794,3.23,v,33.447,6.457,b-a-.038,blue)
    B(-55.95,3.238,v,21.682,6.492,b-a-.046,marine)
    wall(0,b,.001,a,.079,6.521,i===3?m.blueRib:m.sheet)
    wall(bulkhead,a,bulkhead,b,.032,6.47,m.sheet)
    if(!far){
       B(.023,.468,v,.093,.929,b-a-.083,blue)
       wall(.054,b-.312,.054,a+.312,1.421,3.044,m.casement,10.468,9.255,.077)
       B(.061,1.376,v,.151,.107,b-a-.572,white)
       if(i!==3)wall(.036,b-.332,.036,a+.332,4.563,5.975,m.casement,9.647,8.123,.077)
       B(.092,6.162,v,.227,.125,b-a-.116,marine)
    }
 }
 wall(.001,right,.001,l,6.534,height,i===3?m.blueRib:m.sheet)
 wall(bulkhead,l,bulkhead,right,6.577,height,m.sheet)
 if(!far){
    for(let h of i===3?[8.217,11.651]:[7.543,10.867]){
       wall(.058,right-.285,.058,l+.285,h,h+1.512,m.casement,10.468,9.076,.077)
       B(.091,h-.047,center,.217,.097,wide-.512,plaster)
       B(.116,h+1.55,center,.184,.069,wide-.621,iron)
    }
    const n=round(wide/7.819)
    for(let j=0;j<n;j++){
       const v=mix(l,right,(j+.043)/n)
       const low=abs(v-c)<gate?6.494:.101
       B(.124,(height+low)*.5,v,.193,height-low,.227,blue)
       if(near)B(.232,(height+low)*.5,v,.053,height-low+.019,.139,sky)
       if(abs(v-c)>gate+3.55){
          B(.229,5.151,v+1.812,.854,.776,1.294,silver)
          B(.681,5.161,v+1.812,.07,.613,1.036,edge)
          if(near){
             R(.723,5.135,v+1.838,.774,5.135,v+1.838,.258,iron,9)
             B(.284,4.675,v+1.823,.882,.062,1.364,navy)
             for(let d of S)B(.767,5.142+d*.094,v+1.821,.059,.023,.993,grey)
          }
       }
    }
 }
 if(i===3){
    // The north-end sign overlooks W 23rd Street at an angle.
    const reach=29.708,out=11.168,angle=atan2(-out,reach),d=hypot(reach,out)
    wall(.05,l,-reach,left,.037,height,m.blueRib)
    wall(-reach,left,-60.525,left,.017,height,m.sheet)
    wall(-60.525,left,-60.525,l+.14,.04,height,m.sheet)
    quad([[-reach,height+.217,left],[-60.525,height+.217,left],[-60.525,height+.217,l+.075],[0,height+.217,l+.075]],0x85888c)
    G(-reach*.5,0,l-out*.5,angle,()=>{
       B(0,8.431,.269,d,.001+height,.443,blue)
       B(0,height+.167,-.136,d+.143,.273,.277,plaster)
       for(let j=0;j<=4;j++)B((j*.25-.5)*d,height*.5,-.113,.163,height+.133,.225,silver)
       for(let h of [1.47,4.721,7.813]){
          wall(d*.426,-.155,-d*.429,-.155,h,h+1.423,m.casement,10.48,8.686,.077)
          B(0,h-.051,-.204,d*.86,.121,.111,white)
       }
       B(0,13.236,-.213,15.24,6.265,.178,blue)
       label(0,0,14.693,-.341,15.039,2.986,pi)
       label(1,0,11.555,-.341,14.988,2.981,pi)
    })
 }else{
    const west=i===0?-88.789:-258.118,span=-west
    // Deep-transfer trusses hold the roof clear of the public promenade.
    B(west*.5,i?15.732:16.786,c,span-.384,i?4.091:1.984,36.182,sky)
    if(!i)B(-32.971,14.785,c,65.822,2.122,36.034,sky)
    B(west*.5,18.563,c,span-.285,1.527,19.319,steel)
    B(west*.5,20.615,c,span-.266,2.933,7.178,plaster)
    for(let s of S){
       const Z=c+s*18.161
       beam([west,17.892,Z],[0,17.892,Z],.225,.334,cobalt)
       wall(s<0?0:west,Z,s<0?west:0,Z,14.285,17.689,m.casement,12.738,20.592,.078)
       quad([[west,17.857,c+s*18.126],[west,20.934,c+s*3.593],[0,20.934,c+s*3.593],[0,17.857,c+s*18.126]],0xa0a2a1,null,s>0)
       B(west*.5,22.106,c+s*3.594,span,.192,.213,oxide)
       if(!far)wall(s<0?0:west,c+s*3.623,s<0?west:0,c+s*3.623,20.121,21.597,m.casement,8.934,8.612,.077)
    }
    for(let u of [west,-.011]){
       const s=u===west?-1:1
       B(u,i?18.533:19.219,c,.24,i?8.512:7.133,7.376,plaster)
       for(let j=0;j<4;j++)B(u+s*.151,(i?15.348:16.149)+(i?2.106:1.874)*j,c,.087,.954,7.351,red)
       B(u,17.933,c,.328,.113,36.424,white)
       for(let e of S)beam([u,17.904,c+e*18.217],[u,21.13,c+e*3.594],.195,.184,blue)
    }
    if(!i){
       wall(bulkhead,.029,-.02,.029,.025,height,m.sheet)
       for(let h of [1.469,5.386,9.884])wall(-64.782,.058,-.466,.058,h,h+1.644,m.casement,9.783,9.427,.077)
       B(-27.561,9.374,.116,19.363,7.694,.187,blue)
       label(4,-27.561,11.257,.235,18.961,3.601)
       label(2,-27.57,7.413,.235,15.641,3.525)
    }
 }
 if(!far){
    for(let j=0;j<floorCount(wide);j++){
       const u=-16.406-35.32*(j%2),v=mix(l+5.157,right-4.146,(j+.188)/floorCount(wide))
       if(abs(v-c)<21.492)continue
       B(u,height+.833,v,4.926,1.064,2.444,silver)
       B(u,height+1.427,v,5.121,.142,2.556,edge)
       for(let e of S)R(u+e*1.113,height+1.476,v,u+e*1.113,height+1.588,v,.831,iron,10)
    }
 }
 function floorCount(w){return round(w*.118)}
}
// River side of the transfer sheds, seen from the slips or from the park.
function waterGate(t){
 const {B,R,G,m,c,left,right,i,wall,beam,near,far,label}=t
 const a=i===3?-387.661:left,h=i===3?16.793:13.717,g=gateWidth(i)
 const west=bulkhead
 const opening=i===3?g+.327:18.49
 function inset(x,z,p,q,lo,hi){
    const d=hypot(p-x,q-z),n=round(d/5.762)
    if(n===0)return
    const u=(p-x)/d,v=(q-z)/d
    G((x+p)*.5,0,(z+q)*.5,-atan2(v,u),()=>{
       const w=d*.5,D=d/n
       B(0,lo+.237,.131,d,.469,.192,blue)
       B(0,hi-.183,.129,d,.286,.27,marine)
       for(let y of [1.584,4.558,8.099,11.098,14.007]){
          if(y<lo||y+1.613>hi-.232)continue
          wall(-w+.287,.124,w-.287,.124,y,y+1.502,m.casement,10.871,8.987,.077)
          B(0,y-.076,.169,d-.337,.108,.231,m.enamel)
          B(0,y+1.568,.154,d-.491,.113,.197,edge)
       }
       for(let j=0;j<=n;j++){
          const X=-w+j*D
          B(X,(hi+lo)*.5,.216,.212,hi-lo,.261,marine)
          if(!near)continue
          B(X+.027,(hi+lo)*.5,.371,.127,hi-lo-.016,.069,sky)
          if(!(j%3)&&j!==n&&lo<1){
             R(X+.357,.323,.266,X+.357,hi-.507,.266,.057,0x869392,6)
             B(X+.357,.558,.266,.217,1.044,.24,blue)
             for(let j=1;j<hi;j+=2.77)B(X+.359,j,.267,.153,.069,.144,steel)
          }
          if(j%3===1&&j!==n&&hi>9){
             B(X+.861,7.183,.257,1.141,.873,.827,silver)
             R(X+.861,7.19,.661,X+.861,7.19,.718,.346,iron,10)
             B(X+.864,6.719,.284,1.207,.077,.764,steel)
             for(let j=-1;j<=1;j++)B(X+.864,7.177+.161*j,.739,.724,.039,.047,slate)
          }
       }
    })
 }
 for(let [u,v] of [[a+.147,c-opening],[c+opening,right-.147]])if(v-u>4)inset(west,u,west,v,.036,h)
 if(i===3){
    inset(-60.521,left+.237,-60.521,a-.114,.046,h)
    inset(-30.023,left,-60.442,left,.048,h)
    inset(west,c-opening+.214,west,c+opening-.214,6.492,h)
    G(west,0,c,-half,()=>{
       B(0,5.653,1.138,10.694,.349,2.137,blue)
       B(0,5.433,2.239,10.748,.327,.196,red)
       B(0,5.748,2.223,10.754,.071,.145,m.enamel)
       B(0,6.51,2.123,9.125,1.223,.26,blue)
       label(6,0,6.535,2.277,8.948,1.136)
       for(let u of S){
          R(5.08*u,2.935,.266,5.08*u,6.232,1.664,.061,red,6)
          B(5.076*u,3.259,.098,.269,6.522,.293,blue)
          B(5.076*u,.592,.099,.412,1.183,.381,red)
       }
    })
    // Field House banner and upper gallery on the stepped corner.
    B(west-.432,10.874,-378.04,.339,6.228,13.169,blue)
    label(4,west-.632,12.129,-378.04,12.577,2.833,-half)
    label(6,west-.628,9.209,-378.04,12.21,2.066,-half)
    B(west-.704,7.987,-378.04,.13,.175,12.778,red)
    B(-63.568,10.76,a-.167,6.486,12.165,.27,m.blueRib)
    B(-63.625,4.207,a-.207,6.44,7.988,.287,marine)
    for(let y of [1.621,4.648,8.158,11.224,14.164]){
       wall(-60.7,a-.386,-66.372,a-.386,y,y+1.492,m.casement,10.939,9.033,.077)
       B(-63.594,y-.067,a-.391,5.815,.098,.235,m.enamel)
    }
    return
 }
 if(i>0){
    for(let side of S){
       const x=-73.19,v=c+side*gateWidth(i)
       B(x,4.339,v+side*3.544,1.107,4.34,6.659,marine)
       B(x,1.932,v+side*3.477,.989,3.886,6.649,slate)
       B(x,2.813,v+side*3.486,1.372,.188,6.671,navy)
       for(let j=-1;j<=1;j++){
          B(x+.562,1.566,v+side*(3.441+1.87*j),.118,2.401,1.708,m.gloss)
          B(x+.633,1.282,v+side*(3.446+1.869*j),.137,.064,1.714,white)
       }
    }
 }
}
function portal(t){
 const {k,i,c,left,right,B,G,R,m,beam,wall,label,floor,near,fine}=t
 const side=gateWidth(i)
 G(.053,0,c,half,()=>{
    B(0,6.314,.642,side*2+1.723,.339,2.542,navy)
    B(0,6.793,1.796,side*2+1.814,1.168,.35,cobalt)
    B(0,6.142,1.957,side*2+1.803,.124,.159,red)
    B(0,7.421,1.984,side*2+1.901,.096,.179,silver)
    label(4,0,6.798,2.021,i===3?6.935:7.214,1.131)
    B(0,8.074,1.699,4.592,1.49,.377,navy)
    label(8+i,0,8.068,1.953,4.437,1.444)
    if(i!==3)for(let s of S)label([2,50,5][i],s*6.698,6.796,2.035,4.953,1.035)
    for(let s of S){
       B(s*(side+.194),3.151,.453,.567,6.287,.925,marine)
       B(s*(side+.201),1.227,.99,.781,2.311,.198,navy)
       label(56+i,s*(side+.193),3.754,.999,.788,.846)
       B(s*(side-.174),3.036,.252,.143,6.036,.296,red)
       for(let j=0;j<(near?12:3);j++){
          const u=(j*.186+4.252)
          B(s*(side-.369),u,.201,.202,.059,.08,steel)
       }
       if(near){
          for(let v of [-1.405,.628]){
             B(s*(side-.511),.649,v,.114,1.291,.121,red)
             B(s*(side-.511),1.036,v,.126,.091,.135,ivory)
          }
          R(s*3.37,7.512,1.756,s*3.37,9.249,1.756,.055,grey)
          B(s*3.37,9.258,2.105,.124,.096,.893,edge)
          B(s*3.37,9.141,2.446,.411,.107,.362,iron)
       }
    }
    for(let u=-side+2.263;u<side;u+=4.18){
       B(u,6.059,.958,1.324,.118,.712,black)
       B(u,5.986,.956,1.185,.063,.63,m.warm)
    }
 })
}
function concourse(t){
 const {k,i,c,left,right,B,G,R,m,beam,wall,label,floor,near,fine}=t
 const width=gateWidth(i),l=i===3?-387.654:left,end=i===0?-54.635:bulkhead
 const center=-39.315
 floor(-45.032,-33.602,.012,l,right,m.brick,2.045)
 for(let u of [-44.763,-33.873])B(u,.0131,(l+right)*.5,.129,.019,right-l,cream)
 for(let e of S){
    const z=c+e*width
    for(let [a,b] of [[end,-45.033],[-33.537,-.16]]){
       wall(e>0?b:a,z-e*.083,e>0?a:b,z-e*.083,.024,6.412,m.sheet)
       B((a+b)*.5,.648,z-e*.155,b-a,1.233,.184,marine)
       B((a+b)*.5,1.278,z-e*.228,b-a,.088,.144,white)
       if(near)for(let x=a+2.1;x<b-2.122;x+=4.37){
          B(x,2.539,z-e*.137,3.654,2.23,.239,plaster)
          B(x,2.54,z-e*.268,3.431,1.859,.087,m.gloss)
          for(let u of [-1.114,0,1.114])B(x+u,2.513,z-e*.31,.078,1.874,.061,silver)
          B(x,3.137,z-e*.329,3.464,.064,.055,white)
       }
    }
    for(let [a,b] of [[l,c-width+.069],[c+width-.069,right]]){
       const u=center+e*5.548
       const n=max(1,round((b-a)/5.863)),span=(b-a)/n
       B(u+e*.138,3.104,(a+b)*.5,.359,6.269,b-a-.164,marine)
       for(let j=0;j<n;j++){
          const v=mix(a,b,(j+.5)/n),h=3.717
          B(u-e*.221,h*.5+.154,v,.146,h,span-.586,j%4?m.gloss:steel)
          B(u-e*.21,4.279,v,.253,.669,span-.416,blue)
          label(j%4?[2,50,5,6][i]:j%2?14:40,u-e*.371,4.276,v,span*.715,.616,-e*half)
          B(u-e*.232,.443,v,.251,.753,span-.491,slate)
          if(near){
             for(let f of S)B(u-e*.347,2.113,v+f*span*.178,.08,3.026,.084,silver)
             B(u-e*.366,3.137,v,.065,.079,span-.64,white)
             if(j%4===0)for(let h=1;h<3.6;h+=.217)B(u-e*.363,h,v,.072,.034,span-.656,edge)
          }
       }
    }
 }
 for(let u of [-48.847,-30.592,-12.337]){
    B(u,5.812,c,.683,.871,width*2+.201,forest)
    B(u,5.356,c,.828,.111,width*2+.133,0x346a5a)
    for(let e of S){
       const v=c+e*3.554
       B(u,2.762,v,.472,5.516,.533,forest)
       B(u,5.796,v,18.361,.664,.451,bottle)
       B(u,5.434,v,18.233,.11,.573,0x307058)
       R(u,0,v,u,1.499,v,.442,cobalt,near?11:6)
       if(near){
          R(u,1.496,v,u,1.595,v,.432,blue,10)
          for(let s of S){
             beam([u,3.417,v],[u+s*2.353,5.598,v],.205,.454,forest)
             beam([u,3.693,v],[u,5.574,v+s*1.932],.222,.334,forest)
             B(u+s*.25,3.476,v,.085,3.986,.632,forest)
             if(fine)for(let j=0;j<9;j++)B(u+s*.303,1.844+j*.405,v+.173,.054,.067,.082,0x618b75)
          }
       }
       B(u,.022,v,.971,.017,1.301,cream)
    }
 }
 for(let e of S){
    const v=c+e*2.859
    for(let [a,b] of [[-54,-45.26],[-33.316,-.373]])B((a+b)*.5,.0232,v,b-a,.017,.086,gold)
 }
 for(let x=-5.143;x>end;x-=7.925){
    for(let e of [-1,0,1]){
       const z=c+e*width*.652
       R(x,6.452,z,x,5.141,z,.026,iron)
       R(x,4.995,z,x,5.223,z,.274,slate,7)
       R(x,4.91,z,x,5.003,z,.241,m.warm,8)
    }
 }
 for(let v=l+3.444;v<right;v+=6.124){
    if(abs(v-c)<width+1.753)continue
    B(center,5.823,v,11.518,.695,.327,bottle)
    B(center,5.394,v,3.227,.165,.517,black)
    B(center,5.281,v,3.061,.131,.458,m.warm)
    if(near&&v+8.763<right){
       for(let s of S){
          B(center+s*3.486,5.129,v,.113,1.799,.131,iron)
          B(center+s*3.489,4.074,v,.251,.319,.254,stone)
       }
    }
 }
 for(let e of S)if(abs(e<0?l-c:right-c)>width+1.176){
    const v=c+e*(width+1.094)
    B(center,4.157,v,8.01,1.127,.214,blue)
    label(e>0?21:20,center-e*1.928,4.176,v-e*.134,3.388,.888,e>0?pi:0)
    label(e>0?13:14,center+e*1.888,4.176,v-e*.134,3.517,.878,e>0?pi:0)
    label(8+i,center,4.128,v+e*.135,4.031,1.046,e>0?0:pi)
    for(let f of S)B(center+f*3.682,5.394,v,.089,1.747,.091,silver)
 }
 if(!i){
    floor(-54.131,-50.303,.0227,c-width,c+width,m.brick,1.967)
    for(let j=0;j<5;j++){
       B(-46.348,.027,c+(j-2)*1.093,1.71,.017,.57,cream)
       B(-10.037,.024,c+(j-2)*1.068,1.74,.018,.596,cream)
    }
 }
}
function clubhouseGuests(t){
 const {k}=t
 const o=k.parent.userData,guests=(o.diners??=[])
 for(let j=0;j<4;j++){
    const y=floorY(j)
    const place=(x,z,a,h,role,tilt)=>guests.push([...world(x,z),a+A,y,h,role==='diner',tilt,true,role])
    if(!j){
       place(-78.07,-52.941,pi,0,'desk',.153)
       place(-71.02,-52.947,pi,0,'desk',-.117)
    }else place(-72.53,-52.954,pi,0,'counter',.083)
    for(let [i,x] of [-78.511,-75.222,-71.941,-68.868].entries()){
       if((j*3+i)%4>1)continue
       const e=i%2===0?1:-1
       place(x+.521*e,-48.688,pi+.082*e,.559,'diner',e*.14)
       if(i%2===0)place(x-.531*e,-48.666,pi-.087*e,.559,'diner',-e*.121)
    }
 }
}
function club(t){
 const {k,B,G,R,m,wall,quad,floor,label,beam,near,fine}=t
 const c=facing
 // Match the cedar-clad pro shop, covered drive, cupola and paired colonnade.
 G(-54.642,0,c,half,()=>{
   const enamel=m.enamel
   for(let e of S){
      B(5.838*e,2.314,0,8.443,4.646,.359,0xa2653f)
      wall(e*5.838-4.211,.197,e*5.838+4.211,.197,.036,4.643,m.panel,2.92,2.744)
      if(near)for(let j=0;j<26;j++)B(5.823*e,.167+j*.171,.189,8.387,.032,.041,0x73452c)
      B(5.877*e,.361,.204,8.33,.666,.079,enamel)
      for(let p of [1.631,3.315,8.84])B(p*e,1.966,.223,.167,3.892,.144,enamel)
      B(5.955*e,1.737,.232,4.96,2.021,.183,ivory)
      const left=e*5.96-2.381,right=e*5.96+2.381,v=e<0?.004:.504
      quad([[left,.834,.337],[right,.834,.337],[right,2.661,.337],[left,2.661,.337]],m.display,
           [0,v,1,v,1,v+.492,0,v+.492])
      quad([[left,.836,.357],[right,.836,.357],[right,2.663,.357],[left,2.663,.357]],m.glass)
      for(let j=-2;j<=2;j++)B(5.96*e+j*.91,1.753,.378,.079,1.879,.06,enamel)
      for(let y of [1.125,1.578,2.034,2.487])B(5.961*e,y,.391,4.722,.06,.041,enamel)
      label(e<0?18:3,e*5.982,3.126,.315,4.35,.629)
      B(5.828*e,3.719,1.199,8.679,.172,2.511,0x58695f,0,.123*e)
      B(5.856*e,3.493,2.451,8.523,.174,.134,enamel)
      B(e*1.837,1.853,3.018,.434,3.741,.464,enamel)
      B(e*1.838,3.328,3.018,.628,.169,.649,cream)
      B(e*1.837,.536,3.018,.599,1.015,.637,enamel)
      beam([0,5.896,1.665],[e*2.587,3.593,1.665],3.628,.169,0x495349)
      beam([0,5.983,3.473],[e*2.61,3.663,3.473],.203,.158,enamel)
      if(near){
         for(let j=0;j<27;j++)k.sphere(e*(2.16+j*.289),3.527-.063*sin(j*.487),2.558,.047,.056,.045,m.warm)
         for(let j=0;j<11;j++)k.sphere(e*(j*.226),5.841-j*.192,3.555,.047,.053,.046,m.warm)
         for(let a of [3.653,8.133]){
            B(e*a,1.757,2.427,.111,3.515,.112,enamel)
            beam([e*a,2.596,2.431],[e*(a-.775),3.459,2.427],.149,.119,enamel)
            R(e*a,3.491,1.243,e*a,3.619,1.243,.229,m.warm,8)
         }
      }
   }
   quad([[-2.537,3.603,3.295],[2.537,3.603,3.295],[.042,5.927,3.295],[-.042,5.927,3.295]],0x885639)
   R(0,4.578,3.236,0,4.578,3.391,.496,cream,16)
   R(0,4.578,3.376,0,4.578,3.423,.418,slate,16)
   for(let j=-2;j<=2;j++)B(0,4.58+j*.121,3.451,.759-abs(j)*.043,.048,.041,silver)
   B(0,3.327,1.558,4.483,.432,3.594,enamel)
   B(0,3.531,0,3.4,1.657,.463,umber)
   label(2,0,2.943,.283,3.168,.597)
   label(16,0,3.318,3.441,3.376,.387)
   for(let u of [-1.554,1.554]){
      B(u,1.288,.207,.111,2.688,.205,enamel)
      B(u,1.457,.302,.078,.827,.137,brass())
   }
   function brass(){return 0xc39c5e}
   if(near){
   const trim=m.enamel
   function wash(x,y,z,w,h,mat){
      quad([[x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z]],mat)
   }
   for(let e of S){
      const x=e*1.46
      // The paired quarter lights sit over glazed, folded-back doors.
      B(x,1.329,-.74,.084,2.649,1.481,trim)
      B(x-e*.055,1.59,-.73,.063,1.711,1.192,m.gloss)
      for(let u of [.242,.555,.867,1.185])B(x-e*.087,1.599,-u,.052,1.718,.041,trim)
      for(let y of [.744,1.31,1.876,2.433])B(x-e*.093,y,-.734,.051,.048,1.241,trim)
      R(x-e*.145,1.078,-1.247,x-e*.145,1.596,-1.248,.032,0xca9a51,7)
      for(let a of [1.079,1.594])B(x-e*.109,a,-1.246,.146,.047,.057,0xb5874e)
      const edge=e*2.227
      B(edge,2.219,.411,.161,.647,.129,0x35332b)
      B(edge,2.363,.467,.322,.059,.315,0x473f35)
      R(edge,1.962,.465,edge,2.301,.465,.094,m.warm,7)
      wash(edge,2.133,.387,1.887,2.848,m.wash)
      const p=e*2.833
      B(p,.569,3.312,.106,1.11,.103,0x1a272b)
      B(p,.997,3.308,.128,.083,.128,ivory)
      B(p,.072,3.311,.21,.134,.198,0x454b4b)
      // The active concourse is clear of these cast-iron carriage lamps.
      const u=e*7.826
      R(u,0,3.612,u,3.32,3.612,.069,iron,8)
      R(u,.012,3.612,u,.517,3.612,.174,iron,9)
      R(u,3.207,3.612,u,3.297,3.612,.194,black,7)
      R(u,3.297,3.612,u,3.682,3.612,.147,m.warm,6)
      R(u,3.668,3.612,u,3.763,3.612,.243,iron,7)
      k.sphere(u,3.761,3.612,.203,.195,.201,iron)
      R(u,3.887,3.612,u,4.071,3.612,.033,iron,6)
      for(let s of S)B(u+s*.143,3.466,3.741,.032,.442,.027,iron)
      wash(e*5.881,2.121,.434,7.683,3.412,m.wash)
      for(let j=0;j<6;j++)B(e*(2.363+1.281*j),3.44,2.352,.114,.151,.419,trim)
   }
   for(let [x,v,col] of [[-3.262,3.735,0x215440],[-3.947,3.752,marine],[3.273,3.633,0x3e4746]]){
      R(x,.041,v,x,.983,v,.301,col,11)
      R(x,.936,v,x,1.015,v,.321,slate,11)
      R(x,1.014,v,x,1.043,v,.229,black,11)
      if(fine)for(let j=0;j<14;j++){
         const u=x+.291*sin(tau*j/14),w=v+.291*cos(tau*j/14)
         R(u,.086,w,u,.944,w,.025,iron,4)
      }
   }
   for(let y of [3.061,3.143])B(0,y,3.39,4.094,.042,.061,trim)
   // Small putting strip outside the practice area.
   const y=.045
   quad([[-9.591,y,.143],[-9.591,y,2.064],[-2.452,y,2.064],[-2.452,y,.143]],m.turf,[0,0,0,.5,1.112,.5,1.112,0])
   for(let x of [-8.418,-5.686]){
      R(x,y+.001,1.234,x,y+.034,1.234,.093,ivory,12)
      R(x,y+.024,1.234,x,y+.048,1.234,.071,black,12)
      R(x,y+.034,1.233,x,y+.614,1.233,.014,cream,5)
      B(x+.117,y+.557,1.226,.231,.127,.033,red)
   }
   }
   for(let v of [1.138,3.041])B(0,3.037,v,2.87,.123,.126,m.warm)
 })
 for(let e of S){
    const v=c+e*18.031
    B(-67.763,5.825,v,26.31,11.682,.416,steel)
    B(-73.973,13.781,v,13.813,4.396,.473,cobalt)
    B(-66.021,7.483,c+e*10.128,.295,14.913,15.871,plaster)
    for(let u of [-80.652,-66.022]){
       const a=u<-77?1: -1
       B(u,7.721,c+e*9.728,.337,15.433,16.464,0xb6b5a9)
       for(let q=0;q<4;q++){
          const y=q*tierH
          B(u+a*.189,y+1.491,c+e*9.699,.129,1.626,13.353,m.gloss)
          B(u+a*.236,y+.678,c+e*9.702,.22,.167,13.534,white)
          if(near)for(let j=0;j<=9;j++)B(u+a*.26,y+1.509,c+e*(3.193+j*1.46),.128,1.706,.074,white)
       }
    }
    B(-60.321,2.087,c+e*3.857,10.947,4.13,.243,m.enamel)
    B(-60.321,.393,c+e*3.676,10.928,.734,.144,0x8c5232)
    for(let j=0;j<4;j++){
       const u=-56.182-2.573*j
       B(u,1.871,c+e*3.661,2.287,2.241,.182,umber)
       B(u,1.876,c+e*3.544,2.054,2.073,.089,j%2?marine:0x557e61)
       label([37,45,49,61][j],u,2.567,c+e*3.479,1.94,.364,e>0?pi:0)
       if(near){
          const side=e<0?1:-1,v=c+e*3.446,a=j%2*.5+.003,b=Math.floor(j/2)*.25+.003
          const z=u-1.006*side,Z=u+1.006*side
          quad([[z,.897,v],[Z,.897,v],[Z,2.276,v],[z,2.276,v]],m.video,[a,b,a+.494,b,a+.494,b+.244,a,b+.244])
       }
    }
 }
 floor(-65.761,-54.559,.018,c-3.632,c+3.632,m.turf,2.816)
 for(let e of S)B(-60.171,.041,c+3.293*e,11.115,.038,.165,wood)
 B(-59.967,3.684,c,11.623,.242,7.746,cream)
 for(let j=0;j<4;j++){
    const x=-55.663-j*2.919
    B(x,3.514,c,.281,.117,7.679,wood)
    for(let e of S)R(x,3.395,c+e*1.49,x,3.471,c+e*1.498,.194,m.warm,8)
 }
 B(-66.054,9.552,c,.325,12.83,4.657,plaster)
 B(-66.039,2.966,c,.419,.222,4.744,oak)
 label(37,-65.79,2.962,c,2.96,.264,half)
 for(let q=0;q<4;q++){
    const y=q*tierH
    B(-80.657,y+3.38,c,.387,1.036,3.127,navy)
    label(24+q,-80.441,y+3.174,c,2.876,.553,half)
    label(17,-80.874,y+3.136,c,2.309,.468,-half)
    if(q>0){
       for(let [a,b,l,r] of [[-80.832,st.left,-75.498,-39.094],[st.right,-65.89,-75.498,-39.094],
              [st.left,st.right,-75.498,st.back],[st.left,st.right,st.z,-39.094]]){
          B((a+b)*.5,y-.171,(l+r)*.5,b-a,.317,r-l,steel)
          floor(a,b,y,l,r,m.concrete)
       }
    }
    B(-73.172,y+3.635,c+2.657,13.918,.367,8.627,0xd6d4c7)
    for(let a of [-78.656,-74.338,-69.561]){
       B(a,y+3.393,c,.34,.151,4.561,edge)
       B(a,y+3.303,c,.276,.056,4.293,m.warm)
    }
    // Clubhouse counter and the lounge on the daylight side of each level.
    B(-73.671,y+.641,-53.651,11.458,1.231,.533,0x805335)
    B(-73.68,y+1.288,-53.632,11.597,.158,.633,cream)
    B(-73.728,y+1.718,-42.221,10.995,3.283,.542,0x73412b)
    for(let x of [-78.511,-75.222,-71.941,-68.868]){
       B(x,y+1.926,-42.536,2.729,1.757,.071,m.gloss)
       if(near){
          B(x,y+.903,-49.635,1.8,.132,1.127,wood)
          R(x,y,-49.633,x,y+.867,-49.633,.116,black,6)
          for(let s of S)B(x+s*.533,y+.537,-48.633,.592,.911,.539,navy)
       }
    }
    if(near){
       for(let x of [-78.079,-75.69,-73.269,-70.929,-68.69]){
          B(x,y+.615,-53.938,2.142,1.068,.073,0x9f6338)
          for(let u of [-.962,.957])B(x+u,y+.613,-53.992,.093,.922,.063,wood)
          for(let h of [.185,1.039])B(x,y+h,-53.983,1.89,.067,.053,wood)
          if(fine)for(let u of [-.767,-.551,-.338,-.145,.083,.286,.496,.691]){
             B(x+u,y+.627,-53.993,.025,.751,.021,0x714425)
          }
          if(!q){
             // Counter displays, payment terminals and a few loose slips.
             B(x,y+1.358,-53.716,.403,.056,.293,slate)
             B(x,y+1.548,-53.725,.111,.421,.102,iron)
             B(x,y+1.763,-53.696,.64,.422,.083,0x252e34,.035,.124)
             B(x,y+1.758,-53.748,.581,.374,.029,0x5a7882,.035,.124)
             B(x+.631,y+1.387,-53.751,.287,.043,.186,cream,.16)
             if(fine){
                B(x-.535,y+1.499,-53.83,.174,.199,.104,black,.013,-.273)
                for(let h=0;h<3;h++)B(x-.539,y+1.468+h*.044,-53.889,.143,.017,.023,silver)
             }
          }else{
             R(x,y+1.346,-53.629,x,y+1.495,-53.628,.082,m.enamel,7)
             R(x,y+1.479,-53.629,x,y+1.53,-53.628,.072,0x61432e,7)
             B(x+.289,y+1.383,-53.599,.281,.017,.189,ivory)
          }
          R(x,y+2.934,-53.754,x,y+3.484,-53.754,.028,black,5)
          R(x,y+2.788,-53.754,x,y+2.973,-53.754,.186,0x715338,9)
          R(x,y+2.733,-53.754,x,y+2.804,-53.754,.142,m.warm,8)
       }
       B(-73.596,y+.704,-54.047,4.172,.805,.071,wood)
       B(-73.697,y+.093,-54.024,11.417,.124,.123,0x593723)
       for(let p=0;p<12;p++){
          const x=-79.02+.946*p
          const col=[0x81532a,0x963c29,0x29402e,0x53482a,0x2c534d][(q+5*p+p*p)%5]
          R(x,y+1.017,-42.636,x,y+1.308,-42.636,.063,col,6)
          R(x,y+1.282,-42.636,x,y+1.412,-42.636,.031,col,6)
          R(x,y+1.153,-42.636,x,y+1.256,-42.636,.067,cream,5)
       }
       B(-73.619,y+.984,-42.745,11.544,.082,.497,umber)
       for(let [j,x] of [-78.511,-75.222,-71.941,-68.868].entries()){
          for(let e of S){
             B(x+e*.534,y+.892,-48.394,.635,.414,.123,navy,0,.128)
             B(x+e*.529,y+.508,-48.66,.612,.147,.595,0x405a72)
             B(x+e*.629,y+.973,-49.476,.338,.029,.238,cream,.113*e)
             R(x+e*.539,y+.984,-49.771,x+e*.539,y+1.142,-49.77,.065,slate,7)
          }
          B(x,y+1.701,-42.613,2.426,1.308,.081,black)
          const f=(j+q)%4,U=f%2*.5+.003,V=.503+Math.floor(f/2)*.25
          quad([[x+1.128,y+1.104,-42.687],[x-1.128,y+1.104,-42.687],[x-1.128,y+2.274,-42.687],[x+1.128,y+2.274,-42.687]],m.video,
               [U,V,U+.494,V,U+.494,V+.244,U,V+.244])
       }
       for(let e of S){
          const a=e>0?-66.269:-80.437
          B(a,y+.177,-57.305-e*10.51,.247,.323,14.417,wood)
          B(a,y+2.414,-57.305-e*10.177,.274,.183,13.759,wood)
       }
    }
    label(q?36:37,-73.576,y+.681,-54.096,3.898,.616,pi)
 }
 B(-73.45,15.619,c,14.88,.303,36.19,steel)
}
function stairs(t){
 const {k,B,R,m,label,beam,near}=t
 for(let q=0;q<3;q++){
    const y=q*tierH,dh=tierH*.5/st.n
    for(let side of S){
       const u=st.mid+side*1.011
       for(let j=0;j<st.n;j++){
          const h=y+dh*(side<0?j+1:2*st.n-1-j),v=st.z-(j+.5)*st.run
          B(u,h-.109,v,1.984,.217,st.run+.008,concrete)
          if(near)B(u,h+.008,v+.12* -side,1.909,.017,.045,gold)
       }
       for(let offset of S){
          const x=u+offset*.906,x1=x+offset*.082
          const h=y+(side<0?.177:tierH),e=y+tierH*.5
          beam([x1,h-.229,st.z],[x1,e-.241,st.z-st.du],.129,.321,slate)
          for(let g of [.542,.986])R(x,h+g,st.z,x,e+g,st.z-st.du,.03,silver,6)
          for(let j of [0,.5,1]){
             const z=st.z-j*st.du,r=mix(h,e,j)
             B(x,r+.389,z,.054,1.218,.057,iron)
          }
       }
    }
    const h=y+tierH*.5
    B(st.mid,h-.131,st.back+st.pad*.5,4.033,.265,st.pad,silver)
    B(st.mid,h+.817,st.back+.012,4.026,1.612,.163,stone)
    B(st.mid,h+1.678,st.back+.086,2.346,.167,.131,m.warm)
 }
 for(let q=0;q<4;q++){
    const y=tierH*q
    for(let v of [st.left,st.right])B(v,y+1.861,st.z-2.617,.199,3.707,5.25,0x97948b)
    const u=liftX,v=liftZ
    B(u,y+1.934,v-1.306,2.863,3.835,.228,slate)
    B(u,y+1.894,v-1.163,2.454,3.604,.127,0xb7a483)
    B(u,y+3.098,v,2.582,.198,2.463,plaster)
    B(u,y+2.948,v,1.469,.124,1.416,m.warm)
    B(u,y+.027,v,2.413,.031,2.384,0x706e65)
    for(let s of S){
       B(u+s*1.329,y+1.967,v,.244,3.906,2.89,steel)
       B(u+s*1.078,y+1.863,v+1.329,.714,3.727,.207,silver)
       B(u+s*.752,y+1.319,v+1.397,.111,2.602,.137,slate)
       B(u+s*.977,y+1.473,v+1.477,.186,.344,.061,navy)
       R(u+s*1.074,y+1.031,v-.957,u+s*1.074,y+1.031,v+.993,.038,cream,6)
    }
    B(u,y+3.229,v+1.341,1.537,1.347,.259,slate)
    label(24+q,u,y+2.826,v+1.502,1.364,.449)
    label(19,u,y+2.172,v-1.068,1.627,.373)
    label(24+q,u,y+1.348,v-1.076,1.463,.349)
    if(q===0||q===3){
       const x=st.mid+(q===0?1:-1)
       B(x,y+.62,st.z-.153,1.88,1.231,.184,marine)
       label(47,x,y+.669,st.z-.033,1.252,.346)
    }
 }
 B(st.mid,7.695,st.back-.133,4.176,15.483,.243,0x8e9695)
}
function bays(t,q){
 const {k,B,R,m,beam,label,floor,wall,quad,near,fine}=t
 const y=tierH*q,first=-75.543,last=-39.078
 if(q){
    B(-84.801,y-.217,facing,8.01,.403,last-first-.109,slate)
    floor(-88.824,-80.819,y,first,last,m.concrete)
 }
 B(-88.812,y-.296,facing,.256,.415,36.513,iron)
 B(-88.936,y-.215,facing,.077,.121,36.504,gold)
 B(-84.801,y+3.477,facing,8.059,.169,last-first-.104,0x84827b)
 for(let s of S){
    const v=facing+s*18.119
    B(-84.793,y+1.762,v,8.121,3.526,.227,0x47595e)
    wall(-88.821,v,-80.82,v,.274+y,3.42+y,m.sheet)
 }
 const electrical=q%2?.058:-.023
 for(let j=0;j<=13;j++){
    const v=bayZ(j)-bayW*.5,x=bayX(clamp(j,0,12))
    B(-88.56,y+1.739,v,.139,3.545,.107,slate)
    B(-84.67,y+3.193,v,7.796,.418,.148,iron)
    B(-86.418,y+.344,v,3.346,.68,.099,0x484949)
    B(-86.437,y+.729,v,3.428,.087,.134,0x646c67)
    if(near){
       B(-86.439,y+.381,v,2.698,.422,.141,navy)
       B(-84.717,y+.493,v,.236,.989,.211,0x555651)
       B(-84.711,y+.963,v,.281,.123,.229,black)
       if(fine)for(let u of [-87.847,-85.811])B(u,y+.437,v,.084,.824,.197,silver)
    }
 }
 if(near)for(let x of [-82.68,-85.213]){
    R(x,y+3.313,first,x,y+3.313,last,.029,plaster,5)
    if(fine)R(x+.197,y+3.297,first,x+.197,y+3.297,last,.035,oxide,6)
 }
 for(let j=0;j<13;j++){
    const x=bayX(j),v=bayZ(j)
    B(-86.44,y+.018,v,3.708,.041,2.382,0x385140)
    B(-86.358,y+.056,v,3.363,.043,2.144,j%3?0x447253:0x4a7656)
    B(x,y+.09,v,.627,.029,.394,0x618545)
    B(-84.749,y+.093,v,.082,.028,2.05,cream)
    B(-88.407,y+.096,v,.392,.044,2.536,0x303a2c)
    B(-81.701,y+.336,v+.929,.438,.618,.708,slate)
    B(-81.634,y+.699,v+.898,.664,.174,.763,0x37425a)
    B(-81.152,y+1.106,v+.895,.191,1.019,.713,navy)
    B(-84.151,y+3.022,v,.476,.337,1.234,slate)
    B(-84.151,y+2.837,v,.394,.063,1.127,m.warm)
    if(!near)continue
    // Every bay has a separately indexed enamel number and a tread strip.
    const idx=q*13+j,tread=(j^q)%4,A=(tread%2)*.5+.011,C=Math.floor(tread/2)*.5+.011
    const a=-88.027,b=-84.682,l=v-1.064,r=v+1.064,h=y+.081
    quad([[a,h,l],[a,h,r],[b,h,r],[b,h,l]],m.pads,[A,C,A,C+.477,A+.477,C+.477,A+.477,C])
    function face(x,y,z,w,h,idx){
       const u=idx===52?.003:idx%8*.125+.003,v=idx===52?.004:1-(1+Math.floor(idx/8))*.125+.004
       const a=idx===52?.997:u+.119,b=v+.117
       quad([[x,y-h*.5,z+w*.5],[x,y-h*.5,z-w*.5],[x,y+h*.5,z-w*.5],[x,y+h*.5,z+w*.5]],
            m.badges,[u,v,a,v,a,b,u,b])
    }
    B(-87.467,y+1.141,v-1.302,.033,.277,.278,iron)
    face(-87.444,y+1.14,v-1.302,.249,.249,idx)
    B(-88.659,y+.134,v,.097,.185,2.297,0x2f322c)
    face(-88.601,y+.145,v,1.184,.146,52)
    for(let side of S){
       B(-88.591,y+.146,v+side*.876,.034,.092,.44,gold)
       B(-88.518,y+2.547,v+side*1.241,.214,.073,.289,steel)
       if(fine){
          B(-88.569,y+2.918,v+side*1.294,.154,.7,.084,iron)
          R(-87.459,y+.463,v+side*1.279,-85.713,y+.461,v+side*1.279,.021,steel,5)
       }
    }
    // a low sensor plate, narrow feed slot and ribbed rubber toe rest
    B(x,y+.106,v,.118,.009,.06,0x24372a)
    B(x+.303,y+.104,v,.028,.021,.268,0x4d6442)
    for(let e of [-.903,-.822,-.744])B(-86.428,y+.088,v+e,2.664,.013,.045,0x364e39)
    B(-84.72,y+.199,v-1.223,.268,.347,.134,silver)
    B(-84.698,y+.327,v-1.145,.242,.057,.039,red)
    B(-81.271,y+1.291,v+.925,.081,.862,.863,0x486071)
    B(-81.447,y+.815,v+.908,.162,.087,.769,0x273345)
    for(let e of S)B(-81.686,y+.653,v+.908+e*.355,.565,.292,.088,slate)
    if(fine){
       const n=(idx*3+5)%7
       for(let a=0;a<3;a++){
          const u=-85.407-.248*a
          B(u,y+.127,v-.782,.063,.067,.263,0x274635)
       }
       if(n<=3){
          // Rested club, clear of the access aisle.
          const lean=.143+.069*n
          R(-81.774,y+.085,v+.572,-81.748+lean,y+1.199,v+.638,.017,silver,5)
          R(-81.748+lean,y+1.15,v+.638,-81.721+lean*.821,y+.913,v+.623,.024,black,5)
          B(-81.799,y+.067,v+.563,.128,.073,.083,n===1?steel:charcoal,-.216)
       }
    }
    // Launch monitor, tee chute, tray, light and control pad.
    R(x,y+.097,v,x,y+.128,v,.013,black,6)
    B(-84.712,y+1.146,v+1.288,.521,.456,.183,black,.166,.305)
    B(-84.716,y+1.186,v+1.196,.436,.337,.032,0x698896,.166,.305)
    B(-87.634,y+1.118,v-1.302,.284,.782,.157,0x393a36)
    B(-87.627,y+1.536,v-1.272,.257,.146,.112,steel)
    B(-85.602,y+.191,v+.994,1.145,.187,.204,slate)
    B(-85.638,y+.289,v+.994,.994,.057,.152,0x151914)
    B(-81.157,y+2.169,v+.932,.127,.601,.902,0x242724)
    B(-81.235,y+2.171,v+.933,.058,.501,.808,0x325262)
    if(fine){
       for(let s of S)B(-85.644,y+.312,v+.994+s*.083,1.031,.087,.035,silver)
       for(let h=0;h<4;h++){
          B(-81.271,y+2.362-.11*h,v+1.084,.027,.023,.25,h===2?gold:ivory)
          B(-81.272,y+2.362-.11*h,v+.847,.029,.024,.081,0x8ba078)
       }
       B(-88.422,y+2.351,v-1.366,.114,.142,.351,plaster)
       B(-88.409,y+2.379,v-1.343,.166,.114,.248,navy)
       face(-88.312,y+2.374,v-1.342,.182,.129,idx)
       B(-82.931,y+3.384+electrical,v,1.84,.056,.109,white)
    }
 }
}
function range(t){
 const {k,B,R,G,m,quad,label,beam,floor,near,far,fine}=t
 const w=rangeA,e=rangeB,a=rangeWest,b=-88.835
 B((a+b)*.5,.056,(w+e)*.5,b-a,.109,e-w,0x365238)
 const marginA=w+1.662,marginB=e-4.979
 floor(a,b,.121,w,e,m.turf,10.443)
 // Collection channel and the much narrower service walk outside each net.
 for(let side of S){
    const z=side<0?marginA:marginB
    const v=side<0?w:e
    floor(a,b,.134,min(z,v),max(z,v),m.concrete,3.967)
    B((a+b)*.5,.159,z,b-a,.062,.923,0x296c66)
    B((a+b)*.5,.201,z-.429*side,b-a,.079,.131,0x224b46)
    B((a+b)*.5,.223,z+.441*side,b-a,.213,.087,0x549990)
    if(near)for(let j=0;j<24;j++){
       const x=mix(a,b,(j+.5)/24)
       B(x,.238,z+.457*side,.067,.331,.154,steel)
       if(side===1)B(x,.157,z+1.59*side,2.717,.025,.101,cream)
    }
 }
 function wornPatch(x,z,w,d,r){
    const n=24
    const at=(j,l,h)=>{
       const a=(j+.516)*tau/n
       return [x+(w*.5-r)*Math.sign(cos(a))+(r-l)*cos(a),h,
               z+(d*.5-r)*Math.sign(sin(a))+(r-l)*sin(a)]
    }
    for(let j=0;j<n;j++){
       const a=at(j,0,.126),b=at(j+1,0,.126),c=at(j+1,.602,.126),d=at(j,.602,.126)
       quad([a,d,c,b],0x283d33)
    }
 }
 wornPatch(-112.587,-66.092,5.139,6.326,1.367)
 wornPatch(-132.142,-49.886,5.282,4.912,2.159)
 wornPatch(-178.487,-57.611,10.719,12.261,2.446)
 wornPatch(-223.831,-62.388,8.654,13.831,3.745)
 if(far){
    B(-77.29,7.421,facing,22.192,14.477,36.394,slate)
    for(let j=0;j<4;j++)B(-88.498,.436+tierH*j,facing,.341,.371,36.402,cream)
 }
 for(let z of [w,e]){
    B((a+b)*.5,.338,z,b-a,.656,.276,0xb9b4a6)
    B((a+b)*.5,.686,z,b-a,.088,.316,blue)
 }
 B(a,1.293,(w+e)*.5,.254,2.553,e-w,0xcac9be)
 for(let [j,g] of goals.entries()){
    const {x,z,r,col}=g
    const ring=(inner,outer,y,color,n)=>{
       for(let h=0;h<n;h++){
          const at=(i,r)=>[x+r*sin(tau*i/n),y,z+r*cos(tau*i/n)]
          quad([at(h,inner),at(h,outer),at(h+1,outer),at(h+1,inner)],color)
       }
    }
    const n=near?23:12
    ring(.118,r*.538,.132,0x4c7039,n)
    ring(r*.537,r*.633,.142,col,n)
    ring(r*.632,r*.907,.133,0x516d36,n)
    ring(r*.906,r,.141,cream,n)
    R(x,.121,z,x,2.017,z,.033,cream,6)
    B(x,1.813,z-.357,.043,.421,.744,j%2?0xf0c342:0xd44032,.192)
    if(!far){
       B(x-1.381,.792,z,.215,.781,1.595,forest)
       label(28+j,x-1.244,.811,z,1.499,.711,half)
       for(let s of S)B(x-1.389,.323,z+s*.581,.073,.598,.078,white)
    }
 }
 if(far)return
 // Yardage dashes run on a separate side carpet, leaving all target rings readable.
 for(let j=1;j<19;j++){
    const x=teeX-yd*j*10
    for(let z of [marginA+1.925,marginB-1.921])B(x,.147,z,.172,.028,j%5?1.016:2.635,cream)
 }
 if(fine){
    const r=k.rng(1978)
    for(let j=0;j<221;j++)B(mix(a+1,b-1.6,r()),.161,mix(marginA+.541,marginB-.629,r()),.045,.04,.045,ivory)
 }
}
function curtains(t,side){
 const {k,B,R,m,wall,beam,near,far,fine,label}=t
 const a=rangeWest,b=-88.851,n=10
 // The river side has the high trapping net and narrow lattice towers.
 const H=j=>[37.48,41.92,45.85,49.17,51.68,51.68,49.17,45.85,41.92,36.91,30.13][j]
 const x=j=>mix(a,b,j/n)
 {
    const z=side===1?rangeB:rangeA
    for(let j=0;j<=n;j++){
       const l=x(j),h=H(j)
       if(far){
          B(l,h*.5,z,.322,h,.295,iron)
       }else{
          for(let p of S){
             B(l+p*.394,h*.5,z,.132,h,.145,0x784e37)
             B(l,h*.5,z+p*.326,.123,h,.127,iron)
          }
          B(l,1.942,z,.941,3.848,.899,slate)
          const panels=ceil(h/(near?2.454:4.816))
          for(let q=0;q<panels;q++){
             const e=q%2?1:-1,y=h*q/panels,Y=h*(q+1)/panels
             beam([l-.38*e,y,z],[l+.38*e,Y,z],.072,.067,0x704e3d)
             if(fine)beam([l,y,z-.319*e],[l,Y,z+.319*e],.063,.063,0x5c392d)
          }
          if(j===0||j===3||j===6||j===8){
             B(l,5.61,z,1.071,3.514,.81,blue)
             for(let d of S)label([34,32,30,28][[0,3,6,8].indexOf(j)],l,5.648,z+d*.445,1.012,.626,d>0?0:pi)
          }
       }
       if(!j)continue
       const left=x(j-1),height=H(j-1)
       beam([left,height,z],[l,h,z],.235,.182,iron)
       if(!far){
          // Span-wise fall of the rope between the two towers.
          const units=near?.638:1.238
          const N=near?6:2
          let ox=left,oy=height
          for(let j=1;j<=N;j++){
             const r=j/N,xx=mix(left,l,r),yy=mix(height,h,r)-3.717*r*(1-r)
             const p=(ox-left)/units,q=(xx-left)/units
             t.quad([[ox,.293,z],[xx,.293,z],[xx,yy,z],[ox,oy,z]],m.netting,[p,0,q,0,q,yy/units,p,oy/units])
             beam([ox,oy,z],[xx,yy,z],.058,.067,iron,.021)
             if(near){
                beam([ox,oy*.334,z+.032],[xx,yy*.334,z+.032],.032,.044,umber)
                beam([ox,oy*.645,z+.029],[xx,yy*.645,z+.029],.028,.033,iron)
             }
             ox=xx;oy=yy
          }
          if(near)for(let q=1;q<=3;q++){
             const r=q*.25
             B(mix(l,left,r),mix(h,height,r)*.495,z,.057,mix(h,height,r)*.981,.057,umber)
          }
       }
    }
 }
 if(side===1)return
 for(let j=0;j<3;j++){
    const z=mix(rangeA,rangeB,(j+1)*.25)
    B(a,H(0)*.5,z,.226,H(0),.263,0x6d4e39)
 }
 beam([a,H(0),rangeA],[a,H(0),rangeB],.291,.134,iron)
 if(!far)wall(a,rangeB,a,rangeA,.462,H(0),m.netting,.669,.669)
}
const stairHouses=[-109.24,-166.73,-223.69]
function shed(t){
 const {k,B,R,G,m,wall,beam,label,near,far,c,i}=t
 const a=-258.126,b=waterfront-.031,u=(a+b)*.5,d=b-a
 B(u,6.78,c,d,13.644,36.228,0x405768)
 B((bulkhead+b)*.5,10.092,c,bulkhead-b+.114,7.204,36.401,navy)
 B(u,7.063,c,d+.419,.362,36.586,blue)
 B(u,13.65,c,d+.351,.428,36.483,0x294e77)
 B(a-.193,7.753,c,.358,15.5,22.298,plaster)
 for(let y of [2.79,6.221,10.121,13.471]){
    wall(a-.417,c-10.823,a-.417,c+10.823,y-1.42,y+1.225,m.casement,9.547,16.076,.078)
    B(a-.387,y-1.445,c,.195,.17,22.403,white)
 }
 for(let e of S){
    B(a-.105,6.616,c+e*14.918,1.712,13.102,5.843,e>0?marine:red)
    B(a-.948,2.39,c+e*14.909,.826,1.813,5.94,0x315d87)
    if(!far)for(let j=0;j<4;j++)B(a-1.336,2.566,c+e*14.913+(j-1.5)*1.264,.12,1.439,1.037,0x60798e)
    B(b+.129,5.52,c+e*14.845,.543,11.067,5.451,blue)
 }
 label(8+i,a-.527,8.261,c,5.65,1.046,-half)
 label(i===1?7:5,b+.15,4.113,c,7.574,1.355,half)
 B(b+.136,2.817,c,.266,1.155,12.105,blue)
 if(!far){
    for(let j=0;j<6;j++){
       B(b+.113,1.261,c+1.841*(j-2.5),.282,2.479,1.655,m.gloss)
       B(b+.315,1.341,c+1.842*(j-2.5),.055,.043,1.688,silver)
    }
    for(let u of [-96.41,-142.98,-187.147,-235.981]){
       B(u,22.814,c,3.511,1.203,3.749,edge)
       B(u,23.422,c,3.866,.152,4.119,silver)
       R(u-1.114,22.204,c+1.216,u-1.114,24.291,c+1.216,.269,slate,7)
    }
 }
}
function slip(t,side){
 const {k,c,i,B,G,m,beam,wall,quad,near,fine}=t
 const z=c+18.126*side,a=-258.122,b=waterfront-.142,n=30,w=(b-a)/n
 G((a+b)*.5,0,z,side>0?0:pi,()=>{
    const u=(a-b)*.5
    wall(u,.066,-u,.066,7.627,12.57,m.casement,15.648,27.534,.078)
    B(0,7.584,.111,b-a,.235,.263,silver)
    B(0,12.612,.104,b-a,.139,.242,navy)
    for(let j=0;j<n;j++){
       const x=u+w*(j+.5)
       B(x,3.514,.092,w-.754,6.336,.134,0x273846)
       B(x,6.704,.27,w-.247,.229,.214,oxide)
       B(x-w*.5,6.78,.246,.448,13.637,.394,cobalt)
       B(x-w*.5+.316,3.474,.238,.153,6.662,.244,oxide)
       B(x,7.623,.246,w-.673,.138,.419,white)
       B(x-w*.5,15.635,.21,.229,4.554,.216,blue)
       beam([x-w*.5,13.925,.212],[x+w*.5,17.603,.212],.096,.134,blue)
       const top=j%5===1?5.318:j%4===2?4.174:j%7===3?1.969:.381
       if(near){
          B(x,top*.5,.192,w-.817,top-.089,.102,m.gloss)
          for(let e of S){
             B(x+1.633*e,top*.5,.317,.099,top,.092,edge)
             B(x+1.731*e,10.011,.135,.107,4.993,.113,plaster)
          }
          wall(x-2.592,.325,x+2.59,.325,top,6.615,m.sheet,9.121,.935)
          B(x,top,.371,w-.647,.143,.154,silver)
          if(fine)for(let h=top+.35;h<6.48;h+=.445)B(x,h,.36,w-.836,.033,.071,edge)
       }
    }
    for(let y of [13.97,17.603])B(0,y,.218,b-a,.172,.178,blue)
    for(let p of stairHouses){
       const x=(p-(a+b)*.5)*side
       B(x-4.112,7.243,.857,2.264,.273,1.469,red)
       B(x-4.146,8.171,.809,2.194,1.579,1.287,0xac2a25)
       beam([x-3.174,7.293,.941],[x+4.916,.217,.941],1.292,.351,red)
       beam([x-3.512,9.211,.942],[x+4.836,2.016,.942],1.427,.124,0xcf282a)
       beam([x-3.526,8.953,1.617],[x+4.772,1.756,1.617],.124,.477,red)
       if(near){
          const step=8.098/33
          for(let j=0;j<33;j++)B(x-3.107+j*step,7.145-j*.211,.899,step+.011,.119,1.306,oxide)
          for(let j=0;j<=15;j++)B(x-3.117+j*.523,8.117-j*.462,1.556,.055,1.921,.057,red)
       }
    }
 })
}
function shade(t,u,v,y,width,depth,slope,striped){
 const {B,G,R,beam,near}=t
 const n=striped?2*round(width/.858)+1:1
 const w=width/n
 for(let i=0;i<n;i++){
    const x=u+(i+.5)*w-width*.5,c=i%2?0xe2dcca:0xb62d2d
    const a=[x,y,v],b=[x,y-slope,v+depth]
    beam(a,b,w*.998,.069,c)
    B(x,y-slope-.129,v+depth,.999*w,.287,.084,c)
    if(near&&striped){
       B(x,y-slope-.316,v+depth,w*.766,.095,.072,c)
       B(x,y-slope-.348,v+depth,w*.523,.081,.054,c)
    }
 }
 B(u,y+.033,v,width+.115,.128,.152,iron)
 if(near){
    for(let e of S){
       const x=u+e*(width*.5-.083)
       R(x,y-.837,v,x,y-slope-.092,v+depth,.027,silver,6)
       R(x,y-.146,v,x,y-slope-.079,v+depth,.038,plaster,6)
    }
 }
}
function marina(t){
 const {B,R,G,i,c,label,beam,quad,m,fine,near}=t
 const [l,r]=apron[i]
 for(let side of S){
    const z=side===1?r:l,Z=z-side*.36
    if(near){
       const a=limit+.33,b=waterfront-.239,d=b-a
       quad([[a,.051,z],[b,.051,z],[b,1.074,z],[a,1.074,z]],m.spindles,[0,0,d/1.53,0,d/1.53,1,0,1])
       B((a+b)*.5,.057,z-side*.269,d,.077,.564,0x405a49)
       B((a+b)*.5,.039,z-side*.689,d,.032,.074,cream)
    }
    for(let j=0;j<9;j++){
       const x=-84.171-j*21.74
       // Red standpipes, wooden fenders and the long signal-white rail.
       B(x,.112,Z,.699,.171,.512,0xad2622)
       R(x,.113,Z,x,.83,Z,j%3?.144:.19,red,9)
       R(x,.746,Z,x,.874,Z,.196,oxide,9)
       R(x-.234,.649,Z,x+.233,.649,Z,.094,red,6)
       if(near){
          R(x,.586,Z,x,.586,Z-.216*side,.098,red,7)
          R(x,.586,Z-.214*side,x,.586,Z-.245*side,.082,0x957249,6)
          R(x,.871,Z,x,.939,Z,.057,red,6)
          if(j%2===1){
             const u=x+2.675
             B(u,.857,z-.116*side,.726,.731,.173,0xc04728)
             R(u,.884,z-.195*side,u,.884,z-.255*side,.28,white,13)
             R(u,.884,z-.253*side,u,.884,z-.308*side,.195,oxide,12)
             B(u,.884,z-.332*side,.316,.036,.038,cream)
          }
       }
       if(fine){
          const n=7
          for(let s of S)for(let k=0;k<n;k++){
             const pt=j=>[x+s*.264+j*.402*s,.729-.137*sin(.446*j)-.067*j,z+.116*side+side*j*.178]
             beam(pt(k),pt(k+1),.035,.034,0x9b7e55,.012)
          }
       }
    }
 }
 G(-258.546,0,c,-half,()=>{
    for(let side of S){
       const x=side*14.839
       shade(t,x,1.056,4.034,5.747,1.325,.672,true)
       B(x,10.578,.591,3.931,3.872,.134,side===1?marine:red)
       label(57+i-1,x,10.621,.692,3.741,2.671)
       B(6.467*side,4.251,.887,9.074,.282,1.764,m.enamel)
       B(6.487*side,4.394,1.761,9.217,.392,.119,blue)
       B(6.466*side,4.143,1.761,9.174,.089,.14,m.enamel)
       B(6.446*side,9.296,.238,9.241,.341,.551,m.enamel)
       for(let j=0;j<3;j++){
          const u=side*(3.195+3.726*j)
          B(u,2.087,.453,.217,4.071,.216,white)
          if(near){
             B(u,.137,.461,.31,.267,.363,iron)
             R(u,3.634,1.238,u,3.948,1.231,.169,m.warm,8)
             beam([u,3.217,.457],[u,4.055,1.688],.132,.155,steel)
          }
       }
       B(side*1.622,1.754,.063,1.363,3.411,.213,0x385060)
       B(side*1.59,1.348,.197,1.424,.092,.109,plaster)
       if(near)for(let j=-2;j<=2;j++){
          B(8.483*side,14.242+j*.111,.111,2.74,.037,.17,blue)
       }
    }
    shade(t,0,.16,4.521,4.836,1.986,.805,true)
    label(i===1?42:5,0,5.741,.206,6.146,.969)
    B(0,18.644,.016,5.568,4.457,.146,m.gloss)
    B(0,19,.113,.216,4.232,.133,plaster)
    for(let y of [17.016,18.129,19.399,20.672])B(0,y,.144,5.427,.134,.187,m.enamel)
 })
}
rows.forEach((r,i)=>register(i,r))
window.ChelseaPiers={ids:new Set(rows.map(r=>r[1])),world,local,stop,game,shot,goals,deck,rows,st,floorY,bayX,bayZ,teeX,progress}
})()
