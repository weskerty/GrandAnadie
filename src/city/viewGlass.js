'use strict'
// A small, local radiance cache for the street. Four horizontal views share
// one texture. Depth in alpha lets a window look up the opposite facade
// from its own position, irrespective of which side of the street the
// viewer was on when that view was recorded. No downloads or disk cache.
window.CityViewGlass=function(k){
 const {T,camera,renderer,scene,eye}=k
 if(k.eco||!k.lens?.target||!k.roofField||!renderer.capabilities.isWebGL2||
    renderer.capabilities.maxTextures<16)return
 const width=384,height=288,near=.105,far=103
 const origin=Array.from({length:4},()=>new T.Vector4(0,0,0,0))
 const lens=new T.PerspectiveCamera(Math.atan(.9375)*360/Math.PI,width/height,near,far)
 // Each direction has two versions. Replace the older one, then
 // crossfade in world space. A stride past a shop must never turn off
 // the reflection while the view on the next slab is being populated.
 const old=origin.map(o=>o.clone()),row=new T.Vector4()
 const texture=new T.WebGLRenderTarget(width*4+256,height*2,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:false})
 texture.texture.name='Street · reflected radiance and range'
 const depth=new T.DepthTexture(width,height,T.CityDepthType)
 const probe=new T.WebGLRenderTarget(width,height,{depthTexture:depth,type:T.HalfFloatType,generateMipmaps:false})
 probe.texture.name='Street · radiance scratch'
 const screen=new T.OrthographicCamera(-1,1,1,-1,0,1),pack=new T.Scene()
 const transfer=new T.ShaderMaterial({
  uniforms:{raw:{value:probe.texture},dist:{value:depth}},
  depthTest:false,depthWrite:false,toneMapped:false,transparent:false,
  vertexShader:`varying vec2 st;
  void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;uniform sampler2D raw,dist;
  void main(){
    const float n=${near},f=${far.toFixed(1)};
    vec4 sample0=texture2D(raw,st);
    float z=texture2D(dist,st).r;
    #ifdef USE_LOGDEPTHBUF
      float t=exp2(z*log2(1.+f))-1.;
    #else
      float t=RZ_D(z,n,f);
    #endif
    // A commuter or a taxi moves on long before a static building
    // would leave the cache. Reject moving geometry from the reflection.
    gl_FragColor=vec4(clamp(sample0.rgb,vec3(0.),vec3(3.2)),sample0.a<-.02?0.:t);
  }`})
 pack.add(new T.Mesh(new T.PlaneGeometry(2,2),transfer))
 // Append a narrow strip to the radiance cache, sharing one sampler.
 // The first 96 rows carry a moving two-metre tree index. Two cutout
 // crowns and their prefiltered versions occupy the remaining 480 rows.
 const strip=width*4,root=new T.Vector4(),half=T.DataUtils.toHalfFloat
 const treePixels=new Uint16Array(192*96*4),treeGrid=new T.DataTexture(treePixels,192,96,T.RGBAFormat,T.HalfFloatType)
 const rank=new Float32Array(96*96),dest=new T.Vector2(strip,0)
 let brushReady=false,lastTree=-Infinity,previousTree=-1
 const foliageEnabled=!!renderer.copyTextureToTexture&&!new URLSearchParams(window.location?.search).has('noLeafGlass')
 function* crownCards(){
   const c=document.createElement('canvas')
   c.width=192;c.height=240
   const ctx=c.getContext('2d',{willReadFrequently:true})
   let n=5175
   const random=()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296
   const baked=new Uint16Array(256*480*4),lut=Float32Array.from({length:256},(_,i)=>(i/255)**2.2)
   ctx.lineCap='round'
   for(let variant=0;variant<2;variant++){
     ctx.clearRect(0,0,c.width,c.height)
     const knots=[]
     function bough(x,y,X,Y,r){
       ctx.beginPath()
       ctx.moveTo(x,y)
       ctx.quadraticCurveTo(x+(X-x)*(.3+.29*random())+(random()-.5)*4,y+(Y-y)*.67,X,Y)
       ctx.strokeStyle=r>1.23?'#443d32':'#373324'
       ctx.lineWidth=r;ctx.stroke()
     }
     const wide=variant?.92:1.04
     let u=96,v=0
     for(let i=0;i<11;i++){
       let a=i%2?1:-1,vv=64+7.81*i
       const uu=96+Math.sin(i*.62)*3-i*.35
       bough(u,v,uu,vv,Math.max(.9,5.7-i*.465))
       if(i<3){u=uu;v=vv;continue}
       const x1=u+a*(18+random()*12)*(i<9?1:.44),y1=v+(i<6?18:31)
       bough(u,v,x1,y1,1.93)
       for(let j=0;j<6;j++){
         const side=j===0?-a*.17:a
         const X=Math.min(162,Math.max(30,x1+side*(9+random()*41)*(1-(i-3)*.081)*wide))
         const offset=variant?-13:0
         const Y=Math.max(101,Math.min(208,y1+offset+(i<5?-7:19)+random()*39))
         bough(x1,y1,X,Y,.79)
         for(let k=0;k<5;k++){
           const x=X+(random()-.5)*19,y=Y+(random()-.44)*24
           bough(X,Y,x,y,.62)
           knots.push([x,y,random()])
         }
       }
       u=uu;v=vv
     }
     // The trees are lit from high over the shoulder. Break each lobe
     // into uneven sunlit and shadowed sprays with small holes between.
     knots.sort((a,b)=>a[2]-b[2])
     for(let i=0;i<knots.length;i++){
       if(i%58===0)yield
       const [x,y,t]=knots[i]
       const size=6+8*random()
       for(let j=0;j<46;j++){
         let a=random()*6.28318,d=Math.sqrt(random())*size
         const X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.788
         const key=.21+.37*random()+.14*t+.0018*(Y-95)+.29*(Y-y)/size
         const sun=random()>.919?1.27:1
         ctx.fillStyle='rgb('+Math.floor(116*key*key*sun)+','+Math.floor(148*key*sun)+','+Math.floor(57*key+9)+')'
         ctx.fillRect(X,Y,.763+2.147*random(),.808+2.17*random())
       }
     }
     const pixels=ctx.getImageData(0,0,192,240).data
     for(let y=0;y<240;y++){
       if(y%60===0)yield
       let j=4*256*(y+240*variant)
       for(let x=0;x<192;x++){
         let i=(x+y*192)*4,A=pixels[i+3]/255
         for(let q=0;q<3;q++)baked[j++]=half(lut[pixels[i+q]]*A)
         baked[j++]=half(A)
       }
     }
     for(let y=0;y<80;y++)for(let x=0;x<64;x++){
       let k=4*(192+x+256*(y+240*variant)),r=0,g=0,b=0,a=0
       for(let j=0;j<3;j++)for(let i=0;i<3;i++){
         let m=((y*3+j)*192+3*x+i)*4,w=pixels[m+3]/2295
         a+=w;r+=lut[pixels[m]]*w;g+=lut[pixels[m+1]]*w;b+=lut[pixels[m+2]]*w
       }
       baked[k]=half(r);baked[k+1]=half(g);baked[k+2]=half(b);baked[k+3]=half(a)
     }
   }
   const art=new T.DataTexture(baked,256,480,T.RGBAFormat,T.HalfFloatType)
   renderer.copyTextureToTexture(new T.Vector2(strip,96),art,texture.texture)
   art.dispose();brushReady=true
 }
 const paint=foliageEnabled?crownCards():null
 function prepareCrowns(){
   if(!paint||brushReady)return
   const t=performance.now()
   do{if(paint.next().done)break}while(performance.now()-t<1.4)
   if(!brushReady)setTimeout(prepareCrowns,4)
 }
 // Snap on a world grid so moving the observer cannot slide an outline.
 // One compact record per tile cell and one matching shape / tint record.
 let countTrees=0
 function treeRecord(x,y,z,h,r,red,blue){
   // One sixteenth of a metre is exactly representable over the
   // entire grid in binary16. Relative storage must not change the
   // planting position when the origin crosses a 32 m boundary.
   x=Math.round(x*16)/16-root.x;z=Math.round(z*16)/16-root.y
   if(Math.abs(x)>101||Math.abs(z)>101)return
   const radius=r+2.32
   const X=47.5+x*.5,Z=47.5+z*.5
   const l=Math.max(0,Math.ceil(X-.5*radius)),rr=Math.min(95,Math.floor(X+.5*radius))
   const b=Math.max(0,Math.ceil(Z-.5*radius)),top=Math.min(95,Math.floor(Z+.5*radius))
   if(rr<l||top<b)return
   const R=4/(radius*radius),seed=Math.sin((x+root.x)*221.31+(z+root.y)*2.63)
   const px=half(x),pz=half(z),py=half(y),ph=half(h),pr=half(r),sr=half(red),sb=half(blue),sw=half(seed)
   countTrees++
   for(let v=b;v<=top;v++)for(let u=l;u<=rr;u++){
     const n=u+v*96,dist=((u-X)**2+(v-Z)**2)*R
     if(dist>1||dist>=rank[n])continue
     rank[n]=dist
     const p=(u+v*192)*4
     treePixels[p]=px;treePixels[p+1]=pz;treePixels[p+2]=py;treePixels[p+3]=ph
     treePixels[p+384]=pr;treePixels[p+385]=sr;treePixels[p+386]=sb;treePixels[p+387]=sw
   }
 }
 function reflectTrees(now,active=1){
   const trees=k.world?.motion?.t
   if(!brushReady||!trees?.glassTrees)return
   if(!active){root.w=0;return}
   const x=32*Math.round(eye.x/32),z=32*Math.round(eye.z/32)
   if(previousTree>=0&&x===root.x&&z===root.y&&
     (previousTree===trees.glassEpoch||now-lastTree<480)){
     root.w=active;return
   }
   const t=performance.now()
   treePixels.fill(0);rank.fill(2);countTrees=0
   root.set(x,z,0,active)
   trees.glassTrees(x,z,treeRecord)
   if(countTrees){
     renderer.copyTextureToTexture(dest,treeGrid,texture.texture)
     root.z=1
   }
   previousTree=trees.glassEpoch;lastTree=now
   stats.treeCopies=(stats.treeCopies||0)+1;stats.treeCount=countTrees
   stats.treeTime=performance.now()-t
 }
 const params={treeOrigin:{value:root},localCard:{value:texture.texture},cardEye:{value:origin},cardHistory:{value:old},cardRow:{value:row},viewStrength:{value:0}}
 const stats={captures:0,peak:0,total:0,calls:0,last:0,openGround:0}
 // Only the static atlas uses this switch. Rear glass is a live camera:
 // mixed vehicle batches, including the drivers, must still be visible.
 const still={value:false}
 const control={strength:1,stats,origin,params,texture,still,eligible(){
   const strength=eligible()
   return strength&&(params.viewStrength.value||receiver(performance.now()))?strength:0
 },bind(s){
   if(s.uniforms.viewStrength===params.viewStrength)return
   Object.assign(s.uniforms,params)
   s.fragmentShader=readLocal+s.fragmentShader
 },async prepare(issue=renderer.compileAsync?.bind(renderer)){
    // Allocate and warm the transfer pass during the loading screen. Some
    // drivers otherwise synchronously clear the HDR attachments in play.
    const target=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(probe)
      renderer.clear()
      renderer.setRenderTarget(texture)
      renderer.clear()
      prepareCrowns()
      return issue?.(pack,screen)
    }finally{renderer.setRenderTarget(target)}
 },take,update,rear,reflectTrees}
 // Render only surfaces capable of contributing to a reflection. In
 // particular the first glance down a side street must not upload every
 // dormant texture atlas on the opposite side of a landmark. Retain
 // geometric glass and nearby tree crowns. Recover distant hits with
 // the existing analytical model. Never change the scene between frames.
 const masked=[],checked=new Map(),motionOnly=new WeakMap(),sphere=new T.Sphere()
 const plane=new T.Frustum(),pv=new T.Matrix4()
 const irrelevant=/^(?:Skyline(?: • survey)?$|Manhattan · (?:aerial|distant trees)|Outer boroughs|Horizon ·|Brooklyn · Queens|Far cycle rack|Street edges ·|Park blades|Crosswalks ·|Furniture ·|Ground |Touring \/ electric fastback$|Floodlights ·|Road markings|Pavement ·|Pole lights|Borough · birds)/
 function stale(tex){
   return tex?.isTexture&&tex.version>0&&!tex.isRenderTargetTexture&&!tex.isDepthTexture&&
     tex.image?.width*tex.image?.height>=32768&&renderer.properties.get(tex).__version!==tex.version
 }
 function skip(m){
   if(checked.has(m))return checked.get(m)
   const record=renderer.properties.get(m)
   const shader=record.currentProgram
   let unused=!shader||!shader.program||m.visible===false||stale(m.map)||stale(m.normalMap)||stale(m.alphaMap)
   // Materials carrying an unconditional temporal motion flag cannot
   // contribute a valid depth. Rendering them first used to punch moving
   // holes in the storefronts. A selective flag stays per-fragment.
   if(!unused&&!rearEye){
     let moving=motionOnly.get(shader)
     if(moving===undefined){
       moving=shader.cacheKey?.includes('/motion/all')||false
       motionOnly.set(shader,moving)
     }
     if(moving)unused=true
   }
   const custom=m.uniforms||record.uniforms
   if(!unused&&custom)for(const id in custom){
     if(stale(custom[id]?.value)){unused=true;break}
   }
   checked.set(m,unused)
   return unused
 }
 // Single auxiliary frustum shared by all three mirrors. The secondary
 // camera is live only on a capture frame. Filter cold programs, retain
 // the actual pavement, rear traffic and sky, then restore every flag.
 const distant=/^(?:Manhattan · aerial|Outer boroughs|Brooklyn · Queens|Far cycle rack|Park blades|Borough · birds)/
 let rearEye=null
 function rear(view,output,vehicle){
   const target=renderer.getRenderTarget(),auto=scene.matrixWorldAutoUpdate
   const strength=params.viewStrength.value,dirty=renderer.shadowMap.needsUpdate
   const start=performance.now(),visible=vehicle.visible
   try{
     vehicle.visible=false;rearEye=view.position
     params.viewStrength.value=0
     scene.matrixWorldAutoUpdate=false
     renderer.shadowMap.needsUpdate=false
     plane.setFromProjectionMatrix(pv.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse))
     // The full far plane keeps the sky valid. Reject small details well
     // beyond the occupied blocks before issuing draws for the mirror.
     narrow(scene)
     renderer.setRenderTarget(output)
     renderer.render(scene,view)
     stats.rear=(stats.rear||0)+1
     stats.rearCalls=renderer.info.render.calls
     stats.rearCost=performance.now()-start
     stats.rearTriangles=renderer.info.render.triangles
   }finally{
     k.staticSun?.endMirror?.()
     renderer.shadowMap.needsUpdate=dirty
     for(const o of masked)o.visible=true
     masked.length=0;checked.clear()
     params.viewStrength.value=strength
     scene.matrixWorldAutoUpdate=auto
     renderer.setRenderTarget(target)
     vehicle.visible=visible;rearEye=null
   }
 }
 // The fleet shares batches between the primary and rear frusta. Its
 // object sphere can describe a previous street even after the instance
 // buffer was updated. Test current transforms, keeping the live queue
 // in the rear mirror and only parked vehicles in the static atlas.
 function fleetVisible(o){
   const lamps=o.geometry.attributes.lamps
   const m=o.instanceMatrix.array
   const at=rearEye||lens.position,range=rearEye?96:52
   for(let i=0;i<o.count;i++){
     if(!rearEye&&lamps.getX(i)>=0.)continue
     sphere.center.fromArray(m,i*16+12).applyMatrix4(o.matrixWorld)
     sphere.radius=5.6
     if(sphere.distanceToPoint(at)<=range&&plane.intersectsSphere(sphere))return true
   }
   return false
 }
 function narrow(o){
   if(!o.visible)return
   if((rearEye?distant:irrelevant).test(o.name)){masked.push(o);o.visible=false;return}
   if(o.isMesh){
     const fleet=o.userData?.staticFleet
     if(fleet&&!fleetVisible(o)){masked.push(o);o.visible=false;return}
     const bound=!fleet&&(o.boundingSphere||o.geometry.boundingSphere)
     if(bound){
       sphere.copy(bound).applyMatrix4(o.matrixWorld)
       if(!plane.intersectsSphere(sphere)&&o.children.length===0){
         // The static pass already tested the very same sphere Three
         // would transform and test during list construction. Skip that
         // redundant work on rejected leaves. An instanced base shape
         // alone is not a bound for the batch.
         if(o.frustumCulled===false||!rearEye&&(!o.isInstancedMesh||o.boundingSphere)){
           masked.push(o);o.visible=false
         }
         return
       }
       if(rearEye?sphere.distanceToPoint(rearEye)>(o.isInstancedMesh?96:203):
            o.isInstancedMesh&&sphere.distanceToPoint(lens.position)>52){
         masked.push(o);o.visible=false;return
       }
     }
     if(o.isSkinnedMesh||!o.material||(Array.isArray(o.material)?o.material.some(skip):skip(o.material))){
       masked.push(o);o.visible=false;return
     }
     if(k.staticSun&&o.isInstancedMesh&&!k.staticSun.forMirror(o,plane)){
       masked.push(o);o.visible=false;return
     }
   }
   for(const child of o.children)narrow(child)
 }
 function take(i){
   const start=performance.now()
   lens.position.copy(eye)
   lens.rotation.y=-Math.PI*.5*i
   lens.updateMatrixWorld()
   const target=renderer.getRenderTarget(),auto=scene.matrixWorldAutoUpdate
   const strength=params.viewStrength.value,dirty=renderer.shadowMap.needsUpdate
   // Work after the beauty pass. Reuse the exact shadows and current
   // transforms. The scratch pass must never reflect the cache into itself.
   try{
     params.viewStrength.value=0
     scene.matrixWorldAutoUpdate=false
     renderer.shadowMap.needsUpdate=false
     still.value=true
     plane.setFromProjectionMatrix(pv.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse))
     narrow(scene)
     stats.hidden=masked.length
     renderer.setRenderTarget(probe)
     renderer.render(scene,lens)
     stats.calls=renderer.info.render.calls
     stats.triangles=renderer.info.render.triangles
     const next=1-row.getComponent(i)
     texture.viewport.set(i*width,next*height,width,height)
     texture.scissor.copy(texture.viewport)
     texture.scissorTest=true
     renderer.setRenderTarget(texture)
     renderer.render(pack,screen)
     old[i].copy(origin[i])
     row.setComponent(i,next)
     origin[i].set(lens.position.x,lens.position.y,lens.position.z,.001)
     stats.captures++
     stats.last=performance.now()-start
     stats.peak=Math.max(stats.peak,stats.last)
     stats.total+=stats.last
   }finally{
     still.value=false
     k.staticSun?.endMirror?.()
     renderer.shadowMap.needsUpdate=dirty
     for(const o of masked)o.visible=true
     masked.length=0;checked.clear()
     params.viewStrength.value=strength
     scene.matrixWorldAutoUpdate=auto
     renderer.setRenderTarget(target)
   }
 }
 // The roof grid is already resident. Skip probes over the harbor and
 // in open parkland, where there is no nearby glazing to receive one.
 const dir=new T.Vector3(),check=new T.Vector3(0,-1e4,0)
 let nearBlocks=false
 function byWindows(){
   if(check.distanceToSquared(eye)<36)return nearBlocks
   check.copy(eye)
   const {tex,grid}=k.roofField
   const {data,width:w,height:h}=tex.image
   const x=Math.floor((eye.x-grid.x)*grid.z*w),z=Math.floor((eye.z-grid.y)*grid.w*h)
   const threshold=255*Math.sqrt(Math.max(0,eye.y+.75)/600)
   const R=Math.ceil(54*grid.z*w)
   for(let j=z-R;j<=z+R;j+=2){
     if(j<0||j>=h)continue
     for(let i=x-R;i<=x+R;i+=2){
       if(i<0||i>=w)continue
       if(data[i+j*w]>threshold)return nearBlocks=true
     }
   }
   return nearBlocks=false
 }
 function eligible(){
   if(k.flying||k.passenger)return 0
   // The three hand-built Greene blocks have their own street-light
   // panoramas. Avoid walking the large retail interiors a second time.
   if(k.bakedStreet&&Math.abs(eye.x)<43&&eye.z> -212&&eye.z<36)return 0
   if(k.world?.marks.roofed(eye.x,eye.z)||!byWindows())return 0
   const alt=eye.y-(k.height?.(eye.x,eye.z)||0)
   return T.MathUtils.smoothstep(alt,.27,1.1)*(1.-T.MathUtils.smoothstep(alt,38,72))
 }
 // The coarse roof grid also includes terrain and solid stone structures.
 // A terrace by the lake could otherwise update four directions of glass
 // with no nearby window to use them. Check the actual colour-pass list,
 // preserving an existing cache through a turn back towards the windows.
 let seen=true,again=0
 function receiver(time){
   if(!(k.openPark>.55))return true
   if(time<again)return seen
   again=time+112
   const list=renderer.renderLists?.get?.(scene,0)
   if(!list?.opaque||!list.transparent||!list.transmissive)return seen=true
   for(const group of [list.opaque,list.transparent,list.transmissive]){
     for(const {material:m,object:o} of group){
       if((m.uniforms||renderer.properties.get(m).uniforms)?.viewStrength!==params.viewStrength)continue
       const bound=o.boundingSphere||o.geometry.boundingSphere
       if(!bound||!o.frustumCulled||sphere.copy(bound).applyMatrix4(o.matrixWorld).distanceToPoint(eye)<90)return seen=true
     }
   }
   stats.openGround++
   return seen=false
 }
 // A distant shader can stay in flight long after the street settles.
 // Permit an empty card to fill under sustained frame headroom. If a
 // late arrival changes the local sun map, renew that view once idle.
 const provisional=new Float64Array(4)
 let ticks=0,wait=0,last=0,previous=0,zero=0,quiet=0
 function update(){
   const time=performance.now(),delta=Math.min(100,time-previous)
   previous=time
   quiet=delta<=22?quiet+1:0
   const busy=k.prepare?.busy||0,shadow=k.staticSun?.stats.lastUpdate||0
   if(delta>38)zero=0
   else zero++
   // At flight speed a captured façade moves past the observer
   // before it can resolve. The analytic layer is continuous at handoff.
   const active=control.strength*eligible()
   reflectTrees(time,active)
   const sampleDir=camera.getWorldDirection(dir)
   let wanted=-1,score=0,have=false
   for(let i=0;i<4;i++){
     const pos=origin[i],range=eye.distanceToSquared(pos)
     if(!active||range>484)pos.w=old[i].w=provisional[i]=0
     if(!busy&&!k.shadowDirty&&provisional[i]===shadow)provisional[i]=0
     if(pos.w){
       pos.w=Math.min(1,pos.w+delta*.00235)
       have=true
     }
     const facing=(i%2?sampleDir.x:-sampleDir.z)*(i>=2?-1:1)
     const stale=!busy&&provisional[i]&&provisional[i]!==shadow
     const priority=(pos.w?Math.max(stale ? .15 : 0,Math.min(2,range/49)):2.64)*(1.-.42*facing)
     if((!pos.w||pos.w===1&&(range>49||stale))&&priority>score){wanted=i;score=priority}
   }
   params.viewStrength.value=have?active:0
   if(!active||wanted===-1||k.directory?.open){
     ticks=0
     return
   }
   const backlog=k.world?.pending?.()||0
   if(backlog>80||busy&&(origin[wanted].w||busy>3||backlog||quiet<10||!shadow||time-shadow<275||k.shadowDirty)){
     ticks=0
     return
   }
   if(++ticks<6||zero<3||time<wait||time-last<164)return
   if(!have&&!receiver(time))return
   if(shadow&&time-shadow<25)return
   // Do not add a second scene traversal to an already heavy turn.
   // Keep ageing and reprojecting all four cards, and bound the wait.
   if(k.travelFrame&&time-k.travelFrame>11.7&&time-last<215)return
   take(wanted)
   provisional[wanted]=busy?shadow:0
   if(busy)stats.background=(stats.background||0)+1
   last=time;wait=performance.now()+Math.max(120,stats.last*30)
 }
 const readLocal=`
 #define CITY_VIEW_GLASS 1
 uniform sampler2D localCard;
 uniform vec4 cardEye[4],cardHistory[4],cardRow;
 uniform float viewStrength;
 // Reproject each crown in its actual planting position, including
 // reflections that cross the open sky between towers. Keep the ray
 // rectilinear in world space so all panes share a continuous image.
 uniform vec4 treeOrigin;
 vec3 leafReturn(vec3 pos,vec3 ray,float front,vec3 old,float mask){
   if(treeOrigin.z*treeOrigin.w*mask<.001||ray.y>3.2||ray.y< -2.6)return old;
   float stride=length(ray.xz);
   if(stride<.35)return old;
   ray/=stride;
   vec2 src=pos.xz-treeOrigin.xy;
   vec2 side=vec2(-ray.z,ray.x);
   float keep=1.;
   vec3 result=vec3(0.);
   vec2 last=vec2(-600.);
   float screen=distance(pos,cameraPosition);
   // Sparse samples address the nearest local ellipse. The subsequent
   // ray test projects its trunk at the correct continuous distance.
   for(int j=0;j<6;j++){
     float i=float(j);
     float stepTo=2.45+i*(2.37+i*1.065);
     if(stepTo>front*stride+8.)break;
     ivec2 cell=ivec2(floor((src+ray.xz*stepTo)*.5))+ivec2(48);
     if(any(lessThan(cell,ivec2(0)))||any(greaterThan(cell,ivec2(95))))break;
     vec4 tree=texelFetch(localCard,cell+ivec2(1536,0),0);
     if(tree.w<=1.||all(equal(tree.xy,last)))continue;
     last=tree.xy;
     vec2 off=tree.xy-src;
     float d=dot(off,ray.xz);
     if(d<=.47||d>front*stride)continue;
     float y=(pos.y+ray.y*d-tree.z)/tree.w;
     if(y<.003||y>.995)continue;
     vec4 shape=texelFetch(localCard,cell+ivec2(1632,0),0);
     float u=.5+.488*dot(side,off)*sign(shape.w)/max(.29,shape.x);
     if(u<.009||u>.991)continue;
     vec2 uv=vec2(u,y);
     vec2 offset=vec2(1536.,96.+step(.528,abs(shape.w))*240.);
     float small=smoothstep(4.5,10.,(screen+d)/max(.72,shape.x));
     vec2 inv=1./vec2(1792.,576.);
     vec4 leaves=textureLod(localCard,(offset+vec2(191.,239.)*uv+.5)*inv,0.);
     if(small>.002){
       vec2 reduced=offset+vec2(192.,0.)+vec2(63.,79.)*uv+.5;
       leaves=mix(leaves,textureLod(localCard,reduced*inv,0.),small);
     }
     float a=mask*treeOrigin.w*smoothstep(.46,1.8,d)*(1.-smoothstep(33.,45.,d));
     vec3 hue=vec3(clamp(shape.y,.74,1.4),1.,clamp(shape.z,.64,1.18));
     result+=keep*leaves.rgb*hue*a;
     keep*=1.-leaves.a*a;
     if(keep<.12)break;
   }
   return result+old*keep;
 }
 // Reproject the most likely wall hit into the matching quadrant. The
 // stored depth measures forward travel, so a depth of d maps to
 // eye + (p - eye) * d / dot(p - eye, forward). At street level most
 // mutually visible shopfronts run parallel. Intersect that measured
 // plane once more from the reflecting window to account for parallax.
 vec4 viewSample(vec3 site,vec3 N,vec3 dir,float dist,int axis,vec4 eye,float row){
   vec3 target=site+dir*dist;
   vec2 normal2=axis==0?vec2(0.,-1.):(axis==1?vec2(1.,0.):(axis==2?vec2(0.,1.):vec2(-1.,0.)));
   vec2 right=vec2(-normal2.y,normal2.x);
   float mask=viewStrength*(1.-smoothstep(66.,99.,dist));
   vec3 offset=eye.xyz-cameraPosition;
   mask*=1.-smoothstep(9.,21.,length(offset));
   if(mask<.001)return vec4(0.);
   vec3 f=vec3(normal2.x,0.,normal2.y);
   vec3 p=target-eye.xyz;
   float d=dot(p,f);
   if(d<.75)return vec4(0.);
   vec2 uv=vec2(dot(p.xz,right),p.y)*vec2(.4,.5333333)/d;
   float border=max(abs(uv.x),abs(uv.y));
   if(border>=.495)return vec4(0.);
   vec2 slot=vec2((float(axis)+.5)*.25,.25+row*.5);
   // The last strip holds the tree index, outside the four probes.
   vec2 extent=vec2(min(1.,1536./float(textureSize(localCard,0).x)),1.);
   vec4 first=textureLod(localCard,(slot+uv*vec2(.25,.5))*extent,0.);
   // Architectural callers express travel along N. Vehicle and curved
   // glass rays can instead be unit-length: keep their own distance units.
   float t=dot(eye.xyz+p*(first.a/d)-site,N)/max(.001,dot(dir,N));
   if(t<.85||first.a<.7||first.a>101.)return vec4(0.);
   // In the gaps between buildings avoid mapping a patch of distant sky
   // straight onto a nearby shopfront. The analytical view fills the gaps.
   float tol=.7+min(22.,.41*dist);
   mask*=1.-smoothstep(tol,2.1*tol,abs(t-dist));
   p=site+dir*t-eye.xyz;
   d=dot(p,f);
   if(d<=.6)return vec4(0.);
   uv=vec2(dot(p.xz,right),p.y)*vec2(.4,.5333333)/d;
   border=max(border,max(abs(uv.x),abs(uv.y)));
   mask*=1.-smoothstep(.405,.494,border);
   if(mask<.001)return vec4(0.);
   vec4 hit=textureLod(localCard,(slot+uv*vec2(.25,.5))*extent,0.);
   float dz=abs(hit.a-d);
   mask*=(1.-smoothstep(.38+.062*d,1.74+.287*d,dz))*smoothstep(.5,1.5,hit.a);
   mask*=smoothstep(.55,3.8,d);
   // The cache samples before the lens. Preserve the tint of unlit glass,
   // and roll off reflected highlights instead of clipping to paper white.
   vec3 radiance=hit.rgb/(.98+.13*hit.rgb);
   return vec4(radiance,1.)*(.867*mask);
 }
 // Carry premultiplied confidence as well as light. An uncovered part
 // of either image fades back to the same analytical reflection.
 vec4 viewChart(vec3 site,vec3 N,vec3 dir,float dist,int axis){
   vec4 eye=cardEye[axis];
   if(eye.w<=.0)return vec4(0.);
   vec4 current=viewSample(site,N,dir,dist,axis,eye,cardRow[axis]);
   if(eye.w>=1.)return current;
   vec4 previous=vec4(0.);
   if(cardHistory[axis].w>0.)
     previous=viewSample(site,N,dir,dist,axis,cardHistory[axis],1.-cardRow[axis]);
   return mix(previous,current,smoothstep(0.,1.,eye.w));
 }
 vec3 viewReflect(vec3 site,vec3 N,vec3 dir,float dist,vec3 before){
   if(viewStrength<=.0||dist<.5||dist>99.)return before;
   vec2 v=site.xz+dir.xz*dist-cameraPosition.xz;
   vec2 av=abs(v);
   int x=v.x>0.?1:3,z=v.y>0.?2:0;
   bool lateral=av.x>av.y;
   vec4 sample0=viewChart(site,N,dir,dist,lateral?x:z);
   // A 102.68 degree chart covers the diagonal of both neighboring
   // quadrants. Across that narrow overlap blend their real, reprojected
   // coverage so a turning camera cannot switch images in one pixel.
   float a=max(av.x,av.y),b=min(av.x,av.y);
   if(b>.823*a){
     vec4 other=viewChart(site,N,dir,dist,lateral?z:x);
     sample0=mix(sample0,other,.5*smoothstep(.823,1.,b/max(.001,a)));
   }
   return before*(1.-sample0.a)+sample0.rgb;
 }
 `
 return control
}

