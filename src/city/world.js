'use strict'
;(()=>{
const {unit,zone,contains,closest}=CityGeo
// Disposing a street surface can also remove its companion mesh
// (e.g. the Peck Slip insert). Three's traverse snapshots child count,
// so its callbacks must never modify the graph being traversed.
function drop(group){
 if(!group)return
 group.removeFromParent()
 const queue=[]
 group.traverse(o=>{if(o.geometry)queue.push(o)})
 for(const o of queue)if(o===group||o.parent)o.geometry.dispose()
}
const key=(i,j)=>i+'_'+j,F=Math.floor,dist=(x,z,c)=>Math.hypot(Math.max(0,c.x-x,x-c.x-unit),Math.max(0,c.z-z,z-c.z-unit))
window.CityWorld=async function(k,plan,sky,horizon,bin,canopyBytes,portalBytes,signs,pause=()=>Promise.resolve()){
 const T=k.T,scene=k.scene,compact=k.quality==='low',low=compact||k.eco,G=CityGeometry
 k.time={value:0}
 const ids=new Set(plan.tiles),live=new Map(),waiting=new Map()
 const marks=CityLandmarks(k,plan)
 // One train shared by the two stations. Build the rolling stock only
 // when the station is first visited at pedestrian detail.
 if(marks.bowery&&marks.station&&window.CitySubwayService&&!k.preview)k.subTrain=window.CitySubwayService(k,marks)
 // Diagnostic only. Avoid walking every registered site on each tile
 // arrival or queued job when nothing is actually reading the counter.
 const stats={cells:0,surfaces:0,loads:0,failed:0,near:0,evictions:0,
   get nearReady(){return !dirty&&built(120)},
   get landmarks(){let n=0;for(const p of marks.places)if(p.current>=0)n++;return n},longest:0}
 const grandCentral=marks.places.find(site=>site.name==='central'),bridge=marks.places.find(p=>p.name==='brooklyn')
 await pause()
 const water=CityWater(k),skyline=CitySkyline(k,sky,marks.skip,bin,marks)
 await pause()
 const edges=window.CityHorizon&&horizon?CityHorizon(k,horizon):null
 const retail=k.portals=window.CityEntries?.(k,plan,portalBytes,signs,marks.skip)
 if(retail?.count)await window.CityShopRooms.prepare?.(k,pause)
 await pause()
 const eastSpans=['willis','thirdAveBridge','rfkHarlem'].map(n=>window.Landmarks?.[n]).filter(o=>o?.maskFurniture)
 const treeMasks=window.CityCanopyMasks(Object.fromEntries(marks.places.map(o=>[o.name,o.p])))
 const canopy=canopyBytes&&window.CityCanopy?.(k,canopyBytes,true),roofs=window.CityRoofs?.(k),aerial=window.CityAerial?.(k),ferries=window.CityFerries?.(k)
 await pause()
 const vendors=window.CityVendors?.(k),curbside=window.CityCurbside?.(k,marks),sheds=window.CitySheds?.(k,marks)
 const docks=k.docks=window.CityDocks?.(k,plan.docks)
 const busstops=k.busStops=window.CityBusStops?.(k)
 const t=CityTrees(k,canopy?.prepareAtlas)
 await pause()
 const motion={t,f:CityFurniture(k),m:CityMarkings(k),v:CityTraffic(k)}
 const rowboats=k.rowboats=window.CityRowboats?.(k),birds=window.CityBirds?.(k)
 await pause()
 if(window.CityWalkers)motion.p=CityWalkers(k)
 await pause()
 if(window.CityAmenities)motion.a=CityAmenities(k)
 const assets={road:CityPavement(k).mixed,walls:CityWalls(k),roof:roofs?.surface||new T.MeshStandardMaterial({vertexColors:true,roughness:.88})}
 assets.roofs=roofs
 k.shared.cityAssets=assets
 const parkland=window.CityParkland?.(k,assets.road,canopy),trace=window.CityGroundTrace?.(k)
 // The detailed SoHo blocks do not occur in the district survey archive.
 // Keep a low-cost layer visible in distant views, including flights back
 // from Midtown and the bridges. Match the landmark heights at the handoff.
 const shell=new T.Group()
 shell.name='SoHo · skyline'
 {
  const rows=[]
  for(let b of [...k.survey.hero,...k.survey.lots]){
   let p=plan.shell?.[b.id]
   if(!p?.length){
     p=[[-b.w*.5,0],[b.w*.5,0],[b.w*.5,-b.depth],[-b.w*.5,-b.depth]]
     p=p.map(v=>{let [x,z]=CityGeo.rotate(...v,b.ry);return [x+b.x,z+b.z]})
   }
   const winding=p.reduce((s,a,i)=>{const q=p[(i+1)%p.length];return s+a[0]*q[1]-q[0]*a[1]},0)
   if(winding>0)p=p.slice().reverse()
   const v=/Brick/.test(b.mat)?(b.seed%10):/Iron/.test(b.mat)?[16,17,18,19,20,22][b.seed%6]:16+b.seed%8
   rows.push([+b.id,Math.round(b.h*100),0,v,+b.date||1900,b.floors||5,455,5,0,b.address,p.flatMap(([x,z])=>[Math.round(x*100),Math.round(z*100)]),p.map(()=>-1),[],0,0])
  }
  G.buildings(k,{data:{b:rows},id:'SoHo',group:shell},assets,marks.skip,plan.streets)
  scene.add(shell);shell.visible=false
 }
 const q0=compact?130:low?168:198,q1=low?248:325,q2=low?350:475
 // The minimap, routing and curb queries need the entire survey. Only
 // low mode can postpone its distant meshes. Keep the full traffic
 // ring and reuse any street already built until its usual eviction.
 const surveyOnly=compact?new Set():null
 let surfaceRange=q2
 let lx=Infinity,lz=Infinity,ly=Infinity,need=[],ready=[],tasks=[],local=[],fronts=[],dirty=true,nshots=0,stamp=0
 // A burst of responses should only enqueue the new cells. Rebuilding
 // every resident row once per response and again once per setup can
 // measure the same shopfront dozens of times during a single stop.
 let sequence=0
 const byArrival=(a,b)=>a.order-b.order
 const byRange=(a,b)=>a.dist-b.dist
 const byTask=(a,b)=>a.priority-b.priority||byArrival(a.c,b.c)
 const byFront=(a,b)=>a.d-b.d||byArrival(a.c,b.c)
 function insert(queue,item,compare){
   // Insert after ties to keep the original order within each cell.
   let left=0,right=queue.length
   while(left<right){
     const i=(left+right)>>>1
     if(compare(queue[i],item)<=0)left=i+1
     else right=i
   }
   queue.splice(left,0,item)
 }
 function clearDetails(c){
   if(!c.detail)return
   for(const [id,o] of Object.entries(motion))if(c.used.has(id))o.dispose(c.detail)
   busstops?.dispose(c.detail)
   roofs?.dispose(c.detail)
   drop(c.detail);c.detail=null;c.used.clear()
 }
 function evict(c){
   surveyOnly?.delete(c)
   if(fitting?.c===c){
     fitting.steps.return()
     fitting=null
   }
   if(c.group){
    clearDetails(c)
    for(let l of c.near?.values()||[])if(l.group){retail?.switchRow(l,false);drop(l.group)}
    drop(c.group)
    skyline.visible(c.id,true)
   }
   if(c.controller)c.controller.abort()
   live.delete(c.id);c.dead=true;stats.evictions++
 }
 // During a covered jump only fetch and decode. Never expose speculative
 // rows to lane searches, camera height, traffic, or the renderer.
 let incoming=null
 function request(){
  while(waiting.size<6&&need.length){
   // A jump can return to a just-aborted tile before fetch.finally runs.
   // Keep its priority slot. The abort callback will resume this queue.
   if(waiting.has(need[0].id))break
   const c=need.shift()
   if(live.has(c.id))continue
   c.order=sequence++
   c.controller=new AbortController();waiting.set(c.id,c)
   if(incoming)incoming.set(c.id,c)
   else live.set(c.id,c)
   fetch('./tiles/'+c.id+'.json',{signal:c.controller.signal}).then(r=>{if(!r.ok)throw Error('Missing city tile '+c.id);return r.json()}).then(data=>{
    if(c.dead)return
    // The survey marker for the northeast stairs is replaced by the
    // open Bowery staircase. Keep the stairs on the opposite sidewalk.
    if(marks.bowery&&c.id==='4_-1'&&data.d?.f){
      data.d.f=data.d.f.filter(q=>q[2]!=='subway'||Math.abs(q[0]-705.74)>.19||Math.abs(q[1]+141.65)>.19)
    }
    c.data=data;c.controller=null
    window.CityCurbside?.fitSurvey?.(c)
    if(live.get(c.id)===c){
      if(dirty)ready.push(c)
      else insert(ready,c,byRange)
    }
    stats.loads++
   }).catch(e=>{
    if(c.dead)return
    // A speculative failure can retry through the real schedule.
    if(incoming?.get(c.id)===c){incoming.delete(c.id);return}
    stats.failed++;live.delete(c.id);k.errors.push(c.id);console.warn(e.message)
   }).finally(()=>{waiting.delete(c.id);request()})
  }
 }
 let revision=0,viewer
 function demand(x,z){
  let i0=F((x-q2)/unit),j0=F((z-q2)/unit),i1=F((x+q2)/unit),j1=F((z+q2)/unit)
  need=[]
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
   const id=key(i,j)
   if(!ids.has(id)||live.has(id))continue
   const c={id,x:i*unit,z:j*unit,used:new Set(),lod:-1}
   c.dist=dist(x,z,c);if(c.dist<=q2)need.push(c)
  }
  need.sort(byRange)
 }
 function prefetch(x,z){
  if(!incoming&&Math.abs(x-lx)+Math.abs(z-lz)<=8)return
  demand(x,z)
  const previous=incoming
  incoming=new Map()
  if(previous){
    // Keep the overlap on a redirect, including still pending requests.
    need=need.filter(c=>{
      const prev=previous.get(c.id)
      if(!prev)return true
      previous.delete(c.id);incoming.set(c.id,prev)
      return false
    })
    for(const c of previous.values()){c.dead=true;c.controller?.abort()}
  }
  request()
 }
 // The chase camera sits several metres behind the car. Look along
 // its heading, independent of camera pans, without moving the world
 // anchor for collisions, visibility, fetches or the walking camera.
 let lead=0,fx=0,fz=0,px=0,pz=0,tail=0,vx=0,vz=0,frontBias=82
 function schedule(x,z,warm=false){
  revision++
  lx=x;lz=z
   const car=k.playerCar
   lead=tail=0;frontBias=82
   if(!warm&&!k.flying&&car?.active&&!car.boarding&&car.speed>7&&Number.isFinite(car.fx+car.fz)){
     const fast=Math.min(1,(car.speed-7)/17),mirror=car.cockpit||car.tour
     lead=fast*(low?(mirror?23:37):(mirror?34:53))
     fx=car.fx;fz=car.fz
     px=x+fx*lead;pz=z+fz*lead
     // An ordinary shop can wait behind a district 82 m farther
     // away. At speed keep the closest district first, but interleave
     // approaching storefronts before the next long painting pass.
     frontBias-=fast*69
     const view=k.camera?.rotation
     if(!mirror&&!car.brake&&car.speed>16&&Math.abs(view?.x)<.4){
       vx=-Math.sin(view.y);vz=-Math.cos(view.y)
       if(vx*fx+vz*fz>.93)tail=Math.min(19,(car.speed-16)*2.5)
     }
   }
  if(incoming){
    // A redirect or canceled trip can resume at a different eye. Recheck
    // against that eye and let unresolved readers finish on the live path.
    stats.prefetched=stats.inflight=0
    for(const c of incoming.values()){
      if(dist(x,z,c)>q2){c.dead=true;c.controller?.abort();continue}
      live.set(c.id,c)
      if(c.data){ready.push(c);stats.prefetched++}
      else stats.inflight++
    }
    incoming=null
  }
  for(let c of live.values()){
   c.dist=dist(x,z,c)
   if(c.dist>q2+85)evict(c)
  }
  ready=ready.filter(c=>!c.dead)
  demand(x,z)
  skyline.plan(x,z);ly=k.eye.y;viewer=k.scope?.s;marks.plan(x,z,warm)
  request();dirty=true
 }
 // A 48 m shop bucket can straddle the next junction and a long
 // elevation can start well before its midpoint. Score the closest
 // facade edge in a narrow ellipse along the road. Keep every row in
 // the ordinary walking circle, even on a tight corner or a spin.
 function frontRange(row,d,above){
   const dx=row.x-lx,dz=row.z-lz
   if(dx*fx+dz*fz<=0||!row.l)return d
   let best=d*d
   for(const b of row.l){
     const x=b.x-px,z=b.z-pz,u=Math.cos(b.ry),v=-Math.sin(b.ry)
     const t=Math.max(-b.w*.5,Math.min(b.w*.5,-x*u-z*v))
     const a=x+u*t,r=z+v*t,side=a*fz-r*fx
     best=Math.min(best,a*a+r*r+side*side*(low?4.5:6)+above*above)
   }
   return Math.max(d-lead*2,Math.sqrt(best))
 }
 // Pay back some of the extra lead from the outer retention band
 // only. Protect the mirror, pans, braking, and long buildings that
 // reach the visible cross-street despite a distant bucket center.
 function behind(row){
   if((row.x-lx)*vx+(row.z-lz)*vz>=-58||!row.l)return false
   for(const b of row.l)if((b.x-lx)*vx+(b.z-lz)*vz+b.w*.5>=-24)return false
   return true
 }
 function queueCell(c,warm,altitude){
   stats.cells++
   if(c.dist<=216)insert(local,c,byArrival)
   // Extend the closest streets in the direction of fast travel.
   // The traffic solver retains the same middle ring on all sides.
   const close=compact&&lead?Math.min(c.dist,dist(px,pz,c)):c.dist
   let lod=altitude<=195&&close<q0+(c.lod===0?22:warm?16:0)?0:c.dist<q1+(c.lod===1?33:warm?21:0)?1:-1
   // Leave street furniture on the blocks already in view. While
   // crossing a block a second, build roads, roofs, cars and trees on
   // incoming tiles, then add the sidewalk layer when decelerating.
   if(k.cruising&&lod===0&&c.lod!==0)lod=1
   if(lod!==c.lod){
     const priority=lead&&lod===0?(compact?close:Math.min(c.dist,dist(px,pz,c))):c.dist
     insert(tasks,{c,lod,priority},byTask)
   }
   const near=low?58:78,enter=near+(warm?41:25),above=Math.max(0,altitude-70)
   const search=enter+lead*2
   for(const row of c.near.values()){
    if(!row.group&&(k.cruising||row.failed||above>=enter||
       Math.abs(row.x-lx)>=search||Math.abs(row.z-lz)>=search))continue
     let d=Math.hypot(row.x-lx,row.z-lz,above)
     if(lead&&(row.group?d>near+53:d<search))d=frontRange(row,d,above)
    if(!row.group&&d<enter)insert(fronts,{d,row,c},byFront)
     if(row.group&&(d>near+53||tail&&d>near+53-tail&&behind(row))){
       retail?.switchRow(row,false);drop(row.group);row.group=null
     }
    if(row.group)stats.near++
   }
 }
 function refresh(warm){
   tasks.length=fronts.length=local.length=0
   stats.cells=stats.near=0
   const altitude=k.eye.y-(k.height?.(lx,lz)||0)
   if(compact){
     // A viewer, a high terrace or free flight can see over the blocks.
     // At street level keep a margin outside even the warm traffic band.
     surfaceRange=k.flying||viewer||altitude>32?q2:274
     for(const c of surveyOnly)if(c.dist<=surfaceRange){
       surveyOnly.delete(c);ready.push(c)
     }
   }
   for(const c of live.values())if(c.group)queueCell(c,warm,altitude)
   ready.sort(byRange)
   dirty=false
 }
 function* setup(c,warm){
   if(compact&&c.dist>surfaceRange){surveyOnly.add(c);return}
  const group=c.group=new T.Group()
  group.name='Manhattan · '+c.id
  // A complex intersection can consume the entire frame allowance.
  // Preserve the skyline while the tile is detached. Closing the
  // generator restores ownership before eviction releases its meshes.
  function* pauseCell(){
    c.group=null
    try{yield}finally{c.group=group}
  }
  if(window.walk&&G.groundSteps){
    const layers=G.groundSteps(k,c,assets)
    try{while(!layers.next().done)yield* pauseCell()}
    finally{layers.return()}
  }else G.groundBatch(k,c,assets)
  if(k.pavingGroups)assets.road.userData.partition?.(c)
  if(k.travelFrame&&c.dist>85||window.walk&&k.playerCar&&!k.playerCar.active)yield* pauseCell()
  G.buildings(k,c,assets,marks.skip,plan.streets)
  scene.add(c.group);skyline.visible(c.id,false)
  if(c.dist<118)k.shadowDirty=true
  queueCell(c,warm,k.eye.y-(k.height?.(lx,lz)||0))
 }
 // Keep each intersection's scratch buffers exclusive while stepping
 // between modules. During flight also split the simpler roof and tree
 // tiles, including the ones directly below a high-altitude camera.
 let fitting=null
 function* setLOD(c,lod){
  const branch=lod>=0&&(c.data?.d||c.lots?.length)&&!c.dead?new T.Group():null
  const retain=branch&&c.used.has('v')&&motion.v.rebind?.(c.detail,branch,c.data.d?.v)
  // A filtered road list must still be detached and restored in the
  // same tick. Keep that uncommon handoff synchronous.
  // A newly placed car can be on the very first detailed tile. There
  // is no previous street furniture to preserve there. Pace its cold
  // entrances, poles and signs just as we do for an approaching block.
  // Keep the nearby upgrade of an already visible branch synchronous.
  // Once controls exist, ordinary walking and cycling share the same
  // per-frame street budget as driving. Startup still builds in bulk.
  const playing=k.travelFrame||window.walk
  const sliced=!!playing&&(k.flying?lod>=0:(c.dist>70||!c.detail)&&lod===0)&&(retain||!c.used.has('v'))
  clearDetails(c)
  c.lod=lod
  if(!branch)return
  if(retain)c.used.add('v')
  c.detail=branch
  branch.name='Street life · '+c.id
  c.group.add(branch)
  if(c.lots?.length)roofs?.tile(c.lots,branch,lod)
  if(sliced)yield
  for(let [id,mod] of Object.entries(motion)){
   if(id==='v'&&retain)continue
   let data=c.data.d?.[id]
   if(id==='t')data=mod.playTrees?.(c,data)??data
   if(id==='f'&&busstops&&!data)data=[]
   if(!data||lod===1&&(id==='p'||id==='f'))continue
   if(c.x>=-1600&&c.x<=-480&&c.z>=-7520&&c.z<=-6720&&'tfmp'.includes(id)&&window.CityTransverse?.mask)
     data=data.filter(p=>!window.CityTransverse.mask(p[0],p[1]))
   if(c.x< -3260&&c.z< -17600&&c.z> -18700&&id!=='t'&&window.Landmarks?.henryHudson?.maskFurniture)
     data=data.filter(p=>!window.Landmarks.henryHudson.maskFurniture(p[0],p[1],p[2]))
   if(id==='v'&&c.z< -18120&&c.z> -18450){
     const bridge=window.Landmarks?.broadwayBridge
     if(bridge?.railCut)data=data.filter(([x,z])=>!bridge.railCut(x,z)||bridge.vehicleGround(x,z)!=null)
   }
   if(id==='v'&&c.z< -17800&&c.z> -18200)data=data.filter(([x,z])=>x< -2855||x> -2691||z< -18028||z> -17924)
   if(id==='v'&&c.z>3140&&c.z<4730)data=data.filter(([x,z])=>x<380||x>1235||z<3280||z>4720)
   if((id==='f'||id==='p')&&c.z< -17900&&window.Landmarks?.broadwayBridge?.maskFurniture)data=data.filter(p=>!window.Landmarks.broadwayBridge.maskFurniture(p[0],p[1]))
   if(id==='t'){
     const hidden=treeMasks.forTile(c.x,c.z)
     if(hidden)data=data.filter(([x,z])=>!hidden(x,z))
   }
   if((id==='f'||id==='p')&&eastSpans.length&&c.z> -11800&&c.z< -10200)data=data.filter(p=>!eastSpans.some(o=>o.maskFurniture(p[0],p[1])))
   if((id==='f'||id==='p')&&window.Landmarks?.highbridge?.maskFurniture)data=data.filter(p=>!window.Landmarks.highbridge.maskFurniture(p[0],p[1]))
   if((id==='f'||id==='p')&&window.Landmarks?.riverside?.maskFurniture)data=data.filter(p=>!window.Landmarks.riverside.maskFurniture(p[0],p[1],id==='p'?-1:p[2]))
   if(id==='f'&&c.x< -730&&c.x>= -1094&&c.z< -6310&&c.z>= -6620&&window.Landmarks?.loebBoathouse?.maskFurniture)
     data=data.filter(p=>!window.Landmarks.loebBoathouse.maskFurniture(p[0],p[1],p[2]))
   if(id==='f'&&window.Landmarks?.harlemEast?.maskFurniture)data=data.filter(p=>!window.Landmarks.harlemEast.maskFurniture(p[0],p[1],p[2]))
   if(id==='f'&&window.Landmarks?.viaduct?.maskFurniture)data=data.filter(p=>!window.Landmarks.viaduct.maskFurniture(p[0],p[1],p[2]))
   if('fp'.includes(id)&&window.ReservoirMask)data=data.filter(p=>!window.ReservoirMask(p[0],p[1]))
   if(id==='f'&&busstops){
     const start=sliced?performance.now():0
     data=busstops.tile(c.id,data,branch,lod)
     if(sliced&&performance.now()-start>=.48)yield
   }
   c.used.add(id)
   if(sliced&&(id==='f'||id==='m')&&mod.stage)yield* mod.stage(data,branch,lod)
   else mod.tile(data,branch,lod)
   if(sliced)yield
  }
  if(lod===0){
    // Street vendors, dining sheds and curb bins each batch a whole
    // block. A dense avenue can exhaust the frame on any one of them.
    let start=sliced?performance.now():0
    vendors?.tile(c.id,branch)
    if(sliced&&performance.now()-start>=.48){yield;start=performance.now()}
    sheds?.tile(c,branch)
    if(sliced&&performance.now()-start>=.48)yield
    curbside?.tile(c,branch)
    window.CityWestMedians?.(k,c,branch)
  }
  if(c.dist<122)k.shadowDirty=true
 }
 function work(limit,warm=false){
  const start=performance.now()
  let n=0
  do{
   if(dirty)refresh(warm)
   if(fitting){
     if(fitting.steps.next().done)fitting=null
     n++
     continue
   }
   let a=ready[0]?.dist??1e6,b=tasks[0]?.priority??1e6,d=fronts[0]?.d??1e6,e=marks.pending[0]?.priority??marks.pending[0]?.dist??1e6
   if(a>21000&&b>21000&&d>21000&&e>21000)break
   // A fresh drive needs the ground to choose a lane. A courier may
   // already have checked out a bicycle while waiting for this same
   // surface to become visible. Start that tile ahead of long painters.
   const starting=a<=8&&e>=0&&(k.playerCar?!k.playerCar.active:
     k.fares?.active&&k.bikeRide&&!k.bikeRide.bike?.distance)
   if(!starting&&e<Math.min(a+32,b+15,d+frontBias,205)){
     marks.run(1)
   }else if(a<=Math.min(b+30,d+85)){
     let c=ready.shift()
     if(c&&!c.dead){
       const steps=setup(c,warm)
       if(!steps.next().done)fitting={c,steps}
     }
     else if(a===1e6)marks.run(1)
   }else if(b<d+15){
     const t=tasks.shift()
     if(t&&!t.c.dead){
       const steps=setLOD(t.c,t.lod)
       if(!steps.next().done)fitting={c:t.c,steps}
     }
   }else if(fronts.length){
     let {row,c}=fronts.shift()
     if(!c.dead&&!row.group){
      try{G.detail(k,row);stats.near++;k.shadowDirty=true}
      catch(e){row.failed=true;console.error(e);k.errors.push('detail')}
     }
   }else if(marks.pending.length)marks.run(1)
   else break
   n++
  }while(performance.now()-start<limit&&n<(warm?256:32))
  stats.longest=Math.max(stats.longest,Math.round(performance.now()-start))
  return n
 }
 const transverse=k.height?.polygon&&window.CityTransverse
 const lower=(x,z,road=false)=>transverse&&z> -7400&&z< -6700&&x< -570&&x> -1480?
   transverse.floorAt(k,x,z,road?-Infinity:k.eye.y):null
 function measure(x,z,road=false){
  // A raised chase camera can pass above an overpass. The car is
  // always constrained to the carriageway beneath the deck.
  const p=lower(x,z,road)
  if(p)return p.path?0:-.145
  let i=F(x/unit),j=F(z/unit),tile=live.get(key(i,j));return tile?.data?(tile.groundAt??=G.surfaceGrid(tile.data.g))((x-i*unit)*100,(z-j*unit)*100):null}
 function height(x,z){
  const p=lower(x,z)
  if(p)return p.y
  let deck=marks.step(x,z,k.eye.y)
  if(deck!==null)return deck
  const pier=water.piers?.floor(x,z)
  if(pier!=null)return pier
  if(!k.flying&&k.eye.y<(k.height?.(x,z)||0)+1.1&&marks.step(k.eye.x,k.eye.z,k.eye.y)!==null)return k.eye.y-1.655
  const inside=retail?.floor(x,z)
  if(inside!==undefined)return inside
  const front=k.stoop?.(x,z,k.eye.y)
  if(Number.isFinite(front))return front
  let v=measure(x,z)
  if(v===-.173||v===.019)v+=parkland?.lift?.(x,z,v)??0
  if(v===0||v===-.19||v===.007)v=k.shared.cityRamp?.(x,z,v)??v
  const base=(k.height?.(x,z)||0)+(v===null||v<-.3?0:v)
  return Math.max(base,parkland?.rockFloor?.(x,z)??-Infinity)
 }
 function valid(x,z,landing=false,feet){
  if(transverse&&z> -7401&&z< -6699&&x< -569&&x> -1481){
   const pass=transverse.pass(k,x,z,landing)
   if(pass!=null)return pass
  }
  let step=marks.step(x,z,k.eye.y)
  if(vendors?.blocked?.(x,z,landing?null:step,landing?null:k.eye))return false
  if(water.piers?.blocked(x,z,.23))return false
  if(step!==null&&!landing){
   if(Math.abs(k.eye.y-1.655-step)>.68&&
      !(Number.isFinite(feet)&&feet+.10>=step&&step>k.eye.y-1.655))return false
   return marks.free(x,z)
  }
  if(!landing&&k.eye.y<(k.height?.(x,z)||0)+1.1&&marks.step(k.eye.x,k.eye.z,k.eye.y)!==null)return false
  // A walkable pier can extend past the surveyed shoreline. Its deck
  // replaces the terrain check only, leaving gates and solid lots intact.
  const pier=water.piers?.floor(x,z),y=measure(x,z)
  if((pier==null&&(y===null||y<-.3||Math.abs(y+.135)<.001))||motion.f.entrances?.blocked(x,z))return false
  if(k.shopProps?.blocked(x,z,.226))return false
  if(!landing&&pier==null){
    const start=k.stoop?.(k.eye.x,k.eye.z,k.eye.y),end=k.stoop?.(x,z,k.eye.y)
    if(Number.isFinite(start)||Number.isFinite(end)){
       const top=end??((k.height?.(x,z)||0)+y)
       const from=start??(k.eye.y-1.655)
       if(Math.abs(top-from)>.406&&!(Number.isFinite(feet)&&feet+.1>=top&&top>from))return false
    }else if(k.eye.y-1.655>(k.height?.(x,z)||0)+.72&&!zone(x,z)){
      // An exposed park ledge can rise well above the terrain datum,
      // even though the next point is on the very same piece of rock.
      if(!Number.isFinite(feet)||!Number.isFinite(parkland?.rockFloor?.(k.eye.x,k.eye.z)))return false
    }
  }
  if(parkland?.blocked(x,z,feet,k.footMotion?.air?.103:.266)||curbside?.blocked?.(x,z)||k.steam?.blocked(x,z)||!marks.free(x,z))return false
  const shop=landing?null:retail?.site(x,z)
  if(shop&&!retail.valid(shop))return false
  for(let c of local)for(let b of c.lots||[]){
    if(shop&&b.room===shop.p)continue
    if(b.clearance&&k.eye.y<b.base+b.clearance)continue
    if(b.x0>x+.18||b.z0>z+.18||b.x1<x-.18||b.z1<z-.18)continue
    if(contains(b.shape,x,z)&&!b.holes.some(p=>contains(p,x,z)))return false
  }
  return true
 }
 // A landing can be requested while a new stream of lots is arriving.
 // Only choose confirmed, unoccupied ground. Foot navigation can enter the
 // covered frontages and interiors after descending outside them.
 function landingSite(x,z){
   if(motion.a?.blocked?.(x,z,.34))return false
   const here=live.get(key(F(x/unit),F(z/unit)))
   if(!here?.group||here.dead)return false
   const y=measure(x,z)
   // A surveyed pier deck can sit over a water or shoreline cell.
   // Require its loaded tile and every ordinary obstruction test.
   if((y===null||y<-.18||Math.abs(y+.135)<.001)&&!Number.isFinite(water.piers?.floor(x,z)))return false
   if(!valid(x,z,true)||marks.roofed(x,z)||water.piers?.covered?.(x,z)||docks?.blocked(x,z,.35))return false
   const [u,v]=motion.v.collide(x,z,.38)
   if(Math.abs(u-x)+Math.abs(v-z)>.004)return false
   for(let q of motion.v.drivers){
      if(q.elevated)continue
      const a=x-q.x,b=z-q.z
      if(Math.abs(a)>10||Math.abs(b)>10)continue
      if(Math.abs(a*q.dx+b*q.dz)<q.len*.5+1.5&&Math.abs(a*q.dz-b*q.dx)<q.width*.5+.44)return false
   }
   return true
 }
 // Prove only the negative case. A cold or distant tile still counts.
 // F searches up to 101.92 m. V projects onto a row within 196 m and
 // offsets at most 38 m along it and 5.33 m across it. Even the longest
 // road in this survey (148.04 m) fits the additional tile of slack.
 let flightIndex
 function emptyApproach(x,z,box){
   if(unit!==160||!Number.isFinite(x+z)||Math.max(Math.abs(x),Math.abs(z))>1e5||
      !Array.isArray(box)||box.length!==4||!box.every(Number.isFinite)||box[0]>box[1]||box[2]>box[3])return false
   const span=196+unit+.001
   const overlaps=(a,b,c,d)=>x>=a-span&&x<=b+span&&z>=c-span&&z<=d+span
   // Preserve the handmade district, park transverse and Broadway
   // lift span, all of which can supply a road outside the tile solver.
   if(overlaps(...box)||overlaps(-1480,-570,-7400,-6700)||overlaps(-2675,-2575,-18339,-18120))return false
   const i0=F((x-span)/unit),i1=F((x+span)/unit),j0=F((z-span)/unit),j1=F((z+span)/unit)
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
     const id=key(i,j)
     if(ids.has(id)||live.has(id))return false
   }
   // Only reached on an explicit transfer with no nearby cells. Piers
   // require a tile in landingSite too, but keep surveyed decks eligible.
   flightIndex??=Array.isArray(plan.tiles)&&ids.size>0&&ids.size===plan.tiles.length&&
     plan.tiles.every(id=>typeof id==='string'&&/^(?:0|-?[1-9]\d*)_(?:0|-?[1-9]\d*)$/.test(id))
   return flightIndex&&water.piers?.floor(x,z)==null&&marks.step(x,z,k.eye.y)==null
 }
 function collide(x,z,r=.19){
  if(lower(x,z))return busstops?.collide(x,z,r)||[x,z]
  const quay=water.piers?.collide?.(x,z,r)
  if(quay)[x,z]=quay
  const fence=motion.a?.collide?.(x,z,r,k.eye.y)
  if(fence)[x,z]=fence
  if(k.eye.y<(k.height?.(x,z)||0)+1.155&&marks.step(k.eye.x,k.eye.z,k.eye.y)!==null)return [x,z]
  if(k.eye.y-1.65>(k.height?.(x,z)||0)+.8&&!Number.isFinite(k.stoop?.(x,z,k.eye.y)))return [x,z]
  ;[x,z]=motion.v.collide(x,z,r)
  if(docks)[x,z]=docks.collide(x,z,r)
  if(busstops)[x,z]=busstops.collide(x,z,r)
  const shop=retail?.site(x,z)
  for(let c of local)for(const b of c.lots||[]){
   if(shop&&b.room===shop.p&&(shop.v<=0||Math.abs(shop.u)<.55))continue
   if(b.clearance&&k.eye.y<b.base+b.clearance)continue
   if(b.x0>x+.38||b.z0>z+.38||b.x1<x-.38||b.z1<z-.38)continue
   // A surveyed passage can cross the outer wall into a courtyard.
   // The open portion already has a matching cutout in valid().
   if(b.pedestrianGate?.(x,z))continue
   const p=b.shape
   let q=null
   for(let j=p.length-1,i=0;i<p.length;j=i++){
    const near=closest(p[j],p[i],x,z)
    if(!q||near[2]<q[2])q=near
   }
   // Use shoulder clearance here, as in the doors and prop solver.
   // Two unconditional 36 cm margins used to seal narrow walkways.
   const margin=Math.max(.22,r+.048)
   if(!q||q[2]>margin*margin||q[2]<.000001)continue
   let d=margin/Math.sqrt(q[2])
   if(contains(b.shape,x,z))d=-d
   x=q[0]+(x-q[0])*d;z=q[1]+(z-q[1])*d
  }
  return [x,z]
 }
 function address(x,z,yaw){
  const pier=water.piers?.address?.(x,z)
  if(pier)return pier
  if(k.eye.y>36&&x< -3260&&z< -17600&&z> -18700&&window.Landmarks?.henryHudson?.maskFurniture?.(x,z))return ['Henry Hudson Bridge','Spuyten Duyvil']
  if(k.eye.y>41&&window.Landmarks?.highbridge&&x> -2320&&x< -1800&&z< -14325&&z> -14600){
   const h=window.Landmarks.highbridge
   if(h.maskTrail(x,z)||h.maskFurniture(x,z))return ['High Bridge','Harlem River']
  }
  if(marks.station||marks.bowery){
    const sub=marks.stationPoint(x,z)
    if(sub&&sub.feet<-.435)return [sub.site===marks.bowery?'Bowery':'Canal Street','Subway · J / Z']
  }
  if(x> -102&&x< -75&&z> -4039&&z<= -3953&&grandCentral&&!k.flying){
    const [u,v]=grandCentral.toLocal(x,z),h=k.eye.y-grandCentral.Y
    const platform=window.CentralTracks?.underpass(u,v,h-1.655)
    if(platform&&!platform.blocked)return ['Grand Central',grandCentral.p.address(u,v,h)]
  }
  if(x>-134&&x< -37&&z>-3953&&z< -3868){
    const s=grandCentral
    return ['Grand Central',s?.p.address?.(...s.toLocal(x,z),k.eye.y-s.Y)||'Main Concourse']
  }
  if(x>-1049&&x< -940&&z>-4200&&z< -3780)return [z< -4072?'Duffy Square':'Times Square',z< -4072?'Broadway & 7th Avenue':'Broadway · Midtown']
  if(x>-372&&x< -75&&z>-1014&&z< -865)return ['Washington Square','Greenwich Village']
  if(Math.hypot(x+920,z+6224)<106)return ['Bethesda Terrace','Central Park']
  if(x>-301&&x< -113&&z>1465&&z<1655)return ['Memorial Plaza','Lower Manhattan']
  if(bridge&&bridge.dist<9)return ['Brooklyn Bridge','Pedestrian promenade']
  let candidates=new Map(),first=null,nearest=null,best=Infinity,ang=Math.sin(yaw),com=-Math.cos(yaw)
  for(let c of local){
    for(let r of c.data.r||[]){
      const val=closest([r[0]*.1,r[1]*.1],[r[2]*.1,r[3]*.1],x,z)
      let name=plan.streets[r[4]]?.replace(/\s+/g,' ').replace(/\b(\d+) (Avenue|Street)\b/g,(_,n,s)=>n+((n%100>10&&n%100<14)?'th':['th','st','nd','rd'][n%10]||'th')+' '+s)
      if(!name)continue
      const score=Math.sqrt(val[2])+(r[6]!==1&&r[6]!==6?3:0)
      if((candidates.get(name)??Infinity)>score)candidates.set(name,score)
    }
    for(let b of c.lots){
     let u=clampX(x,b.x0,b.x1)-x,v=clampX(z,b.z0,b.z1)-z,dist=Math.hypot(u,v)
     if(!b.address||dist>34)continue
     let score=dist+17*(1-(ang*u+com*v)/(dist||1))
     if(score<best){nearest=b;best=score}
    }
  }
  let [[s,l]=[],[t,d]=[]]=[...candidates.entries()].sort((a,b)=>a[1]-b[1])
  const lm=marks.places.find(o=>o.dist<15&&o.current===0)
  const street=s&&l<68?s:lm?.p.label||'Manhattan'
  const label=best<25&&nearest?.address?nearest.address:t&&d<95?'Near '+CityGeo.streetLabel(t):'New York City'
  return [CityGeo.streetLabel(street),CityGeo.streetLabel(label)]
 }
 function clampX(x,a,b){return Math.max(a,Math.min(b,x))}
 let deferredWork=0,cruising=false
 let travelFrame=0,restX,restY,restZ,restYaw,restPitch,spare=0
 function update(time,dt){
  const {x,z}=k.eye
  k.time.value=time
  k.subTrain?.at(time)
  let jump=false
  if(incoming||cruising!==!!k.cruising||Math.abs(lx-x)+Math.abs(lz-z)>(cruising?24:8)){
    jump=window.walk&&Number.isFinite(lx)&&Math.hypot(x-lx,z-lz)>500
    cruising=!!k.cruising
    schedule(x,z)
  }
  else if(Math.abs(ly-k.eye.y)>24){skyline.plan(x,z);marks.plan(x,z);ly=k.eye.y;viewer=k.scope?.s;dirty=true}
  else if(viewer!==k.scope?.s){viewer=k.scope?.s;marks.plan(x,z);dirty=true}
  if(compact&&k.flying&&surfaceRange<q2)dirty=true
  if(!need.length&&!waiting.size&&!ready.length&&!fitting&&stats.cells+(surveyOnly?.size||0)!==live.size)dirty=true
  // On an avenue a new set of tiles and several landmark transitions
  // arrive together. Pay for the plan first, then process the same
  // distance-ordered queue in short slices across the following frames.
  if(jump){
    // A cross-town jump has just detached the previous district and
    // started fetching new streets. Rebuild the collision list now.
    // Give the first new model the next frame, alongside the arrivals.
    refresh(false)
    spare=deferredWork=0
  }else if(k.arrival?.active){
    // Accelerate the same ordered builder under the map transition. Do
    // not start a second settle timer or spin on pending network fetches.
    work(low?7:11)
    spare=deferredWork=0
  }else if(k.travelFrame){
    const spent=performance.now()-k.travelFrame
    // A high pass or a cross-town jump requests many detailed streets
    // together. A parked vehicle or a steady hover can
    // afford more preparation time on a regular 60 Hz cadence. A few ms
    // of dispatch jitter should not strand the next street behind a
    // half-rate queue. Motion or a missed refresh restores the cap.
    const car=k.playerCar,anchor=car?.active?car:k.eye,angle=k.camera?.rotation
    const still=(!car||car.active&&!car.boarding&&!car.speed&&!car.drift&&!car.spin)&&
      anchor.x===restX&&anchor.z===restZ&&(!k.flying||anchor.y===restY)&&
      angle?.y===restYaw&&angle?.x===restPitch
    restYaw=angle?.y;restPitch=angle?.x
    const gap=k.travelFrame-travelFrame
    // When the district is complete its own post-frame batches have
    // stopped. Return that time to the remaining distant facade work.
    const limit=low?.6:k.flying?k.districtReady?2.4:1.4:2.5
    const steady=still&&!k.cruising&&gap>=14&&gap<22
    spare=steady?Math.min(limit,Math.max(0,spare+(gap<18.5?.22:-.38))):0
    restX=anchor?.x;restZ=anchor?.z;restY=anchor?.y;travelFrame=k.travelFrame
    const budget=Math.min((k.flying?2:1.5)+spare,12.6-k.drawCost-spent)
    // An idle taxi can take several ms before reaching this function.
    // Use the measured time still available on a steady frame, without
    // raising the total allowance or competing with a slow renderer.
    const admitted=spent<1.55+spare*.5||steady&&spent<3.8&&budget>.3||++deferredWork>=2
    let ran=false
    // A nearly spent frame used to admit a single 0.12 ms item every
    // other draw, turning tiny paint stages into seconds of queueing.
    // Use only measured spare room and the winning street-facing job.
    if(!low&&!k.noDriveQueue&&!dirty&&!fitting&&car?.active&&!car.boarding&&car.speed>14&&!k.flying&&
       spent<4.25&&gap>0&&gap<36&&(!admitted||budget<.5)){
      const spareForRoad=Math.min(.5,Math.min(15.3,gap-.7)-k.drawCost-spent)
      const m=marks.pending[0]
      if(spareForRoad>.24&&m&&m.priority<Math.min((ready[0]?.dist??1e6)+32,
         (tasks[0]?.priority??1e6)+15,(fronts[0]?.d??1e6)+frontBias,205)){
        const start=performance.now()
        ran=marks.driveWork(start+spareForRoad,admitted)
        if(ran)stats.longest=Math.max(stats.longest,Math.round(performance.now()-start))
      }
    }
    if(admitted){
      if(!ran)work(Math.max(.12,budget))
      deferredWork=0
    }
  }else work(low?2.2:k.flying?2.7:4)
  retail?.update(x,z)
  for(let o of Object.values(motion))o.update?.(time,dt)
  rowboats?.update(time,dt);birds?.update(time,dt)
  water.update(time,dt);edges?.update(time,dt);aerial?.update(time,dt);ferries?.update(time,dt);canopy?.update(time,dt);parkland?.update(time,dt);trace?.update();docks?.update(time,dt)
 }
 function built(range){
   return !need.some(c=>c.dist<range)&&![...waiting.values()].some(c=>c.dist<range)&&!ready.some(c=>c.dist<range)&&
    !fronts.length&&(!fitting||fitting.c.dist>=range)&&!tasks.some(t=>t.c.dist<range)&&!marks.pending.some(p=>(p.priority??p.dist)<range)
 }
 // While the scene is live, the regular animation frame owns geometry,
 // shop detail and GPU preparation. A second timer-driven work(24) loop
 // can consume a whole frame before the next input event gets a turn.
 // During startup there is no animation loop yet.
 async function arrive(x,z,range=180){
   // main() is about to settle the startup camera. Starting a second
   // settle here would invalidate its ticket and validate an empty street.
   if(k.initialArea)return k.initialArea
   if(!window.walk)return settle(x,z,range)
   const district=k.ensureDistrict?.(x,z)
   const X=k.eye.x,Z=k.eye.z
   const moved=()=>Math.abs(k.eye.x-X)+Math.abs(k.eye.z-Z)>8
   let frames=0,elapsed=0,last=performance.now()
   while(elapsed<16500){
     const time=await new Promise(requestAnimationFrame)
     if(moved())return
     // A program transfer temporarily suspends the normal tile loop.
     // Never validate a new street until it has had a chance to build.
     if(!document.hidden&&!k.directory?.open&&!k.driveHelp?.open&&!k.arrival?.preparing){
       elapsed+=Math.min(200,Math.max(0,time-last))
       // The update following a jump schedules the local tiles. It may
       // still be queued behind us in this frame's callback list.
       if(++frames>1&&Math.abs(lx-k.eye.x)+Math.abs(lz-k.eye.z)<=8&&!dirty&&built(range))break
     }
     last=time
   }
   if(district)await district
   if(busstops?.pending)await busstops.settle()
 }
 async function settle(x,z,range=180,preheat=null){
  const district=k.ensureDistrict?.(x,z)
  // On the first street only, build into the existing retention bands.
  // Allow a camera change or the first few metres of acceleration without
  // rebuilding full bus stops and shopfronts on that same frame. Keep a
  // margin inside each band so the other side doesn't immediately drop.
  const warm=range===Infinity&&!k.prepare&&!k.flying
  schedule(x,z,warm)
  // Avoid competing work loops and a stale room rebuild after a second
  // jump. A preset can move the camera before the next update schedules
  // the new tiles. Compare against the starting eye, not the requested
  // centre, since the latter can be a doorway ahead of the player.
  const ticket=revision,X=k.eye.x,Z=k.eye.z
  const stale=()=>ticket!==revision||Math.abs(k.eye.x-X)+Math.abs(k.eye.z-Z)>8
  const start=performance.now()
  // A graphics driver can hold the submission thread for seconds during
  // the first link. Do not silently abandon half the starting street when
  // a driver pause uses up the network timeout. Give the builder its own
  // bounded work time, with the usual limit on a stalled fetch.
  let spent=0
  const ceiling=warm?90000:16500
  let turns=0
  while(spent<16500&&performance.now()-start<ceiling){
   if(stale())return
   const began=performance.now()
   const worked=work(24,warm)
   preheat?.()
   if(built(range))break
   // Long runs of ready work can accumulate a nested timer delay after
   // every slice. Occasionally yield through an ordinary task instead.
   // Leave the compiler its regular timer turns and never change waits
   // for network reads, stalled queues, quick starts or travel.
   if(warm&&worked&&!waiting.size&&!need.length&&++turns%5===0&&typeof globalThis.scheduler?.postTask==='function')
     await globalThis.scheduler.postTask(()=>{})
   else await new Promise(r=>setTimeout(r,0))
   spent+=Math.min(44,performance.now()-began)
  }
  if(district)await district
  if(busstops?.pending)await busstops.settle()
  if(stale())return
  if(warm&&k.playerCar&&!marks.pending.length){
    await marks.primeDrive(x,z,stale)
    if(stale())return
  }
  retail?.update(x,z,true)
  await k.prepare?.settle()
 }
 function pending(){return waiting.size+need.length+ready.length+tasks.length+(fitting?1:0)+fronts.length+marks.pending.length+(busstops?.pending||0)}
 return {shell,aerial,canopy,parkland,trace,docks,birds,rowboats,ferries,measure,height,valid,landingSite,collide,address,arrive,settle,prefetch,update,marks,stats,live,plan,motion,water,pending,skyline,
   emptyApproach,nearReady:(range=190)=>!dirty&&built(range)}
}
})()
