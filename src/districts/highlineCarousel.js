'use strict'
// Pier 62, Hudson River Park. The frame at the axis of the carousel has
// the same north as Pier 59. Distances below use the Chelsea Piers frame
// except at the rotating deck and the ride camera, where the axis is zero.
;(()=>{
const {sin,cos,abs,floor,round,ceil,sqrt,hypot,atan2,max,min,exp,PI:pi}=Math
const tau=2*pi,half=pi*.5,S=[-1,1],mix=(a,b,t)=>a+(b-a)*t,clamp=(q,l=0,h=1)=>max(l,min(q,h))
const smooth=q=>(q=clamp(q),q*q*(3-2*q))
const cx=-182.781,cz=-399.176,H=3.797,north=7.9154625363950775
const lon=-74.01019916734408,lat=40.74872787183772
const gate=[6.914,-.792],wheelR=5.4864,origin=[-2190.3186475572534,-2037.8743967200485]
const parkWest=-266.964,parkEast=-60.538,parkNorth=-433.519,parkSouth=-379.781
const apronNorth=-164.53,apronSouth=-73.751
const sideZ=x=>-413.489-.117991*(x-parkWest),turnX=-163.441
const edgeZ=x=>x<apronNorth?sideZ(x):mix(sideZ(apronNorth),parkNorth,clamp((x-apronNorth)/(turnX-apronNorth)))
const lowerZ=x=>x<apronSouth?parkSouth:-382.216
const land=(x,z)=>x>=parkWest&&x<=parkEast&&z>=edgeZ(x)&&z<=lowerZ(x)
const cream=0xf3e6c5,ivory=0xece8dd,white=0xe7e8df,brass=0xc39236,gold=0xe5b34a,honey=0xec9a3c,orange=0xe7732d
const oxide=0x8c3024,red=0xc03523,berry=0x902d39,plum=0x603045,forest=0x274d3d,pine=0x276b57,teal=0x228c83
const sky=0x72b3c7,blue=0x2d7394,navy=0x273a50,indigo=0x464580,peacock=0x206455,cobalt=0x294572
const steel=0x79868a,chalk=0xd0ccc0,alloy=0x929da0,silver=0xb8bdba,carbon=0x213037,iron=0x364244,black=0x151b1d
const zinc=0x657882,gun=0x48565f,copper=0xa66a39,oak=0x91572a,wood=0x73402b,umber=0x543324,chestnut=0x572d1e
const ash=0x9a9891,stone=0xb6afa1,earth=0x524334,slate=0x66655c,leaf=0x4d6833,moss=0x6d8039
const mounts=[
 'unicorn','beaver','duck',
 'stag','rabbit','otter',
 'horse','seahorse','fox',
 'bear','gull','seal',
 'puma','trout','rabbit',
 'swan','otter','beaver',
 'fox','seal','duck',
 'horse','seahorse','otter',
 'stag','gull','fox',
 'bear','trout','beaver',
 'unicorn','swan','rabbit'
]
const seat=i=>({
 row:i%3,j:floor(i/3),phase:(floor(i/3)+2*(i%3))%4,kind:mounts[i],
 scale:[1,.868,.756][i%3],r:[4.618,3.571,2.561][i%3],
 a:half+floor(i/3)*tau/12+[0,.038,-.024][i%3],h:[1.153,1.073,1.108][i%3]
})
const plan=mounts.map((_,i)=>seat(i))
function atTime(t){
 // Three turns, a gentle start and stop, then wait at the gate.
 const q=((t+8)%66+66)%66-8,accel=2.8,length=58
 const a=q<=0?0:q<accel?.5*q*q/accel:q>length-accel?length-accel-.5*(length-q)**2/accel:q-.5*accel
 return tau*3*a/(length-accel)
}
function bob(a,p){return .139*sin(a*6+p*half)}
function rideAt(t,i=0){
 const s=plan[clamp(i|0,0,32)],f=atTime(t),a=f+s.a,c=cos(a),b=sin(a)
 return {x:(s.r+.138)*b-.079*c,z:(s.r+.138)*c+.079*b,
    eye:H+s.h+.915+bob(f,s.phase),yaw:half-a,angle:a}
}
const state=new WeakMap()
function prepareView(group,eye,site){
 if(!group||abs(eye.x-origin[0])>130||abs(eye.z-origin[1])>130||eye.y>89)return
 let s=state.get(group)
 if(!s){
    const parts=group.children.filter(o=>o.material?.userData?.pier62Wheel)
    state.set(group,s={parts,t:-1})
 }
 if(!s.parts.length)return
 const time=s.parts[0].material.userData.pier62Wheel.clock.value
 if(time===s.t)return
 s.t=time
 if(eye.x< -2027&&eye.x> -2243&&eye.z< -1953&&eye.z> -2166)group.userData.pierSkaters?.update(time)
 const phase=atTime(time),u=cos(phase),v=sin(phase),[x,z]=origin
 for(let o of s.parts){
    const p=o.material.userData.pier62Wheel.phase
    o.matrix.makeRotationY(phase).setPosition(x*(1-u)-z*v,p<0?0:bob(phase,p),z*(1-u)+x*v)
    o.matrixWorldNeedsUpdate=true
 }
}
const legs=[[-208.117,-391.752],[-191.363,-393.011],[-188.042,-406.737],[-176.144,-407.806],[-170.044,-401.886],[-175.699,-391.578]]
const tables=[[-169.051,-398.319],[-171.994,-396.237],[-171.897,-404.915],[-175.178,-408.938],[-183.084,-407.381],[-187.447,-408.867]]
const lamps=[]
for(let x of [-259.16,-232.67,-205.71,-178.77,-151.76,-124.83,-97.836]){
 lamps.push([x,parkSouth-1.223])
 if(x<apronNorth)lamps.push([x+2.035,sideZ(x+2.035)+1.207])
}
const posts=[...legs,...lamps]
const tableHit=(x,z)=>tables.some(([u,v])=>(x-u)**2+(z-v)**2<1.395**2)
function surface(x,z){
 if(!land(x,z))return null
 return H+skateY(x,z)
}
function block(x,z,y){
 if(!land(x,z))return false
 if(x<parkWest+.408||x<apronNorth+.192&&z<sideZ(x)+.433||z<sideZ(apronNorth)&&x<apronNorth+.387+(sideZ(apronNorth)-z)*.138||x<apronSouth+.091&&z>parkSouth-.477)return true
 if((x-cx)**2+(z-cz)**2<6.361**2)return true
 if(x> -191&&x< -166&&tableHit(x,z))return true
 if(posts.some(([u,v])=>(x-u)**2+(z-v)**2<.454**2))return true
 return parkBlock(x,z)
}
const assets=new WeakMap()
function materials(k){
 if(assets.has(k))return assets.get(k)
 const {T}=k,r=k.rng(776203),clock=k.time||{value:0}
 function texture(n,fn,rough=.779,metal=.017){
   const map=k.tex(n,n,fn)
   map.wrapS=map.wrapT=T.RepeatWrapping
   map.anisotropy=k.eco?2:4
   return new T.MeshStandardMaterial({map,roughness:rough,metalness:metal,side:T.DoubleSide})
 }
 function paving(g,n,wood,col,w,d){
    g.fillStyle=wood?'#41372b':'#7c756d';g.fillRect(0,0,n,n)
    const W=n/w,D=n/d
    for(let j=0;j<d;j++)for(let i=-1;i<w;i++){
       const x=(i+(j%2)*.5)*W,y=j*D,h=wood?r()*32-15:r()*13-5
       g.fillStyle='rgb('+col.map(c=>c+h).join(',')+')'
       g.fillRect(x+.514,y+.586,W-1.243,D-1.141)
       g.fillStyle='#ffffff47';g.fillRect(x+1,y+.738,W-1.364,.891)
       if(wood){
          g.fillStyle='#23180f9f'
          for(let a of [x+4.2,x+W-4.1])for(let b of [y+D*.236,y+D*.719]){
             g.beginPath();g.arc(a,b,1.175,0,tau);g.fill()
          }
       }
    }
    for(let i=0;i<4226;i++){
       g.fillStyle=r()>.5?'#34231422':'#fffeda2b'
       g.fillRect(r()*n,r()*n,.84+r()**2*(wood?47:2),.431+r()*1.237)
    }
 }
 const boards=texture(512,(g,n)=>paving(g,n,true,[147,137,121],2,29),.619)
 const granite=texture(256,(g,n)=>paving(g,n,false,[180,174,161],5,7))
 const roundwood=texture(256,(g,n)=>paving(g,n,true,[170,136,99],1,17),.527)
 const sedum=texture(256,(g,n)=>{
    g.fillStyle='#695527';g.fillRect(0,0,n,n)
    for(let j=0;j<2866;j++){
       g.fillStyle=['#96a045','#737638','#78762a','#9a7b42','#6b3928','#a36b2a'][floor(r()*6)]
       g.fillRect(n*r(),n*r(),2+r()*10,1+r()*7)
    }
 })
 const ramps=texture(256,(g,n)=>{
    g.fillStyle='#b0ab9f';g.fillRect(0,0,n,n)
    g.lineWidth=.719;g.strokeStyle='#73685395';g.strokeRect(0,0,n,n)
    for(let i=0;i<4106;i++){
       g.fillStyle=r()>.5?'#322c1e26':'#fbfaec47'
       g.fillRect(r()*n,r()*n,r()*1.971+.71,r()*1.904+.693)
    }
    for(let i=0;i<37;i++){
       const x=r()*n,y=r()*n
       g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+15,y+22,x+41,y+38)
       g.strokeStyle=i%2?'#463e3523':'#fff9ed26';g.lineWidth=.751+r()*.911;g.stroke()
    }
 },.821)
 ramps.vertexColors=true
 const mesh=texture(128,(g,n)=>{
    g.strokeStyle='#555e5f'
    g.lineWidth=1.928
    for(let j=0;j<=128;j+=13){
       g.beginPath();g.moveTo(j,0);g.lineTo(j,n);g.moveTo(0,j);g.lineTo(n,j);g.stroke()
    }
 },.651,.194)
 mesh.transparent=true;mesh.opacity=.7;mesh.depthWrite=false
 mesh.forceSinglePass=true;mesh.userData.noShadow=true
 const signMap=k.tex(1024,128,g=>{
    g.textAlign='center';g.textBaseline='middle'
    for(let j of [1,0]){
       g.fillStyle=j?'#54240f':'#e57c27'
       g.font='900 87px Arial';g.fillText('PIER',148+j*3.71,78+j*5.17,247)
       g.fillText('CAROUSEL',704+j*3.71,78+j*5.17,553)
       g.font='italic 900 132px Georgia';g.fillText('62',351+j*3.71,64+j*5.17,155)
    }
 })
 const sign=new T.MeshStandardMaterial({map:signMap,alphaTest:.26,emissive:0x4e341d,emissiveMap:signMap})
 const clocked=(mat,phase)=>{
    mat.userData.pier62Wheel={clock,phase}
    mat.userData.noShadow=true
    return mat
 }
 const bulb=clocked(new T.MeshBasicMaterial({color:new T.Color(2.46,1.393,.424),toneMapped:false,side:T.DoubleSide}),-1)
 const lamp=new T.MeshBasicMaterial({color:0xffefc3,toneMapped:false})
 const paint=phase=>clocked(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,metalness:.132,roughness:.372,
    emissive:0x251c11,emissiveIntensity:.512
 }),phase)
 const pieces=[0,1,2,3].map(phase=>paint(phase))
 const trim=paint(-1)
 clocked(roundwood,-1)
 const skater=new T.MeshStandardMaterial({roughness:.707,metalness:.034})
 const shadow=new T.MeshBasicMaterial({color:0x1f1c1b,transparent:true,opacity:.404,depthWrite:false})
 const postMap=k.tex(512,512,g=>{
    g.scale(1,2/3)
    g.textAlign='center';g.textBaseline='middle'
    const labels=['Pier 62 Carousel','W 23 Street','Skate Park','Pier 63 Lawn','Chelsea Piers','Pier 62 Garden','Restrooms','River Overlook']
    for(let j=0;j<labels.length;j++){
       const y=96*j
       g.fillStyle='#1880ac';g.fillRect(0,y,512,96)
       g.fillStyle='#f3f7ed';g.font='bold 54px Arial'
       g.fillText(labels[j],252,y+51,452)
    }
 })
 const post=new T.MeshStandardMaterial({map:postMap,roughness:.658,metalness:.079})
 const set={post,skater,shadow,boards,granite,roundwood,sedum,sign,lamp,trim,bulb,pieces,mesh,ramps}
 assets.set(k,set)
 return set
}
function assemble(k,b,lod=0){
 const {T,box:B,rod:R,group:G}=k,near=lod===0,far=lod===2,fine=near&&!k.eco
 const m=far?{granite:stone,boards:0x8f8276,sedum:moss,ramps:0xaba99e}:materials(k)
 function patch(points,mat,uv,reverse=false){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(points.length===3?(reverse?[0,2,1]:[0,1,2]):(reverse?[0,2,1,0,3,2]:[0,1,2,0,2,3]))
    g.computeVertexNormals();k.add(g,mat);g.dispose()
 }
 function top(points,y,mat,d=3.276,a=0){
    const c=cos(a)/d,s=sin(a)/d
    const uv=points.flatMap(([x,z])=>[x*c-z*s,x*s+z*c])
    patch(points.map(([x,z])=>[x,y,z]),mat,uv)
 }
 function box(i,j,x,z,mat,y=0,d=3.276,angle=0){top([[i,x],[i,z],[j,z],[j,x]],y,mat,d,angle)}
 function beam(a,b,w,h,col,ex=0){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=hypot(x,z)
    if(hypot(d,y)<.0001)return
    B((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,h,hypot(d,y)+ex,col,atan2(x,z),-atan2(y,d))
 }
 function bar(a,b,r,col,n=6){R(...a,...b,r,col,n)}
 const t={k,b,T,B,R,G,m,near,fine,far,patch,top,box,beam,bar}
 G(b.x,H,b.z,b.ry,()=>G(-cx,0,-cz,0,()=>{
    k.phases(function quay(){platform(t)},function trussRoof(){shelter(t)})
    if(!far){
       k.phases(function seating(){tablesAndLight(t)})
       G(cx,0,cz,0,()=>{
          k.phases(function carousel(){wheel(t)},function cage(){railings(t)})
          if(near)for(let j=0;j<33;j+=3)k.phases(function carvings(){
             for(let i=j;i<j+3;i++)animal(t,i)
          })
       })
    }
    landscape(t)
 }))
}
function platform(t){
 const {B,R,G,k,m,bar,beam,top,box,near,fine,far}=t
 const a=parkWest,b=parkEast,x=apronNorth,z=parkSouth,v=sideZ(a),V=sideZ(x)
 // Full pier deck floats at a single surveyed level, even though the
 // older ground-relief grid tapers into the water at the outer end.
 B((b+a)*.5,-.814,(v-382.216)*.5,b-a,1.587,-382.216-v,slate)
 B((a+apronSouth)*.5,-.641,(z-382.216)*.5,apronSouth-a,1.234,z+382.216,ash)
 B((turnX+b)*.5,-.843,(parkNorth+v)*.5,b-turnX,1.637,v-parkNorth,stone)
 const p=-254.84,q=-151.896
 const strip=(a,b,h,H,w,W,m,d,angle,y=0)=>top([[a,h],[a,w],[b,W],[b,H]],y,m,d,angle)
 top([[a,v],[a,z],[p,z],[p,sideZ(p)]],0,m.granite)
 strip(p,x,sideZ(p),V,sideZ(p)+5.651,V+5.651,m.granite)
 strip(x,turnX,V,parkNorth,V+5.651,V+5.651,m.granite)
 box(turnX,q,parkNorth,V+5.651,m.granite)
 strip(p,x,sideZ(p)+5.651,V+5.651,-385.245,-385.245,m.boards,4.773,-.465,.002)
 box(x,q,V+5.651,-385.245,m.boards,.002,4.773,-.465)
 box(p,apronSouth,-385.245,z,m.granite)
 box(q,b,parkNorth,-385.245,m.granite)
 box(apronSouth,b,-385.245,-382.216,m.granite)
 top([[a,v],[turnX,v],[x,V]],-1.57,stone)
 top([[x,V],[turnX,v],[turnX,parkNorth]],-1.57,stone)
 function wall(A,Z,U,Q){
    const n=ceil(hypot(U-A,Z-Q)/(near?2.78:5.416))
    beam([A,-.781,Z],[U,-.781,Q],.221,1.523,ash)
    beam([A,-1.603,Z],[U,-1.603,Q],.301,.273,gun)
    beam([A,-2.81,Z],[U,-2.81,Q],.336,.447,0x544e45)
    for(let j=0;j<n;j++){
       const x=mix(A,U,(j+.028)/n),z=mix(Z,Q,(j+.028)/n)
       if(j%2===0||far)R(x,-5.002,z,x,-1.034,z,.247,iron,far?5:7)
       if(!far){
          B(x,.529,z,.083,1.088,.077,steel)
          B(x,.067,z,.19,.103,.189,gun)
          if(fine){
             B(x,.983,z,.135,.088,.123,alloy)
             R(x,-1.871,z,x,-.681,z,.274,0x63706b,7)
          }
       }
    }
    bar([A,1.093,Z],[U,1.093,Q],.061,silver,7)
    if(far)return
    for(let h of near?[.136,.322,.505,.688,.874]:[.322,.848])bar([A,h,Z],[U,h,Q],.015,steel,4)
    beam([A,.096,Z],[U,.096,Q],.065,.085,iron)
 }
 wall(a+.117,z-.149,a+.117,v+.115)
 wall(a+.121,v+.114,x+.096,V+.112)
 wall(x+.128,V+.133,turnX+.123,parkNorth+.073)
 wall(apronSouth+.134,z-.127,a+.124,z-.127)
 if(!far)for(let [u,v] of [[-223.942,z-.139],[-256.594,sideZ(-256.594)+.137],[-170.334,z-.113]]){
    const dir=v> -394?-1:1
    B(u,.811,v+dir*.11,.661,.775,.18,red)
    R(u,.858,v+dir*.166,u,.858,v+dir*.241,.265,white,13)
    R(u,.858,v+dir*.225,u,.858,v+dir*.269,.181,0xdd4923,13)
    B(u,.851,v+dir*.287,.245,.037,.039,cream)
    B(u,.851,v+dir*.289,.033,.232,.041,cream)
 }
}
function tablesAndLight(t){
 const {B,R,G,k,m,beam,bar,near,fine}=t
 for(let [x,z] of lamps)G(x,0,z,z> -384?pi:0,()=>{
    const c=0x567578
    R(0,.043,0,0,6.046,0,.093,c,near?8:5)
    R(0,0,0,0,.761,0,.171,c,8)
    B(0,5.125,.258,1.276,.117,.163,c)
    R(.433,5.105,.246,.433,4.649,.246,.049,iron,5)
    R(.433,4.583,.246,.433,4.681,.246,.299,gun,8)
    k.sphere(.433,4.523,.244,.177,.145,.177,m.lamp)
    if(near){
       B(0,5.089,.087,.186,.217,.45,c)
       R(0,5.695,0,.506,5.063,.226,.037,c,5)
       R(0,5.711,0,-.534,5.109,.225,.033,c,5)
       R(0,6.046,0,0,6.251,0,.043,c,6)
       B(0,.053,0,.466,.074,.434,steel)
    }
 })
 for(let [x,z] of tables)G(x,0,z,.551,()=>{
    R(0,0,0,0,.746,0,.093,steel,7)
    R(0,.755,0,0,.804,0,.549,silver,near?17:9)
    if(near)R(0,.797,0,0,.827,0,.524,0x9fa5a2,15)
    for(let j=0;j<4;j++)G(0,0,0,half*j,()=>{
       B(0,.459,.883,.469,.047,.437,alloy)
       B(0,.69,1.124,.465,.402,.047,silver,.004,.109)
       for(let u of S){
          const a=u*.185
          bar([a,.443,.831],[a,.075,.831],.027,steel,5)
          bar([a,.068,.831],[a*.105,.074,0],.023,steel,5)
          if(near)bar([a,.429,1.079],[a,.907,1.151],.022,steel,5)
       }
       if(fine)for(let u of [-.14,-.07,0,.07,.14]){
          B(u,.702,1.093,.019,.367,.024,gun,.001,.113)
          B(u,.492,.879,.019,.019,.391,steel)
       }
    })
 })
 if(near)for(let [x,z] of [legs[0],legs[4],legs[1]]){
    R(x-.337,.014,z+.353,x-.337,.824,z+.353,.242,carbon,10)
    R(x-.337,.802,z+.353,x-.337,.857,z+.353,.258,iron,10)
    R(x-.337,.849,z+.353,x-.337,.868,z+.353,.188,black,9)
 }
}
function shelter(t){
 const {B,R,G,k,m,patch,beam,bar,near,far,fine}=t
 const roof=[5.717,6.144,6.771,6.051,7.364,5.718]
 const corner=legs.map(([u,v],j)=>[u,roof[j],v])
 const ridge=[-190.821,7.103,-398.633]
 function face(a,b,c){
    const p=[a,b,c],up=p.map(([u,y,v])=>[u,y+.173,v]),uv=p.flatMap(([u,y,v])=>[u*.472,v*.472])
    patch(up,m.sedum,uv)
    const lo=p.map(([u,y,v])=>[u,y-.072,v])
    patch(lo,0xa5a08c)
    patch([lo[2],lo[1],lo[0]],0x83795d)
 }
 const q=corner
 face(q[0],q[1],ridge);face(q[0],ridge,q[2]);face(q[2],ridge,q[3])
 face(q[3],ridge,q[4]);face(ridge,q[5],q[4]);face(q[1],q[5],ridge)
 function truss(a,b,exposed){
    const d=hypot(b[0]-a[0],b[2]-a[2]),n=max(2,round(d/1.941)*2)
    const at=(t,h)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)+h,mix(a[2],b[2],t)]
    const base=t=>[mix(a[0],b[0],t),4.724,mix(a[2],b[2],t)]
    const high=t=>at(t,-.221)
    if(exposed){
       beam(at(0,.029),at(1,.029),.239,.371,gun)
       beam(at(0,.213),at(1,.213),.313,.082,steel)
    }
    beam(high(0),high(1),.314,.231,zinc)
    beam(base(0),base(1),.265,.213,gun)
    if(far)return
    for(let j=0;j<n;j++){
       if(j%2===0)beam(base(j/n),high(j/n),.157,.143,zinc)
       beam(j%2?base(j/n):high(j/n),j%2?high((j+1)/n):base((j+1)/n),.129,.117,steel)
       if(fine&&j%2===0){
          const [x,y,z]=base(j/n)
          B(x,y+.118,z,.322,.351,.261,steel)
          B(x,y-.136,z,.026,.162,.181,gun)
       }
    }
 }
 for(let [a,b] of [[0,2],[2,3],[3,4],[4,5],[5,1],[1,0]])truss(q[a],q[b],true)
 if(!far){
    for(let j of [0,1,2,3,4,5])truss(q[j],ridge,false)
    for(let [a,b] of [[1,2],[1,4],[2,5]])beam([q[a][0],4.422,q[a][2]],[q[b][0],4.422,q[b][2]],.157,.184,zinc)
 }
 for(let j=0;j<6;j++){
    const [x,y,z]=q[j],angle=atan2(x-cx,z-cz)
    G(x,0,z,angle,()=>{
       B(0,y*.5,0,.076,y,.436,steel)
       for(let e of S)B(0,y*.5,e*.211,.39,y,.047,zinc)
       B(0,.055,0,.443,.107,.558,gun)
       if(!far){
          B(0,4.748,.261,.397,.626,.067,gun)
          beam([0,3.487,0],[0,4.72,-1.46],.154,.168,steel)
          R(.261,.128,.051,.261,y-.111,.051,.075,gun,7)
          for(let v of [.337,3.925,4.951])B(.117,v,.075,.413,.086,.171,zinc)
          if(near)for(let u of [-.136,.132])for(let h of [4.566,4.792,4.938])R(u,h,.273,u,h,.324,.031,silver,6)
       }
    })
 }
 if(!far)for(let [i,u,v] of [[1,-1.418,-1.84],[3,-.642,1.271],[5,-1.486,-.164]]){
    const [x,z]=legs[i]
    R(x+u,4.352,z+v,x+u,4.724,z+v,.03,iron,6)
    R(x+u,4.267,z+v,x+u,4.385,z+v,.231,iron,7)
    R(x+u,4.202,z+v,x+u,4.276,z+v,.201,m.lamp,7)
 }
}
function railings(t){
 const {B,R,G,k,m,bar,beam,near,patch}=t
 const n=68,r=6.056,at=(i,y,q=r)=>[q*sin(i*tau/n),y,q*cos(i*tau/n)]
 for(let i=0;i<n;i++){
    beam(at(i,3.772),at(i+1,3.772),.203,.266,zinc,.023)
    beam(at(i,3.59),at(i+1,3.59),.128,.097,silver,.009)
    if(!(i%4))R(...at(i,3.857),...at(i,4.784),.054,gun,5)
    if(i>=16&&i<21||i>=47&&i<51)continue
    for(let y of [.128,1.035])bar(at(i,y),at(i+1,y),.028,alloy,6)
    bar(at(i,0),at(i,1.059),.034,steel,6)
    if(near)for(let j=1;j<4;j++)bar(at(i+j*.25,.133),at(i+j*.25,1.033),.015,silver,5)
 }
 for(let a of [1.785,-1.487]){
    G(0,0,0,a,()=>{
       // Curved illuminated lettering suspended from the outer shutter track.
       for(let j=-7;j<7;j++){
          const at=(i,h)=>[6.163*sin(i*.071),h,6.163*cos(i*.071)]
          const l=.5+j/14,r=.5+(j+1)/14
          patch([at(j,3.889),at(j+1,3.889),at(j+1,4.607),at(j,4.607)],m.sign,[l,0,r,0,r,1,l,1])
       }
    })
 }
 const p=2.674
 G(6.154*sin(p),0,6.154*cos(p),p,()=>{
    B(0,1.801,0,1.713,3.574,.292,white)
    B(0,2.359,.184,1.71,.482,.072,0x78ac4b)
    B(-.322,1.214,.183,.527,2.381,.067,0x84b451,0,0,-.402)
    B(.216,2.921,.184,.527,1.311,.071,0x84b451,0,0,-.361)
 })
 if(near)for(let j of [13,21,47,51]){
    const [x,y,z]=at(j,1.181,r+.039)
    R(x,.07,z,x,y,z,.073,gun,6)
    B(x,.768,z,.188,.281,.109,steel,j*tau/n)
 }
}
// Cross sections rather than stock rigid parts. Each figure is one indexed
// mesh and each offset group shares one paint material and world transform.
function carver(t,mat){
 const {k,T}=t,p=[],colors=[],idx=[],tmp=new T.Color()
 let last=-1
 function vertex(x,y,z,col){
    if(last!==col){tmp.setHex(col);last=col}
    p.push(x,y,z);colors.push(tmp.r,tmp.g,tmp.b)
 }
 function join(start,n){
    for(let j=0;j<n;j++){
       const a=start+j,b=start+(j+1)%n
       idx.push(a,b,a+n,a+n,b,b+n)
    }
 }
 function path(points,col,n=6){
    const point=(i)=>points[clamp(i,0,points.length-1)]
    let start=p.length/3,ux=0,uy=0,uz=0
    for(let i=0;i<points.length;i++){
       const a=point(i-1),b=point(i+1),[x,y,z,r,d=r,c=col]=points[i]
       const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dy,dz)||1
       const u=dx/len,v=dy/len,w=dz/len
       if(i===0){
          if(abs(w)>.949){ux=0;uy=1;uz=0}
          else{ux=-v;uy=u;uz=0}
       }
       const dot=ux*u+uy*v+uz*w
       ux-=dot*u;uy-=dot*v;uz-=dot*w
       const mag=hypot(ux,uy,uz)||1
       ux/=mag;uy/=mag;uz/=mag
       const rx=v*uz-w*uy,ry=w*ux-u*uz,rz=u*uy-v*ux
       for(let j=0;j<n;j++){
          const A=cos(tau*j/n)*r,B=sin(tau*j/n)*d
          vertex(x+ux*A+rx*B,y+uy*A+ry*B,z+uz*A+rz*B,c)
       }
       if(i)join(start+(i-1)*n,n)
    }
    const end=start+(points.length-1)*n
    for(let j=1;j<n-1;j++)idx.push(start,start+j+1,start+j,end,end+j,end+j+1)
 }
 function blob(x,y,z,a,b,c,col,angle=0,n=7,q=4){
    const j=p.length/3,u=cos(angle),v=sin(angle)
    for(let i=0;i<=q;i++){
       const h=pi*i/q-half,l=max(.003,cos(h))
       for(let r=0;r<n;r++){
          const A=sin(h)*a,B=l*cos(r*tau/n)*b,C=l*sin(r*tau/n)*c
          vertex(x+u*A-v*B,y+v*A+u*B,z+C,col)
       }
       if(i)join(j+(i-1)*n,n)
    }
 }
 function beam(a,b,r,col,n=5){path([[...a,r],[...b,r]],col,n)}
 function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(idx);g.computeVertexNormals();k.add(g,mat);g.dispose()
 }
 return {path,blob,beam,finish}
}
function animal(t,i){
 const {k,G,R,B,m,fine}=t,s=plan[i],r=s.r,a=s.a,q=s.scale
 const type=s.kind,coat=({
   unicorn:0xfff8de,horse:i<15?0x954f2f:0xede4d7,otter:0x93512b,stag:0xba703b,
   beaver:0x8f502f,rabbit:i<12?0xb09e8d:0xf4d8b8,fox:0xd7632d,seal:0x857e76,
   puma:0xc99253,bear:0x49372b,swan:ivory,gull:0xd0d7dc,duck:0x805739,
   trout:0x477f71,seahorse:i<12?0x4d9d98:0xcb7548
 })[type]
 const cape=[0xe65748,blue,peacock,plum,teal,oxide,indigo,honey,sky,berry,0x628842][s.j]
 const band=[gold,teal,cream,red][s.phase]
 const mane=type==='unicorn'?0xeda845:type==='fox'?umber:type==='rabbit'?0xd7937e:0x493126
 const bird=type==='swan'||type==='duck'||type==='gull',horse=type==='unicorn'||type==='horse'||type==='stag'
 const sea=type==='seahorse'||type==='trout',bulky=type==='bear'||type==='beaver'
 const line=t.fine?8:6
 G(r*sin(a),s.h,r*cos(a),a,()=>{
    const o=carver(t,m.pieces[s.phase])
    const blob=(x,y,z,l,h,d,c,ang=0,n=line,p=4)=>o.blob(x*q,y*q,z*q,l*q,h*q,d*q,c,ang,n,p)
    const path=(points,col,n=line)=>o.path(points.map(([x,y,z,r,d=r,c=col])=>[x*q,y*q,z*q,r*q,d*q,c]),col,n)
    const bar=(x,y,z,X,Y,Z,w,col,n=5)=>path([[x,y,z,w],[X,Y,Z,w]],col,n)
    const bead=(x,y,z,r,c)=>blob(x,y,z,r,r,r,c,0,5,3)
    const eye=(x,y,z,dir)=>{
       blob(x,y,z,.044,.034,.014,0x391c12,.186,6,3)
       if(fine)bead(x+.008,y+.008,z+.015*dir,.011,white)
    }
    const shape=(points,base)=>path(points,base,fine?11:8)
    if(horse){
       const deer=type==='stag'
       shape([[-.57,-.146,0,.083,.068],[-.44,-.096,0,.208,.186],[-.261,-.128,0,.213,.186],[-.04,-.154,0,.201,.191],[.212,-.129,0,.23,.217],[.344,-.079,0,.239,.201],[.427,.102,0,.191,.163],[.464,.315,0,.132,.092],[.548,.476,0,.114,.087]],coat)
       blob(.583,.473,0,.157,.119,.117,coat,-.531,8)
       path([[.572,.498,0,.104,.089],[.694,.427,0,.094,.08],[.802,.367,0,.067,.077],[.838,.356,0,.054,.062]],coat)
       blob(.806,.337,0,.079,.052,.071,deer?black:0xe9c39c,-.183)
       for(let j of S){
          eye(.626,.486,.099*j,j)
          path([[.512,.545,.05*j,.06,.043],[.491,.623,.076*j,.044,.028],[.452,.692,.096*j,.006]],coat,5)
          bead(.833,.372,.054*j,.016,umber)
          path([[.574,.554,.092*j,.018],[.526,.388,.111*j,.021],[.728,.345,.073*j,.016],[.786,.416,.061*j,.02]],cape,5)
          path([[.735,.336,.071*j,.011],[.574,.242,.143*j,.014],[.203,.251,.166*j,.012]],brass,4)
          const e=j*.136
          if(j>0){
             path([[.301,-.108,e,.149,.096],[.451,-.257,e,.084,.066],[.626,-.311,e,.066,.055],[.648,-.359,e,.059],[.501,-.565,e,.036],[.532,-.619,e,.051]],coat)
             blob(.558,-.647,e,.079,.043,.055,mane,-.422,6)
             path([[-.367,-.128,e,.176,.11],[-.492,-.344,e,.098,.082],[-.632,-.461,e,.062],[-.746,-.581,e,.038],[-.761,-.656,e,.053]],coat)
             blob(-.749,-.687,e,.08,.043,.061,mane,.115,6)
          }else{
             path([[.261,-.112,e,.165,.083],[.297,-.322,e,.095],[.282,-.507,e,.051],[.373,-.679,e,.047]],coat)
             blob(.411,-.69,e,.071,.041,.056,mane,-.199)
             path([[-.353,-.117,e,.15,.096],[-.289,-.294,e,.103,.081],[-.397,-.419,e,.058],[-.268,-.565,e,.036],[-.198,-.58,e,.056]],coat)
             blob(-.168,-.598,e,.087,.041,.057,mane,-.441)
          }
          if(deer){
             path([[.561,.547,.057*j,.032],[.475,.751,.093*j,.028],[.39,.859,.177*j,.024],[.368,.917,.253*j,.006]],umber,5)
             for(let r=0;r<3;r++)bar(.486-r*.041,.694+r*.055,(.113+r*.028)*j,.544-r*.062,.803+r*.072,(.154+r*.043)*j,.013,0x7d4931)
          }
          if(fine)for(let l=0;l<4;l++)bead(.284+l*.031,.049+l*.078,(.197-l*.023)*j,.026,l%2?gold:teal)
       }
       if(!deer)for(let i=0;i<4;i++){
          const c=type==='unicorn'?[0xf68347,0xf4bb56,0x4fbbac,0x8c63b1][i]:mane
          path([[.492,.559-i*.106,0,.047],[.349,.532-i*.102,0,.062],[.227,.424-i*.089,-.016,.071],[.178,.357-i*.071,-.018,.008]],c)
          path([[-.461,-.017,.018*i,.045],[-.637,.027-i*.047,.022*i,.057],[-.77,-.081-i*.059,.027*i,.041],[-.852,-.067-i*.074,.038*i,.008]],c)
       }
       if(type==='unicorn')path([[.631,.561,0,.036],[.701,.688,0,.024],[.793,.829,0,.003]],gold)
       if(deer)blob(-.544,-.079,0,.139,.067,.061,ivory,-.612)
    }else if(bird){
       const swan=type==='swan',duck=type==='duck',headY=swan?.557:.311,head=duck?0x205943:coat
       blob(-.039,-.084,0,.556,.247,.238,coat,.092,9,5)
       shape([[.309,-.06,0,.221],[.422,.094,0,.162],[.382,headY-.178,0,.086],[.414,headY-.049,0,.093],[.489,headY,0,.092]],head)
       blob(.521,headY,0,.133,.094,.105,head,-.12)
       path([[.586,headY,.001,.056,.062],[.667,headY-.013,0,.04,.067],[.812,headY-.061,0,.017,.029]],orange)
       for(let j of S){
          eye(.559,headY+.025,j*.091,j)
          blob(-.242,-.034,j*.196,.354,.191,.079,duck?0x8f7b53:swan?ivory:alloy,-.195,8)
          for(let h=0;h<6;h++)blob(-.569+h*.068,.116-h*.044,j*(.201+h*.011),.243-h*.018,.043,.026,duck?[teal,blue,cream][h%3]:swan?0xfaf3de:h%2?0x53647a:0xc2cbca,-.285+h*.057,6,3)
          path([[.142,-.192,.131*j,.081],[.089,-.372,.163*j,.045],[.167,-.419,.177*j,.019,.089]],0xc07828,5)
       }
       path([[-.414,-.126,0,.136,.173],[-.6,.013,0,.105,.154],[-.77,.138,0,.021,.082]],coat,7)
    }else if(sea){
       const slim=type==='trout'
       if(slim){
          shape([[-.586,-.086,0,.047],[-.371,-.054,0,.157,.125],[-.044,-.072,0,.237,.184],[.244,-.056,0,.231,.154],[.528,.004,0,.17,.133],[.733,.021,0,.063,.08]],coat)
          for(let j of S){
             eye(.586,.064,j*.123,j)
             path([[-.558,-.077,0,.063],[-.695,-.066+.106*j,0,.094,.041],[-.799,-.071+.228*j,0,.036,.017]],0xbf693f,5)
             path([[-.465,-.077,j*.079,.038],[-.196,-.057,j*.176,.034],[.223,-.063,j*.15,.038],[.547,-.024,j*.139,.027]],0xb65648,6)
             blob(.208,-.202,j*.148,.152,.063,.052,orange,.564,6)
             if(fine)for(let l=0;l<6;l++)bead(-.387+l*.067,.044-.025*sin(l*1.171),(.115+.011*l)*j,.015,navy)
          }
       }else{
          shape([[-.722,-.388,0,.029],[-.654,-.493,0,.058],[-.531,-.457,0,.061],[-.508,-.323,0,.063],[-.566,-.239,0,.095],[-.29,-.092,0,.158],[-.067,-.136,0,.219],[.204,-.112,0,.249],[.397,.055,0,.197],[.375,.282,0,.117],[.478,.441,0,.108]],coat)
          blob(.501,.446,0,.164,.124,.119,coat,-.128)
          path([[.585,.443,0,.086],[.706,.374,0,.053],[.781,.316,0,.068]],coat,7)
          for(let j of S){
             eye(.592,.477,j*.093,j)
             for(let h=0;h<5;h++)blob(.17+h*.011,-.258+h*.054,j*.177,.126,.048,.049,gold,.133,6,3)
             for(let l=0;l<6;l++)blob(.242+l*.029,.161+l*.084,j*.031,.09,.048,.051,orange,.11*l,6,3)
          }
       }
    }else{
       const fox=type==='fox',rabbit=type==='rabbit',seal=type==='seal',otter=type==='otter',bear=type==='bear',beaver=type==='beaver'
       const h=seal?.164:bulky?.263:.278
       const face=fox||rabbit?cream:seal?0xc2beb4:0xc69966
       shape([[-.576,-.179,0,.073],[-.381,-.114,0,.233,.204],[-.144,-.125,0,.241,.216],[.136,-.116,0,.258,.231],[.356,-.03,0,.228,.201],[.429,h-.04,0,.155,.171]],coat)
       blob(.484,h,0,.206,.181,.171,coat,-.154,9,5)
       const tip=fox?.769:.698
       blob(tip-.112,h-.064,0,fox?.185:.123,.101,.118,face,-.155)
       blob(tip+.021,h-.038,0,.054,.043,.066,black,-.106)
       for(let j of S){
          eye(.574,h+.045,.145*j,j)
          if(rabbit){
             path([[.428,h+.116,.054*j,.06],[.328,h+.338,.102*j,.093,.065],[.319,h+.537,.136*j,.023]],coat,7)
             blob(.369,h+.356,.153*j,.038,.145,.027,0xd79a85,.188,6)
          }else if(fox){
             path([[.403,h+.103,.077*j,.101,.051],[.389,h+.297,.127*j,.011]],coat,6)
             blob(.408,h+.184,.154*j,.043,.084,.021,cream,.147,6)
          }else if(!seal)blob(.372,h+.103,j*.135,.071,.084,.066,coat,-.077,7)
          if(seal||otter){
             path([[.254,-.159,j*.186,.067],[.281,-.334,j*.255,.092,.035],[.205,-.443,j*.286,.015]],coat,7)
             path([[-.356,-.178,j*.133,.091],[-.529,-.239,j*.186,.079,.031],[-.633,-.214,j*.232,.016]],coat,7)
          }else{
             const X=j>0?.661:.429,Y=j>0?-.373:-.57,U=j>0?-.201:-.691
             path([[.32,-.057,j*.163,.117],[.371,-.266,j*.179,.093],[X-.061,Y,j*.182,.063]],coat,7)
             blob(X,Y-.013,j*.182,.118,.069,.073,fox?umber:coat,-.194,7)
             path([[-.353,-.104,j*.157,.169],[-.348,-.312,j*.194,.115],[U,-.52,j*.194,.064]],coat,7)
             blob(U+.021,-.559,j*.194,.128,.068,.083,fox?umber:coat,.097,7)
          }
          if(fine&&!bear)for(let l of [0,1])bar(.63,h-.107+l*.043,j*.095,.71,h-.164+l*.064,j*.197,.006,ivory,4)
       }
       if(rabbit)blob(-.566,-.048,0,.106,.103,.124,ivory)
       else if(beaver)blob(-.689,-.134,0,.239,.057,.131,umber,-.27,6)
       else if(!bear){
          path([[-.428,-.126,0,.086],[-.617,-.079,0,fox?.119:.082],[-.752,.048,0,fox?.089:.048],[-.779,.177,0,.022]],coat,7)
          if(fox)blob(-.786,.145,0,.056,.136,.058,cream,-.247)
       }
    }
    // Layered saddlecloth, cantle, brass nails, leather stirrup leathers.
    blob(-.032,.082,0,.329,.078,.243,cape,-.031,8)
    blob(-.045,.136,0,.229,.064,.194,umber,-.03,8)
    blob(-.251,.173,0,.072,.092,.202,chestnut,-.573)
    blob(.164,.175,0,.061,.067,.179,chestnut,.262)
    for(let j of S){
       blob(-.046,.014,.202*j,.291,.175,.057,cape,-.032,7)
       path([[-.311,.012,.23*j,.021],[-.226,-.097,.252*j,.019],[-.043,-.161,.24*j,.021],[.147,-.136,.233*j,.018],[.207,-.016,.223*j,.022]],band,5)
       blob(-.158,.019,.253*j,.071,.052,.015,gold,-.176,6,3)
       bead(-.158,.019,.271*j,.027,plum)
       bar(.029,.093,.239*j,.06,-.469,.246*j,.022,umber)
       path([[.061,-.411,.247*j,.017],[-.009,-.586,.259*j,.015],[.149,-.583,.261*j,.015],[.063,-.398,.246*j,.016]],brass,4)
       if(fine)for(let d=0;d<4;d++)bead(-.261+d*.11,-.05-sin(d*.898)*.07,.253*j,.015,cream)
    }
    o.finish()
 })
}
function wheel(t){
 const {k,m,R,G,B,near,fine,far,beam,bar}=t
 // The park ride has no fabric canopy. Leave the wooden spider and the
 // power train visible below the staggered trusses.
 const g=carver(t,m.trim),lights=carver(t,m.bulb)
 R(0,.035,0,0,.146,0,wheelR,oxide,near?60:24)
 R(0,.151,0,0,.202,0,wheelR-.018,oak,near?60:24)
 for(let j=0;j<(near?60:24);j++){
    const n=near?60:24,at=i=>[(wheelR-.021)*sin(tau*i/n),(wheelR-.021)*cos(tau*i/n)]
    t.top([[0,0],at(j),at(j+1)],.211,m.roundwood,2.168,.213)
 }
 R(0,.216,0,0,3.282,0,1.578,0x574430,22)
 R(0,.225,0,0,.39,0,1.644,0x7e4225,24)
 R(0,3.023,0,0,3.236,0,1.686,chestnut,24)
 const circle=(r,y,j,n)=>[r*sin(tau*j/n),y,r*cos(tau*j/n)]
 for(let j=0;j<12;j++){
    const s=sin(tau*j/12),c=cos(tau*j/12)
    const at=(r,y,d=0)=>[r*s+d*c,y,r*c-d*s]
    g.beam(at(1.5,3.068),at(5.46,3.073),.12,0x975328,7)
    g.beam(at(1.42,3.46),at(5.447,3.16),.047,brass,6)
    if(near)for(let u of [2.416,3.446,4.636]){
       g.beam(at(u,3.067,-.177),at(u,3.067,.181),.116,iron,6)
       g.blob(...at(u,2.999),.116,.121,.119,brass,0,6,3)
       if(fine)g.beam(at(u,3.22,-.087),at(u-.057,3.27,.057),.046,silver,5)
    }
    if(!near)continue
    for(let u=1.893;u<5.343;u+=.338)lights.blob(...at(u,2.945),.046,.048,.047,0xffffff,0,4,3)
    G(0,0,0,tau*j/12,()=>{
       B(0,1.703,1.535,.716,2.214,.191,wood)
       B(0,1.721,1.645,.589,2.063,.044,[peacock,teal,oxide,plum][j%4])
       B(0,1.724,1.677,.498,1.889,.044,0x556069)
       for(let e of S){
          B(e*.362,1.69,1.668,.066,2.562,.056,brass)
          B(0,1.734+e*.94,1.707,.59,.073,.063,gold)
          for(let v of [.827,1.281,1.734,2.187,2.642])B(e*.319,v,1.709,.041,.041,.039,m.lamp)
       }
    })
 }
 for(let j=0;j<48;j++){
    g.beam(circle(wheelR-.152,3.086,j,48),circle(wheelR-.152,3.086,j+1,48),.063,oak,5)
    g.beam(circle(wheelR-.051,.14,j,48),circle(wheelR-.051,.14,j+1,48),.054,0xe34c27,5)
    if(near)lights.blob(...circle(wheelR-.152,3.009,j,48),.052,.047,.052,0xffffff,0,5,3)
 }
 for(let s of plan){
    const c=cos(s.a),u=sin(s.a),at=y=>[s.r*u,y,s.r*c]
    g.beam(at(.191),at(3.066),.024,0x28231d,6)
    g.beam(at(.19),at(.276),.068,iron,6)
    g.beam(at(2.81),at(3.029),.05,gold,6)
    g.blob(...at(.217),.266,.008,.182,0x47362b,s.a,6,3)
    if(!near)g.blob(...at(s.h),.354,.207,.287,s.j%2?cream:wood,0,5,3)
 }
 // Oyster chariot tucked into the remaining radial slot.
 G(0,0,0,half-tau/12,()=>{
    const shell=carver(t,m.trim)
    shell.blob(0,.484,3.712,.836,.191,.812,0xa8a098,0,9,6)
    for(let j=-4;j<=4;j++){
       const r=j*.194,h=1.661-.046*abs(j)
       shell.path([[.49,.416,3.712+r*.416,.081],[-.182,.548,3.712+r*.798,.127],[-.738,1.162,3.712+r,.146],[-.681,h,3.712+r,.147]],j%2?ivory:0xbab0ab,7)
       shell.blob(-.68,h,3.712+r,.141,.147,.142,cream,.123,6,4)
    }
    shell.blob(.084,.672,3.717,.543,.127,.728,peacock,0,8,5)
    shell.blob(-.394,1.053,3.719,.141,.469,.719,teal,.262,8,5)
    for(let e of S){
       for(let x of [-.448,.479])shell.beam([x,.196,3.711+.503*e],[x,.562,3.711+.503*e],.056,brass)
       shell.path([[.398,.651,3.711+.764*e,.082],[.257,.987,3.711+.765*e,.061],[-.41,1.057,3.711+.749*e,.066]],oak)
       shell.blob(.268,1.045,3.711+.764*e,.079,.081,.078,gold,.124,6)
    }
    shell.finish()
 })
 g.finish()
 if(near)lights.finish()
}
// A single height solution powers cast-in-place geometry, coping runs
// and foot contact. The small clover has separate shallow and deep ends.
const sk={x:-118.616,z:-407.156,a:-.37265,rx:29.817,rz:14.154,v:-3.398}
sk.c=cos(sk.a);sk.s=sin(sk.a)
const skating=(u,v)=>[sk.x+sk.c*u+sk.s*v,sk.z-sk.s*u+sk.c*v]
const skater=(x,z)=>[(x-sk.x)*sk.c-(z-sk.z)*sk.s,(x-sk.x)*sk.s+(z-sk.z)*sk.c]
const ellipse=(u,v)=>sqrt((u/sk.rx)**2+((v-sk.v)/sk.rz)**2)
const point=a=>[sk.rx*cos(a),sk.v+sk.rz*sin(a)]
function joint(a,b,r){
 const d=max(0,r-abs(a-b))
 return min(a,b)-d*d/(4*r)
}
function inset(u,v,x,z,a,b){
 return (sqrt(((u-x)/a)**2+((v-z)/b)**2)-1)*min(a,b)
}
function clover(u,v){
 const x=inset(u,v,-20.141,1.306,3.977,3.862)
 const y=inset(u,v,-21.458,-5.304,4.747,4.518)
 const z=inset(u,v,-16.932,-8.851,4.174,3.387)
 return joint(joint(x,y,3.678),z,3.674)
}
function flow(u,v){
 if(u< -13.717||u>25.513)return 4
 const a=inset(u,v,-7.604,-1.966,3.704,5.236),b=inset(u,v,-.782,-.828,3.945,4.02)
 const c=inset(u,v,-3.921,-6.238,4.588,4.789)
 const d=inset(u,v,4.589,-10.142,6.228,4.332)
 const e=inset(u,v,13.883,-7.237,6.837,5.119)
 const f=inset(u,v,19.551,-3.993,4.392,5.363)
 return joint(joint(joint(a,b,3.653),c,3.86),joint(joint(d,e,4.357),f,4.431),4.923)
}
const apronGrade=(u,v)=>.123+3.067*smooth((13.411-u)/24.574)+1.354*smooth((5-v)/6.521)*smooth((u+8.432)/16.783)
const skateCurb=(u,v)=>.326*smooth((ellipse(u,v)-.903)/.092)*smooth((abs(u-5.15)+max(0,3-v)-1.417)/2.436)
function quarter(d,r){
 // Continuous grade at the bottom, with a eased edge at the steel lip.
 const a=clamp(-d/r)
 return sqrt(a*(2-a)+.011664)-.108+.101*a
}
function skateDeck(u,v,lipPoint=false){
 const g=apronGrade(u,v)
 let y=g
 const p=clover(u,v)
 if(!lipPoint&&p<0){
    const depth=1.843+.154*smooth((-v+2)/4.134)+1.039*smooth((-u-v-20.324)/5.66)
    y-=depth*quarter(p,2.978)
 }
 const a=flow(u,v)
 if(!lipPoint&&a<0){
    y-=max(0,g-.104)*quarter(a,min(3.014,1.612+g*.466))
    const hip=exp(-((u-10.73)**2*.106+(v+6.162)**2*.122))
    y+=.971*hip*clamp(-a*.898)
 }
 if(u>17.5){
    y+=max(0,smooth((u-19.222)/3.626)*1.192*smooth((v-.633)/2.397))
    y+=.951*smooth((u-24.939)/4.288)
 }
 if(u< -25.09)y+=.384*smooth((-u-25.137)/2.986)
 if(v>5&&abs(u-5.15)<3.4)y=mix(y,.077,smooth((v-6.162)/4.242)*smooth((3.43-abs(u-5.15))/1.411))
 return max(.083,y)+skateCurb(u,v)
}
let ridingSurface=null
function skateY(x,z){
 if(x<-150||x>-87||z< -430||z> -385)return 0
 const [u,v]=skater(x,z)
 return ellipse(u,v)<1.002?(ridingSurface||skateDeck)(u,v):0
}
const stepsAndRails=[[-9.718,5.877,5.543,.794,.411],[-3.643,8.539,5.802,.779,.346],
 [11.635,4.178,4.933,.932,.433],[19.977,3.213,2.727,1.665,.591]]