// Add reflected light only to the glazed part of a dedicated window sheet.
// The district supplies the pane UVs and bars, keeping its own artwork,
// blinds and daylit rooms. This does not infer glazing from a dark colour.
window.CityCasement=function(k,material,name,mask,tiles='sash',office=.177){
 const reflected=!k.eco&&k.roofField&&window.CityLocalGlass
 if(!material?.isMeshStandardMaterial||(!reflected&&!k.night))return material
 if(k.night)material.userData.nightPanes=tiles
 const key=material.customProgramCacheKey(),prior=material.onBeforeCompile
 const control=k.sashLight??={value:new URLSearchParams(location.search).has('matteWindows')?0:1}
 material.customProgramCacheKey=()=>key+'/casement/'+name+(k.night?'/interior':'')
 material.onBeforeCompile=function(s,renderer){
   prior.call(this,s,renderer)
   if(reflected)window.CityLocalGlass(k,s,true)
   k.night?.suites(s)
   s.uniforms.casingAmount=control
   s.uniforms.casingOffice={value:office}
   s.fragmentShader='uniform float casingAmount,casingOffice;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     #if defined(USE_MAP)
       // Embedded interior light, curtains and crossbars belong to the
       // paint sheet. Compute their screen footprint outside the branch.
       vec2 uvSash=vMapUv;
       vec2 cellSash=uvSash;
       float clearSash=1.;
       float roomSash=1.;
       float batchSash=0.;
       ${mask}
       #ifdef CITY_INTERIOR
         // Keep the atlas's painted shades, grilles and window bars.
         // A card's repeated UV span fixes how many rooms it covers.
         vec2 casingPixel=fwidth(nxPane.xy);
         if(nxCycle.y>.0)outgoingLight=max(vec3(.0),outgoingLight-totalEmissiveRadiance*(.938*nxCycle.y));
         if(nxCycle.x>.0&&clearSash*roomSash>.0&&nxPane.z>.5){
           vec3 sight=normalize(vViewPosition);
           vec3 room=nxRecess(nxPane,normal*mat3(viewMatrix),sight*mat3(viewMatrix),
                               casingOffice,1.-clamp(dot(normal,sight),.0,1.),casingPixel);
           float paper=dot(diffuseColor.rgb,vec3(.236,.69,.074));
           float shade=.56+.61*smoothstep(.012,.083,paper)-.51*smoothstep(.172,.591,paper);
           outgoingLight+=room*min(1.,clearSash)*roomSash*shade;
         }
       #endif
       #ifdef CITY_LOCAL_GLASS
       float viewDist=length(vViewPosition);
       float coatSash=clearSash*casingAmount*(1.-smoothstep(62.,147.,viewDist));
       if(coatSash>.01){
          vec3 Vc=normalize(vViewPosition)*mat3(viewMatrix);
          vec3 Nc=normal*mat3(viewMatrix);
          vec3 pos=cameraPosition-Vc*viewDist;
          float fd=dot(Vc,Nc);
          if(fd>.025&&abs(Nc.y)<.2){
            vec3 R=reflect(-Vc,Nc);
            vec3 T=vec3(Nc.z,0.,-Nc.x);
            vec2 tilt=vec2(dot(R,T),R.y)/fd;
            // Rolled glass bows individually on each side of a muntin.
            vec2 deflect=fract(cellSash)-.5;
            tilt+=.022*deflect*(1.-4.*deflect.yx*deflect.yx);
            float r=mirrorHash(vec2(floor(dot(pos.xz,Nc.xz)*.273),batchSash));
            vec3 sky=mix(vec3(.928,1.073,1.263),vec3(.209,.407,.764),sqrt(max(.0,R.y)));
            vec3 other=mix(vec3(.118,.114,.112),sky,smoothstep(.21,.79,R.y));
            vec3 env=mirrorVista(pos,Nc,tilt,other,sky,.98);
           #ifdef CITY_INTERIOR
             env=nxOutside(env);
           #endif
            float cos5=pow(1.-clamp(fd,.02,1.),4.);
            float fresnel=.103+.036*r+.492*cos5;
            float coating=coatSash*min(.747,fresnel);
            vec3 layered=vec3(.822,.938,1.036)*env;
            // Omit highlights already represented by the sky environment.
            outgoingLight=mix(outgoingLight,layered,coating);
          }
       }
       #endif
     #endif
     #include <opaque_fragment>`)
 }
 return material
}

