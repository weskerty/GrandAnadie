'use strict'
;(()=>{
const {PI,cos,sin,min,max,sqrt,hypot,exp}=Math,ta=PI*2
const clamp=t=>min(1,max(0,t))
const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const grip=.217
// The origin is the sweet spot. Positive Z faces the incoming ball.
// All graphics are cuts through the face itself, with no coplanar decals.
function paddle(T){
 const pos=[],rgb=[],indices=[],color=new T.Color()
 function point(x,y,z,col,q=1){
   const i=pos.length/3
   pos.push(x,y,z);color.setHex(col)
   rgb.push(color.r*q,color.g*q,color.b*q)
   return i
 }
 function join(a,b){
   for(let j=0;j<a.length;j++){
     const i=(j+1)%a.length
     indices.push(a[j],b[j],b[i],a[j],b[i],a[i])
   }
 }
 const half=[[.0195,-.139]]
 function cubic(a,b,c,n){
   const d=half.at(-1)
   for(let i=1;i<=n;i++){
     const v=i/n,u=1-v
     half.push([0,1].map(j=>u*u*u*d[j]+3*u*u*v*a[j]+3*u*v*v*b[j]+v*v*v*c[j]))
   }
 }
 cubic([.034,-.123],[.098,-.119],[.098,-.058],12)
 half.push([.098,.066])
 cubic([.098,.102],[.077,.124],[.040,.124],10)
 const edge=half.concat(half.slice().reverse().map(([x,y])=>[-x,y]))
 const guard=[
   [.927,.946,.008,0x10212c],[.939,.954,.0083,0x0e222b],
   [.946,.961,.0095,0xb8ae96],[.974,.98,.0095,0xf3ead7],
   [.991,.994,.0088,0xe1d9c6],[1,1,.0067,0xb4ab99],
   [1,1,.0023,0xe6d9c0],[1,1,.0016,0x66594e],[1,1,0,0x342d2b]
 ]
 let prev
 for(const [x,y,z,c] of guard.concat(guard.slice(0,-1).reverse().map(([x,y,z,c])=>[x,y,-z,c]))){
   const row=edge.map(([u,v])=>point(u*x,v*y,z,c))
   if(prev)join(prev,row)
   prev=row
 }
 // Green and amber against graphite, in the same kit as the club rack.
 const face=edge.map(([x,y])=>[x*.927,y*.946])
 function cut(p,nx,ny,b){
   const q=[]
   for(let i=0;i<p.length;i++){
     const a=p[i],c=p[(i+1)%p.length]
     const l=a[0]*nx+a[1]*ny-b,r=c[0]*nx+c[1]*ny-b
     if(l>=0)q.push(a)
     if(l*r<0)q.push([a[0]+(c[0]-a[0])*l/(l-r),a[1]+(c[1]-a[1])*l/(l-r)])
   }
   return q
 }
 function tile(p,s,c){
   const ids=p.map(([x,y])=>point(x,y,.008*s,c,1+.81*y+.35*x))
   for(let i=2;i<ids.length;i++){
     if(s>0)indices.push(ids[0],ids[i-1],ids[i])
     else indices.push(ids[0],ids[i],ids[i-1])
   }
 }
 for(const s of [1,-1]){
   let low=-.2
   const bins=[[-.084,0x142531],[-.082,0x38474c],[-.065,0x182d37],[-.061,0x2d796e],
     [-.055,0x1d2d34],[-.051,0x2a827b],[-.044,0x172630],[-.016,0x298079],
     [-.011,0x4aa58e],[.001,0x111f29],[.012,0xe3b041],[.048,0x16272e],
     [.05,0x334249],[.092,0x182c35],[.2,0x142630]]
   for(const [high,c] of bins){
     const strip=cut(cut(face,-.403*s,1,low),.403*s,-1,-high)
     if(high===-.016){
       let prev=-.16
       for(const [x,tint] of [[.025,c],[.034,0xf0e3c3],[.041,c],[.05,0xf0e3c3],[.16,c]]){
         tile(cut(cut(strip,s,.43,prev),-s,-.43,-x),s,tint);prev=x
       }
     }else tile(strip,s,c)
     low=high
   }
 }
 // A raised diagonal seam rolls all the way around the overgrip.
 // Tapered collars cover its cut ends and lead to the flared butt cap.
 const sides=24
 function row(y,r,c,knit=0,thick=r){
   const pts=[]
   for(let i=0;i<sides;i++){
     const a=ta*i/sides
     const seam=knit*(.5+.5*cos(ta*(y+grip)/.015-a))**5
     const rr=r*(1+.007*cos(8*a))+.00036*seam
     pts.push(point(cos(a)*rr,y,sin(a)*rr*thick/r,c,1-.39*seam))
   }
   if(prev)join(prev,pts)
   prev=pts
 }
 prev=null
 row(-.286,.008,0x1e262a)
 for(let i=2;i<sides;i++)indices.push(prev[0],prev[i-1],prev[i])
 row(-.286,.009,0xe5b354)
 row(-.286,.0104,0xe5b354)
 row(-.286,.011,0x1b292b)
 for(const [y,r,c] of [[-.286,.0167,0x343b3b],[-.284,.0208,0x212a2c],[-.282,.0212,0xd3cebb],
   [-.279,.0212,0xe4d4ae],[-.278,.021,0x344345],[-.276,.0207,0x15282d],[-.273,.0194,0x106f68],
   [-.271,.0194,0x249084],[-.27,.0193,0x0a2e32],[-.266,.0174,0x383936]])row(y,r,c)
 for(let i=0;i<=56;i++)row(-.264+i*.001875,.01642,0x414548,1)
 for(const [y,r,c] of [[-.158,.0176,0x171f25],[-.155,.0178,0x253331],[-.154,.0181,0xd5952a],
    [-.151,.0181,0xf1c460],[-.150,.0179,0x20282b],[-.146,.0179,0x1e2427]])row(y,r,c)
 row(-.143,.0192,0x353c3d,0,.0133)
 row(-.139,.0206,0x19262c,0,.0096)
 row(-.134,.0209,0x18272c,0,.0066)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
// A closed continental grip in wrist coordinates. The pads wrap in
// sequence across the seam while the thumb opposes the index finger.
function wrap(skin){
 const {bind,hand:h,local}=skin
 const co=cos(.555),si=sin(.555),radius=.0274,bar=.0158
 const wo=bar+.036/.555*si+.058*co
 const wu=radius+.036/.555*(1-co)+.058*si
 const width=[-.03185,-.00975,.0117,.0316],level=[0,.004,.001,-.007]
 const length=[.085,.09,.0855,.0685],spread=[-.0275,-.007,.0155,.033]
 // Bind the shared thumb rings to a pinch across the index and middle
 // finger. Each row in mm is the joint centre, lateral axis and nail
 // axis. The opposing faces flatten progressively against the tape.
 const thumb=[
  [-49,59,41,6,-15,-5,-1,-8,13],
  [-55,55,36,7,-14,-3,-3,-7,14],
  [-56,50,31,8,-13,1,-6,-7,12],
  [-53,45,23,8,-12,4,-8,-6,10],
  [-49,41,16,8,-10,6,-10,-4,8],
  [-45,37,9,7,-9,8,-10,0,6],
  [-41,34,1,0.2,-9.8,7.2,-10.4,4.4,3.8],
  [-37.7,30.88,-6,-5.75,-7.75,4.75,-8.75,7.75,-1.25],
  [-34,27.68,-11.7,-9.16,-5.24,-0.68,-3.84,9.52,-4.64],
  [-30,24.41,-16,-9,-3,-6,1,10,-6],
  [-26,21.21,-19.3,-7,-2,-7,3,9,-5],
  [-22,17.41,-21,-5,-2,-7.8,4,7.8,-4],
  [-19.4,15.11,-22,-3.7,-1.7,-5.9,3,6.2,-2.9],
  [-17.1,12.81,-22.6,-2,-1,-3.3,1.7,3.5,-1.4],
  [-16.2,11.81,-22.8,-0.43,-0.26,-0.85,0.45,0.82,-0.36]
 ]
 const {from,nailStart}=h.digits[4],count=(nailStart-from)/thumb.length
 for(let i=0;i<thumb.length;i++){
   const a=bind[from+count*i],b=bind[from+count*(i+.5)]
   const w=.5*hypot(a.x-b.x,a.y-b.y,(a.z-b.z)/.955)
   thumb[i].push(a.tip,(a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5,w)
 }
 // Shape the skin and bake contact shade once, before the first draw.
 const tone=skin.mesh.geometry.attributes.color.array,bell=v=>exp(-v*v)
 for(let i=h.start;i<h.handEnd;i++){
   const v=bind[i],f=v.tip,id=v.id
   if(v.a)continue
   let x=v.x,o,u
   if(id>=0&&id<4){
     const L=length[id],s=spread[id],l=sqrt(L*L-s*s)
     const offset=f*(.8+.2*f),d=hypot(l,s*(.8+.4*f))
     const root=id===3?1-ease(.087,.275,f):0
     x=width[id]+s*offset*.036+(v.x-width[id]-s*offset)*d/l+.002*root
     // Let the index sit higher on the grip than the three power fingers.
     if(id===0)x-=.0041*ease(.061,.79,f)
     const run=level[id]+L*f-bar+.003*root
     const a=max(0,run)/radius
     const depth=v.z-(.0104-.002*ease(.65,.96,f))
     o=-min(0,run)-(radius+depth)*sin(a)
     u=(radius+depth)*cos(a)
     x+=.0003*(1-ease(.2,.64,f))*clamp((.021-v.z)/.01)*max(-1,min(1,(x-width[id])/.011))
   }else if(id===4){
     let j=1
     while(j<thumb.length-1&&thumb[j][9]<f)j++
     let a=thumb[j-1],b=thumb[j],t=clamp((f-a[9])/(b[9]-a[9]))
     const mix=i=>a[i]+(b[i]-a[i])*t
     const dx=x-mix(10),dy=v.y-mix(11),nail=i>=nailStart
     const angle=Math.atan2(hypot(dx,dy)*Math.sign(dx),(v.z-mix(12))/.955)*(nail?.88:1)
     // Set the cuticle on the distal joint, clear of the moving knuckle.
     if(nail){
       const at=f+.018*(.944-f)/.178
       if(at>b[9]&&j+1<thumb.length)j++
       a=thumb[j-1];b=thumb[j];t=clamp((at-a[9])/(b[9]-a[9]))
     }
     const amp=nail?1+.00065/mix(13):1
     const twist=angle-.09*ease(.31,.775,f),p=sin(twist)*amp,q=cos(twist)*amp
     x=.001*(mix(0)+p*mix(3)+q*mix(6))
     o=.001*(mix(1)+p*mix(4)+q*mix(7))
     u=.001*(mix(2)+p*mix(5)+q*mix(8))
     const web=(1-ease(.17,.46,f))*ease(.038,.05,o)*ease(.43,-.83,q)
     x+=.011*web;u-=.005*web
   }else{
     const l=max(0,-v.y-.036),b=.555*clamp(-v.y/.036)
     const z=v.z-.022+.011*ease(-.067,-.006,v.y)
     o=bar+.036/.555*sin(b)+co*l-max(0,v.y)-z*sin(b)
     u=radius+.036/.555*(1-cos(b))+si*l+z*cos(b)
     const flesh=ease(.006,.029,-v.x)*(1-ease(.010,.029,v.z))*ease(.006,.025,-v.y)*(1-ease(.054,.072,-v.y))
     u-=.0065*flesh;o+=.002*flesh;x+=.006*flesh
     const base=clamp((v.y+.020)/.012)*(1-ease(.006,.017,v.z))
     u-=.001*base;o-=.001*base
   }
   let shade=.72+.28*ease(.016,.029,hypot(o,u))
   if(id<0){
     // Two compression pads and the curving crease of the thenar eminence.
     const l=-v.y,low=1-ease(.009,.024,v.z)
     const arc=bell((v.x+.01+7*(l-.045)**2)/.004)
     const heel=bell((l-.047)/.020)*low*(1-ease(.056,.072,l))
     const pad=(bell((v.x+.018)/.011)+.79*bell((v.x-.021)/.014))*heel
     u-=.003*pad;o+=.0034*pad
     shade*=1+.08*pad-.26*heel*arc-.15*low*bell((l-.016)/.005)
   }else if(id===4){
     shade*=i>=nailStart?.91:1+.072*bell((f-.676)/.085)-.17*bell((f-.735)/.029)
     shade*=1-.19*bell((f-.2)/.18)*ease(-.042,-.031,x)
   }else{
     shade*=1-.117*bell((f-.412)/.029)-.083*bell((f-.668)/.033)
   }
   const j=i*3
   tone[j]*=shade;tone[j+1]*=shade;tone[j+2]*=shade
   local[j]=x;local[j+1]=-(o-wo)*co-(u-wu)*si;local[j+2]=-(o-wo)*si+(u-wu)*co
 }
 return {wo,wu,co,si}
}
window.CityRallyHand=function(k){
 const {T}=k,V=T.Vector3
 let skin,fit,bat,root
 function prepare(){
   skin=window.CityHandSkin(k,1)
   fit=wrap(skin)
   root=skin.group;root.name='Wollman · right forehand'
   skin.mesh.name='Overgrip · right hand and sleeve'
   skin.mesh.geometry.boundingSphere.set(new V(.28,1.142,-.29),1.12)
   bat=new T.Mesh(paddle(T),skin.mesh.material)
   bat.matrixAutoUpdate=false;bat.receiveShadow=true
   bat.name='Wollman · graphite and amber'
   root.add(bat)
 }
 const X=new V(),Y=new V(),Z=new V(),O=new V(),U=new V(),G=new V(),F=new V()
 function frame(yaw,tilt,lift){
   const a=cos(yaw),b=sin(yaw),c=cos(tilt),d=sin(tilt)
   const e=cos(lift),f=sin(lift)
   Y.set(a*c,d,b*c)
   X.set(-a*d*e-b*f,c*e,-b*d*e+a*f)
   Z.set(b*e-a*d*f,c*f,-a*e-b*d*f)
 }
 frame(-.111,-.31,.181)
 // At age zero the 37 mm ball touches the 8 mm face on its centreline.
 const hit=new V(.48,1.02,-.68).addScaledVector(Z,-.045).addScaledVector(Y,-grip)
 function show(space,u,v,ground,age=1,t=0,weight=.5){
   if(!root)prepare()
   if(!root.parent)k.scene.add(root)
   if(space.x===undefined){
     const [x,z]=space.xy(u,v)
     root.position.set(x,ground,z)
   }else root.position.set(space.x+u*space.C+v*space.S,ground,space.z-u*space.S+v*space.C)
   root.rotation.y=space.a
   const effort=.72+.28*clamp(weight)
   const idle=sin(t*2.642),bob=sin(t*1.735)
   // Anticipation and recovery have zero slope at impact. A short
   // forward drive crosses it at full speed for every shot strength.
   const ready=1-ease(-.18,0,age)*(1-ease(.097,.48,age))
   const prep=ease(-.18,-.084,age)*(1-ease(-.084,0,age))*effort
   const end=ease(0,.128,age)*(1-ease(.137,.48,age))*effort
   const drive=age>-.18&&age<.48?age*exp(-165*age*age)*ease(-.18,-.111,age)*(1-ease(.23,.48,age))*effort:0
   frame(-.111+ready*(-.381+.032*bob)+.215*prep-.638*end-6.4*drive,
     -.31+ready*(.88+.031*idle)-.222*prep+.767*end+4.2*drive,
     .181+.027*ready-.11*prep-.176*end-1.131*drive)
   G.copy(hit).lerp(F.set(.196+.011*bob,.994+.009*idle,-.543+.006*bob),ready)
   G.x+=.09*prep-.124*end-1.06*drive
   G.y+=-.005*prep+.069*end+1.021*drive
   G.z+=.038*prep-.01*end-2.75*drive
   F.copy(G).addScaledVector(Y,grip)
   bat.matrix.makeBasis(X,Y,Z).setPosition(F)
   bat.matrixWorldNeedsUpdate=true
   const {hand:h,place}=skin,{co,si,wo,wu}=fit
   const roll=.49
   O.copy(X).multiplyScalar(cos(roll)).addScaledVector(Z,-sin(roll))
   U.copy(Z).multiplyScalar(-cos(roll)).addScaledVector(X,-sin(roll))
   h.T.copy(Y).negate()
   h.D.copy(O).multiplyScalar(-co).addScaledVector(U,-si)
   h.N.copy(O).multiplyScalar(-si).addScaledVector(U,co)
   h.W.copy(G).addScaledVector(O,wo).addScaledVector(U,wu)
   h.S.set(.19+.031*prep-.076*end-.45*drive,1.235-.062*prep+.018*end,.014-.039*(1-ready)-1.6*drive-.046*end)
   place(1.18,-.70+.17*end,.35)
 }
 function hide(){root?.removeFromParent()}
 function dispose(){
   hide();bat?.geometry.dispose();skin?.dispose()
   root=skin=bat=fit=null
 }
 return {show,hide,dispose}
}
})()
