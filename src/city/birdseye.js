// 160 m tile bounds of the WebP strips, north to south. Keep a gutter on
// every edge, including over the adjacent image, for oblique mip sampling.
;((global)=>{
const tiles=[[-26,-120,-14,-100],[-24,-100,-9,-80],[-20,-80,13,-60],[-18,-60,13,-40],[-17,-40,11,-20],[-17,-20,18,0],[-9,0,16,20],[-10,20,12,32]]
const px=96,pad=16,unit=160
if(typeof module==='object'&&module.exports){module.exports={tiles,px,pad,unit};return}

global.CityAerial=function CityAerial(k){
 const {T,scene}=k
 const survey=k.survey?.city?.tiles
 const coverage=survey?.length?new Set(survey):null
 const group=new T.Group()
 group.name='Manhattan · aerial ground'
 scene.add(group)
 const strips=tiles.map(([a,b,c,d],id)=>({
   id,x:a*unit,z:b*unit,X:c*unit,Z:d*unit,w:(c-a)*px+pad*2,h:(d-b)*px+pad*2,
   mesh:null,job:null,blob:null,scale:0,dist:Infinity,failed:false
 }))
 // A relief grid follows the terrain, so the two meshes may cross even
 // with distinct ground offsets. Cut out each fully streamed street cell.
 const cells=new Uint8Array(64*160),prev=new Uint8Array(cells.length)
 const mask=new T.DataTexture(cells,64,160,T.RedFormat)
 mask.name='Loaded ground cells'
 mask.needsUpdate=true
 let dead=false,nRequests=0,unsettled=0
 function stamp(){
   const live=k.world?.live
   if(!live)return
   cells.fill(0)
   for(const c of live.values()){
    if(!c.group?.visible||c.dead)continue
    const u=c.x/unit+32,v=c.z/unit+124
    if(u>=0&&u<64&&v>=0&&v<160)cells[u+64*v]=255
   }
   for(let i=0;i<cells.length;i++)if(cells[i]!==prev[i]){
    prev.set(cells);mask.needsUpdate=true;break
   }
 }
 function surface(s){
   const elevated=typeof k.height==='function'
   const n=elevated?(k.eco?3:5):0
   const cols=n?(s.X-s.x)/unit*n:1,rows=n?(s.Z-s.z)/unit*n:1
   const g=new T.PlaneGeometry(1,1,cols,rows)
   const a=g.attributes.position,uv=g.attributes.uv
   const active=elevated&&coverage?new Uint8Array(a.count):null
   if(active){
    // Whole tiles outside the city do not need relief samples or triangles.
    const indices=[]
    for(let iz=0;iz<rows;iz+=n)for(let ix=0;ix<cols;ix+=n){
     if(!coverage.has((s.x/unit+ix/n)+'_'+(s.z/unit+iz/n)))continue
     for(let j=iz;j<iz+n;j++)for(let i=ix;i<ix+n;i++){
      const l=j*(cols+1)+i,b=l+cols+1
      active[l]=active[l+1]=active[b]=active[b+1]=1
      indices.push(l,b,l+1,b,b+1,l+1)
     }
    }
    g.setIndex(indices)
   }
   for(let j=0,i=0;j<=rows;j++)for(let m=0;m<=cols;m++,i++){
    const x=s.x+(s.X-s.x)*m/cols,z=s.z+(s.Z-s.z)*j/rows
    const h=elevated&&(!active||active[i])?(k.height(x,z)||0):0
    a.setXYZ(i,x,h-.235,z)
    uv.setXY(i,(pad+(x-s.x)*(px/unit))/s.w,1-(pad+(z-s.z)*(px/unit))/s.h)
   }
   g.deleteAttribute('normal')
   g.computeBoundingSphere()
   s.profile=k.height
   return g
 }
 const r=k.renderer
 const canSlice=!!(r?.capabilities?.isWebGL2&&r.copyTextureToTexture&&T.FramebufferTexture)
 const assembly={bands:0,blocks:0,peak:0,aborted:0,fallback:0}
 function setup(tex,s){
   tex.name='Aerial · band '+s.id
   tex.flipY=false
   tex.colorSpace=T.SRGBColorSpace
   tex.anisotropy=k.eco?1:4
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
   tex.needsUpdate=true
   return tex
 }
 // Avoid synchronously sending e.g. 25 MiB on the first draw of Fifth
 // Avenue. The old mip chain remains visible throughout the transfer.
 async function upload(s,image,controller){
   const {width:w,height:h}=image
   const dst=setup(new T.FramebufferTexture(w,h),s)
   const pos=new T.Vector2(),src=new T.Texture()
   const rows=Math.max(16,Math.floor(410000/(w*16))*16)
   let accepted=false
   try{
     for(let y=0;y<h;y+=rows){
       if(controller.signal.aborted||dead)return null
       const height=Math.min(rows,h-y)
       const slice=await createImageBitmap(image,0,y,w,height,{premultiplyAlpha:'none',colorSpaceConversion:'none'})
       try{
         await new Promise(requestAnimationFrame)
         if(controller.signal.aborted||dead)return null
         const t=performance.now()
         src.image=slice
         if(!y)r.initTexture(dst)
         // FramebufferTexture reserves all levels without initializing
         // them. Three generates the complete mip chain on the final copy.
         dst.generateMipmaps=y+height===h
         r.copyTextureToTexture(pos.set(0,y),src,dst)
         assembly.blocks++
         assembly.peak=Math.max(assembly.peak,performance.now()-t)
       }finally{slice.close()}
     }
     accepted=true;assembly.bands++
     return dst
   }finally{
     src.dispose()
     if(!accepted){dst.dispose();assembly.aborted++}
   }
 }
 function insert(s,image,scale,uploaded){
   const texture=uploaded||setup(new T.Texture(image),s)
   s.scale=scale
   if(s.mesh){
    const old=s.mesh.material.map
    s.mesh.material.map=texture
    old.image.close?.();old.dispose()
    return
   }
   const m=new T.MeshBasicMaterial({map:texture,alphaTest:.46})
   m.defines={TERRAIN_DEPTH:1}
   m.name='Aerial street colour'
   const sky=k.daylight?.uniforms,field=k.eco&&k.daylight?.lampField
   m.customProgramCacheKey=()=> 'aerialGround.2.'+(sky?1:0)+(field?1:0)
   m.onBeforeCompile=sh=>{
    sh.uniforms.loadedCells={value:mask}
    sh.vertexShader='varying vec2 grid;\n'+sh.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\n grid=position.xz/160.+vec2(32.,124.);')
    sh.fragmentShader='varying vec2 grid; uniform sampler2D loadedCells;\n'+sh.fragmentShader.replace('#include <map_fragment>',
     '#include <map_fragment>\n if(texture2D(loadedCells,(floor(grid)+.5)/vec2(64.,160.)).r>.5)discard;'+
     (window.CityTribecaPiers?.opening?.('(grid-vec2(32.,124.))*160.')||''))
    if(!sky)return
    // The survey records daytime pavement and painted canopy shadows.
    // Let these strips receive the same sky as the streamed roads.
    Object.assign(sh.uniforms,{aSky:sky.nySkyLight,aSun:sky.nySunDir,aDirect:sky.nyDirect,
      aNight:sky.nyNight,aAutumn:k.autumn||{value:0}})
    if(field)sh.uniforms.aLamps=field
    sh.fragmentShader=`
      uniform vec3 aSky,aSun;
      uniform float aDirect,aNight,aAutumn;
      ${field?'uniform sampler2D aLamps;':''}
    `+sh.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      vec3 ground=diffuseColor.rgb;
      float turf=smoothstep(.006,.047,ground.g-max(ground.r,ground.b));
      // Grass stays green longer than the darker canopy in the survey.
      float lawn=smoothstep(.137,.257,ground.g);
      vec3 autumn=mix(vec3(1.29,.574,.218),vec3(.778,.591,.555),lawn);
      vec3 foliage=mix(vec3(.607,.616,.712),autumn,aAutumn);
      ground*=mix(vec3(1.),foliage,turf);
      float height=clamp(aSun.y,0.,1.);
      vec3 key=mix(vec3(1.,.491,.202),vec3(1.036,.973,.92),smoothstep(.008,.534,height));
      vec3 ambient=aSky*vec3(.545,.609,.668)*(1.-.316*aDirect);
      diffuseColor.rgb=ground*(ambient+key*(.516*sqrt(height)*aDirect));
      ${field?`
       // With no full-screen lens in Eco, shade the distant road map here.
       if(aNight>.093){
         vec2 world=(grid-vec2(32.,124.))*160.;
         vec2 uv=(world+vec2(3840.,18560.))/vec2(6400.,21440.);
         float power=texture2D(aLamps,uv).r;
         float lamp=power*(1.416-.416*power)*smoothstep(.093,.83,aNight);
         vec3 tint=mix(vec3(.361,.169,.078),vec3(.334,.278,.223),smoothstep(.086,.886,power));
         diffuseColor.rgb+=lamp*sqrt(ground)*tint;
       }
      `:''}
    `)
   }
   const mesh=new T.Mesh(surface(s),m)
   mesh.name='Manhattan · aerial '+s.id
   mesh.matrixAutoUpdate=false;mesh.renderOrder=361
   s.mesh=mesh;group.add(mesh)
 }
 async function request(s,scale){
   const controller=s.job=new AbortController()
   nRequests++
   let image
   try{
    if(!s.blob){
     const url='./data/aerial-'+s.id+'.webp'
     const r=await fetch(url,{signal:controller.signal})
     if(!r.ok)throw Error(url+' '+r.status)
     const blob=await r.blob()
     if(controller.signal.aborted)return
     s.blob=blob
    }
    const opts={imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'}
    if(scale>1){
      opts.resizeWidth=s.w/scale;opts.resizeHeight=s.h/scale;opts.resizeQuality='medium'
    }
    image=await createImageBitmap(s.blob,opts)
    if(dead||controller.signal.aborted)return
    let uploaded
    if(canSlice&&typeof requestAnimationFrame==='function'&&image.width*image.height>1152000&&!k.wholeBands){
      try{uploaded=await upload(s,image,controller)}
      catch(e){assembly.fallback++}
    }
    if(dead||controller.signal.aborted){uploaded?.dispose();return}
    insert(s,image,scale,uploaded)
    if(!uploaded)image=null
   }catch(e){
    if(!controller.signal.aborted){
     s.failed=true;console.warn('Aerial band '+s.id,e.message)
     k.errors?.push('aerial-'+s.id)
    }
   }finally{
    image?.close()
    if(s.job===controller)s.job=null
    nRequests--
   }
 }
 function remove(s){
   if(s.job)s.job.abort()
   s.blob=null;s.scale=0
   if(!s.mesh)return
   const {geometry,material}=s.mesh
   s.mesh.removeFromParent();s.mesh=null
   geometry.dispose();material.map.image.close?.();material.map.dispose();if(k.retire)k.retire(material);else material.dispose()
 }
 function update(){
   if(dead||!group.visible)return
   stamp()
   const {x,y,z}=k.eye||k.camera.position
   const reach=Math.min(k.camera?.far||6800,Math.max(3300,3300+(y-8)*18))
   let next=null,rate=1,priority=Infinity,regridded=false
   unsettled=nRequests
   for(const s of strips){
    s.dist=Math.hypot(Math.max(0,s.x-x,x-s.X),Math.max(0,s.z-z,z-s.Z))
    if(s.dist>reach+890){remove(s);continue}
    if(s.mesh){
     if(s.profile!==k.height&&!regridded){
      const old=s.mesh.geometry;s.mesh.geometry=surface(s);old.dispose();regridded=true
     }
    }
    // Decode distant bands at mip resolution. Keep the old image until
    // the replacement is ready, with overlap on each change of scale.
    let scale=k.eco||s.w>k.renderer?.capabilities?.maxTextureSize?2:1
    if(s.dist>(s.scale>scale?1630:2110))scale*=2
    if(scale<4&&s.dist>(s.scale===4?3980:4790))scale=4
    if(!s.failed&&!s.job&&s.dist<=reach&&s.scale!==scale){
     unsettled++
     const urgency=s.dist+(s.scale&&s.scale<scale?7000:0)
     if(urgency<priority){priority=urgency;next=s;rate=scale}
    }
   }
   if(next&&nRequests<2)request(next,rate)
 }
 function restore(){
   for(const s of strips)if(s.job||s.mesh?.material.map.isFramebufferTexture)remove(s)
 }
 r?.domElement?.addEventListener?.('webglcontextrestored',restore)
 function dispose(){
   if(dead)return
   r?.domElement?.removeEventListener?.('webglcontextrestored',restore)
   dead=true;for(const s of strips)remove(s)
   group.removeFromParent();mask.dispose()
 }
 // Wait for the entry point to be known. During a deep link the initial
 // camera may still be over SoHo while the user is headed north.
 if(!k.deferAerial)update()
 return {update,dispose,assembly,get pending(){return dead?0:unsettled},get visible(){return group.visible},set visible(v){group.visible=!!v}}
}
})(globalThis)
