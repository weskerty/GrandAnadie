// Original skeletal profiles for the AMNH Fossil Halls. Lengths are
// approximate museum proportions. See research/amnh.md for references.
;(()=>{
'use strict'
const {abs,sin,cos,max,min,floor,ceil,hypot,sqrt,PI,pow,atan2}=Math
const TAU=2*PI,sides=[-1,1],lerp=(a,b,t)=>a+(b-a)*t
const buff=0x996a48,walnut=0x825438,dark=0x503522,ivory=0xd9bf93,iron=0x272928
const mix=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)]
const shift=(a,x,y,z)=>[a[0]+x,a[1]+y,a[2]+z]
// Museum mounts at head height have real openings through the skull.
// A plate has two curved skins, rounded rolled rims inside the openings,
// and a smooth return around its silhouette. The indexed cut patterns can
// be reused by the standing specimen and the lower glass case.
const profiles=new WeakMap()
function profile(T,path,eco){
 if(!profiles.has(path))profiles.set(path,[])
 const cache=profiles.get(path),q=+!!eco
 if(cache[q])return cache[q]
 const points=[],sides=[],edges=new Map(),facets=[],limit=eco?.134:.094
 const key=(a,b)=>min(a,b)*65536+max(a,b)
 const rings=path.map((ps,j)=>{
  const line=[]
  for(let i=0,n=ps.length;i<n;i++){
   const p=ps[i],r=ps[(i+1)%n],b=ps[(i+n-1)%n],s=ps[(i+2)%n]
   line.push(new T.Vector2(...p))
   if(eco||hypot(p[0]-r[0],p[1]-r[1])<.033)continue
   line.push(new T.Vector2(...p.map((v,d)=>.5625*(v+r[d])-.0625*(b[d]+s[d]))))
  }
  // With the material on the left, the right-hand normal points into
  // the aperture or out of the skull at the outer contour.
  if(T.ShapeUtils.isClockWise(line)!==!!j)line.reverse()
  const ring=[],l=line.length
  for(let i=0;i<l;i++){
   const prev=line[(i+l-1)%l],next=line[(i+1)%l],dx=next.x-prev.x,dy=next.y-prev.y
   const d=hypot(dx,dy)||1
   ring.push(points.length)
   points.push([line[i].x,line[i].y,dy/d,-dx/d,j])
  }
  for(let i=0;i<l;i++)edges.set(key(ring[i],ring[(i+1)%l]),-1)
  sides.push(ring)
  return line
 })
 const tris=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))
 function split(i,j,k,depth=0){
  let edge=0,a,b,c
  for(let n=0;n<3;n++){
   const A=points[i],B=points[j],length=(B[0]-A[0])**2+(B[1]-A[1])**2
   if(length>edge&&edges.get(key(i,j))!==-1){edge=length;a=i;b=j;c=k}
   const o=i;i=j;j=k;k=o
  }
  if(edge<=limit*limit||depth>=11){facets.push([i,j,k]);return}
  const e=key(a,b)
  if(!edges.has(e)){
   const A=points[a],B=points[b]
   edges.set(e,points.length)
   points.push([.5*(A[0]+B[0]),.5*(A[1]+B[1]),0,0,-1])
  }
  const mid=edges.get(e)
  split(a,mid,c,depth+1);split(mid,b,c,depth+1)
 }
 for(const [a,b,c] of tris)split(a,b,c)
 return cache[q]={points,sides,facets}
}
const rexShield=[
 [[-.107,.125],[-.116,.218],[-.047,.319],[.036,.348],[.114,.371],[.213,.363],
  [.289,.341],[.374,.307],[.511,.277],[.632,.254],[.779,.217],[.876,.158],
  [.939,.072],[.951,.008],[.933,-.054],[.837,-.069],[.686,-.091],[.539,-.112],
  [.428,-.104],[.328,-.068],[.235,-.047],[.158,-.057],[.087,-.087],[-.038,-.128],
  [-.091,-.109],[-.062,-.037],[-.059,.059]],
 [[-.054,.154],[-.066,.193],[-.043,.248],[.014,.281],[.083,.252],[.128,.174],
  [.119,.096],[.076,.034],[.021,.004],[-.031,.019],[.013,.068],[.021,.115]],
 [[.161,.246],[.177,.291],[.212,.312],[.259,.299],[.298,.246],[.305,.168],
  [.292,.087],[.271,.029],[.234,.068],[.208,.131]],
 [[.367,.209],[.413,.232],[.489,.214],[.566,.184],[.607,.142],[.599,.076],
  [.554,.038],[.481,.006],[.411,-.003],[.379,.026],[.364,.116]],
 [[.63,.082],[.646,.136],[.705,.142],[.73,.111],[.695,.067],[.658,.052]],
 [[.778,.1],[.801,.142],[.866,.115],[.906,.065],[.898,.031],[.849,.045]]
]
const rexDentary=[
 [[-.072,-.171],[-.021,-.148],[.067,-.163],[.178,-.152],[.261,-.157],[.331,-.192],[.401,-.263],
  [.483,-.316],[.587,-.35],[.727,-.351],[.833,-.332],[.884,-.302],[.904,-.319],[.892,-.373],
  [.839,-.425],[.742,-.442],[.626,-.457],[.482,-.462],[.332,-.45],[.234,-.424],
  [.131,-.367],[.042,-.291],[-.021,-.248],[-.078,-.223]],
 [[.015,-.218],[.126,-.203],[.192,-.223],[.159,-.254],[.103,-.261],[.044,-.244]]
]
const ceratops=[
 [[-.093,.221],[.006,.29],[.129,.308],[.253,.282],[.366,.233],[.467,.159],
  [.543,.135],[.663,.116],[.774,.082],[.831,.05],[.893,-.036],[.895,-.104],
  [.861,-.132],[.741,-.121],[.633,-.126],[.491,-.097],[.342,-.079],[.25,-.08],
  [.181,-.151],[.101,-.153],[.026,-.089],[-.005,.037]],
 [[.102,.102],[.115,.166],[.156,.183],[.219,.155],[.234,.103],[.189,.061],[.123,.066]],
 [[.336,.077],[.403,.104],[.492,.063],[.457,.019],[.365,.005]],
 [[.585,-.025],[.613,.046],[.713,.061],[.77,.029],[.784,-.038],[.749,-.07],[.662,-.074]]
]
const hornJaw=[
 [[.054,-.104],[.178,-.13],[.259,-.116],[.35,-.146],[.49,-.159],[.612,-.179],
  [.736,-.166],[.818,-.126],[.837,-.149],[.771,-.197],[.623,-.257],[.49,-.266],
  [.313,-.274],[.172,-.238],[.091,-.186]]
]
const curveAt=(stops,x)=>{
 if(x<=stops[0][0])return stops[0][1]
 for(let i=1;i<stops.length;i++)if(x<=stops[i][0]){
  const [u,v]=stops[i-1],[X,Z]=stops[i]
  return lerp(v,Z,(x-u)/(X-u))
 }
 return stops.at(-1)[1]
}
const rexDepth=[[-.12,.227],[.029,.256],[.178,.277],[.295,.245],[.377,.204],[.54,.175],
 [.717,.135],[.82,.119],[.88,.096],[.93,.066],[.957,.037]]
const jawDepth=[[-.091,.182],[.093,.197],[.274,.216],[.416,.18],[.558,.153],[.789,.116],[.86,.084],[.91,.053]]
const hornDepth=[[-.096,.2],[.029,.261],[.163,.292],[.258,.244],[.386,.169],
 [.582,.131],[.727,.121],[.857,.062],[.939,.027]]
