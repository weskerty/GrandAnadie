'use strict'
// All widths, setbacks and setbacks at adjoining street walls are in metres.
// Keeping these boxes behind the shop glazing preserves real window recesses.
function mass(k,b){
 const fit=b.zone==='soho'&&window.SohoRooms?.get(String(b.id))
 if(fit?.whole)return
 const {box}=k,{h,w,depth:d}=b,top=b.streetH||h
 const stone=k.finish(/brick/i.test(b.mat)?['redbrick','sootbrick','brownbrick','buffbrick'][b.seed%4]:/iron/i.test(b.mat)?'cream':'limestone')
 const room=k.rooms.find(r=>r.b===b),cap=b.end||0
 let lower=cap?(b.zone==='north'?b.num===115?1.1:2.2:b.zone==='core'?1.2:b.zone==='south'?3.75:1.35):0
 const over=cap?.48:0,ground=room?.d??(b.zone==='soho'?1.65:4)
 k.front(b,()=>{
   // Local +z faces the street, and end identifies the cross-street corner.
   const volume=(base,peak,back,front,inset,mat,trim=0)=>{
     if(peak<base+.01||back<=front||w<=inset+trim*2)return
     box(-cap*inset/2,(base+peak)/2,-(back+front)/2,w-.008-inset-trim*2,peak-base,back-front,mat)
   }
   if(!fit)volume(-.165,4.65,d,ground,lower,0x352f2a)
   volume(4.65,top,d,b.cutCorner?1.13:.486,over,stone)
   const lip=b.cutCorner?1.13:.24
   if(!window.parts.lofts?.roof?.(k,b,top+.046,lip,d,over))
     volume(top-.024,top+.046,d,lip,over,b.roofFinish??0x544f4b)
   if(top<h-.02){
     const setback=Math.min(d-1.6,(b.setback??4)+.45)
     volume(top,h,d-.6,setback,over,k.finish('slate'),.53)
     volume(h-.045,h+.035,d-.5,setback-.12,over,b.roofFinish??0x88817b,.43)
   }
   if(b.zone!=='soho'){
     for(const s of [-1,1])if(cap!==s)box(s*(w*.5-.064),2.31,-(ground+.48)*.5,.127,4.67,ground-.48,stone)
   }
 })
}
function heroMass(k,list){
 for(const b of list){
  mass(k,b)
  if(b.zone==='core'&&b.end){
   if(b.num===55&&k.westBroome){k.westBroome();continue}
   const az=b.returnZ===0?0:Math.PI
   window.parts.lofts(k,{...b,w:b.depth,x:b.side*(7.7+b.depth*.5),z:b.returnZ+Math.cos(az)*.024,ry:az,depth:b.w},0)
  }
 }
}
// Secondary street façades are grouped by street face. Long views choose the
// cheap layer, while nearby rows have ornament, window profiles and lettering.
function sideBlocks(k,map){
 const batches=new Map(),layers=[]
 for(const b of map.lots){
  let key=b.street+'|'+b.side+'|'+(b.cross?map.X.findIndex(x=>b.x<x):map.Z.findIndex(z=>b.z<z))
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(b)
 }
 const label=(list,lod)=>'Street elevation · '+list[0].street+' · '+lod
 const loft=(b,lod)=>parts.lofts(k,b.cross?{...b,z:b.z-Math.sign(b.side)*.026}:b,lod)
 const row=(list,lod)=>k.inGroup(label(list,lod),()=>{for(const b of list)loft(b,lod)})
 // A whole elevation can comprise a dozen separate shops. Use the same
 // material batches, one lot per step, while the approach is still beyond
 // the old switch distance. Keep the complete distant row until handoff.
 function detail(layer,force){
   const {list}=layer
   if(!layer.job&&(force||!k.streamPaint||!k.stageGroup||!k.phases)){
     layer.near=row(list,0)
     return
   }
   const start=performance.now()
   const job=layer.job??=k.stageGroup(label(list,0),()=>k.phases(...list.map(b=>()=>loft(b,0))))
   do{
     const group=job.step()
     if(group){layer.near=group;layer.job=null;return}
   }while(force||performance.now()-start<1.65)
 }
 for(let list of batches.values()){
  const b=list[0],X=list.map(q=>q.x),Z=list.map(q=>q.z),max=Math.max,min=Math.min
  const padding=b.cross?max(...list.map(q=>q.w))/2:0,padZ=b.cross?0:max(...list.map(q=>q.w))/2
  let far=row(list,2)
  layers.push({list,far,near:null,x0:min(...X)-padding,x1:max(...X)+padding,z0:min(...Z)-padZ,z1:max(...Z)+padZ})
 }
 function dispose(layer){
  layer.job?.cancel();layer.job=null
  layer.near?.removeFromParent();layer.near?.traverse(m=>m.geometry?.dispose());layer.near=null
 }
 return {layers,update(x,z,force=false){
  let count=force?20:1,built=0
  const d0=k.eco?68:92,d1=d0+24
  for(const l of layers){l.dist=Math.hypot(Math.max(0,l.x0-x,x-l.x1),Math.max(0,l.z0-z,z-l.z1))}
  layers.sort((a,b)=>a.dist-b.dist)
  for(const l of layers){
   if(!l.near&&l.dist<(force||!k.streamPaint?d0:d1)&&count-->0){detail(l,force);built++}
   if((l.near||l.job)&&l.dist>d1+32)dispose(l)
   l.far.visible=!l.near||l.dist>d1;if(l.near)l.near.visible=!l.far.visible
  }
  return built
 },dispose(){for(const l of layers)dispose(l)}}
}
async function streetscape(k,map,progress,step){
 const {hero,lots,roads}=map
 const zones=['core','north','south'],byZone=Object.fromEntries(zones.map(z=>[z,hero.filter(b=>b.zone===z)]))
 k.roads=roads;k.survey=map;k.buildings=hero
 const prints=window.parts.interiors.prepare?.(k,map.hero)
 const call=(id,...args)=>{
   k.task=id
   const fn=window.parts[id]
   if(!fn)throw Error('Missing '+id)
   if(step.batch&&fn.steps){
     const it=fn.steps(k,...args)
     function next(){
       const t=performance.now()
       do{
         if(it.next().done){k.done[id]=true;return}
       }while(performance.now()-t<1.75)
       k.phases(next)
     }
     next()
   }else{fn(k,...args);k.done[id]=true}
 }
 // A direct SoHo start can construct whole sections synchronously. When
 // arriving on foot, keep the same order, roof cache and material bins.
 const phases=(jobs)=>{if(step.batch)k.phases(...jobs);else for(const fn of jobs)fn()}
 if(!k.done.materials)call('materials')
 progress('Laying stone and pavement')
 const pavement=()=>phases(roads.map(road=>()=>{
   k.buildings=road.zone?byZone[road.zone]:lots.filter(b=>b.street===road.street)
   call('street',road)
 }))
 if(step.batch){
   await step.batch('SoHo · pavement',pavement)
   await step.batch('Crossings',()=>intersections(k),false)
 }else{
   pavement()
   k.inGroup('Crossings',()=>intersections(k))
 }
 if(window.Landmarks?.sohoPrada){
   // The old pilot backing slab runs 2.5 m beyond Prince. Keep its
   // overhang out of the light well at 575, down to the inside wall.
   const fill=(x,z,X,Z)=>k.box((x+X)*.5,-.35,(z+Z)*.5,X-x,.3,Z-z,0x655e54)
   // The subfloor auditorium at 130 Mercer is within this slab.
   // Reuse its opening so the surface and the backing agree.
   const hall=window.Landmarks.sohoScholastic?.opening
   if(hall){
     const [x,z,X,Z]=hall
     fill(-163,-324.39,173,z)
     fill(-163,z,x,Z)
     fill(X,z,173,Z)
     fill(-163,Z,173,146.5)
   }else fill(-163,-324.39,173,146.5)
   fill(-163,-326.5,83.041,-324.39)
   fill(147.458,-326.5,173,-324.39)
 }else k.box(5,-.35,-90,336,.3,473,0x655e54)
 k.flush()
 await step('roads')
 k.regions=[]
 for(const z of zones){
  progress(z==='core'?'Opening Greene Street':z==='north'?'Building toward Prince Street':'Turning the corner at Broome')
  const list=k.buildings=byZone[z]
  const upper=()=>phases(z==='core'?
   ['king','west','east','iron'].map(id=>()=>call(id)):
   [...list.map(b=>()=>call(z==='south'?'southGreene':b.side===1?'northEast':'northWest',b)),()=>call('hardware')])
  if(step.batch)await step.batch('SoHo · '+z+' upper',upper)
  else upper()
  await step(z+' upper')
  k.shopWindows=new Map()
  const retail=()=>call(z==='core'?'retail':'boutiques')
  if(step.batch)await step.batch('SoHo · '+z+' retail',retail)
  else retail()
  await step(z+' retail')
  if(z==='core'&&prints){k.parent=k.scene;try{await prints}finally{k.parent=k.district}}
  const name='Shop interiors · '+z,fit=()=>call('interiors')
  const interior=step.batch?await step.batch(name,fit):k.inGroup(name,fit,true)
  k.regions.push({interior,z0:Math.min(...list.map(b=>b.z-b.w*.5)),z1:Math.max(...list.map(b=>b.z+b.w*.5))})
  if(step.batch)await step.batch('SoHo · '+z+' returns',()=>phases(list.map(b=>()=>heroMass(k,[b]))))
  else heroMass(k,list)
  await step(z+' gallery')
 }
 k.buildings=hero
 progress('Opening the side streets')
 const massing=()=>phases([...lots.map(b=>()=>mass(k,b)),()=>window.parts.lofts?.roof?.finish?.(k)])
 if(step.batch)await step.batch('SoHo · lofts',massing)
 else massing()
 await step('lots')
 k.secondary=sideBlocks(k,map)
 if(!k.deferInitialRows)k.secondary.update(k.eye.x,k.eye.z,true)
 await step('lofts')
 progress('Planting and lighting the streets')
 for(let id of ['props','plants','cars']){
  if(step.batch)await step.batch('SoHo · '+id,()=>call(id))
  else call(id)
  await step(id)
 }
 if(k.walkers?.populate){
   // A late arrival already has a simulation and renderer running. Yield
   // between blocks without adding invisible geometry to the district.
   if(step.batch&&k.walkers.populate.steps){
     const paths=k.walkers.populate.steps()
     let until=performance.now()+2.4
     while(!paths.next().done)if(performance.now()>=until){
       await step('walkers')
       until=performance.now()+2.4
     }
   }else k.walkers.populate()
   k.done.walkers=true
 }
 else if(parts.walkers)call('walkers')
 await step('walkers')
 k.flush()
}