function skateBlock(x,z){
 if(x< -150||x> -87||z< -431||z> -384)return false
 const [u,v]=skater(x,z),a=ellipse(u,v)
 if(a>.982&&a<1.026&&(v<5||abs(u-5.15)>1.385))return true
 if(a>1.02)return false
 if(u> -5.719&&u<2.948&&abs(v-5.388)<.236)return true
 for(let [p,q,w,d] of stepsAndRails)if(abs(u-p)<w*.5+.223&&abs(v-q)<d*.5+.223)return true
 return false
}
function bowl(t){
 const {T,k,m,near,fine,far}=t
 const n=fine?190:near?146:far?34:82,rings=fine?79:near?64:far?12:30
 const indices=[],pos=[],uv=[],color=[],depth=[],cuts=new Map(),cells=new Map(),rim=t.rim=[]
 function node(u,v,lipPoint=false){
    const p=clover(u,v),a=flow(u,v),w=min(p,a),h=skateDeck(u,v,lipPoint)
    const lip=clamp(1-abs(w+.19)/.263)
    const ribbon=exp(-((sin(.846*u+1.237*v+.762*sin(u*.721))+.241)**2)*58)
    const scuff=.056*ribbon+.026*sin(u*.649-v*.337)*cos(v*2.112)
    const shade=.922-.31*lip-.081*clamp(-w)-.047*max(0,-p)-scuff
    const age=.017*sin(u*.473+v*.92)+.015*cos(2.13*u+v)
    color.push(shade+age,shade+age-lip*.036,shade+age-lip*.067)
    pos.push(u,h,v);depth.push(w)
    uv.push(.263*u+.207*h,.264*v+.218*h)
    return depth.length-1
 }
 for(let r=0;r<=rings;r++){
    const f=max(.00013,r/rings)
    for(let j=0;j<n;j++){
       const [u,v]=point(j*tau/n)
       node(u*f,sk.v+(v-sk.v)*f)
    }
 }
 // The steel lip follows the transition itself. Split every triangle
 // crossing a lip and share the new vertices between both adjoining cells.
 function split(a,b){
    const key=min(a,b)*32768+max(a,b)
    let q=cuts.get(key)
    if(q!==undefined)return q
    const f=clamp(depth[a]/(depth[a]-depth[b]),.002,.998)
    q=node(mix(pos[3*a],pos[3*b],f),mix(pos[3*a+2],pos[3*b+2],f),true)
    cuts.set(key,q)
    return q
 }
 function facet(a,b,c,key){
    if(!near||((depth[a]<0)===(depth[b]<0)&&(depth[a]<0)===(depth[c]<0))){
       indices.push(a,b,c)
       return
    }
    if((depth[a]<0)===(depth[b]<0))[a,b,c]=[c,a,b]
    else if((depth[a]<0)===(depth[c]<0))[a,b,c]=[b,c,a]
    const i=split(a,b),j=split(a,c),data=[a,i,j,i,b,c,i,c,j]
    indices.push(...data)
    const point=k=>[pos[3*k],pos[3*k+1],pos[3*k+2]]
    const A=point(i),B=point(j)
    if(hypot(A[0]-B[0],A[2]-B[2])>.013)rim.push([A,B])
    cells.set(key,data.flatMap(point))
 }
 for(let r=0;r<rings;r++)for(let j=0;j<n;j++){
    const i=r*n+j,l=r*n+(j+1)%n
    facet(i,l,l+n,i*2)
    facet(i,l+n,i+n,i*2+1)
 }
 t.meshHeight=contactGrid(pos,n,rings,cells)
 if(near)ridingSurface=t.meshHeight
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 k.add(g,m.ramps);g.dispose()
}
function coping(t){
 const {R,G,B,k,m,beam,bar,near,fine,far,patch}=t
 const n=near?82:far?26:48
 const at=(u,v,h=0)=>[u,skateDeck(u,v)+h,v]
 for(let j=0;j<n;j++){
    const [u,v]=point(j*tau/n),[U,V]=point((j+1)*tau/n)
    const a=at(u,v),b=at(U,V)
    patch([[u,-.047,v],a,b,[U,-.048,V]],ash)
    if((u+U)*.5>2.569&&(u+U)*.5<7.692&&v>4.853)continue
    const A=at(u,v,2.226),C=at(U,V,2.226)
    beam(a,b,.324,.454,0x958f82,.124)
    if(far)continue
    B(u,a[1]+1.052,v,.081,2.424,.078,steel)
    beam(A,C,.059,.065,alloy)
    bar(at(u,v,.287),at(U,V,.287),.036,gun,5)
    const count=hypot(u-U,v-V)/1.1
    patch([[u,a[1]+.198,v],[U,b[1]+.198,V],C,A],m.mesh,[0,0,count,0,count,2,0,2])
    if(fine&&j%13===1){
       beam(at(u,v,1.698),at(U,V,1.698),.126,.292,wood,-.227)
       beam(at(u,v,1.706),at(U,V,1.706),.148,.036,cream,-.774)
    }
 }
 if(far)return
 for(let [u,v,w,d,h] of stepsAndRails){
    for(let j=0;j<5;j++){
       const x=u+w*((j+.5)/5-.5),y=skateDeck(x,v)
       B(x,y+h*.349,v,w*.2+.026,h*1.518,d,stone)
    }
    for(let e of S){
       const a=[u-w*.5,skateDeck(u-w*.5,v)+h,v+e*d*.5]
       const b=[u+w*.5,skateDeck(u+w*.5,v)+h,v+e*d*.5]
       beam(a,b,.065,.074,steel)
    }
 }
 for(let j=0;j<5;j++){
    const u=-5.427+j*2.061
    bar(at(u,5.388,-.075),at(u,5.388,.798),.048,iron,6)
    if(j)bar(at(u-2.061,5.388,.794),at(u,5.388,.794),.052,steel,7)
 }
 for(let [u,v] of [[-20.638,-5.332],[-3.062,-1.221],[14.238,-7.731]]){
    const y=t.meshHeight(u,v)
    R(u,y-.102,v,u,y+.017,v,.152,slate,12)
    if(fine)for(let i=0;i<6;i++)B(u,y+.019,v+(i-2.5)*.041,.189,.009,.018,carbon)
 }
 if(near)for(let [a,b] of t.rim)beam(a,b,.076,.064,zinc,.017)
}
// Scalloped beds retain the east–west circulation on both sides of
// the pavilion. The raised rims double as long, jointed timber seats.
const beds=[
 [-230.55,-407.692,11.421,2.883,.118,.461],
 [-238.43,-391.23,18.62,4.047,.079,.473],
 [-195.21,-389.017,16.992,2.456,-.101,.449],
 [-160.203,-407.716,4.221,9.773,-.116,.427],
 [-151.588,-391.916,4.152,5.546,.041,.454],
 [-134.788,-392.643,11.194,3.868,.108,.432],
 [-99.516,-388.804,8.463,2.169,-.058,.424],
 [-112.28,-428.937,8.732,2.444,-.217,.441],
 [-89.718,-420.575,10.345,4.353,-.516,.464],
 [-72.899,-421.861,4.845,9.549,-.116,.443],
 [-78.324,-395.115,4.721,6.731,.165,.434],
 [-207.276,-410.466,11.234,2.884,.118,.417]
].map(([x,z,a,b,ang,h])=>({x,z,a,b,ang,h,c:cos(ang),s:sin(ang),r:max(a,b)+.31,
    point:(u,v)=>[x+u*cos(ang)+v*sin(ang),z-u*sin(ang)+v*cos(ang)]}))