const hornLowerDepth=[[.029,.251],[.211,.202],[.492,.139],[.718,.102],[.836,.042]]
// Bones use varying parallel-transport frames, eccentric cross sections,
// annular joints, per-vertex staining and separate cheek and jaw curves.
function rig(k,m,paint,id,seed,shade,miniature=false){
 const a=paint(k,m.bone[id]),b=paint(k,m.hall[id]),r=k.rng(seed),T=k.T
 const V=T.Vector3,u=new V(),v=new V(),dir=new V(),rr=new V(),pos=new V()
 let base=walnut,project=null
 function sweep(points,widths,facets=5,tone=1,flat=1,color=base){
   const t=a.tint(color),n=miniature?min(k.eco?3:4,facets):k.eco&&facets>5?facets-1:facets
   let start=0,tail=0
   const patina=.857+r()*.257
   if(project&&widths[0]>.043)project(points,widths)
   for(let i=0;i<points.length;i++){
     const o=points[i],P=points[max(0,i-1)],Q=points[min(points.length-1,i+1)]
     dir.set(Q[0]-P[0],Q[1]-P[1],Q[2]-P[2]).normalize()
     if(!i)u.set(0,0,1)
     if(abs(u.dot(dir))>.963)u.set(0,1,0)
     if(abs(u.dot(dir))>.963)u.set(1,0,0)
     u.addScaledVector(dir,-u.dot(dir)).normalize();v.crossVectors(dir,u)
     const w=widths[i],l=patina*tone*(i===0||i===points.length-1?.802:1)
     const aspect=typeof flat==='number'?flat:flat[i]
     for(let j=0;j<n;j++){
       const q=j*TAU/n,U=cos(q),V=sin(q)
       const mod=w*(.926+r()*.145)
       pos.set(...o).addScaledVector(u,mod*U*aspect).addScaledVector(v,mod*V)
       rr.copy(u).multiplyScalar(U/aspect).addScaledVector(v,V).normalize()
       const p=a.point(pos.x,pos.y,pos.z,rr.x,rr.y,rr.z,t,l*(.793+.19*rr.y+.231*r()))
       const next=j===n-1?p+1-n:p+1
       if(!j){if(!i)start=p;tail=p}
       if(i){a.tri(p-n,next-n,p);a.tri(next-n,next,p)}
     }
   }
   for(let j=1;j<n-1;j++){a.tri(start,start+j+1,start+j);a.tri(tail,tail+j,tail+j+1)}
 }
 function sliver(A,B,w,t=.016,n=4,m=1,color){sweep([A,B],[w,t],n,m,1,color)}
 function bone(A,B,w,n=7,flat=.863){
   sweep([A,mix(A,B,.109),mix(A,B,.497),mix(A,B,.896),B],
    [.932*w,1.217*w,.635*w,1.153*w,.91*w],n,.968,flat)
 }
 function limb(A,B,C,D,w,hoof=false){
   bone(A,B,w);bone(B,C,w*.701);bone(C,D,w*.621)
   const Z=B[2]<0?-1:1
   bone(shift(B,-w*.54,.011,Z*.72*w),shift(C,-.425*w,.011,Z*.661*w),.341*w,5)
   if(hoof){
     for(const s of sides)sliver(shift(D,-.107*w,.207*w,s*.167*w),shift(D,.934*w,-.48*w,s*.297*w),w*.411,.338*w,5)
   }
 }
 function column(points,segments,count,widths,style){
   const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
   const pt=t=>path.getPoint(max(0,min(1,t)),pos).toArray()
   for(let i=1;i<segments.length;i++){
     const j=segments[i-1]/(points.length-1),q=segments[i]/(points.length-1),s=style[i-1]
     const n=k.eco?ceil(count[i-1]*.86):count[i-1]
     for(let u=0;u<n;u++){
       const f=u/n,A=pt(lerp(j,q,f)),B=pt(lerp(j,q,(u+.986)/n)),M=mix(A,B,.461)
       const w=lerp(widths[i-1],widths[i],f)
       const t=s===0?.971:s===2?.914:1.029
       sweep([A,M,B],[w,w*.739,w],w>.088?6:4,t,.902)
       const reach=s===1?2.426:s===0?1.868:1.591
       sliver(M,shift(M,-w*.389,w*reach,0),.681*w,.217*w,4,1.096)
       if(s===0&&w>.044)sliver(M,shift(M,-w*.744,-w*1.83,0),w*.446,w*.116,4)
       for(const sign of sides){
         if(w<.029&&u%2)continue
         sliver(M,shift(M,-w*.263,.556*w,sign*w*(s===1?2.223:1.423)),.626*w,w*.21,4,t)
       }
     }
   }
   return path
 }
 function ribs(points,n,width,height,thick,slope=.36){
   const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)))
   for(let j=0;j<n;j++){
     const t=j/(n-1),P=path.getPoint(t,pos).toArray(),w=width*(.486+.491*sin(t*PI*.953))
     const a=height*(.468+.532*sin((.922*t+.073)*PI))
     for(let s of sides){
       const f=(.912+r()*.172)*thick
       sweep([shift(P,0,.014,s*w*.248),shift(P,-slope*.322,-.113*a,s*.712*w),
         shift(P,-slope*.436,-.324*a,s*w),shift(P,-slope*.302,-.677*a,s*.878*w),
         shift(P,.116*slope,-.926*a,s*.545*w),shift(P,.34*slope,-a,s*.221*w)],
         [1.497*f,1.103*f,.967*f,.834*f,.681*f,.421*f],5,1.104,.691)
     }
   }
 }
 function shoulder(x,y,w,d,s){
   sweep([[x-.431*d,y+.497*d,(w-.109*d)*s],[x-.15*d,y+.224*d,w*s],[x+.105*d,y-.108*d,(w+.032*d)*s],[x+.196*d,y-.269*d,w*s]],
     [.091*d,.163*d,.236*d,.207*d],7,1.144,.421)
 }
 function hips(x,y,w,d,s){
   sweep([[x-.881*d,y-.151*d,s*w*.614],[x-.453*d,y+.101*d,s*w*.892],
     [x-.046*d,y+.121*d,s*w],[x+.358*d,y+.115*d,s*w*.922],[x+.711*d,y-.053*d,s*w*.708]],
     [.091*d,.247*d,.314*d,.246*d,.075*d],7,1.01,.459)
   sweep([[x-.232*d,y+.065*d,s*w],[x-.364*d,y-.614*d,s*w*.815],
     [x-.041*d,y-.73*d,s*w*.584],[x+.324*d,y-.325*d,s*w*.712],[x+.221*d,y+.134*d,s*w]],
     [.175*d,.124*d,.128*d,.142*d,.159*d],6,.971,.686)
 }
 function bar(x,y,z,Y=0,width=.039){b.bar([x,Y,z],[x,y,z],width,iron)}
 function transform(x,y,z,angle,draw){a.group(x,y,z,angle,()=>b.group(x,y,z,angle,draw))}
 function mount(row,ry,fn,dx=0,dz=0,tone=walnut){
   const [x,z]=row
   base=tone
   project=shade?.hook(row,a)
   transform(x+dx,row[6],z+dz,ry,fn)
   project=null
 }

 function skullSurface(P,slope,h,pattern,depth,thickness,kind){
  const {points,facets,sides:rings}=profile(T,pattern,k.eco)
  const ct=cos(slope),st=sin(slope),shell=a.tint(base),choc=a.tint(0x5b3623)
  const rex=kind===0,jaw=kind===1,top=rex||kind===2
  const hill=(x,y)=>1/(1+(x*x+y*y)**2)
  function height(x,y){
   const ripple=.0042*sin(39*x+12*y)*cos(28*y)+.0021*cos(31*x-49*y)+.0026*sin(11*x+21*y)
   if(rex)return curveAt(depth,x)+ripple+.026*hill((x-.167)*6,(y-.321)*18)+
    .021*hill((x-.093)*10,(y-.038)*19)-.021*hill((x-.533)*4,(y-.139)*7)
   if(jaw)return curveAt(depth,x)+ripple+.018*hill((x-.317)*4,(y+.311)*11)+.014*hill((x-.093)*6,(y+.206)*14)
   return curveAt(depth,x)+ripple+(top?.037*hill((x-.084)*7,(y-.16)*11):.019*hill((x-.229)*5,(y+.165)*11))
  }
  for(const s of sides){
   const emit=(x,y,z,nx,ny,nz,col,v)=>{
    const d=hypot(nx,ny,nz)||1
    const [u,q,w]=P(x,y,z*s)
    return a.point(u,q,w,(nx*ct-ny*st)/d,(ny*ct+nx*st)/d,nz*s/d,col,v)
   }
   const tri=(i,j,k)=>s>0?a.tri(i,j,k):a.tri(k,j,i)
   const rows=points.map(([x,y,rx,ry,ring])=>{
    const z=height(x,y),d=min(z*.667,thickness*(.941+.12*cos(24*x-9*y)))
    const nx=(height(x-.009,y)-height(x+.009,y))/.018,ny=(height(x,y-.009)-height(x,y+.009))/.018
    const g=1/hypot(nx,ny,1),f=rx*nx*g+ry*ny*g
    const near=ring<0?.119:ring===0?.325:.616
    const age=.757+.117*cos(31*x+22*y)+.129*r()
    const light=(age+ny*g*.13+(ring>=0?.081:0))*(jaw?.93:1.046)
    const front=emit(x,y,z,nx*g+near*rx,ny*g+near*ry,g*(1.-near*f),shell,light)
    const back=emit(x,y,z-d,-nx*g+near*rx,-ny*g+near*ry,-g,shell,light*.557)
    if(ring<0)return [front,back]
    const lip=min(.013,.285*d)*(ring>0?.82:1)
    const mid=emit(x+lip*rx,y+lip*ry,z-d*.341,rx,ry,.24,shell,light*.863)
    if(k.eco)return [front,mid,back]
    const edge=emit(x+lip*.756*rx,y+lip*.756*ry,z-d*.773,rx,ry,-.39,choc,light*.812)
    return [front,mid,edge,back]
   })
   for(let [i,j,k] of facets){
    const U=points[i],V=points[j],W=points[k]
    if((V[0]-U[0])*(W[1]-U[1])<(V[1]-U[1])*(W[0]-U[0]))[j,k]=[k,j]
    tri(rows[i][0],rows[j][0],rows[k][0])
    tri(rows[i].at(-1),rows[k].at(-1),rows[j].at(-1))
   }
   for(const ring of rings)for(let j=0;j<ring.length;j++){
    const A=rows[ring[j]],B=rows[ring[(j+1)%ring.length]]
    for(let i=0;i<A.length-1;i++){
     tri(A[i],A[i+1],B[i]);tri(B[i],A[i+1],B[i+1])
    }
   }
  }
 }
 // The hard palate and cranial vault follow independent sweeps. Each
 // transverse section has a rounded outer surface and a shaded underside.
 function vault(P,path,n){
  for(const s of sides){
   let previous
   for(const [x,y,r,lift,thick] of path){
    const row=[]
    for(let j=0;j<=n;j++){
     const t=2*j/n-1
     row.push(P(x+.0041*cos(4*j+21*x),y+lift*(1-t*t)+(s-1)*thick*.5,r*t))
    }
    if(previous)for(let j=0;j<n;j++){
     const col=s>0?base:dark
     if(s>0)a.quad(col,previous[j],previous[j+1],row[j+1],row[j])
     else a.quad(col,previous[j],row[j],row[j+1],previous[j+1])
    }
    previous=row
   }
  }
 }
 function enamel(P,h,x,y,z,s,lower,length,width,curve,shade){
   const point=(v,u=0)=>P(x+length*(.094*v-curve*v*v),y+(lower?1:-1)*v*length,s*(z-v*v*length*.087+u))
   if(!k.eco)sweep([point(-.192),point(-.021),point(.086)],
      [width*h*.947,width*h*1.41,width*h*1.112],6,.819,.861,dark)
   const root=lower?0x987857:0xa28763
   sweep([point(-.135),point(.117),point(.426),point(.695),point(.912),point(1)],
     [1.02,.988,.732,.581,.244,.077].map(v=>v*width*h),k.eco?4:6,shade,.739,root)
 }

 function tyrannosaurSkull(P,slope,h,line){
   skullSurface(P,slope,h,rexShield,rexDepth,.048,0)
   skullSurface(P,slope,h,rexDentary,jawDepth,.047,1)
   const upper=[[-.034,.324,.211,.019,.044],[.071,.347,.25,.01,.063],
    [.189,.348,.266,-.051,.054],[.263,.326,.255,-.044,.063],
    [.365,.297,.199,-.024,.047],[.528,.266,.177,-.022,.053],
    [.64,.239,.152,-.013,.063],[.739,.217,.136,-.032,.057],
    [.823,.183,.103,-.02,.044],[.893,.134,.093,-.012,.041],
    [.928,.083,.058,.012,.039],[.945,.009,.057,.02,.042],[.933,-.047,.067,.016,.035]]
   vault(P,upper,7)
   vault(P,[[.347,.042,.161,-.029,.048],[.435,-.002,.166,.017,.041],[.575,-.016,.151,.024,.054],
     [.717,.011,.119,.022,.053],[.817,.029,.109,.022,.042],[.933,.006,.067,.012,.05]],6)
   // Posterior walls of the braincase and the median ridges of the palate.
   line([[-.082,.016,.019],[-.043,.127,0],[.018,.201,0],[.166,.187,0],[.352,.096,0]],
     [.084,.126,.136,.102,.063],9,.693,1.037)
   line([[.101,.301,0],[.303,.276,0],[.513,.23,0],[.772,.198,0],[.922,.094,0]],
     [.061,.048,.047,.04,.033],7,1.02,1.079)
   line([[.85,-.369,-.092],[.881,-.345,-.049],[.894,-.342,0],[.88,-.351,.052],[.852,-.366,.085]],
     [.038,.047,.049,.047,.039],8,.81)
   const edge=[[.36,-.085],[.45,-.102],[.535,-.106],[.722,-.087],[.868,-.064],[.947,-.042]]
   const lower=[[.376,-.259],[.435,-.291],[.574,-.344],[.683,-.353],[.806,-.341],[.899,-.308]]
   for(const s of sides){
    const arc=(ps,ws,n=6,l=1,f=1)=>line(ps.map(([x,y,z])=>[x,y,s*z]),ws,n,l,f)
    // The nasal edge joins the vault through a recessed suture.
    arc([[.283,.306,.231],[.381,.275,.19],[.525,.241,.158],[.646,.217,.144],[.78,.189,.124],[.869,.146,.101],[.932,.072,.057]],
     [.029,.023,.027,.024,.016,.022,.018],7,1,.844)
    // Brow, lacrimal crest, cheek and rear jaw hinge.
    arc([[.103,.327,.217],[.141,.339,.253],[.203,.347,.284],[.234,.341,.268],
      [.283,.31,.244],[.315,.26,.24]],[.047,.041,.046,.043,.022,.031],8,1.16,.835)
    arc([[.349,.309,.22],[.323,.224,.221],[.319,.144,.226],[.291,.045,.259],[.234,-.009,.259]],
     [.022,.025,.024,.018,.014],6,1.158,.62)
    arc([[-.038,-.095,.193],[-.008,-.139,.185],[.028,-.17,.182],[.075,-.15,.176]],
     [.052,.067,.059,.044],8,.948)
    arc([[-.059,-.197,.186],[.038,-.192,.209],[.114,-.19,.208],[.204,-.179,.226],[.316,-.202,.208]],
     [.029,.026,.021,.02,.013],6,1.219,.541)
    arc([[.014,-.244,.204],[.083,-.281,.216],[.177,-.364,.219],[.26,-.409,.232],[.321,-.437,.215]],
     [.017,.016,.025,.018,.009],7,.913,.501)
    arc([[.021,.119,.171],[.143,.099,.119],[.304,.108,.055],[.423,.024,.083],[.62,-.004,.084]],
     [.036,.035,.031,.026,.018],7,.746)
    arc([[.079,-.106,.169],[.151,-.041,.122],[.273,-.023,.084],[.385,-.02,.047],[.583,-.073,.051],[.845,-.046,.047]],
     [.027,.036,.041,.039,.027,.019],6,.917)
    arc([[.216,-.207,.171],[.383,-.27,.141],[.588,-.353,.106],[.729,-.367,.081],[.843,-.342,.064],[.904,-.321,.024]],
     [.037,.029,.023,.027,.032,.018],6,.849)
    // Uneven upper and lower tooth rows wrap across the front. Every tooth
    // is individually rooted. The crown curls back toward the throat.
    const teeth=[.375,.417,.458,.503,.55,.593,.636,.681,.727,.768,.805,.838,.87,.898,.92,.935,.941]
    for(let i=0;i<teeth.length;i++){
      const x=teeth[i],y=curveAt(edge,x),z=i>13?[.064,.044,.023,.008][i-13]:curveAt(rexDepth,x)-.017
      const w=(.0122+.0079*sin((i+.751)/14*PI))*(1.009+r()*.091)
      const l=(.052+.068*sin((i+1.374)/17*PI))*(.877+r()*.193)
      enamel(P,h,x,y,z,s,false,l,w,i<12?.175:.112,.734+r()*.594)
      if(!k.eco&&i<13){
       const d=curveAt(rexDepth,x)
       arc([[x,y+.009,d-.018],[x+.003,y+.024,d],[x-.008,y+.063,d-.007]],
        [w*.889,w*.592,w*.231],5,.821,.713)
      }
      if(i<15){
       const X=x-.016,Y=curveAt(lower,X),Z=i>=11?[.088,.069,.044,.019][i-11]:curveAt(jawDepth,X)-.024
       enamel(P,h,X,Y,Z,s,true,l*.793,w*.826,.132,.731+r()*.537)
      }
    }
   }
 }

 function triceratopsSkull(P,slope,h,line){
   skullSurface(P,slope,h,ceratops,hornDepth,.042,2)
   skullSurface(P,slope,h,hornJaw,hornLowerDepth,.041,3)
   vault(P,[[-.091,.137,.184,.091,.092],[.023,.237,.247,.047,.074],
    [.113,.276,.27,-.013,.053],[.236,.254,.243,.004,.067],
    [.389,.174,.163,.019,.063],[.531,.116,.131,.021,.066],[.713,.094,.119,.018,.053],
    [.844,.018,.076,.013,.061],[.914,-.082,.044,.012,.03]],7)
   line([[.047,.187,0],[.279,.207,.015],[.477,.138,.016],[.673,.096,0],[.813,.038,0]],
    [.12,.106,.086,.091,.058],9,.797,.76)
   line([[.739,.036,0],[.827,.003,0],[.902,-.046,0],[.935,-.123,0],[.928,-.178,0]],
     [.089,.078,.062,.029,.006],9,1.113,.829)
   line([[.774,-.167,-.079],[.801,-.167,-.033],[.811,-.153,0],[.801,-.167,.033],[.774,-.167,.079]],
     [.043,.037,.041,.037,.043],8,1.034)
   line([[.623,.067,0],[.71,.116,.019],[.753,.197,.022],[.779,.277,.03],[.774,.361,.027]],
     [.073,.091,.057,.024,.005],10,1.124)
   for(const s of sides){
    const arc=(ps,ws,n=6,l=1,f=1)=>line(ps.map(([x,y,z])=>[x,y,s*z]),ws,n,l,f)
    arc([[.09,.159,.249],[.169,.255,.257],[.231,.365,.282],[.316,.475,.306],[.443,.591,.338],
      [.599,.675,.378],[.758,.736,.394],[.876,.755,.405]],
      [.082,.114,.103,.082,.061,.041,.026,.004],10,1.079,.891)
    arc([[.016,.151,.226],[.041,.027,.264],[.108,-.078,.286],[.246,-.104,.271],[.369,-.086,.18]],
     [.049,.061,.053,.054,.038],7,.943)
    arc([[.034,.027,.26],[.018,-.061,.289],[-.011,-.165,.356],[-.03,-.192,.354]],
     [.061,.066,.033,.005],7,1.027)
    arc([[.023,.267,.247],[.092,.254,.297],[.197,.229,.289],[.259,.143,.258],[.264,.111,.245]],
     [.064,.056,.043,.038,.018],7,1.053,.69)
    arc([[.15,-.182,.202],[.288,-.146,.166],[.497,-.178,.113],[.699,-.161,.086]],
     [.042,.034,.032,.019],6,.794)
    if(!k.eco)for(let j=0;j<9;j++){
     const x=.308+j*.028,y=-.126-.117*(x-.308),z=curveAt(hornDepth,x)-.019
     arc([[x,y+.027,z],[x-.005,y-.025,z-.008]],[.013,.011],5,1.139)
    }
   }
   // The solid shield returns around the neck in two scalloped layers.
   // A darker back, shallow channels and projecting knobs break the rim.
   const N=k.eco?30:52
   const shield=(q,r,b=0)=>{
    const w=1+(.015*sin(13*q)-.028*cos(5*q)+.013*sin(22*q))*r**4
    const z=.677*r*cos(q)*w,y=.321+.561*r*sin(q)*w
    return P(-.137-.221*r*r-.371*r*sin(q)+.299*z*z+.017*r*sin(q*9)+b,y,z)
   }
   for(const b of [0,-.061]){
    let prev=Array.from({length:N},()=>shield(0,0,b))
    for(const r of [.227,.496,.733,.873,.981]){
     const row=[]
     for(let j=0;j<N;j++)row.push(shield(j*TAU/N,r,b))
     for(let j=0;j<N;j++){
      const m=(j+1)%N,shade=b?0x64442c:base
      if(r===.227)a.quad(shade,prev[j],row[j],row[m])
      else a.quad(shade,prev[j],row[j],row[m],prev[m])
     }
     prev=row
    }
   }
   for(let j=0;j<N;j++){
    const q=j*TAU/N,p=(j+1)*TAU/N
    a.quad(base,shield(q,.981),shield(q,.981,-.061),shield(p,.981,-.061),shield(p,.981))
    sweep([shield(q,.981,-.031),shield(p,.981,-.031)],[.036*h,.039*h],5,.973)
    if(!(j%2))sweep([shield(q,.843,-.017),shield(q,.976),shield(q,1.029,.014)],
      [.018*h,.035*h,.008*h],6,1.186)
    if(j%7===2&&!k.eco)sweep([shield(q-.17,.416,-.008),shield(q-.057,.655,-.01),shield(q,.918,-.004)],
     [.017*h,.013*h,.006*h],5,.98,.581)
   }
 }
 const skull=(c,h=1,angle=0,options={})=>{
   const {kind='sauropod',slope=0}=options
   transform(c[0],c[1],c[2],angle,()=>{
     const P=(x,y,z)=>[h*(x*cos(slope)-y*sin(slope)),h*(y*cos(slope)+x*sin(slope)),z*h]
     const line=(ps,ws,n=6,tone=1,flat=1)=>sweep(ps.map(p=>P(...p)),ws.map(w=>w*h),n,tone,flat)
     const isRex=kind==='rex',bill=kind==='duck',trike=kind==='trike',beast=kind==='elk'||kind==='horse'
     if(isRex&&h>1.044&&!miniature){tyrannosaurSkull(P,slope,h,line);return}
     if(trike){triceratopsSkull(P,slope,h,line);return}
     const gap=isRex?.401:beast?.297:bill?.161:.176
     if(!isRex) {
       vault(P,[[-.031,.169,.206,.037,.056],[.092,.281,.243,.03,.061],[.227,.252,.213,-.016,.04],
        [.401,.196,.173,-.029,.045],[.596,.142,.146,-.012,.045],[.769,.118,.129,.017,.037],
        [.863,.098,.087,.013,.039],[.907,.016,.056,.026,.05]],miniature?3:5)
       line([[.219,.043,0],[.363,.077,0],[.559,.004,0],[.77,-.052,.012],[.884,-.078,.01]],
        [.053,.061,.026,.042,.049],6,.764,1.326)
       line([[.701,-gap,-.117],[.79,-gap+.026,0],[.701,-gap,.117]],[.049,.063,.048],6,.89)
     }
     for(const s of sides){
       const arc=(ps,ws,n=6,tone=1,flat=1)=>line(ps.map(([x,y,z])=>[x,y,s*z]),ws,n,tone,flat)
       // Squamosal, orbit, antorbital fenestra, nasal and premaxillary.
       arc([[0,-.06,.086],[-.092,.203,.196],[.083,.306,.254],[.239,.283,.228],
         [.387,.225,.19],[.691,.131,.141],[.826,.13,.107],[.916,.035,.062],[.932,-.07,.039]],
         [.124,.106,.096,.078,.062,.059,.067,.062,.047],8,1.11,.858)
       arc([[0,-.085,.103],[.179,-.041,.226],[.41,-.061,.19],[.606,-.082,.167],[.823,-.082,.11],[.922,-.069,.041]],
         [.092,.071,.063,.081,.065,.047],7,.981)
       arc([[.102,-.071,.219],[.044,.097,.247],[.094,.269,.251]],[.054,.068,.057])
       arc([[.272,-.046,.218],[.228,.145,.246],[.291,.267,.212]],[.041,.048,.069])
       arc([[.312,-.037,.215],[.397,.158,.198],[.443,.21,.177]],[.029,.052,.061])
       arc([[.451,-.068,.196],[.604,.096,.152],[.659,.157,.147]],[.031,.046,.033])
       arc([[.751,-.059,.127],[.746,.117,.126]],[.053,.036])
       if(isRex){
         // Broad, joined dentary and a heavy maxilla. Leave the orbit,
         // antorbital window and lower angular recess open between plates.
         const plate=(col,...rows)=>a.quad(col,...rows.map(([x,y,z])=>P(x,y,z*s)))
         plate(base,[.333,-.087,.207],[.581,-.124,.182],[.616,.012,.173],[.372,.028,.217])
         plate(base,[.598,-.126,.179],[.846,-.116,.118],[.866,-.003,.093],[.571,.023,.192])
         plate(base,[.541,-.017,.194],[.768,.017,.14],[.727,.139,.147],[.641,.109,.159])
         plate(base,[.069,-.134,.197],[.397,-.087,.216],[.322,.032,.225],[.118,.026,.244])
         plate(base,[-.087,.122,.201],[.114,.225,.265],[.121,.342,.252],[-.098,.293,.236])
         plate(base,[.284,-.043,.207],[.352,-.037,.221],[.464,.192,.197],[.295,.264,.21])
         plate(base,[.141,-.301,.204],[.353,-.364,.214],[.4,-.308,.208],[.243,-.203,.219])
         plate(base,[.248,-.368,.202],[.631,-.464,.152],[.724,-.36,.138],[.452,-.293,.183])
         plate(base,[.559,-.436,.163],[.772,-.443,.114],[.883,-.353,.049],[.732,-.343,.14])
         arc([[-.108,.071,.209],[-.063,.317,.257],[.114,.341,.247],[.153,.31,.246]],[.039,.063,.059,.038])
         arc([[.151,.257,.261],[.266,.349,.25],[.349,.287,.201]],[.032,.058,.046])
         arc([[-.038,-.03,.136],[.035,.157,.085],[.244,.211,.044]],[.097,.047,.03])
         arc([[.328,-.077,.189],[.398,.094,.197],[.584,.142,.155],[.738,.098,.12]],[.033,.031,.032,.047],5)
       }
       if(!isRex){
         // Tapered cheek, squamosal flange and medially flared dental shelf.
         arc([[.066,-.118,.155],[.153,-.094,.209],[.318,-.081,.213],[.448,-.085,.191]],
           [.067,.091,.053,.049],6,.892,.51)
         arc([[.456,-.077,.18],[.593,-.046,.161],[.691,-.027,.157],[.751,-.015,.124]],
           [.055,.071,.083,.051],7,1.007,.631)
         arc([[.088,-.196,.211],[.23,-.712*gap-.07,.208],[.401,-.801*gap,.189],[.723,-gap+.026,.14]],
           [.061,.088,.051,.04],6,.871,.55)
         arc([[.058,.196,.226],[.136,.279,.249],[.221,.264,.227],[.241,.174,.24]],
           [.054,.063,.059,.034],6,.996,.799)
       }
       // Lower jaw has separate dentary, angular and articular elements.
       arc([[.012,-.109,.131],[.029,-.228,.206],[.219,-.315*gap/.401-.061,.215],[.426,-.901*gap,.174],
         [.707,-gap-.017,.124],[.838,-gap+.014,.074],[.883,-gap+.062,.021]],
         [.069,.068,.051,.044,.057,.072,.053],7,1.039)
       arc([[.036,-.111,.166],[.233,-gap*.571,.196],[.413,-gap*.733,.183],[.615,-gap*.943,.153]],
         [.061,.041,.032,.037],6,1.05)
       if(!beast&&!bill){
         const count=miniature?5:isRex?14:8
         for(let i=0;i<count;i++){
           const x=.384+i*.503/(count-1),Z=(.189-(x-.381)*.228)*s
           const len=isRex?.056+.064*sin((i+.661)*PI/count):.057
           const tooth=(A,B,C)=>sweep([A,B,C],[h*.017,h*.014,h*.0018],4,1,.754,ivory)
           tooth(P(x,-.102,Z),P(x+.003,-.111-.397*len,Z+.001*s),P(x-.017,-.111-len,Z-.009*s))
           if(isRex&&i<count-1){
             const y=-gap*(.744+.523*(x-.382))+.017
             tooth(P(x-.008,y,Z*.933),P(x-.011,y+.312*len,Z*.923),P(x-.035,y+.917*len,Z*.897))
           }
         }
       }
       if(beast){
         arc([[.403,-.101,.177],[.513,-.217,.176],[.859,-.257,.083]],[.071,.068,.086])
       }
       if(bill){
         arc([[.714,.123,.051],[1.019,-.008,.139],[1.12,-.084,.105],[1.098,-.091,.035]],[.066,.058,.038,.022])
         arc([[.727,-.17,.143],[1.041,-.165,.115],[1.122,-.134,.016]],[.069,.061,.027])
       }
     }
     if(isRex){
       for(const [x,y,z,X,Y,Z] of [[-.065,.236,.212,.123,.326,.231],[.122,.326,.231,.316,.258,.222],
         [.315,.257,.221,.617,.154,.145],[.616,.154,.145,.763,.141,.118],[.765,.141,.117,.909,.039,.062]])
         a.quad(base,P(x,y,-z),P(x,y,z),P(X,Y,Z),P(X,Y,-Z))
       line([[.349,.243,0],[.636,.137,0],[.844,.104,0]],[.052,.059,.056],7)
       line([[.778,-.394,-.114],[.855,-.382,0],[.778,-.394,.115]],[.071,.087,.072],6)
     }
     if(bill){
       const shell=[]
       for(let i=0;i<15;i++){
         const q=i*TAU/15
         shell.push(P(.072+.397*cos(q),.282+.343*sin(q),-.08))
       }
       for(const s of sides){
         for(let i=0;i<shell.length;i++)a.quad(base,P(.072,.29,.18*s),shell[i],shell[(i+1)%shell.length])
       }
     }
     line([[0,.099,-.218],[.059,.248,0],[0,.099,.218]],[.081,.149,.081])
     line([[.853,.053,-.109],[.903,.032,0],[.853,.053,.109]],[.042,.062,.042])
   })
 }
 return {a,b,sweep,sliver,bone,limb,column,ribs,hips,shoulder,skull,mount,bar,transform,r,finish(){a.done();b.done()}}
}

