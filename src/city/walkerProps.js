'use strict'
// Carry-on cases are ordinary scene instances. A split rail follows the
// hand while the case and the low axle keep a fixed, real-world size.
;(()=>{
const {sin,cos,min,max,abs,PI}=Math
function travelBags(k,shades){
 const {T}=k,cap=k.eco?13:26
 const points=[],colors=[],indices=[],plastic=[]
 const ink=new T.Color()
 function vertex(x,y,z,hex,tint=0){
   ink.setHex(hex)
   colors.push(ink.r,ink.g,ink.b)
   plastic.push(tint)
   return points.push(x,y,z)/3-1
 }
 // Rounded shell, rubber piping, recessed lock and handle fittings.
 // Horizontal rings share normals along each side of the bevel.
 function box(x,z,w,d,lo,hi,r,b,hex,tint=0,n=3){
   const count=4*(n+1)
   const levels=b?[[lo,b],[lo+.28*b,.27*b],[lo+b,0],[hi-b,0],[hi-.28*b,.27*b],[hi,b]]:[[lo,0],[hi,0]]
   const first=points.length/3
   for(const [y,inset] of levels){
     const start=points.length/3
     for(let j=0;j<4;j++)for(let i=0;i<=n;i++){
       const a=(j+i/n)*PI/2
       vertex(x+(j===0||j===3?1:-1)*(w/2-r)+cos(a)*(r-inset),y,
          z+(j<2?1:-1)*(d/2-r)+sin(a)*(r-inset),hex,tint)
     }
     if(start===first)continue
     for(let j=0;j<count;j++){
       const a=start+j,c=start+(j+1)%count
       indices.push(a-count,a,c,c,c-count,a-count)
     }
   }
   const end=points.length/3-count
   for(let j=2;j<count;j++){
     indices.push(first,first+j-1,first+j,end,end+j,end+j-1)
   }
 }
 function wheel(x,z,r,half,hex,n=9){
   const start=points.length/3
   for(const sign of [-1,1])for(let j=0;j<n;j++){
     const a=j*2*PI/n
     vertex(x+sign*half,sin(a)*r,z+cos(a)*r,hex)
   }
   for(let j=0;j<n;j++){
     const a=start+j,b=start+(j+1)%n
     indices.push(a,a+n,b+n,b+n,b,a)
     if(j>1)indices.push(start,a-1,a,start+n,a+n,a+n-1)
   }
 }
 const rim=0x272931,grip=0x171920,nickel=0xa9aeb6,white=0xffffff
 box(0,0,.365,.222,.042,.562,.045,.028,white,1,5)
 box(0,0,.372,.106,.051,.554,.029,.014,0xb8c1c6,1,3)
 box(0,0,.375,.018,.063,.549,.008,.004,rim,0,2)
 for(const side of [-1,1]){
   // Broad pressed flutes, each with one sharp shoulder.
   for(let j=-2;j<=2;j++){
     box(.052*j,side*.109,.03,.016,.101,.512,.007,.005,white,1,2)
   }
   for(const s of [-1,1]){
     const x=s*.134,z=side*.084
     wheel(x,z,.032,.015,0x20202a)
     wheel(x,z,.014,.016,0x777c7f,7)
     box(x,z,.052,.046,.018,.064,.013,.004,rim,0,2)
   }
   const h=side*.067
   box(h,0,.039,.038,.546,.593,.009,.004,rim,0,1)
   box(h,0,.022,.023,.579,.671,.006,0,0x777a80,0,1)
   box(h,0,.0165,.017,.623,.922,.007,0,nickel,0,1)
   box(h,0,.031,.034,.894,.922,.012,.003,grip,0,1)
 }
 box(0,0,.178,.032,.904,.936,.014,.006,grip,0,3)
 box(0,0,.046,.016,.934,.937,.005,0,nickel,0,1)
 box(0,-.117,.086,.009,.403,.439,.004,0,0x494b53,0,1)
 box(.001,-.122,.04,.003,.416,.426,.001,0,0xddd3bf,0,1)
 box(.185,.016,.018,.042,.384,.46,.005,.003,grip,0,2)
 box(.19,.015,.014,.032,.417,.434,.003,0,nickel,0,1)
 const g=new T.BufferGeometry()
 const attr=(values,n)=>new T.Float32BufferAttribute(values,n)
 const dynamic=n=>new T.InstancedBufferAttribute(new Float32Array(cap*n),n).setUsage(T.DynamicDrawUsage)
 const style=dynamic(4),height=dynamic(1)
 g.setAttribute('position',attr(points,3));g.setAttribute('color',attr(colors,3))
 g.setAttribute('shell',attr(plastic,1))
 g.setAttribute('caseTint',style);g.setAttribute('extension',height)
 g.setIndex(indices);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.097})
 m.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float shell, extension; attribute vec4 caseTint; varying float caseFade;\n'+shader.vertexShader
     .replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb*=mix(vec3(1.),caseTint.rgb,shell);caseFade=caseTint.a;')
     .replace('#include <begin_vertex>','#include <begin_vertex>\nif(position.y>.79)transformed.y+=extension;')
   shader.fragmentShader='varying float caseFade;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
      '#include <clipping_planes_fragment>\nif(caseFade<.999 && fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>caseFade)discard;')
 }
 const mesh=new T.InstancedMesh(g,m,cap)
 mesh.name='On foot • carry-on cases'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.receiveShadow=true
 k.scene.add(mesh)
 const palette=[0x831d31,0x252a32,0x435672,0x3c5053,0x4a4856,0x193653,0x5e2922,0xa6a696,
   0xc49142,0x24252e,0x325667,0x696256,0x643845,0x303132,0x394c6d,0x37414d].map(v=>new T.Color(v))
 const matrix=new T.Matrix4()
 let count=0
 function add(o){
   const p=o.roller
   if(count>=cap||o.fall||p.alpha<.008||!Number.isFinite(p.x+p.y+p.z+p.alpha+o.ground))return
   const u=o.rest?0:o.walkWeight??1,s=sin(o.dir),c=cos(o.dir)
   const angle=u*(.435+(o.id&7)*.0065),tilt=sin(angle),rise=cos(angle)
   // The downhill wheel touches the floor. Tilting changes the axle's
   // reference height as well as the extension needed at the grip.
   let y=o.ground+.032+.084*tilt
   let high=(p.y-y)/rise
   const floor=o.contactSite
   if(floor?.p?.walk){
     const x=p.x-s*tilt*high,z=p.z-c*tilt*high
     const a=floor.toLocal(x,z),deck=floor.p.walk(a[0],a[1],o.contactHint)
     const step=floor.Y+deck-o.ground
     if(Number.isFinite(deck)&&abs(step)<.088){y+=step;high=(p.y-y)/rise}
   }
   const x=p.x-s*tilt*high,z=p.z-c*tilt*high
   if((x-k.eye.x)**2+(z-k.eye.z)**2<1089){
     const ground=y-.032-.084*tilt,wx=x+s*rise*.084,wz=z+c*rise*.084
     shades.add(wx,ground,wz,c,s,.32,.164,.31*p.alpha)
     for(const sign of [-1,1])
       shades.add(wx+sign*c*.134,ground,wz-sign*s*.134,c,s,.069,.065,.42*p.alpha)
   }
   matrix.set(c,s*tilt,s*rise,x, 0,rise,-tilt,y, -s,c*tilt,c*rise,z, 0,0,0,1)
   mesh.setMatrixAt(count,matrix)
   const color=palette[(o.id>>>9)&15]
   style.setXYZW(count,color.r,color.g,color.b,p.alpha)
   height.setX(count++,high-.92)
 }
 function commit(){
   mesh.count=count;mesh.visible=count>0
   if(count)mesh.instanceMatrix.needsUpdate=style.needsUpdate=height.needsUpdate=true
   count=0
   return mesh.count
 }
 return {add,commit,dispose(){mesh.removeFromParent();mesh.dispose();m.dispose();g.dispose()}}
}
// The dogs, moving axles and paws share one small set of receiver ovals.
// Tuck each just above its own surveyed deck; depth testing clips at steps.
function contacts(k){
 const {T}=k,cap=k.eco?72:136
 const g=new T.PlaneGeometry(2,2)
 const strength=new T.InstancedBufferAttribute(new Float32Array(cap),1).setUsage(T.DynamicDrawUsage)
 g.setAttribute('strength',strength)
 const m=new T.MeshBasicMaterial({color:0x161417,transparent:true,depthWrite:false})
 m.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float strength; varying vec3 footprint;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\nfootprint=vec3(position.xy,strength);')
   shader.fragmentShader='varying vec3 footprint;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`
       float fade=max(0.,1.-dot(footprint.xy,footprint.xy));
       diffuseColor.a*=fade*fade*footprint.z;
     `)
 }
 const mesh=new T.InstancedMesh(g,m,cap),matrix=new T.Matrix4()
 mesh.name='On foot • ground contact'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false
 k.scene.add(mesh)
 let count=0
 function add(x,y,z,c,s,w,d,opacity){
   if(count>=cap||opacity<.002)return
   matrix.set(w*c,-d*s,0,x, 0,0,1,y+.009, -w*s,-d*c,0,z, 0,0,0,1)
   mesh.setMatrixAt(count,matrix);strength.setX(count++,opacity)
 }
 function commit(){
   mesh.count=count;mesh.visible=count>0
   if(count)mesh.instanceMatrix.needsUpdate=strength.needsUpdate=true
   count=0
 }
 // The same two-triangle receiver can sit on a table or cushion.
 // Keep it within the tabletop and fade with the actual palm pose.
 function table(o){
   if(count>=cap-20)return
   const t=o.meal,bar=t?.bar,board=o.boardPose,c=cos(o.dir),s=sin(o.dir)
   const base=o.ground,level=base+(t?.top??.755)
   const dark=o.tableFade*min(1,(10-o.d)*.37)
   const rear=t?.booth?.059:0
   add(o.x+s*rear,base+o.seat+(bar?.006:t?.street?.001:-.003),o.z+c*rear,c,s,
      board?.182:.221,t?.street?.133:board?.181:.193,.56*dark)
   const print=o.tablePrint
   for(let i=0;i<=4;i+=4){
     if(print[i+2]>.002)add(print[i],level-.005,print[i+1],c,s,
       .117,print[i+3],.52*print[i+2]*dark)
   }
   const cup=t?.drink
   if(cup?.alpha>0&&cup.raise<.34)add(cup.x,level-.005,cup.z,c,s,
     .074,.063,.61*dark*(1-cup.raise/.34))
 }
 return {add,table,commit,dispose(){mesh.removeFromParent();mesh.dispose();m.dispose();g.dispose()}}
}
// One palette and a row of affine joint frames per animal. Mesh sections
// are built once in bone space, including their individual coat markings.
// A short four-beat walk is solved from horizontal travel, not wall time.
function parkDogs(k,crew,shades){
 const {T}=k,cap=k.eco?6:10,joints=36,tones=14,width=joints*3+tones
 const vertices=[],indices=[],marks=[]
 const coat=0,mantle=1,bib=2,point=3,dark=4,light=5,ear=6,web=7,
       buckle=8,mouth=9,tongue=10,iris=11,lead=12,sole=13
 // Form the silhouette along +Z. A strand of darker fur along the spine,
 // a lighter throat and toe markings are cut to the curved surface.
 function loft(b,t,rows,n=10){
   const first=vertices.length/3
   for(const [z,y,w,h,x=0,shade=t] of rows){
     const start=vertices.length/3
     for(let i=0;i<n;i++){
       const a=i*(2*PI/n),c=cos(a),s=sin(a)
       const tone=typeof shade==='function'?shade(z,s,c):shade
       vertices.push(x+w*c,y+h*s,z)
       marks.push(b,tone,.936+.064*s)
     }
     if(start!==first)for(let j=0;j<n;j++){
       const p=start+j,q=start+(j+1)%n
       indices.push(p-n,q-n,q,p-n,q,p)
     }
   }
   const end=vertices.length/3-n
   for(let j=2;j<n;j++)indices.push(first,first+j,first+j-1,end,end+j-1,end+j)
 }
 function oval(b,t,x,y,z,w,h,d,n=9,m=5){
   const ring=[]
   for(let j=0;j<=m;j++){
     const a=(j/m-.5)*PI,r=max(.037,cos(a))
     ring.push([z+d*sin(a),y,w*r,h*r,x])
   }
   loft(b,t,ring,n)
 }
 function pipe(b,t,a,z,r,s=r,n=7){
   loft(b,t,[[a,0,r,r],[z,0,s,s]],n)
 }
 function back(z,h){
   return z>.201&&h<-.145?bib:h>.166+z*.95?mantle:coat
 }
 loft(0,back,[[-.306,.372,.025,.052],[-.277,.374,.069,.097],
   [-.224,.378,.098,.117],[-.161,.397,.102,.113],[-.104,.402,.092,.097],
   [-.063,.401,.09,.094],[.028,.385,.108,.121],[.099,.366,.121,.152],
   [.156,.368,.128,.16],[.208,.38,.116,.151],[.254,.392,.087,.116],
   [.278,.402,.051,.08],[.282,.417,.021,.035]],18)
 // Shoulder yoke, narrow piping and the D-ring on the top of the harness.
 loft(0,web,[[.074,.367,.122,.155],[.082,.368,.126,.158],[.113,.369,.129,.162],
    [.122,.37,.127,.16]],16)
 oval(0,buckle,0,.532,.097,.017,.017,.024)
 oval(0,web,0,.541,.097,.009,.009,.018)
 loft(1,(z,h)=>h<-.21?bib:h>.35&&z<.124?mantle:coat,
   [[-.04,0,.132,.134],[.045,0,.127,.124],[.127,0,.1,.104],
    [.178,0,.09,.084],[.217,0,.087,.066]],16)
 pipe(1,web,.136,.168,.105,.1,16)
 pipe(1,buckle,.139,.144,.1058,.105,16)
 oval(1,buckle,0,-.102,.149,.017,.027,.012)
 // Head, broad jaw, forehead and eyebrows.
 loft(2,(z,h)=>h<-.48?bib:h>.18?mantle:coat,[
   [-.105,0,.027,.042],[-.076,.007,.076,.078],[-.024,.011,.104,.101],
   [.022,.009,.098,.098],[.061,.006,.084,.081],[.082,-.008,.071,.053],
   [.099,-.022,.066,.037]],16)
 loft(2,(z,h)=>h<.175?bib:point,[[.061,-.017,.068,.043],
   [.099,-.013,.061,.042],[.139,-.011,.056,.038],[.172,-.009,.046,.027],
   [.185,-.012,.035,.02]],12)
 oval(2,mouth,0,-.049,.119,.053,.021,.063)
 oval(2,bib,0,-.065,.112,.046,.019,.058)
 loft(2,tongue,[[.133,-.055,.022,.007],[.169,-.062,.024,.008],
   [.181,-.084,.021,.011],[.188,-.09,.012,.008]],8)
 oval(2,dark,0,.003,.183,.036,.023,.02,12)
 for(const side of [-1,1]){
   const x=.057*side
   oval(2,dark,x,.031,.064,.021,.019,.013)
   oval(2,iris,x,.03,.072,.016,.016,.012)
   oval(2,dark,x-.001*side,.032,.08,.011,.011,.006,8)
   oval(2,light,x-.004,.037,.086,.0038,.0038,.002,6,3)
   oval(2,point,x+.004*side,.057,.055,.022,.009,.014)
   oval(2,point,side*.078,-.005,.051,.016,.021,.029)
   oval(2,sole,.016*side,.004,.201,.007,.005,.003,6,4)
 }
 for(let b=3;b<=4;b++)loft(b,ear,[
   [-.019,0,.022,.033],[.027,0,.041,.057],[.063,0,.031,.047],
   [.102,0,.018,.039],[.126,0,.011,.023],[.134,0,.007,.007]],10)
 // Five tapered tail links overlap to follow the curve of a wag.
 const tail=[.041,.047,.041,.034,.026,.008]
 for(let j=0;j<5;j++){
   const a=tail[j],r=tail[j+1]
   loft(5+j,j===4?bib:j===0?mantle:coat,
     [[-.023,0,a*.75,a*.75],[0,0,a,a],[.084,0,r,r],[.102,0,r*.69,r*.69]],9)
 }
 for(let i=0;i<4;i++){
   const b=10+4*i,front=i<2,w=front?.051:.063,h=front?.065:.095
   loft(b,coat,[[-.071,0,.021,.027],[-.033,0,w*.748,h*.874],[.029,0,w,h],
      [.096,0,w*.838,h*.874],[.164,0,.035,.044],[.214,0,.029,.032],
      [.235,0,.014,.018]])
   loft(b+1,coat,[[-.022,0,.019,.021],[.019,0,.033,.039],
      [.073,0,.028,.034],[.156,0,.018,.022,0,point],[.211,0,.021,.02,0,point]])
   loft(b+2,point,[[-.013,0,.017,.018],[.01,0,.022,.023],
      [.066,0,.019,.018,0,bib],[.106,0,.023,.023,0,bib]],8)
   loft(b+3,bib,[[-.038,.022,.011,.012],[-.017,.025,.032,.024],
      [.015,.025,.034,.025],[.049,.021,.031,.02],[.072,.017,.012,.013]],9)
   for(let j=-1;j<=1;j++)oval(b+3,bib,j*.019,.016,.052-.006*abs(j),.013,.014,.022,7,4)
 }
 // Flexible webbing with steel clip at the harness.
 for(let j=0;j<10;j++)pipe(26+j,j===0?buckle:lead,-.005,.104,j===0?.008:.0058)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('fur',new T.Float32BufferAttribute(marks,3))
 g.setIndex(indices);g.computeVertexNormals()
 const rows=new Float32Array(cap*width*4)
 const maps=new T.DataTexture(rows,width,cap,T.RGBAFormat,T.FloatType)
 maps.generateMipmaps=false;maps.minFilter=maps.magFilter=T.NearestFilter
 const m=new T.MeshStandardMaterial({vertexColors:false,roughness:.9})
 m.onBeforeCompile=shader=>{
   shader.uniforms.pets={value:maps}
   shader.vertexShader=`
     uniform sampler2D pets;
     attribute vec3 fur;
     varying vec4 furShade;
     vec4 petRow(int x){return texelFetch(pets,ivec2(x,gl_InstanceID),0);}
   `+shader.vertexShader.replace('#include <beginnormal_vertex>',`
     int firstJoint=int(fur.x)*3;
     vec4 r0=petRow(firstJoint),r1=petRow(firstJoint+1),r2=petRow(firstJoint+2);
     mat3 pose=transpose(mat3(r0.xyz,r1.xyz,r2.xyz));
     vec3 objectNormal=pose*(normal/max(vec3(.0001),
       vec3(dot(pose[0],pose[0]),dot(pose[1],pose[1]),dot(pose[2],pose[2]))));
     furShade=petRow(${3*joints}+int(fur.y));
     furShade.rgb*=fur.z;
   `).replace('#include <begin_vertex>',`
     vec3 transformed=pose*position+vec3(r0.w,r1.w,r2.w);
   `)
   shader.fragmentShader='varying vec4 furShade;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`
       if(furShade.a<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>furShade.a)discard;
       diffuseColor.rgb*=furShade.rgb;
     `)
 }
 m.customProgramCacheKey=()=> 'canine-v1'
 const mesh=new T.InstancedMesh(g,m,cap)
 mesh.name='On foot • dogs on leads'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.frustumCulled=false;mesh.receiveShadow=true
 k.scene.add(mesh)
 const coats=[
   [0xcb8035,0xb66b2d,0xffdd9c,0xe39c4b,0x9a481f,0x206b76],
   [0x1d201f,0x17191e,0xf0dfca,0xab6438,0x1e1e23,0xbf3639],
   [0xa7592a,0x4d3525,0xf4dfb6,0xd4863e,0x703916,0x2f6386],
   [0xe5b875,0xdb9c57,0xffe5bf,0xecc589,0xb97639,0xc62c28],
   [0x733820,0x2e2425,0xdbc6aa,0xc4793c,0x392521,0xc19c2b],
   [0x784222,0x5e341d,0xb5764e,0x8e542a,0x5c2c17,0x209598]
 ].map(([a,b,c,d,e,f])=>[a,b,c,d,0x201b1c,0xfdf9ec,e,f,0xbfc3c4,
     0x4a2921,0xd66b7d,0x7d482a,f,0x100e0f].map(v=>new T.Color(v)))

 const matrix=new T.Matrix4(),tau=2*PI
 let count=0,row=0
 function frame(b,x,y,z,ax,ay,az,bx,by,bz,cx,cy,cz){
   let i=row+12*b
   rows[i++]=ax;rows[i++]=bx;rows[i++]=cx;rows[i++]=x
   rows[i++]=ay;rows[i++]=by;rows[i++]=cy;rows[i++]=y
   rows[i++]=az;rows[i++]=bz;rows[i++]=cz;rows[i]=z
 }
 // Long axis +Z. Keep the transverse axis close to the animal's X.
 function span(b,x,y,z,u,v,w,len){
   const dx=u-x,dy=v-y,dz=w-z,n=max(.0001,Math.hypot(dx,dy,dz))
   const s=max(.0001,Math.hypot(dy,dz)),a=dz/s,c=-dy/s
   frame(b,x,y,z,s/n,c*dx/n,-a*dx/n,0,a,c,dx/len,dy/len,dz/len)
 }
 function ground(o,x,z){
   const site=o.contactSite
   if(site?.p.walk){
     const [u,v]=site.toLocal(x,z),y=site.p.walk(u,v,o.contactHint)
     if(Number.isFinite(y)&&abs(site.Y+y-o.ground)<.25)return site.Y+y
   }
   return o.ground
 }
 function pet(bag,o,time){
   const s=sin(o.dir),c=cos(o.dir),a=bag.side
   const dt=time-bag.time
   const stale=!(dt>=0&&dt<.24)
   const vary=o.delay
   const size=bag.size,idle=bag.idle
   let side=.757+.077*sin(time*.965+vary),ahead=.408+.201*sin(time*.747-vary)
   // Follow beside the person, drawing in on the two central lanes.
   // Yield the space between two opposing pairs at the Mall.
   if(bag.mall&&o.company&&o.contactSite){
     const x=o.contactSite.toLocal(o.x,o.z)[0]
     if(abs(x)<1.55)side-=.199*min(1,(1.55-abs(x))*1.6)
   }
   let off=0,fallBack=0
   function avoid(x,z,r){
     const dx=x-o.x,dz=z-o.z,f=dx*s+dz*c-ahead
     if(abs(f)>2.45)return
     const dist=(dx*c-dz*s)*a
     if(abs(dist-side)>r+.61)return
     const reach=max(0,min(1,(2.45-abs(f))/1.79))
     const amount=max(0,r+.153-abs(side-dist))*reach*reach*(3-2*reach)
     const slide=dist>side? -amount:amount
     if(abs(slide)>abs(off))off=slide
     if(dist>.388&&dist<1.05)fallBack=max(fallBack,amount*.721)
   }
   if(!idle&&!k.flying)avoid(k.eye.x,k.eye.z,.395)
   for(let i=0;!idle&&i<crew.stats.drawn;i++){
     const q=crew.active[i]
     if(o!==q&&abs(q.x-o.x)<3.4&&abs(q.z-o.z)<3.4)avoid(q.x,q.z,.313)
   }
   side=min(1.042,max(.491,side+off));ahead-=fallBack
   // At the entrance the lead stays loose and all four paws are planted.
   // Let the eyes, ears and tail follow the owner while the feet stay put.
   if(idle){side=.777;ahead=.412}
   if(!stale){
     side=bag.sideWalk+max(-.56*dt,min(.56*dt,side-bag.sideWalk))
     ahead=bag.reach+max(-.394*dt,min(.394*dt,ahead-bag.reach))
   }
   bag.sideWalk=side;bag.reach=ahead
   const x=o.x+c*side*a+s*ahead,z=o.z-s*side*a+c*ahead
   const y=ground(o,x,z)
   const dx=x-bag.u,dz=z-bag.w,delta=Math.hypot(dx,dz)
   const reset=stale||delta>.67
   let heading=o.dir
   if(!reset&&delta>.0001){
     const turn=Math.atan2(dx*c-dz*s,dx*s+dz*c)
     heading+=min(.41,max(-.41,turn))
     const yaw=heading-bag.yaw
     heading=bag.yaw+Math.atan2(sin(yaw),cos(yaw))*min(1,dt*9.13)
   }else if(!reset)heading=bag.yaw
   const u=cos(heading),v=sin(heading)
   matrix.set(size*u,0,size*v,x, 0,size,0,y, -size*v,0,size*u,z, 0,0,0,1)
   mesh.setMatrixAt(count,matrix)
   // A previous frame's stance paws stay in world space around bends.
   // A jump or a return from culling starts a fresh contact cycle.
   const stride=.673,bias=.574
   let cycle=(reset?vary:bag.phase+delta/(size*stride))%1
   const wet=1-.231*(o.wet||0),pattern=coats[bag.coat]
   row=count*width*4
   let tint=row+12*joints
   for(const color of pattern){
     rows[tint++]=color.r*wet;rows[tint++]=color.g*wet;rows[tint++]=color.b*wet;rows[tint++]=bag.alpha
   }
   const alpha=idle?.228*sin(time*1.946+vary):cycle*tau,sway=.009*sin(alpha+.391),bob=.007*cos(alpha*2-.711)
   const pitch=.03*sin(2*alpha),tx=cos(pitch),ty=sin(pitch)
   frame(0,sway,bob,0,1,0,0,0,tx,-ty,0,ty,tx)
   const owner=idle?max(0,cos(time*.779+vary))**3:0
   const look=.32*sin(time*.846+vary)+.141*sin(time*2.376)-a*.526*owner
   const sniff=.5+.5*sin(time*1.202+vary)
   const nod=.119+.063*sin(2*alpha)+.39*sniff**4-.588*owner
   const X=sway+.037*sin(look),Y=.578+bob-.053*sniff**4,Z=.286+.027*sniff
   span(1,sway,.389+bob,.141,X,Y,Z,.215)
   const l=sin(look),h=cos(look),f=sin(nod),g=cos(nod)
   frame(2,X,Y,Z,h,0,-l,l*f,g,h*f,l*g,-f,h*g)
   for(let i=0;i<2;i++){
     const r=i?1:-1
     const ex=X+h*r*.088-.022*l,ey=Y+.06,ez=Z-l*r*.088-.022*h
     const pricked=bag.coat===4
     const spread=r*(pricked?.038:.025+.016*cos(alpha+r))
     const aft=pricked?-.033:-.045+.037*sin(alpha*2+r*.922)
     span(3+i,ex,ey,ez,ex+h*spread+l*aft,ey+(pricked?.111:-.119),ez-l*spread+h*aft,.134)
   }
   let px=sway,py=.437+bob,pz=-.226
   for(let j=0;j<5;j++){
     const yaw=.369*sin(time*5.471-j*.511+vary)+.106*sin(alpha)
     const bend=-.878+.337*j+.108*sin(time*2.171-j*.217)
     const n=.084*cos(bend),q=px+n*sin(yaw),r=py+.084*sin(bend),s=pz-n*cos(yaw)
     span(5+j,px,py,pz,q,r,s,.084);px=q;py=r;pz=s
   }
   const near=(x-k.eye.x)**2+(z-k.eye.z)**2<1089
   if(near)shades.add(x,y,z,u,v,size*.241,size*.51,.22*bag.alpha)
   for(let i=0;i<4;i++){
     const front=i<2,r=i%2?1:-1,b=10+4*i
     const hipX=sway+r*(front?.077:.075),hipY=(front?.396:.392)+bob,hipZ=front?.175:-.179
     const phase=idle?.5*bias+r*(front?-.053:.038):(cycle+(i%2?.5:0)+(front?.754:0))%1
     const swing=max(0,(phase-bias)/(1-bias))
     let hx=r*(front?.079:.084)
     let hz=hipZ+stride*(.5*bias-phase)
     let lift=0
     if(swing>0){
       const w=sin(PI*swing)
       hz+=stride*swing*swing*(3-2*swing)
       lift=(front?.079:.071)*w*w
       hx+=r*.015*w
     }
     const foot=bag.feet[i]
     if(!reset&&phase<bias&&foot.phase<=phase&&foot.phase<bias){
       const ox=foot.x-x,oz=foot.z-z
       const stuckX=(ox*u-oz*v)/size,stuckZ=(ox*v+oz*u)/size
       // A tight turn can make a foot lag behind the body. Limit the
       // outside step so the leg always remains within the hip socket.
       hx+=max(-.048,min(.048,stuckX-hx))
       hz+=max(-.04,min(.04,stuckZ-hz))
     }
     const wx=x+size*(u*hx+v*hz),wz=z+size*(u*hz-v*hx)
     const wy=near?ground(o,wx,wz):y
     const hy=(wy-y)/size+lift
     foot.phase=phase;foot.x=wx;foot.y=wy+lift*size;foot.z=wz
     if(near&&lift<.054)shades.add(wx,wy,wz,u,v,.066*size,.104*size,(.37-lift*6.8)*bag.alpha)
     frame(b+3,hx,hy,hz,1,0,0,0,1,0,0,0,1)
     const ankleY=hy+(front?.093:.137)-.013*sin(PI*swing)
     const ankleZ=hz-(front?.016:.068)+.018*sin(2*PI*swing)
     span(b+2,hx,ankleY,ankleZ,hx,hy+.023,hz,.102)
     // Two-link IK. Front elbow points back and hind knee points ahead.
     const dy=ankleY-hipY,dz=ankleZ-hipZ,dist=Math.hypot(dy,dz)
     const upper=front?.205:.211,lower=front?.175:.194
     const run=(upper*upper-lower*lower+dist*dist)/(2*dist),bend=(front?-1:1)*Math.sqrt(max(.0002,upper*upper-run*run))
     const kx=(hx+hipX)*.5,ky=hipY+(dy*run+dz*bend)/dist,kz=hipZ+(dz*run-dy*bend)/dist
     span(b,hipX,hipY,hipZ,kx,ky,kz,.21)
     span(b+1,kx,ky,kz,hx,ankleY,ankleZ,.2)
   }
   const ax=sway,ay=bob+ty*.097+tx*.532,az=tx*.097-ty*.532
   const bx=((bag.x-x)*u-(bag.z-z)*v)/size,by=(bag.y-y)/size,bz=((bag.x-x)*v+(bag.z-z)*u)/size
   const slack=max(.044,.227-.155*Math.hypot(ax-bx,ay-by,az-bz))
   px=ax;py=ay;pz=az
   for(let j=0;j<10;j++){
     const t=(j+1)*.1,w=4*t*(1-t)
     const q=ax+(bx-ax)*t,r=ay+(by-ay)*t-w*slack,s=az+(bz-az)*t+w*.027*sin(alpha)
     span(26+j,px,py,pz,q,r,s,.1);px=q;py=r;pz=s
   }
   bag.time=time;bag.u=x;bag.v=y;bag.w=z;bag.yaw=heading;bag.phase=cycle
   count++
 }
 function add(o,time){
   const p=o.lead
   if(count>=cap||o.fall||p.alpha<.008||!Number.isFinite(p.x+p.y+p.z+p.alpha+o.ground))return
   pet(p,o,time)
 }
 function commit(){
   mesh.count=count;mesh.visible=count>0
   if(count)mesh.instanceMatrix.needsUpdate=maps.needsUpdate=true
   count=0
   return mesh.count
 }
 return {add,commit,dispose(){mesh.removeFromParent();mesh.dispose();m.dispose();g.dispose();maps.dispose()}}
}
// Single instanced drink holder for the street crowd. Keep the paper
// shell, recessed lid, collar, sleeves and rolled foot in the same draw.
function streetCoffee(k,ale=false){
 const {T}=k,cap=k.eco?12:28,N=16,pts=[],colors=[],part=[],idx=[]
 const ink=new T.Color()
 function ring(height,radius,hex,band,join,lip=0){
   const base=pts.length/3
   ink.setHex(hex)
   for(let j=0;j<N;j++){
     const a=2*PI*j/N
     const seal=1.+.042*(j&1)
     const notch=lip&&j===N/2
     pts.push(sin(a)*radius,height-(notch?.0024:0),cos(a)*radius)
     const shade=notch?.052:band===1?seal:1.
     colors.push(ink.r*shade,ink.g*shade,ink.b*shade);part.push(band)
     if(join){
       const i=base+j,u=base+(j+1)%N
       idx.push(i-N,u-N,i,u-N,u,i)
     }
   }
 }
 if(ale){
   // Amber below the meniscus, a bright rolled rim and a little
   // uneven foam. The hand contacts the tapered wall at the same
   // radius as takeaway cups. Keep liquid opaque in the crowd pass.
   ring(-.084,.0001,0xd4a461,0,false)
   ring(-.084,.0291,0xd4a461,0,true)
   ring(-.082,.0305,0xeae5d4,0,true)
   ring(-.079,.0306,0x989993,0,true)
   ring(-.077,.0307,0xd1c5a5,0,true)
   ring(-.073,.0309,0xf6cd72,1,true)
   ring(-.067,.0313,0xffed9d,1,true)
   ring(-.032,.03496,0xf9dea7,1,true)
   ring(.009,.03796,0xffd07d,1,true)
   ring(.041,.04029,0xe2be91,1,true)
   ring(.05,.04095,0xfee69f,1,true)
   ring(.052,.0411,0xe1b972,0,true)
   ring(.054,.0412,0xffebc5,0,true)
   ring(.057,.04136,0xfdf1d4,0,true)
   ring(.06,.04145,0xaab2b1,0,true)
   ring(.0698,.0416,0xaca08f,0,true)
   ring(.071,.0418,0xf5f8f2,0,true)
   ring(.071,.0374,0xfafcf8,0,true)
   ring(.069,.0373,0xa4a6a0,0,true)
   ring(.059,.0367,0xefe3c9,0,true)
   ring(.057,.0363,0xf8e7c6,0,true)
   ring(.0575,.029,0xf2d9a4,0,true)
   ring(.058,.0001,0xf7e8cc,0,true)
 }else{
   ring(-.062,.0001,0xb8aea1,0,false)
   ring(-.062,.0276,0xbfb6a7,0,true)
   ring(-.06,.0291,0xe8ddd3,0,true)
   ring(-.057,.0294,0xf9f2e7,0,true)
   ring(-.056,.0295,0xeee6d8,0,true)
   ring(-.041,.0311,0xf4f0e9,0,true)
   ring(-.0392,.0339,0x7f694d,0,true)
   ring(-.035,.0347,0xefe8d1,1,true)
   ring(-.033,.0349,0xf4eac4,0,true)
   ring(-.0311,.035,0xeff3ea,1,true)
   ring(.022,.0389,0xffffff,1,true)
   ring(.0241,.0391,0xe5cfad,0,true)
   ring(.0262,.0393,0xffffff,1,true)
   ring(.031,.0396,0xffffff,1,true)
   ring(.032,.0387,0x827463,0,true)
   ring(.032,.0376,0xc0b5a5,0,true)
   ring(.052,.0395,0xeee6dc,0,true)
   ring(.054,.0411,0xafa79a,0,true)
   ring(.054,.0415,0xf1f2f4,2,false)
   ring(.06,.0423,0xfdfcfc,2,true)
   ring(.062,.0417,0xecf0ed,2,true)
   ring(.062,.0374,0xb8bfba,2,true)
   ring(.063,.037,0xecebe5,2,true)
   ring(.071,.0348,0xfbfdfb,2,true)
   ring(.072,.029,0xeceff6,2,true,1)
   ring(.071,.024,0xf7f4eb,2,true,1)
   ring(.065,.0233,0xb3b2b0,2,true)
   ring(.065,.0001,0xc7c3be,2,true)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setAttribute('sleeve',new T.Float32BufferAttribute(part,1))
 const style=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('paperTint',style)
 g.setIndex(idx);g.computeVertexNormals()
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:ale?.316:.712})
 material.onBeforeCompile=shader=>{
   shader.vertexShader='attribute float sleeve; attribute vec4 paperTint; varying float paperFade;\n'+shader.vertexShader
     .replace('#include <color_vertex>',`#include <color_vertex>
       paperFade=abs(paperTint.w);
       vColor.rgb*=sleeve<.5?vec3(1.):sleeve<1.5?paperTint.rgb:paperTint.w<0.?vec3(.023,.019,.018):vec3(.89);`)
   shader.fragmentShader='varying float paperFade;\n'+shader.fragmentShader
     .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
       if(paperFade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>paperFade)discard;`)
 }
 const mesh=new T.InstancedMesh(g,material,cap)
 mesh.name=ale?'On foot • draught glasses':'On foot • paper cups';mesh.frustumCulled=false;mesh.receiveShadow=true
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0
 k.scene.add(mesh)
 const palette=(ale?[0xf7a62a,0x9c5619,0xdb8724,0xa87125,0xd69523,0xf7b737,0x763a17,0xd68627]:
   [0xab7148,0x214f76,0x1a4373,0x285046,0x85473a,0xad804a,0xc29064,0xb07b52]).map(x=>new T.Color(x))
 const M=new T.Matrix4()
 let count=0
 function add(o,cup){
   if(count>=cap||o.fall||!(cup.alpha>.004)||o.d>28)return
   const a=sin(cup.azimuth),b=cos(cup.azimuth),p=sin(cup.pitch),q=cos(cup.pitch),w=o.width,h=o.scale
   // The hand's +Z is the tumbler's vertical axis. Preserve the same
   // scale and position as the skinned finger vertices, including tilt.
   M.set(b*w,a*q*h,-a*p*h,cup.x, 0,-p*h,-q*h,cup.y, -a*w,b*q*h,-b*p*h,cup.z, 0,0,0,1)
   mesh.setMatrixAt(count,M)
   const color=palette[(o.id>>>11)&7]
   const alpha=cup.alpha*min(1,(28-o.d)*.26)
   style.setXYZW(count,color.r,color.g,color.b,o.id&32?-alpha:alpha)
   count++
 }
 function commit(){
   mesh.count=count;mesh.visible=count>0
   if(count)mesh.instanceMatrix.needsUpdate=style.needsUpdate=true
   count=0
   return mesh.count
 }
 return {add,commit,dispose(){mesh.removeFromParent();mesh.dispose();material.dispose();g.dispose()}}
}
// The phone rides in the same solved frame as the fingertips. Its
// enclosure, bevels, camera barrels and glass are a single instanced
// mesh. A swipe advances the display without redrawing a canvas.
function travelPhones(k){
 const {T}=k,cap=k.eco?12:28
 const pts=[],indices=[],rgb=[],tags=[]
 const tint=new T.Color()
 function loop(x,y,z,rx,ry,r,n,color,finish,prior,face){
   const start=pts.length/3,N=4*(n+1)
   tint.setHex(color)
   for(let i=0;i<N;i++){
     const j=Math.floor(i/(n+1)),a=(j+i%(n+1)/n)*PI*.5
     const X=x+(j===0||j===3?1:-1)*(rx-r)+r*cos(a)
     const Y=y+(j<2?1:-1)*(ry-r)+r*sin(a)
     pts.push(X,Y,z);rgb.push(tint.r,tint.g,tint.b);tags.push(finish)
     const p=start+i,b=start+(i+1)%N
     if(prior)indices.push(p-N,b-N,p,b-N,b,p)
     if(face&&i>0&&i+1<N){
       if(face>0)indices.push(start,p,b)
       else indices.push(start,b,p)
     }
   }
 }
 loop(0,0,-.00471,.0352,.0728,.0085,3,0xdbd8d6,1,false,-1)
 loop(0,0,-.0034,.0367,.074,.0096,3,0xc1bfba,1,true)
 loop(0,0,.0029,.0367,.074,.0096,3,0xfff8ea,1,true)
 loop(0,0,.00476,.0354,.0729,.0085,3,0x12151a,0,true,1)
 loop(0,0,.00493,.034,.0716,.0076,3,0x070b0e,2,false,1)
 loop(.016,.053,-.00585,.0146,.0158,.0067,2,0x303034,0,false,-1)
 for(const [x,y] of [[.021,.06],[.011,.0465]]){
   loop(x,y,-.00812,.0063,.0063,.0061,2,0x595961,0,false,-1)
   loop(x,y,-.0074,.0073,.0073,.0071,2,0xaeafb0,0,true)
   loop(x,y,-.0046,.0073,.0073,.0071,2,0x382f31,0,true)
   loop(x,y,-.00819,.0052,.0052,.0049,2,0x0b1017,0,false,-1)
   loop(x-.001,y+.0015,-.00829,.0019,.0014,.0013,1,0x475369,0,false,-1)
 }
 loop(.008,.06,-.00612,.0025,.0025,.0024,1,0xebdcb8,0,false,-1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('phonePart',new T.Float32BufferAttribute(tags,1))
 const wear=new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('phoneTint',wear)
 g.setIndex(indices);g.computeVertexNormals()
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.366,metalness:.152})
 material.onBeforeCompile=s=>{
   s.vertexShader='attribute float phonePart; attribute vec4 phoneTint; varying vec4 vScreen;\n'+s.vertexShader
     .replace('#include <color_vertex>',`#include <color_vertex>
       vScreen=vec4(position.xy/vec2(.068,.1432)+.5,phonePart,phoneTint.w);
       if(phonePart==1.)vColor.rgb*=phoneTint.rgb;
       if(phonePart==2.)vScreen.z+=phoneTint.g;`)
   s.fragmentShader='varying vec4 vScreen;\n'+s.fragmentShader
     .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
       float phoneFade=fract(vScreen.w)*2.;
       if(phoneFade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>phoneFade)discard;`)
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
       if(vScreen.z>1.99){
         vec2 p=vScreen.xy;
         vec3 led=vec3(.009,.015,.024);
         if(vScreen.w>=192.){
           // Camera mode reuses the same glass. Frame the horizon with
           // a focus reticle and darken briefly on the shutter tap.
           float tag=floor(vScreen.w)-192.;
           float park=step(31.5,tag);
           float shutter=mod(tag,32.)/24.;
           float aa=clamp(fwidth(p.x),.006,.237);
           if(p.y>.248&&p.y<.877){
             float skyline=fract(sin(floor(p.x*11.)*1.115+vScreen.z)*382.84);
             float edge=.487+.178*skyline+.109*park;
             vec3 ground=mix(vec3(.074,.059,.047),vec3(.057,.128,.047),park);
             led=mix(ground*(.533+skyline),vec3(.241,.397,.544),
               smoothstep(edge-.026,edge+.026,p.y));
             vec2 focus=abs((p-vec2(.5,.562))*vec2(1.,2.1));
             float line=abs(max(focus.x,focus.y)-.115);
             led+=vec3(.35,.223,.004)*(1.-smoothstep(.004,.012+.383*aa,line));
             led*=1.-.92*shutter;
           }else{
             float d=length((p-vec2(.5,.144))*vec2(1.,2.1));
             led+=vec3(.634)*(1.-smoothstep(.092,.121+.368*aa,d))*(1.-.571*shutter);
             if(abs(p.y-.931)<.009&&abs(p.x-.5)<.117)led+=vec3(.658,.427,.027);
           }
         }else{
           vec2 grid=vec2(p.x,p.y*8.-floor(vScreen.w)/22.);
           vec2 d=fract(grid)-.5;
           float line=floor(grid.y);
           float seed=fract(sin(line*18.31+vScreen.z*16.3)*5213.2);
           float width=.31+.28*seed;
           float aa=clamp(fwidth(grid.y),.003,.571);
           if(p.y>.837){
             led=vec3(.042,.161,.289);
             if(abs(p.y-.891)<.017&&abs(p.x-.27)<.179)led=vec3(.61,.653,.661);
             if(abs(p.y-.964)<.014&&abs(p.x-.51)<.093)led=vec3(.001);
           }else if(p.y<.096){
             led*=2.7;
             if(abs(p.y-.029)<.005&&abs(p.x-.5)<.173)led+=vec3(.559);
           }else{
             float mark=length(vec2(4.1*(p.x-.149),d.y));
             vec3 hue=mix(vec3(.098,.249,.573),vec3(.19,.392,.201),seed);
             led=mix(led,hue,1.-smoothstep(.209,.261+aa,mark));
             float label=abs(d.y-.122);
             float copy=abs(d.y+.109);
             if(p.x>.257&&p.x<.257+width)led+=vec3(.382)*(1.-smoothstep(.034,.093+aa,label));
             if(p.x>.257&&p.x<.91)led+=vec3(.117)*(1.-smoothstep(.016,.064+aa,copy));
           }
         }
         totalEmissiveRadiance+=led;
       }`)
 }
 const mesh=new T.InstancedMesh(g,material,cap)
 mesh.name='On foot • phones';mesh.frustumCulled=false;mesh.receiveShadow=true
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0
 k.scene.add(mesh)
 const cases=[0x283342,0x282628,0xddd9d2,0x714735,0x222d37,0x39333c,0x49737e,0x626668].map(x=>new T.Color(x))
 const M=new T.Matrix4()
 let count=0
 function add(o,q){
   if(count>=cap||o.fall||!(q.alpha>.004)||o.d>=26)return
   const a=sin(q.azimuth),b=cos(q.azimuth),p=sin(q.pitch),r=cos(q.pitch),h=o.scale,w=o.width
   M.set(-b*h,a*p*h,-a*r*w,q.x,0,r*h,p*w,q.y,a*h,b*p*h,-b*r*w,q.z,0,0,0,1)
   mesh.setMatrixAt(count,M)
   const color=cases[(o.id>>>9)&7]
   const scroll=q.camera?192+(q.park?32:0)+Math.round(24*q.shutter):Math.round((q.scroll%8)*22)
   wear.setXYZW(count,color.r,color.g,color.b,scroll+.5*q.alpha*min(1,(26-o.d)*.26))
   count++
 }
 function commit(){
   mesh.count=count;mesh.visible=count>0
   if(count)mesh.instanceMatrix.needsUpdate=wear.needsUpdate=true
   count=0
   return mesh.count
 }
 return {add,commit,dispose(){mesh.removeFromParent();mesh.dispose();material.dispose();g.dispose()}}
}
window.CityWalkerProps=function CityWalkerProps(k,crew,stats){
 let bags=null,dogs=null,shades=null,drinks=null,phones=null,ales=null
 function draw(time){
   if(!crew.active||!k.scene)return
   for(let i=0;i<crew.stats.drawn;i++){
     const o=crew.active[i]
     const drink=o.takeaway||o.social?.drink
     if(drink?.alpha>0&&!o.fall)(drinks??=streetCoffee(k)).add(o,drink)
     if(o.meal?.drink?.alpha>0&&!o.fall)(ales??=streetCoffee(k,true)).add(o,o.meal.drink)
     if(o.tablePrint&&o.d<10&&!o.fall&&o.tableFade>0)(shades??=contacts(k)).table(o)
     if(o.mobile?.alpha>0&&!o.fall)(phones??=travelPhones(k)).add(o,o.mobile)
     if(o.roller)(bags??=travelBags(k,shades??=contacts(k))).add(o)
     if(o.lead)(dogs??=parkDogs(k,crew,shades??=contacts(k))).add(o,time)
   }
   stats.bags=bags?.commit()||0;stats.dogs=dogs?.commit()||0;stats.drinks=drinks?.commit()||0
   stats.phones=phones?.commit()||0;stats.glasses=ales?.commit()||0
   shades?.commit()
 }
 return {draw,dispose(){
   bags?.dispose();dogs?.dispose();shades?.dispose();drinks?.dispose()
   phones?.dispose();ales?.dispose()
   bags=dogs=shades=drinks=phones=ales=null
 }}
}
})()
