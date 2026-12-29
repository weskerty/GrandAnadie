'use strict'
// Reflect the animated visitors into the polished floor. The room shader
// draws fixed surfaces separately. Reuse the hardware-skinned clothes,
// joint texture and the current pose rows, even for a moving camera.
;(()=>{
 const {abs,min,max,round}=Math
 window.CityFloorGuests=(k,sources,active)=>{
   const {T,camera,renderer}=k,offscreen=new T.Scene(),mirror=new T.PerspectiveCamera()
   const clips=new T.Frustum(),matrix=new T.Matrix4(),size=new T.Vector2(),oldColor=new T.Color()
   const body=new T.Sphere(new T.Vector3(),1.31)
   const borrowed=new Map()
   const stats={views:0,people:0,draws:0,width:0,height:0,plane:0}
   mirror.matrixAutoUpdate=false;mirror.matrixWorldAutoUpdate=false
   let enabled=false,plane=0,handle=null,tex=null,idle=0,site=null
   function deactivate(){
     if(handle?.guestStrength)handle.guestStrength.value=0
     if(handle?.guests)handle.guests.value=null
     stats.people=stats.draws=0
     enabled=false
   }
   function sleep(){
     if(enabled)deactivate()
     // Going down to the lobby leaves the eye inside the tower's plan.
     // Release the large reflection even if the player stays downstairs.
     if(tex&&++idle>180){tex.dispose();tex=null;stats.width=stats.height=0}
   }
   function begin(){
     const ref=window.VanderbiltAir?.mirror
     const p=window.VanderbiltPlaza
     if(!ref?.guests||!ref.guestStrength||!Number.isFinite(p?.Y)||abs(k.eye.x-p.X)>78||abs(k.eye.z-p.Z)>78){
       sleep()
       return
     }
     if(handle!==ref){deactivate();handle=ref}
     if(!site)site=k.world.marks.places.find(q=>q.name==='oneVanderbilt')
     if(!site){sleep();return}
     const y=k.eye.y-(p.Y+site.Y)
     let deck=null
     for(let h of ref.levels)if(y>h+.025&&y<h+6.611)deck=h
     if(deck===null||ref.enabled===false){sleep();return}
     plane=stats.plane=deck+p.Y+site.Y
     // Reflect the eye position and camera basis in the floor plane.
     // Flip local Y to restore handedness. The receiving material
     // reverses that flip after projecting its world-space fragments.
     const w=mirror.matrixWorld.copy(camera.matrixWorld).elements
     w[1]*=-1;w[5]*=-1;w[9]*=-1;w[13]=2*plane-w[13]
     w[4]*=-1;w[5]*=-1;w[6]*=-1
     mirror.matrix.copy(mirror.matrixWorld)
     mirror.matrixWorld.decompose(mirror.position,mirror.quaternion,mirror.scale)
     mirror.matrixWorldInverse.copy(mirror.matrixWorld).invert()
     mirror.projectionMatrix.copy(camera.projectionMatrix)
     mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
     mirror.near=camera.near;mirror.far=camera.far
     clips.setFromProjectionMatrix(matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse))
     enabled=true;idle=0
   }
   function keep(o,bounds){
     return enabled&&abs(o.ground-plane)<.21&&clips.intersectsSphere(bounds)
   }
   function batch(a){
     const g=new T.InstancedBufferGeometry()
     g.setIndex(a.g.index)
     for(const [name,v] of Object.entries(a.g.attributes))if(name!=='poseRow')g.setAttribute(name,v)
     const rows=new T.InstancedBufferAttribute(new Float32Array(a.rows.array.length),1)
     rows.setUsage(T.DynamicDrawUsage);g.setAttribute('poseRow',rows)
     const mesh=new T.Mesh(g,a.mesh.material)
     mesh.frustumCulled=false;mesh.receiveShadow=a.mesh.receiveShadow;mesh.matrixAutoUpdate=false
     mesh.name='Reflected • '+a.mesh.name;offscreen.add(mesh)
     const result={g,mesh,rows}
     borrowed.set(a,result)
     return result
   }
   function render(){
     if(!enabled)return
     stats.people=stats.draws=0
     for(const v of borrowed.values())v.mesh.visible=false
     for(const a of sources){
       if(!a.mesh.visible||!a.g.instanceCount)continue
       let group=null,count=0
       for(let i=0;i<a.g.instanceCount;i++){
         const index=a.rows.array[i],o=active[index]
         if(!o||abs(o.ground-plane)>.21)continue
         // The pose atlas contains the union of the eye and floor views.
         // An upright visitor above the horizon can be entirely outside
         // the reflected frustum. Test the whole moving silhouette.
         body.center.set(o.x,o.ground+.918,o.z)
         if(!clips.intersectsSphere(body))continue
         if(!group)group=borrowed.get(a)||batch(a)
         group.rows.array[count++]=index
       }
       if(!group)continue
       stats.people+=count;stats.draws++
       group.mesh.visible=true;group.g.instanceCount=count
       group.rows.needsUpdate=true
     }
     if(!stats.people){handle.guestStrength.value=0;return}
     renderer.getDrawingBufferSize(size)
     const fraction=min(k.eco?.532:.736,(k.eco?576:1024)/max(size.x,size.y))
     const w=max(2,round(size.x*fraction)),h=max(2,round(size.y*fraction))
     if(!tex){
       tex=new T.WebGLRenderTarget(w,h,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,
         type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
         depthBuffer:true,stencilBuffer:false,generateMipmaps:false})
       tex.texture.name='SUMMIT • floor visitors'
     }else if(w>tex.width||h>tex.height||w<tex.width*.68||h<tex.height*.68){
       // Screen UVs are normalized. Reuse a higher-resolution buffer
       // through small dynamic-scale reductions instead of reallocating
       // both depth and HDR attachments on each step back and forth.
       tex.setSize(w,h)
     }
     // The visitor material expects the live sun and hemisphere. Do not
     // reparent lights, advance the motion clock or refresh a shadow map.
     const before=offscreen.children.length
     for(const v of k.scene.children)if(v.isLight)offscreen.children.push(v)
     offscreen.fog=k.scene.fog;offscreen.environment=k.scene.environment
     const target=renderer.getRenderTarget(),auto=renderer.autoClear
     const needed=renderer.shadowMap.needsUpdate,alpha=renderer.getClearAlpha()
     renderer.getClearColor(oldColor)
     try{
       renderer.shadowMap.needsUpdate=false;renderer.autoClear=false
       renderer.setRenderTarget(tex);renderer.setClearColor(0,0);renderer.clear()
       renderer.render(offscreen,mirror)
       handle.guests.value=tex.texture;handle.guestStrength.value=1
       stats.views++;stats.width=tex.width;stats.height=tex.height
     }finally{
       offscreen.children.length=before
       renderer.setRenderTarget(target);renderer.setClearColor(oldColor,alpha)
       renderer.autoClear=auto;renderer.shadowMap.needsUpdate=needed
     }
   }
   return {stats,begin,keep,render}
 }
})()