function tyrannosaur(q,row){
 const {mount,column,ribs,skull,hips,shoulder,sweep,bone,limb,bar,a}=q
 mount(row,-PI/2,()=>{
   const spine=[[-6.708,2.985,.431],[-5.613,2.865,.333],[-3.68,2.811,.026],[-2.2,2.926,-.145],[-.976,3.135,-.077],
     [0,3.193,0],[1.039,3.382,0],[2.414,3.252,0],[2.931,3.233,.038],[3.367,3.663,.031],[3.702,3.969,.061],[4.125,4.023,.123]]
   column(spine,[0,5,8,11],[38,16,10],[.025,.167,.146,.097],[0,1,2])
   ribs([[.109,3.188,0],[1.162,3.393,0],[2.413,3.254,0],[2.893,3.242,.054]],14,.741,1.614,.048,.883)
   skull(spine.at(-1),1.414,-.168,{kind:'rex',slope:-.118})
   bar(-2.528,2.838,-.124,0,.043);bar(2.367,2.946,.037,0,.049)
   bar(-.371,3.136,0,0,.067)
   for(const s of sides){
     hips(-.113,3.086,.504,1.218,s)
     shoulder(2.408,2.918,.634,.995,s)
     sweep([[.111,3.08,s*.467],[.194,2.215,s*.29],[.576,1.938,s*.196],[.814,2.038,s*.167]],
       [.149,.079,.158,.087],6,.883,.741)
     const hip=[.006,3.013,.535*s],knee=[1.142+s*.339,1.938+s*.222,.624*s]
     const ankle=[.358+s*.484,.874+s*.071,.671*s],foot=[.591+s*.474,.153,.703*s]
     limb(hip,knee,ankle,foot,.216)
     for(let j=-1;j<=1;j++){
       const a=[foot[0]+.257,.093,foot[2]+j*.13],b=[foot[0]+.496-.094*abs(j),.054,foot[2]+j*.234]
       bone(shift(foot,0,0,.088*j),a,.073,5)
       bone(a,b,.062,5)
       sweep([b,shift(b,.074,.061,.028*j),shift(b,.179,.034,.044*j),shift(b,.218,-.049,.055*j)],[.052,.059,.034,.008],6,1.194)
     }
     const A=[2.639,2.811,.715*s],B=[2.53,2.318,.789*s],D=[2.911,2.25,.856*s]
     bone(A,B,.095);bone(B,D,.051);bone(shift(B,.043,.072,.019),shift(D,-.012,.068,.031),.035)
     for(let j=0;j<2;j++){
       const toe=shift(D,.172,-.073,.116*(j-.44))
       bone(D,toe,.028,5)
       sweep([toe,shift(toe,.056,-.022,.024),shift(toe,.059,-.081,.026),shift(toe,.016,-.142,.022)],[.031,.032,.026,.006],5,1.156)
     }
     for(let j=0;j<10;j++){
       const x=.764+.157*j
       sweep([[x,2.038+s*.013,.331*s],[x+.131,1.858,.191*s],[x+.201,1.841,0]],[.024,.022,.019],4,.911)
     }
   }
 },-.07,-.712,0x9c7155)
}
function sauropod(q,row,giant){
 const {mount,column,ribs,skull,hips,shoulder,sweep,bone,sliver,limb,bar}=q
 mount(row,giant?-PI/2:PI/2,()=>{
   const p=giant?[[-12.727,2.486,-4.741],[-11.695,2.623,-2.47],[-9.083,2.981,-1.248],[-6.997,3.17,-0.323],[-4.227,3.793,0.11],[-2.05,4.02,0],[0.184,4.211,0],[2.398,4.461,0.31],[5.21,4.681,1.292],[7.871,4.239,1.823],[10.036,4.202,1.018],[12.427,4.377,-0.116],[14.739,4.511,-1.427],[16.684,4.518,-2.42],[18.751,4.581,-3.685],[19.52,4.449,-4.319]]:
     [[-12.425,3.987,.417],[-11.294,3.43,.418],[-9.545,2.822,.286],[-7.437,2.501,.031],[-5.195,2.724,-.248],[-3.297,3.059,-.121],[-1.991,3.283,0],[-.518,3.489,.032],[1.978,3.176,0],[2.485,3.151,-.15],[3.728,3.326,-.341],[5.593,3.621,-.312],[7.166,4.111,.127],[8.679,4.369,.262]]
   const L=giant?5:6,P=p[L],Q=p[L+2],W=giant?1.152:.929
   column(p,[0,L,L+2,p.length-1],giant?[47,17,21]:[53,16,16],giant?[.034,.238,.205,.093]:[.023,.204,.167,.072],[0,1,2])
   ribs(p.slice(L,L+3),giant?16:14,giant?1.436:1.188,giant?2.623:1.953,giant?.086:.068,.432)
   skull(p.at(-1),giant?.907:.729,giant?.468:-.117,{slope:giant?-.062:-.163})
   for(let s of sides){
     hips(P[0],P[1]-.073,W*.741,W*1.441,s)
     shoulder(Q[0]-.319,Q[1]-.393,W*1.031,1.424*W,s)
     for(const back of [true,false]){
       const X=back?P[0]:Q[0],Y=back?P[1]-.142:Q[1]-.621,Z=back?P[2]:Q[2]
       const u=back?s*.274:s*-.192,w=W*(back?.269:.213)
       const hip=[X,Y,Z+s*W*.792],knee=[X+u+(back?.436:-.268),Y*.553,Z+W*s*.938]
       const ankle=[X+1.16*u,.607*W,Z+W*s*1.036],foot=[ankle[0]+.13*W,.316*W,ankle[2]]
       limb(hip,knee,ankle,foot,w)
       for(let j=0;j<5;j++){
         const a=(j-2)*.739
         const heel=shift(foot,.106*cos(a),-.013,.178*sin(a)),pad=shift(foot,.346*W*cos(a),-.239*W,.365*W*sin(a))
         bone(heel,pad,.078*W,5)
         sliver(pad,shift(pad,.164*W*cos(a),-.041*W,.103*W*sin(a)),.078*W,.022*W,5)
       }
     }
   }
   for(const j of [L-2,L,L+2]){
     const [x,y,z]=p[j]
     if(abs(x)>row[3]/2-.037)continue
     bar(x,y-.013,z,0,.047)
   }
 },0,0,giant?0xb5895c:0x80543a)
}
function runner(q,row){
 const {mount,column,ribs,hips,shoulder,skull,limb,bar,bone,sweep,transform}=q
 mount(row,PI/2,()=>{
   for(const s of sides){
     transform(s*1.034,0,s*.442,-s*.576+(s===1?0:PI),()=>{
       const p=[[-1.112,.778,.03],[-.827,.72,0],[-.456,.759,0],[-.06,.866,.027],[.379,.901,.017],[.542,1.093,.042],[.721,1.122,.072]]
       column(p,[0,3,4,6],[14,6,4],[.009,.043,.038,.019],[0,1,2])
       ribs(p.slice(3,5),7,.167,.331,.016,.12)
       skull(p.at(-1),.292,-.071,{kind:'rex',slope:-.171})
       bar(0,.866,0,0,.021)
       for(let v of sides){
         hips(-.046,.851,.113,.246,v)
         const a=[.053,.814,v*.116],b=[.268+v*.063,.575,v*.143],c=[-.027+v*.116,.307,v*.139]
         const d=[c[0]+.088,.063+(v+1)*.065,c[2]]
         limb(a,b,c,d,.047)
         for(let j=-1;j<=1;j++){
           const u=shift(d,.127,-.039,j*.057)
           bone(d,u,.022,4)
           sweep([u,shift(u,.043,.043,0),shift(u,.089,-.006,0),shift(u,.09,-.033,0)],[.016,.019,.013,.003],4)
         }
         const h=shift(d,.087,.12,-.024*v)
         sweep([d,h,shift(h,.074,.014,0),shift(h,.096,-.076,0)],[.027,.024,.018,.004],5,1.33)
         shoulder(.349,.84,.143,.207,v)
         const e=[.426,.752,.14*v],f=[.372,.612,.244*v],g=[.583,.673,.262*v]
         bone(e,f,.026);bone(f,g,.021);bone(shift(f,0,.035,0),shift(g,0,.022,0),.014,4)
         for(let j=-1;j<=1;j++)sweep([g,shift(g,.117,-.032,j*.038),shift(g,.133,-.137,j*.048)],[.017,.015,.003],4)
       }
     })
   }
 },0,0,0x775339)
}
function ornithischian(q,row,kind){
 const {a,mount,column,ribs,hips,shoulder,skull,limb,bar,bone,sliver,sweep,crest}=q
 const stego=kind==='stego',trike=kind==='trike'
 const p=trike?
   [[-4.311,1.485,.19],[-3.513,1.726,.153],[-2.18,2.091,.029],[-1.148,2.331,0],[-.584,2.412,.01],[.463,2.361,0],[1.519,2.177,0],[1.881,2.035,.026],[2.203,1.735,.046]]:
   stego?[[-4.511,1.131,.271],[-3.641,1.431,.164],[-2.921,1.824,.069],[-1.884,2.147,0],[-1.269,2.346,0],[-.195,2.511,.023],[.891,2.151,.022],[1.639,1.571,.051],[2.539,1.035,-.047],[3.157,.921,-.062]]:
   [[-5.099,1.424,-.335],[-4.198,1.534,-.194],[-3.096,1.733,-.052],[-1.943,2.085,0],[-.962,2.37,0],[.127,2.469,0],[1.331,2.491,.028],[2.096,2.668,.164],[2.588,3.207,.045],[3.064,3.581,.088]]
 mount(row,stego?PI:0,()=>{
   const path=column(p,[0,4,6,p.length-1],[27,14,9],[.022,.143,.105,.057],[0,1,2])
   ribs(p.slice(4,8),14,stego?.847:trike?.862:.686,stego?1.586:trike?1.473:1.326,.057,.44)
   skull(p.at(-1),trike?1.678:stego?.554:1.006,trike?-.133:.139,{kind:stego?'sauropod':kind,slope:trike?-.514:stego?-.454:-.343})
   for(const s of sides){
     const [x,y]=p[4]
     hips(x,y-.067,.527,.921,s)
     shoulder(p[6][0],p[6][1]-.315,.644,.967,s)
     for(const rear of [true,false]){
       const X=rear?x:p[6][0]+.231,Y=rear?y-.173:p[6][1]-.521
       const z=s*(rear?.558:.664),w=rear?.156:trike?.127:.094
       const hip=[X,Y,z],knee=[X+(rear?.231:-.283)+s*.217,Y*.588,z*1.19]
       const ankle=[X+s*.288,.479,z*1.076],toe=[ankle[0]+.11,.163,ankle[2]]
       if(kind==='duck'&&!rear){
         knee[1]=1.328;ankle[1]=1.236;ankle[0]+=.39;toe[0]+=.587;toe[1]=.784
       }
       limb(hip,knee,ankle,toe,w)
       for(let j=-1;j<=1;j++){
         const pad=shift(toe,.156,-.093,.105*j)
         bone(toe,pad,.052,4);sliver(pad,shift(pad,.114,-.043,.024*j),.054,.021,5)
       }
     }
   }
   bar(-1.212,2.044,0,0,.039);bar(1.102,p[6][1]-.182,0,0,.037)
   if(stego){
     for(let j=0;j<17;j++){
       const t=.17+.763*j/16,v=path.getPoint(t),s=j%2?1:-1
       const w=.244+.61*sin(j/16*PI)
       const cx=v.x,cy=v.y+.148,cz=v.z+s*.084
       const p=(x,y)=>[cx+w*x,cy+w*y,cz+.184*s*w*y]
       const outline=[p(-.394,.144),p(-.311,.648),p(-.116,.991),p(.051,.996),p(.462,.35),p(.417,.13),p(.076,-.103),p(-.196,-.072)]
       for(let i=0;i<outline.length;i++)for(let e of sides){
         const f=outline[i],n=outline[(i+1)%outline.length]
         a.quad(0x986c49,[cx,cy+.329*w,cz+.085*e+.073*s*w],f,n)
       }
       for(let i=0;i<outline.length;i++)sliver(outline[i],outline[(i+1)%outline.length],.018,.017,4,1.11)
     }
     for(let s of sides)for(let j=0;j<2;j++){
       const o=path.getPoint(.018+j*.048).toArray()
       sliver(o,shift(o,-.337,.633,s*.493),.093,.004,8,1.27)
     }
   }
 },0,0,stego?0x785035:trike?0x784832:0x715139)
}


