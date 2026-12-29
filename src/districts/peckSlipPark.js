// Peck Slip Park, between Water and South. Centre, paving and planting
// in local metres. See research/peckSlipPark.md for photographs and limits.
;(()=>{
'use strict'
const {sin,cos,hypot,sqrt,atan2,abs,floor,ceil,min,max,round,PI}=Math
const X=870.93,Z=1397.91,A=CityGeo.theta-55*CityGeo.radians,C=cos(A),S=sin(A)
const W=(u,v)=>[X+C*u+S*v,Z-S*u+C*v]
const P=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)]
const clamp=(x,a,b)=>min(b,max(a,x))
const dist=(p,q)=>hypot(q[0]-p[0],q[1]-p[1])
const lerp=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
const I=PI/2,F=2*PI,both=[-1,1]
let height=()=>0
const level=(u,v)=>height(X+C*u+S*v,Z-S*u+C*v)+.014
// The survey separates the two halves at Front. The built plaza links
// their faces at the same grade. Side-street crossings remain outside.
const join=[[867.47,1388.12],[864.88,1394.66],[862.37,1401.02],[873.59,1406.93],[879.49,1392.84]]
const outline=[
 [54.01,-8.02],[54.68,-6.78],[54.93,-6.13],[54.87,8.14],[54.68,9.41],[53.52,10.81],
 [52.35,11.45],[50.84,11.78],[35.61,10.15],[6.79,7.68],[5.9,7.33],[-6.73,6.14],
 [-50.37,3.88],[-51.14,3.62],[-51.85,3.21],[-52.49,2.7],[-53.02,2.08],[-53.44,1.39],
 [-53.74,.63],[-53.91,-.58],[-53.85,-1.39],[-53.65,-2.19],[-53.32,-2.93],[-52.86,-3.6],
 [-52.31,-4.19],[-51.64,-4.67],[-50.3,-5.21],[-6.93,-7.73],[5.98,-7.95],[11.56,-9.22],
 [48.76,-11.23],[49.46,-11.11],[50.79,-10.69],[52.03,-10.01],[52.59,-9.58],[53.12,-9.11]
]
const pit=(x,z,angle,w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+cos(angle)*a+sin(angle)*b,z-sin(angle)*a+cos(angle)*b])
// Tuck each planting edge inside the measured curb. All eleven surveyed
// trunks stay in place. Three small planting pockets face South Street.
const beds=[
 [[-47.6,-5.292],[-9.071,-7.543],[-14.99,-4.912],[-21.742,-2.422],[-34.59,-3.658]],
 [[-46.54,3.812],[-33.689,.435],[-16.223,5.565]],
 [[10.724,-8.674],[41.91,-10.554],[31.987,-4.861],[13.648,-2.126]],
 pit(36.612,-1.386,.103,1.628,1.291),pit(41.22,-1.468,.082,1.687,1.432),pit(46.14,-4.774,.113,1.974,2.866)
]
const posts=[],seats=[],backs=[],small=[]
const piece=(a,b,t,width,face)=>{
 const [u,v]=lerp(a,b,t),ry=atan2(a[1]-b[1],b[0]-a[0])+(face<0?PI:0)
 return {x:u,z:v,a:ry,w:width}
}
function bench(i,j,t,w,face=1){
 const ring=beds[i],a=ring[j],b=ring[(j+1)%ring.length]
 const row=piece(a,b,t,w,face)
 backs.push({...row,x:row.x-.223*sin(row.a),z:row.z-.223*cos(row.a)})
}
for(const t of [.166,.451,.752])bench(1,0,t,2.32,-1)
for(const t of [.13,.37,.641,.864])bench(1,1,t,2.38,-1)
for(const t of [.114,.318,.569,.852])bench(2,2,t,2.76,-1)
bench(2,3,.51,2.55,-1)
for(const t of [.247,.731])bench(2,1,t,2.73,-1)
seats.push({x:50.12,z:1.226,a:-I,w:8.812})
const bollard=(x,z)=>posts.push([x,z])
// Short clusters of black iron posts leave the long axis open for play.
for(let s of both)for(let j=-2;j<=2;j++){
 const x=j*1.407
 bollard(x,s<0?-7.438-.017*x:6.432+.087*x)
}
for(let q of [[-51.142,2.814],[-52.383,1.791],[-53.123,.445],[-53.263,-1.081],
 [-52.955,-2.589],[-52.028,-3.884],[-50.516,-4.452]])bollard(...q)
