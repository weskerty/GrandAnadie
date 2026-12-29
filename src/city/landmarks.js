'use strict'
;(()=>{
const {project,bounds,rotate,theta,radians,contains,bbox}=CityGeo
// Lossless cold storage for large, CPU-painted static landmark pages.
// A complete local image remains available even if the fast bitmap decoder
// fails. Neither material identity, sampler state nor texture version changes.
function pageStore(k,images,owner){
 if(typeof WeakRef!=='function'||typeof createImageBitmap!=='function'||typeof Image!=='function'||
    !k.renderer?.properties?.get||typeof URL==='undefined'||typeof URL.createObjectURL!=='function'||
    typeof URL.revokeObjectURL!=='function'||typeof HTMLCanvasElement==='undefined'||
    typeof HTMLCanvasElement.prototype.toBlob!=='function'||typeof queueMicrotask!=='function')return
 const pages=new WeakMap(),queue=[],loads=[]
 const stats={tracked:0,queued:0,encoding:0,packed:0,raw:0,bytes:0,held:0,decoding:0,restored:0,
   reused:0,uploaded:0,failed:0,fallback:0,aborted:0,peak:0}
 // These districts append text or live screen data on later visits, or
 // use a sheet as an upright paint source for a second, smaller texture.
 const paintedAgain=/^(amnh|criminalCourt|collectPond|engine31|walkerBakery|columbus|merchantsGate|deutscheBankCenter|mad$|christopher|bleeckerNorth|gramercyPlayers|gramercyArts|library(?!East$)|conservatoryGarden|soho|tribecaWest|lincoln$|vanderbilt|cloisters|fortTryon)/
 function track(tex){
   const name=owner()
   if(!name||paintedAgain.test(name)||tex.image.width*tex.image.height<262144)return
   pages.set(tex.source,{})
   stats.tracked++
 }
 function owns(tex){return !!tex?.source&&pages.has(tex.source)}
 // A district can have several immutable sign sheets and one display
 // that needs its 2D context again on every visit. Mark that source
 // at construction, before any mesh can queue it for retirement.
 function keepCanvas(tex){
   const page=pages.get(tex?.source)
   if(page&&!page.ticket&&!page.image&&pages.delete(tex.source))stats.tracked--
 }
 function eligible(t){
   return t.isCanvasTexture&&t.image instanceof HTMLCanvasElement&&t.image.toBlob&&
     t.image.width*t.image.height>=262144&&t.version<=2&&t.source.version===t.version&&
     !t.onUpdate&&t.flipY&&!t.premultiplyAlpha&&t.format===k.T.RGBAFormat&&t.type===k.T.UnsignedByteType
 }
 function freeBitmap(page){
   // Aliases share their source, but Three calls onUpdate on the
   // individual texture. Clear the callback on its actual recipient.
   const tex=page.recipient
   page.recipient=null
   if(tex.onUpdate===page.finish)tex.onUpdate=null
   page.finish=null
   if(tex.image===page.bitmap){
     tex.image=page.image
     stats.held+=page.raw
   }
   page.bitmap.close();page.bitmap=null
 }
 function release(tex){
   const page=pages.get(tex.source)
   if(!page)return
   if(page.loading){page.loading.dropped=true;return}
   if(page.bitmap){freeBitmap(page);stats.reused++;return}
   if(page.image||page.ticket||!eligible(tex))return
   // Do not keep a dead material bank alive merely to compress its pixels.
   const ticket=page.ticket={ref:new WeakRef(tex),version:tex.source.version}
   queue.push(ticket)
   stats.queued++
   schedule()
 }
 let timer
 function schedule(){
   if(timer||!queue.length||stats.encoding>=2)return
   timer=setTimeout(()=>{
     timer=null
     while(queue.length&&stats.encoding<2){
       const ticket=queue.shift(),tex=ticket.ref.deref()
       stats.queued--
       const page=tex&&pages.get(tex.source)
       if(page?.ticket===ticket)encode(tex,page,ticket)
     }
   },0)
 }
 async function encode(tex,page,ticket){
   const canvas=tex.image
   const valid=()=>page.ticket===ticket&&tex.image===canvas&&tex.source.version===ticket.version&&
     !k.renderer.properties.get(tex).__webglTexture
   stats.encoding++
   try{
     if(!valid()||!eligible(tex))return
     const t=performance.now()
     const pending=window.CityDuerme?.blob(canvas)||new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
     stats.peak=Math.max(stats.peak,Math.round((performance.now()-t)*10)/10)
     const blob=await pending
     const raw=canvas.width*canvas.height*4
     if(!valid()||!blob||blob.size>=raw*.85)return
     const image=new Image(),url=URL.createObjectURL(blob)
     image.decoding='async'
     try{
       await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=url})
     }finally{
       image.onload=image.onerror=null
       URL.revokeObjectURL(url)
     }
     if(!valid()||image.naturalWidth!==canvas.width||image.naturalHeight!==canvas.height)return
     page.image=image;page.blob=blob;page.raw=raw
     tex.image=image
     stats.packed++;stats.raw+=raw;stats.held+=raw;stats.bytes+=blob.size
   }catch{stats.failed++}
   finally{
     if(page.ticket===ticket)page.ticket=null
     stats.encoding--;schedule()
   }
 }
 function resident(tex){return k.renderer.properties.get(tex).__version===tex.version}
 function restore(tex,upload=false){
   const page=pages.get(tex?.source)
   if(!page)return
   if(page.ticket){page.ticket=null;stats.aborted++}
   if(!page.image||tex.image!==page.image||page.failed)return
   if(resident(tex))return
   if(page.loading){
     page.loading.dropped=false
     if(upload)page.loading.upload=true
     return page.loading
   }
   const wait=page.loading={ready:false,upload}
   loads.push({tex,page,wait})
   pump()
   return wait
 }
 function pump(){
   while(loads.length&&stats.decoding<3)decode(loads.shift())
 }
 async function decode({tex,page,wait}){
   stats.decoding++
   function finish(){
     if(wait.ready)return
     wait.ready=true;page.loading=null;stats.decoding--
     if(loads.length)queueMicrotask(pump)
   }
   // A failed platform decoder must never prevent a facade becoming
   // visible. The full-size image has already loaded before we get here.
   const deadline=setTimeout(()=>{
     if(!wait.dropped&&!resident(tex)){page.failed=true;stats.fallback++}
     wait.dropped=true
     finish()
   },1800)
   try{
     if(wait.dropped||resident(tex)||tex.image!==page.image)return
     const pixels=await createImageBitmap(page.blob,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})
     // A deck or a second user can upload the complete image while a
     // worker is decoding. Three will not call onUpdate a second time.
     if(wait.dropped||resident(tex)||tex.image!==page.image){pixels.close();return}
     page.recipient=tex
     tex.image=page.bitmap=pixels
     stats.restored++;stats.held-=page.raw
     // Three has copied the bytes once onUpdate runs. Keep the lossless
     // image for future context restoration without retaining a second
     // full-size bitmap for as long as the GPU texture is in use.
     if(!tex.onUpdate)tex.onUpdate=page.finish=()=>{
       freeBitmap(page)
       stats.uploaded++
     }
     // Most submeshes face away from the camera. Restore their source
     // but leave device allocation to the first visible draw as usual.
     if(wait.upload)k.prepare?.queueTexture?.(tex)
   }catch{if(!wait.ready&&!wait.dropped&&!resident(tex)){page.failed=true;stats.fallback++}}
   finally{clearTimeout(deadline);finish()}
 }
 function view(group){
   if(!stats.packed&&!stats.queued&&!stats.encoding)return
   const seen=new Set()
   let waits
   const want=t=>{
     const job=restore(t)
     if(job)(waits??=new Set()).add(job)
   }
   group.traverse(o=>{
     images(o.material,want,seen)
     images(o.customDepthMaterial,want,seen)
     images(o.customDistanceMaterial,want,seen)
   })
   return waits
 }
 return {stats,track,owns,keepCanvas,release,restore,view,get busy(){return stats.decoding+loads.length}}
}
window.CityLandmarks=function(k,manifest){
 const T=k.T,skip=new Set(),places=[]
 const pending=[],h=k.height||(()=>0)
 const horizonFinish=window.CityDistantFinish?.(k)
 // A landmark's geometry has one owner. Its atlases can be reused by
 // a different site, a small silhouette, or parts of the same landmark
 // still waiting on shaders. Only retire device storage once none of
 // the resident meshes needs it. Preserve sampler, version and material
 // identity, including the original pixels for return trips.
 const departingMaps=new Set()
 const pressure={sweeps:0,freed:0,texels:0,peak:0,ms:0,idleGroups:0,idlePeak:0,idleMs:0}
 let owner,abandoned
 // A finished atlas can reach the upload queue before its first mesh exists.
 // Remember only newly queued pages of a canceled landmark. A second stage
 // may still be building with that same sheet, so wait for pending owners.
 k.noteStagedSheet=tex=>{
   if(owner)k.onStageCancel(()=>{(abandoned??=new Set()).add(tex)})
 }
 const store=typeof location!=='undefined'&&!new URLSearchParams(location.search).has('noPageStore')?
   pageStore(k,images,()=>owner):null
 if(store)k.pageStore=store
 const fields=new WeakMap()
 function images(mat,apply,seen){
   if(!mat)return
   if(Array.isArray(mat)){for(const m of mat)images(m,apply,seen);return}
   if(seen.has(mat))return
   seen.add(mat)
   // Built-in maps occupy fixed material slots even when their current
   // value is null. Keep the names only and read the live values on each
   // pass. Recheck custom shaders and recompiled materials in full.
   const simple=mat.isMaterial&&!mat.uniforms&&mat.onBeforeCompile===T?.Material?.prototype.onBeforeCompile
   const known=simple&&fields.get(mat)
   if(known&&known.version===mat.version){
     for(const key of known.keys){
       const v=mat[key]
       if(v?.isTexture)apply(v)
     }
   }else{
     const keys=simple?[]:null
     for(const key in mat){
       const v=mat[key]
       if(v?.isTexture)apply(v)
       if(keys&&(v==null||v?.isTexture||key==='map'||key.endsWith('Map')))keys.push(key)
     }
     if(keys)fields.set(mat,{keys,version:mat.version})
   }
   // A built-in material may be the last remaining user of an atlas
   // supplied by onBeforeCompile. Three keeps those uniforms outside
   // the material. Use them to protect surviving views, without making
   // global renderer inputs owned by each departing landmark.
   const injected=(store||apply!==collectMap)&&mat.onBeforeCompile&&mat.onBeforeCompile!==T?.Material?.prototype.onBeforeCompile
   const uniforms=mat.uniforms||(injected&&k.renderer?.properties.get(mat)?.uniforms)
   if(!uniforms)return
   for(const name in uniforms){
     const q=uniforms[name]?.value
     if(q?.isTexture){
       if(mat.uniforms||apply!==collectMap||store?.owns(q))apply(q)
     }else if(Array.isArray(q)){
       for(const tex of q)if(tex?.isTexture&&(mat.uniforms||apply!==collectMap||store?.owns(tex)))apply(tex)
     }
   }
 }
 function collectMap(tex){
   if(!tex?.isTexture||tex.isRenderTargetTexture||tex.isVideoTexture||tex.isDataTexture||
      tex.mapping!==T.UVMapping||!tex.version||!(tex.image?.width*tex.image.height>=65536))return
   if(store?.owns(tex)||k.renderer?.properties.get(tex)?.__webglTexture||k.prepare?.queued?.(tex))departingMaps.add(tex)
 }
 function flush(group){
   group.removeFromParent()
   const seen=new Set()
   group.traverse(o=>{
     o.geometry?.dispose()
     images(o.material,collectMap,seen)
     images(o.customDepthMaterial,collectMap,seen)
     images(o.customDistanceMaterial,collectMap,seen)
   })
 }
 // A shader or page can finish after the last work item. A short move
 // may also evict a hidden tier without queuing a new one. Coalesce those
 // final releases after this turn, checking the live scene on a reversal.
 let lateRelease=false
 function afterWork(){
   if(lateRelease||pending.length||!departingMaps.size&&!abandoned)return
   lateRelease=true
   setTimeout(()=>{
     lateRelease=false
     if(!pending.length&&(departingMaps.size||abandoned))retire()
   },0)
 }
 function retire(){
   const canceled=pending.length?null:abandoned
   if(canceled){
     abandoned=null
     for(const tex of canceled){
       if(departingMaps.has(tex))canceled.delete(tex)
       else if(k.renderer?.properties.get(tex)?.__webglTexture||k.prepare?.queued?.(tex))departingMaps.add(tex)
     }
   }
   if(!departingMaps.size||!k.scene?.traverse)return
   const began=performance.now(),seen=new Set(),retained=store?new Set():null
   const keep=tex=>{
     departingMaps.delete(tex)
     if(retained&&store.owns(tex))retained.add(tex.source)
   }
   keep(k.scene.background);keep(k.scene.environment)
   // These borough-wide pages stay in the retail kit even when every
   // local store is briefly out of range during a trip through the park.
   keep(k.shared?.walkRetail?.skin?.map)
   keep(k.shared?.shopDepth?.uniforms?.atlasMap?.value)
   keep(k.shared?.shopGlyphs)
   keep(k.shared?.shopPanels)
   keep(k.shared?.shopGoods)
   keep(k.shared?.officeLobbyAtlas)
   if(departingMaps.size&&standby.size)for(const o of standby)o.roadReady.traverse(m=>{
     images(m.material,keep,seen)
     images(m.customDepthMaterial,keep,seen)
     images(m.customDistanceMaterial,keep,seen)
   })
   if(departingMaps.size)k.scene.traverse(o=>{
     if(!departingMaps.size)return
     images(o.material,keep,seen)
     images(o.customDepthMaterial,keep,seen)
     images(o.customDistanceMaterial,keep,seen)
   })
   for(const tex of departingMaps){
     // Preserve the upright paint source until an actual mesh has used
     // it. Its first builder may still need the original 2D context.
     if(store&&!canceled?.has(tex)&&!retained.has(tex.source))store.release(tex)
     if(k.renderer.properties.get(tex)?.__webglTexture){
       pressure.texels+=tex.image.width*tex.image.height
       pressure.freed++
     }else if(!k.prepare?.queued?.(tex))continue
     // A phased painter can leave before its first upload. Dispose also
     // detaches that queued page, without counting it as GPU reclamation.
     tex.dispose()
   }
   departingMaps.clear()
   pressure.sweeps++
   const elapsed=performance.now()-began
   pressure.ms+=elapsed
   pressure.peak=Math.max(pressure.peak,elapsed)
 }
 for(const [name,p] of Object.entries(window.Landmarks||{})){
  const members={},ids=(p.bins||[]).map(String)
  for(let id of ids)if(manifest.places[id])members[id]=manifest.places[id].p
  let poly=members[ids[0]]||[],north=p.north??29
  if(poly.length<3&&!Number.isFinite(p.lon)){console.warn('Missing landmark anchor',name);continue}
  let dims
  if(Number.isFinite(p.lon)){
    const [x,z]=project(p.lon,p.lat)
    dims={x,z,ry:theta-north*radians,w:p.w||80,depth:p.depth||80}
  }else dims=bounds(p.combine?Object.values(members).flat():poly,north)
  const b={id:ids[0],...dims,h:p.h||manifest.places[ids[0]]?.h||20,poly,members}
  p.init?.(k,b)
  const Y=p.absoluteY?0:h(b.x,b.z),walls=[],ignored=new Set((p.ignoreBins||[]).map(String))
  function toLocal(X,Z){return rotate(X-b.x,Z-b.z,-b.ry)}
  function toWorld(u,v){let [a,d]=rotate(u,v,b.ry);return [a+b.x,d+b.z]}
  for(let id of ids){
   skip.add(id)
   if(members[id]&&!ignored.has(id))walls.push(members[id])
  }
  for(const wall of p.walls||[])walls.push(wall.map(t=>toWorld(t[0],t[1])))
  let collision=walls.filter(v=>v.length>=3).map(a=>({box:bbox(a),a}))
  const cover=Object.values(members).filter(v=>v.length>=3).map(a=>({box:bbox(a),a}))
  // The street grid and district-specific ranges are fixed by init().
  // Use the same basis as toLocal without a fresh pair of coordinates
  // and trig calls at every site on each eight-metre streaming step.
  const [c,s]=rotate(1,0,-b.ry)
  // Keep every site in the same layout through skyline registration,
  // staging and handoff. Adding these fields at different times otherwise
  // makes the distance loop allocate new boxed numbers on long trips.
  const o={name,p,b,Y,cover,toLocal,toWorld,collision,c,s,
    near:p.nearRange??189,mid:p.midRange??665,
    far:Math.max(name==='liberty'?6350:2150,Math.min(6510,b.h*25)),
    current:-1,group:null,cache:new Map(),dist:Infinity,carAhead:0,carCache:false,carFace:Infinity,roadReady:null,
    desired:undefined,priority:undefined,walkRangeSquared:0,
    surveyTop:0,surveyHeight:0,surveyVisible:null,surveyComplete:false,
    batched:false,silhouette:null,packing:null,staged:null,stagedLevel:-1,failed:false}
  places.push(o)
 }
 // Index in world space. A move can check both axes several times,
 // including separate lookups for floor, headroom and collision. Keep
 // distant districts out of these hot loops, even if they have stairways.
 const station=places.find(o=>o.name==='subway'),bowery=places.find(o=>o.name==='bowery')
 const terminal=places.find(o=>o.name==='central')
 // Resolve only the modeled underground platform in terminal space.
 // The same street coordinate above it still uses the normal building
 // and sidewalk tests. Keep this separate from the Canal St subway.
 function underpass(x,z,y=k.eye.y){
   if(!terminal||k.flying||!window.CentralTracks?.underpass||
      Math.abs(x-terminal.b.x)>255||Math.abs(z-terminal.b.z)>255)return null
   const [u,v]=terminal.toLocal(x,z)
   const q=window.CentralTracks.underpass(u,v,y-terminal.Y-1.655)
   return Number.isFinite(q?.level)?q:null
 }
 const highLine=places.find(o=>o.name==='highline')
 // A building footprint is a vertical projection. The High Line deck
 // crosses low roofs and passes below a few cantilevered hotel slabs.
 // Keep the corresponding street walls solid when walking at grade.
 const crossings=new WeakMap()
 if(highLine){
   for(const o of places){
     if(o.b.x< -2430||o.b.x> -1120||o.b.z< -3440||o.b.z> -878)continue
     for(const [id,p] of Object.entries(o.b.members)){
       if(!p?.length)continue
       const [x,z,u,v]=bbox(p),base=h((x+u)/2,(z+v)/2)
       const top=manifest.places[id]?.h??1e4
       if(top<13||window.HighLineClearance?.[id])crossings.set(p,[base+top,base+(window.HighLineClearance?.[id]||0)])
     }
   }
 }
 function onViaduct(a,x,z){
   const pair=crossings.get(a)
   if(!pair)return false
   const y=k.eye.y-highLine.Y
   if(y<6.5)return false
   const deck=highLine.p.walk(...highLine.toLocal(x,z),y)
   if(!Number.isFinite(deck)||Math.abs(deck+1.655-y)>.47)return false
   const feet=highLine.Y+deck
   return pair[0]<feet+.05||pair[1]>feet+1.94
 }
 const surfaces=new Map(),solids=new Map(),gates=new Map(),ceilings=new Map(),empty=[]
 const locate=(x,z,unit=160)=>Math.floor(x/unit)*65536+Math.floor(z/unit)
 function index(grid,item,x,z,X,Z,unit=160){
   if(!Number.isFinite(x+z+X+Z))return
   const a=Math.floor(x/unit),b=Math.floor(z/unit),c=Math.floor(X/unit),d=Math.floor(Z/unit)
   for(let i=a;i<=c;i++)for(let j=b;j<=d;j++){
     const key=i*65536+j
     let cell=grid.get(key)
     if(!cell)grid.set(key,cell=[])
     cell.push(item)
   }
 }
 for(const site of places){
   const {b,p}=site
   for(const {box,a} of site.cover)index(ceilings,{site,a,box},...box)
   if(site===station||site===bowery)continue
   for(const {box,a} of site.collision)index(solids,{site,a,box},...box)
   const r=Math.max(340,b.w,b.depth)+40,x=b.x,z=b.z
   site.walkRangeSquared=r*r
   if(p.walk)index(surfaces,site,x-r,z-r,x+r,z+r,320)
   // Include empty courtyard and pier space around building polygons.
   // Call blocks in registry order, even on overlapping levels.
   if(p.block)index(gates,site,x-r,z-r,x+r,z+r,320)
 }
 function stationPoint(x,z,y=k.eye.y){
  if(k.flying)return null
  // Only the station that owns this layer can supply floors and gates.
  // Both station origins lie more than two street tiles apart.
  const site=station&&Math.abs(x-station.b.x)<180&&Math.abs(z-station.b.z)<180?station:bowery
  if(!site||Math.abs(x-site.b.x)>180||Math.abs(z-site.b.z)>180)return null
  const [u,v]=site.toLocal(x,z),feet=y-site.Y-1.655
  const q=site.p.walk(u,v,feet)
  if(Number.isFinite(q))return {site,u,v,feet,level:q+site.Y}
  return null
 }
 const aim=T&&k.camera?new T.Vector3():null
 // Only the few modeled subjects behind a fixed viewer need the middle
 // distance details. Nearby landmarks still keep their normal resolution.
 const glassTargets={
   liberty:[['oneworld','stateStreet','westStreetDeco','bowlingGreen'],['ellis']],
   empire:[['rockefeller','vanderbilt'],['chrysler','vanderbilt'],['madisonSquare','flatiron'],['oneworld','stateStreet'],['un'],['hudson']]
 }
 // Borrow a few near slots from the *next* stretch of road. Do not inflate
 // the resident radius around the viewer or the ground distance used by
 // floors, collisions, lighting, eviction and the skyline.
 const ahead=[],rank=[]
 let lead=0,focus=0,targetX=0,targetZ=0
 function roadDistance(o,x,z){
   const dx=x-o.b.x,dz=z-o.b.z
   const u=Math.max(0,Math.abs(dx*o.c-dz*o.s)-o.b.w*.5)
   const v=Math.max(0,Math.abs(dx*o.s+dz*o.c)-o.b.depth*.5)
   return Math.sqrt(u*u+v*v)
 }
 // Distances to the owner's actual parcels, projected along the travel
 // axis. One anchor can describe several buildings across both sides of
 // an avenue. The anchor's nearest corner is not always the first shop.
 function faceDistance(o,x,z,fx,fz,width){
   const ax=Math.abs(fx),az=Math.abs(fz)
   let front=Infinity
   for(let i=0;i<o.cover.length;i++){
     const b=o.cover[i].box
     const dx=(b[0]+b[2])*.5-x,dz=(b[1]+b[3])*.5-z
     const w=(b[2]-b[0])*.5,h=(b[3]-b[1])*.5
     if(Math.abs(dx*fz-dz*fx)>width+w*az+h*ax)continue
     const depth=dx*fx+dz*fz,half=w*ax+h*az
     if(depth+half>0)front=Math.min(front,Math.max(0,depth-half))
   }
   return front
 }
 function lookAhead(x,z,upper,warm,moved){
   // Negative marks an advance build that hasn't yet entered its native
   // near range. A detour must not award it another 42 m of hysteresis.
   for(let i=0;i<ahead.length;i++)ahead[i].carAhead=-1
   ahead.length=0
   lead=focus=0
   const car=k.playerCar
   if(!car?.active||car.boarding||!(car.speed>7)||warm||upper||moved>64||
      k.noCarLookahead||k.flying||k.cruising||k.photo?.active||!Number.isFinite(car.fx+car.fz))return
   const low=k.eco||k.quality==='low',cab=car.cockpit||car.tour
   const t=Math.min(1,(car.speed-7)/17),cap=low?1:3
   lead=t*(low?(cab?28:36):(cab?43:56))
   focus=k.noRoadFocus?0:Math.min(1,Math.max(0,(car.speed-9)/10))
   const reach=low?148:cab?197:226
   targetX=x+lead*car.fx
   targetZ=z+lead*car.fz
   // Last plan's exact distance gives a conservative, cheap rejection.
   // Only a resolved medium shell competes for a new promotion. Once
   // selected it keeps its slot while still approaching the footprint.
   for(let i=0;i<places.length;i++){
     const o=places[i]
     if(o.dist>Math.max(390,o.near+lead+8)+moved||o.failed)continue
     const carry=o.carAhead<0
     const edge=o.carFace=focus?faceDistance(o,x,z,car.fx,car.fz,carry?48:32):Infinity
     if(o.current!==1&&!(o.current===0&&carry))continue
     if(o.current===1&&o.cache.has(1)&&(!o.group?.visible||o.group!==o.cache.get(1)))continue
     // Longest useful reach goes to fronts on the approaching avenue.
     // Keep the original short side-street lookahead if slots are free.
     // Keep an admitted site through a lane change without granting
     // a new speed boost to facades on the next cross street.
     const zone=o.near+focus*Math.max(0,reach-o.near)+(carry?24:0)
     const front=edge<zone||carry&&edge===Infinity&&focus&&faceDistance(o,x,z,car.fx,car.fz,74)<zone
     // Long-radius side sites still have their normal full approach.
     if(!front&&!carry&&focus>=1&&o.cover.length&&edge===Infinity&&o.near>=115)continue
     const next=front?edge:roadDistance(o,targetX,targetZ)
     if(!front&&next>=o.near+(carry?8:0))continue
     const now=roadDistance(o,x,z)
     if(now<o.near)continue
     if(!front&&(now-next<lead*(carry?.09:.38)||!carry&&o.near>=135&&now-o.near>lead*.56))continue
     const score=carry?-1:front?next:400+next
     let j=ahead.length
     if(j===cap){
       if(score>=rank[j-1])continue
       j--
     }
     while(j&&score<rank[j-1]){rank[j]=rank[j-1];ahead[j]=ahead[j-1];j--}
     rank[j]=score
     ahead[j]=o
   }
   for(let i=0;i<ahead.length;i++)ahead[i].carAhead=1
 }
 function streetOrder(o){
   if(!lead)return o.dist
   const focused=focus&&o.dist<390&&o.carFace<343
   // Queue the street-facing middle shell early enough for its near
   // replacement to start promptly. Do not accelerate an outgoing tier.
   if(o.desired!==0)return focused&&o.desired===1&&o.current!==0?
     Math.min(o.dist,Math.max(82,o.carFace-126*focus)):o.dist
   const d=roadDistance(o,targetX,targetZ)
   const order=focused?Math.min(d,o.carFace-154*focus):d
   return Math.min(o.dist,Math.max(o.carAhead>0?30:15,order))
 }
 let subject
 function level(o,x,z,upper,warm){
  const q=o.b,dx=x-q.x,dz=z-q.z
  const u=Math.max(0,Math.abs(dx*o.c-dz*o.s)-q.w*.5)
  const v=Math.max(0,Math.abs(dx*o.s+dz*o.c)-q.depth*.5)
  const planSquared=u*u+v*v
  o.dist=Math.sqrt(planSquared)
  // At an observatory the rail is inches away, while the front doors
  // across the street may be over 300 m below. Use roof clearance for
  // visual detail, leaving plan distance intact for walking and solids.
  const gap=upper||k.flying?Math.max(0,k.eye.y-Math.max(o.Y+q.h,o.surveyTop||0)):0
  if(upper&&o.dist<10&&gap<35&&o.p.lifts)return 0
  if(o.carAhead){
    if(o.carAhead>0)return 0
    if(o.dist<o.near||o.current!==0)o.carAhead=0
  }
  const near=o.near+(o.current===0&&!o.carAhead?42:warm?34:0)
  if(planSquared+gap*gap<near*near)return 0
  if(subject?.includes(o.name))return 1
  // Preserve the roof fittings immediately below the railing, then
  // hand low blocks to their tiered survey meshes in both camera modes.
  if(o.batched&&(upper||k.flying)&&gap>172+(o.current===1?30:0)){
    return upper&&o.dist<(k.eco?79:142)+(o.current===1?21:0)&&gap<(k.eco?295:391)?1:-1
  }
  let mid=o.mid
  if(upper&&o.batched&&o.surveyHeight>195)mid=Math.max(mid,Math.min(k.eco?376:529,o.surveyHeight*2))
  if(o.current===1)mid+=55
  else if(warm)mid+=27
  if(planSquared+(gap*.65)**2<mid*mid)return 1
  if(o.batched)return -1
  return o.dist<o.far?2:-1
 }
 // A long jump can end on a stationary frame. Release old heavy detail
 // after an actual handoff, even if plan() never runs for that block again.
 const limits=[300,850,2600]
 function prune(o){
   if(!o.cache.size)return
   // A skipped block should not leave a new heavy interior in the normal
   // 425 m reversal cache. Retire it only *after* a visible replacement.
   if(o.carCache){
      const g=o.cache.get(0)
      if(o.desired===0&&!o.carAhead)o.carCache=false
      else if(o.desired!==0&&o.current!==0&&o.group!==g){
        if(g){flush(g);o.cache.delete(0)}
        o.carCache=false
      }
   }
   for(let lod=0;lod<3&&o.dist>limits[lod];lod++){
      const g=o.cache.get(lod)
      if(g&&o.group!==g&&o.current!==lod&&o.desired!==lod){
        flush(g);o.cache.delete(lod)
      }
   }
 }
 // Two detached groups at most on a warm driving start. They never
 // participate in draw submission, shader scans, shadow or scene traversal
 // before a real level request uses them. Keep their shared pages alive
 // while unrelated departures sweep scene-owned texture references.
 const standby=new Set()
 const driveStats={primed:0,primeMs:0,extra:0,packed:0,parked:0,used:0,abandoned:0}
 function releaseStandby(o){
   if(o.roadReady){flush(o.roadReady);driveStats.abandoned++}
   o.roadReady=null
   standby.delete(o)
 }
 function driveAllowed(){
   return !k.noDriveQueue&&!k.noCarLookahead&&!k.noRoadFocus&&!k.flying&&!k.cruising&&
     !k.eco&&k.quality!=='low'&&!k.menu?.open&&!k.photo?.active
 }
 async function primeDrive(x,z,stale){
   const car=k.playerCar
   if(!car||car.boarding||k.prepare||!k.stageGroup||!driveAllowed()||standby.size)return
   const yaw=k.camera?.rotation?.y
   const fx=car.active?car.fx:-Math.sin(yaw),fz=car.active?car.fz:-Math.cos(yaw)
   if(!Number.isFinite(fx+fz))return
   const first=[]
   for(const o of places){
     if(o.current!==1||o.desired!==1||o.staged||o.failed||!o.p.phased||o.near>97||
        o.dist>228||o.cache.has(0)||o.group!==o.cache.get(1)||!o.group?.visible)continue
     const d=faceDistance(o,x,z,fx,fz,29)
     if(d>192||d<12)continue
     first.push({o,d})
   }
   first.sort((a,b)=>a.d-b.d)
   const began=performance.now()
   for(let i=0;i<Math.min(first.length,2);i++){
     if(performance.now()-began>380)break
     const o=first[i].o
     do{
       if(stale()||car!==k.playerCar||k.prepare||performance.now()-began>775){
         if(o.staged&&o.stagedLevel===0){o.staged.cancel();o.staged=null}
         return
       }
       build(o,true,performance.now()+11,48)
       if(o.failed||o.roadReady)break
       if(globalThis.scheduler?.postTask)await globalThis.scheduler.postTask(()=>{})
       else await new Promise(done=>setTimeout(done,0))
     }while(o.staged)
   }
   driveStats.primeMs+=Math.round(performance.now()-began)
 }
 // The first regular slot owns any presentation. An extra CPU slice may
 // only work on the same job and stop with its result detached.
 function driveWork(deadline,admitted){
   const o=pending[0]
   if(!o||o.desired!==0||!o.p.phased||!k.stageGroup||o.roadReady||o.cache.has(0)||
      o.carFace>=252||!driveAllowed()||!admitted&&standby.size>=3)return false
   if(admitted)driveStats.packed++
   else driveStats.extra++
   if(admitted)pending.shift()
   build(o,!admitted,deadline,3)
   if(!admitted&&o.failed)pending.shift()
   return true
 }
 function createGroup(o,lod){
   const {b,Y}=o,name='Landmark · '+o.name+' · '+lod
   const construct=()=>k.group(0,Y,0,0,()=>o.p.build(k,b,lod))
   if(!k.stageGroup||!(lod===0?o.p.phased:lod===1?o.p.phaseMid:o.p.phaseFar))return k.inGroup(name,construct)
   o.stagedLevel=lod
   o.staged=k.stageGroup(name,construct)
 }
 function build(o,reserve=false,until=0,steps=1){
   const lod=reserve?0:o.desired
   if(lod===o.current)return
   if(lod>=0&&!o.cache.has(lod)){
     let g
     if(lod===0&&o.roadReady){
       g=o.roadReady
       o.roadReady=null
       standby.delete(o)
       driveStats.used++
       g.visible=true
       k.parent.add(g)
     }else{
       const t=performance.now()
       try{
         const before=k.edgeScale
         owner=o.name
         if(!before&&lod===2&&horizonFinish)k.edgeScale=512
         try{
           if(!o.staged)g=createGroup(o,lod)
           if(o.staged){
             do{g=o.staged.step()}while(!g&&--steps>0&&performance.now()<until)
             if(!g){if(!reserve)pending.unshift(o);return}
             o.staged=null
           }
         }finally{k.edgeScale=before;owner=null}
         if(horizonFinish)horizonFinish(g,o,lod)
         if(!g.userData.stageCount)g.userData.buildMs=Math.round(performance.now()-t)
       }catch(e){o.staged?.cancel();o.staged=null;console.error('While modeling '+o.name,e.stack);k.errors.push(o.name);o.failed=true;return}
       if(reserve){
         g.visible=false
         g.removeFromParent()
         g.userData.driveBoot=o.desired!==0
         if(g.userData.driveBoot)driveStats.primed++
         else driveStats.parked++
         o.roadReady=g
         standby.add(o)
         return
       }
     }
     if(lod===0)o.carCache=o.carAhead>0
     o.cache.set(lod,g)
   }
   o.current=lod
   const next=lod===-1?null:o.cache.get(lod)
   const show=()=>{
     if(o.current!==lod||next&&o.cache.get(lod)!==next)return
     o.silhouette?.(!next)
     if(o.group)o.group.visible=false
     o.group=next
     if(next)next.visible=true
     if(next&&(lod===2||lod===1&&!o.surveyComplete))k.prepare?.around?.(next)
     prune(o)
     afterWork()
     if(o.dist<210)k.shadowDirty=true
   }
   // A survey extrusion has no floor or guard rail. When jumping
   // directly to a deck, present the host's already warm materials
   // immediately. CityPrepare.before still stages its new shaders one
   // material at a time. Keep whole-building swaps for the other sites.
   const deck=lod===0&&o.p.lifts&&o.dist<10&&k.eye.y>o.Y+100
   if(next&&k.prepare&&!deck)k.prepare.swap(next,show,()=>o.current===lod&&o.cache.get(lod)===next,lead&&(lod===0||focus&&lod===1)?o.priority:o.dist)
   else {if(next&&store)store.view(next);show()}
 }
 function priority(o,x,z){
   // Sort the lift and terrace ahead of ground tiles even when they
   // share a footprint. Then warm the towers that define this vista
   // before spending the first frames detailing roofs behind the viewer.
   if(o.desired===0&&o.p.lifts&&o.dist<10)return -1
   if(o.current===0&&o.desired!==0)return Math.min(o.dist,159)
   if(o.desired<0)return o.dist
   const height=Math.max(o.b.h,o.surveyHeight||0)
   if(!aim||o.batched||height<70||(height<212&&o.silhouette))return o.dist
   const dx=o.b.x-x,dz=o.b.z-z,d=Math.hypot(dx,dz)
   const facing=(dx*aim.x+dz*aim.z)/Math.max(1,d)
   if(facing<.45)return o.dist
   if(!o.silhouette)return Math.min(o.dist,181+.065*d)
   return Math.min(o.dist,30+27*(1-facing)+21*d/height)
 }
 let heading=null,lastX,lastZ
 // A teleport can expose a thousand previously unseen meshes on the
 // far side of the old block. Relinquish that frontage to its complete
 // survey immediately. Let the normal work budget retire its geometry
 // so the jump itself doesn't synchronously delete every GPU buffer.
 // -2 invalidates outstanding prepare.swap callbacks and still differs
 // from -1, so even a complete unload goes through build() and prune().
 const departing=-2
 function distantHandoff(o){
  if(o.failed||o.current<0)return
  if(o.desired>=0){
    if(o.dist<=650||!o.surveyComplete||o.p.keepFar||o.desired<=o.current)return
  }
  o.current=departing
  if(o.group){
    o.silhouette?.(true)
    o.group.visible=false
  }
  if(!o.group&&o.desired<0)o.current=-1
 }
 // After a jump the old district can have hundreds of invisible groups
 // behind the new foreground in the queue. Use spare browser time to
 // release those owners while the next streets are being painted. Leave
 // every item in the normal queue until the instant it is processed.
 let handoff=0
 const hidden=o=>o.current===departing&&o.desired===-1&&o.dist>425&&
   o.group&&!o.group.visible&&!o.packing
 function releaseLater(){
   const ticket=++handoff
   if(!window.walk||typeof requestIdleCallback!=='function'||!pending.some(hidden))return
   function release(deadline){
     if(ticket!==handoff)return
     const start=performance.now()
     let i=pending.findIndex(hidden),count=0
     while(i>=0&&count<10&&deadline.timeRemaining()>1.8&&performance.now()-start<.75){
       const o=pending.splice(i,1)[0]
       build(o)
       count++
       i=pending.findIndex(hidden)
     }
     if(count){
       const ms=performance.now()-start
       pressure.idleGroups+=count
       pressure.idlePeak=Math.max(pressure.idlePeak,ms)
       pressure.idleMs+=ms
     }
     if(i>=0)requestIdleCallback(release)
     else if(departingMaps.size>=16&&deadline.timeRemaining()>8)retire()
   }
   // Preserve the fast reversal path. A later jump invalidates this
   // ticket, including any continuation already in the idle queue.
   setTimeout(()=>{
     if(ticket===handoff&&pending.some(hidden))requestIdleCallback(release)
   },140)
 }
 function order(x,z,upper){
  heading=upper&&aim?k.camera.rotation.y:null
  if(heading!==null)k.camera.getWorldDirection(aim)
  for(const o of pending){
    // At deck height the far skyline is the subject of the shot too.
    // Prepare its most distinctive outline before revealing open water.
    const harbor=z>2390&&o.desired===2
    o.priority=o.current===departing&&o.desired===-1?188:
      subject?.includes(o.name)&&o.desired===1?12:k.passenger&&o.desired>=0&&(o.name==='liberty'||o.name==='ellis')?25:
      harbor&&o.name==='oneworld'?33:
      harbor&&o.name==='liberty'?38:
      harbor&&(o.name==='stateStreet'||o.name==='westStreetDeco'||o.name==='bowlingGreen')?89:
      upper?priority(o,x,z):streetOrder(o)
  }
  pending.sort((a,b)=>a.priority-b.priority)
 }
 // Only an actual deferred swap needs to close over a site and its
 // previous mesh. Keep those callbacks out of the citywide distance loop.
 function deferOldLevel(o){
   const g=o.group
   const valid=()=>o.packing===restore&&g===o.group&&!g.visible
   const restore=()=>{
     if(o.packing!==restore)return
     o.packing=null
     if(g!==o.group||g.visible)return
     o.silhouette(false)
     g.visible=true
     if(o.dist<210)k.shadowDirty=true
   }
   if(k.prepare.defer(g,valid,restore,o.dist)){
     o.packing=restore
     o.silhouette(true)
     g.visible=false
   }
 }
 function plan(x,z,warm=false){
  pending.length=0
  const scope=k.scope?.s
  subject=scope&&glassTargets[scope.site.name]?.[scope.id]
  const elevation=k.eye.y-h(x,z),upper=elevation>100
  const passing=k.cruising&&k.flying&&elevation>60
  const moved=lastX===undefined?0:Math.hypot(x-lastX,z-lastZ)
  const jump=moved>500,arrival=moved>64
  lastX=x;lastZ=z
  if(arrival)k.prepare?.teleport?.()
  lookAhead(x,z,upper,warm,moved)
  for(let o of places){
   o.desired=level(o,x,z,upper,warm&&!upper)
   if(k.cruising&&o.desired>=0&&!subject?.includes(o.name)){
     // Defer cold shop interiors and street props during a fly-through.
     // Retain any warm close-up. Only let the skyline take over when
     // every part of this block is actually present in its draw range.
     if(o.desired===0&&!o.cache.has(0))o.desired=1
     if(o.desired===1&&!o.cache.has(1)&&o.current!==0){
       if(o.batched&&o.surveyVisible?.())o.desired=-1
       // A low block with its far model on screen already has its roof
       // and footprint. Leave that model in place during a fast overflight
       // instead of building street-level detail we will pass in seconds.
       // A cold site, tower, or lift still takes the normal handoff.
       else if(passing&&o.current===2&&o.cache.has(2)&&!o.p.lifts&&
         Math.max(o.b.h,o.surveyHeight||0)<70)o.desired=2
     }
   }
   // A turn can cancel a queued high mesh before its shader finishes.
   // Invalidate the old road swap now, while the mid shell is still shown.
   if(o.carAhead<0&&o.desired!==0&&o.current===0&&o.group?.visible&&o.group===o.cache.get(1)){
     o.current=1;o.carAhead=0
   }
   if(o.staged&&o.desired!==o.stagedLevel){o.staged.cancel();o.staged=null}
   if(o.packing&&(o.desired===0||o.dist<210||!o.surveyVisible()))o.packing()
   // One planning step of grace permits an immediate reversal. Never
   // accumulate hidden outgoing blocks across a sequence of rapid jumps
   // if the replacement worker hasn't had time to reach the old site.
   if(o.current===departing&&o.group&&o.dist>425&&!o.packing&&o.cache.get(o.desired)!==o.group){
     o.group=null
     if(o.desired<0)o.current=-1
   }
   if(jump)distantHandoff(o)
   // A return before the queued replacement ran can reattach the
   // already displayed group in this same frame, with no blank interval.
   if(o.group&&!o.packing&&!o.group.visible&&o.desired>=0&&o.cache.get(o.desired)===o.group){
     o.current=o.desired
     o.silhouette?.(false)
     o.group.visible=true
     if(o.dist<210)k.shadowDirty=true
   }
   // Even an avenue-wide jump can expose the backs of several blocks
   // at once. Keep the nearby street and every incomplete survey live.
   if(arrival&&o.group?.visible&&o.current>=0&&o.desired!==0&&o.cache.get(o.current)===o.group&&
      o.surveyComplete&&!o.p.keepFar&&o.dist>210&&o.surveyVisible?.()&&k.prepare?.defer)deferOldLevel(o)
   if(o.desired!==o.current&&!o.failed)pending.push(o)
   prune(o)
  }
  if(standby.size)for(const o of standby){
    if(o.desired!==0&&(!o.roadReady.userData.driveBoot||!k.playerCar||o.dist>255||jump||!driveAllowed()))releaseStandby(o)
  }
  if(jump||departingMaps.size>=16)retire()
  else afterWork()
  order(x,z,upper)
  if(jump)releaseLater()
 }
 function run(limit=1){
  // Turning at a rail does not cross a tile boundary. Reorder just the
  // remaining work on a substantial turn, never change the LOD in use.
  if(heading!==null&&pending.length>8&&Math.abs(heading-k.camera.rotation.y)>.61)order(k.eye.x,k.eye.z,true)
  for(let j=0;j<limit&&pending.length;j++)build(pending.shift())
  if(!pending.length&&(departingMaps.size||abandoned))retire()
 }
 // Prepare citywide lobby and facade pages after a park or waterfront
 // start. An ordinary street start usually has both sets already.
 // Run a single paint task per idle slot and give way to a foreground
 // owner immediately. No placeholder group belongs in the visible scene.
 let warming=false
 function warm(){
  if(warming||!k.shared||!k.streamPaint||!k.stageGroup||typeof requestIdleCallback!=='function')return
  const pages=[
    ['Office lobby artwork',()=>k.shared.officeLobbyAtlas,window.CityOfficeLobby?.prepare],
    ['Upper facade artwork',()=>window.CityUpper?.ready?.(k),window.CityUpper?.prepare]
  ].filter(([,ready,prepare])=>prepare&&!ready())
  if(!pages.length)return
  warming=true
  let job,by=performance.now()+140
  function paint(deadline){
    while(pages.length&&pages[0][1]()){
      job?.cancel();job=null
      pages.shift()
    }
    if(!pages.length)return
    // A stream of nearly exhausted deadlines must not reset the timeout.
    if(deadline.didTimeout||deadline.timeRemaining()>=2||performance.now()>=by){
      const [name,,prepare]=pages[0]
      job??=k.stageGroup(name,()=>prepare(k))
      const page=job.step()
      if(page){page.removeFromParent();job=null;pages.shift()}
      by=performance.now()+140
    }
    if(pages.length)requestIdleCallback(paint,{timeout:Math.max(1,by-performance.now())})
  }
  requestIdleCallback(paint,{timeout:140})
 }
 function step(x,z,y){
  const train=underpass(x,z,y)
  if(train)return train.level+terminal.Y
  const sub=stationPoint(x,z,y)
  if(sub)return sub.level
  for(const o of surfaces.get(locate(x,z,320))||empty){
   const dx=o.b.x-x,dz=o.b.z-z
   if(dx*dx+dz*dz>o.walkRangeSquared)continue
   let [u,v]=o.toLocal(x,z),q=o.p.walk(u,v,y-o.Y)
   if(Number.isFinite(q))return o.Y+q
  }
  return null
 }
 function free(x,z){
  const train=underpass(x,z)
  if(train)return !train.blocked
  const sub=stationPoint(x,z)
  if(sub)return !sub.site.p.block?.(sub.u,sub.v,.22,sub.feet)
  for(const {site,a,box} of solids.get(locate(x,z))||empty){
   if((site.dist<265||site.p.walk)&&x>box[0]&&x<box[2]&&z>box[1]&&z<box[3]&&contains(a,x,z)&&!onViaduct(a,x,z))return false
  }
  for(const o of gates.get(locate(x,z,320))||empty){
    if(o.dist>=265&&!o.p.walk)continue
    const [u,v]=o.toLocal(x,z)
    if(o.p.block(u,v,k.eye.y-o.Y))return false
  }
  return true
 }
 function roofed(x,z){
  for(const {site,box,a} of ceilings.get(locate(x,z))||empty){
    if(site.dist<=230&&x>=box[0]&&z>=box[1]&&x<=box[2]&&z<=box[3]&&contains(a,x,z))return true
  }
  return false
 }
 // A landmark may hide enclosed rooms once the viewer is outside their
 // sight lines. Keep the prepared shell and collision floors resident.
 // Resolve this list once, independently of the 8 m streaming cadence.
 const rooms=places.filter(o=>typeof o.p.prepareView==='function')
 function prepareView(){
   for(let i=0;i<rooms.length;i++){
     const o=rooms[i]
     if(o.group?.visible)o.p.prepareView(o.group,k.eye,o)
   }
 }
 return {places,pressure,pending,plan,run,warm,primeDrive,driveWork,driveStats,step,free,skip,station,bowery,stationPoint,roofed,prepareView}
}
})()
