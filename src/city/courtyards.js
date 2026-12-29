// Lot overlays use the surface IDs in pavement.js. Data origin, coverage,
// interpretation and limitations in research/courtyards.md.
;((host)=>{
'use strict'
const {min,max,sin,cos,floor,abs}=Math
// Reserve the entire stall (half diagonal 2.85 m) around the Baker
// Athletics turf and the car-free part of Governors Island. Check here
// before a candidate can enter either the active or deferred collections.
function carFree(x,z){
 if(host.Midriver?.reserve?.(x,z))return true
 // The surveyed UN parcel includes its circular fountain and flag
 // promenade. Reserve those two walks up to the First Avenue fence.
 // This filter only covers off-street stalls. Street traffic is separate.
 if(x>672&&x<790&&z> -4144&&z< -3924){
   const u=x-794.09176,v=z+3973.03809
   const east=.99803208*u-.06270541*v,south=.06270541*u+.99803208*v
   if(east>=-109.54&&east<=-9.38&&south>=-168&&south<=40.704)return true
 }
 return x>=-2858&&x<=-2688&&z>=-18031&&z<=-17921||
        x>=377&&x<=1238&&z>=3277&&z<=4723
}
function parse(bytes){
 const view=new DataView(bytes)
 let j=0
 const word=()=>{let v=view.getUint16(j,true);j+=2;return v}
 const signed=()=>{let v=view.getInt16(j,true);j+=2;return v}
 const byte=()=>view.getUint8(j++)
 const index=new Map()
 // One small byte buffer. Index offsets only. Unpack shapes on tile load.
 while(j<bytes.byteLength){
   const id=word(),n=word(),m=word()
   index.set(id,j-4)
   j+=9*n
   for(let q=0;q<m;q++){
     j++
     const count=byte();j+=2
     for(let i=0;i<count;i++){const len=word();j+=4*len}
   }
 }
 if(j!==bytes.byteLength)throw Error('Invalid YRD1 length')
 return function read(X,Z){
   j=index.get((floor(Z/160)+128)*64+floor(X/160)+32)
   if(j===undefined)return
   const n=word(),m=word(),rect=[],poly=[]
   for(let i=0;i<n;i++){
     const x=X+signed()*.05,z=Z+signed()*.05,a=signed()*Math.PI/32768
     rect.push({x,z,u:cos(a),v:sin(a),w:byte()*.1,d:byte()*.1,seed:byte()})
   }
   for(let i=0;i<m;i++){
     const kind=byte(),nr=byte(),a=signed()*Math.PI/32768,rings=[]
     for(let k=0;k<nr;k++){
       const n=word(),ring=[]
       for(let t=0;t<n;t++)ring.push([X+signed()*.05,Z+signed()*.05])
       rings.push(ring)
     }
     poly.push({kind,rings,u:cos(a),v:sin(a)})
   }
   return {rect,poly}
 }
}
if(typeof module==='object'&&module.exports){module.exports={parse,CityCourtyards};return}
host.CityCourtyards=CityCourtyards
function CityCourtyards(k,load=fetch){
 const T=k.T||host.THREE
 const exclusions=Object.values(host.Landmarks||{}).filter(p=>p.maskTree)
 const stats={yards:0,panels:0,trees:0,triangles:0,active:0}
 const pending=new Set(),parked=new Set(),waiting=new Map()
 let read,dead=false,settled=false,version=0
 const ready=(!globalThis.DecompressionStream?Promise.resolve(false):load('data/courtyards.bin').then(async response=>{
   if(!response.ok)return false
   const raw=await response.arrayBuffer()
   if(new DataView(raw).getUint32(0)!==0x59524431)throw Error('Invalid YRD1 header')
   const stream=new Blob([raw.slice(4)]).stream().pipeThrough(new DecompressionStream('deflate'))
   read=parse(await new Response(stream).arrayBuffer())
   return true
 }).catch(e=>{console.warn('Garden layout unavailable',e.message);return false})).then(ok=>{
   if(!dead&&ok)for(const rec of pending)if(!rec.c.dead)draw(rec.c,rec.mesh,false)
   settled=true;pending.clear()
   return ok
 })
 function draw(c,mesh,merge){
   const layout=read(c.x,c.z)
   if(!layout)return
   const h=k.height||(()=>0)
   const P=[],N=[],UV=[],S=[],I=[],trees=[],spaces=[],deferred=[]
   // The generator already reserved these individual planting points
   // against all terrain cells, including neighbours still in flight.
   function unpaved(x,z){
     const h=k.world?.measure?.(x,z)
     return h===-.19||h===null
   }
   // Use the same landmark access corridors as the street canopy. These
   // additional planting points bypass the city's main tree tile pass.
   function plantable(x,z){
     if(!unpaved(x,z))return false
     for(const p of exclusions)if(p.maskTree(x,z))return false
     return true
   }
   // All height offsets are between the bare land and park layers.
   // Mapped roads, walks and other surveyed surfaces remain above them.
   // The city tax-lot polygons include a former slab across the
   // Rockefeller Center rink. Split the lot on the four wall planes,
   // emitting only the pavement left outside the sunken plaza.
   function aroundRink(ring,emit){
     const cut=(p,j)=>{
       const dx=p[0]+555.174803,dz=p[1]+4404.679306
       const u=dx*.99803208-dz*.06270541,v=dx*.06270541+dz*.99803208
       return j===0?u-16.975:j===1?46.675-u:j===2?v+25.945:13.885-v
     }
     for(let j=0;j<4&&ring.length>2;j++){
       let a=ring[ring.length-1],s=cut(a,j),out=[],inside=[]
       for(const b of ring){
         const t=cut(b,j)
         if((s<0)!==(t<0)){
           const g=s/(s-t),p=[a[0]+(b[0]-a[0])*g,a[1]+(b[1]-a[1])*g]
           inside.push(p);out.push(p)
         }
         ;(t<0?out:inside).push(b)
         a=b;s=t
       }
       if(out.length>2)emit(out)
       ring=inside
     }
   }
   function plate(ring,x,z,u,v,du,dv,y,kind){
     function emit(q){
       const first=S.length
       for(let [X,Z] of q){
                  // Sample the steep rail bank at the actual Float32 horizontal
         // positions. A millimetre of Z rounding matters on this slope.
         const rx=Math.fround(X),rz=Math.fround(Z)
         const Y=Z< -18224&&Z> -18320&&X> -2984&&X< -2442?h(rx,rz):h(X,Z)
         P.push(rx,Y+y,rz);N.push(0,1,0)
         UV.push(du+(X-x)*u+(Z-z)*v,dv+(Z-z)*u-(X-x)*v)
         S.push(kind)
       }
       for(let i=2;i<q.length;i++){
         const a=first,b=first+i-1,d=first+i
         const area=(P[3*b+2]-P[3*a+2])*(P[3*d]-P[3*a])-(P[3*b]-P[3*a])*(P[3*d+2]-P[3*a+2])
         if(area>.000001)I.push(a,b,d)
         else if(area<-.000001)I.push(a,d,b)
       }
     }
     if(c.x===-640&&c.z===-4480)aroundRink(ring,p=>h.polygon?h.polygon(p,emit):emit(p))
     // The 1221 parcel spans three terrain tiles. Its survey owner
     // is one cell west of the sunken public plaza on Sixth.
     else if(c.x===-960&&c.z===-4320&&host.Landmarks?.plaza1221?.terrain)
        host.Landmarks.plaza1221.terrain.cut(ring,p=>h.polygon?h.polygon(p,emit):emit(p))
     else if(h.polygon)h.polygon(ring,emit)
     else emit(ring)
   }
   function fence(r,a,b,length,dx,dz,height){
     const x=r.x+r.u*a-r.v*b,z=r.z+r.v*a+r.u*b
     const n=Math.ceil(length/2.34)
     const start=S.length
     for(let i=0;i<=n;i++){
       const s=length*i/n,X=x+s*dx,Z=z+s*dz,y=h(X,Z)-.196
       for(let t of [0,height]){
         P.push(X,y+t,Z);N.push(dz,0,-dx);UV.push(s+32*(r.seed%5),t);S.push(19)
       }
       if(!i)continue
       const m=start+2*i
       I.push(m-2,m-1,m,m,m-1,m+1,m,m-1,m-2,m+1,m-1,m)
     }
   }
   // A low clipped planting border inside the boundary, never a new
   // wall across the public walk. Round the crown and taper both ends.
   function hedge(r,side,end){
     const {x,z,u,v,w,seed}=r
     const n=Math.ceil(end/.79),start=S.length
     for(let j=0;j<=n;j++){
       const b=.28+j*end/n
       const wave=Math.sin(.53*seed+3.41*b)
       const a=side*(w*.5-.411)+.061*wave
       const R=.267+.045*wave,H=(.413+.109*(seed%4)+.083*wave)*(j>0&&j<n?1:.421)
       for(let i=0;i<5;i++){
         const arc=i*Math.PI*.25,A=a+R*Math.cos(arc),Y=Math.sin(arc)
         const X=x+u*A-v*b,Z=z+v*A+u*b
         P.push(X,h(X,Z)-.201+H*Y,Z)
         N.push(u*Math.cos(arc),Y,v*Math.cos(arc));UV.push(b,i*.245);S.push(20)
         if(!i||!j)continue
         const c=start+j*5+i
         I.push(c-6,c-5,c-1,c-1,c-5,c)
       }
     }
     const finish=start+n*5
     for(let i=2;i<=4;i++)I.push(start,start+i,start+i-1,finish,finish+i-1,finish+i)
   }
   for(const r of layout.rect){
     const {x,z,u,v,w,d,seed}=r
     const site=(a,b)=>[x+a*u-b*v,z+a*v+b*u]
     const t=w*.5
     let planted=false
     if(w>3.82&&d>4.33&&seed%5<3){
       const [X,Z]=site((seed&1?1:-1)*max(0,t-1.63),1.66+.69*(seed%5))
       if(plantable(X,Z)){
         trees.push([X,Z,.062+(seed%7)*.009,1,0]);planted=true
       }
     }
     // Pack width and treatment into the integer part of local UVs.
     // Modulo 32 recovers local metres. +V points toward the house.
     plate([site(-t,0),site(-t,d),site(t,d),site(t,0)],x,z,u,v,Math.round(w*10)*32+16,(seed+(planted?256:0))*32,-.182,14)
     if(seed%6!==1)fence(r,-t+.08,.016,d-.14,-v,u,.92+.093*(seed%7))
     if(seed%4===0)fence(r,-t+.11,.086,w-.22,u,v,1.12)
     if(seed%3&&w>3.6&&d>4.1)hedge(r,seed&1?1:-1,(d-.81)*(.48+.058*(seed%9)))
   }
   for(let {kind,rings,u,v} of layout.poly){
     if(kind===21){
       for(let grove of rings)for(let [X,Z] of grove){
         if(!plantable(X,Z))continue
         const seed=Math.abs((Math.round(20*X)*74767)^Math.round(20*Z))
         const R=2.65
         trees.push([X,Z,.117+(seed%14)*.013,[1,6,3,26][seed%4],0])
         plate([[X-R,Z-R],[X-R,Z+R],[X+R,Z+R],[X+R,Z-R]],X,Z,1,0,0,0,-.1828,21)
       }
       continue
     }
     const shape=rings.map(q=>q.map(([x,z])=>new T.Vector2(x,z)))
     const tris=T.ShapeUtils.triangulateShape(shape[0],shape.slice(1))
     const pts=shape.flat().map(p=>[p.x,p.y])
     let A=Infinity,B=Infinity,E=-Infinity,F=-Infinity
     for(let [x,z] of rings[0]){
       const a=x*u+z*v,b=z*u-x*v
       A=min(A,a);B=min(B,b);E=max(E,a);F=max(F,b)
     }
     const x=A*u-B*v,z=A*v+B*u
     // Candidate envelopes follow the same stripe pitch as cpSample.
     // Open aisles, parcel boundaries and islands remain clear.
     if(kind===18&&k.world?.measure){
       const site=(a,b)=>[x+u*a-v*b,z+v*a+u*b]
       const inside=(a,b)=>{
         const [X,Z]=site(a,b)
         if(!CityGeo.contains(rings[0],X,Z))return false
         for(let i=1;i<rings.length;i++)if(CityGeo.contains(rings[i],X,Z))return false
         return true
       }
       for(let t=0;t<F-B+2.53;t+=16.24)for(let d of [-1,1]){
         const b=t+2.529*d
         if(b<2.48||b>F-B-2.5)continue
         for(let a=2.625;a<E-A-1.36;a+=2.625){
           if(!inside(a,b))continue
           const [X,Z]=site(a,b)
           if(carFree(X,Z))continue
           const surface=k.world.measure(X,Z)
           if(surface!==null&&surface!==-.19)continue
           if(!inside(a-1.27,b-2.476)||!inside(a+1.27,b-2.476)||
              !inside(a-1.27,b+2.476)||!inside(a+1.27,b+2.476))continue
           const back=Math.sin(13.21*X+53.14*Z)<-.42
           const ry=Math.atan2(-v,u)+((d<0)!==back?Math.PI:0)
           const spot={x:X,z:Z,ry,width:2.625,depth:5.04}
           if(surface===null)deferred.push({spot,spaces,id:floor(X/160)+'_'+floor(Z/160)})
           else spaces.push(spot)
         }
       }
     }
     const y=kind===18?-.1765:-.1857
     for(let [a,b,d] of tris)plate([pts[a],pts[b],pts[d]],x,z,u,v,0,0,y,kind)
   }
   if(!I.length)return
   for(const rec of deferred){
     if(!waiting.has(rec.id))waiting.set(rec.id,new Set())
     waiting.get(rec.id).add(rec)
   }
   for(const q of spaces)parked.add(q)
   if(spaces.length)version++
   const sources=[['position',P,3],['normal',N,3],['uv',UV,2],['surface',S,1]]
   const base=mesh.geometry
   // Do not replace buffer attributes once the renderer may have
   // uploaded them. A late data arrival gets one sibling batch instead.
   if(merge){
     const offset=base.attributes.position.count
     // Append the small parcel overlay in one typed destination. Expanding
     // the existing street indices into ordinary JS numbers here used to
     // create a large temporary array even for one tiny sidewalk garden.
     const oldIndex=base.index.array
     let wide=false
     if(offset+S.length>65535){
       for(let i=0;i<I.length;i++)if(offset+I[i]>=65535){wide=true;break}
       if(!wide&&offset>65535)for(let i=0;i<oldIndex.length;i++)if(oldIndex[i]>=65535){wide=true;break}
     }
     const Index=wide?T.Uint32BufferAttribute:T.Uint16BufferAttribute
     const indices=new Index(oldIndex.length+I.length,1)
     indices.array.set(oldIndex)
     for(let i=0;i<I.length;i++)indices.array[oldIndex.length+i]=offset+I[i]
     for(let [name,arr,size] of sources){
       const old=base.attributes[name].array,out=new Float32Array(old.length+arr.length)
       out.set(old);out.set(arr,old.length)
       base.setAttribute(name,new T.BufferAttribute(out,size))
     }
     base.setIndex(indices);base.computeBoundingSphere()
   }else{
     const g=new T.BufferGeometry()
     for(let [name,arr,size] of sources)g.setAttribute(name,new T.Float32BufferAttribute(arr,size))
     g.setIndex(I);g.computeBoundingSphere()
     const panel=new T.Mesh(g,mesh.material)
     panel.name='Ground courtyards '+c.id;panel.receiveShadow=true;panel.matrixAutoUpdate=false;c.group.add(panel)
   }
   const forest=k.world?.motion?.t
   let grove
   if(trees.length&&forest?.tile){
     grove=new T.Group();grove.name='Courtyard planting'
     forest.tile(trees,grove,1)
     grove.position.y=-.178;c.group.add(grove)
   }
   const nr=layout.rect.length,np=layout.poly.filter(p=>p.kind!==21).length,nt=trees.length,count=I.length/3
   function account(sign){
     stats.yards+=sign*nr;stats.panels+=sign*np;stats.trees+=sign*nt
     stats.triangles+=sign*count;stats.active+=sign
   }
   account(1)
   function release(){
     base.removeEventListener('dispose',release)
     if(grove)forest.dispose(grove)
     for(const rec of deferred){
       const queue=waiting.get(rec.id)
       if(queue&&queue.delete(rec)&&!queue.size)waiting.delete(rec.id)
     }
     for(const q of spaces)parked.delete(q)
     if(spaces.length)version++
     account(-1)
   }
   base.addEventListener('dispose',release)
 }
 function add(c,mesh){
   if(!mesh||dead)return
   // A parking polygon may extend beyond its owner. Delay exposing
   // candidates in unloaded cells until they have a valid land height.
   if(waiting.has(c.id)){
     let changed=false
     for(const {spot,spaces} of waiting.get(c.id)){
       if(k.world.measure(spot.x,spot.z)!==-.19)continue
       spaces.push(spot);parked.add(spot);changed=true
     }
     waiting.delete(c.id)
     if(changed)version++
   }
   if(read)draw(c,mesh,true)
   else if(!settled)pending.add({c,mesh})
 }
 const api={add,ready,stats,parked,get version(){return version},dispose(){pending.clear();waiting.clear();parked.clear();version++;dead=true;read=null}}
 if(k.shared)k.shared.courtyards=api
 return api
}
})(globalThis)
