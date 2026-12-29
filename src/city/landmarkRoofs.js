// Opt-in measured roof plates for authored landmarks. Call plate() inside
// the same kit frame as the walls, then finish() once per landmark build.
// Uses the existing NYC OTI colors, membrane and Health/DOB equipment data.
// Site-specific placements are interpretations. See research/roofs.md.
;(()=>{
 'use strict'
 const audit=typeof location!=='undefined'&&new URLSearchParams(location.search).has('roofAudit')
 const shells=new WeakMap()
 window.CityLandmarkRoofs=function(k,lod,includeLongView=false){
   const {T,shared}=k,assets=shared?.cityAssets,roofs=assets?.roofs
   if(!roofs||!assets.roof||!k.roofTones||!k.frame||!k.parent||lod>1&&!includeLongView)return
   const pigment=new T.Color(),claimed=new Set(),lots=[],P=[],U=[],C=[],I=[]
   const report=audit?[]:null
   const matrix=new T.Matrix4()
   const walls={position:[],normal:[],profile:[],style:[],uv:[]},index=[]
   let plates=0,eligible=0
   // Ring coordinates are local (x,z). Elevation is measured from the
   // current kit frame, not added a second time from the height field.
   function plate(points,y,bin,opts={}){
     const a=k.frame().elements
     if(!points||points.length<3||!Number.isFinite(y)||Math.abs(a[5]-1)>.00001)return false
     const shape=[],ring=[]
     let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
     for(let [x,z] of points){
       const X=a[0]*x+a[8]*z+a[12],Z=a[2]*x+a[10]*z+a[14]
       if(!Number.isFinite(X+Z))return false
       x0=Math.min(x0,X);x1=Math.max(x1,X);z0=Math.min(z0,Z);z1=Math.max(z1,Z)
       shape.push([X,Z]);ring.push(new T.Vector2(X,Z))
     }
     // Courtyards cut both the triangle mesh and the placement polygon.
     // A void may be interior to one floor and open air above another.
     const holes=[],cuts=[]
     for(const path of opts.holes||[]){
       if(path.length<3)continue
       const loop=[],cut=[]
       for(let [x,z] of path){
         const X=a[0]*x+a[8]*z+a[12],Z=a[2]*x+a[10]*z+a[14]
         if(!Number.isFinite(X+Z))return false
         loop.push([X,Z]);cut.push(new T.Vector2(X,Z))
       }
       holes.push(loop);cuts.push(cut)
     }
     if(!opts.reserve){
       const tris=T.ShapeUtils.triangulateShape(ring,cuts)
       if(!tris.length)return false
       const offset=P.length/3
       k.roofTones.get(pigment,bin,(+bin||0)&65535)
       // Small motor rooms and folded zinc caps tend to be grayer than
       // the coating on the main roof. Avoid pure white on top of white.
       if(opts.zinc)for(const key of ['r','g','b'])pigment[key]=pigment[key]*.56+.075
       for(const path of holes.length?[shape,...holes]:[shape])for(let [x,z] of path){
         P.push(x,y+a[13],z)
         U.push(x,z)
         C.push(pigment.r,pigment.g,pigment.b)
       }
       for(let [u,v,w] of tris)I.push(offset+u,offset+w,offset+v)
       plates++
       if(report)report.push(+bin)
     }
     if(lod>1)return true
     const empty=opts.reserve||opts.plant===false||y<4.35||Math.min(x1-x0,z1-z0)<2.45
     if(!empty)eligible++
     // Any raised roof, even an authored one, masks every lower level.
     // A single BIN can supply multiple decks but only one survey record.
     let id=+bin
     if(empty||opts.secondary||claimed.has(id))id=-(Math.abs(id)*113+lots.length+1)
     else claimed.add(id)
     lots.push({id,shape,roof:shape,holes,x0,z0,x1,z1,base:a[13],h:y,
       type:opts.type??(y>45?4:3),year:opts.year||1904,dedicatedRoof:!!empty})
     return true
   }
   function rect(x,z,w,d){
     const u=w*.5,v=d*.5
     return [[x-u,z+v],[x+u,z+v],[x+u,z-v],[x-u,z-v]]
   }
   // A loft's authored head house or survey setback is a solid model,
   // so remove its opaque lid before sending a membrane to the roof batch.
   function box(x,z,w,d,base,top,c,bin,opts){
     if(!(w>0&&d>0&&top>base))return
     if(!plate(rect(x,z,w,d),top,bin,opts)){
       k.box(x,(base+top)/2,z,w,top-base,d,c)
       return
     }
     let shell=shells.get(T)
     if(!shell){
       shell=new T.BoxGeometry()
       const f=Array.from(shell.index.array)
       f.splice(12,6)
       shell.setIndex(f);shells.set(T,shell)
     }
     k.add(shell,c,matrix.makeScale(w,top-base,d).setPosition(x,(base+top)*.5,z))
   }
   function reserve(x,z,w,d,y){plate(rect(x,z,w,d),y,0,{reserve:true})}
   // Optional curtain wall for a vertical setback, in the local XY
   // plane. The city's measured height field, sky and glazing program
   // remain shared, including in long views of a named tower.
   function panel(x,y,z,w,h,count,id,kind=7,tint=18){
     if(!assets.walls||!(w>.05&&h>.1&&count>=1))return false
     const {position,normal,profile,style,uv}=walls,n=position.length/3
     const a=k.frame().elements
     for(const [u,v] of [[0,0],[w,0],[w,h],[0,h]]){
       const X=x+u-w*.5
       position.push(a[0]*X+a[8]*z+a[12],a[13]+y+v-h*.5,a[2]*X+a[10]*z+a[14])
       normal.push(a[8],0,a[10]);uv.push(u,v)
       profile.push(kind,w,h,count+1);style.push((+id||0)&65535,tint,2,0)
     }
     index.push(n,n+1,n+2,n,n+2,n+3)
     return true
   }
   function finish(compact=false){
     if(index.length){
       const g=new T.BufferGeometry()
       for(let [key,size] of [['position',3],['normal',3],['profile',4],['style',4],['uv',2]])
         g.setAttribute(key,new T.Float32BufferAttribute(walls[key],size))
       g.setIndex(index);g.computeBoundingSphere()
       const f=new T.Mesh(g,assets.walls)
       f.name='Landmark setback glass'
       f.receiveShadow=true;f.castShadow=true;f.matrixAutoUpdate=false
       k.parent.add(f)
     }
     if(!I.length)return
     const g=new T.BufferGeometry()
     g.setAttribute('position',new T.Float32BufferAttribute(P,3))
     const n=new Float32Array(P.length)
     for(let i=1;i<n.length;i+=3)n[i]=1
     g.setAttribute('normal',new T.BufferAttribute(n,3))
     g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
     g.setAttribute('color',new T.Float32BufferAttribute(C,3))
     g.setIndex(I);g.computeBoundingSphere()
     const mesh=new T.Mesh(g,assets.roof)
     mesh.name='Landmark roof membranes'
     mesh.matrixAutoUpdate=false;mesh.receiveShadow=true;mesh.castShadow=true
     mesh.userData.roofPlates=plates
     if(report)mesh.userData.roofAudit=report
     if(eligible){
       // The world owns materials. The cached landmark owns all geometry.
       // On eviction release the tile registry entry and its contact pass.
       g.addEventListener('dispose',()=>roofs.dispose(mesh))
       roofs.tile(lots,mesh,lod===0&&!compact&&!k.eco?0:1)
     }
     k.parent.add(mesh)
     return mesh
   }
   return {plate,box,reserve,panel,finish}
 }
})()