function gardenEdge(x,z){
 for(let q of beds){
    const u=x-q.x,v=z-q.z
    if(abs(u)>q.r||abs(v)>q.r)continue
    if(((u*q.c-v*q.s)/(q.a+.123))**2+((u*q.s+v*q.c)/(q.b+.123))**2<1)return true
 }
 return false
}
function gardenPlot(t,index,rows,garden){
 const {k,G,B,R,m,top,patch,beam,bar,near,far,fine}=t
 const q=beds[index],{x,z,a,b,h,ang}=q
 const r=k.rng(972422+index)
 const n=far?10:near?max(22,round((a+b)*2.433)):18
 G(x,0,z,ang,()=>{
    const knot=(j,h,t=0)=>[(a-t)*cos(tau*j/n),h,(b-t)*sin(tau*j/n)]
    for(let j=0;j<n;j++){
       const u=knot(j,h-.081),v=knot(j+1,h-.081)
       patch([u,[0,h-.081,0],v],index%4?0x574427:0x596039)
       patch([knot(j,.011),u,v,knot(j+1,.011)],stone)
       if(!far){
          const len=hypot(u[0]-v[0],u[2]-v[2])
          const inside=t=>knot(t,h-.037,.092)
          beam(inside(j),inside(j+1),.338,.089,0xa18361,-.018)
          if(near){
             beam(knot(j,h-.178,-.018),knot(j+1,h-.178,-.018),.063,.113,0x6e634a,-.019)
             const A=knot(j,h-.035,.317),B=knot(j+1,h-.035,.317)
             beam(A,B,.094,.086,0x8d6c4c,-.017)
             if(fine&&j%2===0){
                bar(knot(j+.163,h+.008,.054),knot(j+.163,h+.017,.054),.017,steel,5)
                if(len>.7)bar(knot(j+.742,h+.009,.317),knot(j+.742,h+.018,.317),.017,steel,5)
             }
          }
       }
    }
    if(far)return
    const count=max(2,round(max(a,b)*.339))
    for(let j=0;j<count;j++){
       const l=(j+.5)/count*1.483-.74,w=1-r()*.6
       const u=a*(a>b?l:(r()-.5)*.477),v=b*(a>b?(r()-.5)*.424:l)
       const [U,V]=q.point(u,v)
       const height=(index<3||index===11?6.782:5.382)+r()*4.694
       const span=min(3.48,height*(.257+.1*w))
       const type=[2,4,3,6,4,19,1][floor(r()*7)]
       rows.push([U,h-.183,V,height,span,.123+r()*.111,type,tau*r()])
    }
    if(garden){
       const maxplants=ceil((a+b)*(k.eco?1.16:1.892)*(index<3||index===11?1.632:1))
       for(let j=0;j<maxplants;j++){
          const f=sqrt(r()),v=j*2.39996,u=cos(v)*(a-.928)*f,w=sin(v)*(b-.914)*f
          const width=(index<3||index===11?1.453:1.031)+r()*1.337,height=.426+r()*(index<3||index===11?1.397:.844)
          const flower=[0xffe9ba,0xfbebe1,0x8c83cb,0xdd9259][index%4]
          garden.add(j%5===2?'hydrangea':j%4===1?'grass':'laurel',u,h-.164,w,width,height,flower,
             {yaw:v+.699,aspect:.731+.236*r(),foliage:j%13===0?'gold':undefined})
       }
    }
 })
}
function guest(k,x,y,z,angle,seat,role='view'){
 const p=k.frame().elements
 ;(k.parent.userData.diners??=[]).push([p[12]+p[0]*x+p[8]*z,p[14]+p[2]*x+p[10]*z,atan2(p[8],p[10])+angle,p[13]+y,seat,role==='diner',.049*sin(x+z),false,role])
}
const seats=[
    [-258.783,-389.171,-1.735],[-258.151,-399.182,-.163],[-253.052,-407.812,-.81],
    [-243.964,-407.727,-1.563],[-205.628,-405.846,.107],[-192.097,-411.971,3.102],
    [-165.721,-398.253,-1.619],[-166.389,-406.712,-1.558]
 ]