function proboscidean(q,row,mastodon=false){
 const {a,b,mount,column,ribs,hips,shoulder,skull,limb,bar,bone,sliver,sweep,transform}=q
 const ratio=mastodon?.882:1
 mount(row,mastodon?-PI/2:PI/2,()=>{
   const P=(x,y,z=0)=>[x*ratio,y*ratio,z*ratio]
   const p=[P(-2.619,.837),P(-2.367,1.516),P(-2.203,2.387),P(-1.911,2.834),P(-1.315,3.018),P(-.272,3.14),P(.456,3.267),P(1.022,3.235),P(1.337,3.199)]
   column(p,[0,3,6,8],[17,20,7],[.016,.134,.151,.119],[0,1,2])
   ribs(p.slice(3,8),18,.972*ratio,1.864*ratio,.073*ratio,.714)
   for(const s of sides){
     hips(-1.91*ratio,2.667*ratio,.594*ratio,1.176*ratio,s)
     shoulder(.443*ratio,2.821*ratio,.843*ratio,1.241*ratio,s)
     sweep([P(-.793,3.106,.325*s),P(.177,2.966,.797*s),P(.684,2.361,.76*s)],[.077,.351,.193],7,1.094,.354)
     for(const rear of [true,false]){
       const x=rear?-1.754:.622,w=rear?.207:.186,f=rear?.23:-.182,Y=rear?2.523:2.332
       const A=P(x,Y,s*.612),B=P(x+f*(1+s*.51),Y*.534,.714*s)
       const C=P(x+s*.293,.422,.724*s),D=P(x+.133+s*.293,.233,.763*s)
       limb(A,B,C,D,w*ratio)
       for(let j=-2;j<=2;j++){
         const Q=shift(D,.137-.039*abs(j),-.146,j*.107)
         bone(D,Q,.063,5);sliver(Q,shift(Q,.11,-.047,j*.036),.06,.043,5)
       }
     }
     sweep([P(1.396,3.22,.291*s),P(1.495,3.696,.382*s),P(1.771,3.733,.406*s),P(2.09,3.523,.311*s),
       P(2.292,3.094,.298*s),P(2.476,2.73,.335*s)],[.17,.286,.251,.198,.219,.15],8,.949,.79)
     sweep([P(1.557,3.029,.235*s),P(1.941,2.879,.343*s),P(2.125,2.742,.246*s),P(2.305,2.522,.003*s)],
       [.164,.163,.124,.129],7,.955)
     sweep([P(1.642,3.571,.28*s),P(1.473,3.218,.445*s),P(1.738,3.002,.474*s),P(2.222,3.116,.303*s)],
       [.093,.104,.073,.11],6,.967)
     sweep([P(1.532,2.974,.364*s),P(1.581,2.448,.311*s),P(1.841,2.24,.226*s),P(2.195,2.277,.017*s)],
       [.12,.189,.131,.081],7,.98)
     sweep([P(1.414,3.402,.176*s),P(1.744,3.72,0),P(2.153,3.364,.041*s)],[.214,.286,.133],9)
     // Each tusk exits its own alveolus. The mammoth bows down then
     // curls back inward, while the mastodon has an open, flatter arc.
     const tusk=mastodon?
       [P(2.221,2.943,.283*s),P(2.508,2.59,.351*s),P(2.831,2.365,.472*s),P(3.203,2.273,.641*s),
        P(3.667,2.311,.814*s),P(4.025,2.449,.848*s),P(4.367,2.793,.867*s),P(4.53,3.033,.867*s)]:
       [P(2.266,3.013,.291*s),P(2.497,2.694,.344*s),P(2.786,2.371,.552*s),P(3.233,2.146,.803*s),
        P(3.724,2.089,.967*s),P(4.239,2.244,.894*s),P(4.581,2.639,.548*s),P(4.855,3.12,.181*s)]
     const path=kCurve(tusk)
     const pts=[],widths=[]
     for(let i=0;i<=18;i++){
       const t=i/18
       pts.push(path(t));widths.push(.138*pow(1-t,.716)+.009)
     }
     sweep(pts,widths,9,1.071,.907,0xa27b54)
   }
   // High vaulted braincase, nasal ledge and corrugated chewing surfaces.
   sweep([P(1.267,3.19),P(1.54,3.577),P(1.841,3.619),P(2.036,3.553),P(2.181,3.397)],
    [.267,.334,.338,.267,.123],12,.917,[1.203,1.277,1.183,1.043,.828])
   sweep([P(1.431,3.071),P(1.727,3.019),P(1.931,2.875),P(2.058,2.796)],
    [.223,.196,.164,.137],9,.815,1.42)
   for(const s of sides){
    sweep([P(1.581,3.517,.394*s),P(1.715,3.462,.49*s),P(1.836,3.323,.491*s),
     P(1.774,3.157,.484*s),P(1.564,3.096,.42*s)],
     [.071,.078,.049,.05,.072],7,.899)
    for(let j=0;j<8;j++){
     const x=1.664+.037*j,y=2.422-.048*sin(j*.348)
     sweep([P(x,y,s*.196),P(x+.009,y+.023,s*.286),P(x,y+.003,s*.349)],
      [.021,.034,.019],5,1.151,.889,0x9b7756)
    }
   }
   bar(.667*ratio,3.088*ratio,0,0,.047);bar(-1.748*ratio,2.687*ratio,0,0,.059)
 },0,mastodon?-.711:.541,mastodon?0x634637:0x795238)
}
function kCurve(p){
 return t=>{
   const v=t*(p.length-1),i=floor(v),u=v-i
   const A=p[max(0,i-1)],B=p[i],C=p[min(i+1,p.length-1)],D=p[min(i+2,p.length-1)]
   return [0,1,2].map(j=>.5*(2*B[j]+(C[j]-A[j])*u+(2*A[j]-5*B[j]+4*C[j]-D[j])*u*u+
     (-A[j]+3*B[j]-3*C[j]+D[j])*u*u*u))
 }
}
function mammal(q,scale,kind,pose=0){
 const {a,b,column,ribs,hips,shoulder,skull,limb,bar,bone,sliver,sweep,transform}=q
 const ungulate=kind==='elk'||kind==='horse',cat=kind==='cat',elk=kind==='elk'
 const Y=scale,leg=ungulate?1:cat?.617:.756
 const P=(x,y,z=0)=>[x*scale,(y+leg-1)*scale,z*scale]
 const p=[P(-1.111,1.085),P(-.753,1.374),P(-.373,1.341),P(.127,1.341),P(.514,1.394),
   P(.724,ungulate?1.562:1.341),P(.929,ungulate?1.916+pose:1.39+pose)]
 column(p,[0,1,4,6],[4,10,5],[.019*Y,.069*Y,.079*Y,.044*Y],[0,1,2])
 ribs(p.slice(1,5),9,.298*Y,.719*Y,.028*Y,.261*Y)
 skull(p.at(-1),(ungulate?.573:cat?.314:.435)*Y,.009,{kind:ungulate?'horse':'sauropod',slope:ungulate?-.541:-.141})
 bar(-.558*Y,p[1][1],0,0,.023)
 for(const s of sides){
   hips(-.696*Y,p[1][1]-.073*Y,.217*Y,.381*Y,s)
   shoulder(.457*Y,p[4][1]-.101*Y,.265*Y,.437*Y,s)
   for(const hind of [true,false]){
     const X=hind?-.691:.476,W=hind?.083:.064,f=s*(hind?.114:-.137)
     const hip=P(X,1.233,.241*s),knee=[(X+f+(hind?.24:-.206))*Y,hip[1]*.646,.275*Y*s]
     const ankle=[(X+f*1.611+(hind?-.093:.067))*Y,hip[1]*.398,.262*Y*s]
     const toe=[ankle[0]+f*Y,.111*Y,.273*s*Y]
     limb(hip,knee,ankle,toe,W*Y,true)
     if(cat)for(let i=-1;i<=1;i++)bone(toe,shift(toe,.097*Y,-.076*Y,i*.046*Y),.028*Y,4)
   }
   if(cat)sliver(P(1.124,1.329+pose,.056*s),P(1.142,1.109+pose,.048*s),.023*Y,.003,5,1.36,ivory)
   if(elk){
     const A=P(.991,1.967+pose,.141*s),B=P(.826,2.186+pose,.364*s),
      C=P(.623,2.337+pose,.774*s),D=P(.531,2.503+pose,1.018*s)
     sweep([A,B,C,D],[.061,.077,.129,.038],7,1.385,1.204)
     for(let i=0;i<7;i++){
       const t=i/6,X=mix(B,D,t)
       const tip=shift(X,.082+.127*t,.197+.377*sin(t*2.795),s*(.137+t*.151))
       sweep([X,mix(X,tip,.486),tip],[.066,.044,.007],5,1.583)
     }
     sliver(B,shift(B,.419,.154,.103*s),.043,.006,6,1.484)
   }
 }
}
function mammalIsland(q,row,part){
 q.mount(row,0,()=>{
   const subjects=[[-5.678,-.125,1.383,'bear',PI/2],[-3.457,.577,.983,'horse',PI/2],
    [-1.421,-.485,1.173,'cat',1.273],[.419,.134,.729,'boar',PI/2],[2.331,.33,1.517,'bear',1.294],
    [4.483,-.114,.738,'cat',1.964],[5.884,.604,.548,'horse',1.574]]
   for(const [x,z,Y,kind,ry] of subjects.slice(part*2,part*2+2)){
     q.transform(x,0,z,ry,()=>mammal(q,Y,kind))
   }
   if(part!==3)return
   // Wire silhouette over the small specimens.
   for(const [x,y,z,w] of [[-3.449,2.862,.614,2.663],[3.474,3.624,.637,3.458]]){
     const p=[[x-w,1.563,z],[x-w*.843,y-.591,z],[x-w*.597,y+.051,z],[x-w*.212,y,z],
       [x+w*.146,y+.014,z],[x+w*.507,y-.287,z],[x+w*.938,y-.461,z],[x+w,y-1.086,z]]
     for(let j=1;j<p.length;j++)q.b.bar(p[j-1],p[j],.021,iron)
     for(const t of [-.517,.438]){
       q.b.bar([x+w*t,y-.189,z],[x+w*t,.041,z],.018,iron)
       q.b.bar([x+w*t+.277,y-.238,z],[x+w*t+.277,.044,z],.016,iron)
     }
   }
 },0,0,0x895e40)
}
function horses(q,row,part){
 q.mount(row,-PI/2,()=>{
   const subjects=[[-4.473,.381],[-2.863,.493],[-.744,.687],[1.479,.853],[4.116,1.108]]
   for(const [x,t] of subjects.slice(part*2,part*2+2)){
     q.transform(x,0,0,-.479,()=>mammal(q,t,'horse',.103*sin(x)))
   }
 })
}
function elk(q,row){
 q.mount(row,-PI/2,()=>mammal(q,1.548,'elk',.067),0,-.148,0x845331)
}

