// Wind riffles and low estuary swell. All phases are world-locked.
// Local reflections use a compact, infrequently updated silhouette pass.
;window.CityWater=function CityWater(k){
 const {T,scene}=k, eco=!!k.eco, seaLevel=-.42
 // Packed periodic spectral bands. R,G are directional slopes. B breaks
 // up the wind in broad streaks. A carries low-frequency profile height.
 function waveBands(n){
   const n2=n*n, bands=Array.from({length:4},()=>new Float32Array(n2))
   let seed=0x150de6bb
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296)
   const tau=Math.PI*2,phase=new Float32Array(n)
   for(let i=0;i<n;i++)phase[i]=Math.sin(i*tau/n)
   function wave(dx,dz,sx,sz,amp,height){
     const offset=(n*rnd())|0,a=n-1,[u,v,b,h]=bands
     // The wide wind lanes only contribute to B. Spectral swells
     // affect R, G and A. Skip zero writes without changing the field.
     if(amp){
       for(let y=0,idx=0;y<n;y++){
         for(let x=0,t=y*dz+offset;x<n;x++,t+=dx)b[idx++]+=phase[t&a]*amp
       }
     }else{
       for(let y=0,idx=0;y<n;y++){
         for(let x=0,t=y*dz+offset;x<n;x++,t+=dx){
           const s=phase[t&a]
           u[idx]+=s*sx;v[idx]+=s*sz
           h[idx++]+=phase[(t+(n>>2))&a]*height
         }
       }
     }
   }
   // Integer wavenumbers keep seams out of the normal field. The main
   // fetch is slightly off the street grid. Add a smaller cross chop.
   // Stratify the frequencies and stagger the propagation direction by
   // a golden-ratio turn. This keeps a few large crossed modes from
   // drawing a regular grid as the shorter waves fall below one pixel.
   for(let i=0;i<79;i++){
     const f=(i+.25+.51*rnd())/79
     const freq=4+Math.floor(f*f*28),a=(i*.61803399%1-.5)*(i%3?2.475:3.142)+.38*(rnd()-.5)
     const w=Math.pow(13/freq,.43)*(.66+.39*rnd())
     wave(Math.round(Math.cos(a)*freq),Math.round(Math.sin(a)*freq),Math.cos(a)*w,Math.sin(a)*w,0,w/Math.pow(freq,.6))
   }
   for(let j=0;j<24;j++){
     const freq=1+Math.floor(rnd()**1.8*8)
     wave(1+Math.floor(rnd()*freq),Math.round((rnd()-.5)*2*freq),0,0,1/Math.sqrt(freq),0)
   }
   const pixels=new Uint8Array(n2*4)
   for(let j=0;j<4;j++){
     let sum=0
     const layer=bands[j]
     for(let i=0;i<n2;i++)sum+=layer[i]*layer[i]
     const gain=41/Math.sqrt(sum/n2)
     for(let i=0;i<n2;i++)pixels[4*i+j]=Math.min(255,Math.max(0,Math.round(128+gain*layer[i])))
   }
   const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat)
   tex.name='Estuary / ripple spectrum'
   tex.generateMipmaps=true
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
   tex.anisotropy=eco?1:4;tex.needsUpdate=true
   return tex
 }
 // A world-aligned grid resolves nearby swell. A coarser skirt reaches
 // the horizon without adding any tessellation away from the viewer.
 function plane(){
   const pos=[],ids=[],n=eco?32:64,step=128/n,row=n+1
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
     pos.push(i*step-64,0,j*step-64)
     if(i&&j){
       const p=j*row+i
       ids.push(p-row-1,p-1,p,p-row-1,p,p-row)
     }
   }
   const edges=[0,n*row,n*row+n,n],inc=[row,1,-row,-1]
   for(let ring=7;ring<=16;ring++){
     const r=1<<ring,base=pos.length/3
     pos.push(-r,0,-r,-r,0,r,r,0,r,r,0,-r)
     for(let i=0;i<4;i++){
       const p=base+i,q=base+(i+1)%4
       if(ring===7){
         const d=inc[i],first=edges[i]
         for(let j=0,u=first;j<n;j++,u+=d)ids.push(u,j<n/2?p:q,u+d)
         ids.push(first+n*d/2,p,q)
       }else ids.push(p-4,p,q,p-4,q,q-4)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ids)
   return g
 }
 const sunDir=new T.Vector3(-.395,1.18,.84).normalize()
 const sunTint=new T.Color(0xffedd6),tint=new T.Color(0xb3cbe0)
 const estuaryLight={value:k.daylight?.skyLight||new T.Color(1,1,1)}
 const estuaryNight=k.daylight?.uniforms?.nyNight||{value:0}
 const phaseA=new T.Vector4(),phaseB=new T.Vector4(),phaseC=new T.Vector4()
 const lanes=new T.Vector2(),reachOffset=new T.Vector2(),capillary=new T.Vector4(),swell=new T.Vector2()
 const breakers=new T.Vector4()
 const strength={value:1},breeze={value:1},air={value:0},fogSpan=new T.Vector2(0,0)
 const dropTime=k.time||{value:0},rainRate={value:0},waveClock={value:0}
 // Both shore types receive the same world-anchored drops. Each impact
 // bends the reflected ray into a narrow crest and a trailing trough.
 // A soft central flash survives only while the drop is breaking apart.
 const rainSurface=`
   uniform float dropTime,rainRate;
   vec3 waterImpact(vec2 point,float range){
     if(rainRate<.003||range>38.)return vec3(0.);
     vec2 q=point*2.31;
     vec3 id=fract(floor(q).xyx*vec3(.1031,.11369,.13787));
     id+=dot(id,id.yzx+23.17);
     vec3 seed=fract((id.xxy+id.yzz)*id.zyx);
     vec2 v=(fract(q)-.5-(seed.xy-.5)*.409)/2.31;
     float d=length(v);
     float age=fract(dropTime*(1.48+.925*seed.x)+seed.y);
     float pixel=.00102*range;
     float x=(d-.006-.104*age)/(.0063+pixel*.43);
     float wave=x*exp(-.615*x*x)-.419*(x+2.41)*exp(-.63*(x+2.41)*(x+2.41));
     float flash=(1.-smoothstep(.004,.017+pixel,d))*(1.-smoothstep(.02,.19,age));
     float power=smoothstep(.0,.109,rainRate-.866*seed.z)*(1.-smoothstep(.07,.97,age));
     return vec3(v*(wave/max(.0005,d)),flash)*power*(1.-smoothstep(12.,38.,range));
   }
 `
 // The Reservoir and Gapstow overlays have local axes for their bespoke
 // bank and bridge projections. Transform rain normals into the same frame.
 const parkLight={
   uniforms:{
     dropTime,rainRate,parkSky:estuaryLight,parkWind:breeze,parkWave:waveClock,
     parkSolar:{value:sunDir},parkSun:{value:sunTint},parkPower:strength,
     parkFall:k.autumn||{value:0}
   },
   glsl:rainSurface+`
     uniform vec3 parkSky,parkSolar,parkSun;
     uniform float parkWind,parkWave,parkPower,parkFall;
     vec3 parkDrop(vec3 eye,vec2 axis){
       mat2 toWorld=mat2(axis.x,-axis.y,axis.y,axis.x);
       vec3 drop=waterImpact(cameraPosition.xz+toWorld*eye.xz,length(eye));
       return vec3(drop.xy*toWorld,drop.z);
     }
   `
 }
 // The cached camera is below the mean plane, looking up through it.
 // It only sees solid silhouettes. A transparent background leaves the
 // existing analytical sun, sky and fog visible through gaps in the skyline.
 function waterfront(){
   const renderer=k.renderer,camera=k.camera
   if(!renderer?.capabilities?.isWebGL2||!camera||!renderer.render)return null
   const view=new T.PerspectiveCamera(91,2,.14,2900)
   const pass=new T.Scene(),matrix=new T.Matrix4(),frustum=new T.Frustum()
   const oldColor=new T.Color(),center=new T.Sphere(),heading=new T.Vector3()
   const last=new T.Vector3(0,-1e5,0),axis=new T.Vector3(),light=new T.Vector3()
   const active={value:0},texture={value:null},projection={value:new T.Matrix4()}
   const proxy=new T.ShaderMaterial({
     name:'Estuary / skyline silhouettes',toneMapped:false,side:T.DoubleSide,vertexColors:true,
     defines:eco?{ESTUARY_ECO:1}:{},
     uniforms:{solar:{value:sunDir},sunTint:{value:sunTint},power:strength,airColor:{value:tint},estuaryLight,estuaryNight,airDensity:air},
     vertexShader:`
       varying vec3 site;
       varying vec3 diffuse;
       attribute vec3 pierSurface;
       varying float pierType;
       void main(){
         vec4 pos=modelMatrix*vec4(position,1.);
         site=pos.xyz;
         pierType=pierSurface.z<0.?-1.:mod(pierSurface.z,16.);
         diffuse=color.rgb;
         gl_Position=projectionMatrix*viewMatrix*pos;
       }
     `,
     fragmentShader:`
       varying vec3 site;
       varying vec3 diffuse;
       varying float pierType;
       uniform vec3 solar,airColor,sunTint;
       uniform float power,estuaryNight,airDensity;
       uniform vec3 estuaryLight;
       void main(){
         vec3 face=normalize(cross(dFdx(site),dFdy(site)));
         if(site.y<-.41)discard;
         float distanceToEye=length(site-cameraPosition);
         float incidence=max(0.,dot(solar,face));
         vec3 day=vec3(.316,.391,.508)*estuaryLight+incidence*sunTint*power*.274;
         vec3 facade=vec3(.185,.184,.178);
         // Most landmark masonry and ships carry actual batched colours.
         // The distant survey has positions only. Suggest its bays with
         // filtered horizontal bands instead of running full city shaders.
         if(any(lessThan(diffuse,vec3(.997))))facade=mix(diffuse*1.10,facade,.11);
         float bay=cos(site.y*1.78)*(.14-.14*smoothstep(46.,520.,distanceToEye));
         vec3 painted=facade*day*(.93+bay);
         // Sub-pixel windows in the reflection camera merge into runs
         // of illuminated floors. Keep their envelope on actual walls.
         if(pierType>-.5){
           // A lamp on a mast has a real position. Do not light the
           // schooner's hull or the Holland Tunnel shaft like offices.
           if(pierType>5.5&&pierType<7.5)
             painted+=vec3(1.44,.763,.269)*estuaryNight*(pierType<6.5?1.:.278);
         }else if(estuaryNight>.001&&site.y>1.5){
           vec2 block=floor(site.xz*.034);
           float group=fract(dot(block,vec2(13.617,7.932)));
           float floorBand=fract(dot(block,vec2(3.137,5.717))+floor(site.y*.074)*.371);
           float wall=1.-smoothstep(.15,.87,abs(face.y));
           float line=abs(face.x)>abs(face.z)?site.z:site.x;
           float stripe=.34+.66*smoothstep(.14,.76,fract(line*.037+group));
           float lit=.014+.59*smoothstep(.32,.93,group)*(.31+.69*floorBand)*stripe;
           vec3 shade=mix(vec3(1.,.52,.199),vec3(.568,.75,1.),smoothstep(.72,.99,floorBand));
           painted+=shade*estuaryNight*wall*lit;
           #ifdef ESTUARY_ECO
             // The bridge floodlights are applied by its full material.
             // Use the same two tower stations as districts/brooklyn.js
             // to light only the granite that survives this smaller pass.
             if(site.x>1090.&&site.x<1640.&&site.z>1255.&&site.z<1462.){
               vec2 local=mat2(-.236794,.971563,.971563,.236794)*(site.xz-vec2(1250.199,1329.607));
               float pier=min(abs(local.y+118.6),abs(local.y-367.7084));
               if(abs(local.x)<21.&&pier<10.){
                 float wash=.236*smoothstep(4.,28.,site.y)+.716*smoothstep(33.,44.,site.y);
                 painted+=vec3(.974,.658,.393)*wash*estuaryNight*(.37+.63*wall);
               }
             }
           #endif
         }
         float fog=1.-exp(-distanceToEye*distanceToEye*airDensity*airDensity);
         painted=mix(painted,airColor,fog);
         gl_FragColor=vec4(painted,1.);
       }
     `
   })
   proxy.defaultAttributeValues.pierSurface=[0,0,-1]
   const members=[],sources=[],empty=new T.BufferGeometry()
   // These groups combine many tiny features. Limit the geometry streams
   // borrowed for the small reflection map when several bridges are loaded.
   const shoreline=/^(henryHudson|brooklyn|manhattanBridge|williamsburg|queensboro|georgeWashington|highbridge|hamilton|washingtonBridge|willis|thirdAveBridge|rfkHarlem|sutton|liberty|ellis|littleisland|seaport|batteryCity|northCove|whitehall|pierA|castleClinton|tram|oneworld|hudson|highline|intrepid|pier86|cruise88|cruise90|cruise92|hudsonLiner|un)$/i
   pass.matrixWorldAutoUpdate=false
   let target=null,lastUpdate=-5,valid=false,stamp=-1,enabled=true,closest=0,lastKey=-1
   let nextSurvey=0,prevX=Infinity,prevZ=Infinity,checks=0,inside=false
   const coast=k.survey?.city?.shore||[]
   const stats={refreshes:0,triangles:0,calls:0,ms:0}
   const reach=eye=>Math.max(Math.min(1650,467+eye.y*2.3),inside?0:1280+460*estuaryNight.value)
   const strengthAt=eye=>Math.max(0,Math.min(1,(535-eye.y)/122,(reach(eye)-closest)/90))*
     (eco?T.MathUtils.smoothstep(estuaryNight.value,.17,.69):1)
   function shoreDistance(eye,time){
     if(!coast.length)return 0
     const moved=(eye.x-prevX)**2+(eye.z-prevZ)**2
     if(moved>81||time>=nextSurvey&&moved>4){
       let best=1e12
       inside=false
       for(let ring of coast){
         let a=ring.at(-1)
         for(let b of ring){
           let dx=b[0]-a[0],dz=b[1]-a[1],x=eye.x-a[0],z=eye.z-a[1]
           if((a[1]>eye.z)!==(b[1]>eye.z)&&x<z*dx/dz)inside=!inside
           let t=Math.max(0,Math.min(1,(dx*x+dz*z)/(dx*dx+dz*dz||1)))
           best=Math.min(best,(x-dx*t)**2+(z-dz*t)**2);a=b
         }
       }
       closest=Math.sqrt(best);prevX=eye.x;prevZ=eye.z;nextSurvey=time+.117
     }
     return inside?-closest:closest
   }
   function shore(eye,time){
     if(!coast.length)return true
     shoreDistance(eye,time)
     return closest<reach(eye)
   }
   let used=0,triangles=0
   function showing(o){
     if(!o.material?.visible||o.material.transparent||o.material.opacity===0||
        !o.layers.test(camera.layers)||!o.geometry?.drawRange.count)return false
     for(let a=o;a;a=a.parent){
       if(!a.visible)return false
       if(a===scene)return true
     }
     return false
   }
   const cap=eco?147000:315000,draws=eco?35:80
   const candidates=[],ray=new T.Vector3()
   const crossing=/^(brooklyn|manhattanBridge|williamsburg|queensboro|georgeWashington|henryHudson|highbridge|hamilton|washingtonBridge|willis|thirdAveBridge|rfkHarlem)$/i
   function consider(o,limit,local,importance){
     const g=o.geometry
     if(!o.visible||!g?.attributes.position||!g.boundingSphere||o.isInstancedMesh||g.isInstancedBufferGeometry||!showing(o))return
     const transform=o.name==='Skyline • survey'?o.matrix:o.matrixWorld
     center.copy(g.boundingSphere).applyMatrix4(transform)
     const r=center.radius
     if(center.center.y+r<.12||center.center.distanceToSquared(view.position)>(r+limit)**2||!frustum.intersectsSphere(center))return
     const amount=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count)/3
     if(!amount||amount>cap*.72)return
     ray.subVectors(center.center,view.position)
     const d=Math.max(1,ray.length()),facing=Math.max(0,ray.dot(axis)/d)
     const angular=Math.min(1,r/d)
     // Columns that occupy the middle of the mirror influence more
     // fragments than large parcels just touching its oversized frustum.
     const score=importance*(.11+.89*facing*facing)*(.014+angular)/(1+amount*2.42/cap)
     candidates.push({o,g,transform,amount,score,local,done:false})
   }
   function include(entry){
     const {o,g,transform,amount}=entry
     entry.done=true
     triangles+=amount
     let m=members[used]
     if(!m){
       m=new T.Mesh(empty,proxy);m.matrixAutoUpdate=false;m.frustumCulled=false
       members.push(m)
     }
     m.geometry=g;m.matrixWorld.copy(transform)
     sources[used]=o
     pass.children[used++]=m
   }
   function collect(){
     // Borrow buffers directly, including the surveyed bridge and piers.
     // Never render scene lights, transparency, wakes, or the post chain.
     used=0;triangles=0;sources.length=0
     for(let o of k.world?.marks?.places||[])if(o.group?.visible&&o.dist<1260&&shoreline.test(o.name)){
       const importance=crossing.test(o.name)?3.24:1.24
       for(let m of o.group.children)if(!m.material?.transparent)consider(m,1300,true,importance)
     }
     for(let tile of k.world?.live?.values()||[])if(tile.group?.visible&&tile.dist<545){
       for(let m of tile.group.children){
         if(m.name.startsWith('Wall elevations '))consider(m,635,true,.92)
         if(m.name.startsWith('Ground '))consider(m,635,true,.21)
       }
     }
     for(let o of scene.children)if(o.visible){
       if(o.name==='Hudson · Tribeca piers'){
         for(let m of o.children)if(m.userData?.pierBase)consider(m,1240,true,1.63)
       }
       if(o.name.startsWith('Brooklyn · Queens')){
         for(let m of o.children){
           if(m.name==='Horizon · surveyed waterfront')consider(m,2270,false,1.64)
           if(m.name==='Outer boroughs and Palisades')consider(m,2270,false,.15)
         }
       }
       if(o.name==='Skyline • survey')consider(o,1510+781*estuaryNight.value,false,1)
     }
     // A detailed pier can otherwise spend the entire budget before a
     // single tower on the opposite bank has entered the mirror.
     candidates.sort((a,b)=>b.score-a.score)
     for(let entry of candidates)if(entry.local&&triangles+entry.amount<=cap*.51&&used<draws*.46)include(entry)
     for(let entry of candidates)if(!entry.local&&triangles+entry.amount<=cap&&used<draws)include(entry)
     for(let entry of candidates)if(!entry.done&&triangles+entry.amount<=cap&&used<draws)include(entry)
     candidates.length=0
   }
   function update(time,eye){
     // Eco has no screen-space lens. At night a small, slower silhouette
     // pass gives the open harbor its reflected light. Skip it inland and
     // avoid allocating its render target during a daytime walk.
     if(!enabled||eye.y<=-.34||eye.y>535||eco&&estuaryNight.value<=.17||
        !shore(eye,time)||eco&&inside&&closest>116){active.value=0;valid=false;sources.length=0;return}
     const ds=last.distanceToSquared(eye),teleport=ds>2500
     const elapsed=time-lastUpdate
     if(valid&&used)active.value=strengthAt(eye)
     if(valid&&!teleport&&elapsed>=0&&elapsed<(eco?.305:.125))return
     // Do not leave a cached silhouette of a landmark, lod group or
     // tile which has been hidden or evicted while the eye is still.
     if(valid)for(let m of sources)if(!showing(m)){valid=false;break}
     camera.getWorldDirection(heading)
     // The reflected eye looks above the horizon. Keep enough overscan
     // for large waves and fast motion. Most turns need no new image.
     heading.y=Math.max(.32,-heading.y);heading.normalize()
     const shift=heading.dot(axis),state=k.world?.stats
     const revision=(state?.loads||0)+(k.world?.marks?.pending?.length||0)
     const illumination=strength.value*.26+estuaryLight.value.g-225*air.value
     if(valid&&!teleport&&elapsed>=0&&elapsed<.95&&ds<.56&&shift>.973&&light.dot(sunDir)>.999&&Math.abs(illumination-lastKey)<.042)return
     if(valid&&!teleport&&elapsed>=0&&ds<.01&&shift>.9999&&light.dot(sunDir)>.9999&&checks>=2&&stamp===revision&&Math.abs(illumination-lastKey)<.032)return
     checks=ds<.01&&shift>.9999?checks+1:0
     const start=performance.now()
     view.position.set(eye.x,2*seaLevel-eye.y,eye.z)
     axis.copy(heading)
     view.lookAt(heading.add(view.position));view.updateMatrixWorld(true)
     matrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
     frustum.setFromProjectionMatrix(matrix)
     collect()
     if(!target){
       const size=eco?128:192
       target=new T.WebGLRenderTarget(size*2,size,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
       target.texture.name='Estuary / waterfront reflection'
       target.texture.generateMipmaps=true
       texture.value=target.texture
     }
     const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
     const face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel()
     const auto=renderer.autoClear,dirty=renderer.shadowMap.needsUpdate
     renderer.getClearColor(oldColor)
     try{
       renderer.setRenderTarget(target)
       renderer.setClearColor(0,0);renderer.autoClear=true
       renderer.render(pass,view)
       projection.value.copy(matrix)
       last.copy(eye);light.copy(sunDir);lastUpdate=time;valid=true;stamp=revision;lastKey=illumination
       active.value=used?strengthAt(eye):0
       stats.refreshes++;stats.triangles=triangles;stats.calls=used
     }finally{
       renderer.setRenderTarget(previous,face,mip)
       renderer.setClearColor(oldColor,alpha);renderer.autoClear=auto
       renderer.shadowMap.needsUpdate=dirty
       for(let i=0;i<used;i++)members[i].geometry=empty
       pass.children.length=0
     }
     stats.ms=performance.now()-start
   }
   function dispose(){
     target?.dispose();empty.dispose();proxy.dispose()
     active.value=0;texture.value=null;target=null;members.length=0;sources.length=0
   }
   return {active,texture,projection,stats,update,dispose,shoreDistance,
     // Warm the actual lightless, linear pass without instantiating its
     // reflection target or rendering a frame when starting inland.
     prepare:compile=>compile(new T.Mesh(empty,proxy),pass),
     get enabled(){return enabled},
     set enabled(v){enabled=!!v;if(!enabled){active.value=0;valid=false;sources.length=0}}
   }
 }
 const mirror=waterfront()
 const depth={value:null},lightMatrix={value:new T.Matrix4()},sunMap={value:0}
 // The solid terrain uses centroid depth to protect thin distant triangles.
 // On the continuous river plane this bleeds sub-pixel offsets into the
 // post-process normals at radial edges. Keep centre depth for water only.
 const waterDepth=stage=>T.ShaderChunk['logdepthbuf_pars_'+stage].replaceAll('centroid varying','varying')
 const map=waveBands(eco?128:256)
 const material=new T.ShaderMaterial({
   name:'Hudson / light on tidal water',
   defines:{...(eco?{ESTUARY_ECO:1}:mirror?{ESTUARY_BANKS:1}:{}),...(mirror?{ESTUARY_MIRROR:1}:{})},
   uniforms:{
     ...(mirror?{bankImage:mirror.texture,probe:mirror.projection,bankStrength:mirror.active}:{}),
     sunDepth:depth,solarMatrix:lightMatrix,hasShadow:sunMap,
     bands:{value:map},driftA:{value:phaseA},driftB:{value:phaseB},driftC:{value:phaseC},
     driftD:{value:lanes},reachOffset:{value:reachOffset},capillary:{value:capillary},swell:{value:swell},breakers:{value:breakers},
     solar:{value:sunDir},sunTint:{value:sunTint},power:strength,wind:breeze,
     estuaryLight,estuaryNight,dropTime,rainRate,waveClock,
     airDensity:air,linearFog:{value:fogSpan},airColor:{value:tint}
   },
   vertexShader:`
     #include <common>
     ${waterDepth('vertex')}
     varying vec3 incident;
     varying vec2 here;
     uniform sampler2D bands;
     uniform vec2 swell;
     uniform float wind;
     void main(){
       here=position.xz;
       vec3 displaced=position;
       vec2 delta=here+(modelMatrix[3].xz-cameraPosition.xz);
       // Centre snaps in multiples of both grid spacings. Displacement
       // has already tapered to zero wherever the grid is replaced.
       float envelope=1.-smoothstep(22.,54.,length(delta));
       if(envelope>0.){
         vec2 p=vec2(dot(here,vec2(.573,-.81955)),dot(here,vec2(.81955,.573)));
         #if __VERSION__ >= 300
           float profile=textureLod(bands,p/117.+swell,1.75).a-.5;
         #else
           float profile=texture2DLod(bands,p/117.+swell,1.75).a-.5;
         #endif
         // Let the troughs open below the nominal datum and leave the
         // ferry foam, which sits 19 mm above the surface, unobstructed.
         float h=.208*profile;
         displaced.y=clamp(h*wind,-.089,.014)*envelope;
       }
       incident=displaced+modelMatrix[3].xyz-cameraPosition;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(displaced,1.);
       #include <logdepthbuf_vertex>
     }
   `,
   fragmentShader:`
     #include <common>
     ${waterDepth('fragment')}
     varying vec3 incident;
     varying vec2 here;
     uniform vec3 solar,sunTint,airColor;
     uniform vec3 estuaryLight;
     uniform float estuaryNight;
     ${rainSurface}
     uniform vec4 driftA,driftB,driftC,capillary,breakers;
     uniform vec2 linearFog,reachOffset;
     uniform float power,wind,airDensity;
     uniform sampler2D bands;
     #ifdef ESTUARY_MIRROR
       uniform sampler2D bankImage;
       uniform mat4 probe;
       uniform float bankStrength;
     #endif
     #ifdef ESTUARY_BANKS
       #include <packing>
       uniform sampler2D sunDepth;
       uniform mat4 solarMatrix;
       uniform float hasShadow;
       uniform vec2 driftD;
       float lightAt(vec3 pos){
         vec3 clip=(solarMatrix*vec4(pos,1.)).xyz;
         vec3 d=min(clip,1.-clip);
         float inside=min(d.x,d.y);
         if(hasShadow<.5||inside<=.0||d.z<=.0)return 1.;
         // Bilinear depth *tests*. Never interpolate the packed bytes.
         vec2 px=vec2(textureSize(sunDepth,0));
         vec2 q=clip.xy*px-.5,uv=(floor(q)+.5)/px,t=fract(q);
         vec2 stepDir=1./px;
         vec4 z=vec4(unpackRGBAToDepth(textureLod(sunDepth,uv,0.)),
                     unpackRGBAToDepth(textureLod(sunDepth,uv+vec2(stepDir.x,0.),0.)),
                     unpackRGBAToDepth(textureLod(sunDepth,uv+vec2(0.,stepDir.y),0.)),
                     unpackRGBAToDepth(textureLod(sunDepth,uv+stepDir,0.)));
         vec4 shade=smoothstep(vec4(.000047),vec4(.00028),clip.z-z);
         float occluded=mix(mix(shade.x,shade.y,t.x),mix(shade.z,shade.w,t.x),t.y);
         return 1.-smoothstep(.0,.079,inside)*occluded;
       }
     #endif
     #ifdef ESTUARY_MIRROR
       // A vertically stretched reflection lobe follows the ripple field.
       // Explicit LOD prevents glittering outlines and derivative streaks.
       vec4 bankLight(vec3 eye,vec2 slope,float range,float gloss,float wave){
         vec3 ray=vec3(-eye.x,eye.y,-eye.z);
         float grazing=1.-smoothstep(.0,.42,eye.y);
         ray.y+=dot(slope,eye.xz)*mix(.66,.325,grazing);
         #ifdef ESTUARY_ECO
           ray.y+=.046*wave;
         #endif
         ray.xz+=slope*(.045+.64*eye.y);
         vec4 hit=probe*vec4(ray,0.);
         vec2 uv=hit.xy/max(.001,hit.w)*.5+.5;
         vec2 edge=min(uv,1.-uv);
         float weight=smoothstep(0.,.084,min(edge.x,edge.y));
         float lod=.29+.61*gloss+.39*smoothstep(35.,215.,range);
         vec4 capture=textureLod(bankImage,uv,lod);
         #ifdef ESTUARY_ECO
           // Broad rough surfaces reflect some light from both above and
           // below the main lobe. Reproject the vertical spread of the ray.
           vec2 arc=(probe[1].xy-(uv*2.-1.)*probe[1].w)*(.024+.013*abs(wave))/max(.001,hit.w);
           vec4 wider=textureLod(bankImage,uv-arc,lod)+textureLod(bankImage,uv+arc,lod);
           capture=capture*.63+wider*.185;
         #endif
         return capture*(weight*bankStrength);
       }
     #endif
     // Direction is the travel axis of each patch; the smaller ripples
     // have a lower phase velocity and do not ride a single moving tile.
     vec2 axes(vec2 p,vec2 d){return vec2(dot(p,d),dot(p,vec2(-d.y,d.x)));}
     vec2 unroll(vec2 xy,vec2 d){return d*xy.x+vec2(-d.y,d.x)*xy.y;}
     void main(){
       // Partial MSAA samples on the far rim of a flat river can
       // extrapolate the centre ray behind the eye. Never write a NaN
       // (which would win the depth test even through a solid wall).
       #if defined(USE_LOGDEPTHBUF) && defined(USE_LOGDEPTHBUF_EXT)
         if(!(vFragDepth>1.))discard;
       #endif
       #include <logdepthbuf_fragment>
       ${window.CityGeo?.stationOpening?.('incident.xz+cameraPosition.xz')||''}
       float range=max(.001,length(incident));
       vec3 eye=-incident/range;
       float harborWave=0.;
       float air=1.-exp(-airDensity*airDensity*range*range);
       if(linearFog.y>linearFog.x)air=smoothstep(linearFog.x,linearFog.y,range);
       vec3 color=airColor;
       if(air<.998){
         const vec2 a=vec2(.573,-.81955),b=vec2(.9537,-.30075),c=vec2(-.202,-.97938);
         // A broad current seam, ruffled wind lanes and tidal turbidity.
         vec4 flow=texture2D(bands,axes(here,a)/vec2(738.,1430.)+driftC.xy);
         vec4 gust=texture2D(bands,axes(here,b)/vec2(104.,57.6)+driftC.zw);
         // Cross-current patches bend the fronts at a scale which remains
         // legible in flight. Avoid straight repeats across an entire reach.
         vec2 drift=flow.ba-.5;
         float tide=flow.b;
         #ifndef ESTUARY_ECO
           vec4 reach=texture2D(bands,axes(here,c)/vec2(392.,684.)+reachOffset);
           drift+=(reach.ab-.5)*.79;
           tide=flow.b*.6+reach.b*.4;
         #endif
         float field=clamp((gust.b-.5)*1.21+(tide-.5)*1.18,-.46,.52);
         // Long, narrow slicks of sheltered water aligned with the tidal flow.
         float thread=smoothstep(.21,.42,abs(gust.b-.49+flow.a*.11-.055));
         #ifdef ESTUARY_BANKS
           float slick=texture2D(bands,axes(here,a)/vec2(91.,7.65)+driftD+flow.rg*.14).b;
           thread=clamp(thread*.82+.63*smoothstep(.66,.84,slick+.21*(flow.b-.5)),.0,1.);
         #endif
         float chop=max(.05,wind)*(.98+field*.65)*(1.-.28*thread);
         vec2 warp=(gust.ba-.5)*.017;
         vec2 offset=drift*.073;
         // Stagger the envelope at channel scale to break repeating crests.
         vec2 turn=(gust.rg-.5)*.018;
         vec4 longSet=texture2D(bands,axes(here,a)/36.71+driftA.xy+offset+warp*1.78+turn)-.5;
         vec4 closeSet=texture2D(bands,axes(here,b)/11.63+driftA.zw-offset.yx*1.7+warp*2.35+longSet.ra*.051)-.5;
         // Shorter chop crosses the dominant fetch. Warp its phase by
         // the displaced long waves. A second, lower-frequency packet
         // remains visible when the near ripples fall below a pixel.
         const vec2 d=vec2(.961262,-.275637),e=vec2(.656059,.75471);
         vec2 shear=longSet.gr*.061+warp*1.64+offset;
         vec4 windlet=texture2D(bands,axes(here,d)/vec2(4.13,6.18)+capillary.xy+shear)-.5;
         vec4 fetch=texture2D(bands,axes(here,e)/vec2(11.25,26.6)+capillary.zw+warp*1.5-offset)-.5;
         // Gusts comb out compact, stretched patches of roughness. The
         // short axis is independently filtered across the fetch, keeping
         // visible crosswind breakup in a long grazing pixel footprint.
         const vec2 across=vec2(.981627,.190809);
         vec2 front=axes(here,across)/vec2(2.87,28.6)+breakers.xy+warp*3.4+offset.yx;
         float cover=1.-smoothstep(.08,.37,eye.y);
         // Warp the 2.87 m repeat with two moving wave packets. At low
         // viewing angles in daylight, soften the narrowest crests.
         float skyDay=1.-smoothstep(.02,.88,estuaryNight);
         float grazingDay=skyDay*cover;
         front+=grazingDay*(closeSet.ba*.173+fetch.gr*.117);
         vec4 streak=texture2D(bands,front+longSet.br*.058+gust.gr*.076,-.46+.77*grazingDay)-.5;
         vec2 slope=.337*unroll(longSet.rg,a)+.262*unroll(closeSet.rg,b);
         slope+=.34*unroll(windlet.rg,d)+.239*unroll(fetch.rg,e);
         slope+=(.074+.219*cover)*(1.-.70*grazingDay)*unroll(streak.rg,across);
         float broken=(.18+1.72*cover)*(1.-.66*grazingDay)*(streak.g+.54*streak.a);
         float curl=windlet.a+.38*closeSet.a-.73*windlet.r;
         #ifndef ESTUARY_ECO
           vec4 crossed=texture2D(bands,axes(here,c)/21.14+driftB.xy+offset.yx+warp)-.5;
           vec4 detail=texture2D(bands,axes(here,a)/2.28+driftB.zw+warp*7.)-.5;
           slope+=.225*unroll(crossed.rg,c)+.231*unroll(detail.rg,a);
           vec4 grain=texture2D(bands,axes(here,e)/vec2(.945,1.603)+breakers.zw+closeSet.rg*.164)-.5;
           slope+=.221*unroll(grain.rg,e);
           broken+=.58*grain.r+.48*detail.g+.43*crossed.a;
           curl=.59*curl+.81*grain.a-.67*detail.g+.73*grain.g;
         #endif
         slope*=chop*(1.-skyDay*.32*(.46+.54*cover));
         vec3 impact=waterImpact(incident.xz+cameraPosition.xz,range);
         slope+=impact.xy*.148;
         vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
         float glancing=clamp(eye.y,0.,1.);
         #ifdef ESTUARY_MIRROR
           if(estuaryNight>.17){
             // Send the measured displacement of the reflection, including
             // the unresolved short waves, to the HDR shoreline pass.
             vec2 bankUV=axes(here,b)/vec2(104.,57.6)+driftC.zw;
             vec2 wave=textureLod(bands,bankUV,1.17+1.52*smoothstep(85.,1240.,range)).rg-.5;
             harborWave=3.18*dot(slope,eye.xz)+.442*broken+.31*curl+.26*field;
             harborWave+=dot(3.04*wave+2.36*(flow.rg-.5),eye.xz);
           }
         #endif
         // Grazing facets mask each other. Blend into their mean at
         // distance, instead of turning the whole river white.
         float ndv=clamp(dot(n,eye),0.,1.);
         float horizon=1.-smoothstep(.015,.31,glancing);
         float gloss=clamp(ndv+.10*horizon+.69*max(0.,glancing-ndv),0.,1.);
         float fresnel=.022+.68*pow(1.-gloss,5.);
         vec3 reflection=reflect(-eye,n);
         float elevation=max(0.,reflection.y);
         float towards=max(0.,dot(reflection,solar));
         vec3 sky=mix(vec3(.278,.337,.407),vec3(.073,.151,.299),pow(smoothstep(-.02,.84,elevation),.42));
         #ifdef NY_SKY_AVAILABLE
           sky=nySky(reflection,sky,3.14+1.94*horizon+1.41*chop);
         #else
           sky=sky*estuaryLight+sunTint*(power/4.78)*(.192*pow(towards,8.)+.63*pow(towards,120.));
         #endif
         // Low reflections are darker near the surrounding banks.
         float bank=.032+.05*(flow.a-.5)+.019*(gust.b-.5);
         float visibility=smoothstep(-.087,bank+.232,reflection.y);
         sky=mix(vec3(.014,.024,.039)*estuaryLight*(.91+field*.28),sky,visibility);
         float light=1.;
         float reflected=0.;
         #ifdef ESTUARY_BANKS
           light=lightAt(incident+cameraPosition);
         #endif
         #ifdef ESTUARY_MIRROR
           if(bankStrength>0.){
             vec2 wobble=vec2(-eye.z,eye.x)*harborWave*.0084;
             vec4 local=bankLight(eye,slope+wobble,range,gloss,harborWave);
             reflected=local.a;
             // Empty fragments were cleared to transparent black. The edge
             // colours are therefore already coverage weighted by the filter.
             #ifdef ESTUARY_ECO
               float flicker=.73+1.17*abs(harborWave);
               sky=sky*(1.-.88*local.a)+flicker*local.rgb;
             #else
               sky=sky*(1.-.92*local.a)+(.92-.523*estuaryNight)*local.rgb;
             #endif
           }
         #endif
         float downward=smoothstep(.114,.571,glancing);
         vec3 suspended=mix(vec3(.011,.026,.035),vec3(.029,.048,.044),smoothstep(.08,.87,tide));
         suspended=mix(suspended,vec3(.022,.034,.041)*(.943+.14*tide),.617*downward);
         suspended*=1.+.216*drift.x;
         float scatter=clamp(dot(n,solar),0.,1.);
         suspended*=.77+.36*scatter+.36*longSet.a+.29*closeSet.a+.14*gust.b;
         suspended+=vec3(.003,.009,.008)*clamp(.56+longSet.a-1.7*dot(slope,eye.xz),0.,1.)*chop;
         suspended*=mix(vec3(.32,.42,.48),vec3(1.),light);
         suspended*=estuaryLight;
         suspended*=1.+.249*thread-.23*reflected;
         // Crests catch skylight on the windward side. Depth and
         // shelter make the steep side of each crest darker. The packed
         // height channels are filtered along with the moving normals.
         float ridge=.68*longSet.a+.79*closeSet.a+.93*windlet.a+.80*fetch.a;
         float face=clamp(dot(slope,eye.xz)*2.3,-.69,.68);
         vec3 river=mix(suspended,sky*.841,fresnel);
         float contrast=clamp(((.63+.49*cover)*ridge+1.33*broken)*chop-.17*face,-.91,1.36);
         contrast*=1.-.493*downward;
         // Limit the contrast of wind streaks on the reflected skyline.
         // At night the lights need the full range of wave heights.
         float peakGain=.53*(1.-.51*cover)/(1.+.67*abs(contrast));
         contrast*=mix(1.,peakGain,skyDay);
         river*=(.84+.16*light)*(.987+contrast+.43*contrast*contrast);
         // Thin broken highlights on windward faces. Widen the response
         // to cover the pixel footprint when the camera looks along a wave.
         float spread=min(.28,.49*fwidth(curl));
         float crest=smoothstep(.24-spread,.52+spread,curl)*(1.-skyDay*.70*(.61+.39*cover));
         river+=vec3(.051,.067,.087)*estuaryLight*crest*min(1.4,chop*chop)*(.36+.64*light)*(.95-.4*cover);
         river+=vec3(.151,.181,.219)*estuaryLight*impact.z;

         // Sun glitter. Increase lobe width as the ripple map loses its
         // high-frequency components under minification.
         vec3 halfRay=normalize(eye+solar);
         float ndh=max(0.,dot(n,halfRay));
         // Approximate slope variance over the pixel to keep tiny hot
         // facets from blinking at speed and during shallow camera pans.
         float micro=mix(.054,.118,smoothstep(15.,263.,range))*max(.64,chop);
         vec2 sx=dFdx(slope),sy=dFdy(slope);
         micro=sqrt(micro*micro+min(.012,.139*(dot(sx,sx)+dot(sy,sy))));
         float denom=1.+(micro*micro-1.)*ndh*ndh;
         float glint=micro*micro/max(.000001,3.14159*denom*denom);
         float flash=.021+.92*pow(1.-clamp(dot(halfRay,eye),0.,1.),5.);
         river+=light*sunTint*power*flash*glint/((.58+4.*glancing)*(1.+.004*glint));
         // At a grazing angle, more than one wavefront covers a
         // pixel. The low sky reflected between those facets fills the
         // shadowed troughs without flattening nearby sun glitter.
         float farBank=smoothstep(18.,117.,range)*(1.-smoothstep(.038,.24,glancing));
         vec3 fill=mix(vec3(.047,.079,.119),vec3(.046,.071,.094),skyDay*.39)*estuaryLight;
         fill*=.929+.205*light+.218*field-.121*thread+.145*longSet.a+.131*closeSet.a;
         river=mix(river,fill,.56*farBank*(1.-.873*reflected)*(1.-.63*estuaryNight));
         #ifdef ESTUARY_ECO
           // Keep the cold skylight in the low end of the Eco tone curve.
           river+=vec3(.0044,.0063,.0095)*estuaryNight*(1.+.24*contrast+.19*field);
         #endif
         ${window.CityTribecaPiers?.wetShade||''}
         color=mix(river,airColor,air);
       }
       gl_FragColor=vec4(color,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #ifdef ESTUARY_BANKS
         if(estuaryNight>.17)gl_FragColor.a=17.+clamp(harborWave,-1.94,1.94);
       #endif
     }
   `
 })
 if(!eco)k.skyProbe?.(material)
 const mesh=new T.Mesh(plane(),material)
 mesh.name='Estuary / mean water plane'
 mesh.frustumCulled=false;mesh.renderOrder=400
 // Shadow rendering runs just before this draw. Read its completed
 // texture here, even on the first frame and after a light resize.
 if(mirror&&!eco)mesh.onBeforeRender=()=>{
   const s=k.sun?.shadow
   sunMap.value=s?.map?.texture&&k.sun.castShadow&&k.renderer.shadowMap.enabled?1:0
   if(sunMap.value){depth.value=s.map.texture;lightMatrix.value.copy(s.matrix)}
 }
 scene.add(mesh)
 // Park lakes share the wind spectrum, sun and atmosphere, but sit on
 // individual survey levels well above the tidal plane.
 const ponds=window.CityPonds?.(k,material.uniforms,rainSurface)
 const piers=window.CityTribecaPiers?.(k)
 if(ponds)k.ponds=ponds
 let disposed=false,localTime=0,sunStrength=1,windGain=1,chop=1
 function phase(v,slot,x,z,dx,dz,w,h,velocity,t){
   const u=((x*dx+z*dz)-velocity*t)/w,p=(-x*dz+z*dx)/h
   v.setComponent(slot,u-Math.floor(u));v.setComponent(slot+1,p-Math.floor(p))
 }
 function update(time,dt){
   if(disposed||!mesh.visible)return
   localTime=Number.isFinite(time)?time:localTime+(dt||0)
   const eye=k.eye||k.camera?.position||mesh.position
   if(k.world)piers?.update(eye)
   // Wave energy takes a moment to build in a gust. Keep the phase of
   // the tidal spectrum continuous when the weather or clock changes.
   const wind=k.weather?.wind
   const target=Number.isFinite(wind)?Math.min(1.53,.834+.13*wind+.117*(k.atmosphere?.rain||0)):1
   chop+=(target-chop)*(dt>0?1-Math.exp(-Math.min(dt,.21)*1.44):1)
   breeze.value=Math.min(2,windGain*chop)
   rainRate.value=k.atmosphere?.rain||0
   if(!k.time)dropTime.value=localTime
   waveClock.value=dt>0?waveClock.value+dt*(.52+.48*breeze.value):localTime
   const x=Math.round(eye.x/16)*16,z=Math.round(eye.z/16)*16
   mesh.position.set(x,seaLevel,z)
   phase(phaseA,0,x,z,.573,-.81955,36.71,36.71,2.13,localTime)
   phase(phaseA,2,x,z,.9537,-.30075,11.63,11.63,1.21,localTime)
   phase(phaseB,0,x,z,-.202,-.97938,21.14,21.14,1.68,localTime)
   phase(phaseB,2,x,z,.573,-.81955,2.28,2.28,.551,localTime)
   phase(phaseC,0,x,z,.573,-.81955,738,1430,.31,localTime)
   phase(phaseC,2,x,z,.9537,-.30075,104,57.6,1.74,localTime)
   phase(capillary,0,x,z,.961262,-.275637,4.13,6.18,.733,localTime)
   phase(capillary,2,x,z,.656059,.75471,11.25,26.6,1.38,localTime)
   phase(swell,0,x,z,.573,-.81955,117,117,3.91,localTime)
   phase(breakers,0,x,z,.981627,.190809,2.87,28.6,.611,localTime)
   phase(breakers,2,x,z,.656059,.75471,.945,1.603,.394,localTime)
   if(!eco)phase(reachOffset,0,x,z,-.202,-.97938,392,684,.427,localTime)
   if(mirror)phase(lanes,0,x,z,.573,-.81955,91,7.65,.57,localTime)
   const sun=k.sun
   if(sun?.position&&sun.target?.position)sunDir.subVectors(sun.position,sun.target.position).normalize()
   if(sun?.color)sunTint.copy(sun.color)
   strength.value=sunStrength*(sun?.intensity??4.78)*Math.max(0,Math.min(1,sunDir.y*12))
   const fog=scene.fog
   if(fog?.color)tint.copy(k.daylight?.fog||fog.color)
   air.value=fog?.density??0
   if(fog?.isFog)fogSpan.set(fog.near,fog.far)
   else fogSpan.set(0,0)
   ponds?.update(localTime,eye)
   // Reflection failures never interrupt walking or the main terrain render.
   if(mirror?.enabled&&k.world){
     try{mirror.update(localTime,eye)}
     catch(e){mirror.enabled=false;console.warn('Waterfront reflection unavailable',e)}
   }
 }
 function dispose(){
   if(disposed)return
   disposed=true;mesh.visible=false
   ponds?.dispose()
   piers?.dispose()
   if(k.ponds===ponds)delete k.ponds
   mesh.removeFromParent();mesh.geometry.dispose();material.dispose();map.dispose();mirror?.dispose()
 }
 update(0,0)
 return {update,dispose,parkLight,piers,
   // The estuary and inland probes render separate, unlit linear scenes.
   // Submit them in parallel with the first scene's shadows, without
   // allocating either offscreen target until a shoreline comes into view.
   prepareReflection:compile=>Promise.all([mirror?.prepare(compile),ponds?.prepareReflection?.(compile)]),
   get rippleTexture(){return map},
   // Positive outside the island rings, negative inland.
   shoreDistance:(eye,time)=>mirror?.shoreDistance(eye,time)??0,
   get reflectionStats(){return mirror?.stats},
   get reflections(){return !!mirror?.enabled},
   set reflections(v){if(mirror)mirror.enabled=v},
   get visible(){return mesh.visible},
   set visible(value){if(!disposed){mesh.visible=!!value;if(piers)piers.root.visible=mesh.visible}},
   get sunStrength(){return sunStrength},
   set sunStrength(v){if(Number.isFinite(v))sunStrength=Math.max(0,v)},
   get wind(){return windGain},
   set wind(v){if(Number.isFinite(v)){windGain=Math.max(0,Math.min(2,v));breeze.value=Math.min(2,windGain*chop)}}
 }
}