function gatherings(t){
 const {k,G,B,R,beam,near,fine}=t
 for(let [j,[x,z,a]] of seats.entries())G(x,0,z,a,()=>{
    for(let u of S){
       B(u*.859,.242,0,.103,.486,.743,gun)
       B(u*.859,.708,-.288,.111,.802,.108,steel,0,-.139)
       B(u*.859,.062,0,.216,.069,.853,iron)
       B(u*.859,.614,.185,.072,.451,.064,steel)
       B(u*.859,.793,-.061,.086,.061,.469,steel)
    }
    for(let h=0;h<6;h++){
       B(0,.442,-.22+.087*h,2.258,.057,.081,0x936544)
       B(0,.577+.084*h,-.327-h*.014,2.248,.073,.054,h%3?0x805534:0x946341,0,-.156)
    }
 })
 if(near)for(let [j,[x,z]] of tables.entries()){
    for(let n of [1,3]){
       if(j===2&&n===1||j===5&&n===3)continue
       const a=.551+half*n
       guest(k,x+.882*sin(a),0,z+.882*cos(a),a+pi,.479,'diner')
    }
 }
}
const wayposts=[
 [-70.933,-410.847,.106,[[0,0],[2,0],[1,pi],[3,-half]]],
 [-157.192,-398.287,-.126,[[0,0],[4,half],[1,pi],[3,-half]]],
 [-204.381,-391.708,.044,[[5,0],[7,0],[0,pi],[6,pi]]]
]
const bins=[[-251.972,-414.037],[-250.829,-414.15],[-214.132,-381.22],[-167.304,-381.242],[-164.391,-398.387],[-70.853,-396.843]]
const bench=[-241.232,-196.184],benchZ=x=>sideZ(x)+5.279
function riverside(t){
 const {B,G,R,k,m,patch,near,fine}=t
 // Salt-bleached slats cup the back of the long seat on the north walk.
 const [a,b]=bench,step=(b-a)/19,l=step*1.006935
 for(let j=0;j<19;j++)G(a+step*(j+.5),0,benchZ(a+step*(j+.5)),pi+.117448,()=>{
    B(0,.475,-.428,l-.007,.943,.219,ash)
    B(0,.315,-.026,l-.013,.139,.678,0x827e75)
    if(!near){
       B(0,.402,.024,l-.027,.061,.462,alloy)
       B(0,.679,-.271,l-.037,.598,.073,alloy,0,-.291)
       return
    }
    for(let i=-3;i<=8;i++){
       const f=max(0,(i-.248)/7.838),p=f*pi*.488
       const y=.428+f*.127+.344*(1-cos(p)),v=i<=0?-.036-.103*i:-.043-.264*sin(p)
       const color=[0x99998e,0x96958a,0xaba89a,0xa6a399,0x96968c,0xa09f95][(i+3+3*j)%6]
       B(0,y,v,l-.021,.049,.077,color,0,p)
    }
    for(let side of S){
       B(side*(l*.5-.156),.418,-.158,.069,.193,.411,gun,0,-.651)
       B(side*(l*.5-.156),.623,-.334,.069,.467,.057,gun,0,-.242)
       if(fine)for(let i of [.232,.005,-.126])R(side*(l*.5-.155),.452,i,side*(l*.5-.155),.458,i,.011,zinc,5)
    }
    if([2,7,8,16].includes(j))guest(k,j===4?.661:-.359,0,.122,0,.451)
 })
 for(let [j,[x,z]] of bins.entries()){
    const color=j===1?forest:0x303b3e
    R(x,.069,z,x,.991,z,.316,color,near?12:7)
    if(near){
       R(x,.055,z,x,.126,z,.342,iron,12)
       R(x,.827,z,x,.936,z,.342,color,12)
       R(x,.979,z,x,1.014,z,.248,black,13)
       for(let n=0;n<15;n++){
          const u=x+.319*sin(n*tau/15),v=z+.319*cos(n*tau/15)
          R(u,.105,v,u,.936,v,.019,gun,4)
       }
    }
 }
 for(let [x,z,a,ids] of wayposts)G(x,0,z,a,()=>{
    B(0,1.584,0,.087,3.167,.082,silver)
    B(0,.083,0,.223,.106,.227,steel)
    for(let [j,[id,angle]] of ids.entries())G(0,2.994-j*.204,0,angle,()=>{
       B(-.514,0,0,.923,.177,.043,blue)
       B(-.052,0,0,.072,.131,.091,gun)
       if(!near)return
       for(let e of S)G(0,0,0,e>0?0:pi,()=>{
          const v=(7-id)/8+.002,w=(8-id)/8-.002
          const u=-.514*e
          patch([[u-.447,-.077,.027],[u+.447,-.077,.027],[u+.447,.076,.027],[u-.447,.076,.027]],m.post,[0,v,1,v,1,w,0,w])
       })
       patch([[-.974,.089,.016],[-1.062,0,.016],[-.974,-.089,.016]],blue)
    })
 })
}
function seatHit(x,z){
 if(x>bench[0]-.158&&x<bench[1]+.14&&abs(z-benchZ(x))<.554)return true
 for(let [u,v] of bins)if((x-u)**2+(z-v)**2<.528**2)return true
 for(let [u,v] of wayposts)if((x-u)**2+(z-v)**2<.297**2)return true
 for(let [u,v,a] of seats){
    const dx=x-u,dz=z-v
    if(abs(dx)>1.421||abs(dz)>1.427)continue
    if(abs(dx*cos(a)-dz*sin(a))<1.255&&abs(dx*sin(a)+dz*cos(a))<.569)return true
 }
 return false
}
function contactGrid(pos,n,rings,cells){
 const width=tau/n,d=1/sin(width)
 const heights=new Float32Array(n*(rings+1))
 for(let i=0;i<heights.length;i++)heights[i]=pos[3*i+1]
 function h(j,r){return heights[r*n+j%n]}
 return (u,v)=>{
    const x=u/sk.rx,z=(v-sk.v)/sk.rz,q=atan2(z,x),angle=q<0?q+tau:q
    const j=floor(angle/width),a=width*j,b=a+width
    const X=(x*sin(b)-z*cos(b))*d*rings,V=(z*cos(a)-x*sin(a))*d*rings
    const t=X+V,r=floor(t),f=t-r
    if(r<=0||r>=rings)return skateDeck(u,v)
    const A=X<r*(1-f),q1=cells.get((r*n+j)*2+(A?0:1))
    if(q1)for(let i=0;i<27;i+=9){
       const a=u-q1[i],b=v-q1[i+2],x=q1[i+3]-q1[i],z=q1[i+5]-q1[i+2]
       const s=q1[i+6]-q1[i],p=q1[i+8]-q1[i+2],det=x*p-z*s
       const U=(a*p-s*b)/det,V=(b*x-z*a)/det
       if(U>=-.00001&&V>=-.00001&&U+V<1.00001)
          return q1[i+1]*(1-U-V)+q1[i+4]*U+q1[i+7]*V
    }
    if(A){
       const A=X/r
       return h(j,r)*A+h(j+1,r)*(1-f-A)+h(j+1,r+1)*f
    }
    const C=V/(r+1)
    return h(j,r)*(1-f)+h(j+1,r+1)*C+h(j,r+1)*(f-C)
 }
}
// Closed tracks in plan. Use the same bowl profile for deck and wheels.
// Parameterization by travel time lets speed increase on each descent.
const lines=[[[-20.433,-8.198],[-17.799,-10.821],[-14.561,-9.439],[-16.033,-7.506],[-18.759,-5.895],[-19.624,-2.667],[-17.981,0.662],[-18.959,3.926],[-22.462,2.959],[-22.667,-0.641],[-24.511,-4.077],[-24.966,-6.781],[-23.058,-8.713]],[[-9.337,-3.875],[-7.785,-7.759],[-2.006,-8.438],[2.251,-12.293],[6.458,-13.25],[11.921,-9.821],[17.486,-10.357],[21.934,-6.454],[22.051,-1.85],[18.771,-1.235],[15.495,-5.151],[10.892,-6.313],[6.007,-7.955],[1.072,-6.517],[1.876,-0.518],[-0.673,1.519],[-4.294,-0.624],[-8.487,1.615]]]
function track(ctrl,base,count=336){
 const points=[]
 let length=0,duration=0,previous
 for(let i=0;i<=count;i++){
    const t=i*ctrl.length/count,a=floor(t),s=t-a
    const value=j=>{
       const at=i=>ctrl[(i+ctrl.length)%ctrl.length][j]
       const x=at(a),y=at(a+1),X=.5*(y-at(a-1)),Y=.5*(at(a+2)-x)
       return x+(y-x)*s*s*(3-2*s)+X*s*(1-s)**2+Y*(s-1)*s*s
    }
    const u=value(0),v=value(1),h=skateDeck(u,v)
    const speed=sqrt(max(4,base**2-19.62*(h-.3)))
    if(previous){
       const d=hypot(u-previous.u,v-previous.v,h-previous.h)
       length+=d;duration+=2*d/(speed+previous.speed)
    }
    points.push(previous={u,v,h,speed,length,time:duration})
 }
 function pose(time){
    let t=((time%duration)+duration)%duration,i=0,j=count
    while(j-i>1){const h=(i+j)>>1;if(points[h].time<t)i=h;else j=h}
    const l=points[i],r=points[j],f=(t-l.time)/(r.time-l.time)
    return [mix(l.u,r.u,f),mix(l.v,r.v,f),mix(l.speed,r.speed,f)]
 }
 return {length,duration,points,pose}
}