// A compact, memory-only atlas records the silhouette of each mount
// on its own display. It follows the sculpted joints and toes. Higher
// bones throw wider penumbras. No extra light or shadow pass.
function shadows(k,m,paint,rows){
 const T=k.T,N=1024,size=N/4
 let ctx,mat=m.displayShadow
 if(!mat){
   const map=k.tex(N,N,c=>{ctx=c})
   mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.617,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
   mat.name='AMNH • mount shadows';mat.userData.fossilLayer=1;mat.userData.noShadow=true
 }
 function hook(row,a){
   if(!ctx)return null
   const i=rows.indexOf(row),ox=(i%4+.5)*size,oy=(floor(i/4)+.5)*size
   const [x,z,w,d]=row,W=(size-8)/w,H=(size-8)/d
   ctx.setTransform(W,0,0,H,ox-W*x,oy-H*z);ctx.lineCap=ctx.lineJoin='round'
   const point=p=>{
     const [X,Y,Z]=a.loc(...p),h=Y-row[6]
     return [X-.108*h,Z-.126*h,h]
   }
   return (path,widths)=>{
     const coords=path.map(point),[X,Z,h]=coords[0]
     if(abs(X-x)>w*.5+.456||abs(Z-z)>d*.5+.456)return
     const width=widths[0]*1.711,alpha=.129/(1+.883*h)
     ctx.save()
     ctx.beginPath();ctx.rect(x-w*.5,z-d*.5,w,d);ctx.clip()
     ctx.beginPath();ctx.moveTo(X,Z)
     for(let j=1;j<coords.length;j++)ctx.lineTo(coords[j][0],coords[j][1])
     ctx.strokeStyle='rgba(23,16,12,'+alpha+')'
     ctx.lineWidth=width+.515*h;ctx.stroke()
     ctx.strokeStyle='rgba(30,21,14,'+(alpha*1.732)+')'
     ctx.lineWidth=width+.146*h;ctx.stroke()
     ctx.restore()
   }
 }
 function done(){
   if(ctx){
     ctx.resetTransform()
     mat.map.needsUpdate=true
     m.displayShadow=mat
   }
   const a=paint(k,mat)
   for(const [i,row] of rows.entries()){
     const [x,z,w,d,code]=row,ox=(i%4+.5)*size,oy=(floor(i/4)+.5)*size
     const pt=(u,v)=>[x+w*u,row[6]+.003,z+d*v,(ox+(size-8)*u)/N,1-(oy+(size-8)*v)/N]
     if(code===28){
       const p=j=>pt(.494*cos(j*TAU/38),.496*sin(j*TAU/38))
       for(let j=0;j<38;j++)a.quad(0xffffff,pt(0,0),p(j+1),p(j))
     }else a.quad(0xffffff,pt(-.499,-.499),pt(-.499,.499),pt(.499,.499),pt(.499,-.499))
   }
   a.done()
 }
 return {hook,done}
}


