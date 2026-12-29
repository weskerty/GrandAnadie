'use strict'
// Sun silhouettes for people and vehicles. Static architecture retains its
// own larger cached map. Only the compact first-person area moves per frame.
// These passes borrow live vertex and instance buffers, including the
// rows of the pedestrian skeleton texture. No second scene graph or skin.
;(()=>{
window.CityLiveShade=function(k){
 const {T,sun,renderer,scene,eye,camera}=k
 if(!renderer.capabilities.isWebGL2||renderer.capabilities.maxTextures<11||
    !renderer.getContext().getExtension('EXT_color_buffer_float'))return null
 const width=1536,half=26.88,texel=2*half/width
 const depth=new T.DepthTexture(width,width,T.UnsignedIntType)
 depth.name='Street movement · sunlight'
 const output=new T.WebGLRenderTarget(width,width,{depthTexture:depth,format:T.RedFormat,
   depthBuffer:true,stencilBuffer:false,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const sunDir=new T.Vector3().subVectors(sun.position,sun.target.position).normalize()
 const key=new T.Vector3()
 const cam=new T.OrthographicCamera(-half,half,half,-half,.1,108.1)
 cam.position.copy(sunDir);cam.lookAt(0,0,0);cam.updateMatrixWorld()
 const right=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,0)
 const up=new T.Vector3().setFromMatrixColumn(cam.matrixWorld,1)
 const pos=new T.Vector3(),forward=new T.Vector3()
 const projection=new T.Matrix4(),bias=new T.Matrix4().makeScale(.5,.5,.5).setPosition(.5,.5,.5)
 const rows={value:null},value={value:0}
 const uniforms={movingSun:{value:depth},actorSun:{value:projection},
   groundLight:{value:null},useMovingSun:value}
 const traffic=new T.Scene(),people=new T.Scene(),rigs=new T.Scene()
 traffic.matrixWorldAutoUpdate=people.matrixWorldAutoUpdate=rigs.matrixWorldAutoUpdate=false
 function caster(name,vertexShader,uniforms={}){
   const m=new T.ShaderMaterial({name,vertexShader,uniforms,
     fragmentShader:'void main(){gl_FragColor=vec4(0.);}',
     side:T.DoubleSide,depthWrite:true,colorWrite:false,depthTest:true,toneMapped:false})
   return m
 }
 traffic.overrideMaterial=caster('Moving traffic · sun',`
   attribute vec4 mcTravel;
   void main(){
     vec3 p=position;
     vec2 support=mix(mcTravel.xy,mcTravel.zw,smoothstep(-1.32,1.32,p.z));
     p.y+=mix(support.x,support.y,smoothstep(-.63,.63,p.x));
     gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   }`)
 people.overrideMaterial=caster('Pedestrians · sun',`
   uniform highp sampler2D motionRows;
   attribute float poseRow;
   attribute vec4 aCloth;
   attribute vec2 portrait;
   vec4 poseAt(int col){return texelFetch(motionRows,ivec2(col,int(poseRow)),0);}
   ${window.parts?.walkers?.clothingShape||''}
   vec3 applyJoint(float index,vec4 p){
     int b=3*int(index);
     return vec3(dot(p,poseAt(b)),dot(p,poseAt(b+1)),dot(p,poseAt(b+2)));
   }
   void main(){
     if(poseAt(63).w<.46){gl_Position=vec4(2.,0.,0.,1.);return;}
     vec4 p=vec4(position,1.);
     // Match the worn garment in parts/walkers. Casting from the
     // bind-pose waist leaves dark false creases on slender figures.
     if(aCloth.x<2.||aCloth.x==6.||aCloth.x==13.){
       vec4 measure=poseAt(70),details=poseAt(71);
       float style=abs(measure.w)-1.;
       float f=smoothstep(.81,1.18,position.y)*(1.-smoothstep(1.37,1.50,position.y));
       // Give the midsection more depth and let a loose garment
       // drape forward over the waist. This only changes the cloth.
       float belly=1.-smoothstep(.01,.238,abs(position.y-1.112));
       p.z*=1.+(measure.x-1.)*(f+.312*belly);
       p.z+=max(measure.x-1.,0.)*.11*belly;
       float attach=aCloth.x<2.?1.:smoothstep(1.185,1.409,position.y);
       p.x*=1.+attach*((measure.y-1.)*smoothstep(1.06,1.37,position.y)
                 +(measure.x-1.)*(.41*f+.272*belly));
       if(aCloth.x==1.&&aCloth.w>0.&&portrait.y>=0.){
         float chest=smoothstep(1.181,1.349,position.y)*(1.-smoothstep(1.372,1.481,position.y));
         p.z+=chest*(poseAt(52).w-1.)*smoothstep(.009,.13,position.z)*.591;
         // Ease in the cut is independent of waist size. The facing,
         // shirt, straps and pocket all follow the same cloth movement.
         float cut=fract(details.x*.673+style*.359);
         float loose=smoothstep(.841,.979,position.y)*(1.-smoothstep(1.16,1.402,position.y));
         float seam=sin(position.x*25.6+position.y*13.3+style*1.71);
         float fall=sin(position.y*39.72+position.z*13.+seam*1.81);
         p.x*=1.+loose*(-.014+.063*cut+.014*fall);
         p.z*=1.+loose*(.019+.096*cut+.024*fall+.017*seam);
         p.y+=loose*((cut-.5)*.022+.005*seam);
         float waistPose=poseAt(54).a;
         if(waistPose<-.5&&position.y<1.128){
           // Gather the lower hem around a pocketed wrist.
           float side=waistPose< -1.5?1.:-1.;
           float corner=smoothstep(.068,.171,side*position.x);
           float pull=corner*smoothstep(-.087,.039,position.z)*(1.-smoothstep(.924,1.128,position.y));
           p.y+=.031*pull;
           p.z-=.008*pull;
           p.x-=side*.011*pull;
         }
         if(position.y<1.159&&position.y>.816&&waistPose>1.5){
           float lap=1.-smoothstep(.926,1.159,position.y);
           float front=smoothstep(.001,.117,position.z);
           p.y+=lap*(.028+.076*front);
           p.z-=lap*(.012+.026*front);
         }
       }
       if(portrait.x==6.){
         float hem=1.-smoothstep(1.283,1.401,position.y);
         float cut=fract(style*.471+details.z*2.)-.5;
         p.y+=hem*(cut*.042-.008);
         p.x-=hem*sign(position.x)*.004*cut;
       }
       if(portrait.x==4.&&mod(style,3.)<2.)p.xyz=vec3(0.,1.35,0.);
       if(portrait.x==5.&&(poseAt(54).a>1.5||details.w>3.5))p.xyz=vec3(0.,1.08,0.);
     }else if(aCloth.x==2.){
       p.x*=poseAt(70).z;
       p.z*=poseAt(71).y;
     }else if(aCloth.x==9.||aCloth.x==16.||(aCloth.x==8.&&aCloth.w>0.)){
       if(poseAt(71).w>3.5)p.xyz=vec3(0.);
     }
     ${window.parts?.walkers?.clothingShape?'if(portrait.x>=23.5) tailorOutfit(p.xyz,portrait.x,poseAt(67).w,poseAt(54).a);':''}
     vec3 v=applyJoint(aCloth.x,p);
     if(aCloth.z>.0)v=mix(v,applyJoint(aCloth.y,p),aCloth.z);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
   }`,{motionRows:rows})
 // Use the actual skeleton and bind transform for the carriage. Leaving
 // the moving horse in the architectural sun map paints a dark silhouette
 // at its last location, often twenty metres behind the current wheels.
 rigs.overrideMaterial=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false})
 const cars=new Set(),crowd=[],skinned=new Set()
 const stats={calls:0,instances:0,frames:0,ms:0,triangles:0,rigs:0}
 async function prepare(issue=renderer.compileAsync.bind(renderer)){
   // On the first city draw the static light has no map yet. Link these
   // three variants now, before the first animated frame can request them.
   const saved=renderer.getRenderTarget(),batch=new T.Scene(),g=new T.BufferGeometry()
   try{
     batch.add(new T.InstancedMesh(g,traffic.overrideMaterial,1),
       new T.Mesh(g,people.overrideMaterial),new T.SkinnedMesh(g,rigs.overrideMaterial),
       new T.Mesh(g,rigs.overrideMaterial))
     renderer.setRenderTarget(output)
     renderer.clear(false,true,false)
     return issue(batch,cam)
   }finally{renderer.setRenderTarget(saved)}
 }
 // Skip wholly distant batches before touching the draw list. There are
 // many pedestrians along a whole avenue and only a few near the camera.
 // The shared pose rows and transform buffers are read, never rewritten.
 function within(o,n){
   if(o.isInstancedMesh){
     const m=o.instanceMatrix.array,t=o.matrixWorld.elements
     for(let a=0;a<n*16;a+=16){
       const x=m[a+12],y=m[a+13],z=m[a+14]
       const u=x*t[0]+y*t[4]+z*t[8]+t[12]-eye.x,v=x*t[2]+y*t[6]+z*t[10]+t[14]-eye.z
       if(u*u+v*v<40*40)return true
     }
   }else{
     const list=o.geometry.attributes.poseRow.array
     const {width,data}=rows.value.image
     for(let i=0;i<n;i++){
       const a=(list[i]*width+63)*4
       const u=data[a]-eye.x,v=data[a+2]-eye.z
       if(u*u+v*v<36*36&&data[a+3]>=.46)return true
     }
   }
   return false
 }
 function gather(items,pass){
   const active=pass.children
   active.length=0
   for(const o of items){
     const count=o.isInstancedMesh?o.count:o.geometry.instanceCount
     if(!o.visible||!count)continue
     let p=o.parent
     while(p&&p.visible&&p!==scene)p=p.parent
     if(p!==scene)continue
     o.updateWorldMatrix(true,false)
     if(!within(o,count))continue
     active.push(o);stats.instances+=count
     stats.triangles+=Math.floor((o.geometry.index?.count||o.geometry.attributes.position.count)*count/3)
   }
   stats.calls+=active.length
   return active.length
 }
 function gatherRigs(){
   const active=rigs.children
   active.length=0
   const cycle=k.bikeRide?.caster
   if(cycle?.source.visible){
     const {proxy,source}=cycle
     source.updateWorldMatrix(true,false)
     proxy.matrixWorld.copy(source.matrixWorld)
     active.push(proxy)
     stats.triangles+=proxy.geometry.drawRange.count/3
   }
   for(const o of skinned){
     if(!o.visible||!o.material.visible)continue
     if(o.parent===scene){
       if(eye.distanceToSquared(o.position)>40*40)continue
     }else{
       // The touring driver moves from a local seat frame to the street.
       // Honor hidden ancestors and refresh bones before the sun pass,
       // which precedes Three's ordinary scene matrix traversal.
       let p=o.parent
       while(p&&p!==scene&&p.visible)p=p.parent
       if(p!==scene)continue
       o.parent.updateWorldMatrix(true,false)
       o.updateMatrixWorld(true)
       if(eye.distanceToSquared(pos.setFromMatrixPosition(o.matrixWorld))>40*40)continue
     }
     active.push(o)
     stats.triangles+=o.geometry.index.count/3
   }
   stats.calls+=active.length
   stats.instances+=active.length
   return stats.rigs=active.length
 }
 const state={uniforms,stats,enabled:true,prepare,
   projectionUniforms:{actorSun:uniforms.actorSun,useMovingSun:value},
   projectionSource:`uniform mat4 actorSun;
 uniform float useMovingSun;
 // Match the live-map blend in the lens so only the direct part of
 // the old soft projection fades. Wheel and foot occlusion stay.
 float originalProjection(vec3 center){
   if(useMovingSun<=.001)return 1.;
   vec2 uv=abs((actorSun*vec4(center,1.)).xy-.5);
   float zone=1.-smoothstep(.37,.48,max(uv.x,uv.y));
   float fade=1.-smoothstep(20.,30.,length(center-cameraPosition));
   return 1.-zone*fade*useMovingSun;
 }`,
   car(o){cars.add(o)},
   removeCar(o){cars.delete(o)},
   skin(o){skinned.add(o);o.castShadow=false},
   removeSkin(o){skinned.delete(o);rigs.children.length=0},
   walker(o,data){crowd.push(o);rows.value=data},
   draw(){
     value.value=0;stats.calls=stats.instances=stats.ms=stats.triangles=stats.rigs=0
     const sunlight=k.daylight?.direct??1
     if(!state.enabled||sunlight<.035||k.lens?.day?.value<.2||!sun.castShadow||!renderer.shadowMap.enabled||!sun.shadow.map||
        k.flying&&eye.y-(k.height?.(eye.x,eye.z)||0)>38)return
     const t=performance.now()
     const a=gather(cars,traffic),b=gather(crowd,people),c=gatherRigs()
     if(!a&&!b&&!c)return
     const saved=renderer.getRenderTarget(),clear=renderer.autoClear,stale=renderer.shadowMap.needsUpdate
     try{
       // Match the actual shadow camera, including its update cadence while
       // cycling time. Rebuild the snapping axes only when the key moves.
       key.subVectors(sun.position,sun.target.position).normalize()
       if(key.distanceToSquared(sunDir)>1e-12){
         sunDir.copy(key)
         cam.position.copy(sunDir);cam.lookAt(0,0,0);cam.updateMatrixWorld()
         right.setFromMatrixColumn(cam.matrixWorld,0)
         up.setFromMatrixColumn(cam.matrixWorld,1)
       }
       camera.getWorldDirection(forward)
       pos.copy(eye).addScaledVector(forward,7.)
       // Snap in the sun basis to keep the raster stationary as the eye moves.
       for(const e of [right,up]){
         const x=pos.dot(e)
         pos.addScaledVector(e,Math.round(x/texel)*texel-x)
       }
       cam.position.copy(pos).addScaledVector(sunDir,54.1)
       cam.updateMatrixWorld()
       projection.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)
       uniforms.groundLight.value=sun.shadow.map.texture
       renderer.shadowMap.needsUpdate=false;renderer.autoClear=false
       renderer.setRenderTarget(output);renderer.clear(false,true,false)
       if(a)renderer.render(traffic,cam)
       if(b)renderer.render(people,cam)
       if(c)renderer.render(rigs,cam)
       value.value=Math.min(1,k.lens?.day?.value??1)*Math.sqrt(sunlight);stats.frames++
     }finally{
       renderer.setRenderTarget(saved);renderer.autoClear=clear
       renderer.shadowMap.needsUpdate=stale
       stats.ms=performance.now()-t
     }
   }
 }
 return state
}