function skateSession(t,controllers){
 const {k,T}=t
 const batch=(shape,count,material)=>{
    const mesh=new T.InstancedMesh(shape,material,count)
    mesh.matrix.copy(k.frame());mesh.matrixAutoUpdate=false
    mesh.boundingSphere=new T.Sphere(new T.Vector3(0,2.5,sk.v),33.5)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.receiveShadow=true
    mesh.name='Pier 62 · skateboarders'
    k.parent.add(mesh)
    shape.addEventListener('dispose',()=>mesh.dispose())
    return mesh
 }
 const paint=t.m.skater,shadow=t.m.shadow
 const spheres=batch(new T.SphereGeometry(1,k.eco?7:10,k.eco?5:6),66,paint)
 const boxes=batch(new T.BoxGeometry(),38,paint)
 const rolls=batch(new T.CylinderGeometry(.934,1,1,7),58,paint)
 const pools=batch(new T.SphereGeometry(1,12,4),6,shadow)
 const meshes=[spheres,boxes,rolls,pools],M=new T.Matrix4(),V=new T.Vector3(),color=new T.Color()
 const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),o=new T.Vector3()
 const face=new T.Vector3(),shoulder=new T.Vector3(),hip=new T.Vector3()
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),e=new T.Vector3()
 const f=new T.Vector3(),normal=new T.Vector3(0,1,0),rotation=new T.Quaternion()
 const sample=t.meshHeight
 let seeded=false,last=-1
 function draw(mesh,col){
    mesh.setMatrixAt(mesh.count,M)
    if(!seeded&&mesh!==pools)mesh.setColorAt(mesh.count,color.setHex(col))
    mesh.count++
 }
 function primitive(mesh,center,w,h,l,col,angle=0){
    M.makeBasis(x,y,z)
    if(angle)M.multiply(spin.makeRotationY(angle))
    M.scale(V.set(w,h,l)).setPosition(center)
    draw(mesh,col)
 }
 const spin=new T.Matrix4()
 function bar(u,v,r,col,s=1,mesh=rolls){
    const length=f.subVectors(v,u).length()
    rotation.setFromUnitVectors(normal,f.normalize())
    M.compose(dMid.lerpVectors(u,v,.5),rotation,V.set(r,length,r*s))
    draw(mesh,col)
 }
 const dMid=new T.Vector3()
 const at=(pt,u,v,w,base=o)=>pt.copy(base).addScaledVector(x,u).addScaledVector(y,v).addScaledVector(z,w)
 const centered=(p,w,h,d,col,theta=0)=>primitive(spheres,p,w,h,d,col,theta)
 const joint=(p,r,col)=>centered(p,r,r,r,col)
 const deckPiece=(u,v,w,W,H,L,col,angle=0)=>primitive(boxes,at(e,u,v,w),W,H,L,col,angle)
 const stats={slip:[0,0],height:[0,0],speed:[0,0]}
 function rider(i,time){
    const path=controllers[i]
    const [u,v,speed]=path.pose(time),advance=.214/speed
    const [A,B]=path.pose(time+advance),[C,D]=path.pose(time-advance)
    const [U,V]=path.pose(time+.13),[P,Q]=path.pose(time-.13)
    const yaw=atan2(A-C,B-D),ux=sin(yaw),uz=cos(yaw)
    const lean=clamp(atan2((U+P-2*u)*uz-(V+Q-2*v)*ux,.421),-.416,.416)
    const ramp=(i,j)=>sample(u+i*uz+j*ux,v-i*ux+j*uz)
    const la=ramp(-.082,.214),lb=ramp(-.082,-.214),ra=ramp(.082,.214),rb=ramp(.082,-.214)
    const h=(la+lb+ra+rb)*.25
    z.set(ux,(la+ra-lb-rb)/.856,uz).normalize()
    x.set(uz,(ra+rb-la-lb)/.328,-ux)
    y.crossVectors(z,x).normalize()
    x.crossVectors(y,z).normalize()
    o.set(u,h+.012,v)
    stats.slip[i]=abs(la+rb-lb-ra)*.25
    stats.height[i]=h;stats.speed[i]=speed
    // Trucks, paired urethane wheels, grip tape and a curved wooden kick.
    const skin=i?0x9f6344:0xd8a079,fabric=i?0xb04730:0x3b6674
    const jeans=i?0x2f343b:0x504b41,shoe=i?0x262a29:0xeee7d9,helmet=i?0x273745:0xd7b258
    const pitch=sin(time*2.817+i)
    primitive(pools,at(a,0,.014,0),.179,.012,.452,0)
    deckPiece(0,.088,0,.206,.028,.626,oak)
    deckPiece(0,.107,0,.201,.013,.624,0x282526)
    for(let s of S){
       bar(at(a,0,.033,.214*s),at(b,0,.082,.214*s),.032,iron)
       bar(at(a,-.09,.035,.214*s),at(b,.09,.035,.214*s),.013,steel)
       for(let j of S)bar(at(a,.066*j,.034,.214*s),at(b,.1*j,.034,.214*s),.032,cream)
       bar(at(a,0,.096,.303*s),at(b,0,.142,.406*s),.198,carbon,.183,boxes)
       primitive(pools,at(a,0,.014,.225*s),.124,.011,.141,0)
    }
    // The knees flex with speed and slope. Solve the two lower limbs
    // against fixed foot sockets on the moving board.
    const bend=.617-.118*abs(lean)-.069*pitch-.087*min(1,max(0,(speed-6.1)/2.88))
    at(hip,-.113+.231*lean,.198+bend,-.069)
    at(shoulder,.184+.319*lean,.435,.088,hip)
    centered(hip,.132,.111,.171,jeans)
    bar(hip,shoulder,.138,fabric,1.17)
    centered(shoulder,.164,.116,.208,fabric,-.226)
    const look=.371+.165*sin(time*1.14)
    const head=at(face,.023,.213,.035,shoulder)
    bar(shoulder,head,.073,skin)
    centered(head,.098,.122,.103,skin)
    centered(at(a,.012,.068,-.003,head),.113,.084,.113,helmet)
    centered(at(a,.026,.078,.048,head),.111,.041,.097,helmet)
    centered(at(a,.09*look,-.009,.094,head),.019,.021,.018,skin)
    for(let s of S){
       joint(at(a,.088*s,.003,-.015,head),.028,skin)
       joint(at(a,.034*s+.076*look,.015,.087-.013*s,head),.009,black)
       bar(at(a,.093*s,.037,-.047,head),at(b,.054*s,-.086,.041,head),.009,iron)
       const zFoot=.218*s
       deckPiece(.013,.143,zFoot,.243,.046,.104,0xe7dfce,s>0?-.294:.26)
       deckPiece(.006,.182,zFoot,.235,.069,.101,shoe,s>0?-.291:.263)
       const ankle=at(a,-.061,.214,zFoot),side=at(b,0,-.026,.087*s,hip)
       const len=c.subVectors(ankle,side).length()
       c.normalize()
       d.copy(x).addScaledVector(z,.373*s).addScaledVector(c,-(x.dot(c)+.373*s*z.dot(c))).normalize()
       const knee=e.lerpVectors(ankle,side,.517).addScaledVector(d,sqrt(max(.008,.402**2-len*len*.25)))
       bar(side,knee,.087,jeans)
       bar(knee,ankle,.069,jeans)
       joint(knee,.085,jeans)
       joint(at(c,.048,0,.014*s,knee),.064,black)
       const sh=at(a,-.03*s,0,.169*s,shoulder)
       const elbow=at(b,.041+.078*pitch,-.101+.134*s*lean,.263*s,sh)
       const hand=at(c,.122+.064*cos(time*3.07),-.139-.074*pitch,.195*s,elbow)
       bar(sh,elbow,.066,fabric)
       bar(elbow,hand,.045,skin)
       joint(sh,.058,fabric)
       joint(elbow,.059,black)
       centered(hand,.053,.068,.047,skin)
    }
 }
 function update(time){
    if(last===time)return
    last=time
    for(let a of meshes)a.count=0
    rider(0,time+1.781)
    rider(1,time+3.177)
    for(let m of meshes)m.instanceMatrix.needsUpdate=true
    seeded=true
 }
 update(0)
 k.parent.userData.pierSkaters={update,stats}
}
function parkBlock(x,z){
 return skateBlock(x,z)||gardenEdge(x,z)||seatHit(x,z)
}
function landscape(t){
 const {k,G,near,far}=t,rows=[],planted=k.world?.motion?.t?.planted
 const garden=near&&planted&&window.CityBotanical?.(k,{name:'Pier 62 · terrace beds',seed:62014})
 G(sk.x,0,sk.z,sk.a,()=>{
    const controllers=[]
    k.phases(function cloverAndRun(){bowl(t)},function edging(){coping(t)})
    if(near)k.phases(function cloverRide(){controllers.push(track(lines[0],6.8))},function flowRide(){controllers.push(track(lines[1],7.9))},function skateboards(){skateSession(t,controllers)})
 })
 for(let j=0;j<beds.length;j+=3)k.phases(function gardenSeats(){
    for(let i=j;i<j+3;i++)gardenPlot(t,i,rows,garden)
 })
 if(!far)k.phases(function timberSeats(){gatherings(t)},function longSeat(){riverside(t)},
    function coveTrees(){if(rows.length)planted?.(rows,{name:'Pier 62 · shade trees',far:!near})},
    function shrubs(){if(garden)garden.flush()})
}
const L=window.Landmarks||={}
const p=L.chelseaCarousel={
 label:'Pier 62 · Carousel',lon,lat,north,w:250,depth:76,h:12,bins:[],absoluteY:true,
 nearRange:50,midRange:238,phased:true,phaseMid:true,phaseFar:true,
 walk(u,v){return surface(u+cx,v+cz)},
 block(u,v,y){return block(u+cx,v+cz,y-1.655)},
 build:assemble,prepareView,
 access:{x:cx,z:cz,deck:H,route:track=>track.map(([u,v])=>[u-cx,v-cz])}
}
window.Pier62Carousel={gate,centre:[0,0],atTime,rideAt,prepareView,plan,legs,tables,deck:H,skating,skater,skateDeck,clover,flow,seats,beds,lamps,track,lines}
})()
