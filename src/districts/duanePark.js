// Duane Park. Retain the DOT curb, the surveyed tree centres and the
// existing terrain. Interior geometry is fitted to the pre-extension park.
// See research/duanePark.md for the photographic record and assumptions.
;(()=>{
const {sin,cos,sqrt,abs,floor,ceil,round,max,min,hypot,atan2,PI}=Math
const A=CityGeo.theta-8*CityGeo.radians,C=cos(A),S=sin(A),X=-315,Z=701
const U=-12,V=189,half=.5*PI,full=PI*2,sides=[-1,1]
const wld=(x,z)=>[X+C*x+S*z,Z-S*x+C*z]
const loc=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)]
const mix=(a,b,t)=>a+(b-a)*t
const along=([x,z],[u,v],t)=>[mix(x,u,t),mix(z,v,t)]
const length=([x,z],[u,v])=>hypot(u-x,v-z)
const clamp=(a,l,h)=>max(l,min(h,a))
let height=()=>0
const grade=(x,z)=>height(X+C*x+S*z,Z-S*x+C*z)+.014
// The same 24 surveyed edge vertices define both the curb and the walk.
const walkEdge=[
 [7.183,203.646],[6.034,204.066],[4.682,204.041],[-31.656,188.09],[-32.582,186.918],
 [-32.926,186.156],[-33.141,185.353],[-33.21,184.519],[-33.131,183.697],[-32.917,182.893],
 [-32.568,182.13],[-32.09,181.446],[-31.376,180.751],[-30.68,180.288],[-29.758,179.907],
 [5.634,180.073],[6.717,180.447],[7.359,180.917],[7.872,181.526],[8.233,182.252],
 [8.403,183.034],[8.962,200.721],[8.744,201.798],[8.127,202.858]]
// Third value is the radius of a corner return. Sharp tips hold the
// horse-head posts. Edges face clockwise in this drawing of the street.
function sweep(plan){
 const poly=[],n=plan.length
 for(let i=0;i<n;i++){
   const p=plan[(i+n-1)%n],q=plan[i],s=plan[(i+1)%n],r=q[2]
   if(!r){poly.push(q);continue}
   const a=along(q,p,min(.475,r/length(q,p))),b=along(q,s,min(.475,r/length(q,s)))
   for(let j=0;j<=3;j++){
     const t=j/3
     poly.push(along(along(a,q,t),along(q,b,t),t))
   }
 }
 return poly
}
const north=sweep([
 [-15.66,181.88],[-1.08,181.96,2.43],[1.49,182.57,1.33],[3.17,183.67,1.27],
 [4.21,185.38,1.36],[4.57,191.08],[.65,188.96,.78],[-1.81,187.232,1.22],
 [-4.28,186.14,.95],[-8.95,185.91,.92],[-12.03,185.54,.88],[-14.39,184.18,.85]])
const south=sweep([
 [-31.861,182.45,1.65],[-29.88,182.03,1.1],[-26.39,182.42],
 [-24.41,185.18,.79],[-21.04,188.18,1.5],[-18.35,189.46,.89],
 [-15.91,189.94,.83],[-11.91,189.69,.81],[-7.86,189.24,1.21],
 [-4.81,189.92,1.19],[-2.04,191.33,1.27],[1.72,193.95,1.23],[4.82,194.43],
 [5.18,201.28,1.38],[4.23,203.09,.56],[-31.044,187.61,.41],[-32.16,185.68,.78]])
const beds=[north,south]
const trees=[[-30.575,186.594,.559],[-23.718,188.842,.584],[-12.464,193.806,.61],
 [-8.301,194.491,.61],[-4.419,196.389,.533],[-.224,196.692,.762],
 [-9.52,183.771,.33],[-2.464,183.757,.686],[1.413,187.181,.66]]
