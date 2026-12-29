'use strict'
window.parts={}
function makeKit(T,scene,buildings){
 const blocks=[],animations=[],mats=new Map(),unit=new T.BoxGeometry(),planeG=new T.PlaneGeometry(),ball=new T.SphereGeometry(1,10,7),cyl=new Map()
 const V=T.Vector3,M=T.Matrix4
 let frame=new M(),batch=new Map()
 const k={T,scene,buildings,shared:{},rooms:[],parent:scene,blocks,animations,block:(x,z,r)=>blocks.push([x,z,r]),animate:fn=>animations.push(fn)}
 k.frame=()=>frame
 k.rng=seed=>{let s=seed>>>0;return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
 // Procedural scans which read pixels must stay on the CPU. Reading a
 // GPU canvas mid-frame can stall until every queued shadow draw is done.
 k.tex=(w,h,draw,readback=false)=>{
   const c=document.createElement('canvas')
   c.width=w;c.height=h
   // After the first frame the WebGL queue is busy with the live scene.
   // Rasterize new shop signs and stonework on the CPU, so Chrome need
   // not flush a backlog of Canvas2D work on the same GPU queue.
   const cpu=readback===true||k.streamPaint
   draw(c.getContext('2d',cpu?{willReadFrequently:true}:undefined),w,h)
   const t=new T.CanvasTexture(c)
   t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
   if(cpu&&k.pageStore)k.pageStore.track(t)
   return t
 }
 k.mat=(color,roughness=.78,metalness=0)=>{const name=[color,roughness,metalness].join('/');if(!mats.has(name))mats.set(name,new T.MeshStandardMaterial({color,roughness,metalness}));return mats.get(name)}
 k.finish=s=>k.mat(({glass:0x32434a,redbrick:0x904d38,buffbrick:0xbc9a71,iron:0x484c49,charcoal:0x27292a,concrete:0xaba49a,limestone:0xe4ddce,cream:0xd6c9b1,white:0xe2ded7,slate:0x4c5259,copper:0x77523f})[s]||0x938578)
 const colorMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),color=new T.Color(),vec=new V(),normalMat=new T.Matrix3(),transform=new M(),local=new M(),q=new T.Quaternion(),eul=new T.Euler(),scale=new V(),origin=new V(),up=new V(0,1,0)
 // Keep logarithmic depth within the covered part of a slender
 // triangle at the horizon. main.js also applies this to terrain.
 colorMat.defines={...colorMat.defines,TERRAIN_DEPTH:1}
 k.pigments=colorMat
 // Reuse typed scratch pages across flushes. Live GPU geometries only
 // retain their exact ranges, never the high water mark of a previous row.
 // The pool is bounded even while flying through many different districts.
 const pages=new Map()
 let pooled=0
 const poolSize=16777216
 function put(a){
    if(!a||pooled+a.byteLength>poolSize||a.byteLength>2097152)return
    let bin=pages.get(a.length)
    if(!bin)pages.set(a.length,bin=[])
    if(bin.length>=32)return
    bin.push(a);pooled+=a.byteLength
 }
 function sizePage(a,n,used){
   if(a&&a.length>=n)return a
   const size=1<<(32-Math.clz32(Math.max(63,n-1)))
   let b=pages.get(size)?.pop()
   if(!b)b=new Float32Array(size)
   else pooled-=b.byteLength
   if(a){b.set(a.subarray(0,used));put(a)}
   return b
 }
 function grow(b,next,indices){
   if(b.capacity<next){
     const n=b.nv
     b.p=sizePage(b.p,next*3,n*3)
     b.n=sizePage(b.n,next*3,n*3)
     if(b.paint)b.c=sizePage(b.c,next*3,n*3)
     b.u=sizePage(b.u,next*b.stride,n*b.stride)
     b.capacity=Math.min(b.p.length/3,b.u.length/b.stride)|0
   }
   if(!b.i||b.i.length<indices)b.i=sizePage(b.i,indices,b.ni)
 }
 // Plain Float32 attributes make up most of the custom landmark geometry.
 // Keep interleaved, packed, normalized and custom attributes on the usual
 // BufferAttribute accessor path, including any overridden component getters.
 const standard=T.BufferAttribute.prototype
 function plain(attr,size,count){
    return (attr.constructor===T.BufferAttribute||attr.constructor===T.Float32BufferAttribute)
      &&attr.array instanceof Float32Array&&attr.itemSize===size&&attr.count===count
      &&attr.array.length===count*size&&!attr.normalized&&!attr.isInterleavedBufferAttribute
      &&attr.getX===standard.getX&&attr.getY===standard.getY&&attr.getZ===standard.getZ
 }
 function copyAffine(b,p,n,u,gc,vc,mitre,w,h){
   const A=p.array,D=n.array,Q=normalMat.elements,a=transform.elements
   const P=b.p,N=b.n,U=b.u,C=b.c,v=b.nv*3,t=b.nv*b.stride
   for(let j=0;j<A.length;j+=3){
     const x=A[j],y=A[j+1],z=A[j+2],i=v+j
     P[i]=a[0]*x+a[4]*y+a[8]*z+a[12]
     P[i+1]=a[1]*x+a[5]*y+a[9]*z+a[13]
     P[i+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
     // Match applyNormalMatrix even under non-uniform scale or reflection.
     const dx=D[j],dy=D[j+1],dz=D[j+2]
     const nx=Q[0]*dx+Q[3]*dy+Q[6]*dz
     const ny=Q[1]*dx+Q[4]*dy+Q[7]*dz
     const nz=Q[2]*dx+Q[5]*dy+Q[8]*dz
     const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
     N[i]=nx*inv;N[i+1]=ny*inv;N[i+2]=nz*inv
   }
   if(vc){
     const end=v+A.length
     for(let i=v;i<end;i+=3){C[i]=color.r;C[i+1]=color.g;C[i+2]=color.b}
   }else if(C){
     if(gc)C.set(gc.array,v)
     else C.fill(1,v,v+A.length)
   }
   // Mitres exist only for the built-in box and plane templates.
   if(mitre||(!u&&w===1&&h===1))U.fill(0,t,t+p.count*b.stride)
   else if(!u){
     for(let i=t;i<t+p.count*2;i+=2){U[i]=0*w;U[i+1]=0*h}
   }
   else if(w===1&&h===1)U.set(u.array,t)
   else{
     const uv=u.array
     for(let i=0;i<uv.length;i+=2){U[t+i]=uv[i]*w;U[t+i+1]=uv[i+1]*h}
   }
 }
 // Only the private kit templates have four consecutive vertices per
 // normal. Their exact UV orientation, signed scale and normal transform
 // are preserved, even on mirrored soffits and painted corner mitres.
 function copyFaces(b,A,D,vc,mitre,w,h,d,box){
   const a=transform.elements,f=normalMat.elements
   const P=b.p,N=b.n,U=b.u,C=b.c
   let v=b.nv*3,t=b.nv*b.stride
   const red=vc?color.r:1,green=vc?color.g:1,blue=vc?color.b:1
   for(let j=0;j<A.length;j+=12){
     const dx=D[j],dy=D[j+1],dz=D[j+2]
     let nx=f[0]*dx+f[3]*dy+f[6]*dz
     let ny=f[1]*dx+f[4]*dy+f[7]*dz
     let nz=f[2]*dx+f[5]*dy+f[8]*dz
     const inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
     nx*=inv;ny*=inv;nz*=inv
     let W=box&&dx!==0?d:w,H=box&&dy!==0?d:h
     if(mitre){W=Math.min(65535,Math.round(Math.abs(W)*mitre));H=Math.min(65535,Math.round(Math.abs(H)*mitre))}
     for(let i=j;i<j+12;i+=3){
       const x=A[i],y=A[i+1],z=A[i+2]
       P[v]=a[0]*x+a[4]*y+a[8]*z+a[12]
       P[v+1]=a[1]*x+a[5]*y+a[9]*z+a[13]
       P[v+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
       N[v]=nx;N[v+1]=ny;N[v+2]=nz
       if(C){C[v]=red;C[v+1]=green;C[v+2]=blue}
       v+=3
     }
     // Both Three templates order their face UVs as (0,1), (1,1),
     // (0,0), (1,0). Keep signed zero for a mirrored texture scale.
     if(mitre){
       U[t]=0;U[t+1]=H;U[t+2]=W;U[t+3]=0
       U[t+4]=W;U[t+5]=H;U[t+6]=0;U[t+7]=0
       U[t+8]=0;U[t+9]=0;U[t+10]=W;U[t+11]=H
       U[t+12]=W;U[t+13]=0;U[t+14]=0;U[t+15]=H
       t+=16
     }else{
       U[t]=0*W;U[t+1]=H;U[t+2]=W;U[t+3]=H
       U[t+4]=0*W;U[t+5]=0*H;U[t+6]=W;U[t+7]=0*H
       t+=8
     }
   }
 }
 function add(g,m,mat,w=1,h=1,d=1,section=false){
   if(!g.attributes.position?.count)return
   const vc=!m?.isMaterial;if(vc){color.set(m??0xaaaaaa);m=colorMat}
   transform.multiplyMatrices(frame,mat||identity);normalMat.getNormalMatrix(transform)
   const X=transform.elements[12],Z=transform.elements[14],size=k.chunkSize||74
   const key=k.noChunk?m.id:m.id+'/'+Math.floor((X+32)/size)+'/'+Math.floor((Z+26)/size)
   let b=batch.get(key)
   const mitre=vc&&k.edgeScale
   if(!b)batch.set(key,b={m,p:null,n:null,u:null,c:null,i:null,nv:0,ni:0,capacity:0,paint:vc||!!m.vertexColors,stride:mitre?4:2})
   if(!g.attributes.normal)g.computeVertexNormals()
   const {position:p,normal:n,uv:u,color:gc}=g.attributes,base=b.nv,idx=g.index?.array
   const count=p.count,nt=idx?idx.length:count
   if(base+count>b.capacity||!b.i||b.ni+nt>b.i.length)grow(b,base+count,b.ni+nt)
   const P=b.p,N=b.n,U=b.u,C=b.c,I=b.i
   let v=base*3,t=base*b.stride
   const primitive=g===unit||g===planeG||section
   const a=transform.elements
   const affine=a[3]===0&&a[7]===0&&a[11]===0&&a[15]===1
   if(primitive&&affine&&b.stride===(mitre?4:2)){
     copyFaces(b,p.array,n.array,vc,mitre,w,h,d,g!==planeG)
   }else if(!primitive&&affine&&plain(p,3,count)&&plain(n,3,count)
      &&(!u||plain(u,2,count))&&(!gc||plain(gc,3,count))){
     copyAffine(b,p,n,u,gc,vc,mitre,w,h)
   }else{
     let nx,ny,nz,W=w,H=h
     for(let i=0;i<count;i++){
       if(primitive&&affine){
         const j=i*3,x=p.array[j],y=p.array[j+1],z=p.array[j+2]
         P[v]=a[0]*x+a[4]*y+a[8]*z+a[12]
         P[v+1]=a[1]*x+a[5]*y+a[9]*z+a[13]
         P[v+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
       }else{
         vec.fromBufferAttribute(p,i).applyMatrix4(transform)
         P[v]=vec.x;P[v+1]=vec.y;P[v+2]=vec.z
       }
       // Unit prototypes contain four consecutive vertices per face.
       if(!primitive||(i&3)===0){
         vec.fromBufferAttribute(n,i).applyNormalMatrix(normalMat)
         nx=vec.x;ny=vec.y;nz=vec.z
         if(primitive){
           W=g!==planeG&&n.getX(i)!==0?d:w;H=g!==planeG&&n.getY(i)!==0?d:h
           if(mitre){W=Math.min(65535,Math.round(Math.abs(W)*mitre));H=Math.min(65535,Math.round(Math.abs(H)*mitre))}
         }
       }
       N[v]=nx;N[v+1]=ny;N[v+2]=nz
       if(vc){C[v]=color.r;C[v+1]=color.g;C[v+2]=color.b}
       else if(C){C[v]=gc?.getX(i)??1;C[v+1]=gc?.getY(i)??1;C[v+2]=gc?.getZ(i)??1}
       const s=u?u.getX(i):0,r=u?u.getY(i):0
       if(mitre){
         if(primitive){U[t]=s*W;U[t+1]=r*H;U[t+2]=(1-s)*W;U[t+3]=(1-r)*H}
         else U[t]=U[t+1]=U[t+2]=U[t+3]=0
         t+=4
       }else{U[t]=s*W;U[t+1]=r*H;t+=2}
       v+=3
     }
   }
   if(idx)for(let i=0;i<nt;i++)I[b.ni+i]=base+idx[i]
   else for(let i=0;i<nt;i++)I[b.ni+i]=base+i
   b.nv+=count;b.ni+=nt
   if(b.nv>61000){batch.delete(key);flush(b)}
 }
 const identity=new M()
 function pose(x,y,z,w,h,d,ry=0,rx=0,rz=0){return local.compose(origin.set(x,y,z),q.setFromEuler(eul.set(rx,ry,rz,'YXZ')),scale.set(w,h,d))}
 k.add=add
 k.box=(x,y,z,w,h,d,m,ry,rx,rz)=>{if(w&&h&&d)add(unit,m,pose(x,y,z,w,h,d,ry,rx,rz),w,h,d)}
 k.plane=(x,y,z,w,h,m,ry,rx,rz)=>{
   // A label is one image for the whole sign. Tiled surfaces continue
   // to measure UVs in metres. Explicit atlas coordinates use k.add.
   const tex=m?.map
   const unitUV=tex&&tex.wrapS===T.ClampToEdgeWrapping&&tex.wrapT===T.ClampToEdgeWrapping&&tex.repeat.x===1&&tex.repeat.y===1&&tex.offset.x===0&&tex.offset.y===0&&m.userData.metricUV!==true
   add(planeG,m,pose(x,y,z,w,h,1,ry,rx,rz),unitUV?1:w,unitUV?1:h)
 }
 // A backed channel, sill or soffit needs only its exposed sides.
 // Cache a compact unit template for each face mask. Each trim retains
 // exactly the normals, UVs, metric mitres and batching of the full box.
 const sections=[]
 function sectionTemplate(mask){
   const g=new T.BufferGeometry(),p=[],n=[],u=[],indices=[]
   const {position,normal,uv}=unit.attributes
   for(let face=0;face<6;face++)if(mask&(1<<face)){
     const index=p.length/3
     p.push(...position.array.subarray(face*12,face*12+12))
     n.push(...normal.array.subarray(face*12,face*12+12))
     u.push(...uv.array.subarray(face*8,face*8+8))
     for(let i=face*6;i<face*6+6;i++)indices.push(unit.index.array[i]-face*4+index)
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
   g.setIndex(indices)
   return g
 }
 // Bits 0–5 select +X, -X, +Y, -Y, +Z, -Z in the local frame.
 k.section=(x,y,z,w,h,d,m,mask=63,ry,rx,rz)=>{
   mask&=63
   if(!mask||!w||!h||!d)return
   const g=mask===63?unit:(sections[mask]??=sectionTemplate(mask))
   add(g,m,pose(x,y,z,w,h,d,ry,rx,rz),w,h,d,true)
 }
 k.section.plane=k.plane
 k.sphere=(x,y,z,a,b,c,m)=>add(ball,m,pose(x,y,z,a,b,c))
 k.rod=(x,y,z,X,Y,Z,r,m,n=8)=>{
  const l=vec.set(X-x,Y-y,Z-z).length();if(l<1e-6||!r)return
  if(!cyl.has(n))cyl.set(n,new T.CylinderGeometry(1,1,1,n))
  local.compose(origin.set((x+X)/2,(y+Y)/2,(z+Z)/2),q.setFromUnitVectors(up,vec.normalize()),scale.set(r,l,r));add(cyl.get(n),m,local)
 }
 k.group=(x,y,z,yaw,fn)=>{const save=frame;frame=frame.clone().multiply(pose(x,y,z,1,1,1,yaw));try{fn(k)}finally{frame=save}}
 k.front=(b,fn)=>k.group(b.x,0,b.z,b.ry??-b.side*Math.PI/2,fn)
 // Local-space prototypes for repeated furnishings. Window fittings can
 // carry extra finish data in vertex colours, so keep the RGB channel
 // even for a material that does not currently enable vertexColors.
 // The scene batch and its frame remain untouched throughout the build.
 k.instanceSet=(name,items,build)=>{
   if(!items.length)return
   const bins=new Map(),mat=new M()
   let origin=new M()
   function group(x,y,z,angle,fn){
     const saved=origin
     origin=saved.clone().multiply(mat.makeRotationY(angle).setPosition(x,y,z))
     try{fn()}finally{origin=saved}
   }
   function piece(g,material,pose){
     if(!g.attributes.normal)g.computeVertexNormals()
     const {position:p,normal:n,uv:u,color:c}=g.attributes,idx=g.index?.array
     const count=p.count,nt=idx?idx.length:count
     if(!count)return
     let b=bins.get(material)
     if(!b)bins.set(material,b={m:material,p:null,n:null,u:null,c:null,i:null,nv:0,ni:0,capacity:0,paint:true,stride:2})
     const base=b.nv
     grow(b,base+count,b.ni+nt)
     transform.multiplyMatrices(origin,pose)
     normalMat.getNormalMatrix(transform)
     const e=transform.elements
     if(e[3]===0&&e[7]===0&&e[11]===0&&e[15]===1&&plain(p,3,count)&&plain(n,3,count)
        &&(!u||plain(u,2,count))&&(!c||plain(c,3,count))){
       copyAffine(b,p,n,u,c,false,false,1,1)
     }else{
       for(let j=0;j<count;j++){
         const i=(base+j)*3,t=(base+j)*2
         vec.fromBufferAttribute(p,j).applyMatrix4(transform).toArray(b.p,i)
         vec.fromBufferAttribute(n,j).applyNormalMatrix(normalMat).toArray(b.n,i)
         b.u[t]=u?u.getX(j):0;b.u[t+1]=u?u.getY(j):0
         b.c[i]=c?c.getX(j):1;b.c[i+1]=c?c.getY(j):1;b.c[i+2]=c?c.getZ(j):1
       }
     }
     if(idx)for(let j=0;j<nt;j++)b.i[b.ni+j]=base+idx[j]
     else for(let j=0;j<count;j++)b.i[b.ni+j]=base+j
     b.ni+=nt;b.nv+=count
   }
   try{
     build({T,group,add:piece})
     for(const b of bins.values()){
       const g=new T.BufferGeometry()
       const attr=(key,a,d)=>g.setAttribute(key,new T.Float32BufferAttribute(a.subarray(0,b.nv*d),d))
       attr('position',b.p,3);attr('normal',b.n,3);attr('color',b.c,3);attr('uv',b.u,2)
       const indices=b.i.subarray(0,b.ni)
       g.setIndex(b.nv>65535&&indices.some(i=>i>=65535)?
         new T.Uint32BufferAttribute(indices,1):new T.Uint16BufferAttribute(indices,1))
       const mesh=new T.InstancedMesh(g,b.m,items.length)
       // Each prototype owns its geometry. The landmark releases that
       // geometry, while r160 keeps the instance buffers on the mesh.
       g.addEventListener('dispose',()=>mesh.dispose())
       mesh.name=name
       for(let j=0;j<items.length;j++){
         const {x,z,rot}=items[j]
         mesh.setMatrixAt(j,mat.makeRotationY(rot).setPosition(x,0,z))
       }
       mesh.matrixAutoUpdate=false;mesh.matrix.copy(frame);mesh.computeBoundingSphere()
       mesh.castShadow=mesh.receiveShadow=false;k.parent.add(mesh)
     }
   }finally{
     for(const b of bins.values()){put(b.u);put(b.i);put(b.p);put(b.n);put(b.c)}
   }
 }
 // Keep these hot loops independent of material types and the upload
 // path. Use the final Float32 positions, before any local translation.
 function meshCenter(p,box){
  let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
  for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2]
    x0=Math.min(x0,x);x1=Math.max(x1,x)
    y0=Math.min(y0,y);y1=Math.max(y1,y)
    z0=Math.min(z0,z);z1=Math.max(z1,z)
  }
  box.min.set(x0,y0,z0);box.max.set(x1,y1,z1)
  return new V((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5)
 }
 function meshRadiusSq(p,x,y,z){
  let r2=0
  for(let i=0;i<p.length;i+=3){
    const u=x-p[i],v=y-p[i+1],w=z-p[i+2]
    r2=Math.max(r2,u*u+v*v+w*w)
  }
  return r2
 }
 function rebase(p,x,y,z){
  for(let i=0;i<p.length;i+=3){
    p[i]-=x;p[i+1]-=y;p[i+2]-=z
  }
 }
 function release(){this.array=new this.array.constructor()}
 function flush(b){
  const g=new T.BufferGeometry()
  const n=b.nv
  const attr=(key,a,d)=>g.setAttribute(key,new T.BufferAttribute(a.slice(0,n*d),d))
  attr('position',b.p,3);attr('normal',b.n,3)
  if(b.stride===4)g.setAttribute('mitre',new T.BufferAttribute(new Uint16Array(b.u.subarray(0,n*4)),4))
  else attr('uv',b.u,2)
  if(b.c)attr('color',b.c,3)
  const index=n>=65535?new Uint32Array(b.i.subarray(0,b.ni)):new Uint16Array(b.i.subarray(0,b.ni))
  g.setIndex(new T.BufferAttribute(index,1))
  if(b.m.userData.nightPanes)k.night?.panes(g,b.m.userData.nightPanes)
  // Tight sphere computed with the final rounded positions. Avoid making
  // temporary vector objects in the twice-per-vertex bounds traversal.
  const p=g.getAttribute('position').array
  const center=meshCenter(p,g.boundingBox=new T.Box3()),{x,y,z}=center
  const r2=meshRadiusSq(p,x,y,z)
  // Close inlay work benefits from a small camera-relative modelView
  // transform. Only opt in with materials that accept object-space
  // positions. Physics, world textures and bounds stay in metres.
  const local=b.m.userData.localOrigin===true
  const qx=local?Math.round(x/16)*16:0,qy=local?Math.round(y/16)*16:0,qz=local?Math.round(z/16)*16:0
  if(local){
    rebase(p,qx,qy,qz)
    center.set(x-qx,y-qy,z-qz)
    g.boundingBox.min.sub(vec.set(qx,qy,qz));g.boundingBox.max.sub(vec)
  }
  g.boundingSphere=new T.Sphere(center,Math.sqrt(r2))
  put(b.u);put(b.i);put(b.p);put(b.n);put(b.c)
  if(!Number.isFinite(g.boundingSphere.radius)) throw Error('Non-finite mesh in '+(k.parent?.name||k.task||'scene'))
  for(const a of [...Object.values(g.attributes),g.index])if(a.isBufferAttribute&&!a.isInterleavedBufferAttribute)a.onUpload(release)
  const o=new T.Mesh(g,b.m)
  if(local){o.position.set(qx,qy,qz);o.updateMatrix();o.userData.localOrigin=true}
  o.castShadow=!(b.m.userData.noShadow||b.m.transparent&&b.m.alphaTest===0);o.receiveShadow=true;o.matrixAutoUpdate=false;k.parent.add(o)
 }
 // A failed batch may already have returned its scratch pages. Never
 // submit it a second time or leave it queued for an unrelated district.
 k.flush=()=>{try{for(const b of batch.values())flush(b)}finally{batch.clear()}}
 // A phased landmark stays off scene until complete. Its unflushed
 // material bins, local frame and constructor closures survive a yield.
 // This keeps the same primitive order, mesh count and random sequences
 // as synchronous construction, even with tile work between updates.
 let stage=null,cancelHooks=null
 // A phase callback may also be invoked synchronously by previews.
 // Yield only when a real cancel-safe build is collecting tasks.
 k.isStaging=()=>stage!==null
 // Canvas2D normally defers rasterization until first use. Finish an
 // independent panel within its own build slice. A read on a GPU-backed
 // canvas could wait for an entire WebGL frame, so never use it there.
 k.raster=c=>{
   if(stage&&'getContextAttributes' in c&&c.getContextAttributes()?.willReadFrequently)c.getImageData(0,0,1,1)
 }
 // Release auxiliary pages that belong to a pending build but have no
 // Three.js geometry yet. Complete groups retain their disposal listeners.
 k.onStageCancel=callback=>{if(cancelHooks)cancelHooks.push(callback)}
 k.phases=(...steps)=>{
   if(!stage){for(const fn of steps)fn();return}
   const saved=frame.clone()
   for(const fn of steps)stage.push({fn,frame:saved})
 }
 // A single-site painter can yield between panels or courses of brick.
 // Subsequent phases (including publication to a shared material cache)
 // run after the final panel. No other job may see an unfinished sheet.
 k.paintSteps=(w,h,draw,readback=false)=>{
   let finished=false
   const map=k.tex(w,h,(c,w,h)=>{
     const work=draw(c,w,h)
     if(!stage){
       while(!work.next().done){}
       return
     }
     function paintPanel(){
       const until=performance.now()+.95
       do{finished=work.next().done}while(!finished&&performance.now()<until)
       k.raster(c)
       if(!finished)k.phases(paintPanel)
     }
     k.phases(paintPanel)
   },readback)
   if(stage)k.onStageCancel(()=>{
     if(finished)return
     map.dispose()
     map.image.width=0
   })
   return map
 }
 // Paint CPU-backed surfaces in scanline order. All phases share the
 // same random stream, even when an unrelated tile builds in between.
 // Cancelled jobs never publish unfinished textures to a shared cache.
 k.paintedSurface=(cache,id,w,h,draw,tone,roughness=.9)=>{
   if(cache[id])return cache[id]
   const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
   if(canvas.width!==w)canvas.width=w
   if(canvas.height!==h)canvas.height=h
   const c=canvas.getContext('2d',{willReadFrequently:true})
   const map=new T.CanvasTexture(canvas)
   map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   const mat=new T.MeshStandardMaterial({map,roughness})
   // The cold first call to a paint loop can cost much more per pixel
   // than subsequent stripes. Limit its two warm-up passes separately.
   const span=y=>Math.max(1,Math.floor((y*w<32768?16384:98304)/w))
   const jobs=[function linework(){draw(c,w,h)}]
   for(let y=0;y<h;y+=span(y))jobs.push(function stoneGrain(){
     const rows=Math.min(span(y),h-y)
     const stripe=c.getImageData(0,y,w,rows)
     tone(stripe.data,y)
     c.putImageData(stripe,0,y)
     if(y+rows>=h){map.needsUpdate=true;cache[id]=mat}
   })
   if(k.phases)k.phases(...jobs)
   else for(const job of jobs)job()
   return mat
 }
 // Neighboring plates can request the same painted sheets on different
 // frames. Share a single cursor, keep incomplete maps private and let
 // a synchronous caller finish the remaining work before reading it.
 const paintJobs=new Map()
 k.sharedSheets=(key,paint,done,staged=k.isStaging())=>{
   if(k.shared[key])return done()
   let job=paintJobs.get(key)
   if(!job){
     const steps=[],textures=[]
     const texture=(...args)=>{
       const t=k.tex(...args)
       textures.push(t)
       return t
     }
     // Only flush an explicitly CPU-backed context. Otherwise a pixel
     // read can pull the entire GPU queue into the current frame.
     const raster=c=>{
       if(staged&&'getContextAttributes' in c&&c.getContextAttributes()?.willReadFrequently)c.getImageData(0,0,1,1)
     }
     // A sheet may allocate its canvas in one step and then schedule
     // smaller paint tasks. Keep children before the next sheet on the
     // same shared cursor, even when a different caller resumes the job.
     const phase=fn=>{
       if(job?.insert!=null)steps.splice(job.insert++,0,fn)
       else steps.push(fn)
     }
     const value=paint(k,phase,texture,raster)
     steps.push(function publishSheets(){
       k.shared[key]=value
       paintJobs.delete(key)
       for(const t of textures)if(t.image.width*t.image.height>=384*1024){
         if(k.prepare?.queueTexture?.(t)&&cancelHooks)k.noteStagedSheet?.(t)
       }
       textures.length=0
     })
     job={steps,textures,next:0,users:0}
     paintJobs.set(key,job)
   }
   function advance(){
     const fn=job.steps[job.next]
     if(!fn)return
     job.insert=job.next+1
     try{fn()}finally{job.insert=null}
     job.steps[job.next++]=null
   }
   if(!staged){
     while(job.next<job.steps.length)advance()
     return done()
   }
   job.users++
   k.onStageCancel(()=>{
     if(--job.users||paintJobs.get(key)!==job)return
     paintJobs.delete(key)
     for(const t of job.textures){t.dispose();t.image.width=0}
   })
   function paintSheet(){
     advance()
     k.phases(job.next<job.steps.length?paintSheet:done)
   }
   k.phases(paintSheet)
 }
 k.stageGroup=(name,build,split=false)=>{
   const group=new T.Group(),target=k.parent,pages=new Map()
   group.name=name
   const queue=[{fn:build,frame:frame.clone()}],onCancel=[]
   let time=0,peak=0,slow='',count=0,done=false
   function cancel(){
     if(done)return
     done=true
     queue.length=0
     for(const callback of onCancel)callback()
     onCancel.length=0
     for(const b of pages.values()){put(b.u);put(b.i);put(b.p);put(b.n);put(b.c)}
     pages.clear()
     group.traverse(m=>m.geometry?.dispose())
   }
   function step(){
     if(done)throw new Error('Group already finished: '+name)
     const start=performance.now(),job=queue.shift(),children=[]
     const prev=k.parent,prevStage=stage,prevFrame=frame,prevChunk=k.noChunk,prevBatch=batch,prevHooks=cancelHooks
     k.parent=group;k.noChunk=!split;batch=pages;stage=children;cancelHooks=onCancel
     try{
       if(job){
         frame=job.frame;job.fn()
         if(children.length)queue.unshift(...children)
       }
       // Flushing a full material page computes bounds and converts
       // its attributes. Limit tail work too, especially for interiors.
       if(!queue.length)for(const [id,b] of pages){
         if(performance.now()-start>=1.64)break
         pages.delete(id);flush(b)
       }
     }catch(error){cancel();throw error}
     finally{batch=prevBatch;frame=prevFrame;k.noChunk=prevChunk;k.parent=prev;stage=prevStage;cancelHooks=prevHooks}
     const dt=performance.now()-start
     time+=dt;count++
     if(dt>peak){peak=dt;slow=job?job.fn.name||'part':'finish'}
     if(queue.length||pages.size)return null
     group.userData.stageCount=count
     group.userData.peakStageMs=Math.round(peak*10)/10
     group.userData.peakStage=slow
     group.userData.buildMs=Math.round(time)
     onCancel.length=0
     done=true;target.add(group)
     return group
   }
   return {step,cancel}
 }
 k.inGroup=(name,build,split=false)=>{
  k.flush()
  const group=new T.Group();group.name=name;k.parent.add(group)
  const prev=k.parent,chunk=k.noChunk;k.parent=group;k.noChunk=!split
  try{build(group);k.flush()}
  catch(error){
    batch.clear()
    prev.remove(group)
    throw error
  }finally{k.parent=prev;k.noChunk=chunk}
  return group
 }
 return k
}