function reptile(q,dimetrodon=false){
 const {a,column,ribs,bone,limb,skull,sweep,bar,sliver}=q
 const p=dimetrodon?[[-1.566,.418,.057],[-1.243,.497,.042],[-.846,.511,.017],[-.569,.527,.009],[-.396,.537,.003],
   [.132,.572,0],[.594,.561,0],[.754,.537,.076],[.946,.51,.13]]:
   [[-1.496,.795,-.268],[-1.217,.804,-.145],[-.849,.852,-.051],[-.496,.896,-.029],[-.24,.917,-.026],
    [.052,.97,0],[.473,.989,0],[.594,1.252,.097],[.865,1.394,.135]]
 const path=column(p,[0,4,6,8],[14,9,6],[.009,.043,.04,.021],[0,1,2])
 ribs(p.slice(4,7),9,dimetrodon?.231:.173,dimetrodon?.336:.429,.014,.189)
 skull(p.at(-1),dimetrodon?.471:.409,-.087,{kind:'rex',slope:-.216})
 for(const s of sides){
   const x=p[4][0],z=.143*s
   for(let k=0;k<2;k++){
     const A=[k?p[6][0]:x,p[k?6:4][1]-.059,z],B=[A[0]+(k?-.077:.164),A[1]*.59,s*(dimetrodon?.431:.17)]
     const C=[A[0]+(k?.052:-.146)+s*.066,A[1]*.319,s*(dimetrodon?.539:.188)]
     const D=[C[0]+.074,dimetrodon||!k?.053:.224,C[2]]
     limb(A,B,C,D,.048)
     for(let j=-1;j<=1;j++)sliver(D,shift(D,.143,-.036,j*.039),.016,.004,4)
   }
 }
 if(dimetrodon){
   let old
   for(let j=0;j<23;j++){
     const t=j/22,o=path.getPoint(.347+.484*t).toArray()
     const tip=shift(o,.153*(t-.5),.243+.816*pow(sin(t*PI),.694),.036*sin(t*4.21))
     sliver(o,tip,.021,.008,4,1.316)
     if(old)sliver(old,tip,.011,.01,3,.874)
     old=tip
   }
 }
 bar(-.367,p[4][1],0,0,.015)
 bar(.392,p[6][1],0,0,.015)
}
function armored(q,glypto){
 const {a,skull,bar,bone,limb,sweep}=q
 const L=glypto?.986:.686,W=glypto?.71:.477,H=glypto?.787:.334,Y=glypto?.481:.391
 const n=glypto?21:16,m=glypto?7:4
 const p=(i,j,w)=>{
   const u=(i+.244*(j%2))*TAU/n,v=min(1,j/m)*PI*.497,r=cos(v)
   return [L*cos(u)*r*w,Y+H*sin(v)*w,W*sin(u)*r*w]
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const c=p(i+.5,j+.5,1+.066*q.r()),A=p(i,j,1),B=p(i,j+1,1),C=p(i+1,j+1,1),D=p(i+1,j,1)
   const col=[0x785741,0x976d49,0x795035,0x8a6951][floor(q.r()*4)]
   a.quad(col,c,A,B);a.quad(col,c,B,C);a.quad(col,c,C,D);a.quad(col,c,D,A)
 }
 skull([L-.051,Y-.066,0],glypto?.456:.233,.047,{slope:-.346})
 for(let s of sides)for(let v of sides){
   const X=v*L*.656
   limb([X,Y+.02,s*W*.56],[X-v*.027,Y*.576,W*s*.782],[X-.037,.165,s*W*.959],[X+.102,.067,s*W],glypto?.082:.039)
 }
 if(glypto){
   sweep([[-.746,.459,.079],[-1.107,.281,.099],[-1.497,.196,.188],[-1.841,.197,.456]], [.175,.131,.109,.049],8,.874)
   for(let i=0;i<7;i++)a.oval(-1.007-i*.1,.252,.081+i*.037,.066,.106,.173,0x76503a,6,4)
 }
}
function nest(q){
 const {a,skull,sweep,bone,column,ribs}=q
 a.oval(0,.051,0,1.372,.168,1.148,0x927658,15,5)
 for(let j=0;j<19;j++){
   const t=TAU*j/19
   const o=[.83*cos(t),.174,.746*sin(t)]
   a.group(...o,-t,()=>a.oval(0,0,0,.196,.087,.089,0xb8a482,7,4))
 }
 column([[-.321,.278,-.753],[-.309,.489,-.419],[-.059,.547,-.019],[.396,.489,.143],[.429,.366,.57]],
   [0,1,3,4],[6,8,5],[.022,.044,.047,.026],[0,1,2])
 ribs([[-.253,.498,-.316],[-.018,.558,0],[.384,.489,.117]],8,.335,.301,.018,.195)
 skull([.395,.397,.531],.263,-.515,{kind:'sauropod'})
 for(const s of sides){
   const A=[-.134,.402,.232*s],B=[-.157,.299,.58*s],C=[.319,.278,.663*s]
   bone(A,B,.049);bone(B,C,.035);bone([.263,.354,.123*s],[.497,.221,.223*s],.039)
 }
}
function track(q){
 const {a}=q
 a.box(0,.106,0,3.069,.197,2.689,0x9c8161)
 for(let i=0;i<51;i++)a.box(q.r()*2.876-1.438,.207,q.r()*2.411-1.206,.124+.17*q.r(),.005+q.r()*.035,.103+.142*q.r(),0xb18e67,q.r()*.776)
 for(let i=0;i<4;i++){
   a.group((i-1.5)*.749,.271,(i-1.5)*.379+(i%2?.328:-.328),-.32,()=>{
     a.oval(0,0,0,.148,.023,.136,0x6d5038,7,4)
     for(let f=-1;f<=1;f++)a.group(0,0,0,f*.77,()=>a.oval(.182,0,0,.176,.023,.053,0x5d422a,6,4))
   })
 }
}
function impression(q){
 const {a,b,bone,skull,sweep,limb}=q
 b.box(0,.127,0,11.421,.245,3.137,0x95795d)
 for(let i=0;i<91;i++)b.box(-5.321+q.r()*10.642,.258,-1.283+2.566*q.r(),.134+.413*q.r(),q.r()*.076,.163+.253*q.r(),0xb5936d,q.r()*.963)
 sweep([[-5.344,.374,.981],[-4.298,.434,.411],[-2.613,.53,.027],[-.681,.704,.053],[.87,.684,-.009],[2.521,.512,-.563],[3.317,.471,-.839],[4.106,.406,-.801]],
   [.079,.123,.264,.407,.394,.208,.149,.118],8,.926,[1.465,1.439,1.761,1.993,2.073,1.964,1.973,1.071])
 for(let j=0;j<15;j++){
   const x=-1.889+.223*j
   for(let s of sides)sweep([[x,.867,0],[x+.098,.972,.347*s],[x+.284,.611,.737*s],[x+.358,.318,.764*s]], [.066,.054,.048,.011],4,.871)
 }
 skull([4.125,.583,-.767],.949,-.079,{kind:'duck'})
 for(let u of [-1.938,1.53])for(let s of sides){
   const A=[u,.728,s*.448],B=shift(A,-.617,-.348,s*.668),C=shift(B,1.332,-.083,s*.091)
   bone(A,B,.101);bone(B,C,.084)
 }
}
function sideSpecimen(q,row,j){
 const [x,z,w,d,code,Y,h,id]=row
 const {a,b,r,bar,bone,sliver,sweep,skull}=q
 const W=max(w,d),L=min(w,d),H=h-Y
 if(code===29){
   const X=W*.37
   bone([-X,.286,.106],[X,.312,-.083],.232,9)
   bone([-X+.493,.196,-.365],[X-.447,.211,-.311],.133,7)
   return
 }
 const n=W>6.351?4:3
 for(let u=0;u<n;u++){
   const f=(u+.5)/n-.5,p=W*f
   const y=.219+r()*.148
   b.box(p,y*.5,0,W/n*.821,y,L*.729,0xd4d2c7)
   q.transform(p,y,0,.076+r()*.207,()=>{
     const style=(j+u+code)%5
     if(style===0){
       const k=id===1?'duck':id===3?'horse':id===0?'rex':'sauropod'
       skull([-.386,.548,.016],id===3?.759:.826,-.14,{kind:k,slope:-.096})
       bar(0,.476,0,0,.017)
     }else if(style===1){
       const m=3+j%3
       for(let i=0;i<m;i++){
         const v=(i+.5)/m-.5,h=H*(.36+r()*.34)
         bone([v,.093,-.024],[v-.073,h,.046],.067+r()*.026,5)
         bar(v,.105,0,0,.029)
       }
     }else if(style===2){
       for(let i=0;i<3;i++){
         const o=(i-1)*.312
         b.box(o,.262,0,.227,.523,.051,0x88755b)
         a.oval(o,.263,.047,.121,.172,.037,0xa47a51,6,4)
         for(let j=0;j<5;j++)sliver([o-.075,.136+.046*j,.083],[o+.076,.146+.046*j,.079],.013,.008,4)
       }
     }else if(style===3){
       for(let j=0;j<6;j++){
         const y=.101+.141*j
         sliver([-.124,y,.015],[.138,y+.018,.045],.128,.133,7,.983)
         sliver([-.02,y,.011],[-.198,y+.224,-.074],.093,.021,4,1.17)
         for(let s of sides)sliver([0,y,.053],[0,y+.032,s*.379],.064,.027,4,1.21)
       }
       bar(0,.947,0,0,.017)
     }else{
       for(let i=0;i<6;i++){
         const v=i/5-.5
         const A=[-.502+v*.101,.151,v*.331],B=[.001,.201,v*.63],C=[.281,.166,v*.789]
         bone(A,B,.041,4);bone(B,C,.036,4)
         sweep([C,shift(C,.071,-.065,.011),shift(C,.123,-.153,.018)],[.037,.034,.007],4)
       }
     }
   })
 }
}
function display(q,row,j){
 const [x,z,w,d,code,Y,h,id]=row
 q.transform(x,Y,z,d>w?PI/2:0,()=>{
   if(code===13){
     q.skull([-.014,1.119,-.506],1.236,-PI*.551,{kind:'rex',slope:-.315})
     q.bar(.012,.962,-.173,0,.033)
     q.b.box(0,.051,0,1.123,.094,1.257,0x363b3b)
   }else if(code===14)nest(q)
   else if(code===15)track(q)
   else if(code===16)reptile(q)
   else if(code===20)impression(q)
   else if(code===22)reptile(q,true)
   else if(code===23||code===35)armored(q,code===23)
   else sideSpecimen(q,row,j)
 })
}
// Suspended reconstructions and fossil casts in Vertebrate Origins.
function seaAndAir(q){
 const {a,b,sweep,sliver,bone,column,ribs,bar,transform}=q
 transform(-44.216,4.423,.398,PI+.013,()=>{
   const col=0x998778
   const p=[[-3.224,.133,.069],[-2.737,.03,.071],[-2.067,0,.047],[-.727,.146,-.101],[.702,.183,-.065],[1.785,.136,0],[2.439,.066,0],[2.805,.038,0]]
   sweep(p,[.061,.106,.223,.561,.836,.849,.616,.264],13,1.221,.819,col)
   for(const s of sides){
     const shade=s===1?0x826f5f:0x98806b
     a.quad(shade,[.936,.137,.613*s],[-.511,-.538,1.329*s],[-.416,-.321,.449*s])
     a.quad(0xb79873,[1.263,.645,.468*s],[1.516,-.531,.51*s],[2.372,-.299,.349*s],[2.381,.486,.376*s])
     a.oval(2.211,.392,.486*s,.111,.091,.048,0x231e18,9,6)
     a.quad(0x231e1b,[2.408,-.395,.331*s],[2.947,.132,.138*s],[2.941,-.247,.116*s])
     a.quad(shade,[-2.696,-.027,.013*s],[-3.427,1.021,.011*s],[-3.193,.033,.012*s],[-3.53,-.593,.011*s])
   }
   a.quad(0x936e54,[-.249,.594,.044],[-1.341,1.164,.011],[-1.131,.492,.031])
   for(let x of [-1.831,1.781])b.bar([x,.271,0],[x,1.802,0],.011,iron)
 })
 transform(-43.357,4.217,-6.639,-.228,()=>{
   for(let s of sides){
     const X=s*.114,r=1.115,n=22
     const point=(t,d)=>[X,sin(t)*d,cos(t)*d]
     for(let i=0;i<n;i++){
       const t=TAU*i/n,A=point(t,r),B=point(t+TAU/n,r)
       sliver(A,B,.156,.159,6,.812,0x524134)
       sliver(A,point(t+.032,r-.417),.109,.011,5,.919,0x3b3023)
     }
   }
   b.bar([0,.923,0],[0,1.983,0],.013,iron)
 })
 for(let j=0;j<3;j++){
   const X=-36.3+9.315*j,Z=j===1?1.499:-6.443
   transform(X,4.397,Z,.274*(j-1)+PI*(j%2),()=>{
     const path=[[-.493,.038,0],[-.119,.079,.053],[.296,.054,.044],[.627,.271,0],[.918,.388,.018]]
     column(path,[0,2,4],[7,7],[.023,.049,.026],[1,2]);ribs(path.slice(0,3),7,.167,.275,.014,.073)
     for(const s of sides){
       sliver([.921,.392,.016*s],[.463,.766,s*.055],.066,.019,6)
       sliver([.874,.362,.084*s],[1.702,.15,.005*s],.069,.007,6)
       sliver([.928,.251,.066*s],[1.695,.084,.004*s],.043,.004,5)
       const A=[.107,.056,.138*s],B=[-.117,.078,.827*s],C=[.581,.21,1.712*s],D=[-.069,.018,2.538*s]
       bone(A,B,.053,5);bone(B,C,.033,5);bone(shift(B,.082,.022,0),shift(C,.039,-.041,0),.027,5)
       bone(C,D,.028,4);sliver(D,[-.419,-.174,3.112*s],.023,.004,5)
       for(let i=0;i<3;i++)sliver(C,shift(C,.114+.041*i,.044,s*.043*i),.012,.004,4)
       bone([-.25,.064,.064*s],[-.623,-.081,.227*s],.034,5)
       sliver([-.623,-.081,.227*s],[-.916,-.117,.513*s],.025,.012,5)
       b.bar([C[0],C[1],C[2]],[C[0],1.825,C[2]],.008,iron)
     }
   })
 }
}