for(let i=0;i<11;i++)bollard(54.332,-6.88+i*1.563)
for(let q of [[53.589,-8.318],[52.287,-9.423],[50.716,-10.098],[53.434,10.071],[52.032,10.833]])bollard(...q)
const signs=[[-41.41,3.121,-1.426],[13.924,-3.726,-1.27],[32.425,-6.362,1.897]]
const bins=[[-49.022,-4.308],[10.459,-7.437],[49.244,9.961],[6.247,6.295]]
const fountain=[12.365,6.607]
for(let [x,z] of [...signs,...bins,fountain])small.push([x,z,.331])
for(let [x,z] of posts)small.push([x,z,.147])
function walk(x,z){
 if(abs(x)>55||abs(z)>12)return null
 return CityGeo.contains(outline,x,z)?level(x,z):null
}
function block(x,z,y){
 if(abs(x)>55||abs(z)>12||y>level(x,z)+2.69)return false
 for(let [u,v,r] of small)if((u-x)**2+(v-z)**2<(r+.159)**2)return true
 for(let i=1;i<beds.length;i++)if(CityGeo.contains(beds[i],x,z))return true
 for(const set of [backs,seats])for(const row of set){
   const u=x-row.x,v=z-row.z
   if(abs(u)>5.4||abs(v)>5.4)continue
   const a=cos(row.a),b=sin(row.a)
   if(abs(a*u-b*v)<row.w*.5+.101&&abs(b*u+a*v)<(set===seats?.865:.481))return true
 }
 return false
}
// Separate the two existing plaza tops from their street mesh and fit
// their connecting panels to the DEM. No overlaid duplicate triangles.
function surface(k,c,street,uniforms){
 const {T}=k,h=k.height||(()=>0)
 const g=street.geometry,{position:p,normal:n,surface:type}=g.attributes
 const old=g.index.array,keep=[],indices=[],points=[],normals=[],uv=[]
 function vertex(x,y,z,nx,ny,nz){
   const a=points.length/3
   points.push(x,y,z);normals.push(nx,ny,nz);uv.push(...P(x,z));return a
 }
 for(let j=0;j<old.length;j+=3){
   const i=old[j],x=p.getX(i),z=p.getZ(i)
   if(type.getX(i)===11&&n.getY(i)>.91&&x>817&&x<925&&z>1360&&z<1434){
      for(let l=j;l<j+3;l++){
         const t=old[l]
         indices.push(vertex(p.getX(t),p.getY(t),p.getZ(t),n.getX(t),n.getY(t),n.getZ(t)))
      }
   }else keep.push(i,old[j+1],old[j+2])
 }
 if(!indices.length)return
 function panel(q){
   for(let i=2;i<q.length;i++){
     const a=q[0],b=q[i-1],d=q[i]
     const u=b[0]-a[0],v=b[1]-a[1],r=d[0]-a[0],s=d[1]-a[1]
     const ny=v*r-u*s
     if(abs(ny)<1e-8)continue
     const H=h(...a),f=h(...b)-H,l=h(...d)-H
     const nx=f*s-v*l,nz=u*l-r*f,L=hypot(nx,ny,nz)*Math.sign(ny)
     for(const t of ny>0?[a,b,d]:[a,d,b])indices.push(vertex(t[0],h(...t)+.014,t[1],nx/L,ny/L,nz/L))
   }
 }
 for(let i=2;i<join.length;i++){
   const t=[join[0],join[i-1],join[i]]
   if(h.polygon)h.polygon(t,panel);else panel(t)
 }
 function side(a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1],L=hypot(dx,dz)
    if(L<.001)return
    const nx=-dz/L,nz=dx/L,H=h(...a)+.014,J=h(...b)+.014
    const i=vertex(a[0],H,a[1],nx,0,nz)
    vertex(a[0],H-.206,a[1],nx,0,nz)
    vertex(b[0],J,b[1],nx,0,nz)
    vertex(b[0],J-.206,b[1],nx,0,nz)
    indices.push(i,i+1,i+2,i+2,i+1,i+3)
 }
 for(const [a,b] of [[join[2],join[3]],[join[4],join[0]]]){
    if(h.line)h.line(a,b,side);else side(a,b)
 }
 const slab=new T.BufferGeometry()
 slab.setIndex(indices)
 slab.setAttribute('position',new T.Float32BufferAttribute(points,3))
 slab.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 slab.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 slab.computeBoundingSphere()
 const contact=stamp(T),material=groundMaterial(T,uniforms,contact)
 const o=new T.Mesh(slab,material)
 o.name='Peck Slip · continuous granite plaza'
 o.matrixAutoUpdate=false;o.receiveShadow=true;o.castShadow=false
 g.setIndex(keep);c.group.add(o)
 const release=()=>{
   g.removeEventListener('dispose',release)
   o.removeFromParent()
   slab.dispose();contact.dispose()
   if(k.retire)k.retire(material);else material.dispose()
 }
 g.addEventListener('dispose',release)
}
function stamp(T){
 const w=672,h=156,bytes=new Uint8Array(w*h)
 function dot(x,z,r,strength){
   const u=w*.5+6*x-.5,v=h*.5+6*z-.5,D=6*r
   for(let j=max(0,ceil(v-D));j<=min(h-1,floor(v+D));j++){
     for(let i=max(0,ceil(u-D));i<=min(w-1,floor(u+D));i++){
       const t=max(0,1-((u-i)**2+(v-j)**2)/(D*D))
       bytes[j*w+i]=max(bytes[j*w+i],round(strength*t*t))
     }
   }
 }
 function line(a,b,r,amount){
    const n=ceil(dist(a,b)*6)
    for(let i=0;i<=n;i++)dot(...lerp(a,b,i/n),r,amount)
 }
 for(let j=0;j<beds.length;j++){
   const q=beds[j]
   for(let i=0;i<q.length;i++){
      const a=q[i],b=q[(i+1)%q.length]
      line(a,b,.996,69);line(a,b,.349,j?215:147)
   }
 }
 for(const {x,z,a,w:l} of [...seats,...backs]){
   const u=l*cos(a)/2,v=-l*sin(a)/2
   line([x-u,z-v],[x+u,z+v],.712,216)
 }
 for(const [x,z,r] of small)dot(x,z,r+.292,217)
 const t=new T.DataTexture(bytes,w,h,T.RedFormat)
 t.name='Peck Slip · weathering'
 t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
function groundMaterial(T,uniforms,t){
 const m=new T.MeshStandardMaterial({roughness:.78})
 m.name='Peck Slip · granite flags and narrow setts'
 m.customProgramCacheKey=()=> 'peck-slip-surface-1'
 m.userData.noShadow=true
 m.onBeforeCompile=s=>{
    for(const id of ['cpSlab','cpAsphaltN','cpNoise'])s.uniforms[id]=uniforms[id]
    s.uniforms.pkContact={value:t}
    s.vertexShader='varying vec2 pkUV; varying float pkWall;\n'+s.vertexShader
     .replace('#include <uv_vertex>','#include <uv_vertex>\n pkUV=uv;pkWall=1.-abs(normal.y);')
    s.fragmentShader=`
    varying vec2 pkUV;varying float pkWall;
    uniform sampler2D pkContact,cpSlab,cpAsphaltN,cpNoise;
    vec4 pkR(vec2 p){return texture2D(cpNoise,p/256.);}
    vec4 pkLot(vec2 p){return texture2D(cpNoise,(p+.5)/256.,-16.);}
    float pkLine(float d,float r,float a){
      return min(1.,r/a)*(1.-smoothstep(max(0.,r-a),r+a,abs(d)));
    }
    `+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=pkUV;
      vec2 dx=dFdx(p),dy=dFdy(p);
      float area=max(.0004,.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)));
      float close=1.-smoothstep(.004,.035,area);
      float visible=1.-smoothstep(.031,.17,area);
      vec4 shade=pkR(p*.112),soil=pkR(p*.713+19.),dust=pkR(p*3.86+36.);
      vec4 chip=pkR(p*28.7),grain=pkR(p*154.);
      vec3 rock=texture2D(cpSlab,mat2(.951,-.309,.309,.951)*p*.471).rgb;
      vec2 n=texture2D(cpAsphaltN,p*.417+.312).rg-.5;
      float contact=texture2D(pkContact,.5+(p+.071*(dust.yw-.5)+.029*(chip.zw-.5))/vec2(112.,26.)).r;
      // The median opens out toward South Street. Granite borders follow
      // both long sides and return in arcs at the Water Street entrance.
      float u=p.x;
      float lo=u< -6.93?-5.21-.0581*(u+50.3):u<5.98?-7.73-.017*(u+6.93):
               u<11.56?-7.95-.2276*(u-5.98):-9.22-.05403*(u-11.56);
      float hi=u< -6.73?3.88+.0518*(u+50.37):u<5.9?6.14+.094*(u+6.73):
               u<35.61?7.68+.0857*(u-6.79):10.15+.107*(u-35.61);
      float bank=min(p.y-lo,hi-p.y);
      float lip=min(bank,54.92-u);
      if(u< -49.88)lip=4.21-length(p-vec2(-49.72,-.612));
      if(u>48.75)lip=min(lip,6.224-length(vec2(u-48.75,min(0.,p.y+5.01))));
      float rim=max(0.,lip);
      bool curb=rim<.291;
      // A solid central field marks Front Street. Stretcher courses of
      // three granite tones alternate with the broad transverse bands.
      float run=abs(u)-7.18;
      float stepX=u<0.?3.29:3.204;
      float end=u<0.?-49.28:48.827;
      bool beyond=abs(u)>abs(end);
      bool strip=run>0.&&(mod(run,stepX)<1.348||beyond);
      vec2 unit=strip?vec2(.11233,.264):vec2(.583,1.078);
      vec2 pos=p;
      if(curb){
         strip=false;
         pos=vec2(rim,bank<54.92-u?u:p.y);
         unit=vec2(.291,1.527);
      }else if(strip){
         pos.x=beyond?abs(u-end):mod(run,stepX);
      }else if(run>0.){
         unit.x=(stepX-1.348)/3.;
         pos.x=mod(run,stepX)-1.348;
      }
      float col=floor(pos.x/unit.x);
      float band=curb||run<=0.?0.:sign(u)*(beyond?16.:1.+floor(run/stepX));
      float seed=fract(.79283*col+band*.2573);
      unit.y*=.883+.232*seed;
      vec2 st=pos/unit+vec2(0.,.5*mod(col,2.)+seed*.169);
      vec4 lot=pkLot(floor(st)+vec2(3.,67.)+band*11.);
      vec2 d=(fract(st)-.5)*unit;
      vec2 distanceToSide=.5*unit-abs(d);
      vec2 axis=distanceToSide.x<distanceToSide.y?vec2(sign(d.x),0.):vec2(0.,sign(d.y));
      if(curb&&bank<54.92-u)axis=axis.yx;
      float aa=max(.0005,.52*(abs(dot(axis,dx))+abs(dot(axis,dy))));
      float loss=smoothstep(.582,.846,.387*chip.y+.26*grain.z+.353*lot.b);
      float dJ=min(distanceToSide.x,distanceToSide.y)-.009*loss-.0032*(chip.r-.5)-.0017*(grain.g-.5);
      float joint=pkLine(max(.0,dJ),strip?.0036:.00295,aa);
      float nose=pkLine(max(.0,dJ),strip?.0089:.013,aa);
      float damp=smoothstep(.379,.733,.539*shade.g+.367*soil.r+.094*dust.x);
      float wet=clamp(contact*(.87+.47*(dust.x-.5))+.25*damp,0.,1.);
      vec3 light=vec3(.336,.337,.322),ash=vec3(.213,.225,.234);
      vec3 flag=mix(ash,light,.183+.438*lot.a);
      if(strip){
         vec3 sand=vec3(.284,.263,.233),dove=vec3(.188,.191,.176),sable=vec3(.102,.112,.111);
         flag=lot.x<.131?sable:lot.x<.644?dove:sand;
         flag*=.786+.438*lot.z;
      }else if(curb)flag=light*(.847+.166*lot.z);
      else flag*=1.+.192*(lot.g-.5);
      flag*=vec3(.807)+mix(vec3(rock.g),rock,.256)*.628;
      flag*=.984+.165*(shade.x-.5)+.215*(dust.z-.5)-.09*damp;
      float fleck=smoothstep(.581,.754,.42*chip.x+.58*grain.z);
      float pits=smoothstep(.612,.817,.471*chip.z+.529*grain.g);
      flag*=1.+close*(.24*(chip.x-.5)+.381*(grain.x-.5)+.425*fleck-.474*pits);
      float cut=pkLine(rim-.291,.007,max(.002,area));
      flag*=1.-mix(strip?.086:.016,.59*joint+.128*nose+.21*cut,visible);
      flag*=mix(vec3(1.),vec3(.472,.401,.335),wet);
      flag*=1.-.36*pkWall-.25*visible*(1.-smoothstep(.002,.051,rim));
      float polish=1.-smoothstep(1.,3.41,abs(p.y+.74)+.251*(shade.z-.5));
      float rPK=.731+.122*lot.r-.17*wet-.085*polish+.091*joint;
      vec2 nPK=.36*n+.119*(grain.rb-.5)+.076*(chip.gr-.5);
      nPK+=axis*(nose-.56*joint)*visible*(strip?.313:.245);
      nPK=mat2(.9245135,.3811492,-.3811492,.9245135)*nPK;
      diffuseColor.rgb*=max(flag,vec3(.008));
    `).replace('#include <roughnessmap_fragment>','float roughnessFactor=rPK;')
      .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(nPK.x,0.,nPK.y));')
 }
 return m
}
// Offset each edge parallel to itself so that the triangular capstones
// remain a constant width right up to their mitred ends.
function inset(ring,d){
 const n=ring.length
 return ring.map((q,i)=>{
   const prev=ring[(i+n-1)%n],next=ring[(i+1)%n]
   const a=dist(q,prev),b=dist(q,next)
   const u=(prev[1]-q[1])/a,v=(q[0]-prev[0])/a,x=(q[1]-next[1])/b,z=(next[0]-q[0])/b
   const t=d/max(.0001,1+u*x+v*z)
   return [q[0]+(u+x)*t,q[1]+(v+z)*t]
 })
}
const garden=beds.map((q,i)=>i?inset(q,i<3?.449:.382):q)
function geometry(k){
 const {T}=k,p=[],color=[],uv=[],indices=[],tone=new T.Color()
 function point(q,y,c,l=1,s=q[0],t=q[1]){
   const idx=p.length/3
   p.push(q[0],y,q[1]);uv.push(s,t)
   tone.set(c);color.push(l*tone.r,l*tone.g,l*tone.b)
   return idx
 }
 function quad(a,b,c,d){indices.push(a,b,d,b,c,d)}
 function add(m=k.pigments){
   const g=new T.BufferGeometry()
   if(!indices.length)return
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(color,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices)
   k.add(g,m);g.dispose()
 }
 return {point,quad,add,tris:indices}
}
// Two distinct finishes. The exposed masonry below the sawn cap has
// deeply riven faces, worn corners and a darkening toward the base.
function stone(k){
 if(k.shared.pkStone)return k.shared.pkStone
 const {T}=k,r=k.rng(5512),w=128,data=new Uint8Array(w*w*4)
 for(let i=0;i<w*w;i++){
   const x=r(),y=r(),v=(.575+x*.312+y*.123)*(r()<.082?.432:1)
   data[4*i]=255*v;data[4*i+1]=252*v;data[4*i+2]=246*v;data[4*i+3]=255
 }
 const map=new T.DataTexture(data,w,w)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 map.repeat.set(1.751,1.751)
 const m=new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:.0024,roughness:.796})
 m.name='Peck Slip · salt and pepper granite'
 return k.shared.pkStone=m
}
function border(k,i,lod){
 const ring=beds[i],inner=garden[i],H=i?.271:.016,r=k.rng(12443+i),t=geometry(k)
 const pts=inner.map(([x,z])=>new k.T.Vector2(x,z))
 for(const [u,v,w] of k.T.ShapeUtils.triangulateShape(pts,[])){
   // Split the mulch along the same terrain triangles as the paving.
   const patch=[inner[u],inner[w],inner[v]].map(p=>W(...p))
   const soil=q=>{
     const idx=q.map(a=>t.point(P(...a),height(...a)+H+.014,0x493626,.686+.389*r()))
     for(let j=2;j<idx.length;j++)t.tris.push(idx[0],idx[j-1],idx[j])
   }
   if(height.polygon)height.polygon(patch,soil);else soil(patch)
 }
 const near=lod===0
 t.add(near?stone(k):k.pigments)
 if(!i)return
 // Long wedge faces are separate cancellable construction steps.
 function wall(j){
   const t=geometry(k),sill=.369
   const end=(j+1)%ring.length,a=ring[j],b=ring[end],c=inner[j],d=inner[end]
   const len=dist(a,b),dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len
   const cut=near?ceil(len/1.834):1
   for(let s=0;s<cut;s++){
     const l=.931+.187*r(),a0=s/cut,a1=(s+1)/cut
     const o=lerp(a,b,a0),p=lerp(a,b,a1)
     const w=near?.0048:0
     const tl=lerp(a,b,a0+(s===0?0:w/len)),tr=lerp(a,b,a1-(s===cut-1?0:w/len))
     const il=lerp(c,d,a0+(s===0?0:w/len)),ir=lerp(c,d,a1-(s===cut-1?0:w/len))
     const top=0xc9c7bf,strip=0x56514b
     const pt=(v,h=sill,u=top,light=l)=>t.point(v,level(...v)+h,u,light)
     t.quad(pt(tl),pt(il),pt(ir),pt(tr))
     // Recessed mortar joints are actual narrow panels rather than
     // superimposed dark strips. No coplanar cap surfaces.
     if(near&&s){
        const ta=lerp(a,b,a0-w/len),ia=lerp(c,d,a0-w/len)
        t.quad(pt(ta,sill,strip),pt(ia,sill,strip),pt(il,sill,strip),pt(tl,sill,strip))
     }
     const cuts=near?ceil(len/cut/.117):1
     let prev=null
     for(let n=0;n<=cuts;n++){
       const u=n/cuts,Q=lerp(o,p,u),L=level(...Q)
       const side=(y,f,rough)=>{
         const v=near&&n&&n<cuts?(r()-.5)*rough:0
         const g=near&&n&&n<cuts?rough*.853*(r()-.5):0
         const coord=[Q[0]+dz*v,Q[1]-dx*v]
         return t.point(coord,L+y+g,0xcfcfc9,l*f,(a0+(a1-a0)*u)*len,y+g)
       }
       const row=[side(-.021,.358,.021)]
       if(near)row.push(side(.09,.672+.28*r(),.089),side(.237,.816+.41*r(),.094),side(.347,.891+.262*r(),.043))
       row.push(side(sill,1,0))
       if(prev)for(let z=1;z<row.length;z++)t.quad(prev[z-1],prev[z],row[z],row[z-1])
       prev=row
     }
     t.quad(pt(il,sill,top,.87),pt(il,H-.044,strip),pt(ir,H-.044,strip),pt(ir,sill,top,.87))
   }
   t.add(near?stone(k):k.pigments)
 }
 if(near&&i<=2)k.phases(...ring.map((_,j)=>function splitGranite(){wall(j)}))
 else for(let j=0;j<ring.length;j++)wall(j)
}
const cast=0x282825,iron=0x373739,ironLight=0x535250,bright=0xa5a298
function timber(k){
 if(k.shared.pkTimber)return k.shared.pkTimber
 const {T}=k,r=k.rng(8283),w=256,h=64,data=new Uint8Array(w*h*4)
 const fibers=Array.from({length:h},()=>.572+.338*r()),speck=Array.from({length:h},()=>r())
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const s=(j+round(1.35*sin(F*i/w)+.53*sin(2*F*i/w+.67)+.647*sin(3*F*i/w+F*j/h))+h)%h
   const y=(j*w+i)*4,v=fibers[s]+.049*sin(12*F*i/w+speck[s]*F)+.134*(r()-.5)
   data[y]=255*v;data[y+1]=229*v+14;data[y+2]=208*v+21;data[y+3]=255
 }
 const map=new T.DataTexture(data,w,h)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.84,4.3)
 map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 map.anisotropy=4
 const m=new T.MeshStandardMaterial({map,color:0x88604b,roughness:.571})
 m.name='Peck Slip · hardwood seating'
 return k.shared.pkTimber=m
}
function seating(k,row,end,lod){
 const {x,z,a,w}=row,near=lod===0
 k.group(x,level(x,z),z,a,()=>{
   if(end){
     // The freestanding, double-sided seat at South Street. Granite
     // sections step with the grade. The long back is uninterrupted.
     const count=4,spacing=w/count,cap=near?stone(k):0xb1afa9
     for(let j=0;j<count;j++){
       const u=(j-1.5)*spacing
       const y=level(x,z+u)-level(x,z)
       k.box(u,y+.17,0,spacing-.009,.4,1.41,cap)
       k.box(u,y+.504,0,spacing-.009,.449,.288,cap)
       if(near){
         for(let s of both){
           for(let i=0;i<6;i++)k.box(u,y+.438,s*(.219+.083*i),spacing-.02,.042,.075,timber(k))
           for(let l of both)k.box(u+l*.807,y+.397,s*.432,.059,.058,.492,cast)
         }
       }else k.box(u,y+.41,0,spacing-.013,.075,1.347,0x654432)
     }
     return
   }
   const lean=.198
   if(!near){
     k.box(0,.439,0,w,.068,.464,0x664934)
     k.box(0,.675,-.25,w,.429,.043,0x694732,0,-lean)
     return
   }
   const y=level(x,z)
   for(let l of [-1,0,1]){
     const t=l*(w/2-.114)
     const dh=level(x+cos(a)*t,z-sin(a)*t)-y
     k.box(t,.39+.5*dh,0,.041,.072-dh,.408,cast)
     k.box(t,.635,-.263,.055,.515,.039,iron,0,-lean)
     k.box(t,.375+dh,-.143,.083,.02,.124,ironLight)
     k.box(t,.375+dh,.145,.083,.02,.103,ironLight)
     if(l){
       k.box(t,.545,.192,.028,.262,.038,cast)
       k.box(t,.675,-.024,.04,.036,.443,iron)
     }
   }
   const wood=timber(k)
   for(let i=0;i<6;i++){
     k.box(0,.44+.0022*i,-.168+.08*i,w,.04,.071,wood)
   }
   for(let i=0;i<5;i++){
     const h=.512+.085*i,d=-.193-(h-.512)*Math.tan(lean)
     k.box(0,h,d,w,.076,.035,wood,0,-lean)
     for(let l of [-1,0,1])k.box(l*(w/2-.114),h+.002,d+.019,.012,.012,.007,bright,0,-lean)
   }
 })
}
// A single turned profile per bollard keeps the taper, foot and
// rounded crown without overlapping cylinder caps or hidden end faces.
function turning(k,profile,count,paint){
 const g=geometry(k)
 let prev
 for(const [y,d,value=1] of profile){
   const row=[]
   for(let i=0;i<count;i++){
     const a=i*F/count
     row.push(g.point([cos(a)*d,sin(a)*d],y,paint,value))
   }
   if(prev)for(let i=0;i<count;i++){
     const j=(i+1)%count
     if(d===0)g.tris.push(prev[i],row[i],prev[j])
     else g.quad(prev[i],row[i],row[j],prev[j])
   }
   prev=row
 }
 g.add()
}
function bollards(k,lod,start=0,end=posts.length){
 for(let [x,z] of posts.slice(start,end))k.group(x,level(x,z),z,0,()=>{
   if(lod){k.rod(0,0,0,0,.737,0,.104,cast,6);return}
   turning(k,[[-.021,.154,.28],[.054,.157,.457],[.076,.131,.814],[.081,.112,.619],
     [.149,.108,.597],[.592,.102,.962],[.612,.113,1.579],[.647,.123,1.336],
     [.673,.122,.812],[.689,.105,1.281],[.697,.102,1.437],[.723,.087,1.64],[.734,0,1.631]],12,cast)
 })
}
function notices(k){
 if(k.shared.pkRules)return k.shared.pkRules
 const map=k.tex(512,288,c=>{
    c.fillStyle='#112419';c.fillRect(0,0,512,288)
    c.strokeStyle='#afbbad';c.lineWidth=2
    for(let i of [170,341]){c.beginPath();c.moveTo(i,0);c.lineTo(i,288);c.stroke()}
    c.strokeStyle='#cad6ca';c.lineWidth=5;c.beginPath();c.arc(85,82,61,0,F);c.stroke()
    c.fillStyle='#dfe6dd';c.save();c.translate(85,77);c.beginPath()
    for(let i=0;i<=20;i++){
      const angle=(i-5)*PI/10,r=i%2?23:i%4?48:43
      c.lineTo(r*cos(angle),r*sin(angle))
    }
    c.fill();c.fillRect(-2,15,4,35);c.restore()
    c.font='bold 21px sans-serif';c.textAlign='center';c.fillText('PECK SLIP',85,176,145)
    c.font='bold 15px sans-serif';c.fillText('NYC PARKS',85,270)
    c.textAlign='left';c.font='bold 14px sans-serif';c.fillText('Park Information',187,31,139)
    c.fillText('Friends of',355,31);c.fillText('Peck Slip Park',355,48)
    c.strokeStyle='#eff2e7';c.lineWidth=1.6;c.font='10px sans-serif'
    const rules=[
      ['Please keep paths clear.','Share this space with','neighbors and visitors.'],
      ['Keep dogs on a leash.','Clean up after your dog.'],
      ['Protect the gardens.','Stay off the plantings.'],
      ['Carry out litter or use','the bins provided.']
    ]
    rules.forEach((lines,i)=>lines.forEach((l,j)=>c.fillText(l,187,52+48*i+12*j,135)))
    for(const [j,l] of ['Help tend the pollinator','gardens at Peck Slip.','','peckslipfriends.org'].entries())c.fillText(l,355,67+12*j,142)
    c.font='bold 13px sans-serif';c.fillText('311',292,268)
    for(let i=0;i<4;i++){
       const x=195+i*22
       c.beginPath();c.arc(x,264,8,0,F);c.moveTo(x-6,258);c.lineTo(x+6,270);c.stroke()
    }
 })
 const m=new k.T.MeshStandardMaterial({map,roughness:.743})
 m.name='Peck Slip · garden notices'
 return k.shared.pkRules=m
}
function amenities(k,lod){
 for(let [x,z,a] of signs)k.group(x,level(x,z),z,a,()=>{
   k.box(0,1.534,0,1.273,.713,.056,0x202e23)
   for(let sign of both)k.box(.486*sign,.878,-.059,.062,1.549,.062,0x796954)
   if(!lod)k.plane(0,1.534,.032,1.266,.708,notices(k))
 })
 for(let [x,z] of bins)k.group(x,level(x,z),z,0,()=>{
   if(lod){k.rod(0,0,0,0,.961,0,.308,cast,8);return}
   turning(k,[[-.01,.291,.34],[.086,.31,.474],[.889,.319,.835],[.905,.354,1.805],[.941,.354],
     [.977,.291,2.167],[.966,.226,1.521],[.924,.222,.824],[.84,.253,.341],[.781,0,.116]],16,iron)
   for(let i=0;i<24;i++)k.group(0,0,0,F*i/24,()=>k.box(0,.495,.318,.031,.819,.023,ironLight))
   for(let h of [.114,.84])k.rod(0,h-.023,0,0,h+.023,0,.338,ironLight,16)
 })
 const [x,z]=fountain
 k.group(x,level(x,z),z,PI,()=>{
   turning(k,[[-.02,.18],[.051,.18],[.102,.124],[.757,.096],[.888,.188],[.916,.187],[.898,0]],lod?7:14,0x414d43)
   if(!lod){
     k.rod(.023,.599,0,.312,.708,0,.07,iron)
     for(let s of [0,1]){
       k.group(.319*s,.921-.187*s,0,0,()=>{
         turning(k,[[-.09,.115,.36],[-.015,.192,.742],[.016,.188],[.015,.152,1.13],[-.024,.045,.62],[-.02,0,.115]],16,bright)
         k.rod(0,.01,-.134,0,.094,-.134,.019,bright)
         k.box(0,.079,-.109,.044,.024,.068,bright,0,.418)
         k.box(0,-.033,.178,.087,.035,.039,ironLight)
       })
     }
   }
 })
}
// A small original botanical atlas. Each clump has its own silhouette,
// stalks, leaf pairs and seedheads. All eight cells are drawn once.
function drawClump(c,j,r){
 c.save();c.translate((j%4)*160,floor(j/4)*160)
 c.beginPath();c.rect(2,2,156,156);c.clip()
 const pick=a=>a[floor(a.length*r())]
 const foliage=[
  ['#4b6327','#748443','#7f9b3c','#455d24','#364820','#859c46'],
  ['#3e5531','#667544','#596d35','#495d32','#6d8041','#405627'],
  ['#7e823c','#606b37','#797627','#868c5a','#5e6231','#8e7439'],
  ['#426326','#7b8d3d','#869947','#535e31','#505f2e','#94a949'],
  ['#a4864e','#8e773a','#8b8738','#b5a661','#bda262','#686829'],
  ['#6c8852','#566127','#628042','#384924','#8a963f','#77843d'],
  ['#7c543b','#8e5c3d','#64422d','#754229','#463929','#874428'],
  ['#4d612d','#708443','#7d893e','#4d602f','#50662b','#7f8b45']
 ][j]
 function leaf(x,y,u,v,d,paint){
   const h=hypot(u,v)||1,ex=v*d/h,ey=-u*d/h
   c.fillStyle=paint;c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo(x+.63*u+ex,y+.56*v+ey,x+u,y+v)
   c.quadraticCurveTo(x+.394*u-.876*ex,y+.596*v-.819*ey,x,y);c.fill()
   if(d>4){
      c.strokeStyle='rgba(225,224,153,.21)';c.lineWidth=.78
      c.beginPath();c.moveTo(x,y);c.lineTo(x+u*.83,y+v*.83);c.stroke()
   }
 }
 function bud(x,y,sz){
   const pale=j===3?'#c07686':'#c48b2a',lit=j===3?'#e6a3b3':'#e6ab42'
   for(let n=0;n<9;n++){
      const a=n*F/9
      leaf(x,y,sz*cos(a),sz*(.34*sin(a)+.349),sz*.263,r()<.5?pale:lit)
   }
   leaf(x,y+.1,0,-sz*.546,sz*.635,'#795124')
   leaf(x+.24*sz,y-.3*sz,-.37*sz,-.19*sz,sz*.179,'#d78c30')
 }
 function stroke(x,y,g,h,b,w,paint){
   c.strokeStyle=paint;c.lineWidth=w;c.beginPath();c.moveTo(x,y)
   c.quadraticCurveTo(g,h,b[0],b[1]);c.stroke()
 }
 if(j===4){
   for(let i=0;i<86;i++){
     const dir=r()*2-1,X=79+dir*27,Y=164+r()*7
     const ex=80+dir*(36+r()*51),ey=31+61*abs(dir)+r()*69
     stroke(X,Y,X+(ex-X)*.384,ey-47,[ex,ey],1.14+r()*1.38,pick(foliage))
   }
   for(let i=0;i<16;i++){
     const u=80+(r()-.5)*111,v=14+r()*42,x=80+(r()-.5)*36
     stroke(x,162,.45*x+.55*u,v+42,[u,v],1.03,'#a88940')
     for(let st=0;st<12;st++)leaf(u,v+st*1.46,r()*13-5,-7-r()*6,.91+r()*.947,pick(['#d3af69','#b09254','#c5a564','#ecd59d']))
   }
 }else{
   for(let stem=0;stem<19;stem++){
     const x=80+(r()-.5)*68,e=(r()-.5)*119,X=80+e,Y=11+r()*78+abs(e)*.42
     const yl=172,m=156-Y,vx=(X-x),sway=(r()-.5)*21
     stroke(x,yl,.5*(x+X)+sway,.5*(yl+Y),[X,Y],1.34+r()*.69,pick(foliage))
     for(let t=.094;t<1;t+=.121+r()*.055){
       const a=x+t*vx+2*sway*t*(1-t),b=yl+(Y-yl)*t
       for(let side of both){
         const l=(.611+r()*.71)*(1.187-.481*t)
         leaf(a,b,side*(9+16*r())*l,(-16+19*r())*l,(3+r()*6.71)*l,pick(foliage))
       }
     }
     if(j===3&&stem<6||j===7&&stem<7)bud(X,Y,7+r()*6)
     else if(j===5&&stem<10)for(let i=0;i<17;i++){
        leaf(X,Y+i*1.39,(r()-.5)*14,-6*r(),2.64,pick(['#817493','#806883','#644261','#956d89']))
     }
     else if(j===6||j===2)for(let i=0;i<6;i++)leaf(X,Y+i*2,(r()-.5)*11,-r()*9,2.1,pick(['#aa8a4f','#976940','#a86232','#7a6533']))
     else leaf(X,Y+17,(r()-.5)*10,-15,4+r()*3,pick(foliage))
   }
 }
 c.globalCompositeOperation='source-atop'
 const shade=c.createLinearGradient(0,18,0,158)
 shade.addColorStop(0,'rgba(220,220,140,.06)');shade.addColorStop(.47,'rgba(33,27,9,.083)');shade.addColorStop(1,'rgba(21,14,8,.76)')
 c.fillStyle=shade;c.fillRect(0,0,160,160)
 c.restore()
}
function leafMaterial(k,texture){
 const options={side:k.T.DoubleSide,vertexColors:true}
 if(texture)Object.assign(options,{map:texture,alphaTest:.328,alphaToCoverage:!k.eco})
 const m=new k.T.MeshLambertMaterial(options)
 m.name=texture?'Peck Slip · perennial beds':'Peck Slip · pollinators'
 m.onBeforeCompile=s=>{
   // Translucent green shoots receive light from both sides. Keep a
   // slight positive sky component, even looking into the shaded side.
   s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal=normalize(.48*normal+.834*viewMatrix[1].xyz);')
 }
 m.customProgramCacheKey=()=>texture?'peck-gardens':'peck-petals'
 if(!texture||k.eco)m.userData.noShadow=true
 return m
}
function leaves(k){
 if(k.shared.pkLeaf)return k.shared.pkLeaf
 let ctx
 const map=k.tex(640,320,c=>{ctx=c}),m=leafMaterial(k,map)
 map.name='Peck Slip · grasses and forbs'
 k.onStageCancel?.(()=>{if(k.shared.pkLeaf!==m){map.dispose();m.dispose()}})
 k.phases(...Array.from({length:8},(_,i)=>function perennials(){
   drawClump(ctx,i,k.rng(728523+i*573))
   if(i===7){map.needsUpdate=true;k.shared.pkLeaf=m}
 }))
 return m
}
function flower(g,x,z,y,h,r,pink){
 const tone=pink?(r()<.667?0xc17a8b:0xd49fb1):0xde9e26
 const tip=pink?0xedb1be:0xf0b74a
 const a=F*r(),s=sin(a),c=cos(a),radius=.043+.032*r()
 const off=.037+r()*.076,v=[x+off*c,z+off*s],B=y+h
 // A tapered stem and folded leaves lead into the raised seed cone.
 const dx=.0032*s,dz=-.0032*c
 g.quad(g.point([x-dx,z-dz],y,0x314225),g.point([x+dx,z+dz],y,0x324121),
        g.point([v[0]+.526*dx,v[1]+.526*dz],B,0x73772f),g.point([v[0]-.526*dx,v[1]-.526*dz],B,0x727529))
 for(let i=0;i<4;i++){
   const t=.479+i*.118,A=a+i*2.399,du=cos(A)*.094,dv=sin(A)*.094
   const u=x+t*off*c,w=z+t*off*s,Y=y+t*h
   g.quad(g.point([u,w],Y,0x354225),g.point([u+.5*du+.193*dv,w+.5*dv-.193*du],Y+.066,0x637833),
     g.point([u+du,w+dv],Y+.02+r()*.056,0x819043),g.point([u+.543*du-.194*dv,w+.543*dv+.194*du],Y+.053,0x52682a))
 }
 const head=g.point(v,B+.468*radius,pink?0xcca33c:0x7e4f26)
 const droop=.232+.362*r(),tilt=.522*(r()-.5)
 const petal=(angle,scale,d,paint)=>{
   const u=cos(angle)*radius*scale,w=sin(angle)*radius*scale
   return g.point([v[0]+u,v[1]+w],B+tilt*u+d*radius,paint)
 }
 let base=petal(a,.301,0,0x834721)
 for(let j=0;j<9;j++){
   const n=a+j*F/9,next=petal(n+F/9,.301,0,pink?0x79441b:0x4d3620)
   g.tris.push(base,head,next);base=next
   const d=droop+.146*r()
   g.quad(petal(n,.214,-.022,tone),petal(n+F/9,.224,0,tone),
          petal(n+.546,.938,-d+.016,tone),petal(n+.094,1,-d,tip))
 }
}
function planting(k,i,lod,leaf,petals){
 const q=garden[i],{eco}=k,r=k.rng(731851+i*3296)
 let xmin=100,zmin=100,xmax=-100,zmax=-100
 for(const [x,z] of q){xmin=min(xmin,x);xmax=max(xmax,x);zmin=min(zmin,z);zmax=max(zmax,z)}
 const y0=i?.271:.016,pitch=lod?.57:eco?.388:.316
 function section(start,stop){
   const g=geometry(k),blooms=geometry(k)
   function tuft(x,z,y,a,w,h,index){
     const dx=.5*w*cos(a),dz=.5*w*sin(a),flip=r()>.5
     const drift=r()-.5,bend=(r()-.5)*.326
     const u=index%4,U=(u+(flip?.986:.014))/4,V=(u+(flip?.014:.986))/4
     const v=index<4?.5:0
     const variation=.873+.304*r(),tone=r()<.41?0xe5eee3:0xfff2d8
     g.quad(g.point([x-.565*dx,z-.565*dz],y-.016,tone,.52*variation,U,v+.008),
       g.point([x+.565*dx,z+.565*dz],y-.016,tone,.524*variation,V,v+.008),
       g.point([x+(1+bend)*dx-drift*dz,z+(1+bend)*dz+drift*dx],y+h*1.018,tone,1.2*variation,V,v+.493),
       g.point([x-(1-bend)*dx-drift*dz,z-(1-bend)*dz+drift*dx],y+h,tone,1.216*variation,U,v+.493))
   }
   for(let U=start;U<stop;U+=pitch)for(let V=zmin;V<=zmax;V+=pitch){
     const x=U+(r()-.5)*pitch*.878,z=V+(r()-.5)*pitch*.878
     if(!CityGeo.contains(q,x,z))continue
     const field=.352*sin(x*1.378+z*.727)+.274*cos(z*2.644-x*.917)+.191*sin(3.153*x+2.801*z)+r()*.5
     const y=level(x,z)+y0
     const a=r()*F
     let w=(1.89+r()*.756)*pitch
     const cluster=i===1
     // Bound each leaning clump by distance to the nearest slat. In
     // particular the middle of the seat must remain clear for sitting.
     let gap=1
     if(i===1||i===2)for(const row of backs){
       const dx=x-row.x,dz=z-row.z
       if(abs(dx)>2.56||abs(dz)>2.56)continue
       const c=cos(row.a),s=sin(row.a)
       const along=max(0,abs(c*dx-s*dz)-row.w*.5-.022)
       const across=max(0,abs(s*dx+c*dz)-.359)
       gap=min(gap,hypot(along,across))
     }
     if(gap<.107)continue
     w=min(w,1.54*gap)
     let j
     if(cluster)j=field<-.041?6:field<.177?0:field<.319?5:field<.597?3:field<.719?7:2
     else if(i===0)j=field<.062?1:field<.228?5:field<.582?0:field<.773?1:4
     else j=field<.047?2:field<.31?1:field<.598?0:field<.882?4:6
     if(r()<.172)j=r()<.6?0:1
     const tall=j===4,floret=j===3||j===7
     const density=cluster?.741+.188*field:i===0?.419+.131*field:i===2?.614+.194*field:.437+.153*field
     const h=(tall?.918:floret?.785:density)*(.716+.534*r())*(lod?1.161:1)
     tuft(x,z,y,a,w,h,j)
     if(!lod||r()<.63)tuft(x,z,y,a+I+.367*(r()-.5),w*.908,h*.89,j)
     if(lod||gap<.372)continue
     if(floret&&r()<(eco?.523:.83)){
       flower(blooms,x,z,y,h*(.91+.363*r()),r,j===3)
       if(!eco&&r()<.53)flower(blooms,x+.075,z-.113,y,h*(.887+.129*r()),r,j===3)
     }else if(!eco&&r()<(cluster?.136:.069)){
        // Narrow blades slouch away from the clump, breaking up the
        // silhouette over the granite rim.
        for(let d=0;d<(tall?19:8);d++){
           const b=F*r(),u=cos(b),v=sin(b),l=.084+r()*.199,L=.724*h*(.79+r()*.668)
           const t=.004+r()*.007,stalk=tall?0xb3a061:0x798440
           const a=blooms.point([x-v*t,z+u*t],y,0x403d1f),c=blooms.point([x+v*t,z-u*t],y,0x494024)
           const p=blooms.point([x+.329*l*u-v*t,z+.329*l*v+u*t],y+L,tall?0xb5a266:0x88934d)
           const q=blooms.point([x+.329*l*u+v*t,z+.329*l*v-u*t],y+L,stalk)
           blooms.quad(a,c,q,p);blooms.tris.push(p,q,blooms.point([x+l*u,z+l*v],y+L*(.79+r()*.27),stalk))
        }
     }
   }
   g.add(leaf);blooms.add(petals)
 }
 const n=lod?1:ceil((xmax-xmin)/8.56)
 if(n===1)section(xmin,xmax+.001)
 else k.phases(...Array.from({length:n},(_,j)=>function wildflowers(){
    section(xmin+j*(xmax-xmin)/n,xmin+(j+1)*(xmax-xmin)/n)
 }))
}
function build(k,b,lod=0){
 if(lod>1)return
 k.group(b.x,0,b.z,b.ry,()=>{
   const leaf=leaves(k),petals=k.shared.pkBlooms??=leafMaterial(k)
   k.phases(...beds.map((_,i)=>function retainingWall(){border(k,i,lod)}),
    function ironwork(){bollards(k,lod,0,18)},
    function southPosts(){bollards(k,lod,18)},
    function woodgrain(){if(!lod)timber(k)},
    function westSeats(){for(const row of backs.slice(0,7))seating(k,row,false,lod)},
    function eastSeats(){for(const row of backs.slice(7))seating(k,row,false,lod)},
    function messages(){if(!lod)notices(k)},
    function waterfront(){for(const row of seats)seating(k,row,true,lod)},
    function litterBins(){amenities(k,lod)},
    ...garden.map((_,i)=>function pollinatorBeds(){planting(k,i,lod,leaf,petals)}))
 })
}
window.Landmarks||={}
window.Landmarks.peckSlipPark={
 label:'Peck Slip Park',lon:-74.00157951039616,lat:40.707812709593384,north:55,
 w:112,depth:25,h:7,bins:[],absoluteY:true,nearRange:119,midRange:491,phased:true,phaseMid:true,
 init(k){height=k.height||height},walk,block,surface,build
}
})()
