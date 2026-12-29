'use strict'
// First visit to a new district can introduce a completely new program. Hold
// its meshes for the few frames that the browser links the program. Existing
// building LODs stay in place until a replacement can be shown in full.
window.CityPrepare=function(k,compile){
 const {scene,renderer,T}=k
 const warm=[new WeakMap(),new WeakMap(),new WeakMap(),new WeakMap()]
 const deferred=[],waking=new Set(),shy=[],shadowHolds=[]
 let depthLights
 const hydrated=new WeakSet()
 const stats={batches:0,holds:0,staged:0,slowest:0,linked:0,uniformMs:0,uploaded:0,uploadMs:0,uploadPeak:0,wait:0,timeouts:0}
 const gl=renderer.getContext()
 // Keep the oldest unacknowledged fence until the driver reaches it.
 // Replacing a late frame's fence every paint can prevent any progress
 // while moving, even when the shader has long since finished linking.
 const fence=()=>gl.clientWaitSync&&gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
 let tail
 function idle(){
   if(!tail)return true
   const code=gl.clientWaitSync(tail,0,0)
   if(code===gl.TIMEOUT_EXPIRED)return false
   gl.deleteSync(tail);tail=null
   return true
 }
 function mark(){
   if(!tail&&(waking.size||packing.length))tail=fence()
 }
 let until=0,startWait=0
 function linked(p){
   if(!p.program||hydrated.has(p))return true
   if(performance.now()>until||!p.isReady())return false
   // Query location metadata outside the render pass. Some WebGL drivers
   // otherwise serialize these queries with a partially submitted shadow map.
   const t=performance.now()
   if(!p.cityLinked&&!renderer.debug.checkShaderErrors&&!gl.getProgramParameter(p.program,gl.LINK_STATUS)){
      const label=p.name||p.type||'shader'
      k.errors.push(label);console.error(label,gl.getProgramInfoLog(p.program))
   }
   p.getUniforms();p.getAttributes()
   hydrated.add(p);stats.linked++
   stats.uniformMs=Math.max(stats.uniformMs,Math.round(performance.now()-t))
   return true
 }
 const variant=o=>o.isInstancedMesh?o.instanceColor?2:1:o.isSkinnedMesh?3:0
 function scan(root,includeHidden=false,job=null){
   let fresh,wait,depthBatch
   const collect=(o,m,shadow=false)=>{
    if(!m||m.visible===false)return
    const store=warm[variant(o)]
    let rec=store.get(m)
    if(!rec||m.version!==rec.version&&!(m.transparent&&m.side===T.DoubleSide&&!m.forceSinglePass)){
     if(job&&fresh?.size>=3){job.more=true;return}
     rec={version:m.version,ready:false}
     store.set(m,rec)
     if(!fresh)fresh=new Map()
     if(shadow){
       // Lazily constructed foliage can bring its own cutout shader
       // after the initial depth pass. Link it alongside the colour
       // variant against the fog-free lights used by Three's shadow map.
       const proxy=depthProxy(variant(o),o.geometry,m)
       if(!depthBatch)depthBatch=new T.Group()
       depthBatch.add(proxy)
       o=proxy
     }
     let entries=fresh.get(o)
     if(!entries)fresh.set(o,entries=[])
     entries.push([m,rec])
    }
    if(!rec.ready)(wait??=new Set()).add(rec)
   }
   root[includeHidden?'traverse':'traverseVisible'](o=>{
    if(!o.material)return
    if(Array.isArray(o.material)){for(const m of o.material)collect(o,m)}
    else collect(o,o.material)
    if(o.customDepthMaterial&&o.castShadow&&depthLights&&!o.isSkinnedMesh)
      collect(o,o.customDepthMaterial,true)
   })
   if(fresh){
    const t=performance.now()
    const batch=new T.Group()
    if(depthBatch){
      for(const o of fresh.keys())if(o.parent!==depthBatch)batch.children.push(o)
      compile(depthBatch,depthLights,false)
      stats.depthStaged=(stats.depthStaged||0)+depthBatch.children.length
    }else batch.children.push(...fresh.keys())
    if(batch.children.length)compile(batch,scene,false)
    stats.batches++;stats.staged+=fresh.size
    // One call may include road markings, soil and a newly visible glass
    // shader. Release already linked materials immediately. A layered
    // landmark swap still waits on its own complete set of dependencies.
    const singles=new Map()
    for(const entries of fresh.values())for(const [m,rec] of entries){
     const pack=renderer.properties.get(m),pending=[]
     const add=p=>{if(p?.program&&!hydrated.has(p)&&!pending.includes(p))pending.push(p)}
     if(pack?.programs)for(const p of pack.programs.values())add(p)
     else add(pack?.currentProgram)
     if(!pending.length){rec.ready=true;continue}
     let job=pending.length===1&&singles.get(pending[0])
     if(!job){
       job={pending,records:[]}
       if(pending.length===1)singles.set(pending[0],job)
       waking.add(job)
     }
     job.records.push(rec)
    }
    batch.children.length=0
    stats.slowest=Math.max(stats.slowest,Math.round(performance.now()-t))
   }
   return wait
 }
 // A large custom block can finish dozens of materials in one step.
 // Even parallel links still submit source on the caller's thread.
 // Hold the previous tier until every slice of its replacement is warm.
 const submissions=[]
 function withPages(group,wait){
   const ticket=group.userData?.printTicket
   if(ticket&&!ticket.ready)(wait??=new Set()).add(ticket)
   let pages=k.pageStore?.view(group)
   const asleep=k.dormidas?.(group)
   if(asleep){if(pages)for(const p of pages)asleep.add(p);pages=asleep}
   if(!pages)return wait
   if(!wait)return pages
   for(const entry of pages)wait.add(entry)
   return wait
 }
 function submit(job){
   job.more=false
   // Animated material versions must not starve the rest of the group.
   const links=scan(job.group,true,++job.passes<24?job:null)
   if(job.more)return false
   const wait=withPages(job.group,links)
   if(done(wait))job.show()
   else deferred.push({wait,show:job.show,valid:job.valid,submission:job})
   return true
 }
 function poll(){
  while(submissions.length&&!submissions[0].valid())submissions.shift()

  // Never stop every queued swap for an unrelated background link.
  // A fenced driver may be busy for several frames. Only hydrate once it
  // acknowledges the submitted work, with a short fallback for lost fences.
  let drain=idle()
  if(waking.size&&!drain){
    if(!startWait)startWait=performance.now()
    if(performance.now()-startWait<210)stats.wait++
    else {stats.timeouts++;drain=true}
  }
  if(drain)startWait=0
  until=performance.now()+2.2
  for(const q of waking){
   if(!drain||!q.pending.every(linked))continue
   for(const rec of q.records)rec.ready=true
   waking.delete(q)
  }
  // The previous frame's fence predates this submission. Let the GPU
  // start the new program before asking for its active uniforms. Keep
  // overlapping these links with metadata from the preceding batch.
  if(submissions.length&&submit(submissions[0]))submissions.shift()
  for(let i=deferred.length-1;i>=0;i--){
    const d=deferred[i]
    if(d.valid&&!d.valid())deferred.splice(i,1)
    else if(done(d.wait)){
      deferred.splice(i,1)
      d.show()
    }
  }
 }
 function done(wait){if(wait)for(let a of wait)if(!a.ready)return false;return true}
 // A fully built Greene block has many large buffers. While its new
 // programs link, let Three allocate the first view's geometry in small
 // pieces. Invisible materials use the normal attribute upload path and
 // never enter the render list. Skip instanced/skinned objects, whose
 // buffers can be owned by the original object rather than the geometry.
 const dry=new T.Group(),dryMat=new T.MeshBasicMaterial({visible:false})
 let pendingGeo=[]
 function stageDistrict(group){
   const {camera}=k
   camera.updateMatrixWorld()
   group.updateWorldMatrix(true,true)
   const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   const shadow=k.sun.shadow.getFrustum()
   const seen=new Set()
   for(const child of group.children)child.traverseVisible(o=>{
     if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||seen.has(o.geometry))return
     if(o.frustumCulled&&!f.intersectsObject(o)&&(!o.castShadow||!shadow.intersectsObject(o)))return
     const g=o.geometry
     seen.add(g)
     let bytes=g.index?.array.byteLength||0
     for(const a of Object.values(g.attributes))bytes+=a.array.byteLength
     if(bytes>8192)pendingGeo.push({g,bytes})
   })
   pendingGeo.sort((a,b)=>a.bytes-b.bytes)
   stats.queuedGeo=pendingGeo.reduce((sum,q)=>sum+Math.round(q.bytes/1024),0);stats.warmGeo=0
 }
 // The two body programs are expensive enough to link for most of a
 // second. Submit them when the car is requested, while its vertex buffers
 // are still being assembled. Both meshes use RGB, no morphs or skinning.
 function drivePaint(finish,pane){
   if(!k.streamPaint)return
   const mesh=new T.Mesh(undefined,[finish,pane])
   scan(mesh)
 }
 // A link is not a draw. Exercise the real vertex layouts and all
 // inactive camera directions behind the first frame. Zero-area geometry
 // cannot shade a pixel, even for materials that override gl_Position.
 // Never touch original vertex ranges, draw flags or device resources.
 const touched=new WeakMap()
 function touch(){
   const seen=touched,group=new T.Group(),buffers=[]
   scene.traverse(o=>{
     if(!o.isMesh||o.isSkinnedMesh||o.isBatchedMesh||o.morphTargetInfluences||!o.geometry?.attributes?.position)return
     const source=o.geometry
     function visit(m){
       if(!m?.visible||m.isRawShaderMaterial)return
       const prop=renderer.properties.get(m)
       const p=prop.currentProgram
       if(!p?.program||!hydrated.has(p))return
       // Distant shells mix float and packed wall records on the same
       // material. Both use a four-component edge distance attribute.
       const packed=source.attributes.mitre&&source.attributes.normal?.array instanceof Int8Array
       const flag=1<<(variant(o)+(packed?4:0)),v=seen.get(p)||0
       if(v&flag)return
       seen.set(p,v|flag)
       const g=new T.BufferGeometry()
       buffers.push(g)
       g.setIndex([0,0,0])
       for(const [name,a] of Object.entries(source.attributes)){
         const A=a.array?.constructor
         if(!A)continue
         const b=new T.BufferAttribute(new A(a.itemSize),a.itemSize,a.normalized)
         if(a.gpuType!=null)b.gpuType=a.gpuType
         g.setAttribute(name,b)
       }
       const proxy=o.isInstancedMesh?new T.InstancedMesh(g,m,1):new T.Mesh(g,m)
       if(o.instanceColor&&proxy.isInstancedMesh)proxy.setColorAt(0,new T.Color())
       proxy.frustumCulled=false
       proxy.receiveShadow=o.receiveShadow
       group.add(proxy)
     }
     if(Array.isArray(o.material))o.material.forEach(visit)
     else visit(o.material)
   })
   stats.touched=buffers.length
   scene.add(group)
   return ()=>{
     scene.remove(group)
     for(const o of group.children)if(o.isInstancedMesh)o.dispose()
     for(const g of buffers)g.dispose()
   }
 }
 // Some drivers build the draw pipeline on the first actual draw, even
 // after the program reports ready. Give each distinct car material one
 // clipped draw during the existing wait. Keep the real attributes, render
 // target and light set. Only the proxy transform differs from the GT's.
 const turn=[]
 function stageCar(root){
   if(!k.streamPaint)return
   const seen=new Set()
   root.traverse(o=>{
     if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.material?.visible||seen.has(o.material))return
     seen.add(o.material)
     turn.push(o)
   })
 }
 function warmCar(){
   if(!turn.length)return
   if(!k.playerCar||k.playerCar.active){turn.length=0;return}
   const i=turn.findIndex(o=>warm[0].get(o.material)?.ready)
   if(i<0)return
   const o=turn.splice(i,1)[0],proxy=new T.Mesh(o.geometry,o.material)
   proxy.frustumCulled=false
   // Offset in each view's own +Z direction, safely behind the camera.
   proxy.onBeforeRender=(r,s,c)=>{
     const e=c.matrixWorld.elements
     proxy.matrixWorld.makeTranslation(e[12]+128*e[8],e[13]+128*e[9],e[14]+128*e[10])
   }
   dry.add(proxy)
   if(!dry.parent)scene.add(dry)
 }
 function warmDistrict(){
   if(!pendingGeo.length)return
   if(k.districtReady){pendingGeo=[];return}
   let bytes=0
   const budget=(k.eco?6:12)*1024*1024
   while(pendingGeo.length&&bytes<budget&&dry.children.length<128){
     const q=pendingGeo.pop(),proxy=new T.Mesh(q.g,dryMat)
     proxy.frustumCulled=false
     dry.add(proxy);bytes+=q.bytes
   }
   stats.warmGeo+=Math.round(bytes/1024)
   scene.add(dry)
 }
 // Keep earlier tiers displayed through the last cold texture or batch.
 const stageSwaps=typeof location!=='undefined'&&!new URLSearchParams(location.search).has('eagerSwaps')
 // The same moment a new building becomes visible Three submits every
 // cold vertex buffer in the colour AND sun frusta. A single detailed
 // property can exceed 30 MiB. Feed static attributes through the existing
 // dry path while its old tier remains visible. r160 uploads vertex
 // attributes before checking material visibility, but indices only on a
 // real draw. Do not claim the index was staged, or change the real mesh.
 const stageGeometry=stageSwaps&&T.REVISION==='160'&&!new URLSearchParams(location.search).has('eagerGeometry')
 const buffers=[],warmedGeometry=new WeakSet(),MiB=1048576
 const chunk=(k.eco?4:6)*MiB
 function forgetGeometry({target:g}){
   warmedGeometry.delete(g)
   g.removeEventListener('dispose',forgetGeometry)
 }
 function vertexBytes(g){
   let bytes=0
   for(const name in g.attributes){
     const a=g.attributes[name]
     if(a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||!a.array||a.usage!==T.StaticDrawUsage)return 0
     bytes+=a.array.byteLength
   }
   return bytes
 }
 // Upload large static vertex buffers before the first visible draw.
 // Invisible materials keep the regular r160 geometry upload path while
 // omitting draws. A short batch then yields to the UI and GPU fence.
 async function stageBoot(submitted,progress){
   const target=k.lens?.target
   if(!target)return
   const list=[],seen=new Set(),group=new T.Group()
   let total=0
   scene.traverseVisible(o=>{
     if(!o.isMesh||o.isSkinnedMesh||o.isBatchedMesh||o.morphTargetInfluences)return
     const g=o.geometry
     if(!g||seen.has(g)||warmedGeometry.has(g))return
     seen.add(g)
     const bytes=vertexBytes(g)
     if(bytes>=32768){list.push({g,bytes});total+=bytes}
   })
   if(!list.length)return
   list.sort((a,b)=>b.bytes-a.bytes)
   const begin=performance.now(),until=begin+49000
   let n=0,blocks=0,peak=0
   while(n<list.length&&performance.now()<until&&!gl.isContextLost()){
     let used=0
     while(n<list.length&&group.children.length<64){
       const {g,bytes}=list[n]
       if(used&&used+bytes>3*MiB)break
       const proxy=new T.Mesh(g,dryMat)
       proxy.frustumCulled=false
       group.add(proxy);n++;used+=bytes
     }
     const shadow=renderer.shadowMap,auto=shadow.autoUpdate,refresh=shadow.needsUpdate
     const previous=renderer.getRenderTarget(),clear=renderer.autoClear
     const start=performance.now()
     try{
       renderer.setRenderTarget(target)
       renderer.autoClear=false
       shadow.autoUpdate=shadow.needsUpdate=false
       renderer.render(group,k.camera)
     }finally{
       renderer.setRenderTarget(previous)
       renderer.autoClear=clear
       shadow.autoUpdate=auto;shadow.needsUpdate=refresh
       group.clear()
     }
     peak=Math.max(peak,performance.now()-start)
     progress?.(n/list.length)
     blocks++
     await submitted(until)
   }
   stats.bootBuffers=[n,blocks,Math.round(total/MiB),Math.round(peak),Math.round(performance.now()-begin)]
 }
 function holdGeometry(items,bytes,remainder,distance,valid,restore,id){
   // Larger batches go first so the final frame has room for index
   // allocation, vertex arrays and the actual change of detail tier.
   items.sort((a,b)=>a.bytes-b.bytes)
   const batch={items,remainder,valid,restore,id,distance}
   let i=buffers.length
   while(i&&buffers[i-1].distance<distance)i--
   buffers.splice(i,0,batch)
   stats.geoBatches=(stats.geoBatches||0)+1
   stats.geoMax=Math.max(stats.geoMax||0,bytes)
 }
 function warmGeometry(){
   if(!buffers.length||dry.children.length)return
   // Progress even when maps are waiting on a fence or frame slack.
   // Attribute copies do not need an image decode or live GL queries.
   const tight=tail||k.travelFrame&&performance.now()-k.travelFrame+k.drawCost>12.2
   const room=tight?3*MiB:chunk
   let sent=0,used=0
   while(buffers.length){
     const batch=buffers[buffers.length-1],items=batch.items
     if(!batch.valid()){
       buffers.pop()
       stats.geoAborted=(stats.geoAborted||0)+1
       continue
     }
     while(items.length){
       const {o,g,bytes}=items[items.length-1]
       if(warmedGeometry.has(g)||o.geometry!==g||!o.parent){items.pop();continue}
       if(used&&(used+bytes>room||dry.children.length>=24))break
       items.pop()
       const proxy=new T.Mesh(g,dryMat)
       proxy.frustumCulled=false
       dry.add(proxy)
       sent+=bytes;used+=bytes
       warmedGeometry.add(g)
       g.addEventListener('dispose',forgetGeometry)
     }
     // Tiny attributes and the index buffers still arrive with the
     // real draw. Leave room for that first indexed pass too.
     if(items.length||used&&used+batch.remainder>room)break
     buffers.pop()
     used+=batch.remainder
     batch.restore()
     if(used>=room)break
   }
   if(!sent)return
   stats.geoFrames=(stats.geoFrames||0)+1
   stats.geoPeak=Math.max(stats.geoPeak||0,sent)
   stats.geoSent=(stats.geoSent||0)+sent
   scene.add(dry)
 }
 const display=new T.Frustum(),vp=new T.Matrix4()
 let swapId=0
 function swap(group,show,valid,distance){
   if(stageSwaps&&Number.isFinite(distance)&&valid&&k.streamPaint&&renderer.initTexture){
     const reveal=show,id=++swapId
     show=()=>{
       if(!valid())return
       k.camera.updateMatrixWorld()
       display.setFromProjectionMatrix(vp.multiplyMatrices(k.camera.projectionMatrix,k.camera.matrixWorldInverse))
       group.visible=true
       group.updateWorldMatrix(true,true)
       if(defer(group,valid,()=>{if(valid())reveal()},distance,display,id)){
         group.visible=false;stats.handoffs=(stats.handoffs||0)+1
       }else reveal()
     }
   }
   if(valid&&group.userData.stageCount&&group.children.length>=18){
     group.visible=false
     const job={group,show,valid,passes:0}
     if(!submit(job)){
       submissions.push(job)
       stats.sliced=(stats.sliced||0)+1
     }
     return
   }
   // Switching camera or entering a car can introduce the full-resolution
   // fitted actor all at once. Its textures are immutable opaque JPEGs.
   // Submit them alongside the shaders, before the first visible pass.
   const actor=k.tourerDriver?.mesh
   if(rowCopies&&valid&&distance===undefined&&actor&&k.streamPaint&&renderer.initTexture){
     let match=actor
     while(match&&match!==group)match=match.parent
     if(match){
       const maps=new Set([actor.material.map,actor.material.normalMap].filter(t=>uploadable(t)&&bitmapPage(t)))
       if(maps.size){
         const present=show
         // Both callbacks complete once, independently, in either order.
         let need=2
         show=()=>{if(!--need&&valid())present()}
         pack(maps,valid,show,false,-Infinity)
       }
     }
   }
   const wait=withPages(group,scan(group,true))
   if(done(wait))return show()
   if(group===k.district)stageDistrict(group)
   group.visible=false;deferred.push({wait,show,valid})
 }
 // Teleports can put a dozen freshly exposed towers on screen at once.
 // Canvas 2D painting and mip generation on these maps can collectively
 // block the next few frames, even when the API calls return promptly.
 // Only queue maps already within the new camera view. A second jump
 // drains these holds before retirement, without uploading a stale atlas.
 const packing=[]
 let view,newView=false,uploadWait=0
 // Canvas uploads can force the driver to wait for all pending geometry.
 // Build large CPU-painted pages in rows, always leaving the existing
 // facade in service. r160 shares a WebGL handle through source + sampler.
 // A temporary framebuffer texture reserves that storage without making
 // the target material sample an unfinished page. A draw that reaches the
 // map early still gets the normal full upload.
 const rowCopies=renderer.capabilities?.isWebGL2&&T.REVISION==='160'&&
    typeof location!=='undefined'&&!new URLSearchParams(location.search).has('noRowCopies')
 const sampler=['wrapS','wrapT','magFilter','minFilter','anisotropy','internalFormat',
    'format','type','generateMipmaps','premultiplyAlpha','flipY','unpackAlignment','colorSpace']
 const rowDimensions=new Set([
    [1536,1536],[2048,2048],[2048,1024],[1024,2048],[2048,1536],[1536,2048],
    [1536,1024],[1280,1536],[1280,1024],[1536,1280],[1280,1280],[2304,1536],
    [2048,1280],[1280,1152],[1024,1536],[1024,1152],[1536,1152],[1024,1280],
    [1024,1024],[768,1024],[1024,768],[1536,768],[1280,768],
    [2048,768],[2048,512],[2048,384],[768,1152],[1024,640],
    [1024,512],[512,1024],[768,768],[1536,384],[1024,384],
    [768,512],[512,768]
 ].map(([w,h])=>8192*w+h))
 function bitmapPage(t){
   if(t.flipY||typeof ImageBitmap==='undefined'||!(t.image instanceof ImageBitmap))return false
   const w=t.image.width
   return t.image.height===w&&((w===3072&&t.colorSpace===T.SRGBColorSpace)||(w===1536&&t.colorSpace===T.NoColorSpace))
 }
 const offset=new T.Vector2(),repainted=new WeakSet()
 let rows=null
 function cancelRows(){
   if(!rows)return
   const {stage,source,tex,version}=rows
   // A live display can be redrawn every tick. Fall back to the normal
   // upload on its first repaint instead of continually restarting it.
   if(tex.version!==version)repainted.add(tex)
   rows=null
   if(source.__version===-1)delete source.__version
   stage.dispose()
   stats.interrupted=(stats.interrupted||0)+1
 }
 function openRows(job,tex){
   const c=tex.image,w=c.width,h=c.height
   // Odd-size mip chains take a different GPU filtering path. Restrict
   // the split to atlas sizes checked at every mip against a direct upload.
   const bitmap=bitmapPage(tex)
   const pageSize=bitmap||rowDimensions.has(8192*w+h)
   const raw=tex.isDataTexture&&tex.userData?.streamedArt===true&&c.data instanceof Uint8Array
   // NYPL and several other interiors paint their large pages into
   // CPU-backed offscreen contexts. Only take the same checked RGBA
   // dimensions and explicitly readable contexts as regular canvases.
   const canvas=tex.isCanvasTexture&&(typeof HTMLCanvasElement!=='undefined'&&c instanceof HTMLCanvasElement||
     typeof OffscreenCanvas!=='undefined'&&c instanceof OffscreenCanvas)
   // A smaller page fits in one transfer. Use the same RGBA path for
   // those CPU-backed signs to avoid a synchronous canvas upload.
   if(!rowCopies||!pageSize||repainted.has(tex)||w*h<384*1024||(!canvas&&!raw&&!bitmap)||
      (!tex.flipY&&!bitmap)||tex.premultiplyAlpha||tex.version<1||tex.source.version!==tex.version||tex.onUpdate||
      tex.type!==T.UnsignedByteType||tex.format!==T.RGBAFormat||tex.mipmaps.length||
      window.CityDuerme?.blob(c)||Math.max(w,h)>renderer.capabilities.maxTextureSize||renderer.properties.get(tex).__webglInit)return
   const source=renderer.properties.get(tex.source)
   if(source.__version!==undefined)return
   const ctx=raw||bitmap?null:c.getContext('2d')
   if(!raw&&!bitmap&&!ctx?.getContextAttributes?.().willReadFrequently)return
   const stage=new T.FramebufferTexture(w,h)
   for(const key of sampler)stage[key]=tex[key]
   stage.source=tex.source
   renderer.initTexture(stage)
   // Only the temporary holder is current. Mark shared content stale so
   // a first use outside the queue will atomically replace the whole page.
   source.__version=-1
   // Some painters mark an atlas complete after its last panel, so
   // a never-uploaded page can already be on its second revision.
   rows={job,tex,ctx,c,w,h,source,stage,y:0,bitmap,version:tex.version}
 }
 function rowsValid(){
   const {job,c,tex,stage,source,w,h}=rows
   return job.valid()&&job.maps.has(tex)&&tex.image===c&&c.width===w&&c.height===h&&
     tex.source===stage.source&&tex.version===rows.version&&tex.source.version===rows.version&&source.__version===-1&&
     !tex.onUpdate&&sampler.every(key=>stage[key]===tex[key])&&
     renderer.properties.get(stage).__version===stage.version
 }
 function sendRows(){
   const {stage,tex,ctx,w,h,y,source,bitmap}=rows
   const count=Math.min(h-y,Math.max(1,Math.floor(655360/w)))
   const last=y+count===h
   // Preserve row orientation, colour space and the final mip chain.
   // CPU canvases have the same unassociated RGBA8 bytes as ImageData.
   let part
   const start=performance.now()
   try{
     if(bitmap)part=tex.image
     else if(ctx)part=ctx.getImageData(0,y,w,count)
     else{
       const {data}=tex.image
       part=new ImageData(new Uint8ClampedArray(data.buffer,data.byteOffset+4*y*w,4*count*w),w,count)
     }
   }
   catch{
     cancelRows()
     renderer.initTexture(tex)
     return w*h
   }
   const issued=performance.now()
   stats.rasterPeak=Math.max(stats.rasterPeak||0,issued-start)
   if(bitmap){
     // WebGL2's source crop avoids a canvas draw, pixel readback or
     // new ImageBitmap. Match Three's unit, sampler and unpack state.
     const state=renderer.state
     state.activeTexture(gl.TEXTURE0)
     state.bindTexture(gl.TEXTURE_2D,renderer.properties.get(stage).__webglTexture,gl.TEXTURE0)
     try{
       gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
       gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
       gl.pixelStorei(gl.UNPACK_ALIGNMENT,stage.unpackAlignment)
       gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
       gl.pixelStorei(gl.UNPACK_SKIP_ROWS,y)
       gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,w,count,gl.RGBA,gl.UNSIGNED_BYTE,part)
       if(last&&tex.generateMipmaps)gl.generateMipmap(gl.TEXTURE_2D)
     }finally{
       gl.pixelStorei(gl.UNPACK_SKIP_ROWS,0)
       state.unbindTexture()
     }
   }else{
     stage.generateMipmaps=last&&tex.generateMipmaps
     renderer.copyTextureToTexture(offset.set(0,h-y-count),{image:part},stage)
     stage.generateMipmaps=tex.generateMipmaps
   }
   stats.transferPeak=Math.max(stats.transferPeak||0,performance.now()-issued)
   rows.y+=count
   stats.rows=(stats.rows||0)+1
   if(last){
     source.__version=tex.source.version
     renderer.initTexture(tex)
     stage.dispose()
     rows=null
     stats.sheets=(stats.sheets||0)+1
   }
   return count*w
 }
 // Several distant blocks can share a new sight line on a single turn.
 // Use low-priority uploads while their real meshes are already resident.
 // Do not hold an open street or material swap for a speculative page.
 const oldSight=new WeakMap()
 const reserve=typeof location!=='undefined'&&new URLSearchParams(location.search).has('noAhead')?0:(k.eco?4:16)*1048576
 let filling=0
 function around(group){
   if(!k.streamPaint||!group.visible||!renderer.initTexture||filling>=reserve)return
   const seen=new Set()
   function add(tex){
     if(!uploadable(tex)||oldSight.has(tex))return
     const pixels=tex.image.width*tex.image.height
     if(pixels>1048576||pixels+filling>reserve)return
     if(!queueTexture(tex))return
     oldSight.set(tex,pixels);filling+=pixels
     stats.flankPixels=filling
     stats.flankMaps=(stats.flankMaps||0)+1
     tex.addEventListener('dispose',freePage)
   }
   function scan(m){
     if(!m?.visible||seen.has(m))return
     seen.add(m)
     add(m.map);add(m.roughnessMap);add(m.alphaMap);add(m.normalMap)
     if(m.uniforms)for(const v of Object.values(m.uniforms))add(v?.value)
   }
   group.traverseVisible(o=>{
     if(!o.isMesh)return
     if(Array.isArray(o.material))o.material.forEach(scan)
     else scan(o.material)
   })
 }
 function freePage({target:tex}){
   filling-=oldSight.get(tex)||0
   stats.flankPixels=filling
   oldSight.delete(tex)
   tex.removeEventListener('dispose',freePage)
 }
 function teleport(){
   cancelRows()
   // A reveal callback may enqueue other pages. Remove its own slot
   // before calling it so every previously waiting building is handed off.
   while(buffers.length)buffers.pop().restore()
   while(packing.length)packing.pop().restore()
   uploadWait=0
   k.camera.updateMatrixWorld()
   newView=true
   view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(k.camera.projectionMatrix,k.camera.matrixWorldInverse))
 }
 function uploadable(tex){
   if(!tex?.isTexture||tex.isRenderTargetTexture||tex.mapping!==T.UVMapping||tex.version<1||!tex.image?.width)return false
   if(renderer.properties.get(tex)?.__version===tex.version||tex.image.width*tex.image.height<65536)return false
   const image=tex.image
   return tex.isDataTexture&&(tex.userData?.streamedArt===true||tex.type===T.UnsignedByteType&&image.data instanceof Uint8Array&&image.data.length===image.width*image.height*4)||
      typeof HTMLCanvasElement!=='undefined'&&image instanceof HTMLCanvasElement||
     typeof HTMLImageElement!=='undefined'&&image instanceof HTMLImageElement&&image.complete||
     typeof ImageBitmap!=='undefined'&&image instanceof ImageBitmap||
     typeof OffscreenCanvas!=='undefined'&&image instanceof OffscreenCanvas
 }
 // A shared display sheet may finish painting several blocks before
 // it becomes visible. Use spare upload budget, leaving priority to
 // geometry already facing the camera during a jump.
 const scheduled=new WeakSet()
 function queueTexture(tex,ready){
   if(!renderer.initTexture||scheduled.has(tex)||!uploadable(tex))return false
   if(!ready&&k.pageStore?.restore(tex,true))return true
   scheduled.add(tex)
   return pack(new Set([tex]),()=>true,()=>{
     scheduled.delete(tex)
     // A map jump can retire a speculative page before it has drawn.
     if(oldSight.has(tex)&&renderer.properties.get(tex).__version!==tex.version)freePage({target:tex})
     ready?.()
   },true)
 }
 function defer(group,valid,restore,distance=0,frustum=view,id=0){
   if(!frustum)return false
   const maps=new Set(),seen=new Set()
   const add=tex=>{if(uploadable(tex)&&(!id||tex.image.width*tex.image.height>=262144))maps.add(tex)}
   function consider(m){
     if(!m||seen.has(m))return
     seen.add(m)
     add(m.map);add(m.roughnessMap);add(m.normalMap);add(m.alphaMap)
     // Built-in materials can also carry atlases injected by onBeforeCompile.
     const uniforms=m.uniforms||renderer.properties.get(m)?.uniforms
     if(uniforms)for(const v of Object.values(uniforms))add(v?.value)
   }
   // Only new landmark levels receive an ID. A retained, previously
   // displayed level on a jump has already submitted its geometry.
   const stage=id&&stageGeometry,shadow=stage&&renderer.shadowMap.enabled&&k.sun.shadow.getFrustum()
   let items,bytes=0,remainder=0
   group.traverseVisible(o=>{
     if(!o.isMesh||!o.material)return
     const visible=!o.frustumCulled||frustum.intersectsObject(o)
     if(stage&&!o.isSkinnedMesh&&(visible||o.castShadow&&shadow&&shadow.intersectsObject(o))){
       // A dry Mesh may submit the static base of an InstancedMesh.
       // Three stores the changing matrices and colours on the actual
       // instance object, independently from the geometry above.
       if(o.isInstancedMesh)remainder+=(o.instanceMatrix?.array.byteLength||0)+(o.instanceColor?.array.byteLength||0)
       const g=o.geometry
       if(!warmedGeometry.has(g)&&!seen.has(g)){
         seen.add(g)
         const size=vertexBytes(g)
         if(size>=32768){(items??=[]).push({o,g,bytes:size});bytes+=size}
         else remainder+=size
         remainder+=g.index?.array?.byteLength||0
       }
     }
     if(!visible)return
     const m=o.material
     if(Array.isArray(m))m.forEach(consider)
     else consider(m)
   })
   const hold=bytes>chunk&&items.length>1
   if(hold){
     const show=restore
     let remaining=maps.size?2:1
     restore=()=>{if(!--remaining)show()}
     holdGeometry(items,bytes,remainder,distance,valid,restore,id)
   }
   return pack(maps,valid,restore,false,distance,id)||hold
 }
 function pack(maps,valid,restore,background,distance=Infinity,id=0){
   if(!maps.size)return false
   // Dynamic displays can replace their canvas between preparation and
   // first use. Do not resurrect an atlas after its owner has disposed it.
   const detach=({target:tex})=>{
     if(rows?.tex===tex)cancelRows()
     maps.delete(tex);tex.removeEventListener('dispose',detach)
   }
   for(const tex of maps)tex.addEventListener('dispose',detach)
   const job={valid,maps,detach,distance,id,restore(){
     for(const tex of maps)tex.removeEventListener('dispose',detach)
     restore()
   }}
   // Drain near-to-far. A distant tower with a dozen signs must never
   // delay the complete frontage just beyond the new block.
   let i=background?0:packing.length
   while(i&&packing[i-1].distance<distance)i--
   packing.splice(i,0,job)
   stats.queued=(stats.queued||0)+maps.size
   return true
 }
 function upload(){
   // Leave the first frame for required foreground buffers and terrain.
   if(newView){newView=false;return}
   if(rows&&!rowsValid())cancelRows()
   // A near group arriving during a background transfer must not turn a
   // four-part upload of another map into an immediate full-page upload.
   if(rows&&packing[packing.length-1]!==rows.job){
    const i=packing.indexOf(rows.job)
    if(i>=0)packing.push(packing.splice(i,1)[0])
    else cancelRows()
   }
   if(!packing.length)return
   const t=performance.now()
   // Canvas uploads can serialize a saturated driver. Prefer a frame
   // that has acknowledged the old draws. The deadline also lets a
   // queued handoff progress if the fence never receives a signal.
   // A block that finished late in the frame can yield the transfer
   // to a quieter frame. Preserve the queue order and guarantee progress.
   if(k.travelFrame&&t-k.travelFrame+k.drawCost>12.2){
     if(!uploadWait)uploadWait=t
     if(t-uploadWait<66)return
   }
   if(tail){
     if(!uploadWait)uploadWait=t
     if(t-uploadWait<150){
       stats.uploadWaits=(stats.uploadWaits||0)+1
       return
     }
     stats.uploadTimeouts=(stats.uploadTimeouts||0)+1
   }
   uploadWait=0
   const slice=k.travelFrame?1.25:2.6
   let pixels=0
   while(packing.length){
     const job=packing[packing.length-1]
     if(job.valid()){
       for(const tex of job.maps){
         if(renderer.properties.get(tex).__version!==tex.version){
           const area=tex.image.width*tex.image.height
           if(pixels&&(pixels+area>1280*1024||performance.now()-t>slice-.1))return
           const start=performance.now()
           if(!rows)openRows(job,tex)
           if(rows?.tex===tex){
             do{
               const issued=performance.now()
               pixels+=sendRows()
               stats.rowPeak=Math.max(stats.rowPeak||0,performance.now()-issued)
             }while(rows&&pixels<Math.min(area*.5,1048576)&&performance.now()-t<slice)
             if(rows)return
           }else{
             renderer.initTexture(tex);pixels+=area
           }
           stats.streamPeak=Math.max(stats.streamPeak||0,Math.round(performance.now()-start))
           stats.warmed=(stats.warmed||0)+1
         }
         tex.removeEventListener('dispose',job.detach);job.maps.delete(tex)
       }
     }
     // Revealing a tower can unshift its off-axis maps. Splicing by
     // the previous index afterwards would silently drop another tower.
     packing.pop()
     job.restore()
   }
 }
 let lastFrame=-Infinity
 function before(){
   lastFrame=performance.now()
   poll()
   upload()
   warmDistrict()
   warmGeometry()
   warmCar()
   if(done(scan(scene)))return
   const hide=m=>{
     if(!m?.visible)return
     m.visible=false;shy.push(m)
   }
   scene.traverseVisible(o=>{
    const m=o.material
    if(!m)return
    const store=warm[variant(o)]
    if(o.castShadow&&o.customDepthMaterial&&store.get(o.customDepthMaterial)?.ready===false){
      o.castShadow=false;shadowHolds.push(o)
    }
    if(Array.isArray(m)){for(let a of m)if(store.get(a)?.ready===false)hide(a)}
    else if(store.get(m)?.ready===false)hide(m)
   })
   stats.holds++
 }
 function after(){
   mark()
   if(dry.parent){dry.removeFromParent();dry.clear()}
   for(const m of shy)m.visible=true
   for(const o of shadowHolds)o.castShadow=true
   if(shy.length||shadowHolds.length){k.shadowDirty=true;shy.length=0;shadowHolds.length=0}
 }
 // Shadow maps and the estuary mirror are independent linear passes.
 // Match the real fog-free scenes, texture flags and instanced variants.
 // Their first usage can be many blocks above or beyond the initial street.
 // A program compiled for one of the small water passes can wait several
 // kilometres before it actually draws. Submit it on a matching RGBA8
 // target once under the loader. Keep the lazily allocated full-size
 // targets, cached projections and reflection statistics untouched.
 const waters=[],depthPass=[]
 function registerWater(object,pass){
   if(k.pipeline)object.traverse(o=>{
     if(o.isMesh&&o.material)waters.push(o.material)
   })
   return compile(object,pass)
 }
 function primeWater(){
   if(!waters.length||gl.isContextLost())return
   const pass=new T.Scene(),camera=new T.PerspectiveCamera(90,2,.1,3000)
   const g=new T.PlaneGeometry(5,3,2,2).translate(0,68,-2)
   const count=g.attributes.position.count
   const leaves=new T.InstancedBufferGeometry()
   leaves.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3))
   leaves.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
   leaves.setIndex([0,1,2,0,2,3])
   leaves.setAttribute('root',new T.InstancedBufferAttribute(new Float32Array([0,66,-2]),3))
   leaves.setAttribute('form',new T.InstancedBufferAttribute(new Uint8Array([40,32,0,160]),4))
   leaves.instanceCount=1
   const blank=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
   blank.needsUpdate=true
   const restore=[]
   // The survey skyline and the outer boroughs keep packed SHORT
   // positions. Even when the shader is linked, ANGLE may specialize
   // that input on its first use. Submit the two real strides and the
   // float landmark colours to the reflection and shadow passes.
   const probes=[]
   function ground(stride){
     const geo=new T.BufferGeometry()
     const v=new Int16Array(4*stride)
     for(let j=0;j<4;j++)v.set([j%2?4:-4,j>1?70:66,-2],j*stride)
     if(stride===3)geo.setAttribute('position',new T.BufferAttribute(v,3))
     else geo.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(v,stride),3,0))
     geo.setIndex([0,1,2,2,1,3,0,2,1,2,3,1])
     return geo
   }
   const skyline=[ground(5),ground(3)]
   const figures=g.clone()
   figures.setAttribute('color',new T.BufferAttribute(new Float32Array(count*3).fill(.38),3))
   g.setAttribute('color',new T.BufferAttribute(new Uint8Array(count*3).fill(136),3,true))
   camera.position.y=68
   for(const m of waters){
     const card=m.uniforms?.profiles
     if(card&&!card.value){restore.push([card,'value',card.value]);card.value=blank}
     if(m.map&&!m.map.image){restore.push([m,'map',m.map]);m.map=blank}
     const proxy=new T.Mesh(card?leaves:g,m)
     proxy.frustumCulled=false
     pass.add(proxy)
     if(m.name==='Estuary / skyline silhouettes')for(const geo of [...skyline,figures]){
       const body=new T.Mesh(geo,m)
       body.frustumCulled=false
       pass.add(body)
     }
   }
   const shadows=new T.Group()
   let panel
   if(depthLights)for(const [material,kind] of depthPass){
     // A mapped shadow variant may first appear only after descending
     // into Midtown. Its actual target is RGBA8, separate from the HDR
     // preview. Exercise both cull modes on the same packed and float
     // formats. Only use the primer's own materials and white texel.
     if(material.map){
       restore.push([material,'map',material.map]);material.map=blank
       if(!panel){
         panel=new T.PlaneGeometry(5,3).translate(0,68,-2)
         panel.setIndex([0,2,1,2,3,1,0,1,2,2,1,3])
       }
     }
     const pieces=kind?[figures]:material.map?[skyline[0],panel]:[...skyline,figures]
     for(const geo of pieces){
       const o=kind?new T.InstancedMesh(geo,material,1):new T.Mesh(geo,material)
       if(kind)probes.push(o)
       o.frustumCulled=false
       shadows.add(o)
     }
   }
   const saved=renderer.getRenderTarget(),s=renderer.shadowMap.needsUpdate
   const face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel()
   const target=new T.WebGLRenderTarget(8,4,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
   try{
     renderer.shadowMap.needsUpdate=false
     renderer.setRenderTarget(target)
     renderer.clear()
     renderer.render(pass,camera)
     stats.waterDraws=pass.children.length
     if(shadows.children.length){
       depthLights.add(shadows)
       renderer.clear()
       renderer.render(depthLights,camera)
       stats.depthDraws=shadows.children.length
     }
   }finally{
     renderer.setRenderTarget(saved,face,mip);renderer.shadowMap.needsUpdate=s
     for(const [owner,key,value] of restore)owner[key]=value
     leaves.dispose();blank.dispose();panel?.dispose()
     shadows.removeFromParent()
     for(const o of probes)o.dispose()
     for(const geo of [...skyline,figures,g])geo.dispose()
     target.dispose();waters.length=depthPass.length=0
   }
 }
 let depthReady
 function depthProxy(kind,geometry,material){
   const stub=new T.Mesh(geometry,material)
   if(kind){stub.isInstancedMesh=true;stub.instanceColor=kind===2?{}:null}
   return stub
 }
 function shadows(){
   if(!renderer.shadowMap.enabled)return
   const lights=new T.Scene().add(k.sun.clone(),new T.HemisphereLight())
   const casters=new Set(),batch=new T.Group()
   const sample=new T.Texture(),empty=new T.BufferGeometry()
   function use(kind,side,map,alphaTest,custom,geometry){
     const key=kind+'/'+side+'/'+(custom?'d'+custom.id:map?alphaTest>0?'alpha':'mapped':'plain')
     if(casters.has(key))return
     casters.add(key)
     // Three copies map to the depth pass even with alphaTest zero.
     // Use a texture without an image to select the matching UV path.
     // Keep a fixed set of depth programs resident for the renderer lifetime.
     const material=custom||new T.MeshDepthMaterial({
       side,depthPacking:T.RGBADepthPacking,map:map?sample:null,alphaTest:alphaTest||0
     })
     batch.add(depthProxy(kind,geometry||empty,material))
     if(k.pipeline&&!custom&&(!map||!kind&&!alphaTest&&(side===T.BackSide||side===T.DoubleSide)))
       depthPass.push([material,kind])
     if(custom)warm[kind].set(custom,{version:custom.version,ready:true})
   }
   scene.traverseVisible(o=>{
     // The canopy enables its custom depth pass only at flight altitude.
     if(!o.castShadow&&!o.customDepthMaterial||!o.isMesh||o.isSkinnedMesh||Array.isArray(o.material))return
     const m=o.material
     if(!m.visible||!o.customDepthMaterial&&!m.map)return
     const side=m.shadowSide??[T.BackSide,T.FrontSide,T.DoubleSide][m.side]
     use(variant(o),side,m.map,m.alphaTest,o.customDepthMaterial,o.geometry)
   })
   // The boot depth proxies are released after frame one. A district
   // that has no plain two-sided casters in its opening view would lose
   // that program, then rebuild it synchronously in a later sun pass.
   // Keep the three ordinary variants, including in linear Eco shadows.
   for(const side of [T.FrontSide,T.BackSide,T.DoubleSide])use(0,side,false)
   for(const side of [T.BackSide,T.DoubleSide]){
     use(1,side,false)
     use(0,side,true)
     use(1,side,true)
   }
   use(0,T.BackSide,true,.5)
   stats.shadows=batch.children.length
   if(k.lens?.target){
     depthLights=lights
     depthReady=Promise.all([compile(batch,lights),k.world?.water?.prepareReflection?.(registerWater)])
   }else{
     // Eco renders its colour directly to sRGB. Its shadows nevertheless
     // use linear targets, so the ordinary compile callback would miss.
     const saved=renderer.getRenderTarget(),linear=new T.WebGLRenderTarget(1,1)
     try{
       renderer.setRenderTarget(linear)
       depthReady=renderer.compileAsync(batch,k.camera,lights)
     }finally{renderer.setRenderTarget(saved);linear.dispose()}
   }
 }
 function start(wide=false){
   shadows()
   const reserve=(k.eco?24:84)*1048576
   let extra=false,left=reserve
   const {camera}=k
   const frustum=new T.Frustum(),proj=new T.Matrix4(),maps=new Set(),seen=new Set()
   scene.updateMatrixWorld()
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   function take(tex){
     if(!tex?.isTexture||tex.isRenderTargetTexture||tex.isDepthTexture||tex.isCubeTexture||tex.isVideoTexture||!tex.image?.width||!tex.version)return
     if(tex.mapping!==T.UVMapping&&tex.mapping!==T.CubeUVReflectionMapping)return
     if(maps.has(tex)||renderer.properties.get(tex).__version===tex.version)return
     if(extra){
       const area=tex.image.width*tex.image.height
       if(area>left||!uploadable(tex))return
       left-=area
     }
     // An HTML image may be fully downloaded yet still require a decode
     // when it reaches texSubImage2D. Overlap that work with shader links.
     if(tex.image.complete&&tex.image.decode)tex.image.decode().catch(()=>{})
     maps.add(tex)
   }
   function add(mat){
    if(!mat?.visible||seen.has(mat))return
    seen.add(mat)
    for(const v of Object.values(mat))take(v)
    const uniforms=mat.uniforms||renderer.properties.get(mat).uniforms
    if(uniforms)for(const u of Object.values(uniforms))take(u?.value)
   }
   // The boarding camera can swing across the entire street. Include
   // close facades on either side while the loader still owns the GPU.
   // Budget by closest edge. Long views and rear mirrors can see across
   // Manhattan, so use any remaining allowance on resident skyline art.
   const nearby=wide?[]:null,sphere=new T.Sphere()
   function surface(o){
    if(Array.isArray(o.material))o.material.forEach(add)
    else add(o.material)
    if(o.castShadow)add(o.customDepthMaterial)
   }
   scene.traverseVisible(o=>{
    if(!o.material||!o.layers.test(camera.layers))return
    if(!o.frustumCulled||frustum.intersectsObject(o)){surface(o);return}
    if(!nearby)return
    const b=o.boundingSphere||o.geometry?.boundingSphere
    if(!b)return
    sphere.copy(b).applyMatrix4(o.matrixWorld)
    const d=sphere.center.distanceTo(camera.position)-sphere.radius
    nearby.push({o,d})
   })
   take(scene.environment);take(k.roofField?.tex);take(k.roofField?.solar)
   take(k.roofField?.reflected?.tex)
   // A park start may have no survey walls in the frustum. These few
   // shared WebPs otherwise decode and upload together on the first turn
   // past a setback, long after the rest of the avenue has been prepared.
   const scans=k.shared?.wallScans
   if(scans?.uniforms)for(const u of Object.values(scans.uniforms))take(u?.value)
   take(scans?.room)
   // Retail pages are shared by shops across the borough. A first park
   // view can have no storefronts at all until the next turn or jump.
   take(k.shared?.walkRetail?.skin?.map)
   take(k.shared?.shopDepth?.uniforms?.atlasMap?.value)
   take(k.shared?.shopGlyphs)
   take(k.shared?.shopPanels)
   take(k.shared?.shopGoods)
   take(k.shared?.officeLobbyAtlas)
   take(k.shared?.shedPage)
   if(nearby){
     extra=true
     const count=maps.size
     nearby.sort((a,b)=>a.d-b.d)
     for(const {o} of nearby)surface(o)
     stats.surround=maps.size-count
     stats.surroundPixels=reserve-left
   }
   stats.maps=maps.size
   // Overlap large pages with the asynchronous links. A cold start
   // finishes the surrounding pages before accepting the first input.
   const queue=[...maps].sort((a,b)=>a.image.width*a.image.height-b.image.width*b.image.height)
   if(wide)bootQueue=queue
   function pump(){
    if(stopped)return
    fill(queue,4)
    if(queue.length)setTimeout(pump,0)
   }
   const sync=fence()
   function gate(){
    if(sync&&!stopped&&gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED)return setTimeout(gate,8)
    if(sync)gl.deleteSync(sync)
    pump()
   }
   setTimeout(gate,0)
 }
 let stopped=false,bootQueue=null
 function fill(queue,budget){
   const t=performance.now()
   while(queue.length&&performance.now()<t+budget){
     renderer.initTexture(queue.pop())
     stats.uploaded++
   }
   const dt=performance.now()-t
   stats.uploadMs+=Math.round(dt)
   stats.uploadPeak=Math.max(stats.uploadPeak,Math.round(dt))
 }
 async function prime(grace=1500){
   if(depthReady){await depthReady;depthReady=null}
   stopped=true
   while(bootQueue?.length){
     fill(bootQueue,12)
     if(bootQueue.length)await new Promise(r=>setTimeout(r,0))
   }
   bootQueue=null
   // r160 compileAsync waits on the last program of each material.
   // Its other sides and instance variants may still be linking. Poll
   // the complete boot snapshot, yielding between short metadata slices.
   const start=performance.now(),end=start+grace
   const pending=new Set(renderer.info.programs)
   stats.primePrograms=pending.size
   stats.primeWaiting=0
   for(let pass=0;pending.size&&performance.now()<end;pass++){
     until=Math.min(end,performance.now()+7)
     for(const p of pending){
       if(performance.now()>=end)break
       if(performance.now()>=until){
         await new Promise(fn=>setTimeout(fn,0))
         until=Math.min(end,performance.now()+7)
       }
       if(linked(p))pending.delete(p)
     }
     if(!pass)stats.primeWaiting=pending.size
     if(!pending.size||gl.isContextLost?.()||performance.now()>=end)break
     await new Promise(fn=>setTimeout(fn,8))
   }
   stats.primeLeft=pending.size
   stats.primeMs=Math.round(performance.now()-start)
   // A timeout leaves the normal progressive gate in charge. Never mark
   // a late or unlinked material ready just because it is in the scene.
   const cold=new Set()
   function remember(table,m){
     if(stats.primePrograms){
       const props=renderer.properties.get(m)
       let ready=!!props?.currentProgram?.program&&hydrated.has(props.currentProgram)
       if(ready&&props.programs)for(const p of props.programs.values()){
         if(p.program&&!hydrated.has(p)){ready=false;break}
       }
       if(!ready){
         cold.add(m)
         if(table.get(m)?.ready)table.delete(m)
         return
       }
     }
     table.set(m,{version:m.version,ready:true})
   }
   scene.traverse(o=>{
     const m=o.material
     if(!m)return
     const table=warm[variant(o)]
     if(Array.isArray(m))m.forEach(a=>remember(table,a))
     else remember(table,m)
     if(o.customDepthMaterial&&table.has(o.customDepthMaterial))remember(table,o.customDepthMaterial)
   })
   stats.primeCold=cold.size
 }
 async function settle(){
   const deadline=performance.now()+5600
   const wait=scan(scene)
   // Track jobs that belong to this arrival, including sliced programs
   // still in the submission queue. Streaming continues around the new
   // camera after this call. A distant tower discovered several frames
   // later must not postpone a ready storefront or moving lift.
   const scope=new Set([...submissions,...deferred,...packing]),stamp=swapId
   const outstanding=()=>!done(wait)||submissions.some(j=>scope.has(j))||
     deferred.some(j=>scope.has(j)||scope.has(j.submission))||packing.some(j=>scope.has(j)||j.id>0&&j.id<=stamp)||
     performance.now()-lastFrame<44&&buffers.some(j=>j.id<=stamp)
   while(outstanding()&&performance.now()<deadline){
    await new Promise(res=>setTimeout(res,12))
    // Arrival can also be awaited while the map or a background tab
    // pauses drawing. Let active frames own their upload budget, then
    // fall back to the timer if no frame is servicing the queue.
    if(performance.now()-lastFrame<44)continue
    poll()
    upload()
   }
 }
 return {stats,swap,start,prime,primeWater,touch,stageBoot,stageCar,drivePaint,before,after,settle,teleport,defer,queueTexture,around,
   queued(tex){return scheduled.has(tex)||rows?.tex===tex},
   get busy(){return waking.size+packing.length+buffers.length+submissions.length+deferred.length+(k.pageStore?.busy||0)}}
}