const flag=[-5.59,192.407]
const horses=[[-26.39,182.42],[-15.66,181.88],[4.57,191.08],[4.82,194.43]]
const baskets=[[-25.508,182.73],[-14.832,184.488],[-2.141,187.717],[4.349,193.863]]
const lamps=[[-32.672,183.972],[-13.31,181.113],[5.762,181.559]]
const benches=[]
function seats(x,z,u,v,count){
 const L=hypot(u-x,v-z),nx=(v-z)/L,nz=(x-u)/L,a=atan2(nx,nz)
 for(let i=0;i<count;i++){
   const t=(i+.5)/count
   benches.push([mix(x,u,t)+.477*nx,mix(z,v,t)+.477*nz,a,L/count-(x< -15?.267:.131)])
 }
}
seats(-3.22,186.534,-8.87,185.928,3)
seats(-8.87,185.928,-11.82,185.552,1)
seats(-11.82,185.552,-14.22,184.184,1)
seats(-24.17,185.417,-21.143,187.96,2)
seats(-21.143,187.96,-18.305,189.365,1)
seats(-18.305,189.365,-15.925,189.844,1)
seats(-15.925,189.844,-11.96,189.62,2)
seats(-11.96,189.62,-8.10,189.163,2)
const small=[...lamps.map(t=>[...t,.128]),...baskets.map(t=>[...t,.334])]
function walk(u,v){
 const x=u+U,z=v+V
 if(abs(u)>22||abs(v)>16)return null
 return CityGeo.contains(walkEdge,x,z)?grade(x,z):null
}
function block(u,v,y){
 if(abs(u)>22||abs(v)>16)return false
 const x=u+U,z=v+V
 if(y>grade(x,z)+2.84)return false
 for(const ring of beds)if(CityGeo.contains(ring,x,z))return true
 for(let i=0;i<small.length;i++){
   const t=small[i]
   if((t[0]-x)**2+(t[1]-z)**2<(t[2]+.156)**2)return true
 }
 for(let i=0;i<benches.length;i++){
   const t=benches[i],dx=x-t[0],dz=z-t[1]
   if(abs(dx)>2.1||abs(dz)>2.1)continue
   const c=cos(t[2]),s=sin(t[2])
   if(abs(c*dx-s*dz)<t[3]*.5+.133&&abs(s*dx+c*dz)<.476)return true
 }
 return false
}
// Move the top faces, unchanged, into one separately shaded batch. This
// follows the same relief breaklines that the player walks over.
function surface(k,c,street,uniforms){
 const {T}=k
 const g=street.geometry,{position:p,normal:n,surface:type}=g.attributes
 const old=g.index.array,keep=[],indices=[],points=[],normals=[],uv=[]
 function vertex(x,y,z,nx,ny,nz){
   const a=points.length/3
   points.push(x,y,z);normals.push(nx,ny,nz);uv.push(...loc(x,z));return a
 }
 for(let j=0;j<old.length;j+=3){
   const i=old[j],x=p.getX(i),z=p.getZ(i)
   if(type.getX(i)===11&&n.getY(i)>.91&&x> -271&&x< -219&&z>859&&z<887){
      for(let l=j;l<j+3;l++){
         const t=old[l]
         indices.push(vertex(p.getX(t),p.getY(t),p.getZ(t),n.getX(t),n.getY(t),n.getZ(t)))
      }
   }else keep.push(i,old[j+1],old[j+2])
 }
 if(!indices.length)return
 const slab=new T.BufferGeometry()
 slab.setIndex(indices)
 slab.setAttribute('position',new T.Float32BufferAttribute(points,3))
 slab.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 slab.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 slab.computeBoundingSphere()
 const contact=stamp(T),material=groundMaterial(T,uniforms,contact)
 const o=new T.Mesh(slab,material)
 o.name='Duane Park · granite flags, cobbled thresholds and mulch'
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
 const w=352,h=208,D=8,data=new Uint8Array(w*h*4)
 const tx=x=>(x+34)*D-.5,ty=z=>(z-179)*D-.5
 // Inside the two gardens. The worn granite toe hides this mask edge.
 for(const ring of beds){
   const hits=[]
   for(let j=0;j<h;j++){
     hits.length=0
     const z=179+(j+.5)/D
     for(let i=0,n=ring.length;i<n;i++){
        const [a,b]=ring[i],[u,v]=ring[(i+1)%n]
        if((b>z)!=(v>z))hits.push(ceil(tx(a+(u-a)*(z-b)/(v-b))))
     }
     hits.sort((a,b)=>a-b)
     for(let i=1;i<hits.length;i+=2)for(let x=hits[i-1];x<hits[i];x++)data[4*(j*w+x)+1]=255
   }
 }
 // Deposit a narrow field only near each edge. Blue stores the distance
 // to the street, including the rounded tips. Red stores contact shade.
 function stroke(a,b,r,strength,channel=0){
   const x=tx(a[0]),z=ty(a[1]),u=tx(b[0]),v=ty(b[1]),dx=u-x,dz=v-z
   const d=D*r,L=max(1e-6,dx*dx+dz*dz),f=1/(d*d)
   const i0=max(0,ceil(min(x,u)-d)),i1=min(w-1,floor(max(x,u)+d))
   const j0=max(0,ceil(min(z,v)-d)),j1=min(h-1,floor(max(z,v)+d))
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
     const t=clamp(((i-x)*dx+(j-z)*dz)/L,0,1),s=(i-x-t*dx)**2+(j-z-t*dz)**2
     if(s*f>=1)continue
     const idx=4*(w*j+i)+channel
     const m=channel===2||channel===1?1-sqrt(s*f):(1-s*f)**2
     data[idx]=max(data[idx],round(strength*m))
   }
 }
 for(let j=0;j<walkEdge.length;j++)stroke(walkEdge[j],walkEdge[(j+1)%walkEdge.length],1.72,255,2)
 for(let ring of beds)for(let j=0;j<ring.length;j++){
   stroke(ring[j],ring[(j+1)%ring.length],.953,124)
   stroke(ring[j],ring[(j+1)%ring.length],.41,233,3)
 }
 // The same small cut setts wrap beneath the benches in a ribbon.
 // Store the distance from the rails in the unused half of green.
 for(let ring of beds)for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length]
   if(ring===north?(b[0]>=a[0]||a[0]< -14.34||b[0]> -3.372):
                    (b[0]<=a[0]||a[0]> -8.31||b[0]< -24.31))continue
   if(ring===north&&a[0]> -3.372)a=along(a,b,(-3.372-a[0])/(b[0]-a[0]))
   if(ring===north&&b[0]< -14.34)b=along(a,b,(-14.34-a[0])/(b[0]-a[0]))
   if(ring===south&&a[0]< -24.31)a=along(a,b,(-24.31-a[0])/(b[0]-a[0]))
   if(ring===south&&b[0]> -8.31)b=along(a,b,(-8.31-a[0])/(b[0]-a[0]))
   stroke(a,b,1.391,124,1)
 }
 for(const pt of trees)stroke(pt,pt,1.67,222)
 for(const [x,z,a,w] of benches){
   const u=.44*w*cos(a),v=-.44*w*sin(a),p=[x-u,z-v],q=[x+u,z+v]
   stroke(p,q,.732,145)
   stroke(p,p,.318,245);stroke(q,q,.318,245)
 }
 for(const pt of small)stroke(pt,pt,pt[2]+.401,219)
 stroke(flag,flag,1.717,199)
 const t=new T.DataTexture(data,w,h,T.RGBAFormat)
 t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
