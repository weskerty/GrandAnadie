'use strict'
// One lease per attachment, shared only while a live owner or a spare is
// still waiting for reflection. No GL state queries or access to the DOM.
function cityStages28(gl){
 const stages=[new Map(),new Map()]
 let leases=new WeakMap()
 let known=null,trim=null,bank=null,lost=false
 const stats={attempts:0,masked:0,original:0,issued:0,compiled:[0,0],hits:[0,0],refs:0,live:0,peak:0,releases:0}
 function bind(db){
  const plan=db?.thin
  if(lost||!plan||plan.v!==1||plan.rows?.length!==db.sources.length)return false
  const grouped=new Map()
  for(let i=0;i<plan.rows.length;i++){
   const row=plan.rows[i]
   if(!Array.isArray(row)||!(row[0]>0)||typeof row[1]!=='string')return false
   let bucket=grouped.get(row[0])
   if(!bucket)grouped.set(row[0],bucket=[])
   bucket.push(i)
  }
  bank=db
  trim=[]
  known=grouped
  return true
 }
 function source(raw){
  const rows=known?.get(raw.length)
  if(!rows)return raw
  const {sources,pool,thin}=bank
  match:for(const i of rows){
   const code=sources[i]
   let end=0
   for(let p=0;p<code.length;p++){
    const line=pool[code[p]]
    if(p&&raw.charCodeAt(end++)!==10)continue match
    if(!raw.startsWith(line,end))continue match
    end+=line.length
   }
   if(end!==raw.length)continue
   let bits
   try{bits=atob(thin.rows[i][1])}catch{return raw}
   if(bits.length!==Math.ceil(code.length/8))return raw
   const parts=[]
   for(let n=0;n<code.length;n++){
    if(!(bits.charCodeAt(n>>3)&(1<<(n&7))))continue
    const j=code[n]
    parts.push(trim[j]??=pool[j].split('//',1)[0].trim())
   }
   if(parts[0]!=='#version 300 es')return raw
   stats.masked++
   return parts.join('\n')
  }
  return raw
 }
 function acquire(type,raw){
  if(lost)return null
  const text=source(raw),stage=type===gl.VERTEX_SHADER?0:1,table=stages[stage]
  stats.attempts++;stats.original+=raw.length
  let q=table.get(text)
  if(!q){
   const s=gl.createShader(type)
   if(!s)return null
   gl.shaderSource(s,text);gl.compileShader(s)
   q={s,n:0,table,text}
   table.set(text,q);leases.set(s,q)
   stats.compiled[stage]++;stats.issued+=text.length
   stats.peak=Math.max(++stats.live,stats.peak)
  }else stats.hits[stage]++
  q.n++;stats.refs++
  return q.s
 }
 function drop(s){
  if(lost||!s)return
  const q=leases.get(s)
  if(q){
   stats.refs--
   if(--q.n)return
   q.table.delete(q.text);leases.delete(s)
   stats.releases++;stats.live--
  }
  gl.deleteShader(s)
 }
 function clear(){
  lost=true
  stages[0].clear();stages[1].clear()
  known=null;bank=null;trim=null;leases=new WeakMap()
  stats.live=0;stats.refs=0
 }
 return {bind,source,acquire,drop,stats,clear}
}

