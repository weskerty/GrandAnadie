'use strict'
;(()=>{
// Both first-person grips use the same anatomical mesh, articulated
// sleeve, elbow solve and normals. A single hand supplies local points
// measured from the wrist. Basketball keeps its paired spherical chart.
window.CityHoopHands=k=>handSkin(k,0)
window.CityHandSkin=(k,side=1)=>handSkin(k,side<0?-1:1)
function handSkin(k,single){
 const T=k.T,V=T.Vector3,pi=Math.PI,ta=2*pi,R=.120
 const {sin,cos,sqrt,abs,min,max,hypot}=Math
 const clip=x=>max(0,min(1,x))
 const ease=(a,b,t)=>{const p=clip((t-a)/(b-a));return p*p*(3-2*p)}
 const mix=(a,b,t)=>a+(b-a)*t
 const geometry=new T.BufferGeometry(),group=new T.Group()
 const rgb=[],faces=[],bind=[],tone=new T.Color()
 const skin=0xb57b5c,warm=0xbd7b5b,blush=0xc18365,knuckle=0xb67959
 const navy=0x31465e,rib=0x1b3048,welt=0x47627b
 const wristY=-.094,wristZ=.022
 const ball=new V()
 group.name='Set shot · first person'
 function point(col,light,p){
   tone.set(col).multiplyScalar(light)
   rgb.push(tone.r,tone.g,tone.b)
   bind.push(p)
   return bind.length-1
 }
 function tri(s,i,j,k){
   if(s>0)faces.push(i,j,k)
   else faces.push(i,k,j)
 }
 function quad(s,i,j,k,l){
   tri(s,i,j,k);tri(s,k,l,i)
 }
 function join(s,a,b,open=false){
   for(let i=0;i<a.length-(open?1:0);i++){
     const j=(i+1)%a.length
     quad(s,a[i],a[j],b[j],b[i])
   }
 }
 function close(s,row){
   for(let i=2;i<row.length;i++)tri(s,row[0],row[i-1],row[i])
 }
 function arm(s){
   const start=bind.length,digits=[],rings=[],tips=[]
   // Hand coordinates are measured from the middle of the knuckle
   // line. Positive transverse distance goes toward the little finger.
   // Each pad has a contact region. On release the index and middle
   // fingers are the final two in contact with the ball.
   function surface(x,y,z,col,light,id=-1,tip=0){
     const last=id===0||id===1
     const a=1-ease(-.128,-.072,y)
     const longitudinal=clip((y+.013)/.10)
     const flex=id===4?.094:id<0?0:(last?.36:.47)*tip*tip
     return point(col,light,{x,y,z,id,tip,a,flex,
       grip:id===4?mix(.29,1,ease(-.055,-.008,y)):mix(.029,.998,ease(-.079,.007,y)),
       final:last?ease(.035,.069,y):0,
       fidget:(id===4?-.002:id===0?-.003:id===1?-.0005:id===2?.002:.004)*tip,
       stretch:id===4?.009*tip:id===2?.008*longitudinal:id===3?.017*longitudinal:0})
   }
   // One edge loop across the back of the hand, around the little
   // finger, back across the palm and around the index. The webbing is
   // shared with all five finger roots.
   const bounds=[-.043,-.0207,.0012,.0222,.041]
   const heights=[-.010,.000,.0017,-.005,-.016]
   const vertical=[.000,.004,.001,-.007]
   const base=[]
   for(let i=0;i<=24;i++){
     const f=min(3,Math.floor(i/6)),u=(i-6*f)/6
     const x=mix(bounds[f],bounds[f+1],u)
     const dom=sin(pi*u),y=mix(heights[f],heights[f+1],u)+(.006+.001*cos(f))*dom
     base.push({x,y,f,dom})
   }
   const sections=[
     [-.137,.027,.021,.022,.92],[-.118,.028,.021,.022,.99],
     [-.102,.029,.0205,.022,.96],[-.094,.030,.020,.022,1.02],
     [-.080,.031,.0185,.022,1.00],[-.068,.034,.018,.022,.96],
     [-.057,.036,.018,.022,1.01],[-.043,.039,.017,.021,1.02],
     [-.028,.041,.016,.019,1.01],[-.017,.042,.014,.017,1.02],
     [-.007,.043,.013,.014,.99],[0,.043,.012,.013,1.00]
   ]
   for(let row=0;row<sections.length;row++){
     const [y,w,d,h,shade]=sections[row],loop=[]
     const near=ease(-.042,0,y),meet=ease(-.019,0,y)
     for(let i=0;i<50;i++){
       const top=i<=24,j=top?i:49-i
       const ref=base[j],side=j/12-1,span=side*1.37
       const x=mix(w*sin(span)+.0006,ref.x,near)
       // The little-finger web sits 16 mm below the middle knuckle.
       // Begin its fall before the -17 mm ring to keep loop order intact.
       const v=y+ref.y*ease(-.028,0,y)
       const b=sin(pi*ease(-.085,-.002,y))
       const pad=(1-ease(.008,.036,abs(x+.021)))*b
       const ribbing=.00077*cos(x*293+.31)*b
       const zz=top?
         mix(h+d*cos(span)+ribbing,.018+.0068*ref.dom,meet):
         mix(h-d*cos(span)-.0043*pad,.006-.0053*ref.dom,meet)
       const lit=shade*(.974+.035*cos(17*x)+.063*ref.dom*near+ribbing*23-(top?0:.094))
       loop.push(surface(x,v,zz,near>.73?warm:skin,lit))
     }
     if(row){
       const prev=rings[row-1]
       for(let i=0;i<50;i++){
         const j=(i+1)%50
         // Leave a saddle between the wrist and the index.
         if(row>=6&&row<=8&&(i>=47||i<2))continue
         quad(s,prev[i],prev[j],loop[j],loop[i])
       }
     }
     rings.push(loop)
   }
   close(-s,rings[0])
   const edge=rings.at(-1)
   // Every distal phalanx carries a tapered nail with a narrow
   // off-white free edge. The patch shares the finger's bending map.
   function nail(fn,id){
     let last
     for(const [f,w,tint,light] of [[.766,.369,0xb9775f,.986],[.792,.591,0xc58b75,.996],
       [.823,.667,0xd49a83,1],[.881,.651,0xd29b80,1],[.918,.588,0xd19c81,1],
       [.929,.557,0xdfbba5,1],[.944,.385,0xdbb9a4,.99]]){
       const row=[]
       for(let j=-3;j<=3;j++){
         const a=w*j/3
         row.push(fn(f,a,tint,light-.054*(j/3)**2,id===4?.00065:.00047))
       }
       if(last)join(s,last,row,true)
       last=row
     }
   }
   for(let id=0;id<4;id++){
     const root=edge.slice(id*6,id*6+7).concat(edge.slice(49-id*6-6,50-id*6))
     const length=[.085,.090,.0855,.0685][id],rad=[.0102,.0105,.00975,.0089][id]
     const x0=.5*(bounds[id]+bounds[id+1]),y0=vertical[id]
     const spread=[-.0275,-.007,.0155,.033][id]
     const lengthY=sqrt(length*length-spread*spread)
     // Slightly wider at the two joints. Flatten the working pad
     // rather than sinking the whole fingertip into the ball.
     const profile=[
       [.087,1.035,.99],[.17,1.003,1.00],[.272,.978,.99],[.362,.979,.979],
       [.415,.985,.965],[.455,1.00,1.018],[.516,.971,.99],[.612,.917,.977],
       [.670,.916,.956],[.71,.911,1.01],[.75,.894,.983],[.813,.859,1],
       [.881,.834,1.01],[.928,.787,.998],[.960,.664,.994],[.983,.466,.986],[.995,.264,.979],[1,.03,.965]]
     function finger(f,a,tint,shade,raise=0){
       let j=1
       while(j<profile.length-1&&profile[j][0]<f)j++
       const A=profile[j-1],B=profile[j]
       const w=rad*mix(A[1],B[1],clip((f-A[0])/(B[0]-A[0])))
       const curve=spread*(.8+.4*f),d=hypot(lengthY,curve)
       const p=(w+raise)*sin(a)
       const x=x0+spread*f*(.8+.2*f)+p*lengthY/d
       const y=y0+lengthY*f-p*curve/d
       const h=cos(a),ridge=ease(.68,.855,f)*(1-ease(.925,.996,f))
       const touch=(.00024+.00048*ridge)*ease(.29,.74,-h)
       const zz=mix(1.04*w,.842*rad,ease(.879,.943,f))+.996*h*w+
         .00051*cos(pi*2*f)**2*(1-ridge)+raise*h-touch
       return surface(x,y,zz,tint,shade*(.94+.093*h),id,f)
     }
     let last=root
     const from=bind.length
     for(const [f,w,shade] of profile){
       const loop=[]
       for(let j=0;j<14;j++){
         const a=(j-3)*ta/14
         const c=f===.415||f===.67?knuckle:f>.71?blush:skin
         loop.push(finger(f,a,c,shade))
       }
       join(s,last,loop)
       last=loop
     }
     close(s,last)
     tips.push(last[3])
     const nailStart=bind.length
     nail(finger,id)
     digits.push({from,nailStart,end:bind.length})
   }
   // The saddle turns from the down-facing wrist through the
   // first metacarpal. Its boundary is part of the palm, not a cap.
   let rim=[...rings[5].slice(47),...rings[5].slice(0,3),
     rings[6][2],rings[7][2],...rings[8].slice(0,3).reverse(),
     ...rings[8].slice(47).reverse(),rings[7][47],rings[6][47]]
   const thumbPath=[
     // Clear the palm's saddle before turning the proximal joint. The
     // distal arc and all contact pads keep their original coordinates.
     [.08,-.0493,-.045,.0166,.018,.96],[.19,-.055,-.043,.0154,.016,.987],
     [.31,-.062,-.037,.0146,.0156,.973],[.42,-.069,-.031,.01385,.0142,.961],
     [.49,-.074,-.0265,.0134,.014,.99],[.57,-.0781,-.021,.0129,.0133,1.01],
     [.66,-.0824,-.014,.0124,.0126,.972],[.728,-.085,-.009,.0124,.0124,1],
     [.775,-.0865,-.005,.0117,.0112,1],[.836,-.088,.0003,.0113,.0108,.997],
     [.884,-.089,.004,.0107,.0102,1.033],[.932,-.0897,.008,.0093,.0102,.995],
     [.96,-.090,.010,.0072,.0102,.966],[.988,-.0904,.012,.004,.0102,.954],
     [1,-.0906,.013,.001,.0102,.937]]
   function thumb(f,a,col,shade,raise=0){
     let j=1
     while(j<thumbPath.length-1&&thumbPath[j][0]<f)j++
     const A=thumbPath[j-1],B=thumbPath[j]
     const t=clip((f-A[0])/(B[0]-A[0]))
     const width=mix(A[3],B[3],t),h=mix(A[4],B[4],t)
     const slant=.24+.86*(1-ease(.03,.936,f))
     const spread=(width+raise)*sin(a)
     return surface(mix(A[1],B[1],t)+spread*cos(slant),mix(A[2],B[2],t)+spread*sin(slant),
       h+(width*.955+raise)*cos(a),col,shade*(.946+.082*cos(a)),4,f)
   }
   const thumbStart=bind.length
   for(const [f,x,y,w,h,shade] of thumbPath){
     const ring=[]
     for(let i=0;i<16;i++)ring.push(thumb(f,(i-6.5)*ta/16,f>.63?blush:warm,shade))
     join(s,rim,ring);rim=ring
   }
   close(s,rim)
   tips.push(rim[6])
   const nailStart=bind.length
   nail(thumb,4)
   digits.push({from:thumbStart,nailStart,end:bind.length})
   const handEnd=bind.length
   // Sleeve arc along the ulna, with a dark knitted cuff, narrow
   // binding, puckered seam and a gathered, wider upper sleeve.
   const cloth=[],n=28
   let last=null
   const bands=[
     [.003,.023,.022,.50,rib],[.005,.031,.028,.74,rib],
     [.009,.035,.032,.97,rib],[.012,.035,.032,1.10,welt],[.014,.034,.031,.97,rib],
     [.039,.036,.033,.93,rib],[.041,.036,.033,1.07,welt],
     [.044,.036,.033,.81,rib],[.047,.037,.034,.68,navy],
     [.054,.043,.039,1.07,navy],[.061,.044,.04,.95,navy],
     [.069,.043,.039,.73,navy],[.079,.046,.043,.98,navy],
     [.089,.046,.042,1.02,navy],[.099,.045,.041,.875,navy],
     [.118,.047,.043,.954,navy],[.129,.048,.044,.98,navy],
     [.151,.052,.048,.93,navy],[.183,.055,.051,.967,navy],
     [.217,.057,.052,.928,navy],[.241,.056,.054,.86,navy],
     [.258,.053,.052,.975,navy],[.277,.054,.053,.809,navy],
     [.295,.057,.053,.887,navy],[.318,.061,.055,.944,navy],
     [.356,.064,.06,.92,navy],[.396,.064,.06,.897,navy],
     [.453,.068,.063,.936,navy],[.516,.075,.07,.957,navy],
     [.573,.078,.074,.939,navy],[.604,.064,.061,.852,navy],
     [.633,.019,.017,.703,navy]]
   for(const [t,w,h,shade,color] of bands){
     const indices=[],start=bind.length
     for(let i=0;i<n;i++){
       const a=ta*i/n,x=cos(a),y=sin(a)
       const knit=t<.045
       const fold=sin(81*t+4.83*x-2.95*y)+.5*cos(219*t-4.1*x+1.73*y)
       const piping=i===23||i===24,welt=piping&&i===23
       const ribbing=knit&&t>.008?i%2?.027:-.037:0
       const bulge=knit?1+ribbing:1+.046*fold-(welt?.019:0)
       // Ease the gathers in past the knit binding. An axial fold larger
       // than the 3 mm gap to the first sleeve ring folds through the cuff.
       const bunch=ease(.044,.087,t)*(1-.86*ease(.123,.211,t)*(1-ease(.335,.438,t)))
       const bump=.0026*x+bunch*(.0033*fold+.0035*x-.0072*y)
       const scale=knit?1+3.1*ribbing:1+.104*fold+(welt?.12:piping?-.19:0)
       indices.push(point(color,shade*scale,{x:w*x*bulge,y:h*y*bulge,z:bump}))
     }
     if(last)join(1,last,indices)
     last=indices;cloth.push({start,t,n})
   }
   close(1,last)
   const hand={s,start,handEnd,digits,cloth,tips,rings,end:bind.length}
   for(const name of ['N','D','T','U','B','A','K','E','axis',
     'tmp','W','S','P','delta','nr','tr'])hand[name]=new V()
   hand.q=new T.Quaternion()
   hand.q2=new T.Quaternion()
   hand.twist=new T.Quaternion()
   hand.M=new T.Matrix4()
   return hand
 }
 const right=arm(single||1),left=single?null:arm(-1),count=bind.length
 const p=new Float32Array(count*3),normals=new Float32Array(count*3)
 const position=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage)
 const normal=new T.BufferAttribute(normals,3).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',position);geometry.setAttribute('normal',normal)
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geometry.setIndex(faces)
 geometry.boundingSphere=new T.Sphere(new V(0,-.21,-.33),1.03)
 const index=geometry.index.array
 // Centroid log depth protects distant terrain. Its subpixel offsets on
 // close oblique faces show up as tiny false steps in screen-space shade.
 // Reuse the net's plain vertex-colour program for this camera-space rig.
 const shared=k.pigments
 const material=shared&&!shared.defines?.TERRAIN_DEPTH?shared:
   new T.MeshStandardMaterial({vertexColors:true,roughness:.78})
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Right hand · guide hand · gathered sleeves'
 mesh.receiveShadow=true
 group.add(mesh)
 let path='ready',time=0,portrait=0,cycle=0,release=0,draw=0,rest=0
 function center(phase,t,aspect){
   path=phase;time=t
   portrait=1-ease(.49,.94,aspect)**1.84
   draw=phase==='ready'?0:phase==='catch'?0:phase==='load'?clip(t):1
   release=phase==='shoot'?clip(t):phase==='follow'?1:0
   cycle=phase==='follow'?clip(t):0
   // A button press can arrive at any point in the breathing cycle.
   if(phase==='ready')rest=sin(t*2.083)*.004+.0013*sin(t*4.83)
   else if(phase!=='load')rest=0
   const breathe=phase==='load'?rest*(1-ease(0,.56,draw)):rest
   let x=.025-.015*portrait,y=-.170,z=-.565
   if(phase==='catch'){
     const v=clip(t),snag=1-(1-clip(v/.58))**2,settle=ease(.58,1,v)
     x=.015+.01*snag+.009*(snag-settle)-.015*portrait*ease(.300,.526,v)
     const cushion=ease(.30,.58,v)*(snag-settle)
     y=-.085-.113*snag+.028*settle+.017*cushion
     z=-.785+.287*snag-.067*settle-.025*cushion
   }else if(draw>0){
     const u=ease(0,1,draw),dip=sin(pi*u)
     x=.025-.015*portrait+(.121-.12*portrait)*u
     y=-.170+(.024-.013*portrait)*u-.021*dip
     z=-.565+.075*(1-portrait)*u+.015*dip
     if(release){
       const f=release,h=f*f*(1.18-.18*f)
       x=mix(x,.11-.058*portrait,h)+.011*sin(pi*h)*(1-.55*portrait)
       y+=(.201+.013*portrait)*(f*f*(1.67-.67*f))
       z-=(.15-.051*portrait)*h
     }
   }
   return ball.set(x+.46*breathe,y+breathe,z-.72*breathe)
 }
 // The set lifts the guide hand first. As the right elbow extends,
 // the shooting hand rolls from the heel to the final two fingers.
 function frame(h){
   const {s,N,D,T:side,W,E,S,A,K,B,U,axis,tmp}=h,r=s===1
   const openEnd=ease(.56,.976,cycle),set=ease(0,1,draw)*(1-openEnd)
   const late=ease(.31,.98,release)*(1-openEnd)
   const peel=ease(.218,.938,release)
   const reach=clip(cycle/.226),push=reach*(2-reach)
   const snap=(1-(1-clip(cycle/.312))**1.54)
   const curl=(2.252*snap-.192*ease(.296,.531,cycle))*(1-openEnd)
   const catching=path==='catch'?(1-ease(0,.300,time)):0
   const open=r?openEnd+catching:peel+catching
   const guide=r?0:peel*(1-openEnd)
   const spread=r?ease(.17,.91,release)*(1-openEnd):guide
   const az=r?.965-.497*set-.205*late:-1.086-.245*set+.661*guide
   const el=r?.171-.077*set-(.224-.047*portrait)*late+.115*open:.085-.055*set+.037*guide+.103*open
   const roll=r?-.153+.105*set+.024*late:.185+.142*set-.18*guide
   const a=sin(az),b=cos(az),c=cos(el),d=sin(el)
   const C=cos(roll),L=sin(roll),pivot=.014+(r?.058*late:0)
   N.set(a*c,d,b*c)
   D.set(-a*d*C+s*b*L,c*C,-b*d*C-s*a*L)
   side.set(s*b*C+a*d*L,-c*L,-s*a*C+b*d*L)
   W.copy(ball).addScaledVector(N,R+wristZ).addScaledVector(D,wristY-pivot)
   if(r&&cycle>0){
     // Advance the wrist as the ball leaves the fingers. Recover
     // slightly after the snap without reversing the finger arc.
     W.x+=.012*push+.024*ease(.32,.59,cycle)
     W.y+=.183*push-.039*ease(.33,.627,cycle)
     W.z+=.021*push+.032*ease(.43,.68,cycle)
   }
   if(!r&&peel>0){
     const relax=ease(.09,.62,cycle)
     W.lerp(tmp.set(-.211-.026*relax+.086*portrait,-.177-.137*relax,-.447+.084*relax-.045*portrait),peel)
   }
   if(openEnd>0)W.lerp(tmp.set(s*(.214-.054*portrait),-.452,-.285),openEnd)
   if(catching>0){
     W.lerp(tmp.set(s*(.214-.054*portrait+.115*ease(0,.246,time)),-.452,-.285),catching)
   }
   if(curl>0||guide>0){
     const twist=r?-curl:-guide*(.042+.464*ease(.035,.513,cycle))
     tmp.copy(D)
     D.multiplyScalar(cos(twist)).addScaledVector(N,sin(twist))
     N.multiplyScalar(cos(twist)).addScaledVector(tmp,-sin(twist))
   }
   if(r&&cycle>0){
     // A small inward roll lets the two shooting fingers finish toward
     // the target while the thumb falls clear of the ball.
     const u=ease(.046,.278,cycle)*(1-openEnd)
     const theta=-.59*u
     tmp.copy(side)
     side.multiplyScalar(cos(theta)).addScaledVector(N,sin(theta))
     N.multiplyScalar(cos(theta)).addScaledVector(tmp,-sin(theta))
     const spin=-.34*u
     for(const axis of [N,D,side]){
       const x=axis.x,y=axis.y
       axis.x=x*cos(spin)-y*sin(spin)
       axis.y=y*cos(spin)+x*sin(spin)
     }
   }
   h.open=open
   h.flex=r?snap*(1-openEnd):guide*.432
   h.spread=spread
   h.pivot=pivot
   // Two fixed-length links and an outward/downward elbow plane.
   // A little shoulder protraction accompanies the shooting stroke.
   const extend=r?release*(1-openEnd):0
   S.set(.186*s,-.222+.051*extend,.036-.026*extend)
   elbow(h,s*(r?.432:.586),-1,.033)
 }
 function elbow(h,x,y,z){
   const {s,N,D,T:side,W,E,S,A,K,B,U,axis,tmp}=h
   axis.subVectors(W,S)
   let l=axis.length()
   axis.multiplyScalar(1/l)
   const fore=.276,upper=.318
   if(l>fore+upper-.002){
     S.addScaledVector(axis,l-(fore+upper-.002))
     l=fore+upper-.002
   }
   const along=(l*l+upper*upper-fore*fore)/(2*l)
   const off=sqrt(max(0,upper*upper-along*along))
   tmp.set(x,y,z)
   tmp.addScaledVector(axis,-tmp.dot(axis)).normalize()
   E.copy(S).addScaledVector(axis,along).addScaledVector(tmp,off)
   A.subVectors(E,W).normalize()
   K.subVectors(S,E).normalize()
   U.copy(side).addScaledVector(A,-side.dot(A)).normalize()
   B.crossVectors(A,U).multiplyScalar(s)
   // Interpolate the wrist section toward the forearm. Keep the two
   // frames orthonormal at steep extension and during the follow-through.
   h.q.setFromRotationMatrix(h.M.makeBasis(tmp.copy(side).multiplyScalar(s),D,N))
   h.q2.setFromRotationMatrix(h.M.makeBasis(tmp.copy(U).multiplyScalar(s),h.delta.copy(A).negate(),B))
 }
 function place(h,fitted=null){
   const {s,N,D,T:side,W,A,U,K,axis,tr,nr,P}=h
   const {open,spread,pivot,flex}=h
   let last=-2
   for(let i=h.start,j=i*3;i<h.handEnd;i++,j+=3){
     const v=bind[i]
     if(v.a>0){
       if(v.y!==last){
         last=v.y
         h.twist.slerpQuaternions(h.q,h.q2,fitted?1-ease(-.142,-.067,v.y):v.a)
         tr.set(s,0,0).applyQuaternion(h.twist)
         nr.set(0,0,1).applyQuaternion(h.twist)
         const t=wristY-v.y
         P.copy(W).addScaledVector(t>=0?A:D,abs(t))
       }
       const a=v.x,b=v.z-wristZ
       p[j]=P.x+tr.x*a+nr.x*b
       p[j+1]=P.y+tr.y*a+nr.y*b
       p[j+2]=P.z+tr.z*a+nr.z*b
       continue
     }
     if(fitted){
       const a=fitted[j],b=fitted[j+1],c=fitted[j+2]
       p[j]=W.x+side.x*a+D.x*b+N.x*c
       p[j+1]=W.y+side.y*a+D.y*b+N.y*c
       p[j+2]=W.z+side.z*a+D.z*b+N.z*c
       continue
     }
     // Flatten the spherical chart across the wrist. Keep it
     // curved around the ball at contact and relaxed on separation.
     const x=v.x+v.fidget*open
     const y=v.y-pivot-(v.id===4?.015*v.tip*open:0),z=v.z+v.stretch*spread
     const bend=v.grip*(1-spread*(1-v.final))*(1-.747*open)
     const l=sqrt(x*x+y*y)
     const angle=l*bend/R
     const f=angle>.0001?sin(angle)/angle*(1+z*bend/R):1
     const a=x*f
     let b=y*f+pivot-wristY
     let c=z-wristZ-(angle>.0001?(R/bend+z)*(1-cos(angle)):0)
     if(flex&&v.flex){
       const u=flex*v.flex
       c-=u*max(0,v.y)
       b-=.54*u*u*max(0,v.y)
     }
     p[j]=W.x+side.x*a+D.x*b+N.x*c
     p[j+1]=W.y+side.y*a+D.y*b+N.y*c
     p[j+2]=W.z+side.z*a+D.z*b+N.z*c
   }
   // Widen the elbow's quadratic bend as it closes. Its inner radius must
   // leave room for the fabric through the catch and deep set.
   // Reaching into the cab folds the two links closer than in a
   // jump shot. Pack only the fabric on the inside of that crease.
   const close=fitted?ease(-.20,-.67,A.dot(K)):0
   const half=.066+.082*ease(.63,-.18,A.dot(K))+.099*close
   const inward=close?h.tmp.subVectors(K,A).normalize():null
   for(const {start,t,n} of h.cloth){
     const u=clip((t-.276+half)/(2*half)),b=half*u*u+max(0,t-.276-half)
     P.copy(W).addScaledVector(A,t-b).addScaledVector(K,b)
     axis.lerpVectors(A,K,u).normalize()
     h.twist.setFromUnitVectors(A,axis)
     tr.copy(U).applyQuaternion(h.twist)
     nr.crossVectors(axis,tr)
     const fold=.48*close*ease(.17,.035,abs(t-.276))
     const tx=fold?tr.dot(inward):0,tz=fold?nr.dot(inward):0
     for(let i=start,j=start*3;i<start+n;i++,j+=3){
       const v=bind[i]
       const scale=fold?1-fold*ease(-.035,.042,v.x*tx+v.y*tz):1
       p[j]=P.x+(tr.x*v.x+nr.x*v.y)*scale+axis.x*v.z
       p[j+1]=P.y+(tr.y*v.x+nr.y*v.y)*scale+axis.y*v.z
       p[j+2]=P.z+(tr.z*v.x+nr.z*v.y)*scale+axis.z*v.z
     }
   }
 }
 // Rebuild the normals in the same buffer without a second draw.
 function shade(){
   normals.fill(0)
   for(let i=0;i<index.length;i+=3){
     const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
     const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
     const X=p[c]-p[a],Y=p[c+1]-p[a+1],Z=p[c+2]-p[a+2]
     const u=y*Z-z*Y,v=z*X-x*Z,w=x*Y-y*X
     normals[a]+=u;normals[b]+=u;normals[c]+=u
     normals[a+1]+=v;normals[b+1]+=v;normals[c+1]+=v
     normals[a+2]+=w;normals[b+2]+=w;normals[c+2]+=w
   }
   for(let i=0;i<normals.length;i+=3){
     const x=normals[i],y=normals[i+1],z=normals[i+2]
     const q=1/sqrt(max(1e-26,x*x+y*y+z*z))
     normals[i]=x*q;normals[i+1]=y*q;normals[i+2]=z*q
   }
   position.needsUpdate=normal.needsUpdate=true
 }
 function pose(phase,t=0,aspect=16/9){
   center(phase,t,aspect)
   frame(right);frame(left)
   place(right);place(left)
   shade()
   return ball
 }
 function dispose(){
   group.removeFromParent()
   geometry.dispose()
   if(material!==k.pigments)material.dispose()
 }
 if(single){
   const local=new Float32Array(right.handEnd*3)
   function placeHand(x,y,z){
     elbow(right,x,y,z)
     place(right,local)
     shade()
   }
   return {group,mesh,bind,hand:right,local,place:placeHand,dispose}
 }
 pose('ready',0)
 return {group,pose,dispose}
}
})()
