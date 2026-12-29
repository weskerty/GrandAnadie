// The Lake, Central Park. DuraNautic-style evergreen rental skiffs.
// Visual references: https://www.kellardmedia.com/centralpark and
// https://www.tripadvisor.com/Articles-lwQKawcdAcLg-Central_park_guide.html
// Metres, +Z towards the bow. Routes checked against CityPonds' rings,
// including the island and the arch underside in Bow Bridge coordinates.
;(()=>{
const courses=[
 // West of the island, under Bow Bridge by two distinct navigable lines,
 // around to the Boathouse basin, past Bethesda and back.
 [[-1160,-6297],[-1121,-6290],[-1088.127,-6296.068],[-1081.314,-6308.161],[-1075.447,-6319.476],[-1068.483,-6333.241],[-1052,-6336.72],[-1021,-6340],[-993,-6344],[-968,-6351],[-953,-6333],[-947.46,-6295.88],[-929,-6286.18],[-903.51,-6311.97],[-895.17,-6357.15],[-878,-6381],[-867,-6374],[-882,-6346],[-893.74,-6316.28],[-902,-6291],[-920,-6271.5],[-940.5,-6265.5],[-955.83,-6281],[-972,-6320],[-998,-6326],[-1021,-6331],[-1047,-6327],[-1065.791,-6323.391],[-1072.632,-6311.915],[-1079.791,-6295.896],[-1094,-6279],[-1124,-6269],[-1150,-6277],[-1168,-6287]],
 [[-1200,-6311],[-1231,-6308],[-1260,-6341],[-1280,-6370],[-1261,-6386],[-1225,-6396],[-1193,-6393],[-1162,-6397],[-1154,-6360],[-1169,-6326]],
 [[-1255,-6511],[-1233,-6517],[-1210,-6490],[-1172,-6473],[-1156,-6430],[-1195,-6418],[-1223,-6447],[-1235,-6480]],
 [[-1197,-6275],[-1172,-6257],[-1160,-6235],[-1176,-6207],[-1186,-6230],[-1204,-6265]]
]
const {sin,cos,PI,max,min,hypot,abs}=Math,tau=2*PI,sides=[-1,1]
const wool=-1,skin=-2,hair=-3,cap=-4,locks=-5
// Small indexed lofts. Share edges within a surface and split normals
// along the hull strakes, rub rail and transom. RGB in linear light.
function craft(T){
 const v=[],indices=[],colors=[],tags=[],C=new T.Color()
 function add(x,y,z,c,a=1){
   C.setHex(c>0?c:0xffffff)
   v.push(x,y,z);colors.push(C.r*a,C.g*a,C.b*a);tags.push(c<0?-c:0)
 }
 function strip(A,B,c,d=c,a=1){
   for(let i=0;i<A.length;i++){
     const j=v.length/3
     add(...A[i],c,a);add(...B[i],d,a)
     if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
   }
 }
 // Y loft rows: y, horizontal radii, local z and x of the centre.
 function form(c,n,rows){
   const j=v.length/3
   for(let i=0;i<rows.length;i++){
     const [y,rx,rz,z=0,x=0,a=1]=rows[i]
     for(let t=0;t<n;t++){
       const u=t*tau/n
       add(x+rx*cos(u),y,z+rz*sin(u),c,a)
       if(i){
         const p=j+(i-1)*n+t,q=j+(i-1)*n+(t+1)%n
         indices.push(p,p+n,q,q,p+n,q+n)
       }
     }
   }
 }
 function tube(c,A,B,r,n=6,R=r){
   const P=new T.Vector3(...A),Q=new T.Vector3(...B),ax=Q.clone().sub(P).normalize()
   const u=new T.Vector3(0,1,0);if(Math.abs(ax.y)>.93)u.set(1,0,0)
   u.cross(ax).normalize()
   const w=ax.clone().cross(u)
   for(let i=0;i<n;i++){
     const t=i*tau/n,k=cos(t),l=sin(t),j=v.length/3
     for(const [p,h] of [[P,r],[Q,R]]){
       add(p.x+h*(k*u.x+l*w.x),p.y+h*(k*u.y+l*w.y),p.z+h*(k*u.z+l*w.z),c)
     }
     const f=i===n-1?j-2*i:j+2
     indices.push(j,f,j+1,f,f+1,j+1)
   }
 }
 function box(c,x,y,z,w,h,l){
   w/=2;h/=2;l/=2
   const top=[[x-w,y+h,z-l],[x-w,y+h,z+l],[x+w,y+h,z+l],[x+w,y+h,z-l]],bot=top.map(([u,v,q])=>[u,v-2*h,q])
   strip([top[0],top[3]],[top[1],top[2]],c)
   for(let i=0;i<4;i++)strip([top[i],top[(i+1)%4]],[bot[i],bot[(i+1)%4]],c)
   strip([bot[1],bot[2]],[bot[0],bot[3]],c)
 }
 function done(){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setAttribute('tag',new T.Float32BufferAttribute(tags,1))
   g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
   return g
 }
 return {strip,form,tube,box,done}
}
function hull(T,near,moored=false){
 const {strip,tube,box,done}=craft(T)
 // Station, beam/2, sheer. Riveted utility boat, roughly 14 by 5 feet.
 const stations=[[-2.04,.613,.353],[-1.42,.687,.328],[-.65,.748,.319],[.13,.765,.33],[.81,.704,.372],[1.32,.57,.42],[1.71,.375,.471],[1.992,.171,.521],[2.135,0,.548]]
 const edge=0xb9c5bc,dark=0x142f28,green=0x165139,inside=0x668678
 const section=(s,f,y,z=0)=>stations.map(([t,x,h],i)=>[x*f*s,h*y+y*.065-.065,t-z*(i/8)**5])
 const side=(s,f,d)=>stations.map(([t,x,h])=>[x*f*s,h+d,t])
 for(const s of sides){
   strip(section(s,.65,-.4,.3),section(s,.829,.065,.21),dark)
   strip(section(s,.829,.065,.21),section(s,.922,.48,.07),0x153f31,green)
   strip(section(s,.922,.48,.07),side(s,1,0),green,0x1e6447)
   strip(side(s,.95,0),section(s,.684,.241,.27),inside,dark)
   strip(side(s,1,0),side(s,.95,0),edge)
   strip(side(s,1.006,-.035),side(s,1.006,.004),near?0x97ada8:edge,edge)
   if(!near)continue
   for(let j=0;j<stations.length-1;j++){
     const [z,x,h]=stations[j],[Z,X,H]=stations[j+1]
     for(const d of [.48,.69,.87]){
       const pt=i=>section(s,.81+d*.218,d,(1-d)*.12)[i]
       tube(d===.87?0x164633:0x226449,pt(j),pt(j+1),.008,4)
     }
     if(j>0&&j<6){
       tube(0x788f83,[x*.714*s,.056,z],[x*.933*s,h-.019,z],.018,5)
       if(j<5)tube(inside,[0,.049,z],[x*.724*s,.047,z],.017,5)
     }
   }
   // Oarlock stanchion, socket and pin.
   box(0x536660,.738*s,.319,0,.088,.056,.161)
   tube(edge,[.738*s,.338,0],[.738*s,.435,0],.023)
   tube(0xb2bdb0,[.738*s,.414,-.051],[.738*s,.414,.051],.024)
   for(let j=0;j<=3;j++)tube(0x758a81,[s*.103*(j+.5),.039,-1.83],[s*.103*(j+.5),.047,1.23],.012,4)
 }
 const tail=(x,y,z)=>[[x,y,z],[-x,y,z]]
 strip(tail(.399,-.232,-2.04),tail(.508,-.038,-2.04),dark)
 strip(tail(.508,-.038,-2.04),tail(.565,.136,-2.04),dark,green)
 strip(tail(.565,.136,-2.04),tail(.613,.353,-2.04),green)
 strip(section(-1,.69,.244,.27),section(1,.69,.244,.27),0x30493c)
 box(edge,0,.354,-2.04,1.23,.024,.042)
 for(const [z,w] of [[-1.43,1.173],[.378,1.296],[1.389,.732]]){
   box(0x456253,0,.137,z,w*.93,.172,.24)
   box(0x92a095,0,.238,z,w,.045,.291)
   if(near)box(0x536e60,0,.244,z+.143,w,.031,.018)
 }
 strip(side(-1,.962,-.01).slice(6),side(1,.962,-.01).slice(6),0x477565)
 if(near){
   box(0x9aa6a1,0,.515,1.952,.134,.027,.062)
   // Spare orange flotation cushions, retaining webbing and dark grab cord.
   box(0xc85a23,.144,.305,1.372,.433,.111,.272)
   box(0xe67f30,.144,.398,1.354,.385,.08,.289)
   for(const x of [.045,.243])box(0x313531,x,.442,1.354,.029,.008,.29)
   if(moored)for(let s of sides){
     // Sweep stowed inboard along the gunwale between rentals.
     const x=s*.465
     tube(0xb17d45,[x,.301,-1.542],[x,.308,.953],.024,6,.029)
     tube(0x624529,[x,.301,-1.554],[x,.301,-1.344],.027,6)
     tube(0x352f26,[x,.303,-.253],[x,.303,-.118],.03,5)
     const blade=(j,h)=>[[x+.023*j,.311+h,.77],[x+.061*j-.083*s,.317+h,1.098],[x+.056*j-.136*s,.329+h,1.417]]
     strip(blade(-1,0),blade(1,0),0xe6ad65,0xbd8044)
     strip(blade(1,-.017),blade(-1,-.017),0xb37a3d,0x8d622e)
     for(const j of sides)strip(blade(j,-.017),blade(j,0),0x855831,0xd39955)
   }
 }
 return done()
}
function oar(T){
 const {tube,strip,done}=craft(T)
 tube(0xc69050,[-.665,0,0],[1.025,0,0],.022,6,.029)
 tube(0x694630,[-.678,0,0],[-.462,0,0],.024,6)
 tube(0x39423b,[-.115,0,0],[.137,0,0],.03,6)
 // Blade is vertical during the pull, feathered nearly flat on recovery.
 const blade=[[.927,.026],[1.079,.052],[1.433,.071],[1.472,.059]]
 for(const s of sides){
   const rail=(m,d)=>blade.map(([x,r])=>[x,m*r,s*d])
   strip(rail(-1,.006),rail(0,.017),0xae6f37,0xe7af65)
   strip(rail(0,.017),rail(1,.006),0xe7af65,0xc78340)
 }
 // Both grips and the palms move on the shaft, not a separate oscillator.
 tube(skin,[-.649,0,0],[-.55,0,0],.049,7,.045)
 tube(skin,[-.55,0,0],[-.539,0,0],.045,7,.021)
 tube(skin,[-.663,0,0],[-.649,0,0],.024,7,.049)
 return done()
}
function occupant(T,guest,near){
 const {form,tube,box,done}=craft(T)
 const n=near?9:6
 // Pivot at the pelvis. Trousers, shoe tips, cotton top, neck and face.
 if(near)for(const s of sides){
   tube(0x344456,[s*.091,0,0],[s*.141,-.021,-.384],.105,7,.074)
   tube(0x344456,[s*.141,-.021,-.384],[s*.138,-.273,-.456],.074,6,.046)
   box(0xdcdcd0,s*.14,-.27,-.501,.102,.074,.171)
 }
 form(wool,n,[[-.067,.118,.078,0,0,.47],[.058,.164,.119,0,0,.67],[.18,.159,.108],[.349,.196,.126],[.435,.183,.099],[.471,.078,.074,0,0,.82],[.471,0,0]])
 form(skin,n,[[.446,.06,.056,0,0,.61],[.517,.056,.054,-.006,0,.61],[.518,.057,.062,-.048],[.593,.084,.092,-.028],[.651,.088,.094,-.024],[.717,.062,.066,-.015]])
 form(hair,n,[[.536,.067,.041,.029],[.628,.094,.065,.008],[.682,.093,.108,-.016],[.729,.067,.081,-.016],[.749,0,0,-.016]])
 if(near){
   form(skin,5,[[.57,.022,.021,-.119],[.58,.019,.027,-.119],[.613,.012,.01,-.114]])
   for(const s of sides){
     tube(hair,[.08*s,.67,-.063],[.082*s,.588,-.044],.019,5,.011)
     tube(0x372d27,[.014*s,.624,-.114],[.069*s,.624,-.093],.012,5)
   }
 }
 if(guest){
   if(near)form(locks,8,[[.246,.061,.047,.118],[.379,.102,.064,.099],[.616,.085,.057,.046]])
   for(const s of sides){
     tube(wool,[s*.154,.395,0],[s*.195,.234,-.05],.067,6,.052)
     tube(skin,[s*.192,.271,-.038],[s*.199,.109,-.077],.045,6,.04)
     tube(skin,[s*.199,.109,-.077],[s*.082,.063,-.289],.042,6,.031)
     tube(skin,[s*.09,.063,-.267],[s*.012,.059,-.331],.041,6,.029)
   }
 }else{
   form(cap,n,[[.664,.099,.116,-.019],[.715,.086,.098,-.019],[.757,.036,.046,-.019],[.761,0,0,-.019]])
   form(cap,n,[[.661,.086,.087,-.115],[.671,.085,.087,-.115],[.671,0,0,-.115]])
 }
 return done()
}
function arm(T){
 const {form,done}=craft(T)
 // Shoulder to elbow or elbow to grip. Sleeve is switched by instance.
 form(skin,7,[[-.087,.023,.023],[.013,.048,.048],[.44,.054,.054],[.67,.045,.045],[.97,.037,.037],[1.05,.023,.023]])
 form(wool,7,[[-.168,.023,.023],[-.086,.057,.057],[.121,.077,.077],[.471,.071,.071],[.535,.066,.066],[.548,.043,.043]])
 return done()
}
// Flat transparent ripple strips and a distorted planar reprojection of
// the hull and heads. The city reflection camera is cached for static
// scenery. This one cheap moving layer needs no extra camera, no RTT.
function ripples(T){
 const v=[],rgb=[],index=[],C=new T.Color()
 function strip(p,c,a){
   C.setHex(c)
   for(let i=0;i<p.length;i++){
     const [x,y,z,u,h,w,k=a]=p[i],j=v.length/3
     v.push(x,y,z,u,h,w)
     rgb.push(C.r,C.g,C.b,k,C.r,C.g,C.b,k)
     if(i)index.push(j-2,j-1,j,j,j-1,j+1)
   }
 }
 for(let s of sides){
   const side=[[0,2.1],[.59,1.2],[.771,.1],[.686,-2]]
   strip(side.map(([x,z])=>[s*x,0,z,s*x,.38,z]),0x08271d,.41)
   strip(side.map(([x,z])=>[0,.045,z,s*x,.045,z]),0x101810,.23)
   strip(side.map(([x,z])=>[s*x,.357,z,s*x,.391,z]),0xadc1b8,.115)
   for(const [z,col] of [[.415,0x253125],[-1.41,0x494433]])strip([[0,.379,z,s*.21,.379,z,.46],[0,.774,z,s*.18,.78,z,.28],[0,.848,z,s*.085,.848,z,.26],[0,1.11,z,s*.063,1.11,z,0]],col)
   for(let j=0;j<3;j++){
     const g=[]
     for(let i=0;i<=15;i++){
       const t=i/15,r=.513+Math.sqrt(t)*.64+t*(1.82+j*.18)+.046*sin(i*1.6+j),z=1.48-8.6*t-j*.69
       g.push([s*r,-.001,z,s*(r+.061+.12*t),-.001,z,.23*(1-t)*min(1,t*13)*(j===0?1:.52)])
     }
     strip(g,j%2?0x25362f:0xe3eddb)
   }
   for(let n=0;n<2;n++){
     const g=[]
     for(let i=0;i<=18;i++){
       const a=tau*i/18,x=s*1.925,r=.43+.059*sin(3*a)+.029*cos(6*a+s)
       g.push([x+r*sin(a),-1-n,r*cos(a),x+(r+.091)*sin(a),-1-n,(r+.082)*cos(a),.136*(1+.94*sin(a*3+n))])
     }
     strip(g,0xe1eedb)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,4))
 g.setIndex(index);g.computeBoundingSphere()
 return g
}
const fabric=[0x385988,0xb74332,0xf2ead3,0x548d90,0x33404c,0xdeb862,0x6885a1,0xe3ddd2,0x61394d,0x2f3f59,0xe27c56]
const faces=[0x944e31,0xe2a578,0xb16d46,0xf0b488,0xcc8458,0xf4c4a2,0x613a2b,0xd7996d]
// The front thwart is at the rider's knees. A formed metal cap,
// coiled painter and folding cleat read clearly at the low eye height.
function passengerDeck(T){
 const {box,tube,strip,done}=craft(T)
 const rope=0xc4a37b,alloy=0xc5c7bd,gunwale=0x344946
 const corners=[[.809,.372,.704],[1.32,.42,.57],[1.71,.471,.375],[1.992,.521,.171],[2.135,.548,.001]]
 for(let side of sides){
   const curve=(s,y)=>corners.map(([z,h,x])=>[x*s*side,h+y,z])
   strip(curve(.944,.005),curve(.998,.005),0xb4c4b9,alloy)
   for(let i=1;i<corners.length;i++){
      const [z,h,x]=corners[i-1],[v,g,a]=corners[i]
      const p=(f,r,t)=>[side*(x+(a-x)*f)*r,h+(g-h)*f+t,z+(v-z)*f]
      tube(gunwale,p(0,.932,-.023),p(1,.932,-.023),.012,6)
      tube(0x748e80,p(0,.997,.005),p(1,.997,.005),.006,6)
      for(let j=0;j<3;j++){
         const m=(j+.5)/3
         tube(0x7a827c,p(m,.971,.003),p(m,.971,.009),.007,6,.004)
      }
   }
 }
 box(0x253836,0,.495,1.919,.156,.028,.108)
 for(let s of sides)tube(0x929b96,[s*.036,.494,1.914],[s*.036,.551,1.914],.013,8)
 tube(alloy,[-.098,.553,1.914],[.098,.553,1.914],.014,8)
 const line=[]
 for(let i=0;i<=76;i++){
   const t=i*.402,r=.036+.00103*i
   line.push([-.116+cos(t)*r,.489+.004*cos(t*2)+.017*(sin(t)*r/.11),1.779+.544*sin(t)*r])
 }
 line.push([-.074,.499,1.85],[-.018,.531,1.909],[.047,.528,1.896],[.074,.52,1.92],[.039,.518,1.951],[-.067,.543,1.921],[-.11,.52,1.862])
 for(let i=1;i<line.length;i++)tube(rope,line[i-1],line[i],.0058,5)
 for(let s of sides){
   const x=.541*s
   tube(0x1a3025,[x,.073,.35],[s*.421,.087,1.44],.034,6)
 }
 return done()
}
// The guest route uses an outer lane, leaving the inner basin and
// the middle pair of lanes under Bow Bridge for the rental fleet.
// Distances are in city metres. The cast-off curve merges tangentially
// with the circuit, so subsequent laps need no teleport to the pier.
const circuit=[
 [-867,-6339],[-875,-6332],[-886.12,-6318.82],[-890.06,-6305.77],[-894.47,-6288.42],
 [-906,-6273.5],[-921,-6260.1],[-936.5,-6257.38],[-946,-6259.18],[-958.5,-6270],
 [-967.4,-6286.46],[-978,-6300],[-995,-6314.5],[-1022,-6319.8],[-1047.28,-6320.47],
 [-1060.44,-6318.62],[-1066.58,-6311.42],[-1070.11,-6300.56],[-1081.31,-6281.2],[-1096.51,-6267.73],
 [-1112.16,-6260.44],[-1133.43,-6260.11],[-1153.71,-6262.41],[-1169.94,-6275.92],[-1176.61,-6289.12],
 [-1166.38,-6303.64],[-1147.5,-6303.67],[-1122.45,-6299.94],[-1103.82,-6302.87],[-1090.22,-6310.19],
 [-1081.82,-6319.46],[-1075.028,-6334.76],[-1063.07,-6341.74],[-1048.214,-6343.341],[-1027.67,-6347.57],
 [-1004,-6350.44],[-984.34,-6356.92],[-968.15,-6358.83],[-953.72,-6352.42],[-945.51,-6335.87],
 [-944.65,-6311.74],[-941.808,-6299.617],[-930.294,-6291.606],[-915.677,-6303.941],[-909.08,-6320.86],
 [-905.152,-6341.71],[-899.016,-6367.74],[-890.11,-6381.45],[-877.34,-6388.43],[-863.55,-6385.43],
 [-856.54,-6372.71],[-857.9,-6353.95]
]
const launch=[[-851.36226,-6345.53716],[-852.9036,-6344.05285],[-854.2346,-6342.8413],[-856.971,-6340.994],
 [-861.571,-6340.758],...circuit.slice(0,3)]
const rides=new WeakMap()
window.LoebRide=k=>{
 if(rides.has(k))return rides.get(k)
 const {T}=k,beat=tau/2.697,cruise=2.173
 const seated=1.163,deckY=18.887,startYaw=-1.20447
 const returnPose={x:-846.63889,y:deckY,z:-6343.72508,yaw:startYaw,pitch:-.258,label:'Loeb Boathouse'}
 const vessel={x:launch[0][0],y:16.935,z:launch[0][1],dx:-.701,dz:.713,v:0,speed:0,
   deploy:0,phase:.579,beat,stroke:0,rower:{shirt:new T.Color(0x285c51),face:new T.Color(0xb57148),cap:.571}}
 let active=false,entry,course,merge,lap0,last,age=0,elapsed=0,rate=1,head=-2.37
 const ramp=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
 const height=(x,z)=>k.height?k.height(x,z)-.135:16.935
 const origin={}
 function near(x,y,z){
   if(active||abs(x+848)>6||abs(z+6344)>6||abs(y-deckY)>.802)return null
   const u=(x+837)*cos(-.7762)-(z+6413)*sin(-.7762)
   const v=(z+6413)*cos(-.7762)+(x+837)*sin(-.7762)
   return u>=38.02&&u<=43.31&&v>=55.1&&v<=61.22?'Rowboat · The Lake':null
 }
 function bake(raw,closed){
   const spline=new T.CatmullRomCurve3(raw.map(([x,z])=>new T.Vector3(x,0,z)),closed)
   const points=spline.getPoints((raw.length-(closed?0:1))*32)
   const d=new Float64Array(points.length)
   for(let i=1;i<d.length;i++)d[i]=d[i-1]+points[i].distanceTo(points[i-1])
   return {points,d,length:d[d.length-1]}
 }
 function courseAt(s,out){
   const pier=s<merge
   const {points,d,length}=pier?entry:course
   const u=pier?max(0,s):(s-merge+lap0)%length
   let low=0,high=d.length-1
   while(low+1<high){
     const j=(low+high)>>1
     if(d[j]<u)low=j
     else high=j
   }
   const a=points[low],b=points[high],t=(u-d[low])/(d[high]-d[low])
   out.x=a.x+t*(b.x-a.x)
   out.z=a.z+t*(b.z-a.z)
   return u
 }
 const aft={},ahead={}
 function place(s,clock){
   const b=vessel
   const u=courseAt(s,b)
   courseAt(s-.864,aft)
   courseAt(s+.864,ahead)
   const dx=ahead.x-aft.x,dz=ahead.z-aft.z,inv=1/hypot(dx,dz)
   b.dx=dx*inv;b.dz=dz*inv
   b.y=height(b.x,b.z)
   b.deploy=ramp((s-5.841)/4.79)
   b.stroke=clock*beat+b.phase
   b.v=b.speed=cruise*ramp(s/4.672)
   const yaw=Math.atan2(b.dx,-b.dz)
   head+=Math.atan2(sin(yaw-head),cos(yaw-head))
   b.heading=head
   b.distance=s
   b.station=s<merge?0:u
 }
 function board(){
   if(active)return false
   if(!entry){
     entry=bake(launch,false);course=bake(circuit,true)
     merge=entry.d[(launch.length-2)*32];lap0=course.d[32]
   }
   rate=1;age=elapsed=0;active=true;head=-2.37
   last=k.time?.value||0
   const e=k.eye
   const atPier=e&&hypot(e.x-returnPose.x,e.z-returnPose.z)<5&&abs(e.y-deckY)<1
   Object.assign(origin,atPier?{x:e.x,y:e.y,z:e.z,yaw:startYaw,pitch:-.258}:returnPose)
   place(0,0)
   return true
 }
 const ride={vessel,near,board,step,cancel,returnPose,
   get active(){return active},
   get length(){return course?.length||0},
   get entrance(){return merge||0},
   sample(s){
      if(!course)return null
      const q={}
      courseAt(s,q)
      return q
   }}
 function step(dt,multiplier=1){
   if(!active)return {...returnPose,exit:true}
   const t=k.time?.value
   const delta=Number.isFinite(dt)?max(0,dt):Number.isFinite(t)?max(0,t-last):0
   if(Number.isFinite(t))last=t
   age+=delta
   const scale=max(1,min(2.4,Number(multiplier)||1))
   rate+=(scale-rate)*(1-Math.exp(-delta*3.587))
   if(age>1.358)elapsed+=min(age-1.358,delta)*rate
   // Integrate the slow push away from the dock, then a small surge
   // on each stroke. Camera and hull share this exact distance.
   const dt0=min(elapsed,3.77),f=dt0/3.77
   const travel=cruise*(dt0*f*f*(1-.5*f)+max(0,elapsed-dt0))
   const s=travel+.073*(cos(vessel.phase)-cos(elapsed*beat+vessel.phase))*ramp(travel/3)
   place(s,elapsed)
   ride.present?.()
   const b=vessel,q=b.station
   const label=s<merge?'Loeb Boathouse':q<74?'The Lake':q<171?'Bethesda Terrace':
      q<229?'Cherry Hill':q<313?'Bow Bridge':q<478?'The Lake':
      q<581?'Bow Bridge':q<724?'The Ramble':q<838?'The Lake':'Loeb Boathouse'
   const h=ramp(age/1.735)
   const y=b.y+seated+.011*sin(b.stroke+.931)*b.deploy+.005*sin(age*2.734)
   const x=b.x+1.048*b.dx+.036*b.dz,z=b.z+1.048*b.dz-.036*b.dx
   const lift=.146*sin(PI*h),pitch=-.137+.0039*sin(b.stroke-.33)*b.deploy
   return {x:origin.x+(x-origin.x)*h,y:origin.y+(y-origin.y)*h+lift,z:origin.z+(z-origin.z)*h,
      yaw:origin.yaw+(head-origin.yaw)*h,pitch:origin.pitch+(pitch-origin.pitch)*h,label}
 }
 function cancel(){
   active=false
   if(entry)place(0,0)
   return returnPose
 }
 rides.set(k,ride)
 return ride
}

window.CityRowboats=k=>{
 const ride=window.LoebRide(k),pilot=ride.vessel
 const {T,eye,camera}=k,boats=[],stats={count:0,visible:0,close:0,calls:0,triangles:0}
 const lake=k.ponds?.bodies?.find(b=>b.name==='The Lake')
 const level=lake?.level??16.935
 let group,batches,paint,foam,clock={value:0}
 const frustum=new T.Frustum(),sphere=new T.Sphere(new T.Vector3(),3.6),proj=new T.Matrix4()
 const base=new T.Matrix4(),P=new T.Matrix4(),M=new T.Matrix4(),rot=new T.Euler(),quat=new T.Quaternion()
 const a=new T.Vector3(),d=new T.Vector3(),h=new T.Vector3(),e=new T.Vector3(),Y=new T.Vector3(0,1,0),S=new T.Vector3()
 function create(){
   group=new T.Group();group.name='The Lake · summer rentals';k.scene.add(group)
   let salt=174741
   const ran=()=>((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296)
   for(let j=0;j<courses.length;j++){
     const path=new T.CatmullRomCurve3(courses[j].map(([x,z])=>new T.Vector3(x,0,z)),true)
     const points=path.getPoints(22*courses[j].length)
     const L=[0]
     for(let i=1;i<points.length;i++)L.push(L[i-1]+points[i].distanceTo(points[i-1]))
     const length=L.at(-1),count=[19,6,4,3][j],speed=[.89,.845,.79,.72][j]
     for(let i=0;i<count;i++){
       const person=()=>({shirt:new T.Color(fabric[ran()*fabric.length|0]),face:new T.Color(faces[ran()*faces.length|0]),cap:ran()})
       const offset=length*(i+.37+ran()*.39)/count-(j===0&&i===16?19:0)
       boats.push({points,L,length,speed,v:speed,x:0,z:0,dx:0,dz:0,y:level,offset,phase:ran()*tau,beat:tau/(2.81+ran()*1.27),rower:person(),guest:ran()>.23?person():null})
     }
   }
   boats.push(pilot)
   stats.count=boats.length
   paint=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.64})
   paint.name='Lake · enamel, canvas and ash'
   paint.onBeforeCompile=shader=>{
     shader.vertexShader='attribute float tag; attribute vec4 shirt; attribute vec4 face;\n'+shader.vertexShader
       .replace('#include <color_vertex>',`#include <color_vertex>
        if(tag==1.)vColor.xyz*=shirt.xyz;
        if(tag==2.)vColor.xyz*=face.xyz;
        if(tag>=3.){
          vec3 hair=mix(vec3(.018,.009,.005),vec3(.181,.098,.052),shirt.w*shirt.w);
          vColor.xyz*=tag!=4.||shirt.w>.77?hair:shirt.w<.36?shirt.xyz:vec3(.78,.69,.50);
        }`)
       .replace('#include <begin_vertex>',`#include <begin_vertex>
        if(face.w < -.9 && tag==1.)transformed=vec3(0.);
        else if(face.w > -.9)transformed.z+=face.w*clamp(position.y,0.,.518);
        if(tag==5.)transformed.y+=max(0.,.619-position.y)*smoothstep(.44,.82,shirt.w);
        if(tag==4.&&shirt.w>.77&&position.y<.674)transformed.z*=.57;`)
   }
   k.inMotion?.(paint)
   foam=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
   foam.name='Lake · ripples and reflected skiffs'
   foam.forceSinglePass=true
   foam.onBeforeCompile=shader=>{
     shader.uniforms.tide=clock
     shader.vertexShader='uniform float tide; attribute vec2 cadence; varying vec2 surface; varying float weight;\n'+shader.vertexShader
       .replace('#include <begin_vertex>',`#include <begin_vertex>
        weight=1.;
        if(position.y<-.5){
          // A swirl is deposited as each blade lifts clear. Drift aft
          // in hull coordinates to keep the old vortex on the water.
          float age=fract(cadence.x+.634)-1.-position.y;
          weight=smoothstep(0.,.12,age)*(1.-smoothstep(.29,2.,age));
          vec2 knot=vec2(sign(position.x)*1.925,0.);
          transformed.xz=knot+(position.xz-knot)*(.26+.91*age);
          transformed.z-=.61+age*cadence.y;
        }
        vec3 boat=(instanceMatrix*vec4(transformed,1.)).xyz;
        vec3 ctr=instanceMatrix[3].xyz;
        float alt=max(.02,cameraPosition.y-ctr.y);
        float distanceXZ=length(ctr.xz-cameraPosition.xz);
        vec2 delta=cameraPosition.xz-boat.xz;
        float height=max(0.,position.y);
        float jitter=.91+.17*sin(tide*3.+height*61.+boat.x*3.);
        if(position.y>.35)weight*=min(.72,distanceXZ/(alt*6.));
        vec2 wave=delta*min(4.6/max(.01,distanceXZ),height/(alt+height)*jitter);
        transformed.xz+=vec2(dot(wave,instanceMatrix[0].xz),dot(wave,instanceMatrix[2].xz));
        transformed.y=.021;
        surface=boat.xz+wave;`)
     shader.fragmentShader='uniform float tide; varying vec2 surface; varying float weight;\n'+shader.fragmentShader
       .replace('#include <color_fragment>',`#include <color_fragment>
        float waves=sin(surface.y*17.+surface.x*7.+sin(surface.x*4.7-tide)*2.+2.7*tide);
        float dim=sin(surface.x*24.-2.6*tide+surface.y*2.8);
        diffuseColor.a*=weight*clamp(.69+.33*waves+.23*dim,.09,1.);`)
   }
   batches=[]
   function batch(name,g,capacity=1,m=paint){
     const count=capacity*boats.length
     const b=new T.InstancedMesh(g,m,count)
     if(m===paint)for(let key of ['shirt','face'])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage))
     b.name='The Lake / '+name;b.frustumCulled=false;b.visible=false;b.matrixAutoUpdate=false
     b.receiveShadow=m===paint
     b.instanceMatrix.setUsage(T.DynamicDrawUsage)
     group.add(b);batches.push(b)
     return b
   }
   for(let close of [false,true]){
     const suffix=close?' · close':''
     group[close?'near':'far']={
       boat:batch('Skiff'+suffix,hull(T,close)),
       rower:batch('Rower'+suffix,occupant(T,false,close)),
       guest:batch('Rider'+suffix,occupant(T,true,close))
     }
   }
   group.board=batch('Launch trim',passengerDeck(T))
   group.oar=batch('Ash oars',oar(T),2)
   group.arm=batch('Stroke',arm(T),4)
   group.wake=batch('Wake',ripples(T),1,foam)
   group.wake.geometry.setAttribute('cadence',new T.InstancedBufferAttribute(new Float32Array(boats.length*2),2).setUsage(T.DynamicDrawUsage))
 }
 function put(m,mat,p,lean=0){
   const i=m.count++
   m.setMatrixAt(i,mat)
   if(p){
     const {shirt,face}=m.geometry.attributes
     shirt.setXYZW(i,p.shirt.r,p.shirt.g,p.shirt.b,p.cap)
     face.setXYZW(i,p.face.r,p.face.g,p.face.b,lean)
   }
 }
 function limb(A,B,p,lower){
   d.subVectors(B,A)
   S.set(1,d.length(),1);quat.setFromUnitVectors(Y,d.normalize())
   P.compose(A,quat,S)
   put(group.arm,M.multiplyMatrices(base,P),p,lower?-1:0)
 }
 function draw(b,time,t,close,range){
   const layer=close?group.near:group.far,ro=b.rower
   base.makeRotationY(Math.atan2(b.dx,b.dz)).setPosition(b.x,b.y,b.z)
   // The CityPonds mesh follows the same DEM breaklines, even inside
   // this pool. Match its small local slopes at the height transition.
   if(k.height&&b.y>level+.001&&b.y<level+.229){
     base.elements[1]=(k.height(b.x+b.dz,b.z-b.dx)-k.height(b.x-b.dz,b.z+b.dx))*.5
     base.elements[9]=(k.height(b.x+b.dx,b.z+b.dz)-k.height(b.x-b.dx,b.z-b.dz))*.5
   }
   if(range<182){
     group.wake.geometry.attributes.cadence.setXY(group.wake.count,t/tau%1,tau*b.v/b.beat)
     put(group.wake,base)
   }
   P.makeRotationFromEuler(rot.set(.009*sin(t+.43),0,.012*sin(time*1.83+b.phase)))
   base.multiply(P)
   base.elements[13]+=.009*sin(time*2.9+b.phase)+.006*sin(t)
   put(layer.boat,base)
   if(b===pilot&&close)put(group.board,base)
   // A short pull and longer feathered return. Both hands trace the
   // inboard end of each oar. Two-link IK closes each arm to its grip.
   const phase=t/tau%1,pull=phase<.405
   const f=pull?phase/.405:1-(phase-.405)/.595
   const reach=.5-.5*cos(f*PI),dip=sin(PI*f),deploy=b.deploy??1
   const lean=.08+deploy*(-.42+.62*reach)
   // Keep both blades feathered along the hull until the stern has
   // cleared the last bollards.
   const sweep=-1.535+deploy*(2.098-1.087*reach)
   const pitch=-.032+deploy*(-.216+(pull?-.158:.184)*min(1,1.8*dip))
   const roll=1.383*(1-deploy)+(pull?0:1.31*dip)*deploy
   P.makeTranslation(0,.342,.367)
   put(layer.rower,M.multiplyMatrices(base,P),ro,lean)
   if(b.guest){
     P.makeRotationY(PI+.147*sin(.68*time+b.phase)).setPosition(.026,.342,-1.417)
     put(layer.guest,M.multiplyMatrices(base,P),b.guest,.024+.037*sin(.94*time+b.phase))
   }
   for(let s of sides){
     P.makeRotationFromEuler(rot.set(s*roll,s<0?PI+sweep:-sweep,pitch,'YZX')).setPosition(s*.738,.414,0)
     put(group.oar,M.multiplyMatrices(base,P),ro)
     h.set(-.6,0,0).applyMatrix4(P)
     a.set(s*.161,.755,.367+.413*lean)
     d.subVectors(h,a)
     const span=d.length()
     d.normalize()
     e.set(s*.51,-1,.44)
     e.addScaledVector(d,-e.dot(d)).normalize().multiplyScalar(Math.sqrt(max(.0001,.316**2-span*span*.25)))
     e.addScaledVector(d,span*.5).add(a)
     limb(a,e,ro,false);limb(e,h,ro,true)
   }
 }
 function update(time){
   if(!eye||eye.x< -1620||eye.x> -503||eye.z< -6910||eye.z> -5880||eye.y>335){
     if(group&&group.visible){group.visible=false;stats.calls=stats.visible=stats.close=stats.triangles=0}
     return
   }
   if(!group)create()
   clock.value=time
   stats.calls=stats.visible=stats.close=stats.triangles=0
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(let m of batches)m.count=0
   for(let b of boats){
     if(b===pilot)continue
     const {v,L,length,points,phase}=b,t=time*b.beat+phase
     // Bounded, independent drift and per-stroke surge preserve headway
     // without synchronising the fleet or letting faster crews pile up.
     const w=.143*time+phase
     const u=(b.offset+v*time+1.79*sin(w)-.095*cos(t))%length
     b.speed=v+.256*cos(w)+.095*b.beat*sin(t)
     let l=0,r=L.length-1
     while(l+1<r){let j=(l+r)>>1;if(L[j]<u)l=j;else r=j}
     const f=(u-L[l])/(L[r]-L[l]),A=points[l],B=points[r]
     b.x=A.x+f*(B.x-A.x);b.z=A.z+f*(B.z-A.z)
     const prev=points[(l+L.length-2)%(L.length-1)],next=points[(r+1)%(L.length-1)]
     const dx=(B.x-prev.x)*(1-f)+(next.x-A.x)*f,dz=(B.z-prev.z)*(1-f)+(next.z-A.z)*f
     const inv=1/hypot(dx,dz)
     b.dx=dx*inv;b.dz=dz*inv
     b.y=k.height?k.height(b.x,b.z)-.135:level
     sphere.center.set(b.x,b.y+.45,b.z)
     const range=sphere.center.distanceTo(eye)
     if(range>(k.eco?196:306)||!frustum.intersectsSphere(sphere))continue
     const close=range<(k.eco?36:69)
     stats.visible++;if(close)stats.close++
     draw(b,time,t,close,range)
   }
   sphere.center.set(pilot.x,pilot.y+.45,pilot.z)
   const range=sphere.center.distanceTo(eye)
   ride.present=null
   if(ride.active||range<(k.eco?138:202)&&frustum.intersectsSphere(sphere)){
     const close=ride.active||range<(k.eco?36:69)
     stats.visible++
     if(close)stats.close++
     if(ride.active){
       // Navigation advances after the fleet. Keep the launch in the
       // final slot of each occupied batch for an exact camera match.
       for(let m of batches)m.userData.reserved=m.count
       ride.present=matchCamera
     }
     draw(pilot,time,pilot.stroke,close,ride.active?0:range)
   }
   group.visible=!!stats.visible
   for(let m of batches){
     m.visible=!!m.count
     if(!m.count)continue
     m.instanceMatrix.needsUpdate=true
     if(m===group.wake)m.geometry.attributes.cadence.needsUpdate=true
     if(m.geometry.attributes.shirt&&m.count&&m!==group.near.boat&&m!==group.far.boat){
       m.geometry.attributes.shirt.needsUpdate=m.geometry.attributes.face.needsUpdate=true
     }
     stats.calls++;stats.triangles+=m.geometry.index.count*m.count/3
   }
 }
 function matchCamera(){
   if(!group||!ride.active)return
   for(let m of batches)m.count=m.userData.reserved
   draw(pilot,clock.value,pilot.stroke,true,0)
 }
 function dispose(){
   ride.present=null
   ride.cancel()
   if(!group)return
   group.removeFromParent()
   for(let b of batches){b.geometry.dispose();b.dispose()}
   paint.dispose();foam.dispose()
   group=null;batches=null;boats.length=0
 }
 return {stats,boats,update,dispose,ride}
}
// The fixed rental fleet uses the same loft and rivet profile as the live craft.
window.CityRowboats.mooredHull=(T,near)=>hull(T,near,true)
})()
