'use strict'
// Exterior view of the same Boulevard player as the car and walking
// cameras. Metres in firstBike coordinates. The eye line is y=1.534.
;(()=>{
const {PI,abs,min,max,sin,cos,sqrt,hypot}=Math
const clamp=(t,a=0,b=1)=>max(a,min(b,t))
function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function equipment(T){
 let vertices=0,indices=0
 const pos=new Float32Array(8192*3),rgb=new Float32Array(pos.length)
 const normals=new Float32Array(pos.length),faces=new Uint16Array(45056)
 const tint=new T.Color(),swatches=new Map()
 const ink=0x151c25,navy=0x233853,ivory=0xe6e5d6,brass=0xbe9357,foam=0x202a35,web=0x1e2937
 // Keep the hinge inside the collar so that the helmet, jaw and
 // webbing can follow a bend without lifting the neck off the coat.
 function node(x,y,z,color,gain=1){
   const j=vertices++*3
   pos[j]=x;pos[j+1]=y-1.419;pos[j+2]=z+.319
   let c=swatches.get(color)
   if(!c){tint.setHex(color);c=tint.toArray();swatches.set(color,c)}
   rgb[j]=c[0]*gain;rgb[j+1]=c[1]*gain;rgb[j+2]=c[2]*gain
 }
 function grid(cols,rows,wrap,point){
   const first=vertices,n=wrap?cols:cols+1
   for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
     point(i/cols,j/rows,i,j)
     if(i===cols||j===rows)continue
     const a=first+n*j+i,b=first+n*j+(i+1)%n
     faces[indices++]=a;faces[indices++]=b;faces[indices++]=a+n
     faces[indices++]=b;faces[indices++]=b+n;faces[indices++]=a+n
   }
   // A common radial normal along each closed seam. Tangent pairs
   // also keep a bevel independent of the neighbouring strip widths.
   for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
     const k=3*(first+j*n+i)
     const l=i?k-3:wrap?k+3*(n-1):k,r=i<n-1?k+3:wrap?k-3*(n-1):k
     const b=j?k-3*n:k,t=j<rows?k+3*n:k
     const a=pos[r]-pos[l],d=pos[r+1]-pos[l+1],c=pos[r+2]-pos[l+2]
     const e=pos[t]-pos[b],f=pos[t+1]-pos[b+1],g=pos[t+2]-pos[b+2]
     const x=d*g-c*f,y=c*e-a*g,z=a*f-d*e,D=1/(sqrt(x*x+y*y+z*z)||1)
     normals[k]=D*x;normals[k+1]=D*y;normals[k+2]=D*z
   }
 }
 function lathe(rings,n=32){
   grid(n,rings.length-1,true,(u,v,i,j)=>{
     const [y,z,w,d,col,shade=1]=rings[j],a=2*PI*u
     node(w*sin(a),y,z+d*cos(a),col,shade)
   })
 }
 function dome(x,y,z,w,h,d,col,n=14){
   grid(n,8,true,(u,v)=>{
     const a=2*PI*u,b=(v-.5)*3.136
     node(x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b),col)
   })
 }
 // Neck under a ribbed wind collar, leaning forward from the yoke.
 lathe([[1.304,-.335,.108,.093,0x202f43],[1.345,-.338,.101,.087,0x273c53],
   [1.354,-.336,.098,.084,0x304563],[1.363,-.333,.094,.08,0x22354b],
   [1.388,-.326,.086,.074,0x223149],[1.39,-.326,.086,.074,0x546176],
   [1.394,-.325,.083,.073,ink],[1.39,-.324,.069,.061,ink]])
 lathe([[1.355,-.322,.079,.065,0x724933],[1.39,-.321,.074,.061,0x8d5e47],
   [1.402,-.316,.063,.06,0xaa7053],[1.421,-.311,.061,.061,0xb97c59],
   [1.446,-.31,.062,.066,0xb37555],[1.473,-.31,.068,.07,0xa86f50],
   [1.512,-.31,.072,.079,0x835039],[1.535,-.31,.058,.066,0xa87150]])
 // The cap covers the original hat seam. The curved nape remains
 // visible between the retention cradle and the jacket.
 lathe([[1.543,-.301,.076,.09,0x714933],[1.555,-.297,.077,.093,0xbd8765],
   [1.568,-.295,.079,.093,0xc9906d],[1.594,-.291,.074,.088,0x9b684e]])
 grid(48,7,false,(u,v)=>{
   const a=1.351+(2*PI-2.702)*u,c=cos(a),s=sin(a)
   const hair=smooth(.44,.88,-c)
   const y=.002*sin(a*23)+1.528-.071*sqrt(hair)+.005*sin(a*6)
   const f=sin(v*PI)*.006+.002*sin(a*39+3*v)
   const taper=(1-smooth(0,.36,v))*hair
   node((.078+.004*hair+f-.017*taper)*s,y+(1.575-y)*v,-.301+c*(.099+f-.026*taper),0x48301f,
     (.637+.1*sin(26*a+4*v)+.134*cos(41*a))*(1-.57*v))
 })
 // Injection moulded shell. Each longitudinal channel has a dark
 // recessed bed, angled sidewalls and a pair of rounded entrances.
 const bands=[[0,0,ivory],[.036,0,ivory],[.043,0,navy],[.071,0,navy],
   [.077,0,brass],[.09,0,brass],[.097,0,navy],[.149,0,navy]]
 for(const q of [.254,.623,1.043]){
   bands.push([q-.088,0,navy],[q-.072,1,navy],[q-.051,2,ink],
     [q-.038,3,ink],[q+.037,3,ink],[q+.051,2,ink],[q+.072,1,navy],
     [q+.088,0,navy],[q+.157,0,navy])
 }
 bands.push([1.247,0,navy],[1.269,0,brass],[1.298,0,brass],[1.31,0,navy],
   [1.405,0,navy],[1.498,0,navy],[1.568,0,ink])
 const sides=bands.length-1
 function shell(x,z,up,depth,col,gain=1){
   const base=1.569+.011*z-.02*max(0,-z)**1.6+.004*x*x
   node((.122+depth)*x,base+(.136+depth)*up,-.291+(.149+depth)*z-.014*up,col,gain)
 }
 grid(sides*2,38,false,(u,v,i)=>{
   const [a,h,color]=bands[abs(i-sides)],t=PI*v
   const channel=max(smooth(.204,.413,t)*(1-smooth(1.1,1.359,t)),
     smooth(1.71,1.96,t)*(1-smooth(2.85,3.083,t)))
   const lift=h===1?.0007:h===2?-.0037:h===3?-.0106:0
   const dark=h>=2&&channel>.17
   shell((i<sides?-1:1)*sin(a),cos(a)*cos(t),cos(a)*sin(t),lift*channel,
     dark?color:h>=2?navy:color,dark?h===2?.743:.315:1)
 })
 // Rolled rim, overhanging front peak and a recessed foam liner.
 const edging=[[.786,.005,ink],[.883,-.02,foam],[.958,-.02,foam],
   [.972,-.017,ink],[.987,-.008,ink],[1,-.006,navy],[1,0,navy]]
 grid(72,edging.length-1,true,(u,v,i,j)=>{
   const a=u*PI*2,c=cos(a),x=sin(a),[r,h,col]=edging[j]
   const lip=smooth(.704,.975,c),peak=lip*(j===4?.022:j===5?.027:j===6?.01:0)
   const y=1.569+.011*c-.02*max(0,-c)**1.6+.004*x*x
   node(x*.122*r,y+h-peak*.143,-.291+.149*r*c+peak,col)
 })
 // A rounded rear reflector, its rubber gasket and tension adjuster.
 dome(0,1.569,-.444,.045,.014,.006,ink,22)
 dome(0,1.57,-.448,.039,.009,.004,0xb62318,20)
 for(let i=-3;i<=3;i++)dome(i*.009,1.571,-.451,.0028,.0036,.0013,0xfc6340,8)
 dome(0,1.504,-.403,.024,.019,.013,ink)
 dome(0,1.504,-.412,.017,.014,.006,0x455266)
 // The webbing splits around each ear. Use the cheek normal and the
 // next point along the strap to orient each woven edge.
 function strap(points,width){
   const tan=new T.Vector3(),edge=new T.Vector3(),out=new T.Vector3()
   const stops=[-.5,-.431,-.285,-.211,.27,.454,.5]
   grid(stops.length-1,points.length-1,false,(u,v,i,j)=>{
     const p=points[j],a=points[max(0,j-1)],b=points[min(j+1,points.length-1)]
     tan.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
     out.set(p[0],p[1]-1.513,p[2]+.302).normalize()
     edge.crossVectors(tan,out).normalize()
     const d=width*stops[i],e=.0012*sin(u*PI)
     node(p[0]+d*edge.x+e*out.x,p[1]+d*edge.y+e*out.y,p[2]+d*edge.z+e*out.z,
       i===0||i===6?ink:i===2?0x838887:web)
   })
 }
 for(const s of [-1,1]){
   strap([[s*.084,1.565,-.238],[s*.074,1.529,-.257],[s*.069,1.493,-.274],
     [s*.065,1.461,-.284],[s*.055,1.44,-.272],[s*.035,1.421,-.251],
     [s*.016,1.412,-.245],[0,1.409,-.244]],.014)
   strap([[s*.081,1.55,-.383],[s*.074,1.518,-.367],[s*.071,1.481,-.327],
     [s*.065,1.461,-.284]],.012)
   strap([[0,1.506,-.406],[s*.043,1.509,-.399],[s*.079,1.525,-.382],
     [s*.098,1.555,-.362]],.014)
   dome(s*.065,1.462,-.285,.006,.013,.016,ink,10)
   dome(s*.069,1.463,-.285,.003,.006,.009,brass,10)
   dome(s*.116,1.572,-.236,.004,.006,.006,brass,10)
   // The original atlas resolves the pupil below the spacing of
   // several eye vertices. Follow the two corneas with a finer strip
   // between the eyelids to retain a round dark iris at photo distance.
   grid(20,6,false,(u,v,i,j)=>{
     const t=2*u-1,a=t*s,b=2*v-1
     const x=.033*s+.0124*t,y=.00376*(1-.972*t*t)*b+.0007*a+.00027
     const z=-.2184-.00184*a-.00384*a*a+.00062*(1-b*b)
     const r=hypot(.0124*t,y)
     const col=j===6?0x3c251c:j===0?0x9e6553:i===9&&j===4?0xe1e5de:
       r<.0029?0x1c1712:r<.0052?0x533521:r<.0061?0x211811:0xd1c8bd
     node(x,1.534+y,z,col,.907-.194*b-.172*t*t)
   })
 }
 // No uncapped opening while the detailed vertex colours arrive.
 const before=vertices*3,tri=indices
 lathe([[1.41,-.228,.022,.022,0xb87857],[1.425,-.259,.045,.054,0xba7958],
   [1.46,-.284,.062,.086,0xbf8160],[1.497,-.294,.076,.087,0xd08d6a],
   [1.534,-.295,.078,.09,0xd39370],[1.562,-.299,.08,.091,0xc98967]])
 dome(0,1.501,-.203,.013,.032,.024,0xc48361)
 dome(0,1.457,-.199,.024,.004,.004,0x7d4537)
 for(const s of [-1,1]){
   dome(s*.078,1.504,-.311,.012,.029,.013,0xad7353)
   dome(s*.033,1.534,-.213,.014,.005,.004,0x41281e)
   dome(s*.035,1.546,-.212,.019,.003,.004,0x51331f)
 }
 const geom=new T.BufferGeometry()
 if(vertices*3>pos.length||indices>faces.length)throw Error('Bike share portrait budget')
 const P=new T.BufferAttribute(pos.subarray(0,vertices*3),3)
 const C=new T.BufferAttribute(rgb.subarray(0,vertices*3),3)
 geom.setAttribute('position',P)
 geom.setAttribute('color',C)
 geom.setAttribute('normal',new T.BufferAttribute(normals.subarray(0,vertices*3),3))
 geom.setIndex(new T.BufferAttribute(faces.subarray(0,indices),1))
 geom.boundingSphere=new T.Sphere(new T.Vector3(0,.097,.02),.267)
 function exact(buffer){
   const d=new DataView(buffer),n=d.getUint16(4,true),len=d.getUint16(6,true)
   const a=before/3
   if(d.getUint32(0)!==0x4e594331||n<1||n+a>65535||!len||len%3)throw Error('Cycle face header')
   const p=new Float32Array(before+3*n),c=new Float32Array(p.length),norm=new Float32Array(p.length)
   const idx=new Uint16Array(tri+len)
   p.set(P.array.subarray(0,before))
   c.set(C.array.subarray(0,before))
   norm.set(geom.attributes.normal.array.subarray(0,before))
   idx.set(geom.index.array.subarray(0,tri))
   let cursor=8
   for(let k=before;k<p.length;k+=3,cursor+=12){
     const x=d.getInt16(cursor,true)/65536,y=d.getInt16(cursor+2,true)/65536,z=d.getInt16(cursor+4,true)/65536
     // Draw the remaining shirt seam inside the jacket. The original
     // cut meets a button-down collar high on the back of the neck.
     const seam=(1-smooth(-.079,-.064,y))*(1-smooth(.006,.028,z))
     p[k]=x*.975*(1-.29*seam);p[k+1]=.115+y*.975;p[k+2]=z*.975*(1-.37*seam)-.001
     const brow=smooth(.018,.028,y)*smooth(.06,.088,z)*(1-smooth(.047,.064,abs(x)))
     const shade=(1-.21*smooth(.001,.03,y))*(1-.22*smooth(.065,.106,-y))
     for(let j=0;j<3;j++){
       norm[k+j]=d.getInt8(cursor+6+j)/127
       const value=d.getUint8(cursor+9+j)*(1-brow)+(j===0?215:j===1?155:127)*brow
       c[k+j]=(value/255)**2.2*shade
     }
   }
   let last=0
   for(let j=tri;j<idx.length;j++){
     const b=d.getUint8(cursor++),q=b<128?b:(b&127)+(d.getUint8(cursor++)<<7)
     last+=(q>>>1)^-(q&1)
     if(last<0||last>=n)throw Error('Cycle face index')
     idx[j]=a+last
   }
   if(cursor!==buffer.byteLength)throw Error('Cycle face payload')
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.BufferAttribute(p,3))
   geo.setAttribute('normal',new T.BufferAttribute(norm,3))
   geo.setAttribute('color',new T.BufferAttribute(c,3))
   geo.setIndex(new T.BufferAttribute(idx,1))
   geo.boundingSphere=geom.boundingSphere
   return geo
 }
 return {geom,exact}
}
window.CityCyclePortrait=function CityCyclePortrait(k,root){
 const {T}=k
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.554,metalness:.054})
 material.name='Bike share · shell and skin'
 const {geom,exact}=equipment(T)
 const mesh=new T.Mesh(geom,material)
 mesh.name='Bike share · helmet'
 mesh.position.set(0,1.419,-.319)
 mesh.visible=false
 mesh.receiveShadow=true
 root.add(mesh)
 let disposed=false
 const loaded=window.CityAssets?.cycleHead===false||typeof fetch!=='function'?Promise.resolve(false):fetch('data/cycle-head.bin')
   .then(r=>{if(!r.ok)throw Error('Cycle face '+r.status);return r.arrayBuffer()})
   .then(buffer=>{
     if(disposed)return false
     mesh.geometry=exact(buffer)
     geom.dispose()
     return true
   }).catch(()=>false)
 function update(r,mounted,external,pulse){
   mesh.visible=!!(r&&mounted&&external&&!disposed)
   if(!r||!mounted||disposed)return
   // Look into the corner and stabilize the horizon. Keep a little
   // of the crank motion in both head pitch and lateral balance.
   mesh.position.set(pulse?.x||0,1.419+(pulse?.y||0),-.319+(pulse?.z||0))
   const phase=r.crank||0,pace=smooth(.18,4.6,abs(r.speed||0)),load=r.pedalWork??pace
   const grade=r.grade||0,lean=r.lean||0,steer=r.steer||0
   const pitch=.026+.014*pace+.44*grade+.011*load*sin(2*phase-.46)
   const yaw=clamp(steer*.91-lean*.3,-.59,.59)+.022*load*sin(phase+.38)
   const bank=clamp(-.68*lean,-.28,.28)+.019*load*sin(phase-.26)
   mesh.rotation.set(pitch+.073*(r.brace?.dip||0),yaw,bank-.042*(r.brace?.sway||0),'YXZ')
 }
 function dispose(){
   if(disposed)return
   disposed=true
   mesh.removeFromParent()
   mesh.geometry.dispose()
   material.dispose()
 }
 return {mesh,loaded,update,dispose}
}
})()