function build(k,m,paint,rooms,plinths,cases){
 const stages=(...tasks)=>k.phases?k.phases(...tasks):tasks.forEach(fn=>fn())
 const shadow=shadows(k,m,paint,plinths)
 const lineup=[
   [10,tyrannosaur],[11,sauropod,false],[12,runner],[17,ornithischian,'trike'],[18,ornithischian,'stego'],[19,ornithischian,'duck'],[28,sauropod,true],
   ...[0,1,2,3].map(i=>[21,mammalIsland,i]),[24,proboscidean,false],[25,proboscidean,true],
   ...[0,1,2].map(i=>[26,horses,i]),[27,elk]
 ]
 stages(...lineup.map(([id,fn,style])=>function mountedFossil(){
    const row=plinths.find(q=>q[4]===id)
    const small=id===21||id===26
   const q=rig(k,m,paint,row[8],id*2713+(small?163*style:0),shadow,small)
    fn(q,row,style)
    q.finish()
 }),function mountShadow(){shadow.done()},
 ...cases.map((row,i)=>function fossilCase(){
   const q=rig(k,m,paint,row[7],33184+453*i,null,row[4]>=30||row[4]===16)
   display(q,row,i)
   q.finish()
 }),function flyingFossils(){
   const q=rig(k,m,paint,5,298731)
   seaAndAir(q);q.finish()
 })
}
window.AmnhSkeletons={build,profile}
})()