function groundMaterial(T,uniforms,t){
 const m=new T.MeshStandardMaterial({roughness:.78})
 m.name='Duane Park · bluestone, cobbled thresholds and garden soil'
 m.customProgramCacheKey=()=> 'duane-park-flags-1'
 m.userData.noShadow=true
 m.onBeforeCompile=s=>{
    for(const id of ['cpSlab','cpAsphaltN','cpNoise'])s.uniforms[id]=uniforms[id]
    s.uniforms.dpContact={value:t}
    s.vertexShader='varying vec2 dpUV;\n'+s.vertexShader
     .replace('#include <uv_vertex>','#include <uv_vertex>\n dpUV=uv;')
    s.fragmentShader=`
    varying vec2 dpUV;
    uniform sampler2D dpContact,cpSlab,cpAsphaltN,cpNoise;
    vec4 dpR(vec2 p){return texture2D(cpNoise,p/256.);}
    vec4 dpLot(vec2 p){return texture2D(cpNoise,(p+.5)/256.,-16.);}
    float dpLine(float d,float r,float a){
      return min(1.,r/a)*(1.-smoothstep(max(0.,r-a),r+a,abs(d)));
    }
    `+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 p=dpUV;
      vec2 dx=dFdx(p),dy=dFdy(p);
      float area=max(.0004,.51*sqrt(abs(dx.x*dy.y-dx.y*dy.x)));
      float close=1.-smoothstep(.004,.035,area);
      float visible=1.-smoothstep(.031,.17,area);
      vec4 shade=dpR(p*.112),soil=dpR(p*.713+19.),dust=dpR(p*3.86+36.);
      vec4 chip=dpR(p*28.7),grain=dpR(p*154.);
      vec3 rock=texture2D(cpSlab,mat2(.951,-.309,.309,.951)*p*.471).rgb;
      vec2 n=texture2D(cpAsphaltN,p*.417+.312).rg-.5;
      vec4 base=texture2D(dpContact,(p+vec2(34.,-179.))/vec2(44.,26.));
      float contact=base.r;
      float rim=1.72*(1.-base.b);
      bool curb=rim<.226;
      // The Belgian block beds sit across each gate on the garden side
      // of the poured concrete. Hudson is east. Duane is the north edge.
      float eastFront=4.57+.07463*(p.y-191.08);
      float northFront=181.88-.05033*(p.x+15.66);
      vec2 gate=vec2(p.x-eastFront,p.y-northFront);
      bool east=p.x>3.04&&p.y>190.23;
      bool strip=east?gate.x<=0.&&gate.x>-.822&&p.y<194.583:
                       gate.y>=0.&&gate.y<.822&&p.x> -26.439&&p.x< -15.571;
      bool outside=gate.y<0.||gate.x>0.||p.x< -26.439;
      float bank=1.391*(1.-base.g*2.05645);
      bool seat=bank>.0&&bank<1.096;
      strip=strip||seat;
      vec2 pos=p-vec2(4.57,181.88);
      vec2 unit=outside?vec2(1.523,1.523):vec2(.9144,.6096);
      if(curb){
         pos=vec2(rim,rim<abs(p.y-180.)-.36?p.y*.395+p.x*.919:p.x);
         unit=vec2(.226,1.674);
      }else if(strip){
         unit=vec2(.256,.137);
         pos=seat?vec2(p.x+.109*p.y,bank):east?vec2(p.y,gate.x):vec2(p.x,gate.y);
      }
      float row=floor(pos.y/unit.y);
      float seed=fract(.79283*row+.731);
      if(strip)unit.x*=.894+.212*seed;
      vec2 st=pos/unit+vec2(!curb&&(!outside||strip)?.5*mod(row,2.):0.,0.);
      vec4 lot=dpLot(floor(st)+vec2(3.,67.));
      vec2 d=(fract(st)-.5)*unit;
      vec2 distanceToSide=.5*unit-abs(d);
      vec2 axis=distanceToSide.x<distanceToSide.y?vec2(sign(d.x),0.):vec2(0.,sign(d.y));
      if(strip&&east)axis=axis.yx;
      float aa=max(.0005,.52*(abs(dot(axis,dx))+abs(dot(axis,dy))));
      float loss=smoothstep(.582,.846,.387*chip.y+.26*grain.z+.353*lot.b);
      float fracture=(strip?.009:.0032)*(chip.x-.5)+.0017*(grain.g-.5);
      float dJ=min(distanceToSide.x,distanceToSide.y)-.009*loss-fracture;
      float joint=dpLine(max(.0,dJ),strip?.0053:.0033,aa);
      float nose=dpLine(max(.0,dJ),strip?.012:.013,aa);
      float damp=smoothstep(.379,.733,.539*shade.g+.367*soil.r+.094*dust.x);
      float wet=clamp(contact*(1.143+.47*(dust.x-.5))+.223*damp+.52*base.a,0.,1.);
      vec3 light=vec3(.345,.344,.327),ash=vec3(.154,.179,.196);
      vec3 flag=mix(ash,light,.203+.493*lot.a);
      if(curb||outside)flag=light*(.751+.231*lot.z);
      if(strip){
         vec3 sand=vec3(.284,.263,.233),dove=vec3(.188,.191,.176),sable=vec3(.102,.112,.111);
         flag=lot.x<.131?sable:lot.x<.644?dove:sand;
         flag*=.786+.438*lot.z;
      }
      flag*=vec3(.807)+mix(vec3(rock.g),rock,.256)*.628;
      flag*=.989+.186*(shade.x-.5)+.219*(dust.z-.5)-.12*damp;
      float fleck=smoothstep(.581,.754,.42*chip.x+.58*grain.z);
      float pits=smoothstep(.612,.817,.471*chip.z+.529*grain.g);
      flag*=1.+close*(.182*(chip.x-.5)+.32*(grain.x-.5)+.254*fleck-.326*pits);
      float cut=dpLine(rim-.226,.006,max(.002,area));
      flag*=1.-mix(strip?.086:.016,.61*joint+.114*nose+.284*cut,visible);
      flag*=mix(vec3(1.),vec3(.472,.401,.335),wet);
      float polish=1.-smoothstep(.822,2.06,abs(p.y-187.75-.232*(p.x+9.))+.241*(shade.z-.5));
      float moss=joint*visible*smoothstep(.72,.93,.343*shade.x+.243*soil.g+.474*wet);
      flag=mix(flag,vec3(.041,.053,.024),.58*moss);
      float edgeWeather=smoothstep(.561,.887,.419*chip.x+.386*dust.z+.195*grain.r);
      flag*=1.-.34*visible*(.28+contact)*edgeWeather;
      float rDP=.799+.122*lot.r-.12*wet-.082*polish+.093*joint;
      vec2 nDP=.36*n+.119*(grain.rb-.5)+.076*(chip.gr-.5);
      nDP+=axis*(nose-.56*joint)*visible*(strip?.313:.245);
      if(base.g>.732){
         vec2 t=p*vec2(15.3,32.);
         vec4 bark=dpR(t);
         vec3 brown=mix(vec3(.031,.017,.01),vec3(.161,.098,.054),bark.g);
         flag=brown*(.59+.34*shade.g+.39*(dust.x-.5)+.56*(grain.x-.5))*(1.-.56*wet);
         nDP=.43*(bark.zw-.5)+.21*(chip.rb-.5);
         rDP=.951;
      }
      nDP=mat2(.909272,-.416202,.416202,.909272)*nDP;
      diffuseColor.rgb*=max(flag,vec3(.006));
    `).replace('#include <roughnessmap_fragment>','float roughnessFactor=rDP;')
      .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(nDP.x,0.,nDP.y));')
 }
 return m
}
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
const iron=0x262b2b,enamel=0x2e3536,edge=0x464c4c,patina=0x6c6d61
// Two connected profiles follow the relief at their respective ends.
// Face normals on the coping point up even on the convex returns.
function mitre(p,a,b){
 const h=length(a,p),l=length(a,b),nx=(a[1]-p[1])/h,nz=(p[0]-a[0])/h
 const fx=(b[1]-a[1])/l,fz=(a[0]-b[0])/l,m=max(.22,1+fx*nx+fz*nz)
 return [(nx+fx)/m,(nz+fz)/m]
}
function edging(g,a,b,ya,yb,section,stone,left,right){
 let prev
 for(let i=0;i<section.length;i++){
   const [f,h,light]=section[i]
   const q=[a[0]+left[0]*f,a[1]+left[1]*f],r=[b[0]+right[0]*f,b[1]+right[1]*f]
   const s=g.point(q,ya+h,stone,light),t=g.point(r,yb+h,stone,light)
   if(prev)g.quad(prev[0],s,t,prev[1])
   prev=[s,t]
 }
}
function cast(g,x,y,z,profile,count,paint){
 let prev
 for(const [h,r,value=1] of profile){
   const row=[]
   if(!r){
     const center=g.point([x,z],y+h,paint,value)
     if(prev)for(let i=0;i<count;i++)g.tris.push(prev[i],center,prev[(i+1)%count])
     return
   }
   for(let i=0;i<count;i++){
     const a=i*full/count
     row.push(g.point([x+cos(a)*r,z+sin(a)*r],y+h,paint,value))
   }
   if(prev)for(let i=0;i<count;i++){
     const j=(i+1)%count
     g.quad(prev[i],row[i],row[j],prev[j])
   }
   prev=row
 }
}
const knob=[[.995,.034,.52],[1.022,.04],[1.043,.024,1.48],[1.058,.016,.74],
 [1.071,.035,.75],[1.095,.042,1.13],[1.115,.035,1.19],[1.13,.019,1.36],[1.136,0,1.56]]
const shoe=[[-.028,.051,.39],[.121,.052,.61],[.135,.044,1.32],[.143,.031]]
const plinth=[[.099,-.029,.346],[.095,.019,.61],[.093,.062,.84],
 [.077,.078,1.037],[-.075,.078,1.074],[-.09,.063,.812],[-.09,-.036,.341]]
const footing=[[.085,-.032,.383],[.081,.076,.925],[-.083,.076,1.018],[-.085,-.029,.51]]
const granite=[0xa49b89,0xb1a999,0xb4ad9d,0xaea591,0x9a9080]
// Limit the work of each phased build. One long south edge alone is
// over 37 metres. Split it at post centres, keeping a shared mitre.
const sections=[]
for(const ring of beds){
 const path=[]
 for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],n=ceil(length(a,b)/1.786)
    for(let j=0;j<n;j+=5)path.push(along(a,b,j/n))
 }
 let start=0,metres=0
 for(let i=0;i<path.length;i++){
    const l=length(path[i],path[(i+1)%path.length])
    if(metres+l>21){
       sections.push([path,start,i])
       start=i;metres=0
    }
    metres+=l
 }
 sections.push([path,start,path.length])
}
function railing(k,ring,start,stop,lod){
 const g=geometry(k),r=k.rng(6589+start),near=!lod
 const B=k.box
 for(let i=start;i<stop;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],L=length(a,b),angle=atan2(a[1]-b[1],b[0]-a[0])
   const n=ceil(L/1.786),len=L/n
   const heavy=len>.822,dir=[(b[1]-a[1])/L,(a[0]-b[0])/L]
   const left=mitre(ring[(i+ring.length-1)%ring.length],a,b)
   const right=mitre(a,b,ring[(i+2)%ring.length])
   const unit=near?.139:.301,pitch=len/max(1,round(len/unit))
   for(let j=0;j<n;j++){
     const u=along(a,b,j/n),v=along(a,b,(j+1)/n)
     const [x,z]=u,y=grade(x,z),[X,Z]=v,Y=grade(X,Z)
     const end=horses.findIndex(h=>length(h,u)<.005)
     const post=end>=0||heavy||!j&&i%3===1
     const section=near?plinth:footing
     // Coping sections meet at a common mitre. Hairline cuts in the straights.
     const nC=near?ceil(len/1.095):1,d=near?.0029:0
     for(let l=0;l<nC;l++){
       const begin=along(u,v,(l+(l?d:0))/nC),finish=along(u,v,(l+(l<nC-1?1-d:1))/nC)
       edging(g,begin,finish,grade(...begin),grade(...finish),section,granite[floor(r()*granite.length)],
         !j&&!l?left:dir,j===n-1&&l===nC-1?right:dir)
     }
     const H=(y+Y)*.5,m=atan2(Y-y,len),span=hypot(len,Y-y)+.008
     for(let h of near?[.179,.786,.998]:[.179,.995]){
       B((x+X)*.5,H+h,(z+Z)*.5,span,h>.9?.03:.024,h>.9?.038:.034,enamel,angle,0,m)
     }
     if(post){
       B(x,y+.568,z,end>=0?.068:.048,1.0,end>=0?.068:.048,iron,angle)
       if(near){
         cast(g,x,y,z,shoe,8,iron)
         B(x,y+.796,z,.076,.045,.076,edge,angle)
         if(end<0)cast(g,x,y,z,knob,7,enamel)
       }
     }
     for(let d=post?pitch:0;d<len-.012;d+=pitch){
       const t=d/len,q=mix(x,X,t),s=mix(z,Z,t)
       const h=mix(y,Y,t),bar=near?.0185:.028
       B(q,h+.537,s,bar,.932,bar+.003,r()<.344?iron:enamel,angle)
       if(near&&!k.eco)B(q,h+.949,s,.025,.047,.026,edge,angle)
     }
   }
 }
 g.add()
}
// Painted horse heads instead of the spherical finials at the four tips.
// A low-relief mane sweeps down the arched neck. Ears and muzzle are cast
// as separate lobes so that both silhouettes read from the sidewalk.
function horseshoes(k,lod){
 const yaws=[1.433,-1.461,.267,-.238]
 for(let i=0;i<horses.length;i++){
   const [x,z]=horses[i]
   k.group(x,grade(x,z),z,yaws[i],()=>{
     const g=geometry(k),R=k.rod,B=k.box
     cast(g,0,0,0,[[.984,.047],[1.025,.058,1.34],[1.044,.053,.81],[1.051,.046,1.39],
       [1.066,.043],[1.075,.062,.78],[1.091,.064,1.21]],10,edge)
     function piece(profile,n,coat){
       let last
       for(const [y,z,a,b,v] of profile){
         const row=[]
         for(let j=0;j<n;j++){
           const t=full*j/n
           row.push(g.point([a*cos(t),z+b*sin(t)],y,coat,v))
         }
         if(last)for(let j=0;j<n;j++){
           const l=(j+1)%n
           g.quad(last[j],row[j],row[l],last[l])
         }
         last=row
       }
       const [y,z]=profile.at(-1),top=g.point([0,z],y+.003,coat)
       for(let j=0;j<n;j++)g.tris.push(last[j],top,last[(j+1)%n])
     }
     piece([[1.085,0,.060,.059,.942],[1.128,-.006,.047,.057,.899],
       [1.175,-.016,.043,.051,.854],[1.225,-.004,.046,.058,1.3],
       [1.254,.018,.046,.064,1.212],[1.267,.032,.038,.043,1.368],
       [1.27,.041,.028,.033,1.29]],lod?6:12,enamel)
     piece([[1.152,.131,.017,.02,.57],[1.16,.126,.029,.033,1.011],
       [1.175,.121,.034,.036,1.285],[1.197,.097,.033,.038,.988],
       [1.228,.066,.042,.045,1.14],[1.254,.049,.036,.035,1.46]],lod?6:12,iron)
     g.add()
     for(let f of sides){
       R(.019*f,1.245,.018,.032*f,1.299,.013,.011,iron,5)
       R(.032*f,1.298,.013,.036*f,1.309,.013,.005,edge,4)
       if(!lod){
         R(.033*f,1.236,.069,.046*f,1.236,.069,.008,patina,6)
         R(.029*f,1.173,.129,.036*f,1.179,.138,.006,0x111719,5)
         R(.027*f,1.159,.112,.027*f,1.165,.148,.0029,0x151819,5)
         for(let j=0;j<5;j++){
           const z=-.042+.004*j,x=f*(.011*j+.003)
           R(x,1.239-.003*j,z+.013,x,1.165-.006*j,z-.024,.009,edge,5)
         }
       }
     }
     if(!lod)B(0,.209,0,.078,.034,.078,edge)
   })
 }
}
function silveredOak(k){
 if(k.shared.duaneOak)return k.shared.duaneOak
 const {T}=k,r=k.rng(1698),w=256,h=64,grain=new Uint8Array(w*h*4)
 const fibres=Array.from({length:h},()=>.563+.368*r()),swirl=Array.from({length:h},()=>r())
 for(let i=0;i<w;i++)for(let j=0;j<h;j++){
   const x=full*i/w,y=full*j/h
   const a=(j+round(1.418*sin(x)+.787*sin(2*x+.449)+.566*sin(3*x+y))+h)%h
   const stain=.118*sin(x+2*y)+.097*sin(3*x+2*y+.61)+.033*sin(13*x+2*y)
   const light=clamp(fibres[a]+stain+.157*(r()-.5)+.079*sin(9*x+full*swirl[a]),.214,1.06)
   const t=4*(j*w+i)
   grain[t]=219*light;grain[t+1]=207*light+5;grain[t+2]=197*light+7;grain[t+3]=255
 }
 const map=new T.DataTexture(grain,w,h)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.743,7.87)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.anisotropy=4;map.needsUpdate=true
 const m=new T.MeshStandardMaterial({map,color:0xb8afa1,roughness:.739})
 m.name='Duane Park · worn seat boards'
 return k.shared.duaneOak=m
}
// Half-hoops on the ends and beneath the slats are continuous sweeps.
// Connecting rings directly avoids any exposed joints or hidden end caps.
function hoop(g,x,path,r,N){
 let last
 for(let i=0;i<path.length;i++){
   const a=path[max(i-1,0)],b=path[min(path.length-1,i+1)],L=length(a,b)
   const dy=(b[1]-a[1])/L,dz=(b[0]-a[0])/L,row=[]
   for(let j=0;j<N;j++){
     const t=full*j/N,p=sin(t)*r
     row.push(g.point([x+r*cos(t),path[i][0]-dy*p],path[i][1]+dz*p,enamel,1+.166*sin(t)))
   }
   if(last)for(let j=0;j<N;j++){
     const u=(j+1)%N
     g.quad(last[j],last[u],row[u],row[j])
   }
   last=row
 }
}
function seatRow(k,from,to,lod){
 const {box:B,rod:R}=k
 for(let i=from;i<to;i++){
   const [x,z,a,w]=benches[i],y=grade(x,z),near=!lod
   k.group(x,y,z,a,()=>{
     const sep=w*.5-.104,oak=near?silveredOak(k):0x93897b,g=geometry(k)
     if(near){
        for(let l=0;l<5;l++){
          const f=.5*(l-2)
          B(0,.429+.015*f*f,.036+.111*f*2,w,.041,.099,oak,0,-.119*f)
        }
        for(let l=0;l<3;l++){
          const y=.56+.146*l,z=-.183-.029*l
          B(0,y,z,w,.079,.047,oak,0,-.198)
          for(let s of sides)B(s*sep,y+.005,z+.026,.014,.014,.006,patina,0,-.198)
        }
        if(i%3===1){
           B(w*.254,.857,-.212,.192,.045,.01,0x65573e,0,-.198)
           B(w*.254,.857,-.206,.156,.005,.003,0xb8a06c,0,-.198)
        }
     }else{
        B(0,.432,.036,w,.057,.518,oak)
        for(let l=0;l<3;l++)B(0,.56+.146*l,-.183-.029*l,w,.083,.057,oak,0,-.198)
     }
     for(let s of w>2.39&&near?[-1,0,1]:sides){
       const t=s*sep
       const dh=grade(x+cos(a)*t,z-sin(a)*t)-y
       B(t,.384,.033,.048,.048,.512,iron)
       B(t,.643,-.236,.049,.558,.036,iron,0,-.198)
       if(!near){
         for(let f of sides)B(t,.181+dh*.5,.03+f*.172,.045,.411-dh,.037,iron,0,-f*.239)
         continue
       }
       const arc=[]
       for(let i=0;i<=8;i++){
          const angle=PI*i/8,q=.031-.227*cos(angle)
          const h=grade(x+cos(a)*t+sin(a)*q,z-sin(a)*t+cos(a)*q)-y
          if(i===0||i===8)B(t,.016+h,q,.067,.058,.081,iron)
          arc.push([q,h+.028+(.354-h)*sin(angle)])
       }
       hoop(g,t,arc,.019,5)
       const high=s?.648:.574,arm=[]
       for(let l=0;l<=8;l++){
          const angle=l*PI/8
          arm.push([.019-.223*cos(angle),.429+(high-.429)*sin(angle)])
       }
       hoop(g,t,arm,.017,6)
       if(s){
         hoop(g,t,[[-.189,.546],[-.139,.554],[-.111,.512],[-.082,.489],
           [.025,.474],[.059,.486],[.087,.519],[.077,.552],[.047,.55]],.011,5)
         R(t,.751,-.233,t,.882,-.271,.027,edge,6)
       }
     }
     g.add()
   })
 }
}
function litter(k,lod){
 for(let [x,z] of baskets)k.group(x,grade(x,z),z,0,()=>{
   if(lod){k.rod(0,-.014,0,0,.926,0,.308,iron,9);return}
   const g=geometry(k)
   cast(g,0,0,0,[[-.017,.29,.34],[.048,.30,.49],[.122,.293,.73],[.744,.302,.904],
     [.811,.294,.877],[.843,.279,.627],[.829,.262,.473],[.756,.247,.183],[.713,0,.113]],24,iron)
   cast(g,0,0,0,[[.903,.326,.72],[.934,.331],[.945,.32,1.91],[.945,.309,1.31],
     [.928,.306,.824],[.903,.314,.512]],24,enamel)
   g.add()
   for(let i=0;i<30;i++)k.group(0,0,0,full*i/30,()=>k.box(0,.483,.314,.031,.892,.019,enamel,0,.012))
   for(let y of [.085,.791])k.rod(0,y-.016,0,0,y+.016,0,.33,edge,24)
 })
}
// Cast iron bishop's crook lamps at Staple and along the north walk.
function lamp(k,index,lod){
 const [x,z]=lamps[index]
 const a=[0,PI,half][index],R=k.rod,B=k.box
 k.group(x,grade(x,z),z,a,()=>{
   const g=geometry(k)
   cast(g,0,0,0,lod?[[-.029,.212],[.816,.187],[1.234,.096],[5.49,.057],[5.61,0]]:
     [[-.026,.221,.35],[.062,.222,.67],[.077,.204,1.16],[.119,.201,1.46],[.131,.171,.76],
     [.173,.189,1.22],[.591,.168,.887],[.685,.194,1.19],[.727,.172,.618],
     [.743,.151,.781],[.764,.14,1.081],[.844,.161,1.528],[.868,.138,1.18],
     [.932,.108,.948],[1.103,.087],[1.181,.102,1.339],[1.225,.091,.75],
     [3.611,.071],[3.629,.082,1.363],[3.674,.073,.652],[5.343,.066],[5.421,.09,1.328],
     [5.457,.081,.561],[5.47,.092,1.202],[5.507,.071],[5.603,.049],[5.717,0]],lod?7:14,enamel)
   if(!lod){
     for(let j=0;j<12;j++)k.group(0,0,0,full*j/12,()=>{
       B(0,.408,.179,.025,.363,.019,edge,0,-.037)
       R(0,1.174,.082,0,3.627,.069,.009,edge,5)
     })
     for(let s of sides)B(s*.04,1.005,.102,.017,.103,.011,0x786555)
   }
   if(index===0){
     // The Staple Street corner carries a twin pendant with two inward
     // scrolls. The narrower walk along Duane uses single crooks.
     B(0,5.421,0,.073,.095,2.466,iron)
     B(0,5.549,0,.051,.043,2.117,edge)
     for(let f of sides){
       R(0,4.602,0,0,5.428,f*.897,.029,enamel,6)
       R(0,5.411,1.153*f,0,5.062,1.153*f,.041,iron,7)
       if(!lod){
         const curve=[]
         for(let i=0;i<=16;i++){
           const v=i/16,q=v*full*1.308-.931,r=.321-v*.244
           curve.push([f*(.603+r*sin(q)),5.073+r*cos(q)])
         }
         hoop(g,0,curve,.02,5)
         for(let j=0;j<4;j++)R(0,5.407,f*(.25+.257*j),0,5.552,f*(.25+.257*j),.012,edge,5)
       }
       cast(g,0,0,1.153*f,[[4.772,.233,.76],[4.803,.24,1.247],[4.862,.151],
          [5.019,.087],[5.066,.11,1.443],[5.082,.046],[5.107,0]],lod?8:16,enamel)
       k.sphere(0,4.691,1.153*f,.168,.189,.168,0xdad6c5)
     }
     g.add()
     return
   }
   const path=[[0,5.431],[.122,5.741],[.294,5.984],[.531,6.093],[.774,6.076],[.986,5.937],[1.104,5.71],[1.106,5.53]]
   function link(q,r){
     for(let i=1;i<q.length;i++)R(0,q[i-1][1],q[i-1][0],0,q[i][1],q[i][0],r,enamel,lod?5:8)
   }
   link(path,.037)
   if(!lod){
     link([[0,4.675],[.115,4.923],[.278,5.127],[.575,5.334],[.849,5.598],[.893,5.736],[.838,5.844],[.731,5.863],[.664,5.807],[.676,5.756]],.019)
     link([[.099,5.702],[.167,5.447],[.286,5.298],[.497,5.287]],.021)
     link([[0,5.097],[.193,5.297],[.396,5.424],[.497,5.542],[.498,5.661],[.416,5.69]],.018)
   }
   cast(g,0,0,1.106,[[5.322,.227,.596],[5.346,.241,1.38],[5.377,.197],
     [5.449,.113],[5.486,.076,1.483],[5.523,.059],[5.539,0]],lod?8:16,iron)
   g.add()
   k.sphere(0,5.207,1.106,.178,.243,.178,0xd9d5be)
   R(0,4.961,1.106,0,5.068,1.106,.063,enamel,9)
 })
}
// One small original sheet for the plaques, street blades and cloth.
function atlas(k){
 if(k.shared.duaneMetal)return k.shared.duaneMetal
 const map=k.tex(512,512,c=>{
   c.fillStyle='#242322';c.fillRect(0,0,512,512)
   c.fillStyle='#d0b784';c.strokeStyle='#a68d58';c.lineWidth=2
   c.textAlign='center'
   function center(x,y,size,s,w=226){
     c.font='bold '+size+'px Georgia, serif';c.fillText(s,x,y,w)
   }
   c.strokeRect(5,5,246,238);c.strokeRect(9,9,238,230)
   center(128,46,22,'DUANE PARK');center(128,69,12,'1797')
   const lines=['At this bend in Duane Street,','New York City bought a small','triangle of land from Trinity','Church for five dollars.','',
    'The park bears the name of','James Duane, mayor of New York','from 1784 until 1789.']
   for(let i=0;i<lines.length;i++)center(128,96+i*15,13,lines[i],211)
   c.strokeRect(261,5,246,108)
   center(384,52,34,'DUANE  PARK')
   center(384,86,17,'CITY OF NEW YORK')
   c.fillStyle='#263529';c.fillRect(256,116,256,133)
   c.fillStyle='#e4d5ac';center(384,159,22,'Park closes at');center(384,192,31,'dusk')
   c.beginPath();c.arc(384,219,10,0,full);c.stroke()
   for(let i=0;i<2;i++){
      c.fillStyle='#492d24';c.fillRect(256*i,250,256,56)
      c.strokeStyle='#f2ede1';c.strokeRect(256*i+4,254,248,48)
      c.fillStyle='#f1ece3';c.font='bold 36px Arial'
      c.fillText(i?'STAPLE ST':'DUANE ST',128+256*i,291,222)
   }
   c.save();c.translate(0,309)
   for(let i=0;i<13;i++){
     c.fillStyle=i%2?'#eeeae1':'#ad2a3a';c.fillRect(0,i*15.6,386,16)
   }
   c.fillStyle='#243b67';c.fillRect(0,0,154,109.2);c.fillStyle='#faf7eb'
   for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++){
     const x=12.83*(1+2*j+i%2),y=10.92*(1+i)
     c.beginPath()
     for(let n=0;n<10;n++){
       const a=n*PI/5-half,r=n%2===0?4.98:2.02
       c.lineTo(x+r*cos(a),y+r*sin(a))
     }
     c.fill()
   }
   c.restore()
 })
 const m=new k.T.MeshStandardMaterial({map,roughness:.756,side:k.T.DoubleSide})
 m.name='Duane Park · metalwork and flag'
 return k.shared.duaneMetal=m
}
function words(k,x,h,z,w,d,S,T,U,V){
 const g=geometry(k),u=w*.5,v=d*.5,point=(s,t,u,v)=>g.point([x+s,z],h+t,0xffffff,1,u/512,1-v/512)
 g.quad(point(-u,-v,S,V),point(u,-v,U,V),point(u,v,U,T),point(-u,v,S,T))
 g.add(atlas(k))
}
function inscriptions(k){
 // Attach plaques to actual straight stretches. Their back faces clear
 // the outer edges of both horizontal rails and the upright collars.
 function plaque(a,b,t,w,d,kind){
   const [x,z]=along(a,b,t),angle=atan2(b[1]-a[1],a[0]-b[0])
   k.group(x,grade(x,z),z,angle,()=>{
     k.box(0,.571,.052,w+.016,d+.018,.031,0x4a4534)
     const q=[[1,1,253,247],[258,2,510,115],[258,118,510,246]][kind]
     words(k,0,.571,.069,w,d,...q)
     for(let s of sides)for(let f of sides)k.box(s*(w*.5-.026),.571+f*(d*.5-.026),.071,.009,.009,.006,0xc3a267)
   })
 }
 plaque(north.at(-1),north[0],.727,.576,.503,0)
 plaque(south[8],south[9],.465,.609,.317,2)
 const east=north.findIndex(t=>t[0]===4.57)
 plaque(north[east-1],north[east],.784,.754,.365,1)
 const opposite=south.findIndex(t=>t[0]===4.82)
 plaque(south[opposite],south[opposite+1],.199,.561,.512,0)
 plaque(south[opposite],south[opposite+1],.394,.615,.339,2)
 const [x,z]=lamps[0]
 for(let j=0;j<2;j++)k.group(x,grade(x,z),z,j?half:.023,()=>{
   const y=2.884-j*.379
   k.box(.631,y,0,1.013,.238,.043,0x482e26)
   k.box(.104,y,0,.222,.064,.068,edge)
   for(let s of sides)k.group(.631,y,.024*s,s===1?0:PI,()=>words(k,0,0,0,1.004,.23,256*j+2,252,256*j+254,305))
 })
}
function monument(k,lod){
 const [x,z]=flag
 k.group(x,grade(x,z),z,.211,()=>{
   const g=geometry(k),B=k.box,R=k.rod
   B(0,.19,0,1.644,.471,1.629,0xa59d8e)
   B(0,.455,0,1.682,.093,1.664,0xb4ad9e)
   B(0,.578,0,1.117,.169,1.113,0xb1a895)
   B(0,.686,0,1.15,.062,1.148,0xc7c2b6)
   cast(g,0,0,0,[[.699,.384,.46],[.764,.372,.772],[.791,.309,.926],
     [.85,.234,.722],[1.023,.199],[1.042,.216],[1.071,.174,.723],[1.13,.141]],16,0x858379)
   cast(g,0,0,0,[[1.11,.146,.716],[2.374,.114],[8.774,.079,1.12],
     [11.286,.057],[11.377,.059],[11.392,0]],12,0xd7d5c9)
   g.add()
   k.sphere(0,11.408,0,.089,.091,.089,0xbba05f)
   if(!lod){
     R(0,2.06,-.158,0,11.308,-.078,.006,0x887b61,5)
     R(.112,2.05,0,.083,11.3,0,.006,0xb8af94,5)
     R(.135,1.861,0,.166,2.196,0,.024,edge,6)
     B(.116,2.036,0,.09,.071,.046,patina)
   }
   // A relaxed trailing edge under its own weight. The folds taper to
   // zero at the hoist and the rope stays attached at both corners.
   const cloth=geometry(k),cols=lod?8:20,rows=lod?4:9
   let prev
   for(let j=0;j<=rows;j++){
     const v=j/rows,line=[]
     for(let i=0;i<=cols;i++){
       const u=i/cols,h=11.197-1.14*v-u*(1.281+.34*v)+.09*u*sin(6.877*u-2.43*v)
       const dx=.078+u*(1.512-.286*v)+.085*u*sin(7.372*u+v)
       const dz=u*(.089+.177*sin(11.68*u-1.463*v)+.036*sin(23.2*u-4.529*v))
       line.push(cloth.point([dx,dz],h,0xffffff,1,(2+382*u)/512,(201-199*v)/512))
       if(prev&&i)cloth.quad(prev[i-1],line[i-1],line[i],prev[i])
     }
     prev=line
   }
   cloth.add(atlas(k))
 })
}
// A few windrows of dry London plane leaves gather below the bench
// ends and at the granite toe. Crease each blade against the local slope.
function litterfall(k){
 const r=k.rng(29159),g=geometry(k),seen=[]
 const colours=[0x82633a,0x6d522f,0x907547,0x8b7632,0x67622b,0x997047,0x71652e]
 const outline=[.97,.49,.677,.43,.817,.35,.433,.25,.147,.25,.42,.38,.786,.39,.51,.49]
 function blade(x,z){
    if(!CityGeo.contains(walkEdge,x,z)||beds.some(p=>CityGeo.contains(p,x,z)))return
    if(seen.some(([a,b])=>(x-a)**2+(z-b)**2<.017))return
    if(small.some(([a,b,d])=>(x-a)**2+(z-b)**2<(d+.016)**2))return
    seen.push([x,z])
    const h=.044+.061*r(),phi=full*r(),c=colours[floor(r()*colours.length)]
    const center=g.point([x,z],grade(x,z)+.005,c,.839)
    const edge=[]
    for(let i=0;i<outline.length;i++){
       const t=phi+full*i/outline.length,w=h*outline[i]*(.793+.39*r())
       const u=x+w*cos(t),v=z+w*sin(t)
       edge.push(g.point([u,v],grade(u,v)+.005+.093*w+.004*r(),c,.81+.46*r()))
    }
    for(let j=0;j<edge.length;j++)g.tris.push(center,edge[(j+1)%edge.length],edge[j])
    const u=x-.684*h*cos(phi),v=z-.684*h*sin(phi)
    const end=g.point([u,v],grade(u,v)+.006,c,1.196)
    const r0=g.point([x-.18*h*cos(phi)+.0016*sin(phi),z-.18*h*sin(phi)-.0016*cos(phi)],grade(x,z)+.007,c,.87)
    const r1=g.point([x-.18*h*cos(phi)-.0016*sin(phi),z-.18*h*sin(phi)+.0016*cos(phi)],grade(x,z)+.007,c,.79)
    g.tris.push(r0,end,r1)
 }
 for(let ring of beds)for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],L=length(a,b)
   if(ring===north?b[0]>a[0]:b[0]<a[0])continue
   const n=floor(L*.51+r())
   for(let j=0;j<n;j++){
     let q=along(a,b,r())
     const d=(.214+1.166*r()**3)/L
     const x=q[0]+d*(b[1]-a[1]),z=q[1]+d*(a[0]-b[0])
     blade(x,z)
     if(r()<.33)blade(x+.167+.073*r(),z+.18*r())
   }
 }
 for(let j=0;j<24;j++)blade(-26.516+r()*33.69,180.791+r()*12.1)
 g.add()
}
function landscape(k,lod){
 if(!window.CityBotanical)return
 const r=k.rng(17097),layer=CityBotanical(k,{name:'Duane Park',seed:713,world:true,fine:!k.eco&&!lod})
 const cream=[0xfff1dc,0xe8e7d5,0xdfe8e2,0xf9e3d4],low=[0xd8c4d5,0xe0b490,0xfaf0c9]
 const room=(x,z)=>{
   if(abs(x-flag[0])<1.038&&abs(z-flag[1])<1.034)return false
   for(const [a,b,d] of trees)if((a-x)**2+(b-z)**2<(.18+.53*d)**2)return false
   return true
 }
 function place(kind,x,z,width,high,paint,opt){
    const [u,v]=wld(x,z)
    layer.add(kind,u,grade(x,z)-.023,v,width,high,paint,opt)
 }
 // Tight outer hedge, kept low along the windows of the two gardens.
 function hedge(x,z,u,v,h,step=.822){
   const n=ceil(hypot(x-u,z-v)/step)
   for(let j=0;j<n;j++){
     const t=(j+.5)/n,a=mix(x,u,t)+.082*(r()-.5),b=mix(z,v,t)+.091*(r()-.5)
     if(room(a,b))place('laurel',a,b,1.144+.141*r(),h+.077*r(),0xe8f5e0)
   }
 }
 hedge(-14.18,182.517,-1.408,182.559,1.164)
 hedge(-1.408,182.559,2.577,184.006,1.053)
 hedge(2.577,184.006,3.758,186.24,1.119)
 hedge(3.758,186.24,3.815,189.923,1.111)
 hedge(-30.684,186.973,3.879,202.258,1.347)
 hedge(4.339,201.98,4.268,194.917,1.268)
 hedge(-31.359,183.131,-27.888,182.957,1.213)
 hedge(-31.411,183.225,-31.176,186.283,1.336)
 function planting(ring){
    const northSide=ring===north
    // Jittered staggered interior with drifts of lower sedge and white
    // flower heads. Keep the centre clear around the historic pedestal.
    for(let j=0;j<21;j++){
      const z=182.551+j*1.064
      for(let i=0;i<32;i++){
        const a=-31.294+i*1.183+.519*(j%2)+.39*(r()-.5)
        const b=z+.501*(r()-.5)
        if(!CityGeo.contains(ring,a,b)||!room(a,b))continue
        if(northSide?b<183.19||a>3.09:b>187.61+.439*(a+31.04)-1.26||a>3.623||a< -30.651)continue
        let edge=1.9
        for(let m=0;m<ring.length;m++){
           const [x,z]=ring[m],[u,v]=ring[(m+1)%ring.length]
           const s=clamp(((a-x)*(u-x)+(b-z)*(v-z))/((u-x)**2+(v-z)**2),0,1)
           edge=min(edge,hypot(mix(x,u,s)-a,mix(z,v,s)-b))
        }
        if(edge<.318)continue
        const roll=r(),l=clamp(edge,.491,1.062)
        const lowBed=a> -8.81&&!northSide&&b<194.22
        if(roll>.78||lowBed)place('grass',a,b,.954*l,l*(.417+.268*r()),0xd6cc9f)
        else if(roll<.102&&edge>.859)place('hydrangea',a,b,l*(1.175+.157*r()),l*(.817+.314*r()),cream[floor(r()*cream.length)])
        else place('laurel',a,b,1.311*l,l*(.615+.394*r()),0xe3eddd)
      }
    }
    if(lod)return
    // A softer planting strip along the public path. A few clusters
    // project between the pickets, clear of the ends of each seat.
    for(let i=0;i<ring.length;i++){
       const a=ring[i],b=ring[(i+1)%ring.length],L=length(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L
       if(northSide?dx>0:dx<0)continue
       const n=round(L/.532)
       for(let j=0;j<n;j++){
          const t=(j+.3+.32*r())/n,side=.392+.173*r()
          const x=mix(a[0],b[0],t)-dz*side,z=mix(a[1],b[1],t)+dx*side
          if(!room(x,z)||!CityGeo.contains(ring,x,z))continue
          if(horses.some(([a,b])=>hypot(x-a,z-b)<.703))continue
          const plant=r(),iris=(x> -7&&x< -4||x>1&&x<3||x< -18)&&plant<.364
          const w=.467+.219*r(),h=.254+.199*r()
          if(iris)place('annual',x,z,w*.809,h,low[floor(r()*low.length)])
          else if(plant>.658)place('grass',x,z,w,h+.074,0xdfdcb2)
          else place('perennial',x,z,w,h,cream[floor(r()*cream.length)])
       }
    }
 }
 k.phases(
   function northPlanting(){planting(north)},
   function southPlanting(){planting(south)},
   function gardenLibrary(){layer.flush()}
 )
}
function build(k,b,lod=0){
 if(lod>1)return
 k.group(X,0,Z,A,()=>{
    k.phases(
      ...sections.map(([path,a,b])=>function gardenRails(){railing(k,path,a,b,lod)}),
      function hitchingPosts(){horseshoes(k,lod)},
      function benchesNorth(){seatRow(k,0,5,lod)},
      function benchesWest(){seatRow(k,5,9,lod)},
      function benchesSouth(){seatRow(k,9,benches.length,lod)},
      function streetLamps(){for(let i=0;i<lamps.length;i++)lamp(k,i,lod)},
      function basketsAndSigns(){litter(k,lod);if(!lod)inscriptions(k)},
      function flagpole(){monument(k,lod)},
      function fallenLeaves(){if(!lod)litterfall(k)},
      function garden(){landscape(k,lod)}
    )
 })
}
window.Landmarks||={}
window.Landmarks.duanePark={
 label:'Duane Park',lon:-74.0094101074359,lat:40.7171820846832,north:8,
 w:46,depth:32,h:17,bins:[],absoluteY:true,nearRange:116,midRange:318,phased:true,phaseMid:true,
 init(k){height=k.height||height},walk,block,surface,build
}
})()