// The two court complexes use matching 128 × 192 bronze sashes. Their
// painted meeting rails differ. Keep the same program while matching
// the measured bar edges, including under minification.
window.CityCasement.court=function(k,material,doubleRail){
 const bars=doubleRail?[58,134,2,3]:[75.5,75.5,3,3.5]
 material.onBeforeCompile=s=>{
   s.uniforms.courtBars={value:new k.T.Vector4(...bars)}
   s.fragmentShader='uniform vec4 courtBars;\n'+s.fragmentShader
 }
 return window.CityCasement(k,material,'Centre and Foley',`
   vec2 sheet=vec2(uvSash.x,1.-uvSash.y)*4.;
   vec2 uvCourt=fract(sheet)*vec2(128.,192.);
   vec2 pixCourt=max(fwidth(sheet),vec2(.002));
   vec2 widthCourt=pixCourt*vec2(73.,109.)+.34;
   vec2 edges=min(uvCourt-vec2(7.),vec2(121.,185.)-uvCourt);
   float rail=min(abs(uvCourt.y-courtBars.x),abs(uvCourt.y-courtBars.y));
   edges=min(edges,vec2(abs(uvCourt.x-64.),rail)-courtBars.zw);
   vec2 opening=smoothstep(-widthCourt,widthCourt,edges);
   float meanCourt=mix(.764,.796,step(courtBars.y,courtBars.x));
   clearSash=mix(opening.x*opening.y,meanCourt,smoothstep(.094,.55,max(pixCourt.x,pixCourt.y)));
   batchSash=dot(floor(sheet),vec2(1.,4.));
   cellSash=uvCourt/vec2(64.,96.);`,'sash',.977)
}

