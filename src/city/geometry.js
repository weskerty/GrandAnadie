// Geometry in metre space. One indexed street mesh, one wall mesh and one roof
// mesh per 160 m survey cell. The nearest fronts get their own small batches.
;(()=>{
const {unit,closest,contains,bbox,zone}=CityGeo
const levels=[-.145,0,-.19,-.173,-.158,.007,-.135,.012,.017,.019,-.107,.014]
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
// Use exactly the same color for both streamed and skyline plates. The
// survey stores observed sRGB, with reliability in the high five bits.
// Uncertain shadows get less weight so they don't get shaded twice.
window.CityRoofTones=(buffer)=>{
 const fallback=[0x686762,0x898988,0x7a736a,0x9b9b96,0x5a5960,0xc4c2b9,0x958b81,0x8a8887]
 const view=buffer&&new DataView(buffer),lookup=new Map()
 if(view&&view.byteLength>=8&&view.getUint32(0)===0x52434631&&8+view.getUint32(4,true)*8===buffer.byteLength){
  for(let i=8;i<buffer.byteLength;i+=8){
    if((view.getUint8(i+7)>>3)>=10)lookup.set(view.getUint32(i,true),i+4)
  }
 }
 const cursor=new THREE.Color()
 return {count:lookup.size,get(color,bin,index){
   color.setHex(fallback[index&7])
   const i=lookup.get(+bin)
   if(!i)return color
   const r=view.getUint8(i),g=view.getUint8(i+1),b=view.getUint8(i+2),q=view.getUint8(i+3)>>3
   const recovery=Math.max(0,128-(r*.25+g*.66+b*.09))*.21
   cursor.setRGB((r+recovery)/255,(g+recovery)/255,(b+recovery*.86)/255,THREE.SRGBColorSpace)
   return color.lerp(cursor,Math.min(.965,.28+(q-10)*.051))
 }}
}
const V=(x,z)=>new THREE.Vector2(x,z)
const pairs=arr=>{const a=[];for(let i=0;i<arr.length;i+=2)a.push([arr[i]*.01,arr[i+1]*.01]);return a}
function faces(P){let g=0;for(let j=P.length-1,i=0;i<P.length;j=i++)g+=P[j][0]*P[i][1]-P[i][0]*P[j][1];return g}
function drawMesh(k,node,name,material,arrays,indices,cast){
 if(!indices.length)return null
 const g=new THREE.BufferGeometry()
 for(let [field,n,a] of arrays)g.setAttribute(field,new THREE.Float32BufferAttribute(a,n))
 // All indices are local. Preserve the same primitive-restart boundary
 // that Three.js uses for a Uint16 element array.
 const wide=g.attributes.position.count>=65536&&indices.some(v=>v>=65535)
 g.setIndex(wide?new THREE.Uint32BufferAttribute(indices,1):new THREE.Uint16BufferAttribute(indices,1))
 g.boundingSphere=groundSphere(g.attributes.position.array)
 if(!Number.isFinite(g.boundingSphere.radius))throw Error('Non-finite '+name)
 const o=new THREE.Mesh(g,material);o.matrixAutoUpdate=false;o.name=name;o.castShadow=cast;o.receiveShadow=true;node.add(o)
 return o
}
// The relief clips each street triangle into several faces. Keep just one
// bounded set of typed work arrays between tiles. Curb cuts can read these
// directly before upload, so only the surviving attributes need a copy.
let groundWork
// The uploaded ground positions are packed Float32 triples with no morphs
// or interleaving. Match BufferGeometry.computeBoundingSphere using these
// exact values without two sets of per-component accessor calls.
function groundSphere(p){
 let l=Infinity,b=Infinity,u=Infinity,r=-Infinity,t=-Infinity,v=-Infinity
 for(let i=0;i<p.length;i+=3){
   l=Math.min(l,p[i]);r=Math.max(r,p[i])
   b=Math.min(b,p[i+1]);t=Math.max(t,p[i+1])
   u=Math.min(u,p[i+2]);v=Math.max(v,p[i+2])
 }
 const x=(l+r)*.5,y=(b+t)*.5,z=(u+v)*.5
 let rr=0
 for(let i=0;i<p.length;i+=3){
   const dx=p[i]-x,dy=p[i+1]-y,dz=p[i+2]-z
   rr=Math.max(rr,dx*dx+dy*dy+dz*dz)
 }
 return new THREE.Sphere(new THREE.Vector3(x,y,z),Math.sqrt(rr))
}
function groundBatch(k,c,assets){
 groundSteps(k,c,assets,false).next()
}
// Each suspended job holds its own work pages until final upload.
// Never yield between exposing the mesh to the tile and detaching
// the surviving attributes from those pages.
function* groundSteps(k,c,assets,sliced=true){
 let started=sliced?performance.now():0
 assets.road.userData.prepareGround?.(c)
 let {p,n,uv,srf,idx}=groundWork||{},verts=0,items=0
 groundWork=null
 function grow(src,size){
   const out=new Float32Array(size)
   if(src)out.set(src)
   return out
 }
 function reserve(count){
   p=grow(p,3*count);n=grow(n,3*count);uv=grow(uv,2*count);srf=grow(srf,count)
 }
 if(!srf){reserve(4096);idx=new Uint32Array(8192)}
 const h=k.height||(()=>0)
 function vertex(x,y,z,nx,ny,nz,s){
   if(verts===srf.length)reserve(verts*2)
   const i=verts*3,j=verts*2
   p[i]=x;p[i+1]=y;p[i+2]=z
   n[i]=nx;n[i+1]=ny;n[i+2]=nz
   // Concrete walking aprons outside the planted strip on Broadway.
   // Keep the raised island's surveyed relief and curb exactly intact.
   if(s===8&&window.CityCrownLayout?.malls?.paved(x,z))s=11
   uv[j]=x;uv[j+1]=z;srf[verts++]=s
 }
 function tri(a,b,c){
   if(items+3>idx.length){
     const out=new Uint32Array(idx.length*2)
     out.set(idx);idx=out
   }
   idx[items++]=a;idx[items++]=b;idx[items++]=c
 }
 function skirt(i){
   tri(i,i+1,i+2);tri(i+1,i+3,i+2);tri(i+2,i+1,i);tri(i+2,i+3,i+1)
 }
 const {x,z}=c
 const corridor=(x===640&&z===-160&&h.polygon&&k.subTrain?.opening)||window.CityTransverse?.terrain?.(k,c)||window.CityNorthWoods?.terrain?.(k,c)||
   window.CitySouthArches?.terrain?.(k,c)||
   (x===-800&&(z===-4480||z===-4320)&&h.polygon&&window.Landmarks?.plaza1221?.terrain)
 const relief=corridor||h.polygon&&!h.flat(x,z)
 const inland=k.ponds,streamGrid=!corridor&&h.triangles?.(x,z)
 if(relief){
  // Preserve the whole street profile, including sub-centimetre inlays.
  for(let [s,points,I,S] of c.data.g||[]){
   if(sliced&&performance.now()-started>=.92){yield;started=performance.now()}
   if(s===6&&inland){
     if(corridor?.water)corridor.water(points,I,levels[s],inland)
     else inland.tile(c,points,I,levels[s])
     continue
   }
   const y=levels[s],p2=[]
   for(let i=0;i<points.length;i+=2)p2.push([x+points[i]*.01,z+points[i+1]*.01])
   function piece(X,Z,U,V,W,Q){
     const Y=h(X,Z),B=h(U,V),D=h(W,Q),by=B-Y,dy=D-Y
     const u=U-X,v=V-Z,w=W-X,q=Q-Z
     let nx=by*q-v*dy,ny=v*w-u*q,nz=u*dy-w*by
     if(ny<=1e-8)return false
     const length=Math.sqrt(nx*nx+ny*ny+nz*nz)
     nx/=length;ny/=length;nz/=length
     const start=verts
     vertex(X,Y+y,Z,nx,ny,nz,s)
     vertex(U,B+y,V,nx,ny,nz,s)
     vertex(W,D+y,Q,nx,ny,nz,s)
     tri(start,start+1,start+2)
     return true
   }
   function draw(poly){
     if(poly.length<3||!piece(poly[0][0],poly[0][1],poly[1][0],poly[1][1],poly[2][0],poly[2][1]))return
     const start=verts-3
     for(let i=3;i<poly.length;i++){
       const tx=poly[i][0],tz=poly[i][1],k=start*3
       vertex(tx,h(tx,tz)+y,tz,n[k],n[k+1],n[k+2],s)
       tri(start,verts-2,verts-1)
     }
   }
   function stream(poly,len){
     if(!piece(poly[0],poly[1],poly[2],poly[3],poly[4],poly[5]))return
     const start=verts-3
     for(let i=6;i<len;i+=2){
       const tx=poly[i],tz=poly[i+1],k=start*3
       vertex(tx,h(tx,tz)+y,tz,n[k],n[k+1],n[k+2],s)
       tri(start,verts-2,verts-1)
     }
   }
   // Central Garden has a below-grade swimming pool in two of the
   // base layers. All other layers keep the standard relief mesh.
   const cut=x===-640&&z===-5600&&(s===2||s===3)&&window.Landmarks?.seaLions?.carve
   // Inscope's approach and the sea lion pool occupy the same tile.
   const land=cut?poly=>cut(poly,draw):draw
   const submit=corridor?poly=>corridor.cut(poly,land):land
   if(streamGrid&&submit===draw)streamGrid(points,I,stream)
   else for(let i=0;i<I.length;i+=3)h.polygon([p2[I[i]],p2[I[i+1]],p2[I[i+2]]],submit)
   function edge(a,b){
    const [ax,az]=a,[bx,bz]=b,ay=h(ax,az)+y,by=h(bx,bz)+y
    const vx=ax-bx,vz=az-bz,len=Math.sqrt(vx*vx+vz*vz)||1,nx=(bz-az)/len,nz=(ax-bx)/len,jj=verts
    const bottomA=s===2?-1.6:ay-.245,bottomB=s===2?-1.6:by-.245
    vertex(ax,ay,az,nx,0,nz,11);vertex(bx,by,bz,nx,0,nz,11)
    vertex(ax,bottomA,az,nx,0,nz,11);vertex(bx,bottomB,bz,nx,0,nz,11)
    skirt(jj)
   }
   const line=corridor?(a,b)=>corridor.edge(a,b,edge):edge
   for(let j=0;j<S.length;j+=2)h.line(p2[S[j]],p2[S[j+1]],line)
  }
 }else for(let [s,points,I,S] of c.data.g||[]){
  if(sliced&&performance.now()-started>=.92){yield;started=performance.now()}
  if(s===6&&inland){inland.tile(c,points,I,levels[s]);continue}
  const shift=verts,y=levels[s]
  for(let i=0;i<points.length;i+=2){
   const X=x+points[i]*.01,Z=z+points[i+1]*.01
   vertex(X,h(X,Z)+y,Z,0,1,0,s)
  }
  for(let i=0;i<I.length;i+=3)tri(I[i]+shift,I[i+1]+shift,I[i+2]+shift)
  for(let j=0;j<S.length;j+=2){
   // Recover the original doubles for normals along short curb chords.
   const i=S[j]*2,b=S[j+1]*2
   const ax=x+points[i]*.01,az=z+points[i+1]*.01,bx=x+points[b]*.01,bz=z+points[b+1]*.01
   const ay=h(ax,az)+y,by=h(bx,bz)+y,len=Math.hypot(ax-bx,az-bz)||1
   const nx=(bz-az)/len,nz=(ax-bx)/len,off=s===2?Math.max(3,ay+2,by+2):.24,jj=verts
   vertex(ax,ay,az,nx,0,nz,11);vertex(bx,by,bz,nx,0,nz,11)
   vertex(ax,ay-off,az,nx,0,nz,11);vertex(bx,by-off,bz,nx,0,nz,11)
   skirt(jj)
  }
 }
 if(corridor){
   const extra=[]
   corridor.append(vertex,extra,()=>verts)
   for(let i=0;i<extra.length;i+=3)tri(extra[i],extra[i+1],extra[i+2])
 }
 if(sliced&&performance.now()-started>=.48){yield;started=performance.now()}
 const fields=[['position',3,p],['normal',3,n],['uv',2,uv],['surface',1,srf]]
 let g
 if(items){
   g=new THREE.BufferGeometry()
   for(const [key,size,data] of fields)g.setAttribute(key,new THREE.BufferAttribute(data.subarray(0,verts*size),size))
   g.setIndex(new THREE.BufferAttribute(idx.subarray(0,items),1))
   g.boundingSphere=groundSphere(g.attributes.position.array)
   if(!Number.isFinite(g.boundingSphere.radius))throw Error('Non-finite Ground '+c.id)
   if(sliced&&assets.road.userData.prepareCuts)yield* assets.road.userData.prepareCuts(c,g,started)
   const o=new THREE.Mesh(g,assets.road)
   o.matrixAutoUpdate=false;o.name='Ground '+c.id;o.receiveShadow=true;c.group.add(o)
 }
 assets.road.userData.curbs?.(c,h)
 if(g){
   // The curb, median and courtyard passes may already have
   // replaced the complete buffers. No retained tile may alias the work area.
   for(const [key,,data] of fields){
     const a=g.attributes[key]
     if(a?.array.buffer===data.buffer)a.array=a.array.slice()
   }
   const a=g.index
   if(a?.array.buffer===idx.buffer)a.array=verts>65535?a.array.slice():new Uint16Array(a.array)
 }
 if(srf.length<=65536&&idx.length<=131072)groundWork={p,n,uv,srf,idx}
}
// Narrow phase shared by sidewalk decoration, walking and traffic. The
// survey stays authoritative, the grid only limits candidate triangles.
// Coordinates are centimetres inside a 160 m tile. Retire with its g array.
const spatial=new WeakMap()
function surfaceGrid(data){
 if(!data?.length)return ()=>-1
 let lookup=spatial.get(data)
 if(lookup)return lookup
 const {max,min,floor}=Math,slot=x=>min(7,max(0,floor(x*.0005)))
 const cells=Array.from({length:64},()=>[])
 for(const [s,p,I] of data){
   const layers=[]
   for(let j=0;j<I.length;j+=3){
     const a=I[j],b=I[j+1],c=I[j+2]
     const ax=p[2*a],bx=p[2*b],cx=p[2*c],az=p[2*a+1],bz=p[2*b+1],cz=p[2*c+1]
     const area=Math.abs((bx-ax)*(cz-az)-(bz-az)*(cx-ax))
     // at() accepts .015 cm² outside each edge. Nearly collinear
     // survey triangles may need more than a fixed epsilon at a corner.
     const pad=.033*(max(ax,bx,cx,az,bz,cz)-min(ax,bx,cx,az,bz,cz)+1)/(area||.00001)
     const left=slot(min(ax,bx,cx)-pad),right=slot(max(ax,bx,cx)+pad)
     const top=slot(min(az,bz,cz)-pad),bottom=slot(max(az,bz,cz)+pad)
     for(let z=top;z<=bottom;z++)for(let x=left;x<=right;x++){
       const n=x+z*8
       if(!layers[n])cells[n].push([s,p,layers[n]=[]])
       layers[n].push(a,b,c)
     }
   }
 }
 lookup=(x,z)=>at(cells[slot(x)+slot(z)*8],x,z)
 spatial.set(data,lookup)
 return lookup
}
function at(data,x,z){
 let highest=-1
 for(let [s,p,i] of data||[]){
  let y=levels[s];if(highest>=y)continue
  for(let j=0;j<i.length;j+=3){
    let a=2*i[j],b=2*i[j+1],c=2*i[j+2]
    if((p[b]-p[a])*(z-p[a+1])>(p[b+1]-p[a+1])*(x-p[a])+.015)continue
    if((p[c]-p[b])*(z-p[b+1])>(p[c+1]-p[b+1])*(x-p[b])+.015)continue
    if((p[a]-p[c])*(z-p[c+1])>(p[a+1]-p[c+1])*(x-p[c])+.015)continue
    highest=y;break
  }
 }
 return highest
}
// Reuse flat scratch pages for the streamed walls. A building with one
// doorway can need five separate panels on the same edge. Size the pages
// by emitted panels, not by the number of lots in the input cell. Every
// GPU buffer receives its own exact-length copy before the next tile.
let elevations=null
function reserveWalls(count,old){
 if(old&&count<=old.limit)return old
 const limit=1<<Math.ceil(Math.log2(Math.max(256,count)))
 const pages={limit}
 for(const [key,width] of [['P',12],['N',12],['UV',8],['pr',16],['st',16]]){
   const p=pages[key]=new Float32Array(width*limit)
   if(old)p.set(old[key])
 }
 const indices=pages.I=limit>=16384?new Uint32Array(6*limit):new Uint16Array(6*limit)
 for(let panel=0;panel<limit;panel++){
   const i=panel*6,v=panel*4
   indices[i]=v;indices[i+1]=v+1;indices[i+2]=v+2
   indices[i+3]=v;indices[i+4]=v+2;indices[i+5]=v+3
 }
 return pages
}
function addWall(slot,x,z,X,Z,lo,hi,floor,start,end,nx,nz,type,width,rise,levels,seed,sheet,front,head){
 if(slot>=elevations.limit)elevations=reserveWalls(slot+1,elevations)
 const {P,N,UV,pr,st}=elevations
 let p=slot*12,v=slot*8,t=slot*16
 P[p]=x;P[p+1]=lo;P[p+2]=z;P[p+3]=X;P[p+4]=lo;P[p+5]=Z
 P[p+6]=X;P[p+7]=hi;P[p+8]=Z;P[p+9]=x;P[p+10]=hi;P[p+11]=z
 UV[v]=start;UV[v+1]=lo-floor;UV[v+2]=end;UV[v+3]=lo-floor
 UV[v+4]=end;UV[v+5]=hi-floor;UV[v+6]=start;UV[v+7]=hi-floor
 for(let j=0;j<4;j++,p+=3,t+=4){
   N[p]=nx;N[p+1]=0;N[p+2]=nz
   pr[t]=type;pr[t+1]=width;pr[t+2]=rise;pr[t+3]=levels
   st[t]=seed;st[t+1]=sheet;st[t+2]=front;st[t+3]=head
 }
}
// Triangles and convex quadrilaterals have the same ear order in every
// cell. Keep their exact winding. The general roof path retains the native
// triangulator for courtyards, concavities and degenerate rings.
const threeCCW=[[1,2,0]],threeCW=[[1,0,2]]
const fourCCW=[[2,3,0],[0,1,2]],fourCW=[[1,0,3],[3,2,1]]
function corner(a,b,c){
 return (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])
}
function simpleCap(p){
 if(p.length!==3&&p.length!==4)return null
 const [a,b,c,d]=p,sign=corner(a,b,c)
 if(Math.abs(sign)<1e-6)return null
 if(p.length===3)return sign>0?threeCCW:threeCW
 if(sign*corner(b,c,d)>1e-6&&sign*corner(c,d,a)>1e-6&&sign*corner(d,a,b)>1e-6)return sign>0?fourCCW:fourCW
 return null
}
let plates
function reserveCaps(n,count,old){
 if(old&&n<=old.limit&&count<=old.index.length)return old
 const limit=1<<Math.ceil(Math.log2(Math.max(512,n,old?.limit||0)))
 const cap={limit}
 for(const [key,width] of [['p',3],['normal',3],['uv',2],['color',3],['index',0]]){
    const v=cap[key]=width?new Float32Array(limit*width):new Uint32Array(Math.max(limit*3,count,old?.index.length||0))
    if(old)v.set(old[key])
 }
 return cap
}
function buildings(k,c,assets,skip,streets){
 if(!elevations)elevations=reserveWalls(256)
 let panels=0
 const color=new THREE.Color()
 const height=k.height||(()=>0),region=c.near=new Map()
 c.lots=[]
 let tops=0,cornerIndex=0
 if(!plates)plates=reserveCaps(512,0)
 function cap(rings,y,seed,bin){
   let n=0,shape=null
   let tris=rings.length===1?simpleCap(rings[0]):null
   if(tris)n=rings[0].length
   else{
     shape=rings.map(poly=>poly.map(a=>V(a[0],a[1])))
     tris=THREE.ShapeUtils.triangulateShape(shape[0],shape.slice(1))
     for(let i=0;i<shape.length;i++)n+=shape[i].length
   }
   plates=reserveCaps(tops+n,cornerIndex+3*tris.length,plates)
   const {p,normal,uv,color:tint,index}=plates
   k.roofTones.get(color,bin,seed)
   const offset=tops
   for(let i=0;i<rings.length;i++){
     const ring=rings[i],n=shape?shape[i].length:ring.length
     // The general triangulator drops a duplicated closing point.
     for(let j=0;j<n;j++){
       const v=ring[j],a=tops*3,b=tops*2
       p[a]=v[0];p[a+1]=y;p[a+2]=v[1]
       normal[a+1]=1;uv[b]=v[0];uv[b+1]=v[1]
       tint[a]=color.r;tint[a+1]=color.g;tint[a+2]=color.b
       tops++
     }
   }
   for(const f of tris){
     index[cornerIndex++]=f[2]+offset
     index[cornerIndex++]=f[1]+offset
     index[cornerIndex++]=f[0]+offset
   }
 }
 for(const row of c.data.b||[]){
  const [bin,raw,schedule,rawVariant,year,floors,store,landuse,kind,address,contour,sides,voids,style,mat]=row,id=String(bin)
  if(skip.has(id)){window.WallSouth?.fronts(k,row,region,streets);continue}
  const skin=window.CityEnvelopes?.get(+bin),type=skin?.[0]??schedule
  const variant=skin&&type!==7?skin[1]:window.CityStyle?.palette(bin,type,rawVariant)??rawVariant
  const sheet=skin?.[1]??variant
  let shape=pairs(contour),holes=voids.map(pairs),H=raw*.01,ground=store*.01,seed=bin%65536
  let [x0,z0,x1,z1]=bbox(shape),cx=(x0+x1)*.5,cz=(z0+z1)*.5
  let clearance=window.HighLineClearance?.[id]||0,base=height(cx,cz),lot={id,clearance,address,shape,holes,x0,z0,x1,z1,base,h:H,year,type,mat}
  c.lots.push(lot)
  const short=Math.min(x1-x0,z1-z0)
  // Preliminary massing of tall towers. Replace inferred steps with roof
  // survey plates where present. No steps on slim towers or courtyard plans.
  let tier=H>52&&short>25&&floors>12&&!holes.length&&(type===4||type===7||type===6||type===5)
  if(tier&&!contains(shape,cx,cz))tier=false
  const survey=row[16],stages=[]
  const setbacks=tier?(type===4?[[.345,.84],[.58,.7],[.79,.57],[.955,.42]]:type===7?[[.204,.72]]:[[.226,.82],[.906,.72]]):[]
  if(survey?.length){
    const maxH=Math.max(...survey.map(p=>p[0]))*.01,minY=Math.min(...survey.map(p=>p[0]))*.01
    lot.h=maxH
    const floorAt=y=>Math.max(1,Math.round((y-ground)/Math.max(1,maxH-ground)*(floors-1)+1))
    stages.push({a:0,b:minY,rings:[shape,...holes],count:floorAt(minY)})
    for(const [e,p,hole,start] of survey){
     if(e<=minY*100+.1||!start)continue
     stages.push({a:start*.01,b:e*.01,rings:[pairs(p),...hole.map(pairs)],count:Math.max(1,floorAt(e*.01)-floorAt(start*.01))})
    }
  }else{
   let start=0,lastFloor=0
   for(let i=0;i<=setbacks.length;i++){
    let f=i===setbacks.length?floors:clamp(Math.round(floors*setbacks[i][0]),lastFloor+1,floors-1)
    if(f<=lastFloor)continue
    const top=i===setbacks.length?H:ground+(H-ground)*(f-1)/Math.max(1,floors-1)
    const ratio=i?setbacks[i-1][1]:1
    stages.push({a:start,b:top,rings:i?[shape.map(([x,z])=>[cx+(x-cx)*ratio,cz+(z-cz)*ratio])]:[shape,...holes],count:f-lastFloor})
    start=top;lastFloor=f
   }
  }
  const decorative=type!==4&&type!==6&&type!==7
  const streetMatch=(x,z,nx,nz,w)=>{
   let best=2.25,street=-1
   for(let s=0;s<sides.length;s++){
    if(sides[s]<0)continue
    let a=shape[s],d=shape[(s+1)%shape.length]
    const u=d[0]-a[0],v=d[1]-a[1],L=Math.hypot(u,v)
    if(L<1.6||(-v*nx+u*nz)<L*.987)continue
    const t=((x-a[0])*u+(z-a[1])*v)/L
    if(t< -w*.25||t>L+w*.25)continue
    const dist=Math.abs((x-a[0])*nx+(z-a[1])*nz)
    if(dist<best){best=dist;street=sides[s]}
   }
   return street
  }
  function continuesAt(end,x,z,nx,nz,w){
    if(end>=lot.h-.2)return false
    for(let section of stages){
     if(Math.abs(section.a-end)>.11)continue
     const outer=section.rings[0]
     for(let i=0;i<outer.length;i++){
      const [a,b]=outer[i],[c,d]=outer[(i+1)%outer.length]
      if(Math.abs((a-x)*nx+(b-z)*nz)>.45||Math.abs((c-x)*nx+(d-z)*nz)>.45)continue
      const left=(a-x)*nz-(b-z)*nx,right=(c-x)*nz-(d-z)*nx
      if(Math.min(w*.5,right)-Math.max(-w*.5,left)>w*.4)return true
     }
    }
    return false
  }
  if(window.Downtown?.binsSet.has(id))window.Downtown.profile(k,c,lot,row,stages)
  let roofArea=0
  for(let j=0;j<stages.length;j++){
   let {a:lastY,b:endY,count:endFloor,rings}=stages[j]
   if(endY<=clearance+.01)continue
   lastY=Math.max(lastY,clearance)
   let h=endY-lastY,gh=j?h/endFloor:Math.min(ground,h)
   if(h<.1)continue
   let size=Math.abs(faces(rings[0]))
   if(Math.abs(endY-lot.h)<.02&&size>roofArea){
     lot.roof=rings[0];lot.roofHoles=rings.slice(1);roofArea=size
   }
   // Walk the footprint once. Even a short return around a projecting
   // bay advances the column number. Count from the same original edge
   // for every piece of a door cutout. Start each setback on its own
   // storey, taking the same proportion as the survey's floor count.
   let perimeter=0
   const level=j?Math.max(0,Math.round((lastY-ground)*(floors-1)/Math.max(1,lot.h-ground))):0
   for(let r=0;r<rings.length;r++){
    let ring=rings[r]
    if(r>0&&faces(ring)<0)ring.reverse()
    for(let i=0;i<ring.length;i++){
     let [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length],dx=X-x,dz=Z-z,w=Math.hypot(dx,dz)
     if(w<.025)continue
     const column=perimeter&1023
     perimeter+=Math.ceil(w/1.26)
     const nx=-dz/w,nz=dx/w
     const bx=(x+X)*.5,bz=(z+Z)*.5,top=base+endY
     const secondary=j>0||clearance>0
     const flag=r?-1:!secondary?sides[i]:
       lastY<25&&w>(decorative?2:3)&&h>2.06&&(decorative||window.CityOffices?.podium)?streetMatch(bx,bz,nx,nz,w):-1
     const front=flag>=0?2:flag===-1?1:0
     const atGrade=!j&&!clearance
     let floor=base+lastY,bottom=floor,head=secondary?0:gh,count=secondary?clamp(endFloor,Math.max(1,Math.round(h/4.8)),Math.max(1,Math.floor(h/2.4)))+1:endFloor
     if(atGrade){
       const curb=height(bx+nx*.22,bz+nz*.22)
       bottom=Math.min(base-.35,height(x,z)-.27,height(X,Z)-.27,curb-.29)
       for(let s=8;s<w;s+=8)bottom=Math.min(bottom,height(x+dx*s/w,z+dz*s/w)-.27)
       if(front===2){
         // Take up grade in the street storey so upper sills meet at corners.
         // Hillsides may expose an extra basement or bury an entire floor.
         floor=Math.min(curb,top-.75)
         const story=clamp((h-gh)/Math.max(1,count-1),2.55,4.92)
         head=base+gh-floor
         while(head<2.68&&count>1){count--;head+=story}
         while(head>6.15&&head>story+2.7){count++;head-=story}
         head=clamp(head,Math.min(2.6,top-floor),top-floor)
       }
     }
     const rise=top-floor
     // The 0..31 palette index has 19 fractional bits in a Float32.
     // Keep the integer from rounding up and carry an exact 10-bit
     // column and signed storey offset in the remaining 18 bits.
     const storey=level+(atGrade?endFloor-count:0)
     const keyed=sheet+(column+1024*(storey&255))/524288
     const gate=bin===1012249&&atGrade&&window.CityTribecaPiers?.gate?.(lot,x,z,X,Z,w)
     const room=!gate&&!r&&atGrade&&front===2&&rise>2.27&&k.portals?.face(id,bx,bz,w,floor,rise)
     if(room||gate){
       const L=gate?gate[0]:w*.5+room.offset-room.w*.5+.012,R=gate?gate[1]:L+room.w-.024
       const lintel=gate?gate[2]:room.y+room.head-.018
       // Keep UVs and normals continuous along the entire edge. Only the
       // middle panel changes visibility when the shop fittings arrive.
       function panel(left,right,lo,hi){
         const px=x+nz*left,pz=z-nx*left,qx=x+nz*right,qz=z-nx*right
         addWall(panels++,px,pz,qx,qz,lo,hi,floor,left,right,nx,nz,type,w,rise,count,seed,keyed,front,head)
       }
       panel(0,L,bottom,top);panel(R,w,bottom,top)
       if(room){
         const sill=room.y-.015
         panel(L,R,bottom,sill);panel(L,R,lintel,top)
         panel(L,R,sill,lintel)
         lot.room=room
       }else panel(L,R,lintel,top)
     }else{
       addWall(panels++,x,z,X,Z,bottom,top,floor,0,w,nx,nz,type,w,rise,count,seed,keyed,front,head)
     }
     if(!gate&&!r&&front===2&&w>1.6&&rise>2.27){
       const index=Math.floor(bx/48)+'_'+Math.floor(bz/48)
       let row=region.get(index)
       if(!row)region.set(index,row={x:Math.floor(bx/48)*48+24,z:Math.floor(bz/48)*48+24,l:[],group:null})
       if(room){
         const end=panels*6
         ;(row.cutouts??=[]).push({p:room,off:end-6,closed:Array.from(elevations.I.subarray(end-6,end))})
       }
       row.l.push({id,room,x:bx,z:bz,ry:Math.atan2(-dz,dx),w,base:floor,seed,variant,column,storey,h:rise,floors:count,ground:head,upperOnly:secondary,skipCrown:continuesAt(endY,bx,bz,nx,nz,w),landuse,kind,address,street:streets[flag]||'',type,year,style,mat,front,side:1})
     }
    }
   }
   cap(rings,base+endY,seed+j,bin)
   if(clearance&&lastY===clearance){
    const start=cornerIndex,at=tops
    cap(rings,base+clearance,seed,0)
    const {index,normal}=plates
    for(let m=start;m<cornerIndex;m+=3){const tmp=index[m];index[m]=index[m+2];index[m+2]=tmp}
    for(let m=at;m<tops;m++)normal[m*3+1]=-1
   }

  }
 }
 window.Downtown?.finish(k,c)
 const {P,N,UV,pr,st,I}=elevations
 const wall=drawMesh(k,c.group,'Wall elevations '+c.id,assets.walls,[
   ['position',3,P.subarray(0,panels*12)],['normal',3,N.subarray(0,panels*12)],['uv',2,UV.subarray(0,panels*8)],
   ['profile',4,pr.subarray(0,panels*16)],['style',4,st.subarray(0,panels*16)]],I.subarray(0,panels*6),true)
 if(elevations.limit>16384)elevations=null
 if(wall&&k.portals)for(const row of region.values())if(row.cutouts){
   const idx=wall.geometry.index
   idx.setUsage(k.T.DynamicDrawUsage)
   for(const r of row.cutouts)r.index=idx
 }
 const {p,normal,uv,color:tint,index}=plates
 drawMesh(k,c.group,'Rooftops '+c.id,assets.roof,[
   ['position',3,p.subarray(0,tops*3)],['normal',3,normal.subarray(0,tops*3)],
   ['uv',2,uv.subarray(0,tops*2)],['color',3,tint.subarray(0,tops*3)]],index.subarray(0,cornerIndex),true)
 if(plates.limit>32768)plates=null
}
function detail(k,row){
 const group=k.inGroup('Street fronts',()=>{
  for(let b of row.l){
    k.group(0,b.base,0,0,()=>{
     if(b.wallSouth&&window.WallSouth?.street(k,b))return
     if(!b.wallSouth&&window.WallSouth?.enrich(k,b))return
     if(!b.upperOnly)CityShops(k,b)
     if(b.type===4||b.type===6||b.type===7)CityOffices(k,b)
     else CityUpper(k,b)
     window.HamiltonHeights?.(k,b)
     window.WashingtonHeights?.(k,b)
    })
    if(b.room)k.portals.build(b)
  }
 })
 k.portals?.switchRow(row,true)
 row.group=group
 return group
}
window.CityGeometry={at,surfaceGrid,groundBatch,groundSteps,buildings,detail}
})()