'use strict'
// Program preflight on desktop WebGL2. The bank is just text expanded by
// this same release. A program transfers to Three only if both shaders
// and the requested position binding match byte for byte. No serialized
// drivers, compiled binaries, preferences or browsing data.
window.CityPipeline=function(k,scope){
 // The expanded sources are the highp, logarithmic-depth HDR path.
 // A separate catalogue covers the smaller direct-rendering tiers.
 const caps=k.renderer.capabilities,direct=!!k.eco
 if((!direct&&!k.lens?.target)||!caps?.logarithmicDepthBuffer||caps.precision!=='highp'||!k.T.WebGLRenderer.cityReflect)return
 const gl=k.renderer.getContext()
 const ext=gl.getExtension('KHR_parallel_shader_compile')
 if(!ext||typeof DecompressionStream!=='function')return
 const sleep=ms=>new Promise(r=>setTimeout(r,ms))
 const stats={poll:[],evicted:0,currentEvictions:0,sent:0,done:0,rejected:0,peak:0,ms:0,used:0,miss:0,skipped:0,covered:0}
 // A long drive can cross a dozen landmark clusters. On higher-thread
 // Windows desktops the first new links during motion regularly stalled
 // presentation for seconds. Pay for a wider set while the street loads,
 // then keep it across jumps. Smaller devices keep the local queue.
 // Both paths use the original materials and camera resolution.
 const nav=globalThis.navigator
 const desktop=nav&&(nav.userAgentData?.platform==='Windows'||nav.platform==='Win32')&&
   nav.hardwareConcurrency>=12&&nav.deviceMemory>=8
 const city=!direct&&(scope==='city'||scope!=='near'&&!!desktop)
 const limit=city?1024:455
 stats.scope=direct?'direct':city?'city':'near'
 stats.spareLimit=limit
 const stages=k.renderer.cityStages28=cityStages28(gl)
 stats.sources=stages.stats
 const reserved=new Map(),seen=new Map(),active=new Set(),repeat=new WeakSet()
 const handles=new WeakMap(),exercised=new WeakSet(),layouts=new Map()
 const key=(v,f)=>(v.length*131071+f.length)
 let lost=false,generation=0,busy=false,advance=0,tracking=null
 const airborne=()=>k.flying&&!k.passenger
 function lookup(m,v,f,attr){
   const items=m.get(key(v,f))
   if(items)for(const q of items)if(q.a===attr&&q.v===v&&q.f===f)return q
 }
 function add(m,v,f,a,program){
   const id=key(v,f)
   let list=m.get(id)
   if(!list){list=[];m.set(id,list)}
   const record={v,f,a,program}
   list.push(record)
   return record
 }
 function remove(m,q){
   const id=key(q.v,q.f),list=m.get(id)
   if(!list)return
   const n=list.indexOf(q)
   if(n!==-1)list.splice(n,1)
   if(!list.length)m.delete(id)
 }
 // On a return visit, only handles still owned by the renderer count.
 // Materials disposed with a district must not make a cold street seem
 // ready. Keep a weak reference by owner, no call to getShaderSource.
 function refresh(){
   seen.clear()
   for(const owner of k.renderer.info.programs){
     const s=owner.program&&handles.get(owner)
     if(s&&!lookup(seen,s.v,s.f,s.a))add(seen,s.v,s.f,s.a).source=s
   }
 }
 function take(v,f,a,owner){
   if(lost)return
   if(owner)handles.set(owner,{v,f,a})
   if(tracking&&!lookup(seen,v,f,a))add(seen,v,f,a).source=owner&&handles.get(owner)
   const q=lookup(reserved,v,f,a)
   if(!q){stats.miss++;return}
   if(owner&&q.job)handles.get(owner).job=q.job
   if(owner&&q.streams)handles.get(owner).streams=q.streams
   active.delete(q)
   remove(reserved,q)
   if(q.program.info)stats.preparedHits=(stats.preparedHits||0)+1
   stats.used++
   return q.program
 }
 k.renderer.warmProgram=take
 k.renderer.domElement.addEventListener('webglcontextlost',()=>{
   lost=true;seen.clear();reserved.clear();active.clear();stages.clear();k.renderer.warmProgram=null;k.renderer.cityStages28=null
 },{once:true})
 function shader(p,kind,src){
   const s=gl.createShader(kind)
   if(!s)return
   gl.shaderSource(s,src)
   gl.compileShader(s)
   gl.attachShader(p,s)
   return s
 }
 function attach(p,kind,raw){
   const s=stages.acquire(kind,raw)
   if(s)gl.attachShader(p,s)
   return s
 }
 function release(record){
   const {program:p,v,f}=record
   if(v)stages.drop(v)
   if(f)stages.drop(f)
   if(p)gl.deleteProgram(p)
 }
 function submit(vSource,fSource,slot,rank,streams,job){
   if(slot&&slot[0]!==0)return false
   const a=slot?.[1]??null
   const ready=lookup(reserved,vSource,fSource,a)
   if(ready){ready.generation=generation;ready.rank=rank}
   const existing=lookup(seen,vSource,fSource,a)
   if(job&&existing?.source)existing.source.job=job
   if(streams&&existing?.source)existing.source.streams=streams
   // A handful of materials re-enter with another owner on a single trip.
   // Keep one unclaimed handle ready there even if the initial scene also
   // has an owner. Never hand the same program to two uniform caches.
   if(ready||existing&&!repeat.has(job)){
     stats.skipped++;return false
   }
   const p=gl.createProgram()
   if(!p)return false
   const v=attach(p,gl.VERTEX_SHADER,vSource),f=attach(p,gl.FRAGMENT_SHADER,fSource)
   if(!v||!f){release({program:p,v,f});return false}
   if(slot)gl.bindAttribLocation(p,slot[0],a)
   gl.linkProgram(p)
   const q=add(reserved,vSource,fSource,a,{program:p,v,f})
   q.generation=generation;q.rank=rank;q.streams=streams;q.job=job
   active.add(q)
   stats.sent++
   return true
 }
 function check(){
   const start=performance.now()
   const n=active.size
   for(let i=0;i<n&&performance.now()-start<3;i++){
     const q=active.values().next().value
     const p=q.program.program
     if(!gl.getProgramParameter(p,ext.COMPLETION_STATUS_KHR)){
       active.delete(q);active.add(q);continue
     }
     if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
       stats.rejected++
       remove(reserved,q)
       release(q.program)
     }else q.program.valid=true
     active.delete(q);stats.done++
   }
   stats.checkMs=Math.max(stats.checkMs||0,Math.round(performance.now()-start))
 }
 async function fetchBank(signal){
   const r=await fetch(direct?'data/direct-programs.bin':'data/scene-programs.bin',{signal})
   if(!r.ok||+r.headers.get('content-length')>8e6)return
   const o=await new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).json()
   if(o.ver!==1||!o.jobs?.length||o.jobs.length>4096||!o.pool?.length||!o.sources?.length)return
   if(!stages.bind(o)&&direct)return
   if(Array.isArray(o.repeat))for(const i of o.repeat.slice(0,32)){
     if(Number.isInteger(i)&&i>=0&&i<o.jobs.length)repeat.add(o.jobs[i])
   }
   return o
 }
 function select(db,x,z,radius,transfer){
   const candidates=[],limit=radius*radius,air=airborne()
   const starts=new Map()
   if(!transfer)for(const j of db.jobs)for(const p of j[3]||[]){const key=p[0]*65536+p[1];starts.set(key,(starts.get(key)||0)+1)}
   for(const job of db.jobs){
     const visits=job[3]
     let d=visits?.length?Infinity:0,weight=Infinity
     if(visits)for(const [u,w] of visits){
       const dist=(u-x)**2+(w-z)**2
       d=Math.min(d,dist)
       // A recording's boot snapshot overlaps most of this view's
       // normal load. Select unique street transitions first. By the
       // end of the queue we can skip duplicate slots automatically.
       const bulk=!transfer&&dist<92**2&&starts.get(u*65536+w)>205
       weight=Math.min(weight,dist+(bulk?limit+1:0))
     }
     // At full flight speed we can cross several districts before a new
     // program finishes. Keep the measured flyover set ahead of the far
     // more numerous close-up details, regardless of the takeoff point.
     if(air&&job[4])candidates.push([d-1e12,job])
     else if(d<=limit)candidates.push([Number.isFinite(weight)?weight:d,job])
   }
   candidates.sort((a,b)=>a[0]-b[0])
   return candidates.map(q=>q[1])
 }
 // Optional work. A failed or stalled response must not hold startup.
 const bank=new Promise(resolve=>{
   const abort=new AbortController()
   const limit=setTimeout(()=>{resolve(null);abort.abort()},10500)
   fetchBank(abort.signal).catch(()=>null).then(db=>{clearTimeout(limit);resolve(db)})
 })
 let begun=false
 // The loading screen spends several seconds building the first streets.
 // Feed a small number of links in each yield while Three discovers the
 // rest. During this overlap only enqueue. Status queries come after the
 // street geometry and scene lighting have been submitted.
 // The direct framebuffer has a different material set from HDR. Only
 // visit links observed at this address, plus repeated city materials.
 // The component shaders are still shared everywhere in this context.
 // Limit speculative links on machines with little memory. Later misses
 // use normal Three compilation with the same audited line masks.
 let localClosed=false
 function endSeed(){
   localClosed=true
   tracking=null
   seen.clear()
 }
 function localSeed(x,z){
   if(begun||lost)return
   begun=true
   const mark=performance.now()
   bank.then(db=>{
     if(lost||localClosed)return
     if(!db||!db.tiers||db.tiers.length!==db.jobs.length){stats.unavailable=true;return}
     const mask=k.quality==='low'?1:2
     const small=!!(nav?.deviceMemory&&nav.deviceMemory<=4||nav?.hardwareConcurrency&&nav.hardwareConcurrency<6)
     const source=[],read=i=>source[i]??=db.sources[i].map(j=>db.pool[j]).join('\n')
     const jobs=[]
     for(let i=0;i<db.jobs.length;i++){
       if(!(db.tiers[i]&mask))continue
       const j=db.jobs[i],visits=j[3]
       let nearest=Infinity
       for(const a of visits)nearest=Math.min(nearest,(a[0]-x)**2+(a[1]-z)**2)
       if(nearest>130**2&&(small||visits.length<8))continue
       const weight=db.thin.rows[j[1]][0]+db.thin.rows[j[0]][0]*.44
       jobs.push([j,weight+(nearest<18**2?12000:0)])
     }
     jobs.sort((a,b)=>b[1]-a[1])
     stats.covered=jobs.length
     const lead=Math.min(jobs.length,small?122:324)
     let n=0
     tracking={}
     refresh()
     function finish(){
       tracking=null;seen.clear()
       stats.seed=[stats.sent,n,stats.used,Math.round(performance.now()-mark)]
     }
     function fill(){
       if(lost||localClosed||document.hidden||performance.now()>mark+12500){finish();return}
       const t=performance.now(),target=stats.sent+(small?5:12)
       try{
         while(n<lead&&stats.sent<target&&performance.now()-t<2.6){
           const j=jobs[n++][0]
           submit(read(j[0]),read(j[1]),j[2],n,null,j)
         }
         if(n<lead)setTimeout(fill,small?42:20)
         else finish()
       }catch{stats.seedFallback=true;finish()}
     }
     fill()
   }).catch(()=>{tracking=null;seen.clear();stats.seedFallback=true})
 }
 function seed(x,z){
   const mark=performance.now(),lead=city?344:airborne()?262:152
   bank.then(db=>{
     if(lost||begun||!db)return
     const jobs=select(db,x,z,airborne()?1980:1480,false),stages=[]
     const source=i=>stages[i]??=db.sources[i].map(j=>db.pool[j]).join('\n')
     let n=0
     tracking={}
     refresh()
     function fill(){
       if(lost||begun||document.hidden||performance.now()>mark+16000)return
       const t=performance.now(),end=Math.min(jobs.length,n+42),target=Math.min(lead,stats.sent+(city?9:6))
       try{
         while(n<end&&stats.sent<target&&performance.now()-t<2.6){
           const j=jobs[n++]
           submit(source(j[0]),source(j[1]),j[2],n,j[5],j)
         }
         if(stats.sent<lead&&n<jobs.length)setTimeout(fill,62)
       }catch{stats.seedFallback=true}
     }
     fill()
   }).catch(()=>{stats.seedFallback=true})
 }
 // Vertex delivery is independent of material ownership. Index the
 // packed and instanced variants once, including the small set outside
 // the current destination's supplemental link budget.
 function indexFormats(jobs,source){
   if(layouts.size)return
   for(const [v,f,slot,,,rows] of jobs){
     if(!rows||slot&&slot[0]!==0)continue
     const packed=rows.filter(r=>r.kind===k.T.HalfFloatType&&r.a&&
       Object.values(r.a).some(([type,size,norm,stride,rate])=>
         type!==gl.FLOAT||norm||stride!==size*4||rate))
     if(packed.length)add(layouts,source(v),source(f),slot?.[1]??null).streams=packed
   }
   stats.indexed=layouts.size
 }
 async function warm(x,z,max=260,radius=1620,token=0){
   const t=performance.now(),pass={}
   try{
     const db=await bank
     if(!db||lost){stats.unavailable=true;return}
     if(token&&token!==generation)return
     tracking=pass
     refresh()
     const jobs=select(db,x,z,radius,token),stages=[]
     if(city){
       // The boot seed and later transfers both have exact text here.
       // Refresh and submit matched each job by both full sources and
       // attribute binding. For this pass borrow text only from spares
       // or owners still alive, keyed by the same immutable bank rows.
       // Rebuilding a city transfer otherwise joins 30–56M characters.
       // All link, repeat, eviction and layout checks below still run.
       const keep=s=>{
         if(s?.job){
           stages[s.job[0]]??=s.v
           stages[s.job[1]]??=s.f
         }
       }
       for(const bucket of reserved.values())for(const q of bucket)keep(q)
       for(const bucket of seen.values())for(const q of bucket)keep(q.source)
     }
     if(token&&interrupted){
       // The same bank lives for this context. An immediate redirect may
       // reuse any of these exact jobs, including ones near the rank cap.
       trim(limit,new Set(jobs))
       interrupted=false
     }
     const source=i=>stages[i]??=db.sources[i].map(j=>db.pool[j]).join('\n')
     indexFormats(db.jobs,source)
     const end=t+(token?46000:88000)
     const opening=city&&!token,cap=opening?56:48
     let drained=0
     let peak=0
     let n=0,used=0
     stats.covered=jobs.length
     while(!lost&&performance.now()<end&&(!token||token===generation)){
       const before=active.size
       if(before>=cap||used>=max||n>=jobs.length){
         check()
         if(opening&&before>=cap)drained=active.size?0:drained+1
       }
       const time=performance.now(),bound=used+8
       while(used<max&&used<bound&&n<jobs.length&&active.size<cap&&performance.now()-time<3){
         const job=jobs[n++]
         if(submit(source(job[0]),source(job[1]),job[2],n,job[5],job))used++
       }
       advance=Math.min(1,Math.max(0,(n-active.size)/Math.max(1,Math.min(jobs.length,max+n-used))))
       stats.peak=Math.max(stats.peak,performance.now()-time)
       if((used>=max||n>=jobs.length)&&!active.size)break
       if(active.size>peak)stats.batch=peak=active.size
       // Two full batches ready on consecutive checks suggest the
       // driver can take another promptly. Back off on any pending link.
       // Keep the same cap, slices and 43 ms cadence at capacity.
       const room=active.size<cap&&used<max&&n<jobs.length
       await sleep(room?(drained>=2?5:20):43)
     }
     stats.inspected=n
     stats.unchecked=jobs.length-n
     stats.uncheckedAir=airborne()?jobs.slice(n).reduce((sum,j)=>sum+(j[4]?1:0),0):0
   }catch(e){stats.unavailable=true}
   finally{
     if(tracking===pass){tracking=null;seen.clear()}
     stats.ms=Math.round(performance.now()-t)
   }
 }
 function start(){
   if(!begun){
     begun=true
     // Count only spare programs toward the destination budget. Any
     // already claimed by Three are part of the ordinary startup scene.
     let held=0
     for(const bucket of reserved.values())held+=bucket.length
     stats.seed=[stats.sent,held,stats.used]
     if(city)return warm(k.eye.x,k.eye.z,Math.max(0,limit-held),40000)
     return warm(k.eye.x,k.eye.z,Math.max(0,(airborne()?422:213)-held),airborne()?1980:1480)
   }
 }
 // Exercise the actual linked pair on the same HDR framebuffer.
 // Shade a 4×4 tile while the loading card owns the display.
 // The first real visible draw will rebind every material uniform.
 async function firstDraw(target,token=0){
   stats.formats=stats.attempts=stats.drawMs=stats.noStream=stats.unsupported=0
   if(lost||!target)return
   const selected=[]
   for(const bucket of reserved.values())for(const entry of bucket)
     if(!entry.tried&&!active.has(entry))selected.push(entry)
   // Boot also links depth, sky, both camera directions and other
   // materials that Three may not draw until many blocks later. Rehearse
   // only handles with no uniform state, restoring the WebGL defaults
   // before handing them back. Never mutate a renderer-owned cache.
   stats.borrowed=0
   for(const owner of k.renderer.info.programs){
     const s=owner.program&&handles.get(owner)
     if(s&&!exercised.has(owner.program)&&owner.isReady?.()){
       const streams=s.streams||lookup(layouts,s.v,s.f,s.a)?.streams
       selected.push({owner,v:s.v,f:s.f,streams,program:{program:owner.program}})
     }
   }
   if(!selected.length)return
   const t=performance.now()
   // Query GL state before submitting any draws. A synchronous status
   // query after a draw can wait on the driver all the way back to it.
   let slice=t
   const ready=[]
   for(const entry of selected){
     if(lost||token&&token!==generation)return
     const {owner}=entry,{program:p}=entry.program
     let info
     if(owner){
       if(owner.program!==p||!gl.getProgramParameter(p,gl.LINK_STATUS))continue
       const uniforms=owner.getUniforms()
       if(!uniforms.map.projectionMatrix||populated(uniforms.seq)){exercised.add(p);continue}
       info={uniforms,attributes:owner.getAttributes()}
     }else{
       if(lookup(reserved,entry.v,entry.f,entry.a)!==entry)continue
       if(!entry.program.info){
         entry.program.info=k.T.WebGLRenderer.cityReflect(gl,p)
         stats.prepared=(stats.prepared||0)+1
       }
       info=entry.program.info
     }
     ready.push([entry,info])
     if(performance.now()-slice>=4){
       await sleep(1)
       slice=performance.now()
     }
   }
   stats.reflectMs=Math.round(performance.now()-t)
   if(lost||token&&token!==generation||!ready.length)return
   const r=k.renderer,buf=gl.createBuffer(),vao=gl.createVertexArray()
   const elem=gl.createBuffer()
   if(!elem||!buf||!vao){
     if(buf)gl.deleteBuffer(buf)
     if(elem)gl.deleteBuffer(elem)
     if(vao)gl.deleteVertexArray(vao)
     stats.skippedDraws=true
     return
   }
   // Texture formats and sampler assignments participate in the first
   // real draw. Use tiny complete stand-ins and real separate texture
   // units. The program still belongs to the bank at this point.
   const types=[gl.SAMPLER_2D,gl.SAMPLER_CUBE,gl.SAMPLER_3D,gl.SAMPLER_2D_ARRAY]
   const targets=[gl.TEXTURE_2D,gl.TEXTURE_CUBE_MAP,gl.TEXTURE_3D,gl.TEXTURE_2D_ARRAY]
   const samples=new Map(),bound=[]
   const aniso=gl.getExtension('EXT_texture_filter_anisotropic')
   const white=new Uint8Array([255,255,255,255])
   const half=new Uint16Array([15360,15360,15360,15360])
   function placeholder(slot,dim,name,vehicleKind){
     const dst=targets[dim]
     const kind=dim?8+dim:
       name==='boneTexture'&&(vehicleKind==='cab'||vehicleKind==='suit')?6:
       name==='envMap'||name==='localCard'?1:
       name==='map'||name==='emissiveMap'||name==='cpSlab'?2:
       name==='mirrorRoofs'?3:
       name==='directionalShadowMap'||name==='hrpAtlas'?4:
       name==='mirrorGrade'?5:0
     let tx=samples.get(kind)
     if(tx&&bound[slot]===tx)return
     gl.activeTexture(gl.TEXTURE0+slot)
     if(!tx){
       tx=gl.createTexture()
       if(!tx)throw Error('Warm texture allocation')
       samples.set(kind,tx)
       gl.bindTexture(dst,tx)
       // A joint matrix takes four adjacent texels. A single white texel
       // leaves three columns outside the image and collapses the driver.
       const fmt=kind===6?gl.RGBA32F:kind===1?gl.RGBA16F:kind===2?gl.SRGB8_ALPHA8:kind===3?gl.R8:gl.RGBA8
       if(dim<2)gl.texStorage2D(dst,1,fmt,kind===6?4:1,1)
       else gl.texStorage3D(dst,1,fmt,1,1,1)
       const min=kind===4||kind===6?gl.NEAREST:kind===1||kind===5||dim?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR
       gl.texParameteri(dst,gl.TEXTURE_MIN_FILTER,min)
       gl.texParameteri(dst,gl.TEXTURE_MAG_FILTER,min===gl.NEAREST?gl.NEAREST:gl.LINEAR)
       gl.texParameteri(dst,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
       gl.texParameteri(dst,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
       if(kind===2&&aniso)gl.texParameterf(dst,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4)
       if(kind===6)gl.texSubImage2D(dst,0,0,0,4,1,gl.RGBA,gl.FLOAT,I4)
       else if(dim===0)gl.texSubImage2D(dst,0,0,0,1,1,kind===3?gl.RED:gl.RGBA,kind===1?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,kind===1?half:white)
     }else gl.bindTexture(dst,tx)
     bound[slot]=tx
   }
   const I4=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
   const perspective=new Float32Array([1,0,0,0, 0,1,0,0, 0,0,-1,-1, 0,0,-.2,0])
   const I3=new Float32Array([1,0,0,0,1,0,0,0,1])
   // Match Three's tight streams, including the packed night-window
   // coordinates, vessel lights and Hudson waterfront vertex formats.
   const sample=new Float32Array(576)
   const normal=new Int8Array(sample.buffer,288)
   const tint=new Uint8Array(sample.buffer,304)
   // Reserve three tight streams above the generic layout scratch. Joints
   // and panel selectors stay zero. Give bone zero all four weights.
   const vehicle=new Uint8Array(sample.buffer,1280,36)
   for(let i=0;i<4;i++){
     const x=i&1,y=i>>1
     sample.set([x*4-2,y*4-2,-2],i*3)
     sample.set([x,y],16+i*2)
     sample.set([0,0,1],32+i*3)
     sample.set([1,1,1,1],48+i*4)
     normal[i*3+2]=127
     tint.fill(255,i*3,i*3+3)
     vehicle[16+4*i]=255
   }
   for(let i=0;i<4;i++)sample.set(I4,96+i*16)
   // Canopy cards and park sprays source their shape from UV plus a
   // separate per-instance record. Position is optimized out entirely.
   sample.set([0,-1.6,-2],160)
   new Uint8Array(sample.buffer,656,8).set([30,26,0,150,255,0,0,0])
   sample.set([0,-1.65,-2,0,3.7,3.5,1.07,1],168)
   const Z4=new Float32Array(16),Z3=new Float32Array(9)
   function populated(seq){
     for(const u of seq)if(u.seq?populated(u.seq):u.cache?.length)return true
     return false
   }
   function resetInputs(seq,locations){
     for(const [l,i,n] of locations){
       if(n===1)gl.uniform1i(l,0)
       else gl.uniform1iv(l,new Int32Array(n))
     }
     for(const u of seq){
       if(u.seq||u.size)continue
       if(u.type===gl.BOOL&&u.id==='receiveShadow')gl.uniform1i(u.addr,0)
       else if(u.type===gl.FLOAT_MAT4)gl.uniformMatrix4fv(u.addr,false,Z4)
       else if(u.type===gl.FLOAT_MAT3)gl.uniformMatrix3fv(u.addr,false,Z3)
       else if(u.type===gl.FLOAT&&(u.id==='logDepthBufFC'||u.id==='opacity'||u.id==='pkReach'))gl.uniform1f(u.addr,0)
       else if(u.type===gl.FLOAT_VEC3&&u.id==='cameraPosition')gl.uniform3f(u.addr,0,0,0)
     }
   }
   // A material may have a float layout at one address and packed
   // attributes at another. These small records reproduce those vertex
   // formats without retaining a street mesh or uploading more textures.
   const shorts=new Int16Array(sample.buffer),unsigned=new Uint16Array(sample.buffer)
   for(let j=0;j<4;j++){
     const x=j&1,y=j>>1,corner=[4*x-2,4*y-2,-2]
     shorts.set(corner,384+j*3)
     shorts.set(corner,400+j*5)
     shorts.set([0,0,32767],424+j*3)
     unsigned.set([x*65535,y*65535],440+j*2)
     sample.set([1,1,1,1],240+j*4)
   }
   // Offsets are into this fixed local array only. Unrecognized survey
   // layouts fall back to the default primer for this exact program.
   function extra(entry,slots,instanced,first){
     if(!Array.isArray(entry.streams))return
     let done
     for(const record of entry.streams){
       if(!record?.a||record.kind!==k.T.HalfFloatType)continue
       const updates=[]
       let inst=instanced,mask=''
       for(const [l,dims,divisor,offset,kind,norm,step,name] of slots){
         if(name==='instanceMatrix'||name==='instanceColor')continue
         const a=record.a[name]
         if(!Array.isArray(a))continue
         const [type,size,unit,stride,rate]=a
         const bytes=type===gl.FLOAT?4:type===gl.SHORT||type===gl.UNSIGNED_SHORT?2:
           type===gl.BYTE||type===gl.UNSIGNED_BYTE?1:0
         if(!bytes||!Number.isInteger(size)||size<1||size>4||!Number.isInteger(stride)||
           stride%bytes||stride<size*bytes||stride>64)continue
         if(type===kind&&size===dims&&stride===step&&!!unit===norm&&!!rate===divisor)continue
         let at=1024
         if(name==='position'&&type===gl.SHORT)at=stride===10?800:768
         else if(name==='normal'&&type===gl.SHORT)at=848
         else if(name==='normal'&&type===gl.BYTE)at=288
         else if(name==='uv'&&type===gl.UNSIGNED_SHORT)at=880
         else if(name==='color'&&type===gl.UNSIGNED_BYTE)at=304
         else if(type===gl.FLOAT)at=kind===type?offset:960
         if(!rate&&at+stride*4>sample.byteLength)continue
         if(rate)inst=true
         updates.push([l,size,type,!!unit,stride,at,!!rate])
         mask+=l+'='+a.join(',')+';'
       }
       if(!updates.length)continue
       if(!done)done=new Set()
       if(done.has(mask))continue
       done.add(mask)
       for(const [l,size,type,norm,stride,at,d] of updates){
         gl.vertexAttribPointer(l,size,type,norm,stride,at)
         gl.vertexAttribDivisor(l,d?1:0)
       }
       if(inst)gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,first,1)
       else gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,first)
       stats.formats++
       for(const [l,size,d,offset,type,norm,stride] of slots){
         gl.vertexAttribPointer(l,size,type,norm,stride,offset)
         gl.vertexAttribDivisor(l,d?1:0)
       }
     }
   }
   // Recognise only the vehicle owner. Other skinning (the horse, the
   // shadow override) and other materials with a card attribute keep the
   // normal bank behaviour. These three programs have no recorded streams.
   function vehicleLayout(attrs,vertex){
     if(attrs.skinIndex&&attrs.skinWeight){
       if(attrs.taxiPanel&&vertex.includes('\n#define SHADER_NAME Cab • navy gilet and brushed cotton\n'))return 'cab'
       if(vertex.includes('\n#define SHADER_NAME GT • day suit\n'))return 'suit'
     }
     if(attrs.card&&attrs.finish&&attrs.link&&
        vertex.includes('\n#define SHADER_NAME GT • saddle, charcoal, satin and smoked oak\n'))return 'trim'
   }
   function input(name,dims,j,mat,attributes,vehicleKind){
     if(vehicleKind==='suit'||vehicleKind==='cab'){
       if(name==='skinIndex')return [1280,gl.UNSIGNED_BYTE,false,4]
       if(name==='skinWeight')return [1296,gl.UNSIGNED_BYTE,true,4]
       if(name==='taxiPanel')return [1312,gl.UNSIGNED_BYTE,false,1]
       if(name==='uv')return [880,gl.UNSIGNED_SHORT,true,4]
       // The source edition computes float normals on its procedural
       // actor. Both the base rig and the fitted suit pack signed bytes.
       if(name==='normal'&&(attributes.uv||window.CityAssets?.driver!==false))return [288,gl.BYTE,true,3]
     }
     if(vehicleKind==='trim'&&name==='card')return [1312,gl.BYTE,false,1]
     if(mat>=0)return [384+j*dims*4,gl.FLOAT,false,dims*dims*4]
     if(name==='root')return [640,gl.FLOAT,false,12]
     if(name==='form'||name==='habitat')return [name==='form'?656:660,gl.UNSIGNED_BYTE,false,4]
     if(name==='foot'||name==='habit')return [name==='foot'?672:688,gl.FLOAT,false,32]
     if(name==='nxSuite')return [256,gl.UNSIGNED_SHORT,false,6]
     if(name==='marineLight')return [352,gl.UNSIGNED_BYTE,false,1]
     if(name==='pierSurface')return [320,gl.SHORT,false,6]
     if(attributes.pierSurface&&name==='normal')return [288,gl.BYTE,true,3]
     if(attributes.pierSurface&&name==='color')return [304,gl.UNSIGNED_BYTE,true,3]
     const row=name==='position'?0:name==='normal'?2:name.startsWith('uv')?1:3
     return [row*64,gl.FLOAT,false,dims*4]
   }
   function sampleState(){
     gl.viewport(0,0,4,4)
     gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,4,4)
     gl.disable(gl.BLEND)
     gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true)
     gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW)
     gl.colorMask(true,true,true,true)
     gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT)
     gl.disable(gl.SCISSOR_TEST)
   }
   // Every reserved program gets its own state, including those reached
   // after resetting Three's local state between slices.
   function material(f){
     const flip=f.includes('\n#define FLIP_SIDED')
     if(f.includes('\n#define DOUBLE_SIDED'))gl.disable(gl.CULL_FACE)
     else gl.enable(gl.CULL_FACE)
     gl.frontFace(flip?gl.CW:gl.CCW)
     if(f.includes('\n#define OPAQUE')){
       gl.disable(gl.BLEND)
       gl.depthMask(true)
     }else{
       gl.enable(gl.BLEND)
       gl.blendEquation(gl.FUNC_ADD)
       gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
       gl.depthMask(false)
     }
     return flip?12:0
   }
   try{
     r.setRenderTarget(target)
     gl.bindVertexArray(vao)
     gl.bindBuffer(gl.ARRAY_BUFFER,buf)
     gl.bufferData(gl.ARRAY_BUFFER,sample,gl.STATIC_DRAW)
     gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elem)
     gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,2,1,3,0,2,1,2,3,1]),gl.STATIC_DRAW)
     sampleState()
     let start=performance.now()
     for(const [entry,info] of ready){
       if(lost||token&&token!==generation)return
       const {owner}=entry,{program:p}=entry.program
       // A yield may have let Three take, use or dispose this program.
       if(owner){
         if(owner.program!==p||populated(info.uniforms.seq))continue
         stats.borrowed++
       }else if(lookup(reserved,entry.v,entry.f,entry.a)!==entry)continue
       entry.tried=true
       const locations=[]
       let textureUnit=0
       function samplers(seq){
         for(const u of seq){
           if(u.seq){samplers(u.seq);continue}
           const i=types.indexOf(u.type)
           if(i>=0){
             const count=u.size||1
             locations.push([u.addr,textureUnit,count])
             for(let j=0;j<count;j++)placeholder(textureUnit++,i,u.id,vehicleKind)
           }
         }
       }
       const attrs=info.attributes
       const vehicleKind=vehicleLayout(attrs,entry.v)
       samplers(info.uniforms.seq)
       const plant=(attrs.uv&&((attrs.root&&attrs.form)||(attrs.foot&&attrs.habit)))
       if(!(attrs.position?.location>=0||plant)){stats.noStream++;continue}
       let instanced=false
       const slots=[]
       let ok=true
       for(const name in info.attributes){
         const a=info.attributes[name],loc=a.location
         if(loc<0||name.startsWith('gl_'))continue
         const len=[gl.FLOAT,gl.FLOAT_VEC2,gl.FLOAT_VEC3,gl.FLOAT_VEC4].indexOf(a.type)+1
         const mat=[gl.FLOAT_MAT2,gl.FLOAT_MAT3,gl.FLOAT_MAT4].indexOf(a.type)
         const dims=mat<0?len:mat+2
         if(!dims){ok=false;break}
         const count=mat<0?1:dims
         const d=name==='instanceColor'||name==='instanceMatrix'||
           !!plant&&(name==='root'||name==='form'||name==='habitat'||name==='foot'||name==='habit')
         if(d)instanced=true
         for(let j=0;j<count;j++)slots.push([loc+j,dims,d,...input(name,dims,j,mat,attrs,vehicleKind),name])
       }
       if(!ok||!slots.some(s=>!s[2])){stats.unsupported++;continue}
       for(const [l,size,d,offset,type,norm,stride] of slots){
         gl.enableVertexAttribArray(l)
         gl.vertexAttribPointer(l,size,type,norm,stride,offset)
         if(d)gl.vertexAttribDivisor(l,1)
       }
       gl.useProgram(p)
       try{
         for(const [l,i,n] of locations){
           if(n===1)gl.uniform1i(l,i)
           else gl.uniform1iv(l,Int32Array.from({length:n},(_,j)=>i+j))
         }
         for(const u of info.uniforms.seq){
           if(u.seq||u.size)continue
           if(u.type===gl.BOOL&&u.id==='receiveShadow')gl.uniform1i(u.addr,1)
           else if(u.type===gl.FLOAT_MAT4)gl.uniformMatrix4fv(u.addr,false,u.id==='projectionMatrix'?perspective:I4)
           else if(u.type===gl.FLOAT_MAT3)gl.uniformMatrix3fv(u.addr,false,I3)
           else if(u.type===gl.FLOAT&&u.id==='logDepthBufFC')gl.uniform1f(u.addr,.157)
           else if(u.type===gl.FLOAT&&u.id==='opacity')gl.uniform1f(u.addr,1)
           else if(u.type===gl.FLOAT&&u.id==='pkReach')gl.uniform1f(u.addr,85)
           else if(u.type===gl.FLOAT_VEC3&&u.id==='cameraPosition')gl.uniform3f(u.addr,0,0,2)
         }
         const first=material(entry.f)
         if(instanced)gl.drawElementsInstanced(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,first,1)
         else gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,first)
         extra(entry,slots,instanced,first)
       }finally{
         if(owner)resetInputs(info.uniforms.seq,locations)
       }
       exercised.add(p)
       for(const [l,size,d] of slots){
         gl.disableVertexAttribArray(l)
         if(d)gl.vertexAttribDivisor(l,0)
       }
       if(++stats.attempts%16===0||performance.now()-start>=3){
         gl.bindVertexArray(null)
         gl.useProgram(null)
         r.setRenderTarget(null)
         r.resetState()
         await sleep(1)
         // A canceled jump may have already released to the main frame.
         if(lost||token&&token!==generation)return
         r.setRenderTarget(target)
         sampleState()
         gl.bindVertexArray(vao)
         gl.bindBuffer(gl.ARRAY_BUFFER,buf)
         bound.length=0
         start=performance.now()
       }
     }
   }finally{
     gl.bindVertexArray(null)
     gl.useProgram(null)
     gl.deleteVertexArray(vao)
     gl.deleteBuffer(buf)
     gl.deleteBuffer(elem)
     for(const t of samples.values())gl.deleteTexture(t)
     r.setRenderTarget(null)
     r.resetState()
     stats.drawMs=Math.round(performance.now()-t)
   }
 }
 // On a long, explicit destination jump, prepare any missing programs
 // before reopening movement. The most recent destination always wins.
 // Interrupted transfers bypass the normal trim below. After Escape keep
 // the most recent spares and release only a few idle handles per turn.
 // If the player chose another destination, let that transfer protect its
 // own selection before reclaiming anything.
 let interrupted=false,reaping=false
 function reap(){
   if(reaping||lost||!interrupted)return
   reaping=true
   setTimeout(()=>{
     reaping=false
     if(lost||busy||!interrupted)return
     interrupted=trim(limit,null,8)
     if(interrupted)reap()
   },40)
 }
 function abort(){
   ticket=null
   ++generation
   if(busy&&!lost){interrupted=true;reap()}
   busy=false
 }
 async function arrive(x,z,descent=false){
   const miss=stats.miss
   ticket=null
   const token=++generation
   busy=false
   if(lost||!begun||stats.unavailable)return
   busy=true;advance=0
   try{
     await sleep(32)
     if(token!==generation)return
     if(descent&&!airborne())await warm(x,z,122,572,token)
     else await warm(x,z,airborne()?424:244,airborne()?1630:1030,token)
     if(lost||token!==generation||stats.unavailable)return
     trim()
     await firstDraw(k.lens?.target,token)
     if(city&&generation===token&&!lost&&!stats.rejected&&
        stats.covered&&!stats.unchecked&&!stats.noStream&&!stats.unsupported&&
        !stats.skippedDraws&&!stats.previewFallback&&k.lens?.target&&
        !active.size&&miss===stats.miss)ticket={id:token,miss}
   }catch{stats.transferFallback=true}
   finally{if(token===generation){busy=false;reap()}}
 }
 // Programs not claimed by Three are spare copies for neighboring
 // views. Reclaim the oldest unused handles when travelling repeatedly.
 // Claimed programs follow the renderer's ordinary material lifetime.
 function trim(target=limit-75,protect,budget=Infinity){
   const idle=[]
   for(const bucket of reserved.values())for(const q of bucket)if(!active.has(q))idle.push(q)
   if(idle.length+active.size<=limit)return false
   // Map order is the order in which source-length buckets appeared,
   // unrelated to either recency or proximity. Keep recently reused
   // pairs and the landing area ahead of distant neighborhood detail.
   idle.sort((a,b)=>a.generation-b.generation||b.rank-a.rank)
   let length=idle.length+active.size
   for(const q of idle){
     if(length<=target)break
     if(protect?.has(q.job))continue
     if(q.generation===generation){
       if(length<=limit)break
       stats.currentEvictions++
     }
     remove(reserved,q)
     release(q.program)
     stats.evicted++;length--
     if(target===limit)stats.canceledEvictions=(stats.canceledEvictions||0)+1
     if(--budget===0)break
   }
   return length>limit
 }
 // A completed draw fence can coexist with a long queue of background
 // compiler work. Check a tiny, never-drawn program while still loading.
 // Use a distinct literal to avoid measuring only a shader cache hit.
 // No polling or extra draws run while walking, driving or riding.
 let stamp=0
 function pulse(report){
   if(lost||busy||document.hidden)return false
   const q=gl.createProgram()
   if(!q)return false
   const v=shader(q,gl.VERTEX_SHADER,'#version 300 es\nin vec3 a; void main(){gl_Position=vec4(a,1.0);}')
   const f=shader(q,gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 pc;void main(){pc=vec4(.3,.4,'+(.231+(++stamp)*.00175).toFixed(6)+',1.);}')
   const t=performance.now(),n=stamp
   if(!v||!f){release({program:q,v,f});return false}
   const row=[n,-1]
   stats.poll.push(row)
   if(stats.poll.length>40)stats.poll.shift()
   gl.linkProgram(q)
   gl.flush()
   function poll(){
     const dt=performance.now()-t
     if(lost){report(28000);return}
     if(!gl.getProgramParameter(q,ext.COMPLETION_STATUS_KHR)){
       if(dt<28000){setTimeout(poll,26);return}
       // Give the loader a bounded wait. A canceled program can still
       // block destruction until the driver reaches the end of the link.
       row[1]=Math.round(dt)
       stats.expired=(stats.expired||0)+1
       report(dt)
       function retire(){
         if(lost)return
         if(performance.now()-t<65000&&!gl.getProgramParameter(q,ext.COMPLETION_STATUS_KHR)){setTimeout(retire,1000);return}
         release({program:q,v,f})
       }
       setTimeout(retire,1000);return
     }
     const dtFinal=Math.round(performance.now()-t)
     row[1]=dtFinal
     release({program:q,v,f})
     report(dtFinal)
   }
   setTimeout(poll,27)
   return true
 }
 // Reuse a complete city pass when the new camera took every program
 // from the warm bank. A fresh test shader can take seconds to compile
 // even if the actual street is already drawing normally. In that case
 // check the real commands instead. The arrival card still tests tile
 // proximity, work left and an uninterrupted run of visible frames.
 let ticket=null
 function rejoin(opened,mark){
   const trace=stats.gate={changes:0,reset:0,elapsed:0,expired:false,frames:0,fences:0}
   let next=345,pend=null,other=null
   function drop(){
     if(pend&&!lost)gl.deleteSync(pend)
     pend=null
   }
   function ready(){
     const elapsed=performance.now()-opened
     trace.elapsed=Math.round(elapsed)
     if(other)return other()
     if(lost||document.hidden){drop();return false}
     // The destination starts rendering after arrive() issues its
     // ticket. A cold owner can appear before either fence, even before
     // this gate first runs. Background compilation can outlast a fence.
     const missed=mark.miss!==stats.miss
     if(missed||mark!==ticket||mark.id!==generation||elapsed>41000){
       drop()
       if(ticket===mark)ticket=null
       other=gate(false,true)
       if(other&&missed)stats.gate.coldTransfer=true
       return !other
     }
     trace.frames++
     if(pend){
       const code=gl.clientWaitSync(pend,0,0)
       if(code===gl.TIMEOUT_EXPIRED)return false
       drop()
       if(code===gl.WAIT_FAILED){ticket=null;other=gate(false,true);return !other}
       ++trace.fences
       next=elapsed+435
     }
     if(trace.fences>=2)return true
     if(!pend&&elapsed>=next){
       pend=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
       if(!pend){ticket=null;other=gate(false,true);return !other}
     }
     return false
   }
   ready.dispose=drop
   return ready
 }
 function gate(boot=false,force=false){
   if(lost||stats.unavailable)return
   const opened=performance.now()
   if(!force&&!boot&&ticket&&ticket.id===generation&&gl.fenceSync&&gl.clientWaitSync)
     return rejoin(opened,ticket)
   let next=opened+270,clean=0,count=0,closed=false,sent=stats.miss
   const until=opened+60000
   const trace=stats.gate={changes:0,reset:0,elapsed:0,expired:false}
   function report(dt){
     clean=dt<=115?clean+1:0
     next=performance.now()+(clean?312:126)
   }
   return function(){
     const t=performance.now()
     if(closed||lost||document.hidden)return true
     trace.elapsed=Math.round(t-opened)
     if(t>until){trace.expired=true;return true}
     if(sent!==stats.miss){trace.changes++;trace.reset=trace.elapsed;sent=stats.miss;clean=0}
     // The first uncovered reticle and mirror appear at about 1.1 s.
     // A final response from that period can expose a second queue even
     // after three quick replies. Fit it inside the desktop HUD rehearsal.
     if(clean>=3&&t>opened+(boot&&!direct?2110:1340)&&next<t)closed=true
     if(!closed&&t>=next){
       if(count>=24||!pulse(report))closed=true
       next=Infinity;count++
     }
     return closed
   }
 }
 if(direct)return {seed:localSeed,endSeed,stats,gate}
 return {seed,start,stats,firstDraw,arrive,abort,gate,get busy(){return busy},get fraction(){return advance}}
}