// A 160 m survey cell often just grazes the 164 m sun map. In the Mall
// over a thousand completely off-map trees could still enter a single
// depth update. A colour-camera cull would incorrectly remove the shadow
// of a tree behind the walker. Instead test the individual bounds against
// the actual light volume. Use the same test for an auxiliary mirror eye.
window.CityStaticShade=function(k){
 const {T,renderer,sun,scene}=k,shadows=renderer.shadowMap
 if(!renderer.capabilities.isWebGL2||!shadows?.render)return
 const old=shadows.render,records=new WeakMap(),sphere=new T.Sphere(),mat=new T.Matrix4()
 const held=[],sunSlots=[],mirrorSlots=[]
 const stats={frames:0,examined:0,omitted:0,savedTriangles:0,peak:0}
 const state={enabled:true,stats,forMirror(o,f){
   if(!state.enabled)return true
   const part=subset(o,f,false)
   if(part&&part!==o)lend(o,part,mirrorSlots)
   return !!part
 },endMirror(){restore(mirrorSlots)}}
 let indices=new Uint32Array(256)
 function forget(){
   const record=records.get(this)
   record?.shadow?.mesh.dispose()
   record?.mirror?.mesh.dispose()
   records.delete(this)
   this.removeEventListener('dispose',forget)
 }
 function buffer(o,n){
   // Borrow all vertex and index attributes. Only instance transforms and
   // the packed colour/species entries are independent of the colour pass.
   const mesh=new T.InstancedMesh(o.geometry,o.material,n)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
   mesh.name=o.name
   mesh.matrixAutoUpdate=mesh.matrixWorldAutoUpdate=false
   mesh.frustumCulled=false
   return {mesh,list:new Uint32Array(n),version:-1,color:-1}
 }
 function subset(o,f,sunPass){
   if(!o.isInstancedMesh||o.name!=='Manhattan · street trees'||!o.instanceColor||
      !o.geometry.boundingSphere||!o.frustumCulled)return o
   // The colour camera uses a range prefix. Street trees extend this back
   // to the complete cell in their onBeforeShadow callback.
   const matrix=o.instanceMatrix,color=o.instanceColor
   const n=sunPass&&o.userData.submitted!=null?matrix.count:o.userData.reflectionCount??o.count
   if(!n)return null
   if(n>indices.length)indices=new Uint32Array(n)
   let count=0
   for(let i=0;i<n;i++){
     o.getMatrixAt(i,mat)
     mat.premultiply(o.matrixWorld)
     sphere.copy(o.geometry.boundingSphere).applyMatrix4(mat)
     // The source sphere omits shader-driven crown growth, draping,
     // exposed roots and wind. Leave a conservative envelope for all.
     sphere.radius=1.55*sphere.radius+1.25
     if(f.intersectsSphere(sphere))indices[count++]=i
   }
   if(sunPass){
     stats.examined+=n
     stats.omitted+=n-count
     stats.savedTriangles+=(n-count)*o.geometry.index.count/3
   }
   if(!count)return null
   if(count===n)return o
   let record=records.get(o)
   if(!record){
     records.set(o,record={})
     o.addEventListener('dispose',forget)
   }
   const q=record[sunPass?'shadow':'mirror']??=buffer(o,matrix.count)
   const p=q.mesh
   let changed=p.count!==count||q.version!==matrix.version||q.color!==color.version
   if(!changed)for(let i=0;i<count;i++)if(indices[i]!==q.list[i]){changed=true;break}
   if(changed){
     const m=p.instanceMatrix.array,c=p.instanceColor.array
     for(let i=0;i<count;i++){
       const id=q.list[i]=indices[i]
       for(let j=0;j<16;j++)m[i*16+j]=matrix.array[id*16+j]
       for(let j=0;j<3;j++)c[i*3+j]=color.array[id*3+j]
     }
     p.count=count
     p.instanceMatrix.needsUpdate=p.instanceColor.needsUpdate=true
     q.version=matrix.version;q.color=color.version
   }
   p.matrixWorld.copy(o.matrixWorld)
   p.boundingSphere=o.boundingSphere
   p.layers.mask=o.layers.mask;p.renderOrder=o.renderOrder
   p.material=o.material;p.customDepthMaterial=o.customDepthMaterial
   p.castShadow=o.castShadow;p.receiveShadow=o.receiveShadow
   return p
 }
 // Preserve the draw order for depth ties at walls, roots and pavement.
 // An appended batch could change the winner of a coplanar depth test.
 // Do not change any buffer on the source mesh while Three is rendering.
 function lend(o,part,list){
   const parent=o.parent
   if(!parent||o.children.length)return
   const i=parent.children.indexOf(o)
   if(i<0)return
   list.push(parent,i,o,part)
   parent.children[i]=part;part.parent=parent
 }
 function restore(list){
   for(let j=0;j<list.length;j+=4){
     list[j].children[list[j+1]]=list[j+2]
     list[j+3].parent=null
   }
   list.length=0
 }
 const f=sun.shadow.getFrustum()
 function visit(o){
   if(!o.castShadow||!o.isInstancedMesh||o.name!=='Manhattan · street trees'||
      !o.visible||!o.material.visible||!o.frustumCulled||!f.intersectsObject(o))return
   const filtered=subset(o,f,true)
   if(filtered===o)return
   if(filtered)lend(o,filtered,sunSlots)
   else{held.push(o);o.castShadow=false}
 }
 shadows.render=function(lights,root,camera){
   if(!state.enabled||!shadows.enabled||!shadows.needsUpdate||shadows.autoUpdate||
      root!==scene||lights.length!==1||lights[0]!==sun||!sun.castShadow||
      shadows.type!==T.PCFSoftShadowMap||!sun.shadow.autoUpdate)
     return old.call(this,lights,root,camera)
   const start=performance.now()
   try{
     // Three has already updated world matrices here. The same directional
     // light projection will be used in its normal WebGLShadowMap pass.
     sun.shadow.updateMatrices(sun)
     root.traverseVisible(visit)
     stats.frames++
     stats.lastUpdate=start
     stats.peak=Math.max(stats.peak,performance.now()-start)
     return old.call(this,lights,root,camera)
   }finally{
     restore(sunSlots)
     for(const o of held)o.castShadow=true
     held.length=0
   }
 }
 return state
}
})()

