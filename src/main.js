'use strict'
const $=s=>document.getElementById(s),T=THREE
const params=new URLSearchParams(location.search);if(!params.has('warm'))params.set('warm','near')
async function start(){
 if(location.protocol==='file:')throw Error('Open PLAY.cmd in the game folder or run node server.cjs 8875 in a terminal, then open http://127.0.0.1:8875/ in your browser.')
 const quality=window.CityQuality,home=window.CityHome
 let begun=performance.now()
 const ms=()=>Math.round(performance.now()-begun)
 const meter=document.querySelector('#meter div')
 let filled=0
 const phase=(message,amount)=>{
   const label=message+'…',status=$('status')
   if(status&&status.textContent!==label)status.textContent=label
   if(meter&&amount>filled){
     filled=amount
     meter.style.transform='scaleX('+filled+')'
     home.progress(filled)
   }
 }
 let loaded=0
 const progress=s=>phase(s,Math.min(.40,.16+loaded++*.032))
 const pause=()=>new Promise(resolve=>setTimeout(resolve,0))
 const gpuMessage='Manhattan needs WebGL 2. Enable graphics acceleration and restart your browser, or try a browser with WebGL 2 support.'
 if(!window.WebGL2RenderingContext)throw Error(gpuMessage)
 const json=u=>fetch(u).then(r=>r.ok?r.json():Promise.reject(Error(u+' '+r.status)))
 const guide='Start the game with node server.cjs 8875 and open http://127.0.0.1:8875/.'
 const modulesList=json('modules.json').catch(()=>{throw Error('Could not load the game files. '+guide)})
 const catalog=Promise.all([modulesList,json('data/soho.json'),json('data/city.json')])
 const silhouettes=fetch('data/silhouette.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
 const reliefDb=params.has('flat')?null:fetch('data/relief.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
 // Let the lightweight manifests download behind the title. A manual
 // choice still precedes all texture uploads, shader setup and world work.
 catalog.catch(()=>{})
 await home.gate
 begun=performance.now()
 const display=quality.lock(),eco=display.tier!=='high'
 const baking=params.has('bake')
 phase('Leyendo el mapa',.028)
 // Render the real controls before handing over the first frame. The
 // direct path rehearses fewer frames and skips the HDR scratch renders.
 const preview=!baking&&!params.has('quickStart')&&!params.has('quickSky')&&
   !params.has('noAhead')&&!params.has('late')&&!params.has('serialBoot')
 if(preview)$('load').classList.add('layered')
 // Fetch the small support scripts while the city manifest downloads.
 // The normal module list still controls inclusion and execution order.
 const supportScripts=['city/geo.js','city/daylight.js','city/finish.js','city/liveShade.js',
   'city/prepare.js','city/steady.js','city/viewGlass.js']
 if(preview)for(const file of supportScripts){
   const link=document.createElement('link')
   link.rel='preload';link.as='script';link.href='./'+file
   document.head.append(link)
 }
 const dropPixels=tex=>{tex.image.data=null}
 const airDb=!eco&&!params.has('nobounce')?fetch('data/airmap.bin').then(async r=>{
   if(!r.ok)return null
   const blob=await r.blob(),info=new DataView(await blob.slice(0,24).arrayBuffer())
   if(info.getUint32(0)!==0x534b5931)return null
   const d=info.getFloat32(20,true),width=info.getUint32(4,true),height=info.getUint32(8,true)
   const bytes=new Uint8Array(await new Response(blob.slice(24).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
   if(width*height!==bytes.length)return null
   const tex=new T.DataTexture(bytes,width,height,T.RedFormat)
   tex.name='Manhattan · sky exposure';tex.magFilter=T.LinearFilter
   tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;tex.minFilter=T.LinearMipmapLinearFilter
   tex.generateMipmaps=true;tex.needsUpdate=true;tex.onUpdate=dropPixels
   return {tex,grid:new T.Vector4(info.getFloat32(12,true),info.getFloat32(16,true),1/(width*d),1/(height*d))}
 }).catch(e=>{console.warn('Could not decode roof field',e);return null}):null
 const farSun=airDb&&!params.has('nosolar')?fetch('data/sun.bin').then(async r=>{
   if(!r.ok)return null
   const blob=await r.blob(),head=new DataView(await blob.slice(0,24).arrayBuffer())
   if(head.getUint32(0)!==0x53554e31)return null
   const w=head.getUint32(4,true),h=head.getUint32(8,true)
   const bytes=new Uint8Array(await new Response(blob.slice(24).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
   if(w*h!==bytes.length)return null
   const tex=new T.DataTexture(bytes,w,h,T.RedFormat)
   tex.name='Manhattan · afternoon shadows'
   tex.magFilter=tex.minFilter=T.NearestFilter;tex.needsUpdate=true;tex.onUpdate=dropPixels
   return tex
 }).catch(()=>null):null
 // Low-frequency, world-locked colour reflected from sunlit facades.
 // All three height slices share one texture, sampled at three offsets.
 const reflected=airDb&&!params.has('noreflected')?fetch('data/radiance.bin').then(async r=>{
   if(!r.ok)return null
   const blob=await r.blob(),head=new DataView(await blob.slice(0,32).arrayBuffer())
   if(head.getUint32(0)!==0x52444c31)return null
   const width=head.getUint32(4,true),height=head.getUint32(8,true),pitch=head.getFloat32(20,true)
   const bytes=new Uint8Array(await new Response(blob.slice(32).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
   if(width*height*4!==bytes.length||width%3||pitch<=0)return null
   const tex=new T.DataTexture(bytes,width,height,T.RGBAFormat)
   tex.name='Manhattan · reflected daylight';tex.magFilter=tex.minFilter=T.LinearFilter
   tex.needsUpdate=true;tex.onUpdate=dropPixels
   return {tex,scale:head.getFloat32(24,true),grid:new T.Vector4(head.getFloat32(12,true),head.getFloat32(16,true),1/(width*pitch),1/(height*pitch))}
 }).catch(()=>null):null
 const streetDb=baking||params.has('noprobe')?null:Promise.all([0,1].map(i=>fetch('data/greene-'+i+'.webp')
   .then(r=>r.ok?r.blob():Promise.reject(Error('Missing reflection map'))).then(blob=>createImageBitmap(blob))))
   .catch(()=>null)
 const lightDb=params.has('simpleSky')?null:fetch('data/daylight.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
 const roofDb=params.has('plainRoofs')?null:fetch('data/roof-color.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
 const signDb=fetch('data/signs.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
 const entries=terrainEntries()
 const originalDoors=entries?fetch('data/doorbank.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null):null
 function terrainEntries(){
   if(!reliefDb||params.has('noshops'))return null
   return fetch('data/portals.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
 }
 const loadContext=Promise.all([entries,reliefDb,signDb,silhouettes.then(q=>q?null:json('data/skyline.json')),json('data/horizon.json').catch(()=>null),silhouettes,fetch('data/canopy.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),
   fetch('data/plant-height.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),
   fetch('data/tree-care.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),
  fetch('data/crowns.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),
  fetch('data/play-trees.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),
  fetch('data/tree-season.bin').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null),
  params.has('noCurbSigns')?null:fetch('data/curb-signs.bin').then(r=>r.ok?
    new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json():null).catch(()=>null)])
 // Start the CPU canvas backend while the city packs are in flight.
 // The first fill on a cold browser can otherwise interrupt a street swap.
 {
   const chip=document.createElement('canvas')
   chip.width=chip.height=4
   chip.getContext('2d',{willReadFrequently:true})?.fillRect(0,0,4,4)
 }
 const [files,map,manifest]=await catalog
 map.city=manifest
 // Several districts compute their coordinate frame as the module loads.
 // Request scripts in parallel but execute the projection helpers first.
 const modules=['city/geo.js',...files.filter(f=>f!=='vista.js').map(n=>'parts/'+n),...manifest.files.filter(f=>f!=='city/geo.js')]
 // Gameplay modules use the same ordered installation as the survey.
 for(const file of ["city/subwayService.js","city/subwayRide.js","districts/subwayCar.js","districts/bowery.js","districts/boweryBallroom.js"])if(!modules.includes(file))modules.push(file)
 const install=file=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='./'+file;s.async=false;s.onload=resolve;s.onerror=()=>reject(Error(file));document.head.append(s)})
 const extra=new Set(Object.keys(manifest.rowPacks||{}).map(name=>'districts/'+name+'.js'))
 // Start the display, depth and reflection programs while the districts
 // load. These helpers only define functions. Keep all site builders and
 // their coordinate dependencies in manifest order.
 const startup=new Set(supportScripts.filter(file=>modules.includes(file)))
 const essentials=Promise.all([...startup].map(install))
 window.CityRows=new Map()
 window.CityRowIds=manifest.rowPacks||{}
 async function unpackRows(){
   if(!extra.size)return
   const db=await fetch('data/city-rows.bin')
   if(!db.ok)throw Error('Missing district geometry')
   const rows=await new Response(db.body.pipeThrough(new DecompressionStream('deflate'))).json()
   for(const row of rows)CityRows.set(String(row[0]),row)
   for(const id of Object.values(CityRowIds).flat())if(!CityRows.has(id))throw Error('Incomplete district geometry '+id)
 }
 const districts=Promise.all([unpackRows(),essentials,...modules.filter(file=>!extra.has(file)&&!startup.has(file)).map(install)])
   .then(()=>Promise.all([...extra].filter(file=>modules.includes(file)).map(install)))
 // A script may fail before the first GPU task completes. Propagate that
 // failure at the join below, without an interim unhandled rejection.
 districts.catch(()=>{})
 await essentials
 if(params.has('serialScripts'))await districts
 const baseReady=ms()
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,innerWidth/innerHeight,.09,6800)
 let renderer
 try{
   const options={antialias:false,logarithmicDepthBuffer:false,powerPreference:'high-performance'}
   if(display.canvas)options.canvas=display.canvas
   renderer=new T.WebGLRenderer(options)
 }
 catch(e){throw Error(gpuMessage,{cause:e})}
 if(!renderer.capabilities.isWebGL2){renderer.dispose();throw Error(gpuMessage)}
 CityDepth(T,renderer)
 const el=renderer.domElement
 // A pixel with just one covered sample may have its centre outside a
 // narrow triangle. Centroid interpolation keeps its depth inside the
 // triangle, particularly for distant terrain on the river horizon.
 if(renderer.capabilities.isWebGL2&&!params.has('plainDepth')){
  for(let stage of ['vertex','fragment']){
   const name='logdepthbuf_pars_'+stage
   T.ShaderChunk[name]=T.ShaderChunk[name].replace(/varying float vFragDepth;/g,
    '\n#ifdef TERRAIN_DEPTH\n centroid varying float vFragDepth;\n#else\n varying float vFragDepth;\n#endif\n')
  }
 }
 // Driver info logs can block on unrelated draw submissions. Keep full
 // diagnostics in verification builds and on demand with ?checkShaders.
 renderer.debug.checkShaderErrors=!!window.checkCityShaders||params.has('checkShaders')
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10
 document.body.append(el)
 function resize(){
   const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
   const base=Math.min(devicePixelRatio,display.dpr,Math.sqrt(display.pixels/(w*h)))
   // Keep the UI at native CSS resolution while reducing only the world.
   const floor=Math.min(base,Math.sqrt(250000/(w*h)))
   renderer.setDrawingBufferSize(w,h,Math.max(floor,base*quality.scale))
   el.style.width=w+'px';el.style.height=h+'px'
   cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 el.addEventListener('webglcontextlost',()=>{
   window.CityHome.error(Error('The browser lost the graphics device. Close other 3D tabs and retry on Low.'))
 })
 resize();addEventListener('resize',resize)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const sun=new T.DirectionalLight(0xffedd6,4.78),target=new T.Vector3(0,4,-72.5),dir=new T.Vector3(-.395,1.18,.84)
 sun.position.copy(target).addScaledVector(dir,135);sun.target.position.copy(target);sun.castShadow=true
 const light=sun.shadow
 light.mapSize.setScalar(display.shadow)
 Object.assign(light.camera,{left:-77,right:77,bottom:-84,top:84,near:20,far:345});light.camera.updateProjectionMatrix();light.bias=-.000085;light.normalBias=.021
 scene.add(sun,sun.target,new T.HemisphereLight(0xc0d9ff,0xf4caa3,1.35))
 scene.fog=new T.FogExp2(0xb3cbe0,.000575)
 const sky=new T.Mesh(new T.SphereGeometry(6560,36,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{sun:{value:dir.normalize()}},vertexShader:'varying vec3 p;void main(){p=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',fragmentShader:`
 varying vec3 p; uniform vec3 sun;
 float hash(vec2 x){vec3 a=fract(x.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float air(vec2 p){
   vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
   return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),a.x),a.y);
 }
 void main(){vec3 v=normalize(p);float y=max(0.,v.y),a=max(0.,dot(v,sun));
 vec3 c=mix(vec3(1.42,1.58,1.78),vec3(.104,.335,.85),pow(smoothstep(-.02,.83,y),.42));

 vec2 w=mat2(.89,.46,-.46,.89)*v.xz/max(.03,v.y)*vec2(1.23,3.35)+24.;
 float wisps=0.,amp=.53;
 for(int j=0;j<6;j++){wisps+=amp*air(w); w=mat2(1.91,-.59,.59,1.91)*w+vec2(13.,7.);amp*=.53;}
 float haze=smoothstep(.49,.88,wisps)*smoothstep(.11,.38,v.y);
 c=mix(c,vec3(1.28,1.46,1.63),haze*.36);
 c+=vec3(1.,.88,.68)*(.43*pow(a,8.)+3.*pow(a,180.)+44.*smoothstep(.99996,1.,a));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))
 sky.frustumCulled=false;sky.renderOrder=500;scene.add(sky)


 const k=makeKit(T,scene,map.hero),done={},errors=[],timings={baseReady,context:ms()}
 k.coveredTransit=true
 Object.assign(k,{eye:cam.position,camera:cam,eco,quality:display.tier,renderer,survey:map,sun,done,errors})
 k.conditions=window.CityConditions?.(k,baking?new URLSearchParams():params)
 k.pavingGroups=!params.has('oneGround')&&renderer.capabilities.isWebGL2
 window.CityFinish?.(k,k.pigments)
 const skyField=await lightDb
 if(window.CityDaylight&&renderer.capabilities.isWebGL2){
  try{await CityDaylight(k,sky,skyField,!eco&&!params.has('noenv'))}catch(error){console.warn('Falling back to analytical sky',error)}
 }
 let roofField=await airDb
 if(roofField&&renderer.capabilities.maxTextureSize<roofField.tex.image.height)roofField=null
 if(roofField&&farSun){roofField.solar=await farSun;roofField.shadow=sun.shadow.matrix}
 if(roofField&&reflected){
   const field=await reflected
   if(field&&Math.max(field.tex.image.width,field.tex.image.height)<=renderer.capabilities.maxTextureSize)roofField.reflected=field
 }
 k.roofField=roofField
 if(!eco&&!baking&&roofField?.solar&&!params.has('noActorSun'))k.actorLight=window.CityLiveShade?.(k)
 if(!eco&&!baking&&!params.has('noStaticCache'))k.staticSun=window.CityStaticShade?.(k)
 if(!baking){
   k.night=window.CityNight?.(k)
   k.weather=window.CityWeather?.(k)
 }
 const renderScene=eco?()=>renderer.render(scene,cam):streetLens(T,renderer,scene,cam,roofField,!!sky.material.uniforms.field,k.actorLight,k)
 k.lens=renderScene
 // The brighter sun and reduced hemispherical fill are paired with the
 // filmic shoulder in lens.js. Preserve the existing direct and Eco paths.
 if(!baking&&!k.daylight&&renderScene.response?.value===2){
   sun.intensity=5.57
   if(skyField)for(const o of scene.children)if(o.isHemisphereLight)o.intensity=1.012
 }
 if(renderScene.smooth&&!params.has('staticActors'))k.inMotion=window.CityMotionCoverage
 const parallel=!params.has('sync')&&renderer.compileAsync&&renderer.extensions.has('KHR_parallel_shader_compile')
 if(preview&&parallel){
   const programs=window.CityPipeline?.(k,params.get('warm'))
   if(eco)k.directPrograms=programs
   else k.pipeline=programs
 }
 if(!baking&&parallel&&!params.has('noprogressive')&&!params.has('noLocalProbe')&&window.CityPrepare){
   k.viewGlass=window.CityViewGlass?.(k)
 }
 // A fast jump can evict the last tile sharing a shader while its
 // asynchronous link is in flight. Let ANGLE finish before Three destroys
 // the program. Geometry and textures are released normally at eviction.
 const retiring=new Set()
 let timer=0
 function drain(){
   // Some materials release other materials from their dispose callback.
   // Keep our timer occupied and take a bounded slice of the original
   // queue. A newly appended child is never disposed in the same slice.
   const lost=renderer.getContext().isContextLost()
   if(!lost&&k.arrival?.holdPrograms&&retiring.size<1350){
     timer=setTimeout(drain,75)
     return
   }
   const checked=new Map()
   const pending=p=>{
     if(!p?.program||p.cityLinked)return false
     if(!checked.has(p))checked.set(p,!p.isReady())
     return checked.get(p)
   }
   const until=performance.now()+2.25
   let left=Math.min(160,retiring.size)
   try{
     for(const m of retiring){
       if(!left--)break
       retiring.delete(m)
       let busy=false
       if(!lost){
         const props=renderer.properties.get(m)
         busy=pending(props.currentProgram)
         if(!busy&&props.programs)for(const p of props.programs.values())if(pending(p)){busy=true;break}
       }
       if(busy)retiring.add(m)
       else m.dispose()
       if(performance.now()>=until)break
     }
   }finally{
     timer=retiring.size?setTimeout(drain,retiring.size>120?16:35):0
   }
 }
 k.retire=material=>{
   if(!parallel){material.dispose();return}
   retiring.add(material)
   if(!timer)timer=setTimeout(drain,32)
 }
 k.retiring=retiring
 // r160 polls each material immediately after issuing all link commands.
 // Many materials share a program. Poll each distinct handle once per
 // slice, once the GPU has accepted the preceding command batch.
 let openLights
 const streetSurvey=new Promise(resolve=>{openLights=resolve})
 function capturePrograms(waiting,materials){
   for(const m of materials){
     const p=renderer.properties.get(m).currentProgram
     if(p)waiting.add(p)
   }
 }
 async function waitPrograms(root,materials){
   const waiting=new Set()
   capturePrograms(waiting,materials)
   await waitReady(waiting)
   return root
 }
 async function waitReady(waiting){
   const gl=renderer.getContext()
   // Early link status on Windows may be synchronous until the
   // compiler is caught up. Let the complete scene submit first.
   await streetSurvey
   const end=performance.now()+151000
   while(waiting.size&&!gl.isContextLost()&&performance.now()<end){
     await submitted(end)
     const t=performance.now()
     for(const p of waiting){
       if(!p.program||p.isReady())waiting.delete(p)
       if(performance.now()-t>3)break
     }
     if(waiting.size)await new Promise(resolve=>setTimeout(resolve,13))
   }
 }
 const compile=(root,target=scene,async=true)=>{
   try{
    if(renderScene.target)renderer.setRenderTarget(renderScene.target)
    if(async&&parallel&&k.pipeline)return waitPrograms(root,renderer.compile(root,cam,target))
    return async?renderer.compileAsync(root,cam,target):renderer.compile(root,cam,target)
   }finally{renderer.setRenderTarget(null)}
 }
 const early=[],depthJobs=[]
 function depthPrograms(){
   const batch=new T.Group()
   for(const side of [T.FrontSide,T.BackSide,T.DoubleSide]){
     const m=new T.MeshDepthMaterial({side,depthPacking:T.RGBADepthPacking})
     const o=new T.Mesh(new T.BufferGeometry(),m)
     depthJobs.push(o)
     batch.add(o)
   }
   // Match the light + shadow flags in Three's depth pass.
   return compile(batch,new T.Scene().add(sun.clone(),new T.HemisphereLight()))
 }
 if(parallel&&!params.has('late')){
  // compileAsync polls immediately. Submit each early pass in its own
  // camera and colour space, then wait on one set behind the street fence.
  const effects=new Set()
  let linked
  const issue=k.pipeline?(root,view)=>{
    capturePrograms(effects,renderer.compile(root,view))
    return (linked??=waitReady(effects)).then(()=>root)
  }:undefined
  early.push(renderScene.prepare?.(issue),depthPrograms(),k.viewGlass?.prepare(issue),k.actorLight?.prepare?.(issue))
 }
 timings.lights=ms()
 await districts
 timings.scripts=ms()
 const nav=controls(k)
 const rinkHud=window.CityRinkHud?.(k)
 k.deferInitialRows=true
 const step=async id=>{k.flush();timings[id]=ms();await pause()}
 // The borough shares the material library and character rig with Greene.
 // Its detailed geometry is independent. Keep only the skyline layer when
 // arriving at a distant address and start the streets before the handoff.
 k.district=new T.Group();k.district.visible=false
 scene.add(k.district);k.district.name='SoHo'
 k.roads=map.roads;k.regions=[];k.deferPopulation=true
 parts.materials(k);done.materials=true
 k.flush()
 let entering,booting=true
 // Submit shaders in independent batches as representative meshes
 // appear. The final scene compile still validates every active variant.
 const pipelined=parallel&&!params.has('serialBoot')&&!params.has('late')
 const warmObjects=new WeakSet(),warmMaterials=new Set()
 let lastBatch=-1
 function preheat(root,force=false){
   if(!pipelined||!booting||!force&&performance.now()-lastBatch<122)return
   lastBatch=performance.now()
   const batch=new T.Group()
   root.traverse(o=>{
     if(!o.material||warmObjects.has(o))return
     warmObjects.add(o)
     const m=o.material,key=Array.isArray(m)?m:m.id+(o.isInstancedMesh?o.instanceColor?'/C':'/I':'/M')
     if(warmMaterials.has(key))return
     warmMaterials.add(key)
     batch.children.push(o)
   })
   if(!batch.children.length)return
   compile(batch,scene,false)
   batch.children.length=0
 }
 const inSohoRange=(x,z)=>Math.abs(x)<840&&Math.abs(z+90)<878
 async function unpack(){
    const started=performance.now()
    const stamp=booting?progress:()=>{}
    const slice=async id=>{
      k.flush()
      k.parent=scene
      if(booting){
        timings[id]=ms()
        preheat(k.district)
      }
      if(!booting&&document.visibilityState==='visible'){
       // Yield through a paint between batches so the player keeps control.
       await new Promise(r=>{
        let timeout=setTimeout(r,55)
        requestAnimationFrame(()=>{clearTimeout(timeout);r()})
       })
      }else await pause()
      k.parent=k.district
    }
    // An arrival from another neighbourhood can coincide with a long
    // street rebuild. Keep partial pages in a private, detached group,
    // and return the kit to the scene before every animation frame.
    if(!booting&&k.stageGroup){
      let start=performance.now()
      slice.batch=async(name,build,split=true)=>{
        const job=k.stageGroup(name,build,split)
        try{
          for(;;){
            const group=job.step()
            if(group&&k.prepare&&group.children.length){
              // Start linking each finished section under the still-hidden
              // district. A proxy leaves visibility and ownership untouched.
              const proxy=new T.Group()
              proxy.children.push(...group.children)
              k.prepare.swap(proxy,()=>{})
              proxy.children.length=0
            }
            const busy=Math.abs(k.eye.x)<245&&Math.abs(k.eye.z+90)<325
            if(performance.now()-start>=(busy?9:5.5)){
              await slice(name)
              start=performance.now()
            }
            if(group)return group
          }
        }catch(error){job.cancel();throw error}
      }
    }
    k.parent=k.district
    try{
      await streetscape(k,map,stamp,slice)
      if(booting)k.secondary.update(k.eye.x,k.eye.z,true)
      else{
        // A direct jump to Greene can land beside several richly modelled
        // corner returns. Use the current eye for each pass if it moves.
        let start=performance.now()
        for(let n=0;n<20&&k.secondary.update(k.eye.x,k.eye.z);n++){
          if(performance.now()-start>6){
            await slice('returns')
            start=performance.now()
          }
        }
      }
      k.flush()
    }finally{k.parent=scene}
    k.districtCpu=Math.round(performance.now()-started)
    const ready=()=>{
      k.districtReady=true;k.shadowDirty=true
      k.district.visible=inSohoRange(k.eye.x,k.eye.z)
      k.world.shell.visible=!k.district.visible
    }
    if(k.prepare){
      k.prepare.swap(k.district,ready)
      await k.prepare.settle()
    }else ready()
 }
 k.ensureDistrict=(x,z,margin=0)=>{
   if(k.districtReady)return
   // Prince through Canal, West Broadway through Broadway. The skyline
   // proxy already represents the roofs outside this patch. Keep the
   // original flight approach, but a person in Tribeca or Chinatown
   // needn't wait for hundreds of unrelated Greene Street interiors.
   if(k.flying){
     // During a boosted high pass the complete roof shell is already
     // visible. Start a cold district as soon as we brake or descend.
     if(!entering&&k.cruising&&k.eye.y-(k.height?.(x,z)||0)>60)return
     if(Math.abs(x)>840+margin||Math.abs(z+90)>878+margin)return
   }else{
     const dx=Math.max(0,Math.abs(x-5)-206)
     const dz=Math.max(0,Math.abs(z+90)-271)
     if(dx*dx+dz*dz>(98+margin)**2)return
   }
   return entering??=unpack().catch(error=>{
     errors.push('SoHo')
     console.error(error)
     if(booting)throw error
   })
 }
 progress('Tracing the avenues')
 const [portalBytes,terrain,signs,rows,horizon,bin,canopy,plantHeights,treeCare,crowns,playTrees,treeSeason,curbSurvey]=await loadContext
 k.curbSurvey=curbSurvey
 k.treeCare=treeCare
 k.crowns=crowns;k.playTrees=playTrees;k.treeSeason=treeSeason
 k.plantHeights=plantHeights
 if(terrain&&window.CityElevation)k.height=CityElevation(terrain)
 // The original Greene blocks and their crossing mesh are built in
 // metres above the sidewalk. Position the assembly on the same field
 // as the surrounding survey. Shared city actors sample it separately.
 k.sohoGrade=k.height?.(0,0)||0
 k.district.position.y=k.sohoGrade
 if(signs&&window.CityShopSigns)k.shopCount=CityShopSigns(k,signs)
 k.roofTones=CityRoofTones(await roofDb)
 k.cityRows=window.CityRows
 if(originalDoors&&signs&&k.height)k.originalPortals=CityPortals(k,(await originalDoors)||portalBytes,signs)
 // Give the browser a turn between survey, skyline, and street
 // batches even when every local asset has already been cached.
 await pause()
 k.deferAerial=true
 k.world=await CityWorld(k,manifest,rows,horizon,bin,canopy,portalBytes,signs,pause)
 if(!baking)k.steam=window.CitySteam?.(k)
 if(parallel&&k.pavingGroups&&k.shared.cityAssets?.road.userData.programs){
   const terrain=new T.Group(),geom=new T.PlaneGeometry(1,1)
   for(const m of k.shared.cityAssets.road.userData.programs())terrain.add(new T.Mesh(geom,m))
   early.push(compile(terrain).finally(()=>{geom.dispose();terrain.clear()}))
 }
 preheat(scene,true)
 await step('borough')
 k.tram=window.CityTram?.(k)
 k.directory=window.CityDirectory?.(k,nav)
 k.cabView=window.CityCabView?.(k)
 k.fares=window.CityFares?.(k,nav)
 // A copied walking view must validate its destination against the
 // first completed tile set, including any requested interiors.
 let initialReady
 k.initialArea=new Promise(resolve=>{initialReady=resolve})
 k.directory?.jump(location.hash.slice(1))
 nav.pose()
 const warmStart=!baking&&!params.has('quickStart')&&!(k.flying&&params.has('quickSky'))
 if(warmStart&&pipelined)k.directPrograms?.seed(k.eye.x,k.eye.z)
 if(warmStart&&pipelined&&k.pipeline){
   k.pipeline.origin={x:k.eye.x,z:k.eye.z}
   k.pipeline.seed?.(k.eye.x,k.eye.z)
   // Decode the shared driver while the first blocks are assembled. The
   // detached rig only joins a vehicle or walker at the usual handoff.
   const motor=nav.motor?.()
   if(!k.tourerDriver&&window.CityTourerDriver&&window.CityBoarding&&window.CityTourerPose&&window.CityTourerDoor&&
      (motor?.driving||!motor&&window.CityMotor&&nav.onFoot?.()))k.tourerDriver=CityTourerDriver(k)
 }
 // Build the street map in parallel with the first blocks. This starts
 // the atlas worker, canvas and compass while the loader still owns
 // input. Stop this small paint loop before the regular HUD warms up.
 const needsMap=window.CityMinimap&&k.directory?.preload&&!params.has('noMinimap')
 function mapStart(){
   k.minimap=window.CityMinimap(k,nav)
   const loading=k.directory.preload()
   if(preview)loading?.then(()=>{
     if(!booting)return
     // Wait for the first two menu surfaces to finish painting.
     let n=0
     function mapSample(){
       if(!booting)return
       if(!finishMenus){
         if(!n)k.directory.preview?.(true)
         if(++n>=7){k.directory.preview?.(false);return}
       }
       requestAnimationFrame(mapSample)
     }
     requestAnimationFrame(mapSample)
   })
 }
 let finishMenus
 if(preview&&!baking&&window.CityMenu){
   k.menu=window.CityMenu(k,nav)
   if(k.menu?.preview){
     let pass=0,request=0
     finishMenus=()=>{
       cancelAnimationFrame(request)
       k.menu.preview(null)
       window.CityPadKeys?.preview?.(false)
       home.samplePause?.(false)
       finishMenus=null
     }
     function sheet(){
       if(!booting||pass>=33)return finishMenus()
       if(!pass||pass===7)k.menu.preview(pass?'play':'scene')
       if(pass===13)window.CityPadKeys?.preview?.(true)
       if(pass===20)window.CityPadKeys?.preview?.(false)
       if(pass===24){k.menu.preview(null);home.samplePause?.(true,!!k.playerCar)}
       pass++
       request=requestAnimationFrame(sheet)
     }
     request=requestAnimationFrame(sheet)
   }
 }
 let mapPaint=0
 if(preview&&needsMap){
   mapStart()
   const stop=performance.now()+4700
   let next=0
   function paintMap(t){
     if(!booting||t>=stop)return
     if(t>=next){
       next=t+100
       k.minimap.update(t)
     }
     mapPaint=requestAnimationFrame(paintMap)
   }
   mapPaint=requestAnimationFrame(paintMap)
 }
 k.deferAerial=false
 k.world.aerial?.update()
 const groveReady=k.world.canopy?.prime?.()
 if(k.height?.polygon)window.CityTransverse?.prepare?.(k)
 const districtLoad=k.ensureDistrict(k.eye.x,k.eye.z,baking||params.has('fullSoho')?1e5:60)
 // Only the full Greene build has an asynchronous street to overlap.
 // The existing speculative queue decodes tiles without exposing them.
 if(districtLoad&&k.pipeline)k.world.prefetch?.(k.eye.x,k.eye.z)
 await districtLoad
 
 // Finish the current street and skyline selection, using some of the
 // existing detail retention bands. No extra survey tiles are requested.
 const initialRange=k.flying&&!params.has('quickSky')?940:warmStart?Infinity:128
 const wide=k.pipeline?.stats.scope==='city'
 const viewMark=wide?.57:.78
 phase('Armando las cuadras',.43)
 let nextCount=0,highWater=1
 function tileProgress(){
   preheat(scene)
   if(!preview||performance.now()<nextCount)return
   nextCount=performance.now()+330
   const left=k.world.pending()
   highWater=Math.max(highWater,left)
   if(left)phase('Armando las cuadras',.43+(viewMark-.52)*(1-left/highWater))
 }
 await k.world.settle(k.eye.x,k.eye.z,initialRange,pipelined?tileProgress:null)
 initialReady()
 k.initialArea=null
 await groveReady
 if(warmStart&&!k.flying)phase('Preparando vehiculos',viewMark-.08)
 const {standby,vehicle}=await nav.prepareDrive?.(warmStart)||{}
 nav.snap()
 await step('streets')
 nav.pose()
 phase('Encendiendo luces',viewMark-.045)
 // A shallow view over the towers needs a wider light frustum, but a
 // fixed large shadow footprint loses the tiny lines of the cast iron at street
 // level. Pick bands with hysteresis and align their origin to the light grid.
 const axisX=new T.Vector3(dir.z,0,-dir.x).normalize(),axisY=new T.Vector3().crossVectors(dir,axisX)
 const aim=new T.Vector3(),shadowDir=dir.clone()
 let centerX=Infinity,centerZ=Infinity,centerY=Infinity,lastShadow=-1,span=0
 function shadows(x,z,time){
   const ground=k.height?.(x,z)||0,alt=k.flying?Math.max(0,k.eye.y-ground-8):0
   const wanted=Math.min(1120,Math.max(82,76+alt*1.59))
   const size=!span||wanted>span*1.16||wanted<span*.76||!alt&&span>82?Math.round(wanted/2)*2:span
   const step=size===82?12:size*.104
   cam.getWorldDirection(aim);aim.y=0
   const front=alt>8?Math.min(alt*1.55,(size-55)*.81):0
   const tx=x+aim.x*front,tz=z+aim.z*front
   // Walking on a tower keeps the 82 m detail band. Re-centre its
   // shadow volume vertically as well, even on a lift with no XZ change.
   const deck=!k.flying&&k.eye.y>ground+36?Math.round((k.eye.y-1.65)/8)*8-ground:0
   const moved=Math.abs(deck-centerY)>4||Math.abs(tx-centerX)>step*1.85||Math.abs(tz-centerZ)>step*1.85||size!==span
   // The near shadow map tracks the actual sun. Quantize changes only
   // during continuous playback, with immediate response to a time scrub.
   const delta=dir.distanceToSquared(shadowDir)
   const rotated=delta>3e-8
   if(!(moved||k.shadowDirty||rotated)||!moved&&delta<.00019&&time-lastShadow<.095)return
   if(delta>0){
     axisX.set(dir.z,0,-dir.x).normalize()
     axisY.crossVectors(dir,axisX)
     shadowDir.copy(dir)
   }
   centerX=Math.round(tx/step)*step;centerZ=Math.round(tz/step)*step
   centerY=deck
   const lift=5+deck+Math.min(alt*.18,105)
   target.set(centerX,lift+(k.height?.(centerX,centerZ)||0),centerZ)
   const units=size*2/light.mapSize.width
   for(const axis of [axisX,axisY]){
     const a=target.dot(axis);target.addScaledVector(axis,Math.round(a/units)*units-a)
   }
   if(span!==size){
     span=size
     const far=span+535
     Object.assign(light.camera,{left:-span,right:span,bottom:-span,top:span,near:6,far:2*far})
     light.camera.updateProjectionMatrix()
     light.bias=-Math.max(.000014,units*.45/(far*2));light.normalBias=.014+units*.34
   }
   sun.position.copy(target).addScaledVector(dir,span+535)
   sun.target.position.copy(target);renderer.shadowMap.needsUpdate=true;k.shadowDirty=false
   lastShadow=time
 }
 const tick=(time,dt,preparing=false)=>{
   const activityDelta=preparing?0:dt
   k.coveredTransit=preparing||!window.walk
   const x=k.eye.x,z=k.eye.z
   const elevation=k.eye.y-(k.height?.(x,z)||0)
   if(renderScene.day)renderScene.day.value=k.skiff||k.playerCar?.active?1:T.MathUtils.smoothstep(elevation,.39,1.47)
   // Thin the local street haze gradually over the open harbor. The
   // Governors Island overlook is only about 20 metres above water.
   const harbor=T.MathUtils.smoothstep(z,2390,3270)
   // Long sight lines across the lawns and reservoir can run 3–4 km.
   // Fade into clearer air inside the park, expressed in the park's grid.
   // At flight altitude the atmosphere remains continuous across the edge.
   const u=x+1034.4,v=z+7208.6
   const cross=Math.abs(.998*u-.063*v),along=Math.abs(.063*u+.998*v)
   const park=(1-T.MathUtils.smoothstep(cross,260,480))*(1-T.MathUtils.smoothstep(along,1815,2115))
   k.openPark=park
   scene.fog.density=.000225+(.00035-.000412*park)*Math.exp(-Math.max(0,elevation-6)/90)
   // Visibility over water is long even from the pedestal. Preserve
   // the street curve inland, with a slow return to altitude haze.
   scene.fog.density=T.MathUtils.lerp(scene.fog.density,.000068+.000092*T.MathUtils.smoothstep(elevation,10,388),harbor)
   // Outboard lens, reduced veiling glare. Preserve depth haze at the
   // far skyline while restoring contrast at the magnified subject.
   if(k.scope)scene.fog.density*=.683
   k.conditions?.update(dt)
   k.daylight?.update?.(time,dt,k.atmosphere,dir)
   if(!booting&&!k.districtReady)k.ensureDistrict(x,z,k.flying?485:160)
   k.district.visible=!!k.districtReady&&inSohoRange(x,z)
   k.world.shell.visible=!k.district.visible
   if(k.districtReady){
     k.parent=k.district;k.secondary.update(x,z);k.parent=scene
     for(const r of k.regions)r.interior.visible=Math.abs(x)<85&&z>r.z0-98&&z<r.z1+98
   }
   shadows(x,z,time)
   // Place the rider and parcel before the pedestrian rig solves its
   // reach. Otherwise the parcel leads the recipient's hands by a frame.
   const courier=!k.playerCar&&!k.photo?.active&&k.fares?.mode==='courier'&&k.bikeRide?.riding
   const footCourier=!k.playerCar&&!k.photo?.active&&!k.fares?.active&&!!k.courierDepartures
   if(courier){nav.bikeAfter(activityDelta);k.fares.update(activityDelta)}
   else if(footCourier)k.fares.update(activityDelta)
   for(let fn of k.animations)fn(time,dt)
   if(k.playerCar&&!k.photo?.active)k.fares?.update(activityDelta)
   k.cabView?.sync()
   k.world?.update(time,dt)
   k.night?.update(time,dt)
   if(!k.photo?.active)nav.cabTick(time)
   if(!k.playerCar&&!k.photo?.active){
     nav.busAfter()
     if(!courier)nav.bikeAfter(activityDelta)
     nav.lakeAfter(activityDelta)
     if(!courier&&!footCourier)k.fares?.update(activityDelta)
   }
   if(activityDelta>0&&!k.photo?.active)k.directory?.journey?.(activityDelta)
   k.weather?.update(time,dt)
   k.steam?.update(time,dt)
   rinkHud?.()
 }
 // Estimate just the primary render, excluding uploads and reflection
 // captures. Reserve its cost before spending time on background scenery.
 k.travelFrame=0;k.drawCost=8
 function draw(realtime=false){
   k.memoria?.()
   k.world?.marks.prepareView?.()
   renderScene.footLight?.(k.tourerDriver,k.playerCar)
   k.floorGuests?.render()
   if(!k.prepare)renderScene(realtime)
   else{
     k.prepare.before()
     try{
       const began=k.travelFrame?performance.now():0
       renderScene(realtime)
       if(began)k.drawCost+=(Math.min(15,performance.now()-began)-k.drawCost)*.085
       if(realtime){
         // Keep secondary captures on separate frames. The street cache
         // continues to fill between the car's rear-view updates.
         if(k.playerCar?.mirror)nav.motor().renderRear()
         else k.viewGlass?.update()
       }
     }finally{k.prepare.after()}
   }
   if(k.photo?.active)k.photo.afterDraw()
   else nav.drawLift?.()
 }
 const maps=await streetDb
 if(maps){k.applyStreetLight?.(maps);k.bakedStreet=!!k.applyStreetLight}
 tick(0,0)
 if(standby&&!k.playerCar){
   cam.getWorldDirection(aim)
   standby.position.copy(cam.position).addScaledVector(aim,6.4)
   standby.position.y-=.84
   standby.visible=true
   scene.add(standby)
 }
 const captureRear=warmStart&&vehicle?.primeRear?.()
 if(baking){
  const t=new T.Vector3(0,9,-88)
  Object.assign(light.camera,{left:-253,right:253,bottom:-253,top:253,near:5,far:1470})
  light.camera.updateProjectionMatrix();sun.position.copy(t).addScaledVector(dir,719);sun.target.position.copy(t)
  light.bias=-.000035;light.normalBias=.061;renderer.shadowMap.needsUpdate=true
 }
 let ferrySample
 if(parallel){
   phase('Preparando la vista',viewMark)
   const batch=new T.Group(),seen=new Set()
   scene.traverse(o=>{
    if(!o.material)return
    const key=Array.isArray(o.material)?o.material:o.material.id+(o.isInstancedMesh?o.instanceColor?"/C":"/I":"/M")
    if(seen.has(key))return
    seen.add(key)
    batch.children.push(o)
    // A Midtown start can see tinted harbor craft but no passenger
    // ferry. The other heading needs the same material without a tint.
    if(eco&&preview&&warmStart&&o.isInstancedMesh&&o.instanceColor&&
       o.geometry.attributes.marineLight&&!Array.isArray(o.material))ferrySample=o
   })
   if(ferrySample&&!seen.has(ferrySample.material.id+'/I')){
     ferrySample=new T.InstancedMesh(ferrySample.geometry,ferrySample.material,1)
     ferrySample.visible=false
     scene.add(ferrySample)
     batch.children.push(ferrySample)
   }else ferrySample=null
   // Compiling materials needs the scene lights. Skip geometry and shadows
   // until their GPU programs are ready. Keep yielding to page input.
   const shaders=compile(batch)
   if(!baking&&!params.has('noprogressive')&&window.CityPrepare){
     k.prepare=CityPrepare(k,compile)
     k.prepare.start?.(warmStart&&!k.flying)
     if(warmStart&&vehicle){
       // Link the three dented traffic variants and both contact effects
       // here. A quiet initial frame needs no live collision or particles.
       k.world.motion.v?.warmImpact?.()
       vehicle.effects?.prime?.()
     }
   }
   warmMaterials.clear()
   // Once we have compiled all visible materials, a slow optional
   // catalogue may only compact future sources, never start new links.
   k.directPrograms?.endSeed()
   timings.queued=ms()
   // Use actual compiler progress on long first visits. Repeated writes
   // of identical text would trigger additional raster work on Windows.
   const supplement=k.pipeline?.origin&&k.pipeline.start()
   const progress=k.pipeline?.stats
   const report=progress&&setInterval(()=>{
     if(!progress.covered||!progress.sent)return
     const fraction=Math.min(1,k.pipeline.fraction)
     phase('Preparando la vista',viewMark+(.89-viewMark)*fraction)
   },275)
   try{
     if(supplement)await supplement
     openLights()
     await Promise.all([...early,shaders])
   }finally{openLights();clearInterval(report)}
   batch.children.length=0
   await k.prepare?.prime(warmStart&&ms()>24000?12000:1500)
   await step('compiled')
 }
 if(!eco&&preview&&warmStart&&k.prepare){
   await k.prepare.stageBoot(end=>submitted(end,true),f=>phase('Preparando edificios',.896+.018*f))
   timings.geometry=k.prepare.stats.bootBuffers
 }
 if(k.pipeline){
   phase('Preparando reflejos',.916)
   // Missing scratch resources should only skip the optional preview.
   // The first proper render below still verifies the real scene.
   try{
     await k.pipeline.firstDraw(renderScene.target)
     k.prepare?.primeWater?.()
   }catch(e){
     if(renderer.getContext().isContextLost())throw e
     k.pipeline.stats.previewFallback=true
     console.warn('Graphics preview skipped',e)
   }
   // A full draw needs synchronous program reflection and state queries.
   // Drain the preceding graphics work asynchronously before issuing it.
   await submitted(performance.now()+80000)
   await step('preflight')
 }
 // Direct tiers also meet previously hidden street fronts on the first
 // camera turn. Reuse only ready local materials and degenerate geometry.
 const releaseProxies=preview&&warmStart&&k.prepare?.touch()
 if(preview)await step('primed')
 try{draw()}finally{
   if(releaseProxies)releaseProxies()
   if(ferrySample){scene.remove(ferrySample);ferrySample.dispose();ferrySample=null}
 }
 // The moving shadow pass runs before the first scene render. It cannot
 // draw the waiting driver until that render has made the static sun map.
 // Exercise the real rig once before the reserved car leaves the scene.
 if(standby&&!k.playerCar&&k.tourerDriver?.group?.parent===standby)k.actorLight?.draw()
 if(captureRear)captureRear()
 await step('first frame')
 for(let o of depthJobs){o.material.dispose();o.geometry.dispose()}
 if(baking){
   phase('Puliendo vidrios',.93)
   k.baked=await k.reflectStreet(renderer)
   await step('reflections')
   draw()
 }
 // A linked program can still stall on the first real draw, particularly
 // the multisampled shadows and temporal HDR targets. Let the GPU finish
 // behind the loader without blocking input or calling gl.finish().
 async function submitted(end=performance.now()+46000,geometry=false){
   const gl=renderer.getContext()
   const job=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
   if(!job)return pause()
   gl.flush()
   try{
     // Building buffers arrive in small, sequential batches. Probe those
     // fences sooner, backing off if the driver is still working. Retain
     // the slower wait for shaders, full scene draws and the final gate.
     let delay=geometry?2:12
     while(gl.clientWaitSync(job,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<end&&!gl.isContextLost()){
       await new Promise(r=>setTimeout(r,delay))
       delay=Math.min(12,delay*2)
     }
   }finally{gl.deleteSync(job)}
 }
 if(warmStart){
   phase('Terminando la calle',.94)
   await submitted()
   if(standby&&!k.playerCar){
     // Submit the assembled car once with the actual scene lighting. Its
     // first use should never require a vehicle build or a texture decode.
     scene.remove(standby)
     standby.visible=false
     const driver=k.tourerDriver?.group
     if(driver?.parent===standby)driver.visible=false
     renderer.shadowMap.needsUpdate=true
     k.shadowDirty=true
   }
   k.streamPaint=!params.has('gpuPaint')
   // Run both temporal buffers and drain first-view uploads. Use the
   // actual queues to exit early and cap the wait on slow or lost GPUs.
   const deadline=performance.now()+32000
   let clear=0
   for(let i=0;i<36;i++){
     const began=performance.now()
     tick(0,0)
     draw(true)
     const dt=performance.now()-began
     await submitted(deadline)
     const pending=k.prepare?.busy||k.world.pending()
     clear=!pending&&dt<16?clear+1:0
     if(performance.now()>=deadline||i>=5&&clear>=3)break
   }
 }
 if(!params.has('todo'))CityOculta(k,renderer,scene,cam)
 if(!params.has('sinMemoria'))CityMemoria(k,renderer,scene,cam)
 const pub={draw,sun,k,done,errors,cam,renderer,scene,timings,...nav,tick,stats:{frames:0,fps:0}}
 booting=false
 if(!baking){
   if(!params.has('noArrival'))k.arrival=window.CityArrival?.(k,nav,preview)
   k.photo=window.CityPhoto?.(k,nav)
   finishMenus?.()
   if(preview)k.directory?.preview?.(false)
   k.menu??=window.CityMenu?.(k,nav)
   if(mapPaint)cancelAnimationFrame(mapPaint)
   if(!k.minimap&&needsMap)mapStart()
   if(k.initialGame){
     if(!k.resumeBootHash)k.fares?.start(k.initialGame.mode,k.initialGame.course)
     k.initialGame=null
   }
 }
 k.streamPaint=!params.has('gpuPaint')
 k.world?.marks?.warm?.()
 k.warmCarts?.()
 let previewTime=0
 // Paint the real overlay while the view is paused. Chrome can postpone
 // compositing, text and map work indefinitely behind an opaque loader.
 // Measure frame *delivery* here, distinct from WebGL work completion.
 // Use real dashboard layers, including the destination and distance
 // fields that change on a delivery. Don't touch live announcements,
 // gameplay, vehicle state, labels the user can see, or their timers.
 function warmPanels(){
   const labels=[],marker=k.fares?.preview?.()
   // Rehearse a non-announcing copy of the dynamic status strip while the
   // loader covers it. The live HUD can still announce actual events.
   const panel=$('motor'),status=panel&&!panel.hidden&&!k.playerCar?.tour&&k.playerCar?document.createElement('span'):null
   const lamp=status&&$('motor-lights'),gear=status&&$('motor-gear')
   if(status){
     status.id='motor-preview'
     status.setAttribute('aria-hidden','true')
     status.hidden=true
     panel.appendChild(status)
   }
   function sample(selector,format){
     const node=document.querySelector(selector)
     if(!node||node.children.length||node.closest('[hidden],[role=status],[aria-live]'))return
     labels.push([node,node.textContent,format])
   }
   sample('#motor-speed',p=>String(Math.round(p*89)))
   sample('.on-bike #bike-offer span',p=>'Bike share · '+Math.round(22*p)+' mph · Dismount')
   sample('.fare-active #fare-panel .fare-label b',p=>Math.floor(p*999)+' ft')
   sample('.fare-active #fare-panel .fare-order span',p=>Math.floor(870-p*857)+' ft · Broadway')
   // The meter next to the bike label is its own moving layer.
   // Its first fractional width can cost more than the text paint.
   // A courier is seated on a bike throughout this rehearsal. Forcing the
   // bus controls over the bike status bar paints a second, unrelated HUD.
   const rideTray=!k.flying&&!k.playerCar&&k.fares?.mode!=='courier'&&!k.busRide?.riding&&!k.railRide?.riding?$('bus-panel'):null
   const bikeTag=document.querySelector('.on-bike #bike-offer')
   const saved=bikeTag?.style.getPropertyValue('--pedal')
   return p=>{
     marker?.(p)
     // Rehearse the raster layers that swap when the pointer is captured.
     // Keep the input state, focus and actual pointer lock untouched.
     const focus=p!==null&&p>.45&&p<.88
     document.body.classList.toggle('sample-look',focus)
     // Rehearse the seat icon, divider and progress bar while covered.
     // Preserve boarding, focus, accessible labels and button visibility.
     if(rideTray){
       const show=p!==null&&p>.24&&p<.9
       rideTray.classList.toggle('sample-ride',show)
       if(show)rideTray.style.setProperty('--sample-travel',Math.round(p*100)+'%')
       else rideTray.style.removeProperty('--sample-travel')
     }
     if(bikeTag){
       if(p===null&&!saved)bikeTag.style.removeProperty('--pedal')
       else bikeTag.style.setProperty('--pedal',p===null?saved:p.toFixed(2))
     }
     if(status){
       // Rehearse the same button raster paths as real controls. The
       // temporary visual states don't update headlamps or announce keys.
       lamp?.classList.toggle('sample-light',p!==null&&p>.25&&p<.85)
       gear?.classList.toggle('sample-indicator',p!==null&&p>.38&&p<.92)
       if(p===null)status.remove()
       else{
          const t=p>.83?'Traffic ahead':p>.63?'Red light ahead':p>.22?'Brake assist':''
          if(status.textContent!==t){status.textContent=t;status.hidden=!t}
       }
     }
     for(const [el,orig,format]of labels){
       const v=p===null?orig:format(p)
       if(el.textContent!==v)el.textContent=v
     }
   }
 }
 if(preview)k.warmPanels=warmPanels
 if(preview){
   // Show both desktop and controller keycaps inside the inert sample.
   // Never switch input type, open a modal or press a button.
   const pad=window.CityPad
   const legends=k.playerCar?
    [[18,'','Steer'],[7,'','Accelerate'],[6,'','Brake / reverse'],[0,'Space','Handbrake'],
      [3,'KeyV','Exit'],[5,'KeyC','Camera'],[11,'','Look back'],[2,'KeyL','Headlights']]:
    [[18,'','Move'],[19,'','Look'],[0,'Space','Jump'],[2,'KeyE','Interact'],[3,'KeyV','Drive'],[1,'KeyF','Fly'],[10,'ShiftLeft','Run']]
   // Rehearse the renderer that really owns each layer. The in-game
   // strip is removed when the controller keyboard, map or pause opens.
   let surface
   const caps=state=>{
     if(surface==='map')window.CityPadMap?.preview?.()
     if(surface==='home')pad?.previewPause?.(false)
     surface=state
     if(!pad||!pad.label)return
     const hud=state==='menu'||state==='drive'||state==='play'
     window.CityPadHud?.({active:hud,kind:pad.kind,label:pad.label,k,context:state},hud?legends:[])
     if(state==='map')window.CityPadMap?.preview?.(pad,k.directory?.pad)
     if(state==='home')pad.previewPause?.(true)
   }
   // Only the second pass hides the playing HUD behind the activities
   // sheet. Leave the first uninterrupted dashboard and mirror warmup.
   function previewTab(page){
     k.menu?.preview?.(page)
     document.body.classList.toggle('city-open',!!page)
   }
   const arrows=k.playerCar?'drive':'play'
   const began=performance.now()
   let end=began+(eco?65500:77000)
   let last=began,n=0,peak=0,good=0
   const programs=k.pipeline||k.directPrograms
   let gate=programs?.gate?.(true),away=0
   function visibility(){
     if(document.hidden){away=performance.now();return}
     if(away){
       last=performance.now();end+=last-away;away=0;good=0
       gate=programs?.gate?.(true)
     }
   }
   document.addEventListener('visibilitychange',visibility)
   if(document.hidden)visibility()
   let panels
   let revealed=false
   // Submit the cockpit, real mirror and hood with the dashboard under
   // the opening card. Hold physics and transfer the original view back
   // before revealing the city. Tour and door cameras have their own rigs.
   let audition
   const meter=timings.settle={resets:0,last:0,shown:0,gate:0}
   phase('Casi listo',.965)
   while(performance.now()<end&&n<30){
     if(document.hidden){
       await new Promise(requestAnimationFrame)
       last=performance.now()
       good=0
       continue
     }
     nav.keys.clear()
     if(false){
       if(n===0)caps(arrows)
       if(n===8){k.menu?.preview?.('play');caps('menu')}
       if(n===13)window.CityPadKeys?.preview?.(true)
       if(n===20)window.CityPadKeys?.preview?.(false)
       if(n===23){k.menu?.preview?.(null);caps(arrows)}
       if(n===27)k.directory?.preview?.(true)
       if(n===33)k.directory?.preview?.(false)
       if(n===36){caps(null);home.samplePause?.(true,!!k.playerCar)}
       if(n===43)home.samplePause?.(false)
       if(n===45){previewTab('scene');caps('menu')}
       if(n===50){previewTab('play');caps('menu')}
       if(n===54){previewTab(null);k.directory?.preview?.(true);caps('map')}
       if(n===61){caps(arrows);k.directory?.preview?.(false)}
       if(n===67){previewTab('play');caps('menu')}
       if(n===74){caps(null);window.CityPadKeys?.preview?.(true)}
       if(n===82){window.CityPadKeys?.preview?.(false);previewTab(null);caps(arrows)}
       if(n===89){caps(null);home.samplePause?.(true,!!k.playerCar)}
       if(n===90)caps('home')
       if(n===97){caps(null);home.samplePause?.(false)}
     }
     // A delayed lane placement can make frame zero too early.
     if(!audition&&n<=9&&k.playerCar?.active)audition=vehicle?.audition?.()
     if(audition){
       if(n===9||n===27)audition(n===9?1:2)
       if(n===43)audition(null)
     }
     if(k.playerCar&&!k.playerCar.active)nav.move(.015,0)
     else if(k.playerCar)nav.move(0,previewTime)
     nav.pose()
     k.travelFrame=performance.now()
     // Let traffic, lighting and street displays settle. Hold player
     // position, boarding, fare clocks and all delivery progress.
     previewTime+=1/60
     try{tick(previewTime,1/60,true);draw(true)}
     finally{k.travelFrame=0}
     const nowView=performance.now()
     if(!revealed){
       // Exercise the actual dynamic figures and heading layer under the
       // translucent load screen. Leave player and camera transforms alone.
       const step=Math.min(n,67),sweep=Math.sin(Math.PI*step/67)
       panels??=warmPanels()
       panels(sweep)
       const elements=cam.matrixWorld.elements,a=elements[8],b=elements[10],c=Math.cos(.7*sweep),s=Math.sin(.7*sweep)
       elements[8]=a*c-b*s;elements[10]=a*s+b*c
       try{k.minimap?.update(nowView)}finally{elements[8]=a;elements[10]=b}
       if(n>=6){
         panels(null);panels=null
         $('load').classList.add('preview')
         revealed=true
         meter.shown=Math.round(nowView-began)
         good=0
       }
     }else k.minimap?.update(nowView)
     // A timeout is not a frame. If presentation is blocked, do not
     // keep queuing whole scenes on the GPU or run the city clock.
     await new Promise(requestAnimationFrame)
     const now=performance.now(),dt=now-last
     peak=Math.max(peak,dt)
     last=now;n++
     if((eco||revealed)&&dt>=70){
       meter.last=Math.round(now-began);meter.resets++
       // Recheck late browser work only if the previous gate had
       // finished. Leave an in-flight probe alone.
       if(dt>175&&meter.gate&&gate&&n<800){
         gate=programs?.gate?.();meter.gate=0
       }
     }
     good=dt<(eco?105:70)?good+1:0
     if(n%12===0)phase(n<180?'Casi listo':'Ultimos detalles',.965+.034*(1-Math.exp(-n/130)))
     const ok=!gate||gate()
     if(ok&&!meter.gate)meter.gate=Math.round(now-began)
     if(revealed&&n>12&&good>=4)break
   }
   caps(null)
   previewTab(null)
   k.directory?.preview?.(false)
   window.CityPadKeys?.preview?.(false)
   home.samplePause?.(false)
   audition?.(null)
   document.removeEventListener('visibilitychange',visibility)
   await submitted(end)
   nav.keys.clear()
   panels?.(null)
   timings.hud=[n,Math.round(peak),Math.round(performance.now()-began)]
 }
 timings.ready=ms()
 window.walk=pub
 home.ready(k)
 const deferredTravel=k.resumeBootHash
 deferredTravel?.()
 if(!deferredTravel&&location.hash==='#activities')k.menu?.browse?.()
 else if(!deferredTravel&&params.get('map')==='detail'){
   k.directory.show()
   if(!k.directory.coverage?.visible)k.directory.coverage?.change()
   $('whole').click()
   const url=new URL(location.href)
   url.searchParams.delete('map')
   history.replaceState(null,'',url)
 }
 let last=performance.now(),lastDraw=0,ref=last,frames=0,simulation=previewTime
 function frame(time){
  requestAnimationFrame(frame)
  if(document.hidden||k.directory?.open||k.driveHelp?.open||home.open){
    last=ref=lastDraw=time;frames=0;quality.reset();return
  }
  if(time-lastDraw<8)return
  const dt=T.MathUtils.clamp((time-last)/1000,0,.066);last=time
  // Pause moving vessels, visitors and rolling stock with the directory
  // or a hidden tab. A cold upload cannot jump a rider through the harbor.
  if(k.arrival?.active){
    // Only the lane search advances under the cover. Timed deliveries,
    // the passenger, foot placement and held acceleration all wait.
    k.travelFrame=0
    quality.reset()
    nav.keys.clear()
    if(k.arrival.preparing){k.arrival.frame();lastDraw=ref=time;frames=0;return}
    if(k.playerCar&&!k.playerCar.active)nav.move(dt,simulation)
    else if(preview&&k.playerCar)nav.move(0,simulation)
    nav.pose()
    const pass=k.arrival.preview?Math.min(.034,dt):0
    simulation+=pass
    tick(simulation,pass,true)
    nav.tickSound()
    const release=k.arrival.prime()
    try{draw(true)}finally{release?.()}
    k.minimap?.update(time)
    k.arrival.frame()
    lastDraw=ref=time;frames=0
    return
  }
  // Turns on foot and a cycling approach can stream just as much geometry
  // as a drive. Start their CPU and upload budget before movement, too.
  k.travelFrame=performance.now()
  const held=k.menu?.open||k.photo?.active
  if(held)quality.reset()
  else if(quality.auto)quality.tick(time,resize)
  if(!held){simulation+=dt;const C=window.__CS;if(!C?.antes(dt)){nav.move(dt,simulation);nav.pose()}C?.despues(dt)}
  const elapsed=T.MathUtils.clamp((time-lastDraw)/1000,0,.08);lastDraw=time
  if(held){
    if(!k.photo?.active)k.conditions?.update(dt)
    k.menu?.update()
    k.photo?.update(dt)
  }
  tick(simulation,held?0:elapsed);nav.tickSound();window.__CS?.pinta(elapsed)
  draw(true);k.travelFrame=0;frames++;pub.stats.frames++
  if(!held)k.minimap?.update(time)
  if(time-ref>980){pub.stats.fps=Math.round(frames*1000/(time-ref));home.showFps(pub.stats.fps);ref=time;frames=0}
 }
 requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e.stack||e);if(window.CityHome)CityHome.error(e);else $('status').textContent=e.message})
